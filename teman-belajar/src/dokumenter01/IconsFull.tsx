import React from "react";
import { KOLASE } from "../components/kolase/KolaseDefs";
import { IndonesiaMap } from "./Icons01";

// Extra flat cut-out icons for the full Dokumenter 01 (no people photos, no third-party logos).
const INK = KOLASE.ink;
const O = KOLASE.orange;
const OD = KOLASE.orangeDeep;
const sw = {
  stroke: INK,
  strokeWidth: 6,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

/** Elderly silhouette: light "grey hair" cap, slight stoop, cane. viewBox 110×220. */
export const ElderSil: React.FC<{
  height?: number;
  color?: string;
  hair?: string;
  flip?: boolean;
}> = ({
  height = 300,
  color = KOLASE.grey,
  hair = "#E9E3D8",
  flip = false,
}) => (
  <svg
    width={(height * 110) / 220}
    height={height}
    viewBox="0 0 110 220"
    style={{
      display: "block",
      overflow: "visible",
      transform: flip ? "scaleX(-1)" : undefined,
    }}
  >
    <circle cx={52} cy={34} r={22} fill={color} />
    <path
      d="M30 30 Q34 8 54 10 Q74 10 76 30 Q66 20 52 20 Q38 20 30 30 Z"
      fill={hair}
    />
    <path
      d="M26 72 Q52 58 76 70 Q86 76 86 90 L84 140 Q83 146 76 146 L70 146 L68 206 Q68 214 60 214 L55 214 Q50 214 50 207 L48 158 L47 207 Q47 214 42 214 L36 214 Q28 214 28 206 L27 146 L22 146 Q15 146 14 140 L16 92 Q18 78 26 72 Z"
      fill={color}
      transform="rotate(5 50 140)"
    />
    <path
      d="M92 112 L100 214 M92 112 Q90 100 80 102"
      stroke={color}
      strokeWidth={7}
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);

/** Simple house: orange roof, cream walls, door & window. viewBox 240×220. */
export const HouseIcon: React.FC<{ width?: number }> = ({ width = 320 }) => (
  <svg
    width={width}
    height={(width * 220) / 240}
    viewBox="0 0 240 220"
    style={{ display: "block", overflow: "visible" }}
  >
    <rect
      x={36}
      y={96}
      width={168}
      height={116}
      fill={KOLASE.paperLight}
      {...sw}
    />
    <path d="M14 104 L120 14 L226 104 Z" fill={O} {...sw} />
    <rect x={150} y={30} width={26} height={44} fill={OD} {...sw} />
    <rect x={98} y={140} width={44} height={72} fill={OD} {...sw} />
    <rect x={56} y={122} width={30} height={30} fill="#FFE3C7" {...sw} />
    <rect x={160} y={122} width={30} height={30} fill="#FFE3C7" {...sw} />
  </svg>
);

/** Big jar / shared pot (the insurance "wadah"). viewBox 260×240. */
export const JarIcon: React.FC<{ width?: number; fill?: number }> = ({
  width = 300,
  fill = 0,
}) => (
  <svg
    width={width}
    height={(width * 240) / 260}
    viewBox="0 0 260 240"
    style={{ display: "block", overflow: "visible" }}
  >
    <defs>
      <clipPath id="jar-clip">
        <path d="M60 50 L200 50 Q236 90 232 150 Q228 222 130 226 Q32 222 28 150 Q24 90 60 50 Z" />
      </clipPath>
    </defs>
    <path
      d="M60 50 L200 50 Q236 90 232 150 Q228 222 130 226 Q32 222 28 150 Q24 90 60 50 Z"
      fill={KOLASE.paperLight}
    />
    <g clipPath="url(#jar-clip)">
      <rect
        x={0}
        y={226 - 170 * fill}
        width={260}
        height={170 * fill}
        fill={O}
      />
      {fill > 0.05 &&
        [0, 1, 2, 3, 4].map((i) => (
          <ellipse
            key={i}
            cx={70 + i * 30}
            cy={226 - 170 * fill + 6}
            rx={16}
            ry={7}
            fill="#F4A261"
            stroke={OD}
            strokeWidth={3}
          />
        ))}
    </g>
    <path
      d="M60 50 L200 50 Q236 90 232 150 Q228 222 130 226 Q32 222 28 150 Q24 90 60 50 Z"
      fill="none"
      {...sw}
    />
    <rect x={48} y={30} width={164} height={24} rx={8} fill={OD} {...sw} />
  </svg>
);

/** Coin. */
export const Coin: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 70 70"
    style={{ display: "block", overflow: "visible" }}
  >
    <circle
      cx={35}
      cy={35}
      r={30}
      fill="#F4A261"
      stroke={INK}
      strokeWidth={5}
    />
    <circle cx={35} cy={35} r={18} fill="none" stroke={OD} strokeWidth={4} />
  </svg>
);

