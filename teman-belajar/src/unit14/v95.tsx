import React from "react";
import { AbsoluteFill } from "remotion";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { OrganImg } from "../components/materi/OrganImg";
import { Col, Dim, Fader, L, SubHead, W, withRtMin } from "./kit";
import { StudyNote } from "./v94";

// Video 95 · 経管栄養 (★★, kuis B, jawaban di layar). DRAFT (cues from the script; check against vo.json).
// For exam study, not a practice guide (small 学習用 line in the content scenes).
// Organ image: Servier digestive tract (public/organ/digestive_full.png + hl/digestive_full_stomach.png,
// hl/digestive_full_small.png), natural colours; the three orange routes are our own drawing. Credit on the closing card.

const NAKANO: ClayPersonProps = { role: "elder", sex: "f", hair: "bun", hairColor: "#D9D5D0", shirt: "#C9B9A6", smile: 0.2 };

// ---------- scene 3: who may do it ----------
const Syarat: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[実施|じっし]できる[人|ひと]" id="siapa yang boleh melakukannya" />
      <Col top={420} gap={24}>
        <Dim at={cue("selesai")} icon="shield" jp="[研修|けんしゅう]を[修了|しゅうりょう]した[人|ひと]だけ" id="hanya petugas yang sudah selesai pelatihan" size={46} style={{ padding: "50px 28px 52px" }} />
        <Dim at={cue("instruksi")} icon="doc" jp="[医師|いし]の[指示|しじ]・[看護師|かんごし]と[連携|れんけい]" id="instruksi dokter, kerja sama dengan perawat" size={44} style={{ padding: "50px 28px 52px" }} />
        <Dim at={cue("Video")} icon="clipboard" jp="[学習用|がくしゅうよう]" id={"video ini untuk belajar ujian,\nbukan panduan praktik"} size={50} hl style={{ padding: "50px 28px 52px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 4: three routes on the organ image ----------
const IMG_W = 316;
const CROP: [number, number, number, number] = [0, 330, 960, 2620];
const Jalur: React.FC = () => {
  const cue = useCue();
  const c1 = useSpringAt(cue("Pertama") - 4, 30);
  const c2 = useSpringAt(cue("Kedua") - 4, 20);
  const c3 = useSpringAt(cue("Ketiga") - 4, 20);
  const k = IMG_W / CROP[2];
  const P = (x: number, y: number) => `${((x - CROP[0]) * k).toFixed(1)} ${((y - CROP[1]) * k).toFixed(1)}`;
  const top = 366;
  const left = 60;
  const H = CROP[3] * k;
  const route = (d: string, on: number, len: number) => (
    <path d={d} stroke={O} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - on)} />
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="3つの[経路|けいろ]" id="ada tiga jalur" />
      <div style={{ position: "absolute", left, top, width: IMG_W + 40, height: H + 30, borderRadius: 32, background: CLAY_BG, boxShadow: RAISED_SM }} />
      <div style={{ position: "absolute", left: left + 20, top: top + 15 }}>
        <OrganImg name="digestive_full" width={IMG_W} crop={CROP} hl={{ stomach: Math.max(0, Math.min(c1, 1 - c3)), small: c3 }} />
        <svg width={IMG_W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {route(`M${P(115, 690)} L${P(150, 620)} L${P(380, 595)} Q${P(505, 600)} ${P(510, 760)} L${P(520, 1750)} Q${P(540, 1950)} ${P(740, 2020)}`, c1, 900)}
          {route(`M${P(950, 2060)} L${P(790, 2060)}`, c2, 120)}
          {route(`M${P(950, 2800)} L${P(690, 2800)}`, c3, 160)}
          {/* holes in the abdominal wall */}
          <circle cx={(950 - CROP[0]) * k} cy={(2060 - CROP[1]) * k} r={7} fill={O} opacity={c2} />
          <circle cx={(950 - CROP[0]) * k} cy={(2800 - CROP[1]) * k} r={7} fill={O} opacity={c3} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: left + IMG_W + 70, top: top + 10, width: 1080 - (left + IMG_W + 70) - 120, display: "flex", flexDirection: "column", gap: 18 }}>
        <Dim at={cue("Pertama")} icon="nose" jp="[経鼻経管栄養|けいびけいかんえいよう]" id={"lewat hidung\nsampai ke lambung"} size={30} style={{ padding: "26px 18px 28px" }} />
        <Dim at={cue("Kedua")} icon="belly" jp="[胃|い]ろう" id={"lubang kecil di perut,\nlangsung ke lambung"} size={40} style={{ padding: "26px 18px 28px" }} />
        <Dim at={cue("Ketiga")} icon="bellyLow" jp="[腸|ちょう]ろう" id={"lubang kecil di perut,\nmenuju usus"} size={40} style={{ padding: "26px 18px 28px" }} />
      </div>
      <StudyNote />
    </AbsoluteFill>
  );
};

