// Germiest kitchen · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { KitchenScene } from "./Kitchen";
import { FPS, WIDTH, HEIGHT, FRAMES } from "./layout";
import { COVERS } from "./cover";

export const Root: React.FC = () => (
  <>
    {/* stop 3 (approved): the set on its own, two angles */}
    <Composition id="KitchenSet" component={KitchenScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set" as const }} />
    <Composition id="KitchenSetReverse" component={KitchenScene} durationInFrames={300} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "set2" as const }} />
    {/* step 4: the three characters standing in the kitchen */}
    <Composition id="CastStill" component={KitchenScene} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "cast" as const }} />
    {/* step 5+: the short (captions on) and the same frames without captions (for checkers/flaw_scan.py) */}
    <Composition id="Germiest" component={KitchenScene} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "story" as const, captions: true }} />
    <Composition id="GermiestNoCaptions" component={KitchenScene} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "story" as const, captions: false }} />
    {/* delivery: the cover image (a story frame from its own camera, no captions) */}
    {COVERS.map((c) => <Composition key={c.id} id={c.id} component={KitchenScene} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ mode: "story" as const, captions: false, cover: c.cover }} />)}
  </>
);
