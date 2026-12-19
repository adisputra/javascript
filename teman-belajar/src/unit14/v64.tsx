import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 64 · 睡眠の介護① · 睡眠のしくみ (★★★, kuis B). Unit 15 engine (registered with Unit 14 videos).
// Flat icons + self-drawn sleep graphs (step line: top = awake / REM, down = deeper non-REM; no numbers).
// Night = grey / deep orange (no blue). All content scenes are true facts: numbered orange badges, no ✓/✕.
// Older adults' graph: shorter, shallower (thinner non-REM area), with wake-ups. Quiz: avatar + text only.
// Furigana labels ≥ 38, Indonesian ≥ 28, content ends ≥ 40 px above the subtitle box.

const L = SAFE.left;
const W = SAFE_WIDTH;
const LIGHT = "#F6B48A";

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

const Tag: React.FC<{ t: number; jp: string; style?: React.CSSProperties; light?: boolean }> = ({ t, jp, style, light }) => (
  <div style={{ position: "absolute", ...popIn(t, 0.6), ...style }}>
    <span
      style={{
        background: light ? "#fff" : OD,
        color: light ? INK : "#fff",
        border: light ? `5px solid ${GREY}` : undefined,
        borderRadius: 999,
        padding: "14px 22px 8px",
        fontSize: 40,
        fontWeight: 900,
        lineHeight: 1.6,
        whiteSpace: "nowrap",
        display: "inline-block",
      }}
    >
      <Jp text={jp} kanaColor={light ? INK : "#fff"} />
    </span>
  </div>
);

// ---------- sleep graph ----------
/** Levels: 0 = awake, 1 = REM, 2–4 = non-REM (4 = deepest). */
const R = 1;
const YOUNG = [0, 2, 3, 4, 4, 3, 2, R, 2, 3, 4, 3, 2, R, R, 2, 3, 2, R, R, 2, R, R, 0];
const OLD = [0, 2, 2, 3, 2, 0, 2, R, 2, 2, 0, 2, R, R, 2, 0, 2, R, 0];

/** Step graph; `reveal` 0..1 draws it from left to right. */
const Hypno: React.FC<{ levels: number[]; dx: number; h: number; reveal?: number; remHl?: number; deepHl?: number }> = ({ levels, dx, h, reveal = 1, remHl = 0, deepHl = 0 }) => {
  const y = (lv: number) => 10 + (lv * (h - 20)) / 4;
  const n = Math.max(1, Math.round(levels.length * Math.min(1, reveal)));
  const lv = levels.slice(0, n);
  let d = `M0 ${y(lv[0])}`;
  lv.forEach((v, i) => {
    if (i > 0) d += ` V${y(v)}`;
    d += ` H${(i + 1) * dx}`;
  });
  const area = `${d} V${y(0)} H0 Z`;
  return (
    <g>
      <path d={`M0 ${y(0)} H${levels.length * dx}`} stroke={GREY} strokeWidth={3} strokeDasharray="4 10" />
      <path d={area} fill={LIGHT} opacity={0.55 + 0.45 * deepHl} />
      <path d={d} fill="none" stroke={OD} strokeWidth={6} strokeLinejoin="round" />
      {lv.map((v, i) => (v === R ? <rect key={i} x={i * dx} y={y(R) - 9} width={dx} height={18} rx={5} fill={OD} opacity={0.5 + 0.5 * remHl} /> : null))}
    </g>
  );
};

