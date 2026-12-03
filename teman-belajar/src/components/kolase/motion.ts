import { createContext, useContext } from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Motion for the kolase style. All `at` values are ABSOLUTE composition frames:
// inside a TransitionSeries.Sequence, wrap the scene in <KolaseClock.Provider value={sequenceFrom}>
// so useClock() returns the composition frame (same idea as video 33–37 SceneCtx).

export const KolaseClock = createContext(0);

/**
 * Texture mode: "boil" = grain re-seeded every 3 frames (lively, but heavy to encode);
 * "static" = grain, blotches and halftone stay identical on every frame (smaller files);
 * "screen" = static AND locked to the screen: pieces/sheets carry no grain of their own, one
 *            grain + blotch + halftone layer (PrintOverlay) sits still over everything, so camera
 *            zoom and wiggle never move noise (smallest files).
 * Pieces, wiggle, camera and SFX are not affected.
 */
export type GrainMode = "boil" | "static" | "screen";
export const KolaseGrainMode = createContext<GrainMode>("boil");
export const useGrainMode = () => useContext(KolaseGrainMode);

/** Composition frame (local frame + offset of the surrounding sequence). */
export const useClock = () => useCurrentFrame() + useContext(KolaseClock);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Deterministic pseudo-random in [0,1) from a number. */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Stop-motion wiggle: a new small random pose every `step` frames (paper pieces "breathing"
 * on the desk like hand-animated cut-outs). Returns degrees and px.
 */
export const wiggle = (frame: number, seed: number, amp = 1, step = 4) => {
  const k = Math.floor(frame / step);
  return {
    rot: (hash(k * 3.1 + seed) - 0.5) * 1.6 * amp,
    dx: (hash(k * 5.7 + seed * 2.3) - 0.5) * 3 * amp,
    dy: (hash(k * 9.3 + seed * 1.7) - 0.5) * 3 * amp,
  };
};

export type Enter = "drop" | "left" | "right" | "up" | "down" | "pop" | "none";

/** 0→1 bouncy spring (cut-out landing on the desk). */
export const useLand = (at: number, damping = 11) => {
  const frame = useClock();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - at,
    fps,
    config: { damping, stiffness: 150, mass: 0.8 },
  });
};

/** Transform for a piece entering at `at` (absolute frame). `t` = spring progress 0..1. */
export const enterTransform = (enter: Enter, t: number, rest: number) => {
  const u = 1 - t;
  switch (enter) {
    case "drop":
      return {
        x: 0,
        y: -260 * u,
        rot: rest - 14 * u,
        scale: 1 + 0.25 * u,
        opacity: Math.min(1, t * 3),
      };
    case "left":
      return { x: -1300 * u, y: 0, rot: rest - 10 * u, scale: 1, opacity: 1 };
    case "right":
      return { x: 1300 * u, y: 0, rot: rest + 10 * u, scale: 1, opacity: 1 };
    case "up":
      return { x: 0, y: 1500 * u, rot: rest + 8 * u, scale: 1, opacity: 1 };
    case "down":
      return { x: 0, y: -1500 * u, rot: rest - 8 * u, scale: 1, opacity: 1 };
    case "pop":
      return {
        x: 0,
        y: 0,
        rot: rest - 8 * u,
        scale: Math.max(0, t),
        opacity: Math.min(1, t * 4),
      };
    default:
      return { x: 0, y: 0, rot: rest, scale: 1, opacity: 1 };
  }
};

/** Torn-away exit: the piece is ripped up and off to the top right. 0 = in place, 1 = gone. */
export const exitTransform = (p: number) => ({
  x: 900 * p * p,
  y: -700 * p * p,
  rot: 35 * p,
  scale: 1 + 0.15 * p,
  opacity: p >= 1 ? 0 : 1,
});

/** Slow "camera" push-in over a scene (absolute frames). */
export const cameraScale = (
  frame: number,
  from: number,
  to: number,
  zoom = 0.05,
) =>
  1 +
  zoom *
    interpolate(frame, [from, to], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });

/** Linear 0..1 progress between two absolute frames, eased. */
export const progress = (
  frame: number,
  a: number,
  b: number,
  easing = Easing.out(Easing.cubic),
) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing });
