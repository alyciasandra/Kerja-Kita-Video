import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Character } from "../components/Character";
import { Desk, RoomBack } from "../components/Room";
import { Headline } from "../components/AnimatedText";
import { GlowStage } from "../components/Backgrounds";
import { Phone } from "../components/Phone";
import { UICard } from "../components/UICard";
import { LogoMark, Wordmark } from "../components/Logo";
import { ease, easeInOut, lerp, pop, prog } from "../components/anim";
import { useEdges } from "../components/Transitions";
import { C, jakarta, scene } from "../theme";

const Edge: React.FC<{ dur: number; children: React.ReactNode; fin?: number; fout?: number }> = ({ dur, children, fin, fout }) => {
  const e = useEdges(dur, fin, fout);
  return <AbsoluteFill style={{ opacity: e.opacity, scale: `${e.scale}`, filter: e.blur > 0.3 ? `blur(${e.blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

/* ------------------------------------------------------------------ */
/* SCENE 1 — THE REALITY                                               */
/* ------------------------------------------------------------------ */
const GenericListing: React.FC<{ title: string; sub: string; x: number; y: number; delay: number; rot: number }> = ({
  title,
  sub,
  x,
  y,
  delay,
  rot,
}) => {
  const f = useCurrentFrame();
  const p = pop(f, delay, 20);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + Math.sin((f + delay) / 20) * 8,
        width: 380,
        padding: "22px 26px",
        borderRadius: 24,
        background: "rgba(255,255,255,.82)",
        boxShadow: "0 20px 50px rgba(60,40,20,.18)",
        fontFamily: jakarta,
        opacity: p,
        scale: `${0.7 + 0.3 * p}`,
        rotate: `${rot}deg`,
      }}
    >
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div style={{ width: 52, height: 52, borderRadius: 14, background: "#D8D4CC" }} />
        <div>
          <div style={{ fontWeight: 700, fontSize: 26, color: C.ink }}>{title}</div>
          <div style={{ fontSize: 21, color: C.muted }}>{sub}</div>
        </div>
      </div>
      <div style={{ marginTop: 14, height: 12, width: "80%", borderRadius: 6, background: "#E7E2DA" }} />
      <div style={{ marginTop: 10, height: 12, width: "55%", borderRadius: 6, background: "#E7E2DA" }} />
    </div>
  );
};

export const OpeningScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("opening");
  const push = lerp(f, [0, dur], [1, 1.13], easeInOut);
  const worried = f > 120;
  return (
    <Edge dur={dur} fin={1}>
      <AbsoluteFill style={{ scale: `${push}`, transformOrigin: "540px 900px" }}>
        <AbsoluteFill style={{ translate: `${lerp(f, [0, dur], [0, -20])}px 0px` }}>
          <RoomBack />
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 160, top: 560, width: 760, height: 988 }}>
          <Character
            expression={worried ? "worried" : "neutral"}
            pose="laptop"
            lookY={0.75}
            lookX={Math.sin(f / 14) * 0.5}
            tilt={worried ? -3 : 0}
            screenGlow={0.45}
            seed={1}
            style={{ width: "100%", height: "100%" }}
          />
        </div>
        <AbsoluteFill style={{ translate: `${lerp(f, [0, dur], [0, 24])}px ${lerp(f, [0, dur], [0, 10])}px` }}>
          <Desk screenLight={0.7} />
        </AbsoluteFill>
        <GenericListing title="Lowongan part-time" sub="Gaji: nego?" x={40} y={640} delay={50} rot={-4} />
        <GenericListing title="Dicari staf" sub="Jadwal: menyesuaikan?" x={660} y={860} delay={78} rot={5} />
        <GenericListing title="Info loker grup" sub="128 pesan belum dibaca" x={60} y={930} delay={106} rot={3} />
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 190, height: 400 }}>
        <Headline text="IN THIS *ECONOMY*..." start={14} end={dur + 20} size={88} color={C.ink} accentColor={C.p} />
      </AbsoluteFill>
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 2 — THE STRUGGLE                                              */
/* ------------------------------------------------------------------ */
const WarnTag: React.FC<{ text: string; at: number; tone?: "er" | "wr" }> = ({ text, at, tone = "er" }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 14);
  const col = tone === "er" ? C.er : "#E8900B";
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 16px",
        borderRadius: 999,
        background: `${col}1f`,
        color: col,
        fontWeight: 700,
        fontSize: 22,
        scale: `${p}`,
        opacity: p,
        marginTop: 12,
      }}
    >
      <span style={{ fontSize: 22 }}>!</span>
      {text}
    </div>
  );
};

const MessyBrowser: React.FC = () => {
  const f = useCurrentFrame();
  const tabs = ["Loker Semarang", "Info Part Time", "Grup Loker", "Lowongan 2026", "Loker Mhs", "Kerja Sampingan"];
  const listings = [
    ["Staff Toko", "Gaji tidak dicantumkan", 18, "wr"],
    ["Crew Cafe", "Jadwal bentrok kuliah", 30, "er"],
    ["Admin", "Lokasi tidak jelas", 42, "wr"],
    ["Freelance", "Kontak perekrut tidak ada", 54, "er"],
  ] as const;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 520,
        width: 1000,
        height: 900,
        borderRadius: 28,
        background: "#F4F2EE",
        boxShadow: "0 40px 100px rgba(40,25,10,.35)",
        overflow: "hidden",
        fontFamily: jakarta,
        rotate: `${lerp(f, [0, 110], [-2, 1])}deg`,
      }}
    >
      <div style={{ display: "flex", gap: 6, padding: "18px 18px 0", background: "#E2DED6" }}>
        {tabs.map((t, i) => {
          const p = prog(f, i * 5, 10);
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
        {listings.map(([t, w, at, tone], i) => {
          const p = pop(f, at - 10, 16);
          return (
            <div
              key={t}
              style={{
                background: "#fff",
                borderRadius: 22,
                padding: 24,
                opacity: p,
                scale: `${0.85 + 0.15 * p}`,
                translate: `${Math.sin(f / 6 + i) * (f > 60 ? 2 : 0)}px 0px`,
              }}
            >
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
      {/* mini calendar conflict */}
      <div style={{ margin: "6px 30px", padding: 24, background: "#fff", borderRadius: 22, display: "flex", gap: 12, alignItems: "center" }}>
        {["Sen", "Sel", "Rab", "Kam", "Jum"].map((d, i) => {
          const clash = i === 2 && f > 78;
          return (
            <div
              key={d}
              style={{
                flex: 1,
                textAlign: "center",
                padding: "16px 0",
                borderRadius: 16,
                fontWeight: 700,
                fontSize: 24,
                background: clash ? `${C.er}22` : "#F1EEE8",
                color: clash ? C.er : C.muted,
                outline: clash ? `3px solid ${C.er}` : "none",
                scale: clash ? `${1 + 0.06 * Math.sin(f / 3)}` : "1",
              }}
            >
              {d}
              <div style={{ fontSize: 17, fontWeight: 600 }}>{clash ? "Bentrok!" : "Kuliah"}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Bubble: React.FC<{ text: string; x: number; y: number; at: number }> = ({ text, x, y, at }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 16);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + Math.sin((f + at) / 12) * 10,
        padding: "16px 24px",
        borderRadius: 22,
        background: "#fff",
        boxShadow: "0 18px 40px rgba(20,19,43,.22)",
        fontFamily: jakarta,
        fontWeight: 700,
        fontSize: 30,
        color: C.ink,
        opacity: p,
        scale: `${p}`,
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <span style={{ width: 14, height: 14, borderRadius: 99, background: C.er, display: "inline-block" }} />
      {text}
    </div>
  );
};

export const StruggleScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("struggle");
  const cut = 110;
  return (
    <Edge dur={dur}>
      {f < cut ? (
        <AbsoluteFill>
          <AbsoluteFill style={{ filter: "blur(14px)", scale: "1.3" }}>
            <RoomBack dim={0.1} />
          </AbsoluteFill>
          <AbsoluteFill style={{ scale: `${lerp(f, [0, cut], [1.02, 1.1])}` }}>
            <MessyBrowser />
          </AbsoluteFill>
          <AbsoluteFill style={{ top: 200, height: 300 }}>
            <Headline text="Too many *options.*" start={6} end={cut + 4} size={100} color={C.ink} accentColor={C.er} />
          </AbsoluteFill>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <AbsoluteFill style={{ filter: "blur(10px)", scale: "1.25" }}>
            <RoomBack dim={0.18} />
          </AbsoluteFill>
          <div
            style={{
              position: "absolute",
              left: -170,
              top: lerp(f, [cut, dur], [430, 400]),
              width: 1420,
              height: 1846,
              scale: `${lerp(f, [cut, dur], [1, 1.05])}`,
            }}
          >
            <Character expression="worried" pose="headHand" lookX={-0.4} lookY={0.1} tilt={-5} seed={4} style={{ width: "100%", height: "100%" }} />
          </div>
          <Bubble text="12 tab terbuka" x={60} y={560} at={cut + 14} />
          <Bubble text="Jadwal bentrok!" x={600} y={640} at={cut + 26} />
          <Bubble text="Gaji: ?" x={720} y={1000} at={cut + 38} />
          <Bubble text="Lokasi: ?" x={40} y={1080} at={cut + 48} />
          <AbsoluteFill style={{ top: 200, height: 300 }}>
            <Headline text="Not enough *clarity.*" start={cut + 4} end={dur + 20} size={100} color={C.ink} accentColor={C.p} />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3 — THE DISCOVERY                                             */
/* ------------------------------------------------------------------ */
export const SplashScreen: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const m = pop(f, start, 22);
  const w = prog(f, start + 14, 22);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(90% 60% at 50% 40%, ${C.p2} 0%, ${C.p} 45%, ${C.deep} 100%)`,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 26,
      }}
    >
      <div style={{ scale: `${m}`, rotate: `${(1 - m) * -40}deg`, filter: `drop-shadow(0 20px 40px rgba(0,0,0,.35))` }}>
        <LogoMark size={150} id="splash" />
      </div>
      <div style={{ opacity: w, translate: `0px ${(1 - w) * 20}px` }}>
        <Wordmark size={60} color="#fff" accent="#FFD2C2" />
      </div>
    </AbsoluteFill>
  );
};

