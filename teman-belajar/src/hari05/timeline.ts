// Hari 05 · Mengajak ke toilet dengan sopan — timing from the real voice (narration + Japanese dialog).
//
// Source of truth: public/h05/vo.json, built by /home/claude/h05/build.py:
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
export const VO_SRC = "h05/vo.wav";
export const VO_JSON = "h05/vo.json";
export const MUSIC_SRC = "h05/music.wav";
export const MUSIC_SEC = 200.0;

export type Marks = { wait: number; wait2: number; count: number };
export type Hari05Props = { captions: WordCaption[]; pages: CaptionPage[]; marks: Marks };

const KEEP = [...KEEP_TOGETHER, "Teman Belajar", "Pak Tanaka", "video ini", "Tanaka-san, otearai ni ikimasen ka.", "Otearai ni ikimasen ka.", "Sou desu ne. Ikimasu.", "Tatemasu ka.", "Hai, tatemasu.", "Dewa, issho ni ikimashou."];

export type Timeline = { beat: Record<string, number>; total: number };

export const buildTimeline = (captions: WordCaption[], marks: Marks): Timeline => {
  const { at, endOf, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const step1 = at("Pertama");
  const pelan = at("pelan", step1);
  const s1 = at("Tanaka-san", step1);
  const art1 = at("Artinya", s1);
  const otearai = at("otearai", art1);
  const step2 = at("tunggu", otearai);
  const t1 = at("Sou", step2);
  const n3 = at("Iya", t1);
  const step3 = at("Sebelum", n3);
  const s2 = at("Tatemasu", step3);
  const art2 = at("Artinya", s2);
  const jangan = at("Jangan", art2);
  const t2 = at("Hai", jangan);
  const n5 = at("Pak", t2);
  const step4 = at("Lalu", n5);
  const s3 = at("Dewa", step4);
  const art3 = at("Artinya", s3);
  const rules = at("Kalimat", art3);
  const practice = at("Sekarang", rules);
  const ps = at("Otearai", practice);
  const slowN = at("Ucapkan", ps);
  const psSlow = at("Otearai", slowN);
  const steps = at("Ingat", psSlow);
  const cta = at("Simpan", steps);
  const end = lastEnd();
  const b: Record<string, number> = {
    step1,
    pelan,
    s1,
    s1End: endOf("ka", s1),
    art1,
    otearai,
    step2,
    wait: marks.wait + VO_OFFSET,
    t1,
    t1End: endOf("Ikimasu", t1),
    n3,
    step3,
    s2,
    art2,
    jangan,
    wait2: marks.wait2 + VO_OFFSET,
    t2,
    t2End: endOf("tatemasu", t2),
    n5,
    step4,
    s3,
    s3End: endOf("ikimashou", s3),
    art3,
    rules,
    ajakan: at("menawarkan", rules),
    paksa: at("dipaksa", rules),
    tawar: at("Tawarkan", rules),
    terus: at("terus", rules),
    anak: at("anak", rules),
    rencana: at("Untuk", rules),
    practice,
    jawab: at("Jawab", practice),
    count: marks.count + VO_OFFSET,
    ps,
    slowN,
    yukkuri: at("pelan", slowN),
    psSlow,
    steps,
    st1: at("ajak", steps),
    st2: at("tunggu", steps),
    st3: at("tanyakan", steps),
    st4: at("pergi", steps),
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

export const calculateHari05Metadata: CalculateMetadataFunction<Hari05Props> = async ({ abortSignal }) => {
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
