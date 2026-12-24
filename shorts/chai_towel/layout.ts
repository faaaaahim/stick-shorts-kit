// Chai towel short · LAYOUT: where things are, as plain numbers (no three.js). The scene and the checkers read the same numbers.
// Metres: x = along the platform (to the right), y = up from the platform top, z = towards the camera (the tracks are at -z).
// Kit people work in D: 1 D = D_SCALE m (a grown-up is about 3.2 D = 1.6 m tall).
export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
/** the prepared voice (62.67 s); the last words ("just before") run straight into the first (the loop) */
export const FRAMES = 1880;
export const D_SCALE = 0.5;
export type V3 = [number, number, number];

/** the near PLATFORM: its top is y = 0; the edge over the tracks is at z = PLAT.edge (a yellow line 0.45 m in) */
export const PLAT = { x0: -34, x1: 34, edge: -2.6, z1: 9, line: -2.15 };
/** the TRACKS: the bed is PLAT.drop below the platform; two rails either side of TRACK.z */
export const TRACK = { z: -3.75, gauge: 1.42, drop: 0.95 };
/** the FAR PLATFORM and the station building across the tracks */
export const FAR = { edge: -4.9, z0: -13 };
/** the TRAIN: coaches along x, centred on the track; floor and roof heights above the near platform top */
export const COACH = { len: 13.2, gap: 0.5, w: 2.7, floor: 0.32, roof: 3.05, n: 4 };
/** the CHAI STALL: a counter (front face towards the camera), a tin roof on four poles, the sign on top */
export const STALL = { x0: -1.15, x1: 1.15, z0: -1.05, z1: -0.35, top: 0.86, roof: 2.2, back: -1.75 };
/** the giant KETTLE on its stove (right of the counter); it tips forward (+z) about the front of its base */
export const KETTLE = { at: [0.55, STALL.top + 0.12, -0.72] as V3, r: 0.23, h: 0.5 };
/** the PAPER TOWER (left of the counter): rolls stacked up to the kettle's top */
export const TOWER = { at: [-0.88, STALL.top, -0.72] as V3, r: 0.065, h: 0.17, rows: 4 };
/** the glass tray in the middle of the counter */
export const TRAY = { at: [-0.05, STALL.top, -0.6] as V3 };
/** the Kitchenova roll's hook on the stall's front right pole, by the kettle (the last shot): the roll hangs below it */
export const ROLL = { at: [1.14, 1.5, -0.33] as V3 };   // the bracket on the front-right pole's outer face; the roll hangs at x +0.15, z +0.07
/** the stall's BULB (front left) where Grandpa hangs to dry at night */
export const BULB = { at: [-0.95, 1.95, -0.32] as V3 };
/** the CLOTHESLINE height along the stall's front (between the front poles, z = STALL.z1 + 0.02) */
export const LINE_Y = 1.42;
/** the tin BIN left of the stall (it swells into a paper mountain) */
export const BIN = { at: [-1.62, 0, -0.25] as V3, r: 0.24, h: 0.62 };
/** marks: the boy behind the counter, the owner at the left end, the wave's path along the platform */
export const MARK = { boy: [0.35, -1.38] as [number, number], owner: [-1.38, -0.78] as [number, number] };
/** the raised DUCKBOARD behind the counter the boy stands on (top height, metres) */
export const BOARD = { x0: -0.95, x1: 1.05, z0: -1.62, z1: -1.12, top: 0.22 };
/** the explainer's macro stage (its own dome far from the station) */
export const EXS: V3 = [60, 0, 30];
/** canopy pillars (cast iron) along the platform; the roof height */
export const CANOPY = { z: [6.0, 8.0], xs: [-15, -9, -3.2, 3.2, 9, 15], roof: 3.6 };

/** the camera */
export type Shot = { pos: V3; target: V3; fov: number; roll: number; up?: V3 };
const lerp3 = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as V3;
/** the set stills: 0 = the stall from the platform, the tracks and the far side behind (morning); 1 = the stall at night */
export const setCam = (F: number, view = 0): Shot => {
  const k = Math.min(1, Math.max(0, F / 299));
  if (view === 1) return { pos: lerp3([1.6, 1.3, 2.9], [1.5, 1.3, 2.8], k), target: lerp3([-0.3, 1.1, -1.0], [-0.3, 1.1, -1.0], k), fov: 66, roll: 0 };
  if (view === 2) return { pos: lerp3([3.4, 1.9, 6.5], [3.3, 1.9, 6.4], k), target: lerp3([-0.8, 1.3, -2.5], [-0.8, 1.3, -2.5], k), fov: 74, roll: 0 };
  return { pos: lerp3([1.9, 1.25, 3.6], [1.8, 1.25, 3.5], k), target: lerp3([-0.2, 1.15, -1.4], [-0.2, 1.15, -1.4], k), fov: 72, roll: 0 };
};
