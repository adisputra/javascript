import React from "react";
import { AbsoluteFill } from "remotion";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, RAISED_SM, clayFill } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { BIG, Col, Dim, Fader, SubHead, op, withRtMin } from "./kit";

// Video 90 · 精神疾患① 統合失調症 (★★, kuis A, jawaban di layar). DRAFT: cues follow the script; check them against vo.json.
// No organ images. Respectful tone: no cracked heads, scary faces, dark shadows. Main visual: two equal clay columns,
// 陽性症状 (＋, boxes being added) and 陰性症状 (−, boxes fading). Same colour for both: ＋/− are not "good"/"bad".
// 6a/6b: the four response cards appear one by one with the narration.

/** quiz: 野口さん (calm, flat expression) */
const NOGUCHI: ClayPersonProps = { role: "elder", sex: "m", hair: "short", hairColor: "#8F857D", shirt: "#B7C2A8", smile: 0 };

// ---------- 3a: 1 in 100 ----------
const Dots: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ position: "absolute", left: 540 - 230, top: 400, width: 460, height: 460, borderRadius: 40, background: CLAY_BG, boxShadow: RAISED_SM }}>
    <svg width={460} height={460} style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: 100 }, (_, i) => {
        const x = 50 + (i % 10) * 40;
        const y = 50 + Math.floor(i / 10) * 40;
        const me = i === 56;
        return <circle key={i} cx={x} cy={y} r={me ? 16 : 13} fill={me ? O : "#CDBFB2"} opacity={me ? 0.3 + 0.7 * on : 1} />;
      })}
    </svg>
  </div>
);

// ---------- ＋ / − columns ----------
const COL_TOP = 372;
const COL_H = 250;
const PlusMinus: React.FC<{ active: "both" | "plus" | "minus"; addOn: number; fadeOn: number }> = ({ active, addOn, fadeOn }) => {
  const { od } = useTone();
  const col = (plus: boolean) => {
    const on = active === "both" || (plus ? active === "plus" : active === "minus");
    return (
      <div
        style={{
          flex: 1,
          minWidth: 0,
          height: COL_H,
          borderRadius: 30,
          background: on ? CLAY_EMPH : CLAY_BG,
          boxShadow: RAISED_SM,
          outline: on && active !== "both" ? `6px solid ${O}` : "none",
          outlineOffset: -6,
          padding: "14px 18px 20px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          gap: 16,
          ...op(on ? 1 : 0.45),
        }}
      >
        <div style={{ width: 92, height: 92, borderRadius: 46, background: clayFill(O), color: "#FFFFFF", fontSize: 70, fontWeight: 900, lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{plus ? "＋" : "−"}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
            <Jp text={plus ? "[陽性症状|ようせいしょうじょう]" : "[陰性症状|いんせいしょうじょう]"} kanaColor={INK} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {[0, 1, 2, 3].map((k) => {
              const o = plus ? (k < 3 ? 1 : addOn) : k < 2 ? 1 : 1 - 0.75 * fadeOn;
              return <div key={k} style={{ width: 34, height: 34, borderRadius: 10, background: k === 3 && plus ? O : CLAY_MUTED, opacity: o }} />;
            })}
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.15 }}>{plus ? "ada yang bertambah" : "ada yang berkurang"}</div>
        </div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: 60, top: COL_TOP, width: 900, display: "flex", gap: 14 }}>
      {col(true)}
      {col(false)}
    </div>
  );
};

