import React from "react";
import { BRAND } from "../theme";
import { OrganImg, OrganLabel } from "../components/materi/OrganImg";

// Diagrams for video 43 (腎臓と泌尿器), all drawn here (no textbook images, no photos).
// Orange palette only (no pink). Urine = light yellow-orange, translucent. Red only for the "!" danger mark.
// Body right = screen left (labels 右／左 are added by the scene). The body-right kidney sits a little lower.

const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const LIGHT = "#FFF0E6";
const ACT = "#FFB07A";
const BASE = "#EFE3D9";
const URINE = "#FFD98A";
const GREY = "#868E96";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export type Pt = [number, number];
const polyLen = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const pointAt = (pts: Pt[], t: number): Pt => {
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

/** Red "!" danger mark. */
export const Danger: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={15} fill={BRAND.red} stroke={INK} strokeWidth={3} />
    <path d="M0 -8 V3" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
    <circle cy={8} r={2.6} fill="#FFFFFF" />
  </g>
);

// ======================================================================
// Urinary tract: Servier urinary_tract.png (front view, 960 × 1637; body right = image left).
// Left: kidney from outside, right: kidney section; ureters; bladder section; short urethra (y > 1490).
// ======================================================================
export type UPart = "kidney" | "ureter" | "bladder" | "urethra";
export const URI_IMG: [number, number] = [960, 1637];

/** Points along the path kidney (body right) → ureter → bladder → urethra, for the flow dot (image px). */
export const FLOW_PATH: Pt[] = [
  [150, 240],
  [270, 255],
  [333, 350],
  [334, 450],
  [329, 600],
  [340, 700],
  [362, 800],
  [367, 900],
  [366, 1000],
  [342, 1100],
  [318, 1190],
  [400, 1300],
  [470, 1380],
  [477, 1500],
  [477, 1630],
];
const lenTo = (n: number) => polyLen(FLOW_PATH.slice(0, n + 1)) / polyLen(FLOW_PATH);
/** Fractions along FLOW_PATH where each part starts. */
export const FLOW_AT: Record<UPart, number> = { kidney: 0, ureter: lenTo(1), bladder: lenTo(11), urethra: lenTo(13) };
/** The 3 narrowings of the (body-right) ureter: at the kidney pelvis, crossing the iliac vessels, entering the bladder. */
export const NARROW: Pt[] = [
  [300, 300],
  [356, 780],
  [322, 1178],
];
/** Label anchors: `at` = label centre, `to` = point on the part (image px). */
export const URI_LABEL_POS: Record<UPart, { at: Pt; to: Pt }> = {
  kidney: { at: [480, 150], to: [250, 140] },
  ureter: { at: [500, 560], to: [334, 560] },
  bladder: { at: [110, 1300], to: [290, 1300] },
  urethra: { at: [270, 1590], to: [452, 1590] },
};

export const UrinaryFigure: React.FC<{
  width?: number;
  hl?: Partial<Record<UPart, number>>;
  /** 0..1 show the 3 narrowings; `pulse` animates the rings. */
  narrows?: number;
  pulse?: number;
  /** 0..1 stone visible (stuck at the 2nd narrowing). */
  stone?: number;
  /** flow dot 0..1 along FLOW_PATH (< 0 hides). */
  flow?: number;
  labels?: { p: UPart; jp: string; size?: number }[];
  children?: (p: (x: number, y: number) => [number, number], k: number) => React.ReactNode;
}> = ({ width = 420, hl = {}, narrows = 0, pulse = 0, stone = 0, flow = -1, labels = [], children }) => {
  const on = (p: UPart) => (hl[p] ?? 0) > 0.5;
  const act = (["kidney", "ureter", "bladder", "urethra"] as UPart[]).filter(on);
  // one part → its overlay; all parts (or none) → the plain image
  const ov = act.length === 1 ? { [act[0]]: 1 } : {};
  const [W, H] = URI_IMG;
  const k = width / W;
  const dot = flow >= 0 ? pointAt(FLOW_PATH, flow) : null;
  const r = 30 + 8 * Math.sin(pulse);
  return (
    <OrganImg name="urinary_tract" width={width} hl={ov}>
      {(p) => (
        <>
          <svg viewBox={`0 0 ${W} ${H}`} width={width} height={H * k} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {narrows > 0.02 &&
              NARROW.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r} fill="none" stroke={OD} strokeWidth={9} opacity={clamp01(narrows)} />)}
            {stone > 0.02 && (
              <g opacity={clamp01(stone * 1.5)} transform={`translate(${NARROW[1][0]} ${NARROW[1][1]}) scale(2.2)`}>
                <path d="M-9 -2 l6 -7 l8 2 l3 8 l-6 6 l-9 -2 Z" fill={GREY} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
              </g>
            )}
            {dot && (
              <g transform={`translate(${dot[0]} ${dot[1]}) scale(2.2)`}>
                <circle r={13} fill="#FFFFFF" stroke={O} strokeWidth={5} />
                <circle r={6} fill={URINE} stroke={OD} strokeWidth={2} />
              </g>
            )}
          </svg>
          {labels.map((l) => (
            <OrganLabel key={l.p} jp={l.jp} at={p(...URI_LABEL_POS[l.p].at)} to={p(...URI_LABEL_POS[l.p].to)} on={on(l.p)} size={l.size ?? 30} />
          ))}
          {children?.(p, k)}
        </>
      )}
    </OrganImg>
  );
};

