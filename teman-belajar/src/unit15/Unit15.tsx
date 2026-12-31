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
import { makeFinder } from "../components/materi/wordCaptions";
import { CLAY_BG, CLAY_EMPH, CLAY_SHADOW, CLAY_TXT_O, ClayDefs, LookCtx, RAISED, RAISED_SM, SUNKEN, clayFill, useLook } from "../components/materi/look";
import { ClayAvatar } from "../components/materi/ClayPerson";
import { Icon15, type Icon15Kind } from "./Icons15";
import {
  FPS,
  sitePause,
  TRANSITION,
  T_FRAMES,
  VO_OFFSET,
  buildTimeline,
  resolveCue,
  sequenceLayout,
  type Cue,
  type Finder,
  type Head as HeadSpec,
  type Item,
  type SceneSpec,
  type UnitProps,
  type UnitSpec,
} from "./engine";

export const O = BRAND.orange;
export const OD = BRAND.orangeDeep;
export const INK = BRAND.ink;
export const CREAM = "#FFF3EA";
export const GREY = "#B9ADA5";
/** Colours that depend on the look: small orange text darker in clay (contrast ≥ 4.5:1 on cream), pale surfaces
 *  yellow-cream instead of the flat pale orange (which reads pink on cream). Flat values unchanged. */
export const useTone = () => {
  const clay = useLook() === "clay";
  return {
    clay,
    /** orange for text < 44 px */
    od: clay ? CLAY_TXT_O : OD,
    /** big orange (≥ 44 px) stays O; below 44 px in clay → od */
    o: (size: number) => (clay && size < 44 ? CLAY_TXT_O : O),
    cream: clay ? CLAY_EMPH : CREAM,
  };
};

// ---------- scene context: cue → local frame ----------
type Ctx = { finder: Finder; sec: number; from: number; spec: UnitSpec };
const SceneCtx = createContext<Ctx | null>(null);
export const useSpec = () => useContext(SceneCtx)!.spec;
/** Local frame of a cue (searched from the scene start). No cue → the moment the scene is fully in. */
export const useCue = () => {
  const c = useContext(SceneCtx)!;
  return (cue?: Cue, after?: number) => {
    const sec = cue === undefined ? c.sec : resolveCue(c.finder, cue, after ?? c.sec);
    return Math.round(sec * FPS) - c.from;
  };
};
/** Seconds of a cue (for chaining). */
export const useCueSec = () => {
  const c = useContext(SceneCtx)!;
  return (cue: Cue, after?: number) => resolveCue(c.finder, cue, after ?? c.sec);
};

// ---------- layout helpers ----------
export const Box: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div style={{ position: "absolute", top, left: SAFE.left, width: SAFE_WIDTH, textAlign: "center", fontFamily: FONT, ...style }}>{children}</div>
);
export const Row: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 20, style }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap, ...style }}>{children}</div>
);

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
/** Plain crossfade without motion (scenes sharing the same heading/layout). */
const PlainFade: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({ children, presentationDirection, presentationProgress: p }) => (
  <AbsoluteFill style={{ opacity: presentationDirection === "entering" ? p : 1 - p }}>{children}</AbsoluteFill>
);
const plainFade = (): TransitionPresentation<Record<string, never>> => ({ component: PlainFade, props: {} });
/** Clay look: the old scene fades out completely before the new one fades in (no overlapping headings). */
const SeqFade: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({ children, presentationDirection, presentationProgress: p }) => {
  const k = presentationDirection === "entering" ? Math.min(1, Math.max(0, (p - 0.5) * 2)) : Math.min(1, Math.max(0, 1 - 2 * p));
  return (
    <AbsoluteFill style={presentationDirection === "entering" ? { opacity: k, translate: `0px ${(1 - k) * 40}px` } : { opacity: k }}>{children}</AbsoluteFill>
  );
};
const seqFade = (): TransitionPresentation<Record<string, never>> => ({ component: SeqFade, props: {} });

/** Scene heading: big JP + Indonesian under it. */
export const Head: React.FC<{ head: HeadSpec; top?: number }> = ({ head, top = 196 }) => {
  const cue = useCue();
  const t = useSpringAt((head.cue ? cue(head.cue) : cue()) - 6, 12);
  return (
    <Box top={top} style={rise(Math.max(0.3, t), 24)}>
      <div style={{ fontSize: head.size ?? 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
        <Jp text={head.jp} kanaColor={INK} />
      </div>
      {head.id && (
        <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: head.id.includes("[") ? 1.5 : 1.2, marginTop: -2 }}>
          <Jp text={head.id} kanaColor={INK} />
        </div>
      )}
    </Box>
  );
};

/** Height reserved for a Head (+30 px when the Indonesian line carries furigana, +20 px breathing room). */
const headH = (h?: HeadSpec) => (h ? (h.id ? 210 + (h.id.includes("[") ? 30 : 0) : 150) : 0);

/** Jp with "{…}" parts underlined in deep orange (e.g. 同行 vs 行動). */
export const JpU: React.FC<{ text: string; kanaColor?: string }> = ({ text, kanaColor = INK }) => {
  const { od } = useTone();
  return (
  <>
    {text.split(/(\{[^}]*\})/).map((p, i) =>
      p.startsWith("{") ? (
        <span key={i} style={{ textDecoration: `underline ${od}`, textDecorationThickness: "0.12em", textUnderlineOffset: "0.12em", color: od }}>
          <Jp text={p.slice(1, -1)} kanaColor={kanaColor} />
        </span>
      ) : (
        <Jp key={i} text={p} kanaColor={kanaColor} />
      ),
    )}
  </>
  );
};

