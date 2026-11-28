import React, { createContext, useContext, useMemo } from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { SeriesHeader } from "../components/materi/Header";
import { WordSubtitle } from "../components/materi/WordSubtitle";
import { Card, MateriBg, Mark, NumBadge, SAFE, SAFE_WIDTH, Tag } from "../components/materi/ui";
import { CtaIcon } from "../components/materi/Icons";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { BrokenBone, Iceberg, LAYER, Medicine, Pyramid, ReportDoc, Shield, WarningSign, Wheelchair } from "./Icons33";
import {
  MUSIC_SRC,
  SCENE_IDS,
  TRANSITION,
  T_FRAMES,
  VO_OFFSET,
  VO_SRC,
  buildTimeline,
  sequenceLayout,
  type SceneId,
  type Timeline,
  type Video33Props,
} from "./timeline";

const SERIES = "[介護|かいご]の[基本|きほん]⑥";
const STARS = 2;
/** Romaji in the narration, tinted in the subtitle. */
const JP_TERMS = ["hiyari hatto", "Hainrihhi no housoku", "houkoku", "jiko houkokusho", "risuku manejimento", "Sato-san"];

// ---------- scene timing context ----------
// Each scene reads its beats (global frames from vo.json) as local frames of its own Sequence.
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
  <div style={{ position: "absolute", top, left: SAFE.left, width: SAFE_WIDTH, textAlign: "center", fontFamily: FONT, ...style }}>
    {children}
  </div>
);

const Row: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 20, style }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap, ...style }}>{children}</div>
);

