import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { BRAND, FONT } from "../../theme";
import { CLAY_BG, CLAY_RADIUS, CLAY_SHADOW, RAISED, clayFill, clayTint, useLook } from "./look";

// Content box for vertical materi videos: below the header, above the subtitle band,
// 120 px clear of the right edge.
export const SAFE = { left: 72, right: 132, top: 200, bottom: 1350 };
export const SAFE_WIDTH = 1080 - SAFE.left - SAFE.right; // 876

/** 0→1 over `dur` frames starting at local frame `at` (ease-out with a little overshoot when `back`). */
export const useEnter = (at: number, dur = 8, back = true) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [at, at + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: back ? Easing.out(Easing.back(1.8)) : Easing.out(Easing.cubic),
  });
};

export const pop = (t: number): React.CSSProperties => ({
  opacity: Math.min(1, t * 2),
  transform: `scale(${0.7 + 0.3 * t})`,
});

export const slide = (t: number, dx = 0, dy = 50): React.CSSProperties => ({
  opacity: Math.min(1, t * 2),
  transform: `translate(${(1 - t) * dx}px, ${(1 - t) * dy}px)`,
});

/** Scene background. `instant` = no entrance (for frame 0 / cover). */
export const MateriBg: React.FC<{ variant?: "cream" | "dark" }> = ({ variant = "cream" }) => {
  const look = useLook();
  if (look === "clay" && variant === "cream") return <AbsoluteFill style={{ background: `linear-gradient(180deg, ${CLAY_BG} 0%, #EFE3D6 100%)` }} />;
  return variant === "dark" ? (
    <AbsoluteFill style={{ background: "linear-gradient(165deg, #24215A 0%, #3B2A78 60%, #5A2E86 100%)" }}>
      <Blob x={880} y={260} r={260} color="rgba(255,255,255,0.05)" />
      <Blob x={120} y={1500} r={320} color="rgba(194,65,12,0.16)" />
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: `linear-gradient(170deg, ${BRAND.bg} 50%, #FFE6D5 100%)` }}>
      <Blob x={960} y={330} r={230} color="rgba(232,89,12,0.07)" />
      <Blob x={90} y={1280} r={300} color="rgba(194,65,12,0.06)" />
    </AbsoluteFill>
  );
};

const Blob: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: r,
      background: color,
    }}
  />
);

export const Card: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  accent?: string;
}> = ({ children, style, accent }) => {
  const look = useLook();
  return (
    <div
      style={
        look === "clay"
          ? { borderRadius: CLAY_RADIUS, border: `3px solid ${accent ?? "#DCC8B4"}`, boxShadow: RAISED, fontFamily: FONT, ...style, background: clayTint(style?.background) }
          : {
              background: BRAND.card,
              borderRadius: 44,
              border: `5px solid ${accent ?? "#F3DFD0"}`,
              boxShadow: "0 14px 0 rgba(120,60,20,0.08), 0 24px 50px rgba(120,60,20,0.10)",
              fontFamily: FONT,
              ...style,
            }
      }
    >
      {children}
    </div>
  );
};

/** Round number badge (drawn, so it does not depend on ①…⑦ glyphs). */
export const NumBadge: React.FC<{
  n: React.ReactNode;
  size?: number;
  bg?: string;
  color?: string;
  border?: string;
}> = ({ n, size = 100, bg = BRAND.orange, color = "#FFFFFF", border }) => {
  const clay = useLook() === "clay";
  return (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      background: clay ? clayFill(bg) : bg,
      ...(clay ? { boxShadow: CLAY_SHADOW, textShadow: "0 2px 2px rgba(70,30,8,0.25)" } : {}),
      color,
      border: border ? `5px solid ${border}` : undefined,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: size * 0.56,
      fontWeight: 900,
      lineHeight: 1,
      fontFamily: FONT,
      flexShrink: 0,
    }}
  >
    {n}
  </div>
  );
};

/** Drawn ✓ / ✗ in a circle. */
export const Mark: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 84 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
    <circle cx={50} cy={50} r={46} fill={ok ? BRAND.green : BRAND.red} />
    {ok ? (
      <path d="M28 52 L44 68 L73 34" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M33 33 L67 67 M67 33 L33 67" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    )}
  </svg>
);

export const Tag: React.FC<{
  children: React.ReactNode;
  bg?: string;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, bg = BRAND.orangeDeep, color = "#FFFFFF", size = 44, style }) => {
  const clay = useLook() === "clay";
  return (
  <div
    style={{
      display: "inline-block",
      background: clay ? clayFill(bg) : bg,
      ...(clay ? { boxShadow: CLAY_SHADOW } : {}),
      color,
      borderRadius: 999,
      padding: `${size * 0.22}px ${size * 0.62}px ${size * 0.28}px`,
      fontSize: size,
      fontWeight: 900,
      lineHeight: 1.15,
      fontFamily: FONT,
      ...style,
    }}
  >
    {children}
  </div>
  );
};
