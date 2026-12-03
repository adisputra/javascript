import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useVideoConfig,
} from "remotion";
import { FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { CtaIcon } from "../components/materi/Icons";
import { KOLASE } from "../components/kolase/KolaseDefs";
import { SheetBg, Tape, TornPaper } from "../components/kolase/Paper";
import { Piece, Sticker } from "../components/kolase/Piece";
import { PhotoCutout } from "../components/kolase/Photo";
import {
  CountUp,
  HandArrow,
  KHeadline,
  Mark,
  TornCircle,
} from "../components/kolase/KolaseText";
import {
  cameraScale,
  progress,
  useClock,
  type Enter,
} from "../components/kolase/motion";
import {
  CuppedHands,
  FlagPin,
  INDO_JAVA,
  IndonesiaMap,
  PersonSil,
} from "./Icons01";
import {
  AsiaRoute,
  BookIcon,
  ClockIcon,
  Coin,
  Door,
  ElderSil,
  ExamSheet,
  FamilySil,
  Hourglass,
  HouseIcon,
  JarIcon,
  PlaneIcon,
  SmallHand,
  Suitcase,
  routePoint,
} from "./IconsFull";
import { T_FRAMES, type FullSceneId, type FullTimeline } from "./timelineFull";

// Dokumenter 01 · FULL — scenes 1–12 + CTA (kolase style, brand orange).
// All `at` values are absolute composition frames (KolaseClock).

const O = KOLASE.orange;
const OD = KOLASE.orangeDeep;
const INK = KOLASE.ink;
const W = "#FFFFFF";

export const FullCtx = createContext<{ tl: FullTimeline }>({
  tl: { sceneAt: {} as FullTimeline["sceneAt"], beat: {}, total: 1 },
});
const useTl = () => useContext(FullCtx).tl;

/** Slow camera push-in over the scene (content only; textures are screen-locked). */
const Camera: React.FC<{
  id: FullSceneId;
  zoom?: number;
  children: React.ReactNode;
}> = ({ id, zoom = 0.04, children }) => {
  const tl = useTl();
  const frame = useClock();
  const ids = Object.keys(tl.sceneAt) as FullSceneId[];
  const i = ids.indexOf(id);
  const from = i === 0 ? 0 : tl.sceneAt[id] - T_FRAMES;
  const to = i < ids.length - 1 ? tl.sceneAt[ids[i + 1]] : tl.total;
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

const jp: React.CSSProperties = {
  fontFamily: FONT,
  fontWeight: 900,
  color: INK,
  letterSpacing: "-0.02em",
};
const T: React.FC<{
  size: number;
  color?: string;
  lh?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ size, color = INK, lh = 1.5, children, style }) => (
  <div style={{ ...jp, fontSize: size, color, lineHeight: lh, ...style }}>
    {children}
  </div>
);

/** Torn paper strip with centred content, placed as a Piece. */
const Strip: React.FC<{
  at: number;
  enter?: Enter;
  rotate?: number;
  seed?: number;
  left: number;
  top: number;
  width: number;
  height: number;
  color?: string;
  fiber?: boolean;
  dots?: string;
  texture?: "grain" | "grid" | "news" | "none";
  justify?: React.CSSProperties["justifyContent"];
  pad?: string;
  column?: boolean;
  exitAt?: number;
  children?: React.ReactNode;
}> = ({
  at,
  enter = "drop",
  rotate = 0,
  seed = 1,
  left,
  top,
  width,
  height,
  color = KOLASE.paperLight,
  fiber,
  dots,
  texture = "grain",
  justify = "center",
  pad = "0 36px",
  column,
  exitAt,
  children,
}) => (
  <Piece
    at={at}
    enter={enter}
    rotate={rotate}
    seed={seed}
    exitAt={exitAt}
    style={{ left, top }}
  >
    <TornPaper
      color={color}
      fiber={fiber}
      dots={dots}
      texture={texture}
      seed={seed}
      style={{ width, height }}
      contentStyle={{
        height,
        boxSizing: "border-box",
        padding: pad,
        display: "flex",
        flexDirection: column ? "column" : "row",
        alignItems: "center",
        justifyContent: justify,
      }}
    >
      {children}
    </TornPaper>
  </Piece>
);

/** Indonesian number style on screen: "29,6", "3.700". */
const idNum = (v: number, decimals = 0) =>
  v
    .toFixed(decimals)
    .replace(".", ",")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const usePulse = (at: number, amount = 0.07) => {
  const frame = useClock();
  return interpolate(frame, [at, at + 5, at + 16], [1, 1 + amount, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

/** Bar made of torn paper; grows from the bottom (vertical) or from the left (horizontal). */
const Bar: React.FC<{
  w: number;
  h: number;
  color: string;
  seed?: number;
  vertical?: boolean;
  p: number;
  children?: React.ReactNode;
}> = ({ w, h, color, seed = 4, vertical, p, children }) => {
  const ww = vertical ? w : w * p;
  const hh = vertical ? h * p : h;
  if (ww < 2 || hh < 2)
    return (
      <div style={{ width: vertical ? w : 0, height: vertical ? 0 : h }} />
    );
  return (
    <div style={{ position: "relative", width: ww, height: hh }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: color,
          filter: `url(#kl-torn-${seed % 6}) drop-shadow(3px 6px 5px rgba(43,29,22,0.3))`,
        }}
      />
      {children}
    </div>
  );
};

// =============== 1 · sampul ===============
const S1: React.FC = () => {
  const b = useTl().beat;
  const frame = useClock();
  const pulse = usePulse(b.y2040, 0.06) * usePulse(b.tahun, 0.03);
  return (
    <Camera id="s1">
      <SheetBg seed={0} />
      <Piece
        at={0}
        rotate={6}
        seed={2}
        wiggleAmp={0.5}
        style={{ left: 600, top: 150 }}
      >
        <PhotoCutout
          src="dok01/foto/tokyo_sunset.jpg"
          srcWidth={1080}
          srcHeight={720}
          width={430}
          height={430}
          crop={{ x: 360, y: 0, w: 720, h: 720 }}
          seed={3}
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
            <T size={220} color={W} lh={1} style={{ letterSpacing: "-0.05em" }}>
              2040
              <span style={{ fontSize: 120 }}>
                <Jp text="[年|ねん]" />
              </span>
            </T>
          </TornPaper>
        </div>
      </Piece>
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
          <T size={58} lh={1.72}>
            <Jp text="[日本|にほん]の[人口|じんこう]の" />
            <br />
            <Mark at={b.satu} top="38%">
              <Jp text="3[人|にん]に1[人|ひとり]" />
            </Mark>
            <Jp text="[以上|いじょう]が" />
            <Mark at={b.k65} top="38%">
              <Jp text="65[歳|さい][以上|いじょう]" />
            </Mark>
          </T>
        </TornPaper>
      </Piece>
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
      {frame >= b.orang - 2 && (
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
      <HandArrow
        at={b.k65 + 10}
        x1={350}
        y1={890}
        x2={290}
        y2={940}
        bend={-26}
        width={7}
      />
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
              <span style={{ color: W, padding: "0 0.08em" }}>kita</span>
            </Mark>
            ?
          </KHeadline>
        </TornPaper>
      </Piece>
    </Camera>
  );
};

// =============== 2 ===============
const MAP_W = 900;
const S2: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s2;
  const pinX = 90 + 40 + (INDO_JAVA.x / 600) * MAP_W;
  const pinY = 640 + 30 + (INDO_JAVA.y / 260) * (MAP_W * (260 / 600));
  return (
    <Camera id="s2">
      <SheetBg seed={3} />
      <Strip
        at={s + 4}
        rotate={-2}
        seed={31}
        left={90}
        top={215}
        width={900}
        height={230}
        color={OD}
        fiber
        dots={INK}
        texture="none"
      >
        <T size={112} color={W} lh={1.1} style={{ marginTop: 30 }}>
          <Jp text="[誰|だれ]が[支|ささ]える？" />
        </T>
      </Strip>
      <Piece
        at={s + 10}
        enter="left"
        rotate={1.5}
        seed={32}
        wiggleAmp={0.4}
        style={{ left: 90, top: 640 }}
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
      <Strip
        at={b.siapa}
        rotate={6}
        seed={34}
        exitAt={b.jawab}
        left={330}
        top={470}
        width={420}
        height={420}
        color={O}
        fiber
        dots={OD}
        texture="none"
      >
        <T size={360} color={W} lh={1}>
          ?
        </T>
      </Strip>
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
      <Strip
        at={b.sebagian}
        enter="right"
        rotate={-1.5}
        seed={36}
        left={70}
        top={1110}
        width={940}
        height={230}
        pad="0 30px"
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
        <div style={{ width: 26 }} />
        <KitaWord at={b.kita} />
      </Strip>
    </Camera>
  );
};
const KitaWord: React.FC<{ at: number }> = ({ at }) => {
  const frame = useClock();
  const p = progress(frame, at - 2, at + 9);
  return (
    <div style={{ opacity: p > 0 ? 1 : 0.15, scale: String(0.85 + 0.15 * p) }}>
      <KHeadline size={140} lineHeight={1}>
        <Mark at={at} color={O} top="4%" bottom="0%" seed={5}>
          <span style={{ color: p > 0.4 ? W : INK, padding: "0 0.06em" }}>
            Kita
          </span>
        </Mark>
      </KHeadline>
    </div>
  );
};

// =============== 3 ===============
const YEAR_PX = 840 / 127;
const S3: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s3;
  const frame = useClock();
  const { fps } = useVideoConfig();
  const jpP = progress(frame, b.y24 + 8, b.y24 + 8 + Math.round(0.35 * fps));
  const eu = progress(frame, b.eropa, b.puluhan + Math.round(0.5 * fps));
  const eu2 = progress(frame, b.seratus, b.sama, (x) => x);
  return (
    <Camera id="s3" zoom={0.035}>
      <SheetBg seed={5} />
      <Piece
        at={0}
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
      <Strip
        at={s + 4}
        rotate={-1.5}
        seed={41}
        left={70}
        top={200}
        width={940}
        height={170}
      >
        <T size={96} lh={1.1} style={{ marginTop: 24 }}>
          <Jp text="[高齢化|こうれいか]の" />
          <Mark at={b.cepat} color={O} top="8%" bottom="2%">
            <span style={{ color: frame >= b.cepat + 3 ? W : INK }}>
              スピード
            </span>
          </Mark>
        </T>
      </Strip>
      <Strip
        at={b.y1970}
        enter="left"
        rotate={-3}
        seed={42}
        left={80}
        top={440}
        width={250}
        height={96}
        color={INK}
        pad="0"
      >
        <KHeadline size={64} color={KOLASE.paper}>
          1970
        </KHeadline>
      </Strip>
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
      <Strip
        at={b.y24 + 10}
        enter="left"
        rotate={2.5}
        seed={44}
        left={80}
        top={895}
        width={250}
        height={96}
        color={INK}
        pad="0"
      >
        <KHeadline size={64} color={KOLASE.paper}>
          1994
        </KHeadline>
      </Strip>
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
      <HandArrow
        at={b.y24 + 8}
        x1={680}
        y1={820}
        x2={250}
        y2={730}
        bend={-60}
        width={7}
      />
      <Piece
        at={b.y24 + 6}
        enter="pop"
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
          <T size={46} color={OD} lh={1.1}>
            Jepang: 24 tahun
          </T>
          <div style={{ marginTop: 6 }}>
            <Bar w={24 * YEAR_PX} h={56} color={O} p={jpP} />
          </div>
          <div style={{ height: 14 }} />
          <T size={46} lh={1.1} style={{ opacity: frame >= b.eropa ? 1 : 0 }}>
            Eropa: 40–127 tahun
          </T>
          <div style={{ position: "relative", height: 62, marginTop: 6 }}>
            <Bar w={40 * YEAR_PX} h={56} color={KOLASE.grey} p={eu} />
            <div style={{ position: "absolute", left: 40 * YEAR_PX, top: 0 }}>
              <Bar
                w={87 * YEAR_PX}
                h={56}
                color={KOLASE.greyLight}
                p={eu2}
                seed={2}
              >
                <svg
                  width="100%"
                  height="100%"
                  style={{ position: "absolute", inset: 0, opacity: 0.18 }}
                >
                  <rect width="100%" height="100%" fill="url(#kl-hatch)" />
                </svg>
              </Bar>
            </div>
          </div>
        </TornPaper>
      </Piece>
    </Camera>
  );
};

// =============== 4 · 29,6% ===============
const S4: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s4;
  const { fps } = useVideoConfig();
  return (
    <Camera id="s4">
      <SheetBg seed={1} />
      <Piece
        at={s + 2}
        enter="right"
        rotate={3}
        seed={60}
        wiggleAmp={0.5}
        style={{ left: 400, top: 190 }}
      >
        <PhotoCutout
          src="dok01/foto/tokyo_aerial.jpg"
          srcWidth={1080}
          srcHeight={720}
          width={600}
          height={400}
          crop={{ x: 120, y: 140, w: 870, h: 580 }}
          seed={2}
        />
      </Piece>
      <Strip
        at={b.s4sept}
        rotate={-4}
        seed={61}
        left={60}
        top={250}
        width={420}
        height={150}
        color={INK}
        fiber
      >
        <T size={70} color={KOLASE.paper} lh={1.3} style={{ marginTop: 18 }}>
          <Jp text="2026[年|ねん]9[月|がつ]" />
        </T>
      </Strip>
      <Strip
        at={b.s4angka}
        rotate={1}
        seed={62}
        left={50}
        top={620}
        width={980}
        height={330}
        column
        pad="10px 30px"
      >
        <T size={74} lh={1.5}>
          <Jp text="65[歳|さい][以上|いじょう]＝" />
        </T>
        <T size={200} color={O} lh={1} style={{ letterSpacing: "-0.05em" }}>
          <CountUp
            at={b.s4p - 4}
            frames={Math.round(1.1 * fps)}
            from={0.1}
            to={29.6}
            decimals={1}
            format={(v) => idNum(v, 1)}
          />
          %
        </T>
      </Strip>
      {Array.from({ length: 10 }).map((_, i) => {
        const row = Math.floor(i / 5);
        const x = 130 + (i % 5) * 165 + (row ? 40 : 0);
        const y = row ? 1105 : 975;
        return (
          <React.Fragment key={i}>
            <Piece
              at={b.s4hampir + i}
              enter="pop"
              rotate={(i % 3) - 1}
              seed={70 + i}
              wiggleAmp={0.5}
              style={{ left: x, top: y }}
            >
              <Sticker small>
                <PersonSil height={110} color={KOLASE.grey} />
              </Sticker>
            </Piece>
            {i < 3 && (
              <Piece
                at={b.s4tiga + i * 5}
                enter="drop"
                rotate={-3}
                seed={80 + i}
                damping={10}
                style={{ left: x, top: y }}
              >
                <Sticker small>
                  <PersonSil height={110} color={O} />
                </Sticker>
              </Piece>
            )}
          </React.Fragment>
        );
      })}
      <Strip
        at={b.s4hampir}
        enter="pop"
        rotate={-1}
        seed={63}
        left={60}
        top={1232}
        width={960}
        height={110}
        color={INK}
      >
        <KHeadline size={60} color={KOLASE.paper}>
          Hampir{" "}
          <Mark at={b.s4tiga} color={O} top="4%" bottom="0%">
            <span style={{ color: W }}>3 dari 10</span>
          </Mark>{" "}
          orang
        </KHeadline>
      </Strip>
    </Camera>
  );
};

// =============== 5 · 老老介護 ===============
const S5: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s5;
  const frame = useClock();
  const shrink = interpolate(
    progress(frame, b.s5kecil, b.s5kecil + 14),
    [0, 1],
    [1, 0.68],
  );
  const leave = progress(frame, b.s5anak, b.s5anak + 18, (x) => x * x);
  return (
    <Camera id="s5">
      <SheetBg seed={4} />
      <Strip
        at={s + 4}
        rotate={-2}
        seed={90}
        left={70}
        top={205}
        width={620}
        height={200}
        color={O}
        fiber
        dots={OD}
        texture="none"
      >
        <T size={100} color={W} lh={1.1} style={{ marginTop: 28 }}>
          <Jp text="[家族|かぞく]の[介護|かいご]" />
        </T>
      </Strip>
      <Piece
        at={b.s5kel}
        enter="drop"
        rotate={-2}
        seed={91}
        style={{ left: 110, top: 440 }}
      >
        <div style={{ scale: String(shrink), transformOrigin: "0% 100%" }}>
          <Sticker>
            <HouseIcon width={380} />
          </Sticker>
        </div>
      </Piece>
      {leave < 1 && (
        <Piece
          at={b.s5kel + 6}
          enter="pop"
          rotate={3}
          seed={92}
          style={{ left: 560 + leave * 600, top: 640 }}
        >
          <Sticker small>
            <PersonSil height={150} color={KOLASE.inkSoft} />
          </Sticker>
        </Piece>
      )}
      <Piece
        at={b.s5tua}
        enter="pop"
        rotate={-4}
        seed={93}
        style={{ left: 520, top: 470 }}
      >
        <Sticker>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <ElderSil height={320} />
            <div style={{ marginLeft: -24 }}>
              <ElderSil height={300} flip color={KOLASE.inkSoft} />
            </div>
          </div>
        </Sticker>
      </Piece>
      <Strip
        at={b.s5rumah}
        rotate={-2}
        seed={94}
        left={80}
        top={840}
        width={560}
        height={160}
        color={INK}
        fiber
      >
        <T size={84} color={W} lh={1.1} style={{ marginTop: 26 }}>
          <Jp text="[老老介護|ろうろうかいご]" />
        </T>
      </Strip>
      <Piece
        at={b.s5p60}
        enter="pop"
        rotate={8}
        seed={95}
        style={{ left: 700, top: 820 }}
      >
        <TornCircle size={220} color={O} dotColor={OD} seed={2}>
          <span style={{ fontSize: 64 }}>60%+</span>
        </TornCircle>
      </Piece>
      <Strip
        at={b.s5p60}
        enter="pop"
        rotate={1}
        seed={96}
        left={50}
        top={1090}
        width={980}
        height={220}
      >
        <T size={64} lh={1.7} style={{ marginTop: 10 }}>
          <Mark at={b.s5p60 + 4} top="38%">
            <Jp text="60%[以上|いじょう]" />
          </Mark>
          <Jp text="が65[歳|さい][以上|いじょう]" />
          <Mark at={b.s5sama} top="38%">
            <Jp text="[同士|どうし]" />
          </Mark>
        </T>
      </Strip>
    </Camera>
  );
};

// =============== 6 · 介護保険 ===============
const S6: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s6;
  const frame = useClock();
  const hands = [130, 290, 450];
  const jarX = 610;
  const jarTop = 930;
  const fill = interpolate(frame, [b.s6bayar + 10, b.s6bayar + 40], [0, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Camera id="s6">
      <SheetBg seed={2} />
      <Piece
        at={s + 2}
        enter="left"
        rotate={-4}
        seed={100}
        wiggleAmp={0.5}
        style={{ left: 60, top: 220 }}
      >
        <PhotoCutout
          src="dok01/foto/kalender.jpg"
          srcWidth={1080}
          srcHeight={1620}
          width={470}
          height={380}
          crop={{ x: 60, y: 430, w: 1000, h: 808 }}
          seed={4}
        />
      </Piece>
      <Piece
        at={b.s6kel}
        enter="drop"
        rotate={-3}
        seed={105}
        exitAt={b.s6april - 6}
        style={{ left: 600, top: 260 }}
      >
        <Sticker>
          <FamilySil width={300} />
        </Sticker>
      </Piece>
      <Piece
        at={b.s6april}
        enter="drop"
        rotate={5}
        seed={101}
        damping={9}
        style={{ left: 560, top: 215 }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          seed={1}
          style={{ width: 420, height: 390 }}
        >
          <div
            style={{
              background: O,
              height: 112,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              paddingBottom: 6,
            }}
          >
            <T size={72} color={W} lh={1.2}>
              <Jp text="2000[年|ねん]" />
            </T>
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <T size={140} lh={1} style={{ marginTop: 62 }}>
              <Jp text="4[月|がつ]" />
            </T>
          </div>
        </TornPaper>
        <Tape width={130} rotate={-30} style={{ left: -40, top: -6 }} />
      </Piece>
      <Strip
        at={b.s6hoken}
        rotate={-1.5}
        seed={102}
        left={60}
        top={630}
        width={960}
        height={170}
        color={OD}
        fiber
        dots={INK}
        texture="none"
      >
        <T size={88} color={W} lh={1.1} style={{ marginTop: 26 }}>
          <Jp text="[介護保険|かいごほけん]スタート" />
        </T>
      </Strip>
      {hands.map((x, i) => (
        <Piece
          key={i}
          at={b.s6semua + i * 4}
          enter="down"
          rotate={-8 + i * 4}
          seed={110 + i}
          style={{ left: x, top: 850 }}
        >
          <Sticker small>
            <SmallHand size={120} />
          </Sticker>
        </Piece>
      ))}
      {hands.map((x, i) => {
        const a = b.s6bayar + i * 8;
        const p = progress(frame, a, a + 14, (t) => t);
        if (p <= 0 || p >= 1) return null;
        const sx = x + 30;
        const sy = 960;
        const ex = jarX + 110;
        const ey = jarTop + 30;
        const cx = sx + (ex - sx) * p;
        const cy = sy + (ey - sy) * p - Math.sin(p * Math.PI) * 120;
        return (
          <div
            key={`c${i}`}
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              rotate: `${p * 300}deg`,
            }}
          >
            <Coin size={64} />
          </div>
        );
      })}
      <Piece
        at={b.s6semua}
        enter="pop"
        rotate={2}
        seed={115}
        style={{ left: jarX, top: jarTop }}
      >
        <Sticker>
          <JarIcon width={290} fill={fill} />
        </Sticker>
      </Piece>
      <Piece
        at={b.s6bersama - 4}
        enter="drop"
        rotate={-3}
        seed={116}
        damping={9}
        style={{ left: jarX + 60, top: jarTop - 150 }}
      >
        <Sticker small>
          <HouseIcon width={170} />
        </Sticker>
      </Piece>
      <Strip
        at={b.s6y40}
        enter="pop"
        rotate={-1}
        seed={117}
        left={50}
        top={1220}
        width={980}
        height={120}
      >
        <T size={58} lh={1.6} style={{ marginTop: 14 }}>
          <Mark at={b.s6y40 + 3} top="38%">
            <Jp text="40[歳|さい][以上|いじょう]" />
          </Mark>
          <Jp text="がみんなで[支|ささ]える" />
        </T>
      </Strip>
    </Camera>
  );
};

