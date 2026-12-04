import React from "react";
import { BRAND } from "../theme";

// Flat illustrations for video 39 (関節の動き), all drawn here (no textbook images, no photos).
// Orange palette only (no pink). Muscles in a pair: one #E8590C, its partner #C2410C.

const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const LIGHT = "#FFF0E6";
const SKIN = "#FFE3C7";
const SKIN_EDGE = "#E8A87C";
const box = (size: number, w: number, h: number) => ({ width: size, height: (size * h) / w, style: { overflow: "visible" as const, flexShrink: 0 } });
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** A limb drawn as a thick skin-coloured stroke with an ink outline (two stacked strokes). */
const Limb: React.FC<{ d: string; w?: number; fill?: string }> = ({ d, w = 26, fill = SKIN }) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 10} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

const Arrow: React.FC<{ d: string; color?: string; w?: number; head: [number, number, number] }> = ({ d, color = OD, w = 7, head }) => {
  const [x, y, deg] = head;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path
        d="M-12 -10 L2 0 L-12 10"
        transform={`translate(${x} ${y}) rotate(${deg})`}
        fill="none"
        stroke={color}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
};

/**
 * Side view of an arm: shoulder at the top, elbow in the middle. `bend` 0 = straight, 1 = fully bent.
 * The biceps (front, orange) bulges when bent; the triceps (back, deep orange) shows when `showTriceps`.
 */
export const ArmFlex: React.FC<{ size?: number; bend?: number; biceps?: number; triceps?: number }> = ({ size = 260, bend = 0, biceps = 0, triceps = 0 }) => {
  const sx = 90;
  const sy = 34;
  const ex = 90;
  const ey = 150;
  const a = (bend * 135 * Math.PI) / 180; // 0 = straight down, rotates to the front (right)
  const hx = ex + Math.sin(a) * 112;
  const hy = ey + Math.cos(a) * 112;
  const bulge = 10 + 14 * bend;
  return (
    <svg viewBox="0 0 220 280" {...box(size, 220, 280)}>
      <circle cx={110} cy={150} r={124} fill={LIGHT} />
      {/* shoulder stub */}
      <path d="M40 10 Q90 -4 130 14 L124 50 Q90 40 56 50 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Limb d={`M${sx} ${sy} L${ex} ${ey}`} w={40} />
      <Limb d={`M${ex} ${ey} L${hx} ${hy}`} w={32} />
      <circle cx={hx} cy={hy} r={21} fill={SKIN} stroke={INK} strokeWidth={5} />
      {/* biceps (front) */}
      {biceps > 0.01 && (
        <path
          d={`M${sx + 6} ${sy + 26} Q${sx + 14 + bulge} ${(sy + ey) / 2} ${ex + 6} ${ey - 22} Q${sx + 4} ${(sy + ey) / 2} ${sx + 6} ${sy + 26} Z`}
          fill={O}
          fillOpacity={0.3 + 0.7 * biceps}
          stroke={OD}
          strokeWidth={4}
        />
      )}
      {/* triceps (back) */}
      {triceps > 0.01 && (
        <path
          d={`M${sx - 6} ${sy + 24} Q${sx - 26} ${(sy + ey) / 2} ${ex - 6} ${ey - 18} Q${sx - 4} ${(sy + ey) / 2} ${sx - 6} ${sy + 24} Z`}
          fill={OD}
          fillOpacity={0.3 + 0.7 * triceps}
          stroke={INK}
          strokeWidth={3}
        />
      )}
      {/* elbow joint */}
      <circle cx={ex} cy={ey} r={11} fill={O} stroke="#FFFFFF" strokeWidth={4} />
    </svg>
  );
};

/** Joint points (viewBox 200 × 500) on the front-view body, in narration order. */
export const JOINT_POINTS: [number, number][] = [
  [140, 118], // 肩関節
  [152, 204], // 肘関節
  [160, 282], // 橈骨手根関節 (wrist)
  [118, 300], // 股関節
  [124, 398], // 膝関節
];

