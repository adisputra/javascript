// Hari 03 · Teh atau air? Menawarkan minum dengan pilihan — timing from the real voice (narration + Japanese dialog).
//
// Source of truth: public/h03/vo.json, built by /home/claude/h03/build.py:
//   segments: narration lines (speaker "N") and dialog lines (speaker "S" = petugas, "T" = Tanaka-san; romaji
//   words for the subtitle), marks: { wait, count } (seconds in vo.wav).
// Beats are looked up by spoken word (forward search), so a new vo.json only needs a re-render.
import type { CalculateMetadataFunction } from "remotion";
import { staticFile } from "remotion";
import { FONT } from "../theme";
import { KEEP_TOGETHER, makeFinder, paginate, toPages, toWordCaptions, type CaptionPage, type VoJson, type WordCaption } from "../components/materi/wordCaptions";
import { SUBTITLE_FONT_SIZE, SUBTITLE_FONT_WEIGHT, SUBTITLE_TEXT_WIDTH } from "../components/materi/WordSubtitle";

export const FPS = 30;
export const VO_OFFSET = 0.6; // s
export const END_HOLD = 2.0; // s after the last word
export const VO_SRC = "h03/vo.wav";
export const VO_JSON = "h03/vo.json";
export const MUSIC_SRC = "h03/music.wav";
export const MUSIC_SEC = 200.0;

export type Marks = { wait: number; count: number };
export type Hari03Props = { captions: WordCaption[]; pages: CaptionPage[]; marks: Marks };

const KEEP = [...KEEP_TOGETHER, "Teman Belajar", "Pak Tanaka", "video ini", "jiko kettei", "Tanaka-san, onomimono wa ikaga desu ka?", "Ocha to omizu, dochira ga ii desu ka?", "Ocha ga ii desu.", "Ocha desu ne.", "Omochi shimasu ne."];

export type Timeline = { beat: Record<string, number>; total: number };

export const buildTimeline = (captions: WordCaption[], marks: Marks): Timeline => {
  const { at, endOf, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const step1 = at("Pertama");
  const s1 = at("Tanaka-san", step1);
  const art1 = at("Artinya", s1);
  const step2 = at("Lalu", art1);
  const s2 = at("Ocha", step2);
  const n3 = at("Teh", s2);
  const step3 = at("Setelah", n3);
  const t1 = at("Ocha", step3);
  const n4 = at("Pak", t1);
  const step4 = at("Ulangi", n4);
  const s3 = at("Ocha", step4);
  const art2 = at("Artinya", s3);
  const respect = at("Yang", art2);
  const practice = at("Sekarang", respect);
  const ps2 = at("Ocha", practice);
  const slowN = at("Ucapkan", ps2);
  const ps2slow = at("Ocha", slowN);
  const steps = at("Ingat", ps2slow);
  const cta = at("Simpan", steps);
  const end = lastEnd();
  const b: Record<string, number> = {
    step1,
    s1,
    s1End: endOf("ka", s1),
    art1,
    step2,
    s2,
    s2End: endOf("ka", s2),
    n3,
    step3,
    diam: at("diam", step3),
    wait: marks.wait + VO_OFFSET,
    t1,
    t1End: endOf("desu", t1),
    n4,
    step4,
    s3,
    s3End: endOf("ne", at("Omochi", s3)),
    art2,
    respect,
    jiko: at("jiko", respect),
    tolak: at("Kalau", respect),
    tanya: at("Tanyakan", respect),
    aturan: at("Satu", respect),
    cek: at("Sebelum", respect),
    practice,
    jawab: at("Jawab", practice),
    count: marks.count + VO_OFFSET,
    ps2,
    ps2End: endOf("ka", ps2),
    slowN,
    ps2slow,
    ps2slowEnd: endOf("ka", ps2slow),
    steps,
    st1: at("sapa", steps),
    st2: at("beri", steps),
    st3: at("tunggu", steps),
    st4: at("konfirmasi", steps),
    cta,
    ctaFollow: at("Follow", cta),
    ctaComment: at("Tulis", cta),
    outro: end + 0.3,
  };
  const beat: Record<string, number> = {};
  Object.entries(b).forEach(([k, v]) => (beat[k] = f(v)));
  return { beat, total: Math.ceil((end + END_HOLD) * FPS) };
};

const loadFonts = async () => {
  try {
    await document.fonts.load(`${SUBTITLE_FONT_WEIGHT} ${SUBTITLE_FONT_SIZE}px "Noto Sans JP"`, "Aa");
    await document.fonts.ready;
  } catch (e) {
    console.error(e);
  }
};

export const calculateHari03Metadata: CalculateMetadataFunction<Hari03Props> = async ({ abortSignal }) => {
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