/** Small open hand dropping something (palm down). viewBox 120×120. */
export const SmallHand: React.FC<{ size?: number; color?: string }> = ({
  size = 110,
  color = KOLASE.inkSoft,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    style={{ display: "block", overflow: "visible" }}
  >
    <g fill={color}>
      <rect x={30} y={4} width={50} height={40} rx={10} />
      <rect x={26} y={30} width={62} height={46} rx={20} />
      <rect x={28} y={64} width={13} height={44} rx={6.5} />
      <rect x={43} y={68} width={13} height={48} rx={6.5} />
      <rect x={58} y={68} width={13} height={46} rx={6.5} />
      <rect x={73} y={64} width={12} height={38} rx={6} />
    </g>
  </svg>
);

/** Plane silhouette pointing right (rotate it along the route). viewBox 120×120. */
export const PlaneIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 90,
  color = INK,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    style={{ display: "block", overflow: "visible" }}
  >
    <path
      d="M112 60 Q112 54 100 54 L72 54 L46 14 L34 14 L50 54 L24 54 L14 40 L6 40 L12 60 L6 80 L14 80 L24 66 L50 66 L34 106 L46 106 L72 66 L100 66 Q112 66 112 60 Z"
      fill={color}
    />
  </svg>
);

/** Schematic Japan (main islands), viewBox 220×220. */
const JapanShapes: React.FC = () => (
  <g fill="#E9B98F" stroke={INK} strokeWidth={3} strokeLinejoin="round">
    <path d="M150 10 L190 18 L206 40 L180 56 L158 46 L146 28 Z" />
    <path d="M150 64 L166 70 L160 110 L140 146 L104 168 L70 176 L60 166 L96 150 L126 128 L142 96 Z" />
    <path d="M62 174 L74 186 L60 206 L44 200 L46 182 Z" />
    <path d="M84 176 L104 172 L100 184 L84 186 Z" />
  </g>
);

