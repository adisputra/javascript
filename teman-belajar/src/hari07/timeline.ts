// Hari 07 · Menawarkan bantuan makan (お手伝いしましょうか) — timing from the real voice (narration + Japanese dialog).
//
// Source of truth: public/h07/vo.json, built by hari_build.py (spec: paket-awal/videokit/hari/h07_spec.json):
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
export const VO_SRC = "h07/vo.wav";
export const VO_JSON = "h07/vo.json";
export const MUSIC_SRC = "h07/music.wav";
export const MUSIC_SEC = 200.0;

export type Marks = { wait: number; count: number };
export type Hari07Props = { captions: WordCaption[]; pages: CaptionPage[]; marks: Marks };

const KEEP = [
  ...KEEP_TOGETHER,
  "Teman Belajar",
  "Pak Tanaka",
  "video ini",
  "Tanaka-san,",
  "Otetsudai shimashou ka",
  "Otetsudai shimashou ka.",
  "otetsudai shimashou ka",
  "Meshiagatte kudasai",
  "meshiagatte kudasai.",
  "Osshatte kudasai",
  "osshatte kudasai.",
  "te ageru,",
  "Jibun de tabemasu yo.",
  "oshokuji no jikan desu.",
];

export type Timeline = { beat: Record<string, number>; total: number };

export const buildTimeline = (captions: WordCaption[], marks: Marks): Timeline => {
  const { at, endOf, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const step1 = at("Pertama");
  const s1 = at("Tanaka-san", step1);
  const art1 = at("Artinya", s1);
  const step2 = at("Otetsudai", art1);
  const tunggu = at("Tunggu", step2);
  const t1 = at("Arigatou", tunggu);
  const n3 = at("Terima", t1);
  const step3 = at("hargai", n3);
  const jangan = at("Jangan", n3);
  const s2 = at("Hai", jangan);
  const art2 = at("Artinya", s2);
  const s3 = at("Nanika", art2);
  const art3 = at("Artinya", s3);
  const rules = at("Tiga", art3);
  const practice = at("Sekarang", rules);
  const ps = at("Otetsudai", practice);
  const slowN = at("Ucapkan", ps);
  const psSlow = at("Otetsudai", slowN);
  const steps = at("Ingat", psSlow);
  const cta = at("Simpan", steps);
  const end = lastEnd();
  const b: Record<string, number> = {
    step1,
    s1,
    s1End: endOf("ka", s1),
    art1,
    step2,
    tunggu,
    wait: marks.wait + VO_OFFSET,
    t1,
    t1End: endOf("yo", t1),
    n3,
    step3,
    jangan,
    teageru: at("pakai", jangan),
    s2,
    s2End: endOf("kudasai", s2),
    art2,
    s3,
    step4: s3,
    art3,
    rules,
    r1: at("Otetsudai", rules),
    r2: at("Meshiagatte", rules),
    r3: at("Osshatte", rules),
    bantu: at("Kalau", rules),
    rencana: at("Tetap", rules),
    lapor: at("tampak", rules),
    practice,
    jawab: at("Jawab", practice),
    count: marks.count + VO_OFFSET,
    ps,
    slowN,
    yukkuri: at("pelan", slowN),
    psSlow,
    steps,
    st1: at("beri", steps),
    st2: at("tanya", steps),
    st3: at("hargai", steps),
    st4: at("lalu", steps),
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

export const calculateHari07Metadata: CalculateMetadataFunction<Hari07Props> = async ({ abortSignal }) => {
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
