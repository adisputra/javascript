import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { BRAND, FONT } from "../theme";
import { Icon15 } from "../unit15/Icons15";
import type { UnitSpec } from "../unit15/engine";
import { T_FRAMES, makeMetadata } from "../unit15/engine";
import { Box, CREAM, GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 52 · 障害者福祉② · 障害者差別解消法・合理的配慮 (★★★, kuis B). Unit 14, Unit 15 engine.
// Red only for the "prohibited" sign. Small labels with furigana use fontSize ≥ 38 (QA 51).

const L = SAFE.left;
const W = SAFE_WIDTH;
const RED = BRAND.red;
const NO_GREY = "#8A7D74";

/** Prohibited sign (red circle + slash) — the only red in this video. */
/** `red` only while the sign is fully visible: red faded by opacity turns pink, so it is grey otherwise. */
const NoSign: React.FC<{ size?: number; red: boolean }> = ({ size = 70, red }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ flexShrink: 0 }}>
    <circle cx={50} cy={50} r={40} fill="#FFFFFF" stroke={red ? RED : NO_GREY} strokeWidth={12} />
    <path d="M22 78 L78 22" stroke={red ? RED : NO_GREY} strokeWidth={12} strokeLinecap="round" />
  </svg>
);

/** Plain shop (awning + door), no logo. */
const Shop: React.FC<{ size?: number }> = ({ size = 100 }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ flexShrink: 0 }}>
    <rect x={16} y={42} width={68} height={46} fill={CREAM} stroke={OD} strokeWidth={5} />
    <path d="M10 26 H90 L84 44 H16 Z" fill={O} />
    <path d="M30 26 L26 44 M50 26 V44 M70 26 L74 44" stroke="#FFFFFF" strokeWidth={4} />
    <rect x={42} y={58} width={18} height={30} fill={OD} />
    <rect x={22} y={52} width={14} height={14} fill="#FFFFFF" stroke={OD} strokeWidth={3} />
    <rect x={66} y={52} width={12} height={14} fill="#FFFFFF" stroke={OD} strokeWidth={3} />
  </svg>
);

/** Two-way dialog: two neutral figures with speech balloons pointing at each other. */
const Talk: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <svg viewBox="0 0 800 330" width={800} height={330}>
    {/* left figure */}
    <circle cx={110} cy={170} r={42} fill={O} />
    <path d="M50 320 Q50 230 110 226 Q170 230 170 320 Z" fill={O} />
    {/* right figure */}
    <circle cx={690} cy={170} r={42} fill={OD} />
    <path d="M630 320 Q630 230 690 226 Q750 230 750 320 Z" fill={OD} />
    {/* balloon left → right */}
    <g opacity={a}>
      <rect x={190} y={30} width={300} height={100} rx={40} fill="#FFFFFF" stroke={O} strokeWidth={8} />
      <path d="M220 126 L196 168 L262 128" fill="#FFFFFF" stroke={O} strokeWidth={8} strokeLinejoin="round" />
      <rect x={224} y={118} width={36} height={14} fill="#FFFFFF" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={290 + i * 50} cy={80} r={11} fill={O} />
      ))}
    </g>
    {/* balloon right → left */}
    <g opacity={b}>
      <rect x={310} y={150} width={300} height={100} rx={40} fill="#FFFFFF" stroke={OD} strokeWidth={8} />
      <path d="M580 246 L604 288 L538 248" fill="#FFFFFF" stroke={OD} strokeWidth={8} strokeLinejoin="round" />
      <rect x={540} y={238} width={36} height={14} fill="#FFFFFF" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={410 + i * 50} cy={200} r={11} fill={OD} />
      ))}
    </g>
  </svg>
);

