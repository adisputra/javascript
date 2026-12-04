import React from "react";
import { BRAND } from "../theme";

// Diagrams for video 44 (脳と神経), all drawn here (no textbook images, no photos/MRI).
// Orange palette only: 交感 = main orange, 副交感 = deep orange / dark grey. No blue/green.

const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const LIGHT = "#FFF0E6";
const SKIN = "#FFE3C7";
const BASE = "#EFE3D9";
const GREY = "#6B635D";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
type Pt = [number, number];

const Arrow: React.FC<{ d: string; head: [number, number, number]; color?: string; w?: number; len?: number }> = ({ d, head, color = OD, w = 7, len }) => (
  <g>
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={len === undefined ? undefined : 1} strokeDasharray={len === undefined ? undefined : `${clamp01(len)} 2`} />
    {(len === undefined || len > 0.97) && (
      <path d="M-16 -12 L2 0 L-16 12" transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]})`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    )}
  </g>
);

// ======================================================================
// Brain, side view facing LEFT (forehead on the left), viewBox 400 × 350
// ======================================================================
export type BrainPart = "front" | "par" | "temp" | "occ" | "cbl" | "mid" | "pons" | "med";
const CEREBRUM = "M60 196 Q28 126 78 72 Q148 10 250 28 Q342 46 362 128 Q374 190 334 222 Q304 238 262 232 Q222 252 172 248 Q112 252 82 232 Q62 218 60 196 Z";
const LOBES: Record<"front" | "par" | "temp" | "occ", { d: string; base: string }> = {
  front: { d: "M0 0 H192 L166 150 L96 174 L0 182 Z", base: "#FFE6CF" },
  par: { d: "M192 0 H306 L292 170 L250 166 L166 150 Z", base: "#FFD8B5" },
  temp: { d: "M0 182 L96 174 L166 150 L250 166 L292 170 L300 270 H0 Z", base: "#FFCA9C" },
  occ: { d: "M306 0 H400 V270 H300 L292 170 Z", base: "#FFBC85" },
};
export const BRAIN_LABEL_POS: Record<BrainPart, Pt> = {
  front: [104, 112],
  par: [244, 88],
  temp: [196, 206],
  occ: [330, 150],
  cbl: [318, 270],
  mid: [178, 244],
  pons: [178, 282],
  med: [184, 322],
};

export const BrainFigure: React.FC<{
  width?: number;
  hl?: Partial<Record<BrainPart, number>>;
  /** 0..1 fade the cerebrum (to show the stem). */
  fade?: number;
  /** blinking question mark on the stem (hook). */
  q?: number;
  /** small hypothalamus box in the middle (自律神経). */
  hypo?: number;
  /** lobes in their 4 orange shades even when not lit. */
  shades?: boolean;
}> = ({ width = 600, hl = {}, fade = 0, q = 0, hypo = 0, shades = false }) => {
  const on = (p: BrainPart) => (hl[p] ?? 0) > 0.5;
  const lobeFill = (p: keyof typeof LOBES) => (on(p) ? O : shades ? LOBES[p].base : BASE);
  const stemFill = (p: BrainPart) => (on(p) ? O : BASE);
  return (
    <svg viewBox="0 0 400 350" width={width} height={(width * 350) / 400} style={{ overflow: "visible", flexShrink: 0 }}>
      <defs>
        <clipPath id="cer44">
          <path d={CEREBRUM} />
        </clipPath>
      </defs>
      {/* brain stem: midbrain, pons, medulla (drawn first, under the cerebrum) */}
      <path d="M214 214 H258 V258 H214 Z" fill={stemFill("mid")} stroke={on("mid") ? OD : INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M206 258 Q206 250 236 250 Q268 250 268 266 Q270 300 238 300 Q206 300 206 282 Z" fill={stemFill("pons")} stroke={on("pons") ? OD : INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M216 298 H258 L252 342 Q236 350 222 342 Z" fill={stemFill("med")} stroke={on("med") ? OD : INK} strokeWidth={5} strokeLinejoin="round" />
      {/* cerebellum */}
      <g>
        <ellipse cx={316} cy={262} rx={58} ry={34} fill={on("cbl") ? O : BASE} stroke={on("cbl") ? OD : INK} strokeWidth={6} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${272 + i * 6} ${252 + i * 10} Q316 ${244 + i * 10} ${360 - i * 6} ${252 + i * 10}`} fill="none" stroke={on("cbl") ? OD : "#CDBEB2"} strokeWidth={3} />
        ))}
      </g>
      {/* cerebrum with 4 lobes */}
      <g opacity={1 - 0.65 * clamp01(fade)}>
        <g clipPath="url(#cer44)">
          {(Object.keys(LOBES) as (keyof typeof LOBES)[]).map((k) => (
            <path key={k} d={LOBES[k].d} fill={lobeFill(k)} />
          ))}
          {/* sulci (lobe borders) */}
          <path d="M192 0 L166 150 M96 174 L166 150 L250 166 L292 170 M306 0 L292 170" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {/* gyri hints */}
          {[
            "M90 100 Q110 90 120 110",
            "M70 150 Q90 140 110 152",
            "M220 60 Q240 50 260 66",
            "M200 120 Q222 110 240 126",
            "M320 90 Q336 84 346 100",
            "M150 210 Q176 196 206 210",
            "M230 206 Q256 194 276 210",
          ].map((d) => (
            <path key={d} d={d} fill="none" stroke={INK} strokeWidth={3} opacity={0.35} strokeLinecap="round" />
          ))}
        </g>
        <path d={CEREBRUM} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      </g>
      {hypo > 0.02 && (
        <g opacity={clamp01(hypo)}>
          <rect x={196} y={176} width={34} height={26} rx={7} fill={O} stroke={OD} strokeWidth={4} />
        </g>
      )}
      {q > 0.02 && (
        <g opacity={clamp01(q)}>
          <circle cx={238} cy={292} r={30} fill="#FFFFFF" stroke={OD} strokeWidth={6} />
          <text x={238} y={308} textAnchor="middle" fontSize={44} fontWeight={900} fill={OD} fontFamily="Noto Sans JP, sans-serif">
            ?
          </text>
        </g>
      )}
    </svg>
  );
};

