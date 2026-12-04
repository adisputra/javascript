// Dokumenter 01 · "Kenapa Jepang Butuh Kita?" — FULL video (adegan 1–12 + CTA) in the kolase style.
//
// Source of truth: public/dok01/vo_full.json (word timings, relative to vo_full.wav).
// Scene starts and beats are found by spoken word (forward search). In the subtitle, spoken
// numbers become digits and Japanese romaji terms become kanji (FULL_RULES); beats look words
// up in that displayed form ("2026", "29,6%", "介護保険").
import { fillTextBox } from "@remotion/layout-utils";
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
import {
  SUBTITLE_FONT_SIZE,
  SUBTITLE_FONT_WEIGHT,
  SUBTITLE_TEXT_WIDTH,
} from "../components/materi/WordSubtitle";
import {
  digitsInCaptions,
  fixLoneFirstWord,
  type NumberRule,
} from "../components/kolase/numberWords";
import type { SfxCue, SfxName } from "../components/kolase/Overlays";

export const FPS = 30;
export const VO_OFFSET = 0.5; // s — frame 0 is the cover
export const END_HOLD = 2.4; // s after the last word (logo + CTA stay)
export const VO_SRC = "dok01/vo_full.wav";
export const VO_JSON = "dok01/vo_full.json";
export const MUSIC_SRC = "dok01/music_full.wav";
// Real licensed recordings (Openverse, Freesound); credits: konten/naskah/dokumenter01-kredit-suara.md
export const SFX_DIR = "dok01/sfx_real";
/**
 * Loudness per real recording (they arrive at different loudness than the synthesised set):
 * each lands ±5–6 LU above the music bed and well under the narration (measured with ebur128).
 */
export const SFX_REAL_VOLUME: Partial<Record<SfxName, number>> = {
  swish: 0.37,
  slap: 0.55,
  thud: 0.81,
  marker: 0.24,
};
/**
 * No licensed "paper tear" recording yet (Openverse search was rate-limited, HTTP 429):
 * "tear" still uses the old synthesised file. Remove this entry once sfx_real/tear.wav exists.
 */
export const SFX_FILE_OVERRIDE: Partial<Record<SfxName, string>> = {
  tear: "dok01/sfx/tear.wav",
};

export const FULL_RULES: NumberRule[] = [
  // numbers
  { from: "dua ribu empat puluh", to: "2040" },
  { from: "satu dari tiga", to: "1 dari 3" },
  { from: "enam puluh lima", to: "65" },
  { from: "seribu sembilan ratus tujuh puluh", to: "1970" },
  { from: "tujuh persen", to: "7%" },
  { from: "dua puluh empat", to: "24" },
  { from: "empat belas persen", to: "14%" },
  { from: "seratus", to: "100" },
  { from: "dua ribu dua puluh enam", to: "2026" },
  { from: "dua puluh sembilan koma enam persen", to: "29,6%" },
  { from: "tiga dari sepuluh", to: "3 dari 10" },
  { from: "enam puluh persen", to: "60%" },
  { from: "dua ribu", to: "2000" },
  { from: "empat puluh", to: "40" },
  { from: "dua koma empat juta", to: "2,4 juta" },
  { from: "dua juta tujuh ratus dua puluh ribu", to: "2,72 juta" },
  { from: "lima ratus tujuh puluh ribu", to: "570 ribu" },
  { from: "dua ribu dua puluh dua", to: "2022" },
  { from: "dua ribu delapan", to: "2008" },
  { from: "dua ratus", to: "200" },
  { from: "tiga ribu tujuh ratus", to: "3.700" },
  { from: "dua ribu tujuh belas", to: "2017" },
  { from: "dua ribu sembilan belas", to: "2019" },
  { from: "delapan puluh ribu", to: "80 ribu" },
  { from: "tiga puluh satu koma delapan persen", to: "31,8%" },
  { from: "tujuh puluh koma satu persen", to: "70,1%" },
  { from: "batas lima tahun", to: "batas 5 tahun" },
  // Japanese terms → kanji
  { from: "kaigo hokeng", to: "介護保険" },
  { from: "kaigo fukushishi", to: "介護福祉士" },
  { from: "ginou jisshuu", to: "技能実習" },
  { from: "tokutei ginou satu", to: "特定技能1号" },
  { from: "tokutei ginou", to: "特定技能" },
  { from: "e p a", to: "EPA" },
];

