import React from "react";
import type { UnitProps } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { makeUnitVideo } from "../unit15/Unit15";
import { SPEC76 } from "./v76";
import { AbsoluteFill } from "remotion";
import { CLAY_BG } from "../components/materi/look";
import { ClayAvatar, ClayPerson, type ClayPersonProps } from "../components/materi/ClayPerson";

// TEMPORARY test (24 Dec): video 76 content with look "clay" + answer card, for review before video 77. Not for release.
const SPEC = {
  ...SPEC76,
  look: "clay" as const,
  quiz: {
    ...SPEC76.quiz,
    person: { role: "staff" as const, sex: "f" as const, hair: "bob" as const, hairColor: "#6B4A33", shirt: "#4E5D78" },
    answer: { letter: "B" as const, why: "[原因|げんいん]を[探|さぐ]って、[計画|けいかく]を[見直|みなお]す", whyId: "Cari penyebabnya, lalu sesuaikan rencananya." },
  },
};
const Base = makeUnitVideo(SPEC);
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
].join("\n");
export const Test76Clay: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateTest76ClayMetadata = makeMetadata(SPEC);

// TEMPORARY gallery of the clay figure variants (review only).
const GALLERY: { x: number; y: number; p: ClayPersonProps }[] = [
  { x: 190, y: 560, p: { role: "elder", sex: "f", glasses: true } },
  { x: 540, y: 560, p: { role: "elder", sex: "m", hand: "wave", facing: -1 } },
  { x: 890, y: 560, p: { role: "staff", sex: "m", hand: "point" } },
  { x: 190, y: 1060, p: { role: "staff", sex: "f", hand: "clipboard", shirt: "#7FA37A" } },
  { x: 540, y: 1060, p: { role: "elder", sex: "m", pose: "sit", glasses: true } },
  { x: 890, y: 1060, p: { role: "elder", sex: "f", pose: "wheelchair", facing: -1, elbowMark: true } },
  { x: 300, y: 1560, p: { role: "staff", sex: "f", hand: "support", hair: "short", hairColor: "#6B4A33", shirt: "#8C7BB0" } },
  { x: 640, y: 1560, p: { role: "elder", sex: "f", step: 0.8, smile: 1 } },
];
export const TestClayPeople: React.FC = () => (
  <AbsoluteFill className="clay" style={{ background: CLAY_BG }}>
    <svg width={1080} height={1920}>
      {GALLERY.map((g, i) => (
        <g key={i} transform={`translate(${g.x} ${g.y}) scale(1.25)`}>
          <ClayPerson {...g.p} />
        </g>
      ))}
    </svg>
    <div style={{ position: "absolute", left: 830, top: 1400 }}>
      <ClayAvatar person={{ role: "staff", sex: "f", hairColor: "#6B4A33", shirt: "#7FA37A" }} />
    </div>
  </AbsoluteFill>
);
export const calculateTestClayPeopleMetadata = async () => ({ durationInFrames: 30 });
