// Christmas turkey · THE STORY: shots, acting and props as PURE functions of the frame (no scene, no browser).
// Every beat is a word of the voice (words.ts). World in metres (layout.ts); poses in D (head widths): D = m / D_SCALE.
import { local, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { talk, blinkAt, ramp, mix, mix3, smooth, clamp } from "../../kit/character/motion";
import { HERO, BROTHER, GRANDMA, type CastMember } from "./cast";
import { stance, HAND_R, dl } from "./acting";
import { D_SCALE, FRAMES, FRYER, FRIDGE, MARK, FRIDGE_HANDLE, SHELF_SPOT, FREEZER_SPOT, POT_AXIS, POT_FLOOR, OIL_Y, SNOWMAN, TURKEY, GRIP_ABOVE, type Shot } from "./layout";
import { cue, S, lineWords } from "./words";

// ---------------- tools: keyed tracks ----------------
type Key<T> = [number, T];
const seg = <T,>(f: number, k: Key<T>[], lerp: (a: T, b: T, t: number) => T): T => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) if (f < k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], smooth((f - k[i][0]) / Math.max(1e-6, k[i + 1][0] - k[i][0])));
  return k[k.length - 1][1]; };
export const trackV = (f: number, k: Key<V3>[]) => seg(f, k, mix3);
export const trackN = (f: number, k: Key<number>[]) => seg(f, k, mix);
export const pick = <T,>(f: number, k: Key<T>[]): T => { let v = k[0][1]; for (const [t, x] of k) if (f >= t) v = x; return v; };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const toD = (p: V3): V3 => [p[0] / D_SCALE, p[1] / D_SCALE, p[2] / D_SCALE];
const D2 = (m: [number, number]): [number, number] => [m[0] / D_SCALE, m[1] / D_SCALE];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const wob = (F: number, a: number, b: number, hz = 0.35) => (F >= a && F < b ? Math.sin((F - a) * hz) : 0);

// ---------------- beats: every one is a word ----------------
export const B = {
  three: cue("three"), laughed: cue("laughed"),
  s2: S(2), giant: cue("giant"), pot: cue("pot"), hot: cue("hot"),
  s3: S(3), checks: cue("checks"), pokes: cue("pokes"), gently: cue("gently"),
  s4: S(4), calls: cue("calls"), grandpa: cue("Grandpa"),
  s5: S(5), family: cue("family"), gathers: cue("gathers"),
  s6: S(6), never: cue("never"), grabs: cue("grabs"), freezer: cue("freezer"), white: cue("white"),
  s7: S(7), wait: cue("wait"),
  s8: S(8), hits: cue("hits"), seventy: cue("seventy-five"),
  s9: S(9), hooks: cue("hooks"), slowly: cue("slowly"), lowers: cue("lowers"), into: cue("into"),
  s10: S(10), nothing: cue("nothing"), winks: cue("winks"), grandpa2: cue("Grandpa", 2),
  s11: S(11), bubble: cue("bubble"), climb: cue("climb"), climb2: cue("climb", 2),
  s12: S(12), why: cue("why"),
  s13: S(13), ice: cue("ice", 2), melts: cue("melts"), blink: cue("blink"), steam: cue("steam"),
  s14: S(14), thousand: cue("thousand"), times: cue("times"), room: cue("room"),
  s15: S(15), shoves: cue("shoves"), over: cue("over"), soda: cue("soda"),
  s16: S(16), spills: cue("spills"), flame: cue("flame"), fire: cue("fire"), races: cue("races"), pot2: cue("pot", 4),
  s17: S(17), fireball: cue("fireball"), roars: cue("roars"), shoots: cue("shoots"), roof: cue("roof"),
  s18: S(18), lands: cue("lands"), snowman: cue("snowman"), knocks: cue("knocks"), off: cue("off"),
  s19: S(19), smoke: cue("smoke"), eyebrows: cue("eyebrows"), gone: cue("gone"),
  s20: S(20), guess: cue("guess"), first: cue("first"),
};
/** the flight: the turkey leaves the pot on "turkey", lands on the snowman's neck 104 f later and the head flies */
export const LAUNCH = cue("turkey", 5), LAND = B.knocks - 3;

// ---------------- the turkeys ----------------
export type TurkeyState = { pos: V3; rotY: number; rotX?: number; rotZ?: number; visible: boolean; frost: number; burnt: number; squash?: number };
const POT_C: V3 = [POT_AXIS[0], POT_FLOOR, POT_AXIS[1]];
const NECK: V3 = [SNOWMAN[0], 1.17, SNOWMAN[2]];
/** where the flying turkey is (bottom centre): a quadratic curve in plan that bends back over the shed roof, a parabola in height */
export const flight = (F: number): V3 => { const u = clamp((F - LAUNCH) / (LAND - LAUNCH)), C: [number, number] = [4.9, -7.6];
  const x = (1 - u) ** 2 * POT_C[0] + 2 * u * (1 - u) * C[0] + u * u * NECK[0], z = (1 - u) ** 2 * POT_C[2] + 2 * u * (1 - u) * C[1] + u * u * NECK[2];
  return [x, POT_C[1] + (NECK[1] - POT_C[1]) * u + 28 * u * (1 - u), z]; };