/** Both kidneys in section with the big vessels (kidneys_section.png, 717 × 410; body right = image left). */
export const KidneysSection: React.FC<{
  width?: number;
  /** urine dot down the body-right ureter, 0..1 (< 0 hides) */
  flow?: number;
  labels?: { jp: string; at: Pt; to: Pt; on?: boolean; show?: number }[];
}> = ({ width = 640, flow = -1, labels = [] }) => {
  const path: Pt[] = [
    [175, 200],
    [218, 262],
    [236, 330],
    [240, 410],
  ];
  const dot = flow >= 0 ? pointAt(path, flow) : null;
  const k = width / 717;
  return (
    <OrganImg name="kidneys_section" width={width}>
      {(p) => (
        <>
          {dot && (
            <svg viewBox="0 0 717 410" width={width} height={410 * k} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              <g transform={`translate(${dot[0]} ${dot[1]}) scale(1.1)`}>
                <circle r={13} fill="#FFFFFF" stroke={O} strokeWidth={5} />
                <circle r={6} fill={URINE} stroke={OD} strokeWidth={2} />
              </g>
            </svg>
          )}
          {labels.map((l) => (
            <OrganLabel key={l.jp} jp={l.jp} at={p(...l.at)} to={p(...l.to)} on={l.on} show={l.show} size={30} />
          ))}
        </>
      )}
    </OrganImg>
  );
};

// ======================================================================
// Glomerulus in Bowman's capsule (viewBox 400 × 400)
// ======================================================================
export const FILTER_LABEL_POS = { glom: [200, 178] as Pt, bowman: [362, 236] as Pt, out: [262, 372] as Pt };

export const FilterUnit: React.FC<{ size?: number; frame: number; drip?: number }> = ({ size = 520, frame, drip = 0 }) => {
  const d = clamp01(drip);
  // dots leave the vessel tangle (radius 58) outward into the capsule space, then gather at the exit
  const dots = Array.from({ length: 14 }).map((_, i) => {
    const ang = (-200 + (i * 220) / 13) * (Math.PI / 180);
    const p = ((frame * 0.018 + i * 0.37) % 1 + 1) % 1;
    const rr = 62 + 26 * p;
    return { x: 200 + rr * Math.cos(ang), y: 178 + rr * Math.sin(ang) * 0.95, o: Math.sin(p * Math.PI) };
  });
  const down = Array.from({ length: 4 }).map((_, i) => ((frame * 0.02 + i / 4) % 1 + 1) % 1);
  return (
    <svg viewBox="0 0 400 400" width={size} height={size} style={{ overflow: "visible", flexShrink: 0 }}>
      <circle cx={200} cy={200} r={196} fill={LIGHT} />
      {/* capsule (cup) and the exit tube */}
      <path d="M96 120 Q84 300 200 300 Q316 300 304 120" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <path d="M96 120 Q84 300 200 300 Q316 300 304 120" fill="none" stroke="#FFF7F0" strokeWidth={18} strokeLinecap="round" />
      <path d="M200 300 V392" stroke={INK} strokeWidth={34} />
      <path d="M200 296 V392" stroke="#FFF7F0" strokeWidth={22} />
      {/* vessels in and out */}
      <path d="M40 40 Q120 70 166 140" fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
      <path d="M40 40 Q120 70 166 140" fill="none" stroke={O} strokeWidth={16} strokeLinecap="round" />
      <path d="M360 40 Q280 70 234 140" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d="M360 40 Q280 70 234 140" fill="none" stroke={O} strokeWidth={12} strokeLinecap="round" />
      {/* tangle */}
      <g fill="none" strokeLinecap="round">
        {[
          "M166 140 C120 170 150 230 190 220 C230 210 170 160 210 150 C250 140 270 200 240 226 C210 250 150 240 160 200 C170 170 220 170 234 140",
        ].map((p) => (
          <g key={p}>
            <path d={p} stroke={INK} strokeWidth={22} />
            <path d={p} stroke={O} strokeWidth={13} />
          </g>
        ))}
      </g>
      {/* filtered fluid */}
      {d > 0.02 && (
        <g opacity={d}>
          {dots.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={6} fill={URINE} stroke={OD} strokeWidth={2} opacity={p.o} />
          ))}
          {down.map((p, i) => (
            <circle key={`d${i}`} cx={200} cy={300 + 90 * p} r={6} fill={URINE} stroke={OD} strokeWidth={2} />
          ))}
        </g>
      )}
    </svg>
  );
};

