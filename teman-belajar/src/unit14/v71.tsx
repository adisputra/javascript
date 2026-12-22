import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { GREY, Head, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 71 · 緊急時の対応② · 窒息・誤嚥時の対応 (★★★, kuis A). Unit 15 engine (registered with Unit 14 videos).
// Pictograms only: line hands + arrows, no face, no choking person. Red only for the two warnings (7b, 8b).
// Subtitle: satu satu sembilan → 119, kouda-hou → koudahou, tsukiage-hou → tsukiagehou, Nakajima-sang → Nakajima-san.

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
/** Back blow: line outline of a torso leaning forward (no head / face), shoulder-blade marks, palm heel + impact arrows. */
const BackBlow: React.FC<{ size?: number }> = ({ size = 200 }) => {
  const f = useCurrentFrame();
  const k = (Math.sin((f / 30) * Math.PI * 2 * 0.9) + 1) / 2;
  return (
    <svg viewBox="0 0 300 220" width={size * 1.36} height={size}>
      <path d="M40 200 C40 150 46 110 70 80 C92 52 130 40 160 46 C176 50 184 62 180 80 C172 120 168 160 170 200" fill="#FFF3EA" stroke={GREY} strokeWidth={8} strokeLinejoin="round" />
      <circle cx={66} cy={50} r={30} fill="#FFF3EA" stroke={GREY} strokeWidth={8} />
      <path d="M150 74 C160 86 162 100 158 112 M128 70 C136 84 138 98 134 110" fill="none" stroke={GREY} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
      <circle cx={150} cy={96} r={10} fill={O} opacity={0.35} />
      <g transform={`translate(${k * 22} ${-k * 4})`}>
        <path d="M236 96 L280 152" stroke={OD} strokeWidth={22} strokeLinecap="round" />
        <rect x={194} y={78} width={46} height={34} rx={15} fill="#F3C9A2" stroke={OD} strokeWidth={5} />
      </g>
      <path d="M192 74 L176 66 M194 96 L176 96 M192 118 L176 126" stroke={O} strokeWidth={7} strokeLinecap="round" />
    </svg>
  );
};

/** Abdominal thrust: a fist pictogram with an up arrow above a small navel dot. */
const Thrust: React.FC<{ size?: number }> = ({ size = 200 }) => {
  const f = useCurrentFrame();
  const k = (Math.sin((f / 30) * Math.PI * 2 * 0.9) + 1) / 2;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size}>
      <path d="M40 190 V40 M160 190 V40" stroke={GREY} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
      <circle cx={100} cy={165} r={7} fill={GREY} />
      <g transform={`translate(0 ${-k * 16})`}>
        <rect x={72} y={104} width={56} height={42} rx={16} fill="#F3C9A2" stroke={OD} strokeWidth={5} />
        <path d="M84 116 H116 M84 128 H116" stroke={OD} strokeWidth={3} opacity={0.5} />
      </g>
      <path d="M100 92 V38" stroke={O} strokeWidth={10} strokeLinecap="round" />
      <path d="M82 56 L100 34 L118 56" fill="none" stroke={O} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Warning card: dark-orange border + solid red danger triangle (red = danger only). */
const DangerIcon: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg viewBox="0 0 64 60" width={size} height={size} style={{ flexShrink: 0 }}>
    <path d="M32 5 L60 55 H4 Z" fill={RED} stroke="#2B2B2B" strokeWidth={3} strokeLinejoin="round" />
    <rect x={29} y={20} width={6} height={20} rx={2} fill="#2B2B2B" />
    <rect x={29} y={44} width={6} height={6} rx={2} fill="#2B2B2B" />
  </svg>
);
const Warn: React.FC<{ t: number; jp: string; id: string; size?: number }> = ({ t, jp, id, size = 42 }) => (
  <Card accent={OD} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "8px 22px 10px" }}>
    <DangerIcon size={70} />
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={28} />
    </div>
  </Card>
);

const Arrow: React.FC<{ t: number }> = ({ t }) => <div style={{ textAlign: "center", fontSize: 44, fontWeight: 900, color: OD, lineHeight: 0.8, ...popIn(t, 0.6) }}>↓</div>;

