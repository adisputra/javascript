import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 58 · 入浴・清潔保持の介護② · 部分浴・清拭 (★★★, kuis B). Unit 15 engine (registered with Unit 14 videos).
// Flat one-colour object icons (orange / grey). The only figure is a plain front-facing pictogram (scene 8);
// the body in scene 10 is fully covered by a towel except one outlined arm. Steam = grey. No ✓/✕ in this video.
// Furigana labels ≥ 38, Indonesian ≥ 28, content ends ≥ 40 px above the subtitle box.

const L = SAFE.left;
const W = SAFE_WIDTH;
const LIGHT = "#F6B48A";
const S = { stroke: OD, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const STEAM = <path d="M44 30 q8 -10 0 -20 M60 30 q8 -10 0 -20 M76 30 q8 -10 0 -20" fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" />;

type IcoKind = "basin" | "bucket" | "hand" | "foot" | "clipper" | "towel" | "towelHot" | "thermo" | "kettle" | "lock" | "shield" | "bed" | "relax" | "flow" | "pour";
const HAND = "M30 108 V58 Q30 50 37 50 Q44 50 44 58 V30 Q44 22 51 22 Q58 22 58 30 V24 Q58 16 65 16 Q72 16 72 24 V30 Q72 24 79 24 Q86 24 86 32 V74 Q86 100 64 108 Z";
const shapes: Record<IcoKind, React.ReactNode> = {
  basin: (
    <>
      {STEAM}
      <path d="M6 50 H114 L98 98 Q96 106 88 106 H32 Q24 106 22 98 Z" fill={O} {...S} />
      <path d="M14 50 H106" stroke={LIGHT} strokeWidth={8} strokeLinecap="round" />
    </>
  ),
  bucket: (
    <>
      {STEAM}
      <path d="M20 46 H100 L90 110 H30 Z" fill={O} {...S} />
      <path d="M20 46 Q60 6 100 46" fill="none" stroke={OD} strokeWidth={5} />
      <path d="M26 56 H94" stroke={LIGHT} strokeWidth={8} strokeLinecap="round" />
    </>
  ),
  hand: <path d={HAND} fill={O} {...S} />,
  foot: (
    <>
      <path d="M40 14 Q66 10 70 40 Q74 70 86 82 Q100 98 84 108 Q64 116 44 104 Q30 94 32 70 Q34 46 30 30 Q30 16 40 14 Z" fill={O} {...S} />
      <circle cx={84} cy={66} r={6} fill={OD} />
    </>
  ),
  clipper: (
    <>
      <path d="M10 70 L96 40 Q110 36 110 48 Q110 58 96 60 Z" fill="#fff" {...S} />
      <path d="M10 70 L96 80 Q110 82 110 72 Q110 62 96 62 Z" fill={O} {...S} />
      <circle cx={30} cy={70} r={6} fill={OD} />
    </>
  ),
  towel: (
    <>
      <rect x={12} y={40} width={96} height={56} rx={12} fill="#fff" {...S} />
      <path d="M12 58 H108 M12 78 H108" stroke={O} strokeWidth={8} />
      <path d="M30 40 Q60 22 90 40" fill="none" {...S} />
    </>
  ),
  towelHot: (
    <>
      <path d="M40 34 q8 -10 0 -20 M60 34 q8 -10 0 -20 M80 34 q8 -10 0 -20" fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" />
      <rect x={12} y={44} width={96} height={52} rx={12} fill={O} {...S} />
      <path d="M12 62 H108 M12 80 H108" stroke="#fff" strokeWidth={6} />
    </>
  ),
  thermo: (
    <>
      <rect x={48} y={8} width={24} height={78} rx={12} fill="#fff" {...S} />
      <circle cx={60} cy={94} r={18} fill={O} {...S} />
      <rect x={55} y={40} width={10} height={50} rx={5} fill={O} />
      <path d="M76 26 H90 M76 42 H86 M76 58 H90" stroke={OD} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  kettle: (
    <>
      <path d="M100 30 q8 -10 0 -20 M112 36 q8 -10 0 -20" fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" />
      <path d="M22 108 Q14 60 40 48 H80 Q106 60 98 108 Z" fill={O} {...S} />
      <path d="M96 70 L116 46" stroke={OD} strokeWidth={10} strokeLinecap="round" />
      <path d="M36 48 Q60 14 84 48" fill="none" stroke={OD} strokeWidth={7} />
    </>
  ),
  lock: (
    <>
      <path d="M36 54 V38 Q36 14 60 14 Q84 14 84 38 V54" fill="none" stroke={OD} strokeWidth={10} />
      <rect x={22} y={52} width={76} height={58} rx={10} fill={O} {...S} />
      <circle cx={60} cy={78} r={8} fill="#fff" />
      <path d="M60 80 V94" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </>
  ),
  shield: (
    <>
      <path d="M60 8 L104 24 V58 Q104 94 60 112 Q16 94 16 58 V24 Z" fill={O} {...S} />
      <path d="M40 62 L54 76 L82 46" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  bed: (
    <>
      <path d="M8 98 V36 M8 76 H112 V98" fill="none" stroke={OD} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={14} y={58} width={22} height={18} rx={8} fill="#fff" {...S} />
      <path d="M38 76 V58 Q74 46 110 58 V76 Z" fill={LIGHT} {...S} />
    </>
  ),
  relax: (
    <>
      <circle cx={60} cy={60} r={48} fill={O} {...S} />
      <path d="M36 54 Q44 46 52 54 M68 54 Q76 46 84 54" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <path d="M42 74 Q60 88 78 74" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </>
  ),
  flow: (
    <>
      <path d="M12 60 H86 Q104 60 104 78" fill="none" stroke={O} strokeWidth={14} strokeLinecap="round" />
      <path d="M44 40 Q52 30 60 40 Q68 30 76 40" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" />
      <path d="M94 92 l10 14 l10 -14" fill="none" stroke={OD} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  pour: (
    <>
      <path d="M8 36 L56 20 L64 42 L20 60 Z" fill={O} {...S} />
      <path d="M62 34 Q80 44 82 70 M74 40 Q94 54 92 80" fill="none" stroke={LIGHT} strokeWidth={7} strokeLinecap="round" />
      <path d="M50 96 Q70 86 100 96 Q112 104 100 112 H50 Q38 104 50 96 Z" fill={O} {...S} />
    </>
  ),
};
const Ico: React.FC<{ k: IcoKind; size?: number; style?: React.CSSProperties }> = ({ k, size = 110, style }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{ flexShrink: 0, overflow: "visible", ...style }}>
    {shapes[k]}
  </svg>
);

const ItemCard: React.FC<{ t: number; icons?: React.ReactNode; jp: string; id: string; size?: number; idSize?: number; hl?: boolean }> = ({
  t,
  icons,
  jp,
  id,
  size = 44,
  idSize = 30,
  hl,
}) => (
  <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 20, padding: "10px 24px 12px", background: hl ? "#FFF0E6" : undefined }}>
    {icons && <div style={{ display: "flex", gap: 6, alignItems: "center" }}>{icons}</div>}
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={idSize} />
    </div>
  </Card>
);

const StaticHead: React.FC<{ jp: string; id: string; n?: number }> = ({ jp, id, n }) => (
  <div style={{ position: "absolute", top: 196, left: L, width: W, textAlign: "center", fontFamily: FONT }}>
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 22 }}>
      {n && <NumBadge n={n} size={92} bg={n % 2 ? O : OD} />}
      <span style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </span>
    </div>
    <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.2, marginTop: -2 }}>{id}</div>
  </div>
);
const NumHead: React.FC<{ n: number; jp: string; id: string }> = (p) => {
  const cue = useCue();
  const t = useSpringAt(cue() - 6, 12);
  return (
    <div style={{ position: "absolute", inset: 0, ...rise(Math.max(0.3, t), 24) }}>
      <StaticHead {...p} />
    </div>
  );
};

