import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { CLAY_BG, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, Fader, L, SubHead, W, op, useLit, withRtMin } from "./kit";

// Video 106 · チームマネジメント (★★, kuis A, jawaban di layar). DRAFT: cues from the script, timings from fakevo
// (check every cue against the real vo.json). Cards dimmed from the scene start, lit when named.
// PDCA: four clay circles clockwise, arrow from A back to P. SDS: no night class / money picture (quiz material).
// PDCA, OJT, Off-JT, SDS are written like this in Japan too (not romaji).

const MARUYAMA: ClayPersonProps = { role: "staff", sex: "m", hair: "short", hairColor: "#3E3530", shirt: "#A9B8C8", smile: 0.4 };
const OD = "#C2410C";

const Panel: React.FC<{ top: number; h: number; o?: number; children: React.ReactNode }> = ({ top, h, o = 1, children }) => (
  <div style={{ position: "absolute", left: L, top, width: W, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM, overflow: "hidden", ...op(o) }}>{children}</div>
);

type Step = { k: string; jp: string; id: string; cue: string };
const STEPS: Step[] = [
  { k: "P", jp: "[計画|けいかく]", id: "rencana", cue: "Plan" },
  { k: "D", jp: "[実行|じっこう]", id: "jalankan", cue: "Do" },
  { k: "C", jp: "[評価|ひょうか]", id: "periksa hasil", cue: "Check" },
  { k: "A", jp: "[改善|かいぜん]", id: "perbaiki", cue: "Action" },
];

const Bubble: React.FC<{ s: Step; x: number; y: number; r: number; o: number; hl?: boolean }> = ({ s, x, y, r, o, hl }) => {
  const { od } = useTone();
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: CLAY_BG }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: hl ? "#FFF3E2" : CLAY_BG, boxShadow: RAISED_SM, outline: `4px solid ${O}`, outlineOffset: -4, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", ...op(o) }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: O, lineHeight: 1 }}>{s.k}</div>
      <div style={{ fontSize: 36, fontWeight: 900, color: INK, lineHeight: 1.45 }}>
        <Jp text={s.jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 20, fontWeight: 900, color: od, lineHeight: 1.1, marginBottom: 16 }}>{s.id}</div>
    </div>
    </div>
  );
};

