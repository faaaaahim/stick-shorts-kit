// Germiest kitchen · THE SET (stop 3): the kitchen with its light and living things, one slow camera drift, no characters yet.
//   npx remotion studio shorts/germiest_kitchen/index.ts
//   npx remotion still shorts/germiest_kitchen/index.ts KitchenSet out/kitchen_set.png --frame=60 --scale=0.5
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountWorld } from "./world";
import { setCam, WIDTH, HEIGHT } from "./layout";

const Inner: React.FC<{ view: number }> = ({ view }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const s = setCam(F, view);
  cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(new THREE.Vector3(...s.target)); cam.fov = s.fov; cam.near = 0.03; cam.far = 60; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  W.update(F, cam);
  useLayoutEffect(() => { invalidate(); });
  return null;
};

export const KitchenSet: React.FC<{ view?: number }> = ({ view = 0 }) => (
  <AbsoluteFill style={{ backgroundColor: "#101522" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 84, near: 0.03, far: 60 }}>
      <Inner view={view} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(30,15,20,0.22) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);
