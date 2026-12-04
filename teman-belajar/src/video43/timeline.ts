// Video 43 · 人体の構造と機能⑥ · 腎臓と泌尿器 — timing from the real voice-over.
//
// Source of truth: public/v43/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video42/timeline.ts.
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
export const VO_SRC = "v43/vo.wav";
export const VO_JSON = "v43/vo.json";
export const MUSIC_SRC = "v43/music.wav";
/** music.wav is 170.0 s (same file as video 38–42), longer than the video: the fade-out ends at the end of the video. */
export const MUSIC_SEC = 170.0;

/** Word groups never split over two subtitle lines/pages (video 43 only; shared list stays as is). */
export const KEEP_TOGETHER_43 = [
  ...KEEP_TOGETHER,
  "jintai no kouzou to kinou",
  "nyouro kansenshou",
  "saluran kemih",
  "kandung kemih",
  "kapsul Bowman",
  "urin awal",
  "asam amino",
  "kelenjar prostat",
  "buang air kecil",
  "satu sampai dua liter",
  "tiga puluh senti",
  "Teman Belajar",
  "video ini",
  "sebelum ujian",
  "video berikutnya",
];

/**
 * TTS spelling → screen spelling (vo.json keeps the TTS spelling; splice.py only fixes -sang).
 * Per naskah v43: geng-nyou→gennyou, nyou-saikang→nyousaikan, nyou-kang→nyoukan, nyou-dou→nyoudou,
 * zeng-ritsu-seng→zenritsusen, kang-seng-shou→kansenshou.
 */
const SCREEN_SPELLING: [RegExp, string][] = [
  [/^([Gg])eng-nyou/, "$1ennyou"],
  [/^nyou-saikang/, "nyousaikan"],
  [/^([Nn])you-kang/, "$1youkan"],
  [/^([Nn])you-dou/, "$1youdou"],
  [/^zeng-ritsu-seng/, "zenritsusen"],
  [/^kang-seng-shou/, "kansenshou"],
];
export const toScreenSpelling = (caps: WordCaption[]): WordCaption[] =>
  caps.map((c) => {
    const lead = c.text.startsWith(" ") ? " " : "";
    let t = c.text.trim();
    SCREEN_SPELLING.forEach(([re, to]) => (t = t.replace(re, to)));
    return { ...c, text: lead + t };
  });

/**
 * Quiz options are read as "A. Sankaku-kin…": the "." would end the subtitle page after a lone "A.".
 * Show them as "A) …" instead so the letter stays with its option.
 */
const joinOptionLetters = (caps: WordCaption[]): WordCaption[] =>
  caps.map((c, i) =>
    /^ [AB]\.$/.test(c.text) && caps[i + 1]?.segment === c.segment ? { ...c, text: c.text.replace(".", ")") } : c,
  );

/** Transition: smooth spring, 16 frames (same as video 33–38). */
export const TRANSITION = springTiming({ config: { damping: 200 }, durationInFrames: 16 });
export const T_FRAMES = TRANSITION.getDurationInFrames({ fps: FPS });

export type Video43Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = ["cover", "hook", "title", "kidney", "filter", "reabs", "tract", "urethra", "recap", "quiz", "cta", "outro"] as const;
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
  s.hook = at("Setiap");
  s.title = at("Ini", at("sisanya", s.hook));
  s.kidney = at("Ginjal", s.title);
  s.filter = at("Penyaringan", s.kidney);
  s.reabs = at("Lalu", s.filter);
  s.tract = at("Urin", s.reabs);
  const bladder = at("Urin", at("tersangkut", s.tract));
  s.urethra = at("Lalu", bladder);
  const infection = at("Karena", s.urethra);
  s.recap = at("Ingat", infection);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const qA = at("A", s.quiz);
  const qB = at("B", qA);
  const b: Record<string, number> = {
    hkLiter: at("Tapi", s.hook),
    hkSisa: at("Ke", s.hook),
    tiBagian: at("bagian", s.title),
    tiJintai: at("jintai", s.title),
    tiJinzou: at("jinzou", s.title),
    tiHinyouki: at("hinyouki", s.title),
    kdSampah: at("sampah", s.kidney),
    kdUrin: at("membuangnya", s.kidney),
    flShi: at("shikyuutai", s.filter),
    flCairan: at("Cairan", s.filter),
    flBow: at("Bowman", s.filter),
    flGen: at("gennyou", s.filter),
    flAngka: at("seratus", at("gennyou", s.filter)),
    rbSai: at("nyousaikan", s.reabs),
    rbPersen: at("sembilan", s.reabs),
    rbNat: at("natrium", s.reabs),
    rbGlu: at("glukosa", s.reabs),
    rbAmi: at("asam", s.reabs),
    rbDiserap: at("diserap", s.reabs),
    rbJadi: at("Jadi", s.reabs),
    urKan: at("nyoukan", s.tract),
    urCm: at("tiga", s.tract),
    urTiga: at("Nyoukan", s.tract),
    urBatu: at("batu", s.tract),
    blStart: bladder,
    blBou: at("boukou", bladder),
    blLima: at("lima", bladder),
    blRasa: at("Rasa", bladder),
    blIsi: at("seratus", bladder),
    utDou: at("nyoudou", s.urethra),
    utLaki: at("laki-laki", s.urethra),
    utZen: at("zenritsusen", s.urethra),
    utPer: at("perempuan", s.urethra),
    inStart: infection,
    inNaik: at("naik", infection),
    inKan: at("kansenshou", infection),
    rcJalur: at("Jalur", s.recap),
    rcJin: at("jinzou", s.recap),
    rcKan: at("nyoukan", s.recap),
    rcBou: at("boukou", s.recap),
    rcDou: at("nyoudou", s.recap),
    rcGen: at("Gennyou", s.recap),
    rcUretra: at("Uretra", s.recap),
    qzBatu: at("Batu", s.quiz),
    qzAsk: at("Di", s.quiz),
    qzA: qA,
    qzB: qB,
    qzBEnd: endOf("Nyoudou", qB),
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
export const calculateVideo43Metadata: CalculateMetadataFunction<Video43Props> = async ({ abortSignal }) => {
  const res = await fetch(staticFile(VO_JSON), { signal: abortSignal });
  const vo = (await res.json()) as VoJson;
  await loadFonts();
  const paged = paginate(
    joinOptionLetters(toScreenSpelling(toWordCaptions(vo, VO_OFFSET))),
    {
      fontFamily: FONT,
      fontSize: SUBTITLE_FONT_SIZE,
      fontWeight: SUBTITLE_FONT_WEIGHT,
      maxWidth: SUBTITLE_TEXT_WIDTH,
    },
    30,
    KEEP_TOGETHER_43,
  );
  const captions = paged;
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
