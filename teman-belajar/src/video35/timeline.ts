// Video 35 · 介護の基本⑧ · 災害対策 — timing from the real voice-over.
//
// Source of truth: public/v35/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video34/timeline.ts.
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
export const VO_SRC = "v35/vo.wav";
export const VO_JSON = "v35/vo.json";
export const MUSIC_SRC = "v35/music.wav";
/** music.wav is 137.0 s, shorter than the video: the fade-out ends where the music ends (no hard cut). */
export const MUSIC_SEC = 137.0;

/** Word groups never split over two subtitle lines/pages (video 35 only; shared list stays as is). */
export const KEEP_TOGETHER_35 = [
  ...KEEP_TOGETHER,
  "saigai taisaku",
  "wajib punya",
  "hijou saigai taisaku keikaku",
  "hinan kunren",
  "gyoumu keizoku keikaku",
  "you hairyosha",
  "fukushi hinanjo",
  "kobetsu hinan keikaku",
  "shift malam",
  "jalur evakuasi",
  "tempat mengungsi",
  "pihak terkait",
  "latihan evakuasi",
  "fasilitas kaigo",
  "layanan kaigo",
  "layanan penting",
  "cepat pulih",
  "penyakit menular",
  "April 2024",
  "penyandang disabilitas",
  "perhatian khusus",
  "tempat pengungsian",
  "bantuan khusus",
  "semua warga",
  "pemerintah kota",
  "sumber resmi",
  "listrik padam",
  "separuh staf",
  "Teman Belajar",
  "punya rencana menghadapi bencana",
  "rencana untuk memutuskan",
];

/**
 * Quiz options are read as "A. Gyoumu…": the "." would end the subtitle page after a lone "A.".
 * Show them as "A) …" instead so the letter stays with its option.
 */
const joinOptionLetters = (caps: WordCaption[]): WordCaption[] =>
  caps.map((c, i) =>
    /^ [AB]\.$/.test(c.text) && caps[i + 1]?.segment === c.segment ? { ...c, text: c.text.replace(".", ")") } : c,
  );

/** Subtitle only: "dua ribu dua puluh empat" → "2024" (one caption spanning the five spoken words). */
const yearAsDigits = (caps: WordCaption[]): WordCaption[] => {
  const seq = ["dua", "ribu", "dua", "puluh", "empat"];
  const out: WordCaption[] = [];
  for (let i = 0; i < caps.length; i++) {
    const words = caps.slice(i, i + seq.length);
    const match =
      words.length === seq.length &&
      words.every((w, k) => w.segment === caps[i].segment && w.text.trim().replace(/[.,:;?!]$/, "").toLowerCase() === seq[k]);
    if (!match) {
      out.push(caps[i]);
      continue;
    }
    const last = words[words.length - 1];
    const punct = last.text.trim().match(/[.,:;?!]$/)?.[0] ?? "";
    out.push({ ...caps[i], text: ` 2024${punct}`, endMs: last.endMs, timestampMs: Math.round((caps[i].startMs + last.endMs) / 2) });
    i += seq.length - 1;
  }
  return out;
};

/** Transition: smooth spring, 16 frames (same as video 33/34). */
export const TRANSITION = springTiming({ config: { damping: 200 }, durationInFrames: 16 });
export const T_FRAMES = TRANSITION.getDurationInFrames({ fps: FPS });

