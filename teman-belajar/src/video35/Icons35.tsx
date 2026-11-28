import React from "react";
import { BRAND, FONT } from "../theme";

// Flat illustrations for video 35 (災害対策). No photos of people or facilities, orange palette only.
// Red only for "wrong/danger" (rumor ✗), green only for "correct" (official info ✓).
const INK = BRAND.ink;
const SKIN = "#FFE1C9";
const NIGHT = "#2F3A68";
const GREY = "#CED4DA";
const sw = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const box = (size: number, w: number, h: number) => ({ width: size, height: (size * h) / w, style: { overflow: "visible" as const, flexShrink: 0 } });

const Star4: React.FC<{ x: number; y: number; r?: number; fill?: string }> = ({ x, y, r = 10, fill = "#FFF3BF" }) => (
  <path d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`} fill={fill} />
);

/** Night scene: moon, a building that sways (`sway` = angle in degrees) and a ground crack (`crack` 0..1). */
export const QuakeNight: React.FC<{ size?: number; sway?: number; crack?: number; waves?: number }> = ({ size = 300, sway = 0, crack = 1, waves = 1 }) => (
  <svg viewBox="0 0 320 280" {...box(size, 320, 280)}>
    <rect x={8} y={8} width={304} height={264} rx={44} fill={NIGHT} stroke={INK} strokeWidth={6} />
    <circle cx={74} cy={70} r={34} fill="#FFD43B" />
    <circle cx={92} cy={58} r={32} fill={NIGHT} />
    <Star4 x={140} y={46} />
    <Star4 x={270} y={60} r={8} />
    <Star4 x={36} y={150} r={7} />
    {/* ground */}
    <path d="M10 222 H310 V236 a36 36 0 0 1 -36 36 H46 a36 36 0 0 1 -36 -36 Z" fill="#5C4A40" />
    {/* building, swaying around its base */}
    <g transform={`rotate(${sway} 196 222)`}>
      <rect x={146} y={76} width={100} height={146} rx={8} fill="#FFF0E0" stroke={INK} strokeWidth={6} />
      <rect x={138} y={66} width={116} height={16} rx={6} fill={BRAND.orangeDeep} stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((r) =>
        [0, 1].map((c) => (
          <rect key={`${r}${c}`} x={162 + c * 42} y={96 + r * 38} width={26} height={24} rx={4} fill={(r + c) % 2 ? "#FFD43B" : "#8E8AA8"} stroke={INK} strokeWidth={4} />
        )),
      )}
      <rect x={184} y={194} width={24} height={28} rx={3} fill={BRAND.orange} stroke={INK} strokeWidth={4} />
    </g>
    {/* shake marks */}
    <g opacity={waves} stroke="#FFC078" strokeWidth={7} strokeLinecap="round" fill="none">
      <path d="M126 110 q-14 16 0 32 M110 102 q-20 24 0 48" />
      <path d="M266 110 q14 16 0 32 M282 102 q20 24 0 48" />
    </g>
    {/* crack */}
    <path
      d="M24 240 L64 232 L84 252 L118 236 L146 256 L182 238 L214 254 L248 236 L296 246"
      fill="none"
      stroke="#FFD43B"
      strokeWidth={7}
      strokeLinejoin="round"
      strokeLinecap="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - crack}
    />
  </svg>
);

/** Emergency-exit style pictogram: running figure + open door (orange, not the official green sign). */
export const ExitMark: React.FC<{ size?: number; light?: boolean }> = ({ size = 120, light }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <rect x={4} y={4} width={112} height={112} rx={22} fill={light ? "#FFFFFF" : BRAND.orange} stroke={INK} strokeWidth={5} />
    <rect x={70} y={20} width={34} height={80} rx={4} fill={light ? "#FFF0E6" : "#FFFFFF"} stroke={INK} strokeWidth={5} />
    <path d="M70 20 L88 28 V108 L70 100 Z" fill={light ? BRAND.orange : BRAND.orangeDeep} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <g stroke={light ? INK : "#FFFFFF"} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M44 46 L38 70 L52 84 L48 100" />
      <path d="M38 70 L24 94" />
      <path d="M26 56 L44 46 L60 60" />
    </g>
    <circle cx={50} cy={30} r={9} fill={light ? INK : "#FFFFFF"} />
  </svg>
);

/** Clipboard plan with an exit mark in the header and list lines. `lines` 0..3 = lines ticked so far. */
export const PlanDoc: React.FC<{ size?: number; lines?: number }> = ({ size = 220, lines = 3 }) => (
  <svg viewBox="0 0 200 250" {...box(size, 200, 250)}>
    <rect x={14} y={20} width={172} height={222} rx={22} fill={BRAND.orangeDeep} stroke={INK} strokeWidth={6} />
    <rect x={30} y={42} width={140} height={186} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
    <rect x={66} y={8} width={68} height={30} rx={10} fill={GREY} stroke={INK} strokeWidth={5} />
    <g transform="translate(46 56) scale(0.42)">
      <rect x={4} y={4} width={112} height={112} rx={22} fill={BRAND.orange} stroke={INK} strokeWidth={8} />
      <path d="M24 60 H84 M62 36 L88 60 L62 84" fill="none" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M98 24 V96" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" />
    </g>
    <rect x={104} y={68} width={52} height={12} rx={6} fill={INK} />
    <rect x={104} y={88} width={36} height={10} rx={5} fill={GREY} />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={44} y={128 + i * 32} width={18} height={18} rx={4} fill={i < lines ? BRAND.orange : "#FFFFFF"} stroke={INK} strokeWidth={4} />
        <rect x={72} y={131 + i * 32} width={i === 1 ? 64 : 84} height={12} rx={6} fill={i < lines ? INK : GREY} />
      </g>
    ))}
  </svg>
);

type RowKind = "route" | "place" | "contact" | "food" | "water" | "medicine" | "elderly" | "wheelchair" | "baby" | "radio" | "rumor" | "life";

/** Round icons for list rows (120×120). */
export const RowIcon: React.FC<{ kind: RowKind; size?: number }> = ({ kind, size = 120 }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <circle cx={60} cy={60} r={58} fill="#FFF0E6" />
    {kind === "route" && (
      <>
        <path d="M22 92 C40 92 34 60 58 60 C82 60 76 30 96 30" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeDasharray="2 14" />
        <circle cx={22} cy={92} r={9} fill={BRAND.orangeDeep} />
        <path d="M84 18 L102 30 L84 42" fill="none" stroke={BRAND.orange} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
    {kind === "place" && (
      <>
        <path d="M14 96 Q60 70 106 96 Z" fill="#FFD8A8" {...sw} strokeWidth={5} />
        <path d="M60 84 V20" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M62 20 L98 32 L62 46 Z" fill={BRAND.orange} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </>
    )}
    {kind === "contact" && (
      <>
        <path
          d="M30 26 L48 22 L56 44 L44 52 Q52 70 68 78 L76 66 L98 74 L94 92 Q90 100 78 98 Q36 86 22 42 Q22 30 30 26 Z"
          fill={BRAND.orange}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path d="M74 20 a26 26 0 0 1 26 26 M72 34 a12 12 0 0 1 14 12" fill="none" stroke={BRAND.orangeDeep} strokeWidth={6} strokeLinecap="round" />
      </>
    )}
    {kind === "food" && (
      <>
        <path d="M60 18 Q72 18 94 62 Q104 86 84 94 H36 Q16 86 26 62 Q48 18 60 18 Z" fill="#FFFFFF" {...sw} strokeWidth={5} />
        <rect x={38} y={66} width={44} height={28} rx={4} fill={INK} />
      </>
    )}
    {kind === "water" && (
      <>
        <rect x={50} y={14} width={20} height={12} rx={3} fill={BRAND.orangeDeep} stroke={INK} strokeWidth={4} />
        <path d="M46 28 H74 Q86 38 86 52 V96 Q86 104 78 104 H42 Q34 104 34 96 V52 Q34 38 46 28 Z" fill="#D0EBFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M34 62 H86 V80 H34 Z" fill="#74C0FC" stroke={INK} strokeWidth={4} />
      </>
    )}
    {kind === "medicine" && (
      <>
        <g transform="rotate(-35 60 60)">
          <rect x={22} y={44} width={76} height={32} rx={16} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
          <path d="M60 44 H82 a16 16 0 0 1 0 32 H60 Z" fill={BRAND.orange} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      </>
    )}
    {kind === "elderly" && (
      <>
        <circle cx={54} cy={30} r={14} fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M42 24 Q54 12 66 24" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
        <path d="M44 48 Q54 42 62 50 L68 78 H44 Z" fill={BRAND.orange} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M48 78 L44 104 M62 78 L66 104" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d="M66 58 L80 64 V104" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M80 64 q0 -8 8 -8" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </>
    )}
    {kind === "wheelchair" && (
      <>
        <circle cx={52} cy={84} r={22} fill="none" stroke={INK} strokeWidth={6} />
        <circle cx={52} cy={84} r={4} fill={INK} />
        <circle cx={46} cy={26} r={11} fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M44 40 L48 66 H74 L84 92" fill="none" stroke={BRAND.orange} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M30 60 V72 H76 M76 72 L92 72" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={90} cy={98} r={6} fill={INK} />
      </>
    )}
    {kind === "baby" && (
      <>
        <circle cx={60} cy={52} r={30} fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M54 22 q6 -10 14 -4" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <circle cx={49} cy={52} r={4.5} fill={INK} />
        <circle cx={71} cy={52} r={4.5} fill={INK} />
        <path d="M52 64 Q60 70 68 64" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <path d="M34 106 Q34 82 60 82 Q86 82 86 106 Z" fill={BRAND.orange} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </>
    )}
    {kind === "radio" && (
      <>
        <path d="M34 34 L82 18" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <rect x={16} y={36} width={88} height={58} rx={12} fill={BRAND.orange} stroke={INK} strokeWidth={5} />
        <circle cx={42} cy={65} r={16} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        <circle cx={42} cy={65} r={5} fill={INK} />
        <rect x={66} y={50} width={28} height={8} rx={4} fill="#FFFFFF" />
        <rect x={66} y={64} width={28} height={8} rx={4} fill="#FFFFFF" />
        <rect x={66} y={78} width={18} height={8} rx={4} fill="#FFFFFF" />
      </>
    )}
    {kind === "rumor" && (
      <>
        <path d="M20 30 h64 a12 12 0 0 1 12 12 v28 a12 12 0 0 1 -12 12 h-38 l-16 14 v-14 h-10 a12 12 0 0 1 -12 -12 v-28 a12 12 0 0 1 12 -12 Z" fill="#FFFFFF" {...sw} strokeWidth={5} />
        <text x={52} y={70} textAnchor="middle" fontSize={34} fontWeight={900} fill={INK} fontFamily={FONT}>
          ？！
        </text>
      </>
    )}
    {kind === "life" && (
      <path
        d="M60 100 C26 76 14 60 14 44 C14 28 26 18 40 18 C50 18 56 24 60 32 C64 24 70 18 80 18 C94 18 106 28 106 44 C106 60 94 76 60 100 Z"
        fill={BRAND.orange}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
    )}
  </svg>
);

/** Small walking person (side view). `step` = leg phase in radians. */
const Walker: React.FC<{ x: number; y: number; step: number; color: string; s?: number }> = ({ x, y, step, color, s = 1 }) => {
  const a = Math.sin(step) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-92} r={15} fill={SKIN} stroke={INK} strokeWidth={5} />
      <path d="M-14 -72 Q0 -80 14 -72 L12 -34 H-12 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M-4 -34 L${-4 - a} 0 M4 -34 L${4 + a} 0`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d={`M-10 -64 L${-6 + a} -42 M10 -64 L${14 - a} -44`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

/** Evacuation drill: three people walk along an arrow to an open exit door. `p` 0..1 = walking progress. */
export const DrillExit: React.FC<{ width?: number; p?: number; frame?: number }> = ({ width = 560, p = 1, frame = 0 }) => {
  const dx = p * 120;
  const step = p > 0 && p < 1 ? frame / 3 : 0;
  return (
    <svg viewBox="0 0 560 240" width={width} height={(width * 240) / 560} style={{ overflow: "visible" }}>
      <ellipse cx={280} cy={222} rx={260} ry={12} fill="rgba(43,29,22,0.08)" />
      {/* arrow */}
      <path d="M40 200 H380" stroke={BRAND.orange} strokeWidth={14} strokeLinecap="round" strokeDasharray="4 26" />
      <path d="M370 180 L400 200 L370 220" fill="none" stroke={BRAND.orange} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      {/* door */}
      <rect x={424} y={40} width={110} height={180} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
      <path d="M424 40 L470 54 V230 L424 220 Z" fill={BRAND.orangeDeep} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={434} y={8} width={92} height={26} rx={6} fill={BRAND.orange} stroke={INK} strokeWidth={5} />
      <path d="M468 21 h26 M486 13 l8 8 l-8 8" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <Walker x={70 + dx} y={196} step={step} color={BRAND.orange} />
      <Walker x={160 + dx} y={196} step={step + 1.6} color="#FFD8A8" />
      <Walker x={250 + dx} y={196} step={step + 3.1} color={BRAND.orangeDeep} />
    </svg>
  );
};

/** Calendar with months ticked one by one: "secara berkala". `ticks` 0..4. */
export const RepeatCalendar: React.FC<{ size?: number; ticks?: number }> = ({ size = 260, ticks = 4 }) => (
  <svg viewBox="0 0 240 220" {...box(size, 240, 220)}>
    <rect x={10} y={24} width={220} height={186} rx={22} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
    <path d="M10 46 a22 22 0 0 1 22 -22 H208 a22 22 0 0 1 22 22 V70 H10 Z" fill={BRAND.orange} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={56} y={8} width={14} height={34} rx={7} fill={INK} />
    <rect x={170} y={8} width={14} height={34} rx={7} fill={INK} />
    {[0, 1, 2, 3].map((i) => {
      const x = 38 + (i % 2) * 96;
      const y = 86 + Math.floor(i / 2) * 60;
      const on = Math.max(0, Math.min(1, ticks - i));
      return (
        <g key={i}>
          <rect x={x} y={y} width={70} height={48} rx={10} fill={on > 0 ? "#FFF0E6" : "#F8F1EC"} stroke={GREY} strokeWidth={4} />
          <path
            d={`M${x + 18} ${y + 25} L${x + 31} ${y + 37} L${x + 54} ${y + 12}`}
            fill="none"
            stroke={BRAND.orangeDeep}
            strokeWidth={9}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - on}
          />
        </g>
      );
    })}
  </svg>
);

/** Gear (BCP = the work keeps running). `rot` in degrees. */
export const Gear: React.FC<{ size?: number; rot?: number; color?: string; light?: boolean }> = ({ size = 120, rot = 0, color = BRAND.orange, light }) => {
  const teeth = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
      <g transform={`rotate(${rot} 60 60)`}>
        {teeth.map((a) => (
          <rect key={a} x={50} y={4} width={20} height={26} rx={5} fill={color} stroke={light ? "#FFFFFF" : INK} strokeWidth={5} transform={`rotate(${a} 60 60)`} />
        ))}
        <circle cx={60} cy={60} r={38} fill={color} stroke={light ? "#FFFFFF" : INK} strokeWidth={6} />
        <circle cx={60} cy={60} r={15} fill="#FFFFFF" stroke={light ? "#FFFFFF" : INK} strokeWidth={5} />
      </g>
    </svg>
  );
};

