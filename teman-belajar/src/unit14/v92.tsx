import React from "react";
import { AbsoluteFill } from "remotion";
import { useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { BIG, Col, Dim, Fader, SubHead, TileRow, op, withRtMin } from "./kit";

// Video 92 · 発達障害 ASD・ADHD・LD (★★, kuis A, jawaban di layar).
// Main visual: three equal clay cards (ASD, ADHD, LD) whose edges overlap a little (one person can have more than one).
// No puzzle pieces, no organ images. During the quiz no picture cards (the answer must not show).

/** quiz: 松田さん, adult */
const MATSUDA: ClayPersonProps = { role: "staff", sex: "m", hair: "short", hairColor: "#3E3530", shirt: "#A9BCC9", smile: 0.3 };

// ---------- three overlapping cards ----------
const TRIO_TOP = 372;
const Trio: React.FC<{ active: 0 | 1 | 2 }> = ({ active }) => {
  const { od } = useTone();
  const items = [
    { t: "ASD", s: "1" },
    { t: "ADHD", s: "2" },
    { t: "LD", s: "3" },
  ];
  return (
    <div style={{ position: "absolute", left: 60, top: TRIO_TOP, width: 900, height: 150 }}>
      {items.map((it, i) => {
        const on = i === active;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: i * 280,
              top: on ? 0 : 14,
              width: 340,
              height: on ? 150 : 122,
              borderRadius: 34,
              background: on ? CLAY_EMPH : CLAY_BG,
              boxShadow: RAISED_SM,
              outline: on ? `6px solid ${O}` : "none",
              outlineOffset: -6,
              zIndex: on ? 3 : 1 + (i === 1 ? 1 : 0),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: on ? 64 : 48,
              fontWeight: 900,
              color: on ? O : od,
              letterSpacing: 2,
              ...op(on ? 1 : 0.6),
            }}
          >
            {it.t}
          </div>
        );
      })}
    </div>
  );
};
const CARDS = TRIO_TOP + 150 + 40;

