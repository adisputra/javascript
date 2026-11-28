// Video 33 · 介護の基本⑥ · ヒヤリハット / ハインリッヒの法則 — timing from the real voice-over.
//
// Source of truth: public/v33/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and every in-scene beat are looked up by the
// spoken word, so re-recording the voice only needs a new vo.json.
import { springTiming } from "@remotion/transitions";
import type { CalculateMetadataFunction } from "remotion";
import { staticFile } from "remotion";
import { FONT } from "../theme";
import {
  makeFinder,
  paginate,
  toPages,
  toWordCaptions,
  type CaptionPage,
  type VoJson,
  type WordCaption,
} from "../components/materi/wordCaptions";
import { SUBTITLE_FONT_SIZE, SUBTITLE_FONT_WEIGHT, SUBTITLE_TEXT_WIDTH } from "../components/materi/WordSubtitle";

export const FPS = 30;
export const VO_OFFSET = 1.0; // s
export const END_HOLD = 2.2; // s after the last word + offset
export const VO_SRC = "v33/vo.wav";
export const MUSIC_SRC = "v33/music.wav";

/** Scene transition: smooth (no bounce) spring, 16 frames. Also used to place scenes. */
export const TRANSITION = springTiming({ config: { damping: 200 }, durationInFrames: 16 });
export const T_FRAMES = TRANSITION.getDurationInFrames({ fps: FPS });

export type Video33Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = [
  "cover",
  "hook",
  "title",
  "hiyari",
  "pyramid",
  "sign",
  "report",
  "purpose",
  "culture",
  "recap",
  "quiz",
  "cta",
  "outro",
] as const;
export type SceneId = (typeof SCENE_IDS)[number];

export type Timeline = {
  /** Global frame at which each scene is fully on screen (its transition has finished). */
  sceneAt: Record<SceneId, number>;
  /** Global frames of in-scene beats. */
  beat: Record<string, number>;
  total: number;
};

export const buildTimeline = (captions: WordCaption[]): Timeline => {
  const { at, endOf, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const s: Record<string, number> = {};
  // Scenes, in order; each search starts after the previous scene so repeated words resolve correctly.
  s.hook = at("Seorang");
  s.title = at("Hari", s.hook);
  s.hiyari = at("Hiyari", s.title);
  s.pyramid = at("Hainrihhi", s.hiyari);
  s.sign = at("Jadi", s.pyramid);
  s.report = at("Karena", s.sign);
  s.purpose = at("Tujuannya", s.report);
  s.culture = at("Kalau", s.purpose);
  s.recap = at("Ingat", s.culture);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const b: Record<string, number> = {
    hookQ: at("Apakah", s.hook),
    hookNo: at("tidak", at("Menurut", s.hook)),
    titleH: at("hiyari", s.title),
    titleL: at("Hainrihhi", s.title),
    hiyCedera: at("tapi", s.hiyari),
    hiyEx: at("Misalnya", s.hiyari),
    hiySadar: at("sadar", s.hiyari),
    pyr1: at("satu", s.pyramid),
    pyr29: at("dua", s.pyramid),
    pyr300: at("tiga", s.pyramid),
    ratio: at("Satu", s.pyramid),
    ratio29: at("dua", at("Satu", s.pyramid)),
    ratio300: at("tiga", at("Satu", s.pyramid)),
    signKalau: at("Kalau", s.sign),
    repHH: at("lewat", s.report),
    repJiko: at("Kecelakaan", s.report),
    purNot: at("bukan", s.purpose),
    purYes: at("tapi", s.purpose),
    purCause: at("penyebab", s.purpose),
    purShare: at("berbagi", s.purpose),
    culHidden: at("tersembunyi", s.culture),
    culRisk: at("Ini", s.culture),
    rc1: at("Satu", s.recap),
    rc2: at("Hampir", s.recap),
    rc3: at("Laporan", s.recap),
    qzSato: at("Sato-san", s.quiz),
    qzSlip: at("Kursinya", s.quiz),
    qzAsk: at("Apa", s.quiz),
    qzA: at("A", s.quiz),
    qzB: at("B", s.quiz),
    qzBEnd: endOf("cedera", at("B", s.quiz)),
    ctaSave: s.cta,
    ctaFollow: at("Follow", s.cta),
    ctaComment: at("Tulis", s.cta),
  };

  const sceneAt = { cover: 0 } as Record<SceneId, number>;
  SCENE_IDS.forEach((id) => {
    if (id !== "cover") sceneAt[id] = f(s[id]);
  });
  const beat: Record<string, number> = {};
  Object.entries(b).forEach(([k, v]) => (beat[k] = f(v)));
  return { sceneAt, beat, total: Math.ceil((end + END_HOLD) * FPS) };
};

/**
 * TransitionSeries layout. Scene i becomes fully visible at sceneAt[i] (= the first word it
 * illustrates), so its sequence starts T_FRAMES earlier and the previous sequence is extended
 * by the overlap.
 */
export const sequenceLayout = (tl: Timeline) => {
  const starts = SCENE_IDS.map((id, i) => (i === 0 ? 0 : tl.sceneAt[id] - T_FRAMES));
  return SCENE_IDS.map((id, i) => {
    const from = starts[i];
    const next = starts[i + 1];
    const durationInFrames = next === undefined ? tl.total - from : next - from + T_FRAMES;
    return { id, from, durationInFrames };
  });
};

const loadFonts = async () => {
  try {
    await document.fonts.load(`${SUBTITLE_FONT_WEIGHT} ${SUBTITLE_FONT_SIZE}px "Noto Sans JP"`, "Aa");
    await document.fonts.ready;
  } catch (e) {
    console.error(e);
  }
};

/** Reads vo.json, builds word captions + 2-line subtitle pages, and sets the duration from the voice. */
export const calculateVideo33Metadata: CalculateMetadataFunction<Video33Props> = async ({ abortSignal }) => {
  const res = await fetch(staticFile("v33/vo.json"), { signal: abortSignal });
  const vo = (await res.json()) as VoJson;
  await loadFonts();
  const captions = paginate(toWordCaptions(vo, VO_OFFSET), {
    fontFamily: FONT,
    fontSize: SUBTITLE_FONT_SIZE,
    fontWeight: SUBTITLE_FONT_WEIGHT,
    maxWidth: SUBTITLE_TEXT_WIDTH,
  });
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