const Scene: React.FC<{ jp: string; id: string; gap?: number; children: React.ReactNode }> = ({ jp, id, gap = 16, children }) => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Head head={{ jp, id }} />
    <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
  </AbsoluteFill>
);

// ---------- scenes ----------
/** Scene 3: ① signs of choking (4 items). */
const Signs: React.FC = () => {
  const cue = useCue();
  return (
    <Scene jp="[窒息|ちっそく]のサイン" id="tanda tersedak">
      <At at={cue("tidak")} n={1} icon="alert" jp="[声|こえ]が[出|だ]せない" id="tidak bisa bicara" size={46} />
      <At at={cue("tangan")} icon="handSign" jp="のどをつかむ" id="memegang leher" size={46} />
      <At at={cue("batuk")} icon="alert" jp="[咳|せき]が[弱|よわ]い・[出|で]ない" id="batuk lemah atau tanpa suara" size={46} />
      <At at={cue("wajah")} icon="alert" jp="[顔|かお]や[唇|くちびる]が[青|あお]い" id="wajah dan bibir membiru" size={46} />
    </Scene>
  );
};

/** Scene 4: ② strong cough → let them cough and watch. */
const Cough: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("jangan") - 4, 14);
  return (
    <Scene jp="[強|つよ]く[咳|せき]ができるとき" id="bila masih bisa batuk kuat" gap={22}>
      <PCard t={a} n={2} icon="people" jp="[強|つよ]く[咳|せき]ができる" id="masih bisa batuk dengan kuat" size={42} />
      <Arrow t={b} />
      <PCard t={b} icon="check" jp={"[叩|たた]かず、[咳|せき]をさせて\n[見守|みまも]る"} id="jangan dipukul dulu, biarkan batuk dan awasi" size={46} hl />
    </Scene>
  );
};

/** Scene 5: ③ weak / no cough → call for help. */
const Help: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[咳|せき]が[弱|よわ]い・[出|で]ない" id="batuk lemah atau tidak keluar">
      <PCard t={a} n={3} icon="people" jp="[大|おお]きな[声|こえ]で[助|たす]けを[呼|よ]ぶ" id="minta bantuan dengan suara keras" size={44} />
      <At at={cue("Minta")} icon="medical" jp={"[人|ひと]に[頼|たの]んで\n119[番|ばん]・[看護師|かんごし]へ[連絡|れんらく]"} id="minta rekan memanggil 119 dan perawat" size={44} />
      <At at={cue("Jangan")} icon="people" jp="[一人|ひとり]にしない" id="jangan tinggalkan sendirian" size={44} hl />
    </Scene>
  );
};

/** Scene 6: ④ back blows. */
const Back: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[背部叩打法|はいぶこうだほう]" id="tepukan punggung" gap={14}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, ...popIn(a, 0.7) }}>
        <NumBadge n={4} size={64} bg={O} />
        <BackBlow size={270} />
      </div>
      <At at={cue("Topang")} jp={"[上半身|じょうはんしん]を[支|ささ]え、\n[前|まえ]にかがませる"} id="topang tubuh atas, condongkan ke depan" size={44} />
      <At at={cue("tepuk")} icon="handSign" jp={"[肩甲骨|けんこうこつ]の[間|あいだ]を\n[手|て]のひらの[付|つ]け[根|ね]で[強|つよ]く[叩|たた]く"} id="tepuk kuat di antara tulang belikat dengan pangkal telapak tangan" size={42} hl />
    </Scene>
  );
};

/** Scene 7a: ⑤ abdominal thrusts. */
const Abdo: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[腹部突|ふくぶつ]き[上|あ]げ[法|ほう]" id="dorongan perut" gap={12}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, ...popIn(a, 0.7) }}>
        <NumBadge n={5} size={64} bg={O} />
        <Thrust size={270} />
      </div>
      <At at={cue("Dari")} jp="[後|うし]ろから[両腕|りょううで]を[回|まわ]す" id="lingkarkan kedua lengan dari belakang" size={44} />
      <At at={cue("kepalkan")} jp="へその[少|すこ]し[上|うえ]に[握|にぎ]りこぶし" id="kepalkan tangan sedikit di atas pusar" size={44} />
      <At at={cue("dorong")} jp="[素早|すばや]く[上|うえ]へ[押|お]し[上|あ]げる" id="dorong cepat ke atas" size={44} hl />
    </Scene>
  );
};

