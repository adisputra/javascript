import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../../theme";

// Kinetic typography for the minimal motion-graphics style.
// Big heavy words rise out of a mask one by one; *italic* words are slanted and set in the
// accent colour, [highlighted] words get a solid accent box that wipes in behind them.
// All frames are LOCAL to the surrounding <Sequence> (useCurrentFrame).
//
// Markup (see parseKinetic):  "INI JUDUL / yang *miring* dan [DISOROT]"
//   *kata*   → miring (italic look, accent colour)
//   [kata]   → disorot (accent box behind it, text in BRAND.onAccent)
//   /        → line break (spaces around it are ignored)

export type KWord = {
  text: string;
  italic?: boolean;
  highlight?: boolean;
  /** Line break AFTER this word. */
  br?: boolean;
  color?: string;
};

export const parseKinetic = (markup: string): KWord[] => {
  const out: KWord[] = [];
  markup
    .split(/\s+/)
    .filter(Boolean)
    .forEach((tok) => {
      if (tok === "/") {
        if (out.length) out[out.length - 1].br = true;
        return;
      }
      const it = /^\*(.+)\*([.,!?:]*)$/.exec(tok);
      const hl = /^\[(.+)\]([.,!?:]*)$/.exec(tok);
      if (it) out.push({ text: it[1] + it[2], italic: true });
      else if (hl) out.push({ text: hl[1] + hl[2], highlight: true });
      else out.push({ text: tok });
    });
  return out;
};

export const KineticText: React.FC<{
  /** Markup string (see top of file) or ready-made words. */
  text: string | KWord[];
  /** Local frame where the first word starts. <= 0 = everything already in place (cover frame). */
  at?: number;
  /** Frames between two words. */
  stagger?: number;
  /** Local frame where highlight boxes wipe in (default: right after the last word lands). */
  highlightAt?: number;
  /** Local frame where the words leave (slide up out of the mask). */
  exitAt?: number;
  size?: number;
  color?: string;
  accent?: string;
  align?: "left" | "center" | "right";
  lineHeight?: number;
  style?: React.CSSProperties;
}> = ({
  text,
  at = 0,
  stagger = 3,
  highlightAt,
  exitAt,
  size = 150,
  color = BRAND.ink,
  accent = BRAND.accent,
  align = "center",
  lineHeight = 1.02,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = typeof text === "string" ? parseKinetic(text) : text;
  const instant = at <= 0;
  const hlAt = highlightAt ?? (instant ? 6 : at + words.length * stagger + 4);

  const lines: KWord[][] = [[]];
  words.forEach((w) => {
    lines[lines.length - 1].push(w);
    if (w.br) lines.push([]);
  });

  let idx = 0;
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight,
        letterSpacing: "-0.04em",
        color,
        textAlign: align,
        ...style,
      }}
    >
      {lines.map((line, li) => (
        <div key={li} style={{ whiteSpace: "nowrap" }}>
          {line.map((w, wi) => {
            const i = idx++;
            const tIn = instant
              ? 1
              : spring({
                  frame: frame - at - i * stagger,
                  fps,
                  config: { damping: 16, stiffness: 190, mass: 0.7 },
                });
            const tOut =
              exitAt === undefined
                ? 0
                : interpolate(frame, [exitAt + i * 2, exitAt + i * 2 + 8], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.in(Easing.cubic),
                  });
            const hl = w.highlight
              ? interpolate(frame, [hlAt, hlAt + 7], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.out(Easing.cubic),
                })
              : 0;
            const y = (1 - tIn) * 105 - tOut * 110; // % of the word height
            const wordColor = w.color ?? (w.highlight && hl > 0.5 ? BRAND.onAccent : w.italic ? accent : color);
            return (
              <React.Fragment key={wi}>
                {wi > 0 ? " " : null}
                {/* mask: the word rises out of its own line box */}
                <span
                  style={{
                    display: "inline-block",
                    overflow: "hidden",
                    verticalAlign: "top",
                    padding: "0.04em 0.12em 0.1em",
                    margin: "-0.04em -0.12em -0.1em",
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      position: "relative",
                      transform: `translateY(${y}%)${w.italic ? " skewX(-11deg)" : ""}`,
                      color: wordColor,
                      fontWeight: w.italic ? 700 : 900,
                    }}
                  >
                    {w.highlight && (
                      <span
                        style={{
                          position: "absolute",
                          left: "-0.08em",
                          right: "-0.08em",
                          top: "0.06em",
                          bottom: "0.02em",
                          background: accent,
                          transformOrigin: "0% 50%",
                          transform: `scaleX(${hl})`,
                          zIndex: 0,
                        }}
                      />
                    )}
                    <span style={{ position: "relative", zIndex: 1 }}>{w.text}</span>
                  </span>
                </span>
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};