// =============== 7 · 必要数 ===============
const BASE = 1190; // bar bottom (px)
const PX_PER_MAN = 1.95;
const S7: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s7;
  const frame = useClock();
  const bars = [
    { x: 110, v: 215, year: "2022", color: KOLASE.grey, at: b.s7pem },
    { x: 410, v: 240, year: "2026", color: O, at: b.s7j24 },
    { x: 710, v: 272, year: "2040", color: O, at: b.s7j272 },
  ];
  const hi = progress(frame, b.s7k570, b.s7k570 + 12);
  return (
    <Camera id="s7">
      <SheetBg seed={3} />
      <Strip
        at={s + 4}
        rotate={-1.5}
        seed={120}
        left={60}
        top={200}
        width={960}
        height={180}
        color={INK}
        fiber
      >
        <T size={84} color={W} lh={1.1} style={{ marginTop: 26 }}>
          <Jp text="[介護職員|かいごしょくいん]の[必要数|ひつようすう]" />
        </T>
      </Strip>
      <Piece
        at={s + 8}
        enter="pop"
        rotate={0.6}
        seed={121}
        wiggleAmp={0.3}
        style={{ left: 40, top: 410 }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          texture="grid"
          seed={3}
          style={{ width: 1000, height: 925 }}
        />
      </Piece>
      {bars.map((bar, i) => {
        const p = progress(frame, bar.at, bar.at + 24);
        const h = bar.v * PX_PER_MAN;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: bar.x,
                top: BASE - h,
                width: 210,
                height: h,
                display: "flex",
                alignItems: "flex-end",
              }}
            >
              <Bar vertical w={210} h={h} color={bar.color} p={p} seed={i + 1}>
                {i === 0 && p > 0.8 && (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: 26,
                      textAlign: "center",
                    }}
                  >
                    <T size={52} color={W} lh={1.5}>
                      <Jp text="[実績|じっせき]" />
                    </T>
                    <T size={34} color={W} lh={1.1}>
                      (sekarang)
                    </T>
                  </div>
                )}
                {i === 2 && hi > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: 0,
                      height: (272 - 215) * PX_PER_MAN * hi,
                      background: OD,
                      filter: "url(#kl-torn-5)",
                    }}
                  >
                    <svg
                      width="100%"
                      height="100%"
                      style={{ position: "absolute", inset: 0, opacity: 0.25 }}
                    >
                      <rect width="100%" height="100%" fill="url(#kl-hatch)" />
                    </svg>
                  </div>
                )}
              </Bar>
            </div>
            {p > 0.6 && (
              <div
                style={{
                  position: "absolute",
                  left: bar.x - 30,
                  width: 270,
                  top: BASE - h - 96,
                  textAlign: "center",
                }}
              >
                <T size={54} lh={1.5} color={i === 0 ? INK : OD}>
                  <Jp text={`${bar.v}[万人|まんにん]`} />
                </T>
              </div>
            )}
            {p > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: bar.x - 30,
                  width: 270,
                  top: BASE + 10,
                  textAlign: "center",
                }}
              >
                <T size={44} lh={1.6}>
                  <Jp text={`${bar.year}[年度|ねんど]`} />
                </T>
              </div>
            )}
            {i > 0 && p > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: bar.x - 66,
                  top: BASE - 140,
                }}
              >
                <T size={54} lh={1} color={INK}>
                  →
                </T>
              </div>
            )}
          </React.Fragment>
        );
      })}
      {hi > 0 && (
        <div
          style={{
            position: "absolute",
            left: 110,
            width: 810 * hi,
            top: BASE - 215 * PX_PER_MAN - 3,
            borderTop: `6px dashed ${INK}`,
            opacity: 0.6,
          }}
        />
      )}
      <Piece
        at={b.s7k570}
        enter="pop"
        rotate={-6}
        seed={122}
        style={{ left: 105, top: 425 }}
      >
        <TornCircle size={230} color={OD} dotColor={INK} seed={4}>
          <span
            style={{
              fontSize: 50,
              marginTop: 18,
              textAlign: "center",
              lineHeight: 1.2,
            }}
          >
            <Jp text="+57[万人|まんにん]" />
          </span>
        </TornCircle>
      </Piece>
      <HandArrow
        at={b.s7k570 + 8}
        x1={335}
        y1={560}
        x2={700}
        y2={705}
        bend={-50}
        width={7}
      />
    </Camera>
  );
};

