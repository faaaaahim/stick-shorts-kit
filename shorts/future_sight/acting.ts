// Future sight (pirate) · ACTING TOOLS: a resting stance (weight on one leg, the free foot on its toe; feet can step round)
// and a CLIMB on the mast (hand over hand, feet pressed on the wood). Pure functions; space: D, the characters' group on the deck.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { clamp, smooth, mix } from "../../kit/character/motion";
import { D_SCALE, MAST_AT, MAST_R } from "./layout";

/** radius of the hand ball in metres */
export const HAND_R = DIM.hand * D_SCALE;
export const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Stance = { at: [number, number]; turn: number; weight?: 1 | -1; open?: number; lean?: [number, number]; bend?: [number, number]; head?: Pose3["head"]; dy?: number;
  handR: V3; handL: V3; handRAt?: V3; handLAt?: V3; elbowR?: V3; elbowL?: V3; face: Face; coat?: number;
  /** squat: knees out and forward (D) when the hips drop a lot */ squat?: number };
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local([o.at[0], 1.21 + (o.dy ?? 0), o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034, o.at[1]];
  const sq = o.squat ?? 0;
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = sq > 0
    ? { p: local(floor, g, -0.3 * w, 0, 0.05), heading: g + 0.6 * w }
    : { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), heading: g + 0.55 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.9 * w, 0, 0.45 + sq), kneeB = dl(g, -0.25 * w - sq * 0.5 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face, coat: o.coat };
}

// ---------------- the mast ----------------
/** the mast's radius (m) at height y (m) on the deck: it tapers from MAST_R at the foot to 0.62 × MAST_R at 11.5 m */
export const mastR = (y: number) => MAST_R * (1 - 0.38 * clamp(y / 11.5));
/** a point on the mast's skin (m): height y, around angle a (rad, 0 = starboard +z, π/2 = bow +x), out = extra distance from the skin */
export const onMast = (y: number, a: number, out = 0): V3 => [MAST_AT[0] + Math.sin(a) * (mastR(y) + out), y, MAST_AT[1] + Math.cos(a) * (mastR(y) + out)];
const toD = (p: V3): V3 => [p[0] / D_SCALE, p[1] / D_SCALE, p[2] / D_SCALE];

/** grips: each hand holds a fixed point on the mast while the body rises, then reaches up to the next one (a lift off the wood) */
const STRIDE = 0.3;   // m of mast per climb unit
const gripY = (prog: number, phase: number, above: number) => { const g = prog + phase, k = Math.floor(g), f = g - k, REACH = 0.72;
  const hold = (kk: number) => (kk - phase) * STRIDE + above;   // relative to where the climb started: both hands hold 0..1 STRIDE above `above`
  if (f < REACH) return { y: hold(k + 1), lift: 0 };
  const u = smooth((f - REACH) / (1 - REACH)); return { y: mix(hold(k + 1), hold(k + 2), u), lift: Math.sin(Math.PI * u) }; };

export type Climb = {
  /** where the climb started (hips height, m) and how far it has gone (climb units: 1 = STRIDE m) */ y0: number; prog: number;
  /** around the mast: angle of the climber (rad, 0 = starboard) */ a: number;
  /** which limbs climb (a hand that holds something else is given in handRAt / handLAt, D) */ handRAt?: V3; handLAt?: V3;
  lean?: number; face: Face; head?: Pose3["head"]; size?: number; width?: number;
  /** body pushed away from the mast (m), e.g. for a bow */ away?: number; hipsDy?: number; elbowR?: V3; elbowL?: V3;
};
/** a climber hugging the mast: hips at y0 + prog·STRIDE (m), facing the mast; hands and feet on the wood */
export function climb(o: Climb): Pose3 {
  const s = o.size ?? 1, yH = o.y0 + o.prog * STRIDE + (o.hipsDy ?? 0), turn = o.a + Math.PI;
  const body = mastR(yH) + (0.365 * (o.width ?? 1) * s + 0.06) * D_SCALE + 0.13 + (o.away ?? 0);
  const hips = toD([MAST_AT[0] + Math.sin(o.a) * body, yH, MAST_AT[1] + Math.cos(o.a) * body]);
  // hands: right hand on the climber's right of the mast, left on the left; the grips are 0.62 / 0.95 m above the hips (×size)
  const hand = (side: 1 | -1, phase: number) => { const g = gripY(o.prog, phase, 0.62 * s), aa = o.a - side * 0.62;   // the climber's right is the mast's −a side when facing it
    return toD(onMast(o.y0 + g.y + (o.hipsDy ?? 0), aa, HAND_R + 0.005 + 0.12 * g.lift)); };
  const foot = (side: 1 | -1, phase: number) => { const g = gripY(o.prog, phase, -0.42 * s), aa = o.a - side * 0.95, y = o.y0 + g.y + (o.hipsDy ?? 0);
    const p = onMast(y, aa, 0.06 + 0.1 * g.lift); return { p: toD(p), heading: aa + Math.PI, toe: 0.2 }; };
  const fR = foot(1, 0.25), fL = foot(-1, 0.75);
  return { hips, turn, lean: [Math.sin(turn) * (o.lean ?? 0.0), Math.cos(turn) * (o.lean ?? 0.0)], head: o.head,
    footR: fR, footL: fL, kneePoleR: dl(turn, 1, 0.2, 0.6), kneePoleL: dl(turn, -1, 0.2, 0.6),
    handR: o.handRAt ?? hand(1, 0), handL: o.handLAt ?? hand(-1, 0.5), elbowPoleR: o.elbowR ?? dl(turn, 1, -0.6, -0.2), elbowPoleL: o.elbowL ?? dl(turn, -1, -0.6, -0.2), face: o.face };
}
/** a character built with style.size = k is scaled by k about (hips x, lowest foot, hips z): give world targets, get the pose to build */
const unsc = (p: V3, c: V3, k: number): V3 => [c[0] + (p[0] - c[0]) / k, c[1] + (p[1] - c[1]) / k, c[2] + (p[2] - c[2]) / k];
export const pivotOf = (p: Pose3): V3 => [p.hips[0], Math.min(p.footR.p[1], p.footL.p[1]) - 0.07, p.hips[2]];
export function sized(p: Pose3, k: number, all = true): Pose3 {
  if (k === 1) return p; const c = pivotOf(p), u = (q: V3) => unsc(q, c, k);
  if (!all) return { ...p, handR: u(p.handR), handL: u(p.handL) };
  return { ...p, hips: u(p.hips), footR: { ...p.footR, p: u(p.footR.p) }, footL: { ...p.footL, p: u(p.footL.p) }, handR: u(p.handR), handL: u(p.handL) }; }
export { toD, add3 };
