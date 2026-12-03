import "./theme"; // loads the brand font before the first frame
import { Composition } from "remotion";
import { DemoKolase, FPS as KOLASE_FPS, calculateDemoKolaseMetadata } from "./demo/DemoKolase";
import { DemoMograph, MOGRAPH_FPS, MOGRAPH_FRAMES } from "./demo/DemoMograph";

// One <Composition> per video. Copy a demo into src/<nama-video>/ to start a new one.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Demo-Kolase"
      component={DemoKolase}
      // Real duration comes from public/demo/vo.json (see calculateDemoKolaseMetadata).
      durationInFrames={KOLASE_FPS * 8}
      fps={KOLASE_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateDemoKolaseMetadata}
    />
    <Composition
      id="Demo-Mograph"
      component={DemoMograph}
      durationInFrames={MOGRAPH_FRAMES}
      fps={MOGRAPH_FPS}
      width={1080}
      height={1920}
    />
  </>
);
