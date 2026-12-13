import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeInOut, lerp, prog } from "./anim";
import { scene, vo } from "../theme";

/** Soft lavender light sweep, used only on the three big "reveal" cuts (not on every cut). */
const SWEEP_AT = [vo(19.49) - 4, scene("search").from, scene("ending").from];
export const LightSweeps: React.FC = () => {
  const f = useCurrentFrame();
  const c = SWEEP_AT.find((x) => f >= x - 10 && f <= x + 10);
  if (c === undefined) return null;
  const p = prog(f, c - 10, 20, easeInOut);
  const flash = Math.max(0, 1 - Math.abs(f - c) / 10);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          top: -400,
          left: lerp(p, [0, 1], [-900, 1500]),
          width: 560,
          height: 2800,
          rotate: "18deg",
          background: "linear-gradient(90deg, transparent, rgba(196,181,253,.35), rgba(255,255,255,.75), rgba(196,181,253,.35), transparent)",
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill style={{ background: "#F3EDFF", opacity: flash * 0.22, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/** Scene-level in/out (opacity + gentle scale; no blur so nothing smears). */
export const useEdges = (dur: number, fin = 10, fout = 10, kind: "zoom" | "rise" = "zoom") => {
  const f = useCurrentFrame();
  const i = fin <= 1 ? 1 : prog(f, 0, fin);
  const o = prog(f, dur - fout, fout, easeInOut);
  return {
    opacity: Math.min(i, 1 - o),
    scale: kind === "zoom" ? 1.04 - 0.04 * i + 0.05 * o : 1,
    y: kind === "rise" ? (1 - i) * 60 - o * 60 : 0,
  };
};

export const Edge: React.FC<{ dur: number; children: React.ReactNode; fin?: number; fout?: number; kind?: "zoom" | "rise" }> = ({ dur, children, fin, fout, kind }) => {
  const e = useEdges(dur, fin, fout, kind);
  return <AbsoluteFill style={{ opacity: e.opacity, scale: `${e.scale}`, translate: `0px ${e.y}px` }}>{children}</AbsoluteFill>;
};
