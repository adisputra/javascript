// Video 40 · 人体の構造と機能③ · 心臓と血液循環 — timing from the real voice-over.
//
// Source of truth: public/v40/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video39/timeline.ts.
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
export const VO_SRC = "v40/vo.wav";
export const VO_JSON = "v40/vo.json";
export const MUSIC_SRC = "v40/music.wav";
/** music.wav is 170.0 s (same file as video 38/39), longer than the video: the fade-out ends at the end of the video. */
export const MUSIC_SEC = 170.0;

/** Word groups never split over two subtitle lines/pages (video 40 only; shared list stays as is). */
export const KEEP_TOGETHER_40 = [
  ...KEEP_TOGETHER,
  "jintai no kouzou to kinou",
  "ketsueki junkan",
  "saikou ketsuatsu",
  "saitei ketsuatsu",
  "shigeki dendoukei",
  "doubou kessetsu",
  "boushitsu kessetsu",
  "hisu soku",
  "purukin'e sen'i",
  "darah vena",
  "darah arteri",
  "darah kaya oksigen",
  "darah miskin oksigen",
  "serambi kanan",
  "serambi kiri",
  "bilik kanan",
  "bilik kiri",
  "seluruh tubuh",
  "arteri koroner",
  "sinyal listrik",
  "isi darahnya",
  "Teman Belajar",
  "video ini",
  "sebelum ujian",
  "video berikutnya",
];

/**
 * TTS spelling → screen spelling (vo.json keeps the TTS spelling; splice.py only fixes -sang).
 * Per naskah v40: shing-bou→shinbou, shing-shitsu→shinshitsu, junkang→junkan, sanseng-beng→sansenben,
 * soubou-beng→soubouben, kang-doumyaku→kandoumyaku, deng-doukei→dendoukei, purukin-e sen-i→purukin'e sen'i,
 * doumyaku-ketsu/joumyaku-ketsu→doumyakuketsu/joumyakuketsu.
 */
const SCREEN_SPELLING: [RegExp, string][] = [
  [/^shing-(bou|shitsu)/, "shin$1"],
  [/junkang/, "junkan"],
  [/^sanseng-beng/, "sansenben"],
  [/^soubou-beng/, "soubouben"],
  [/^kang-doumyaku/, "kandoumyaku"],
  [/^deng-doukei/, "dendoukei"],
  [/^purukin-e/, "purukin'e"],
  [/^sen-i/, "sen'i"],
  [/^(dou|jou)myaku-ketsu/, "$1myakuketsu"],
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

export type Video40Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = [
  "cover",
  "hook",
  "title",
  "chambers",
  "systemic",
  "pulmonary",
  "trap",
  "valves",
  "coronary",
  "pressure",
  "conduction",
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
  s.hook = at("Namanya");
  s.title = at("Ini", at("ujian", s.hook));
  s.chambers = at("Jantung", s.title);
  s.systemic = at("Jalur", s.chambers);
  s.pulmonary = at("Jalur", at("daijoumyaku", s.systemic));
  s.trap = at("Ini", s.pulmonary);
  s.valves = at("Katup", s.trap);
  s.coronary = at("Jantung", s.valves);
  s.pressure = at("Saat", s.coronary);
  s.conduction = at("Detak", s.pressure);
  s.recap = at("Ingat", s.conduction);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const qA = at("A", s.quiz);
  const qB = at("B", qA);
  const b: Record<string, number> = {
    hkTapi: at("tapi", s.hook),
    hkJebakan: at("jebakan", s.hook),
    hkUjian: at("ujian", s.hook),
    tiBagian: at("bagian", s.title),
    tiJintai: at("jintai", s.title),
    tiShinzou: at("shinzou", s.title),
    tiKetsueki: at("ketsueki", s.title),
    chEmpat: at("empat", s.chambers),
    chAtas: at("Di", s.chambers),
    chBawah: at("Di", at("shinbou", s.chambers)),
    chKanan: at("Masing-masing", s.chambers),
    syTai: at("taijunkan", s.systemic),
    syLV: at("Dari", s.systemic),
    syAo: at("daidoumyaku", s.systemic),
    syBody: at("seluruh", s.systemic),
    syUsed: at("Setelah", s.systemic),
    syVc: at("daijoumyaku", s.systemic),
    syRA: at("serambi", at("daijoumyaku", s.systemic)),
    puHai: at("haijunkan", s.pulmonary),
    puRV: at("Dari", s.pulmonary),
    puPa: at("haidoumyaku", s.pulmonary),
    puLung: at("mengambil", s.pulmonary),
    puPv: at("haijoumyaku", s.pulmonary),
    // "…lalu kembali ke serambi kiri lewat haijoumyaku": the vein is drawn from "kembali" to the end of
    // "haijoumyaku"; 左心房 lights at "serambi" (said before the vessel name).
    puBack: at("kembali", at("mengambil", s.pulmonary)),
    puLA: at("serambi", at("kembali", at("mengambil", s.pulmonary))),
    puPvEnd: endOf("haijoumyaku", s.pulmonary),
    trPa: at("Haidoumyaku", s.trap),
    trPv: at("Haijoumyaku", s.trap),
    trDef: at("Arteri", s.trap),
    trVena: at("vena", at("Arteri", s.trap)),
    trBukan: at("Bukan", s.trap),
    vlTri: at("sansenben", s.valves),
    vlMit: at("soubouben", s.valves),
    coKan: at("kandoumyaku", s.coronary),
    prHigh: at("saikou", s.pressure),
    prRelax: at("Saat", at("saikou", s.pressure)),
    prLow: at("saitei", s.pressure),
    cd1: at("doubou", s.conduction),
    cd2: at("boushitsu", s.conduction),
    cd3: at("hisu", s.conduction),
    cd4: at("purukin'e", s.conduction),
    rc1: at("Peredaran", s.recap),
    rc2: at("Katup", s.recap),
    rc3: at("Sinyal", s.recap),
    qzTanaka: at("Tanaka-san", s.quiz),
    qzAsk: at("Pembuluh", s.quiz),
    qzA: qA,
    qzB: qB,
    qzBEnd: endOf("Haijoumyaku", qB),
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
export const calculateVideo40Metadata: CalculateMetadataFunction<Video40Props> = async ({ abortSignal }) => {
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
    KEEP_TOGETHER_40,
  );
  const captions = paged;
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
