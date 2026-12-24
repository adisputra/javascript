import React from "react";
import { CLAY_BG, SUNKEN, clayTones } from "./look";

// Claymorphism figure for the "clay" look (videos 77–107). Own drawing, reusable with parameters.
// Chibi proportions (big round head, short plump body, thick rounded limbs, round hands), soft radial gradients
// with a light top-left, a soft highlight and a contact shadow. Respectful: upright, smiling, no caricature
// (no hunched back, no wrinkles, no cane unless asked). No uniform (plain shirt / cardigan), no name tags.
// Coordinates: feet on y = 0, centred on x = 0; standing ≈ 315 units tall, seated ≈ 265.
// Cheap to render: gradients + plain shapes only (no filter, no overflow tricks).

export type PersonRole = "elder" | "staff";
export type PersonSex = "m" | "f";
export type PersonPose = "stand" | "sit" | "wheelchair" | "bust";
export type PersonHand = "none" | "point" | "clipboard" | "support" | "wave";
export type HairStyle = "short" | "bob" | "bun" | "side";

export type ClayPersonProps = {
  role?: PersonRole;
  sex?: PersonSex;
  pose?: PersonPose;
  hand?: PersonHand;
  /** 1 = looking/pointing to the right, -1 = to the left. */
  facing?: 1 | -1;
  hair?: HairStyle;
  hairColor?: string;
  shirt?: string;
  pants?: string;
  glasses?: boolean;
  /** 0 = calm, 1 = big smile. */
  smile?: number;
  /** Walking phase (radians); undefined = standing still. */
  step?: number;
  /** Orange ring on an elbow ("check this spot"), no wound drawn. true = the facing-side arm;
   * "right" / "left" = the person's own right / left elbow (figure faces the viewer: right elbow = screen left). */
  elbowMark?: boolean | "right" | "left";
};

const SKIN = "#F5CDA8";
const EYE = "#3B2A22";
const LINE = "#5A4A42";
const SHOE = "#5E4C42";
const WOOD = "#C9A27A";
const FRAME = "#7C828C";

const gid = (c: string) => "cp-" + c.replace("#", "").toUpperCase();
/** One clay gradient per colour (same id = same content, safe to repeat across figures). */
const Grad: React.FC<{ c: string }> = ({ c }) => {
  const { light, dark } = clayTones(c);
  return (
    <radialGradient id={gid(c)} cx="0.34" cy="0.26" r="0.9">
      <stop offset="0" stopColor={light} />
      <stop offset="0.5" stopColor={c} />
      <stop offset="1" stopColor={dark} />
    </radialGradient>
  );
};
const f = (c: string) => `url(#${gid(c)})`;

const defaults = (p: ClayPersonProps) => {
  const elder = (p.role ?? "elder") === "elder";
  const sex = p.sex ?? "f";
  return {
    elder,
    sex,
    hair: p.hair ?? (elder ? (sex === "f" ? "bun" : "side") : sex === "f" ? "bob" : "short"),
    hairColor: p.hairColor ?? (elder ? "#D9D5D0" : "#3A2A21"),
    shirt: p.shirt ?? (elder ? "#C7AE8A" : "#6F8FAF"),
    pants: p.pants ?? (elder ? "#7E8C99" : "#4A4E57"),
  };
};

/** Arm: capsule from the shoulder (sx, sy), rotated by `a` degrees (0 = straight down, + = toward −x), hand at the end. */
const Arm: React.FC<{ sx: number; sy: number; a: number; len: number; c: string; finger?: boolean; mark?: boolean }> = ({ sx, sy, a, len, c, finger, mark }) => (
  <g transform={`rotate(${a} ${sx} ${sy})`}>
    <rect x={sx - 16} y={sy - 16} width={32} height={len + 16} rx={16} fill={f(c)} />
    {mark && <circle cx={sx} cy={sy + len * 0.55} r={14} fill="none" stroke="#E8590C" strokeWidth={6} />}
    {finger && <rect x={sx - 6} y={sy + len} width={12} height={30} rx={6} fill={f(SKIN)} />}
    <circle cx={sx} cy={sy + len + 4} r={18} fill={f(SKIN)} />
  </g>
);

