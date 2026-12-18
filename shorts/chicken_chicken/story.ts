// Chicken short · THE STORY: shots, acting, day/night and props as PURE functions of the frame (no scene, no browser).
// Every beat is a word of the voice (words.ts). World in metres (layout.ts); kit poses in D (head widths): D = m / D_SCALE.
import { local, type Pose3, type V3, type Face, type Foot } from "../../kit/character/skeleton";
import { talk, blinkAt, ramp, mix, mix3, smooth, clamp } from "../../kit/character/motion";
import { FARMER, FOX, type CastMember } from "./cast";
import { stance, dl } from "./acting";
import { D_SCALE, FRAMES, NEST, NEST_Z, NEST_B, ROOST, PIT, POT, type Shot } from "./layout";
import type { BirdPose, BirdEyes } from "./bird";
import { cue, lineWords } from "./words";

// ---------------- tools: keyed tracks ----------------
type Key<T> = [number, T];
type XZ = [number, number];
const seg = <T,>(f: number, k: Key<T>[], lerp: (a: T, b: T, t: number) => T): T => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) if (f < k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], smooth((f - k[i][0]) / Math.max(1e-6, k[i + 1][0] - k[i][0])));
  return k[k.length - 1][1]; };
export const trackV = (f: number, k: Key<V3>[]) => seg(f, k, mix3);
export const trackN = (f: number, k: Key<number>[]) => seg(f, k, mix);
const lin2 = (a: XZ, b: XZ, t: number): XZ => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
export const trackP = (f: number, k: Key<XZ>[]) => seg(f, k, lin2);
/** a path with straight runs between keys at a steady speed (no stop at each key) */
export const trackLin = (f: number, k: Key<XZ>[]): XZ => { if (f <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (f < k[i + 1][0]) return lin2(k[i][1], k[i + 1][1], (f - k[i][0]) / (k[i + 1][0] - k[i][0])); return k[k.length - 1][1]; };
export const pick = <T,>(f: number, k: Key<T>[]): T => { let v = k[0][1]; for (const [t, x] of k) if (f >= t) v = x; return v; };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const toD = (p: V3): V3 => [p[0] / D_SCALE, p[1] / D_SCALE, p[2] / D_SCALE];
const D2 = (m: XZ): XZ => [m[0] / D_SCALE, m[1] / D_SCALE];
const towards = (p: XZ, q: XZ) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dist2 = (a: XZ, b: XZ) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lerpAng = (a: number, b: number, t: number) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * t; };

// ---------------- beats: every one is a word ----------------
export const B = {
  laid: cue("laid"), chicken2: cue("chicken", 2), breakfast: cue("breakfast"), ran: cue("ran"),
  s2: cue("You"), takes: cue("takes"), egg2: cue("egg", 2), fries: cue("fries"),
  s3: cue("But"), tired: cue("tired"), babies: cue("babies"), frying: cue("frying"),
  s4: cue("So"), keeps: cue("keeps"), inside: cue("inside"),
  s5: cue("The other"), laugh: cue("laugh"), call: cue("call"), balloon: cue("Balloon"),
  s6: cue("Day"), grows: cue("grows"), rounder: cue("rounder"), wool: cue("wool"), two: cue("two"), sticks: cue("sticks"),
  s7: cue("The farmer finds"), finds: cue("finds"), empty: cue("empty"), another: cue("another"), another2: cue("another", 2),
  s8: cue("No"), soup: cue("soup", 1), says: cue("says"), puts: cue("puts"), giant: cue("giant"), pot: cue("pot"), fire: cue("fire"),
  s9: cue("That"), hungry: cue("hungry"), fox: cue("fox"), slips: cue("slips"), under: cue("under"), fence: cue("fence"),
  s10: cue("The hens"), flap: cue("flap"), up: cue("up"), roost: cue("roost"), but: cue("but Balloon"), cant: cue("can't"), jump: cue("jump"),
  s11: cue("She just"), sits: cue("sits"), hard: cue("hard"), closes: cue("closes"), nothing: cue("nothing"), happens: cue("happens"),
  s12: cue("But why"), why: cue("why"), real: cue("real"),
  s13: cue("Well"), lunch: cue("lunch"), box: cue("box"),
  s14: cue("The yolk"), food: cue("food"), white: cue("white"), water: cue("water"), tiny: cue("tiny"), air: cue("air"),
  s15: cue("So a"), carries: cue("carries"), one: cue("one", 2), day1: cue("day", 3), walks: cue("walks"), light: cue("light"),
  s16: cue("But a"), chick: cue("chick"), twentyone: cue("twenty-one"), grow: cue("grow"), twelve: cue("twelve"), weigh: cue("weigh"), quarter: cue("quarter"), mother: cue("mother"),
  s17: cue("The fox"), opens: cue("opens"), mouth: cue("mouth"),
  s18: cue("Then Balloon"), pops: cue("pops"), twelve2: cue("twelve", 2), shoot: cue("shoot"), popcorn: cue("popcorn"),
  s19: cue("They"), chase: cue("chase"), fox3: cue("fox", 3), under2: cue("under", 2), straight: cue("straight"), into: cue("into"), soupPot: cue("soup pot"), potEnd: cue("pot", 2),
  s20: cue("Next"), lifts: cue("lifts"), egg3: cue("egg", 5), his: cue("his breakfast"), runs: cue("runs"), again: cue("again"),
};

/** the last shot (the nest again, the loop) */
export const END0 = B.lifts - 4;

// ---------------- the places (metres) ----------------
const NB: V3 = [NEST.xs[NEST_B], NEST.y + 0.02, NEST_Z];                 // Balloon's nest, on the straw
const nestAt = (i: number): V3 => [NEST.xs[i], NEST.y + 0.02, NEST_Z];
const FARM_NEST: XZ = [-1.98, -2.32];                                   // where the farmer stands to reach into Balloon's nest
const BAL_GROUND: XZ = [-0.62, -1.3];                                   // the laugh and the swelling
const BAL_BELOW: XZ = [-0.72, -2.1];                                    // beside the nests while the farmer finds them empty
const BAL_NIGHT: XZ = [1.12, -2.45];                                    // under the roost at night
const BAL_FENCE: XZ = [1.95, -1.6];                                      // watching the farmer fry through the fence
const HOLLOW: XZ = [3.0, -0.5];
const STAGE: XZ = [-0.8, -1.25];                                        // the explainer's spot in the run
const POT_AT: V3 = [PIT.at[0], POT.y, PIT.at[2]];                       // the pot's bottom centre when it hangs
const PAN_AT: V3 = [PIT.at[0], PAN_Y(), PIT.at[2]];
function PAN_Y() { return 0.36; }

// ---------------- day and night ----------------
/** 0 = morning, 1 = night. The "day by day" time lapse flickers; each empty nest is a new morning. */
export function nightAt(F: number): number {
  if (F >= B.s9 && F < B.s12) return 1;
  if (F >= B.s17 && F < B.s20) return 1;
  if (F >= B.s6 + 4 && F < B.wool) { const u = (F - (B.s6 + 4)) / ((B.wool - B.s6 - 4) / 2); return 0.85 * (0.5 - 0.5 * Math.cos(2 * Math.PI * u)); }
  const dip = (f: number) => (F >= f - 6 && F < f + 6 ? 0.8 * Math.sin(Math.PI * (F - (f - 6)) / 12) : 0);
  return Math.max(dip(B.another - 2), dip(B.another2 - 2));
}

// ---------------- the camera: one shot after another ----------------
type ShotDef = { id: string; f0: number; cam: (F: number, a: number, b: number) => Shot };
const drift = (p0: V3, p1: V3, t0: V3, t1: V3, fov: number) => (F: number, a: number, b: number): Shot => {
  const u = clamp((F - a) / Math.max(1, b - a)); return { pos: mix3(p0, p1, u), target: mix3(t0, t1, u), fov, roll: 0 }; };
const shake = (s: Shot, F: number, f: number, amp = 0.02): Shot => { const k = F >= f && F < f + 10 ? amp * (1 - (F - f) / 10) : 0;
  return { ...s, pos: add(s.pos, [k * Math.sin(F * 3.1), k * Math.cos(F * 2.7), 0]), target: add(s.target, [k * Math.sin(F * 2.3), k * Math.cos(F * 3.7), 0]) }; };
/** the nest close-up: the first shot and the last (the loop) move at the same speed and meet */
const N0: V3 = [-0.88, 1.1, -1.36], N1: V3 = [-1.08, 1.04, -1.6], NT0: V3 = [-1.8, 1.0, -2.72], NT1: V3 = [-1.74, 0.97, -2.74];
const HOOK_LEN = 119;
const nestCam = (last: boolean) => (F: number): Shot => { const k = last ? (F - (FRAMES - 1)) / HOOK_LEN : F / HOOK_LEN; return { pos: mix3(N0, N1, k), target: mix3(NT0, NT1, k), fov: 58, roll: 0 }; };

