import React from "react";
import { BRAND } from "../theme";

// Flat cartoon stage for Hari 08 (drawn here, no photos): a plain room, Tanaka-san fully dressed on a plain chair, and a
// flat bath icon on the floor beside him (EMPTY tub + simple grey steam lines; nobody in the tub, no towel, no changing
// room). The care worker (same figure as Hari 02–07, plain shirt, no uniform/logo).
// Hook only: the worker stands and points at the tub (wrong example), Tanaka-san hesitates ("…").
// After that the worker sits on a low stool beside him, hands on the knees.
// Drawn with Tanaka-san on the right, then mirrored as a whole so he sits on the left of the screen.
// viewBox 0 0 876 720.

const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const SKIN = "#F3C9A2";
const HAIR = "#3A2A21";
const SHIRT = "#6F8FAF";
const PANTS = "#4A4E57";
const CARDI = "#C7AE8A";
const TROUSER = "#7E8C99";
const WOOD = "#D9AE7C";
const WOOD_D = "#C59A6A";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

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
    <circle cx={658} cy={264} r={13} fill="none" stroke={INK} strokeWidth={4} />
    <circle cx={694} cy={264} r={13} fill="none" stroke={INK} strokeWidth={4} />
    <path d="M671 264 H681" stroke={INK} strokeWidth={4} />
    <path d="M652 266 q6 -5 12 0 M688 266 q6 -5 12 0" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
    {unsure ? (
      <>
        <path d="M660 291 Q673 286 686 292" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
        <path d="M648 244 L664 248 M686 248 L702 243" stroke={INK} strokeWidth={4} strokeLinecap="round" />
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

/** Tanaka-san sitting, facing left, his hand resting by the tray. */
const TanakaSit: React.FC<{ nod: number; unsure: boolean }> = ({ nod, unsure }) => (
  <g>
    <rect x={566} y={440} width={150} height={46} rx={22} fill={TROUSER} />
    <rect x={566} y={440} width={40} height={192} rx={18} fill={TROUSER} />
    <ellipse cx={574} cy={638} rx={34} ry={12} fill={INK} />
    <rect x={640} y={316} width={108} height={160} rx={40} fill={CARDI} />
    <path d="M674 320 L690 368 L706 320" fill="#FFFFFF" />
    <path d="M662 356 Q630 396 590 410" fill="none" stroke={CARDI} strokeWidth={28} strokeLinecap="round" />
    <circle cx={584} cy={412} r={16} fill={SKIN} />
    <TanakaHead nod={nod} unsure={unsure} />
  </g>
);

/** Flat bath icon on the floor: an EMPTY tub (white with orange rim) + three grey steam lines drifting up. */
const Bath: React.FC<{ steam: number }> = ({ steam }) => (
  <g>
    <rect x={380} y={524} width={172} height={104} rx={30} fill="#FFFFFF" stroke={OD} strokeWidth={8} />
    <rect x={370} y={510} width={192} height={24} rx={12} fill={O} />
    <rect x={398} y={626} width={20} height={20} rx={6} fill={OD} />
    <rect x={514} y={626} width={20} height={20} rx={6} fill={OD} />
    {[0, 1, 2].map((i) => {
      const k = ((steam / 50 + i / 3) % 1 + 1) % 1;
      return (
        <path
          key={i}
          d={`M${420 + i * 46} ${500 - k * 60} q14 -16 0 -32 q-14 -16 0 -32`}
          fill="none"
          stroke="#B9AFA8"
          strokeWidth={9}
          strokeLinecap="round"
          opacity={Math.sin(k * Math.PI) * 0.9}
        />
      );
    })}
  </g>
);

export const Stage: React.FC<{
  /** worker sitting beside the table (after the hook) */
  sit?: boolean;
  /** 0..1 worker pointing at the tub (hook only) */
  reach?: number;
  /** "…" thinking dots above Tanaka-san (frame counter, or < 0 = hidden) */
  dots?: number;
  nod?: number;
  /** Tanaka-san unsure (flat mouth, raised brows) */
  unsure?: boolean;
  /** frame counter for the steam animation */
  steam?: number;
}> = ({ sit = true, reach = 0, dots = -1, nod = 0, unsure = false, steam = 0 }) => (
  <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} width={STAGE_W} height={STAGE_H} style={{ overflow: "visible" }}>
    <g transform={`translate(${STAGE_W} 0) scale(-1 1)`}>
      <rect x={0} y={0} width={STAGE_W} height={STAGE_H} rx={40} fill="#FDF0E3" />
      <rect x={0} y={650} width={STAGE_W} height={70} fill="#EAD7C2" />
      <path d="M0 650 H876" stroke="#D9C2A9" strokeWidth={5} />
      <Chair />
      <TanakaSit nod={nod} unsure={unsure} />
      {sit ? (
        <g transform={`translate(${SIT_X} 0)`}>
          <WorkerSit />
        </g>
      ) : (
        <g transform={`translate(${STAND_X} 0)`}>
          <WorkerStand reach={reach} />
        </g>
      )}
      <Bath steam={steam} />
      {dots >= 0 && (
        <g>
          <ellipse cx={600} cy={150} rx={64} ry={40} fill="#FFFFFF" stroke={O} strokeWidth={5} />
          <circle cx={636} cy={198} r={9} fill="#FFFFFF" stroke={O} strokeWidth={4} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={626 - i * 26} cy={152} r={8} fill={O} opacity={clamp01(((dots / 10) % 4) - i)} />
          ))}
        </g>
      )}
    </g>
  </svg>
);

/** Screen x (after mirroring) of the worker's head (sitting) and Tanaka-san's head, for balloon tails. */
export const WORKER_HEAD_X = STAGE_W - (244 + SIT_X);
export const TANAKA_HEAD_X = STAGE_W - 688;
/** Screen y (stage coordinates) of the sitting worker's head top. */
export const WORKER_HEAD_TOP = 152 + SIT_DY;
