import React from "react";
import { BRAND, FONT } from "../theme";

// Flat illustrations for video 36 (質問の技法と傾聴). No photos of people or facilities.
// Orange palette only (no pink anywhere, also no pink cheeks). Red only for the なぜ warning,
// green only for "correct".
const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const SKIN = "#FFE1C9";
const HAIR_GREY = "#DDD5CE";
const HAIR_DARK = "#4A3A32";
const LIGHT = "#FFF0E6";
const GREY = "#CED4DA";
const sw = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const box = (size: number, w: number, h: number) => ({ width: size, height: (size * h) / w, style: { overflow: "visible" as const, flexShrink: 0 } });

// ---------- people ----------
export type Mood = "tense" | "calm" | "smile";

/** Elderly person bust (mascot style, grey hair). `mood`: tense = frown + sweat, calm, smile. */
export const Elder: React.FC<{ size?: number; mood?: Mood; mouthDots?: boolean }> = ({ size = 200, mood = "calm", mouthDots }) => (
  <svg viewBox="0 0 200 200" {...box(size, 200, 200)}>
    <circle cx={100} cy={100} r={96} fill={LIGHT} stroke={INK} strokeWidth={6} />
    <path d="M30 200 Q30 138 100 138 Q170 138 170 200 Z" fill={O} {...sw} />
    <path d="M78 140 L100 168 L122 140" fill="#FFFFFF" {...sw} strokeWidth={5} />
    <circle cx={100} cy={88} r={48} fill={SKIN} {...sw} />
    <path d="M52 84 Q54 34 100 36 Q146 34 148 84 Q138 60 120 56 Q100 66 80 56 Q62 60 52 84 Z" fill={HAIR_GREY} {...sw} strokeWidth={5} />
    {/* glasses */}
    <g fill="none" stroke={INK} strokeWidth={4}>
      <circle cx={80} cy={92} r={13} />
      <circle cx={120} cy={92} r={13} />
      <path d="M93 92 H107" />
    </g>
    {mood === "tense" && (
      <>
        <path d="M66 72 L90 78 M134 72 L110 78" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <circle cx={80} cy={94} r={4.5} fill={INK} />
        <circle cx={120} cy={94} r={4.5} fill={INK} />
        <path d="M82 120 q6 -6 12 0 q6 6 12 0 q6 -6 12 0" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M152 58 q10 16 0 22 q-10 -6 0 -22 Z" fill="#74C0FC" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </>
    )}
    {mood === "calm" && (
      <>
        <circle cx={80} cy={93} r={4.5} fill={INK} />
        <circle cx={120} cy={93} r={4.5} fill={INK} />
        {mouthDots ? (
          <path d="M88 118 H112" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        ) : (
          <path d="M86 114 Q100 124 114 114" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        )}
      </>
    )}
    {mood === "smile" && (
      <>
        <path d="M72 94 q8 -8 16 0 M112 94 q8 -8 16 0" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M84 112 Q100 130 116 112 Z" fill="#FFFFFF" {...sw} strokeWidth={5} />
      </>
    )}
  </svg>
);

/** Caregiver bust (dark hair, orange-deep shirt). `nod` rotates the head (degrees). */
export const Carer: React.FC<{ size?: number; nod?: number; smile?: boolean }> = ({ size = 200, nod = 0, smile = true }) => (
  <svg viewBox="0 0 200 200" {...box(size, 200, 200)}>
    <circle cx={100} cy={100} r={96} fill={LIGHT} stroke={INK} strokeWidth={6} />
    <path d="M30 200 Q30 138 100 138 Q170 138 170 200 Z" fill={OD} {...sw} />
    <g transform={`rotate(${nod} 100 132)`}>
      <circle cx={100} cy={86} r={46} fill={SKIN} {...sw} />
      <path d="M54 86 Q50 36 100 36 Q150 36 146 86 Q136 58 112 54 Q84 70 60 64 Q54 74 54 86 Z" fill={HAIR_DARK} {...sw} strokeWidth={5} />
      <circle cx={82} cy={92} r={4.5} fill={INK} />
      <circle cx={118} cy={92} r={4.5} fill={INK} />
      {smile ? (
        <path d="M86 110 Q100 122 114 110" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      ) : (
        <path d="M88 114 H112" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      )}
    </g>
  </svg>
);

