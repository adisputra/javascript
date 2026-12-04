import React, { createContext, useContext, useMemo } from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { SeriesHeader, StarPill } from "../components/materi/Header";
import { WordSubtitle } from "../components/materi/WordSubtitle";
import { Card, MateriBg, NumBadge, SAFE, SAFE_WIDTH, Tag } from "../components/materi/ui";
import { Avatar, CtaIcon } from "../components/materi/Icons";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { SideLabels } from "../video40/Icons40";
import { BOLUS_AT, DigestiveFigure, MiniStomach, ORGAN_LABEL_POS, SW_LABEL_POS, SwallowFigure, type Organ, type SwPart } from "./Icons42";
import {
  MUSIC_SEC,
  MUSIC_SRC,
  TRANSITION,
  T_FRAMES,
  VO_OFFSET,
  VO_SRC,
  buildTimeline,
  sequenceLayout,
  type SceneId,
  type Timeline,
  type Video42Props,
} from "./timeline";

// Video 42 · 人体の構造と機能⑤ · 消化と吸収 (★★★, kuis B). Same structure as video 41.
const SERIES = "[人体|じんたい]の[構造|こうぞう]と[機能|きのう]⑤";
const STARS = 3;
/** Romaji in the narration (screen spelling), tinted in the subtitle. */
const JP_TERMS = [
  "jintai no kouzou to kinou",
  "shouka to kyuushuu",
  "sesshoku",
  "enge",
  "goki",
  "moderu",
  "senkouki",
  "Senkouki",
  "junbiki",
  "Junbiki",
  "koukuuki",
  "intouki",
  "shokudouki",
  "shokkai",
  "Shokkai",
  "intou",
  "hansha",
  "Koutougai",
  "goen",
  "zendou",
  "funmon",
  "yuumon",
  "Shouchou",
  "shouchou",
  "juunishichou",
  "kuuchou",
  "kaichou",
  "Daichou",
  "daichou",
  "Kanzou",
  "kanzou",
  "tanjuu",
  "tannou",
  "Suizou",
  "Kimura-san",
];

const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const ACT = "#FFB07A";
const DIM = "#EFE3D9";
const ease = Easing.inOut(Easing.cubic);
/** One-directional 0→1 progress from `at` over `dur` frames, then hold. */
const prog = (frame: number, at: number, dur: number) => ease(Math.min(1, Math.max(0, (frame - at) / dur)));

// ---------- scene timing context ----------
const SceneCtx = createContext<{ tl: Timeline; from: number }>({ tl: { sceneAt: {} as Timeline["sceneAt"], beat: {}, total: 1 }, from: 0 });
const useBeat = () => {
  const { tl, from } = useContext(SceneCtx);
  return (key: string) => {
    const v = tl.beat[key];
    if (v === undefined) throw new Error(`Unknown beat ${key}`);
    return v - from;
  };
};

// ---------- shared layout ----------
const Box: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div style={{ position: "absolute", top, left: SAFE.left, width: SAFE_WIDTH, textAlign: "center", fontFamily: FONT, ...style }}>{children}</div>
);

const Row: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 20, style }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap, ...style }}>{children}</div>
);

// ---------- custom transition: soft rise + fade (same as video 33–41) ----------
const RiseFade: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({ children, presentationDirection, presentationProgress: p }) => (
  <AbsoluteFill
    style={
      presentationDirection === "entering"
        ? { opacity: p, translate: `0px ${(1 - p) * 70}px`, scale: String(0.97 + 0.03 * p) }
        : { opacity: 1 - p, scale: String(1 + 0.03 * p) }
    }
  >
    {children}
  </AbsoluteFill>
);
const riseFade = (): TransitionPresentation<Record<string, never>> => ({ component: RiseFade, props: {} });

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { phases: "slide", organs: "slide", quiz: "slide" };

/** Diagram label: white pill (inactive, dimmed) or light-orange pill (active). Furigana always dark. */
const Label: React.FC<{ jp: string; x: number; y: number; k: number; on: boolean; show?: number; size?: number }> = ({ jp, x, y, k, on, show = 1, size = 32 }) => (
  <div
    style={{
      position: "absolute",
      left: x * k,
      top: y * k,
      transform: "translate(-50%, -50%)",
      background: on ? ACT : "#FFFFFF",
      border: `4px solid ${on ? OD : "#E6D3C4"}`,
      borderRadius: 14,
      padding: "0 10px 2px",
      fontSize: size,
      fontWeight: 900,
      color: BRAND.ink,
      lineHeight: 1.5,
      whiteSpace: "nowrap",
      opacity: show * (on ? 1 : 0.62),
      fontFamily: FONT,
    }}
  >
    <Jp text={jp} kanaColor={BRAND.ink} />
  </div>
);

// ---------- 0 · Cover (frame 0 = sampul, teks adegan 1) ----------
const HookQuestion: React.FC = () => (
  <>
    <div>
      <Jp text="[飲|の]み[込|こ]むとき、" kanaColor={O} />
    </div>
    <div style={{ color: O }}>
      <Jp text="[食|た]べ[物|もの]はなぜ[肺|はい]に[入|はい]らない？" kanaColor={BRAND.ink} />
    </div>
  </>
);

