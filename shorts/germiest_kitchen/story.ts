// Germiest kitchen · THE STORY: shots, acting, props and the microwave as PURE functions of the frame (no scene, no browser).
// Every beat is a word of the voice (words.ts), so when the real voice replaces the estimate everything moves with it.
// World in metres (layout.ts); poses in D (head widths) for the characters' group: D = m / D_SCALE.
import { local, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { talk, blinkAt, ramp, mix, mix3, smooth, clamp } from "../../kit/character/motion";
import { DISHWASHER, CHEF } from "./cast";
import { stance, HAND_R } from "./acting";
import { TOP, MICRO, MICRO_PLATE, MICRO_HANDLE, MICRO_START, MICRO_KEY, D_SCALE, type Shot } from "./layout";
import { cue, S, lineWords } from "./words";

// ---------------- tools: keyed tracks (smooth between keys; two equal keys = a hold) ----------------
type Key<T> = [number, T];
const seg = <T,>(f: number, k: Key<T>[], lerp: (a: T, b: T, t: number) => T): T => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) if (f < k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], smooth((f - k[i][0]) / Math.max(1e-6, k[i + 1][0] - k[i][0])));
  return k[k.length - 1][1]; };
export const trackV = (f: number, k: Key<V3>[]) => seg(f, k, mix3);
export const trackN = (f: number, k: Key<number>[]) => seg(f, k, mix);
/** a value that switches hard on its frame (faces change in 1 f, on the word) */
export const pick = <T,>(f: number, k: Key<T>[]): T => { let v = k[0][1]; for (const [t, x] of k) if (f >= t) v = x; return v; };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const toD = (p: V3): V3 => [p[0] / D_SCALE, p[1] / D_SCALE, p[2] / D_SCALE];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

// ---------------- beats: every one is a word ----------------
export const B = {
  macro: cue("sponge") - 3, chef: cue("chef"),
  youSee: S(2), plates: cue("plates"), knives: cue("knives"), board: cue("board"),
  yet: S(3), soaks: cue("soaks"), then: cue("then cooks"), cooks: cue("cooks"), one: cue("one minute"),
  s4: S(4), beeps: cue("beeps"), cloud: cue("cloud"), rolls: cue("rolls"),
  s5: S(5), laughs: cue("laughs"), wipes: cue("wipes"), old: cue("old grey"),
  s6: S(6), snorts: cue("snorts"), s7: S(7),
};
/** the keypad taps of the 1-minute cook (row, col of the key; START last) and when each lands */
const TAP0 = B.one - 2, TAPS: { f: number; key: V3; shows: string }[] = [
  { f: TAP0, key: MICRO_KEY(0, 0), shows: "0:01" }, { f: TAP0 + 3, key: MICRO_KEY(3, 1), shows: "0:10" }, { f: TAP0 + 6, key: MICRO_KEY(3, 1), shows: "1:00" }];
const START1 = TAP0 + 10;
/** the door opens after the beep; the steam leaves the cavity a few frames later */
const OPEN1 = B.beeps + 6, STEAM1 = OPEN1 + 5;

// ---------------- marks (m) ----------------
/** the dishwasher works at basin 2 (soak) and at the right of the microwave (in front of its keypad: the door is hinged on the left) */
export const SINK_AT: [number, number] = [-1.25, -1.44], MW_AT: [number, number] = [-0.78, -1.44];
/** the chef stands BEHIND the island, facing the room across it (his grey sponge lies at its back edge) */
export const CHEF_AT: [number, number] = [1.28, -1.24];
const GREY_REST: V3 = [1.12, TOP, -0.86];
/** dirty plates on the island; the knife blade; the chicken board (for the "You see" hops) */
export const ISLAND_PLATES: V3 = [-0.15, TOP, -0.74];
const KNIFE_SPOT: V3 = [0.15, TOP + 0.004, -0.44], BOARD_SPOT: V3 = [0.37, TOP + 0.03, -0.54];
const SPONGE_H = 0.045;

