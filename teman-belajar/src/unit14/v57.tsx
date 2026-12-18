import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { BRAND, FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { T_FRAMES, makeMetadata } from "../unit15/engine";
import { GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 57 · 入浴・清潔保持の介護① · 入浴の注意 (★★★, kuis A). Unit 15 engine (registered with Unit 14 videos).
// Flat one-colour object icons (orange / grey); no bodies except the sign-style walking pictograms in scene 7
// (heads with a nose, facing the walking direction; worker on the paralysed side, slightly behind).
// "Cold" = grey (no blue). Warnings = deep-orange ⚠ (not red). Green ✓ only in scenes 5, 8, 9 (grey until fully in,
// grey again before the scene leaves). No ✓/✕ and no 起立性低血圧 in the quiz.
// Furigana labels ≥ 38, Indonesian ≥ 28, content ends ≥ 40 px above the subtitle box.

const L = SAFE.left;
const W = SAFE_WIDTH;
const LIGHT = "#F6B48A";
const COLD = "#9C948E";
const GREEN = BRAND.green;
const MARK_GREY = "#8A7D74";
const S = { stroke: OD, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type IcoKind =
  | "thermo"
  | "cuff"
  | "cuffDown"
  | "face"
  | "toilet"
  | "bowlClock"
  | "plate"
  | "glass"
  | "warn"
  | "slip"
  | "hand"
  | "towel"
  | "curtain"
  | "tub"
  | "rest"
  | "snow"
  | "heart";
const shapes: Record<IcoKind, React.ReactNode> = {
  thermo: (
    <>
      <rect x={48} y={8} width={24} height={78} rx={12} fill="#fff" {...S} />
      <circle cx={60} cy={94} r={18} fill={O} {...S} />
      <rect x={55} y={40} width={10} height={50} rx={5} fill={O} />
      <path d="M76 26 H90 M76 42 H86 M76 58 H90" stroke={OD} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  cuff: (
    <>
      <rect x={10} y={40} width={64} height={44} rx={10} fill={O} {...S} />
      <path d="M74 62 Q92 62 92 80 V92" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" />
      <circle cx={92} cy={100} r={12} fill={OD} />
      <circle cx={88} cy={30} r={22} fill="#fff" {...S} />
      <path d="M88 30 L98 20" stroke={OD} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  cuffDown: (
    <>
      <rect x={6} y={44} width={60} height={40} rx={10} fill={O} {...S} />
      <circle cx={36} cy={22} r={16} fill="#fff" {...S} />
      <path d="M36 22 L46 14" stroke={OD} strokeWidth={5} strokeLinecap="round" />
      <path d="M94 14 V96 M76 76 L94 98 L112 76" fill="none" stroke={OD} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  face: (
    <>
      <circle cx={60} cy={60} r={48} fill={O} {...S} />
      <circle cx={42} cy={52} r={6} fill="#fff" />
      <circle cx={78} cy={52} r={6} fill="#fff" />
      <path d="M40 76 Q60 90 80 76" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    </>
  ),
  toilet: (
    <>
      <rect x={66} y={10} width={38} height={52} rx={8} fill={O} {...S} />
      <path d="M14 58 H100 Q98 84 70 90 L74 110 H36 L40 90 Q16 84 14 58 Z" fill="#fff" {...S} />
      <rect x={10} y={50} width={92} height={12} rx={6} fill={O} {...S} />
    </>
  ),
  bowlClock: (
    <>
      <path d="M6 52 H78 Q76 92 42 96 Q8 92 6 52 Z" fill={O} {...S} />
      <path d="M18 46 Q26 30 42 34 Q56 26 66 44" fill="#fff" {...S} />
      <circle cx={90} cy={34} r={24} fill="#fff" {...S} />
      <path d="M90 22 V34 H100" fill="none" stroke={OD} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  plate: (
    <>
      <ellipse cx={60} cy={70} rx={50} ry={24} fill="#fff" {...S} />
      <ellipse cx={60} cy={66} rx={30} ry={12} fill="none" stroke={GREY} strokeWidth={5} />
      <path d="M18 22 V44 M26 22 V44 M22 44 V58" stroke={GREY} strokeWidth={5} strokeLinecap="round" />
      <path d="M98 20 Q108 36 98 46 V58" fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  glass: (
    <>
      <path d="M28 14 H92 L84 108 H36 Z" fill="#fff" {...S} />
      <path d="M33 50 H87 L84 104 H36 Z" fill={LIGHT} />
      <path d="M28 14 H92 L84 108 H36 Z" fill="none" {...S} />
    </>
  ),
  warn: (
    <>
      <path d="M60 10 L112 104 H8 Z" fill={OD} stroke={OD} strokeWidth={8} strokeLinejoin="round" />
      <path d="M60 42 V72" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
      <circle cx={60} cy={88} r={6.5} fill="#fff" />
    </>
  ),
  slip: (
    <>
      <path d="M6 104 H114" stroke={GREY} strokeWidth={8} strokeLinecap="round" />
      <path d="M20 88 Q34 80 48 88 T76 88 T104 88" fill="none" stroke={LIGHT} strokeWidth={6} strokeLinecap="round" />
      <path d="M44 20 L92 20 Q100 20 100 28 V44 Q100 52 92 52 H58 L40 76 H22 Z" fill={O} {...S} transform="rotate(-14 60 50)" />
    </>
  ),
  hand: (
    <>
      <path d="M30 108 V58 Q30 50 37 50 Q44 50 44 58 V30 Q44 22 51 22 Q58 22 58 30 V24 Q58 16 65 16 Q72 16 72 24 V30 Q72 24 79 24 Q86 24 86 32 V74 Q86 100 64 108 Z" fill={O} {...S} />
      <path d="M100 52 q6 10 0 14 q-6 -4 0 -14 Z M108 74 q6 10 0 14 q-6 -4 0 -14 Z" fill={LIGHT} stroke={O} strokeWidth={3} />
    </>
  ),
  towel: (
    <>
      <rect x={12} y={40} width={96} height={56} rx={12} fill="#fff" {...S} />
      <path d="M12 58 H108 M12 78 H108" stroke={O} strokeWidth={8} />
      <path d="M30 40 Q60 22 90 40" fill="none" {...S} />
    </>
  ),
  curtain: (
    <>
      <path d="M8 14 H112" stroke={OD} strokeWidth={8} strokeLinecap="round" />
      <path d="M16 18 Q24 60 16 108 H58 Q50 60 58 18 Z" fill={O} {...S} />
      <path d="M62 18 Q70 60 62 108 H104 Q96 60 104 18 Z" fill={O} {...S} />
    </>
  ),
  tub: (
    <>
      <path d="M8 56 H112 V70 Q112 100 82 100 H38 Q8 100 8 70 Z" fill={O} {...S} />
      <path d="M22 100 L16 112 M98 100 L104 112" stroke={OD} strokeWidth={7} strokeLinecap="round" />
      <path d="M20 56 V24 Q20 12 32 12 Q44 12 44 24" fill="none" stroke={OD} strokeWidth={7} strokeLinecap="round" />
      <path d="M62 44 q6 -10 0 -18 M80 44 q6 -10 0 -18" fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  rest: (
    <>
      <path d="M8 96 V40 M8 72 H112 V96" fill="none" stroke={OD} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={34} y={52} width={76} height={20} rx={8} fill={O} />
      <rect x={14} y={54} width={22} height={18} rx={8} fill={LIGHT} />
      <path d="M70 18 H90 L70 40 H90" fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  snow: (
    <>
      <path d="M60 10 V110 M17 35 L103 85 M17 85 L103 35" stroke={COLD} strokeWidth={9} strokeLinecap="round" />
      <path d="M48 18 L60 30 L72 18 M48 102 L60 90 L72 102" fill="none" stroke={COLD} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  heart: (
    <>
      <path d="M60 106 C20 78 6 58 10 38 C14 16 44 10 60 32 C76 10 106 16 110 38 C114 58 100 78 60 106 Z" fill={O} {...S} />
      <path d="M16 60 H40 L48 44 L58 78 L68 50 L74 60 H104" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};
const Ico: React.FC<{ k: IcoKind; size?: number; style?: React.CSSProperties }> = ({ k, size = 110, style }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{ flexShrink: 0, overflow: "visible", ...style }}>
    {shapes[k]}
  </svg>
);

/** Green ✓, grey until `on`. */
const Ok: React.FC<{ on: boolean; size?: number }> = ({ on, size = 72 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
    <circle cx={50} cy={50} r={46} fill={on ? GREEN : MARK_GREY} />
    <path d="M28 52 L44 68 L73 34" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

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

const StaticHead: React.FC<{ jp: string; id: string }> = ({ jp, id }) => (
  <div style={{ position: "absolute", top: 196, left: L, width: W, textAlign: "center", fontFamily: FONT }}>
    <div style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={INK} />
    </div>
    <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.2, marginTop: -2 }}>{id}</div>
  </div>
);

const Chip: React.FC<{ t: number; jp: string; id: string; icon: React.ReactNode }> = ({ t, jp, id, icon }) => (
  <div style={{ ...rise(t, 0, 30), flex: 1, display: "flex", flexDirection: "column", alignItems: "center", background: "#fff", border: "5px solid #F3DFD0", borderRadius: 28, padding: "10px 8px 10px" }}>
    {icon}
    <div style={{ fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={INK} />
    </div>
    <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.15, textAlign: "center" }}>{id}</div>
  </div>
);

/** ✓ that is green only while the scene is fully on screen. */
const useLive = (nextCue: string) => {
  const cue = useCue();
  const f = useCurrentFrame();
  return f < cue(nextCue) - T_FRAMES - 1;
};

// ---------- scenes ----------
/** Scene 3: before bathing — check condition, toilet first. */
const Before: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const c = [useSpringAt(cue("suhu") - 4, 14), useSpringAt(cue("tekanan") - 4, 14), useSpringAt(cue("raut") - 4, 14)];
  const b = useSpringAt(cue("Ajak") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[入浴前|にゅうよくまえ]", id: "sebelum mandi" }} />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <Card accent={O} style={{ ...rise(a, 0, 40), padding: "12px 24px 20px", background: "#FFF0E6" }}>
          <TextPair jp="[体調|たいちょう]を[確認|かくにん]" id="cek kondisi" size={52} idSize={32} align="center" />
          <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
            <Chip t={c[0]} jp="[体温|たいおん]" id="suhu tubuh" icon={<Ico k="thermo" size={96} />} />
            <Chip t={c[1]} jp="[血圧|けつあつ]" id="tekanan darah" icon={<Ico k="cuff" size={96} />} />
            <Chip t={c[2]} jp="[表情|ひょうじょう]" id="raut wajah" icon={<Ico k="face" size={96} />} />
          </div>
        </Card>
        <ItemCard t={b} icons={<Ico k="toilet" size={100} />} jp="[排泄|はいせつ]を[済|す]ませる" id="ajak buang air dulu" size={50} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: avoid right after meals / when hungry; drink water first. */
const Meal: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("karena") - 4, 14);
  const c = useSpringAt(cue("Supaya") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <StaticHead jp="[入浴前|にゅうよくまえ]" id="sebelum mandi" />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <Card accent={O} style={{ ...rise(a, 0, 40), padding: "12px 24px 16px", background: "#FFF0E6" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Ico k="warn" size={84} />
            <TextPair jp={"[食事直後|しょくじちょくご]・[空腹時|くうふくじ]は\n[避|さ]ける"} id="hindari tepat setelah makan & saat lapar" size={48} idSize={30} />
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 40, marginTop: 10 }}>
            <Ico k="bowlClock" size={120} />
            <Ico k="plate" size={120} />
          </div>
        </Card>
        <ItemCard t={b} jp="[消化|しょうか]・[吸収|きゅうしゅう]が[低下|ていか]" id="kerja pencernaan menurun" size={48} />
        <ItemCard t={c} icons={<Ico k="glass" size={96} />} jp={"[入浴前|にゅうよくまえ]に\n[水分補給|すいぶんほきゅう]"} id="minum air sebelum mandi" size={48} />
      </div>
    </AbsoluteFill>
  );
};

/** Room box: cold (grey + snow) or warm (orange). */
const Room: React.FC<{ jp: string; id: string; warm: boolean }> = ({ jp, id, warm }) => (
  <div
    style={{
      width: 300,
      height: 230,
      borderRadius: 30,
      background: warm ? "#FFE3CF" : "#ECE8E5",
      border: `6px solid ${warm ? O : COLD}`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {warm ? (
      <svg viewBox="0 0 120 120" width={90} height={90}>
        <circle cx={60} cy={60} r={26} fill={O} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
          <path key={r} d="M60 16 V28" stroke={OD} strokeWidth={7} strokeLinecap="round" transform={`rotate(${r} 60 60)`} />
        ))}
      </svg>
    ) : (
      <Ico k="snow" size={84} />
    )}
    <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={INK} />
    </div>
    <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.1 }}>{id}</div>
  </div>
);

/** Scene 5: heat shock (hook answer). */
const Heat: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const fig = useSpringAt(cue() + 2, 14);
  const diff = useSpringAt(cue("Perubahan") - 4, 14);
  const name = useSpringAt(cue("disebut") - 4, 14);
  const warm = useSpringAt(cue("hangatkan") - 4, 14);
  const live = useLive("Lantainya");
  const beat = 1 + 0.06 * Math.max(0, Math.sin(f / 4)) * (warm > 0.5 ? 0 : 1);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "ヒートショック", id: "bahaya beda suhu" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, ...popIn(fig, 0.8) }}>
        <Room jp="[脱衣室|だついしつ]" id="ruang ganti" warm={warm > 0.5} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", ...popIn(diff, 0.6) }}>
          <div style={{ fontSize: 38, fontWeight: 900, color: OD, lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text="[温度差|おんどさ]" kanaColor={INK} />
          </div>
          <svg viewBox="0 0 160 40" width={150} height={38}>
            <path d="M8 20 H140 M120 4 L148 20 L120 36" fill="none" stroke={OD} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <Room jp="[浴室|よくしつ]" id="kamar mandi" warm />
      </div>
      <div style={{ position: "absolute", top: 690, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard
          t={diff}
          icons={<Ico k="heart" size={100} style={{ scale: String(beat) }} />}
          jp={"[急|きゅう]な[温度差|おんどさ]が\nからだに[悪影響|あくえいきょう]"}
          id={"perubahan suhu tiba-tiba\nmembahayakan tubuh"}
          size={46}
        />
        <div style={{ display: "flex", justifyContent: "center", ...popIn(name, 0.6) }}>
          <span style={{ background: OD, color: "#fff", borderRadius: 999, padding: "4px 30px 10px", fontSize: 40, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="ヒートショック ＝ [冒頭|ぼうとう]の[答|こた]え" kanaColor="#fff" />
          </span>
        </div>
        <ItemCard
          t={warm}
          jp={"[脱衣室|だついしつ]と[浴室|よくしつ]を\n[暖|あたた]める"}
          id="hangatkan ruang ganti & kamar mandi"
          size={48}
          hl
          right={<div style={popIn(warm, 0.5)}><Ok on={warm >= 0.5 && live} /></div>}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: slippery floor. */
const Floor: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("waspadai") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[浴室|よくしつ]の[床|ゆか]", id: "lantai kamar mandi" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", justifyContent: "center", gap: 30, ...popIn(a, 0.8) }}>
        <Ico k="warn" size={170} />
        <Ico k="slip" size={200} />
      </div>
      <div style={{ position: "absolute", top: 720, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={a} jp="[床|ゆか]が[滑|すべ]りやすい" id="lantai licin" size={54} />
        <ItemCard t={b} jp="[転倒|てんとう]に[注意|ちゅうい]" id="waspada jatuh" size={54} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Sign-style walking pictogram facing right. `para` = near-side (left) limbs grey (paralysed side). */
const Walker: React.FC<{ x: number; y: number; s: number; c: string; para?: boolean; phase: number; outline?: boolean; reach?: boolean }> = ({ x, y, s, c, para, phase, outline, reach }) => {
  const sw = Math.sin(phase) * 14;
  const near = para ? COLD : c;
  const st = outline ? { stroke: "#FFF8F2", strokeWidth: 6 } : {};
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* far limbs */}
      <path d={`M0 120 L${-10 - sw} 200`} stroke={c} strokeWidth={22} strokeLinecap="round" />
      <path d={`M0 60 L${12 + sw * 0.6} 112`} stroke={c} strokeWidth={18} strokeLinecap="round" />
      {/* torso */}
      <rect x={-22} y={44} width={44} height={88} rx={20} fill={c} {...st} />
      {/* near limbs */}
      <path d={`M0 120 L${10 + sw} 200`} stroke={near} strokeWidth={22} strokeLinecap="round" />
      {reach ? (
        <path d="M0 62 L36 86 L70 84" fill="none" stroke={near} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d={`M0 62 L${-8 - sw * 0.5} 114`} stroke={near} strokeWidth={18} strokeLinecap="round" />
      )}
      {/* head with nose (facing right) */}
      <circle cx={2} cy={14} r={24} fill={c} {...st} />
      <path d="M24 6 L36 18 L23 24 Z" fill={c} />
    </g>
  );
};

/** Scene 7: walk alongside; worker on the paralysed side, slightly behind. */
const Walk: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const fig = useSpringAt(cue() + 2, 14);
  const a = useSpringAt(cue("dampingi") - 4, 14);
  const b = useSpringAt(cue("Bila") - 4, 14);
  const tag = useSpringAt(cue("petugas") - 4, 14);
  const ph = f / 5;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[移動|いどう]は[付|つ]き[添|そ]う", id: "dampingi saat berjalan" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, height: 380, display: "flex", justifyContent: "center", ...popIn(fig, 0.85) }}>
        <svg viewBox="0 0 600 380" width={600} height={380} style={{ overflow: "visible" }}>
          <path d="M20 366 H580" stroke={GREY} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 18" />
          <path d="M470 150 H560 M540 132 L562 150 L540 168" fill="none" stroke={GREY} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <Walker x={340} y={64} s={1.36} c={O} para phase={ph} />
          <Walker x={205} y={78} s={1.3} c={OD} phase={ph + Math.PI} outline reach />
        </svg>
        <div style={{ position: "absolute", left: 40, top: 20, ...popIn(tag, 0.6) }}>
          <span style={{ background: OD, color: "#fff", borderRadius: 999, padding: "16px 22px 8px", fontSize: 40, fontWeight: 900, lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text="[介護職|かいごしょく]" kanaColor="#fff" />
          </span>
        </div>
        <div style={{ position: "absolute", right: 20, top: 20, ...popIn(tag, 0.6) }}>
          <span style={{ background: "#fff", color: INK, border: `5px solid ${COLD}`, borderRadius: 999, padding: "16px 22px 8px", fontSize: 40, fontWeight: 900, lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text="[患側|かんそく]" kanaColor={INK} /> <span style={{ color: COLD }}>■</span>
          </span>
        </div>
      </div>
      <div style={{ position: "absolute", top: 830, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={a} jp="[移動|いどう]のときは[付|つ]き[添|そ]う" id="dampingi terus saat berjalan" size={48} />
        <ItemCard t={b} jp={"[麻痺|まひ]がある →\n[介護職|かいごしょく]は[患側|かんそく]に"} id="bila lumpuh: petugas di sisi yang lumpuh" size={48} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8: water temperature — worker's hand first, then the user. */
const Water: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Lalu") - 4, 14);
  const live = useLive("Siram");
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[湯|ゆ]の[温度|おんど]", id: "suhu air" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 26 }}>
        <Card accent={O} style={{ ...rise(a, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "14px 24px 16px", background: "#FFF0E6" }}>
          <NumBadge n={1} size={70} bg={O} />
          <Ico k="hand" size={120} />
          <div style={{ flex: 1 }}>
            <TextPair jp={"[介護職|かいごしょく]の[手|て]で\n[確認|かくにん]"} id="tangan petugas dulu" size={50} idSize={32} />
          </div>
          <div style={popIn(a, 0.5)}>
            <Ok on={a >= 0.5 && live} />
          </div>
        </Card>
        <Card accent={O} style={{ ...rise(b, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "14px 24px 16px" }}>
          <NumBadge n={2} size={70} bg={OD} />
          <Ico k="hand" size={120} />
          <div style={{ flex: 1 }}>
            <TextPair jp={"[利用者|りようしゃ]も\n[確認|かくにん]"} id="lalu pengguna juga mengecek" size={50} idSize={32} />
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** Arm + hand only (no body), arrow from fingertip toward the shoulder. */
const ArmArrow: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 400 140" width={400} height={140} style={{ flexShrink: 0, overflow: "visible" }}>
    <path d="M380 70 H120" stroke={O} strokeWidth={44} strokeLinecap="round" />
    <path d="M120 48 Q80 40 60 52 L20 56 Q10 62 20 68 L58 72 L24 82 Q14 90 26 94 L70 92 Q100 100 120 92 Z" fill={O} stroke={OD} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M40 18 H${40 + 300 * t}`} stroke={OD} strokeWidth={10} strokeLinecap="round" />
    {t > 0.9 && <path d="M330 4 L352 18 L330 32" fill="none" stroke={OD} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);
const HandPair: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 300 130" width={300} height={130} style={{ flexShrink: 0, overflow: "visible" }}>
    <g transform="translate(0 6) scale(0.95)">{shapes.hand}</g>
    <g transform="translate(160 6) scale(0.95)">
      <path d="M30 108 V58 Q30 50 37 50 Q44 50 44 58 V30 Q44 22 51 22 Q58 22 58 30 V24 Q58 16 65 16 Q72 16 72 24 V30 Q72 24 79 24 Q86 24 86 32 V74 Q86 100 64 108 Z" fill="#DDD6D1" stroke={COLD} strokeWidth={6} strokeLinejoin="round" />
    </g>
    <path d={`M60 124 H${60 + 150 * t}`} stroke={OD} strokeWidth={9} strokeLinecap="round" opacity={t > 0.05 ? 1 : 0} />
  </svg>
);

/** Scene 9: shower from fingertips toward the centre; 健側 first when paralysed. */
const Shower: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const arr = useSpringAt(cue("ujung") - 2, 30);
  const b = useSpringAt(cue("Bila") - 4, 14);
  const barr = useSpringAt(cue("sehat") - 4, 24);
  const c = useSpringAt(cue("Sisi") - 4, 14);
  const live = useLive("Tutup");
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "シャワーのかけ[方|かた]", id: "cara menyiram" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", flexDirection: "column", gap: 20 }}>
        <Card accent={O} style={{ ...rise(a, 0, 40), padding: "10px 24px 14px", background: "#FFF0E6" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <TextPair jp={"[指先|ゆびさき]から →\nからだの[中心|ちゅうしん]へ"} id="dari ujung jari ke tengah tubuh" size={48} idSize={30} />
            </div>
            <div style={popIn(arr, 0.5)}>
              <Ok on={arr >= 0.5 && live} />
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 4 }}>
            <ArmArrow t={arr} />
          </div>
        </Card>
        <Card accent={O} style={{ ...rise(b, 0, 40), padding: "10px 24px 12px", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ flex: 1 }}>
            <TextPair jp={"[麻痺|まひ]がある →\n[健側|けんそく]から"} id="bila lumpuh: mulai dari sisi sehat" size={46} idSize={30} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <HandPair t={barr} />
            <div style={{ display: "flex", gap: 60, fontSize: 38, fontWeight: 900, lineHeight: 1.6 }}>
              <span style={{ color: O }}>
                <Jp text="[健側|けんそく]" kanaColor={INK} />
              </span>
              <span style={{ color: MARK_GREY }}>
                <Jp text="[患側|かんそく]" kanaColor={INK} />
              </span>
            </div>
          </div>
        </Card>
        <ItemCard t={c} jp={"[患側|かんそく]は[熱|あつ]さを[感|かん]じにくい\nことがある"} id="sisi lumpuh bisa kurang merasakan panas" size={44} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 10: towel, privacy. */
const Privacy: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "プライバシー", id: "privasi" }} />
      <div style={{ position: "absolute", top: 450, left: L, width: W, display: "flex", justifyContent: "center", gap: 40, ...popIn(a, 0.8) }}>
        <Ico k="towel" size={200} />
        <Ico k="curtain" size={200} />
      </div>
      <div style={{ position: "absolute", top: 720, left: L, width: W }}>
        <ItemCard t={a} jp={"タオルを[掛|か]けて、\nプライバシーを[守|まも]る"} id="tutup bagian pribadi dengan handuk, jaga privasi" size={52} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 11: don't stand up suddenly from the tub. */
const Stand: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Tekanan") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[浴槽|よくそう]から[出|で]るとき", id: "saat keluar dari bak" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, ...popIn(a, 0.8) }}>
        <Ico k="tub" size={190} />
        <svg viewBox="0 0 60 120" width={60} height={120}>
          <path d="M30 110 V14 M10 34 L30 10 L50 34" fill="none" stroke={OD} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Ico k="warn" size={140} />
      </div>
      <div style={{ position: "absolute", top: 720, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={a} jp={"[浴槽|よくそう]から\n[急|きゅう]に[立|た]たない"} id="jangan berdiri tiba-tiba dari bak" size={52} hl />
        <ItemCard t={b} icons={<Ico k="cuffDown" size={110} />} jp="[起立性低血圧|きりつせいていけつあつ]" id="tekanan darah turun mendadak" size={50} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 12: after bathing. */
const After: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Ajak") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[入浴後|にゅうよくご]", id: "setelah mandi" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 26 }}>
        <ItemCard t={a} icons={<Ico k="towel" size={120} />} jp={"[乾|かわ]いたタオルで\n[拭|ふ]く"} id="keringkan dengan handuk kering" size={52} />
        <ItemCard
          t={b}
          icons={
            <>
              <Ico k="glass" size={100} />
              <Ico k="rest" size={110} />
            </>
          }
          jp={"[水分補給|すいぶんほきゅう]・\n[休養|きゅうよう]"}
          id="minum & istirahat"
          size={52}
        />
      </div>
    </AbsoluteFill>
  );
};

export const SPEC57: UnitSpec = {
  num: 57,
  part: 1,
  series: "[入浴|にゅうよく]・[清潔保持|せいけつほじ]の[介護|かいご]①",
  seriesId: "Mandi & Kebersihan",
  stars: 3,
  dir: "v57",
  musicSec: 200,
  terms: ["nyuuyoku no kaigo", "hiito shokku", "kansoku", "kensoku", "kiritsusei teiketsuatsu", "Suzuki-san"],
  spelling: [
    [/^kang-soku/, "kansoku"],
    [/^keng-soku/, "kensoku"],
  ],
  keep: ["nyuuyoku no kaigo", "hiito shokku", "kiritsusei teiketsuatsu"],
  cover: {
    jp: "[脱衣室|だついしつ]は[寒|さむ]い、\n[浴室|よくしつ]は[暖|あたた]かい\nなぜ[危|あぶ]ない？",
    id: "Kamar mandi hangat, ruang ganti dingin. Kenapa berbahaya?",
    icons: ["alert", "question"],
  },
  hookCue: "Kamar",
  title: { cue: ["berbahaya", "Ini"], jp: "[入浴|にゅうよく]の[注意|ちゅうい]", id: "Hal Penting saat Mandi", icons: ["alert", "shield", "check"], beats: ["hal"] },
  scenes: [
    { id: "before", cue: "Sebelum", spec: { kind: "custom", C: Before } },
    { id: "meal", cue: "Hindari", spec: { kind: "custom", C: Meal }, enter: "fade" },
    { id: "heat", cue: "Berikutnya", spec: { kind: "custom", C: Heat }, enter: "slide" },
    { id: "floor", cue: "Lantainya", spec: { kind: "custom", C: Floor }, enter: "slide" },
    { id: "walk", cue: "Saat", spec: { kind: "custom", C: Walk }, enter: "slide" },
    { id: "water", cue: "Sebelum", spec: { kind: "custom", C: Water }, enter: "slide" },
    { id: "shower", cue: "Siram", spec: { kind: "custom", C: Shower }, enter: "slide" },
    { id: "privacy", cue: "Tutup", spec: { kind: "custom", C: Privacy }, enter: "slide" },
    { id: "stand", cue: "Saat", spec: { kind: "custom", C: Stand }, enter: "slide" },
    { id: "after", cue: "Setelah", spec: { kind: "custom", C: After }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      {
        cue: "Sebelum",
        jp: "[入浴前|にゅうよくまえ]：[体調確認|たいちょうかくにん]・\n[食事直後|しょくじちょくご]と[空腹時|くうふくじ]は[避|さ]ける",
        id: "cek kondisi, hindari setelah makan & saat lapar",
        size: 38,
      },
      { cue: "Hangatkan", jp: "[脱衣室|だついしつ]・[浴室|よくしつ]を[暖|あたた]め、\nヒートショック[予防|よぼう]", id: "hangatkan ruangan, cegah beda suhu", size: 38 },
      { cue: "Suhu", jp: "[湯|ゆ]の[温度|おんど]：[介護職|かいごしょく]の[手|て]で[先|さき]に", id: "suhu air: tangan petugas dulu", size: 38 },
      { cue: "Siram", jp: "[指先|ゆびさき]から[中心|ちゅうしん]へ", id: "siram dari ujung ke tengah", size: 38 },
      { cue: "Setelah", jp: "[入浴後|にゅうよくご]：[拭|ふ]く・[水分|すいぶん]・[休養|きゅうよう]", id: "setelah mandi: keringkan, minum, istirahat", size: 38 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[鈴木|すずき]さん",
    lines: ["[鈴木|すずき]さん：[入浴|にゅうよく]を[介助中|かいじょちゅう]", "[利用者|りようしゃ]「もう[出|で]たい」", "[鈴木|すずき]さん「[早|はや]く[立|た]ってもらおう」"],
    ask: "どうする？",
    idLines: [
      "[鈴木|すずき]さん membantu pengguna mandi di bak.",
      "Pengguna: \"Sudah ingin keluar.\"",
      "[鈴木|すずき]さん: \"Supaya cepat, minta ia segera berdiri.\"",
      "Apa yang tepat?",
    ],
    askCue: "Apa",
    A: { jp: "ゆっくり[立|た]ってもらう", id: "minta berdiri pelan-pelan", size: 48 },
    B: { jp: "すぐに[立|た]ってもらう", id: "minta segera berdiri", size: 48 },
    bEnd: "berdiri",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video57 = makeUnitVideo(SPEC57);
export const calculateVideo57Metadata = makeMetadata(SPEC57);
