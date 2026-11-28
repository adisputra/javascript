// Video 34 · 介護の基本⑦ · ストレス・コーピング — timing from the real voice-over.
//
// Source of truth: public/v34/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video33/timeline.ts.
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
import { SUBTITLE_FONT_SIZE, SUBTITLE_FONT_WEIGHT, SUBTITLE_TEXT_WIDTH } from "../components/materi/WordSubtitle";

export const FPS = 30;
export const VO_OFFSET = 1.0; // s
export const END_HOLD = 2.2; // s after the last word + offset
export const VO_SRC = "v34/vo.wav";
export const VO_JSON = "v34/vo.json";
export const MUSIC_SRC = "v34/music.wav";

/** Word groups never split over two subtitle lines/pages (video 34 only; shared list stays as is). */
export const KEEP_TOGETHER_34 = [
  ...KEEP_TOGETHER,
  "shouten gata",
  "sutoresu koopingu",
  "sutoresu hannou",
  "sutoresu chekku",
  "moetsuki shoukougun",
  "rekan kerja",
  "video lucu",
  "sulit tidur",
  "sakit kepala",
  "mudah marah",
  "tidak semangat",
  "sisi lain",
  "tempat kerja",
  "shift malam",
  "beban kerja",
  "atasan atau senior",
  "sekali setahun",
  "lansia dengan aman",
];

/**
 * Quiz options are read as "A. Bercerita…": the "." would end the subtitle page after a lone "A.".
 * Show them as "A) …" instead so the letter stays with its option.
 */
const joinOptionLetters = (caps: WordCaption[]): WordCaption[] =>
  caps.map((c, i) =>
    /^ [AB]\.$/.test(c.text) && caps[i + 1]?.segment === c.segment ? { ...c, text: c.text.replace(".", ")") } : c,
  );

/** Transition: smooth spring, 16 frames (same as video 33). */
export const TRANSITION = springTiming({ config: { damping: 200 }, durationInFrames: 16 });
export const T_FRAMES = TRANSITION.getDurationInFrames({ fps: FPS });

export type Video34Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = [
  "cover",
  "hook",
  "title",
  "stressor",
  "reaction",
  "coping",
  "burnout",
  "support",
  "recap",
  "quiz",
  "cta",
  "outro",
] as const;
export type SceneId = (typeof SCENE_IDS)[number];

export type Timeline = {
  sceneAt: Record<SceneId, number>;
  beat: Record<string, number>;
  total: number;
};

export const buildTimeline = (captions: WordCaption[]): Timeline => {
  const { at, endOf, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const s: Record<string, number> = {};
  s.hook = at("Setelah");
  s.title = at("Hari", s.hook);
  s.stressor = at("Penyebab", s.title);
  s.reaction = at("Reaksi", s.stressor);
  s.coping = at("Usaha", s.reaction);
  s.burnout = at("Stres", at("Keduanya", s.coping));
  s.support = at("Karena", s.burnout);
  s.recap = at("Ingat", s.support);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const satu = at("Satu", s.coping);
  const dua = at("Dua", satu);
  const b: Record<string, number> = {
    hookShift: at("shift", s.hook),
    hookWatch: at("menonton", s.hook),
    hookLega: at("lega", s.hook),
    hookQ: at("Itu", s.hook),
    hookTwo: at("dua", s.hook),
    titleT: at("sutoresu", s.title),
    titleCara: at("cara", s.title),
    stTerm: at("sutoressaa", s.stressor),
    st1: at("beban", s.stressor),
    st2: at("shift", s.stressor),
    st3: at("hubungan", s.stressor),
    reTubuh: at("tubuh", s.reaction),
    reTerm: at("sutoresu", s.reaction),
    re1: at("sulit", s.reaction),
    re2: at("sakit", s.reaction),
    re3: at("mudah", s.reaction),
    re4: at("tidak", s.reaction),
    cpTerm: at("sutoresu", s.coping),
    cpTwo: at("dua", s.coping),
    cpOne: satu,
    cp1Def: at("menyelesaikan", satu),
    cp1Ex1: at("belajar", satu),
    cp1Ex2: at("menyusun", satu),
    cpTwoCol: dua,
    cp2Def: at("mengelola", dua),
    cp2Ex1: at("bercerita", dua),
    cp2Ex2: at("berolahraga", dua),
    cp2Ex3: at("melihat", dua),
    cpVideo: at("Menonton", dua),
    cpVideoTerm: at("joudou", at("Menonton", dua)),
    cpBoth: at("Keduanya", dua),
    boBaan: at("baanauto", s.burnout),
    boMoe: at("moetsuki", s.burnout),
    bo1: at("kelelahan", s.burnout),
    bo2: at("dingin", s.burnout),
    bo3: at("merasa", s.burnout),
    su1: at("soudan", s.support),
    su2: at("suupaabijon", s.support),
    su2Who: at("atasan", s.support),
    su3: at("sutoresu", s.support),
    su3Year: at("pemeriksaan", s.support),
    rc1: at("Penyebab", s.recap),
    rc1b: at("reaksinya", s.recap),
    rc2: at("Mondai", s.recap),
    rc2b: at("Joudou", s.recap),
    rc3: at("Stres", s.recap),
    rc3b: at("baanauto", s.recap),
    qzKimura: at("Kimura-san", s.quiz),
    qzRefuse: at("menolak", s.quiz),
    qzAsk: at("Mana", s.quiz),
    qzA: at("A", s.quiz),
    qzB: at("B", s.quiz),
    qzBEnd: endOf("lain", at("B", s.quiz)),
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

/** TransitionSeries layout: scene i is fully visible at sceneAt[i]; its sequence starts T_FRAMES earlier. */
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
export const calculateVideo34Metadata: CalculateMetadataFunction<Video34Props> = async ({ abortSignal }) => {
  const res = await fetch(staticFile(VO_JSON), { signal: abortSignal });
  const vo = (await res.json()) as VoJson;
  await loadFonts();
  const captions = paginate(
    joinOptionLetters(toWordCaptions(vo, VO_OFFSET)),
    {
      fontFamily: FONT,
      fontSize: SUBTITLE_FONT_SIZE,
      fontWeight: SUBTITLE_FONT_WEIGHT,
      maxWidth: SUBTITLE_TEXT_WIDTH,
    },
    30,
    KEEP_TOGETHER_34,
  );
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
