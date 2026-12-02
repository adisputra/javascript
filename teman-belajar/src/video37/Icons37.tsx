import React from "react";
import { BRAND, FONT } from "../theme";

// Flat illustrations for video 37 (ジョハリの窓・アサーティブ・対人距離). No photos of people or facilities.
// Orange palette only (no pink anywhere, also no pink cheeks). Red only for the 攻撃型 ✕,
// green only for "correct", grey for 受身型.
// The elder / caregiver busts are shared with video 36.
export { Carer, Elder } from "../video36/Icons36";

const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const SKIN = "#FFE1C9";
const HAIR_DARK = "#4A3A32";
const LIGHT = "#FFF0E6";
const GREY = "#ADB5BD";
const sw = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const box = (size: number, w: number, h: number) => ({ width: size, height: (size * h) / w, style: { overflow: "visible" as const, flexShrink: 0 } });

/** Window with four panes (Johari). `lit` = which panes are tinted (0 TL, 1 TR, 2 BL, 3 BR). */
export const WindowArt: React.FC<{ size?: number; lit?: number[] }> = ({ size = 260, lit = [0, 1, 2, 3] }) => {
  const fills = [O, "#F59F5A", "#FFC078", "#FFE3C7"];
  const cells: [number, number][] = [
    [30, 30],
    [104, 30],
    [30, 104],
    [104, 104],
  ];
  return (
    <svg viewBox="0 0 200 200" {...box(size, 200, 200)}>
      <rect x={20} y={20} width={160} height={160} rx={18} fill="#FFFFFF" {...sw} strokeWidth={8} />
      {cells.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={66} height={66} rx={8} fill={lit.includes(i) ? fills[i] : LIGHT} stroke={INK} strokeWidth={5} />
      ))}
      <path d="M10 186 H190" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

export type StyleKind = "aggressive" | "assertive" | "passive";

/** Speaker bust for the three communication styles, with a small speech bubble. */
export const StylePerson: React.FC<{ kind: StyleKind; size?: number }> = ({ kind, size = 180 }) => {
  const shirt = kind === "aggressive" ? OD : kind === "assertive" ? O : "#CED4DA";
  return (
    <svg viewBox="0 0 220 200" {...box(size, 220, 200)}>
      <circle cx={92} cy={108} r={88} fill={kind === "passive" ? "#F1F3F5" : LIGHT} stroke={INK} strokeWidth={6} />
      <path d="M26 196 Q26 142 92 142 Q158 142 158 196 Z" fill={shirt} {...sw} />
      <g transform={kind === "passive" ? "translate(0 8) rotate(8 92 100)" : undefined}>
        <circle cx={92} cy={96} r={44} fill={SKIN} {...sw} />
        <path d="M48 96 Q44 48 92 48 Q140 48 136 96 Q126 70 104 66 Q78 80 56 74 Q50 84 48 96 Z" fill={HAIR_DARK} {...sw} strokeWidth={5} />
        {kind === "aggressive" && (
          <>
            <path d="M64 86 L84 94 M120 86 L100 94" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <circle cx={76} cy={102} r={4.5} fill={INK} />
            <circle cx={108} cy={102} r={4.5} fill={INK} />
            <path d="M76 124 Q92 112 108 124 Z" fill="#FFFFFF" {...sw} strokeWidth={5} />
          </>
        )}
        {kind === "assertive" && (
          <>
            <circle cx={76} cy={100} r={4.5} fill={INK} />
            <circle cx={108} cy={100} r={4.5} fill={INK} />
            <path d="M78 116 Q92 128 106 116" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </>
        )}
        {kind === "passive" && (
          <>
            <path d="M68 104 q8 5 16 0 M100 104 q8 5 16 0" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <path d="M84 122 H100" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <path d="M134 74 q10 16 0 22 q-10 -6 0 -22 Z" fill="#74C0FC" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </>
        )}
      </g>
      {/* speech bubble */}
      {kind === "aggressive" && (
        <g transform="translate(150 6)">
          <path d="M6 30 L18 22 L14 6 L30 16 L40 2 L46 18 L62 10 L58 28 L70 36 L56 44 L60 60 L44 52 L36 66 L30 50 L14 56 L18 42 Z" fill={BRAND.red} {...sw} strokeWidth={4} />
          <text x={38} y={44} textAnchor="middle" fontSize={30} fontWeight={900} fill="#FFFFFF" fontFamily={FONT}>
            !
          </text>
        </g>
      )}
      {kind === "assertive" && (
        <g transform="translate(146 8)">
          <path d="M8 4 h52 a12 12 0 0 1 12 12 v28 a12 12 0 0 1 -12 12 h-30 l-14 12 v-12 h-8 a12 12 0 0 1 -12 -12 v-28 a12 12 0 0 1 12 -12 Z" fill="#FFFFFF" stroke={O} strokeWidth={5} strokeLinejoin="round" />
          <rect x={12} y={18} width={44} height={7} rx={3.5} fill={O} />
          <rect x={12} y={32} width={32} height={7} rx={3.5} fill={O} />
        </g>
      )}
      {kind === "passive" && (
        <g transform="translate(150 22)">
          <path d="M8 4 h36 a10 10 0 0 1 10 10 v18 a10 10 0 0 1 -10 10 h-22 l-10 10 v-10 h-4 a10 10 0 0 1 -10 -10 v-18 a10 10 0 0 1 10 -10 Z" fill="#FFFFFF" stroke={GREY} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={16} cy={23} r={3.5} fill={GREY} />
          <circle cx={27} cy={23} r={3.5} fill={GREY} />
          <circle cx={38} cy={23} r={3.5} fill={GREY} />
        </g>
      )}
    </svg>
  );
};