// ======================================================================
// Renal tubule with reabsorption (viewBox 400 × 320)
// ======================================================================
const TUBE = "M24 150 Q60 100 100 150 Q140 200 180 150 Q220 100 260 150 Q300 200 336 160 Q360 140 364 190 V250";
export const REABS_X = [62, 140, 220, 300];

export const Tubule: React.FC<{ width?: number; frame: number; arrows?: number[]; drop?: number }> = ({ width = 640, frame, arrows = [], drop = 0 }) => {
  const flowDots = Array.from({ length: 10 }).map((_, i) => ((frame * 0.006 + i / 10) % 1 + 1) % 1);
  const tubePts: Pt[] = Array.from({ length: 60 }).map((_, i) => {
    const x = 24 + (340 * i) / 59;
    return [x, 150 - 25 * Math.sin(((x - 24) / 160) * 2 * Math.PI)];
  });
  return (
    <svg viewBox="0 0 400 320" width={width} height={(width * 320) / 400} style={{ overflow: "visible", flexShrink: 0 }}>
      <rect x={0} y={0} width={400} height={320} rx={36} fill={LIGHT} />
      {/* blood vessel along the top */}
      <path d="M10 40 H390" stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <path d="M10 40 H390" stroke={O} strokeWidth={20} strokeLinecap="round" />
      {/* tubule */}
      <path d={TUBE} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
      <path d={TUBE} fill="none" stroke="#FFF7F0" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
      {/* fluid moving right; fewer dots further along (most of it is taken back) */}
      {flowDots.map((p, i) => {
        const [x, y] = pointAt(tubePts, p);
        const keep = i % 4 === 0 || p < 0.25;
        return keep ? <circle key={i} cx={x} cy={y} r={5} fill={URINE} stroke={OD} strokeWidth={2} /> : null;
      })}
      {/* reabsorption arrows (tube → vessel) */}
      {REABS_X.map((x, i) => (arrows[i] ?? 0) > 0.01 && <Arrow key={i} d={`M${x} ${i % 2 === 0 ? 106 : 156} V66`} head={[x, 66, -90]} color={OD} w={6} len={arrows[i]} />)}
      {/* final drop of urine */}
      {drop > 0.02 && (
        <g opacity={clamp01(drop)} transform={`translate(364 ${262 + 8 * clamp01(drop)})`}>
          <path d="M0 0 Q16 22 16 34 Q16 50 0 50 Q-16 50 -16 34 Q-16 22 0 0 Z" fill={URINE} stroke={OD} strokeWidth={4} strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
};

// ======================================================================
// Bladder gauge (measuring cup), viewBox 200 × 320
// ======================================================================
export const BladderGauge: React.FC<{ height?: number; level?: number; urge?: number; cap?: number }> = ({ height = 420, level = 0, urge = 0, cap = 0 }) => {
  // 0 mL at y=290, 500 mL at y=70
  const y = (ml: number) => 290 - (220 * ml) / 500;
  const l = clamp01(level);
  return (
    <svg viewBox="0 0 200 320" width={(height * 200) / 320} height={height} style={{ overflow: "visible", flexShrink: 0 }}>
      <defs>
        <clipPath id="cup43">
          <path d="M40 40 V270 Q40 300 70 300 H130 Q160 300 160 270 V40 Z" />
        </clipPath>
      </defs>
      <path d="M40 40 V270 Q40 300 70 300 H130 Q160 300 160 270 V40 Z" fill="#FFFFFF" />
      <rect x={40} y={y(500 * l)} width={120} height={300} fill={URINE} opacity={0.9} clipPath="url(#cup43)" />
      {/* urge band 150–300 */}
      <rect x={40} y={y(300)} width={120} height={y(150) - y(300)} fill={O} opacity={0.18 * clamp01(urge)} />
      <path d={`M40 ${y(150)} H160 M40 ${y(300)} H160`} stroke={O} strokeWidth={4} strokeDasharray="8 6" opacity={clamp01(urge)} />
      <path d={`M30 ${y(500)} H170`} stroke={OD} strokeWidth={6} opacity={clamp01(cap)} />
      <path d="M40 40 V270 Q40 300 70 300 H130 Q160 300 160 270 V40" fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    </svg>
  );
};
export const gaugeY = (ml: number) => 290 - (220 * ml) / 500;

// ======================================================================
// Urethra: male vs female (viewBox 200 × 360), lengths drawn to scale (17 : 3.5)
// ======================================================================
export const UrethraPanel: React.FC<{ kind: "m" | "f"; height?: number; hl?: number; bug?: number; frame?: number }> = ({ kind, height = 460, hl = 0, bug = -1, frame = 0 }) => {
  const len = kind === "m" ? 200 : 41;
  const top = 132;
  const on = hl > 0.5;
  // bacteria: from the outer opening up the urethra into the bladder (one direction, then stays)
  const b = clamp01(bug);
  const by = top + len + 20 - (len + 70) * b;
  return (
    <svg viewBox="0 0 200 360" width={(height * 200) / 360} height={height} style={{ overflow: "visible", flexShrink: 0 }}>
      {/* simple person icon */}
      <circle cx={100} cy={22} r={18} fill={BASE} stroke={INK} strokeWidth={4} />
      <path d="M66 70 Q66 44 100 44 Q134 44 134 70" fill={BASE} stroke={INK} strokeWidth={4} />
      {/* bladder */}
      <path d="M58 104 Q58 76 100 76 Q142 76 142 104 Q144 128 112 134 H88 Q56 128 58 104 Z" fill={URINE} stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={0.95} />
      {kind === "m" && <ellipse cx={100} cy={top + 14} rx={24} ry={14} fill={BASE} stroke={INK} strokeWidth={4} />}
      <path d={`M100 ${top} V${top + len}`} stroke={on ? OD : INK} strokeWidth={18} strokeLinecap="round" />
      <path d={`M100 ${top} V${top + len}`} stroke={on ? ACT : "#FFF7F0"} strokeWidth={9} strokeLinecap="round" />
      {/* length bracket */}
      <path d={`M138 ${top} H150 V${top + len} H138`} fill="none" stroke={OD} strokeWidth={4} />
      {bug >= 0 && (
        <g transform={`translate(${100 + 3 * Math.sin(frame * 0.5)} ${by})`}>
          <rect x={-11} y={-6} width={22} height={12} rx={6} fill={GREY} stroke={INK} strokeWidth={3} />
          <path d="M-11 0 h-6 M11 0 h6" stroke={INK} strokeWidth={2.5} />
          {b > 0.98 && <Danger x={26} y={-14} s={0.7} />}
        </g>
      )}
    </svg>
  );
};

// ======================================================================
// Hook icons: big drop (150L) and small bottle (1〜2L)
// ======================================================================
export const BigDrop: React.FC<{ size?: number }> = ({ size = 260 }) => (
  <svg viewBox="0 0 120 140" width={size} height={(size * 140) / 120} style={{ flexShrink: 0 }}>
    <path d="M60 6 Q104 66 104 94 Q104 134 60 134 Q16 134 16 94 Q16 66 60 6 Z" fill={URINE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M40 92 Q40 110 56 116" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
  </svg>
);
export const SmallBottle: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <svg viewBox="0 0 80 140" width={(size * 80) / 140} height={size} style={{ flexShrink: 0 }}>
    <rect x={28} y={4} width={24} height={18} rx={4} fill={OD} stroke={INK} strokeWidth={4} />
    <path d="M24 22 H56 Q70 40 70 60 V124 Q70 136 58 136 H22 Q10 136 10 124 V60 Q10 40 24 22 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M12 84 H68 V124 Q68 134 58 134 H22 Q12 134 12 124 Z" fill={URINE} />
  </svg>
);

