import React from "react";
import { KOLASE } from "../components/kolase/KolaseDefs";

// Flat cut-out shapes for Dokumenter 01 (no photos of people, places or logos).
// Wrap them in <Sticker> to get the paper border + shadow.

/** Standing person silhouette (generic, no face). viewBox 100×220. */
export const PersonSil: React.FC<{
  height?: number;
  color?: string;
  cane?: boolean;
}> = ({ height = 300, color = KOLASE.inkSoft, cane = false }) => (
  <svg
    width={(height * 100) / 220}
    height={height}
    viewBox="0 0 100 220"
    style={{ display: "block", overflow: "visible" }}
  >
    <circle cx={50} cy={30} r={23} fill={color} />
    <path
      d="M22 66 Q50 54 78 66 Q88 70 88 84 L86 138 Q85 144 78 144 L72 144 L70 206 Q70 214 62 214 L56 214 Q51 214 51 207 L50 156 L49 207 Q49 214 44 214 L38 214 Q30 214 30 206 L28 144 L22 144 Q15 144 14 138 L12 84 Q12 70 22 66 Z"
      fill={color}
    />
    {cane && (
      <path
        d="M92 110 L98 212 M92 110 Q92 100 84 100"
        stroke={color}
        strokeWidth={7}
        fill="none"
        strokeLinecap="round"
      />
    )}
  </svg>
);

/** Two open hands raised around a heart (= merawat / menopang). viewBox 320×220. */
export const CuppedHands: React.FC<{
  width?: number;
  color?: string;
  line?: string;
  heart?: string;
}> = ({
  width = 380,
  color = KOLASE.orange,
  line = KOLASE.orangeDeep,
  heart = KOLASE.orangeDeep,
}) => {
  // One right-ish hand, palm towards the viewer, fingers up, thumb pointing to the centre.
  const hand = (
    <g fill={color}>
      <rect x={20} y={96} width={92} height={100} rx={34} />
      <rect x={22} y={34} width={21} height={86} rx={10.5} />
      <rect x={45} y={20} width={21} height={96} rx={10.5} />
      <rect x={68} y={26} width={21} height={92} rx={10.5} />
      <rect x={91} y={44} width={19} height={78} rx={9.5} />
      <rect
        x={96}
        y={112}
        width={22}
        height={66}
        rx={11}
        transform="rotate(-48 107 145)"
      />
      <rect x={34} y={186} width={64} height={34} rx={8} />
      <path
        d="M44 128 Q66 140 92 128"
        stroke={line}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
  return (
    <svg
      width={width}
      height={(width * 220) / 320}
      viewBox="0 0 320 220"
      style={{ display: "block", overflow: "visible" }}
    >
      <g transform="rotate(-14 66 200)">{hand}</g>
      <g transform="translate(320 0) scale(-1 1) rotate(-14 66 200)">{hand}</g>
      <path
        d="M160 168 C126 138 110 116 120 94 C128 76 152 78 160 96 C168 78 192 76 200 94 C210 116 194 138 160 168 Z"
        fill={heart}
      />
    </svg>
  );
};

/** Very simplified Indonesian archipelago (schematic, not to scale). viewBox 600×260. */
export const INDO_JAVA = { x: 300, y: 226 }; // pin point (Jawa)
export const IndonesiaMap: React.FC<{
  width?: number;
  land?: string;
  stroke?: string;
}> = ({ width = 900, land = "#D9B48A", stroke = KOLASE.ink }) => (
  <svg
    width={width}
    height={(width * 260) / 600}
    viewBox="0 0 600 260"
    style={{ display: "block", overflow: "visible" }}
  >
    <g fill={land} stroke={stroke} strokeWidth={3} strokeLinejoin="round">
      {/* Sumatra */}
      <path d="M36 30 L70 44 L112 84 L150 120 L188 156 L204 194 L180 200 L150 176 L110 140 L72 100 L44 66 Z" />
      {/* Jawa */}
      <path d="M210 208 L262 214 L320 222 L362 232 L358 246 L300 240 L250 234 L214 224 Z" />
      {/* Kalimantan */}
      <path d="M232 98 L262 60 L300 40 L336 36 L352 64 L346 110 L326 146 L292 166 L252 160 L234 132 Z" />
      {/* Sulawesi */}
      <path d="M388 84 Q418 70 450 82 Q446 92 418 94 Q404 100 406 112 Q426 112 440 122 Q438 136 420 134 Q404 132 404 146 Q412 166 404 182 Q394 186 390 172 Q392 150 382 136 Q368 118 380 100 Z" />
      {/* Papua */}
      <path d="M478 112 L530 104 L586 124 L594 204 L558 200 L520 174 L492 160 L470 132 Z" />
      {/* Nusa Tenggara */}
      <ellipse cx={378} cy={240} rx={12} ry={6} />
      <ellipse cx={404} cy={244} rx={14} ry={6} />
      <ellipse cx={436} cy={246} rx={18} ry={6} />
      <ellipse cx={470} cy={242} rx={14} ry={6} />
      {/* Maluku */}
      <ellipse cx={460} cy={120} rx={8} ry={16} />
      <ellipse cx={452} cy={176} rx={16} ry={7} />
    </g>
  </svg>
);

/** Small map pin with the Indonesian flag (merah-putih; the only red, as a national flag). */
export const FlagPin: React.FC<{ height?: number }> = ({ height = 170 }) => (
  <svg
    width={(height * 110) / 170}
    height={height}
    viewBox="0 0 110 170"
    style={{ display: "block", overflow: "visible" }}
  >
    <path
      d="M14 8 L14 166"
      stroke={KOLASE.ink}
      strokeWidth={7}
      strokeLinecap="round"
    />
    <rect x={17} y={10} width={88} height={30} fill="#CE1126" />
    <rect
      x={17}
      y={40}
      width={88}
      height={30}
      fill="#FBF7EE"
      stroke={KOLASE.ink}
      strokeWidth={1.5}
    />
    <circle cx={14} cy={166} r={6} fill={KOLASE.ink} />
  </svg>
);
