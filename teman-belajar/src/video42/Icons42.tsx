import React from "react";
import { BRAND } from "../theme";
import { OrganImg, OrganLabel } from "../components/materi/OrganImg";

// Diagrams for video 42 (消化と吸収), all drawn here (no textbook images, no photos).
// Orange palette only (no pink). Active part = orange, the rest = light grey-beige.
// Abdomen: body right = screen left (labels 右／左 are added by the scene). Red only for the 誤嚥 warning (scene).

const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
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

const Arrow: React.FC<{ d: string; head: [number, number, number]; color?: string; w?: number; len?: number; hs?: number }> = ({ d, head, color = OD, w = 7, len, hs = 1 }) => (
  <g>
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={len === undefined ? undefined : 1} strokeDasharray={len === undefined ? undefined : `${clamp01(len)} 2`} />
    {(len === undefined || len > 0.97) && (
      <path d="M-14 -11 L2 0 L-14 11" transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]}) scale(${hs})`} fill="none" stroke={color} strokeWidth={w / hs} strokeLinecap="round" strokeLinejoin="round" />
    )}
  </g>
);

// ======================================================================
// Swallowing: Servier head section (head_sagittal.png, faces LEFT) + our own neck continuation below the image:
// trachea (front, neutral cartilage colours), esophagus (behind, continues the image tube), epiglottis flap,
// neck lines. All coordinates in image px of head_sagittal.png (592 × 653); the figure shows y 170 → SW_BOTTOM.
// ======================================================================
export type SwPart = "mouth" | "tongue" | "pharynx" | "epiglottis" | "trachea" | "esophagus";

const SW_TOP = 170;
const SW_BOTTOM = 965;
const SW_IMG_W = 592;
/** Path of the food bolus (食塊): on the tongue → back of the mouth → pharynx → past the epiglottis → esophagus. */
export const BOLUS_PATH: Pt[] = [
  [150, 452],
  [236, 455],
  [282, 470],
  [312, 505],
  [318, 560],
  [315, 600],
  [311, 860],
];
const lenTo = (n: number) => polyLen(BOLUS_PATH.slice(0, n + 1)) / polyLen(BOLUS_PATH);
/** Fractions along BOLUS_PATH for the key places. */
export const BOLUS_AT = { mouth: 0, pharynx: lenTo(3), esophagusTop: lenTo(5), bottom: 1 };

/** Label anchors: `at` = label centre, `to` = point on the part (image px). */
export const SW_LABEL_POS: Record<SwPart, { at: Pt; to: Pt }> = {
  mouth: { at: [50, 668], to: [62, 520] },
  tongue: { at: [142, 668], to: [175, 530] },
  pharynx: { at: [440, 410], to: [306, 482] },
  epiglottis: { at: [450, 520], to: [258, 522] },
  trachea: { at: [150, 772], to: [240, 772] },
  esophagus: { at: [440, 720], to: [336, 720] },
};

const ESO_FILL = "#E6C1C7"; // = image tube colour (230,193,199)
const ESO_SHADE = "#DDA6B0"; // = image tube shade (221,166,176)
const CART = "#E3EBF4"; // trachea cartilage (neutral blue-grey, like Servier larynx)
const CART_RING = "#C9D7E6";
const LINE = "#19161A"; // = image outline colour
const HINGE: Pt = [252, 556];
const EPI_LEN = 84;

export const SwallowFigure: React.FC<{
  height?: number;
  hl?: Partial<Record<SwPart, number>>;
  /** 0..1 along BOLUS_PATH; < 0 hides the bolus. */
  bolus?: number;
  /** 0 = scattered pieces, 1 = one round bolus (準備期). */
  pieces?: number;
  /** 0 = epiglottis open (up), 1 = closed over the airway opening. */
  epi?: number;
  /** 0..1 arrow along the tongue towards the back (口腔期). */
  push?: number;
  /** 0..1 plate, smell lines and saliva (先行期). */
  sense?: number;
  /** 0..1 up arrow under the jaw (舌骨・喉頭が上がる). */
  lift?: number;
  /** 0..1 squeeze marks above the bolus in the esophagus (蠕動運動). */
  squeeze?: number;
  /** labels to show (Phases scene); `show` 0..1 per part */
  labels?: { p: SwPart; jp: string; size?: number; show?: number }[];
  /** extra screen overlay (gets the image→screen mapper) */
  children?: (p: (x: number, y: number) => [number, number], k: number) => React.ReactNode;
}> = ({ height = 600, hl = {}, bolus = -1, pieces = 1, epi = 0, push = 0, sense = 0, lift = 0, squeeze = 0, labels = [], children }) => {
  const on = (p: SwPart) => (hl[p] ?? 0) > 0.5;
  const any = (Object.keys(hl) as SwPart[]).some(on);
  // one overlay for the image part(s); "none" dims the whole image when only our drawn parts are active
  const ov = on("pharynx") && on("esophagus") ? "pharesoph" : on("pharynx") ? "pharynx" : on("esophagus") ? "esophagus" : on("tongue") ? "tongue" : on("mouth") ? "mouth" : any ? "none" : "";
  const dimOf = (p: SwPart) => (any && !on(p) ? 0.4 : 1);
  const k = height / (SW_BOTTOM - SW_TOP);
  const width = SW_IMG_W * k;
  const p = (x: number, y: number): Pt => [x * k, (y - SW_TOP) * k];
  // epiglottis: open = pointing up along the front wall, closed = folded down over the airway opening
  // epiglottis: open = standing up behind the tongue base, closed = tilted ~128° diagonally over the trachea opening
  const ang = -80 + 128 * clamp01(epi);
  const L = EPI_LEN;
  const leaf = `M0 -5 C${L * 0.35} -21 ${L * 0.82} -17 ${L} 0 C${L * 0.82} 17 ${L * 0.35} 21 0 5 Z`;
  const b = bolus >= 0 ? pointAt(BOLUS_PATH, bolus) : null;
  const pc = clamp01(pieces);
  const s = clamp01(sense);
  const rings = Array.from({ length: 16 }, (_, i) => 612 + i * 22);
  return (
    <div style={{ position: "relative", width, height, flexShrink: 0 }}>
      <OrganImg name="head_sagittal" width={width} crop={[0, SW_TOP, SW_IMG_W, 653 - SW_TOP]} hl={ov ? { [ov]: 1 } : {}} />
      <svg viewBox={`0 ${SW_TOP} ${SW_IMG_W} ${SW_BOTTOM - SW_TOP}`} width={width} height={height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="swFade" x1="0" y1={SW_TOP} x2="0" y2={SW_BOTTOM} gradientUnits="userSpaceOnUse">
            <stop offset={(880 - SW_TOP) / (SW_BOTTOM - SW_TOP)} stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
          <mask id="swMask" maskUnits="userSpaceOnUse" x={-200} y={SW_TOP} width={1000} height={SW_BOTTOM - SW_TOP + 40}>
            <rect x={-200} y={SW_TOP} width={1000} height={SW_BOTTOM - SW_TOP + 40} fill="url(#swFade)" />
          </mask>
        </defs>
        <g mask="url(#swMask)">
          {/* neck outline (front under the jaw, back of the neck), continuing the image lines */}
          <path d="M208 590 Q222 610 222 650 V980 M472 618 Q480 650 481 700 V980" fill="none" stroke={LINE} strokeWidth={3.5} strokeLinecap="round" opacity={any ? 0.45 : 1} />
          {/* esophagus continuation (behind the trachea) */}
          <g opacity={dimOf("esophagus")}>
            <rect x={286} y={643} width={49} height={340} fill={ESO_FILL} />
            <rect x={320} y={643} width={15} height={340} fill={ESO_SHADE} />
            <path d="M285.5 640 V985 M335.8 640 V985" stroke={on("esophagus") ? O : LINE} strokeWidth={on("esophagus") ? 7 : 3.5} />
          </g>
          {/* trachea (front) with the larynx opening into the pharynx just below the tongue base */}
          <g opacity={dimOf("trachea")}>
            <path d="M238 985 V612 Q238 576 252 556 L294 552 L294 590 Q278 596 278 614 V985 Z" fill={CART} />
            {rings.map((y) => (
              <rect key={y} x={236} y={y} width={44} height={9} rx={4} fill={CART_RING} />
            ))}
            <path d="M238 985 V612 Q238 576 252 556 M278 985 V614 Q278 596 292 590" fill="none" stroke={on("trachea") ? O : LINE} strokeWidth={on("trachea") ? 7 : 3.5} strokeLinejoin="round" strokeLinecap="round" />
          </g>
        </g>
        {/* epiglottis (喉頭蓋) */}
        <g opacity={dimOf("epiglottis")}>
          <path d={leaf} transform={`translate(${HINGE[0]} ${HINGE[1]}) rotate(${ang})`} fill="#FFF1D2" stroke={on("epiglottis") ? O : LINE} strokeWidth={on("epiglottis") ? 8 : 6} strokeLinejoin="round" />
        </g>
        {/* tongue push arrow (口腔期) */}
        {push > 0.02 && <Arrow d="M150 492 Q205 482 252 494" head={[252, 494, 14]} color={OD} w={7} len={push} />}
        {/* larynx lift arrow under the jaw */}
        {lift > 0.02 && <Arrow d="M194 690 V622" head={[194, 622, -90]} color={OD} w={8} len={lift} />}
        {/* peristalsis squeeze above the bolus */}
        {b && squeeze > 0.02 && b[1] > 640 && (
          <g opacity={clamp01(squeeze)}>
            <path d={`M288 ${b[1] - 40} L300 ${b[1] - 30} M333 ${b[1] - 40} L321 ${b[1] - 30}`} stroke={OD} strokeWidth={7} strokeLinecap="round" fill="none" />
          </g>
        )}
        {/* 先行期: plate with food, smell lines, saliva */}
        {s > 0.02 && (
          <g opacity={s}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${44 + i * 22} 880 q-9 -15 0 -30 q9 -15 0 -30 q-9 -15 0 -30 q9 -15 0 -30`} fill="none" stroke={OD} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
            ))}
            <ellipse cx={66} cy={902} rx={62} ry={16} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
            <path d="M30 895 Q66 862 102 895 Z" fill={O} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M128 470 q10 15 0 22 q-10 -7 0 -22 Z" fill="#FFFFFF" stroke={OD} strokeWidth={3.5} strokeLinejoin="round" />
          </g>
        )}
        {/* bolus or pieces */}
        {b &&
          (pc < 0.98 ? (
            [
              [-30, -4],
              [-14, 6],
              [6, -6],
              [26, 4],
              [-2, 10],
            ].map(([dx, dy], i) => <circle key={i} cx={b[0] + dx * (1 - pc)} cy={b[1] + dy * (1 - pc)} r={6 + 8 * pc} fill={O} stroke={INK} strokeWidth={3} />)
          ) : (
            <circle cx={b[0]} cy={b[1]} r={15} fill={O} stroke={INK} strokeWidth={4} />
          ))}
      </svg>
      {labels.map((l) => (
        <OrganLabel key={l.p} jp={l.jp} at={p(...SW_LABEL_POS[l.p].at)} to={l.p === "epiglottis" ? p(HINGE[0] + 44 * Math.cos((ang * Math.PI) / 180), HINGE[1] + 44 * Math.sin((ang * Math.PI) / 180)) : p(...SW_LABEL_POS[l.p].to)} on={on(l.p)} show={l.show ?? 1} size={l.size ?? 32} />
      ))}
      {children?.(p, k)}
    </div>
  );
};

