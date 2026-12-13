import React from "react";
import { useCurrentFrame } from "remotion";
import { C, jakarta, serif } from "../theme";
import { ease, easeInOut, lerp, prog } from "./anim";

export type Word = { t: string; accent?: boolean; br?: boolean };

/** Parse "IN THIS *ECONOMY*..." → words, *x* = accent word (serif italic), "|" = line break */
export const words = (s: string): Word[] =>
  s
    .split(" ")
    .filter(Boolean)
    .map((w) => {
      if (w === "|") return { t: "", br: true };
      const accent = w.startsWith("*");
      return { t: w.replace(/\*/g, ""), accent };
    });

type Props = {
  text: string;
  start: number;
  end?: number;
  size?: number;
  color?: string;
  accentColor?: string;
  stagger?: number;
  align?: "center" | "left";
  weight?: number;
  style?: React.CSSProperties;
  tracking?: boolean;
};

/** Kinetic headline: masked word-by-word rise, letter-spacing settle, soft blur exit. */
export const Headline: React.FC<Props> = ({
  text,
  start,
  end = 9999,
  size = 96,
  color = C.white,
  accentColor = C.p2,
  stagger = 4,
  align = "center",
  weight = 800,
  style,
  tracking = true,
}) => {
  const f = useCurrentFrame();
  const ws = words(text);
  const out = prog(f, end - 12, 12, easeInOut);
  let k = 0;
  return (
    <div
      style={{
        fontFamily: jakarta,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.04,
        color,
        textAlign: align,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: size * 0.26,
        opacity: 1 - out,
        filter: out > 0.02 ? `blur(${out * 14}px)` : undefined,
        translate: `0px ${-out * 40}px`,
        letterSpacing: tracking ? `${lerp(f, [start, start + 40], [0.12, -0.03])}em` : "-0.03em",
        ...style,
      }}
    >
      {ws.map((w, i) => {
        if (w.br) return <div key={i} style={{ flexBasis: "100%", height: 0 }} />;
        const d = start + k++ * stagger;
        const p = prog(f, d, 22, ease);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.12, marginBottom: -size * 0.12 }}>
            <span
              style={{
                display: "inline-block",
                translate: `0px ${(1 - p) * 110}%`,
                rotate: `${(1 - p) * 6}deg`,
                opacity: p,
                fontFamily: w.accent ? serif : jakarta,
                fontStyle: w.accent ? "italic" : "normal",
                fontWeight: w.accent ? 400 : weight,
                fontSize: w.accent ? size * 1.12 : size,
                color: w.accent ? accentColor : color,
                letterSpacing: w.accent ? "-0.01em" : undefined,
              }}
            >
              {w.t}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Small uppercase label with a line, e.g. "FITUR 01". */
export const Kicker: React.FC<{ text: string; start: number; color?: string; style?: React.CSSProperties }> = ({
  text,
  start,
  color = C.p2,
  style,
}) => {
  const f = useCurrentFrame();
  const p = prog(f, start, 20);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 18,
        fontFamily: jakarta,
        fontWeight: 700,
        fontSize: 30,
        letterSpacing: "0.32em",
        color,
        opacity: p,
        ...style,
      }}
    >
      <div style={{ width: 70 * p, height: 3, background: color, borderRadius: 3 }} />
      {text}
    </div>
  );
};
