import React, { createContext, useContext } from "react";
import { Sequence, useCurrentFrame } from "remotion";
import type { Cue, SceneSpan } from "./timeline";

type Ctx = { cues: Cue[]; from: number };
const CueContext = createContext<Ctx>({ cues: [], from: 0 });

// Renders one scene in its own <Sequence>, and tells the scene where it sits
// on the global timeline so it can look up cue times by id.
export const CueScene: React.FC<{ span: SceneSpan; cues: Cue[]; children: React.ReactNode }> = ({
  span,
  cues,
  children,
}) => (
  <Sequence from={span.from} durationInFrames={span.duration} name={span.scene}>
    <CueContext.Provider value={{ cues, from: span.from }}>{children}</CueContext.Provider>
  </Sequence>
);

export const useCues = () => {
  const { cues, from } = useContext(CueContext);
  const frame = useCurrentFrame();
  const abs = frame + from;
  const byId = (id: string) => {
    const c = cues.find((x) => x.id === id);
    if (!c) throw new Error(`Unknown cue id: ${id}`);
    return c;
  };
  /** Local frame (inside the scene) at which cue `id` starts. */
  const at = (id: string) => byId(id).start - from;
  /** Local frame at which cue `id` ends. */
  const endOf = (id: string) => byId(id).end - from;
  const active = cues.find((c) => abs >= c.start && abs < c.end)?.id ?? null;
  /** True once cue `id` has started. */
  const reached = (id: string) => abs >= byId(id).start;
  return { frame, at, endOf, active, reached };
};