// ---------------- the camera: one shot after another (hard cuts, each one already moving) ----------------
type ShotDef = { id: string; f0: number; cam: (F: number, a: number, b: number) => Shot };
const drift = (p0: V3, p1: V3, t0: V3, t1: V3, fov: number) => (F: number, a: number, b: number): Shot => {
  const u = clamp((F - a) / Math.max(1, b - a)); return { pos: mix3(p0, p1, u), target: mix3(t0, t1, u), fov, roll: 0 }; };
/** zoom hit: the camera jumps `k` of the way to its target in 3 f, on frame f */
const hit = (s: Shot, F: number, f: number, k = 0.17): Shot => ({ ...s, pos: mix3(s.pos, s.target, k * ramp(F, f, f + 3)) });

export const SHOTS: ShotDef[] = [
  { id: "hook", f0: 0, cam: drift([-1.42, 1.13, -0.9], [-1.38, 1.13, -1.0], [-0.98, 1.1, -1.76], [-0.98, 1.1, -1.76], 87.7) },
  { id: "window", f0: B.macro, cam: drift([-1.33, 1.15, -1.32], [-1.31, 1.14, -1.39], [-1.05, 0.98, -1.88], [-1.05, 0.98, -1.88], 74) },
  { id: "chefLow", f0: B.chef, cam: drift([1.5, 0.92, 0.0], [1.46, 0.92, -0.1], [1.2, 1.42, -1.24], [1.2, 1.42, -1.24], 87.7) },
  { id: "topDown", f0: B.youSee, cam: (F, a) => { const u = ramp(F, a, a + 22), d = (F - a) * 0.0006;   // the reveal pull-back on "You see", then a slow drift
      return { pos: [0.12 + d, mix(1.2, 1.58, u), -0.6], target: [0.12 + d, TOP, -0.6], fov: 84, roll: 0, up: [1, 0, 0] }; } },
  { id: "soak", f0: B.yet, cam: drift([-2.1, 1.22, -0.7], [-2.05, 1.21, -0.78], [-1.38, 0.95, -1.76], [-1.38, 0.95, -1.76], 87.7) },
  { id: "place", f0: B.then, cam: drift([-1.35, 1.08, -0.75], [-1.31, 1.08, -0.83], [-0.95, 1.02, -1.78], [-0.95, 1.02, -1.78], 87.7) },
  { id: "keys", f0: TAP0 - 3, cam: drift([-1.04, 1.13, -1.47], [-1.01, 1.12, -1.5], [-0.8, 1.1, -1.72], [-0.8, 1.1, -1.72], 74) },
  { id: "beep", f0: B.s4, cam: (F, a, b) => hit(drift([-1.6, 1.12, -0.6], [-1.55, 1.12, -0.7], [-0.9, 1.15, -1.66], [-0.9, 1.15, -1.66], 87.7)(F, a, b), F, B.beeps - 1) },
  { id: "chefWipe", f0: B.s5, cam: drift([0.95, 1.3, -0.08], [0.99, 1.29, -0.16], [1.3, 1.12, -1.15], [1.3, 1.12, -1.15], 87.7) },
  { id: "wipeMacro", f0: B.old - 6, cam: drift([1.66, 1.12, -0.58], [1.63, 1.1, -0.62], [1.25, 0.93, -0.88], [1.25, 0.93, -0.88], 74) },
  { id: "chefCU", f0: B.s6, cam: drift([1.36, 1.34, -0.36], [1.34, 1.35, -0.48], [1.28, 1.42, -1.24], [1.28, 1.42, -1.24], 74) },
];
export function shotAt(F: number) {
  let i = 0; for (let k = 0; k < SHOTS.length; k++) if (F >= SHOTS[k].f0) i = k;
  const s = SHOTS[i], end = i + 1 < SHOTS.length ? SHOTS[i + 1].f0 : B.s7;
  return { id: s.id, index: i, shot: s.cam(F, s.f0, end) };
}

