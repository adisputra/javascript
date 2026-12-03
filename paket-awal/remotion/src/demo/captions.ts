// Narration timing → word captions → subtitle pages, done once in calculateMetadata.
//
// Input: public/<dir>/vo.json  { segments: [{ text, words: [{ text, start_time, end_time }] }] }
// (seconds, relative to the start of the voice file). Same format as TTS alignment / whisper.cpp
// word timestamps after conversion. The demo file public/demo/vo.json is hand-made (no audio).
import type { CalculateMetadataFunction } from "remotion";
import { staticFile } from "remotion";
import { FONT } from "../theme";
import {
  KEEP_TOGETHER,
  paginate,
  toPages,
  toWordCaptions,
  type CaptionPage,
  type VoJson,
  type WordCaption,
} from "../components/subtitle/wordCaptions";
import {
  SUBTITLE_FONT_SIZE,
  SUBTITLE_FONT_WEIGHT,
  SUBTITLE_TEXT_WIDTH,
} from "../components/subtitle/WordSubtitle";
import { digitsInCaptions, type NumberRule } from "../components/kolase/numberWords";

export type CaptionProps = { captions: WordCaption[]; pages: CaptionPage[] };

const loadFonts = async () => {
  try {
    await document.fonts.load(`${SUBTITLE_FONT_WEIGHT} ${SUBTITLE_FONT_SIZE}px "Noto Sans JP"`, "Aa0%");
    await document.fonts.ready;
  } catch (e) {
    console.error(e);
  }
};

/**
 * Builds a calculateMetadata function that reads `voJson`, turns spoken numbers into digits
 * (`numberRules`), measures 2-line subtitle pages and sets the duration with `duration(captions)`.
 */
export const captionsMetadata = <P extends CaptionProps>(opts: {
  voJson: string;
  voOffsetSec: number;
  numberRules?: NumberRule[];
  keepTogether?: string[];
  /** Duration in frames from the finished captions. */
  duration: (captions: WordCaption[]) => number;
}): CalculateMetadataFunction<P> => {
  return async ({ abortSignal, props }) => {
    const res = await fetch(staticFile(opts.voJson), { signal: abortSignal });
    const vo = (await res.json()) as VoJson;
    await loadFonts();
    const captions = paginate(
      digitsInCaptions(toWordCaptions(vo, opts.voOffsetSec), opts.numberRules ?? []),
      {
        fontFamily: FONT,
        fontSize: SUBTITLE_FONT_SIZE,
        fontWeight: SUBTITLE_FONT_WEIGHT,
        maxWidth: SUBTITLE_TEXT_WIDTH,
      },
      30,
      opts.keepTogether ?? KEEP_TOGETHER,
    );
    return {
      durationInFrames: opts.duration(captions),
      props: { ...props, captions, pages: toPages(captions) },
    };
  };
};
