import React from "react";
import { BRAND } from "../theme";

// Flat cartoon stage for Hari 04 (drawn here, no photos): a plain room with morning light through the window,
// the care worker (plain shirt, no uniform/logo, hands empty) and Tanaka-san sitting on the edge of a plain bed.
// viewBox 0 0 876 720. Brand orange for effects only (knee circle, dots); no pink, no medical drawing.

const INK = BRAND.ink;
const SKIN = "#F3C9A2";
const HAIR = "#3A2A21";
const SHIRT = "#6F8FAF";
const PANTS = "#4A4E57";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const STAGE_W = 876;
export const STAGE_H = 720;
/** Tanaka-san's knee (stage coordinates), for the orange circle. */
export const KNEE = { x: 588, y: 476 };

/** Care worker (same figure as Hari 02–03), facing right; `lean` 0..1 bends the upper body to eye level. */
const Worker: React.FC<{ lean: number }> = ({ lean }) => (
  <g>
    <rect x={203} y={512} width={34} height={150} rx={12} fill={PANTS} />
    <rect x={245} y={512} width={34} height={150} rx={12} fill={PANTS} />
    <ellipse cx={226} cy={664} rx={30} ry={12} fill={INK} />
    <ellipse cx={270} cy={664} rx={30} ry={12} fill={INK} />
    <g transform={`rotate(${lean * 12} 241 520)`}>
      <path d="M196 330 Q170 410 186 488" fill="none" stroke={SHIRT} strokeWidth={34} strokeLinecap="round" />
      <circle cx={187} cy={494} r={19} fill={SKIN} />
      <rect x={178} y={292} width={126} height={236} rx={44} fill={SHIRT} />
      <path d="M224 296 L241 330 L258 296" fill="none" stroke="#5A7896" strokeWidth={6} strokeLinejoin="round" />
      <rect x={228} y={262} width={28} height={40} rx={10} fill={SKIN} />
      <circle cx={244} cy={222} r={62} fill={SKIN} />
      <path d="M182 226 Q178 150 246 152 Q306 154 308 206 Q280 186 250 190 Q222 194 214 236 L212 284 Q186 272 182 226 Z" fill={HAIR} />
      <circle cx={282} cy={222} r={6.5} fill={INK} />
      <path d="M276 250 Q288 258 298 248" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={226} cy={232} rx={10} ry={14} fill="#E9B48C" />
      <path d="M286 326 Q306 410 300 486" fill="none" stroke={SHIRT} strokeWidth={34} strokeLinecap="round" />
      <circle cx={300} cy={486} r={21} fill={SKIN} />
    </g>
  </g>
);

