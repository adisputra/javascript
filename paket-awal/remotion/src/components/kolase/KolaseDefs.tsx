import React from "react";
import { BRAND } from "../../theme";

// Shared SVG <defs> for the "kolase" (Vox-style paper collage) look.
// Render <KolaseDefs /> ONCE at the root of a composition; every kolase component refers to
// these filters/patterns by id through CSS `filter: url(#…)` (works on HTML and SVG).
// Everything is procedural (feTurbulence noise), no downloaded textures.

export const KOLASE = {
  paper: "#EFE6D3", // warm cream (never pure white)
  paperLight: "#F7F0E1",
  paperDark: "#E2D5BC",
  news: "#E4DED0", // old newsprint
  kraft: "#B99A73", // desk under the sheets
  ink: "#2B1D16",
  inkSoft: "#5A4638",
  grey: "#9C948A",
  greyLight: "#C9C2B6",
  // Brand colours come from src/theme.ts (ganti sesuai merek channel).
  accent: BRAND.accent,
  accentDeep: BRAND.accentDeep,
  accentTint: BRAND.accentTint, // stabilo highlight on cream
  fiber: "#FBF7EE", // white torn-paper rim
};

/** Torn-edge filters: id `kl-torn-<n>` (n = 0…TORN_VARIANTS-1, different noise seeds). */
export const TORN_VARIANTS = 6;
export const tornId = (seed: number, fine = false) =>
  `kl-torn${fine ? "f" : ""}-${((seed % TORN_VARIANTS) + TORN_VARIANTS) % TORN_VARIANTS}`;

export const KolaseDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
    <defs>
      {Array.from({ length: TORN_VARIANTS }).map((_, i) => (
        <React.Fragment key={i}>
          {/* Coarse torn edge (paper shape). */}
          <filter
            id={`kl-torn-${i}`}
            x="-8%"
            y="-8%"
            width="116%"
            height="116%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.035"
              numOctaves={4}
              seed={i * 7 + 3}
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale={16}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          {/* Fine, spiky edge (white fibre rim under coloured paper). */}
          <filter
            id={`kl-tornf-${i}`}
            x="-8%"
            y="-8%"
            width="116%"
            height="116%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.09"
              numOctaves={3}
              seed={i * 11 + 5}
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale={22}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </React.Fragment>
      ))}
      {/* Paper grain (fine dark specks + soft fibre blotches). 3 seeds so the grain can "boil". */}
      {[0, 1, 2].map((i) => (
        <React.Fragment key={`g${i}`}>
          <filter id={`kl-grain-${i}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves={2}
              seed={i * 13 + 1}
              stitchTiles="stitch"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.17  0 0 0 0 0.11  0 0 0 0 0.08  -2.2 0 0 0 1.25"
            />
          </filter>
          <filter id={`kl-blotch-${i}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012"
              numOctaves={3}
              seed={i * 17 + 2}
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.2  1.6 0 0 0 -0.7"
            />
          </filter>
        </React.Fragment>
      ))}
      {/* Sticker cut-out: rough cream paper border around anything with alpha + soft shadow. */}
      <filter id="kl-sticker" x="-25%" y="-25%" width="150%" height="150%">
        <feMorphology
          in="SourceAlpha"
          operator="dilate"
          radius={10}
          result="d"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.07"
          numOctaves={3}
          seed={9}
          result="n"
        />
        <feDisplacementMap
          in="d"
          in2="n"
          scale={12}
          xChannelSelector="R"
          yChannelSelector="G"
          result="rough"
        />
        <feFlood floodColor={KOLASE.fiber} />
        <feComposite in2="rough" operator="in" result="paper" />
        <feGaussianBlur in="rough" stdDeviation={5} />
        <feOffset dx={5} dy={9} result="bo" />
        <feFlood floodColor={KOLASE.ink} floodOpacity={0.32} />
        <feComposite in2="bo" operator="in" result="shadow" />
        <feMerge>
          <feMergeNode in="shadow" />
          <feMergeNode in="paper" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      {/* Same, thinner border (small icons, letters). */}
      <filter id="kl-sticker-sm" x="-25%" y="-25%" width="150%" height="150%">
        <feMorphology
          in="SourceAlpha"
          operator="dilate"
          radius={6}
          result="d"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.1"
          numOctaves={3}
          seed={4}
          result="n"
        />
        <feDisplacementMap
          in="d"
          in2="n"
          scale={8}
          xChannelSelector="R"
          yChannelSelector="G"
          result="rough"
        />
        <feFlood floodColor={KOLASE.fiber} />
        <feComposite in2="rough" operator="in" result="paper" />
        <feGaussianBlur in="rough" stdDeviation={3} />
        <feOffset dx={3} dy={6} result="bo" />
        <feFlood floodColor={KOLASE.ink} floodOpacity={0.3} />
        <feComposite in2="bo" operator="in" result="shadow" />
        <feMerge>
          <feMergeNode in="shadow" />
          <feMergeNode in="paper" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      {/* Halftone dots (newsprint). Units = px of the element that uses the pattern. */}
      <pattern
        id="kl-dots"
        width={9}
        height={9}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(30)"
      >
        <circle cx={4.5} cy={4.5} r={2.1} fill={KOLASE.ink} />
      </pattern>
      <pattern
        id="kl-dots-big"
        width={16}
        height={16}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(30)"
      >
        <circle cx={8} cy={8} r={4.2} fill={KOLASE.ink} />
      </pattern>
      <pattern
        id="kl-dots-w"
        width={9}
        height={9}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(30)"
      >
        <circle cx={4.5} cy={4.5} r={2.1} fill="#fff" />
      </pattern>
      <pattern
        id="kl-dots-big-w"
        width={16}
        height={16}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(30)"
      >
        <circle cx={8} cy={8} r={4.2} fill="#fff" />
      </pattern>
      {/* Masks to print halftone dots in any colour: <rect fill={c} mask="url(#kl-dm-s)" />. */}
      <mask id="kl-dm-s" maskContentUnits="userSpaceOnUse">
        <rect width={4000} height={4000} fill="url(#kl-dots-w)" />
      </mask>
      <mask id="kl-dm-b" maskContentUnits="userSpaceOnUse">
        <rect width={4000} height={4000} fill="url(#kl-dots-big-w)" />
      </mask>
      <pattern
        id="kl-hatch"
        width={14}
        height={14}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width={5} height={14} fill={KOLASE.ink} />
      </pattern>
      {/* Low-frequency patches: halftone shows only in some areas, like worn print. */}
      <filter id="kl-patches" x="0" y="0" width="100%" height="100%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.0035"
          numOctaves={2}
          seed={21}
        />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.6 0 0 0 -1.05"
        />
      </filter>
      <mask
        id="kl-patch-mask"
        maskUnits="userSpaceOnUse"
        x={0}
        y={0}
        width={1080}
        height={1920}
      >
        <rect width={1080} height={1920} filter="url(#kl-patches)" />
      </mask>
    </defs>
  </svg>
);
