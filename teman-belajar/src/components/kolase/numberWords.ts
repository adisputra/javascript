// Subtitle helper: spoken Indonesian numbers → digits ("dua ribu empat puluh" → "2040").
// Works on word captions from wordCaptions.toWordCaptions, BEFORE paginate().
// A rule replaces a run of spoken words (punctuation ignored) with one caption spanning the run;
// if `to` has as many words as the run, the words are replaced one by one (keeps timing per word).
import type { WordCaption } from "../materi/wordCaptions";

export type NumberRule = { from: string; to: string };

const bare = (s: string) => s.trim().replace(/^[“"(]+|[.,:;?!”")]+$/g, "").toLowerCase();
const trailing = (s: string) => (s.trim().match(/[.,:;?!”")]+$/) ?? [""])[0];

export const digitsInCaptions = (caps: WordCaption[], rules: NumberRule[]): WordCaption[] => {
  const out: WordCaption[] = [];
  const rs = rules.map((r) => ({ from: r.from.toLowerCase().split(" "), to: r.to.split(" ") }));
  for (let i = 0; i < caps.length; ) {
    const r = rs.find((rule) => rule.from.every((w, k) => caps[i + k] && caps[i + k].segment === caps[i].segment && bare(caps[i + k].text) === w));
    if (!r) {
      out.push(caps[i]);
      i++;
      continue;
    }
    const run = caps.slice(i, i + r.from.length);
    if (r.to.length === run.length) {
      run.forEach((c, k) => out.push({ ...c, text: ` ${r.to[k]}${trailing(c.text)}` }));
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