// ---------- cover / title art ----------
/** Two speech bubbles (question + answer) and an ear with a heart. */
export const TalkArt: React.FC<{ width?: number; ear?: number }> = ({ width = 640, ear = 1 }) => (
  <svg viewBox="0 0 400 240" {...box(width, 400, 240)}>
    {/* bubble 1: question */}
    <path d="M30 20 h150 a22 22 0 0 1 22 22 v64 a22 22 0 0 1 -22 22 h-96 l-30 26 v-26 h-24 a22 22 0 0 1 -22 -22 v-64 a22 22 0 0 1 22 -22 Z" fill={O} {...sw} />
    <text x={105} y={98} textAnchor="middle" fontSize={76} fontWeight={900} fill="#FFFFFF" fontFamily={FONT}>
      ?
    </text>
    {/* bubble 2: answer lines */}
    <path d="M226 70 h140 a22 22 0 0 1 22 22 v60 a22 22 0 0 1 -22 22 h-22 v26 l-30 -26 h-88 a22 22 0 0 1 -22 -22 v-60 a22 22 0 0 1 22 -22 Z" fill="#FFFFFF" {...sw} />
    <rect x={232} y={96} width={124} height={12} rx={6} fill={OD} />
    <rect x={232} y={118} width={100} height={12} rx={6} fill={GREY} />
    <rect x={232} y={140} width={112} height={12} rx={6} fill={GREY} />
    {/* ear */}
    <g transform="translate(150 150)" opacity={ear}>
      <EarShape />
    </g>
  </svg>
);

const EarShape: React.FC = () => (
  <>
    <path d="M14 34 C14 8 36 -6 56 -6 C80 -6 96 12 96 36 C96 56 82 62 76 74 C70 86 70 100 54 100 C42 100 36 92 36 84" fill={SKIN} {...sw} />
    <path d="M36 36 C36 20 48 14 58 14 C70 14 76 24 76 34 C76 46 64 48 62 58" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d="M110 44 C110 34 122 30 128 40 C134 30 146 34 146 44 C146 56 128 66 128 66 C128 66 110 56 110 44 Z" fill={OD} {...sw} strokeWidth={5} />
  </>
);

/** Ear + heart (傾聴). `beat` scales the heart a little. */
export const EarHeart: React.FC<{ size?: number; beat?: number }> = ({ size = 260, beat = 1 }) => (
  <svg viewBox="0 0 240 240" {...box(size, 240, 240)}>
    <circle cx={120} cy={120} r={114} fill={LIGHT} />
    <g transform="translate(36 52) scale(1.3)">
      <path d="M14 34 C14 8 36 -6 56 -6 C80 -6 96 12 96 36 C96 56 82 62 76 74 C70 86 70 100 54 100 C42 100 36 92 36 84" fill={SKIN} {...sw} />
      <path d="M36 36 C36 20 48 14 58 14 C70 14 76 24 76 34 C76 46 64 48 62 58" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
    <g transform={`translate(176 150) scale(${beat}) translate(-176 -150)`}>
      <path d="M146 140 C146 122 166 116 176 132 C186 116 206 122 206 140 C206 160 176 178 176 178 C176 178 146 160 146 140 Z" fill={O} {...sw} strokeWidth={5} />
    </g>
    <path d="M176 64 q18 14 0 30 M196 54 q28 24 0 50" fill="none" stroke={OD} strokeWidth={7} strokeLinecap="round" />
  </svg>
);

