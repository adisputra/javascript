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
import { Card, MateriBg, NumBadge, SAFE, SAFE_WIDTH, Tag } from "../components/materi/ui";
import { CtaIcon } from "../components/materi/Icons";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { SwapArrows } from "../video38/Icons38";
import {
  AnkleFoot,
  ArmFlex,
  BodyFront,
  LockedJoint,
  MUSCLE_POINTS,
  PairIcon,
  ShirtMascot,
  SideFigure,
  type MuscleHl,
  type MuscleId,
  type PairKind,
} from "./Icons39";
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
  type Video39Props,
} from "./timeline";

// Video 39 · 人体の構造と機能② · 関節の動き (★★★, kuis A). Same structure as video 38.
const SERIES = "[人体|じんたい]の[構造|こうぞう]と[機能|きのう]②";
const STARS = 3;
/** Romaji in the narration (screen spelling), tinted in the subtitle. */
const JP_TERMS = [
  "jintai no kouzou to kinou",
  "kansetsu",
  "Kata kansetsu",
  "Hiji kansetsu",
  "Toukotsu shukon kansetsu",
  "Kokansetsu",
  "Hiza kansetsu",
  "Kukkyoku",
  "kukkyoku",
  "Shinten",
  "shinten",
  "Gaiten",
  "gaiten",
  "Naiten",
  "naiten",
  "Gaisen",
  "Naisen",
  "Kaigai",
  "Kainai",
  "kainai",
  "Haikutsu",
  "Teikutsu",
  "teikutsu",
  "jouwan nitou-kin",
  "jouwan santou-kin",
  "sankaku-kin",
  "Sankaku-kin",
  "daikyou-kin",
  "Daikyou-kin",
  "chouyou-kin",
  "daiden-kin",
  "daitai shitou-kin",
  "daitai nitou-kin",
  "katai santou-kin",
  "akiresu-ken",
  "koushuku",
  "Satou-san",
];

const O = BRAND.orange;
const OD = BRAND.orangeDeep;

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

// ---------- custom transition: soft rise + fade (same as video 33–38) ----------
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

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { joints: "slide", muscleUpper: "slide", quiz: "slide" };

/** Card that glows while its beat is the current one (from `at` until `until`). */
const useLit = (at: number, until: number) => {
  const frame = useCurrentFrame();
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  return frame >= at && frame < until ? glow : frame >= until ? Math.max(0, 1 - off) : 0;
};

/** Smooth back-and-forth 0..1 (elbow bending), period in frames. */
const wave = (frame: number, period: number) => 0.5 - 0.5 * Math.cos((frame / period) * Math.PI * 2);

const HOOK_Q1 = "[肘|ひじ]を[曲|ま]げる[筋肉|きんにく]と";
const HOOK_Q2 = "[伸|の]ばす[筋肉|きんにく]は[別|べつ]？";