/** a camera on keys: [frame, position, target, fov]; moves between keys are smooth */
type CamKey = [number, V3, V3, number];
const keyed = (k: CamKey[]) => (F: number): Shot => ({ pos: trackV(F, k.map((x) => [x[0], x[1]] as Key<V3>)), target: trackV(F, k.map((x) => [x[0], x[2]] as Key<V3>)), fov: trackN(F, k.map((x) => [x[0], x[3]] as Key<number>)), roll: 0 });
/** fast camera moves inside a shot (for the camera check) */
export const SWEEPS: { f0: number; f1: number }[] = [];
const sweep = (f0: number, f1: number) => { SWEEPS.push({ f0, f1 }); return [f0, f1]; };
const [g0, g1] = sweep(B.two - 8, B.two + 2), [e0, e1] = sweep(B.s13 - 6, B.s13 + 6), [d0, d1] = sweep(B.s15 - 4, B.s15 + 8), [x0, x1] = sweep(B.twelve - 8, B.twelve + 6), [p0, p1] = sweep(B.pops - 2, B.pops + 6);
export const SHOTS: ShotDef[] = [
  { id: "hook", f0: 0, cam: nestCam(false) },
  { id: "eggs", f0: B.s2, cam: drift([-0.35, 1.3, -0.45], [-0.55, 1.28, -0.5], [-1.6, 0.85, -2.7], [-1.55, 0.85, -2.7], 64) },
  { id: "fry", f0: B.fries - 9, cam: drift([4.28, 0.86, -0.3], [4.33, 0.8, -0.38], [4.7, 0.36, -0.9], [4.7, 0.36, -0.9], 52) },
  { id: "bface", f0: B.s3, cam: drift([2.8, 0.4, -1.34], [2.72, 0.37, -1.4], [1.95, 0.34, -1.6], [1.95, 0.34, -1.6], 52) },
  { id: "keep", f0: B.s4, cam: drift([-0.98, 1.02, -1.98], [-1.02, 1.0, -2.04], [-1.5, 0.86, -2.85], [-1.5, 0.86, -2.85], 56) },
  { id: "laugh", f0: B.s5, cam: (F, a, b) => shake(drift([-0.52, 0.42, 0.25], [-0.55, 0.4, 0.1], [-0.62, 0.3, -1.3], [-0.62, 0.3, -1.3], 60)(F, a, b), F, B.balloon, 0.015) },
  { id: "grow", f0: B.s6, cam: keyed([[B.s6, [-0.56, 0.3, -0.2], [-0.62, 0.28, -1.3], 60], [g0, [-0.56, 0.48, 0.45], [-0.62, 0.48, -1.3], 60], [g1, [-0.5, 0.12, -0.32], [-0.62, 0.17, -1.3], 62], [B.s7, [-0.52, 0.11, -0.42], [-0.62, 0.17, -1.3], 62]]) },
  { id: "nests", f0: B.s7, cam: keyed([[B.s7, [-0.4, 1.15, -0.35], [-1.45, 0.82, -2.5], 64], [B.s8 - 8, [-0.48, 1.12, -0.45], [-1.45, 0.82, -2.5], 64], [B.s8 + 10, [-0.5, 0.75, -0.75], [-1.6, 1.05, -2.4], 60], [B.puts - 3, [-0.55, 0.72, -0.85], [-1.6, 1.08, -2.4], 60]]) },
  { id: "pot", f0: B.puts - 3, cam: (F, a, b) => shake(drift([4.0, 1.12, 0.95], [4.06, 1.08, 0.85], [4.85, 0.85, -0.95], [4.85, 0.85, -0.95], 60)(F, a, b), F, B.fire - 2, 0.012) },
  { id: "fence", f0: B.s9, cam: drift([2.12, 0.42, 0.55], [2.18, 0.4, 0.45], [3.1, 0.3, -0.5], [3.0, 0.3, -0.55], 62) },
  { id: "roost", f0: B.s10, cam: drift([0.2, 0.8, 0.4], [0.42, 0.7, 0.0], [1.3, 0.95, -3.0], [1.2, 0.82, -3.0], 66) },
  { id: "sit", f0: B.s11, cam: (F, a, b) => shake(drift([1.02, 0.52, -1.12], [1.05, 0.5, -1.25], [1.25, 0.6, -2.55], [1.25, 0.62, -2.55], 58)(F, a, b), F, B.hard, 0.02) },
  { id: "explain", f0: B.s12, cam: keyed([[B.s12, [-0.72, 0.45, 0.1], [-0.8, 0.32, -1.25], 52], [e0, [-0.88, 0.46, -0.1], [-0.8, 0.33, -1.25], 52], [e1, [-0.55, 0.98, 1.35], [-0.8, 0.6, -1.25], 56], [d0, [-0.92, 0.86, 0.95], [-0.8, 0.58, -1.25], 56], [d1, [-0.4, 0.54, 0.15], [-0.85, 0.32, -1.25], 56], [B.s16, [-0.62, 0.48, -0.05], [-0.85, 0.32, -1.25], 56]]) },
  { id: "xray", f0: B.s16, cam: keyed([[B.s16, [-0.72, 0.52, 0.3], [-0.8, 0.38, -1.25], 52], [x0, [-0.88, 0.46, 0.05], [-0.8, 0.38, -1.25], 52], [x1, [-0.7, 0.9, 1.75], [-0.8, 0.52, -1.25], 58], [B.s17, [-0.92, 0.86, 1.5], [-0.8, 0.52, -1.25], 58]]) },
  { id: "mouth", f0: B.s17, cam: (F) => shake(keyed([[B.s17, [1.08, 0.62, -1.2], [1.35, 0.85, -2.6], 56], [p0, [1.1, 0.68, -1.38], [1.38, 0.92, -2.65], 56], [p1, [0.95, 0.75, -0.55], [1.3, 0.55, -2.4], 64], [B.s19, [0.85, 0.85, -0.25], [1.3, 0.6, -2.3], 64]])(F), F, B.pops, 0.04) },
  { id: "chase", f0: B.s19, cam: drift([0.7, 0.75, 0.95], [0.95, 0.7, 1.0], [2.15, 0.35, -1.3], [2.8, 0.3, -0.7], 66) },
  { id: "splash", f0: B.straight - 4, cam: (F, a, b) => shake(drift([3.75, 0.95, 0.75], [3.85, 0.98, 0.7], [4.55, 0.65, -0.85], [4.65, 0.75, -0.9], 62)(F, a, b), F, B.potEnd + 2, 0.03) },
  { id: "morning", f0: B.s20, cam: drift([5.55, 1.1, 0.45], [5.45, 1.06, 0.35], [4.7, 0.8, -0.9], [4.7, 0.8, -0.9], 56) },
  { id: "end", f0: END0, cam: nestCam(true) },
];
export function shotAt(F: number) {
  let i = 0; for (let k = 0; k < SHOTS.length; k++) if (F >= SHOTS[k].f0) i = k;
  const s = SHOTS[i], end = i + 1 < SHOTS.length ? SHOTS[i + 1].f0 : FRAMES;
  return { id: s.id, index: i, shot: s.cam(F, s.f0, end) };
}
const camXZ = (F: number): XZ => { const p = shotAt(F).shot.pos; return [p[0], p[2]]; };
/** a turn towards the camera, within reach */
const toCam = (F: number, at: XZ, turn: number, max = 1.2) => { let d = towards(at, camXZ(F)) - turn; d = Math.atan2(Math.sin(d), Math.cos(d)); return turn + clamp(d, -max, max); };

// ---------------- walks with planted feet for the kit humans ----------------
type Feet = { footR: Foot; footL: Foot; bob: number };
const FOOT_Y = 0.034;
/** a walk along a path (metres, a pure function of the frame) from f0; the hips arrive at f1 − close and the trailing foot closes up by f1.
 *  Each foot stays planted on the ground until its own step (driven by the distance the hips have walked); the feet start and end side by side.
 *  k = the character's scale (the kit scales him about his feet, so planted world points are written back into his own unscaled space). Feet in D. */