// ---------- scenes ----------
/** Scene 3: ① body clock, reset by morning light. */
const Clock: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("cahaya") - 6, 14);
  const c = useSpringAt(cue("lalu") - 4, 14);
  const spin = ((f - cue()) * 1.2) % 360;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[体内時計|たいないどけい]", id: "jam tubuh" }} />
      <div style={{ position: "absolute", top: 400, left: L, width: W }}>
        <PCard t={a} n={1} jp="[体内時計|たいないどけい]＝１[日|にち]のリズム" id="jam tubuh dengan siklus satu hari" size={44} hl />
      </div>
      <div style={{ position: "absolute", top: 560, left: L, width: W, height: 360, display: "flex", justifyContent: "center", ...popIn(a, 0.85) }}>
        <svg viewBox="0 0 360 360" width={360} height={360} style={{ overflow: "visible" }}>
          <circle cx={180} cy={180} r={140} fill="#fff" stroke={OD} strokeWidth={8} />
          <path d="M180 40 A140 140 0 0 1 180 320" fill="none" stroke={LIGHT} strokeWidth={22} />
          <path d="M180 320 A140 140 0 0 1 180 40" fill="none" stroke={GREY} strokeWidth={22} />
          <g transform={`rotate(${spin} 180 180)`}>
            <path d="M180 180 V70" stroke={OD} strokeWidth={10} strokeLinecap="round" />
            <path d="M166 86 L180 62 L194 86 Z" fill={OD} />
          </g>
          <circle cx={180} cy={180} r={12} fill={OD} />
        </svg>
        <div style={{ position: "absolute", left: W / 2 + 150, top: 10, ...popIn(Math.max(a, b), 0.6), scale: String(1 + 0.15 * b) }}>
          <Icon15 kind="sun" size={110} />
        </div>
        <div style={{ position: "absolute", left: W / 2 - 260, top: 240, ...popIn(a, 0.6) }}>
          <Icon15 kind="moon" size={100} />
        </div>
        <Tag t={b} jp="リセット" style={{ left: W / 2 + 120, top: 140 }} />
      </div>
      <div style={{ position: "absolute", top: 960, left: L, width: W, display: "flex", flexDirection: "column", gap: 16 }}>
        <PCard t={b} icon="sun" jp="[朝|あさ]の[光|ひかり]でリセット" id="diatur ulang oleh cahaya pagi" size={44} />
        <PCard t={c} jp="[一定|いってい]のリズムを[刻|きざ]む" id="lalu berjalan dengan ritme tetap" size={44} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: ② sleep cycle (non-REM / REM alternate). */
const Cycle: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const a = useSpringAt(cue() - 2, 14);
  const t0 = cue("bergantian");
  const reveal = Math.min(1, Math.max(0.05, (f - t0 + 10) / 75));
  const nrem = useSpringAt(cue("Saat") - 4, 14);
  const rem = useSpringAt(cue(["beristirahat", "Saat"]) - 4, 14);
  const dream = useSpringAt(cue("Mimpi") - 4, 14);
  const rep = useSpringAt(t0 - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[睡眠|すいみん]のサイクル", id: "siklus tidur" }} />
      <div style={{ position: "absolute", top: 380, left: L, width: W, height: 330, ...popIn(a, 0.9) }}>
        <svg viewBox="0 0 876 330" width={876} height={330} style={{ overflow: "visible" }}>
          <g transform="translate(176 20)">
            <Hypno levels={YOUNG} dx={28} h={280} reveal={reveal} remHl={rem} deepHl={nrem} />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 0, top: 36, fontSize: 38, fontWeight: 900, color: OD, lineHeight: 1.5 }}>
          <Jp text="レム" kanaColor={INK} />
          <div style={{ fontSize: 28, color: INK, lineHeight: 1 }}>ringan</div>
        </div>
        <div style={{ position: "absolute", left: 0, top: 210, fontSize: 38, fontWeight: 900, color: O, lineHeight: 1.5 }}>
          ノンレム
          <div style={{ fontSize: 28, color: INK, lineHeight: 1 }}>dalam</div>
        </div>
        <Tag t={rep} jp="[繰|く]り[返|かえ]す" light style={{ right: 0, top: 250 }} />
      </div>
      <div style={{ position: "absolute", top: 760, left: L, width: W, display: "flex", flexDirection: "column", gap: 16 }}>
        <PCard t={nrem} n={2} jp={"ノンレム[睡眠|すいみん]＝[深|ふか]い[眠|ねむ]り\n[脳|のう]は[休|やす]んでいる"} id="tidur dalam, otak beristirahat" size={40} hl={rem < 0.5} />
        <PCard t={rem} jp={"レム[睡眠|すいみん]＝[浅|あさ]い[眠|ねむ]り\n[脳|のう]は[覚醒時|かくせいじ]に[近|ちか]い"} id="tidur ringan, otak mendekati terjaga" size={40} hl={rem >= 0.5 && dream < 0.5} />
        <PCard t={dream} icon="thought" jp="[夢|ゆめ]はレム[睡眠時|すいみんじ]にみる" id="mimpi dikatakan muncul saat REM" size={40} hl={dream >= 0.5} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5: ③ older adults — shorter, less deep sleep, wake up often. */
