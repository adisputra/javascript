import React from "react";
import { BRAND } from "../theme";

// Flat cartoon stage for Hari 05 (drawn here, no photos): a plain room, Tanaka-san on a plain chair, the care worker
// (plain shirt, no uniform/logo, hands empty at the sides) and a closed door with a one-colour toilet pictogram
// (deep orange, no text). Bystanders in the opening = light-grey faceless shapes. Nothing inside the toilet is shown.
// Drawn with the door on the left, then mirrored as a whole so the door sits on the right of the screen.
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
const CROWD = "#CFC6BF";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const STAGE_W = 876;
export const STAGE_H = 720;

/** Care worker (same figure as Hari 02–04), facing right (towards Tanaka-san); `lean` 0..1 bends to eye level. */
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

/** Tanaka-san's head (same as Hari 02–04), facing left. */
const TanakaHead: React.FC<{ nod: number }> = ({ nod }) => (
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
);

/** Plain chair (Tanaka-san sits facing left). */
const Chair: React.FC = () => (
  <g>
    <rect x={748} y={300} width={24} height={200} rx={10} fill="#C59A6A" />
    <rect x={604} y={478} width={172} height={24} rx={10} fill="#D9AE7C" />
    <rect x={620} y={500} width={18} height={150} rx={6} fill="#C59A6A" />
    <rect x={748} y={500} width={18} height={150} rx={6} fill="#C59A6A" />
  </g>
);

/** Tanaka-san sitting on the chair, facing left. */
const TanakaSit: React.FC<{ nod: number }> = ({ nod }) => (
  <g>
    <rect x={566} y={440} width={150} height={46} rx={22} fill={TROUSER} />
    <rect x={566} y={440} width={40} height={192} rx={18} fill={TROUSER} />
    <ellipse cx={574} cy={638} rx={34} ry={12} fill={INK} />
    <rect x={640} y={316} width={108} height={160} rx={40} fill={CARDI} />
    <path d="M674 320 L690 368 L706 320" fill="#FFFFFF" />
    <path d="M662 356 Q640 410 630 438" fill="none" stroke={CARDI} strokeWidth={28} strokeLinecap="round" />
    <circle cx={628} cy={446} r={16} fill={SKIN} />
    <TanakaHead nod={nod} />
  </g>
);

/** Tanaka-san standing (on his own), facing left. */
const TanakaStand: React.FC<{ nod: number }> = ({ nod }) => (
  <g transform="translate(0 -40)">
    <rect x={656} y={450} width={40} height={232} rx={18} fill={TROUSER} />
    <rect x={696} y={450} width={40} height={232} rx={18} fill={TROUSER} />
    <ellipse cx={664} cy={686} rx={34} ry={12} fill={INK} />
    <ellipse cx={708} cy={686} rx={30} ry={12} fill={INK} />
    <rect x={640} y={316} width={108} height={170} rx={40} fill={CARDI} />
    <path d="M674 320 L690 368 L706 320" fill="#FFFFFF" />
    <path d="M656 352 Q640 420 648 478" fill="none" stroke={CARDI} strokeWidth={28} strokeLinecap="round" />
    <circle cx={648} cy={484} r={16} fill={SKIN} />
    <TanakaHead nod={nod} />
  </g>
);

/** Faceless light-grey bystander shape. */
const Bystander: React.FC<{ x: number; s: number }> = ({ x, s }) => (
  <g transform={`translate(${x} 650) scale(${s})`}>
    <circle cx={0} cy={-300} r={40} fill={CROWD} />
    <rect x={-50} y={-250} width={100} height={170} rx={40} fill={CROWD} />
    <rect x={-40} y={-100} width={34} height={100} rx={14} fill={CROWD} />
    <rect x={6} y={-100} width={34} height={100} rx={14} fill={CROWD} />
  </g>
);

/** Closed door with a one-colour toilet pictogram (deep orange, no text). */
const ToiletDoor: React.FC = () => (
  <g>
    <rect x={24} y={150} width={150} height={500} rx={8} fill="#E3CDB3" stroke="#D2B896" strokeWidth={6} />
    <circle cx={152} cy={410} r={9} fill="#B08F6A" />
    <rect x={44} y={196} width={110} height={96} rx={14} fill="#FFFFFF" stroke={OD} strokeWidth={4} />
    {/* figure 1 */}
    <circle cx={76} cy={218} r={9} fill={OD} />
    <rect x={66} y={230} width={20} height={34} rx={6} fill={OD} />
    <rect x={67} y={260} width={8} height={22} rx={3} fill={OD} />
    <rect x={77} y={260} width={8} height={22} rx={3} fill={OD} />
    {/* divider */}
    <path d="M99 210 V280" stroke={OD} strokeWidth={3} />
    {/* figure 2 */}
    <circle cx={122} cy={218} r={9} fill={OD} />
    <path d="M122 228 L108 266 H136 Z" fill={OD} />
    <rect x={113} y={264} width={8} height={18} rx={3} fill={OD} />
    <rect x={123} y={264} width={8} height={18} rx={3} fill={OD} />
  </g>
);

