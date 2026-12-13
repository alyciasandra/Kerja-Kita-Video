import React from "react";
import { Img, staticFile } from "remotion";

/**
 * A real UI element captured from KerjaKita (public/ui/e_*.png, captured at 3x of a 368px card).
 * Rendered as a floating card with depth.
 */
export const UICard: React.FC<{
  src: string;
  width: number;
  style?: React.CSSProperties;
  crop?: { top?: number; height?: number }; // in rendered px
  radius?: number;
  glow?: boolean;
  pad?: number;
}> = ({ src, width, style, crop, radius = 28, glow, pad = 0 }) => (
  <div
    style={{
      width,
      boxSizing: "border-box",
      height: crop?.height,
      overflow: "hidden",
      borderRadius: radius,
      boxShadow: glow
        ? "0 30px 80px rgba(10,6,40,.45), 0 0 0 3px rgba(167,139,250,.9), 0 0 60px rgba(124,58,237,.5)"
        : "0 30px 80px rgba(10,6,40,.35), 0 4px 14px rgba(10,6,40,.18)",
      background: "#fff",
      position: "relative",
      padding: pad,
      ...style,
    }}
  >
    <Img src={staticFile(`ui/${src}.png`)} style={{ width: width - pad * 2, display: "block", marginTop: -(crop?.top ?? 0) }} />
  </div>
);