// ---------------- the microwave ----------------
const ON: [number, number][] = [[16, B.youSee], [START1, B.beeps]];
const RATE = 0.075;   // turntable, rad per frame
export const plateAngle = (F: number) => ON.reduce((s, [a, b]) => s + RATE * clamp(F - a, 0, b - a), 0);
const mmss = (s: number) => { const t = Math.max(0, Math.ceil(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
export function microAt(F: number) {
  const door = trackN(F, [[0, 1], [5, 0], [B.then - 1, 0], [B.then, 1], [B.then + 7, 1], [B.then + 12, 0], [OPEN1, 0], [OPEN1 + 7, 1]]);
  const on = ON.some(([a, b]) => F >= a && F < b) ? 1 : 0;
  let display = "1:00";
  if (F >= 16 && F < B.youSee) display = mmss(60 - (F - 16) / 30);
  else if (F >= B.youSee) { display = "12:00"; for (const t of TAPS) if (F >= t.f) display = t.shows; }
  if (F >= START1) display = mmss(60 * (1 - (F - START1) / (B.beeps - START1)));
  if (F >= B.beeps) display = "0:00";
  return { door, on, display, plate: plateAngle(F) };
}
/** a point on the turntable at radius r, angle a0 (world, m) at frame F, and the plate's spin */
const onPlate = (F: number, r: number, a0: number): { p: V3; spin: number } => { const a = plateAngle(F) + a0;
  return { p: [MICRO_PLATE[0] + r * Math.sin(a), MICRO_PLATE[1], MICRO_PLATE[2] + r * Math.cos(a)], spin: a }; };
/** the door handle with the hand ball wrapped on its front (door open by k) */
const onHandle = (k: number): V3 => { const h = MICRO_HANDLE(k), a = 1.83 * k, o = 0.016 + HAND_R; return [h[0] - Math.sin(a) * o, h[1], h[2] + Math.cos(a) * o]; };
const onKey = (key: V3, hover = 0): V3 => [key[0], key[1], key[2] + HAND_R + 0.001 + hover];

// ---------------- the dishwasher ----------------
const FACE_D = DISHWASHER.face;
const D_PROUD: Face = { ...FACE_D, mouth: "smile", brows: { ang: 0.14, height: 0.04 } };
const D_FOCUS: Face = { ...FACE_D, eyes: "O", mouth: "line", brows: { ang: -0.1, height: -0.01 } };
const D_EAGER: Face = { ...FACE_D, eyes: "O", mouth: "o", brows: { ang: 0.18, height: 0.05 } };
const D_SQUINT: Face = { ...FACE_D, eyes: "line", mouth: "wavy", brows: { ang: -0.15, height: 0 } };
const D_HAPPY: Face = { ...FACE_D, eyes: "arc", mouth: "smile", brows: { ang: 0.1, height: 0.03 } };
/** the place where the sponge lands on the turntable when he puts it in: at its front edge (radius 9 cm) */
const PLACE_F = B.then + 3;
/** the sponge he holds: its bottom hangs under the hand ball */
const underHand = (h: V3, sq = 1): V3 => [h[0], h[1] - HAND_R - SPONGE_H * sq, h[2]];
const PLATE_PLACE = onPlate(PLACE_F, 0.09, -plateAngle(PLACE_F)).p;   // (angle 0 = towards the room)

export function dishwasherPose(F: number): Pose3 {
  const atSink = F >= B.yet && F < B.then, at = atSink ? SINK_AT : MW_AT, A = toD([at[0], 0, at[1]]), ad: [number, number] = [A[0], A[2]];
  const turn = atSink ? -0.6 : -0.55, hips = local([ad[0], 1.21, ad[1]], turn, 0.1, 0, 0);
  const rel = (r: V3) => local(hips, turn, ...r);
  const hip: V3 = [-0.52, 0.42, -0.02], restR: V3 = [0.5, 0.4, 0.12], chest: V3 = [0.28, 0.78, 0.36];
  let handR = rel(restR), handL = rel(hip), lean: [number, number] = [0, 0], face = D_PROUD;
  if (F < B.youSee) {   // hook: the door slams shut, START, the hand back to rest
    const kR = trackV(F, [[0, onHandle(1)], [5, onHandle(0)], [9, onHandle(0)], [13, onKey(MICRO_START, 0.02)], [15, onKey(MICRO_START)], [18, onKey(MICRO_START)], [22, onKey(MICRO_START, 0.03)]]);
    handR = mix3(toD(kR), rel(restR), ramp(F, 22, 32));
  } else if (atSink) {   // soak: down into basin 2, hold under the water, up, squeeze between both hands (the sponge goes to the right hand)
    const water: V3 = toD([-1.45, 0.77 + SPONGE_H + HAND_R, -1.86]);
    handR = trackV(F, [[B.yet, rel(chest)], [B.soaks - 8, rel(chest)], [B.soaks - 4, rel([0.3, 0.9, 0.3])], [B.soaks, water], [B.soaks + 9, water], [B.soaks + 15, rel([0.12, 0.86, 0.42])]]);
    const sq = ramp(F, B.soaks + 17, B.soaks + 21) * (1 - ramp(F, B.then - 6, B.then - 2));
    handL = trackV(F, [[B.soaks + 12, rel(hip)], [B.soaks + 17, add(rel([0.12, 0.86, 0.42]), [0, -(2 * HAND_R + SPONGE_H * (1 - 0.4 * sq)) / D_SCALE, 0])], [B.then - 4, add(rel([0.12, 0.86, 0.42]), [0, -(2 * HAND_R + SPONGE_H) / D_SCALE, 0])], [B.then, rel(hip)]]);
    lean = [mix(0, -0.06, ramp(F, B.soaks - 4, B.soaks)) * (1 - ramp(F, B.soaks + 9, B.soaks + 15)), mix(0, -0.16, ramp(F, B.soaks - 4, B.soaks)) * (1 - ramp(F, B.soaks + 9, B.soaks + 15))];
    face = pick(F, [[B.yet, D_FOCUS], [B.soaks + 17, { ...D_FOCUS, mouth: "teeth" }], [B.then - 4, D_FOCUS]]);
  } else {   // at the microwave: put the sponge on the turntable, shut the door, tap 1:00 + START, wait, open, steam
    const placed = add(PLATE_PLACE, [0, SPONGE_H + HAND_R, 0]);
    const kR = trackV(F, [[B.then, add(placed, [0.02, 0.05, 0.06])], [PLACE_F, placed], [PLACE_F + 2, placed], [PLACE_F + 5, onHandle(1)], [B.then + 7, onHandle(1)], [B.then + 12, onHandle(0)],
      ...TAPS.flatMap((t): Key<V3>[] => [[t.f - 3, onKey(t.key, 0.018)], [t.f, onKey(t.key)], [t.f + 1, onKey(t.key)]]),
      [START1 - 3, onKey(MICRO_START, 0.02)], [START1, onKey(MICRO_START)], [START1 + 2, onKey(MICRO_START)], [START1 + 6, onKey(MICRO_START, 0.04)],
      [OPEN1 - 4, onKey(MICRO_START, 0.04)], [OPEN1, onHandle(0)], [OPEN1 + 3, onHandle(0.36)], [OPEN1 + 6, onHandle(0.36)]]);   // he flings it and lets go: the door swings on to fully open
    const back = ramp(F, START1 + 6, START1 + 16) * (1 - ramp(F, OPEN1 - 8, OPEN1 - 4)), away = ramp(F, OPEN1 + 10, OPEN1 + 20);
    handR = mix3(mix3(toD(kR), rel(restR), back), rel([0.55, 0.62, 0.3]), away);   // after the door: the hand up, as if waving the steam away
    if (F < B.s4) lean = [-0.03, -0.1 * (1 - ramp(F, B.then + 12, B.then + 20))];
    face = pick(F, [[B.then, D_FOCUS], [START1 + 3, D_PROUD], [B.beeps, D_EAGER], [B.cloud, D_SQUINT], [B.rolls + 8, D_HAPPY]]);
  }
  face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(F, [60, 250, 470])) };
  return stance({ at: ad, turn, weight: -1, open: 0.05, lean, head: { turn: turn + 0.2, tilt: 0.05 }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
    elbowR: dl(turn, 1, -0.4, -0.2), elbowL: dl(turn, -1, -0.2, -0.4), face });
}

// ---------------- the chef ----------------
const FACE_C = CHEF.face;
const C_LAUGH: Face = { ...FACE_C, eyes: "arc", mouth: "laugh", brows: { ang: 0.1, height: 0.03 } };
const C_SNORT: Face = { ...FACE_C, eyes: "line", mouth: "smirk", brows: { ang: -0.2, height: 0 } };
/** wiping: the hand ball on top of the sponge, the sponge slides along the back edge of the island */
const WIPE0 = B.wipes, WIPE1 = B.s6 - 4;
const wipeX = (F: number) => GREY_REST[0] + 0.15 - 0.15 * Math.cos((2 * Math.PI * (F - WIPE0)) / 14);
const greyAt = (F: number): V3 => (F < WIPE0 ? GREY_REST : [wipeX(Math.min(F, WIPE1)), TOP, GREY_REST[2]]);
const laughBob = (F: number, a: number, b: number) => (F >= a && F < b ? [0, 1, 0.4][Math.floor((F - a) / 6) % 3] : 0);

export function chefPose(F: number): Pose3 {
  const A = toD([CHEF_AT[0], 0, CHEF_AT[1]]), ad: [number, number] = [A[0], A[2]], turn = 0.12, hips = local([ad[0], 1.21, ad[1]], turn, 0.1, 0, 0);
  const rel = (r: V3) => local(hips, turn, ...r);
  const belly: V3 = [-0.25, 0.55, 0.45], restR: V3 = [0.5, 0.42, 0.25];
  let handR = rel(restR), handL = rel(belly), face: Face = FACE_C, tilt = -0.06, dy = 0, lean: [number, number] = [0, 0];
  // hook: points at the dishwasher (anticipation, strike, hold) and laughs
  const point = toD([0.78, 1.2, -1.15]), pullR = rel([0.35, 0.3, 0.05]);
  if (F < B.s5) {
    handR = trackV(F, [[B.chef - 6, rel(restR)], [B.chef - 2, pullR], [B.chef + 2, point], [B.chef + 36, point], [B.chef + 46, rel(restR)]]);
    const bob = laughBob(F, B.chef + 4, B.chef + 40); dy = 0.03 * bob; lean = [0, -0.05 * bob];
    if (F >= B.chef + 4 && F < B.chef + 40) face = C_LAUGH;
  } else if (F < B.s6) {   // laughs, then wipes the counter with the grey sponge
    const bob = laughBob(F, B.laughs - 4, B.laughs + 14); dy = 0.03 * bob; lean = [0, -0.05 * bob];
    face = pick(F, [[B.s5, FACE_C], [B.laughs - 4, C_LAUGH], [B.laughs + 14, FACE_C]]);
    const grip = add(greyAt(F), [0, SPONGE_H + HAND_R, 0]);
    handR = F < WIPE0 ? trackV(F, [[B.wipes - 8, rel(restR)], [B.wipes, toD(grip)]]) : F < WIPE1 ? toD(grip) : mix3(toD(grip), rel(restR), ramp(F, WIPE1, WIPE1 + 8));
    handL = rel(belly);
  } else {   // "Waste of electricity," he snorts: talks, flicks the right hand out on "electricity", snorts
    const flick = ramp(F, cue("electricity") - 2, cue("electricity") + 2) * (1 - ramp(F, cue("electricity") + 16, cue("electricity") + 24));
    handR = mix3(rel(restR), rel([0.65, 0.62, 0.45]), flick);
    const s = talk(F, lineWords("Waste of electricity")); face = s.talking ? { ...FACE_C, mouth: "talk", talk: s.mouth } : FACE_C;
    const sn = ramp(F, B.snorts, B.snorts + 2) * (1 - ramp(F, B.snorts + 9, B.snorts + 15));
    if (F >= B.snorts && F < B.snorts + 12) face = C_SNORT;
    tilt = -0.06 - 0.12 * sn; dy = 0.035 * sn;
  }
  face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(F, [150, 380, 540])) };
  return stance({ at: ad, turn, weight: 1, open: 0.15, lean, bend: [0, -0.04], head: { turn: turn - 0.1, tilt, dy }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
    elbowR: dl(turn, 1, -0.3, -0.25), elbowL: dl(turn, -1, -0.3, -0.2), face });
}

