import React from "react";
import { BRAND } from "../theme";

// Flat cartoon stage for Hari 10 (drawn here, no photos): a plain room, Tanaka-san on a plain chair (sitting upright,
// calm face), a small plain table. The care worker (same figure as Hari 02–09, plain shirt, no uniform/logo/ID card).
// Hook: the worker stands a little away; then walks beside Tanaka-san (`near`, ~10 frames) and sits on a low stool
// (eye level, `sit`, ~10 frames). Plain light-orange knee blanket (no text): folded on the table, then on his lap.
// Ear + sound-wave icon floats between the two (never on Tanaka-san's ear): thin dashed grey = unclear, orange = clear.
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

const FAR_X = -96; // worker offset (standing away, hook)
const STAND_X = 40; // worker offset (standing beside)
const SIT_X = 20; // worker offset (sitting)
const SIT_DY = 112; // torso drop when sitting

/** Upper body of the care worker (torso, head, arms), facing right. `reach` 0..1 raises the right arm (points at the tub). */
const WorkerTop: React.FC<{ reach: number; ang?: number }> = ({ reach, ang }) => (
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
    <g transform={`rotate(${ang ?? -62 * reach} 286 326)`}>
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
const WorkerSit: React.FC<{ ang?: number; lean?: number }> = ({ ang = 0, lean = 0 }) => (
  <g>
    {/* stool */}
    <rect x={176} y={622} width={120} height={20} rx={8} fill={WOOD} />
    <rect x={188} y={640} width={16} height={12} fill={WOOD_D} />
    <rect x={270} y={640} width={16} height={12} fill={WOOD_D} />
    {/* thighs + shins */}
    <rect x={196} y={590} width={140} height={40} rx={18} fill={PANTS} />
    <rect x={302} y={596} width={36} height={66} rx={14} fill={PANTS} />
    <ellipse cx={330} cy={664} rx={30} ry={12} fill={INK} />
    <g transform={`translate(${lean} ${SIT_DY})`}>
      <WorkerTop reach={0} ang={ang} />
    </g>
  </g>
);

/** Tanaka-san's head, facing left. */
const TanakaHead: React.FC<{ nod: number; unsure: boolean; talk: number; smile: number }> = ({ nod, unsure, talk, smile }) => (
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
    ) : talk > 0.05 ? (
      <ellipse cx={672} cy={290} rx={9} ry={2 + 6 * talk} fill={INK} />
    ) : (
      <path d={`M656 287 Q672 ${296 + 6 * smile} 688 287`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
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
const TanakaSit: React.FC<{ nod: number; unsure: boolean; raise: boolean; talk: number; smile: number }> = ({ nod, unsure, raise, talk, smile }) => (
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
    <TanakaHead nod={nod} unsure={unsure} talk={talk} smile={smile} />
  </g>
);

/** Small plain table (between the two). */
const Table: React.FC = () => (
  <g>
    <rect x={392} y={500} width={150} height={20} rx={8} fill={WOOD} />
    <rect x={404} y={518} width={16} height={132} rx={6} fill={WOOD_D} />
    <rect x={514} y={518} width={16} height={132} rx={6} fill={WOOD_D} />
  </g>
);

const BLK = "#F9C08A";
const BLK_D = "#D9843F";
/** Knee blanket at (x, y) top-left, size w x h; `spread` 0 = folded (one fold line), 1 = spread (hem line). */
const Blanket: React.FC<{ show: number; x: number; y: number; w: number; h: number; spread: number }> = ({ show, x, y, w, h, spread }) => {
  if (show <= 0.01) return null;
  return (
    <g opacity={Math.min(1, show * 1.5)} transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={w} height={h} rx={12} fill={BLK} stroke={BLK_D} strokeWidth={4} />
      {spread < 0.5 ? (
        <path d={`M6 ${h / 2} H${w - 6}`} stroke={BLK_D} strokeWidth={3} opacity={1 - 2 * spread} />
      ) : (
        <path d={`M14 ${h - 18} H${w - 14}`} stroke={BLK_D} strokeWidth={3} opacity={2 * spread - 1} strokeDasharray="10 8" />
      )}
    </g>
  );
};

// Hand-over of the blanket (`give` 0..1): reach to the folded blanket on the table, carry it (hand stays on it) to
// Tanaka-san's lap while leaning forward, release, arm back. Arm = 160 px from the shoulder, rest angle 85 deg.
const SH_X = 286 + SIT_X;
const SH_Y = 326 + SIT_DY;
const ARM = Math.hypot(14, 160);
const REST = (Math.atan2(160, 14) * 180) / Math.PI;
const A1 = -67; // pointing at the blanket on the table
const A2 = -84; // pointing at the lap
const LEAN = 60;
const smooth = (v: number) => v * v * (3 - 2 * v);
const seg = (v: number, a: number, b: number) => smooth(Math.min(1, Math.max(0, (v - a) / (b - a))));
const hand = (ang: number, lean: number): [number, number] => {
  const r = ((REST + ang) * Math.PI) / 180;
  return [SH_X + lean + ARM * Math.cos(r), SH_Y + ARM * Math.sin(r)];
};
const OFF_F: [number, number] = [-38, -15];
const OFF_S: [number, number] = [-6, -12];
export const giveState = (give: number) => {
  const p1 = seg(give, 0, 0.3);
  const p2 = seg(give, 0.3, 0.72);
  const p3 = seg(give, 0.78, 1);
  const ang = give < 0.3 ? A1 * p1 : give < 0.78 ? A1 + (A2 - A1) * p2 : A2 * (1 - p3);
  const lean = give < 0.3 ? 0 : give < 0.78 ? LEAN * p2 : LEAN * (1 - p3);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const [h1x, h1y] = hand(A1, 0);
  const [h2x, h2y] = hand(A2, LEAN);
  const start = { x: h1x + OFF_F[0], y: h1y + OFF_F[1], w: 96, h: 28 };
  const end = { x: h2x + OFF_S[0], y: h2y + OFF_S[1], w: 150, h: 112 };
  let bl = start;
  if (give >= 0.3) {
    if (give < 0.78) {
      const [hx, hy] = hand(ang, lean);
      const off = [lerp(OFF_F[0], OFF_S[0], p2), lerp(OFF_F[1], OFF_S[1], p2)];
      bl = { x: hx + off[0], y: hy + off[1], w: lerp(96, 150, p2), h: lerp(28, 112, p2) };
    } else bl = end;
  }
  return { ang, lean, bl, spread: p2 };
};

/** Ear + sound waves between the two (pre-mirror coordinates; waves come from Tanaka-san's side). */
const EarWaves: React.FC<{ show: number; clear: number }> = ({ show, clear }) => {
  if (show <= 0.01) return null;
  const col = clear > 0.5 ? BRAND.orange : "#A89A90";
  return (
    <g opacity={Math.min(1, show * 1.5)}>
      <circle cx={420} cy={390} r={52} fill="#FFFFFF" stroke={col} strokeWidth={5} />
      <g transform="translate(420 390) scale(-1 1) translate(-420 -390)">
        <path d="M402 418 Q392 398 398 380 Q404 354 428 356 Q452 360 448 386 Q446 402 432 408 Q424 412 424 424 Q422 436 410 432" fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" />
        <path d="M418 384 Q422 372 432 378" fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" />
      </g>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${492 + i * 30} ${360 - i * 12} Q${478 + i * 30} 390 ${492 + i * 30} ${420 + i * 12}`}
          fill="none"
          stroke={col}
          strokeWidth={clear > 0.5 ? 9 : 4}
          strokeLinecap="round"
          strokeDasharray={clear > 0.5 ? undefined : "6 9"}
        />
      ))}
    </g>
  );
};

export const Stage: React.FC<{
  /** 0..1 worker standing away → standing beside Tanaka-san (moves, ~10 frames) */
  near?: number;
  /** 0..1 standing beside → sitting on the stool (cross-fade, ~10 frames) */
  sit?: number;
  nod?: number;
  unsure?: boolean;
  /** 0..1 mouth open (talking) */
  talk?: number;
  smile?: number;
  blanket?: number;
  /** 0..1 worker hands the blanket over (table → lap) */
  give?: number;
  ear?: number;
  clear?: number;
}> = ({ near = 1, sit = 1, nod = 0, unsure = false, talk = 0, smile = 0, blanket = 0, give = 0, ear = 0, clear = 0 }) => {
  const sx = FAR_X + (STAND_X - FAR_X) * near;
  const g = giveState(give);
  return (
    <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} width={STAGE_W} height={STAGE_H} style={{ overflow: "visible" }}>
      <g transform={`translate(${STAGE_W} 0) scale(-1 1)`}>
        <rect x={0} y={0} width={STAGE_W} height={STAGE_H} rx={40} fill="#FDF0E3" />
        <rect x={0} y={650} width={STAGE_W} height={70} fill="#EAD7C2" />
        <path d="M0 650 H876" stroke="#D9C2A9" strokeWidth={5} />
        <Chair />
        <TanakaSit nod={nod} unsure={unsure} raise={false} talk={talk} smile={smile} />
        <Table />
        {sit < 0.99 && (
          <g opacity={1 - sit} transform={`translate(${sx} 0)`}>
            <WorkerStand reach={0} />
          </g>
        )}
        {sit > 0.01 && (
          <g opacity={sit} transform={`translate(${SIT_X} 0)`}>
            <WorkerSit ang={g.ang} lean={g.lean} />
          </g>
        )}
        <Blanket show={blanket} x={g.bl.x} y={g.bl.y} w={g.bl.w} h={g.bl.h} spread={g.spread} />
        <EarWaves show={ear} clear={clear} />
      </g>
    </svg>
  );
};

/** Screen x (after mirroring) of the worker's head (sitting / standing away) and Tanaka-san's head, for balloon tails. */
export const WORKER_HEAD_X = STAGE_W - (244 + SIT_X);
export const WORKER_FAR_HEAD_X = STAGE_W - (244 + FAR_X);
export const TANAKA_HEAD_X = STAGE_W - 688;
/** Screen y (stage coordinates) of the sitting worker's head top. */
export const WORKER_HEAD_TOP = 152 + SIT_DY;
