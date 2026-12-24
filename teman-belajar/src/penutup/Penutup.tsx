import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { popIn, useSpringAt } from "../components/materi/motion";
import { BRAND, FONT } from "../theme";

// Closing card without CTA (24 Dec): TB logo + orange line + temanbelajarjp.com. Used to re-close videos whose source
// is not in this repo (VideoKit 15–32): rendered as a short clip and joined with ffmpeg. Same look as the engine outro.
export const PENUTUP_SEC = 3.8;

export const PenutupSitus: React.FC<{ bg?: string }> = ({ bg = BRAND.bg }) => {
  const t = useSpringAt(2, 12);
  const line = useSpringAt(12);
  const site = useSpringAt(18, 200, 14);
  return (
    <AbsoluteFill style={{ backgroundColor: bg, alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ marginTop: -180, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <Img src={staticFile("TB_logo_horizontal.png")} style={{ width: 820, ...popIn(t, 0.7) }} />
        <div style={{ height: 12, width: 520 * line, borderRadius: 6, background: `linear-gradient(90deg, ${BRAND.orange}, ${BRAND.orangeDeep})` }} />
        <div style={{ fontSize: 76, fontWeight: 900, color: BRAND.orangeDeep, letterSpacing: 1, whiteSpace: "nowrap", clipPath: `inset(0 ${(1 - site) * 100}% 0 0)` }}>
          temanbelajarjp.com
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Transparent overlay: neutral quiz pill for VideoKit videos (covers the old "Jawab di komentar!" pill). */
export const PilPilihAB: React.FC<{ x: number; y: number; w: number; h: number; bg: string; ink: string }> = ({ x, y, w, h, bg, ink }) => (
  <AbsoluteFill>
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: h / 2,
        background: bg,
        color: ink,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        fontSize: 54,
        fontWeight: 900,
      }}
    >
      Pilih A atau B?
    </div>
  </AbsoluteFill>
);
