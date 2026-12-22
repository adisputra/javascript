import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { GREY, Head, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 72 · 緊急時の対応③ · やけど・出血・骨折 (★★★, kuis B). Unit 15 engine (registered with Unit 14 videos).
// Pictograms only: faucet + water, cloth pad + hand, splint board. No wound, no blood, no injured person.
// Red only for the small prohibition sign on "do not" rows. Subtitle: spoken 119 → digits, Murakami-sang → Murakami-san.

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
/** Faucet with running water (orange / grey, flat). */
const Faucet: React.FC<{ size?: number }> = ({ size = 220 }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 220 220" width={size} height={size}>
      <rect x={20} y={40} width={120} height={34} rx={14} fill={OD} />
      <rect x={60} y={20} width={40} height={24} rx={8} fill={O} />
      <path d="M140 46 H170 C186 46 194 56 194 72 V88" fill="none" stroke={OD} strokeWidth={30} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => {
        const y = 108 + (((f * 4 + i * 26) % 104));
        return <rect key={i} x={186} y={y} width={16} height={22} rx={8} fill={GREY} opacity={0.55} />;
      })}
      <rect x={150} y={200} width={70} height={12} rx={6} fill={GREY} opacity={0.5} />
    </svg>
  );
};

/** Two stacked hands pressing a cloth pad straight down (no motion lines, no wound). */
const PressPad: React.FC<{ size?: number }> = ({ size = 170 }) => (
  <svg viewBox="0 0 200 200" width={size} height={size}>
    <rect x={40} y={140} width={120} height={30} rx={10} fill="#FFFFFF" stroke={GREY} strokeWidth={6} />
    <rect x={58} y={62} width={84} height={40} rx={18} fill="#F3C9A2" stroke={OD} strokeWidth={5} />
    <rect x={50} y={94} width={100} height={44} rx={20} fill="#F3C9A2" stroke={OD} strokeWidth={5} />
    <path d="M100 8 V44" stroke={O} strokeWidth={11} strokeLinecap="round" />
    <path d="M82 28 L100 48 L118 28" fill="none" stroke={O} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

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

const Arrow: React.FC<{ t: number }> = ({ t }) => <div style={{ textAlign: "center", fontSize: 44, fontWeight: 900, color: OD, lineHeight: 0.8, ...popIn(t, 0.6) }}>↓</div>;

const Scene: React.FC<{ jp: string; id: string; gap?: number; children: React.ReactNode }> = ({ jp, id, gap = 16, children }) => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Head head={{ jp, id }} />
    <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
  </AbsoluteFill>
);

// ---------- scenes ----------
/** Scene 3: the care worker's four steps. */
const Steps: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const rows: { cue: string; jp: string; id: string }[] = [
    { cue: "amankan", jp: "[安全|あんぜん]を[確保|かくほ]", id: "amankan" },
    { cue: "panggil", jp: "[助|たす]けを[呼|よ]ぶ", id: "panggil bantuan" },
    { cue: "beri", jp: "[応急手当|おうきゅうてあて]", id: "pertolongan pertama" },
    { cue: "lalu", jp: "[報告|ほうこく]・[記録|きろく]", id: "lapor dan catat" },
  ];
  return (
    <Scene jp="[介護職|かいごしょく]は[医師|いし]ではない" id="petugas bukan dokter" gap={12}>
      <div style={{ display: "flex", justifyContent: "center", gap: 24, ...popIn(a, 0.7) }}>
        <Icon15 kind="people" size={110} />
        <Icon15 kind="clipboard" size={110} />
      </div>
      {rows.map((r, i) => (
        <At key={r.cue} at={cue(r.cue)} n={i + 1} jp={r.jp} id={r.id} size={46} />
      ))}
    </Scene>
  );
};

/** Scene 4a: ① burn — cool with running water. */
const Burn: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("Segera") - 4, 14);
  return (
    <Scene jp="やけど" id="luka bakar" gap={18}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, ...popIn(a, 0.7) }}>
        <NumBadge n={1} size={64} bg={O} />
        <Faucet size={330} />
      </div>
      <PCard t={b} icon="medical" jp={"[流水|りゅうすい]で[痛|いた]みが\nやわらぐまで[冷|ひ]やす"} id="air mengalir sampai nyeri mereda" size={48} hl />
    </Scene>
  );
};

