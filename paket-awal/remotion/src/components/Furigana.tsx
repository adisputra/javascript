import React from "react";

// Kanji with its reading printed small above it (furigana).
export const Ruby: React.FC<{ kanji: string; kana: string; kanaColor?: string }> = ({
  kanji,
  kana,
  kanaColor = "inherit",
}) => (
  <ruby style={{ rubyPosition: "over" }}>
    {kanji}
    <rt
      style={{
        fontSize: "0.36em",
        fontWeight: 700,
        color: kanaColor,
        letterSpacing: "0.08em",
        lineHeight: 1.2,
        paddingBottom: "0.08em",
      }}
    >
      {kana}
    </rt>
  </ruby>
);

// Inline Japanese with furigana markup: "[一緒|いっしょ]に[泣|な]く". Plain text outside
// brackets is printed as is; "\n" becomes a line break. Keeps scene code short and
// makes it hard to forget a reading.
export const Jp: React.FC<{ text: string; kanaColor?: string }> = ({ text, kanaColor }) => {
  const parts: React.ReactNode[] = [];
  const re = /\[([^|\]]+)\|([^\]]+)\]|\n/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(<React.Fragment key={k++}>{text.slice(last, m.index)}</React.Fragment>);
    if (m[0] === "\n") parts.push(<br key={k++} />);
    else parts.push(<Ruby key={k++} kanji={m[1]} kana={m[2]} kanaColor={kanaColor} />);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(<React.Fragment key={k++}>{text.slice(last)}</React.Fragment>);
  return <>{parts}</>;
};

/** Visible characters of a furigana markup string (base text + readings), for font preloading. */
export const jpPlain = (text: string) => text.replace(/[[\]|\n]/g, "");