/** Scene 3: 基本法＝差別の禁止 → 差別解消法＝具体的なルール. */
const Bridge: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 4, 14);
  const b = useSpringAt(cue("undang-undang") - 4, 14);
  const card = (t: number, icon: "doc" | "plan", jp: string, id: string, hl: boolean) => (
    <Card accent={O} style={{ ...rise(t, 0, 60), display: "flex", alignItems: "center", gap: 24, padding: "18px 28px 22px", background: hl ? "#FFF0E6" : undefined }}>
      <Icon15 kind={icon} size={120} />
      <TextPair jp={jp} id={id} size={54} idSize={34} />
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 260, left: L, width: W, display: "flex", flexDirection: "column", alignItems: "stretch", gap: 10 }}>
        {card(a, "doc", "[基本法|きほんほう]＝[差別|さべつ]の[禁止|きんし]", "UU Dasar: melarang diskriminasi", false)}
        <svg width={90} height={100} style={{ alignSelf: "center", opacity: b }}>
          <path d="M45 6 V74 M18 50 L45 88 L72 50" stroke={OD} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {card(b, "plan", "[差別解消法|さべつかいしょうほう]＝\n[具体的|ぐたいてき]なルール", "UU ini: mengatur caranya", true)}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: timeline 2013 成立 → 2016年4月 施行 → 2024年4月 改正法施行 (highlighted). */
