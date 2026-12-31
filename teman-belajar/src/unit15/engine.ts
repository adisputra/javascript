// Unit 15 (障害者総合支援法, video 46–50) — shared timing engine.
//
// Every video is described by a UnitSpec (see v46.tsx … v50.tsx). Scene starts and in-scene beats
// are cues = narration words (screen spelling, punctuation ignored, case-sensitive), searched
// forward from the scene start, so re-recording the voice only needs a new vo.json.
// Same timing model as src/video45/timeline.ts.
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { springTiming } from "@remotion/transitions";
import type React from "react";
import type { CalculateMetadataFunction } from "remotion";
import { staticFile } from "remotion";
import { FONT } from "../theme";
import { KEEP_TOGETHER, makeFinder, paginate, toPages, toWordCaptions, type CaptionPage, type VoJson, type WordCaption } from "../components/materi/wordCaptions";
import { SUBTITLE_FONT_SIZE, SUBTITLE_FONT_WEIGHT, SUBTITLE_TEXT_WIDTH } from "../components/materi/WordSubtitle";
import type { Icon15Kind } from "./Icons15";

export const FPS = 30;
export const VO_OFFSET = 1.0; // s
export const END_HOLD = 2.2; // s after the last word
/** closing "site": thinking pause after option B (s) and closing card length (s). */
export const SITE_PAUSE = 2.5;
/** clay look (from video 79): longer thinking time before the answer card (answer ±3 s after the last word). */
export const SITE_PAUSE_CLAY = 3.2;
export const sitePause = (spec: { look?: string }) => (spec.look === "clay" ? SITE_PAUSE_CLAY : SITE_PAUSE);
export const SITE_CLOSE = 3.8;
/** closing "site" + quiz.answer: answer card length (s), between the thinking pause and the closing card. */
export const ANSWER_SEC = 3.2;
/** videos from 82: the answer card stays ±3 s on screen after the closing transition starts (QA 82). */
export const answerSec = (spec: { num: number }) => (spec.num >= 82 ? 3.7 : ANSWER_SEC);
export const TRANSITION = springTiming({ config: { damping: 200 }, durationInFrames: 16 });
export const T_FRAMES = TRANSITION.getDurationInFrames({ fps: FPS });

/** A narration word, or a chain of words (each searched after the previous one). */
export type Cue = string | string[];
export type Line = { jp?: string; id?: string; cue?: Cue };
export type Item = {
  cue?: Cue;
  icon?: Icon15Kind;
  num?: number | string;
  jp: string;
  id?: string;
  /** Extra lines under the item (in focus lists: only shown while the item is active). */
  detail?: Line[];
  tag?: string;
  size?: number;
  /** Small icon group under the item, struck through at `cue` (e.g. 社会的障壁 → 除去). */
  strike?: { at?: Cue; cue: Cue; icons: { icon: Icon15Kind; jp: string; id: string; cue?: Cue }[] };
  /** Highlight box around a part of the item (deep orange). */
  boxed?: string;
};
export type Head = { jp: string; id?: string; cue?: Cue; size?: number };

export type SceneSpec =
  | { kind: "list"; head?: Head; items: Item[]; focus?: boolean; top?: number; gap?: number; compactDone?: boolean }
  | { kind: "tree"; head?: Head; root: Item; branches: (Item & { big?: boolean })[] }
  | { kind: "split"; head?: Head; cols: { cue?: Cue; icon?: Icon15Kind; jp: string; id?: string; lines: Item[]; dim?: boolean; size?: number }[]; top?: number; vs?: string }
  | { kind: "iconRow"; head?: Head; items: (Item & { sub?: Line; plus?: boolean })[]; foot?: Item }
  | {
      kind: "flow";
      head?: Head;
      steps: Item[];
      /** dashed side branch from step `from` (e.g. 不服 → 都道府県知事). */
      branch?: { from: number; cue: Cue; label: string; icon: Icon15Kind; jp: string; id: string; sub?: { cue: Cue; jp: string; id: string } };
      focus?: boolean;
    }
  | { kind: "custom"; C: React.FC };

export type Scene = { id: string; cue: Cue; spec: SceneSpec; enter?: "slide" | "fade" };

