import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { BRAND, FONT } from "../theme";

// Simplified throat: the mouth/pharynx funnel splits into the airway
// (front, left) and the esophagus (back, right).
// mode "goen": green arrow down the esophagus, then a red arrow into the airway.
// mode "enge": only the green arrow (normal swallowing), airway dimmed.
export const Throat: React.FC<{ mode: "goen" | "enge"; greenAt?: number; redAt?: number }> = ({
  mode,
  greenAt = 6,
  redAt = 40,
}) => {
  const frame = useCurrentFrame();
  const draw = (start: number) =>
    interpolate(frame, [start, start + 22], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
  const greenDash = draw(greenAt);
  const redDash = draw(redAt);
  const redPulse = mode === "goen" && frame > redAt + 22 ? 1 + 0.08 * Math.sin((frame - redAt) / 4) : 1;
  const airwayOpacity = mode === "enge" ? 0.35 : 1;

  const tube = "#F3D9C9";
  const tubeStroke = "#C9A592";
  const LEN = 700;

  return (
    <svg viewBox="0 0 600 640" width={720} height={768} style={{ overflow: "visible" }}>
      <defs>
        <marker id={`g-${mode}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={BRAND.green} />
        </marker>
        <marker id={`r-${mode}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={BRAND.red} />
        </marker>
      </defs>

      {/* Mouth / pharynx funnel */}
      <path d="M110 30 Q300 0 490 30 L390 230 L210 230 Z" fill={tube} stroke={tubeStroke} strokeWidth={6} strokeLinejoin="round" />

      {/* Airway (trachea), front/left, with cartilage rings */}
      <g opacity={airwayOpacity}>
        <rect x={190} y={226} width={100} height={330} rx={18} fill="#FBE3E3" stroke={tubeStroke} strokeWidth={6} />
        {[270, 310, 350, 390, 430, 470, 510].map((y) => (
          <line key={y} x1={198} x2={282} y1={y} y2={y} stroke="#E3B5B5" strokeWidth={6} strokeLinecap="round" />
        ))}
        {/* Epiglottis flap */}
        <path d="M290 236 Q320 200 300 176" fill="none" stroke={tubeStroke} strokeWidth={10} strokeLinecap="round" />
      </g>

      {/* Esophagus, back/right */}
      <rect x={310} y={226} width={100} height={330} rx={18} fill="#E6F4EA" stroke={tubeStroke} strokeWidth={6} />

      {/* Green arrow: food goes to the esophagus */}
      <path
        d="M300 50 C 330 120, 360 180, 360 500"
        fill="none"
        stroke={BRAND.green}
        strokeWidth={22}
        strokeLinecap="round"
        strokeDasharray={LEN}
        strokeDashoffset={LEN * greenDash}
        markerEnd={greenDash < 0.05 ? `url(#g-${mode})` : undefined}
      />

      {/* Red arrow: go-en, into the airway */}
      {mode === "goen" && (
        <g style={{ transformOrigin: "240px 380px", transform: `scale(${redPulse})` }}>
          <path
            d="M300 50 C 270 120, 240 180, 240 500"
            fill="none"
            stroke={BRAND.red}
            strokeWidth={22}
            strokeLinecap="round"
            strokeDasharray={LEN}
            strokeDashoffset={LEN * redDash}
            markerEnd={redDash < 0.05 ? `url(#r-${mode})` : undefined}
          />
        </g>
      )}

      {/* Labels */}
      <text x={240} y={612} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={34} fill={BRAND.red} opacity={airwayOpacity}>
        saluran napas
      </text>
      <text x={360} y={612} textAnchor="start" fontFamily={FONT} fontWeight={900} fontSize={34} fill={BRAND.green}>
        kerongkongan
      </text>
    </svg>
  );
};
