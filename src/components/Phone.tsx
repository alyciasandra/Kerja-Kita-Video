import React from "react";
import { Img, staticFile } from "remotion";

type Props = {
  width: number;
  /** image in public/ui, full-page capture is fine */
  src?: string;
  /** scroll offset in screen pixels */
  scroll?: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  glow?: number;
};

/** Modern phone mockup; the screen shows a real KerjaKita capture (400px CSS width @3x). */
export const Phone: React.FC<Props> = ({ width, src, scroll = 0, children, style, glow = 0.6 }) => {
  const h = width * 2.1;
  const bez = width * 0.035;
  const r = width * 0.16;
  return (
    <div
      style={{
        width,
        height: h,
        borderRadius: r,
        background: "linear-gradient(145deg,#3B3650,#14111F 40%,#2A2540)",
        padding: bez,
        boxShadow: `0 ${width * 0.12}px ${width * 0.3}px rgba(10,6,40,.55), 0 0 ${width * 0.4}px rgba(124,58,237,${glow * 0.5})`,
        position: "relative",
        ...style,
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: r - bez, overflow: "hidden", position: "relative", background: "#F3F4FB" }}>
        {src && (
          <Img
            src={staticFile(`ui/${src}.png`)}
            style={{ width: "100%", position: "absolute", top: 0, left: 0, translate: `0px ${-scroll}px` }}
          />
        )}
        {children}
        {/* dynamic island */}
        <div
          style={{
            position: "absolute",
            top: width * 0.03,
            left: "50%",
            translate: "-50% 0",
            width: width * 0.28,
            height: width * 0.075,
            borderRadius: 99,
            background: "#0B0A12",
          }}
        />
        {/* glass reflection */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(115deg, rgba(255,255,255,.18) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 70%, rgba(255,255,255,.06) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};
