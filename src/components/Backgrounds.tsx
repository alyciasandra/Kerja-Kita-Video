import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "../theme";

/** Dark indigo stage with a breathing glow (inspired by the reference video's green glow). */
export const GlowStage: React.FC<{ x?: number; y?: number; intensity?: number; hue?: string }> = ({
  x = 50,
  y = 42,
  intensity = 1,
  hue = C.p,
}) => {
  const f = useCurrentFrame();
  const b = 1 + Math.sin(f / 22) * 0.04;
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(${60 * b}% ${42 * b}% at ${x}% ${y}%, ${hue}ee 0%, ${hue}55 38%, ${C.night}00 72%)`,
          opacity: intensity,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(40% 25% at ${100 - x}% ${y + 40}%, ${C.coral}30 0%, transparent 70%)`,
          opacity: intensity * 0.8,
        }}
      />
      {/* vignette + grain-free soft edges */}
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Warm cream editorial background. */
export const CreamStage: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 35%, ${C.cream} 0%, ${C.beige} 100%)` }} />
);
