import React from "react";
import { BRAND } from "../theme";

// Flat cartoon stage for Hari 02 (drawn here, no photos): a plain room door, the care worker (plain shirt, no
// uniform, logo or facility name) and Tanaka-san inside the room (seen only when the door is open).
// viewBox 0 0 876 720 (stage). Brand orange only for effects; no pink.

const INK = BRAND.ink;
const SKIN = "#F3C9A2";
const HAIR = "#3A2A21";
const SHIRT = "#6F8FAF";
const PANTS = "#4A4E57";
const DOOR = "#EED7BC";
const FRAME = "#D4B48F";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const STAGE_W = 876;
export const STAGE_H = 720;
const HANDLE: [number, number] = [512, 372];

export type HandPose = "hover" | "knock" | "rest" | "handle";

/** Front (right) hand position for each pose; `hit` 0..1 = knuckles on the door during a knock. */
const handAt = (pose: HandPose, hit: number): [number, number] => {
  if (pose === "hover") return [446, 378];
  if (pose === "knock") return [470 + 20 * hit, 250];
  if (pose === "handle") return [HANDLE[0] - 4, HANDLE[1] + 6];
  return [300, 486];
};

const Worker: React.FC<{ pose: HandPose; hit: number }> = ({ pose, hit }) => {
  const S: [number, number] = [286, 326];
  const H = handAt(pose, hit);
  // elbow: below the middle of shoulder→hand
  const mx = (S[0] + H[0]) / 2;
  const my = (S[1] + H[1]) / 2;
  const dx = H[0] - S[0];
  const dy = H[1] - S[1];
  const len = Math.hypot(dx, dy) || 1;
  const bend = pose === "rest" ? 18 : 34;
  const E: [number, number] = [mx - (dy / len) * -bend * 0.4, my + (dx / len) * bend * 0.6];
  return (
    <g>
      {/* legs + shoes */}
      <rect x={203} y={512} width={34} height={150} rx={12} fill={PANTS} />
      <rect x={245} y={512} width={34} height={150} rx={12} fill={PANTS} />
      <ellipse cx={226} cy={664} rx={30} ry={12} fill={INK} />
      <ellipse cx={270} cy={664} rx={30} ry={12} fill={INK} />
      {/* back arm */}
      <path d="M196 330 Q170 410 186 488" fill="none" stroke={SHIRT} strokeWidth={34} strokeLinecap="round" />
      <circle cx={187} cy={494} r={19} fill={SKIN} />
      {/* torso (plain shirt) */}
      <rect x={178} y={292} width={126} height={236} rx={44} fill={SHIRT} />
      <path d="M224 296 L241 330 L258 296" fill="none" stroke="#5A7896" strokeWidth={6} strokeLinejoin="round" />
      {/* neck + head */}
      <rect x={228} y={262} width={28} height={40} rx={10} fill={SKIN} />
      <circle cx={244} cy={222} r={62} fill={SKIN} />
      {/* hair: short bob, facing right */}
      <path d="M182 226 Q178 150 246 152 Q306 154 308 206 Q280 186 250 190 Q222 194 214 236 L212 284 Q186 272 182 226 Z" fill={HAIR} />
      {/* face */}
      <circle cx={282} cy={222} r={6.5} fill={INK} />
      <path d="M276 250 Q288 258 298 248" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={226} cy={232} rx={10} ry={14} fill="#E9B48C" />
      {/* front arm */}
      <path d={`M${S[0]} ${S[1]} Q${E[0]} ${E[1]} ${H[0]} ${H[1]}`} fill="none" stroke={SHIRT} strokeWidth={34} strokeLinecap="round" />
      <circle cx={H[0]} cy={H[1]} r={21} fill={SKIN} />
      {pose === "knock" && <path d={`M${H[0] + 4} ${H[1] - 12} q10 0 10 10`} fill="none" stroke="#E9B48C" strokeWidth={4} strokeLinecap="round" />}
    </g>
  );
};

const Tanaka: React.FC<{ wave: number }> = ({ wave }) => {
  const a = Math.sin(wave * Math.PI * 2) * 10;
  return (
    <g>
      {/* bed with blanket */}
      <rect x={520} y={470} width={250} height={120} rx={18} fill="#C9D6E3" />
      <rect x={520} y={452} width={250} height={34} rx={14} fill="#E4ECF4" />
      {/* body: cardigan */}
      <rect x={566} y={322} width={112} height={160} rx={40} fill="#C7AE8A" />
      <path d="M606 326 L622 380 L638 326" fill="#FFFFFF" />
      {/* waving arm */}
      <g transform={`rotate(${a} 668 352)`}>
        <path d="M668 352 Q712 330 712 286" fill="none" stroke="#C7AE8A" strokeWidth={28} strokeLinecap="round" />
        <circle cx={712} cy={278} r={17} fill={SKIN} />
      </g>
      {/* head */}
      <rect x={608} y={292} width={26} height={36} rx={10} fill={SKIN} />
      <circle cx={621} cy={262} r={50} fill={SKIN} />
      <path d="M572 258 Q574 208 622 208 Q668 210 670 256 Q656 236 622 234 Q590 234 572 258 Z" fill="#D9D9D9" />
      <path d="M572 258 Q566 282 578 296 M670 256 Q676 282 664 296" fill="none" stroke="#D9D9D9" strokeWidth={10} strokeLinecap="round" />
      {/* glasses, eyes, smile */}
      <circle cx={603} cy={264} r={13} fill="none" stroke={INK} strokeWidth={4} />
      <circle cx={639} cy={264} r={13} fill="none" stroke={INK} strokeWidth={4} />
      <path d="M616 264 H626" stroke={INK} strokeWidth={4} />
      <path d="M597 266 q6 -5 12 0 M633 266 q6 -5 12 0" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
      <path d="M606 288 Q621 298 636 288" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
    </g>
  );
};