/** the brother's body frame (metres) for things held at his chest: centre of a held turkey in front of him */
const chestHold = (at: [number, number], turn: number, up = 0.92, front = 0.34): V3 => { const p = local([at[0], 0, at[1]], turn, 0, up, front); return p; };

/** T1: the hero's thawed turkey. It sits on the glass shelf; next Christmas (S20) the brother carries it in and puts it there. */
export function t1At(F: number): TurkeyState {
  const rest: TurkeyState = { pos: SHELF_SPOT, rotY: Math.PI / 2, visible: true, frost: 0, burnt: 0 };
  if (F < B.s20) return rest;
  const held = add(chestHold(MARK.fridge, Math.PI, 0.88, 0.3), [0, -TURKEY.h / 2, 0]);
  return { ...rest, pos: trackV(F, [[B.s20, held], [B.s20 + 14, add(held, [0, 0.05, -0.04])], [B.s20 + 34, add(SHELF_SPOT, [0, 0.02, 0])], [B.s20 + 38, SHELF_SPOT]]) };
}
/** the brother's turn while he shows off the frozen turkey (S6-S7: from the fridge round to the camera) */
const BRO_FRIDGE_TURN = (F: number) => mix(2.45, 0.6, ramp(F, B.freezer + 4, B.white + 2));
const PULL0 = B.grabs + 4, PULL1 = B.grabs + 22;
/** his steps while he turns round with the turkey: the right foot (support) first, then the left; each lifts and lands (D) */
export const BRO_STEPS: { side: "R" | "L"; f0: number; f1: number }[] = [{ side: "R", f0: B.freezer + 5, f1: B.freezer + 12 }, { side: "L", f0: B.freezer + 13, f1: B.freezer + 20 }];
const broSteps = (F: number) => { const g0 = 2.45, g1 = 0.6, st = (k: number) => { const s = BRO_STEPS[k], q = clamp((F - s.f0) / (s.f1 - s.f0)); return { g: mix(g0, g1, smooth(q)), lift: 0.14 * Math.sin(Math.PI * q) }; };
  const r = st(0), l = st(1); return { R: r.g, L: l.g, liftR: r.lift, liftL: l.lift }; };
/** T2: the brother's frozen turkey (freezer → his arms → the hook → the pot → the sky → the snowman) */
export function t2At(F: number): TurkeyState {
  const frost = 1 - ramp(F, B.ice, B.blink + 10), burnt = 0.85 * ramp(F, B.s17, LAUNCH);
  if (F < PULL0) return { pos: FREEZER_SPOT, rotY: Math.PI / 2, visible: true, frost: 1, burnt: 0 };
  if (F < B.s8) {   // pulled out to his chest, then he turns round with it
    const turn = BRO_FRIDGE_TURN(F), held = add(chestHold(MARK.fridge, turn), [0, -TURKEY.h / 2, 0]), out = add(FREEZER_SPOT, [0, 0.04, 0.12]);
    const p = F < PULL1 ? mix3(FREEZER_SPOT, mix3(out, held, ramp(F, PULL0 + 6, PULL1)), ramp(F, PULL0, PULL0 + 6)) : held;
    return { pos: p, rotY: turn - Math.PI / 2, visible: true, frost: 1, burnt: 0 };
  }
  if (F < LAUNCH) { const y = trackN(F, [[B.slowly - 4, 0.95], [B.into + 4, POT_FLOOR]]);   // on the hook, lowered slowly, then in the oil
    const shake = F > B.s15 ? 0.006 * Math.sin(F * 1.9) : 0;
    return { pos: [POT_C[0] + shake, y + (F > B.s11 ? 0.004 * Math.sin(F * 1.3) : 0), POT_C[2]], rotY: 0.4, visible: true, frost, burnt }; }
  if (F < LAND) { const p = flight(F), u = (F - LAUNCH) / (LAND - LAUNCH);
    return { pos: p, rotY: 0.4 + 3 * u, rotX: 9 * u, rotZ: -0.6 + 5 * u, visible: true, frost: 0, burnt }; }
  // on the snowman, sat in place of its head (a squash on impact)
  const sq = 1 - 0.25 * Math.exp(-(F - LAND) / 3) * Math.cos((F - LAND) * 0.9);
  return { pos: NECK, rotY: -0.55 + Math.PI / 2, rotZ: 0.25, visible: true, frost: 0, burnt, squash: sq };
}

/** the lifter: leaning on the tank until he hooks the turkey; in his left hand while he lowers it; then it stays hooked in the pot */
export function lifterAt(F: number): { grip: V3; rotZ: number; visible: boolean } {
  if (F < B.s9) return { grip: [FRYER.tank[0] - 0.12, 0.58, FRYER.tank[2] + 0.16], rotZ: 0.3, visible: true };
  if (F < LAUNCH) { const t = t2At(F); return { grip: [t.pos[0], t.pos[1] + GRIP_ABOVE, t.pos[2]], rotZ: 0, visible: true }; }
  return { grip: [0, 0, 0], rotZ: 0, visible: false };
}
/** the snowman's head: on its body until the turkey lands, then it flies off to the right, spins and lands in the snow */
export function snowHead(F: number): { pos: V3; rot: V3 } {
  const home: V3 = [SNOWMAN[0], 1.42, SNOWMAN[2]];
  if (F < LAND) return { pos: home, rot: [0, -0.55, 0] };
  const t = Math.min((F - LAND) / 30, 0.9), land = t >= 0.9, tt = land ? 0.9 : t;
  const p: V3 = [home[0] + 2.3 * tt, Math.max(0.2, home[1] + 3.0 * tt - 4.9 * tt * tt), home[2] + 0.9 * tt];
  return { pos: p, rot: [-6 * tt, -0.55 + 2 * tt, 4 * tt] };
}