// ---------- custom transition: soft rise + fade ----------
const RiseFade: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => (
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

/** Which presentation leads INTO each scene. */
const ENTER_WITH: Partial<Record<SceneId, "slide">> = { pyramid: "slide", report: "slide", quiz: "slide" };

// ---------- 0 · Cover (frame 0 = sampul, no entrance) ----------
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={210}>
      <Row gap={18}>
        <Tag bg={BRAND.orange} size={50}>
          #33
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Materi ujian
        </Tag>
      </Row>
    </Box>
    <Box top={318} style={{ fontSize: 140, fontWeight: 900, color: BRAND.orange, lineHeight: 1.15, letterSpacing: "-0.02em" }}>
      ヒヤリハット
    </Box>
    <Box top={500} style={{ fontSize: 92, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
      ハインリッヒの<Jp text="[法則|ほうそく]" kanaColor={BRAND.orangeDeep} />
    </Box>
    <Box top={672} style={{ fontSize: 60, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
      Hampir celaka &amp; hukum
      <br />
      <span style={{ color: BRAND.orangeDeep }}>1 : 29 : 300</span>
    </Box>
    <Box top={862}>
      <Pyramid width={460} fill={[1, 1, 1]} />
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const enter = useSpringAt(T_FRAMES - 6, 12);
  const q = useSpringAt(b("hookQ"));
  const no = useSpringAt(b("hookNo"), 11);
  const boneTop = interpolate(q, [0, 1], [430, 760]);
  return (
    <AbsoluteFill>
      <Box top={220} style={{ ...rise(q, 50), fontSize: 120, fontWeight: 900, lineHeight: 1.22, color: BRAND.orange }}>
        <Jp text="[事故|じこ]は" kanaColor={BRAND.ink} />
        <br />
        <Jp text="[突然|とつぜん][起|お]きる" kanaColor={BRAND.ink} />
        <span style={{ display: "inline-block", color: BRAND.orangeDeep, scale: String(1 + 0.06 * Math.sin(frame / 5)) }}>？</span>
      </Box>
      <Box top={642} style={{ ...rise(q, 30), fontSize: 58, fontWeight: 900, color: BRAND.orangeDeep }}>
        Kecelakaan datang tiba-tiba?
      </Box>
      <Box top={boneTop} style={popIn(enter, 0.5)}>
        <BrokenBone width={500} crack={enter} burst={enter} />
        <div style={{ marginTop: 14 }}>
          <Tag bg={BRAND.ink} size={46}>
            Jatuh <span style={{ color: "#FFC078" }}>→</span> patah tulang
          </Tag>
        </div>
      </Box>
      <Box top={830} style={{ opacity: Math.min(1, no * 2), scale: String(1.9 - 0.9 * no), rotate: "-8deg" }}>
        <span
          style={{
            display: "inline-block",
            background: "rgba(255,255,255,0.92)",
            border: `12px solid ${BRAND.orangeDeep}`,
            borderRadius: 30,
            color: BRAND.orangeDeep,
            fontSize: 130,
            fontWeight: 900,
            lineHeight: 1.1,
            padding: "6px 44px 14px",
            boxShadow: "0 16px 40px rgba(194,65,12,0.25)",
          }}
        >
          TIDAK!
        </span>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Title ----------
const TitleCard: React.FC<{ t: number; jp: React.ReactNode; id: string; size: number; accent: string }> = ({ t, jp, id, size, accent }) => (
  <Card accent={accent} style={{ ...rise(t, 0, 120), padding: "28px 20px 30px", textAlign: "center" }}>
    <div style={{ fontSize: size, fontWeight: 900, color: accent, lineHeight: 1.3 }}>{jp}</div>
    <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>{id}</div>
  </Card>
);

const Title: React.FC = () => {
  const b = useBeat();
  const tag = useSpringAt(T_FRAMES - 4, 12);
  const c1 = useSpringAt(b("titleH") - 4);
  const c2 = useSpringAt(b("titleL") - 4);
  return (
    <AbsoluteFill>
      <Box top={222} style={popIn(tag)}>
        <Tag bg={BRAND.orange} size={50}>
          Hari ini
        </Tag>
      </Box>
      <Box top={350}>
        <TitleCard t={c1} jp="ヒヤリハット" id="Hampir celaka" size={120} accent={BRAND.orange} />
      </Box>
      <Box top={700}>
        <TitleCard
          t={c2}
          jp={
            <>
              ハインリッヒの<Jp text="[法則|ほうそく]" kanaColor={BRAND.ink} />
            </>
          }
          id="Hukum Heinrich"
          size={84}
          accent={BRAND.orangeDeep}
        />
      </Box>
      <Box top={1080} style={popIn(c2)}>
        <Pyramid width={260} fill={[1, 1, 1]} />
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3 · ヒヤリハット ----------
const Hiyari: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const ced = useSpringAt(b("hiyCedera"));
  const ex = useSpringAt(b("hiyEx"));
  const alert = useSpringAt(b("hiyEx") + 12, 10);
  const ok = useSpringAt(b("hiySadar"), 10);
  return (
    <AbsoluteFill>
      <Box top={206} style={{ ...popIn(head, 0.7), fontSize: 130, fontWeight: 900, color: BRAND.orange, lineHeight: 1.2 }}>
        ヒヤリハット
      </Box>
      <Box top={392} style={{ fontSize: 62, fontWeight: 900, lineHeight: 1.22 }}>
        <span style={{ color: BRAND.ink }}>Hampir celaka,</span>
        <br />
        <span style={{ ...rise(ced, 20), display: "inline-block", color: BRAND.orangeDeep }}>tanpa cedera</span>
      </Box>
      <Box top={590} style={rise(ex, 60)}>
        <Card accent={BRAND.orange} style={{ padding: "26px 30px 30px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: BRAND.ink, lineHeight: 1.35, whiteSpace: "nowrap" }}>
            <span style={{ color: BRAND.orange }}>
              <Jp text="[例|れい]" kanaColor={BRAND.ink} />：
            </span>
            <Jp text="[薬|くすり]を[間違|まちが]えそうになった" kanaColor={BRAND.orange} />
          </div>
          <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.orangeDeep }}>Contoh: hampir salah memberi obat</div>
          <Medicine width={430} alert={alert * (1 - ok)} ok={ok} />
          <div
            style={{
              ...rise(ok, 20),
              display: "flex",
              alignItems: "center",
              gap: 16,
              background: "#EBFBEE",
              borderRadius: 22,
              padding: "10px 26px",
              fontSize: 44,
              fontWeight: 900,
              color: BRAND.ink,
            }}
          >
            <Mark ok size={54} /> Sadar sebelum diminum
          </div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 4 · ハインリッヒの法則 1:29:300 ----------
const LAYER_LABELS = [
  { jp: "[重大事故|じゅうだいじこ]", id: "Kecelakaan besar", color: LAYER.red, y: 112 },
  { jp: "[軽微|けいび]な[事故|じこ]", id: "Kecelakaan ringan", color: LAYER.orange, y: 252 },
  { jp: "ヒヤリハット", id: "Hampir celaka", color: "#E8A100", y: 430 },
];
const PYR_W = 560;
const PYR_TOP = 418;
const PYR_SCALE = PYR_W / 600;

const RatioChip: React.FC<{ n: string; bg: string; color: string; t: number }> = ({ n, bg, color, t }) => (
  <span
    style={{
      ...popIn(t, 0.3),
      display: "inline-block",
      background: bg,
      color,
      border: `6px solid ${BRAND.ink}`,
      borderRadius: 26,
      padding: "0px 26px 6px",
      fontSize: 100,
      fontWeight: 900,
      lineHeight: 1.15,
    }}
  >
    {n}
  </span>
);

const HeinrichPyramid: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 4);
  const l = [useSpringAt(b("pyr1"), 18), useSpringAt(b("pyr29"), 18), useSpringAt(b("pyr300"), 18)];
  const r = [useSpringAt(b("ratio"), 10), useSpringAt(b("ratio29"), 10), useSpringAt(b("ratio300"), 10)];
  const frame = useCurrentFrame();
  // A short pulse on the layer whose number is being said in "Satu banding dua puluh sembilan…"
  const bump = (at: number) => 1 + 0.05 * Math.max(0, Math.sin(Math.min(Math.PI, ((frame - at) / 12) * Math.PI))) * (frame >= at ? 1 : 0);
  const pulse: [number, number, number] = [bump(b("ratio")), bump(b("ratio29")), bump(b("ratio300"))];
  const colon = { fontSize: 90, fontWeight: 900, color: BRAND.ink, margin: "0 6px" } as const;
  return (
    <AbsoluteFill>
      <Box top={204} style={{ ...rise(head, 30), fontSize: 84, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        ハインリッヒの<Jp text="[法則|ほうそく]" kanaColor={BRAND.orangeDeep} />
      </Box>
      <Box top={340} style={{ ...rise(head, 30), fontSize: 46, fontWeight: 900, color: BRAND.orangeDeep }}>
        Hukum Heinrich
      </Box>
      <div style={{ position: "absolute", left: SAFE.left - 20, top: PYR_TOP }}>
        <Pyramid width={PYR_W} fill={[l[0], l[1], l[2]]} pulse={pulse} />
      </div>
      {LAYER_LABELS.map((lab, i) => (
        // outer div: vertical centring on the layer; inner div: spring slide-in
        <div
          key={i}
          style={{
            position: "absolute",
            left: SAFE.left + PYR_W - 14,
            width: SAFE_WIDTH - PYR_W + 14,
            top: PYR_TOP + lab.y * PYR_SCALE,
            transform: "translateY(-50%)",
            fontFamily: FONT,
          }}
        >
          <div style={{ ...rise(l[i], 0, 60), borderLeft: `10px solid ${lab.color}`, paddingLeft: 16 }}>
            <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.35, whiteSpace: "nowrap" }}>
              <Jp text={lab.jp} kanaColor={BRAND.muted} />
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: BRAND.muted, lineHeight: 1.2 }}>{lab.id}</div>
          </div>
        </div>
      ))}
      <Box top={1048}>
        <Row gap={0}>
          <RatioChip n="1" bg={LAYER.red} color="#FFFFFF" t={r[0]} />
          <span style={{ ...colon, opacity: r[1] }}>:</span>
          <RatioChip n="29" bg={LAYER.orange} color="#FFFFFF" t={r[1]} />
          <span style={{ ...colon, opacity: r[2] }}>:</span>
          <RatioChip n="300" bg={LAYER.yellow} color={BRAND.ink} t={r[2]} />
        </Row>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 5 · Sign before the big accident ----------
const Sign: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 4);
  const sign = useSpringAt(T_FRAMES + 6, 10);
  const k = useSpringAt(b("signKalau"));
  const down2 = useSpringAt(b("signKalau") + 50, 12);
  const glow = (frame % 36) / 36;
  const arrow = (t: number) => (
    <span style={{ ...popIn(t, 0.2), display: "inline-block", color: BRAND.green, fontSize: 64, translate: `0px ${(1 - t) * -20}px` }}>↓</span>
  );
  return (
    <AbsoluteFill>
      <Box top={214} style={{ ...rise(head, 40), fontSize: 92, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        <Jp text="[大|おお]きな[事故|じこ]の[前|まえ]に" kanaColor={BRAND.orange} />
        <br />
        <span style={{ color: BRAND.orange }}>サイン</span>がある
      </Box>
      <Box top={526} style={{ ...rise(head, 40), fontSize: 50, fontWeight: 900, color: BRAND.orangeDeep, lineHeight: 1.25 }}>
        Ada tanda sebelum
        <br />
        kecelakaan besar
      </Box>
      <Box top={690} style={popIn(sign, 0.4)}>
        <WarningSign size={270} glow={glow} />
      </Box>
      <Box top={1000} style={rise(k, 50)}>
        <Card accent={BRAND.green} style={{ padding: "22px 26px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <Row gap={12} style={{ fontSize: 48, fontWeight: 900, color: BRAND.ink, lineHeight: 1.4, whiteSpace: "nowrap" }}>
            <span>
              <Jp text="ヒヤリハットに[対応|たいおう]" kanaColor={BRAND.orange} />
            </span>
            <span style={{ color: BRAND.muted, fontSize: 44 }}>⇒</span>
            <span>
              <Jp text="[重大事故|じゅうだいじこ]" kanaColor={BRAND.orange} />
            </span>
            {arrow(down2)}
          </Row>
          <div style={{ fontSize: 38, fontWeight: 900, color: BRAND.green, lineHeight: 1.25 }}>
            Tangani hampir celaka,
            <br />
            kecelakaan besar berkurang
          </div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 6 · Reports ----------
const DocCard: React.FC<{ t: number; color: string; mark: string; jp: React.ReactNode; id: string }> = ({ t, color, mark, jp, id }) => (
  <Card
    accent={color}
    style={{
      ...rise(t, 80),
      flex: 1,
      padding: "26px 14px 28px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 10,
      textAlign: "center",
    }}
  >
    <div style={{ rotate: `${(1 - t) * -12}deg` }}>
      <ReportDoc size={250} color={color} mark={mark} />
    </div>
    <div style={{ fontSize: 60, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3, whiteSpace: "nowrap" }}>{jp}</div>
    <div style={{ fontSize: 38, fontWeight: 900, color: BRAND.muted, lineHeight: 1.2 }}>{id}</div>
  </Card>
);

const Report: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 4);
  const d1 = useSpringAt(b("repHH") - 3);
  const d2 = useSpringAt(b("repJiko") - 3);
  return (
    <AbsoluteFill>
      <Box top={214} style={{ ...rise(head, 40), fontSize: 92, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        ヒヤリハットも
        <span style={{ color: BRAND.orange }}>
          <Jp text="[報告|ほうこく]" kanaColor={BRAND.ink} />
        </span>
      </Box>
      <Box top={378} style={{ ...rise(head, 40), fontSize: 50, fontWeight: 900, color: BRAND.orangeDeep }}>
        Hampir celaka pun dilaporkan!
      </Box>
      <Box top={520}>
        <Row gap={28} style={{ alignItems: "stretch" }}>
          <DocCard
            t={d1}
            color={LAYER.yellow}
            mark="!"
            jp={
              <>
                ヒヤリハット
                <br />
                <Jp text="[報告|ほうこく]" kanaColor={BRAND.orange} />
              </>
            }
            id="Laporan hampir celaka"
          />
          <DocCard
            t={d2}
            color={LAYER.red}
            mark="!!"
            jp={
              <>
                <Jp text="[事故|じこ]" kanaColor={BRAND.orange} />
                <br />
                <Jp text="[報告書|ほうこくしょ]" kanaColor={BRAND.orange} />
              </>
            }
            id="Laporan kecelakaan"
          />
        </Row>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 7 · Purpose: 再発防止 ≠ 責任追及 ----------
const Purpose: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 4, 12);
  const not = useSpringAt(b("purNot"));
  const strike = interpolate(useCurrentFrame(), [b("purNot") + 30, b("purNot") + 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const yes = useSpringAt(b("purYes"));
  const c1 = useSpringAt(b("purCause"), 12);
  const c2 = useSpringAt(b("purShare"), 12);
  return (
    <AbsoluteFill>
      <Box top={212} style={popIn(head, 0.7)}>
        <Row gap={24}>
          <span style={{ fontSize: 110, fontWeight: 900, color: BRAND.orange, lineHeight: 1.3 }}>
            <Jp text="[目的|もくてき]" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={BRAND.ink} size={46} style={{ marginTop: 30 }}>
            Tujuan laporan
          </Tag>
        </Row>
      </Box>
      <Box top={440} style={rise(not, 0, -90)}>
        <Card accent={LAYER.red} style={{ padding: "22px 30px", display: "flex", alignItems: "center", gap: 26, textAlign: "left" }}>
          <Mark ok={false} size={92} />
          <div>
            <div style={{ position: "relative", display: "inline-block", fontSize: 84, fontWeight: 900, color: BRAND.muted, lineHeight: 1.3 }}>
              <Jp text="[責任追及|せきにんついきゅう]" kanaColor={BRAND.muted} />
              <div
                style={{
                  position: "absolute",
                  left: -6,
                  top: "62%",
                  height: 10,
                  width: `${strike * 104}%`,
                  background: LAYER.red,
                  borderRadius: 5,
                }}
              />
            </div>
            <div style={{ fontSize: 38, fontWeight: 900, color: LAYER.red, lineHeight: 1.25 }}>Mencari siapa yang salah, menghukum</div>
          </div>
        </Card>
      </Box>
      <Box top={712} style={{ ...popIn(yes, 0.85), fontSize: 80, fontWeight: 900, color: BRAND.ink, lineHeight: 1 }}>
        ≠
      </Box>
      <Box top={810} style={rise(yes, 0, 90)}>
        <Card accent={BRAND.green} style={{ padding: "24px 30px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
          <Row gap={26} style={{ justifyContent: "flex-start" }}>
            <Mark ok size={92} />
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 84, fontWeight: 900, color: BRAND.orange, lineHeight: 1.3 }}>
                <Jp text="[再発防止|さいはつぼうし]" kanaColor={BRAND.ink} />
              </div>
              <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.green, lineHeight: 1.2 }}>Mencegah terulang</div>
            </div>
          </Row>
          <Row gap={18}>
            <div style={popIn(c1, 0.5)}>
              <Tag bg="#FFF0E6" color={BRAND.orange} size={38}>
                Cari penyebab
              </Tag>
            </div>
            <div style={popIn(c2, 0.5)}>
              <Tag bg="#FFF4E6" color={BRAND.orangeDeep} size={38}>
                Berbagi dengan tim
              </Tag>
            </div>
          </Row>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 8 · Reporting culture + risk management ----------
const Culture: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 4);
  const danger = useSpringAt(T_FRAMES + 8, 11);
  const reveal = useSpringAt(b("culHidden"));
  const risk = useSpringAt(b("culRisk"), 12);
  return (
    <AbsoluteFill>
      <Box top={212} style={{ ...rise(head, 40), fontSize: 82, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        <Jp text="[報告|ほうこく]できない[雰囲気|ふんいき]" kanaColor={BRAND.orange} />
        <br />
        <span style={{ ...popIn(danger, 0.4), display: "inline-block", color: LAYER.red, fontSize: 100 }}>
          ＝<Jp text="[危険|きけん]" kanaColor={BRAND.ink} />
        </span>
      </Box>
      <Box top={532} style={{ ...rise(head, 40), fontSize: 46, fontWeight: 900, color: BRAND.orangeDeep, lineHeight: 1.25 }}>
        Takut melapor
        <br />= bahaya tersembunyi
      </Box>
      <Box top={672}>
        <Iceberg width={470} reveal={reveal} wave={frame / 8} />
      </Box>
      <Box top={1044} style={rise(risk, 50)}>
        <Card accent={BRAND.orange} style={{ padding: "20px 30px", display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
          <Shield size={116} />
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 64, fontWeight: 900, color: BRAND.orange, lineHeight: 1.2 }}>リスクマネジメント</div>
            <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>Manajemen risiko</div>
          </div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 9 · 覚えよう ----------
const RecapRow: React.FC<{ n: number; t: number; children: React.ReactNode; id?: React.ReactNode }> = ({ n, t, children, id }) => (
  <div style={{ ...rise(t, 0, -70), display: "flex", alignItems: "center", gap: 22 }}>
    <NumBadge n={n} size={80} />
    <div style={{ textAlign: "left" }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: BRAND.ink, lineHeight: 1.35, whiteSpace: "nowrap" }}>{children}</div>
      {id && <div style={{ fontSize: 34, fontWeight: 900, color: BRAND.orangeDeep, lineHeight: 1.2 }}>{id}</div>}
    </div>
  </div>
);

const Recap: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const r1 = useSpringAt(b("rc1"));
  const r2 = useSpringAt(b("rc2"));
  const r3 = useSpringAt(b("rc3"));
  const chip = (n: string, bg: string, color = "#FFFFFF") => (
    <span style={{ display: "inline-block", background: bg, color, borderRadius: 16, padding: "0 16px 4px", border: `5px solid ${BRAND.ink}` }}>{n}</span>
  );
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(head, 0.7)}>
        <Row gap={28} style={{ alignItems: "flex-end" }}>
          <span style={{ fontSize: 130, fontWeight: 900, color: BRAND.orange, lineHeight: 1.25 }}>
            <Jp text="[覚|おぼ]えよう" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={BRAND.orangeDeep} size={52} style={{ marginBottom: 26 }}>
            INGAT!
          </Tag>
        </Row>
      </Box>
      <Box top={500}>
        <Card accent={BRAND.orange} style={{ padding: "36px 34px", display: "flex", flexDirection: "column", gap: 30 }}>
          <RecapRow n={1} t={r1}>
            <span style={{ fontSize: 64 }}>
              {chip("1", LAYER.red)} : {chip("29", LAYER.orange)} : {chip("300", LAYER.yellow, BRAND.ink)}
            </span>
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={2} t={r2} id="Hampir celaka = tanda bahaya">
            ヒヤリハット＝<Jp text="[危険|きけん]" kanaColor={BRAND.orange} />
            のサイン
          </RecapRow>
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow n={3} t={r3} id={
            <>
              Laporan untuk mencegah,
              <br />
              bukan menghukum
            </>
          }>
            <Jp text="[報告|ほうこく]＝[再発防止|さいはつぼうし]≠[罰|ばつ]" kanaColor={BRAND.orange} />
          </RecapRow>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 10 · Kuis (answer NOT revealed) ----------
const Option: React.FC<{ t: number; letter: string; color: string; jp: string; id: string }> = ({ t, letter, color, jp, id }) => (
  <Card accent={color} style={{ ...rise(t, 0, 90), padding: "16px 24px 18px", display: "flex", alignItems: "center", gap: 22, textAlign: "left" }}>
    <NumBadge n={letter} size={78} bg={color} />
    <div>
      <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45 }}>
        <Jp text={jp} kanaColor={color} />
      </div>
      <div style={{ fontSize: 34, fontWeight: 900, color: BRAND.muted, lineHeight: 1.2 }}>{id}</div>
    </div>
  </Card>
);

const Quiz: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // tag is up from the very first frame so the slide-in never shows an empty scene
  const tag = useSpringAt(0, 10);
  const sato = useSpringAt(b("qzSato") - 4);
  const slip = useSpringAt(b("qzSlip"));
  const ask = useSpringAt(b("qzAsk"));
  const a = useSpringAt(b("qzA"), 14);
  const bb = useSpringAt(b("qzB"), 14);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  // the chair rolls a little when "Kursinya bergeser" is said, then wobbles to a stop
  const roll = interpolate(frame, [b("qzSlip"), b("qzSlip") + 0.6 * fps], [0, 26], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ring = 0.5 + 0.5 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 200, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 18, fontFamily: FONT }}>
        <div style={{ textAlign: "center", ...popIn(tag, 0.5) }}>
          <Tag bg={BRAND.orangeDeep} size={56}>
            クイズ
          </Tag>
        </div>
        <Card style={{ ...rise(sato, 40), padding: "18px 26px 20px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <Wheelchair size={200} slide={roll} ring={ring} />
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 62, fontWeight: 900, color: BRAND.ink, lineHeight: 1.35 }}>
                <Jp text="[佐藤|さとう]さん" kanaColor={BRAND.orange} />
              </div>
              <div style={{ fontSize: 46, fontWeight: 900, color: BRAND.orangeDeep, lineHeight: 1.45 }}>
                <Jp text={"[車|くるま]いすのブレーキを\nかけ[忘|わす]れた"} kanaColor={BRAND.ink} />
              </div>
            </div>
          </div>
          <div
            style={{
              ...rise(slip, 16),
              alignSelf: "center",
              background: "#FFF3EA",
              borderRadius: 20,
              padding: "8px 22px",
              fontSize: 38,
              fontWeight: 900,
              color: BRAND.ink,
            }}
          >
            Lupa mengunci rem, <span style={{ color: BRAND.green }}>tidak ada cedera</span>
          </div>
        </Card>
        <div style={{ ...rise(ask, 20), textAlign: "center", fontSize: 50, fontWeight: 900, color: BRAND.ink }}>
          Apa yang sebaiknya <span style={{ color: BRAND.orangeDeep }}>dilakukan?</span>
        </div>
        <Option
          t={a}
          letter="A"
          color={BRAND.orange}
          jp={"ヒヤリハット[報告書|ほうこくしょ]を[書|か]いて、\nチームで[共有|きょうゆう]する"}
          id="Tulis laporan & bagikan ke tim"
        />
        <Option t={bb} letter="B" color={BRAND.orangeDeep} jp="けががないので[報告|ほうこく]しない" id="Tidak lapor karena tidak cedera" />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center" }}>
          <Tag bg={BRAND.ink} size={48}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 11 · CTA ----------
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
      style={{
        ...rise(t, 0, 110),
        display: "flex",
        alignItems: "center",
        gap: 34,
        padding: "22px 34px",
        scale: String(1 + 0.02 * lit),
      }}
    >
      <div
        style={{
          width: 176,
          height: 176,
          borderRadius: 88,
          background: "#FFF0E6",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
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

// ---------- 12 · Penutup ----------
const Outro: React.FC = () => {
  const t = useSpringAt(T_FRAMES - 4, 12);
  const line = useSpringAt(T_FRAMES + 8);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ marginTop: -180, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <Img src={staticFile("TB_logo_horizontal.png")} style={{ width: 820, ...popIn(t, 0.7) }} />
        <div
          style={{
            height: 12,
            width: 520 * line,
            borderRadius: 6,
            background: `linear-gradient(90deg, ${BRAND.orange}, ${BRAND.orangeDeep})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<SceneId, React.FC> = {
  cover: Cover,
  hook: Hook,
  title: Title,
  hiyari: Hiyari,
  pyramid: HeinrichPyramid,
  sign: Sign,
  report: Report,
  purpose: Purpose,
  culture: Culture,
  recap: Recap,
  quiz: Quiz,
  cta: Cta,
  outro: Outro,
};

// ---------- overlays (own components so only they re-render per frame) ----------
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
  const hide = interpolate(frame, [outroAt - T_FRAMES, outroAt - T_FRAMES / 2], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (hide <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: hide }}>
      <SeriesHeader series={SERIES} stars={STARS} progress={frame / outroAt} />
    </AbsoluteFill>
  );
};

// ---------- composition ----------
export const Video33: React.FC<Video33Props> = ({ captions, pages }) => {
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

export { SCENE_IDS };
