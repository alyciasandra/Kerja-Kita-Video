import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "../theme";

/** Deep-purple stage with a slow breathing violet glow. */
export const GlowStage: React.FC<{ x?: number; y?: number; intensity?: number; hue?: string }> = ({
  x = 50,
  y = 42,
  intensity = 1,
  hue = C.violet,
}) => {
  const f = useCurrentFrame();
  const b = 1 + Math.sin(f / 30) * 0.03;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.deep} 0%, ${C.night} 100%)` }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(${62 * b}% ${40 * b}% at ${x}% ${y}%, ${hue}cc 0%, ${hue}44 40%, ${C.night}00 74%)`,
          opacity: intensity,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(38% 22% at ${100 - x}% ${Math.min(92, y + 40)}%, ${C.lavender}26 0%, transparent 70%)`,
          opacity: intensity,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%, transparent 55%, rgba(8,3,24,.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Light lilac editorial stage (used to alternate with the dark stage in the feature part). */
export const LilacStage: React.FC<{ x?: number; y?: number }> = ({ x = 70, y = 30 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.lilac} 0%, #F7F3FF 55%, ${C.cream} 100%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(55% 35% at ${x}% ${y}%, ${C.lavender}99 0%, transparent 70%)` }} />
  </AbsoluteFill>
);

/** Warm cream editorial background. */
export const CreamStage: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 35%, ${C.cream} 0%, ${C.beige} 100%)` }} />
);
