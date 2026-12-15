// Germiest kitchen · the kitchen with its light and living things; with the cast or without (set still).
//   npx remotion studio shorts/germiest_kitchen/index.ts
//   npx remotion still shorts/germiest_kitchen/index.ts KitchenSet out/kitchen_set.png --frame=60 --scale=0.5
// Order inside every frame: camera → light and set with that camera → the characters (pure functions of the frame) and what they hold.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountWorld, type World } from "./world";
import { setCam, WIDTH, HEIGHT, D_SCALE, type Shot } from "./layout";
import { CAST_STILL, CAST_CAM, HAND_R, type Held } from "./acting";
import { addToque } from "./cast";
import { sponge, clipboard } from "./props";

type Mode = "set" | "set2" | "cast";
const shotOf = (mode: Mode, F: number): Shot => (mode === "cast" ? { ...CAST_CAM, roll: 0 } : setCam(F, mode === "set2" ? 1 : 0));

/** the prop a hand holds, placed so the hand ball rests on it, turned with the body */
const heldProp = (h: Held, handD: [number, number, number], turn: number, W: World) => {
  const o = h.kind === "sponge" ? sponge(false) : clipboard(), p = W.chars.localToWorld(new THREE.Vector3(...handD));
  o.position.set(p.x, p.y - HAND_R - (h.kind === "sponge" ? 0.045 : 0), p.z); o.rotation.y = turn; return o; };

const Inner: React.FC<{ mode: Mode }> = ({ mode }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const s = shotOf(mode, F);
  cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(new THREE.Vector3(...s.target)); cam.fov = s.fov; cam.near = 0.03; cam.far = 60; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e = W.update(F, cam);
  const cast = mode === "cast" ? CAST_STILL : [];
  // camera and key light in the characters' space (D)
  const camD = W.chars.worldToLocal(cam.position.clone());
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: e.key, shadow: "#2c2d3e", shadowStrength: 0.5, shadowLength: 1.1 };
  useLayoutEffect(() => {
    const objs: THREE.Object3D[] = [], gs: THREE.Group[] = [];
    for (const c of cast) { const pose = c.pose(F), g = buildCharacter(pose, c.member.style, env); if (c.member.toque) addToque(g, pose, env); W.chars.add(g); gs.push(g);
      if (c.held) { const o = heldProp(c.held, c.held.hand === "R" ? pose.handR : pose.handL, pose.turn, W); scene.add(o); objs.push(o); } }
    // site light: warm lamps over the island, the lit side tinted warm white, the shaded side a cool lilac
    const lamps: Lamp[] = W.K.lamps.map((l) => { const p = W.chars.worldToLocal(l.getWorldPosition(new THREE.Vector3())); return { pos: [p.x, p.y, p.z] as [number, number, number], color: "#ffd9a0", strength: 0.35, reach: 3 / D_SCALE }; });
    applySiteLight(W.chars, { color: "#fff4e6", ambient: "#dcdcf4", lamps });
    invalidate();
    return () => { gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); }); objs.forEach((o) => scene.remove(o)); };
  });
  return null;
};

export const KitchenScene: React.FC<{ mode?: Mode }> = ({ mode = "set" }) => (
  <AbsoluteFill style={{ backgroundColor: "#101522" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 84, near: 0.03, far: 60 }}>
      <Inner mode={mode} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(30,15,20,0.22) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);
