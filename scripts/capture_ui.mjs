// Captures real KerjaKita UI states from the website source (github.com/alyciasandra/Website-KerjaKita).
// The site is served locally. The Supabase backend is not reachable from the render machine, so
// db.js is skipped and the app runs on the demo dataset that ships inside app.js (const D:
// "Sarah Putri", 8 sample jobs). A local demo session makes the account-only actions
// (bookmark, apply) usable, exactly as a logged-in user sees them.
// Usage: node scripts/capture_ui.mjs <website_dir> <supabase_umd_js>
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");

const [siteDir, umd] = process.argv.slice(2);
const out = path.resolve(process.env.CAP_OUT || "public/ui");
fs.mkdirSync(out, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const server = http.createServer((req, res) => {
  const p = path.join(siteDir, decodeURIComponent(req.url.split("?")[0]));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
}).listen(4789);
const base = "http://localhost:4789/app.html";

const fakeSession = {
  access_token: "demo", refresh_token: "demo", token_type: "bearer", expires_in: 999999999,
  expires_at: 4102444800, user: { id: "demo-user", aud: "authenticated", email: "sarah.putri@mail.com", app_metadata: {}, user_metadata: {} },
};
const browser = await chromium.launch();
async function newPage(viewport, dsf) {
  const c = await browser.newContext({ viewport, deviceScaleFactor: dsf, colorScheme: "light" });
  await c.route("**/*", (r) => {
    const u = r.request().url();
    if (u.includes("cdn.jsdelivr.net/npm/@supabase")) return r.fulfill({ path: umd, contentType: "text/javascript" });
    if (u.includes("/db.js")) return r.fulfill({ body: "", contentType: "text/javascript" });
    if (u.includes("supabase.co")) return r.abort();
    return r.continue();
  });
  await c.addInitScript((s) => {
    localStorage.setItem("sb-whiuycpnwudoyfvpkuuc-auth-token", JSON.stringify(s));
    localStorage.removeItem("kk2"); // start from the app's own demo data D
  }, fakeSession);
  const p = await c.newPage();
  p.on("pageerror", (e) => console.log("pageerror", e.message));
  return p;
}
const wait = (p, ms = 700) => p.waitForTimeout(ms);
async function go(p, hash) { await p.evaluate((h) => { location.hash = h; }, hash); await wait(p); }
async function shot(p, name, opts = {}) { await wait(p, 500); await p.screenshot({ path: `${out}/${name}.png`, ...opts }); console.log(name); }
async function el(p, sel, name, nth = 0) {
  const l = p.locator(sel).nth(nth);
  // hide the sticky top bar so it does not overlap element crops
  await p.addStyleTag({ content: ".top{visibility:hidden}" }).then((h) => h.evaluate((n) => n.setAttribute("data-cap", "1")));
  await l.scrollIntoViewIfNeeded(); await wait(p, 300);
  await l.screenshot({ path: `${out}/${name}.png`, animations: "disabled" }); console.log(name);
  await p.evaluate(() => document.querySelectorAll("style[data-cap]").forEach((n) => n.remove()));
}
// Fill the profile the way a user does on the Profil page (same fields, same save()).
async function setProfile(p) {
  await p.evaluate(() => {
    Object.assign(S.pf, { nama: "Nadia Putri", email: "nadia.putri@mail.com", hp: "0812-3456-7890", kampus: "Universitas Diponegoro",
      prodi: "Informatika", smt: "5", lokasi: "Tembalang, Semarang", web: "behance.net/nadiaputri", bio: "Mahasiswa semester 5." });
    save(); route();
  });
  await wait(p);
}
async function hideToast(p) { await p.evaluate(() => { const t = document.getElementById("tt"); if (t) t.innerHTML = ""; }); }

// ---------- Mobile (inside phone mockup) ----------
{
  const p = await newPage({ width: 400, height: 866 }, 3);
  await p.goto(base + "#beranda"); await p.evaluate(() => document.fonts.ready); await wait(p, 1500);
  await setProfile(p);
  await shot(p, "m_beranda_empty");
  await el(p, ".hero", "e_hero");

  // Cari lowongan: default, then filtered
  await go(p, "cari");
  await shot(p, "m_cari");
  await el(p, ".cs .card.sticky", "e_filter_default");
  await el(p, "#res .card.jc", "e_card_0", 0);
  await el(p, "#res .card.jc", "e_card_1", 1);
  await el(p, "#res .card.jc", "e_card_2", 2);
  await p.selectOption("#fl", "Tembalang");
  await p.selectOption("#fc", "Cafe & Restaurant");
  await p.selectOption("#fd", "Jum");
  await p.check("#fv");
  await p.selectOption("#fs", "dekat");
  await p.evaluate(() => document.querySelectorAll("input,select").forEach((e) => e.dispatchEvent(new Event("input"))));
  await wait(p);
  await el(p, ".cs .card.sticky", "e_filter_set");
  await el(p, "#res .card.jc", "e_fcard_0", 0);
  await el(p, "#res .card.jc", "e_fcard_1", 1);
  await p.evaluate(() => scrollTo(0, 0));
  await shot(p, "m_cari_filtered_full", { fullPage: true });
  await p.click("#rs"); await hideToast(p);

  // Detail + shift + safety score
  await go(p, "job-1");
  await shot(p, "m_detail");
  await el(p, ".card.mt", "e_detail_head", 0);
  await el(p, ".dr .card", "e_salary");
  await p.evaluate(() => pick(1, "Jum", 2)); await wait(p);
  await el(p, ".card.mt:has(.sc)", "e_safety");
  await el(p, ".card.mt:has(.sh)", "e_shift");
  await el(p, ".dr .card", "e_salary_shift");
  await el(p, ".dl section", "e_resp", 1);
  await el(p, ".dl section:has(h3:has-text('Profil perusahaan'))", "e_company");

  // Bookmark: Barista card before / after
  await go(p, "cari");
  await hideToast(p);
  await el(p, "#res .card.jc:has-text('Barista')", "e_bm_before");
  await p.evaluate(() => bm(1)); await wait(p, 400);
  await el(p, "#res .card.jc:has-text('Barista')", "e_bm_after");
  await el(p, "#tt", "e_toast_saved");
  await hideToast(p);
  await p.evaluate(() => { bm(7); bm(5); }); await wait(p); await hideToast(p);
  await go(p, "tersimpan");
  await shot(p, "m_tersimpan");
  await shot(p, "m_tersimpan_full", { fullPage: true });

  // Apply: Tutor Privat
  await go(p, "job-5");
  await p.evaluate(() => apply(5)); await wait(p);
  await p.fill("#ms", "Halo! Saya mahasiswa Informatika semester 5, siap mengajar di akhir pekan.");
  await shot(p, "m_apply_modal");
  await el(p, ".mod > div", "e_apply_modal");
  await p.click("#sn"); await wait(p, 400);
  await el(p, "#tt", "e_toast_applied");
  await hideToast(p);
  await go(p, "job-1");
  await p.evaluate(() => apply(1)); await wait(p);
  await p.fill("#ms", "Saya pernah magang barista dan bisa kerja Jumat-Minggu.");
  await p.click("#sn"); await wait(p, 400); await hideToast(p);
  await go(p, "lamaran");
  await el(p, "#pg .mt > .card", "e_app_sent", 0);
  await p.evaluate(() => { const i = S.apps.findIndex((a) => a.j == 1); adv(i); }); await wait(p); await hideToast(p);
  await el(p, "#pg .mt > .card", "e_app_review", 0);
  await p.evaluate(() => { const i = S.apps.findIndex((a) => a.j == 1); adv(i); }); await wait(p); await hideToast(p);
  await el(p, "#pg .mt > .card", "e_app_interview", 0);
  await p.evaluate(() => { const i = S.apps.findIndex((a) => a.j == 1); adv(i); }); await wait(p); await hideToast(p);
  await el(p, "#pg .mt > .card", "e_app_accepted", 0);
  await shot(p, "m_lamaran");
  await shot(p, "m_lamaran_full", { fullPage: true });
  const n = await p.locator("#pg .mt > .card").count();
  for (let i = 0; i < n; i++) await el(p, "#pg .mt > .card", `e_app_${i}`, i);
  await el(p, ".tabs", "e_tabs");

  // Safe Buddy
  await go(p, "safe");
  await shot(p, "m_safe");
  await shot(p, "m_safe_full", { fullPage: true });
  await el(p, ".card.sos", "e_sos");
  await p.click("#sl"); await wait(p); await hideToast(p);
  const cards = p.locator(".g2.mt > .card");
  const names = ["e_safe_interview", "e_safe_location", "e_safe_timer", "e_safe_report"];
  for (let i = 0; i < 4; i++) await el(p, ".g2.mt > .card", names[i], i);
  await p.click("#go2"); await wait(p, 2200); await hideToast(p);
  await el(p, ".g2.mt > .card", "e_safe_timer_on", 2);
  await p.click(".sosb"); await wait(p);
  await el(p, ".mod > div", "e_sos_modal");
  await p.evaluate(() => document.querySelectorAll(".mod").forEach((m) => m.remove()));
  await go(p, "beranda"); await hideToast(p);
  await shot(p, "m_beranda");
  await shot(p, "m_beranda_full", { fullPage: true });
  await p.context().close();
}
// ---------- Desktop (laptop screen in the story scenes) ----------
{
  const p = await newPage({ width: 1440, height: 900 }, 1.5);
  await p.goto(base + "#beranda"); await p.evaluate(() => document.fonts.ready); await wait(p, 1500);
  await setProfile(p);
  await shot(p, "d_beranda");
  await go(p, "cari"); await shot(p, "d_cari");
  await go(p, "job-1"); await shot(p, "d_detail");
  await p.context().close();
}
await browser.close();
server.close();
