import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Sticker } from "../components/Sticker";
import { RoomBack } from "../components/Room";
import { Headline, Sub } from "../components/AnimatedText";
import { GlowStage } from "../components/Backgrounds";
import { Phone } from "../components/Phone";
import { UICard } from "../components/UICard";
import { LogoMark, Wordmark } from "../components/Logo";
import { ease, easeInOut, lerp, pop, prog } from "../components/anim";
import { Edge } from "../components/Transitions";
import { C, jakarta, scene, serif, voLocal } from "../theme";

/* ------------------------------------------------------------------ */
/* 2.5D camera: layers at different depths inside one perspective box  */
/* ------------------------------------------------------------------ */
const P = 1400;
/** A full-frame layer pushed to depth z; scale-compensated so it frames 1:1 at rest. */
const Layer: React.FC<{ z: number; extra?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ z, extra = 1, children, style }) => (
  <AbsoluteFill style={{ transform: `translateZ(${z}px) scale(${((P - z) / P) * extra})`, ...style }}>{children}</AbsoluteFill>
);
const World: React.FC<{ dolly: number; orbit: number; pitch?: number; children: React.ReactNode }> = ({ dolly, orbit, pitch = 0, children }) => (
  <AbsoluteFill style={{ perspective: P, perspectiveOrigin: "50% 46%", overflow: "hidden" }}>
    <AbsoluteFill style={{ transformStyle: "preserve-3d", transform: `translateZ(${dolly}px) rotateY(${orbit}deg) rotateX(${pitch}deg)` }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);

/** Out-of-focus foreground: plant leaves + string-light bokeh (no blur filter, soft gradients only). */
const Foreground: React.FC<{ o?: number }> = ({ o = 1 }) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f / 36) * 4;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <radialGradient id="bk" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFE2A8" stopOpacity={0.55} />
            <stop offset="0.6" stopColor="#FFE2A8" stopOpacity={0.18} />
            <stop offset="1" stopColor="#FFE2A8" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4E6B4F" />
            <stop offset="1" stopColor="#2E4430" />
          </linearGradient>
        </defs>
        <g opacity={0.9} style={{ transformOrigin: "-40px 1900px", rotate: `${sw * 0.4}deg` }}>
          <path d="M-60 1980 Q60 1660 250 1560 Q170 1760 -20 1990 Z" fill="url(#leaf)" />
          <path d="M-80 1940 Q-20 1560 120 1380 Q130 1640 -10 1960 Z" fill="url(#leaf)" opacity={0.85} />
        </g>
        <path d="M1140 1990 Q1010 1720 860 1660 Q930 1830 1100 2000 Z" fill="url(#leaf)" opacity={0.8} />
        {[
          [940, 220, 90],
          [120, 380, 70],
          [1010, 900, 60],
          [60, 1120, 55],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y + Math.sin(f / 40 + i) * 6} r={r} fill="url(#bk)" />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 1 — OPENING (VO 0.00–4.93)                                    */
/* ------------------------------------------------------------------ */
const Floor: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
    <defs>
      <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#CBAE88" />
        <stop offset="1" stopColor="#A9875F" />
      </linearGradient>
    </defs>
    <rect x="0" y="1440" width="1080" height="480" fill="url(#floorg)" />
    <rect x="0" y="1430" width="1080" height="16" fill="#F4EBDD" />
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M0 ${1500 + i * 90} H1080`} stroke="#9C7B55" strokeWidth="3" opacity={0.35} />
    ))}
  </svg>
);

export const OpeningScene: React.FC = () => {
  const { dur } = scene("opening");
  const own = voLocal("opening", 3.2); // "...penghasilan sendiri?"
  const x = own - 6;
  return (
    <>
      <Sequence durationInFrames={own + 2} layout="absolute-fill">
        <OpeningWide dur={dur} />
      </Sequence>
      <Sequence from={x} durationInFrames={dur - x} layout="absolute-fill">
        <OpeningClose dur={dur - x} />
      </Sequence>
    </>
  );
};

/** Wide 2.5D shot: wall, headline, her (full body), foreground, each at its own depth. */
const OpeningWide: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const dolly = lerp(f, [0, dur], [-60, 260], easeInOut);
  const orbit = lerp(f, [0, dur], [-6, 4], easeInOut);
  const pitch = lerp(f, [0, dur], [2, -1], easeInOut);
  return (
    <AbsoluteFill>
      <World dolly={dolly} orbit={orbit} pitch={pitch}>
        <Layer z={-700} extra={1.1}>
          <RoomBack>
            <Floor />
          </RoomBack>
        </Layer>
        <Layer z={-430}>
          <div style={{ position: "absolute", left: 20, top: 440, width: 640, height: 520, background: `radial-gradient(closest-side, ${C.cream}f0, ${C.cream}00)` }} />
          <AbsoluteFill style={{ top: 560, height: 300, paddingLeft: 90 }}>
            <Headline text="In this | *economy...*" start={12} end={9999} size={104} color={C.ink} accentColor={C.violet} align="left" anim="rise" />
          </AbsoluteFill>
        </Layer>
        <Layer z={-240}>
          {/* contact shadow on the floor */}
          <div style={{ position: "absolute", left: 600, top: 1655, width: 400, height: 70, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(60,35,20,.35), rgba(60,35,20,0))" }} />
          <Sticker pose="stand" width={432} left={590} bottom={210} seed={1} style={{ rotate: `${lerp(f, [0, dur], [3, -2], easeInOut)}deg` }} />
        </Layer>
        <Layer z={320}>
          <Foreground />
        </Layer>
      </World>
    </AbsoluteFill>
  );
};

/** Punch-in on "penghasilan sendiri": she daydreams. */
const OpeningClose: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const i = prog(f, 0, 8, easeInOut);
  return (
    <Edge dur={dur} fin={1} fout={8}>
      <AbsoluteFill style={{ opacity: i }}>
        <AbsoluteFill style={{ scale: "1.35", filter: "blur(10px)", transformOrigin: "70% 40%" }}>
          <RoomBack />
        </AbsoluteFill>
        <AbsoluteFill style={{ scale: `${lerp(f, [0, dur], [1.04, 1.1], easeInOut)}`, transformOrigin: "50% 100%" }}>
          <Sticker pose="dreamy" width={1060} left={20} bottom={-20} seed={2} />
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 90, top: 300, width: 700 }}>
          <Sub text="your own income," start={4} end={9999} from="left" size={66} italic color={C.deep} />
          <Sub text="at your own pace." start={12} end={9999} from="left" size={66} italic color={C.violet} />
        </div>
      </AbsoluteFill>
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 2 — THE STRUGGLE (VO 5.12–15.33)                              */
/* ------------------------------------------------------------------ */
const WarnTag: React.FC<{ text: string; at: number; tone?: "er" | "wr" }> = ({ text, at, tone = "er" }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 14);
  const col = tone === "er" ? C.er : "#D9820B";
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 999, background: `${col}1f`, color: col, fontWeight: 700, fontSize: 22, scale: `${p}`, opacity: Math.min(1, p), marginTop: 12 }}>
      <span style={{ fontSize: 22 }}>!</span>
      {text}
    </div>
  );
};

/** Generic job-board chaos (not KerjaKita): many tabs, vague listings. */
const MessyBrowser: React.FC = () => {
  const f = useCurrentFrame();
  const tabs = ["Loker Semarang", "Info Part Time", "Grup Loker", "Lowongan 2026", "Loker Mhs", "Kerja Sampingan"];
  const listings = [
    ["Staff Toko", "Gaji tidak dicantumkan", 14, "wr"],
    ["Crew Cafe", "Jam kerja tidak jelas", 26, "er"],
    ["Admin", "Lokasi tidak jelas", 38, "wr"],
    ["Freelance", "Kontak perekrut tidak ada", 50, "er"],
  ] as const;
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        top: 360,
        width: 980,
        height: 860,
        borderRadius: 28,
        background: "#F4F2EE",
        boxShadow: "0 40px 100px rgba(40,25,10,.3)",
        overflow: "hidden",
        fontFamily: jakarta,
        rotate: `${lerp(f, [0, 110], [-2.5, 0.5], easeInOut)}deg`,
      }}
    >
      <div style={{ display: "flex", gap: 6, padding: "18px 18px 0", background: "#E2DED6" }}>
        {tabs.map((t, i) => {
          const p = prog(f, i * 4, 12);
          return (
            <div
              key={t}
              style={{
                flex: 1,
                minWidth: 0,
                padding: "14px 14px",
                borderRadius: "14px 14px 0 0",
                background: i === tabs.length - 1 ? "#F4F2EE" : "#D3CEC4",
                fontSize: 19,
                fontWeight: 600,
                color: "#5A5650",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                opacity: p,
                translate: `0px ${(1 - p) * 20}px`,
              }}
            >
              {t}
            </div>
          );
        })}
      </div>
      <div style={{ padding: 30, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        {listings.map(([t, w, at, tone]) => {
          const p = pop(f, at - 10, 18);
          return (
            <div key={t} style={{ background: "#fff", borderRadius: 22, padding: 24, opacity: Math.min(1, p), scale: `${0.88 + 0.12 * p}` }}>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div style={{ width: 54, height: 54, borderRadius: 14, background: "#DDD8CF" }} />
                <div style={{ fontWeight: 700, fontSize: 28, color: C.ink }}>{t}</div>
              </div>
              <div style={{ marginTop: 16, height: 12, width: "85%", borderRadius: 6, background: "#ECE8E1" }} />
              <div style={{ marginTop: 10, height: 12, width: "60%", borderRadius: 6, background: "#ECE8E1" }} />
              <WarnTag text={w} at={at + 8} tone={tone} />
            </div>
          );
        })}
      </div>
      <div style={{ margin: "0 30px", display: "flex", flexDirection: "column", gap: 14 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ height: 70, borderRadius: 18, background: "#fff", opacity: prog(f, 60 + i * 6, 12) }} />
        ))}
      </div>
    </div>
  );
};

/** Problem card used on the VO beats (schedule clash, distance, unclear info). */
const ProblemCard: React.FC<{ at: number; x: number; y: number; w: number; rot: number; from: -1 | 1; children: React.ReactNode }> = ({ at, x, y, w, rot, from, children }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 24);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + Math.sin((f + at) / 34) * 6,
        width: w,
        padding: 28,
        borderRadius: 30,
        background: "#fff",
        boxShadow: "0 26px 60px rgba(46,16,101,.18)",
        fontFamily: jakarta,
        opacity: p,
        translate: `${(1 - p) * 120 * from}px 0px`,
        rotate: `${rot * p}deg`,
      }}
    >
      {children}
    </div>
  );
};

const ScheduleClash: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const clash = prog(f, at + 14, 16);
  return (
    <div>
      <div style={{ fontSize: 22, fontWeight: 700, color: C.muted, letterSpacing: ".08em" }}>RABU</div>
      <div style={{ position: "relative", height: 210, marginTop: 14 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: i * 56, borderTop: "2px dashed #EEE8F7" }}>
            <span style={{ fontSize: 17, color: C.muted }}>{["13.00", "14.00", "15.00", "16.00"][i]}</span>
          </div>
        ))}
        <div style={{ position: "absolute", left: 80, right: 10, top: 10, height: 120, borderRadius: 16, background: C.lilac, border: `2px solid ${C.lavender}`, padding: "12px 16px", fontWeight: 700, fontSize: 24, color: C.deep }}>
          Kuliah
        </div>
        <div
          style={{
            position: "absolute",
            left: 120,
            right: -10,
            top: 72,
            height: 120,
            borderRadius: 16,
            background: `${C.er}18`,
            border: `2px solid ${C.er}`,
            padding: "12px 16px",
            fontWeight: 700,
            fontSize: 24,
            color: C.er,
            translate: `${(1 - clash) * 260}px 0px`,
            opacity: clash,
          }}
        >
          Shift kerja
        </div>
      </div>
    </div>
  );
};

const Distance: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const d = prog(f, at + 6, 40, easeInOut);
  const len = 560;
  return (
    <div>
      <svg viewBox="0 0 400 200" style={{ width: "100%", display: "block" }}>
        <rect width="400" height="200" rx="18" fill="#F4F1FA" />
        <path d="M0 130 H400 M120 0 V200 M300 0 V200 M0 60 Q200 80 400 40" stroke="#E4DDF2" strokeWidth="10" fill="none" />
        <path d="M40 160 Q120 150 160 100 T300 70 T370 30" stroke={C.violet} strokeWidth="6" fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - d)} />
        <circle cx="40" cy="160" r="10" fill={C.deep} />
        <g opacity={d > 0.95 ? 1 : 0}>
          <path d="M370 30 c-12 0 -20 9 -20 20 c0 14 20 32 20 32 s20 -18 20 -32 c0 -11 -8 -20 -20 -20 z" fill={C.er} transform="translate(0 -40)" />
        </g>
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontWeight: 800, fontSize: 30, color: C.ink }}>
        <span>{(d * 18).toFixed(1)} km</span>
        <span style={{ color: C.er, fontWeight: 700, fontSize: 24 }}>± 55 menit</span>
      </div>
    </div>
  );
};

const Unclear: React.FC = () => (
  <div>
    <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
      <div style={{ width: 54, height: 54, borderRadius: 14, background: "#DDD8CF" }} />
      <div style={{ fontWeight: 800, fontSize: 28, color: C.ink }}>Dicari Staf</div>
    </div>
    {[
      ["Gaji", "nego?"],
      ["Jadwal", "menyesuaikan?"],
      ["Perusahaan", "—"],
    ].map(([k, v]) => (
      <div key={k} style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontSize: 24 }}>
        <span style={{ color: C.muted }}>{k}</span>
        <span style={{ fontWeight: 700, color: "#D9820B" }}>{v}</span>
      </div>
    ))}
  </div>
);

const Question: React.FC<{ x: number; y: number; at: number; size: number }> = ({ x, y, at, size }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 20);
  return (
    <div style={{ position: "absolute", left: x, top: y + Math.sin((f + at) / 20) * 8, fontFamily: serif, fontStyle: "italic", fontSize: size, color: C.violet, opacity: Math.min(1, p), scale: `${p}` }}>?</div>
  );
};

export const StruggleScene: React.FC = () => {
  const { dur } = scene("struggle");
  const A = 106; // browser chaos ("Tapi, cari kerja part-time itu nggak selalu gampang.")
  const B = 212; // problems: clash, distance → then close-up on "informasi ... bikin bingung"
  return (
    <>
      <Sequence durationInFrames={A} layout="absolute-fill">
        <StruggleA dur={A} />
      </Sequence>
      <Sequence from={A} durationInFrames={B - A} layout="absolute-fill">
        <StruggleB dur={B - A} off={A} />
      </Sequence>
      <Sequence from={B} durationInFrames={dur - B} layout="absolute-fill">
        <StruggleC dur={dur - B} off={B} />
      </Sequence>
    </>
  );
};

const StruggleA: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Edge dur={dur} fin={8} fout={6}>
      <AbsoluteFill style={{ scale: "1.25", filter: "blur(12px)" }}>
        <RoomBack dim={0.08} />
      </AbsoluteFill>
      <AbsoluteFill style={{ scale: `${lerp(f, [0, dur], [1.0, 1.08], easeInOut)}`, transformOrigin: "50% 40%" }}>
        <MessyBrowser />
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 1300, height: 360, paddingLeft: 80, paddingRight: 80 }}>
        <Headline text="Too many | *options.*" start={8} end={dur + 14} size={118} color={C.ink} accentColor={C.er} align="left" anim="slide" dir={-1} stagger={5} />
      </AbsoluteFill>
    </Edge>
  );
};

const StruggleB: React.FC<{ dur: number; off: number }> = ({ dur, off }) => {
  const f = useCurrentFrame();
  const clashAt = voLocal("struggle", 8.9) - off;
  const farAt = voLocal("struggle", 10.5) - off;
  return (
    <Edge dur={dur} fin={6} fout={6}>
      <AbsoluteFill style={{ scale: "1.18", filter: "blur(10px)" }}>
        <RoomBack dim={0.12} />
      </AbsoluteFill>
      <AbsoluteFill style={{ scale: `${lerp(f, [0, dur], [1, 1.05], easeInOut)}`, transformOrigin: "50% 100%" }}>
        <Sticker pose="pout" width={1000} left={60} bottom={-30} seed={4} />
      </AbsoluteFill>
      <ProblemCard at={clashAt - 4} x={60} y={250} w={470} rot={-3} from={-1}>
        <ScheduleClash at={clashAt - 4} />
      </ProblemCard>
      <ProblemCard at={farAt - 4} x={560} y={420} w={460} rot={3} from={1}>
        <Distance at={farAt - 4} />
      </ProblemCard>
    </Edge>
  );
};

const StruggleC: React.FC<{ dur: number; off: number }> = ({ dur, off }) => {
  const f = useCurrentFrame();
  const infoAt = voLocal("struggle", 12.3) - off;
  return (
    <Edge dur={dur} fin={6} fout={4}>
      <AbsoluteFill style={{ scale: "1.3", filter: "blur(12px)" }}>
        <RoomBack dim={0.2} />
      </AbsoluteFill>
      {/* close-up: overthinking */}
      <AbsoluteFill style={{ scale: `${lerp(f, [0, dur], [1.02, 1.1], easeInOut)}`, transformOrigin: "60% 100%" }}>
        <Sticker pose="think" width={1140} left={-20} bottom={-30} seed={6} />
      </AbsoluteFill>
      <ProblemCard at={infoAt + 2} x={60} y={520} w={430} rot={-4} from={-1}>
        <Unclear />
      </ProblemCard>
      <Question x={880} y={600} at={infoAt + 20} size={150} />
      <Question x={560} y={560} at={infoAt + 30} size={100} />
      <Question x={940} y={960} at={infoAt + 40} size={90} />
      <AbsoluteFill style={{ top: 210, height: 320, paddingLeft: 80, paddingRight: 80 }}>
        <Headline text="Not enough | *clarity.*" start={infoAt + 14} end={dur + 20} size={110} color={C.ink} accentColor={C.violet} align="right" anim="rise" />
      </AbsoluteFill>
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3 — DISCOVERY (VO 15.86 "Tunggu." … 21.26 "Kenalan sama KerjaKita!") */
/* ------------------------------------------------------------------ */
export const SplashScreen: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const m = prog(f, start, 26, ease);
  const w = prog(f, start + 12, 22);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 40%, ${C.p2} 0%, ${C.violet} 45%, ${C.deep} 100%)`, justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 26 }}>
      <div style={{ scale: `${0.6 + 0.4 * m}`, opacity: m }}>
        <LogoMark size={150} />
      </div>
      <div style={{ opacity: w, translate: `0px ${(1 - w) * 20}px` }}>
        <Wordmark size={60} color="#fff" accent={C.lavender} />
      </div>
    </AbsoluteFill>
  );
};

