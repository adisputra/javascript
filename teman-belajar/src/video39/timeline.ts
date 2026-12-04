// Video 39 · 人体の構造と機能② · 関節の動き — timing from the real voice-over.
//
// Source of truth: public/v39/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video38/timeline.ts.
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
export const VO_SRC = "v39/vo.wav";
export const VO_JSON = "v39/vo.json";
export const MUSIC_SRC = "v39/music.wav";
/** music.wav is 170.0 s (same file as video 38), longer than the video: the fade-out ends at the end of the video. */
export const MUSIC_SEC = 170.0;

/** Word groups never split over two subtitle lines/pages (video 39 only; shared list stays as is). */
export const KEEP_TOGETHER_39 = [
  ...KEEP_TOGETHER,
  "jintai no kouzou to kinou",
  "Kata kansetsu",
  "Hiji kansetsu",
  "Toukotsu shukon kansetsu",
  "Hiza kansetsu",
  "jouwan nitou-kin",
  "jouwan santou-kin",
  "daitai shitou-kin",
  "daitai nitou-kin",
  "katai santou-kin",
  "gerak sendi",
  "sendi bahu",
  "sendi siku",
  "pergelangan tangan",
  "pergelangan kaki",
  "sendi pinggul",
  "sendi lutut",
  "garis tengah tubuh",
  "arah luar",
  "arah dalam",
  "telapak tangan",
  "ujung kaki",
  "tulang kering",
  "otot betis",
  "otot bahu",
  "otot dada",
  "lengan baju",
  "ke samping",
  "Teman Belajar",
  "video ini",
  "sebelum ujian",
  "video berikutnya",
];

/**
 * TTS spelling → screen spelling (vo.json keeps the TTS spelling; splice.py only fixes -sang).
 * Per naskah v39: shukong→shukon, shinteng→shinten, gaiteng/naiteng→gaiten/naiten,
 * gaiseng/naiseng→gaisen/naisen, -king→-kin, daideng-king→daiden-kin, akiresu-keng→akiresu-ken,
 * Kata-kansetsu→"Kata" + "kansetsu" (split into two words so subtitle terms/keep-together work).
 */
const SCREEN_SPELLING: [RegExp, string][] = [
  [/^shukong/, "shukon"],
  [/^([Ss]hinte)ng/, "$1n"],
  [/^([GgNn]aite)ng/, "$1n"],
  [/^([GgNn]aise)ng/, "$1n"],
  [/^(daide)ng-king/, "$1n-kin"],
  [/^(akiresu-ke)ng/, "$1n"],
  [/-king(?=[^A-Za-z]|$)/, "-kin"],
];
export const toScreenSpelling = (caps: WordCaption[]): WordCaption[] =>
  caps.flatMap((c) => {
    const lead = c.text.startsWith(" ") ? " " : "";
    let t = c.text.trim();
    const kata = t.match(/^Kata-(kansetsu.*)$/);
    if (kata) {
      const mid = Math.round(c.startMs + (c.endMs - c.startMs) * 0.38);
      return [
        { ...c, text: `${lead}Kata`, endMs: mid, timestampMs: Math.round((c.startMs + mid) / 2) },
        { ...c, text: ` ${kata[1]}`, startMs: mid, timestampMs: Math.round((mid + c.endMs) / 2) },
      ];
    }
    SCREEN_SPELLING.forEach(([re, to]) => (t = t.replace(re, to)));
    return [{ ...c, text: lead + t }];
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

export type Video39Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = [
  "cover",
  "hook",
  "title",
  "joints",
  "pairs",
  "ankle",
  "muscleUpper",
  "muscleLower",
  "contracture",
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
  s.hook = at("Menekuk");
  s.title = at("Ini", s.hook);
  s.joints = at("Setelah", s.title);
  s.pairs = at("Gerak", s.joints);
  s.ankle = at("Di", s.pairs);
  s.muscleUpper = at("Sekarang", s.ankle);
  s.muscleLower = at("Pinggul", s.muscleUpper);
  s.contracture = at("Sendi", s.muscleLower);
  s.recap = at("Ingat", s.contracture);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const qA = at("A", s.quiz);
  const qB = at("B", qA);
  const b: Record<string, number> = {
    hkLurus: at("meluruskan", s.hook),
    hkBeda: at("berbeda", s.hook),
    hkPasangan: at("Pasangan", s.hook),
    hkUjian: at("ujian", s.hook),
    hkTukar: at("tertukar", s.hook),
    tiBagian: at("bagian", s.title),
    tiJintai: at("jintai", s.title),
    tiGerak: at("gerak", s.title),
    jtDef: at("kansetsu", s.joints),
    jtLima: at("Lima", s.joints),
    j1: at("Kata", s.joints),
    j2: at("Hiji", s.joints),
    j3: at("Toukotsu", s.joints),
    j4: at("Kokansetsu", s.joints),
    j5: at("Hiza", s.joints),
    p1a: at("Kukkyoku", s.pairs),
    p1b: at("Shinten", s.pairs),
    p2a: at("Gaiten", s.pairs),
    p2b: at("Naiten", s.pairs),
    p3a: at("Gaisen", s.pairs),
    p3b: at("Naisen", s.pairs),
    p4a: at("Kaigai", s.pairs),
    p4b: at("Kainai", s.pairs),
    akHai: at("Haikutsu", s.ankle),
    akTei: at("Teikutsu", s.ankle),
    mu1: at("Siku", s.muscleUpper),
    mu1a: at("jouwan", s.muscleUpper),
    mu1b: at("jouwan", at("menekuk", s.muscleUpper)),
    mu2: at("Bahu", s.muscleUpper),
    mu2a: at("sankaku-kin", s.muscleUpper),
    mu2b: at("daikyou-kin", s.muscleUpper),
    ml1: s.muscleLower,
    ml1a: at("chouyou-kin", s.muscleLower),
    ml1b: at("daiden-kin", s.muscleLower),
    ml2: at("Lutut", s.muscleLower),
    ml2a: at("daitai", s.muscleLower),
    ml2b: at("daitai", at("meluruskan", at("Lutut", s.muscleLower))),
    ml3: at("Pergelangan", s.muscleLower),
    ml3a: at("katai", s.muscleLower),
    ml3b: at("akiresu-ken", s.muscleLower),
    ml3c: at("teikutsu", s.muscleLower),
    ctKaku: at("kaku", s.contracture),
    ctTerm: at("koushuku", s.contracture),
    rc1: at("Kukkyoku", s.recap),
    rc2: at("Kaigai", s.recap),
    rc3: at("Teikutsu", s.recap),
    qzSatou: at("Satou-san", s.quiz),
    qzLift: at("mengangkat", s.quiz),
    qzAsk: at("Otot", s.quiz),
    qzA: qA,
    qzAId: at("otot", qA),
    qzB: qB,
    qzBId: at("otot", qB),
    qzBEnd: endOf("dada", qB),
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
export const calculateVideo39Metadata: CalculateMetadataFunction<Video39Props> = async ({ abortSignal }) => {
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
    KEEP_TOGETHER_39,
  );
  const captions = paged;
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