// =============== 8 · EPA 2008 ===============
const MAP8 = { left: 40, top: 540, padX: 50, padY: 40 };
const S8: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s8;
  const frame = useClock();
  const { fps } = useVideoConfig();
  const route = progress(
    frame,
    b.s8berangkat,
    b.s8berangkat + Math.round(1.8 * fps),
    (x) => x,
  );
  const pt = routePoint(Math.min(route, 1));
  return (
    <Camera id="s8">
      <SheetBg seed={5} />
      <Piece
        at={s + 2}
        enter="right"
        rotate={4}
        seed={130}
        wiggleAmp={0.5}
        style={{ left: 590, top: 200 }}
      >
        <PhotoCutout
          src="dok01/foto/pesawat.jpg"
          srcWidth={1080}
          srcHeight={1920}
          width={400}
          height={290}
          crop={{ x: 200, y: 880, w: 680, h: 493 }}
          seed={5}
        />
      </Piece>
      <Strip
        at={b.s8agustus}
        rotate={-3}
        seed={131}
        left={60}
        top={230}
        width={500}
        height={160}
        color={INK}
        fiber
      >
        <T size={82} color={KOLASE.paper} lh={1.1} style={{ marginTop: 26 }}>
          <Jp text="2008[年|ねん]8[月|がつ]" />
        </T>
      </Strip>
      <Piece
        at={s + 8}
        enter="left"
        rotate={-1}
        seed={132}
        wiggleAmp={0.3}
        style={{ left: MAP8.left, top: MAP8.top }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          texture="grid"
          seed={2}
          style={{ width: 1000, height: 570 }}
          contentStyle={{ padding: `${MAP8.padY}px ${MAP8.padX}px` }}
        >
          <AsiaRoute width={900} p={route} />
        </TornPaper>
      </Piece>
      {route > 0 && (
        <div
          style={{
            position: "absolute",
            left: MAP8.left + MAP8.padX + pt.x - 45,
            top: MAP8.top + MAP8.padY + pt.y - 45,
            rotate: `${pt.angle}deg`,
          }}
        >
          <Sticker small>
            <PlaneIcon size={90} color={OD} />
          </Sticker>
        </div>
      )}
      <Strip
        at={b.s8epa}
        rotate={3}
        seed={133}
        left={560}
        top={950}
        width={430}
        height={150}
        color={O}
        fiber
        dots={OD}
        texture="none"
      >
        <T size={70} color={W} lh={1.1} style={{ marginTop: 22 }}>
          <Jp text="EPA [第|だい]1[陣|じん]" />
        </T>
      </Strip>
      <Piece
        at={b.s8calon}
        enter="drop"
        rotate={-8}
        seed={134}
        style={{ left: 80, top: 580 }}
      >
        <Sticker small>
          <Suitcase width={150} />
        </Sticker>
      </Piece>
      <Piece
        at={b.s8calon + 8}
        enter="drop"
        rotate={6}
        seed={135}
        style={{ left: 250, top: 600 }}
      >
        <Sticker small>
          <BookIcon width={150} />
        </Sticker>
      </Piece>
      <Strip
        at={b.s8target}
        enter="pop"
        rotate={-1}
        seed={136}
        left={50}
        top={1150}
        width={980}
        height={180}
      >
        <T size={74} lh={1.5} style={{ marginTop: 12 }}>
          <Jp text="[目標|もくひょう]：" />
          <Mark at={b.s8fuku} top="38%">
            <Jp text="[介護福祉士|かいごふくしし][合格|ごうかく]" />
          </Mark>
        </T>
      </Strip>
    </Camera>
  );
};

