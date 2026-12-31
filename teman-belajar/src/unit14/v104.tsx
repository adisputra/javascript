import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { Icon15 } from "../unit15/Icons15";
import { CLAY_BG, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, Fader, L, SubHead, W, op, useLit, withRtMin } from "./kit";

// Video 104 · 高齢者の住環境 (★★, kuis A, jawaban di layar). DRAFT: cues from the script, timings from fakevo
// (check every cue against the real vo.json). Cards dimmed from the scene start, lit when named.
// Handrail: dark orange on a cream wall. Temperature panel: warm room vs cold corridor, no toilet (quiz).

const OOTSUKA: ClayPersonProps = { role: "elder", sex: "m", hair: "short", hairColor: "#D9D5D0", shirt: "#B9A88F", smile: 0.3 };
const OD = "#C2410C";

const Panel: React.FC<{ top: number; h: number; children: React.ReactNode; o?: number }> = ({ top, h, children, o = 1 }) => (
  <div style={{ position: "absolute", left: L, top, width: W, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM, overflow: "hidden", ...op(o) }}>{children}</div>
);

/** small step on the floor + toe that catches it (side view) */
const StepPanel: React.FC<{ top: number; o: number }> = ({ top, o }) => {
  const { od } = useTone();
  return (
    <Panel top={top} h={270} o={o}>
      <svg width={W} height={270} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M40 214 L470 214 L470 194 L${W - 40} 194`} stroke={INK} strokeWidth={8} fill="none" strokeLinejoin="round" />
        <path d={`M470 194 L${W - 40} 194 L${W - 40} 236 L470 236 Z`} fill="#E9DCCD" />
        <path d="M40 214 L470 214 L470 236 L40 236 Z" fill="#F1E6DA" />
        {/* lower leg and shoe, toe barely lifted, touching the step edge */}
        <path d="M360 40 L392 150" stroke={CLAY_MUTED} strokeWidth={34} strokeLinecap="round" />
        <path d="M368 150 Q372 210 400 210 L462 210 Q474 206 466 194 Q452 178 420 170 L394 150 Z" fill="#8C7B70" />
        <circle cx={470} cy={194} r={16} fill="none" stroke={O} strokeWidth={6} />
        <path d="M520 150 L520 186 M510 160 L520 150 L530 160 M510 178 L520 188 L530 178" stroke={O} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 556, top: 118, fontSize: 32, fontWeight: 900, color: O, lineHeight: 1.5 }}>
        <Jp text="[数|すう]センチ" kanaColor={od} />
      </div>
    </Panel>
  );
};

/** cream wall, stairs, dark-orange handrail */
const RailPanel: React.FC<{ top: number }> = ({ top }) => (
  <Panel top={top} h={250}>
    <svg width={W} height={250} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect x={0} y={0} width={W} height={250} fill="#F6EBDD" />
      <path d={`M60 230 L60 200 L200 200 L200 170 L340 170 L340 140 L480 140 L480 110 L620 110 L620 80 L${W - 60} 80 L${W - 60} 230 Z`} fill="#E3D3C1" />
      <path d={`M60 128 L620 26`} stroke={OD} strokeWidth={16} strokeLinecap="round" />
      <path d={`M620 26 L${W - 70} 26`} stroke={OD} strokeWidth={16} strokeLinecap="round" />
      {[120, 300, 480, 640, 750].map((x) => (
        <line key={x} x1={x} y1={x < 620 ? 128 - ((x - 60) * 102) / 560 + 4 : 30} x2={x} y2={x < 620 ? 128 - ((x - 60) * 102) / 560 + 26 : 52} stroke="#8C7B70" strokeWidth={8} strokeLinecap="round" />
      ))}
    </svg>
  </Panel>
);

/** warm room vs cold corridor (no toilet: that is the quiz) */
const TempPanel: React.FC<{ top: number; o: number }> = ({ top, o }) => (
  <Panel top={top} h={260} o={o}>
    <div style={{ position: "absolute", inset: 0, display: "flex" }}>
      <div style={{ flex: 1, background: "linear-gradient(180deg,#FFE3C8,#FFD0A6)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <svg width={110} height={110} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={22} fill={O} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1={50 + 30 * Math.cos((a * Math.PI) / 180)} y1={50 + 30 * Math.sin((a * Math.PI) / 180)} x2={50 + 42 * Math.cos((a * Math.PI) / 180)} y2={50 + 42 * Math.sin((a * Math.PI) / 180)} stroke={O} strokeWidth={6} strokeLinecap="round" />
          ))}
        </svg>
        <div style={{ fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
          <Jp text="[暖|あたた]かい[部屋|へや]" kanaColor={INK} />
        </div>
      </div>
      <div style={{ width: 120, display: "flex", alignItems: "center", justifyContent: "center", background: "#EFE4D8" }}>
        <svg width={90} height={60} viewBox="0 0 90 60">
          <path d="M8 30 L70 30 M54 14 L72 30 L54 46" stroke={OD} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{ flex: 1, background: "linear-gradient(180deg,#E7ECEF,#D5DEE3)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <svg width={110} height={110} viewBox="0 0 100 100">
          {[0, 60, 120].map((a) => (
            <line key={a} x1={50 - 36 * Math.cos((a * Math.PI) / 180)} y1={50 - 36 * Math.sin((a * Math.PI) / 180)} x2={50 + 36 * Math.cos((a * Math.PI) / 180)} y2={50 + 36 * Math.sin((a * Math.PI) / 180)} stroke="#7F98A8" strokeWidth={7} strokeLinecap="round" />
          ))}
        </svg>
        <div style={{ fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
          <Jp text="[寒|さむ]い[廊下|ろうか]" kanaColor={INK} />
        </div>
      </div>
    </div>
  </Panel>
);

/** summer: sun + high thermometer (replaces the warm/cold panel at 熱中症) */
const SummerPanel: React.FC<{ top: number }> = ({ top }) => (
  <Panel top={top} h={260}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#FFE3C8,#FFD0A6)", display: "flex", alignItems: "center", justifyContent: "center", gap: 60 }}>
      <Icon15 kind="sun" size={150} bare />
      <div style={{ fontSize: 54, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text="[夏|なつ]" kanaColor={INK} />
      </div>
      <Icon15 kind="thermo" size={150} bare />
    </div>
  </Panel>
);

// ---------- scenes 3a–3b ----------
const Dansa: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Karpet")];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="① [段差|だんさ]" id="beda tinggi lantai" />
      <Fader from={b[0]} to={b[1]} first>
        <StepPanel top={420} o={useLit(cue("Saat"))} />
        <Col top={716} gap={18}>
          <Dim at={cue("Saat")} icon="stairs" jp="[足|あし]が[上|あ]がりにくい" id={"kaki lansia kurang terangkat:\nyang rendah pun bisa membuat tersandung"} size={44} hl />
          <Dim at={cue("Ratakan")} icon="barrier" jp="なくす" id="ratakan" size={46} />
          <Dim at={cue(["Ratakan", "warna"])} icon="swatch" jp="[色|いろ]で[目立|めだ]たせる" id="beri tanda warna yang jelas" size={46} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <Col top={440} gap={26}>
          <Dim at={b[1]} icon="barrier" jp="めくれたカーペット" id="karpet yang terlipat" size={50} style={{ padding: "40px 28px 42px" }} />
          <Dim at={cue("kabel")} icon="barrier" jp="[床|ゆか]のコード" id="kabel di lantai" size={50} style={{ padding: "40px 28px 42px" }} />
          <Dim at={cue("Rapikan")} icon="consult" jp="[本人|ほんにん]に[確認|かくにん]して[片|かた]づける" id={"rapikan setelah minta izin:\nitu rumah beliau"} size={44} hl style={{ padding: "40px 28px 42px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scenes 4a–4b ----------
const Tesuri: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Bila")];
  const sm = { padding: "16px 28px 20px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="② [手|て]すり" id="pegangan" />
      <RailPanel top={420} />
      <Fader from={b[0]} to={b[1]} first>
        <Col top={700} gap={12}>
          <Dim at={cue("Tempatnya")} icon="house" jp="[階段|かいだん]・[廊下|ろうか]・トイレ・[浴室|よくしつ]" id="tangga, lorong, toilet, kamar mandi" size={40} style={sm} />
          <Dim at={cue("Warnanya")} icon="swatch" jp="[壁|かべ]と[違|ちが]う[色|いろ]" id="warna berbeda dari dinding" size={42} hl style={sm} />
          <Dim at={cue("hangat")} icon="sun" jp="[暖色|だんしょく]は[見|み]やすい" id="warna hangat lebih mudah dilihat" size={42} style={sm} />
          <Dim at={cue("Pilih")} icon="barrier" jp="[滑|すべ]りにくい[床|ゆか]" id="lantai yang tidak licin" size={42} style={sm} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <Col top={720} gap={24}>
          <Dim at={cue("Bicarakan")} icon="people" jp="[本人|ほんにん]・[家族|かぞく]と[話|はな]す" id={"jangan memutuskan sendiri:\nbicarakan dengan beliau dan keluarga"} size={46} style={{ padding: "34px 28px 36px" }} />
          <Dim at={cue("konsultasikan")} icon="consult" jp="ケアマネジャーに[相談|そうだん]" id="konsultasikan dengan care manager" size={46} hl style={{ padding: "34px 28px 36px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scenes 5a–5b ----------
const Shoumei: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "30px 28px 32px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="③ [照明|しょうめい]" id="cahaya" />
      <Col top={430} gap={22}>
        <Dim at={cue()} icon="lightbulb" jp="[明|あか]るく、まぶしくなく" id={"cukup terang, tetapi tidak silau:\nlampu jangan langsung kena mata"} size={46} hl style={pad} />
        <Dim at={cue("ashimoto")} icon="moon" jp="[足元照明|あしもとしょうめい]" id="malam hari: lampu kecil dekat lantai" size={50} style={pad} />
        <Dim at={cue("kamar")} icon="house" jp="[寝室|しんしつ]からトイレまで" id="dari kamar tidur sampai toilet" size={46} style={pad} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 6a–6b ----------
const Shitsuon: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("panas")];
  const pad = { padding: "30px 28px 32px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="④ [室温|しつおん]" id="suhu ruangan" />
      <Fader from={b[0]} to={b[1]} first>
        <TempPanel top={420} o={useLit(cue("Beda"))} />
        <Col top={716} gap={22}>
          <Dim at={cue("Beda")} icon="heart" jp="[急|きゅう]な[温度差|おんどさ]→ヒートショック" id={"beda suhu mendadak:\ntekanan darah naik turun"} size={42} hl style={pad} />
          <Dim at={cue("dingin")} icon="house" jp="[冬|ふゆ]は20〜24[度|ど]ぐらい" id="musim dingin: sekitar 20–24 derajat" size={44} style={pad} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <SummerPanel top={420} />
        <Col top={716} gap={22}>
          <Dim at={cue("necchuushou")} icon="sun" jp="[熱中症|ねっちゅうしょう]" id={"musim panas: gangguan akibat panas,\nlansia kadang tidak merasa kepanasan"} size={48} hl style={pad} />
          <Dim at={cue("termometer")} icon="thermo" jp="[温度計|おんどけい]で[確認|かくにん]" id="lihat termometer" size={46} style={pad} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC104: UnitSpec = {
  num: 104,
  part: 1,
  series: "[住生活|じゅうせいかつ]",
  seriesId: "Kehidupan di Rumah",
  stars: 2,
  dir: "v104",
  musicSec: 200,
  look: "clay",
  terms: ["koureisha", "juukankyou", "dansa", "tesuri", "shoumei", "ashimoto", "shitsuon", "hiito", "shokku", "necchuushou", "manejaa", "Ootsuka-san"],
  spelling: [[/^shitsuong/, "shitsuon"]],
  merge: [["dua puluh sampai dua puluh empat", "20 sampai 24"]],
  keep: ["koureisha no juukankyou", "kea manejaa", "ashimoto shoumei", "hiito shokku", "Ootsuka-san"],
  cover: { jp: "たった[数|すう]センチの[段差|だんさ]", size: 72, id: "Beda tinggi hanya beberapa cm:\ntidak berbahaya?", icons: ["stairs", "question"] },
  hookCue: "Beda",
  title: { cue: "Temanya", jp: "[高齢者|こうれいしゃ]の[住環境|じゅうかんきょう]", id: "Lingkungan rumah untuk lansia", icons: ["house"], size: 62, cardLead: 30 },
  scenes: [
    { id: "dansa", cue: ["Temanya", "Satu"], spec: { kind: "custom", C: Dansa }, enter: "slide" },
    { id: "tesuri", cue: "Dua", spec: { kind: "custom", C: Tesuri }, enter: "slide" },
    { id: "shoumei", cue: "Tiga", spec: { kind: "custom", C: Shoumei }, enter: "slide" },
    { id: "shitsuon", cue: "Empat", spec: { kind: "custom", C: Shitsuon }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    textIn: "right",
    rows: [
      { cue: "Dansa", jp: "[段差|だんさ]・[手|て]すり・[照明|しょうめい]・[室温|しつおん]", id: "beda tinggi, pegangan,\ncahaya, suhu", size: 52 },
      { cue: "Periksa", jp: "4つをチェック", id: "periksa keempatnya", size: 58, lead: 20 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: OOTSUKA,
    who: "[大塚|おおつか]さん",
    lines: ["[冬|ふゆ]、[大塚|おおつか]さんの[居間|いま]は", "[暖|あたた]かいですが、", "トイレはとても[寒|さむ]いです。"],
    ask: "どうしますか。",
    idLines: ["Musim dingin.", "Ruang duduk [大塚|おおつか]さん hangat,", "tetapi toiletnya sangat dingin.", "Apa yang tepat?"],
    askCue: "Apa",
    A: { jp: "トイレも[暖|あたた]める", id: "toiletnya juga dihangatkan", size: 34 },
    B: { jp: "[居間|いま]をもっと[暖|あたた]かくする", id: "ruang duduknya\ndibuat lebih panas lagi", size: 34 },
    bEnd: ["B", "lagi"],
    size: 34,
    answer: { letter: "A", why: "[部屋|へや]の[温度差|おんどさ]を[小|ちい]さく", whyId: "Perkecil beda suhu antarruangan" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video104 = withRtMin(makeUnitVideo(SPEC104));
export const calculateVideo104Metadata = makeMetadata(SPEC104);