/**
 * "Layanan turun lalu pulih": service level over time after a disaster.
 * Grey = without BCP (deep drop, slow), orange = with BCP (small drop, quick recovery).
 * `draw` 0..1 draws both lines; `bcp` 0..1 fades in the orange line + label.
 */
export const RecoveryGraph: React.FC<{ width?: number; draw?: number; bcp?: number }> = ({ width = 760, draw = 1, bcp = 1 }) => (
  <svg viewBox="0 0 760 360" width={width} height={(width * 360) / 760} style={{ overflow: "visible" }}>
    <rect x={0} y={0} width={760} height={360} rx={30} fill="#FFFFFF" />
    {/* axes */}
    <path d="M70 34 V300 H730" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M60 46 L70 30 L80 46" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    <text x={84} y={46} fontSize={30} fontWeight={900} fill={INK} fontFamily={FONT}>
      Layanan
    </text>
    {/* disaster moment */}
    <path d="M230 60 V300" stroke={BRAND.red} strokeWidth={5} strokeDasharray="12 10" />
    <path d="M230 18 L212 52 L226 52 L214 80 L248 42 L234 42 L246 18 Z" fill="#FFD43B" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <text x={256} y={48} fontSize={30} fontWeight={900} fill={BRAND.red} fontFamily={FONT}>
      Bencana
    </text>
    {/* without BCP */}
    <path
      d="M80 100 H226 L250 262 C330 262 420 250 520 214 C600 186 660 170 720 160"
      fill="none"
      stroke="#ADB5BD"
      strokeWidth={12}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - draw}
    />
    <text x={560} y={232} fontSize={30} fontWeight={900} fill="#868E96" fontFamily={FONT} opacity={Math.min(1, draw * 1.5)}>
      Tanpa BCP
    </text>
    {/* with BCP */}
    <g opacity={bcp}>
      <path
        d="M80 100 H226 L246 168 C290 168 320 140 360 112 C400 96 440 96 720 96"
        fill="none"
        stroke={BRAND.orange}
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - bcp}
      />
      <text x={470} y={80} fontSize={34} fontWeight={900} fill={BRAND.orangeDeep} fontFamily={FONT}>
        Dengan BCP
      </text>
    </g>
  </svg>
);

