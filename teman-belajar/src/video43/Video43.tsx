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
import { BigDrop, BladderGauge, FILTER_LABEL_POS, FLOW_AT, FilterUnit, SmallBottle, Tubule, URI_LABEL_POS, UrethraPanel, UrinaryFigure, gaugeY, type UPart } from "./Icons43";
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
  type Video43Props,
} from "./timeline";

// Video 43 · 人体の構造と機能⑥ · 腎臓と泌尿器 (★★★, kuis A). Same structure as video 42.
const SERIES = "[人体|じんたい]の[構造|こうぞう]と[機能|きのう]⑥";
const STARS = 3;
/** Romaji in the narration (screen spelling), tinted in the subtitle. */
const JP_TERMS = [
  "jintai no kouzou to kinou",
  "jinzou",
  "hinyouki",
  "shikyuutai",
  "gennyou",
  "Gennyou",
  "nyousaikan",
  "nyoukan",
  "Nyoukan",
  "nyoudou",
  "Nyoudou",
  "boukou",
  "zenritsusen",
  "nyouro kansenshou",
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

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { kidney: "slide", tract: "slide", quiz: "slide" };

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
      <Jp text="[毎日|まいにち][約|やく]150Lろ[過|か]…" kanaColor={O} />
    </div>
    <div style={{ color: O }}>
      <Jp text="なのに[尿|にょう]は1〜2Lだけ？" kanaColor={BRAND.ink} />
    </div>
  </>
);

const Compare: React.FC<{ big: number; small: number; q: number }> = ({ big, small, q }) => (
  <Row gap={40} style={{ alignItems: "flex-end" }}>
    <div style={{ ...popIn(big, 0.6), display: "flex", flexDirection: "column", alignItems: "center" }}>
      <BigDrop size={230} />
      <div style={{ fontSize: 96, fontWeight: 900, color: O, lineHeight: 1.1 }}>150L</div>
    </div>
    <div style={{ ...popIn(q, 0.4), fontSize: 150, fontWeight: 900, color: OD, lineHeight: 1, marginBottom: 90 }}>？</div>
    <div style={{ ...popIn(small, 0.6), display: "flex", flexDirection: "column", alignItems: "center" }}>
      <SmallBottle size={150} />
      <div style={{ fontSize: 80, fontWeight: 900, color: OD, lineHeight: 1.1 }}>1〜2L</div>
    </div>
  </Row>
);

