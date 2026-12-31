import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { Icon15 } from "../unit15/Icons15";
import { CLAY_BG, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, Fader, SubHead, W, op, useLit, withRtMin } from "./kit";

// Video 107 · 専門職の役割 (★★, kuis B, jawaban di layar). DRAFT: cues from the script, timings from fakevo
// (check every cue against the real vo.json). Cards dimmed from the scene start, lit when named.
// OT picture: spoon + shirt only (no kitchen/pan/knife: quiz material). ST: speech balloon. PT: icon walker (one person walking).
// PT, OT, ST are used like this in Japan too (not romaji). No uniforms, no doctor's coat.

const YOKOYAMA: ClayPersonProps = { role: "elder", sex: "f", hair: "bun", hairColor: "#D8D3CC", shirt: "#B9C3AE", smile: 0.3 };
const OD = "#C2410C";

/** OT: spoon + shirt */
const OtPic: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 120 120">
    <ellipse cx={30} cy={30} rx={13} ry={18} fill={O} />
    <rect x={26} y={44} width={8} height={62} rx={4} fill={O} />
    <path d="M58 34 L74 26 Q84 34 94 26 L110 34 L104 52 L96 48 L96 102 L72 102 L72 48 L64 52 Z" fill="#F3C9A6" stroke={OD} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

/** ST: speech balloon with sound lines */
const StPic: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 120 120">
    <path d="M14 22 H92 Q102 22 102 32 V70 Q102 80 92 80 H50 L30 100 L34 80 H24 Q14 80 14 70 V32 Q14 22 24 22 Z" fill="#FFF3E2" stroke={O} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={38} cy={51} r={6} fill={OD} />
    <circle cx={58} cy={51} r={6} fill={OD} />
    <circle cx={78} cy={51} r={6} fill={OD} />
    <path d="M108 40 Q116 51 108 62" stroke={O} strokeWidth={5} fill="none" strokeLinecap="round" />
  </svg>
);

