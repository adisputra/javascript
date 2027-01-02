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

// Video 111 · 労働関連の法律 (★, kuis B, jawaban di layar). Cards dimmed from the scene start, lit when named.
// Contract drawing: no numbers, no signature (quiz material). Break bar: no example 7時間/30分.

const MATSUO: ClayPersonProps = { role: "staff", sex: "m", hair: "short", hairColor: "#3E3530", shirt: "#B9A88F", smile: 0.4 };
const OD = "#C2410C";
const GREY = "#CFC4B8";

const Note: React.FC<{ at: number }> = ({ at }) => {
  const o = useLit(at);
  return (
    <div style={{ position: "absolute", left: L, top: 1282, width: W, textAlign: "center", fontSize: 28, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.5, ...op(o) }}>
      <Jp text="2027[年|ねん]1[月|がつ][現在|げんざい]" kanaColor={CLAY_MUTED} />
      <span style={{ marginLeft: 16 }}>per Januari 2027</span>
    </div>
  );
};

// ---------- scenes 3a–3c: 労働基準法 ----------
/** contract sheet (lines only, no numbers, no signature); one line struck (dark orange, no red: red blends to pink in the encode) and replaced by the legal standard */
const Contract: React.FC<{ o: number; strike: number; swap: number }> = ({ o, strike, swap }) => {
  const h = 200;
  const px = 60;
  const pw = 300;
  const rows = [40, 68, 96, 124];
  return (
    <div style={{ position: "relative", width: W, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM, overflow: "hidden", flexShrink: 0, ...op(o) }}>
      <div style={{ position: "absolute", left: px, top: 22, width: pw, height: h - 44, borderRadius: 18, background: "#FFFDF9", boxShadow: RAISED_SM }}>
        <svg width={pw} height={h - 44} style={{ position: "absolute", left: 0, top: 0 }}>
          <rect x={28} y={12} width={120} height={12} rx={6} fill={GREY} />
          {rows.map((y, i) => (
            <rect key={i} x={28} y={y} width={pw - 56 - (i === 3 ? 60 : 0)} height={12} rx={6} fill={GREY} />
          ))}
          <g opacity={strike}>
            <line x1={18} y1={102} x2={pw - 18} y2={102} stroke={OD} strokeWidth={10} strokeLinecap="round" />
          </g>
        </svg>
      </div>
      <svg width={120} height={60} style={{ position: "absolute", left: px + pw + 20, top: h / 2 - 30, ...op(swap) }}>
        <path d="M6 30 L92 30 M70 10 L100 30 L70 50" stroke={O} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: px + pw + 150, top: h / 2 - 62, width: W - (px + pw + 150) - 40, height: 124, borderRadius: 28, background: O, display: "flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF", fontSize: 40, fontWeight: 900, lineHeight: 1.5, ...op(swap) }}>
        <span>
          <Jp text="[法律|ほうりつ]の[基準|きじゅん]" kanaColor="#FFFFFF" />
        </span>
      </div>
    </div>
  );
};

const Kijun1: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "20px 28px 22px" };
  const bila = cue("Bila");
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[労働基準法|ろうどうきじゅんほう]" id="undang-undang standar kerja" />
      <Col top={430} gap={20}>
        <Dim at={cue("menetapkan")} icon="scale" jp="[労働条件|ろうどうじょうけん]の[最低基準|さいていきじゅん]" id={"standar paling rendah\nuntuk syarat kerja"} size={44} style={pad} idLine={1.3} />
        <Contract o={useLit(bila)} strike={useLit(cue("tidak"))} swap={useLit(cue("diganti"))} />
        <Dim at={bila} icon="contractNo" jp="[基準|きじゅん]より[低|ひく]い[部分|ぶぶん]は[無効|むこう]" id={"bagian di bawah standar tidak sah,\ndiganti standar hukum"} size={42} hl style={pad} idLine={1.3} />
        <Dim at={cue("Pekerja")} icon="people" jp="パート・[外国人|がいこくじん]も[対象|たいしょう]" id={"pekerja paruh waktu\ndan pekerja asing juga dilindungi"} size={42} style={pad} idLine={1.3} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 4a–4c: three standards ----------
