// Germiest kitchen · LAYOUT: where things are and when, as plain numbers (no three.js, no browser).
// The scene and the checkers read the same numbers. Metres: x = to the right (towards the swinging door), y = up from the floor,
// z = towards the camera (the back wall is at z = ROOM.back). Characters work in D (head width): 1 D = D_SCALE m.

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
/** estimated length (62 s at 3.65 words/s); replaced by the real voice length once words_en.json exists */
export const FRAMES = 1870;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------- the room ----------
export const ROOM = { left: -3.6, right: 3.6, back: -2.4, front: 2.6, ceiling: 3.0, tileTop: 1.8 };
/** worktop height of every counter (the hips of a 1.65 m character are at 0.6 m: a counter reaches the belly) */
export const TOP = 0.9;

// ---------- marks (m) ----------
/** dish station along the back wall, left: x span, depth from the back wall */
export const DISH = { x0: -3.4, x1: -0.7, depth: 0.7, basins: [-2.55, -1.6] as number[], basin: { w: 0.62, d: 0.44, deep: 0.3 } };
/** wall shelf over the sink and the hero MICROWAVE standing on it (centre of its base) */
export const SHELF = { x0: -3.0, x1: -1.0, y: 1.42, depth: 0.44 };
export const MICRO = { at: [-2.05, SHELF.y, ROOM.back + 0.24] as [number, number, number], w: 0.54, h: 0.32, d: 0.4 };
/** prep island (steel table) in the middle */
export const PREP = { x0: -0.35, x1: 1.55, z0: -0.95, z1: -0.25 };
/** stove against the back wall, right */
export const STOVE = { x0: 1.35, x1: 2.75, depth: 0.75 };
/** swinging door in the right wall: z span, height */
export const DOOR = { z0: -1.35, z1: -0.45, h: 2.1 };
/** night window high in the back wall */
export const WINDOW = { x0: -0.45, x1: 0.95, y0: 1.95, y1: 2.65 };
/** pot rail over the island */
export const RAIL = { y: 2.25, x0: -0.15, x1: 1.35, z: -0.6 };
/** ceiling sprinklers (x, z) */
export const SPRINKLERS: [number, number][] = [[-2.4, -1.4], [-0.6, -1.4], [1.2, -1.4], [2.9, -1.4], [-1.5, 0.6], [1.6, 0.6]];

// ---------- the camera ----------
export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
const lerp3 = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as [number, number, number];
/** the set still (stop 3): an establishing view from the front right, at chest height, drifting slowly towards the dish station */
export const setCam = (F: number, view = 0): Shot => {
  const k = Math.min(1, Math.max(0, F / 299)), e = k * (1.2 - 0.2 * k);
  // view 1: the reverse corner, towards the stove and the swinging door
  if (view === 1) return { pos: lerp3([-1.35, 1.22, 1.3], [-1.15, 1.2, 1.1], e), target: lerp3([2.3, 1.08, -1.45], [2.4, 1.08, -1.5], e), fov: 84, roll: 0 };
  return { pos: lerp3([0.25, 1.22, 0.75], [0.05, 1.2, 0.55], e), target: lerp3([-1.85, 1.08, -2.05], [-1.95, 1.08, -2.1], e), fov: 84, roll: 0 };
};