/** Front-view body silhouette (own drawing). `lit[i]` (0..1) lights joint i. */
export const BodyFront: React.FC<{ height?: number; lit?: number[]; numbers?: boolean }> = ({ height = 800, lit = [], numbers = false }) => (
  <svg viewBox="0 0 200 500" width={(height * 200) / 500} height={height} style={{ overflow: "visible", flexShrink: 0 }}>
    {/* legs */}
    <Limb d="M82 300 L76 398 L78 476" w={26} />
    <Limb d="M118 300 L124 398 L122 476" w={26} />
    <path d="M78 484 L56 488" stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <path d="M122 484 L144 488" stroke={INK} strokeWidth={18} strokeLinecap="round" />
    {/* arms */}
    <Limb d="M60 118 L48 204 L40 282" w={20} />
    <Limb d="M140 118 L152 204 L160 282" w={20} />
    <circle cx={38} cy={298} r={13} fill={SKIN} stroke={INK} strokeWidth={5} />
    <circle cx={162} cy={298} r={13} fill={SKIN} stroke={INK} strokeWidth={5} />
    {/* torso */}
    <path d="M58 104 Q100 92 142 104 Q150 112 146 150 Q140 210 138 262 Q140 300 124 316 Q100 324 76 316 Q60 300 62 262 Q60 210 54 150 Q50 112 58 104 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M70 262 Q100 272 130 262" fill="none" stroke={SKIN_EDGE} strokeWidth={4} strokeLinecap="round" />
    {/* neck + head */}
    <rect x={88} y={80} width={24} height={26} fill={SKIN} stroke={INK} strokeWidth={5} />
    <circle cx={100} cy={50} r={34} fill={SKIN} stroke={INK} strokeWidth={5} />
    <path d="M66 46 Q68 12 100 14 Q132 12 134 46 Q120 30 100 32 Q80 30 66 46 Z" fill="#4A3A32" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {/* joints */}
    {JOINT_POINTS.map(([x, y], i) => {
      const t = lit[i] ?? 0;
      if (t <= 0.01) return <circle key={i} cx={x} cy={y} r={6} fill={SKIN_EDGE} />;
      return (
        <g key={i} opacity={Math.min(1, t * 1.5)}>
          <circle cx={x} cy={y} r={22 * Math.min(1.2, t)} fill={O} opacity={0.25} />
          <circle cx={x} cy={y} r={12 * Math.min(1, t)} fill={O} stroke="#FFFFFF" strokeWidth={3} />
          {numbers && (
            <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={900} fill="#FFFFFF" fontFamily={'"Noto Sans JP", sans-serif'}>
              {i + 1}
            </text>
          )}
        </g>
      );
    })}
  </svg>
);

export type PairKind = "flex" | "ext" | "abd" | "add" | "extRot" | "intRot" | "sup" | "pro";

