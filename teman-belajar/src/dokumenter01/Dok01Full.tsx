import React, { useMemo } from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "../theme";
import { WordSubtitle } from "../components/materi/WordSubtitle";
import { KOLASE, KolaseDefs } from "../components/kolase/KolaseDefs";
import { Desk, Tape } from "../components/kolase/Paper";
import {
  PrintOverlay,
  SfxTrack,
  paperSlide,
} from "../components/kolase/Overlays";
import { KolaseClock, KolaseGrainMode } from "../components/kolase/motion";
import { FULL_SCENE_COMPONENTS, FullCtx } from "./scenesFull";
import {
  MUSIC_SRC,
  SFX_DIR,
  SFX_REAL_VOLUME,
  T_FRAMES,
  TRANSITION,
  VO_OFFSET,
  VO_SRC,
  buildFullTimeline,
  fullSequenceLayout,
  fullSfxCues,
  type Dok01FullProps,
} from "./timelineFull";

// Dokumenter 01 · FULL (±3:25) — "Kenapa Jepang Butuh Kita?" in the kolase style.
// Textures are "screen" mode: still and locked to the screen (small files); pieces, wiggle,
// camera zoom and SFX move as usual.

const MUSIC_SEC = 215;
// v3 (request Kang Adis): music +3 dB (0.09 × 1.4), SFX −3 dB (gain 0.7 × 0.7).
const MUSIC_VOL = 0.126;
const SFX_GAIN = 0.49;

/** Kanji in the subtitle get small furigana (rule: furigana on every kanji). */
const SUB_FURIGANA: Record<string, string> = {
  介護保険: "[介護保険|かいごほけん]",
  介護福祉士: "[介護福祉士|かいごふくしし]",
  技能実習: "[技能実習|ぎのうじっしゅう]",
  特定技能: "[特定技能|とくていぎのう]",
  特定技能1号: "[特定技能|とくていぎのう]1[号|ごう]",
};

const Music: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const end = Math.min(durationInFrames, MUSIC_SEC * fps) - 1;
  return (
    <Audio
      name="Musik latar"
      src={staticFile(MUSIC_SRC)}
      volume={interpolate(
        frame,
        [0, 0.5 * fps, end - 3 * fps, end],
        [0, MUSIC_VOL, MUSIC_VOL, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      )}
    />
  );
};

const SeriesTape: React.FC<{ hideAt: number }> = ({ hideAt }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [hideAt, hideAt + 8], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (o <= 0) return null;
  return (
    <Tape
      width={300}
      height={66}
      rotate={-3}
      style={{ left: 56, top: 70, opacity: o }}
    >
      <span
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 32,
          color: KOLASE.ink,
          letterSpacing: "0.12em",
        }}
      >
        DOKUMENTER
      </span>
    </Tape>
  );
};

export const Dok01Full: React.FC<Dok01FullProps> = ({ captions, pages }) => {
  const { fps } = useVideoConfig();
  const tl = useMemo(() => buildFullTimeline(captions), [captions]);
  const layout = useMemo(() => fullSequenceLayout(tl), [tl]);
  const cues = useMemo(() => fullSfxCues(tl), [tl]);
  return (
    <KolaseGrainMode.Provider value="screen">
      <AbsoluteFill style={{ fontFamily: FONT }}>
        <KolaseDefs />
        <AbsoluteFill style={{ background: KOLASE.kraft }} />
        <Desk />
        <FullCtx.Provider value={{ tl }}>
          <TransitionSeries name="Adegan">
            {layout.map((seq, i) => {
              const C = FULL_SCENE_COMPONENTS[seq.id];
              const items = [];
              if (i > 0) {
                items.push(
                  <TransitionSeries.Transition
                    key={`t-${seq.id}`}
                    presentation={paperSlide(i % 2 ? "up" : "right")}
                    timing={TRANSITION}
                  />,
                );
              }
              items.push(
                <TransitionSeries.Sequence
                  key={seq.id}
                  name={seq.id}
                  durationInFrames={seq.durationInFrames}
                >
                  <KolaseClock.Provider value={seq.from}>
                    <C />
                  </KolaseClock.Provider>
                </TransitionSeries.Sequence>,
              );
              return items;
            })}
          </TransitionSeries>
        </FullCtx.Provider>
        <PrintOverlay />
        <SeriesTape hideAt={tl.sceneAt.cta - T_FRAMES} />
        <WordSubtitle
          pages={pages}
          terms={[
            "介護保険",
            "介護福祉士",
            "技能実習",
            "特定技能",
            "特定技能1号",
            "EPA",
            "kaigo",
          ]}
          furigana={SUB_FURIGANA}
        />
        <Sequence
          from={Math.round(VO_OFFSET * fps)}
          name="Narasi"
          layout="none"
        >
          <Audio src={staticFile(VO_SRC)} />
        </Sequence>
        <SfxTrack
          cues={cues}
          dir={SFX_DIR}
          gain={SFX_GAIN}
          volumes={SFX_REAL_VOLUME}
        />
        <Music />
      </AbsoluteFill>
    </KolaseGrainMode.Provider>
  );
};
