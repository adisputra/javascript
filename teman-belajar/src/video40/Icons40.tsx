import React from "react";
import { BRAND, FONT } from "../theme";
import { Jp } from "../components/Furigana";

// Diagrams for video 40 (心臓と血液循環), all drawn here (no textbook images, no photos of organs).
// Textbook convention: the body's RIGHT side is on the LEFT of the screen (labels 右／左 make it explicit).
// Blood colours: oxygen-rich (動脈血) = orange, oxygen-poor (静脈血) = grey. No red/blue, no pink.

const INK = BRAND.ink;
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const LIGHT = "#FFF0E6";
export const RICH = O; // 動脈血
export const POOR = "#868E96"; // 静脈血
const RICH_SOFT = "#FFD8BF";
const RICH_LIT = "#FFB07A";
const POOR_SOFT = "#E9ECEF";
const POOR_LIT = "#BAC1C8";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const HEART_PATH = "M200 384 C120 334 36 262 36 168 C36 88 96 46 150 56 C176 61 194 76 200 92 C206 76 224 61 250 56 C304 46 364 88 364 168 C364 262 280 334 200 384 Z";

export type Room = "RA" | "RV" | "LA" | "LV";
/** Room centres (viewBox 400 × 400). RA/RV on the screen-left = body right. */
export const ROOM_C: Record<Room, [number, number]> = { RA: [120, 132], LA: [280, 132], RV: [124, 262], LV: [276, 262] };
const ROOM_RECT: Record<Room, [number, number, number, number]> = {
  RA: [20, 40, 178, 146],
  LA: [202, 40, 178, 146],
  RV: [20, 190, 178, 210],
  LV: [202, 190, 178, 210],
};
const RICH_ROOM: Record<Room, boolean> = { RA: false, RV: false, LA: true, LV: true };
const ROOM_JP: Record<Room, string> = {
  RA: "[右心房|うしんぼう]",
  RV: "[右心室|うしんしつ]",
  LA: "[左心房|さしんぼう]",
  LV: "[左心室|さしんしつ]",
};

/** Conduction points (SA node, AV node, His bundle, Purkinje fibres). */
const COND_PTS: [number, number][] = [
  [92, 86],
  [182, 172],
  [200, 214],
  [200, 330],
];

/**
 * 4-chamber heart. HTML wrapper so room labels can carry furigana.
 * - `lit[room]` 0..1 highlights a room; `labels` prints the room names inside.
 * - `valves` [三尖弁, 僧帽弁] 0..1, `coronary` 0..1 draws the coronary arteries,
 * - `cond` 0..4 lights the conduction points step by step (point i is on when cond ≥ i + 1; 0 = path only), `squeeze` scales the heart (収縮 < 1 < 拡張).
 */
