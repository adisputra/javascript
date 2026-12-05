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
import { CentralIcon, CrossFigure, Face44, Icon44, PeripheralIcon, type IconKind } from "./Icons44";
import { OrganImg, OrganLabel } from "../components/materi/OrganImg";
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
  type Video44Props,
} from "./timeline";

// Video 44 · 人体の構造と機能⑦ · 脳と神経 (★★★, kuis B). Same structure as video 43.
const SERIES = "[人体|じんたい]の[構造|こうぞう]と[機能|きのう]⑦";
const STARS = 3;
/** Romaji in the narration (screen spelling), tinted in the subtitle. */
const JP_TERMS = [
  "jintai no kouzou to kinou",
  "nou to shinkei",
  "chuusuu shinkei",
  "Chuusuu shinkei",
  "masshou shinkei",
  "Masshou shinkei",
  "sekizui shinkei",
  "sekizui",
  "noushinkei",
  "Dainou",
  "Zentouyou",
  "Touchouyou",
  "Sokutouyou",
  "Koutouyou",
  "Shounou",
  "Noukan",
  "chuunou",
  "kyou",
  "enzui",
  "Enzui",
  "Jiritsu shinkei",
  "shishoukabu",
  "koukan shinkei",
  "Koukan shinkei",
  "fukukoukan shinkei",
  "Fukukoukan shinkei",
  "Yamada-san",
];

const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const ACT = "#FFB07A";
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

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { nerves: "slide", auto: "slide", quiz: "slide" };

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
      <Jp text="[呼吸|こきゅう]や[心臓|しんぞう]の[動|うご]きを" kanaColor={O} />
    </div>
    <div style={{ color: O }}>
      <Jp text="[調整|ちょうせい]するのは[脳|のう]のどこ？" kanaColor={BRAND.ink} />
    </div>
  </>
);