// ---------- scene 1: about the illness ----------
const Intro: React.FC = () => {
  const cue = useCue();
  const on = useSpringAt(cue("Sekitar") - 4, 12);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[統合失調症|とうごうしっちょうしょう]" id="tidak langka, dan bisa pulih" />
      <Dots on={on} />
      <Col top={900} gap={18}>
        <Dim at={cue("Sekitar")} icon="people" jp="[約|やく]100[人|にん]に1[人|ひとり]" id="sekitar 1 dari 100 orang" size={48} />
        <Dim at={cue("pengobatan")} icon="heart" jp="[回復|かいふく]できる[病気|びょうき]" id={"dengan pengobatan,\nbanyak yang pulih dan hidup di masyarakat"} size={46} hl />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 2: symptoms ----------
const Gejala: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Yousei"), cue(["Contohnya", "genchou"]), cue(["Lalu", "mousou"]), cue("Kata"), cue("Insei"), cue(["Contohnya", "semangat"]), cue(["diri", "Ini"])];
  const addOn = useSpringAt(b[1] + 10, 14);
  const fadeOn = useSpringAt(b[5] + 10, 14);
  const CARD = COL_TOP + COL_H + 30;
  const step = (from: number, to: number | undefined, first: boolean, active: "both" | "plus" | "minus", head: React.ReactNode, cards: React.ReactNode) => (
    <Fader from={from} to={to} first={first}>
      <PlusMinus active={active} addOn={addOn} fadeOn={fadeOn} />
      {head}
      {cards}
    </Fader>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {step(
        b[0],
        b[1],
        true,
        "both",
        <SubHead jp="2つのグループ" id="gejalanya dibagi dua kelompok besar" />,
        <Col top={CARD + 70}>
          <Dim at={b[0] + 30} icon="question" jp="[陽性|ようせい]と[陰性|いんせい]" id="gejala yang bertambah dan yang berkurang" size={52} style={{ padding: "100px 28px 102px" }} />
        </Col>,
      )}
      {step(
        b[1],
        b[2],
        false,
        "plus",
        <SubHead jp="[陽性症状|ようせいしょうじょう]" id="muncul hal yang tadinya tidak ada" cue="Yousei" />,
        <Col top={CARD + 70}>
          <Dim at={b[1] + 20} icon="alert" jp="なかったものが[現|あらわ]れる" id="muncul hal yang tadinya tidak ada" size={50} hl style={{ padding: "100px 28px 102px" }} />
        </Col>,
      )}
      {step(
        b[2],
        b[3],
        false,
        "plus",
        <SubHead jp="[幻聴|げんちょう]" id="mendengar suara" cue={["Contohnya", "genchou"]} />,
        <Col top={CARD} gap={18}>
          <Dim at={b[2] + 10} icon="consult" jp="[他|ほか]の[人|ひと]に[聞|き]こえない[声|こえ]が[聞|き]こえる" id={"mendengar suara\nyang tidak didengar orang lain"} size={40} hl style={BIG} />
          <Dim at={cue("ejekan")} icon="consult" jp="[悪口|わるぐち]や[命令|めいれい]のことも" id="isinya bisa ejekan atau perintah" size={44} style={BIG} />
        </Col>,
      )}
      {step(
        b[3],
        b[4],
        false,
        "plus",
        <SubHead jp="[妄想|もうそう]" id="yakin pada hal yang tidak nyata" cue={["Lalu", "mousou"]} />,
        <Col top={CARD} gap={14}>
          <Dim at={b[3] + 10} icon="thought" jp="[本当|ほんとう]ではないことを[信|しん]じる" id="yakin pada hal yang tidak nyata" size={42} hl />
          <Dim at={cue("diawasi")} icon="eye" jp="「[見張|みは]られている」" id="“Saya diawasi”" size={44} />
          <Dim at={cue("Pikirannya")} icon="consult" jp="[話|はなし]がまとまらない" id="pembicaraannya melompat-lompat" size={44} />
        </Col>,
      )}
      {step(
        b[4],
        b[5],
        false,
        "plus",
        <SubHead jp="＋は「[良|よ]い」ではない" id="tanda ＋ bukan berarti bagus" cue="Kata" />,
        <Col top={CARD + 70}>
          <Dim at={b[4] + 20} icon="question" jp="＝[何|なに]かが[増|ふ]えている" id="artinya, ada sesuatu yang bertambah" size={50} hl style={{ padding: "100px 28px 102px" }} />
        </Col>,
      )}
      {step(
        b[5],
        b[6],
        false,
        "minus",
        <SubHead jp="[陰性症状|いんせいしょうじょう]" id="hal yang tadinya ada menjadi berkurang" cue="Insei" />,
        <Col top={CARD + 70}>
          <Dim at={b[5] + 20} icon="batteryLow" jp="あったものが[減|へ]る" id="hal yang tadinya ada menjadi berkurang" size={50} hl style={{ padding: "100px 28px 102px" }} />
        </Col>,
      )}
      {step(
        b[6],
        b[7],
        false,
        "minus",
        <SubHead jp="[陰性症状|いんせいしょうじょう]の[例|れい]" id="contohnya" cue={["Contohnya", "semangat"]} />,
        <Col top={CARD} gap={14}>
          <Dim at={b[6]} icon="batteryLow" jp="[意欲|いよく]の[低下|ていか]" id="semangat menurun" size={46} />
          <Dim at={cue("ekspresi")} icon="people" jp="[感情|かんじょう]が[乏|とぼ]しい" id="ekspresi wajah berkurang" size={46} />
          <Dim at={cue("mengurung")} icon="house" jp="[閉|と]じこもる" id="mengurung diri" size={46} />
        </Col>,
      )}
      {step(
        b[7],
        undefined,
        false,
        "minus",
        <SubHead jp="なまけではない" id="ini bukan malas" cue={["diri", "Ini"]} />,
        <Col top={CARD + 70}>
          <Dim at={cue("gejala")} icon="medical" jp="[症状|しょうじょう]です" id="ini gejala penyakit" size={60} hl style={{ padding: "100px 28px 102px" }} />
        </Col>,
      )}
    </AbsoluteFill>
  );
};

/** small note under the medicine cards */
const ObatNote: React.FC<{ at: number }> = ({ at }) => {
  const { od } = useTone();
  const t = useSpringAt(at + 15, 12);
  return <div style={{ fontSize: 30, fontWeight: 900, color: od, textAlign: "center", opacity: t }}>ada keluhan soal obat? laporkan ke perawat</div>;
};

