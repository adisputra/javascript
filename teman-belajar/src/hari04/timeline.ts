// Hari 04 · Sapaan pagi: tanya kondisi, lalu laporkan — timing from the real voice (narration + Japanese dialog).
//
// Source of truth: public/h04/vo.json, built by /home/claude/h04/build.py:
//   segments: narration lines (speaker "N") and dialog lines (speaker "S" = petugas, "T" = Tanaka-san; romaji
//   words for the subtitle), marks: { wait, wait2, count } (seconds in vo.wav).
// Beats are looked up by spoken word (forward search), so a new vo.json only needs a re-render.
import type { CalculateMetadataFunction } from "remotion";
import { staticFile } from "remotion";
import { FONT } from "../theme";
import { KEEP_TOGETHER, makeFinder, paginate, toPages, toWordCaptions, type CaptionPage, type VoJson, type WordCaption } from "../components/materi/wordCaptions";
import { SUBTITLE_FONT_SIZE, SUBTITLE_FONT_WEIGHT, SUBTITLE_TEXT_WIDTH } from "../components/materi/WordSubtitle";

export const FPS = 30;
export const VO_OFFSET = 0.6; // s
export const END_HOLD = 2.0; // s after the last word
export const VO_SRC = "h04/vo.wav";
export const VO_JSON = "h04/vo.json";
export const MUSIC_SRC = "h04/music.wav";
export const MUSIC_SEC = 200.0;

export type Marks = { wait: number; wait2: number; count: number };
export type Hari04Props = { captions: WordCaption[]; pages: CaptionPage[]; marks: Marks };

const KEEP = [...KEEP_TOGETHER, "Teman Belajar", "Pak Tanaka", "video ini", "itsumo to chigau", "Tanaka-san, ohayou gozaimasu.", "Yoku nemuremashita ka.", "Hai, yoku nemuremashita.", "Dokoka itai tokoro wa arimasen ka.", "Sukoshi, hiza ga itai desu.", "Hiza ga itai n desu ne.", "Kangoshi ni tsutaemasu ne."];

export type Timeline = { beat: Record<string, number>; total: number };

export const buildTimeline = (captions: WordCaption[], marks: Marks): Timeline => {
  const { at, endOf, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const step1 = at("Pertama");
  const s1 = at("Tanaka-san", step1);
  const step2 = at("Lalu", s1);
  const s2 = at("Yoku", step2);
  const art1 = at("Artinya", s2);
  const t1 = at("Hai", art1);
  const n4 = at("Ya", t1);
  const next = at("Berikutnya", n4);
  const s3 = at("Dokoka", next);
  const art2 = at("Artinya", s3);
  const step3 = at("Setelah", art2);
  const t2 = at("Sukoshi", step3);
  const n6 = at("Lutut", t2);
  const ulangi = at("Ulangi", n6);
  const step4 = at("katakan", ulangi);
  const s4 = at("Hiza", step4);
  const art3 = at("Artinya", s4);
  const rules = at("Jangan", art3);
  const practice = at("Sekarang", rules);
  const ps = at("Dokoka", practice);
  const slowN = at("Ucapkan", ps);
  const psSlow = at("Dokoka", slowN);
  const steps = at("Ingat", psSlow);
  const cta = at("Simpan", steps);
  const end = lastEnd();
  const b: Record<string, number> = {
    step1,
    s1,
    step2,
    s2,
    s2End: endOf("ka", s2),
    art1,
    wait: marks.wait + VO_OFFSET,
    t1,
    t1End: endOf("nemuremashita", t1),
    n4,
    next,
    s3,
    s3End: endOf("ka", s3),
    art2,
    step3,
    wait2: marks.wait2 + VO_OFFSET,
    t2,
    t2End: endOf("desu", t2),
    n6,
    ulangi,
    step4,
    s4,
    s4End: endOf("ne", at("Kangoshi", s4)),
    art3,
    rules,
    dengar: at("Dengarkan", rules),
    wajah: at("Perhatikan", rules),
    beda: at("Kalau", rules),
    walau: at("walaupun", rules),
    practice,
    jawab: at("Jawab", practice),
    count: marks.count + VO_OFFSET,
    ps,
    slowN,
    psSlow,
    steps,
    st1: at("sapa", steps),
    st2: at("tanyakan", steps),
    st3: at("dengarkan", steps),
    st4: at("laporkan", steps),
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

export const calculateHari04Metadata: CalculateMetadataFunction<Hari04Props> = async ({ abortSignal }) => {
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