const Hair: React.FC<{ style: HairStyle; c: string; part: "back" | "front"; hy: number; dx: number }> = ({ style, c, part, hy, dx }) => {
  if (part === "back") {
    if (style === "bob") return <rect x={-86} y={hy - 66} width={172} height={122} rx={62} fill={f(c)} />;
    if (style === "bun") return <circle cx={-dx * 2} cy={hy - 66} r={28} fill={f(c)} />;
    return null;
  }
  // front: a cap over the top of the head with a soft fringe
  const fringe =
    style === "short"
      ? `M-68 ${hy + 2} Q-70 ${hy - 72} 0 ${hy - 74} Q70 ${hy - 72} 68 ${hy + 2} Q60 ${hy - 26} ${30 + dx} ${hy - 30} Q${4 + dx} ${hy - 18} ${-20 + dx} ${hy - 30} Q-56 ${hy - 30} -68 ${hy + 2} Z`
      : style === "side"
        ? `M-68 ${hy + 4} Q-72 ${hy - 72} 0 ${hy - 72} Q70 ${hy - 70} 68 ${hy + 2} Q62 ${hy - 30} ${20 + dx} ${hy - 34} Q${-20 + dx} ${hy - 40} -40 ${hy - 26} Q-62 ${hy - 14} -68 ${hy + 4} Z`
        : `M-72 ${hy + 12} Q-74 ${hy - 72} 0 ${hy - 74} Q74 ${hy - 72} 72 ${hy + 12} Q66 ${hy - 22} ${36 + dx} ${hy - 30} Q${dx} ${hy - 12} ${-30 + dx} ${hy - 32} Q-64 ${hy - 24} -72 ${hy + 12} Z`;
  return <path d={fringe} fill={f(c)} />;
};

