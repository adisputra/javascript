import React from "react";
import { AbsoluteFill } from "remotion";
import { BRAND, FONT } from "../../theme";
import { Jp } from "../Furigana";
import { CLAY_BG, CLAY_SHADOW, RAISED, SUNKEN, clayFill, useLook } from "./look";

// Fixed header for "video materi": thin progress bar at the very top, the series
// label (with furigana) and the priority pill. Sits above every scene except the logo card.
export const SeriesHeader: React.FC<{
  /** Furigana markup, e.g. "[介護|かいご]の[基本|きほん]⑤" */
  series: string;
  stars: number;
  /** 0..1 */
  progress: number;
}> = ({ series, stars, progress }) => {
  const clay = useLook() === "clay";
  return (
  <AbsoluteFill style={{ fontFamily: FONT, pointerEvents: "none" }}>
    <div style={clay ? { position: "absolute", top: 4, left: 8, right: 8, height: 14, borderRadius: 7, background: CLAY_BG, boxShadow: SUNKEN } : { position: "absolute", top: 0, left: 0, right: 0, height: 12, background: "rgba(43,29,22,0.12)" }}>
      <div
        style={{
          width: `${Math.min(1, Math.max(0, progress)) * 100}%`,
          height: "100%",
          background: `linear-gradient(90deg, ${BRAND.orange}, ${BRAND.orangeDeep})`,
          borderRadius: clay ? 7 : "0 6px 6px 0",
        }}
      />
    </div>
    <div style={{ position: "absolute", top: 48, left: 72, display: "flex", alignItems: "center", gap: 18 }}>
      <div
        style={{
          background: clay ? CLAY_BG : "#FFFFFF",
          border: `${clay ? 4 : 5}px solid ${BRAND.orange}`,
          borderRadius: 999,
          padding: "6px 30px 10px",
          fontSize: 46,
          fontWeight: 900,
          color: BRAND.ink,
          lineHeight: 1.15,
          boxShadow: clay ? RAISED : "0 6px 0 rgba(232,89,12,0.18)",
        }}
      >
        <Jp text={series} kanaColor={BRAND.orange} />
      </div>
      <StarPill stars={stars} />
    </div>
  </AbsoluteFill>
  );
};

export const StarPill: React.FC<{ stars: number; size?: number }> = ({ stars, size = 44 }) => {
  const clay = useLook() === "clay";
  return (
  <div
    style={{
      background: clay ? clayFill(BRAND.orangeDeep) : BRAND.orangeDeep,
      color: "#FFFFFF",
      borderRadius: 999,
      padding: `${size * 0.22}px ${size * 0.55}px`,
      fontSize: size,
      fontWeight: 900,
      letterSpacing: "0.08em",
      lineHeight: 1.1,
      boxShadow: clay ? CLAY_SHADOW : "0 6px 0 rgba(194,65,12,0.22)",
    }}
  >
    {"★".repeat(stars)}
  </div>
  );
};
