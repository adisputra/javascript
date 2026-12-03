// Cover (sampul) data for the VideoKit-era videos 15–32, whose frame 0 is blank.
// Source: konten/naskah/INDEX.md. Japanese text uses furigana markup "[漢字|かな]";
// every kanji must carry a reading. No romaji on screen.

export type SampulData = {
  no: number;
  /** Series label (furigana markup), without the part number. */
  series: string;
  /** Part number inside the series (1–10). */
  part: number;
  /** 0 = no stars ("—" in INDEX.md). */
  stars: 0 | 2 | 3;
  /** Big title (furigana markup, "\n" = line break). */
  title: string;
  /** Title font size in px (tuned per title so it fits 1–3 lines). */
  size: number;
  /** Optional smaller Japanese line under the title. */
  sub?: string;
  /** One short Indonesian line. */
  id: string;
};

const NINCHI = "[認知症|にんちしょう]";
const SHINKEI = "[神経疾患|しんけいしっかん]";
const KIHON = "[介護|かいご]の[基本|きほん]";

export const SAMPUL: SampulData[] = [
  { no: 15, series: NINCHI, part: 1, stars: 3, title: "[認知症|にんちしょう]とは？", size: 140, id: "Apa itu demensia?" },
  {
    no: 16,
    series: NINCHI,
    part: 2,
    stars: 3,
    title: "[治|なお]る[認知症|にんちしょう]",
    size: 160,
    sub: "[若年性|じゃくねんせい]・MCI",
    id: "Demensia yang bisa diobati",
  },
  { no: 17, series: NINCHI, part: 3, stars: 3, title: "[中核症状|ちゅうかくしょうじょう]", size: 190, id: "Gejala inti demensia" },
  {
    no: 18,
    series: NINCHI,
    part: 4,
    stars: 3,
    title: "BPSD",
    size: 210,
    sub: "[行動|こうどう]・[心理症状|しんりしょうじょう]",
    id: "Gejala perilaku & psikologis",
  },
  {
    no: 19,
    series: NINCHI,
    part: 5,
    stars: 3,
    title: "[認知機能|にんちきのう]の\n[検査|けんさ]",
    size: 160,
    id: "HDS-R vs MMSE",
  },
  {
    no: 20,
    series: NINCHI,
    part: 6,
    stars: 3,
    title: "[認知症|にんちしょう]\nうつ・せん[妄|もう]",
    size: 140,
    id: "Demensia, depresi, delirium: apa bedanya?",
  },
  { no: 21, series: NINCHI, part: 7, stars: 3, title: "[認知症|にんちしょう]ケア", size: 165, id: "Cara merawat orang dengan demensia" },
  {
    no: 22,
    series: NINCHI,
    part: 8,
    stars: 3,
    title: "[薬物療法|やくぶつりょうほう]",
    size: 190,
    sub: "[認知症|にんちしょう]の[薬|くすり]",
    id: "Obat-obatan demensia",
  },
  {
    no: 23,
    series: NINCHI,
    part: 9,
    stars: 3,
    title: "[基本法|きほんほう]と\n[機関|きかん]",
    size: 170,
    id: "UU dasar demensia & lembaga pendukung",
  },
  {
    no: 24,
    series: NINCHI,
    part: 10,
    stars: 3,
    title: "[地域|ちいき]の[支|ささ]え",
    size: 165,
    id: "Dukungan masyarakat sekitar",
  },
  { no: 25, series: SHINKEI, part: 1, stars: 0, title: "パーキンソン[病|びょう]", size: 120, id: "Penyakit Parkinson" },
  {
    no: 26,
    series: SHINKEI,
    part: 2,
    stars: 0,
    title: "ALS\n[脊髄小脳変性症|せきずいしょうのうへんせいしょう]\n[多系統萎縮症|たけいとういしゅくしょう]",
    size: 112,
    id: "3 penyakit saraf progresif",
  },
  { no: 27, series: SHINKEI, part: 3, stars: 2, title: "[脊髄損傷|せきずいそんしょう]", size: 190, id: "Cedera sumsum tulang belakang" },
  { no: 28, series: KIHON, part: 1, stars: 3, title: "カタカナ\n[用語|ようご]", size: 170, id: "Istilah katakana di perawatan lansia" },
  {
    no: 29,
    series: KIHON,
    part: 2,
    stars: 3,
    title: "[身体拘束|しんたいこうそく]の\n[禁止|きんし]",
    size: 160,
    id: "Larangan pengekangan fisik",
  },
  { no: 30, series: KIHON, part: 3, stars: 2, title: "[感染対策|かんせんたいさく]", size: 190, id: "Pencegahan infeksi" },
  { no: 31, series: KIHON, part: 4, stars: 2, title: "[腰痛予防|ようつうよぼう]", size: 190, id: "Mencegah sakit pinggang" },
  {
    no: 32,
    series: KIHON,
    part: 5,
    stars: 2,
    title: "[援助関係|えんじょかんけい]",
    size: 190,
    id: "Hubungan perawat & pengguna layanan",
  },
];

export const CIRCLED = ["", "①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];

export const sampulFor = (no: number): SampulData => {
  const d = SAMPUL.find((s) => s.no === no);
  if (!d) throw new Error(`Tidak ada data sampul untuk video ${no}`);
  return d;
};
