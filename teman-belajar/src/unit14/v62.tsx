import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { BRAND, FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { T_FRAMES, makeMetadata } from "../unit15/engine";
import { GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 62 · 移動の介護① · 歩行・杖・車いす (★★★, kuis B). Unit 15 engine (registered with Unit 14 videos).
// Sign-style pictograms only (heads with a nose show the facing direction; paralysed side = grey limbs).
// Worker: beside / slightly behind on the 患側 when walking; on stairs always one step below
// (up: behind, facing the same way; down: in front, facing the user). No 右/左 on screen.
// Red ✕ only on the empty wheelchair rolling without brake; green ✓ only on correct actions. Quiz: avatar + text only.
// Furigana labels ≥ 38, Indonesian ≥ 28, content ends ≥ 40 px above the subtitle box.

const L = SAFE.left;
const W = SAFE_WIDTH;
const LIGHT = "#F6B48A";
const PARA = "#9C948E";
const MARK_GREY = "#8A7D74";

const Mark: React.FC<{ ok: boolean; on: boolean; size?: number }> = ({ ok, on, size = 72 }) => {
  const c = on ? (ok ? BRAND.green : BRAND.red) : MARK_GREY;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
      <circle cx={50} cy={50} r={46} fill={c} />
      {ok ? (
        <path d="M28 52 L44 68 L73 34" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M33 33 L67 67 M67 33 L33 67" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
      )}
    </svg>
  );
};
const useLive = (nextCue: string | string[]) => {
  const cue = useCue();
  const f = useCurrentFrame();
  return f < cue(nextCue) - T_FRAMES - 1;
};

/**
 * Sign-style person seen from the side, facing right (dir = 1) or left (dir = -1).
 * Origin = middle of the feet. Height ≈ 230 × s. para: near-side limbs grey. cane: stick in the far hand.
 * step: 0..1 stride; lead: "far" | "near" leg forward.
 */
const Person: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; c?: string; para?: boolean; cane?: boolean; stride?: number; lead?: "far" | "near"; reach?: boolean; outline?: boolean }> = ({
  x,
  y,
  s = 1,
  dir = 1,
  c = O,
  para,
  cane,
  stride = 0.5,
  lead = "far",
  reach,
  outline,
}) => {
  const near = para ? PARA : c;
  const sw = 18 * stride;
  const farF = lead === "far" ? sw : -sw;
  const nearF = -farF;
  const st = outline ? { stroke: "#FFF8F2", strokeWidth: 6 } : {};
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      {/* far leg + arm */}
      <path d={`M0 -96 L${farF} 0`} stroke={c} strokeWidth={22} strokeLinecap="round" />
      {cane ? (
        <>
          <path d="M0 -170 L30 -118" stroke={c} strokeWidth={17} strokeLinecap="round" />
          <path d="M26 -126 H44 M40 -126 V2" stroke={GREY} strokeWidth={8} strokeLinecap="round" fill="none" />
        </>
      ) : (
        <path d="M0 -170 L10 -118" stroke={c} strokeWidth={17} strokeLinecap="round" />
      )}
      <rect x={-22} y={-186} width={44} height={96} rx={20} fill={c} {...st} />
      {/* near leg + arm */}
      <path d={`M0 -96 L${nearF} 0`} stroke={near} strokeWidth={22} strokeLinecap="round" />
      {reach ? (
        <path d="M0 -168 L34 -144 L66 -146" fill="none" stroke={near} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M0 -168 L-6 -118" stroke={near} strokeWidth={17} strokeLinecap="round" />
      )}
      {/* head with nose and chin, facing forward */}
      <circle cx={2} cy={-212} r={24} fill={c} {...st} />
      <path d="M24 -220 L36 -208 L23 -202 Z" fill={c} />
    </g>
  );
};