// ---------------- the fryer: oil, dial, flame, the boil-over, fire ----------------
export function fryerAt(F: number) {
  const level = trackN(F, [[B.s11, OIL_Y], [B.bubble, OIL_Y + 0.04], [B.climb, OIL_Y + 0.12], [B.climb2 + 10, OIL_Y + 0.19], [B.s15, FRYER.stand + FRYER.potH - 0.01], [B.s17, FRYER.stand + FRYER.potH - 0.02], [B.s18, OIL_Y - 0.06]]);
  const froth = clamp(ramp(F, B.s11, B.bubble + 6) * 0.6 + 0.4 * ramp(F, B.climb, B.climb2)) * (1 - ramp(F, B.s17 + 30, B.s18));
  const over = ramp(F, B.over, B.soda + 14) * (1 - ramp(F, B.s17 + 20, B.s18));
  const temp = trackN(F, [[0, 150], [B.hits - 4, 152], [B.seventy, 176], [B.seventy + 6, 173], [B.seventy + 10, 175], [B.s9, 175], [B.into, 150], [B.s11, 168], [B.s15, 230]]);
  const fireK = trackN(F, [[B.flame + 2, 0], [B.fire, 0.5], [B.pot2 + 4, 1], [B.s17 + 30, 1], [B.s18, 0.25], [B.s19, 0.0]]);
  const ball = F >= B.fireball ? F - B.fireball : -1, smoke = F >= B.fireball + 20 ? F - (B.fireball + 20) : -1;
  const burner = F < B.fireball ? 1 : 0, bubbles = clamp(ramp(F, B.into - 6, B.into + 10) * 0.35 + ramp(F, B.s11, B.climb) * 0.4 + ramp(F, B.ice, B.blink) * 0.5) * (F < LAUNCH ? 1 : 0);
  return { level, froth, over, temp, fireK, ball, smoke, burner, bubbles };
}
/** the steam-room demo (S14): the drop shows on "steam", it swells on "thousand"... "room" */
export const steamDemoAt = (F: number) => ({ show: F >= B.s14 && F < B.s15, k: ramp(F, B.thousand, B.room) });
/** the cold puff out of the freezer when he pulls the turkey (age in frames) */
export const frostPuff = (F: number) => F - (PULL0 - 2);
/** the fridge doors: both stand open where the camera needs them (the lower door from f0, the freezer door in S6-S7) */
export const doorsAt = (F: number) => ({ fridge: F < B.s5 || F >= B.s20 ? 1 : 0, freezer: F >= B.s6 && F < B.s8 ? 1 : 0 });

// ---------------- the camera: one shot after another ----------------
type ShotDef = { id: string; f0: number; cam: (F: number, a: number, b: number) => Shot };
const drift = (p0: V3, p1: V3, t0: V3, t1: V3, fov: number) => (F: number, a: number, b: number): Shot => {
  const u = clamp((F - a) / Math.max(1, b - a)); return { pos: mix3(p0, p1, u), target: mix3(t0, t1, u), fov, roll: 0 }; };
const hit = (s: Shot, F: number, f: number, k = 0.15): Shot => ({ ...s, pos: mix3(s.pos, s.target, k * ramp(F, f, f + 3)) });
/** inside the fridge, behind the turkey, looking out at whoever opens it (the first and the last shot: the loop) */
const FC0: V3 = [3.53, 0.84, -5.74], FC1: V3 = [3.49, 0.87, -5.62], FT0: V3 = [3.38, 1.38, -3.6], FT1: V3 = [3.3, 1.34, -3.6];
/** the last shot runs into the first at the same speed (the loop): it ends where f0 starts */
const fridgeCam = (last: boolean) => (F: number, a: number, b: number): Shot => { const n = S(2), k = last ? (F - (FRAMES - 1)) / n : (F - a) / n;
  return { pos: mix3(FC0, FC1, k), target: mix3(FT0, FT1, k), fov: 96, roll: 0 }; };

