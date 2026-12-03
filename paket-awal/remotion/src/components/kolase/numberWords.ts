// Subtitle helper: spoken Indonesian numbers → digits (and romaji terms → kanji) ("dua ribu empat puluh" → "2040").
// Works on word captions from wordCaptions.toWordCaptions, BEFORE paginate().
// A rule replaces a run of spoken words (punctuation ignored) with one caption spanning the run;
// if `to` has as many words as the run, the words are replaced one by one (keeps timing per word).
import type { WordCaption } from "../subtitle/wordCaptions";

export type NumberRule = { from: string; to: string };

const bare = (s: string) =>
  s
    .trim()
    .replace(/^[“"(]+|[.,:;?!”")]+$/g, "")
    .toLowerCase();
const trailing = (s: string) => (s.trim().match(/[.,:;?!”")]+$/) ?? [""])[0];

export const digitsInCaptions = (
  caps: WordCaption[],
  rules: NumberRule[],
): WordCaption[] => {
  const out: WordCaption[] = [];
  // Longest rules first, so "dua ribu dua puluh enam" wins over "dua ribu".
  const rs = rules
    .map((r) => ({
      from: r.from.toLowerCase().split(" "),
      to: r.to.split(" "),
    }))
    .sort((a, b) => b.from.length - a.from.length);
  for (let i = 0; i < caps.length; ) {
    const r = rs.find((rule) =>
      rule.from.every(
        (w, k) =>
          caps[i + k] &&
          caps[i + k].segment === caps[i].segment &&
          bare(caps[i + k].text) === w,
      ),
    );
    if (!r) {
      out.push(caps[i]);
      i++;
      continue;
    }
    const run = caps.slice(i, i + r.from.length);
    if (r.to.length === run.length) {
      run.forEach((c, k) =>
        out.push({ ...c, text: ` ${r.to[k]}${trailing(c.text)}` }),
      );
    } else {
      const last = run[run.length - 1];
      out.push({
        ...run[0],
        text: ` ${r.to.join(" ")}${trailing(last.text)}`,
        endMs: last.endMs,
        timestampMs: Math.round((run[0].startMs + last.endMs) / 2),
      });
    }
    i += r.from.length;
  }
  return out;
};

/**
 * Paging tidy-up: when a page's first line holds only its first word ("Lalu,"), re-break the
 * page into two balanced lines that both fit (`fitsLine` measures one line).
 */
export const fixLoneFirstWord = <
  T extends WordCaption & {
    pageBreakAfter?: boolean;
    lineBreakAfter?: boolean;
  },
>(
  caps: T[],
  fitsLine: (words: T[]) => boolean,
): T[] => {
  const out = caps.map((c) => ({ ...c }));
  let start = 0;
  out.forEach((c, i) => {
    if (!c.pageBreakAfter && i !== out.length - 1) return;
    const page = out.slice(start, i + 1);
    if (page.length >= 4 && page[0].lineBreakAfter) {
      let best = -1;
      let bestCost = Infinity;
      const w = (ws: T[]) => ws.reduce((a, x) => a + x.text.length, 0);
      for (let b = 2; b <= page.length - 2; b++) {
        const l1 = page.slice(0, b);
        const l2 = page.slice(b);
        if (!fitsLine(l1) || !fitsLine(l2)) continue;
        const cost =
          Math.abs(w(l1) - w(l2)) - (/[,:;]$/.test(page[b - 1].text) ? 6 : 0);
        if (cost < bestCost) {
          bestCost = cost;
          best = b;
        }
      }
      if (best > 0) {
        page.forEach((p) => (out[out.indexOf(p)].lineBreakAfter = false));
        out[start + best - 1].lineBreakAfter = true;
      }
    }
    start = i + 1;
  });
  return out;
};
