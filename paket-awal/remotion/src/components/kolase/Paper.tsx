import React from "react";
import { AbsoluteFill, random } from "remotion";
import { KOLASE, tornId } from "./KolaseDefs";
import { useClock, useGrainMode } from "./motion";

// Paper layers for the kolase style. Every piece of paper has a torn edge (SVG displacement
// filter from <KolaseDefs/>), a thin shadow and a texture — never flat white.

export type PaperTexture = "grain" | "grid" | "news" | "dots" | "none";

/** Grain + fibre blotches over a paper area. `boil` re-seeds the grain every few frames. */
export const Grain: React.FC<{
  opacity?: number;
  blotch?: number;
  boil?: boolean;
  seed?: number;
}> = ({ opacity = 0.35, blotch = 0.5, boil = false, seed = 0 }) => {
  const frame = useClock();
  const mode = useGrainMode();
  const g = boil && mode === "boil" ? Math.floor(frame / 3) % 3 : seed % 3;
  if (mode === "screen") return null; // texture lives in the screen-locked PrintOverlay
  return (
    <svg
      width="100%"
      height="100%"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <rect
        width="100%"
        height="100%"
        filter={`url(#kl-blotch-${seed % 3})`}
        opacity={blotch}
      />
      <rect
        width="100%"
        height="100%"
        filter={`url(#kl-grain-${g})`}
        opacity={opacity}
      />
    </svg>
  );
};

const GRID: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(rgba(43,29,22,0.16) 2px, transparent 2px), linear-gradient(90deg, rgba(43,29,22,0.16) 2px, transparent 2px)",
  backgroundSize: "44px 44px",
  backgroundPosition: "-2px -2px",
};

/** Fake newspaper columns: rows of grey "text" bars + a halftone "photo" block. No real words. */
export const NewsPrint: React.FC<{
  width: number;
  height: number;
  seed?: number;
  cols?: number;
}> = ({ width, height, seed = 1, cols = 3 }) => {
  const pad = 22;
  const gap = 18;
  const colW = (width - pad * 2 - gap * (cols - 1)) / cols;
  const rows = Math.floor((height - pad * 2 - 70) / 17);
  const bars: React.ReactNode[] = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const x = pad + c * (colW + gap);
      const y = pad + 70 + r * 17;
      if (c === cols - 1 && r > 1 && r < 9) continue; // photo block
      const last = random(`np-${seed}-${c}-${r}`) < 0.14;
      const w =
        colW * (last ? 0.35 + random(`npw-${seed}-${c}-${r}`) * 0.4 : 1);
      bars.push(
        <rect
          key={`${c}-${r}`}
          x={x}
          y={y}
          width={w}
          height={7}
          rx={2}
          fill={KOLASE.inkSoft}
          opacity={0.45}
        />,
      );
    }
  }
  const px = pad + (cols - 1) * (colW + gap);
  return (
    <svg
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0 }}
    >
      {/* masthead-like bar */}
      <rect
        x={pad}
        y={pad}
        width={width - pad * 2}
        height={30}
        fill={KOLASE.ink}
        opacity={0.7}
      />
      <rect
        x={pad}
        y={pad + 40}
        width={width - pad * 2}
        height={4}
        fill={KOLASE.ink}
        opacity={0.5}
      />
      {bars}
      <rect
        x={px}
        y={pad + 70 + 2 * 17}
        width={colW}
        height={7 * 17 - 8}
        fill="url(#kl-dots)"
        opacity={0.55}
      />
    </svg>
  );
};

/** Halftone dots filling the parent (newsprint photo look). */
export const Dots: React.FC<{
  opacity?: number;
  big?: boolean;
  color?: string;
}> = ({ opacity = 0.25, big = false, color }) => (
  <svg
    width="100%"
    height="100%"
    style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}
  >
    {color ? (
      <rect
        width="100%"
        height="100%"
        fill={color}
        mask={`url(#kl-dm-${big ? "b" : "s"})`}
      />
    ) : (
      <rect
        width="100%"
        height="100%"
        fill={`url(#${big ? "kl-dots-big" : "kl-dots"})`}
      />
    )}
  </svg>
);

/**
 * A piece of torn paper with content on top (content is NOT distorted, only the paper edge).
 * Size/position come from `style`; children are laid out inside with `pad`.
 */
export const TornPaper: React.FC<{
  color?: string;
  seed?: number;
  texture?: PaperTexture;
  fiber?: boolean; // white fibre rim (looks best on coloured paper)
  shadow?: boolean;
  grain?: number;
  blotch?: number;
  dots?: string; // halftone dots in this colour printed on the paper
  style?: React.CSSProperties;
  contentStyle?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({
  color = KOLASE.paper,
  seed = 0,
  texture = "grain",
  fiber = false,
  shadow = true,
  grain = 0.35,
  blotch = 0.35,
  dots,
  style,
  contentStyle,
  children,
}) => {
  const sh = shadow ? " drop-shadow(4px 9px 7px rgba(43,29,22,0.32))" : "";
  return (
    <div style={{ position: "relative", ...style }}>
      {fiber && (
        <div
          style={{
            position: "absolute",
            inset: -7,
            background: KOLASE.fiber,
            filter: `url(#${tornId(seed + 1, true)})${sh}`,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: color,
          overflow: "hidden",
          filter: `url(#${tornId(seed)})${fiber ? "" : sh}`,
          ...(texture === "grid" ? GRID : null),
        }}
      >
        {texture === "news" && (
          <NewsPrint width={2000} height={2000} seed={seed} cols={6} />
        )}
        {texture === "dots" && <Dots opacity={0.16} />}
        {dots && <Dots color={dots} opacity={0.55} />}
        {texture !== "none" && (
          <Grain opacity={grain} blotch={blotch} seed={seed} />
        )}
      </div>
      <div style={{ position: "relative", ...contentStyle }}>{children}</div>
    </div>
  );
};

/** Semi-transparent masking tape strip with torn ends. */
export const Tape: React.FC<{
  width?: number;
  height?: number;
  rotate?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ width = 190, height = 54, rotate = -4, style, children }) => (
  <div
    style={{
      position: "absolute",
      width,
      height,
      rotate: `${rotate}deg`,
      ...style,
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(236,222,190,0.86)",
        filter: `url(#kl-tornf-2) drop-shadow(1px 3px 2px rgba(43,29,22,0.22))`,
      }}
    />
    <div
      style={{
        position: "relative",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}
    </div>
  </div>
);

/** Full-frame paper sheet (scene background) — larger than the frame so torn edges show only while it slides in. */
export const SheetBg: React.FC<{
  color?: string;
  texture?: PaperTexture;
  seed?: number;
}> = ({ color = KOLASE.paper, texture = "grain", seed = 0 }) => (
  <TornPaper
    color={color}
    texture={texture}
    seed={seed}
    shadow
    grain={0.3}
    blotch={0.2}
    style={{
      position: "absolute",
      left: -40,
      top: -40,
      width: 1160,
      height: 2000,
    }}
  />
);

/** Kraft "desk" under all sheets (visible only between sheets during transitions). */
export const Desk: React.FC = () => (
  <AbsoluteFill style={{ background: KOLASE.kraft }}>
    <Grain opacity={0.5} blotch={0.8} seed={1} />
  </AbsoluteFill>
);