const CUT3 = 96;
export const DiscoveryScene: React.FC = () => {
  const { dur } = scene("discovery");
  return (
    <>
      <Sequence durationInFrames={CUT3} layout="absolute-fill">
        <DiscoveryA />
      </Sequence>
      <Sequence from={CUT3} durationInFrames={dur - CUT3} layout="absolute-fill">
        <DiscoveryB />
      </Sequence>
    </>
  );
};

const DiscoveryA: React.FC = () => {
  const f = useCurrentFrame();
  const cut = CUT3;
  const dim = lerp(f, [0, 60], [0.05, 0.72]);
  const glow = lerp(f, [10, 70], [0, 1]);
  {
    return (
      <Edge dur={cut} fout={6}>
        <AbsoluteFill style={{ scale: `${lerp(f, [0, cut], [1.08, 1.2])}`, transformOrigin: "540px 900px" }}>
          <RoomBack dim={dim} />
          <div style={{ position: "absolute", left: 100, top: 520, width: 880, height: 1144 }}>
            <Character expression={f > 34 ? "curious" : "neutral"} pose="phone" lookX={0.45} lookY={0.65} screenGlow={glow} tilt={3} seed={7} style={{ width: "100%", height: "100%" }} />
          </div>
          {/* phone light */}
          <AbsoluteFill
            style={{
              background: `radial-gradient(30% 18% at 66% 62%, rgba(138,99,255,${0.75 * glow}) 0%, rgba(91,61,245,${0.3 * glow}) 45%, transparent 75%)`,
              mixBlendMode: "screen",
            }}
          />
        </AbsoluteFill>
        {/* push notification (copy taken from the app hero) */}
        <div
          style={{
            position: "absolute",
            left: 70,
            right: 70,
            top: lerp(f, [22, 40], [-200, 560], ease),
            padding: "26px 30px",
            borderRadius: 34,
            background: "rgba(255,255,255,.92)",
            boxShadow: "0 30px 70px rgba(0,0,0,.35)",
            display: "flex",
            gap: 22,
            alignItems: "center",
            fontFamily: jakarta,
            opacity: 1 - prog(f, 80, 12),
          }}
        >
          <LogoMark size={86} id="notif" />
          <div>
            <div style={{ fontWeight: 800, fontSize: 30, color: C.ink }}>KerjaKita</div>
            <div style={{ fontSize: 28, color: C.muted, lineHeight: 1.3 }}>Temukan pekerjaan yang sesuai dengan waktumu.</div>
          </div>
        </div>
        <AbsoluteFill style={{ top: 210, height: 300 }}>
          <Headline text="THERE'S A *BETTER* WAY." start={30} end={cut + 4} size={82} color="#fff" accentColor="#B9A8FF" />
        </AbsoluteFill>
      </Edge>
    );
  }
};