// ---------- open / closed question art ----------
/** Long answer bubble: `p` 0..1 draws the text lines one after another. */
export const LongAnswer: React.FC<{ width?: number; p?: number }> = ({ width = 420, p = 1 }) => {
  const lines = [200, 236, 180, 220];
  return (
    <svg viewBox="0 0 300 200" {...box(width, 300, 200)}>
      <path d="M40 10 h220 a28 28 0 0 1 28 28 v100 a28 28 0 0 1 -28 28 h-160 l-40 28 v-28 h-20 a28 28 0 0 1 -28 -28 v-100 a28 28 0 0 1 28 -28 Z" fill="#FFFFFF" {...sw} />
      {lines.map((w, i) => {
        const k = Math.min(1, Math.max(0, p * lines.length - i));
        return <rect key={i} x={36} y={36 + i * 30} width={Math.max(0.01, w * k)} height={14} rx={7} fill={i === 0 ? O : i === 1 ? OD : GREY} opacity={k > 0 ? 1 : 0} />;
      })}
    </svg>
  );
};

/** Magnifier over a heart: "menggali perasaan & keinginan". */
export const DigHeart: React.FC<{ size?: number }> = ({ size = 150 }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <circle cx={60} cy={60} r={58} fill={LIGHT} />
    <path d="M30 56 C30 42 46 38 54 50 C62 38 78 42 78 56 C78 72 54 86 54 86 C54 86 30 72 30 56 Z" fill={O} {...sw} strokeWidth={5} />
    <circle cx={70} cy={54} r={24} fill="rgba(255,255,255,0.55)" stroke={INK} strokeWidth={6} />
    <path d="M88 72 L104 90" stroke={INK} strokeWidth={10} strokeLinecap="round" />
  </svg>
);

/** Teacup (お茶). */
export const TeaCup: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <path d="M44 22 q-8 10 0 18 M62 18 q-8 12 0 22" fill="none" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
    <path d="M18 50 H96 Q96 96 57 100 Q18 96 18 50 Z" fill="#FFFFFF" {...sw} />
    <path d="M24 62 H90" stroke="#8CB369" strokeWidth={9} strokeLinecap="round" />
    <path d="M96 58 q18 0 14 18 q-4 12 -18 10" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d="M30 108 H86" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

/** Balance scale, level (both sides equal). */
export const Balance: React.FC<{ size?: number; tilt?: number }> = ({ size = 200, tilt = 0 }) => (
  <svg viewBox="0 0 200 160" {...box(size, 200, 160)}>
    <path d="M100 26 V140 M66 144 H134" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <g transform={`rotate(${tilt} 100 34)`}>
      <path d="M28 34 H172" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M28 34 L10 86 M28 34 L46 86 M172 34 L154 86 M172 34 L190 86" stroke={INK} strokeWidth={4} />
      <path d="M6 86 H50 Q46 104 28 104 Q10 104 6 86 Z" fill={O} {...sw} strokeWidth={5} />
      <path d="M150 86 H194 Q190 104 172 104 Q154 104 150 86 Z" fill={OD} {...sw} strokeWidth={5} />
    </g>
    <circle cx={100} cy={30} r={10} fill={O} stroke={INK} strokeWidth={5} />
  </svg>
);

/** Red warning triangle (only used for the なぜ／どうして warning). */
export const WarnSign: React.FC<{ size?: number }> = ({ size = 140 }) => (
  <svg viewBox="0 0 120 110" {...box(size, 120, 110)}>
    <path d="M60 8 L114 100 H6 Z" fill={BRAND.red} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M60 40 V68" stroke="#FFFFFF" strokeWidth={11} strokeLinecap="round" />
    <circle cx={60} cy={84} r={6.5} fill="#FFFFFF" />
  </svg>
);

