// Germiest kitchen · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { KitchenScene } from "./Kitchen";
import { FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* stop 3 (approved): the set on its own, two angles */}
    <Composition id="KitchenSet" component={KitchenScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set" as const }} />
    <Composition id="KitchenSetReverse" component={KitchenScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set2" as const }} />
    {/* step 4: the three characters standing in the kitchen */}
    <Composition id="CastStill" component={KitchenScene} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "cast" as const }} />
  </>
);
