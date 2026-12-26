import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { Cue, UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_SHADOW, RAISED_SM, clayFill } from "../components/materi/look";
import { ClayAvatar, type ClayPersonProps } from "../components/materi/ClayPerson";
import { OrganImg } from "../components/materi/OrganImg";
import { PCard } from "./v77";

// Video 88 · 脳血管疾患 (★★, kuis A, jawaban di layar). Unit 15 engine, look "clay", closing "site".
// Commons images for 3a/3b/5a could not be downloaded (429), so 3a/3b use a self-drawn clay blood vessel
// (blocked / cracked, no blood shown) and 5a a self-drawn figure seen from behind (右/左 as the viewer sees them).
// 3c uses organ/brain_lobes.png with the cerebrum outline (surface); 5b the same image mirrored = left hemisphere.
// Rules: tile labels ≥ 25 px and ≥ 10 px from the tile line, every INGAT row ≥ 3 s, quiz 34 px, title inside x 948.

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = 0.32;
const DARK = "#C2410C";

/** quiz: 今井さん */
const IMAI: ClayPersonProps = { role: "elder", sex: "m", hair: "short", hairColor: "#CFCAC4", shirt: "#A9B7A0", smile: 0 };
/** face in the 顔 tile */
const FACE: ClayPersonProps = { role: "elder", sex: "f", hair: "bun", hairColor: "#D9D5D0", shirt: "#C7AE8A", smile: 0 };