// ---------- 傾聴 skill icons (120×120) ----------
export type SkillKind = "aizuchi" | "unazuki" | "kurikaeshi";
export const SkillIcon: React.FC<{ kind: SkillKind; size?: number; nod?: number }> = ({ kind, size = 140, nod = 0 }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <circle cx={60} cy={60} r={58} fill={LIGHT} />
    {kind === "aizuchi" && (
      <>
        <path d="M18 26 h84 a12 12 0 0 1 12 12 v34 a12 12 0 0 1 -12 12 h-48 l-20 16 v-16 h-16 a12 12 0 0 1 -12 -12 v-34 a12 12 0 0 1 12 -12 Z" fill={O} {...sw} strokeWidth={5} />
        <text x={60} y={69} textAnchor="middle" fontSize={32} fontWeight={900} fill="#FFFFFF" fontFamily={FONT}>
          はい
        </text>
      </>
    )}
    {kind === "unazuki" && (
      <>
        <path d="M24 116 Q24 82 60 82 Q96 82 96 116 Z" fill={OD} {...sw} strokeWidth={5} />
        <g transform={`rotate(${nod} 60 80)`}>
          <circle cx={60} cy={52} r={26} fill={SKIN} {...sw} strokeWidth={5} />
          <path d="M34 50 Q34 22 60 22 Q86 22 86 50 Q74 34 56 36 Q44 42 34 50 Z" fill={HAIR_DARK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M50 60 q4 3 8 0 M64 60 q4 3 8 0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
        <path d="M98 30 v24 M90 46 l8 10 l8 -10" fill="none" stroke={O} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
    {kind === "kurikaeshi" && (
      <>
        <rect x={10} y={22} width={58} height={36} rx={12} fill="#FFFFFF" {...sw} strokeWidth={5} />
        <rect x={20} y={34} width={38} height={10} rx={5} fill={O} />
        <rect x={52} y={64} width={58} height={36} rx={12} fill="#FFFFFF" {...sw} strokeWidth={5} />
        <rect x={62} y={76} width={38} height={10} rx={5} fill={O} />
        <path d="M80 18 q22 4 20 34" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" />
        <path d="M92 46 l8 10 l8 -12" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M38 104 q-22 -4 -20 -34" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" />
        <path d="M26 74 l-8 -10 l-8 12" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
  </svg>
);

// ---------- 言語的 / 非言語的 icons (120×120) ----------
export type CommKind = "words" | "face" | "eye" | "gesture" | "position";
export const CommIcon: React.FC<{ kind: CommKind; size?: number }> = ({ kind, size = 120 }) => (
  <svg viewBox="0 0 120 120" {...box(size, 120, 120)}>
    <circle cx={60} cy={60} r={58} fill={LIGHT} />
    {kind === "words" && (
      <>
        <path d="M16 22 h88 a12 12 0 0 1 12 12 v40 a12 12 0 0 1 -12 12 h-52 l-22 18 v-18 h-14 a12 12 0 0 1 -12 -12 v-40 a12 12 0 0 1 12 -12 Z" fill="#FFFFFF" {...sw} strokeWidth={5} />
        <text x={60} y={68} textAnchor="middle" fontSize={34} fontWeight={900} fill={O} fontFamily={FONT}>
          あいう
        </text>
      </>
    )}
    {kind === "face" && (
      <>
        <circle cx={60} cy={60} r={38} fill={SKIN} {...sw} strokeWidth={5} />
        <circle cx={46} cy={54} r={5} fill={INK} />
        <circle cx={74} cy={54} r={5} fill={INK} />
        <path d="M42 70 Q60 86 78 70" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M38 42 q8 -6 16 -2 M66 40 q8 -4 16 2" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      </>
    )}
    {kind === "eye" && (
      <>
        <path d="M12 60 Q60 14 108 60 Q60 106 12 60 Z" fill="#FFFFFF" {...sw} strokeWidth={5} />
        <circle cx={60} cy={60} r={20} fill={O} stroke={INK} strokeWidth={5} />
        <circle cx={60} cy={60} r={8} fill={INK} />
        <circle cx={66} cy={53} r={4} fill="#FFFFFF" />
      </>
    )}
    {kind === "gesture" && (
      <>
        <path
          d="M40 100 V58 Q40 50 47 50 Q54 50 54 58 V30 Q54 22 61 22 Q68 22 68 30 V54 Q68 46 75 46 Q82 46 82 54 V62 Q82 56 88 56 Q95 56 95 64 V82 Q95 102 72 104 H56 Q46 104 40 100 Z"
          fill={SKIN}
          {...sw}
          strokeWidth={5}
        />
        <path d="M22 40 q-8 10 0 20 M102 30 q8 10 0 20" fill="none" stroke={OD} strokeWidth={5} strokeLinecap="round" />
      </>
    )}
    {kind === "position" && (
      <>
        <circle cx={34} cy={42} r={13} fill={SKIN} {...sw} strokeWidth={4} />
        <path d="M18 92 Q18 62 34 62 Q50 62 50 92 Z" fill={O} {...sw} strokeWidth={4} />
        <circle cx={86} cy={42} r={13} fill={SKIN} {...sw} strokeWidth={4} />
        <path d="M70 92 Q70 62 86 62 Q102 62 102 92 Z" fill={OD} {...sw} strokeWidth={4} />
        <path d="M50 40 H70" stroke={INK} strokeWidth={4} strokeDasharray="4 5" strokeLinecap="round" />
        <path d="M14 100 H106" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </>
    )}
  </svg>
);

// ---------- 目線の高さ: side view ----------
/**
 * Elder seated on a chair (left) and a caregiver (right).
 * kind="stand": caregiver stands and looks down; kind="crouch": caregiver crouches, eyes level (dashed line).
 */
export const EyeLevel: React.FC<{ width?: number; kind: "stand" | "crouch"; line?: number }> = ({ width = 400, kind, line = 1 }) => {
  const elderEye = { x: 104, y: 118 };
  const carerHead = kind === "stand" ? { x: 216, y: 52 } : { x: 210, y: 112 };
  const carerEye = { x: carerHead.x - 14, y: carerHead.y + 4 };
  return (
    <svg viewBox="0 0 300 300" {...box(width, 300, 300)}>
      <rect x={4} y={4} width={292} height={292} rx={36} fill={LIGHT} />
      <path d="M16 270 H284" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {/* chair */}
      <path d="M44 132 V270 M44 200 H130 M120 200 V270 M50 270 V270" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <rect x={40} y={190} width={96} height={16} rx={6} fill={OD} stroke={INK} strokeWidth={5} />
      {/* elder: body, legs, head */}
      <path d="M66 140 Q66 130 84 130 Q104 130 106 150 L110 192 H64 Z" fill={O} {...sw} strokeWidth={5} />
      <path d="M100 196 H146 V262" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M146 264 H164" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <circle cx={92} cy={112} r={24} fill={SKIN} {...sw} strokeWidth={5} />
      <path d="M68 108 Q70 84 94 86 Q112 88 114 102 Q98 96 84 100 Q74 102 68 108 Z" fill={HAIR_GREY} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={elderEye.x} cy={elderEye.y - 2} r={3.5} fill={INK} />
      {/* caregiver */}
      {kind === "stand" ? (
        <>
          <path d="M196 84 Q196 76 216 76 Q236 76 236 90 L240 178 H194 Z" fill={OD} {...sw} strokeWidth={5} />
          <path d="M204 178 V264 M228 178 V264" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <path d="M198 96 L176 150" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M190 140 Q190 132 210 132 Q230 132 232 146 L236 206 H192 Z" fill={OD} {...sw} strokeWidth={5} />
          <path d="M200 206 L180 236 L196 264 M226 206 L232 264" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M194 156 L160 192" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        </>
      )}
      <circle cx={carerHead.x} cy={carerHead.y} r={22} fill={SKIN} {...sw} strokeWidth={5} />
      <path
        d={`M${carerHead.x - 22} ${carerHead.y - 2} Q${carerHead.x - 20} ${carerHead.y - 26} ${carerHead.x} ${carerHead.y - 24} Q${carerHead.x + 22} ${carerHead.y - 24} ${carerHead.x + 22} ${carerHead.y + 2} Q${carerHead.x + 8} ${carerHead.y - 12} ${carerHead.x - 22} ${carerHead.y - 2} Z`}
        fill={HAIR_DARK}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <circle cx={carerEye.x} cy={carerEye.y} r={3.5} fill={INK} />
      {/* gaze line */}
      <path
        d={`M${elderEye.x + 8} ${elderEye.y - 2} L${carerEye.x - 8} ${carerEye.y}`}
        stroke={kind === "crouch" ? BRAND.green : BRAND.red}
        strokeWidth={5}
        strokeDasharray="6 8"
        strokeLinecap="round"
        opacity={line}
      />
    </svg>
  );
};
