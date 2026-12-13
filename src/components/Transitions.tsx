import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { lerp, prog } from "./anim";
import { T } from "../theme";

/** Glowing light sweep centred on every scene cut; hides hard cuts. */
export const LightSweeps: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = T.scenes.slice(1).map((s) => s.from);
  const c = cuts.find((x) => f >= x - 9 && f <= x + 9);
  if (c === undefined) return null;
  const p = prog(f, c - 9, 18);
  const flash = 1 - Math.abs(f - c) / 9;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          top: -400,
          left: lerp(p, [0, 1], [-900, 1500]),
          width: 520,
          height: 2800,
          rotate: "18deg",
          background: "linear-gradient(90deg, transparent, rgba(190,180,255,.55), rgba(255,255,255,.9), rgba(190,180,255,.55), transparent)",
          filter: "blur(30px)",
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill style={{ background: "white", opacity: flash * 0.35, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/** Scene-level in/out: zoom-through + fade, used at the edges of every scene. */
export const useEdges = (dur: number, fin = 10, fout = 10) => {
  const f = useCurrentFrame();
  const i = prog(f, 0, fin);
  const o = prog(f, dur - fout, fout);
  return { opacity: Math.min(i, 1 - o), scale: 1.06 - 0.06 * i + 0.08 * o, blur: (1 - i) * 10 + o * 12 };
};