/** Earthquake + virus chips for BCP scope. */
export const HazardIcon: React.FC<{ kind: "quake" | "virus"; size?: number }> = ({ kind, size = 110 }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <circle cx={60} cy={60} r={58} fill="#FFF0E6" />
    {kind === "quake" ? (
      <>
        <path d="M30 52 L60 28 L90 52 V92 H30 Z" fill="#FFFFFF" {...sw} strokeWidth={5} transform="rotate(-8 60 92)" />
        <path d="M14 98 L34 92 L44 104 L62 94 L74 106 L92 94 L106 100" fill="none" stroke={BRAND.orangeDeep} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16 46 q-8 10 0 20 M104 46 q8 10 0 20" fill="none" stroke={BRAND.orange} strokeWidth={6} strokeLinecap="round" />
      </>
    ) : (
      <>
        {Array.from({ length: 8 }, (_, i) => i * 45).map((a) => (
          <g key={a} transform={`rotate(${a} 60 60)`}>
            <path d="M60 30 V16" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <circle cx={60} cy={14} r={7} fill={BRAND.orangeDeep} stroke={INK} strokeWidth={4} />
          </g>
        ))}
        <circle cx={60} cy={60} r={30} fill={BRAND.orange} stroke={INK} strokeWidth={5} />
        <circle cx={50} cy={54} r={6} fill="#FFD8A8" />
        <circle cx={68} cy={68} r={8} fill="#FFD8A8" />
      </>
    )}
  </svg>
);

