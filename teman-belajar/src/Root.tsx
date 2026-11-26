import { Composition } from "remotion";
import "./theme";
import { Klip1, KLIP1_DURATION, FPS } from "./Klip1";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Klip1-Goen"
    component={Klip1}
    durationInFrames={KLIP1_DURATION}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
