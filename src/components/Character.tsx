import React from "react";
import { useCurrentFrame } from "remotion";
import { rand } from "./anim";

/**
 * The main character, drawn after the user's character sheet (public/character-reference.png):
 * ~20-year-old student, dark-brown hair in a messy high bun with wispy curtain bangs and
 * face-framing strands, fair warm skin, oatmeal crewneck sweatshirt, silver over-ear headphones
 * resting around the neck, black backpack strap on one shoulder.
 *
 * Every shot renders this one component, so her design cannot drift. Only expression, pose and
 * gaze change. All motion is continuous (sin-based breathing / drift), no stepped jumps.
 */
export type Expression =
  | "neutral"
  | "focus"
  | "worried"
  | "confused"
  | "frustrated"
  | "shocked"
  | "curious"
  | "happy"
  | "excited"
  | "proud";
export type Pose = "laptop" | "phone" | "headHand" | "chin" | "fists";

const SKIN = "#F6D5C0";
const SKIN_SH = "#E6B49A";
const HAIR = "#2E1F1A";
const HAIR_HI = "#5A4034";
const SWEAT = "#EADFCB";
const SWEAT_SH = "#D5C4A8";
const STRAP = "#1F1B24";
const SILVER_SH = "#A8ADB9";
const LIP = "#C9706A";
const BROW = "#3A2820";

type Props = {
  expression?: Expression;
  pose?: Pose;
  lookX?: number;
  lookY?: number;
  tilt?: number;
  screenGlow?: number;
  seed?: number;
  style?: React.CSSProperties;
};

