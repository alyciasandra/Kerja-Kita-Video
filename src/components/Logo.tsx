import React from "react";
import { C, jakarta } from "../theme";

/** The real KerjaKita mark, redrawn 1:1 from the app sidebar SVG (app.js .brand). */
export const LogoMark: React.FC<{ size: number; id?: string; style?: React.CSSProperties }> = ({ size, id = "kk", style }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" style={style}>
    <defs>
      <linearGradient id={`lg-${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#5B3DF5" />
        <stop offset="1" stopColor="#FF7A59" />
      </linearGradient>
    </defs>
    <rect width="32" height="32" rx="10" fill={`url(#lg-${id})`} />
    <path d="M11 8v16M11 16l9-8M13.5 14l7 10" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
  </svg>
);

/** Wordmark "Kerja" + italic "Kita", as in the app. */
export const Wordmark: React.FC<{ size: number; color?: string; accent?: string; style?: React.CSSProperties }> = ({
  size,
  color = C.ink,
  accent = C.p,
  style,
}) => (
  <div style={{ fontFamily: jakarta, fontWeight: 800, fontSize: size, letterSpacing: "-0.035em", color, lineHeight: 1, ...style }}>
    Kerja<i style={{ color: accent, fontStyle: "italic" }}>Kita</i>
  </div>
);
