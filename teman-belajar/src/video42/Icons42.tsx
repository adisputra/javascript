import React from "react";
import { BRAND } from "../theme";

// Diagrams for video 42 (消化と吸収), all drawn here (no textbook images, no photos).
// Orange palette only (no pink). Active part = orange, the rest = light grey-beige.
// Abdomen: body right = screen left (labels 右／左 are added by the scene). Red only for the 誤嚥 warning (scene).

const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const LIGHT = "#FFF0E6";
const SKIN = "#FFE3C7";
const ACT = "#FFB07A";
const BASE = "#EFE3D9";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export type Pt = [number, number];
const polyLen = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export const pointAt = (pts: Pt[], t: number): Pt => {
  let d = polyLen(pts) * clamp01(t);
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= seg) {
      const u = seg ? d / seg : 0;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
    }
    d -= seg;
  }
  return pts[pts.length - 1];
};

const Arrow: React.FC<{ d: string; head: [number, number, number]; color?: string; w?: number; len?: number }> = ({ d, head, color = OD, w = 7, len }) => (
  <g>
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={len === undefined ? undefined : 1} strokeDasharray={len === undefined ? undefined : `${clamp01(len)} 2`} />
    {(len === undefined || len > 0.97) && (
      <path d="M-14 -11 L2 0 L-14 11" transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]})`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    )}
  </g>
);

// ======================================================================
// Swallowing: head + neck in profile (facing left), viewBox 400 × 540
// ======================================================================
export type SwPart = "mouth" | "tongue" | "pharynx" | "epiglottis" | "trachea" | "esophagus";

/** Path of the food bolus (食塊): mouth → back of mouth → pharynx → past the epiglottis → down the esophagus. */
export const BOLUS_PATH: Pt[] = [
  [170, 186],
  [206, 188],
  [227, 214],
  [240, 270],
  [246, 310],
  [246, 520],
];
/** Fractions along BOLUS_PATH for the key places. */
export const BOLUS_AT = { mouth: 0, pharynx: 0.2, esophagusTop: 0.42, bottom: 1 };

/** Label anchors (viewBox units, centre of the label) for the scene overlay. */
export const SW_LABEL_POS: Record<SwPart, Pt> = {
  mouth: [36, 192],
  tongue: [128, 204],
  pharynx: [336, 206],
  epiglottis: [118, 282],
  trachea: [122, 450],
  esophagus: [318, 450],
};

export const SwallowFigure: React.FC<{
  height?: number;
  hl?: Partial<Record<SwPart, number>>;
  /** 0..1 along BOLUS_PATH; < 0 hides the bolus. */
  bolus?: number;
  /** 0 = scattered pieces, 1 = one round bolus (準備期). */
  pieces?: number;
  /** 0 = epiglottis open (up), 1 = closed over the airway. */
  epi?: number;
  /** 0..1 tongue hump moves back (口腔期). */
  push?: number;
  /** 0..1 plate, sight line, smell lines and saliva (先行期). */
  sense?: number;
  /** 0..1 small up arrow at the larynx (舌骨・喉頭が上がる). */
  lift?: number;
  /** 0..1 squeeze ring above the bolus in the esophagus (蠕動運動). */
  squeeze?: number;
}> = ({ height = 600, hl = {}, bolus = -1, pieces = 1, epi = 0, push = 0, sense = 0, lift = 0, squeeze = 0 }) => {
  const on = (p: SwPart) => (hl[p] ?? 0) > 0.5;
  const fill = (p: SwPart) => (on(p) ? ACT : BASE);
  const tubes: { d: string; p: SwPart; w: number }[] = [
    { d: "M227 118 V268", p: "pharynx", w: 38 },
    { d: "M216 268 Q206 284 206 306 V540", p: "trachea", w: 24 },
    { d: "M238 268 Q246 284 246 306 V540", p: "esophagus", w: 24 },
  ];
  const hx = 140 + 40 * clamp01(push);
  const hy = 180 - 8 * clamp01(push);
  const tongue = `M100 200 C112 192 ${hx - 26} ${hy} ${hx} ${hy} C${hx + 24} ${hy} 204 184 208 206 Q150 216 100 200 Z`;
  // epiglottis hinge and angle: open = pointing up, closed = lying over the trachea opening
  const ang = -66 + 98 * clamp01(epi);
  const rad = (ang * Math.PI) / 180;
  const ex = 204 + 38 * Math.cos(rad);
  const ey = 262 + 38 * Math.sin(rad);
  const b = bolus >= 0 ? pointAt(BOLUS_PATH, bolus) : null;
  const pc = clamp01(pieces);
  const s = clamp01(sense);
  return (
    <svg viewBox="0 0 400 540" width={(height * 400) / 540} height={height} style={{ overflow: "visible", flexShrink: 0 }}>
      {/* neck + head */}
      <rect x={166} y={214} width={100} height={326} fill={SKIN} />
      <path d="M166 222 V540 M266 222 V540" stroke={INK} strokeWidth={6} />
      <path
        d="M196 26 C268 26 310 80 304 150 C300 200 270 226 230 230 L166 230 C140 228 118 214 112 196 L92 192 Q84 184 92 172 L84 158 Q78 150 86 144 L58 132 Q54 120 66 112 L96 92 C110 50 146 26 196 26 Z"
        fill={SKIN}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <rect x={169} y={222} width={94} height={16} fill={SKIN} />
      <circle cx={140} cy={92} r={7} fill={INK} />
      {/* nasal cavity (faint) */}
      <path d="M100 130 H222" stroke={INK} strokeWidth={19} strokeLinecap="round" opacity={0.25} />
      <path d="M100 130 H222" stroke="#FFF7F0" strokeWidth={12} strokeLinecap="round" />
      {/* oral cavity */}
      <path d="M94 176 Q150 160 210 164 L214 206 Q150 218 96 196 Z" fill={on("mouth") ? "#FFD8B8" : "#FFF7F0"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* tubes: outlines first, then fills, so junctions merge */}
      {tubes.map((t) => (
        <path key={`o${t.p}`} d={t.d} fill="none" stroke={INK} strokeWidth={t.w + 9} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {tubes.map((t) => (
        <path key={`f${t.p}`} d={t.d} fill="none" stroke={fill(t.p)} strokeWidth={t.w} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {/* tongue */}
      <path d={tongue} fill={on("tongue") ? ACT : "#F6C9A8"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* epiglottis */}
      <path d={`M204 262 L${ex} ${ey}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d={`M204 262 L${ex} ${ey}`} stroke={on("epiglottis") ? O : "#D8C8BB"} strokeWidth={7} strokeLinecap="round" />
      {/* larynx lift arrow */}
      {lift > 0.02 && <Arrow d="M182 300 V262" head={[182, 262, -90]} color={OD} w={6} len={lift} />}
      {/* peristalsis squeeze above the bolus */}
      {b && squeeze > 0.02 && b[1] > 320 && (
        <g opacity={clamp01(squeeze)}>
          <path d={`M228 ${b[1] - 30} Q240 ${b[1] - 24} 240 ${b[1] - 24} M264 ${b[1] - 30} Q252 ${b[1] - 24} 252 ${b[1] - 24}`} stroke={OD} strokeWidth={6} strokeLinecap="round" fill="none" />
        </g>
      )}
      {/* 先行期: plate, sight line, smell, saliva */}
      {s > 0.02 && (
        <g opacity={s}>
          <circle cx={140} cy={92} r={17} fill="none" stroke={O} strokeWidth={5} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${22 + i * 16} 350 q-8 -14 0 -28 q8 -14 0 -28 q-8 -14 0 -28 q8 -14 0 -28 q-8 -14 0 -28 q8 -14 0 -28`} fill="none" stroke={OD} strokeWidth={4} strokeLinecap="round" opacity={0.75} />
          ))}
          <ellipse cx={50} cy={372} rx={50} ry={13} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
          <path d="M22 366 Q50 340 78 366 Z" fill={O} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M122 196 q8 12 0 18 q-8 -6 0 -18 Z" fill="#FFFFFF" stroke={OD} strokeWidth={3} strokeLinejoin="round" />
        </g>
      )}
      {/* bolus or pieces */}
      {b &&
        (pc < 0.98 ? (
          [
            [-26, -4],
            [-12, 8],
            [6, -8],
            [22, 6],
            [-2, 12],
          ].map(([dx, dy], i) => <circle key={i} cx={b[0] + dx * (1 - pc)} cy={b[1] + dy * (1 - pc)} r={6 + 6 * pc} fill={O} stroke={INK} strokeWidth={3} />)
        ) : (
          <circle cx={b[0]} cy={b[1]} r={13} fill={O} stroke={INK} strokeWidth={4} />
        ))}
    </svg>
  );
};

// ======================================================================
// Digestive organs, front view (body right = screen left), viewBox 400 × 480
// ======================================================================
export type Organ = "esophagus" | "stomach" | "liver" | "gall" | "pancreas" | "duodenum" | "small" | "large";

export const ORGAN_LABEL_POS: Record<Organ | "cardia" | "pylorus", Pt> = {
  esophagus: [176, 12],
  stomach: [318, 150],
  liver: [104, 92],
  gall: [62, 186],
  pancreas: [330, 262],
  duodenum: [126, 262],
  small: [200, 372],
  large: [44, 360],
  cardia: [318, 58],
  pylorus: [178, 196],
};

const SMALL_PATH =
  "M246 286 Q280 300 270 318 Q250 336 214 326 Q170 316 140 336 Q120 356 150 364 Q190 372 236 360 Q280 350 290 372 Q298 396 258 400 Q210 404 170 396 Q128 392 122 410 Q122 428 170 428 Q220 428 250 420";
const LARGE_PATH = "M74 440 V310 Q74 296 90 296 H316 Q332 296 332 310 V420 Q332 446 296 448 Q250 450 222 446 Q206 446 206 462 V478";

export const DigestiveFigure: React.FC<{
  width?: number;
  hl?: Partial<Record<Organ, number>>;
  /** 0..1 bile arrow 肝臓 → 胆のう, 0..1 胆のう → 十二指腸. */
  bile1?: number;
  bile2?: number;
}> = ({ width = 560, hl = {}, bile1 = 0, bile2 = 0 }) => {
  const on = (o: Organ) => (hl[o] ?? 0) > 0.5;
  const f = (o: Organ) => (on(o) ? ACT : BASE);
  const sw = (o: Organ) => (on(o) ? OD : INK);
  const tube = (d: string, o: Organ, w: number) => (
    <g>
      <path d={d} fill="none" stroke={on(o) ? OD : INK} strokeWidth={w + 9} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={f(o)} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 400 480" width={width} height={(width * 480) / 400} style={{ overflow: "visible", flexShrink: 0 }}>
      {/* body outline */}
      <rect x={6} y={-10} width={388} height={496} rx={70} fill={LIGHT} stroke="#E6D3C4" strokeWidth={5} />
      {/* large intestine (frame) */}
      {tube(LARGE_PATH, "large", 30)}
      {/* cecum + appendix */}
      <path d="M74 440 Q74 462 92 462" fill="none" stroke={sw("large")} strokeWidth={6} strokeLinecap="round" />
      {/* small intestine */}
      {tube(SMALL_PATH, "small", 16)}
      {/* pancreas (behind the stomach) */}
      <path d="M186 252 Q200 232 250 236 Q310 236 346 226 Q360 232 350 246 Q300 262 250 262 Q210 266 186 252 Z" fill={f("pancreas")} stroke={sw("pancreas")} strokeWidth={5} strokeLinejoin="round" />
      {/* duodenum: C around the pancreas head */}
      {tube("M206 206 Q166 208 164 240 Q162 280 204 284 Q234 286 246 286", "duodenum", 16)}
      {/* esophagus */}
      {tube("M232 -6 Q234 50 254 92", "esophagus", 18)}
      {/* stomach (J shape, body left = screen right) */}
      <path
        d="M248 86 Q300 56 346 92 Q378 132 356 186 Q330 232 268 222 Q232 216 212 210 L206 198 Q236 196 262 182 Q290 160 280 126 Q272 104 248 104 Z"
        fill={f("stomach")}
        stroke={sw("stomach")}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* liver (screen left, top) */}
      <path d="M22 70 Q110 26 240 60 Q250 76 236 92 Q186 130 120 152 Q60 168 30 152 Q12 110 22 70 Z" fill={f("liver")} stroke={sw("liver")} strokeWidth={6} strokeLinejoin="round" />
      {/* gallbladder under the liver */}
      <ellipse cx={128} cy={160} rx={14} ry={20} transform="rotate(-20 128 160)" fill={f("gall")} stroke={sw("gall")} strokeWidth={5} />
      {/* cardia / pylorus marks */}
      <circle cx={252} cy={94} r={7} fill="#FFFFFF" stroke={OD} strokeWidth={4} opacity={on("stomach") ? 1 : 0} />
      <circle cx={208} cy={204} r={7} fill="#FFFFFF" stroke={OD} strokeWidth={4} opacity={on("stomach") ? 1 : 0} />
      {/* bile: liver → gallbladder → duodenum */}
      {bile1 > 0.01 && <Arrow d="M150 120 Q146 130 138 140" head={[138, 140, 120]} color={OD} w={6} len={bile1} />}
      {bile2 > 0.01 && <Arrow d="M140 178 Q152 196 166 214" head={[166, 214, 55]} color={OD} w={6} len={bile2} />}
    </svg>
  );
};

/** Small stomach icon for the title card. */
export const MiniStomach: React.FC<{ size?: number }> = ({ size = 160 }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{ flexShrink: 0 }}>
    <circle cx={60} cy={60} r={57} fill={LIGHT} />
    <path d="M50 12 Q52 26 58 34" stroke={INK} strokeWidth={14} strokeLinecap="round" fill="none" />
    <path d="M50 12 Q52 26 58 34" stroke={SKIN} strokeWidth={7} strokeLinecap="round" fill="none" />
    <path d="M54 30 Q78 20 94 40 Q104 64 88 84 Q70 100 44 92 Q30 88 24 80 L28 72 Q44 78 60 70 Q74 60 68 46 Q64 38 54 40 Z" fill={O} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);
