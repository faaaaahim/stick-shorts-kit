// Chicken short · LAYOUT: where things are, as plain numbers (no three.js). The scene and the checkers read the same numbers.
// Metres: x = to the right (towards the farmhouse), y = up from the ground, z = towards the camera. Kit people work in D: 1 D = D_SCALE m.
export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
/** the prepared voice (62.67 s); the last word runs straight into the first (the loop) */
export const FRAMES = 1880;
export const D_SCALE = 0.5;
export type V3 = [number, number, number];

/** ground extent */
export const GROUND = { x0: -22, x1: 26, z0: -30, z1: 14 };
/** the chicken RUN: fenced packed earth; the wire fence on the farmhouse side is at x = RUN.x1 */
export const RUN = { x0: -4.2, x1: 3.0, z0: -5.4, z1: 2.4 };
/** the red HEN HOUSE on stilts, front towards +z: floor height, wall top, roof ridge */
export const COOP = { x0: -2.6, x1: -0.3, z0: -4.6, z1: -3.1, floor: 0.5, wall: 1.55, ridge: 2.25 };
/** the three NEST BOXES on the coop's front wall (open front, straw); box i centre x; floor height; depth out from the wall */
export const NEST = { y: 0.72, w: 0.46, h: 0.42, d: 0.46, xs: [-2.14, -1.5, -0.86] };
export const NEST_Z = COOP.z1 + NEST.d / 2;
/** Balloon's nest (the middle one) */
export const NEST_B = 1;
/** the HIGH ROOST: a bar on two posts with a little ladder (the hens flap up at night) */
export const ROOST = { x0: 0.25, x1: 2.25, z: -3.6, y: 1.45 };
/** the FIRE PIT outside the run (by the farmhouse): stone ring, a tripod; the frying pan in the morning, the giant soup pot at night */
export const PIT = { at: [4.7, 0, -0.9] as V3, r: 0.42, tripod: 1.55 };
export const POT = { r: 0.38, h: 0.5, y: 0.34 };   // the pot hangs with its bottom at y
export const PAN = { r: 0.2, y: 0.42 };
/** the FARMHOUSE back wall (white boards), its back door and kitchen window */
export const HOUSE = { x0: 5.8, x1: 13.5, z: -5.2, eave: 2.8, ridge: 4.9 };
/** the BARN far back left */
export const BARN: V3 = [-9.5, 0, -13];

/** the camera */
export type Shot = { pos: V3; target: V3; fov: number; roll: number; up?: V3 };
const lerp3 = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as V3;
/** the set stills: 0 = the run towards the coop and the roost (day); 1 = towards the fence, the fire pit and the farmhouse (night) */
export const setCam = (F: number, view = 0): Shot => {
  const k = Math.min(1, Math.max(0, F / 299));
  if (view === 1) return { pos: lerp3([-0.6, 1.25, 2.4], [-0.5, 1.24, 2.3], k), target: lerp3([4.2, 0.8, -1.6], [4.3, 0.8, -1.6], k), fov: 78, roll: 0 };
  return { pos: lerp3([0.9, 1.15, 2.6], [0.95, 1.14, 2.5], k), target: lerp3([-0.9, 0.85, -3.4], [-0.85, 0.85, -3.4], k), fov: 78, roll: 0 };
};
