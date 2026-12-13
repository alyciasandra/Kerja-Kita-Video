import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Sticker } from "../components/Sticker";
import { Headline, Sub } from "../components/AnimatedText";
import { GlowStage } from "../components/Backgrounds";
import { Phone } from "../components/Phone";
import { UICard } from "../components/UICard";
import { LogoMark, Wordmark } from "../components/Logo";
import { ease, easeInOut, lerp, pop, prog } from "../components/anim";
import { Edge } from "../components/Transitions";
import { C, jakarta, scene, serif, voLocal } from "../theme";

/* ------------------------------------------------------------------ */
/* Shared: the user's own 3D clips and the room plate taken from them  */
/* ------------------------------------------------------------------ */
/** One of the user's clips (public/clips), full frame, with a slow camera push on top of the clip's own motion. */
const Clip: React.FC<{ src: string; from: number; rate?: number; dur: number; push?: [number, number]; origin?: string }> = ({ src, from, rate = 1, dur, push = [1, 1.06], origin = "50% 40%" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ scale: `${lerp(f, [0, dur], push, easeInOut)}`, transformOrigin: origin }}>
      <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} trimBefore={Math.round(from * 30)} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

/** The same room, out of focus (a frame of the user's clip), for the close-ups. */
const RoomPlate: React.FC<{ dim?: number; drift?: number }> = ({ dim = 0, drift = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Img src={staticFile("clips/room_plate.jpg")} style={{ width: "100%", height: "100%", scale: `${1.08 + 0.0004 * f * drift}`, translate: `${-0.08 * f * drift}px 0px` }} />
      {dim > 0 && <AbsoluteFill style={{ background: C.night, opacity: dim }} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 1 — OPENING (VO 0.00–4.93), the user's clips                  */
/* ------------------------------------------------------------------ */
export const OpeningScene: React.FC = () => {
  const { dur } = scene("opening");
  const cut = voLocal("opening", 2.2); // between "...makin banyak," and "siapa sih..."
  return (
    <>
      <Sequence durationInFrames={cut + 6} layout="absolute-fill">
        <OpeningWallet dur={cut + 6} />
      </Sequence>
      <Sequence from={cut} durationInFrames={dur - cut} layout="absolute-fill">
        <OpeningDream dur={dur - cut} />
      </Sequence>
    </>
  );
};

/** "Di tengah kebutuhan yang makin banyak" — she checks her wallet; worry lands on "makin banyak". */
const OpeningWallet: React.FC<{ dur: number }> = ({ dur }) => (
  <AbsoluteFill>
    <Clip src="wallet" from={1.5} dur={dur} push={[1.02, 1.08]} />
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.cream}e6 0%, ${C.cream}00 30%)` }} />
    <AbsoluteFill style={{ top: 190, height: 300, paddingLeft: 80 }}>
      <Headline text="In this | *economy...*" start={8} end={9999} size={104} color={C.ink} accentColor={C.violet} align="left" anim="rise" />
    </AbsoluteFill>
  </AbsoluteFill>
);

/** "...siapa sih yang nggak pengen punya penghasilan sendiri?" — she daydreams; coins, coffee, shopping. */
const OpeningDream: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: prog(f, 0, 6, easeInOut) }}>
      <Clip src="daydream" from={1.0} dur={dur} push={[1.0, 1.07]} origin="50% 35%" />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 62%, ${C.cream}d9 100%)`, opacity: 1 - prog(f, dur - 8, 8) }} />
      <div style={{ position: "absolute", left: 80, top: 1520, width: 900 }}>
        <Sub text="your own income," start={12} end={dur + 20} from="left" size={64} italic color={C.deep} />
        <Sub text="at your own pace." start={20} end={dur + 20} from="left" size={64} italic color={C.violet} />
      </div>
    </AbsoluteFill>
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
  return (
    <Edge dur={dur} fin={6} fout={6}>
      <Clip src="stress" from={0} rate={0.7} dur={dur} push={[1.0, 1.1]} origin="40% 30%" />
      {/* job-board chaos floating around her */}
      <GenericWindow x={560} y={250} w={460} rot={4} at={14} title="Crew Cafe" tag="Jam kerja tidak jelas" />
      <GenericWindow x={60} y={560} w={420} rot={-5} at={26} title="Staff Toko" tag="Gaji tidak dicantumkan" />
      <GenericWindow x={600} y={820} w={420} rot={3} at={38} title="Admin" tag="Lokasi tidak jelas" />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 58%, ${C.cream}e0 100%)` }} />
      <AbsoluteFill style={{ top: 1440, height: 360, paddingLeft: 80, paddingRight: 80 }}>
        <Headline text="Too many | *options.*" start={8} end={dur + 14} size={118} color={C.ink} accentColor={C.er} align="left" anim="slide" dir={-1} stagger={5} />
      </AbsoluteFill>
    </Edge>
  );
};

/** A generic (not KerjaKita) job-board listing window. */
const GenericWindow: React.FC<{ x: number; y: number; w: number; rot: number; at: number; title: string; tag: string }> = ({ x, y, w, rot, at, title, tag }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 18);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + Math.sin((f + at) / 30) * 6,
        width: w,
        borderRadius: 22,
        background: "rgba(255,255,255,.94)",
        boxShadow: "0 24px 60px rgba(60,35,20,.25)",
        overflow: "hidden",
        fontFamily: jakarta,
        opacity: Math.min(1, p),
        scale: `${0.85 + 0.15 * p}`,
        rotate: `${rot}deg`,
      }}
    >
      <div style={{ display: "flex", gap: 7, padding: "12px 16px", background: "#E8E3DA" }}>
        {["#E5435F", "#E8B04A", "#5BB57A"].map((c) => (
          <div key={c} style={{ width: 13, height: 13, borderRadius: 9, background: c, opacity: 0.8 }} />
        ))}
      </div>
      <div style={{ padding: 22 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ width: 46, height: 46, borderRadius: 12, background: "#DDD8CF" }} />
          <div style={{ fontWeight: 700, fontSize: 26, color: C.ink }}>{title}</div>
        </div>
        <div style={{ marginTop: 14, height: 10, width: "85%", borderRadius: 6, background: "#ECE8E1" }} />
        <WarnTag text={tag} at={at + 8} />
      </div>
    </div>
  );
};

const StruggleB: React.FC<{ dur: number; off: number }> = ({ dur, off }) => {
  const f = useCurrentFrame();
  const clashAt = voLocal("struggle", 8.9) - off;
  const farAt = voLocal("struggle", 10.5) - off;
  return (
    <Edge dur={dur} fin={6} fout={6}>
      <RoomPlate />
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
      <RoomPlate dim={0.06} drift={-1} />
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
        <RoomPlate dim={dim} />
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
