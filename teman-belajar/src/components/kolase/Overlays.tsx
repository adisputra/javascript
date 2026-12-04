import React from "react";
import { useGrainMode, type GrainMode } from "./motion";
import {
  AbsoluteFill,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";

// Overlays, sound effects and the scene transition of the kolase style.

/** Newsprint halftone in patches + boiling paper grain over everything (below the subtitle). */
export const PrintOverlay: React.FC<{
  dots?: number;
  grain?: number;
  grainMode?: GrainMode;
}> = ({ dots = 0.1, grain = 0.22, grainMode }) => {
  const frame = useCurrentFrame();
  const ctxMode = useGrainMode();
  const mode = grainMode ?? ctxMode;
  const g = mode === "boil" ? Math.floor(frame / 3) % 3 : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", inset: 0, mixBlendMode: "multiply" }}
      >
        <rect
          width={1080}
          height={1920}
          fill="url(#kl-dots)"
          mask="url(#kl-patch-mask)"
          opacity={dots}
        />
        {mode === "screen" && (
          <rect
            width={1080}
            height={1920}
            filter="url(#kl-blotch-0)"
            opacity={0.28}
          />
        )}
        <rect
          width={1080}
          height={1920}
          filter={`url(#kl-grain-${g})`}
          opacity={mode === "screen" ? grain * 1.5 : grain}
        />
      </svg>
      {/* soft vignette, like a photographed desk */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(43,29,22,0.16) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

export type SfxName = "tear" | "swish" | "thud" | "slap" | "marker";
export type SfxCue = { at: number; name: SfxName; volume?: number };

/** Default loudness per effect (always under the narration). */
const SFX_VOLUME: Record<SfxName, number> = {
  tear: 0.42,
  swish: 0.4,
  thud: 0.38,
  slap: 0.4,
  marker: 0.32,
};

/** Plays every cue at its absolute frame. Files: public/<dir>/<name>.wav (dok01/sfx = synthesised, dok01/sfx_real = licensed recordings). */
export const SfxTrack: React.FC<{
  cues: SfxCue[];
  dir: string;
  gain?: number;
  /** Per-effect loudness for this file set (falls back to SFX_VOLUME). */
  volumes?: Partial<Record<SfxName, number>>;
  /** Per-effect file path under public/ that overrides `${dir}/${name}.wav`. */
  files?: Partial<Record<SfxName, string>>;
}> = ({ cues, dir, gain = 1, volumes, files }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {cues.map((c, i) => (
        <Sequence
          key={i}
          from={Math.max(0, c.at)}
          durationInFrames={Math.round(0.8 * fps)}
          name={`SFX ${c.name}`}
          layout="none"
        >
          <Audio
            src={staticFile(files?.[c.name] ?? `${dir}/${c.name}.wav`)}
            volume={
              (c.volume ?? volumes?.[c.name] ?? SFX_VOLUME[c.name]) * gain
            }
          />
        </Sequence>
      ))}
    </>
  );
};

/**
 * Scene transition: the new paper sheet is slid onto the desk from below with a small rotation
 * (and bounce); the old sheet stays and darkens slightly as it gets covered.
 */
const PaperSlide: React.FC<
  TransitionPresentationComponentProps<{ from: "up" | "right" }>
> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps,
}) => {
  if (presentationDirection === "exiting") {
    return (
      <AbsoluteFill
        style={{
          filter: `brightness(${1 - 0.18 * p})`,
          scale: String(1 - 0.03 * p),
        }}
      >
        {children}
      </AbsoluteFill>
    );
  }
  const u = 1 - p;
  const tr =
    passedProps.from === "up"
      ? `translate(${u * 120}px, ${u * 2050}px) rotate(${u * 9}deg)`
      : `translate(${u * 1250}px, ${u * 160}px) rotate(${u * 8}deg)`;
  return (
    <AbsoluteFill style={{ transform: tr, transformOrigin: "50% 100%" }}>
      {children}
    </AbsoluteFill>
  );
};
export const paperSlide = (
  from: "up" | "right" = "up",
): TransitionPresentation<{ from: "up" | "right" }> => ({
  component: PaperSlide,
  props: { from },
});