export const DiscoveryScene: React.FC = () => {
  const { dur } = scene("discovery");
  const cut = voLocal("discovery", 19.49) - 4; // just before "Kenalan sama KerjaKita!"
  return (
    <>
      <Sequence durationInFrames={cut} layout="absolute-fill">
        <DiscoveryA cut={cut} />
      </Sequence>
      <Sequence from={cut} durationInFrames={dur - cut} layout="absolute-fill">
        <DiscoveryB dur={dur - cut} />
      </Sequence>
    </>
  );
};

const DiscoveryA: React.FC<{ cut: number }> = ({ cut }) => {
  const f = useCurrentFrame();
  const wait = voLocal("discovery", 15.86); // "Tunggu."
  const whatIf = voLocal("discovery", 16.8);
  const dim = lerp(f, [0, 50], [0.1, 0.7], easeInOut);
  const glow = lerp(f, [wait - 4, wait + 30], [0, 1], easeInOut);
  // phone buzz: a short, damped shake on the notification only
  const buzz = f >= wait - 3 && f < wait + 15 ? Math.sin((f - wait) * 2.4) * 8 * (1 - (f - wait + 3) / 18) : 0;
  const notifIn = prog(f, wait - 2, 18, ease);
  return (
    <Edge dur={cut} fin={3} fout={6}>
      <AbsoluteFill style={{ scale: `${lerp(f, [0, cut], [1.08, 1.2], easeInOut)}`, transformOrigin: "540px 860px" }}>
        <RoomBack dim={dim} />
        <Sticker pose="think" width={1080} left={0} bottom={-30} seed={7} until={wait - 1} />
        <Sticker pose="shocked" width={1000} left={40} bottom={-30} seed={7} at={wait - 1} until={whatIf + 2} />
        <Sticker pose="idea" width={940} left={70} bottom={-30} seed={8} at={whatIf + 2} />
      </AbsoluteFill>
      {/* light from the notification, top of frame */}
      <AbsoluteFill style={{ background: `radial-gradient(60% 20% at 50% 12%, rgba(196,181,253,${0.55 * glow}) 0%, transparent 80%)`, mixBlendMode: "screen" }} />
      {/* push notification at the top of the screen, like a real phone; copy taken from the app hero */}
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: lerp(notifIn, [0, 1], [-220, 170]),
          padding: "26px 30px",
          borderRadius: 36,
          background: "rgba(255,255,255,.95)",
          boxShadow: "0 30px 70px rgba(10,4,30,.4)",
          display: "flex",
          gap: 22,
          alignItems: "center",
          fontFamily: jakarta,
          translate: `${buzz}px 0px`,
          opacity: 1 - prog(f, cut - 14, 10),
        }}
      >
        <LogoMark size={88} />
        <div>
          <div style={{ fontWeight: 800, fontSize: 30, color: C.ink }}>KerjaKita</div>
          <div style={{ fontSize: 27, color: C.muted, lineHeight: 1.3 }}>Temukan pekerjaan yang sesuai dengan waktumu.</div>
        </div>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 62%, rgba(23,11,51,.75) 100%)" }} />
      <AbsoluteFill style={{ top: 1390, height: 360, paddingLeft: 80, paddingRight: 80 }}>
        <Headline text="There's a | *better* way." start={whatIf + 6} end={cut + 10} size={112} color="#fff" accentColor={C.lavender} align="left" anim="rise" />
      </AbsoluteFill>
    </Edge>
  );
};