// ---------------- props ----------------
export type PropState = { pos: V3; spin: number; sq: number; visible: boolean };
/** hop along an arc from a to b between frames f0 and f1 (peak h), with a squash on landing */
const hop = (F: number, f0: number, f1: number, a: V3, b: V3, h = 0.12): { p: V3; sq: number } => {
  const u = clamp((F - f0) / (f1 - f0)), p = mix3(a, b, u); p[1] += h * 4 * u * (1 - u);
  return { p, sq: F >= f1 && F < f1 + 3 ? 0.7 : 1 }; };
const PLATES_TOP: V3 = [ISLAND_PLATES[0], TOP + 0.046, ISLAND_PLATES[2]];
/** the dishwasher's yellow sponge */
export function yellowAt(F: number): PropState {
  if (F < B.youSee) { const o = onPlate(F, 0.07, 0); return { pos: o.p, spin: o.spin, sq: 1, visible: true }; }
  if (F < B.yet) {   // "You see": one sponge scrubs the plates, hops to the knife, hops onto the raw chicken board
    if (F < B.knives - 8) { const w = clamp((F - (B.plates - 12)) / 20); return { pos: add(PLATES_TOP, [0.025 * Math.sin(w * 12), 0, 0.02 * Math.cos(w * 12)]), spin: 0.3 + 0.4 * Math.sin(w * 6), sq: 1, visible: true }; }
    if (F < B.board - 8) { const h = hop(F, B.knives - 8, B.knives, add(PLATES_TOP, [0.025 * Math.sin(12), 0, 0.02 * Math.cos(12)]), KNIFE_SPOT); return { pos: h.p, spin: 0.2, sq: h.sq, visible: true }; }
    const h = hop(F, B.board - 8, B.board, KNIFE_SPOT, BOARD_SPOT, 0.16); return { pos: h.p, spin: 0.12, sq: h.sq, visible: true };
  }
  if (F < B.then) {   // in the right hand; squeezed between both hands
    const p = dishwasherPose(F), sq = 1 - 0.4 * ramp(F, B.soaks + 17, B.soaks + 21) * (1 - ramp(F, B.then - 6, B.then - 2));
    const h: V3 = [p.handR[0] * D_SCALE, p.handR[1] * D_SCALE, p.handR[2] * D_SCALE]; return { pos: underHand(h, sq), spin: p.turn, sq, visible: true };
  }
  if (F < PLACE_F) { const p = dishwasherPose(F), h: V3 = [p.handR[0] * D_SCALE, p.handR[1] * D_SCALE, p.handR[2] * D_SCALE]; return { pos: underHand(h), spin: 0, sq: 1, visible: true }; }
  const a0 = -plateAngle(PLACE_F), o = onPlate(F, 0.09, a0); return { pos: o.p, spin: o.spin, sq: 1, visible: true };
}
/** the chef's grey sponge */
export function greyState(F: number): PropState { const p = greyAt(F); return { pos: p, spin: -0.3, sq: 1, visible: true }; }
/** wet prints the yellow sponge leaves on the island (from the frame it lands) */
export const PRINTS: { at: V3; from: number; rot: number }[] = [
  { at: [KNIFE_SPOT[0] + 0.02, TOP + 0.0015, KNIFE_SPOT[2] + 0.075], from: B.knives, rot: 0.2 },
  { at: [BOARD_SPOT[0], BOARD_SPOT[1] + 0.0015, BOARD_SPOT[2]], from: B.board + 30, rot: 0.12 },
];
/** steam pouring out of the open door after the beep: age in frames (negative = none), origin and drift (m per frame) */
export const steamAt = (F: number) => ({ age: F - STEAM1, origin: [MICRO_PLATE[0], MICRO.at[1] + 0.2, MICRO.at[2] + MICRO.d / 2] as V3, dir: [0.0055, 0.0035, 0.0085] as V3 });

/** everyone in the story at frame F (pose function and style); the inspector enters in block 2 */
export const CAST_STORY = [
  { id: "dishwasher", pose: dishwasherPose, member: DISHWASHER },
  { id: "chef", pose: chefPose, member: CHEF },
];
