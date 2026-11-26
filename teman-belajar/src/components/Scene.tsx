import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import { BRAND, FONT } from "../theme";

// Wraps one scene: quick fade/slide in (hard cut out, so no blank frames). `instant` makes the
// scene fully visible on its first frame (needed for frame 0 = cover).
export const Scene: React.FC<{
  children: React.ReactNode;
  duration: number;
  instant?: boolean;
}> = ({ children, duration, instant }) => {
  const frame = useCurrentFrame();
  const enter = instant
    ? 1
    : interpolate(frame, [0, 8], [0, 1], {
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND.bg,
        fontFamily: FONT,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 40}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// Big bold on-screen text block (1–2 lines). Sits in the upper-middle of
// the frame so it stays clear of TikTok's caption area at the bottom and
// the action buttons on the right.
export const Headline: React.FC<{
  children: React.ReactNode;
  top?: number;
  size?: number;
  color?: string;
}> = ({ children, top = 300, size = 96, color = BRAND.ink }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 80,
      right: 120,
      textAlign: "center",
      fontSize: size,
      fontWeight: 900,
      lineHeight: 1.25,
      color,
      letterSpacing: "-0.01em",
    }}
  >
    {children}
  </div>
);

// Pops an element in with a little overshoot, starting at `at` frames.
export const usePop = (at: number) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [at, at + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(2)),
  });
  return { opacity: Math.min(1, t * 1.5), transform: `scale(${0.6 + 0.4 * t})` };
};
