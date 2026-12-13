import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, jakarta, T } from "../theme";
import vo from "../../scripts/voiceover.json";
import durations from "../../public/audio/vo/durations.json";
import { prog } from "./anim";

const D = durations as Record<string, number>;

/**
 * Burned-in subtitles for the Indonesian voice-over (sound-off viewing on Reels/TikTok).
 * Words are timed proportionally to their length inside each VO clip; max ~5 words per line chunk.
 */
export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const sc = T.scenes.find((s) => s.vo && f >= s.from + (s.voAt ?? 0) && f < s.from + (s.voAt ?? 0) + D[s.vo] * T.fps + 6);
  if (!sc || !sc.vo) return null;
  const text = vo.find((v) => v.id === sc.vo)!.text;
  const ws = text.split(" ");
  const total = ws.reduce((a, w) => a + w.length + 2, 0);
  const t0 = sc.from + (sc.voAt ?? 0);
  const len = D[sc.vo] * T.fps;
  let acc = 0;
  const timed = ws.map((w) => {
    const s = t0 + (acc / total) * len;
    acc += w.length + 2;
    return { w, s, e: t0 + (acc / total) * len };
  });
  // chunk into groups of up to 5 words, break after punctuation
  const chunks: (typeof timed)[] = [];
  let cur: typeof timed = [];
  timed.forEach((x) => {
    cur.push(x);
    if (cur.length >= 5 || /[,.]$/.test(x.w)) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  const chunk = chunks.find((c) => f < c[c.length - 1].e + 2) ?? chunks[chunks.length - 1];
  const appear = prog(f, chunk[0].s - 3, 6);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 150, pointerEvents: "none" }}>
      <div
        style={{
          fontFamily: jakarta,
          fontWeight: 700,
          fontSize: 44,
          lineHeight: 1.25,
          maxWidth: 900,
          textAlign: "center",
          padding: "14px 26px",
          borderRadius: 22,
          background: "rgba(18,12,51,.55)",
          backdropFilter: "blur(10px)",
          color: "rgba(255,255,255,.55)",
          opacity: appear,
          translate: `0px ${(1 - appear) * 16}px`,
        }}
      >
        {chunk.map((x, i) => (
          <span key={i} style={{ color: f >= x.s ? C.white : undefined }}>
            {x.w.replace(/[,]$/, "")}
            {i < chunk.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
