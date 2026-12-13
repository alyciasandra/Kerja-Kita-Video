import React from "react";
import { useCurrentFrame } from "remotion";
import { rand } from "./anim";

/**
 * "Nadia" — the one and only character of the video.
 * Every scene renders this same component, so face, hair, outfit, accessories and
 * proportions can never drift between shots. Only expression, pose and gaze change.
 *
 * Look: Indonesian university student (~20), shoulder-length dark brown wavy hair with
 * side-swept bangs, warm tan skin, small gold hoop earrings, cream knit cardigan over a
 * periwinkle-blue tee, thin tote strap on the left shoulder.
 */
export type Expression = "neutral" | "worried" | "confused" | "curious" | "happy";
export type Pose = "laptop" | "phone" | "headHand";

const SKIN = "#C98B62";
const SKIN_SH = "#B37650";
const HAIR = "#2A1B16";
const HAIR_HI = "#4A3126";
const TEE = "#6F63F0";
const CARDI = "#F2E4CC";
const CARDI_SH = "#DCC7A6";
const GOLD = "#D9A441";

type Props = {
  expression?: Expression;
  pose?: Pose;
  /** gaze, -1 (left) … 1 (right) */
  lookX?: number;
  /** gaze, -1 (up) … 1 (down) */
  lookY?: number;
  /** head tilt in degrees */
  tilt?: number;
  /** blue screen light on the face 0…1 */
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

  // --- natural life: breathing, idle sway, blinking, micro saccades
  const breath = Math.sin((f / 30) * Math.PI * 0.55) * 3;
  const sway = Math.sin((f / 30) * Math.PI * 0.27 + seed) * 1.2;
  const period = 84 + Math.floor(rand(seed) * 30);
  const phase = (f + Math.floor(rand(seed + 3) * period)) % period;
  const blink = phase < 2 ? 0.1 : phase < 4 ? 0.45 : 1;
  const sacc = (Math.floor(f / 40) % 3) - 1;
  const gx = lookX * 6 + sacc * 0.8;
  const gy = lookY * 4;

  const happy = expression === "happy";
  const eyeOpen = (expression === "curious" ? 1.15 : expression === "worried" ? 0.85 : happy ? 0.75 : 1) * blink;

  // brows: [left rotate, right rotate, lift]
  const brow = {
    neutral: [0, 0, 0],
    worried: [-14, 14, -4],
    confused: [-6, 10, -10],
    curious: [-4, 4, -12],
    happy: [4, -4, -8],
  }[expression];

  const mouth = {
    neutral: <path d="M284 326 Q300 334 316 326" stroke="#7A3B2E" strokeWidth={4} fill="none" strokeLinecap="round" />,
    worried: <path d="M284 332 Q292 324 300 329 Q308 334 316 327" stroke="#7A3B2E" strokeWidth={4} fill="none" strokeLinecap="round" />,
    confused: <path d="M286 331 Q302 327 316 322" stroke="#7A3B2E" strokeWidth={4} fill="none" strokeLinecap="round" />,
    curious: <ellipse cx={300} cy={329} rx={7} ry={8} fill="#7A3B2E" />,
    happy: (
      <g>
        <path d="M278 320 Q300 350 322 320 Z" fill="#7A3B2E" />
        <path d="M282 321 Q300 330 318 321 L316 325 Q300 331 284 325 Z" fill="#fff" />
      </g>
    ),
  }[expression];

  const eye = (cx: number, side: 1 | -1) => (
    <g>
      {happy ? (
        <path
          d={`M${cx - 16} ${266} Q${cx} ${250} ${cx + 16} ${266}`}
          stroke={HAIR}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
          style={{ opacity: blink < 0.5 ? 0.6 : 1 }}
        />
      ) : (
        <g style={{ transformOrigin: `${cx}px 262px`, scale: `1 ${eyeOpen}` }}>
          <ellipse cx={cx} cy={262} rx={19} ry={13.5} fill="#FFF9F2" />
          <circle cx={cx + gx} cy={263 + gy} r={10.5} fill="#3A2318" />
          <circle cx={cx + gx} cy={263 + gy} r={5.5} fill="#160C08" />
          <circle cx={cx + gx + 3} cy={260 + gy} r={2.6} fill="#fff" />
          <path
            d={`M${cx - 21} ${259} Q${cx} ${242} ${cx + 21} ${258}`}
            stroke={HAIR}
            strokeWidth={4.5}
            fill="none"
            strokeLinecap="round"
          />
          <path d={`M${cx + side * 17} ${258} l${side * 6} -4`} stroke={HAIR} strokeWidth={3} strokeLinecap="round" />
        </g>
      )}
    </g>
  );

  const sleeve = (d: string) => <path d={d} fill={CARDI} stroke={CARDI_SH} strokeWidth={2} />;

  return (
    <svg viewBox="0 0 600 780" style={{ overflow: "visible", ...style }}>
      <defs>
        <radialGradient id="screenlight" cx="50%" cy="80%" r="70%">
          <stop offset="0" stopColor="#B9C4FF" stopOpacity={0.5} />
          <stop offset="1" stopColor="#8FA2FF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="hairgrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={HAIR_HI} />
          <stop offset="1" stopColor={HAIR} />
        </linearGradient>
      </defs>

      <g style={{ translate: `0px ${breath * 0.6}px` }}>
        {/* ---------- body ---------- */}
        <g>
          {/* tee */}
          <path d="M112 600 Q112 462 250 428 L350 428 Q488 462 488 600 L500 780 L100 780 Z" fill={TEE} />
          {/* tee neckline */}
          <path d="M262 428 Q300 470 338 428" stroke="#5A4FD6" strokeWidth={6} fill="none" />
          {/* cardigan panels */}
          <path d="M112 600 Q112 462 246 430 Q236 520 252 600 L238 780 L100 780 Z" fill={CARDI} />
          <path d="M488 600 Q488 462 354 430 Q364 520 348 600 L362 780 L500 780 Z" fill={CARDI} />
          <path d="M246 430 Q236 520 252 600 L238 780" stroke={CARDI_SH} strokeWidth={4} fill="none" />
          <path d="M354 430 Q364 520 348 600 L362 780" stroke={CARDI_SH} strokeWidth={4} fill="none" />
          {/* buttons */}
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={258 - i * 2} cy={640 + i * 50} r={6} fill={CARDI_SH} />
          ))}
          {/* knit texture */}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M${130 + i * 8} ${560 + i * 30} q10 6 20 0`} stroke={CARDI_SH} strokeWidth={2} fill="none" opacity={0.7} />
          ))}
          {/* tote strap */}
          <path d="M170 478 Q196 620 184 780" stroke="#B88A5A" strokeWidth={11} fill="none" />
        </g>

        {/* ---------- arms by pose ---------- */}
        {pose === "laptop" && (
          <g>
            {sleeve("M118 560 Q86 660 120 760 L200 770 Q186 670 200 590 Z")}
            {sleeve("M482 560 Q514 660 480 760 L400 770 Q414 670 400 590 Z")}
          </g>
        )}
        {pose === "phone" && (
          <g>
            {sleeve("M118 560 Q86 660 120 760 L200 770 Q186 670 200 590 Z")}
            {/* right arm bent, forearm across the body, phone raised */}
            {sleeve("M482 560 Q520 660 486 740 L420 728 Q446 660 430 600 Z")}
            {sleeve("M486 740 Q440 700 372 640 L352 690 Q410 742 452 770 Z")}
            <g style={{ translate: `0px ${-breath * 0.3}px`, transformOrigin: "352px 560px", rotate: "-8deg" }}>
              {/* phone back faces the camera, screen faces Nadia */}
              <rect x={300} y={470} width={104} height={196} rx={20} fill="#1E1A3A" />
              <rect x={312} y={482} width={34} height={44} rx={10} fill="#2E2950" />
              <circle cx={323} cy={494} r={6} fill="#0B0918" />
              <circle cx={335} cy={514} r={6} fill="#0B0918" />
              <rect x={300} y={470} width={104} height={196} rx={20} fill="none" stroke="#8A7DFF" strokeWidth={3} opacity={0.3 + screenGlow * 0.7} />
              {/* fingers */}
              <ellipse cx={352} cy={650} rx={44} ry={24} fill={SKIN} />
              <rect x={292} y={560} width={22} height={58} rx={11} fill={SKIN} />
              <rect x={392} y={572} width={20} height={48} rx={10} fill={SKIN_SH} />
            </g>
          </g>
        )}
        {pose === "headHand" && (
          <g>{sleeve("M482 560 Q514 660 480 760 L400 770 Q414 670 400 590 Z")}</g>
        )}

        {/* ---------- head ---------- */}
        <g style={{ transformOrigin: "300px 400px", rotate: `${tilt + sway}deg` }}>
          {/* hair back */}
          <path
            d="M196 250 Q180 120 300 112 Q420 120 404 250 Q412 340 436 420 Q450 456 420 470 Q404 452 384 468 Q362 470 352 440 L248 440 Q238 470 216 468 Q196 452 180 470 Q150 456 164 420 Q188 340 196 250 Z"
            fill="url(#hairgrad)"
          />
          {/* neck */}
          <path d="M270 330 L330 330 L336 425 Q300 445 264 425 Z" fill={SKIN_SH} />
          {/* ears + hoops */}
          <ellipse cx={208} cy={268} rx={14} ry={20} fill={SKIN} />
          <ellipse cx={392} cy={268} rx={14} ry={20} fill={SKIN} />
          <circle cx={206} cy={298} r={11} fill="none" stroke={GOLD} strokeWidth={3.5} />
          <circle cx={394} cy={298} r={11} fill="none" stroke={GOLD} strokeWidth={3.5} />
          {/* face */}
          <path d="M210 240 Q210 150 300 148 Q390 150 390 240 Q392 330 300 362 Q208 330 210 240 Z" fill={SKIN} />
          {/* screen light */}
          {screenGlow > 0 && (
            <path
              d="M210 240 Q210 150 300 148 Q390 150 390 240 Q392 330 300 362 Q208 330 210 240 Z"
              fill="url(#screenlight)"
              opacity={screenGlow * 0.8}
              style={{ mixBlendMode: "screen" }}
            />
          )}
          {/* blush */}
          <ellipse cx={252} cy={300} rx={18} ry={9} fill="#E0806A" opacity={happy ? 0.45 : 0.25} />
          <ellipse cx={348} cy={300} rx={18} ry={9} fill="#E0806A" opacity={happy ? 0.45 : 0.25} />
          {/* eyes */}
          {eye(262, -1)}
          {eye(338, 1)}
          {/* brows */}
          <g style={{ translate: `0px ${brow[2]}px` }}>
            <path
              d="M240 232 Q260 222 282 230"
              stroke={HAIR}
              strokeWidth={6}
              fill="none"
              strokeLinecap="round"
              style={{ transformOrigin: "276px 230px", rotate: `${brow[0]}deg` }}
            />
            <path
              d="M318 230 Q340 222 360 232"
              stroke={HAIR}
              strokeWidth={6}
              fill="none"
              strokeLinecap="round"
              style={{ transformOrigin: "324px 230px", rotate: `${brow[1]}deg` }}
            />
          </g>
          {/* nose */}
          <path d="M300 276 Q296 296 292 302 Q300 307 307 302" stroke={SKIN_SH} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          {/* mouth */}
          {mouth}
          {/* bangs + side hair */}
          <path
            d="M204 250 Q196 140 300 128 Q404 138 398 238 Q372 190 320 176 Q300 214 236 214 Q216 222 204 250 Z"
            fill="url(#hairgrad)"
          />
          <path d="M236 214 Q290 205 318 172" stroke={HAIR_HI} strokeWidth={4} fill="none" opacity={0.6} />
          <path d="M206 250 Q196 330 214 390 Q200 330 204 250 Z" fill={HAIR} />
          <path d="M396 240 Q408 330 388 392 Q402 330 396 240 Z" fill={HAIR} />
        </g>
        {pose === "headHand" && (
          <g>
            {/* left forearm raised, fingers resting on the temple */}
            {sleeve("M118 560 Q70 470 150 330 L206 352 Q150 460 200 590 Z")}
            <path d="M150 330 Q170 250 222 226 Q246 232 238 262 Q214 286 206 352 Z" fill={SKIN} />
            <path d="M222 226 q14 -4 22 6 M214 242 q16 -4 26 6 M206 260 q14 -2 22 8" stroke={SKIN_SH} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
};