/** Drawn ✕ in a grey circle (受身型: wrong, but not "danger"). */
export const GreyCross: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
    <circle cx={50} cy={50} r={46} fill="#868E96" />
    <path d="M33 33 L67 67 M67 33 L33 67" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
  </svg>
);

/** Icons for the four keys of アサーティブ. */
export type KeyKind = "heart" | "arrow" | "equal" | "hand";
export const KeyIcon: React.FC<{ kind: KeyKind; size?: number }> = ({ kind, size = 110 }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <circle cx={60} cy={60} r={56} fill={LIGHT} />
    {kind === "heart" && (
      <path d="M60 94 C60 94 22 72 22 46 C22 32 32 24 43 24 C52 24 58 30 60 36 C62 30 68 24 77 24 C88 24 98 32 98 46 C98 72 60 94 60 94 Z" fill={O} {...sw} strokeWidth={5} />
    )}
    {kind === "arrow" && <path d="M20 60 H92 M70 36 L96 60 L70 84" fill="none" stroke={O} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />}
    {kind === "equal" && (
      <>
        <rect x={24} y={38} width={72} height={14} rx={7} fill={O} />
        <rect x={24} y={68} width={72} height={14} rx={7} fill={O} />
      </>
    )}
    {kind === "hand" && (
      <>
        <path d="M34 98 V58 Q34 50 42 50 Q50 50 50 58 V38 Q50 30 58 30 Q66 30 66 38 V54 Q66 46 74 46 Q82 46 82 54 V64 Q82 58 88 58 Q94 58 94 66 V80 Q94 98 76 98 Z" fill={SKIN} {...sw} strokeWidth={5} />
        <circle cx={92} cy={30} r={14} fill={O} {...sw} strokeWidth={4} />
        <path d="M86 30 L91 35 L99 25" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
  </svg>
);

/** Calendar page (no text), one day ringed. */
export const CalendarIcon: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <rect x={12} y={20} width={96} height={88} rx={14} fill="#FFFFFF" {...sw} />
    <path d="M12 46 H108" stroke={INK} strokeWidth={6} />
    <rect x={12} y={20} width={96} height={26} rx={12} fill={O} {...sw} />
    <path d="M38 10 V30 M82 10 V30" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    {[0, 1, 2, 3].map((c) =>
      [0, 1, 2].map((r) => <rect key={`${c}-${r}`} x={24 + c * 20} y={56 + r * 16} width={12} height={9} rx={3} fill={c === 3 && r === 2 ? OD : "#DEE2E6"} />),
    )}
    <circle cx={90} cy={92} r={14} fill="none" stroke={OD} strokeWidth={5} />
  </svg>
);
