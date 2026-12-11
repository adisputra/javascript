import React from "react";
import { BRAND } from "../theme";

// Flat cartoon stage for Hari 03 (drawn here, no photos): a plain room, a small plain trolley (no logo) with a
// teacup and a glass of water behind the care worker, the care worker (plain shirt, no uniform/logo, hands empty
// while asking) and Tanaka-san sitting on a chair. viewBox 0 0 876 720. Brand orange for effects only; no pink.

const INK = BRAND.ink;
const SKIN = "#F3C9A2";
const HAIR = "#3A2A21";
const SHIRT = "#6F8FAF";
const PANTS = "#4A4E57";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const STAGE_W = 876;
export const STAGE_H = 720;
/** Trolley items (stage coordinates, centre x / top y) — used for the HTML labels above them. */
export const CUP = { x: 104, y: 404 };
export const GLASS = { x: 226, y: 370 };

export type Pose = "rest" | "reach";

/** Care worker, drawn facing right around local x 241 (same figure as Hari 02); `turn` flips to face the trolley. */
const Worker: React.FC<{ pose: Pose }> = ({ pose }) => {
  const S: [number, number] = [286, 326];
  const H: [number, number] = pose === "reach" ? [478, 398] : [300, 486];
  const E: [number, number] = pose === "reach" ? [384, 404] : [306, 410];
  return (
    <g>
      <rect x={203} y={512} width={34} height={150} rx={12} fill={PANTS} />
      <rect x={245} y={512} width={34} height={150} rx={12} fill={PANTS} />
      <ellipse cx={226} cy={664} rx={30} ry={12} fill={INK} />
      <ellipse cx={270} cy={664} rx={30} ry={12} fill={INK} />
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
      <path d={`M${S[0]} ${S[1]} Q${E[0]} ${E[1]} ${H[0]} ${H[1]}`} fill="none" stroke={SHIRT} strokeWidth={34} strokeLinecap="round" />
      <circle cx={H[0]} cy={H[1]} r={21} fill={SKIN} />
    </g>
  );
};

/** Tanaka-san sitting on a plain chair, facing left (towards the worker). */
const Tanaka: React.FC<{ nod: number }> = ({ nod }) => (
  <g>
    {/* chair */}
    <rect x={716} y={330} width={26} height={250} rx={10} fill="#C59A6A" />
    <rect x={590} y={470} width={156} height={30} rx={12} fill="#D9AE7C" />
    <rect x={600} y={500} width={18} height={150} rx={6} fill="#C59A6A" />
    <rect x={718} y={500} width={18} height={150} rx={6} fill="#C59A6A" />
    {/* legs (sitting) */}
    <rect x={566} y={452} width={140} height={46} rx={22} fill="#7E8C99" />
    <rect x={566} y={452} width={40} height={180} rx={18} fill="#7E8C99" />
    <ellipse cx={574} cy={638} rx={34} ry={12} fill={INK} />
    {/* body: cardigan */}
    <rect x={618} y={320} width={108} height={160} rx={40} fill="#C7AE8A" />
    <path d="M652 324 L668 372 L684 324" fill="#FFFFFF" />
    {/* arm resting on lap */}
    <path d="M640 360 Q616 420 598 452" fill="none" stroke="#C7AE8A" strokeWidth={28} strokeLinecap="round" />
    <circle cx={594} cy={458} r={16} fill={SKIN} />
    {/* head */}
    <g transform={`rotate(${nod * 6} 668 300)`}>
      <rect x={654} y={290} width={26} height={36} rx={10} fill={SKIN} />
      <circle cx={666} cy={262} r={50} fill={SKIN} />
      <path d="M618 256 Q620 206 668 206 Q714 208 716 256 Q700 234 668 232 Q636 232 618 256 Z" fill="#D9D9D9" />
      <path d="M716 256 Q722 282 710 296" fill="none" stroke="#D9D9D9" strokeWidth={10} strokeLinecap="round" />
      <circle cx={636} cy={264} r={13} fill="none" stroke={INK} strokeWidth={4} />
      <circle cx={672} cy={264} r={13} fill="none" stroke={INK} strokeWidth={4} />
      <path d="M649 264 H659" stroke={INK} strokeWidth={4} />
      <path d="M630 266 q6 -5 12 0 M666 266 q6 -5 12 0" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
      <path d="M636 288 Q650 297 664 288" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
    </g>
  </g>
);