// =============== 9 · pintu ===============
const DOORS = [
  { year: "2008", label: "EPA", key: "open1" },
  {
    year: "2017",
    label: "[在留資格|ざいりゅうしかく]\n「[介護|かいご]」",
    key: "s9status",
  },
  { year: "2017", label: "[技能実習|ぎのうじっしゅう]", key: "s9ginou" },
  { year: "2019", label: "[特定技能|とくていぎのう]", key: "s9tokutei" },
];
const S9: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s9;
  const frame = useClock();
  const { fps } = useVideoConfig();
  const pulse80 = usePulse(b.s9k80, 0.18);
  const openAt: Record<string, number> = {
    open1: s + 14,
    s9status: b.s9status,
    s9ginou: b.s9ginou,
    s9tokutei: b.s9tokutei,
  };
  return (
    <Camera id="s9" zoom={0.03}>
      <SheetBg seed={0} />
      <Strip
        at={s + 4}
        rotate={-1}
        seed={140}
        left={50}
        top={195}
        width={980}
        height={310}
        column
        pad="14px 20px"
      >
        <T size={50} lh={1.7}>
          <Jp text="インドネシア[人|じん][介護福祉士候補者|かいごふくししこうほしゃ]" />
        </T>
        <T size={116} color={O} lh={1.3} style={{ letterSpacing: "-0.04em" }}>
          <CountUp
            at={s + 4}
            frames={Math.max(1, b.s9n + Math.round(0.4 * fps) - (s + 4))}
            from={1000}
            to={3700}
            format={(v) => idNum(Math.round(v / 100) * 100)}
          />
          <span style={{ fontSize: 76 }}>
            <Jp text="[人|にん][以上|いじょう]" />
          </span>
        </T>
      </Strip>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 100,
          top: 830,
          height: 7,
          background: INK,
          opacity: 0.75,
          borderRadius: 4,
        }}
      />
      {DOORS.map((d, i) => {
        const o = progress(frame, openAt[d.key], openAt[d.key] + 14);
        return (
          <Piece
            key={i}
            at={s + 8 + i * 3}
            enter="pop"
            rotate={[-2, 1, -1, 2][i]}
            seed={141 + i}
            wiggleAmp={0.4}
            style={{ left: 70 + i * 228, top: 545 }}
          >
            <Door width={190} open={o} />
            <div style={{ width: 190, textAlign: "center", marginTop: 16 }}>
              <T size={44} lh={1.1} color={o > 0 ? OD : INK}>
                {d.year}
              </T>
              <T size={38} lh={1.6}>
                <Jp text={d.label} />
              </T>
            </div>
          </Piece>
        );
      })}
      <Strip
        at={b.s9tengah}
        enter="pop"
        rotate={1}
        seed={146}
        left={50}
        top={1040}
        width={980}
        height={290}
        column
        pad="10px 20px"
      >
        <T size={140} color={O} lh={1.3} style={{ letterSpacing: "-0.03em" }}>
          <span style={{ fontSize: 90 }}>
            <Jp text="[約|やく]" />
          </span>
          <span style={{ display: "inline-block", scale: String(pulse80) }}>
            8
          </span>
          <span style={{ fontSize: 90 }}>
            <Jp text="[万人|まんにん]" />
          </span>
        </T>
        <T size={44} lh={1.5}>
          <Jp text="（2026[年|ねん]6[月末|がつまつ]）" />
        </T>
      </Strip>
    </Camera>
  );
};