function walker(path: (f: number) => XZ, f0: number, f1: number, L0: number, o: { lift: number; width: number; k?: number; close?: number }) {
  const fe = f1 - (o.close ?? 6), N = Math.max(4, Math.ceil((fe - f0) * 4)), ts: number[] = [], ds: number[] = [], ps: XZ[] = [];
  let d = 0, prev = path(f0); for (let i = 0; i <= N; i++) { const t = f0 + ((fe - f0) * i) / N, p = path(t); d += dist2(p, prev); prev = p; ts.push(t); ds.push(d); ps.push(p); }
  const D = Math.max(1e-6, d), n = Math.max(1, Math.round(D / L0)), L = D / n, k = 1;
  const station = (sd: number): { p: XZ; h: number } => { sd = clamp(sd, 0, D); let i = 1; while (i < N && ds[i] < sd) i++; const u = (sd - ds[i - 1]) / Math.max(1e-9, ds[i] - ds[i - 1]);
    const p = lin2(ps[i - 1], ps[i], clamp(u)), a = ps[Math.max(0, i - 2)], b = ps[Math.min(N, i + 1)]; return { p, h: dist2(a, b) > 1e-6 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : 0 }; };
  const distAt = (t: number) => { const x = clamp((t - f0) / Math.max(1e-6, fe - f0)) * N, i = Math.min(N - 1, Math.floor(x)); return mix(ds[i], ds[i + 1], x - i); };
  const place = (sd: number, side: number): V3 => { const s = station(sd), r: XZ = [-Math.cos(s.h), Math.sin(s.h)]; return [s.p[0] + r[0] * side * o.width, 0, s.p[1] + r[1] * side * o.width]; };
  return (F: number): Feet & { hips: XZ; heading: number } => {
    const dd = distAt(F), hips = path(clamp(F, f0, fe)), hd = station(dd).h;
    const foot = (side: number): { w: V3; h: number; lift: number; q: number } => {
      let from = 0, to = 0, q = 0, sw = false;
      for (let i = side > 0 ? 1 : 2; i <= n; i += 2) { const a = Math.max(0, (i - 2) * L), b = Math.min(D, i * L);
        if (dd >= i * L - 1e-9) { from = to = b; continue; } if (dd > (i - 1) * L) { from = a; to = b; q = (dd - (i - 1) * L) / L; sw = true; } break; }
      const closer = n % 2 === 1 ? -1 : 1;   // the foot that did not take the last step closes up
      if (side === closer && F > fe) { from = (n - 1) * L; to = D; q = clamp((F - fe) / Math.max(1, f1 - fe)); sw = q < 1; if (!sw) from = to = D; }
      const w = sw ? mix3(place(from, side), place(to, side), smooth(q)) : place(to, side);
      return { w, h: station(sw ? mix(from, to, q) : to).h, lift: sw ? Math.sin(Math.PI * q) : 0, q: sw ? q : 0 }; };
    // world feet in D (a scaled character gets them written back into his own space by unscale(), from his real hips)
    const un = (f: { w: V3; h: number; lift: number; q: number }): Foot => ({ p: [f.w[0] / D_SCALE, FOOT_Y + f.lift * o.lift * k, f.w[2] / D_SCALE], heading: f.h, toe: 0.5 * Math.sin(Math.PI * f.q) });
    const R = foot(1), Lf = foot(-1);
    return { footR: un(R), footL: un(Lf), bob: 0.05 * Math.max(R.lift, Lf.lift), hips, heading: hd };
  };
}
/** a sideways shuffle (the lead foot steps out, the other closes up), facing `facing` the whole time */
function shuffle(from: XZ, to: XZ, f0: number, f1: number, facing: number, L0: number, o: { lift: number; width: number }) {
  const D = dist2(from, to), n = Math.max(1, Math.round(D / L0)), r: XZ = [-Math.cos(facing), Math.sin(facing)], dir = (to[0] - from[0]) * r[0] + (to[1] - from[1]) * r[1] > 0 ? 1 : -1;
  return (F: number): Feet & { hips: XZ } => {
    const u = clamp((F - f0) / Math.max(1, f1 - f0)) * n, j = Math.min(n - 1, Math.floor(u)), q = u - j;
    const at = (s: number): XZ => lin2(from, to, clamp(s / n));
    const lead = q < 0.5 ? lin2(at(j), at(j + 1), smooth(q * 2)) : at(j + 1), trail = q < 0.5 ? at(j) : lin2(at(j), at(j + 1), smooth((q - 0.5) * 2));
    const liftL = q < 0.5 ? Math.sin(Math.PI * q * 2) : 0, liftT = q >= 0.5 ? Math.sin(Math.PI * (q - 0.5) * 2) : 0, hips = lin2(from, to, clamp((F - f0) / Math.max(1, f1 - f0)));
    const mk = (c: XZ, side: number, lift: number): Foot => ({ p: [(c[0] + r[0] * side * o.width) / D_SCALE, FOOT_Y + lift * o.lift, (c[1] + r[1] * side * o.width) / D_SCALE], heading: facing, toe: 0.4 * lift });
    const fR = dir > 0 ? mk(lead, 1, liftL) : mk(trail, 1, liftT), fL = dir > 0 ? mk(trail, -1, liftT) : mk(lead, -1, liftL);
    return { footR: fR, footL: fL, bob: 0.04 * Math.max(liftL, liftT), hips };
  };
}

