import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { BRAND, FONT } from "../theme";
import { Icon15 } from "../unit15/Icons15";
import type { UnitSpec } from "../unit15/engine";
import { T_FRAMES, makeMetadata } from "../unit15/engine";
import { CREAM, GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 60 · 排泄の介護① · 排泄のしくみと失禁の種類 (★★★, kuis B). Unit 15 engine (registered with Unit 14 videos).
// Schematic one-colour icons only (bladder = round pouch with a measuring-cup fill, prostate = small ring on the pipe).
// No bodies, no head pictograms. Red only for ✕ and green only for ✓ in the care scene (grey until fully in,
// grey again before the scene leaves); the bladder ✓ in scene 8 is grey. Quiz scene: no ✓/✕, no wheelchair/cane.
// Furigana labels ≥ 38, Indonesian ≥ 28, content ends ≥ 40 px above the subtitle box.

const L = SAFE.left;
const W = SAFE_WIDTH;
const LIGHT = "#F6B48A";
const RED = BRAND.red;
const GREEN = BRAND.green;
const MARK_GREY = "#8A7D74";
const S = { stroke: OD, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ---------- schematic icons ----------
/** Bladder: round pouch, fill rises like a measuring cup. ring = prostate ring pinching the outlet. */
const Bladder: React.FC<{ level: number; size?: number; ring?: boolean; bang?: number; check?: boolean; style?: React.CSSProperties }> = ({
  level,
  size = 150,
  ring,
  bang = 0,
  check,
  style,
}) => {
  const top = 104 - 92 * Math.max(0, Math.min(1, level));
  return (
    <svg viewBox="0 0 120 150" width={size} height={(size * 150) / 120} style={{ flexShrink: 0, overflow: "visible", ...style }}>
      <defs>
        <clipPath id="bl-in">
          <path d="M20 32 Q20 10 60 10 Q100 10 100 32 V78 Q100 104 70 106 H50 Q20 104 20 78 Z" />
        </clipPath>
      </defs>
      <rect x={52} y={100} width={16} height={ring ? 40 : 44} rx={5} fill="#fff" {...S} />
      <path d="M20 32 Q20 10 60 10 Q100 10 100 32 V78 Q100 104 70 106 H50 Q20 104 20 78 Z" fill="#fff" />
      <rect x={0} y={top} width={120} height={120} fill={LIGHT} clipPath="url(#bl-in)" />
      <path d="M20 32 Q20 10 60 10 Q100 10 100 32 V78 Q100 104 70 106 H50 Q20 104 20 78 Z" fill="none" {...S} />
      <path d="M84 36 H96 M88 52 H96 M84 68 H96 M88 84 H96" stroke={GREY} strokeWidth={4} strokeLinecap="round" />
      {ring && <ellipse cx={60} cy={118} rx={22} ry={9} fill="none" stroke={OD} strokeWidth={9} />}
      {bang > 0 && (
        <g transform={`translate(60 56) scale(${bang}) translate(-60 -56)`}>
          <circle cx={60} cy={56} r={24} fill={O} stroke="#fff" strokeWidth={4} />
          <path d="M60 42 V60" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          <circle cx={60} cy={70} r={4.5} fill="#fff" />
        </g>
      )}
      {check && <path d="M40 60 L54 74 L82 44" fill="none" stroke={MARK_GREY} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

const Drop: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 40, style }) => (
  <svg viewBox="0 0 40 52" width={size} height={(size * 52) / 40} style={{ flexShrink: 0, overflow: "visible", ...style }}>
    <path d="M20 4 Q34 24 34 34 A14 14 0 0 1 6 34 Q6 24 20 4 Z" fill={LIGHT} fillOpacity={0.75} stroke={O} strokeWidth={4} />
  </svg>
);

type IcoKind = "toilet" | "pants" | "bang" | "cough" | "weight" | "clock" | "notebook" | "door" | "curtain" | "cane" | "scold" | "quiet" | "laugh";
const shapes: Record<IcoKind, React.ReactNode> = {
  toilet: (
    <>
      <rect x={66} y={10} width={38} height={52} rx={8} fill={O} {...S} />
      <path d="M14 58 H100 Q98 84 70 90 L74 110 H36 L40 90 Q16 84 14 58 Z" fill="#fff" {...S} />
      <rect x={10} y={50} width={92} height={12} rx={6} fill={O} {...S} />
    </>
  ),
  pants: (
    <>
      <path d="M28 40 H92 L98 108 H70 L60 66 L50 108 H22 Z" fill={O} {...S} />
      <rect x={26} y={30} width={68} height={14} rx={4} fill="#fff" {...S} />
      <path d="M60 4 V22 M50 14 L60 24 L70 14" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  bang: (
    <>
      <circle cx={60} cy={60} r={48} fill={O} {...S} />
      <path d="M60 30 V68" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
      <circle cx={60} cy={88} r={8} fill="#fff" />
    </>
  ),
  cough: (
    <>
      <path d="M30 86 Q8 86 10 66 Q12 48 32 50 Q36 26 60 28 Q84 26 88 48 Q110 46 110 68 Q110 88 88 86 Z" fill={O} {...S} />
      <path d="M38 64 H52 M60 58 V72 M70 64 H86" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      <path d="M22 100 l-6 10 M40 102 l-2 12 M58 102 l2 12" stroke={GREY} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  weight: (
    <>
      <path d="M42 36 Q42 16 60 16 Q78 16 78 36" fill="none" stroke={OD} strokeWidth={9} strokeLinecap="round" />
      <path d="M30 36 H90 L102 106 H18 Z" fill={O} {...S} />
      <path d="M44 70 H76" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </>
  ),
  clock: (
    <>
      <circle cx={60} cy={62} r={48} fill="#fff" {...S} />
      <circle cx={60} cy={62} r={6} fill={OD} />
      <path d="M60 22 V30 M100 62 H92 M60 102 V94 M20 62 H28" stroke={GREY} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  notebook: (
    <>
      <rect x={22} y={10} width={78} height={102} rx={10} fill="#fff" {...S} />
      <rect x={22} y={10} width={18} height={102} rx={6} fill={O} />
      <path d="M50 36 H88 M50 56 H88 M50 76 H80" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
      <path d="M14 30 H30 M14 56 H30 M14 82 H30" stroke={OD} strokeWidth={6} strokeLinecap="round" />
    </>
  ),
  door: (
    <>
      <rect x={24} y={8} width={72} height={106} rx={6} fill={O} {...S} />
      <rect x={34} y={20} width={52} height={34} rx={4} fill="#fff" opacity={0.5} />
      <circle cx={80} cy={66} r={6} fill="#fff" />
    </>
  ),
  curtain: (
    <>
      <path d="M8 14 H112" stroke={OD} strokeWidth={8} strokeLinecap="round" />
      <path d="M16 18 Q24 60 16 108 H58 Q50 60 58 18 Z" fill={O} {...S} />
      <path d="M62 18 Q70 60 62 108 H104 Q96 60 104 18 Z" fill={O} {...S} />
    </>
  ),
  cane: (
    <>
      <path d="M44 112 V40 Q44 14 68 14 Q90 14 90 36" fill="none" stroke={OD} strokeWidth={12} strokeLinecap="round" />
      <path d="M34 112 H54" stroke={GREY} strokeWidth={8} strokeLinecap="round" />
    </>
  ),
  scold: (
    <>
      <path d="M12 20 H108 Q114 20 114 26 V76 Q114 82 108 82 H50 L28 104 L32 82 H12 Q6 82 6 76 V26 Q6 20 12 20 Z" fill="#fff" {...S} />
      <path d="M40 34 V58 M60 34 V58 M80 34 V58" stroke={O} strokeWidth={10} strokeLinecap="round" />
      <circle cx={40} cy={70} r={5} fill={O} />
      <circle cx={60} cy={70} r={5} fill={O} />
      <circle cx={80} cy={70} r={5} fill={O} />
    </>
  ),
  quiet: (
    <>
      <path d="M30 36 H90 Q96 36 96 42 V72 Q96 78 90 78 H56 L40 94 L42 78 H30 Q24 78 24 72 V42 Q24 36 30 36 Z" fill="#fff" {...S} />
      <circle cx={46} cy={57} r={5} fill={GREY} />
      <circle cx={60} cy={57} r={5} fill={GREY} />
      <circle cx={74} cy={57} r={5} fill={GREY} />
    </>
  ),
  laugh: (
    <>
      <circle cx={60} cy={60} r={48} fill={O} {...S} />
      <path d="M36 50 Q44 40 52 50 M68 50 Q76 40 84 50" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <path d="M36 66 H84 Q80 92 60 92 Q40 92 36 66 Z" fill="#fff" />
    </>
  ),
};
const Ico: React.FC<{ k: IcoKind; size?: number; style?: React.CSSProperties }> = ({ k, size = 110, style }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{ flexShrink: 0, overflow: "visible", ...style }}>
    {shapes[k]}
  </svg>
);

/** Clock with a fast-spinning hand (scene 6). */
const FastClock: React.FC<{ size?: number }> = ({ size = 110 }) => {
  const f = useCurrentFrame();
  const a = (f * 24) % 360;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} style={{ flexShrink: 0, overflow: "visible" }}>
      {shapes.clock}
      <path d="M60 62 V30" stroke={OD} strokeWidth={7} strokeLinecap="round" transform={`rotate(${a} 60 62)`} />
      <path d="M60 62 H80" stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${a / 12} 60 62)`} />
    </svg>
  );
};

/** Drawn ✓ / ✕: grey until `on`, then green / red. */
const OkNg: React.FC<{ ok: boolean; on: boolean; size?: number }> = ({ ok, on, size = 70 }) => {
  const c = on ? (ok ? GREEN : RED) : MARK_GREY;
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

/** Heading for the four types: number badge + name, Indonesian under it. */
const TypeHead: React.FC<{ n: number; jp: string; id: string; animate?: boolean }> = ({ n, jp, id, animate = true }) => {
  const cue = useCue();
  const t = useSpringAt(cue() - 6, 12);
  return (
    <div style={{ position: "absolute", top: 196, left: L, width: W, textAlign: "center", fontFamily: FONT, ...(animate ? rise(Math.max(0.3, t), 24) : {}) }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 22 }}>
        <NumBadge n={n} size={92} bg={n % 2 ? O : OD} />
        <span style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={INK} />
        </span>
      </div>
      <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.2, marginTop: -2 }}>{id}</div>
    </div>
  );
};

const Chip: React.FC<{ t: number; jp: string; id: string; icon?: React.ReactNode; hl?: boolean }> = ({ t, jp, id, icon, hl }) => (
  <div
    style={{
      ...rise(t, 0, 30),
      display: "flex",
      alignItems: "center",
      gap: 10,
      background: hl ? "#FFF0E6" : "#fff",
      border: `5px solid ${hl ? O : "#F3DFD0"}`,
      borderRadius: 28,
      padding: "4px 16px 8px",
      boxSizing: "border-box",
    }}
  >
    {icon}
    <div>
      <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.15 }}>{id}</div>
    </div>
  </div>
);

const DownArrow: React.FC<{ t: number; w?: number }> = ({ t, w = 60 }) => (
  <svg viewBox="0 0 60 40" width={w} height={(w * 40) / 60} style={{ opacity: Math.min(1, t * 1.6), overflow: "visible" }}>
    <path d="M30 4 V30 M14 18 L30 34 L46 18" fill="none" stroke={OD} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- scenes ----------
const STEPS: { jp: string; id: string }[] = [
  { jp: "[膀胱|ぼうこう]にためる", id: "ditampung di kandung kemih" },
  { jp: "[尿意|にょうい]", id: "rasa ingin buang air kecil" },
  { jp: "トイレへ[移動|いどう]", id: "berjalan ke toilet" },
  { jp: "ズボンを[下|さ]げる", id: "turunkan celana" },
  { jp: "[排尿|はいにょう]", id: "mengeluarkan urin" },
];
const StepIcon: React.FC<{ i: number; size: number; level?: number }> = ({ i, size, level = 0.7 }) =>
  i === 0 ? (
    <Bladder level={level} size={size * 0.8} />
  ) : i === 1 ? (
    <Ico k="bang" size={size * 0.86} />
  ) : i === 2 ? (
    <Ico k="toilet" size={size} />
  ) : i === 3 ? (
    <Ico k="pants" size={size} />
  ) : (
    <div style={{ display: "flex", gap: 2 }}>
      <Drop size={size * 0.34} />
      <Drop size={size * 0.34} style={{ marginTop: size * 0.3 }} />
    </div>
  );

/** Scene 3: how urination works — five steps light up one by one. */
const Flow: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const at = [cue() - 4, cue("nyoui") - 4, cue("berjalan") - 4, cue("menurunkan") - 4, cue("mengeluarkan") - 4];
  const ts = [useSpringAt(at[0], 14), useSpringAt(at[1], 14), useSpringAt(at[2], 14), useSpringAt(at[3], 14), useSpringAt(at[4], 14)];
  const fill = Math.max(0, Math.min(1, (f - at[0]) / Math.max(1, at[1] - at[0])));
  const cur = at.reduce((k, a, i) => (f >= a ? i : k), 0);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[排尿|はいにょう]のしくみ", id: "mekanisme buang air kecil" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", flexDirection: "column", alignItems: "stretch", gap: 0 }}>
        {STEPS.map((s, i) => (
          <React.Fragment key={i}>
            {i > 0 && (
              <div style={{ display: "flex", justifyContent: "center", height: 44 }}>
                <DownArrow t={ts[i]} w={52} />
              </div>
            )}
            <Card
              accent={i === cur ? O : undefined}
              style={{ ...rise(ts[i], 0, 30), display: "flex", alignItems: "center", gap: 22, padding: "6px 26px 8px", background: i === cur ? "#FFF0E6" : undefined }}
            >
              <NumBadge n={i + 1} size={56} bg={i % 2 ? OD : O} />
              <div style={{ width: 120, height: 112, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <StepIcon i={i} size={110} level={0.2 + 0.75 * fill} />
              </div>
              <div style={{ flex: 1 }}>
                <TextPair jp={s.jp} id={s.id} size={46} idSize={30} />
              </div>
            </Card>
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: 尿失禁 — one step breaks → urine outside the toilet; definition; four main types. */
const Shikkin: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() - 2, 14);
  const crack = useSpringAt(cue("terganggu") - 4, 14);
  const drop = useSpringAt(cue("keluar") - 4, 14);
  const def = useSpringAt(cue("Inilah") - 4, 14);
  const four = useSpringAt(cue("empat") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[尿失禁|にょうしっきん]", id: "inkontinensia urin" }} />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: 8, ...popIn(fig, 0.8) }}>
        {STEPS.map((_, i) => (
          <React.Fragment key={i}>
            {i > 0 && (
              <svg viewBox="0 0 40 20" width={40} height={20}>
                <path d="M4 10 H30 M22 2 L32 10 L22 18" fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <div style={{ position: "relative", width: 120, height: 130, display: "flex", alignItems: "center", justifyContent: "center", opacity: i === 2 && crack > 0.5 ? 0.55 : 1 }}>
              <StepIcon i={i} size={100} level={0.85} />
              {i === 2 && (
                <svg viewBox="0 0 120 130" width={120} height={130} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: Math.min(1, crack * 1.6) }}>
                  <path d="M20 10 L50 50 L36 70 L74 98 L62 120" fill="none" stroke={OD} strokeWidth={9} strokeDasharray="14 10" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
          </React.Fragment>
        ))}
      </div>
      <div style={{ position: "absolute", top: 570, left: L + 300, display: "flex", gap: 10, ...rise(drop, -30) }}>
        <Drop size={44} />
        <Drop size={36} style={{ marginTop: 26 }} />
        <Drop size={40} style={{ marginTop: 8 }} />
      </div>
      <div style={{ position: "absolute", top: 690, left: L, width: W, display: "flex", flexDirection: "column", gap: 26 }}>
        <Card accent={O} style={{ ...rise(def, 0, 40), padding: "14px 28px 16px", background: "#FFF0E6" }}>
          <TextPair jp={"[尿失禁|にょうしっきん]＝[自分|じぶん]の[意思|いし]と\n[関係|かんけい]なく[尿|にょう]が[出|で]る"} id="urin keluar tanpa kehendak" size={48} idSize={32} />
        </Card>
        <Card accent={O} style={{ ...rise(four, 0, 40), padding: "14px 28px 18px", textAlign: "center" }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[主|おも]な４つの[種類|しゅるい]" kanaColor={INK} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: OD, lineHeight: 1.2 }}>empat jenis utama</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 22, marginTop: 14 }}>
            {[1, 2, 3, 4].map((n) => (
              <NumBadge key={n} n={n} size={74} bg={n % 2 ? O : OD} />
            ))}
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5: ① 腹圧性 (hook answer). */
const Fukuatsu: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() + 2, 14);
  const main = useSpringAt(cue("Urin") - 4, 14);
  const c = [useSpringAt(cue("batuk") - 4, 14), useSpringAt(cue("bersin") - 4, 14), useSpringAt(cue("tertawa") - 4, 14), useSpringAt(cue("mengangkat") - 4, 14)];
  const ans = useSpringAt(cue("Inilah") - 4, 12);
  const fem = useSpringAt(cue("Sering") - 4, 14);
  const lit = ans > 0.5;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <TypeHead n={1} jp="[腹圧性|ふくあつせい]" id="tekanan perut" />
      <div style={{ position: "absolute", top: 420, left: L, width: W, height: 230, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, ...popIn(fig, 0.8) }}>
        <Ico k="cough" size={110} />
        <Ico k="weight" size={96} />
        <svg viewBox="0 0 60 60" width={70} height={70}>
          <path d="M6 30 H44 M30 14 L48 30 L30 46" fill="none" stroke={OD} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Bladder level={0.55} size={130} />
        <Drop size={36} style={{ alignSelf: "flex-end", marginBottom: 6 }} />
      </div>
      <div style={{ position: "absolute", top: 448, right: 1080 - (L + W), ...popIn(ans, 0.6) }}>
        <span style={{ background: OD, color: "#fff", borderRadius: 999, padding: "2px 24px 8px", fontSize: 40, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text="[答|こた]え！" kanaColor="#fff" />
        </span>
      </div>
      <div style={{ position: "absolute", top: 670, left: L, width: W, display: "flex", flexDirection: "column", gap: 18 }}>
        <ItemCard t={main} jp="お[腹|なか]に[力|ちから]がかかる" id="perut tertekan" size={50} hl />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Chip t={c[0]} jp="[咳|せき]" id="batuk" icon={<Ico k="cough" size={64} />} hl={lit} />
          <Chip t={c[1]} jp="くしゃみ" id="bersin" icon={<Ico k="cough" size={64} />} hl={lit} />
          <Chip t={c[2]} jp="[笑|わら]う" id="tertawa" icon={<Ico k="laugh" size={60} />} />
          <Chip t={c[3]} jp="[重|おも]い[物|もの]を[持|も]つ" id="angkat barang berat" icon={<Ico k="weight" size={58} />} />
        </div>
        <ItemCard t={fem} jp={"[女性|じょせい]に[多|おお]い・\n[骨盤底筋|こつばんていきん]が[弱|よわ]る"} id="sering pada perempuan, otot dasar panggul melemah" size={44} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: ② 切迫性. */
const Seppaku: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const fig = useSpringAt(cue() + 2, 14);
  const a = useSpringAt(cue("sangat") - 4, 14);
  const b = useSpringAt(cue("sempat") - 6, 14);
  const pulse = 0.85 + 0.15 * Math.sin(f / 3);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <TypeHead n={2} jp="[切迫性|せっぱくせい]" id="desakan mendadak" />
      <div style={{ position: "absolute", top: 430, left: L, width: W, height: 250, display: "flex", justifyContent: "center", alignItems: "center", gap: 26, ...popIn(fig, 0.8) }}>
        <Bladder level={0.6} size={150} bang={pulse} />
        <FastClock size={110} />
        <svg viewBox="0 0 200 20" width={200} height={20}>
          <path d="M6 10 H194" stroke={GREY} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />
        </svg>
        <Ico k="toilet" size={80} style={{ opacity: 0.8 }} />
      </div>
      <div style={{ position: "absolute", top: 730, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <ItemCard t={a} icons={<Ico k="bang" size={92} />} jp="[急|きゅう]に[強|つよ]い[尿意|にょうい]" id="tiba-tiba sangat ingin buang air kecil" size={50} />
        <ItemCard t={b} icons={<Ico k="toilet" size={96} />} jp="トイレに[間|ま]に[合|あ]わない" id="tidak sempat sampai ke toilet" size={50} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 7: ③ 溢流性. */
const Itsuryuu: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const fig = useSpringAt(cue() + 2, 14);
  const s = [useSpringAt(cue("Urin") - 4, 14), useSpringAt(cue("tertahan") - 4, 14), useSpringAt(cue("meluap") - 4, 14)];
  const ex = useSpringAt(cue("Contohnya") - 4, 14);
  const dripY = ((f % 30) / 30) * 50;
  const rows = [
    { jp: "[尿|にょう]が[出|で]にくい", id: "urin sulit keluar" },
    { jp: "[膀胱|ぼうこう]にたまる", id: "tertahan di kandung kemih" },
    { jp: "[少|すこ]しずつあふれる", id: "meluap sedikit demi sedikit" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <TypeHead n={3} jp="[溢流性|いつりゅうせい]" id="meluap" />
      <div style={{ position: "absolute", top: 420, left: L, width: 300, height: 560, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...popIn(fig, 0.8) }}>
        <Bladder level={0.97} size={200} ring />
        <div style={{ height: 80, position: "relative", width: 40 }}>
          <Drop size={30} style={{ position: "absolute", left: 5, top: dripY, opacity: 1 - dripY / 60 }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 440, left: L + 310, width: W - 310, display: "flex", flexDirection: "column", alignItems: "stretch" }}>
        {rows.map((r, i) => (
          <React.Fragment key={i}>
            {i > 0 && (
              <div style={{ display: "flex", justifyContent: "center", height: 40 }}>
                <DownArrow t={s[i]} w={48} />
              </div>
            )}
            <Card accent={i === 2 ? O : undefined} style={{ ...rise(s[i], 0, 30), padding: "6px 20px 10px", background: i === 2 ? "#FFF0E6" : undefined }}>
              <TextPair jp={r.jp} id={r.id} size={44} idSize={28} />
            </Card>
          </React.Fragment>
        ))}
      </div>
      <div style={{ position: "absolute", top: 1030, left: L, width: W }}>
        <Card accent={O} style={{ ...rise(ex, 0, 40), padding: "10px 26px 14px", display: "flex", alignItems: "center", gap: 18 }}>
          <svg viewBox="0 0 80 80" width={86} height={86} style={{ flexShrink: 0 }}>
            <rect x={32} y={4} width={16} height={72} rx={5} fill="#fff" stroke={OD} strokeWidth={5} />
            <ellipse cx={40} cy={40} rx={30} ry={12} fill="none" stroke={OD} strokeWidth={10} />
          </svg>
          <TextPair jp="[例|れい]：[前立腺肥大症|ぜんりつせんひだいしょう]" id="contoh: pembesaran prostat (laki-laki)" size={44} idSize={30} />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8: ④ 機能性 (+ 反射性 ribbon). */
const Kinou: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() + 2, 14);
  const a = useSpringAt(cue("Fungsi") - 4, 14);
  const b = useSpringAt(cue("karena") - 4, 14);
  const r = useSpringAt(cue("Selain") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <TypeHead n={4} jp="[機能性|きのうせい]" id="fungsional" />
      <div style={{ position: "absolute", top: 430, left: L, width: W, height: 230, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, ...popIn(fig, 0.8) }}>
        <Bladder level={0.55} size={130} check />
        <svg viewBox="0 0 60 20" width={60} height={20}>
          <path d="M4 10 H56" stroke={GREY} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" />
        </svg>
        <Ico k="cane" size={92} />
        <Icon15 kind="wheelchair" size={96} />
        <Icon15 kind="question" size={88} />
        <svg viewBox="0 0 60 20" width={60} height={20}>
          <path d="M4 10 H56" stroke={GREY} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" />
        </svg>
        <Ico k="toilet" size={86} />
      </div>
      <div style={{ position: "absolute", top: 690, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={a} jp="[膀胱|ぼうこう]の[働|はたら]きは[正常|せいじょう]" id="fungsi kandung kemih normal" size={50} />
        <ItemCard
          t={b}
          jp={"[歩|ある]きにくい・[認知症|にんちしょう]\n→ トイレに[行|い]けない"}
          id={"sulit berjalan, demensia →\ntidak bisa ke toilet tepat waktu"}
          size={48}
          hl
        />
        <div style={{ ...rise(r, 0, 30), alignSelf: "center", background: CREAM, border: `4px dashed ${GREY}`, borderRadius: 26, padding: "4px 24px 10px", textAlign: "center" }}>
          <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text="ほかに：[反射性|はんしゃせい]（[脊髄損傷|せきずいそんしょう]など）" kanaColor={INK} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.2 }}>jenis lain: refleks, mis. cedera sumsum tulang belakang</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 9: care points — record pattern, guide early; dignity (✕ / ✓). */
const Care: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const a = useSpringAt(cue() - 2, 14);
  const dig = useSpringAt(cue("Jaga") - 4, 14);
  const x = useSpringAt(cue("menegur") - 6, 14);
  const ok = useSpringAt(cue("bicara") - 4, 14);
  const door = useSpringAt(cue("tutup") - 4, 14);
  const live = f < cue("Ingat") - T_FRAMES - 1;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[介護|かいご]のポイント", id: "poin perawatan" }} />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard
          t={a}
          icons={
            <>
              <Ico k="notebook" size={88} />
              <svg viewBox="0 0 120 120" width={70} height={70} style={{ flexShrink: 0, overflow: "visible" }}>
                {shapes.clock}
                <path d="M60 62 V34 M60 62 H82" stroke={OD} strokeWidth={8} strokeLinecap="round" />
              </svg>
            </>
          }
          jp={"[排泄|はいせつ]のパターンを[記録|きろく]\n→ [早|はや]めにトイレへ[誘|さそ]う"}
          id={"catat pola buang air →\najak ke toilet sebelum bocor"}
          size={42}
        />
        <Card accent={O} style={{ ...rise(dig, 0, 40), padding: "12px 26px 18px", background: "#FFF0E6" }}>
          <TextPair jp="[自尊心|じそんしん]を[守|まも]る" id="jaga harga diri" size={52} idSize={30} />
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
            <Row3
              t={x}
              icon={
                <div style={{ position: "relative", flexShrink: 0 }}>
                  <Ico k="scold" size={76} />
                  <div style={{ position: "absolute", right: -16, top: -14 }}>
                    <OkNg ok={false} on={x >= 0.5 && live} size={40} />
                  </div>
                </div>
              }
              jp="[叱|しか]らない"
              id="jangan menegur"
              mark={<OkNg ok on={x >= 0.5 && live} />}
            />
            <Row3 t={ok} icon={<Ico k="quiet" size={76} />} jp="[小|ちい]さな[声|こえ]で" id="bicara pelan" mark={<OkNg ok on={ok >= 0.5 && live} />} />
            <Row3
              t={door}
              icon={
                <>
                  <Ico k="door" size={64} />
                  <Ico k="curtain" size={64} />
                </>
              }
              jp="ドアやカーテンを[閉|し]める"
              id="tutup pintu atau tirai"
            />
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};
const Row3: React.FC<{ t: number; icon: React.ReactNode; jp: string; id: string; mark?: React.ReactNode }> = ({ t, icon, jp, id, mark }) => (
  <div style={{ ...rise(t, 0, 30), display: "flex", alignItems: "center", gap: 16, background: "#fff", borderRadius: 24, padding: "4px 18px 8px" }}>
    <div style={{ display: "flex", gap: 4, width: 136, justifyContent: "center" }}>{icon}</div>
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={42} idSize={28} />
    </div>
    {mark && <div style={popIn(t, 0.5)}>{mark}</div>}
  </div>
);

export const SPEC60: UnitSpec = {
  num: 60,
  part: 1,
  series: "[排泄|はいせつ]の[介護|かいご]①",
  seriesId: "Perawatan Buang Air",
  stars: 3,
  dir: "v60",
  musicSec: 200,
  terms: [
    "haisetsu no kaigo",
    "nyou shikkin",
    "boukou",
    "nyoui",
    "fukuatsusei",
    "Fukuatsusei",
    "seppakusei",
    "Seppakusei",
    "itsuryuusei",
    "Itsuryuusei",
    "zenritsusen",
    "hidai",
    "kinousei",
    "Kinousei",
    "hanshasei",
    "ninchishou",
    "Sasaki-san",
  ],
  spelling: [
    [/^nyou-shikking/, "nyou shikkin"],
    [/^zeng-ritsu-seng/, "zenritsusen"],
    [/^hang-shasei/, "hanshasei"],
  ],
  keep: ["haisetsu no kaigo", "nyou shikkin", "zenritsusen hidai"],
  cover: {
    jp: "[咳|せき]やくしゃみで\n[尿|にょう]がもれる…\nどの[種類|しゅるい]？",
    id: "Batuk atau bersin, urin keluar… jenis yang mana?",
    icons: ["alert", "question"],
  },
  hookCue: "Batuk",
  title: {
    cue: ["mana", "Ini"],
    jp: "[排泄|はいせつ]のしくみと\n[失禁|しっきん]の[種類|しゅるい]",
    id: "Mekanisme & Jenis Inkontinensia",
    icons: ["clipboard", "magnifier", "question"],
    size: 62,
    beats: ["mekanisme"],
  },
  scenes: [
    { id: "flow", cue: "Urin", spec: { kind: "custom", C: Flow } },
    { id: "shikkin", cue: "Bila", spec: { kind: "custom", C: Shikkin }, enter: "slide" },
    { id: "fukuatsu", cue: "Pertama", spec: { kind: "custom", C: Fukuatsu }, enter: "slide" },
    { id: "seppaku", cue: "Kedua", spec: { kind: "custom", C: Seppaku }, enter: "slide" },
    { id: "itsuryuu", cue: "Ketiga", spec: { kind: "custom", C: Itsuryuu }, enter: "slide" },
    { id: "kinou", cue: "Keempat", spec: { kind: "custom", C: Kinou }, enter: "slide" },
    { id: "care", cue: "Catat", spec: { kind: "custom", C: Care }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Fukuatsusei", jp: "[腹圧性|ふくあつせい]：お[腹|なか]に[力|ちから]がかかると[出|で]る", id: "perut tertekan", size: 40 },
      { cue: "Seppakusei", jp: "[切迫性|せっぱくせい]：[急|きゅう]な[尿意|にょうい]・[間|ま]に[合|あ]わない", id: "tiba-tiba ingin, tidak sempat", size: 40 },
      { cue: "Itsuryuusei", jp: "[溢流性|いつりゅうせい]：たまって、あふれる", id: "tertahan, lalu meluap", size: 40 },
      { cue: "Kinousei", jp: "[機能性|きのうせい]：[膀胱|ぼうこう]は[正常|せいじょう]、\nトイレまでが[難|むずか]しい", id: "kandung kemih normal, sulit ke toilet", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[佐々木|ささき]さん",
    lines: [
      "[佐々木|ささき]さんの[利用者|りようしゃ]：[認知症|にんちしょう]",
      "トイレを[探|さが]しているうちに",
      "[尿|にょう]がもれた。",
      "「[間|ま]に[合|あ]わなかった…[切迫性|せっぱくせい]？」",
    ],
    ask: "いちばん[合|あ]う[種類|しゅるい]は？",
    idLines: [
      "Pengguna dengan demensia mencari letak toilet, lalu urinnya keluar.",
      "[佐々木|ささき]さん berpikir: tidak sempat, berarti [切迫性|せっぱくせい].",
      "Jenis mana yang paling tepat?",
    ],
    askCue: "Jenis",
    A: { jp: "[切迫性|せっぱくせい]", id: "desakan mendadak", size: 50 },
    B: { jp: "[機能性|きのうせい]", id: "fungsional", size: 50 },
    bEnd: "Kinousei",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video60 = makeUnitVideo(SPEC60);
export const calculateVideo60Metadata = makeMetadata(SPEC60);
