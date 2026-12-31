import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { T_FRAMES, makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { popIn } from "../components/materi/motion";
import { Col, Dim, Fader, L, SubHead, W, op, useLit, withRtMin } from "./kit";

// Video 103 · 漂白剤としみ抜き (★★, kuis B, jawaban di layar).
// Most prominent point: never mix chlorine bleach with acidic cleaner. It is the cover/hook picture
// (two separate plain bottles with a red ban sign between them, never a pouring/mixing pose) and the
// biggest panel of the danger scene, in red (red = danger only). Plain bottles without brands;
// no vinegar or kitchen items before the quiz (vinegar is the quiz trap).

const ANDOU: ClayPersonProps = { role: "staff", sex: "f", hair: "bun", hairColor: "#4A3A30", shirt: "#A9C2B0", smile: 0.4 };
const RED = "#C62828";
const RED_BG = "#FFF6EE"; // warm cream (a pale red fill reads pink under the clay shadow)
// Dimmed red reads pink: red elements are grey-cream while dimmed and switch to full red only when lit (no transparent red).
const OFF = "#BDB0A5";
const LIT = 0.985;
const FADE = 22; // frames before a page/scene end where red turns grey (fade-out starts ±14–20 frames early)
const OD = "#C2410C";

// ---------- own pictures ----------
/** plain bottle without brand, viewBox 100 × 120 */
const Bottle: React.FC<{ c: string; size?: number; cap?: string }> = ({ c, size = 100, cap = "#8C7B70" }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120">
    <rect x={38} y={6} width={24} height={16} rx={4} fill={cap} />
    <path d="M40 22 L60 22 L62 34 Q80 40 80 58 L80 106 Q80 114 72 114 L28 114 Q20 114 20 106 L20 58 Q20 40 38 34 Z" fill={c} />
    <rect x={30} y={62} width={40} height={30} rx={6} fill="#FFFFFF" opacity={0.75} />
    <path d="M27 50 Q30 44 36 42" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.5} />
  </svg>
);

/** red ban sign (circle with slash) */
const Ban: React.FC<{ size?: number; c?: string }> = ({ size = 90, c = RED }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={40} fill="#FFFFFF" stroke={c} strokeWidth={12} />
    <line x1={22} y1={22} x2={78} y2={78} stroke={c} strokeWidth={12} strokeLinecap="round" />
  </svg>
);

/** two separate bottles with a ban sign between them (no mixing pose) */
const NoMix: React.FC<{ size: number; t?: number; ban?: string }> = ({ size, t = 1, ban = RED }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: size * 0.18, width: "100%" }}>
    <div style={popIn(Math.min(1, t * 1.4), 0.5)}>
      <Bottle c="#B9ADA5" size={size * 0.8} />
    </div>
    {/* scale only, no fade: a half-transparent red reads pink */}
    <div style={{ scale: String(Math.min(1, Math.max(0, t * 1.4 - 0.3))) }}>
      <Ban size={size * 0.7} c={ban} />
    </div>
    <div style={popIn(Math.min(1, Math.max(0, t * 1.4 - 0.15)), 0.5)}>
      <Bottle c="#7FA7C9" size={size * 0.8} />
    </div>
  </div>
);
// Cover (size 190) and hook (size 210) fade in/out with the scene transition: the ban sign is grey-cream while its
// scene is fading (no half-transparent red) and red only while the scene is fully visible. Frame 0 (sampul) is red.
const CoverArt: React.FC<{ size: number; t: number }> = ({ size, t }) => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const cover = size < 200;
  // the next scene starts ±0.5 s before its cue word, so the fade begins earlier than the cue: 24-frame margin
  const red = cover ? frame < cue("Pemutih") - 24 : frame > T_FRAMES + 2 && frame < cue("Temanya") - 24;
  return <NoMix size={size * 1.15} t={t} ban={red ? RED : OFF} />;
};