/** Asia route: Indonesia bottom-left, Japan top-right, dashed flight path (0..1 drawn). viewBox 900×480. */
export const ROUTE = { x1: 176, y1: 390, cx: 380, cy: 60, x2: 774, y2: 141 };
export const routePoint = (t: number) => {
  const { x1, y1, cx, cy, x2, y2 } = ROUTE;
  const u = 1 - t;
  return {
    x: u * u * x1 + 2 * u * t * cx + t * t * x2,
    y: u * u * y1 + 2 * u * t * cy + t * t * y2,
    angle:
      (Math.atan2(
        2 * u * (cy - y1) + 2 * t * (y2 - cy),
        2 * u * (cx - x1) + 2 * t * (x2 - cx),
      ) *
        180) /
      Math.PI,
  };
};
export const AsiaRoute: React.FC<{ width?: number; p?: number }> = ({
  width = 900,
  p = 0,
}) => {
  const { x1, y1, cx, cy, x2, y2 } = ROUTE;
  return (
    <svg
      width={width}
      height={(width * 480) / 900}
      viewBox="0 0 900 480"
      style={{ display: "block", overflow: "visible" }}
    >
      <g transform="translate(-10 250)">
        <IndonesiaMap width={372} />
      </g>
      <g transform="translate(620 20) scale(1.1)">
        <JapanShapes />
      </g>
      <defs>
        <mask id="route-mask">
          <path
            d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`}
            fill="none"
            stroke="#fff"
            strokeWidth={14}
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - p}
          />
        </mask>
      </defs>
      <path
        d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`}
        fill="none"
        stroke={OD}
        strokeWidth={7}
        strokeDasharray="18 14"
        strokeLinecap="round"
        mask="url(#route-mask)"
      />
      <circle cx={x1} cy={y1} r={11} fill={OD} stroke={INK} strokeWidth={3} />
      {p > 0.98 && (
        <circle cx={x2} cy={y2} r={11} fill={OD} stroke={INK} strokeWidth={3} />
      )}
    </svg>
  );
};
/** Door that swings open (open 0..1). viewBox 190×290. */
export const Door: React.FC<{ width?: number; open?: number }> = ({
  width = 190,
  open = 0,
}) => (
  <div
    style={{
      position: "relative",
      width,
      height: (width * 290) / 190,
      perspective: 600,
    }}
  >
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 190 290"
      style={{ position: "absolute", inset: 0 }}
    >
      <rect x={8} y={8} width={174} height={278} fill="#FFE3C7" {...sw} />
      <path d="M8 286 L182 286" {...sw} />
      {/* light behind the door */}
      <rect x={20} y={20} width={150} height={262} fill="#FFF4E6" />
    </svg>
    <div
      style={{
        position: "absolute",
        left: (width * 14) / 190,
        top: (width * 14) / 190,
        width: (width * 162) / 190,
        height: (width * 272) / 190,
        transformOrigin: "0% 50%",
        transform: `rotateY(${-75 * open}deg)`,
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 162 272">
        <rect
          x={3}
          y={3}
          width={156}
          height={266}
          fill={open > 0.02 ? O : KOLASE.grey}
          stroke={INK}
          strokeWidth={6}
        />
        <rect
          x={22}
          y={24}
          width={118}
          height={96}
          fill="none"
          stroke={INK}
          strokeOpacity={0.35}
          strokeWidth={5}
        />
        <rect
          x={22}
          y={140}
          width={118}
          height={108}
          fill="none"
          stroke={INK}
          strokeOpacity={0.35}
          strokeWidth={5}
        />
        <circle cx={136} cy={140} r={9} fill={INK} />
      </svg>
    </div>
  </div>
);

/** Exam sheet with lines and check boxes. viewBox 260×320. */
export const ExamSheet: React.FC<{ width?: number }> = ({ width = 300 }) => (
  <svg
    width={width}
    height={(width * 320) / 260}
    viewBox="0 0 260 320"
    style={{ display: "block", overflow: "visible" }}
  >
    <rect
      x={6}
      y={6}
      width={248}
      height={308}
      fill={KOLASE.paperLight}
      {...sw}
    />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        <rect
          x={28}
          y={40 + i * 54}
          width={26}
          height={26}
          fill="none"
          stroke={INK}
          strokeWidth={4}
        />
        <rect
          x={70}
          y={44 + i * 54}
          width={150 - (i % 2) * 40}
          height={8}
          fill={KOLASE.inkSoft}
          opacity={0.5}
        />
        <rect
          x={70}
          y={58 + i * 54}
          width={110}
          height={8}
          fill={KOLASE.inkSoft}
          opacity={0.35}
        />
        {i < 3 && (
          <path
            d={`M32 ${52 + i * 54} l8 10 l14 -20`}
            fill="none"
            stroke={O}
            strokeWidth={6}
            strokeLinecap="round"
          />
        )}
      </g>
    ))}
  </svg>
);

/** Hourglass. viewBox 140×200. */
export const Hourglass: React.FC<{ height?: number }> = ({ height = 200 }) => (
  <svg
    width={(height * 140) / 200}
    height={height}
    viewBox="0 0 140 200"
    style={{ display: "block", overflow: "visible" }}
  >
    <rect x={10} y={6} width={120} height={18} rx={6} fill={OD} {...sw} />
    <rect x={10} y={176} width={120} height={18} rx={6} fill={OD} {...sw} />
    <path
      d="M26 24 L114 24 Q114 74 74 100 Q114 126 114 176 L26 176 Q26 126 66 100 Q26 74 26 24 Z"
      fill="#FFF4E6"
      {...sw}
    />
    <path d="M44 56 L96 56 Q90 76 70 90 Q50 76 44 56 Z" fill="#F4A261" />
    <path d="M40 170 Q70 130 100 170 Z" fill="#F4A261" />
  </svg>
);

