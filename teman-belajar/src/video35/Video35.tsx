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
import {
  Blackout,
  CityHall,
  DrillExit,
  ExitMark,
  Gear,
  HazardIcon,
  PersonPlan,
  PlanDoc,
  QuakeNight,
  RecoveryGraph,
  RepeatCalendar,
  RowIcon,
  ShelterIcon,
  StaffRow,
} from "./Icons35";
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
  type Video35Props,
} from "./timeline";

const SERIES = "[介護|かいご]の[基本|きほん]⑧";
const STARS = 2;
/** Romaji in the narration, tinted in the subtitle. */
const JP_TERMS = [
  "saigai taisaku",
  "hijou saigai taisaku keikaku",
  "hinan kunren",
  "gyoumu keizoku keikaku",
  "BCP",
  "you hairyosha",
  "fukushi hinanjo",
  "kobetsu hinan keikaku",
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

const Col: React.FC<{ top: number; gap?: number; children: React.ReactNode }> = ({ top, gap = 26, children }) => (
  <div style={{ position: "absolute", top, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap, fontFamily: FONT }}>{children}</div>
);

/** Earthquake sway angle: decaying wobble starting at local frame `at`. */
const useSway = (at: number, amp = 4, len = 80) => {
  const frame = useCurrentFrame();
  if (frame < at) return 0;
  const k = Math.max(0, 1 - (frame - at) / len);
  return amp * k * Math.sin((frame - at) / 2.2);
};

/** Big term heading with a number badge (①②③). */
const TermHead: React.FC<{ n?: string; t: number; jp: string; size?: number; extra?: React.ReactNode }> = ({ n, t, jp, size = 84, extra }) => (
  <Row gap={18} style={{ ...popIn(t, 0.7) }}>
    {n && <NumBadge n={n} size={size * 1.02} bg={OD} />}
    <span style={{ fontSize: size, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={BRAND.ink} />
      {extra}
    </span>
  </Row>
);

// ---------- custom transition: soft rise + fade (same as video 33/34) ----------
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

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { plan: "slide", bcp: "slide", vulnerable: "slide", quiz: "slide" };

// ---------- 0 · Cover (frame 0 = sampul) ----------
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={210}>
      <Row gap={18}>
        <Tag bg={O} size={50}>
          #35
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Materi ujian
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 176, fontWeight: 900, color: O, lineHeight: 1.36, letterSpacing: "-0.01em" }}>
      <Jp text="[災害対策|さいがいたいさく]" kanaColor={BRAND.ink} />
    </Box>
    <Box top={604} style={{ fontSize: 50, fontWeight: 900, color: OD, lineHeight: 1.2, whiteSpace: "nowrap" }}>
      Persiapan menghadapi bencana
    </Box>
    <Box top={700} style={{ fontSize: 60, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5 }}>
      <Jp text="[夜勤中|やきんちゅう]に" kanaColor={O} />
      <span style={{ color: O }}>
        <Jp text="[大地震|おおじしん]！" kanaColor={BRAND.ink} />
      </span>
      <br />
      <Jp text="[準備|じゅんび]はできている？" kanaColor={O} />
    </Box>
    <Box top={930}>
      <QuakeNight size={470} sway={-3} crack={1} />
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const sway = useSway(T_FRAMES - 4, 5, 110);
  const crack = interpolate(frame, [T_FRAMES, T_FRAMES + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const q1 = useSpringAt(b("hookSiapa"), 12);
  const q2 = useSpringAt(b("hookLewat"), 12);
  const ready = useSpringAt(b("hookSemua"), 14);
  const waves = Math.abs(sway) > 0.3 ? 1 : 0;
  return (
    <AbsoluteFill>
      <Box top={204} style={{ ...popIn(head, 0.6), fontSize: 92, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45 }}>
        <Jp text="[夜勤中|やきんちゅう]に" kanaColor={O} />
        <br />
        <span style={{ color: O, display: "inline-block", translate: `${sway * 2}px 0px` }}>
          <Jp text="[大地震|おおじしん]！" kanaColor={BRAND.ink} />
        </span>
      </Box>
      <Box top={500} style={{ ...rise(head, 30), fontSize: 46, fontWeight: 900, color: OD }}>
        Gempa besar saat shift malam!
      </Box>
      <Box top={590}>
        <div style={{ position: "relative", display: "inline-block" }}>
          <QuakeNight size={440} sway={sway} crack={crack} waves={waves} />
          <div style={{ position: "absolute", left: -150, top: 40, ...popIn(q1, 0.4), rotate: "-6deg" }}>
            <Tag bg="#FFFFFF" color={BRAND.ink} size={44} style={{ border: `5px solid ${O}` }}>
              Siapa duluan?
            </Tag>
          </div>
          <div style={{ position: "absolute", right: -130, top: 250, ...popIn(q2, 0.4), rotate: "5deg" }}>
            <Tag bg="#FFFFFF" color={BRAND.ink} size={44} style={{ border: `5px solid ${O}` }}>
              Lewat mana?
            </Tag>
          </div>
        </div>
      </Box>
      <Box top={1000} style={{ ...rise(ready, 40), fontSize: 82, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45 }}>
        <span style={{ color: O }}>
          <Jp text="[準備|じゅんび]" kanaColor={BRAND.ink} />
        </span>
        <Jp text="はできている？" kanaColor={O} />
      </Box>
      <Box top={1150} style={{ ...rise(ready, 24), fontSize: 46, fontWeight: 900, color: OD }}>
        Siapkan sebelum bencana datang
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Title ----------
const Title: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const tag = useSpringAt(T_FRAMES - 4, 12);
  const c = useSpringAt(b("titleT") - 4);
  const id = useSpringAt(b("titleId"));
  const i1 = useSpringAt(b("titleId") + 6, 12);
  const i2 = useSpringAt(b("titleId") + 14, 12);
  const i3 = useSpringAt(b("titleId") + 22, 12);
  return (
    <AbsoluteFill>
      <Box top={222} style={popIn(tag)}>
        <Tag bg={O} size={50}>
          Hari ini
        </Tag>
      </Box>
      <Box top={350}>
        <Card accent={O} style={{ ...rise(c, 0, 120), padding: "24px 20px 34px", textAlign: "center" }}>
          <div style={{ fontSize: 150, fontWeight: 900, color: O, lineHeight: 1.4 }}>
            <Jp text="[災害対策|さいがいたいさく]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ ...rise(id, 20), fontSize: 58, fontWeight: 900, color: OD, lineHeight: 1.3, marginTop: 4 }}>Persiapan menghadapi bencana</div>
        </Card>
      </Box>
      <Box top={850}>
        <Row gap={44}>
          <div style={popIn(i1, 0.5)}>
            <ExitMark size={190} />
          </div>
          <div style={popIn(i2, 0.5)}>
            <Gear size={190} rot={frame * 1.5} />
          </div>
          <div style={popIn(i3, 0.5)}>
            <ShelterIcon kind="welfare" size={230} />
          </div>
        </Row>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3–4 · ① 非常災害対策計画 ----------
const ListRow: React.FC<{ t: number; icon: React.ReactNode; jp: string; id: React.ReactNode; size?: number }> = ({ t, icon, jp, id, size = 62 }) => (
  <div style={{ ...rise(t, 0, 80), display: "flex", alignItems: "center", gap: 24, textAlign: "left" }}>
    {icon}
    <div>
      <div style={{ fontSize: size, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={O} />
      </div>
      <div style={{ fontSize: 38, fontWeight: 900, color: OD, lineHeight: 1.15 }}>{id}</div>
    </div>
  </div>
);

const Plan: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const wajib = useSpringAt(b("plWajib"), 12);
  const term = useSpringAt(b("plTerm") - 4, 12);
  const isi = useSpringAt(b("plIsi") - 3);
  const r = [useSpringAt(b("pl1") - 3), useSpringAt(b("pl2") - 3), useSpringAt(b("pl3") - 3)];
  const ticks = r.reduce((a, x) => a + (x > 0.5 ? 1 : 0), 0);
  return (
    <AbsoluteFill>
      <Box top={200}>
        <TermHead n="1" t={Math.max(head * 0.35, term)} jp="[非常災害対策計画|ひじょうさいがいたいさくけいかく]" size={74} />
      </Box>
      <Box top={340} style={{ ...rise(head, 30), fontSize: 54, fontWeight: 900, color: BRAND.ink }}>
        Rencana menghadapi <span style={{ color: OD }}>bencana</span>
      </Box>
      <Box top={420} style={{ ...popIn(wajib, 0.5), fontSize: 44, fontWeight: 900 }}>
        <Tag bg={BRAND.ink} size={44}>
          <span style={{ color: "#FFC078" }}>Wajib</span> di fasilitas <Jp text="[介護|かいご]" kanaColor="#FFC078" />
        </Tag>
      </Box>
      <Box top={556}>
        <Card accent={O} style={{ ...rise(isi, 50), padding: "26px 30px 30px", display: "flex", gap: 26, alignItems: "flex-start" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <PlanDoc size={190} lines={ticks} />
            <Tag bg={OD} size={40}>
              <Jp text="[中身|なかみ]" kanaColor="#FFFFFF" /> · Isi
            </Tag>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20, paddingTop: 4 }}>
            <ListRow t={r[0]} icon={<RowIcon kind="route" size={110} />} jp="[避難経路|ひなんけいろ]" id="Jalur evakuasi" />
            <ListRow t={r[1]} icon={<RowIcon kind="place" size={110} />} jp="[避難場所|ひなんばしょ]" id="Tempat mengungsi" />
            <ListRow
              t={r[2]}
              icon={<RowIcon kind="contact" size={110} />}
              jp="[連絡体制|れんらくたいせい]"
              id={
                <>
                  Cara menghubungi
                  <br />
                  pihak terkait
                </>
              }
            />
          </div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 5 · 避難訓練 ----------
const Drill: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const term = useSpringAt(b("drTerm") - 4, 12);
  const lat = useSpringAt(b("drLatihan"));
  const walk = interpolate(frame, [b("drLatihan"), b("drLatihan") + 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const wajib = useSpringAt(b("drWajib"), 12);
  const berkala = useSpringAt(b("drBerkala") - 3);
  const ticks = interpolate(frame, [b("drBerkala"), b("drBerkalaEnd") + 20], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Box top={206} style={{ ...rise(head, 30) }}>
        <Tag bg="#FFF0E6" color={OD} size={42}>
          Rencana saja tidak cukup
        </Tag>
      </Box>
      <Box top={300} style={{ ...popIn(Math.max(head * 0.35, term), 0.7), fontSize: 88, fontWeight: 900, color: BRAND.ink, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <span style={{ color: O }}>
          <Jp text="[避難訓練|ひなんくんれん]" kanaColor={BRAND.ink} />
        </span>
        <span style={{ ...popIn(berkala, 0.5), display: "inline-block" }}>
          <Jp text="＝[定期的|ていきてき]に" kanaColor={O} />
        </span>
      </Box>
      <Box top={490} style={{ ...rise(lat, 24), fontSize: 52, fontWeight: 900, color: BRAND.ink }}>
        Latihan evakuasi <span style={{ color: OD }}>secara berkala</span>
      </Box>
      <Box top={600}>
        <Card style={{ ...rise(lat, 40), padding: "26px 20px 18px" }}>
          <DrillExit width={780} p={walk} frame={frame} />
        </Card>
      </Box>
      <Box top={980}>
        <Row gap={40}>
          <div style={rise(berkala, 40)}>
            <RepeatCalendar size={270} ticks={ticks} />
          </div>
          <div style={{ ...popIn(wajib, 0.5), display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16 }}>
            <Tag bg={OD} size={60}>
              Wajib
            </Tag>
            <div style={{ ...rise(berkala, 20), fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2, textAlign: "left" }}>
              Berkala,
              <br />
              <span style={{ color: O }}>berulang</span>
            </div>
          </div>
        </Row>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 6 · ② 業務継続計画（BCP） ----------
const Bcp: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const term = useSpringAt(b("bcTerm") - 4, 12);
  const bcpTag = useSpringAt(b("bcBcp") - 3, 11);
  const def = useSpringAt(b("bcDef"));
  const graph = useSpringAt(b("bcDef") - 4);
  const draw = interpolate(frame, [b("bcDef"), b("bcTetap")], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bcpLine = interpolate(frame, [b("bcTetap"), b("bcPulih") + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const h1 = useSpringAt(b("bcBencana") - 3, 12);
  const h2 = useSpringAt(b("bcWabah") - 3, 12);
  const spin = frame * 2 * Math.max(0, bcpTag);
  return (
    <AbsoluteFill>
      <Box top={200}>
        <TermHead n="2" t={Math.max(head * 0.35, term)} jp="[業務継続計画|ぎょうむけいぞくけいかく]" size={84} />
      </Box>
      <Box top={350} style={popIn(bcpTag, 0.5)}>
        <Row gap={16}>
          <Gear size={90} rot={spin} />
          <span style={{ fontSize: 80, fontWeight: 900, color: OD, lineHeight: 1.1 }}>BCP</span>
        </Row>
      </Box>
      <Box top={470} style={{ ...rise(def, 24), fontSize: 48, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
        Layanan <span style={{ color: OD }}>tetap berjalan</span> / <span style={{ color: OD }}>cepat pulih</span>
      </Box>
      <Box top={560}>
        <Card style={{ ...rise(graph, 40), padding: "14px 18px" }}>
          <RecoveryGraph width={836} draw={draw} bcp={bcpLine} />
        </Card>
      </Box>
      <Box top={1040}>
        <Row gap={24}>
          <Card accent={h1 > 0.5 ? O : undefined} style={{ ...popIn(h1, 0.6), display: "flex", alignItems: "center", gap: 16, padding: "12px 26px 12px 14px" }}>
            <HazardIcon kind="quake" size={110} />
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 60, fontWeight: 900, color: BRAND.ink, lineHeight: 1.42 }}>
                <Jp text="[災害|さいがい]" kanaColor={O} />
              </div>
              <div style={{ fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.1 }}>Bencana</div>
            </div>
          </Card>
          <Card accent={h2 > 0.5 ? O : undefined} style={{ ...popIn(h2, 0.6), display: "flex", alignItems: "center", gap: 16, padding: "12px 26px 12px 14px" }}>
            <HazardIcon kind="virus" size={110} />
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 60, fontWeight: 900, color: BRAND.ink, lineHeight: 1.42 }}>
                <Jp text="[感染症|かんせんしょう]" kanaColor={O} />
              </div>
              <div style={{ fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.1 }}>Wabah penyakit</div>
            </div>
          </Card>
        </Row>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 7 · BCP: contoh isinya ----------
const PrioBar: React.FC<{ n: number; t: number; w: number }> = ({ n, t, w }) => (
  <div style={{ ...rise(t, 0, 60), display: "flex", alignItems: "center", gap: 16 }}>
    <NumBadge n={n} size={64} bg={n === 1 ? O : n === 2 ? OD : "#ADB5BD"} />
    <div style={{ height: 30, width: w, borderRadius: 15, background: n === 3 ? "#E9DED6" : BRAND.ink, opacity: n === 3 ? 1 : 0.85 }} />
  </div>
);

const BcpUse: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const prio = useSpringAt(b("buPrio") - 4);
  const p = [useSpringAt(b("buPrio") + 4), useSpringAt(b("buPrio") + 10), useSpringAt(b("buPrio") + 16)];
  const staf = useSpringAt(b("buStaf"), 12);
  const stok = useSpringAt(b("buStok") - 4);
  const s = [useSpringAt(b("bu1") - 3, 12), useSpringAt(b("bu2") - 3, 12), useSpringAt(b("bu3") - 3, 12)];
  const items: { kind: "food" | "water" | "medicine"; label: string }[] = [
    { kind: "food", label: "Makanan" },
    { kind: "water", label: "Air" },
    { kind: "medicine", label: "Obat" },
  ];
  return (
    <AbsoluteFill>
      <Box top={206} style={popIn(head, 0.6)}>
        <Row gap={16}>
          <Gear size={86} rot={0} />
          <span style={{ fontSize: 76, fontWeight: 900, color: OD, lineHeight: 1.1 }}>BCP</span>
          <Tag bg="#FFF0E6" color={OD} size={44}>
            Contoh isinya
          </Tag>
        </Row>
      </Box>
      <Col top={350} gap={30}>
        <Card accent={prio > 0.5 ? O : undefined} style={{ ...rise(prio, 0, 100), padding: "24px 30px" }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2, textAlign: "left" }}>
            Layanan yang <span style={{ color: O }}>didahulukan</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 18 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <PrioBar n={1} t={p[0]} w={250} />
              <PrioBar n={2} t={p[1]} w={190} />
              <PrioBar n={3} t={p[2]} w={130} />
            </div>
            <div style={{ ...popIn(staf, 0.6), display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <StaffRow width={300} n={4} absent={2} />
              <div style={{ fontSize: 38, fontWeight: 900, color: OD }}>Staf kurang</div>
            </div>
          </div>
        </Card>
        <Card accent={stok > 0.5 ? O : undefined} style={{ ...rise(stok, 0, 100), padding: "24px 30px 28px" }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2, textAlign: "left" }}>
            <span style={{ color: O }}>Stok</span> untuk bertahan
          </div>
          <Row gap={34} style={{ marginTop: 20 }}>
            {items.map((it, i) => (
              <div key={it.kind} style={{ ...popIn(s[i], 0.5), display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <RowIcon kind={it.kind} size={170} />
                <div style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink }}>{it.label}</div>
              </div>
            ))}
          </Row>
        </Card>
      </Col>
    </AbsoluteFill>
  );
};

// ---------- 8 · 2024年4月から義務化 ----------
const Mandate: React.FC = () => {
  const b = useBeat();
  const cal = useSpringAt(T_FRAMES - 6, 12);
  const april = useSpringAt(b("mdApril") - 3, 12);
  const wajib = useSpringAt(b("mdWajib") - 2, 10);
  const lat = useSpringAt(b("mdLatihan"), 12);
  const stamp = Math.min(1, wajib * 2);
  return (
    <AbsoluteFill>
      <Box top={206} style={{ ...rise(cal, 30) }}>
        <Row gap={16}>
          <span style={{ fontSize: 66, fontWeight: 900, color: OD }}>BCP</span>
          <span style={{ fontSize: 52, fontWeight: 900, color: BRAND.ink }}>wajib sejak…</span>
        </Row>
      </Box>
      <Box top={330}>
        <div style={{ ...popIn(Math.max(cal * 0.4, april), 0.6), position: "relative", display: "inline-block" }}>
          <div style={{ width: 560, borderRadius: 44, overflow: "hidden", border: `7px solid ${BRAND.ink}`, background: "#FFFFFF", boxShadow: "0 14px 0 rgba(120,60,20,0.08)" }}>
            <div style={{ background: O, color: "#FFFFFF", fontSize: 92, fontWeight: 900, lineHeight: 1.45, padding: "4px 0 10px" }}>
              2024<Jp text="[年|ねん]" kanaColor="#FFFFFF" />
            </div>
            <div style={{ fontSize: 200, fontWeight: 900, color: BRAND.ink, lineHeight: 1.36, padding: "0 0 18px" }}>
              4<span style={{ fontSize: 110 }}>
                <Jp text="[月|がつ]" kanaColor={O} />
              </span>
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              right: -80,
              bottom: -80,
              opacity: stamp,
              scale: String(1.8 - 0.8 * wajib),
              rotate: "-12deg",
              border: `10px solid ${OD}`,
              borderRadius: 30,
              background: "rgba(255,255,255,0.94)",
              color: OD,
              fontSize: 82,
              fontWeight: 900,
              lineHeight: 1.4,
              padding: "0 26px 6px",
            }}
          >
            <Jp text="[義務化|ぎむか]" kanaColor={OD} />
          </div>
        </div>
      </Box>
      <Box top={900} style={{ ...rise(wajib, 30), fontSize: 66, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45 }}>
        <Jp text="[介護|かいご]サービスで" kanaColor={O} />
        <span style={{ color: O }}>
          <Jp text="[義務化|ぎむか]" kanaColor={BRAND.ink} />
        </span>
      </Box>
      <Box top={1030} style={{ ...rise(wajib, 20), fontSize: 46, fontWeight: 900, color: OD }}>
        Sejak April 2024 wajib
      </Box>
      <Box top={1120} style={popIn(lat, 0.5)}>
        <Tag bg={BRAND.ink} size={46}>
          + pelatihan &amp; latihan <span style={{ color: "#FFC078" }}>berkala</span>
        </Tag>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 9 · ③ 要配慮者 ----------
const PersonCard: React.FC<{ t: number; kind: "elderly" | "wheelchair" | "baby"; label: React.ReactNode }> = ({ t, kind, label }) => (
  <Card style={{ ...popIn(t, 0.6), flex: 1, padding: "24px 8px 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
    <RowIcon kind={kind} size={220} />
    <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2, textAlign: "center" }}>{label}</div>
  </Card>
);

const Vulnerable: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const term = useSpringAt(b("vuTerm") - 4, 12);
  const orang = useSpringAt(b("vuOrang"));
  const r = [useSpringAt(b("vu1") - 3, 14), useSpringAt(b("vu2") - 3, 14), useSpringAt(b("vu3") - 3, 14)];
  const dll = useSpringAt(b("vu3") + 10, 12);
  return (
    <AbsoluteFill>
      <Box top={200}>
        <TermHead n="3" t={Math.max(head * 0.35, term)} jp="[要配慮者|ようはいりょしゃ]" size={104} />
      </Box>
      <Box top={384} style={{ ...rise(orang, 30), fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25, whiteSpace: "nowrap" }}>
        Orang yang butuh
        <br />
        <span style={{ color: OD }}>perhatian khusus</span> saat bencana
      </Box>
      <div style={{ position: "absolute", top: 560, left: SAFE.left, width: SAFE_WIDTH, display: "flex", gap: 22, alignItems: "stretch", fontFamily: FONT }}>
        <PersonCard t={r[0]} kind="elderly" label="Lansia" />
        <PersonCard
          t={r[1]}
          kind="wheelchair"
          label={
            <>
              Penyandang
              <br />
              disabilitas
            </>
          }
        />
        <PersonCard
          t={r[2]}
          kind="baby"
          label={
            <>
              Bayi &amp;
              <br />
              balita
            </>
          }
        />
      </div>
      <Box top={1010} style={{ ...popIn(dll, 0.5), fontSize: 50, fontWeight: 900, color: BRAND.muted }}>
        dll.
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 10 · 福祉避難所 ----------
const Shelter: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const plain = useSpringAt(b("shPlain") - 3);
  const term = useSpringAt(b("shTerm") - 4, 12);
  const help = useSpringAt(b("shHelp"), 12);
  const not = useSpringAt(b("shNot"), 11);
  const glow = help * (0.7 + 0.3 * Math.sin(frame / 6));
  return (
    <AbsoluteFill>
      <Box top={200} style={{ ...popIn(Math.max(head * 0.35, term), 0.7), fontSize: 112, fontWeight: 900, color: O, lineHeight: 1.42 }}>
        <Jp text="[福祉避難所|ふくしひなんじょ]" kanaColor={BRAND.ink} />
      </Box>
      <Box top={400} style={{ ...rise(term, 24), fontSize: 48, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
        Tempat pengungsian
        <br />
        dengan <span style={{ color: OD }}>bantuan khusus</span>
      </Box>
      <div style={{ position: "absolute", top: 560, left: SAFE.left, width: SAFE_WIDTH, display: "flex", gap: 22, alignItems: "stretch", fontFamily: FONT }}>
        <Card style={{ ...rise(plain, 40), flex: 1, padding: "22px 10px 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: Math.min(1, plain * 1.6) * (1 - 0.35 * term) }}>
          <ShelterIcon kind="plain" size={330} />
          <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.muted, lineHeight: 1.2, textAlign: "center" }}>
            Pengungsian
            <br />
            biasa
          </div>
        </Card>
        <Card accent={term > 0.5 ? O : undefined} style={{ ...rise(term, 40), flex: 1, padding: "22px 10px 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <ShelterIcon kind="welfare" size={330} glow={glow} />
          <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2, textAlign: "center" }}>
            <span style={{ color: O }}>+ bantuan</span>
            <br />
            khusus
          </div>
        </Card>
      </div>
      <Box top={1040} style={{ opacity: Math.min(1, not * 2), scale: String(1.5 - 0.5 * not) }}>
        <Tag bg={BRAND.ink} size={52}>
          Bukan untuk <span style={{ color: "#FFC078" }}>semua warga</span>
        </Tag>
      </Box>
      <Box top={1150} style={{ ...rise(not, 20), fontSize: 40, fontWeight: 900, color: OD }}>
        Untuk yang sulit di pengungsian biasa
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 11 · 個別避難計画 ----------
const Personal: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const tiap = useSpringAt(b("psTiap"));
  const gov = useSpringAt(b("psGov") - 3);
  const term = useSpringAt(b("psTerm") - 4, 12);
  const route = useSpringAt(b("psTiap") + 20);
  return (
    <AbsoluteFill>
      <Box top={200} style={{ ...popIn(Math.max(head * 0.35, term), 0.7), fontSize: 108, fontWeight: 900, color: O, lineHeight: 1.42 }}>
        <Jp text="[個別避難計画|こべつひなんけいかく]" kanaColor={BRAND.ink} />
      </Box>
      <Box top={392} style={{ ...rise(Math.max(tiap, term), 24), fontSize: 52, fontWeight: 900, color: BRAND.ink }}>
        Rencana evakuasi <span style={{ color: OD }}>per orang</span>
      </Box>
      <Box top={500}>
        <Card style={{ ...rise(tiap, 40), padding: "28px 26px", display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
          <PersonPlan size={230} route={route} />
          <div style={{ textAlign: "left", fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
            1 orang
            <br />= <span style={{ color: O }}>1 rencana</span>
            <div style={{ fontSize: 36, color: BRAND.muted, marginTop: 10, lineHeight: 1.2 }}>
              Untuk yang sulit
              <br />
              mengungsi sendiri
            </div>
          </div>
        </Card>
      </Box>
      <Box top={900}>
        <Card accent={gov > 0.5 ? O : undefined} style={{ ...rise(gov, 40), padding: "20px 26px", display: "flex", alignItems: "center", gap: 26 }}>
          <CityHall size={190} />
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.muted, lineHeight: 1.2 }}>Disusun oleh</div>
            <div style={{ fontSize: 52, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>
              <span style={{ color: O }}>pemerintah daerah</span>
            </div>
            <div style={{ fontSize: 40, fontWeight: 900, color: OD, lineHeight: 1.3 }}>(kota/desa)</div>
          </div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 12 · 命を最優先 / 公式の情報 ----------
const Life: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const nyawa = useSpringAt(b("lfNyawa") - 4, 12);
  const info = useSpringAt(b("lfInfo") - 3);
  const resmi = useSpringAt(b("lfResmi"), 12);
  const beat = 1 + 0.05 * Math.sin(frame / 5) * nyawa;
  return (
    <AbsoluteFill>
      <Box top={206} style={rise(head, 30)}>
        <Tag bg={BRAND.ink} size={46}>
          Saat bencana
        </Tag>
      </Box>
      <Box top={320}>
        <Card accent={O} style={{ ...popIn(Math.max(head * 0.4, nyawa), 0.7), padding: "26px 30px", display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ scale: String(beat) }}>
            <RowIcon kind="life" size={190} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 92, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
              <span style={{ color: O }}>
                <Jp text="[命|いのち]" kanaColor={BRAND.ink} />
              </span>
              <Jp text="を[最優先|さいゆうせん]" kanaColor={O} />
            </div>
            <div style={{ fontSize: 48, fontWeight: 900, color: OD, lineHeight: 1.2 }}>Utamakan nyawa</div>
          </div>
        </Card>
      </Box>
      <Box top={660}>
        <Card style={{ ...rise(info, 40), padding: "24px 30px 26px" }}>
          <div style={{ fontSize: 80, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45 }}>
            <span style={{ color: O }}>
              <Jp text="[公式|こうしき]" kanaColor={BRAND.ink} />
            </span>
            <Jp text="の[情報|じょうほう]" kanaColor={O} />
          </div>
          <div style={{ fontSize: 46, fontWeight: 900, color: OD, lineHeight: 1.2 }}>Informasi dari sumber resmi</div>
          <Row gap={40} style={{ marginTop: 22 }}>
            <div style={{ ...popIn(resmi, 0.5), position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <RowIcon kind="radio" size={170} />
              <div style={{ position: "absolute", right: -18, top: -10 }}>
                <Mark ok size={74} />
              </div>
              <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink }}>Resmi</div>
            </div>
            <div style={{ ...popIn(resmi, 0.5), position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: Math.min(1, resmi * 2) * 0.85 }}>
              <RowIcon kind="rumor" size={170} />
              <div style={{ position: "absolute", right: -18, top: -10 }}>
                <Mark ok={false} size={74} />
              </div>
              <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.muted }}>Kabar burung</div>
            </div>
          </Row>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 13 · 覚えよう ----------
const RecapRow: React.FC<{ n: number; t: number; t2?: number; l1: React.ReactNode; l2?: React.ReactNode; id: React.ReactNode }> = ({ n, t, t2 = 1, l1, l2, id }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 22, ...rise(t, 0, -70) }}>
    <NumBadge n={n} size={76} />
    <div style={{ textAlign: "left" }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>{l1}</div>
      {l2 && <div style={{ ...rise(t2, 0, -40), fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>{l2}</div>}
      <div style={{ fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{id}</div>
    </div>
  </div>
);

const Recap: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const r1 = useSpringAt(b("rc1") - 3);
  const r1b = useSpringAt(b("rc1b") - 3);
  const r2 = useSpringAt(b("rc2") - 3);
  const r3 = useSpringAt(b("rc3") - 3);
  const r3b = useSpringAt(b("rc3b") - 3);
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
      <Box top={470}>
        <Card accent={O} style={{ padding: "30px 30px", display: "flex", flexDirection: "column", gap: 22 }}>
          <RecapRow
            n={1}
            t={r1}
            t2={r1b}
            l1={<Jp text="[非常災害対策計画|ひじょうさいがいたいさくけいかく]＋" kanaColor={O} />}
            l2={
              <>
                <Jp text="[避難訓練|ひなんくんれん]＝" kanaColor={O} />
                <span style={{ color: O }}>
                  <Jp text="[義務|ぎむ]" kanaColor={BRAND.ink} />
                </span>
              </>
            }
            id="Rencana & latihan berkala = wajib"
          />
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow
            n={2}
            t={r2}
            l1={
              <>
                <span style={{ color: OD }}>BCP</span>
                <Jp text="＝サービスを[続|つづ]ける" kanaColor={O} />
              </>
            }
            id="Layanan tetap berjalan"
          />
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow
            n={3}
            t={r3}
            t2={r3b}
            l1={<Jp text="[福祉避難所|ふくしひなんじょ]＝" kanaColor={O} />}
            l2={
              <>
                <span style={{ color: O }}>
                  <Jp text="[要配慮者|ようはいりょしゃ]" kanaColor={BRAND.ink} />
                </span>
                のため
              </>
            }
            id="Untuk yang butuh perhatian khusus"
          />
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 14–15 · Kuis (answer NOT revealed, both options the same colour) ----------
const Option: React.FC<{ t: number; letter: string; jp: React.ReactNode }> = ({ t, letter, jp }) => (
  <Card accent={O} style={{ ...rise(t, 0, 90), padding: "14px 24px 16px", display: "flex", alignItems: "center", gap: 22, textAlign: "left" }}>
    <NumBadge n={letter} size={78} bg={O} />
    <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5 }}>{jp}</div>
  </Card>
);

const Quiz: React.FC = () => {
  const b = useBeat();
  const tag = useSpringAt(0, 10);
  const scene = useSpringAt(b("qzSetelah") - 4);
  const padam = useSpringAt(b("qzPadam"), 12);
  const staf = useSpringAt(b("qzStaf"), 12);
  const tanaka = useSpringAt(b("qzTanaka") - 3);
  const ask = useSpringAt(b("qzAsk"));
  const a = useSpringAt(b("qzA"), 14);
  const bb = useSpringAt(b("qzB"), 14);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  const K = BRAND.orange;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 196, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 16, fontFamily: FONT }}>
        <div style={{ textAlign: "center", ...popIn(tag, 0.5) }}>
          <Tag bg={OD} size={54}>
            クイズ
          </Tag>
        </div>
        <Card style={{ ...rise(scene, 40), padding: "16px 24px 18px", display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <Blackout size={150} off={padam} />
              <div style={popIn(staf, 0.6)}>
                <StaffRow width={150} n={4} absent={2} />
              </div>
            </div>
            <div style={{ textAlign: "left", fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55 }}>
              <Jp text="[地震|じしん]で[停電|ていでん]、" kanaColor={K} />
              <br />
              <span style={{ ...rise(staf, 10), display: "inline-block" }}>
                <Jp text="[職員|しょくいん]が[半分|はんぶん]しか" kanaColor={K} />
                <br />
                <Jp text="[来|こ]られない。" kanaColor={K} />
              </span>
            </div>
          </div>
          <div style={{ ...rise(tanaka, 16), textAlign: "left", fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55 }}>
            <span style={{ color: OD }}>
              <Jp text="[田中|たなか]さん" kanaColor={BRAND.ink} />
            </span>
            <Jp text="が、[優先|ゆうせん]するサービスを" kanaColor={K} />
            <br />
            <Jp text="[決|き]める[計画|けいかく]は？" kanaColor={K} />
          </div>
          <div
            style={{
              ...rise(ask, 12),
              alignSelf: "center",
              background: "#FFF3EA",
              borderRadius: 20,
              padding: "8px 20px",
              fontSize: 27,
              fontWeight: 900,
              color: BRAND.ink,
              textAlign: "center",
              lineHeight: 1.25,
              whiteSpace: "nowrap",
            }}
          >
            Listrik padam, separuh staf tidak bisa datang.
            <br />
            Rencana untuk memutuskan layanan yang didahulukan?
          </div>
        </Card>
        <Option
          t={a}
          letter="A"
          jp={
            <>
              <Jp text="[業務継続計画|ぎょうむけいぞくけいかく]" kanaColor={K} />
              <span style={{ fontSize: 44 }}>（BCP）</span>
            </>
          }
        />
        <Option t={bb} letter="B" jp={<Jp text="[個別避難計画|こべつひなんけいかく]" kanaColor={K} />} />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center" }}>
          <Tag bg={BRAND.ink} size={48}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 16 · CTA (same as video 33/34) ----------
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
        <span style={{ color: O }}>A</span> か <span style={{ color: OD }}>B</span>？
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
  plan: Plan,
  drill: Drill,
  bcp: Bcp,
  bcpUse: BcpUse,
  mandate: Mandate,
  vulnerable: Vulnerable,
  shelter: Shelter,
  personal: Personal,
  life: Life,
  recap: Recap,
  quiz: Quiz,
  cta: Cta,
  outro: Outro,
};

// ---------- overlays ----------
const Music: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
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
export const Video35: React.FC<Video35Props> = ({ captions, pages }) => {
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