export type UnitSpec = {
  num: number;
  part: number;
  /** furigana markup for the series label, e.g. "[障害者総合支援法|しょうがいしゃそうごうしえんほう]①" */
  series: string;
  /** Indonesian name of the series under the label on the title card. */
  seriesId?: string;
  stars: number;
  dir: string; // public/<dir>/
  musicSec: number;
  /** romaji in the narration (screen spelling), tinted in the subtitle. */
  terms: string[];
  /** TTS spelling → screen spelling, applied per word. */
  spelling: [RegExp, string][];
  keep: string[];
  /** spoken numbers → digits in the subtitle, e.g. ["dua ribu sebelas", "2011"] (words merged into one). */
  merge?: [string, string][];
  cover: { jp: string; id: string; icons: Icon15Kind[]; size?: number; /** small grey line under the JP text (e.g. data year), optional */ note?: string; /** optional picture that replaces the icon strip on cover and hook (from video 103) */ art?: React.FC<{ size: number; t: number }> };
  hookCue: Cue;
  title: { cue: Cue; jp: string; id: string; icons: Icon15Kind[]; size?: number; beats?: Cue[]; /** frames earlier for the title card (full when the scene enters) */ cardLead?: number };
  scenes: Scene[];
  recap: { cue: Cue; /** number badges visible from the start, text follows its cue */ numbersFirst?: boolean; /** how the row text enters with numbersFirst: default slides in from the left (over the badge, old videos); "fade" = fade only; "right" = fade + from +40 px */ textIn?: "fade" | "right"; rows: { cue: Cue; jp: string; id: string; size?: number; /** frames earlier than the cue */ lead?: number }[] };
  quiz: {
    cue: Cue;
    who: string;
    /** JP lines next to the mascot (furigana markup). */
    lines: string[];
    ask: string;
    idLines: string[];
    askCue: Cue;
    A: { jp: string; id?: string; size?: number };
    B: { jp: string; id?: string; size?: number };
    /** last word of option B (the 1.5 s pause follows it). */
    bEnd: Cue;
    size?: number;
    card?: { jp: string };
    avatar?: Icon15Kind;
    /** Quiz person as a clay figure (head and shoulders), e.g. { role: "staff", sex: "f", hairColor, shirt }. Wins over `avatar`. */
    person?: ClayPersonProps;
    /** small icon badge on the quiz avatar (e.g. "phone"); optional, nothing changes without it. */
    avatarBadge?: Icon15Kind;
    /** optional small picture at the right of the JP lines on the question card (from video 102), no highlight */
    art?: React.FC;
    /** extra frames before the "Jawab di komentar!" pill (default 0). */
    pillDelay?: number;
    /** Answer card (videos from 77; only with closing "site"): after the 2.5 s thinking pause the right option gets a
     * green frame + ✓, the other turns grey (no red/✕), the pill becomes 「答え：X」, and one short reason line
     * (JP with furigana + Indonesian) sits in the subtitle area for ANSWER_SEC. No narration. */
    answer?: { letter: "A" | "B"; why: string; whyId: string };
  };
  ctaCue: Cue;
  /** "site" (videos from 24 Dec): no CTA scene/narration; after option B a 2.5 s thinking pause with a neutral
   * "Pilih A atau B?" pill, then the closing card (logo + temanbelajarjp.com, ~3.8 s). vo.wav/vo.json end at option B. */
  closing?: "site";
  /** "clay" (videos from 77): neumorphism surfaces + claymorphism objects. Without it the look is unchanged. */
  look?: "clay";
  /** small credit line on the closing logo card (e.g. organ illustrations). */
  credit?: string;
  /** credit font size (default 24; 28 from video 93 revisions) */
  creditSize?: number;
};

export type UnitProps = { captions: WordCaption[]; pages: CaptionPage[] };

export type Finder = ReturnType<typeof makeFinder>;

export const resolveCue = (finder: Finder, cue: Cue, afterSec: number) => {
  const chain = Array.isArray(cue) ? cue : [cue];
  let t = afterSec;
  chain.forEach((w) => (t = finder.at(w, t)));
  return t;
};

export type Timeline = { starts: { id: string; sec: number }[]; endSec: number; total: number };

/** Scene order: cover, hook, title, content…, recap, quiz, cta, outro. Starts in seconds (video time). */
export const buildTimeline = (spec: UnitSpec, captions: WordCaption[]): Timeline => {
  const finder = makeFinder(captions);
  const starts: { id: string; sec: number }[] = [{ id: "cover", sec: 0 }];
  let prev = 0;
  const push = (id: string, cue: Cue) => {
    prev = resolveCue(finder, cue, prev);
    starts.push({ id, sec: prev });
  };
  push("hook", spec.hookCue);
  push("title", spec.title.cue);
  spec.scenes.forEach((s) => push(s.id, s.cue));
  push("recap", spec.recap.cue);
  push("quiz", spec.quiz.cue);
  if (spec.closing === "site") {
    const endSec = finder.lastEnd();
    const outro = endSec + sitePause(spec) + (spec.quiz.answer ? answerSec(spec) : 0);
    starts.push({ id: "outro", sec: outro });
    return { starts, endSec, total: Math.ceil((outro + SITE_CLOSE) * FPS) };
  }
  push("cta", spec.ctaCue);
  const endSec = finder.lastEnd();
  starts.push({ id: "outro", sec: endSec + 0.25 });
  return { starts, endSec, total: Math.ceil((endSec + END_HOLD) * FPS) };
};

