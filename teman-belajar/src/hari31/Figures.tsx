import React from "react";
import { BRAND } from "../theme";

// Flat cartoon stage for Hari 31 (drawn here, no photos): a plain room, Tanaka-san (no glasses: he cannot find them)
// on a plain chair, a small plain table with an empty plain tray (no text). The care worker (same figure as Hari 02–08,
// plain shirt, no uniform/logo/ID card).
// Hook: the worker stands holding the tray and looks at Tanaka-san, who raises his hand. Then the tray goes on the
// table and the worker sits on a low stool beside him (eye level). `away` hides the worker (he went to finish the task).
// Drawn with Tanaka-san on the right, then mirrored as a whole so he sits on the left of the screen.
// viewBox 0 0 876 720.

const INK = BRAND.ink;
const SKIN = "#F3C9A2";
const HAIR = "#3A2A21";
const SHIRT = "#6F8FAF";
const PANTS = "#4A4E57";
const CARDI = "#C7AE8A";
const TROUSER = "#7E8C99";
const WOOD = "#D9AE7C";
const WOOD_D = "#C59A6A";

export const STAGE_W = 876;
export const STAGE_H = 720;

const STAND_X = 60; // worker offset (standing, hook)
const SIT_X = 20; // worker offset (sitting)
const SIT_DY = 112; // torso drop when sitting

/** Upper body of the care worker (torso, head, arms), facing right. `reach` 0..1 raises the right arm (points at the tub). */
const WorkerTop: React.FC<{ reach: number }> = ({ reach }) => (
  <g>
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
    <g transform={`rotate(${-62 * reach} 286 326)`}>
      <path d="M286 326 Q306 410 300 486" fill="none" stroke={SHIRT} strokeWidth={34} strokeLinecap="round" />
      <circle cx={300} cy={486} r={21} fill={SKIN} />
    </g>
  </g>
);

/** Standing worker (hook). */
const WorkerStand: React.FC<{ reach: number }> = ({ reach }) => (
  <g>
    <rect x={203} y={512} width={34} height={150} rx={12} fill={PANTS} />
    <rect x={245} y={512} width={34} height={150} rx={12} fill={PANTS} />
    <ellipse cx={226} cy={664} rx={30} ry={12} fill={INK} />
    <ellipse cx={270} cy={664} rx={30} ry={12} fill={INK} />
    <WorkerTop reach={reach} />
  </g>
);

/** Worker sitting on a low stool beside the table, hands on the knees. */
const WorkerSit: React.FC = () => (
  <g>
    {/* stool */}
    <rect x={176} y={622} width={120} height={20} rx={8} fill={WOOD} />
    <rect x={188} y={640} width={16} height={12} fill={WOOD_D} />
    <rect x={270} y={640} width={16} height={12} fill={WOOD_D} />
    {/* thighs + shins */}
    <rect x={196} y={590} width={140} height={40} rx={18} fill={PANTS} />
    <rect x={302} y={596} width={36} height={66} rx={14} fill={PANTS} />
    <ellipse cx={330} cy={664} rx={30} ry={12} fill={INK} />
    <g transform={`translate(0 ${SIT_DY})`}>
      <WorkerTop reach={0} />
    </g>
  </g>
);

/** Tanaka-san's head, facing left. */
const TanakaHead: React.FC<{ nod: number; unsure: boolean }> = ({ nod, unsure }) => (
  <g transform={`rotate(${nod * 6} 690 300)`}>
    <rect x={676} y={290} width={26} height={36} rx={10} fill={SKIN} />
    <circle cx={688} cy={262} r={50} fill={SKIN} />
    <path d="M640 256 Q642 206 690 206 Q736 208 738 256 Q722 234 690 232 Q658 232 640 256 Z" fill="#D9D9D9" />
    <path d="M738 256 Q744 282 732 296" fill="none" stroke="#D9D9D9" strokeWidth={10} strokeLinecap="round" />
    <path d="M652 266 q6 -5 12 0 M688 266 q6 -5 12 0" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
    {unsure ? (
      <>
        <path d="M660 291 Q673 286 686 292" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
        <path d="M648 247 L664 240 M686 240 L702 247" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      </>
    ) : (
      <path d="M658 288 Q672 297 686 288" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
    )}
  </g>
);

const Chair: React.FC = () => (
  <g>
    <rect x={748} y={300} width={24} height={200} rx={10} fill={WOOD_D} />
    <rect x={604} y={478} width={172} height={24} rx={10} fill={WOOD} />
    <rect x={620} y={500} width={18} height={150} rx={6} fill={WOOD_D} />
    <rect x={748} y={500} width={18} height={150} rx={6} fill={WOOD_D} />
  </g>
);

