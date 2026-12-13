import React from "react";
import { Img, staticFile } from "remotion";
import { C, jakarta } from "../theme";

/** The original KerjaKita mark: public/brand/kerjakita-logo.svg is the app's own SVG (app.js .brand), unmodified. */
export const LogoMark: React.FC<{ size: number; id?: string; style?: React.CSSProperties }> = ({ size, style }) => (
  <Img src={staticFile("brand/kerjakita-logo.svg")} style={{ width: size, height: size, display: "block", ...style }} />
);

/** Wordmark "Kerja" + italic "Kita", set as in the app sidebar. */
export const Wordmark: React.FC<{ size: number; color?: string; accent?: string; style?: React.CSSProperties }> = ({
  size,
  color = C.ink,
  accent = C.violet,
  style,
}) => (
  <div style={{ fontFamily: jakarta, fontWeight: 800, fontSize: size, letterSpacing: "-0.035em", color, lineHeight: 1, ...style }}>
    Kerja<i style={{ color: accent, fontStyle: "italic" }}>Kita</i>
  </div>
);
