import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 73 · 在宅医療・緊急時の対応④ · 在宅医療の連携 (★★★, kuis A). Unit 15 engine (registered with Unit 14 videos).
// Pictograms / icons only (house, clinic, calendar, documents, meeting); no people photos, no real interiors, no uniforms.
// Red only for the small prohibition sign (do not judge illness / change medicine). Quiz: no ✓/✕, no highlight.
// Subtitle: oushing → oushin, houmong → houmon, shieng → shien, dua puluh empat → 24, Ogawa-sang → Ogawa-san.

const L = SAFE.left;
const W = SAFE_WIDTH;

/** Card: number badge / icon + JP + ID. */
const PCard: React.FC<{ t: number; n?: number; icon?: Icon15Kind; jp: string; id: string; size?: number; hl?: boolean }> = ({ t, n, icon, jp, id, size = 42, hl }) => (
  <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "8px 22px 10px", background: hl ? "#FFF0E6" : undefined }}>
    {n !== undefined && <NumBadge n={n} size={58} bg={n % 2 ? O : OD} />}
    {icon && <Icon15 kind={icon} size={76} />}
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={28} />
    </div>
  </Card>
);

/** One spoken item: appears on its cue. */
const At: React.FC<{ at: number; n?: number; icon?: Icon15Kind; jp: string; id: string; size?: number; hl?: boolean }> = ({ at, ...p }) => {
  const t = useSpringAt(at - 4, 14);
  return <PCard t={t} {...p} />;
};

const RED = "#D32F2F";

// ---------- pictograms ----------
/** Small red prohibition sign (danger only). Red edges touch dark grey only, never white (no pale-pink antialias). */
const NoSign: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} style={{ flexShrink: 0 }}>
    <circle cx={32} cy={32} r={31} fill="#2B2B2B" />
    <circle cx={32} cy={32} r={27} fill={RED} />
    <circle cx={32} cy={32} r={21} fill="#2B2B2B" />
    <circle cx={32} cy={32} r={17} fill="#fff" />
    <rect x={-4} y={-23} width={8} height={46} fill="#2B2B2B" transform="translate(32 32) rotate(-45) scale(1.6 1)" />
    <rect x={-1.5} y={-22} width={3} height={44} fill={RED} transform="translate(32 32) rotate(-45) scale(1.6 1)" />
  </svg>
);

/** "Do not" row: red prohibition sign + text. */
const NoRow: React.FC<{ at: number; jp: string; id: string; size?: number }> = ({ at, jp, id, size = 42 }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <Card style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "8px 22px 10px" }}>
      <NoSign size={64} />
      <div style={{ flex: 1 }}>
        <TextPair jp={jp} id={id} size={size} idSize={28} />
      </div>
    </Card>
  );
};


const Scene: React.FC<{ jp: string; id: string; gap?: number; children: React.ReactNode }> = ({ jp, id, gap = 16, children }) => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Head head={{ jp, id }} />
    <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
  </AbsoluteFill>
);

// ---------- scenes ----------
/** Scene 3: ① home medical care — also elderly homes. */
const Zaitaku: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[在宅医療|ざいたくいりょう]" id="perawatan medis di tempat tinggal" gap={20}>
      <div style={{ display: "flex", justifyContent: "center", ...popIn(a, 0.7) }}>
        <Icon15 kind="house" size={170} />
      </div>
      <PCard t={a} n={1} icon="house" jp="[住|す]まいで[受|う]ける[医療|いりょう]" id="perawatan medis di tempat tinggal" size={46} />
      <At at={cue("Panti")} icon="building" jp={"[自宅|じたく]だけでなく、\n[老人|ろうじん]ホームなども"} id="bukan hanya rumah sendiri, panti lansia juga" size={46} hl />
    </Scene>
  );
};

/** Scene 4: ② two ways a doctor visits. */
const TwoVisits: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[医師|いし]の[訪問|ほうもん]は2[種類|しゅるい]" id="dua cara dokter datang" gap={18}>
      <PCard t={a} n={2} icon="medical" jp="[医師|いし]が[住|す]まいに[来|く]る" id="dokter datang ke tempat tinggal" size={44} />
      <At at={cue("diminta")} icon="consult" jp={"[往診|おうしん]＝\n[求|もと]めに[応|おう]じて"} id="datang karena diminta (mis. mendadak demam)" size={46} />
      <At at={cue("berkala")} icon="calendar" jp={"[訪問診療|ほうもんしんりょう]＝\n[計画的|けいかくてき]・[定期的|ていきてき]に"} id="datang berkala sesuai rencana" size={46} hl />
    </Scene>
  );
};

