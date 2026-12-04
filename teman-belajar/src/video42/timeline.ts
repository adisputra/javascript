// Video 42 · 人体の構造と機能⑤ · 消化と吸収 — timing from the real voice-over.
//
// Source of truth: public/v42/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video41/timeline.ts.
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
export const VO_SRC = "v42/vo.wav";
export const VO_JSON = "v42/vo.json";
export const MUSIC_SRC = "v42/music.wav";
/** music.wav is 170.0 s (same file as video 38–41), longer than the video: the fade-out ends at the end of the video. */
export const MUSIC_SEC = 170.0;

/** Word groups never split over two subtitle lines/pages (video 42 only; shared list stays as is). */
export const KEEP_TOGETHER_42 = [
  ...KEEP_TOGETHER,
  "jintai no kouzou to kinou",
  "shouka to kyuushuu",
  "enge hansha",
  "enge no goki moderu",
  "air liur",
  "saluran napas",
  "usus halus",
  "usus besar",
  "kantong empedu",
  "getah pankreas",
  "pencernaan lemak",
  "nutrisi utama",
  "satu setengah meter",
  "lima tahap",
  "Lima tahap",
  "sisa air",
  "Teman Belajar",
  "video ini",
  "sebelum ujian",
  "video berikutnya",
];

/**
 * TTS spelling → screen spelling (vo.json keeps the TTS spelling; splice.py only fixes -sang).
 * Per naskah v42: eng-ge→enge, hang-sha→hansha, go-ki→goki, seng-kouki→senkouki, jung-biki→junbiki,
 * go-eng→goen, zeng-dou→zendou, fung-mong→funmon, yuumong→yuumon, kang-zou→kanzou, tang-juu→tanjuu, tan-nou→tannou.
 */
const SCREEN_SPELLING: [RegExp, string][] = [
  [/^eng-ge/, "enge"],
  [/^hang-sha/, "hansha"],
  [/^go-ki/, "goki"],
  [/^([Ss])eng-kouki/, "$1enkouki"],
  [/^([Jj])ung-biki/, "$1unbiki"],
  [/^go-eng/, "goen"],
  [/^zeng-dou/, "zendou"],
  [/^fung-mong/, "funmon"],
  [/^yuumong/, "yuumon"],
  [/^([Kk])ang-zou/, "$1anzou"],
  [/^tang-juu/, "tanjuu"],
  [/^tan-nou/, "tannou"],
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

export type Video42Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = ["cover", "hook", "title", "model", "phases", "organs", "recap", "quiz", "cta", "outro"] as const;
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
  s.hook = at("Saat");
  s.title = at("Ini", at("ujian", s.hook));
  s.model = at("Proses", s.title);
  s.phases = at("Satu", s.model);
  const ph2 = at("Dua", s.phases);
  const ph3 = at("Tiga", ph2);
  const ph4 = at("Empat", ph3);
  const ph5 = at("Lima", ph4);
  s.organs = at("Lambung", ph5);
  const small = at("Shouchou", s.organs);
  const large = at("Daichou", small);
  const liver = at("Kanzou", large);
  const tannou = at("tannou", liver);
  const pan = at("Suizou", liver);
  s.recap = at("Ingat", pan);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const qA = at("A", s.quiz);
  const qB = at("B", qA);
  const rc2 = at("Nutrisi", s.recap);
  const b: Record<string, number> = {
    hkParu: at("paru-paru", s.hook),
    hkJawab: at("Jawabannya", s.hook),
    hkUjian: at("penting", s.hook),
    tiBagian: at("bagian", s.title),
    tiJintai: at("jintai", s.title),
    tiShouka: at("shouka", s.title),
    tiPencernaan: at("pencernaan", s.title),
    moLima: at("lima", s.model),
    moName: at("sesshoku", s.model),
    ph1: s.phases,
    p1Kenal: at("mengenali", s.phases),
    p1Liur: at("air", s.phases),
    ph2,
    p2Kunyah: at("dikunyah", ph2),
    p2Shokkai: at("shokkai", ph2),
    ph3,
    p3Lidah: at("Lidah", ph3),
    p3Intou: at("intou", ph3),
    ph4,
    p4Sentuh: at("menyentuh", ph4),
    p4Hansha: at("hansha", ph4),
    p4Kou: at("Koutougai", ph4),
    p4Tutup: at("menutup", ph4),
    p4Gagal: at("Kalau", ph4),
    p4Goen: at("goen", ph4),
    ph5,
    p5Turun: at("turun", ph5),
    p5Lambung: at("lambung", ph5),
    p5Zendou: at("zendou", ph5),
    orStomach: s.organs,
    orFun: at("funmon", s.organs),
    orYuu: at("yuumon", s.organs),
    orSmall: small,
    orJuuni: at("juunishichou", small),
    orKuu: at("kuuchou", small),
    orKai: at("kaichou", small),
    orNutri: at("Nutrisi", small),
    orLarge: large,
    orLargeAir: at("menyerap", large),
    orFeses: at("feses", large),
    orLiver: liver,
    orTanjuu: at("tanjuu", liver),
    orTannou: tannou,
    orToJuuni: at("juunishichou", tannou),
    orLemak: at("membantu", tannou),
    orPan: pan,
    orGetah: at("getah", pan),
    orTiga: at("tiga", pan),
    rc1: at("Lima", s.recap),
    rc2,
    rc3: at("daichou", rc2),
    rc4: at("Empedu", rc2),
    qzKimura: at("Kimura-san", s.quiz),
    qzBelum: at("Makanannya", s.quiz),
    qzAsk: at("Ini", s.quiz),
    qzA: qA,
    qzB: qB,
    qzBEnd: endOf("Senkouki", qB),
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
export const calculateVideo42Metadata: CalculateMetadataFunction<Video42Props> = async ({ abortSignal }) => {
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
    KEEP_TOGETHER_42,
  );
  const captions = paged;
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
