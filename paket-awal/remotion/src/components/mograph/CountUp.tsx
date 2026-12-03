import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { FONT } from "../../theme";

// Numbers for the motion-graphics style. Frames are LOCAL to the surrounding <Sequence>.
//  - mode "roll"  (default): slot-machine digits — every digit column spins and settles,
//                            left to right, on its target digit.
//  - mode "count":           plain count-up text (from → to), eased.

/** "1250000" → "1.250.000" (Indonesian thousands separator). */
export const formatId = (n: number, decimals = 0) =>
  n.toLocaleString("id-ID", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const DigitColumn: React.FC<{ digit: number; p: number; spins: number }> = ({ digit, p, spins }) => {
  // Position in "digit steps": 0 → spins*10 + digit. Strip = 0..9,0 so the wrap is seamless.
  const pos = p * (spins * 10 + digit);
  const y = pos % 10;
  return (
    <span
      style={{
        display: "inline-block",
        height: "1em",
        width: "0.62em",
        overflow: "hidden",
        verticalAlign: "top",
        position: "relative",
      }}
    >
      <span
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          transform: `translateY(${-y}em)`,
          // a touch of motion blur while spinning fast
          filter: p > 0 && p < 0.85 ? "blur(1.5px)" : undefined,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => (
          <span key={i} style={{ display: "block", height: "1em", textAlign: "center" }}>
            {d}
          </span>
        ))}
      </span>
    </span>
  );
};

export const CountUp: React.FC<{
  to: number;
  from?: number;
  /** Local start frame. */
  at?: number;
  /** Frames until the number has settled. */
  frames?: number;
  mode?: "roll" | "count";
  decimals?: number;
  /** Turns the value into text (default: Indonesian thousands separator). */
  format?: (v: number) => string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({
  to,
  from = 0,
  at = 0,
  frames = 36,
  mode = "roll",
  decimals = 0,
  format = (v) => formatId(v, decimals),
  prefix,
  suffix,
  size = 220,
  color,
  style,
}) => {
  const frame = useCurrentFrame();
  const base: React.CSSProperties = {
    fontFamily: FONT,
    fontWeight: 900,
    fontSize: size,
    lineHeight: 1,
    letterSpacing: "-0.03em",
    color,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
    display: "inline-flex",
    alignItems: "flex-start",
    ...style,
  };

  if (mode === "count") {
    const p = interpolate(frame, [at, at + frames], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    const v = Number((from + (to - from) * p).toFixed(decimals));
    return (
      <span style={base}>
        {prefix}
        {format(v)}
        {suffix}
      </span>
    );
  }

  const chars = format(to).split("");
  const digitCount = chars.filter((c) => /\d/.test(c)).length;
  let k = 0;
  return (
    <span style={base}>
      {prefix}
      {chars.map((c, i) => {
        if (!/\d/.test(c)) return <span key={i}>{c}</span>;
        const col = k++;
        // left columns settle first; each column spins a little more than the previous one
        const delay = (col / Math.max(1, digitCount)) * frames * 0.35;
        const p = interpolate(frame, [at, at + frames * 0.65 + delay], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        });
        return <DigitColumn key={i} digit={Number(c)} p={p} spins={1 + col} />;
      })}
      {suffix}
    </span>
  );
};
