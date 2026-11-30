// Video 36 · コミュニケーション技術① · 質問の技法と傾聴 — timing from the real voice-over.
//
// Source of truth: public/v36/vo.json (word timings, relative to vo.wav). The voice starts at
// VO_OFFSET seconds in the video. Scene starts and in-scene beats are looked up by the spoken
// word (forward search), so re-recording the voice only needs a new vo.json.
// Same structure as src/video35/timeline.ts.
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
  type PagedCaption,
  type VoJson,
  type WordCaption,
} from "../components/materi/wordCaptions";
import { SUBTITLE_FONT_SIZE, SUBTITLE_FONT_WEIGHT, SUBTITLE_TEXT_WIDTH } from "../components/materi/WordSubtitle";

export const FPS = 30;
export const VO_OFFSET = 1.0; // s
export const END_HOLD = 2.2; // s after the last word + offset
export const VO_SRC = "v36/vo.wav";
export const VO_JSON = "v36/vo.json";
export const MUSIC_SRC = "v36/music.wav";
/** music.wav is 170.0 s (already looped), longer than the video: the fade-out ends at the end of the video. */
export const MUSIC_SEC = 170.0;

/** Word groups never split over two subtitle lines/pages (video 36 only; shared list stays as is). */
export const KEEP_TOGETHER_36 = [
  ...KEEP_TOGETHER,
  "komyunikeeshon gijutsu",
  "hirakareta shitsumon",
  "tojirareta shitsumon",
  "tidak makan",
  "wajahnya tegang",
  "seri baru",
  "cara bertanya",
  "pertanyaan terbuka",
  "pertanyaan tertutup",
  "kata-kata sendiri",
  "kyou wa donna ichinichi deshita ka",
  "hari ini bagaimana",
  "ocha ni shimasu ka",
  "mau teh",
  "sulit berbicara",
  "demensia berat",
  "lebih baik",
  "orang dan keadaan",
  "terdengar seperti menyalahkan",
  "okuchi ni aimasen ka",
  "dengan seleranya",
  "sepenuh hati",
  "sekadar diam",
  "sou desu ka",
  "kata penting",
  "lawan bicara",
  "dua jenis",
  "ekspresi wajah",
  "kontak mata",
  "sambil berdiri",
  "ya, tidak",
  "atau memilih",
  "ucapan orang lain",
  "bagian mana",
  "doko ga",
  "donna fuu ni",
  "itai desu ka",
  "itai no wa ashi desu ka",
  "seperti apa",
  "Teman Belajar",
  "video ini",
  "sebelum ujian",
  "video berikutnya",
];

/**
 * Quiz options are read as "A. Doko…": the "." would end the subtitle page after a lone "A.".
 * Show them as "A) …" instead so the letter stays with its option.
 */
const joinOptionLetters = (caps: WordCaption[]): WordCaption[] =>
  caps.map((c, i) =>
    /^ [AB]\.$/.test(c.text) && caps[i + 1]?.segment === c.segment ? { ...c, text: c.text.replace(".", ")") } : c,
  );

/**
 * Subtitle only: force the line break of a page right after `phrase` (lowercase words, punctuation
 * ignored). Used where the measured layout fits one line but the browser wraps inside a quoted
 * Japanese sentence: "Contohnya, "Kyou wa / donna ichinichi deshita ka?"".
 */
const breakAfter = (caps: PagedCaption[], phrase: string): PagedCaption[] => {
  const bare = (t: string) => t.trim().replace(/^[“"(]+|[.,:;?!”")]+$/g, "").toLowerCase();
  const parts = phrase.split(" ");
  const out = caps.map((c) => ({ ...c }));
  out.forEach((_, i) => {
    if (!parts.every((p, k) => out[i + k] && bare(out[i + k].text) === p)) return;
    // clear other line breaks on the same page, then break after the phrase
    let s0 = i;
    while (s0 > 0 && !out[s0 - 1].pageBreakAfter) s0--;
    for (let j = s0; j < out.length; j++) {
      out[j].lineBreakAfter = false;
      if (out[j].pageBreakAfter) break;
    }
    out[i + parts.length - 1].lineBreakAfter = true;
  });
  return out;
};

/**
 * Subtitle only: quiz option A is one page with the whole quoted question ("A) "Doko ga, /
 * donna fuu ni itai desu ka?""), and the Indonesian meaning on the next page, instead of a
 * lone "A) "Doko ga," page. Matched by text, so a new vo.json keeps working.
 */
