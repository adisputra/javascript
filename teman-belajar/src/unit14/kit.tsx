import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import type { Cue, UnitProps } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, INK, O, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_SHADOW, RAISED_SM, clayFill } from "../components/materi/look";
import { PCard } from "./v77";

// Shared building blocks for the custom scenes of videos 89+ (same behaviour as the local helpers in v86–v88).
// Rules baked in: cards dimmed (0.32) until their cue, tile labels ≥ 25 px with ≥ 10 px inner padding,
// RT_MIN keeps furigana ≥ 18 px.

export const L = SAFE.left;
export const W = SAFE_WIDTH;
export const DIM = 0.32;
export const DARK = "#C2410C";

export const Fader: React.FC<{ from: number; to?: number; first?: boolean; children: React.ReactNode }> = ({ from, to, first, children }) => {
  const frame = useCurrentFrame();
  const fin = first ? 1 : interpolate(frame, [from - 4, from + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fout = to === undefined ? 1 : interpolate(frame, [to - 14, to - 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = Math.min(fin, fout);
  if (o <= 0) return null;
  return <AbsoluteFill style={o < 1 ? { opacity: o } : undefined}>{children}</AbsoluteFill>;
};
export const SubHead: React.FC<{ jp: string; id: string; cue?: Cue; size?: number }> = ({ jp, id, cue, size = 64 }) => <Head head={{ jp, id, cue, size }} />;
export const useLit = (at: number) => DIM + (1 - DIM) * useSpringAt(at - 4, 12);
export const op = (o: number): React.CSSProperties => (o < 0.999 ? { opacity: o } : {});
export const BIG = { padding: "30px 28px 32px" };
export const Dim: React.FC<{ at: number } & Omit<React.ComponentProps<typeof PCard>, "t">> = ({ at, style, ...p }) => {
  const o = useLit(at);
  return <PCard t={1} idSize={30} {...p} style={{ padding: "22px 28px 24px", ...style, ...op(o) }} />;
};
export const Col: React.FC<{ top: number; gap?: number; children: React.ReactNode }> = ({ top, gap = 20, children }) => (
  <div style={{ position: "absolute", top, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
);
export const Tag: React.FC<{ jp: string; style: React.CSSProperties; size?: number }> = ({ jp, style, size = 40 }) => (
  <div style={{ position: "absolute", background: clayFill(O), boxShadow: CLAY_SHADOW, borderRadius: 24, padding: "4px 22px 10px", color: "#FFFFFF", fontSize: size, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap", ...style }}>
    <Jp text={jp} kanaColor="#FFFFFF" />
  </div>
);
/** plain JP label (furigana) at an absolute position */
export const Lbl: React.FC<{ jp: string; style: React.CSSProperties; size?: number; color?: string }> = ({ jp, style, size = 30, color = INK }) => (
  <div style={{ position: "absolute", fontSize: size, fontWeight: 900, color, lineHeight: 1.55, whiteSpace: "nowrap", ...style }}>
    <Jp text={jp} kanaColor={color} />
  </div>
);

export type TileItem = { icon: Icon15Kind; jp: string; id: string };
/** a row of equal tiles; labels 25+ px, ≥ 10 px from the tile line */
export const TileRow: React.FC<{ items: TileItem[]; active: number[]; top: number; height?: number; jpSize?: number; fade?: number }> = ({ items, active, top, height = 236, jpSize = 30, fade = 1 }) => {
  const { od } = useTone();
  return (
    <div style={{ position: "absolute", left: 60, top, width: 900, display: "flex", gap: 10, ...op(fade) }}>
      {items.map((t, i) => {
        const on = active.includes(i);
        return (
          <div
            key={i}
            style={{
              flex: 1,
              minWidth: 0,
              height,
              borderRadius: 28,
              background: on ? CLAY_EMPH : CLAY_BG,
              boxShadow: RAISED_SM,
              outline: on ? `6px solid ${O}` : "none",
              outlineOffset: -6,
              padding: "14px 14px 20px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              textAlign: "center",
            }}
          >
            <Icon15 kind={t.icon} size={64} />
            <div style={{ fontSize: jpSize, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "pre-line" }}>
              <Jp text={t.jp} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 25, fontWeight: 900, color: od, lineHeight: 1.1, whiteSpace: "pre-line" }}>{t.id}</div>
          </div>
        );
      })}
    </div>
  );
};

const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
  ".tight rt { letter-spacing: -5px !important; }",
].join("\n");
/** wraps a unit video with the furigana minimum-size style */
export const withRtMin = (Base: React.FC<UnitProps>): React.FC<UnitProps> => {
  const V: React.FC<UnitProps> = (p) => (
    <>
      <style>{RT_MIN}</style>
      <Base {...p} />
    </>
  );
  return V;
};
