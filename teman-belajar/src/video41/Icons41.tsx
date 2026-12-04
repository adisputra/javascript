import React from "react";
import { BRAND, FONT } from "../theme";

// Diagrams for video 41 (呼吸器), all drawn here (no textbook images, no photos).
// Orange palette only (no pink). Upper airway = light orange, lower airway = deep orange.
// Body right = screen left (labels 右／左 are added by the scene). Red only for the warning sign.

const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const LIGHT = "#FFF0E6";
const SKIN = "#FFE3C7";
const UPPER = "#FFB07A";
const BASE = "#EFE3D9";
const GREY = "#868E96";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const box = (size: number, w: number, h: number) => ({ width: size, height: (size * h) / w, style: { overflow: "visible" as const, flexShrink: 0 } });

type Pt = [number, number];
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

const Arrow: React.FC<{ d: string; head: [number, number, number]; color?: string; w?: number }> = ({ d, head, color = OD, w = 7 }) => (
  <g>
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
    <path d="M-14 -11 L2 0 L-14 11" transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]})`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export type AirPart = "nasal" | "oral" | "pharynx" | "larynx" | "trachea" | "bronchi" | "bronchioles" | "alveoli";
const UPPER_PARTS: AirPart[] = ["nasal", "oral", "pharynx", "larynx"];

/** Route of the air (viewBox 400 × 700) for the moving dot: nose → … → alveoli (screen-left lung). */
const ROUTE: Pt[] = [
  [100, 128],
  [214, 128],
  [214, 300],
  [214, 430],
  [150, 492],
  [126, 560],
];

/**
 * Schematic airway: head in profile (facing left) + chest from the front.
 * `hl[part]` 0..1 lights a part (upper parts light orange, lower parts deep orange); `flow` 0..1 moves the air dot.
 */
export const AirwayFigure: React.FC<{ height?: number; hl?: Partial<Record<AirPart, number>>; flow?: number; split?: number }> = ({ height = 800, hl = {}, flow = -1, split = 0 }) => {
  const col = (p: AirPart) => {
    const t = clamp01(hl[p] ?? 0);
    if (t < 0.05) return BASE;
    return UPPER_PARTS.includes(p) ? UPPER : OD;
  };
  const tube = (d: string, p: AirPart, w = 26) => (
    <g key={p + d}>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 9} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={col(p)} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  const dot = flow >= 0 ? pointAt(ROUTE, flow) : null;
  return (
    <svg viewBox="0 0 400 700" width={(height * 400) / 700} height={height} style={{ overflow: "visible", flexShrink: 0 }}>
      {/* body */}
      <path d="M60 690 V400 Q60 330 150 320 H280 Q370 330 370 400 V690 Z" fill={SKIN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={166} y={214} width={100} height={120} fill={SKIN} />
      <path d="M166 214 V322 M266 214 V322" stroke={INK} strokeWidth={6} />
      <path d="M196 26 C268 26 310 80 304 150 C300 200 270 226 230 230 L166 230 C140 228 118 214 112 196 L92 192 Q84 184 92 172 L84 158 Q78 150 86 144 L58 132 Q54 120 66 112 L96 92 C110 50 146 26 196 26 Z" fill={SKIN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={140} cy={92} r={6} fill={INK} />
      {/* lungs */}
      <path d="M196 450 Q150 420 112 448 Q82 500 86 600 Q88 650 130 656 Q182 660 196 620 Z" fill="#FFF7F0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M234 450 Q280 420 318 448 Q348 500 344 600 Q342 650 300 656 Q248 660 234 620 Z" fill="#FFF7F0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* airway parts */}
      {tube("M100 128 H204", "nasal", 20)}
      {tube("M124 182 H200", "oral", 20)}
      {tube("M214 118 V252", "pharynx", 28)}
      {tube("M214 256 V310", "larynx", 30)}
      {tube("M214 316 V430", "trachea", 26)}
      {tube("M214 430 L150 492 M214 430 L278 492", "bronchi", 20)}
      {tube("M150 492 L126 556 M150 492 L170 560 M278 492 L302 556 M278 492 L260 560", "bronchioles", 11)}
      {/* vocal cords */}
      <path d="M202 282 L212 290 M226 282 L216 290" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      {/* alveoli clusters */}
      {[
        [126, 566],
        [170, 570],
        [302, 566],
        [260, 570],
      ].map(([x, y], i) => (
        <g key={i}>
          {[
            [-9, 0],
            [9, 0],
            [0, 12],
          ].map(([dx, dy], j) => (
            <circle key={j} cx={x + dx} cy={y + dy} r={9} fill={(hl.alveoli ?? 0) > 0.05 ? O : BASE} stroke={INK} strokeWidth={3} />
          ))}
        </g>
      ))}
      {/* divider upper / lower airway */}
      {split > 0.01 && <path d="M150 316 H300" stroke={OD} strokeWidth={5} strokeDasharray="10 8" opacity={split} />}
      {dot && (
        <g>
          <circle cx={dot[0]} cy={dot[1]} r={16} fill="#FFFFFF" stroke={O} strokeWidth={6} />
          <circle cx={dot[0]} cy={dot[1]} r={6} fill={O} />
        </g>
      )}
    </svg>
  );
};

/**
 * Alveolus with a capillary: `o2` 0..1 moves oxygen (orange) into the blood, `co2` 0..1 moves carbon dioxide (grey) out.
 */
export const Alveolus: React.FC<{ size?: number; o2?: number; co2?: number }> = ({ size = 520, o2 = 0, co2 = 0 }) => {
  const a = clamp01(o2);
  const c = clamp01(co2);
  return (
    <svg viewBox="0 0 400 360" {...box(size, 400, 360)}>
      <circle cx={200} cy={170} r={168} fill={LIGHT} />
      {/* bronchiole */}
      <path d="M200 0 V60" stroke={INK} strokeWidth={36} strokeLinecap="round" />
      <path d="M200 0 V60" stroke="#FFF7F0" strokeWidth={26} strokeLinecap="round" />
      {/* alveolus bubble */}
      <circle cx={200} cy={150} r={96} fill="#FFF7F0" stroke={INK} strokeWidth={7} />
      {/* capillary wrapping below */}
      <path d="M60 300 C80 210 120 240 140 250 C170 266 230 266 260 250 C280 240 320 210 340 300" fill="none" stroke={INK} strokeWidth={36} strokeLinecap="round" />
      <path d="M60 300 C80 210 120 240 140 250 C170 266 230 266 260 250 C280 240 320 210 340 300" fill="none" stroke="#FFC9A3" strokeWidth={26} strokeLinecap="round" />
      <text x={200} y={318} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill={OD}>
        darah
      </text>
      {/* O2: bubble → blood */}
      <g opacity={a > 0.02 ? 1 : 0}>
        <circle cx={160} cy={140 + 110 * a} r={17} fill={O} stroke={INK} strokeWidth={4} />
        <Arrow d="M120 120 Q112 190 140 236" head={[140, 236, 60]} color={O} />
      </g>
      {/* CO2: blood → bubble */}
      <g opacity={c > 0.02 ? 1 : 0}>
        <circle cx={244} cy={256 - 110 * c} r={17} fill={GREY} stroke={INK} strokeWidth={4} />
        <Arrow d="M282 236 Q292 170 272 116" head={[272, 116, -110]} color={GREY} />
      </g>
    </svg>
  );
};

/** Small icons for the exchange panels. */
export const MiniIcon: React.FC<{ kind: "air" | "blood" | "cell"; size?: number }> = ({ kind, size = 150 }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <circle cx={60} cy={60} r={57} fill={LIGHT} />
    {kind === "air" && (
      <>
        <path d="M60 18 V54 M60 54 L42 66 M60 54 L78 66" stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />
        <path d="M52 46 Q28 38 20 64 Q14 92 26 102 Q44 106 54 92 Z" fill="#FFE3C7" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M68 46 Q92 38 100 64 Q106 92 94 102 Q76 106 66 92 Z" fill="#FFE3C7" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </>
    )}
    {kind === "blood" && <path d="M60 16 Q92 56 92 76 Q92 104 60 104 Q28 104 28 76 Q28 56 60 16 Z" fill={O} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
    {kind === "cell" && (
      <>
        <circle cx={60} cy={60} r={38} fill="#FFE3C7" stroke={INK} strokeWidth={6} />
        <circle cx={66} cy={56} r={13} fill={OD} stroke={INK} strokeWidth={4} />
      </>
    )}
  </svg>
);

/** Lungs with lobes: body right (screen-left) 3 lobes, body left 2 lobes. `lit` per lobe 0..1. */
export type Lobe = "rU" | "rM" | "rL" | "lU" | "lL";
export const LOBE_LABEL_POS: Record<Lobe, Pt> = { rU: [110, 140], rM: [105, 250], rL: [118, 368], lU: [292, 190], lL: [300, 350] };
export const LobeLungs: React.FC<{ width?: number; lit?: Partial<Record<Lobe, number>> }> = ({ width = 600, lit = {} }) => {
  const f = (l: Lobe) => ((lit[l] ?? 0) > 0.5 ? (l[0] === "r" ? UPPER : "#FFC9A3") : "#FFF7F0");
  const R = "M184 70 Q120 40 70 100 Q30 180 34 330 Q36 420 110 426 Q170 430 184 380 Z";
  const L = "M216 90 Q280 50 330 110 Q370 190 366 330 Q364 420 290 426 Q230 430 216 380 Z";
  return (
    <svg viewBox="0 0 400 440" {...box(width, 400, 440)}>
      <defs>
        <clipPath id="lungR">
          <path d={R} />
        </clipPath>
        <clipPath id="lungL">
          <path d={L} />
        </clipPath>
      </defs>
      <path d="M200 0 V60 M200 60 L176 86 M200 60 L224 86" stroke={INK} strokeWidth={12} strokeLinecap="round" fill="none" />
      <g clipPath="url(#lungR)">
        <path d="M0 0 H200 V185 L0 200 Z" fill={f("rU")} />
        <path d="M0 200 L200 185 V270 L0 340 Z" fill={f("rM")} />
        <path d="M0 340 L200 270 V440 H0 Z" fill={f("rL")} />
        <path d="M0 200 L200 185 M0 340 L200 270" stroke={INK} strokeWidth={5} />
      </g>
      <g clipPath="url(#lungL)">
        <path d="M200 0 H400 V300 L200 230 Z" fill={f("lU")} />
        <path d="M200 230 L400 300 V440 H200 Z" fill={f("lL")} />
        <path d="M200 230 L400 300" stroke={INK} strokeWidth={5} />
      </g>
      <path d={R} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={L} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    </svg>
  );
};

/**
 * Trachea and main bronchi: body-right bronchus (screen-left) short, wide, steep; left long, thin, angled.
 * `food` 0..1 drops a food particle into the right bronchus, `warn` 0..1 shows the warning sign.
 */
export const Bronchi: React.FC<{ size?: number; food?: number; warn?: number; hl?: number }> = ({ size = 460, food = 0, warn = 0, hl = 0 }) => {
  const fy = 20 + 270 * clamp01(food);
  const fx = 200 - (fy > 200 ? (fy - 200) * 0.38 : 0);
  return (
    <svg viewBox="0 0 400 380" {...box(size, 400, 380)}>
      <circle cx={200} cy={190} r={186} fill={LIGHT} />
      <path d="M200 10 V200" stroke={INK} strokeWidth={62} strokeLinecap="round" />
      <path d="M200 10 V200" stroke="#FFF7F0" strokeWidth={48} strokeLinecap="round" />
      {/* left (screen-right): long, thin, angled */}
      <path d="M204 200 L350 300" stroke={INK} strokeWidth={42} strokeLinecap="round" />
      <path d="M204 200 L350 300" stroke="#FFF7F0" strokeWidth={28} strokeLinecap="round" />
      {/* right (screen-left): short, wide, steep */}
      <path d="M196 200 L150 300" stroke={INK} strokeWidth={62} strokeLinecap="round" />
      <path d="M196 200 L150 300" stroke={hl > 0.5 ? UPPER : "#FFF7F0"} strokeWidth={48} strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M182 ${30 + i * 34} H218`} stroke="#E8D7CA" strokeWidth={5} strokeLinecap="round" />
      ))}
      {food > 0.01 && <circle cx={fx} cy={fy} r={15} fill="#A0522D" stroke={INK} strokeWidth={4} />}
      {warn > 0.01 && (
        <g transform={`translate(60 250) scale(${0.6 + 0.4 * clamp01(warn)})`} opacity={clamp01(warn * 1.5)}>
          <path d="M0 -44 L40 26 H-40 Z" fill={BRAND.red} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M0 -20 V2" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
          <circle cx={0} cy={14} r={5} fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
};

/**
 * Chest (front view) with the diaphragm. `inh` 0 = exhaled (dome up, chest narrow), 1 = inhaled (dome down, chest wide).
 * Labels 胸腔 / 腹腔 are added by the scene.
 */
export const BreathChest: React.FC<{ size?: number; inh?: number; dia?: string }> = ({ size = 380, inh = 0, dia = O }) => {
  const t = clamp01(inh);
  const w = 120 + 22 * t; // half width of rib cage
  const domeY = 250 + 34 * t;
  const peak = domeY - 64 + 50 * t;
  return (
    <svg viewBox="0 0 400 400" {...box(size, 400, 400)}>
      <circle cx={200} cy={200} r={196} fill={LIGHT} />
      <path d="M200 30 V110" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      {/* lungs */}
      <path d={`M190 110 Q${200 - w + 30} 90 ${200 - w + 14} 170 Q${200 - w + 6} ${domeY - 10} ${200 - w + 20} ${domeY - 6} Q160 ${peak + 6} 190 ${peak + 4} Z`} fill="#FFE3C7" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M210 110 Q${200 + w - 30} 90 ${200 + w - 14} 170 Q${200 + w - 6} ${domeY - 10} ${200 + w - 20} ${domeY - 6} Q240 ${peak + 6} 210 ${peak + 4} Z`} fill="#FFE3C7" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* ribs */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={`M196 ${120 + i * 34} Q${200 - w - 10} ${110 + i * 34} ${200 - w} ${150 + i * 34}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.5} />
          <path d={`M204 ${120 + i * 34} Q${200 + w + 10} ${110 + i * 34} ${200 + w} ${150 + i * 34}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.5} />
        </g>
      ))}
      {/* diaphragm */}
      <path d={`M${200 - w - 14} ${domeY + 20} Q${200 - w / 2} ${peak - 10} 200 ${peak + 8} Q${200 + w / 2} ${peak - 10} ${200 + w + 14} ${domeY + 20}`} fill="none" stroke={dia} strokeWidth={14} strokeLinecap="round" />
      {/* side arrows */}
      {t > 0.5 ? (
        <>
          <Arrow d={`M${200 - w - 26} 170 H${200 - w - 66}`} head={[200 - w - 66, 170, 180]} color={OD} w={6} />
          <Arrow d={`M${200 + w + 26} 170 H${200 + w + 66}`} head={[200 + w + 66, 170, 0]} color={OD} w={6} />
          <Arrow d="M200 336 V370" head={[200, 370, 90]} color={OD} w={6} />
        </>
      ) : (
        <>
          <Arrow d={`M${200 - w - 66} 170 H${200 - w - 26}`} head={[200 - w - 26, 170, 0]} color={GREY} w={6} />
          <Arrow d={`M${200 + w + 66} 170 H${200 + w + 26}`} head={[200 + w + 26, 170, 180]} color={GREY} w={6} />
          <Arrow d="M200 372 V338" head={[200, 338, -90]} color={GREY} w={6} />
        </>
      )}
    </svg>
  );
};

/** Ciliated surface pushing mucus (with dust dots) upward. `phase` animates the cilia beat. */
export const Cilia: React.FC<{ size?: number; phase?: number; move?: number }> = ({ size = 420, phase = 0, move = 0 }) => (
  <svg viewBox="0 0 400 300" {...box(size, 400, 300)}>
    <rect x={0} y={0} width={400} height={300} rx={40} fill={LIGHT} />
    {/* wall (cells) */}
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={20 + i * 74} y={210} width={70} height={66} rx={12} fill="#FFE3C7" stroke={INK} strokeWidth={4} />
    ))}
    {/* cilia */}
    {Array.from({ length: 18 }).map((_, i) => {
      const x = 30 + i * 20;
      const bend = 14 * Math.sin(phase + i * 0.5);
      return <path key={i} d={`M${x} 210 Q${x + bend / 2} 186 ${x + bend} 164`} fill="none" stroke={OD} strokeWidth={5} strokeLinecap="round" />;
    })}
    {/* mucus layer */}
    <path d="M20 160 Q200 120 380 150 L380 116 Q200 90 20 128 Z" fill="#FFD8A8" stroke={INK} strokeWidth={4} opacity={0.95} />
    {[60, 150, 240, 320].map((x, i) => {
      const xx = ((x + move * 240) % 380) + 10;
      return <circle key={i} cx={xx} cy={136 - (xx - 20) * 0.06} r={8} fill={GREY} stroke={INK} strokeWidth={3} />;
    })}
    <Arrow d="M120 66 H300" head={[300, 66, 0]} color={O} w={9} />
    <text x={210} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={OD}>
      → tenggorokan
    </text>
  </svg>
);

/** Lungs with the residual air hatched (残気量). `amt` 0..1 grows the hatched part. */
export const ResidualLungs: React.FC<{ size?: number; amt?: number }> = ({ size = 360, amt = 0.4 }) => {
  const h = 60 + 120 * clamp01(amt);
  const R = "M190 50 Q120 20 70 80 Q34 160 40 280 Q44 330 110 332 Q170 334 190 300 Z";
  const L = "M210 50 Q280 20 330 80 Q366 160 360 280 Q356 330 290 332 Q230 334 210 300 Z";
  return (
    <svg viewBox="0 0 400 350" {...box(size, 400, 350)}>
      <defs>
        <clipPath id="resid">
          <path d={R} />
          <path d={L} />
        </clipPath>
        <pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={14} height={14} fill="#FFD8BF" />
          <path d="M0 0 V14" stroke={O} strokeWidth={6} />
        </pattern>
      </defs>
      <path d={R} fill="#FFF7F0" />
      <path d={L} fill="#FFF7F0" />
      <g clipPath="url(#resid)">
        <rect x={0} y={334 - h} width={400} height={h} fill="url(#hatch)" />
      </g>
      <path d={R} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={L} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M200 0 V40" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
};