/** Tanaka-san sitting on the edge of a plain bed, facing left (towards the worker). */
const Tanaka: React.FC<{ nod: number }> = ({ nod }) => (
  <g>
    {/* bed */}
    <rect x={600} y={300} width={24} height={360} rx={10} fill="#C59A6A" />
    <rect x={596} y={470} width={280} height={64} rx={16} fill="#FFFFFF" stroke="#D9C2A9" strokeWidth={5} />
    <rect x={596} y={530} width={280} height={34} rx={8} fill="#D9AE7C" />
    <rect x={612} y={560} width={18} height={92} rx={6} fill="#C59A6A" />
    <rect x={840} y={560} width={18} height={92} rx={6} fill="#C59A6A" />
    <rect x={760} y={420} width={110} height={56} rx={22} fill="#F1E6D8" stroke="#D9C2A9" strokeWidth={4} />
    {/* legs (sitting) */}
    <rect x={566} y={452} width={150} height={46} rx={22} fill="#7E8C99" />
    <rect x={566} y={452} width={40} height={180} rx={18} fill="#7E8C99" />
    <ellipse cx={574} cy={638} rx={34} ry={12} fill={INK} />
    {/* body: cardigan */}
    <rect x={640} y={320} width={108} height={160} rx={40} fill="#C7AE8A" />
    <path d="M674 324 L690 372 L706 324" fill="#FFFFFF" />
    <path d="M662 360 Q638 420 620 452" fill="none" stroke="#C7AE8A" strokeWidth={28} strokeLinecap="round" />
    <circle cx={616} cy={458} r={16} fill={SKIN} />
    {/* head */}
    <g transform={`rotate(${nod * 6} 690 300)`}>
      <rect x={676} y={290} width={26} height={36} rx={10} fill={SKIN} />
      <circle cx={688} cy={262} r={50} fill={SKIN} />
      <path d="M640 256 Q642 206 690 206 Q736 208 738 256 Q722 234 690 232 Q658 232 640 256 Z" fill="#D9D9D9" />
      <path d="M738 256 Q744 282 732 296" fill="none" stroke="#D9D9D9" strokeWidth={10} strokeLinecap="round" />
      <circle cx={658} cy={264} r={13} fill="none" stroke={INK} strokeWidth={4} />
      <circle cx={694} cy={264} r={13} fill="none" stroke={INK} strokeWidth={4} />
      <path d="M671 264 H681" stroke={INK} strokeWidth={4} />
      <path d="M652 266 q6 -5 12 0 M688 266 q6 -5 12 0" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
      <path d="M658 288 Q672 297 686 288" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
    </g>
  </g>
);

export const Stage: React.FC<{
  /** 0..1 worker leaning to eye level */
  lean?: number;
  /** worker x shift (0 = at the door, 1 = close to Tanaka-san) */
  near?: number;
  /** "…" thinking dots above Tanaka-san (frame counter, or < 0 = hidden) */
  dots?: number;
  nod?: number;
  /** 0..1 orange circle around the knee */
  knee?: number;
}> = ({ lean = 0, near = 1, dots = -1, nod = 0, knee = 0 }) => {
  const x = 30 + 115 * near;
  return (
    <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} width={STAGE_W} height={STAGE_H} style={{ overflow: "visible" }}>
      <rect x={0} y={0} width={STAGE_W} height={STAGE_H} rx={40} fill="#FDF0E3" />
      <rect x={0} y={650} width={STAGE_W} height={70} fill="#EAD7C2" />
      <path d="M0 650 H876" stroke="#D9C2A9" strokeWidth={5} />
      {/* plain door (left) */}
      <rect x={24} y={150} width={150} height={500} rx={8} fill="#E3CDB3" stroke="#D2B896" strokeWidth={6} />
      <circle cx={152} cy={410} r={9} fill="#B08F6A" />
      {/* window with morning light */}
      <path d="M560 70 L470 650 L876 650 L876 300 Z" fill="#FFF6D8" opacity={0.55} />
      <rect x={520} y={70} width={240} height={150} rx={10} fill="#FFF1C7" stroke="#E7D3A6" strokeWidth={6} />
      <path d="M640 70 V220" stroke="#E7D3A6" strokeWidth={6} />
      <circle cx={710} cy={118} r={24} fill="#FFD27A" />
      <Tanaka nod={nod} />
      {knee > 0.01 && (
        <circle cx={KNEE.x} cy={KNEE.y} r={44 + 10 * (1 - knee)} fill="none" stroke={BRAND.orange} strokeWidth={8} opacity={clamp01(knee * 1.5)} />
      )}
      <g transform={`translate(${x} 0)`}>
        <Worker lean={lean} />
      </g>
      {dots >= 0 && (
        <g>
          <ellipse cx={600} cy={168} rx={64} ry={40} fill="#FFFFFF" stroke={BRAND.orange} strokeWidth={5} />
          <circle cx={636} cy={216} r={9} fill="#FFFFFF" stroke={BRAND.orange} strokeWidth={4} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={574 + i * 26} cy={170} r={8} fill={BRAND.orange} opacity={clamp01(((dots / 10) % 4) - i)} />
          ))}
        </g>
      )}
    </svg>
  );
};
