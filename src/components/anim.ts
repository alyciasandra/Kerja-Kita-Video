import { Easing, interpolate } from "remotion";

export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 over [start, start+dur] with expo-out easing */
export const prog = (f: number, start: number, dur: number, e = ease) =>
  interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: e });

/** generic clamped interpolate */
export const lerp = (f: number, input: number[], output: number[], e = ease) =>
  interpolate(f, input, output, { ...clamp, easing: e });

/** springy overshoot 0→1 */
export const pop = (f: number, start: number, dur = 18) =>
  interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });

/** fade in at start, out before end */
export const inOut = (f: number, start: number, end: number, fin = 10, fout = 10) =>
  Math.min(prog(f, start, fin), 1 - prog(f, end - fout, fout, easeInOut));

/** deterministic pseudo random */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
