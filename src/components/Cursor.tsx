import React from "react";
import { useCurrentFrame } from "remotion";
import { lerp, prog } from "./anim";

/** Pointer that travels between points and "clicks" (scale dip + ripple). */
export const Cursor: React.FC<{
  path: { f: number; x: number; y: number }[];
  clicks?: number[];
  size?: number;
}> = ({ path, clicks = [], size = 64 }) => {
  const f = useCurrentFrame();
  const x = lerp(f, path.map((p) => p.f), path.map((p) => p.x));
  const y = lerp(f, path.map((p) => p.f), path.map((p) => p.y));
  const vis = prog(f, path[0].f - 8, 8);
  const press = clicks.reduce((a, c) => Math.max(a, 1 - Math.abs(f - c) / 4), 0);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: vis, pointerEvents: "none" }}>
      {clicks.map((c) => {
        const r = prog(f, c, 18);
        return f >= c && r < 1 ? (
          <div
            key={c}
            style={{
              position: "absolute",
              left: -50 * r,
              top: -50 * r,
              width: 100 * r,
              height: 100 * r,
              borderRadius: 999,
              border: `4px solid rgba(138,99,255,${1 - r})`,
              background: `rgba(138,99,255,${(1 - r) * 0.25})`,
            }}
          />
        ) : null;
      })}
      <svg width={size} height={size} viewBox="0 0 24 24" style={{ scale: `${1 - press * 0.18}`, filter: "drop-shadow(0 6px 10px rgba(0,0,0,.35))" }}>
        <path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#14132B" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