// =============== 10 · ujian ===============
const S10: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s10;
  const frame = useClock();
  const pAll = progress(frame, b.s10tingkat, b.s10p701 + 10);
  const pEpa = progress(frame, b.s10epa, b.s10p318 + 10);
  return (
    <Camera id="s10">
      <SheetBg seed={1} />
      <Strip
        at={s + 4}
        rotate={-1.5}
        seed={150}
        left={50}
        top={195}
        width={980}
        height={290}
        color={OD}
        fiber
        dots={INK}
        texture="none"
        column
        pad="10px 20px"
      >
        <T size={64} color={W} lh={1.6}>
          <Jp text="[第|だい]38[回|かい]" />
        </T>
        <T size={80} color={W} lh={1.5}>
          <Jp text="[介護福祉士国家試験|かいごふくししこっかしけん]" />
        </T>
      </Strip>
      <Piece
        at={b.s10epa - 6}
        enter="pop"
        rotate={0.8}
        seed={151}
        wiggleAmp={0.3}
        style={{ left: 40, top: 530 }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          texture="grid"
          seed={4}
          style={{ width: 1000, height: 390 }}
          contentStyle={{ padding: "18px 40px 0" }}
        >
          <T
            size={52}
            lh={1.6}
            style={{ opacity: frame >= b.s10tingkat ? 1 : 0 }}
          >
            <Jp text="[全受験者|ぜんじゅけんしゃ] 70,1%" />
          </T>
          <Bar w={701} h={60} color={KOLASE.grey} p={pAll} seed={2} />
          <div style={{ height: 18 }} />
          <T size={56} lh={1.2} color={OD}>
            EPA {frame >= b.s10p318 ? "31,8%" : ""}
          </T>
          <div style={{ marginTop: 8 }}>
            <Bar w={318} h={60} color={O} p={pEpa} seed={3} />
          </div>
        </TornPaper>
      </Piece>
      <Piece
        at={b.s10bahasa}
        enter="left"
        rotate={-5}
        seed={152}
        style={{ left: 60, top: 975 }}
      >
        <PhotoCutout
          src="dok01/foto/buku.jpg"
          srcWidth={1080}
          srcHeight={1620}
          width={400}
          height={320}
          crop={{ x: 200, y: 820, w: 700, h: 560 }}
          seed={1}
        />
      </Piece>
      <Piece
        at={b.s10istilah}
        enter="right"
        rotate={4}
        seed={153}
        style={{ left: 470, top: 960 }}
      >
        <PhotoCutout
          src="dok01/foto/catatan.jpg"
          srcWidth={1080}
          srcHeight={608}
          width={420}
          height={330}
          crop={{ x: 0, y: 0, w: 774, h: 608 }}
          seed={2}
        />
      </Piece>
      <Piece
        at={b.s10kanji}
        enter="drop"
        rotate={-8}
        seed={154}
        style={{ left: 330, top: 1170 }}
      >
        <Sticker small>
          <BookIcon width={170} />
        </Sticker>
      </Piece>
      <Piece
        at={b.s10shift}
        enter="pop"
        rotate={6}
        seed={155}
        style={{ left: 800, top: 1150 }}
      >
        <Sticker small>
          <ClockIcon size={150} />
        </Sticker>
      </Piece>
    </Camera>
  );
};