/** Scene 7b: warning — not for pregnant / very obese; see a doctor afterwards. */
const AbdoWarn: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("Setelah") - 4, 14);
  return (
    <Scene jp="[腹部突|ふくぶつ]き[上|あ]げの[注意|ちゅうい]" id="perhatian dorongan perut" gap={22}>
      <Warn t={a} jp={"[妊婦|にんぷ]・とても[太|ふと]った[人|ひと]には\n[行|おこな]わない → [背部叩打法|はいぶこうだほう]のみ"} id="tidak untuk ibu hamil dan orang sangat gemuk: cukup tepukan punggung" size={40} />
      <PCard t={b} icon="medical" jp={"[行|おこな]った[後|あと]は\n[医師|いし]の[診察|しんさつ]を[受|う]ける"} id="setelah dorongan perut, tetap diperiksa dokter" size={44} hl />
    </Scene>
  );
};

/** Scene 8a: ⑥ repeat alternately; unconscious → 119 + CPR. */
const Repeat: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("Kalau") - 4, 14);
  return (
    <Scene jp="[出|で]なければ[繰|く]り[返|かえ]す" id="bila belum keluar, ulangi" gap={18}>
      <PCard t={a} n={6} icon="handSign" jp={"[叩打|こうだ]と[突|つ]き[上|あ]げを[各|かく]5[回|かい][程度|ていど]、\n[交互|こうご]に[繰|く]り[返|かえ]す"} id="tepukan dan dorongan bergantian, masing‑masing sekitar 5 kali" size={44} />
      <Arrow t={b} />
      <PCard t={b} icon="alert" jp="[反応|はんのう]がなくなったら" id="bila pengguna tidak sadar" size={44} />
      <At at={cue("panggil")} icon="heart" jp={"119[番|ばん]（まだなら）＋\n[心肺蘇生|しんぱいそせい]"} id="119 bila belum, lalu resusitasi jantung paru" size={44} hl />
    </Scene>
  );
};

/** Scene 8b: warning — no blind finger sweep. */
const Finger: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("Jangan") - 4, 14);
  return (
    <Scene jp="[口|くち]の[中|なか]の[異物|いぶつ]" id="benda di mulut" gap={22}>
      <PCard t={a} icon="medical" jp="[見|み]えるときだけ[取|と]る" id="ambil hanya bila terlihat jelas" size={46} />
      <Warn t={b} jp={"[見|み]えないまま\n[指|ゆび]で[探|さぐ]らない"} id="jangan meraba atau mengorek dengan jari tanpa melihat" size={46} />
    </Scene>
  );
};

/** Scene 9: ⑦ report, record, review. */
const Report: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[報告|ほうこく]と[見直|みなお]し" id="lapor dan tinjau ulang">
      <PCard t={a} n={7} icon="people" jp="[看護師|かんごし]・[医師|いし]に[報告|ほうこく]" id="lapor ke perawat atau dokter" size={44} />
      <At at={cue("catat")} icon="pen" jp={"[時間|じかん]・[食|た]べ[物|もの]・\n[行|おこな]った[処置|しょち]を[記録|きろく]"} id="catat waktu, makanan, dan tindakan" size={44} />
      <At at={cue("Tinjau")} icon="clipboard" jp={"[食事|しょくじ]の[姿勢|しせい]・\n[食|た]べ[物|もの]の[形|かたち]を[見直|みなお]す"} id="tinjau posisi makan dan bentuk makanan" size={44} hl />
    </Scene>
  );
};