export const KEEP_TOGETHER_FULL = [
  ...KEEP_TOGETHER,
  "1 dari 3",
  "3 dari 10",
  "65 tahun",
  "24 tahun",
  "100 tahun",
  "5 tahun",
  "Negara-negara Eropa",
  "Hari ini",
  "tenaga kaigo",
  "calon kaigo",
  "bidang kaigo",
  "status tinggal",
  "bahasa Jepang",
  "tanggung jawab",
  "masa depan",
  "video ini",
  "Teman Belajar",
];

export const TRANSITION = springTiming({
  config: { damping: 15, stiffness: 120 },
  durationInFrames: 18,
});
export const T_FRAMES = TRANSITION.getDurationInFrames({ fps: FPS });

export type Dok01FullProps = { captions: WordCaption[]; pages: CaptionPage[] };

export const FULL_SCENES = [
  "s1",
  "s2",
  "s3",
  "s4",
  "s5",
  "s6",
  "s7",
  "s8",
  "s9",
  "s10",
  "s11",
  "s12",
  "cta",
] as const;
export type FullSceneId = (typeof FULL_SCENES)[number];

export type FullTimeline = {
  sceneAt: Record<FullSceneId, number>;
  beat: Record<string, number>;
  total: number;
};

export const buildFullTimeline = (captions: WordCaption[]): FullTimeline => {
  const { at, lastEnd } = makeFinder(captions);
  const f = (sec: number) => Math.round(sec * FPS);
  const s: Record<string, number> = {};
  s.s2 = at("Lalu") - 0.15;
  s.s3 = at("Jepang", s.s2) - 0.1;
  s.s4 = at("Hari", s.s3) - 0.1;
  s.s5 = at("Dulu", s.s4) - 0.1;
  s.s6 = at("Jepang", s.s5) - 0.1;
  s.s7 = at("Tapi", s.s6) - 0.1;
  s.s8 = at("Di", s.s7) - 0.1;
  s.s9 = at("Sampai", s.s8) - 0.1;
  s.s10 = at("Tapi", s.s9) - 0.1;
  s.s11 = at("Ujian", s.s10) - 0.1;
  s.s12 = at("Jepang", s.s11) - 0.1;
  s.cta = at("Simpan", s.s12) - 0.1;
  const end = lastEnd();

  const b: Record<string, number> = {
    // 1
    tahun: at("Tahun"),
    y2040: at("2040"),
    satu: at("1"),
    orang: at("orang"),
    k65: at("65"),
    // 2
    siapa: at("siapa", s.s2),
    jawab: at("Jawabannya", s.s2),
    sebagian: at("sebagian", s.s2),
    kita: at("kita", s.s2),
    // 3
    cepat: at("cepat", s.s3),
    y1970: at("1970", s.s3),
    p7: at("7%", s.s3),
    hanya: at("Hanya", s.s3),
    y24: at("24", s.s3),
    p14: at("14%", s.s3),
    eropa: at("Eropa", s.s3),
    puluhan: at("puluhan", s.s3),
    seratus: at("100", s.s3),
    sama: at("sama", s.s3),
    // 4
    s4sept: at("September", s.s4),
    s4angka: at("angkanya", s.s4),
    s4p: at("29,6%", s.s4),
    s4hampir: at("Hampir", s.s4),
    s4tiga: at("3", s.s4),
    s4tinggi: at("tertinggi", s.s4),
    // 5
    s5kel: at("keluarga", s.s5),
    s5kecil: at("kecil", s.s5),
    s5anak: at("anak-anak", s.s5),
    s5tua: at("juga", s.s5),
    s5rumah: at("rumah", s.s5),
    s5p60: at("60%", s.s5),
    s5sama: at("sama-sama", s.s5),
    // 6
    s6kel: at("keluarga", s.s6),
    s6april: at("April", s.s6),
    s6hoken: at("介護保険", s.s6),
    s6semua: at("Semua", s.s6),
    s6y40: at("40", s.s6),
    s6bayar: at("membayar", s.s6),
    s6merawat: at("Merawat", s.s6),
    s6bersama: at("bersama", at("Merawat", s.s6)),
    // 7
    s7pem: at("Pemerintah", s.s7),
    s7j24: at("2,4 juta", s.s7),
    s7y2040: at("2040", s.s7),
    s7j272: at("2,72 juta", s.s7),
    s7k570: at("570 ribu", s.s7),
    s7y2022: at("2022", s.s7),
    // 8
    s8agustus: at("Agustus", s.s8),
    s8epa: at("EPA", s.s8),
    s8berangkat: at("berangkat", s.s8),
    s8calon: at("Calon", s.s8),
    s8target: at("target", s.s8),
    s8fuku: at("介護福祉士", s.s8),
    // 9
    s9n: at("3.700", s.s9),
    s9pintu: at("pintu", s.s9),
    s9status: at("status", s.s9),
    s9ginou: at("技能実習", s.s9),
    s9y2019: at("2019", s.s9),
    s9tokutei: at("特定技能", at("2019", s.s9)),
    s9tengah: at("Pertengahan", s.s9),
    s9k80: at("80 ribu", s.s9),
    // 10
    s10ujian: at("ujian", s.s10),
    s10epa: at("EPA", s.s10),
    s10p318: at("31,8%", s.s10),
    s10tingkat: at("Tingkat", s.s10),
    s10p701: at("70,1%", s.s10),
    s10bahasa: at("Bahasa", s.s10),
    s10istilah: at("istilah", s.s10),
    s10kanji: at("kanji", s.s10),
    s10shift: at("shift", s.s10),
    // 11
    s11dengan: at("Dengan", s.s11),
    s11fuku: at("介護福祉士", s.s11),
    s11status: at("status", s.s11),
    s11batas: at("batas", s.s11),
    s11kel: at("keluarga", s.s11),
    s11kamu: at("Kamu", s.s11),
    // 12
    s12tapi: at("Tapi", s.s12),
    s12masa: at("masa", s.s12),
    // cta
    ctaFollow: at("Follow", s.cta),
    ctaTulis: at("tulis", s.cta),
    ctaKenapa: at("kenapa", s.cta),
  };

  const sceneAt = { s1: 0 } as Record<FullSceneId, number>;
  FULL_SCENES.forEach((id) => {
    if (id !== "s1") sceneAt[id] = f(s[id]);
  });
  const beat: Record<string, number> = {};
  Object.entries(b).forEach(([k, v]) => (beat[k] = f(v)));
  return { sceneAt, beat, total: Math.ceil((end + END_HOLD) * FPS) };
};

