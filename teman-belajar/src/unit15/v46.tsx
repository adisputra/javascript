import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { rise, useSpringAt, popIn } from "../components/materi/motion";
import { FONT } from "../theme";
import { Icon15 } from "./Icons15";
import type { UnitSpec } from "./engine";
import { CREAM, GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "./Unit15";
import { makeMetadata } from "./engine";

// Video 46 · 障害者総合支援法① · 目的と対象 (★★★, kuis B).

/** Scene 7: age line with the 18 marker; 障害児 branches (通所・入所 → 児童福祉法, 訪問系 → 障害者総合支援法). */
const AgeLine: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const line = interpolate(frame, [cue() - 10, cue() + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const adult = useSpringAt(cue("shougaisha") - 6, 14);
  const child = useSpringAt(cue("shougaiji") - 6, 14);
  const b1 = useSpringAt(cue("tsuusho") - 6, 14);
  const b1law = useSpringAt(cue("jidou") - 6, 14);
  const b2 = useSpringAt(cue("kunjungan") - 6, 14);
  const b2law = useSpringAt(cue(["kunjungan", "hukum"]) - 6, 14);
  const L = SAFE.left;
  const W = SAFE_WIDTH;
  const y = 330;
  const mid = L + W * 0.5;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "18[歳|さい]で[分|わ]ける", id: "Dibedakan pada usia 18 tahun" }} />
      {/* age bar */}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <rect x={L} y={y + 100} width={W * line} height={18} rx={9} fill={GREY} />
        <rect x={mid} y={y + 100} width={Math.max(0, W * line - W * 0.5)} height={18} fill={O} />
        <rect x={mid - 4} y={y + 76} width={8} height={66} rx={4} fill={OD} opacity={line} />
      </svg>
      <div style={{ position: "absolute", left: mid - 60, top: y + 150, width: 120, textAlign: "center", fontSize: 58, fontWeight: 900, color: OD, opacity: line }}>18</div>
      {/* child side */}
      <div style={{ position: "absolute", left: L, top: y + 160, width: W * 0.5 - 70, textAlign: "center", ...popIn(child, 0.6) }}>
        <Icon15 kind="child" size={150} />
        <TextPair jp="[障害児|しょうがいじ]" id="di bawah 18 tahun" size={66} align="center" />
        <div style={{ fontSize: 30, fontWeight: 900, color: INK }}>
          <Jp text="18[歳未満|さいみまん]" kanaColor={INK} />
        </div>
      </div>
      {/* adult side */}
      <div style={{ position: "absolute", left: mid + 70, top: y + 160, width: W * 0.5 - 70, textAlign: "center", ...popIn(adult, 0.6) }}>
        <Icon15 kind="adult" size={150} />
        <TextPair jp="[障害者|しょうがいしゃ]" id="18 tahun ke atas" size={66} align="center" color={O} />
        <div style={{ fontSize: 30, fontWeight: 900, color: INK }}>
          <Jp text="18[歳以上|さいいじょう]" kanaColor={INK} />
        </div>
      </div>
      {/* branches for children */}
      <div style={{ position: "absolute", left: L, top: y + 620, width: W, display: "flex", flexDirection: "column", gap: 30 }}>
        <Branch t={b1} law={b1law} jp="[通所|つうしょ]・[入所|にゅうしょ]" id="pulang-pergi · tinggal di fasilitas" lawJp="[児童福祉法|じどうふくしほう]" icon="building" />
        <Branch t={b2} law={b2law} jp="[訪問系|ほうもんけい]" id="kunjungan ke rumah" lawJp="[障害者総合支援法|しょうがいしゃそうごうしえんほう]" icon="house" />
      </div>
    </AbsoluteFill>
  );
};
const Branch: React.FC<{ t: number; law: number; jp: string; id: string; lawJp: string; icon: "building" | "house" }> = ({ t, law, jp, id, lawJp, icon }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, ...rise(t, 0, -40) }}>
    <Card accent={O} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 18px 12px", width: 430, boxSizing: "border-box" }}>
      <Icon15 kind={icon} size={80} />
      <TextPair jp={jp} id={id} size={42} idSize={26} />
    </Card>
    <svg width={50} height={40} style={{ opacity: law }}>
      <path d="M2 20 L36 20 M26 8 L42 20 L26 32" stroke={OD} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div style={{ ...popIn(law, 0.7), background: CREAM, border: `5px solid ${OD}`, borderRadius: 26, padding: "6px 14px 10px", fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.55, whiteSpace: "nowrap" }}>
      <Jp text={lawJp} kanaColor={INK} />
    </div>
  </div>
);

