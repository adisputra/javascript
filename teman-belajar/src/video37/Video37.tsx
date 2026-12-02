import React, { createContext, useContext, useMemo } from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { SeriesHeader, StarPill } from "../components/materi/Header";
import { WordSubtitle } from "../components/materi/WordSubtitle";
import { Card, Mark, MateriBg, NumBadge, SAFE, SAFE_WIDTH, Tag } from "../components/materi/ui";
import { CtaIcon } from "../components/materi/Icons";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { CalendarIcon, Carer, Elder, GreyCross, KeyIcon, StylePerson, WindowArt, type KeyKind } from "./Icons37";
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
  type Video37Props,
} from "./timeline";

const SERIES = "コミュニケーション[技術|ぎじゅつ]②";
const STARS = 3;
/** Romaji in the narration, tinted in the subtitle. */
const JP_TERMS = [
  "komyunikeeshon gijutsu",
  "johari no mado",
  "kaihou no mado",
  "mouten no mado",
  "himitsu no mado",
  "michi no mado",
  "jiko kaiji",
  "asaatibu",
  "kougekigata",
  "ukemigata",
  "seijitsu",
  "sotchoku",
  "taitou",
  "jiko sekinin",
  "taijin kyori",
  "missetsu kyori",
  "kojinteki kyori",
  "shakaiteki kyori",
  "koushuu kyori",
  "Tanaka-san",
];

const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const RED = BRAND.red;
const GREY = "#868E96";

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

/** Big term heading with a number badge (①②③). */
const TermHead: React.FC<{ n?: string; t: number; jp: string; size?: number; color?: string; badge?: string }> = ({ n, t, jp, size = 84, color = O, badge = OD }) => (
  <Row gap={18} style={{ ...popIn(t, 0.7) }}>
    {n && <NumBadge n={n} size={size * 1.02} bg={badge} />}
    <span style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1.42, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={BRAND.ink} />
    </span>
  </Row>
);

/** Speech bubble (div, so Japanese text with furigana fits). Tail at the bottom-left or bottom-right. */
const Bubble: React.FC<{
  children: React.ReactNode;
  border?: string;
  bg?: string;
  tail?: "left" | "right" | "none";
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, border = O, bg = "#FFFFFF", tail = "left", size = 60, style }) => (
  <div
    style={{
      position: "relative",
      display: "inline-block",
      background: bg,
      border: `6px solid ${border}`,
      borderRadius: 40,
      padding: `${size * 0.12}px ${size * 0.5}px ${size * 0.2}px`,
      fontSize: size,
      fontWeight: 900,
      color: BRAND.ink,
      lineHeight: 1.5,
      whiteSpace: "nowrap",
      boxShadow: "0 10px 0 rgba(120,60,20,0.08)",
      fontFamily: FONT,
      ...style,
    }}
  >
    {children}
    {tail !== "none" && (
      <svg
        width={44}
        height={36}
        viewBox="0 0 44 36"
        style={{ position: "absolute", bottom: -32, [tail === "left" ? "left" : "right"]: 56, overflow: "visible" }}
      >
        <path d={tail === "left" ? "M4 0 L8 32 L36 0" : "M8 0 L36 32 L40 0"} fill={bg} stroke={border} strokeWidth={6} strokeLinejoin="round" />
        <rect x={0} y={-8} width={44} height={8} fill={bg} />
      </svg>
    )}
  </div>
);

const DownArrow: React.FC<{ t: number; size?: number }> = ({ t, size = 90 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ ...popIn(t, 0.5), overflow: "visible" }}>
    <path d="M50 8 V70 M22 46 L50 80 L78 46" fill="none" stroke={O} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- custom transition: soft rise + fade (same as video 33–36) ----------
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

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { johari: "slide", assert: "slide", taijin: "slide", quiz: "slide" };

/** "2m" with メートル over the m; a small gap keeps メートル apart from the next reading. */
const TwoM: React.FC<{ kanaColor: string }> = ({ kanaColor }) => (
  <>
    2
    <span style={{ marginRight: "0.14em" }}>
      <Jp text="[m|メートル]" kanaColor={kanaColor} />
    </span>
  </>
);