export const fullSequenceLayout = (tl: FullTimeline) => {
  const starts = FULL_SCENES.map((id, i) =>
    i === 0 ? 0 : tl.sceneAt[id] - T_FRAMES,
  );
  return FULL_SCENES.map((id, i) => {
    const from = starts[i];
    const next = starts[i + 1];
    const durationInFrames =
      next === undefined ? tl.total - from : next - from + T_FRAMES;
    return { id, from, durationInFrames };
  });
};

/** Every sound effect (absolute frames): each scene change + each piece that lands. */
export const fullSfxCues = (tl: FullTimeline): SfxCue[] => {
  const b = tl.beat;
  const S = tl.sceneAt;
  const c = (at: number, name: SfxName): SfxCue => ({ at, name });
  const cues: SfxCue[] = [];
  FULL_SCENES.forEach((id) => {
    if (id !== "s1")
      cues.push(c(S[id] - T_FRAMES, "swish"), c(S[id] + 4, "slap"));
  });
  cues.push(
    // 1
    c(b.satu, "marker"),
    c(b.orang - 2, "thud"),
    c(b.k65, "marker"),
    c(b.k65 + 6, "slap"),
    // 2
    c(S.s2 + 10, "swish"),
    c(b.siapa, "thud"),
    c(b.jawab, "tear"),
    c(b.jawab + 8, "slap"),
    c(b.sebagian, "slap"),
    c(b.sebagian + 8, "thud"),
    c(b.kita, "marker"),
    // 3
    c(b.cepat, "marker"),
    c(b.y1970, "thud"),
    c(b.p7, "slap"),
    c(b.hanya, "swish"),
    c(b.y24, "thud"),
    c(b.y24 + 10, "slap"),
    c(b.p14, "slap"),
    c(b.eropa, "swish"),
    c(b.seratus, "swish"),
    // 4
    c(b.s4sept, "thud"),
    c(b.s4angka, "slap"),
    c(b.s4p, "marker"),
    c(b.s4hampir, "slap"),
    c(b.s4tiga, "thud"),
    c(b.s4tiga + 5, "thud"),
    c(b.s4tiga + 10, "thud"),
    // 5
    c(b.s5kel, "thud"),
    c(b.s5kecil, "swish"),
    c(b.s5anak, "swish"),
    c(b.s5tua, "thud"),
    c(b.s5rumah, "slap"),
    c(b.s5p60, "thud"),
    c(b.s5sama, "marker"),
    // 6
    c(b.s6kel, "thud"),
    c(b.s6april - 6, "tear"),
    c(b.s6april + 2, "thud"),
    c(b.s6hoken, "slap"),
    c(b.s6semua, "slap"),
    c(b.s6y40, "marker"),
    c(b.s6bayar, "slap"),
    c(b.s6bayar + 8, "slap"),
    c(b.s6bayar + 16, "slap"),
    c(b.s6bersama, "thud"),
    // 7
    c(b.s7pem, "swish"),
    c(b.s7j24, "swish"),
    c(b.s7y2040, "swish"),
    c(b.s7k570, "thud"),
    c(b.s7k570 + 8, "marker"),
    // 8
    c(b.s8agustus, "thud"),
    c(b.s8epa, "slap"),
    c(b.s8berangkat, "swish"),
    c(b.s8calon, "slap"),
    c(b.s8calon + 8, "slap"),
    c(b.s8target, "slap"),
    c(b.s8fuku, "marker"),
    // 9
    c(b.s9n, "slap"),
    c(S.s9 + 14, "swish"),
    c(b.s9status, "swish"),
    c(b.s9ginou, "swish"),
    c(b.s9tokutei, "swish"),
    c(b.s9tengah, "thud"),
    // 10
    c(b.s10epa, "swish"),
    c(b.s10tingkat, "swish"),
    c(b.s10bahasa, "thud"),
    c(b.s10istilah, "thud"),
    c(b.s10kanji, "thud"),
    c(b.s10shift, "slap"),
    // 11
    c(b.s11dengan, "tear"),
    c(b.s11dengan + 8, "thud"),
    c(b.s11fuku, "slap"),
    c(b.s11status, "slap"),
    c(b.s11batas, "thud"),
    c(b.s11batas + 10, "marker"),
    c(b.s11kel, "thud"),
    c(b.s11kamu, "slap"),
    // 12 + CTA
    c(b.s12tapi, "thud"),
    c(S.cta + 10, "thud"),
    c(b.ctaFollow, "thud"),
    c(b.ctaTulis, "thud"),
    c(b.ctaKenapa, "slap"),
  );
  return cues;
};

