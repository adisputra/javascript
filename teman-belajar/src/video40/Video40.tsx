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
import { Avatar, CtaIcon } from "../components/materi/Icons";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { BloodKey, Gauge, Heart4, LoopDiagram, POOR, RICH, SideLabels, type Room } from "./Icons40";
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
  type Video40Props,
} from "./timeline";

// Video 40 · 人体の構造と機能③ · 心臓と血液循環 (★★★, kuis B). Same structure as video 39.
const SERIES = "[人体|じんたい]の[構造|こうぞう]と[機能|きのう]③";
const STARS = 3;
/** Romaji in the narration (screen spelling), tinted in the subtitle. */
const JP_TERMS = [
  "jintai no kouzou to kinou",
  "shinzou",
  "ketsueki junkan",
  "shinbou",
  "shinshitsu",
  "taijunkan",
  "haijunkan",
  "daidoumyaku",
  "daijoumyaku",
  "haidoumyaku",
  "haijoumyaku",
  "Haidoumyaku",
  "Haijoumyaku",
  "Daidoumyaku",
  "joumyakuketsu",
  "doumyakuketsu",
  "sansenben",
  "soubouben",
  "kandoumyaku",
  "saikou ketsuatsu",
  "saitei ketsuatsu",
  "shigeki dendoukei",
  "doubou kessetsu",
  "boushitsu kessetsu",
  "hisu soku",
  "purukin'e sen'i",
  "Tanaka-san",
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

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { chambers: "slide", trap: "slide", quiz: "slide" };

/** Card that glows while its beat is the current one (from `at` until `until`). */
const useLit = (at: number, until: number) => {
  const frame = useCurrentFrame();
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  return frame >= at && frame < until ? glow : frame >= until ? Math.max(0, 1 - off) : 0;
};

/** Smooth back-and-forth 0..1 (elbow bending), period in frames. */
/** One ruby per word with a slightly smaller, unspaced reading, so long readings (6 kana over 2 kanji) do not spread the kanji apart. */
const TightRuby: React.FC<{ kanji: string; kana: string; kanaColor?: string }> = ({ kanji, kana, kanaColor = BRAND.ink }) => (
  <ruby style={{ rubyPosition: "over" }}>
    {kanji}
    <rt style={{ fontSize: "0.32em", fontWeight: 700, color: kanaColor, letterSpacing: 0, lineHeight: 1.2, paddingBottom: "0.08em" }}>{kana}</rt>
  </ruby>
);

// ---------- 0 · Cover (frame 0 = sampul, teks adegan 1) ----------
const PoorChip: React.FC<{ children: React.ReactNode; size: number; rich?: boolean; style?: React.CSSProperties }> = ({ children, size, rich, style }) => (
  <span
    style={{
      display: "inline-block",
      background: rich ? RICH : POOR,
      color: "#FFFFFF",
      borderRadius: size * 0.4,
      padding: `0 ${size * 0.3}px ${size * 0.1}px`,
      lineHeight: 1.5,
      ...style,
    }}
  >
    <Jp text={children as string} kanaColor="#FFFFFF" />
  </span>
);

const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={206}>
      <Row gap={18}>
        <Tag bg={O} size={50}>
          #40
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Bagian 3
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 48, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={`${SERIES} [心臓|しんぞう]と[血液循環|けつえきじゅんかん]`} kanaColor={BRAND.ink} />
    </Box>
    <Box top={440} style={{ fontSize: 110, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
      <div>
        <span style={{ color: O }}>
          <Jp text="[動脈|どうみゃく]" kanaColor={BRAND.ink} />
        </span>
        なのに
      </div>
      <div>
        <PoorChip size={110}>{"[静脈血|じょうみゃくけつ]"}</PoorChip>？
      </div>
    </Box>
    <Box top={900}>
      <Row>
        <Heart4 size={290} labels={false} lit={{ RV: 1 }} />
      </Row>
    </Box>
    <Box top={1210} style={{ fontSize: 48, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
      Namanya arteri,
      <br />
      tapi isinya <span style={{ color: POOR }}>darah vena?</span>
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const art = useSpringAt(0, 14);
  const tapi = useSpringAt(b("hkTapi") - 4, 11);
  const jebakan = useSpringAt(b("hkJebakan") - 4, 11);
  const ujian = useSpringAt(b("hkUjian") - 4, 12);
  const beat = 1 - 0.04 * Math.max(0, Math.sin((frame / 30) * Math.PI * 2.2));
  return (
    <AbsoluteFill>
      <Box top={230} style={popIn(art, 0.7)}>
        <Row>
          <Heart4 size={380} labels={false} lit={{ RV: tapi }} squeeze={beat} />
        </Row>
      </Box>
      <Box top={660} style={{ fontSize: 92, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <span style={{ color: O }}>
          <Jp text="[動脈|どうみゃく]" kanaColor={BRAND.ink} />
        </span>
        なのに
        <span style={{ ...popIn(Math.max(0.3, tapi), 0.7), display: "inline-block" }}>
          <PoorChip size={92}>{"[静脈血|じょうみゃくけつ]"}</PoorChip>？
        </span>
      </Box>
      <Box top={850} style={{ ...rise(tapi, 16), fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
        Namanya arteri,
        <br />
        tapi isinya <span style={{ color: POOR }}>darah vena?</span>
      </Box>
      <Box top={1010} style={popIn(jebakan, 0.5)}>
        <Row gap={20}>
          <Tag bg={OD} size={54} style={{ lineHeight: 1.5, padding: "2px 34px 8px", whiteSpace: "nowrap", flexShrink: 0 }}>
            ひっかけ！
          </Tag>
          <span style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, whiteSpace: "nowrap" }}>jebakan, mudah tertukar</span>
        </Row>
      </Box>
      <Box top={1200} style={popIn(ujian, 0.6)}>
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
const TopicRow: React.FC<{ at: number; n: string; jp: string; id: string; bg: string }> = ({ at, n, jp, id, bg }) => {
  const s = useSpringAt(at, 14);
  return (
    <div style={{ ...rise(s, 0, 90), display: "flex", alignItems: "center", gap: 28, textAlign: "left" }}>
      <NumBadge n={n} size={96} bg={bg} />
      <div>
        <div style={{ fontSize: 86, fontWeight: 900, color: bg, lineHeight: 1.45, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={BRAND.ink} />
        </div>
        <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.15 }}>{id}</div>
      </div>
    </div>
  );
};

const Title: React.FC = () => {
  const b = useBeat();
  const bagian = useSpringAt(b("tiBagian") - 6, 12);
  const series = useSpringAt(b("tiJintai") - 6, 12);
  const card = useSpringAt(b("tiShinzou") - 8, 14);
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(Math.max(0.5, bagian), 0.6)}>
        <Row gap={18}>
          <Tag bg={O} size={50}>
            Bagian 3
          </Tag>
          <StarPill stars={STARS} size={44} />
        </Row>
      </Box>
      <Box top={340} style={{ ...rise(Math.max(0.5, series), 30), fontSize: 76, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={SERIES} kanaColor={BRAND.ink} />
      </Box>
      <Box top={480} style={{ ...rise(series, 20), fontSize: 44, fontWeight: 900, color: BRAND.ink }}>
        Tubuh manusia ③
      </Box>
      <Box top={600}>
        <Card accent={O} style={{ ...rise(card, 40), padding: "34px 60px 38px", display: "inline-flex", flexDirection: "column", gap: 30 }}>
          <TopicRow at={b("tiShinzou") - 4} n="1" jp="[心臓|しんぞう]" id="Jantung" bg={O} />
          <TopicRow at={b("tiKetsueki") - 4} n="2" jp="[血液循環|けつえきじゅんかん]" id="Peredaran darah" bg={OD} />
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3 · 心臓は4つの部屋 ----------
const Chambers: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 12);
  const atas = useSpringAt(b("chAtas") - 3, 12);
  const bawah = useSpringAt(b("chBawah") - 3, 12);
  const kanan = useSpringAt(b("chKanan") - 3, 12);
  const empat = useSpringAt(b("chEmpat") - 3, 12);
  const all = kanan;
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 30), fontSize: 80, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <span style={{ color: O }}>
          <Jp text="[心臓|しんぞう]" kanaColor={BRAND.ink} />
        </span>
        は
        <span style={{ ...popIn(Math.max(0.4, empat), 0.7), display: "inline-block", color: O }}>
          <Jp text="4つの[部屋|へや]" kanaColor={BRAND.ink} />
        </span>
      </Box>
      <Box top={356} style={rise(head, 16)}>
        <Row>
          <SideLabels width={620} />
        </Row>
      </Box>
      <Box top={470} style={popIn(head, 0.85)}>
        <Row>
          <Heart4 size={560} lit={{ RA: Math.max(atas, all), LA: Math.max(atas, all), RV: Math.max(bawah, all), LV: Math.max(bawah, all) }} />
        </Row>
      </Box>
      <Box top={1060}>
        <Row gap={24}>
          <div style={{ ...popIn(atas, 0.6), display: "flex", alignItems: "center", gap: 12 }}>
            <Tag bg={O} size={42} style={{ lineHeight: 1.5, padding: "0 26px 6px" }}>
              <Jp text="[心房|しんぼう]" kanaColor="#FFFFFF" />
            </Tag>
            <span style={{ fontSize: 34, fontWeight: 900, color: BRAND.ink, lineHeight: 1.15, textAlign: "left" }}>
              serambi
              <br />
              (atas)
            </span>
          </div>
          <div style={{ ...popIn(bawah, 0.6), display: "flex", alignItems: "center", gap: 12 }}>
            <Tag bg={OD} size={42} style={{ lineHeight: 1.5, padding: "0 26px 6px" }}>
              <Jp text="[心室|しんしつ]" kanaColor="#FFFFFF" />
            </Tag>
            <span style={{ fontSize: 34, fontWeight: 900, color: BRAND.ink, lineHeight: 1.15, textAlign: "left" }}>
              bilik
              <br />
              (bawah)
            </span>
          </div>
        </Row>
      </Box>
      <Box top={1210} style={rise(kanan, 12)}>
        <BloodKey />
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 4–5 · 体循環 / 肺循環 ----------
type Step = { jp: string; beat: string; blood?: "rich" | "poor" };
const Chain: React.FC<{ steps: Step[]; size?: number; maxWidth?: number }> = ({ steps, size = 44, maxWidth = SAFE_WIDTH }) => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const ats = steps.map((s) => b(s.beat));
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "14px 10px", maxWidth, margin: "0 auto" }}>
      {steps.map((s, i) => {
        const on = frame >= ats[i] - 3;
        const cur = on && (ats[i + 1] === undefined || frame < ats[i + 1]);
        const bg = s.blood === "rich" ? RICH : s.blood === "poor" ? POOR : on ? "#FFFFFF" : "#FFFFFF";
        const fg = s.blood ? "#FFFFFF" : BRAND.ink;
        return (
          <React.Fragment key={s.beat + i}>
            {i > 0 && <span style={{ fontSize: size * 0.9, fontWeight: 900, color: on ? OD : "#D9CFC7", margin: "0 4px" }}>→</span>}
            <div
              style={{
                background: bg,
                color: fg,
                border: `5px solid ${cur ? OD : on ? (s.blood ? bg : O) : "#F3DFD0"}`,
                borderRadius: 22,
                padding: `0 ${size * 0.4}px ${size * 0.1}px`,
                fontSize: size,
                fontWeight: 900,
                lineHeight: 1.5,
                whiteSpace: "nowrap",
                opacity: on ? 1 : 0.35,
                scale: String(cur ? 1.06 : 1),
              }}
            >
              <Jp text={s.jp} kanaColor={s.blood ? "#FFFFFF" : O} />
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const VesselLabel: React.FC<{ jp: string; rich: boolean }> = ({ jp, rich }) => (
  <div style={{ background: rich ? RICH : POOR, color: "#FFFFFF", borderRadius: 18, padding: "0 16px 4px", fontSize: 40, fontWeight: 900, lineHeight: 1.5, whiteSpace: "nowrap" }}>
    <Jp text={jp} kanaColor="#FFFFFF" />
  </div>
);

const LoopScene: React.FC<{
  kind: "body" | "lung";
  title: string;
  sub: string;
  keys: { start: string; out: string; target: string; back: string; end: string; extra?: string };
  steps: Step[];
  outJp: string;
  backJp: string;
  from: Room;
  to: Room;
}> = ({ kind, title, sub, keys, steps, outJp, backJp, from, to }) => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const out = interpolate(frame, [b(keys.out) - 10, b(keys.target) + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const back = interpolate(frame, [b(keys.back) - 10, b(keys.end) + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const target = frame >= b(keys.target) - 3 ? 1 : 0;
  const oxy = keys.extra ? useSpringAt(b(keys.extra) - 3, 12) : 0; // eslint-disable-line react-hooks/rules-of-hooks
  const litFrom = useSpringAt(b(keys.start) - 3, 12);
  const litTo = useSpringAt(b(keys.end) - 3, 12);
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={22} style={rise(head, 30)}>
          <span style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text={title} kanaColor={BRAND.ink} />
          </span>
          <Tag bg={OD} size={38} style={{ marginTop: 30 }}>
            {sub}
          </Tag>
        </Row>
      </Box>
      <Box top={350} style={rise(head, 12)}>
        <Row>
          <SideLabels width={560} size={38} />
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 420, left: SAFE.left + (SAFE_WIDTH - 600) / 2, ...popIn(head, 0.9) }}>
        <LoopDiagram
          kind={kind}
          width={600}
          out={out}
          back={back}
          target={target}
          oxy={oxy}
          frame={frame}
          lit={{ [from]: litFrom, [to]: litTo }}
          outLabel={<VesselLabel jp={outJp} rich={kind === "body"} />}
          backLabel={<VesselLabel jp={backJp} rich={kind === "lung"} />}
        />
      </div>
      <div style={{ position: "absolute", top: 1040, left: SAFE.left, width: SAFE_WIDTH, fontFamily: FONT }}>
        <Chain steps={steps} />
      </div>
    </AbsoluteFill>
  );
};

const Systemic: React.FC = () => (
  <LoopScene
    kind="body"
    title="[体循環|たいじゅんかん]"
    sub="ke seluruh tubuh"
    keys={{ start: "syLV", out: "syAo", target: "syBody", back: "syVc", end: "syRA" }}
    outJp="[大動脈|だいどうみゃく]"
    backJp="[大静脈|だいじょうみゃく]"
    from="LV"
    to="RA"
    steps={[
      { jp: "[左心室|さしんしつ]", beat: "syLV" },
      { jp: "[大動脈|だいどうみゃく]", beat: "syAo", blood: "rich" },
      { jp: "[全身|ぜんしん]", beat: "syBody" },
      { jp: "[大静脈|だいじょうみゃく]", beat: "syVc", blood: "poor" },
      { jp: "[右心房|うしんぼう]", beat: "syRA" },
    ]}
  />
);

const Pulmonary: React.FC = () => (
  <LoopScene
    kind="lung"
    title="[肺循環|はいじゅんかん]"
    sub="peredaran paru"
    keys={{ start: "puRV", out: "puPa", target: "puLung", back: "puBack", end: "puPvEnd", extra: "puLung" }}
    outJp="[肺動脈|はいどうみゃく]"
    backJp="[肺静脈|はいじょうみゃく]"
    from="RV"
    to="LA"
    steps={[
      { jp: "[右心室|うしんしつ]", beat: "puRV" },
      { jp: "[肺動脈|はいどうみゃく]", beat: "puPa", blood: "poor" },
      { jp: "[肺|はい]", beat: "puLung" },
      { jp: "[肺静脈|はいじょうみゃく]", beat: "puBack", blood: "rich" },
      { jp: "[左心房|さしんぼう]", beat: "puLA" },
    ]}
  />
);

// ---------- 6 · ここがひっかけ！ ----------
const Bang: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ ...popIn(t, 0.4), width: 70, height: 70, borderRadius: 35, background: OD, color: "#FFFFFF", fontSize: 52, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    !
  </div>
);

const TrapCard: React.FC<{ t: number; vessel: string; blood: string; rich: boolean; id: string }> = ({ t, vessel, blood, rich, id }) => (
  <Card accent={O} style={{ ...rise(t, 0, 80), display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "10px 26px 16px" }}>
    <div style={{ textAlign: "left" }}>
      <div style={{ fontSize: 62, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={vessel} kanaColor={O} />
        <span style={{ margin: "0 10px" }}>＝</span>
        <PoorChip size={62} rich={rich}>
          {blood}
        </PoorChip>
      </div>
      <div style={{ fontSize: 36, fontWeight: 900, color: rich ? O : "#495057", lineHeight: 1.25 }}>{id}</div>
    </div>
    <Bang t={t} />
  </Card>
);

const Trap: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 11);
  const pa = useSpringAt(b("trPa") - 4, 14);
  const pv = useSpringAt(b("trPv") - 4, 14);
  const def = useSpringAt(b("trDef") - 4, 14);
  const vena = useSpringAt(b("trVena") - 4, 14);
  const bukan = useSpringAt(b("trBukan") - 4, 11);
  const defLine: React.CSSProperties = { fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" };
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...popIn(head, 0.7), fontSize: 92, fontWeight: 900, color: OD, lineHeight: 1.3 }}>
        ここがひっかけ！
      </Box>
      <div style={{ position: "absolute", top: 360, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 24, fontFamily: FONT }}>
        <TrapCard t={pa} vessel="[肺動脈|はいどうみゃく]" blood="[静脈血|じょうみゃくけつ]" rich={false} id="darah miskin oksigen" />
        <TrapCard t={pv} vessel="[肺静脈|はいじょうみゃく]" blood="[動脈血|どうみゃくけつ]" rich id="darah kaya oksigen" />
        <Card style={{ ...rise(def, 40), padding: "16px 26px 22px", textAlign: "left", background: "#FFF7F0" }}>
          <div style={rise(def, 10)}>
            <div style={defLine}>
              <span style={{ color: O }}>
                <Jp text="[動脈|どうみゃく]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="＝[心臓|しんぞう]から[出|で]る" kanaColor={O} />
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.2 }}>arteri: menjauhi jantung</div>
          </div>
          <div style={{ ...rise(vena, 10), marginTop: 14 }}>
            <div style={defLine}>
              <span style={{ color: O }}>
                <TightRuby kanji="静脈" kana="じょうみゃく" />
              </span>
              <Jp text="＝[心臓|しんぞう]へ[戻|もど]る" kanaColor={O} />
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.2 }}>vena: menuju jantung</div>
          </div>
        </Card>
        <div style={{ ...popIn(bukan, 0.5), textAlign: "center" }}>
          <Tag bg={BRAND.ink} size={42}>
            Bukan soal <span style={{ color: "#FFC078" }}>banyaknya oksigen</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7 · 弁 ----------
const ValveCard: React.FC<{ t: number; lit: number; jp: string; side: string; path: string }> = ({ t, lit, jp, side, path }) => (
  <Card
    accent={lit > 0.5 ? O : undefined}
    style={{ ...rise(t, 30), width: 420, boxSizing: "border-box", padding: "8px 18px 16px", textAlign: "center", background: lit > 0.5 ? "#FFF7F0" : BRAND.card }}
  >
    <div style={{ fontSize: 62, fontWeight: 900, color: lit > 0.5 ? O : BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={lit > 0.5 ? BRAND.ink : O} />
    </div>
    <div style={{ fontSize: 32, fontWeight: 900, color: BRAND.ink, lineHeight: 1.6, whiteSpace: "nowrap" }}>
      {side} <Jp text={path} kanaColor={O} />
    </div>
  </Card>
);

const Valves: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const tri = useSpringAt(b("vlTri") - 4, 14);
  const mit = useSpringAt(b("vlMit") - 4, 14);
  const triLit = useLit(b("vlTri"), b("vlMit"));
  const mitLit = useLit(b("vlMit"), 1e9);
  const note = useSpringAt(b("vlMit") + 6, 12);
  const flap = 0.75 + 0.25 * Math.sin((frame / 30) * Math.PI * 2);
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={22} style={rise(head, 30)}>
          <span style={{ fontSize: 100, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[弁|べん]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, marginTop: 30, lineHeight: 1.2, textAlign: "left" }}>
            katup: mencegah
            <br />
            darah mengalir balik
          </span>
        </Row>
      </Box>
      <Box top={370} style={rise(head, 12)}>
        <Row>
          <SideLabels width={600} size={40} />
        </Row>
      </Box>
      <Box top={470} style={popIn(head, 0.85)}>
        <Row>
          <Heart4 size={520} lit={{}} valves={[tri * (triLit > 0.5 ? flap : 0.6), mit * (mitLit > 0.5 ? flap : 0.6)]} />
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 1010, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", fontFamily: FONT }}>
        <ValveCard t={tri} lit={triLit} jp="[三尖弁|さんせんべん]" side="kanan:" path="[右心房|うしんぼう]→[右心室|うしんしつ]" />
        <ValveCard t={mit} lit={mitLit} jp="[僧帽弁|そうぼうべん]" side="kiri:" path="[左心房|さしんぼう]→[左心室|さしんしつ]" />
      </div>
      <Box top={1236} style={{ ...rise(note, 10), fontSize: 32, fontWeight: 900, color: BRAND.muted, lineHeight: 1.6, whiteSpace: "nowrap" }}>
        <Jp text="ほかに [肺動脈弁|はいどうみゃくべん]・[大動脈弁|だいどうみゃくべん]" kanaColor={BRAND.muted} />
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 8 · 冠動脈 ----------
const Coronary: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const draw = interpolate(frame, [b("coKan") - 24, b("coKan") + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const txt = useSpringAt(b("coKan") + 6, 12);
  const beat = 1 - 0.035 * Math.max(0, Math.sin((frame / 30) * Math.PI * 2.2));
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={22} style={rise(head, 30)}>
          <span style={{ fontSize: 100, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[冠動脈|かんどうみゃく]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>arteri koroner</span>
        </Row>
      </Box>
      <Box top={420} style={popIn(head, 0.85)}>
        <Row>
          <Heart4 size={560} labels={false} vessels coronary={draw} squeeze={beat} />
        </Row>
      </Box>
      <Box top={1040} style={{ ...rise(txt, 20), fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        memberi <span style={{ color: O }}>oksigen &amp; nutrisi</span>
        <br />
        ke <span style={{ color: OD }}>jantung sendiri</span>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 9 · 血圧 ----------
const PressureCol: React.FC<{ kind: "high" | "low"; at: number; until: number }> = ({ kind, at, until }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 14);
  const lit = useLit(at, until);
  const hi = kind === "high";
  const c = hi ? O : OD;
  const pulse = lit > 0.5 ? 0.5 + 0.5 * Math.sin(((frame - at) / 30) * Math.PI * 2) : 1;
  const sq = hi ? 0.98 - 0.16 * pulse : 0.82 + 0.16 * pulse;
  return (
    <Card
      accent={lit > 0.5 ? c : undefined}
      style={{ ...rise(t, 60), width: 410, boxSizing: "border-box", padding: "20px 10px 26px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, background: lit > 0.5 ? "#FFF7F0" : BRAND.card }}
    >
      <div style={{ height: 270, display: "flex", alignItems: "center" }}>
        <Heart4 size={250} labels={false} vessels={false} squeeze={sq} />
      </div>
      <div style={{ fontSize: 72, fontWeight: 900, color: c, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        {hi ? <TightRuby kanji="収縮" kana="しゅうしゅく" /> : <Jp text="[拡張|かくちょう]" kanaColor={BRAND.ink} />}
      </div>
      <div style={{ fontSize: 36, fontWeight: 900, color: BRAND.ink }}>{hi ? "menguncup" : "mengendur"}</div>
      <div style={{ fontSize: 44, fontWeight: 900, color: OD, lineHeight: 1 }}>↓</div>
      <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={hi ? "[最高血圧|さいこうけつあつ]" : "[最低血圧|さいていけつあつ]"} kanaColor={O} />
      </div>
      <Row gap={12}>
        <Gauge size={110} level={hi ? 0.9 : 0.25} color={c} />
        <span style={{ fontSize: 36, fontWeight: 900, color: c }}>{hi ? "tertinggi" : "terendah"}</span>
      </Row>
    </Card>
  );
};

const Pressure: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(0, 12);
  return (
    <AbsoluteFill>
      <Box top={196}>
        <Row gap={22} style={rise(head, 30)}>
          <span style={{ fontSize: 100, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
            <Jp text="[血圧|けつあつ]" kanaColor={BRAND.ink} />
          </span>
          <span style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, marginTop: 30 }}>tekanan darah</span>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 400, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "space-between", alignItems: "stretch", fontFamily: FONT }}>
        <PressureCol kind="high" at={b("prHigh") - 40} until={b("prRelax")} />
        <PressureCol kind="low" at={b("prRelax")} until={1e9} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 10 · 刺激伝導系 ----------
const Conduction: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(0, 12);
  const ats = ["cd1", "cd2", "cd3", "cd4"].map((k) => b(k));
  let cond = 0;
  ats.forEach((a, i) => {
    if (frame >= a - 3) cond = i + 1 + Math.min(0.99, (frame - a + 3) / 12);
  });
  const steps = [
    { jp: "[洞房結節|どうぼうけっせつ]", sub: "[右心房|うしんぼう]" },
    { jp: "[房室結節|ぼうしつけっせつ]", sub: "" },
    { jp: "ヒス[束|そく]", sub: "" },
    { jp: "プルキンエ[線維|せんい]", sub: "[心室|しんしつ]" },
  ];
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 30), fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <Jp text="[刺激伝導系|しげきでんどうけい]" kanaColor={BRAND.ink} />
      </Box>
      <Box top={336} style={{ ...rise(head, 14), fontSize: 40, fontWeight: 900, color: BRAND.ink }}>
        sinyal listrik jantung
      </Box>
      <Box top={410} style={popIn(head, 0.85)}>
        <Row>
          <Heart4 size={520} labels={false} vessels={false} cond={cond} />
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 960, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start", gap: "12px 8px", fontFamily: FONT }}>
        {steps.map((s, i) => {
          const on = frame >= ats[i] - 3;
          const cur = on && (ats[i + 1] === undefined || frame < ats[i + 1] - 3);
          return (
            <React.Fragment key={i}>
              {i > 0 && <span style={{ fontSize: 40, fontWeight: 900, color: on ? OD : "#D9CFC7", marginTop: 26 }}>→</span>}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: on ? 1 : 0.35 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <NumBadge n={i + 1} size={44} bg={on ? O : "#D9CFC7"} />
                  <div
                    style={{
                      background: "#FFFFFF",
                      border: `5px solid ${cur ? OD : on ? O : "#F3DFD0"}`,
                      borderRadius: 22,
                      padding: "0 16px 4px",
                      fontSize: 42,
                      fontWeight: 900,
                      color: BRAND.ink,
                      lineHeight: 1.5,
                      whiteSpace: "nowrap",
                      scale: String(cur ? 1.05 : 1),
                    }}
                  >
                    <Jp text={s.jp} kanaColor={O} />
                  </div>
                </div>
                {s.sub && (
                  <div style={{ fontSize: 30, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
                    （<Jp text={s.sub} kanaColor={O} />）
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 11 · 覚えよう ----------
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
          <RecapRow n={1} t={r1} id="Pembuluh paru: nama & isi darah terbalik">
            <div style={recapLine(50)}>
              <Jp text="[肺|はい]の[血管|けっかん]は" kanaColor={O} />
            </div>
            <div style={recapLine(50)}>
              <Jp text="[名前|なまえ]と[血|ち]が" kanaColor={O} />
              <span style={{ color: O }}>
                <Jp text="[逆|ぎゃく]" kanaColor={BRAND.ink} />
              </span>
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={2} t={r2} bg={OD} id="Katup kanan & kiri">
            <div style={recapLine(50)}>
              <Jp text="[右|みぎ]＝" kanaColor={O} />
              <span style={{ color: O }}>
                <Jp text="[三尖弁|さんせんべん]" kanaColor={BRAND.ink} />
              </span>
            </div>
            <div style={recapLine(50)}>
              <Jp text="[左|ひだり]＝" kanaColor={O} />
              <span style={{ color: OD }}>
                <Jp text="[僧帽弁|そうぼうべん]" kanaColor={BRAND.ink} />
              </span>
            </div>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={3} t={r3} id="Sinyal listrik mulai dari nodus SA">
            <div style={recapLine(50)}>
              スタートは
              <span style={{ color: O }}>
                <Jp text="[洞房結節|どうぼうけっせつ]" kanaColor={BRAND.ink} />
              </span>
            </div>
          </RecapRow>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 12–13 · Kuis (answer NOT revealed, both options the same colour) ----------
const Option: React.FC<{ t: number; letter: string; jp: string; id: React.ReactNode }> = ({ t, letter, jp, id }) => (
  <Card accent={O} style={{ ...rise(t, 0, 90), padding: "8px 26px 14px", display: "flex", alignItems: "center", gap: 20, textAlign: "left" }}>
    <NumBadge n={letter} size={76} bg={O} />
    <div>
      <div style={{ fontSize: 60, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={O} />
      </div>
      <div style={{ fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.15 }}>{id}</div>
    </div>
  </Card>
);

const Quiz: React.FC = () => {
  const b = useBeat();
  const tag = useSpringAt(0, 10);
  const scene = useSpringAt(Math.min(4, b("qzTanaka") - 4));
  const ask = useSpringAt(b("qzAsk") - 3);
  const a = useSpringAt(b("qzA"), 14);
  const bb = useSpringAt(b("qzB"), 14);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  const K = O;
  const jpLine: React.CSSProperties = { fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap", textAlign: "left" };
  const idLine: React.CSSProperties = { fontSize: 31, fontWeight: 900, color: BRAND.ink, lineHeight: 1.35 };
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
              <Avatar size={150} />
            </div>
            <div>
              <div style={jpLine}>
                <span style={{ color: OD }}>
                  <Jp text="[田中|たなか]さん" kanaColor={BRAND.ink} />
                </span>
                <Jp text="「[動脈血|どうみゃくけつ]が" kanaColor={K} />
              </div>
              <div style={jpLine}>
                <Jp text="[流|なが]れるのは、[名前|なまえ]が" kanaColor={K} />
              </div>
              <div style={jpLine}>
                <Jp text="『[動脈|どうみゃく]』の[血管|けっかん]だけ」" kanaColor={K} />
              </div>
            </div>
          </div>
          <div style={{ ...jpLine, ...rise(ask, 12), textAlign: "center", marginTop: 4 }}>
            <Jp text="[田中|たなか]さんのまちがいを[示|しめ]す" kanaColor={K} />
            <span style={{ color: O }}>
              <Jp text="[血管|けっかん]" kanaColor={BRAND.ink} />
            </span>
            は？
          </div>
          <div style={{ ...rise(scene, 12), alignSelf: "stretch", marginTop: 6, background: "#FFF3EA", borderRadius: 20, padding: "8px 18px 10px", textAlign: "left" }}>
            <div style={idLine}>
              <Jp text="[田中|たなか]さん" kanaColor={O} />: "Darah arteri hanya mengalir di
            </div>
            <div style={idLine}>pembuluh bernama arteri."</div>
            <div style={{ ...idLine, ...rise(ask, 6) }}>Pembuluh mana yang membuktikan dia keliru?</div>
          </div>
        </Card>
        <Option t={a} letter="A" jp="[大動脈|だいどうみゃく]" id="aorta" />
        <Option t={bb} letter="B" jp="[肺静脈|はいじょうみゃく]" id="vena paru-paru" />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center", marginTop: 4 }}>
          <Tag bg={BRAND.ink} size={46}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 12 · CTA (same as video 33–39) ----------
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
  chambers: Chambers,
  systemic: Systemic,
  pulmonary: Pulmonary,
  trap: Trap,
  valves: Valves,
  coronary: Coronary,
  pressure: Pressure,
  conduction: Conduction,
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
export const Video40: React.FC<Video40Props> = ({ captions, pages }) => {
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
