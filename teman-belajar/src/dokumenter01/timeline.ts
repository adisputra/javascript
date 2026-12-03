// Dokumenter 01 · "Kenapa Jepang Butuh Kita?" — SAMPLE (adegan 1–3) in the kolase style.
//
// Source of truth: public/dok01/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET s. Scene starts and beats are looked up by spoken word (forward search) like video 37.
// Spoken numbers are shown as digits in the subtitle (NUMBER_RULES), and beats look them up
// by their digit form ("2040", "7%").
import { springTiming } from "@remotion/transitions";
import type { CalculateMetadataFunction } from "remotion";
import { staticFile } from "remotion";
import { FONT } from "../theme";
import {
  KEEP_TOGETHER,
  makeFinder,
  paginate,
  toPages,
  toWordCaptions,
  type CaptionPage,
  type VoJson,
  type WordCaption,
} from "../components/materi/wordCaptions";
import {
  SUBTITLE_FONT_SIZE,
  SUBTITLE_FONT_WEIGHT,
  SUBTITLE_TEXT_WIDTH,
} from "../components/materi/WordSubtitle";
import {
  digitsInCaptions,
  type NumberRule,
} from "../components/kolase/numberWords";
import type { SfxCue } from "../components/kolase/Overlays";

export const FPS = 30;
export const VO_OFFSET = 0.5; // s — frame 0 is the cover, the voice starts right after
export const LOGO_DELAY = 0.5; // s after the last word: TB logo cut-out
export const LOGO_HOLD = 1.8; // s the logo stays
export const VO_SRC = "dok01/vo.wav";
export const VO_JSON = "dok01/vo.json";
export const MUSIC_SRC = "dok01/music.wav";
export const SFX_DIR = "dok01/sfx";

export const NUMBER_RULES: NumberRule[] = [
  { from: "dua ribu empat puluh", to: "2040" },
  { from: "satu dari tiga", to: "1 dari 3" },
  { from: "enam puluh lima", to: "65" },
  { from: "seribu sembilan ratus tujuh puluh", to: "1970" },
  { from: "tujuh persen", to: "7%" },
  { from: "dua puluh empat", to: "24" },
  { from: "empat belas persen", to: "14%" },
  { from: "seratus", to: "100" },
];

export const KEEP_TOGETHER_DOK01 = [
  ...KEEP_TOGETHER,
  "1 dari 3",
  "65 tahun",
  "24 tahun",
  "100 tahun",
  "Negara-negara Eropa",
];

/** Paper slide with a little bounce. */
export const TRANSITION = springTiming({
  config: { damping: 15, stiffness: 120 },
  durationInFrames: 18,
});
export const T_FRAMES = TRANSITION.getDurationInFrames({ fps: FPS });

export type Dok01Props = { captions: WordCaption[]; pages: CaptionPage[] };

export const SCENE_IDS = ["s1", "s2", "s3", "logo"] as const;
export type SceneId = (typeof SCENE_IDS)[number];

export type Timeline = {
  sceneAt: Record<SceneId, number>;
  beat: Record<string, number>;
  total: number;
  voEnd: number;
};

