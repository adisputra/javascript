import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame } from "remotion";
import { BRAND, FONT } from "../theme";
import { KineticText } from "../components/mograph/KineticText";
import { CountUp } from "../components/mograph/CountUp";
import { Burst, DotField, Ring } from "../components/mograph/Burst";

// Demo-Mograph — minimal motion graphics: flat background, big kinetic type with *italic* and
// [highlighted] words, dots/particles, a rolling number and fast hard cuts.
// Timing is fixed (frames below); swap in makeFinder(captions) beats when there is narration.

export const MOGRAPH_FPS = 30;
export const MOGRAPH_FRAMES = 8 * MOGRAPH_FPS;

/** Shot list: [from, duration] in frames. Hard cuts, no transitions. */
const SHOT = {
  title: [0, 66],
  number: [66, 66],
  cut1: [132, 15],
  cut2: [147, 15],
  cut3: [162, 15],
  outro: [177, 63],
} as const;

/** Small punch-in on every hard cut (scale 1.08 → 1). */
const Punch: React.FC<{ children: React.ReactNode; amount?: number }> = ({ children, amount = 0.08 }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, 8], [1 + amount, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return <AbsoluteFill style={{ scale: String(s) }}>{children}</AbsoluteFill>;
};

const Tag: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = BRAND.accent }) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 40,
      letterSpacing: "0.14em",
      color,
      textAlign: "center",
    }}
  >
    {children}
  </div>
);

// 1) Judul — sudah lengkap di frame 0 (sampul).
const TitleShot: React.FC = () => (
  <AbsoluteFill style={{ background: BRAND.bg }}>
    <DotField seed="title" />
    <AbsoluteFill style={{ top: 520, alignItems: "center" }}>
      <Tag>★ CONTOH GAYA MOGRAPH</Tag>
      <KineticText
        text="INI JUDUL / yang *besar* / dan [TEGAS]"
        at={0}
        highlightAt={-7}
        size={150}
        style={{ marginTop: 40 }}
      />
    </AbsoluteFill>
    <Ring x={540} y={1060} at={10} radius={380} />
    <Burst x={540} y={1060} at={12} radius={420} seed="t1" />
  </AbsoluteFill>
);

// 2) Angka berputar di latar gelap.
const NumberShot: React.FC = () => (
  <Punch>
    <AbsoluteFill style={{ background: BRAND.bgDark }}>
      <DotField seed="num" color="#FFFFFF" opacity={0.12} />
      <AbsoluteFill style={{ top: 470, alignItems: "center" }}>
        <KineticText text="sudah *ditonton*" at={2} size={96} color="#FFFFFF" />
        <div style={{ marginTop: 60 }}>
          <CountUp to={1250000} at={6} frames={40} size={170} color={BRAND.accent} />
        </div>
        <KineticText text="[KALI]" at={30} highlightAt={44} size={120} color="#FFFFFF" style={{ marginTop: 50 }} />
      </AbsoluteFill>
      <Burst x={540} y={720} at={46} radius={520} count={18} seed="n1" />
    </AbsoluteFill>
  </Punch>
);

// 3) Potongan cepat: satu kata per potongan, latar berganti.
const WordCut: React.FC<{ text: string; bg: string; color: string; burst: string; seed: string }> = ({
  text,
  bg,
  color,
  burst,
  seed,
}) => (
  <Punch amount={0.12}>
    <AbsoluteFill style={{ background: bg, justifyContent: "center", alignItems: "center", paddingBottom: 260 }}>
      <KineticText text={text} at={1} stagger={2} size={190} color={color} accent={color} />
    </AbsoluteFill>
    <Burst x={540} y={700} at={0} frames={14} radius={460} count={16} color={burst} seed={seed} />
  </Punch>
);

// 4) Penutup: nama channel (placeholder).
const OutroShot: React.FC = () => (
  <Punch>
    <AbsoluteFill style={{ background: BRAND.bg }}>
      <DotField seed="outro" />
      <AbsoluteFill style={{ top: 560, alignItems: "center" }}>
        <KineticText text="NAMA / [CHANNEL]" at={3} stagger={4} size={170} />
        <div
          style={{
            marginTop: 50,
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 48,
            color: BRAND.muted,
          }}
        >
          Tagline channel di sini
        </div>
      </AbsoluteFill>
      <Burst x={540} y={830} at={18} radius={480} count={20} seed="o1" />
    </AbsoluteFill>
  </Punch>
);

export const DemoMograph: React.FC = () => (
  <AbsoluteFill style={{ background: BRAND.bg }}>
    <Sequence from={SHOT.title[0]} durationInFrames={SHOT.title[1]} name="Judul">
      <TitleShot />
    </Sequence>
    <Sequence from={SHOT.number[0]} durationInFrames={SHOT.number[1]} name="Angka">
      <NumberShot />
    </Sequence>
    <Sequence from={SHOT.cut1[0]} durationInFrames={SHOT.cut1[1]} name="Potong 1">
      <WordCut text="CEPAT." bg={BRAND.accent} color={BRAND.onAccent} burst={BRAND.onAccent} seed="c1" />
    </Sequence>
    <Sequence from={SHOT.cut2[0]} durationInFrames={SHOT.cut2[1]} name="Potong 2">
      <WordCut text="SINGKAT." bg={BRAND.bg} color={BRAND.ink} burst={BRAND.accent} seed="c2" />
    </Sequence>
    <Sequence from={SHOT.cut3[0]} durationInFrames={SHOT.cut3[1]} name="Potong 3">
      <WordCut text="*jelas.*" bg={BRAND.bgDark} color={BRAND.accent} burst={BRAND.accent} seed="c3" />
    </Sequence>
    <Sequence from={SHOT.outro[0]} durationInFrames={SHOT.outro[1]} name="Penutup">
      <OutroShot />
    </Sequence>
  </AbsoluteFill>
);
