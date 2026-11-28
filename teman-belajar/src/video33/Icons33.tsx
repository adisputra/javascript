import React from "react";
import { BRAND, FONT } from "../theme";

// Flat illustrations for video 33 (no people, no facilities).
const INK = BRAND.ink;
const sw = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const LAYER = { red: "#E03131", orange: BRAND.orange, yellow: "#FCC419" };

/** Bone broken in two, with an impact burst. `crack` 0..1 opens the break. */
export const BrokenBone: React.FC<{ width?: number; crack?: number; burst?: number }> = ({ width = 520, crack = 1, burst = 1 }) => {
  const gap = 18 * crack;
  const half = (side: -1 | 1) => (
    <g transform={`translate(${side * gap} ${side * gap * 0.3}) rotate(${side * 6 * crack} 260 170)`}>
      {side === -1 ? (
        <path
          d="M250 150 L120 150 C110 118 70 112 58 136 C40 132 26 152 36 170 C26 188 40 208 58 204 C70 228 110 222 120 190 L250 190 L236 176 L254 166 Z"
          fill="#FFFFFF"
          {...sw}
        />
      ) : (
        <path
          d="M270 150 L256 162 L274 172 L262 190 L400 190 C410 222 450 228 462 204 C480 208 494 188 484 170 C494 152 480 132 462 136 C450 112 410 118 400 150 Z"
          fill="#FFFFFF"
          {...sw}
        />
      )}
    </g>
  );
  return (
    <svg viewBox="0 0 520 340" width={width} height={(width * 340) / 520}>
      <g transform={`translate(260 170) scale(${burst}) translate(-260 -170)`} opacity={Math.min(1, burst)}>
        <path
          d="M260 20 L292 104 L380 64 L340 144 L450 160 L344 196 L398 280 L302 232 L260 320 L222 232 L120 284 L178 196 L70 168 L180 142 L136 60 L228 104 Z"
          fill="#FFE066"
          stroke={BRAND.orange}
          strokeWidth={8}
          strokeLinejoin="round"
        />
      </g>
      {half(-1)}
      {half(1)}
    </svg>
  );
};

