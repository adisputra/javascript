// Hari 32 · Tanya ulang dengan sopan (もう一度おっしゃっていただけますか) — timing from the real voice (narration + Japanese dialog).
//
// Source of truth: public/h32/vo.json, built by hari_build.py (spec: /home/claude/h10/spec.json; dialog word times corrected from the real pauses):
//   segments: narration lines (speaker "N") and dialog lines (speaker "S" = petugas, "T" = Tanaka-san; romaji
//   words for the subtitle), marks: { count } (seconds in vo.wav).
// Beats are looked up by spoken word (forward search), so a new vo.json only needs a re-render.
import type { CalculateMetadataFunction } from "remotion";
import { staticFile } from "remotion";
import { FONT } from "../theme";
import { KEEP_TOGETHER, makeFinder, paginate, toPages, toWordCaptions, type CaptionPage, type VoJson, type WordCaption } from "../components/materi/wordCaptions";
import { SUBTITLE_FONT_SIZE, SUBTITLE_FONT_WEIGHT, SUBTITLE_TEXT_WIDTH } from "../components/materi/WordSubtitle";

export const FPS = 30;
export const VO_OFFSET = 0.6; // s
/** Closing (24 Dec): no CTA; after the last step a short gap, then logo + temanbelajarjp.com (CLOSE_SEC). */
export const CLOSE_GAP = 1.5;
export const CLOSE_SEC = 3.8;
export const VO_SRC = "h32/vo.wav";
export const VO_JSON = "h32/vo.json";
export const MUSIC_SRC = "h32/music.wav";
export const MUSIC_SEC = 200.0;

export type Marks = { count: number };
export type Hari32Props = { captions: WordCaption[]; pages: CaptionPage[]; marks: Marks };

const KEEP = [
  ...KEEP_TOGETHER,
  "Teman Belajar",
  "Pak Tanaka",
  "video ini",
  "Osshatte itadakemasu ka",
  "osshatte itadakemasu ka.",
  "mou ichido",
  "Hizakake, onegai shimasu.",
  "Hizakake desu ne.",
  "Sugu omochi shimasu.",
  "Desu ne",
  "tidak enak badan.",
  "beri tahu perawat.",
];

export type Timeline = { beat: Record<string, number>; total: number };

export const buildTimeline = (captions: WordCaption[], marks: Marks): Timeline => {
  const { at, endOf, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const minta = at("Permintaan");
  const terlewat = at("terlewat", minta);
  const t1 = at("Ano", terlewat);
  const n2 = at("Tidak", t1);
  const itu = at("Itu", n2);
  const wajar = at("wajar", n2);
  const dekat = at("Mendekat", wajar);
  const sejajar = at("sejajarkan", dekat);
  const s1 = at("Sumimasen", sejajar);
  const art1 = at("Artinya", s1);
  const ossh = at("Osshatte", art1);
  const t2 = at("Hizakake", ossh);
  const art2 = at("Artinya", t2);
  const ulangi = at("Ulangi", art2);
  const s2 = at("Hizakake", ulangi);
  const art3 = at("Artinya", s2);
  const desu = at("Desu", art3);
  const t3 = at("Arigatou", desu);
  const art4 = at("Artinya", t3);
  const rules = at("Sudah", art4);
  const practice = at("Sekarang", rules);
  const ps = at("Sumimasen", practice);
  const slowN = at("Ucapkan", ps);
  const psSlow = at("Sumimasen", slowN);
  const steps = at("Ingat", psSlow);
  const end = lastEnd();
  const b: Record<string, number> = {
    minta,
    terlewat,
    t1,
    t1End: endOf("Ano", t1),
    n2,
    itu,
    wajar,
    dekat,
    sejajar,
    s1,
    s1End: endOf("ka", s1),
    art1,
    ossh,
    t2,
    t2End: endOf("shimasu", t2),
    art2,
    ulangi,
    s2,
    s2End: endOf("shimasu", s2),
    art3,
    desu,
    t3,
    art4,
    rules,
    bantuan: at("bantuan", rules),
    kalau: at("Kalau", rules),
    r1: at("sakit", rules),
    r2: at("tidak", at("sakit", rules)),
    pastikan: at("Pastikan", rules),
    practice,
    coba: at("Coba", practice),
    count: marks.count + VO_OFFSET,
    ps,
    slowN,
    yukkuri: at("pelan", slowN),
    psSlow,
    steps,
    st1: at("mendekat", steps),
    st2: at("minta", steps),
    st3: at("pastikan", steps),
    st4: at("ragu", steps),
    outro: end + CLOSE_GAP,
  };
  const beat: Record<string, number> = {};
  Object.entries(b).forEach(([k, v]) => (beat[k] = f(v)));
  return { beat, total: Math.ceil((end + CLOSE_GAP + CLOSE_SEC) * FPS) };
};

const loadFonts = async () => {
  try {
    await document.fonts.load(`${SUBTITLE_FONT_WEIGHT} ${SUBTITLE_FONT_SIZE}px "Noto Sans JP"`, "Aa");
    await document.fonts.ready;
  } catch (e) {
    console.error(e);
  }
};

export const calculateHari32Metadata: CalculateMetadataFunction<Hari32Props> = async ({ abortSignal }) => {
  const res = await fetch(staticFile(VO_JSON), { signal: abortSignal });
  const vo = (await res.json()) as VoJson & { marks: Marks };
  await loadFonts();
  const captions = paginate(
    toWordCaptions(vo, VO_OFFSET),
    { fontFamily: FONT, fontSize: SUBTITLE_FONT_SIZE, fontWeight: SUBTITLE_FONT_WEIGHT, maxWidth: SUBTITLE_TEXT_WIDTH },
    30,
    KEEP,
  );
  const tl = buildTimeline(captions, vo.marks);
  return { durationInFrames: tl.total, props: { captions, pages: toPages(captions), marks: vo.marks } };
};
