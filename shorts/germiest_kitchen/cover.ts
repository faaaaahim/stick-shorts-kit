// The cover image: the climax (the chef's sponge in flames, the chef and the inspector), seen from its own camera.
import type { Cover } from "./Kitchen";
import { B4 } from "./story";
const F = B4.flames + 4;
export const COVERS: { id: string; cover: Cover }[] = [
  // the dishwasher's shocked face on the left, the chef's sponge burning in the microwave, smoke over it (title space at the top)
  { id: "Cover", cover: { f: F, shot: { pos: [-1.6, 1.3, -0.05], target: [-1.0, 1.5, -1.85], fov: 66, roll: 0 } } },
];
