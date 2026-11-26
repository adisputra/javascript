import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { BRAND } from "../theme";

// A simple person seated at a table, facing left.
// `checks` = how many of the 4 posture points are ticked (0–4).
// `lookUp` = head tilted back (the wrong posture), drawn with a big red ✗.
export const Sitter: React.FC<{ checks?: number; lookUp?: boolean; activeStart?: number[] }> = ({
  checks = 0,
  lookUp = false,
  activeStart = [],
}) => {
  const frame = useCurrentFrame();
  const body = BRAND.ink;
  const headTilt = lookUp
    ? interpolate(frame, [10, 30], [0, 40], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) })
    : 0;
  const xT = interpolate(frame, [34, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });

  // Badge positions for: tegak (torso), condong (shoulder), dagu (chin), kaki (feet)
  const badges = [
    { x: 420, y: 300 },
    { x: 250, y: 240 },
    { x: 205, y: 150 },
    { x: 150, y: 600 },
  ];

  return (
    <svg viewBox="0 0 600 680" width={640} height={725}>
      {/* Floor */}
      <line x1={40} x2={560} y1={640} y2={640} stroke="#D8C7BA" strokeWidth={8} strokeLinecap="round" />
      {/* Chair */}
      <g stroke="#B08968" strokeWidth={16} strokeLinecap="round" fill="none">
        <line x1={330} x2={470} y1={440} y2={440} />
        <line x1={470} x2={480} y1={440} y2={240} />
        <line x1={345} x2={345} y1={440} y2={636} />
        <line x1={465} x2={465} y1={440} y2={636} />
      </g>
      {/* Table */}
      <g stroke="#CBB2A0" strokeWidth={14} strokeLinecap="round">
        <line x1={40} x2={210} y1={370} y2={370} />
        <line x1={90} x2={90} y1={370} y2={636} />
      </g>
      <ellipse cx={150} cy={352} rx={42} ry={12} fill="#FFFFFF" stroke="#CBB2A0" strokeWidth={5} />

      {/* Person */}
      <g stroke={body} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Torso: upright, leaning slightly forward */}
        <line x1={400} y1={420} x2={355} y2={225} />
        {/* Thigh + shin + foot flat on floor */}
        <polyline points="400,420 250,425 245,625 195,628" />
        {/* Arm to the table */}
        <polyline points="355,240 300,330 210,350" />
      </g>
      {/* Head with nose showing face direction */}
      <g style={{ transformOrigin: "345px 200px", transform: `rotate(${headTilt}deg)` }}>
        <line x1={350} y1={225} x2={340} y2={180} stroke={body} strokeWidth={26} strokeLinecap="round" />
        <circle cx={325} cy={135} r={58} fill={body} />
        <path d="M268 140 L248 162 L272 166 Z" fill={body} />
      </g>

      {/* Check badges */}
      {badges.slice(0, checks).map((b, i) => {
        const s = activeStart[i] ?? 0;
        const t = interpolate(frame, [s, s + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.5)) });
        return (
          <g key={i} style={{ transformOrigin: `${b.x}px ${b.y}px`, transform: `scale(${t})` }}>
            <circle cx={b.x} cy={b.y} r={34} fill={BRAND.green} stroke="#FFFFFF" strokeWidth={6} />
            <path d={`M${b.x - 15} ${b.y} l10 11 l20 -22`} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}

      {/* Wrong posture: red ✗ badge beside the head, head stays visible */}
      {lookUp && (
        <g style={{ transformOrigin: "170px 120px", transform: `scale(${xT})` }} opacity={xT}>
          <circle cx={170} cy={120} r={66} fill={BRAND.red} stroke="#FFFFFF" strokeWidth={8} />
          <path d="M140 90 L200 150 M200 90 L140 150" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
