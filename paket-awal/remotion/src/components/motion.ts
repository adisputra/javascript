import type React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

// Shared spring helpers (used by the mograph components; handy in any scene).

// Spring-based entrances (Remotion `spring()`): physically smooth, frame-exact, no CSS animation.
// `damping: 200` = smooth ease without bounce; lower damping (≈12) = small playful overshoot.

/** 0→1 spring that starts at local frame `at`. */
export const useSpringAt = (at: number, damping = 200, durationInFrames?: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping }, durationInFrames });
};

/** Fade + rise (or slide when dx is set). Uses the individual `translate` CSS property. */
export const rise = (t: number, dy = 40, dx = 0): React.CSSProperties => ({
  opacity: Math.min(1, Math.max(0, t * 1.6)),
  translate: `${(1 - t) * dx}px ${(1 - t) * dy}px`,
});

/** Fade + scale-in (pair with a bouncy spring for a "pop"). */
export const popIn = (t: number, from = 0.6): React.CSSProperties => ({
  opacity: Math.min(1, Math.max(0, t * 2)),
  scale: String(from + (1 - from) * t),
});