/** Plain wheelchair seen from the side, facing right. Origin = ground under the big wheel. */
const Wheelchair: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; tilt?: number; brake?: boolean; c?: string }> = ({ x, y, s = 1, dir = 1, tilt = 0, brake, c = O }) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s}) rotate(${-tilt} 0 -56)`}>
    <circle cx={0} cy={-56} r={56} fill="none" stroke={c} strokeWidth={10} />
    <circle cx={0} cy={-56} r={8} fill={OD} />
    <circle cx={92} cy={-16} r={16} fill="none" stroke={OD} strokeWidth={8} />
    <path d="M-10 -116 H80 L92 -32" fill="none" stroke={OD} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-16 -190 L-6 -116" stroke={OD} strokeWidth={10} strokeLinecap="round" />
    <path d="M-16 -190 H-40" stroke={OD} strokeWidth={10} strokeLinecap="round" />
    <path d="M80 -116 L100 -56 H122" fill="none" stroke={OD} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M-30 -60 L-62 -30" stroke={OD} strokeWidth={8} strokeLinecap="round" />
    <rect x={-10} y={-132} width={92} height={18} rx={6} fill={c} />
    {brake && <rect x={30} y={-108} width={14} height={30} rx={4} fill={INK} />}
  </g>
);

/** Card: icon(s) + JP/ID text. */
const ItemCard: React.FC<{ t: number; icons?: React.ReactNode; jp: string; id: string; size?: number; idSize?: number; hl?: boolean; right?: React.ReactNode }> = ({
  t,
  icons,
  jp,
  id,
  size = 44,
  idSize = 30,
  hl,
  right,
}) => (
  <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 20, padding: "10px 24px 12px", background: hl ? "#FFF0E6" : undefined }}>
    {icons && <div style={{ display: "flex", gap: 6, alignItems: "center" }}>{icons}</div>}
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={idSize} />
    </div>
    {right}
  </Card>
);

/** Order chips: ① → ② → ③ with optional highlight. */
const Steps: React.FC<{ ts: number[]; items: { jp: string; id: string }[]; hl?: number; size?: number }> = ({ ts, items, hl, size = 42 }) => (
  <div style={{ display: "flex", alignItems: "stretch", justifyContent: "center", gap: 8 }}>
    {items.map((it, i) => (
      <React.Fragment key={i}>
        {i > 0 && (
          <svg viewBox="0 0 30 40" width={30} height={40} style={{ alignSelf: "center", opacity: Math.min(1, ts[i] * 1.6) }}>
            <path d="M4 20 H24 M16 10 L26 20 L16 30" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <div
          style={{
            ...rise(ts[i], 0, 24),
            flex: 1,
            textAlign: "center",
            background: hl === i ? "#FFF0E6" : "#fff",
            border: `5px solid ${hl === i ? O : "#F3DFD0"}`,
            borderRadius: 24,
            padding: "4px 6px 8px",
          }}
        >
          <NumBadge n={i + 1} size={46} bg={i % 2 ? OD : O} />
          <div style={{ fontSize: size, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text={it.jp} kanaColor={INK} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.1 }}>{it.id}</div>
        </div>
      </React.Fragment>
    ))}
  </div>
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

// ---------- scenes ----------
/** Scene 3: 3-step cane walking (hook answer: 患側 first). */
const Three: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const fig = useSpringAt(cue() - 2, 14);
  const ts = [useSpringAt(cue("Pertama") - 4, 14), useSpringAt(cue("Kedua") - 4, 14), useSpringAt(cue("Ketiga") - 4, 14)];
  const ans = useSpringAt(cue("Jadi") - 4, 12);
  const why = useSpringAt(cue("karena") - 4, 14);
  const phase = f >= cue("Ketiga") ? 2 : f >= cue("Kedua") ? 1 : 0;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[杖歩行|つえほこう]：３[動作|どうさ]", id: "jalan dengan tongkat: tiga gerakan" }} />
      <div style={{ position: "absolute", top: 410, left: L, width: W, height: 300, display: "flex", justifyContent: "center", ...popIn(fig, 0.85) }}>
        <svg viewBox="0 0 600 300" width={600} height={300} style={{ overflow: "visible" }}>
          <path d="M20 290 H580" stroke={GREY} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 16" />
          <Person x={260 + phase * 14} y={286} s={1.12} para cane stride={phase === 1 ? 1 : 0.4} lead={phase === 1 ? "near" : "far"} />
        </svg>
        <Tag t={fig} jp="[患側|かんそく]" light style={{ right: 10, top: 20 }} />
      </div>
      <div style={{ position: "absolute", top: 730, left: L, width: W, display: "flex", flexDirection: "column", gap: 20 }}>
        <Steps
          ts={ts}
          hl={ans > 0.5 ? 1 : undefined}
          items={[
            { jp: "[杖|つえ]", id: "tongkat" },
            { jp: "[患側|かんそく]の[足|あし]", id: "kaki lumpuh" },
            { jp: "[健側|けんそく]の[足|あし]", id: "kaki sehat" },
          ]}
        />
        <div style={{ display: "flex", justifyContent: "center", ...popIn(ans, 0.6) }}>
          <span style={{ background: O, color: "#fff", borderRadius: 999, padding: "14px 34px 10px", fontSize: 46, fontWeight: 900, lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text="[答|こた]え：[患側|かんそく]が[先|さき]" kanaColor="#fff" />
          </span>
        </div>
        <ItemCard t={why} jp="[健側|けんそく]＝[安定|あんてい]、からだを[支|ささ]える" id="sisi sehat yang stabil menopang tubuh" size={42} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: 2-step vs 3-step stability. */
const Two: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("kurang") - 4, 14);
  const row = (t: number, n: string, seq: string, stab: string, stabId: string, hi: boolean) => (
    <Card accent={hi ? O : undefined} style={{ ...rise(t, 0, 40), padding: "10px 24px 14px", background: hi ? "#FFF0E6" : undefined }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: hi ? O : INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={n} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
        <Jp text={seq} kanaColor={INK} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 4 }}>
        <span style={{ fontSize: 40, fontWeight: 900, color: hi ? OD : MARK_GREY, lineHeight: 1.6, whiteSpace: "nowrap" }}>
          <Jp text={stab} kanaColor={INK} />
        </span>
        <span style={{ fontSize: 30, fontWeight: 900, color: OD }}>{stabId}</span>
      </div>
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "２[動作|どうさ]と３[動作|どうさ]", id: "dua gerakan & tiga gerakan" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 26 }}>
        {row(a, "２[動作|どうさ]", "[杖|つえ]と[患側|かんそく] → [健側|けんそく]", "[安定性|あんていせい]：[低|ひく]い", "kurang stabil", false)}
        {row(b, "３[動作|どうさ]", "[杖|つえ] → [患側|かんそく] → [健側|けんそく]", "[安定性|あんていせい]：[高|たか]い", "lebih stabil", true)}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5: worker slightly behind on the 患側. */
const Assist: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const fig = useSpringAt(cue() - 2, 14);
  const a = useSpringAt(cue("sisi") - 4, 14);
  const b = useSpringAt(cue("Bila") - 4, 14);
  const ph = Math.sin(f / 6);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[介護職|かいごしょく]の[位置|いち]", id: "posisi petugas" }} />
      <div style={{ position: "absolute", top: 410, left: L, width: W, height: 330, display: "flex", justifyContent: "center", ...popIn(fig, 0.85) }}>
        <svg viewBox="0 0 600 330" width={600} height={330} style={{ overflow: "visible" }}>
          <path d="M20 316 H580" stroke={GREY} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 16" />
          <path d="M470 120 H560 M540 102 L562 120 L540 138" fill="none" stroke={GREY} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <Person x={340} y={312} s={1.2} para cane stride={0.5 + 0.3 * ph} />
          <Person x={210} y={316} s={1.12} c={OD} outline reach stride={0.5 - 0.3 * ph} />
        </svg>
        <Tag t={a} jp="[患側|かんそく]の[後方|こうほう]" style={{ left: 0, top: 10 }} />
      </div>
      <div style={{ position: "absolute", top: 780, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={a} jp={"[介護職|かいごしょく]は[患側|かんそく]の\n[後方|こうほう]に[位置|いち]する"} id="petugas di belakang, di sisi lumpuh" size={46} hl />
        <ItemCard t={b} jp={"[必要|ひつよう]に[応|おう]じて\n[上体|じょうたい]や[腰|こし]を[支|ささ]える"} id="bila perlu, topang tubuh atas atau pinggang" size={44} />
      </div>
    </AbsoluteFill>
  );
};

/** Side-view stairs rising to the right with a handrail. Step k top: x 40+130k..170+130k, y 330-58(k+1). */
const STEP_X = (k: number) => 105 + 130 * k;
const STEP_Y = (k: number) => 330 - 58 * (k + 1);
const Stairs: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  let d = "M0 330 H40";
  for (let k = 0; k < 4; k++) d += ` V${STEP_Y(k)} H${170 + 130 * k}`;
  return (
    <svg viewBox="0 0 600 340" width={600} height={340} style={{ overflow: "visible" }}>
      <path d={`${d} V330 Z`} fill="#F3E6DC" stroke={GREY} strokeWidth={6} strokeLinejoin="round" />
      <path d="M40 162 L560 -70" stroke={OD} strokeWidth={9} strokeLinecap="round" />
      {children}
    </svg>
  );
};

/** Scene 6: stairs up. */
const Up: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() - 2, 14);
  const ts = [useSpringAt(cue("tongkat") - 4, 14), useSpringAt(cue("sehat") - 4, 14), useSpringAt(cue("lumpuh") - 4, 14)];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[階段|かいだん]を[上|あ]がる", id: "naik tangga" }} />
      <div style={{ position: "absolute", top: 460, left: L, width: W, height: 340, display: "flex", justifyContent: "center", ...popIn(fig, 0.85) }}>
        <Stairs>
          <Person x={STEP_X(1)} y={STEP_Y(1)} s={0.92} c={OD} outline reach />
          <Person x={STEP_X(2)} y={STEP_Y(2)} s={0.95} para cane />
        </Stairs>
        <Tag t={fig} jp="[介護職|かいごしょく]は１[段下|だんした]（[後方|こうほう]）" style={{ left: 0, top: 352 }} />
        <Tag t={fig} jp="[手|て]すり" style={{ right: 0, top: 40 }} light />
      </div>
      <div style={{ position: "absolute", top: 900, left: L, width: W }}>
        <Steps
          ts={ts}
          items={[
            { jp: "[杖|つえ]", id: "tongkat" },
            { jp: "[健側|けんそく]", id: "kaki sehat" },
            { jp: "[患側|かんそく]", id: "kaki lumpuh" },
          ]}
          size={46}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 7: stairs down — worker one step below, in front, facing the user. */
const Down: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() - 2, 14);
  const ts = [useSpringAt(cue("Urutannya") + 20, 14), useSpringAt(cue("lumpuh") - 4, 14), useSpringAt(cue("sehat") - 4, 14)];
  const rail = useSpringAt(cue("Bila") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[階段|かいだん]を[下|お]りる", id: "turun tangga" }} />
      <div style={{ position: "absolute", top: 460, left: L, width: W, height: 340, display: "flex", justifyContent: "center", ...popIn(fig, 0.85) }}>
        <Stairs>
          <Person x={STEP_X(2)} y={STEP_Y(2)} s={0.95} dir={-1} para cane />
          <Person x={STEP_X(1) - 10} y={STEP_Y(1)} s={0.92} c={OD} outline reach />
        </Stairs>
        <Tag t={fig} jp="[介護職|かいごしょく]は１[段下|だんした]（[前方|ぜんぽう]）" style={{ left: 0, top: 352 }} />
        <Tag t={rail} jp="[手|て]すり" style={{ right: 0, top: 40 }} light />
      </div>
      <div style={{ position: "absolute", top: 900, left: L, width: W, display: "flex", flexDirection: "column", gap: 18 }}>
        <Steps
          ts={ts}
          items={[
            { jp: "[杖|つえ]", id: "tongkat" },
            { jp: "[患側|かんそく]", id: "kaki lumpuh" },
            { jp: "[健側|けんそく]", id: "kaki sehat" },
          ]}
          size={46}
        />
        <ItemCard t={rail} jp="[手|て]すりがあれば[握|にぎ]る" id="pegang pegangan tangga bila ada" size={44} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8: wheelchair check. */
const Check: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() - 2, 14);
  const a = useSpringAt(cue("periksa") - 4, 14);
  const b = useSpringAt(cue("Ban") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[車|くるま]いすの[点検|てんけん]", id: "periksa kursi roda" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, height: 300, display: "flex", justifyContent: "center", ...popIn(fig, 0.85) }}>
        <svg viewBox="0 0 400 260" width={400} height={260} style={{ overflow: "visible" }}>
          <path d="M20 250 H380" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
          <Wheelchair x={160} y={248} s={1.12} brake />
        </svg>
        <Tag t={a} jp="タイヤ" style={{ left: 30, top: 170 }} light />
        <Tag t={a} jp="ブレーキ" style={{ right: 20, top: 60 }} light />
      </div>
      <div style={{ position: "absolute", top: 760, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={a} jp="タイヤの[空気圧|くうきあつ]・ブレーキ" id="periksa angin ban dan rem" size={46} hl />
        <ItemCard t={b} jp={"[空気|くうき]が[少|すく]ない →\nブレーキが[効|き]きにくい"} id="ban kurang angin, rem tidak cukup bekerja" size={44} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 9: always brake when stopping (even empty). */
const Brake: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("juga") - 4, 14);
  const live = useLive(["juga", "Saat"]);
  const roll = Math.max(0, f - cue("juga")) * 1.6;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[止|と]まるときはブレーキ", id: "berhenti: pasang rem" }} />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={a} jp={"[止|と]まるときは[必|かなら]ずブレーキ\n（[人|ひと]が[乗|の]っていなくても）"} id="selalu pasang rem, juga saat kosong" size={42} hl />
        <div style={{ display: "flex", gap: 20, ...rise(b, 0, 30) }}>
          <Card accent={O} style={{ flex: 1, padding: "10px 16px", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <svg viewBox="0 0 300 230" width={300} height={230} style={{ overflow: "visible" }}>
              <path d="M10 224 H290" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
              <Wheelchair x={120} y={222} brake />
            </svg>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.6 }}>ブレーキ</span>
              <Mark ok on={b >= 0.5 && live} size={64} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: OD }}>rem terpasang</div>
          </Card>
          <Card style={{ flex: 1, padding: "10px 16px", display: "flex", flexDirection: "column", alignItems: "center", overflow: "hidden" }}>
            <svg viewBox="0 0 300 230" width={300} height={230} style={{ overflow: "visible" }}>
              <path d="M10 224 L290 200" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
              <g transform={`translate(${-Math.min(roll, 60)} ${Math.min(roll, 60) * 0.086})`}>
                <Wheelchair x={150} y={212} c={GREY} />
              </g>
              <path d="M40 150 H90 M60 136 L40 150 L60 164" fill="none" stroke={GREY} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.6 }}>ブレーキなし</span>
              <Mark ok={false} on={b >= 0.5 && live} size={64} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: OD }}>tanpa rem: menggelinding</div>
          </Card>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 10: transfer — wheelchair on the 健側, brake on. Bed seen from above. */
const Transfer: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() - 2, 14);
  const a = useSpringAt(cue("taruh") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[移乗|いじょう]", id: "pindah dari tempat tidur" }} />
      <div style={{ position: "absolute", top: 430, left: L, width: W, height: 300, display: "flex", justifyContent: "center", ...popIn(fig, 0.85) }}>
        <svg viewBox="0 0 560 300" width={560} height={300} style={{ overflow: "visible" }}>
          <rect x={300} y={10} width={240} height={280} rx={18} fill="#fff" stroke={OD} strokeWidth={6} />
          <rect x={340} y={26} width={160} height={52} rx={22} fill={LIGHT} stroke={OD} strokeWidth={5} />
          <rect x={312} y={96} width={216} height={180} rx={12} fill={O} opacity={0.85} />
          {/* wheelchair from above */}
          <g transform="translate(150 150)">
            <rect x={-70} y={-60} width={140} height={120} rx={14} fill="#fff" stroke={OD} strokeWidth={6} />
            <rect x={-86} y={-56} width={16} height={112} rx={6} fill={O} />
            <rect x={70} y={-56} width={16} height={112} rx={6} fill={O} />
            <rect x={-60} y={-80} width={120} height={20} rx={8} fill={OD} />
            <rect x={-40} y={60} width={80} height={22} rx={6} fill="#fff" stroke={OD} strokeWidth={5} />
          </g>
        </svg>
        <Tag t={a} jp="[健側|けんそく]" style={{ left: 40, top: 0 }} />
      </div>
      <div style={{ position: "absolute", top: 780, left: L, width: W }}>
        <ItemCard t={a} jp={"[車|くるま]いすは[健側|けんそく]に[置|お]き、\nブレーキ"} id="kursi roda di sisi sehat, rem dipasang" size={48} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Curb (段差) seen from the side. */
const Curb: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 600 300" width={600} height={300} style={{ overflow: "visible" }}>
    <path d="M0 290 H360 V230 H600 V300 H0 Z" fill="#F3E6DC" stroke={GREY} strokeWidth={6} strokeLinejoin="round" />
    {children}
  </svg>
);

/** Scene 12: up a curb. */
const CurbUp: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() - 2, 14);
  const ts = [useSpringAt(cue("berhenti") - 4, 14), useSpringAt(cue("injak") - 4, 14), useSpringAt(cue("kecil") - 6, 14), useSpringAt(cue("besar") - 6, 14)];
  const tilt = 14 * Math.min(1, ts[1]);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[段差|だんさ]を[上|あ]がる", id: "naik undakan" }} />
      <div style={{ position: "absolute", top: 410, left: L, width: W, height: 300, display: "flex", justifyContent: "center", ...popIn(fig, 0.85) }}>
        <Curb>
          <Wheelchair x={230} y={288} s={0.95} tilt={tilt} />
          <path d="M150 210 V244 M138 232 L150 246 L162 232" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(1, ts[1] * 2)} />
        </Curb>
        <Tag t={ts[1]} jp="ティッピングレバー" light style={{ left: 0, top: 0 }} />
      </div>
      <div style={{ position: "absolute", top: 740, left: L, width: W, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {[
          { jp: "[止|と]まって[説明|せつめい]", id: "berhenti & jelaskan" },
          { jp: "レバーを[踏|ふ]む", id: "injak tuas" },
          { jp: "キャスター", id: "roda kecil naik dulu" },
          { jp: "[駆動輪|くどうりん]", id: "lalu roda besar" },
        ].map((it, i) => (
          <div key={i} style={{ ...rise(ts[i], 0, 24), display: "flex", alignItems: "center", gap: 12, background: "#fff", border: `5px solid ${O}`, borderRadius: 24, padding: "4px 14px 8px" }}>
            <NumBadge n={i + 1} size={50} bg={i % 2 ? OD : O} />
            <div>
              <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
                <Jp text={it.jp} kanaColor={INK} />
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.1 }}>{it.id}</div>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 13: down a curb backwards; steep slope backwards too. */
const CurbDown: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() - 2, 14);
  const ts = [useSpringAt(cue("mundur") - 4, 14), useSpringAt(cue("turunkan") - 4, 14), useSpringAt(cue("kecil") - 6, 14)];
  const slope = useSpringAt(cue("Lereng") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[段差|だんさ]を[下|お]りる", id: "turun undakan" }} />
      <div style={{ position: "absolute", top: 410, left: L, width: W, height: 300, display: "flex", justifyContent: "center", ...popIn(fig, 0.85) }}>
        <Curb>
          <Wheelchair x={420} y={228} s={0.95} />
          <path d="M330 120 H250 M272 102 L248 120 L272 138" fill="none" stroke={OD} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </Curb>
        <Tag t={ts[0]} jp="[後|うし]ろ[向|む]き" style={{ left: 0, top: 0 }} />
      </div>
      <div style={{ position: "absolute", top: 740, left: L, width: W, display: "flex", flexDirection: "column", gap: 20 }}>
        <Steps
          ts={ts}
          items={[
            { jp: "[後|うし]ろ[向|む]き", id: "mundur" },
            { jp: "[駆動輪|くどうりん]", id: "roda besar" },
            { jp: "キャスター", id: "roda kecil" },
          ]}
          size={42}
        />
        <ItemCard t={slope} jp="[急|きゅう]な[坂|さか]も[後|うし]ろ[向|む]き" id="lereng curam: juga mundur" size={46} hl />
      </div>
    </AbsoluteFill>
  );
};

export const SPEC62: UnitSpec = {
  num: 62,
  part: 1,
  series: "[移動|いどう]の[介護|かいご]①",
  seriesId: "Perawatan Berpindah",
  stars: 3,
  dir: "v62",
  musicSec: 200,
  terms: ["idou no kaigo", "katamahi", "kansoku", "kensoku", "tipping lever", "Shimizu-san"],
  spelling: [
    [/^kang-soku/, "kansoku"],
    [/^keng-soku/, "kensoku"],
    [/^tippingu/, "tipping"],
    [/^rebaa/, "lever"],
  ],
  keep: ["idou no kaigo", "tipping lever"],
  cover: {
    jp: "[杖|つえ]で[歩|ある]くとき、\n[先|さき]に[出|だ]す[足|あし]は\n[健側|けんそく]？[患側|かんそく]？",
    id: "Berjalan dengan tongkat: kaki mana yang melangkah lebih dulu?",
    icons: ["question", "walkPair"],
  },
  hookCue: "Berjalan",
  title: { cue: ["lumpuh", "Ini"], jp: "[歩行|ほこう]・[杖|つえ]・[車|くるま]いす", id: "Jalan, Tongkat & Kursi Roda", icons: ["walkPair", "wheelchair", "check"], size: 70, beats: ["satu"] },
  scenes: [
    { id: "three", cue: "Untuk", spec: { kind: "custom", C: Three } },
    { id: "two", cue: "Jalan", spec: { kind: "custom", C: Two }, enter: "slide" },
    { id: "assist", cue: "Petugas", spec: { kind: "custom", C: Assist }, enter: "slide" },
    { id: "up", cue: "Naik", spec: { kind: "custom", C: Up }, enter: "slide" },
    { id: "down", cue: "Turun", spec: { kind: "custom", C: Down }, enter: "slide" },
    { id: "check", cue: "Sekarang", spec: { kind: "custom", C: Check }, enter: "slide" },
    { id: "brake", cue: "Saat", spec: { kind: "custom", C: Brake }, enter: "slide" },
    { id: "transfer", cue: ["kosong", "Saat"], spec: { kind: "custom", C: Transfer }, enter: "slide" },
    { id: "curbup", cue: "Naik", spec: { kind: "custom", C: CurbUp }, enter: "slide" },
    { id: "curbdown", cue: "Turun", spec: { kind: "custom", C: CurbDown }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Jalan", jp: "[杖|つえ]：３[動作|どうさ]は[杖|つえ]→[患側|かんそく]→[健側|けんそく]", id: "tongkat, kaki lumpuh, kaki sehat", size: 40 },
      {
        cue: "Tangga",
        jp: "[階段|かいだん]：[上|あ]がり＝[杖|つえ]・[健側|けんそく]・[患側|かんそく]\n[下|お]り＝[杖|つえ]・[患側|かんそく]・[健側|けんそく]",
        id: "naik: kaki sehat dulu · turun: kaki lumpuh dulu",
        size: 40,
      },
      { cue: "Kursi", jp: "[車|くるま]いす：[点検|てんけん]、[止|と]まるときはブレーキ", id: "periksa rem, berhenti pasang rem", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[清水|しみず]さん",
    lines: ["[清水|しみず]さん：[階段|かいだん]を[下|お]りる[介助|かいじょ]", "[利用者|りようしゃ]は[片麻痺|かたまひ]（[手|て]すりあり）"],
    ask: "どこに[立|た]つ？",
    idLines: ["[清水|しみず]さん mendampingi pengguna lumpuh sebelah menuruni tangga yang ada pegangannya.", "Ia berdiri di mana?"],
    askCue: "Ia",
    A: { jp: "[利用者|りようしゃ]より１[段上|だんうえ]・[後|うし]ろ", id: "satu anak tangga di atas, di belakang", size: 46 },
    B: { jp: "[利用者|りようしゃ]より１[段下|だんした]・[前|まえ]", id: "satu anak tangga di bawah, di depan", size: 46 },
    bEnd: "depannya",
    size: 42,
  },
  ctaCue: "Simpan",
};

export const Video62 = makeUnitVideo(SPEC62);
export const calculateVideo62Metadata = makeMetadata(SPEC62);
