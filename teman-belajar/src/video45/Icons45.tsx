import React from "react";
import { BRAND } from "../theme";

// Diagrams for video 45 (感覚器と皮膚), all drawn here: simple flat shapes, no textbook images, no photos.
// Orange palette only; no red (no danger sign in this video), no pink, no blue/green.

const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const LIGHT = "#FFF0E6";
const SKIN = "#FFE3C7";
const BASE = "#EFE3D9";
const GREY = "#8A7E76";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export type Pt = [number, number];

// ======================================================================
// Eye: side cross-section, light enters from the LEFT. viewBox 520 × 320
// ======================================================================
export type EyePart = "iris" | "lens" | "retina" | "nerve";
export const EYE_LABEL_POS: Record<EyePart | "ciliary", Pt> = {
  iris: [118, 58],
  lens: [196, 278],
  ciliary: [222, 40],
  retina: [430, 46],
  nerve: [470, 214],
};
const EC: Pt = [290, 160]; // eyeball centre
const ER = 130;
/**
 * pupil: 0 = wide opening, 1 = narrow. thick: 0 = thin lens (far), 1 = thick (near).
 * image: 0..1 small image on the retina. signal: 0..1 dot travelling along the optic nerve.
 */
export const EyeFigure: React.FC<{
  width?: number;
  hl?: Partial<Record<EyePart, number>>;
  pupil?: number;
  thick?: number;
  rays?: number;
  image?: number;
  signal?: number;
  q?: number;
}> = ({ width = 600, hl = {}, pupil = 0, thick = 0.4, rays = 0, image = 0, signal = 0, q = 0 }) => {
  const on = (p: EyePart) => (hl[p] ?? 0) > 0.5;
  const gap = 46 - 26 * clamp01(pupil); // half-height of the pupil opening
  const lx = 206; // lens centre x
  const lrx = 13 + 15 * clamp01(thick);
  const rayW = 14 - 8 * clamp01(pupil);
  const retinaX = EC[0] + ER - 8;
  const ang = (a: number): Pt => [EC[0] + (ER - 8) * Math.cos((a * Math.PI) / 180), EC[1] + (ER - 8) * Math.sin((a * Math.PI) / 180)];
  const r1 = ang(-62);
  const r2 = ang(62);
  const sigX = retinaX + 10 + 96 * clamp01(signal);
  return (
    <svg viewBox="0 0 520 320" width={width} height={(width * 320) / 520} style={{ overflow: "visible" }}>
      {/* eyeball */}
      <circle cx={EC[0]} cy={EC[1]} r={ER} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
      {/* cornea bulge */}
      <path d="M176 92 Q130 160 176 228" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
      {/* optic nerve */}
      <path d={`M${EC[0] + ER - 4} 146 H${EC[0] + ER + 94} V174 H${EC[0] + ER - 4}`} fill={on("nerve") ? O : BASE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {signal > 0 && signal < 1 && <circle cx={sigX} cy={160} r={9} fill="#FFFFFF" stroke={OD} strokeWidth={4} />}
      {/* retina: arc on the back wall */}
      <path d={`M${r1[0]} ${r1[1]} A${ER - 8} ${ER - 8} 0 0 1 ${r2[0]} ${r2[1]}`} fill="none" stroke={on("retina") ? O : "#E6C9B2"} strokeWidth={on("retina") ? 14 : 10} strokeLinecap="round" />
      {/* light rays */}
      {rays > 0 && (
        <g opacity={clamp01(rays)}>
          {[-1, 1].map((s) => (
            <path key={s} d={`M20 ${160 + s * 64} L150 ${160 + s * Math.min(gap - 4, 40)} L${lx} ${160 + s * Math.min(gap - 8, 34)} L${retinaX - 6} 160`} fill="none" stroke="#FFC078" strokeWidth={rayW} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
          ))}
        </g>
      )}
      {/* iris: two bars in front of the lens, opening = pupil */}
      {[-1, 1].map((s) => (
        <rect key={s} x={166} y={s < 0 ? 160 - gap - 50 : 160 + gap} width={14} height={50} rx={6} fill={on("iris") ? O : "#C9B6A8"} stroke={INK} strokeWidth={4} />
      ))}
      {/* ciliary body above & below the lens + fibres */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${lx} ${160 + s * 46} L${lx} ${160 + s * 78}`} stroke={INK} strokeWidth={3} strokeDasharray="5 5" />
          <ellipse cx={lx} cy={160 + s * 92} rx={16} ry={16} fill={on("lens") ? OD : "#C9B6A8"} stroke={INK} strokeWidth={4} />
        </g>
      ))}
      {/* lens */}
      <ellipse cx={lx} cy={160} rx={lrx} ry={48} fill={on("lens") ? O : "#F6E3D3"} stroke={INK} strokeWidth={5} />
      {/* image on the retina (small, upside-down tree) */}
      {image > 0 && (
        <g transform={`translate(${retinaX - 16} 160)`} opacity={clamp01(image)}>
          <path d="M0 -18 V4" stroke={INK} strokeWidth={4} />
          <path d="M-12 4 L0 22 L12 4 Z" fill={OD} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </g>
      )}
      {q > 0 && (
        <g opacity={clamp01(q)} transform={`translate(${lx} 160)`}>
          <circle r={30} fill="#FFFFFF" stroke={OD} strokeWidth={5} />
          <text x={0} y={13} textAnchor="middle" fontSize={40} fontWeight={900} fill={OD} fontFamily="sans-serif">
            ?
          </text>
        </g>
      )}
    </svg>
  );
};

// ======================================================================
// Ear: front cross-section, sound comes from the LEFT. viewBox 660 × 380
// Zones: outer 0–260 (cream), middle 260–410 (light orange), inner 410–660 (orange)
// ======================================================================
export const EAR_ZONE_X = { outer: [0, 260], middle: [260, 410], inner: [410, 660] } as const;
export type EarPart = "canal" | "drum" | "bone1" | "bone2" | "bone3" | "cochlea" | "canals";
export const EAR_LABEL_POS: Record<EarPart, Pt> = {
  canal: [170, 248],
  drum: [262, 96],
  bone1: [300, 288],
  bone2: [340, 120],
  bone3: [384, 288],
  cochlea: [560, 344],
  canals: [530, 40],
};
export const EarFigure: React.FC<{
  width?: number;
  hl?: Partial<Record<EarPart, number>>;
  zones?: [number, number, number];
  wave?: number;
  drumShake?: number;
  signal?: number;
  alert?: number;
  frame?: number;
}> = ({ width = 640, hl = {}, zones = [1, 1, 1], wave = -1, drumShake = 0, signal = 0, alert = 0, frame = 0 }) => {
  const on = (p: EarPart) => (hl[p] ?? 0) > 0.5;
  const dx = drumShake * 4 * Math.sin(frame * 1.3);
  const zoneFill = ["#FFF3E6", "#FFE0C2", "#FFC999"];
  const bone = (p: EarPart) => (on(p) ? O : "#F3E7DC");
  return (
    <svg viewBox="0 0 660 380" width={width} height={(width * 380) / 660} style={{ overflow: "visible" }}>
      {/* zones */}
      {(["outer", "middle", "inner"] as const).map((z, i) => (
        <rect key={z} x={EAR_ZONE_X[z][0]} y={20} width={EAR_ZONE_X[z][1] - EAR_ZONE_X[z][0]} height={340} rx={i === 1 ? 0 : 24} fill={zoneFill[i]} opacity={0.25 + 0.75 * clamp01(zones[i])} />
      ))}
      <path d="M260 20 V360 M410 20 V360" stroke="#E6C9B2" strokeWidth={4} strokeDasharray="10 8" />
      {/* pinna */}
      <path d="M96 64 Q30 70 34 170 Q38 250 70 300 Q90 330 112 318 Q122 300 104 276 Q82 240 90 214" fill={SKIN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* ear canal */}
      <path d="M88 166 H256 M88 214 H256" stroke={INK} strokeWidth={6} />
      <rect x={90} y={170} width={164} height={40} fill={on("canal") ? "#FFD3AE" : "#FFFFFF"} />
      {/* sound wave in the canal */}
      {wave >= 0 && wave <= 1 && (
        <g transform={`translate(${60 + 180 * wave} 190)`}>
          {[0, 16, 32].map((o) => (
            <path key={o} d={`M${o} -16 Q${o + 10} 0 ${o} 16`} fill="none" stroke={OD} strokeWidth={5} strokeLinecap="round" />
          ))}
        </g>
      )}
      {/* eardrum */}
      <path d={`M${258 + dx} 140 Q${266 + dx} 190 ${258 + dx} 240`} fill="none" stroke={on("drum") ? O : INK} strokeWidth={on("drum") ? 10 : 6} strokeLinecap="round" />
      {/* ossicles: hammer, anvil, stirrup */}
      <path d="M266 180 L300 156 Q314 150 318 164 L306 196 Q296 212 286 200 Z" fill={bone("bone1")} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M318 150 Q336 136 352 150 L348 196 Q340 206 334 196 L330 172 Z" fill={bone("bone2")} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M350 192 L370 180 L404 172 V212 L370 204 Z M370 186 L398 182 V202 L370 198 Z" fill={bone("bone3")} fillRule="evenodd" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* semicircular canals: three half loops */}
      <g fill="none" strokeLinecap="round" stroke={on("canals") ? O : "#B9A595"} strokeWidth={on("canals") ? 14 : 11}>
        <path d="M440 170 Q430 80 492 76 Q548 80 540 150" />
        <path d="M470 168 Q500 104 556 120 Q600 140 566 182" />
        <path d="M452 152 Q470 116 506 140 Q520 160 498 176" />
      </g>
      {/* vestibule + cochlea */}
      <ellipse cx={478} cy={190} rx={46} ry={30} fill={on("cochlea") || on("canals") ? "#FFE0C2" : "#F3E7DC"} stroke={INK} strokeWidth={5} />
      <g transform="translate(560 262)">
        <circle r={58} fill={on("cochlea") ? O : "#F3E7DC"} stroke={INK} strokeWidth={5} />
        <path d="M0 0 m-6 0 a6 6 0 1 1 12 0 a14 14 0 1 1 -28 0 a24 24 0 1 1 48 0 a36 36 0 1 1 -72 0" fill="none" stroke={on("cochlea") ? "#FFFFFF" : INK} strokeWidth={5} strokeLinecap="round" />
      </g>
      <path d="M510 210 Q526 226 530 232" stroke={INK} strokeWidth={5} fill="none" />
      {/* nerve from the cochlea */}
      <path d="M612 238 L660 214" stroke={on("cochlea") ? OD : "#B9A595"} strokeWidth={10} strokeLinecap="round" />
      {signal > 0 && signal < 1 && <circle cx={612 + 48 * signal} cy={238 - 24 * signal} r={8} fill="#FFFFFF" stroke={OD} strokeWidth={4} />}
      {alert > 0 && (
        <g opacity={clamp01(alert)} transform="translate(620 70)">
          <circle r={30} fill={OD} stroke="#FFFFFF" strokeWidth={5} />
          <path d="M0 -16 V4" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
          <circle cx={0} cy={16} r={5} fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
};

// ======================================================================
// Skin block: 3 layers. viewBox 560 × 340
// ======================================================================
export type SkinLayer = "epi" | "derm" | "sub";
export const SKIN_LAYER_Y: Record<SkinLayer, number> = { epi: 70, derm: 140, sub: 262 };
export const SkinBlock: React.FC<{ width?: number; hl?: Partial<Record<SkinLayer, number>>; old?: boolean }> = ({ width = 520, hl = {}, old = false }) => {
  const on = (p: SkinLayer) => (hl[p] ?? 0) > 0.5;
  const k = old ? 0.6 : 1; // old skin: thinner epidermis & dermis
  const y0 = 50;
  const y1 = y0 + 40 * k;
  const y2 = y1 + 110 * k;
  const y3 = 320;
  const X0 = 40;
  const X1 = 440;
  const D = 70; // depth offset for the top face
  const face = (ya: number, yb: number, fill: string) => <rect x={X0} y={ya} width={X1 - X0} height={yb - ya} fill={fill} stroke={INK} strokeWidth={5} />;
  return (
    <svg viewBox="0 0 560 340" width={width} height={(width * 340) / 560} style={{ overflow: "visible" }}>
      {/* top face */}
      <path d={`M${X0} ${y0} L${X0 + D} ${y0 - 40} H${X1 + D} L${X1} ${y0} Z`} fill={old ? "#F7DCC4" : "#FCD9BA"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* side face */}
      <path d={`M${X1} ${y0} L${X1 + D} ${y0 - 40} V${y3 - 40} L${X1} ${y3} Z`} fill="#EBC9A8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {face(y0, y1, on("epi") ? O : old ? "#F3CBA9" : "#F6BE94")}
      {face(y1, y2, on("derm") ? O : "#F7D3B6")}
      {face(y2, y3, on("sub") ? O : "#FBE7B5")}
      {/* fat cells */}
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={X0 + 50 + i * 76} cy={(y2 + y3) / 2 + (i % 2 ? 14 : -10)} r={20} fill="none" stroke={on("sub") ? "#FFFFFF" : "#E2C58A"} strokeWidth={4} />
      ))}
      {/* hair & sweat duct */}
      <path d={`M${X0 + 120} ${y0 - 30} L${X0 + 126} ${y2 - 10}`} stroke={INK} strokeWidth={4} />
      <path d={`M${X0 + 290} ${y0} V${y2 + 20} q0 14 12 14 q12 0 12 -14 q0 -12 -12 -12`} fill="none" stroke={on("derm") ? "#FFFFFF" : "#C9A78C"} strokeWidth={4} />
      {old && (
        <g stroke={GREY} strokeWidth={4} fill="none" strokeLinecap="round">
          <path d={`M${X0 + 60} ${y0 - 6} l30 -14 l14 8 l26 -16`} />
          <path d={`M${X0 + 200} ${y0 - 14} l24 -10 l10 10 l30 -12`} />
          <path d={`M${X0 + 330} ${y0 - 22} l20 -8 l16 6`} />
        </g>
      )}
    </svg>
  );
};

// ======================================================================
// Small icons, viewBox 120 × 120
// ======================================================================
export type Icon45Kind =
  | "hand"
  | "thermo"
  | "bolt"
  | "shield"
  | "drop"
  | "sunD"
  | "flower"
  | "mountain"
  | "scale"
  | "sound"
  | "signal"
  | "noteHigh"
  | "noteLow"
  | "brainBack"
  | "eye"
  | "ear"
  | "skin"
  | "mouth";
export const Icon45: React.FC<{ kind: Icon45Kind; size?: number; color?: string; bg?: boolean }> = ({ kind, size = 120, color = O, bg = true }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{ flexShrink: 0, overflow: "visible" }}>
    {bg && <circle cx={60} cy={60} r={57} fill={LIGHT} />}
    {kind === "hand" && (
      <path d="M40 100 V56 Q40 48 47 48 Q54 48 54 56 V30 Q54 22 61 22 Q68 22 68 30 V54 V34 Q68 26 75 26 Q82 26 82 34 V58 V44 Q82 36 89 36 Q96 36 96 44 V80 Q96 100 74 104 H58 Q44 104 40 100 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    )}
    {kind === "thermo" && (
      <>
        <path d="M50 76 V26 Q50 14 60 14 Q70 14 70 26 V76 Q82 84 78 98 Q72 110 60 110 Q48 110 42 98 Q38 84 50 76 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M60 44 V90" stroke={color} strokeWidth={10} strokeLinecap="round" />
        <circle cx={60} cy={94} r={11} fill={color} />
      </>
    )}
    {kind === "bolt" && <path d="M68 10 L30 66 H56 L46 110 L90 48 H62 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
    {kind === "shield" && (
      <>
        <path d="M60 12 L98 26 V58 Q98 92 60 110 Q22 92 22 58 V26 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M42 60 L56 74 L80 46" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
    {kind === "drop" && <path d="M60 12 Q92 56 90 76 Q88 104 60 106 Q32 104 30 76 Q28 56 60 12 Z" fill="#FFFFFF" stroke={color} strokeWidth={7} strokeLinejoin="round" />}
    {kind === "sunD" && (
      <>
        <g stroke={color} strokeWidth={6} strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M60 10 V22" transform={`rotate(${a} 60 60)`} />
          ))}
        </g>
        <circle cx={60} cy={60} r={30} fill={color} stroke={INK} strokeWidth={5} />
        <text x={60} y={74} textAnchor="middle" fontSize={40} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
          D
        </text>
      </>
    )}
    {kind === "flower" && (
      <>
        <path d="M60 64 V108" stroke={INK} strokeWidth={5} />
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx={60} cy={30} rx={13} ry={18} fill={color} stroke={INK} strokeWidth={4} transform={`rotate(${a} 60 48)`} />
        ))}
        <circle cx={60} cy={48} r={11} fill="#FFD43B" stroke={INK} strokeWidth={4} />
      </>
    )}
    {kind === "mountain" && (
      <>
        <path d="M8 98 L46 34 L66 66 L80 46 L112 98 Z" fill="#D8C3B2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M38 48 L46 34 L54 48 L46 52 Z" fill="#FFFFFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      </>
    )}
    {kind === "scale" && (
      <>
        <path d="M60 18 V96 M36 104 H84 M22 34 H98" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <circle cx={60} cy={18} r={6} fill={INK} />
        <path d="M22 34 L8 66 H36 Z M98 34 L84 66 H112 Z" fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M6 66 Q22 82 38 66 Z M82 66 Q98 82 114 66 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </>
    )}
    {kind === "sound" && (
      <>
        <path d="M18 48 H38 L62 26 V94 L38 72 H18 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M76 44 Q86 60 76 76 M88 32 Q106 60 88 88" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </>
    )}
    {kind === "signal" && <path d="M10 64 H34 L44 34 L58 92 L72 22 L84 64 H110" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
    {kind === "noteHigh" && (
      <>
        <path d="M48 84 V22 L92 12 V72" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={38} cy={86} rx={13} ry={10} fill={color} stroke={INK} strokeWidth={4} />
        <ellipse cx={82} cy={74} rx={13} ry={10} fill={color} stroke={INK} strokeWidth={4} />
      </>
    )}
    {kind === "noteLow" && (
      <>
        <path d="M62 96 V30 Q78 36 86 52" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={50} cy={98} rx={15} ry={11} fill={color} stroke={INK} strokeWidth={4} />
      </>
    )}
    {kind === "brainBack" && (
      <>
        <path d="M16 70 Q8 34 42 22 Q70 12 94 30 Q114 48 104 76 Q96 92 70 90 Q44 96 26 88 Q18 82 16 70 Z" fill="#FFE6CF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M86 26 Q114 48 104 76 Q98 90 80 90 Q88 60 86 26 Z" fill={color} />
        <path d="M16 70 Q8 34 42 22 Q70 12 94 30 Q114 48 104 76 Q96 92 70 90 Q44 96 26 88 Q18 82 16 70 Z" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M58 92 V108" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      </>
    )}
    {kind === "eye" && (
      <>
        <path d="M12 60 Q60 14 108 60 Q60 106 12 60 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={60} cy={60} r={20} fill={color} stroke={INK} strokeWidth={4} />
        <circle cx={60} cy={60} r={8} fill={INK} />
      </>
    )}
    {kind === "ear" && (
      <>
        <path d="M44 84 Q30 30 64 22 Q96 18 96 50 Q96 70 78 76 Q68 80 70 92 Q72 106 56 104 Q46 102 44 84 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M60 50 Q66 38 78 46 Q84 56 74 62" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      </>
    )}
    {kind === "skin" && (
      <>
        <rect x={16} y={30} width={88} height={18} fill="#F6BE94" stroke={INK} strokeWidth={4} />
        <rect x={16} y={48} width={88} height={26} fill="#F7D3B6" stroke={INK} strokeWidth={4} />
        <rect x={16} y={74} width={88} height={22} fill="#FBE7B5" stroke={INK} strokeWidth={4} />
      </>
    )}
    {kind === "mouth" && (
      <>
        <circle cx={60} cy={60} r={40} fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M42 70 Q60 84 78 70" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <circle cx={46} cy={50} r={5} fill={INK} />
        <circle cx={74} cy={50} r={5} fill={INK} />
      </>
    )}
  </svg>
);
