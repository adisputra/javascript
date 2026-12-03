// Pure text helpers for burned-in subtitles (no React / fonts, so they can be unit-tested in Node).

export const NBSP = " ";
export const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Spelling written for TTS → spelling shown on screen.
//  - "-sang" → "-san" (Ito-sang → Ito-san)
//  - Japanese romaji spelled with a final "ng" for TTS goes back to "n"
//    (barideeshong → barideeshon). Only for words in `terms`, so Indonesian
//    words like "dengan", "jangan", "yang" are never touched.
export const toSubtitleText = (text: string, terms: string[]) => {
  let t = text.replace(/([A-Za-z])-sang\b/g, "$1-san");
  terms.forEach((term) => {
    const tts = term
      .split(" ")
      .map((w) => (/n$/.test(w) ? `${w}g` : w))
      .join(" ");
    if (tts !== term) t = t.replace(new RegExp(`\\b${escapeRe(tts)}\\b`, "g"), term);
  });
  return t;
};

// Splits one narration line into subtitle pages of at most `maxChars` (≈ 2 lines at 46 px).
// Pages are balanced in length and prefer to break after , : . so a page never ends on a
// dangling word.
export const chunkSubtitle = (text: string, terms: string[], maxChars = 60): string[] => {
  let t = text;
  // Keep multi-word Japanese terms together on one line.
  terms.forEach((term) => {
    if (term.includes(" ")) t = t.replace(new RegExp(escapeRe(term), "gi"), (m) => m.replace(/ /g, NBSP));
  });
  if (t.length <= maxChars) return [t];
  const words = t.split(" ");
  const n = Math.ceil(t.length / maxChars);
  const target = t.length / n;
  const pages: string[] = [];
  let cur: string[] = [];
  const len = (ws: string[]) => ws.join(" ").length;
  words.forEach((w, i) => {
    cur.push(w);
    const l = len(cur);
    const next = words[i + 1];
    if (next === undefined) return;
    const tooLong = len([...cur, next]) > maxChars;
    const punct = /[,:;.?!]$/.test(w) && l >= target * 0.6;
    const reached = l >= target && pages.length < n - 1;
    if (tooLong || punct || reached) {
      pages.push(cur.join(" "));
      cur = [];
    }
  });
  if (cur.length) pages.push(cur.join(" "));
  return pages;
};