/** Small icons for the movement pairs (viewBox 120 × 120). `p` 0..1 animates the move. */
export const PairIcon: React.FC<{ kind: PairKind; size?: number; p?: number }> = ({ kind, size = 120, p = 1 }) => {
  const q = clamp01(p);
  return (
    <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
      <circle cx={60} cy={60} r={57} fill={LIGHT} />
      {(kind === "flex" || kind === "ext") &&
        (() => {
          const bent = kind === "flex" ? q : 1 - q;
          const a = (bent * 130 * Math.PI) / 180;
          const hx = 46 + Math.sin(a) * 44;
          const hy = 62 + Math.cos(a) * 44;
          return (
            <>
              <Limb d="M46 16 L46 62" w={14} />
              <Limb d={`M46 62 L${hx} ${hy}`} w={12} />
              <circle cx={46} cy={62} r={7} fill={O} stroke="#FFFFFF" strokeWidth={3} />
              {kind === "flex" ? (
                <Arrow d="M94 96 Q104 64 84 40" head={[84, 40, -120]} w={6} />
              ) : (
                <Arrow d="M84 40 Q104 64 94 96" head={[94, 96, 110]} w={6} />
              )}
            </>
          );
        })()}
      {(kind === "abd" || kind === "add") &&
        (() => {
          const up = kind === "abd" ? q : 1 - q;
          const a = ((8 + up * 72) * Math.PI) / 180; // angle away from the body
          const hx = 66 + Math.sin(a) * 44;
          const hy = 40 + Math.cos(a) * 44;
          return (
            <>
              <path d="M50 8 V114" stroke={OD} strokeWidth={4} strokeDasharray="7 7" />
              <circle cx={50} cy={22} r={13} fill={SKIN} stroke={INK} strokeWidth={4} />
              <path d="M36 38 H64 L62 88 H38 Z" fill={SKIN} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <Limb d="M40 88 L40 112 M60 88 L60 112" w={9} />
              <Limb d="M36 42 L30 84" w={9} />
              <Limb d={`M66 40 L${hx} ${hy}`} w={10} />
              <circle cx={66} cy={40} r={6} fill={O} stroke="#FFFFFF" strokeWidth={2.5} />
              {kind === "abd" ? (
                <Arrow d="M90 100 Q112 82 108 54" head={[108, 54, -95]} w={6} />
              ) : (
                <Arrow d="M108 46 Q112 80 88 100" head={[88, 100, 140]} w={6} />
              )}
            </>
          );
        })()}
      {(kind === "extRot" || kind === "intRot") && (
        <>
          <path d="M22 10 V112" stroke={OD} strokeWidth={4} strokeDasharray="7 7" />
          <Limb d="M64 18 L64 102" w={22} />
          <ellipse cx={64} cy={60} rx={38} ry={13} fill="none" stroke={OD} strokeWidth={6} strokeDasharray={kind === "extRot" ? "0" : "0"} />
          {kind === "extRot" ? (
            <path d="M88 52 L106 60 L90 70" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" transform={`rotate(${-8 + 8 * q} 100 60)`} />
          ) : (
            <path d="M42 52 L24 60 L40 70" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" transform={`rotate(${8 - 8 * q} 30 60)`} />
          )}
          <circle cx={kind === "extRot" ? 64 + 34 * Math.cos(Math.PI * (1 - q)) : 64 - 34 * Math.cos(Math.PI * (1 - q))} cy={60 + 12 * Math.sin(Math.PI * q)} r={7} fill={O} stroke="#FFFFFF" strokeWidth={3} />
        </>
      )}
      {(kind === "sup" || kind === "pro") && (
        <>
          <Limb d="M10 74 L56 74" w={18} />
          {kind === "sup" ? (
            <>
              {/* palm up: open palm seen from above, cupped */}
              <path d="M54 64 Q86 56 104 66 Q110 74 102 82 Q80 92 54 86 Z" fill={SKIN} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
              <ellipse cx={78} cy={74} rx={14} ry={7} fill={O} opacity={0.85} />
              <Arrow d="M78 52 V22" head={[78, 22, -90]} w={6} color={O} />
            </>
          ) : (
            <>
              {/* palm down: back of the hand with nails */}
              <path d="M54 64 Q86 58 104 66 Q110 74 102 82 Q80 90 54 86 Z" fill="#FFD8A8" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
              <path d="M90 68 h8 M92 76 h8" stroke={INK} strokeWidth={3} strokeLinecap="round" />
              <Arrow d="M78 94 V112" head={[78, 112, 90]} w={6} color={OD} />
            </>
          )}
        </>
      )}
    </svg>
  );
};

/**
 * Lower leg + foot, side view (toes to the right). `angle` in degrees: + = 背屈 (toes up), − = 底屈 (tiptoe).
 * `calf` lights the calf (下腿三頭筋) and the Achilles tendon.
 */
export const AnkleFoot: React.FC<{ size?: number; angle?: number; calf?: number; arrow?: "up" | "down" }> = ({ size = 260, angle = 0, calf = 0, arrow }) => {
  const ax = 92;
  const ay = 168;
  return (
    <svg viewBox="0 0 220 240" {...box(size, 220, 240)}>
      <circle cx={110} cy={120} r={110} fill={LIGHT} />
      {/* shin (tulang kering) */}
      <path d="M74 14 Q70 90 78 160 L108 160 Q114 90 112 14 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M110 30 Q114 90 106 150" fill="none" stroke={SKIN_EDGE} strokeWidth={4} strokeLinecap="round" />
      {/* calf */}
      <path d="M76 40 Q56 80 70 130 Q78 120 80 90 Z" fill={calf > 0.01 ? OD : SKIN} fillOpacity={calf > 0.01 ? 0.35 + 0.65 * calf : 1} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {calf > 0.01 && <path d="M72 128 L78 166" stroke={O} strokeWidth={7} strokeLinecap="round" opacity={calf} />}
      {/* foot rotates around the ankle */}
      <g transform={`rotate(${-angle} ${ax} ${ay})`}>
        <path d="M70 156 Q66 196 80 204 L184 204 Q194 194 182 184 L122 172 L110 156 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
      <circle cx={ax} cy={ay} r={9} fill={O} stroke="#FFFFFF" strokeWidth={3} />
      {arrow === "up" && <Arrow d="M196 150 Q206 110 180 86" head={[180, 86, -130]} />}
      {arrow === "down" && <Arrow d="M180 150 Q210 180 196 222" head={[196, 222, 105]} />}
    </svg>
  );
};