const Older: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Waktu") - 4, 14);
  const c = useSpringAt(cue("Tidur") - 4, 14);
  const d = useSpringAt(cue("Karena") - 4, 14);
  const graph = (label: string, levels: number[], t: number, hl: number) => (
    <div style={{ flex: 1, ...rise(t, 0, 30) }}>
      <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.6, textAlign: "center" }}>
        <Jp text={label} kanaColor={INK} />
      </div>
      <svg viewBox="0 0 420 220" width={420} height={220} style={{ overflow: "visible" }}>
        <rect x={0} y={0} width={420} height={220} rx={20} fill="#fff" stroke="#F3DFD0" strokeWidth={5} />
        <g transform="translate(16 14)">
          <Hypno levels={levels} dx={16} h={190} deepHl={hl} />
        </g>
      </svg>
    </div>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[高齢者|こうれいしゃ]の[睡眠|すいみん]", id: "tidur lansia" }} />
      <div style={{ position: "absolute", top: 380, left: L, width: W, display: "flex", gap: 30 }}>
        {graph("[若|わか]い[人|ひと]", YOUNG, a, 0)}
        {graph("[高齢者|こうれいしゃ]", OLD, a, c)}
      </div>
      <div style={{ position: "absolute", top: 740, left: L, width: W, display: "flex", flexDirection: "column", gap: 16 }}>
        <PCard t={b} n={3} jp="[睡眠時間|すいみんじかん]が[短|みじか]くなる" id="waktu tidur lebih pendek" size={42} />
        <PCard t={c} jp="ノンレム[睡眠|すいみん]が[減|へ]る" id="tidur dalam berkurang" size={42} hl={d < 0.5 && c >= 0.5} />
        <PCard t={d} icon="alert" jp={"[尿意|にょうい]や[物音|ものおと]で\n[何度|なんど]も[目|め]が[覚|さ]める"} id="buang air kecil, bunyi kecil: sering terbangun" size={40} hl={d >= 0.5} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: what the care worker can do. */