/** The figure (an SVG <g>). Put it inside an <svg>; feet at (0, 0). */
export const ClayPerson: React.FC<ClayPersonProps> = (p) => {
  const d = defaults(p);
  const facing = p.facing ?? 1;
  const smile = p.smile ?? 0.7;
  const hand = p.hand ?? "none";
  const pose = p.pose ?? "stand";
  const walking = p.step !== undefined;
  const swing = walking ? Math.sin(p.step!) * 12 : 0;
  const bob = walking ? Math.abs(Math.cos(p.step!)) * -4 : 0;
  const seated = pose === "sit" || pose === "wheelchair";
  // body anchor: y of the hips
  const hip = seated ? -112 : -74;
  const lift = seated ? -40 : 0;
  const hy = -232 + lift + bob; // head centre
  const ty = -178 + lift + bob; // torso top
  const dx = facing * 7; // face turned a little toward `facing`
  const sh = ty + 22; // shoulder y
  const colors = [SKIN, d.hairColor, d.shirt, d.pants, SHOE, WOOD, FRAME, "#FFFFFF", "#FBF2DC"];
  const near = facing; // side of the "action" arm
  // screen side (−1 left / +1 right) of the marked elbow
  const markSide = p.elbowMark === "right" ? -1 : p.elbowMark === "left" ? 1 : p.elbowMark ? near : 0;
  const armA = (side: 1 | -1): { a: number; len: number; finger?: boolean } => {
    const act = side === near;
    if (hand === "point" && act) return { a: -side * 128, len: 64, finger: true };
    if (hand === "wave" && act) return { a: -side * 136, len: 58 };
    if (hand === "support" && act) return { a: -side * 72, len: 74 };
    if (hand === "clipboard") return { a: side * 28, len: 46 };
    if (seated) return { a: side * 18, len: 52 };
    return { a: -side * 10 + (walking ? side * swing * 0.6 : 0), len: 64 };
  };
  return (
    <g>
      <defs>
        {colors.map((c) => (
          <Grad key={c} c={c} />
        ))}
      </defs>
      {/* contact shadow */}
      {pose !== "bust" && <ellipse cx={pose === "wheelchair" ? -facing * 20 : 0} cy={2} rx={pose === "wheelchair" ? 130 : 78} ry={9} fill="rgba(120,80,50,0.22)" />}

      {pose === "wheelchair" && <WheelBack facing={facing} />}
      {pose === "sit" && <ChairBack />}
      {pose === "wheelchair" && <rect x={-70} y={-262} width={140} height={150} rx={30} fill={f(FRAME)} />}

      <Hair style={d.hair as HairStyle} c={d.hairColor} part="back" hy={hy} dx={dx} />

      {/* legs */}
      {pose === "stand" &&
        ([-1, 1] as const).map((s) => (
          <g key={s} transform={`rotate(${s * swing} ${s * 22} ${hip})`}>
            <rect x={s * 22 - 19} y={hip - 10} width={38} height={-hip - 4} rx={19} fill={f(d.pants)} />
            <ellipse cx={s * 22 + facing * 5} cy={-12} rx={27} ry={15} fill={f(SHOE)} />
          </g>
        ))}
      {seated && (
        <g>
          {pose === "sit" && <rect x={-80} y={-128} width={160} height={24} rx={12} fill={f(WOOD)} />}
          {pose === "sit" && [-62, 62].map((x) => <rect key={x} x={x - 8} y={-110} width={16} height={108} rx={8} fill={f(WOOD)} />)}
          {pose === "wheelchair" ? (
            <g>
              {/* seat (front edge visible below the lap) */}
              <rect x={-80} y={hip + 2} width={160} height={26} rx={12} fill={f(FRAME)} />
              {/* lap: thighs seen end-on */}
              <rect x={-60} y={hip - 30} width={120} height={40} rx={20} fill={f(d.pants)} />
              {/* frame legs down to the footrest */}
              {[-1, 1].map((s) => (
                <rect key={`f${s}`} x={s * 52 - 6} y={hip + 20} width={12} height={-hip - 46} rx={6} fill={f(FRAME)} />
              ))}
              {[-1, 1].map((s) => (
                <g key={s}>
                  {/* shin from the knee to the footrest */}
                  <rect x={s * 26 - 16} y={hip + 14} width={32} height={-hip - 56} rx={16} fill={f(d.pants)} />
                  {/* knee toward the viewer */}
                  <circle cx={s * 26} cy={hip + 12} r={22} fill={f(d.pants)} />
                  <ellipse cx={s * 26 + facing * 3} cy={-40} rx={24} ry={13} fill={f(SHOE)} />
                </g>
              ))}
              {/* footrest */}
              <rect x={-70} y={-30} width={140} height={14} rx={7} fill={f(FRAME)} />
            </g>
          ) : (
            <g>
              <rect x={-58} y={hip - 30} width={116} height={46} rx={23} fill={f(d.pants)} />
              {[-1, 1].map((s) => (
                <g key={s}>
                  <rect x={s * 24 - 18} y={hip - 4} width={36} height={-hip - 10} rx={18} fill={f(d.pants)} />
                  <ellipse cx={s * 24 + facing * 4} cy={-12} rx={25} ry={14} fill={f(SHOE)} />
                </g>
              ))}
            </g>
          )}
        </g>
      )}

      {/* back arm (behind the torso when it is not the action arm) */}
      {pose !== "bust" && (() => {
        const s = -near as 1 | -1;
        const a = armA(s);
        // a marked back arm is drawn in front of the torso (below) so the ring stays visible
        return hand === "clipboard" || markSide === s ? null : <Arm sx={s * 46} sy={sh} c={d.shirt} {...a} />;
      })()}

      {/* torso */}
      <rect x={-54} y={ty} width={108} height={pose === "bust" ? 90 : hip - ty + 12} rx={46} fill={f(d.shirt)} />
      {d.elder ? (
        // cardigan: light inner shirt + two buttons
        <g>
          <path d={`M-14 ${ty + 4} L0 ${ty + 44} L14 ${ty + 4} Z`} fill="#FBF2DC" />
          <circle cx={0} cy={ty + 60} r={4.5} fill={LINE} opacity={0.55} />
          <circle cx={0} cy={ty + 80} r={4.5} fill={LINE} opacity={0.55} />
        </g>
      ) : (
        // plain polo collar
        <path d={`M-22 ${ty + 2} L0 ${ty + 26} L22 ${ty + 2}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {/* soft highlight on the torso */}
      <ellipse cx={-24} cy={ty + 26} rx={16} ry={10} fill="#FFFFFF" opacity={0.22} />

      {/* marked back arm: in front, hanging slightly outward so the elbow shows beside the torso */}
      {pose !== "bust" && hand !== "clipboard" && markSide === -near && (
        <Arm sx={-near * 46} sy={sh} c={d.shirt} a={near * 12} len={seated ? 56 : 64} mark />
      )}
      {/* front arm(s) */}
      {pose !== "bust" && hand !== "clipboard" && <Arm sx={near * 46} sy={sh} c={d.shirt} {...armA(near as 1 | -1)} mark={markSide === near} />}
      {pose !== "bust" && hand === "clipboard" && (
        <g>
          {([-1, 1] as const).map((s) => (
            <Arm key={s} sx={s * 46} sy={sh} c={d.shirt} {...armA(s)} mark={markSide === s} />
          ))}
          <g transform={`translate(${facing * 6} ${sh + 18})`}>
            <rect x={-40} y={0} width={80} height={96} rx={12} fill={f(WOOD)} />
            <rect x={-30} y={14} width={60} height={74} rx={6} fill="#FFFFFF" />
            {[30, 46, 62].map((y) => (
              <rect key={y} x={-22} y={y} width={y === 62 ? 28 : 44} height={6} rx={3} fill="#C9BDB3" />
            ))}
            <rect x={-16} y={-6} width={32} height={16} rx={6} fill={f(FRAME)} />
          </g>
          {([-1, 1] as const).map((s) => (
            <circle key={s} cx={s * 40 + facing * 6} cy={sh + 66} r={17} fill={f(SKIN)} />
          ))}
        </g>
      )}
      {pose === "wheelchair" && <WheelFront facing={facing} />}

      {/* head */}
      {d.hair !== "bob" &&
        [-1, 1].map((s) => <circle key={s} cx={s * 66 + dx * 0.4} cy={hy + 6} r={13} fill={f(SKIN)} />)}
      <ellipse cx={0} cy={hy} rx={68} ry={64} fill={f(SKIN)} />
      <Hair style={d.hair as HairStyle} c={d.hairColor} part="front" hy={hy} dx={dx} />
      {/* face */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={dx + s * 22} cy={hy + 8} rx={7.5} ry={9.5} fill={EYE} />
          <circle cx={dx + s * 22 + 2.5} cy={hy + 4} r={2.6} fill="#FFFFFF" />
          <path d={`M${dx + s * 22 - 9} ${hy - 10} Q${dx + s * 22} ${hy - 15} ${dx + s * 22 + 9} ${hy - 10}`} fill="none" stroke={d.elder ? "#A89C93" : d.hairColor} strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={dx + s * 38} cy={hy + 26} rx={11} ry={6.5} fill="#F2A274" opacity={0.42} />
        </g>
      ))}
      <ellipse cx={dx} cy={hy + 20} rx={4.5} ry={3.5} fill="#E3A983" />
      <path d={`M${dx - 13} ${hy + 31} Q${dx} ${hy + 33 + 10 * smile} ${dx + 13} ${hy + 31}`} fill="none" stroke={LINE} strokeWidth={4.5} strokeLinecap="round" />
      {p.glasses && (
        <g fill="none" stroke={LINE} strokeWidth={4}>
          <circle cx={dx - 22} cy={hy + 8} r={15} />
          <circle cx={dx + 22} cy={hy + 8} r={15} />
          <path d={`M${dx - 7} ${hy + 6} Q${dx} ${hy + 2} ${dx + 7} ${hy + 6}`} />
        </g>
      )}
      {/* soft gloss on the head */}
      <ellipse cx={-30} cy={hy - 36} rx={18} ry={10} fill="#FFFFFF" opacity={0.28} transform={`rotate(-24 -30 ${hy - 36})`} />
    </g>
  );
};

const ChairBack: React.FC = () => <rect x={-72} y={-250} width={144} height={140} rx={34} fill={f(WOOD)} />;

/** Big wheel behind, on the side opposite to `facing` (reads as a wheelchair seen slightly from the side). */
const WheelBack: React.FC<{ facing: 1 | -1 }> = ({ facing }) => {
  const cx = -facing * 62;
  return (
    <g>
      <rect x={-facing * 60 - 6} y={-292} width={12} height={60} rx={6} fill={f(FRAME)} />
      <circle cx={cx} cy={-82} r={80} fill="none" stroke="#5B606A" strokeWidth={14} />
      <circle cx={cx} cy={-82} r={64} fill="none" stroke="#A9AEB6" strokeWidth={5} />
      {[0, 60, 120].map((a) => (
        <line key={a} x1={cx - 62 * Math.cos((a * Math.PI) / 180)} y1={-82 - 62 * Math.sin((a * Math.PI) / 180)} x2={cx + 62 * Math.cos((a * Math.PI) / 180)} y2={-82 + 62 * Math.sin((a * Math.PI) / 180)} stroke="#A9AEB6" strokeWidth={3} />
      ))}
      <circle cx={cx} cy={-82} r={12} fill={f(FRAME)} />
    </g>
  );
};
/** Armrest + small front caster. */
const WheelFront: React.FC<{ facing: 1 | -1 }> = ({ facing }) => (
  <g>
    <rect x={-84} y={-150} width={22} height={70} rx={11} fill={f(FRAME)} />
    <rect x={62} y={-150} width={22} height={70} rx={11} fill={f(FRAME)} />
    <circle cx={facing * 70} cy={-14} r={13} fill="#5B606A" />
  </g>
);

/** Round avatar (head and shoulders) for quiz cards: a sunken cream disc with the bust inside. */
export const ClayAvatar: React.FC<{ size?: number; person: ClayPersonProps }> = ({ size = 130, person }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: CLAY_BG, boxShadow: SUNKEN, overflow: "hidden", flexShrink: 0 }}>
    <svg width={size} height={size} viewBox="-92 -314 184 184">
      <ClayPerson {...person} pose="bust" />
    </svg>
  </div>
);