const DiscoveryB: React.FC<{ dur: number }> = ({ dur }) => {
  const g = useCurrentFrame();
  const inP = prog(g, 0, 36, ease);
  const exit = prog(g, dur - 12, 12, easeInOut);
  return (
    <AbsoluteFill style={{ opacity: 1 - exit, scale: `${1 + exit * 0.25}` }}>
      <GlowStage y={56} intensity={lerp(g, [0, 24], [0.3, 1])} />
      {/* oversized wordmark behind the phone */}
      <AbsoluteFill style={{ top: 250, alignItems: "center" }}>
        <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 96, color: C.lavender, opacity: prog(g, 4, 16), translate: `0px ${(1 - prog(g, 4, 24)) * 30}px` }}>Meet</div>
        <div style={{ opacity: prog(g, 8, 18), scale: `${1.15 - 0.15 * prog(g, 8, 30)}`, letterSpacing: `${lerp(g, [8, 40], [0.08, -0.035])}em` }}>
          <Wordmark size={170} color="#fff" accent={C.lavender} />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", right: -40, top: 860, rotate: "7deg", opacity: prog(g, 26, 14), translate: `${(1 - prog(g, 26, 26)) * 200}px ${Math.cos(g / 20) * 8}px` }}>
        <UICard src="e_safety" width={380} />
      </div>
      <div style={{ position: "absolute", left: 540 - 220, top: 640, perspective: 1600 }}>
        <div style={{ transform: `translateY(${(1 - inP) * 900}px) rotateX(${(1 - inP) * 45 + 5}deg) rotateY(${(1 - inP) * -30 + Math.sin(g / 30) * 3}deg)` }}>
          <Phone width={440} glow={1}>
            <SplashScreen start={10} />
          </Phone>
        </div>
      </div>
      {/* "Kenalan sama KerjaKita!" — she points at the app */}
      <Sticker pose="point" width={600} left={-150} bottom={-40} seed={3} at={4} style={{ translate: `${(1 - prog(g, 4, 24)) * -200}px 0px` }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 4 — SOLUTION (VO 21.65–26.93)                                 */
/* ------------------------------------------------------------------ */
export const SolutionScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("solution");
  const exitP = prog(f, dur - 36, 36, easeInOut);
  const phoneIn = prog(f, 2, 32);
  const fitAt = voLocal("solution", 24.3); // "...sesuai kebutuhan dan kesibukanmu"
  return (
    <Edge dur={dur} fin={10} fout={2}>
      <AbsoluteFill style={{ background: `radial-gradient(80% 55% at 75% 38%, ${C.lilac} 0%, ${C.cream} 55%, ${C.beige} 100%)` }} />
      <div style={{ position: "absolute", width: 1100, height: 1100, background: `radial-gradient(closest-side, ${C.lavender}aa, ${C.lavender}00)`, left: 260, top: 160 }} />
      <AbsoluteFill style={{ opacity: 1 - exitP, translate: `0px ${(1 - prog(f, 0, 30)) * 300}px` }}>
        <Sticker pose="peace" width={700} left={-60} bottom={-30} seed={9} until={fitAt} />
        <Sticker pose="giddy" width={560} left={-10} bottom={-30} seed={9} at={fitAt} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 40, top: 640 + Math.sin(f / 20) * 8, rotate: "-6deg", opacity: prog(f, 26, 14) * (1 - exitP), scale: `${0.85 + 0.15 * prog(f, 26, 24)}` }}>
        <UICard src="e_card_0" width={430} />
      </div>
      <div
        style={{
          position: "absolute",
          left: lerp(exitP, [0, 1], [570, 540 - 260], easeInOut),
          top: lerp(exitP, [0, 1], [470, 520], easeInOut),
          perspective: 1800,
          scale: `${lerp(exitP, [0, 1], [1, 3.4], easeInOut)}`,
          transformOrigin: "50% 40%",
        }}
      >
        <div style={{ transform: `translateX(${(1 - phoneIn) * 500}px) rotateY(${lerp(exitP, [0, 1], [-14, 0]) + (1 - phoneIn) * -30}deg) rotateX(${lerp(exitP, [0, 1], [6, 0])}deg)` }}>
          <Phone width={lerp(exitP, [0, 1], [440, 520])} src="m_beranda_full" scroll={lerp(f, [40, 160], [0, 1400], easeInOut)}>
            <AbsoluteFill style={{ background: C.night, opacity: prog(f, dur - 16, 16) }} />
          </Phone>
        </div>
      </div>
      <AbsoluteFill style={{ top: 200, height: 420, paddingLeft: 80, width: 640, opacity: 1 - prog(f, dur - 40, 12, easeInOut) }}>
        <Headline text="Find jobs | that *fit* | your life." start={14} end={dur + 20} size={96} color={C.ink} accentColor={C.violet} align="left" anim="slide" dir={-1} />
      </AbsoluteFill>
    </Edge>
  );
};