const Chip: React.FC<{ t: number; jp: string; id: string; icon: React.ReactNode }> = ({ t, jp, id, icon }) => (
  <div style={{ ...rise(t, 0, 30), flex: 1, display: "flex", flexDirection: "column", alignItems: "center", background: "#fff", border: `5px solid ${O}`, borderRadius: 28, padding: "10px 8px 12px" }}>
    {icon}
    <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={INK} />
    </div>
    <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.15, textAlign: "center" }}>{id}</div>
  </div>
);

// ---------- scenes ----------
/** Scene 3: ① 部分浴 — hand bath, foot bath, rinse. */
const Bubun: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("Shuyoku") - 4, 14);
  const b = useSpringAt(cue("Sokuyoku") - 4, 14);
  const c = useSpringAt(cue("akhir") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <NumHead n={1} jp="[部分浴|ぶぶんよく]" id="mandi sebagian" />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <ItemCard
          t={a}
          icons={
            <>
              <Ico k="hand" size={80} />
              <Ico k="basin" size={104} />
            </>
          }
          jp={"[手浴|しゅよく]：[洗面器|せんめんき]のお[湯|ゆ]で\n[手|て]を[洗|あら]う"}
          id="tangan di baskom air hangat"
          size={44}
        />
        <ItemCard
          t={b}
          icons={
            <>
              <Ico k="foot" size={80} />
              <Ico k="bucket" size={104} />
            </>
          }
          jp={"[足浴|そくよく]：バケツのお[湯|ゆ]で\n[足|あし]を[洗|あら]う"}
          id="kaki di ember air hangat"
          size={44}
        />
        <ItemCard t={c} icons={<Ico k="pour" size={110} />} jp={"[最後|さいご]にお[湯|ゆ]で[流|なが]す"} id="terakhir dibilas air hangat" size={46} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: foot bath effects; nails soft afterwards. */
const Soku: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() - 2, 14);
  const c = [useSpringAt(cue("menghangatkan") - 4, 14), useSpringAt(cue("melancarkan") - 4, 14), useSpringAt(cue("rileks") - 6, 14)];
  const d = useSpringAt(cue("Setelahnya") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[足浴|そくよく]", id: "rendam kaki" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", justifyContent: "center", gap: 10, ...popIn(fig, 0.8) }}>
        <Ico k="foot" size={120} />
        <Ico k="bucket" size={150} />
      </div>
      <div style={{ position: "absolute", top: 610, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", gap: 16 }}>
          <Chip t={c[0]} jp="[足|あし]が[温|あたた]まる" id="kaki hangat" icon={<Ico k="thermo" size={86} />} />
          <Chip t={c[1]} jp="[血行|けっこう]がよくなる" id="peredaran darah lancar" icon={<Ico k="flow" size={86} />} />
          <Chip t={c[2]} jp="リラックス" id="terasa rileks" icon={<Ico k="relax" size={86} />} />
        </div>
        <ItemCard
          t={d}
          icons={<Ico k="clipper" size={110} />}
          jp={"[手浴|しゅよく]・[足浴|そくよく]の[後|あと]：\n[爪|つめ]が[軟|やわ]らかい → [爪切|つめき]りしやすい"}
          id="kuku lunak, mudah dipotong"
          size={38}
          hl
        />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5: ② 清拭 — when, why. */
const Seishiki1: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("Dipakai") - 4, 14);
  const b = useSpringAt(cue("Kulit") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <NumHead n={2} jp="[清拭|せいしき]" id="menyeka badan" />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", justifyContent: "center", ...popIn(a, 0.8) }}>
        <Ico k="towelHot" size={170} />
      </div>
      <div style={{ position: "absolute", top: 640, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <ItemCard t={a} jp={"[入浴|にゅうよく]・シャワー[浴|よく]が\nできないとき"} id="bila tidak bisa mandi atau shower" size={48} />
        <ItemCard t={b} jp={"[皮膚|ひふ]の[清潔|せいけつ]・\n[血行|けっこう]がよくなる"} id="kulit bersih, peredaran darah lancar" size={48} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: 全身清拭 / 部分清拭. */
const Seishiki2: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("sebagian") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <StaticHead n={2} jp="[清拭|せいしき]" id="menyeka badan" />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 26 }}>
        <ItemCard t={a} icons={<Ico k="bed" size={120} />} jp={"[全身清拭|ぜんしんせいしき]：\nベッドの[上|うえ]で[全身|ぜんしん]を[拭|ふ]く"} id="seluruh tubuh, di tempat tidur" size={46} />
        <ItemCard t={b} icons={<Ico k="hand" size={110} />} jp={"[部分清拭|ぶぶんせいしき]：\n[体|からだ]の[一部分|いちぶぶん]を[拭|ふ]く"} id="sebagian tubuh saja" size={46} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 7: preparation. */
const Prep: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("Hangatkan") - 4, 14);
  const b = useSpringAt(cue("Air") - 4, 14);
  const c = useSpringAt(cue("Sebelum") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[準備|じゅんび]", id: "persiapan" }} />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <ItemCard t={a} icons={<Ico k="thermo" size={100} />} jp="[部屋|へや]を[暖|あたた]かく" id="ruangan dihangatkan" size={50} />
        <ItemCard
          t={b}
          icons={<Ico k="kettle" size={110} />}
          jp={"お[湯|ゆ]は[入浴|にゅうよく]より[熱|あつ]め\n（すぐ[冷|さ]める）"}
          id="air lebih panas dari air mandi (cepat dingin)"
          size={46}
          hl
        />
        <ItemCard t={c} icons={<Ico k="towelHot" size={110} />} jp="タオルの[温度|おんど]を[確認|かくにん]" id="cek suhu handuk dulu" size={46} />
      </div>
    </AbsoluteFill>
  );
};

