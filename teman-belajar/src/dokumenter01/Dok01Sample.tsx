import React, { createContext, useContext, useMemo } from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { WordSubtitle } from "../components/materi/WordSubtitle";
import { KOLASE, KolaseDefs } from "../components/kolase/KolaseDefs";
import { Desk, SheetBg, Tape, TornPaper } from "../components/kolase/Paper";
import { Piece, Sticker } from "../components/kolase/Piece";
import {
  HandArrow,
  KHeadline,
  Mark,
  TornCircle,
} from "../components/kolase/KolaseText";
import {
  PrintOverlay,
  SfxTrack,
  paperSlide,
} from "../components/kolase/Overlays";
import {
  KolaseClock,
  KolaseGrainMode,
  cameraScale,
  progress,
  useClock,
} from "../components/kolase/motion";
import {
  CuppedHands,
  FlagPin,
  INDO_JAVA,
  IndonesiaMap,
  PersonSil,
} from "./Icons01";
import {
  MUSIC_SRC,
  SFX_DIR,
  T_FRAMES,
  TRANSITION,
  VO_OFFSET,
  VO_SRC,
  buildTimeline,
  sequenceLayout,
  sfxCues,
  type Dok01Props,
  type SceneId,
  type Timeline,
} from "./timeline";

// Dokumenter 01 · SAMPLE (adegan 1–3) — Vox-style paper collage in brand orange.
// Reusable style pieces live in src/components/kolase/.

/** Texture mode for this video: "static" = grain/halftone identical on every frame (chosen for the sample). */
const GRAIN_MODE = "static" as const;

const O = KOLASE.orange;
const OD = KOLASE.orangeDeep;
const INK = KOLASE.ink;

const TlCtx = createContext<{ tl: Timeline; end: number }>({
  tl: { sceneAt: {} as Timeline["sceneAt"], beat: {}, total: 1, voEnd: 0 },
  end: 1,
});
const useTl = () => useContext(TlCtx);