// ---------- scene 5: position check ----------
const Kakunin: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[位置|いち]の[確認|かくにん]" id="memastikan posisi selang" />
      <Col top={420} gap={18}>
        <Dim at={cue("lepas")} icon="alert" jp="[経鼻|けいび]の[管|くだ]は[抜|ぬ]けやすい" id="selang hidung lebih mudah lepas" size={46} />
        <Dim at={cue("cairan")} icon="alert" jp="[先|さき]が[胃|い]にないと[気管|きかん]へ" id={"ujungnya tidak di lambung:\ncairan bisa masuk ke saluran napas"} size={44} />
        <Dim at={cue("dokter")} icon="consult" jp="[確認|かくにん]は[医師|いし]・[看護職員|かんごしょくいん]" id="yang memastikan: dokter atau perawat" size={44} hl />
        <Dim at={cue("Kondisi")} icon="belly" jp="[胃|い]ろう・[腸|ちょう]ろうの[状態|じょうたい]も" id="kondisi lubang juga dipastikan mereka" size={44} />
      </Col>
      <StudyNote />
    </AbsoluteFill>
  );
};

// ---------- scene 6a: before starting ----------
const Sebelum: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[始|はじ]める[前|まえ]に" id="sebelum mulai" />
      <Col top={420} gap={24}>
        <Dim at={cue("demam")} icon="alert" jp="[発熱|はつねつ]・[嘔吐|おうと]・[下痢|げり]・お[腹|なか]の[張|は]り" id={"demam, muntah, diare, kembung:\njangan mulai, hubungi perawat"} size={40} hl style={{ padding: "44px 28px 46px" }} />
        <Dim at={cue("jenis")} icon="clipboard" jp="[種類|しゅるい]・[量|りょう]を[確認|かくにん]" id="cek jenis dan jumlah cairan" size={46} style={{ padding: "44px 28px 46px" }} />
        <Dim at={cue("dingin")} icon="alert" jp="[冷|つめ]たいままにしない" id="jangan yang masih dingin dari kulkas" size={46} style={{ padding: "44px 28px 46px" }} />
      </Col>
      <StudyNote />
    </AbsoluteFill>
  );
};

