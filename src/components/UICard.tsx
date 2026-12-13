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
}> = ({ src, width, style, crop, radius = 28, glow }) => (
  <div
    style={{
      width,
      height: crop?.height,
      overflow: "hidden",
      borderRadius: radius,
      boxShadow: glow
        ? "0 30px 80px rgba(10,6,40,.45), 0 0 0 3px rgba(138,99,255,.85), 0 0 60px rgba(138,99,255,.55)"
        : "0 30px 80px rgba(10,6,40,.35), 0 4px 14px rgba(10,6,40,.18)",
      background: "#fff",
      position: "relative",
      ...style,
    }}
  >
    <Img src={staticFile(`ui/${src}.png`)} style={{ width, display: "block", marginTop: -(crop?.top ?? 0) }} />
  </div>
);