// ======================================================================
// Digestive organs: Servier digestive_full.png (front view; body right = screen left, labels 右／左 in the scene),
// abdomen cropped. Coordinates in image px (960 × 3608).
// ======================================================================
export type Organ = "esophagus" | "stomach" | "liver" | "gall" | "pancreas" | "duodenum" | "small" | "large";
export const DG_CROP: [number, number, number, number] = [0, 1650, 960, 1570];

/** Label anchors: `at` = label centre, `to` = point on the organ (image px; labels sit left/right of the image). */
export const ORGAN_LABEL_POS: Record<Organ | "cardia" | "pylorus", { at: Pt; to: Pt }> = {
  esophagus: { at: [1180, 1700], to: [508, 1676] },
  cardia: { at: [1180, 1880], to: [548, 1998] },
  stomach: { at: [1180, 2090], to: [760, 2160] },
  pancreas: { at: [1180, 2330], to: [470, 2450] },
  small: { at: [1180, 2800], to: [640, 2820] },
  liver: { at: [-330, 1790], to: [200, 1850] },
  gall: { at: [-330, 2010], to: [150, 2050] },
  pylorus: { at: [-330, 2190], to: [368, 2280] },
  duodenum: { at: [-330, 2370], to: [215, 2340] },
  large: { at: [-330, 2700], to: [70, 2740] },
};

