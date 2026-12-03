import React from "react";
import { useVideoConfig } from "remotion";
import {
  enterTransform,
  exitTransform,
  progress,
  useClock,
  useLand,
  wiggle,
  type Enter,
} from "./motion";

// A collage piece placed on the sheet: enters (drop/slide/pop with rotation + bounce),
// wiggles slightly while resting (stop-motion), and can be torn away (exit).
// `at` / `exitAt` are absolute composition frames (see KolaseClock). at <= 0 = already on the
// desk at frame 0 (cover frame).

export const Piece: React.FC<{
  at?: number;
  enter?: Enter;
  rotate?: number;
  wiggleAmp?: number;
  seed?: number;
  exitAt?: number;
  exitFrames?: number;
  damping?: number;
  origin?: string;
  style?: React.CSSProperties; // absolute position/size
  children: React.ReactNode;
}> = ({
  at = 0,
  enter = "drop",
  rotate = 0,
  wiggleAmp = 1,
  seed = 1,
  exitAt,
  exitFrames,
  damping = 11,
  origin = "50% 50%",
  style,
  children,
}) => {
  const frame = useClock();
  const { fps } = useVideoConfig();
  const t = useLand(at, damping);
  const e = enterTransform(at <= 0 ? "none" : enter, at <= 0 ? 1 : t, rotate);
  const w = wiggle(frame, seed, wiggleAmp);
  const xp =
    exitAt === undefined
      ? 0
      : progress(
          frame,
          exitAt,
          exitAt + (exitFrames ?? Math.round(0.45 * fps)),
        );
  const x = exitTransform(xp);
  if (at > 0 && frame < at) return null;
  if (xp >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        transformOrigin: origin,
        transform: `translate(${e.x + w.dx + x.x}px, ${e.y + w.dy + x.y}px) rotate(${e.rot + w.rot + x.rot}deg) scale(${e.scale * x.scale})`,
        opacity: e.opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Wraps any SVG/HTML so it gets a rough cream paper border + shadow (a cut-out sticker). */
export const Sticker: React.FC<{
  small?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ small = false, style, children }) => (
  <div
    style={{
      filter: `url(#${small ? "kl-sticker-sm" : "kl-sticker"})`,
      ...style,
    }}
  >
    {children}
  </div>
);
