// Hari 02 · Cara izin masuk kamar lansia — timing from the real voice (narration + Japanese dialog).
//
// Source of truth: public/h02/vo.json, built by /home/claude/h02/build.py:
//   segments: narration lines (speaker "N") and dialog lines (speaker "S" = petugas, "T" = Tanaka-san; romaji
//   words for the subtitle), marks: { knock, count } (seconds in vo.wav).
// Beats are looked up by spoken word (forward search), so a new vo.json only needs a re-render.
import type { CalculateMetadataFunction } from "remotion";
import { staticFile } from "remotion";
import { FONT } from "../theme";
import { KEEP_TOGETHER, makeFinder, paginate, toPages, toWordCaptions, type CaptionPage, type VoJson, type WordCaption } from "../components/materi/wordCaptions";
import { SUBTITLE_FONT_SIZE, SUBTITLE_FONT_WEIGHT, SUBTITLE_TEXT_WIDTH } from "../components/materi/WordSubtitle";

export const FPS = 30;
export const VO_OFFSET = 0.6; // s
export const END_HOLD = 2.0; // s after the last word
export const VO_SRC = "h02/vo.wav";
export const VO_JSON = "h02/vo.json";
export const MUSIC_SRC = "h02/music.wav";
export const MUSIC_SEC = 170.0;

export type Marks = { knock: number; count: number };
export type Hari02Props = { captions: WordCaption[]; pages: CaptionPage[]; marks: Marks };

const KEEP = [...KEEP_TOGETHER, "Teman Belajar", "Pak Tanaka", "video ini", "Tanaka-san, kaigo shokuin desu.", "Haitte mo yoroshii desu ka?", "Hai, douzo.", "Shitsurei shimasu."];

export type Timeline = { beat: Record<string, number>; total: number };

export const buildTimeline = (captions: WordCaption[], marks: Marks): Timeline => {
  const { at, endOf, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const knockLine = at("Ketuk", at("Coba"));
  const s1 = at("Tanaka-san", knockLine);
  const minta = at("Sekarang", s1);
  const s2 = at("Haitte", minta);
  const t1 = at("Hai", s2);
  const noAns = at("Kalau", t1);
  const open = at("Saat", noAns);
  const s3 = at("Shitsurei", open);
  const practice = at("Sekarang", s3);
  const ps2 = at("Haitte", practice);
  const slowN = at("Ucapkan", ps2);
  const ps2slow = at("Haitte", slowN);
  const steps = at("Ingat", ps2slow);
  const cta = at("Simpan", steps);
  const end = lastEnd();
  const b: Record<string, number> = {
    knockLine,
    knock: marks.knock + VO_OFFSET,
    callName: at("panggil", knockLine),
    peran: at("sebutkan", knockLine),
    s1,
    s1End: endOf("desu", s1),
    pak: at("Pak", s1),
    minta,
    s2,
    s2End: endOf("ka", s2),
    artinya: at("Artinya", s2),
    tunggu: at("beri", s2),
    t1,
    t1End: endOf("douzo", t1),
    noAns,
    diam: at("diam", noAns),
    jatuh: at("jatuh", noAns),
    open,
    s3,
    s3End: endOf("shimasu", s3),
    practice,
    jawab: at("Jawab", practice),
    count: marks.count + VO_OFFSET,
    ps2,
    ps2End: endOf("ka", ps2),
    slowN,
    ps2slow,
    ps2slowEnd: endOf("ka", ps2slow),
    steps,
    st1: at("ketuk", steps),
    st2: at("perkenalkan", steps),
    st3: at("minta", steps),
    st4: at("tunggu", steps),
    stPermisi: at("bilang", steps),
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

export const calculateHari02Metadata: CalculateMetadataFunction<Hari02Props> = async ({ abortSignal }) => {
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
