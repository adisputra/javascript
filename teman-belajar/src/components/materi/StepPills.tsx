import React from "react";
import { Jp } from "../Furigana";
import { BRAND, FONT } from "../../theme";
import { CLAY_BG, CLAY_MUTED, CLAY_SHADOW, SUNKEN, clayFill, useLook } from "./look";

// Step pills for a process bar (v76 4 steps, v77 6 steps …). Flat: active orange, others pale with grey text.
// Clay: active = raised orange clay, others = sunken cream slot with dark muted text (≥ 4.5:1).
// A label without furigana is centred vertically in clay; labels with furigana sit on the bottom line.
const PALE = "#F3EEEA";
const DIM = "#8F847C";
const GREY = "#B9ADA5";

export const StepPill: React.FC<{ text: string; on: boolean; height: number; fontSize: number; width?: number; style?: React.CSSProperties }> = ({ text, on, height, fontSize, width, style }) => {
  const clay = useLook() === "clay";
  const centre = clay && !text.includes("[");
  return (
    <div
      style={{
        ...(width !== undefined ? { width } : { padding: "0 24px" }),
        height,
        borderRadius: height / 2,
        background: clay ? (on ? clayFill(BRAND.orange) : CLAY_BG) : on ? BRAND.orange : PALE,
        ...(clay ? { boxShadow: on ? CLAY_SHADOW : SUNKEN } : {}),
        color: on ? "#FFFFFF" : clay ? CLAY_MUTED : DIM,
        display: "flex",
        alignItems: centre ? "center" : "flex-end",
        justifyContent: "center",
        paddingBottom: centre ? 4 : 12,
        boxSizing: "border-box",
        fontSize,
        fontWeight: 900,
        lineHeight: 1.1,
        whiteSpace: "nowrap",
        fontFamily: FONT,
        ...style,
      }}
    >
      <Jp text={text} kanaColor={on ? "#FFFFFF" : clay ? CLAY_MUTED : DIM} />
    </div>
  );
};

export const StepArrow: React.FC<{ width?: number; style?: React.CSSProperties }> = ({ width = 44, style }) => (
  <svg style={{ width, height: 36, flexShrink: 0, ...style }} viewBox="0 0 44 36">
    <path d="M8 18 L30 18 M22 8 L34 18 L22 28" fill="none" stroke={GREY} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Steps laid out in centred rows (e.g. rows [3, 3] for six steps); an arrow also starts each following row. */
export const StepFlow: React.FC<{ steps: string[]; active: number; rows?: number[]; height?: number; fontSize?: number; gap?: number; style?: React.CSSProperties }> = ({
  steps,
  active,
  rows = [steps.length],
  height = 76,
  fontSize = 32,
  gap = 16,
  style,
}) => {
  let k = 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap, ...style }}>
      {rows.map((n, r) => {
        const items = steps.slice(k, k + n).map((s, i) => ({ s, i: k + i }));
        k += n;
        return (
          <div key={r} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {items.map(({ s, i }, j) => (
              <React.Fragment key={i}>
                {(j > 0 || r > 0) && <StepArrow width={40} />}
                <StepPill text={s} on={i === active} height={height} fontSize={fontSize} />
              </React.Fragment>
            ))}
          </div>
        );
      })}
    </div>
  );
};