// ---------------- the FARMER ----------------
const FF = FARMER.face;
const F_HAPPY: Face = { ...FF, eyes: "arc", mouth: "smile" };
const F_SHOCK: Face = { ...FF, eyes: "O", mouth: "o", brows: { ang: 0.3, height: 0.1 } };
const F_PUZZLE: Face = { ...FF, eyes: "O", mouth: "wavy", brows: { ang: 0.25, height: 0.06 } };
const F_ANGRY: Face = { ...FF, eyes: "moon", lid: 0.35, mouth: "line", brows: { ang: -0.3, height: -0.01 } };
const F_HUM: Face = { ...FF, eyes: "arc", mouth: "smile", mouthTilt: 0.1 };
/** the farmer's lift of Balloon from her nest: 0 = she sits in the nest, 1 = up at his chest */
export const liftK = (F: number) => (F < B.s2 ? (F < 16 ? 0.55 + 0.45 * ramp(F, 0, 16) : 1) : F >= B.s20 ? ramp(F, B.lifts - 4, B.lifts + 12) : 0);
/** Balloon's body centre while the farmer holds her */
const heldCentre = (k: number): V3 => mix3([NB[0], NB[1] + 0.13, NB[2]], [-1.68, 1.14, -2.6], k);
/** where the farmer stands to take an egg from nest i */
const nestSpot = (i: number): XZ => [NEST.xs[i] - 0.05, -2.28];
/** the egg round: nest 0, Balloon's nest 1, nest 2; frames when his hand reaches in, and when the egg is in the basket */
export const EGG_ROUND = [0, 1, 2].map((i) => { const f0 = B.s2 + 10 + i * 34; return { i, step0: f0 - 12, reach: f0, grab: f0 + 8, drop: f0 + 18 }; });
/** his sideways shuffles from nest to nest (the first one is standing still at nest 0) */
const SHUF = EGG_ROUND.map((e) => shuffle(nestSpot(Math.max(0, e.i - 1)), nestSpot(e.i), e.step0, e.reach - 1, Math.PI, 0.32, { lift: 0.16, width: 0.15 }));
export function farmerPose(F: number): Pose3 | null {
  const breath = 0.012 * Math.sin(F / 19);
  const blink = blinkAt(F, [50, 170, 310, 610, 700, 1800]);
  const stand = (at: XZ, turn: number, handR: V3, handL: V3, face: Face, o: { lean?: [number, number]; head?: Pose3["head"]; dy?: number; feet?: { footR: Foot; footL: Foot }; steps?: { R: number; L: number; liftR?: number; liftL?: number } } = {}) => {
    const p = stance({ at: D2(at), turn, weight: 1, open: 0.04, lean: o.lean, dy: breath + (o.dy ?? 0), feet: o.steps, head: o.head ?? { turn: toCam(F, at, turn, 0.9), tilt: 0.04 },
      handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL, elbowR: dl(turn, 1, -0.4, -0.3), elbowL: dl(turn, -1, -0.4, -0.3), face: { ...face, blink } });
    if (o.feet) { p.footR = o.feet.footR; p.footL = o.feet.footL; } return p; };
  const fwd = (turn: number, a: number): [number, number] => [Math.sin(turn) * a, Math.cos(turn) * a];
  // ---- the hook and the end: lifts Balloon out of her nest; finds a chick under her
  if (F < B.s2 || F >= END0) {
    const at = FARM_NEST, turn = towards(at, [NB[0], NB[2]]) - 0.15, k = liftK(F), c = heldCentre(k), side = local([0, 0, 0], turn, 1, 0, 0);
    const back = local([0, 0, 0], turn, 0, 0, -0.06), hR = toD(add(c, [side[0] * 0.15 + back[0], -0.09, side[2] * 0.15 + back[2]])), hL = toD(add(c, [-side[0] * 0.15 + back[0], -0.09, -side[2] * 0.15 + back[2]]));
    const start = F < B.s2 ? 0 : B.lifts;
    const face = F < B.s2 ? pick(F, [[0, F_HAPPY], [B.laid + 4, F_PUZZLE], [B.chicken2 + 4, F_SHOCK], [B.ran + 4, F_SHOCK]]) : pick(F, [[0, F_HUM], [start + 12, F_HAPPY], [B.egg3 + 4, F_PUZZLE], [B.runs, F_SHOCK]]);
    const look = (F < B.s2 ? F >= B.ran + 2 : F >= B.runs + 2) ? turn + 0.9 : turn - 0.15;
    return stand(at, turn, hR, hL, face, { lean: fwd(turn, 0.22 - 0.12 * k), head: { turn: look, tilt: 0.12 } });
  }
  // ---- the egg round: three nests, an egg from each into the basket on his left arm
  if (F < B.fries - 9) {
    const turn = Math.PI; let at = nestSpot(0), g: Feet | undefined = SHUF[0](F);
    for (const e of EGG_ROUND) if (e.i > 0 && F >= e.step0) { const sh = SHUF[e.i](F); at = sh.hips; g = sh; }
    const hips = local([D2(at)[0], 1.21, D2(at)[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
    let handR = rel([0.45, 0.45, 0.15]), lean: [number, number] = [0, 0];
    for (const e of EGG_ROUND) { if (F < e.reach - 6 || F > e.drop + 6) continue; const egg = toD(add(nestAt(e.i), [0, 0.04, 0.05])), bsk = rel([-0.28, 0.42, 0.4]);
      handR = trackV(F, [[e.reach - 6, rel([0.45, 0.45, 0.15])], [e.reach + 2, egg], [e.grab, egg], [e.drop, bsk], [e.drop + 6, rel([0.45, 0.45, 0.15])]]);
      lean = fwd(turn, 0.25 * ramp(F, e.reach - 6, e.reach) * (1 - ramp(F, e.grab, e.drop))); }
    return stand(at, turn, handR, rel([-0.32, 0.62, 0.38]), pick(F, [[0, F_HUM], [B.egg2, F_HAPPY]]), { lean, feet: g, dy: -(g?.bob ?? 0) });
  }
  // ---- at the pit, frying (seen behind Balloon through the fence)
  if (F < B.tired + 6) { if (F < B.s3) return null; const at: XZ = [5.25, -0.55], turn = towards(at, [PIT.at[0], PIT.at[2]]), hips = local([D2(at)[0], 1.21, D2(at)[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
    return stand(at, turn, rel([0.3, 0.55 + 0.05 * Math.sin(F * 0.4), 0.55]), rel([-0.5, 0.42, 0.1]), F_HUM, { head: { turn: turn - 0.2, tilt: 0.1 } }); }
  // ---- "So she keeps every egg inside": his hand reaches under her, she won't let it in
  if (F >= B.s4 && F < B.s5) {
    const at = FARM_NEST, turn = towards(at, [NB[0], NB[2]]), hips = local([D2(at)[0], 1.21, D2(at)[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
    const poke = toD(add(NB, [0.12, 0.12, 0.12])), tug = ramp(F, B.keeps, B.keeps + 4) * (1 - ramp(F, B.inside - 8, B.inside)) * 0.04 * Math.sin(F * 1.3);
    const handR = trackV(F, [[B.s4, rel([0.4, 0.5, 0.2])], [B.keeps - 4, toD(add(NB, [0.16, 0.16, 0.18]))], [B.keeps + 2, add(poke, [tug, 0, 0])], [B.inside - 6, add(poke, [tug, 0, 0])], [B.inside + 4, rel([0.4, 0.55, 0.3])]]);
    const face = pick(F, [[B.s4, F_HUM], [B.keeps + 4, F_PUZZLE], [B.inside, F_ANGRY]]);
    return stand(at, turn, handR, rel([-0.5, 0.42, 0.1]), face, { lean: fwd(turn, 0.2 * (1 - ramp(F, B.inside - 4, B.inside + 6))) });
  }
  // ---- the empty nest, three mornings; then "No eggs? Then soup," to Balloon's face
  if (F >= B.s7 && F < B.puts - 3) {
    const at = FARM_NEST, nestTurn = towards(at, [NB[0], NB[2]]), balTurn = towards(at, BAL_BELOW);
    const looks = [B.finds + 4, B.another, B.another2];
    let lookK = 0; for (const f of looks) lookK = Math.max(lookK, ramp(F, f - 2, f + 6) * (1 - ramp(F, f + 14, f + 20)));
    const turn = F < B.s8 ? nestTurn : lerpAng(nestTurn, balTurn, ramp(F, B.s8 - 6, B.s8 + 4));
    const st = (a: number, b: number) => { const q = clamp((F - a) / (b - a)); return { g: lerpAng(nestTurn, balTurn, smooth(q)), lift: 0.14 * Math.sin(Math.PI * q) }; };
    const sR = st(B.s8 - 6, B.s8 - 1), sL = st(B.s8 - 1, B.s8 + 4), steps = F >= B.s8 - 6 ? { R: sR.g, L: sL.g, liftR: sR.lift, liftL: sL.lift } : undefined;
    const hips = local([D2(at)[0], 1.21, D2(at)[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
    if (F < B.s8) { const inNest = toD(add(NB, [0.05, 0.05, 0.1])), hand = mix3(rel([0.42, 0.5, 0.2]), inNest, lookK);
      const shrug = F >= B.another2 + 12 ? ramp(F, B.another2 + 12, B.another2 + 18) : 0;
      return stand(at, turn, mix3(hand, rel([0.75, 0.95, 0.3]), shrug), mix3(rel([-0.5, 0.42, 0.1]), rel([-0.75, 0.95, 0.3]), shrug), pick(F, [[B.s7, F_HUM], [B.finds + 6, F_PUZZLE], [B.another2 + 8, F_ANGRY]]),
        { lean: fwd(turn, 0.2 * lookK), head: { turn: lookK > 0.3 ? turn : toCam(F, at, turn, 0.9), tilt: 0.08 } }); }
    const t = talk(F, lineWords("No eggs? Then soup,")), point = ramp(F, B.soup - 4, B.soup + 2);
    const bal = toD([BAL_BELOW[0], 0.5, BAL_BELOW[1]]), handR = mix3(rel([0.45, 0.5, 0.2]), mix3(rel([0.2, 0.9, 0.6]), bal, 0.35), point);
    return stand(at, turn, handR, rel([-0.4, 0.55, 0.15]), { ...F_ANGRY, mouth: t.talking ? "talk" : "line", talk: t.mouth }, { lean: fwd(turn, 0.15 * point), steps, head: { turn: turn - 0.05, tilt: -0.06 } });
  }
  // ---- the giant pot: he carries it in by the bail and hangs it on the tripod
  if (F >= B.puts - 3 && F < B.fire + 4) { const wk = POT_WALK(F), at = wk.hips, turn = towards([5.9, 0.35], [PIT.at[0], PIT.at[2]]), g = wk;
    const bail = potState(F).bail, hR = toD(add(bail, [0.03, 0, 0])), hL = toD(add(bail, [-0.03, 0, 0]));
    const done = ramp(F, B.fire - 4, B.fire + 2), hips = local([D2(at)[0], 1.21, D2(at)[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
    return stand(at, turn, mix3(hR, rel([0.5, 0.45, 0.15]), done), mix3(hL, rel([-0.5, 0.45, 0.15]), done), pick(F, [[0, F_ANGRY], [B.fire, F_HAPPY]]), { feet: g, lean: [0, 0], dy: -g.bob });
  }
  return null;
}

const POT_WALK = walker((f) => trackP(f, [[B.puts - 3, [5.9, 0.35]], [B.giant + 6, [5.32, -0.5]]]), B.puts - 3, B.giant + 12, 0.3, { lift: 0.22, width: 0.08 });

// ---------------- the giant pot ----------------
/** carried in by the farmer (by the bail), then hanging from the tripod over the fire */
export function potState(F: number): { show: boolean; at: V3; bail: V3; boil: number } {
  const top = POT.h + POT.r * 1.05;
  if (F < B.puts - 3) return { show: false, at: POT_AT, bail: add(POT_AT, [0, top, 0]), boil: 0 };
  const carry: V3 = trackV(F, [[B.puts - 3, [5.55, 0.32, 0.05]], [B.giant + 6, [5.0, 0.32, -0.75]], [B.pot + 6, [4.75, POT.y + 0.12, -0.88]], [B.fire - 2, POT_AT]]);
  const at = F < B.fire ? carry : POT_AT, swing = F >= B.fire ? 0.02 * Math.sin((F - B.fire) * 0.35) * Math.exp(-(F - B.fire) / 30) : 0;
  return { show: true, at: [at[0] + swing, at[1], at[2]], bail: add(at, [0, top, 0]), boil: F >= B.fire ? clamp((F - B.fire) / 60) : 0 };
}
/** the fire under the pan (morning) and the pot (from "fire" on); out in the explainer */
export const fireAt = (F: number) => (F >= B.s12 && F < B.s17 ? 0 : F < B.fire - 2 ? (F >= B.s2 && F < B.s4 ? 0.8 : 0.35) : F < B.fire + 6 ? 0.35 + 1.2 * ramp(F, B.fire - 2, B.fire + 2) * (1 - 0.5 * ramp(F, B.fire + 2, B.fire + 6)) : 0.9);
/** the frying pan: the egg drops in on "fries", then sizzles */
export const panAt = (F: number) => ({ show: F >= B.s2 && F < B.s4, k: F < B.fries - 6 ? -0.001 + 0.0 : clamp((F - (B.fries - 6)) / 16), at: PAN_AT });

// ---------------- the FOX ----------------
const FX = FOX.face;
const X_SLY: Face = { ...FX };
const X_HUNGRY: Face = { ...FX, eyes: "moon", lid: 0.35, mouth: "smirk", brows: { ang: -0.25, height: 0 } };
const X_SHOCK: Face = { ...FX, eyes: "ring", mouth: "o", brows: { ang: 0.3, height: 0.1 } };
const X_PANIC: Face = { ...FX, eyes: "O", mouth: "wavy", brows: { ang: 0.3, height: 0.08 } };
const X_SOGGY: Face = { ...FX, eyes: "line", mouth: "wavy", brows: { ang: 0.2, height: 0.0 } };
const FOX_LOOM: XZ = [1.5, -3.02];
/** the kit scales the fox about his feet: for hips at world height hipsW (m) with the legs folded to legD (D, unscaled), the stance dy and the feet height (D) */
const foxVert = (hipsW: number, legD: number) => { const k = FOX.style.size ?? 1, footY = hipsW / D_SCALE - k * legD; return { dy: footY + legD - 1.21, footY }; };
const KF = FOX.style.size ?? 1;
/** night one: from beyond the fence, crouched through the hollow, the stalk to Balloon (a slow walk with planted feet) */
const FOX_IN = walker((f) => trackP(f, [[B.s9, [4.3, -0.25]], [B.under - 4, [3.45, -0.45]], [B.fence + 6, [2.55, -0.62]], [B.s10 + 30, [2.3, -1.25]], [B.s11 + 10, [2.0, -1.9]], [B.nothing, [1.86, -2.6]], [B.happens + 4, FOX_LOOM]].map(([t, p]) => [t, p] as Key<XZ>)), B.s9, B.happens + 10, 0.22, { lift: 0.2, width: 0.07, k: KF });
/** night two: the run to the hollow, under the fence, on to the pit (the leap starts at the end) */
const FOX_RUN2 = walker((f) => trackLin(f, [[B.s19 + 4, FOX_LOOM], [B.under2 - 2, [2.55, -0.62]], [B.under2 + 10, [3.45, -0.5]], [B.into - 2, [4.05, -0.72]]]), B.s19 + 4, B.into + 4, 0.4, { lift: 0.3, width: 0.07, k: KF, close: 6 });
export type FoxState = { pose: Pose3; jaw: number; tail: number; soggy: number } | null;
/** his run from beside Balloon to the hollow, under the fence, to the pit; the dive into the pot */
const FOX_RUN: Key<XZ>[] = [[0, FOX_LOOM], [0, FOX_LOOM], [0, [2.4, -1.4]], [0, HOLLOW], [0, [3.6, -0.6]], [0, [4.2, -0.8]]];
export function foxAt(F: number): FoxState {
  const S = FOX.style.size ?? 1, blink = blinkAt(F, [800, 900, 1000, 1560]);
  const pose = (at: XZ, turn: number, o: { dy?: number; lean?: [number, number]; face: Face; hands?: [V3, V3]; feet?: { footR: Foot; footL: Foot }; head?: Pose3["head"] }) => {
    const hips = local([D2(at)[0], 1.21 + (o.dy ?? 0), D2(at)[1]], turn, 0.1, 0, 0), rel = (r: V3) => local(hips, turn, ...r);
    const [hR, hL] = o.hands ?? [rel([0.42, 0.5, 0.3]), rel([-0.42, 0.5, 0.3])];
    const p = stance({ at: D2(at), turn, weight: 1, open: 0.05, lean: o.lean, dy: o.dy, head: o.head ?? { turn: toCam(F, at, turn, 1.0), tilt: 0.05 }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: hR, handLAt: hL,
      elbowR: dl(turn, 1, -0.4, -0.3), elbowL: dl(turn, -1, -0.4, -0.3), face: { ...o.face, blink } });
    if (o.feet) { const un = (f: Foot): Foot => ({ ...f, p: [p.hips[0] + (f.p[0] - p.hips[0]) / S, f.p[1] / S, p.hips[2] + (f.p[2] - p.hips[2]) / S] }); p.footR = un(o.feet.footR); p.footL = un(o.feet.footL); } return { p, rel }; };
  const fwd = (turn: number, a: number): [number, number] => [Math.sin(turn) * a, Math.cos(turn) * a];
  void S; void FOX_RUN; void dist2;
  // night one: in under the fence (crouched), then the stalk to Balloon
  if (F >= B.s9 && F < B.s12) {
    const wk = FOX_IN(F), at = wk.hips, moving = F < B.happens + 10, turn = lerpAng(wk.heading, towards(FOX_LOOM, BAL_NIGHT), ramp(F, B.happens + 4, B.happens + 14));
    const crouch = F < B.fence + 10 ? 1 : 1 - ramp(F, B.fence + 10, B.fence + 24), tip = F >= B.s10 + 30 ? 0.4 : 0;
    const g = wk; void moving;
    const loom = ramp(F, B.nothing, B.happens + 10), lean = fwd(turn, 0.75 * crouch + 0.15 * tip + 0.35 * loom);
    const face = F < B.nothing ? (crouch > 0.5 ? X_SLY : X_HUNGRY) : X_HUNGRY;
    const { p, rel } = pose(at, turn, { dy: -0.38 * crouch - 0.05 * loom - g.bob, lean, face, feet: g, head: { turn: F < B.s11 ? toCam(F, at, turn, 0.6) : turn - 0.2, tilt: 0.1 } });
    if (tip > 0) { p.handR = rel([0.32, 0.75, 0.5]); p.handL = rel([-0.32, 0.75, 0.5]); }   // tiptoe paws up
    if (crouch > 0.3) { p.handR = rel([0.3, 0.1, 0.8]); p.handL = rel([-0.3, 0.1, 0.8]); }
    return { pose: p, jaw: 0.15 * loom, tail: Math.sin(F * 0.2), soggy: 0 };
  }
  // night two: the mouth, the pop, the chase, the pot
  if (F >= B.s17 && F < B.s20) {
    if (F < B.s19 + 4) { const turn = towards(FOX_LOOM, BAL_NIGHT), jaw = ramp(F, B.opens, B.mouth + 6) * (1 - ramp(F, B.pops - 2, B.pops + 2)), recoil = ramp(F, B.pops, B.pops + 5);
      const face = F < B.pops ? X_HUNGRY : X_SHOCK, lean = fwd(turn, 0.45 * (1 - recoil) - 0.25 * recoil);
      const { p, rel } = pose(FOX_LOOM, turn, { lean, face, dy: -0.05 + 0.1 * recoil, head: { turn: turn - 0.25, tilt: 0.12 - 0.2 * jaw } });
      if (F >= B.pops) { p.handR = rel([0.45, 1.25, 0.25]); p.handL = rel([-0.45, 1.25, 0.25]); } else { p.handR = rel([0.42, 0.75, 0.5]); p.handL = rel([-0.42, 0.75, 0.5]); }
      return { pose: p, jaw: Math.max(jaw, F >= B.pops && F < B.pops + 30 ? 0.5 : 0), tail: recoil, soggy: 0 }; }
    // the run: to the hollow, under, to the pit, the leap
    if (F < B.into - 2) { const g = FOX_RUN2(F), at = g.hips, turn = g.heading, under = Math.max(0, 1 - Math.abs(F - (B.under2 + 4)) / 8);
      const { p, rel } = pose(at, turn, { lean: fwd(turn, 0.3 + 0.6 * under), dy: -0.08 - 0.4 * under - g.bob, face: X_PANIC, feet: g, head: { turn: turn + 2.6, tilt: 0.1 } });
      p.handR = rel([0.45, 1.0 - 0.6 * under, 0.2 + 0.4 * under]); p.handL = rel([-0.45, 1.05 - 0.6 * under, 0.2 + 0.4 * under]);
      return { pose: p, jaw: 0.4, tail: Math.sin(F * 0.6), soggy: 0 }; }
    // the leap into the pot: hips fly on an arc, then he is sunk in the soup to the chin
    const u = clamp((F - (B.into - 2)) / (B.potEnd - (B.into - 2))), from: XZ = [4.05, -0.72], to: XZ = [POT_AT[0], POT_AT[2]], at = lin2(from, to, smooth(u));
    const turn = towards(from, to), inPot = F >= B.potEnd, k = FOX.style.size ?? 1;
    // hips height in metres (world): an arc up, then down into the pot (the kit scales him about his feet, so the hips sit at k·0.6 m when standing)
    const bob = inPot ? 0.03 * Math.sin((F - B.potEnd) * 0.5) * Math.exp(-(F - B.potEnd) / 20) : 0;
    const hipsW = inPot ? POT.y + 0.1 + bob : 0.6 * k + 0.55 * Math.sin(Math.PI * u) - (u > 0.6 ? (u - 0.6) / 0.4 * (0.6 * k - POT.y - 0.1) : 0);
    const v = foxVert(hipsW, inPot ? 0.175 : 0.9 - 0.5 * u);
    const { p, rel } = pose(at, inPot ? Math.PI * 0.15 : turn, { dy: v.dy, lean: inPot ? [0, 0] : fwd(turn, 0.5), face: inPot ? X_SHOCK : X_PANIC });
    p.footR.p = [p.footR.p[0], v.footY, p.footR.p[2]]; p.footL.p = [p.footL.p[0], v.footY, p.footL.p[2]];
    if (inPot) { p.handR = rel([0.55, 1.15, 0.25]); p.handL = rel([-0.55, 1.15, 0.25]); }
    else { p.handR = rel([0.4, 1.6, 0.3]); p.handL = rel([-0.4, 1.6, 0.3]); }
    return { pose: p, jaw: inPot ? 0.6 : 0.5, tail: 0, soggy: 0 };
  }
  // the next morning: soggy in the pot
  if (F >= B.s20 && F < END0) { const turn = Math.PI * 0.15, v = foxVert(POT.y + 0.08, 0.175);
    const { p, rel } = pose([POT_AT[0], POT_AT[2]], turn, { dy: v.dy, face: X_SOGGY, head: { turn: turn, tilt: -0.15 } });
    p.handR = rel([0.6, 1.12, 0.2]); p.handL = rel([-0.6, 1.12, 0.2]); p.footR.p = [p.footR.p[0], v.footY, p.footR.p[2]]; p.footL.p = [p.footL.p[0], v.footY, p.footL.p[2]];
    return { pose: p, jaw: 0, tail: 0, soggy: 1 }; }
  return null;
}

// ---------------- the BIRDS ----------------
export type BirdId = "balloon" | "white" | "black" | "speck" | "nestChick" | "xChick" | `c${number}`;
const hide = (): BirdPose => ({ at: [0, 0], turn: 0, hidden: true });
const sitNest = (i: number, F: number, o: Partial<BirdPose> = {}): BirdPose => ({ at: [NEST.xs[i], NEST_Z + 0.02], y: NEST.y + 0.03, turn: 0.15 * Math.sin(i * 2), sit: 1, eyes: "open", blink: blinkAt(F, [i * 37 + 20, i * 41 + 150, i * 29 + 300]), ...o });
const birdBlink = (F: number, seed: number) => blinkAt(F, [seed % 50 + 10, seed % 70 + 90, seed % 60 + 200, seed % 80 + 330, seed % 90 + 480, 640 + seed % 40, 900 + seed % 50, 1100 + seed % 60, 1300 + seed % 45, 1500 + seed % 70, 1700 + seed % 30, 1820 + seed % 30]);
/** how round Balloon is (0 = a normal hen, 0.78 = the balloon) */
export const roundAt = (F: number) => { if (F < B.s4) return 0; if (F < B.s6) return 0.08 * ramp(F, B.inside - 4, B.inside + 4) + 0.08 * ramp(F, B.s5, B.balloon);
  if (F < B.pops) return 0.16 + 0.62 * ramp(F, B.s6 + 4, B.wool + 6);
  if (F >= B.s20) return 0;
  // the pop: a squash and a flash; then she deflates one chick at a time
  const n = CHICK_T.filter((t) => F >= t).length; return F < CHICK_T[0] ? 0.78 + 0.08 * Math.sin((F - B.pops) * 2.2) : 0.78 * (1 - n / 12) + 0.03 * Math.sin(F * 1.7) * (n < 12 ? 1 : 0); };
/** the twelve chicks shoot out of her (launch frames), like popcorn */
export const CHICK_T = Array.from({ length: 12 }, (_, i) => B.pops + 6 + Math.round(i * ((B.popcorn + 6 - (B.pops + 6)) / 11)));
const chickLand = (i: number): XZ => { const a = -2.4 + i * 0.42, r = 0.55 + 0.25 * ((i * 7) % 3) / 2; return [BAL_NIGHT[0] + Math.sin(a) * r, BAL_NIGHT[1] + 0.35 + Math.cos(a) * r * 0.8]; };
const chickPit = (i: number): XZ => { const a = i * 0.52 + 0.3, r = 0.65 + 0.08 * (i % 3); return [PIT.at[0] + Math.sin(a) * r, PIT.at[2] + 0.1 + Math.cos(a) * r * 0.9]; };

export function birdsAt(F: number): Record<string, BirdPose> {
  const out: Record<string, BirdPose> = {};
  const night = nightAt(F) > 0.5;
  // ---------------- BALLOON ----------------
  const R = roundAt(F), bb = birdBlink(F, 7);
  out.balloon = ((): BirdPose => {
    if (F < B.s2 || F >= END0) { const k = liftK(F), c = heldCentre(k), r1 = 0.14 * (1 + 1.35 * R) ;
      const flap = k > 0.6 ? 0.4 + 0.3 * Math.sin(F * 1.4) : 0, smug = F >= (F < B.s2 ? B.chicken2 : B.egg3);
      return { at: [c[0], c[2]], y: c[1] - r1 * 0.92, sit: 1, turn: 0.55, wings: [flap * 0.5, flap * 0.5], eyes: smug ? "happy" : "open", blink: bb, head: { turn: smug ? 0.2 : -0.3, tilt: 0.1 } }; }
    if (F < B.fries - 9) { const e = EGG_ROUND[1], lean = ramp(F, e.reach - 4, e.reach + 2) * (1 - ramp(F, e.drop, e.drop + 6));
      return sitNest(1, F, { round: 0, roll: -0.35 * lean, eyes: F >= e.grab ? "sad" : "open", head: { turn: F >= e.grab && F < e.drop + 30 ? -0.7 : 0.2 }, blink: bb }); }
    if (F < B.s3) return hide();
    if (F < B.s4) { // at the fence, watching the frying pan: sad, then cross
      const turn = towards(BAL_FENCE, [PIT.at[0], PIT.at[2]]);
      const eyes: BirdEyes = F < B.frying ? "sad" : "angry";
      return { at: BAL_FENCE, turn, eyes, blink: bb, head: { turn: 0.25 * Math.sin(F * 0.05), tilt: F < B.frying ? -0.15 : 0.05 }, beak: F >= B.babies && F < B.babies + 6 ? 0.6 : 0 }; }
    if (F < B.s5) { const clamp1 = ramp(F, B.keeps, B.keeps + 3), puff = ramp(F, B.inside - 2, B.inside + 4);
      return sitNest(1, F, { round: R, squash: 1 - 0.12 * clamp1 + 0.04 * Math.sin(F * 1.1) * clamp1, eyes: F >= B.inside + 4 ? "happy" : clamp1 > 0.5 ? "closed" : "open", wings: [-0.15 * clamp1, -0.15 * clamp1], head: { turn: 0.3 * Math.sin(F * 0.6) * clamp1 * (1 - puff), tilt: 0.1 * puff }, blink: bb }); }
    if (F < B.s7) { // laughed at, then swelling day by day
      const sad = F < B.s6, wob = F >= B.wool - 4 && F < B.sticks + 10 ? Math.sin((F - B.wool) * 0.45) : 0, legs = F >= B.two - 4;
      return { at: BAL_GROUND, turn: 0.05, round: R, eyes: sad ? (F >= B.balloon ? "sad" : "open") : F >= B.grows + 6 ? "wide" : "open", blink: bb, roll: 0.12 * wob, walk: legs ? { phase: F * 0.5, amp: 0.6 } : undefined,
        head: { turn: sad ? 0.5 * Math.sin((F - B.s5) * 0.12) : 0, tilt: sad ? -0.12 : 0.08 }, squash: 1 + 0.04 * wob }; }
    if (F < B.puts - 3) { // beside the nests, whistling innocently; then told off
      const told = F >= B.s8, beak = F >= B.s7 && !told ? 0.35 + 0.2 * Math.sin(F * 0.9) : 0;
      return { at: BAL_BELOW, turn: told ? towards(BAL_BELOW, FARM_NEST) : 0.5, round: R, sit: 0.0, eyes: told ? (F >= B.soup ? "wide" : "sad") : "happy", beak, blink: bb, head: { turn: told ? 0 : -0.6 + 0.2 * Math.sin(F * 0.1), tilt: told ? -0.1 : 0.2 } }; }
    if (F < B.s9) { // the gulp
            const g = ramp(F, B.fire + 10, B.fire + 14) * (1 - ramp(F, B.fire + 16, B.fire + 20));
      return { at: BAL_BELOW, turn: 0.1, round: R, eyes: "wide", head: { dy: -0.03 * g, tilt: 0.05 }, squash: 1 - 0.06 * g, blink: 0 }; }
    if (F < B.s12) { // night one: can't jump, sits down hard, eyes shut, nothing
      const hop = F >= B.jump - 6 && F < B.jump + 8 ? Math.sin(Math.PI * (F - (B.jump - 6)) / 14) * 0.05 : 0, flap = F >= B.but && F < B.jump + 8 ? 0.5 + 0.5 * Math.sin(F * 2.2) : 0;
      const sit = ramp(F, B.sits, B.hard + 2), land = F >= B.hard ? Math.exp(-(F - B.hard) / 4) * Math.cos((F - B.hard) * 1.2) : 0;
      const strain = F >= B.closes && F < B.happens + 20 ? 0.03 * Math.sin(F * 2.5) : 0;
      const eyes: BirdEyes = F >= B.closes ? "closed" : F >= B.cant ? "sad" : F >= B.s10 + 10 ? "wide" : "open";
      return { at: BAL_NIGHT, turn: 0.1, round: R, fly: hop, sit, squash: 1 - 0.18 * land + strain, wings: [flap * 0.45, flap * 0.45], eyes, blink: F >= B.closes ? 0 : bb, head: { turn: F < B.s11 ? 0.6 : 0, tilt: F >= B.closes ? -0.05 : 0.1 } }; }
    if (F < B.s17) return hide();
    if (F < B.s20) { // night two: the mouth over her, the pop, chicks shoot out of her
      const popped = F >= B.pops, sq = F >= B.pops - 2 && F < B.pops + 6 ? (F < B.pops ? 1.12 : 1 - 0.25 * Math.exp(-(F - B.pops) / 2)) : 1;
      const eyes: BirdEyes = F < B.pops ? "closed" : F < CHICK_T[11] + 6 ? "dizzy" : "happy";
      const at: XZ = F >= B.s19 ? trackP(F, [[B.s19, BAL_NIGHT], [B.straight, [1.9, -1.4]]]) : BAL_NIGHT;
      const walk = F >= B.s19 && F < B.straight ? { phase: F * 0.8, amp: 1 } : undefined;
      return { at, turn: F >= B.s19 ? towards(BAL_NIGHT, [2.6, -0.6]) : 0.1, round: R, sit: popped ? 1 - ramp(F, CHICK_T[11], CHICK_T[11] + 6) : 1, squash: sq, eyes, blink: 0, walk, wings: F >= B.s19 ? [0.6 + 0.3 * Math.sin(F * 1.5), 0.6 + 0.3 * Math.sin(F * 1.5)] : [0, 0], head: { tilt: popped ? 0.15 * Math.sin(F * 0.5) : -0.05 } }; }
    return hide();
  })();
  // ---------------- the three other hens ----------------
  const HENS: [string, number][] = [["white", 0], ["black", 2], ["speck", 1]];
  for (const [id, n] of HENS) out[id] = ((): BirdPose => {
    const sb = birdBlink(F, n * 13 + 3);
    if (F < B.s2) return id === "speck" ? hide() : sitNest(n, F, { blink: sb, head: { turn: n === 0 ? 0.8 : -0.8 }, eyes: F >= B.ran ? "wide" : "open" });
    if (F < B.fries - 9) { if (id === "speck") return hide(); const e = EGG_ROUND[n], lean = ramp(F, e.reach - 4, e.reach + 2) * (1 - ramp(F, e.drop, e.drop + 6));
      return sitNest(n, F, { roll: (n === 0 ? 0.35 : -0.35) * lean, eyes: lean > 0.3 ? "angry" : "open", blink: sb }); }
    if (F < B.s4) return hide();
    if (F < B.s5) return id === "speck" ? hide() : sitNest(n, F, { blink: sb, head: { turn: n === 0 ? 0.9 : -0.9 } });
    if (F < B.s6) { // laughing round her
      const at: XZ = ([[-1.12, -1.55], [-0.1, -1.6], [-0.6, -1.98]] as XZ[])[HENS.findIndex((h) => h[0] === id)];
      const laugh = F >= B.laugh - 2, rock = laugh ? Math.sin((F + n * 4) * 0.9) : 0;
      return { at, turn: towards(at, BAL_GROUND) + (laugh ? 0.3 * rock : 0), eyes: laugh ? "happy" : "open", beak: laugh ? 0.5 + 0.5 * Math.abs(rock) : 0, lean: laugh ? -0.15 + 0.12 * rock : 0, wings: laugh ? [0.3 + 0.3 * Math.abs(rock), 0.3 + 0.3 * Math.abs(rock)] : [0, 0], blink: sb, head: { tilt: 0.25 * rock } }; }
    if (F < B.s7) return hide();
    if (F < B.s9) return id === "speck" ? hide() : sitNest(n, F, { blink: sb, head: { turn: n === 0 ? 0.6 : -0.6 }, eyes: F >= B.s8 ? "wide" : "open" });
    if (F < B.s12) { // flap up to the roost
      const slot = [0.6, 1.95, 1.62][HENS.findIndex((h) => h[0] === id)], ground: XZ = [slot - 0.2, -2.35 - 0.12 * n], t0 = B.flap + n * 5, t1 = t0 + 22, u = clamp((F - t0) / (t1 - t0));
      const at = lin2(ground, [slot, ROOST.z], smooth(u)), on = u >= 1, flying = u > 0 && u < 1;
      const y = on ? ROOST.y + 0.02 : 0, fly = flying ? (ROOST.y + 0.02) * smooth(u) + 0.25 * Math.sin(Math.PI * u) : 0;
      return { at, y, fly, turn: on ? 0.25 * (n - 1) : towards(ground, [slot, ROOST.z]), wings: flying ? [0.5 + 0.5 * Math.sin(F * 2.6), 0.5 + 0.5 * Math.sin(F * 2.6)] : [0, 0],
        eyes: F >= B.s11 ? (F >= B.nothing + 10 ? "wide" : "open") : "open", blink: sb, head: { turn: on ? -0.3 + 0.1 * n : 0, tilt: 0.1 } }; }
    if (F < B.s17) { if (id !== "white") return hide();   // the explainer hen
      if (F < B.s13) { const at = STAGE; return { at, turn: 0.15, eyes: "open", head: { tilt: 0.25 * ramp(F, B.why, B.why + 6) }, blink: sb }; }
      if (F < B.s15) return hide();
      if (F < B.s16) { const go = ramp(F, B.walks, B.light + 4), at: XZ = lin2(STAGE, [STAGE[0] + 0.85, STAGE[1] + 0.15], go), lay = ramp(F, B.day1 + 4, B.day1 + 10);
        return { at, turn: go > 0 ? 1.4 : 0.15, eyes: go > 0 ? "happy" : lay > 0.5 ? "closed" : "open", sit: go > 0 ? 0 : 0.5 * lay * (1 - ramp(F, B.day1 + 12, B.walks)), squash: 1 - 0.1 * lay * (1 - ramp(F, B.day1 + 12, B.walks)), walk: go > 0 && go < 1 ? { phase: F * 0.9, amp: 1 } : undefined, fly: go > 0 && go < 1 ? 0.03 * Math.abs(Math.sin(F * 0.45)) : 0, blink: sb }; }
      // on the balance, left pan (Scene puts her y on the pan)
      return { at: [STAGE[0] - 0.58, STAGE[1]], turn: 0.3, eyes: F >= B.quarter ? "happy" : "open", blink: sb, head: { turn: 0.4 } }; }
    if (F < B.s20) { // night two: on the roost, then they cheer
      const slot = [0.6, 1.95, 1.62][HENS.findIndex((h) => h[0] === id)], cheer = F >= B.s19 ? Math.abs(Math.sin(F * 0.6 + n)) : 0;
      return { at: [slot, ROOST.z], y: ROOST.y + 0.02, turn: 0.25 * (n - 1), eyes: F >= B.pops ? "happy" : "wide", wings: [0.4 * cheer, 0.4 * cheer], beak: cheer * 0.7, blink: sb, head: { turn: -0.2 } }; }
    return id === "speck" ? hide() : sitNest(n, F, { blink: sb, head: { turn: n === 0 ? 0.8 : -0.8 }, eyes: F >= B.runs ? "wide" : "open" });
  })();
  // ---------------- the chick in the nest (the hook and the end) ----------------
  out.nestChick = ((): BirdPose => {
    const run0 = F < B.s2 ? B.ran - 4 : F >= END0 ? B.runs - 6 : -1; if (run0 < 0) return hide();
    const k = liftK(F); if (k < 0.15) return hide();
    const peep = F < B.s2 ? (F >= B.chicken2 && F < B.chicken2 + 8 ? 1 : 0) : (F >= B.egg3 && F < B.egg3 + 8 ? 1 : 0);
    if (F < run0) return { at: [NB[0], NB[2] + 0.02], y: NB[1], turn: 0.6, eyes: "wide", beak: peep, blink: birdBlink(F, 3), head: { turn: 0.2, tilt: 0.1 * Math.sin(F * 0.3) } };
    // hop out of the nest, drop to the ground, run off to the right of the frame
    const u = F - run0, jumpT = 10, hop = clamp(u / jumpT), start: XZ = [NB[0], NB[2] + 0.02], lip: XZ = [NB[0] + 0.15, NB[2] + 0.3], away: XZ = [0.1, -2.25];
    if (u < jumpT) { const at = lin2(start, lip, hop); return { at, y: NB[1], fly: 0.12 * Math.sin(Math.PI * hop), turn: towards(start, lip), eyes: "wide", wings: [0.8, 0.8], blink: 0 }; }
    const v = u - jumpT, fall = clamp(v / 7), yy = NB[1] * (1 - fall * fall), at = lin2(lip, away, clamp(v / 36));
    return { at, y: 0, fly: Math.max(0, yy), turn: towards(lip, away), eyes: "wide", wings: [0.7 + 0.3 * Math.sin(F * 2), 0.7 + 0.3 * Math.sin(F * 2)], walk: { phase: F * 1.6, amp: v > 7 ? 1 : 0 }, blink: 0 };
  })();
  // ---------------- the x-ray chick (explainer: grows inside an egg for 21 days) ----------------
  out.xChick = F >= B.s16 && F < B.twelve - 6 ? { at: [STAGE[0], STAGE[1]], y: 0.06, turn: 0.2, sit: 1, eyes: "closed", blink: 0 } : hide();
  // ---------------- the twelve chicks ----------------
  for (let i = 0; i < 12; i++) out[`c${i}`] = ((): BirdPose => {
    const cb = birdBlink(F, i * 11 + 5);
    if (F >= B.twelve - 6 && F < B.s17) { // the explainer balance: they pop onto the right pan one by one
      const t = B.twelve + i * 2; if (F < t) return hide(); const a = i * 2.39, r = 0.05 + 0.16 * Math.sqrt(i / 12);
      return { at: [STAGE[0] + 0.58 + Math.cos(a) * r, STAGE[1] + Math.sin(a) * r * 0.8], turn: 0.4 * Math.sin(i), eyes: F >= B.quarter ? "happy" : "wide", blink: cb, fly: 0.05 * Math.max(0, 1 - (F - t) / 5) }; }
    if (F >= B.s17 && F < B.s20) {
      const t = CHICK_T[i]; if (F < t) return hide();
      const land = chickLand(i), from = BAL_NIGHT, u = clamp((F - t) / 14);
      if (u < 1) { const at = lin2(from, land, u); return { at, fly: 0.35 + 0.9 * Math.sin(Math.PI * u) * (1 - 0.3 * (i % 2)) - 0.35 * u, turn: towards(from, land) + F * 0.4, eyes: "wide", wings: [1, 1], blink: 0 }; }
      if (F < B.s19 + 4 + i) return { at: land, turn: towards(land, FOX_LOOM), eyes: "angry", blink: cb, fly: Math.max(0, 0.04 * Math.sin((F - t) * 0.6)), beak: F >= B.s19 - 10 ? 0.6 : 0 };
      // the chase: to the hollow, under the fence, round the pit
      const c0 = B.s19 + 4 + i, path: Key<XZ>[] = [[c0, land], [B.under2 + 10 + i, HOLLOW], [B.into + 6 + i, [3.6, -0.55]], [B.potEnd + 10 + i, chickPit(i)]];
      const at = trackP(F, path), nx = trackP(F + 1, path), moving = dist2(at, nx) > 0.001;
      return { at, turn: moving ? towards(at, nx) : towards(at, [PIT.at[0], PIT.at[2]]), eyes: F >= B.potEnd ? "happy" : "angry", walk: moving ? { phase: F * 1.7 + i, amp: 1 } : undefined, wings: F >= B.potEnd ? [0.8 * Math.abs(Math.sin(F * 0.7 + i)), 0.8 * Math.abs(Math.sin(F * 0.7 + i))] : [0.3, 0.3], blink: cb, beak: F >= B.potEnd ? Math.abs(Math.sin(F * 0.5 + i)) : 0.5 }; }
    if (F >= B.s20 && F < END0) { const at = chickPit(i); return { at, turn: towards(at, [PIT.at[0], PIT.at[2]]), sit: 1, eyes: "closed", blink: 0, head: { tilt: 0.3 * Math.sin(i) } }; }   // asleep round the pot
    return hide();
  })();
  void night;
  return out;
}

// ---------------- the explainer props ----------------
export const explainAt = (F: number) => {
  const on = F >= B.s12 && F < B.s17;
  const q = (f: number, d = 8) => clamp((F - f) / d);
  return {
    on,
    qMark: F >= B.why - 2 && F < B.s13 ? q(B.why - 2) : 0,
    bigEgg: F >= B.s13 && F < B.s15, open: ramp(F, B.lunch - 2, B.box + 4), food: F >= B.food - 2 ? 1 : 0, water: F >= B.water - 2 ? 1 : 0, air: ramp(F, B.tiny, B.air),
    lFood: F >= B.food - 2 && F < B.s15 ? q(B.food - 2) : 0, lWater: F >= B.water - 2 && F < B.s15 ? q(B.water - 2) : 0, lAir: F >= B.air - 2 && F < B.s15 ? q(B.air - 2) : 0,
    lBox: F >= B.lunch - 2 && F < B.s14 ? q(B.lunch - 2) : 0,
    laid: F >= B.day1 + 8 && F < B.s16, lDay1: F >= B.one - 2 && F < B.s16 ? q(B.one - 2) : 0,
    xray: F >= B.s16 && F < B.twelve - 6, grow: ramp(F, B.chick, B.grow + 8), day: Math.max(1, Math.min(21, 1 + Math.floor(20 * clamp((F - B.twentyone) / (B.grow + 6 - B.twentyone))))), lDays: F >= B.chick && F < B.twelve - 6 ? q(B.chick) : 0,
    balance: F >= B.twelve - 6 && F < B.s17, tilt: 0.32 - 0.08 * clamp((F - B.twelve) / 24), lQuarter: F >= B.quarter - 2 ? q(B.quarter - 2) : 0, lKg: F >= B.weigh - 2 ? q(B.weigh - 2) : 0,
  };
};

// ---------------- effects ----------------
export const fx = (F: number) => ({
  pop: F >= B.pops - 1 ? F - (B.pops - 1) : -1,
  chickPops: CHICK_T.map((t) => F - t),
  dust: F >= B.hard ? F - B.hard : -1,
  splash: F >= B.potEnd ? F - B.potEnd : -1,
  sweat: F >= B.fire + 6 && F < B.s9 ? F - (B.fire + 6) : F >= B.cant && F < B.s11 ? F - B.cant : -1,
  feathers: F >= B.pops ? F - B.pops : -1,
  steam: (F >= B.fire && F < B.s12) || (F >= B.s17) ? 1 : 0,
  eggGrab: EGG_ROUND,
});

// ---------------- who is on ----------------
export type CastEntry = { id: string; member: CastMember };
export const CAST_STORY: CastEntry[] = [{ id: "farmer", member: FARMER }, { id: "fox", member: FOX }];
export { BAL_NIGHT, STAGE, NB, HOLLOW, FARM_NEST, PAN_AT, POT_AT };