const DiscoveryB: React.FC = () => {
  const g = useCurrentFrame();
  const { dur } = scene("discovery");
  const cut = CUT3;
  const inP = prog(g, 0, 40, ease);
  return (
    <Edge dur={dur - cut} fin={6}>
      <AbsoluteFill style={{ translate: "0px 0px" }}>
        <GlowStage y={52} intensity={lerp(g, [0, 30], [0.3, 1])} />
        {/* floating real UI around the phone */}
        <div style={{ position: "absolute", left: -40, top: 1010, rotate: "-9deg", opacity: prog(g, 34, 16), translate: `${(1 - prog(g, 34, 26)) * -200}px ${Math.sin(g / 16) * 10}px` }}>
          <UICard src="e_card_0" width={400} />
        </div>
        <div style={{ position: "absolute", right: -50, top: 700, rotate: "8deg", opacity: prog(g, 44, 16), translate: `${(1 - prog(g, 44, 26)) * 200}px ${Math.cos(g / 18) * 10}px` }}>
          <UICard src="e_safety" width={400} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 540 - 230,
            top: 560,
            perspective: 1600,
          }}
        >
          <div
            style={{
              transform: `translateY(${(1 - inP) * 900}px) rotateX(${(1 - inP) * 50 + 6}deg) rotateY(${(1 - inP) * -35 + Math.sin(g / 30) * 4}deg) rotateZ(${(1 - inP) * 18}deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            <Phone width={460} glow={1}>
              <SplashScreen start={18} />
            </Phone>
          </div>
        </div>
        <AbsoluteFill style={{ top: 200, height: 300 }}>
          <Headline text="MEET *KERJAKITA*" start={20} end={dur - cut + 20} size={104} color="#fff" accentColor="#C9BBFF" />
        </AbsoluteFill>
      </AbsoluteFill>
    </Edge>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 4 — THE SOLUTION                                              */
/* ------------------------------------------------------------------ */
export const SolutionScene: React.FC = () => {
  const f = useCurrentFrame();
  const { dur } = scene("solution");
  const exitP = prog(f, dur - 40, 40, easeInOut);
  const phoneIn = prog(f, 4, 30);
  return (
    <Edge dur={dur} fout={4}>
      <AbsoluteFill style={{ background: `radial-gradient(80% 55% at 70% 40%, #E6E0FF 0%, ${C.cream} 55%, ${C.beige} 100%)` }} />
      {/* soft brand blobs */}
      <div style={{ position: "absolute", width: 1100, height: 1100, background: `radial-gradient(closest-side, ${C.p2}88, ${C.p2}00)`, left: 220, top: 220 }} />
      <div style={{ position: "absolute", width: 900, height: 900, background: `radial-gradient(closest-side, ${C.coral}55, ${C.coral}00)`, left: -300, top: 1000 }} />

      {/* Nadia, now confident */}
      <div
        style={{
          position: "absolute",
          left: -150,
          top: lerp(f, [0, 30], [1180, 1000]),
          width: 760,
          height: 988,
          opacity: 1 - exitP,
        }}
      >
        <Character expression="happy" pose="phone" lookX={0.6} lookY={0.3} screenGlow={0.5} tilt={4} seed={9} style={{ width: "100%", height: "100%" }} />
      </div>

      {/* floating job cards (real UI) */}
      {[
        { src: "e_card_0", x: 30, y: 520, r: -7, at: 30 },
        { src: "e_fcard_1", x: 70, y: 760, r: 5, at: 46 },
      ].map((c) => (
        <div
          key={c.src}
          style={{
            position: "absolute",
            left: c.x,
            top: c.y + Math.sin((f + c.at) / 18) * 10,
            rotate: `${c.r}deg`,
            opacity: prog(f, c.at, 14) * (1 - exitP),
            scale: `${0.8 + 0.2 * pop(f, c.at, 20)}`,
          }}
        >
          <UICard src={c.src} width={420} />
        </div>
      ))}

      {/* the app itself */}
      <div
        style={{
          position: "absolute",
          left: lerp(exitP, [0, 1], [560, 540 - 260], easeInOut),
          top: lerp(exitP, [0, 1], [500, 520], easeInOut),
          perspective: 1800,
          scale: `${lerp(exitP, [0, 1], [1, 3.4], Easing2)}`,
          transformOrigin: "50% 40%",
        }}
      >
        <div
          style={{
            transform: `translateX(${(1 - phoneIn) * 500}px) rotateY(${lerp(exitP, [0, 1], [-14, 0]) + (1 - phoneIn) * -30}deg) rotateX(${lerp(exitP, [0, 1], [6, 0])}deg)`,
          }}
        >
          <Phone width={lerp(exitP, [0, 1], [460, 520])} src="m_beranda_full" scroll={lerp(f, [60, 200], [0, 1500], easeInOut)}>
            <AbsoluteFill style={{ background: C.night, opacity: prog(f, dur - 18, 18) }} />
          </Phone>
        </div>
      </div>
      <AbsoluteFill style={{ top: 190, height: 330, opacity: 1 - exitP }}>
        <Headline text="Find jobs that | *fit* your life." start={18} end={dur - 20} size={92} color={C.ink} accentColor={C.p} />
      </AbsoluteFill>
    </Edge>
  );
};

const Easing2 = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
