// Christmas turkey · LAYOUT: where things are and when, as plain numbers (no three.js, no browser).
// The scene and the checkers read the same numbers. Metres: x = to the right (towards the neighbour's fence), y = up from
// the snow, z = towards the camera (the back of the house is at z = HOUSE.z). Characters work in D: 1 D = D_SCALE m.

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
/** the prepared voice (61.60 s): the last word runs straight into the first (the loop) */
export const FRAMES = 1848;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
type V3 = [number, number, number];

// ---------- the yard ----------
/** snow ground extent */
export const GROUND = { x0: -16, x1: 22, z0: -22, z1: 12 };
/** the back of the house (a one-storey red house): wall along x at z, eave height, ridge height and depth, roof overhang */
export const HOUSE = { x0: -7.5, x1: 2.4, z: -4.5, eave: 2.7, ridge: 4.7, depth: 6, over: 0.45 };
/** back door (centre x), its porch steps, the porch lamp over it (the key light's visible source) */
export const DOOR = { x: -1.55, w: 0.95, h: 2.05 };
export const PORCH_LAMP: V3 = [DOOR.x + 0.75, 2.25, HOUSE.z + 0.12];
/** living-room window with the Christmas tree behind it; kitchen window */
export const WIN_TREE = { x0: -5.3, x1: -3.5, y0: 0.85, y1: 2.15 };
export const WIN_KITCHEN = { x0: 0.25, x1: 1.45, y0: 1.0, y1: 1.95 };
/** open-front shed on the right of the house: the garage FRIDGE stands in it */
export const SHED = { x0: 2.55, x1: 5.4, z0: -6.2, z1: -3.9, h: 2.45 };
/** the hero FRIDGE (centre of its base), facing +z; freezer on top */
export const FRIDGE = { at: [3.35, 0, -5.55] as V3, w: 0.78, h: 1.78, d: 0.7, freezer: 0.5 };
/** height of the glass shelf the thawing turkey sits on (local to the fridge base) */
export const FRIDGE_SHELF = 0.62;
/** the FRYER: burner stand on three legs, the steel pot on it, the propane tank beside */
export const FRYER = { at: [0.9, 0, -0.9] as V3, stand: 0.42, potR: 0.24, potH: 0.5, tank: [1.55, 0, -1.25] as V3 };
/** top rim of the pot (world) and the oil surface (world) */
export const POT_RIM: V3 = [FRYER.at[0], FRYER.stand + FRYER.potH, FRYER.at[2]];
export const OIL_Y = FRYER.stand + FRYER.potH * 0.55;
/** picnic table (the family's) and grandma's chair */
export const TABLE = { at: [-2.8, 0, -0.4] as V3, w: 1.8, d: 0.75, h: 0.74 };
/** side fence between the yards (x), and the NEIGHBOUR's snowman behind it */
export const FENCE = { x: 6.6, z0: -12, z1: 6, h: 1.25 };
export const SNOWMAN: V3 = [8.4, 0, -1.6];

// ---------- the camera ----------
export type Shot = { pos: V3; target: V3; fov: number; roll: number; up?: V3 };
const lerp3 = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as V3;
/** the set still (stop 3): view 0 = the yard from the front left towards the fryer, the house and the shed; view 1 = towards the fence and the snowman */
export const setCam = (F: number, view = 0): Shot => {
  const k = Math.min(1, Math.max(0, F / 299)), e = k * (1.2 - 0.2 * k);
  if (view === 1) return { pos: lerp3([6.95, 1.2, 1.0], [7.0, 1.19, 0.88], e), target: lerp3([8.7, 0.95, -1.9], [8.75, 0.95, -1.95], e), fov: 80, roll: 0 };
  return { pos: lerp3([-2.0, 1.2, 2.9], [-1.85, 1.19, 2.75], e), target: lerp3([1.2, 0.85, -3.6], [1.3, 0.85, -3.7], e), fov: 80, roll: 0 };
};

// ---------- the story's marks (metres, x/z on the snow) ----------
/** in front of the open fridge (both brothers use it); the brother's mark in the shed doorway; beside the fryer; the table */
export const MARK = { fridge: [3.45, -4.93] as [number, number], shedDoor: [4.35, -3.25] as [number, number], fryer: [0.48, -0.575] as [number, number],
  hero: [-1.5, 0.32] as [number, number], grandma: [-3.05, 0.36] as [number, number] };
/** the door handles of the fridge (world, m) with the door open by k (0 shut, 1 = 1.9 rad); `top` = the freezer door */
export const FRIDGE_HANDLE = (k: number, top = false): V3 => {
  const { w, h, d, freezer } = FRIDGE, yF = h - freezer, y0 = top ? yF + 0.01 : 0.08, hy = top ? yF + 0.16 : yF - 0.25, a = -1.9 * k;
  const x = w - 0.09, z = 0.1, xr = x * Math.cos(a) + z * Math.sin(a), zr = -x * Math.sin(a) + z * Math.cos(a);
  return [FRIDGE.at[0] - w / 2 + xr, FRIDGE.at[1] + hy, FRIDGE.at[2] + d / 2 - 0.04 + zr]; };
/** where a turkey rests on the glass shelf / in the freezer (world, bottom centre) */
export const SHELF_SPOT: V3 = [FRIDGE.at[0], FRIDGE_SHELF + 0.006, FRIDGE.at[2] + 0.1];
export const FREEZER_SPOT: V3 = [FRIDGE.at[0] + 0.03, FRIDGE.h - FRIDGE.freezer + 0.02, FRIDGE.at[2] + 0.15];
/** the pot's axis and its bottom inside (world) */
export const POT_AXIS: [number, number] = [FRYER.at[0], FRYER.at[2]];
export const POT_FLOOR = FRYER.stand + 0.015;
/** the turkey (bottom centre origin, drumsticks to +x) and the lifter: grip above the turkey's bottom when it hangs on the hook */
export const TURKEY = { len: 0.36, h: 0.22, w: 0.27 };
export const LIFTER_ROD = 0.25, GRIP_ABOVE = 0.49;
