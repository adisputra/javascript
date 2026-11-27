import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT } from "../../theme";
import type { Cue } from "./timeline";

import { NBSP, escapeRe, chunkSubtitle, toSubtitleText } from "./subtitleText";

export { chunkSubtitle, toSubtitleText };

const Highlighted: React.FC<{ text: string; terms: string[]; color: string }> = ({ text, terms, color }) => {
  if (!terms.length) return <>{text}</>;
  const alts = [...terms]
    .sort((a, b) => b.length - a.length)
    .map((t) => escapeRe(t).replace(/ /g, `[ ${NBSP}]`))
    .join("|");
  const re = new RegExp(`(${alts})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} style={{ color }}>
            {part}
          </span>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
};

// Burned-in subtitle band. Lives at y≈1380–1540, above the 350 px that TikTok's UI covers,
// and clear of the 120 px action column on the right.
export const Subtitle: React.FC<{
  cues: Cue[];
  terms?: string[];
  top?: number;
  height?: number;
  /** Frames at the very start with no subtitle (so frame 0 stays a clean cover). */
  hideBefore?: number;
}> = ({ cues, terms = [], top = 1380, height = 160, hideBefore = 0 }) => {
  const frame = useCurrentFrame();
  if (frame < hideBefore) return null;
  const cue = cues.find((c) => !c.noSubtitle && frame >= c.start && frame < c.end);
  if (!cue) return null;
  const pages = chunkSubtitle(toSubtitleText(cue.text, terms), terms);
  const total = pages.reduce((a, p) => a + p.length, 0);
  // Narration ends ~gap before cue.end; spread pages over the cue proportionally to length.
  const span = cue.end - cue.start;
  let acc = 0;
  let page = pages[pages.length - 1];
  for (const p of pages) {
    const endAt = cue.start + (span * (acc + p.length)) / total;
    if (frame < endAt) {
      page = p;
      break;
    }
    acc += p.length;
  }
  const first = cue.start === 0 ? hideBefore : cue.start;
  const fade = interpolate(frame, [first, first + 4], [0.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top,
        height,
        left: 72,
        right: 132,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          background: "rgba(30,18,12,0.80)",
          color: "#FFFFFF",
          borderRadius: 26,
          padding: "14px 30px 16px",
          fontSize: 46,
          fontWeight: 700,
          lineHeight: 1.32,
          textAlign: "center",
          maxWidth: "100%",
          opacity: fade,
        }}
      >
        <Highlighted text={page} terms={terms} color="#FFC078" />
      </div>
    </div>
  );
};