export const SPEC71: UnitSpec = {
  num: 71,
  part: 2,
  series: "[緊急時|きんきゅうじ]の[対応|たいおう]②",
  seriesId: "Tindakan Darurat",
  stars: 3,
  dir: "v71",
  musicSec: 200,
  terms: ["kinkyuuji", "taiou", "chissoku", "haibu", "koudahou", "fukubu", "tsukiagehou", "Nakajima-san"],
  spelling: [
    [/^kouda-hou/, "koudahou"],
    [/^tsukiage-hou/, "tsukiagehou"],
  ],
  merge: [["satu satu sembilan", "119"]],
  keep: ["Nakajima-san"],
  cover: {
    jp: "[食事中|しょくじちゅう]、\n[急|きゅう]に[声|こえ]が[出|で]ない！\n[何|なに]をする？",
    id: "Saat makan, tiba-tiba tidak bisa bicara! Apa yang dilakukan?",
    icons: ["alert", "question"],
  },
  hookCue: "Saat",
  title: { cue: "Ini", jp: "[窒息|ちっそく]・[誤嚥|ごえん][時|じ]の[対応|たいおう]", id: "Tersedak: Apa yang Dilakukan dalam Hitungan Detik", icons: ["alert", "people", "medical"], size: 58, beats: ["chissoku"] },
  scenes: [
    { id: "signs", cue: "Tandanya", spec: { kind: "custom", C: Signs } },
    { id: "cough", cue: "Kalau", spec: { kind: "custom", C: Cough }, enter: "slide" },
    { id: "help", cue: ["masih", "Kalau"], spec: { kind: "custom", C: Help }, enter: "slide" },
    { id: "back", cue: "Lalu", spec: { kind: "custom", C: Back }, enter: "slide" },
    { id: "abdo", cue: "Kalau", spec: { kind: "custom", C: Abdo }, enter: "slide" },
    { id: "abdowarn", cue: "Dorongan", spec: { kind: "custom", C: AbdoWarn }, enter: "slide" },
    { id: "repeat", cue: "Bila", spec: { kind: "custom", C: Repeat }, enter: "slide" },
    { id: "finger", cue: ["resusitasi", "Kalau"], spec: { kind: "custom", C: Finger }, enter: "slide" },
    { id: "report", cue: "Lalu", spec: { kind: "custom", C: Report }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Ingat", jp: "サイン → [助|たす]けと119[番|ばん]", id: "tak bisa bicara, pegang leher, wajah biru: bantuan & 119", size: 40 },
      { cue: "Tepukan", jp: "[背部叩打|はいぶこうだ] → [腹部突|ふくぶつ]き[上|あ]げ、[交互|こうご]に", id: "tepukan punggung, lalu dorongan perut", size: 40 },
      { cue: ["Tepukan", "Tidak"], jp: "[反応|はんのう]なし → 119[番|ばん]・[蘇生|そせい]・[報告|ほうこく]", id: "tidak sadar: resusitasi, lalu lapor & catat", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[中島|なかじま]さん",
    lines: [
      "[食事中|しょくじちゅう]の[利用者|りようしゃ]が[突然|とつぜん][黙|だま]り、",
      "[顔|かお]が[青白|あおじろ]くなり、",
      "[咳|せき]も[声|こえ]にならない。",
    ],
    ask: "[中島|なかじま]さんはどうする？",
    idLines: ["Saat makan, pengguna mendadak diam, wajahnya pucat kebiruan, dan batuknya tidak bersuara.", "Apa yang dilakukan [中島|なかじま]さん?"],
    askCue: "Apa",
    A: { jp: "[大|おお]きな[声|こえ]で[助|たす]けを[呼|よ]び、119[番|ばん]を\n[頼|たの]んで、[背中|せなか]を[強|つよ]く[叩|たた]く", id: "berteriak minta bantuan, minta rekan panggil 119, tepuk punggung kuat", size: 38 },
    B: { jp: "[座|すわ]らせて[落|お]ち[着|つ]かせ、\n[背中|せなか]を[軽|かる]く[叩|たた]いて[様子|ようす]を[見|み]る", id: "menahan duduk tenang, menepuk punggung pelan, dan mengamati dulu", size: 38 },
    bEnd: "dulu",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video71 = makeUnitVideo(SPEC71);
export const calculateVideo71Metadata = makeMetadata(SPEC71);
