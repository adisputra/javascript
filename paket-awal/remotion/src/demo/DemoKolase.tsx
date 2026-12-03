import React, { createContext, useContext, useMemo } from "react";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { WordSubtitle } from "../components/subtitle/WordSubtitle";
import { makeFinder, type WordCaption } from "../components/subtitle/wordCaptions";
import { KOLASE, KolaseDefs } from "../components/kolase/KolaseDefs";
import { Desk, SheetBg, Tape, TornPaper } from "../components/kolase/Paper";
import { Piece, Sticker } from "../components/kolase/Piece";
import { CountUp, HandArrow, KHeadline, Mark, TornCircle } from "../components/kolase/KolaseText";
import { PrintOverlay, paperSlide } from "../components/kolase/Overlays";
import { KolaseClock, KolaseGrainMode, cameraScale, useClock } from "../components/kolase/motion";
import { captionsMetadata, type CaptionProps } from "./captions";

// Demo-Kolase — documentary paper-collage style (torn paper, big headline, number count-up,
// screen-locked still texture) with word-by-word subtitles from public/demo/vo.json.
//
// Scene starts and beats are looked up by SPOKEN WORD in the captions (makeFinder), so a new
// voice only needs a new vo.json. This demo has no audio; to add narration put vo.wav next to
// vo.json and render <Audio src={staticFile("demo/vo.wav")} /> inside a <Sequence from={VO_OFFSET*fps}>.

export const FPS = 30;
const VO_OFFSET = 0.5; // s — frame 0 is the cover, the voice starts right after
const MIN_SECONDS = 8;
const TAIL = 0.6; // s after the last word

/** Texture: "screen" = grain/halftone stays still and locked to the screen (smallest files). */
const GRAIN_MODE = "screen" as const;

const TRANSITION = springTiming({ config: { damping: 15, stiffness: 120 }, durationInFrames: 18 });
const T_FRAMES = TRANSITION.getDurationInFrames({ fps: FPS });

const SCENE_IDS = ["s1", "s2", "s3"] as const;
type SceneId = (typeof SCENE_IDS)[number];
type Timeline = { sceneAt: Record<SceneId, number>; beat: Record<string, number>; total: number };

const totalFrames = (captions: WordCaption[]) =>
  Math.max(MIN_SECONDS * FPS, Math.ceil((makeFinder(captions).lastEnd() + TAIL) * FPS));

const buildTimeline = (captions: WordCaption[]): Timeline => {
  const { at } = makeFinder(captions);
  const f = (s: number) => Math.round(s * FPS);
  const s2 = at("Angka") - 0.15;
  const s3 = at("Ganti") - 0.1;
  return {
    sceneAt: { s1: 0, s2: f(s2), s3: f(s3) },
    beat: {
      kata: f(at("kata")),
      n365: f(at("365")), // spoken "tiga ratus enam puluh lima", turned into digits by NUMBER_RULES
      muncul: f(at("muncul")),
      teks: f(at("teks")),
      naskah: f(at("naskahmu")),
    },
    total: totalFrames(captions),
  };
};

export const calculateDemoKolaseMetadata = captionsMetadata<CaptionProps>({
  voJson: "demo/vo.json",
  voOffsetSec: VO_OFFSET,
  numberRules: [{ from: "tiga ratus enam puluh lima", to: "365" }],
  duration: totalFrames,
});

const TlCtx = createContext<Timeline>({ sceneAt: { s1: 0, s2: 0, s3: 0 }, beat: {}, total: 1 });

/** Slow camera push-in (absolute frames). */
const Camera: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useClock();
  return (
    <AbsoluteFill style={{ scale: String(cameraScale(frame, from, to, 0.045)), transformOrigin: "50% 42%" }}>
      {children}
    </AbsoluteFill>
  );
};

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 34,
      letterSpacing: "0.06em",
      color: KOLASE.ink,
    }}
  >
    {children}
  </div>
);

// ---------- adegan 1 (sampul: sudah lengkap di frame 0) ----------
const Scene1: React.FC = () => {
  const tl = useContext(TlCtx);
  return (
    <Camera from={0} to={tl.sceneAt.s2}>
      <SheetBg seed={0} />
      <Piece at={0} rotate={6} seed={2} wiggleAmp={0.5} style={{ left: 560, top: 170 }}>
        <TornPaper color={KOLASE.news} texture="news" seed={4} style={{ width: 380, height: 420 }} />
      </Piece>
      <Tape width={420} height={62} rotate={-3} style={{ left: 70, top: 170 }}>
        <Label>★ BAB 1 · CONTOH</Label>
      </Tape>
      <Piece at={0} rotate={-2} seed={5} wiggleAmp={0.4} style={{ left: 70, top: 640, width: 880 }}>
        <KHeadline size={124} lineHeight={0.98}>
          Judul video
          <br />
          <Mark at={0}>di sini</Mark>
        </KHeadline>
      </Piece>
      <Piece at={0} rotate={1.5} seed={6} style={{ left: 90, top: 930 }}>
        <TornPaper color={KOLASE.accent} fiber seed={1} style={{ width: 640 }} contentStyle={{ padding: "26px 36px" }}>
          <KHeadline size={54} color="#FFFFFF" caps={false}>
            Subjudul placeholder
          </KHeadline>
        </TornPaper>
      </Piece>
      <Piece at={tl.beat.kata} enter="pop" rotate={-8} seed={7} style={{ left: 720, top: 1060 }}>
        <TornCircle size={200} seed={3}>
          <span style={{ fontSize: 120 }}>?</span>
        </TornCircle>
      </Piece>
    </Camera>
  );
};