/** work-time bar: work | break (in the middle) | work — no durations written */
const BreakBar: React.FC<{ o: number }> = ({ o }) => {
  const bw = W - 96;
  const h = 72;
  const seg = (w: number, bg: string, jp: string, color: string, extra: React.CSSProperties = {}) => (
    <div style={{ width: w, height: h, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 900, color, lineHeight: 1.5, boxSizing: "border-box", ...extra }}>
      <span>
        <Jp text={jp} kanaColor={color} />
      </span>
    </div>
  );
  return (
    <div style={{ display: "flex", width: bw, borderRadius: 22, overflow: "hidden", ...op(o) }}>
      {seg(bw * 0.38, O, "[仕事|しごと]", "#FFFFFF")}
      {seg(bw * 0.24, "#FFF3E2", "[休憩|きゅうけい]", OD, { border: `4px solid ${O}` })}
      {seg(bw * 0.38, O, "[仕事|しごと]", "#FFFFFF")}
    </div>
  );
};

/** rule row inside the break panel: `parent` = panel opacity (the row is never dimmer than DIM overall) */
const Rule: React.FC<{ at: number; jp: string; id: string; parent: number }> = ({ at, jp, id, parent }) => {
  const { od } = useTone();
  const o = Math.min(1, useLit(at) / parent);
  return (
    <div style={{ borderRadius: 20, background: "#FBF3EA", padding: "2px 18px 8px", ...op(o) }}>
      <div style={{ fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.25 }}>{id}</div>
    </div>
  );
};

