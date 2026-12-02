// Video 37 · コミュニケーション技術② · ジョハリの窓・アサーティブ・対人距離 — timing from the real voice-over.
//
// Source of truth: public/v37/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video36/timeline.ts.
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
export const VO_SRC = "v37/vo.wav";
export const VO_JSON = "v37/vo.json";
export const MUSIC_SRC = "v37/music.wav";
/** music.wav is 170.0 s (already looped), longer than the video: the fade-out ends at the end of the video. */
export const MUSIC_SEC = 170.0;

/** Word groups never split over two subtitle lines/pages (video 37 only; shared list stays as is). */
export const KEEP_TOGETHER_37 = [
  ...KEEP_TOGETHER,
  "komyunikeeshon gijutsu",
  "johari no mado",
  "kaihou no mado",
  "mouten no mado",
  "himitsu no mado",
  "michi no mado",
  "jiko kaiji",
  "jiko sekinin",
  "taijin kyori",
  "missetsu kyori",
  "kojinteki kyori",
  "shakaiteki kyori",
  "koushuu kyori",
  "dua meter",
  "empat jendela",
  "diri sendiri",
  "orang lain",
  "titik buta",
  "siapa pun",
  "membuka diri",
  "jendela terbuka",
  "saling memahami",
  "lawan bicara",
  "sambil menghormati",
  "memaksakan pendapat",
  "memendam pendapat",
  "karena sungkan",
  "bertanggung jawab",
  "pilihan sendiri",
  "empat puluh lima",
  "seratus dua puluh",
  "tiga ratus enam puluh",
  "puluh senti",
  "sangat dekat",
  "obrolan pribadi",
  "urusan resmi",
  "lebih pas",
  "hari Minggu",
  "hari Kamis",
  "ada janji",
  "Teman Belajar",
  "video ini",
  "sebelum ujian",
  "video berikutnya",
];

/**
 * Quiz options are read as "A. Maaf…": the "." would end the subtitle page after a lone "A.".
 * Show them as "A) …" instead so the letter stays with its option.
 */
const joinOptionLetters = (caps: WordCaption[]): WordCaption[] =>
  caps.map((c, i) =>
    /^ [AB]\.$/.test(c.text) && caps[i + 1]?.segment === c.segment ? { ...c, text: c.text.replace(".", ")") } : c,
  );

/** Transition: smooth spring, 16 frames (same as video 33–35). */
export const TRANSITION = springTiming({ config: { damping: 200 }, durationInFrames: 16 });
export const T_FRAMES = TRANSITION.getDurationInFrames({ fps: FPS });

export type Video37Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = [
  "cover",
  "hook",
  "title",
  "johari",
  "windows",
  "kaiji",
  "assert",
  "keys",
  "taijin",
  "jadi",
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
  s.hook = at("Kamu");
  s.title = at("Ini", s.hook);
  s.johari = at("Pertama", s.title);
  s.windows = at("Kaihou", s.johari);
  s.kaiji = at("Dengan", s.windows);
  s.assert = at("Kedua", s.kaiji);
  s.keys = at("Empat", s.assert);
  s.taijin = at("Ketiga", s.keys);
  s.jadi = at("Jadi", s.taijin);
  s.recap = at("Ingat", s.jadi);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const b: Record<string, number> = {
    hkJarak: at("jarak", s.hook),
    hkTerlalu: at("Terlalu", s.hook),
    hkPas: at("atau", s.hook),
    hkUjian: at("keluar", s.hook),
    tiBagian: at("bagian", s.title),
    tiKomyu: at("komyunikeeshon", s.title),
    jhTerm: at("johari", s.johari),
    jhDiri: at("Diri", s.johari),
    jhEmpat: at("empat", s.johari),
    w1: at("Kaihou", s.windows),
    w1Id: at("terbuka", s.windows),
    w2: at("Mouten", s.windows),
    w2Id: at("titik", s.windows),
    w3: at("Himitsu", s.windows),
    w3Id: at("rahasia", s.windows),
    w4: at("Michi", s.windows),
    w4Id: at("tidak", at("Michi", s.windows)),
    kjTerm: at("jiko", s.kaiji),
    kjBuka: at("membuka", s.kaiji),
    kjGrow: at("jendela", s.kaiji),
    kjMudah: at("sehingga", s.kaiji),
    asTerm: at("asaatibu", s.assert),
    asDef: at("menyampaikan", s.assert),
    asHormat: at("sambil", s.assert),
    asKou: at("kougekigata", s.assert),
    asKouId: at("memaksakan", s.assert),
    asUke: at("ukemigata", s.assert),
    asUkeId: at("memendam", s.assert),
    ky1: at("seijitsu", s.keys),
    ky2: at("Sotchoku", s.keys),
    ky3: at("Taitou", s.keys),
    ky4: at("Jiko", s.keys),
    tjTerm: at("taijin", s.taijin),
    tjJarak: at("jarak", s.taijin),
    z1: at("Missetsu", s.taijin),
    z2: at("Kojinteki", s.taijin),
    z3: at("Shakaiteki", s.taijin),
    z4: at("Koushuu", s.taijin),
    jd2m: at("dua", s.jadi),
    jdShakai: at("shakaiteki", s.jadi),
    jdUntuk: at("Untuk", s.jadi),
    jdKojin: at("kojinteki", s.jadi),
    rc1: at("Jiko", s.recap),
    rc2: at("Asaatibu", s.recap),
    rc3: at("Kojinteki", s.recap),
    qzTanaka: at("Tanaka-san", s.quiz),
    qzJanji: at("padahal", s.quiz),
    qzAsk: at("Jawaban", s.quiz),
    qzA: at("A", s.quiz),
    qzAId: at("Maaf", s.quiz),
    qzB: at("B", s.quiz),
    qzBId: at("Tidak", at("B", s.quiz)),
    qzBEnd: endOf("saya", at("B", s.quiz)),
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
export const calculateVideo37Metadata: CalculateMetadataFunction<Video37Props> = async ({ abortSignal }) => {
  const res = await fetch(staticFile(VO_JSON), { signal: abortSignal });
  const vo = (await res.json()) as VoJson;
  await loadFonts();
  const paged = paginate(
    joinOptionLetters(toWordCaptions(vo, VO_OFFSET)),
    {
      fontFamily: FONT,
      fontSize: SUBTITLE_FONT_SIZE,
      fontWeight: SUBTITLE_FONT_WEIGHT,
      maxWidth: SUBTITLE_TEXT_WIDTH,
    },
    30,
    KEEP_TOGETHER_37,
  );
  const captions = paged;
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