/** Scene 4d: supporting clinic, 24 hours. */
const Clinic: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("Klinik") - 4, 14);
  return (
    <Scene jp="[在宅療養支援診療所|ざいたくりょうようしえんしんりょうじょ]" id="klinik pendukung perawatan di rumah" gap={20}>
      <div style={{ display: "flex", justifyContent: "center", ...popIn(a, 0.7) }}>
        <Icon15 kind="house24" size={190} />
      </div>
      <PCard t={b} icon="house24" jp={"24[時間|じかん] [連絡|れんらく]・\n[往診|おうしん]の[体制|たいせい]"} id="bisa dihubungi dan mengatur kunjungan dokter, 24 jam" size={48} hl />
    </Scene>
  );
};

/** Scene 5: ③ home-visit nursing, based on the doctor's written instruction. */
const Kango: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[訪問看護|ほうもんかんご]" id="perawat datang ke rumah" gap={18}>
      <PCard t={a} n={3} icon="heart" jp={"[看護師|かんごし]が[住|す]まいで\n[看護|かんご]・[健康|けんこう]チェック"} id="merawat dan memantau kesehatan" size={44} />
      <At at={cue("tertulis")} icon="doc" jp="[医師|いし]の[指示書|しじしょ]にもとづく" id="berdasarkan instruksi tertulis dokter" size={46} hl />
      <At at={cue("Setelah")} icon="consult" jp="[看護師|かんごし] → [医師|いし]に[報告|ほうこく]" id="perawat melaporkan hasilnya ke dokter" size={46} />
    </Scene>
  );
};

/** Scene 6a: ④ the care worker's role — observe. */
const Role: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[介護福祉士|かいごふくしし]の[役割|やくわり]" id="peranmu" gap={18}>
      <PCard t={a} n={4} icon="people" jp={"[毎日|まいにち]の[様子|ようす]を\n[近|ちか]くで[見|み]ている"} id="melihat keseharian dari dekat" size={46} />
      <At at={cue("nafsu")} icon="magnifier" jp={"[食欲|しょくよく]・[表情|ひょうじょう]・\n[睡眠|すいみん]・[動|うご]き"} id="nafsu makan, raut wajah, tidur, gerakan" size={48} hl />
    </Scene>
  );
};

/** Scene 6b: record → report; do not judge / change medicine. */
const Report: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[記録|きろく]して[報告|ほうこく]" id="catat, lalu lapor" gap={18}>
      <PCard t={a} icon="clipboard" jp={"[変化|へんか]を[記録|きろく] →\n[看護師|かんごし]・サービス[提供責任者|ていきょうせきにんしゃ]に[報告|ほうこく]"} id="catat perubahan, lapor ke perawat atau penanggung jawab layanan" size={40} hl />
      <NoRow at={cue("Jangan")} jp={"[病気|びょうき]を[自分|じぶん]で[判断|はんだん]しない・\n[薬|くすり]を[変|か]えない"} id="jangan menebak penyakit / mengubah obat sendiri" size={42} />
    </Scene>
  );
};

/** Scene 7a: ⑤ interprofessional cooperation. */
const Team: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("Dokter") - 4, 14);
  const c = useSpringAt(cue("saling") - 4, 14);
  const jobs = ["[医師|いし]", "[看護師|かんごし]", "[薬剤師|やくざいし]", "ケアマネジャー", "[介護職|かいごしょく]"];
  return (
    <Scene jp="[多職種連携|たしょくしゅれんけい]" id="kerja sama antarprofesi" gap={20}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 24, ...popIn(a, 0.7) }}>
        <NumBadge n={5} size={84} />
        <Icon15 kind="people" size={150} />
      </div>
      <Card accent={O} style={{ ...rise(b, 0, 40), padding: "14px 20px 18px", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14 }}>
        {jobs.map((j) => (
          <div key={j} style={{ background: "#FFF0E6", border: `3px solid ${O}`, borderRadius: 999, padding: "0 22px 6px", fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text={j} kanaColor={INK} />
          </div>
        ))}
      </Card>
      <PCard t={c} icon="consult" jp="[情報|じょうほう]を[共有|きょうゆう]する" id="saling berbagi informasi" size={48} hl />
    </Scene>
  );
};

/** Scene 7b: service staff meeting. */
const Meeting: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="サービス[担当者会議|たんとうしゃかいぎ]" id="rapat tim layanan" gap={20}>
      <div style={{ display: "flex", justifyContent: "center", ...popIn(a, 0.7) }}>
        <Icon15 kind="meeting" size={170} />
      </div>
      <At at={cue("mengundang")} icon="plan" jp={"ケアマネジャーが[開|ひら]く・\n[本人|ほんにん]や[家族|かぞく]の[参加|さんか]が[基本|きほん]"} id="diadakan care manager; pada dasarnya pengguna layanan & keluarga ikut" size={42} hl />
    </Scene>
  );
};

