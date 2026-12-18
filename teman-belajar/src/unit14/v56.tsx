import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, Mark, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { T_FRAMES, makeMetadata } from "../unit15/engine";
import { CREAM, GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 56 · 食事の介護② · 疾患別の食事 (★★★, kuis B). Unit 15 engine (registered with Unit 14 videos).
// Flat orange food/object icons only — no people, no heads, no anatomy (kidney = bean icon, heart = ♥ + ECG).
// Caution = ⚠ in deep orange (not red). Red only for the 納豆 ✕ (grey until fully visible); green only for ✓ (scenes 3, 5, 10).
// Furigana labels ≥ 38, Indonesian ≥ 28, content ends ≥ 40 px above the subtitle box.

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = "#8A7D74";
const BROWN = "#9A6A3A";

const Cross: React.FC<{ red: boolean; size?: number }> = ({ red, size = 60 }) =>
  red ? (
    <Mark ok={false} size={size} />
  ) : (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
      <circle cx={50} cy={50} r={46} fill={DIM} />
      <path d="M33 33 L67 67 M67 33 L33 67" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    </svg>
  );

// ---------- flat icons (viewBox 120×120) ----------
type IcoKind =
  | "warn"
  | "apple"
  | "leaf"
  | "salt"
  | "clockBowl"
  | "doc"
  | "pillBowl"
  | "drop"
  | "shake"
  | "heart"
  | "heartBad"
  | "kidney"
  | "kidneyWeak"
  | "kDots"
  | "meat"
  | "banana"
  | "softBowl"
  | "cupSpoon"
  | "mochi"
  | "nori"
  | "bread"
  | "milk"
  | "fish"
  | "mushroom"
  | "natto"
  | "pill";
const S = { stroke: OD, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const shapes: Record<IcoKind, React.ReactNode> = {
  warn: (
    <>
      <path d="M60 10 L112 104 H8 Z" fill={OD} stroke={OD} strokeWidth={8} strokeLinejoin="round" />
      <rect x={54} y={40} width={12} height={36} rx={6} fill="#fff" />
      <circle cx={60} cy={89} r={7} fill="#fff" />
    </>
  ),
  apple: (
    <>
      <path d="M60 34 C40 22 14 32 16 62 C18 92 40 112 60 100 C80 112 102 92 104 62 C106 32 80 22 60 34 Z" fill={O} {...S} />
      <path d="M60 34 Q58 18 66 8" fill="none" {...S} />
      <path d="M64 20 Q80 8 92 18 Q78 28 64 20 Z" fill={OD} />
    </>
  ),
  leaf: (
    <>
      <path d="M20 100 C10 50 50 12 104 14 C108 70 72 108 20 100 Z" fill={O} {...S} />
      <path d="M22 98 L88 32 M50 70 L48 50 M66 54 L80 56" fill="none" stroke={CREAM} strokeWidth={6} strokeLinecap="round" />
    </>
  ),
  salt: (
    <>
      <path d="M38 40 H82 L88 108 H32 Z" fill={CREAM} {...S} />
      <path d="M40 40 Q40 14 60 12 Q80 14 80 40 Z" fill={O} {...S} />
      <circle cx={52} cy={26} r={3} fill={OD} />
      <circle cx={62} cy={22} r={3} fill={OD} />
      <circle cx={70} cy={28} r={3} fill={OD} />
      <rect x={44} y={68} width={32} height={10} rx={5} fill={OD} />
    </>
  ),
  clockBowl: (
    <>
      <path d="M6 66 H76 Q72 104 41 106 Q10 104 6 66 Z" fill={O} {...S} />
      <path d="M12 66 Q18 46 41 46 Q64 46 70 66 Z" fill="#fff" {...S} />
      <circle cx={88} cy={34} r={26} fill="#fff" {...S} />
      <path d="M88 20 V34 L98 42" fill="none" {...S} />
    </>
  ),
  doc: (
    <>
      <rect x={24} y={12} width={72} height={96} rx={10} fill="#fff" {...S} />
      <path d="M38 36 H82 M38 54 H82 M38 72 H66" fill="none" stroke={O} strokeWidth={8} strokeLinecap="round" />
      <path d="M70 88 L78 96 L96 76" fill="none" stroke={OD} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  pillBowl: (
    <>
      <path d="M40 70 H114 Q110 108 77 110 Q44 108 40 70 Z" fill={O} {...S} />
      <path d="M46 70 Q52 52 77 52 Q102 52 108 70 Z" fill="#fff" {...S} />
      <g transform="rotate(-35 30 40)">
        <rect x={6} y={28} width={50} height={24} rx={12} fill="#fff" {...S} />
        <path d="M31 28 V52 H18 Q6 52 6 40 Q6 28 18 28 Z" fill={OD} />
      </g>
    </>
  ),
  drop: (
    <>
      <path d="M60 10 C60 10 22 56 22 78 A38 38 0 0 0 98 78 C98 56 60 10 60 10 Z" fill={O} {...S} />
      <path d="M44 80 Q46 94 58 98" fill="none" stroke={CREAM} strokeWidth={7} strokeLinecap="round" />
    </>
  ),
  shake: (
    <>
      <path d="M10 60 L24 36 L38 84 L52 26 L66 94 L80 36 L94 74 L110 60" fill="none" stroke={O} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  heart: (
    <>
      <path d="M60 104 C20 76 6 56 10 36 C14 14 44 8 60 30 C76 8 106 14 110 36 C114 56 100 76 60 104 Z" fill={O} {...S} />
      <path d="M18 56 H40 L48 40 L58 74 L66 50 L72 56 H102" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  heartBad: (
    <>
      <path d="M60 104 C20 76 6 56 10 36 C14 14 44 8 60 30 C76 8 106 14 110 36 C114 56 100 76 60 104 Z" fill={O} {...S} />
      <path d="M16 58 L28 58 L34 34 L42 80 L50 44 L56 66 L62 30 L70 84 L78 50 L84 62 L104 58" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  kidney: (
    <>
      <path d="M62 12 C30 10 14 40 16 64 C18 94 40 112 64 106 C84 100 82 82 72 72 C64 64 64 54 74 46 C88 34 88 14 62 12 Z" fill={O} {...S} />
      <path d="M72 58 Q92 60 104 76" fill="none" stroke={OD} strokeWidth={8} strokeLinecap="round" />
    </>
  ),
  kidneyWeak: (
    <>
      <path d="M62 12 C30 10 14 40 16 64 C18 94 40 112 64 106 C84 100 82 82 72 72 C64 64 64 54 74 46 C88 34 88 14 62 12 Z" fill={O} {...S} />
      <path d="M72 58 Q92 60 104 76" fill="none" stroke={OD} strokeWidth={8} strokeLinecap="round" />
      <path d="M40 30 L50 46 L38 58 L52 74 L44 90" fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  kDots: (
    <>
      {[
        [30, 34],
        [62, 26],
        [92, 40],
        [24, 70],
        [56, 62],
        [88, 76],
        [42, 98],
        [74, 100],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={15} fill={i % 2 ? OD : O} />
          <text x={x} y={y + 7} textAnchor="middle" fontSize={20} fontWeight={900} fill="#fff" fontFamily="sans-serif">
            K
          </text>
        </g>
      ))}
    </>
  ),
  meat: (
    <>
      <path d="M20 60 C14 30 50 14 80 22 C108 30 112 66 92 88 C72 108 30 100 20 60 Z" fill={O} {...S} />
      <ellipse cx={64} cy={58} rx={18} ry={14} fill={CREAM} />
    </>
  ),
  banana: (
    <>
      <path d="M18 34 C26 84 64 106 104 86 C100 78 92 76 84 80 C56 90 34 66 30 30 Z" fill={O} {...S} />
      <path d="M18 34 L22 18" fill="none" {...S} />
    </>
  ),
  softBowl: (
    <>
      <path d="M8 60 H112 Q106 110 60 110 Q14 110 8 60 Z" fill={O} {...S} />
      <path d="M16 60 Q22 30 60 28 Q98 30 104 60 Z" fill="#fff" {...S} />
      <path d="M36 46 Q48 38 60 46 Q72 54 84 46" fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  cupSpoon: (
    <>
      <path d="M14 34 H80 L72 108 Q47 114 22 108 Z" fill={CREAM} {...S} />
      <ellipse cx={47} cy={34} rx={33} ry={8} fill={O} {...S} />
      <path d="M66 40 L104 8" stroke={GREY} strokeWidth={8} strokeLinecap="round" />
      <path d="M30 60 Q47 70 64 60 L60 96 Q47 102 34 96 Z" fill={O} opacity={0.55} />
    </>
  ),
  mochi: (
    <>
      <ellipse cx={60} cy={86} rx={50} ry={22} fill="#fff" {...S} />
      <ellipse cx={60} cy={60} rx={42} ry={26} fill="#fff" {...S} />
      <path d="M34 26 Q46 40 40 52 M70 22 Q60 38 70 50" fill="none" stroke={GREY} strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  nori: (
    <>
      <rect x={18} y={14} width={84} height={92} rx={8} fill={INK} stroke={OD} strokeWidth={6} />
      <path d="M30 40 H90 M30 60 H90 M30 80 H90" stroke="#5B5048" strokeWidth={4} />
    </>
  ),
  bread: (
    <>
      <path d="M18 104 V50 C8 46 8 18 34 14 H86 C112 18 112 46 102 50 V104 Z" fill="#F3C78E" {...S} />
      <path d="M28 104 V56 C18 52 20 26 38 24 H82 C100 26 102 52 92 56 V104 Z" fill="#FFF1DC" />
      {[
        [14, 112],
        [30, 116],
        [96, 114],
        [108, 108],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4} fill="#F3C78E" />
      ))}
    </>
  ),
  milk: (
    <>
      <path d="M34 34 L46 14 H74 L86 34 V110 H34 Z" fill="#fff" {...S} />
      <path d="M34 34 H86" fill="none" {...S} />
      <rect x={34} y={58} width={52} height={30} fill={O} />
    </>
  ),
  fish: (
    <>
      <path d="M12 60 C30 30 70 30 90 60 C70 90 30 90 12 60 Z" fill={O} {...S} />
      <path d="M88 60 L112 38 V82 Z" fill={OD} />
      <circle cx={34} cy={54} r={5} fill="#fff" />
    </>
  ),
  mushroom: (
    <>
      <path d="M10 62 C10 24 110 24 110 62 Z" fill={O} {...S} />
      <path d="M46 62 H74 L78 106 Q60 112 42 106 Z" fill={CREAM} {...S} />
      <circle cx={40} cy={44} r={6} fill={CREAM} />
      <circle cx={74} cy={40} r={5} fill={CREAM} />
    </>
  ),
  natto: (
    <>
      <path d="M10 44 H110 L100 108 H20 Z" fill="#fff" {...S} />
      <path d="M10 44 L24 22 H96 L110 44" fill={O} {...S} />
      {[
        [34, 64],
        [52, 60],
        [70, 64],
        [88, 62],
        [42, 82],
        [60, 80],
        [78, 84],
        [52, 96],
        [70, 98],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={9} ry={7} fill={BROWN} />
      ))}
      <path d="M30 70 Q60 50 92 72" fill="none" stroke={GREY} strokeWidth={2} />
    </>
  ),
  pill: (
    <>
      <g transform="rotate(-35 60 60)">
        <rect x={8} y={38} width={104} height={44} rx={22} fill="#fff" {...S} />
        <path d="M60 38 V82 H30 Q8 82 8 60 Q8 38 30 38 Z" fill={O} />
        <rect x={8} y={38} width={104} height={44} rx={22} fill="none" {...S} />
      </g>
    </>
  ),
};
const Ico: React.FC<{ k: IcoKind; size?: number; style?: React.CSSProperties }> = ({ k, size = 110, style }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{ flexShrink: 0, overflow: "visible", ...style }}>
    {shapes[k]}
  </svg>
);

/** Card: icon(s) + JP/ID text (+ optional mark at the right). */
const ItemCard: React.FC<{ t: number; icons: IcoKind[]; jp: string; id: string; size?: number; idSize?: number; mark?: React.ReactNode; hl?: boolean; iconSize?: number }> = ({
  t,
  icons,
  jp,
  id,
  size = 46,
  idSize = 30,
  mark,
  hl,
  iconSize = 132,
}) => (
  <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 20, padding: "12px 24px 14px", background: hl ? "#FFF0E6" : undefined }}>
    <div style={{ display: "flex", gap: 6 }}>
      {icons.map((k) => (
        <Ico key={k} k={k} size={iconSize} />
      ))}
    </div>
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={idSize} />
    </div>
    {mark}
  </Card>
);

/** Heading with a deep-orange ⚠ in front (caution scenes). */
const WarnHead: React.FC<{ jp: string; id: string }> = ({ jp, id }) => {
  const cue = useCue();
  const t = useSpringAt(cue() - 6, 12);
  return (
    <div style={{ position: "absolute", top: 196, left: L, width: W, textAlign: "center", fontFamily: FONT, ...rise(Math.max(0.3, t), 24) }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 18 }}>
        <Ico k="warn" size={92} style={{ marginBottom: 12 }} />
        <span style={{ fontSize: 80, fontWeight: 900, color: OD, lineHeight: 1.42, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={INK} />
        </span>
      </div>
      <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.2, marginTop: -2 }}>{id}</div>
    </div>
  );
};

/** Scene 3: ① 糖尿病. */
const Diabetes: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("Makan") - 4, 14);
  const b = useSpringAt(cue("kalori") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "①[糖尿病|とうにょうびょう]", id: "diabetes" }} />
      <div style={{ position: "absolute", top: 470, left: L, width: W, display: "flex", flexDirection: "column", gap: 28 }}>
        <ItemCard t={a} icons={["clockBowl"]} jp={"[決|き]まった[時間|じかん]に\n[食|た]べる"} id="makan pada jam teratur" size={48} mark={<Mark ok size={64} />} hl />
        <ItemCard t={b} icons={["doc"]} jp={"エネルギーは\n[医師|いし]の[指示|しじ]どおり"} id="kalori sesuai anjuran dokter" size={46} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: ⚠ 低血糖. */
