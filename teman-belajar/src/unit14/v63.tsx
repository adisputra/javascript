import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 63 · 移動の介護② · 移乗とボディメカニクス (★★★, kuis A). Unit 15 engine (registered with Unit 14 videos).
// Flat sign-style pictograms (orange / grey). Heads have a nose to show the facing direction.
// Principles ①–⑧ are all correct rules: numbered orange badges, no ✓/✕ anywhere in this video.
// 移乗 (top view): wheelchair on the user's 健側 with brake; worker on the 患側, at the side, reaching to the knee.
// Only the user turns the body (curved arrow on the user); the worker is never drawn turning. No 右/左 on screen.
// Quiz: avatar + text only. Furigana labels ≥ 38, Indonesian ≥ 28, content ends ≥ 40 px above the subtitle box.

const L = SAFE.left;
const W = SAFE_WIDTH;
const LIGHT = "#F6B48A";
const PARA = "#9C948E";

/**
 * Side-view person facing right (dir = 1) or left (dir = -1). Origin = middle of the feet; height ≈ 230 × s.
 * wide: feet apart + knees bent (hips lower). thigh: thighs + buttock highlighted in orange on a grey body.
 */
const Person: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; c?: string; wide?: boolean; thigh?: boolean; reach?: boolean; outline?: boolean }> = ({
  x,
  y,
  s = 1,
  dir = 1,
  c = O,
  wide,
  thigh,
  reach,
  outline,
}) => {
  const hip = wide ? -74 : -96;
  const up = wide ? 22 : 0;
  const fx = wide ? 40 : 6;
  const knee = wide ? { x: 22, y: -40 } : null;
  const leg = (sx: number) => (knee ? `M0 ${hip} L${knee.x + sx * 6} ${knee.y} L${sx * fx} 0` : `M0 ${hip} L${sx * fx} 0`);
  const th = (sx: number) => (knee ? `M0 ${hip} L${knee.x + sx * 6} ${knee.y}` : `M0 ${hip} L${sx * fx * 0.5} ${hip / 2}`);
  const st = outline ? { stroke: "#FFF8F2", strokeWidth: 6 } : {};
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <path d={leg(1)} fill="none" stroke={c} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      <path d={leg(-1)} fill="none" stroke={c} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      {thigh && (
        <>
          <path d={th(1)} stroke={O} strokeWidth={24} strokeLinecap="round" />
          <path d={th(-1)} stroke={O} strokeWidth={24} strokeLinecap="round" />
          <circle cx={-10} cy={hip + 4} r={20} fill={O} />
        </>
      )}
      <g transform={`translate(0 ${up})`}>
        <rect x={-22} y={-186} width={44} height={96} rx={20} fill={c} {...st} />
        {reach ? (
          <path d="M0 -168 L34 -144 L66 -146" fill="none" stroke={c} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M0 -168 L-4 -118" stroke={c} strokeWidth={17} strokeLinecap="round" />
        )}
        <circle cx={2} cy={-212} r={24} fill={c} {...st} />
        <path d="M24 -220 L36 -208 L23 -202 Z" fill={c} />
      </g>
    </g>
  );
};

/** Top-view person: shoulders + head with nose. Facing = angle in degrees (0 = +x, SVG rotation: positive = clockwise). */
const TopPerson: React.FC<{ x: number; y: number; face: number; c?: string; s?: number; knees?: boolean; reach?: boolean }> = ({ x, y, face, c = O, s = 1, knees, reach }) => (
  <g transform={`translate(${x} ${y}) rotate(${face}) scale(${s})`}>
    {knees && (
      <>
        {/* thighs (sitting): 健側 thigh orange (−y side), 患側 thigh grey (+y side) */}
        <rect x={0} y={-30} width={66} height={22} rx={11} fill={c} />
        <rect x={0} y={8} width={66} height={22} rx={11} fill={PARA} />
      </>
    )}
    {reach && <path d="M6 -30 L40 -34 M6 30 L40 34" stroke={c} strokeWidth={14} strokeLinecap="round" />}
    <ellipse cx={0} cy={0} rx={22} ry={48} fill={c} stroke="#FFF8F2" strokeWidth={5} />
    <circle cx={2} cy={0} r={22} fill={c} stroke="#FFF8F2" strokeWidth={5} />
    <path d="M22 -9 L38 0 L22 9 Z" fill={c} />
  </g>
);