/** PDCA ring: P top, D right, C bottom, A left (clockwise), arrows on the ring between them */
const PdcaRing: React.FC<{ top: number; h: number; lit: number[]; ring: number; back: number; hlC?: boolean }> = ({ top, h, lit, ring, back, hlC }) => {
  const cx = W / 2;
  const cy = h / 2;
  const r = 104;
  const R = h / 2 - r - 22; // circles P/C keep >=16 px from the panel edge
  const pos = (deg: number) => ({ x: cx + R * Math.sin((deg * Math.PI) / 180), y: cy - R * Math.cos((deg * Math.PI) / 180) });
  const head = (deg: number) => {
    const p = pos(deg);
    const a = (deg * Math.PI) / 180;
    const tx = Math.cos(a);
    const ty = Math.sin(a); // tangent, clockwise
    const nx = -ty;
    const ny = tx;
    const s = 26;
    return `M${p.x - tx * s + nx * s * 0.8} ${p.y - ty * s + ny * s * 0.8} L${p.x + tx * s * 0.6} ${p.y + ty * s * 0.6} L${p.x - tx * s - nx * s * 0.8} ${p.y - ty * s - ny * s * 0.8}`;
  };
  return (
    <Panel top={top} h={h}>
      <svg width={W} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* ring as four quarter arcs: P→D, D→C, C→A light with the ring; A→P (line + head) lights at "kembali" */}
        {[0, 90, 180, 270].map((d) => {
          const a = pos(d);
          const b = pos(d + 90);
          const o = d === 270 ? back : ring;
          return (
            <g key={d} opacity={o}>
              <path d={`M${a.x} ${a.y} A${R} ${R} 0 0 1 ${b.x} ${b.y}`} stroke={O} strokeWidth={10} fill="none" />
              <path d={head(d + 45)} stroke={O} fill={O} strokeWidth={8} strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: cx - 120, top: cy - 34, width: 240, textAlign: "center", fontSize: 52, fontWeight: 900, color: OD, lineHeight: 1.3, ...op(ring) }}>PDCA</div>
      {STEPS.map((s, i) => {
        const p = pos(i * 90);
        return <Bubble key={s.k} s={s} x={p.x} y={p.y} r={r} o={lit[i]} hl={hlC && i === 2} />;
      })}
    </Panel>
  );
};

/** compact PDCA row (example page): P → D → C → A; D highlighted during the example, C from "Setelah satu minggu" */
const PdcaRow: React.FC<{ top: number; active: number }> = ({ top, active }) => {
  const { od } = useTone();
  return (
    <div style={{ position: "absolute", left: L, top, width: W, display: "flex", alignItems: "center", gap: 6 }}>
      {STEPS.map((s, i) => (
        <React.Fragment key={s.k}>
          <div style={{ flex: 1, height: 190, borderRadius: 30, background: i === active ? "#FFF3E2" : CLAY_BG, boxShadow: RAISED_SM, outline: `${i === active ? 5 : 3}px solid ${O}`, outlineOffset: i === active ? -5 : -3, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", paddingBottom: 8, boxSizing: "border-box", ...op(i === active ? 1 : 0.6) }}>
            <div style={{ fontSize: 50, fontWeight: 900, color: O, lineHeight: 1 }}>{s.k}</div>
            <div style={{ fontSize: 36, fontWeight: 900, color: INK, lineHeight: 1.45 }}>
              <Jp text={s.jp} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 21, fontWeight: 900, color: od, lineHeight: 1.1 }}>{s.id}</div>
          </div>
          {i < 3 && (
            <svg width={26} height={40} viewBox="0 0 26 40" style={{ flexShrink: 0 }}>
              <path d="M4 4 L22 20 L4 36 Z" fill={O} />
            </svg>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

// ---------- scene 3: two roles ----------
const Peran: React.FC = () => {
  const cue = useCue();
  const big = { padding: "32px 28px 34px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="① 2つの[役割|やくわり]" id="dua peran" />
      <Col top={430} gap={20}>
        <Dim at={cue("Riidaashippu")} icon="flag" jp="リーダーシップ" id={"menunjukkan arah,\nmenggerakkan tim"} size={50} hl style={big} />
        <Dim at={cue("Forowaashippu")} icon="people" jp="フォロワーシップ" id={"mendukung pemimpin dan tim,\njuga memberi pendapat"} size={50} hl style={big} />
        <Dim at={cue("bukan")} icon="thought" jp="[指示|しじ]を[待|ま]つだけではない" id="bukan hanya menunggu perintah" size={42} style={big} />
        <Dim at={cue("Jadi")} icon="scale" jp="チームには[両方|りょうほう]が[必要|ひつよう]" id="tim memerlukan keduanya" size={42} style={big} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 4: PDCA ----------
const Pdca: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Contohnya")];
  const lit = STEPS.map((s) => useLit(cue(s.cue)));
  const ring = useLit(cue("putaran"));
  const back = useLit(cue(["Action", "kembali"]));
  const pad = { padding: "36px 28px 38px" };
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="② PDCAサイクル" id="putaran untuk memperbaiki pekerjaan" />
      <Fader from={b[0]} to={b[1]} first>
        <PdcaRing top={420} h={700} lit={lit} ring={ring} back={back} />
        <Col top={1140} gap={0}>
          <Dim at={cue(["Action", "kembali"])} icon="plan" jp="Aの[後|あと]はまたPへ" id="setelah itu, kembali membuat rencana" size={40} style={{ padding: "22px 28px 24px" }} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <PdcaRow top={430} active={frame >= cue(["Contohnya", "Setelah"]) - 4 ? 2 : 1} />
        <Col top={660} gap={20}>
          <Dim at={b[1]} icon="glass" jp="[水分|すいぶん]を[増|ふ]やす[新|あたら]しい[方法|ほうほう]" id="cara baru supaya beliau lebih banyak minum" size={40} style={pad} />
          <Dim at={cue(["Contohnya", "Setelah"])} icon="calendar" jp="1[週間後|しゅうかんご]、[記録|きろく]を[確認|かくにん]" id="setelah satu minggu, catatan diperiksa dulu" size={40} hl style={pad} />
          <Dim at={cue("Jebakannya")} icon="alert" jp="ワナ：[確認|かくにん]せずに[変|か]える" id={"jebakan: langsung mengganti cara\ntanpa memeriksa hasil"} size={40} style={pad} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 5: learning at work ----------
/** learning card: chip icon | big abbreviation + Japanese | meaning (like PT/OT/ST in 107) */
const LearnCard: React.FC<{ at: number; icon: Icon15Kind; ab: string; jp: string; id: string; hl?: boolean }> = ({ at, icon, ab, jp, id, hl }) => {
  const { od } = useTone();
  const o = useLit(at);
  return (
    <div style={{ width: W, height: 236, borderRadius: 34, background: hl && o > 0.97 ? "#FFF3E2" : CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, display: "flex", alignItems: "center", gap: 22, padding: "0 26px", boxSizing: "border-box", ...op(o) }}>
      <Icon15 kind={icon} size={88} />
      <div style={{ display: "flex", flexDirection: "column", paddingBottom: 6 }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: O, lineHeight: 1.05 }}>{ab}</div>
        <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.25, whiteSpace: "pre-line" }}>{id}</div>
      </div>
    </div>
  );
};

const Belajar: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="③ [職場|しょくば]での[学|まな]び" id="cara belajar di tempat kerja" />
      <Col top={430} gap={22}>
        <LearnCard at={cue("OJT")} icon="train" ab="OJT" jp="[仕事|しごと]をしながら[学|まな]ぶ" id={"belajar sambil bekerja,\ndibimbing atasan atau senior"} />
        <LearnCard at={cue("Off-JT")} icon="building" ab="Off-JT" jp="[仕事|しごと]を[離|はな]れて[研修|けんしゅう]" id="pelatihan di luar tugas sehari-hari" />
        <LearnCard at={cue("SDS")} icon="pen" ab="SDS" jp="[自分|じぶん]の[学|まな]びを[職場|しょくば]が[応援|おうえん]" id={"belajar atas kemauan sendiri,\ntempat kerja mendukung"} hl />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 6a–6c ----------
const Bantuan: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Lalu")];
  const big = { padding: "92px 28px 94px" };
  const mid = { padding: "34px 28px 36px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="④ [助|たす]けを[求|もと]める" id="meminta bantuan" />
      <Fader from={b[0]} to={b[1]} first>
        <Col top={460} gap={30}>
          <Dim at={cue("Suupaabijon")} icon="consult" jp="スーパービジョン" id="bimbingan dari atasan atau senior" size={52} hl style={big} />
          <Dim at={cue("Konsaruteeshon")} icon="expert" jp="コンサルテーション" id="saran dari ahli bidang lain" size={52} style={big} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <Col top={440} gap={22}>
          <Dim at={cue("kanfarensu")} icon="meeting" jp="カンファレンス" id={"rapat: berbagi informasi,\nmenentukan arah perawatan"} size={50} hl style={mid} />
          <Dim at={cue("Beliau")} icon="family" jp="[本人|ほんにん]・[家族|かぞく]も[参加|さんか]" id="beliau dan keluarga bisa ikut" size={46} style={mid} />
          <Dim at={cue("Saat")} icon="people" jp="[人|ひと]を[責|せ]めず、[方法|ほうほう]を[見直|みなお]す" id={"jangan menyalahkan orangnya,\nperbaiki caranya"} size={42} style={mid} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC106: UnitSpec = {
  num: 106,
  part: 1,
  series: "チームマネジメント",
  seriesId: "Mengelola Tim",
  stars: 2,
  dir: "v106",
  musicSec: 200,
  look: "clay",
  terms: ["chiimu", "manejimento", "Riidaashippu", "Forowaashippu", "Suupaabijon", "Konsaruteeshon", "kanfarensu", "Maruyama-san"],
  spelling: [
    [/^Suupaabijong/, "Suupaabijon"],
    [/^Konsaruteeshong/, "Konsaruteeshon"],
  ],
  merge: [],
  keep: ["chiimu manejimento", "Maruyama-san", "Off-JT", "menemukan sendiri"],
  cover: { jp: "[良|よ]いリーダーは、\n[全部|ぜんぶ] [一人|ひとり]でする？", size: 70, id: "Pemimpin yang baik:\nsemuanya dikerjakan sendiri?", icons: ["question"] },
  hookCue: "Pemimpin",
  title: { cue: "Temanya", jp: "チームマネジメント", id: "Mengelola tim", icons: ["people"], size: 62, cardLead: 30 },
  scenes: [
    { id: "peran", cue: "Pertama", spec: { kind: "custom", C: Peran }, enter: "slide" },
    { id: "pdca", cue: "Kedua", spec: { kind: "custom", C: Pdca }, enter: "slide" },
    { id: "belajar", cue: "Ketiga", spec: { kind: "custom", C: Belajar }, enter: "slide" },
    { id: "bantuan", cue: "Keempat", spec: { kind: "custom", C: Bantuan }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    textIn: "right",
    rows: [
      { cue: "Periksa", jp: "[評価|ひょうか]してから[改善|かいぜん]", id: "periksa dulu, baru perbaiki", size: 58 },
      { cue: ["Periksa", "Tim"], jp: "[支|ささ]え[合|あ]うチーム", id: "tim yang saling mendukung", size: 60, lead: 20 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: MARUYAMA,
    who: "[丸山|まるやま]さん",
    lines: ["[丸山|まるやま]さんは、[外|そと]の[夜|よる]の[講座|こうざ]を", "[自分|じぶん]で[見|み]つけて[通|かよ]っています。", "[職場|しょくば]は[費用|ひよう]の[一部|いちぶ]を[出|だ]しています。"],
    ask: "これはどれですか。",
    idLines: ["[丸山|まるやま]さん menemukan sendiri kursus malam", "di luar tempat kerja.", "Tempat kerjanya membayar sebagian biayanya.", "Ini termasuk yang mana?"],
    askCue: "Ini",
    A: { jp: "SDS", size: 40 },
    B: { jp: "Off-JT。[職場|しょくば]の[外|そと]で[学|まな]ぶから", id: "karena belajarnya di luar tempat kerja", size: 34 },
    bEnd: ["B", "kerja"],
    size: 34,
    answer: { letter: "A", why: "[自分|じぶん]で[選|えら]んだ[学|まな]び＝SDS", whyId: "Kemauan sendiri,\ntempat kerja mendukung" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video106 = withRtMin(makeUnitVideo(SPEC106));
export const calculateVideo106Metadata = makeMetadata(SPEC106);
