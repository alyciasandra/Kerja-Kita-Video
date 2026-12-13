import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "../theme";

/**
 * Nadia's bedroom. One fixed layout (window right, shelf left, desk front) reused by every
 * story shot so the environment stays consistent. Light comes from the window (top-right).
 * Split into layers so scenes can add parallax.
 */
export const RoomBack: React.FC<{ dim?: number; children?: React.ReactNode }> = ({ dim = 0, children }) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 40) * 6;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1E6D4" />
          <stop offset="1" stopColor="#E3D2B8" />
        </linearGradient>
        <linearGradient id="beam" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF4DC" stopOpacity={0.75} />
          <stop offset="1" stopColor="#FFF4DC" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D9CCF7" />
          <stop offset="1" stopColor="#FCE9D3" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#wall)" />
      {/* window */}
      <rect x="640" y="250" width="360" height="520" rx="18" fill="url(#sky)" />
      <rect x="640" y="250" width="360" height="520" rx="18" fill="none" stroke="#FFFFFF" strokeWidth="18" />
      <path d="M820 250 V770 M640 510 H1000" stroke="#FFFFFF" strokeWidth="12" />
      <circle cx="900" cy="350" r="34" fill="#FFF3D6" />
      <path d="M660 700 Q740 650 820 690 T1000 680 V760 H660 Z" fill="#C9D6C0" opacity={0.7} />
      {/* curtains */}
      <path d={`M610 220 Q640 500 ${600 + sway} 820 L660 820 Q670 520 650 220 Z`} fill="#FBF6EE" />
      <path d={`M1030 220 Q1000 500 ${1040 - sway} 820 L980 820 Q975 520 990 220 Z`} fill="#FBF6EE" />
      <rect x="590" y="208" width="460" height="16" rx="8" fill="#B89B74" />
      {/* light beam */}
      <path d="M1000 260 L640 770 L120 1500 L560 1500 Z" fill="url(#beam)" opacity={0.6} />
      {/* shelf + books + plant */}
      <rect x="70" y="520" width="380" height="18" rx="6" fill="#B89B74" />
      {[
        [96, 420, 38, "#7C3AED"],
        [138, 440, 30, "#E9B872"],
        [172, 410, 42, "#C9785B"],
        [218, 450, 28, "#C4B5FD"],
        [250, 430, 34, "#7FA38A"],
      ].map(([x, y, w, c], i) => (
        <rect key={i} x={x as number} y={y as number} width={w as number} height={520 - (y as number)} rx="5" fill={c as string} />
      ))}
      <rect x="330" y="455" width="70" height="65" rx="12" fill="#D9C7AA" />
      <path d={`M365 455 Q${330 + sway / 2} 380 340 360 M365 455 Q372 370 ${395 + sway / 3} 345 M365 455 Q${400 + sway / 2} 400 420 390`} stroke="#6E9A70" strokeWidth="10" fill="none" strokeLinecap="round" />
      {/* framed poster */}
      <rect x="120" y="230" width="210" height="150" rx="10" fill="#FFFFFF" />
      <rect x="134" y="244" width="182" height="122" rx="6" fill="#EFE4D2" />
      <circle cx="190" cy="300" r="30" fill="#FF7A59" opacity={0.8} />
      <path d="M140 360 L210 300 L260 340 L300 310 L316 360 Z" fill="#8B5CF6" opacity={0.6} />
      {/* string lights */}
      <path d="M40 160 Q300 230 560 170" stroke="#9C8A70" strokeWidth="3" fill="none" />
      {[80, 150, 220, 290, 360, 430, 500].map((x, i) => (
        <circle key={x} cx={x} cy={170 + Math.sin(i) * 18 + 18} r="9" fill="#FFD98A" opacity={0.6 + 0.4 * Math.abs(Math.sin(f / 18 + i))} />
      ))}
      {children}
      {/* dim for mood changes */}
      <rect width="1080" height="1920" fill={C.night} opacity={dim} />
    </svg>
  );
};

/** Desk in the foreground with laptop (back of the lid toward camera), lamp, mug, notebook. */
export const Desk: React.FC<{ screenLight?: number; showLaptop?: boolean; dim?: number; showPhone?: boolean }> = ({
  screenLight = 0.6,
  showLaptop = true,
  dim = 0,
  showPhone = true,
}) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
    <defs>
      <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#C9A67C" />
        <stop offset="1" stopColor="#A88259" />
      </linearGradient>
      <radialGradient id="lampglow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFE3A3" stopOpacity={0.8} />
        <stop offset="1" stopColor="#FFE3A3" stopOpacity={0} />
      </radialGradient>
    </defs>
    {/* desk top */}
    <path d="M-20 1390 L1100 1390 L1100 1920 L-20 1920 Z" fill="url(#wood)" />
    <rect x="-20" y="1380" width="1120" height="26" fill="#D8B78E" />
    {/* lamp */}
    <circle cx="150" cy="1060" r="230" fill="url(#lampglow)" opacity={0.7} />
    <path d="M110 1385 L190 1385 L170 1360 L130 1360 Z" fill="#2E1065" />
    <path d="M150 1362 L150 1180 L230 1090" stroke="#2E1065" strokeWidth="12" fill="none" strokeLinecap="round" />
    <path d="M180 1060 L300 1100 L250 1160 Z" fill="#7C3AED" />
    {/* mug */}
    <rect x="850" y="1300" width="90" height="100" rx="18" fill="#FBF6EE" />
    <path d="M940 1320 q40 10 0 50" stroke="#FBF6EE" strokeWidth="14" fill="none" />
    <path d="M875 1280 q10 -30 0 -50 M905 1280 q10 -30 0 -50" stroke="#FFFFFF" strokeWidth="5" opacity={0.5} fill="none" strokeLinecap="round" />
    {/* notebook */}
    <path d="M640 1440 L900 1420 L930 1520 L660 1545 Z" fill="#EFE4D2" />
    <path d="M660 1470 L880 1452 M668 1495 L890 1477" stroke="#C9B48F" strokeWidth="4" />
    {/* phone on desk */}
    {showPhone && <rect x="280" y="1470" width="110" height="190" rx="22" fill="#2A1F45" transform="rotate(-18 335 1565)" />}
    {showLaptop && (
      <g>
        {/* laptop lid (back faces camera) */}
        <path d="M300 1080 L780 1080 Q796 1080 798 1096 L820 1388 L260 1388 L282 1096 Q284 1080 300 1080 Z" fill="#C9CCDA" />
        <path d="M300 1080 L780 1080 Q796 1080 798 1096 L820 1388 L260 1388 L282 1096 Q284 1080 300 1080 Z" fill="#A78BFA" opacity={screenLight * 0.15} />
        <circle cx="540" cy="1230" r="26" fill="#B5B8C8" />
        <rect x="240" y="1384" width="600" height="18" rx="8" fill="#A9ADBF" />
        {/* screen spill on the wall/face */}
        <ellipse cx="540" cy="1080" rx="300" ry="40" fill="#C4B5FD" opacity={screenLight * 0.12} />
      </g>
    )}
    <rect width="1080" height="1920" fill={C.night} opacity={dim} />
  </svg>
);
