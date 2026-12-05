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
import { Icon45, SkinBlock, type Icon45Kind } from "./Icons45";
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
  type Video45Props,
} from "./timeline";

// Video 45 · 人体の構造と機能⑧ · 感覚器と皮膚 (★★★, kuis A). Same structure as video 44.
const SERIES = "[人体|じんたい]の[構造|こうぞう]と[機能|きのう]⑧";
const STARS = 3;
/** Romaji in the narration (screen spelling), tinted in the subtitle. */
const JP_TERMS = [
  "jintai no kouzou to kinou",
  "kankakuki",
  "hifu",
  "Kousai",
  "Suishoutai",
  "suishoutai",
  "mouyoutai",
  "moumaku",
  "gaiji",
  "Gaiji",
  "chuuji",
  "naiji",
  "Naiji",
  "den'onkei",
  "kan'onkei",
  "gaijidou",
  "komaku",
  "jishoukotsu",
  "tsuchikotsu",
  "kinutakotsu",
  "abumikotsu",
  "Kagyuu",
  "Hankikan",
  "hyouhi",
  "shinpi",
  "hika soshiki",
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

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { ear: "slide", skin: "slide", quiz: "slide" };


// ---------- 0 · Cover (frame 0 = sampul, teks adegan 1) ----------
const HookQuestion: React.FC = () => (
  <>
    <div>
      <Jp text="[目|め]のレンズの[厚|あつ]さを" kanaColor={O} />
    </div>
    <div style={{ color: O }}>
      <Jp text="[変|か]えるのはどこ？" kanaColor={BRAND.ink} />
    </div>
  </>
);

/** eye.png (Servier, 470×385) faces LEFT: cornea, iris, lens (82,190), vitreous, retina band, optic nerve right. */
const EYE_W = 700;
const EYE_LEFT = SAFE.left + (SAFE_WIDTH - EYE_W) / 2 + 20;
const LENS: [number, number] = [82, 190];
/** Our own overlays on the eye image (screen px via p): lens-thickness ring, light arrows, "?" badge, signal dot. */
const EyeOverlay: React.FC<{ p: (x: number, y: number) => [number, number]; k: number; thick?: number; q?: number; light?: number; sig?: number; fovea?: boolean }> = ({ p, k, thick = -1, q = 0, light = 0, sig = 0, fovea = false }) => {
  const c = p(...LENS);
  const fv = p(370, 190);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
      {light > 0 &&
        [-1, 1].map((sgn) => {
          const a = p(-40, 190 + sgn * 70);
          const e = p(30, 190 + sgn * 34);
          return <line key={sgn} x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={O} strokeWidth={light} strokeLinecap="round" opacity={0.9} />;
        })}
      {/* the black focus circle of the image is only needed in the 網膜 scene */}
      {!fovea && <circle cx={fv[0]} cy={fv[1]} r={23 * k} fill="none" stroke="#FFF7EF" strokeWidth={8 * k} opacity={0.8} />}
      {thick >= 0 && (
        <>
          {/* dim the drawn (thick) lens, then show our lens with its current thickness */}
          <ellipse cx={c[0]} cy={c[1]} rx={31 * k} ry={61 * k} fill="#FFF7EF" opacity={0.88} />
          <ellipse cx={c[0]} cy={c[1]} rx={(15 + 16 * thick) * k} ry={56 * k} fill="#F7EEEC" stroke={O} strokeWidth={6} />
        </>
      )}
      {q > 0.01 && (
        <g opacity={Math.min(1, q)}>
          <circle cx={c[0]} cy={c[1]} r={34} fill="#FFFFFF" stroke={O} strokeWidth={6} />
          <text x={c[0]} y={c[1] + 15} textAnchor="middle" fontSize={44} fontWeight={900} fill={OD} fontFamily="Noto Sans JP, sans-serif">
            ?
          </text>
        </g>
      )}
      {sig > 0 && sig < 1 && <circle cx={p(392 + 74 * sig, 202 + 10 * sig)[0]} cy={p(392 + 74 * sig, 202 + 10 * sig)[1]} r={10} fill="#FFFFFF" stroke={O} strokeWidth={5} />}
    </svg>
  );
};