const Care: React.FC = () => {
  const cue = useCue();
  const rows: { cue: string | string[]; n: number; icon?: Icon15Kind; jp: string; id: string }[] = [
    { cue: "Atur", n: 1, icon: "calendar", jp: "[生活|せいかつ]のリズムを[整|ととの]える", id: "atur ritme hidup" },
    { cue: "Saat", n: 2, icon: "sun", jp: "[起床時|きしょうじ]に[日光|にっこう]を[浴|あ]びる", id: "saat bangun, terkena cahaya matahari" },
    { cue: "Ajak", n: 3, icon: "walkPair", jp: "[適度|てきど]な[運動|うんどう]", id: "bergerak secukupnya" },
    { cue: "Jangan", n: 4, icon: "moon", jp: "[日中|にっちゅう]の[長|なが]い[昼寝|ひるね]をしない", id: "jangan tidur siang terlalu lama" },
    { cue: "Rapikan", n: 5, icon: "house", jp: "[室内環境|しつないかんきょう]を[整|ととの]える", id: "rapikan suasana kamar" },
    { cue: "Kalau", n: 6, icon: "medical", jp: "[支障|ししょう]があれば[医療職|いりょうしょく]と[連携|れんけい]", id: "hidup terganggu: hubungi tenaga medis" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[介護職|かいごしょく]にできること", id: "yang bisa dilakukan petugas" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 10 }}>
        {rows.map((r) => (
          <CareRow key={r.n} at={cue(r.cue)} n={r.n} icon={r.icon} jp={r.jp} id={r.id} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
const CareRow: React.FC<{ at: number; n: number; icon?: Icon15Kind; jp: string; id: string }> = ({ at, n, icon, jp, id }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 14, padding: "4px 18px 6px" }}>
      <NumBadge n={n} size={50} bg={n % 2 ? O : OD} />
      {icon && <Icon15 kind={icon} size={66} />}
      <div style={{ flex: 1 }}>
        <TextPair jp={jp} id={id} size={38} idSize={28} />
      </div>
    </Card>
  );
};

export const SPEC64: UnitSpec = {
  num: 64,
  part: 1,
  series: "[睡眠|すいみん]の[介護|かいご]①",
  seriesId: "Perawatan Tidur",
  stars: 3,
  dir: "v64",
  musicSec: 200,
  terms: ["suimin no kaigo", "suimin no shikumi", "tainai dokei", "non-REM", "Non-REM", "REM", "suimin", "Ikeda-san"],
  spelling: [
    [/^suiming/, "suimin"],
    [/^dokee/, "dokei"],
    [/^nonremu/, "non-REM"],
    [/^Nonremu/, "Non-REM"],
    [/^remu/, "REM"],
    [/^Remu/, "REM"],
  ],
  keep: ["suimin no kaigo", "suimin no shikumi", "tainai dokei", "non-REM suimin", "REM suimin"],
  cover: {
    jp: "[夜中|よなか]に[何度|なんど]も\n[目|め]が[覚|さ]める＝\n[睡眠|すいみん]が[壊|こわ]れた？",
    id: "Terbangun berkali-kali di malam hari: apakah tidurnya rusak?",
    icons: ["moon", "alert", "question"],
  },
  hookCue: "Lansia",
  title: { cue: "Ini", jp: "[睡眠|すいみん]のしくみ", id: "Cara Kerja Tidur", icons: ["moon", "body", "sun"], size: 70, beats: ["Sering"] },
  scenes: [
    { id: "clock", cue: "Pertama", spec: { kind: "custom", C: Clock } },
    { id: "cycle", cue: "Kedua", spec: { kind: "custom", C: Cycle }, enter: "slide" },
    { id: "older", cue: "Ketiga", spec: { kind: "custom", C: Older }, enter: "slide" },
    { id: "care", cue: "Lalu", spec: { kind: "custom", C: Care }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Jam", jp: "[体内時計|たいないどけい]は[朝|あさ]の[光|ひかり]でリセット", id: "jam tubuh diatur ulang cahaya pagi", size: 40 },
      { cue: "itu", jp: "ノンレム＝[深|ふか]い[眠|ねむ]り\nレム＝[浅|あさ]い[眠|ねむ]り（[夢|ゆめ]）", id: "non-REM dalam, REM ringan (mimpi)", size: 40 },
      { cue: "Pada", jp: "[高齢者|こうれいしゃ]はノンレムが[減|へ]る\n→[目|め]が[覚|さ]めやすい", id: "lansia: non-REM berkurang, mudah terbangun", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[池田|いけだ]さん",
    lines: ["[池田|いけだ]さんは、[夜|よる]に[何度|なんど]も[目|め]が[覚|さ]める", "[利用者|りようしゃ]の[睡眠|すいみん]を[整|ととの]えたい"],
    ask: "どうする？",
    idLines: ["[池田|いけだ]さん ingin membantu tidur pengguna yang sering terbangun di malam hari.", "Apa yang dilakukan?"],
    askCue: "Mana",
    A: { jp: "カーテンを[閉|し]めたまま、[昼|ひる]も[長|なが]く\n[寝|ね]かせて[睡眠時間|すいみんじかん]を[補|おぎな]う", id: "tirai tertutup, pengguna tidur siang lama", size: 38 },
    B: { jp: "[起床時|きしょうじ]に[日光|にっこう]を[浴|あ]びる[機会|きかい]をつくり、\n[適度|てきど]に[体|からだ]を[動|うご]かす", id: "pengguna terkena cahaya matahari saat bangun, lalu bergerak secukupnya", size: 38 },
    bEnd: "secukupnya",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video64 = makeUnitVideo(SPEC64);
export const calculateVideo64Metadata = makeMetadata(SPEC64);
