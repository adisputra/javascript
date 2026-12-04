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
import { SwapArrows } from "../video38/Icons38";
import { SideLabels } from "../video40/Icons40";
import { AirwayFigure, Alveolus, Bronchi, BreathChest, Cilia, LOBE_LABEL_POS, LobeLungs, MiniIcon, ResidualLungs, type AirPart } from "./Icons41";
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
  type Video41Props,
} from "./timeline";

// Video 41 · 人体の構造と機能④ · 呼吸器 (★★★, kuis A). Same structure as video 40.
const SERIES = "[人体|じんたい]の[構造|こうぞう]と[機能|きのう]④";
const STARS = 3;
/** Romaji in the narration (screen spelling), tinted in the subtitle. */
const JP_TERMS = [
  "jintai no kouzou to kinou",
  "kokyuuki",
  "Joukidou",
  "Kakidou",
  "bikuu",
  "koukuu",
  "intou",
  "koutou",
  "kikan",
  "kikanshi",
  "saikikanshi",
  "haihou",
  "gasu koukan",
  "Gasu koukan",
  "gaikokyuu",
  "naikokyuu",
  "goensei haien",
  "Kyuusoku",
  "Kosoku",
  "gairokkankin",
  "oukakumaku",
  "Oukakumaku",
  "kyoukuu",
  "fukukuu",
  "Kakutan",
  "Senmou",
  "zankiryou",
  "Satou-san",
];
const UPPER_C = "#FFB07A";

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

// ---------- custom transition: soft rise + fade (same as video 33–39) ----------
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

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { airways: "slide", lobes: "slide", quiz: "slide" };

/** Card that glows while its beat is the current one (from `at` until `until`). */
const useLit = (at: number, until: number) => {
  const frame = useCurrentFrame();
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  return frame >= at && frame < until ? glow : frame >= until ? Math.max(0, 1 - off) : 0;
};

