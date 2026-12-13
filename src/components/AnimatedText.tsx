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
  align?: "center" | "left" | "right";
  weight?: number;
  style?: React.CSSProperties;
  tracking?: boolean;
  /** rise = masked rise; slide = words glide in from a side; scale = words settle from large */
  anim?: "rise" | "slide" | "scale";
  dir?: 1 | -1;
  lineHeight?: number;
};

/** Kinetic headline: masked word-by-word rise, letter-spacing settle, soft blur exit. */
export const Headline: React.FC<Props> = ({
  text,
  start,
  end = 9999,
  size = 96,
  color = C.white,
  accentColor = C.lavender,
  stagger = 4,
  align = "center",
  weight = 800,
  style,
  tracking = true,
  anim = "rise",
  dir = 1,
  lineHeight = 1.04,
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
        lineHeight,
        color,
        textAlign: align,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start",
        columnGap: size * 0.26,
        opacity: 1 - out,
        translate: `0px ${-out * 30}px`,
        letterSpacing: tracking ? `${lerp(f, [start, start + 40], [0.12, -0.03])}em` : "-0.03em",
        ...style,
      }}
    >
      {ws.map((w, i) => {
        if (w.br) return <div key={i} style={{ flexBasis: "100%", height: 0 }} />;
        const d = start + k++ * stagger;
        const p = prog(f, d, 22, ease);
        return (
          <span key={i} style={{ display: "inline-block", overflow: anim === "rise" ? "hidden" : "visible", paddingBottom: size * 0.12, marginBottom: -size * 0.12 }}>
            <span
              style={{
                display: "inline-block",
                translate:
                  anim === "rise" ? `0px ${(1 - p) * 110}%` : anim === "slide" ? `${(1 - p) * 60 * dir}px 0px` : "0px 0px",
                rotate: anim === "rise" ? `${(1 - p) * 6}deg` : "0deg",
                scale: anim === "scale" ? `${1 + (1 - p) * 0.35}` : "1",
                opacity: anim === "rise" ? p : Math.min(1, p * 1.4),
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

/** Small supporting line (not a transcript of the VO): fades + slides from a side. */
export const Sub: React.FC<{ text: string; start: number; end?: number; color?: string; size?: number; from?: "left" | "right" | "below"; style?: React.CSSProperties; weight?: number; italic?: boolean }> = ({
  text,
  start,
  end = 9999,
  color = C.muted,
  size = 30,
  from = "below",
  style,
  weight = 500,
  italic,
}) => {
  const f = useCurrentFrame();
  const p = prog(f, start, 24);
  const o = prog(f, end - 10, 10, easeInOut);
  const d = (1 - p) * 40;
  return (
    <div
      style={{
        fontFamily: italic ? serif : jakarta,
        fontStyle: italic ? "italic" : "normal",
        fontWeight: italic ? 400 : weight,
        fontSize: size,
        lineHeight: 1.3,
        color,
        opacity: p * (1 - o),
        translate: from === "below" ? `0px ${d}px` : `${from === "left" ? -d : d}px 0px`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Thin animated rule that draws itself; used to tie text to UI. */
export const Rule: React.FC<{ start: number; width: number; color?: string; style?: React.CSSProperties }> = ({ start, width, color = C.violet, style }) => {
  const f = useCurrentFrame();
  return <div style={{ width: width * prog(f, start, 26), height: 3, borderRadius: 3, background: color, ...style }} />;
};
