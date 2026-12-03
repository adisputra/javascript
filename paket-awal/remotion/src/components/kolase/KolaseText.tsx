import React from "react";
import { useVideoConfig } from "remotion";
import { FONT } from "../../theme";
import { KOLASE, tornId } from "./KolaseDefs";
import { Dots } from "./Paper";
import { progress, useClock, useLand } from "./motion";

// Typography & markers for the kolase style: big tight capitals, stabilo highlight boxes,
// numbers in torn halftone circles, small hand-drawn arrows.

/** Big, heavy, tight headline (Indonesian in CAPITALS; Japanese with <Jp/> furigana). */
export const KHeadline: React.FC<{
  size?: number;
  color?: string;
  caps?: boolean;
  align?: React.CSSProperties["textAlign"];
  lineHeight?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  size = 96,
  color = KOLASE.ink,
  caps = true,
  align = "left",
  lineHeight = 1.0,
  style,
  children,
}) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      lineHeight,
      letterSpacing: "-0.035em",
      textTransform: caps ? "uppercase" : "none",
      color,
      textAlign: align,
      ...style,
    }}
  >
    {children}
  </div>
);

/**
 * Stabilo box behind a key word: wipes in from the left at `at` (absolute frame; <= 0 = already
 * there). `top` leaves room for furigana above the base text.
 */
export const Mark: React.FC<{
  at?: number;
  color?: string;
  top?: string;
  bottom?: string;
  seed?: number;
  frames?: number;
  children: React.ReactNode;
}> = ({
  at = 0,
  color = KOLASE.accentTint,
  top = "18%",
  bottom = "4%",
  seed = 3,
  frames,
  children,
}) => {
  const frame = useClock();
  const { fps } = useVideoConfig();
  const p =
    at <= 0 ? 1 : progress(frame, at, at + (frames ?? Math.round(0.28 * fps)));
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          position: "absolute",
          left: "-0.1em",
          right: "-0.1em",
          top,
          bottom,
          background: color,
          transformOrigin: "0% 50%",
          transform: `rotate(-1.2deg) scaleX(${p})`,
          filter: `url(#${tornId(seed, true)})`,
        }}
      />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

/** Number in a torn paper circle with halftone dots (e.g. "7%", "24年"). */
export const TornCircle: React.FC<{
  size?: number;
  color?: string;
  dotColor?: string;
  textColor?: string;
  seed?: number;
  fiber?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  size = 260,
  color = KOLASE.accent,
  dotColor = KOLASE.accentDeep,
  textColor = "#FFFFFF",
  seed = 2,
  fiber = true,
  style,
  children,
}) => (
  <div style={{ position: "relative", width: size, height: size, ...style }}>
    {fiber && (
      <div
        style={{
          position: "absolute",
          inset: -8,
          borderRadius: "50%",
          background: KOLASE.fiber,
          filter: `url(#${tornId(seed + 2, true)}) drop-shadow(4px 9px 7px rgba(43,29,22,0.32))`,
        }}
      />
    )}
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "50%",
        overflow: "hidden",
        background: color,
        filter: `url(#${tornId(seed)})`,
      }}
    >
      <Dots color={dotColor} opacity={0.75} />
    </div>
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        fontWeight: 900,
        color: textColor,
        letterSpacing: "-0.04em",
        lineHeight: 1,
      }}
    >
      {children}
    </div>
  </div>
);

/**
 * Small hand-drawn arrow from (x1,y1) to (x2,y2) (px inside its own box), drawn on at `at`.
 * `bend` curves the line (px, sideways).
 */
export const HandArrow: React.FC<{
  at?: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  bend?: number;
  color?: string;
  width?: number;
  frames?: number;
  style?: React.CSSProperties;
}> = ({
  at = 0,
  x1,
  y1,
  x2,
  y2,
  bend = 40,
  color = KOLASE.ink,
  width = 8,
  frames,
  style,
}) => {
  const frame = useClock();
  const { fps } = useVideoConfig();
  const p =
    at <= 0 ? 1 : progress(frame, at, at + (frames ?? Math.round(0.4 * fps)));
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  const cx = mx + nx * bend;
  const cy = my + ny * bend;
  // tangent at the end of a quadratic curve = end - control
  const tx = x2 - cx;
  const ty = y2 - cy;
  const tl = Math.hypot(tx, ty) || 1;
  const ux = tx / tl;
  const uy = ty / tl;
  const h = width * 3.2;
  const head = `M${x2 - ux * h + uy * h * 0.75} ${y2 - uy * h - ux * h * 0.75} L${x2} ${y2} L${x2 - ux * h - uy * h * 0.75} ${y2 - uy * h + ux * h * 0.75}`;
  if (p <= 0) return null;
  return (
    <svg
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        overflow: "visible",
        ...style,
      }}
      width={1}
      height={1}
    >
      <path
        d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - p}
      />
      {p > 0.85 && (
        <path
          d={head}
          fill="none"
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

/** Bouncy 0..1 for small things that pop (re-exported for scene code). */
export const usePop = (at: number) => useLand(at, 10);

/**
 * Number that counts up from `from` to `to` between absolute frames `at` and `at + frames`.
 * `format` turns the value into text (e.g. JP decimal "29.6", or "3,700").
 */
export const CountUp: React.FC<{
  at: number;
  frames: number;
  from?: number;
  to: number;
  decimals?: number;
  format?: (v: number) => string;
}> = ({ at, frames, from = 0, to, decimals = 0, format }) => {
  const frame = useClock();
  const v = from + (to - from) * progress(frame, at, at + frames);
  const r = Number(v.toFixed(decimals));
  return <>{format ? format(r) : r.toFixed(decimals)}</>;
};