/** Medicine bag + capsule. `alert` shows the "!" bubble, `ok` the green check (caught in time). */
export const Medicine: React.FC<{ width?: number; alert?: number; ok?: number }> = ({ width = 420, alert = 0, ok = 0 }) => (
  <svg viewBox="0 0 420 300" width={width} height={(width * 300) / 420}>
    {/* bag */}
    <path d="M40 60 l14 -14 14 14 14 -14 14 14 14 -14 14 14 14 -14 14 14 14 -14 14 14 V270 H40 Z" fill="#FFFFFF" {...sw} />
    <rect x={40} y={96} width={182} height={44} fill={BRAND.orange} stroke={INK} strokeWidth={8} />
    <rect x={64} y={164} width={134} height={14} rx={7} fill="#E9DED6" />
    <rect x={64} y={194} width={100} height={14} rx={7} fill="#E9DED6" />
    <circle cx={92} cy={238} r={16} fill="#FFFFFF" {...sw} strokeWidth={6} />
    <circle cx={144} cy={238} r={16} fill="#FFD8A8" {...sw} strokeWidth={6} />
    {/* capsule */}
    <g transform="rotate(-30 320 170)">
      <rect x={250} y={140} width={140} height={60} rx={30} fill="#FFFFFF" {...sw} />
      <path d="M320 140 H360 A30 30 0 0 1 360 200 H320 Z" fill={BRAND.orangeDeep} {...sw} />
    </g>
    {/* "!" bubble */}
    <g transform={`translate(330 56) scale(${alert})`} opacity={Math.min(1, alert * 2)}>
      <circle r={44} fill={LAYER.red} stroke={INK} strokeWidth={7} />
      <text y={22} textAnchor="middle" fontSize={64} fontWeight={900} fill="#FFFFFF" fontFamily={FONT}>
        !
      </text>
    </g>
    {/* check */}
    <g transform={`translate(330 56) scale(${ok})`} opacity={Math.min(1, ok * 2)}>
      <circle r={46} fill={BRAND.green} stroke={INK} strokeWidth={7} />
      <path d="M-20 2 L-6 18 L22 -16" fill="none" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

/** Three-layer Heinrich pyramid. `fill` = 0..1 per layer (top → bottom), `pulse` = scale per layer. */
export const Pyramid: React.FC<{ width?: number; fill: [number, number, number]; pulse?: [number, number, number] }> = ({
  width = 480,
  fill,
  pulse = [1, 1, 1],
}) => {
  // apex (300,20), base y=520, half-width grows 280/500 per px
  const hw = (y: number) => ((y - 20) / 500) * 280;
  const layers = [
    { y0: 20, y1: 164, color: LAYER.red, n: "1", size: 70, text: "#FFFFFF" },
    { y0: 178, y1: 326, color: LAYER.orange, n: "29", size: 80, text: "#FFFFFF" },
    { y0: 340, y1: 520, color: LAYER.yellow, n: "300", size: 92, text: INK },
  ];
  return (
    <svg viewBox="0 0 600 540" width={width} height={(width * 540) / 600} style={{ overflow: "visible" }}>
      {layers.map((l, i) => {
        const pts = `${300 - hw(l.y0)},${l.y0} ${300 + hw(l.y0)},${l.y0} ${300 + hw(l.y1)},${l.y1} ${300 - hw(l.y1)},${l.y1}`;
        const t = fill[i];
        const cy = i === 0 ? 118 : (l.y0 + l.y1) / 2 + 4;
        return (
          <g key={i}>
            <polygon points={pts} fill="rgba(255,255,255,0.6)" stroke="#D9C7B8" strokeWidth={6} strokeDasharray="14 12" strokeLinejoin="round" />
            <g
              transform={`translate(300 ${l.y1}) scale(${pulse[i]}) scale(1 ${Math.max(0.001, t)}) translate(-300 ${-l.y1})`}
              opacity={Math.min(1, t * 3)}
            >
              <polygon points={pts} fill={l.color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            </g>
            <text
              x={300}
              y={cy + l.size * 0.36}
              textAnchor="middle"
              fontSize={l.size}
              fontWeight={900}
              fill={l.text}
              fontFamily={FONT}
              opacity={Math.max(0, Math.min(1, (t - 0.6) / 0.4))}
            >
              {l.n}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/** Warning sign; `glow` 0..1 for a pulsing halo. */
export const WarningSign: React.FC<{ size?: number; glow?: number }> = ({ size = 300, glow = 0 }) => (
  <svg viewBox="0 0 300 280" width={size} height={(size * 280) / 300} style={{ overflow: "visible" }}>
    <circle cx={150} cy={160} r={120 + 30 * glow} fill={`rgba(252,196,25,${0.35 * (1 - glow)})`} />
    <path d="M150 24 L280 254 H20 Z" fill={LAYER.yellow} {...sw} strokeWidth={12} />
    <rect x={138} y={94} width={24} height={94} rx={12} fill={INK} />
    <circle cx={150} cy={218} r={15} fill={INK} />
  </svg>
);

/** Report sheet with a coloured header and a pencil. */
export const ReportDoc: React.FC<{ size?: number; color: string; mark?: string }> = ({ size = 220, color, mark = "!" }) => (
  <svg viewBox="0 0 220 240" width={size} height={(size * 240) / 220}>
    <path d="M30 14 H150 L190 54 V226 H30 Z" fill="#FFFFFF" {...sw} />
    <path d="M150 14 V54 H190" fill="#F1E6DD" {...sw} />
    <rect x={52} y={70} width={70} height={46} rx={10} fill={color} stroke={INK} strokeWidth={6} />
    <text x={87} y={108} textAnchor="middle" fontSize={40} fontWeight={900} fill={color === LAYER.yellow ? INK : "#FFFFFF"} fontFamily={FONT}>
      {mark}
    </text>
    {[136, 162, 188].map((y, i) => (
      <rect key={y} x={52} y={y} width={i === 2 ? 70 : 116} height={12} rx={6} fill="#E9DED6" />
    ))}
    <g transform="rotate(35 170 170)">
      <rect x={160} y={110} width={26} height={100} rx={4} fill="#FFD43B" {...sw} strokeWidth={6} />
      <path d="M160 210 L173 236 L186 210 Z" fill="#FFE8CC" {...sw} strokeWidth={6} />
    </g>
  </svg>
);

/** Iceberg: small visible tip, big hidden part under water. `reveal` 0..1 lights the hidden part. */
export const Iceberg: React.FC<{ width?: number; reveal?: number; wave?: number }> = ({ width = 520, reveal = 0, wave = 0 }) => (
  <svg viewBox="0 0 520 380" width={width} height={(width * 380) / 520}>
    <defs>
      <clipPath id="ice-water">
        <rect x={0} y={120} width={520} height={260} rx={30} />
      </clipPath>
    </defs>
    <rect x={0} y={120} width={520} height={260} rx={30} fill="#A5D8FF" />
    <path d={`M0 ${124 + 4 * Math.sin(wave)} Q130 ${110 - 6 * Math.sin(wave)} 260 124 T520 ${124 + 4 * Math.cos(wave)}`} fill="none" stroke="#4DABF7" strokeWidth={8} />
    {/* hidden part */}
    <g clipPath="url(#ice-water)">
      <path d="M200 120 L120 210 L150 300 L240 360 L340 340 L400 250 L350 160 L320 120 Z" fill={`rgba(255,255,255,${0.45 + 0.4 * reveal})`} stroke={INK} strokeWidth={6} strokeDasharray="16 10" strokeLinejoin="round" />
      <g opacity={reveal}>
        <circle cx={262} cy={245} r={44} fill={LAYER.red} stroke={INK} strokeWidth={6} />
        <text x={262} y={268} textAnchor="middle" fontSize={64} fontWeight={900} fill="#FFFFFF" fontFamily={FONT}>
          !
        </text>
      </g>
    </g>
    {/* tip */}
    <path d="M178 122 L226 62 L248 80 L284 22 L342 122 Z" fill="#FFFFFF" {...sw} />
    <path d="M284 22 L272 70 L292 96" fill="none" stroke="#D0EBFF" strokeWidth={8} strokeLinecap="round" />
  </svg>
);

export const Shield: React.FC<{ size?: number }> = ({ size = 150 }) => (
  <svg viewBox="0 0 200 220" width={size} height={(size * 220) / 200} style={{ flexShrink: 0 }}>
    <path d="M100 14 L176 42 V104 C176 158 140 192 100 208 C60 192 24 158 24 104 V42 Z" fill={BRAND.orange} {...sw} />
    <path d="M64 110 L90 136 L140 82" fill="none" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Wheelchair (side view) with the brake lever highlighted. `slide` = px of roll, `ring` 0..1 brake highlight. */
export const Wheelchair: React.FC<{ size?: number; slide?: number; ring?: number }> = ({ size = 260, slide = 0, ring = 1 }) => (
  <svg viewBox="0 0 260 240" width={size} height={(size * 240) / 260} style={{ overflow: "visible", flexShrink: 0 }}>
    <ellipse cx={130} cy={226} rx={110} ry={8} fill="rgba(43,29,22,0.12)" />
    <g transform={`translate(${slide} 0)`}>
      {/* frame */}
      <path d="M70 30 L70 130 L180 130 L196 172" fill="none" {...sw} strokeWidth={10} />
      <path d="M70 30 L46 30" fill="none" {...sw} strokeWidth={10} />
      <path d="M70 92 L170 92 L170 130" fill="none" {...sw} strokeWidth={8} />
      <rect x={70} y={108} width={110} height={22} rx={6} fill={BRAND.orangeDeep} stroke={INK} strokeWidth={6} />
      <rect x={60} y={40} width={20} height={76} rx={6} fill={BRAND.orangeDeep} stroke={INK} strokeWidth={6} />
      {/* big wheel */}
      <circle cx={100} cy={160} r={62} fill="none" {...sw} strokeWidth={10} />
      <circle cx={100} cy={160} r={50} fill="none" stroke="#ADB5BD" strokeWidth={5} />
      {[0, 60, 120].map((a) => (
        <line
          key={a}
          x1={100 + 48 * Math.cos(((a + slide * 2) * Math.PI) / 180)}
          y1={160 + 48 * Math.sin(((a + slide * 2) * Math.PI) / 180)}
          x2={100 - 48 * Math.cos(((a + slide * 2) * Math.PI) / 180)}
          y2={160 - 48 * Math.sin(((a + slide * 2) * Math.PI) / 180)}
          stroke="#ADB5BD"
          strokeWidth={5}
        />
      ))}
      <circle cx={100} cy={160} r={9} fill={INK} />
      {/* caster */}
      <circle cx={200} cy={206} r={16} fill="#FFFFFF" {...sw} strokeWidth={7} />
      <path d="M196 172 L200 190" {...sw} strokeWidth={7} />
      {/* brake lever */}
      <path d="M150 128 L172 96" {...sw} strokeWidth={10} stroke={LAYER.red} />
      <circle cx={172} cy={96} r={8} fill={LAYER.red} stroke={INK} strokeWidth={4} />
      <circle cx={160} cy={112} r={34} fill="none" stroke={LAYER.red} strokeWidth={7} strokeDasharray="10 8" opacity={ring} />
    </g>
  </svg>
);