// ---------- adegan 2 (angka) ----------
const Scene2: React.FC = () => {
  const tl = useContext(TlCtx);
  const b = tl.beat;
  return (
    <Camera from={tl.sceneAt.s2} to={tl.sceneAt.s3}>
      <SheetBg seed={3} texture="grid" color={KOLASE.paperLight} />
      <Piece at={tl.sceneAt.s2 + 4} enter="left" rotate={-1.5} seed={8} style={{ left: 70, top: 180, width: 880 }}>
        <KHeadline size={120}>
          Angka <Mark at={tl.sceneAt.s2 + 12}>penting</Mark>
        </KHeadline>
      </Piece>
      <Piece at={b.n365 - 4} enter="drop" rotate={-4} seed={9} style={{ left: 230, top: 460 }}>
        <TornCircle size={560} seed={2}>
          <span style={{ fontSize: 210 }}>
            <CountUp at={b.n365} frames={28} to={365} />
          </span>
        </TornCircle>
      </Piece>
      <HandArrow at={b.muncul} x1={140} y1={1180} x2={250} y2={980} bend={-50} style={{ left: 0, top: 0 }} />
      <Piece at={b.muncul} enter="right" rotate={2} seed={10} style={{ left: 300, top: 1110 }}>
        <TornPaper color={KOLASE.paper} seed={5} style={{ width: 560 }} contentStyle={{ padding: "22px 34px" }}>
          <KHeadline size={56} caps={false}>
            keterangan angka
          </KHeadline>
        </TornPaper>
      </Piece>
    </Camera>
  );
};

// ---------- adegan 3 (penutup) ----------
const Scene3: React.FC = () => {
  const tl = useContext(TlCtx);
  const b = tl.beat;
  return (
    <Camera from={tl.sceneAt.s3} to={tl.total}>
      <SheetBg seed={1} color={KOLASE.paperDark} />
      <Piece at={tl.sceneAt.s3 + 4} enter="drop" rotate={-2} seed={11} style={{ left: 70, top: 220, width: 880 }}>
        <KHeadline size={140} lineHeight={0.95}>
          Ganti
          <br />
          <Mark at={b.teks}>teks ini</Mark>
        </KHeadline>
      </Piece>
      {/* Contoh teks Jepang dengan furigana (opsional, lihat components/Furigana.tsx) */}
      <Piece at={b.teks + 6} enter="pop" rotate={4} seed={12} style={{ left: 120, top: 640 }}>
        <Sticker>
          <TornPaper color={KOLASE.paperLight} seed={2} style={{ width: 620 }} contentStyle={{ padding: "24px 36px" }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 88, color: KOLASE.ink, whiteSpace: "nowrap" }}>
              <Jp text="[見出|みだ]し" />
              <span style={{ fontSize: 50, color: KOLASE.inkSoft }}> = judul</span>
            </div>
          </TornPaper>
        </Sticker>
      </Piece>
      <Piece at={b.naskah - 6} enter="right" seed={14} style={{ left: 380, top: 1040 }}>
        <Tape width={520} height={72} rotate={3}>
          <Label>NAMA CHANNEL</Label>
        </Tape>
      </Piece>
      <Piece at={b.naskah} enter="pop" rotate={-6} seed={13} style={{ left: 120, top: 1000 }}>
        <TornCircle size={190} seed={4}>
          <span style={{ fontSize: 96 }}>✓</span>
        </TornCircle>
      </Piece>
    </Camera>
  );
};

const SCENES: Record<SceneId, React.FC> = { s1: Scene1, s2: Scene2, s3: Scene3 };

export const DemoKolase: React.FC<CaptionProps> = ({ captions, pages }) => {
  const tl = useMemo(() => buildTimeline(captions), [captions]);
  // TransitionSeries layout: scene i is fully visible at sceneAt[i]; its sequence starts T_FRAMES earlier.
  const starts = SCENE_IDS.map((id, i) => (i === 0 ? 0 : tl.sceneAt[id] - T_FRAMES));
  return (
    <KolaseGrainMode.Provider value={GRAIN_MODE}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        <KolaseDefs />
        <Desk />
        <TlCtx.Provider value={tl}>
          <TransitionSeries name="Adegan">
            {SCENE_IDS.flatMap((id, i) => {
              const C = SCENES[id];
              const next = starts[i + 1];
              const dur = next === undefined ? tl.total - starts[i] : next - starts[i] + T_FRAMES;
              const seq = (
                <TransitionSeries.Sequence key={id} name={id} durationInFrames={dur}>
                  <KolaseClock.Provider value={starts[i]}>
                    <C />
                  </KolaseClock.Provider>
                </TransitionSeries.Sequence>
              );
              if (i === 0) return [seq];
              return [
                <TransitionSeries.Transition
                  key={`t-${id}`}
                  presentation={paperSlide(i % 2 ? "up" : "right")}
                  timing={TRANSITION}
                />,
                seq,
              ];
            })}
          </TransitionSeries>
        </TlCtx.Provider>
        <PrintOverlay />
        <WordSubtitle pages={pages} terms={[]} />
      </AbsoluteFill>
    </KolaseGrainMode.Provider>
  );
};