const Timeline: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const p1 = useSpringAt(cue() - 2, 14);
  const p2 = useSpringAt(cue("berlaku") - 4, 14);
  const p3 = useSpringAt(cue("berlaku") + 14, 14);
  const line = interpolate(frame, [cue() - 6, cue("berlaku") + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = L + 70;
  const ys = [430, 700, 970];
  const pts: { t: number; year: string; jp: string; id: string; hl?: boolean }[] = [
    { t: p1, year: "2013[年|ねん]", jp: "[成立|せいりつ]", id: "disahkan" },
    { t: p2, year: "2016[年|ねん]4[月|がつ]", jp: "[施行|しこう]", id: "mulai berlaku" },
    { t: p3, year: "2024[年|ねん]4[月|がつ]", jp: "[改正法|かいせいほう][施行|しこう]", id: "revisi berlaku", hl: true },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "いつできた？", id: "kapan dibuat?" }} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <rect x={x - 7} y={ys[0] + 40} width={14} height={(ys[2] - ys[0]) * line} rx={7} fill={GREY} />
      </svg>
      {pts.map((p, i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: x - 34, top: ys[i] + 6, width: 68, height: 68, borderRadius: 34, background: p.hl ? OD : O, border: "8px solid #FFFFFF", boxSizing: "border-box", ...popIn(p.t, 0.4) }} />
          <div style={{ position: "absolute", left: x + 70, top: ys[i] - 26, width: W - 140, ...rise(p.t, 40, 0) }}>
            <div
              style={{
                display: "inline-block",
                background: p.hl ? "#FFF0E6" : "transparent",
                border: p.hl ? `6px solid ${OD}` : "6px solid transparent",
                borderRadius: 24,
                padding: "2px 22px 8px",
              }}
            >
              <div style={{ fontSize: 62, fontWeight: 900, color: p.hl ? OD : O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
                <Jp text={p.year} kanaColor={INK} />
              </div>
              <div style={{ fontSize: 52, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
                <Jp text={p.jp} kanaColor={INK} /> <span style={{ fontSize: 36, color: OD }}>{p.id}</span>
              </div>
            </div>
          </div>
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

/** Two pillars side by side; the inactive one is dimmed. active: 0 = both, 1, 2. */
const Pillars: React.FC<{ active: 0 | 1 | 2; t1: number; t2: number }> = ({ active, t1, t2 }) => {
  const col = (n: 1 | 2, t: number, jp: string, id: string) => {
    const on = active === 0 || active === n;
    return (
      <div style={{ width: (W - 24) / 2, ...popIn(t, 0.6), opacity: Math.min(1, t * 2) * (on ? 1 : 0.32) }}>
        <svg width="100%" height={34} viewBox="0 0 426 34" preserveAspectRatio="none" style={{ display: "block" }}>
          <path d="M0 34 L20 0 H406 L426 34 Z" fill={on ? (n === 1 ? O : OD) : GREY} />
        </svg>
        <div style={{ background: "#FFFFFF", border: `6px solid ${on ? (n === 1 ? O : OD) : GREY}`, borderTop: "none", padding: "8px 10px 12px", textAlign: "center", minHeight: 150, boxSizing: "border-box" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.55 }}>
            <span style={{ color: n === 1 ? O : OD }}>{n === 1 ? "①" : "②"}</span>
            <Jp text={jp} kanaColor={INK} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{id}</div>
        </div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", top: 400, left: L, width: W, display: "flex", gap: 24, alignItems: "stretch" }}>
      {col(1, t1, "[不当|ふとう]な\n[差別的取扱|さべつてきとりあつか]い", "perlakuan diskriminatif yang tidak adil")}
      {col(2, t2, "[合理的配慮|ごうりてきはいりょ]\nの[提供|ていきょう]", "memberi penyesuaian yang wajar")}
    </div>
  );
};
const PillarHead: React.FC = () => <Head head={{ jp: "2つの[柱|はしら]", id: "dua pilar" }} />;
/** Same heading without the entry animation (scenes 7–8 continue scene 5–6). */
const PillarHeadStatic: React.FC = () => (
  <Box top={196}>
    <div style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
      <Jp text="2つの[柱|はしら]" kanaColor={INK} />
    </div>
    <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.2, marginTop: -2 }}>dua pilar</div>
  </Box>
);

const Row3: React.FC<{ t: number; icon: React.ReactNode; jp: string; id: string }> = ({ t, icon, jp, id }) => (
  <Card accent={O} style={{ ...rise(t, 0, 50), display: "flex", alignItems: "center", gap: 20, padding: "8px 24px 12px" }}>
    {icon}
    <TextPair jp={jp} id={id} size={46} idSize={30} />
  </Card>
);

/** Scene 5–6: pillar ① — 正当な理由なく 拒否・制限・条件. */
const PillarOne: React.FC = () => {
  const cue = useCue();
  const t1 = useSpringAt(cue() - 2, 14);
  const t2 = useSpringAt(cue() + 10, 14);
  const p1 = cue("Pilar");
  const frame = useCurrentFrame();
  const ex = useSpringAt(cue("Misalnya") - 4, 14);
  const r1 = useSpringAt(cue("menolak") - 4, 14);
  const r2 = useSpringAt(cue("membatasi") - 4, 14);
  const r3 = useSpringAt(cue(["membatasi", "memberi"]) - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <PillarHead />
      <Pillars active={frame >= p1 - 4 ? 1 : 0} t1={t1} t2={t2} />
      <div style={{ position: "absolute", top: 710, left: L, width: W, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ ...popIn(ex, 0.6), alignSelf: "center", background: OD, color: "#FFFFFF", borderRadius: 20, padding: "0 26px 8px", fontSize: 42, fontWeight: 900, lineHeight: 1.6 }}>
          <Jp text="[正当|せいとう]な[理由|りゆう]なく" kanaColor="#FFFFFF" /> <span style={{ fontSize: 30 }}>tanpa alasan sah</span>
        </div>
        <Row3 t={r1} icon={<Shop size={84} />} jp="[拒否|きょひ]" id="menolak layanan" />
        <Row3 t={r2} icon={<Icon15 kind="calendar" size={84} />} jp="[制限|せいげん]" id="membatasi tempat atau jam" />
        <Row3 t={r3} icon={<Icon15 kind="doc" size={84} />} jp="[条件|じょうけん]をつける" id="memberi syarat yang tidak diminta dari orang lain" />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 7: 行政機関等 / 事業者 → どちらも禁止. */
const BanBoth: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("gyousei") - 4, 14);
  const b = useSpringAt(cue("jigyousha") - 4, 14);
  const both = useSpringAt(cue("jigyousha") + 30, 14);
  const frame = useCurrentFrame();
  const live = frame < cue("Pilar") - T_FRAMES - 1;
  const box = (t: number, icon: React.ReactNode, jp: string, id: string) => (
    <Card accent={O} style={{ ...popIn(t, 0.6), width: (W - 30) / 2, boxSizing: "border-box", padding: "14px 10px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, position: "relative" }}>
      {icon}
      <TextPair jp={jp} id={id} size={46} idSize={30} align="center" />
      <div style={{ position: "absolute", right: 10, top: 10 }}>
        <NoSign size={72} red={t >= 0.5 && live} />
      </div>
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <PillarHeadStatic />
      <Pillars active={1} t1={1} t2={1} />
      <div style={{ position: "absolute", top: 710, left: L, width: W, display: "flex", justifyContent: "space-between" }}>
        {box(a, <Icon15 kind="cityHall" size={120} />, "[行政機関等|ぎょうせいきかんとう]", "instansi pemerintah")}
        {box(b, <Shop size={120} />, "[事業者|じぎょうしゃ]", "pelaku usaha")}
      </div>
      <div style={{ position: "absolute", top: 1060, left: L, width: W, textAlign: "center", ...rise(both, 0, 40) }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: CREAM, border: `6px solid ${OD}`, borderRadius: 26, padding: "4px 30px 10px" }}>
          <span style={{ fontSize: 60, fontWeight: 900, color: INK, lineHeight: 1.55 }}>
            どちらも<Jp text="[禁止|きんし]" kanaColor={INK} />
          </span>
          <span style={{ fontSize: 34, fontWeight: 900, color: OD, marginTop: 22 }}>keduanya dilarang</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8: pillar ② — 意思の表明 ＋ 負担が過重でない. */
const PillarTwo: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("ishi") - 4, 14);
  const b = useSpringAt(cue("futan") - 4, 14);
  const card = (t: number, icon: "consult" | "scale", jp: string, id: string) => (
    <Card accent={OD} style={{ ...popIn(t, 0.6), width: 380, boxSizing: "border-box", padding: "14px 10px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <Icon15 kind={icon} size={110} />
      <TextPair jp={jp} id={id} size={44} idSize={28} align="center" />
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <PillarHeadStatic />
      <Pillars active={2} t1={1} t2={1} />
      <div style={{ position: "absolute", top: 710, left: L, width: W, textAlign: "center", ...popIn(a, 0.6) }}>
        <span style={{ fontSize: 40, fontWeight: 900, color: OD }}>Syaratnya</span>
      </div>
      <div style={{ position: "absolute", top: 780, left: L, width: W, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {card(a, "consult", "[意思|いし]の[表明|ひょうめい]", "ada permintaan menghapus hambatan")}
        <div style={{ fontSize: 80, fontWeight: 900, color: OD, opacity: b }}>＋</div>
        {card(b, "scale", "[負担|ふたん]が[過重|かじゅう]でない", "beban tidak berlebihan")}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 9: core table (行政機関等 / 事業者 × 不当な差別的取扱い / 合理的配慮); 努力義務 struck → 義務. */
const Table: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const t = useSpringAt(cue() - 4, 14);
  const r2 = useSpringAt(cue("Jigyousha") - 4, 14);
  const rowO = 0.4 + 0.8 * Math.min(r2, 0.75);
  const strikeAt = cue(["Jigyousha", "sejak"]);
  const strike = interpolate(frame, [strikeAt - 4, strikeAt + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const now = useSpringAt(strikeAt + 8, 14);
  const c0 = 236;
  const cw = (W - c0) / 2;
  const cell: React.CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderRight: `4px solid #F3DFD0`, borderBottom: `4px solid #F3DFD0`, boxSizing: "border-box", textAlign: "center" };
  const jp = (txt: string, size: number, color = INK) => (
    <div style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1.55, whiteSpace: "nowrap" }}>
      <Jp text={txt} kanaColor={INK} />
    </div>
  );
  const live = frame < cue("Caranya") - T_FRAMES - 1;
  const ban = (red: boolean) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <NoSign size={52} red={red && live} />
      {jp("[禁止|きんし]", 50)}
    </div>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[誰|だれ]に[何|なに]が[義務|ぎむ]？", id: "siapa wajib apa?" }} />
      <div style={{ position: "absolute", top: 410, left: L, width: W, ...rise(t, 0, 40) }}>
        <Card accent={O} style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: `${c0}px ${cw}px ${cw}px` }}>
            <div style={{ ...cell, background: CREAM, height: 150 }} />
            <div style={{ ...cell, background: CREAM }}>{jp("[不当|ふとう]な\n[差別的取扱|さべつてきとりあつか]い", 38, OD)}</div>
            <div style={{ ...cell, background: CREAM, borderRight: "none" }}>{jp("[合理的配慮|ごうりてきはいりょ]", 42, OD)}</div>
            <div style={{ ...cell, height: 180, background: CREAM }}>{jp("[行政機関等|ぎょうせいきかんとう]", 40)}</div>
            <div style={cell}>{ban(t >= 0.63)}</div>
            <div style={{ ...cell, borderRight: "none" }}>{jp("[義務|ぎむ]", 56, OD)}</div>
            <div style={{ ...cell, height: 250, background: CREAM, borderBottom: "none", opacity: rowO }}>{jp("[事業者|じぎょうしゃ]", 46)}</div>
            <div style={{ ...cell, borderBottom: "none", opacity: rowO }}>{ban(r2 >= 0.75)}</div>
            <div style={{ ...cell, borderRight: "none", borderBottom: "none", opacity: rowO, gap: 4, background: now > 0.5 ? "#FFF0E6" : undefined }}>
              <div style={{ position: "relative", color: "#8A7D74" }}>
                {jp("[努力義務|どりょくぎむ]", 40, "#8A7D74")}
                <div style={{ position: "absolute", left: -6, right: -6, top: "62%", height: 7, borderRadius: 4, background: OD, transformOrigin: "left", scale: `${strike} 1` }} />
              </div>
              <div style={{ ...popIn(now, 0.5), display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 40, fontWeight: 900, color: OD }}>→</span>
                {jp("[義務|ぎむ]", 56, OD)}
              </div>
              <div style={{ ...popIn(now, 0.5), background: OD, color: "#FFFFFF", borderRadius: 14, padding: "0 12px 4px", fontSize: 38, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap" }}>
                <Jp text="2024[年|ねん]4[月|がつ]〜" kanaColor="#FFFFFF" />
              </div>
            </div>
          </div>
        </Card>
      </div>
      <div style={{ position: "absolute", top: 1030, left: L, width: W, textAlign: "center", ...rise(now, 0, 30), fontSize: 38, fontWeight: 900, color: INK }}>
        dulu wajib berusaha → <span style={{ color: OD }}>sekarang wajib</span>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 10: 建設的対話 — two-way dialog. */
const Dialog: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue() + 14, 14);
  const name = useSpringAt(cue("kensetsuteki") - 4, 14);
  const id2 = useSpringAt(cue("mencari") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 230, left: L + (W - 800) / 2 }}>
        <Talk a={a} b={b} />
      </div>
      <div style={{ position: "absolute", top: 640, left: L, width: W, textAlign: "center", ...popIn(name, 0.6) }}>
        <div style={{ display: "inline-block", background: O, color: "#FFFFFF", borderRadius: 28, padding: "10px 44px 18px" }}>
          <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[建設的対話|けんせつてきたいわ]" kanaColor="#FFFFFF" />
          </div>
          <div style={{ fontSize: 38, fontWeight: 900 }}>dialog yang membangun</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 920, left: L, width: W, textAlign: "center", ...rise(id2, 0, 30), fontSize: 42, fontWeight: 900, color: OD }}>
        mencari jalan bersama
      </div>
    </AbsoluteFill>
  );
};

export const SPEC52: UnitSpec = {
  num: 52,
  part: 2,
  series: "[障害者福祉|しょうがいしゃふくし]②",
  seriesId: "Kesejahteraan Penyandang Disabilitas",
  stars: 3,
  dir: "v52",
  musicSec: 200,
  terms: [
    "kaigo",
    "shougaisha fukushi",
    "shougaisha sabetsu kaishouhou",
    "Kihonhou",
    "futou na sabetsuteki toriatsukai",
    "Futou na sabetsuteki toriatsukai",
    "gyousei kikantou",
    "Gyousei kikantou",
    "jigyousha",
    "Jigyousha",
    "gouriteki hairyo no teikyou",
    "gouriteki hairyo",
    "Gouriteki hairyo",
    "ishi no hyoumei",
    "futan ga kajuu de nai",
    "doryoku gimu",
    "kensetsuteki taiwa",
    "Yamamoto-san",
  ],
  spelling: [
    [/^kaishou-hou/, "kaishouhou"],
    [/^([Kk])ihong-hou/, "$1ihonhou"],
    [/^sabetsu-teki/, "sabetsuteki"],
    [/^kikang-tou/, "kikantou"],
    [/^([Gg])ouri-teki/, "$1ouriteki"],
    [/^futang/, "futan"],
    [/^keng-setsu-teki/, "kensetsuteki"],
  ],
  keep: [
    "shougaisha fukushi",
    "shougaisha sabetsu kaishouhou",
    "futou na sabetsuteki toriatsukai",
    "Futou na sabetsuteki toriatsukai",
    "gyousei kikantou",
    "Gyousei kikantou",
    "gouriteki hairyo no teikyou",
    "gouriteki hairyo",
    "Gouriteki hairyo",
    "ishi no hyoumei",
    "futan ga kajuu de nai",
    "doryoku gimu",
    "kensetsuteki taiwa",
    "instansi pemerintah",
    "pelaku usaha",
    "dua ribu dua puluh empat",
    "dua ribu tiga belas",
    "dua ribu enam belas",
  ],
  cover: {
    jp: "2024[年|ねん]4[月|がつ]から、\n[事業者|じぎょうしゃ]の「[義務|ぎむ]」に\nなったのは？",
    id: "Sejak April 2024, apa yang jadi kewajiban pelaku usaha?",
    icons: ["calendar", "question"],
  },
  hookCue: "Sejak",
  title: { cue: "Ini", jp: "[障害者差別解消法|しょうがいしゃさべつかいしょうほう]", id: "UU Penghapusan Diskriminasi Disabilitas", icons: ["doc", "scale", "people"], size: 72, beats: ["kaishouhou"] },
  scenes: [
    { id: "bridge", cue: "Kihonhou", spec: { kind: "custom", C: Bridge } },
    { id: "timeline", cue: "Dibuat", spec: { kind: "custom", C: Timeline }, enter: "slide" },
    { id: "pillar1", cue: "Isinya", spec: { kind: "custom", C: PillarOne } },
    { id: "ban", cue: "Ini", spec: { kind: "custom", C: BanBoth }, enter: "fade" },
    { id: "pillar2", cue: "Pilar", spec: { kind: "custom", C: PillarTwo }, enter: "fade" },
    { id: "table", cue: "Gyousei", spec: { kind: "custom", C: Table }, enter: "slide" },
    { id: "dialog", cue: "Caranya", spec: { kind: "custom", C: Dialog } },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Futou", jp: "[不当|ふとう]な[差別的取扱|さべつてきとりあつか]い＝すべて[禁止|きんし]", id: "dilarang untuk semua", size: 38 },
      { cue: "Gouriteki", jp: "[合理的配慮|ごうりてきはいりょ]＝[事業者|じぎょうしゃ]も[義務|ぎむ]（2024[年|ねん]〜）", id: "pelaku usaha wajib sejak 2024", size: 38 },
      { cue: "Bebannya", jp: "[負担|ふたん]が[過重|かじゅう]でない・[対話|たいわ]で", id: "beban tidak berlebihan, lewat dialog", size: 42 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[山本|やまもと]さん",
    lines: ["[山本|やまもと]さん（レストランの[店員|てんいん]）", "「[車|くるま]いすの[方|かた]は、[付|つ]き[添|そ]いの", "[方|かた]がいないと[入店|にゅうてん]できません」"],
    ask: "[正当|せいとう]な[理由|りゆう]はない。どちらにあたる？",
    idLines: ["[山本|やまもと]さん, pegawai restoran: \"Tanpa pendamping, tamu berkursi roda tidak boleh masuk.\" Tak ada alasan sah.", "Ini termasuk yang mana?"],
    askCue: "Ini",
    A: { jp: "[合理的配慮|ごうりてきはいりょ]を[提供|ていきょう]しなかった", id: "tidak memberi penyesuaian yang wajar", size: 46 },
    B: { jp: "[不当|ふとう]な[差別的取扱|さべつてきとりあつか]い", id: "perlakuan diskriminatif yang tidak adil", size: 50 },
    bEnd: "toriatsukai",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video52 = makeUnitVideo(SPEC52);
export const calculateVideo52Metadata = makeMetadata(SPEC52);