// ======================================================================
// Front view: head + body, crossed control (viewBox 400 × 520)
// Body right = screen left. Left brain (screen right) → body right (screen left).
// ======================================================================
export const CrossFigure: React.FC<{ width?: number; a?: number; b?: number }> = ({ width = 520, a = 0, b = 0 }) => (
  <svg viewBox="0 0 400 520" width={width} height={(width * 520) / 400} style={{ overflow: "visible", flexShrink: 0 }}>
    {/* body */}
    <path d="M200 200 Q120 200 100 250 L60 420 Q56 440 74 444 Q90 446 96 430 L130 320 V500 H270 V320 L304 430 Q310 446 326 444 Q344 440 340 420 L300 250 Q280 200 200 200 Z" fill={SKIN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {/* head */}
    <ellipse cx={200} cy={106} rx={96} ry={100} fill={SKIN} stroke={INK} strokeWidth={6} />
    {/* two hemispheres */}
    <path d="M200 26 Q130 26 118 90 Q114 140 150 150 Q190 156 196 140 V30 Z" fill={b > 0.5 ? OD : "#FFE6CF"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M204 26 Q270 26 282 90 Q286 140 250 150 Q210 156 204 140 V30 Z" fill={a > 0.5 ? O : "#FFE6CF"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {/* body halves highlight */}
    {a > 0.5 && <path d="M200 206 Q130 206 106 252 L70 420 Q70 436 84 436 L130 318 V494 H198 V206 Z" fill={O} opacity={0.35} />}
    {b > 0.5 && <path d="M200 206 Q270 206 294 252 L330 420 Q330 436 316 436 L270 318 V494 H202 V206 Z" fill={OD} opacity={0.3} />}
    {/* crossing arrows */}
    {a > 0.02 && <Arrow d="M244 120 C240 200 160 230 140 330" head={[140, 330, 104]} color={O} w={9} len={a} />}
    {b > 0.02 && <Arrow d="M156 120 C160 200 240 230 260 330" head={[260, 330, 76]} color={OD} w={9} len={b} />}
  </svg>
);

// ======================================================================
// Nerves: central (brain + spinal cord) and peripheral (branches), viewBox 200 × 300
// ======================================================================
export const CentralIcon: React.FC<{ height?: number; on?: boolean }> = ({ height = 300, on = false }) => (
  <svg viewBox="0 0 200 300" width={(height * 200) / 300} height={height} style={{ flexShrink: 0 }}>
    <ellipse cx={100} cy={70} rx={70} ry={56} fill={on ? O : BASE} stroke={on ? OD : INK} strokeWidth={6} />
    <path d="M70 50 Q90 40 100 60 M110 40 Q130 46 132 70 M74 90 Q96 80 116 96" fill="none" stroke={INK} strokeWidth={3} opacity={0.4} />
    <path d="M100 124 V290" stroke={on ? OD : INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M100 124 V290" stroke={on ? O : BASE} strokeWidth={12} strokeLinecap="round" />
  </svg>
);
export const PeripheralIcon: React.FC<{ height?: number; on?: boolean }> = ({ height = 300, on = false }) => {
  const c = on ? O : "#B8A99D";
  return (
    <svg viewBox="0 0 200 300" width={(height * 200) / 300} height={height} style={{ flexShrink: 0 }}>
      {/* silhouette */}
      <circle cx={100} cy={36} r={28} fill={BASE} stroke={INK} strokeWidth={4} />
      <path d="M100 66 Q60 66 52 96 L36 180 M100 66 Q140 66 148 96 L164 180 M64 96 V290 M136 96 V290 M64 290 H136 M64 96 H136" fill="none" stroke={INK} strokeWidth={4} opacity={0.35} />
      <path d="M100 70 V200" stroke={INK} strokeWidth={6} opacity={0.5} />
      {/* branches */}
      {[
        "M100 90 Q70 100 46 170",
        "M100 90 Q130 100 154 170",
        "M100 130 Q80 160 76 290",
        "M100 130 Q120 160 124 290",
        "M100 110 Q80 112 66 120",
        "M100 110 Q120 112 134 120",
        "M100 160 Q86 170 74 200",
        "M100 160 Q114 170 126 200",
      ].map((d) => (
        <path key={d} d={d} fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" />
      ))}
    </svg>
  );
};

// ======================================================================
// Small icons
// ======================================================================
export type IconKind = "talk" | "hand" | "ear" | "eye" | "lungs" | "heart" | "throat" | "walk" | "stomach" | "bladder";
export const Icon44: React.FC<{ kind: IconKind; size?: number; color?: string }> = ({ kind, size = 120, color = O }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{ flexShrink: 0, overflow: "visible" }}>
    <circle cx={60} cy={60} r={57} fill={LIGHT} />
    {kind === "talk" && (
      <>
        <path d="M24 30 H92 Q100 30 100 38 V70 Q100 78 92 78 H54 L38 94 V78 H24 Q16 78 16 70 V38 Q16 30 24 30 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={40} cy={54} r={6} fill={color} />
        <circle cx={58} cy={54} r={6} fill={color} />
        <circle cx={76} cy={54} r={6} fill={color} />
      </>
    )}
    {kind === "hand" && (
      <path d="M40 100 V56 Q40 48 47 48 Q54 48 54 56 V30 Q54 22 61 22 Q68 22 68 30 V54 V34 Q68 26 75 26 Q82 26 82 34 V58 V44 Q82 36 89 36 Q96 36 96 44 V80 Q96 100 74 104 H58 Q44 104 40 100 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    )}
    {kind === "ear" && (
      <>
        <path d="M44 84 Q30 30 64 22 Q96 18 96 50 Q96 70 78 76 Q68 80 70 92 Q72 106 56 104 Q46 102 44 84 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M60 50 Q66 38 78 46 Q84 56 74 62" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      </>
    )}
    {kind === "eye" && (
      <>
        <path d="M12 60 Q60 14 108 60 Q60 106 12 60 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={60} cy={60} r={20} fill={color} stroke={INK} strokeWidth={4} />
        <circle cx={60} cy={60} r={8} fill={INK} />
      </>
    )}
    {kind === "lungs" && (
      <>
        <path d="M60 18 V54 M60 54 L44 66 M60 54 L76 66" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />
        <path d="M52 46 Q26 36 18 64 Q12 94 26 102 Q44 106 54 92 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M68 46 Q94 36 102 64 Q108 94 94 102 Q76 106 66 92 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </>
    )}
    {kind === "heart" && <path d="M60 98 C20 72 14 50 24 36 C34 22 54 24 60 40 C66 24 86 22 96 36 C106 50 100 72 60 98 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
    {kind === "throat" && (
      <>
        <path d="M30 22 Q60 10 90 22 Q92 50 74 58 V104 H46 V58 Q28 50 30 22 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M60 40 V96" stroke={color} strokeWidth={9} strokeLinecap="round" />
        <circle cx={60} cy={44} r={9} fill={color} stroke={INK} strokeWidth={3} />
      </>
    )}
    {kind === "walk" && (
      <>
        <path d="M10 100 H110" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <circle cx={60} cy={22} r={10} fill={color} />
        <path d="M60 34 V64 M60 64 L48 96 M60 64 L72 96 M30 46 H90" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />
      </>
    )}
    {kind === "stomach" && (
      <path d="M50 18 Q52 30 58 36 M54 32 Q80 22 96 42 Q106 66 90 86 Q72 102 46 94 Q32 90 26 82 L30 74 Q46 80 62 72 Q76 62 70 48 Q66 40 56 42 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    )}
    {kind === "bladder" && <path d="M30 50 Q30 28 60 28 Q90 28 90 50 Q92 84 66 92 V104 H54 V92 Q28 84 30 50 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
  </svg>
);

/** Face icon: tense (交感) or calm (副交感). */
export const Face44: React.FC<{ kind: "tense" | "calm"; size?: number }> = ({ kind, size = 170 }) => {
  const c = kind === "tense" ? O : GREY;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={60} cy={60} r={54} fill={kind === "tense" ? "#FFE3C7" : "#EDE6E0"} stroke={c} strokeWidth={7} />
      {kind === "tense" ? (
        <>
          <path d="M30 40 L50 48 M90 40 L70 48" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <circle cx={42} cy={58} r={7} fill={INK} />
          <circle cx={78} cy={58} r={7} fill={INK} />
          <path d="M40 86 Q48 78 56 86 Q64 94 72 86 Q78 80 84 86" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <path d="M98 30 q6 10 0 16 q-6 -6 0 -16 Z" fill="#FFFFFF" stroke={OD} strokeWidth={3} />
        </>
      ) : (
        <>
          <path d="M32 58 Q42 50 52 58 M68 58 Q78 50 88 58" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M42 80 Q60 94 78 80" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};