const Cup: React.FC<{ glow: number; dim: number }> = ({ glow, dim }) => (
  <g opacity={1 - 0.65 * dim}>
    {glow > 0.01 && <ellipse cx={CUP.x} cy={CUP.y + 22} rx={66} ry={50} fill="none" stroke={BRAND.orange} strokeWidth={8} opacity={glow} />}
    {/* steam */}
    <path d={`M${CUP.x - 12} ${CUP.y - 6} q-10 -14 0 -26 M${CUP.x + 8} ${CUP.y - 6} q-10 -14 0 -26`} fill="none" stroke="#C9B9AA" strokeWidth={5} strokeLinecap="round" />
    {/* yunomi (Japanese teacup) */}
    <path d={`M${CUP.x - 34} ${CUP.y} H${CUP.x + 34} L${CUP.x + 28} ${CUP.y + 52} Q${CUP.x} ${CUP.y + 60} ${CUP.x - 28} ${CUP.y + 52} Z`} fill="#E9DCC8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={CUP.x} cy={CUP.y} rx={34} ry={7} fill="#9C7A3C" stroke={INK} strokeWidth={4} />
    <path d={`M${CUP.x - 30} ${CUP.y + 22} H${CUP.x + 30}`} stroke="#B99E7A" strokeWidth={5} />
  </g>
);

const Glass: React.FC<{ dim: number }> = ({ dim }) => (
  <g opacity={1 - 0.65 * dim}>
    <path d={`M${GLASS.x - 26} ${GLASS.y} H${GLASS.x + 26} L${GLASS.x + 20} ${GLASS.y + 86} H${GLASS.x - 20} Z`} fill="#EAF4FB" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d={`M${GLASS.x - 23} ${GLASS.y + 24} H${GLASS.x + 23} L${GLASS.x + 20} ${GLASS.y + 86} H${GLASS.x - 20} Z`} fill="#BFDDF2" />
    <path d={`M${GLASS.x - 14} ${GLASS.y + 34} V${GLASS.y + 74}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
  </g>
);

/** Plain two-shelf trolley (no logo). */
const Trolley: React.FC = () => (
  <g>
    <rect x={40} y={456} width={240} height={18} rx={8} fill="#B7A595" stroke={INK} strokeWidth={4} />
    <rect x={40} y={572} width={240} height={16} rx={8} fill="#B7A595" stroke={INK} strokeWidth={4} />
    <rect x={50} y={466} width={12} height={160} fill="#9C8B7C" />
    <rect x={258} y={466} width={12} height={160} fill="#9C8B7C" />
    <path d="M270 456 Q300 440 296 416" fill="none" stroke="#9C8B7C" strokeWidth={10} strokeLinecap="round" />
    <circle cx={60} cy={640} r={14} fill={INK} />
    <circle cx={262} cy={640} r={14} fill={INK} />
  </g>
);

export const Stage: React.FC<{
  pose?: Pose;
  /** 0..1 worker turned to the trolley */
  turn?: number;
  /** show trolley items */
  items?: boolean;
  /** tea highlight / water dim (confirmation) */
  pick?: number;
  /** "…" thinking dots above Tanaka-san (frame counter, or < 0 = hidden) */
  dots?: number;
  nod?: number;
}> = ({ pose = "rest", turn = 0, items = true, pick = 0, dots = -1, nod = 0 }) => {
  const flipped = turn > 0.5;
  // worker stands at stage x 300..430, facing right; flipped = facing the trolley (left)
  const workerT = flipped ? "translate(602 0) scale(-1 1)" : "translate(120 0)";
  return (
    <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} width={STAGE_W} height={STAGE_H} style={{ overflow: "visible" }}>
      <rect x={0} y={0} width={STAGE_W} height={STAGE_H} rx={40} fill="#FDF0E3" />
      <rect x={0} y={650} width={STAGE_W} height={70} fill="#EAD7C2" />
      <path d="M0 650 H876" stroke="#D9C2A9" strokeWidth={5} />
      {/* plain window */}
      <rect x={520} y={70} width={240} height={150} rx={10} fill="#DCEAF5" stroke="#BFD0DF" strokeWidth={6} />
      <path d="M640 70 V220" stroke="#BFD0DF" strokeWidth={6} />
      <Trolley />
      {items && (
        <>
          <Cup glow={pick} dim={0} />
          <Glass dim={pick} />
        </>
      )}
      <Tanaka nod={nod} />
      <g transform={workerT}>
        <Worker pose={flipped ? pose : "rest"} />
      </g>
      {dots >= 0 && (
        <g>
          <ellipse cx={596} cy={168} rx={64} ry={40} fill="#FFFFFF" stroke={BRAND.orange} strokeWidth={5} />
          <circle cx={624} cy={216} r={9} fill="#FFFFFF" stroke={BRAND.orange} strokeWidth={4} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={570 + i * 26} cy={170} r={8} fill={BRAND.orange} opacity={clamp01(((dots / 10) % 4) - i)} />
          ))}
        </g>
      )}
    </svg>
  );
};