const optionAPages = (caps: PagedCaption[]): PagedCaption[] => {
  const out = caps.map((c) => ({ ...c }));
  const a = out.findIndex((c, i) => c.text.trim() === "A)" && out[i + 1]?.text.trim() === '"Doko');
  if (a < 0) return out;
  const end = out.findIndex((c, i) => i > a && /ka\?"$/.test(c.text.trim()));
  if (end < 0 || out[end].segment !== out[a].segment) return out;
  for (let j = a; j <= end; j++) {
    out[j].pageBreakAfter = false;
    out[j].lineBreakAfter = false;
  }
  out[end].pageBreakAfter = true;
  out[a + 2].lineBreakAfter = true; // after "ga,"
  for (let j = end + 1; j < out.length && out[j].segment === out[a].segment; j++) out[j].lineBreakAfter = false;
  return out;
};

/** Transition: smooth spring, 16 frames (same as video 33–35). */
export const TRANSITION = springTiming({ config: { damping: 200 }, durationInFrames: 16 });
export const T_FRAMES = TRANSITION.getDurationInFrames({ fps: FPS });

export type Video36Props = {
  captions: WordCaption[];
  pages: CaptionPage[];
};

export const SCENE_IDS = [
  "cover",
  "hook",
  "title",
  "open",
  "closed",
  "compare",
  "naze",
  "better",
  "keichou",
  "skills",
  "verbal",
  "eye",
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
  s.hook = at("Kamu");
  s.title = at("Hari", s.hook);
  s.open = at("Pertama", at("Topik", s.title) + 0.6);
  s.closed = at("Kedua", s.open);
  s.compare = at("Tidak", at("memastikan", s.closed));
  s.naze = at("Hati-hati", s.compare);
  s.better = at("Lebih", s.naze);
  s.keichou = at("Lalu", s.better);
  s.skills = at("Caranya", s.keichou);
  s.verbal = at("Komunikasi", s.skills);
  s.eye = at("Sejajarkan", s.verbal);
  s.recap = at("Ingat", s.eye);
  s.quiz = at("Sekarang", s.recap);
  s.cta = at("Simpan", s.quiz);
  const end = lastEnd();
  s.outro = end + 0.25;

  const b: Record<string, number> = {
    hkKenapa: at("Kenapa", s.hook),
    hkLansia: at("Lansia", s.hook),
    hkTegang: at("tegang", s.hook),
    hkSalah: at("Apa", s.hook),
    tiSeri: at("seri", s.title),
    tiTopik: at("Topik", s.title),
    tiCara: at("cara", s.title),
    tiKeichou: at("keichou", s.title),
    opTerm: at("hirakareta", s.open),
    opTerbuka: at("pertanyaan", s.open),
    opBebas: at("Jawabannya", s.open),
    opEx: at("Kyou", s.open),
    opExId: at("Hari", s.open),
    opUse: at("menggali", s.open),
    opUse2: at("keinginan", s.open),
    clTerm: at("tojirareta", s.closed),
    clTertutup: at("pertanyaan", s.closed),
    clYa: at("ya", s.closed),
    clTidak: at("tidak", s.closed),
    clPilih: at("memilih", s.closed),
    clEx: at("Ocha", s.closed),
    clExId: at("Mau", s.closed),
    clCocok: at("cocok", s.closed),
    cl1: at("sulit", s.closed),
    cl2: at("demensia", s.closed),
    cl3: at("memastikan", s.closed),
    cmBaik: at("baik", s.compare),
    cmPakai: at("Pakai", s.compare),
    cmKeadaan: at("keadaan", s.compare),
    nzNaze: at("naze", s.naze),
    nzDoushite: at("doushite", s.naze),
    nzKenapa: at("artinya", s.naze),
    nzSalah: at("menyalahkan", s.naze),
    nzTadi: at("Mungkin", s.naze),
    btTanya: at("tanyakan", s.better),
    btEx: at("Okuchi", s.better),
    btExId: at("Tidak", s.better),
    kcTerm: at("keichou", s.keichou),
    kcDef: at("mendengarkan", s.keichou),
    kcHati: at("hati", s.keichou),
    kcBukan: at("Bukan", s.keichou),
    sk1: at("aizuchi", s.skills),
    sk1Hai: at("hai", s.skills),
    sk1Sou: at("sou", s.skills),
    sk2: at("Unazuki", s.skills),
    sk3: at("kurikaeshi", s.skills),
    sk3Ulang: at("mengulang", s.skills),
    vbDua: at("dua", s.verbal),
    vbG: at("Gengoteki", s.verbal),
    vbH: at("higengoteki", s.verbal),
    vb1: at("ekspresi", s.verbal),
    vb2: at("kontak", s.verbal),
    vb3: at("dan", at("mata", s.verbal)),
    vb4: at("posisi", s.verbal),
    eyMata: at("mata", s.eye),
    eyJangan: at("jangan", s.eye),
    rc1: at("Hirakareta", s.recap),
    rc2: at("Tojirareta", s.recap),
    rc3: at("Keichou", s.recap),
    rc3b: at("aizuchi", s.recap),
    qzSetelah: at("Setelah", s.quiz),
    qzYamada: at("Yamada-san", s.quiz),
    qzMengerti: at("tetapi", s.quiz),
    qzSakit: at("Kamu", s.quiz),
    qzAsk: at("Pertanyaan", s.quiz),
    qzA: at("A", s.quiz),
    qzAId: at("Sakitnya", s.quiz),
    qzB: at("B", s.quiz),
    qzBId: at("Yang", at("B", s.quiz)),
    qzBEnd: endOf("kakinya", at("B", s.quiz)),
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
export const calculateVideo36Metadata: CalculateMetadataFunction<Video36Props> = async ({ abortSignal }) => {
  const res = await fetch(staticFile(VO_JSON), { signal: abortSignal });
  const vo = (await res.json()) as VoJson;
  await loadFonts();
  const paged = paginate(
    joinOptionLetters(toWordCaptions(vo, VO_OFFSET)),
    {
      fontFamily: FONT,
      fontSize: SUBTITLE_FONT_SIZE,
      fontWeight: SUBTITLE_FONT_WEIGHT,
      maxWidth: SUBTITLE_TEXT_WIDTH,
    },
    30,
    KEEP_TOGETHER_36,
  );
  const captions = optionAPages(breakAfter(paged, "kyou wa"));
  const tl = buildTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
