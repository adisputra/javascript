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
import { Battery, ExIcon, Friction, FunnyPhone, HeartIcon, NightShift, ReactionIcon, RefusedMeal, SupportIcon, TargetIcon, WorkPile } from "./Icons34";
import {
  MUSIC_SRC,
  TRANSITION,
  T_FRAMES,
  VO_OFFSET,
  VO_SRC,
  buildTimeline,
  sequenceLayout,
  type SceneId,
  type Timeline,
  type Video34Props,
} from "./timeline";

const SERIES = "[介護|かいご]の[基本|きほん]⑦";
const STARS = 2;
/** Romaji in the narration, tinted in the subtitle. */
const JP_TERMS = [
  "sutoresu koopingu",
  "sutoressaa",
  "sutoresu hannou",
  "mondai shouten gata",
  "joudou shouten gata",
  "baanauto",
  "moetsuki shoukougun",
  "soudan",
  "suupaabijon",
  "sutoresu chekku",
  "Kimura-san",
];

const C1 = BRAND.orange; // ① 問題焦点型
const C2 = BRAND.orangeDeep; // ② 情動焦点型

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

/** Short scale bump (1 → 1+amp → 1) starting at local frame `at`. */
const useBump = (at: number, amp = 0.06, len = 14) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + len) return 1;
  return 1 + amp * Math.sin(((frame - at) / len) * Math.PI);
};

// ---------- custom transition: soft rise + fade (same as video 33) ----------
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

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { coping: "slide", support: "slide", quiz: "slide" };

/** The two coping types side by side (cover + title). */
const CopingDuo: React.FC<{ size?: number; t1?: number; t2?: number }> = ({ size = 190, t1 = 1, t2 = 1 }) => (
  <Row gap={30}>
    <div style={{ ...popIn(t1, 0.5), position: "relative" }}>
      <TargetIcon size={size} />
      <div style={{ position: "absolute", left: -10, top: -6 }}>
        <NumBadge n="1" size={size * 0.36} bg={C1} />
      </div>
    </div>
    <span style={{ ...popIn(Math.min(t1, t2), 0.5), fontSize: size * 0.4, fontWeight: 900, color: BRAND.muted }}>＋</span>
    <div style={{ ...popIn(t2, 0.5), position: "relative" }}>
      <HeartIcon size={size} />
      <div style={{ position: "absolute", left: -10, top: -6 }}>
        <NumBadge n="2" size={size * 0.36} bg={C2} />
      </div>
    </div>
  </Row>
);

