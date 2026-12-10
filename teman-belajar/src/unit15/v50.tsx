import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "./engine";
import { makeMetadata } from "./engine";
import { CREAM, Head, INK, O, OD, TextPair, makeUnitVideo, useCue, useCueSec } from "./Unit15";

// Video 50 · 障害者総合支援法⑤ · 利用の流れ・費用 (★★★, kuis B).

/** Wallet with a deep-orange limit line; coins stack up to the line (none for 0円). */
const WalletSvg: React.FC<{ fill: number; size?: number }> = ({ fill, size = 150 }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 100 80" style={{ overflow: "visible" }}>
    <rect x={4} y={8} width={92} height={68} rx={12} fill="#FFFFFF" stroke={O} strokeWidth={6} />
    <rect x={66} y={30} width={30} height={22} rx={6} fill={O} />
    {Array.from({ length: Math.round(fill * 4) }).map((_, i) => (
      <ellipse key={i} cx={34} cy={66 - i * 9} rx={20} ry={6} fill="#F4A261" stroke={OD} strokeWidth={2.5} />
    ))}
    <line x1={8} y1={28} x2={62} y2={28} stroke={OD} strokeWidth={4} strokeDasharray="6 4" />
  </svg>
);

const WALLETS: { cue: string[]; jp: string; amount: string; fill: number }[] = [
  { cue: ["Seikatsu"], jp: "[生活保護|せいかつほご]", amount: "0[円|えん]", fill: 0 },
  { cue: ["tei-shotoku"], jp: "[低所得|ていしょとく]", amount: "0[円|えん]", fill: 0 },
  { cue: ["Ippan"], jp: "[一般|いっぱん]1", amount: "9,300[円|えん]", fill: 0.5 },
  { cue: ["Ippan", "sembilan", "Ippan"], jp: "[一般|いっぱん]2", amount: "37,200[円|えん]", fill: 1 },
];

const Wallets: React.FC = () => {
  const cue = useCue();
  const head = useSpringAt(cue() - 6, 14);
  const foot = useSpringAt(cue("Kalau") - 6, 14);
  const colW = (SAFE_WIDTH - 28) / 2;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={rise(Math.max(0.3, head), 20)}>
        <Head head={{ jp: "[負担上限月額|ふたんじょうげんげつがく]", id: "batas bayar per bulan" }} />
      </div>
      <div style={{ position: "absolute", left: SAFE.left, top: 400, width: SAFE_WIDTH, display: "flex", flexWrap: "wrap", gap: 28 }}>
        {WALLETS.map((w, i) => (
          <WalletCard key={i} w={w} at={cue(w.cue)} width={colW} />
        ))}
      </div>
      <div style={{ position: "absolute", left: SAFE.left, top: 1150, width: SAFE_WIDTH, textAlign: "center", ...rise(foot, 30) }}>
        <Card accent={OD} style={{ display: "inline-block", padding: "6px 26px 10px" }}>
          <TextPair jp="1[割|わり]のほうが[少|すく]なければ1[割|わり]" id="bila 10% lebih kecil → cukup bayar 10%" size={44} idSize={28} align="center" />
        </Card>
      </div>
    </AbsoluteFill>
  );
};
const WalletCard: React.FC<{ w: (typeof WALLETS)[number]; at: number; width: number }> = ({ w, at, width }) => {
  const t = useSpringAt(at - 6, 12);
  return (
    <Card accent={O} style={{ ...popIn(t, 0.6), width, boxSizing: "border-box", padding: "12px 14px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <WalletSvg fill={w.fill} />
      <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.55 }}>
        <Jp text={w.jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 56, fontWeight: 900, color: O, lineHeight: 1.45 }}>
        <Jp text={w.amount} kanaColor={INK} />
      </div>
    </Card>
  );
};