// ---------- scene 6b: raise the upper body ----------
const Bed: React.FC<{ on: number }> = ({ on }) => {
  const { od } = useTone();
  const w = W;
  const h = 330;
  const px = 380; // hinge
  const py = 250;
  const ang = ((30 + 15 * on) * Math.PI) / 180;
  const len = 240;
  const bx = px - Math.cos(ang) * len;
  const by = py - Math.sin(ang) * len;
  return (
    <div style={{ position: "absolute", left: L, top: 390, width: w, height: h, borderRadius: 32, background: CLAY_BG, boxShadow: RAISED_SM }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={px} y={py} width={360} height={26} rx={13} fill={CLAY_MUTED} />
        <rect x={px + 340} y={py - 50} width={22} height={110} rx={11} fill={CLAY_MUTED} />
        <line x1={px} y1={py + 13} x2={bx} y2={by + 13} stroke={CLAY_MUTED} strokeWidth={26} strokeLinecap="round" />
        <rect x={px + 10} y={py - 38} width={300} height={40} rx={20} fill="#C9B9A6" />
        <line x1={px - 4} y1={py - 18} x2={px - Math.cos(ang) * 180} y2={py - 18 - Math.sin(ang) * 180} stroke="#B7C2A8" strokeWidth={56} strokeLinecap="round" />
        <circle cx={px - Math.cos(ang) * 228 + Math.sin(ang) * 30} cy={py - 18 - Math.sin(ang) * 228 - Math.cos(ang) * 30} r={36} fill="#F2CFB3" />
        <path d={`M${px - 130} ${py + 13} A130 130 0 0 1 ${px - Math.cos(ang) * 130} ${py + 13 - Math.sin(ang) * 130}`} stroke={O} strokeWidth={7} fill="none" opacity={on} />
      </svg>
      <div style={{ position: "absolute", left: 30, top: 236, fontSize: 40, fontWeight: 900, color: O, opacity: on }}>30〜60°</div>
      <div style={{ position: "absolute", right: 40, top: 36, fontSize: 30, fontWeight: 900, color: od, textAlign: "right", lineHeight: 1.5, opacity: on }}>
        <Jp text="[指示|しじ]どおり" kanaColor={od} />
        <div style={{ fontSize: 25, lineHeight: 1 }}>sesuai instruksi</div>
      </div>
    </div>
  );
};
const Posisi: React.FC = () => {
  const cue = useCue();
  const on = useSpringAt(cue("Naikkan") - 4, 24);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[上半身|じょうはんしん]を[起|お]こす" id="tubuh bagian atas dinaikkan" />
      <Bed on={on} />
      <Col top={760} gap={18}>
        <Dim at={cue("Naikkan") + 20} icon="body" jp="30〜60[度|ど]くらい・[指示|しじ]どおり" id="30–60 derajat, sesuai instruksi" size={44} hl />
        <Dim at={cue("mencegah")} icon="alert" jp="[逆流|ぎゃくりゅう]→[誤嚥性肺炎|ごえんせいはいえん]を[防|ふせ]ぐ" id={"mencegah cairan naik dari lambung\ndan radang paru"} size={42} />
      </Col>
      <StudyNote />
    </AbsoluteFill>
  );
};

