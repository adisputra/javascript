// Timeline helpers for "video materi": every on-screen change is triggered by a narration line.
//
// Without a voice-over, line length is estimated from the word count
// (words / wordsPerSecond + gap). Once the real audio exists, pass `audio`
// (start/end seconds per line id, e.g. from whisper.cpp) and the same scenes
// re-time themselves automatically.

export type Line = {
  id: string;
  scene: string;
  /** Narration text exactly as in the script (romaji allowed: it is used for subtitles). */
  text: string;
  /** Extra seconds to hold after this line (e.g. 1.5 s after the last quiz option). */
  holdAfter?: number;
  /** Hide this line from the burned-in subtitle. */
  noSubtitle?: boolean;
};

export type Cue = Line & { start: number; end: number }; // frames, end exclusive

export type AudioTimestamps = Record<string, [startSec: number, endSec: number]>;

export type TimingOptions = {
  fps: number;
  wordsPerSecond?: number;
  gapSeconds?: number;
  audio?: AudioTimestamps | null;
};

export const countWords = (text: string) =>
  text
    .replace(/[“”"「」]/g, "")
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w)).length;

export const buildCues = (lines: Line[], opts: TimingOptions): Cue[] => {
  const { fps, wordsPerSecond = 2.1, gapSeconds = 0.35, audio } = opts;
  const cues: Cue[] = [];
  let cursor = 0;
  lines.forEach((line, i) => {
    let start: number;
    let end: number;
    const ts = audio?.[line.id];
    if (ts) {
      start = Math.round(ts[0] * fps);
      const next = audio?.[lines[i + 1]?.id ?? ""];
      // Hold each line until the next one starts (no empty subtitle gaps).
      end = next ? Math.round(next[0] * fps) : Math.round((ts[1] + gapSeconds) * fps);
      end += Math.round((line.holdAfter ?? 0) * fps);
    } else {
      start = cursor;
      const sec = countWords(line.text) / wordsPerSecond + gapSeconds + (line.holdAfter ?? 0);
      end = start + Math.round(sec * fps);
    }
    cursor = end;
    cues.push({ ...line, start, end });
  });
  return cues;
};

export type SceneSpan = { scene: string; from: number; duration: number };

/** One span per scene, from its first line to the start of the next scene. */
export const buildScenes = (cues: Cue[], tail: { scene: string; duration: number }[] = []): SceneSpan[] => {
  const spans: SceneSpan[] = [];
  cues.forEach((c) => {
    const last = spans[spans.length - 1];
    if (last && last.scene === c.scene) {
      last.duration = c.end - last.from;
    } else {
      if (last) last.duration = c.start - last.from;
      spans.push({ scene: c.scene, from: c.start, duration: c.end - c.start });
    }
  });
  let cursor = cues.length ? cues[cues.length - 1].end : 0;
  tail.forEach((t) => {
    spans.push({ scene: t.scene, from: cursor, duration: t.duration });
    cursor += t.duration;
  });
  return spans;
};

export const totalFrames = (spans: SceneSpan[]) =>
  spans.length ? spans[spans.length - 1].from + spans[spans.length - 1].duration : 0;