/** Family: two adults + child (silhouettes). viewBox 260×220. */
export const FamilySil: React.FC<{ width?: number; color?: string }> = ({
  width = 300,
  color = O,
}) => (
  <svg
    width={width}
    height={(width * 220) / 260}
    viewBox="0 0 260 220"
    style={{ display: "block", overflow: "visible" }}
  >
    <g fill={color}>
      <circle cx={60} cy={34} r={22} />
      <path d="M30 68 Q60 56 90 68 Q98 72 98 86 L96 212 L24 212 L22 86 Q22 72 30 68 Z" />
      <circle cx={200} cy={34} r={22} />
      <path d="M170 68 Q200 56 230 68 Q238 72 238 86 L236 212 L164 212 L162 86 Q162 72 170 68 Z" />
    </g>
    <g fill={OD}>
      <circle cx={130} cy={104} r={17} />
      <path d="M108 130 Q130 120 152 130 Q158 134 158 146 L156 212 L104 212 L102 146 Q102 134 108 130 Z" />
    </g>
  </svg>
);

/** Wall clock (shift work). viewBox 160×160. */
export const ClockIcon: React.FC<{ size?: number }> = ({ size = 160 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 160 160"
    style={{ display: "block", overflow: "visible" }}
  >
    <circle cx={80} cy={80} r={72} fill={KOLASE.paperLight} {...sw} />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * Math.PI) / 6;
      return (
        <line
          key={i}
          x1={80 + Math.sin(a) * 56}
          y1={80 - Math.cos(a) * 56}
          x2={80 + Math.sin(a) * 64}
          y2={80 - Math.cos(a) * 64}
          stroke={INK}
          strokeWidth={5}
        />
      );
    })}
    <path
      d="M80 80 L80 34 M80 80 L112 96"
      stroke={OD}
      strokeWidth={9}
      strokeLinecap="round"
    />
    <circle cx={80} cy={80} r={7} fill={INK} />
  </svg>
);

/** Suitcase. viewBox 160×150. */
export const Suitcase: React.FC<{ width?: number }> = ({ width = 150 }) => (
  <svg
    width={width}
    height={(width * 150) / 160}
    viewBox="0 0 160 150"
    style={{ display: "block", overflow: "visible" }}
  >
    <rect x={56} y={8} width={48} height={26} rx={8} fill="none" {...sw} />
    <rect x={8} y={30} width={144} height={112} rx={14} fill={O} {...sw} />
    <path d="M44 30 V142 M116 30 V142" stroke={OD} strokeWidth={10} />
  </svg>
);

/** Book. viewBox 170×130. */
export const BookIcon: React.FC<{ width?: number }> = ({ width = 150 }) => (
  <svg
    width={width}
    height={(width * 130) / 170}
    viewBox="0 0 170 130"
    style={{ display: "block", overflow: "visible" }}
  >
    <path
      d="M85 22 Q50 4 10 14 L10 118 Q50 108 85 124 Q120 108 160 118 L160 14 Q120 4 85 22 Z"
      fill={KOLASE.paperLight}
      {...sw}
    />
    <path d="M85 22 V124" {...sw} />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <path
          d={`M24 ${40 + i * 22} Q50 ${34 + i * 22} 72 ${42 + i * 22}`}
          stroke={KOLASE.inkSoft}
          strokeWidth={4}
          fill="none"
          opacity={0.6}
        />
        <path
          d={`M98 ${42 + i * 22} Q120 ${34 + i * 22} 146 ${40 + i * 22}`}
          stroke={KOLASE.inkSoft}
          strokeWidth={4}
          fill="none"
          opacity={0.6}
        />
      </g>
    ))}
  </svg>
);
