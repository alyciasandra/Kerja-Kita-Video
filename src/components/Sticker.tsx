import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { pop, prog } from "./anim";

/**
 * The user's own character (public/character/*.png): poses cut from "Student Character Expression
 * Sticker Sheet.png", upscaled 4x (EDSR) and background-removed locally, with a white sticker outline.
 */
export type Pose = "stand" | "dreamy" | "pout" | "think" | "shocked" | "idea" | "point" | "peace" | "proud" | "giddy" | "sheepish";
export const POSE_SIZE: Record<Pose, [number, number]> = {
  dreamy: [1289, 1417],
  giddy: [1095, 1500],
  idea: [1094, 1500],
  peace: [1390, 1481],
  point: [1065, 1500],
  pout: [1180, 1367],
  proud: [1266, 1500],
  sheepish: [1449, 1478],
  shocked: [1222, 1500],
  stand: [505, 1500],
  think: [1370, 1500],
};

/** One pose, anchored at its bottom edge. Gentle breathing + sway; pops in like a sticker at `at`. */
export const Sticker: React.FC<{
  pose: Pose;
  width: number;
  left: number;
  bottom?: number;
  at?: number;
  until?: number;
  seed?: number;
  pivot?: string;
  style?: React.CSSProperties;
}> = ({ pose, width, left, bottom = 0, at = -999, until = 99999, seed = 1, pivot = "50% 100%", style }) => {
  const f = useCurrentFrame();
  const [w, h] = POSE_SIZE[pose];
  const height = (width * h) / w;
  const pin = prog(f, at, 10);
  const pinPop = pop(f, at, 16);
  const out = prog(f, until, 8);
  if (pin <= 0 || out >= 1) return null;
  const t = f / 30;
  const breath = 1 + Math.sin(t * Math.PI * 0.5 + seed) * 0.006;
  const sway = Math.sin(t * Math.PI * 0.22 + seed * 2) * 0.6;
  return (
    <div
      style={{
        position: "absolute",
        left,
        bottom,
        width,
        height,
        transformOrigin: pivot,
        opacity: pin * (1 - out),
        scale: `${(0.9 + 0.1 * pinPop) * breath * (1 - out * 0.04)}`,
        rotate: `${sway}deg`,
        ...style,
      }}
    >
      <Img src={staticFile(`character/${pose}.png`)} style={{ width: "100%", height: "100%", display: "block" }} />
    </div>
  );
};
