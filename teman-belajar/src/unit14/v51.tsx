import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import { Icon15 } from "../unit15/Icons15";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { CREAM, GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 51 · 障害者福祉① · 障害者基本法 (★★★, kuis A). Unit 14, built on the Unit 15 engine.

const L = SAFE.left;
const W = SAFE_WIDTH;

/** Scene 4: two-floor building — foundation (orange) = 障害者基本法, upper floor (grey) = 障害者総合支援法. */
const Building: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const upper = useSpringAt(cue() - 4, 14);
  const base = useSpringAt(cue("kihonhou") - 6, 14);
  const glow = interpolate(frame, [cue("fondasinya") - 4, cue("fondasinya") + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bx = L + 30;
  const bw = W - 60;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "2つの[法律|ほうりつ]", id: "dua undang-undang, jangan tertukar" }} />
      {/* roof + upper floor */}
      <div style={{ position: "absolute", left: bx + 40, top: 420, width: bw - 80, ...rise(upper, 0, -60) }}>
        <svg width={bw - 80} height={110} style={{ display: "block" }}>
          <path d={`M10 104 L${(bw - 80) / 2} 8 L${bw - 90} 104 Z`} fill="#E4DCD6" stroke={GREY} strokeWidth={8} strokeLinejoin="round" />
        </svg>
        <div style={{ background: "#F1ECE8", border: `8px solid ${GREY}`, borderTop: "none", borderRadius: "0 0 10px 10px", padding: "22px 20px 26px", textAlign: "center" }}>
          <div style={{ fontSize: 30, fontWeight: 900, color: "#8A7D74", letterSpacing: "0.1em" }}>2F</div>
          <div style={{ fontSize: 54, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[障害者総合支援法|しょうがいしゃそうごうしえんほう]" kanaColor={INK} />
          </div>
          <div style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            ＝サービスの<Jp text="[使|つか]い[方|かた]" kanaColor={INK} />
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: "#6F625A" }}>cara memakai layanan</div>
        </div>
      </div>
      {/* foundation */}
      <div
        style={{
          position: "absolute",
          left: bx,
          top: 960,
          width: bw,
          boxSizing: "border-box",
          background: O,
          borderRadius: 18,
          padding: "18px 20px 24px",
          textAlign: "center",
          color: "#FFFFFF",
          boxShadow: `0 0 ${40 * glow}px ${16 * glow}px rgba(232,89,12,${0.45 * glow})`,
          ...popIn(base, 0.7),
        }}
      >
        <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text="[障害者基本法|しょうがいしゃきほんほう]" kanaColor="#FFFFFF" />
        </div>
        <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          ＝<Jp text="[土台|どだい]" kanaColor="#FFFFFF" />
          <span style={{ fontSize: 34, marginLeft: 14 }}>fondasi</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6b: 障害 ＋ 社会的障壁 → 生活が制限される. */
const Formula: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("disabilitas") - 6, 14);
  const b = useSpringAt(cue("shakaiteki") - 6, 14);
  const r = useSpringAt(cue("hambatan") - 2, 14);
  const box = (t: number, icon: "body" | "barrier", jp: string, id: string) => (
    <Card accent={O} style={{ ...popIn(t, 0.6), width: 380, boxSizing: "border-box", padding: "16px 12px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <Icon15 kind={icon} size={130} />
      <TextPair jp={jp} id={id} size={50} idSize={30} align="center" />
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[障害者|しょうがいしゃ]とは", id: "siapa penyandang disabilitas" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {box(a, "body", "[障害|しょうがい]", "disabilitas")}
        <div style={{ fontSize: 96, fontWeight: 900, color: OD, opacity: b }}>＋</div>
        {box(b, "barrier", "[社会的障壁|しゃかいてきしょうへき]", "hambatan sosial")}
      </div>
      <svg style={{ position: "absolute", left: 540 - 40, top: 800, opacity: r }} width={80} height={110}>
        <path d="M40 6 V80 M14 58 L40 92 L66 58" stroke={OD} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", top: 930, left: L, width: W, textAlign: "center", ...rise(r, 0, 60) }}>
        <div style={{ display: "inline-block", background: O, color: "#FFFFFF", borderRadius: 28, padding: "10px 40px 18px" }}>
          <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[生活|せいかつ]が[制限|せいげん]される" kanaColor="#FFFFFF" />
          </div>
          <div style={{ fontSize: 34, fontWeight: 900 }}>hidup terus sangat terbatas</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Ramp (slope) icon, drawn here: grey stairs are replaced by an orange ramp. */
const Ramp: React.FC<{ size?: number }> = ({ size = 160 }) => (
  <svg viewBox="0 0 100 100" width={size} height={size}>
    <path d="M8 86 L92 34 V86 Z" fill={O} />
    <path d="M8 86 H92" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M14 70 L86 26" stroke={OD} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

/** Scene 7: 差別の禁止 + 合理的配慮 (stairs "?" → ramp, 負担が重すぎない). */
const Discrim: React.FC = () => {
  const cue = useCue();
  const ban = useSpringAt(cue() - 2, 14);
  const st = useSpringAt(cue("hambatan") - 6, 14);
  const ramp = useSpringAt(cue("dihapus") - 2, 14);
  const load = useSpringAt(cue("bebannya") - 4, 14);
  const gr = useSpringAt(cue("gouriteki") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 200, left: L, width: W, ...rise(ban, 0, 40) }}>
        <Card accent={O} style={{ display: "flex", alignItems: "center", gap: 22, padding: "12px 26px 16px" }}>
          <Icon15 kind="gavel" size={100} />
          <TextPair jp="[差別|さべつ]の[禁止|きんし]" id="larangan diskriminasi" size={64} idSize={34} />
        </Card>
      </div>
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
        <div style={{ position: "relative", ...popIn(st, 0.6) }}>
          <Icon15 kind="stairs" size={170} dim />
          <div style={{ position: "absolute", right: -16, top: -16, width: 70, height: 70, borderRadius: 35, background: OD, color: "#FFFFFF", fontSize: 50, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>?</div>
        </div>
        <svg width={110} height={60} style={{ opacity: ramp }}>
          <path d="M6 30 H88 M66 10 L94 30 L66 50" stroke={OD} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={popIn(ramp, 0.6)}>
          <Ramp size={180} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 680, left: L, width: W, textAlign: "center", ...rise(load, 0, 40) }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 18, background: CREAM, border: `5px solid ${OD}`, borderRadius: 24, padding: "8px 24px 12px" }}>
          <Icon15 kind="scale" size={84} />
          <TextPair jp="[負担|ふたん]が[重|おも]すぎないとき" id="bila bebannya tidak berlebihan" size={46} idSize={28} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 880, left: L, width: W, textAlign: "center", ...popIn(gr, 0.6) }}>
        <div style={{ display: "inline-block", background: O, color: "#FFFFFF", borderRadius: 28, padding: "10px 44px 18px" }}>
          <div style={{ fontSize: 80, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[合理的配慮|ごうりてきはいりょ]" kanaColor="#FFFFFF" />
          </div>
          <div style={{ fontSize: 38, fontWeight: 900 }}>penyesuaian yang wajar</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 9: 障害者基本計画 (政府) → 障害者政策委員会 (memantau) → 内閣府. */
const Plan: React.FC = () => {
  const cue = useCue();
  const p = useSpringAt(cue() - 2, 14);
  const g = useSpringAt(cue("rencana") - 4, 14);
  const m = useSpringAt(cue("Pelaksanaannya") - 4, 14);
  const n = useSpringAt(cue("naikakufu") - 4, 14);
  const arrow = (t: number) => (
    <svg width={80} height={70} style={{ opacity: t, alignSelf: "center" }}>
      <path d="M40 4 V52 M18 34 L40 62 L62 34" stroke={OD} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  const card = (t: number, icon: "plan" | "magnifier" | "cityHall", jp: string, id: string, size = 54, extra?: React.ReactNode, hl?: boolean) => (
    <Card accent={O} style={{ ...rise(t, 0, 60), display: "flex", alignItems: "center", gap: 22, padding: "14px 26px 18px", background: hl ? "#FFF0E6" : undefined }}>
      <Icon15 kind={icon} size={110} />
      <div>
        <TextPair jp={jp} id={id} size={size} idSize={32} />
        {extra}
      </div>
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 200, left: L, width: W, display: "flex", flexDirection: "column", gap: 4 }}>
        {card(
          p,
          "plan",
          "[障害者基本計画|しょうがいしゃきほんけいかく]",
          "rencana dasar",
          54,
          <div style={{ ...popIn(g, 0.6), display: "inline-block", marginTop: 8, background: OD, color: "#FFFFFF", borderRadius: 14, padding: "0 14px 4px", fontSize: 32, fontWeight: 900, lineHeight: 1.6 }}>
            ※<Jp text="[政府|せいふ]が[策定|さくてい]" kanaColor="#FFFFFF" /> <span style={{ fontSize: 26 }}>disusun pemerintah</span>
          </div>,
        )}
        {arrow(m)}
        {card(m, "magnifier", "[障害者政策委員会|しょうがいしゃせいさくいいんかい]", "memantau pelaksanaan", 50)}
        {arrow(n)}
        {card(n, "cityHall", "[内閣府|ないかくふ]", "Kantor Kabinet", 70, undefined, true)}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 10: 障害者週間 12月3日〜9日. */
const Week: React.FC = () => {
  const cue = useCue();
  const c = useSpringAt(cue() - 2, 14);
  const name = useSpringAt(cue("shuukan") - 6, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 230, left: L, width: W, textAlign: "center", ...popIn(c, 0.6) }}>
        <Icon15 kind="calendar" size={260} />
        <div style={{ fontSize: 96, fontWeight: 900, color: O, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text="12[月|がつ][3日|みっか]〜[9日|ここのか]" kanaColor={INK} />
        </div>
        <div style={{ fontSize: 40, fontWeight: 900, color: INK }}>3–9 Desember</div>
      </div>
      <div style={{ position: "absolute", top: 820, left: L, width: W, textAlign: "center", ...rise(name, 0, 50) }}>
        <div style={{ display: "inline-block", background: O, color: "#FFFFFF", borderRadius: 28, padding: "10px 44px 18px" }}>
          <div style={{ fontSize: 80, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[障害者週間|しょうがいしゃしゅうかん]" kanaColor="#FFFFFF" />
          </div>
          <div style={{ fontSize: 38, fontWeight: 900 }}>Minggu Penyandang Disabilitas</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SPEC51: UnitSpec = {
  num: 51,
  part: 1,
  series: "[障害者福祉|しょうがいしゃふくし]①",
  seriesId: "Kesejahteraan Penyandang Disabilitas",
  stars: 3,
  dir: "v51",
  musicSec: 200,
  terms: [
    "shougaisha fukushi",
    "shougaisha kihonhou",
    "Kihonhou",
    "kihonhou",
    "shougaisha sougou shienhou",
    "kyousei shakai",
    "Shougaisha",
    "shougaisha",
    "hattatsu shougai",
    "shakaiteki shouheki",
    "gouriteki hairyo",
    "shuwa",
    "shougaisha kihon keikaku",
    "shougaisha seisaku iinkai",
    "naikakufu",
    "Naikakufu",
    "shougaisha shuukan",
    "Shougaisha shuukan",
    "Kousei roudoushou",
    "Itou-san",
  ],
  spelling: [
    [/^([Kk])ihong-hou/, "$1ihonhou"],
    [/^([Kk])ihong/, "$1ihon"],
    [/^([Ss])hieng-hou/, "$1hienhou"],
    [/^shakai-teki/, "shakaiteki"],
    [/^gouri-teki/, "gouriteki"],
    [/^iing-kai/, "iinkai"],
    [/^shuukang/, "shuukan"],
    [/^roudou-shou/, "roudoushou"],
  ],
  keep: [
    "shougaisha fukushi",
    "shougaisha kihonhou",
    "shougaisha sougou shienhou",
    "kyousei shakai",
    "hattatsu shougai",
    "shakaiteki shouheki",
    "gouriteki hairyo",
    "shougaisha kihon keikaku",
    "shougaisha seisaku iinkai",
    "shougaisha shuukan",
    "Shougaisha shuukan",
    "Kousei roudoushou",
    "Kantor Kabinet",
    "hambatan sosial",
    "penyesuaian yang wajar",
    "seribu sembilan ratus tujuh puluh",
  ],
  cover: {
    jp: "12[月|がつ][3日|みっか]〜[9日|ここのか]の\n[障害者週間|しょうがいしゃしゅうかん]、\nもとの[法律|ほうりつ]は？",
    id: "Dasarnya undang-undang apa?",
    icons: ["calendar", "question"],
  },
  hookCue: "Tiga",
  title: { cue: "Ini", jp: "[障害者基本法|しょうがいしゃきほんほう]", id: "UU Dasar Penyandang Disabilitas", icons: ["doc", "people", "scale"], size: 84, beats: ["kihonhou"] },
  scenes: [
    {
      id: "year",
      cue: "Undang-undang",
      spec: {
        kind: "list",
        head: { jp: "1970[年|ねん]", id: "lahir tahun 1970", size: 96 },
        top: 470,
        items: [{ cue: "menetapkan", icon: "doc", jp: "[障害者施策|しょうがいしゃしさく]の[基本|きほん]", id: "hal-hal dasar kebijakan disabilitas", size: 60 }],
      },
    },
    { id: "building", cue: "Aturan", spec: { kind: "custom", C: Building }, enter: "slide" },
    {
      id: "purpose",
      cue: "Tujuannya",
      spec: {
        kind: "list",
        head: { jp: "[目的|もくてき]", id: "tujuan" },
        items: [
          { cue: "kyousei", icon: "people", jp: "[共生社会|きょうせいしゃかい]", id: "masyarakat hidup bersama", size: 64 },
          { cue: "masyarakat", icon: "family", jp: "[障害|しょうがい]の[有無|うむ]で\n[分|わ]け[隔|へだ]てられない", id: "tidak dipisahkan karena ada/tidaknya disabilitas", size: 54 },
        ],
      },
    },
    {
      id: "define",
      cue: "Shougaisha",
      spec: {
        kind: "iconRow",
        head: { jp: "[障害者|しょうがいしゃ]の[定義|ていぎ]", id: "definisi penyandang disabilitas" },
        items: [
          { cue: "fisik", icon: "body", jp: "[身体|しんたい]", id: "fisik" },
          { cue: "intelektual", icon: "bulb", jp: "[知的|ちてき]", id: "intelektual" },
          { cue: "mental", icon: "heart", jp: "[精神|せいしん]", id: "mental" },
        ],
        foot: { cue: "hattatsu", icon: "heart", jp: "※[発達障害|はったつしょうがい]を[含|ふく]む", id: "termasuk gangguan perkembangan", size: 50 },
      },
    },
    { id: "formula", cue: "hidupnya", spec: { kind: "custom", C: Formula } },
    { id: "discrim", cue: "Hukum", spec: { kind: "custom", C: Discrim }, enter: "slide" },
    {
      id: "shuwa",
      cue: "Bahasa",
      spec: {
        kind: "list",
        head: { jp: "[手話|しゅわ]", id: "bahasa isyarat", size: 96 },
        top: 470,
        items: [{ cue: "shuwa", icon: "handSign", jp: "[手話|しゅわ]も[言語|げんご]", id: "bahasa isyarat juga bahasa", size: 72 }],
      },
    },
    { id: "plan", cue: "Pemerintah", spec: { kind: "custom", C: Plan } },
    { id: "week", cue: "Minggu", spec: { kind: "custom", C: Week }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Kihonhou", jp: "[基本法|きほんほう]＝[基本|きほん]・1970[年|ねん]", id: "hal dasar, sejak 1970", size: 46 },
      { cue: "Shougaisha", jp: "[障害者|しょうがいしゃ]＝[障害|しょうがい]＋[社会的障壁|しゃかいてきしょうへき]", id: "disabilitas + hambatan sosial", size: 40 },
      { cue: ["sosial", "Shougaisha"], jp: "[障害者週間|しょうがいしゃしゅうかん]＝12[月|がつ][3日|みっか]〜[9日|ここのか]", id: "3–9 Desember", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[伊藤|いとう]さん",
    lines: ["[伊藤|いとう]さん「[障害者政策委員会|しょうがいしゃせいさくいいんかい]は", "[福祉|ふくし]のことだから", "[厚生労働省|こうせいろうどうしょう]にあるはず」"],
    ask: "[本当|ほんとう]はどこ？",
    idLines: ["[伊藤|いとう]さん yakin lembaga ini ada di Kementerian Kesehatan, Tenaga Kerja & Kesejahteraan karena urusan kesejahteraan.", "Sebenarnya di mana?"],
    askCue: "Di",
    A: { jp: "[内閣府|ないかくふ]", id: "Kantor Kabinet" },
    B: { jp: "[厚生労働省|こうせいろうどうしょう]", id: "Kementerian Kesehatan, Tenaga Kerja & Kesejahteraan" },
    bEnd: "roudoushou",
    size: 36,
  },
  ctaCue: "Simpan",
};

export const Video51 = makeUnitVideo(SPEC51);
export const calculateVideo51Metadata = makeMetadata(SPEC51);
