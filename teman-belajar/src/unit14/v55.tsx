import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, Mark, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { T_FRAMES, makeMetadata } from "../unit15/engine";
import { CREAM, GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue, useCueSec } from "../unit15/Unit15";

// Video 55 · 食事の介護① · 食事の姿勢・誤嚥予防 (★★★, kuis A). Unit 15 engine (registered with Unit 14 videos).
// Schematic "two pipes" (気道 / 食道) as orange icons, not anatomy. Faceless pictograms, no uniforms.
// Red only for ✕ (grey until fully visible, never faded through opacity); green only for ✓.
// Furigana labels ≥ 38, Indonesian ≥ 28, content ends ≥ 40 px above the subtitle box (y ≤ 1340).

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = "#8A7D74";
const LIGHT = "#F6B48A";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const Cross: React.FC<{ red: boolean; size?: number }> = ({ red, size = 60 }) =>
  red ? (
    <Mark ok={false} size={size} />
  ) : (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
      <circle cx={50} cy={50} r={46} fill={DIM} />
      <path d="M33 33 L67 67 M67 33 L33 67" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    </svg>
  );

// ---------- schematic head + two pipes ----------
type PipeMode = "neutral" | "up" | "down";
/** Profile head (faces left) over a neck with two pipes: front = 気道, back = 食道. viewBox 300×340. */
const HeadPipes: React.FC<{ mode: PipeMode; food: number; width?: number }> = ({ mode, food, width = 300 }) => {
  const tilt = mode === "up" ? 20 : mode === "down" ? -16 : 0;
  // mouth point (118, 114) follows the head rotation about (176, 150)
  const rad = (tilt * Math.PI) / 180;
  const mx = 176 + (118 - 176) * Math.cos(rad) - (114 - 150) * Math.sin(rad);
  const my = 150 + (118 - 176) * Math.sin(rad) + (114 - 150) * Math.cos(rad);
  const toAir = mode !== "down";
  const path = toAir ? `M${mx} ${my} Q150 ${Math.max(my + 14, 132)} 154 162 L154 318` : `M${mx} ${my} Q176 ${my + 8} 194 162 L194 318`;
  return (
    <svg viewBox="0 0 300 340" width={width} height={(width * 340) / 300} style={{ overflow: "visible", flexShrink: 0 }}>
      {/* neck */}
      <rect x={128} y={140} width={92} height={200} rx={20} fill={LIGHT} />
      {/* pipes */}
      <rect x={140} y={160} width={28} height={180} rx={8} fill="#FFFFFF" stroke={OD} strokeWidth={5} />
      <rect x={180} y={160} width={28} height={180} rx={8} fill={CREAM} stroke={OD} strokeWidth={5} />
      {/* head */}
      <g transform={`rotate(${tilt} 176 150)`}>
        <circle cx={172} cy={88} r={62} fill={O} />
        <path d="M112 78 L96 98 L114 104 Z" fill={O} />
        <path d="M112 112 Q150 122 176 152" stroke={CREAM} strokeWidth={16} fill="none" strokeLinecap="round" />
      </g>
      {/* entrance of the airway: narrowed when the chin is tucked */}
      {mode === "down" && <path d="M138 166 L170 158" stroke={OD} strokeWidth={9} strokeLinecap="round" />}
      {mode === "up" && <path d="M140 158 V150 M168 158 V146" stroke={OD} strokeWidth={5} strokeLinecap="round" />}
      {/* food path */}
      <path d={path} stroke={INK} strokeWidth={7} fill="none" strokeDasharray="12 10" opacity={food > 0.02 ? 1 : 0} style={{ clipPath: `inset(0 0 ${(1 - clamp01(food)) * 100}% 0)` }} />
      {food > 0.95 && (
        <path d={toAir ? "M142 306 L154 326 L166 306" : "M182 306 L194 326 L206 306"} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      )}
      <circle cx={mx} cy={my} r={9} fill="#8C5A2B" opacity={food > 0.02 ? 1 : 0} />
    </svg>
  );
};
/** Pipe labels (HTML, so they get furigana) under a HeadPipes box of width w. */
const PipeLabels: React.FC<{ w: number; hl?: "air" | "food" }> = ({ w, hl }) => {
  const k = w / 300;
  const lab = (x: number, jp: string, on: boolean, align: "right" | "left") => (
    <div style={{ position: "absolute", top: 250 * k, [align === "right" ? "right" : "left"]: x * k, fontSize: 38, fontWeight: 900, color: on ? OD : INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={INK} />
    </div>
  );
  return (
    <>
      {lab(300 - 132, "[気道|きどう]", hl === "air", "right")}
      {lab(216, "[食道|しょくどう]", hl === "food", "left")}
    </>
  );
};

/** Scene 3: 誤嚥 = makanan masuk ke 気道 → 誤嚥性肺炎. */
const Goen: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const a = useSpringAt(cue() - 4, 14);
  const food = interpolate(frame, [cue("makanan"), cue("napas") + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const def = useSpringAt(cue("makanan") - 4, 14);
  const pneu = useSpringAt(cue("Ini") - 4, 14);
  const w = 440;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[誤嚥|ごえん]とは？", id: "apa itu aspirasi?" }} />
      <div style={{ position: "absolute", top: 450, left: L, width: W, display: "flex", alignItems: "flex-start", gap: 16 }}>
        <div style={{ position: "relative", width: w, ...popIn(a, 0.7) }}>
          <HeadPipes mode="neutral" food={food} width={w} />
          <PipeLabels w={w} hl={food > 0.5 ? "air" : undefined} />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24, paddingTop: 40 }}>
          <Card accent={O} style={{ ...rise(def, 0, 40), padding: "10px 20px 14px" }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.55 }}>
              <Jp text={"[食|た]べ[物|もの]が\n[気道|きどう]に[入|はい]る"} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 30, fontWeight: 900, color: OD, lineHeight: 1.2 }}>makanan masuk saluran napas</div>
          </Card>
          <div style={{ ...rise(pneu, 20), fontSize: 48, fontWeight: 900, color: OD, textAlign: "center", lineHeight: 1 }}>↓</div>
          <Card accent={OD} style={{ ...rise(pneu, 0, 40), padding: "10px 20px 14px", background: "#FFF0E6" }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: OD, lineHeight: 1.55, whiteSpace: "nowrap" }}>
              <Jp text="[誤嚥性肺炎|ごえんせいはいえん]" kanaColor={INK} />
            </div>
            <div style={{ fontSize: 30, fontWeight: 900, color: INK, lineHeight: 1.2 }}>radang paru karena aspirasi</div>
          </Card>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scenes 4–6: answer 顎を引く ✓; chin up ✕ vs chin tucked ✓ (hook answer). */