/** Scene 10: one household, one month — three wallets, total over the line → the extra comes back. */
const Refund: React.FC = () => {
  const cue = useCue();
  const cueSec = useCueSec();
  const house = useSpringAt(cue("setai") - 6, 14);
  const over = useSpringAt(cue("melewati") - 4, 14);
  const back = useSpringAt(cue("kelebihannya") - 4, 14);
  const name = useSpringAt(cue("kougaku", cueSec("lewat")) - 6, 14);
  const L = SAFE.left;
  const W = SAFE_WIDTH;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", left: L, top: 200, width: W, textAlign: "center", ...rise(Math.max(0.35, name), 20) }}>
        <div style={{ fontSize: 50, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text="[高額障害福祉|こうがくしょうがいふくし]サービス[等給付費|とうきゅうふひ]" kanaColor={INK} />
        </div>
        <div style={{ fontSize: 34, fontWeight: 900, color: INK }}>pengembalian biaya tinggi</div>
      </div>
      {/* household */}
      <div style={{ position: "absolute", left: L + 60, top: 400, width: W - 120, ...popIn(house, 0.8) }}>
        <svg width={W - 120} height={460} viewBox="0 0 756 460">
          <path d="M378 10 L740 170 L700 170 L700 450 L56 450 L56 170 L16 170 Z" fill={CREAM} stroke={O} strokeWidth={10} strokeLinejoin="round" />
        </svg>
        <div style={{ position: "absolute", left: 0, top: 180, width: W - 120, display: "flex", justifyContent: "center", gap: 24 }}>
          {[0.5, 0.75, 1].map((f, i) => (
            <WalletSvg key={i} fill={f + over * 0.5} size={170} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, top: 400, width: W - 120, textAlign: "center", fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
          <Jp text="[同|おな]じ[世帯|せたい]・[同|おな]じ[月|つき]" kanaColor={INK} />
        </div>
      </div>
      <div style={{ position: "absolute", left: L, top: 880, width: W, textAlign: "center", fontSize: 30, fontWeight: 900, color: OD, opacity: house }}>satu rumah tangga, satu bulan</div>
      {/* refund */}
      <div style={{ position: "absolute", left: L, top: 960, width: W, textAlign: "center", ...rise(back, 30) }}>
        <Card accent={OD} style={{ display: "inline-flex", alignItems: "center", gap: 16, padding: "8px 28px 12px" }}>
          <svg width={90} height={90} viewBox="0 0 100 100">
            <circle cx={36} cy={56} r={24} fill={O} />
            <path d="M70 80 Q94 56 74 28 Q60 10 40 16" stroke={OD} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d="M48 6 L36 16 L50 24" stroke={OD} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <TextPair jp="[超|こ]えた[分|ぶん]が[戻|もど]る" id="kelebihan dikembalikan" size={52} idSize={30} />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

export const SPEC50: UnitSpec = {
  num: 50,
  part: 5,
  series: "[障害者総合支援法|しょうがいしゃそうごうしえんほう]⑤",
  stars: 3,
  dir: "v50",
  musicSec: 200,
  terms: [
    "kaigo hoken",
    "Kaigo hoken",
    "shougaisha sougou shien-hou",
    "shikyuu shinsei",
    "shichouson",
    "nintei chousa",
    "ichiji hantei",
    "niji hantei",
    "shougai shien kubun",
    "kubun",
    "saabisu-tou riyou keikakuan",
    "tokutei soudan shien jigyousha",
    "serufu puran",
    "shikyuu kettei",
    "juukyuushashou",
    "todoufuken chiji",
    "shougaisha kaigo kyuufuhi-tou fufuku shinsakai",
    "ounou futan",
    "Seikatsu hogo",
    "tei-shotoku",
    "Ippan ichi",
    "Ippan ni",
    "ippan ni",
    "setai",
    "kougaku shougai fukushi saabisu-tou kyuufuhi",
    "ou'eki futan",
    "Satou-san",
  ],
  spelling: [
    [/^([Ss])hieng-hou/, "$1hien-hou"],
    [/^shing-sei/, "shinsei"],
    [/^([Nn])ing-tei/, "$1intei"],
    [/^hang-tei/, "hantei"],
    [/^([Kk])ubung/, "$1ubun"],
    [/^keikaku-ang/, "keikakuan"],
    [/^soudang/, "soudan"],
    [/^purang/, "puran"],
    [/^todoufukeng/, "todoufuken"],
    [/^futang/, "futan"],
    [/^ou-eki/, "ou'eki"],
    [/^([Ii])ppang/, "$1ppan"],
    [/^shing-sakai/, "shinsakai"],
  ],
  keep: [
    "kaigo hoken",
    "Kaigo hoken",
    "shougaisha sougou shien-hou",
    "shikyuu shinsei",
    "nintei chousa",
    "ichiji hantei",
    "niji hantei",
    "shougai shien kubun",
    "saabisu-tou riyou keikakuan",
    "tokutei soudan shien jigyousha",
    "serufu puran",
    "shikyuu kettei",
    "todoufuken chiji",
    "ounou futan",
    "Seikatsu hogo",
    "Ippan ichi",
    "Ippan ni",
    "ippan ni",
    "ou'eki futan",
    "sepuluh persen",
    "nol yen",
  ],
  cover: {
    jp: "[障害福祉|しょうがいふくし]サービスの\n[自己負担|じこふたん]は\nいつも1[割|わり]？",
    id: "Biaya layanan disabilitas selalu 10%?",
    icons: ["wallet", "question"],
  },
  hookCue: "Pakai",
  title: { cue: "Ini", jp: "[利用|りよう]の[流|なが]れ・[費用|ひよう]", id: "Alur pemakaian & biaya", icons: ["plan", "card", "coin"], beats: ["tentang"] },
  scenes: [
    {
      id: "flow",
      cue: "Langkah",
      spec: {
        kind: "flow",
        head: { jp: "[介護給付|かいごきゅうふ]の[流|なが]れ", id: "alur pemakaian" },
        steps: [
          { cue: "shikyuu", icon: "envelope", jp: "[支給申請|しきゅうしんせい]", id: "permohonan → [市町村|しちょうそん]" },
          { cue: "nintei", icon: "magnifier", jp: "[認定調査|にんていちょうさ]", id: "survei kondisi" },
          { cue: "ichiji", icon: "computer", jp: "[一次判定|いちじはんてい]・[二次判定|にじはんてい]", id: "penilaian 1 & 2" },
          { cue: "kubun", icon: "stairs", jp: "[障害支援区分|しょうがいしえんくぶん]", id: "[区分|くぶん]1〜6" },
          {
            cue: "saabisu-tou",
            icon: "plan",
            jp: "サービス[等利用計画案|とうりようけいかくあん]",
            id: "draf rencana layanan",
            size: 34,
            detail: [
              { jp: "[指定特定相談支援|していとくていそうだんしえん]\n[事業者|じぎょうしゃ]が[作成|さくせい]", id: "dibuat penyedia konsultasi" },
              { jp: "セルフプラン", id: "atau dibuat sendiri oleh pengguna / keluarga" },
            ],
          },
          { cue: ["membuat", "shikyuu"], icon: "doc", jp: "[支給決定|しきゅうけってい]", id: "keputusan pemberian" },
          { cue: "juukyuushashou", icon: "card", jp: "[受給者証|じゅきゅうしゃしょう]", id: "kartu penerima layanan" },
          { cue: "Dengan", icon: "check", jp: "サービス[利用|りよう]", id: "layanan mulai dipakai" },
        ],
        branch: {
          from: 5,
          cue: "keberatan",
          label: "[不服|ふふく]があるとき",
          icon: "gavel",
          jp: "[都道府県知事|とどうふけんちじ]に\n[審査請求|しんさせいきゅう]",
          id: "ajukan ke gubernur prefektur",
          sub: { cue: "Prefektur", jp: "[障害者介護給付費等|しょうがいしゃかいごきゅうふひとう]\n[不服審査会|ふふくしんさかい]", id: "boleh dibentuk prefektur" },
        },
      },
    },
    {
      id: "futan",
      cue: "Biayanya",
      spec: {
        kind: "list",
        head: { jp: "[応能負担|おうのうふたん]", id: "biaya sesuai penghasilan" },
        gap: 30,
        items: [
          { cue: "sesuai", icon: "coin", jp: "[所得|しょとく]に[応|おう]じて", id: "sesuai penghasilan", size: 60 },
          { cue: "batas", icon: "wallet", jp: "[負担上限月額|ふたんじょうげんげつがく]", id: "batas bayar per bulan", size: 60 },
        ],
      },
    },
    { id: "wallets", cue: "Seikatsu", spec: { kind: "custom", C: Wallets } },
    { id: "refund", cue: "Bila", spec: { kind: "custom", C: Refund }, enter: "slide" },
    {
      id: "compare",
      cue: "Kaigo",
      spec: {
        kind: "split",
        head: { jp: "[比|くら]べよう", id: "bandingkan" },
        vs: "VS",
        cols: [
          { icon: "coin", jp: "[障害者総合支援法|しょうがいしゃそうごうしえんほう]", size: 34, lines: [{ jp: "[応能負担|おうのうふたん]", id: "sesuai penghasilan", size: 44 }] },
          {
            cue: "ou'eki",
            icon: "card",
            jp: "[介護保険|かいごほけん]",
            size: 44,
            dim: true,
            lines: [
              { jp: "[応益負担|おうえきふたん]", id: "sesuai pemakaian", size: 44 },
              { cue: "dasarnya", jp: "[基本|きほん]1[割|わり]", id: "dasarnya 10%", size: 44 },
            ],
          },
        ],
      },
    },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Alur", jp: "[支給申請|しきゅうしんせい]→[区分|くぶん]→[計画案|けいかくあん]\n→[支給決定|しきゅうけってい]→[受給者証|じゅきゅうしゃしょう]", id: "alur pemakaian", size: 40 },
      { cue: "Keberatan", jp: "[不服|ふふく]＝[都道府県知事|とどうふけんちじ]", id: "keberatan ke gubernur prefektur", size: 44 },
      { cue: "Biaya", jp: "[費用|ひよう]＝[応能負担|おうのうふたん]", id: "biaya sesuai penghasilan", size: 44 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    who: "[佐藤|さとう]さん",
    card: { jp: "[一般|いっぱん]2" },
    lines: ["[佐藤|さとう]さんは[一般|いっぱん]2。", "[今月|こんげつ]のサービス[費用|ひよう]は", "[合計|ごうけい]12[万円|まんえん]。"],
    ask: "[払|はら]うのはいくら？",
    idLines: ["[佐藤|さとう]さん termasuk [一般|いっぱん]2. Total biaya layanan bulan ini 120.000 yen.", "Berapa yang dia bayar?"],
    askCue: "Berapa",
    A: { jp: "37,200[円|えん]" },
    B: { jp: "12,000[円|えん]" },
    bEnd: "yen",
  },
  ctaCue: "Simpan",
};

export const Video50 = makeUnitVideo(SPEC50);
export const calculateVideo50Metadata = makeMetadata(SPEC50);