export const DigestiveFigure: React.FC<{
  width?: number;
  hl?: Partial<Record<Organ, number>>;
  /** 0..1 bile arrow 肝臓 → 胆のう, 0..1 胆のう → 十二指腸. */
  bile1?: number;
  bile2?: number;
  /** pylorus/cardia marks */
  marks?: number;
  labels?: { o: Organ | "cardia" | "pylorus"; jp: string; size?: number; on: boolean; show: number }[];
}> = ({ width = 420, hl = {}, bile1 = 0, bile2 = 0, marks = 0, labels = [] }) => {
  // one overlay at a time; gall + liver / duodenum shown together use the first active in this order
  const active = (["gall", "duodenum", "liver", "stomach", "small", "large", "pancreas"] as Organ[]).filter((o) => (hl[o] ?? 0) > 0.5);
  const [cx, cy, cw, ch] = DG_CROP;
  const k = width / cw;
  return (
    <OrganImg name="digestive_full" width={width} crop={DG_CROP} hl={active.length ? { [active.join("_")]: 1 } : {}}>
      {(p) => (
        <>
          <svg viewBox={`${cx} ${cy} ${cw} ${ch}`} width={width} height={ch * k} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {/* esophagus continues behind the liver to the cardia (hidden in the image) */}
            <path d="M521 1738 Q526 1880 548 1990" fill="none" stroke="#6B5E57" strokeWidth={7} strokeDasharray="16 12" strokeLinecap="round" opacity={0.75} />
            {marks > 0.01 &&
              [
                [548, 1998],
                [368, 2280],
              ].map(([x, y]) => <circle key={x} cx={x} cy={y} r={17} fill="#FFFFFF" stroke={OD} strokeWidth={9} opacity={marks} />)}
            {bile1 > 0.01 && <Arrow d="M300 1935 Q262 1985 222 2012" head={[222, 2012, 150]} color={OD} w={14} hs={2.2} len={bile1} />}
            {bile2 > 0.01 && <Arrow d="M240 2062 Q300 2080 306 2140 L306 2215" head={[306, 2215, 90]} color={OD} w={14} hs={2.2} len={bile2} />}
          </svg>
          {labels.map((l) => (
            <OrganLabel key={l.o} jp={l.jp} at={p(...ORGAN_LABEL_POS[l.o].at)} to={p(...ORGAN_LABEL_POS[l.o].to)} on={l.on} show={l.show} size={l.size ?? 32} />
          ))}
        </>
      )}
    </OrganImg>
  );
};

/** Small stomach (Servier stomach.png) for the title card. */
export const MiniStomach: React.FC<{ size?: number }> = ({ size = 160 }) => <OrganImg name="stomach" width={size * 1.2} />;