export const SPEC46: UnitSpec = {
  num: 46,
  part: 1,
  series: "[障害者総合支援法|しょうがいしゃそうごうしえんほう]①",
  stars: 3,
  dir: "v46",
  musicSec: 200,
  terms: [
    "nambyou",
    "shougaisha sougou shienhou",
    "Shougaisha sougou shienhou",
    "Kihon rinen",
    "kyousei shakai",
    "shakaiteki shouheki",
    "shintai",
    "chiteki",
    "seishin",
    "hattatsu shougai",
    "shougaisha",
    "shougaiji",
    "tsuusho",
    "nyuusho",
    "jidou fukushihou",
    "Jidou fukushihou",
    "ounou futan",
    "Tanaka-san",
  ],
  spelling: [
    [/^([Ss])hieng-hou/, "$1hienhou"],
    [/^([Kk])ihong/, "$1ihon"],
    [/^rineng/, "rinen"],
    [/^seishing/, "seishin"],
    [/^shakai-teki/, "shakaiteki"],
    [/^fukushi-hou/, "fukushihou"],
    [/^futang/, "futan"],
  ],
  keep: ["shougaisha sougou shienhou", "Shougaisha sougou shienhou", "Kihon rinen", "kyousei shakai", "shakaiteki shouheki", "hattatsu shougai", "jidou fukushihou", "Jidou fukushihou", "ounou futan", "hak asasi", "delapan belas tahun"],
  cover: {
    jp: "[難病|なんびょう]の[人|ひと]も\n[障害福祉|しょうがいふくし]サービスを\n[使|つか]える？",
    id: "Penderita penyakit sulit juga bisa memakai layanan disabilitas?",
    icons: ["pill", "question"],
  },
  hookCue: "Penderita",
  title: { cue: "Ini", jp: "[目的|もくてき]と[対象|たいしょう]", id: "Tujuan & sasaran", icons: ["dignity", "people", "pill"], beats: ["tentang"] },
  scenes: [
    {
      id: "name",
      cue: "Nama",
      spec: {
        kind: "list",
        head: { jp: "[正式名称|せいしきめいしょう]", id: "nama lengkap" },
        top: 440,
        items: [
          {
            icon: "doc",
            jp: "[障害者|しょうがいしゃ]の[日常生活|にちじょうせいかつ]\n[及|およ]び[社会生活|しゃかいせいかつ]を\n[総合的|そうごうてき]に[支援|しえん]するための\n[法律|ほうりつ]",
            id: "UU untuk mendukung kehidupan sehari-hari & sosial penyandang disabilitas secara menyeluruh",
            size: 56,
          },
        ],
      },
    },
    {
      id: "purpose",
      cue: "Tujuannya",
      spec: {
        kind: "list",
        head: { jp: "[目的|もくてき]", id: "tujuan" },
        items: [
          { cue: "dewasa", icon: "family", jp: "[障害者|しょうがいしゃ]・[障害児|しょうがいじ]", id: "dewasa & anak" },
          { cue: "bermartabat", icon: "dignity", jp: "[個人|こじん]としての[尊厳|そんげん]", id: "martabat sebagai individu" },
          { cue: "masyarakat", icon: "people", jp: "[障害|しょうがい]の[有無|うむ]にかかわらず\n[安心|あんしん]して[暮|く]らせる[社会|しゃかい]", id: "masyarakat yang aman bagi semua", size: 48 },
        ],
      },
    },
    {
      id: "principle",
      cue: "Kihon",
      spec: {
        kind: "list",
        head: { jp: "[基本理念|きほんりねん]", id: "prinsip dasar" },
        gap: 20,
        items: [
          { cue: "Pertama", num: 1, jp: "[共生社会|きょうせいしゃかい]", id: "hidup bersama" },
          { cue: "Kedua", num: 2, jp: "どこで[誰|だれ]と[生活|せいかつ]するか[選|えら]べる", id: "bebas memilih di mana & dengan siapa tinggal", size: 46 },
          {
            cue: "Ketiga",
            num: 3,
            jp: "[社会的障壁|しゃかいてきしょうへき]の[除去|じょきょ]",
            id: "menghapus hambatan sosial",
            strike: {
              cue: "menyulitkan",
              icons: [
                { icon: "box", jp: "[事物|じぶつ]", id: "benda", cue: "benda" },
                { icon: "doc", jp: "[制度|せいど]", id: "aturan", cue: "aturan" },
                { icon: "calendar", jp: "[慣行|かんこう]", id: "kebiasaan", cue: "kebiasaan" },
                { icon: "thought", jp: "[観念|かんねん]", id: "cara pandang", cue: "pandang" },
              ],
            },
          },
        ],
      },
    },
    {
      id: "target",
      cue: "Siapa",
      spec: {
        kind: "iconRow",
        head: { jp: "[対象|たいしょう]", id: "sasaran" },
        items: [
          { cue: "shintai", icon: "body", jp: "[身体|しんたい]", id: "fisik" },
          { cue: "chiteki", icon: "bulb", jp: "[知的|ちてき]", id: "intelektual" },
          { cue: "seishin", icon: "heart", jp: "[精神|せいしん]", id: "mental" },
          { cue: "Penderita", icon: "pill", jp: "[難病等|なんびょうとう]", id: "penyakit sulit tertentu", plus: true },
        ],
        foot: { cue: "hattatsu", icon: "heart", jp: "[精神|せいしん]：[発達障害|はったつしょうがい]を[含|ふく]む", id: "mental: termasuk gangguan perkembangan", size: 48 },
      },
    },
    { id: "age", cue: "Usia", spec: { kind: "custom", C: AgeLine }, enter: "slide" },
    {
      id: "cost",
      cue: "Biaya",
      spec: {
        kind: "list",
        head: { jp: "[利用者負担|りようしゃふたん]＝[応能負担|おうのうふたん]", id: "biaya pengguna", size: 64 },
        items: [
          { cue: "disesuaikan", icon: "coin", jp: "[所得|しょとく]に[応|おう]じて", id: "sesuai penghasilan", size: 62 },
          { cue: "batas", icon: "wallet", jp: "[月|つき]の[上限|じょうげん]あり", id: "ada batas per bulan", size: 62 },
        ],
      },
    },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Sasaran", jp: "[対象|たいしょう]＝[身体|しんたい]・[知的|ちてき]・[精神|せいしん]＋[難病|なんびょう]", id: "fisik, intelektual, mental + penyakit sulit", size: 42 },
      { cue: "Delapan", jp: "18[歳以上|さいいじょう]＝[障害者|しょうがいしゃ]\n[未満|みまん]＝[障害児|しょうがいじ]", id: "18 th ke atas = dewasa · di bawahnya = anak", size: 42 },
      { cue: "Biaya", jp: "[応能負担|おうのうふたん]", id: "biaya sesuai penghasilan", size: 46 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "child",
    lines: ["[田中|たなか]さん（10[歳|さい]・[知的障害|ちてきしょうがい]）", "[通所|つうしょ]サービスを[使|つか]いたい。"],
    ask: "どの[法律|ほうりつ]？",
    idLines: ["[田中|たなか]さん (10 th, disabilitas intelektual) ingin memakai layanan pulang-pergi.", "Hukum mana yang mengaturnya?"],
    askCue: "Hukum",
    A: { jp: "[障害者総合支援法|しょうがいしゃそうごうしえんほう]" },
    B: { jp: "[児童福祉法|じどうふくしほう]" },
    bEnd: "fukushihou",
    who: "[田中|たなか]さん",
  },
  ctaCue: "Simpan",
};

export const Video46 = makeUnitVideo(SPEC46);
export const calculateVideo46Metadata = makeMetadata(SPEC46);