// ---------- 0 · Cover (frame 0 = sampul, teks adegan 1) ----------
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={206}>
      <Row gap={18}>
        <Tag bg={O} size={50}>
          #39
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Bagian 2
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 52, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={`${SERIES} [関節|かんせつ]の[動|うご]き`} kanaColor={BRAND.ink} />
    </Box>
    <Box top={450} style={{ fontSize: 88, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
      <div>
        <Jp text={HOOK_Q1} kanaColor={O} />
      </div>
      <div style={{ color: O }}>
        <Jp text={HOOK_Q2} kanaColor={BRAND.ink} />
      </div>
    </Box>
    <Box top={780}>
      <Row gap={10}>
        <ArmFlex size={270} bend={1} biceps={1} />
        <SwapArrows size={110} />
        <ArmFlex size={270} bend={0} triceps={1} />
      </Row>
    </Box>
    <Box top={1170} style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
      Menekuk &amp; meluruskan siku,
      <br />
      ototnya <span style={{ color: O }}>berbeda?</span>
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const art = useSpringAt(0, 14);
  const head = useSpringAt(T_FRAMES - 6, 12);
  const lurus = useSpringAt(b("hkLurus") - 4, 12);
  const beda = useSpringAt(b("hkBeda") - 4, 11);
  const pasangan = useSpringAt(b("hkPasangan") - 4, 12);
  const ujian = useSpringAt(b("hkUjian") - 4, 12);
  const tukar = useSpringAt(b("hkTukar") - 4, 11);
  // bend → straighten → bend … (starts bent, the triceps shows once "meluruskan" is said)
  const bend = frame < b("hkLurus") ? 1 - 0.15 * wave(frame, 40) : 1 - wave(frame - b("hkLurus"), 54);
  return (
    <AbsoluteFill>
      <Box top={200} style={popIn(art, 0.7)}>
        <ArmFlex size={290} bend={bend} biceps={bend} triceps={lurus * (1 - bend)} />
      </Box>
      <Box top={590} style={{ ...rise(head, 30), fontSize: 74, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <div>
          <Jp text={HOOK_Q1} kanaColor={O} />
        </div>
        <div style={{ color: O, ...popIn(Math.max(head * 0.4, beda), 0.7) }}>
          <Jp text={HOOK_Q2} kanaColor={BRAND.ink} />
        </div>
      </Box>
      <Box top={860} style={{ ...rise(beda, 16), fontSize: 46, fontWeight: 900, color: BRAND.ink }}>
        Ternyata ototnya <span style={{ color: O }}>berbeda!</span>
      </Box>
      <Box top={960} style={popIn(pasangan, 0.5)}>
        <Row gap={20}>
          <Tag bg={O} size={56} style={{ lineHeight: 1.5, padding: "2px 34px 8px" }}>
            <Jp text="[動|うご]きはペア" kanaColor="#FFFFFF" />
          </Tag>
          <span style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink }}>pasangan gerak sendi</span>
        </Row>
      </Box>
      <Box top={1110} style={popIn(ujian, 0.6)}>
        <Row gap={14}>
          <Tag bg={BRAND.ink} size={44}>
            Sering keluar di <span style={{ color: "#FFC078" }}>ujian!</span>
          </Tag>
          <StarPill stars={STARS} size={40} />
        </Row>
      </Box>
      <Box top={1220} style={{ ...rise(tukar, 14), fontSize: 46, fontWeight: 900, color: OD }}>
        …dan mudah tertukar
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Title (intro card) ----------
const Title: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const bagian = useSpringAt(b("tiBagian") - 6, 12);
  const series = useSpringAt(b("tiJintai") - 6, 12);
  const card = useSpringAt(b("tiGerak") - 8, 14);
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(bagian, 0.6)}>
        <Row gap={18}>
          <Tag bg={O} size={50}>
            Bagian 2
          </Tag>
          <StarPill stars={STARS} size={44} />
        </Row>
      </Box>
      <Box top={340} style={{ ...rise(series, 30), fontSize: 76, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={SERIES} kanaColor={BRAND.ink} />
      </Box>
      <Box top={480} style={{ ...rise(series, 20), fontSize: 44, fontWeight: 900, color: BRAND.ink }}>
        Tubuh manusia ②
      </Box>
      <Box top={600}>
        <Card accent={O} style={{ ...rise(card, 40), padding: "30px 60px 40px", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 116, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="[関節|かんせつ]の[動|うご]き" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink }}>Gerak sendi</div>
          <Row gap={6} style={{ marginTop: 10 }}>
            <PairIcon kind="flex" size={150} p={wave(frame, 50)} />
            <PairIcon kind="abd" size={150} p={wave(frame + 12, 56)} />
            <PairIcon kind="sup" size={150} />
          </Row>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3 · 関節5か所 (siluet + 5 titik sendi) ----------
const JOINTS: { jp: string; id: string; beat: string }[] = [
  { jp: "[肩関節|かたかんせつ]", id: "sendi bahu", beat: "j1" },
  { jp: "[肘関節|ひじかんせつ]", id: "sendi siku", beat: "j2" },
  { jp: "[橈骨手根関節|とうこつしゅこんかんせつ]", id: "sendi pergelangan tangan", beat: "j3" },
  { jp: "[股関節|こかんせつ]", id: "sendi pinggul", beat: "j4" },
  { jp: "[膝関節|ひざかんせつ]", id: "sendi lutut", beat: "j5" },
];

const JointRow: React.FC<{ n: number; j: (typeof JOINTS)[number]; at: number; until: number }> = ({ n, j, at, until }) => {
  const t = useSpringAt(at - 4, 14);
  const lit = useLit(at, until);
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{ ...rise(t, 0, 80), display: "flex", alignItems: "center", gap: 16, padding: "6px 20px 12px", textAlign: "left", background: lit > 0.5 ? "#FFF7F0" : BRAND.card }}
    >
      <NumBadge n={n} size={60} bg={lit > 0.5 ? O : OD} />
      <div>
        <div style={{ fontSize: 54, fontWeight: 900, color: lit > 0.5 ? O : BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={j.jp} kanaColor={lit > 0.5 ? BRAND.ink : O} />
        </div>
        <div style={{ fontSize: 32, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{j.id}</div>
      </div>
    </Card>
  );
};

const Joints: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const def = useSpringAt(b("jtDef") - 4, 12);
  const lima = useSpringAt(b("jtLima") - 4, 12);
  const body = useSpringAt(T_FRAMES - 2, 14);
  const ats = JOINTS.map((j) => b(j.beat));
  const dots = [useSpringAt(ats[0] - 3, 10), useSpringAt(ats[1] - 3, 10), useSpringAt(ats[2] - 3, 10), useSpringAt(ats[3] - 3, 10), useSpringAt(ats[4] - 3, 10)];
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={24} style={rise(head, 30)}>
          <span style={{ fontSize: 96, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[関節|かんせつ]" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={OD} size={54} style={{ ...popIn(lima, 0.5), marginTop: 30, lineHeight: 1.5, padding: "0 32px 8px" }}>
            <Jp text="5か[所|しょ]" kanaColor="#FFFFFF" />
          </Tag>
        </Row>
      </Box>
      <Box top={356} style={{ ...rise(def, 14), fontSize: 38, fontWeight: 900, color: BRAND.ink }}>
        tempat tulang <span style={{ color: O }}>bertemu &amp; bergerak</span>
      </Box>
      <div style={{ position: "absolute", top: 440, left: SAFE.left - 20, ...popIn(body, 0.85) }}>
        <BodyFront height={860} lit={dots} numbers />
      </div>
      <div style={{ position: "absolute", top: 450, left: 430, width: 1080 - 430 - SAFE.right + 30, display: "flex", flexDirection: "column", gap: 20, fontFamily: FONT }}>
        {JOINTS.map((j, i) => (
          <JointRow key={j.beat} n={i + 1} j={j} at={ats[i]} until={ats[i + 1] ?? 1e9} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4 · 動きはペア (4 baris pasangan) ----------
type Half = { kind: PairKind; jp: string; id: React.ReactNode; beat: string };
const PAIRS: [Half, Half][] = [
  [
    { kind: "flex", jp: "[屈曲|くっきょく]", id: "menekuk", beat: "p1a" },
    { kind: "ext", jp: "[伸展|しんてん]", id: "meluruskan", beat: "p1b" },
  ],
  [
    {
      kind: "abd",
      jp: "[外転|がいてん]",
      id: (
        <>
          menjauhi garis
          <br />
          tengah tubuh
        </>
      ),
      beat: "p2a",
    },
    { kind: "add", jp: "[内転|ないてん]", id: "mendekati", beat: "p2b" },
  ],
  [
    { kind: "extRot", jp: "[外旋|がいせん]", id: "memutar ke luar", beat: "p3a" },
    { kind: "intRot", jp: "[内旋|ないせん]", id: "memutar ke dalam", beat: "p3b" },
  ],
  [
    {
      kind: "sup",
      jp: "[回外|かいがい]",
      id: (
        <>
          telapak tangan
          <br />
          ke atas
        </>
      ),
      beat: "p4a",
    },
    {
      kind: "pro",
      jp: "[回内|かいない]",
      id: (
        <>
          telapak tangan
          <br />
          ke bawah
        </>
      ),
      beat: "p4b",
    },
  ],
];

const HalfCell: React.FC<{ h: Half; at: number; until: number; color: string }> = ({ h, at, until, color }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 14);
  const lit = useLit(at, until);
  const move = frame >= at ? wave(frame - at, 46) : 0;
  return (
    <div style={{ ...rise(t, 16), display: "flex", alignItems: "center", gap: 12, width: 380, textAlign: "left" }}>
      <div style={{ scale: String(1 + 0.06 * lit) }}>
        <PairIcon kind={h.kind} size={112} p={t > 0.5 ? (lit > 0.5 ? move : 1) : 0} />
      </div>
      <div>
        <div style={{ fontSize: 54, fontWeight: 900, color: lit > 0.5 ? color : BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
          <Jp text={h.jp} kanaColor={lit > 0.5 ? BRAND.ink : color} />
        </div>
        <div style={{ fontSize: 28, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>{h.id}</div>
      </div>
    </div>
  );
};

const PairRow: React.FC<{ pair: [Half, Half]; ats: [number, number]; until: number }> = ({ pair, ats, until }) => {
  const t = useSpringAt(ats[0] - 6, 14);
  const lit = useLit(ats[0], until);
  const mid = useSpringAt(ats[1] - 6, 12);
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{
        ...rise(t, 0, 80),
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 20px",
        minHeight: 190,
        boxSizing: "border-box",
        background: lit > 0.5 ? "#FFF7F0" : BRAND.card,
      }}
    >
      <HalfCell h={pair[0]} at={ats[0]} until={ats[1]} color={O} />
      <div style={{ opacity: Math.min(1, mid * 1.5) }}>
        <SwapArrows size={60} p={mid} />
      </div>
      <HalfCell h={pair[1]} at={ats[1]} until={until} color={OD} />
    </Card>
  );
};

const Pairs: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const ats = PAIRS.map((p) => [b(p[0].beat), b(p[1].beat)] as [number, number]);
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={22} style={rise(head, 30)}>
          <span style={{ fontSize: 92, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[動|うご]きはペア" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={OD} size={42} style={{ marginTop: 30 }}>
            berpasangan
          </Tag>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 380, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 20, fontFamily: FONT }}>
        {PAIRS.map((p, i) => (
          <PairRow key={p[0].beat} pair={p} ats={ats[i]} until={ats[i + 1]?.[0] ?? 1e9} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5 · 足首 背屈 / 底屈 ----------
const AnkleCol: React.FC<{ kind: "hai" | "tei"; at: number; until: number }> = ({ kind, at, until }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 14);
  const lit = useLit(at, until);
  const c = kind === "hai" ? O : OD;
  const m = frame >= at ? (lit > 0.5 ? wave(frame - at, 50) : 1) : 0;
  const angle = kind === "hai" ? 26 * m : -34 * m;
  return (
    <Card
      accent={lit > 0.5 ? c : undefined}
      style={{
        ...rise(t, 60),
        width: 410,
        boxSizing: "border-box",
        padding: "30px 10px 34px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        background: lit > 0.5 ? "#FFF7F0" : BRAND.card,
      }}
    >
      <AnkleFoot size={330} angle={angle} arrow={kind === "hai" ? "up" : "down"} />
      <div style={{ fontSize: 80, fontWeight: 900, color: c, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={kind === "hai" ? "[背屈|はいくつ]" : "[底屈|ていくつ]"} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 36, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25, textAlign: "center" }}>
        {kind === "hai" ? (
          <>
            ujung kaki <span style={{ color: O }}>naik</span>
            <br />
            ke arah tulang kering
          </>
        ) : (
          <>
            ujung kaki <span style={{ color: OD }}>turun</span>
            <br />
            seperti berjinjit
          </>
        )}
      </div>
    </Card>
  );
};

const Ankle: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  return (
    <AbsoluteFill>
      <Box top={200}>
        <Row gap={24} style={rise(head, 30)}>
          <span style={{ fontSize: 100, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[足首|あしくび]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>pergelangan kaki</span>
        </Row>
      </Box>
      <Box top={360} style={{ ...rise(head, 14), fontSize: 40, fontWeight: 900, color: OD }}>
        namanya khusus
      </Box>
      <div style={{ position: "absolute", top: 450, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", alignItems: "stretch", fontFamily: FONT }}>
        <AnkleCol kind="hai" at={b("akHai")} until={b("akTei")} />
        <AnkleCol kind="tei" at={b("akTei")} until={1e9} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6–7 · 動かす筋肉 (siluet samping + otot berpasangan) ----------
type MRow = { muscle: MuscleId; jp: string; move: string; id: string; beat: string; color: string; extra?: React.ReactNode };
type MGroup = { jp: string; id: string; beat: string; rows: MRow[] };

const UPPER: MGroup[] = [
  {
    jp: "[肘|ひじ]",
    id: "siku",
    beat: "mu1",
    rows: [
      { muscle: "biceps", jp: "[上腕二頭筋|じょうわんにとうきん]", move: "[屈曲|くっきょく]", id: "menekuk", beat: "mu1a", color: O },
      { muscle: "triceps", jp: "[上腕三頭筋|じょうわんさんとうきん]", move: "[伸展|しんてん]", id: "meluruskan", beat: "mu1b", color: OD },
    ],
  },
  {
    jp: "[肩|かた]",
    id: "bahu",
    beat: "mu2",
    rows: [
      { muscle: "deltoid", jp: "[三角筋|さんかくきん]", move: "[外転|がいてん]", id: "menjauhkan", beat: "mu2a", color: O },
      { muscle: "pectoral", jp: "[大胸筋|だいきょうきん]", move: "[内転|ないてん]", id: "mendekatkan", beat: "mu2b", color: OD },
    ],
  },
];

const LOWER: MGroup[] = [
  {
    jp: "[股関節|こかんせつ]",
    id: "pinggul",
    beat: "ml1",
    rows: [
      { muscle: "iliopsoas", jp: "[腸腰筋|ちょうようきん]", move: "[屈曲|くっきょく]", id: "menekuk", beat: "ml1a", color: O },
      { muscle: "gluteus", jp: "[大殿筋|だいでんきん]", move: "[伸展|しんてん]", id: "meluruskan", beat: "ml1b", color: OD },
    ],
  },
  {
    jp: "[膝|ひざ]",
    id: "lutut",
    beat: "ml2",
    rows: [
      { muscle: "quads", jp: "[大腿四頭筋|だいたいしとうきん]", move: "[伸展|しんてん]", id: "meluruskan", beat: "ml2a", color: O },
      { muscle: "hamstrings", jp: "[大腿二頭筋|だいたいにとうきん]", move: "[屈曲|くっきょく]", id: "menekuk", beat: "ml2b", color: OD },
    ],
  },
  {
    jp: "[足首|あしくび]",
    id: "pergelangan kaki",
    beat: "ml3",
    rows: [
      {
        muscle: "calf",
        jp: "[下腿三頭筋|かたいさんとうきん]",
        move: "[底屈|ていくつ]",
        id: "berjinjit",
        beat: "ml3a",
        color: O,
        extra: (
          <div style={{ fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
            → アキレス<Jp text="[腱|けん]" kanaColor={O} /> → かかと
          </div>
        ),
      },
    ],
  },
];

const ROW_LEFT = 420;
const ROW_W = 1080 - ROW_LEFT - SAFE.right + 40;
const HEAD_H = 66;
const ROW_H = 118;
const GROUP_GAP = 26;

/** Absolute tops for group headers and rows. */
const layoutGroups = (groups: MGroup[], top: number) => {
  let y = top;
  return groups.map((g) => {
    const head = y;
    y += HEAD_H + 8;
    const rows = g.rows.map((r) => {
      const ry = y;
      y += (r.extra ? ROW_H + 40 : ROW_H) + 10;
      return ry;
    });
    y += GROUP_GAP;
    return { head, rows };
  });
};

const MoveRow: React.FC<{ r: MRow; t: number; lit: number }> = ({ r, t, lit }) => (
  <Card
    accent={lit > 0.5 ? r.color : undefined}
    style={{
      ...rise(t, 0, 60),
      position: "absolute",
      left: 0,
      width: ROW_W,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      padding: "4px 18px 10px 22px",
      background: lit > 0.5 ? "#FFF7F0" : BRAND.card,
    }}
  >
    <div style={{ textAlign: "left" }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: lit > 0.5 ? r.color : BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={r.jp} kanaColor={lit > 0.5 ? BRAND.ink : r.color} />
      </div>
      {r.extra}
    </div>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
      <div style={{ background: r.color, color: "#FFFFFF", borderRadius: 26, padding: "0 18px 4px", fontSize: 38, fontWeight: 900, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={r.move} kanaColor="#FFFFFF" />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>{r.id}</div>
    </div>
  </Card>
);

const FIG_H = 860;
const FIG_LEFT = 10;
const FIG_TOP = 380;

const MuscleScene: React.FC<{ groups: MGroup[]; title: string; rowTop: number }> = ({ groups, title, rowTop }) => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const fig = useSpringAt(T_FRAMES - 2, 14);
  const frame = useCurrentFrame();
  const lay = layoutGroups(groups, rowTop);
  const k = FIG_H / 600;
  // flat list of rows (max 5) → hooks called in fixed order
  const flat = groups.flatMap((g, gi) => g.rows.map((r, ri) => ({ r, gi, ri })));
  const groupAts = groups.map((g) => b(g.beat));
  const showG = [useSpringAt(groupAts[0] - 4, 14), useSpringAt((groupAts[1] ?? 1e9) - 4, 14), useSpringAt((groupAts[2] ?? 1e9) - 4, 14)];
  const rowAts = flat.map((x) => b(x.r.beat));
  const ts = [0, 1, 2, 3, 4].map((i) => useSpringAt((rowAts[i] ?? 1e9) - 4, 14)); // eslint-disable-line react-hooks/rules-of-hooks
  const groupOf = (gi: number) => [groupAts[gi], groupAts[gi + 1] ?? 1e9] as const;
  const hl: MuscleHl = {};
  const lines: { from: [number, number]; to: [number, number]; t: number; color: string }[] = [];
  flat.forEach(({ r, gi, ri }, i) => {
    const [g0, g1] = groupOf(gi);
    const active = frame >= g0 && frame < g1;
    const t = ts[i] * (active || frame < g0 ? 1 : 0.4);
    hl[r.muscle] = { t, color: r.color };
    if (r.muscle === "calf") {
      const ach = b("ml3b");
      hl.achilles = { t: frame >= ach - 4 ? Math.min(1, (frame - ach + 4) / 10) * (active ? 1 : 0.4) : 0, color: OD };
    }
    const [mx, my] = MUSCLE_POINTS[r.muscle];
    lines.push({ from: [FIG_LEFT + mx * k, FIG_TOP + my * k], to: [ROW_LEFT - 6, lay[gi].rows[ri] + 52], t: active ? ts[i] : ts[i] * 0.35, color: r.color });
  });
  const litRow = (i: number) => {
    const { gi } = flat[i];
    const [, g1] = groupOf(gi);
    const next = rowAts[i + 1] !== undefined && flat[i + 1].gi === gi ? rowAts[i + 1] : g1;
    return frame >= rowAts[i] && frame < next ? 1 : 0;
  };
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 30), fontSize: 86, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <Jp text={title} kanaColor={BRAND.ink} />
      </Box>
      <div style={{ position: "absolute", top: FIG_TOP, left: FIG_LEFT, ...popIn(fig, 0.85) }}>
        <SideFigure height={FIG_H} hl={hl} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {lines.map((l, i) => {
          const [sx, sy] = l.from;
          const [ex, ey] = l.to;
          const len = Math.hypot(ex - sx, ey - sy);
          return (
            <g key={i} opacity={Math.min(1, l.t * 1.5)}>
              <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke={l.color} strokeWidth={5} strokeDasharray={len} strokeDashoffset={len * (1 - Math.min(1, l.t))} strokeLinecap="round" />
              <circle cx={sx} cy={sy} r={9} fill={l.color} stroke="#FFFFFF" strokeWidth={3} />
            </g>
          );
        })}
      </svg>
      {groups.map((g, gi) => (
        <div key={g.beat} style={{ position: "absolute", top: lay[gi].head, left: ROW_LEFT, fontFamily: FONT, ...rise(showG[gi], 0, 50) }}>
          <Row gap={14} style={{ justifyContent: "flex-start" }}>
            <Tag bg={BRAND.ink} size={40} style={{ lineHeight: 1.5, padding: "0 26px 6px" }}>
              <Jp text={g.jp} kanaColor="#FFC078" />
            </Tag>
            <span style={{ fontSize: 36, fontWeight: 900, color: BRAND.ink }}>{g.id}</span>
          </Row>
        </div>
      ))}
      {flat.map(({ r, gi, ri }, i) => (
        <div key={r.beat} style={{ position: "absolute", top: lay[gi].rows[ri], left: ROW_LEFT, fontFamily: FONT }}>
          <MoveRow r={r} t={ts[i]} lit={litRow(i)} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

const MuscleUpper: React.FC = () => <MuscleScene groups={UPPER} title="[動|うご]かす[筋肉|きんにく]①" rowTop={400} />;
const MuscleLower: React.FC = () => <MuscleScene groups={LOWER} title="[動|うご]かす[筋肉|きんにく]②" rowTop={370} />;

// ---------- 8 · 拘縮 ----------
const Contracture: React.FC = () => {
  const b = useBeat();
  const art = useSpringAt(T_FRAMES - 4, 14);
  const lock = useSpringAt(b("ctKaku") - 2, 12);
  const term = useSpringAt(b("ctTerm") - 4, 11);
  return (
    <AbsoluteFill>
      <Box top={210} style={popIn(art, 0.7)}>
        <LockedJoint size={500} lock={lock} />
      </Box>
      <Box top={660} style={{ ...rise(art, 20), fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        Sendi yang lama tidak digerakkan
        <br />
        bisa menjadi <span style={{ ...popIn(Math.max(0.6, lock), 0.7), display: "inline-block", color: O }}>kaku</span>
      </Box>
      <Box top={860} style={popIn(term, 0.5)}>
        <Card accent={O} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", padding: "10px 70px 26px" }}>
          <div style={{ fontSize: 140, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="[拘縮|こうしゅく]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
            gerak sendi <span style={{ color: OD }}>terbatas</span>
          </div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 9 · 覚えよう ----------
const RecapRow: React.FC<{ n: number; t: number; children: React.ReactNode; id: React.ReactNode; bg?: string }> = ({ n, t, children, id, bg = O }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 22, ...rise(t, 0, -70) }}>
    <NumBadge n={n} size={72} bg={bg} />
    <div style={{ textAlign: "left" }}>
      {children}
      <div style={{ fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.2, marginTop: 4 }}>{id}</div>
    </div>
  </div>
);
const recapLine = (size: number): React.CSSProperties => ({ fontSize: size, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" });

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
      <Box top={440}>
        <Card accent={O} style={{ padding: "26px 28px", display: "flex", flexDirection: "column", gap: 20 }}>
          <RecapRow n={1} t={r1} id="Menekuk vs meluruskan">
            <div style={recapLine(50)}>
              <span style={{ color: O }}>
                <Jp text="[屈曲|くっきょく]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="＝[曲|ま]げる" kanaColor={O} />
            </div>
            <div style={recapLine(50)}>
              <span style={{ color: OD }}>
                <Jp text="[伸展|しんてん]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="＝[伸|の]ばす" kanaColor={O} />
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={2} t={r2} bg={OD} id="Telapak tangan atas vs bawah">
            <div style={recapLine(50)}>
              <span style={{ color: O }}>
                <Jp text="[回外|かいがい]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="＝[手|て]のひら[上|うえ]" kanaColor={O} />
            </div>
            <div style={recapLine(50)}>
              <span style={{ color: OD }}>
                <Jp text="[回内|かいない]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="＝[手|て]のひら[下|した]" kanaColor={O} />
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={3} t={r3} id="Berjinjit = otot betis">
            <div style={recapLine(48)}>
              <span style={{ color: O }}>
                <Jp text="[底屈|ていくつ]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="→つま[先立|さきだ]ちの[動|うご]き" kanaColor={O} />
            </div>
            <div style={recapLine(40)}>
              <Jp text="（ふくらはぎの[筋肉|きんにく]）" kanaColor={O} />
            </div>
          </RecapRow>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 10–11 · Kuis (answer NOT revealed, both options the same colour) ----------
const Option: React.FC<{ t: number; tId: number; letter: string; jp: string; id: React.ReactNode }> = ({ t, tId, letter, jp, id }) => (
  <Card accent={O} style={{ ...rise(t, 0, 90), padding: "8px 26px 14px", display: "flex", alignItems: "center", gap: 20, textAlign: "left" }}>
    <NumBadge n={letter} size={76} bg={O} />
    <div>
      <div style={{ fontSize: 60, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={O} />
      </div>
      <div style={{ ...rise(tId, 8), fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.15 }}>{id}</div>
    </div>
  </Card>
);

const Quiz: React.FC = () => {
  const b = useBeat();
  const tag = useSpringAt(0, 10);
  const scene = useSpringAt(b("qzSatou") - 4);
  const lift = useSpringAt(b("qzLift") - 2, 200, 24);
  const ask = useSpringAt(b("qzAsk") - 3);
  const a = useSpringAt(b("qzA"), 14);
  const aId = useSpringAt(b("qzAId") - 3);
  const bb = useSpringAt(b("qzB"), 14);
  const bId = useSpringAt(b("qzBId") - 3);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  const K = O;
  const jpLine: React.CSSProperties = { fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap", textAlign: "left" };
  const idLine: React.CSSProperties = { fontSize: 30, fontWeight: 900, color: BRAND.ink, lineHeight: 1.35 };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 186, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 14, fontFamily: FONT }}>
        <div style={{ textAlign: "center", ...popIn(tag, 0.5) }}>
          <Tag bg={OD} size={46}>
            クイズ
          </Tag>
        </div>
        <Card style={{ ...rise(scene, 40), padding: "14px 24px 18px", display: "flex", flexDirection: "column", gap: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={popIn(scene, 0.6)}>
              <ShirtMascot size={170} lift={lift} />
            </div>
            <div>
              <div style={jpLine}>
                <span style={{ color: OD }}>
                  <Jp text="[佐藤|さとう]さん" kanaColor={BRAND.ink} />
                </span>
                <Jp text="が[自分|じぶん]で" kanaColor={K} />
              </div>
              <div style={jpLine}>
                <Jp text="シャツを[着|き]ています。" kanaColor={K} />
              </div>
            </div>
          </div>
          <div style={{ ...jpLine, ...rise(lift, 10), textAlign: "center" }}>
            <Jp text="[腕|うで]を[横|よこ]に[上|あ]げて、[体|からだ]から[離|はな]します。" kanaColor={K} />
          </div>
          <div style={{ ...jpLine, ...rise(ask, 12), textAlign: "center" }}>
            <span style={{ color: O }}>
              <Jp text="[一番|いちばん][働|はたら]く[筋肉|きんにく]" kanaColor={BRAND.ink} />
            </span>
            は？
          </div>
          <div style={{ ...rise(scene, 12), alignSelf: "stretch", marginTop: 6, background: "#FFF3EA", borderRadius: 20, padding: "8px 18px 10px", textAlign: "left" }}>
            <div style={idLine}>
              <Jp text="[佐藤|さとう]さん" kanaColor={O} /> memakai kemeja tanpa bantuan,
            </div>
            <div style={{ ...idLine, ...rise(lift, 6) }}>mengangkat lengan ke samping, menjauhi badan.</div>
            <div style={{ ...idLine, ...rise(ask, 6) }}>Otot mana yang paling berperan?</div>
          </div>
        </Card>
        <Option t={a} tId={aId} letter="A" jp="[三角筋|さんかくきん]" id="otot bahu" />
        <Option t={bb} tId={bId} letter="B" jp="[大胸筋|だいきょうきん]" id="otot dada" />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center", marginTop: 4 }}>
          <Tag bg={BRAND.ink} size={46}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 12 · CTA (same as video 33–38) ----------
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
  joints: Joints,
  pairs: Pairs,
  ankle: Ankle,
  muscleUpper: MuscleUpper,
  muscleLower: MuscleLower,
  contracture: Contracture,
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
export const Video39: React.FC<Video39Props> = ({ captions, pages }) => {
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
