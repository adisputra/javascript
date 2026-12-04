// Video 41 · 人体の構造と機能④ · 呼吸器 — timing from the real voice-over.
//
// Source of truth: public/v41/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video40/timeline.ts.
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
export const VO_SRC = "v41/vo.wav";
export const VO_JSON = "v41/vo.json";
export const MUSIC_SRC = "v41/music.wav";
/** music.wav is 170.0 s (same file as video 38–40), longer than the video: the fade-out ends at the end of the video. */
export const MUSIC_SEC = 170.0;

/** Word groups never split over two subtitle lines/pages (video 41 only; shared list stays as is). */
export const KEEP_TOGETHER_41 = [
  ...KEEP_TOGETHER,
  "jintai no kouzou to kinou",
  "gasu koukan",
  "Gasu koukan",
  "goensei haien",
  "saluran napas atas",
  "saluran napas bawah",
  "rongga hidung",
  "rongga mulut",
  "rongga dada",
  "rongga perut",
  "pita suara",
  "kantong udara",
  "karbon dioksida",
  "pernapasan luar",
  "pernapasan dalam",
  "paru kanan",
  "Paru kanan",
  "Paru kiri",
  "bulu getar",
  "tiga lobus",
  "Teman Belajar",
  "video ini",
  "sebelum ujian",
  "video berikutnya",
];

/**
 * TTS spelling → screen spelling (vo.json keeps the TTS spelling; splice.py only fixes -sang).
 * Per naskah v41: kikang→kikan, kikang-shi→kikanshi, saikikang-shi→saikikanshi, gasu koukang→gasu koukan,
 * go-eng-sei hai-eng→goensei haien, gai-rokkang-king→gairokkankin, kakutang→kakutan, seng-mou→senmou,
 * zang-kiryou→zankiryou.
 */
const SCREEN_SPELLING: [RegExp, string][] = [
  [/kikang-shi/, "kikanshi"],
  [/kikang/, "kikan"],
  [/koukang/, "koukan"],
  [/^go-eng-sei/, "goensei"],
  [/^hai-eng/, "haien"],
  [/^gai-rokkang-king/, "gairokkankin"],
  [/^([Kk])akutang/, "$1akutan"],
  [/^([Ss])eng-mou/, "$1enmou"],
  [/^zang-kiryou/, "zankiryou"],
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

export type Video41Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = [
  "cover",
  "hook",
  "title",
  "airways",
  "route",
  "gas",
  "resp",
  "lobes",
  "bronchus",
  "breathing",
  "sputum",
  "residual",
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
  s.hook = at("Udara");
  s.title = at("Ini", s.hook);
  s.airways = at("Saluran", s.title);
  s.route = at("Jalur", s.airways);
  s.gas = at("Di", s.route);
  s.resp = at("Pertukaran", s.gas);
  s.lobes = at("Paru", s.resp);
  s.bronchus = at("Bronkus", s.lobes);
  s.breathing = at("Kyuusoku", s.bronchus);
  s.sputum = at("Kakutan", s.breathing);
  s.residual = at("Seiring", s.sputum);
  s.recap = at("Ingat", s.residual);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const qA = at("A", s.quiz);
  const qB = at("B", qA);
  const lbLeft = at("Paru", at("bawah", s.lobes));
  const b: Record<string, number> = {
    hkJalan: at("jalan", s.hook),
    hkUjian: at("Urutannya", s.hook),
    tiBagian: at("bagian", s.title),
    tiJintai: at("jintai", s.title),
    tiKokyuuki: at("kokyuuki", s.title),
    awJou: at("Joukidou", s.airways),
    aw1: at("bikuu", s.airways),
    aw2: at("koukuu", s.airways),
    aw3: at("intou", s.airways),
    aw4: at("koutou", s.airways),
    awKa: at("Kakidou", s.airways),
    aw5: at("kikan", s.airways),
    aw6: at("kikanshi", s.airways),
    aw7: at("saikikanshi", s.airways),
    r1: at("hidung", s.route),
    r2: at("intou", s.route),
    r3: at("koutou", s.route),
    r4: at("kikan", s.route),
    r5: at("kikanshi", s.route),
    r6: at("haihou", s.route),
    gasKoukan: at("koukan", s.gas),
    gasO2: at("Oksigen", s.gas),
    gasCO2: at("karbon", s.gas),
    rsGai: at("gaikokyuu", s.resp),
    rsNai: at("naikokyuu", s.resp),
    lbU: at("atas", s.lobes),
    lbM: at("tengah", s.lobes),
    lbL: at("bawah", s.lobes),
    lbLeft,
    lbLU: at("atas", lbLeft),
    lbLL: at("bawah", lbLeft),
    brPendek: at("pendek", s.bronchus),
    brLebar: at("lebar", s.bronchus),
    brTegak: at("tegak", s.bronchus),
    brJadi: at("Jadi", s.bronchus),
    brGoen: at("goensei", s.bronchus),
    bkGai: at("gairokkankin", s.breathing),
    bkKo: at("Kosoku", s.breathing),
    bkSekat: at("Oukakumaku", at("Kosoku", s.breathing)),
    bkKyou: at("kyoukuu", s.breathing),
    bkFuku: at("fukukuu", s.breathing),
    spSen: at("Senmou", s.sputum),
    spDahak: at("Dahak", s.sputum),
    reZan: at("zankiryou", s.residual),
    reTambah: at("cenderung", s.residual),
    rc1: at("Jalur", s.recap),
    rc2: at("Gasu", s.recap),
    rc3: at("Paru", s.recap),
    qzSatou: at("Satou-san", s.quiz),
    qzAsk: at("Apa", s.quiz),
    qzA: qA,
    qzB: qB,
    qzBEnd: endOf("membesar", qB),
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
export const calculateVideo41Metadata: CalculateMetadataFunction<Video41Props> = async ({ abortSignal }) => {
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
    KEEP_TOGETHER_41,
  );
  const captions = paged;
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