/** Scene 4b: burn — three "do not" rows. */
const BurnNo: React.FC = () => {
  const cue = useCue();
  return (
    <Scene jp="やけどでしないこと" id="yang tidak dilakukan" gap={16}>
      <NoRow at={cue()} jp={"[服|ふく]がはりついたら\n[無理|むり]に[脱|ぬ]がさない"} id="pakaian menempel: jangan dipaksa lepas" />
      <NoRow at={cue("Jangan")} jp={"[水|みず]ぶくれをつぶさない・\n[強|つよ]い[水流|すいりゅう]をあてない"} id="jangan pecahkan lepuh, jangan semprot keras" />
      <NoRow at={cue("mengoleskan")} jp={"[診察|しんさつ]の[前|まえ]に\n[薬|くすり]・[油|あぶら]をぬらない"} id="sebelum diperiksa: jangan oles salep, minyak, obat" />
    </Scene>
  );
};

/** Scene 4c: serious burns → 119; do not over-cool. */
const BurnBig: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("segera") - 4, 14);
  return (
    <Scene jp="すぐ119[番|ばん]のとき" id="kapan langsung 119" gap={18}>
      <PCard t={a} icon="alert" jp={"[広範囲|こうはんい]・[顔|かお]・\n[煙|けむり]を[吸|す]った"} id="luka luas, di wajah, atau menghirup asap" size={46} />
      <Arrow t={b} />
      <PCard t={b} icon="alert" jp="すぐ119[番|ばん]" id="segera hubungi 119" size={52} hl />
      <At at={cue("Jangan")} icon="heart" jp={"[広範囲|こうはんい]のときは[冷|ひ]やしすぎない・\n[体|からだ]を[温|あたた]かく[保|たも]つ"} id="luka luas: jangan terlalu lama, jaga tubuh hangat" size={40} />
    </Scene>
  );
};

/** Scene 5a: ② bleeding — direct pressure. */
const Bleed: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[出血|しゅっけつ]" id="perdarahan" gap={18}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, ...popIn(a, 0.7) }}>
        <NumBadge n={2} size={64} bg={O} />
        <PressPad size={170} />
      </div>
      <At at={cue("Tekan")} icon="medical" jp={"きれいな[布|ぬの]・ガーゼで\n[直接|ちょくせつ] [強|つよ]く[押|お]さえる"} id="tekan langsung dengan kain bersih atau kasa" size={46} hl />
      <At at={cue("Bila")} icon="medical" jp={"にじんだら[布|ぬの]を[足|た]して\n[押|お]さえ[続|つづ]ける"} id="bila tembus, tumpuk kain baru dan terus tekan" size={46} />
    </Scene>
  );
};

/** Scene 5b: gloves, no improvised tying, 119. */
const BleedMore: React.FC = () => {
  const cue = useCue();
  return (
    <Scene jp="[出血|しゅっけつ]の[注意|ちゅうい]" id="perhatian perdarahan" gap={16}>
      <At at={cue()} icon="shield" jp={"[手袋|てぶくろ]・ビニール[袋|ぶくろ]で\n[感染|かんせん][予防|よぼう]"} id="pakai sarung tangan atau kantong plastik" size={44} />
      <NoRow at={cue("Jangan")} jp={"ひもで[自己流|じこりゅう]に[縛|しば]らない・\nまず[直接|ちょくせつ][押|お]さえる"} id="jangan ikat tali/karet sembarangan; tekan dulu" size={40} />
      <At at={cue("Bila")} icon="alert" jp={"[止|と]まらない・とても[多|おお]い\n→ 119[番|ばん]"} id="tidak berhenti / banyak sekali: hubungi 119" size={44} hl />
    </Scene>
  );
};

/** Scene 6: ③ fracture. */
const Fracture: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[骨折|こっせつ]" id="patah tulang" gap={14}>
      <PCard t={a} n={3} icon="body" jp={"[痛|いた]み・[腫|は]れ・[変形|へんけい]\n→ [骨折|こっせつ]を[疑|うたが]う"} id="nyeri, bengkak, bentuk aneh: curigai patah" size={44} />
      <NoRow at={cue("Jangan")} jp={"[動|うご]かさない・\n[元|もと]に[戻|もど]そうとしない"} id="jangan digerakkan, jangan diluruskan" size={44} />
      <At at={cue("Topang")} icon="body" jp="[見|み]つけた[姿勢|しせい]のまま[支|ささ]える" id="topang pada posisi seperti ditemukan" size={42} />
      <At at={cue("panggil")} icon="people" jp="[看護師|かんごし]か119[番|ばん]" id="panggil perawat atau 119" size={46} hl />
    </Scene>
  );
};