const Chin: React.FC = () => {
  const cue = useCue();
  const cueSec = useCueSec();
  const frame = useCurrentFrame();
  const ans = useSpringAt(cue() - 2, 14);
  const upAt = cue("Kalau");
  const downAt = cue(["naik", "Kalau"]);
  const up = useSpringAt(upAt - 4, 14);
  const down = useSpringAt(downAt - 4, 14);
  const foodUp = interpolate(frame, [cue("Jalan"), cue("sana") + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const downSec = cueSec(["naik", "Kalau"]);
  const foodDown = interpolate(frame, [cue("sehingga", downSec), cue("kerongkongan", downSec) + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const live = frame < cue("Posisi") - T_FRAMES - 1;
  const pw = (W - 24) / 2;
  const dw = 370;
  const panel = (t: number, on: boolean, mode: PipeMode, food: number, title: string, mark: React.ReactNode, l1: string, l2: string, id: string) => (
    <Card accent={on ? O : undefined} style={{ ...rise(t, 0, 50), width: pw, boxSizing: "border-box", padding: "10px 12px 14px", display: "flex", flexDirection: "column", alignItems: "center", background: on ? "#FFF0E6" : undefined }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text={title} kanaColor={INK} />
        </span>
        {mark}
      </div>
      <div style={{ position: "relative", width: dw }}>
        <HeadPipes mode={mode} food={food} width={dw} />
        <PipeLabels w={dw} hl={food > 0.5 ? (mode === "up" ? "air" : "food") : undefined} />
      </div>
      <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap", textAlign: "center" }}>
        <Jp text={l1} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 38, fontWeight: 900, color: OD, lineHeight: 1.55, whiteSpace: "nowrap", textAlign: "center" }}>
        <Jp text={l2} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: INK, lineHeight: 1.2, textAlign: "center" }}>{id}</div>
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 196, left: L, width: W, display: "flex", justifyContent: "center", ...popIn(ans, 0.7) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: O, borderRadius: 30, padding: "4px 30px 12px" }}>
          <span style={{ fontSize: 64, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[答|こた]え：[顎|あご]を[引|ひ]く" kanaColor="#FFFFFF" />
          </span>
          <Mark ok size={64} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 196 + 132, left: L, width: W, textAlign: "center", ...rise(ans, 10), fontSize: 32, fontWeight: 900, color: OD }}>
        dagu sedikit ditekuk
      </div>
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        {panel(up, false, "up", foodUp, "[顎|あご]が[上|あ]がる", <Cross red={live && up >= 0.63} size={56} />, "[気道|きどう]がまっすぐ[開|ひら]く", "→[誤嚥|ごえん]しやすい", "jalan napas lurus & terbuka")}
        {panel(down, true, "down", foodDown, "[顎|あご]を[引|ひ]く", <Mark ok size={56} />, "[気道|きどう]の[入口|いりぐち]が", "[狭|せま]くなる→[食道|しょくどう]へ", "pintu napas menyempit")}
      </div>
    </AbsoluteFill>
  );
};

