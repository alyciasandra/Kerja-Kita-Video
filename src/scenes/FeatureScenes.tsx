import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GlowStage, LilacStage } from "../components/Backgrounds";
import { Headline, Rule, Sub } from "../components/AnimatedText";
import { Phone } from "../components/Phone";
import { UICard } from "../components/UICard";
import { Cursor } from "../components/Cursor";
import { Sticker } from "../components/Sticker";
import { LogoMark, Wordmark } from "../components/Logo";
import { ease, easeInOut, lerp, pop, prog } from "../components/anim";
import { Edge } from "../components/Transitions";
import { C, jakarta, scene, serif, voLocal } from "../theme";

/** Small honest footnote (prototype disclaimers taken from the app's own copy). */
const Note: React.FC<{ text: string; at: number; y?: number; dark?: boolean }> = ({ text, at, y = 1560, dark = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 100, right: 100, top: y, textAlign: "center", fontFamily: jakarta, fontSize: 25, fontWeight: 500, color: dark ? "rgba(237,229,255,.7)" : C.muted, opacity: prog(f, at, 16) }}>
      {text}
    </div>
  );
};

/** Smooth camera over a "world" of UI: focus point (fx, fy) is placed at screen (tx, ty) with zoom s. */
const Camera: React.FC<{ keys: { f: number; x: number; y: number; s: number }[]; tx?: number; ty?: number; children: React.ReactNode }> = ({ keys, tx = 540, ty = 960, children }) => {
  const f = useCurrentFrame();
  const fr = keys.map((k) => k.f);
  const x = lerp(f, fr, keys.map((k) => k.x), easeInOut);
  const y = lerp(f, fr, keys.map((k) => k.y), easeInOut);
  const s = lerp(f, fr, keys.map((k) => k.s), easeInOut);
  return <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${tx - x * s}px, ${ty - y * s}px) scale(${s})` }}>{children}</AbsoluteFill>;
};

/** Lavender focus frame drawn over a real UI field. */
const Focus: React.FC<{ x: number; y: number; w: number; h: number; at: number; until: number; r?: number }> = ({ x, y, w, h, at, until, r = 18 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 16);
  const o = prog(f, until, 12, easeInOut);
  if (p <= 0 || o >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 8,
        top: y - 8,
        width: w + 16,
        height: h + 16,
        borderRadius: r,
        border: `4px solid ${C.p2}`,
        boxShadow: `0 0 0 8px rgba(139,92,246,.18), 0 0 40px rgba(139,92,246,.45)`,
        opacity: p * (1 - o),
        scale: `${1.08 - 0.08 * p}`,
      }}
    />
  );
};

/* ------------------------------------------------------------------ */
/* SEARCH — VO 27.31–33.64 "…berdasarkan lokasi, kategori, atau jadwal…" */
/* ------------------------------------------------------------------ */
export const SearchScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("search");
  const at = (s: number) => voLocal("search", s);
  const lok = at(29.0);
  const kat = at(29.9);
  const jad = at(30.8);
  const fit = at(31.7);
  // real filter panel (e_filter_set: 1104×1740 @3x); world position + scale
  const W = 640;
  const k = W / 1104;
  const PX = 540 - W / 2;
  const PY = 400;
  const field = (y0: number, y1: number) => ({ x: PX + 61 * k, y: PY + y0 * k, w: (990 - 61) * k, h: (y1 - y0) * k });
  const fL = field(375, 501);
  const fK = field(606, 732);
  const fH = field(1074, 1200);
  const fV = { x: PX + 90 * k, y: PY + 1425 * k, w: 640 * k, h: 60 * k };
  const cy = (r: { y: number; h: number }) => r.y + r.h / 2;
  const mid = { x: 540, y: PY + (1740 * k) / 2 };
  const panelIn = prog(f, 0, 30);
  return (
    <Edge dur={dur} fin={8} fout={8}>
      <GlowStage x={50} y={46} />
      <Camera
        ty={900}
        keys={[
          { f: 0, x: mid.x, y: mid.y, s: 1 },
          { f: lok - 10, x: mid.x, y: mid.y, s: 1 },
          { f: lok + 6, x: 540, y: cy(fL), s: 1.5 },
          { f: kat - 4, x: 540, y: cy(fL), s: 1.5 },
          { f: kat + 8, x: 540, y: cy(fK), s: 1.5 },
          { f: jad - 4, x: 540, y: cy(fK), s: 1.5 },
          { f: jad + 8, x: 540, y: cy(fH) + 40, s: 1.45 },
          { f: fit - 6, x: 540, y: cy(fH) + 40, s: 1.45 },
          { f: fit + 22, x: 540, y: mid.y + 60, s: 0.78 },
        ]}
      >
        <div style={{ position: "absolute", left: PX, top: PY, opacity: panelIn, translate: `0px ${(1 - panelIn) * 160}px` }}>
          <UICard src="e_filter_set" width={W} radius={30} />
        </div>
        <Focus {...fL} at={lok - 2} until={kat} />
        <Focus {...fK} at={kat} until={jad} />
        <Focus {...fH} at={jad} until={fit + 4} />
        <Focus {...fV} at={jad + 14} until={fit + 4} r={12} />
      </Camera>
      {/* results land after the filters are set */}
      <div style={{ position: "absolute", left: 70, top: lerp(f, [fit + 10, fit + 40], [1950, 1240]), rotate: `${lerp(f, [fit + 10, fit + 40], [8, -3])}deg` }}>
        <UICard src="e_fcard_0" width={560} glow />
      </div>
      <div style={{ position: "absolute", left: 460, top: lerp(f, [fit + 20, fit + 50], [2000, 1360]), rotate: `${lerp(f, [fit + 20, fit + 50], [-6, 4])}deg` }}>
        <UICard src="e_fcard_1" width={540} />
      </div>
      <div style={{ position: "absolute", left: 80, top: 150 }}>
        <Sub text="Cari Lowongan" start={4} end={fit} from="left" size={40} italic color={C.lavender} />
      </div>
      <AbsoluteFill style={{ top: 150, height: 260, paddingLeft: 80, paddingRight: 80 }}>
        <Headline text="Made to | *fit you.*" start={fit + 8} end={dur + 20} size={100} color="#fff" accentColor={C.lavender} align="right" anim="scale" />
      </AbsoluteFill>
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* DETAILS — VO 34.14–40.58 detail → perusahaan → jadwal → melamar      */
/* ------------------------------------------------------------------ */
type StackCard = { src: string; at: number; w: number; x: number; from: -1 | 1; crop?: { top?: number; height?: number }; pad?: number; rot: number };
const Stack: React.FC<{ cards: StackCard[]; top: number }> = ({ cards, top }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cards.map((c, i) => {
        const p = prog(f, c.at, 26);
        // how far later cards have pushed this one back (continuous, so no jumps)
        const depth = cards.slice(i + 1).reduce((a, n) => a + prog(f, n.at, 26, easeInOut), 0);
        return (
          <div
            key={c.src + i}
            style={{
              position: "absolute",
              left: c.x,
              top: top - depth * 110,
              scale: `${1 - depth * 0.08}`,
              opacity: p * Math.max(0, 1 - depth * 0.38),
              translate: `${(1 - p) * 700 * c.from}px 0px`,
              rotate: `${c.rot * (1 - Math.min(1, depth))}deg`,
              zIndex: i,
              transformOrigin: "50% 0%",
            }}
          >
            <UICard src={c.src} width={c.w} crop={c.crop} pad={c.pad} glow={depth < 0.5 && p > 0.9} />
          </div>
        );
      })}
    </>
  );
};

export const DetailsScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("details");
  const at = (s: number) => voLocal("details", s);
  const detail = at(34.14);
  const company = at(35.7);
  const sched = at(37.3);
  const decide = at(38.3);
  const shiftK = 820 / 1104;
  const salK = 860 / 1104;
  const cards: StackCard[] = [
    { src: "e_detail_head", at: detail - 2, w: 900, x: 90, from: 1, rot: 0 },
    { src: "e_company", at: company - 4, w: 880, x: 100, from: -1, pad: 44, rot: -2 },
    { src: "e_shift", at: sched - 4, w: 820, x: 130, from: 1, crop: { top: 0, height: 1400 * shiftK }, rot: 2 },
    { src: "e_salary_shift", at: decide + 4, w: 860, x: 110, from: -1, crop: { top: 600 * salK, height: 540 * salK }, rot: 0 },
  ];
  const safeAt = company + 22;
  const sp = prog(f, safeAt, 26);
  const safeOut = prog(f, sched - 6, 14, easeInOut);
  const lamar = decide + 30;
  return (
    <Edge dur={dur} fin={10} fout={8} kind="rise">
      <LilacStage x={30} y={70} />
      {/* faint oversized word as depth texture behind the cards */}
      <div style={{ position: "absolute", left: -40, top: 1240, fontFamily: serif, fontStyle: "italic", fontSize: 420, color: C.lavender, opacity: 0.35, translate: `${lerp(f, [0, dur], [0, -120], easeInOut)}px 0px`, whiteSpace: "nowrap" }}>details</div>
      <Stack cards={cards} top={600} />
      {/* the app's Job Safety Score, next to the company profile */}
      <div style={{ position: "absolute", left: 480, top: 980, zIndex: 20, opacity: sp * (1 - safeOut), translate: `${(1 - sp) * 300}px ${safeOut * -80}px`, rotate: "3deg" }}>
        <UICard src="e_safety" width={520} />
      </div>
      {/* "Lamar Sekarang" focus once she decides */}
      <div
        style={{
          position: "absolute",
          zIndex: 30,
          left: 110 + 61 * salK - 6,
          top: 600 + (1004 - 600) * salK - 6,
          width: 977 * salK + 12,
          height: 120 * salK + 12,
          borderRadius: 24,
          border: `4px solid ${C.p2}`,
          boxShadow: "0 0 40px rgba(139,92,246,.6)",
          opacity: prog(f, lamar, 12) * (1 - prog(f, dur - 18, 12)),
          scale: `${1.06 - 0.06 * pop(f, lamar, 18)}`,
        }}
      />
      <div style={{ position: "absolute", left: 80, top: 190 }}>
        <Sub text="Detail lowongan" start={detail + 2} end={decide} from="left" size={40} italic color={C.violet} />
      </div>
      <AbsoluteFill style={{ top: 170, height: 300, paddingLeft: 80, paddingRight: 80 }}>
        <Headline text="Know it *all,* | then apply." start={decide + 6} end={dur + 20} size={96} color={C.deep} accentColor={C.violet} align="left" anim="slide" dir={-1} />
      </AbsoluteFill>
      <Note text="Job Safety Score merangkum aspek verifikasi, bukan jaminan keamanan 100%." at={safeAt + 10} y={1640} dark={false} />
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* BOOKMARK — VO 41.00–45.46 "…Simpan dulu (42.64)…"                   */
/* ------------------------------------------------------------------ */
export const BookmarkScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("bookmark");
  const click = voLocal("bookmark", 42.64);
  const fly = click + 22;
  const shrink = prog(f, fly, 34, easeInOut);
  const W = 860;
  const H = (822 / 1104) * W;
  const CY = 600;
  const bx = 540 - W / 2 + W * 0.893;
  const by = CY + H * 0.158;
  return (
    <Edge dur={dur} fin={8} fout={8}>
      <GlowStage x={50} y={52} />
      {/* saved-jobs page rising to receive the card */}
      <div style={{ position: "absolute", left: 540 - 220, top: 520, perspective: 1600, opacity: prog(f, fly - 4, 16) }}>
        <div style={{ transform: `translateY(${(1 - prog(f, fly - 4, 34)) * 560}px) rotateX(6deg)` }}>
          <Phone width={440} src="m_tersimpan_full" scroll={lerp(f, [fly + 40, dur], [0, 260], easeInOut)} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: lerp(shrink, [0, 1], [540 - W / 2, 540 - 180], easeInOut),
          top: lerp(shrink, [0, 1], [CY, 860], easeInOut),
          scale: `${lerp(shrink, [0, 1], [1, 0.42], easeInOut)}`,
          transformOrigin: "0 0",
          opacity: 1 - prog(f, fly + 26, 10),
          translate: `0px ${(1 - prog(f, 0, 26)) * 420}px`,
        }}
      >
        <div style={{ position: "relative", scale: `${1 + 0.035 * pop(f, click, 10) - 0.035 * prog(f, click + 6, 12)}` }}>
          <UICard src={f < click ? "e_bm_before" : "e_bm_after"} width={W} glow={f >= click} />
          {f >= click && f < click + 22 && (
            <div
              style={{
                position: "absolute",
                left: W * 0.893 - 60,
                top: H * 0.158 - 60,
                width: 120,
                height: 120,
                borderRadius: 999,
                border: `5px solid ${C.lavender}`,
                scale: `${0.4 + prog(f, click, 20)}`,
                opacity: 1 - prog(f, click, 22),
              }}
            />
          )}
        </div>
      </div>
      <div style={{ position: "absolute", left: 540 - 230, top: CY + H + 50, opacity: prog(f, click + 4, 10) * (1 - prog(f, fly, 10)), translate: `0px ${(1 - prog(f, click + 4, 14)) * 30}px` }}>
        <Img src={staticFile("ui/e_toast_saved.png")} style={{ width: 460, borderRadius: 999, boxShadow: "0 20px 40px rgba(0,0,0,.4)" }} />
      </div>
      <Cursor
        path={[
          { f: click - 34, x: 760, y: 1380 },
          { f: click - 8, x: bx - 14, y: by - 8 },
          { f: click + 10, x: bx - 14, y: by - 8 },
          { f: click + 26, x: 940, y: 1560 },
        ]}
        clicks={[click]}
      />
      <AbsoluteFill style={{ top: 190, height: 300, paddingLeft: 80, paddingRight: 80 }}>
        <Headline text="Save it | *for later.*" start={click + 6} end={dur + 20} size={104} color="#fff" accentColor={C.lavender} align="right" anim="rise" />
      </AbsoluteFill>
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* APPLY — VO 45.83–50.83 "Sudah cocok? … pantau perkembangannya…"     */
/* ------------------------------------------------------------------ */
const STEPS = ["Terkirim", "Ditinjau", "Wawancara", "Hasil"];
export const ApplyScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("apply");
  const W = 860;
  const modalH = (996 / 1104) * W;
  const send = voLocal("apply", 47.3); // "...ajukan lamaran"
  const track = voLocal("apply", 48.55); // "pantau perkembangannya"
  const modalOut = prog(f, send + 14, 16, easeInOut);
  const stepAt = [track + 4, track + 26, track + 48];
  const srcs = ["e_app_sent", "e_app_review", "e_app_interview"];
  const lineP = lerp(f, [stepAt[0], stepAt[1], stepAt[2]], [0, 0.333, 0.666], easeInOut);
  const MY = 440;
  return (
    <Edge dur={dur} fin={10} fout={8} kind="rise">
      <LilacStage x={70} y={20} />
      <div
        style={{
          position: "absolute",
          left: 540 - W / 2,
          top: MY,
          opacity: prog(f, 0, 12) * (1 - modalOut),
          scale: `${(0.9 + 0.1 * prog(f, 0, 24)) * (1 - 0.12 * modalOut)}`,
          translate: `0px ${modalOut * -120}px`,
        }}
      >
        <UICard src="e_apply_modal" width={W} />
      </div>
      <Cursor
        path={[
          { f: send - 30, x: 380, y: 1560 },
          { f: send - 6, x: 540 + W / 2 - 120, y: MY + modalH - 70 },
          { f: send + 8, x: 540 + W / 2 - 120, y: MY + modalH - 70 },
          { f: send + 24, x: 980, y: 1500 },
        ]}
        clicks={[send]}
      />
      <div style={{ position: "absolute", left: 540 - 210, top: MY + modalH + 50, opacity: prog(f, send + 2, 10) * (1 - prog(f, send + 26, 10)) }}>
        <Img src={staticFile("ui/e_toast_applied.png")} style={{ width: 420, borderRadius: 999, boxShadow: "0 20px 40px rgba(46,16,101,.3)" }} />
      </div>
      {/* the real application card, its states crossfading in sync with the tracker */}
      <div style={{ position: "absolute", left: 540 - W / 2, top: 560, opacity: prog(f, send + 22, 14), translate: `0px ${(1 - prog(f, send + 22, 24)) * 220}px` }}>
        {srcs.map((s, i) => (
          <div key={s} style={{ position: i ? "absolute" : "relative", top: 0, left: 0, opacity: i === 0 ? 1 : prog(f, stepAt[i] - 4, 10) }}>
            <UICard src={s} width={W} glow={i === 2} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 1400, opacity: prog(f, track - 4, 14) }}>
        <div style={{ position: "relative", height: 130 }}>
          <div style={{ position: "absolute", left: 50, right: 50, top: 46, height: 10, borderRadius: 9, background: "rgba(46,16,101,.12)" }} />
          <div style={{ position: "absolute", left: 50, top: 46, height: 10, borderRadius: 9, width: `${lineP * 800}px`, background: `linear-gradient(90deg,${C.violet},${C.p2})` }} />
          {STEPS.map((s, i) => {
            const t = i < 3 ? stepAt[i] : 99999;
            const done = f >= t;
            const p = pop(f, t, 16);
            return (
              <div key={s} style={{ position: "absolute", left: i * 266.6, width: 100, textAlign: "center" }}>
                <div
                  style={{
                    width: 100,
                    height: 100,
                    borderRadius: 999,
                    margin: "0 auto",
                    background: done ? C.violet : "#fff",
                    border: `4px solid ${done ? C.lavender : "rgba(46,16,101,.15)"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: done ? "#fff" : C.muted,
                    fontSize: 42,
                    fontWeight: 800,
                    fontFamily: jakarta,
                    scale: done ? `${0.8 + 0.2 * p}` : "0.8",
                  }}
                >
                  {done ? "✓" : i + 1}
                </div>
                <div style={{ marginTop: 12, marginLeft: -40, marginRight: -40, fontFamily: jakarta, fontWeight: 700, fontSize: 27, color: done ? C.deep : C.muted }}>{s}</div>
              </div>
            );
          })}
        </div>
      </div>
      {/* "Sudah cocok?" — her satisfied look, a quick cameo */}
      <Sticker pose="proud" width={440} left={30} bottom={-30} seed={5} at={2} until={send + 18} />
      <div style={{ position: "absolute", left: 80, top: 210 }}>
        <Sub text="Sudah cocok?" start={4} end={send + 16} from="left" size={64} italic color={C.violet} />
      </div>
      <AbsoluteFill style={{ top: 180, height: 300, paddingLeft: 80, paddingRight: 80 }}>
        <Headline text="One place, | *every update.*" start={track} end={dur + 20} size={96} color={C.deep} accentColor={C.violet} align="left" anim="rise" />
      </AbsoluteFill>
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* SAFE BUDDY — VO 51.38–59.82 "Dan jangan lupakan keamanan. Ada Safe Buddy…" */
/* ------------------------------------------------------------------ */
export const SafeBuddyScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("safebuddy");
  const safety = voLocal("safebuddy", 52.3);
  const buddy = voLocal("safebuddy", 53.5);
  const support = voLocal("safebuddy", 54.6);
  const tiles = ["e_safe_interview", "e_safe_location", "e_safe_timer_on", "e_safe_report"];
  const tileW = 440;
  const intro = 1 - prog(f, buddy - 8, 16, easeInOut);
  const sosP = prog(f, buddy - 4, 26);
  return (
    <Edge dur={dur} fin={8} fout={12}>
      <GlowStage x={50} y={40} />
      {/* opening beat: oversized, centred */}
      <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 60, paddingRight: 60, opacity: intro, scale: `${1 + (1 - intro) * 0.08}` }}>
        <Headline text="Your safety | *matters.*" start={safety - 10} end={9999} size={124} color="#fff" accentColor={C.lavender} anim="scale" stagger={3} />
      </AbsoluteFill>
      {/* Safe Buddy title, top-left */}
      <div style={{ position: "absolute", left: 80, top: 200, opacity: prog(f, buddy, 18), translate: `${(1 - prog(f, buddy, 28)) * -60}px 0px` }}>
        <div style={{ fontFamily: jakarta, fontWeight: 800, fontSize: 112, color: "#fff", letterSpacing: "-0.035em", lineHeight: 1 }}>
          Safe <span style={{ fontFamily: serif, fontStyle: "italic", fontWeight: 400, color: C.lavender, fontSize: 124 }}>Buddy</span>
        </div>
        <Rule start={buddy + 10} width={220} color={C.lavender} style={{ marginTop: 18 }} />
      </div>
      {/* SOS card (real) */}
      <div style={{ position: "absolute", left: 540 - 450, top: 470, opacity: sosP, translate: `0px ${(1 - sosP) * 120}px` }}>
        <UICard src="e_sos" width={900} />
        <div
          style={{
            position: "absolute",
            right: 52,
            top: "50%",
            width: 150,
            height: 150,
            marginTop: -75,
            borderRadius: 999,
            border: `4px solid ${C.er}`,
            opacity: (1 - ((f % 45) / 45)) * prog(f, buddy + 20, 10),
            scale: `${1 + ((f % 45) / 45) * 0.8}`,
          }}
        />
      </div>
      {tiles.map((t, i) => {
        const a = support + 6 + i * 26;
        const p = prog(f, a, 24);
        const col = i % 2;
        const row = Math.floor(i / 2);
        return (
          <div
            key={t}
            style={{
              position: "absolute",
              left: 80 + col * (tileW + 40),
              top: 880 + row * 310,
              opacity: p,
              scale: `${0.86 + 0.14 * p}`,
              translate: `${(1 - p) * (col ? 80 : -80)}px ${(1 - p) * 40}px`,
            }}
          >
            <UICard src={t} width={tileW} radius={22} crop={{ top: 0, height: 280 }} />
          </div>
        );
      })}
      <Note text="Prototype: fitur darurat masih simulasi, tidak mengirim panggilan atau lokasi sungguhan." at={support + 110} y={1520} />
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* ENDING — VO 60.24 "KerjaKita." 61.38 "Your time, your opportunity." */
/* ------------------------------------------------------------------ */
export const EndingScene: React.FC = () => {
  const f = useCurrentFrame();
  const name = voLocal("ending", 60.24);
  const tagAt = voLocal("ending", 61.38);
  const m = prog(f, name - 4, 30, ease);
  const w = prog(f, name + 8, 26);
  const t1 = prog(f, tagAt, 22);
  const t2 = prog(f, tagAt + 12, 24);
  const sweep = lerp(f, [name + 14, name + 50], [-200, 500], easeInOut);
  const ring = (d: number) => prog(f, name + d, 50, ease);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(70% 45% at 50% 44%, ${C.violet} 0%, ${C.deep} 58%, ${C.night} 100%)`,
        justifyContent: "center",
        alignItems: "center",
        opacity: prog(f, 0, 8),
      }}
    >
      {[0, 10].map((d) => (
        <div key={d} style={{ position: "absolute", top: 960 - 260 - 300, width: 600, height: 600, borderRadius: 999, border: `2px solid ${C.lavender}`, opacity: (1 - ring(d)) * 0.5 * (ring(d) > 0 ? 1 : 0), scale: `${0.4 + ring(d) * 1.4}` }} />
      ))}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 44, translate: "0px -60px" }}>
        <div style={{ scale: `${0.7 + 0.3 * m}`, opacity: m, translate: `0px ${(1 - m) * 40}px`, position: "relative", overflow: "hidden", borderRadius: 88, boxShadow: "0 40px 80px rgba(10,4,30,.45)" }}>
          <LogoMark size={280} />
          <div style={{ position: "absolute", top: -60, left: sweep, width: 90, height: 420, rotate: "20deg", background: "linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent)" }} />
        </div>
        <div style={{ opacity: w, translate: `0px ${(1 - w) * 30}px`, letterSpacing: `${lerp(f, [name + 8, name + 50], [0.05, -0.035])}em` }}>
          <Wordmark size={128} color="#fff" accent={C.lavender} />
        </div>
        <div style={{ textAlign: "center", lineHeight: 1.15 }}>
          <div style={{ fontFamily: jakarta, fontWeight: 600, fontSize: 52, color: "rgba(255,255,255,.92)", opacity: t1, translate: `0px ${(1 - t1) * 24}px` }}>Your time,</div>
          <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 76, color: C.lavender, opacity: t2, translate: `0px ${(1 - t2) * 24}px` }}>your opportunity.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
