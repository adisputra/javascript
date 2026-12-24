import React, { createContext, useContext } from "react";
import { BRAND } from "../../theme";

// Visual look for the Unit 15 engine. "flat" = everything as before (default). "clay" (videos from 77, Kang Adis 24 Dec):
// neumorphism for surfaces (cards the colour of the background, raised by a light top-left + brown-cream bottom-right
// shadow; empty slots and the progress track sunk in) and claymorphism for objects (pills, numbers, A/B, icons, figures:
// soft radial gradient with a light top and a darker bottom, inner shadows, soft drop shadow).
// Cheap on purpose (v76 lesson): plain box-shadows and gradients only, no filter / backdrop-filter. Shadows are
// brown-cream, never orange (orange shadows on cream read as pink).
export type Look = "flat" | "clay";
export const LookCtx = createContext<Look>("flat");
export const useLook = () => useContext(LookCtx);
export const useClay = () => useContext(LookCtx) === "clay";

export const CLAY_BG = "#F3E9DE";
/** Neumorphic raised surface. */
export const RAISED = "-14px -14px 28px rgba(255,255,255,0.95), 16px 18px 34px rgba(140,100,70,0.40)";
/** Smaller raised surface (icon bases, chips). */
export const RAISED_SM = "-7px -7px 14px rgba(255,255,255,0.95), 8px 9px 18px rgba(140,100,70,0.36)";
/** Card corner radius in clay (rounder than flat). */
export const CLAY_RADIUS = 56;
/** Emphasis surface: warm yellow-cream (never a pink-ish tint on cream). */
export const CLAY_EMPH = "#FBF1D8";
/** Surface colour in clay: no background → CLAY_BG; the flat pale-orange tints (read pink on cream) → CLAY_EMPH. */
const PINKISH = ["#FFF0E6", "#FFF3EA", "#FFE8DA", "#FFEEE4", "#FFE6D3", "#FFF4EC", "#FFF7F0"];
export const clayTint = (bg?: React.CSSProperties["background"]) =>
  bg === undefined ? CLAY_BG : typeof bg === "string" && PINKISH.includes(bg.toUpperCase()) ? CLAY_EMPH : bg;
/** Orange text smaller than 44 px on cream: darker than #C2410C so contrast stays ≥ 4.5:1 (5.4:1 on CLAY_BG). */
export const CLAY_TXT_O = "#A8370A";
/** Inactive text on cream (5.2:1 on CLAY_BG). */
export const CLAY_MUTED = "#6B5E57";
/** Neumorphic sunken slot. */
export const SUNKEN = "inset 6px 6px 12px rgba(146,108,78,0.28), inset -6px -6px 12px rgba(255,255,255,0.9)";
/** Clay object: inner shadows + soft drop shadow. */
export const CLAY_SHADOW = "inset -5px -7px 12px rgba(70,30,8,0.22), inset 5px 6px 10px rgba(255,236,210,0.55), 0 8px 16px rgba(120,80,50,0.26)";

const hex = (c: string) => {
  const h = c.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const toHex = (v: number[]) => "#" + v.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("").toUpperCase();
const mix = (a: string, b: string, k: number) => {
  const A = hex(a);
  const B = hex(b);
  return toHex(A.map((x, i) => x + (B[i] - x) * k));
};
const isOrange = (c: string) => {
  const [r, g, b] = hex(c);
  return r > 180 && r > g + 40 && g > b;
};
/** Light and dark tones of a clay colour (orange goes lighter toward yellow-orange, never toward white/pink). */
export const clayTones = (c: string) => ({
  light: isOrange(c) ? mix(c, "#FFC27A", 0.5) : mix(c, "#FFFFFF", 0.38),
  dark: isOrange(c) ? mix(c, "#7A2A06", 0.32) : mix(c, "#2B1D16", 0.28),
});
export const clayFill = (c: string) => {
  const { light, dark } = clayTones(c);
  return `radial-gradient(circle at 32% 26%, ${light} 0%, ${c} 52%, ${dark} 100%)`;
};

/** SVG fill colours that become clay gradients in "clay" (icons, figures). */
const PALETTE = [
  BRAND.orange,
  BRAND.orangeDeep,
  "#F3C9A2",
  "#3A2A21",
  "#6F8FAF",
  "#4A4E57",
  "#C7AE8A",
  "#7E8C99",
  "#DADADA",
  "#D9D9D9",
  "#F4A261",
  "#FFD8BF",
  "#B9ADA5",
  "#2F9E44",
  "#D9AE7C",
  "#C59A6A",
];
const gid = (c: string) => "clay-" + c.replace("#", "").toUpperCase();

/** Put once at the root: gradient defs + CSS that swaps those fills for gradients inside `.clay`. */
export const ClayDefs: React.FC = () => (
  <>
    <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
      <defs>
        {PALETTE.map((c) => {
          const { light, dark } = clayTones(c);
          return (
            <radialGradient key={c} id={gid(c)} cx="0.36" cy="0.28" r="0.85">
              <stop offset="0" stopColor={light} />
              <stop offset="0.55" stopColor={c} />
              <stop offset="1" stopColor={dark} />
            </radialGradient>
          );
        })}
      </defs>
    </svg>
    <style>{PALETTE.map((c) => `.clay svg [fill="${c}" i] { fill: url(#${gid(c)}); }`).join("\n")}</style>
  </>
);
