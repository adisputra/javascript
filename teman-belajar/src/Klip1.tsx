import React from "react";
import { AbsoluteFill, Series, Sequence, interpolate, useCurrentFrame, Easing } from "remotion";
import { BRAND, FONT } from "./theme";
import { Ruby } from "./components/Furigana";
import { Scene, Headline, usePop } from "./components/Scene";
import { Throat } from "./components/Throat";
import { Lungs } from "./components/Lungs";
import { Sitter } from "./components/Sitter";

export const FPS = 30;

// Scene lengths in frames (30 fps). Placeholder timing for a silent draft:
// once the voice-over is recorded these get matched to the narration.
export const T = {
  opening: 90, //   0.0– 3.0s  teks pembuka (frame 0 = sampul)
  goen: 210, //     3.0–10.0s  narasi 1–2
  enge: 120, //    10.0–14.0s  narasi 3
  haien: 210, //   14.0–21.0s  narasi 4
  posture: 240, // 21.0–29.0s  narasi 5
  trap: 150, //    29.0–34.0s  narasi 6
  save: 75, //     34.0–36.5s  narasi 7
  logo: 45, //     36.5–38.0s  kartu logo
};
export const KLIP1_DURATION = Object.values(T).reduce((a, b) => a + b, 0);

const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  // Frame 0 is already complete (it is the cover). Only a gentle pulse on "?" afterwards.
  const q = 1 + 0.06 * Math.sin(frame / 5);
  return (
    <Scene duration={T.opening} instant>
      <AbsoluteFill style={{ background: `linear-gradient(160deg, ${BRAND.bg} 55%, #FFE3D3 100%)` }} />
      <Headline top={560} size={190} color={BRAND.orange}>
        <Ruby kanji="誤嚥" kana="ごえん" kanaColor={BRAND.ink} />
        <span style={{ color: BRAND.ink }}> = </span>
        <span style={{ display: "inline-block", color: BRAND.orangeDeep, transform: `scale(${q})` }}>?</span>
      </Headline>
      <Headline top={1000} size={92}>
        Bukan sekadar
        <br />
        <span style={{ color: BRAND.orangeDeep }}>“tersedak”!</span>
      </Headline>
    </Scene>
  );
};

const Goen: React.FC = () => (
  <Scene duration={T.goen}>
    <Headline top={200} size={104} color={BRAND.orange}>
      <Ruby kanji="誤嚥" kana="ごえん" kanaColor={BRAND.ink} />
      <span style={{ color: BRAND.ink }}> =</span>
      <br />
      <span style={{ color: BRAND.orangeDeep, fontSize: 84 }}>masuk saluran napas</span>
    </Headline>
    <AbsoluteFill style={{ top: 640, alignItems: "center" }}>
      <Throat mode="goen" greenAt={12} redAt={60} />
    </AbsoluteFill>
  </Scene>
);

const Enge: React.FC = () => (
  <Scene duration={T.enge}>
    <Headline top={200} size={110} color={BRAND.orange}>
      <Ruby kanji="嚥下" kana="えんげ" kanaColor={BRAND.ink} />
      <span style={{ color: BRAND.ink }}> =</span>
      <br />
      <span style={{ color: BRAND.green }}>menelan</span>
    </Headline>
    <AbsoluteFill style={{ top: 640, alignItems: "center" }}>
      <Throat mode="enge" greenAt={4} />
    </AbsoluteFill>
  </Scene>
);