/** Sound waves from the worker's mouth: big = shouting from afar (wrong), small = quiet voice (right). */
const Waves: React.FC<{ x: number; y: number; big: number; small: number }> = ({ x, y, big, small }) => (
  <g>
    {big > 0.01 &&
      [44, 82, 120].map((r, i) => (
        <path
          key={r}
          d={`M${x + r * 0.5} ${y - r * 0.87} A${r} ${r} 0 0 1 ${x + r * 0.5} ${y + r * 0.87}`}
          fill="none"
          stroke={OD}
          strokeWidth={9}
          strokeLinecap="round"
          opacity={clamp01(big * 3 - i)}
        />
      ))}
    {small > 0.01 &&
      [22, 38].map((r, i) => (
        <path key={r} d={`M${x + r * 0.5} ${y - r * 0.87} A${r} ${r} 0 0 1 ${x + r * 0.5} ${y + r * 0.87}`} fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" opacity={clamp01(small * 2 - i)} />
      ))}
  </g>
);

export const Stage: React.FC<{
  /** worker position: 0 = far (by the door), 1 = close to Tanaka-san */
  near?: number;
  /** 0..1 worker leaning to eye level */
  lean?: number;
  /** "…" thinking dots above Tanaka-san (frame counter, or < 0 = hidden) */
  dots?: number;
  nod?: number;
  /** 0..1 bystanders visible */
  crowd?: number;
  waveBig?: number;
  waveSmall?: number;
  /** Tanaka-san stands up (> 0.5) */
  stand?: number;
  /** 0..1 both walk towards the (closed) door */
  walk?: number;
}> = ({ near = 1, lean = 0, dots = -1, nod = 0, crowd = 0, waveBig = 0, waveSmall = 0, stand = 0, walk = 0 }) => {
  const walking = walk > 0.001;
  const tx = -220 * walk; // Tanaka-san offset
  // walking: Tanaka-san goes first, the worker follows at his side, slightly behind (drawn behind him), facing the door
  const k = clamp01(walk * 3);
  const wx = walking ? (1 - k) * 195 + k * (513 + tx + 30) : 30 + 165 * near; // worker offset
  // mouth (worker facing right), following the lean rotation about (241, 520)
  const a = (lean * 12 * Math.PI) / 180;
  const mx = 241 + 52 * Math.cos(a) + 270 * Math.sin(a) + wx;
  const my = 520 + 52 * Math.sin(a) - 270 * Math.cos(a);
  return (
    <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} width={STAGE_W} height={STAGE_H} style={{ overflow: "visible" }}>
      <g transform={`translate(${STAGE_W} 0) scale(-1 1)`}>
        <rect x={0} y={0} width={STAGE_W} height={STAGE_H} rx={40} fill="#FDF0E3" />
        <rect x={0} y={650} width={STAGE_W} height={70} fill="#EAD7C2" />
        <path d="M0 650 H876" stroke="#D9C2A9" strokeWidth={5} />
        <ToiletDoor />
        {crowd > 0.01 && (
          <g opacity={clamp01(crowd)}>
            <Bystander x={420} s={0.82} />
            <Bystander x={505} s={0.78} />
          </g>
        )}
        {stand <= 0.5 && <Chair />}
        {stand > 0.5 && walk < 0.3 && <Chair />}
        {walking && (
          <g transform={`translate(${241 + wx} 0) scale(-1 1) translate(-241 0)`}>
            <Worker lean={0} />
          </g>
        )}
        <g transform={`translate(${tx} 0)`}>{stand > 0.5 ? <TanakaStand nod={nod} /> : <TanakaSit nod={nod} />}</g>
        {!walking && (
          <g transform={`translate(${wx} 0)`}>
            <Worker lean={lean} />
          </g>
        )}
        {crowd > 0.01 && near < 0.1 && (
          <g opacity={clamp01(crowd)} stroke="#9C918A" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M332 690 H546" strokeDasharray="16 12" />
            <path d="M350 676 L330 690 L350 704 M528 676 L548 690 L528 704" />
          </g>
        )}
        {!walking && <Waves x={mx} y={my} big={waveBig} small={waveSmall} />}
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
};
/** Screen x (stage coordinates, after mirroring) of the worker's head and Tanaka-san's head, for balloon tails. */
export const WORKER_HEAD_X = STAGE_W - (244 + 145);
export const TANAKA_HEAD_X = STAGE_W - 688;