export const SHOTS: ShotDef[] = [
  { id: "fridgeIn", f0: 0, cam: fridgeCam(false) },
  { id: "fryerLow", f0: B.s2, cam: (F, a, b) => hit(drift([-0.05, 0.72, 0.55], [0.02, 0.74, 0.42], [0.75, 1.05, -0.85], [0.75, 1.05, -0.85], 84)(F, a, b), F, B.giant) },
  { id: "poke", f0: B.s3, cam: drift([4.12, 1.42, -4.68], [4.05, 1.4, -4.78], [3.3, 0.95, -5.3], [3.3, 0.95, -5.3], 80) },
  { id: "shout", f0: B.s4, cam: drift([1.75, 1.38, -2.1], [1.62, 1.36, -1.92], [0.45, 1.32, -0.6], [0.45, 1.32, -0.6], 74) },
  { id: "wide", f0: B.s5, cam: drift([-3.6, 2.4, 3.9], [-3.1, 1.9, 3.4], [-0.6, 0.85, -1.4], [-0.6, 0.85, -1.4], 82) },
  { id: "freezer", f0: B.s6, cam: (F, a, b) => { const u = ramp(F, B.s7 - 8, b);   // pushes in on him for "Real chefs don't wait"
      const d = (F - a) * 0.0012; return { pos: add(mix3([4.2, 1.5, -4.5], [3.92, 1.45, -4.2], u), [-d, 0, d * 0.4]), target: mix3([3.4, 1.25, -5.2], [3.45, 1.4, -4.95], u), fov: 80, roll: 0 }; } },
  { id: "dial", f0: B.s8, cam: drift([0.83, 1.09, -0.5], [0.8, 1.07, -0.56], [0.75, 1.035, -0.71], [0.75, 1.035, -0.71], 58) },
  { id: "lower", f0: B.s9, cam: drift([1.75, 1.35, 0.35], [1.68, 1.3, 0.22], [0.75, 1.05, -0.85], [0.75, 1.0, -0.85], 80) },
  { id: "wink", f0: B.s10, cam: (F) => { const w = ramp(F, B.grandpa2 - 6, B.grandpa2 + 3);   // on the brother, a whip pan to the hero on "Grandpa Fridge"
      return { pos: mix3([-0.2, 1.4, 1.55], [-0.3, 1.38, 1.45], ramp(F, B.s10, B.s11)), target: mix3([0.55, 1.3, -0.6], [-1.5, 1.3, 0.3], w), fov: 76, roll: 0 }; } },
  { id: "climb", f0: B.s11, cam: drift([1.35, 1.5, -0.3], [1.25, 1.42, -0.42], [0.9, 0.82, -0.9], [0.9, 0.85, -0.9], 76) },
  { id: "why", f0: B.s12, cam: drift([-1.15, 1.5, 1.45], [-1.2, 1.5, 1.35], [-1.5, 1.42, 0.3], [-1.5, 1.42, 0.3], 62) },
  { id: "macro", f0: B.s13, cam: (F, a, b) => { const u = 0.25 * ramp(F, a, B.s14 - 4) + 0.75 * ramp(F, B.s14 - 4, B.thousand + 20);   // over the rim into the oil, then back to see the steam swell
      const dd = Math.max(0, F - B.thousand - 20) * 0.0012; return { pos: add(mix3([1.02, 1.12, -0.7], [1.32, 1.36, -0.3], u), [dd, dd * 0.5, dd]), target: mix3([0.9, 0.74, -0.9], [0.9, 1.06, -0.9], u), fov: 70, roll: 0 }; } },
  { id: "overflow", f0: B.s15, cam: drift([0.7, 0.95, 0.4], [0.73, 0.93, 0.25], [0.9, 0.8, -0.9], [0.9, 0.82, -0.9], 78) },
  { id: "fireRace", f0: B.s16, cam: drift([1.5, 0.42, -0.2], [1.42, 0.45, -0.28], [0.88, 0.5, -0.92], [0.88, 0.62, -0.92], 82) },
  { id: "fireball", f0: B.s17, cam: (F) => { const k = ramp(F, LAUNCH, LAUNCH + 20), t = flight(Math.min(F, B.s18));
      return { pos: mix3([-1.3, 1.0, 2.9], [-1.5, 0.95, 3.1], ramp(F, B.s17, B.s18)), target: mix3([0.7, 1.2, -1.2], t, k), fov: 84, roll: 0 }; } },
  { id: "snowman", f0: B.s18, cam: (F) => { const t = flight(Math.min(F, LAND)), k = ramp(F, LAND - 22, LAND - 4);
      return { pos: mix3([6.75, 1.05, 1.35], [6.95, 1.1, 0.95], ramp(F, LAND - 22, B.s19)), target: mix3(t, [8.55, 1.2, -1.5], k), fov: mix(82, 64, k), roll: 0 }; } },
  { id: "eyebrows", f0: B.s19, cam: drift([0.1, 1.5, 0.75], [0.15, 1.5, 0.6], [0.5, 1.42, -0.6], [0.5, 1.42, -0.6], 62) },
  { id: "next", f0: B.s20, cam: fridgeCam(true) },
];
export function shotAt(F: number) {
  let i = 0; for (let k = 0; k < SHOTS.length; k++) if (F >= SHOTS[k].f0) i = k;
  const s = SHOTS[i], end = i + 1 < SHOTS.length ? SHOTS[i + 1].f0 : FRAMES;
  return { id: s.id, index: i, shot: s.cam(F, s.f0, end) };
}
const camXZ = (F: number): [number, number] => { const p = shotAt(F).shot.pos; return [p[0] / D_SCALE, p[2] / D_SCALE]; };   // in D, like the marks
/** the head turned to the camera (within reach of the neck), from a body turn */
const headTo = (F: number, at: [number, number], turn: number, max = 1.0) => { let d = towards(at, camXZ(F)) - turn; d = Math.atan2(Math.sin(d), Math.cos(d)); return turn + clamp(d, -max, max); };