// ---------- 0 · Cover (frame 0 = sampul) ----------
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={210}>
      <Row gap={18}>
        <Tag bg={BRAND.orange} size={50}>
          #34
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Materi ujian
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 124, fontWeight: 900, lineHeight: 1.12, letterSpacing: "-0.02em" }}>
      <span style={{ color: BRAND.ink }}>ストレス・</span>
      <br />
      <span style={{ color: BRAND.orange, fontSize: 150 }}>コーピング</span>
    </Box>
    <Box top={636} style={{ fontSize: 64, fontWeight: 900, color: BRAND.orangeDeep, lineHeight: 1.2 }}>
      Cara menghadapi stres
    </Box>
    <Box top={752} style={{ fontSize: 58, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45 }}>
      <Jp text="ストレスへの[対処|たいしょ]は" kanaColor={BRAND.orange} />
      <span style={{ color: BRAND.orange }}>
        <Jp text="1[種類|しゅるい]だけ？" kanaColor={BRAND.ink} />
      </span>
    </Box>
    <Box top={930}>
      <CopingDuo size={250} />
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const shift = useSpringAt(T_FRAMES - 6, 12);
  const watch = useSpringAt(b("hookWatch"), 12);
  const lega = useSpringAt(b("hookLega"), 12);
  const q = useSpringAt(b("hookQ"));
  const two = useSpringAt(b("hookTwo"), 11);
  const laugh = watch > 0.5 ? 6 * Math.sin(frame / 3) : 0;
  const phoneTop = interpolate(q, [0, 1], [330, 300]);
  const phoneScale = interpolate(q, [0, 1], [1, 0.9]);
  return (
    <AbsoluteFill>
      <Box top={206} style={popIn(shift, 0.6)}>
        <Tag bg={BRAND.ink} size={46}>
          Habis shift <span style={{ color: "#FFC078" }}>berat…</span>
        </Tag>
      </Box>
      <Box top={phoneTop} style={{ scale: String(phoneScale), transformOrigin: "50% 0%" }}>
        <div style={{ position: "relative", display: "inline-block", ...popIn(watch, 0.6) }}>
          <FunnyPhone size={250} laugh={laugh} glow={lega} />
          <div style={{ position: "absolute", left: -150, top: 120, ...popIn(lega, 0.3) }}>
            <HeartIcon size={110} beat={1 + 0.06 * Math.sin(frame / 5)} />
          </div>
          <div style={{ position: "absolute", right: -190, top: 150, ...popIn(lega, 0.3) }}>
            <Tag bg="#FFF0E6" color={BRAND.orangeDeep} size={44}>
              Lega~
            </Tag>
          </div>
        </div>
      </Box>
      <Box top={740} style={{ ...rise(q, 50), fontSize: 92, fontWeight: 900, lineHeight: 1.4, color: BRAND.ink }}>
        <Jp text="ストレスへの[対処|たいしょ]は" kanaColor={BRAND.orange} />
        <br />
        <span style={{ color: BRAND.orange }}>
          <Jp text="1[種類|しゅるい]だけ" kanaColor={BRAND.ink} />
        </span>
        <span style={{ display: "inline-block", color: BRAND.orangeDeep, scale: String(1 + 0.06 * Math.sin(frame / 5)) }}>？</span>
      </Box>
      <Box top={1050} style={{ ...rise(q, 30), fontSize: 46, fontWeight: 900, color: BRAND.orangeDeep }}>
        Cara menghadapi stres cuma satu?
      </Box>
      <Box top={500} style={{ opacity: Math.min(1, two * 2), scale: String(1.9 - 0.9 * two), rotate: "-8deg" }}>
        <span
          style={{
            display: "inline-block",
            background: "rgba(255,255,255,0.94)",
            border: `12px solid ${BRAND.orangeDeep}`,
            borderRadius: 30,
            color: BRAND.orangeDeep,
            fontSize: 110,
            fontWeight: 900,
            lineHeight: 1.1,
            padding: "6px 40px 14px",
            boxShadow: "0 16px 40px rgba(194,65,12,0.25)",
          }}
        >
          Ada 2 jenis!
        </span>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Title ----------
const Title: React.FC = () => {
  const b = useBeat();
  const tag = useSpringAt(T_FRAMES - 4, 12);
  const c = useSpringAt(b("titleT") - 4);
  const id = useSpringAt(b("titleCara"));
  const d1 = useSpringAt(b("titleCara") + 6, 12);
  const d2 = useSpringAt(b("titleCara") + 14, 12);
  return (
    <AbsoluteFill>
      <Box top={222} style={popIn(tag)}>
        <Tag bg={BRAND.orange} size={50}>
          Hari ini
        </Tag>
      </Box>
      <Box top={350}>
        <Card accent={BRAND.orange} style={{ ...rise(c, 0, 120), padding: "34px 20px 36px", textAlign: "center" }}>
          <div style={{ fontSize: 100, fontWeight: 900, color: BRAND.ink, lineHeight: 1.12 }}>ストレス・</div>
          <div style={{ fontSize: 128, fontWeight: 900, color: BRAND.orange, lineHeight: 1.15 }}>コーピング</div>
          <div style={{ ...rise(id, 20), fontSize: 60, fontWeight: 900, color: BRAND.orangeDeep, lineHeight: 1.3, marginTop: 8 }}>
            Cara menghadapi stres
          </div>
        </Card>
      </Box>
      <Box top={860}>
        <CopingDuo size={220} t1={d1} t2={d2} />
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3 · ストレッサー ----------
const ItemRow: React.FC<{ t: number; icon: React.ReactNode; children: React.ReactNode; accent?: string }> = ({ t, icon, children, accent }) => (
  <Card accent={accent} style={{ ...rise(t, 0, 110), display: "flex", alignItems: "center", gap: 34, padding: "18px 34px" }}>
    {icon}
    <div style={{ fontSize: 60, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2, textAlign: "left" }}>{children}</div>
  </Card>
);

const Stressor: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const term = useSpringAt(b("stTerm") - 4, 12);
  const r = [useSpringAt(b("st1") - 3), useSpringAt(b("st2") - 3), useSpringAt(b("st3") - 3)];
  return (
    <AbsoluteFill>
      <Box top={212} style={{ ...popIn(Math.max(head * 0.35, term), 0.7), fontSize: 130, fontWeight: 900, color: BRAND.orange, lineHeight: 1.2 }}>
        ストレッサー
      </Box>
      <Box top={386} style={{ ...rise(head, 30), fontSize: 62, fontWeight: 900, color: BRAND.ink }}>
        = Penyebab <span style={{ color: BRAND.orangeDeep }}>stres</span>
      </Box>
      <div style={{ position: "absolute", top: 520, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 34 }}>
        <ItemRow t={r[0]} icon={<WorkPile size={190} />}>
          Beban kerja
          <br />
          <span style={{ color: BRAND.orange }}>berat</span>
        </ItemRow>
        <ItemRow t={r[1]} icon={<NightShift size={190} />}>
          Shift
          <br />
          <span style={{ color: BRAND.orange }}>malam</span>
        </ItemRow>
        <ItemRow t={r[2]} icon={<Friction size={190} />}>
          Hubungan dengan
          <br />
          <span style={{ color: BRAND.orange }}>rekan kerja</span>
        </ItemRow>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4 · ストレス反応 ----------
const ReactionCard: React.FC<{ t: number; kind: "sleep" | "head" | "anger" | "low"; label: string }> = ({ t, kind, label }) => (
  <Card style={{ ...popIn(t, 0.6), flex: 1, padding: "26px 10px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
    <ReactionIcon kind={kind} size={170} />
    <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2, textAlign: "center" }}>{label}</div>
  </Card>
);

const Reaction: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const flow = useSpringAt(T_FRAMES + 2, 12);
  const tubuh = useSpringAt(b("reTubuh"));
  const term = useSpringAt(b("reTerm") - 4, 12);
  const r = [useSpringAt(b("re1") - 3, 14), useSpringAt(b("re2") - 3, 14), useSpringAt(b("re3") - 3, 14), useSpringAt(b("re4") - 3, 14)];
  return (
    <AbsoluteFill>
      <Box top={206} style={rise(flow, 20)}>
        <Tag bg="#FFF0E6" color={BRAND.orangeDeep} size={42}>
          ストレッサー →
        </Tag>
      </Box>
      <Box top={290} style={{ ...popIn(Math.max(head * 0.35, term), 0.7), fontSize: 120, fontWeight: 900, color: BRAND.orange, lineHeight: 1.3 }}>
        ストレス<Jp text="[反応|はんのう]" kanaColor={BRAND.ink} />
      </Box>
      <Box top={478} style={{ ...rise(tubuh, 30), fontSize: 58, fontWeight: 900, color: BRAND.ink }}>
        = Reaksi <span style={{ color: BRAND.orangeDeep }}>tubuh &amp; hati</span>
      </Box>
      <div style={{ position: "absolute", top: 600, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 28, fontFamily: FONT }}>
        <Row gap={28} style={{ alignItems: "stretch" }}>
          <ReactionCard t={r[0]} kind="sleep" label="Sulit tidur" />
          <ReactionCard t={r[1]} kind="head" label="Sakit kepala" />
        </Row>
        <Row gap={28} style={{ alignItems: "stretch" }}>
          <ReactionCard t={r[2]} kind="anger" label="Mudah marah" />
          <ReactionCard t={r[3]} kind="low" label="Tidak semangat" />
        </Row>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5–7 · Two coping types, side by side ----------
const COL_W = (SAFE_WIDTH - 24) / 2;

const ExRow: React.FC<{ t: number; icon: React.ReactNode; children: React.ReactNode; hi?: number; color: string }> = ({ t, icon, children, hi = 0, color }) => (
  <div
    style={{
      ...rise(t, 0, 50),
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "8px 10px",
      borderRadius: 22,
      background: hi > 0 ? `rgba(232,89,12,${0.12 * hi})` : "transparent",
      outline: hi > 0 ? `5px solid ${color}` : "none",
      outlineOffset: -2,
    }}
  >
    {icon}
    <div style={{ fontSize: 34, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2, textAlign: "left" }}>{children}</div>
  </div>
);

const CopingColumn: React.FC<{
  t: number;
  dim: number;
  color: string;
  n: string;
  icon: React.ReactNode;
  jp: string;
  def: React.ReactNode;
  defT: number;
  children: React.ReactNode;
}> = ({ t, dim, color, n, icon, jp, def, defT, children }) => (
  <div
    style={{
      width: COL_W,
      borderRadius: 40,
      border: `6px solid ${dim > 0.5 ? color : "#F3DFD0"}`,
      background: BRAND.card,
      overflow: "hidden",
      boxShadow: "0 14px 0 rgba(120,60,20,0.08), 0 24px 50px rgba(120,60,20,0.10)",
      opacity: 0.35 + 0.65 * dim,
      ...rise(t, 60),
    }}
  >
    <div style={{ background: dim > 0.5 ? color : "#E9DED6", padding: "18px 12px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <Row gap={14}>
        <NumBadge n={n} size={66} bg="#FFFFFF" color={color} />
        {icon}
      </Row>
      <div style={{ fontSize: 66, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor="#FFFFFF" />
      </div>
    </div>
    <div style={{ ...rise(defT, 16), padding: "14px 14px 4px", fontSize: 40, fontWeight: 900, color, lineHeight: 1.18, textAlign: "center" }}>{def}</div>
    <div style={{ padding: "8px 14px 18px", display: "flex", flexDirection: "column", gap: 8 }}>{children}</div>
  </div>
);

const Coping: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const two = useSpringAt(b("cpTwo"), 11);
  const col1 = useSpringAt(b("cpOne") - 4);
  const col2 = useSpringAt(b("cpTwoCol") - 4);
  const skel = useSpringAt(b("cpTwo") + 4);
  const d1 = useSpringAt(b("cp1Def"));
  const d2 = useSpringAt(b("cp2Def"));
  const e = {
    a1: useSpringAt(b("cp1Ex1") - 3),
    a2: useSpringAt(b("cp1Ex2") - 3),
    b1: useSpringAt(b("cp2Ex1") - 3),
    b2: useSpringAt(b("cp2Ex2") - 3),
    b3: useSpringAt(b("cp2Ex3") - 3),
    b4: useSpringAt(b("cpVideo") - 3),
  };
  const hiOn = useSpringAt(b("cpVideo"));
  const hiOff = useSpringAt(b("cpBoth"));
  const hi = Math.max(0, hiOn - hiOff) * (0.75 + 0.25 * Math.sin(frame / 4));
  const phoneBump = useBump(b("cpVideoTerm"), 0.25, 16);
  const both = useSpringAt(b("cpBoth"), 12);
  const hit = useSpringAt(b("cp1Def"), 14);
  const icoSize = 96;
  return (
    <AbsoluteFill>
      <Box top={206} style={{ ...rise(head, 30), fontSize: 84, fontWeight: 900, color: BRAND.ink, lineHeight: 1.35 }}>
        <span style={{ color: BRAND.orange }}>コーピング</span>
        <span style={{ ...popIn(two, 0.4), display: "inline-block" }}>
          ＝2<Jp text="[種類|しゅるい]" kanaColor={BRAND.orange} />
        </span>
      </Box>
      <Box top={340} style={{ ...rise(head, 20), fontSize: 44, fontWeight: 900, color: BRAND.orangeDeep }}>
        Usaha mengatasi stres<span style={{ opacity: Math.min(1, two * 2) }}> · 2 jenis</span>
      </Box>
      <div style={{ position: "absolute", top: 420, left: SAFE.left, width: SAFE_WIDTH, display: "flex", gap: 24, alignItems: "stretch", fontFamily: FONT }}>
        <CopingColumn
          t={skel}
          dim={col1}
          color={C1}
          n="1"
          icon={<TargetIcon size={icoSize} hit={hit} light />}
          jp="[問題焦点型|もんだいしょうてんがた]"
          defT={d1}
          def={
            <>
              Selesaikan
              <br />
              penyebabnya
            </>
          }
        >
          <ExRow t={e.a1} color={C1} icon={<ExIcon kind="book" size={84} />}>
            Belajar teknik dari senior
          </ExRow>
          <ExRow t={e.a2} color={C1} icon={<ExIcon kind="order" size={84} />}>
            Susun ulang urutan kerja
          </ExRow>
        </CopingColumn>
        <CopingColumn
          t={skel}
          dim={col2}
          color={C2}
          n="2"
          icon={<HeartIcon size={icoSize} beat={1 + 0.05 * Math.sin(frame / 6) * col2} light />}
          jp="[情動焦点型|じょうどうしょうてんがた]"
          defT={d2}
          def={
            <>
              Kelola
              <br />
              perasaan
            </>
          }
        >
          <ExRow t={e.b1} color={C2} icon={<ExIcon kind="talk" size={84} />}>
            Bercerita ke teman
          </ExRow>
          <ExRow t={e.b2} color={C2} icon={<ExIcon kind="sport" size={84} />}>
            Berolahraga
          </ExRow>
          <ExRow t={e.b3} color={C2} icon={<ExIcon kind="mirror" size={84} />}>
            Lihat dari sisi lain
          </ExRow>
          <ExRow
            t={e.b4}
            color={C2}
            hi={hi}
            icon={
              <div style={{ width: 84, display: "flex", justifyContent: "center", scale: String(phoneBump) }}>
                <FunnyPhone size={52} laugh={4 * Math.sin(frame / 3)} />
              </div>
            }
          >
            Nonton video lucu
          </ExRow>
        </CopingColumn>
      </div>
      <Box top={1258} style={popIn(both, 0.5)}>
        <Tag bg={BRAND.ink} size={44}>
          Keduanya penting · <span style={{ color: "#FFC078" }}>sesuai keadaan</span>
        </Tag>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 8–9 · バーンアウト ----------
const BO_ROWS = [
  { beat: "bo1", jp: "[情緒的消耗感|じょうちょてきしょうもうかん]", id: "Lelah emosi" },
  { beat: "bo2", jp: "[脱人格化|だつじんかくか]", id: "Sikap dingin ke pengguna" },
  { beat: "bo3", jp: "[個人的達成感|こじんてきたっせいかん]の[低下|ていか]", id: "Merasa tidak berhasil" },
];

const Burnout: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const bat = useSpringAt(T_FRAMES - 6, 14);
  const baan = useSpringAt(b("boBaan") - 3, 12);
  const moe = useSpringAt(b("boMoe") - 3);
  const rows = BO_ROWS.map((r) => b(r.beat));
  const r = [useSpringAt(rows[0] - 3), useSpringAt(rows[1] - 3), useSpringAt(rows[2] - 3)];
  // battery drains while stress piles up, then drops with each symptom
  const level = interpolate(frame, [0, b("boBaan"), rows[0], rows[0] + 15, rows[1], rows[1] + 15, rows[2], rows[2] + 15], [0.9, 0.55, 0.55, 0.38, 0.38, 0.2, 0.2, 0.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <Box top={204} style={{ ...popIn(Math.max(0.0001, baan), 0.6), fontSize: 120, fontWeight: 900, color: BRAND.orange, lineHeight: 1.2 }}>
        バーンアウト
      </Box>
      <Box top={360} style={{ ...rise(moe, 24), fontSize: 72, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45 }}>
        ／<Jp text="[燃|も]え[尽|つ]き[症候群|しょうこうぐん]" kanaColor={BRAND.orange} />
      </Box>
      <Box top={490} style={{ ...rise(moe, 16), fontSize: 46, fontWeight: 900, color: BRAND.orangeDeep }}>
        Sindrom kelelahan total
      </Box>
      <Box top={570} style={popIn(bat, 0.7)}>
        <Battery width={380} level={level} smoke={interpolate(level, [0.04, 0.2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} frame={frame} />
      </Box>
      <Box top={780}>
        <Card accent={BRAND.orange} style={{ ...rise(r[0], 40), padding: "22px 30px", display: "flex", flexDirection: "column", gap: 14, textAlign: "left" }}>
          {BO_ROWS.map((row, i) => (
            <React.Fragment key={row.beat}>
              {i > 0 && <div style={{ borderTop: "5px dashed #F3DFD0" }} />}
              <div style={{ ...rise(r[i], 0, -70), display: "flex", alignItems: "center", gap: 22 }}>
                <NumBadge n={i + 1} size={72} bg={i === 2 ? BRAND.orangeDeep : BRAND.orange} />
                <div>
                  <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
                    <Jp text={row.jp} kanaColor={BRAND.orange} />
                  </div>
                  <div style={{ fontSize: 38, fontWeight: 900, color: BRAND.orangeDeep, lineHeight: 1.15 }}>{row.id}</div>
                </div>
              </div>
            </React.Fragment>
          ))}
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 10 · 職場の支え ----------
const SupportRow: React.FC<{ t: number; kind: "consult" | "supervise" | "check"; jp: React.ReactNode; id: React.ReactNode }> = ({ t, kind, jp, id }) => (
  <Card accent={t > 0.5 ? BRAND.orange : undefined} style={{ ...rise(t, 0, 110), display: "flex", alignItems: "center", gap: 28, padding: "16px 28px" }}>
    <SupportIcon kind={kind} size={160} />
    <div style={{ textAlign: "left" }}>
      <div style={{ fontSize: 70, fontWeight: 900, color: BRAND.orange, lineHeight: 1.4, whiteSpace: "nowrap" }}>{jp}</div>
      <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>{id}</div>
    </div>
  </Card>
);

const Support: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 4);
  const s1 = useSpringAt(b("su1") - 3);
  const s2 = useSpringAt(b("su2") - 3);
  const who = useSpringAt(b("su2Who"));
  const s3 = useSpringAt(b("su3") - 3);
  const year = useSpringAt(b("su3Year"), 12);
  return (
    <AbsoluteFill>
      <Box top={206} style={{ ...rise(head, 40), fontSize: 104, fontWeight: 900, color: BRAND.ink, lineHeight: 1.4 }}>
        <Jp text="[職場|しょくば]の" kanaColor={BRAND.orange} />
        <span style={{ color: BRAND.orange }}>
          <Jp text="[支|ささ]え" kanaColor={BRAND.ink} />
        </span>
      </Box>
      <Box top={378} style={{ ...rise(head, 30), fontSize: 52, fontWeight: 900, color: BRAND.orangeDeep }}>
        Dukungan tempat kerja
      </Box>
      <div style={{ position: "absolute", top: 480, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 30 }}>
        <SupportRow t={s1} kind="consult" jp={<Jp text="[相談|そうだん]" kanaColor={BRAND.ink} />} id="Konsultasi" />
        <SupportRow
          t={s2}
          kind="supervise"
          jp="スーパービジョン"
          id={
            <>
              Bimbingan &amp; dukungan
              <br />
              <span style={{ ...rise(who, 10), display: "inline-block", color: BRAND.orangeDeep }}>dari atasan / senior</span>
            </>
          }
        />
        <SupportRow
          t={s3}
          kind="check"
          jp="ストレスチェック"
          id={
            <>
              Pemeriksaan stres
              <br />
              <span style={{ ...popIn(year, 0.5), display: "inline-block", marginTop: 8 }}>
                <Tag bg={BRAND.orangeDeep} size={36}>
                  sekali setahun
                </Tag>
              </span>
            </>
          }
        />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 11 · 覚えよう ----------
const RecapRow: React.FC<{ n: number; t: number; t2: number; l1: React.ReactNode; l2: React.ReactNode; id: React.ReactNode }> = ({ n, t, t2, l1, l2, id }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 22, ...rise(t, 0, -70) }}>
    <NumBadge n={n} size={76} />
    <div style={{ textAlign: "left" }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>{l1}</div>
      <div style={{ ...rise(t2, 0, -40), fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>{l2}</div>
      <div style={{ fontSize: 34, fontWeight: 900, color: BRAND.orangeDeep, lineHeight: 1.2 }}>{id}</div>
    </div>
  </div>
);

const Recap: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const r1 = useSpringAt(b("rc1") - 3);
  const r1b = useSpringAt(b("rc1b") - 3);
  const r2 = useSpringAt(b("rc2") - 3);
  const r2b = useSpringAt(b("rc2b") - 3);
  const r3 = useSpringAt(b("rc3") - 3);
  const r3b = useSpringAt(b("rc3b") - 3);
  const O = BRAND.orange;
  return (
    <AbsoluteFill>
      <Box top={210} style={popIn(head, 0.7)}>
        <Row gap={28} style={{ alignItems: "flex-end" }}>
          <span style={{ fontSize: 124, fontWeight: 900, color: BRAND.orange, lineHeight: 1.25 }}>
            <Jp text="[覚|おぼ]えよう" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={BRAND.orangeDeep} size={52} style={{ marginBottom: 26 }}>
            INGAT!
          </Tag>
        </Row>
      </Box>
      <Box top={470}>
        <Card accent={BRAND.orange} style={{ padding: "30px 30px", display: "flex", flexDirection: "column", gap: 22 }}>
          <RecapRow
            n={1}
            t={r1}
            t2={r1b}
            l1={<Jp text="[原因|げんいん]＝ストレッサー" kanaColor={O} />}
            l2={<Jp text="[反応|はんのう]＝ストレス[反応|はんのう]" kanaColor={O} />}
            id="Penyebab · Reaksi"
          />
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow
            n={2}
            t={r2}
            t2={r2b}
            l1={
              <>
                <span style={{ color: C1 }}>
                  <Jp text="[問題焦点型|もんだいしょうてんがた]" kanaColor={BRAND.ink} />
                </span>
                <Jp text="＝[原因|げんいん]を[解決|かいけつ]" kanaColor={O} />
              </>
            }
            l2={
              <>
                <span style={{ color: C2 }}>
                  <Jp text="[情動焦点型|じょうどうしょうてんがた]" kanaColor={BRAND.ink} />
                </span>
                <Jp text="＝[気持|きも]ちを[整|ととの]える" kanaColor={O} />
              </>
            }
            id={
              <>
                Selesaikan penyebab
                <br />
                Kelola perasaan
              </>
            }
          />
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow
            n={3}
            t={r3}
            t2={r3b}
            l1="ストレスをためすぎる"
            l2={
              <>
                → <span style={{ color: BRAND.orange }}>バーンアウト</span>
              </>
            }
            id="Stres menumpuk → burnout"
          />
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 12–13 · Kuis (answer NOT revealed) ----------
const Option: React.FC<{ t: number; letter: string; color: string; jp: string; id: string }> = ({ t, letter, color, jp, id }) => (
  <Card accent={color} style={{ ...rise(t, 0, 90), padding: "16px 24px 18px", display: "flex", alignItems: "center", gap: 22, textAlign: "left" }}>
    <NumBadge n={letter} size={78} bg={color} />
    <div>
      <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5 }}>
        <Jp text={jp} kanaColor={color} />
      </div>
      <div style={{ fontSize: 31, fontWeight: 900, color: BRAND.muted, lineHeight: 1.2, whiteSpace: "nowrap" }}>{id}</div>
    </div>
  </Card>
);

const Quiz: React.FC = () => {
  const b = useBeat();
  const tag = useSpringAt(0, 10);
  const kim = useSpringAt(b("qzKimura") - 4);
  const refuse = useSpringAt(b("qzRefuse"), 11);
  const ask = useSpringAt(b("qzAsk"));
  const a = useSpringAt(b("qzA"), 14);
  const bb = useSpringAt(b("qzB"), 14);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 200, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 18, fontFamily: FONT }}>
        <div style={{ textAlign: "center", ...popIn(tag, 0.5) }}>
          <Tag bg={BRAND.orangeDeep} size={56}>
            クイズ
          </Tag>
        </div>
        <Card style={{ ...rise(kim, 40), padding: "18px 24px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <RefusedMeal size={190} no={refuse} />
            <div style={{ textAlign: "left", fontSize: 48, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5 }}>
              <Jp text="[利用者|りようしゃ]に[食事|しょくじ]を" kanaColor={BRAND.orange} />
              <br />
              <Jp text="[断|ことわ]られて[悩|なや]む" kanaColor={BRAND.orange} />
              <br />
              <span style={{ color: BRAND.orangeDeep, fontSize: 60 }}>
                <Jp text="[木村|きむら]さん" kanaColor={BRAND.ink} />
              </span>
            </div>
          </div>
          <div
            style={{
              ...rise(refuse, 16),
              alignSelf: "center",
              background: "#FFF3EA",
              borderRadius: 20,
              padding: "8px 22px",
              fontSize: 36,
              fontWeight: 900,
              color: BRAND.ink,
              textAlign: "center",
            }}
          >
            Stres karena lansia <span style={{ color: BRAND.orangeDeep }}>selalu menolak makan</span>
          </div>
        </Card>
        <div style={{ ...rise(ask, 20), textAlign: "center", fontSize: 52, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5 }}>
          Mana yang{" "}
          <span style={{ color: BRAND.ink, textDecoration: "underline", textDecorationColor: BRAND.orange, textDecorationThickness: 6, textUnderlineOffset: 10 }}>
            <Jp text="[問題焦点型|もんだいしょうてんがた]" kanaColor={BRAND.ink} />
          </span>
          ？
        </div>
        <Option t={a} letter="A" color={BRAND.orange} jp="[友達|ともだち]に[話|はな]して、すっきりする" id="Bercerita ke teman, merasa lega" />
        <Option
          t={bb}
          letter="B"
          color={BRAND.orange}
          jp={"[断|ことわ]られた[時間|じかん]を[記録|きろく]して、\n[介助|かいじょ]の[方法|ほうほう]を[変|か]える"}
          id="Catat waktu menolak, ganti cara membantu"
        />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center" }}>
          <Tag bg={BRAND.ink} size={48}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 14 · CTA (same as video 33) ----------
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
        <span style={{ color: BRAND.orange }}>A</span> か <span style={{ color: BRAND.orangeDeep }}>B</span>？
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
      accent={lit > 0.5 ? BRAND.orange : undefined}
      style={{ ...rise(t, 0, 110), display: "flex", alignItems: "center", gap: 34, padding: "22px 34px", scale: String(1 + 0.02 * lit) }}
    >
      <div style={{ width: 176, height: 176, borderRadius: 88, background: "#FFF0E6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <CtaIcon kind={row.kind} size={130} />
      </div>
      <div>
        <div style={{ fontSize: 80, fontWeight: 900, color: BRAND.orange, lineHeight: 1.3 }}>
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
        <div style={{ height: 12, width: 520 * line, borderRadius: 6, background: `linear-gradient(90deg, ${BRAND.orange}, ${BRAND.orangeDeep})` }} />
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<SceneId, React.FC> = {
  cover: Cover,
  hook: Hook,
  title: Title,
  stressor: Stressor,
  reaction: Reaction,
  coping: Coping,
  burnout: Burnout,
  support: Support,
  recap: Recap,
  quiz: Quiz,
  cta: Cta,
  outro: Outro,
};

// ---------- overlays ----------
const Music: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <Audio
      name="Musik latar"
      src={staticFile(MUSIC_SRC)}
      volume={interpolate(frame, [0, 0.5 * fps, durationInFrames - 3.5 * fps, durationInFrames - 1], [0, 0.23, 0.23, 0], {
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
export const Video34: React.FC<Video34Props> = ({ captions, pages }) => {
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