/** Caregiver ── 2m ── elder. `p` grows the measuring arrow (0..1). */
const DistanceArt: React.FC<{ person?: number; gap?: number; p?: number; label?: number }> = ({ person = 200, gap = 320, p = 1, label = 1 }) => (
  <Row gap={0} style={{ alignItems: "flex-end" }}>
    <Carer size={person} />
    <div style={{ width: gap, position: "relative", height: person, flexShrink: 0 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: person * 0.2, textAlign: "center", ...popIn(label, 0.5) }}>
        <Tag bg={OD} size={46}>
          2m
        </Tag>
      </div>
      <svg width={gap} height={60} viewBox={`0 0 ${gap} 60`} style={{ position: "absolute", left: 0, top: person * 0.58, overflow: "visible" }}>
        <g opacity={p > 0.02 ? 1 : 0}>
          <path d={`M${gap / 2 - (gap / 2 - 16) * p} 30 H${gap / 2 + (gap / 2 - 16) * p}`} stroke={O} strokeWidth={9} strokeLinecap="round" />
          <path
            d={`M${gap / 2 - (gap / 2 - 16) * p + 18} 14 L${gap / 2 - (gap / 2 - 16) * p} 30 L${gap / 2 - (gap / 2 - 16) * p + 18} 46`}
            fill="none"
            stroke={O}
            strokeWidth={9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M${gap / 2 + (gap / 2 - 16) * p - 18} 14 L${gap / 2 + (gap / 2 - 16) * p} 30 L${gap / 2 + (gap / 2 - 16) * p - 18} 46`}
            fill="none"
            stroke={O}
            strokeWidth={9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
    <Elder size={person} mood="calm" />
  </Row>
);

// ---------- 0 · Cover (frame 0 = sampul, teks adegan 1) ----------
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={206}>
      <Row gap={18}>
        <Tag bg={O} size={50}>
          #37
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Bagian 2
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 60, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={SERIES} kanaColor={BRAND.ink} />
    </Box>
    <Box top={450} style={{ fontSize: 108, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
      <TwoM kanaColor={BRAND.ink} />
      <Jp text={"[離|はな]れて\n[話|はな]しかける…"} kanaColor={BRAND.ink} />
    </Box>
    <Box top={790}>
      <Bubble size={78} border={O} tail="left">
        <Jp text="[遠|とお]すぎる？" kanaColor={O} />
      </Bubble>
    </Box>
    <Box top={985}>
      <DistanceArt person={170} gap={300} />
    </Box>
    <Box top={1196} style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text="ジョハリの[窓|まど]・アサーティブ・[対人距離|たいじんきょり]" kanaColor={O} />
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const art = useSpringAt(0, 14);
  const p = useSpringAt(b("hkJarak") - 4, 200, 18);
  const terlalu = useSpringAt(b("hkTerlalu") - 4, 11);
  const pas = useSpringAt(b("hkPas") - 3);
  const ujian = useSpringAt(b("hkUjian") - 4, 12);
  return (
    <AbsoluteFill>
      <Box top={230} style={popIn(art, 0.6)}>
        <DistanceArt person={210} gap={360} p={p} label={p} />
      </Box>
      <Box top={520} style={{ ...rise(head, 30), fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <TwoM kanaColor={BRAND.ink} />
        <Jp text="[離|はな]れて[話|はな]しかける…" kanaColor={BRAND.ink} />
      </Box>
      <Box top={676} style={{ ...rise(head, 20), fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        Mengajak lansia mengobrol
        <br />
        dari jarak <span style={{ color: O }}>2 meter</span>
      </Box>
      <Box top={840} style={popIn(terlalu, 0.5)}>
        <Bubble size={92} border={O} tail="left">
          <Jp text="[遠|とお]すぎる？" kanaColor={O} />
        </Bubble>
      </Box>
      <Box top={1050} style={{ ...rise(terlalu, 20), fontSize: 52, fontWeight: 900, color: BRAND.ink }}>
        Terlalu jauh, <span style={{ ...rise(pas, 10), display: "inline-block", color: O }}>atau sudah pas?</span>
      </Box>
      <Box top={1150} style={popIn(ujian, 0.6)}>
        <Tag bg={BRAND.ink} size={46}>
          Bisa keluar di <span style={{ color: "#FFC078" }}>ujian!</span>
        </Tag>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Title ----------
const TOPICS: { n: string; jp: string; id: string; bg: string }[] = [
  { n: "1", jp: "ジョハリの[窓|まど]", id: "Jendela Johari", bg: O },
  { n: "2", jp: "アサーティブ", id: "Asertif", bg: OD },
  { n: "3", jp: "[対人距離|たいじんきょり]", id: "Jarak bicara", bg: O },
];

const TopicRow: React.FC<{ at: number; t: (typeof TOPICS)[number] }> = ({ at, t }) => {
  const s = useSpringAt(at, 14);
  return (
    <div style={{ ...rise(s, 0, 90), display: "flex", alignItems: "center", gap: 24, textAlign: "left" }}>
      <NumBadge n={t.n} size={86} bg={t.bg} />
      <div>
        <div style={{ fontSize: 74, fontWeight: 900, color: t.bg, lineHeight: 1.45, whiteSpace: "nowrap" }}>
          <Jp text={t.jp} kanaColor={BRAND.ink} />
        </div>
        <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.15 }}>{t.id}</div>
      </div>
    </div>
  );
};

const Title: React.FC = () => {
  const b = useBeat();
  const bagian = useSpringAt(b("tiBagian") - 6, 12);
  const series = useSpringAt(b("tiKomyu") - 6, 12);
  const k = b("tiKomyu");
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(bagian, 0.6)}>
        <Tag bg={O} size={50}>
          Bagian 2
        </Tag>
      </Box>
      <Box top={320} style={{ ...rise(series, 30), fontSize: 70, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={SERIES} kanaColor={BRAND.ink} />
      </Box>
      <Box top={520}>
        <Card accent={O} style={{ padding: "30px 40px 34px", display: "inline-flex", flexDirection: "column", gap: 26 }}>
          {TOPICS.map((t, i) => (
            <TopicRow key={t.n} t={t} at={k + 4 + i * 7} />
          ))}
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3 · ① ジョハリの窓 ----------
const Johari: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const term = useSpringAt(b("jhTerm") - 4, 12);
  const diri = useSpringAt(b("jhDiri") - 4, 13);
  const empat = useSpringAt(b("jhEmpat") - 3, 12);
  const axis = useSpringAt(b("jhEmpat") + 12);
  const frame = useCurrentFrame();
  const lit = [0, 1, 2, 3].filter((i) => frame >= b("jhEmpat") + 2 + i * 4);
  return (
    <AbsoluteFill>
      <Box top={200}>
        <TermHead n="1" t={Math.max(head * 0.35, term)} jp="ジョハリの[窓|まど]" size={100} color={O} badge={O} />
      </Box>
      <Box top={400} style={popIn(diri, 0.6)}>
        <WindowArt size={330} lit={lit} />
      </Box>
      <Box top={770} style={{ ...rise(Math.max(diri * 0.6, empat), 20), fontSize: 56, fontWeight: 900, color: BRAND.ink }}>
        Diri kita dibagi <span style={{ ...popIn(empat, 0.6), display: "inline-block", color: O }}>4 jendela</span>
      </Box>
      <Box top={880}>
        <Card style={{ ...rise(axis, 30), padding: "22px 30px 26px", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: O, lineHeight: 1.3 }}>Diketahui diri sendiri?</div>
          <div style={{ fontSize: 60, fontWeight: 900, color: BRAND.muted, lineHeight: 1.1 }}>×</div>
          <div style={{ fontSize: 46, fontWeight: 900, color: OD, lineHeight: 1.3 }}>Diketahui orang lain?</div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 4 · Empat jendela (2×2, muncul satu per satu) ----------
const WINDOWS: { jp: string; self: boolean; other: boolean; id: React.ReactNode; beat: string; idBeat: string }[] = [
  { jp: "[開放|かいほう]の[窓|まど]", self: true, other: true, id: "Terbuka", beat: "w1", idBeat: "w1Id" },
  { jp: "[盲点|もうてん]の[窓|まど]", self: false, other: true, id: "Titik buta", beat: "w2", idBeat: "w2Id" },
  { jp: "[秘密|ひみつ]の[窓|まど]", self: true, other: false, id: "Rahasia", beat: "w3", idBeat: "w3Id" },
  { jp: "[未知|みち]の[窓|まど]", self: false, other: false, id: (
      <>
        Tidak diketahui
        <br />
        siapa pun
      </>
    ),
    beat: "w4", idBeat: "w4Id" },
];

const Know: React.FC<{ jp: string; ok: boolean }> = ({ jp, ok }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "baseline",
      gap: 4,
      background: ok ? "#FFF0E6" : "#F1F3F5",
      borderRadius: 18,
      padding: "0 14px 4px",
      fontSize: 44,
      fontWeight: 900,
      color: BRAND.ink,
      lineHeight: 1.5,
      whiteSpace: "nowrap",
    }}
  >
    <Jp text={jp} kanaColor={O} />
    <span style={{ color: ok ? OD : GREY, fontSize: 50 }}>{ok ? "○" : "×"}</span>
  </span>
);

const WindowCell: React.FC<{ w: (typeof WINDOWS)[number]; at: number; idAt: number; until: number }> = ({ w, at, idAt, until }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 13);
  const id = useSpringAt(idAt - 3);
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  const lit = frame >= at && frame < until ? glow : Math.max(0, 1 - off);
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{
        ...popIn(t, 0.7),
        width: (SAFE_WIDTH - 24) / 2,
        height: 400,
        boxSizing: "border-box",
        padding: "16px 12px 18px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        background: lit > 0.5 ? "#FFF7F0" : BRAND.card,
        scale: String((0.7 + 0.3 * Math.min(1, t)) * (1 + 0.03 * lit)),
      }}
    >
      <div style={{ fontSize: 68, fontWeight: 900, color: lit > 0.5 ? O : BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={w.jp} kanaColor={lit > 0.5 ? BRAND.ink : O} />
      </div>
      <Row gap={10}>
        <Know jp="[自分|じぶん]" ok={w.self} />
        <Know jp="[他人|たにん]" ok={w.other} />
      </Row>
      <div style={{ ...rise(id, 12), fontSize: typeof w.id === "string" ? 48 : 40, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{w.id}</div>
    </Card>
  );
};

const Windows: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  return (
    <AbsoluteFill>
      <Box top={206}>
        <Row gap={18} style={{ ...rise(head, 30) }}>
          <WindowArt size={96} />
          <span style={{ fontSize: 72, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="ジョハリの[窓|まど]" kanaColor={BRAND.ink} />
          </span>
        </Row>
      </Box>
      <div
        style={{
          position: "absolute",
          top: 400,
          left: SAFE.left,
          width: SAFE_WIDTH,
          display: "flex",
          flexWrap: "wrap",
          gap: 24,
          fontFamily: FONT,
        }}
      >
        {WINDOWS.map((w, i) => (
          <WindowCell key={w.beat} w={w} at={b(w.beat)} idAt={b(w.idBeat)} until={WINDOWS[i + 1] ? b(WINDOWS[i + 1].beat) : 1e9} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5 · 自己開示 → 開放の窓が広がる ----------
const GrowGrid: React.FC<{ grow: number; size?: number }> = ({ grow, size = 560 }) => {
  const y = size * (0.5 + 0.24 * grow);
  const x = size * 0.5;
  const cell = (left: number, top: number, w: number, h: number, jp: string, main: boolean, fs: number) => (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: w,
        height: h,
        boxSizing: "border-box",
        background: main ? O : "#FFF0E6",
        color: main ? "#FFFFFF" : BRAND.ink,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: fs,
        fontWeight: 900,
        lineHeight: 1.45,
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      <Jp text={jp} kanaColor={main ? "#FFFFFF" : O} />
    </div>
  );
  return (
    <div style={{ position: "relative", width: size, height: size, borderRadius: 30, border: `8px solid ${BRAND.ink}`, overflow: "hidden", background: "#FFFFFF", margin: "0 auto" }}>
      {cell(0, 0, x, y, "[開放|かいほう]の[窓|まど]", true, 44 + 14 * grow)}
      {cell(x, 0, size - x, y, "[盲点|もうてん]の[窓|まど]", false, 40)}
      {cell(0, y, x, size - y, "[秘密|ひみつ]の[窓|まど]", false, 36)}
      {cell(x, y, size - x, size - y, "[未知|みち]の[窓|まど]", false, 36)}
      <div style={{ position: "absolute", left: x - 4, top: 0, width: 8, height: size, background: BRAND.ink }} />
      <div style={{ position: "absolute", left: 0, top: y - 4, width: size, height: 8, background: BRAND.ink }} />
    </div>
  );
};

const Kaiji: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const term = useSpringAt(b("kjTerm") - 4, 12);
  const buka = useSpringAt(b("kjBuka") - 3);
  const grow = useSpringAt(b("kjGrow") - 4, 200, 30);
  const mudah = useSpringAt(b("kjMudah") - 3);
  return (
    <AbsoluteFill>
      <Box top={200} style={{ ...popIn(Math.max(head * 0.35, term), 0.7), fontSize: 100, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <Jp text="[自己開示|じこかいじ]" kanaColor={BRAND.ink} />
      </Box>
      <Box top={358} style={{ ...rise(buka, 20), fontSize: 50, fontWeight: 900, color: BRAND.ink }}>
        Membuka diri
      </Box>
      <Box top={450} style={{ ...rise(Math.max(head, term), 30) }}>
        <GrowGrid grow={grow} size={540} />
      </Box>
      <Box top={1020} style={{ ...rise(grow, 20), fontSize: 70, fontWeight: 900, color: OD, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text="→ [開放|かいほう]の[窓|まど]が[広|ひろ]がる" kanaColor={BRAND.ink} />
      </Box>
      <Box top={1150} style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        <span style={{ ...rise(grow, 10), display: "inline-block" }}>Jendela terbuka makin luas,</span>
        <br />
        <span style={{ ...rise(mudah, 10), display: "inline-block", color: O }}>lebih mudah saling memahami</span>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 6 · ② アサーティブ (攻撃型 · アサーティブ · 受身型) ----------
const StyleCol: React.FC<{ t: number; width: number; accent: string; kind: "aggressive" | "assertive" | "passive"; name: React.ReactNode; mark: React.ReactNode; desc: React.ReactNode; descT: number }> = ({
  t,
  width,
  accent,
  kind,
  name,
  mark,
  desc,
  descT,
}) => (
  <Card
    accent={accent}
    style={{
      ...rise(t, 50),
      width,
      boxSizing: "border-box",
      padding: "34px 8px 30px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 8,
      position: "relative",
      background: kind === "passive" ? "#F8F9FA" : BRAND.card,
    }}
  >
    <div style={{ position: "absolute", left: -14, top: -22 }}>{mark}</div>
    <StylePerson kind={kind} size={kind === "assertive" ? 250 : 224} />
    <div style={{ fontWeight: 900, lineHeight: 1.45, whiteSpace: "nowrap" }}>{name}</div>
    <div style={{ ...rise(descT, 10), fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.22, textAlign: "center" }}>{desc}</div>
  </Card>
);

const Assert: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const term = useSpringAt(b("asTerm") - 4, 12);
  const def = useSpringAt(b("asDef") - 3);
  const hormat = useSpringAt(b("asHormat") - 3);
  const kou = useSpringAt(b("asKou") - 4, 14);
  const kouId = useSpringAt(b("asKouId") - 3);
  const uke = useSpringAt(b("asUke") - 4, 14);
  const ukeId = useSpringAt(b("asUkeId") - 3);
  return (
    <AbsoluteFill>
      <Box top={200}>
        <TermHead n="2" t={Math.max(head * 0.35, term)} jp="アサーティブ" size={96} color={O} badge={OD} />
      </Box>
      <Box top={350} style={{ ...rise(def, 24), fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        <span style={{ color: O }}>Jujur</span> menyampaikan pendapat,
        <br />
        <span style={{ ...rise(hormat, 10), display: "inline-block" }}>
          sambil <span style={{ color: O }}>menghormati</span> lawan bicara
        </span>
      </Box>
      <div style={{ position: "absolute", top: 560, left: SAFE.left, width: SAFE_WIDTH, display: "flex", gap: 16, alignItems: "stretch", fontFamily: FONT }}>
        <StyleCol
          t={kou}
          descT={kouId}
          width={268}
          accent={RED}
          kind="aggressive"
          mark={<Mark ok={false} size={76} />}
          name={
            <span style={{ fontSize: 60, color: RED }}>
              <Jp text="[攻撃型|こうげきがた]" kanaColor={BRAND.ink} />
            </span>
          }
          desc={
            <>
              Memaksakan
              <br />
              pendapat
            </>
          }
        />
        <StyleCol
          t={Math.max(def, hormat)}
          descT={hormat}
          width={308}
          accent={O}
          kind="assertive"
          mark={<Mark ok size={76} />}
          name={<span style={{ fontSize: 48, color: O }}>アサーティブ</span>}
          desc={
            <>
              Jujur +
              <br />
              <span style={{ color: O }}>menghormati</span>
            </>
          }
        />
        <StyleCol
          t={uke}
          descT={ukeId}
          width={268}
          accent="#CED4DA"
          kind="passive"
          mark={<GreyCross size={76} />}
          name={
            <span style={{ fontSize: 60, color: GREY }}>
              <Jp text="[受身型|うけみがた]" kanaColor={BRAND.ink} />
            </span>
          }
          desc={
            <>
              Memendam
              <br />
              pendapat
              <br />
              karena sungkan
            </>
          }
        />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7 · 誠実・率直・対等・自己責任 ----------
const KEYS: { jp: string; id: string; icon: KeyKind; beat: string }[] = [
  { jp: "[誠実|せいじつ]", id: "Tulus", icon: "heart", beat: "ky1" },
  { jp: "[率直|そっちょく]", id: "Langsung", icon: "arrow", beat: "ky2" },
  { jp: "[対等|たいとう]", id: "Setara", icon: "equal", beat: "ky3" },
  { jp: "[自己責任|じこせきにん]", id: "Bertanggung jawab atas pilihan sendiri", icon: "hand", beat: "ky4" },
];

const KeyCard: React.FC<{ k: (typeof KEYS)[number]; at: number; until: number }> = ({ k, at, until }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 13);
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  const lit = frame >= at && frame < until ? glow : Math.max(0, 1 - off);
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{
        ...popIn(t, 0.7),
        width: (SAFE_WIDTH - 24) / 2,
        height: 400,
        boxSizing: "border-box",
        padding: "18px 16px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: 6,
        scale: String((0.7 + 0.3 * Math.min(1, t)) * (1 + 0.03 * lit)),
      }}
    >
      <KeyIcon kind={k.icon} size={120} />
      <div style={{ fontSize: 76, fontWeight: 900, color: lit > 0.5 ? O : BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={k.jp} kanaColor={lit > 0.5 ? BRAND.ink : O} />
      </div>
      <div style={{ fontSize: k.id.length > 12 ? 34 : 46, fontWeight: 900, color: OD, lineHeight: 1.2, textAlign: "center" }}>{k.id}</div>
    </Card>
  );
};

const Keys: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  return (
    <AbsoluteFill>
      <Box top={206}>
        <Row gap={20} style={{ ...rise(head, 30) }}>
          <span style={{ fontSize: 76, fontWeight: 900, color: O, lineHeight: 1.3 }}>アサーティブ</span>
          <Tag bg={BRAND.ink} size={44}>
            4 kunci
          </Tag>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 360, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexWrap: "wrap", gap: 24, fontFamily: FONT }}>
        {KEYS.map((k, i) => (
          <KeyCard key={k.beat} k={k} at={b(k.beat)} until={KEYS[i + 1] ? b(KEYS[i + 1].beat) : 1e9} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 8 · ③ 対人距離 (garis jarak, 4 zona gradasi oranye) ----------
const ZONES: { jp: string; short: string; range: string; id: string; color: string; text: string; w: number; beat: string }[] = [
  { jp: "[密接距離|みっせつきょり]", short: "[密接|みっせつ]", range: "〜45cm", id: "Sangat dekat", color: OD, text: "#FFFFFF", w: 130, beat: "z1" },
  { jp: "[個人的距離|こじんてききょり]", short: "[個人的|こじんてき]", range: "45〜120cm", id: "Ekspresi wajah terlihat, obrolan pribadi", color: O, text: "#FFFFFF", w: 200, beat: "z2" },
  { jp: "[社会的距離|しゃかいてききょり]", short: "[社会的|しゃかいてき]", range: "120〜360cm", id: "Tamu, urusan resmi", color: "#F59F5A", text: BRAND.ink, w: 262, beat: "z3" },
  { jp: "[公衆距離|こうしゅうきょり]", short: "[公衆|こうしゅう]", range: "360cm〜", id: "Ceramah", color: "#FFC078", text: BRAND.ink, w: 190, beat: "z4" },
];
const TICKS = ["45cm", "120cm", "360cm"];
const RULER_PERSON = 84;
const RULER_GAP = 10;
/** x (from the ruler's left edge) of a distance in cm, inside the zone layout. */
const rulerX = (cm: number) => {
  const bounds = [0, 45, 120, 360, 600];
  let x = RULER_PERSON + RULER_GAP;
  for (let i = 0; i < ZONES.length; i++) {
    if (cm <= bounds[i + 1]) return x + ((cm - bounds[i]) / (bounds[i + 1] - bounds[i])) * ZONES[i].w;
    x += ZONES[i].w;
  }
  return x;
};
const zoneCenter = (i: number) => RULER_PERSON + RULER_GAP + ZONES.slice(0, i).reduce((a, z) => a + z.w, 0) + ZONES[i].w / 2;

const Ruler: React.FC<{ show: number[]; active?: number; children?: React.ReactNode }> = ({ show, active = -1, children }) => {
  let x = 0;
  return (
    <div style={{ position: "relative", width: SAFE_WIDTH, height: 150, fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 0, top: 10 }}>
        <Carer size={RULER_PERSON} />
      </div>
      {ZONES.map((z, i) => {
        const left = RULER_PERSON + RULER_GAP + x;
        x += z.w;
        const on = active === i;
        return (
          <div
            key={z.beat}
            style={{
              position: "absolute",
              left,
              top: 0,
              width: z.w,
              height: 104,
              boxSizing: "border-box",
              background: z.color,
              borderTop: `5px solid ${BRAND.ink}`,
              borderBottom: `5px solid ${BRAND.ink}`,
              borderLeft: i === 0 ? `5px solid ${BRAND.ink}` : `2px solid rgba(43,29,22,0.35)`,
              borderRight: i === ZONES.length - 1 ? `5px solid ${BRAND.ink}` : undefined,
              borderRadius: i === 0 ? "22px 0 0 22px" : i === ZONES.length - 1 ? "0 22px 22px 0" : 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: Math.min(1, show[i] * 1.6),
              scale: `${0.4 + 0.6 * show[i]} 1`,
              transformOrigin: "left center",
              translate: on ? "0px -8px" : "0px 0px",
              boxShadow: on ? `0 8px 0 ${BRAND.ink}` : undefined,
              zIndex: on ? 2 : 1,
            }}
          >
            <span style={{ fontSize: 34, fontWeight: 900, color: z.text, lineHeight: 1.45, whiteSpace: "nowrap" }}>
              <Jp text={z.short} kanaColor={z.text} />
            </span>
          </div>
        );
      })}
      {TICKS.map((t, i) => {
        const left = RULER_PERSON + RULER_GAP + ZONES.slice(0, i + 1).reduce((a, z) => a + z.w, 0);
        return (
          <div key={t} style={{ position: "absolute", left, top: 108, translate: "-50% 0px", opacity: Math.min(1, show[i] * 1.6), fontSize: 30, fontWeight: 900, color: BRAND.muted, whiteSpace: "nowrap" }}>
            {t}
          </div>
        );
      })}
      {children}
    </div>
  );
};

const ZoneRow: React.FC<{ z: (typeof ZONES)[number]; at: number; until: number }> = ({ z, at, until }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 14);
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  const lit = frame >= at && frame < until ? glow : Math.max(0, 1 - off);
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{ ...rise(t, 0, 100), display: "flex", alignItems: "stretch", gap: 20, padding: "10px 24px 12px 14px", textAlign: "left", scale: String(1 + 0.02 * lit) }}
    >
      <div style={{ width: 26, borderRadius: 13, background: z.color, border: `4px solid ${BRAND.ink}`, flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
          <span style={{ fontSize: 54, fontWeight: 900, color: lit > 0.5 ? O : BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text={z.jp} kanaColor={lit > 0.5 ? BRAND.ink : O} />
          </span>
          <span style={{ fontSize: 46, fontWeight: 900, color: OD, whiteSpace: "nowrap" }}>{z.range}</span>
        </div>
        <div style={{ fontSize: 34, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>{z.id}</div>
      </div>
    </Card>
  );
};

const Taijin: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const term = useSpringAt(b("tjTerm") - 4, 12);
  const jarak = useSpringAt(b("tjJarak") - 3);
  const show = [useSpringAt(b("z1") - 4), useSpringAt(b("z2") - 4), useSpringAt(b("z3") - 4), useSpringAt(b("z4") - 4)];
  let active = -1;
  ZONES.forEach((z, i) => {
    if (frame >= b(z.beat)) active = i;
  });
  return (
    <AbsoluteFill>
      <Box top={196}>
        <TermHead n="3" t={Math.max(head * 0.35, term)} jp="[対人距離|たいじんきょり]" size={96} color={O} badge={O} />
      </Box>
      <Box top={356} style={{ ...rise(jarak, 20), fontSize: 50, fontWeight: 900, color: BRAND.ink }}>
        Jarak <span style={{ color: O }}>antarorang</span>
      </Box>
      <div style={{ position: "absolute", top: 450, left: SAFE.left }}>
        <Ruler show={show} active={active} />
      </div>
      <div style={{ position: "absolute", top: 626, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 14, fontFamily: FONT }}>
        {ZONES.map((z, i) => (
          <ZoneRow key={z.beat} z={z} at={b(z.beat)} until={ZONES[i + 1] ? b(ZONES[i + 1].beat) : 1e9} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 9 · 2m＝社会的距離 → 個人的距離で話そう ----------
const Jadi: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const pin = useSpringAt(b("jd2m") - 4, 11);
  const shakai = useSpringAt(b("jdShakai") - 4, 12);
  const arrow = interpolate(frame, [b("jdUntuk") - 2, b("jdUntuk") + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kojin = useSpringAt(b("jdKojin") - 4, 12);
  const px = rulerX(200);
  const kx = zoneCenter(1);
  const active = frame >= b("jdKojin") ? 1 : frame >= b("jdShakai") ? 2 : -1;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 380, left: SAFE.left, ...rise(head, 30) }}>
        <Ruler show={[1, 1, 1, 1]} active={active}>
          {/* 2m pin */}
          <div style={{ position: "absolute", left: px, top: -130, translate: "-50% 0px", display: "flex", flexDirection: "column", alignItems: "center", ...popIn(pin, 0.4) }}>
            <Tag bg={BRAND.ink} size={44}>
              2m
            </Tag>
            <svg width={40} height={44} viewBox="0 0 40 44" style={{ marginTop: -2 }}>
              <path d="M4 0 H36 L20 40 Z" fill={BRAND.ink} />
            </svg>
          </div>
          {/* arrow → 個人的距離 */}
          <svg width={SAFE_WIDTH} height={200} viewBox={`0 0 ${SAFE_WIDTH} 200`} style={{ position: "absolute", left: 0, top: -200, overflow: "visible", opacity: arrow > 0 ? 1 : 0 }}>
            <path
              d={`M${px - 64} 100 Q${kx + 20} 20 ${kx} 186`}
              fill="none"
              stroke={O}
              strokeWidth={12}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - arrow}
            />
            <path d={`M${kx - 26} 158 L${kx} 190 L${kx + 20} 154`} fill="none" stroke={O} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={arrow > 0.9 ? 1 : 0} />
          </svg>
        </Ruler>
      </div>
      <Box top={590}>
        <Card accent={shakai > 0.5 ? OD : undefined} style={{ ...popIn(shakai, 0.7), padding: "16px 30px 20px", display: "inline-block" }}>
          <div style={{ fontSize: 76, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <TwoM kanaColor={O} />＝
            <span style={{ color: OD }}>
              <Jp text="[社会的距離|しゃかいてききょり]" kanaColor={BRAND.ink} />
            </span>
          </div>
          <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>2 meter = jarak sosial</div>
        </Card>
      </Box>
      <Box top={830}>
        <DownArrow t={Math.min(1, arrow * 1.5)} size={80} />
      </Box>
      <Box top={930}>
        <Card accent={BRAND.green} style={{ ...popIn(kojin, 0.7), padding: "16px 26px 20px", display: "inline-block" }}>
          <div style={{ fontSize: 68, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="[個人的距離|こじんてききょり]" kanaColor={BRAND.ink} />
            <span style={{ color: BRAND.ink }}>
              <Jp text="で[話|はな]そう" kanaColor={O} />
            </span>
          </div>
          <div style={{ fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
            Untuk obrolan pribadi,
            <br />
            <span style={{ color: O }}>jarak pribadi lebih pas</span>
          </div>
        </Card>
      </Box>
      <Box top={1236} style={{ ...rise(kojin, 10), fontSize: 32, fontWeight: 900, color: BRAND.muted }}>
        (Jarak nyaman berbeda tiap orang)
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 10 · 覚えよう ----------
const RecapRow: React.FC<{ n: number; t: number; l1: React.ReactNode; l2?: React.ReactNode; id: React.ReactNode; bg?: string }> = ({ n, t, l1, l2, id, bg = O }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 22, ...rise(t, 0, -70) }}>
    <NumBadge n={n} size={76} bg={bg} />
    <div style={{ textAlign: "left" }}>
      <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>{l1}</div>
      {l2 && <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>{l2}</div>}
      <div style={{ fontSize: 36, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{id}</div>
    </div>
  </div>
);

const Recap: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const r1 = useSpringAt(b("rc1") - 3);
  const r2 = useSpringAt(b("rc2") - 3);
  const r3 = useSpringAt(b("rc3") - 3);
  return (
    <AbsoluteFill>
      <Box top={210} style={popIn(head, 0.7)}>
        <Row gap={28} style={{ alignItems: "flex-end" }}>
          <span style={{ fontSize: 124, fontWeight: 900, color: O, lineHeight: 1.25 }}>
            <Jp text="[覚|おぼ]えよう" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={OD} size={52} style={{ marginBottom: 26 }}>
            INGAT!
          </Tag>
        </Row>
      </Box>
      <Box top={446}>
        <Card accent={O} style={{ padding: "30px 30px", display: "flex", flexDirection: "column", gap: 22 }}>
          <RecapRow
            n={1}
            t={r1}
            l1={<Jp text="[自己開示|じこかいじ]→" kanaColor={O} />}
            l2={
              <span style={{ color: O }}>
                <Jp text="[開放|かいほう]の[窓|まど]が[広|ひろ]がる" kanaColor={BRAND.ink} />
              </span>
            }
            id={
              <>
                Membuka diri →<br />
                jendela terbuka meluas
              </>
            }
          />
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow
            n={2}
            t={r2}
            bg={OD}
            l1="アサーティブ＝"
            l2={
              <span style={{ color: OD }}>
                <Jp text="[正直|しょうじき]＋[相手|あいて]を[尊重|そんちょう]" kanaColor={BRAND.ink} />
              </span>
            }
            id="Asertif = jujur + menghormati"
          />
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow
            n={3}
            t={r3}
            l1={<Jp text="[個人的距離|こじんてききょり]＝" kanaColor={O} />}
            l2={<span style={{ color: O }}>45〜120cm</span>}
            id="Jarak pribadi 45–120 cm"
          />
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 11–12 · Kuis (answer NOT revealed, both options the same colour) ----------
const Option: React.FC<{ t: number; tId: number; letter: string; jp: string; id: React.ReactNode }> = ({ t, tId, letter, jp, id }) => (
  <Card accent={O} style={{ ...rise(t, 0, 90), padding: "10px 22px 14px", display: "flex", alignItems: "center", gap: 14, textAlign: "left" }}>
    <NumBadge n={letter} size={68} bg={O} />
    <div>
      <div style={{ fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={O} />
      </div>
      <div style={{ ...rise(tId, 8), fontSize: 31, fontWeight: 900, color: OD, lineHeight: 1.15 }}>{id}</div>
    </div>
  </Card>
);

const Quiz: React.FC = () => {
  const b = useBeat();
  const tag = useSpringAt(0, 10);
  const scene = useSpringAt(b("qzTanaka") - 4);
  const janji = useSpringAt(b("qzJanji") - 3);
  const ask = useSpringAt(b("qzAsk") - 3);
  const a = useSpringAt(b("qzA"), 14);
  const aId = useSpringAt(b("qzAId") - 3);
  const bb = useSpringAt(b("qzB"), 14);
  const bId = useSpringAt(b("qzBId") - 3);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  const K = O;
  const jpLine: React.CSSProperties = { fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap", textAlign: "left" };
  const idLine: React.CSSProperties = { fontSize: 31, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 190, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 12, fontFamily: FONT }}>
        <div style={{ textAlign: "center", ...popIn(tag, 0.5) }}>
          <Tag bg={OD} size={48}>
            クイズ
          </Tag>
        </div>
        <Card style={{ ...rise(scene, 40), padding: "14px 24px 18px", display: "flex", flexDirection: "column", gap: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ position: "relative", ...popIn(scene, 0.6) }}>
              <Carer size={116} smile={false} />
              <div style={{ position: "absolute", right: -22, bottom: -10 }}>
                <CalendarIcon size={70} />
              </div>
            </div>
            <div>
              <div style={jpLine}>
                <Jp text="[日曜日|にちようび]のシフト[交代|こうたい]を" kanaColor={K} />
              </div>
              <div style={jpLine}>
                <Jp text="[頼|たの]まれた" kanaColor={K} />
                <span style={{ color: OD }}>
                  <Jp text="[田中|たなか]さん" kanaColor={BRAND.ink} />
                </span>
                。
              </div>
            </div>
          </div>
          <div style={{ ...jpLine, ...rise(janji, 12) }}>
            <Jp text="でも、その[日|ひ]は[予定|よてい]がある。" kanaColor={K} />
          </div>
          <div style={{ ...jpLine, ...rise(ask, 12) }}>
            <Jp text="アサーティブな[返事|へんじ]は？" kanaColor={K} />
          </div>
          <div style={{ ...rise(scene, 12), alignSelf: "stretch", marginTop: 8, background: "#FFF3EA", borderRadius: 20, padding: "8px 18px 10px", textAlign: "left" }}>
            <div style={idLine}>
              <Jp text="[田中|たなか]さん" kanaColor={O} /> diminta ganti shift hari Minggu,
            </div>
            <div style={{ ...idLine, ...rise(janji, 6) }}>padahal sudah ada janji.</div>
            <div style={{ ...idLine, ...rise(ask, 6) }}>Jawaban mana yang asertif?</div>
          </div>
        </Card>
        <Option
          t={a}
          tId={aId}
          letter="A"
          jp={"「すみません、その[日|ひ]は[予定|よてい]があります。\n[木曜日|もくようび]なら[代|か]われます」"}
          id={
            <>
              Maaf, hari itu saya ada janji.
              <br />
              Kalau hari Kamis, saya bisa gantikan.
            </>
          }
        />
        <Option t={bb} tId={bId} letter="B" jp={"「[無理|むり]です。\nいつも[私|わたし]に[頼|たの]まないでください」"} id="Tidak bisa. Jangan selalu minta ke saya." />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center" }}>
          <Tag bg={BRAND.ink} size={48}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 13 · CTA (same as video 33–36) ----------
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
  johari: Johari,
  windows: Windows,
  kaiji: Kaiji,
  assert: Assert,
  keys: Keys,
  taijin: Taijin,
  jadi: Jadi,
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
export const Video37: React.FC<Video37Props> = ({ captions, pages }) => {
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
