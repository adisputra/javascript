import React from "react";
import { AbsoluteFill } from "remotion";
import { useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { BIG, Col, Dim, Fader, L, Lbl, SubHead, W, withRtMin } from "./kit";

// Video 91 · 精神疾患② うつ病・双極性障害・依存症 (★★, kuis B, jawaban di layar). DRAFT: cues follow the script;
// check them against vo.json. No organ images. 4b (wish to disappear): soft speech balloon / consult icon only,
// lines appear one by one; nothing about events, tools or places. 6a/6b: a clay wave (躁 up, うつ down, repeating).
// 7a: a plain glass, no brand. The wave is never shown during the quiz.

/** quiz: 武田さん */
const TAKEDA: ClayPersonProps = { role: "elder", sex: "m", hair: "short", hairColor: "#BDB6AE", shirt: "#C9B48E", smile: 0.6 };

const Panel: React.FC<{ top?: number; height?: number; children: React.ReactNode }> = ({ top = 390, height = 330, children }) => (
  <div style={{ position: "absolute", left: L, top, width: W, height, borderRadius: 32, background: CLAY_BG, boxShadow: RAISED_SM, overflow: "hidden" }}>{children}</div>
);

// ---------- 3b: heavier in the morning, lighter in the evening ----------
const DayCurve: React.FC<{ on: number }> = ({ on }) => {
  const { od } = useTone();
  const w = W;
  const h = 330;
  const x0 = 110;
  const x1 = w - 60;
  const yb = h - 80;
  return (
    <Panel>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <g stroke={CLAY_MUTED} strokeWidth={5} strokeLinecap="round" fill="none">
          <line x1={x0} y1={40} x2={x0} y2={yb} />
          <line x1={x0} y1={yb} x2={x1} y2={yb} />
        </g>
        <path d={`M${x0 + 20} ${yb - 30} C${x0 + 200} ${yb - 40} ${x0 + 330} ${yb - 120} ${x1 - 30} ${70}`} stroke={O} strokeWidth={14} strokeLinecap="round" fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - on)} />
      </svg>
      <Lbl jp="[気分|きぶん]" style={{ left: 20, top: 30 }} size={28} color={od} />
      <Lbl jp="[朝|あさ]" style={{ left: x0 + 10, top: yb + 10 }} size={32} />
      <Lbl jp="[夕方|ゆうがた]" style={{ left: x1 - 110, top: yb + 10 }} size={32} />
    </Panel>
  );
};

