// Chai towel short · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { StationScene } from "./Scene";
import { FPS, WIDTH, HEIGHT, FRAMES } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* the set on its own: the stall in the morning, and at night under the bulb */}
    <Composition id="StationSet" component={StationScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set" as const }} />
    <Composition id="StationSetNight" component={StationScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set2" as const }} />
    <Composition id="StationSetWide" component={StationScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set3" as const }} />
    {/* the story */}
    <Composition id="ChaiTowel" component={StationScene} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "story" as const }} />
    <Composition id="ChaiTowelNoCaptions" component={StationScene} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "story" as const, captions: false }} />
  </>
);
