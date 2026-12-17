// Christmas turkey · the yard with its light and living things; with the cast or without (set still).
//   npx remotion studio shorts/christmas_turkey/index.ts
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountWorld } from "./world";
import { setCam, WIDTH, HEIGHT, type Shot } from "./layout";

type Mode = "set" | "set2";
const shotOf = (mode: Mode, F: number): Shot => setCam(F, mode === "set2" ? 1 : 0);

const Inner: React.FC<{ mode: Mode }> = ({ mode }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const s = shotOf(mode, F);
  cam.position.set(...s.pos); cam.up.set(...(s.up ?? [0, 1, 0])); cam.lookAt(new THREE.Vector3(...s.target)); cam.fov = s.fov; cam.near = 0.05; cam.far = 500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  W.update(F, cam); invalidate();
  return null;
};

export const YardScene: React.FC<{ mode?: Mode }> = ({ mode = "set" }) => (
  <AbsoluteFill style={{ backgroundColor: "#1a2650" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 84, near: 0.05, far: 500 }}>
      <Inner mode={mode} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(15,15,40,0.22) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);
