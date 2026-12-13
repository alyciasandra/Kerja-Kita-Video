import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GlowStage } from "../components/Backgrounds";
import { Headline, Kicker } from "../components/AnimatedText";
import { Phone } from "../components/Phone";
import { UICard } from "../components/UICard";
import { Cursor } from "../components/Cursor";
import { LogoMark, Wordmark } from "../components/Logo";
import { ease, easeInOut, lerp, pop, prog } from "../components/anim";
import { useEdges } from "../components/Transitions";
import { C, jakarta, scene } from "../theme";

const Edge: React.FC<{ dur: number; children: React.ReactNode; fin?: number; fout?: number }> = ({ dur, children, fin, fout }) => {
  const e = useEdges(dur, fin, fout);
  return <AbsoluteFill style={{ opacity: e.opacity, scale: `${e.scale}`, filter: e.blur > 0.3 ? `blur(${e.blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

const Title: React.FC<{ kicker: string; text: string; dur: number }> = ({ kicker, text, dur }) => (
  <AbsoluteFill style={{ top: 150, height: 360, alignItems: "center" }}>
    <Kicker text={kicker} start={2} style={{ marginBottom: 22 }} />
    <Headline text={text} start={6} end={dur + 30} size={84} color="#fff" accentColor="#C3B4FF" />
  </AbsoluteFill>
);

const Note: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: 1520,
        textAlign: "center",
        fontFamily: jakarta,
        fontSize: 26,
        fontWeight: 500,
        color: "rgba(255,255,255,.72)",
        opacity: prog(f, at, 14),
      }}
    >
      {text}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 5 — CARI LOWONGAN (search + filters)                          */
/* ------------------------------------------------------------------ */
const Chip: React.FC<{ label: string; at: number }> = ({ label, at }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 16);
  const on = prog(f, at + 8, 8);
  return (
    <div
      style={{
        padding: "16px 26px",
        borderRadius: 999,
        fontFamily: jakarta,
        fontWeight: 700,
        fontSize: 30,
        color: on > 0.5 ? "#fff" : C.ink,
        background: `rgba(${Math.round(255 - 164 * on)},${Math.round(255 - 194 * on)},${Math.round(255 - 10 * on)},1)`,
        boxShadow: on > 0.5 ? "0 10px 30px rgba(91,61,245,.55)" : "0 10px 24px rgba(0,0,0,.2)",
        scale: `${p}`,
        opacity: p,
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      {on > 0.5 && <span>✓</span>}
      {label}
    </div>
  );
};

export const SearchScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("search");
  const phoneIn = prog(f, 0, 34);
  const typed = "barista".slice(0, Math.max(0, Math.floor((f - 26) / 3)));
  // Real filter values of the app's "Cari Lowongan" panel
  const chips = ["Cafe & Restaurant", "Hari: Jum", "Radius 10 km", "Perusahaan terverifikasi", "Terdekat"];
  return (
    <Edge dur={dur} fin={8}>
      <GlowStage x={50} y={55} />
      {/* phone, tilted */}
      <div style={{ position: "absolute", left: 60, top: 540, perspective: 1800 }}>
        <div
          style={{
            transform: `translateY(${(1 - phoneIn) * 600}px) rotateY(${18 - phoneIn * 4}deg) rotateX(${8}deg) rotateZ(${(1 - phoneIn) * -10}deg)`,
          }}
        >
          <Phone width={440} src="m_cari_filtered_full" scroll={lerp(f, [90, 190], [0, 520], easeInOut)} />
        </div>
      </div>
      {/* search bar */}
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          top: 500,
          height: 110,
          borderRadius: 30,
          background: "#fff",
          boxShadow: "0 30px 70px rgba(0,0,0,.45), 0 0 0 4px rgba(138,99,255,.6)",
          display: "flex",
          alignItems: "center",
          padding: "0 34px",
          gap: 22,
          fontFamily: jakarta,
          fontSize: 38,
          color: C.ink,
          opacity: prog(f, 12, 12),
          scale: `${0.9 + 0.1 * pop(f, 12, 18)}`,
        }}
      >
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={C.p} strokeWidth="2.4" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span style={{ fontWeight: 600 }}>
          {typed || <span style={{ color: C.muted, fontWeight: 500 }}>Posisi atau perusahaan</span>}
          <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: C.p }}>|</span>
        </span>
        <div style={{ flex: 1 }} />
        <div style={{ padding: "14px 28px", borderRadius: 18, background: `linear-gradient(135deg,${C.p},${C.p2})`, color: "#fff", fontWeight: 700, fontSize: 30 }}>Cari</div>
      </div>
      {/* filter chips */}
      <div style={{ position: "absolute", left: 520, top: 680, width: 520, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 18 }}>
        {chips.map((c, i) => (
          <Chip key={c} label={c} at={56 + i * 11} />
        ))}
      </div>
      {/* results */}
      <div
        style={{
          position: "absolute",
          left: 470,
          top: lerp(f, [120, 150], [1700, 1080]),
          rotate: `${lerp(f, [120, 150], [10, 3])}deg`,
        }}
      >
        <UICard src="e_fcard_0" width={520} glow />
      </div>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: lerp(f, [134, 166], [1800, 1180]),
          rotate: `${lerp(f, [134, 166], [-8, -4])}deg`,
          opacity: prog(f, 134, 10),
        }}
      >
        <UICard src="e_fcard_1" width={430} />
      </div>
      <Title kicker="FITUR 01 · CARI LOWONGAN" text="FIND YOUR *PERFECT* FIT" dur={dur} />
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 6 — DETAIL, JOB SAFETY SCORE & SHIFT                          */
/* ------------------------------------------------------------------ */
export const DetailsScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("details");
  // stacked cards; each new one lands in front, older ones step back
  const cards = [
    { src: "e_detail_head", at: 4, w: 900, crop: undefined as undefined | { top?: number; height?: number } },
    { src: "e_salary_shift", at: 34, w: 860, crop: { top: 0, height: 560 } },
    { src: "e_safety", at: 70, w: 880, crop: undefined },
    { src: "e_shift", at: 112, w: 860, crop: { top: 210, height: 560 } },
  ];
  const landed = cards.filter((c) => f >= c.at + 10).length;
  return (
    <Edge dur={dur}>
      <GlowStage x={50} y={60} />
      {cards.map((c, i) => {
        const p = prog(f, c.at, 22);
        const depth = Math.max(0, landed - 1 - i);
        return (
          <div
            key={c.src}
            style={{
              position: "absolute",
              left: 540 - c.w / 2,
              top: 560 + i * 60 - depth * 70 + (1 - p) * 700,
              scale: `${1 - depth * 0.07}`,
              opacity: p * (1 - depth * 0.28),
              filter: depth > 0 ? `blur(${depth * 2.5}px)` : undefined,
              zIndex: i,
              transformOrigin: "50% 0%",
            }}
          >
            <UICard src={c.src} width={c.w} crop={c.crop} glow={depth === 0 && p > 0.9} />
          </div>
        );
      })}
      {/* score highlight ring */}
      {f > 84 && f < 120 && (
        <div
          style={{
            position: "absolute",
            left: 790,
            top: 700,
            width: 150,
            height: 150,
            borderRadius: 999,
            border: `5px solid ${C.ok}`,
            opacity: 1 - prog(f, 108, 12),
            scale: `${pop(f, 84, 16)}`,
            boxShadow: `0 0 40px ${C.ok}`,
            zIndex: 10,
          }}
        />
      )}
      <Note text="Job Safety Score merangkum 4 aspek verifikasi — bukan jaminan keamanan 100%." at={78} />
      <Title kicker="FITUR 02 · DETAIL & JADWAL" text="KNOW BEFORE *YOU APPLY*" dur={dur} />
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 7 — BOOKMARK / LOWONGAN TERSIMPAN                             */
/* ------------------------------------------------------------------ */
export const BookmarkScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("bookmark");
  const click = 32;
  const shrink = prog(f, 70, 30, easeInOut);
  const W = 860;
  const H = (822 / 1104) * W;
  return (
    <Edge dur={dur}>
      <GlowStage x={50} y={55} />
      {/* saved-jobs page arriving */}
      <div style={{ position: "absolute", left: 540 - 220, top: 560, perspective: 1600, opacity: prog(f, 66, 16) }}>
        <div style={{ transform: `translateY(${(1 - prog(f, 66, 30)) * 500}px) rotateX(6deg)` }}>
          <Phone width={440} src="m_tersimpan_full" scroll={lerp(f, [100, 138], [0, 300], easeInOut)} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: lerp(shrink, [0, 1], [540 - W / 2, 540 - 190]),
          top: lerp(shrink, [0, 1], [640, 900]),
          scale: `${lerp(shrink, [0, 1], [1, 0.42])}`,
          transformOrigin: "0 0",
          opacity: 1 - prog(f, 96, 8),
          translate: `0px ${(1 - prog(f, 0, 20)) * 400}px`,
        }}
      >
        <div style={{ position: "relative", scale: `${1 + 0.04 * pop(f, click, 10) - 0.04 * prog(f, click + 6, 10)}` }}>
          <UICard src={f < click ? "e_bm_before" : "e_bm_after"} width={W} glow={f >= click} />
          {/* bookmark pop burst */}
          {f >= click && f < click + 20 && (
            <div
              style={{
                position: "absolute",
                left: W * 0.893 - 60,
                top: H * 0.158 * 1 - 60,
                width: 120,
                height: 120,
                borderRadius: 999,
                border: `5px solid ${C.p2}`,
                scale: `${0.4 + prog(f, click, 16)}`,
                opacity: 1 - prog(f, click, 18),
              }}
            />
          )}
        </div>
      </div>
      {/* toast from the app */}
      <div
        style={{
          position: "absolute",
          left: 540 - 220,
          top: 640 + H + 40,
          opacity: prog(f, click + 4, 8) * (1 - prog(f, 64, 8)),
          translate: `0px ${(1 - prog(f, click + 4, 12)) * 30}px`,
        }}
      >
        <Img src={staticFile("ui/e_toast_saved.png")} style={{ width: 440, borderRadius: 999, boxShadow: "0 20px 40px rgba(0,0,0,.4)" }} />
      </div>
      <Cursor
        path={[
          { f: 8, x: 720, y: 1300 },
          { f: 28, x: 540 - W / 2 + W * 0.893 - 14, y: 640 + H * 0.158 - 8 },
          { f: 50, x: 540 - W / 2 + W * 0.893 - 14, y: 640 + H * 0.158 - 8 },
          { f: 66, x: 900, y: 1500 },
        ]}
        clicks={[click]}
      />
      <Title kicker="FITUR 03 · LOWONGAN TERSIMPAN" text="SAVE IT *FOR LATER*" dur={dur} />
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 8 — LAMAR & PANTAU STATUS                                     */
/* ------------------------------------------------------------------ */
const STEPS = ["Terkirim", "Ditinjau", "Wawancara", "Hasil"];
export const ApplyScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("apply");
  const W = 860;
  const modalH = (996 / 1104) * W;
  const send = 30;
  const modalOut = prog(f, 44, 14, easeInOut);
  // status progression in sync with the real captures
  const stepAt = [62, 86, 110];
  const step = stepAt.filter((s) => f >= s).length; // 0..3
  const srcs = ["e_app_sent", "e_app_review", "e_app_interview", "e_app_accepted"];
  const lineP = lerp(f, [56, 70, 86, 94, 110, 118], [0, 0, 0.333, 0.333, 0.666, 0.666]);
  return (
    <Edge dur={dur}>
      <GlowStage x={50} y={58} />
      {/* application modal (real) */}
      <div
        style={{
          position: "absolute",
          left: 540 - W / 2,
          top: 560,
          opacity: prog(f, 0, 10) * (1 - modalOut),
          scale: `${(0.85 + 0.15 * pop(f, 0, 20)) * (1 - 0.2 * modalOut)}`,
        }}
      >
        <UICard src="e_apply_modal" width={W} />
      </div>
      <Cursor
        path={[
          { f: 6, x: 400, y: 1500 },
          { f: 26, x: 540 + W / 2 - 120, y: 560 + modalH - 70 },
          { f: 40, x: 540 + W / 2 - 120, y: 560 + modalH - 70 },
          { f: 54, x: 980, y: 1400 },
        ]}
        clicks={[send]}
      />
      <div style={{ position: "absolute", left: 540 - 200, top: 1430, opacity: prog(f, send + 2, 8) * (1 - prog(f, 60, 8)) }}>
        <Img src={staticFile("ui/e_toast_applied.png")} style={{ width: 400, borderRadius: 999, boxShadow: "0 20px 40px rgba(0,0,0,.4)" }} />
      </div>
      {/* application card, real states crossfading */}
      <div style={{ position: "absolute", left: 540 - W / 2, top: 600, opacity: prog(f, 52, 12), translate: `0px ${(1 - prog(f, 52, 20)) * 200}px` }}>
        {srcs.slice(0, 3).map((s, i) => (
          <div key={s} style={{ position: i ? "absolute" : "relative", top: 0, left: 0, opacity: i <= step ? 1 : 0 }}>
            <UICard src={s} width={W} glow={i === step} />
          </div>
        ))}
      </div>
      {/* big animated tracker */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 1340, opacity: prog(f, 58, 12) }}>
        <div style={{ position: "relative", height: 120 }}>
          <div style={{ position: "absolute", left: 50, right: 50, top: 46, height: 10, borderRadius: 9, background: "rgba(255,255,255,.18)" }} />
          <div style={{ position: "absolute", left: 50, top: 46, height: 10, borderRadius: 9, width: `${lineP * 800}px`, background: `linear-gradient(90deg,${C.ok},#5BE0B4)` }} />
          {STEPS.map((s, i) => {
            const done = i <= step && i < 3;
            const p = pop(f, i === 0 ? 58 : stepAt[i - 1] ?? 999, 14);
            return (
              <div key={s} style={{ position: "absolute", left: i * 266.6, width: 100, textAlign: "center" }}>
                <div
                  style={{
                    width: 100,
                    height: 100,
                    borderRadius: 999,
                    margin: "0 auto",
                    background: done ? C.ok : "rgba(255,255,255,.14)",
                    border: `4px solid ${done ? "#7BE7C3" : "rgba(255,255,255,.3)"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 44,
                    fontWeight: 800,
                    fontFamily: jakarta,
                    scale: done ? `${0.8 + 0.2 * p}` : "0.8",
                  }}
                >
                  {done ? "✓" : i + 1}
                </div>
                <div style={{ marginTop: 12, marginLeft: -40, marginRight: -40, fontFamily: jakarta, fontWeight: 700, fontSize: 28, color: done ? "#fff" : "rgba(255,255,255,.55)" }}>
                  {s}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Title kicker="FITUR 04 · LAMARAN SAYA" text="YOUR APPLICATION, *TRACKED*" dur={dur} />
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 9 — SAFE BUDDY                                                */
/* ------------------------------------------------------------------ */
export const SafeBuddyScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("safebuddy");
  const tiles = [
    { src: "e_safe_interview", label: "Safe Interview", crop: { top: 0, height: 560 } },
    { src: "e_safe_location", label: "Live Location Sharing", crop: { top: 0, height: 560 } },
    { src: "e_safe_timer_on", label: "Safety Check-in Timer", crop: { top: 0, height: 560 } },
    { src: "e_safe_report", label: "Laporan Anonim", crop: { top: 0, height: 560 } },
  ];
  const tileW = 440;
  const scaleK = tileW / 1104;
  return (
    <Edge dur={dur} fout={14}>
      <GlowStage x={50} y={55} />
      {/* SOS card (real) */}
      <div style={{ position: "absolute", left: 540 - 450, top: 520, opacity: prog(f, 4, 12), scale: `${0.9 + 0.1 * pop(f, 4, 20)}` }}>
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
            opacity: (1 - ((f % 40) / 40)) * prog(f, 20, 10),
            scale: `${1 + (f % 40) / 40}`,
          }}
        />
      </div>
      {tiles.map((t, i) => {
        const at = 40 + i * 16;
        const p = pop(f, at, 20);
        const col = i % 2;
        const row = Math.floor(i / 2);
        return (
          <div
            key={t.src}
            style={{
              position: "absolute",
              left: 80 + col * (tileW + 40),
              top: 900 + row * 300,
              opacity: prog(f, at, 10),
              scale: `${0.7 + 0.3 * p}`,
              translate: `0px ${(1 - p) * 80}px`,
            }}
          >
            <UICard src={t.src} width={tileW} radius={22} crop={{ top: (t.crop.top ?? 0) * scaleK, height: 270 }} />
          </div>
        );
      })}
      <Note text="Prototype: fitur darurat di aplikasi masih bersifat simulasi — tidak mengirim panggilan atau lokasi sungguhan." at={110} />
      <Title kicker="FITUR 05 · SAFE BUDDY" text="YOUR SAFETY *MATTERS*" dur={dur} />
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 10 — LOGO ENDING                                              */
/* ------------------------------------------------------------------ */
export const EndingScene: React.FC = () => {
  const f = useCurrentFrame();
  const m = pop(f, 10, 26);
  const w = prog(f, 26, 24);
  const tag = prog(f, 56, 24);
  const sweep = lerp(f, [30, 70], [-400, 1400], easeInOut);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(70% 45% at 50% 46%, ${C.p2} 0%, ${C.p} 45%, ${C.deep} 100%)`,
        justifyContent: "center",
        alignItems: "center",
        opacity: prog(f, 0, 8),
      }}
    >
      <div style={{ position: "absolute", width: 1200, height: 1200, background: "radial-gradient(closest-side, rgba(255,255,255,.35), rgba(255,255,255,0))", opacity: m }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40, translate: "0px -40px" }}>
        <div style={{ scale: `${0.6 + 0.4 * m}`, opacity: m, filter: `drop-shadow(0 30px 60px rgba(20,10,60,.5))`, position: "relative", overflow: "hidden", borderRadius: 90 }}>
          <LogoMark size={280} id="end" />
          <div style={{ position: "absolute", top: -50, left: sweep - 1000, width: 120, height: 400, rotate: "20deg", background: "rgba(255,255,255,.5)", filter: "blur(16px)" }} />
        </div>
        <div style={{ opacity: w, translate: `0px ${(1 - w) * 30}px`, letterSpacing: `${lerp(f, [26, 70], [0.06, -0.035])}em` }}>
          <Wordmark size={124} color="#fff" accent="#FFD2C2" />
        </div>
        <div
          style={{
            fontFamily: jakarta,
            fontWeight: 600,
            fontSize: 38,
            letterSpacing: `${lerp(f, [56, 100], [0.5, 0.22])}em`,
            color: "rgba(255,255,255,.85)",
            opacity: tag,
            textTransform: "uppercase",
          }}
        >
          Your Time. Your Opportunity.
        </div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: prog(f, 136, 14, ease) }} />
    </AbsoluteFill>
  );
};
