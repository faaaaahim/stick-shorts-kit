// Christmas turkey · a resting stance (weight on one leg, the free foot on its toe), as in the kit's example. Space: D.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { D_SCALE } from "./layout";

/** radius of the hand ball in metres */
export const HAND_R = DIM.hand * D_SCALE;
export const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
type Stance = { at: [number, number]; turn: number; weight?: 1 | -1; open?: number; lean?: [number, number]; bend?: [number, number]; head?: Pose3["head"]; dy?: number;
  handR: V3; handL: V3; handRAt?: V3; handLAt?: V3; elbowR?: V3; elbowL?: V3; face: Face;
  /** per-foot turn while stepping round (rad) and lift (m in D), for a turn on the spot with real steps */ feet?: { R: number; L: number; liftR?: number; liftL?: number } };
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local([o.at[0], 1.21 + (o.dy ?? 0), o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034, o.at[1]];
  const gS = o.feet ? (w > 0 ? o.feet.R : o.feet.L) : g, gF = o.feet ? (w > 0 ? o.feet.L : o.feet.R) : g, lS = o.feet ? (w > 0 ? o.feet.liftR : o.feet.liftL) ?? 0 : 0, lF = o.feet ? (w > 0 ? o.feet.liftL : o.feet.liftR) ?? 0 : 0;
  const base = (gg: number): V3 => local([o.at[0], 0.034, o.at[1]], gg, 0.1 * w, 0, 0), hc = base(g);
  const fl = (gg: number): V3 => [floor[0] + (base(gg)[0] - hc[0]) * 0, floor[1], floor[2]];
  const support = { p: add3(local(fl(gS), gS, 0.3 * w, 0, 0), [0, lS, 0]), heading: gS - 0.6 * w }, free = { p: add3(local(fl(gF), gF, -(0.36 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), [0, lF, 0]), heading: gF + 0.55 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}
