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

/** A caption with page/line layout decided by `paginate`. `lineBreakAfter` forces a line break inside a page. */
export type PagedCaption = WordCaption & { pageBreakAfter?: boolean; lineBreakAfter?: boolean };

/** Word groups that must never be split over two lines or two pages. */
export const KEEP_TOGETHER = ["A atau B"];

const bare = (s: string) => s.trim().replace(/^[“"(]+|[.,:;?!”")]+$/g, "").toLowerCase();
const isSentenceEnd = (c: WordCaption) => /[.?!][”")]?$/.test(c.text);
const isComma = (c: WordCaption) => /[,:;]$/.test(c.text);

/**
 * Sets `pageBreakAfter` so every page fits in at most two lines of the subtitle box
 * (measured with @remotion/layout-utils, so fonts must be loaded first).
 * Pages always end at a segment end or after . ? ! and prefer to end after a comma
 * once the page is reasonably full.
 * Then tidies the layout:
 *  - no page of only 1–2 words that continues a sentence (merged into the previous page, or the
 *    previous page is split earlier, preferably after a comma);
 *  - no second line of only 1–2 words when words can move down from line 1 (`lineBreakAfter`);
 *  - groups in `keepTogether` ("A atau B") are never split over lines or pages.
 */
export const paginate = (
  caps: WordCaption[],
  style: SubtitleStyle,
  softChars = 30,
  keepTogether: string[] = KEEP_TOGETHER,
  /** words that never end a line or page (e.g. Indonesian prepositions "di", "ke"); off unless given (videos from 81). */
  noBreakAfter: string[] = [],
): PagedCaption[] => {
  const out: PagedCaption[] = caps.map((c) => ({ ...c, pageBreakAfter: false, lineBreakAfter: false }));
  const font = {
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: String(style.fontWeight),
  };
  /** Does this run of words overflow `maxLines` lines? */
  const overflows = (words: WordCaption[], maxLines = 2) => {
    const box = fillTextBox({ maxBoxWidth: style.maxWidth, maxLines });
    return words.some((w) => box.add({ text: w.text, ...font }).exceedsBox);
  };
  /** Index (within `words`) of the first word that the browser would wrap onto line 2, or -1. */
  const naturalWrap = (words: WordCaption[]) => {
    const box = fillTextBox({ maxBoxWidth: style.maxWidth, maxLines: 3 });
    for (let i = 0; i < words.length; i++) if (box.add({ text: words[i].text, ...font }).newLine && i > 0) return i;
    return -1;
  };
  const width = (words: WordCaption[]) => words.reduce((a, w) => a + w.text.length, 0);

  // Positions i where a break between out[i] and out[i+1] would split a keep-together group.
  const noBreak = new Set<number>();
  keepTogether.forEach((g) => {
    const parts = g.toLowerCase().split(" ");
    out.forEach((_, i) => {
      if (parts.every((p, k) => out[i + k] && bare(out[i + k].text) === p))
        for (let k = 0; k < parts.length - 1; k++) noBreak.add(i + k);
    });
  });
  // A preposition stays with the word after it ("ke / fasilitas" → next page starts with "ke").
  if (noBreakAfter.length) {
    const set = new Set(noBreakAfter.map((w) => w.toLowerCase()));
    out.forEach((c, i) => {
      if (set.has(c.text.trim().toLowerCase()) && out[i + 1] && out[i + 1].segment === c.segment) noBreak.add(i);
    });
  }

  // 1) Greedy pass.
  let page: WordCaption[] = [];
  out.forEach((c, i) => {
    const next = out[i + 1];
    // Would adding this word overflow two lines? Then close the page before it (not inside a group).
    if (page.length && overflows([...page, c])) {
      let j = i - 1;
      while (noBreak.has(j) && j > i - page.length) j--;
      out[j].pageBreakAfter = true;
      page = out.slice(j + 1, i);
    }
    page.push(c);
    const chars = page.reduce((a, w) => a + w.text.length, 0);
    // Characters left in this sentence: never leave a tiny orphan ("tidak.") on its own page.
    let rest = 0;
    for (let j = i + 1; j < out.length && out[j].segment === c.segment; j++) {
      rest += out[j].text.length;
      if (isSentenceEnd(out[j])) break;
    }
    const commaBreak = isComma(c) && chars >= softChars && rest >= 16 && !noBreak.has(i);
    const segmentEnd = !next || next.segment !== c.segment;
    if (isSentenceEnd(c) || commaBreak || segmentEnd) {
      c.pageBreakAfter = true;
      page = [];
    }
  });

  // 2) Short pages: a 1–2 word page that continues the previous page's sentence.
  const pageRanges = () => {
    const r: [number, number][] = [];
    let s0 = 0;
    out.forEach((c, i) => {
      if (c.pageBreakAfter || i === out.length - 1) {
        r.push([s0, i]);
        s0 = i + 1;
      }
    });
    return r;
  };
  let ranges = pageRanges();
  for (let k = 1; k < ranges.length; k++) {
    const [ps, pe] = ranges[k];
    const [qs, qe] = ranges[k - 1];
    if (pe - ps + 1 > 2) continue;
    if (out[qe].segment !== out[ps].segment || isSentenceEnd(out[qe])) continue;
    const merged = out.slice(qs, pe + 1);
    let changed = false;
    if (!overflows(merged)) {
      out[qe].pageBreakAfter = false; // a) merge into the previous page
      changed = true;
    } else {
      // b) split the previous page earlier: Q[qs..j] stays, Q[j+1..qe] moves to this page.
      let best = -1;
      let bestCost = Infinity;
      for (let j = qs + 2; j < qe; j++) {
        if (noBreak.has(j)) continue;
        const moved = out.slice(j + 1, pe + 1);
        if (moved.length < 3 || overflows(moved)) continue;
        const cost = Math.abs(width(out.slice(qs, j + 1)) - width(moved)) - (isComma(out[j]) ? 1000 : 0);
        if (cost < bestCost) {
          bestCost = cost;
          best = j;
        }
      }
      if (best >= 0) {
        out[qe].pageBreakAfter = false;
        out[best].pageBreakAfter = true;
        changed = true;
      }
    }
    if (changed) {
      ranges = pageRanges();
      k = 0; // re-scan from the start; ranges changed
    }
  }

  // 3) Lines: avoid a 1–2 word second line (or a split group) when words can move down from line 1.
  ranges.forEach(([ps, pe]) => {
    const words = out.slice(ps, pe + 1);
    const wrap = naturalWrap(words); // first index on line 2
    if (wrap < 0) return;
    const fits = (b: number) => !overflows(words.slice(0, b), 1) && !overflows(words.slice(b), 1);
    // a) Don't push the end of the first clause onto line 2: "komentar, A atau B?" → break after the comma.
    for (let b = words.length - 2; b > wrap; b--) {
      if (isComma(words[b - 1]) && !noBreak.has(ps + b - 1) && fits(b)) {
        out[ps + b - 1].lineBreakAfter = true;
        return;
      }
    }
    // b) A 1–2 word second line, or a split keep-together group: move words down from line 1.
    const line2Words = words.length - wrap;
    const splitsGroup = noBreak.has(ps + wrap - 1);
    let best = splitsGroup ? -1 : wrap;
    if (line2Words <= 2 || splitsGroup) {
      let bestCost = Infinity;
      for (let b = 1; b < wrap; b++) {
        // break after words[b-1]; line 2 = words[b..]
        if (noBreak.has(ps + b - 1)) continue;
        const comma = isComma(words[b - 1]);
        if ((b < 2 && !comma) || !fits(b)) continue;
        const cost = Math.abs(width(words.slice(0, b)) - width(words.slice(b))) - (comma ? 1000 : 0);
        if (cost <= bestCost) {
          bestCost = cost; // ties: keep more words on line 1
          best = b;
        }
      }
    }
    // The browser box is a little wider than the measured width, so the chosen wrap is always
    // made explicit: the page looks exactly as measured.
    if (best > 0) out[ps + best - 1].lineBreakAfter = true;
  });
  return out;
};

export type CaptionPage = { startMs: number; endMs: number; words: PagedCaption[] };

/** Groups paginated captions into pages. A page stays up until the next one starts (short gaps) or `holdMs` after its last word. */
export const toPages = (caps: PagedCaption[], holdMs = 500, maxGapMs = 1200): CaptionPage[] => {
  const pages: CaptionPage[] = [];
  let cur: PagedCaption[] = [];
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