const Haien: React.FC = () => {
  const pop = usePop(20);
  return (
    <Scene duration={T.haien}>
      <Headline top={300} size={124} color={BRAND.orange}>
        <Ruby kanji="誤嚥" kana="ごえん" kanaColor={BRAND.ink} />
        <Ruby kanji="性" kana="せい" kanaColor={BRAND.ink} />
        <Ruby kanji="肺炎" kana="はいえん" kanaColor={BRAND.ink} />
      </Headline>
      <AbsoluteFill style={{ top: 640, alignItems: "center" }}>
        <div style={pop}>
          <Lungs />
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const POSTURE = ["Duduk tegak", "Condong ke depan", "Dagu ditarik", "Kaki menapak"];
const STEP = T.posture / POSTURE.length; // 60 frames per point

const Posture: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.min(POSTURE.length - 1, Math.floor(frame / STEP));
  return (
    <Scene duration={T.posture}>
      {POSTURE.map((p, i) => (
        <Sequence key={p} from={i * STEP} durationInFrames={STEP} layout="none">
          <PostureLabel text={p} index={i} />
        </Sequence>
      ))}
      {/* Progress dots */}
      <div style={{ position: "absolute", top: 500, width: "100%", display: "flex", justifyContent: "center", gap: 22 }}>
        {POSTURE.map((p, i) => (
          <div
            key={p}
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              background: i <= idx ? BRAND.orange : "#EADBD0",
            }}
          />
        ))}
      </div>
      <AbsoluteFill style={{ top: 640, alignItems: "center" }}>
        <Sitter checks={idx + 1} activeStart={POSTURE.map((_, i) => i * STEP + 4)} />
      </AbsoluteFill>
    </Scene>
  );
};

const PostureLabel: React.FC<{ text: string; index: number }> = ({ text }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ opacity: t, transform: `translateX(${(1 - t) * 60}px)` }}>
      <Headline top={360} size={84} color={BRAND.orange}>
        <span style={{ color: BRAND.green }}>✓ </span>
        {text}
      </Headline>
    </div>
  );
};

const Trap: React.FC = () => (
  <Scene duration={T.trap}>
    <Headline top={260} size={112} color={BRAND.orangeDeep}>
      Jebakan:
      <br />
      <span style={{ color: BRAND.ink }}>mendongak </span>
      <span style={{ color: BRAND.red }}>✗</span>
    </Headline>
    <AbsoluteFill style={{ top: 640, alignItems: "center" }}>
      <Sitter lookUp />
    </AbsoluteFill>
  </Scene>
);

const Save: React.FC = () => {
  const pop = usePop(4);
  return (
    <Scene duration={T.save}>
      <AbsoluteFill style={{ alignItems: "center", top: 520 }}>
        <div style={pop}>
          <svg viewBox="0 0 100 120" width={220} height={264}>
            <path d="M10 8 h80 v104 l-40 -28 l-40 28 z" fill={BRAND.orangeDeep} stroke={BRAND.ink} strokeWidth={4} strokeLinejoin="round" />
          </svg>
        </div>
      </AbsoluteFill>
      <Headline top={880} size={104} color={BRAND.orange}>
        Simpan video ini
      </Headline>
      <Headline top={1040} size={60} color={BRAND.muted}>
        Besok: angka yang sering keluar
      </Headline>
    </Scene>
  );
};

// Placeholder logo card — swap the circle for the real TB logo file when available.
const Logo: React.FC = () => {
  const pop = usePop(0);
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(150deg, ${BRAND.orange}, ${BRAND.orangeDeep})`,
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
      }}
    >
      <div style={{ ...pop, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <div
          style={{
            width: 300,
            height: 300,
            borderRadius: 150,
            background: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 140,
            fontWeight: 900,
            color: BRAND.orange,
            letterSpacing: "-0.04em",
          }}
        >
          TB
        </div>
        <div style={{ fontSize: 96, fontWeight: 900, color: "#FFFFFF" }}>Teman Belajar</div>
      </div>
    </AbsoluteFill>
  );
};

export const Klip1: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BRAND.bg }}>
    <Series>
      <Series.Sequence durationInFrames={T.opening}><Opening /></Series.Sequence>
      <Series.Sequence durationInFrames={T.goen}><Goen /></Series.Sequence>
      <Series.Sequence durationInFrames={T.enge}><Enge /></Series.Sequence>
      <Series.Sequence durationInFrames={T.haien}><Haien /></Series.Sequence>
      <Series.Sequence durationInFrames={T.posture}><Posture /></Series.Sequence>
      <Series.Sequence durationInFrames={T.trap}><Trap /></Series.Sequence>
      <Series.Sequence durationInFrames={T.save}><Save /></Series.Sequence>
      <Series.Sequence durationInFrames={T.logo}><Logo /></Series.Sequence>
    </Series>
  </AbsoluteFill>
);