// ---------------- the HERO ----------------
const FH = HERO.face;
const H_HAPPY: Face = { ...FH, eyes: "arc", mouth: "smile", brows: { ang: 0.1, height: 0.03 } };
const H_FOCUS: Face = { ...FH, eyes: "O", mouth: "o", brows: { ang: 0.05, height: 0.02 } };
const H_FLAT: Face = { ...FH, eyes: "moon", lid: 0.5, mouth: "line", brows: { ang: -0.1, height: 0 } };
const H_WORRY: Face = { ...FH, eyes: "O", mouth: "wavy", brows: { ang: 0.28, height: 0.05 } };
const H_WHY: Face = { ...FH, eyes: "O", mouth: "o", brows: { ang: 0.22, height: 0.08 } };
const H_SHOCK: Face = { ...FH, eyes: "ring", mouth: "o", brows: { ang: 0.3, height: 0.1 } };
export function heroPose(F: number): Pose3 {
  const breath = 0.012 * Math.sin(F / 19);
  if (F < B.s5) {   // at the fridge: leans into the cold light; pats the turkey; pokes it gently
    const turn = F < B.s3 ? Math.PI : 2.35, at = D2(MARK.fridge), sq = F < B.s3 ? -0.3 : -0.1, hips = local([at[0], 1.21 + sq, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
    const top = add(SHELF_SPOT, [0, TURKEY.h + HAND_R - 0.01, 0.04]), poke = add(SHELF_SPOT, [-0.02, 0.16, 0.2 + HAND_R]);
    let handL = rel([-0.5, 0.42, 0.1]), handR = rel([0.45, 0.62, 0.3]), face = H_HAPPY, lean: [number, number] = [0, -0.1];
    if (F < B.s3) {
      handL = trackV(F, [[0, rel([-0.4, 0.9, 0.3])], [6, rel([-0.4, 0.9, 0.3])], [B.three - 4, toD(add(top, [0, 0.06, 0]))], [B.three, toD(top)], [B.three + 4, toD(add(top, [0, 0.04, 0]))], [B.three + 8, toD(top)], [B.three + 20, toD(top)], [B.three + 30, rel([-0.5, 0.42, 0.1])]]);
      face = pick(F, [[0, H_FOCUS], [8, H_HAPPY], [B.laughed + 2, H_FLAT]]);
    } else {
      const p1 = B.pokes, p2 = B.pokes + 9;
      handL = trackV(F, [[B.s3, rel([-0.5, 0.42, 0.1])], [B.checks, rel([-0.35, 0.75, 0.5])], [p1 - 5, toD(add(poke, [0, 0.02, 0.05]))], [p1, toD(poke)], [p1 + 2, toD(poke)], [p1 + 5, toD(add(poke, [0, 0.02, 0.05]))], [p2, toD(poke)], [p2 + 2, toD(poke)], [p2 + 7, toD(add(poke, [0, 0.03, 0.07]))], [B.s4 + 10, rel([-0.4, 0.8, 0.35])]]);
      face = pick(F, [[B.s3, H_HAPPY], [B.checks, H_FOCUS], [p1 + 3, { ...H_FOCUS, mouth: "smile" }], [B.gently, H_HAPPY]]);
      lean = [0, -0.14];
    }
    face = { ...face, blink: blinkAt(F, [40, 160, 270, 350]) };
    const head = F >= B.laughed + 4 && F < B.s3 ? { turn: turn - 0.7 * ramp(F, B.laughed + 2, B.laughed + 8), tilt: 0.04 } : { turn: headTo(F, at, turn, 1.2), tilt: 0.06 };
    return stance({ at, turn, weight: -1, open: 0.05, lean, dy: breath + sq, head, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL, elbowR: dl(turn, 1, -0.4, -0.3), elbowL: dl(turn, -1, -0.4, -0.3), face });
  }
  // at the table from the big day on
  const at = D2(MARK.hero), turn = 0.35, hips = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
  let handR = rel([0.5, 0.42, 0.1]), handL = rel([-0.5, 0.42, 0.1]), face = H_HAPPY, lean: [number, number] = [0, 0], tilt = 0.05, bodyTurn = turn;
  if (F < B.s10) { const open = ramp(F, B.gathers - 6, B.gathers + 2) * (1 - ramp(F, B.s6 - 20, B.s6));   // arms open: the family gathers
    handR = mix3(handR, rel([0.85, 0.95, 0.3]), open); handL = mix3(handL, rel([-0.85, 0.95, 0.3]), open); }
  else if (F < B.s12) { face = H_WORRY; handR = rel([0.2, 0.75, 0.45]); handL = rel([-0.2, 0.72, 0.45]); tilt = -0.04;   // hands wringing at the chest
    handR = add(handR, [0, 0.03 * Math.sin(F * 0.5), 0]); handL = add(handL, [0, -0.03 * Math.sin(F * 0.5), 0]);
    if (F >= B.grandpa2 + 2 && F < B.grandpa2 + 10) face = { ...H_WORRY, mouth: "teeth" }; }
  else if (F < B.s13) { const s = ramp(F, B.s12 - 2, B.why);   // "But why?": the shrug
    handR = mix3(rel([0.2, 0.75, 0.45]), rel([0.75, 1.0, 0.35]), s); handL = mix3(rel([-0.2, 0.72, 0.45]), rel([-0.75, 1.0, 0.35]), s); face = H_WHY; tilt = 0.12 * s; }
  else if (F >= B.s17) { const s = ramp(F, B.fireball, B.fireball + 5); face = s > 0.5 ? H_SHOCK : H_WORRY; bodyTurn = turn;
    handR = mix3(rel([0.5, 0.42, 0.1]), rel([0.3, 1.6, 0.35]), s); handL = mix3(rel([-0.5, 0.42, 0.1]), rel([-0.3, 1.6, 0.35]), s); lean = [-0.06 * s, 0.05 * s]; }
  else { face = H_WORRY; handR = rel([0.2, 0.75, 0.45]); handL = rel([-0.2, 0.72, 0.45]); }
  face = { ...face, blink: blinkAt(F, [430, 600, 880, 1100, 1250, 1450]) };
  return stance({ at, turn: bodyTurn, weight: 1, lean, dy: breath, head: { turn: headTo(F, at, bodyTurn, 0.7), tilt }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
    elbowR: dl(bodyTurn, 1, -0.4, -0.3), elbowL: dl(bodyTurn, -1, -0.4, -0.3), face });
}

// ---------------- the BROTHER ----------------
const FB = BROTHER.face;
const R_LAUGH: Face = { ...FB, eyes: "arc", mouth: "laugh", brows: { ang: 0.1, height: 0.03 } };
const R_PROUD: Face = { ...FB, eyes: "moon", lid: 0.5, mouth: "smile", brows: { ang: 0.12, height: 0.03 } };
const R_SMUG: Face = { ...FB, mouth: "smirk" };
const R_WORRY: Face = { ...FB, eyes: "O", mouth: "wavy", brows: { ang: 0.25, height: 0.06 } };
const R_SHOCK: Face = { ...FB, eyes: "ring", mouth: "o", brows: { ang: 0.3, height: 0.1 } };
const R_DAZED: Face = { ...FB, eyes: "blank", mouth: "wavy", brows: null };
const R_SHY: Face = { ...FB, eyes: "arc", mouth: "smile", mouthTilt: 0.15, brows: { ang: 0.25, height: 0.04 } };
const laughBob = (F: number, a: number, b: number) => (F >= a && F < b ? [0, 0.6, 0.25][Math.floor((F - a) / 5) % 3] : 0);
/** where the brother is: the shed doorway (S1), the fryer, the fridge (S6-S7 and next Christmas) */
export const brotherMark = (F: number): [number, number] => (F < B.s2 ? MARK.shedDoor : (F >= B.s6 && F < B.s8) || F >= B.s20 ? MARK.fridge : MARK.fryer);
export function brotherPose(F: number): Pose3 {
  const atM = brotherMark(F), at = D2(atM), breath = 0.012 * Math.sin(F / 17 + 1);
  let turn = 0, face = FB, lean: [number, number] = [0, 0], dy = breath, tilt = -0.05, headTurn: number | null = null;
  let handR: V3, handL: V3, feet: { R: number; L: number; liftR?: number; liftL?: number } | undefined;
  const hipsOf = (t: number) => local([at[0], 1.21, at[1]], t, 0.1, 0, 0), relT = (t: number) => (r: V3) => local(hipsOf(t), t, ...r);
  if (F < B.s2) {   // in the shed doorway, arms folded; he laughs on "laughed"
    turn = towards(atM, MARK.fridge) + 0.5; const rel = relT(turn), bob = laughBob(F, B.laughed - 2, B.s2);
    handR = rel([-0.15, 0.62, 0.42]); handL = rel([0.15, 0.58, 0.44]);
    if (F >= B.laughed - 2) { handR = rel([0.4, 0.75, 0.35]); handL = rel([-0.25, 0.45, 0.45]); face = R_LAUGH; dy += 0.03 * bob; lean = [0, -0.05 * bob]; tilt = 0.12; }
    else face = R_SMUG;
  } else if (F < B.s6 || (F >= B.s8 && F < B.s20)) {   // at the fryer (the pot on his left)
    turn = F < B.s6 ? 0.75 : 1.2; const rel = relT(turn), toMe: [number, number] = [atM[0] - POT_AXIS[0], atM[1] - POT_AXIS[1]], n = Math.hypot(...toMe);
    const wall = (y: number): V3 => toD([POT_AXIS[0] + (toMe[0] / n) * (FRYER.potR + 0.012 + HAND_R), y, POT_AXIS[1] + (toMe[1] / n) * (FRYER.potR + 0.012 + HAND_R)]);
    handR = rel([0.5, 0.42, 0.15]); handL = rel([-0.5, 0.42, 0.05]); face = R_PROUD;
    if (F < B.s4) {   // S2: pats the pot twice, spreads the other arm on "giant", fingers wiggle on "hot oil"
      handL = trackV(F, [[B.s2, rel([-0.5, 0.42, 0.05])], [B.giant - 8, wall(0.86)], [B.giant - 4, toD(add([0, 0.05, 0], [POT_AXIS[0] + (toMe[0] / n) * 0.36, 0.86, POT_AXIS[1] + (toMe[1] / n) * 0.36]))], [B.giant, wall(0.82)], [B.pot - 3, toD([POT_AXIS[0] + (toMe[0] / n) * 0.36, 0.88, POT_AXIS[1] + (toMe[1] / n) * 0.36])], [B.pot, wall(0.8)], [B.pot + 10, wall(0.8)], [B.s3 - 8, rel([-0.5, 0.42, 0.05])]]);
      const sp = ramp(F, B.giant - 4, B.giant + 2) * (1 - ramp(F, B.s3 - 16, B.s3 - 6)); handR = mix3(handR, rel([0.95, 1.05, 0.2]), sp);
      if (F >= B.hot) handR = add(handR, [0.06 * Math.sin(F * 1.3), 0.04 * Math.sin(F * 1.7), 0]);
      face = pick(F, [[B.s2, R_SMUG], [B.giant - 2, R_PROUD]]);
    } else if (F < B.s5) {   // S4: "Grandpa Fridge!": turns to the shed, hands cupped round his mouth, shouting
      const r2 = rel, c = ramp(F, B.s4 + 2, B.calls); headTurn = headTo(F, at, turn, 1.3);
      handR = mix3(r2([0.5, 0.42, 0.15]), r2([0.33, 1.42, 0.5]), c); handL = mix3(r2([-0.5, 0.42, 0.05]), r2([-0.33, 1.42, 0.5]), c);
      const s = talk(F, lineWords("Grandpa Fridge")); face = s.talking ? { ...R_LAUGH, eyes: "line", mouth: "talk", talk: s.mouth } : F > B.grandpa + 20 ? R_LAUGH : R_SMUG;
      lean = [0, 0]; tilt = 0.1; if (F > B.grandpa + 20) dy += 0.03 * laughBob(F, B.grandpa + 20, B.s5);
    } else if (F < B.s6) { handR = rel([0.45, 0.55, 0.05]); handL = rel([-0.45, 0.55, 0.05]); face = R_PROUD; }   // S5: hands on hips
    else if (F < B.s10) {   // S8-S9: the lifter in his left hand, lowering the turkey slowly; a smug grin
      const g = lifterAt(F).grip; handL = F < B.s9 ? rel([-0.5, 0.42, 0.05]) : toD(g); handR = rel([0.45, 0.55, 0.05]);
      face = pick(F, [[B.s8, R_SMUG], [B.slowly, { ...R_PROUD, mouth: "teeth" }]]);
    } else if (F < B.s11) {   // S10: lets go, a thumbs-up and the wink
      handL = mix3(toD(lifterAt(F).grip), rel([-0.45, 0.55, 0.05]), ramp(F, B.s10 + 2, B.s10 + 12));
      const up = ramp(F, B.winks - 6, B.winks); handR = mix3(rel([0.45, 0.55, 0.05]), rel([0.45, 1.0, 0.45]), up);
      face = F >= B.winks && F < B.winks + 14 ? { ...R_PROUD, wink: 1, mouth: "smile" } : R_SMUG;
    } else if (F < B.s15) {   // S11-S14: watching the pot: confident, then not
      face = pick(F, [[B.s11, R_SMUG], [B.climb, R_WORRY]]); handR = rel([0.45, 0.55, 0.05]); handL = rel([-0.45, 0.55, 0.05]);
      if (F >= B.climb) { handR = rel([0.3, 0.8, 0.4]); handL = rel([-0.3, 0.8, 0.4]); lean = [-0.04, 0]; }
    } else if (F < B.s17) {   // S15-S16: backs away from the foam and the flames, hands up
      const s = ramp(F, B.s15, B.over); face = F >= B.flame ? R_SHOCK : R_WORRY; lean = [-0.12 * s, 0.03 * s];
      handR = rel([0.45, 1.0 + 0.1 * s, 0.45]); handL = rel([-0.45, 1.0 + 0.1 * s, 0.45]);
    } else if (F < B.s19) {   // S17-S18: the fireball throws him back, arms over his face
      const s = ramp(F, B.fireball, B.fireball + 4); face = R_SHOCK; lean = [-0.3 * s, 0.1 * s]; dy += -0.05 * s;
      handR = rel([0.25, 1.55, 0.5]); handL = rel([-0.25, 1.5, 0.55]);
    } else {   // S19: in the smoke, eyebrows gone, dazed
      face = { ...R_DAZED, blink: blinkAt(F, [B.gone, B.gone + 22]) }; handR = rel([0.5, 0.35, 0.1]); handL = rel([-0.5, 0.35, 0.1]); lean = [0.03 * Math.sin(F * 0.15), 0]; tilt = 0.08;
    }
  } else if (F < B.s8) {   // S6-S7: at the fridge: reaches into the freezer, pulls the frozen turkey, turns round with it, "Real chefs don't wait"
    turn = BRO_FRIDGE_TURN(F); const rel = relT(turn), t = t2At(F), c = add(t.pos, [0, TURKEY.h / 2, 0]); feet = broSteps(F);
    const side = (s: number): V3 => { const r = local([0, 0, 0], t.rotY + Math.PI / 2, s * (TURKEY.w / 2 + HAND_R - 0.01), 0, 0); return toD(add(c, r)); };
    const grip = (F: number) => F >= PULL0 - 2;
    handR = grip(F) ? side(1) : trackV(F, [[B.s6, rel([0.45, 0.55, 0.05])], [B.grabs - 6, rel([0.35, 0.95, 0.4])], [PULL0 - 2, side(1)]]);
    handL = grip(F) ? side(-1) : trackV(F, [[B.s6, rel([-0.45, 0.55, 0.05])], [B.grabs - 6, rel([-0.35, 0.95, 0.4])], [PULL0 - 2, side(-1)]]);
    lean = F < PULL1 ? [0, -0.12 * ramp(F, B.grabs - 8, PULL0) * (1 - ramp(F, PULL0 + 4, PULL1))] : [0, 0];
    const s = talk(F, lineWords("Real chefs don't wait"));
    face = s.talking ? { ...R_PROUD, mouth: "talk", talk: s.mouth } : pick(F, [[B.s6, R_SMUG], [B.white, R_PROUD], [B.wait + 12, { ...R_PROUD, wink: 1 }], [B.wait + 22, R_PROUD]]);
    if (F >= B.s7 && !s.talking && F < B.wait) face = R_PROUD;
  } else {   // S20, next Christmas: carries the hero's thawed turkey to the shelf, then turns his head to us, sheepish
    turn = Math.PI; const rel = relT(turn), t = t1At(F), c = add(t.pos, [0, TURKEY.h / 2, 0]);
    const side = (s: number): V3 => { const r = local([0, 0, 0], t.rotY + Math.PI / 2, s * (TURKEY.w / 2 + HAND_R - 0.01), 0, 0); return toD(add(c, r)); };
    const let_go = ramp(F, B.s20 + 40, B.s20 + 50);
    handR = mix3(side(1), rel([0.42, 0.6, 0.25]), let_go); handL = mix3(side(-1), rel([-0.42, 0.6, 0.25]), let_go);
    lean = [0, -0.13 * ramp(F, B.s20 + 10, B.s20 + 30) * (1 - let_go)];
    face = pick(F, [[B.s20, R_SMUG], [B.guess - 4, R_SHY]]);
  }
  if (!face.blink) face = { ...face, blink: blinkAt(F, [60, 300, 520, 800, 1000, 1180, 1350, 1800]) };
  if (F >= B.s20) dy += -0.28 * (1 - ramp(F, B.guess - 10, B.guess + 4)) - 0.08;
  return stance({ at, turn, weight: 1, open: 0.15, lean, dy, feet, bend: [0, -0.04], head: { turn: headTurn ?? headTo(F, at, turn, 1.3), tilt }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
    elbowR: dl(turn, 1, -0.3, -0.25), elbowL: dl(turn, -1, -0.3, -0.2), face });
}
/** the brother's look: frazzled after the fireball, the hat singed; brows back by next Christmas */
export const brotherLook = (F: number) => ({ burnt: F >= B.fireball + 4 && F < B.s20 ? 1 : 0 });

// ---------------- GRANDMA ----------------
const FG = GRANDMA.face;
const G_SHOCK: Face = { ...FG, eyes: "ring", mouth: "o", brows: { ang: 0.3, height: 0.1 } };
const G_WORRY: Face = { ...FG, eyes: "O", mouth: "wavy", brows: { ang: 0.25, height: 0.05 } };
export function grandmaPose(F: number): Pose3 {
  const at = D2(MARK.grandma), turn = 0.15, hips = local([at[0], 1.21, at[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
  let handR = rel([0.45, 0.5, 0.2]), handL = rel([-0.3, 0.62, 0.42]), face = FG, lean: [number, number] = [0, 0];
  if (F < B.s6) { const w = ramp(F, B.family - 4, B.family + 2) * (1 - ramp(F, B.s6 - 14, B.s6 - 4));   // waves
    handR = mix3(handR, add(rel([0.6, 1.4, 0.3]), [0.1 * Math.sin(F * 0.45), 0, 0]), w); }
  else if (F >= B.s17) { const s = ramp(F, B.fireball + 2, B.fireball + 7); face = s > 0.5 ? G_SHOCK : G_WORRY;
    handR = mix3(handR, rel([0.28, 1.55, 0.42]), s); handL = mix3(handL, rel([-0.28, 1.55, 0.42]), s); lean = [0, 0.05 * s]; }
  else if (F >= B.s11) face = G_WORRY;
  face = { ...face, blink: blinkAt(F, [500, 700, 1000, 1300, 1560]) };
  return stance({ at, turn, weight: -1, open: 0.05, lean, dy: 0.01 * Math.sin(F / 23), bend: [0, -0.08], head: { turn: headTo(F, at, turn, 0.8), tilt: 0.1 }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
    elbowR: dl(turn, 1, -0.4, -0.3), elbowL: dl(turn, -1, -0.4, -0.3), face });
}

// ---------------- who is on screen ----------------
export type CastEntry = { id: string; member: CastMember; pose: (F: number) => Pose3; on: (F: number) => boolean };
export const CAST_STORY: CastEntry[] = [
  { id: "hero", member: HERO, pose: heroPose, on: () => true },
  { id: "brother", member: BROTHER, pose: brotherPose, on: () => true },
  { id: "grandma", member: GRANDMA, pose: grandmaPose, on: (F) => F >= B.s5 },
];