const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={206}>
      <Row gap={18}>
        <Tag bg={O} size={50}>
          #43
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Bagian 6
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 52, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={`${SERIES} [腎臓|じんぞう]と[泌尿器|ひにょうき]`} kanaColor={BRAND.ink} />
    </Box>
    <Box top={440} style={{ fontSize: 70, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <HookQuestion />
    </Box>
    <Box top={720}>
      <Compare big={1} small={1} q={1} />
    </Box>
    <Box top={1170} style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
      Setiap hari menyaring ±150 liter…
      <br />
      tapi urin hanya <span style={{ color: O }}>1–2 liter?</span>
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const art = useSpringAt(0, 14);
  const liter = useSpringAt(b("hkLiter") - 4, 12);
  const sisa = useSpringAt(b("hkSisa") - 4, 12);
  return (
    <AbsoluteFill>
      <Box top={200} style={{ fontSize: 70, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <div style={popIn(art, 0.8)}>
          <Jp text="[毎日|まいにち][約|やく]150Lろ[過|か]…" kanaColor={O} />
        </div>
        <div style={{ color: O, ...popIn(Math.max(0.3, liter), 0.8) }}>
          <Jp text="なのに[尿|にょう]は1〜2Lだけ？" kanaColor={BRAND.ink} />
        </div>
      </Box>
      <Box top={480}>
        <Compare big={art} small={liter} q={sisa} />
      </Box>
      <Box top={960} style={{ ...rise(sisa, 16) }}>
        <Tag bg={BRAND.ink} size={50} style={{ whiteSpace: "nowrap" }}>
          Ke mana <span style={{ color: "#FFC078" }}>sisanya?</span>
        </Tag>
      </Box>
      <Box top={1090} style={{ ...rise(art, 12), fontSize: 38, fontWeight: 900, color: BRAND.ink }}>
        ±150 liter disaring, urin hanya 1–2 liter
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Title (intro card) ----------
const Title: React.FC = () => {
  const b = useBeat();
  const bagian = useSpringAt(b("tiBagian") - 6, 12);
  const series = useSpringAt(b("tiJintai") - 6, 12);
  const card = useSpringAt(b("tiJinzou") - 8, 14);
  const hin = useSpringAt(b("tiHinyouki") - 6, 14);
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(Math.max(0.5, bagian), 0.6)}>
        <Row gap={18}>
          <Tag bg={O} size={50}>
            Bagian 6
          </Tag>
          <StarPill stars={STARS} size={44} />
        </Row>
      </Box>
      <Box top={340} style={{ ...rise(Math.max(0.5, series), 30), fontSize: 76, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={SERIES} kanaColor={BRAND.ink} />
      </Box>
      <Box top={480} style={{ ...rise(Math.max(0.5, series), 20), fontSize: 44, fontWeight: 900, color: BRAND.ink }}>
        Tubuh manusia ⑥
      </Box>
      <Box top={590}>
        <Card accent={O} style={{ ...rise(Math.max(0.35, card), 40), padding: "26px 50px 34px", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{ fontSize: 110, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="[腎臓|じんぞう]" kanaColor={BRAND.ink} />
            <span style={{ color: BRAND.ink }}>と</span>
            <span style={{ ...rise(Math.max(0.3, hin), 0, 30), display: "inline-block" }}>
              <Jp text="[泌尿器|ひにょうき]" kanaColor={BRAND.ink} />
            </span>
          </div>
          <div style={{ fontSize: 48, fontWeight: 900, color: BRAND.ink }}>Ginjal &amp; saluran kemih</div>
          <UrinaryFigure width={190} hl={{ kidney: 1, ureter: hin > 0.5 ? 1 : 0, bladder: hin > 0.5 ? 1 : 0, urethra: hin > 0.5 ? 1 : 0 }} />
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3 · 腎臓 ----------
const URI_W = 440;
const URI_K = URI_W / 400;
const URI_LABELS: { p: UPart; jp: string }[] = [
  { p: "kidney", jp: "[腎臓|じんぞう]" },
  { p: "ureter", jp: "[尿管|にょうかん]" },
  { p: "bladder", jp: "[膀胱|ぼうこう]" },
  { p: "urethra", jp: "[尿道|にょうどう]" },
];
const UriLabels: React.FC<{ hl: Partial<Record<UPart, number>>; only?: UPart[] }> = ({ hl, only }) => (
  <>
    {URI_LABELS.filter((l) => !only || only.includes(l.p)).map((l) => (
      <Label key={l.p} jp={l.jp} x={URI_LABEL_POS[l.p][0]} y={URI_LABEL_POS[l.p][1]} k={URI_K} on={(hl[l.p] ?? 0) > 0.5} size={30} />
    ))}
  </>
);

const Kidney: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const sampah = useSpringAt(b("kdSampah") - 4, 14);
  const urin = useSpringAt(b("kdUrin") - 4, 14);
  const flow = frame >= b("kdUrin") ? FLOW_AT.bladder * prog(frame, b("kdUrin"), 40) : -1;
  const hl = { kidney: 1 };
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={20} style={rise(head, 30)}>
          <span style={{ fontSize: 96, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[腎臓|じんぞう]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>ginjal</span>
        </Row>
      </Box>
      <Box top={356} style={rise(head, 12)}>
        <Row>
          <SideLabels width={URI_W + 60} size={34} />
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 420, left: SAFE.left + (SAFE_WIDTH - URI_W) / 2, width: URI_W, ...popIn(head, 0.92) }}>
        <UrinaryFigure width={URI_W} hl={hl} flow={flow} fill={0.35} />
        <UriLabels hl={hl} only={["kidney"]} />
      </div>
      <Box top={1030}>
        <Card accent={O} style={{ ...rise(sampah, 20), display: "inline-block", padding: "4px 26px 12px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[血液|けつえき]から[老廃物|ろうはいぶつ]・[余分|よぶん]なものをろ[過|か]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: OD }}>menyaring sampah &amp; zat berlebih dari darah</div>
          <div style={{ ...rise(urin, 10), fontSize: 44, fontWeight: 900, color: O, lineHeight: 1.55, whiteSpace: "nowrap", marginTop: 4 }}>
            → <Jp text="[尿|にょう]として[排出|はいしゅつ]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ ...rise(urin, 6), fontSize: 28, fontWeight: 900, color: OD }}>dibuang sebagai urin</div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 4 · 糸球体 → ボウマン嚢 = 原尿 ----------
const FL_SIZE = 600;
const FL_K = FL_SIZE / 400;
const Filter: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const shi = useSpringAt(b("flShi") - 4, 14);
  const bow = useSpringAt(b("flBow") - 4, 14);
  const gen = useSpringAt(b("flGen") - 4, 12);
  const angka = useSpringAt(b("flAngka") - 4, 12);
  const drip = prog(frame, b("flCairan") - 4, 20);
  return (
    <AbsoluteFill>
      <Box top={200}>
        <Row gap={16} style={{ whiteSpace: "nowrap" }}>
          <div style={{ ...popIn(Math.max(0.4, shi), 0.8), textAlign: "center" }}>
            <div style={{ fontSize: 60, fontWeight: 900, color: O, lineHeight: 1.45 }}>
              <Jp text="[糸球体|しきゅうたい]" kanaColor={BRAND.ink} />
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: BRAND.ink }}>gumpalan pembuluh darah kecil</div>
          </div>
          <span style={{ ...rise(bow, 0, -20), fontSize: 56, fontWeight: 900, color: OD }}>→</span>
          <div style={{ ...popIn(bow, 0.8), textAlign: "center" }}>
            <div style={{ fontSize: 60, fontWeight: 900, color: OD, lineHeight: 1.45 }}>
              ボウマン<Jp text="[嚢|のう]" kanaColor={BRAND.ink} />
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: BRAND.ink }}>kapsul Bowman</div>
          </div>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 400, left: SAFE.left + (SAFE_WIDTH - FL_SIZE) / 2, width: FL_SIZE, ...popIn(head, 0.92) }}>
        <FilterUnit size={FL_SIZE} frame={frame} drip={drip} />
        <Label jp="[糸球体|しきゅうたい]" x={200} y={262} k={FL_K} on={shi > 0.5 && bow < 0.5} size={30} />
        <Label jp="ボウマン[嚢|のう]" x={FILTER_LABEL_POS.bowman[0]} y={FILTER_LABEL_POS.bowman[1]} k={FL_K} on={bow > 0.5} size={30} />
        <Label jp="[原尿|げんにょう]" x={FILTER_LABEL_POS.out[0] + 26} y={FILTER_LABEL_POS.out[1]} k={FL_K} on show={gen} size={30} />
      </div>
      <Box top={1030} style={popIn(gen, 0.8)}>
        <Card accent={O} style={{ display: "inline-flex", alignItems: "center", gap: 22, padding: "4px 30px 12px", whiteSpace: "nowrap" }}>
          <div>
            <div style={{ fontSize: 64, fontWeight: 900, color: O, lineHeight: 1.45 }}>
              <Jp text="[原尿|げんにょう]" kanaColor={BRAND.ink} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: OD }}>urin awal</div>
          </div>
          <div style={{ ...rise(angka, 0, 30), fontSize: 54, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5 }}>
            <Jp text="[約|やく]150〜200L／[日|にち]" kanaColor={BRAND.ink} />
          </div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 5 · 尿細管: 再吸収 ----------
const TB_W = 740;
const TB_K = TB_W / 400;
const REABS: { beat: string; jp: string; id?: string }[] = [
  { beat: "rbPersen", jp: "[水|みず]の[約|やく]99%", id: "air" },
  { beat: "rbNat", jp: "ナトリウム", id: "natrium" },
  { beat: "rbGlu", jp: "ブドウ[糖|とう]", id: "glukosa" },
  { beat: "rbAmi", jp: "アミノ[酸|さん]", id: "asam amino" },
];
const Reabs: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const ser = useSpringAt(b("rbDiserap") - 4, 14);
  const jadi = useSpringAt(b("rbJadi") - 4, 14);
  const big = useSpringAt(b("rbPersen") + 10, 10);
  const arrows = REABS.map((r) => prog(frame, b(r.beat) - 2, 14));
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={20} style={rise(head, 30)}>
          <span style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[尿細管|にょうさいかん]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 38, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>saluran kecil ginjal</span>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 360, left: SAFE.left + (SAFE_WIDTH - TB_W) / 2, width: TB_W, ...popIn(head, 0.92) }}>
        <Tubule width={TB_W} frame={frame} arrows={arrows} drop={jadi} />
        <Label jp="[血液|けつえき]" x={44} y={40} k={TB_K} on={ser > 0.5} size={28} />
        <Label jp="[尿|にょう]" x={330} y={292} k={TB_K} on show={jadi} size={30} />
        {/* big 99% over the tube */}
        <div style={{ position: "absolute", left: 100 * TB_K, top: 196 * TB_K, ...popIn(big, 0.5), fontSize: 110, fontWeight: 900, color: O, lineHeight: 1, textShadow: "0 4px 0 #FFFFFF, 0 -4px 0 #FFFFFF, 4px 0 0 #FFFFFF, -4px 0 0 #FFFFFF" }}>
          99%
        </div>
      </div>
      <div style={{ position: "absolute", top: 980, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "center", gap: 12, fontFamily: FONT }}>
        {REABS.map((r) => (
          <ReabsChip key={r.beat} jp={r.jp} id={r.id} at={b(r.beat)} />
        ))}
      </div>
      <Box top={1110} style={rise(ser, 14)}>
        <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <span style={{ color: O }}>
            <Jp text="[再吸収|さいきゅうしゅう]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 30, color: OD }}> diserap kembali ke darah</span>
        </div>
      </Box>
      <Box top={1210} style={popIn(jadi, 0.8)}>
        <Tag bg={OD} size={44} style={{ whiteSpace: "nowrap" }}>
          → <Jp text="[尿|にょう] [約|やく]1〜2L／[日|にち]" kanaColor="#FFFFFF" />
        </Tag>
      </Box>
    </AbsoluteFill>
  );
};
const ReabsChip: React.FC<{ jp: string; id?: string; at: number }> = ({ jp, id, at }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <div style={{ ...rise(t, 20), background: ACT, border: `4px solid ${OD}`, borderRadius: 18, padding: "0 12px 4px", textAlign: "center" }}>
      <div style={{ fontSize: 36, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={BRAND.ink} />
      </div>
      {id && <div style={{ fontSize: 22, fontWeight: 900, color: OD, lineHeight: 1.1, whiteSpace: "nowrap" }}>{id}</div>}
    </div>
  );
};

// ---------- 6–7 · 尿管 → 膀胱 (one scene, same diagram) ----------
const PLine: React.FC<{ t: number; jp?: string; id?: string; size?: number; color?: string; children?: React.ReactNode }> = ({ t, jp, id, size = 36, color = BRAND.ink, children }) => (
  <div style={{ ...rise(t, 14), textAlign: "left" }}>
    <div style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1.55, whiteSpace: "nowrap" }}>
      {jp && <Jp text={jp} kanaColor={BRAND.ink} />}
      {children}
    </div>
    {id && <div style={{ fontSize: 26, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{id}</div>}
  </div>
);

const Tract: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const isBl = frame >= b("blStart") - 3;
  const tIn = useSpringAt((isBl ? b("blStart") : 0) - 3, 14);
  const cm = useSpringAt(b("urCm") - 4, 14);
  const tiga = useSpringAt(b("urTiga") - 4, 14);
  const batu = useSpringAt(b("urBatu") - 4, 14);
  const cap = useSpringAt(b("blLima") - 4, 14);
  const rasa = useSpringAt(b("blRasa") - 4, 14);
  // bladder level: one direction only (0.15 → 0.3 → 0.5), never back
  const level = 0.15 + 0.15 * prog(frame, b("blBou"), 20) + 0.2 * prog(frame, b("blIsi"), 30);
  const hl: Partial<Record<UPart, number>> = isBl ? { bladder: 1 } : { ureter: 1 };
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 12), width: URI_W, left: SAFE.left - 10 }}>
        <SideLabels width={URI_W + 40} size={32} />
      </Box>
      <div style={{ position: "absolute", top: 262, left: SAFE.left - 10, width: URI_W, ...popIn(head, 0.92) }}>
        <UrinaryFigure width={URI_W} hl={hl} fill={level} narrows={isBl ? 0 : tiga} pulse={frame * 0.25} stone={isBl ? 1 : batu} />
        <UriLabels hl={hl} />
        {!isBl && (
          <div style={{ position: "absolute", left: 280 * URI_K, top: 262 * URI_K, ...rise(cm, 10), fontSize: 34, fontWeight: 900, color: OD, whiteSpace: "nowrap", lineHeight: 1.5 }}>
            <Jp text="[約|やく]30cm" kanaColor={BRAND.ink} />
          </div>
        )}
      </div>
      <div key={isBl ? "bl" : "ur"} style={{ position: "absolute", top: 220, left: 536, width: 1080 - 536 - SAFE.right + 40, display: "flex", flexDirection: "column", gap: 10, fontFamily: FONT }}>
        {!isBl ? (
          <>
            <div style={{ ...popIn(Math.max(0.4, tIn), 0.85), whiteSpace: "nowrap" }}>
              <span style={{ fontSize: 76, fontWeight: 900, color: O, lineHeight: 1.45 }}>
                <Jp text="[尿管|にょうかん]" kanaColor={BRAND.ink} />
              </span>
              <span style={{ fontSize: 36, fontWeight: 900, color: BRAND.ink }}> ureter</span>
            </div>
            <PLine t={Math.max(0.4, tIn)} jp="[腎臓|じんぞう]から[膀胱|ぼうこう]へ" id="dari ginjal ke kandung kemih" />
            <PLine t={cm} jp="[約|やく]30cm" size={44} color={O} />
            <PLine t={tiga} jp="[狭|せま]いところが3か[所|しょ]" id="3 bagian menyempit" />
            <PLine t={batu} jp="→ [尿路結石|にょうろけっせき]が" size={34} color={OD} />
            <PLine t={batu} jp="できやすい" id="batu saluran kemih mudah terjadi" size={34} color={OD} />
          </>
        ) : (
          <>
            <div style={{ ...popIn(tIn, 0.85), whiteSpace: "nowrap" }}>
              <span style={{ fontSize: 76, fontWeight: 900, color: O, lineHeight: 1.45 }}>
                <Jp text="[膀胱|ぼうこう]" kanaColor={BRAND.ink} />
              </span>
              <span style={{ fontSize: 34, fontWeight: 900, color: BRAND.ink }}> kandung kemih</span>
            </div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 6, ...rise(tIn, 16) }}>
              <div style={{ position: "relative" }}>
                <BladderGauge height={400} level={level} urge={rasa} cap={cap} />
              </div>
              <div style={{ position: "relative", width: 190, height: 400 }}>
                <div style={{ position: "absolute", top: (gaugeY(500) / 320) * 400 - 46, left: 0, ...rise(cap, 10), whiteSpace: "nowrap" }}>
                  <div style={{ fontSize: 32, fontWeight: 900, color: OD, lineHeight: 1.5 }}>
                    <Jp text="[容量|ようりょう]" kanaColor={BRAND.ink} />
                  </div>
                  <div style={{ fontSize: 30, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5 }}>
                    <Jp text="[約|やく]500mL" kanaColor={BRAND.ink} />
                  </div>
                </div>
                <div style={{ position: "absolute", top: (gaugeY(300) / 320) * 400 + 4, left: 0, ...rise(rasa, 10), whiteSpace: "nowrap" }}>
                  <div style={{ fontSize: 28, fontWeight: 900, color: BRAND.ink, lineHeight: 1.4 }}>150〜300mLで</div>
                  <div style={{ fontSize: 36, fontWeight: 900, color: O, lineHeight: 1.5 }}>
                    <Jp text="[尿意|にょうい]" kanaColor={BRAND.ink} />
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: OD, lineHeight: 1.2, whiteSpace: "normal" }}>rasa ingin buang air kecil</div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 8–9 · 尿道: laki-laki vs perempuan, lalu infeksi ----------
const Urethra: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const laki = useSpringAt(b("utLaki") - 4, 14);
  const zen = useSpringAt(b("utZen") - 4, 14);
  const per = useSpringAt(b("utPer") - 4, 14);
  const inf = frame >= b("inStart") - 3;
  const infT = useSpringAt(b("inStart") - 3, 14);
  const kan = useSpringAt(b("inKan") - 4, 14);
  const bug = inf ? prog(frame, b("inNaik") - 6, 36) : -1;
  const panel = (kind: "m" | "f", t: number) => {
    const isM = kind === "m";
    const dim = inf && isM ? 0.4 : 1;
    return (
      <Card accent={(inf ? !isM : t > 0.5) ? O : undefined} style={{ ...rise(Math.max(0.3, t), 30), width: 410, boxSizing: "border-box", padding: "16px 10px 14px", display: "flex", flexDirection: "column", alignItems: "center", opacity: dim }}>
        <div style={{ position: "relative" }}>
          <UrethraPanel kind={kind} height={430} hl={t > 0.5 ? 1 : 0} bug={!isM ? bug : -1} frame={frame} />
          {isM && (
            <div style={{ position: "absolute", left: 196 + 58, top: 146 * (430 / 360), ...rise(zen, 0, -20) }}>
              <Label jp="[前立腺|ぜんりつせん]" x={0} y={0} k={1} on={zen > 0.5} size={28} />
            </div>
          )}
        </div>
        <div style={{ fontSize: 50, fontWeight: 900, color: isM ? OD : O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={isM ? "[男性|だんせい]" : "[女性|じょせい]"} kanaColor={BRAND.ink} />
          <span style={{ fontSize: 30, color: BRAND.ink }}> {isM ? "laki-laki" : "perempuan"}</span>
        </div>
        <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>{isM ? "16〜18cm" : "3〜4cm"}</div>
      </Card>
    );
  };
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={20} style={rise(head, 30)}>
          <span style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[尿道|にょうどう]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>uretra</span>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 350, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", fontFamily: FONT }}>
        {panel("m", laki)}
        {panel("f", per)}
      </div>
      {inf && (
        <Box top={1050} style={popIn(infT, 0.85)}>
          <Card accent={O} style={{ display: "inline-block", padding: "4px 26px 12px", textAlign: "center" }}>
            <div style={{ fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
              <Jp text="[女性|じょせい]は[尿道|にょうどう]が[短|みじか]い → [細菌|さいきん]が[膀胱|ぼうこう]に[入|はい]りやすい" kanaColor={BRAND.ink} />
            </div>
            <div style={{ ...rise(kan, 10), fontSize: 40, fontWeight: 900, color: O, lineHeight: 1.55, whiteSpace: "nowrap" }}>
              → <Jp text="[尿路感染症|にょうろかんせんしょう]になりやすい" kanaColor={BRAND.ink} />
            </div>
            <div style={{ ...rise(kan, 6), fontSize: 28, fontWeight: 900, color: OD }}>lebih rentan infeksi saluran kemih</div>
          </Card>
        </Box>
      )}
    </AbsoluteFill>
  );
};

// ---------- 10 · 覚えよう ----------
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

const RC_CHAIN: { beat: string; jp: string; p: UPart }[] = [
  { beat: "rcJin", jp: "[腎臓|じんぞう]", p: "kidney" },
  { beat: "rcKan", jp: "[尿管|にょうかん]", p: "ureter" },
  { beat: "rcBou", jp: "[膀胱|ぼうこう]", p: "bladder" },
  { beat: "rcDou", jp: "[尿道|にょうどう]", p: "urethra" },
];

const Recap: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const r1 = useSpringAt(b("rcJalur") - 3);
  const r2 = useSpringAt(b("rcGen") - 3);
  const r3 = useSpringAt(b("rcUretra") - 3);
  const ats = RC_CHAIN.map((c) => b(c.beat));
  const cur = ats.reduce((c, a, i) => (frame >= a - 3 ? i : c), -1);
  const flowTarget = cur < 0 ? -1 : [FLOW_AT.kidney, FLOW_AT.ureter + 0.2, FLOW_AT.bladder, 1][cur];
  const prevTarget = cur <= 0 ? 0 : [FLOW_AT.kidney, FLOW_AT.ureter + 0.2, FLOW_AT.bladder, 1][cur - 1];
  const flow = cur < 0 ? -1 : prevTarget + (flowTarget - prevTarget) * prog(frame, ats[cur] - 3, 18);
  const hl: Partial<Record<UPart, number>> = cur >= 0 ? { [RC_CHAIN[cur].p]: 1 } : {};
  return (
    <AbsoluteFill>
      <Box top={196} style={popIn(head, 0.7)}>
        <Row gap={28} style={{ alignItems: "flex-end" }}>
          <span style={{ fontSize: 104, fontWeight: 900, color: O, lineHeight: 1.25 }}>
            <Jp text="[覚|おぼ]えよう" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={OD} size={48} style={{ marginBottom: 22 }}>
            INGAT!
          </Tag>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 370, left: SAFE.left + 30, width: SAFE_WIDTH - 30, display: "flex", alignItems: "flex-start", gap: 40, fontFamily: FONT, ...rise(r1, 20) }}>
        <UrinaryFigure width={300} hl={hl} flow={flow} fill={0.35} />
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
            <NumBadge n={1} size={60} bg={O} />
            <span style={{ fontSize: 30, fontWeight: 900, color: OD }}>Jalur urin</span>
          </div>
          {RC_CHAIN.map((c, i) => (
            <React.Fragment key={c.beat}>
              {i > 0 && <div style={{ fontSize: 28, fontWeight: 900, color: i <= cur ? OD : "#D9CFC7", lineHeight: 1, marginLeft: 50 }}>↓</div>}
              <div
                style={{
                  alignSelf: "flex-start",
                  background: i === cur ? ACT : "#FFFFFF",
                  border: `5px solid ${i === cur ? OD : i < cur ? ACT : "#F3DFD0"}`,
                  borderRadius: 20,
                  padding: "0 20px 2px",
                  fontSize: 38,
                  fontWeight: 900,
                  color: BRAND.ink,
                  lineHeight: 1.5,
                  opacity: i <= cur ? 1 : 0.45,
                }}
              >
                <Jp text={c.jp} kanaColor={BRAND.ink} />
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
      <Box top={900} style={rise(r2, 30)}>
        <Card accent={O} style={{ padding: "18px 26px", display: "flex", flexDirection: "column", gap: 12 }}>
          <RecapRow n={2} t={r2} bg={OD} id="urin awal ratusan liter, urin 1–2 L">
            <div style={recapLine(40)}>
              <span style={{ color: O }}>
                <Jp text="[原尿|げんにょう]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="は[約|やく]150〜200L、" kanaColor={O} />
              <Jp text="[尿|にょう]は1〜2L" kanaColor={O} />
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={3} t={r3} id="uretra perempuan pendek → lebih rentan infeksi">
            <div style={recapLine(40)}>
              <Jp text="[女性|じょせい]の[尿道|にょうどう]は[短|みじか]い →" kanaColor={O} />
            </div>
            <div style={recapLine(40)}>
              <span style={{ color: O }}>
                <Jp text="[感染|かんせん]" kanaColor={BRAND.ink} />
              </span>
              しやすい
            </div>
          </RecapRow>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 11–12 · Kuis (answer NOT revealed, both options the same colour) ----------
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
  const scene = useSpringAt(Math.min(4, b("qzBatu") - 4));
  const ask = useSpringAt(b("qzAsk") - 3);
  const a = useSpringAt(b("qzA"), 14);
  const bb = useSpringAt(b("qzB"), 14);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  const K = O;
  const jpLine: React.CSSProperties = { fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.6, whiteSpace: "nowrap", textAlign: "left" };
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
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={popIn(scene, 0.6)}>
              <Avatar size={130} />
            </div>
            <div>
              <div style={jpLine}>
                <span style={{ color: OD }}>
                  <Jp text="[山田|やまだ]さん" kanaColor={BRAND.ink} />
                </span>
                <Jp text="の[腎臓|じんぞう]でできた" kanaColor={K} />
              </div>
              <div style={jpLine}>
                <Jp text="[小|ちい]さな[結石|けっせき]が、" kanaColor={K} />
              </div>
            </div>
          </div>
          <div style={{ ...jpLine, textAlign: "center" }}>
            <Jp text="3か[所|しょ]ある[狭|せま]いところの" kanaColor={K} />
          </div>
          <div style={{ ...jpLine, textAlign: "center" }}>
            <Jp text="1つで[止|と]まった。" kanaColor={K} />
            <span style={{ color: O, ...rise(ask, 0) }}>どこ？</span>
          </div>
          <div style={{ ...rise(scene, 12), alignSelf: "stretch", marginTop: 6, background: "#FFF3EA", borderRadius: 20, padding: "8px 18px 10px", textAlign: "left" }}>
            <div style={idLine}>
              Batu kecil dari ginjal <Jp text="[山田|やまだ]さん" kanaColor={BRAND.ink} /> tersangkut di salah satu dari 3 bagian yang menyempit.
            </div>
            <div style={{ ...idLine, ...rise(ask, 6) }}>Di saluran mana?</div>
          </div>
        </Card>
        <Option t={a} letter="A" jp="[尿管|にょうかん]" id="ureter" />
        <Option t={bb} letter="B" jp="[尿道|にょうどう]" id="uretra" />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center", marginTop: 4 }}>
          <Tag bg={BRAND.ink} size={46}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 13 · CTA (same as video 33–42) ----------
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
  kidney: Kidney,
  filter: Filter,
  reabs: Reabs,
  tract: Tract,
  urethra: Urethra,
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
export const Video43: React.FC<Video43Props> = ({ captions, pages }) => {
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