/** Knock effect: two arcs + "コンコン" at the knock point. */
const KnockFx: React.FC<{ t: number }> = ({ t }) => {
  if (t <= 0.01) return null;
  const o = clamp01(t);
  return (
    <g opacity={o}>
      {[0, 1].map((i) => (
        <path key={i} d={`M${530 + i * 22} ${206 - i * 8} q${18 + i * 6} ${44 + i * 6} 0 ${92 + i * 16}`} fill="none" stroke={BRAND.orange} strokeWidth={7} strokeLinecap="round" />
      ))}
      <text x={548} y={150} fontSize={44} fontWeight={900} fill={BRAND.orangeDeep} stroke="#FFFFFF" strokeWidth={10} paintOrder="stroke" fontFamily='"Noto Sans JP", sans-serif'>
        コンコン
      </text>
    </g>
  );
};

export const Stage: React.FC<{
  pose: HandPose;
  /** knuckle contact 0..1 */
  hit?: number;
  /** knock effect opacity */
  knockFx?: number;
  /** 0 closed .. 1 open */
  open?: number;
  /** "stop" marks between hand and handle (opening shot) */
  hold?: number;
  wave?: number;
}> = ({ pose, hit = 0, knockFx = 0, open = 0, hold = 0, wave = 0 }) => {
  const o = clamp01(open);
  const panelW = 266 * (1 - 0.82 * o);
  return (
    <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} width={STAGE_W} height={STAGE_H} style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="h02room">
          <rect x={492} y={52} width={266} height={598} />
        </clipPath>
      </defs>
      {/* wall + floor */}
      <rect x={0} y={0} width={STAGE_W} height={STAGE_H} rx={40} fill="#FDF0E3" />
      <rect x={0} y={650} width={STAGE_W} height={70} fill="#EAD7C2" />
      <path d="M0 650 H876" stroke="#D9C2A9" strokeWidth={5} />
      {/* door frame */}
      <rect x={478} y={38} width={294} height={614} rx={6} fill={FRAME} stroke={INK} strokeWidth={5} />
      {/* room behind the door (visible when open) */}
      <g clipPath="url(#h02room)">
        <rect x={492} y={52} width={266} height={598} fill="#FFF6EC" />
        <rect x={560} y={96} width={150} height={110} rx={8} fill="#DCEAF5" stroke="#BFD0DF" strokeWidth={6} />
        {o > 0.05 && (
          <g opacity={clamp01(o * 1.4)}>
            <Tanaka wave={wave} />
          </g>
        )}
      </g>
      {/* door panel (plain), opens inward towards the right hinge */}
      <g>
        <rect x={758 - panelW} y={52} width={panelW} height={598} fill={DOOR} stroke={INK} strokeWidth={4} />
        {o < 0.6 && (
          <g opacity={1 - o / 0.6}>
            <rect x={758 - panelW + 28 * (1 - o)} y={92} width={panelW - 56 * (1 - o)} height={226} rx={8} fill="none" stroke="#D9BC9A" strokeWidth={5} />
            <rect x={758 - panelW + 28 * (1 - o)} y={352} width={panelW - 56 * (1 - o)} height={262} rx={8} fill="none" stroke="#D9BC9A" strokeWidth={5} />
            {/* lever handle */}
            <rect x={758 - panelW + 8} y={340} width={22} height={62} rx={6} fill="#B9A48C" stroke={INK} strokeWidth={3} />
            <path d={`M${758 - panelW + 19} ${HANDLE[1]} h40`} stroke="#8C7A68" strokeWidth={13} strokeLinecap="round" />
          </g>
        )}
      </g>
      <Worker pose={pose} hit={hit} />
      {/* holding back: two short lines between hand and handle */}
      {hold > 0.01 && (
        <g opacity={clamp01(hold)} stroke={BRAND.orange} strokeWidth={7} strokeLinecap="round">
          <path d="M478 350 v-20 M478 406 v20" />
          <path d="M466 342 l-12 -14 M466 414 l-12 14" />
        </g>
      )}
      <KnockFx t={knockFx} />
    </svg>
  );
};

/** Small red danger icon (fall / call for help → go in now). */
export const DangerIcon: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg viewBox="-50 -50 100 100" width={size} height={size} style={{ flexShrink: 0 }}>
    <path d="M0 -42 L42 32 H-42 Z" fill={BRAND.red} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M0 -16 V8" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
    <circle cx={0} cy={21} r={5.5} fill="#FFFFFF" />
  </svg>
);
