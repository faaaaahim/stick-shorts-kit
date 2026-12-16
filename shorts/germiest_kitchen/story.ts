// Germiest kitchen · THE STORY: shots, acting, props and the microwave as PURE functions of the frame (no scene, no browser).
// Every beat is a word of the voice (words.ts), so when the real voice replaces the estimate everything moves with it.
// World in metres (layout.ts); poses in D (head widths) for the characters' group: D = m / D_SCALE.
import { local, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { talk, blinkAt, ramp, mix, mix3, smooth, clamp, stepWalk, type StepPlan } from "../../kit/character/motion";
import { DISHWASHER, CHEF, INSPECTOR } from "./cast";
import { stance, HAND_R } from "./acting";
import { TOP, MICRO, MICRO_PLATE, MICRO_HANDLE, MICRO_START, MICRO_KEY, D_SCALE, FRAMES, SPRINKLERS, ROOM, DISH, type Shot } from "./layout";
import { cue, S, lineWords } from "./words";
import { CITY_SHOTS } from "./city";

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
  door: cue("door"), inspector: cue("health inspector"), walks: cue("walks"),
  s8: S(8), sniffs: cue("sniffs"), eyebrows: cue("eyebrows"),
  s9: S(9), panics: cue("panics"), grabs: cue("grabs"), bone: cue("bone-dry"), throws: cue("throws"),
  s10: S(10), punches: cue("punches"), ten: cue("ten minutes"), smiles: cue("smiles"),
  s11: S(11), nothing: cue("nothing"), spins: cue("spins"),
  s12: S(12), mw12: cue("microwave", 3), s13: S(13),
};
/** the keypad taps of the 1-minute cook (row, col of the key; START last) and when each lands */
const TAP0 = B.one - 2, TAPS: { f: number; key: V3; shows: string }[] = [
  { f: TAP0, key: MICRO_KEY(0, 0), shows: "0:01" }, { f: TAP0 + 3, key: MICRO_KEY(3, 1), shows: "0:10" }, { f: TAP0 + 6, key: MICRO_KEY(3, 1), shows: "1:00" }];
const START1 = TAP0 + 10;
/** the door opens after the beep; the steam leaves the cavity a few frames later */
const OPEN1 = B.beeps + 6, STEAM1 = OPEN1 + 5;
/** the chef's 10-minute cook: taps 1-0-0-0 (the last one on "ten"), START; the fire (block 4) ends it */
const TAPS2: { f: number; key: V3; shows: string }[] = [
  { f: B.ten - 11, key: MICRO_KEY(0, 0), shows: "0:01" }, { f: B.ten - 8, key: MICRO_KEY(3, 1), shows: "0:10" }, { f: B.ten - 5, key: MICRO_KEY(3, 1), shows: "1:00" }, { f: B.ten - 2, key: MICRO_KEY(3, 1), shows: "10:00" }];
const START2 = B.ten + 4, FIRE = cue("burst");   // the cook runs on through the fire until the sprinklers cut the power
/** the grey sponge's flight from the chef's hand into the open microwave */
const LAND = B.throws + 18;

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
  // ---- block 2 ----
  { id: "door", f0: B.s7, cam: (F, a, b) => {   // on the chef, a whip pan to the swinging door on "door", then it follows the inspector in
      const u = clamp((F - a) / (b - a)), w = ramp(F, B.door - 4, B.door + 4), ix = Math.min(3.55, inspectorPose(F).hips[0] * D_SCALE + 0.15);
      return { pos: mix3([0.55, 1.18, 0.55], [1.2, 1.18, 0.3], u), target: mix3([1.25, 1.3, -1.2], [ix, 1.22, -0.88], w), fov: 87.7, roll: 0 }; } },
  { id: "sniff", f0: B.s8, cam: drift([2.5, 1.22, 0.7], [2.42, 1.22, 0.6], [1.36, 1.2, -0.95], [1.36, 1.2, -0.95], 87.7) },
  { id: "brows", f0: B.eyebrows - 3, cam: drift([2.02, 1.44, 0.12], [1.99, 1.44, 0.03], [1.76, 1.5, -0.62], [1.76, 1.5, -0.62], 74) },
  { id: "panic", f0: B.s9, cam: drift([2.3, 1.02, 0.75], [2.22, 1.02, 0.65], [1.36, 1.3, -1.0], [1.36, 1.3, -1.0], 87.7) },
  { id: "throw", f0: B.throws - 5, cam: (F) => {   // follow the object: the camera rides beside the flying sponge, then settles on the microwave
      const p = greyState(F).pos, c: V3 = add(p, [0.28, 0.2, 1.3]), k = ramp(F, LAND - 6, LAND + 6);
      return { pos: mix3(c, [-0.82, 1.15, -0.55], k), target: mix3(p, [-1.0, 1.02, -1.85], k), fov: 87.7, roll: 0 }; } },
  { id: "keys2", f0: B.s10, cam: drift([-1.12, 1.15, -1.4], [-1.09, 1.14, -1.44], [-0.8, 1.1, -1.72], [-0.8, 1.1, -1.72], 74) },
  { id: "three", f0: B.smiles - 4, cam: drift([-0.48, 1.18, 0.45], [-0.5, 1.17, 0.33], [-0.78, 1.12, -1.4], [-0.78, 1.12, -1.4], 87.7) },
  { id: "wait", f0: B.s11, cam: drift([-0.5, 1.17, 0.33], [-0.52, 1.16, 0.22], [-0.78, 1.12, -1.4], [-0.78, 1.12, -1.4], 87.7) },
  { id: "inside", f0: B.nothing - 2, cam: (F, a, b) => { const u = ramp(F, a + 20, b);   // a 20 f still hold (nothing happens), then a slow drift
      return { pos: mix3([-1.16, 1.09, -2.06], [-1.12, 1.08, -2.02], u), target: [-0.9, 0.9, -0.6], fov: 87.7, roll: 0 }; } },
  { id: "why", f0: B.s12, cam: drift([-1.36, 1.38, -0.6], [-1.38, 1.38, -0.7], [-1.5, 1.42, -1.3], [-1.5, 1.42, -1.3], 74) },
];
// ---- block 3 (sentences 13-16): PLACE E, the sponge city (city.ts) ----
SHOTS.push(...CITY_SHOTS);