const Kyuukei: React.FC<{ at: number; r1: number; r2: number; r3: number }> = ({ at, r1, r2, r3 }) => {
  const o = useLit(at);
  const bar = Math.min(1, useLit(r3) / o);
  return (
    <div style={{ width: W, borderRadius: 32, background: CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, padding: "10px 24px 16px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 8, ...op(o) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Icon15 kind="plate" size={64} />
        <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
          <Jp text="[休憩|きゅうけい]" kanaColor={INK} />
        </div>
      </div>
      <Rule at={r1} parent={o} jp="6[時間|じかん]を[超|こ]える → 45[分|ふん][以上|いじょう]" id="kerja lebih dari 6 jam: minimal 45 menit" />
      <Rule at={r2} parent={o} jp="8[時間|じかん]を[超|こ]える → 1[時間|じかん][以上|いじょう]" id="kerja lebih dari 8 jam: minimal 1 jam" />
      <Rule at={r3} parent={o} jp="[仕事|しごと]の[途中|とちゅう]に" id="diberikan di tengah jam kerja" />
      <div style={{ display: "flex", justifyContent: "center" }}>
        <BreakBar o={bar} />
      </div>
    </div>
  );
};

const Kijun2: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "14px 28px 16px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[労働基準法|ろうどうきじゅんほう]" id="tiga standar yang penting" />
      <Col top={410} gap={14}>
        <Dim at={cue("Jam")} icon="clock" jp="1[日|にち]8[時間|じかん]・1[週間|しゅうかん]40[時間|じかん]" id={"8 jam sehari, 40 jam seminggu,\ntidak termasuk istirahat"} size={42} style={pad} idLine={1.3} idSize={28} />
        <Kyuukei at={cue("Istirahat")} r1={cue("Kerja")} r2={cue("Lebih")} r3={cue("Waktunya")} />
        <Dim at={cue("Hari")} icon="calendar" jp="[毎週|まいしゅう]1[日|にち][以上|いじょう]の[休日|きゅうじつ]" id="libur minimal 1 hari tiap minggu" size={42} style={pad} idLine={1.3} idSize={28} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 5a–5d: 労働安全衛生法 (title panel at the end of part 1) ----------
const Anzen: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Mulai")];
  const big = { padding: "40px 28px 42px" };
  const pad = { padding: "30px 28px 32px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[労働安全衛生法|ろうどうあんぜんえいせいほう]" id="keselamatan dan kesehatan kerja" size={60} />
      <Fader from={b[0]} to={b[1]} first>
        <Col top={430} gap={22}>
          <Dim at={cue(["Kedua", "roudou"])} icon="shield" jp="[安全|あんぜん]と[健康|けんこう]を[守|まも]る" id={"keselamatan dan kesehatan\ndi tempat kerja"} size={46} hl style={big} idLine={1.3} />
          <Dim at={cue("Kenkou")} icon="clipboard" jp="[健康診断|けんこうしんだん]：[年|ねん]1[回|かい]" id={"pemeriksaan kesehatan:\nminimal setahun sekali"} size={46} style={big} idLine={1.3} />
          <Dim at={cue("Untuk")} icon="moon" jp="[夜勤|やきん]：6か[月|げつ]に1[回|かい]" id={"pekerja malam:\nsetiap 6 bulan"} size={46} style={big} idLine={1.3} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <Col top={430} gap={22}>
          <Dim at={b[1]} icon="medical" jp="50[人|にん][以上|いじょう]の[職場|しょくば]：[産業医|さんぎょうい]" id={"tempat kerja 50 orang ke atas:\nwajib ada dokter perusahaan"} size={42} style={pad} idLine={1.3} />
          <Dim at={cue("stress check")} icon="moodWave" jp="50[人|にん][以上|いじょう]：ストレスチェック [年|ねん]1[回|かい]" id="pemeriksaan stres setahun sekali" size={40} style={pad} idLine={1.3} />
          <Dim at={cue("Hasilnya")} icon="envelope" jp="[結果|けっか]は[本人|ほんにん]へ" id={"hasilnya ke pekerja,\nke perusahaan hanya bila ia setuju"} size={44} hl style={pad} idLine={1.3} />
        </Col>
        <Note at={b[1]} />
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scenes 6a–6c: 労災保険 ----------
const Rousai: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "20px 28px 22px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[労災保険|ろうさいほけん]" id="asuransi kecelakaan kerja" />
      <Col top={430} gap={18}>
        <Dim at={cue("cedera")} icon="alert" jp="[仕事中|しごとちゅう]・[通勤中|つうきんちゅう]のけが" id={"cedera karena pekerjaan\natau di perjalanan kerja"} size={42} style={pad} idLine={1.3} />
        <Dim at={cue("Semua")} icon="people" jp="[働|はたら]く[人|ひと][全員|ぜんいん]が[対象|たいしょう]" id={"untuk semua pekerja,\ntermasuk paruh waktu"} size={42} style={pad} idLine={1.3} />
        <Dim at={cue("Iurannya")} icon="coin" jp="[保険料|ほけんりょう]は[全額|ぜんがく][事業主|じぎょうぬし]" id={"iuran ditanggung penuh\noleh pemberi kerja"} size={42} hl style={pad} idLine={1.3} />
        <Dim at={cue("Urusannya")} icon="building" jp="[労働基準監督署|ろうどうきじゅんかんとくしょ]" id={"kantor pengawas\nstandar kerja"} size={42} style={pad} idLine={1.3} />
      </Col>
    </AbsoluteFill>
  );
};

export const SPEC111: UnitSpec = {
  num: 111,
  part: 1,
  series: "[労働|ろうどう]の[法律|ほうりつ]",
  seriesId: "Hukum Pekerjaan",
  stars: 1,
  dir: "v111",
  musicSec: 200,
  look: "clay",
  terms: ["roudou", "kanren", "houritsu", "kijun", "hou", "anzen", "eisei", "kenkou", "shindan", "sangyoui", "stress", "check", "rousai", "hoken", "kantokusho", "Roudou", "Kenkou", "Matsuo-san"],
  spelling: [
    [/^kanreng/, "kanren"],
    [/^kijung/, "kijun"],
    [/^anzeng/, "anzen"],
    [/^shindang/, "shindan"],
    [/^hokeng/, "hoken"],
  ],
  merge: [
    ["sutoresu chekku", "stress check"],
    ["delapan jam", "8 jam"],
    ["empat puluh jam", "40 jam"],
    ["enam jam", "6 jam"],
    ["tujuh jam", "7 jam"],
    ["satu jam", "1 jam"],
    ["empat puluh lima menit", "45 menit"],
    ["tiga puluh menit", "30 menit"],
    ["satu hari", "1 hari"],
    ["enam bulan", "6 bulan"],
    ["lima puluh pekerja", "50 pekerja"],
  ],
  keep: ["roudou kanren no houritsu", "roudou kijun hou", "Roudou kijun hou", "roudou anzen eisei hou", "Roudou anzen eisei hou", "Kenkou shindan", "rousai hoken", "roudou kijun kantokusho", "stress check", "Matsuo-san"],
  cover: { jp: "[働|はたら]く[人|ひと]を[守|まも]るのは？", size: 74, id: "Siapa yang menjaga\npara pekerja kaigo?", icons: ["question"] },
  hookCue: "Pekerja",
  title: { cue: "Temanya", jp: "[労働関連|ろうどうかんれん]の[法律|ほうりつ]", id: "Hukum tentang pekerjaan", icons: ["gavel"], size: 70, cardLead: 30 },
  scenes: [
    { id: "kijun1", cue: "Pertama", spec: { kind: "custom", C: Kijun1 }, enter: "slide" },
    { id: "kijun2", cue: "Ada", spec: { kind: "custom", C: Kijun2 }, enter: "slide" },
    { id: "anzen", cue: "Kedua", spec: { kind: "custom", C: Anzen }, enter: "slide" },
    { id: "rousai", cue: "Ketiga", spec: { kind: "custom", C: Rousai }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    textIn: "right",
    rows: [
      { cue: "Roudou", jp: "[労働基準法|ろうどうきじゅんほう]", id: "standar paling rendah syarat kerja", size: 56 },
      { cue: ["syarat", "Roudou"], jp: "[労働安全衛生法|ろうどうあんぜんえいせいほう]", id: "keselamatan dan kesehatan pekerja", size: 56, lead: 15 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: MATSUO,
    who: "[松尾|まつお]さん",
    lines: ["[松尾|まつお]さんは1[日|にち]7[時間|じかん][働|はたら]きます", "（[休憩|きゅうけい]を[除|のぞ]く）。", "[署名|しょめい]した[契約書|けいやくしょ]では、", "[休憩|きゅうけい]は30[分|ぷん]です。"],
    ask: "[休憩|きゅうけい]は[最低|さいてい][何分|なんぷん][必要|ひつよう]ですか。",
    idLines: ["[松尾|まつお]さん bekerja 7 jam sehari,", "di luar istirahat.", "Di kontrak yang sudah ditandatangani,", "istirahatnya 30 menit.", "Minimal berapa istirahat yang harus diberikan?"],
    askCue: "Minimal",
    A: { jp: "30[分|ぷん]。[契約書|けいやくしょ]に[署名|しょめい]したから", id: "karena kontraknya sudah ditandatangani", size: 34 },
    B: { jp: "45[分|ふん]。6[時間|じかん]を[超|こ]えて[働|はたら]くから", id: "karena kerjanya lebih dari 6 jam", size: 34 },
    bEnd: ["B", "6 jam"],
    size: 34,
    answer: { letter: "B", why: "[基準|きじゅん]より[低|ひく]い[部分|ぶぶん]は[無効|むこう]", whyId: "Hanya bagian itu yang tidak sah,\ndiganti minimal 45 menit" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video111 = withRtMin(makeUnitVideo(SPEC111));
export const calculateVideo111Metadata = makeMetadata(SPEC111);