export const sequenceLayout = (tl: Timeline) => {
  const f = (s: number) => Math.round(s * FPS);
  const from = tl.starts.map((s, i) => (i === 0 ? 0 : f(s.sec) - T_FRAMES));
  return tl.starts.map((s, i) => {
    const next = from[i + 1];
    return { id: s.id, sec: s.sec, from: from[i], durationInFrames: next === undefined ? tl.total - from[i] : next - from[i] + T_FRAMES };
  });
};

const applySpelling = (caps: WordCaption[], spelling: [RegExp, string][]): WordCaption[] =>
  caps.flatMap((c) => {
    let t = c.text.trim();
    spelling.forEach(([re, to]) => (t = t.replace(re, to)));
    t = t.replace(/([A-Za-z])-sang\b/, "$1-san");
    const parts = t.split(" ");
    if (parts.length === 1) return [{ ...c, text: " " + t }];
    const total = parts.reduce((n, p) => n + p.length, 0);
    let ms = c.startMs;
    return parts.map((p) => {
      const startMs = ms;
      const endMs = Math.round(ms + ((c.endMs - c.startMs) * p.length) / total);
      ms = endMs;
      return { ...c, text: " " + p, startMs, endMs, timestampMs: Math.round((startMs + endMs) / 2) };
    });
  });

const bare = (t: string) => t.trim().replace(/[.,:;?!]+$/, "").toLowerCase();
/** Consecutive words matching `from` become one caption `to` (trailing punctuation of the last word kept). */
const mergeWords = (caps: WordCaption[], merge: [string, string][] = []): WordCaption[] => {
  const out: WordCaption[] = [];
  for (let i = 0; i < caps.length; i++) {
    const hit = merge.find(([from]) => {
      const ws = from.split(" ");
      return ws.every((w, k) => caps[i + k] && caps[i + k].segment === caps[i].segment && bare(caps[i + k].text) === w);
    });
    if (!hit) {
      out.push(caps[i]);
      continue;
    }
    const n = hit[0].split(" ").length;
    const last = caps[i + n - 1];
    const punct = last.text.trim().match(/[.,:;?!]+$/)?.[0] ?? "";
    out.push({ ...caps[i], text: " " + hit[1] + punct, endMs: last.endMs, timestampMs: Math.round((caps[i].startMs + last.endMs) / 2) });
    i += n - 1;
  }
  return out;
};

/** "A." → "A)" so the letter stays with its option on one subtitle page — only in the quiz (after "Sekarang, kuis."),
 * so a sentence ending in "A." earlier in the video (e.g. "O dan A.") keeps its full stop. */
const joinOptionLetters = (caps: WordCaption[]): WordCaption[] => {
  const w = (c?: WordCaption) => (c ? c.text.trim().toLowerCase() : "");
  let quiz = -1;
  caps.forEach((c, i) => {
    if (w(c) !== "kuis.") return;
    let k = i - 1;
    while (k >= 0 && !w(caps[k])) k--;
    if (/^sekarang,?$/.test(w(caps[k]))) quiz = i;
  });
  return caps.map((c, i) => (i > quiz && /^ [AB]\.$/.test(c.text) && caps[i + 1]?.segment === c.segment ? { ...c, text: c.text.replace(".", ")") } : c));
};

/** Indonesian prepositions that never end a subtitle line/page (videos from 81, QA note 25 Dec). */
export const PREPOSITIONS = ["di", "ke", "dari", "pada", "kepada", "untuk", "bagi", "dengan", "oleh", "terhadap", "dalam", "tentang", "sejak", "antara", "seperti"];

const loadFonts = async () => {
  try {
    await document.fonts.load(`${SUBTITLE_FONT_WEIGHT} ${SUBTITLE_FONT_SIZE}px "Noto Sans JP"`, "Aa");
    await document.fonts.ready;
  } catch (e) {
    console.error(e);
  }
};

export const makeMetadata =
  (spec: UnitSpec): CalculateMetadataFunction<UnitProps> =>
  async ({ abortSignal }) => {
    const res = await fetch(staticFile(`${spec.dir}/vo.json`), { signal: abortSignal });
    const vo = (await res.json()) as VoJson;
    await loadFonts();
    const captions = paginate(
      joinOptionLetters(mergeWords(applySpelling(toWordCaptions(vo, VO_OFFSET), spec.spelling), spec.merge)),
      { fontFamily: FONT, fontSize: SUBTITLE_FONT_SIZE, fontWeight: SUBTITLE_FONT_WEIGHT, maxWidth: SUBTITLE_TEXT_WIDTH },
      30,
      [...KEEP_TOGETHER, "Teman Belajar", "video ini", "sebelum ujian", "video berikutnya", ...spec.keep],
      spec.look === "clay" && spec.num >= 81 ? PREPOSITIONS : [],
    );
    const tl = buildTimeline(spec, captions);
    return { durationInFrames: tl.total, props: { captions, pages: toPages(captions) } };
  };