/** Staff row: `n` people, the last `absent` drawn as dashed grey outlines ("separuh staf"). */
export const StaffRow: React.FC<{ width?: number; n?: number; absent?: number }> = ({ width = 300, n = 4, absent = 0 }) => (
  <svg viewBox={`0 0 ${n * 70} 110`} width={width} height={(width * 110) / (n * 70)} style={{ overflow: "visible", flexShrink: 0 }}>
    {Array.from({ length: n }, (_, i) => {
      const off = i >= n - Math.round(absent);
      const cx = 35 + i * 70;
      return off ? (
        <g key={i} fill="none" stroke="#ADB5BD" strokeWidth={5} strokeDasharray="8 7">
          <circle cx={cx} cy={30} r={18} />
          <path d={`M${cx - 28} 104 Q${cx - 28} 58 ${cx} 58 Q${cx + 28} 58 ${cx + 28} 104 Z`} />
        </g>
      ) : (
        <g key={i}>
          <circle cx={cx} cy={30} r={18} fill={SKIN} stroke={INK} strokeWidth={5} />
          <path d={`M${cx - 28} 104 Q${cx - 28} 58 ${cx} 58 Q${cx + 28} 58 ${cx + 28} 104 Z`} fill={i % 2 ? BRAND.orangeDeep : BRAND.orange} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      );
    })}
  </svg>
);

