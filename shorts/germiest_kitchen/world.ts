// Germiest kitchen · THE WORLD: the kitchen set + its light. Metres.
//   const W = mountWorld(scene, gl);   every frame:  W.update(F, cam)
// Light comes from what you can see: two warm pendant lamps over the island (the key, with a crisp shadow), the fluorescent panel
// over the sink, the cool blue night window, the warm porthole of the door. Neutral tone mapping, no fog (a closed set).
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { palette, mountLight } from "../../kit/light";
import { inkOutline, INK } from "../../kit/ink";
import { buildKitchen } from "./kitchen";
import { D_SCALE, WINDOW, ROOM } from "./layout";

export type World = ReturnType<typeof mountWorld>;
export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
  scene.background = new THREE.Color("#101522");
  // environment: a neutral studio room (steel needs something to reflect), kept low so the painted colours stay painted
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); scene.environmentIntensity = 0.35;
  // key: warm white from the lamps, high and in front; fill: hemisphere warm ceiling / terracotta floor bounce
  const light = mountLight(scene, gl, palette("#f4f1ea", "#2f86a0", "#ffb050"), { sun: [0.75, 1.0, 0.4], strength: 2.5, fill: 0.78, warm: "#fff0d8", soft: 2.2, skyCol: "#e8eefc", groundCol: "#c47a5e", map: 2048 });
  // cool night light through the window (a blue source you can see)
  const moon = new THREE.PointLight("#7f9eff", 1.3, 6, 1.4); moon.position.set((WINDOW.x0 + WINDOW.x1) / 2, (WINDOW.y0 + WINDOW.y1) / 2, ROOM.back + 0.5); scene.add(moon);
  // warm spill from the dining room through the door's porthole
  const porch = new THREE.PointLight("#ffc070", 0.9, 3.5, 1.6); porch.position.set(ROOM.right - 0.4, 1.55, -0.9); scene.add(porch);
  const K = buildKitchen(); scene.add(K.g);
  inkOutline(K.g, { width: 0.012, min: 1.6, max: 4 }); INK.color.set("#2a1a22");
  // the characters' group: stands on the floor, 1 unit = 1 D
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); scene.add(chars);
  return { K, light, chars,
    /** returns the key light direction in the characters' space (for their face shade) */
    update: (F: number, cam: THREE.PerspectiveCamera) => { const t = F / 30; light.fit(cam, 9, ROOM.ceiling); scene.userData.camera = cam; K.update(t);
      const qInv = chars.getWorldQuaternion(new THREE.Quaternion()).invert(), k = light.sunDir.clone().applyQuaternion(qInv);
      return { key: [k.x, k.y, k.z] as [number, number, number] }; } };
};
