// Word-level captions from a TTS/STT timing file, in the @remotion/captions `Caption` format.
//
// Input format (public/<id>/vo.json):
//   { segments: [{ text, words: [{ text, start_time, end_time }] }] }   (seconds, relative to vo.wav)
// Space tokens are dropped; every caption gets a leading space (Remotion captions are whitespace
// sensitive), and `pageBreakAfter` marks where a subtitle page ends.
import type { Caption } from "@remotion/captions";
import { fillTextBox } from "@remotion/layout-utils";

export type VoWord = { text: string; start_time: number; end_time: number };
export type VoJson = { segments: { text: string; words: VoWord[] }[] };

/** A caption that also remembers which narration segment (sentence group) it came from. */
export type WordCaption = Caption & { segment: number };

export const toWordCaptions = (vo: VoJson, offsetSec: number): WordCaption[] => {
  const out: WordCaption[] = [];
  vo.segments.forEach((seg, segment) => {
    seg.words.forEach((w) => {
      const text = w.text.trim();
      if (!text) return;
      const startMs = Math.round((w.start_time + offsetSec) * 1000);
      const endMs = Math.round((w.end_time + offsetSec) * 1000);
      out.push({ text: ` ${text}`, startMs, endMs, timestampMs: Math.round((startMs + endMs) / 2), confidence: null, segment });
    });
  });
  return out;
};

export type SubtitleStyle = { fontFamily: string; fontSize: number; fontWeight: number; maxWidth: number };

/**
 * Sets `pageBreakAfter` so every page fits in at most two lines of the subtitle box
 * (measured with @remotion/layout-utils, so fonts must be loaded first).
 * Pages always end at a segment end or after . ? ! and prefer to end after a comma
 * once the page is reasonably full.
 */
export const paginate = (caps: WordCaption[], style: SubtitleStyle, softChars = 30): WordCaption[] => {
  const out = caps.map((c) => ({ ...c, pageBreakAfter: false }));
  const measure = (words: WordCaption[]) => {
    const box = fillTextBox({ maxBoxWidth: style.maxWidth, maxLines: 2 });
    return words.some(
      (w) =>
        box.add({
          text: w.text,
          fontFamily: style.fontFamily,
          fontSize: style.fontSize,
          fontWeight: String(style.fontWeight),
        }).exceedsBox,
    );
  };
  let page: WordCaption[] = [];
  out.forEach((c, i) => {
    const next = out[i + 1];
    // Would adding this word overflow two lines? Then close the page before it.
    if (page.length && measure([...page, c])) {
      out[i - 1].pageBreakAfter = true;
      page = [];
    }
    page.push(c);
    const chars = page.reduce((a, w) => a + w.text.length, 0);
    const sentenceEnd = /[.?!]$/.test(c.text);
    // Characters left in this sentence: never leave a tiny orphan ("tidak.") on its own page.
    let rest = 0;
    for (let j = i + 1; j < out.length && out[j].segment === c.segment; j++) {
      rest += out[j].text.length;
      if (/[.?!]$/.test(out[j].text)) break;
    }
    const commaBreak = /[,:]$/.test(c.text) && chars >= softChars && rest >= 16;
    const segmentEnd = !next || next.segment !== c.segment;
    if (sentenceEnd || commaBreak || segmentEnd) {
      c.pageBreakAfter = true;
      page = [];
    }
  });
  return out;
};

export type CaptionPage = { startMs: number; endMs: number; words: WordCaption[] };

/** Groups paginated captions into pages. A page stays up until the next one starts (short gaps) or `holdMs` after its last word. */
export const toPages = (caps: WordCaption[], holdMs = 500, maxGapMs = 1200): CaptionPage[] => {
  const pages: CaptionPage[] = [];
  let cur: WordCaption[] = [];
  caps.forEach((c) => {
    cur.push(c);
    if (c.pageBreakAfter) {
      pages.push({ startMs: cur[0].startMs, endMs: c.endMs, words: cur });
      cur = [];
    }
  });
  if (cur.length) pages.push({ startMs: cur[0].startMs, endMs: cur[cur.length - 1].endMs, words: cur });
  pages.forEach((p, i) => {
    const next = pages[i + 1];
    p.endMs = next && next.startMs - p.endMs <= maxGapMs ? next.startMs : p.endMs + holdMs;
  });
  return pages;
};

const norm = (s: string) => s.trim().replace(/^[“"(]+|[.,:;?!”")]+$/g, "");

/**
 * Finds narration words by text (case-sensitive, punctuation ignored), always searching
 * forward from `afterSec` so repeated words ("Satu", "Kalau", "hiyari") resolve to the right one.
 */
export const makeFinder = (caps: WordCaption[]) => {
  const find = (text: string, afterSec = 0) => {
    const c = caps.find((w) => norm(w.text) === text && w.startMs >= afterSec * 1000 - 1);
    if (!c) throw new Error(`Word "${text}" not found after ${afterSec}s`);
    return c;
  };
  return {
    /** Start (seconds) of the first word `text` at/after `afterSec`. */
    at: (text: string, afterSec = 0) => find(text, afterSec).startMs / 1000,
    /** End (seconds) of the first word `text` at/after `afterSec`. */
    endOf: (text: string, afterSec = 0) => find(text, afterSec).endMs / 1000,
    lastEnd: () => (caps.length ? caps[caps.length - 1].endMs / 1000 : 0),
  };
};