type Pic = "cup" | "lipstick" | "butter" | "drop" | "water" | "window" | "glove" | "measure" | "drinkBan" | "baskets";
const PicSvg: React.FC<{ kind: Pic; size?: number; on?: boolean }> = ({ kind, size = 100, on = true }) => {
  const red = on ? RED : OFF;
  const g: Record<Pic, React.ReactNode> = {
    cup: (
      <g>
        <path d="M18 34 L74 34 L68 84 Q66 90 60 90 L32 90 Q26 90 24 84 Z" fill={O} />
        <path d="M74 44 Q90 44 88 58 Q86 70 70 70" stroke={OD} strokeWidth={7} fill="none" />
      </g>
    ),
    lipstick: (
      <g>
        <rect x={34} y={56} width={32} height={36} rx={5} fill={OD} />
        <rect x={38} y={40} width={24} height={18} rx={3} fill="#D9CBBB" />
        <path d="M40 40 L40 18 L60 8 L60 40 Z" fill={O} />
      </g>
    ),
    butter: (
      <g>
        <path d="M10 70 L90 70 L84 84 L16 84 Z" fill={CLAY_MUTED} />
        <path d="M22 66 L30 40 L80 40 L74 66 Z" fill="#F7D774" />
        <path d="M22 66 L74 66 L74 70 L22 70 Z" fill="#E3BE4F" />
      </g>
    ),
    drop: (
      <g>
        <path d="M50 12 Q74 46 74 62 Q74 86 50 86 Q26 86 26 62 Q26 46 50 12 Z" fill={on ? "#9E2A2B" : OFF} />
        <path d="M40 58 Q40 70 48 74" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.6} />
      </g>
    ),
    water: (
      <g>
        {/* water drop over a folded cloth */}
        <path d="M50 8 Q68 34 68 46 Q68 64 50 64 Q32 64 32 46 Q32 34 50 8 Z" fill="#8FB3CF" />
        <path d="M42 44 Q42 54 49 57" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />
        <path d="M14 74 L86 74 L80 92 L20 92 Z" fill={O} />
        <path d="M22 82 L78 82" stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
      </g>
    ),
    window: (
      <g>
        <rect x={16} y={14} width={68} height={72} rx={6} fill="#FFFFFF" stroke={O} strokeWidth={7} />
        <line x1={50} y1={14} x2={50} y2={86} stroke={O} strokeWidth={6} />
        <path d="M58 38 Q72 30 84 38 M58 54 Q72 46 84 54" stroke={OD} strokeWidth={5} strokeLinecap="round" fill="none" />
      </g>
    ),
    glove: (
      <g>
        <path d="M30 90 L30 50 L24 34 Q22 26 30 26 Q34 26 36 34 L38 42 L38 18 Q38 12 44 12 Q50 12 50 18 L50 40 L52 14 Q52 8 58 8 Q64 8 64 14 L62 40 L66 20 Q67 14 72 15 Q78 16 76 24 L72 52 L72 90 Z" fill={O} />
        <rect x={28} y={80} width={46} height={12} rx={4} fill={OD} />
      </g>
    ),
    measure: (
      <g>
        <path d="M24 30 L76 30 L70 88 L30 88 Z" fill="#FFFFFF" stroke={O} strokeWidth={6} strokeLinejoin="round" />
        <path d="M28 60 L72 60 L70 88 L30 88 Z" fill={O} opacity={0.6} />
        <path d="M60 42 L72 42 M62 54 L72 54 M64 66 L72 66" stroke={OD} strokeWidth={4} />
      </g>
    ),
    drinkBan: (
      <g>
        <path d="M40 14 L60 14 L60 24 Q70 30 70 42 L70 86 Q70 92 64 92 L36 92 Q30 92 30 86 L30 42 Q30 30 40 24 Z" fill="#CFE3EE" stroke="#7FA7C9" strokeWidth={4} />
        <circle cx={50} cy={54} r={40} fill="none" stroke={red} strokeWidth={9} />
        <line x1={22} y1={26} x2={78} y2={82} stroke={red} strokeWidth={9} strokeLinecap="round" />
      </g>
    ),
    baskets: (
      <g>
        <path d="M6 44 L44 44 L40 86 L10 86 Z" fill={O} />
        <path d="M56 44 L94 44 L90 86 L60 86 Z" fill={CLAY_MUTED} />
        <path d="M12 56 L38 56 M13 70 L37 70 M62 56 L88 56 M63 70 L87 70" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />
        <line x1={50} y1={30} x2={50} y2={92} stroke={OD} strokeWidth={4} strokeDasharray="6 6" />
      </g>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {g[kind]}
    </svg>
  );
};