const Hypo: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const sy = [useSpringAt(cue("keringat") - 4, 14), useSpringAt(cue("gemetar") - 4, 14), useSpringAt(cue("berdebar") - 4, 14)];
  const tiles: { k: IcoKind; jp: string; id: string }[] = [
    { k: "drop", jp: "[冷|ひ]や[汗|あせ]", id: "keringat dingin" },
    { k: "shake", jp: "ふるえ", id: "gemetar" },
    { k: "heart", jp: "[動悸|どうき]", id: "jantung berdebar" },
  ];
  const tw = (W - 2 * 18) / 3;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <WarnHead jp="[低血糖|ていけっとう]" id="gula darah terlalu rendah" />
      <div style={{ position: "absolute", top: 480, left: L, width: W }}>
        <ItemCard t={a} icons={["pillBowl"]} jp={"[薬|くすり]＋[食事|しょくじ]が\n[遅|おく]れる・[少|すく]ない"} id="obat + makan terlambat / sedikit" size={46} />
      </div>
      <div style={{ position: "absolute", top: 790, left: L, width: W, display: "flex", justifyContent: "space-between" }}>
        {tiles.map((x, i) => (
          <Card key={i} accent={O} style={{ ...rise(sy[i], 0, 40), width: tw, boxSizing: "border-box", padding: "16px 8px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <Ico k={x.k} size={110} />
            <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
              <Jp text={x.jp} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.2, textAlign: "center" }}>{x.id}</div>
          </Card>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5: ② 高血圧・心臓病 → 減塩 ✓. */
const Salt: React.FC = () => {
  const cue = useCue();
  const icons = useSpringAt(cue() + 2, 14);
  const a = useSpringAt(cue("Kurangi") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "②[高血圧|こうけつあつ]・[心臓病|しんぞうびょう]", id: "darah tinggi & penyakit jantung", size: 72 }} />
      <div style={{ position: "absolute", top: 470, left: L, width: W, display: "flex", justifyContent: "center", gap: 70, ...popIn(icons, 0.7) }}>
        <Ico k="heart" size={210} />
        <Ico k="salt" size={210} />
      </div>
      <div style={{ position: "absolute", top: 760, left: L, width: W, display: "flex", justifyContent: "center" }}>
        <Card accent={O} style={{ ...rise(a, 0, 40), display: "flex", alignItems: "center", gap: 28, padding: "14px 40px 18px", background: "#FFF0E6" }}>
          <TextPair jp="[減塩|げんえん]" id="kurangi garam" size={96} idSize={38} align="center" />
          <Mark ok size={84} />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: ③ 腎臓病. */
const Kidney: React.FC = () => {
  const cue = useCue();
  const k = useSpringAt(cue() + 2, 14);
  const a = useSpringAt(cue("Garam") - 4, 14);
  const b = useSpringAt(cue("petunjuk") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "③[腎臓病|じんぞうびょう]", id: "penyakit ginjal" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: 40 }}>
        <div style={popIn(k, 0.7)}>
          <Ico k="kidney" size={220} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 720, left: L, width: W, display: "flex", flexDirection: "column", gap: 28 }}>
        <Card accent={O} style={{ ...rise(a, 0, 40), padding: "10px 26px 14px" }}>
          <TextPair jp={"[塩分|えんぶん]・たんぱく[質|しつ]・カリウムを\n[制限|せいげん]"} id="garam, protein, dan kalium dibatasi" size={44} idSize={30} />
        </Card>
        <Card accent={O} style={{ ...rise(b, 0, 40), display: "flex", alignItems: "center", gap: 20, padding: "10px 26px 14px" }}>
          <Ico k="doc" size={110} />
          <TextPair jp="[医師|いし]の[指示|しじ]どおり" id="sesuai petunjuk dokter" size={46} idSize={30} />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 7: hook answer — 果物・生野菜はカリウムが多い → chain. */
const Potassium: React.FC = () => {
  const cue = useCue();
  const ans = useSpringAt(cue() - 2, 14);
  const steps = [useSpringAt(cue("Ginjal") - 4, 14), useSpringAt(cue("menumpuk") - 4, 14), useSpringAt(cue("mengganggu") - 4, 14)];
  const rows: { k: IcoKind; jp: string; id: string }[] = [
    { k: "kidneyWeak", jp: "[腎臓|じんぞう]が[弱|よわ]い", id: "ginjal lemah" },
    { k: "kDots", jp: "カリウムがたまる", id: "kalium menumpuk" },
    { k: "heartBad", jp: "[心臓|しんぞう]のリズムが[乱|みだ]れる", id: "irama jantung terganggu" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 196, left: L, width: W, display: "flex", justifyContent: "center", ...popIn(ans, 0.8) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: O, borderRadius: 30, padding: "6px 26px 12px" }}>
          <div style={{ display: "flex", gap: 8 }}>
            {(["apple", "leaf"] as IcoKind[]).map((k) => (
              <div key={k} style={{ background: "#fff", borderRadius: 999, width: 96, height: 96, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Ico k={k} size={72} />
              </div>
            ))}
          </div>
          <div>
            <div style={{ fontSize: 48, fontWeight: 900, color: "#fff", lineHeight: 1.55, whiteSpace: "nowrap" }}>
              <Jp text={"[答|こた]え：[果物|くだもの]・[生野菜|なまやさい]は\nカリウムが[多|おお]い"} kanaColor="#fff" />
            </div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 196 + 236, left: L, width: W, textAlign: "center", fontSize: 32, fontWeight: 900, color: OD, ...rise(ans, 10) }}>
        buah & sayur mentah kaya kalium
      </div>
      <div style={{ position: "absolute", top: 500, left: L, width: W, display: "flex", flexDirection: "column", alignItems: "stretch", gap: 0 }}>
        {rows.map((r, i) => (
          <React.Fragment key={i}>
            {i > 0 && (
              <div style={{ fontSize: 52, fontWeight: 900, color: OD, lineHeight: 1, textAlign: "center", ...rise(steps[i], 10) }}>↓</div>
            )}
            <Card accent={O} style={{ ...rise(steps[i], 0, 30), display: "flex", alignItems: "center", gap: 22, padding: "8px 24px 10px" }}>
              <Ico k={r.k} size={120} />
              <TextPair jp={r.jp} id={r.id} size={44} idSize={30} />
            </Card>
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8: ④ 嚥下障害. */
const Swallow: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("Buat") - 4, 14);
  const b = useSpringAt(cue("Cairan") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "④[嚥下障害|えんげしょうがい]", id: "sulit menelan" }} />
      <div style={{ position: "absolute", top: 470, left: L, width: W, display: "flex", flexDirection: "column", gap: 28 }}>
        <ItemCard t={a} icons={["softBowl"]} jp={"やわらかく、\nまとまりやすく"} id="lunak & mudah menyatu di mulut" size={48} />
        <ItemCard t={b} icons={["cupSpoon"]} jp={"さらさらした[飲|の]み[物|もの]\nには、とろみ"} id="cairan encer → diberi kekentalan" size={46} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 9: ⚠ 注意する食べ物 (mochi → nori/wakame → dry food). */
const Careful: React.FC = () => {
  const cue = useCue();
  const ts = [useSpringAt(cue("mochi") - 4, 14), useSpringAt(cue("nori") - 4, 14), useSpringAt(cue("serta") - 4, 14)];
  const rows: { k: IcoKind; jp: string; id: string }[] = [
    { k: "mochi", jp: "[餅|もち]", id: "lengket" },
    { k: "nori", jp: "のり・わかめ", id: "menempel di mulut" },
    { k: "bread", jp: "パサパサした[物|もの]", id: "kering, mudah buyar" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <WarnHead jp="[注意|ちゅうい]する[食|た]べ[物|もの]" id="hati-hati" />
      <div style={{ position: "absolute", top: 470, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        {rows.map((r, i) => (
          <ItemCard key={i} t={ts[i]} icons={[r.k]} jp={r.jp} id={r.id} size={52} idSize={32} iconSize={120} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 10: ⑤ 骨粗鬆症 → カルシウム・ビタミンD ✓. */
const Bone: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("Perbanyak") - 4, 14);
  const ts = [useSpringAt(cue("susu") - 4, 14), useSpringAt(cue("ikan") - 4, 14), useSpringAt(cue("jamur") - 4, 14)];
  const tiles: { k: IcoKind; jp: string; id: string }[] = [
    { k: "milk", jp: "[牛乳|ぎゅうにゅう]", id: "susu" },
    { k: "fish", jp: "[小魚|こざかな]", id: "ikan kecil" },
    { k: "mushroom", jp: "きのこ", id: "jamur" },
  ];
  const tw = (W - 2 * 18) / 3;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "⑤[骨粗鬆症|こつそしょうしょう]", id: "osteoporosis" }} />
      <div style={{ position: "absolute", top: 480, left: L, width: W, display: "flex", justifyContent: "center" }}>
        <Card accent={O} style={{ ...rise(a, 0, 40), display: "flex", alignItems: "center", gap: 24, padding: "12px 34px 16px", background: "#FFF0E6" }}>
          <TextPair jp="カルシウム・ビタミンD" id="kalsium & vitamin D" size={58} idSize={34} align="center" />
          <Mark ok size={72} />
        </Card>
      </div>
      <div style={{ position: "absolute", top: 720, left: L, width: W, display: "flex", justifyContent: "space-between" }}>
        {tiles.map((x, i) => (
          <Card key={i} accent={O} style={{ ...rise(ts[i], 0, 40), width: tw, boxSizing: "border-box", padding: "16px 8px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <Ico k={x.k} size={130} />
            <div style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
              <Jp text={x.jp} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 30, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{x.id}</div>
          </Card>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 11: ワルファリン ← ビタミンK; 納豆 ✕ (no bones on screen). */
const Warfarin: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const p = useSpringAt(cue() + 2, 14);
  const vk = useSpringAt(cue("Vitamin") - 4, 14);
  const n = useSpringAt(cue("Nattou") - 4, 14);
  const live = frame < cue("Ingat") - T_FRAMES - 1;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "ワルファリン", id: "obat pengencer darah" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
        <div style={{ ...rise(vk, 0, -40), background: OD, color: "#fff", borderRadius: 24, padding: "10px 22px 14px", fontSize: 46, fontWeight: 900, whiteSpace: "nowrap" }}>ビタミンK</div>
        <svg viewBox="0 0 120 40" width={130} height={44} style={{ opacity: Math.min(1, vk * 1.6) }}>
          <path d="M6 20 H100 M84 6 L104 20 L84 34" fill="none" stroke={OD} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ ...popIn(p, 0.7), opacity: 1 - 0.35 * vk }}>
          <Ico k="pill" size={170} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 650, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <Card accent={O} style={{ ...rise(vk, 0, 40), padding: "10px 26px 14px" }}>
          <TextPair jp={"ビタミンK → [薬|くすり]の\n[効|き]き[目|め]が[弱|よわ]くなる"} id="vitamin K melemahkan kerja obat" size={46} idSize={30} />
        </Card>
        <ItemCard
          t={n}
          icons={["natto"]}
          jp={"[納豆|なっとう]は\nビタミンKが[多|おお]い"}
          id="natto kaya vitamin K, dihindari"
          size={46}
          iconSize={120}
          mark={<Cross red={live && n >= 0.63} size={72} />}
        />
      </div>
    </AbsoluteFill>
  );
};

export const SPEC56: UnitSpec = {
  num: 56,
  part: 2,
  series: "[食事|しょくじ]の[介護|かいご]②",
  seriesId: "Perawatan Makan",
  stars: 3,
  dir: "v56",
  musicSec: 200,
  terms: [
    "shokuji no kaigo",
    "tounyoubyou",
    "teikettou",
    "kouketsuatsu",
    "shinzoubyou",
    "gen'en",
    "jinzoubyou",
    "enge shougai",
    "toromi",
    "mochi",
    "nori",
    "wakame",
    "kotsusoshoushou",
    "warufarin",
    "nattou",
    "Watanabe-san",
  ],
  spelling: [
    [/^gen?g?-eng/, "gen'en"],
    [/^eng-ge/, "enge"],
    [/^warufaring/, "warufarin"],
  ],
  keep: ["shokuji no kaigo", "enge shougai", "vitamin K", "vitamin D"],
  cover: {
    jp: "[腎臓病|じんぞうびょう]の[人|ひと]は、\n[果物|くだもの]や[野菜|やさい]を\n[控|ひか]える？",
    id: "Buah & sayur dibatasi untuk penyakit ginjal? Kenapa?",
    icons: ["medical", "question"],
  },
  hookCue: "Buah",
  title: { cue: "Ini", jp: "[疾患別|しっかんべつ]の[食事|しょくじ]", id: "Makanan menurut Penyakit", icons: ["medical", "heart", "check"], size: 76, beats: ["makanan"] },
  scenes: [
    { id: "diabetes", cue: "Pertama", spec: { kind: "custom", C: Diabetes } },
    { id: "hypo", cue: "Bila", spec: { kind: "custom", C: Hypo }, enter: "slide" },
    { id: "salt", cue: "Kedua", spec: { kind: "custom", C: Salt }, enter: "slide" },
    { id: "kidney", cue: "Ketiga", spec: { kind: "custom", C: Kidney }, enter: "slide" },
    { id: "potassium", cue: "Buah", spec: { kind: "custom", C: Potassium }, enter: "slide" },
    { id: "swallow", cue: "Keempat", spec: { kind: "custom", C: Swallow }, enter: "slide" },
    { id: "careful", cue: "Hati-hati", spec: { kind: "custom", C: Careful }, enter: "slide" },
    { id: "bone", cue: "Kelima", spec: { kind: "custom", C: Bone }, enter: "slide" },
    { id: "warfarin", cue: "Terakhir", spec: { kind: "custom", C: Warfarin }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Diabetes", jp: "[糖尿病|とうにょうびょう]：[規則正|きそくただ]しく・[低血糖|ていけっとう]に[注意|ちゅうい]", id: "diabetes: teratur, waspada gula darah rendah", size: 38 },
      { cue: "Darah", jp: "[高血圧|こうけつあつ]・[心臓病|しんぞうびょう]：[減塩|げんえん]", id: "darah tinggi & jantung: kurangi garam", size: 38 },
      { cue: "Ginjal", jp: "[腎臓病|じんぞうびょう]：[塩分|えんぶん]・たんぱく[質|しつ]・カリウム\n（[医師|いし]の[指示|しじ]どおり）", id: "ginjal: garam, protein, kalium (sesuai dokter)", size: 38 },
      { cue: "Sulit", jp: "[嚥下障害|えんげしょうがい]：とろみ・くっつく[物|もの]に[注意|ちゅうい]", id: "sulit menelan: kekentalan,\nhati-hati yang lengket/menempel", size: 38 },
      { cue: "Osteoporosis", jp: "[骨粗鬆症|こつそしょうしょう]：カルシウム・ビタミンD", id: "osteoporosis: kalsium & vitamin D", size: 38 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[渡辺|わたなべ]さん",
    lines: ["[渡辺|わたなべ]さん（[食事|しょくじ]の[準備中|じゅんびちゅう]）", "[利用者|りようしゃ]は[骨粗鬆症|こつそしょうしょう]で、", "ワルファリンを[飲|の]んでいる。"],
    ask: "「[納豆|なっとう]は[骨|ほね]にいい！」どうする？",
    idLines: ["Ia menyiapkan makanan. Pengguna punya osteoporosis dan minum warfarin. Ia berpikir: natto kaya vitamin K, bagus untuk tulang.", "Apa yang tepat?"],
    askCue: "Apa",
    A: { jp: "[骨|ほね]のために[納豆|なっとう]を[出|だ]す", id: "beri natto supaya tulang kuat", size: 44 },
    B: { jp: "[納豆|なっとう]は[出|だ]さず、[看護職|かんごしょく]に[確認|かくにん]", id: "jangan beri natto, tanyakan ke perawat", size: 42 },
    bEnd: "perawat",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video56 = makeUnitVideo(SPEC56);
export const calculateVideo56Metadata = makeMetadata(SPEC56);