export function shotAt(F: number) {
  let i = 0; for (let k = 0; k < SHOTS.length; k++) if (F >= SHOTS[k].f0) i = k;
  const s = SHOTS[i], end = i + 1 < SHOTS.length ? SHOTS[i + 1].f0 : FRAMES;
  return { id: s.id, index: i, shot: s.cam(F, s.f0, end) };
}

// ---------------- the microwave ----------------
const ON: [number, number][] = [[16, B.youSee], [START1, B.beeps], [START2, FIRE]];
const RATE = 0.075;   // turntable, rad per frame
export const plateAngle = (F: number) => ON.reduce((s, [a, b]) => s + RATE * clamp(F - a, 0, b - a), 0);
const mmss = (s: number) => { const t = Math.max(0, Math.ceil(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
export function microAt(F: number) {
  if (F >= B4.s20) return microAt(0);   // the loop: the kitchen as it is at f0
  const door = trackN(F, [[0, 1], [5, 0], [B.then - 1, 0], [B.then, 1], [B.then + 7, 1], [B.then + 12, 0], [OPEN1, 0], [OPEN1 + 7, 1], [B.s10 - 1, 1], [B.s10, 0.6], [B.s10 + 5, 0]]);
  const on = ON.some(([a, b]) => F >= a && F < b) ? 1 : 0;
  let display = "1:00";
  if (F >= 16 && F < B.youSee) display = mmss(60 - (F - 16) / 30);
  else if (F >= B.youSee) { display = "12:00"; for (const t of TAPS) if (F >= t.f) display = t.shows; }
  if (F >= START1) display = mmss(60 * (1 - (F - START1) / (B.beeps - START1)));
  if (F >= B.beeps) display = "0:00";
  for (const t of TAPS2) if (F >= t.f) display = t.shows;
  if (F >= START2) display = mmss(600 - (F - START2) / 30);
  return { door, on, display, plate: plateAngle(F) };
}
/** a point on the turntable at radius r, angle a0 (world, m) at frame F, and the plate's spin */
const onPlate = (F: number, r: number, a0: number): { p: V3; spin: number } => { const a = plateAngle(F) + a0;
  return { p: [MICRO_PLATE[0] + r * Math.sin(a), MICRO_PLATE[1], MICRO_PLATE[2] + r * Math.cos(a)], spin: a }; };
/** the door handle with the hand ball wrapped on its front (door open by k) */
/** the hand on the door: on the handle's front while the door is nearly shut; as it opens the hand wraps round the door's free edge,
 *  so with the door wide open (turned away from whoever stands at the keypad) it holds the door from behind, within reach */
const onHandle = (k: number): V3 => { const h = MICRO_HANDLE(k), a = 1.83 * k, th = Math.PI * smooth(clamp((k - 0.3) / 0.5)), R = 0.018 + HAND_R + 0.006 * (th / Math.PI);
  const dx = R * Math.sin(th), dz = R * Math.cos(th); return [h[0] + dx * Math.cos(a) - dz * Math.sin(a), h[1], h[2] + dx * Math.sin(a) + dz * Math.cos(a)]; };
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
  if (F >= B.s7) return dishwasher2(F);
  const atSink = F >= B.yet && F < B.then, at = atSink ? SINK_AT : MW_AT, A = toD([at[0], 0, at[1]]), ad: [number, number] = [A[0], A[2]];
  const turn = atSink ? -0.6 : -0.55, hips = local([ad[0], 1.21, ad[1]], turn, 0.1, 0, 0);
  const rel = (r: V3) => local(hips, turn, ...r);
  const hip: V3 = [-0.52, 0.42, -0.02], restR: V3 = [0.5, 0.4, 0.12], chest: V3 = [0.28, 0.78, 0.36];
  let handR = rel(restR), handL = rel(hip), lean: [number, number] = [0, 0], face = D_PROUD;
  if (F < B.youSee) {   // hook: the door slams shut, START, the hand back to rest
    const kR = F <= 5 ? onHandle(microAt(F).door) : trackV(F, [[5, onHandle(0)], [9, onHandle(0)], [13, onKey(MICRO_START, 0.02)], [15, onKey(MICRO_START)], [18, onKey(MICRO_START)], [22, onKey(MICRO_START, 0.03)]]);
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
    const kR = trackV(F, [[B.then, add(placed, [0.02, 0.05, 0.06])], [PLACE_F, placed], [PLACE_F + 2, placed], [B.then + 7, onHandle(1)], [B.then + 12, onHandle(0)],
      ...TAPS.flatMap((t): Key<V3>[] => [[t.f - 3, onKey(t.key, 0.018)], [t.f, onKey(t.key)], [t.f + 1, onKey(t.key)]]),
      [START1 - 3, onKey(MICRO_START, 0.02)], [START1, onKey(MICRO_START)], [START1 + 2, onKey(MICRO_START)], [START1 + 6, onKey(MICRO_START, 0.04)],
      [OPEN1 - 4, onKey(MICRO_START, 0.04)], [OPEN1, onHandle(0)], [OPEN1 + 3, onHandle(0.36)], [OPEN1 + 6, onHandle(0.36)]]);   // he flings it and lets go: the door swings on to fully open
    const back = ramp(F, START1 + 6, START1 + 16) * (1 - ramp(F, OPEN1 - 8, OPEN1 - 4)), away = ramp(F, OPEN1 + 10, OPEN1 + 20);
    const ride = (F >= B.then + 7 && F <= B.then + 12) || (F >= OPEN1 && F <= OPEN1 + 3);   // the hand rides the handle on its arc
    const kR2 = ride ? onHandle(microAt(F).door) : kR;
    handR = mix3(mix3(toD(kR2), rel(restR), back), rel([0.55, 0.62, 0.3]), away);   // after the door: the hand up, as if waving the steam away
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
const WIPE_T = (WIPE1 - WIPE0) / 4.5;   // 4½ strokes: the sponge ends at the right end (x 1.42), where the inspector picks it up
const wipeX = (F: number) => GREY_REST[0] + 0.15 - 0.15 * Math.cos((2 * Math.PI * (F - WIPE0)) / WIPE_T);
const greyAt = (F: number): V3 => (F < WIPE0 ? GREY_REST : [wipeX(Math.min(F, WIPE1)), TOP, GREY_REST[2]]);
const GREY_END: V3 = [GREY_REST[0] + 0.3, TOP, GREY_REST[2]];
const laughBob = (F: number, a: number, b: number) => (F >= a && F < b ? [0, 1, 0.4][Math.floor((F - a) / 6) % 3] : 0);

export function chefPose(F: number): Pose3 {
  if (F >= B.s7) return chef2(F);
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


// ================= BLOCK 2 (sentences 7-12): the inspector, the sniff, the throw, ten minutes, nothing happens, "why?" =================
/** marks (m): the inspector stands in the dining-room doorway, walks in, stops at the island's right end; later (S10+) she has moved
 *  behind the island's left end to watch the microwave. The chef cooks at the microwave; the dishwasher steps aside. */
export const INSP_DOOR: [number, number] = [3.85, -0.9], INSP_AT: [number, number] = [1.8, -0.62], INSP2: [number, number] = [-0.1, -1.25];
export const DW2: [number, number] = [-1.5, -1.3], CHEF2: [number, number] = [-0.7, -1.42];
const ad = (m: [number, number]): [number, number] => [m[0] / D_SCALE, m[1] / D_SCALE];
const WALK: StepPlan = { f0: B.walks - 4, origin: ad(INSP_DOOR), heading: -Math.PI / 2, L: 0.8, width: 0.17, steps: 4, height: 1.21, drop: 0.1 };
/** the swinging door: shut, pushed open on "door", held while she stands in it, then it swings back and forth behind her */
const SWING_BACK = B.walks + 34;
export const swingAt = (F: number) => F < SWING_BACK ? 1.45 * ramp(F, B.door - 2, B.door + 6) : 1.45 * Math.cos(0.3 * (F - SWING_BACK)) * Math.exp(-(F - SWING_BACK) / 22);
/** the eyebrow gag: the brows climb off her face (3D brows rise over her head, D) and come back */
export const browFly = (F: number): number | null => { const a = B.eyebrows + 2; if (F < a || F >= a + 26) return null;
  return 0.95 * ramp(F, a, a + 10) * (1 - ramp(F, a + 18, a + 26)); };

const IF = INSPECTOR.face;
const I_STERN: Face = { ...IF, brows: { ang: -0.2, height: 0 } };
const I_DISGUST: Face = { ...IF, eyes: "line", mouth: "wavy", brows: { ang: -0.25, height: -0.02 } };
const I_SHOCK: Face = { ...IF, eyes: "ring", mouth: "o", brows: { ang: 0.2, height: 0.08 } };
const I_BORED: Face = { ...IF, eyes: "moon", lid: 0.55, mouth: "line", brows: { ang: -0.05, height: -0.02 } };
export function inspectorPose(F: number): Pose3 {
  if (F >= B4.s17) return inspector4(F);
  let face = I_STERN;
  if (F < B.s8) {   // the doorway, then the walk in (the clipboard in her left hand)
    const w = stepWalk(WALK, F), turn = -1.2, sw = 0.25 * w.forwardR;
    face = { ...I_STERN, blink: blinkAt(F, [650]) };
    return { hips: w.hips, turn, footR: w.footR, footL: w.footL, lean: [0, 0], head: { turn: turn + 0.4, tilt: 0 },
      handL: local(w.hips, turn, -0.3, 0.78, 0.42), handR: local(w.hips, turn, 0.5, 0.32, 0.12 - sw),
      elbowPoleR: dl(turn, 1, -0.3, -0.4), elbowPoleL: dl(turn, -1, -0.3, -0.2), kneePoleR: dl(turn, 0.2, 0, 1), kneePoleL: dl(turn, -0.2, 0, 1), face };
  }
  if (F < B.s10) {   // at the island's end: picks up the chef's sponge, sniffs it, the brows fly; she holds it out; the chef snatches it
    const at = ad(INSP_AT), turn = -0.2, hips = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
    const grip = toD(add(GREY_END, [0, SPONGE_H + HAND_R, 0])), nose = rel([0.12, 1.62, 0.62]), out = toD([1.5, 1.27, -0.86]);
    const handR = trackV(F, [[B.s8, rel([0.5, 0.4, 0.12])], [B.sniffs - 6, rel([0.5, 0.4, 0.12])], [B.sniffs - 2, grip], [B.sniffs, grip], [B.sniffs + 6, nose], [B.eyebrows + 28, nose],
      [B.eyebrows + 36, out], [B.grabs, out], [B.grabs + 4, rel([0.42, 1.65, 0.35])], [B.grabs + 16, rel([0.42, 1.65, 0.35])], [B.grabs + 26, rel([0.5, 0.4, 0.12])]]);
    face = pick(F, [[B.s8, I_STERN], [B.sniffs + 6, I_DISGUST], [B.eyebrows, I_SHOCK], [B.eyebrows + 28, I_DISGUST], [B.grabs, I_SHOCK], [B.grabs + 14, I_STERN]]);
    const fly = browFly(F); if (fly !== null && fly > 0.04) face = { ...face, brows: null };
    const sniff = F >= B.sniffs + 6 && F < B.eyebrows ? Math.max(0, Math.sin((F - B.sniffs) * 0.9)) : 0;
    return stance({ at, turn, weight: 1, open: 0.08, lean: [-0.04 * sniff, 0], head: { turn: turn - 0.15, tilt: -0.08 * sniff, dy: 0.02 * sniff }, handR: [0, 0, 0], handL: [0, 0, 0],
      handRAt: handR, handLAt: rel([-0.3, 0.78, 0.42]), elbowR: dl(turn, 1, -0.3, -0.3), elbowL: dl(turn, -1, -0.2, -0.3), face: { ...face, blink: Math.max(face.blink ?? 0, blinkAt(F, [790])) } });
  }
  // S10+: behind the island's left end, she writes on her clipboard while he smiles; then taps her pen, bored
  const at = ad(INSP2), turn = -0.3, hips = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
  const board = rel([-0.2, 0.8, 0.45]), write = F >= B.smiles - 2 && F < B.s11 ? 1 : 0, tap = F >= B.s11 ? Math.max(0, Math.sin((F - B.s11) * 0.8)) : 0;
  const pen = add(board, local([0, 0, 0], turn, -0.2 + 0.06 * Math.sin(F * 0.7) * write, -0.32 + 0.04 * Math.sin(F * 1.9) * write + 0.03 * tap, 0.06));
  face = pick(F, [[B.s10, I_STERN], [B.s11, I_BORED]]);
  return stance({ at, turn, weight: -1, open: 0.05, head: { turn: turn + 0.1, tilt: 0.04 }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: pen, handLAt: board,
    elbowR: dl(turn, 1, -0.4, -0.2), elbowL: dl(turn, -1, -0.3, -0.2), face: { ...face, blink: Math.max(face.blink ?? 0, blinkAt(F, [960, 1040])) } });
}
/** what she holds: the clipboard in the left hand always; the pen in the right from S10 */
export const inspectorHeld = (F: number) => ({ clipboard: true, pen: F >= B.s10 });

const D_SURPRISE: Face = { ...FACE_D, eyes: "O", mouth: "o", brows: { ang: 0.15, height: 0.05 } };
const D_WATCH: Face = { ...FACE_D, eyes: "O", mouth: "line", brows: { ang: 0.05, height: 0.02 } };
const D_SMIRK: Face = { ...FACE_D, mouth: "smirk", brows: { ang: 0.1, height: 0.03 } };
const D_NO: Face = { ...FACE_D, eyes: "ring", mouth: "o", brows: { ang: 0.25, height: 0.07 } };
const D_WORRY: Face = { ...FACE_D, eyes: "O", mouth: "wavy", brows: { ang: 0.22, height: 0.04 } };
const D_PUZZLED: Face = { ...FACE_D, eyes: "moon", lid: 0.35, mouth: "wavy", brows: { ang: -0.18, height: 0.02 } };
const D_EXPLAIN: Face = { ...FACE_D, eyes: "O", mouth: "smile", brows: { ang: 0.16, height: 0.05 } };
function dishwasher2(F: number): Pose3 {
  if (F >= B4.s17) return dishwasher4(F);
  if (F < B.s10) {   // at the microwave: watches the door, the sniff, the panic; reaches out "no!" when the chef throws his dry sponge
    const at = ad(MW_AT), turn = -0.55, hips = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
    const no = ramp(F, B.throws + 2, B.throws + 7);
    const face = pick(F, [[B.s7, D_HAPPY], [B.inspector, D_SURPRISE], [B.s8, D_WATCH], [B.eyebrows, D_SMIRK], [B.panics, D_WATCH], [B.throws + 2, D_NO]]);
    return stance({ at, turn, weight: -1, open: 0.05, lean: [0.06 * no, 0], head: { turn: turn + 0.5, tilt: 0.05 }, handR: [0, 0, 0], handL: [0, 0, 0],
      handRAt: mix3(rel([0.5, 0.4, 0.12]), rel([0.4, 1.0, 0.55]), no), handLAt: mix3(rel([-0.52, 0.42, -0.02]), rel([-0.45, 1.1, 0.5]), no),
      elbowR: dl(turn, 1, -0.4, -0.2), elbowL: dl(turn, -1, -0.2, -0.4), face: { ...face, blink: Math.max(face.blink ?? 0, blinkAt(F, [700])) } });
  }
  // S10+: stepped aside to the sink, hands clasped, worried; on "why" he turns to us and explains, a finger up
  const at = ad(DW2), turn = 0.1, hips = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
  const up = ramp(F, B.mw12 - 4, B.mw12);
  const face = pick(F, [[B.s10, D_WORRY], [B.s12, D_PUZZLED], [B.mw12, D_EXPLAIN]]);
  return stance({ at, turn, weight: 1, open: 0.05, head: { turn: turn, tilt: 0.06 * up }, handR: [0, 0, 0], handL: [0, 0, 0],
    handRAt: mix3(rel([0.08, 0.72, 0.44]), rel([0.45, 1.52, 0.35]), up), handLAt: rel([-0.1, 0.72, 0.44]),
    elbowR: dl(turn, 1, -0.4, -0.2), elbowL: dl(turn, -1, -0.4, -0.2), face: { ...face, blink: Math.max(face.blink ?? 0, blinkAt(F, [1000])) } });
}

const C_NERV: Face = { ...FACE_C, eyes: "O", mouth: "line", brows: { ang: 0.15, height: 0.03 } };
const C_PANIC: Face = { ...FACE_C, eyes: "ring", mouth: "o", brows: { ang: 0.28, height: 0.07 } };
const C_FAKE: Face = { ...FACE_C, eyes: "arc", mouth: "teeth", brows: { ang: 0.12, height: 0.03 } };
const C_WHISTLE: Face = { ...FACE_C, eyes: "moon", lid: 0.5, mouth: "o", mouthScale: 0.55, brows: { ang: 0.05, height: 0.02 } };
function chef2(F: number): Pose3 {
  if (F >= B4.s17) return chef4(F);
  if (F < B.s10) {   // behind the island: nervous at the inspector; panics, snatches the sponge from her hand (left), winds up and throws it
    const at = ad(CHEF_AT), turn = 0.12, hips = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
    const herHand = inspectorPose(B.grabs).handR;   // where she holds the sponge out
    const handL = trackV(F, [[B.s7, rel([-0.25, 0.55, 0.45])], [B.panics - 2, rel([-0.25, 0.55, 0.45])], [B.panics + 3, rel([-0.55, 1.45, 0.35])], [B.grabs - 6, rel([-0.55, 1.45, 0.35])],
      [B.grabs, herHand], [B.bone + 8, add(herHand, [-0.1, 0.1, -0.1])], [B.throws - 4, rel([-0.25, 1.72, -0.3])], [B.throws, rel([0.45, 1.4, 0.65])], [B.throws + 12, rel([-0.25, 0.55, 0.45])]]);
    const handR = trackV(F, [[B.panics - 2, rel([0.5, 0.42, 0.25])], [B.panics + 3, rel([0.55, 1.45, 0.35])], [B.grabs, rel([0.55, 1.45, 0.35])], [B.grabs + 6, rel([0.5, 0.42, 0.25])]]);
    const face = pick(F, [[B.s7, FACE_C], [B.inspector + 4, C_NERV], [B.panics, C_PANIC], [B.throws + 10, C_NERV]]);
    return stance({ at, turn, weight: 1, open: 0.15, bend: [0, -0.04], head: { turn: turn + 0.35, tilt: -0.04 }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
      elbowR: dl(turn, 1, -0.3, -0.25), elbowL: dl(turn, -1, -0.3, -0.2), face: { ...face, blink: Math.max(face.blink ?? 0, blinkAt(F, [690, 770])) } });
  }
  // S10+: at the microwave: shuts the door, punches in 10:00 + START, a fake smile at the inspector; then whistles, hands behind his back
  const at = ad(CHEF2), turn = -0.5, hips = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
  const kR = trackV(F, [[B.s10, onHandle(0.6)], [B.s10 + 5, onHandle(0)], ...TAPS2.flatMap((t): Key<V3>[] => [[t.f - 2, onKey(t.key, 0.018)], [t.f, onKey(t.key)], [t.f + 1, onKey(t.key)]]),
    [START2 - 3, onKey(MICRO_START, 0.02)], [START2, onKey(MICRO_START)], [START2 + 2, onKey(MICRO_START)], [START2 + 6, onKey(MICRO_START, 0.04)]]);
  const back = ramp(F, START2 + 6, START2 + 16), behind = ramp(F, B.s11 - 6, B.s11 + 4);
  const kR2 = F <= B.s10 + 5 ? onHandle(microAt(F).door) : kR;   // the hand rides the handle while the door closes
  const handR = mix3(mix3(toD(kR2), rel([0.5, 0.42, 0.25]), back), rel([0.3, 0.35, -0.48]), behind), handL = mix3(rel([-0.25, 0.55, 0.45]), rel([-0.3, 0.35, -0.48]), behind);
  const face = pick(F, [[B.s10, C_NERV], [B.smiles, C_FAKE], [B.s11, C_WHISTLE]]);
  return stance({ at, turn, weight: 1, open: 0.15, bend: [0, -0.04], head: { turn: turn + 0.6 * ramp(F, B.smiles - 2, B.smiles + 4), tilt: B.s11 <= F ? 0.08 : -0.04 }, handR: [0, 0, 0], handL: [0, 0, 0],
    handRAt: handR, handLAt: handL, elbowR: dl(turn, 1, -0.3, -0.25), elbowL: dl(turn, -1, -0.3, -0.2), face: { ...face, blink: Math.max(face.blink ?? 0, blinkAt(F, [1030])) } });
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
  if (F >= B4.s20) return yellowLoop(F);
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
  if (F >= B.s5) return { pos: [-1.6, TOP, -1.765], spin: 0.3, sq: 1, visible: true };   // he took it out while the chef laughed (off screen)
  const a0 = -plateAngle(PLACE_F), o = onPlate(F, 0.09, a0); return { pos: o.p, spin: o.spin, sq: 1, visible: true };
}
/** the chef's grey sponge */
export function greyState(F: number): PropState {
  if (F >= B4.s20) return greyState(0);
  const m = (v: V3): V3 => [v[0] * D_SCALE, v[1] * D_SCALE, v[2] * D_SCALE];
  if (F < B.sniffs - 2) return { pos: greyAt(F), spin: -0.3, sq: 1, visible: true };
  if (F < B.grabs) return { pos: underHand(m(inspectorPose(F).handR)), spin: -0.3, sq: 1, visible: true };   // she picks it up and sniffs it
  if (F < B.throws) return { pos: underHand(m(chefPose(F).handL)), spin: -0.3, sq: 1, visible: true };       // the chef snatches it
  if (F < LAND) { const a = underHand(m(chefPose(B.throws).handL)), b: V3 = onPlate(LAND, 0.09, -plateAngle(LAND)).p, u = (F - B.throws) / (LAND - B.throws), p = mix3(a, b, u);
    p[1] += 0.55 * 4 * u * (1 - u); return { pos: p, spin: -0.3 + 2 * Math.PI * u, sq: 1, visible: true }; }                 // the throw: an arc into the open microwave, spinning
  const o = onPlate(F, 0.09, -plateAngle(LAND)); return { pos: o.p, spin: o.spin - 0.3, sq: F >= LAND && F < LAND + 3 ? 0.75 : 1, visible: true };
}
/** wet prints the yellow sponge leaves on the island (from the frame it lands) */
export const PRINTS: { at: V3; from: number; rot: number }[] = [
  { at: [KNIFE_SPOT[0] + 0.02, TOP + 0.0015, KNIFE_SPOT[2] + 0.075], from: B.knives, rot: 0.2 },
  { at: [BOARD_SPOT[0], BOARD_SPOT[1] + 0.0015, BOARD_SPOT[2]], from: B.board + 30, rot: 0.12 },
];
/** steam pouring out of the open door after the beep: age in frames (negative = none), origin and drift (m per frame) */
export const steamAt = (F: number) => ({ age: F - STEAM1, origin: [MICRO_PLATE[0], MICRO.at[1] + 0.2, MICRO.at[2] + MICRO.d / 2] as V3, dir: [0.0055, 0.0035, 0.0085] as V3 });

/** everyone in the story at frame F (pose function and style); the inspector enters in block 2 */
export const CAST_STORY = [
  { id: "dishwasher", pose: dishwasherPose, member: DISHWASHER, on: (F: number) => true },
  { id: "chef", pose: chefPose, member: CHEF, on: (F: number) => true, toqueAt: (F: number) => toqueSag(F) },
  { id: "inspector", pose: inspectorPose, member: INSPECTOR, on: (F: number) => F >= B.door - 2 && F < B4.s20, styleAt: (F: number) => (soakAt(F) > 0.5 ? INSPECTOR_WET : INSPECTOR.style) },   // before that she is behind the shut door
];

// ================= BLOCK 4 (sentences 17-20): fire, sprinklers, FINED, the Kitchenova towel and the loop =================
export const B4 = {
  s17: S(17), smokes: cue("smokes"), glows: cue("glows"), bursts: cue("bursts"), flames: cue("flames"),
  s18: S(18), sprinklers: cue("sprinklers"), burst: cue("burst"), soaked: cue("soaked"), bone: cue("bone"),
  s19: S(19), writes: cue("writes"), word: cue("word"), fined: cue("fined"), s20: S(20), towel: cue("towel"), END: FRAMES,
};
/** the fire in the microwave: smoke from "smokes", the grey sponge glows on "glows", flames on "flames"; the sprinklers put it out */
export const fireAt = (F: number) => {
  const out = 1 - ramp(F, B4.burst + 4, B4.burst + 22), live = F < B4.s20 ? 1 : 0;
  return { smokeAge: F < B4.s20 ? F - (B4.smokes - 5) : -1, glow: ramp(F, B4.glows - 1, B4.glows + 3) * out * live, flame: ramp(F, B4.flames - 2, B4.flames + 1) * out * live,
    origin: [MICRO.at[0] - 0.05, TOP + MICRO.h + 0.01, MICRO.at[2] + MICRO.d / 2 - 0.04] as V3 };
};
/** the sprinklers: water from "burst" until the towel shot (pure function: each drop falls on its own clock) */
export const rainAt = (F: number) => (F >= B4.burst - 1 && F < B4.s20 ? Math.min(1, (F - B4.burst + 1) / 4) : 0);
export const RAIN_FROM = B4.burst - 1;
/** the inspector is soaked: her hair goes flat and wet on "soaked"; the chef's toque sags on "bone" */
export const soakAt = (F: number) => ramp(F, B4.soaked, B4.soaked + 2);
export const toqueSag = (F: number) => (F >= B4.s20 ? 0 : ramp(F, B4.bone - 1, B4.bone + 5));
export const INSPECTOR_WET = { ...INSPECTOR.style, hair: { color: "#1a1220", theta: 1.38, vol: 0, fall: { phi: 0.05, width: 1.9, length: 0.68 } },
  ponytail: { ...INSPECTOR.style.ponytail!, length: 0.8, az: Math.PI - 0.2 } };
/** FINED on her form: how many letters are written (the pen writes them between "writes" and "word") */
export const finedLetters = (F: number) => (F < B4.writes ? 0 : Math.min(5, 1 + Math.floor((5 * (F - B4.writes)) / Math.max(1, B4.word + 6 - B4.writes))));

/** marks for block 4 (m): the chef backs away from the microwave (and stops blocking it) */
const CHEF4: [number, number] = [-0.72, -0.85];
const C_SAD: Face = { ...FACE_C, eyes: "line", mouth: "wavy", brows: { ang: 0.3, height: 0.02 } };
const I_WET: Face = { ...IF, eyes: "line", mouth: "wavy", brows: { ang: -0.28, height: -0.03 } };
const I_ANGRY: Face = { ...IF, eyes: "line", mouth: "line", brows: { ang: -0.32, height: -0.03 } };
function chef4(F: number): Pose3 {
  if (F >= B4.s20) return chefPose(0);
  const at = ad(CHEF4), turn = 0.15, hips = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
  const cheeks = ramp(F, B4.glows - 3, B4.glows), up = ramp(F, B4.flames - 3, B4.flames + 1) * (1 - ramp(F, B4.burst + 2, B4.burst + 10)), droop = ramp(F, B4.soaked - 4, B4.soaked + 4);
  const rest = (s: number): V3 => [0.5 * s, 0.42, 0.25], cheek = (s: number): V3 => [0.33 * s, 1.55, 0.42], high = (s: number): V3 => [0.75 * s, 2.15, 0.3], slump = (s: number): V3 => [0.42 * s, 0.32, 0.18];
  const hand = (s: number) => rel(mix3(mix3(mix3(rest(s), cheek(s), cheeks), high(s), up), slump(s), droop));
  const face = pick(F, [[B4.s17, C_NERV], [B4.glows, C_PANIC], [B4.soaked, C_SAD]]);
  return stance({ at, turn, weight: 1, open: 0.15, bend: [0, -0.04 - 0.08 * droop], head: { turn: turn + 0.25 * (1 - droop), tilt: -0.04 + 0.12 * droop }, handR: [0, 0, 0], handL: [0, 0, 0],
    handRAt: hand(1), handLAt: hand(-1), elbowR: dl(turn, 1, -0.3, -0.25), elbowL: dl(turn, -1, -0.3, -0.2), face: { ...face, blink: Math.max(face.blink ?? 0, blinkAt(F, [1500, 1660])) } });
}
function inspector4(F: number): Pose3 {
  const at = ad(INSP2), turn = -0.3, hips = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
  const wet = soakAt(F), board = rel(mix3([-0.2, 0.8, 0.45], [-0.12, 1.32, 0.52], ramp(F, B4.s19 - 6, B4.s19 - 1))), n = finedLetters(F), writing = F >= B4.writes - 2 && F < B4.word + 8 ? 1 : 0;
  // the pen moves along the line of letters (8 cm left to right on the form, 17 cm under the clip) with a scribble on each letter
  const x = -0.16 + 0.32 * clamp((F - B4.writes) / Math.max(1, B4.word + 6 - B4.writes)), wig = writing * 0.025 * Math.sin(F * 2.1);
  const pen = add(board, local([0, 0, 0], turn, writing ? x + wig : -0.2, writing ? -0.36 + 0.02 * Math.sin(F * 1.7) : -0.32 - 0.25 * wet * (F < B4.s19 ? 1 : 0), 0.06));
  const face = pick(F, [[B4.s17, I_SHOCK], [B4.soaked, I_WET], [B4.s19, I_ANGRY]]);
  return stance({ at, turn, weight: -1, open: 0.05, bend: [0, -0.05 * wet * (F < B4.s19 ? 1 : 0)], head: { turn: turn + 0.1, tilt: 0.04 + 0.06 * wet }, handR: [0, 0, 0], handL: [0, 0, 0],
    handRAt: pen, handLAt: board, elbowR: dl(turn, 1, -0.4, -0.2), elbowL: dl(turn, -1, -0.3, -0.2), face: { ...face, blink: Math.max(face.blink ?? 0, blinkAt(F, [1520])) } });
}
const D_TOLD: Face = { ...FACE_D, eyes: "moon", lid: 0.4, mouth: "smirk", brows: { ang: 0.12, height: 0.03 } };
/** the loop: back at the microwave (block 1 mark), he puts the yellow sponge on the turntable and grips the door handle: the f0 pose */
const LOOP_PLACE = B4.END - 26, LOOP_HANDLE = B4.END - 12;
const LOOP_SPOT: V3 = onPlate(0, 0.07, 0).p;
function dishwasher4(F: number): Pose3 {
  if (F >= B4.s20) {
    const p0 = dishwasherPose(0), turn = p0.turn, hips = p0.hips, rel = (r: V3) => local(hips, turn, ...r);
    const placed = toD(add(LOOP_SPOT, [0, SPONGE_H + HAND_R, 0])), handR = trackV(F, [[B4.s20, rel([0.5, 0.62, 0.3])], [LOOP_PLACE - 10, rel([0.5, 0.62, 0.3])], [LOOP_PLACE - 4, add(placed, toD([0.02, 0.05, 0.06]))],
      [LOOP_PLACE, placed], [LOOP_PLACE + 3, placed], [LOOP_HANDLE, toD(onHandle(1))]]);
    return { ...p0, handR, face: D_PROUD };
  }
  const at = ad(DW2), turn = 0.1, hips = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
  const cover = ramp(F, B4.burst, B4.burst + 5) * (1 - ramp(F, B4.s19 - 2, B4.s19 + 4));
  const face = pick(F, [[B4.s17, D_WORRY], [B4.flames, D_NO], [B4.burst + 2, D_SQUINT], [B4.s19, D_TOLD]]);
  return stance({ at, turn, weight: 1, open: 0.05, head: { turn, tilt: 0.04 }, handR: [0, 0, 0], handL: [0, 0, 0],
    handRAt: mix3(rel([0.08, 0.72, 0.44]), rel([0.3, 2.0, 0.2]), cover), handLAt: mix3(rel([-0.1, 0.72, 0.44]), rel([-0.3, 2.0, 0.2]), cover),
    elbowR: dl(turn, 1, -0.4, -0.2), elbowL: dl(turn, -1, -0.4, -0.2), face: { ...face, blink: Math.max(face.blink ?? 0, blinkAt(F, [1490, 1650])) } });
}
/** the yellow sponge in the loop: in his hand (it hangs under the hand ball) until he puts it down on the turntable for f0 */
function yellowLoop(F: number): PropState {
  if (F >= LOOP_PLACE) return { pos: LOOP_SPOT, spin: 0, sq: F < LOOP_PLACE + 2 ? 0.85 : 1, visible: true };
  const p = dishwasherPose(F), h: V3 = [p.handR[0] * D_SCALE, p.handR[1] * D_SCALE, p.handR[2] * D_SCALE];
  return { pos: underHand(h), spin: p.turn, sq: 1, visible: true };
}
/** the Kitchenova towel on the rail of the sink cabinet (kitchen.ts): its centre, for the last shot */
export const TOWEL_AT: V3 = [DISH.x1 - 0.55, TOP - 0.3, ROOM.back + DISH.depth + 0.045];

/** block 4 shots (pushed after the city's) */
const shake = (s: Shot, F: number, f: number, amp = 0.012): Shot => { const k = F >= f && F < f + 6 ? amp * (1 - (F - f) / 6) : 0;
  return { ...s, pos: add(s.pos, [k * Math.sin(F * 3.1), k * Math.cos(F * 2.3), 0]), target: add(s.target, [k * Math.sin(F * 2.7), k * Math.cos(F * 3.3), 0]) }; };
const boardCam = (F: number): Shot => {   // a macro of her form: in front of the clipboard, square to it
  const p = inspectorPose(Math.max(F, B4.s19)), h: V3 = [p.handL[0] * D_SCALE, p.handL[1] * D_SCALE, p.handL[2] * D_SCALE], c = add(h, [0, -HAND_R - 0.18, 0]);
  const nrm: V3 = [Math.sin(p.turn), 0, Math.cos(p.turn)], u = clamp((F - B4.s19) / (B4.s20 - B4.s19)), d = 0.46 - 0.06 * u + (F >= B4.fined ? -0.04 * ramp(F, B4.fined, B4.fined + 3) : 0);
  return { pos: add(c, [nrm[0] * d - 0.03, 0.05, nrm[2] * d]), target: c, fov: 74, roll: 0 }; };
const HOOK0: Shot = SHOTS[0].cam(0, 0, 25);
export const BLOCK4_SHOTS: ShotDef[] = [
  { id: "smoke", f0: B4.s17, cam: drift([-0.7, 1.22, -1.12], [-0.74, 1.2, -1.2], [-1.0, 1.06, -1.93], [-1.0, 1.05, -1.93], 74) },
  { id: "panicGlow", f0: B4.glows + 6, cam: drift([0.45, 1.2, 0.3], [0.4, 1.19, 0.22], [-0.95, 1.08, -1.6], [-0.95, 1.08, -1.6], 87.7) },
  { id: "flames", f0: B4.bursts - 2, cam: (F, a, b) => shake(hit(drift([-0.9, 1.15, -1.12], [-0.91, 1.14, -1.18], [-1.0, 1.0, -1.93], [-1.0, 1.0, -1.93], 74)(F, a, b), F, B4.flames - 1, 0.2), F, B4.flames) },
  { id: "sprinkler", f0: B4.s18, cam: drift([-0.25, 1.05, -0.15], [-0.27, 1.03, -0.2], [-0.6, 2.8, -1.4], [-0.6, 2.75, -1.4], 87.7) },
  { id: "soaked", f0: B4.burst + 12, cam: drift([0.3, 1.3, 0.38], [0.24, 1.29, 0.28], [-0.42, 1.24, -1.08], [-0.42, 1.22, -1.08], 74) },
  { id: "fined", f0: B4.s19, cam: (F) => boardCam(F) },
  { id: "towel", f0: B4.s20, cam: (F) => {   // the Kitchenova towel on its rail; on "towel" the camera rises and pushes to the microwave, landing on f0's framing
      const u = ramp(F, B4.towel + 4, B4.END), e = u * u * u * (u * (6 * u - 15) + 10), t0 = add(TOWEL_AT, [0, 0.02, 0]), p0 = add(TOWEL_AT, [-0.2, 0.07, 0.34]);
      const pos = mix3(add(p0, [0.0012 * (F - B4.s20) * (1 - u), 0, -0.0012 * (F - B4.s20) * (1 - u)]), HOOK0.pos, e);
      return { pos, target: mix3(t0, HOOK0.target, e), fov: 87.7, roll: 0 }; } },
];
SHOTS.push(...BLOCK4_SHOTS);

/** for checks.ts: the frames where a hand must touch something (a key, the door handle, a sponge) */
export const CHECK = {
  dishTaps: [...TAPS.map((t) => ({ f: t.f, key: t.key })), { f: START1, key: MICRO_START }],
  chefTaps: [...TAPS2.map((t) => ({ f: t.f, key: t.key })), { f: START2, key: MICRO_START }],
  dishHandle: [{ f0: 0, f1: 5 }, { f0: B.then + 7, f1: B.then + 12 }, { f0: OPEN1, f1: OPEN1 + 3 }, { f0: LOOP_HANDLE, f1: B4.END - 1 }],
  chefHandle: [{ f0: B.s10, f1: B.s10 + 5 }],
  walk: [WALK.f0, B.s8 - 1] as [number, number],
};
