import React from "react";
import { BRAND, FONT } from "../theme";

// Flat illustrations for video 38 (骨・筋肉), all drawn here (no textbook images, no photos).
// Orange palette only (no pink). Bones are white with an ink outline.
export { Elder } from "../video36/Icons36";

const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const LIGHT = "#FFF0E6";
const BONE = "#FFFFFF";
const SOFT = "#FFE3C7";
const box = (size: number, w: number, h: number) => ({ width: size, height: (size * h) / w, style: { overflow: "visible" as const, flexShrink: 0 } });

/** A bone drawn as a thick white stroke with an ink outline (two stacked strokes). */
const Bone: React.FC<{ d: string; w?: number }> = ({ d, w = 13 }) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 8} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={BONE} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

/** Points of the four typical fractures in old age, in skeleton viewBox units (200 × 500). */
export const FRACTURE_POINTS: [number, number][] = [
  [82, 306], // ① 大腿骨頸部 (femoral neck)
  [100, 236], // ② 脊椎 (lumbar spine)
  [146, 126], // ③ 上腕骨頸部 (proximal humerus)
  [160, 290], // ④ 橈骨遠位端 (distal radius, wrist)
];

/**
 * Simple front-view skeleton. `lit[i]` (0..1) turns fracture point i on (orange dot + ring),
 * `numbers` prints ①–④ next to the dots.
 */
export const Skeleton: React.FC<{ height?: number; lit?: number[]; numbers?: boolean }> = ({ height = 800, lit = [], numbers = false }) => (
  <svg viewBox="0 0 200 500" width={(height * 200) / 500} height={height} style={{ overflow: "visible", flexShrink: 0 }}>
    {/* legs */}
    <Bone d="M80 304 L72 400" w={12} />
    <Bone d="M120 304 L128 400" w={12} />
    <Bone d="M72 404 L74 478" w={11} />
    <Bone d="M128 404 L126 478" w={11} />
    <Bone d="M74 482 L58 488" w={9} />
    <Bone d="M126 482 L142 488" w={9} />
    {/* arms */}
    <Bone d="M54 120 L44 206" w={11} />
    <Bone d="M146 120 L156 206" w={11} />
    <Bone d="M44 212 L38 288" w={9} />
    <Bone d="M156 212 L162 288" w={9} />
    <circle cx={36} cy={302} r={9} fill={BONE} stroke={INK} strokeWidth={4} />
    <circle cx={164} cy={302} r={9} fill={BONE} stroke={INK} strokeWidth={4} />
    {/* spine */}
    {Array.from({ length: 13 }).map((_, i) => (
      <rect key={i} x={93} y={92 + i * 14.5} width={14} height={11} rx={3.5} fill={BONE} stroke={INK} strokeWidth={3.5} />
    ))}
    {/* ribs */}
    {[0, 1, 2, 3, 4].map((i) => (
      <path
        key={i}
        d={`M96 ${124 + i * 15} Q${64 - i * 2} ${126 + i * 15} ${70 + i * 3} ${146 + i * 15} M104 ${124 + i * 15} Q${136 + i * 2} ${126 + i * 15} ${130 - i * 3} ${146 + i * 15}`}
        fill="none"
        stroke={INK}
        strokeWidth={5}
        strokeLinecap="round"
      />
    ))}
    {/* clavicles */}
    <Bone d="M60 114 Q80 108 96 112 M104 112 Q120 108 140 114" w={7} />
    {/* pelvis */}
    <path d="M66 266 Q100 250 134 266 Q138 292 120 306 Q100 316 80 306 Q62 292 66 266 Z" fill={BONE} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <circle cx={100} cy={290} r={8} fill={LIGHT} stroke={INK} strokeWidth={3.5} />
    {/* skull */}
    <ellipse cx={100} cy={46} rx={30} ry={34} fill={BONE} stroke={INK} strokeWidth={5} />
    <circle cx={89} cy={46} r={7} fill={INK} />
    <circle cx={111} cy={46} r={7} fill={INK} />
    <path d="M90 70 H110" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    {/* fracture points */}
    {FRACTURE_POINTS.map(([x, y], i) => {
      const t = lit[i] ?? 0;
      if (t <= 0.01) return null;
      return (
        <g key={i} opacity={Math.min(1, t * 1.5)}>
          <circle cx={x} cy={y} r={20 * t} fill={O} opacity={0.25} />
          <circle cx={x} cy={y} r={11 * Math.min(1, t)} fill={O} stroke="#FFFFFF" strokeWidth={3} />
          {numbers && (
            <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={900} fill="#FFFFFF" fontFamily={FONT}>
              {i + 1}
            </text>
          )}
        </g>
      );
    })}
  </svg>
);