export type MuscleId = "deltoid" | "pectoral" | "biceps" | "triceps" | "iliopsoas" | "gluteus" | "quads" | "hamstrings" | "calf" | "achilles";

/** Muscle shapes on the side-view figure (viewBox 240 × 600, facing right). Drawn in this order. */
const SIDE_MUSCLES: { id: MuscleId; d: string; overArm?: boolean }[] = [
  { id: "pectoral", d: "M140 144 Q168 150 166 178 Q158 198 140 196 Z" },
  { id: "iliopsoas", d: "M138 304 Q156 314 152 340 Q148 356 136 350 Q136 326 138 304 Z" },
  { id: "gluteus", d: "M98 296 C80 300 78 338 92 352 C102 360 114 352 116 330 C116 310 110 296 98 296 Z" },
  { id: "quads", d: "M136 362 C150 378 150 420 138 452 C130 446 124 410 126 366 Z" },
  { id: "hamstrings", d: "M100 366 C92 392 96 430 108 456 C114 430 114 394 112 366 Z" },
  { id: "calf", d: "M106 478 C94 494 94 528 104 548 C112 542 116 508 114 480 Z" },
  { id: "achilles", d: "M104 548 L106 582" },
  { id: "biceps", d: "M126 160 Q142 186 128 212 Q120 186 126 160 Z", overArm: true },
  { id: "triceps", d: "M114 158 Q98 186 112 214 Q118 186 114 158 Z", overArm: true },
  { id: "deltoid", d: "M108 134 Q124 112 142 132 Q140 160 126 166 Q110 158 108 134 Z", overArm: true },
];
/** Anchor (viewBox units) for leader lines. */
export const MUSCLE_POINTS: Record<MuscleId, [number, number]> = {
  deltoid: [126, 140],
  pectoral: [154, 172],
  biceps: [130, 186],
  triceps: [108, 186],
  iliopsoas: [146, 330],
  gluteus: [96, 326],
  quads: [140, 406],
  hamstrings: [104, 410],
  calf: [104, 512],
  achilles: [105, 566],
};

export type MuscleHl = Partial<Record<MuscleId, { t: number; color: string }>>;

/** Standing figure, side view facing right; highlighted muscles in `hl` (t 0..1, colour). */
export const SideFigure: React.FC<{ height?: number; hl?: MuscleHl }> = ({ height = 800, hl = {} }) => {
  const shape = (m: (typeof SIDE_MUSCLES)[number]) => {
    const h = hl[m.id];
    const t = clamp01(h?.t ?? 0);
    if (m.id === "achilles") {
      return <path key={m.id} d={m.d} stroke={t > 0.01 ? h!.color : SKIN_EDGE} strokeWidth={t > 0.01 ? 9 : 4} strokeLinecap="round" opacity={t > 0.01 ? 0.4 + 0.6 * t : 0.7} />;
    }
    return (
      <path
        key={m.id}
        d={m.d}
        fill={t > 0.01 ? h!.color : "#FFD8A8"}
        fillOpacity={t > 0.01 ? 0.3 + 0.7 * t : 0.55}
        stroke={t > 0.5 ? INK : SKIN_EDGE}
        strokeWidth={t > 0.5 ? 4 : 2.5}
      />
    );
  };
  return (
    <svg viewBox="0 0 240 600" width={(height * 240) / 600} height={height} style={{ overflow: "visible", flexShrink: 0 }}>
      <path
        d="M114 112 C92 128 88 200 96 262 C98 282 80 300 84 332 C86 352 96 362 100 372 L104 462 C98 482 92 504 98 544 L100 574 L104 590 L172 590 L170 576 L132 570 L130 546 C134 510 132 482 134 462 C138 440 148 404 148 372 C152 344 152 330 152 310 C162 270 166 222 164 182 C164 150 156 128 142 114 Z"
        fill={SKIN}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <circle cx={128} cy={66} r={40} fill={SKIN} stroke={INK} strokeWidth={6} />
      <path d="M96 52 Q100 22 132 24 Q160 28 166 54 Q140 40 112 48 Z" fill="#4A3A32" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={152} cy={70} r={4.5} fill={INK} />
      <rect x={118} y={100} width={22} height={18} fill={SKIN} />
      {SIDE_MUSCLES.filter((m) => !m.overArm).map(shape)}
      {/* arm (in front of the body) */}
      <path d="M124 138 L120 214 L126 288" fill="none" stroke={INK} strokeWidth={32} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M124 138 L120 214 L126 288" fill="none" stroke={SKIN} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      {SIDE_MUSCLES.filter((m) => m.overArm).map(shape)}
    </svg>
  );
};

