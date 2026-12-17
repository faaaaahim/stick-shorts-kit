// Future sight (pirate) · THE SCENE: the storm-night ship. Modes: "set" / "set2" = the set still (stop 3), two angles.
// Order inside every frame: the ship floats → the camera rides on the deck → light, sea, sky, rain, lightning with that camera.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountWorld } from "./world";
import { setCam, SET_FLASHES, WIDTH, HEIGHT, type Shot } from "./layout";

export type Mode = "set" | "set2";
const Inner: React.FC<{ mode: Mode }> = ({ mode }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  W.float(F);
  const s: Shot = setCam(F, mode === "set2" ? 1 : 0), M = W.ship.deck.matrixWorld;
  const cp = new THREE.Vector3(...s.pos).applyMatrix4(M), tp = new THREE.Vector3(...s.target).applyMatrix4(M);
  const fwd = tp.clone().sub(cp).normalize(), up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp); cam.up.copy(up); cam.lookAt(tp); cam.fov = s.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  W.update(F, cam, SET_FLASHES);
  useLayoutEffect(() => { invalidate(); });
  return null;
};

export const ShipScene: React.FC<{ mode: Mode }> = ({ mode }) => (
  <AbsoluteFill style={{ backgroundColor: "#0f1838" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 80, near: 0.05, far: 2500 }}>
      <Inner mode={mode} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(8,10,30,0.25) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);