/** Tanaka-san sitting, facing left; `raise` lifts his hand (calling the worker). */
const TanakaSit: React.FC<{ nod: number; unsure: boolean; raise: boolean }> = ({ nod, unsure, raise }) => (
  <g>
    <rect x={566} y={440} width={150} height={46} rx={22} fill={TROUSER} />
    <rect x={566} y={440} width={40} height={192} rx={18} fill={TROUSER} />
    <ellipse cx={574} cy={638} rx={34} ry={12} fill={INK} />
    <rect x={640} y={316} width={108} height={160} rx={40} fill={CARDI} />
    <path d="M674 320 L690 368 L706 320" fill="#FFFFFF" />
    {raise ? (
      <>
        <path d="M662 352 Q628 330 616 262" fill="none" stroke={CARDI} strokeWidth={28} strokeLinecap="round" />
        <circle cx={614} cy={250} r={17} fill={SKIN} />
      </>
    ) : (
      <>
        <path d="M662 356 Q630 396 590 410" fill="none" stroke={CARDI} strokeWidth={28} strokeLinecap="round" />
        <circle cx={584} cy={412} r={16} fill={SKIN} />
      </>
    )}
    <TanakaHead nod={nod} unsure={unsure} />
  </g>
);

/** Small plain table (between the two), optional empty tray on top. */
const Table: React.FC<{ tray: boolean }> = ({ tray }) => (
  <g>
    <rect x={392} y={500} width={150} height={20} rx={8} fill={WOOD} />
    <rect x={404} y={518} width={16} height={132} rx={6} fill={WOOD_D} />
    <rect x={514} y={518} width={16} height={132} rx={6} fill={WOOD_D} />
    {tray && <Tray x={408} y={482} />}
  </g>
);
/** Plain empty tray (no text). */
const Tray: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect x={x} y={y} width={118} height={20} rx={8} fill="#B9AFA8" />
    <rect x={x + 6} y={y - 4} width={106} height={8} rx={4} fill="#D3CBC4" />
  </g>
);

export const Stage: React.FC<{
  /** 0..1 worker standing → sitting beside Tanaka-san (cross-fade, ~10 frames) */
  sit?: number;
  /** 0..1 tray in the worker's hands → on the table (moves, ~10 frames) */
  tray?: number;
  /** 0..1 worker opacity (0 = away) */
  worker?: number;
  raise?: boolean;
  nod?: number;
  /** Tanaka-san unsure (flat mouth, raised brows) */
  unsure?: boolean;
}> = ({ sit = 1, tray = 1, worker = 1, raise = false, nod = 0, unsure = false }) => {
  // tray: hands (standing worker) → table top
  const tx = 182 + STAND_X + (408 - 182 - STAND_X) * tray;
  const ty = 470 + (482 - 470) * tray - Math.sin(Math.PI * tray) * 30;
  return (
    <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} width={STAGE_W} height={STAGE_H} style={{ overflow: "visible" }}>
      <g transform={`translate(${STAGE_W} 0) scale(-1 1)`}>
        <rect x={0} y={0} width={STAGE_W} height={STAGE_H} rx={40} fill="#FDF0E3" />
        <rect x={0} y={650} width={STAGE_W} height={70} fill="#EAD7C2" />
        <path d="M0 650 H876" stroke="#D9C2A9" strokeWidth={5} />
        <Chair />
        <TanakaSit nod={nod} unsure={unsure} raise={raise} />
        <Table tray={false} />
        {worker > 0.01 && sit < 0.99 && (
          <g opacity={worker * (1 - sit)} transform={`translate(${STAND_X} 0)`}>
            <WorkerStand reach={0} />
          </g>
        )}
        {worker > 0.01 && sit > 0.01 && (
          <g opacity={worker * sit} transform={`translate(${SIT_X} 0)`}>
            <WorkerSit />
          </g>
        )}
        <Tray x={tx} y={ty} />
      </g>
    </svg>
  );
};

/** Screen x (after mirroring) of the worker's head (sitting) and Tanaka-san's head, for balloon tails. */
export const WORKER_HEAD_X = STAGE_W - (244 + SIT_X);
export const TANAKA_HEAD_X = STAGE_W - 688;
/** Screen y (stage coordinates) of the sitting worker's head top. */
export const WORKER_HEAD_TOP = 152 + SIT_DY;