/** Shelter building. "plain" = ordinary shelter (gym-like, grey). "welfare" = with a help sign (hand + heart). */
export const ShelterIcon: React.FC<{ kind: "plain" | "welfare"; size?: number; glow?: number }> = ({ kind, size = 260, glow = 0 }) => (
  <svg viewBox="0 0 260 220" {...box(size, 260, 220)}>
    {glow > 0 && <circle cx={130} cy={120} r={124} fill={`rgba(232,89,12,${0.16 * glow})`} />}
    <ellipse cx={130} cy={206} rx={116} ry={10} fill="rgba(43,29,22,0.08)" />
    {kind === "plain" ? (
      <>
        <path d="M24 200 V92 Q130 20 236 92 V200 Z" fill="#F1F3F5" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={46 + i * 46} y={110} width={30} height={30} rx={4} fill={GREY} stroke={INK} strokeWidth={4} />
        ))}
        <rect x={104} y={150} width={52} height={50} rx={4} fill="#ADB5BD" stroke={INK} strokeWidth={5} />
      </>
    ) : (
      <>
        <path d="M30 200 V100 L130 34 L230 100 V200 Z" fill="#FFFFFF" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M14 108 L130 26 L246 108" fill="none" stroke={BRAND.orangeDeep} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        {/* help sign: hand holding a heart */}
        <circle cx={130} cy={110} r={40} fill="#FFF0E6" stroke={BRAND.orange} strokeWidth={6} />
        <path d="M130 122 C112 110 106 102 106 94 C106 86 112 82 118 82 C123 82 127 85 130 90 C133 85 137 82 142 82 C148 82 154 86 154 94 C154 102 148 110 130 122 Z" fill={BRAND.orange} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M100 128 Q116 140 130 136 Q146 140 160 128" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <rect x={56} y={160} width={36} height={30} rx={4} fill="#FFD8A8" stroke={INK} strokeWidth={4} />
        <rect x={168} y={160} width={36} height={30} rx={4} fill="#FFD8A8" stroke={INK} strokeWidth={4} />
        <rect x={110} y={156} width={40} height={44} rx={4} fill={BRAND.orange} stroke={INK} strokeWidth={5} />
      </>
    )}
  </svg>
);

