import React from "react";
import { useCurrentFrame } from "remotion";
import { BRAND } from "../theme";

// Two lungs with a pulsing red patch on the lower right lobe (aspiration pneumonia).
export const Lungs: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.55 + 0.25 * Math.sin(frame / 6);
  return (
    <svg viewBox="0 0 600 520" width={660} height={572}>
      {/* Trachea + bronchi */}
      <path d="M300 20 L300 170 M300 170 Q260 200 220 240 M300 170 Q340 200 380 240" fill="none" stroke="#C9A592" strokeWidth={22} strokeLinecap="round" />
      {/* Left lung (viewer's left) */}
      <path d="M260 150 C 170 120, 70 220, 80 380 C 90 470, 190 480, 260 430 Z" fill="#F8C9C4" stroke="#C9A592" strokeWidth={6} />
      {/* Right lung */}
      <path d="M340 150 C 430 120, 530 220, 520 380 C 510 470, 410 480, 340 430 Z" fill="#F8C9C4" stroke="#C9A592" strokeWidth={6} />
      {/* Inflamed patch */}
      <ellipse cx={170} cy={380} rx={70} ry={50} fill={BRAND.red} opacity={pulse} />
      <ellipse cx={170} cy={380} rx={40} ry={28} fill={BRAND.red} opacity={0.9} />
    </svg>
  );
};
