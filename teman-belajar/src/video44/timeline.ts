// Video 44 · 人体の構造と機能⑦ · 脳と神経 — timing from the real voice-over.
//
// Source of truth: public/v44/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video43/timeline.ts.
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
export const VO_SRC = "v44/vo.wav";
export const VO_JSON = "v44/vo.json";
export const MUSIC_SRC = "v44/music.wav";
/** music.wav is 170.0 s (same file as video 38–43), longer than the video: the fade-out ends at the end of the video. */
export const MUSIC_SEC = 170.0;

/** Word groups never split over two subtitle lines/pages (video 44 only; shared list stays as is). */
export const KEEP_TOGETHER_44 = [
  ...KEEP_TOGETHER,
  "jintai no kouzou to kinou",
  "nou to shinkei",
  "chuusuu shinkei",
  "Chuusuu shinkei",
  "masshou shinkei",
  "Masshou shinkei",
  "sekizui shinkei",
  "jiritsu shinkei",
  "Jiritsu shinkei",
  "koukan shinkei",
  "Koukan shinkei",
  "fukukoukan shinkei",
  "Fukukoukan shinkei",
  "otak besar",
  "otak kecil",
  "batang otak",
  "saraf pusat",
  "saraf tepi",
  "saraf otonom",
  "sumsum tulang belakang",
  "denyut jantung",
  "saluran napas",
  "buang air kecil",
  "Teman Belajar",
  "video ini",
  "sebelum ujian",
  "video berikutnya",
];

/**
 * TTS spelling → screen spelling (vo.json keeps the TTS spelling; splice.py only fixes -sang).
 * Per naskah v44: zeng-tou-you→zentouyou, touchou-you→touchouyou, sokutou-you→sokutouyou, koutou-you→koutouyou,
 * noukang→noukan, eng-zui→enzui, koukang-shinkei→koukan shinkei, fuku-koukang-shinkei→fukukoukan shinkei,
 * chuusuu-shinkei→chuusuu shinkei, masshou-shinkei→masshou shinkei, nou-shinkei→noushinkei,
 * sekizui-shinkei→sekizui shinkei, jiritsu-shinkei→jiritsu shinkei, shishou-kabu→shishoukabu.
 * A result with a space is split into two subtitle words (time shared by length).
 */
const SCREEN_SPELLING: [RegExp, string][] = [
  [/^([Zz])eng-tou-you/, "$1entouyou"],
  [/^([Tt])ouchou-you/, "$1ouchouyou"],
  [/^([Ss])okutou-you/, "$1okutouyou"],
  [/^([Kk])outou-you/, "$1outouyou"],
  [/^([Nn])oukang/, "$1oukan"],
  [/^([Ee])ng-zui/, "$1nzui"],
  [/^([Ff])uku-koukang-shinkei/, "$1ukukoukan shinkei"],
  [/^([Kk])oukang-shinkei/, "$1oukan shinkei"],
  [/^([Cc])huusuu-shinkei/, "$1huusuu shinkei"],
  [/^([Mm])asshou-shinkei/, "$1asshou shinkei"],
  [/^nou-shinkei/, "noushinkei"],
  [/^sekizui-shinkei/, "sekizui shinkei"],
  [/^([Jj])iritsu-shinkei/, "$1iritsu shinkei"],
  [/^shishou-kabu/, "shishoukabu"],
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

export type Video44Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = [
  "cover",
  "hook",
  "title",
  "nerves",
  "lobes",
  "cross",
  "cerebellum",
  "stem",
  "auto",
  "balance",
  "table",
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
  s.hook = at("Otak");
  s.title = at("Ini", at("jantung", s.hook));
  s.nerves = at("Saraf", s.title);
  s.lobes = at("Dainou", s.nerves);
  s.cross = at("Gerak", s.lobes);
  s.cerebellum = at("Shounou", s.cross);
  s.stem = at("Noukan", s.cerebellum);
  s.auto = at("Jiritsu", s.stem);
  s.balance = at("Ada", s.auto);
  s.table = at("Saat", s.balance);
  s.recap = at("Ingat", s.table);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const qA = at("A", s.quiz);
  const qB = at("B", qA);
  const b: Record<string, number> = {
    hkKecil: at("kecil", s.hook),
    hkBatang: at("batang", s.hook),
    hkMana: at("Mana", s.hook),
    tiBagian: at("bagian", s.title),
    tiJintai: at("jintai", s.title),
    tiNou: at("nou", s.title),
    nvChuu: at("Chuusuu", s.nerves),
    nvSeki: at("sekizui", s.nerves),
    nvMas: at("Masshou", s.nerves),
    nvNou: at("noushinkei", s.nerves),
    nvSek31: at("sekizui", at("noushinkei", s.nerves)),
    lbEmpat: at("empat", s.lobes),
    lbFront: at("Zentouyou", s.lobes),
    lbPar: at("Touchouyou", s.lobes),
    lbTemp: at("Sokutouyou", s.lobes),
    lbOcc: at("Koutouyou", s.lobes),
    crKanan: at("kanan", s.cross),
    crKiri: at("kiri", s.cross),
    crBalik: at("sebaliknya", s.cross),
    cbSeimbang: at("keseimbangan", s.cerebellum),
    stChuu: at("chuunou", s.stem),
    stKyou: at("kyou", s.stem),
    stEn: at("enzui", s.stem),
    stEn2: at("Enzui", s.stem),
    stNapas: at("napas", s.stem),
    stJantung: at("jantung", s.stem),
    stMenelan: at("refleks", s.stem),
    auOrgan: at("organ", s.auto),
    auPusat: at("Pusatnya", s.auto),
    baKou: at("Koukan", s.balance),
    baTegang: at("tegang", s.balance),
    baFuku: at("fukukoukan", s.balance),
    baRileks: at("rileks", s.balance),
    tbHeart: at("berdebar", s.table),
    tbBP: at("tekanan", s.table),
    tbBreath: at("napas", at("naik", s.table)),
    tbAir: at("saluran", s.table),
    tbPupil: at("pupil", s.table),
    tbDig: at("Pencernaan", s.table),
    tbUrine: at("buang", s.table),
    tbPara: at("Fukukoukan", s.table),
    rc1: at("Saraf", s.recap),
    rc2: at("Enzui", s.recap),
    rc3: at("Koukan", s.recap),
    qzYamada: at("Yamada-san", s.quiz),
    qzAsk: at("Apa", s.quiz),
    qzA: qA,
    qzB: qB,
    qzBEnd: endOf("melebar", at("saluran", qB)),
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
export const calculateVideo44Metadata: CalculateMetadataFunction<Video44Props> = async ({ abortSignal }) => {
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
    KEEP_TOGETHER_44,
  );
  const captions = paged;
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