/** card with an own picture (instead of an Icon15), dimmed until its cue */
const PicCard: React.FC<{ at: number; pic: React.ReactNode | ((lit: boolean) => React.ReactNode); jp: string; id: string; size?: number; hl?: boolean; danger?: boolean; pad?: string; box?: number; off?: number }> = ({
  at,
  pic,
  jp,
  id,
  size = 42,
  hl,
  danger,
  pad = "18px 24px 20px",
  box = 110,
  off = 1e9,
}) => {
  const { od } = useTone();
  const o = useLit(at);
  // red only once lit: a dimmed red turns pale = pink
  const frame = useCurrentFrame();
  // grey again before its page/scene fades out (no half-transparent red)
  const lit = o > LIT && frame < off - FADE;
  danger = danger && lit;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 22,
        padding: pad,
        borderRadius: 30,
        background: danger ? RED_BG : hl ? CLAY_EMPH : CLAY_BG,
        boxShadow: RAISED_SM,
        outline: `${danger ? 5 : 3}px solid ${danger ? RED : O}`,
        outlineOffset: danger ? -5 : -3,
        ...op(danger ? 1 : o),
      }}
    >
      <div style={{ width: box, height: box, flexShrink: 0, borderRadius: 26, background: "#FFFDFB", boxShadow: RAISED_SM, display: "flex", alignItems: "center", justifyContent: "center" }}>{typeof pic === "function" ? pic(lit) : pic}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: size, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 29, fontWeight: 900, color: danger ? RED : od, lineHeight: 1.22, whiteSpace: "pre-line" }}>{id}</div>
      </div>
    </div>
  );
};

/** tab row on top (three kinds); the active one lights up */
const Tabs: React.FC<{ items: { pic: React.ReactNode; jp: string }[]; k: number; top: number; h: number }> = ({ items, k, top, h }) => (
  <div style={{ position: "absolute", left: L, top, width: W, display: "flex", gap: 14 }}>
    {items.map((n, i) => (
      <div
        key={i}
        style={{
          flex: 1,
          height: h,
          borderRadius: 28,
          background: k === i ? CLAY_EMPH : "#FFFDFB",
          boxShadow: RAISED_SM,
          outline: k === i ? `6px solid ${O}` : "none",
          outlineOffset: -6,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 12,
          boxSizing: "border-box",
          opacity: k < 0 || k === i ? 1 : 0.55,
        }}
      >
        {n.pic}
        <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={n.jp} kanaColor={INK} />
        </div>
      </div>
    ))}
  </div>
);

const useStage = (cues: number[]) => {
  const frame = useCurrentFrame();
  let k = -1;
  cues.forEach((c, i) => {
    if (frame >= c - 4) k = i;
  });
  return k;
};

