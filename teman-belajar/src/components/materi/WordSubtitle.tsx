import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../../theme";
import type { CaptionPage, WordCaption } from "./wordCaptions";

// Word-by-word burned-in subtitle ("karaoke" style).
//  - One page = max. 2 lines (pages are measured in calculateMetadata, see wordCaptions.paginate).
//  - Spoken words are white, upcoming words dimmed, the word being spoken sits on an orange pill.
//  - Japanese romaji terms (hiyari hatto, …) are tinted so they stand out from Indonesian.
// Lives in the band y≈1380–1540: above the 350 px TikTok UI and clear of the 120 px right column.

export const SUBTITLE_FONT_SIZE = 46;
export const SUBTITLE_FONT_WEIGHT = 700;
/** Text width used for page measurement (box 876 px − padding − room for the pill). */
export const SUBTITLE_TEXT_WIDTH = 790;

const norm = (s: string) => s.trim().replace(/^[“"(]+|[.,:;?!”")]+$/g, "").toLowerCase();

/** Indexes of words that belong to one of the (multi-word) `terms`. */
const termMask = (words: WordCaption[], terms: string[]) => {
  const mask = words.map(() => false);
  const ts = terms.map((t) => t.toLowerCase().split(" "));
  words.forEach((_, i) => {
    ts.forEach((t) => {
      if (t.every((tw, k) => words[i + k] && norm(words[i + k].text) === tw)) t.forEach((__, k) => (mask[i + k] = true));
    });
  });
  return mask;
};

export const WordSubtitle: React.FC<{
  pages: CaptionPage[];
  terms?: string[];
  top?: number;
  height?: number;
}> = ({ pages, terms = [], top = 1380, height = 160 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const page = pages.find((p) => ms >= p.startMs && ms < p.endMs);
  if (!page) return null;
  const pageStart = (page.startMs / 1000) * fps;
  const mask = termMask(page.words, terms);
  // The active word stays lit until the next word starts (no flicker in short pauses).
  let active = -1;
  page.words.forEach((w, i) => {
    if (ms >= w.startMs) active = i;
  });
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
          background: "rgba(30,18,12,0.82)",
          borderRadius: 26,
          padding: "12px 26px 14px",
          fontSize: SUBTITLE_FONT_SIZE,
          fontWeight: SUBTITLE_FONT_WEIGHT,
          lineHeight: 1.36,
          textAlign: "center",
          maxWidth: "100%",
          opacity: interpolate(frame, [pageStart - 1, pageStart + 4], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [pageStart - 1, pageStart + 8], ["0px 14px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        {page.words.map((w, i) => {
          const isActive = i === active;
          const wStart = (w.startMs / 1000) * fps;
          const color = isActive ? "#FFFFFF" : mask[i] ? "#FFC078" : "#FFFFFF";
          return (
            <React.Fragment key={i}>
              {i > 0 ? (page.words[i - 1].lineBreakAfter ? <br /> : " ") : null}
              <span
                style={{
                  display: "inline-block",
                  position: "relative",
                  color,
                  opacity: i <= active ? 1 : 0.5,
                }}
              >
                {isActive && (
                  <span
                    style={{
                      position: "absolute",
                      inset: "2px -9px 0px",
                      borderRadius: 12,
                      background: mask[i] ? BRAND.orangeDeep : BRAND.orange,
                      zIndex: 0,
                      scale: interpolate(frame, [wStart - 1, wStart + 5], [0.6, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                        easing: Easing.spring({ damping: 14 }),
                      }),
                    }}
                  />
                )}
                <span style={{ position: "relative" }}>{w.text.trim()}</span>
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
