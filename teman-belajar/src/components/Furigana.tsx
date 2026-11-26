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
