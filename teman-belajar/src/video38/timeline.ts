// Video 38 · 人体の構造と機能① · 骨・筋肉 — timing from the real voice-over.
//
// Source of truth: public/v38/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video37/timeline.ts.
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
export const VO_SRC = "v38/vo.wav";
export const VO_JSON = "v38/vo.json";
export const MUSIC_SRC = "v38/music.wav";
/** music.wav is 170.0 s (already looped), longer than the video: the fade-out ends at the end of the video. */
export const MUSIC_SEC = 170.0;

/** Word groups never split over two subtitle lines/pages (video 38 only; shared list stays as is). */
export const KEEP_TOGETHER_38 = [
  ...KEEP_TOGETHER,
  "jintai no kouzou to kinou",
  "Daitaikotsu keibu",
  "Jouwankotsu keibu",
  "Toukotsu en'itan",
  "Kotsuga saibou",
  "Hakotsu saibou",
  "kotsuga saibou",
  "hakotsu saibou",
  "sekichuu kiritsu-kin",
  "daitai shitou-kin",
  "katai santou-kin",
  "Katai santou-kin",
  "Jouwan nitou-kin",
  "empat lokasi",
  "dua ratus",
  "dua belas",
  "tujuh ruas",
  "sumsum tulang merah",
  "tulang belakang",
  "tulang paha",
  "lengan atas",
  "pergelangan tangan",
  "sesuai kemauan",
  "otot rangka",
  "otot polos",
  "otot jantung",
  "seumur hidup",
  "organ dalam",
  "berdiri tegak",
  "Teman Belajar",
  "video ini",
  "sebelum ujian",
  "video berikutnya",
];

/**
 * TTS spelling → screen spelling (vo.json keeps the TTS spelling; splice.py only fixes -sang):
 *  -king → -kin, Shing-king → Shin-kin, daideng-king → daiden-kin, en-itang → en'itan.
 */
const SCREEN_SPELLING: [RegExp, string][] = [
  [/^(Shi)ng-king/, "$1n-kin"],
  [/^(daide)ng-king/, "$1n-kin"],
  [/-king(?=[^A-Za-z]|$)/, "-kin"],
  [/^en-itang/, "en'itan"],
];
export const toScreenSpelling = (caps: WordCaption[]): WordCaption[] =>
  caps.map((c) => {
    const lead = c.text.startsWith(" ") ? " " : "";
    let t = c.text.trim();
    SCREEN_SPELLING.forEach(([re, to]) => (t = t.replace(re, to)));
    return { ...c, text: lead + t };
  });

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

export type Video38Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = [
  "cover",
  "hook",
  "title",
  "fracture",
  "roles",
  "cells",
  "spine",
  "muscle",
  "antigrav",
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
  s.hook = at("Lansia");
  s.title = at("Ini", s.hook);
  s.fracture = at("Empat", s.title);
  s.roles = at("Tubuh", s.fracture);
  s.cells = at("Tulang", s.roles);
  s.spine = at("Tulang", at("Hakotsu", s.cells));
  s.muscle = at("Jenis", s.spine);
  s.antigrav = at("Koujuuryoku-kin", s.muscle);
  s.recap = at("Ingat", s.antigrav);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const qA = at("A", s.quiz);
  const qB = at("B", qA);
  const b: Record<string, number> = {
    hkPatah: at("patah", s.hook),
    hkDi: at("Di", s.hook),
    hkEmpat: at("empat", s.hook),
    hkUjian: at("penting", s.hook),
    tiBagian: at("bagian", s.title),
    tiJintai: at("jintai", s.title),
    tiTulang: at("tulang", s.title),
    tiOtot: at("otot", s.title),
    fr1: at("Daitaikotsu", s.fracture),
    fr2: at("Sekitsui", s.fracture),
    fr3: at("Jouwankotsu", s.fracture),
    fr4: at("Toukotsu", s.fracture),
    rlDua: at("dua", s.roles),
    rlLima: at("lima", s.roles),
    r1: at("Shiji", s.roles),
    r2: at("Hogo", s.roles),
    r3: at("Undou", s.roles),
    r4: at("Zouketsu", s.roles),
    r5: at("Chozou", s.roles),
    clBuild: at("Kotsuga", s.cells),
    clBreak: at("Hakotsu", s.cells),
    sp1: at("keitsui", s.spine),
    sp2: at("Kyoutsui", s.spine),
    sp3: at("Youtsui", s.spine),
    m1: at("Kokkaku-kin", s.muscle),
    m1z: at("zuii-kin", s.muscle),
    m2: at("Heikatsu-kin", s.muscle),
    m2z: at("fuzuii-kin", at("Heikatsu-kin", s.muscle)),
    m3: at("Shin-kin", s.muscle),
    m3z: at("Juga", s.muscle),
    agDef: at("otot", s.antigrav),
    ag1: at("sekichuu", s.antigrav),
    ag2: at("daiden-kin", s.antigrav),
    ag3: at("daitai", s.antigrav),
    ag4: at("katai", s.antigrav),
    rc1: at("Lokasi", s.recap),
    rc2: at("Kotsuga", s.recap),
    rc3: at("Hanya", s.recap),
    qzYamada: at("Yamada-san", s.quiz),
    qzAsk: at("Otot", s.quiz),
    qzA: qA,
    qzAId: at("otot", qA),
    qzB: qB,
    qzBId: at("otot", qB),
    qzBEnd: endOf("betis", qB),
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
export const calculateVideo38Metadata: CalculateMetadataFunction<Video38Props> = async ({ abortSignal }) => {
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
    KEEP_TOGETHER_38,
  );
  const captions = paged;
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
