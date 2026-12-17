// Christmas turkey · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { YardScene } from "./Scene";
import { FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* stop 3: the set on its own, two angles */}
    <Composition id="YardSet" component={YardScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set" as const }} />
    <Composition id="YardSetReverse" component={YardScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set2" as const }} />
  </>
);