// ---------- pictograms ----------
/** Seated pictogram (faceless) on a chair, facing left, with 4 numbered check points. viewBox 360×560. */
const Seated: React.FC<{ lit: number[] }> = ({ lit }) => {
  const dot = (i: number, x: number, y: number) => (
    <g key={i} opacity={0.35 + 0.65 * clamp01(lit[i])}>
      <circle cx={x} cy={y} r={26 + 4 * clamp01(lit[i])} fill={lit[i] > 0.5 ? OD : GREY} stroke="#FFFFFF" strokeWidth={5} />
      <text x={x} y={y + 11} textAnchor="middle" fontSize={30} fontWeight={900} fill="#FFFFFF" fontFamily="sans-serif">
        {i + 1}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 360 560" width={330} height={513} style={{ flexShrink: 0, overflow: "visible" }}>
      {/* floor */}
      <path d="M10 530 H350" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
      {/* chair */}
      <rect x={262} y={170} width={18} height={190} rx={8} fill={GREY} />
      <rect x={150} y={342} width={130} height={20} rx={8} fill={GREY} />
      <rect x={160} y={362} width={14} height={168} rx={6} fill={GREY} />
      <rect x={262} y={362} width={14} height={168} rx={6} fill={GREY} />
      {/* table */}
      <rect x={10} y={300} width={90} height={14} rx={6} fill={GREY} />
      <rect x={46} y={314} width={12} height={216} fill={GREY} />
      {/* person: torso leaning slightly forward, thighs, shins, feet flat */}
      <path d="M246 330 L214 200" stroke={O} strokeWidth={56} strokeLinecap="round" />
      <path d="M240 336 H140" stroke={O} strokeWidth={46} strokeLinecap="round" />
      <path d="M136 340 V500" stroke={O} strokeWidth={40} strokeLinecap="round" />
      <path d="M140 516 H92" stroke={OD} strokeWidth={22} strokeLinecap="round" />
      <path d="M214 214 Q170 260 118 290" stroke={O} strokeWidth={26} strokeLinecap="round" fill="none" />
      <g transform="rotate(14 200 150)">
        <circle cx={196} cy={118} r={48} fill={O} />
      </g>
      {dot(0, 284, 300)}
      {dot(1, 84, 470)}
      {dot(2, 262, 222)}
      {dot(3, 140, 158)}
    </svg>
  );
};