// ---------- scene 3: three bleaches ----------
const Hyou: React.FC = () => {
  const cue = useCue();
  const g = [cue("Ensokei"), cue("Sansokei"), cue("Kangenkei")];
  const k = useStage(g);
  const top = 745;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[漂白剤|ひょうはくざい]は3[種類|しゅるい]" id="pemutih: tiga jenis" />
      <Tabs
        top={420}
        h={300}
        k={k}
        items={[
          { pic: <Bottle c="#B9ADA5" size={140} />, jp: "[塩素系|えんそけい]" },
          { pic: <Bottle c={O} size={140} />, jp: "[酸素系|さんそけい]" },
          { pic: <Bottle c="#E9D8B4" size={140} />, jp: "[還元系|かんげんけい]" },
        ]}
      />
      <Fader from={g[0]} to={g[1]}>
        <Col top={top} gap={22}>
          <Dim at={g[0]} icon="box" jp="[塩素系|えんそけい]" id="pemutih klorin: kuat" size={54} hl />
          <Dim at={cue("Kuat")} icon="shirt" jp="[白|しろ]い[綿|めん]など" id="kain putih, seperti katun" size={46} />
          <Dim at={cue(["Ensokei", "Jangan"])} icon="alert" jp="[毛|け]・[絹|きぬ]には[使|つか]わない" id="tidak untuk wol dan sutra" size={46} />
        </Col>
      </Fader>
      <Fader from={g[1]} to={g[2]}>
        <Col top={top} gap={22}>
          <Dim at={g[1]} icon="box" jp="[酸素系|さんそけい]" id="pemutih oksigen" size={54} hl />
          <Dim at={cue("Boleh")} icon="shirt" jp="[色物|いろもの]・[柄物|がらもの]もOK" id="boleh untuk kain berwarna" size={46} />
          <Dim at={cue(["Sansokei", "Yang"])} icon="alert" jp="[毛|け]：[液体|えきたい]は○、[粉|こな]は×" id={"untuk wol: yang cair boleh,\nyang bubuk tidak"} size={46} />
        </Col>
      </Fader>
      <Fader from={g[2]}>
        <Col top={top} gap={22}>
          <Dim at={g[2]} icon="box" jp="[還元系|かんげんけい]" id="pemutih reduksi" size={54} hl style={{ padding: "40px 28px 42px" }} />
          <Dim at={cue(["Kangenkei", "Untuk"])} icon="shirt" jp="[黄|き]ばんだ[白|しろ]い[布|ぬの]" id="kain putih yang menguning" size={46} style={{ padding: "40px 28px 42px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 4a: danger (most prominent) ----------
const Kiken: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const at = cue("Ensokei");
  const o = useLit(at);
  const end = cue("Saat");
  const lit = o > LIT && frame < end - FADE;
  const rc = lit ? RED : OFF;
  const pulse = frame >= at ? 1 + 0.015 * Math.sin(((frame - at) / 30) * Math.PI * 2) : 1;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="まぜるな[危険|きけん]" id="bahaya bila dicampur" />
      <div
        style={{
          position: "absolute",
          left: L,
          top: 410,
          width: W,
          boxSizing: "border-box",
          borderRadius: 36,
          background: RED_BG,
          boxShadow: RAISED_SM,
          outline: `8px solid ${rc}`,
          outlineOffset: -8,
          padding: "26px 24px 32px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${pulse})`,
          ...op(lit ? 1 : o),
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", gap: 30 }}>
          <div style={{ textAlign: "center" }}>
            <Bottle c="#B9ADA5" size={140} />
            <div style={{ fontSize: 36, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
              <Jp text="[塩素系|えんそけい]" kanaColor={INK} />
            </div>
          </div>
          <div style={{ paddingBottom: 90 }}>
            <Ban size={130} c={rc} />
          </div>
          <div style={{ textAlign: "center" }}>
            <Bottle c="#7FA7C9" size={140} />
            <div style={{ fontSize: 36, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
              <Jp text="[酸性|さんせい]" kanaColor={INK} />
            </div>
          </div>
        </div>
        <div style={{ fontSize: 58, fontWeight: 900, color: rc, lineHeight: 1.5, marginTop: 8, whiteSpace: "nowrap" }}>
          <Jp text="[塩素系|えんそけい]＋[酸性|さんせい]→[有毒|ゆうどく]ガス" kanaColor={rc} />
        </div>
        <div style={{ fontSize: 36, fontWeight: 900, color: INK, lineHeight: 1.25, textAlign: "center" }}>klorin + asam: gas beracun</div>
      </div>
      <Col top={1022} gap={14}>
        <PicCard at={cue("Jangan")} off={end} pic={(on) => <Ban size={86} c={on ? RED : OFF} />} jp="ほかの[漂白剤|ひょうはくざい]とも[混|ま]ぜない" id="jangan dicampur pemutih jenis lain" size={40} danger />
        <Dim at={cue("Di")} icon="alert" jp="[容器|ようき]に「まぜるな[危険|きけん]」" id="tulisan di botol: bahaya bila dicampur" size={42} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 4b–4c: safe use, accident ----------
const SafeTile: React.FC<{ at: number; pic: Pic; jp: string; id: string; danger?: boolean; off?: number }> = ({ at, pic, jp, id, danger, off = 1e9 }) => {
  const { od } = useTone();
  const o = useLit(at);
  const frame = useCurrentFrame();
  const lit = o > LIT && frame < off - FADE;
  return (
    <div
      style={{
        width: "calc(50% - 8px)",
        height: 226,
        borderRadius: 30,
        background: CLAY_BG,
        boxShadow: RAISED_SM,
        outline: `3px solid ${O}`,
        outlineOffset: -3,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "6px 12px 16px",
        boxSizing: "border-box",
        textAlign: "center",
        ...op(o),
      }}
    >
      <PicSvg kind={pic} size={86} on={lit} />
      <div style={{ fontSize: jp.length > 16 ? 30 : 40, fontWeight: 900, color: INK, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: danger ? (lit ? RED : OFF) : od, lineHeight: 1.18, whiteSpace: "pre-line" }}>{id}</div>
    </div>
  );
};

const Anzen: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[使|つか]うときは" id="saat memakainya" />
      <div style={{ position: "absolute", left: L, top: 420, width: W, display: "flex", flexWrap: "wrap", gap: 16 }}>
        <SafeTile at={cue("buka")} pic="window" jp="[換気|かんき]" id="buka jendela" />
        <SafeTile at={cue("pakai")} pic="glove" jp="[手袋|てぶくろ]" id="sarung tangan" />
        <SafeTile at={cue("ikuti")} pic="measure" jp="[量|りょう]を[守|まも]る" id="ikuti takaran" />
        <SafeTile at={cue("Jangan")} pic="drinkBan" jp="[飲|の]み[物|もの]の[容器|ようき]に[移|うつ]さない" id={"jangan dipindah\nke botol minuman"} danger off={cue(["lapor", "Sekarang"])} />
      </div>
      <Col top={924} gap={18}>
        <Dim at={cue("segera")} icon="phone" jp="すぐ[離|はな]れる→[報告|ほうこく]" id={"bila tercampur: segera menjauh,\nlalu lapor"} size={46} hl />
        <Dim at={cue("lapor")} icon="medical" jp="[吸|す]ったら[医師|いし]に[相談|そうだん]" id="terhirup: temui dokter" size={44} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 5a–5c: stains ----------
const GroupHead: React.FC<{ jp: string; id: string }> = ({ jp, id }) => {
  const { od } = useTone();
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 18, paddingLeft: 8 }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={od} />
      </div>
      <div style={{ fontSize: 30, fontWeight: 900, color: INK, whiteSpace: "nowrap" }}>{id}</div>
    </div>
  );
};

const Shimi: React.FC = () => {
  const cue = useCue();
  const g = [cue("Suiyousei"), cue("Yusei"), cue("Darah")];
  const k = useStage(g);
  const end = cue("Pakaian");
  const frame = useCurrentFrame();
  const top = 598;
  const sm = "12px 24px 18px";
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="しみ[抜|ぬ]き" id="menghilangkan noda: cepat ditangani" />
      <Tabs
        top={410}
        h={176}
        k={k}
        items={[
          { pic: <PicSvg kind="cup" size={84} />, jp: "[水溶性|すいようせい]" },
          { pic: <PicSvg kind="lipstick" size={84} />, jp: "[油性|ゆせい]" },
          { pic: <PicSvg kind="drop" size={84} on={k === 2 && frame < end - FADE} />, jp: "[血液|けつえき]" },
        ]}
      />
      <Fader from={0} to={g[1]} first>
        <Col top={top} gap={18}>
          <GroupHead jp="[水溶性|すいようせい]" id="larut di air: kecap, kopi" />
          <PicCard at={cue("Beri")} pic={<PicSvg kind="water" size={90} />} jp="[水|みず]でたたく" id={"beri air, alasi kain,\nlalu tepuk-tepuk"} size={48} pad="34px 24px 36px" />
          <Dim at={cue(["Suiyousei", "Jangan"])} icon="alert" jp="こすらない" id="jangan digosok: noda melebar" size={48} style={{ padding: "34px 28px 36px" }} />
        </Col>
      </Fader>
      <Fader from={g[1]} to={g[2]}>
        <Col top={top} gap={10}>
          <GroupHead jp="[油性|ゆせい]" id="noda berminyak" />
          <PicCard at={cue("lipstik")} pic={<PicSvg kind="lipstick" size={72} />} jp="[口紅|くちべに]・チョコ→ベンジン" id="lipstik, cokelat: cairan pelarut" size={40} pad={sm} box={86} />
          <PicCard at={cue("Jauhkan")} pic={<PicSvg kind="window" size={72} />} jp="[火気厳禁|かきげんきん]・[換気|かんき]" id="jauh dari api, buka jendela" size={40} pad={sm} box={86} />
          <PicCard at={cue(["Yusei", "Jangan"])} off={g[2]} pic={(on) => <Ban size={64} c={on ? RED : OFF} />} jp="[乾燥機|かんそうき]に[入|い]れない" id="jangan masuk mesin pengering" size={40} danger pad="12px 24px 22px" box={86} />
          <PicCard at={cue("Mentega")} pic={<PicSvg kind="butter" size={72} />} jp="バター→[洗剤|せんざい]でたたく" id="mentega: deterjen, tepuk-tepuk" size={40} pad={sm} box={86} />
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "flex-end", gap: 12, fontSize: 26, fontWeight: 900, color: "#6B5E57", lineHeight: 1.5, paddingRight: 8 }}>
            <span>
              <Jp text="[目立|めだ]たない[所|ところ]で[試|ため]す" kanaColor="#6B5E57" />
            </span>
            <span style={{ fontSize: 23 }}>coba dulu di bagian yang tidak terlihat</span>
          </div>
        </Col>
      </Fader>
      <Fader from={g[2]}>
        <Col top={top} gap={22}>
          <GroupHead jp="[血液|けつえき]" id="darah" />
          <PicCard at={cue(["Darah", "dingin"])} off={end} pic={(on) => <PicSvg kind="drop" size={80} on={on} />} jp="[水|みず]かぬるま[湯|ゆ]" id="air dingin atau suam-suam kuku" size={50} hl pad="40px 24px 42px" />
          <Dim at={cue(["Darah", "Jangan"])} icon="alert" jp="[熱|あつ]いお[湯|ゆ]だと[固|かた]まる" id={"air panas membuatnya\nmenggumpal"} size={48} style={{ padding: "40px 28px 42px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 6: infectious laundry ----------
const Kansen: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[感染症|かんせんしょう]の[汚|よご]れ[物|もの]" id="cucian yang bisa menularkan penyakit" />
      <Col top={440} gap={24}>
        <Dim at={cue("Pakaian")} icon="people" jp="[嘔吐物|おうとぶつ]・[便|べん]・[血液|けつえき]" id={"terkena muntahan, feses, atau darah\ndari orang dengan penyakit menular"} size={48} style={{ padding: "40px 28px 42px" }} />
        <PicCard at={cue("dicuci")} pic={<PicSvg kind="baskets" size={96} />} jp="[分|わ]けて[洗|あら]う" id="cuci terpisah" size={56} hl pad="40px 24px 42px" />
        <PicCard at={cue("Pakai")} pic={<PicSvg kind="glove" size={90} />} jp="[手袋|てぶくろ]・[職場|しょくば]のルール" id={"sarung tangan,\nikuti aturan tempat kerja"} size={44} pad="40px 24px 42px" />
      </Col>
    </AbsoluteFill>
  );
};

export const SPEC103: UnitSpec = {
  num: 103,
  part: 1,
  series: "[被服|ひふく]・[洗濯|せんたく]",
  seriesId: "Pakaian & Mencuci",
  stars: 2,
  dir: "v103",
  musicSec: 200,
  look: "clay",
  terms: ["hyouhakuzai", "shiminuki", "Ensokei", "Sansokei", "Kangenkei", "sansei", "mazeruna", "kiken", "Suiyousei", "Yusei", "benjin", "Andou-san"],
  spelling: [
    [/^Sangsokei/, "Sansokei"],
    [/^Kanggenkei/, "Kangenkei"],
    [/^sangsei/, "sansei"],
    [/^kikeng/, "kiken"],
    [/^benjing/, "benjin"],
  ],
  merge: [],
  keep: ["hyouhakuzai to shiminuki", "mazeruna kiken", "Andou-san", "suam-suam kuku"],
  cover: { jp: "まぜるな[危険|きけん]", size: 96, id: "Pemutih klorin + pembersih asam:\ngas beracun!", icons: ["alert"], art: CoverArt },
  hookCue: "Pemutih",
  title: { cue: "Temanya", jp: "[漂白剤|ひょうはくざい]としみ[抜|ぬ]き", id: "Pemutih &\ncara menghilangkan noda", icons: ["question"], size: 62, cardLead: 30 },
  scenes: [
    { id: "hyou", cue: ["Temanya", "Pemutih"], spec: { kind: "custom", C: Hyou }, enter: "slide" },
    { id: "kiken", cue: "Sekarang", spec: { kind: "custom", C: Kiken }, enter: "slide" },
    { id: "anzen", cue: "Saat", spec: { kind: "custom", C: Anzen }, enter: "slide" },
    { id: "shimi", cue: ["lapor", "Sekarang"], spec: { kind: "custom", C: Shimi }, enter: "slide" },
    { id: "kansen", cue: "Pakaian", spec: { kind: "custom", C: Kansen }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Pemutih", jp: "[漂白剤|ひょうはくざい]は[種類|しゅるい]を[見|み]る", id: "pemutih: lihat jenisnya", size: 58 },
      { cue: "Noda", jp: "しみは[原因|げんいん]を[見|み]る", id: "noda: lihat asalnya", size: 58, lead: 20 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: ANDOU,
    who: "[安藤|あんどう]さん",
    lines: ["[安藤|あんどう]さんの[白|しろ]いふきんを、", "[塩素系漂白剤|えんそけいひょうはくざい]につけています。", "においを[減|へ]らしたいです。"],
    ask: "どうしますか。",
    idLines: ["Lap putih [安藤|あんどう]さん", "direndam pemutih klorin.", "Anda ingin baunya berkurang.", "Apa yang benar?"],
    askCue: "Apa",
    A: { jp: "お[酢|す]を[少|すこ]し[入|い]れる", id: "tambahkan sedikit cuka", size: 34 },
    B: { jp: "[窓|まど]を[開|あ]けるだけ", id: "buka jendela saja", size: 34 },
    bEnd: ["B", "saja"],
    size: 34,
    answer: { letter: "B", why: "お[酢|す]も[酸性|さんせい]→[有毒|ゆうどく]ガス", whyId: "Cuka juga asam:\nkeluar gas beracun" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video103 = withRtMin(makeUnitVideo(SPEC103));
export const calculateVideo103Metadata = makeMetadata(SPEC103);
