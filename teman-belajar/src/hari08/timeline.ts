// Hari 08 · Mengajak mandi ketika beliau ragu (後にしましょうか) — timing from the real voice (narration + Japanese dialog).
//
// Source of truth: public/h08/vo.json, built by hari_build.py (spec: paket-awal/videokit/hari/h08_spec.json):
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
export const VO_SRC = "h08/vo.wav";
export const VO_JSON = "h08/vo.json";
export const MUSIC_SRC = "h08/music.wav";
export const MUSIC_SEC = 200.0;

export type Marks = { wait: number; count: number };
export type Hari08Props = { captions: WordCaption[]; pages: CaptionPage[]; marks: Marks };

const KEEP = [
  ...KEEP_TOGETHER,
  "Teman Belajar",
  "Pak Tanaka",
  "video ini",
  "Tanaka-san,",
  "ikaga desu ka.",
  "Ikaga desu ka",
  "ato ni shimashou ka.",
  "Ato ni shimashou ka",
  "ato de ukagaimasu.",
  "ima wa chotto...",
  "onegai shimasu.",
  "ofuro no jikan desu ga,",
];

export type Timeline = { beat: Record<string, number>; total: number };

export const buildTimeline = (captions: WordCaption[], marks: Marks): Timeline => {
  const { at, endOf, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const step1 = at("Pertama");
  const s1 = at("Tanaka-san", step1);
  const art1 = at("Artinya", s1);
  const offer = at("Ikaga", art1);
  const step2 = at("tunggu", offer);
  const t1 = at("Uun", step2);
  const art2 = at("Artinya", t1);
  const chotto = at("Chotto", art2);
  const jangan = at("Jangan", chotto);
  const step3 = at("Tawarkan", jangan);
  const s2 = at("Dewa", step3);
  const art3 = at("Artinya", s2);
  const t2 = at("Ee", art3);
  const step4 = at("Lalu", t2);
  const s3 = at("Hai", step4);
  const art4 = at("Artinya", s3);
  const ukaga = at("Ukagaimasu", art4);
  const rules = at("Nanti", ukaga);
  const practice = at("Sekarang", rules);
  const ps = at("Dewa", practice);
  const slowN = at("Ucapkan", ps);
  const psSlow = at("Dewa", slowN);
  const steps = at("Ingat", psSlow);
  const cta = at("Simpan", steps);
  const end = lastEnd();
  const b: Record<string, number> = {
    step1,
    s1,
    art1,
    offer,
    step2,
    wait: marks.wait + VO_OFFSET,
    t1,
    t1End: endOf("chotto", t1),
    art2,
    chotto,
    jangan,
    step3,
    s2,
    s2End: endOf("ka", s2),
    art3,
    t2,
    t2End: endOf("shimasu", t2),
    step4,
    s3,
    art4,
    ukaga,
    rules,
    alasan: endOf("lagi", rules) + 0.4,
    lapor: at("tetap", rules),
    jadwal: at("jadwalnya", rules),
    practice,
    jawab: at("Jawab", practice),
    count: marks.count + VO_OFFSET,
    ps,
    slowN,
    yukkuri: at("pelan", slowN),
    psSlow,
    steps,
    st1: at("beri", steps),
    st2: at("tunggu", steps),
    st3: at("tawarkan", steps),
    st4: at("datang", steps),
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

export const calculateHari08Metadata: CalculateMetadataFunction<Hari08Props> = async ({ abortSignal }) => {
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