/** Scene 7: 座る姿勢 — 4 check points. */
const Sit: React.FC = () => {
  const cue = useCue();
  const ats = [cue("dalam"), cue("telapak"), cue("badan"), cue("dagu")];
  const ts = [useSpringAt(ats[0] - 4, 14), useSpringAt(ats[1] - 4, 14), useSpringAt(ats[2] - 4, 14), useSpringAt(ats[3] - 4, 14)];
  const fig = useSpringAt(cue() - 2, 14);
  const rows = [
    { jp: "[椅子|いす]に[深|ふか]く[座|すわ]る", id: "duduk dalam" },
    { jp: "[足|あし]の[裏|うら]を\n[床|ゆか]につける", id: "telapak kaki menapak lantai" },
    { jp: "[少|すこ]し[前|まえ]かがみ", id: "sedikit condong ke depan" },
    { jp: "[顎|あご]を[引|ひ]く", id: "dagu ditekuk" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[座|すわ]る[姿勢|しせい]", id: "posisi duduk" }} />
      <div style={{ position: "absolute", top: 470, left: L + 21, ...popIn(fig, 0.8) }}>
        <Seated lit={ts} />
      </div>
      <div style={{ position: "absolute", top: 470, left: L + 326, width: W - 326, display: "flex", flexDirection: "column", gap: 14 }}>
        {rows.map((r, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, ...rise(ts[i], 0, 40) }}>
            <NumBadge n={i + 1} size={56} bg={OD} />
            <TextPair jp={r.jp} id={r.id} size={38} idSize={28} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8: bed — head side raised, pillow, chin tucked. viewBox 760×360. */
const Bed: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const head = useSpringAt(cue() - 2, 14);
  const raise = interpolate(frame, [cue("Naikkan") - 4, cue("Naikkan") + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const r1 = useSpringAt(cue("Naikkan") - 4, 14);
  const r2 = useSpringAt(cue("Atur") - 4, 14);
  const ang = 34 * raise; // head section of the mattress
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[座|すわ]れないとき", id: "bila tidak bisa duduk" }} />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", justifyContent: "center", ...popIn(head, 0.8) }}>
        <svg viewBox="0 0 760 360" width={W} height={(W * 360) / 760} style={{ overflow: "visible" }}>
          {/* bed frame */}
          <rect x={40} y={300} width={680} height={18} rx={8} fill={GREY} />
          <rect x={60} y={318} width={16} height={40} fill={GREY} />
          <rect x={690} y={318} width={16} height={40} fill={GREY} />
          {/* flat part of mattress + legs */}
          <rect x={300} y={262} width={420} height={38} rx={14} fill={CREAM} stroke={GREY} strokeWidth={5} />
          <path d="M320 248 H660" stroke={O} strokeWidth={40} strokeLinecap="round" />
          {/* raised head section with body */}
          <g transform={`rotate(${ang} 300 262)`}>
            <rect x={40} y={262} width={262} height={38} rx={14} fill={CREAM} stroke={GREY} strokeWidth={5} />
            <path d="M300 236 H120" stroke={O} strokeWidth={56} strokeLinecap="round" />
            <ellipse cx={74} cy={220} rx={40} ry={26} fill="#FFFFFF" stroke={GREY} strokeWidth={5} opacity={r2 > 0.05 ? 1 : 0} />
            <g transform={`rotate(${r2 > 0.05 ? 24 * clamp01(r2) : 0} 92 210)`}>
              <circle cx={74} cy={186} r={42} fill={O} />
              <path d="M56 152 L66 124 L88 148 Z" fill={O} />
            </g>
          </g>
          {raise > 0.05 && <path d="M40 300 V150 M8 186 L40 146 L72 186" stroke={OD} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={raise} />}
        </svg>
      </div>
      <div style={{ position: "absolute", top: 870, left: L, width: W, display: "flex", flexDirection: "column", gap: 18 }}>
        <Card accent={O} style={{ ...rise(r1, 0, 40), padding: "8px 24px 12px" }}>
          <TextPair jp={"ベッドの[頭側|あたまがわ]を[上|あ]げて、\n[上体|じょうたい]を[起|お]こす"} id="kepala tempat tidur dinaikkan, badan atas tegak" size={40} idSize={30} />
        </Card>
        <Card accent={O} style={{ ...rise(r2, 0, 40), padding: "8px 24px 12px" }}>
          <TextPair jp="[枕|まくら]で[顎|あご]を[引|ひ]く" id="bantal di belakang kepala → dagu tetap ditekuk" size={42} idSize={30} />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** Faceless pictogram person: head + body; standing or seated. */
const Person: React.FC<{ x: number; floor: number; seated: boolean; color: string; lookUp?: boolean; face: 1 | -1 }> = ({ x, floor, seated, color, lookUp, face }) => {
  const h = seated ? 176 : 240;
  const top = floor - h;
  return (
    <g>
      {seated && <rect x={x - 46} y={floor - 70} width={92} height={14} rx={6} fill={GREY} />}
      <rect x={x - 32} y={top + 50} width={64} height={h - 50 - (seated ? 70 : 0)} rx={26} fill={color} />
      {seated && <rect x={x - 22} y={floor - 70} width={18} height={70} rx={8} fill={color} />}
      {!seated && (
        <>
          <rect x={x - 26} y={floor - 90} width={20} height={90} rx={8} fill={color} />
          <rect x={x + 6} y={floor - 90} width={20} height={90} rx={8} fill={color} />
        </>
      )}
      <g transform={lookUp ? `rotate(-22 ${x} ${top + 40})` : undefined}>
        <circle cx={x} cy={top + 18} r={32} fill={color} />
        <path d={`M${x + 24 * face} ${top + 4} L${x + 48 * face} ${top + 26} L${x + 24 * face} ${top + 34} Z`} fill={color} />
      </g>
    </g>
  );
};

/** Scene 9: 介護職は座って、目線を同じ高さに (✓) vs 立って上から (✕). */
const Staff: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const head = useSpringAt(cue() - 2, 14);
  const ok = useSpringAt(cue("Duduklah") - 4, 14);
  const bad = useSpringAt(cue("Kalau") - 4, 14);
  const live = frame < cue("Di") - T_FRAMES - 1;
  const pw = (W - 24) / 2;
  const panel = (t: number, good: boolean) => (
    <Card accent={good ? O : undefined} style={{ ...rise(t, 0, 50), width: pw, boxSizing: "border-box", padding: "10px 12px 14px", display: "flex", flexDirection: "column", alignItems: "center", background: good ? "#FFF0E6" : undefined }}>
      <svg viewBox="0 0 400 330" width={pw - 24} height={((pw - 24) * 330) / 400}>
        <path d="M10 320 H390" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
        {/* table + bowl */}
        <rect x={160} y={230} width={90} height={12} rx={5} fill={GREY} />
        <path d="M184 216 Q205 236 226 216 Z" fill={OD} />
        <Person x={110} floor={320} seated color={O} lookUp={!good} face={1} />
        <Person x={300} floor={320} seated={good} color={OD} face={-1} />
        {good ? (
          <path d="M140 192 H270" stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
        ) : (
          <path d="M136 186 L272 104" stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
        )}
      </svg>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
        {good ? <Mark ok size={52} /> : <Cross red={live && t >= 0.63} size={52} />}
        <span style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text={good ? "[座|すわ]って[同|おな]じ[目線|めせん]" : "[立|た]って[上|うえ]から"} kanaColor={INK} />
        </span>
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.2, textAlign: "center" }}>{good ? "duduk, sejajar mata" : "berdiri, menyuapi dari atas"}</div>
      {!good && (
        <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text="→[顎|あご]が[上|あ]がる" kanaColor={INK} />
        </div>
      )}
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 196, left: L, width: W, textAlign: "center", ...popIn(head, 0.8) }}>
        <div style={{ fontSize: 50, fontWeight: 900, color: O, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text={"[介護職|かいごしょく]は[座|すわ]って、\n[目線|めせん]を[同|おな]じ[高|たか]さに"} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 32, fontWeight: 900, color: INK }}>petugas duduk, mata sejajar pengguna</div>
      </div>
      <div style={{ position: "absolute", top: 560, left: L, width: W, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        {panel(ok, true)}
        {panel(bad, false)}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 10: moisten the mouth first. */
const Moist: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("teh") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 320, left: L, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 60, ...popIn(b, 0.6) }}>
          <svg viewBox="0 0 120 120" width={230} height={230}>
            <path d="M24 34 H96 L88 108 Q60 116 32 108 Z" fill={CREAM} stroke={OD} strokeWidth={6} strokeLinejoin="round" />
            <ellipse cx={60} cy={34} rx={36} ry={8} fill="#B98A4A" stroke={OD} strokeWidth={6} />
            <path d="M48 20 q-8 -8 0 -16 M66 20 q-8 -8 0 -16" stroke={GREY} strokeWidth={4} fill="none" strokeLinecap="round" />
          </svg>
          <svg viewBox="0 0 140 120" width={270} height={230}>
            <path d="M10 46 H130 Q124 104 70 106 Q16 104 10 46 Z" fill={O} stroke={OD} strokeWidth={6} strokeLinejoin="round" />
            <ellipse cx={70} cy={46} rx={60} ry={10} fill="#E9C38F" stroke={OD} strokeWidth={6} />
            <path d="M90 30 L128 6" stroke={GREY} strokeWidth={8} strokeLinecap="round" />
          </svg>
        </div>
        <Card accent={O} style={{ ...rise(a, 0, 40), padding: "12px 30px 16px", background: "#FFF0E6" }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap", textAlign: "center" }}>
            <Jp text={"[食事|しょくじ]の[最初|さいしょ]に、\nお[茶|ちゃ]や[汁物|しるもの]で[口|くち]を[湿|しめ]らせる"} kanaColor={INK} />
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: OD, lineHeight: 1.25, textAlign: "center" }}>di awal makan, minum sedikit teh/kuah dulu supaya mulut basah</div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 11: 誤嚥のサイン — むせ / 声の変化. */
const Signs: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("muse") - 4, 14);
  const b = useSpringAt(cue("Juga") - 4, 14);
  const c = useSpringAt(cue("basah") - 4, 14);
  const Burst = (
    <svg viewBox="0 0 120 120" width={110} height={110} style={{ flexShrink: 0 }}>
      <circle cx={70} cy={66} r={34} fill={O} />
      <path d="M20 40 L32 50 M12 66 H28 M20 92 L32 82" stroke={OD} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
  const Wave = (
    <svg viewBox="0 0 120 120" width={110} height={110} style={{ flexShrink: 0 }}>
      <path d="M8 60 H24 L34 36 L46 86 L58 24 L70 96 L82 44 L92 70 L100 60 H112" fill="none" stroke={O} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[誤嚥|ごえん]のサイン", id: "tanda aspirasi" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 28 }}>
        <Card accent={O} style={{ ...rise(a, 0, 50), display: "flex", alignItems: "center", gap: 24, padding: "14px 28px 18px" }}>
          {Burst}
          <TextPair jp="むせ" id="tersedak & batuk" size={64} idSize={32} />
        </Card>
        <Card accent={O} style={{ ...rise(b, 0, 50), display: "flex", alignItems: "center", gap: 24, padding: "14px 28px 18px" }}>
          {Wave}
          <div>
            <TextPair jp="[声|こえ]の[変化|へんか]" id="suara berubah" size={58} idSize={32} />
            <div style={{ marginTop: 8, display: "flex", gap: 22, flexWrap: "wrap" }}>
              <div style={{ ...rise(b, 10) }}>
                <TextPair jp="かすれた[声|こえ]" id="serak" size={40} idSize={28} />
              </div>
              <div style={{ ...rise(c, 10) }}>
                <TextPair jp="[湿|しめ]った[声|こえ]" id="basah" size={40} idSize={28} />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

export const SPEC55: UnitSpec = {
  num: 55,
  part: 1,
  series: "[食事|しょくじ]の[介護|かいご]①",
  seriesId: "Perawatan Makan",
  stars: 3,
  dir: "v55",
  musicSec: 200,
  terms: ["shokuji no kaigo", "goen", "Goen", "goensei haien", "ago o hiku", "ago ga agaru", "muse", "Kobayashi-san"],
  spelling: [
    [/^([Gg])o-eng-sei/, "$1oensei"],
    [/^([Gg])o-eng/, "$1oen"],
    [/^haieng/, "haien"],
    [/^mu-se/, "muse"],
  ],
  keep: ["shokuji no kaigo", "goensei haien", "ago o hiku", "ago ga agaru"],
  cover: {
    jp: "[食事|しょくじ]のとき、\n[顎|あご]は[上|うえ]？[下|した]？",
    id: "Saat makan, dagu naik atau turun?",
    icons: ["thought", "question"],
  },
  hookCue: "Saat",
  title: { cue: "Ini", jp: "[食事|しょくじ]の[姿勢|しせい]・[誤嚥予防|ごえんよぼう]", id: "Posisi Makan & Pencegahan Aspirasi", icons: ["body", "check", "alert"], size: 68, beats: ["posisi"] },
  scenes: [
    { id: "goen", cue: "Goen", spec: { kind: "custom", C: Goen } },
    { id: "chin", cue: "Jawabannya", spec: { kind: "custom", C: Chin }, enter: "slide" },
    { id: "sit", cue: "Posisi", spec: { kind: "custom", C: Sit }, enter: "slide" },
    { id: "bed", cue: "Kalau", spec: { kind: "custom", C: Bed }, enter: "slide" },
    { id: "staff", cue: "Petugas", spec: { kind: "custom", C: Staff }, enter: "slide" },
    { id: "moist", cue: "Di", spec: { kind: "custom", C: Moist }, enter: "slide" },
    { id: "signs", cue: "Tanda", spec: { kind: "custom", C: Signs }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Duduk", jp: "[深|ふか]く[座|すわ]る・[足|あし]は[床|ゆか]・\n[前|まえ]かがみ・[顎|あご]を[引|ひ]く", id: "duduk dalam, kaki menapak,\ncondong, dagu ditekuk", size: 40 },
      { cue: "Di", jp: "ベッド：[上体|じょうたい]を[起|お]こす＋[顎|あご]を[引|ひ]く", id: "tempat tidur: badan atas tegak + dagu ditekuk", size: 40 },
      { cue: "Petugas", jp: "[介護職|かいごしょく]は[座|すわ]って[同|おな]じ[目線|めせん]", id: "petugas duduk, sejajar mata", size: 42 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[小林|こばやし]さん",
    lines: ["[小林|こばやし]さん（[食事|しょくじ]の[介助中|かいじょちゅう]）", "[利用者|りようしゃ]が[汁物|しるもの]を[飲|の]み[込|こ]んだ[後|あと]、", "[声|こえ]が[湿|しめ]っている。むせはない。"],
    ask: "「むせてないから[大丈夫|だいじょうぶ]？」どうする？",
    idLines: ["[小林|こばやし]さん menyuapi. Setelah pengguna menelan sup, suaranya jadi basah, tapi tidak tersedak.", "Apa yang tepat?"],
    askCue: "Apa",
    A: { jp: "いったん[止|と]めて[報告|ほうこく]", id: "berhenti dulu & laporkan", size: 46 },
    B: { jp: "むせがないので[続|つづ]ける", id: "lanjut, karena tidak tersedak", size: 46 },
    bEnd: "muse",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video55 = makeUnitVideo(SPEC55);
export const calculateVideo55Metadata = makeMetadata(SPEC55);