const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={206}>
      <Row gap={18}>
        <Tag bg={O} size={50}>
          #44
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Bagian 7
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 52, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={`${SERIES} [脳|のう]と[神経|しんけい]`} kanaColor={BRAND.ink} />
    </Box>
    <Box top={440} style={{ fontSize: 66, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <HookQuestion />
    </Box>
    <Box top={680}>
      <Row>
        <OrganImg name="brain_lobes" width={600}>{(p) => <QBadge at={p(...LOBE_TO.stem)} q={1} />}</OrganImg>
      </Row>
    </Box>
    <Box top={1190} style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
      Otak bagian mana yang mengatur
      <br />
      <span style={{ color: O }}>napas &amp; detak jantung?</span>
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const art = useSpringAt(0, 14);
  const mana = useSpringAt(b("hkMana") - 4, 12);
  const cur = frame >= b("hkMana") - 3 ? 3 : frame >= b("hkBatang") - 3 ? 2 : frame >= b("hkKecil") - 3 ? 1 : 0;
  const hl: Record<string, number> = cur === 0 ? { cerebrum: 1 } : cur === 1 ? { cbl: 1 } : cur === 2 ? { stem: 1 } : {};
  const q = cur === 3 ? 1 : 0;
  return (
    <AbsoluteFill>
      <Box top={200} style={popIn(art, 0.8)}>
        <Row>
          <OrganImg name="brain_lobes" width={640} hl={hl}>
            {(p) => <QBadge at={p(...LOBE_TO.stem)} q={q} />}
          </OrganImg>
        </Row>
      </Box>
      <Box top={720} style={{ fontSize: 64, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap", ...popIn(Math.max(0.35, mana), 0.85) }}>
        <HookQuestion />
      </Box>
      <Box top={960} style={{ ...rise(mana, 14), fontSize: 36, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3, whiteSpace: "nowrap" }}>
        Mana yang mengatur <span style={{ color: O }}>napas &amp; denyut jantung?</span>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Title (intro card) ----------
const Title: React.FC = () => {
  const b = useBeat();
  const bagian = useSpringAt(b("tiBagian") - 6, 12);
  const series = useSpringAt(b("tiJintai") - 6, 12);
  const card = useSpringAt(b("tiNou") - 8, 14);
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(Math.max(0.5, bagian), 0.6)}>
        <Row gap={18}>
          <Tag bg={O} size={50}>
            Bagian 7
          </Tag>
          <StarPill stars={STARS} size={44} />
        </Row>
      </Box>
      <Box top={340} style={{ ...rise(Math.max(0.5, series), 30), fontSize: 76, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={SERIES} kanaColor={BRAND.ink} />
      </Box>
      <Box top={480} style={{ ...rise(Math.max(0.5, series), 20), fontSize: 44, fontWeight: 900, color: BRAND.ink }}>
        Tubuh manusia ⑦
      </Box>
      <Box top={590}>
        <Card accent={O} style={{ ...rise(Math.max(0.35, card), 40), padding: "26px 60px 34px", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{ fontSize: 124, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="[脳|のう]と[神経|しんけい]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink }}>Otak &amp; saraf</div>
          <OrganImg name="brain_lobes" width={260} style={{ marginTop: 8 }} />
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3 · 神経は2つ ----------
const NerveCard: React.FC<{ kind: "c" | "p"; t: number; on: boolean; children: React.ReactNode }> = ({ kind, t, on, children }) => (
  <Card accent={on ? O : undefined} style={{ ...rise(Math.max(0.3, t), 40), width: 420, boxSizing: "border-box", padding: "16px 14px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, opacity: t > 0.5 ? 1 : 0.55 }}>
    {kind === "c" ? <CentralIcon height={250} on={on} /> : <PeripheralIcon height={250} on={on} />}
    {children}
  </Card>
);

const Nerves: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const chuu = useSpringAt(b("nvChuu") - 4, 14);
  const seki = useSpringAt(b("nvSeki") - 4, 14);
  const mas = useSpringAt(b("nvMas") - 4, 14);
  const nou = useSpringAt(b("nvNou") - 4, 14);
  const s31 = useSpringAt(b("nvSek31") - 4, 14);
  const isP = frame >= b("nvMas") - 3;
  const big: React.CSSProperties = { fontSize: 52, fontWeight: 900, lineHeight: 1.45, whiteSpace: "nowrap" };
  const id: React.CSSProperties = { fontSize: 28, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 };
  const line: React.CSSProperties = { fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" };
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={20} style={rise(head, 30)}>
          <span style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[神経|しんけい]は2つ" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>saraf dibagi dua</span>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 350, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", fontFamily: FONT }}>
        <NerveCard kind="c" t={chuu} on={!isP && chuu > 0.5}>
          <div style={{ ...big, color: O }}>
            <Jp text="[中枢神経|ちゅうすうしんけい]" kanaColor={BRAND.ink} />
          </div>
          <div style={id}>saraf pusat</div>
          <div style={{ ...line, ...rise(seki, 10), marginTop: 6 }}>
            <Jp text="[脳|のう]＋[脊髄|せきずい]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ ...id, ...rise(seki, 6), fontSize: 24, color: OD, textAlign: "center" }}>otak + sumsum tulang belakang</div>
        </NerveCard>
        <NerveCard kind="p" t={mas} on={isP}>
          <div style={{ ...big, color: OD }}>
            <Jp text="[末梢神経|まっしょうしんけい]" kanaColor={BRAND.ink} />
          </div>
          <div style={id}>saraf tepi</div>
          <div style={{ ...line, ...rise(nou, 10), marginTop: 6 }}>
            <Jp text="[脳神経|のうしんけい] 12[対|つい]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ ...line, ...rise(s31, 10) }}>
            <Jp text="[脊髄神経|せきずいしんけい] 31[対|つい]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ ...id, ...rise(s31, 6), fontSize: 24, color: OD }}>
            <Jp text="[対|つい] = pasang" kanaColor={BRAND.ink} />
          </div>
        </NerveCard>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4 · 大脳: 4 lobus ----------
const BR_W = 680;
/** brain_lobes.png faces RIGHT: green = frontal (right), blue = parietal (top), orange = temporal (bottom), purple = occipital (left). */
const LOBE_TO: Record<string, [number, number]> = { front: [640, 230], par: [330, 110], temp: [460, 380], occ: [100, 250], cbl: [190, 450], stem: [335, 515] };
const LOBE_AT: Record<string, [number, number]> = { front: [760, -40], par: [330, -60], temp: [600, 610], occ: [60, -40] };
/** "?" badge with an orange ring (one-directional fade-in, then hold). */
const QBadge: React.FC<{ at: [number, number]; q: number }> = ({ at, q }) =>
  q > 0.01 ? (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: Math.min(1, q) }} width={1} height={1}>
      <circle cx={at[0]} cy={at[1]} r={34} fill="#FFFFFF" stroke={O} strokeWidth={6} />
      <text x={at[0]} y={at[1] + 15} textAnchor="middle" fontSize={44} fontWeight={900} fill={OD} fontFamily="Noto Sans JP, sans-serif">
        ?
      </text>
    </svg>
  ) : null;
const LOBE_INFO: { p: "front" | "par" | "temp" | "occ"; beat: string; jp: string; fn: string; id: string; icons: IconKind[] }[] = [
  { p: "front", beat: "lbFront", jp: "[前頭葉|ぜんとうよう]", fn: "[体|からだ]を[自分|じぶん]の[意思|いし]で[動|うご]かす・[話|はな]す・[意欲|いよく]", id: "gerak sadar, bicara, kemauan", icons: ["hand", "talk"] },
  { p: "par", beat: "lbPar", jp: "[頭頂葉|とうちょうよう]", fn: "[触覚|しょっかく]・[痛|いた]み・[温度|おんど]", id: "raba, nyeri, suhu", icons: ["hand"] },
  { p: "temp", beat: "lbTemp", jp: "[側頭葉|そくとうよう]", fn: "[聴覚|ちょうかく]・[記憶|きおく]・[感情|かんじょう]・[言葉|ことば]の[理解|りかい]", id: "pendengaran, ingatan, emosi, memahami bahasa", icons: ["ear"] },
  { p: "occ", beat: "lbOcc", jp: "[後頭葉|こうとうよう]", fn: "[視覚|しかく]", id: "penglihatan", icons: ["eye"] },
];

const Lobes: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const empat = useSpringAt(b("lbEmpat") - 4, 14);
  const ats = LOBE_INFO.map((l) => b(l.beat));
  const cur = ats.reduce((c, a, i) => (frame >= a - 2 ? i : c), -1);
  const tIn = useSpringAt((cur >= 0 ? ats[cur] : 0) - 2, 14);
  const hl: Record<string, number> = cur >= 0 ? { [LOBE_INFO[cur].p]: Math.max(0.3, tIn) } : {};
  const L = cur >= 0 ? LOBE_INFO[cur] : null;
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={18} style={rise(head, 30)}>
          <span style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[大脳|だいのう]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 38, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>otak besar</span>
          <Tag bg={OD} size={36} style={{ ...popIn(Math.max(0.3, empat), 0.8), marginTop: 30, whiteSpace: "nowrap" }}>
            <Jp text="4つの[脳葉|のうよう]" kanaColor="#FFFFFF" /> · 4 lobus
          </Tag>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 400, left: SAFE.left + (SAFE_WIDTH - BR_W) / 2, width: BR_W, ...popIn(head, 0.92) }}>
        <OrganImg name="brain_lobes" width={BR_W} hl={hl}>
          {(p) =>
            LOBE_INFO.map((l, i) => <OrganLabel key={l.p} jp={l.jp} at={p(...LOBE_AT[l.p])} to={p(...LOBE_TO[l.p])} on={i === cur} size={30} />)
          }
        </OrganImg>
      </div>
      {L && (
        <Box key={cur} top={990} style={popIn(tIn, 0.85)}>
          <Card accent={O} style={{ display: "inline-flex", alignItems: "center", gap: 18, padding: "8px 26px 14px", maxWidth: SAFE_WIDTH, boxSizing: "border-box" }}>
            <div style={{ display: "flex", gap: 6 }}>
              {L.icons.map((k) => (
                <Icon44 key={k} kind={k} size={110} />
              ))}
            </div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 54, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
                <Jp text={L.jp} kanaColor={BRAND.ink} />
              </div>
              <div style={{ fontSize: cur === 0 ? 30 : 36, fontWeight: 900, color: BRAND.ink, lineHeight: 1.6, whiteSpace: "nowrap" }}>
                <Jp text={L.fn} kanaColor={BRAND.ink} />
              </div>
              <div style={{ fontSize: 27, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{L.id}</div>
            </div>
          </Card>
        </Box>
      )}
    </AbsoluteFill>
  );
};

// ---------- 5 · Silang kiri-kanan ----------
const CR_W = 450;
const CR_K = CR_W / 400;
const Cross: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const kiri = useSpringAt(b("crKiri") - 4, 14);
  const balik = useSpringAt(b("crBalik") - 4, 14);
  const a = prog(frame, b("crKanan") - 4, 24);
  const bb = prog(frame, b("crBalik") - 4, 24);
  return (
    <AbsoluteFill>
      <Box top={196} style={rise(head, 12)}>
        <Row>
          <SideLabels width={CR_W + 120} size={38} />
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 290, left: SAFE.left + (SAFE_WIDTH - CR_W) / 2, width: CR_W, ...popIn(head, 0.92) }}>
        <CrossFigure width={CR_W} a={a} b={bb} />
        <Label jp="[右|みぎ]の[脳|のう]" x={30} y={70} k={CR_K} on={bb > 0.5} size={28} />
        <Label jp="[左|ひだり]の[脳|のう]" x={370} y={70} k={CR_K} on={a > 0.5} size={28} />
      </div>
      <Box top={930}>
        <Card accent={O} style={{ display: "inline-block", padding: "6px 30px 14px", ...rise(Math.max(0.3, kiri), 20) }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[体|からだ]の[右側|みぎがわ]は" kanaColor={BRAND.ink} />
            <span style={{ color: O }}>
              <Jp text="[左|ひだり]の[脳|のう]" kanaColor={BRAND.ink} />
            </span>
            、
          </div>
          <div style={{ ...rise(balik, 10), fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[左側|ひだりがわ]は" kanaColor={BRAND.ink} />
            <span style={{ color: OD }}>
              <Jp text="[右|みぎ]の[脳|のう]" kanaColor={BRAND.ink} />
            </span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.25 }}>Gerak &amp; rasa tubuh kanan diatur otak kiri, dan sebaliknya</div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 6 · 小脳 ----------
const Cerebellum: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 12);
  const sei = useSpringAt(b("cbSeimbang") - 4, 14);
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={20} style={rise(head, 30)}>
          <span style={{ fontSize: 92, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[小脳|しょうのう]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>otak kecil</span>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 380, left: SAFE.left + (SAFE_WIDTH - BR_W) / 2, width: BR_W, ...popIn(head, 0.92) }}>
        <OrganImg name="brain_lobes" width={BR_W} hl={{ cbl: Math.max(0.3, head) }}>
          {(p) => <OrganLabel jp="[小脳|しょうのう]" at={p(90, 620)} to={p(...LOBE_TO.cbl)} on size={34} />}
        </OrganImg>
      </div>
      <Box top={980} style={popIn(Math.max(0.3, sei), 0.85)}>
        <Card accent={O} style={{ display: "inline-flex", alignItems: "center", gap: 22, padding: "8px 30px 14px" }}>
          <Icon44 kind="walk" size={130} />
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
              バランス・<Jp text="[運動|うんどう]の[調整|ちょうせい]" kanaColor={BRAND.ink} />
            </div>
            <div style={{ fontSize: 30, fontWeight: 900, color: OD }}>keseimbangan &amp; kelancaran gerak</div>
          </div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 7 · 脳幹: 中脳・橋・延髄 ----------
/** brain_sagittal.png faces RIGHT (cerebellum bottom-left). Midbrain / pons / medulla along the stem. */
const SAG_W = 600;
const STEM_TO: Record<string, [number, number]> = { mid: [262, 266], pons: [272, 322], med: [242, 425] };
const STEM_AT: Record<string, [number, number]> = { mid: [450, 300], pons: [450, 372], med: [420, 452] };
const STEM: { p: string; beat: string; jp: string }[] = [
  { p: "mid", beat: "stChuu", jp: "[中脳|ちゅうのう]" },
  { p: "pons", beat: "stKyou", jp: "[橋|きょう]" },
  { p: "med", beat: "stEn", jp: "[延髄|えんずい]" },
];
const STEM_FN: { beat: string; kind: IconKind; jp: string; id: string }[] = [
  { beat: "stNapas", kind: "lungs", jp: "[呼吸|こきゅう]", id: "napas" },
  { beat: "stJantung", kind: "heart", jp: "[心拍|しんぱく]", id: "detak jantung" },
  { beat: "stMenelan", kind: "throat", jp: "[飲|の]み[込|こ]みの[反射|はんしゃ]", id: "refleks menelan" },
];
const Stem: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const en2 = useSpringAt(b("stEn2") - 4, 14);
  const ats = STEM.map((s) => b(s.beat));
  const cur = ats.reduce((c, a, i) => (frame >= a - 3 ? i : c), -1);
  const hl: Record<string, number> = cur < 0 ? { stem: 1 } : { [STEM[cur].p]: 1 };
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={20} style={rise(head, 30)}>
          <span style={{ fontSize: 88, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[脳幹|のうかん]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>batang otak</span>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 330, left: SAFE.left + (SAFE_WIDTH - SAG_W) / 2 - 40, width: SAG_W, ...popIn(head, 0.92) }}>
        <OrganImg name="brain_sagittal" width={SAG_W} hl={hl}>
          {(p) =>
            STEM.map((s, i) => (
              <OrganLabel key={s.p} jp={s.jp} at={p(...STEM_AT[s.p])} to={p(...STEM_TO[s.p])} on={i === cur} show={frame >= ats[i] - 4 ? 1 : 0} size={i === 2 ? 34 : 30} />
            ))
          }
        </OrganImg>
      </div>
      <Box top={920} style={rise(Math.max(0.25, en2), 16)}>
        <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <span style={{ color: O }}>
            <Jp text="[延髄|えんずい]" kanaColor={BRAND.ink} />
          </span>
          ：<Jp text="[呼吸|こきゅう]・[心拍|しんぱく]の[中枢|ちゅうすう]" kanaColor={BRAND.ink} />
        </div>
      </Box>
      <div style={{ position: "absolute", top: 1030, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "center", gap: 18, fontFamily: FONT }}>
        {STEM_FN.map((f) => (
          <StemFn key={f.beat} f={f} at={b(f.beat)} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
const StemFn: React.FC<{ f: (typeof STEM_FN)[number]; at: number }> = ({ f, at }) => {
  const t = useSpringAt(at - 4, 12);
  return (
    <div style={{ ...popIn(t, 0.6), display: "flex", flexDirection: "column", alignItems: "center", width: 270 }}>
      <Icon44 kind={f.kind} size={130} />
      <div style={{ fontSize: 34, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={f.jp} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: OD }}>{f.id}</div>
    </div>
  );
};

// ---------- 8 · 自律神経 ----------
const ORGANS: IconKind[] = ["heart", "lungs", "stomach", "bladder"];
const Auto: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 12);
  const organ = useSpringAt(b("auOrgan") - 4, 14);
  const pusat = useSpringAt(b("auPusat") - 4, 14);
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={20} style={rise(head, 30)}>
          <span style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[自律神経|じりつしんけい]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>saraf otonom</span>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 400, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "center", gap: 20, ...rise(Math.max(0.3, organ), 20) }}>
        {ORGANS.map((k) => (
          <Icon44 key={k} kind={k} size={170} />
        ))}
      </div>
      <Box top={610} style={rise(Math.max(0.3, organ), 12)}>
        <div style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text="[意識|いしき]しなくても" kanaColor={BRAND.ink} />
          <span style={{ color: O }}>
            <Jp text="[内臓|ないぞう]" kanaColor={BRAND.ink} />
          </span>
          <Jp text="を[調整|ちょうせい]" kanaColor={BRAND.ink} />
        </div>
        <div style={{ fontSize: 30, fontWeight: 900, color: OD }}>mengatur organ dalam tanpa disadari</div>
      </Box>
      <div style={{ position: "absolute", top: 800, left: SAFE.left, width: SAFE_WIDTH, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: FONT, ...popIn(Math.max(0.2, pusat), 0.85) }}>
        <OrganImg name="brain_sagittal" width={330} hl={{ hypo: pusat }} />
        <Card accent={pusat > 0.5 ? O : undefined} style={{ padding: "6px 24px 12px" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[中枢|ちゅうすう]＝" kanaColor={BRAND.ink} />
            <span style={{ color: O }}>
              <Jp text="[視床下部|ししょうかぶ]" kanaColor={BRAND.ink} />
            </span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: OD }}>pusatnya</div>
        </Card>
      </div>
      <Box top={1190} style={{ ...rise(head, 6), fontSize: 26, fontWeight: 900, color: BRAND.muted, lineHeight: 1.6, whiteSpace: "nowrap" }}>
        <Jp text="（[体性神経|たいせいしんけい]：[意識|いしき]して[動|うご]かす・[感|かん]じる）" kanaColor={BRAND.muted} /> gerak sadar &amp; rasa
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 9 · 交感 vs 副交感 ----------
const Balance: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 12);
  const kou = useSpringAt(b("baKou") - 4, 14);
  const fuku = useSpringAt(b("baFuku") - 4, 14);
  const side = (kind: "tense" | "calm", t: number) => {
    const isK = kind === "tense";
    return (
      <div style={{ ...popIn(Math.max(0.25, t), 0.7), width: 420, display: "flex", flexDirection: "column", alignItems: "center", opacity: t > 0.5 ? 1 : 0.45 }}>
        <Face44 kind={kind} size={200} />
        <div style={{ fontSize: 46, fontWeight: 900, color: isK ? O : OD, lineHeight: 1.5, whiteSpace: "nowrap", marginTop: 6 }}>
          <Jp text={isK ? "[交感神経|こうかんしんけい]" : "[副交感神経|ふくこうかんしんけい]"} kanaColor={BRAND.ink} />
        </div>
        <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          ＝{isK ? <Jp text="[緊張|きんちょう]" kanaColor={BRAND.ink} /> : "リラックス"}
        </div>
        <div style={{ fontSize: 30, fontWeight: 900, color: OD }}>{isK ? "tegang" : "rileks"}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={20} style={rise(head, 30)}>
          <span style={{ fontSize: 76, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[自律神経|じりつしんけい]は2つ" kanaColor={BRAND.ink} />
          </span>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 360, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", fontFamily: FONT }}>
        {side("tense", kou)}
        {side("calm", fuku)}
      </div>
      <Box top={830} style={rise(head, 10)}>
        <svg viewBox="0 0 800 120" width={760} height={114}>
          <path d="M40 40 H760" stroke={BRAND.ink} strokeWidth={14} strokeLinecap="round" />
          <path d="M400 46 L350 112 H450 Z" fill={OD} stroke={BRAND.ink} strokeWidth={6} strokeLinejoin="round" />
        </svg>
      </Box>
      <Box top={980} style={popIn(head, 0.85)}>
        <Card accent={O} style={{ display: "inline-flex", alignItems: "center", gap: 16, padding: "6px 30px 12px", whiteSpace: "nowrap" }}>
          <span style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55 }}>
            <Jp text="[反対|はんたい]に[働|はたら]く" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 32, fontWeight: 900, color: OD }}>bekerja berlawanan</span>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 10 · Tabel 交感 | 副交感 ----------
const TABLE: { beat: string; jp: string; id: string; k: [string, string]; p: [string, string] }[] = [
  { beat: "tbHeart", jp: "[心拍|しんぱく]", id: "detak jantung", k: ["↑ [速|はや]く", "cepat"], p: ["↓ ゆっくり", "lambat"] },
  { beat: "tbBP", jp: "[血圧|けつあつ]", id: "tekanan darah", k: ["↑", "naik"], p: ["↓", "turun"] },
  { beat: "tbBreath", jp: "[呼吸|こきゅう]", id: "napas", k: ["[浅|あさ]く[速|はや]い", "dangkal, cepat"], p: ["[深|ふか]くゆっくり", "dalam, lambat"] },
  { beat: "tbAir", jp: "[気道|きどう]", id: "saluran napas", k: ["[広|ひろ]がる", "melebar"], p: ["[狭|せま]くなる", "menyempit"] },
  { beat: "tbPupil", jp: "[瞳孔|どうこう]", id: "pupil", k: ["[散大|さんだい]", "melebar"], p: ["[縮小|しゅくしょう]", "mengecil"] },
  { beat: "tbDig", jp: "[消化|しょうか]", id: "pencernaan", k: ["[抑|おさ]える", "ditahan"], p: ["[促|うなが]す", "didorong"] },
  { beat: "tbUrine", jp: "[排尿|はいにょう]", id: "buang air kecil", k: ["[抑|おさ]える", "ditahan"], p: ["[促|うなが]す", "didorong"] },
];
const Table: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const para = useSpringAt(b("tbPara") - 4, 14);
  const ats = TABLE.map((r) => b(r.beat));
  const cur = ats.reduce((c, a, i) => (frame >= a - 3 ? i : c), -1);
  const paraOn = frame >= b("tbPara") - 4;
  const cell = (txt: [string, string], on: boolean, color: string, t: number) => (
    <div style={{ flex: 1, textAlign: "center", opacity: 0.12 + 0.88 * t, background: on ? (color === O ? "#FFE7D2" : "#F1E9E3") : "transparent", borderRadius: 14, padding: "0 4px 4px" }}>
      <div style={{ fontSize: 36, fontWeight: 900, color, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={txt[0]} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 22, fontWeight: 900, color: BRAND.ink, lineHeight: 1.1 }}>{txt[1]}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 196, left: SAFE.left, width: SAFE_WIDTH, fontFamily: FONT, ...rise(head, 20) }}>
        <div style={{ display: "flex", gap: 10, alignItems: "stretch", marginBottom: 8 }}>
          <div style={{ width: 250 }} />
          <div style={{ flex: 1, background: O, borderRadius: 18, textAlign: "center", padding: "0 0 6px", fontSize: 40, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.6 }}>
            <Jp text="[交感|こうかん]" kanaColor="#FFFFFF" />
            <div style={{ fontSize: 22, lineHeight: 1 }}>tegang</div>
          </div>
          <div style={{ flex: 1, background: GREY44, borderRadius: 18, textAlign: "center", padding: "0 0 6px", fontSize: 40, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.6, opacity: 0.4 + 0.6 * para }}>
            <Jp text="[副交感|ふくこうかん]" kanaColor="#FFFFFF" />
            <div style={{ fontSize: 22, lineHeight: 1 }}>rileks</div>
          </div>
        </div>
        {TABLE.map((r, i) => (
          <TableRow key={r.beat} r={r} at={ats[i]} lit={i === cur && !paraOn} cell={cell} paraOn={paraOn} para={para} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
const GREY44 = "#6B635D";
const TableRow: React.FC<{
  r: (typeof TABLE)[number];
  at: number;
  lit: boolean;
  paraOn: boolean;
  para: number;
  cell: (txt: [string, string], on: boolean, color: string, t: number) => React.ReactNode;
}> = ({ r, at, lit, paraOn, para, cell }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "center", borderTop: "4px dashed #F3DFD0", padding: "6px 0", background: lit ? "rgba(232,89,12,0.08)" : "transparent", borderRadius: 12 }}>
      <div style={{ width: 250, textAlign: "left", paddingLeft: 8 }}>
        <div style={{ fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text={r.jp} kanaColor={BRAND.ink} />
        </div>
        <div style={{ fontSize: 22, fontWeight: 900, color: OD, lineHeight: 1.1 }}>{r.id}</div>
      </div>
      {cell(r.k, lit, O, t)}
      {cell(r.p, paraOn, GREY44, para)}
    </div>
  );
};

// ---------- 11 · 覚えよう ----------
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
  const r1 = useSpringAt(Math.min(b("rc1") - 3, 6));
  const r2 = useSpringAt(b("rc2") - 3);
  const r3 = useSpringAt(b("rc3") - 3);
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
      <Box top={430}>
        <Card accent={O} style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 18 }}>
          <RecapRow n={1} t={r1} id="Saraf pusat: otak + sumsum tulang belakang">
            <div style={recapLine(46)}>
              <span style={{ color: O }}>
                <Jp text="[中枢神経|ちゅうすうしんけい]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="＝[脳|のう]＋[脊髄|せきずい]" kanaColor={O} />
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={2} t={r2} bg={OD} id="pusat napas & detak jantung">
            <div style={recapLine(46)}>
              <span style={{ color: O }}>
                <Jp text="[延髄|えんずい]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="＝[呼吸|こきゅう]と[心拍|しんぱく]の[中枢|ちゅうすう]" kanaColor={O} />
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={3} t={r3} id="simpatis: tegang · parasimpatis: rileks">
            <div style={recapLine(46)}>
              <span style={{ color: O }}>
                <Jp text="[交感|こうかん]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="＝[緊張|きんちょう]、" kanaColor={O} />
            </div>
            <div style={recapLine(46)}>
              <span style={{ color: OD }}>
                <Jp text="[副交感|ふくこうかん]" kanaColor={BRAND.ink} />
              </span>
              ＝リラックス
            </div>
          </RecapRow>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 12–13 · Kuis (answer NOT revealed, both options the same colour) ----------
const Option: React.FC<{ t: number; letter: string; jp: string; id: React.ReactNode; size?: number }> = ({ t, letter, jp, id, size = 58 }) => (
  <Card accent={O} style={{ ...rise(t, 0, 90), padding: "8px 26px 14px", display: "flex", alignItems: "center", gap: 20, textAlign: "left" }}>
    <NumBadge n={letter} size={76} bg={O} />
    <div>
      <div style={{ fontSize: size, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 32, fontWeight: 900, color: OD, lineHeight: 1.15 }}>{id}</div>
    </div>
  </Card>
);

const Quiz: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const tag = useSpringAt(0, 10);
  const scene = useSpringAt(Math.min(4, b("qzYamada") - 4));
  const ask = useSpringAt(b("qzAsk") - 3);
  const a = useSpringAt(b("qzA"), 14);
  const bb = useSpringAt(b("qzB"), 14);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  const K = O;
  const beat = 1 + 0.08 * Math.max(0, Math.sin(frame * 0.5));
  const jpLine: React.CSSProperties = { fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.6, whiteSpace: "nowrap", textAlign: "left" };
  const idLine: React.CSSProperties = { fontSize: 29, fontWeight: 900, color: BRAND.ink, lineHeight: 1.35 };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 186, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 16, fontFamily: FONT }}>
        <div style={{ textAlign: "center", ...popIn(tag, 0.5) }}>
          <Tag bg={OD} size={46}>
            クイズ
          </Tag>
        </div>
        <Card style={{ ...rise(scene, 40), padding: "14px 24px 18px", display: "flex", flexDirection: "column", gap: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ ...popIn(scene, 0.6), position: "relative" }}>
              <Avatar size={140} upset />
              <div style={{ position: "absolute", right: -18, bottom: -6, scale: String(beat) }}>
                <Icon44 kind="heart" size={64} />
              </div>
            </div>
            <div>
              <div style={jpLine}>
                <span style={{ color: OD }}>
                  <Jp text="[山田|やまだ]さん" kanaColor={BRAND.ink} />
                </span>
                <Jp text="は[試験|しけん]の[前|まえ]に" kanaColor={K} />
              </div>
              <div style={jpLine}>
                <Jp text="[緊張|きんちょう]して、[胸|むね]がドキドキ。" kanaColor={K} />
              </div>
            </div>
          </div>
          <div style={{ ...jpLine, ...rise(ask, 12), textAlign: "center", marginTop: 4 }}>
            <span style={{ color: O }}>
              <Jp text="[瞳孔|どうこう]と[気道|きどう]" kanaColor={BRAND.ink} />
            </span>
            はどうなる？
          </div>
          <div style={{ ...rise(scene, 12), alignSelf: "stretch", marginTop: 6, background: "#FFF3EA", borderRadius: 20, padding: "8px 18px 10px", textAlign: "left" }}>
            <div style={idLine}>
              <Jp text="[山田|やまだ]さん" kanaColor={BRAND.ink} /> gugup sebelum ujian, jantungnya berdebar.
            </div>
            <div style={{ ...idLine, ...rise(ask, 6) }}>Apa yang terjadi pada pupil &amp; saluran napasnya?</div>
          </div>
        </Card>
        <Option t={a} letter="A" jp="[瞳孔|どうこう]が[広|ひろ]がる・[気道|きどう]が[狭|せま]くなる" id="pupil melebar, saluran napas menyempit" size={48} />
        <Option t={bb} letter="B" jp="[瞳孔|どうこう]が[広|ひろ]がる・[気道|きどう]が[広|ひろ]がる" id="pupil melebar, saluran napas melebar" size={48} />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center", marginTop: 4 }}>
          <Tag bg={BRAND.ink} size={46}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 14 · CTA (same as video 33–43) ----------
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
        <div style={{ fontSize: 24, fontWeight: 700, color: "#6B5E57", opacity: t, whiteSpace: "nowrap" }}>Ilustrasi organ: Servier Medical Art, CC BY-SA 3.0</div>
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<SceneId, React.FC> = {
  cover: Cover,
  hook: Hook,
  title: Title,
  nerves: Nerves,
  lobes: Lobes,
  cross: Cross,
  cerebellum: Cerebellum,
  stem: Stem,
  auto: Auto,
  balance: Balance,
  table: Table,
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
export const Video44: React.FC<Video44Props> = ({ captions, pages }) => {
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
