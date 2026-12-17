// Future sight (pirate) · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { ShipScene } from "./Scene";
import { FPS, WIDTH, HEIGHT, FRAMES } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* stop 3: the set on its own, two angles */}
    <Composition id="ShipSet" component={ShipScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set" as const }} />
    <Composition id="ShipSetReverse" component={ShipScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set2" as const }} />
    {/* the story */}
    <Composition id="FutureSight" component={ShipScene} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "story" as const }} />
    <Composition id="FutureSightNoCaptions" component={ShipScene} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "story" as const, captions: false }} />
  </>
);
