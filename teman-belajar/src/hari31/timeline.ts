// Hari 31 · Meminta beliau menunggu dengan sopan (お待ちいただけますか) — timing from the real voice (narration + Japanese dialog).
//
// Source of truth: public/h31/vo.json, built by hari_build.py (spec: /home/claude/h09/spec.json; dialog word times corrected from the real pauses):
//   segments: narration lines (speaker "N") and dialog lines (speaker "S" = petugas, "T" = Tanaka-san; romaji
//   words for the subtitle), marks: { wait, nod, count } (seconds in vo.wav).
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
export const VO_SRC = "h31/vo.wav";
export const VO_JSON = "h31/vo.json";
export const MUSIC_SRC = "h31/music.wav";
export const MUSIC_SEC = 200.0;

export type Marks = { wait: number; nod: number; count: number };
export type Hari31Props = { captions: WordCaption[]; pages: CaptionPage[]; marks: Marks };

const KEEP = [
  ...KEEP_TOGETHER,
  "Teman Belajar",
  "Pak Tanaka",
  "video ini",
  "Tanaka-san.",
  "Dou saremashita ka",
  "Dou saremashita ka.",
  "Omachi itadakemasu ka",
  "omachi itadakemasu ka.",
  "chotto ii desu ka.",
  "gofun hodo",
  "Megane ga mitsukaranakute...",
  "Omatase shimashita.",
  "Issho ni sagashimashou.",
  "lima menit",
];

export type Timeline = { beat: Record<string, number>; total: number };

export const buildTimeline = (captions: WordCaption[], marks: Marks): Timeline => {
  const { at, endOf, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const t1 = at("Sumimasen");
  const art1 = at("Artinya", t1);
  const step1 = at("Datangi", art1);
  const s1 = at("Hai", step1);
  const art2 = at("Artinya", s1);
  const dou = at("Dou", art2);
  const step2 = at("menanyakan", dou);
  const dengar = at("Dengarkan", step2);
  const t2 = at("Megane", dengar);
  const art3 = at("Artinya", t2);
  const step3 = at("minta", art3);
  const s2 = at("Sumimasen", step3);
  const art4 = at("Artinya", s2);
  const omachi = at("Omachi", art4);
  const step4 = at("Lalu", omachi);
  const s3 = at("Omatase", step4);
  const art5 = at("Artinya", s3);
  const rules = at("Tapi", art5);
  const practice = at("Sekarang", rules);
  const ps = at("Sumimasen", practice);
  const slowN = at("Ucapkan", ps);
  const psSlow = at("Sumimasen", slowN);
  const steps = at("Ingat", psSlow);
  const end = lastEnd();
  const b: Record<string, number> = {
    t1,
    art1,
    step1,
    s1,
    art2,
    dou,
    step2,
    dengar,
    wait: marks.wait + VO_OFFSET,
    t2,
    t2End: endOf("mitsukaranakute", t2),
    art3,
    step3,
    s2,
    s2End: endOf("ka", s2),
    nod: marks.nod + VO_OFFSET,
    art4,
    omachi,
    step4,
    s3,
    s3End: endOf("sagashimashou", s3),
    art5,
    rules,
    r1: at("berdiri", rules),
    r2: at("kesakitan", rules),
    r3: at("toilet", rules),
    r4: at("tampak", rules),
    dahulu: at("Dahulukan", rules),
    practice,
    coba: at("Coba", practice),
    count: marks.count + VO_OFFSET,
    ps,
    slowN,
    yukkuri: at("pelan", slowN),
    psSlow,
    steps,
    st1: at("jawab", steps),
    st2: at("tanyakan", steps),
    st3: at("sebutkan", steps),
    st4: at("kembali", steps),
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

export const calculateHari31Metadata: CalculateMetadataFunction<Hari31Props> = async ({ abortSignal }) => {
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
