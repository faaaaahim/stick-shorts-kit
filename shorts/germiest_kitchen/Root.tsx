// Germiest kitchen · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { KitchenSet } from "./Kitchen";
import { FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* stop 3: the set on its own, 10 s of slow drift */}
    <Composition id="KitchenSet" component={KitchenSet} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ view: 0 }} />
    <Composition id="KitchenSetReverse" component={KitchenSet} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ view: 1 }} />
  </>
);
