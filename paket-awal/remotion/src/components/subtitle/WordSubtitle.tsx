import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../../theme";
import type { CaptionPage, WordCaption } from "./wordCaptions";

// Word-by-word burned-in subtitle ("karaoke" style).
//  - One page = max. 2 lines (pages are measured in calculateMetadata, see wordCaptions.paginate).
//  - Spoken words are white, upcoming words dimmed, the word being spoken sits on a pill in the brand accent colour (src/theme.ts).
//  - Special terms (`terms`, e.g. foreign words) are tinted so they stand out from Indonesian.
// Lives in the band y≈1380–1540: above the bottom ~350 px and clear of the right ~120 px
// (where TikTok / Shorts / Reels draw their own buttons and captions).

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

/**
 * Word text, with furigana when the bare word is in `furigana` (punctuation kept).
 * Markup "[漢字|かんじ]" as in <Jp/>; drawn as a small inline column (not <ruby>, whose
 * annotation Chrome drops under the active-word pill).
 */
const renderWord = (text: string, furigana?: Record<string, string>) => {
  if (!furigana) return text;
  const m = text.match(/^(.*?)([.,:;?!”")]*)$/);
  const core = m ? m[1] : text;
  const markup = furigana[core];
  if (!markup) return text;
  const parts: React.ReactNode[] = [];
  const re = /\[([^|\]]+)\|([^\]]+)\]/g;
  let last = 0;
  let k = 0;
  let r: RegExpExecArray | null;
  while ((r = re.exec(markup))) {
    if (r.index > last) parts.push(<span key={k++}>{markup.slice(last, r.index)}</span>);
    parts.push(
      <span key={k++} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "bottom" }}>
        <span style={{ fontSize: "0.4em", lineHeight: 1.1, letterSpacing: "0.04em", whiteSpace: "nowrap" }}>{r[2]}</span>
        <span style={{ lineHeight: 1.2 }}>{r[1]}</span>
      </span>,
    );
    last = r.index + r[0].length;
  }
  if (last < markup.length) parts.push(<span key={k++}>{markup.slice(last)}</span>);
  return (
    <>
      {parts}
      {m ? m[2] : ""}
    </>
  );
};

export const WordSubtitle: React.FC<{
  pages: CaptionPage[];
  terms?: string[];
  top?: number;
  height?: number;
  /** Optional furigana: displayed word (without punctuation) → Jp markup, e.g. { 日本語: "[日本語|にほんご]" }. */
  furigana?: Record<string, string>;
}> = ({ pages, terms = [], top = 1380, height = 160, furigana }) => {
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
          const color = isActive ? "#FFFFFF" : mask[i] ? BRAND.termTint : "#FFFFFF";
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
                      background: mask[i] ? BRAND.accentDeep : BRAND.accent,
                      zIndex: 0,
                      scale: interpolate(frame, [wStart - 1, wStart + 5], [0.6, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                        easing: Easing.spring({ damping: 14 }),
                      }),
                    }}
                  />
                )}
                <span style={{ position: "relative", zIndex: 1 }}>{renderWord(w.text.trim(), furigana)}</span>
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
