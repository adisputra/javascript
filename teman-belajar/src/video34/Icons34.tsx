import React from "react";
import { BRAND, FONT } from "../theme";

// Flat illustrations for video 34 (no people photos, no facilities).
const INK = BRAND.ink;
const sw = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const box = (size: number, w: number, h: number) => ({ width: size, height: (size * h) / w, style: { overflow: "visible" as const, flexShrink: 0 } });

/** Phone playing a funny video (laughing face). `laugh` = small bounce angle, `glow` 0..1 halo. */
export const FunnyPhone: React.FC<{ size?: number; laugh?: number; glow?: number }> = ({ size = 200, laugh = 0, glow = 0 }) => (
  <svg viewBox="0 0 200 330" {...box(size, 200, 330)}>
    {glow > 0 && <circle cx={100} cy={165} r={150} fill={`rgba(232,89,12,${0.22 * glow})`} />}
    <rect x={22} y={8} width={156} height={314} rx={30} fill={INK} />
    <rect x={36} y={42} width={128} height={240} rx={12} fill="#FFF0E0" />
    <rect x={80} y={22} width={40} height={8} rx={4} fill="#5C4A40" />
    <g transform={`rotate(${laugh} 100 150) translate(0 ${-Math.abs(laugh) * 0.6})`}>
      <circle cx={100} cy={148} r={50} fill="#FFD43B" stroke={INK} strokeWidth={6} />
      <path d="M72 138 q10 -14 20 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M108 138 q10 -14 20 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M74 158 Q100 200 126 158 Z" fill={INK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M86 176 Q100 186 114 176 Q100 196 86 176 Z" fill={BRAND.orange} />
    </g>
    <rect x={50} y={250} width={100} height={8} rx={4} fill="#E9DED6" />
    <rect x={50} y={250} width={62} height={8} rx={4} fill={BRAND.orange} />
    <path d="M50 214 l0 -22 l18 11 z" fill={BRAND.orange} />
  </svg>
);

/** Pile of paperwork with sweat drops (beban kerja). */
export const WorkPile: React.FC<{ size?: number }> = ({ size = 180 }) => (
  <svg viewBox="0 0 240 220" {...box(size, 240, 220)}>
    {[0, 1, 2, 3, 4].map((i) => (
      <rect
        key={i}
        x={40 + (i % 2 ? 8 : -4)}
        y={176 - i * 30}
        width={150}
        height={30}
        rx={6}
        fill={i % 2 ? "#FFFFFF" : "#FFE8CC"}
        {...sw}
        strokeWidth={6}
        transform={`rotate(${i % 2 ? 3 : -3} 115 ${190 - i * 30})`}
      />
    ))}
    <path d="M206 40 q-12 20 0 26 q12 -6 0 -26 Z" fill="#74C0FC" stroke={INK} strokeWidth={4} />
    <path d="M222 80 q-9 15 0 20 q9 -5 0 -20 Z" fill="#74C0FC" stroke={INK} strokeWidth={4} />
  </svg>
);

/** Night sky with moon + small clock (shift malam). */
export const NightShift: React.FC<{ size?: number }> = ({ size = 180 }) => (
  <svg viewBox="0 0 220 220" {...box(size, 220, 220)}>
    <rect x={10} y={10} width={200} height={200} rx={40} fill="#2F3A68" stroke={INK} strokeWidth={6} />
    <circle cx={96} cy={96} r={56} fill="#FFD43B" />
    <circle cx={124} cy={76} r={52} fill="#2F3A68" />
    {[
      [160, 50],
      [176, 104],
      [52, 170],
    ].map(([x, y], i) => (
      <path key={i} d={`M${x} ${y - 10} L${x + 3} ${y - 3} L${x + 10} ${y} L${x + 3} ${y + 3} L${x} ${y + 10} L${x - 3} ${y + 3} L${x - 10} ${y} L${x - 3} ${y - 3} Z`} fill="#FFF3BF" />
    ))}
    <circle cx={156} cy={160} r={34} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
    <path d="M156 160 L156 138 M156 160 L140 170" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

/** Two speech bubbles with a spark between them (hubungan dengan rekan kerja). */
export const Friction: React.FC<{ size?: number }> = ({ size = 180 }) => (
  <svg viewBox="0 0 240 200" {...box(size, 240, 200)}>
    <path d="M14 26 h104 a18 18 0 0 1 18 18 v44 a18 18 0 0 1 -18 18 h-60 l-22 20 v-20 h-22 a18 18 0 0 1 -18 -18 v-44 a18 18 0 0 1 18 -18 Z" fill="#FFFFFF" {...sw} strokeWidth={6} />
    <path d="M226 96 h-104 a18 18 0 0 0 -18 18 v44 a18 18 0 0 0 18 18 h60 l22 20 v-20 h22 a18 18 0 0 0 18 -18 v-44 a18 18 0 0 0 -18 -18 Z" fill="#FFE8CC" {...sw} strokeWidth={6} />
    <path d="M38 66 l12 -12 l12 12 l12 -12 l12 12 l12 -12" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M128 138 l12 -12 l12 12 l12 -12 l12 12 l12 -12" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M142 30 L120 70 L136 70 L118 106 L160 58 L142 58 L158 30 Z" fill={BRAND.orange} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

/** Small reaction icons. */
export const ReactionIcon: React.FC<{ kind: "sleep" | "head" | "anger" | "low"; size?: number }> = ({ kind, size = 130 }) => (
  <svg viewBox="0 0 160 160" {...box(size, 160, 160)}>
    <circle cx={80} cy={80} r={74} fill="#FFF0E6" />
    {kind === "sleep" && (
      <>
        <rect x={22} y={100} width={116} height={36} rx={18} fill="#FFFFFF" {...sw} strokeWidth={6} />
        <path d="M34 66 Q80 26 126 66 Q80 106 34 66 Z" fill="#FFFFFF" {...sw} strokeWidth={6} />
        <circle cx={80} cy={66} r={16} fill={INK} />
        <circle cx={86} cy={60} r={5} fill="#FFFFFF" />
        <path d="M120 22 h18 l-18 20 h18" fill="none" stroke={BRAND.orangeDeep} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
    {kind === "head" && (
      <>
        <circle cx={80} cy={88} r={50} fill="#FFE1C9" {...sw} strokeWidth={6} />
        <path d="M60 86 l12 6 M100 86 l-12 6" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M64 116 q16 -12 32 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M90 12 L74 46 L88 46 L76 74 L108 36 L94 36 L104 12 Z" fill="#FFD43B" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </>
    )}
    {kind === "anger" && (
      <g stroke={BRAND.orangeDeep} strokeWidth={14} strokeLinecap="round" fill="none">
        <path d="M44 66 Q66 66 66 44" />
        <path d="M116 66 Q94 66 94 44" />
        <path d="M44 94 Q66 94 66 116" />
        <path d="M116 94 Q94 94 94 116" />
      </g>
    )}
    {kind === "low" && (
      <>
        <path d="M40 92 a24 24 0 0 1 10 -46 a32 32 0 0 1 60 6 a22 22 0 0 1 8 42 Z" fill="#CED4DA" {...sw} strokeWidth={6} />
        {[56, 80, 104].map((x, i) => (
          <path key={x} d={`M${x} ${110 + (i % 2) * 8} l-6 16`} stroke="#4DABF7" strokeWidth={7} strokeLinecap="round" />
        ))}
      </>
    )}
  </svg>
);

/** Target with an arrow in the bullseye: 問題焦点型 (fix the cause). */
export const TargetIcon: React.FC<{ size?: number; hit?: number; light?: boolean }> = ({ size = 140, hit = 1, light }) => (
  <svg viewBox="0 0 160 160" {...box(size, 160, 160)}>
    <circle cx={76} cy={84} r={64} fill="#FFFFFF" stroke={light ? "#FFFFFF" : INK} strokeWidth={6} />
    <circle cx={76} cy={84} r={44} fill={BRAND.orange} />
    <circle cx={76} cy={84} r={26} fill="#FFFFFF" />
    <circle cx={76} cy={84} r={11} fill={BRAND.orangeDeep} />
    <g transform={`translate(${(1 - hit) * 50} ${(1 - hit) * -50})`} opacity={Math.min(1, hit * 2)}>
      <path d="M76 84 L142 18" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M128 14 L146 14 L146 32" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

/** Heart with a smile: 情動焦点型 (manage feelings). */
export const HeartIcon: React.FC<{ size?: number; beat?: number; light?: boolean }> = ({ size = 140, beat = 1, light }) => (
  <svg viewBox="0 0 160 160" {...box(size, 160, 160)}>
    <g transform={`translate(80 84) scale(${beat}) translate(-80 -84)`}>
      <path
        d="M80 140 C30 104 12 80 12 56 C12 32 30 18 50 18 C64 18 74 26 80 38 C86 26 96 18 110 18 C130 18 148 32 148 56 C148 80 130 104 80 140 Z"
        fill={BRAND.orangeDeep}
        stroke={light ? "#FFFFFF" : INK}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      <circle cx={60} cy={64} r={7} fill="#FFFFFF" />
      <circle cx={100} cy={64} r={7} fill="#FFFFFF" />
      <path d="M58 84 Q80 106 102 84" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
    </g>
  </svg>
);

/** Small example icons for the coping columns. */
export const ExIcon: React.FC<{ kind: "book" | "order" | "talk" | "sport" | "mirror"; size?: number }> = ({ kind, size = 84 }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <circle cx={60} cy={60} r={58} fill="#FFF0E6" />
    {kind === "book" && (
      <>
        <path d="M60 38 Q40 26 18 32 V90 Q40 84 60 96 Z" fill="#FFFFFF" {...sw} strokeWidth={5} />
        <path d="M60 38 Q80 26 102 32 V90 Q80 84 60 96 Z" fill="#FFE8CC" {...sw} strokeWidth={5} />
        <path d="M30 50 h18 M30 64 h18 M72 50 h18 M72 64 h18" stroke={BRAND.orange} strokeWidth={5} strokeLinecap="round" />
      </>
    )}
    {kind === "order" && (
      <>
        {[34, 60, 86].map((y, i) => (
          <g key={y}>
            <circle cx={30} cy={y} r={10} fill={BRAND.orange} />
            <text x={30} y={y + 6} textAnchor="middle" fontSize={16} fontWeight={900} fill="#FFFFFF" fontFamily={FONT}>
              {i + 1}
            </text>
            <rect x={46} y={y - 7} width={i === 1 ? 36 : 48} height={14} rx={7} fill={INK} />
          </g>
        ))}
        <path d="M100 34 V86 M92 76 L100 88 L108 76" fill="none" stroke={BRAND.orangeDeep} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
    {kind === "talk" && (
      <>
        <path d="M14 28 h56 a12 12 0 0 1 12 12 v22 a12 12 0 0 1 -12 12 h-34 l-14 12 v-12 h-8 a12 12 0 0 1 -12 -12 v-22 a12 12 0 0 1 12 -12 Z" fill="#FFFFFF" {...sw} strokeWidth={5} />
        <path d="M106 52 h-40 a12 12 0 0 0 -12 12 v18 a12 12 0 0 0 12 12 h22 l12 10 v-10 h6 a12 12 0 0 0 12 -12 v-18 a12 12 0 0 0 -12 -12 Z" fill="#FFE8CC" {...sw} strokeWidth={5} />
        <circle cx={34} cy={51} r={4} fill={INK} />
        <circle cx={48} cy={51} r={4} fill={INK} />
        <circle cx={62} cy={51} r={4} fill={INK} />
      </>
    )}
    {kind === "sport" && (
      <>
        <rect x={34} y={54} width={52} height={12} rx={6} fill={INK} />
        <rect x={18} y={36} width={18} height={48} rx={6} fill={BRAND.orange} stroke={INK} strokeWidth={5} />
        <rect x={84} y={36} width={18} height={48} rx={6} fill={BRAND.orange} stroke={INK} strokeWidth={5} />
        <rect x={8} y={46} width={12} height={28} rx={4} fill={BRAND.orangeDeep} stroke={INK} strokeWidth={4} />
        <rect x={100} y={46} width={12} height={28} rx={4} fill={BRAND.orangeDeep} stroke={INK} strokeWidth={4} />
      </>
    )}
    {kind === "mirror" && (
      <>
        <ellipse cx={56} cy={50} rx={32} ry={36} fill="#D0EBFF" {...sw} strokeWidth={6} />
        <path d="M44 34 Q50 28 58 30" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
        <rect x={50} y={86} width={12} height={26} rx={5} fill={BRAND.orange} stroke={INK} strokeWidth={4} />
        <path d="M96 22 a22 22 0 0 1 4 34" fill="none" stroke={BRAND.orangeDeep} strokeWidth={6} strokeLinecap="round" />
        <path d="M92 52 L100 58 L106 48" fill="none" stroke={BRAND.orangeDeep} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
  </svg>
);

/** Horizontal battery. `level` 0..1; colour goes green → orange → red (red = danger). `smoke` 0..1 shows burnt-out wisps. */
export const Battery: React.FC<{ width?: number; level: number; smoke?: number; frame?: number }> = ({ width = 420, level, smoke = 0, frame = 0 }) => {
  const l = Math.max(0, Math.min(1, level));
  const color = l > 0.55 ? BRAND.green : l > 0.28 ? "#F08C00" : BRAND.red;
  const inner = 300 * l;
  return (
    <svg viewBox="0 0 400 200" width={width} height={(width * 200) / 400} style={{ overflow: "visible" }}>
      {smoke > 0 &&
        [0, 1, 2].map((i) => {
          const t = ((frame + i * 14) % 42) / 42;
          return (
            <circle
              key={i}
              cx={140 + i * 50 + Math.sin(frame / 6 + i) * 8}
              cy={40 - t * 60}
              r={14 + t * 14}
              fill="#ADB5BD"
              opacity={smoke * (1 - t) * 0.8}
            />
          );
        })}
      <rect x={20} y={46} width={330} height={130} rx={26} fill="#FFFFFF" {...sw} strokeWidth={10} />
      <rect x={352} y={88} width={28} height={46} rx={8} fill={INK} />
      <rect x={37} y={63} width={Math.max(0.1, inner - 4)} height={96} rx={14} fill={color} />
      {[0.25, 0.5, 0.75].map((p) => (
        <line key={p} x1={35 + 300 * p} y1={66} x2={35 + 300 * p} y2={156} stroke="rgba(255,255,255,0.7)" strokeWidth={4} />
      ))}
      <text x={185} y={128} textAnchor="middle" fontSize={50} fontWeight={900} fill={INK} stroke="#FFFFFF" strokeWidth={8} paintOrder="stroke" fontFamily={FONT}>
        {Math.round(l * 100)}%
      </text>
    </svg>
  );
};

/** Support icons: consultation, supervision (big + small round mascot with a guiding arrow), stress check clipboard. */
export const SupportIcon: React.FC<{ kind: "consult" | "supervise" | "check"; size?: number }> = ({ kind, size = 150 }) => (
  <svg viewBox="0 0 160 160" {...box(size, 160, 160)}>
    <circle cx={80} cy={80} r={76} fill="#FFF0E6" />
    {kind === "consult" && (
      <>
        <path d="M20 34 h70 a14 14 0 0 1 14 14 v26 a14 14 0 0 1 -14 14 h-42 l-18 16 v-16 h-10 a14 14 0 0 1 -14 -14 v-26 a14 14 0 0 1 14 -14 Z" fill="#FFFFFF" {...sw} strokeWidth={6} />
        <path d="M142 70 h-50 a14 14 0 0 0 -14 14 v22 a14 14 0 0 0 14 14 h26 l16 14 v-14 h8 a14 14 0 0 0 14 -14 v-22 a14 14 0 0 0 -14 -14 Z" fill={BRAND.orange} {...sw} strokeWidth={6} />
        <text x={55} y={74} textAnchor="middle" fontSize={40} fontWeight={900} fill={BRAND.orangeDeep} fontFamily={FONT}>
          ?
        </text>
        <path d="M100 96 h28 M100 108 h18" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
      </>
    )}
    {kind === "supervise" && (
      <>
        <circle cx={60} cy={62} r={30} fill={BRAND.orange} {...sw} strokeWidth={6} />
        <path d="M18 132 q42 -66 84 0 Z" fill={BRAND.orange} {...sw} strokeWidth={6} />
        <circle cx={114} cy={86} r={20} fill="#FFD8A8" {...sw} strokeWidth={5} />
        <path d="M86 138 q28 -46 56 0 Z" fill="#FFD8A8" {...sw} strokeWidth={5} />
        <path d="M54 22 l4 -12 l4 12 l12 0 l-10 8 l4 12 l-10 -7 l-10 7 l4 -12 l-10 -8 Z" fill="#FFD43B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M84 52 q22 -10 30 12" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M106 60 L114 66 L118 56" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
    {kind === "check" && (
      <>
        <rect x={36} y={26} width={88} height={114} rx={12} fill="#FFFFFF" {...sw} strokeWidth={6} />
        <rect x={60} y={16} width={40} height={22} rx={8} fill={BRAND.orange} stroke={INK} strokeWidth={5} />
        {[58, 86, 114].map((y, i) => (
          <g key={y}>
            <rect x={50} y={y - 9} width={18} height={18} rx={4} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
            {i < 2 && <path d={`M53 ${y} l5 5 l9 -11`} fill="none" stroke={BRAND.green} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
            <rect x={76} y={y - 5} width={36} height={10} rx={5} fill="#E9DED6" />
          </g>
        ))}
      </>
    )}
  </svg>
);

/** Rice bowl with chopsticks and a muted "no" badge (meal refused). */
export const RefusedMeal: React.FC<{ size?: number; no?: number }> = ({ size = 180, no = 1 }) => (
  <svg viewBox="0 0 200 180" {...box(size, 200, 180)}>
    <path d="M60 40 q-8 -12 0 -24 M84 40 q-8 -12 0 -24" fill="none" stroke="#CED4DA" strokeWidth={6} strokeLinecap="round" />
    <path d="M100 30 L170 70 M108 22 L176 62" stroke="#B07A4F" strokeWidth={8} strokeLinecap="round" />
    <ellipse cx={76} cy={84} rx={62} ry={18} fill="#FFFFFF" {...sw} strokeWidth={6} />
    <path d="M14 84 Q20 150 76 150 Q132 150 138 84 Z" fill={BRAND.orange} {...sw} strokeWidth={6} />
    <path d="M40 120 Q76 132 112 120" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
    <rect x={56} y={150} width={40} height={14} rx={4} fill={BRAND.orangeDeep} stroke={INK} strokeWidth={5} />
    <g transform={`translate(156 128) scale(${no})`} opacity={Math.min(1, no * 2)}>
      <circle r={30} fill={BRAND.muted} stroke={INK} strokeWidth={5} />
      <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
    </g>
  </svg>
);
