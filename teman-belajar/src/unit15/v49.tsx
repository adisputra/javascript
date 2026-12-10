import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "./engine";
import { makeMetadata } from "./engine";
import { CREAM, GREY, Head, INK, OD, TextPair, makeUnitVideo, useCue, useCueSec } from "./Unit15";

// Video 49 · 障害者総合支援法④ · 障害支援区分 (★★★, kuis A).

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;

/** Scene 3: 区分1–6 staircase (light → deep orange, "重い" arrow) + small grey 介護保険 staircase (7 levels). */
const Stairs: React.FC = () => {
  const cue = useCue();
  const cueSec = useCueSec();
  const frame = useCurrentFrame();
  // steps appear over "kubun satu sampai kubun enam"
  const s0 = cue("kubun");
  const s1 = cue("kubun", cueSec("sampai"));
  const heavy = useSpringAt(cue("Makin") - 6, 14);
  const kh = useSpringAt(cue("Jangan") - 6, 14);
  const kh2 = useSpringAt(cue("total") - 6, 14);
  const L = SAFE.left + 20;
  const stepW = 120;
  const stepH = 56;
  const base = 860;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[区分|くぶん]1〜6", id: "6 tingkat" }} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const at = s0 + ((s1 - s0) * i) / 5;
        const t = interpolate(frame, [at - 6, at + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const h = (i + 1) * stepH;
        return (
          <div key={i} style={{ position: "absolute", left: L + i * (stepW + 6), top: base - h, width: stepW, height: h, opacity: t, translate: `0px ${(1 - t) * 40}px` }}>
            <div style={{ width: "100%", height: "100%", background: mix([255, 192, 140], [194, 65, 12], i / 5), borderRadius: "14px 14px 0 0" }} />
            <div style={{ position: "absolute", top: 4, width: "100%", textAlign: "center", fontSize: 30, fontWeight: 900, color: i > 2 ? "#FFFFFF" : INK, lineHeight: 1.5 }}>
              <Jp text="[区分|くぶん]" kanaColor={i > 2 ? "#FFFFFF" : INK} />
              <div style={{ fontSize: 46, lineHeight: 1 }}>{i + 1}</div>
            </div>
          </div>
        );
      })}
      {/* heavy arrow */}
      <svg style={{ position: "absolute", left: 0, top: 0, opacity: heavy }} width={1080} height={1920}>
        <path d={`M${L + 40} ${base - 120} L${L + 5 * (stepW + 6) + 40} ${base - 6 * stepH - 70}`} stroke={OD} strokeWidth={10} strokeLinecap="round" />
        <path d={`M${L + 5 * (stepW + 6) + 40} ${base - 6 * stepH - 70} l-40 6 l22 30 Z`} fill={OD} />
      </svg>
      <div style={{ position: "absolute", left: L, top: base - 6 * stepH - 40, fontSize: 56, fontWeight: 900, color: OD, ...rise(heavy, 20), lineHeight: 1.5 }}>
        <Jp text="[重|おも]い" kanaColor={INK} />
      </div>
      <div style={{ position: "absolute", left: SAFE.left, top: base + 16, width: SAFE_WIDTH, textAlign: "center", ...rise(heavy, 20) }}>
        <TextPair jp="[数字|すうじ]が[大|おお]きいほど[重|おも]い" id="makin besar angkanya, makin berat" size={44} idSize={30} align="center" />
      </div>
      {/* small grey 介護保険 staircase */}
      <div style={{ position: "absolute", left: SAFE.left, top: base + 150, width: SAFE_WIDTH, display: "flex", alignItems: "flex-end", gap: 18, ...rise(kh, 30), background: CREAM, borderRadius: 26, padding: "12px 18px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 3 }}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} style={{ width: 26, height: 14 + i * 10, background: i < 2 ? "#D8CEC7" : GREY, borderRadius: "5px 5px 0 0" }} />
          ))}
        </div>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: 30, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[介護保険|かいごほけん]：[要支援|ようしえん]1・2＋[要介護|ようかいご]1〜5" kanaColor={INK} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: "#7A6558", lineHeight: 1.3, ...rise(kh2, 10) }}>
            <Jp text="＝7[段階|だんかい] · 7 tingkat (jangan tertukar)" kanaColor={INK} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SPEC49: UnitSpec = {
  num: 49,
  part: 4,
  series: "[障害者総合支援法|しょうがいしゃそうごうしえんほう]④",
  stars: 3,
  dir: "v49",
  musicSec: 200,
  terms: [
    "Shougai shien kubun",
    "shougai shien kubun",
    "shougaisha sougou shien hou",
    "kubun",
    "Kubun",
    "kaigo hoken",
    "youshien",
    "youkaigo",
    "shichouson",
    "nintei chousa",
    "Nintei chousa",
    "ishi ikensho",
    "ichiji hantei",
    "niji hantei",
    "shichouson shinsakai",
    "kunrentou kyuufu",
    "kyoudou seikatsu enjo",
    "guruupu hoomu",
    "kaigo kyuufu",
    "Koudou engo",
    "Juudo houmon kaigo",
    "Shisetsu nyuusho shien",
    "Juudo shougaishatou houkatsu shien",
    "Kimura-san",
  ],
  spelling: [
    [/^([Kk])ubung/, "$1ubun"],
    [/^you-shieng/, "youshien"],
    [/^you-kaigo/, "youkaigo"],
    [/^([Nn])ing-tei/, "$1intei"],
    [/^ikeng-sho/, "ikensho"],
    [/^hang-tei/, "hantei"],
    [/^shing-sakai/, "shinsakai"],
    [/^kung-reng-tou/, "kunrentou"],
    [/^eng-jo/, "enjo"],
    [/^eng-go/, "engo"],
    [/^shougaisha-tou/, "shougaishatou"],
  ],
  keep: [
    "Shougai shien kubun",
    "shougai shien kubun",
    "shougaisha sougou shien hou",
    "kaigo hoken",
    "nintei chousa",
    "Nintei chousa",
    "ishi ikensho",
    "ichiji hantei",
    "niji hantei",
    "shichouson shinsakai",
    "kunrentou kyuufu",
    "kyoudou seikatsu enjo",
    "guruupu hoomu",
    "kaigo kyuufu",
    "Koudou engo",
    "Juudo houmon kaigo",
    "Shisetsu nyuusho shien",
    "Juudo shougaishatou houkatsu shien",
    "delapan puluh item",
    "tiga tahun",
  ],
  cover: {
    jp: "[障害支援区分|しょうがいしえんくぶん]6は、\n[軽|かる]い？[重|おも]い？",
    id: "[区分|くぶん]6: paling ringan atau paling berat?",
    icons: ["stairs", "question"],
  },
  hookCue: "Shougai",
  title: { cue: "Ini", jp: "[障害支援区分|しょうがいしえんくぶん]", id: "Tingkat kebutuhan dukungan", icons: ["stairs", "clipboard", "computer"], beats: ["tentang"] },
  scenes: [
    { id: "stairs", cue: "Tingkatnya", spec: { kind: "custom", C: Stairs } },
    {
      id: "flow",
      cue: "Alurnya",
      spec: {
        kind: "flow",
        head: { jp: "[流|なが]れ", id: "alur" },
        steps: [
          { cue: "permohonan", icon: "envelope", jp: "[申請|しんせい]：[市町村|しちょうそん]へ", id: "permohonan ke [市町村|しちょうそん]" },
          { cue: "nintei", icon: "clipboard", jp: "[認定調査|にんていちょうさ] 80[項目|こうもく]", id: "survei 80 item" },
          { cue: "Hasilnya", icon: "computer", jp: "[一次判定|いちじはんてい]：コンピュータ＋[医師意見書|いしいけんしょ]", id: "penilaian 1: komputer + surat pendapat dokter", size: 36 },
          { cue: "Kemudian", icon: "meeting", jp: "[二次判定|にじはんてい]：[市町村審査会|しちょうそんしんさかい]", id: "penilaian kedua oleh dewan pemeriksa", size: 40 },
          { cue: "Kubun", icon: "stairs", jp: "[区分|くぶん]の[認定|にんてい]", id: "penetapan [区分|くぶん]" },
        ],
      },
    },
    {
      id: "valid",
      cue: "Masa",
      spec: {
        kind: "list",
        head: { jp: "[有効期間|ゆうこうきかん]", id: "masa berlaku" },
        top: 470,
        items: [{ icon: "calendar", jp: "[原則|げんそく]3[年|ねん]", id: "pada prinsipnya 3 tahun", size: 80 }],
      },
    },
    {
      id: "kunren",
      cue: "Catatan",
      enter: "slide",
      spec: {
        kind: "list",
        head: { jp: "[訓練等給付|くんれんとうきゅうふ]", id: "layanan pelatihan" },
        items: [
          { cue: "umumnya", icon: "briefcase", jp: "[原則|げんそく][区分|くぶん]は[不要|ふよう]", id: "umumnya tidak perlu [区分|くぶん]" },
          {
            cue: "Pengecualiannya",
            icon: "groupHome",
            tag: "[例外|れいがい]",
            jp: "[共同生活援助|きょうどうせいかつえんじょ]\n（グループホーム）",
            id: "pengecualian",
            size: 48,
            detail: [{ cue: "memerlukan", jp: "[身体介護|しんたいかいご]を[伴|ともな]う[場合|ばあい]", id: "bila memerlukan perawatan fisik" }],
          },
        ],
      },
    },
    {
      id: "cond",
      cue: "Sebaliknya",
      spec: {
        kind: "list",
        head: { jp: "[介護給付|かいごきゅうふ]の[区分|くぶん]の[条件|じょうけん]", id: "syarat [区分|くぶん] minimal", size: 66 },
        gap: 22,
        items: [
          { cue: "Koudou", icon: "alert", jp: "[行動援護|こうどうえんご]：[区分|くぶん]3[以上|いじょう]", size: 46 },
          { cue: "Juudo", icon: "house24", jp: "[重度訪問介護|じゅうどほうもんかいご]：[区分|くぶん]4[以上|いじょう]", size: 44 },
          { cue: "Shisetsu", icon: "moon", jp: "[施設入所支援|しせつにゅうしょしえん]：[区分|くぶん]4[以上|いじょう]", size: 44, boxed: "50[歳以上|さいいじょう]は[区分|くぶん]3[以上|いじょう]", id: "usia 50 tahun ke atas: cukup [区分|くぶん]3" },
          { cue: "shougaishatou", icon: "shield", jp: "[重度障害者等包括支援|じゅうどしょうがいしゃとうほうかつしえん]：[区分|くぶん]6", size: 38 },
        ],
      },
    },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Shougai", jp: "[区分|くぶん]1〜6、6が[最|もっと]も[重|おも]い", id: "6 tingkat, [区分|くぶん]6 paling berat", size: 44 },
      { cue: "Nintei", jp: "[認定調査|にんていちょうさ]80[項目|こうもく]\n[二次判定|にじはんてい]＝[市町村審査会|しちょうそんしんさかい]", id: "survei 80 item · penilaian kedua", size: 42 },
      { cue: "Masa", jp: "[有効期間|ゆうこうきかん][原則|げんそく]3[年|ねん]", id: "berlaku pada prinsipnya 3 tahun", size: 44 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    who: "[木村|きむら]さん",
    card: { jp: "55[歳|さい]・[区分|くぶん]3" },
    lines: ["[木村|きむら]さん、55[歳|さい]、[区分|くぶん]3。", "[区分|くぶん]の[条件|じょうけん]だけで[見|み]ると、"],
    ask: "まだ[使|つか]えないサービスは？",
    idLines: ["[木村|きむら]さん, 55 tahun, [区分|くぶん]3.", "Dilihat dari syarat [区分|くぶん] saja, layanan mana yang belum bisa dia pakai?"],
    askCue: "Dilihat",
    A: { jp: "[重度訪問介護|じゅうどほうもんかいご]", id: "perawatan kunjungan untuk disabilitas berat" },
    B: { jp: "[施設入所支援|しせつにゅうしょしえん]", id: "dukungan tinggal di fasilitas" },
    bEnd: "shien",
  },
  ctaCue: "Simpan",
};

export const Video49 = makeUnitVideo(SPEC49);
export const calculateVideo49Metadata = makeMetadata(SPEC49);