export const Heart4: React.FC<{
  size?: number;
  lit?: Partial<Record<Room, number>>;
  labels?: boolean;
  dim?: boolean;
  valves?: [number, number];
  coronary?: number;
  cond?: number;
  squeeze?: number;
  vessels?: boolean;
}> = ({ size = 560, lit = {}, labels = true, dim = false, valves = [0, 0], coronary = 0, cond = -1, squeeze = 1, vessels = true }) => {
  const k = size / 400;
  const fillOf = (r: Room) => {
    const t = clamp01(lit[r] ?? 0);
    if (dim) return RICH_ROOM[r] ? "#FFF3EA" : "#F4F5F6";
    return t > 0.5 ? (RICH_ROOM[r] ? RICH_LIT : POOR_LIT) : RICH_ROOM[r] ? RICH_SOFT : POOR_SOFT;
  };
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0, scale: String(squeeze) }}>
      <svg viewBox="0 0 400 400" width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <clipPath id="heart4clip">
            <path d={HEART_PATH} />
          </clipPath>
        </defs>
        {vessels && (
          <g>
            {/* 大静脈 (grey, into RA) */}
            <path d="M96 70 V-6" stroke={INK} strokeWidth={34} strokeLinecap="round" />
            <path d="M96 70 V-6" stroke={POOR_LIT} strokeWidth={24} strokeLinecap="round" />
            {/* 肺動脈 (grey, from RV) */}
            <path d="M176 90 Q170 20 120 10" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
            <path d="M176 90 Q170 20 120 10" fill="none" stroke={POOR_LIT} strokeWidth={20} strokeLinecap="round" />
            {/* 大動脈 (orange arch) */}
            <path d="M214 92 Q214 -14 300 6 Q330 14 330 40" fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" />
            <path d="M214 92 Q214 -14 300 6 Q330 14 330 40" fill="none" stroke={RICH_LIT} strokeWidth={24} strokeLinecap="round" />
            {/* 肺静脈 (orange, into LA) */}
            <path d="M380 92 H330" stroke={INK} strokeWidth={26} strokeLinecap="round" />
            <path d="M380 92 H330" stroke={RICH_LIT} strokeWidth={16} strokeLinecap="round" />
          </g>
        )}
        <g clipPath="url(#heart4clip)">
          {(Object.keys(ROOM_RECT) as Room[]).map((r) => {
            const [x, y, w, h] = ROOM_RECT[r];
            return <rect key={r} x={x} y={y} width={w} height={h} fill={fillOf(r)} />;
          })}
          {(Object.keys(ROOM_RECT) as Room[]).map((r) => {
            const t = clamp01(lit[r] ?? 0);
            if (t <= 0.5) return null;
            const [x, y, w, h] = ROOM_RECT[r];
            return <rect key={`o-${r}`} x={x + 6} y={y + 6} width={w - 12} height={h - 12} rx={18} fill="none" stroke={RICH_ROOM[r] ? OD : "#495057"} strokeWidth={7} />;
          })}
          {/* septum + atrioventricular border */}
          <path d="M200 60 V400" stroke={INK} strokeWidth={9} />
          <path d="M20 188 H380" stroke={INK} strokeWidth={7} />
        </g>
        <path d={HEART_PATH} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        {/* valves: 三尖弁 (right, screen-left) and 僧帽弁 (left, screen-right) */}
        {[0, 1].map((i) => {
          const t = clamp01(valves[i]);
          const cx = i === 0 ? 112 : 288;
          return (
            <g key={i}>
              {t > 0.01 && <ellipse cx={cx} cy={188} rx={64 * (0.7 + 0.3 * t)} ry={26 * (0.7 + 0.3 * t)} fill={O} opacity={0.28 * t} />}
              <path d={`M${cx - 46} 186 L${cx - 6} 206 M${cx + 46} 186 L${cx + 6} 206`} stroke={t > 0.5 ? OD : INK} strokeWidth={t > 0.5 ? 11 : 8} strokeLinecap="round" />
            </g>
          );
        })}
        {/* coronary arteries on the surface */}
        {coronary > 0.01 &&
          (() => {
            const L = 520;
            const off = L * (1 - clamp01(coronary));
            const st = { fill: "none", strokeLinecap: "round" as const, strokeDasharray: L, strokeDashoffset: off };
            return (
              <g>
                {["M206 70 C206 160 196 260 200 372", "M200 70 C140 90 70 150 64 240", "M214 70 C270 92 340 150 336 240", "M200 200 C150 230 120 270 110 320", "M204 200 C252 228 286 270 294 318"].map((d, i) => (
                  <g key={i}>
                    <path d={d} {...st} stroke={INK} strokeWidth={15} />
                    <path d={d} {...st} stroke={O} strokeWidth={9} />
                  </g>
                ))}
              </g>
            );
          })()}
        {/* conduction system */}
        {cond >= 0 && (
          <g>
            <path d="M92 86 L182 172 L200 214 L200 330 M200 330 Q110 340 70 230 M200 330 Q290 340 330 230" fill="none" stroke={INK} strokeWidth={4} strokeDasharray="6 8" opacity={0.45} />
            {cond >= 2 && <path d="M92 86 L182 172" stroke={O} strokeWidth={9} strokeLinecap="round" opacity={clamp01(cond - 2 + 0.6)} />}
            {cond >= 3 && <path d="M182 172 L200 214" stroke={O} strokeWidth={9} strokeLinecap="round" opacity={clamp01(cond - 3 + 0.6)} />}
            {cond >= 4 && (
              <path d="M200 214 L200 330 M200 330 Q110 340 70 230 M200 330 Q290 340 330 230" fill="none" stroke={O} strokeWidth={9} strokeLinecap="round" opacity={clamp01(cond - 4 + 0.6)} />
            )}
            {COND_PTS.map(([x, y], i) => {
              const on = cond >= i + 1;
              const pulse = on ? clamp01(cond - i - 1) : 0;
              return (
                <g key={i}>
                  {on && <circle cx={x} cy={y} r={22 + 10 * (1 - pulse)} fill={O} opacity={0.3} />}
                  <circle cx={x} cy={y} r={13} fill={on ? O : "#FFFFFF"} stroke={on ? "#FFFFFF" : INK} strokeWidth={4} />
                  <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={900} fill={on ? "#FFFFFF" : INK} fontFamily={FONT}>
                    {i + 1}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </svg>
      {labels &&
        (Object.keys(ROOM_C) as Room[]).map((r) => {
          const [x, y] = ROOM_C[r];
          const t = clamp01(lit[r] ?? 0);
          return (
            <div
              key={r}
              style={{
                position: "absolute",
                left: x * k - 110 * k,
                top: y * k - 34 * k,
                width: 220 * k,
                textAlign: "center",
                fontFamily: FONT,
                fontSize: 30 * k,
                fontWeight: 900,
                lineHeight: 1.5,
                whiteSpace: "nowrap",
                color: t > 0.5 ? INK : "#495057",
              }}
            >
              <Jp text={ROOM_JP[r]} kanaColor={t > 0.5 ? INK : "#495057"} />
            </div>
          );
        })}
    </div>
  );
};

/** 右 / 左 labels above a heart (body right = screen left). */
export const SideLabels: React.FC<{ width: number; size?: number }> = ({ width, size = 46 }) => (
  <div style={{ display: "flex", justifyContent: "space-around", width, fontFamily: FONT }}>
    {[
      { jp: "[右|みぎ]", id: "kanan tubuh" },
      { jp: "[左|ひだり]", id: "kiri tubuh" },
    ].map((s) => (
      <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ background: INK, color: "#FFFFFF", borderRadius: 999, padding: `0 ${size * 0.5}px ${size * 0.12}px`, fontSize: size, fontWeight: 900, lineHeight: 1.5 }}>
          <Jp text={s.jp} kanaColor="#FFC078" />
        </div>
        <span style={{ fontSize: size * 0.62, fontWeight: 900, color: INK }}>{s.id}</span>
      </div>
    ))}
  </div>
);

/** Small blood-colour key: orange = 動脈血, grey = 静脈血. */
export const BloodKey: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <div style={{ display: "flex", gap: 26, justifyContent: "center", fontFamily: FONT, fontSize: size, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ width: size * 1.1, height: size * 0.5, borderRadius: 8, background: RICH }} />
      kaya oksigen
    </span>
    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ width: size * 1.1, height: size * 0.5, borderRadius: 8, background: POOR }} />
      miskin oksigen
    </span>
  </div>
);