// ---------- 6a/6b: mood wave ----------
const Wave: React.FC<{ on: number; manic: number }> = ({ on, manic }) => {
  const w = W;
  const h = 360;
  const mid = 185;
  const amp = 80;
  const x0 = 40;
  const x1 = w - 40;
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const x = x0 + ((x1 - x0) * i) / 120;
    const y = mid - amp * Math.sin((i / 120) * Math.PI * 4);
    pts.push(`${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const peakX = x0 + (x1 - x0) / 8;
  const troughX = x0 + ((x1 - x0) * 3) / 8;
  return (
    <Panel height={h}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={x0} y1={mid} x2={x1} y2={mid} stroke={CLAY_MUTED} strokeWidth={4} strokeDasharray="12 10" />
        <path d={pts.join(" ")} stroke={O} strokeWidth={14} strokeLinecap="round" fill="none" strokeDasharray={2200} strokeDashoffset={2200 * (1 - on)} />
        <circle cx={peakX} cy={mid - amp} r={30} fill="none" stroke={O} strokeWidth={7} opacity={manic} />
      </svg>
      <Lbl jp="[躁|そう]" style={{ left: peakX + 56, top: mid - amp - 84 }} size={36} color={O} />
      <Lbl jp="うつ" style={{ left: troughX, top: mid + amp + 14, transform: "translateX(-50%)" }} size={36} />
    </Panel>
  );
};

// ---------- 7a: plain glass ----------
const Glass: React.FC = () => (
  <div style={{ position: "absolute", left: 540 - 120, top: 390, width: 240, height: 300, borderRadius: 40, background: CLAY_BG, boxShadow: RAISED_SM }}>
    <svg width={240} height={300} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d="M62 60 L178 60 L162 250 Q160 262 148 262 L92 262 Q80 262 78 250 Z" fill="#FFFFFF" stroke="#BFB2A5" strokeWidth={6} strokeLinejoin="round" />
      <path d="M70 140 L170 140 L162 250 Q160 262 148 262 L92 262 Q80 262 78 250 Z" fill="#E9C98F" opacity={0.7} />
    </svg>
  </div>
);

// ---------- scene 1: depression ----------
const Utsu: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Ada"), cue("Pada")];
  const curve = useSpringAt(cue("Pagi") - 4, 30);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="うつ[病|びょう]" id="depresi" />
        <Col top={390} gap={16}>
          <Dim at={cue("murung")} icon="moon" jp="[気分|きぶん]が[落|お]ち[込|こ]む" id="sangat murung" size={46} />
          <Dim at={cue("kehilangan")} icon="thought" jp="[興味|きょうみ]がなくなる" id="kehilangan minat pada hal yang disukai" size={46} />
          <Dim at={cue("Susah")} icon="moon" jp="[眠|ねむ]れない・[食|た]べられない" id="susah tidur, tidak nafsu makan" size={44} />
          <Dim at={cue("menyalahkan")} icon="consult" jp="[自分|じぶん]を[責|せ]める" id="sering menyalahkan diri sendiri" size={46} />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[一日|いちにち]の[波|なみ]" id="ada pola yang sering terlihat" cue="Ada" />
        <DayCurve on={curve} />
        <Col top={760}>
          <Dim at={cue("Pagi")} icon="sun" jp={"[朝|あさ]がつらく、\n[夕方|ゆうがた]に[楽|らく]になることが[多|おお]い"} id={"sering berat di pagi hari,\nlebih ringan di sore hari"} size={40} hl style={{ padding: "50px 28px 52px" }} />
        </Col>
      </Fader>

      <Fader from={b[2]}>
        <SubHead jp="[高齢者|こうれいしゃ]のうつ" id="pada lansia, mudah terlewat" cue="Pada" />
        <Col top={420} gap={24}>
          <Dim at={cue("mudah")} icon="alert" jp="[見逃|みのが]されやすい" id="depresi pada lansia mudah terlewat" size={52} style={{ padding: "80px 28px 82px" }} />
          <Dim at={cue("dikeluhkan")} icon="body" jp="[体|からだ]の[不調|ふちょう]・[物忘|ものわす]れの[訴|うった]え" id={"yang dikeluhkan sering badan sakit,\natau mudah lupa"} size={46} hl style={{ padding: "80px 28px 82px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 2: how to be with the person ----------
const Dampingi: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue(["istirahat", "Bila"])];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[寄|よ]り[添|そ]い[方|かた]" id="cara mendampingi" />
        <Col top={420} gap={24}>
          <Dim at={cue("jangan")} icon="consult" jp="[励|はげ]まさない" id="jangan mendesak beliau untuk bersemangat" size={52} style={BIG} />
          <Dim at={cue("ikuti")} icon="heart" jp="[本人|ほんにん]のペースで" id="dengarkan, ikuti kecepatannya" size={52} hl style={BIG} />
          <Dim at={cue("istirahat")} icon="moon" jp="[休養|きゅうよう]をとる" id="beri waktu untuk istirahat" size={52} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[1]}>
        <SubHead jp="こんな[言葉|ことば]を[聞|き]いたら" id="bila beliau berkata seperti ini" cue={["istirahat", "Bila"]} size={58} />
        <Col top={420} gap={24}>
          <Dim at={cue("ingin")} icon="consult" jp="「[消|き]えてしまいたい」" id={"“Ingin menghilang saja”\njangan dianggap bercanda"} size={48} style={BIG} />
          <Dim at={cue(["bercanda", "Dengarkan"])} icon="heart" jp="[落|お]ち[着|つ]いて[聴|き]く・そばにいる" id={"dengarkan dengan tenang,\njangan tinggalkan beliau sendirian"} size={44} style={BIG} />
          <Dim at={cue("segera")} icon="people" jp="すぐ[報告|ほうこく]・[一人|ひとり]で[抱|かか]えない" id={"segera laporkan,\njangan dipendam sendiri"} size={44} hl style={BIG} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 3: bipolar ----------
const Soukyoku: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Suasana"), cue(["kali", "Saat"])];
  const wave = useSpringAt(b[1] - 4, 40);
  const manic = useSpringAt(b[2] - 4, 12);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[双極性障害|そうきょくせいしょうがい]" id="gangguan bipolar" />
        <Col top={480} gap={30}>
          <Dim at={b[0] + 20} icon="moodWave" jp="[気分|きぶん]の[上|あ]がり[下|さ]がりが[大|おお]きい" id="naik-turun suasana hati sangat besar" size={48} hl style={{ padding: "100px 28px 102px" }} />
          <Dim at={b[0] + 40} icon="moodWave" jp="[双極症|そうきょくしょう]ともいう" id="nama lainnya" size={48} style={{ padding: "60px 28px 62px" }} />
        </Col>
      </Fader>

      <Fader from={b[1]}>
        <Wave on={wave} manic={manic} />
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[気分|きぶん]の[波|なみ]" id="suasana hati naik dan turun" cue="Suasana" />
        <Col top={790}>
          <Dim at={cue("berulang")} icon="moodWave" jp="[躁|そう]とうつを[繰|く]り[返|かえ]す" id={"terlalu tinggi, lalu sangat rendah,\nberulang kali"} size={46} hl style={{ padding: "50px 28px 52px" }} />
        </Col>
      </Fader>

      <Fader from={b[2]}>
        <SubHead jp="[躁状態|そうじょうたい]" id="saat suasana hati naik" cue={["kali", "Saat"]} />
        <Col top={790} gap={14}>
          <Dim at={cue("kurang")} icon="sun" jp="[寝|ね]なくても[元気|げんき]" id="kurang tidur, tetap bertenaga" size={44} />
          <Dim at={cue("Bicaranya")} icon="consult" jp="よくしゃべる" id="banyak bicara" size={44} />
          <Dim at={cue("uangnya")} icon="coin" jp="お[金|かね]を[使|つか]いすぎる" id="uangnya cepat habis" size={44} hl />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 4: alcohol dependence ----------
const Izon: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue(["lemah", "Saat"])];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="アルコール[依存症|いぞんしょう]" id="ketergantungan alkohol" />
        <Glass />
        <Col top={740} gap={22}>
          <Dim at={b[0] + 20} icon="glass" jp="お[酒|さけ]をやめられない" id="tidak bisa berhenti minum alkohol" size={50} style={BIG} />
          <Dim at={cue("penyakit")} icon="heart" jp="[意志|いし]の[弱|よわ]さではなく[病気|びょうき]" id="penyakit, bukan karena kemauannya lemah" size={44} hl style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[1]}>
        <SubHead jp="[離脱症状|りだつしょうじょう]" id="gejala putus alkohol" cue={["lemah", "Saat"]} />
        <Col top={420} gap={24}>
          <Dim at={cue("ridatsu")} icon="alert" jp="お[酒|さけ]が[抜|ぬ]けるときに[出|で]る" id="muncul saat alkohol keluar dari tubuh" size={46} style={BIG} />
          <Dim at={cue("Tangan")} icon="body" jp="[手|て]の[震|ふる]え・[汗|あせ]・[不眠|ふみん]" id="tangan gemetar, berkeringat, susah tidur" size={46} hl style={BIG} />
          <Dim at={cue("gelas")} icon="alert" jp="[一杯|いっぱい]で[再発|さいはつ]することも" id="satu gelas saja bisa membuatnya kambuh" size={46} style={BIG} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC91: UnitSpec = {
  num: 91,
  part: 2,
  series: "[精神疾患|せいしんしっかん]②",
  seriesId: "Gangguan Jiwa 2",
  stars: 2,
  dir: "v91",
  musicSec: 200,
  look: "clay",
  terms: ["seishin", "shikkan", "utsubyou", "soukyokusei", "shougai", "soujoutai", "arukooru", "izonshou", "ridatsu", "shoujou", "Takeda-san"],
  spelling: [
    [/^seishing/, "seishin"],
    [/^shikkang/, "shikkan"],
    [/^izongshou/, "izonshou"],
  ],
  merge: [],
  keep: ["seishin shikkan", "soukyokusei shougai", "arukooru izonshou", "ridatsu shoujou", "Takeda-san", "ayo, semangat", "jangan didesak"],
  cover: { jp: "「がんばって！」が、\nつらくさせることも", size: 70, id: "“Semangat!” bisa membuat\nbeliau makin tertekan", icons: ["question"] },
  hookCue: "Ayo",
  title: { cue: "Temanya", jp: "うつ[病|びょう]・[双極性障害|そうきょくせいしょうがい]・[依存症|いぞんしょう]", id: "depresi, bipolar,\nketergantungan", icons: ["heart"], size: 46, cardLead: 30 },
  scenes: [
    { id: "utsu", cue: "Pertama", spec: { kind: "custom", C: Utsu }, enter: "slide" },
    { id: "dampingi", cue: "Cara", spec: { kind: "custom", C: Dampingi }, enter: "slide" },
    { id: "soukyoku", cue: "Kedua", spec: { kind: "custom", C: Soukyoku }, enter: "slide" },
    { id: "izon", cue: "Ketiga", spec: { kind: "custom", C: Izon }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Depresi", jp: "うつ[病|びょう]：[励|はげ]まさず、ペースに[合|あ]わせる", id: "depresi: jangan didesak, ikuti kecepatannya", size: 38 },
      { cue: "Ketergantungan", jp: "[依存症|いぞんしょう]：[意志|いし]ではなく[病気|びょうき]", id: "penyakit, bukan soal kemauan", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: TAKEDA,
    avatarBadge: "coin",
    who: "[武田|たけだ]さん",
    lines: ["[武田|たけだ]さんは[先月|せんげつ]まで、", "とても[落|お]ち[込|こ]んでいました。", "[今週|こんしゅう]はほとんど[寝|ね]ずに[話|はな]し[続|つづ]け、", "[高|たか]い[買|か]い[物|もの]を[何度|なんど]もしています。"],
    ask: "どう[考|かんが]えますか。",
    idLines: ["Sampai bulan lalu, [武田|たけだ]さん sangat murung.", "Minggu ini hampir tidak tidur, terus berbicara,", "dan berkali-kali membeli barang mahal.", "Bagaimana menurutmu?"],
    askCue: "Bagaimana",
    A: { jp: "[元気|げんき]になった。うつが[治|なお]った", id: "bersemangat lagi, depresinya sembuh", size: 36 },
    B: { jp: "[躁状態|そうじょうたい]かもしれない。[報告|ほうこく]する", id: "mungkin fase naik, jadi laporkan", size: 36 },
    bEnd: ["B", "dilaporkan"],
    size: 34,
    answer: { letter: "B", why: "[寝|ね]ずに[元気|げんき]すぎる＝[躁|そう]かも", whyId: "Terlalu bertenaga\nbelum tentu sembuh" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video91 = withRtMin(makeUnitVideo(SPEC91));
export const calculateVideo91Metadata = makeMetadata(SPEC91);