const SUB_FONT = {
  fontFamily: FONT,
  fontSize: SUBTITLE_FONT_SIZE,
  fontWeight: String(SUBTITLE_FONT_WEIGHT),
};

const loadFonts = async () => {
  try {
    await document.fonts.load(
      `${SUBTITLE_FONT_WEIGHT} ${SUBTITLE_FONT_SIZE}px "Noto Sans JP"`,
      "Aa0%介護保険福祉士技能実習特定",
    );
    await document.fonts.ready;
  } catch (e) {
    console.error(e);
  }
};

export const calculateDok01FullMetadata: CalculateMetadataFunction<
  Dok01FullProps
> = async ({ abortSignal }) => {
  const res = await fetch(staticFile(VO_JSON), { signal: abortSignal });
  const vo = (await res.json()) as VoJson;
  await loadFonts();
  const paged = paginate(
    digitsInCaptions(toWordCaptions(vo, VO_OFFSET), FULL_RULES),
    {
      fontFamily: FONT,
      fontSize: SUBTITLE_FONT_SIZE,
      fontWeight: SUBTITLE_FONT_WEIGHT,
      maxWidth: SUBTITLE_TEXT_WIDTH,
    },
    30,
    KEEP_TOGETHER_FULL,
  );
  const fitsLine = (words: WordCaption[]) => {
    const box = fillTextBox({ maxBoxWidth: SUBTITLE_TEXT_WIDTH, maxLines: 1 });
    return !words.some(
      (w) => box.add({ text: w.text, ...SUB_FONT }).exceedsBox,
    );
  };
  const captions = fixLoneFirstWord(paged, fitsLine);
  const tl = buildFullTimeline(captions);
  return {
    durationInFrames: tl.total,
    props: { captions, pages: toPages(captions) },
  };
};