/** Smooth back-and-forth 0..1 (elbow bending), period in frames. */
// ---------- 0 · Cover (frame 0 = sampul, teks adegan 1) ----------
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={206}>
      <Row gap={18}>
        <Tag bg={O} size={50}>
          #41
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Bagian 4
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 52, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={`${SERIES} [呼吸器|こきゅうき]`} kanaColor={BRAND.ink} />
    </Box>
    <Box top={440} style={{ fontSize: 92, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
      <div>
        <Jp text="[息|いき]を[吸|す]うと…" kanaColor={O} />
      </div>
      <div style={{ color: O }}>
        <Jp text="[空気|くうき]はどこを[通|とお]る？" kanaColor={BRAND.ink} />
      </div>
    </Box>
    <Box top={760}>
      <Row>
        <AirwayFigure height={420} flow={0.55} hl={{ nasal: 1, pharynx: 1, larynx: 1, trachea: 1 }} />
      </Row>
    </Box>
    <Box top={1200} style={{ fontSize: 48, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
      Saat menarik napas… udara
      <br />
      lewat <span style={{ color: O }}>jalan mana?</span>
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const art = useSpringAt(0, 14);
  const jalan = useSpringAt(b("hkJalan") - 4, 11);
  const ujian = useSpringAt(b("hkUjian") - 4, 12);
  const flow = (frame % 75) / 75;
  return (
    <AbsoluteFill>
      <Box top={200} style={popIn(art, 0.7)}>
        <Row>
          <AirwayFigure height={460} flow={flow} hl={{ nasal: 1, oral: 1, pharynx: 1, larynx: 1, trachea: 1, bronchi: 1, bronchioles: 1, alveoli: 1 }} />
        </Row>
      </Box>
      <Box top={700} style={{ fontSize: 80, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <div>
          <Jp text="[息|いき]を[吸|す]うと…" kanaColor={O} />
        </div>
        <div style={{ color: O, ...popIn(Math.max(0.4, jalan), 0.7) }}>
          <Jp text="[空気|くうき]はどこを[通|とお]る？" kanaColor={BRAND.ink} />
        </div>
      </Box>
      <Box top={980} style={{ ...rise(jalan, 16), fontSize: 46, fontWeight: 900, color: BRAND.ink }}>
        Lewat jalan mana sampai ke <span style={{ color: O }}>darah?</span>
      </Box>
      <Box top={1100} style={popIn(ujian, 0.6)}>
        <Row gap={14}>
          <Tag bg={BRAND.ink} size={44}>
            Urutannya penting untuk <span style={{ color: "#FFC078" }}>ujian!</span>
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
  const card = useSpringAt(b("tiKokyuuki") - 8, 14);
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(Math.max(0.5, bagian), 0.6)}>
        <Row gap={18}>
          <Tag bg={O} size={50}>
            Bagian 4
          </Tag>
          <StarPill stars={STARS} size={44} />
        </Row>
      </Box>
      <Box top={340} style={{ ...rise(Math.max(0.5, series), 30), fontSize: 76, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={SERIES} kanaColor={BRAND.ink} />
      </Box>
      <Box top={480} style={{ ...rise(series, 20), fontSize: 44, fontWeight: 900, color: BRAND.ink }}>
        Tubuh manusia ④
      </Box>
      <Box top={600}>
        <Card accent={O} style={{ ...rise(card, 40), padding: "30px 60px 40px", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 130, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="[呼吸器|こきゅうき]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink }}>Organ pernapasan</div>
          <MiniIcon kind="air" size={170} />
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3 · 気道は2つ ----------
const PartRow: React.FC<{ jp: string; id?: React.ReactNode; sub?: React.ReactNode; at: number; color: string }> = ({ jp, id, sub, at, color }) => {
  const t = useSpringAt(at - 4, 12);
  return (
    <div style={rise(t, 0, 50)}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 44, fontWeight: 900, color, lineHeight: 1.5 }}>
          <Jp text={jp} kanaColor={BRAND.ink} />
        </span>
        {id && <span style={{ fontSize: 28, fontWeight: 900, color: BRAND.ink }}>{id}</span>}
      </div>
      {sub && <div style={{ fontSize: 28, fontWeight: 900, color: BRAND.ink, whiteSpace: "nowrap", marginLeft: 20 }}>{sub}</div>}
    </div>
  );
};

const Airways: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const jou = useSpringAt(b("awJou") - 4, 12);
  const ka = useSpringAt(b("awKa") - 4, 12);
  const on = (k: string) => (frame >= b(k) - 3 ? 1 : 0);
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={22} style={rise(head, 30)}>
          <span style={{ fontSize: 92, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[気道|きどう]は2つ" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={OD} size={38} style={{ marginTop: 30 }}>
            saluran napas
          </Tag>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 380, left: SAFE.left - 30, ...popIn(head, 0.9) }}>
        <AirwayFigure
          height={880}
          split={ka}
          hl={{ nasal: on("aw1"), oral: on("aw2"), pharynx: on("aw3"), larynx: on("aw4"), trachea: on("aw5"), bronchi: on("aw6"), bronchioles: on("aw7") }}
        />
      </div>
      <div style={{ position: "absolute", top: 400, left: 560, width: 1080 - 560 - SAFE.right + 20, display: "flex", flexDirection: "column", gap: 26, fontFamily: FONT, textAlign: "left" }}>
        <Card accent={jou > 0.5 ? UPPER_C : undefined} style={{ ...rise(jou, 30), padding: "10px 22px 16px" }}>
          <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5 }}>
            <span style={{ display: "inline-block", background: UPPER_C, borderRadius: 14, padding: "0 12px 4px" }}>
              <Jp text="[上気道|じょうきどう]" kanaColor={BRAND.ink} />
            </span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: OD, marginBottom: 6 }}>saluran napas atas</div>
          <PartRow jp="[鼻腔|びくう]" id="rongga hidung" at={b("aw1")} color={BRAND.ink} />
          <PartRow jp="[口腔|こうくう]" id="rongga mulut" at={b("aw2")} color={BRAND.ink} />
          <PartRow jp="[咽頭|いんとう]" id="faring" at={b("aw3")} color={BRAND.ink} />
          <PartRow
            jp="[喉頭|こうとう]"
            id="laring"
            sub={
              <>
                <span style={{ fontSize: 38, color: OD, lineHeight: 1.5 }}>
                  <Jp text="[声帯|せいたい]" kanaColor={BRAND.ink} />
                </span>{" "}
                pita suara
              </>
            }
            at={b("aw4")}
            color={BRAND.ink}
          />
        </Card>
        <Card accent={ka > 0.5 ? OD : undefined} style={{ ...rise(ka, 30), padding: "10px 22px 16px" }}>
          <div style={{ fontSize: 54, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.5 }}>
            <span style={{ display: "inline-block", background: OD, borderRadius: 14, padding: "0 12px 4px" }}>
              <Jp text="[下気道|かきどう]" kanaColor="#FFFFFF" />
            </span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: OD, marginBottom: 6 }}>saluran napas bawah</div>
          <PartRow jp="[気管|きかん]" at={b("aw5")} color={BRAND.ink} />
          <PartRow jp="[気管支|きかんし]" at={b("aw6")} color={BRAND.ink} />
          <PartRow jp="[細気管支|さいきかんし]" at={b("aw7")} color={BRAND.ink} />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4 · 空気の通り道 ----------
const ROUTE_STEPS: { jp: string; beat: string; part: AirPart[] }[] = [
  { jp: "[鼻|はな]・[口|くち]", beat: "r1", part: ["nasal", "oral"] },
  { jp: "[咽頭|いんとう]", beat: "r2", part: ["pharynx"] },
  { jp: "[喉頭|こうとう]", beat: "r3", part: ["larynx"] },
  { jp: "[気管|きかん]", beat: "r4", part: ["trachea"] },
  { jp: "[気管支|きかんし]", beat: "r5", part: ["bronchi", "bronchioles"] },
  { jp: "[肺胞|はいほう]", beat: "r6", part: ["alveoli"] },
];

const Route: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const ats = ROUTE_STEPS.map((s) => b(s.beat));
  const flowKeys = [0.0, 0.3, 0.45, 0.62, 0.8, 1];
  const smooth = interpolate(frame, ats.map((a) => a), flowKeys, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hl: Partial<Record<AirPart, number>> = {};
  ROUTE_STEPS.forEach((s, i) => s.part.forEach((p) => (hl[p] = frame >= ats[i] - 3 ? 1 : 0)));
  const def = useSpringAt(ats[5] + 6, 12);
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 30), fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <Jp text="[空気|くうき]の[通|とお]り[道|みち]" kanaColor={BRAND.ink} />
      </Box>
      <div style={{ position: "absolute", top: 360, left: SAFE.left - 30, ...popIn(head, 0.9) }}>
        <AirwayFigure height={860} hl={hl} flow={smooth} />
      </div>
      <div style={{ position: "absolute", top: 380, left: 560, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2, fontFamily: FONT }}>
        {ROUTE_STEPS.map((s, i) => {
          const on = frame >= ats[i] - 3;
          const cur = on && (ats[i + 1] === undefined || frame < ats[i + 1] - 3);
          return (
            <React.Fragment key={s.beat}>
              {i > 0 && <div style={{ fontSize: 40, fontWeight: 900, color: on ? OD : "#D9CFC7", lineHeight: 1, marginLeft: 40 }}>↓</div>}
              <div
                style={{
                  background: i >= 3 ? (on ? OD : "#FFFFFF") : on ? UPPER_C : "#FFFFFF",
                  border: `5px solid ${cur ? BRAND.ink : on ? (i >= 3 ? OD : UPPER_C) : "#F3DFD0"}`,
                  borderRadius: 22,
                  padding: "0 22px 4px",
                  fontSize: 50,
                  fontWeight: 900,
                  color: on && i >= 3 ? "#FFFFFF" : BRAND.ink,
                  lineHeight: 1.5,
                  whiteSpace: "nowrap",
                  opacity: on ? 1 : 0.35,
                  scale: String(cur ? 1.06 : 1),
                }}
              >
                <Jp text={s.jp} kanaColor={on ? (i >= 3 ? "#FFFFFF" : BRAND.ink) : O} />
              </div>
            </React.Fragment>
          );
        })}
        <div style={{ ...rise(def, 10), fontSize: 30, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25, marginTop: 10, width: 400 }}>
          <Jp text="[肺胞|はいほう]" kanaColor={O} />: kantong udara kecil di ujung saluran napas
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5 · 肺胞でガス交換 ----------
const Gas: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const o2 = useSpringAt(b("gasO2") - 3, 200, 30);
  const co2 = useSpringAt(b("gasCO2") - 3, 200, 30);
  const loopO2 = frame > b("gasO2") + 30 ? ((frame - b("gasO2") - 30) % 50) / 50 : o2;
  const loopCO2 = frame > b("gasCO2") + 30 ? ((frame - b("gasCO2") - 30) % 50) / 50 : co2;
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 30), fontSize: 80, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <Jp text="[肺胞|はいほう]でガス[交換|こうかん]" kanaColor={BRAND.ink} />
      </Box>
      <Box top={334} style={{ ...rise(head, 14), fontSize: 40, fontWeight: 900, color: BRAND.ink }}>
        pertukaran gas
      </Box>
      <Box top={420} style={popIn(head, 0.9)}>
        <Row>
          <Alveolus size={600} o2={loopO2} co2={loopCO2} />
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 990, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", fontFamily: FONT }}>
        <Card accent={O} style={{ ...rise(o2, 30), width: 420, boxSizing: "border-box", padding: "8px 18px 14px", textAlign: "center" }}>
          <div style={{ fontSize: 58, fontWeight: 900, color: O, lineHeight: 1.5 }}>
            <Jp text="[酸素|さんそ]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
            oksigen → <span style={{ color: O }}>masuk ke darah</span>
          </div>
        </Card>
        <Card style={{ ...rise(co2, 30), width: 420, boxSizing: "border-box", padding: "8px 18px 14px", textAlign: "center", border: `5px solid ${co2 > 0.5 ? "#868E96" : "#F3DFD0"}` }}>
          <div style={{ fontSize: 58, fontWeight: 900, color: "#495057", lineHeight: 1.5, whiteSpace: "nowrap" }}>
            <Jp text="[二酸化炭素|にさんかたんそ]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
            karbon dioksida → <span style={{ color: "#495057" }}>keluar</span>
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6 · 外呼吸 / 内呼吸 ----------
const RespPanel: React.FC<{ t: number; lit: number; jp: string; id: string; a: "air" | "blood"; bKind: "blood" | "cell"; aId: string; bId: string; where: string }> = ({ t, lit, jp, id, a, bKind, aId, bId, where }) => (
  <Card
    accent={lit > 0.5 ? O : undefined}
    style={{ ...rise(t, 0, 80), padding: "12px 26px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, background: lit > 0.5 ? "#FFF7F0" : BRAND.card }}
  >
    <Row gap={16}>
      <span style={{ fontSize: 68, fontWeight: 900, color: lit > 0.5 ? O : BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={lit > 0.5 ? BRAND.ink : O} />
      </span>
      <span style={{ fontSize: 36, fontWeight: 900, color: BRAND.ink, marginTop: 24 }}>{id}</span>
    </Row>
    <Row gap={0}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MiniIcon kind={a} size={140} />
        <span style={{ fontSize: 32, fontWeight: 900, color: BRAND.ink }}>{aId}</span>
      </div>
      <div style={{ margin: "0 44px 30px" }}>
        <SwapArrows size={96} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MiniIcon kind={bKind} size={140} />
        <span style={{ fontSize: 32, fontWeight: 900, color: BRAND.ink }}>{bId}</span>
      </div>
    </Row>
    <div style={{ fontSize: 30, fontWeight: 900, color: OD }}>{where}</div>
  </Card>
);

const Resp: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 12);
  const gai = useSpringAt(b("rsGai") - 8, 14);
  const nai = useSpringAt(b("rsNai") - 8, 14);
  const gaiLit = useLit(b("rsGai"), b("rsNai"));
  const naiLit = useLit(b("rsNai"), 1e9);
  return (
    <AbsoluteFill>
      <Box top={206} style={{ ...rise(head, 30), fontSize: 50, fontWeight: 900, color: BRAND.ink, whiteSpace: "nowrap" }}>
        Pertukaran gas <span style={{ color: O }}>di dua tempat</span>
      </Box>
      <div style={{ position: "absolute", top: 320, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 30, fontFamily: FONT }}>
        <RespPanel t={gai} lit={gaiLit} jp="[外呼吸|がいこきゅう]" id="pernapasan luar" a="air" bKind="blood" aId="udara" bId="darah" where="di paru" />
        <RespPanel t={nai} lit={naiLit} jp="[内呼吸|ないこきゅう]" id="pernapasan dalam" a="blood" bKind="cell" aId="darah" bId="sel tubuh" where="di seluruh tubuh" />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7 · 右の肺3つ / 左の肺2つ ----------
const Lobes: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const on = (k: string) => (frame >= b(k) - 3 ? 1 : 0);
  const left = useSpringAt(b("lbLeft") - 4, 12);
  const W = 640;
  const k = W / 400;
  const lit = { rU: on("lbU"), rM: on("lbM"), rL: on("lbL"), lU: on("lbLU"), lL: on("lbLL") };
  const lab: { l: keyof typeof lit; jp: string }[] = [
    { l: "rU", jp: "[上葉|じょうよう]" },
    { l: "rM", jp: "[中葉|ちゅうよう]" },
    { l: "rL", jp: "[下葉|かよう]" },
    { l: "lU", jp: "[上葉|じょうよう]" },
    { l: "lL", jp: "[下葉|かよう]" },
  ];
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 30), fontSize: 64, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text="[右|みぎ]の[肺|はい]＝" kanaColor={O} />
        <span style={{ color: O }}>3つ</span>
        <span style={{ ...rise(Math.max(left, 0.25), 0), marginLeft: 26 }}>
          <Jp text="[左|ひだり]の[肺|はい]＝" kanaColor={O} />
          <span style={{ color: OD }}>2つ</span>
        </span>
      </Box>
      <Box top={340} style={rise(head, 12)}>
        <Row>
          <SideLabels width={640} size={40} />
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 430, left: SAFE.left + (SAFE_WIDTH - W) / 2, ...popIn(head, 0.9) }}>
        <LobeLungs width={W} lit={lit} />
        {lab.map(({ l, jp }) => {
          const [x, y] = LOBE_LABEL_POS[l];
          return (
            <div
              key={l}
              style={{ position: "absolute", left: x * k - 80, top: y * k - 30, width: 160, textAlign: "center", fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, opacity: lit[l] ? 1 : 0.35, fontFamily: FONT }}
            >
              <Jp text={jp} kanaColor={OD} />
            </div>
          );
        })}
      </div>
      <Box top={1160} style={{ ...rise(left, 12), fontSize: 42, fontWeight: 900, color: BRAND.ink }}>
        Paru kanan <span style={{ color: O }}>3 lobus</span>, paru kiri <span style={{ color: OD }}>2 lobus</span>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 8 · 右の気管支 ----------
const Bronchus: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const words = [useSpringAt(b("brPendek") - 4, 11), useSpringAt(b("brLebar") - 4, 11), useSpringAt(b("brTegak") - 4, 11)];
  const food = interpolate(frame, [b("brJadi"), b("brJadi") + 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const warn = useSpringAt(b("brGoen") - 4, 11);
  const jp = ["[短|みじか]い", "[太|ふと]い", "まっすぐ"];
  const id = ["pendek", "lebar", "tegak"];
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 30), fontSize: 72, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <span style={{ color: O }}>
          <Jp text="[右|みぎ]の[気管支|きかんし]" kanaColor={BRAND.ink} />
        </span>
        <Jp text="：[左|ひだり]より" kanaColor={O} />
      </Box>
      <Box top={340}>
        <Row gap={18}>
          {jp.map((j, i) => (
            <div key={i} style={{ ...popIn(words[i], 0.5), background: "#FFFFFF", border: `5px solid ${O}`, borderRadius: 24, padding: "0 20px 6px", textAlign: "center" }}>
              <div style={{ fontSize: 56, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
                <Jp text={j} kanaColor={BRAND.ink} />
              </div>
              <div style={{ fontSize: 30, fontWeight: 900, color: BRAND.ink, lineHeight: 1 , paddingBottom: 6}}>{id[i]}</div>
            </div>
          ))}
        </Row>
      </Box>
      <Box top={530} style={rise(head, 12)}>
        <Row>
          <SideLabels width={560} size={38} />
        </Row>
      </Box>
      <Box top={610} style={popIn(head, 0.9)}>
        <Row>
          <Bronchi size={470} food={food} warn={warn} hl={words[0]} />
        </Row>
      </Box>
      <Box top={1070} style={{ ...rise(warn, 16), fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5 }}>
        <div>Salah masuk → cenderung ke paru kanan →</div>
        <div style={{ fontSize: 52, color: OD, whiteSpace: "nowrap" }}>
          <Jp text="[誤嚥性肺炎|ごえんせいはいえん]" kanaColor={BRAND.ink} />
        </div>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 9 · 呼吸運動 ----------
const cavityTag: React.CSSProperties = {
  position: "absolute",
  left: 150,
  transform: "translateX(-50%)",
  background: "rgba(255,255,255,0.92)",
  border: `3px solid ${OD}`,
  borderRadius: 12,
  padding: "0 8px 2px",
  fontSize: 26,
  fontWeight: 900,
  color: OD,
  lineHeight: 1.45,
  whiteSpace: "nowrap",
};
const breathEase = Easing.inOut(Easing.cubic);
const BreathCol: React.FC<{ kind: "in" | "out"; at: number; until: number }> = ({ kind, at, until }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 14);
  const lit = useLit(at, until);
  const isIn = kind === "in";
  // One direction, then hold: 吸息 0 → 1 (inhaled), 呼息 1 → 0 (exhaled). No back-and-forth.
  const p = breathEase(Math.min(1, Math.max(0, (frame - at - 4) / 40)));
  const inh = isIn ? p : 1 - p;
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{ ...rise(t, 50), width: 420, boxSizing: "border-box", padding: "14px 12px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, background: lit > 0.5 ? "#FFF7F0" : BRAND.card }}
    >
      <div style={{ fontSize: 66, fontWeight: 900, color: isIn ? O : OD, lineHeight: 1.45 }}>
        <Jp text={isIn ? "[吸息|きゅうそく]" : "[呼息|こそく]"} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 30, fontWeight: 900, color: BRAND.ink }}>{isIn ? "menarik napas" : "menghembuskan napas"}</div>
      <div style={{ position: "relative", width: 300, height: 300 }}>
        <BreathChest size={300} inh={inh} dia={isIn ? O : "#ADB5BD"} />
        {isIn && (
          <>
            <div style={{ ...cavityTag, top: 128 }}>
              <Jp text="[胸腔|きょうくう]" kanaColor={BRAND.ink} />
            </div>
            <div style={{ ...cavityTag, top: 250, left: 60 }}>
              <Jp text="[腹腔|ふくくう]" kanaColor={BRAND.ink} />
            </div>
          </>
        )}
      </div>
      <div style={{ fontSize: 30, fontWeight: 900, color: BRAND.ink, lineHeight: 1.6, whiteSpace: "nowrap", textAlign: "center" }}>
        {isIn ? (
          <>
            <Jp text="[外肋間筋|がいろっかんきん]と" kanaColor={O} />
            <br />
            <Jp text="[横隔膜|おうかくまく]が" kanaColor={O} />
            <span style={{ color: O }}>
              <Jp text="[収縮|しゅうしゅく]" kanaColor={BRAND.ink} />
            </span>
            <br />
            <Jp text="→ [胸|むね]が[広|ひろ]がる" kanaColor={O} />
          </>
        ) : (
          <>
            <Jp text="[横隔膜|おうかくまく]が" kanaColor={O} />
            <span style={{ color: OD }}>
              <Jp text="[弛緩|しかん]" kanaColor={BRAND.ink} />
            </span>
            <br />
            <Jp text="→ [胸|むね]が[縮|ちぢ]む" kanaColor={O} />
            <div style={{ marginTop: 8, borderTop: "3px dashed #F3DFD0", paddingTop: 4, fontSize: 30, lineHeight: 1.55, color: BRAND.ink }}>
              <Jp text="[強|つよ]く[吐|は]くとき：" kanaColor={O} />
              <br />
              <Jp text="[内肋間筋|ないろっかんきん]も" kanaColor={O} />
              <span style={{ color: OD }}>
                <Jp text="[収縮|しゅうしゅく]" kanaColor={BRAND.ink} />
              </span>
              <div style={{ fontSize: 26, color: OD, lineHeight: 1.5 }}>
                saat menghembus kuat,
                <br />
                <Jp text="[内肋間筋|ないろっかんきん]" kanaColor={BRAND.ink} /> ikut berkontraksi
              </div>
            </div>
          </>
        )}
      </div>
    </Card>
  );
};

const Breathing: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 12);
  const sekat = useSpringAt(b("bkSekat") - 4, 12);
  const kyou = useSpringAt(b("bkKyou") - 4, 12);
  const fuku = useSpringAt(b("bkFuku") - 4, 12);
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 30), fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <Jp text="[呼吸運動|こきゅううんどう]" kanaColor={BRAND.ink} />
      </Box>
      <div style={{ position: "absolute", top: 350, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", alignItems: "stretch", fontFamily: FONT }}>
        <BreathCol kind="in" at={0} until={b("bkKo")} />
        <BreathCol kind="out" at={b("bkKo")} until={b("bkSekat")} />
      </div>
      <Box top={1180} style={{ ...rise(sekat, 20) }}>
        <Card accent={O} style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "4px 24px 10px", whiteSpace: "nowrap" }}>
          <span style={{ fontSize: 40, fontWeight: 900, color: O, lineHeight: 1.5 }}>
            <Jp text="[横隔膜|おうかくまく]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5 }}>
            ＝
            <span style={{ ...popIn(Math.max(0.3, kyou), 0.8), display: "inline-block" }}>
              <Jp text="[胸腔|きょうくう]" kanaColor={O} />
            </span>
            と
            <span style={{ ...popIn(Math.max(0.3, fuku), 0.8), display: "inline-block" }}>
              <Jp text="[腹腔|ふくくう]" kanaColor={O} />
            </span>
            <Jp text="の[境|さかい]" kanaColor={O} />
          </span>
        </Card>
        <div style={{ fontSize: 30, fontWeight: 900, color: OD, marginTop: 6 }}>sekat antara rongga dada &amp; rongga perut</div>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 10 · 喀痰 ----------