// ---------- loop diagram (体循環 / 肺循環) ----------
type Pt = [number, number];
const polyLen = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const pointAt = (pts: Pt[], t: number): Pt => {
  let d = polyLen(pts) * clamp01(t);
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= seg) {
      const u = seg ? d / seg : 0;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
    }
    d -= seg;
  }
  return pts[pts.length - 1];
};
const toD = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");

/** Heart (small, unlabeled) sits at x 200..400, y 380..580 of the 600 × 600 diagram. */
const HX = 200;
const HY = 380;
const HK = 0.5;
const hp = (r: Room): Pt => [HX + ROOM_C[r][0] * HK, HY + ROOM_C[r][1] * HK];

const LOOPS = {
  body: {
    out: [hp("LV"), [430, 511], [520, 511], [520, 110], [410, 110]] as Pt[],
    back: [[190, 110], [80, 110], [80, 446], [hp("RA")[0], 446]] as Pt[],
    outRich: true,
  },
  lung: {
    out: [hp("RV"), [170, 511], [80, 511], [80, 110], [190, 110]] as Pt[],
    back: [[410, 110], [520, 110], [520, 446], [hp("LA")[0], 446]] as Pt[],
    outRich: false,
  },
};

const BodyIcon: React.FC = () => (
  <g>
    <circle cx={300} cy={60} r={26} fill="#FFE3C7" stroke={INK} strokeWidth={6} />
    <path d="M300 90 V150 M262 104 H338 M300 150 L274 196 M300 150 L326 196" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M300 90 V150 M262 104 H338 M300 150 L274 196 M300 150 L326 196" stroke="#FFE3C7" strokeWidth={12} strokeLinecap="round" />
  </g>
);
const LungIcon: React.FC<{ oxy?: number }> = ({ oxy = 0 }) => (
  <g>
    <path d="M300 30 V90 M300 90 L272 112 M300 90 L328 112" stroke={INK} strokeWidth={10} strokeLinecap="round" fill="none" />
    <path d="M286 74 Q250 60 230 100 Q214 150 224 190 Q256 200 286 178 Z" fill={oxy > 0.5 ? RICH_LIT : "#FFE3C7"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M314 74 Q350 60 370 100 Q386 150 376 190 Q344 200 314 178 Z" fill={oxy > 0.5 ? RICH_LIT : "#FFE3C7"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

/**
 * Circulation loop: heart below, body or lungs above. `out` / `back` 0..1 draw the two vessels
 * (with a travelling dot), `lit` highlights heart rooms.
 */
export const LoopDiagram: React.FC<{
  kind: "body" | "lung";
  width?: number;
  out?: number;
  back?: number;
  target?: number;
  oxy?: number;
  lit?: Partial<Record<Room, number>>;
  frame?: number;
  outLabel?: React.ReactNode;
  backLabel?: React.ReactNode;
}> = ({ kind, width = 600, out = 0, back = 0, target = 1, oxy = 0, lit = {}, frame = 0, outLabel, backLabel }) => {
  const L = LOOPS[kind];
  const k = width / 600;
  const pipe = (pts: Pt[], t: number, rich: boolean, key: string) => {
    const len = polyLen(pts);
    const col = rich ? RICH : POOR;
    const dot = pointAt(pts, (frame % 40) / 40);
    return (
      <g key={key}>
        <path d={toD(pts)} fill="none" stroke="#E9E2DC" strokeWidth={20} strokeLinejoin="round" strokeLinecap="round" />
        <path d={toD(pts)} fill="none" stroke={col} strokeWidth={20} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - clamp01(t))} />
        {t > 0.98 && <circle cx={dot[0]} cy={dot[1]} r={9} fill="#FFFFFF" opacity={0.9} />}
        {t > 0.05 &&
          (() => {
            const [x, y] = pointAt(pts, clamp01(t));
            const [px, py] = pointAt(pts, clamp01(t) - 0.02);
            const ang = (Math.atan2(y - py, x - px) * 180) / Math.PI;
            return <path d="M-16 -16 L6 0 L-16 16" transform={`translate(${x} ${y}) rotate(${ang})`} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />;
          })()}
      </g>
    );
  };
  return (
    <div style={{ position: "relative", width, height: width, flexShrink: 0 }}>
      <svg viewBox="0 0 600 600" width={width} height={width} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <circle cx={300} cy={110} r={112} fill={LIGHT} stroke={target > 0.5 ? O : "#F3DFD0"} strokeWidth={6} />
        {kind === "body" ? <BodyIcon /> : <LungIcon oxy={oxy} />}
        {pipe(L.out, out, L.outRich, "out")}
        {pipe(L.back, back, !L.outRich, "back")}
      </svg>
      <div style={{ position: "absolute", left: HX * k, top: HY * k }}>
        <Heart4 size={200 * k} lit={lit} labels={false} vessels={false} />
      </div>
      {outLabel && (
        <div style={{ position: "absolute", top: 250 * k, [kind === "body" ? "right" : "left"]: 96 * k, fontFamily: FONT, opacity: clamp01(out * 2) } as React.CSSProperties}>
          {outLabel}
        </div>
      )}
      {backLabel && (
        <div style={{ position: "absolute", top: 250 * k, [kind === "body" ? "left" : "right"]: 96 * k, fontFamily: FONT, opacity: clamp01(back * 2) } as React.CSSProperties}>
          {backLabel}
        </div>
      )}
    </div>
  );
};

/** Pressure gauge (no mmHg numbers): `level` 0..1. */
export const Gauge: React.FC<{ size?: number; level?: number; color?: string }> = ({ size = 120, level = 0.5, color = O }) => {
  const a = Math.PI * (1 - clamp01(level));
  const x = 60 + Math.cos(a) * 40;
  const y = 66 - Math.sin(a) * 40;
  return (
    <svg viewBox="0 0 120 80" width={size} height={(size * 80) / 120} style={{ overflow: "visible", flexShrink: 0 }}>
      <path d="M12 66 A48 48 0 0 1 108 66" fill="none" stroke="#E9E2DC" strokeWidth={14} strokeLinecap="round" />
      <path d="M12 66 A48 48 0 0 1 108 66" fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" strokeDasharray={151} strokeDashoffset={151 * (1 - clamp01(level))} />
      <path d={`M60 66 L${x} ${y}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <circle cx={60} cy={66} r={8} fill={INK} />
    </svg>
  );
};