/** Joint (two bones meeting) with a small padlock: 拘縮 (stiff joint). `lock` 0..1 closes the shackle. */
export const LockedJoint: React.FC<{ size?: number; lock?: number }> = ({ size = 300, lock = 1 }) => {
  const l = clamp01(lock);
  return (
    <svg viewBox="0 0 240 200" {...box(size, 240, 200)}>
      <circle cx={120} cy={100} r={98} fill={LIGHT} />
      <path d="M20 150 L104 104" stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <path d="M20 150 L104 104" stroke="#FFFFFF" strokeWidth={20} strokeLinecap="round" />
      <path d="M136 104 L220 150" stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <path d="M136 104 L220 150" stroke="#FFFFFF" strokeWidth={20} strokeLinecap="round" />
      <circle cx={120} cy={100} r={26} fill={O} stroke={INK} strokeWidth={6} />
      {/* padlock */}
      <g transform="translate(150 22)">
        <path d={`M14 ${34 - 12 * (1 - l)} V20 Q14 4 32 4 Q50 4 50 20 V${34 - 12 * (1 - l)}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`translate(0 ${-10 * (1 - l)})`} />
        <rect x={4} y={32} width={56} height={44} rx={10} fill={OD} stroke={INK} strokeWidth={6} />
        <circle cx={32} cy={50} r={6} fill="#FFFFFF" />
        <path d="M32 54 V64" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/**
 * Mascot (front view) putting on a shirt: one arm already in the sleeve, the other raised to the side,
 * away from the body (外転). `lift` 0..1 raises the arm. No highlight on any muscle (quiz answer stays hidden).
 */
export const ShirtMascot: React.FC<{ size?: number; lift?: number }> = ({ size = 220, lift = 1 }) => {
  const a = ((10 + 70 * clamp01(lift)) * Math.PI) / 180;
  const sx = 150;
  const sy = 110;
  const ex = sx + Math.sin(a) * 52;
  const ey = sy + Math.cos(a) * 52;
  const hx = ex + Math.sin(a) * 46;
  const hy = ey + Math.cos(a) * 46;
  return (
    <svg viewBox="0 0 240 240" {...box(size, 240, 240)}>
      <circle cx={120} cy={120} r={116} fill={LIGHT} />
      {/* bare arm raised to the side */}
      <Limb d={`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`} w={18} />
      <circle cx={hx} cy={hy} r={11} fill={SKIN} stroke={INK} strokeWidth={4} />
      {/* shirt on body + left sleeve */}
      <path d="M78 100 Q120 88 160 100 L160 200 Q120 210 80 200 Z" fill={O} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M80 102 L58 176 L78 182 L92 130" fill={O} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={66} cy={192} r={11} fill={SKIN} stroke={INK} strokeWidth={4} />
      {/* empty right sleeve hanging, waiting for the arm */}
      <path d="M160 104 L176 150 L162 158 L152 126" fill="#FFC078" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M108 96 L120 118 L132 96" fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M120 120 V196" stroke={INK} strokeWidth={3} strokeDasharray="2 12" strokeLinecap="round" />
      {/* head */}
      <circle cx={120} cy={60} r={34} fill={SKIN} stroke={INK} strokeWidth={5} />
      <path d="M86 56 Q88 22 120 24 Q152 22 154 56 Q140 38 120 40 Q100 38 86 56 Z" fill="#4A3A32" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={108} cy={62} r={4} fill={INK} />
      <circle cx={132} cy={62} r={4} fill={INK} />
      <path d="M110 76 Q120 84 130 76" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      {/* motion arrow: away from the body */}
      <Arrow d="M196 178 Q228 150 220 104" head={[220, 104, -100]} w={6} />
    </svg>
  );
};