/** One plan per person: a sheet with a person, a route and a tick. */
export const PersonPlan: React.FC<{ size?: number; route?: number }> = ({ size = 220, route = 1 }) => (
  <svg viewBox="0 0 200 240" {...box(size, 200, 240)}>
    <rect x={18} y={10} width={164} height={220} rx={18} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
    <circle cx={64} cy={62} r={20} fill={SKIN} stroke={INK} strokeWidth={5} />
    <path d="M36 118 Q36 88 64 88 Q92 88 92 118 Z" fill={BRAND.orange} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={104} y={52} width={58} height={12} rx={6} fill={INK} />
    <rect x={104} y={76} width={42} height={10} rx={5} fill={GREY} />
    <path
      d="M44 196 C70 196 64 150 100 150 C136 150 128 186 160 176"
      fill="none"
      stroke={BRAND.orangeDeep}
      strokeWidth={7}
      strokeLinecap="round"
      strokeDasharray="2 14"
      opacity={route}
    />
    <circle cx={44} cy={196} r={9} fill={BRAND.orange} opacity={route} />
    <path d="M150 162 L168 174 L152 188" fill="none" stroke={BRAND.orangeDeep} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={route} />
  </svg>
);

/** Generic local-government office (columns + flag), no real building. */
export const CityHall: React.FC<{ size?: number }> = ({ size = 180 }) => (
  <svg viewBox="0 0 200 200" {...box(size, 200, 200)}>
    <path d="M100 14 V40" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M102 14 L130 22 L102 32 Z" fill={BRAND.orange} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M20 76 L100 40 L180 76 Z" fill={BRAND.orangeDeep} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={30} y={76} width={140} height={14} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={42 + i * 34} y={92} width={16} height={68} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
    ))}
    <rect x={18} y={160} width={164} height={22} rx={4} fill="#FFD8A8" stroke={INK} strokeWidth={5} />
  </svg>
);

/** Quiz scene: building at night with the power out (dark windows, unlit bulb). */
export const Blackout: React.FC<{ size?: number; off?: number }> = ({ size = 170, off = 1 }) => {
  const lit = 1 - off;
  return (
    <svg viewBox="0 0 200 200" {...box(size, 200, 200)}>
      <rect x={6} y={6} width={188} height={188} rx={36} fill={NIGHT} stroke={INK} strokeWidth={6} />
      <rect x={30} y={60} width={90} height={124} rx={6} fill="#4A4F6E" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((r) =>
        [0, 1].map((c) => (
          <rect key={`${r}${c}`} x={44 + c * 38} y={74 + r * 34} width={24} height={20} rx={3} fill={lit > 0.5 ? "#FFD43B" : "#262A44"} stroke={INK} strokeWidth={3} />
        )),
      )}
      {/* bulb */}
      <circle cx={152} cy={74} r={26} fill={lit > 0.5 ? "#FFD43B" : "#6C7091"} stroke={INK} strokeWidth={5} />
      <rect x={140} y={98} width={24} height={18} rx={4} fill={GREY} stroke={INK} strokeWidth={4} />
      <path d="M128 124 L178 34" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={off} />
    </svg>
  );
};
