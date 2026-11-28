import React from "react";
import { BRAND } from "../../theme";

// Simple flat icons drawn for Teman Belajar (no people photos, no facilities).
const INK = BRAND.ink;
const SKIN = "#FFE1C9";
const TEAR = "#4DABF7";

/** Two sad faces with falling tears. `frame` drives the tears. */
export const CryingFaces: React.FC<{ frame: number; width?: number }> = ({ frame, width = 620 }) => {
  const tear = (phase: number) => {
    const t = ((frame + phase) % 40) / 40;
    return { dy: t * 70, o: t < 0.85 ? 1 : (1 - t) / 0.15 };
  };
  const Face = ({ cx, hair, p }: { cx: number; hair: string; p: number }) => {
    const a = tear(p);
    const b = tear(p + 20);
    return (
      <g>
        <circle cx={cx} cy={170} r={120} fill={SKIN} stroke={INK} strokeWidth={8} />
        <path d={`M${cx - 112} 140 Q${cx - 100} 40 ${cx} 46 Q${cx + 100} 40 ${cx + 112} 140 Q${cx + 40} 92 ${cx - 112} 140 Z`} fill={hair} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {/* closed, sad eyes */}
        <path d={`M${cx - 66} 168 Q${cx - 44} 152 ${cx - 22} 168`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d={`M${cx + 22} 168 Q${cx + 44} 152 ${cx + 66} 168`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d={`M${cx - 34} 238 Q${cx} 210 ${cx + 34} 238`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <circle cx={cx - 76} cy={206} r={14} fill="#FFB4A2" opacity={0.7} />
        <circle cx={cx + 76} cy={206} r={14} fill="#FFB4A2" opacity={0.7} />
        {[
          { x: cx - 50, s: a },
          { x: cx + 50, s: b },
        ].map(({ x, s }, i) => (
          <path
            key={i}
            d={`M${x} ${182 + s.dy} q-14 22 0 30 q14 -8 0 -30 Z`}
            fill={TEAR}
            stroke={INK}
            strokeWidth={4}
            opacity={s.o}
          />
        ))}
      </g>
    );
  };
  return (
    <svg viewBox="0 0 620 330" width={width} height={(width * 330) / 620}>
      <ellipse cx={310} cy={318} rx={270} ry={12} fill="rgba(43,29,22,0.08)" />
      <Face cx={150} hair="#DDD5CE" p={0} />
      <Face cx={470} hair={BRAND.orange} p={13} />
    </svg>
  );
};

/** Two people (perawat & pengguna). `link` draws a heart bond between them (0..1 progress). */
export const TwoPeople: React.FC<{ link?: number; beat?: number; width?: number }> = ({ link = 0, beat = 1, width = 640 }) => {
  const Person = ({ cx, color, hair }: { cx: number; color: string; hair: string }) => (
    <g>
      <path d={`M${cx - 100} 330 Q${cx - 100} 200 ${cx} 200 Q${cx + 100} 200 ${cx + 100} 330 Z`} fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <circle cx={cx} cy={130} r={66} fill={SKIN} stroke={INK} strokeWidth={8} />
      <path d={`M${cx - 64} 118 Q${cx - 50} 56 ${cx} 60 Q${cx + 50} 56 ${cx + 64} 118 Q${cx + 10} 92 ${cx - 64} 118 Z`} fill={hair} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <circle cx={cx - 22} cy={138} r={7} fill={INK} />
      <circle cx={cx + 22} cy={138} r={7} fill={INK} />
      <path d={`M${cx - 18} 162 Q${cx} 176 ${cx + 18} 162`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
  const len = 220 * link;
  return (
    <svg viewBox="0 0 640 340" width={width} height={(width * 340) / 640}>
      <Person cx={130} color={BRAND.orange} hair={INK} />
      <Person cx={510} color={BRAND.orangeDeep} hair="#DDD5CE" />
      {link > 0 && (
        <g>
          <line x1={210} y1={250} x2={210 + len} y2={250} stroke={BRAND.orangeDeep} strokeWidth={12} strokeLinecap="round" strokeDasharray="2 22" />
          {link >= 1 && (
            <g transform={`translate(320 236) scale(${beat})`}>
              <path d="M0 34 C-60 -6 -40 -52 0 -24 C40 -52 60 -6 0 34 Z" fill={BRAND.orangeDeep} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

/** Hand mirror with a face reflection (自己覚知). */
export const Mirror: React.FC<{ width?: number; shine?: number }> = ({ width = 360, shine = 0 }) => (
  <svg viewBox="0 0 300 400" width={width} height={(width * 400) / 300}>
    <defs>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#E7F5FF" />
        <stop offset="1" stopColor="#A5D8FF" />
      </linearGradient>
      <clipPath id="oval">
        <ellipse cx={150} cy={150} rx={104} ry={124} />
      </clipPath>
    </defs>
    <rect x={130} y={270} width={40} height={110} rx={18} fill="#FFD43B" stroke={INK} strokeWidth={8} />
    <ellipse cx={150} cy={150} rx={124} ry={144} fill="#FFD43B" stroke={INK} strokeWidth={8} />
    <ellipse cx={150} cy={150} rx={104} ry={124} fill="url(#glass)" stroke={INK} strokeWidth={6} />
    <g clipPath="url(#oval)">
      {/* reflection: simple face silhouette */}
      <circle cx={150} cy={140} r={50} fill="#FFFFFF" opacity={0.75} />
      <path d="M70 290 Q70 200 150 200 Q230 200 230 290 Z" fill="#FFFFFF" opacity={0.75} />
      <circle cx={132} cy={140} r={6} fill="#3B5BDB" />
      <circle cx={168} cy={140} r={6} fill="#3B5BDB" />
      <path d="M134 160 Q150 170 166 160" fill="none" stroke="#3B5BDB" strokeWidth={5} strokeLinecap="round" />
      <rect x={-60 + shine * 360} y={-40} width={40} height={400} fill="#FFFFFF" opacity={0.55} transform="rotate(25 150 150)" />
    </g>
  </svg>
);

/** Small person bust for avatars (伊藤さん). Neutral cartoon, frowning when `upset`. */
export const Avatar: React.FC<{ size?: number; upset?: boolean }> = ({ size = 170, upset }) => (
  <svg viewBox="0 0 200 200" width={size} height={size} style={{ flexShrink: 0 }}>
    <circle cx={100} cy={100} r={96} fill="#FFE8DA" stroke={INK} strokeWidth={6} />
    <path d="M30 200 Q30 140 100 140 Q170 140 170 200 Z" fill={BRAND.orangeDeep} stroke={INK} strokeWidth={6} />
    <circle cx={100} cy={88} r={46} fill={SKIN} stroke={INK} strokeWidth={6} />
    <circle cx={100} cy={34} r={18} fill="#DDD5CE" stroke={INK} strokeWidth={5} />
    <path d="M54 82 Q60 36 100 40 Q140 36 146 82 Q110 62 54 82 Z" fill="#DDD5CE" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {upset ? (
      <>
        <path d="M76 86 L92 92 M124 86 L108 92" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <circle cx={86} cy={98} r={5} fill={INK} />
        <circle cx={114} cy={98} r={5} fill={INK} />
        <path d="M86 118 Q100 108 114 118" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx={86} cy={94} r={5} fill={INK} />
        <circle cx={114} cy={94} r={5} fill={INK} />
        <path d="M86 112 Q100 122 114 112" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </>
    )}
  </svg>
);

// ---- Principle icons (Biestek ①–⑦), 200×200 ----
const Ic: React.FC<{ children: React.ReactNode; size: number }> = ({ children, size }) => (
  <svg viewBox="0 0 200 200" width={size} height={size} style={{ flexShrink: 0 }}>
    {children}
  </svg>
);
const sw = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const PrincipleIcon: React.FC<{ n: number; size?: number }> = ({ n, size = 180 }) => {
  switch (n) {
    case 1: // individualisation: one figure stands out from the crowd
      return (
        <Ic size={size}>
          {[40, 160].map((x) => (
            <g key={x}>
              <circle cx={x} cy={92} r={20} fill="#E9DED6" {...sw} />
              <path d={`M${x - 28} 160 Q${x - 28} 118 ${x} 118 Q${x + 28} 118 ${x + 28} 160 Z`} fill="#E9DED6" {...sw} />
            </g>
          ))}
          <circle cx={100} cy={72} r={28} fill={SKIN} {...sw} />
          <path d="M60 172 Q60 108 100 108 Q140 108 140 172 Z" fill={BRAND.orange} {...sw} />
          <path d="M100 14 l7 14 15 2 -11 10 3 15 -14 -7 -14 7 3 -15 -11 -10 15 -2 z" fill="#FFD43B" {...sw} strokeWidth={5} />
        </Ic>
      );
    case 2: // expressing feelings: speech bubble with heart
      return (
        <Ic size={size}>
          <path d="M28 40 h144 a16 16 0 0 1 16 16 v70 a16 16 0 0 1 -16 16 h-84 l-34 30 v-30 h-26 a16 16 0 0 1 -16 -16 v-70 a16 16 0 0 1 16 -16 z" fill="#FFFFFF" {...sw} />
          <path d="M100 120 C60 94 72 58 100 76 C128 58 140 94 100 120 Z" fill={BRAND.orangeDeep} {...sw} strokeWidth={6} />
        </Ic>
      );
    case 3: // controlled emotional involvement: heart + control slider
      return (
        <Ic size={size}>
          <path d="M100 118 C40 80 56 22 100 50 C144 22 160 80 100 118 Z" fill={BRAND.orangeDeep} {...sw} />
          <rect x={28} y={150} width={144} height={16} rx={8} fill="#E9DED6" {...sw} strokeWidth={5} />
          <rect x={28} y={150} width={72} height={16} rx={8} fill={BRAND.orange} />
          <circle cx={100} cy={158} r={18} fill="#FFFFFF" {...sw} />
        </Ic>
      );
    case 4: // acceptance: open arms
      return (
        <Ic size={size}>
          <circle cx={100} cy={58} r={26} fill={SKIN} {...sw} />
          <path d="M70 186 Q70 100 100 100 Q130 100 130 186 Z" fill={BRAND.orange} {...sw} />
          <path d="M76 112 L30 72 M124 112 L170 72" fill="none" {...sw} strokeWidth={14} stroke={BRAND.orange} />
          <path d="M76 112 L30 72 M124 112 L170 72" fill="none" {...sw} strokeWidth={4} />
          <path d="M100 160 C82 148 86 130 100 138 C114 130 118 148 100 160 Z" fill="#FFFFFF" stroke="none" />
        </Ic>
      );
    case 5: // non-judgemental: gavel, crossed out
      return (
        <Ic size={size}>
          <g transform="rotate(-35 100 100)">
            <rect x={56} y={56} width={88} height={40} rx={10} fill="#B07A4F" {...sw} />
            <rect x={92} y={96} width={16} height={74} rx={6} fill="#D9A26A" {...sw} />
          </g>
          <circle cx={100} cy={100} r={84} fill="none" stroke={BRAND.red} strokeWidth={14} />
          <path d="M42 42 L158 158" stroke={BRAND.red} strokeWidth={14} strokeLinecap="round" />
        </Ic>
      );
    case 6: // self-determination: signpost with two choices
      return (
        <Ic size={size}>
          <rect x={92} y={30} width={16} height={150} rx={6} fill="#B07A4F" {...sw} />
          <path d="M108 44 h56 l20 20 -20 20 h-56 z" fill={BRAND.green} {...sw} />
          <path d="M92 96 h-56 l-20 20 20 20 h56 z" fill={BRAND.orange} {...sw} />
          <ellipse cx={100} cy={182} rx={50} ry={8} fill="rgba(43,29,22,0.12)" />
        </Ic>
      );
    default: // confidentiality: padlock
      return (
        <Ic size={size}>
          <path d="M60 92 v-26 a40 40 0 0 1 80 0 v26" fill="none" {...sw} strokeWidth={16} stroke={INK} />
          <path d="M60 92 v-26 a40 40 0 0 1 80 0 v26" fill="none" strokeWidth={6} stroke="#ADB5BD" strokeLinecap="round" />
          <rect x={36} y={90} width={128} height={96} rx={18} fill="#FFD43B" {...sw} />
          <circle cx={100} cy={128} r={13} fill={INK} />
          <rect x={94} y={130} width={12} height={30} rx={5} fill={INK} />
        </Ic>
      );
  }
};

// ---- CTA icons, 200×200 ----
export const CtaIcon: React.FC<{ kind: "save" | "follow" | "comment"; size?: number }> = ({ kind, size = 150 }) => (
  <Ic size={size}>
    {kind === "save" && <path d="M52 26 h96 v152 l-48 -36 l-48 36 z" fill={BRAND.orangeDeep} {...sw} />}
    {kind === "follow" && (
      <>
        <circle cx={82} cy={70} r={36} fill={SKIN} {...sw} />
        <path d="M22 178 Q22 116 82 116 Q142 116 142 178 Z" fill={BRAND.orange} {...sw} />
        <circle cx={154} cy={84} r={34} fill={BRAND.orangeDeep} {...sw} />
        <path d="M154 66 v36 M136 84 h36" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      </>
    )}
    {kind === "comment" && (
      <>
        <path d="M100 24 C152 24 186 56 186 96 C186 136 152 168 100 168 C88 168 76 166 66 162 L26 180 L38 146 C22 132 14 114 14 96 C14 56 48 24 100 24 Z" fill="#FFFFFF" {...sw} />
        <circle cx={66} cy={96} r={11} fill={BRAND.orange} />
        <circle cx={100} cy={96} r={11} fill={BRAND.orange} />
        <circle cx={134} cy={96} r={11} fill={BRAND.orange} />
      </>
    )}
  </Ic>
);