/** Plain front-facing pictogram (no detail) with numbered spots. */
const Figure: React.FC = () => (
  <svg viewBox="0 0 200 400" width={250} height={500} style={{ overflow: "visible" }}>
    <circle cx={100} cy={46} r={34} fill="#CFC6BF" />
    <path d="M58 96 Q100 84 142 96 L150 230 H50 Z" fill="#CFC6BF" />
    <path d="M54 100 L24 220" stroke="#CFC6BF" strokeWidth={26} strokeLinecap="round" />
    <path d="M146 100 L176 220" stroke="#CFC6BF" strokeWidth={26} strokeLinecap="round" />
    <path d="M78 226 L72 380" stroke="#CFC6BF" strokeWidth={34} strokeLinecap="round" />
    <path d="M122 226 L128 380" stroke="#CFC6BF" strokeWidth={34} strokeLinecap="round" />
  </svg>
);
const ORDER: { cue: string; jp: string; id: string; x: number; y: number; back?: boolean }[] = [
  { cue: "wajah", jp: "[顔|かお]", id: "wajah", x: 125, y: 55 },
  { cue: "lengan", jp: "[腕|うで]", id: "lengan", x: 30, y: 180 },
  { cue: "dada", jp: "[胸|むね]・[腹部|ふくぶ]", id: "dada & perut", x: 125, y: 180 },
  { cue: "punggung", jp: "[背部|はいぶ]", id: "punggung", x: 232, y: 150, back: true },
  { cue: "kaki", jp: "[足|あし]", id: "kaki", x: 90, y: 400 },
  { cue: "area", jp: "[陰部|いんぶ]", id: "area kemaluan", x: 125, y: 280 },
];

