// Germiest kitchen · THE ACTING: each character's pose as a PURE function of the frame (no scene, no browser).
// Space: the characters' group (D, 1 D = D_SCALE m), standing on the kitchen floor (x right, y up, z towards the camera).
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { blinkAt } from "../../kit/character/motion";
import { DISHWASHER, CHEF, INSPECTOR } from "./cast";
import { m2D, D_SCALE } from "./layout";

/** radius of the hand ball in metres (DIM.hand 0.08 D × D_SCALE) */
export const HAND_R = 0.08 * D_SCALE;
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

// ---------- a resting stance: weight on one leg, the free foot on its toe (same as the kit's example) ----------
type Stance = { at: [number, number]; turn: number; weight?: 1 | -1; open?: number; lean?: [number, number]; bend?: [number, number]; head?: Pose3["head"];
  handR: V3; handL: V3; handRAt?: V3; handLAt?: V3; elbowR?: V3; elbowL?: V3; face: Face };
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local([o.at[0], 1.21, o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), heading: g + 0.55 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}

// ---------- the CAST STILL: the three of them standing in the kitchen (marks in metres) ----------
export const CAST_CAM = { pos: [0.95, 1.05, 2.35] as V3, target: [-0.9, 0.95, -1.1] as V3, fov: 84 };
const CAMXZ: [number, number] = [m2D(CAST_CAM.pos[0]), m2D(CAST_CAM.pos[2])];
export const MARKS = { dishwasher: [-1.47, 0.02] as [number, number], chef: [-0.17, 0.46] as [number, number], inspector: [0.34, -0.12] as [number, number] };
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];

export function dishwasherStill(f: number): Pose3 {
  const at = D2(MARKS.dishwasher), turn = towards(at, CAMXZ) - 0.25;
  return stance({ at, turn, weight: -1, open: 0.05, lean: [0.03, 0.02], head: { turn: turn + 0.15, tilt: 0.06 },
    handR: [0.38, 0.95, 0.4], handL: [-0.52, 0.42, 0.05], elbowR: dl(turn, 1, -0.4, -0.3), elbowL: dl(turn, -1, 0.1, -0.5),
    face: { ...DISHWASHER.face, blink: blinkAt(f, [70]) } });
}
export function chefStill(f: number): Pose3 {
  const at = D2(MARKS.chef), turn = towards(at, CAMXZ) + 0.3;
  return stance({ at, turn, weight: 1, open: 0.15, lean: [0, -0.06], bend: [0, -0.05], head: { turn: turn - 0.2, tilt: -0.08 },
    handR: [0.45, 0.62, 0.42], handL: [-0.48, 0.66, 0.4], elbowR: dl(turn, 1, -0.3, -0.2), elbowL: dl(turn, -1, -0.3, -0.2),
    face: { ...CHEF.face, blink: blinkAt(f, [40]) } });
}
export function inspectorStill(f: number): Pose3 {
  const at = D2(MARKS.inspector), turn = towards(at, CAMXZ) - 0.35;
  return stance({ at, turn, weight: 1, lean: [-0.02, 0.0], head: { turn: turn + 0.25, tilt: 0.04 },
    handR: [0.25, 0.8, 0.45], handL: [-0.5, 0.35, 0.1], elbowR: dl(turn, 1, -0.3, -0.2), elbowL: dl(turn, -1, -0.2, -0.3),
    face: { ...INSPECTOR.face, blink: blinkAt(f, [100]) } });
}

/** props held in a hand: which hand, and the object hangs so the hand ball rests on it */
export type Held = { hand: "R" | "L"; kind: "sponge" | "clipboard" };
export const CAST_STILL = [
  { id: "dishwasher", pose: dishwasherStill, member: DISHWASHER, held: { hand: "R", kind: "sponge" } as Held },
  { id: "chef", pose: chefStill, member: CHEF, held: null },
  { id: "inspector", pose: inspectorStill, member: INSPECTOR, held: { hand: "R", kind: "clipboard" } as Held },
];