const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={206}>
      <Row gap={18}>
        <Tag bg={O} size={50}>
          #42
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Bagian 5
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 52, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={`${SERIES} [消化|しょうか]と[吸収|きゅうしゅう]`} kanaColor={BRAND.ink} />
    </Box>
    <Box top={440} style={{ fontSize: 64, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <HookQuestion />
    </Box>
    <Box top={690}>
      <Row>
        <SwallowFigure height={440} bolus={BOLUS_AT.pharynx + 0.04} hl={{ pharynx: 1, trachea: 1, esophagus: 1 }} />
      </Row>
    </Box>
    <Box top={1160} style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
      Saat menelan, kenapa makanan
      <br />
      tidak masuk ke <span style={{ color: O }}>paru-paru?</span>
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const art = useSpringAt(0, 14);
  const paru = useSpringAt(b("hkParu") - 4, 11);
  const jawab = useSpringAt(b("hkJawab") - 4, 12);
  const ujian = useSpringAt(b("hkUjian") - 4, 12);
  return (
    <AbsoluteFill>
      <Box top={196} style={popIn(art, 0.7)}>
        <Row>
          <SwallowFigure height={470} bolus={BOLUS_AT.pharynx + 0.04} hl={{ pharynx: 1, trachea: paru > 0.5 ? 1 : 0, esophagus: 1 }} />
        </Row>
      </Box>
      <Box top={690} style={{ fontSize: 64, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <HookQuestion />
      </Box>
      <Box top={906} style={{ ...rise(paru, 16), fontSize: 36, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25, whiteSpace: "nowrap" }}>
        Kenapa makanan tidak masuk ke <span style={{ color: O }}>paru-paru?</span>
      </Box>
      <Box top={1010} style={popIn(jawab, 0.6)}>
        <Tag bg={O} size={44} style={{ whiteSpace: "nowrap" }}>
          Jawabannya: 5 tahap menelan
        </Tag>
      </Box>
      <Box top={1120} style={popIn(ujian, 0.6)}>
        <Row gap={14}>
          <Tag bg={BRAND.ink} size={42} style={{ whiteSpace: "nowrap" }}>
            Penting untuk <span style={{ color: "#FFC078" }}>ujian!</span>
          </Tag>
          <StarPill stars={STARS} size={40} />
        </Row>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Title (intro card) ----------
const Title: React.FC = () => {
  const b = useBeat();
  const bagian = useSpringAt(b("tiBagian") - 6, 12);
  const series = useSpringAt(b("tiJintai") - 6, 12);
  const card = useSpringAt(b("tiShouka") - 8, 14);
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(Math.max(0.5, bagian), 0.6)}>
        <Row gap={18}>
          <Tag bg={O} size={50}>
            Bagian 5
          </Tag>
          <StarPill stars={STARS} size={44} />
        </Row>
      </Box>
      <Box top={340} style={{ ...rise(Math.max(0.5, series), 30), fontSize: 76, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={SERIES} kanaColor={BRAND.ink} />
      </Box>
      <Box top={480} style={{ ...rise(Math.max(0.5, series), 20), fontSize: 44, fontWeight: 900, color: BRAND.ink }}>
        Tubuh manusia ⑤
      </Box>
      <Box top={600}>
        <Card accent={O} style={{ ...rise(Math.max(0.35, card), 40), padding: "30px 50px 40px", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 120, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="[消化|しょうか]と[吸収|きゅうしゅう]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink }}>Pencernaan &amp; penyerapan</div>
          <MiniStomach size={170} />
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3 · 5期モデル ----------
const PHASES: { jp: string; alt: string; id: string }[] = [
  { jp: "[先行期|せんこうき]", alt: "[認知期|にんちき]", id: "mengenali makanan" },
  { jp: "[準備期|じゅんびき]", alt: "[咀嚼期|そしゃくき]", id: "mengunyah" },
  { jp: "[口腔期|こうくうき]", alt: "", id: "lidah mendorong" },
  { jp: "[咽頭期|いんとうき]", alt: "", id: "refleks menelan" },
  { jp: "[食道期|しょくどうき]", alt: "", id: "turun ke lambung" },
];

const Model: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 12);
  const name = useSpringAt(b("moName") - 4, 12);
  const start = Math.min(b("moLima") - 4, T_FRAMES);
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(Math.max(0.4, name), 20), fontSize: 66, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text="[摂食|せっしょく]・[嚥下|えんげ]の5[期|き]モデル" kanaColor={BRAND.ink} />
      </Box>
      <Box top={320} style={{ ...rise(head, 14), fontSize: 40, fontWeight: 900, color: BRAND.ink }}>
        5 tahap makan &amp; menelan
      </Box>
      <div style={{ position: "absolute", top: 410, left: SAFE.left + 40, width: SAFE_WIDTH - 80, display: "flex", flexDirection: "column", gap: 18, fontFamily: FONT }}>
        {PHASES.map((p, i) => (
          <ModelRow key={p.jp} i={i} p={p} at={start + i * 7} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
const ModelRow: React.FC<{ i: number; p: (typeof PHASES)[number]; at: number }> = ({ i, p, at }) => {
  const t = useSpringAt(at, 14);
  return (
    <Card style={{ ...rise(t, 0, 80), display: "flex", alignItems: "center", gap: 22, padding: "8px 26px 10px" }}>
      <NumBadge n={i + 1} size={76} bg={i % 2 ? OD : O} />
      <div style={{ fontSize: 58, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={p.jp} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 32, fontWeight: 900, color: OD, whiteSpace: "nowrap" }}>{p.id}</div>
    </Card>
  );
};

// ---------- 4–8 · 5期 (one continuous scene: same diagram, bar ①–⑤, panel per phase) ----------
const SW_H = 700;
const SW_K = SW_H / 540;
const SW_LABELS: { p: SwPart; jp: string; size?: number }[] = [
  { p: "mouth", jp: "[口|くち]" },
  { p: "tongue", jp: "[舌|した]", size: 28 },
  { p: "pharynx", jp: "[咽頭|いんとう]" },
  { p: "epiglottis", jp: "[喉頭蓋|こうとうがい]" },
  { p: "trachea", jp: "[気管|きかん]" },
  { p: "esophagus", jp: "[食道|しょくどう]" },
];

const PanelLine: React.FC<{ jp?: string; id?: React.ReactNode; t: number; size?: number; color?: string }> = ({ jp, id, t, size = 40, color = BRAND.ink }) => (
  <div style={{ ...rise(t, 16), textAlign: "left" }}>
    {jp && (
      <div style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={BRAND.ink} />
      </div>
    )}
    {id && <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{id}</div>}
  </div>
);

const PhaseHead: React.FC<{ n: number; t: number }> = ({ n, t }) => (
  <div style={{ ...popIn(t, 0.8), display: "flex", alignItems: "center", gap: 14, whiteSpace: "nowrap" }}>
    <NumBadge n={n + 1} size={68} bg={O} />
    <span style={{ fontSize: 58, fontWeight: 900, color: O, lineHeight: 1.5 }}>
      <Jp text={PHASES[n].jp} kanaColor={BRAND.ink} />
    </span>
  </div>
);

const Phases: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const at = [b("ph1"), b("ph2"), b("ph3"), b("ph4"), b("ph5")];
  const cur = at.reduce((c, a, i) => (frame >= a - 3 ? i : c), 0);
  const tIn = useSpringAt(at[cur] - 3, 14);

  // diagram state (all one-directional, then hold)
  const sense = cur === 0 ? prog(frame, 4, 14) : 0;
  const pieces = prog(frame, b("p2Kunyah"), Math.max(20, b("p2Shokkai") - b("p2Kunyah") + 6));
  const push = prog(frame, b("p3Lidah"), 20);
  const toPharynx = prog(frame, b("p3Lidah") + 4, Math.max(20, b("p3Intou") - b("p3Lidah")));
  const epi = prog(frame, b("p4Kou"), 18);
  const pass = prog(frame, b("p4Tutup"), 24);
  const down = prog(frame, b("p5Turun"), Math.max(30, b("p5Lambung") - b("p5Turun")));
  let bolus = -1;
  if (cur === 1) bolus = 0;
  if (cur === 2) bolus = BOLUS_AT.pharynx * toPharynx;
  if (cur === 3) bolus = BOLUS_AT.pharynx + (BOLUS_AT.esophagusTop - BOLUS_AT.pharynx) * pass;
  if (cur === 4) bolus = BOLUS_AT.esophagusTop + (BOLUS_AT.bottom - BOLUS_AT.esophagusTop) * down;
  const lift = cur === 3 ? prog(frame, b("p4Hansha"), 14) : 0;
  const hl: Partial<Record<SwPart, number>> = {
    mouth: cur === 1 ? 1 : 0,
    tongue: cur === 2 ? 1 : 0,
    pharynx: (cur === 2 && frame >= b("p3Intou") - 3) || (cur === 3 && frame < b("p4Kou") - 3) ? 1 : 0,
    epiglottis: cur === 3 && frame >= b("p4Kou") - 3 ? 1 : 0,
    esophagus: cur === 4 ? 1 : 0,
  };
  const toStomach = useSpringAt(b("p5Lambung") - 4, 12);

  return (
    <AbsoluteFill>
      {/* diagram */}
      <div style={{ position: "absolute", top: 290, left: SAFE.left - 24, width: (SW_H * 400) / 540, height: SW_H, ...popIn(head, 0.9) }}>
        <SwallowFigure height={SW_H} hl={hl} bolus={bolus} pieces={cur === 1 ? pieces : 1} epi={cur >= 3 ? epi : 0} push={cur === 2 ? push : 0} sense={sense} lift={lift} squeeze={cur === 4 ? 1 : 0} />
        {SW_LABELS.map((l) => (
          <Label key={l.p} jp={l.jp} x={SW_LABEL_POS[l.p][0]} y={SW_LABEL_POS[l.p][1]} k={SW_K} on={(hl[l.p] ?? 0) > 0.5} show={l.p === "mouth" && cur === 0 ? 0 : 1} size={l.size} />
        ))}
        {cur === 4 && (
          <div style={{ position: "absolute", left: 290 * SW_K, top: 500 * SW_K, ...rise(toStomach, 10), fontSize: 38, fontWeight: 900, color: OD, whiteSpace: "nowrap", lineHeight: 1.5 }}>
            ↓ <Jp text="[胃|い]へ" kanaColor={BRAND.ink} />
          </div>
        )}
      </div>
      {/* panel */}
      <div key={cur} style={{ position: "absolute", top: 236, left: 590, width: 1080 - 590 - SAFE.right + 40, display: "flex", flexDirection: "column", gap: 14, fontFamily: FONT }}>
        <PhaseHead n={cur} t={tIn} />
        <PhasePanel n={cur} />
      </div>
      {/* bar ①–⑤ */}
      <div style={{ position: "absolute", top: 1010, left: SAFE.left, width: SAFE_WIDTH, display: "flex", gap: 9, fontFamily: FONT, ...rise(head, 20) }}>
        {PHASES.map((p, i) => (
          <div
            key={p.jp}
            style={{
              flex: 1,
              background: i === cur ? O : DIM,
              color: i === cur ? "#FFFFFF" : "#8A7E75",
              borderRadius: 18,
              padding: "4px 0 8px",
              textAlign: "center",
              scale: String(i === cur ? 1.04 : 1),
            }}
          >
            <div style={{ fontSize: 30, fontWeight: 900, lineHeight: 1.2 }}>{["①", "②", "③", "④", "⑤"][i]}</div>
            <div style={{ fontSize: 36, fontWeight: 900, lineHeight: 1.5, whiteSpace: "nowrap" }}>
              <Jp text={p.jp} kanaColor={i === cur ? "#FFFFFF" : "#8A7E75"} />
            </div>
          </div>
        ))}
      </div>
      {/* 誤嚥 warning (danger: red allowed) */}
      {cur === 3 && <GoenPanel at={b("p4Gagal")} />}
    </AbsoluteFill>
  );
};

const PhasePanel: React.FC<{ n: number }> = ({ n }) => {
  const b = useBeat();
  const ph = [b("ph1"), b("ph2"), b("ph3"), b("ph4"), b("ph5")][n];
  const t1 = useSpringAt(ph + 2, 14);
  const k1 = useSpringAt(b("p1Kenal") - 4, 14);
  const l1 = useSpringAt(b("p1Liur") - 4, 14);
  const k2 = useSpringAt(b("p2Kunyah") - 4, 14);
  const s2 = useSpringAt(b("p2Shokkai") - 4, 14);
  const d3 = useSpringAt(b("p3Lidah") - 4, 14);
  const i3 = useSpringAt(b("p3Intou") - 4, 14);
  const h4 = useSpringAt(b("p4Hansha") - 4, 14);
  const c4 = useSpringAt(b("p4Kou") - 4, 14);
  const z5 = useSpringAt(b("p5Zendou") - 4, 14);
  const g5 = useSpringAt(b("p5Turun") - 4, 14);
  if (n === 0)
    return (
      <>
        <PanelLine jp={`（${PHASES[0].alt}）`} t={t1} size={34} />
        <PanelLine jp="[形|かたち]・[色|いろ]・におい" id="bentuk, warna, bau makanan" t={k1} />
        <PanelLine jp="→ [唾液|だえき]が[出|で]る" id="air liur keluar" t={l1} color={O} />
      </>
    );
  if (n === 1)
    return (
      <>
        <PanelLine jp={`（${PHASES[1].alt}）`} t={t1} size={34} />
        <PanelLine jp="[口|くち]に[入|い]れて[噛|か]む" id="masuk mulut & dikunyah" t={k2} />
        <PanelLine jp="→ [食塊|しょっかい]" id="gumpalan makanan" t={s2} color={O} size={48} />
      </>
    );
  if (n === 2)
    return (
      <>
        <PanelLine jp="[舌|した]が" id="lidah" t={d3} />
        <PanelLine jp="[食塊|しょっかい]を[咽頭|いんとう]へ" id="mendorong gumpalan ke faring" t={i3} color={O} />
      </>
    );
  if (n === 3)
    return (
      <>
        <PanelLine jp="[嚥下反射|えんげはんしゃ]" id="refleks menelan" t={h4} color={O} size={46} />
        <PanelLine jp="[喉頭蓋|こうとうがい]が" t={c4} size={38} />
        <PanelLine jp="[気道|きどう]をふさぐ" id="menutup saluran napas" t={c4} size={38} color={O} />
        <PanelLine jp="↑ [舌骨|ぜっこつ]・[喉頭|こうとう]が[上|あ]がる" t={h4} size={28} />
      </>
    );
  return (
    <>
      <PanelLine jp="[蠕動運動|ぜんどううんどう]" id="gerak peristaltik" t={z5} color={O} size={46} />
      <PanelLine jp="→ [胃|い]" id="ke lambung" t={g5} size={46} />
    </>
  );
};

const GoenPanel: React.FC<{ at: number }> = ({ at }) => {
  const t = useSpringAt(at - 4, 12);
  return (
    <Box top={1170} style={popIn(t, 0.8)}>
      <Card accent={BRAND.red} style={{ display: "inline-flex", alignItems: "center", gap: 20, padding: "6px 28px 12px", whiteSpace: "nowrap" }}>
        <svg viewBox="-50 -50 100 100" width={86} height={86} style={{ flexShrink: 0 }}>
          <path d="M0 -42 L42 32 H-42 Z" fill={BRAND.red} stroke={BRAND.ink} strokeWidth={5} strokeLinejoin="round" />
          <path d="M0 -16 V8" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
          <circle cx={0} cy={21} r={5.5} fill="#FFFFFF" />
        </svg>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5 }}>
            <Jp text="[失敗|しっぱい]すると → " kanaColor={BRAND.ink} />
            <span style={{ color: BRAND.red }}>
              <Jp text="[誤嚥|ごえん]" kanaColor={BRAND.ink} />
            </span>
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: BRAND.ink }}>salah masuk ke saluran napas</div>
        </div>
      </Card>
    </Box>
  );
};

// ---------- 9–13 · Organ pencernaan (one continuous scene: same diagram, panel per organ) ----------
const DG_W = 520;
const DG_K = DG_W / 400;
const ORGAN_LABELS: { o: Organ | "cardia" | "pylorus"; jp: string; size?: number }[] = [
  { o: "esophagus", jp: "[食道|しょくどう]", size: 28 },
  { o: "liver", jp: "[肝臓|かんぞう]" },
  { o: "gall", jp: "[胆|たん]のう", size: 28 },
  { o: "stomach", jp: "[胃|い]" },
  { o: "cardia", jp: "[噴門|ふんもん]", size: 28 },
  { o: "pylorus", jp: "[幽門|ゆうもん]", size: 28 },
  { o: "duodenum", jp: "[十二指腸|じゅうにしちょう]", size: 24 },
  { o: "pancreas", jp: "[膵臓|すいぞう]", size: 28 },
  { o: "small", jp: "[小腸|しょうちょう]" },
  { o: "large", jp: "[大腸|だいちょう]" },
];

const Organs: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const at = [b("orStomach"), b("orSmall"), b("orLarge"), b("orLiver"), b("orPan")];
  const cur = at.reduce((c, a, i) => (frame >= a - 3 ? i : c), 0);
  const hl: Partial<Record<Organ, number>> = {
    stomach: cur === 0 ? 1 : 0,
    small: cur === 1 ? 1 : 0,
    duodenum: (cur === 1 && frame >= b("orJuuni") - 3) || (cur === 3 && frame >= b("orToJuuni") - 3) ? 1 : 0,
    large: cur === 2 ? 1 : 0,
    liver: cur === 3 ? 1 : 0,
    gall: cur === 3 && frame >= b("orTannou") - 3 ? 1 : 0,
    pancreas: cur === 4 ? 1 : 0,
  };
  const bile1 = cur === 3 ? prog(frame, b("orTannou") - 6, 16) : 0;
  const bile2 = cur === 3 ? prog(frame, b("orToJuuni") - 6, 16) : 0;
  const showLabel = (o: Organ | "cardia" | "pylorus") => {
    if (o === "cardia") return cur === 0 && frame >= b("orFun") - 4 ? 1 : 0;
    if (o === "pylorus") return cur === 0 && frame >= b("orYuu") - 4 ? 1 : 0;
    if (o === "duodenum") return (cur === 1 && frame >= b("orJuuni") - 4) || (cur === 3 && frame >= b("orToJuuni") - 4) ? 1 : 0;
    return 1;
  };
  const isOn = (o: Organ | "cardia" | "pylorus") => (o === "cardia" || o === "pylorus" ? showLabel(o) > 0 : (hl[o as Organ] ?? 0) > 0.5);
  return (
    <AbsoluteFill>
      <Box top={196} style={rise(head, 12)}>
        <Row>
          <SideLabels width={DG_W} size={38} />
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 290, left: SAFE.left + (SAFE_WIDTH - DG_W) / 2, width: DG_W, ...popIn(head, 0.92) }}>
        <DigestiveFigure width={DG_W} hl={hl} bile1={bile1} bile2={bile2} />
        {ORGAN_LABELS.map((l) => (
          <Label key={l.o} jp={l.jp} x={ORGAN_LABEL_POS[l.o][0]} y={ORGAN_LABEL_POS[l.o][1]} k={DG_K} on={isOn(l.o)} show={showLabel(l.o)} size={l.size} />
        ))}
      </div>
      <div key={cur} style={{ position: "absolute", top: 940, left: SAFE.left, width: SAFE_WIDTH, fontFamily: FONT, textAlign: "center" }}>
        <OrganPanel n={cur} at={at[cur]} />
      </div>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ jp: string; id?: string; on: boolean }> = ({ jp, id, on }) => (
  <div
    style={{
      display: "inline-flex",
      flexDirection: "column",
      alignItems: "center",
      background: on ? ACT : "#FFFFFF",
      border: `4px solid ${on ? OD : "#F3DFD0"}`,
      borderRadius: 18,
      padding: "0 14px 4px",
      opacity: on ? 1 : 0.55,
    }}
  >
    <span style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={BRAND.ink} />
    </span>
    {id && <span style={{ fontSize: 24, fontWeight: 900, color: OD, lineHeight: 1.1, whiteSpace: "nowrap" }}>{id}</span>}
  </div>
);
const ChipArrow: React.FC = () => <span style={{ fontSize: 40, fontWeight: 900, color: OD }}>→</span>;

const OrganHead: React.FC<{ jp: string; id: string; extra?: React.ReactNode; t: number }> = ({ jp, id, extra, t }) => (
  <Row gap={16} style={{ ...popIn(t, 0.85), whiteSpace: "nowrap" }}>
    <span style={{ fontSize: 66, fontWeight: 900, color: O, lineHeight: 1.45 }}>
      <Jp text={jp} kanaColor={BRAND.ink} />
    </span>
    <span style={{ fontSize: 38, fontWeight: 900, color: BRAND.ink, marginTop: 26 }}>{id}</span>
    {extra && <span style={{ fontSize: 44, fontWeight: 900, color: OD, marginTop: 22 }}>{extra}</span>}
  </Row>
);

const Line: React.FC<{ t: number; children: React.ReactNode; id?: string; size?: number }> = ({ t, children, id, size = 42 }) => (
  <div style={{ ...rise(t, 14), marginTop: 8 }}>
    <div style={{ fontSize: size, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>{children}</div>
    {id && <div style={{ fontSize: 30, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{id}</div>}
  </div>
);

const OrganPanel: React.FC<{ n: number; at: number }> = ({ n, at }) => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 3, 14);
  const fun = useSpringAt(b("orFun") - 4, 14);
  const yuu = useSpringAt(b("orYuu") - 4, 14);
  const nutri = useSpringAt(b("orNutri") - 4, 14);
  const lAir = useSpringAt(b("orLargeAir") - 4, 14);
  const tanjuu = useSpringAt(b("orTanjuu") - 4, 14);
  const tannou = useSpringAt(b("orTannou") - 4, 14);
  const lemak = useSpringAt(b("orLemak") - 4, 14);
  const getah = useSpringAt(b("orGetah") - 4, 14);
  const tiga = useSpringAt(b("orTiga") - 4, 14);
  const on = (k: string) => frame >= b(k) - 3;
  if (n === 0)
    return (
      <>
        <OrganHead jp="[胃|い]" id="lambung" t={t} />
        <Row gap={14} style={{ marginTop: 10 }}>
          <div style={rise(fun, 14)}>
            <Chip jp="[噴門|ふんもん]" id="pintu masuk" on={on("orFun")} />
          </div>
          <span style={rise(yuu, 0, -20)}>
            <ChipArrow />
          </span>
          <div style={rise(yuu, 14)}>
            <Chip jp="[幽門|ゆうもん]" id="pintu keluar" on={on("orYuu")} />
          </div>
        </Row>
        <Line t={t} size={36}>
          <Jp text="[胃液|いえき]" kanaColor={BRAND.ink} /> <span style={{ fontSize: 30, color: OD }}>getah lambung</span>
        </Line>
      </>
    );
  if (n === 1)
    return (
      <>
        <OrganHead jp="[小腸|しょうちょう]" id="usus halus" extra="6〜7m" t={t} />
        <Row gap={12} style={{ marginTop: 6 }}>
          <Chip jp="[十二指腸|じゅうにしちょう]" on={on("orJuuni")} />
          <ChipArrow />
          <Chip jp="[空腸|くうちょう]" on={on("orKuu")} />
          <ChipArrow />
          <Chip jp="[回腸|かいちょう]" on={on("orKai")} />
        </Row>
        <Line t={nutri} id="menyerap nutrisi (dan sebagian besar air)">
          <span style={{ color: O }}>
            <Jp text="[栄養|えいよう]を[吸収|きゅうしゅう]" kanaColor={BRAND.ink} />
          </span>
        </Line>
      </>
    );
  if (n === 2)
    return (
      <>
        <OrganHead jp="[大腸|だいちょう]" id="usus besar" extra={<Jp text="[約|やく]1.5m" kanaColor={BRAND.ink} />} t={t} />
        <Row gap={12} style={{ marginTop: 6 }}>
          <Chip jp="[盲腸|もうちょう]" on />
          <ChipArrow />
          <Chip jp="[結腸|けっちょう]" on />
          <ChipArrow />
          <Chip jp="[直腸|ちょくちょう]" on />
        </Row>
        <Line t={lAir} size={38} id="menyerap sisa air & elektrolit → feses">
          <Jp text="[残|のこ]りの[水分|すいぶん]・[電解質|でんかいしつ]を[吸収|きゅうしゅう]→" kanaColor={BRAND.ink} />
          <span style={{ color: O }}>
            <Jp text="[便|べん]" kanaColor={BRAND.ink} />
          </span>
        </Line>
      </>
    );
  if (n === 3)
    return (
      <>
        <Row gap={14} style={{ ...popIn(t, 0.85), whiteSpace: "nowrap" }}>
          <span style={{ fontSize: 60, fontWeight: 900, color: O, lineHeight: 1.45 }}>
            <Jp text="[肝臓|かんぞう]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 32, fontWeight: 900, color: BRAND.ink, marginTop: 24 }}>hati</span>
          <span style={{ ...rise(tanjuu, 0, -20), fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45 }}>
            → <Jp text="[胆汁|たんじゅう]" kanaColor={BRAND.ink} />
            <span style={{ fontSize: 30, color: OD }}> empedu</span>
          </span>
        </Row>
        <Line t={tannou} size={40} id="disimpan di kantong empedu → ke usus dua belas jari">
          <span style={{ color: O }}>
            <Jp text="[胆|たん]のう" kanaColor={BRAND.ink} />
          </span>
          <Jp text="にためる → [十二指腸|じゅうにしちょう]へ" kanaColor={BRAND.ink} />
        </Line>
        <Line t={lemak} size={40} id="membantu pencernaan lemak">
          <Jp text="[脂肪|しぼう]の[消化|しょうか]を[助|たす]ける" kanaColor={BRAND.ink} />
        </Line>
      </>
    );
  return (
    <>
      <Row gap={14} style={{ ...popIn(t, 0.85), whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 60, fontWeight: 900, color: O, lineHeight: 1.45 }}>
          <Jp text="[膵臓|すいぞう]" kanaColor={BRAND.ink} />
        </span>
        <span style={{ fontSize: 32, fontWeight: 900, color: BRAND.ink, marginTop: 24 }}>pankreas</span>
        <span style={{ ...rise(getah, 0, -20), fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45 }}>
          → <Jp text="[膵液|すいえき]" kanaColor={BRAND.ink} />
        </span>
      </Row>
      <Line t={getah} size={30}>
        <span style={{ color: OD }}>getah pankreas</span>
      </Line>
      <Line t={tiga} size={42} id="mencerna 3 nutrisi utama">
        <span style={{ color: O }}>
          <Jp text="[三大栄養素|さんだいえいようそ]" kanaColor={BRAND.ink} />
        </span>
        <Jp text="を[消化|しょうか]" kanaColor={BRAND.ink} />
      </Line>
    </>
  );
};

// ---------- 14 · 覚えよう ----------
const RecapRow: React.FC<{ n: number; t: number; children: React.ReactNode; id: React.ReactNode; bg?: string }> = ({ n, t, children, id, bg = O }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 22, ...rise(t, 0, -70) }}>
    <NumBadge n={n} size={68} bg={bg} />
    <div style={{ textAlign: "left" }}>
      {children}
      <div style={{ fontSize: 30, fontWeight: 900, color: OD, lineHeight: 1.2, marginTop: 2 }}>{id}</div>
    </div>
  </div>
);
const recapLine = (size: number): React.CSSProperties => ({ fontSize: size, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" });

const Recap: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 12);
  const r1 = useSpringAt(b("rc1") - 3);
  const r2 = useSpringAt(b("rc2") - 3);
  const r3 = useSpringAt(b("rc3") - 3);
  const r4 = useSpringAt(b("rc4") - 3);
  return (
    <AbsoluteFill>
      <Box top={200} style={popIn(head, 0.7)}>
        <Row gap={28} style={{ alignItems: "flex-end" }}>
          <span style={{ fontSize: 112, fontWeight: 900, color: O, lineHeight: 1.25 }}>
            <Jp text="[覚|おぼ]えよう" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={OD} size={50} style={{ marginBottom: 24 }}>
            INGAT!
          </Tag>
        </Row>
      </Box>
      <Box top={410}>
        <Card accent={O} style={{ padding: "22px 26px", display: "flex", flexDirection: "column", gap: 14 }}>
          <RecapRow n={1} t={r1} id="5 tahap">
            <div style={recapLine(38)}>
              <Jp text="①[先行期|せんこうき]→②[準備期|じゅんびき]→③[口腔期|こうくうき]→" kanaColor={O} />
            </div>
            <div style={recapLine(38)}>
              <Jp text="④[咽頭期|いんとうき]→⑤[食道期|しょくどうき]" kanaColor={O} />
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={2} t={r2} bg={OD} id="nutrisi terutama di usus halus">
            <div style={recapLine(44)}>
              <Jp text="[栄養|えいよう]はおもに" kanaColor={O} />
              <span style={{ color: O }}>
                <Jp text="[小腸|しょうちょう]" kanaColor={BRAND.ink} />
              </span>
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={3} t={r3} id="usus besar menyerap sisa air">
            <div style={recapLine(44)}>
              <span style={{ color: O }}>
                <Jp text="[大腸|だいちょう]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="は[残|のこ]りの[水分|すいぶん]を[吸収|きゅうしゅう]" kanaColor={O} />
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={4} t={r4} bg={OD} id="empedu dibuat hati, disimpan kantong empedu">
            <div style={recapLine(44)}>
              <span style={{ color: O }}>
                <Jp text="[胆汁|たんじゅう]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="：[肝臓|かんぞう]でつくり、" kanaColor={O} />
            </div>
            <div style={recapLine(44)}>
              <Jp text="[胆|たん]のうにためる" kanaColor={O} />
            </div>
          </RecapRow>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 15–16 · Kuis (answer NOT revealed, both options the same colour) ----------
const Option: React.FC<{ t: number; letter: string; jp: string; id: React.ReactNode }> = ({ t, letter, jp, id }) => (
  <Card accent={O} style={{ ...rise(t, 0, 90), padding: "8px 26px 14px", display: "flex", alignItems: "center", gap: 20, textAlign: "left" }}>
    <NumBadge n={letter} size={76} bg={O} />
    <div>
      <div style={{ fontSize: 58, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 32, fontWeight: 900, color: OD, lineHeight: 1.15 }}>{id}</div>
    </div>
  </Card>
);

const Quiz: React.FC = () => {
  const b = useBeat();
  const tag = useSpringAt(0, 10);
  const scene = useSpringAt(Math.min(4, b("qzKimura") - 4));
  const belum = useSpringAt(b("qzBelum") - 3);
  const ask = useSpringAt(b("qzAsk") - 3);
  const a = useSpringAt(b("qzA"), 14);
  const bb = useSpringAt(b("qzB"), 14);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  const K = O;
  const jpLine: React.CSSProperties = { fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.6, whiteSpace: "nowrap", textAlign: "left" };
  const idLine: React.CSSProperties = { fontSize: 30, fontWeight: 900, color: BRAND.ink, lineHeight: 1.35 };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 186, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 16, fontFamily: FONT }}>
        <div style={{ textAlign: "center", ...popIn(tag, 0.5) }}>
          <Tag bg={OD} size={46}>
            クイズ
          </Tag>
        </div>
        <Card style={{ ...rise(scene, 40), padding: "14px 24px 18px", display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={popIn(scene, 0.6)}>
              <Avatar size={140} />
            </div>
            <div>
              <div style={jpLine}>
                <span style={{ color: OD }}>
                  <Jp text="[木村|きむら]さん" kanaColor={BRAND.ink} />
                </span>
                は、カレーのにおいで
              </div>
              <div style={jpLine}>
                <Jp text="[唾液|だえき]が[出|で]てきた。" kanaColor={K} />
              </div>
            </div>
          </div>
          <div style={{ ...jpLine, ...rise(belum, 12), textAlign: "center" }}>
            まだ<Jp text="[口|くち]に[入|い]れていない。" kanaColor={K} />
          </div>
          <div style={{ ...jpLine, ...rise(ask, 12), textAlign: "center", color: O }}>
            <Jp text="どの[時期|じき]？" kanaColor={BRAND.ink} />
          </div>
          <div style={{ ...rise(scene, 12), alignSelf: "stretch", marginTop: 6, background: "#FFF3EA", borderRadius: 20, padding: "8px 18px 10px", textAlign: "left" }}>
            <div style={idLine}>
              <Jp text="[木村|きむら]さん" kanaColor={BRAND.ink} /> mencium bau kari, air liurnya keluar.
            </div>
            <div style={{ ...idLine, ...rise(belum, 6) }}>
              Makanan belum masuk mulut. <span style={rise(ask, 0)}>Tahap apa?</span>
            </div>
          </div>
        </Card>
        <Option t={a} letter="A" jp="[準備期|じゅんびき]" id="tahap ②" />
        <Option t={bb} letter="B" jp="[先行期|せんこうき]" id="tahap ①" />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center", marginTop: 4 }}>
          <Tag bg={BRAND.ink} size={46}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 17 · CTA (same as video 33–41) ----------
const CTA_ROWS: { beat: string; kind: "save" | "follow" | "comment"; jp: string; jpExtra?: React.ReactNode; id: React.ReactNode }[] = [
  { beat: "ctaSave", kind: "save", jp: "[保存|ほぞん]", id: "Simpan" },
  { beat: "ctaFollow", kind: "follow", jp: "フォロー", id: "Follow" },
  {
    beat: "ctaComment",
    kind: "comment",
    jp: "コメント",
    jpExtra: (
      <span style={{ fontSize: 60, color: BRAND.ink }}>
        {" "}
        <span style={{ color: O }}>A</span> か <span style={{ color: O }}>B</span>？
      </span>
    ),
    id: "Jawab di komentar",
  },
];

const CtaRow: React.FC<{ row: (typeof CTA_ROWS)[number]; at: number; until: number }> = ({ row, at, until }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 14);
  const on = frame >= at && frame < until;
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  const lit = on ? glow : Math.max(0, 1 - off);
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{ ...rise(t, 0, 110), display: "flex", alignItems: "center", gap: 34, padding: "22px 34px", scale: String(1 + 0.02 * lit) }}
    >
      <div style={{ width: 176, height: 176, borderRadius: 88, background: "#FFF0E6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <CtaIcon kind={row.kind} size={130} />
      </div>
      <div>
        <div style={{ fontSize: 80, fontWeight: 900, color: O, lineHeight: 1.3 }}>
          <Jp text={row.jp} kanaColor={BRAND.ink} />
          {row.jpExtra}
        </div>
        <div style={{ fontSize: 56, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>{row.id}</div>
      </div>
    </Card>
  );
};

const Cta: React.FC = () => {
  const b = useBeat();
  const logo = useSpringAt(T_FRAMES - 6, 14);
  const ats = CTA_ROWS.map((r) => b(r.beat));
  return (
    <AbsoluteFill>
      <Box top={206} style={popIn(logo, 0.6)}>
        <Img src={staticFile("TB_logo_horizontal.png")} style={{ width: 470 }} />
      </Box>
      <div style={{ position: "absolute", top: 384, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 38 }}>
        {CTA_ROWS.map((r, i) => (
          <CtaRow key={r.beat} row={r} at={ats[i]} until={ats[i + 1] ?? 1e9} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Penutup ----------
const Outro: React.FC = () => {
  const t = useSpringAt(T_FRAMES - 4, 12);
  const line = useSpringAt(T_FRAMES + 8);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ marginTop: -180, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <Img src={staticFile("TB_logo_horizontal.png")} style={{ width: 820, ...popIn(t, 0.7) }} />
        <div style={{ height: 12, width: 520 * line, borderRadius: 6, background: `linear-gradient(90deg, ${O}, ${OD})` }} />
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<SceneId, React.FC> = {
  cover: Cover,
  hook: Hook,
  title: Title,
  model: Model,
  phases: Phases,
  organs: Organs,
  recap: Recap,
  quiz: Quiz,
  cta: Cta,
  outro: Outro,
};

// ---------- overlays ----------
const Music: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  // music.wav (170 s) is longer than the video, so the 3.5 s fade-out ends with the video (under the logo).
  const end = Math.min(durationInFrames, Math.floor(MUSIC_SEC * fps)) - 1;
  return (
    <Audio
      name="Musik latar"
      src={staticFile(MUSIC_SRC)}
      volume={interpolate(frame, [0, 0.5 * fps, end - 3.5 * fps, end], [0, 0.23, 0.23, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
    />
  );
};

const Header: React.FC<{ outroAt: number }> = ({ outroAt }) => {
  const frame = useCurrentFrame();
  const hide = interpolate(frame, [outroAt - T_FRAMES, outroAt - T_FRAMES / 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (hide <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: hide }}>
      <SeriesHeader series={SERIES} stars={STARS} progress={frame / outroAt} />
    </AbsoluteFill>
  );
};

// ---------- composition ----------
export const Video42: React.FC<Video42Props> = ({ captions, pages }) => {
  const { fps } = useVideoConfig();
  const tl = useMemo(() => buildTimeline(captions), [captions]);
  const layout = useMemo(() => sequenceLayout(tl), [tl]);
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.bg, fontFamily: FONT }}>
      <MateriBg />
      <TransitionSeries name="Adegan">
        {layout.map((seq, i) => {
          const C = SCENES[seq.id];
          const items = [];
          if (i > 0) {
            items.push(
              ENTER_WITH[seq.id] === "slide" ? (
                <TransitionSeries.Transition key={`t-${seq.id}`} presentation={slide({ direction: "from-right" })} timing={TRANSITION} />
              ) : (
                <TransitionSeries.Transition key={`t-${seq.id}`} presentation={riseFade()} timing={TRANSITION} />
              ),
            );
          }
          items.push(
            <TransitionSeries.Sequence key={seq.id} name={seq.id} durationInFrames={seq.durationInFrames}>
              <SceneCtx.Provider value={{ tl, from: seq.from }}>
                <C />
              </SceneCtx.Provider>
            </TransitionSeries.Sequence>,
          );
          return items;
        })}
      </TransitionSeries>
      <Header outroAt={tl.sceneAt.outro} />
      <WordSubtitle pages={pages} terms={JP_TERMS} />
      <Audio name="Narasi" src={staticFile(VO_SRC)} from={VO_OFFSET * fps} />
      <Music />
    </AbsoluteFill>
  );
};
