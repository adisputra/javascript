import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { BRAND } from "../../theme";

// Dots & particles for the motion-graphics style. Deterministic (remotion `random(seed)`),
// frames are LOCAL to the surrounding <Sequence>.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * One-shot burst of dots (and short streaks) flying out from (x, y) at local frame `at`.
 * Put it in an absolutely positioned layer (e.g. <AbsoluteFill>).
 */
export const Burst: React.FC<{
  x: number;
  y: number;
  at?: number;
  count?: number;
  radius?: number;
  dotSize?: number;
  frames?: number;
  color?: string;
  /** Every n-th particle is a streak instead of a dot (0 = no streaks). */
  streakEvery?: number;
  seed?: string | number;
}> = ({
  x,
  y,
  at = 0,
  count = 14,
  radius = 260,
  dotSize = 18,
  frames = 22,
  color = BRAND.accent,
  streakEvery = 3,
  seed = "burst",
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [at, at + frames], [0, 1], clamp);
  if (t <= 0 || t >= 1) return null;
  const travel = Easing.out(Easing.cubic)(t);
  return (
    <svg
      width={1}
      height={1}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + (random(`${seed}-a-${i}`) - 0.5) * 0.5;
        const r = radius * (0.55 + random(`${seed}-r-${i}`) * 0.45) * travel;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        const s = dotSize * (0.5 + random(`${seed}-s-${i}`) * 0.7) * (1 - t);
        if (streakEvery > 0 && i % streakEvery === 0) {
          const len = 50 * (1 - t) + 6;
          return (
            <line
              key={i}
              x1={px - Math.cos(a) * len}
              y1={py - Math.sin(a) * len}
              x2={px}
              y2={py}
              stroke={color}
              strokeWidth={Math.max(1, s * 0.5)}
              strokeLinecap="round"
            />
          );
        }
        return <circle key={i} cx={px} cy={py} r={Math.max(0, s / 2)} fill={color} />;
      })}
    </svg>
  );
};

/** Expanding ring (pairs well with Burst on a hard cut). */
export const Ring: React.FC<{
  x: number;
  y: number;
  at?: number;
  radius?: number;
  frames?: number;
  color?: string;
  width?: number;
}> = ({ x, y, at = 0, radius = 300, frames = 18, color = BRAND.accent, width = 10 }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [at, at + frames], [0, 1], clamp);
  if (t <= 0 || t >= 1) return null;
  const r = radius * Easing.out(Easing.cubic)(t);
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={width * (1 - t)} />
    </svg>
  );
};

/** Background field of small dots drifting slowly (fills the frame). */
export const DotField: React.FC<{
  count?: number;
  color?: string;
  opacity?: number;
  seed?: string | number;
  speed?: number;
}> = ({ count = 40, color = BRAND.ink, opacity = 0.14, seed = "field", speed = 0.6 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920">
        {Array.from({ length: count }).map((_, i) => {
          const x0 = random(`${seed}-x-${i}`) * 1080;
          const y0 = random(`${seed}-y-${i}`) * 1920;
          const r = 3 + random(`${seed}-s-${i}`) * 7;
          const v = (0.4 + random(`${seed}-v-${i}`)) * speed;
          const y = (((y0 - frame * v) % 1920) + 1920) % 1920;
          const x = x0 + Math.sin(frame / 30 + i) * 6;
          return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={opacity} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
