import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import { Icon15 } from "./Icons15";
import type { UnitSpec } from "./engine";
import { makeMetadata } from "./engine";
import { CREAM, Head, O, OD, TextPair, makeUnitVideo, useCue } from "./Unit15";

// Video 48 · 障害者総合支援法③ · 地域生活支援事業 (★★★, kuis B).

/** Scene 3: two pillars under one roof (障害者総合支援法). */
const Pillars: React.FC = () => {
  const cue = useCue();
  const roof = useSpringAt(cue() - 6, 14);
  const p1 = useSpringAt(cue("Pertama") - 6, 14);
  const p2 = useSpringAt(cue("Kedua") - 6, 14);
  const p2b = useSpringAt(cue("shichouson") - 6, 14);
  const cost = useSpringAt(cue("Biaya") - 6, 14);
  const L = SAFE.left;
  const W = SAFE_WIDTH;
  const colW = (W - 40) / 2;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "2つの[柱|はしら]", id: "dua pilar" }} />
      {/* roof */}
      <div style={{ position: "absolute", left: L, top: 390, width: W, ...popIn(Math.max(0.3, roof), 0.9) }}>
        <svg width={W} height={130} style={{ display: "block" }}>
          <path d={`M10 124 L${W / 2} 6 L${W - 10} 124 Z`} fill={O} strokeLinejoin="round" />
        </svg>
        <div style={{ position: "absolute", left: 0, top: 54, width: W, textAlign: "center", fontSize: 40, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.5 }}>
          <Jp text="[障害者総合支援法|しょうがいしゃそうごうしえんほう]" kanaColor="#FFFFFF" />
        </div>
      </div>
      <div style={{ position: "absolute", left: L, top: 530, width: W, display: "flex", gap: 40 }}>
        <Card accent={O} style={{ ...rise(p1, 60), width: colW, boxSizing: "border-box", padding: "14px 14px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <Icon15 kind="japan" size={170} />
          <TextPair jp="[自立支援給付|じりつしえんきゅうふ]" size={52} align="center" color={O} />
          <div style={{ background: CREAM, borderRadius: 20, padding: "4px 10px 8px", alignSelf: "stretch" }}>
            <TextPair jp="[国|くに]が[決|き]めた[基準|きじゅん]" id="standar ditetapkan negara" size={38} idSize={28} align="center" />
          </div>
        </Card>
        <Card accent={O} style={{ ...rise(p2, 60), width: colW, boxSizing: "border-box", padding: "14px 14px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
            <Icon15 kind="japanMix" size={170} />
            <div style={{ display: "flex", flexDirection: "column", gap: 4, ...popIn(p2b, 0.5) }}>
              <Icon15 kind="cityHall" size={76} />
              <Icon15 kind="pref" size={76} />
            </div>
          </div>
          <TextPair jp="[地域生活支援事業|ちいきせいかつしえんじぎょう]" size={46} align="center" color={O} />
          <div style={{ ...rise(p2b, 16), background: CREAM, borderRadius: 20, padding: "4px 8px 8px", alignSelf: "stretch" }}>
            <TextPair jp={"[市町村|しちょうそん]・[都道府県|とどうふけん]が\n[地域|ちいき]の[実情|じつじょう]に\n[合|あ]わせて[実施|じっし]"} id="dijalankan sesuai kondisi daerah" size={34} idSize={26} align="center" />
          </div>
        </Card>
      </div>
      <div style={{ position: "absolute", left: L, top: 1180, width: W, textAlign: "center", ...rise(cost, 30) }}>
        <Card accent={OD} style={{ display: "inline-flex", alignItems: "center", gap: 16, padding: "6px 26px 10px" }}>
          <Icon15 kind="coin" size={72} />
          <TextPair jp="[利用者負担|りようしゃふたん]は[実施主体|じっししゅたい]が[決|き]める" id="biaya pengguna ditentukan pelaksana" size={40} idSize={26} />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

const HISSU = "[必須|ひっす]";

export const SPEC48: UnitSpec = {
  num: 48,
  part: 3,
  series: "[障害者総合支援法|しょうがいしゃそうごうしえんほう]③",
  stars: 3,
  dir: "v48",
  musicSec: 200,
  terms: [
    "shougaisha sougou shien hou",
    "chiiki seikatsu shien jigyou",
    "Chiiki seikatsu shien jigyou",
    "jiritsu shien kyuufu",
    "shichouson",
    "todoufuken",
    "Todoufuken",
    "Soudan shien",
    "Seinen kouken seido riyou shien",
    "Ishi sotsuu shien",
    "shuwa tsuuyaku",
    "youyaku hikki",
    "Nichijou seikatsu yougu kyuufu",
    "Idou shien",
    "chiiki katsudou shien sentaa",
    "doukou engo",
    "koudou engo",
    "Doukou engo",
    "Yamada-san",
  ],
  spelling: [
    [/^([Ss])oudang/, "$1oudan"],
    [/^([Tt])odoufukeng/, "$1odoufuken"],
    [/^([Ss])eineng/, "$1einen"],
    [/^koukeng/, "kouken"],
    [/^eng-go/, "engo"],
    [/^seng-taa/, "sentaa"],
  ],
  keep: [
    "shougaisha sougou shien hou",
    "chiiki seikatsu shien jigyou",
    "Chiiki seikatsu shien jigyou",
    "jiritsu shien kyuufu",
    "Soudan shien",
    "Seinen kouken seido riyou shien",
    "Ishi sotsuu shien",
    "shuwa tsuuyaku",
    "youyaku hikki",
    "Nichijou seikatsu yougu kyuufu",
    "Idou shien",
    "chiiki katsudou shien sentaa",
    "doukou engo",
    "koudou engo",
    "Doukou engo",
    "bahasa isyarat",
    "lintas wilayah",
  ],
  cover: {
    jp: "[手話通訳|しゅわつうやく]を[派遣|はけん]するのは、\nどの[事業|じぎょう]？",
    id: "Penerjemah bahasa isyarat: program apa, siapa pelaksananya?",
    icons: ["handSign", "question"],
    size: 64,
  },
  hookCue: "Penerjemah",
  title: { cue: "Ini", jp: "[地域生活支援事業|ちいきせいかつしえんじぎょう]", id: "Program dukungan hidup di daerah", icons: ["japanMix", "cityHall", "pref"], size: 80, beats: ["tentang"] },
  scenes: [
    { id: "pillars", cue: "Undang-undang", spec: { kind: "custom", C: Pillars } },
    {
      id: "hissu1",
      cue: "Program",
      spec: {
        kind: "list",
        head: { jp: "[市町村|しちょうそん]の[必須事業|ひっすじぎょう]", id: "program wajib [市町村|しちょうそん]" },
        gap: 26,
        items: [
          { cue: "Soudan", icon: "consult", jp: "[相談支援|そうだんしえん]", id: "konsultasi", tag: HISSU },
          { cue: "Seinen", icon: "scale", jp: "[成年後見制度利用支援|せいねんこうけんせいどりようしえん]", id: "bantuan biaya sistem perwalian", tag: HISSU, size: 44 },
          {
            cue: "Ishi",
            icon: "handSign",
            jp: "[意思疎通支援|いしそつうしえん]",
            id: "bantuan komunikasi",
            tag: HISSU,
            detail: [{ jp: "[手話通訳|しゅわつうやく]・[要約筆記|ようやくひっき]", id: "penerjemah bahasa isyarat · penulis ringkasan ucapan" }],
          },
          { cue: "Nichijou", icon: "wheelchair", jp: "[日常生活用具給付|にちじょうせいかつようぐきゅうふ]", id: "memberi / meminjamkan alat bantu sehari-hari", tag: HISSU, size: 48 },
        ],
      },
    },
    {
      id: "hissu2",
      cue: "Idou",
      spec: {
        kind: "list",
        head: { jp: "[市町村|しちょうそん]の[必須事業|ひっすじぎょう]", id: "program wajib ②" },
        gap: 30,
        items: [
          { icon: "walkPair", jp: "[移動支援|いどうしえん]", id: "pendampingan keluar rumah", tag: HISSU, detail: [{ id: "untuk kegiatan sosial & rekreasi" }] },
          { cue: "chiiki", icon: "center", jp: "[地域活動支援|ちいきかつどうしえん]センター", id: "tempat berkegiatan & bersosialisasi", tag: HISSU, size: 50 },
        ],
      },
    },
    {
      id: "pref",
      cue: "Todoufuken",
      spec: {
        kind: "list",
        head: { jp: "[都道府県|とどうふけん]", id: "prefektur" },
        gap: 30,
        items: [
          {
            cue: "berkeahlian",
            icon: "pref",
            jp: "[専門性|せんもんせい]の[高|たか]い[支援|しえん]",
            id: "dukungan berkeahlian tinggi",
            detail: [{ jp: "[例|れい]：[盲|もう]ろう[者|しゃ][向|む]け[通訳|つうやく]", id: "penerjemah untuk penyandang tunanetra sekaligus tunarungu" }],
          },
          { cue: "lintas", icon: "japan", jp: "[広域的|こういきてき]な[支援|しえん]", id: "dukungan lintas wilayah" },
        ],
      },
    },
    {
      id: "trap",
      cue: "Awas",
      enter: "slide",
      spec: {
        kind: "split",
        head: { jp: "[注意|ちゅうい]！ひっかけ", id: "Awas jebakan" },
        vs: "≠",
        cols: [
          {
            cue: "Idou",
            jp: "[地域生活支援事業|ちいきせいかつしえんじぎょう]",
            size: 40,
            lines: [{ cue: "Idou", icon: "walkPair", jp: "[移動支援|いどうしえん]", id: "dukungan bepergian", size: 40 }],
          },
          {
            cue: "Tapi",
            jp: "[自立支援給付|じりつしえんきゅうふ]",
            size: 44,
            lines: [
              { cue: "doukou", icon: "eyeWalk", jp: "[同行援護|どうこうえんご]", id: "pendampingan tunanetra", size: 40 },
              { cue: "koudou", icon: "shield", jp: "[行動援護|こうどうえんご]", id: "kesulitan perilaku berat", size: 40 },
            ],
          },
        ],
      },
    },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Chiiki", jp: "[地域生活支援事業|ちいきせいかつしえんじぎょう]\n＝[地域|ちいき]の[実情|じつじょう]に[合|あ]わせて", id: "sesuai kondisi daerah", size: 42 },
      { cue: "Biaya", jp: "[利用者負担|りようしゃふたん]\n＝[実施主体|じっししゅたい]が[決|き]める", id: "biaya pengguna ditentukan pelaksana", size: 42 },
      { cue: "Todoufuken", jp: "[都道府県|とどうふけん]＝[専門性|せんもんせい]・[広域|こういき]", id: "keahlian tinggi & lintas wilayah", size: 42 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[山田|やまだ]さん",
    lines: ["[山田|やまだ]さん「[外出|がいしゅつ]の[付|つ]き[添|そ]いは、", "[全部|ぜんぶ][地域生活支援事業|ちいきせいかつしえんじぎょう]」"],
    ask: "[山田|やまだ]さんのまちがいを[示|しめ]すサービスは？",
    idLines: ["[山田|やまだ]さん: \"Semua pendampingan keluar rumah termasuk [地域生活支援事業|ちいきせいかつしえんじぎょう].\"", "Layanan mana yang membuktikan dia keliru?"],
    askCue: "Layanan",
    A: { jp: "[移動支援|いどうしえん]", id: "dukungan bepergian" },
    B: { jp: "[同行援護|どうこうえんご]", id: "pendampingan bepergian bersama" },
    bEnd: "engo",
  },
  ctaCue: "Simpan",
};

export const Video48 = makeUnitVideo(SPEC48);
export const calculateVideo48Metadata = makeMetadata(SPEC48);