export const buildTimeline = (captions: WordCaption[]): Timeline => {
  const { at, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const s: Record<string, number> = {};
  s.s2 = at("Lalu") - 0.15;
  s.s3 = at("Jepang", s.s2) - 0.1;
  const end = lastEnd();
  s.logo = end + LOGO_DELAY;

  const b: Record<string, number> = {
    tahun: at("Tahun"),
    y2040: at("2040"),
    satu: at("1"),
    orang: at("orang"),
    k65: at("65"),
    siapa: at("siapa", s.s2),
    merawat: at("merawat", s.s2),
    jawab: at("Jawabannya", s.s2),
    sebagian: at("sebagian", s.s2),
    kita: at("kita", s.s2),
    cepat: at("cepat", s.s3),
    y1970: at("1970", s.s3),
    p7: at("7%", s.s3),
    hanya: at("Hanya", s.s3),
    y24: at("24", s.s3),
    p14: at("14%", s.s3),
    eropa: at("Eropa", s.s3),
    puluhan: at("puluhan", s.s3),
    seratus: at("100", s.s3),
    sama: at("sama", s.s3),
  };

  const sceneAt = { s1: 0 } as Record<SceneId, number>;
  SCENE_IDS.forEach((id) => {
    if (id !== "s1") sceneAt[id] = f(s[id]);
  });
  const beat: Record<string, number> = {};
  Object.entries(b).forEach(([k, v]) => (beat[k] = f(v)));
  return {
    sceneAt,
    beat,
    total: Math.ceil((s.logo + LOGO_HOLD) * FPS),
    voEnd: f(end),
  };
};

/** TransitionSeries layout: scene i is fully visible at sceneAt[i]; its sequence starts T_FRAMES earlier. */
export const sequenceLayout = (tl: Timeline) => {
  const starts = SCENE_IDS.map((id, i) =>
    i === 0 ? 0 : tl.sceneAt[id] - T_FRAMES,
  );
  return SCENE_IDS.map((id, i) => {
    const from = starts[i];
    const next = starts[i + 1];
    const durationInFrames =
      next === undefined ? tl.total - from : next - from + T_FRAMES;
    return { id, from, durationInFrames };
  });
};

/** Every sound effect (absolute frames). Each visual move has its sound. */
export const sfxCues = (tl: Timeline): SfxCue[] => {
  const b = tl.beat;
  const S = tl.sceneAt;
  return [
    // scene 1 (cover is already on the desk at frame 0)
    { at: b.satu, name: "marker" },
    { at: b.orang - 2, name: "thud" },
    { at: b.k65, name: "marker" },
    { at: b.k65 + 6, name: "slap" },
    // scene 2
    { at: S.s2 - T_FRAMES, name: "swish" },
    { at: S.s2 + 4, name: "slap" },
    { at: S.s2 + 10, name: "swish" },
    { at: b.siapa, name: "thud" },
    { at: b.jawab, name: "tear" },
    { at: b.jawab + 8, name: "slap" },
    { at: b.sebagian, name: "slap" },
    { at: b.sebagian + 8, name: "thud" },
    { at: b.kita, name: "marker" },
    // scene 3
    { at: S.s3 - T_FRAMES, name: "swish" },
    { at: S.s3 + 4, name: "slap" },
    { at: b.cepat, name: "marker" },
    { at: b.y1970, name: "thud" },
    { at: b.p7, name: "slap" },
    { at: b.hanya, name: "swish" },
    { at: b.y24, name: "thud" },
    { at: b.y24 + 10, name: "slap" },
    { at: b.p14, name: "slap" },
    { at: b.eropa, name: "swish" },
    { at: b.seratus, name: "swish" },
    // logo
    { at: S.logo - T_FRAMES, name: "swish" },
    { at: S.logo + 4, name: "thud" },
  ];
};

const loadFonts = async () => {
  try {
    await document.fonts.load(
      `${SUBTITLE_FONT_WEIGHT} ${SUBTITLE_FONT_SIZE}px "Noto Sans JP"`,
      "Aa0%",
    );
    await document.fonts.ready;
  } catch (e) {
    console.error(e);
  }
};

/** Reads vo.json, builds word captions (numbers as digits) + 2-line pages, sets the duration. */
export const calculateDok01Metadata: CalculateMetadataFunction<
  Dok01Props
> = async ({ abortSignal }) => {
  const res = await fetch(staticFile(VO_JSON), { signal: abortSignal });
  const vo = (await res.json()) as VoJson;
  await loadFonts();
  const captions = paginate(
    digitsInCaptions(toWordCaptions(vo, VO_OFFSET), NUMBER_RULES),
    {
      fontFamily: FONT,
      fontSize: SUBTITLE_FONT_SIZE,
      fontWeight: SUBTITLE_FONT_WEIGHT,
      maxWidth: SUBTITLE_TEXT_WIDTH,
    },
    30,
    KEEP_TOGETHER_DOK01,
  );
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