// ---------- scene 3: how to respond ----------
const Taiou: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Soal")];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[声|こえ]の[話|はなし]を[聞|き]いたら" id="bila beliau bercerita tentang suara itu" size={58} />
        <Col top={390} gap={16}>
          <Dim at={cue("Jangan")} icon="consult" jp="[否定|ひてい]も[肯定|こうてい]もしない" id="jangan membantah, jangan mengiyakan" size={46} />
          <Dim at={cue("Misalnya")} icon="heart" jp="「それはつらいですね」" id="“Itu pasti berat, ya”" size={46} hl />
          <Dim at={cue("laporkan")} icon="people" jp="チームに[報告|ほうこく]" id="lalu laporkan kepada tim" size={46} />
          <Dim at={cue("berbahaya")} icon="alert" jp="[危険|きけん]な[命令|めいれい]の[声|こえ]→すぐ[報告|ほうこく]" id={"suara menyuruh hal berbahaya,\nsegera laporkan"} size={42} />
        </Col>
      </Fader>

      <Fader from={b[1]}>
        <SubHead jp="[薬|くすり]は[続|つづ]ける" id="soal obat" cue="Soal" />
        <Col top={440} gap={30}>
          <Dim at={cue("berhenti")} icon="pill" jp="[自己判断|じこはんだん]で[薬|くすり]をやめない" id={"jangan berhenti minum obat sendiri,\nwalaupun merasa sudah sehat"} size={46} hl style={{ padding: "100px 28px 102px" }} />
          <Dim at={cue("kambuh")} icon="alert" jp="[再発|さいはつ]の[危険|きけん]" id="penyakitnya bisa kambuh" size={50} style={{ padding: "100px 28px 102px" }} />
          <ObatNote at={cue("sehat")} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC90: UnitSpec = {
  num: 90,
  part: 1,
  series: "[精神疾患|せいしんしっかん]①",
  seriesId: "Gangguan Jiwa 1",
  stars: 2,
  dir: "v90",
  musicSec: 200,
  look: "clay",
  terms: ["tougou", "shicchoushou", "yousei", "insei", "Yousei", "Insei", "shoujou", "genchou", "mousou", "Noguchi-san"],
  spelling: [
    [/^Youseishoujou/, "Yousei shoujou"],
    [/^Inseishoujou/, "Insei shoujou"],
  ],
  merge: [["satu dari seratus", "1 dari 100"]],
  keep: ["tougou shicchoushou", "Yousei shoujou", "Insei shoujou", "1 dari 100", "Noguchi-san", "itu pasti berat, ya"],
  cover: { jp: "[誰|だれ]もいないのに、\n[声|こえ]が[聞|き]こえる", id: "Tidak ada orang,\ntetapi beliau mendengar suara", icons: ["question"] },
  hookCue: "Beliau",
  title: { cue: "Temanya", jp: "[統合失調症|とうごうしっちょうしょう]", id: "skizofrenia", icons: ["thought"], size: 76, cardLead: 30 },
  scenes: [
    { id: "intro", cue: "Penyakit", spec: { kind: "custom", C: Intro }, enter: "slide" },
    { id: "gejala", cue: "Gejalanya", spec: { kind: "custom", C: Gejala }, enter: "slide" },
    { id: "taiou", cue: "Bagaimana", spec: { kind: "custom", C: Taiou }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Yousei", jp: "[陽性|ようせい]：[現|あらわ]れる", id: "ada yang muncul", size: 46 },
      { cue: "Insei", jp: "[陰性|いんせい]：[減|へ]る", id: "ada yang berkurang", size: 46 },
      { cue: "Dampingi", jp: "[気持|きも]ちに[寄|よ]り[添|そ]う・[薬|くすり]は[続|つづ]ける", id: "dampingi perasaannya, obat tetap diminum", size: 38 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: NOGUCHI,
    avatarBadge: "house",
    who: "[野口|のぐち]さん",
    lines: ["[統合失調症|とうごうしっちょうしょう]の[野口|のぐち]さんは、", "[薬|くすり]で[声|こえ]が[聞|き]こえなくなりました。", "でも[最近|さいきん]、[部屋|へや]から[出|で]ず、", "[大好|だいす]きな[読書|どくしょ]もしません。"],
    ask: "[何|なに]が[考|かんが]えられますか。",
    idLines: ["Dengan obat, [野口|のぐち]さん tidak mendengar suara lagi.", "Tetapi akhir-akhir ini beliau diam di kamar", "dan tidak lagi membaca, padahal itu hobinya.", "Kemungkinannya apa?"],
    askCue: "Kemungkinannya",
    A: { jp: "[陰性症状|いんせいしょうじょう]。チームに[伝|つた]える", id: "gejala yang berkurang,\nsampaikan kepada tim", size: 38 },
    B: { jp: "[陽性症状|ようせいしょうじょう]。[新|あたら]しい[行動|こうどう]が[現|あらわ]れたから", id: "gejala yang bertambah,\nkarena muncul perilaku baru", size: 34 },
    bEnd: ["B", "baru"],
    size: 34,
    answer: { letter: "A", why: "[意欲|いよく]が[減|へ]る＝[陰性症状|いんせいしょうじょう]", whyId: "Yang berkurang adalah\nsemangat dan minatnya" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video90 = withRtMin(makeUnitVideo(SPEC90));
export const calculateVideo90Metadata = makeMetadata(SPEC90);
