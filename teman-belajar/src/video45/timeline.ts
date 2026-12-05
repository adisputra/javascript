// Video 45 · 人体の構造と機能⑧ · 感覚器と皮膚 — timing from the real voice-over.
//
// Source of truth: public/v45/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video44/timeline.ts.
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
export const VO_SRC = "v45/vo.wav";
export const VO_JSON = "v45/vo.json";
export const MUSIC_SRC = "v45/music.wav";
/** music.wav is 170.0 s (same file as video 38–44), longer than the video: the fade-out ends at the end of the video. */
export const MUSIC_SEC = 170.0;

/** Word groups never split over two subtitle lines/pages (video 45 only; shared list stays as is). */
export const KEEP_TOGETHER_45 = [
  ...KEEP_TOGETHER,
  "jintai no kouzou to kinou",
  "hika soshiki",
  "organ indra",
  "lensa mata",
  "telinga luar",
  "telinga tengah",
  "telinga dalam",
  "gendang telinga",
  "tiga tulang kecil",
  "penghantar suara",
  "penerima suara",
  "sinyal saraf",
  "bernada tinggi",
  "vitamin D",
  "asam lemah",
  "Teman Belajar",
  "video ini",
  "sebelum ujian",
  "video berikutnya",
];

/**
 * TTS spelling → screen spelling (vo.json keeps the TTS spelling; splice.py only fixes -sang).
 * Per naskah v45: kang-kakuki→kankakuki, den-ong-kei→den'onkei, kan-ong-kei→kan'onkei, hang-kikang→hankikan,
 * shim-pi→shinpi, tsuchi-/kinuta-/abumi-kotsu→tsuchikotsu/kinutakotsu/abumikotsu.
 */
const SCREEN_SPELLING: [RegExp, string][] = [
  [/^([Kk])ang-kakuki/, "$1ankakuki"],
  [/^([Dd])en-ong-kei/, "$1en'onkei"],
  [/^([Kk])an-ong-kei/, "$1an'onkei"],
  [/^([Hh])ang-kikang/, "$1ankikan"],
  [/^([Ss])him-pi/, "$1hinpi"],
  [/^([Tt])suchi-kotsu/, "$1suchikotsu"],
  [/^([Kk])inuta-kotsu/, "$1inutakotsu"],
  [/^([Aa])bumi-kotsu/, "$1bumikotsu"],
];
export const toScreenSpelling = (caps: WordCaption[]): WordCaption[] =>
  caps.flatMap((c) => {
    let t = c.text.trim();
    SCREEN_SPELLING.forEach(([re, to]) => (t = t.replace(re, to)));
    const parts = t.split(" ");
    if (parts.length === 1) return [{ ...c, text: " " + t }];
    const total = parts.reduce((n, p) => n + p.length, 0);
    let ms = c.startMs;
    return parts.map((p) => {
      const startMs = ms;
      const endMs = Math.round(ms + ((c.endMs - c.startMs) * p.length) / total);
      ms = endMs;
      return { ...c, text: " " + p, startMs, endMs, timestampMs: Math.round((startMs + endMs) / 2) };
    });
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

export type Video45Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = [
  "cover",
  "hook",
  "title",
  "iris",
  "lens",
  "retina",
  "ear",
  "conduct",
  "sense",
  "aging",
  "skin",
  "elder",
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
  s.hook = at("Lensa");
  s.title = at("Ini", at("mengaturnya", s.hook));
  s.iris = at("Mulai", s.title);
  s.lens = at("Suishoutai", s.iris);
  s.retina = at("Bayangan", s.lens);
  s.ear = at("Telinga", s.retina);
  s.conduct = at("Gaiji", at("dalam", s.ear));
  s.sense = at("Naiji", s.conduct);
  s.aging = at("Pada", s.sense);
  s.skin = at("Terakhir", s.aging);
  s.elder = at("Kulit", at("lemah", s.skin));
  s.recap = at("Ingat", s.elder);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const qA = at("A", s.quiz);
  const qB = at("B", qA);
  const kagyuu = at("Kagyuu", s.sense);
  const lindung = at("melindungi", s.skin);
  const b: Record<string, number> = {
    hkTebal: at("menebal", s.hook),
    hkTipis: at("menipis", s.hook),
    hkSiapa: at("Siapa", s.hook),
    tiBagian: at("bagian", s.title),
    tiJintai: at("jintai", s.title),
    tiKan: at("kankakuki", s.title),
    tiHifu: at("hifu", s.title),
    irKousai: at("Kousai", s.iris),
    irCahaya: at("cahaya", s.iris),
    lnFokus: at("fokus", s.lens),
    lnMou: at("mouyoutai", s.lens),
    lnDekat: at("menebal", s.lens),
    lnJauh: at("menipis", s.lens),
    rtMou: at("moumaku", s.retina),
    rtSinyal: at("sinyalnya", s.retina),
    rtOtak: at("otak", s.retina),
    erGai: at("gaiji", s.ear),
    erChuu: at("chuuji", s.ear),
    erNai: at("naiji", s.ear),
    cdDen: at("den'onkei", s.conduct),
    cdSuara: at("Suara", s.conduct),
    cdKomaku: at("komaku", s.conduct),
    cdJisho: at("jishoukotsu", s.conduct),
    cdTsuchi: at("tsuchikotsu", s.conduct),
    cdKinuta: at("kinutakotsu", s.conduct),
    cdAbumi: at("abumikotsu", s.conduct),
    snKan: at("kan'onkei", s.sense),
    snKagyuu: kagyuu,
    snSinyal: at("sinyal", kagyuu),
    snHan: at("Hankikan", s.sense),
    snSeimbang: at("keseimbangan", s.sense),
    agTinggi: at("tinggi", s.aging),
    agKan: at("kan'onkei", s.aging),
    agJadi: at("Jadi", s.aging),
    agJelas: at("jelas", s.aging),
    agPelan: at("perlahan", s.aging),
    agNada: at("nadanya", s.aging),
    skHyou: at("hyouhi", s.skin),
    skShin: at("shinpi", s.skin),
    skHika: at("hika", s.skin),
    skTouch: at("sentuhan", s.skin),
    skSuhu: at("suhu", s.skin),
    skNyeri: at("nyeri", s.skin),
    skLindung: lindung,
    skAtur: at("mengatur", lindung),
    skVit: at("vitamin", s.skin),
    skAsam: at("Permukaannya", s.skin),
    elTipis: at("tipis", s.elder),
    elKering: at("kering", s.elder),
    elLuka: at("mudah", s.elder),
    rc1: at("Ketebalan", s.recap),
    rc2: at("Telinga", s.recap),
    rc3: at("Kulit", s.recap),
    qzYamada: at("Yamada-san", s.quiz),
    qzAsk: at("Bagian", s.quiz),
    qzA: qA,
    qzB: qB,
    qzBEnd: endOf("Kagyuu", qB),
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
export const calculateVideo45Metadata: CalculateMetadataFunction<Video45Props> = async ({ abortSignal }) => {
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
    KEEP_TOGETHER_45,
  );
  const captions = paged;
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