export const SPEC73: UnitSpec = {
  num: 73,
  part: 4,
  series: "[在宅医療|ざいたくいりょう]・[緊急時|きんきゅうじ]の[対応|たいおう]④",
  seriesId: "Tindakan Darurat",
  stars: 3,
  dir: "v73",
  musicSec: 200,
  terms: ["oushin", "Oushin", "houmon", "Houmon", "shinryou", "zaitaku", "iryou", "renkei", "ryouyou", "shien", "shinryoujo", "kango", "shijisho", "kaigo", "fukushishi", "tashokushu", "saabisu", "tantousha", "kaigi", "Kea", "kea", "maneejaa", "Ogawa-san"],
  spelling: [
    [/^oushing/, "oushin"],
    [/^Oushing/, "Oushin"],
    [/^houmong/, "houmon"],
    [/^Houmong/, "Houmon"],
    [/^shieng/, "shien"],
    [/^manejaa/, "maneejaa"],
  ],
  merge: [["dua puluh empat", "24"]],
  keep: ["Ogawa-san", "houmon shinryou", "houmon kango", "kea maneejaa"],
  cover: {
    jp: "[医師|いし]が[家|いえ]に[来|く]る。\n[往診|おうしん]？\n[訪問診療|ほうもんしんりょう]？",
    id: "Dokter datang ke rumah: yang mana?",
    icons: ["house", "question"],
  },
  hookCue: "Dokter",
  title: { cue: "Kita", jp: "[在宅医療|ざいたくいりょう]の[連携|れんけい]", id: "Kerja Sama Perawatan Medis di Rumah", icons: ["house", "medical", "people"], size: 60, beats: ["zaitaku"] },
  scenes: [
    { id: "zaitaku", cue: "Pertama", spec: { kind: "custom", C: Zaitaku } },
    { id: "visits", cue: "Kedua", spec: { kind: "custom", C: TwoVisits }, enter: "slide" },
    { id: "clinic", cue: "Ada", spec: { kind: "custom", C: Clinic }, enter: "slide" },
    { id: "kango", cue: "Ketiga", spec: { kind: "custom", C: Kango }, enter: "slide" },
    { id: "role", cue: "Keempat", spec: { kind: "custom", C: Role }, enter: "slide" },
    { id: "report", cue: "Catat", spec: { kind: "custom", C: Report }, enter: "slide" },
    { id: "team", cue: "Kelima", spec: { kind: "custom", C: Team }, enter: "slide" },
    { id: "meeting", cue: "Rapatnya", spec: { kind: "custom", C: Meeting }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Oushin", jp: "[往診|おうしん]＝[求|もと]めに[応|おう]じて", id: "datang karena dipanggil", size: 42 },
      { cue: "Houmon", jp: "[訪問診療|ほうもんしんりょう]＝[計画的|けいかくてき]に", id: "datang terjadwal", size: 42 },
      { cue: "kango", jp: "[訪問看護|ほうもんかんご]＝[指示書|しじしょ]", id: "berdasarkan instruksi tertulis dokter", size: 42 },
      { cue: "Rapat", jp: "[会議|かいぎ]＝ケアマネジャー", id: "rapat tim: diadakan care manager", size: 42 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[小川|おがわ]さん",
    lines: [
      "[小川|おがわ]さんが[訪問|ほうもん]すると、",
      "[利用者|りようしゃ]さんの[食|た]べる[量|りょう]がいつもより",
      "ずっと[少|すく]なく、[元気|げんき]がない。",
      "[医師|いし]が[来|く]るのは[3日後|みっかご]。",
    ],
    ask: "どうする？",
    idLines: ["Pengguna layanan makan jauh lebih sedikit dan lesu; dokter datang tiga hari lagi.", "Apa yang dilakukan [小川|おがわ]さん?"],
    askCue: "Apa",
    A: { jp: "その[日|ひ]のうちに[看護師|かんごし]に[連絡|れんらく]し、\n[見|み]たことを[書|か]き[残|のこ]す", id: "menghubungi perawat hari itu juga, menuliskan yang dilihat", size: 38 },
    B: { jp: "くわしく[書|か]き[残|のこ]し、\n[3日後|みっかご]の[医師|いし]の[診察|しんさつ]を[待|ま]つ", id: "tulis rinci, tunggu dokter tiga hari lagi", size: 38 },
    bEnd: "lagi",
    size: 38,
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video73 = makeUnitVideo(SPEC73);
export const calculateVideo73Metadata = makeMetadata(SPEC73);
