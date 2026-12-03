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
import {
  AG_POINTS,
  BoneCell,
  CrackedBone,
  Elder,
  Falling,
  MuscleIcon,
  RoleIcon,
  SPINE_GROUPS,
  Skeleton,
  Spine,
  StandingFigure,
  SwapArrows,
  spineGroupSpan,
  type MuscleKind,
  type RoleKind,
} from "./Icons38";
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
  type Video38Props,
} from "./timeline";

// Video 38 · 人体の構造と機能① · 骨・筋肉 (★★★, kuis B). Same structure as video 37.
const SERIES = "[人体|じんたい]の[構造|こうぞう]と[機能|きのう]①";
const STARS = 3;
/** Romaji in the narration (screen spelling), tinted in the subtitle. */
const JP_TERMS = [
  "jintai no kouzou to kinou",
  "Daitaikotsu keibu",
  "Sekitsui",
  "Jouwankotsu keibu",
  "Toukotsu en'itan",
  "Shiji",
  "Hogo",
  "Undou",
  "Zouketsu",
  "Chozou",
  "Kotsuga saibou",
  "Hakotsu saibou",
  "keitsui",
  "Kyoutsui",
  "Youtsui",
  "Kokkaku-kin",
  "zuii-kin",
  "Heikatsu-kin",
  "fuzuii-kin",
  "Shin-kin",
  "Koujuuryoku-kin",
  "koujuuryoku-kin",
  "sekichuu kiritsu-kin",
  "daiden-kin",
  "daitai shitou-kin",
  "katai santou-kin",
  "Katai santou-kin",
  "kokkaku-kin",
  "kotsuga saibou",
  "hakotsu saibou",
  "Jouwan nitou-kin",
  "Yamada-san",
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

// ---------- custom transition: soft rise + fade (same as video 33–37) ----------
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

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { fracture: "slide", muscle: "slide", quiz: "slide" };

/** Card that glows while its beat is the current one (from `at` until `until`). */
const useLit = (at: number, until: number) => {
  const frame = useCurrentFrame();
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  return frame >= at && frame < until ? glow : frame >= until ? Math.max(0, 1 - off) : 0;
};

// ---------- 0 · Cover (frame 0 = sampul, teks adegan 1) ----------
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={206}>
      <Row gap={18}>
        <Tag bg={O} size={50}>
          #38
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Bagian 1
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 52, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={`${SERIES} [骨|ほね]・[筋肉|きんにく]`} kanaColor={BRAND.ink} />
    </Box>
    <Box top={446} style={{ fontSize: 96, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
      <Jp text="[転|ころ]んだら…" kanaColor={BRAND.ink} />
    </Box>
    <Box top={600}>
      <Bubble size={78} border={O} tail="left">
        <Jp text="どこが[折|お]れやすい？" kanaColor={O} />
      </Bubble>
    </Box>
    <Box top={790}>
      <Row gap={30} style={{ alignItems: "flex-end" }}>
        <Falling size={230} />
        <Skeleton height={360} lit={[1, 1, 1, 1]} />
      </Row>
    </Box>
    <Box top={1180} style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
      Lansia jatuh… tulang mana
      <br />
      yang <span style={{ color: O }}>paling mudah patah?</span>
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const art = useSpringAt(0, 14);
  const patah = useSpringAt(b("hkPatah") - 2, 9);
  const di = useSpringAt(b("hkDi") - 4, 11);
  const empat = useSpringAt(b("hkEmpat") - 4, 11);
  const ujian = useSpringAt(b("hkUjian") - 4, 12);
  return (
    <AbsoluteFill>
      <Box top={220} style={popIn(art, 0.6)}>
        <Row gap={24}>
          <Falling size={220} tilt={Math.min(1, art)} />
          <CrackedBone size={420} crack={patah} />
        </Row>
      </Box>
      <Box top={500} style={{ ...rise(head, 30), fontSize: 96, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <Jp text="[転|ころ]んだら…" kanaColor={BRAND.ink} />
      </Box>
      <Box top={668} style={{ ...rise(head, 20), fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        Lansia jatuh, lalu <span style={{ ...popIn(patah, 0.6), display: "inline-block", color: O }}>tulangnya patah</span>
      </Box>
      <Box top={790} style={popIn(di, 0.5)}>
        <Bubble size={76} border={O} tail="left">
          <Jp text="どこが[折|お]れやすい？" kanaColor={O} />
        </Bubble>
      </Box>
      <Box top={1000} style={{ ...rise(di, 20), fontSize: 50, fontWeight: 900, color: BRAND.ink }}>
        Di mana paling sering?
      </Box>
      <Box top={1090} style={popIn(empat, 0.5)}>
        <Row gap={20}>
          <Tag bg={O} size={56} style={{ lineHeight: 1.5, padding: "2px 34px 8px" }}>
            <Jp text="4か[所|しょ]" kanaColor="#FFFFFF" />
          </Tag>
          <span style={{ fontSize: 48, fontWeight: 900, color: BRAND.ink }}>4 lokasi</span>
        </Row>
      </Box>
      <Box top={1236} style={popIn(ujian, 0.6)}>
        <Row gap={14}>
          <Tag bg={BRAND.ink} size={44}>
            Penting untuk <span style={{ color: "#FFC078" }}>ujian!</span>
          </Tag>
          <StarPill stars={STARS} size={40} />
        </Row>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Title (intro card) ----------
const TOPICS: { n: string; jp: string; id: string; bg: string }[] = [
  { n: "1", jp: "[骨|ほね]", id: "Tulang", bg: O },
  { n: "2", jp: "[筋肉|きんにく]", id: "Otot", bg: OD },
];

const TopicRow: React.FC<{ at: number; t: (typeof TOPICS)[number] }> = ({ at, t }) => {
  const s = useSpringAt(at, 14);
  return (
    <div style={{ ...rise(s, 0, 90), display: "flex", alignItems: "center", gap: 28, textAlign: "left" }}>
      <NumBadge n={t.n} size={96} bg={t.bg} />
      <div style={{ fontSize: 96, fontWeight: 900, color: t.bg, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={t.jp} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink, lineHeight: 1.15 }}>{t.id}</div>
    </div>
  );
};

const Title: React.FC = () => {
  const b = useBeat();
  const bagian = useSpringAt(b("tiBagian") - 6, 12);
  const series = useSpringAt(b("tiJintai") - 6, 12);
  const card = useSpringAt(b("tiTulang") - 8, 14);
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(bagian, 0.6)}>
        <Row gap={18}>
          <Tag bg={O} size={50}>
            Bagian 1
          </Tag>
          <StarPill stars={STARS} size={44} />
        </Row>
      </Box>
      <Box top={340} style={{ ...rise(series, 30), fontSize: 76, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={SERIES} kanaColor={BRAND.ink} />
      </Box>
      <Box top={480} style={{ ...rise(series, 20), fontSize: 44, fontWeight: 900, color: BRAND.ink }}>
        Tubuh manusia ①
      </Box>
      <Box top={600}>
        <Card accent={O} style={{ ...rise(card, 40), padding: "34px 60px 38px", display: "inline-flex", flexDirection: "column", gap: 30 }}>
          <TopicRow t={TOPICS[0]} at={b("tiTulang") - 4} />
          <TopicRow t={TOPICS[1]} at={b("tiOtot") - 4} />
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3 · 骨折しやすい4か所 (kerangka + 4 titik oranye) ----------
const FRACTURES: { jp: string; id: React.ReactNode; beat: string }[] = [
  { jp: "[大腿骨頸部|だいたいこつけいぶ]", id: "pangkal tulang paha", beat: "fr1" },
  {
    jp: "[脊椎|せきつい]",
    id: (
      <>
        tulang belakang
        <br />
        (patah karena tertekan)
      </>
    ),
    beat: "fr2",
  },
  { jp: "[上腕骨頸部|じょうわんこつけいぶ]", id: "pangkal tulang lengan atas", beat: "fr3" },
  {
    jp: "[橈骨遠位端|とうこつえんいたん]",
    id: (
      <>
        ujung tulang pengumpil
        <br />
        (dekat pergelangan tangan)
      </>
    ),
    beat: "fr4",
  },
];

const FractureRow: React.FC<{ n: number; f: (typeof FRACTURES)[number]; at: number; until: number }> = ({ n, f, at, until }) => {
  const t = useSpringAt(at - 4, 14);
  const lit = useLit(at, until);
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{
        ...rise(t, 0, 80),
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "8px 20px 14px",
        textAlign: "left",
        background: lit > 0.5 ? "#FFF7F0" : BRAND.card,
      }}
    >
      <NumBadge n={n} size={64} bg={lit > 0.5 ? O : OD} />
      <div>
        <div style={{ fontSize: 58, fontWeight: 900, color: lit > 0.5 ? O : BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={f.jp} kanaColor={lit > 0.5 ? BRAND.ink : O} />
        </div>
        <div style={{ fontSize: 30, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{f.id}</div>
      </div>
    </Card>
  );
};

const Fracture: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const skel = useSpringAt(T_FRAMES - 2, 14);
  const lit = FRACTURES.map((f) => b(f.beat));
  const dots = [useSpringAt(lit[0] - 3, 10), useSpringAt(lit[1] - 3, 10), useSpringAt(lit[2] - 3, 10), useSpringAt(lit[3] - 3, 10)];
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 30), fontSize: 76, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text="[骨折|こっせつ]しやすい4か[所|しょ]" kanaColor={BRAND.ink} />
      </Box>
      <div style={{ position: "absolute", top: 380, left: SAFE.left - 10, ...popIn(skel, 0.8) }}>
        <Skeleton height={900} lit={dots} numbers />
      </div>
      <div style={{ position: "absolute", top: 400, left: 440, width: 1080 - 440 - SAFE.right + 40, display: "flex", flexDirection: "column", gap: 26, fontFamily: FONT }}>
        {FRACTURES.map((f, i) => (
          <FractureRow key={f.beat} n={i + 1} f={f} at={lit[i]} until={lit[i + 1] ?? 1e9} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4 · 骨は約200個 · 5つの役割 ----------
const ROLES: { jp: string; kind: RoleKind; id: React.ReactNode; beat: string }[] = [
  { jp: "[支持|しじ]", kind: "support", id: "menopang tubuh", beat: "r1" },
  { jp: "[保護|ほご]", kind: "protect", id: "melindungi otak & organ", beat: "r2" },
  {
    jp: "[運動|うんどう]",
    kind: "move",
    id: (
      <>
        bergerak bersama otot
        <br />
        <span style={{ color: OD }}>
          (<Jp text="[関節|かんせつ]＝[支点|してん]" kanaColor={O} />)
        </span>
      </>
    ),
    beat: "r3",
  },
  {
    jp: "[造血|ぞうけつ]",
    kind: "blood",
    id: (
      <>
        membuat sel darah di
        <br />
        <span style={{ color: OD }}>
          <Jp text="[赤色骨髄|せきしょくこつずい]" kanaColor={O} />
        </span>
      </>
    ),
    beat: "r4",
  },
  {
    jp: "[貯蔵|ちょぞう]",
    kind: "store",
    id: (
      <>
        menyimpan
        <br />
        <span style={{ color: OD }}>カルシウム・リン</span>
      </>
    ),
    beat: "r5",
  },
];

const RoleRow: React.FC<{ r: (typeof ROLES)[number]; at: number; until: number }> = ({ r, at, until }) => {
  const t = useSpringAt(at - 4, 14);
  const lit = useLit(at, until);
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{
        ...rise(t, 0, 80),
        display: "flex",
        alignItems: "center",
        gap: 22,
        padding: "8px 24px",
        minHeight: 150,
        boxSizing: "border-box",
        textAlign: "left",
        background: lit > 0.5 ? "#FFF7F0" : BRAND.card,
      }}
    >
      <RoleIcon kind={r.kind} size={112} />
      <div style={{ fontSize: 64, fontWeight: 900, color: lit > 0.5 ? O : BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap", width: 150 }}>
        <Jp text={r.jp} kanaColor={lit > 0.5 ? BRAND.ink : O} />
      </div>
      <div style={{ fontSize: 36, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>{r.id}</div>
    </Card>
  );
};

const Roles: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const dua = useSpringAt(b("rlDua") - 4, 12);
  const lima = useSpringAt(b("rlLima") - 4, 12);
  const ats = ROLES.map((r) => b(r.beat));
  return (
    <AbsoluteFill>
      <Box top={190} style={{ ...rise(head, 30), fontSize: 80, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text="[骨|ほね]は" kanaColor={O} />
        <span style={{ ...popIn(Math.max(head * 0.3, dua), 0.7), display: "inline-block", color: O }}>
          <Jp text="[約|やく]200[個|こ]" kanaColor={BRAND.ink} />
        </span>
      </Box>
      <Box top={330} style={popIn(lima, 0.6)}>
        <Row gap={18}>
          <Tag bg={OD} size={52} style={{ lineHeight: 1.5, padding: "0 32px 8px" }}>
            <Jp text="5つの[役割|やくわり]" kanaColor="#FFFFFF" />
          </Tag>
          <span style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink }}>5 peran</span>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 470, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 16, fontFamily: FONT }}>
        {ROLES.map((r, i) => (
          <RoleRow key={r.beat} r={r} at={ats[i]} until={ats[i + 1] ?? 1e9} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5 · 骨芽細胞 ⇄ 破骨細胞 ----------
const CellCol: React.FC<{ kind: "build" | "break"; t: number; p: number; lit: number; jp: string; id: React.ReactNode }> = ({ kind, t, p, lit, jp, id }) => {
  const c = kind === "build" ? O : OD;
  return (
    <Card
      accent={lit > 0.5 ? c : undefined}
      style={{
        ...rise(t, 60),
        width: 370,
        boxSizing: "border-box",
        padding: "30px 10px 34px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        background: lit > 0.5 ? "#FFF7F0" : BRAND.card,
      }}
    >
      <BoneCell kind={kind} size={290} p={p} />
      <div style={{ fontSize: 66, fontWeight: 900, color: c, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25, textAlign: "center" }}>{id}</div>
    </Card>
  );
};

const Cells: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const bt = useSpringAt(b("clBuild") - 4, 14);
  const bp = useSpringAt(b("clBuild") + 6, 200, 40);
  const kt = useSpringAt(b("clBreak") - 4, 14);
  const kp = useSpringAt(b("clBreak") + 6, 200, 40);
  const lb = useLit(b("clBuild"), b("clBreak"));
  const lk = useLit(b("clBreak"), 1e9);
  return (
    <AbsoluteFill>
      <Box top={210} style={{ ...rise(head, 30), fontSize: 60, fontWeight: 900, color: BRAND.ink }}>
        Tulang terus <span style={{ color: O }}>diperbarui</span>
      </Box>
      <div style={{ position: "absolute", top: 380, left: SAFE.left, width: SAFE_WIDTH, display: "flex", alignItems: "stretch", justifyContent: "space-between", fontFamily: FONT }}>
        <CellCol
          kind="build"
          t={bt}
          p={bp}
          lit={lb}
          jp="[骨芽細胞|こつがさいぼう]"
          id={
            <>
              membuat
              <br />
              <span style={{ color: O }}>tulang baru</span>
            </>
          }
        />
        <div style={{ alignSelf: "center" }}>
          <SwapArrows size={120} p={kt} />
        </div>
        <CellCol
          kind="break"
          t={kt}
          p={kp}
          lit={lk}
          jp="[破骨細胞|はこつさいぼう]"
          id={
            <>
              menghancurkan &amp;
              <br />
              menyerap
              <br />
              <span style={{ color: OD }}>tulang lama</span>
            </>
          }
        />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6 · 脊椎 頸椎7 / 胸椎12 / 腰椎5 ----------
const SPINE_SCALE = 0.98;
const SPINE_TOP = 400;
const VERTS: { jp: string; n: number; id: string; beat: string }[] = [
  { jp: "[頸椎|けいつい]", n: 7, id: "leher", beat: "sp1" },
  { jp: "[胸椎|きょうつい]", n: 12, id: "dada", beat: "sp2" },
  { jp: "[腰椎|ようつい]", n: 5, id: "pinggang", beat: "sp3" },
];

const VertLabel: React.FC<{ v: (typeof VERTS)[number]; gi: number; t: number; lit: number }> = ({ v, gi, t, lit }) => {
  const [y0, y1] = spineGroupSpan(gi);
  const cy = SPINE_TOP + ((y0 + y1) / 2) * SPINE_SCALE;
  const color = SPINE_GROUPS[gi].color;
  return (
    <div style={{ position: "absolute", top: cy - 85, left: 330, height: 170, display: "flex", alignItems: "center", gap: 18, ...rise(t, 0, 70) }}>
      <svg width={40} height={(y1 - y0) * SPINE_SCALE} viewBox={`0 0 40 ${(y1 - y0) * SPINE_SCALE}`} style={{ overflow: "visible", position: "absolute", left: -56, top: 85 - ((y1 - y0) * SPINE_SCALE) / 2 }}>
        <path d={`M6 4 Q30 4 30 24 V${(y1 - y0) * SPINE_SCALE - 24} Q30 ${(y1 - y0) * SPINE_SCALE - 4} 6 ${(y1 - y0) * SPINE_SCALE - 4}`} fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <Card
        accent={lit > 0.5 ? O : undefined}
        style={{ display: "flex", alignItems: "center", gap: 22, padding: "6px 30px 10px", background: lit > 0.5 ? "#FFF7F0" : BRAND.card }}
      >
        <div style={{ fontSize: 66, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
          <Jp text={v.jp} kanaColor={O} />
        </div>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: color, color: gi === 0 ? BRAND.ink : "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontWeight: 900, flexShrink: 0 }}>
          {v.n}
        </div>
        <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink }}>{v.id}</div>
      </Card>
    </div>
  );
};

const SpineScene: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const ats = VERTS.map((v) => b(v.beat));
  const shows = [useSpringAt(ats[0] - 4, 14), useSpringAt(ats[1] - 4, 14), useSpringAt(ats[2] - 4, 14)];
  const lits = [useLit(ats[0], ats[1]), useLit(ats[1], ats[2]), useLit(ats[2], 1e9)];
  const frame = useCurrentFrame();
  const active = frame >= ats[2] ? 2 : frame >= ats[1] ? 1 : frame >= ats[0] ? 0 : -1;
  return (
    <AbsoluteFill>
      <Box top={200}>
        <Row gap={24} style={rise(head, 30)}>
          <span style={{ fontSize: 100, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[脊椎|せきつい]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>tulang belakang</span>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: SPINE_TOP, left: 130 }}>
        <Spine scale={SPINE_SCALE} show={shows.map((s) => Math.max(0.12, s))} active={active} />
      </div>
      <div style={{ position: "absolute", inset: 0, fontFamily: FONT }}>
        {VERTS.map((v, i) => (
          <VertLabel key={v.beat} v={v} gi={i} t={shows[i]} lit={lits[i]} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7 · 筋肉の種類 (3 kolom, kemauan ○ / ×) ----------
const MUSCLES: { kind: MuscleKind; jp: string; vol: string; ok: boolean; id: string; desc: React.ReactNode; beat: string; volBeat: string }[] = [
  {
    kind: "skeletal",
    jp: "[骨格筋|こっかくきん]",
    vol: "＝[随意筋|ずいいきん]",
    ok: true,
    id: "otot rangka",
    desc: (
      <>
        lengan, kaki,
        <br />
        punggung, dll.
      </>
    ),
    beat: "m1",
    volBeat: "m1z",
  },
  {
    kind: "smooth",
    jp: "[平滑筋|へいかつきん]",
    vol: "＝[不随意筋|ふずいいきん]",
    ok: false,
    id: "otot polos",
    desc: (
      <>
        organ dalam
        <br />
        (usus dll.)
      </>
    ),
    beat: "m2",
    volBeat: "m2z",
  },
  {
    kind: "cardiac",
    jp: "[心筋|しんきん]",
    vol: "＝[不随意筋|ふずいいきん]",
    ok: false,
    id: "otot jantung",
    desc: (
      <>
        hanya di
        <br />
        jantung
      </>
    ),
    beat: "m3",
    volBeat: "m3z",
  },
];

const WillPill: React.FC<{ ok: boolean; t: number }> = ({ ok, t }) => (
  <div
    style={{
      ...popIn(t, 0.5),
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      background: ok ? O : "#E9ECEF",
      color: ok ? "#FFFFFF" : "#495057",
      borderRadius: 999,
      padding: "4px 20px 8px",
      fontSize: 34,
      fontWeight: 900,
      lineHeight: 1.2,
      whiteSpace: "nowrap",
    }}
  >
    kemauan <span style={{ fontSize: 46 }}>{ok ? "○" : "×"}</span>
  </div>
);

const MuscleCol: React.FC<{ m: (typeof MUSCLES)[number]; at: number; volAt: number; until: number }> = ({ m, at, volAt, until }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 14);
  const vol = useSpringAt(volAt - 4, 12);
  const lit = useLit(at, until);
  const beat = m.kind === "cardiac" ? Math.max(0, Math.sin(((frame - at) / 30) * Math.PI * 2.4)) * Math.min(1, t) : 0;
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{
        ...rise(t, 60),
        width: 282,
        boxSizing: "border-box",
        padding: "34px 6px 40px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        background: lit > 0.5 ? "#FFF7F0" : BRAND.card,
      }}
    >
      <MuscleIcon kind={m.kind} size={210} beat={beat} />
      <div style={{ fontSize: 62, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={m.jp} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 36, fontWeight: 900, color: BRAND.ink, lineHeight: 1.15 }}>{m.id}</div>
      <div style={{ ...rise(vol, 14), fontSize: 40, fontWeight: 900, color: m.ok ? OD : "#495057", lineHeight: 1.6, whiteSpace: "nowrap", marginTop: 8 }}>
        <Jp text={m.vol} kanaColor={m.ok ? O : "#868E96"} />
      </div>
      <WillPill ok={m.ok} t={vol} />
      <div style={{ fontSize: 34, fontWeight: 900, color: BRAND.muted, lineHeight: 1.3, textAlign: "center", marginTop: 14 }}>{m.desc}</div>
    </Card>
  );
};

const Muscle: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const ats = MUSCLES.map((m) => b(m.beat));
  return (
    <AbsoluteFill>
      <Box top={200}>
        <Row gap={22} style={rise(head, 30)}>
          <span style={{ fontSize: 92, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[筋肉|きんにく]の[種類|しゅるい]" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={OD} size={44} style={{ marginTop: 30 }}>
            3 jenis
          </Tag>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 400, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", alignItems: "stretch", fontFamily: FONT }}>
        {MUSCLES.map((m, i) => (
          <MuscleCol key={m.beat} m={m} at={ats[i]} volAt={b(m.volBeat)} until={ats[i + 1] ?? 1e9} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 8 · 抗重力筋 (siluet berdiri, 4 otot disorot) ----------
const FIG_H = 800;
const FIG_TOP = 500;
const FIG_LEFT = 40;
const AG_ROWS: { jp: string; id: string; beat: string }[] = [
  { jp: "[脊柱起立筋|せきちゅうきりつきん]", id: "punggung", beat: "ag1" },
  { jp: "[大殿筋|だいでんきん]", id: "bokong", beat: "ag2" },
  { jp: "[大腿四頭筋|だいたいしとうきん]", id: "paha", beat: "ag3" },
  { jp: "[下腿三頭筋|かたいさんとうきん]", id: "betis", beat: "ag4" },
];
const AG_ROW_LEFT = 400;
const AG_ROW_TOP = 540;
const AG_ROW_STEP = 186;

const AntiGrav: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const fig = useSpringAt(T_FRAMES - 2, 14);
  const def = useSpringAt(b("agDef") - 4, 12);
  const ats = AG_ROWS.map((r) => b(r.beat));
  const lit = [useSpringAt(ats[0] - 3, 12), useSpringAt(ats[1] - 3, 12), useSpringAt(ats[2] - 3, 12), useSpringAt(ats[3] - 3, 12)];
  const cur = [useLit(ats[0], ats[1]), useLit(ats[1], ats[2]), useLit(ats[2], ats[3]), useLit(ats[3], 1e9)];
  const k = FIG_H / 600;
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 30), fontSize: 96, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <Jp text="[抗重力筋|こうじゅうりょくきん]" kanaColor={BRAND.ink} />
      </Box>
      <Box top={356} style={{ ...rise(def, 16), fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
        Otot penahan tubuh tetap tegak
        <br />
        <span style={{ color: OD }}>melawan gravitasi</span>
      </Box>
      <div style={{ position: "absolute", top: FIG_TOP, left: FIG_LEFT, ...popIn(fig, 0.85) }}>
        <StandingFigure height={FIG_H} lit={lit} />
      </div>
      {/* leader lines muscle → label */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {AG_POINTS.map(([x, y], i) => {
          const sx = FIG_LEFT + x * k;
          const sy = FIG_TOP + y * k;
          const ex = AG_ROW_LEFT - 6;
          const ey = AG_ROW_TOP + i * AG_ROW_STEP + 70;
          const len = Math.hypot(ex - sx, ey - sy);
          return (
            <g key={i} opacity={Math.min(1, lit[i] * 1.5)}>
              <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke={OD} strokeWidth={5} strokeDasharray={len} strokeDashoffset={len * (1 - Math.min(1, lit[i]))} strokeLinecap="round" />
              <circle cx={sx} cy={sy} r={9} fill={OD} stroke="#FFFFFF" strokeWidth={3} />
            </g>
          );
        })}
      </svg>
      {AG_ROWS.map((r, i) => (
        <div key={r.beat} style={{ position: "absolute", top: AG_ROW_TOP + i * AG_ROW_STEP, left: AG_ROW_LEFT, fontFamily: FONT, ...rise(lit[i], 0, 60) }}>
          <Card
            accent={cur[i] > 0.5 ? O : undefined}
            style={{ display: "flex", alignItems: "center", gap: 14, padding: "6px 22px 12px", textAlign: "left", background: cur[i] > 0.5 ? "#FFF7F0" : BRAND.card }}
          >
            <NumBadge n={i + 1} size={56} bg={cur[i] > 0.5 ? O : OD} />
            <div>
              <div style={{ fontSize: 56, fontWeight: 900, color: cur[i] > 0.5 ? O : BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
                <Jp text={r.jp} kanaColor={cur[i] > 0.5 ? BRAND.ink : O} />
              </div>
              <div style={{ fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.1 }}>{r.id}</div>
            </div>
          </Card>
        </div>
      ))}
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
          <RecapRow n={1} t={r1} id="Patah tulang 4 lokasi">
            <div style={{ ...recapLine(52), color: O }}>
              <Jp text="[骨折|こっせつ]4か[所|しょ]" kanaColor={BRAND.ink} />
            </div>
            <div style={recapLine(42)}>
              <Jp text="[大腿骨頸部|だいたいこつけいぶ]・[脊椎|せきつい]・" kanaColor={O} />
            </div>
            <div style={recapLine(42)}>
              <Jp text="[上腕骨頸部|じょうわんこつけいぶ]・[橈骨遠位端|とうこつえんいたん]" kanaColor={O} />
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={2} t={r2} bg={OD} id="Sel pembangun vs penghancur">
            <div style={recapLine(48)}>
              <Jp text="[骨芽細胞|こつがさいぼう]＝" kanaColor={O} />
              <span style={{ color: O }}>つくる</span>
            </div>
            <div style={recapLine(48)}>
              <Jp text="[破骨細胞|はこつさいぼう]＝" kanaColor={O} />
              <span style={{ color: OD }}>こわす</span>
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow
            n={3}
            t={r3}
            id={
              <>
                Hanya otot rangka yang bergerak
                <br />
                sesuai kemauan
              </>
            }
          >
            <div style={recapLine(48)}>
              <Jp text="[随意筋|ずいいきん]は" kanaColor={O} />
              <span style={{ color: O }}>
                <Jp text="[骨格筋|こっかくきん]" kanaColor={BRAND.ink} />
              </span>
              だけ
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
  const scene = useSpringAt(b("qzYamada") - 4);
  const ask = useSpringAt(b("qzAsk") - 3);
  const a = useSpringAt(b("qzA"), 14);
  const aId = useSpringAt(b("qzAId") - 3);
  const bb = useSpringAt(b("qzB"), 14);
  const bId = useSpringAt(b("qzBId") - 3);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  const K = O;
  const jpLine: React.CSSProperties = { fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap", textAlign: "left" };
  const idLine: React.CSSProperties = { fontSize: 33, fontWeight: 900, color: BRAND.ink, lineHeight: 1.35 };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 190, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 16, fontFamily: FONT }}>
        <div style={{ textAlign: "center", ...popIn(tag, 0.5) }}>
          <Tag bg={OD} size={48}>
            クイズ
          </Tag>
        </div>
        <Card style={{ ...rise(scene, 40), padding: "16px 26px 20px", display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={popIn(scene, 0.6)}>
              <Elder size={130} mood="smile" />
            </div>
            <div>
              <div style={jpLine}>
                <span style={{ color: OD }}>
                  <Jp text="[山田|やまだ]さん" kanaColor={BRAND.ink} />
                </span>
                <Jp text="が[立|た]つ" kanaColor={K} />
              </div>
              <div style={jpLine}>
                <Jp text="[練習|れんしゅう]をしている。" kanaColor={K} />
              </div>
            </div>
          </div>
          <div style={{ ...jpLine, ...rise(ask, 12), textAlign: "center" }}>
            <span style={{ color: O }}>
              <Jp text="[抗重力筋|こうじゅうりょくきん]" kanaColor={BRAND.ink} />
            </span>
            はどれ？
          </div>
          <div style={{ ...rise(scene, 12), alignSelf: "stretch", marginTop: 8, background: "#FFF3EA", borderRadius: 20, padding: "10px 20px 12px", textAlign: "left" }}>
            <div style={idLine}>
              <Jp text="[山田|やまだ]さん" kanaColor={O} /> berlatih berdiri tegak.
            </div>
            <div style={{ ...idLine, ...rise(ask, 6) }}>Mana yang termasuk otot anti-gravitasi?</div>
          </div>
        </Card>
        <Option t={a} tId={aId} letter="A" jp="[上腕二頭筋|じょうわんにとうきん]" id="otot lengan atas, penekuk siku" />
        <Option t={bb} tId={bId} letter="B" jp="[下腿三頭筋|かたいさんとうきん]" id="otot betis" />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center", marginTop: 6 }}>
          <Tag bg={BRAND.ink} size={48}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 12 · CTA (same as video 33–37) ----------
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
  fracture: Fracture,
  roles: Roles,
  cells: Cells,
  spine: SpineScene,
  muscle: Muscle,
  antigrav: AntiGrav,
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
export const Video38: React.FC<Video38Props> = ({ captions, pages }) => {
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
