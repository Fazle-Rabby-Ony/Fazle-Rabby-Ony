import { Composition } from "remotion";
import { Again } from "./again/Again";
import timing from "./again/timing.json";
import { MyComposition } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Again"
        component={Again}
        durationInFrames={timing.total}
        fps={timing.fps}
        width={1920}
        height={1080}
      />
      <MyComposition />
    </>
  );
};