/** rehab profession card: picture | abbreviation + name | what they train */
const RehabCard: React.FC<{ at: number; pic: React.ReactNode; ab: string; name: string; act: string; id: string }> = ({ at, pic, ab, name, act, id }) => {
  const { od } = useTone();
  const o = useLit(at);
  return (
    <div style={{ width: W, height: 236, borderRadius: 34, background: o > 0.97 ? "#FFF6EC" : CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, display: "flex", alignItems: "center", gap: 22, padding: "0 26px", boxSizing: "border-box", ...op(o) }}>
      <div style={{ width: 150, height: 150, borderRadius: 32, background: "#FFFDFB", boxShadow: RAISED_SM, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{pic}</div>
      <div style={{ display: "flex", flexDirection: "column", paddingBottom: 6 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
          <span style={{ fontSize: 48, fontWeight: 900, color: O, lineHeight: 1 }}>{ab}</span>
          <span style={{ fontSize: 32, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
            <Jp text={name} kanaColor={INK} />
          </span>
        </div>
        <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
          <Jp text={act} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.15, whiteSpace: "pre-line" }}>{id}</div>
      </div>
    </div>
  );
};

// ---------- scenes 3a–3b ----------
const Dokusen: React.FC = () => {
  const cue = useCue();
  const big = { padding: "26px 28px 28px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="① 2つの[独占|どくせん]" id="dua jenis pembatasan" />
      <Col top={430} gap={14}>
        <Dim at={cue("Gyoumu")} icon="shield" jp="[業務独占|ぎょうむどくせん]" id={"pekerjaannya hanya untuk\npemegang lisensi"} size={52} hl style={big} />
        <Dim at={cue(["Gyoumu", "Contohnya"])} icon="medical" jp="[医師|いし]・[看護師|かんごし]・[薬剤師|やくざいし]" id="dokter, perawat, apoteker" size={42} style={big} />
        <Dim at={cue("Meishou")} icon="card" jp="[名称独占|めいしょうどくせん]" id={"namanya hanya untuk\npemegang lisensi"} size={52} hl style={big} />
        <Dim at={cue(["Meishou", "Contohnya"])} icon="people" jp="[社会福祉士|しゃかいふくしし]・[介護福祉士|かいごふくしし]" id={"pekerja sosial,\ncaregiver berlisensi"} size={38} style={big} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 4a–4b ----------
const Medis: React.FC = () => {
  const cue = useCue();
  const big = { padding: "24px 28px 26px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="② [医療|いりょう]の[専門職|せんもんしょく]" id="di bidang medis" />
      <Col top={430} gap={14}>
        <Dim at={cue("Ishi")} icon="medical" jp="[医師|いし]" id={"dokter: mendiagnosis,\nmengobati penyakit"} size={52} style={big} />
        <Dim at={cue("Kangoshi")} icon="heart" jp="[看護師|かんごし]" id={"perawat: merawat,\nmembantu tindakan medis"} size={52} style={big} />
        <Dim at={cue("Yakuzaishi")} icon="pill" jp="[薬剤師|やくざいし]" id={"apoteker: menyiapkan obat\ndan menjelaskan cara memakainya"} size={52} style={big} />
        <Dim at={cue("Jadi")} icon="alert" jp="[薬|くすり]の[質問|しつもん]は[看護師|かんごし]・[薬剤師|やくざいし]へ" id={"jangan menjawab sendiri:\nhubungkan ke perawat atau apoteker"} size={38} hl style={big} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 5a–5c ----------
const Rehab: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="③ リハビリの[専門職|せんもんしょく]" id="ahli rehabilitasi" />
      <Col top={430} gap={22}>
        <RehabCard at={cue("Rigaku")} pic={<Icon15 kind="walker" size={124} bare />} ab="PT" name="[理学療法士|りがくりょうほうし]" act="[起|お]きる・[立|た]つ・[歩|ある]く" id="bangun, berdiri, berjalan" />
        <RehabCard at={cue("Sagyou")} pic={<OtPic s={124} />} ab="OT" name="[作業療法士|さぎょうりょうほうし]" act="[食事|しょくじ]・[着替|きが]え" id={"kegiatan sehari-hari:\nmakan, ganti baju"} />
        <RehabCard at={cue("Gengo")} pic={<StPic s={124} />} ab="ST" name="[言語聴覚士|げんごちょうかくし]" act="[話|はな]す・[聞|き]く・[飲|の]み[込|こ]む" id="bicara, mendengar, menelan" />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 6a–6b ----------
const Lain: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Petugas")];
  const big = { padding: "38px 28px 40px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="④ ほかの[専門職|せんもんしょく]" id="profesi lain" />
      <Fader from={b[0]} to={b[1]} first>
        <Col top={430} gap={22}>
          <Dim at={cue("Kanri")} icon="plate" jp="[管理栄養士|かんりえいようし]" id="ahli gizi" size={50} style={big} />
          <Dim at={cue(["Kanri", "Shakai"])} icon="consult" jp="[社会福祉士|しゃかいふくしし]" id={"konsultasi soal hidup\ndan bantuan sosial"} size={50} style={big} />
          <Dim at={cue("Kea")} icon="clipboard" jp="ケアマネジャー" id={"membuat rencana perawatan,\nmenghubungkan semua pihak"} size={50} style={big} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <Col top={470} gap={30}>
          <Dim at={b[1]} icon="people" jp="[介護職|かいごしょく]" id={"caregiver:\npaling dekat dengan beliau"} size={54} style={{ padding: "48px 28px 50px" }} />
          <Dim at={cue(["Petugas", "sampaikan"])} icon="meeting" jp="[小|ちい]さな[変化|へんか]をチームに[伝|つた]える" id="sampaikan perubahan kecil kepada tim" size={42} hl style={{ padding: "48px 28px 50px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC107: UnitSpec = {
  num: 107,
  part: 1,
  series: "チームアプローチ",
  seriesId: "Kerja Sama Tim",
  stars: 2,
  dir: "v107",
  musicSec: 200,
  look: "clay",
  terms: ["senmonshoku", "yakuwari", "Gyoumu", "Meishou", "dokusen", "fukushishi", "Ishi", "Kangoshi", "Yakuzaishi", "ryouhoushi", "choukakushi", "eiyoushi", "manejaa", "Yokoyama-san"],
  spelling: [
    [/^semmonshoku/, "senmonshoku"],
    [/^dokuseng/, "dokusen"],
  ],
  merge: [],
  keep: ["senmonshoku no yakuwari", "Gyoumu dokusen", "Meishou dokusen", "shakai fukushishi", "kaigo fukushishi", "Rigaku ryouhoushi", "Sagyou ryouhoushi", "Gengo choukakushi", "Kanri eiyoushi", "Shakai fukushishi", "Kea manejaa", "Yokoyama-san"],
  cover: { jp: "リハビリの[専門職|せんもんしょく]は\n[一人|ひとり]だけ？", size: 72, id: "Latihan berjalan, makan, bicara:\nahlinya orang yang sama?", icons: ["question"] },
  hookCue: "Latihan",
  title: { cue: "Temanya", jp: "[専門職|せんもんしょく]の[役割|やくわり]", id: "Peran tiap profesi", icons: ["people"], size: 62, cardLead: 30 },
  scenes: [
    { id: "dokusen", cue: "Pertama", spec: { kind: "custom", C: Dokusen }, enter: "slide" },
    { id: "medis", cue: "Kedua", spec: { kind: "custom", C: Medis }, enter: "slide" },
    { id: "rehab", cue: "Ketiga", spec: { kind: "custom", C: Rehab }, enter: "slide" },
    { id: "lain", cue: "Keempat", spec: { kind: "custom", C: Lain }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    textIn: "right",
    rows: [
      { cue: "Kenali", jp: "[役割|やくわり]を[知|し]る", id: "kenali perannya", size: 60 },
      { cue: ["Kenali", "hubungkan"], jp: "[合|あ]う[専門職|せんもんしょく]につなぐ", id: "hubungkan ke ahli yang tepat", size: 58, lead: 20 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: YOKOYAMA,
    who: "[横山|よこやま]さん",
    lines: ["[横山|よこやま]さんは、[立|た]つことも", "[歩|ある]くこともできます。", "また[料理|りょうり]をしたいと[言|い]っています。"],
    ask: "この[訓練|くんれん]は、[主|おも]にだれが[担当|たんとう]しますか。",
    idLines: ["[横山|よこやま]さん sudah bisa berdiri dan berjalan.", "Beliau ingin bisa memasak lagi.", "Latihannya terutama dengan siapa?"],
    askCue: "Latihannya",
    A: { jp: "[理学療法士|りがくりょうほうし]。[立|た]って[料理|りょうり]をするから", id: "PT, karena memasak\ndilakukan sambil berdiri", size: 34 },
    B: { jp: "[作業療法士|さぎょうりょうほうし]", id: "OT", size: 36 },
    bEnd: ["B", "ryouhoushi"],
    size: 34,
    answer: { letter: "B", why: "[料理|りょうり]＝[生活|せいかつ]の[動作|どうさ]→OT", whyId: "Memasak adalah\nkegiatan sehari-hari" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video107 = withRtMin(makeUnitVideo(SPEC107));
export const calculateVideo107Metadata = makeMetadata(SPEC107);