const Sputum: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const sen = useSpringAt(b("spSen") - 4, 12);
  const dahak = useSpringAt(b("spDahak") - 4, 12);
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={22} style={rise(head, 30)}>
          <span style={{ fontSize: 100, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[喀痰|かくたん]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>dahak</span>
        </Row>
      </Box>
      <Box top={360} style={{ ...rise(head, 14), fontSize: 38, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        lendir saluran napas + <span style={{ color: OD }}>debu</span> + <span style={{ color: OD }}>bakteri</span>
      </Box>
      <Box top={450} style={popIn(head, 0.9)}>
        <Row>
          <Cilia size={600} phase={frame * 0.35} move={frame >= b("spSen") ? (frame - b("spSen")) / 120 : 0} />
        </Row>
      </Box>
      <Box top={930} style={{ ...rise(sen, 16) }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          せん<Jp text="[毛|もう][運動|うんどう]" kanaColor={BRAND.ink} />
        </div>
        <div style={{ fontSize: 34, fontWeight: 900, color: BRAND.ink }}>bulu getar mendorong dahak ke tenggorokan</div>
      </Box>
      <Box top={1110} style={{ ...rise(dahak, 16) }}>
        <Card accent={OD} style={{ display: "inline-block", padding: "4px 24px 10px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
            <Jp text="[量|りょう]が[多|おお]い・[粘|ねば]りが[強|つよ]い → " kanaColor={O} />
            <span style={{ color: OD }}>たまりやすい</span>
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: OD }}>banyak atau kental → mudah menumpuk</div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 11 · 残気量 ----------
const Residual: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const zan = useSpringAt(b("reZan") - 4, 12);
  const tambah = useSpringAt(b("reTambah") - 4, 12);
  const amt = interpolate(frame, [b("reTambah"), b("reTambah") + 30], [0.35, 0.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={22} style={rise(head, 30)}>
          <span style={{ fontSize: 100, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[残気量|ざんきりょう]" kanaColor={BRAND.ink} />
          </span>
        </Row>
      </Box>
      <Box top={370} style={{ ...rise(zan, 14), fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        udara yang <span style={{ color: O }}>tersisa</span> di paru
        <br />
        setelah menghembus habis
      </Box>
      <Box top={520} style={popIn(head, 0.9)}>
        <Row>
          <ResidualLungs size={520} amt={amt} />
        </Row>
      </Box>
      <Box top={1010} style={{ ...rise(tambah, 16) }}>
        <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text="[年齢|ねんれい]とともに" kanaColor={O} />
          <span style={{ color: O }}>
            <Jp text="[増|ふ]える" kanaColor={BRAND.ink} />
          </span>
          <Jp text="[傾向|けいこう]" kanaColor={O} />
        </div>
        <div style={{ fontSize: 34, fontWeight: 900, color: OD }}>cenderung bertambah seiring usia</div>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 12 · 覚えよう ----------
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
  const head = useSpringAt(0, 12);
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
          <RecapRow n={1} t={r1} id="Jalur udara">
            <div style={recapLine(44)}>
              <Jp text="[鼻|はな]・[口|くち]→[咽頭|いんとう]→[喉頭|こうとう]→" kanaColor={O} />
            </div>
            <div style={recapLine(44)}>
              <Jp text="[気管|きかん]→[気管支|きかんし]→" kanaColor={O} />
              <span style={{ color: O }}>
                <Jp text="[肺胞|はいほう]" kanaColor={BRAND.ink} />
              </span>
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={2} t={r2} bg={OD} id={<>Pertukaran gas di <Jp text="[肺胞|はいほう]" kanaColor={O} /></>}>
            <div style={recapLine(50)}>
              ガス<Jp text="[交換|こうかん]は" kanaColor={O} />
              <span style={{ color: O }}>
                <Jp text="[肺胞|はいほう]" kanaColor={BRAND.ink} />
              </span>
              で
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={3} t={r3} id="Paru kanan 3, kiri 2">
            <div style={recapLine(50)}>
              <Jp text="[右|みぎ]の[肺|はい]" kanaColor={O} />
              <span style={{ color: O }}>3つ</span>、
              <Jp text="[左|ひだり]の[肺|はい]" kanaColor={O} />
              <span style={{ color: OD }}>2つ</span>
            </div>
          </RecapRow>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 13–14 · Kuis (answer NOT revealed, both options the same colour) ----------
const Option: React.FC<{ t: number; letter: string; jp: string; id: React.ReactNode }> = ({ t, letter, jp, id }) => (
  <Card accent={O} style={{ ...rise(t, 0, 90), padding: "8px 26px 14px", display: "flex", alignItems: "center", gap: 20, textAlign: "left" }}>
    <NumBadge n={letter} size={76} bg={O} />
    <div>
      <div style={{ fontSize: 52, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={O} />
      </div>
      <div style={{ fontSize: 32, fontWeight: 900, color: OD, lineHeight: 1.15 }}>{id}</div>
    </div>
  </Card>
);

const Quiz: React.FC = () => {
  const b = useBeat();
  const tag = useSpringAt(0, 10);
  const scene = useSpringAt(Math.min(4, b("qzSatou") - 4));
  const ask = useSpringAt(b("qzAsk") - 3);
  const a = useSpringAt(b("qzA"), 14);
  const bb = useSpringAt(b("qzB"), 14);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  const K = O;
  const jpLine: React.CSSProperties = { fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap", textAlign: "left" };
  const idLine: React.CSSProperties = { fontSize: 31, fontWeight: 900, color: BRAND.ink, lineHeight: 1.35 };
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
              <Avatar size={150} />
            </div>
            <div>
              <div style={jpLine}>
                <span style={{ color: OD }}>
                  <Jp text="[佐藤|さとう]さん" kanaColor={BRAND.ink} />
                </span>
                <Jp text="が[深|ふか]く" kanaColor={K} />
              </div>
              <div style={jpLine}>
                <Jp text="[息|いき]を[吸|す]う。" kanaColor={K} />
              </div>
            </div>
          </div>
          <div style={{ ...jpLine, ...rise(ask, 12), textAlign: "center", marginTop: 4 }}>
            <span style={{ color: O }}>
              <Jp text="[横隔膜|おうかくまく]" kanaColor={BRAND.ink} />
            </span>
            はどうなる？
          </div>
          <div style={{ ...rise(scene, 12), alignSelf: "stretch", marginTop: 6, background: "#FFF3EA", borderRadius: 20, padding: "8px 18px 10px", textAlign: "left" }}>
            <div style={idLine}>
              <Jp text="[佐藤|さとう]さん" kanaColor={O} /> menarik napas dalam.
            </div>
            <div style={{ ...idLine, ...rise(ask, 6) }}>
              Apa yang dilakukan <Jp text="[横隔膜|おうかくまく]" kanaColor={O} />?
            </div>
          </div>
        </Card>
        <Option t={a} letter="A" jp="[収縮|しゅうしゅく]する → [胸|むね]が[広|ひろ]がる" id="berkontraksi, rongga dada membesar" />
        <Option t={bb} letter="B" jp="[弛緩|しかん]する → [胸|むね]が[広|ひろ]がる" id="mengendur, rongga dada membesar" />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center", marginTop: 4 }}>
          <Tag bg={BRAND.ink} size={46}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 12 · CTA (same as video 33–40) ----------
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
  airways: Airways,
  route: Route,
  gas: Gas,
  resp: Resp,
  lobes: Lobes,
  bronchus: Bronchus,
  breathing: Breathing,
  sputum: Sputum,
  residual: Residual,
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
export const Video41: React.FC<Video41Props> = ({ captions, pages }) => {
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