export type Video35Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = [
  "cover",
  "hook",
  "title",
  "plan",
  "drill",
  "bcp",
  "bcpUse",
  "mandate",
  "vulnerable",
  "shelter",
  "personal",
  "life",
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
  s.hook = at("Gempa");
  s.title = at("Hari", s.hook);
  s.plan = at("Pertama", s.title);
  s.drill = at("Rencana", s.plan);
  s.bcp = at("Kedua", s.drill);
  s.bcpUse = at("Misalnya", s.bcp);
  s.mandate = at("Sejak", s.bcpUse);
  s.vulnerable = at("Ketiga", s.mandate);
  s.shelter = at("Bagi", s.vulnerable);
  s.personal = at("Untuk", s.shelter);
  s.life = at("Saat", s.personal);
  s.recap = at("Ingat", s.life);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const b: Record<string, number> = {
    hookSiapa: at("Siapa", s.hook),
    hookLewat: at("lewat", s.hook),
    hookSemua: at("Semua", s.hook),
    titleT: at("saigai", s.title),
    titleId: at("persiapan", s.title),
    plWajib: at("wajib", s.plan),
    plTerm: at("hijou", s.plan),
    plIsi: at("Isinya", s.plan),
    pl1: at("jalur", s.plan),
    pl2: at("tempat", s.plan),
    pl3: at("cara", s.plan),
    drTerm: at("Hinan", s.drill),
    drLatihan: at("latihan", s.drill),
    drWajib: at("wajib", s.drill),
    drBerkala: at("secara", s.drill),
    drBerkalaEnd: endOf("berkala", s.drill),
    bcTerm: at("gyoumu", s.bcp),
    bcBcp: at("BCP", s.bcp),
    bcDef: at("Ini", s.bcp),
    bcTetap: at("tetap", s.bcp),
    bcPulih: at("pulih", s.bcp),
    bcBencana: at("bencana", s.bcp),
    bcWabah: at("wabah", s.bcp),
    buPrio: at("layanan", s.bcpUse),
    buStaf: at("staf", s.bcpUse),
    buStok: at("stok", s.bcpUse),
    bu1: at("makanan", s.bcpUse),
    bu2: at("air", s.bcpUse),
    bu3: at("obat", s.bcpUse),
    mdApril: at("April", s.mandate),
    mdWajib: at("wajib", s.mandate),
    mdLatihan: at("termasuk", s.mandate),
    vuOrang: at("orang", s.vulnerable),
    vu1: at("lansia", s.vulnerable),
    vu2: at("penyandang", s.vulnerable),
    vu3: at("balita", s.vulnerable),
    vuTerm: at("you", s.vulnerable),
    shPlain: at("tempat", s.shelter),
    shTerm: at("fukushi", s.shelter),
    shHelp: at("bantuan", s.shelter),
    shNot: at("Bukan", s.shelter),
    psTiap: at("tiap", s.personal),
    psGov: at("pemerintah", s.personal),
    psTerm: at("kobetsu", s.personal),
    lfNyawa: at("utamakan", s.life),
    lfInfo: at("informasi", s.life),
    lfResmi: at("resmi", s.life),
    rc1: at("Rencana", s.recap),
    rc1b: at("latihan", s.recap),
    rc2: at("BCP", s.recap),
    rc3: at("Fukushi", s.recap),
    rc3b: at("untuk", s.recap),
    qzSetelah: at("Setelah", s.quiz),
    qzPadam: at("listrik", s.quiz),
    qzStaf: at("separuh", s.quiz),
    qzTanaka: at("Tanaka-san", s.quiz),
    qzAsk: at("Rencana", s.quiz),
    qzA: at("A", s.quiz),
    qzB: at("B", s.quiz),
    qzBEnd: endOf("keikaku", at("B", s.quiz)),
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
export const calculateVideo35Metadata: CalculateMetadataFunction<Video35Props> = async ({ abortSignal }) => {
  const res = await fetch(staticFile(VO_JSON), { signal: abortSignal });
  const vo = (await res.json()) as VoJson;
  await loadFonts();
  const captions = paginate(
    yearAsDigits(joinOptionLetters(toWordCaptions(vo, VO_OFFSET))),
    {
      fontFamily: FONT,
      fontSize: SUBTITLE_FONT_SIZE,
      fontWeight: SUBTITLE_FONT_WEIGHT,
      maxWidth: SUBTITLE_TEXT_WIDTH,
    },
    30,
    KEEP_TOGETHER_35,
  );
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