const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={206}>
      <Row gap={18}>
        <Tag bg={O} size={50}>
          #45
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Bagian 8
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 50, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={`${SERIES} [感覚器|かんかくき]と[皮膚|ひふ]`} kanaColor={BRAND.ink} />
    </Box>
    <Box top={440} style={{ fontSize: 70, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <HookQuestion />
    </Box>
    <div style={{ position: "absolute", top: 700, left: SAFE.left + (SAFE_WIDTH - 600) / 2, width: 600 }}>
      <OrganImg name="eye" width={600} hl={{ lens: 1 }}>
        {(p, k) => <EyeOverlay p={p} k={k} q={1} />}
      </OrganImg>
    </div>
    <Box top={1220} style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
      Lensa mata bisa menebal &amp; menipis.
      <br />
      <span style={{ color: O }}>Bagian mana yang mengaturnya?</span>
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const art = useSpringAt(0, 14);
  const siapa = useSpringAt(b("hkSiapa") - 4, 12);
  const thick = 0.4 + 0.6 * prog(frame, b("hkTebal") - 2, 14) - 1 * prog(frame, b("hkTipis") - 2, 14);
  const q = siapa > 0.5 ? 0.7 + 0.3 * Math.sin(frame * 0.35) : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 220, left: SAFE.left + (SAFE_WIDTH - 600) / 2, width: 600, ...popIn(art, 0.85) }}>
        <OrganImg name="eye" width={600} hl={{ lens: 1 }}>
          {(p, k) => (
            <>
              <EyeOverlay p={p} k={k} thick={thick} q={q} />
              <OrganLabel jp="レンズ" at={p(170, 345)} to={p(90, 240)} on size={34} />
            </>
          )}
        </OrganImg>
      </div>
      <Box top={760} style={{ fontSize: 66, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap", ...popIn(Math.max(0.35, siapa), 0.85) }}>
        <HookQuestion />
      </Box>
      <Box top={1000} style={{ ...rise(siapa, 14), fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3, whiteSpace: "nowrap" }}>
        Siapa yang <span style={{ color: O }}>mengatur ketebalan lensa?</span>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Title (intro card) ----------
const Title: React.FC = () => {
  const b = useBeat();
  const bagian = useSpringAt(b("tiBagian") - 6, 12);
  const series = useSpringAt(b("tiJintai") - 6, 12);
  const card = useSpringAt(b("tiKan") - 8, 14);
  const hifu = useSpringAt(b("tiHifu") - 6, 12);
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(Math.max(0.5, bagian), 0.6)}>
        <Row gap={18}>
          <Tag bg={O} size={50}>
            Bagian 8
          </Tag>
          <StarPill stars={STARS} size={44} />
        </Row>
      </Box>
      <Box top={340} style={{ ...rise(Math.max(0.5, series), 30), fontSize: 76, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={SERIES} kanaColor={BRAND.ink} />
      </Box>
      <Box top={480} style={{ ...rise(Math.max(0.5, series), 20), fontSize: 44, fontWeight: 900, color: BRAND.ink }}>
        Tubuh manusia ⑧
      </Box>
      <Box top={590}>
        <Card accent={O} style={{ ...rise(Math.max(0.35, card), 40), padding: "26px 50px 34px", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{ fontSize: 112, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="[感覚器|かんかくき]と[皮膚|ひふ]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink }}>Organ indra &amp; kulit</div>
          <div style={{ display: "flex", gap: 24, marginTop: 10 }}>
            <Icon45 kind="eye" size={120} />
            <Icon45 kind="ear" size={120} />
            <div style={popIn(Math.max(0.3, hifu), 0.6)}>
              <Icon45 kind="skin" size={120} />
            </div>
          </div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

/** Heading row: big JP term + Indonesian. */
const Head: React.FC<{ jp: string; id: string; t: number; size?: number; extra?: React.ReactNode }> = ({ jp, id, t, size = 84, extra }) => (
  <Box top={196}>
    <Row gap={20} style={rise(t, 30)}>
      <span style={{ fontSize: size, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={BRAND.ink} />
      </span>
      <span style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, marginTop: 30, whiteSpace: "nowrap" }}>{id}</span>
      {extra}
    </Row>
  </Box>
);

/** Info card: optional icon(s) + JP line + Indonesian line. */
const Info: React.FC<{ icons?: Icon45Kind[]; jp: string; id: string; size?: number; style?: React.CSSProperties; on?: boolean }> = ({ icons = [], jp, id, size = 46, style, on = true }) => (
  <Card accent={on ? O : undefined} style={{ display: "inline-flex", alignItems: "center", gap: 18, padding: "6px 26px 12px", ...style }}>
    {icons.map((k) => (
      <Icon45 key={k} kind={k} size={100} />
    ))}
    <div style={{ textAlign: "left" }}>
      <div style={{ fontSize: size, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.2, whiteSpace: "nowrap" }}>{id}</div>
    </div>
  </Card>
);

// ---------- 3 · 虹彩 ----------
const Iris: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const kou = useSpringAt(b("irKousai") - 4, 14);
  const cah = useSpringAt(b("irCahaya") - 4, 14);
  const pupil = prog(frame, b("irCahaya") - 2, 30);
  return (
    <AbsoluteFill>
      <Head jp="[虹彩|こうさい]" id="iris" t={head} size={92} />
      <div style={{ position: "absolute", top: 380, left: EYE_LEFT, width: EYE_W, ...popIn(head, 0.92) }}>
        <OrganImg name="eye" width={EYE_W} hl={{ iris: kou }}>
          {(p, k) => (
            <>
              <EyeOverlay p={p} k={k} light={16 - 10 * pupil} />
              <OrganLabel jp="[虹彩|こうさい]" at={p(120, 20)} to={p(55, 120)} on={kou > 0.5} size={36} />
              <OrganLabel jp="[角膜|かくまく]" at={p(30, 345)} to={p(22, 250)} size={30} />
            </>
          )}
        </OrganImg>
      </div>
      <Box top={1010} style={popIn(Math.max(0.3, cah), 0.85)}>
        <Info icons={["sunD"].filter(() => false) as Icon45Kind[]} jp="[光|ひかり]の[量|りょう]を[調節|ちょうせつ]" id="mengatur jumlah cahaya yang masuk" size={52} />
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 4 · 水晶体 & 毛様体 ----------
const Lens: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const fokus = useSpringAt(b("lnFokus") - 4, 14);
  const mou = useSpringAt(b("lnMou") - 4, 14);
  const dekat = useSpringAt(b("lnDekat") - 4, 14);
  const jauh = useSpringAt(b("lnJauh") - 4, 14);
  const thick = 0.4 + 0.6 * prog(frame, b("lnDekat") - 2, 16) - 1 * prog(frame, b("lnJauh") - 2, 16);
  const nowFar = frame >= b("lnJauh") - 3;
  const chip = (kind: Icon45Kind, jp: string, id: string, t: number, active: boolean) => (
    <div style={{ ...popIn(Math.max(0.2, t), 0.7), opacity: t < 0.5 ? 0.3 : active ? 1 : 0.55 }}>
      <Card accent={active ? O : undefined} style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "4px 20px 10px" }}>
        <Icon45 kind={kind} size={96} />
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text={jp} kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: OD }}>{id}</div>
        </div>
      </Card>
    </div>
  );
  return (
    <AbsoluteFill>
      <Head jp="[水晶体|すいしょうたい]" id="lensa" t={head} size={84} />
      <div style={{ position: "absolute", top: 360, left: EYE_LEFT, width: EYE_W, ...popIn(head, 0.92) }}>
        <OrganImg name="eye" width={EYE_W} hl={mou > 0.5 ? { ciliary: 1 } : { lens: 1 }}>
          {(p, k) => (
            <>
              <EyeOverlay p={p} k={k} thick={thick} />
              <OrganLabel jp="[水晶体|すいしょうたい]" at={p(200, 350)} to={p(92, 235)} on={mou < 0.5} size={32} />
              <OrganLabel jp="[毛様体|もうようたい]" at={p(210, 20)} to={p(84, 92)} on={mou > 0.5} show={Math.max(0.3, mou)} size={32} />
            </>
          )}
        </OrganImg>
      </div>
      <Box top={960} style={rise(Math.max(0.3, fokus), 12)}>
        <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          ピントを<Jp text="[合|あ]わせる" kanaColor={BRAND.ink} />
          <span style={{ fontSize: 28, color: OD }}> mengatur fokus</span>
        </div>
        <div style={{ ...rise(mou, 10), fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <span style={{ color: O }}>
            <Jp text="[毛様体|もうようたい]" kanaColor={BRAND.ink} />
          </span>
          <Jp text="が[厚|あつ]さを[調節|ちょうせつ]" kanaColor={BRAND.ink} />
        </div>
      </Box>
      <div style={{ position: "absolute", top: 1150, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", fontFamily: FONT }}>
        {chip("flower", "[近|ちか]く＝[厚|あつ]く", "dekat = menebal", dekat, dekat > 0.5 && !nowFar)}
        {chip("mountain", "[遠|とお]く＝[薄|うす]く", "jauh = menipis", jauh, nowFar)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5 · 網膜 → 視神経 → 脳 ----------
const RET_W = 640;
const Retina: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const img = useSpringAt(b("rtMou") - 2, 14);
  const sig = prog(frame, b("rtSinyal"), 24);
  const otak = useSpringAt(b("rtOtak") - 6, 14);
  return (
    <AbsoluteFill>
      <Head jp="[網膜|もうまく]" id="retina" t={head} size={92} />
      <div style={{ position: "absolute", top: 400, left: SAFE.left - 10, width: RET_W, ...popIn(head, 0.92) }}>
        <OrganImg name="eye" width={RET_W} hl={sig > 0 ? { nerve: 1 } : { retina: Math.max(0.3, img) }}>
          {(p, k) => (
            <>
              <EyeOverlay p={p} k={k} sig={sig} fovea />
              <OrganLabel jp="[網膜|もうまく]" at={p(250, -25)} to={p(290, 46)} on={sig <= 0} size={32} />
              <OrganLabel jp="[視神経|ししんけい]" at={p(400, 330)} to={p(440, 222)} on={sig > 0} show={Math.max(0.35, sig > 0 ? 1 : 0)} size={30} />
              {/* dashed arrow: optic nerve → brain icon (right of the image) */}
              <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: otak > 0.5 ? 1 : 0.35 }} width={1} height={1}>
                <path d={`M${p(462, 212)[0]} ${p(462, 212)[1]} Q${p(462, 212)[0] + 60} ${p(462, 212)[1] + 10} ${p(462, 212)[0] + 84} ${p(462, 212)[1] - 34}`} fill="none" stroke={OD} strokeWidth={6} strokeDasharray="12 9" strokeLinecap="round" />
                <path d="M-14 -11 L2 0 L-14 11" transform={`translate(${p(462, 212)[0] + 86} ${p(462, 212)[1] - 38}) rotate(-62)`} fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </>
          )}
        </OrganImg>
      </div>
      <div style={{ position: "absolute", top: 470, left: SAFE.left + RET_W + 4, ...popIn(Math.max(0.25, otak), 0.6), opacity: otak > 0.5 ? 1 : 0.35, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Icon45 kind="brainBack" size={190} />
      </div>
      <Box top={980}>
        <div style={{ ...rise(Math.max(0.3, img), 12), fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <span style={{ color: O }}>
            <Jp text="[網膜|もうまく]" kanaColor={BRAND.ink} />
          </span>
          ：<Jp text="[像|ぞう]が[映|うつ]る" kanaColor={BRAND.ink} />
          <span style={{ fontSize: 28, color: OD }}> bayangan terbentuk</span>
        </div>
        <div style={{ ...rise(Math.max(0.3, otak), 12), fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap", marginTop: 8 }}>
          → <Jp text="[視神経|ししんけい]" kanaColor={BRAND.ink} /> →{" "}
          <span style={{ color: O }}>
            <Jp text="[脳|のう]の[後|うし]ろ[側|がわ]" kanaColor={BRAND.ink} />
          </span>
        </div>
        <div style={{ ...rise(Math.max(0.3, otak), 8), fontSize: 28, fontWeight: 900, color: OD }}>saraf optik → otak bagian belakang</div>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 6–9 · Telinga ----------
/** ear.png (Servier): sound from the LEFT; canal → eardrum → middle ear (pink cavity) → inner ear (brown). */
const EAR_CROP: [number, number, number, number] = [0, 140, 1256, 860];
const EAR_W = SAFE_WIDTH;
const EAR_K = EAR_W / EAR_CROP[2];
const EAR_LEFT = SAFE.left;
const EAR_TOP = 450;
const EAR_H = EAR_CROP[3] * EAR_K;
/** Bracket over an x range of the ear image (image px) with a label above. */
const Bracket: React.FC<{ x0: number; x1: number; t: number; children: React.ReactNode }> = ({ x0, x1, t, children }) => (
  <div style={{ position: "absolute", top: EAR_TOP - 122, left: EAR_LEFT + x0 * EAR_K, width: (x1 - x0) * EAR_K, ...popIn(Math.max(0.2, t), 0.8), opacity: t > 0.5 ? 1 : 0.3, fontFamily: FONT }}>
    <div style={{ textAlign: "center", fontSize: 42, fontWeight: 900, color: OD, lineHeight: 1.55, whiteSpace: "nowrap" }}>{children}</div>
    <div style={{ height: 22, borderTop: `7px solid ${OD}`, borderLeft: `7px solid ${OD}`, borderRight: `7px solid ${OD}`, borderRadius: "14px 14px 0 0", margin: "0 6px" }} />
  </div>
);
const EarImg: React.FC<{ hl?: Record<string, number>; t: number; children?: (p: (x: number, y: number) => [number, number]) => React.ReactNode }> = ({ hl, t, children }) => (
  <div style={{ position: "absolute", top: EAR_TOP, left: EAR_LEFT, width: EAR_W, ...popIn(t, 0.94) }}>
    <OrganImg name="ear" width={EAR_W} crop={EAR_CROP} hl={hl}>
      {(p) => children?.(p)}
    </OrganImg>
  </div>
);

const Ear: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 12);
  const gai = useSpringAt(b("erGai") - 4, 14);
  const chuu = useSpringAt(b("erChuu") - 4, 14);
  const nai = useSpringAt(b("erNai") - 4, 14);
  const frame = useCurrentFrame();
  const cur = frame >= b("erNai") - 3 ? 2 : frame >= b("erChuu") - 3 ? 1 : frame >= b("erGai") - 3 ? 0 : -1;
  const ZONES: { part: string; jp: string; id: string; at: [number, number]; to: [number, number]; t: number }[] = [
    { part: "outer", jp: "[外耳|がいじ]", id: "telinga luar", at: [190, 250], to: [140, 470], t: gai },
    { part: "middle", jp: "[中耳|ちゅうじ]", id: "telinga tengah", at: [700, 930], to: [860, 520], t: chuu },
    { part: "inner", jp: "[内耳|ないじ]", id: "telinga dalam", at: [1110, 230], to: [990, 420], t: nai },
  ];
  return (
    <AbsoluteFill>
      <Head jp="[耳|みみ]は3つの[部分|ぶぶん]" id="telinga dibagi 3" t={head} size={76} />
      <EarImg t={head} hl={cur >= 0 ? { [ZONES[cur].part]: 1 } : {}}>
        {(p) =>
          ZONES.map((z, i) => (
            <OrganLabel key={z.part} jp={z.jp} id={z.id} at={p(...z.at)} to={p(...z.to)} on={i === cur} show={z.t > 0.5 ? 1 : 0.35} size={44} />
          ))
        }
      </EarImg>
    </AbsoluteFill>
  );
};

const BONES: { p: string; beat: string; jp: string }[] = [
  { p: "bone1", beat: "cdTsuchi", jp: "ツチ[骨|こつ]" },
  { p: "bone2", beat: "cdKinuta", jp: "キヌタ[骨|こつ]" },
  { p: "bone3", beat: "cdAbumi", jp: "アブミ[骨|こつ]" },
];
const Conduct: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const den = useSpringAt(b("cdDen") - 4, 14);
  const jisho = useSpringAt(b("cdJisho") - 4, 14);
  const wave = frame < b("cdSuara") - 2 ? -1 : Math.min(1, prog(frame, b("cdSuara") - 2, Math.max(10, b("cdKomaku") - b("cdSuara"))));
  const drumOn = frame >= b("cdKomaku") - 3;
  const midOn = frame >= b("cdJisho") - 3;
  const part = midOn ? "middle" : drumOn ? "drum" : frame >= b("cdSuara") - 3 ? "canal" : "";
  const hl: Record<string, number> = part ? { [part]: 1 } : {};
  return (
    <AbsoluteFill>
      <Head jp="[伝音系|でんおんけい]" id="penghantar suara" t={head} size={80} />
      <Bracket x0={20} x1={950} t={den}>
        <Jp text="[外耳|がいじ]＋[中耳|ちゅうじ]" kanaColor={BRAND.ink} />
      </Bracket>
      <EarImg t={head} hl={hl}>
        {(p) => (
          <>
            {wave >= 0 && wave < 1 && <SoundWave at={p(400 + 330 * wave, 585)} />}
            <OrganLabel jp="[外耳道|がいじどう]" at={p(470, 820)} to={p(520, 590)} on={part === "canal"} show={wave >= 0 ? 1 : 0.4} size={34} />
            <OrganLabel jp="[鼓膜|こまく]" at={p(640, 330)} to={p(786, 596)} on={part === "drum"} show={drumOn ? 1 : 0.4} size={34} />
            <OrganLabel jp="[中耳|ちゅうじ]" at={p(1040, 860)} to={p(870, 560)} on={part === "middle"} show={midOn ? 1 : 0.4} size={34} />
          </>
        )}
      </EarImg>
      <div style={{ position: "absolute", top: EAR_TOP + EAR_H + 16, left: SAFE.left, width: SAFE_WIDTH, textAlign: "center", fontFamily: FONT, ...rise(Math.max(0.25, jisho), 12), opacity: jisho > 0.5 ? 1 : 0.35 }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <span style={{ color: O }}>
            <Jp text="[耳小骨|じしょうこつ]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 28, color: OD }}> 3 tulang kecil</span>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 6 }}>
          {BONES.map((x, i) => (
            <BoneChip key={x.p} jp={x.jp} at={b(x.beat)} last={i === 2} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const BoneChip: React.FC<{ jp: string; at: number; last: boolean }> = ({ jp, at, last }) => {
  const t = useSpringAt(at - 4, 12);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ ...popIn(Math.max(0.3, t), 0.7), opacity: t > 0.5 ? 1 : 0.35, background: t > 0.5 ? ACT : "#FFFFFF", border: `4px solid ${t > 0.5 ? OD : "#E6D3C4"}`, borderRadius: 16, padding: "0 14px 4px", fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={BRAND.ink} />
      </div>
      {!last && <span style={{ fontSize: 36, fontWeight: 900, color: OD }}>→</span>}
    </div>
  );
};

const Sense: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const kan = useSpringAt(b("snKan") - 4, 14);
  const kag = useSpringAt(b("snKagyuu") - 4, 14);
  const han = useSpringAt(b("snHan") - 4, 14);
  const sig = prog(frame, b("snSinyal") - 2, 24);
  const isHan = frame >= b("snHan") - 3;
  const hl: Record<string, number> = isHan ? { canals: 1 } : kag > 0.5 ? { cochlea: 1 } : { inner: Math.max(0, kan) };
  return (
    <AbsoluteFill>
      <Head jp="[感音系|かんおんけい]" id="penerima suara" t={head} size={80} />
      <Bracket x0={850} x1={1130} t={kan}>
        <Jp text="[内耳|ないじ]" kanaColor={BRAND.ink} />
      </Bracket>
      <EarImg t={head} hl={hl}>
        {(p) => (
          <>
            {!isHan && sig > 0 && sig < 1 && <SignalDot at={p(1100 + 140 * sig, 560 + 40 * sig)} />}
            <OrganLabel jp="[蝸牛|かぎゅう]" at={p(1120, 800)} to={p(1050, 540)} on={kag > 0.5 && !isHan} show={Math.max(0.35, kag > 0.5 ? 1 : 0)} size={36} />
            <OrganLabel jp="[半規管|はんきかん]" at={p(690, 300)} to={p(900, 380)} on={isHan} show={Math.max(0.35, han > 0.5 ? 1 : 0)} size={36} />
          </>
        )}
      </EarImg>
      <div style={{ position: "absolute", top: EAR_TOP + EAR_H + 20, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", fontFamily: FONT }}>
        <SenseCard t={kag} on={kag > 0.5 && !isHan} jp="[蝸牛|かぎゅう]" id="getaran → sinyal saraf">
          <Icon45 kind="sound" size={84} />
          <span style={{ fontSize: 34, fontWeight: 900, color: OD }}>→</span>
          <Icon45 kind="signal" size={84} />
        </SenseCard>
        <SenseCard t={han} on={isHan} jp="[半規管|はんきかん]" id="keseimbangan">
          <Icon45 kind="scale" size={96} />
        </SenseCard>
      </div>
    </AbsoluteFill>
  );
};
/** Orange sound-wave arcs (our own graphic, drawn over the canal). */
const SoundWave: React.FC<{ at: [number, number] }> = ({ at }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    {[0, 16, 32].map((o) => (
      <path key={o} d={`M${at[0] + o} ${at[1] - 18} Q${at[0] + o + 11} ${at[1]} ${at[0] + o} ${at[1] + 18}`} fill="none" stroke={O} strokeWidth={6} strokeLinecap="round" />
    ))}
  </svg>
);
const SignalDot: React.FC<{ at: [number, number] }> = ({ at }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    <circle cx={at[0]} cy={at[1]} r={10} fill="#FFFFFF" stroke={O} strokeWidth={5} />
  </svg>
);
const SenseCard: React.FC<{ t: number; on: boolean; jp: string; id: string; children: React.ReactNode }> = ({ t, on, jp, id, children }) => (
  <Card accent={on ? O : undefined} style={{ ...popIn(Math.max(0.25, t), 0.7), opacity: t < 0.5 ? 0.3 : on ? 1 : 0.6, width: 420, boxSizing: "border-box", padding: "8px 14px 14px", display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>{children}</div>
    <div style={{ fontSize: 46, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={BRAND.ink} />
    </div>
    <div style={{ fontSize: 30, fontWeight: 900, color: BRAND.ink, whiteSpace: "nowrap" }}>{id}</div>
  </Card>
);

// ---------- 9 · 加齢性難聴 ----------
const Aging: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const highFade = prog(frame, b("agTinggi") - 2, 30);
  const kan = useSpringAt(b("agKan") - 4, 14);
  const jadi = useSpringAt(b("agJadi") - 4, 14);
  const tips: { beat: string; jp: string; id: string }[] = [
    { beat: "agJelas", jp: "はっきり", id: "jelas" },
    { beat: "agPelan", jp: "ゆっくり", id: "perlahan" },
    { beat: "agNada", jp: "[高|たか]すぎない[声|こえ]で", id: "nada jangan terlalu tinggi" },
  ];
  return (
    <AbsoluteFill>
      <Head jp="[加齢性難聴|かれいせいなんちょう]" id="" t={head} size={70} />
      <Box top={318} style={{ ...rise(head, 10), fontSize: 30, fontWeight: 900, color: OD }}>
        gangguan pendengaran karena usia
      </Box>
      <div style={{ position: "absolute", top: 380, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "center", gap: 70, fontFamily: FONT, ...rise(head, 16) }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - 0.75 * highFade }}>
          <Icon45 kind="noteHigh" size={150} />
          <div style={{ fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55 }}>
            <Jp text="[高|たか]い[音|おと]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 900, color: OD }}>nada tinggi</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Icon45 kind="noteLow" size={150} color={OD} />
          <div style={{ fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55 }}>
            <Jp text="[低|ひく]い[音|おと]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 900, color: OD }}>nada rendah</div>
        </div>
      </div>
      <Box top={680} style={rise(Math.max(0.3, highFade), 10)}>
        <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <span style={{ color: O }}>
            <Jp text="[高|たか]い[音|おと]" kanaColor={BRAND.ink} />
          </span>
          <Jp text="から[聞|き]こえにくくなる" kanaColor={BRAND.ink} />
        </div>
      </Box>
      <div style={{ position: "absolute", top: 800, left: SAFE.left, width: SAFE_WIDTH, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontFamily: FONT, ...popIn(Math.max(0.25, kan), 0.85), opacity: kan > 0.5 ? 1 : 0.35 }}>
        <OrganImg name="ear" width={380} crop={[640, 230, 616, 560]} hl={{ inner: kan > 0.5 ? 1 : 0 }}>
          {(p) => (kan > 0.5 ? <AlertBadge at={p(1150, 300)} /> : null)}
        </OrganImg>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <span style={{ color: O }}>
              <Jp text="[感音系|かんおんけい]" kanaColor={BRAND.ink} />
            </span>
            の
          </div>
          <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[問題|もんだい]" kanaColor={BRAND.ink} />
          </div>
        </div>
      </div>
      <Box top={1060} style={popIn(Math.max(0.2, jadi), 0.85)}>
        <Card accent={jadi > 0.5 ? O : undefined} style={{ display: "inline-flex", alignItems: "center", gap: 16, padding: "8px 22px 12px", opacity: jadi > 0.5 ? 1 : 0.3 }}>
          <Icon45 kind="mouth" size={90} />
          {tips.map((x, i) => (
            <TipWord key={x.beat} at={b(x.beat)} jp={x.jp} id={x.id} sep={i < 2} />
          ))}
        </Card>
      </Box>
    </AbsoluteFill>
  );
};
/** "!" in deep orange (not red: no danger sign in this video). */
const AlertBadge: React.FC<{ at: [number, number] }> = ({ at }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    <circle cx={at[0]} cy={at[1]} r={28} fill={OD} stroke="#FFFFFF" strokeWidth={5} />
    <path d={`M${at[0]} ${at[1] - 15} V${at[1] + 4}`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
    <circle cx={at[0]} cy={at[1] + 15} r={5} fill="#FFFFFF" />
  </svg>
);
const TipWord: React.FC<{ at: number; jp: string; id: string; sep: boolean }> = ({ at, jp, id, sep }) => {
  const t = useSpringAt(at - 4, 12);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, opacity: t > 0.5 ? 1 : 0.35 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 38, fontWeight: 900, color: t > 0.5 ? O : BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={BRAND.ink} />
        </div>
        <div style={{ fontSize: 22, fontWeight: 900, color: OD, whiteSpace: "nowrap" }}>{id}</div>
      </div>
      {sep && <span style={{ fontSize: 34, fontWeight: 900, color: BRAND.muted }}>・</span>}
    </div>
  );
};

// ---------- 10 · 皮膚 ----------
/** skin.png (Servier): epidermis = tan top layer, dermis = blue, subcutis = yellow. */
const SK_W = 480;
const SK_TOP = 330;
const LAYERS: { p: string; beat: string; jp: string; at: [number, number]; to: [number, number] }[] = [
  { p: "epi", beat: "skHyou", jp: "[表皮|ひょうひ]", at: [1560, 160], to: [1000, 225] },
  { p: "derm", beat: "skShin", jp: "[真皮|しんぴ]", at: [1560, 560], to: [1060, 620] },
  { p: "sub", beat: "skHika", jp: "[皮下組織|ひかそしき]", at: [1560, 1000], to: [1100, 1040] },
];
const SKIN_FN: { beat: string; kind: Icon45Kind; jp: string; id: string }[] = [
  { beat: "skTouch", kind: "hand", jp: "[触覚|しょっかく]", id: "sentuhan" },
  { beat: "skSuhu", kind: "thermo", jp: "[温度|おんど]", id: "suhu" },
  { beat: "skNyeri", kind: "bolt", jp: "[痛|いた]み", id: "nyeri" },
  { beat: "skLindung", kind: "shield", jp: "[守|まも]る", id: "melindungi" },
  { beat: "skAtur", kind: "drop", jp: "[体温|たいおん]", id: "atur suhu" },
  { beat: "skVit", kind: "sunD", jp: "ビタミンD", id: "vitamin D" },
];
const Skin: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const asam = useSpringAt(b("skAsam") - 4, 14);
  const ats = LAYERS.map((l) => b(l.beat));
  const cur = ats.reduce((c, a, i) => (frame >= a - 3 ? i : c), -1);
  const layersDone = frame >= Math.min(b("skTouch") - 3, b("skHika") + 24);
  const hl: Record<string, number> = cur >= 0 && !layersDone ? { [LAYERS[cur].p]: 1 } : {};
  return (
    <AbsoluteFill>
      <Head jp="[皮膚|ひふ]は3[層|そう]" id="kulit 3 lapis" t={head} size={84} />
      <div style={{ position: "absolute", top: SK_TOP, left: SAFE.left + 20, width: SK_W, ...popIn(head, 0.94) }}>
        <OrganImg name="skin" width={SK_W} hl={hl}>
          {(p) =>
            LAYERS.map((l, i) => (
              <OrganLabel key={l.p} jp={l.jp} at={p(...l.at)} to={p(...l.to)} on={i === cur && !layersDone} show={frame >= ats[i] - 4 ? 1 : 0.3} size={36} />
            ))
          }
        </OrganImg>
      </div>
      <div style={{ position: "absolute", top: 830, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", fontFamily: FONT }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, ...rise(frame >= b("skTouch") - 4 ? 1 : 0, 8), opacity: frame >= b("skTouch") - 4 ? 1 : 0.3 }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.55 }}>
            <Jp text="[感|かん]じる" kanaColor={BRAND.ink} />
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {SKIN_FN.slice(0, 3).map((f) => (
              <SkinFn key={f.beat} f={f} at={b(f.beat)} />
            ))}
          </div>
        </div>
        <div style={{ width: 4, background: "#F3DFD0", borderRadius: 2, margin: "60px 0 0" }} />
        <div style={{ display: "flex", gap: 6, marginTop: 52 }}>
          {SKIN_FN.slice(3).map((f) => (
            <SkinFn key={f.beat} f={f} at={b(f.beat)} />
          ))}
        </div>
      </div>
      <Box top={1120} style={popIn(Math.max(0.2, asam), 0.85)}>
        <Card accent={asam > 0.5 ? O : undefined} style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "4px 26px 10px", opacity: asam > 0.5 ? 1 : 0.3 }}>
          <span style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[表面|ひょうめん]は" kanaColor={BRAND.ink} />
            <span style={{ color: O }}>
              <Jp text="[弱酸性|じゃくさんせい]" kanaColor={BRAND.ink} />
            </span>
          </span>
          <span style={{ fontSize: 28, fontWeight: 900, color: OD }}>permukaan asam lemah</span>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};
const SkinFn: React.FC<{ f: (typeof SKIN_FN)[number]; at: number }> = ({ f, at }) => {
  const t = useSpringAt(at - 4, 12);
  return (
    <div style={{ ...popIn(Math.max(0.2, t), 0.6), opacity: t > 0.5 ? 1 : 0.25, display: "flex", flexDirection: "column", alignItems: "center", width: 138 }}>
      <Icon45 kind={f.kind} size={104} />
      <div style={{ fontSize: 30, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={f.jp} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 22, fontWeight: 900, color: OD, whiteSpace: "nowrap" }}>{f.id}</div>
    </div>
  );
};

// ---------- 11 · 高齢者の皮膚 ----------
const Elder: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 12);
  const tipis = useSpringAt(b("elTipis") - 4, 14);
  const kering = useSpringAt(b("elKering") - 4, 14);
  const luka = useSpringAt(b("elLuka") - 4, 14);
  return (
    <AbsoluteFill>
      <Head jp="[高齢者|こうれいしゃ]の[皮膚|ひふ]" id="kulit lansia" t={head} size={76} />
      <div style={{ position: "absolute", top: 400, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontFamily: FONT, ...rise(head, 20) }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: 0.6 }}>
          <SkinBlock width={410} />
          <div style={{ fontSize: 30, fontWeight: 900, color: BRAND.muted, marginTop: 6 }}>kulit biasa</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", ...popIn(Math.max(0.4, tipis), 0.9) }}>
          <SkinBlock width={410} old />
          <div style={{ fontSize: 34, fontWeight: 900, color: O, lineHeight: 1.55, marginTop: 6 }}>
            <Jp text="[高齢者|こうれいしゃ]" kanaColor={BRAND.ink} />
          </div>
        </div>
      </div>
      <Box top={830}>
        <Card accent={O} style={{ display: "inline-block", padding: "8px 30px 14px", ...rise(Math.max(0.3, tipis), 16) }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <span style={{ color: O }}>
              <Jp text="[薄|うす]い" kanaColor={BRAND.ink} />
            </span>
            ・
            <span style={{ color: O, opacity: kering > 0.5 ? 1 : 0.3 }}>
              <Jp text="[乾燥|かんそう]しやすい" kanaColor={BRAND.ink} />
            </span>
          </div>
          <div style={{ ...rise(Math.max(0.2, luka), 10), opacity: luka > 0.5 ? 1 : 0.25, fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            → <span style={{ color: OD }}>
              <Jp text="[傷|きず]つきやすい" kanaColor={BRAND.ink} />
            </span>
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: OD }}>tipis, mudah kering → mudah terluka</div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 12 · 覚えよう ----------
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
          <RecapRow n={1} t={r1} id="ketebalan lensa diatur badan siliaris">
            <div style={recapLine(46)}>
              <Jp text="[水晶体|すいしょうたい]の[厚|あつ]さ＝" kanaColor={O} />
              <span style={{ color: O }}>
                <Jp text="[毛様体|もうようたい]" kanaColor={BRAND.ink} />
              </span>
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={2} t={r2} bg={OD} id="luar & tengah: penghantar · dalam: penerima">
            <div style={recapLine(46)}>
              <Jp text="[外耳|がいじ]・[中耳|ちゅうじ]＝" kanaColor={O} />
              <span style={{ color: O }}>
                <Jp text="[伝音系|でんおんけい]" kanaColor={BRAND.ink} />
              </span>
            </div>
            <div style={recapLine(46)}>
              <Jp text="[内耳|ないじ]＝" kanaColor={O} />
              <span style={{ color: OD }}>
                <Jp text="[感音系|かんおんけい]" kanaColor={BRAND.ink} />
              </span>
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={3} t={r3} id="kulit 3 lapis">
            <div style={recapLine(44)}>
              <Jp text="[皮膚|ひふ]＝" kanaColor={O} />
              <span style={{ color: O }}>
                <Jp text="[表皮|ひょうひ]・[真皮|しんぴ]・[皮下組織|ひかそしき]" kanaColor={BRAND.ink} />
              </span>
            </div>
          </RecapRow>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 13–14 · Kuis (answer NOT revealed, both options the same colour) ----------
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
  const tag = useSpringAt(0, 10);
  const scene = useSpringAt(Math.min(4, b("qzYamada") - 4));
  const ask = useSpringAt(b("qzAsk") - 3);
  const a = useSpringAt(b("qzA"), 14);
  const bb = useSpringAt(b("qzB"), 14);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  const K = O;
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
            <div style={popIn(scene, 0.6)}>
              <Avatar size={140} />
            </div>
            <div>
              <div style={jpLine}>
                <span style={{ color: OD }}>
                  <Jp text="[山田|やまだ]さん" kanaColor={BRAND.ink} />
                </span>
                <Jp text="「[内耳|ないじ]の[仕事|しごと]は、" kanaColor={K} />
              </div>
              <div style={jpLine}>
                <Jp text="[音|おと]を[聞|き]くことだけ」" kanaColor={K} />
              </div>
            </div>
          </div>
          <div style={{ ...jpLine, ...rise(ask, 12), textAlign: "center", marginTop: 4 }}>
            <Jp text="[山田|やまだ]さんの" kanaColor={BRAND.ink} />
            <span style={{ color: O }}>まちがい</span>
            <Jp text="を[示|しめ]す[部分|ぶぶん]は？" kanaColor={BRAND.ink} />
          </div>
          <div style={{ ...rise(scene, 12), alignSelf: "stretch", marginTop: 6, background: "#FFF3EA", borderRadius: 20, padding: "8px 18px 10px", textAlign: "left" }}>
            <div style={idLine}>
              <Jp text="[山田|やまだ]さん" kanaColor={BRAND.ink} />: &quot;Telinga dalam hanya untuk mendengar.&quot;
            </div>
            <div style={{ ...idLine, ...rise(ask, 6) }}>Bagian mana yang membuktikan dia keliru?</div>
          </div>
        </Card>
        <Option t={a} letter="A" jp="[半規管|はんきかん]" id="saluran setengah lingkaran" />
        <Option t={bb} letter="B" jp="[蝸牛|かぎゅう]" id="koklea (rumah siput)" />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center", marginTop: 4 }}>
          <Tag bg={BRAND.ink} size={46}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 15 · CTA (same as video 33–44) ----------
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
  iris: Iris,
  lens: Lens,
  retina: Retina,
  ear: Ear,
  conduct: Conduct,
  sense: Sense,
  aging: Aging,
  skin: Skin,
  elder: Elder,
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
export const Video45: React.FC<Video45Props> = ({ captions, pages }) => {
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