/** Top-view wheelchair, seat opening toward +x before rotation. */
const TopChair: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-56} y={-50} width={112} height={100} rx={14} fill="#fff" stroke={OD} strokeWidth={6} />
    <rect x={-48} y={-68} width={90} height={16} rx={6} fill={O} />
    <rect x={-48} y={52} width={90} height={16} rx={6} fill={O} />
    <rect x={-74} y={-44} width={18} height={88} rx={6} fill={OD} />
    <rect x={-8} y={-62} width={12} height={20} rx={3} fill={INK} />
    <rect x={-8} y={42} width={12} height={20} rx={3} fill={INK} />
  </g>
);

const Tag: React.FC<{ t: number; jp: string; style?: React.CSSProperties; light?: boolean }> = ({ t, jp, style, light }) => (
  <div style={{ position: "absolute", ...popIn(t, 0.6), ...style }}>
    <span
      style={{
        background: light ? "#fff" : OD,
        color: light ? INK : "#fff",
        border: light ? `5px solid ${PARA}` : undefined,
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

/** Principle / step card: number badge, optional small icon, JP + ID. */
const PCard: React.FC<{ t: number; n?: number; icon?: React.ReactNode; jp: string; id: string; size?: number; hl?: boolean }> = ({ t, n, icon, jp, id, size = 42, hl }) => (
  <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "10px 22px 12px", background: hl ? "#FFF0E6" : undefined }}>
    {n !== undefined && <NumBadge n={n} size={62} bg={n % 2 ? O : OD} />}
    {icon}
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={28} />
    </div>
  </Card>
);

const SmallIcon: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 120 120" width={104} height={104} style={{ flexShrink: 0 }}>
    {children}
  </svg>
);
const ARROW = { fill: "none", stroke: OD, strokeWidth: 9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const PHEAD = { jp: "ボディメカニクス", id: "mekanika tubuh: 8 prinsip" };

// ---------- scenes ----------
/** Scene 3a: definition. */
const Define: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Dipakai") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "ボディメカニクスとは", id: "apa itu mekanika tubuh?" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, height: 300, display: "flex", justifyContent: "center", ...popIn(a, 0.85) }}>
        <svg viewBox="0 0 600 300" width={600} height={300} style={{ overflow: "visible" }}>
          <path d="M60 292 H540" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
          <Person x={300} y={290} s={1.15} wide thigh c={GREY} />
        </svg>
      </div>
      <div style={{ position: "absolute", top: 770, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <PCard t={a} jp={"[骨格|こっかく]や[筋|きん]の\n[動|うご]きのしくみ"} id="cara kerja gerak tubuh dari tulang dan otot" size={46} />
        <PCard t={b} jp="[小|ちい]さな[力|ちから]で[安全|あんぜん]に" id="tenaga kecil pun cukup, aman" size={46} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 3b: ① wide base, low centre of gravity. */
const Base: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("shijiki") - 6, 14);
  const c = useSpringAt(cue("Titik") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={PHEAD} />
      <div style={{ position: "absolute", top: 400, left: L, width: W }}>
        <PCard t={a} n={1} jp={"[支持基底面|しじきていめん]を[広|ひろ]く・\n[重心|じゅうしん]を[低|ひく]く"} id="kaki dibuka: dasar tumpuan luas, titik berat turun" size={44} hl />
      </div>
      <div style={{ position: "absolute", top: 690, left: L, width: W, height: 330, display: "flex", justifyContent: "center", ...popIn(a, 0.85) }}>
        <svg viewBox="0 0 640 330" width={640} height={330} style={{ overflow: "visible" }}>
          <path d="M20 318 H620" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
          {/* before: feet together, upright */}
          <rect x={130} y={306} width={40} height={14} rx={6} fill={LIGHT} />
          <Person x={150} y={314} s={1.1} c={GREY} />
          <path d="M250 190 H320 M302 172 L322 190 L302 208" {...ARROW} stroke={GREY} />
          {/* after: feet apart, knees bent; base shaded */}
          <rect x={414 - 54} y={304} width={108 + 4} height={16} rx={6} fill={LIGHT} opacity={Math.min(1, b * 1.5)} />
          <Person x={414} y={314} s={1.1} wide />
          <g opacity={Math.min(1, c * 1.5)}>
            <path d="M540 120 V200" {...ARROW} />
            <path d="M522 182 L540 204 L558 182" {...ARROW} />
          </g>
        </svg>
        <Tag t={b} jp="[支持基底面|しじきていめん]" style={{ left: 330, top: 334 }} />
        <Tag t={c} jp="[重心|じゅうしん]を[低|ひく]く" style={{ right: 0, top: 0 }} light />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 3c: ② bring centres of gravity close, ③ big muscles. */
const Close: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Tiga") - 4, 14);
  const t0 = cue("Dekatkan");
  const k = interpolate(f, [t0, t0 + 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const gap = 230 - 110 * k;
  const wx = 300 - gap / 2;
  const ux = 300 + gap / 2;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={PHEAD} />
      <div style={{ position: "absolute", top: 400, left: L, width: W }}>
        <PCard t={a} n={2} jp="[重心|じゅうしん]を[近|ちか]づける" id="dekatkan badan petugas dan pengguna" size={46} hl={b < 0.5} />
      </div>
      <div style={{ position: "absolute", top: 600, left: L, width: W, height: 300, display: "flex", justifyContent: "center", ...popIn(a, 0.85) }}>
        <svg viewBox="0 0 600 300" width={600} height={300} style={{ overflow: "visible" }}>
          <path d="M40 292 H560" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
          <Person x={wx} y={290} s={1.02} c={OD} />
          <Person x={ux} y={290} s={0.98} dir={-1} c={O} />
          <g>
            <path d={`M${wx + 34} 30 H${ux - 34}`} {...ARROW} />
            <path d={`M${wx + 50} 16 L${wx + 32} 30 L${wx + 50} 44 M${ux - 50} 16 L${ux - 32} 30 L${ux - 50} 44`} {...ARROW} />
          </g>
        </svg>
      </div>
      <div style={{ position: "absolute", top: 940, left: L, width: W }}>
        <PCard
          t={b}
          n={3}
          icon={
            <SmallIcon>
              <g transform="translate(60 116) scale(0.48)">
                <Person x={0} y={0} wide thigh c={GREY} />
              </g>
            </SmallIcon>
          }
          jp={"[大|おお]きい[筋群|きんぐん]\n（[太|ふと]もも・[臀部|でんぶ]）"}
          id="pakai otot besar: paha dan pantat"
          size={44}
          hl
        />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: ④ ⑤ ⑥. */
const Four: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Lima") - 4, 14);
  const c = useSpringAt(cue("Enam") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={PHEAD} />
      <div style={{ position: "absolute", top: 410, left: L, width: W, display: "flex", flexDirection: "column", gap: 26 }}>
        <PCard
          t={a}
          n={4}
          icon={
            <SmallIcon>
              <circle cx={60} cy={64} r={40} fill={O} />
              <circle cx={78} cy={34} r={16} fill={O} stroke="#FFF8F2" strokeWidth={4} />
              <path d="M90 30 L100 36 L89 41 Z" fill={O} />
              <path d="M18 64 H30 M102 64 H90" {...ARROW} strokeWidth={7} />
            </SmallIcon>
          }
          jp={"[利用者|りようしゃ]のからだを\n[小|ちい]さくまとめる"}
          id="kecilkan tubuh pengguna"
          size={44}
        />
        <PCard
          t={b}
          n={5}
          icon={
            <SmallIcon>
              <rect x={6} y={44} width={34} height={34} rx={6} fill={O} />
              <path d="M108 61 H50" {...ARROW} />
              <path d="M68 43 L48 61 L68 79" {...ARROW} />
              <path d="M6 92 H40" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
            </SmallIcon>
          }
          jp={"[押|お]すより[引|ひ]く\n（[摩擦|まさつ]が[小|ちい]さい）"}
          id="tarik, jangan dorong: gesekan lebih kecil"
          size={44}
        />
        <PCard
          t={c}
          n={6}
          icon={
            <SmallIcon>
              <circle cx={24} cy={60} r={14} fill={O} />
              <path d="M44 60 H106" {...ARROW} />
              <path d="M90 44 L108 60 L90 76" {...ARROW} />
              <path d="M10 92 H110" stroke={GREY} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 12" />
            </SmallIcon>
          }
          jp="[重心移動|じゅうしんいどう]は[水平|すいへい]に"
          id="geser titik berat secara mendatar"
          size={44}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5: ⑦ worker does not twist, toes toward the movement; ⑧ lever. */
const Seven: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Ujung") - 4, 14);
  const c = useSpringAt(cue("Delapan") - 4, 14);
  const foot = (x: number, y: number) => (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={0} rx={30} ry={13} fill={OD} />
      <circle cx={34} cy={-4} r={5} fill={OD} />
      <circle cx={34} cy={6} r={5} fill={OD} />
    </g>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={PHEAD} />
      <div style={{ position: "absolute", top: 400, left: L, width: W }}>
        <PCard t={a} n={7} jp={"[介護職|かいごしょく]はからだをねじらない\n（[腰|こし]の[負担|ふたん]が[大|おお]きい）"} id="petugas jangan memutar badan: pinggang terbebani" size={42} hl={c < 0.5} />
      </div>
      <div style={{ position: "absolute", top: 640, left: L, width: W, display: "flex", alignItems: "center", gap: 20, ...rise(b, 0, 30) }}>
        <svg viewBox="0 0 300 220" width={300} height={220} style={{ flexShrink: 0 }}>
          {/* top view: worker's feet and body face the same way as the movement arrow */}
          {foot(112, 82)}
          {foot(112, 138)}
          <TopPerson x={60} y={110} face={0} c={OD} />
          <path d="M140 110 H270" {...ARROW} />
          <path d="M250 90 L272 110 L250 130" {...ARROW} />
        </svg>
        <div style={{ flex: 1 }}>
          <TextPair jp={"[足先|あしさき]は\n[移動|いどう]する[方向|ほうこう]へ"} id="ujung kaki ke arah gerakan" size={44} idSize={28} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 920, left: L, width: W }}>
        <PCard
          t={c}
          n={8}
          icon={
            <SmallIcon>
              <path d="M8 58 L112 40" stroke={OD} strokeWidth={10} strokeLinecap="round" />
              <path d="M52 52 L38 84 H70 Z" fill={O} />
              <rect x={90} y={14} width={22} height={22} rx={4} fill={GREY} />
              <path d="M14 70 V98" {...ARROW} />
              <path d="M2 86 L14 100 L26 86" {...ARROW} />
            </SmallIcon>
          }
          jp="てこの[原理|げんり]（[支点|してん]）"
          id="pakai prinsip tuas"
          size={44}
          hl={c >= 0.5}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Side view: user sitting at the bed edge with both soles on the floor. */
const SitSide: React.FC<{ glow: number }> = ({ glow }) => (
  <svg viewBox="0 0 600 300" width={600} height={300} style={{ overflow: "visible" }}>
    <path d="M20 292 H580" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
    <rect x={40} y={176} width={300} height={36} rx={10} fill={LIGHT} stroke={OD} strokeWidth={6} />
    <path d="M60 212 V290 M320 212 V290" stroke={OD} strokeWidth={10} strokeLinecap="round" />
    <ellipse cx={396} cy={292} rx={56} ry={12} fill={O} opacity={glow} />
    {/* sitting person facing right */}
    <path d="M300 170 H380 L384 284 H414" fill="none" stroke={O} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
    <rect x={270} y={66} width={46} height={110} rx={20} fill={O} />
    <path d="M296 90 L326 140 L356 150" fill="none" stroke={O} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={296} cy={40} r={25} fill={O} />
    <path d="M319 32 L332 44 L318 50 Z" fill={O} />
  </svg>
);

/** Scene 6: 移乗 start — check, explain, bed height. */
const IjouStart: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("Cek") - 4, 14);
  const b = useSpringAt(cue("jelaskan") - 4, 14);
  const c = useSpringAt(cue("Atur") - 4, 14);
  const g = useSpringAt(cue("menyentuh") - 4, 14);
  const chip = (t: number, n: number, jp: string, id: string) => (
    <div style={{ ...rise(t, 0, 24), flex: 1, display: "flex", alignItems: "center", gap: 12, background: "#fff", border: `5px solid ${O}`, borderRadius: 24, padding: "4px 14px 8px" }}>
      <NumBadge n={n} size={52} bg={n % 2 ? O : OD} />
      <div>
        <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.1 }}>{id}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[移乗|いじょう]（[片麻痺|かたまひ]）", id: "tempat tidur → kursi roda" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", gap: 14 }}>
        {chip(a, 1, "[体調|たいちょう][確認|かくにん]", "cek kondisi")}
        {chip(b, 2, "[説明|せつめい]・[同意|どうい]", "jelaskan, minta setuju")}
      </div>
      <div style={{ position: "absolute", top: 620, left: L, width: W, height: 300, display: "flex", justifyContent: "center", ...popIn(c, 0.85) }}>
        <SitSide glow={Math.min(1, g * 1.5)} />
      </div>
      <div style={{ position: "absolute", top: 960, left: L, width: W }}>
        <PCard t={c} n={3} jp={"ベッドの[高|たか]さ：[端座位|たんざい]で\n[両足底|りょうそくてい]が[床|ゆか]に[付|つ]く"} id="kedua telapak kaki menyentuh lantai" size={42} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Top view of the transfer. turn: 0..1 = user turning toward the wheelchair (worker stays). */
const TopView: React.FC<{ chair: number; worker: number; turn?: number; hand?: number }> = ({ chair, worker, turn = 0, hand = 0 }) => (
  <svg viewBox="0 0 600 400" width={600} height={400} style={{ overflow: "visible" }}>
    {/* bed */}
    <rect x={20} y={40} width={240} height={330} rx={18} fill="#fff" stroke={OD} strokeWidth={6} />
    <rect x={40} y={56} width={80} height={140} rx={24} fill={LIGHT} stroke={OD} strokeWidth={5} />
    {/* wheelchair on the user's 健側 (−y side), brake on */}
    <g opacity={Math.min(1, chair * 1.5)}>
      <TopChair x={390} y={80} rot={-150} />
    </g>
    {/* user sitting at the bed edge, facing +x; turns toward the wheelchair */}
    <TopPerson x={250} y={230} face={-50 * turn} knees />
    {hand > 0 && <path d="M262 186 L338 118" stroke={O} strokeWidth={14} strokeLinecap="round" opacity={Math.min(1, hand * 1.5)} />}
    {turn > 0 && (
      <g opacity={Math.min(1, turn * 2)}>
        <path d="M330 250 A86 86 0 0 0 312 168" {...ARROW} />
        <path d="M296 178 L312 164 L326 182" {...ARROW} />
      </g>
    )}
    {/* worker on the 患側 (+y side), at the side, hands toward the paralysed knee; never turning */}
    <g opacity={Math.min(1, worker * 1.5)}>
      <TopPerson x={300} y={330} face={-90} c={OD} reach />
    </g>
  </svg>
);

/** Scene 7: wheelchair on 健側 + brake, arm support, worker on 患側. */
const IjouSet: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("memegang") - 4, 14);
  const c = useSpringAt(cue("Petugas") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[移乗|いじょう]の[準備|じゅんび]", id: "menyiapkan perpindahan" }} />
      <div style={{ position: "absolute", top: 380, left: L, width: W, height: 400, display: "flex", justifyContent: "center", ...popIn(a, 0.9) }}>
        <TopView chair={a} worker={c} hand={b} />
        <Tag t={a} jp="[健側|けんそく]" style={{ left: 470, top: 150 }} />
        <Tag t={c} jp="[患側|かんそく]" style={{ left: 500, top: 290 }} light />
      </div>
      <div style={{ position: "absolute", top: 810, left: L, width: W, display: "flex", flexDirection: "column", gap: 14 }}>
        <PCard t={a} n={4} jp="[車|くるま]いすは[健側|けんそく]・ブレーキ" id="kursi roda di sisi sehat, rem dikunci" size={42} />
        <PCard t={b} n={5} jp="[健側|けんそく]の[手|て]で[遠|とお]い[方|ほう]のアームサポート" id="tangan sehat pegang sandaran lengan yang jauh" size={40} />
        <PCard t={c} n={6} jp={"[介護職|かいごしょく]は[患側|かんそく]：\n[膝折|ひざお]れを[防|ふせ]ぐ"} id="petugas di sisi lumpuh, jaga lutut" size={40} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8: stand, the user turns, sit deep. */
const IjouMove: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const a = useSpringAt(cue() - 2, 14);
  const t0 = cue("memutar");
  const turn = interpolate(f, [t0, t0 + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const b = useSpringAt(t0 - 4, 14);
  const c = useSpringAt(cue("Duduk") - 4, 14);
  const d = useSpringAt(cue("sandaran") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[立|た]って[座|すわ]る", id: "berdiri, berputar, duduk" }} />
      <div style={{ position: "absolute", top: 405, left: L, width: W, height: 400, display: "flex", justifyContent: "center", ...popIn(a, 0.9) }}>
        <div style={{ transform: "scale(0.75)", transformOrigin: "top center" }}>
          <TopView chair={1} worker={1} turn={turn} />
        </div>
        <Tag t={b} jp="[利用者|りようしゃ]が[回|まわ]る" style={{ right: 0, top: 120 }} light />
      </div>
      <div style={{ position: "absolute", top: 715, left: L, width: W, display: "flex", flexDirection: "column", gap: 14 }}>
        <PCard t={a} n={7} jp="[前傾姿勢|ぜんけいしせい]でゆっくり[立|た]つ" id="berdiri pelan, badan condong ke depan" size={40} />
        <PCard t={b} n={8} jp="[車|くるま]いすの[方|ほう]にからだを[回|まわ]す" id="pengguna memutar badan ke kursi roda" size={40} hl={c < 0.5} />
        <PCard t={c} n={9} jp="[深|ふか]く[座|すわ]る・フットサポートに[足|あし]" id="duduk dalam, kaki di sandaran kaki" size={38} hl={c >= 0.5} />
        <Card style={{ ...rise(d, 0, 30), padding: "6px 22px 10px" }}>
          <TextPair jp={"[気分|きぶん]・[体調|たいちょう]を[確認|かくにん]\n[麻痺|まひ]のある[人|ひと]は[健側|けんそく]から[先|さき]に"} id="tanyakan kondisi · sisi sehat bergerak lebih dulu" size={38} idSize={28} />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

export const SPEC63: UnitSpec = {
  num: 63,
  part: 2,
  series: "[移動|いどう]の[介護|かいご]②",
  seriesId: "Perawatan Berpindah",
  stars: 3,
  dir: "v63",
  musicSec: 200,
  terms: ["idou no kaigo", "ijou", "bodi mekanikusu", "shijiki teimen", "kensoku", "kansoku", "Okada-san"],
  spelling: [
    [/^kang-soku/, "kansoku"],
    [/^keng-soku/, "kensoku"],
    [/^teemen/, "teimen"],
  ],
  keep: ["idou no kaigo", "bodi mekanikusu", "shijiki teimen"],
  cover: {
    jp: "[腰|こし]の[力|ちから]だけで\n[持|も]ち[上|あ]げる？",
    id: "Mengangkat pengguna dengan tenaga pinggang saja. Benarkah?",
    icons: ["question", "body"],
  },
  hookCue: "Mengangkat",
  title: { cue: ["mekanikusu", "Ini"], jp: "[移乗|いじょう]とボディメカニクス", id: "Berpindah & Mekanika Tubuh", icons: ["body", "wheelchair", "bulb"], size: 62, beats: ["ijou"] },
  scenes: [
    { id: "define", cue: "Bodi", spec: { kind: "custom", C: Define } },
    { id: "base", cue: "Satu", spec: { kind: "custom", C: Base }, enter: "slide" },
    { id: "close", cue: "Dua", spec: { kind: "custom", C: Close }, enter: "slide" },
    { id: "four", cue: "Empat", spec: { kind: "custom", C: Four }, enter: "slide" },
    { id: "seven", cue: "Tujuh", spec: { kind: "custom", C: Seven }, enter: "slide" },
    { id: "ijoustart", cue: "Sekarang", spec: { kind: "custom", C: IjouStart }, enter: "slide" },
    { id: "ijouset", cue: "Kursi", spec: { kind: "custom", C: IjouSet }, enter: "slide" },
    { id: "ijoumove", cue: ["tertekuk", "Pengguna"], spec: { kind: "custom", C: IjouMove }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      {
        cue: "Bodi",
        jp: "ボディメカニクス：[足|あし]を[開|ひら]く・[重心|じゅうしん]は\n[低|ひく]く[近|ちか]く・[引|ひ]く・[介護職|かいごしょく]はねじらない",
        id: "kaki dibuka, titik berat rendah & dekat, tarik, petugas jangan memutar",
        size: 38,
      },
      {
        cue: "Ijou",
        jp: "[移乗|いじょう]：[車|くるま]いすは[健側|けんそく]・ブレーキ・\n[健側|けんそく]の[手|て]で[遠|とお]いアームサポート・\n[患側|かんそく]の[膝|ひざ]を[支|ささ]える",
        id: "kursi roda di sisi sehat, rem, tangan sehat pegang sandaran jauh, jaga lutut sisi lumpuh",
        size: 38,
      },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[岡田|おかだ]さん",
    lines: ["[岡田|おかだ]さんが、[利用者|りようしゃ]を", "ベッドから[車|くるま]いすへ[移乗介助|いじょうかいじょ]する"],
    ask: "ベッドの[高|たか]さは？",
    idLines: ["[岡田|おかだ]さん memindahkan pengguna dari tempat tidur ke kursi roda.", "Bagaimana tinggi tempat tidur yang tepat?"],
    askCue: "Bagaimana",
    A: { jp: "[端座位|たんざい]で[利用者|りようしゃ]の[両足底|りょうそくてい]が\n[床|ゆか]に[付|つ]く[高|たか]さ", id: "telapak kaki pengguna menyentuh lantai saat duduk di tepi", size: 40 },
    B: { jp: "[岡田|おかだ]さんの[腰|こし]の[高|たか]さまで[上|あ]げる\n（[足|あし]が[床|ゆか]に[付|つ]かない）", id: "pinggang petugas, kaki menggantung", size: 40 },
    bEnd: "menggantung",
    size: 42,
  },
  ctaCue: "Simpan",
};

export const Video63 = makeUnitVideo(SPEC63);
export const calculateVideo63Metadata = makeMetadata(SPEC63);
