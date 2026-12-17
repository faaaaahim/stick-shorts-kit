// Future sight (pirate) · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { ShipScene } from "./Scene";
import { FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* stop 3: the set on its own, two angles */}
    <Composition id="ShipSet" component={ShipScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set" as const }} />
    <Composition id="ShipSetReverse" component={ShipScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set2" as const }} />
  </>
);