/** Slow camera push-in over the scene (absolute frames). */
const Camera: React.FC<{
  from: number;
  to: number;
  zoom?: number;
  children: React.ReactNode;
}> = ({ from, to, zoom = 0.045, children }) => {
  const frame = useClock();
  return (
    <AbsoluteFill
      style={{
        scale: String(cameraScale(frame, from, to, zoom)),
        transformOrigin: "50% 42%",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** A short pulse (scale) at a beat. */
const usePulse = (at: number, amount = 0.07) => {
  const frame = useClock();
  return interpolate(frame, [at, at + 5, at + 16], [1, 1 + amount, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

const jpStyle: React.CSSProperties = {
  fontFamily: FONT,
  fontWeight: 900,
  color: INK,
  letterSpacing: "-0.02em",
};

// ---------- adegan 1 (sampul) ----------
const Scene1: React.FC = () => {
  const { tl, end } = useTl();
  const b = tl.beat;
  const frame = useClock();
  const pulse = usePulse(b.y2040, 0.06) * usePulse(b.tahun, 0.03);
  const orangeOn = frame >= b.orang - 2;
  return (
    <Camera from={0} to={end}>
      <SheetBg seed={0} />
      {/* newspaper scrap + grid sheet = collage base */}
      <Piece
        at={0}
        rotate={6}
        seed={2}
        wiggleAmp={0.5}
        style={{ left: 620, top: 150 }}
      >
        <TornPaper
          color={KOLASE.news}
          texture="news"
          seed={4}
          style={{ width: 440, height: 470 }}
        />
      </Piece>
      <Piece
        at={0}
        rotate={-1.5}
        seed={3}
        wiggleAmp={0.3}
        style={{ left: 40, top: 770 }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          texture="grid"
          seed={1}
          style={{ width: 1000, height: 380 }}
        />
      </Piece>
      {/* 2040年 */}
      <Piece at={0} rotate={-3} seed={5} style={{ left: 70, top: 215 }}>
        <div style={{ scale: String(pulse) }}>
          <TornPaper
            color={O}
            fiber
            dots={OD}
            seed={2}
            texture="none"
            style={{ width: 720, height: 290 }}
            contentStyle={{
              height: 290,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              paddingBottom: 18,
            }}
          >
            <div
              style={{
                ...jpStyle,
                color: "#FFFFFF",
                fontSize: 220,
                lineHeight: 1,
                letterSpacing: "-0.05em",
              }}
            >
              2040
              <span style={{ fontSize: 120 }}>
                <Jp text="[年|ねん]" />
              </span>
            </div>
          </TornPaper>
        </div>
      </Piece>
      {/* 日本の人口の3人に1人以上が65歳以上 */}
      <Piece
        at={0}
        rotate={1.2}
        seed={7}
        wiggleAmp={0.6}
        style={{ left: 60, top: 535 }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          seed={3}
          style={{ width: 960, height: 225 }}
          contentStyle={{
            padding: "18px 34px",
            height: 225,
            boxSizing: "border-box",
          }}
        >
          <div style={{ ...jpStyle, fontSize: 58, lineHeight: 1.72 }}>
            <Jp text="[日本|にほん]の[人口|じんこう]の" />
            <br />
            <Mark at={b.satu} top="38%">
              <Jp text="3[人|にん]に1[人|ひとり]" />
            </Mark>
            <Jp text="[以上|いじょう]が" />
            <Mark at={b.k65} top="38%">
              <Jp text="65[歳|さい][以上|いじょう]" />
            </Mark>
          </div>
        </TornPaper>
      </Piece>
      {/* 3 silhouettes; the first turns orange (an orange cut-out is slapped on top) */}
      {[0, 1, 2].map((i) => (
        <Piece
          key={i}
          at={0}
          rotate={[-2, 1.5, -1][i]}
          seed={11 + i}
          style={{ left: 150 + i * 290, top: 815 }}
        >
          <Sticker>
            <PersonSil height={290} color={KOLASE.grey} />
          </Sticker>
        </Piece>
      ))}
      {orangeOn && (
        <Piece
          at={b.orang - 2}
          enter="drop"
          rotate={-4}
          seed={21}
          damping={10}
          style={{ left: 150, top: 815 }}
        >
          <Sticker>
            <PersonSil height={290} color={O} />
          </Sticker>
        </Piece>
      )}
      {/* 65+ label with arrow */}
      <Piece
        at={b.k65 + 6}
        enter="pop"
        rotate={8}
        seed={23}
        style={{ left: 330, top: 790 }}
      >
        <TornCircle size={140} seed={4} color={OD} dotColor={INK}>
          <span style={{ fontSize: 58 }}>65+</span>
        </TornCircle>
      </Piece>
      <div style={{ position: "absolute", left: 0, top: 0 }}>
        <HandArrow
          at={b.k65 + 10}
          x1={350}
          y1={890}
          x2={290}
          y2={940}
          bend={-26}
          width={7}
        />
      </div>
      {/* Kenapa Jepang butuh kita? */}
      <Piece
        at={0}
        rotate={-1.5}
        seed={9}
        wiggleAmp={0.5}
        style={{ left: 50, top: 1140 }}
      >
        <TornPaper
          color={INK}
          seed={5}
          fiber
          style={{ width: 980, height: 200 }}
          contentStyle={{
            height: 200,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <KHeadline
            size={82}
            color={KOLASE.paper}
            align="center"
            lineHeight={1.08}
          >
            Kenapa Jepang
            <br />
            butuh{" "}
            <Mark color={O} top="6%" bottom="2%">
              <span style={{ color: "#FFFFFF", padding: "0 0.08em" }}>
                kita
              </span>
            </Mark>
            ?
          </KHeadline>
        </TornPaper>
      </Piece>
    </Camera>
  );
};

// ---------- adegan 2 ----------
const MAP_W = 900;
const MAP_LEFT = 90;
const MAP_TOP = 640;
const Scene2: React.FC = () => {
  const { tl } = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s2;
  const pinX = MAP_LEFT + 40 + (INDO_JAVA.x / 600) * MAP_W;
  const pinY = MAP_TOP + 30 + (INDO_JAVA.y / 260) * (MAP_W * (260 / 600));
  return (
    <Camera from={s - T_FRAMES} to={tl.sceneAt.s3}>
      <SheetBg seed={3} color={KOLASE.paper} />
      {/* 誰が支える？ */}
      <Piece
        at={s + 4}
        enter="drop"
        rotate={-2}
        seed={31}
        style={{ left: 90, top: 215 }}
      >
        <TornPaper
          color={OD}
          fiber
          dots={INK}
          seed={1}
          texture="none"
          style={{ width: 900, height: 230 }}
          contentStyle={{
            height: 230,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            paddingBottom: 22,
          }}
        >
          <div
            style={{
              ...jpStyle,
              color: "#FFFFFF",
              fontSize: 112,
              lineHeight: 1.1,
            }}
          >
            <Jp text="[誰|だれ]が[支|ささ]える？" />
          </div>
        </TornPaper>
      </Piece>
      {/* map cut-out */}
      <Piece
        at={s + 10}
        enter="left"
        rotate={1.5}
        seed={32}
        wiggleAmp={0.4}
        style={{ left: MAP_LEFT, top: MAP_TOP }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          texture="grid"
          seed={2}
          style={{ width: MAP_W + 60, height: 440 }}
          contentStyle={{ padding: "30px 30px" }}
        >
          <IndonesiaMap width={MAP_W - 20} />
        </TornPaper>
      </Piece>
      {/* hands (revealed when the ? is torn away) */}
      <Piece
        at={b.jawab + 8}
        enter="pop"
        rotate={-3}
        seed={33}
        style={{ left: 330, top: 470 }}
      >
        <Sticker>
          <CuppedHands width={400} />
        </Sticker>
      </Piece>
      {/* big ? */}
      <Piece
        at={b.siapa}
        enter="drop"
        rotate={6}
        seed={34}
        exitAt={b.jawab}
        damping={9}
        style={{ left: 330, top: 470 }}
      >
        <TornPaper
          color={O}
          fiber
          dots={OD}
          seed={3}
          texture="none"
          style={{ width: 420, height: 420 }}
          contentStyle={{
            height: 420,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              ...jpStyle,
              color: "#FFFFFF",
              fontSize: 360,
              lineHeight: 1,
            }}
          >
            ?
          </div>
        </TornPaper>
      </Piece>
      {/* flag pin on Jawa */}
      <Piece
        at={b.sebagian + 8}
        enter="drop"
        rotate={-6}
        seed={35}
        origin="12% 100%"
        style={{ left: pinX - 10, top: pinY - 150 }}
      >
        <Sticker small>
          <FlagPin height={150} />
        </Sticker>
      </Piece>
      {/* Sebagian jawabannya: KITA */}
      <Piece
        at={b.sebagian}
        enter="right"
        rotate={-1.5}
        seed={36}
        style={{ left: 70, top: 1110 }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          seed={4}
          style={{ width: 940, height: 230 }}
          contentStyle={{
            height: 230,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 26,
          }}
        >
          <KHeadline
            size={50}
            lineHeight={1.05}
            style={{ width: 350, flexShrink: 0 }}
          >
            Sebagian
            <br />
            jawabannya:
          </KHeadline>
          <KitaWord at={b.kita} />
        </TornPaper>
      </Piece>
    </Camera>
  );
};

const KitaWord: React.FC<{ at: number }> = ({ at }) => {
  const frame = useClock();
  const { fps } = useVideoConfig();
  const p = progress(frame, at - 2, at + Math.round(0.3 * fps));
  return (
    <div style={{ opacity: p > 0 ? 1 : 0.15, scale: String(0.85 + 0.15 * p) }}>
      <KHeadline size={140} lineHeight={1}>
        <Mark at={at} color={O} top="4%" bottom="0%" seed={5}>
          <span
            style={{ color: p > 0.4 ? "#FFFFFF" : INK, padding: "0 0.06em" }}
          >
            Kita
          </span>
        </Mark>
      </KHeadline>
    </div>
  );
};

// ---------- adegan 3 ----------
const YEAR_PX = 840 / 127; // bar scale (px per year)
const Scene3: React.FC = () => {
  const { tl } = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s3;
  const frame = useClock();
  const { fps } = useVideoConfig();
  const jp = progress(frame, b.y24 + 8, b.y24 + 8 + Math.round(0.35 * fps));
  const eu = progress(frame, b.eropa, b.puluhan + Math.round(0.5 * fps));
  const eu2 = progress(frame, b.seratus, b.sama, (x) => x);
  return (
    <Camera from={s - T_FRAMES} to={tl.sceneAt.logo} zoom={0.035}>
      <SheetBg seed={5} />
      <Piece
        at={s - T_FRAMES}
        enter="none"
        rotate={-4}
        seed={40}
        wiggleAmp={0.3}
        style={{ left: 560, top: 400 }}
      >
        <TornPaper
          color={KOLASE.news}
          texture="news"
          seed={1}
          style={{ width: 470, height: 560 }}
        />
      </Piece>
      {/* 高齢化のスピード */}
      <Piece
        at={s + 4}
        enter="drop"
        rotate={-1.5}
        seed={41}
        style={{ left: 70, top: 200 }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          seed={0}
          style={{ width: 940, height: 170 }}
          contentStyle={{
            height: 170,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            paddingBottom: 16,
          }}
        >
          <div style={{ ...jpStyle, fontSize: 96, lineHeight: 1.1 }}>
            <Jp text="[高齢化|こうれいか]の" />
            <Mark at={b.cepat} color={O} top="8%" bottom="2%">
              <span style={{ color: frame >= b.cepat + 3 ? "#FFFFFF" : INK }}>
                スピード
              </span>
            </Mark>
          </div>
        </TornPaper>
      </Piece>
      {/* timeline: 1970 ──▶ 1994 */}
      <Piece
        at={b.y1970}
        enter="left"
        rotate={-3}
        seed={42}
        style={{ left: 80, top: 440 }}
      >
        <TornPaper
          color={INK}
          seed={2}
          style={{ width: 250, height: 96 }}
          contentStyle={{
            height: 96,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <KHeadline size={64} color={KOLASE.paper}>
            1970
          </KHeadline>
        </TornPaper>
      </Piece>
      <Piece
        at={b.p7}
        enter="pop"
        rotate={-6}
        seed={43}
        style={{ left: 340, top: 410 }}
      >
        <TornCircle
          size={170}
          color={KOLASE.paperDark}
          dotColor={KOLASE.grey}
          textColor={INK}
          seed={1}
        >
          <span style={{ fontSize: 76 }}>7%</span>
        </TornCircle>
      </Piece>
      <div style={{ position: "absolute", left: 0, top: 0 }}>
        <HandArrow
          at={b.hanya}
          frames={Math.round(0.9 * fps)}
          x1={205}
          y1={560}
          x2={205}
          y2={880}
          bend={22}
          width={9}
          color={OD}
        />
      </div>
      <Piece
        at={b.y24 + 10}
        enter="left"
        rotate={2.5}
        seed={44}
        style={{ left: 80, top: 895 }}
      >
        <TornPaper
          color={INK}
          seed={3}
          style={{ width: 250, height: 96 }}
          contentStyle={{
            height: 96,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <KHeadline size={64} color={KOLASE.paper}>
            1994
          </KHeadline>
        </TornPaper>
      </Piece>
      <Piece
        at={b.p14}
        enter="pop"
        rotate={5}
        seed={45}
        style={{ left: 335, top: 800 }}
      >
        <TornCircle size={230} color={O} dotColor={OD} seed={3}>
          <span style={{ fontSize: 96 }}>14%</span>
        </TornCircle>
      </Piece>
      {/* 24年 */}
      <Piece
        at={b.y24}
        enter="drop"
        rotate={-7}
        seed={46}
        damping={9}
        style={{ left: 650, top: 545 }}
      >
        <TornCircle size={280} color={OD} dotColor={INK} seed={5}>
          <span style={{ fontSize: 120, marginTop: 30 }}>
            24
            <span style={{ fontSize: 76 }}>
              <Jp text="[年|ねん]" />
            </span>
          </span>
        </TornCircle>
      </Piece>
      <div style={{ position: "absolute", left: 0, top: 0 }}>
        <HandArrow
          at={b.y24 + 8}
          x1={680}
          y1={820}
          x2={250}
          y2={730}
          bend={-60}
          width={7}
        />
      </div>
      {/* bars: Jepang 24 tahun vs Eropa 40–127 tahun */}
      <Piece
        at={b.y24 + 6}
        enter="up"
        rotate={0.8}
        seed={47}
        wiggleAmp={0.4}
        style={{ left: 40, top: 1050 }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          texture="grid"
          seed={4}
          style={{ width: 1000, height: 300 }}
          contentStyle={{ padding: "18px 40px 0" }}
        >
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 46,
              color: OD,
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
            }}
          >
            Jepang: 24 tahun
          </div>
          <BarStrip width={24 * YEAR_PX * jp} color={O} />
          <div style={{ height: 14 }} />
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 46,
              color: INK,
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
              opacity: frame >= b.eropa ? 1 : 0,
            }}
          >
            Eropa: 40–127 tahun
          </div>
          <div style={{ position: "relative", height: 62 }}>
            <BarStrip width={40 * YEAR_PX * eu} color={KOLASE.grey} />
            <div style={{ position: "absolute", left: 40 * YEAR_PX, top: 0 }}>
              <BarStrip
                width={87 * YEAR_PX * eu2}
                color={KOLASE.greyLight}
                hatch
              />
            </div>
          </div>
        </TornPaper>
      </Piece>
    </Camera>
  );
};

/** A torn paper strip used as a bar (width animates). */
const BarStrip: React.FC<{ width: number; color: string; hatch?: boolean }> = ({
  width,
  color,
  hatch = false,
}) =>
  width < 2 ? (
    <div style={{ height: 62 }} />
  ) : (
    <div style={{ position: "relative", width, height: 56, marginTop: 6 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: color,
          filter: "url(#kl-torn-4) drop-shadow(3px 5px 4px rgba(43,29,22,0.3))",
          overflow: "hidden",
        }}
      >
        {hatch && (
          <svg
            width="100%"
            height="100%"
            style={{ position: "absolute", inset: 0, opacity: 0.18 }}
          >
            <rect width="100%" height="100%" fill="url(#kl-hatch)" />
          </svg>
        )}
      </div>
    </div>
  );

// ---------- penutup: logo TB ----------
const Logo: React.FC = () => {
  const { tl } = useTl();
  const s = tl.sceneAt.logo;
  return (
    <Camera from={s - T_FRAMES} to={tl.total} zoom={0.03}>
      <SheetBg seed={2} color={KOLASE.paper} />
      <Piece
        at={s}
        enter="right"
        rotate={5}
        seed={50}
        wiggleAmp={0.4}
        style={{ left: 260, top: 560 }}
      >
        <TornPaper
          color={O}
          fiber
          dots={OD}
          texture="none"
          seed={4}
          style={{ width: 560, height: 420 }}
        />
      </Piece>
      <Piece
        at={s + 4}
        enter="drop"
        rotate={-2.5}
        seed={51}
        style={{ left: 190, top: 640 }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          seed={1}
          style={{ width: 700, height: 260 }}
          contentStyle={{
            height: 260,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Sticker small>
            <Img
              src={staticFile("TB_logo_horizontal.png")}
              style={{ width: 600, display: "block" }}
            />
          </Sticker>
        </TornPaper>
        <Tape width={170} rotate={-12} style={{ left: -40, top: -18 }} />
        <Tape width={170} rotate={10} style={{ right: -40, bottom: -14 }} />
      </Piece>
    </Camera>
  );
};

const SCENES: Record<SceneId, React.FC> = {
  s1: Scene1,
  s2: Scene2,
  s3: Scene3,
  logo: Logo,
};

// ---------- overlays ----------
const Music: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const end = durationInFrames - 1;
  return (
    <Audio
      name="Musik latar"
      src={staticFile(MUSIC_SRC)}
      volume={interpolate(
        frame,
        [0, 0.5 * fps, end - 1.5 * fps, end],
        [0, 0.09, 0.09, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      )}
    />
  );
};

/** Masking-tape series label, top left. Hidden on the logo card. */
const SeriesTape: React.FC<{ hideAt: number }> = ({ hideAt }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [hideAt, hideAt + 8], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (o <= 0) return null;
  return (
    <Tape
      width={300}
      height={66}
      rotate={-3}
      style={{ left: 56, top: 70, opacity: o }}
    >
      <span
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 32,
          color: INK,
          letterSpacing: "0.12em",
        }}
      >
        DOKUMENTER
      </span>
    </Tape>
  );
};

// ---------- composition ----------
export const Dok01Sample: React.FC<Dok01Props> = ({ captions, pages }) => {
  const { fps } = useVideoConfig();
  const tl = useMemo(() => buildTimeline(captions), [captions]);
  const layout = useMemo(() => sequenceLayout(tl), [tl]);
  const cues = useMemo(() => sfxCues(tl), [tl]);
  return (
    <KolaseGrainMode.Provider value={GRAIN_MODE}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        <KolaseDefs />
        <Desk />
        <TlCtx.Provider value={{ tl, end: tl.sceneAt.s2 }}>
          <TransitionSeries name="Adegan">
            {layout.map((seq, i) => {
              const C = SCENES[seq.id];
              const items = [];
              if (i > 0) {
                items.push(
                  <TransitionSeries.Transition
                    key={`t-${seq.id}`}
                    presentation={paperSlide(i % 2 ? "up" : "right")}
                    timing={TRANSITION}
                  />,
                );
              }
              items.push(
                <TransitionSeries.Sequence
                  key={seq.id}
                  name={seq.id}
                  durationInFrames={seq.durationInFrames}
                >
                  <KolaseClock.Provider value={seq.from}>
                    <C />
                  </KolaseClock.Provider>
                </TransitionSeries.Sequence>,
              );
              return items;
            })}
          </TransitionSeries>
        </TlCtx.Provider>
        <PrintOverlay />
        <SeriesTape hideAt={tl.sceneAt.logo - T_FRAMES} />
        <WordSubtitle pages={pages} terms={[]} />
        <Sequence
          from={Math.round(VO_OFFSET * fps)}
          name="Narasi"
          layout="none"
        >
          <Audio src={staticFile(VO_SRC)} />
        </Sequence>
        <SfxTrack cues={cues} dir={SFX_DIR} />
        <Music />
      </AbsoluteFill>
    </KolaseGrainMode.Provider>
  );
};
