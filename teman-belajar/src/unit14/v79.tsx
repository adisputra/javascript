import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { Cue, UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Head, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";
import { CLAY_EMPH, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { StepFlow } from "../components/materi/StepPills";
import { At, Balloon, PCard, Pages, Stage, still } from "./v77";

// Video 79 · 記録② · 報告・連絡・相談と個人情報 (★★★, kuis A, jawaban di layar). Unit 15 engine, look "clay", closing "site".
// Scene "hrs": bar 報告 → 連絡 → 相談 stays; heading + cards of each step fade out before the next fade in.
// 近藤さん: wheelchair, smiling, orange circle on the elbow (no wound). Quiz: 原田さん (staff, own hair/colour) + phone badge,
// the caller is not drawn. Furigana ≥ 18 px (RT_MIN). No purple/pink. Content stays above the subtitle (y < 1350).

const L = SAFE.left;
const W = SAFE_WIDTH;

const KONDOU: ClayPersonProps = { role: "elder", sex: "m", hair: "short", hairColor: "#D9D5D0", glasses: true, shirt: "#9DB4C8", pants: "#7E8C99", pose: "wheelchair", smile: 1, elbowMark: "right" };
const S1: ClayPersonProps = { role: "staff", sex: "f", hair: "short", hairColor: "#6B4A33", shirt: "#93B5A0", pants: "#5B6470" };
const S2: ClayPersonProps = { role: "staff", sex: "m", hair: "short", shirt: "#6F8FAF", pants: "#4A4E57" };
/** leader / atasan */
const LEAD: ClayPersonProps = { role: "staff", sex: "m", hair: "side", hairColor: "#5A3D2B", shirt: "#E2CFAE", pants: "#6B5E57", glasses: true };
/** quiz: 原田さん */
const HARADA: ClayPersonProps = { role: "staff", sex: "f", hair: "bun", hairColor: "#2E2622", shirt: "#5E8C8A" };

// ---------- helpers ----------
const Fader: React.FC<{ from: number; to?: number; first?: boolean; children: React.ReactNode }> = ({ from, to, first, children }) => {
  const frame = useCurrentFrame();
  const fin = first ? 1 : interpolate(frame, [from - 4, from + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fout = to === undefined ? 1 : interpolate(frame, [to - 14, to - 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = Math.min(fin, fout);
  if (o <= 0) return null;
  return <AbsoluteFill style={o < 1 ? { opacity: o } : undefined}>{children}</AbsoluteFill>;
};
const SubHead: React.FC<{ jp: string; id: string; cue: Cue; size?: number }> = ({ jp, id, cue, size = 72 }) => <Head head={{ jp, id, cue, size }} />;
const TOP = 490;
const Cards: React.FC<{ top?: number; children: React.ReactNode; gap?: number }> = ({ top = TOP, children, gap = 18 }) => (
  <div style={{ position: "absolute", top, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
);

/** clay door (bottom at y 0) */
const Door: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-70} y={-330} width={140} height={330} rx={16} fill="#D9AE7C" />
    <rect x={-56} y={-316} width={112} height={316} rx={12} fill="#E6C08F" />
    <rect x={30} y={-170} width={14} height={44} rx={7} fill="#8A6E58" />
  </g>
);

// ---------- 3a–5b: 報告・連絡・相談 ----------
const Step1: React.FC = () => {
  const cue = useCue();
  const ex = cue("Contohnya");
  const fact = useSpringAt(cue(["Contohnya", "kanan"]) - 4, 14);
  const guess = useSpringAt(cue(["Contohnya", "Dugaan"]) - 4, 14);
  const stage = useSpringAt(ex - 4, 14);
  return (
    <>
      <SubHead jp="① [報告|ほうこく]" id="melapor" cue="Pertama" />
      <Pages
        top={TOP}
        pages={[
          {
            at: 0,
            el: (
              <>
                <At at={cue("Pertama") + 6} icon="clipboard" jp="[指示|しじ]した[人|ひと]や[上司|じょうし]へ" id="kepada pemberi tugas atau atasan" size={44} />
                <At at={cue("Kecelakaan")} icon="alert" jp="[事故|じこ]・トラブル・[苦情|くじょう] → すぐに" id="kecelakaan, masalah, keluhan → segera" size={42} hl />
                <At at={cue("kesimpulan")} icon="scale" jp={"[結論|けつろん]から[話|はな]す\n[事実|じじつ]と[推測|すいそく]を[分|わ]ける"} id="mulai dari kesimpulan, pisahkan fakta dan dugaan" size={42} />
              </>
            ),
          },
          {
            at: ex,
            el: (
              <>
                <Stage
                  h={400}
                  scale={1}
                  back={<Door x={80} />}
                  figs={[
                    { x: 250, p: { ...KONDOU, facing: 1 }, t: stage },
                    { x: 560, p: { ...S1, facing: 1, hand: "point" }, t: stage },
                    { x: 770, p: { ...LEAD, facing: -1, hand: "clipboard" }, t: stage },
                  ]}
                />
                <PCard t={fact} icon="magnifier" jp="[事実|じじつ]：[右|みぎ]ひじがドアに[当|あ]たり、[赤|あか]い" id="fakta: siku kanan terbentur pintu, merah" size={38} hl />
                <PCard t={guess} icon="thought" jp="[推測|すいそく]：[車|くるま]いすがドアに[近|ちか]すぎた？" id="dugaan: kursi roda terlalu dekat pintu?" size={38} />
              </>
            ),
          },
        ]}
      />
    </>
  );
};

const Step2: React.FC = () => {
  const cue = useCue();
  const st = useSpringAt(cue(["Kedua", "Misalnya"]) - 4, 14);
  const say = useSpringAt(cue(["Kedua", "minta"]) - 4, 12);
  return (
    <>
      <SubHead jp="② [連絡|れんらく]" id="memberi kabar" cue="Kedua" />
      <Cards>
        <At at={cue(["Kedua", "renraku"])} icon="envelope" jp="[必要|ひつよう]な[人|ひと]に、[自分|じぶん]から" id="kepada yang perlu tahu, atas inisiatif sendiri" size={44} hl />
        <At at={cue(["Kedua", "Misalnya"])} icon="people" jp="[次|つぎ]の[勤務|きんむ]の[人|ひと]へ" id="ke shift berikutnya" size={44} />
        <Stage
          h={470}
          ground={st > 0.02}
          style={{ marginTop: 10 }}
          figs={[
            { x: 160, p: { ...S1, facing: 1, hand: "point" }, t: st },
            { x: 720, p: { ...S2, facing: -1, hand: "clipboard" }, t: st },
          ]}
        >
          <Balloon t={say} x={250} y={0} w={240} jp={"ひじの[様子|ようす]を\n[見|み]てください"} id={"Mohon amati\nsiku beliau"} size={38} />
        </Stage>
      </Cards>
    </>
  );
};

const Step3: React.FC = () => {
  const cue = useCue();
  const st = useSpringAt(cue(["Ketiga", "soudan"]) - 4, 14);
  const say = useSpringAt(cue(["Ketiga", "Misalnya"]) + 4, 12);
  return (
    <>
      <SubHead jp="③ [相談|そうだん]" id="meminta saran" cue="Ketiga" />
      <Cards>
        <At at={cue(["Ketiga", "Siapkan"])} icon="consult" jp="[自分|じぶん]の[考|かんが]えを[持|も]ってから" id="siapkan pikiranmu dulu" size={44} hl />
        <Stage
          h={470}
          ground={st > 0.02}
          style={{ marginTop: 30 }}
          figs={[
            { x: 150, p: { ...S1, facing: 1, hand: "wave" }, t: st },
            { x: 780, p: { ...LEAD, facing: -1 }, t: st },
          ]}
        >
          <Balloon t={say} x={240} y={-24} w={300} jp={"ドアを[広|ひろ]く[開|あ]けてから\n[通|とお]ろうと[思|おも]います。\nいかがでしょうか"} id={"Saya buka pintu\nlebih lebar dulu,\nbagaimana menurut Anda?"} size={32} />
        </Stage>
        <At at={cue(["Ketiga", "ragu"])} icon="people" jp="[一人|ひとり]で[抱|かか]えこまない" id="jangan memendam sendirian" size={44} />
      </Cards>
    </>
  );
};

const STEPS = ["[報告|ほうこく]", "[連絡|れんらく]", "[相談|そうだん]"];
const Hrs: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b = [cue("Pertama"), cue("Kedua"), cue("Ketiga")];
  const a = useSpringAt(-4, 14);
  let active = 0;
  b.forEach((f, i) => {
    if (frame >= f - 4) active = i;
  });
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 370, left: 0, width: 1080 - 48, ...still({ opacity: Math.min(1, a * 1.6) }, a) }}>
        <StepFlow steps={STEPS} active={active} height={96} fontSize={42} />
      </div>
      <Fader from={b[0]} to={b[1]} first>
        <Step1 />
      </Fader>
      <Fader from={b[1]} to={b[2]}>
        <Step2 />
      </Fader>
      <Fader from={b[2]}>
        <Step3 />
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- 6a–6d: 個人情報 ----------
const Chip: React.FC<{ at: number; jp: string; id: string }> = ({ at, jp, id }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <div style={{ ...still({ opacity: Math.min(1, t * 1.6), scale: String(0.7 + 0.3 * t) }, t), opacity: t > 0.02 ? undefined : 0, background: CLAY_EMPH, boxShadow: RAISED_SM, borderRadius: 30, padding: "4px 10px 10px", textAlign: "center" }}>
      <TextPair jp={jp} id={id} size={44} idSize={28} align="center" />
    </div>
  );
};
const Kojin: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[個人情報|こじんじょうほう]を[守|まも]る", id: "menjaga informasi pribadi", size: 72 }} />
      <Pages
        top={400}
        pages={[
          {
            at: 0,
            el: (
              <>
                <At at={cue("kojin")} icon="card" jp="[個人情報|こじんじょうほう]" id="informasi pribadi" size={48} hl />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <Chip at={cue("Nama")} jp="[名前|なまえ]" id="nama" />
                  <Chip at={cue("alamat")} jp="[住所|じゅうしょ]" id="alamat" />
                  <Chip at={cue("riwayat")} jp="[病歴|びょうれき]" id="riwayat penyakit" />
                  <Chip at={cue("foto")} jp="[写真|しゃしん]" id="foto" />
                </div>
                <At at={cue("pihak")} icon="contractOk" jp="[外部|がいぶ]の[人|ひと]に[伝|つた]える → [先|さき]に[本人|ほんにん]の[同意|どうい]" id="ke pihak luar → persetujuan beliau dulu" size={38} hl />
                <At
                  at={cue("darurat")}
                  icon="medical"
                  jp={"[例外|れいがい]の[例|れい]：[緊急時|きんきゅうじ]で、[同意|どうい]を[得|え]るのが\n[難|むずか]しいとき → [救急隊員|きゅうきゅうたいいん]へ"}
                  id="contoh pengecualian: darurat dan izin sulit didapat → ke petugas ambulans"
                  size={34}
                />
              </>
            ),
          },
          {
            at: cue("Di"),
            el: (
              <>
                <At at={cue("Di")} icon="building" jp="[職場|しょくば]の[外|そと]で[話|はな]さない" id="jangan dibicarakan di luar" size={46} hl />
                <At at={cue(["Di", "Jangan"])} icon="computer" jp="SNSに[書|か]かない" id="jangan ditulis di media sosial" size={46} hl />
                <At at={cue(["Di", "mengunggah"])} icon="shield" jp="[写真|しゃしん]も[載|の]せない" id="foto pun jangan diunggah" size={46} hl />
              </>
            ),
          },
        ]}
      />
    </AbsoluteFill>
  );
};

export const SPEC79: UnitSpec = {
  num: 79,
  part: 2,
  series: "[記録|きろく]②",
  seriesId: "Catatan Kaigo",
  stars: 3,
  dir: "v79",
  musicSec: 200,
  look: "clay",
  terms: [
    "hourensou.",
    "hourensou",
    "houkoku,",
    "houkoku",
    "Houkoku,",
    "renraku,",
    "renraku",
    "Renraku,",
    "soudan.",
    "soudan,",
    "soudan",
    "Soudan,",
    "kojin",
    "Kojin",
    "jouhou,",
    "jouhou",
    "Kondou-san",
    "Harada-san?",
  ],
  spelling: [
    [/^soudang/, "soudan"],
    [/^Soudang/, "Soudan"],
    [/^kojing/, "kojin"],
    [/^Kojing/, "Kojin"],
  ],
  keep: ["kojin jouhou,", "Kojin jouhou,", "Kondou-san", "Harada-san?", "pukul sepuluh", "yang perlu tahu", "informasi itu", "Teman Belajar"],
  cover: {
    jp: "ひじがドアに[当|あ]たって[赤|あか]い。\n[報告|ほうこく]は[今|いま]？[後|あと]で？",
    id: "Siku beliau terbentur dan merah.\nLapor sekarang, atau nanti?",
    icons: ["alert"],
  },
  hookCue: "Siku",
  title: { cue: "Temanya", jp: "[報告|ほうこく]・[連絡|れんらく]・[相談|そうだん]", id: "Lapor, kabari, konsultasi, dan informasi pribadi", icons: ["people"], size: 70, cardLead: 30 },
  scenes: [
    { id: "hrs", cue: "Pertama", spec: { kind: "custom", C: Hrs }, enter: "slide" },
    { id: "kojin", cue: "Saat", spec: { kind: "custom", C: Kojin }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Houkoku", jp: "[報告|ほうこく] → [結論|けつろん]から、[事実|じじつ]と[推測|すいそく]を[分|わ]ける", id: "kesimpulan dulu, pisahkan dugaan", size: 34 },
      { cue: "Renraku", jp: "[連絡|れんらく] → [必要|ひつよう]な[人|ひと]に、[自分|じぶん]から", id: "ke yang perlu tahu", size: 38 },
      { cue: "Soudan", jp: "[相談|そうだん] → [一人|ひとり]で[抱|かか]えない", id: "jangan sendirian", size: 40 },
      { cue: "Kojin", jp: "[個人情報|こじんじょうほう] → [守|まも]る", id: "jaga", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: HARADA,
    avatarBadge: "phone",
    who: "[原田|はらだ]さん",
    lines: ["「おいです。おばの[体調|たいちょう]はどうですか」と、", "[知|し]らない[人|ひと]から[電話|でんわ]がありました。", "[心配|しんぱい]そうな[声|こえ]です。"],
    ask: "[電話|でんわ]を[受|う]けた[原田|はらだ]さんはどうしますか。",
    idLines: ['Penelepon tak dikenal: "Saya keponakannya. Bagaimana kondisi bibi saya?" Suaranya terdengar cemas.', "Apa yang dilakukan [原田|はらだ]さん?"],
    askCue: "Apa",
    A: { jp: "[名前|なまえ]と[電話番号|でんわばんごう]を[聞|き]き、その[場|ば]では\n[何|なに]も[答|こた]えず、[上司|じょうし]に[報告|ほうこく]する", id: "mencatat nama dan nomornya, tidak\nmemberi informasi dulu, lalu lapor atasan", size: 31 },
    B: { jp: "[家族|かぞく]なので、[今日|きょう]の[様子|ようす]だけ[短|みじか]く[伝|つた]える", id: "karena keluarga, memberi tahu\nkondisi hari ini saja", size: 31 },
    bEnd: "keluarga",
    size: 31,
    answer: { letter: "A", why: "[相手|あいて]も[同意|どうい]も[未確認|みかくにん]", whyId: "Penelepon dan izin beliau belum dipastikan" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC79);
/** Furigana never smaller than 18 px (small labels, quiz options). */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
].join("\n");
export const Video79: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo79Metadata = makeMetadata(SPEC79);