/** Scene 7: ④ report and record. */
const Report: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const rows: { cue: string; jp: string; id: string }[] = [
    { cue: "kapan", jp: "いつ・どこで・[何|なに]が[起|お]きたか", id: "kapan, di mana, apa yang terjadi" },
    { cue: "tindakan", jp: "した[手当|てあ]て", id: "tindakan yang dilakukan" },
    { cue: "kondisi", jp: "[今|いま]の[様子|ようす]", id: "kondisi sekarang" },
  ];
  return (
    <Scene jp="[報告|ほうこく]・[記録|きろく]" id="lapor dan catat" gap={14}>
      <PCard t={a} n={4} icon="meeting" jp="[看護師|かんごし]・[上司|じょうし]に[報告|ほうこく]" id="lapor ke perawat dan atasan" size={44} />
      {rows.map((r) => (
        <At key={r.cue} at={cue(r.cue)} icon="clipboard" jp={r.jp} id={r.id} size={44} />
      ))}
    </Scene>
  );
};

export const SPEC72: UnitSpec = {
  num: 72,
  part: 3,
  series: "[緊急時|きんきゅうじ]の[対応|たいおう]③",
  seriesId: "Tindakan Darurat",
  stars: 3,
  dir: "v72",
  musicSec: 200,
  terms: ["yakedo", "shukketsu", "kosetsu", "mizubukure", "kangoshi", "Murakami-san"],
  spelling: [],
  merge: [["seratus sembilan belas", "119"]],
  keep: ["Murakami-san"],
  cover: {
    jp: "[熱|あつ]いお[湯|ゆ]が[利用者|りようしゃ]さんの\n[腕|うで]にこぼれた！\nまず[何|なに]をする？",
    id: "Air panas tumpah ke lengan pengguna layanan! Apa yang dilakukan lebih dulu?",
    icons: ["alert", "question"],
    size: 58,
  },
  hookCue: "Air",
  title: { cue: "Keadaan", jp: "やけど・[出血|しゅっけつ]・[骨折|こっせつ]", id: "Luka Bakar, Perdarahan, Patah\u00A0Tulang", icons: ["medical", "shield", "body"], size: 60, beats: ["yakedo"] },
  scenes: [
    { id: "steps", cue: "Petugas", spec: { kind: "custom", C: Steps } },
    { id: "burn", cue: "Pertama", spec: { kind: "custom", C: Burn }, enter: "slide" },
    { id: "burnno", cue: "Pakaian", spec: { kind: "custom", C: BurnNo }, enter: "slide" },
    { id: "burnbig", cue: "Bila", spec: { kind: "custom", C: BurnBig }, enter: "slide" },
    { id: "bleed", cue: "Kedua", spec: { kind: "custom", C: Bleed }, enter: "slide" },
    { id: "bleedmore", cue: "Pakai", spec: { kind: "custom", C: BleedMore }, enter: "slide" },
    { id: "fracture", cue: "Ketiga", spec: { kind: "custom", C: Fracture }, enter: "slide" },
    { id: "report", cue: "Keempat", spec: { kind: "custom", C: Report }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Luka", jp: "やけど＝[流水|りゅうすい]で[冷|ひ]やす", id: "luka bakar: air mengalir", size: 42 },
      { cue: "Perdarahan", jp: "[出血|しゅっけつ]＝[直接|ちょくせつ][圧迫|あっぱく]", id: "perdarahan: tekan langsung", size: 42 },
      { cue: "Patah", jp: "[骨折|こっせつ]＝[動|うご]かさない", id: "patah tulang: jangan digerakkan", size: 42 },
      { cue: "Lalu", jp: "[助|たす]けを[呼|よ]ぶ・[報告|ほうこく]・[記録|きろく]", id: "panggil bantuan, lapor & catat", size: 42 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[村上|むらかみ]さん",
    lines: [
      "[利用者|りようしゃ]さんが[熱|あつ]いお[茶|ちゃ]を",
      "[太|ふと]ももにこぼし、",
      "ズボンが[肌|はだ]にはりついた。",
    ],
    ask: "[村上|むらかみ]さんはどうする？",
    idLines: ["Pengguna menumpahkan teh panas ke paha, dan celananya menempel di kulit.", "Apa yang dilakukan [村上|むらかみ]さん?"],
    askCue: "Apa",
    A: { jp: "すぐにズボンを[引|ひ]っ[張|ぱ]って[脱|ぬ]がせ、\nあった[軟膏|なんこう]をぬる", id: "tarik lepas celana, oles salep yang ada", size: 38 },
    B: { jp: "[服|ふく]の[上|うえ]から[流水|りゅうすい]で[冷|ひ]やしながら\n[助|たす]けを[呼|よ]び、あとで[報告|ほうこく]する", id: "dinginkan dari atas celana dengan air mengalir sambil panggil bantuan, lalu lapor", size: 38 },
    bEnd: "melapor",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video72 = makeUnitVideo(SPEC72);
export const calculateVideo72Metadata = makeMetadata(SPEC72);
