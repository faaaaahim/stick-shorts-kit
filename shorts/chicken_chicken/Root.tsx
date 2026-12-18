// Chicken short · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { FarmScene } from "./Scene";
import { FPS, WIDTH, HEIGHT, FRAMES } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* the set on its own: day towards the coop, night towards the fence and the fire pit */}
    <Composition id="FarmSet" component={FarmScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set" as const }} />
    <Composition id="FarmSetNight" component={FarmScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set2" as const }} />
    {/* the story */}
    <Composition id="Chicken" component={FarmScene} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "story" as const }} />
    <Composition id="ChickenNoCaptions" component={FarmScene} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "story" as const, captions: false }} />
  </>
);