// ---------- scene 7a/7b: during and after ----------
const Alir: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Dan")];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[注入中|ちゅうにゅうちゅう]と[後|あと]" id="saat dan sesudah mengalirkan" />
        <Col top={420} gap={16}>
          <Dim at={cue("Alirkan")} icon="eye" jp="ゆっくり[注入|ちゅうにゅう]・[観察|かんさつ]" id="alirkan pelan, sambil diamati" size={46} />
          <Dim at={cue("batuk")} icon="phone" jp="せき・[嘔吐|おうと]・[息苦|いきぐる]しさ→[中止|ちゅうし]・[連絡|れんらく]" id={"batuk, muntah, atau sesak:\nhentikan, hubungi perawat"} size={42} hl />
          <Dim at={cue("bilas")} icon="medical" jp="[終|お]わったら[白湯|さゆ]を[流|なが]す" id="bilas selang dengan air matang hangat" size={44} />
          <Dim at={cue("bersandar")} icon="recline" jp="しばらく[起|お]きたまま" id="beliau tetap bersandar dulu" size={46} />
        </Col>
        <StudyNote />
      </Fader>
      <Fader from={b[1]}>
        <SubHead jp="さっきの[答|こた]え" id="jawaban pertanyaan di awal" />
        <Col top={440} gap={28}>
          <Dim at={b[1]} icon="question" jp={"[口|くち]から[食|た]べない[人|ひと]に、\n[口腔|こうくう]ケアは[必要|ひつよう]？"} id="tidak makan lewat mulut: perlu dibersihkan?" size={46} style={{ padding: "56px 28px 58px" }} />
          <Dim at={cue("mulut")} icon="mouth" jp="[食|た]べなくても[口腔|こうくう]ケアは[必要|ひつよう]" id="mulut tetap perlu dibersihkan" size={46} hl style={{ padding: "76px 28px 78px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC95: UnitSpec = {
  num: 95,
  part: 1,
  series: "[経管栄養|けいかんえいよう]",
  seriesId: "Nutrisi Lewat Selang",
  stars: 2,
  dir: "v95",
  musicSec: 200,
  look: "clay",
  terms: ["keikan", "eiyou", "keibi", "irou", "chourou", "gyakuryuu", "Nakano-san"],
  spelling: [[/^keikang/, "keikan"]],
  merge: [["tiga puluh sampai enam puluh derajat", "30–60 derajat"]],
  keep: ["keikan eiyou", "keibi keikan eiyou", "30–60 derajat", "Nakano-san"],
  cover: { jp: "[口|くち]から[食|た]べない[人|ひと]に、\n[口腔|こうくう]ケアは[必要|ひつよう]？", size: 70, id: "Tidak makan lewat mulut,\nmulutnya perlu dibersihkan?", icons: ["question"] },
  hookCue: "Beliau",
  title: { cue: "Temanya", jp: "[経管栄養|けいかんえいよう]", id: "Nutrisi lewat selang", icons: ["medical"], size: 76, cardLead: 30 },
  scenes: [
    { id: "syarat", cue: "Ini", spec: { kind: "custom", C: Syarat }, enter: "slide" },
    { id: "jalur", cue: "Ada", spec: { kind: "custom", C: Jalur }, enter: "slide" },
    { id: "kakunin", cue: ["Ketiga", "Selang"], spec: { kind: "custom", C: Kakunin }, enter: "slide" },
    { id: "sebelum", cue: "Sebelum", spec: { kind: "custom", C: Sebelum }, enter: "slide" },
    { id: "posisi", cue: "Naikkan", spec: { kind: "custom", C: Posisi }, enter: "slide" },
    { id: "alir", cue: "Alirkan", spec: { kind: "custom", C: Alir }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Hidung", jp: "[鼻|はな]・[胃|い]ろう・[腸|ちょう]ろう", id: "hidung, lambung, usus", size: 48 },
      { cue: "Tubuh", jp: "[上半身|じょうはんしん]を[起|お]こす：[注入中|ちゅうにゅうちゅう]も[後|あと]も", id: "tubuh atas naik, juga sesudahnya", size: 40, lead: 20 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: NAKANO,
    who: "[中野|なかの]さん",
    lines: ["[中野|なかの]さんは[経鼻経管栄養|けいびけいかんえいよう]です。", "[開始前|かいしまえ]、[管|くだ]の[印|しるし]が[少|すこ]し[外|そと]にずれています。", "せきや[苦|くる]しさはありません。"],
    ask: "どうしますか。",
    idLines: ["[中野|なかの]さん memakai selang hidung. Sebelum mulai,", "tanda di selangnya bergeser sedikit ke luar.", "Beliau tidak batuk dan tidak sesak.", "Apa yang dilakukan petugas?"],
    askCue: "Apa",
    A: { jp: "[印|しるし]の[位置|いち]まで[管|くだ]を[押|お]し[戻|もど]して、[始|はじ]める", id: "mendorong selang sampai tandanya pas,\nlalu mulai", size: 34 },
    B: { jp: "[始|はじ]めないで、すぐ[看護師|かんごし]に[連絡|れんらく]する", id: "tidak memulai,\ndan segera menghubungi perawat", size: 34 },
    bEnd: ["B", "perawat"],
    size: 34,
    answer: { letter: "B", why: "[管|くだ]がずれたら[始|はじ]めない・[連絡|れんらく]", whyId: "Selang bergeser:\njangan mulai, hubungi perawat" },
  },
  ctaCue: "Simpan",
  closing: "site",
  credit: "Ilustrasi organ: Servier Medical Art, CC BY-SA 3.0 (dimodifikasi)",
  creditSize: 28,
};

export const Video95 = withRtMin(makeUnitVideo(SPEC95));
export const calculateVideo95Metadata = makeMetadata(SPEC95);