// =============== 11 · 資格 ===============
const S11: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s11;
  const frame = useClock();
  const cross = progress(frame, b.s11batas + 10, b.s11batas + 20);
  return (
    <Camera id="s11">
      <SheetBg seed={3} />
      <Piece
        at={s + 4}
        enter="drop"
        rotate={-4}
        seed={160}
        exitAt={b.s11dengan}
        style={{ left: 390, top: 220 }}
      >
        <Sticker>
          <ExamSheet width={300} />
        </Sticker>
      </Piece>
      <Piece
        at={b.s11dengan + 8}
        enter="pop"
        rotate={-3}
        seed={161}
        damping={9}
        style={{ left: 300, top: 250 }}
      >
        <div style={{ filter: "drop-shadow(0 0 40px rgba(232,89,12,0.75))" }}>
          <TornPaper
            color={O}
            fiber
            dots={OD}
            texture="none"
            seed={2}
            style={{ width: 480, height: 310 }}
            contentStyle={{
              height: 310,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <T size={150} color={W} lh={1.3} style={{ marginTop: 20 }}>
              <Jp text="[資格|しかく]" />
            </T>
          </TornPaper>
        </div>
      </Piece>
      <Strip
        at={b.s11fuku}
        rotate={-1}
        seed={162}
        left={50}
        top={605}
        width={980}
        height={170}
      >
        <T size={76} lh={1.1} style={{ marginTop: 24 }}>
          <Jp text="[介護福祉士|かいごふくしし]＝" />
          <Mark at={b.s11fuku + 4} top="38%">
            <Jp text="[国家資格|こっかしかく]" />
          </Mark>
        </T>
      </Strip>
      <Strip
        at={b.s11status}
        rotate={2}
        seed={163}
        left={150}
        top={795}
        width={780}
        height={150}
        color={INK}
        fiber
      >
        <T size={72} color={KOLASE.paper} lh={1.1} style={{ marginTop: 24 }}>
          <Jp text="[在留資格|ざいりゅうしかく]「[介護|かいご]」" />
        </T>
      </Strip>
      <Piece
        at={b.s11batas}
        enter="drop"
        rotate={-6}
        seed={164}
        style={{ left: 120, top: 965 }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Sticker small>
            <Hourglass height={190} />
          </Sticker>
          <TornPaper
            color={KOLASE.paperLight}
            seed={3}
            style={{ width: 230, height: 96 }}
            contentStyle={{
              height: 96,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <T size={52} lh={1}>
              5 tahun
            </T>
          </TornPaper>
        </div>
        {cross > 0 && (
          <svg
            width={400}
            height={200}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              overflow: "visible",
            }}
          >
            <path
              d="M6 30 L130 170"
              stroke={OD}
              strokeWidth={11}
              strokeOpacity={0.9}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - Math.min(1, cross * 2)}
            />
            {cross > 0.5 && (
              <path
                d="M150 95 L385 95"
                stroke={OD}
                strokeWidth={8}
                strokeOpacity={0.9}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - (cross - 0.5) * 2}
              />
            )}
          </svg>
        )}
      </Piece>
      <Piece
        at={b.s11kel}
        enter="right"
        rotate={3}
        seed={165}
        style={{ left: 640, top: 960 }}
      >
        <Sticker>
          <FamilySil width={270} />
        </Sticker>
      </Piece>
      <Strip
        at={b.s11batas}
        enter="pop"
        rotate={-1}
        seed={166}
        left={50}
        top={1215}
        width={980}
        height={120}
      >
        <T size={54} lh={1.6} style={{ marginTop: 14 }}>
          <Jp text="[更新|こうしん]の[上限|じょうげん]なし・" />
          <Mark at={b.s11kel} top="38%">
            <Jp text="[家族|かぞく]もいっしょに" />
          </Mark>
        </T>
      </Strip>
    </Camera>
  );
};