/** Scene 8: order of 全身清拭. */
const Order: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() - 2, 14);
  const ts = [
    useSpringAt(cue(ORDER[0].cue) - 4, 14),
    useSpringAt(cue(ORDER[1].cue) - 4, 14),
    useSpringAt(cue(ORDER[2].cue) - 4, 14),
    useSpringAt(cue(ORDER[3].cue) - 4, 14),
    useSpringAt(cue(ORDER[4].cue) - 4, 14),
    useSpringAt(cue(ORDER[5].cue) - 4, 14),
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[全身清拭|ぜんしんせいしき]の[順番|じゅんばん]", id: "urutan menyeka seluruh tubuh", size: 72 }} />
      <div style={{ position: "absolute", top: 430, left: L + 10, width: 330, height: 540, ...popIn(fig, 0.85) }}>
        <Figure />
        {ORDER.map((o, i) => (
          <div key={i} style={{ position: "absolute", left: o.x, top: o.y, ...popIn(ts[i], 0.4), display: "flex", flexDirection: o.back ? "column" : "row", alignItems: "center", gap: 0 }}>
            {o.back && (
              <svg viewBox="0 0 40 20" width={40} height={20}>
                <path d="M36 10 H6 M16 2 L4 10 L16 18" fill="none" stroke={OD} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <NumBadge n={i + 1} size={58} bg={i % 2 ? OD : O} border="#fff" />
            {o.back && (
              <span style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
                <Jp text="[背中|せなか]" kanaColor={INK} />
              </span>
            )}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", top: 440, left: L + 400, width: W - 400, display: "flex", flexDirection: "column", gap: 12 }}>
        {ORDER.map((o, i) => (
          <div key={i} style={{ ...rise(ts[i], 0, 30), display: "flex", alignItems: "center", gap: 14, background: i === 5 ? "#FFF0E6" : "#fff", border: `4px solid ${i === 5 ? O : "#F3DFD0"}`, borderRadius: 24, padding: "2px 14px 6px" }}>
            <NumBadge n={i + 1} size={52} bg={i % 2 ? OD : O} />
            <div>
              <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
                <Jp text={o.jp} kanaColor={INK} />
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.1 }}>{o.id}</div>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Outlined arm (fingers left, shoulder right) or leg (toes left, thigh right) with a fill-in arrow. */
const Limb: React.FC<{ leg?: boolean; t: number }> = ({ leg, t }) => (
  <svg viewBox="0 0 420 150" width={420} height={150} style={{ overflow: "visible" }}>
    {leg ? (
      <path d="M20 118 Q14 92 40 90 L90 86 Q110 70 140 70 H400 V118 Z" fill="#fff" stroke={OD} strokeWidth={6} strokeLinejoin="round" />
    ) : (
      <path d="M18 96 Q8 88 18 82 L60 78 Q90 64 130 70 H400 V112 H130 Q96 120 70 110 L24 108 Q12 104 18 96 Z" fill="#fff" stroke={OD} strokeWidth={6} strokeLinejoin="round" />
    )}
    <path d={`M40 34 H${40 + 330 * t}`} stroke={O} strokeWidth={16} strokeLinecap="round" />
    {t > 0.9 && <path d="M356 14 L388 34 L356 54" fill="none" stroke={O} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

/** Scene 9: hook answer — 末梢から中枢へ. */
const Answer: React.FC = () => {
  const cue = useCue();
  const ans = useSpringAt(cue() - 2, 14);
  const arr = useSpringAt(cue("ujung") - 2, 30);
  const leg = useSpringAt(cue("tengah") - 2, 30);
  const c = useSpringAt(cue("Jadi") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 196, left: L, width: W, display: "flex", justifyContent: "center", ...popIn(ans, 0.8) }}>
        <div style={{ background: O, borderRadius: 30, padding: "4px 30px 12px", textAlign: "center" }}>
          <span style={{ fontSize: 60, fontWeight: 900, color: "#fff", lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text="[答|こた]え：[末梢|まっしょう]から[中枢|ちゅうすう]へ" kanaColor="#fff" />
          </span>
        </div>
      </div>
      <div style={{ position: "absolute", top: 196 + 150, left: L, width: W, textAlign: "center", fontSize: 32, fontWeight: 900, color: OD, ...rise(ans, 10) }}>
        dari ujung ke arah tengah tubuh
      </div>
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", flexDirection: "column", gap: 20 }}>
        <Card accent={O} style={{ ...rise(ans, 0, 40), padding: "8px 24px 10px", display: "flex", alignItems: "center", gap: 20 }}>
          <span style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.6, width: 120, whiteSpace: "nowrap" }}>
            <Jp text="[腕|うで]" kanaColor={INK} />
          </span>
          <Limb t={arr} />
        </Card>
        <Card accent={O} style={{ ...rise(ans, 0, 40), padding: "8px 24px 10px", display: "flex", alignItems: "center", gap: 20 }}>
          <span style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.6, width: 120, whiteSpace: "nowrap" }}>
            <Jp text="[足|あし]" kanaColor={INK} />
          </span>
          <Limb leg t={leg} />
        </Card>
        <Card accent={O} style={{ ...rise(c, 0, 40), padding: "12px 24px 16px", background: "#FFF0E6", textAlign: "center" }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[指先|ゆびさき] → [肩|かた]" kanaColor={INK} />
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: OD, lineHeight: 1.2 }}>dari jari ke bahu</div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** Bed, body fully under a big towel except one outlined arm. */
const BedCover: React.FC = () => (
  <svg viewBox="0 0 520 220" width={520} height={220} style={{ overflow: "visible" }}>
    <path d="M10 200 V60 M10 160 H510 V200" fill="none" stroke={OD} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    <rect x={24} y={110} width={80} height={46} rx={18} fill="#fff" stroke={OD} strokeWidth={6} />
    <path d="M40 112 Q60 80 100 92 Q300 70 500 112 V158 H40 Z" fill={LIGHT} stroke={OD} strokeWidth={6} strokeLinejoin="round" />
    <path d="M150 104 Q300 88 470 112" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    <path d="M230 108 Q236 52 270 40 L320 36 Q334 36 330 46 L290 56 Q262 64 258 108" fill="#fff" stroke={OD} strokeWidth={6} strokeLinejoin="round" />
    <rect x={318} y={24} width={70} height={34} rx={8} fill={O} stroke={OD} strokeWidth={5} transform="rotate(-8 350 40)" />
  </svg>
);

/** Scene 10: cover what is not being wiped. */
const Cover: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("privasi") - 4, 14);
  const c = useSpringAt(cue("tubuh") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "バスタオルで[覆|おお]う", id: "tutup dengan handuk besar" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", justifyContent: "center", ...popIn(a, 0.85) }}>
        <BedCover />
      </div>
      <div style={{ position: "absolute", top: 690, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={a} jp={"[拭|ふ]いていない[所|ところ]は\nバスタオルで[覆|おお]う"} id="bagian yang tidak diseka ditutup handuk besar" size={46} hl />
        <div style={{ display: "flex", gap: 16 }}>
          <Chip t={b} jp="プライバシー" id="privasi terjaga" icon={<Ico k="lock" size={84} />} />
          <Chip t={c} jp="[冷|ひ]えを[防|ふせ]ぐ" id="tubuh tidak dingin" icon={<Ico k="shield" size={84} />} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 11: dry right away. */
const Dry: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Air") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "すぐに[乾|かわ]かす", id: "segera keringkan" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 26 }}>
        <ItemCard t={a} icons={<Ico k="towel" size={120} />} jp={"すぐに[乾|かわ]いたタオルで\n[拭|ふ]く"} id="segera keringkan dengan handuk kering" size={48} hl />
        <ItemCard
          t={b}
          icons={<Ico k="thermo" size={110} />}
          jp={"[水分|すいぶん]が[残|のこ]ると\n[体|からだ]の[熱|ねつ]が[奪|うば]われる"}
          id="air yang tersisa mengambil panas tubuh"
          size={48}
        />
      </div>
    </AbsoluteFill>
  );
};

export const SPEC58: UnitSpec = {
  num: 58,
  part: 2,
  series: "[入浴|にゅうよく]・[清潔保持|せいけつほじ]の[介護|かいご]②",
  seriesId: "Mandi & Kebersihan",
  stars: 3,
  dir: "v58",
  musicSec: 200,
  terms: ["nyuuyoku", "seiketsu hoji", "bubun'yoku", "Bubun'yoku", "shuyoku", "Shuyoku", "sokuyoku", "Sokuyoku", "seishiki", "Seishiki", "zenshin seishiki", "bubun seishiki", "Katou-san"],
  spelling: [
    [/^bubung-yoku/, "bubun'yoku"],
    [/^Bubung-yoku/, "Bubun'yoku"],
    [/^zeng-shing/, "zenshin"],
    [/^bubung(?!-)/, "bubun"],
  ],
  keep: ["seiketsu hoji", "zenshin seishiki", "bubun seishiki"],
  cover: {
    jp: "[清拭|せいしき]で[腕|うで]を[拭|ふ]くとき、\n[肩|かた]から？\n[指先|ゆびさき]から？",
    id: "Menyeka lengan: mulai dari bahu atau dari ujung jari?",
    icons: ["question", "choose"],
  },
  hookCue: "Saat",
  title: { cue: ["jari", "Ini"], jp: "[部分浴|ぶぶんよく]・[清拭|せいしき]", id: "Mandi Sebagian & Seka Badan", icons: ["shield", "dignity", "check"], beats: ["dua"] },
  scenes: [
    { id: "bubun", cue: "Pertama", spec: { kind: "custom", C: Bubun } },
    { id: "soku", cue: ["akhir", "Sokuyoku"], spec: { kind: "custom", C: Soku }, enter: "slide" },
    { id: "seishiki1", cue: "Kedua", spec: { kind: "custom", C: Seishiki1 }, enter: "slide" },
    { id: "seishiki2", cue: "Menyeka", spec: { kind: "custom", C: Seishiki2 }, enter: "fade" },
    { id: "prep", cue: "Persiapan", spec: { kind: "custom", C: Prep }, enter: "slide" },
    { id: "order", cue: "Urutan", spec: { kind: "custom", C: Order }, enter: "slide" },
    { id: "answer", cue: "Lengan", spec: { kind: "custom", C: Answer }, enter: "slide" },
    { id: "towelcover", cue: "Bagian", spec: { kind: "custom", C: Cover }, enter: "slide" },
    { id: "dry", cue: "Setelah", spec: { kind: "custom", C: Dry }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "sokuyoku", jp: "[部分浴|ぶぶんよく]：[足浴|そくよく]で[温|あたた]まり、\n[血行|けっこう]がよくなる", id: "rendam kaki: hangat, darah lancar", size: 40 },
      { cue: "Seishiki", jp: "[清拭|せいしき]：[部屋|へや]を[暖|あたた]かく・[顔|かお]から、\n[陰部|いんぶ]は[最後|さいご]", id: "ruangan hangat, wajah dulu,\narea kemaluan terakhir", size: 40 },
      { cue: "Lengan", jp: "[腕|うで]・[足|あし]：[末梢|まっしょう]から[中枢|ちゅうすう]へ", id: "lengan & kaki: dari ujung ke tengah", size: 40 },
      { cue: "Tutup", jp: "[拭|ふ]いていない[所|ところ]は[覆|おお]う・\nすぐ[乾|かわ]かす", id: "tutup yang tidak diseka, segera keringkan", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[加藤|かとう]さん",
    lines: ["[加藤|かとう]さん：[清拭|せいしき]の[準備中|じゅんびちゅう]", "「[安全|あんぜん]のため、お[湯|ゆ]は", "[入浴|にゅうよく]と[同|おな]じ[温度|おんど]にしよう」"],
    ask: "どうする？",
    idLines: ["[加藤|かとう]さん bersiap menyeka badan pengguna.", "\"Supaya aman, airnya sehangat air mandi saja.\"", "Apa yang tepat?"],
    askCue: "Apa",
    A: { jp: "そのまま。[入浴|にゅうよく]と[同|おな]じ[温度|おんど]", id: "sudah tepat, sama dengan air mandi", size: 44 },
    B: { jp: "[入浴|にゅうよく]より[熱|あつ]めのお[湯|ゆ]を[使|つか]う", id: "pakai air lebih panas dari air mandi", size: 44 },
    bEnd: "mandi",
    size: 42,
  },
  ctaCue: "Simpan",
};

export const Video58 = makeUnitVideo(SPEC58);
export const calculateVideo58Metadata = makeMetadata(SPEC58);