// ---------- scene 1: what it is ----------
const Dasar: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Penyebabnya")];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[発達障害|はったつしょうがい]とは" id="apa itu gangguan perkembangan" />
        <Col top={420} gap={30}>
          <Dim at={cue("otak")} icon="bulb" jp="[脳機能|のうきのう]の[障害|しょうがい]" id="cara kerja otak berbeda" size={54} style={{ padding: "100px 28px 102px" }} />
          <Dim at={cue("kecil")} icon="child" jp="[低年齢|ていねんれい]で[現|あらわ]れる" id="biasanya tampak sejak kecil" size={54} hl style={{ padding: "100px 28px 102px" }} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <SubHead jp="[原因|げんいん]と[気|き]づき" id="penyebab dan kapan disadari" cue="Penyebabnya" />
        <Col top={420} gap={30}>
          <Dim at={cue("mengasuh")} icon="family" jp="[育|そだ]て[方|かた]のせいではない" id={"bukan karena cara mengasuh,\nbukan karena anaknya nakal"} size={52} hl style={{ padding: "100px 28px 102px" }} />
          <Dim at={cue("dewasa")} icon="briefcase" jp="[大人|おとな]になって[気|き]づくことも" id={"ada yang baru menyadarinya\nsetelah dewasa dan bekerja"} size={50} style={{ padding: "100px 28px 102px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 2: ASD ----------
const Asd: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Sulit"), cue("Ucapan")];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]}>
        <Trio active={0} />
      </Fader>
      <SubHead jp="[自閉|じへい]スペクトラム[症|しょう]" id="gangguan spektrum autisme" size={58} />
      <Fader from={b[0]} to={b[1]} first>
        <Col top={CARDS + 40}>
          <Dim at={cue("disebut")} icon="doc" jp="＝[自閉症|じへいしょう]スペクトラム[障害|しょうがい]" id={"nama lain,\ndipakai juga di soal ujian"} size={44} style={{ padding: "70px 28px 72px" }} />
        </Col>
      </Fader>
      <Fader from={b[1]} to={b[2]}>
        <Col top={CARDS} gap={24}>
          <Dim at={b[1]} icon="people" jp="[気持|きも]ちを[読|よ]み[取|と]りにくい" id={"sulit membaca perasaan orang,\nsulit menjalin hubungan"} size={46} style={{ padding: "50px 28px 52px" }} />
          <Dim at={cue("terpaku")} icon="calendar" jp="こだわりが[強|つよ]い" id={"sangat terpaku pada kebiasaan\natau minat tertentu"} size={48} hl style={{ padding: "50px 28px 52px" }} />
        </Col>
      </Fader>
      <Fader from={b[2]}>
        <Col top={CARDS} gap={14}>
          <Dim at={b[2]} icon="consult" jp="[言葉|ことば]どおりに[受|う]け[取|と]る" id="candaan atau sindiran sulit ditangkap" size={44} />
          <Dim at={cue("Perubahan")} icon="alert" jp="[急|きゅう]な[変化|へんか]が[不安|ふあん]" id="cemas bila ada perubahan mendadak" size={44} />
          <Dim at={cue("peka")} icon="body" jp="[音|おと]・におい・[触|ふ]れられることに[敏感|びんかん]" id="peka terhadap suara, bau, atau sentuhan" size={40} />
          <Dim at={cue("sebelum")} icon="handSign" jp="[触|ふ]れる[前|まえ]に[声|こえ]をかける" id="sebelum menyentuh, beri tahu dulu" size={44} hl />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 3: ADHD ----------
const Adhd: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Ada"), cue("Misalnya")];
  const f = useSpringAt(cue("fokus") - 4, 10);
  const d = useSpringAt(cue("diam") - 4, 10);
  const s = useSpringAt(cue("bertindak") - 4, 10);
  const active = [f > 0.5 ? 0 : -1, d > 0.5 ? 1 : -1, s > 0.5 ? 2 : -1].filter((x) => x >= 0);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Trio active={1} />
      <SubHead jp="[注意欠如|ちゅういけつじょ]・[多動症|たどうしょう]" id="sulit fokus, sulit diam, impulsif" size={58} />
      <Fader from={b[0]} to={b[1]} first>
        <Col top={CARDS + 40}>
          <Dim at={b[0] + 20} icon="doc" jp="＝[注意欠陥|ちゅういけっかん]・[多動性障害|たどうせいしょうがい]" id="nama lama" size={42} style={{ padding: "70px 28px 72px" }} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <TileRow
          top={CARDS}
          height={280}
          jpSize={34}
          active={active}
          items={[
            { icon: "thought", jp: "[不注意|ふちゅうい]", id: "sulit fokus" },
            { icon: "run", jp: "[多動性|たどうせい]", id: "sulit diam" },
            { icon: "alert", jp: "[衝動性|しょうどうせい]", id: "bertindak sebelum\nberpikir" },
          ]}
        />
      </Fader>
      <Fader from={b[2]}>
        <Col top={CARDS + 320}>
          <Dim at={b[2]} icon="box" jp="[忘|わす]れ[物|もの]・[話|はなし]をさえぎる" id="sering lupa barang, memotong pembicaraan" size={44} hl style={BIG} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 4: LD ----------
const Ld: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Jebakannya")];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Trio active={2} />
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[学習障害|がくしゅうしょうがい]（[限局性学習症|げんきょくせいがくしゅうしょう]）" id="gangguan belajar" size={50} />
      </Fader>
      <Fader from={b[1]}>
        <SubHead jp="ひっかけ" id="jebakannya" cue="Jebakannya" size={58} />
      </Fader>
      <Col top={CARDS} gap={24}>
        <Dim at={cue("Sulit")} icon="doc" jp="[読|よ]む・[書|か]く・[計算|けいさん]の[一部|いちぶ]が[苦手|にがて]" id={"sulit membaca, menulis,\natau berhitung"} size={44} style={{ padding: "90px 28px 92px" }} />
        <Dim at={cue("kecerdasan")} icon="bulb" jp="[全体的|ぜんたいてき]な[知的発達|ちてきはったつ]の[遅|おく]れはない" id="kecerdasan umumnya tidak tertinggal" size={42} hl style={{ padding: "90px 28px 92px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 5: how to help ----------
const Bantu: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[伝|つた]え[方|かた]の[工夫|くふう]" id="cara membantu" />
      <Col top={420} gap={24}>
        <Dim at={cue("pakai")} icon="consult" jp="[具体的|ぐたいてき]で[短|みじか]い[言葉|ことば]" id="kalimat pendek dan jelas" size={50} style={{ padding: "64px 28px 66px" }} />
        <Dim at={cue("tunjukkan")} icon="doc" jp="[見|み]てわかる[方法|ほうほう]" id="tunjukkan dengan gambar atau tulisan" size={50} hl style={{ padding: "64px 28px 66px" }} />
        <Dim at={cue("pilih")} icon="house" jp="[静|しず]かな[環境|かんきょう]" id="pilih tempat yang tenang" size={50} style={{ padding: "64px 28px 66px" }} />
      </Col>
    </AbsoluteFill>
  );
};

export const SPEC92: UnitSpec = {
  num: 92,
  part: 1,
  series: "[発達障害|はったつしょうがい]",
  seriesId: "Gangguan Perkembangan",
  stars: 2,
  dir: "v92",
  musicSec: 200,
  look: "clay",
  terms: ["hattatsu", "shougai", "jihei", "supekutoramu", "shou", "gakushuu", "Matsuda-san"],
  spelling: [],
  merge: [
    ["ei esu di", "ASD"],
    ["ei di eichi di", "ADHD"],
    ["eru di", "LD"],
    ["jam dua", "jam 2"],
    ["jam empat", "jam 4"],
  ],
  keep: ["hattatsu shougai", "jihei supekutoramu shou", "gakushuu shougai", "Matsuda-san", "jam 2", "jam 4"],
  cover: { jp: "「[適当|てきとう]に[片|かた]づけて」\n…[適当|てきとう]って？", size: 70, id: "“Tolong rapikan secukupnya.”\nSecukupnya itu seberapa?", icons: ["question"] },
  hookCue: "Tolong",
  title: { cue: "Temanya", jp: "[発達障害|はったつしょうがい]", id: "ASD・ADHD・LD", icons: ["bulb"], size: 76, cardLead: 30 },
  scenes: [
    { id: "dasar", cue: "Ini", spec: { kind: "custom", C: Dasar }, enter: "slide" },
    { id: "asd", cue: "Pertama", spec: { kind: "custom", C: Asd }, enter: "slide" },
    { id: "adhd", cue: "Kedua", spec: { kind: "custom", C: Adhd }, enter: "slide" },
    { id: "ld", cue: "Ketiga", spec: { kind: "custom", C: Ld }, enter: "fade" },
    { id: "bantu", cue: "Cara", spec: { kind: "custom", C: Bantu }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "ASD", jp: "ASD：[対人関係|たいじんかんけい]・こだわり", id: "hubungan sosial, terpaku", size: 44 },
      { cue: "ADHD", jp: "ADHD：[不注意|ふちゅうい]・[多動|たどう]・[衝動|しょうどう]", id: "fokus, diam, menahan diri", size: 44 },
      { cue: "LD", jp: "LD：[読|よ]む・[書|か]く・[計算|けいさん]", id: "membaca, menulis, berhitung", size: 44 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: MATSUDA,
    avatarBadge: "house",
    who: "[松田|まつだ]さん",
    lines: ["[自閉|じへい]スペクトラム[症|しょう]の[松田|まつだ]さんは、", "[毎日|まいにち]2[時|じ]に[散歩|さんぽ]します。", "[今日|きょう]は4[時|じ]に[変|か]わりました。", "[松田|まつだ]さんは[不安|ふあん]そうです。"],
    ask: "どう[伝|つた]えますか。",
    idLines: ["[松田|まつだ]さん adalah orang dengan ASD.", "Setiap hari beliau jalan-jalan jam 2.", "Hari ini diubah ke jam 4, dan beliau tampak cemas.", "Bagaimana cara menyampaikannya?"],
    askCue: "Bagaimana",
    A: { jp: "[予定表|よていひょう]に「4[時|じ] [散歩|さんぽ]」と[書|か]いて[見|み]せる", id: "menulis “jam 4, jalan-jalan” di jadwal,\nlalu menunjukkannya", size: 34 },
    B: { jp: "「あとで[行|い]くから[大丈夫|だいじょうぶ]」と[何度|なんど]も[言|い]う", id: "berkali-kali berkata,\n“Tenang, nanti kita jalan-jalan”", size: 34 },
    bEnd: ["B", "jalan-jalan"],
    size: 34,
    answer: { letter: "A", why: "[時間|じかん]を[見|み]える[形|かたち]で[伝|つた]える", whyId: "Jam yang jelas dan terlihat\nmembantu beliau tenang" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video92 = withRtMin(makeUnitVideo(SPEC92));
export const calculateVideo92Metadata = makeMetadata(SPEC92);