// ---------- helpers ----------
const Fader: React.FC<{ from: number; to?: number; first?: boolean; children: React.ReactNode }> = ({ from, to, first, children }) => {
  const frame = useCurrentFrame();
  const fin = first ? 1 : interpolate(frame, [from - 4, from + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fout = to === undefined ? 1 : interpolate(frame, [to - 14, to - 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = Math.min(fin, fout);
  if (o <= 0) return null;
  return <AbsoluteFill style={o < 1 ? { opacity: o } : undefined}>{children}</AbsoluteFill>;
};
const SubHead: React.FC<{ jp: string; id: string; cue?: Cue; size?: number }> = ({ jp, id, cue, size = 64 }) => <Head head={{ jp, id, cue, size }} />;
const useLit = (at: number) => DIM + (1 - DIM) * useSpringAt(at - 4, 12);
const op = (o: number): React.CSSProperties => (o < 0.999 ? { opacity: o } : {});
const BIG = { padding: "30px 28px 32px" };
const Dim: React.FC<{ at: number } & Omit<React.ComponentProps<typeof PCard>, "t">> = ({ at, style, ...p }) => {
  const o = useLit(at);
  return <PCard t={1} idSize={30} {...p} style={{ padding: "22px 28px 24px", ...style, ...op(o) }} />;
};
const Col: React.FC<{ top: number; gap?: number; children: React.ReactNode }> = ({ top, gap = 20, children }) => (
  <div style={{ position: "absolute", top, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
);
const Tag: React.FC<{ jp: string; style: React.CSSProperties; size?: number }> = ({ jp, style, size = 40 }) => (
  <div style={{ position: "absolute", background: clayFill(O), boxShadow: CLAY_SHADOW, borderRadius: 24, padding: "4px 22px 10px", color: "#FFFFFF", fontSize: size, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap", ...style }}>
    <Jp text={jp} kanaColor="#FFFFFF" />
  </div>
);

// ---------- self-drawn blood vessel (3a blocked / 3b cracked) ----------
const Vessel: React.FC<{ kind: "block" | "crack"; on: number }> = ({ kind, on }) => {
  const frame = useCurrentFrame();
  const y = kind === "crack" ? 610 : 560;
  const x0 = 150;
  const x1 = 930;
  const stop = kind === "block" ? 600 : x1 + 40;
  const cells = Array.from({ length: 9 }, (_, i) => {
    const base = x0 + 30 + ((i * 92 + frame * 2.2) % (x1 - x0));
    const x = kind === "block" ? Math.min(base, stop - 50 - (i % 3) * 26) : base;
    return { x, dy: ((i * 37) % 3) - 1 };
  });
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 820 }}>
      <svg width={1080} height={820} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* tube */}
        <rect x={x0} y={y - 70} width={x1 - x0} height={140} rx={70} fill="#E6C9A8" />
        <rect x={x0 + 10} y={y - 52} width={x1 - x0 - 20} height={104} rx={52} fill="#F8E9D6" />
        <rect x={x0 + 30} y={y - 46} width={x1 - x0 - 60} height={14} rx={7} fill="#FFFFFF" opacity={0.6} />
        {/* flowing cells */}
        {cells.map((c, i) =>
          c.x > x0 + 20 && c.x < x1 - 20 ? <ellipse key={i} cx={c.x} cy={y + c.dy * 22} rx={22} ry={15} fill={DARK} opacity={0.85} /> : null,
        )}
        {kind === "block" && (
          <g>
            <ellipse cx={stop} cy={y} rx={44} ry={50} fill="#7A6458" />
            <ellipse cx={stop - 12} cy={y - 16} rx={14} ry={10} fill="#9C887C" />
          </g>
        )}
        {kind === "crack" && (
          <g opacity={on} stroke={O} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d={`M520 ${y - 74} L548 ${y - 40} L530 ${y - 18} L566 ${y + 6}`} />
            <path d={`M545 ${y - 92} L540 ${y - 118}`} />
            <path d={`M512 ${y - 88} L490 ${y - 110}`} />
            <path d={`M580 ${y - 86} L604 ${y - 106}`} />
          </g>
        )}
      </svg>
      {kind === "block" ? (
        <Tag jp="[詰|つ]まる" style={{ left: 530, top: 380, opacity: on }} />
      ) : (
        <Tag jp="[破|やぶ]れる" style={{ left: 620, top: 420, opacity: on }} />
      )}
    </div>
  );
};

// ---------- scene 1: three types ----------
const TYPES: { icon: Icon15Kind; jp: string; id: string }[] = [
  { icon: "barrier", jp: "[脳梗塞|のうこうそく]", id: "tersumbat" },
  { icon: "alert", jp: "[脳出血|のうしゅっけつ]", id: "pecah di dalam" },
  { icon: "alert", jp: "くも[膜下|まくか][出血|しゅっけつ]", id: "pecah di permukaan" },
];
const Jenis: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b = [cue(), cue("Noukousoku"), cue("Noushukketsu"), cue("Kumomakka")];
  const onBlock = useSpringAt(cue("tersumbat") - 6, 12);
  const onCrack = useSpringAt(cue("pecah") - 6, 12);
  const surf = interpolate(frame, [cue("permukaan") - 6, cue("permukaan") + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="3つの[種類|しゅるい]" id="tiga jenis utama" />
        <Col top={400} gap={24}>
          {TYPES.map((t, i) => (
            <Dim key={i} at={cue("tiga") + i * 6} icon={t.icon} jp={t.jp} id={t.id} size={56} style={BIG} />
          ))}
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[脳梗塞|のうこうそく]" id="pembuluh darah tersumbat" cue="Noukousoku" />
        <Vessel kind="block" on={onBlock} />
        <Col top={680} gap={16}>
          <Dim at={cue("tersumbat")} icon="barrier" jp="[血管|けっかん]が[詰|つ]まる" id="pembuluh darah tersumbat" size={50} hl />
          <Dim at={cue("Darah")} icon="medical" jp="[脳|のう]に[血|ち]が[届|とど]かない" id="darah tidak sampai ke sel otak" size={46} />
          <Dim at={cue("Jepang")} icon="japan" jp="[日本|にほん]でいちばん[多|おお]い" id="di Jepang, jenis ini paling banyak" size={46} />
        </Col>
      </Fader>

      <Fader from={b[2]} to={b[3]}>
        <SubHead jp="[脳出血|のうしゅっけつ]" id="pembuluh darah pecah" cue="Noushukketsu" />
        <Vessel kind="crack" on={onCrack} />
        <Col top={790}>
          <Dim at={cue("pecah")} icon="alert" jp="[脳|のう]の[中|なか]で[血管|けっかん]が[破|やぶ]れる" id="pembuluh darah pecah di dalam otak" size={54} hl style={{ padding: "120px 28px 122px" }} />
        </Col>
      </Fader>

      <Fader from={b[3]}>
        <SubHead jp="くも[膜下|まくか][出血|しゅっけつ]" id="pecah di permukaan otak" cue="Kumomakka" />
        <div style={{ position: "absolute", left: 290, top: 400 }}>
          <OrganImg name="brain_lobes" width={500} hl={{ cerebrum: surf }} />
        </div>
        <svg width={1080} height={900} style={{ position: "absolute", left: 0, top: 0, opacity: surf }}>
          <g fill="none" stroke={O} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round">
            <path d="M262 488 Q300 450 352 440" />
            <path d="M322 424 L356 439 L330 466" />
          </g>
        </svg>
        <Tag jp="[表面|ひょうめん]" style={{ left: 100, top: 440, opacity: surf }} />
        <Col top={790} gap={18}>
          <Dim at={cue("permukaan")} icon="alert" jp="[脳|のう]の[表面|ひょうめん]の[血管|けっかん]が[破|やぶ]れる" id="pembuluh darah pecah di permukaan otak" size={44} hl style={BIG} />
          <Dim at={cue("khasnya")} icon="thought" jp="[突然|とつぜん]の[激|はげ]しい[頭痛|ずつう]" id="sakit kepala hebat yang datang mendadak" size={46} style={BIG} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 2: face, arm, speech (+ time) ----------
type Sign = { letter: string; jp: string; id: string; icon: Icon15Kind | "face" };
const SIGNS: Sign[] = [
  { letter: "F", jp: "[顔|かお]", id: "wajah", icon: "face" },
  { letter: "A", jp: "[腕|うで]", id: "lengan", icon: "body" },
  { letter: "S", jp: "[言葉|ことば]", id: "ucapan", icon: "consult" },
  { letter: "T", jp: "[時刻|じこく]", id: "jam mulai", icon: "calendar" },
];
const TILE_TOP = 372;
const TILE_H = 236;
const Signs: React.FC<{ active: number[]; tOn: number }> = ({ active, tOn }) => {
  const { od } = useTone();
  return (
    <div style={{ position: "absolute", left: 60, top: TILE_TOP, width: 900, display: "flex", gap: 10 }}>
      {SIGNS.map((s, i) => {
        const on = active.includes(i);
        const o = i === 3 ? DIM + (1 - DIM) * tOn : 1;
        return (
          <div
            key={i}
            style={{
              position: "relative",
              flex: 1,
              minWidth: 0,
              height: TILE_H,
              borderRadius: 28,
              background: on ? CLAY_EMPH : CLAY_BG,
              boxShadow: RAISED_SM,
              outline: on ? `6px solid ${O}` : "none",
              outlineOffset: -6,
              padding: "14px 14px 20px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              ...op(o),
            }}
          >
            <div style={{ position: "absolute", left: 16, top: 14, width: 42, height: 42, borderRadius: 21, background: clayFill(O), color: "#FFFFFF", fontSize: 26, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{s.letter}</div>
            {s.icon === "face" ? <ClayAvatar size={72} person={FACE} /> : <Icon15 kind={s.icon} size={72} />}
            <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
              <Jp text={s.jp} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.1, whiteSpace: "nowrap" }}>{s.id}</div>
          </div>
        );
      })}
    </div>
  );
};
const Fast: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b4 = cue(["keluar", "Satu"]);
  const b = [cue(), b4, cue("Catat")];
  const at = (f: number) => frame >= f - 4;
  let active: number[] = [];
  if (at(cue("Wajah"))) active = [0];
  if (at(cue("lengan"))) active = [1];
  if (at(cue("ucapan"))) active = [2];
  if (at(cue("Wajahnya"))) active = [0];
  if (at(cue("lengannya"))) active = [1];
  if (at(cue("Ucapannya"))) active = [2];
  if (at(b[1])) active = [0, 1, 2];
  if (at(b[2])) active = [3];
  const tOn = useSpringAt(b[2] - 4, 12);
  const CARD = TILE_TOP + TILE_H + 30;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Signs active={active} tOn={tOn} />

      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[顔|かお]・[腕|うで]・[言葉|ことば]" id="kenali tandanya dengan tiga kata" />
        <Col top={CARD} gap={16}>
          <Dim at={cue("Wajahnya")} icon="alert" jp="[顔|かお]の[片側|かたがわ]が[下|さ]がる" id="wajahnya turun sebelah" size={46} />
          <Dim at={cue("lengannya")} icon="body" jp="[片方|かたほう]の[腕|うで]に[力|ちから]が[入|はい]らない" id="satu lengannya lemas" size={42} />
          <Dim at={cue("Ucapannya")} icon="consult" jp="ろれつが[回|まわ]らない" id={"ucapannya pelo,\natau kata-katanya tidak keluar"} size={46} />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="すぐ119[番|ばん]！" id="segera panggil ambulans (119)" cue={["keluar", "Satu"]} />
        <Col top={CARD} gap={20}>
          <Dim at={cue("segera")} icon="phone" jp="[一|ひと]つでも[急|きゅう]に[出|で]たら、すぐ[救急車|きゅうきゅうしゃ]" id={"satu tanda saja muncul mendadak,\nsegera panggil ambulans"} size={42} hl style={BIG} />
          <Dim at={cue("Minta")} icon="people" jp="[看護師|かんごし]に[知|し]らせる" id={"minta rekan memberi tahu perawat,\nsesuai aturan tempat kerja"} size={46} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[2]}>
        <SubHead jp="＋[時刻|じこく]も[記録|きろく]" id="catat juga jam mulainya" cue="Catat" />
        <Col top={CARD} gap={20}>
          <Dim at={b[2]} icon="calendar" jp="[始|はじ]まった[時刻|じこく]を[記録|きろく]" id={"catat jam mulainya,\nwaktu menentukan pengobatan"} size={46} hl style={BIG} />
          <Dim at={cue("Jangan")} icon="alert" jp="[明日|あした]まで[待|ま]たない" id={"jangan menunggu sampai besok,\nwalaupun beliau bilang tidak apa-apa"} size={46} style={BIG} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- self-drawn figure from behind (5a) ----------
const BackView: React.FC<{ on: number }> = ({ on }) => {
  const { od } = useTone();
  const cx = 540;
  const hy = 470; // head centre
  const skin = "#EBCDB0";
  const shirt = "#D9CFC4";
  const hot = O;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 840 }}>
      <svg width={1080} height={840} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* arms */}
        <rect x={cx - 236} y={640} width={70} height={170} rx={35} fill={shirt} />
        <rect x={cx + 166} y={640} width={70} height={170} rx={35} fill={shirt} />
        <rect x={cx - 236} y={640} width={70} height={170} rx={35} fill={hot} opacity={0.85 * on} />
        {/* torso: left half (viewer's left = the person's left, seen from behind) */}
        <path d={`M${cx} 610 L${cx - 120} 610 Q${cx - 180} 610 ${cx - 180} 670 L${cx - 180} 820 L${cx} 820 Z`} fill={shirt} />
        <path d={`M${cx} 610 L${cx + 120} 610 Q${cx + 180} 610 ${cx + 180} 670 L${cx + 180} 820 L${cx} 820 Z`} fill={shirt} />
        <path d={`M${cx} 610 L${cx - 120} 610 Q${cx - 180} 610 ${cx - 180} 670 L${cx - 180} 820 L${cx} 820 Z`} fill={hot} opacity={0.85 * on} />
        <line x1={cx} y1={612} x2={cx} y2={818} stroke="#FFFFFF" strokeWidth={4} opacity={0.6} />
        {/* head + two hemispheres */}
        <rect x={cx - 34} y={560} width={68} height={60} rx={20} fill={skin} />
        <circle cx={cx} cy={hy} r={118} fill={skin} />
        <path d={`M${cx - 4} ${hy - 96} C${cx - 70} ${hy - 104} ${cx - 104} ${hy - 50} ${cx - 104} ${hy} C${cx - 104} ${hy + 52} ${cx - 64} ${hy + 84} ${cx - 4} ${hy + 80} Z`} fill="#EAD9C8" stroke="#BFAE9F" strokeWidth={5} />
        <path d={`M${cx + 4} ${hy - 96} C${cx + 70} ${hy - 104} ${cx + 104} ${hy - 50} ${cx + 104} ${hy} C${cx + 104} ${hy + 52} ${cx + 64} ${hy + 84} ${cx + 4} ${hy + 80} Z`} fill="#EAD9C8" stroke="#BFAE9F" strokeWidth={5} />
        <path d={`M${cx + 4} ${hy - 96} C${cx + 70} ${hy - 104} ${cx + 104} ${hy - 50} ${cx + 104} ${hy} C${cx + 104} ${hy + 52} ${cx + 64} ${hy + 84} ${cx + 4} ${hy + 80} Z`} fill={hot} opacity={0.9 * on} />
        <g fill="none" stroke="#BFAE9F" strokeWidth={5} strokeLinecap="round">
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <path d={`M${cx + sd * 20} ${hy - 60} q${sd * 26} 10 ${sd * 18} 30 q${sd * -10} 18 ${sd * 30} 26`} />
              <path d={`M${cx + sd * 66} ${hy - 50} q${sd * -12} 30 ${sd * 6} 50`} />
              <path d={`M${cx + sd * 22} ${hy + 20} q${sd * 30} -6 ${sd * 30} 18 q0 18 ${sd * 30} 20`} />
            </g>
          ))}
        </g>
        {/* crossing arrow: right brain → left side of the body */}
        <g opacity={on} fill="none" stroke={DARK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${cx + 70} ${hy + 50} Q${cx + 40} ${hy + 190} ${cx - 150} ${hy + 250}`} />
          <path d={`M${cx - 120} ${hy + 222} L${cx - 154} ${hy + 252} L${cx - 112} ${hy + 268}`} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: cx - 330, top: hy - 70, fontSize: 52, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text="[左|ひだり]" kanaColor={INK} />
      </div>
      <div style={{ position: "absolute", left: cx + 228, top: hy - 70, fontSize: 52, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text="[右|みぎ]" kanaColor={INK} />
      </div>
      <div style={{ position: "absolute", left: cx + 200, top: hy + 20, fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.6 }}>
        <Jp text="[後|うし]ろから[見|み]た[図|ず]" kanaColor={od} />
      </div>
    </div>
  );
};

// ---------- 5d: a table seen from above, one half faded (no brain side, not the quiz's meal) ----------
const Table: React.FC = () => {
  const cx = 540;
  const top = 400;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 760 }}>
      <svg width={1080} height={760} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={cx - 340} y={top} width={680} height={270} rx={40} fill="#E3C7A1" />
        <rect x={cx - 320} y={top + 16} width={640} height={238} rx={30} fill="#EED8B8" />
        {/* left: plate with bread, glasses */}
        <circle cx={cx - 190} cy={top + 128} r={74} fill="#FFFFFF" stroke="#D8CCBF" strokeWidth={5} />
        <ellipse cx={cx - 200} cy={top + 124} rx={36} ry={26} fill="#D99A5B" />
        <g fill="none" stroke="#6E5A4E" strokeWidth={6}>
          <circle cx={cx - 70} cy={top + 200} r={22} />
          <circle cx={cx - 18} cy={top + 200} r={22} />
          <path d={`M${cx - 48} ${top + 200} h8`} />
        </g>
        {/* right: cup, apple, book */}
        <circle cx={cx + 90} cy={top + 90} r={38} fill="#FFFFFF" stroke="#D8CCBF" strokeWidth={5} />
        <circle cx={cx + 90} cy={top + 90} r={24} fill="#B98B62" />
        <circle cx={cx + 220} cy={top + 120} r={34} fill={O} />
        <path d={`M${cx + 220} ${top + 88} q8 -14 18 -14`} stroke="#6E8B4E" strokeWidth={6} fill="none" strokeLinecap="round" />
        <rect x={cx + 70} y={top + 160} width={130} height={72} rx={10} fill="#E8D3B0" stroke="#C2A47C" strokeWidth={4} />
        {/* faded half */}
        <rect x={cx - 360} y={top - 20} width={360} height={310} rx={30} fill={CLAY_BG} opacity={0.72} />
        <line x1={cx} y1={top - 24} x2={cx} y2={top + 294} stroke="#B5A799" strokeWidth={5} strokeDasharray="14 12" />
      </svg>
    </div>
  );
};

// ---------- scene 3: after-effects ----------
const Kouishou: React.FC = () => {
  const cue = useCue();
  const b5c = cue(["kiri", "Ada"]);
  const b = [cue(), cue("Shitsugoshou"), b5c, cue("Hansoku")];
  const on = useSpringAt(cue("berlawanan") - 6, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[後遺症|こういしょう]：[片麻痺|かたまひ]" id="gejala sisa: lumpuh satu sisi" />
        <div style={{ position: "absolute", inset: 0, transform: "translateY(28px)" }}>
          <BackView on={on} />
        </div>
        <Col top={884} gap={18}>
          <Dim at={cue("katamahi")} icon="body" jp="[片麻痺|かたまひ]" id="lumpuh satu sisi" size={50} />
          <Dim at={cue("berlawanan")} icon="alert" jp="[脳|のう]の[損傷|そんしょう]と[反対側|はんたいがわ]" id={"di sisi yang berlawanan\ndengan otak yang rusak"} size={46} hl />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[失語症|しつごしょう]" id="gangguan bahasa" cue="Shitsugoshou" />
        <div style={{ position: "absolute", left: 300, top: 410, transform: "scaleX(-1)" }}>
          <OrganImg name="brain_lobes" width={500} />
        </div>
        <Tag jp="[左|ひだり]の[脳|のう]" style={{ left: 96, top: 440 }} />
        <Col top={790} gap={20}>
          <Dim at={b[1] + 20} icon="consult" jp="[失語症|しつごしょう]" id="gangguan bahasa" size={52} style={BIG} />
          <Dim at={cue("Umumnya")} icon="thought" jp="[多|おお]くは[左|ひだり]の[脳|のう]の[損傷|そんしょう]" id="umumnya karena kerusakan otak kiri" size={46} hl style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[2]} to={b[3]}>
        <SubHead jp="[話|はな]せない≠わからない" id="sulit bicara bukan berarti tidak mengerti" cue={["kiri", "Ada"]} size={58} />
        <Col top={390} gap={16}>
          <Dim at={cue("paham")} icon="consult" jp="[運動性失語|うんどうせいしつご]" id="paham, tetapi sulit berbicara" size={46} />
          <Dim at={cue("lancar")} icon="thought" jp="[感覚性失語|かんかくせいしつご]" id={"lancar berbicara,\ntetapi sulit memahami"} size={46} />
          <Dim at={cue("Jadi")} icon="dignity" jp="[話|はな]せなくても、わかっていることがある" id="sulit bicara bukan berarti tidak mengerti" size={37} hl />
          <Dim at={cue("Pakailah")} icon="handSign" jp="[短|みじか]い[文|ぶん]・[絵|え]・ジェスチャー" id="kalimat pendek, gambar, gerakan tangan" size={44} />
        </Col>
      </Fader>

      <Fader from={b[3]}>
        <SubHead jp="[半側空間無視|はんそくくうかんむし]" id="satu sisi ruang tidak disadari" cue="Hansoku" size={60} />
        <Table />
        <Col top={710} gap={20}>
          <Dim at={b[3] + 30} icon="thought" jp="[片側|かたがわ]に[気|き]づかない" id="satu sisi ruang tidak disadari" size={48} style={BIG} />
          <Dim at={cue("Matanya")} icon="body" jp="[視力|しりょく]の[問題|もんだい]ではない" id={"matanya melihat, tetapi otaknya\ntidak memperhatikan sisi itu"} size={48} hl style={BIG} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC88: UnitSpec = {
  num: 88,
  part: 1,
  series: "[脳血管疾患|のうけっかんしっかん]",
  seriesId: "Strok",
  stars: 2,
  dir: "v88",
  musicSec: 200,
  look: "clay",
  terms: ["noukekkan", "shikkan", "Noukousoku", "noukousoku", "Noushukketsu", "noushukketsu", "Kumomakka", "kumomakka", "shukketsu", "katamahi", "Shitsugoshou", "Hansoku", "kuukan", "mushi", "Imai-san"],
  spelling: [
    [/^noukekkang/, "noukekkan"],
    [/^shikkang/, "shikkan"],
    [/^Hangsoku/, "Hansoku"],
    [/^kuukang/, "kuukan"],
  ],
  merge: [],
  keep: ["noukekkan shikkan", "kumomakka shukketsu", "Kumomakka shukketsu", "Hansoku kuukan mushi", "Imai-san", "gejala sisa", "otak kanan", "otak kiri", "panggil ambulans"],
  cover: {
    jp: "[急|きゅう]に[顔|かお]の[片側|かたがわ]が[下|さ]がった…",
    id: "Tiba-tiba wajahnya\nturun sebelah…",
    icons: ["alert"],
  },
  hookCue: "Tiba-tiba",
  title: { cue: "Temanya", jp: "[脳血管疾患|のうけっかんしっかん]", id: "strok: jenis dan\ngejala sisanya", icons: ["medical"], size: 76, cardLead: 30 },
  scenes: [
    { id: "jenis", cue: "Ada", spec: { kind: "custom", C: Jenis }, enter: "slide" },
    { id: "fast", cue: "Kenali", spec: { kind: "custom", C: Fast }, enter: "slide" },
    { id: "kouishou", cue: "Setelah", spec: { kind: "custom", C: Kouishou }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Tersumbat", jp: "[詰|つ]まる：[脳梗塞|のうこうそく]", id: "tersumbat", size: 46 },
      { cue: "Pecah", jp: "[破|やぶ]れる：[脳出血|のうしゅっけつ]・くも[膜下|まくか][出血|しゅっけつ]", id: "pecah", size: 38 },
      { cue: "Wajah", jp: "[顔|かお]・[腕|うで]・[言葉|ことば] → 119[番|ばん]", id: "wajah, lengan, ucapan → ambulans (119)", size: 42 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: IMAI,
    avatarBadge: "medical",
    who: "[今井|いまい]さん",
    lines: [
      "[今井|いまい]さんは[脳梗塞|のうこうそく]の[後|あと]、",
      "[左側|ひだりがわ]のおかずをいつも[残|のこ]します。",
      "[視力|しりょく]に[問題|もんだい]はなく、",
      "「まだお[腹|なか]がすいた」と[言|い]います。",
    ],
    ask: "[脳|のう]のどちら[側|がわ]の[損傷|そんしょう]が[考|かんが]えられますか。",
    idLines: ["Setelah strok, [今井|いまい]さん selalu menyisakan", "lauk di sisi kiri. Penglihatannya baik,", "dan beliau masih lapar.", "Otak sisi mana yang mungkin rusak?"],
    askCue: "Otak",
    A: { jp: "[右|みぎ]の[脳|のう]", id: "otak kanan", size: 40 },
    B: { jp: "[左|ひだり]の[脳|のう]", id: "otak kiri", size: 40 },
    bEnd: ["B", "kiri"],
    size: 34,
    answer: { letter: "A", why: "[左側|ひだりがわ]の[無視|むし]は[右|みぎ]の[脳|のう]", whyId: "Sisi kiri terabaikan,\notak kanan yang rusak" },
  },
  ctaCue: "Simpan",
  closing: "site",
  credit: "Ilustrasi organ: Servier Medical Art, CC BY-SA 3.0",
};

const Base = makeUnitVideo(SPEC88);
/** Furigana never smaller than 18 px (small labels, quiz options); `.tight` packs long readings over small kanji. */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
  ".tight rt { letter-spacing: -5px !important; }",
].join("\n");
export const Video88: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo88Metadata = makeMetadata(SPEC88);