/** Long bone with a crack (hook). `crack` 0..1 draws the crack and splits the halves a little. */
export const CrackedBone: React.FC<{ size?: number; crack?: number }> = ({ size = 420, crack = 0 }) => {
  const g = 8 * crack;
  return (
    <svg viewBox="0 0 400 140" {...box(size, 400, 140)}>
      <g transform={`translate(${-g} 0) rotate(${-3 * crack} 200 70)`}>
        <path
          d="M200 52 L200 50 H92 Q86 22 62 24 Q38 26 40 48 Q22 52 24 70 Q22 90 42 94 Q42 116 66 116 Q88 114 92 90 H186 L196 74 L184 62 Z"
          fill={BONE}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
      </g>
      <g transform={`translate(${g} 0) rotate(${3 * crack} 200 70)`}>
        <path
          d="M200 50 H308 Q314 22 338 24 Q362 26 360 48 Q378 52 376 70 Q378 90 358 94 Q358 116 334 116 Q312 114 308 90 H204 L192 76 L206 64 L200 52 Z"
          fill={BONE}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
      </g>
      {crack > 0.05 && (
        <g opacity={crack}>
          <path d="M200 14 L192 34 M228 20 L214 38 M172 20 L186 38" stroke={O} strokeWidth={7} strokeLinecap="round" />
          <path d="M200 126 L208 108 M172 122 L186 104 M228 122 L214 104" stroke={O} strokeWidth={7} strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

/** Person falling (stick-style, no face details): used in the cover and hook. */
export const Falling: React.FC<{ size?: number; tilt?: number }> = ({ size = 220, tilt = 1 }) => (
  <svg viewBox="0 0 220 220" {...box(size, 220, 220)}>
    <path d="M14 200 H206" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <g transform={`rotate(${-38 * tilt} 110 196)`}>
      <circle cx={110} cy={44} r={24} fill={SOFT} stroke={INK} strokeWidth={6} />
      <path d="M110 70 V136" stroke={O} strokeWidth={26} strokeLinecap="round" />
      <path d="M110 84 L76 116 M110 84 L150 100" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d="M110 136 L94 194 M110 136 L134 186" stroke={INK} strokeWidth={11} strokeLinecap="round" />
    </g>
    <path d="M168 40 q10 -8 20 0 M176 64 q10 -8 20 0" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

export type RoleKind = "support" | "protect" | "move" | "blood" | "store";

/** Icons for the five roles of bone. */
export const RoleIcon: React.FC<{ kind: RoleKind; size?: number }> = ({ kind, size = 120 }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <circle cx={60} cy={60} r={56} fill={LIGHT} />
    {kind === "support" && (
      <>
        <rect x={22} y={24} width={76} height={16} rx={6} fill={O} stroke={INK} strokeWidth={5} />
        <rect x={46} y={40} width={28} height={50} fill={BONE} stroke={INK} strokeWidth={5} />
        <rect x={30} y={88} width={60} height={14} rx={5} fill={OD} stroke={INK} strokeWidth={5} />
      </>
    )}
    {kind === "protect" && (
      <>
        <path d="M60 18 L96 30 V58 Q96 88 60 104 Q24 88 24 58 V30 Z" fill={BONE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M60 32 L84 40 V58 Q84 78 60 90 Q36 78 36 58 V40 Z" fill={O} />
      </>
    )}
    {kind === "move" && (
      <>
        <Bone d="M28 88 L58 58" w={10} />
        <Bone d="M62 58 L94 40" w={10} />
        <circle cx={60} cy={58} r={11} fill={O} stroke={INK} strokeWidth={4} />
        <path d="M92 76 Q84 96 62 98" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" />
        <path d="M70 90 L60 98 L70 106" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
    {kind === "blood" && (
      <>
        <path d="M60 16 Q90 54 90 74 Q90 102 60 102 Q30 102 30 74 Q30 54 60 16 Z" fill={OD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={50} cy={74} r={9} fill="#FFFFFF" opacity={0.85} />
        <circle cx={70} cy={84} r={6} fill="#FFFFFF" opacity={0.85} />
      </>
    )}
    {kind === "store" && (
      <>
        <rect x={30} y={30} width={60} height={70} rx={14} fill={BONE} stroke={INK} strokeWidth={6} />
        <rect x={36} y={20} width={48} height={14} rx={5} fill={O} stroke={INK} strokeWidth={5} />
        <text x={60} y={64} textAnchor="middle" fontSize={22} fontWeight={900} fill={O} fontFamily={FONT}>
          Ca
        </text>
        <text x={60} y={90} textAnchor="middle" fontSize={22} fontWeight={900} fill={OD} fontFamily={FONT}>
          P
        </text>
      </>
    )}
  </svg>
);

/**
 * Bone cell. kind "build" = 骨芽細胞 (adds new bone blocks), "break" = 破骨細胞 (bites old bone away).
 * `p` 0..1 animates the blocks.
 */
export const BoneCell: React.FC<{ kind: "build" | "break"; size?: number; p?: number }> = ({ kind, size = 260, p = 1 }) => {
  const build = kind === "build";
  const fill = build ? "#FFC078" : O;
  return (
    <svg viewBox="0 0 220 200" {...box(size, 220, 200)}>
      {/* bone surface */}
      <rect x={10} y={138} width={200} height={46} rx={10} fill={BONE} stroke={INK} strokeWidth={6} />
      {build
        ? [0, 1, 2].map((i) => (
            <rect
              key={i}
              x={56 + i * 38}
              y={110 + (1 - Math.min(1, Math.max(0, p * 3 - i))) * -30}
              width={32}
              height={26}
              rx={6}
              fill={BONE}
              stroke={OD}
              strokeWidth={5}
              opacity={Math.min(1, Math.max(0, p * 3 - i))}
            />
          ))
        : [0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={72 + i * 38}
              cy={140}
              r={16 * Math.min(1, Math.max(0, p * 3 - i))}
              fill={BRAND.bg}
              stroke={INK}
              strokeWidth={Math.min(1, Math.max(0, p * 3 - i)) > 0.05 ? 4 : 0}
            />
          ))}
      {/* cell body */}
      <path
        d={build ? "M60 104 Q40 60 80 36 Q118 14 152 40 Q182 66 160 104 Q110 118 60 104 Z" : "M40 112 Q22 62 70 34 Q120 8 166 36 Q204 66 180 112 Q110 128 40 112 Z"}
        fill={fill}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {build ? (
        <circle cx={108} cy={68} r={18} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      ) : (
        <>
          <circle cx={78} cy={70} r={12} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          <circle cx={112} cy={58} r={12} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          <circle cx={146} cy={72} r={12} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        </>
      )}
      {/* + / − badge */}
      <circle cx={192} cy={26} r={22} fill={build ? O : OD} stroke="#FFFFFF" strokeWidth={4} />
      <path d={build ? "M180 26 H204 M192 14 V38" : "M180 26 H204"} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
    </svg>
  );
};

/** Two-way arrow ⇄ (drawn). */
export const SwapArrows: React.FC<{ size?: number; p?: number }> = ({ size = 110, p = 1 }) => (
  <svg viewBox="0 0 100 100" {...box(size, 100, 100)}>
    <g opacity={Math.min(1, p * 1.5)}>
      <path d="M12 36 H84 M66 20 L86 36 L66 52" fill="none" stroke={O} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M88 66 H16 M34 50 L14 66 L34 82" fill="none" stroke={OD} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

export const SPINE_GROUPS = [
  { n: 7, h: 26, w: 46, color: "#FFC078" },
  { n: 12, h: 30, w: 58, color: O },
  { n: 5, h: 40, w: 74, color: OD },
] as const;
const SPINE_GAP = 6;
/** y (viewBox units) where each group starts / ends. */
export const spineGroupSpan = (gi: number) => {
  let y = 0;
  for (let i = 0; i < gi; i++) y += SPINE_GROUPS[i].n * (SPINE_GROUPS[i].h + SPINE_GAP) + 14;
  return [y, y + SPINE_GROUPS[gi].n * (SPINE_GROUPS[gi].h + SPINE_GAP) - SPINE_GAP] as const;
};
export const SPINE_H = spineGroupSpan(2)[1];

/** Vertebral column (side-on S curve suggested by x offset). `show[g]` 0..1 per group, `active` group is outlined. */
export const Spine: React.FC<{ scale?: number; show?: number[]; active?: number }> = ({ scale = 1, show = [1, 1, 1], active = -1 }) => {
  const W = 120;
  return (
    <svg viewBox={`0 0 ${W} ${SPINE_H}`} width={W * scale} height={SPINE_H * scale} style={{ overflow: "visible", flexShrink: 0 }}>
      {SPINE_GROUPS.map((g, gi) => {
        const [y0] = spineGroupSpan(gi);
        const t = show[gi] ?? 0;
        return (
          <g key={gi} opacity={Math.min(1, t * 1.5)}>
            {Array.from({ length: g.n }).map((_, i) => {
              const y = y0 + i * (g.h + SPINE_GAP);
              const yy = (y + g.h / 2) / SPINE_H;
              const x = W / 2 + 14 * Math.sin(yy * Math.PI * 2.2 + 0.6) - g.w / 2;
              return (
                <rect
                  key={i}
                  x={x + (1 - t) * 30}
                  y={y}
                  width={g.w}
                  height={g.h}
                  rx={g.h * 0.32}
                  fill={g.color}
                  stroke={INK}
                  strokeWidth={active === gi ? 5 : 3.5}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

export type MuscleKind = "skeletal" | "smooth" | "cardiac";

/** Icons for the three kinds of muscle: flexed arm, intestine loop, heart (orange, not pink/red). */
export const MuscleIcon: React.FC<{ kind: MuscleKind; size?: number; beat?: number }> = ({ kind, size = 170, beat = 0 }) => (
  <svg viewBox="0 0 140 140" {...box(size, 140, 140)}>
    <circle cx={70} cy={70} r={64} fill={LIGHT} />
    {kind === "skeletal" && (
      <>
        <path d="M24 104 L66 104 Q74 104 78 96 L102 46 Q106 36 96 32 Q86 30 82 40 L66 80 L30 82 Q20 84 20 94 Q20 104 24 104 Z" fill="#FFD8A8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M34 82 Q50 60 68 78" fill={O} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </>
    )}
    {kind === "smooth" && (
      <path
        d="M40 40 H96 Q110 40 110 52 Q110 64 96 64 H44 Q30 64 30 76 Q30 88 44 88 H96 Q110 88 110 100 Q110 112 96 112 H50"
        fill="none"
        stroke={INK}
        strokeWidth={20}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
    {kind === "smooth" && (
      <path
        d="M40 40 H96 Q110 40 110 52 Q110 64 96 64 H44 Q30 64 30 76 Q30 88 44 88 H96 Q110 88 110 100 Q110 112 96 112 H50"
        fill="none"
        stroke="#FFC078"
        strokeWidth={11}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
    {kind === "cardiac" && (
      <g transform={`translate(70 74) scale(${1 + 0.06 * beat}) translate(-70 -74)`}>
        <path d="M70 116 C70 116 24 88 24 56 C24 38 36 28 50 28 C60 28 68 34 70 42 C72 34 80 28 90 28 C104 28 116 38 116 56 C116 88 70 116 70 116 Z" fill={OD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M38 70 H56 L62 58 L72 84 L80 66 H100" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    )}
  </svg>
);

/** Muscle highlight shapes on the standing figure (viewBox 240 × 600), in narration order. */
const AG_MUSCLES = [
  // 脊柱起立筋 (back)
  "M100 140 C90 190 91 240 100 284 L114 282 C106 240 106 190 114 140 Z",
  // 大殿筋 (buttock)
  "M98 296 C80 300 78 338 92 352 C102 360 114 352 116 330 C116 310 110 296 98 296 Z",
  // 大腿四頭筋 (front of thigh)
  "M136 352 C150 370 150 420 138 452 C130 446 124 410 126 360 Z",
  // 下腿三頭筋 (calf)
  "M106 478 C94 494 94 528 104 548 C112 542 116 508 114 480 Z",
];
/** Label anchor (viewBox units) for each highlighted muscle. */
export const AG_POINTS: [number, number][] = [
  [104, 210],
  [96, 326],
  [140, 400],
  [102, 512],
];

/** Standing figure, side view facing right, with the four 抗重力筋 highlighted (`lit[i]` 0..1). */
export const StandingFigure: React.FC<{ height?: number; lit?: number[] }> = ({ height = 820, lit = [] }) => (
  <svg viewBox="0 0 240 600" width={(height * 240) / 600} height={height} style={{ overflow: "visible", flexShrink: 0 }}>
    {/* body */}
    <path
      d="M114 112 C92 128 88 200 96 262 C98 282 80 300 84 332 C86 352 96 362 100 372 L104 462 C98 482 92 504 98 544 L100 574 L104 590 L172 590 L170 576 L132 570 L130 546 C134 510 132 482 134 462 C138 440 148 404 148 372 C152 344 152 330 152 310 C162 270 166 222 164 182 C164 150 156 128 142 114 Z"
      fill={SOFT}
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    {/* head */}
    <circle cx={128} cy={66} r={40} fill={SOFT} stroke={INK} strokeWidth={6} />
    <path d="M96 52 Q100 22 132 24 Q160 28 166 54 Q140 40 112 48 Z" fill="#4A3A32" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={152} cy={70} r={4.5} fill={INK} />
    <rect x={118} y={100} width={22} height={18} fill={SOFT} />
    {/* muscles */}
    {AG_MUSCLES.map((d, i) => {
      const t = Math.min(1, Math.max(0, lit[i] ?? 0));
      return <path key={i} d={d} fill={t > 0.01 ? O : "#FFD8A8"} fillOpacity={0.35 + 0.65 * t} stroke={t > 0.5 ? OD : "#E8A87C"} strokeWidth={t > 0.5 ? 5 : 3} />;
    })}
    {/* arm (in front of the body) */}
    <path d="M128 136 C118 170 118 230 126 290" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
    <path d="M128 136 C118 170 118 230 126 290" fill="none" stroke={SOFT} strokeWidth={20} strokeLinecap="round" />
  </svg>
);