// =============== 12 · penutup ===============
const S12: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.s12;
  return (
    <Camera id="s12">
      <SheetBg seed={0} />
      <Strip
        at={s + 4}
        rotate={-1.5}
        seed={170}
        left={50}
        top={210}
        width={980}
        height={190}
        color={O}
        fiber
        dots={OD}
        texture="none"
      >
        <T size={66} color={W} lh={1.1} style={{ marginTop: 22 }}>
          <Jp text="[日本|にほん]が[私|わたし]たちを[必要|ひつよう]としている" />
        </T>
      </Strip>
      <Piece
        at={s + 8}
        enter="pop"
        rotate={-1}
        seed={171}
        wiggleAmp={0.3}
        style={{ left: 40, top: 560 }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          texture="grid"
          seed={1}
          style={{ width: 1000, height: 480 }}
        />
      </Piece>
      <Piece
        at={s + 10}
        enter="pop"
        rotate={-2}
        seed={172}
        style={{ left: 90, top: 660 }}
      >
        <Sticker>
          <PersonSil height={300} color={KOLASE.grey} />
        </Sticker>
      </Piece>
      <Piece
        at={s + 12}
        enter="pop"
        rotate={2}
        seed={173}
        style={{ left: 330, top: 655 }}
      >
        <Sticker>
          <ElderSil height={310} />
        </Sticker>
      </Piece>
      <Piece
        at={s + 14}
        enter="pop"
        rotate={-1}
        seed={174}
        style={{ left: 780, top: 660 }}
      >
        <Sticker>
          <PersonSil height={300} color={KOLASE.grey} />
        </Sticker>
      </Piece>
      <Piece
        at={b.s12tapi}
        enter="drop"
        rotate={-3}
        seed={175}
        damping={10}
        style={{ left: 545, top: 650 }}
      >
        <Sticker>
          <PersonSil height={310} color={O} />
        </Sticker>
      </Piece>
      <Strip
        at={b.s12masa - 4}
        enter="drop"
        rotate={-1.5}
        seed={177}
        left={60}
        top={1080}
        width={960}
        height={230}
        color={INK}
        fiber
      >
        <KHeadline
          size={76}
          color={KOLASE.paper}
          align="center"
          lineHeight={1.05}
        >
          Membangun masa depan{" "}
          <Mark at={b.s12masa + 14} color={O} top="6%" bottom="2%">
            <span style={{ color: W }}>kita</span>
          </Mark>
        </KHeadline>
      </Strip>
      <Piece
        at={b.s12masa}
        enter="pop"
        rotate={6}
        seed={176}
        style={{ left: 470, top: 560 }}
      >
        <Sticker small>
          <svg width={110} height={100} viewBox="0 0 110 100">
            <path
              d="M55 92 C20 64 4 44 12 24 C20 6 46 8 55 28 C64 8 90 6 98 24 C106 44 90 64 55 92 Z"
              fill={OD}
            />
          </svg>
        </Sticker>
      </Piece>
    </Camera>
  );
};