/** JP line + Indonesian line (used in cards). */
export const TextPair: React.FC<{ jp?: string; id?: string; size?: number; idSize?: number; color?: string; align?: "left" | "center"; idLine?: number }> = ({
  jp,
  id,
  size = 54,
  idSize = 34,
  color = INK,
  align = "left",
  idLine,
}) => {
  const tone = useTone();
  return (
  <div style={{ textAlign: align }}>
    {jp && (
      <div style={{ fontSize: size, fontWeight: 900, color: color === O ? tone.o(size) : color, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <JpU text={jp} />
      </div>
    )}
    {id && (
      <div style={{ fontSize: idSize, fontWeight: 900, color: tone.od, lineHeight: idLine ?? (id.includes("[") ? 1.5 : 1.22) }}>
        <Jp text={id} kanaColor={INK} />
      </div>
    )}
  </div>
  );
};

// ---------- block: list of cards ----------
const ListCard: React.FC<{ item: Item; at: number; until: number; focus?: boolean; compactDone?: boolean }> = ({ item, at, until, focus, compactDone }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const t = useSpringAt(at - 5, 14);
  const active = frame >= at - 5 && frame < until - 5;
  const done = frame >= until - 5;
  const shrink = useSpringAt(until - 5, 200, 12);
  const showDetail = focus ? (active ? 1 : done ? 1 - shrink : 0) : 1;
  const detailT = useSpringAt(at + 4, 200, 14);
  const strikeAt = item.strike ? cue(item.strike.cue) : 1e9;
  const strike = useSpringAt(strikeAt - 2, 200, 14);
  const lit = focus ? active : !compactDone || !done;
  const { od } = useTone();
  return (
    <Card
      accent={lit ? O : undefined}
      style={{
        ...rise(t, 0, -60),
        display: "flex",
        alignItems: "center",
        gap: 22,
        padding: "12px 28px 16px",
        textAlign: "left",
        opacity: Math.min(1, t * 1.6) * (focus && done ? 0.75 : 1),
        position: "relative",
      }}
    >
      {item.num !== undefined && <NumBadge n={item.num} size={70} bg={lit ? O : GREY} />}
      {item.icon && <Icon15 kind={item.icon} size={focus && !active ? 72 : 124} dim={focus && done} />}
      <div style={{ flex: 1, minWidth: 0 }}>
        <TextPair jp={item.jp} id={focus && done ? undefined : item.id} size={(item.size ?? 54) * (focus && done ? 0.82 : 1)} />
        {item.detail && showDetail > 0.01 && (
          <div style={{ maxHeight: 260 * showDetail * detailT, overflow: "hidden", opacity: showDetail * detailT }}>
            {item.detail.map((l, i) => (
              <div key={i} style={{ marginTop: 6 }}>
                <TextPair jp={l.jp} id={l.id} size={40} idSize={28} />
              </div>
            ))}
          </div>
        )}
        {item.boxed && (
          <div style={{ display: "inline-block", marginTop: 8, border: `5px solid ${od}`, borderRadius: 18, padding: "2px 14px 6px", fontSize: 40, fontWeight: 900, color: od, lineHeight: 1.55, whiteSpace: "nowrap", opacity: detailT }}>
            <JpU text={item.boxed} kanaColor={INK} />
          </div>
        )}
        {item.strike && (
          <div style={{ display: "flex", gap: 14, marginTop: 8, position: "relative" }}>
            {item.strike.icons.map((s, i) => (
              <StrikeIcon key={i} s={s} at={s.cue ? cue(s.cue) : cue(item.strike!.at ?? item.cue)} />
            ))}
            <svg style={{ position: "absolute", left: -6, top: 0, overflow: "visible" }} width={1} height={1}>
              <line x1={0} y1={76} x2={item.strike.icons.length * 164 * strike} y2={76} stroke={OD} strokeWidth={10} strokeLinecap="round" opacity={strike > 0.02 ? 0.9 : 0} />
            </svg>
          </div>
        )}
      </div>
      {item.tag && (
        <div style={{ position: "absolute", top: -18, right: 22 }}>
          <Tag bg={OD} size={28}>
            <Jp text={item.tag} kanaColor="#FFFFFF" />
          </Tag>
        </div>
      )}
    </Card>
  );
};

const StrikeIcon: React.FC<{ s: { icon: Icon15Kind; jp: string; id: string }; at: number }> = ({ s, at }) => {
  const t = useSpringAt(at - 3, 12);
  const { od, cream } = useTone();
  return (
    <div style={{ ...popIn(t, 0.5), width: 150, textAlign: "center", background: cream, borderRadius: 22, padding: "6px 0 6px" }}>
      <Icon15 kind={s.icon} size={70} />
      <div style={{ fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text={s.jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 24, fontWeight: 900, color: od, lineHeight: 1.1 }}>{s.id}</div>
    </div>
  );
};

const ListBlock: React.FC<{ spec: Extract<SceneSpec, { kind: "list" }> }> = ({ spec }) => {
  const cue = useCue();
  const ats = spec.items.map((it) => cue(it.cue));
  return (
    <AbsoluteFill>
      {spec.head && <Head head={spec.head} />}
      <div
        style={{
          position: "absolute",
          top: spec.top ?? 196 + headH(spec.head),
          left: SAFE.left,
          width: SAFE_WIDTH,
          display: "flex",
          flexDirection: "column",
          gap: spec.gap ?? 30,
          fontFamily: FONT,
        }}
      >
        {spec.items.map((it, i) => (
          <ListCard key={i} item={it} at={ats[i]} until={spec.focus ? (ats[i + 1] ?? 1e9) : 1e9} focus={spec.focus} compactDone={spec.compactDone} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- block: tree (root + branches) ----------
const TreeBlock: React.FC<{ spec: Extract<SceneSpec, { kind: "tree" }> }> = ({ spec }) => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const top = 196 + headH(spec.head);
  const rootT = useSpringAt(cue(spec.root.cue) - 6, 14);
  const ats = spec.branches.map((b) => cue(b.cue));
  return (
    <AbsoluteFill>
      {spec.head && <Head head={spec.head} />}
      <Box top={top} style={popIn(Math.max(0.3, rootT), 0.8)}>
        <Card accent={O} style={{ display: "inline-flex", alignItems: "center", gap: 18, padding: "6px 34px 12px", background: O }}>
          {spec.root.icon && <Icon15 kind={spec.root.icon} size={84} />}
          <div style={{ fontSize: spec.root.size ?? 62, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.5, whiteSpace: "nowrap" }}>
            <Jp text={spec.root.jp} kanaColor="#FFFFFF" />
            {spec.root.id && <div style={{ fontSize: 30, lineHeight: 1.1 }}>{spec.root.id}</div>}
          </div>
        </Card>
      </Box>
      <div style={{ position: "absolute", top: top + 190, left: SAFE.left + 20, width: SAFE_WIDTH - 20, display: "flex", flexDirection: "column", gap: 24, fontFamily: FONT }}>
        <div style={{ position: "absolute", left: 18, top: -40, width: 8, height: `calc(100% - 40px)`, background: O, borderRadius: 4, opacity: rootT }} />
        {spec.branches.map((b, i) => {
          const t = interpolate(frame, [ats[i] - 6, ats[i] + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", ...rise(t, 0, -40) }}>
              <div style={{ width: 60, height: 8, background: O, marginLeft: 22, borderRadius: 4 }} />
              <Card
                accent={b.big ? O : "#F3DFD0"}
                style={{ display: "flex", alignItems: "center", gap: 16, padding: b.big ? "6px 24px 10px" : "2px 22px 6px", flex: 1, textAlign: "left", background: b.big ? "#FFFFFF" : "#FFFBF7" }}
              >
                {b.icon && <Icon15 kind={b.icon} size={b.big ? 108 : 84} />}
                <TextPair jp={b.jp} id={b.id} size={b.size ?? (b.big ? 60 : 48)} idSize={b.big ? 32 : 28} />
              </Card>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- block: two columns ----------
const SplitBlock: React.FC<{ spec: Extract<SceneSpec, { kind: "split" }> }> = ({ spec }) => {
  const cue = useCue();
  const top = spec.top ?? 196 + headH(spec.head);
  const colW = (SAFE_WIDTH - 24) / 2;
  return (
    <AbsoluteFill>
      {spec.head && <Head head={spec.head} />}
      <div style={{ position: "absolute", top, left: SAFE.left, width: SAFE_WIDTH, display: "flex", gap: 24, fontFamily: FONT, alignItems: "stretch" }}>
        {spec.cols.map((c, i) => (
          <SplitCol key={i} c={c} at={cue(c.cue)} w={colW} />
        ))}
      </div>
      {spec.vs && (
        <div style={{ position: "absolute", top: top + 40, left: SAFE.left + SAFE_WIDTH / 2 - 40, width: 80, textAlign: "center" }}>
          <Tag bg={INK} size={34}>
            {spec.vs}
          </Tag>
        </div>
      )}
    </AbsoluteFill>
  );
};
const SplitCol: React.FC<{ c: Extract<SceneSpec, { kind: "split" }>["cols"][number]; at: number; w: number }> = ({ c, at, w }) => {
  const cue = useCue();
  const t = useSpringAt(at - 6, 14);
  return (
    <Card accent={c.dim ? undefined : O} style={{ ...rise(t, 60), width: w, padding: "16px 18px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, boxSizing: "border-box" }}>
      {c.icon && <Icon15 kind={c.icon} size={150} />}
      <TextPair jp={c.jp} id={c.id} size={c.size ?? 56} idSize={32} align="center" color={c.dim ? INK : O} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10, alignSelf: "stretch", marginTop: 4 }}>
        {c.lines.map((l, i) => (
          <SplitLine key={i} l={l} at={l.cue ? cue(l.cue) : at} />
        ))}
      </div>
    </Card>
  );
};
const SplitLine: React.FC<{ l: Item; at: number }> = ({ l, at }) => {
  const t = useSpringAt(at - 4, 14);
  const { cream } = useTone();
  return (
    <div style={{ ...rise(t, 20), background: cream, borderRadius: 22, padding: "6px 14px 10px", display: "flex", alignItems: "center", gap: 10 }}>
      {l.icon && <Icon15 kind={l.icon} size={76} />}
      <TextPair jp={l.jp} id={l.id} size={l.size ?? 42} idSize={28} />
    </div>
  );
};

// ---------- block: icon row ----------
const IconRowBlock: React.FC<{ spec: Extract<SceneSpec, { kind: "iconRow" }> }> = ({ spec }) => {
  const cue = useCue();
  const top = 196 + headH(spec.head) + 30;
  const n = spec.items.length;
  const w = (SAFE_WIDTH - (n - 1) * 44) / n;
  const footT = useSpringAt(spec.foot ? cue(spec.foot.cue) - 6 : 1e9, 14);
  return (
    <AbsoluteFill>
      {spec.head && <Head head={spec.head} />}
      <div style={{ position: "absolute", top, left: SAFE.left, width: SAFE_WIDTH, display: "flex", gap: 44, fontFamily: FONT, alignItems: "flex-start" }}>
        {spec.items.map((it, i) => (
          <IconCell key={i} it={it} at={cue(it.cue)} w={w} />
        ))}
      </div>
      {spec.foot && (
        <Box top={top + 470} style={rise(footT, 30)}>
          <Card accent={OD} style={{ display: "inline-flex", alignItems: "center", gap: 18, padding: "8px 30px 12px" }}>
            {spec.foot.icon && <Icon15 kind={spec.foot.icon} size={80} />}
            <TextPair jp={spec.foot.jp} id={spec.foot.id} size={spec.foot.size ?? 44} />
          </Card>
        </Box>
      )}
    </AbsoluteFill>
  );
};
const IconCell: React.FC<{ it: Extract<SceneSpec, { kind: "iconRow" }>["items"][number]; at: number; w: number }> = ({ it, at, w }) => {
  const cue = useCue();
  const t = useSpringAt(at - 6, 12);
  const subT = useSpringAt(it.sub?.cue ? cue(it.sub.cue) - 4 : at + 6, 14);
  const { od, cream, clay } = useTone();
  return (
    <div style={{ ...popIn(t, 0.5), width: w, display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
      {it.plus && <div style={{ position: "absolute", left: -40, top: w / 2 - 38, fontSize: 40, fontWeight: 900, color: od }}>＋</div>}
      <div style={{ width: w - 8, height: w - 8, borderRadius: (w - 8) / 2, background: clay ? (it.plus ? CLAY_EMPH : CLAY_BG) : it.plus ? "#FFE6D3" : "#FFFFFF", border: `${clay ? 3 : 6}px solid ${O}`, ...(clay ? { boxShadow: RAISED } : {}), display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
        {it.icon && <Icon15 kind={it.icon} size={(w - 8) * 0.6} />}
      </div>
      <div style={{ fontSize: it.size ?? 54, fontWeight: 900, color: INK, lineHeight: 1.55, marginTop: 8, whiteSpace: "nowrap" }}>
        <Jp text={it.jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 32, fontWeight: 900, color: od, lineHeight: 1.15, textAlign: "center" }}>{it.id}</div>
      {it.sub && (
        <div style={{ ...rise(subT, 16), marginTop: 10, background: cream, borderRadius: 18, padding: "4px 10px 8px", textAlign: "center" }}>
          <div style={{ fontSize: 32, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text={it.sub.jp ?? ""} kanaColor={INK} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.15 }}>{it.sub.id}</div>
        </div>
      )}
    </div>
  );
};

// ---------- block: vertical flow ----------
const FlowBlock: React.FC<{ spec: Extract<SceneSpec, { kind: "flow" }> }> = ({ spec }) => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const ats = spec.steps.map((s) => cue(s.cue));
  const top = 196 + headH(spec.head);
  const n = spec.steps.length;
  const rowH = n > 6 ? 104 : 136;
  const arrowH = n > 6 ? 20 : 34;
  const brAt = spec.branch ? cue(spec.branch.cue) : 1e9;
  const br = useSpringAt(brAt - 6, 14);
  const subAt = spec.branch?.sub ? cue(spec.branch.sub.cue) : 1e9;
  const sub = useSpringAt(subAt - 6, 14);
  const stepW = spec.branch ? 520 : SAFE_WIDTH;
  return (
    <AbsoluteFill>
      {spec.head && <Head head={spec.head} />}
      <div style={{ position: "absolute", top, left: SAFE.left, width: stepW, fontFamily: FONT }}>
        {spec.steps.map((s, i) => {
          const active = frame >= ats[i] - 5 && (i === n - 1 || frame < ats[i + 1] - 5) && frame < brAt - 5;
          return <FlowStep key={i} s={s} at={ats[i]} active={active} h={rowH} arrow={i > 0 ? arrowH : 0} />;
        })}
      </div>
      {spec.steps.map((st, i) => {
        if (!st.detail) return null;
        const until = i === n - 1 ? 1e9 : ats[i + 1];
        const vis = frame >= ats[i] - 5 && frame < Math.min(until, brAt) - 5;
        if (!vis) return null;
        const y = top + i * (rowH + arrowH) + (i > 0 ? arrowH : 0);
        return <FlowNote key={i} lines={st.detail} at={ats[i]} y={y} x0={SAFE.left + stepW + 24} />;
      })}
      {spec.branch && (
        <BranchBox
          b={spec.branch}
          t={br}
          sub={sub}
          y={top + spec.branch.from * (rowH + arrowH) + arrowH * (spec.branch.from > 0 ? 1 : 0) + rowH / 2}
          x0={SAFE.left + stepW}
        />
      )}
    </AbsoluteFill>
  );
};
const FlowStep: React.FC<{ s: Item; at: number; active: boolean; h: number; arrow: number }> = ({ s, at, active, h, arrow }) => {
  const t = useSpringAt(at - 6, 14);
  const vis = Math.min(1, t * 1.6);
  return (
    <div style={{ opacity: vis }}>
      {arrow > 0 && (
        <svg width={60} height={arrow} style={{ display: "block", marginLeft: 50 }}>
          <path d={`M30 0 L30 ${arrow - 10}`} stroke={GREY} strokeWidth={7} />
          <path d={`M18 ${arrow - 14} L30 ${arrow} L42 ${arrow - 14} Z`} fill={GREY} />
        </svg>
      )}
      <div
        style={{
          ...rise(t, 0, -40),
          height: h,
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "0 20px",
          borderRadius: 30,
          background: active ? "#FFFFFF" : "#FFFBF7",
          border: `5px solid ${active ? O : "#F3DFD0"}`,
          boxShadow: active ? "0 10px 0 rgba(232,89,12,0.16)" : "none",
          scale: active ? "1.02" : "1",
        }}
      >
        {s.icon && <Icon15 kind={s.icon} size={h * 0.62} dim={!active} />}
        <TextPair jp={s.jp} id={s.id} size={s.size ?? (h > 120 ? 44 : 34)} idSize={h > 120 ? 28 : 24} color={active ? O : INK} />
      </div>
    </div>
  );
};
const FlowNote: React.FC<{ lines: { jp?: string; id?: string }[]; at: number; y: number; x0: number }> = ({ lines, at, y, x0 }) => {
  const t = useSpringAt(at + 2, 14);
  const { cream } = useTone();
  return (
    <div style={{ position: "absolute", left: x0, top: y - 40, width: SAFE.left + SAFE_WIDTH - x0, fontFamily: FONT, ...rise(t, 0, -30) }}>
      <Card accent={OD} style={{ padding: "8px 14px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
        {lines.map((l, i) => (
          <div key={i} style={{ background: i % 2 ? cream : "transparent", borderRadius: 16, padding: "2px 6px" }}>
            <TextPair jp={l.jp} id={l.id} size={30} idSize={22} />
          </div>
        ))}
      </Card>
    </div>
  );
};
const BranchBox: React.FC<{ b: NonNullable<Extract<SceneSpec, { kind: "flow" }>["branch"]>; t: number; sub: number; y: number; x0: number }> = ({ b, t, sub, y, x0 }) => {
  const w = SAFE.left + SAFE_WIDTH - x0 - 30;
  return (
    <>
      <svg style={{ position: "absolute", left: x0, top: y - 30, overflow: "visible" }} width={30} height={60}>
        <path d={`M0 30 L${24 * t} 30`} stroke={OD} strokeWidth={6} strokeDasharray="10 8" />
      </svg>
      <div style={{ position: "absolute", left: x0 + 30, top: y - 250, width: w, fontFamily: FONT, ...rise(t, 0, -30), textAlign: "center" }}>
        <Tag bg={OD} size={30}>
          <Jp text={b.label} kanaColor="#FFFFFF" />
        </Tag>
        <Card accent={O} style={{ marginTop: 8, padding: "8px 10px 12px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Icon15 kind={b.icon} size={70} />
          <TextPair jp={b.jp} id={b.id} size={34} idSize={24} align="center" color={O} />
        </Card>
        {b.sub && (
          <div style={{ ...rise(sub, 20), marginTop: 14, border: `4px dashed ${OD}`, borderRadius: 24, padding: "6px 8px 10px", background: "#FFFBF7" }}>
            <TextPair jp={b.sub.jp} id={b.sub.id} size={26} idSize={22} align="center" />
          </div>
        )}
      </div>
    </>
  );
};

const Block: React.FC<{ spec: SceneSpec }> = ({ spec }) => {
  switch (spec.kind) {
    case "list":
      return <ListBlock spec={spec} />;
    case "tree":
      return <TreeBlock spec={spec} />;
    case "split":
      return <SplitBlock spec={spec} />;
    case "iconRow":
      return <IconRowBlock spec={spec} />;
    case "flow":
      return <FlowBlock spec={spec} />;
    case "custom":
      return <spec.C />;
  }
};

// ---------- standard scenes ----------
const IconStrip: React.FC<{ icons: Icon15Kind[]; size: number; t?: number }> = ({ icons, size, t = 1 }) => (
  <Row gap={30}>
    {icons.map((k, i) => (
      <div key={i} style={popIn(Math.min(1, Math.max(0, t * 1.4 - i * 0.2)), 0.5)}>
        <Icon15 kind={k} size={size} />
      </div>
    ))}
  </Row>
);

const Cover: React.FC = () => {
  const s = useSpec();
  return (
    <AbsoluteFill>
      <Box top={206}>
        <Row gap={18}>
          <Tag bg={O} size={50}>
            #{s.num}
          </Tag>
          <Tag bg={INK} size={40}>
            Bagian {s.part}
          </Tag>
          <StarPill stars={s.stars} size={40} />
        </Row>
      </Box>
      <Box top={318} style={{ fontSize: 54, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={s.series} kanaColor={INK} />
      </Box>
      <Box top={470} style={{ fontSize: s.cover.size ?? 74, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={s.cover.jp} kanaColor={O} />
        {s.cover.note && <CoverNote text={s.cover.note} />}
      </Box>
      <Box top={860}>{s.cover.art ? <s.cover.art size={190} t={1} /> : <IconStrip icons={s.cover.icons} size={190} />}</Box>
      <Box top={1140} style={{ fontSize: 46, fontWeight: 900, color: O, lineHeight: 1.45 }}>
        <Jp text={s.cover.id} kanaColor={INK} />
      </Box>
    </AbsoluteFill>
  );
};

/** optional small data line under the cover text (videos from 82) */
const CoverNote: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ fontSize: 30, fontWeight: 800, color: "#6B5E57", lineHeight: 1.6, marginTop: 4 }}>
    <Jp text={text} kanaColor="#6B5E57" />
  </div>
);

const Hook: React.FC = () => {
  const s = useSpec();
  const t = useSpringAt(T_FRAMES - 4, 12);
  const q = useSpringAt(T_FRAMES + 6, 12);
  return (
    <AbsoluteFill>
      <Box top={250} style={{ fontSize: s.cover.size ?? 74, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap", ...popIn(Math.max(0.4, t), 0.85) }}>
        <Jp text={s.cover.jp} kanaColor={O} />
        {s.cover.note && <CoverNote text={s.cover.note} />}
      </Box>
      <Box top={640}>
        {s.cover.art ? <s.cover.art size={210} t={q} /> : <IconStrip icons={s.cover.icons} size={210} t={q} />}
      </Box>
      <Box top={970} style={{ ...rise(q, 20), fontSize: 46, fontWeight: 900, color: O, lineHeight: 1.45 }}>
        <Jp text={s.cover.id} kanaColor={INK} />
      </Box>
    </AbsoluteFill>
  );
};

const Title: React.FC = () => {
  const s = useSpec();
  const cue = useCue();
  const t0 = useSpringAt(cue() - 8, 12);
  const card = useSpringAt(cue(s.title.beats?.[0] ?? s.title.cue) + 6 - (s.title.cardLead ?? 0), 14);
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(Math.max(0.5, t0), 0.6)}>
        <Row gap={18}>
          <Tag bg={O} size={50}>
            Bagian {s.part}
          </Tag>
          <StarPill stars={s.stars} size={44} />
        </Row>
      </Box>
      <Box top={340} style={{ ...rise(Math.max(0.5, t0), 30), fontSize: 70, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={s.series} kanaColor={INK} />
      </Box>
      <Box top={480} style={{ ...rise(Math.max(0.5, t0), 20), fontSize: 40, fontWeight: 900, color: INK }}>
        {s.seriesId ?? "UU Dukungan Menyeluruh Penyandang Disabilitas"}
      </Box>
      <Box top={600}>
        <Card accent={O} style={{ ...rise(Math.max(0.35, card), 40), padding: "26px 44px 34px", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{ fontSize: s.title.size ?? 92, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text={s.title.jp} kanaColor={INK} />
          </div>
          <div style={{ fontSize: 46, fontWeight: 900, color: INK, whiteSpace: "pre-line" }}>{s.title.id}</div>
          <div style={{ marginTop: 14 }}>
            <IconStrip icons={s.title.icons} size={120} t={card} />
          </div>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

const Recap: React.FC = () => {
  const s = useSpec();
  const cue = useCue();
  const head = useSpringAt(cue() - 6, 12);
  const clay = useLook() === "clay";
  return (
    <AbsoluteFill>
      <Box top={200} style={popIn(head, 0.7)}>
        <Row gap={28} style={{ alignItems: "flex-end" }}>
          <span style={{ fontSize: 112, fontWeight: 900, color: O, lineHeight: 1.25 }}>
            <Jp text="[覚|おぼ]えよう" kanaColor={INK} />
          </span>
          <Tag bg={OD} size={50} style={{ marginBottom: 24 }}>
            INGAT!
          </Tag>
        </Row>
      </Box>
      <Box top={430}>
        <Card accent={O} style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: clay ? 20 : 16 }}>
          {s.recap.rows.map((r, i) => (
            <React.Fragment key={i}>
              {i > 0 && !clay && <div style={{ borderTop: "5px dashed #F3DFD0" }} />}
              <RecapRow n={i + 1} at={cue(r.cue) - (r.lead ?? 0)} jp={r.jp} id={r.id} size={r.size} numbersFirst={s.recap.numbersFirst} textIn={s.recap.textIn} />
            </React.Fragment>
          ))}
        </Card>
      </Box>
    </AbsoluteFill>
  );
};
const RecapRow: React.FC<{ n: number; at: number; jp: string; id: string; size?: number; numbersFirst?: boolean; textIn?: "fade" | "right" }> = ({ n, at, jp, id, size = 46, numbersFirst, textIn }) => {
  const t = useSpringAt(at - 3);
  const clay = useLook() === "clay";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, ...(numbersFirst ? {} : rise(t, 0, -70)), ...(clay ? { background: CLAY_BG, boxShadow: SUNKEN, borderRadius: 30, padding: "8px 16px 10px" } : {}) }}>
      <NumBadge n={n} size={68} bg={n % 2 === 0 ? OD : O} />
      <div style={{ textAlign: "left", ...(numbersFirst ? rise(t, 0, textIn === "fade" ? 0 : textIn === "right" ? 40 : -70) : {}) }}>
        <div style={{ fontSize: size, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 30, fontWeight: 900, color: clay ? CLAY_TXT_O : OD, lineHeight: 1.45, marginTop: 2 }}>
          <Jp text={id} kanaColor={INK} />
        </div>
      </div>
    </div>
  );
};

/** Answer state of an option: "right" = green frame + ✓; "dim" = grey colours (no red, no ✕, no opacity/filter). */
const GREEN = "#2F9E44";
const GREY_TXT = "#8F847C";
const Option: React.FC<{ t: number; letter: string; jp: string; id?: string; size?: number; state?: "right" | "dim" }> = ({ t, letter, jp, id, size = 56, state }) => {
  const { od } = useTone();
  return (
  <Card
    accent={state === "right" ? GREEN : state === "dim" ? "#DDD3CA" : O}
    style={{ ...rise(t, 0, 90), padding: "4px 26px 20px", display: "flex", alignItems: "center", gap: 20, textAlign: "left", ...(state ? { position: "relative" } : {}), ...(state === "right" ? { borderWidth: 9, margin: -4 } : {}) }}
  >
    <NumBadge n={letter} size={76} bg={state === "dim" ? GREY : state === "right" ? GREEN : O} />
    {state === "right" && <CheckBadge />}
    <div>
      <div style={{ fontSize: size, fontWeight: 900, color: state === "dim" ? GREY_TXT : INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <JpU text={jp} kanaColor={state === "dim" ? GREY_TXT : INK} />
      </div>
      {id && (
        <div style={{ fontSize: 32, fontWeight: 900, color: state === "dim" ? GREY_TXT : od, lineHeight: id.includes("[") ? 1.5 : 1.15 }}>
          <Jp text={id} kanaColor={state === "dim" ? GREY_TXT : INK} />
        </div>
      )}
    </div>
  </Card>
  );
};
const CheckBadge: React.FC = () => {
  const clay = useLook() === "clay";
  return (
    <div style={{ position: "absolute", right: -14, top: -24, width: 84, height: 84, borderRadius: 42, background: clay ? clayFill(GREEN) : GREEN, ...(clay ? { boxShadow: CLAY_SHADOW } : {}), color: "#FFFFFF", fontSize: 56, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>
      ✓
    </div>
  );
};

const Quiz: React.FC = () => {
  const s = useSpec();
  const q = s.quiz;
  const cue = useCue();
  const cueSec = useCueSec();
  const tag = useSpringAt(cue() - 6, 10);
  const scene = useSpringAt(cue() + 4);
  const ask = useSpringAt(cue(q.askCue) - 3);
  const aSec = cueSec("A");
  const bSec = cueSec("B", aSec);
  const ta = useSpringAt(cue("A") - 2, 14);
  const tb = useSpringAt(cue("B", aSec) - 2, 14);
  const fBEnd = cue(q.bEnd, bSec);
  const ctx0 = useContext(SceneCtx)!;
  // clay (from video 78): the pill comes ±0.5 s after the last narration word ends, so it stays longer
  const comment = useSpringAt(s.look === "clay" && s.closing === "site" ? Math.round((ctx0.finder.lastEnd() + 0.5) * FPS) - ctx0.from - 4 : fBEnd + 16 + (q.pillDelay ?? 0), 10);
  // Answer card: from the end of the thinking pause after the last narration word (same moment as buildTimeline).
  const frame = useCurrentFrame();
  const ctx = useContext(SceneCtx)!;
  const ansAt = q.answer && s.closing === "site" ? Math.round((ctx.finder.lastEnd() + sitePause(s)) * FPS) - ctx.from : 1e9;
  const ans = frame >= ansAt && !!q.answer;
  const ansPop = useSpringAt(ansAt, 200, 8);
  const stateOf = (l: "A" | "B") => (ans ? (q.answer!.letter === l ? "right" : "dim") : undefined);
  const jpLine: React.CSSProperties = { fontSize: q.size ?? 40, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap", textAlign: "left" };
  const idLine: React.CSSProperties = { fontSize: 29, fontWeight: 900, color: INK, lineHeight: 1.35 };
  const tone = useTone();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 186, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 16, fontFamily: FONT }}>
        <div style={{ textAlign: "center", ...popIn(tag, 0.5) }}>
          <Tag bg={OD} size={46}>
            クイズ
          </Tag>
        </div>
        <Card style={{ ...rise(scene, 40), padding: "14px 22px 18px", display: "flex", flexDirection: "column", gap: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ ...popIn(scene, 0.6), position: "relative", marginBottom: q.card ? 26 : 0 }}>
              {q.person ? (
                <ClayAvatar size={130} person={q.person} />
              ) : q.avatar ? (
                <div style={{ width: 130, height: 130, borderRadius: 65, ...(tone.clay ? { background: CLAY_BG, boxShadow: SUNKEN } : { background: "#FFE8DA", border: `6px solid ${INK}` }), display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
                  <Icon15 kind={q.avatar} size={92} bare />
                </div>
              ) : (
                <Avatar size={130} />
              )}
              {q.avatarBadge && (
                <div style={{ position: "absolute", left: -22, bottom: -16, width: 58, height: 58, borderRadius: 29, background: CLAY_BG, boxShadow: RAISED_SM, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon15 kind={q.avatarBadge} size={44} bare />
                </div>
              )}
              {q.card && (
                <div style={{ position: "absolute", left: 65, top: 122, translate: "-50% 0", background: O, color: "#FFFFFF", borderRadius: 12, padding: "0 8px 3px", fontSize: 19, fontWeight: 900, whiteSpace: "nowrap", lineHeight: 1.5 }}>
                  <Jp text={q.card.jp} kanaColor="#FFFFFF" />
                </div>
              )}
            </div>
            <div>
              {q.lines.map((l, i) => (
                <div key={i} style={jpLine}>
                  <JpU text={l} kanaColor={tone.od} />
                </div>
              ))}
            </div>
            {q.art && (
              <div style={{ marginLeft: "auto", flexShrink: 0, ...popIn(scene, 0.6) }}>
                <q.art />
              </div>
            )}
          </div>
          <div style={{ ...jpLine, ...rise(ask, 12), textAlign: "center", marginTop: 4, color: tone.o(q.size ?? 40) }}>
            <Jp text={q.ask} kanaColor={INK} />
          </div>
          <div style={{ ...rise(scene, 12), alignSelf: "stretch", marginTop: 6, background: tone.clay ? CLAY_BG : CREAM, ...(tone.clay ? { boxShadow: SUNKEN } : {}), borderRadius: tone.clay ? 26 : 20, padding: "8px 18px 10px", textAlign: "left" }}>
            {q.idLines.map((l, i) => (
              <div key={i} style={{ ...idLine, ...(i === q.idLines.length - 1 ? rise(ask, 6) : {}) }}>
                <Jp text={l} kanaColor={INK} />
              </div>
            ))}
          </div>
        </Card>
        <Option t={ta} letter="A" jp={q.A.jp} id={q.A.id} size={q.A.size} state={stateOf("A")} />
        <Option t={tb} letter="B" jp={q.B.jp} id={q.B.id} size={q.B.size} state={stateOf("B")} />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center", marginTop: 4 }}>
          {ans ? (
            <div style={{ display: "inline-block", ...(ansPop < 0.995 ? { scale: String(0.85 + 0.15 * ansPop) } : {}) }}>
              <Tag bg={GREEN} size={46}>
                <Jp text={`[答|こた]え：${q.answer!.letter}`} kanaColor="#FFFFFF" />
                <span style={{ marginLeft: 18 }}>Jawaban: {q.answer!.letter}</span>
              </Tag>
            </div>
          ) : s.closing === "site" ? (
            <Tag bg={INK} size={46}>
              Pilih <span style={{ color: "#FFC078" }}>A</span> atau <span style={{ color: "#FFC078" }}>B</span>?
            </Tag>
          ) : (
            <Tag bg={INK} size={46}>
              Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
            </Tag>
          )}
        </div>
        {ans && tone.clay && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 2, ...(ansPop < 0.995 ? { scale: String(0.9 + 0.1 * ansPop) } : {}) }}>
            <div style={{ background: "rgba(30,18,12,0.88)", borderRadius: 26, padding: "8px 26px 12px", textAlign: "center", color: "#FFFFFF", fontWeight: 900 }}>
              <div style={{ fontSize: 40, lineHeight: 1.55 }}>
                <Jp text={q.answer!.why} kanaColor="#FFFFFF" />
              </div>
              <div style={{ fontSize: 30, lineHeight: q.answer!.whyId.includes("[") ? 1.5 : 1.25, color: "#FFC078" }}>
                <Jp text={q.answer!.whyId} kanaColor="#FFC078" />
              </div>
            </div>
          </div>
        )}
      </div>
      {ans && !tone.clay && (
        <div style={{ position: "absolute", top: 1440, left: SAFE.left, right: 132, display: "flex", justifyContent: "center", fontFamily: FONT, ...(ansPop < 0.995 ? { scale: String(0.9 + 0.1 * ansPop) } : {}) }}>
          <div style={{ background: "rgba(30,18,12,0.88)", borderRadius: 26, padding: "8px 26px 12px", textAlign: "center", color: "#FFFFFF", fontWeight: 900 }}>
            <div style={{ fontSize: 40, lineHeight: 1.55 }}>
              <Jp text={q.answer!.why} kanaColor="#FFFFFF" />
            </div>
            <div style={{ fontSize: 30, lineHeight: q.answer!.whyId.includes("[") ? 1.5 : 1.25, color: "#FFC078" }}>
              <Jp text={q.answer!.whyId} kanaColor="#FFC078" />
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const CTA_ROWS: { cue: Cue; kind: "save" | "follow" | "comment"; jp: string; ab?: boolean; id: string }[] = [
  { cue: "Simpan", kind: "save", jp: "[保存|ほぞん]", id: "Simpan" },
  { cue: "Follow", kind: "follow", jp: "フォロー", id: "Follow" },
  { cue: "Tulis", kind: "comment", jp: "コメント", ab: true, id: "Jawab di komentar" },
];
const CtaRow: React.FC<{ row: (typeof CTA_ROWS)[number]; at: number; until: number }> = ({ row, at, until }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 14);
  const on = frame >= at && frame < until;
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  const lit = on ? glow : Math.max(0, 1 - off);
  return (
    <Card accent={lit > 0.5 ? O : undefined} style={{ ...rise(t, 0, 110), display: "flex", alignItems: "center", gap: 34, padding: "22px 34px", scale: String(1 + 0.02 * lit) }}>
      <div style={{ width: 176, height: 176, borderRadius: 88, background: "#FFF0E6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <CtaIcon kind={row.kind} size={130} />
      </div>
      <div>
        <div style={{ fontSize: 80, fontWeight: 900, color: O, lineHeight: 1.3 }}>
          <Jp text={row.jp} kanaColor={INK} />
          {row.ab && (
            <span style={{ fontSize: 60, color: INK }}>
              {" "}
              <span style={{ color: O }}>A</span> か <span style={{ color: O }}>B</span>？
            </span>
          )}
        </div>
        <div style={{ fontSize: 56, fontWeight: 900, color: INK, lineHeight: 1.2 }}>{row.id}</div>
      </div>
    </Card>
  );
};
const Cta: React.FC = () => {
  const cue = useCue();
  const logo = useSpringAt(T_FRAMES - 6, 14);
  const ats: number[] = [];
  CTA_ROWS.forEach((r) => ats.push(cue(r.cue)));
  return (
    <AbsoluteFill>
      <Box top={206} style={popIn(logo, 0.6)}>
        <Img src={staticFile("TB_logo_horizontal.png")} style={{ width: 470 }} />
      </Box>
      <div style={{ position: "absolute", top: 384, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 38 }}>
        {CTA_ROWS.map((r, i) => (
          <CtaRow key={i} row={r} at={ats[i]} until={ats[i + 1] ?? 1e9} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const s = useSpec();
  const t = useSpringAt(T_FRAMES - 4, 12);
  const line = useSpringAt(T_FRAMES + 8);
  const site = useSpringAt(T_FRAMES + 14, 200, 14);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ marginTop: -180, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <Img src={staticFile("TB_logo_horizontal.png")} style={{ width: 820, ...popIn(t, 0.7) }} />
        <div style={{ height: 12, width: 520 * line, borderRadius: 6, background: `linear-gradient(90deg, ${O}, ${OD})` }} />
        {s.closing === "site" && <div style={{ fontSize: 76, fontWeight: 900, color: OD, letterSpacing: 1, whiteSpace: "nowrap", clipPath: `inset(0 ${(1 - site) * 100}% 0 0)` }}>temanbelajarjp.com</div>}
        {s.credit && <div style={{ fontSize: s.creditSize ?? 24, fontWeight: 700, color: "#6B5E57", opacity: t, whiteSpace: "nowrap" }}>{s.credit}</div>}
      </div>
    </AbsoluteFill>
  );
};

// ---------- overlays ----------
const Music: React.FC<{ src: string; sec: number }> = ({ src, sec }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const end = Math.min(durationInFrames, Math.floor(sec * fps)) - 1;
  return (
    <Audio
      name="Musik latar"
      src={staticFile(src)}
      volume={interpolate(frame, [0, 0.5 * fps, end - 3.5 * fps, end], [0, 0.23, 0.23, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
  );
};

const Header: React.FC<{ outroAt: number; series: string; stars: number; coverEnd?: number }> = ({ outroAt, series, stars, coverEnd }) => {
  const frame = useCurrentFrame();
  // clay: hidden on the cover (the cover already shows the series label and stars), fades in with the hook
  const show = coverEnd === undefined ? 1 : interpolate(frame, [coverEnd, coverEnd + T_FRAMES], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hide = Math.min(show, interpolate(frame, [outroAt - T_FRAMES, outroAt - T_FRAMES / 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  if (hide <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: hide }}>
      <SeriesHeader series={series} stars={stars} progress={frame / outroAt} />
    </AbsoluteFill>
  );
};

const STD: Record<string, React.FC> = { cover: Cover, hook: Hook, title: Title, recap: Recap, quiz: Quiz, cta: Cta, outro: Outro };

export const makeUnitVideo = (spec: UnitSpec): React.FC<UnitProps> => {
  const content: Record<string, { spec: SceneSpec; enter?: "slide" | "fade" }> = {};
  spec.scenes.forEach((s) => (content[s.id] = { spec: s.spec, enter: s.enter }));
  const Comp: React.FC<UnitProps> = ({ captions, pages }) => {
    const { fps } = useVideoConfig();
    const finder = useMemo(() => makeFinder(captions), [captions]);
    const tl = useMemo(() => buildTimeline(spec, captions), [captions]);
    const layout = useMemo(() => sequenceLayout(tl), [tl]);
    const outroAt = Math.round(tl.starts[tl.starts.length - 1].sec * FPS);
    return (
      <LookCtx.Provider value={spec.look ?? "flat"}>
      <AbsoluteFill className={spec.look === "clay" ? "clay" : undefined} style={{ backgroundColor: BRAND.bg, fontFamily: FONT }}>
        {spec.look === "clay" && <ClayDefs />}
        <MateriBg />
        <TransitionSeries name="Adegan">
          {layout.map((seq, i) => {
            const C = STD[seq.id];
            const items = [];
            if (i > 0) {
              const slideIn = content[seq.id]?.enter === "slide" || seq.id === "quiz";
              items.push(
                slideIn ? (
                  <TransitionSeries.Transition key={`t-${seq.id}`} presentation={slide({ direction: "from-right" })} timing={TRANSITION} />
                ) : content[seq.id]?.enter === "fade" ? (
                  <TransitionSeries.Transition key={`t-${seq.id}`} presentation={spec.look === "clay" ? seqFade() : plainFade()} timing={TRANSITION} />
                ) : (
                  <TransitionSeries.Transition key={`t-${seq.id}`} presentation={spec.look === "clay" ? seqFade() : riseFade()} timing={TRANSITION} />
                ),
              );
            }
            items.push(
              <TransitionSeries.Sequence key={seq.id} name={seq.id} durationInFrames={seq.durationInFrames}>
                <SceneCtx.Provider value={{ finder, sec: seq.sec, from: seq.from, spec }}>{C ? <C /> : <Block spec={content[seq.id].spec} />}</SceneCtx.Provider>
              </TransitionSeries.Sequence>,
            );
            return items;
          })}
        </TransitionSeries>
        <Header outroAt={outroAt} series={spec.series} stars={spec.stars} coverEnd={spec.look === "clay" ? layout[1].from : undefined} />
        <WordSubtitle pages={pages} terms={spec.terms} />
        <Audio name="Narasi" src={staticFile(`${spec.dir}/vo.wav`)} from={VO_OFFSET * fps} />
        <Music src={`${spec.dir}/music.wav`} sec={spec.musicSec} />
      </AbsoluteFill>
      </LookCtx.Provider>
    );
  };
  return Comp;
};