export const Character: React.FC<Props> = ({
  expression = "neutral",
  pose = "laptop",
  lookX = 0,
  lookY = 0.2,
  tilt = 0,
  screenGlow = 0,
  seed = 1,
  style,
}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  // natural, continuous life
  const breath = Math.sin(t * Math.PI * 0.5) * 3;
  const sway = Math.sin(t * Math.PI * 0.23 + seed) * 1.1;
  const period = 96 + Math.floor(rand(seed) * 36);
  const phase = (f + Math.floor(rand(seed + 3) * period)) % period;
  // smooth blink curve (5 frames down/up)
  const blink = phase < 5 ? 0.12 + 0.88 * Math.abs(phase - 2.5) / 2.5 : 1;
  const gx = lookX * 6 + Math.sin(t * 0.9 + seed) * 0.8;
  const gy = lookY * 4 + Math.sin(t * 0.7 + seed * 2) * 0.5;

  const closedSmile = expression === "happy" || expression === "proud";
  const open = {
    neutral: 1,
    focus: 0.82,
    worried: 0.9,
    confused: 0.95,
    frustrated: 0.78,
    shocked: 1.28,
    curious: 1.08,
    happy: 1,
    excited: 1.15,
    proud: 1,
  }[expression] * blink;

  // [left brow rotate, right brow rotate, lift, asymmetry lift right]
  const brow = {
    neutral: [0, 0, 0, 0],
    focus: [6, -6, 4, 0],
    worried: [-14, 14, -4, 0],
    confused: [8, -10, -2, -10],
    frustrated: [16, -16, 6, 0],
    shocked: [-6, 6, -16, 0],
    curious: [-4, 8, -10, -6],
    happy: [4, -4, -8, 0],
    excited: [-4, 4, -14, 0],
    proud: [2, -2, -6, 0],
  }[expression];

  const mouth = {
    neutral: <path d="M284 322 Q300 332 316 322" stroke={LIP} strokeWidth={4.5} fill="none" strokeLinecap="round" />,
    focus: <path d="M288 326 Q300 328 312 326" stroke={LIP} strokeWidth={4.5} fill="none" strokeLinecap="round" />,
    worried: <path d="M285 330 Q293 322 300 327 Q307 332 315 325" stroke={LIP} strokeWidth={4.5} fill="none" strokeLinecap="round" />,
    confused: <path d="M287 330 Q300 324 315 321" stroke={LIP} strokeWidth={4.5} fill="none" strokeLinecap="round" />,
    frustrated: <path d="M286 331 Q300 323 314 331" stroke={LIP} strokeWidth={4.5} fill="none" strokeLinecap="round" />,
    shocked: <ellipse cx={300} cy={330} rx={11} ry={14} fill="#8E3E3A" />,
    curious: <ellipse cx={303} cy={327} rx={6} ry={5} fill="#A9534D" />,
    happy: (
      <g>
        <path d="M280 318 Q300 348 320 318 Z" fill="#8E3E3A" />
        <path d="M284 319 Q300 327 316 319 L314 323 Q300 329 286 323 Z" fill="#fff" />
      </g>
    ),
    excited: (
      <g>
        <path d="M278 316 Q300 358 322 316 Z" fill="#8E3E3A" />
        <path d="M283 317 Q300 326 317 317 L315 322 Q300 329 285 322 Z" fill="#fff" />
        <ellipse cx={300} cy={340} rx={10} ry={5} fill="#E0817C" />
      </g>
    ),
    proud: <path d="M282 320 Q300 336 318 320" stroke={LIP} strokeWidth={5} fill="none" strokeLinecap="round" />,
  }[expression];

  const eye = (cx: number, side: 1 | -1) =>
    closedSmile ? (
      <path d={`M${cx - 17} 266 Q${cx} 251 ${cx + 17} 266`} stroke={HAIR} strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : (
      <g style={{ transformOrigin: `${cx}px 262px`, scale: `1 ${open}` }}>
        <ellipse cx={cx} cy={262} rx={18.5} ry={13} fill="#FFFBF7" />
        <circle cx={cx + gx} cy={263 + gy} r={10.5} fill="#3B261C" />
        <circle cx={cx + gx} cy={263 + gy} r={5.5} fill="#160C08" />
        <circle cx={cx + gx + 3.2} cy={259.5 + gy} r={3} fill="#fff" />
        <circle cx={cx + gx - 3} cy={267 + gy} r={1.4} fill="#fff" opacity={0.8} />
        {/* upper lash line + crease */}
        <path d={`M${cx - 20} 259 Q${cx} 243 ${cx + 20} 258`} stroke={HAIR} strokeWidth={4.2} fill="none" strokeLinecap="round" />
        <path d={`M${cx - 15} 249 Q${cx} 240 ${cx + 15} 248`} stroke={SKIN_SH} strokeWidth={2} fill="none" strokeLinecap="round" />
        <path d={`M${cx + side * 18} 257 l${side * 5} -3`} stroke={HAIR} strokeWidth={2.6} strokeLinecap="round" />
        <path d={`M${cx - 12} 274 Q${cx} 278 ${cx + 12} 274`} stroke={SKIN_SH} strokeWidth={1.6} fill="none" opacity={0.7} />
      </g>
    );

  const sleeve = (d: string) => <path d={d} fill={SWEAT} stroke={SWEAT_SH} strokeWidth={2} />;
  const hand = (cx: number, cy: number, r = 1, rot = 0) => (
    <g style={{ transformOrigin: `${cx}px ${cy}px`, rotate: `${rot}deg`, scale: `${r}` }}>
      <ellipse cx={cx} cy={cy} rx={30} ry={26} fill={SKIN} />
      <path d={`M${cx - 18} ${cy - 10} q8 -6 16 -2 M${cx - 20} ${cy + 2} q9 -5 18 -1 M${cx - 18} ${cy + 13} q8 -4 16 0`} stroke={SKIN_SH} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </g>
  );

  return (
    <svg viewBox="0 0 600 780" style={{ overflow: "visible", ...style }}>
      <defs>
        <radialGradient id="screenlight" cx="50%" cy="80%" r="70%">
          <stop offset="0" stopColor="#D9CCFF" stopOpacity={0.55} />
          <stop offset="1" stopColor="#D9CCFF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="hairgrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={HAIR_HI} />
          <stop offset="1" stopColor={HAIR} />
        </linearGradient>
        <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F4F5F8" />
          <stop offset="1" stopColor={SILVER_SH} />
        </linearGradient>
      </defs>

      <g style={{ translate: `0px ${breath * 0.6}px` }}>
        {/* ---------- body: oatmeal crewneck sweatshirt ---------- */}
        <path d="M104 610 Q100 470 236 432 L364 432 Q500 470 496 610 L512 780 L88 780 Z" fill={SWEAT} />
        <path d="M104 610 Q100 470 236 432 L250 470 Q170 520 150 780 L88 780 Z" fill={SWEAT_SH} opacity={0.35} />
        {/* ribbed collar */}
        <path d="M244 430 Q300 476 356 430 L366 440 Q300 500 234 440 Z" fill="#DCCDB3" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path key={i} d={`M${252 + i * 14} ${444 + Math.sin(i / 7 * Math.PI) * 18} l0 10`} stroke={SWEAT_SH} strokeWidth={2} />
        ))}
        {/* headphones band behind neck + ear cups on the collarbones */}
        <path d="M228 440 Q300 408 372 440" stroke={SILVER_SH} strokeWidth={10} fill="none" strokeLinecap="round" />
        <g>
          <rect x={196} y={448} width={62} height={84} rx={28} fill="url(#silver)" stroke={SILVER_SH} strokeWidth={3} transform="rotate(-18 227 490)" />
          <rect x={206} y={462} width={42} height={58} rx={20} fill="#C9CDD6" transform="rotate(-18 227 490)" />
          <rect x={342} y={448} width={62} height={84} rx={28} fill="url(#silver)" stroke={SILVER_SH} strokeWidth={3} transform="rotate(18 373 490)" />
          <rect x={352} y={462} width={42} height={58} rx={20} fill="#C9CDD6" transform="rotate(18 373 490)" />
        </g>
        {/* backpack strap (her right shoulder = viewer left) */}
        <path d="M150 474 Q196 450 214 470 L190 780 L130 780 Q140 600 150 474 Z" fill={STRAP} />
        <rect x={150} y={600} width={46} height={14} rx={4} fill="#3A3442" />

        {/* ---------- arms by pose ---------- */}
        {(pose === "laptop" || pose === "phone" || pose === "chin") &&
          sleeve("M110 570 Q80 670 112 770 L196 776 Q182 676 196 596 Z")}
        {(pose === "laptop" || pose === "headHand") && sleeve("M490 570 Q520 670 488 770 L404 776 Q418 676 404 596 Z")}
        {pose === "phone" && (
          <g>
            {sleeve("M490 570 Q528 668 492 744 L424 730 Q450 664 434 606 Z")}
            {sleeve("M492 744 Q446 702 378 644 L356 694 Q414 746 458 772 Z")}
            <g style={{ translate: `0px ${-breath * 0.3}px`, transformOrigin: "352px 560px", rotate: "-8deg" }}>
              <rect x={300} y={470} width={104} height={196} rx={22} fill="#241B3D" />
              <rect x={312} y={482} width={34} height={44} rx={10} fill="#352A56" />
              <circle cx={323} cy={494} r={6} fill="#0B0918" />
              <circle cx={335} cy={514} r={6} fill="#0B0918" />
              <rect x={300} y={470} width={104} height={196} rx={22} fill="none" stroke="#B9A2FF" strokeWidth={3} opacity={0.25 + screenGlow * 0.75} />
              <ellipse cx={352} cy={650} rx={44} ry={24} fill={SKIN} />
              <rect x={292} y={560} width={22} height={58} rx={11} fill={SKIN} />
              <rect x={392} y={572} width={20} height={48} rx={10} fill={SKIN_SH} />
            </g>
          </g>
        )}
        {pose === "fists" && (
          <g>
            {sleeve("M110 570 Q70 520 150 420 L214 440 Q170 520 196 600 Z")}
            {sleeve("M490 570 Q530 520 450 420 L386 440 Q430 520 404 600 Z")}
          </g>
        )}

        {/* ---------- head ---------- */}
        <g style={{ transformOrigin: "300px 420px", rotate: `${tilt + sway}deg` }}>
        <g transform="translate(0 24) translate(300 360) scale(1.1) translate(-300 -360)">
          {/* bun + hair back */}
          <ellipse cx={300} cy={96} rx={58} ry={50} fill="url(#hairgrad)" />
          <path d="M256 92 Q300 60 344 90 M262 110 Q300 86 340 108 M276 70 Q300 56 326 72" stroke={HAIR_HI} strokeWidth={4} fill="none" opacity={0.7} />
          <path d="M248 78 q-20 -18 -8 -36 M352 74 q24 -14 18 -34 M300 48 q6 -20 22 -24" stroke={HAIR} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M202 250 Q186 132 300 120 Q414 132 398 250 Q402 300 376 334 L224 334 Q198 300 202 250 Z" fill="url(#hairgrad)" />
          {/* neck */}
          <path d="M268 316 L332 316 L338 410 Q300 426 262 410 Z" fill={SKIN_SH} />
          {/* ears */}
          <ellipse cx={210} cy={268} rx={13} ry={19} fill={SKIN} />
          <ellipse cx={390} cy={268} rx={13} ry={19} fill={SKIN} />
          {/* face */}
          <path d="M212 236 Q212 150 300 148 Q388 150 388 236 Q390 318 300 358 Q210 318 212 236 Z" fill={SKIN} />
          {screenGlow > 0 && (
            <path d="M212 236 Q212 150 300 148 Q388 150 388 236 Q390 318 300 358 Q210 318 212 236 Z" fill="url(#screenlight)" opacity={screenGlow * 0.8} style={{ mixBlendMode: "screen" }} />
          )}
          {/* blush */}
          <ellipse cx={250} cy={298} rx={20} ry={10} fill="#F09A96" opacity={closedSmile || expression === "excited" ? 0.5 : 0.3} />
          <ellipse cx={350} cy={298} rx={20} ry={10} fill="#F09A96" opacity={closedSmile || expression === "excited" ? 0.5 : 0.3} />
          {eye(262, -1)}
          {eye(338, 1)}
          {/* brows */}
          <g style={{ translate: `0px ${brow[2]}px` }}>
            <path d="M242 230 Q261 222 281 228" stroke={BROW} strokeWidth={5} fill="none" strokeLinecap="round" style={{ transformOrigin: "276px 228px", rotate: `${brow[0]}deg` }} />
            <path
              d="M319 228 Q339 222 358 230"
              stroke={BROW}
              strokeWidth={5}
              fill="none"
              strokeLinecap="round"
              style={{ transformOrigin: "324px 228px", rotate: `${brow[1]}deg`, translate: `0px ${brow[3]}px` }}
            />
          </g>
          {/* nose */}
          <path d="M300 278 Q297 294 293 300 Q300 304 306 300" stroke={SKIN_SH} strokeWidth={3.2} fill="none" strokeLinecap="round" />
          {mouth}
          {/* wispy curtain bangs (centre part) */}
          <path d="M300 146 Q262 152 240 196 Q228 222 232 254 Q240 222 256 206 Q276 186 292 176 Q296 160 300 146 Z" fill="url(#hairgrad)" />
          <path d="M300 146 Q338 152 360 196 Q372 222 368 254 Q360 222 344 206 Q324 186 308 176 Q304 160 300 146 Z" fill="url(#hairgrad)" />
          <path d="M290 160 Q270 196 262 232 M310 160 Q330 196 338 232 M282 166 Q258 204 252 240" stroke={HAIR} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.9} />
          {/* face-framing strands */}
          <path d={`M214 222 Q204 290 ${226 + sway * 2} 352 Q232 384 ${222 + sway * 2} 410`} stroke={HAIR} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={`M386 222 Q398 290 ${376 + sway * 2} 350 Q370 384 ${380 + sway * 2} 412`} stroke={HAIR} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={`M222 214 Q214 270 ${232 + sway} 318`} stroke={HAIR_HI} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <path d={`M378 214 Q388 270 ${368 + sway} 318`} stroke={HAIR_HI} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </g>
        </g>

        {/* hands in front of the face */}
        {pose === "headHand" && (
          <g>
            {sleeve("M110 570 Q62 480 146 352 L204 372 Q150 470 196 596 Z")}
            <path d="M146 352 Q160 272 210 246 Q236 250 230 282 Q208 304 204 372 Z" fill={SKIN} />
            <path d="M210 246 q14 -4 22 6 M204 262 q16 -4 24 6 M200 280 q14 -2 22 8" stroke={SKIN_SH} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        )}
        {pose === "chin" && (
          <g>
            {sleeve("M490 570 Q540 520 430 430 L376 470 Q430 520 404 600 Z")}
            <path d="M376 470 Q350 420 330 380 L346 372 Q368 410 404 440 Z" fill={SKIN} />
            <rect x={322} y={344} width={16} height={46} rx={8} fill={SKIN} transform="rotate(-20 330 367)" />
            {hand(372, 430, 0.9, 10)}
          </g>
        )}
        {pose === "fists" && (
          <g>
            {hand(186, 410, 1.05, -10)}
            {hand(414, 410, 1.05, 10)}
          </g>
        )}
      </g>
    </svg>
  );
};