// =============== CTA + logo ===============
const CTA_ITEMS = [
  { kind: "save" as const, label: "Simpan", key: "cta0" },
  { kind: "follow" as const, label: "Follow", key: "ctaFollow" },
  { kind: "comment" as const, label: "Komentar", key: "ctaTulis" },
];
const Cta: React.FC = () => {
  const tl = useTl();
  const b = tl.beat;
  const s = tl.sceneAt.cta;
  const ats: Record<string, number> = {
    cta0: s + 10,
    ctaFollow: b.ctaFollow,
    ctaTulis: b.ctaTulis,
  };
  return (
    <Camera id="cta" zoom={0.025}>
      <SheetBg seed={2} />
      <Piece
        at={0}
        enter="none"
        rotate={5}
        seed={180}
        wiggleAmp={0.4}
        style={{ left: 260, top: 180 }}
      >
        <TornPaper
          color={O}
          fiber
          dots={OD}
          texture="none"
          seed={4}
          style={{ width: 560, height: 380 }}
        />
      </Piece>
      <Piece
        at={0}
        enter="none"
        rotate={-2.5}
        seed={181}
        style={{ left: 190, top: 240 }}
      >
        <TornPaper
          color={KOLASE.paperLight}
          seed={1}
          style={{ width: 700, height: 250 }}
          contentStyle={{
            height: 250,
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
      {CTA_ITEMS.map((c, i) => (
        <Piece
          key={c.kind}
          at={ats[c.key]}
          enter="pop"
          rotate={[-4, 3, -2][i]}
          seed={182 + i}
          style={{ left: 80 + i * 310, top: 590 }}
        >
          <TornCircle
            size={230}
            color={KOLASE.paperLight}
            dotColor={KOLASE.paperDark}
            seed={i + 1}
          >
            <CtaIcon kind={c.kind} size={150} />
          </TornCircle>
          <div style={{ width: 230, textAlign: "center", marginTop: 14 }}>
            <KHeadline size={50} align="center" color={i === 1 ? OD : INK}>
              {c.label}
            </KHeadline>
          </div>
        </Piece>
      ))}
      <Strip
        at={b.ctaTulis}
        enter="pop"
        rotate={-1.5}
        seed={185}
        left={50}
        top={980}
        width={980}
        height={340}
        color={INK}
        fiber
        column
        pad="20px 30px"
      >
        <KHeadline
          size={78}
          color={KOLASE.paper}
          align="center"
          lineHeight={1.05}
        >
          Kenapa kamu memilih{" "}
          <Mark at={b.ctaKenapa + 18} color={O} top="6%" bottom="2%">
            <span style={{ color: W }}>kaigo</span>
          </Mark>
          ?
        </KHeadline>
        <div style={{ height: 18 }} />
        <KHeadline size={52} color={O} align="center">
          Tulis di komentar
        </KHeadline>
      </Strip>
    </Camera>
  );
};

export const FULL_SCENE_COMPONENTS: Record<FullSceneId, React.FC> = {
  s1: S1,
  s2: S2,
  s3: S3,
  s4: S4,
  s5: S5,
  s6: S6,
  s7: S7,
  s8: S8,
  s9: S9,
  s10: S10,
  s11: S11,
  s12: S12,
  cta: Cta,
};
