// Future sight (pirate) · THE STORY: shots, acting, the chain, the strike and the explainer as PURE functions of the frame.
// Every beat is a word of the voice (words.ts). Deck metres (layout.ts: x bow, y up from the planks, z starboard);
// poses in D (head widths) in the characters' group on the deck: D = m / D_SCALE. Shots marked `world` use the sea's metres.
import * as THREE from "three";
import { local, solvePose, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { talk, blinkAt, ramp, mix, mix3, smooth, clamp } from "../../kit/character/motion";
import { BOY, CAPTAIN, CREW_A, CREW_B, type CastMember } from "./cast";
import { stance, climb, sized, onMast, mastR, HAND_R, dl, toD } from "./acting";
import { D_SCALE, FRAMES, MAST_AT, type Shot, type Flash } from "./layout";
import { cue, S, lineWords } from "./words";

// ---------------- tools ----------------
type Key<T> = [number, T];
const seg = <T,>(f: number, k: Key<T>[], lerp: (a: T, b: T, t: number) => T): T => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) if (f < k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], smooth((f - k[i][0]) / Math.max(1e-6, k[i + 1][0] - k[i][0])));
  return k[k.length - 1][1]; };
export const trackV = (f: number, k: Key<V3>[]) => seg(f, k, mix3);
export const trackN = (f: number, k: Key<number>[]) => seg(f, k, mix);
export const pick = <T,>(f: number, k: Key<T>[]): T => { let v = k[0][1]; for (const [t, x] of k) if (f >= t) v = x; return v; };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const D2 = (m: [number, number]): [number, number] => [m[0] / D_SCALE, m[1] / D_SCALE];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const lin = (F: number, a: number, b: number) => clamp((F - a) / (b - a));
/** a point at fraction u (by length) along a polyline */
export const polyAt = (pts: V3[], u: number): V3 => {
  const L: number[] = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const t = clamp(u) * L[L.length - 1]; for (let i = 1; i < pts.length; i++) if (t <= L[i]) return mix3(pts[i - 1], pts[i], (t - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]));
  return pts[pts.length - 1]; };
/** the polyline cut at fraction u of its length */
export const polyCut = (pts: V3[], u: number): V3[] => {
  const L: number[] = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const t = clamp(u) * L[L.length - 1], out: V3[] = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (t >= L[i]) { out.push(pts[i]); continue; } out.push(mix3(pts[i - 1], pts[i], (t - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]))); break; }
  return out; };

// ---------------- beats: every one is a word ----------------
export const B = {
  shouted: cue("shouted"), thunderclap: cue("thunderclap"), crew: cue("crew"), wizard: cue("wizard"),
  s2: S(2), pirate: cue("pirate"), boy: cue("boy"), never: cue("never"), waves: cue("waves"),
  s3: S(3), stared: cue("stared"), sky: cue("sky"),
  s4: S(4), flash: cue("flash"), finger: cue("finger"), counts: cue("counts"), five: cue("five", 2),
  s5: S(5), boom: cue("Boom"), says: cue("says"), whole: cue("whole"), shakes: cue("shakes"), drum: cue("drum"),
  s6: S(6), captain: cue("captain"), laughs: cue("laughs"), slaps: cue("slaps"), knee: cue("knee"), calls: cue("calls"), little: cue("Little"),
  s7: S(7), flash2: cue("flash", 2), counts2: cue("counts", 2), three: cue("three"), then: cue("then", 2), two: cue("two"),
  s8: S(8), grabs: cue("grabs"), copperUp: cue("copper") + 2, chain: cue("chain"), climbs: cue("climbs"), mast: cue("mast"), rain: cue("rain"), hooks: cue("hooks"), top: cue("top"),
  s9: S(9), splashes: cue("splashes"), sea: cue("sea"),
  s10: S(10), climbs2: cue("climbs", 2), sword: cue("sword"), high: cue("high"), laughing: cue("laughing"), clouds: cue("clouds"),
  s11: S(11), nothing: cue("nothing"), crew2: cue("crew", 2), yawns: cue("yawns"), takes: cue("takes"), deep: cue("deep"), bow: cue("bow"),
  s12: S(12), know: cue("know"),
  s13: S(13), flash3: cue("flash", 3), bang: cue("bang"), instant: cue("instant"),
  s14: S(14), light: cue("Light"), blink: cue("blink"), sound: cue("sound"), walks: cue("walks"), donkey: cue("donkey"),
  s15: S(15), five3: cue("five", 3), waiting: cue("waiting"), mile2: cue("mile", 2),
  s16: S(16), shrinks: cue("shrinks"), zero: cue("zero"), above: cue("above"),
  s17: S(17), flash4: cue("flash", 4), bang2: cue("bang", 2), together: cue("together"),
  s18: S(18), hits: cue("hits"), runs: cue("runs"), chain2: cue("chain", 2), hisses: cue("hisses"), sea3: cue("sea", 2),
  s19: S(19), beard: cue("beard"), stands: cue("stands"), up: cue("up"), hat: cue("hat"), flies: cue("flies"), smoking: cue("smoking"),
  s20: S(20), counts3: cue("counts", 3),
  s21: S(21), one: cue("one", 2), two2: cue("two", 2), three2: cue("three", 2), four: cue("four"), five4: cue("five", 4), and: cue("and the Little Prophet"), shouts: cue("shouts"), thunderclap2: cue("thunderclap", 2),
};
/** the strike: the bolt hits the masthead on the flash of S17 and again on "hits"; the current runs down the chain to the sea */
export const STRIKE = B.flash4, STRIKE2 = B.hits, RUN0 = B.runs - 4, RUN1 = B.hisses + 2;
export const HAT_OFF = B.hat;

// ---------------- the storm: every flash ----------------
/** az: where the bolt stands on the horizon (deg, 0 = bow, 90 = starboard); far: 0 near … 1 horizon; bolt false = no distant bolt */
export const FLASHES: (Flash & { bolt?: boolean })[] = [
  { f: 1, az: 228, far: 0.35 },                       // the hook: he sees it and shouts
  { f: B.flash, az: 210, far: 0.45 },                 // S4: the far flash he counts to five
  { f: B.flash2, az: 205, far: 0.25 },                // S7: nearer: three…
  { f: B.then + 1, az: 220, far: 0.15 },              // … then two
  { f: B.laughing + 8, az: 300, far: 0.55 },          // the captain laughs at the clouds
  { f: B.flash3, az: 0, far: 0, bolt: false }, { f: B.light, az: 0, far: 0, bolt: false }, { f: B.blink, az: 0, far: 0, bolt: false },   // the explainer's flashes
  { f: STRIKE, az: 0, far: 0, bolt: false }, { f: STRIKE + 5, az: 0, far: 0, bolt: false }, { f: STRIKE2, az: 0, far: 0, bolt: false },   // the strike
  { f: B.one - 6, az: 215, far: 0.3 },                // S21: the next one, counted together
  { f: B.shouts - 4, az: 228, far: 0.35 },            // the loop: he shouts the next one
];

// ---------------- marks (deck metres) ----------------
export const MARK = {
  boy: [0.55, 0.95] as [number, number], grab: [-0.02, -0.22] as [number, number],
  crewA0: [1.85, -0.55] as [number, number], crewB0: [2.02, 0.42] as [number, number],
  crewA1: [1.15, -1.55] as [number, number], crewB1: [2.0, 1.6] as [number, number], crewB2: [2.3, 0.35] as [number, number],
  cap: [-1.9, -0.55] as [number, number], cap2: [-0.72, 1.25] as [number, number],
};
/** the boy and the captain climb on opposite sides of the mast: the boy to starboard (the chain's side), the captain to port */
export const BOY_SIDE = 0, CAP_SIDE = Math.PI;
/** the hook on the iron band, where the chain hangs (deck metres) */
export const HOOK: V3 = onMast(5.66, BOY_SIDE + 0.22, 0.05);
export const BAND_Y = 5.75;
const BOY_K = BOY.style.size ?? 1;

// ---------------- the camera: one shot after another ----------------
export type StoryShot = Shot & { world?: boolean };
type ShotDef = { id: string; f0: number; world?: boolean; cam: (F: number, a: number, b: number) => Shot };
const drift = (p0: V3, p1: V3, t0: V3, t1: V3, fov: number, ease = false) => (F: number, a: number, b: number): Shot => {
  const u = ease ? smooth((F - a) / Math.max(1, b - a)) : clamp((F - a) / Math.max(1, b - a)); return { pos: mix3(p0, p1, u), target: mix3(t0, t1, u), fov, roll: 0 }; };
const shake = (s: Shot, F: number, a: number, b: number, amp: number): Shot => { if (F < a || F >= b) return s; const k = amp * (1 - (F - a) / (b - a));
  const o: V3 = [k * Math.sin(F * 2.3), k * Math.sin(F * 3.1 + 1), k * Math.sin(F * 1.7 + 2)]; return { ...s, pos: add(s.pos, o), target: add(s.target, mix3([0, 0, 0], o, 0.5)), roll: 3 * k * Math.sin(F * 2.9) }; };
/** the hook shot: low in front of the boy, looking up past him into the storm. It runs on through the end (the loop): k = frames from f0 */
const HOOK_P: V3 = [1.5, 0.78, 1.72], HOOK_V: V3 = [-0.0035, 0.0012, -0.0026], HOOK_T: V3 = [0.42, 1.28, 0.8], HOOK_TV: V3 = [0.0012, 0.0016, 0.0008];
const hookCam = (k: number): Shot => ({ pos: add(HOOK_P, [HOOK_V[0] * k, HOOK_V[1] * k, HOOK_V[2] * k]), target: add(HOOK_T, [HOOK_TV[0] * k, HOOK_TV[1] * k, HOOK_TV[2] * k]), fov: 84, roll: 0 });
/** the explainer: the storm cloud stands 3 "miles" to port of the ship (diagram scale: 1 mile = 38 m) */
export const MILE = 38, CLOUD0: V3 = [0, 34, -3 * MILE];

export const SHOTS: ShotDef[] = [
  { id: "hook", f0: 0, cam: (F) => hookCam(F) },
  { id: "crew", f0: cue("five") - 1, cam: drift([-0.75, 1.28, 1.72], [-0.6, 1.22, 1.58], [1.75, 1.15, 0.05], [1.8, 1.1, -0.05], 80) },
  { id: "huge", f0: B.s2, cam: drift([10.5, 6.8, 17.5], [4.2, 2.9, 7.4], [0.4, 1.6, -0.3], [0.5, 1.4, 0.7], 66, true) },
  { id: "stare", f0: B.s3, cam: (F, a, b) => { const u = ramp(F, a, b); return { pos: mix3([1.42, 0.86, 1.72], [1.27, 0.9, 1.56], u), target: mix3([0.5, 1.3, 0.9], [0.52, 1.28, 0.92], u), fov: 76, roll: 0 }; } },
  { id: "boom", f0: B.s5, cam: (F, a, b) => shake(drift([2.25, 4.6, 1.55], [2.05, 4.3, 1.4], [0.0, 0.2, 0.25], [0.05, 0.1, 0.3], 84)(F, a, b), F, B.shakes - 4, B.shakes + 26, 0.09) },
  { id: "captain", f0: B.s6, cam: drift([-0.35, 1.22, -1.72], [-0.48, 1.18, -1.58], [-2.0, 1.2, -0.42], [-2.0, 1.15, -0.45], 76) },
  { id: "count2", f0: B.s7, cam: (F, a, b) => { const u = ramp(F, a, B.three); return { pos: mix3([1.68, 1.18, 1.84], [1.34, 1.12, 1.52], u), target: mix3([0.5, 1.3, 0.9], [0.52, 1.28, 0.92], u), fov: 74, roll: 0 }; } },
  { id: "grab", f0: B.s8, cam: drift([-0.42, 0.62, 1.28], [-0.36, 0.72, 1.2], [-0.12, 0.3, 0.05], [-0.1, 0.55, 0.0], 76) },
  { id: "climb", f0: B.climbs - 1, cam: (F, a, b) => { const u = ramp(F, a, b); return { pos: mix3([0.15, 0.55, 2.0], [0.1, 0.9, 1.95], u), target: mix3([-0.7, 2.0, 0.35], [-0.7, 3.6, 0.3], u), fov: 86, roll: 0 }; } },
  { id: "top", f0: B.hooks - 1, cam: drift([0.75, 6.25, 1.42], [0.68, 6.2, 1.36], [-0.72, 5.05, 0.22], [-0.72, 5.0, 0.2], 80) },
  { id: "splash", f0: B.s9, cam: drift([1.25, 0.35, 3.75], [1.1, 0.25, 3.7], [-0.35, -0.55, 2.3], [-0.38, -0.75, 2.35], 82) },
  { id: "capClimb", f0: B.s10, cam: (F, a, b) => { const u = ramp(F, a, B.high + 10); return { pos: mix3([1.5, 0.75, -0.55], [1.35, 0.95, -0.5], ramp(F, a, b)), target: mix3([-0.75, 1.5, -0.4], [-0.75, 2.6, -0.4], u), fov: 84, roll: 0 }; } },
  { id: "yawn", f0: B.s11, cam: (F) => { const u = ramp(F, B.s12 - 10, B.know + 4);   // wide over the deck, then in on the boy for the question
      const d = (F - B.s11) * 0.005; return { pos: mix3([3.4 - d, 2.7 - d * 0.4, -0.2 + d * 0.5], [1.28, 1.32, 0.38], u), target: mix3([-0.6, 1.6, 0.0], [0.5, 1.2, 0.94], u), fov: mix(84, 70, u), roll: 0 }; } },
  { id: "diagram", f0: B.s13, world: true, cam: drift([15, 66, 46], [11, 58, 36], [0, 0, -50], [0, 2, -56], 68) },
  { id: "miles", f0: B.s15, world: true, cam: (F) => { const u = ramp(F, B.s16, B.above + 2), cz = diagramAt(F).cloudZ;
      return { pos: mix3(add([34, 15, -46], [-(F - B.s15) * 0.03, 0, 0]), [24, 10, 30], u), target: mix3([0, 7, -78], [0, 11, -2], u), fov: 74, roll: 0, ...(F >= B.s16 ? { target: mix3([0, 7, Math.min(-78 + (cz + 114), -2)], [0, 11, -2], ramp(F, B.zero, B.above + 2)) } : {}) }; } },
  { id: "strike", f0: B.s17, cam: (F) => { const t = trackV(F, [[B.s17, [-0.75, 7.2, 0]], [STRIKE2 + 14, [-0.72, 6.4, 0.1]], [B.chain2, [-0.6, 3.2, 0.3]], [B.hisses - 4, [-0.32, 0.2, 2.0]], [B.sea3 + 6, [-0.4, -1.3, 2.55]]]);
      const p = trackV(F, [[B.s17, [6.6, 2.4, 7.6]], [STRIKE2 + 14, [6.2, 2.3, 7.1]], [B.hisses, [1.3, 1.75, 3.45]], [B.s19, [1.2, 1.6, 3.6]]]);
      return { pos: p, target: t, fov: 80, roll: 0 }; } },
  { id: "beard", f0: B.s19, cam: (F) => { const k = ramp(F, HAT_OFF - 2, HAT_OFF + 24);
      return { pos: mix3([0.5, 2.85, -1.05], [0.42, 2.92, -0.98], ramp(F, B.s19, B.s20)), target: mix3([-0.78, 2.92, -0.45], [-0.7, 4.3, -0.8], k), fov: 72, roll: 0 }; } },
  { id: "together", f0: B.s20, cam: drift([1.95, 1.38, 1.62], [1.82, 1.34, 1.58], [-0.12, 1.22, 1.05], [-0.1, 1.24, 1.05], 74) },
  { id: "end", f0: B.and - 1, cam: (F) => hookCam(F - (FRAMES - 1)) },
];
export function shotAt(F: number) {
  let i = 0; for (let k = 0; k < SHOTS.length; k++) if (F >= SHOTS[k].f0) i = k;
  const s = SHOTS[i], end = i + 1 < SHOTS.length ? SHOTS[i + 1].f0 : FRAMES;
  return { id: s.id, index: i, world: !!s.world, shot: s.cam(F, s.f0, end) as StoryShot };
}
/** where the characters' faces turn: the camera of this frame (only deck shots; in the world shots they face the middle of the deck) */
const camXZ = (F: number): [number, number] => { const s = shotAt(F); if (s.world) return D2([3, 0]); return D2([s.shot.pos[0], s.shot.pos[2]]); };
const headTo = (F: number, at: [number, number], turn: number, max = 1.0) => { let d = towards(at, camXZ(F)) - turn; d = Math.atan2(Math.sin(d), Math.cos(d)); return turn + clamp(d, -max, max); };

// ---------------- pop-up numbers and words ----------------
export type Pop = { text: string; pos: V3; age: number; h: number; fill?: string };
const COUNT1 = [B.finger + 2, B.finger + 8, B.counts + 2, B.counts + 8, B.five - 1];   // 1…5 on "finger counts to five"
const COUNT2 = [B.counts2 + 2, B.counts2 + 9, B.three], COUNT3 = [B.then + 2, B.two];   // only three… then two
const COUNT_END = [B.one, B.two2, B.three2, B.four, B.five4];
/** the boy's counting hand (deck metres) while he counts on deck */
const boyCountHand = (): V3 => { const at = MARK.boy, t = BOY_TURN; return local([at[0], 0, at[1]], t, 0.2, 1.15, 0.22) as V3; };
const boyPopAt = (): V3 => { const at = MARK.boy, t = BOY_TURN; return local([at[0], 0, at[1]], t, 0.15, 1.18, 0.3) as V3; };
export function popsAt(F: number): Pop[] {
  const out: Pop[] = [], hand = boyPopAt();
  const run = (times: number[], first: number, fill: string, h: number, life: number, at: V3 = hand) => times.forEach((t, i) => { const nx = times[i + 1] ?? t + life; if (F >= t && F < Math.min(nx, t + life)) out.push({ text: `${first + i}`, pos: add(at, [0, 0.32, 0]), age: F - t, h, fill }); });
  run(COUNT1, 1, "#FFD23A", 0.3, 14);
  run(COUNT2, 1, "#FF9F2E", 0.36, 12); if (F >= B.three && F < B.three + 12) out[out.length - 1] = { ...out[out.length - 1], text: "3!", fill: "#FF7A22", h: 0.4 };
  run(COUNT3, 1, "#FF4A3A", 0.44, 14); if (F >= B.two && F < B.two + 14) out[out.length - 1] = { ...out[out.length - 1], text: "2!" };
  // together at the end: the numbers float between the two of them
  const mid: V3 = [(MARK.boy[0] + MARK.cap2[0]) / 2, 1.85, (MARK.boy[1] + MARK.cap2[1]) / 2 + 0.1];
  COUNT_END.forEach((t, i) => { const nx = COUNT_END[i + 1] ?? t + 18; if (F >= t && F < nx) out.push({ text: `${i + 1}`, pos: mid, age: F - t, h: 0.42, fill: "#FFD23A" }); });
  // BOOM: his "Boom" (S5) and the shout at the end, which runs on into frame 0 (the loop)
  const boomAt = add(local([MARK.boy[0], 0, MARK.boy[1]], BOY_TURN, -0.15, 1.75, 0.35) as V3, [0, 0.1, 0]);
  if (F >= B.boom && F < B.boom + 26) out.push({ text: "BOOM!", pos: boomAt, age: F - B.boom, h: 0.34, fill: "#FFF06A" });
  const endAge = F >= B.shouts ? F - B.shouts : F < 24 ? F + (FRAMES - B.shouts) : -1;
  if (endAge >= 0) out.push({ text: "BOOM!", pos: boomAt, age: endAge, h: 0.34, fill: "#FFF06A" });
  return out;
}

// ---------------- the chain ----------------
const A0: V3 = [0.15, 0.012, 0.62], A1: V3 = [0.27, 0.012, 0.44];
const FOOT: V3 = add(onMast(0.03, BOY_SIDE + 0.5, 0.06), [0, 0, 0]);
const upMast = (y1: number): V3[] => { const out: V3[] = []; for (let i = 0; i <= 8; i++) { const y = 0.05 + (y1 - 0.05) * (i / 8); out.push(onMast(y, BOY_SIDE + 0.5 - 0.28 * (i / 8), 0.035)); } return out; };
/** the other end: off the top of the coil, across the deck, over the starboard rail and down into the sea */
export const OVERBOARD: V3[] = [[-0.15, 0.012, 0.92], [-0.22, 0.012, 1.55], [-0.27, 0.05, 1.98], [-0.29, 0.9, 2.08], [-0.31, 0.78, 2.34], [-0.33, 0.05, 2.43], [-0.36, -1.0, 2.52], [-0.38, -1.9, 2.58]];
const OVER0 = B.s9 + 2, OVER1 = B.splashes;
export const SPLASH_AT: V3 = [-0.36, -1.22, 2.53];
/** where the boy's chain end is (deck metres): in his hands at the coil, then at his belt while he climbs, then on the hook */
export function chainEnd(F: number): V3 | null {
  if (F < B.grabs) return null;
  if (F < B.climbs - 1) return boyGrip(F);
  if (F < B.hooks + 2) { const p = boyClimbPose(F, false); return add([p.hips[0] * D_SCALE, p.hips[1] * D_SCALE, p.hips[2] * D_SCALE], [0, 0.1, 0.06]); }
  if (F < B.hooks + 12) { const p = boyClimbPose(F, true); return [p.handR[0] * D_SCALE, p.handR[1] * D_SCALE - HAND_R, p.handR[2] * D_SCALE]; }
  return HOOK;
}
/** the chain as paths (deck metres): `up` from the coil to the end in his hands / on the hook; `over` the other end; the glow of the strike */
export function chainAt(F: number) {
  const e = chainEnd(F);
  let up: V3[] | null = null;
  if (e) { if (F < B.climbs - 1) up = [A0, A1, mix3(A1, e, 0.5), e];
    else { const top = clamp(e[1] - 0.1, 0.1, 6); up = [A0, A1, FOOT, ...upMast(top), e]; } }
  const over = F >= OVER0 ? polyCut(OVERBOARD, Math.pow(lin(F, OVER0, OVER1 + 6), 1.4)) : null;
  // the strike: the current runs from the masthead down the mast to the hook, down the chain, through the coil and over the side
  const route: V3[] = [[MAST_AT[0], 11.5, MAST_AT[1]], onMast(8, BOY_SIDE + 0.22, 0.02), HOOK, ...(up ? [...up].reverse() : []), ...OVERBOARD];
  const glowU = F >= RUN0 && F < RUN1 + 6 ? lin(F, RUN0, RUN1) : -1;
  const hot = F >= STRIKE ? Math.max(0.35 * Math.exp(-(F - STRIKE) / 40), F < STRIKE + 16 ? 1 - (F - STRIKE) / 16 : 0, F >= STRIKE2 && F < STRIKE2 + 16 ? 1 - (F - STRIKE2) / 16 : 0, glowU >= 0 ? 0.8 : 0) : 0;
  return { up, over, hideRest: F >= B.grabs, glow: glowU >= 0 ? polyAt(route, glowU) : null, hot };
}
/** the bolt on the masthead: on on the strike and again on "hits" (a flicker), plus a crawl of sparks */
export const mastBoltAt = (F: number) => { const on = (a: number, n: number) => F >= a && F < a + n && [1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1][(F - a) % 12] === 1;
  return { on: on(STRIKE, 14) || on(STRIKE2, 10), seed: F < STRIKE2 ? 1 : 2 }; };
/** steam where the chain hisses into the sea; the splash when its end goes in (ages in frames, −1 = none) */
export const hissAt = (F: number) => (F >= B.hisses - 3 ? F - (B.hisses - 3) : -1);
export const splashAt = (F: number) => (F >= OVER1 ? F - OVER1 : -1);

// ---------------- the explainer (world metres, the sea seen from high above the ship) ----------------
export const diagramAt = (F: number) => {
  const show = F >= B.s13 - 1 && F < B.s17;
  const boltOn = [B.flash3, B.light, B.blink].some((t) => F >= t && F < t + 7 && (F - t) % 3 !== 2);
  // the light: a streak from the bolt to the ship in 2 frames, after each flash
  const lightAge = Math.min(...[B.flash3, B.light, B.blink].map((t) => (F >= t ? F - t : 1e9)));
  const streak = lightAge < 40 ? { head: clamp(lightAge / 2), alpha: lightAge < 6 ? 1 : Math.max(0, 1 - (lightAge - 6) / 30) } : null;
  // the bang: a donkey with a drum, born at the bolt on "bang"; it plods towards the ship from "sound" on (1 mile by "mile")
  const walk0 = B.walks - 4, walk1 = B.mile2, cloudMove = [B.s16, B.zero + 4] as const;
  const cloudZ = mix(CLOUD0[2], -6, ramp(F, cloudMove[0], cloudMove[1]));
  let dz = F < walk0 ? 0 : MILE * ((F - walk0) / (walk1 - walk0));           // distance walked
  const atBolt = cloudZ + dz;
  const donkey = F >= B.bang - 2 ? { z: Math.min(-16, atBolt), phase: F >= walk0 ? (F - walk0) / 9 : 0, walking: F >= walk0 } : null;
  const ring = F >= B.bang ? Math.max(1.5, dz) : -1;
  const secs = F >= walk0 && F < B.s16 ? Math.min(5, Math.floor(((F - walk0) / (walk1 - walk0)) * 5 + 0.0001)) : -1;
  const counter = F >= B.s16 ? (F >= B.zero ? "0 s" : `${Math.max(1, 5 - Math.floor(ramp(F, B.s16, B.zero) * 5))} s`) : secs >= 0 ? `${secs} s` : null;
  return { show, boltOn, streak, donkey, ring, counter, cloudZ, bolt: [0, 0, cloudZ] as V3 };
};

// ---------------- the BOY ----------------
const FB = BOY.face;
const Y_HAPPY: Face = { ...FB, eyes: "arc", mouth: "smile", brows: { ang: 0.1, height: 0.03 } };
const Y_FOCUS: Face = { ...FB, eyes: "O", mouth: "o", brows: { ang: 0.06, height: 0.03 } };
const Y_SHOUT: Face = { ...FB, eyes: "line", mouth: "laugh", mouthOpen: 1, mouthScale: 1.25, brows: { ang: -0.12, height: 0.02 } };
const Y_SMUG: Face = { ...FB, eyes: "moon", lid: 0.5, mouth: "smile", brows: { ang: 0.08, height: 0.02 } };
const Y_WORRY: Face = { ...FB, eyes: "O", mouth: "wavy", brows: { ang: 0.28, height: 0.06 } };
const Y_SHOCK: Face = { ...FB, eyes: "ring", mouth: "o", brows: { ang: 0.3, height: 0.1 } };
const Y_GRIT: Face = { ...FB, eyes: "O", mouth: "teeth", brows: { ang: -0.18, height: 0.01 } };
export const BOY_TURN = towards(MARK.boy, [1.4, 1.9]);   // faces out to the starboard bow (the hook camera)
/** his two hands on the chain while he crouches at the coil and lifts it (deck metres) */
function boyGrip(F: number): V3 {
  const low: V3 = [-0.24, 0.05, 0.27], up: V3 = add(local([MARK.grab[0], 0, MARK.grab[1]], GRAB_TURN, 0, 0.62, 0.32) as V3, [0, 0, 0]);
  return trackV(F, [[B.grabs, low], [B.copperUp, low], [B.chain + 8, up]]);
}
const GRAB_TURN = towards(MARK.grab, [-0.24, 0.27]);
function boyClimbPose(F: number, top: boolean): Pose3 {
  if (!top) {   // up the starboard side of the mast, from the deck
    const prog = 7.2 * lin(F, B.climbs, B.hooks - 2);
    return climb({ y0: 0.42, prog, a: BOY_SIDE, face: { ...Y_GRIT, blink: blinkAt(F, [B.rain]) }, head: { turn: BOY_SIDE + Math.PI + 0.5, tilt: 0.05, faceY: -0.06 }, size: BOY_K, width: BOY.style.width });
  }
  // at the band: the left hand holds the mast, the right hand takes the chain from his belt and hangs it on the hook
  const base = climb({ y0: 4.95, prog: 0.4, a: BOY_SIDE, face: Y_GRIT, size: BOY_K, width: BOY.style.width });
  const belt: V3 = add(base.hips, [0, 0.35, 0.3]), hk: V3 = toD(add(HOOK, [0, 0.03 + HAND_R, 0.02]));
  const r = trackV(F, [[B.hooks - 1, belt], [B.hooks + 8, hk], [B.top + 2, hk], [B.top + 9, base.handR]]);
  const face = pick(F, [[0, { ...Y_GRIT }], [B.hooks + 9, { ...Y_SMUG, eyes: "arc" as const }]]);
  return { ...base, handR: r, face, head: { turn: BOY_SIDE + Math.PI + 0.75, tilt: 0.05 } };
}
export function boyPose(F: number): Pose3 {
  const breath = 0.012 * Math.sin(F / 17);
  if (F >= B.climbs - 1 && F < B.s9) return sized(boyClimbPose(F, F >= B.hooks - 1), BOY_K);
  if (F >= B.s8 && F < B.climbs - 1) {   // crouched at the coil: grabs the chain and lifts it, eyes up the mast
    const at = D2(MARK.grab), t = GRAB_TURN, g = toD(boyGrip(F)), up = ramp(F, B.copperUp, B.chain + 8);
    const hR = add(g, dl(t, 0.14, 0, 0)), hL = add(g, dl(t, -0.14, 0, 0));
    const face = pick(F, [[0, Y_FOCUS], [B.chain, Y_GRIT]]);
    return sized(stance({ at, turn: t, weight: 1, dy: mix(-0.5, -0.12, up), squat: mix(0.5, 0.1, up), lean: [Math.sin(t) * 0.3 * (1 - up), Math.cos(t) * 0.3 * (1 - up)],
      head: { turn: t + 0.5 * up, tilt: 0.05, faceY: -0.08 * up }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: hR, handLAt: hL, elbowR: dl(t, 1, -0.3, 0), elbowL: dl(t, -1, -0.3, 0), face }), BOY_K, false);
  }
  const at = D2(MARK.boy), t = BOY_TURN, hips = local([at[0], 1.21, at[1]], t, 0.1, 0, 0), rel = (r: V3) => local(hips, t, ...r);
  let handR = rel([0.45, 0.42, 0.12]), handL = rel([-0.45, 0.42, 0.12]), face = Y_HAPPY, lean: [number, number] = [0, 0], tilt = 0.04, faceY = 0, dy = breath, headTurn: number | null = null;
  const cup = (k: number) => { handR = mix3(handR, rel([0.2, 1.62, 0.55]), k); handL = mix3(handL, rel([-0.2, 1.62, 0.55]), k); };
  const countHand = (times: number[]) => { const up = ramp(F, times[0] - 8, times[0]), bob = times.some((x) => F >= x && F < x + 4) ? 0.08 : 0;
    handR = mix3(handR, add(toD(boyCountHand()), [0, -0.04 + bob, 0]), up); };
  if (F < cue("five") - 1 || F >= B.and - 1) {   // the hook and the loop: shouts the thunderclap at the sky, hands cupped round his mouth
    const k = F >= B.and - 1 ? ramp(F, B.shouts - 10, B.shouts - 2) : 1;
    cup(k); face = k > 0.5 ? Y_SHOUT : Y_FOCUS; faceY = -0.1 * k; tilt = 0.06; lean = [-0.06 * Math.sin(t) * k, -0.06 * Math.cos(t) * k];
    if (F >= B.and - 1 && F < B.shouts - 10) face = Y_HAPPY;
  } else if (F < B.s2) {   // the crew bow to him: arms folded, proud
    handR = rel([-0.15, 0.66, 0.42]); handL = rel([0.15, 0.62, 0.44]); face = Y_SMUG; tilt = 0.08;
  } else if (F < B.s5) {   // never watches the waves: stares at the sky; the flash; he counts to five
    face = F < B.flash ? Y_FOCUS : F < B.finger ? Y_SHOCK : Y_FOCUS; faceY = -0.12 * ramp(F, B.s2, B.never) - 0.06 * ramp(F, B.stared - 6, B.stared); tilt = 0.02;
    handR = rel([0.42, 0.45, 0.1]); handL = rel([-0.42, 0.45, 0.1]);
    if (F >= B.finger - 10) countHand(COUNT1);
  } else if (F < B.s6) {   // "Boom": cups his hands; then stands firm while the ship shakes, hands on hips
    const c = ramp(F, B.boom - 5, B.boom) * (1 - ramp(F, B.says + 2, B.says + 10)); cup(c);
    const s = talk(F, lineWords("Boom")); face = c > 0.5 ? (s.talking ? { ...Y_SHOUT, mouth: "talk", talk: s.mouth, mouthScale: 1.2 } : Y_SHOUT) : Y_SMUG;
    if (c < 0.5) { handR = rel([0.45, 0.55, 0.05]); handL = rel([-0.45, 0.55, 0.05]); }
    dy += F >= B.shakes && F < B.drum + 10 ? 0.03 * Math.sin((F - B.shakes) * 1.4) : 0;
  } else if (F < B.s7) {   // the captain laughs at him: arms folded, a flat look
    handR = rel([-0.15, 0.66, 0.42]); handL = rel([0.15, 0.62, 0.44]); face = { ...FB, eyes: "moon", lid: 0.55, mouth: "line", brows: { ang: -0.1, height: 0 } };
  } else if (F < B.s8) {   // the next flash: counts only three… then two
    face = F < B.flash2 ? Y_FOCUS : F < B.three ? Y_FOCUS : Y_WORRY; faceY = -0.08;
    handR = rel([0.42, 0.45, 0.1]); handL = rel([-0.42, 0.45, 0.1]);
    if (F >= B.counts2 - 10) countHand([...COUNT2, ...COUNT3]);
    if (F >= B.two) face = Y_SHOCK;
  } else if (F < B.s12) {   // back on deck: watches the captain climb, waits, the crew yawn
    face = pick(F, [[0, Y_WORRY], [B.s11, { ...FB, eyes: "O", mouth: "line", brows: { ang: 0.12, height: 0.03 } }]]); faceY = -0.1;
    headTurn = t - 1.2; handR = rel([0.3, 0.75, 0.42]); handL = rel([-0.3, 0.72, 0.42]);
  } else if (F < B.s17) {   // "But how did the boy know?": taps his temple and grins at us
    const k = ramp(F, B.s12 + 2, B.s12 + 10); face = Y_SMUG;
    handR = mix3(handR, rel([0.55, 1.85, 0.25]), k); if (F >= B.know && F < B.know + 10) handR = add(handR, [0, 0.05 * Math.sin((F - B.know) * 1.6), 0]);
  } else if (F < B.s20) {   // the strike: hands over his ears, then he watches the current run down the chain
    const k = ramp(F, STRIKE - 2, STRIKE + 2); face = F < STRIKE + 40 ? Y_SHOCK : Y_FOCUS; headTurn = t - 1.0;
    handR = mix3(handR, rel([0.42, 1.62, 0.1]), k * (1 - ramp(F, STRIKE + 40, STRIKE + 50))); handL = mix3(handL, rel([-0.42, 1.62, 0.1]), k * (1 - ramp(F, STRIKE + 40, STRIKE + 50)));
    lean = [-0.05 * Math.sin(t) * k, -0.05 * Math.cos(t) * k];
  } else {   // counting together: hand up, one bob per number; a smile
    countHand(COUNT_END); face = F >= B.one ? { ...Y_HAPPY, mouth: talk(F, lineWords("One, two, three, four, five")).talking ? "talk" : "smile", talk: talk(F, lineWords("One, two, three, four, five")).mouth } : Y_HAPPY;
    headTurn = t - 0.6;
  }
  face = { ...face, blink: face.blink ?? blinkAt(F, [70, 210, 470, 700, 1000, 1180, 1460, 1650, 1760]) };
  return sized(stance({ at, turn: t, weight: 1, open: 0.08, lean, dy, head: { turn: headTurn ?? headTo(F, at, t, 1.1), tilt, faceY }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
    elbowR: dl(t, 1, -0.4, -0.3), elbowL: dl(t, -1, -0.4, -0.3), face }), BOY_K, false);
}

// ---------------- the CAPTAIN ----------------
const FC = CAPTAIN.face;
const C_LAUGH: Face = { ...FC, eyes: "arc", mouth: "laugh", mouthOpen: 1, brows: { ang: 0.12, height: 0.04 } };
const C_SMUG: Face = FC;
const C_SHOCK: Face = { ...FC, eyes: "ring", mouth: "o", brows: { ang: 0.3, height: 0.1 } };
const C_DAZED: Face = { ...FC, eyes: "blank", mouth: "wavy", brows: null };
const C_HAPPY: Face = { ...FC, eyes: "arc", mouth: "smile", brows: { ang: 0.1, height: 0.03 } };
const laughBob = (F: number, a: number, b: number) => (F >= a && F < b ? [0, 0.6, 0.25][Math.floor((F - a) / 5) % 3] : 0);
const CAP_TURN = towards(MARK.cap, MARK.boy) - 0.35;
const CAP_CLIMB0 = B.climbs2 - 4, CAP_CLIMB1 = B.high + 4, CAP_PROG = 5.2;
/** the captain on the mast (port side): climbs with his left hand and his feet, the cutlass high in his right hand */
function captainMast(F: number): { pose: Pose3; sword: { at: V3; dir: V3 } } {
  const prog = CAP_PROG * lin(F, CAP_CLIMB0, CAP_CLIMB1), jit = (F >= STRIKE && F < STRIKE + 18) || (F >= STRIKE2 && F < STRIKE2 + 14) ? 0.025 * Math.sin(F * 3.7) : 0;
  const bow = ramp(F, B.takes - 2, B.bow - 2) * (1 - ramp(F, B.bow + 12, B.s12 + 6));
  const yH = 0.35 + prog * 0.3, turn = CAP_SIDE + Math.PI;
  const hipsM: V3 = [MAST_AT[0] + Math.sin(CAP_SIDE) * (mastR(yH) + 0.3 + 0.1 * bow), yH, MAST_AT[1] + Math.cos(CAP_SIDE) * (mastR(yH) + 0.3 + 0.1 * bow)];
  const hips = toD(hipsM), rel = (r: V3) => local(hips, turn, ...r);
  // right hand: the cutlass raised high (a shake when he laughs); in the bow it sweeps down and out to his side; on the strike it freezes up
  const lb = laughBob(F, B.laughing - 2, B.s11);
  let hand = rel([0.5, 2.05 + 0.08 * lb, -0.1]), dir: V3 = dl(turn, 0.25, 1, 0.15);
  if (bow > 0) { hand = mix3(hand, rel([0.75, 0.55, 0.45]), bow); dir = mix3(dir, dl(turn, 0.6, -0.55, 0.6), bow); }
  if (F >= B.s12 && F < STRIKE) { const r = ramp(F, B.s12 + 6, B.s12 + 20); hand = mix3(hand, rel([0.45, 1.25, 0.3]), r); dir = mix3(dir, dl(turn, -0.3, 0.6, -0.6), r); }   // the sword on his shoulder
  if (F >= STRIKE) { hand = rel([0.55, 2.0, 0.0]); dir = dl(turn, 0.15, 1, 0); }
  let face: Face = C_SMUG;
  face = pick(F, [[0, C_SMUG], [B.laughing - 2, C_LAUGH], [B.s11, C_SMUG], [B.takes, { ...C_HAPPY, eyes: "arc" }], [B.s12 + 8, C_SMUG], [STRIKE, C_SHOCK], [B.beard + 4, C_DAZED], [B.hat + 4, C_SHOCK], [B.smoking, C_DAZED]]);
  face = { ...face, blink: face.eyes === "moon" ? blinkAt(F, [950, 1150, 1300, 1420]) : 0 };
  const pose = climb({ y0: 0.35, prog, a: CAP_SIDE, away: 0.1 * bow, hipsDy: 0.06 * lb, lean: 0.12 - 0.5 * bow, face, width: CAPTAIN.style.width,
    head: { turn: headTo(F, [hips[0], hips[2]], turn, 1.9), tilt: -0.05 + 0.1 * lb, faceY: bow * 0.14 - (F >= B.laughing - 2 && F < B.s11 ? 0.1 : 0), dy: -0.12 * bow },
    handRAt: add(hand, [jit, 0, 0]), elbowR: dl(turn, 1, -0.2, -0.3) });
  return { pose: { ...pose, hips: add(pose.hips, [jit, 0, 0]) }, sword: { at: add(hand, [jit, 0, 0]), dir } };
}
/** the captain's cutlass in his hand (D, the characters' group) or null */
export function captainSword(F: number): { at: V3; dir: V3 } | null { return F >= B.s10 && F < B.s20 ? captainMast(F).sword : null; }
export function captainPose(F: number): Pose3 {
  if (F >= B.s10 && F < B.s20) return captainMast(F).pose;
  const breath = 0.012 * Math.sin(F / 19 + 1);
  if (F >= B.s20) {   // on deck by the boy, hatless and frizzled, counting along with him
    const at = D2(MARK.cap2), t = towards(MARK.cap2, [1.9, 1.7]), hips = local([at[0], 1.21, at[1]], t, 0.1, 0, 0), rel = (r: V3) => local(hips, t, ...r);
    const up = ramp(F, B.counts3 - 6, B.counts3 + 4), bob = COUNT_END.some((x) => F >= x && F < x + 4) ? 0.1 : 0;
    const handR = mix3(rel([0.45, 0.45, 0.1]), rel([0.5, 1.8 + bob, 0.35]), up), handL = rel([-0.45, 0.55, 0.05]);
    const s = talk(F, lineWords("One, two, three, four, five"));
    const face: Face = s.talking ? { ...C_HAPPY, mouth: "talk", talk: s.mouth } : F >= B.shouts ? C_LAUGH : C_HAPPY;
    return stance({ at, turn: t, weight: -1, open: 0.1, dy: breath, head: { turn: headTo(F, at, t, 0.9) + 0.25, tilt: -0.06 }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
      elbowR: dl(t, 1, -0.3, -0.3), elbowL: dl(t, -1, -0.3, -0.3), face: { ...face, blink: blinkAt(F, [1760, 1840]) } });
  }
  const at = D2(MARK.cap), t = CAP_TURN, hips = local([at[0], 1.21, at[1]], t, 0.1, 0, 0), rel = (r: V3) => local(hips, t, ...r);
  let handR = rel([0.48, 0.55, 0.05]), handL = rel([-0.48, 0.55, 0.05]), face: Face = C_SMUG, lean: [number, number] = [0, 0], dy = breath, tilt = -0.04;
  if (F >= B.s5 && F < B.s6) { const s = F >= B.shakes && F < B.drum + 12 ? Math.sin((F - B.shakes) * 0.9) : 0; lean = [0.08 * s, 0.05 * s]; if (s) face = C_SHOCK; }   // staggers in the shake
  if (F >= B.s6 && F < B.s7) {   // laughs, slaps his knee, points at the boy: "Little Prophet"
    const lb = laughBob(F, B.laughs - 4, B.s7); face = F >= B.laughs - 4 ? C_LAUGH : C_SMUG; dy += 0.035 * lb; tilt = 0.12;
    const slap = ramp(F, B.slaps - 4, B.slaps + 2) * (1 - ramp(F, B.knee + 6, B.calls - 2));
    handR = mix3(handR, rel([0.32, -0.32, 0.5]), slap); lean = [Math.sin(t) * 0.22 * slap, Math.cos(t) * 0.22 * slap];
    if (F >= B.knee && F < B.knee + 6) handR = add(handR, [0, 0.05 * Math.sin((F - B.knee) * 2), 0]);
    const pt = ramp(F, B.calls - 4, B.calls + 2); handR = mix3(handR, rel([0.85, 1.25, 0.75]), pt);
    const s = talk(F, lineWords("Little Prophet")); if (s.talking) face = { ...C_LAUGH, mouth: "talk", talk: s.mouth };
  }
  if (F >= B.s8 && F < B.s10) { face = C_LAUGH; tilt = 0.1; dy += 0.03 * laughBob(F, B.climbs, B.s9); }   // laughs at the boy up the mast
  face = { ...face, blink: face.blink ?? blinkAt(F, [100, 380, 560, 700]) };
  return stance({ at, turn: t, weight: 1, open: 0.12, lean, dy, bend: [0.02, -0.02], head: { turn: headTo(F, at, t, 1.0), tilt }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
    elbowR: dl(t, 1, -0.2, -0.3), elbowL: dl(t, -1, -0.2, -0.3), face });
}
/** the captain's look: the hat on his head until it flies; the beard stands up on the strike and stays frizzled; smoke */
export const captainLook = (F: number) => ({
  hatOn: F < HAT_OFF, beardStand: F >= B.s20 ? 0.55 : ramp(F, B.beard + 2, B.up + 2), burnt: F >= STRIKE2 ? 1 : 0, frizz: F >= STRIKE2 + 4,
  smoke: F >= HAT_OFF ? F - HAT_OFF : -1 });
/** the tricorn's flight (D, added to where his head was): up, spinning, smoking, out of the top of the frame */
export const hatFlight = (F: number) => { if (F < HAT_OFF) return null; const t = (F - HAT_OFF) / 30;
  return { off: [0.9 * t, 9.5 * t - 6 * t * t, -1.4 * t] as V3, rot: [-7 * t, 5 * t, 2.5 * t] as V3 }; };

// ---------------- the CREW ----------------
const crewPose = (who: "A" | "B") => (F: number): Pose3 => {
  const M = who === "A" ? CREW_A : CREW_B, FC2 = M.face, early = F < B.s2 || F >= B.and - 1;
  const mark = early ? (who === "A" ? MARK.crewA0 : MARK.crewB0) : who === "A" ? MARK.crewA1 : F >= B.s20 ? MARK.crewB2 : MARK.crewB1;   // B steps behind the "together" camera
  const at = D2(mark), t = early ? towards(mark, MARK.boy) : who === "A" ? towards(mark, [mark[0] + 0.2, -3]) + (F >= B.s5 ? 1.0 : 0) : towards(mark, [1.4, 2.6]) + (F >= B.s5 ? 0.6 : 0);
  const hips = local([at[0], 1.21, at[1]], t, 0.1, 0, 0), rel = (r: V3) => local(hips, t, ...r), breath = 0.012 * Math.sin(F / (who === "A" ? 21 : 25) + (who === "A" ? 2 : 3));
  let handR = rel([0.45, 0.42, 0.12]), handL = rel([-0.45, 0.42, 0.12]), face: Face = FC2, lean: [number, number] = [0, 0], dy = breath, faceY = 0, tilt = 0.04;
  const amazed: Face = { ...FC2, eyes: "O", mouth: "o", brows: { ang: 0.25, height: 0.08 } }, yawn: Face = { ...FC2, eyes: "line", mouth: "o", mouthOpen: 1, mouthScale: 1.35, brows: { ang: 0.15, height: 0.05 } };
  const shock: Face = { ...FC2, eyes: "ring", mouth: "o", brows: { ang: 0.3, height: 0.1 } }, laugh: Face = { ...FC2, eyes: "arc", mouth: "laugh", mouthOpen: 0.9, brows: { ang: 0.12, height: 0.04 } };
  if (early) {   // the hook: they stare at the boy; on "wizard" A claps, B bows with his arms up
    face = F >= B.crew - 6 ? amazed : FC2;
    if (who === "A" && F >= B.wizard - 8 && F < B.s2) { const c = Math.abs(Math.sin((F - B.wizard) * 0.55)); handR = rel([0.1 + 0.12 * c, 0.85, 0.5]); handL = rel([-0.1 - 0.12 * c, 0.85, 0.5]); face = laugh; }
    if (who === "B" && F >= B.wizard - 10 && F < B.s2) { const k = ramp(F, B.wizard - 10, B.wizard); handR = mix3(handR, rel([0.55, 1.95, 0.5]), k); handL = mix3(handL, rel([-0.55, 1.95, 0.5]), k);
      lean = [Math.sin(t) * 0.25 * k, Math.cos(t) * 0.25 * k]; faceY = 0.08 * k; face = { ...amazed, eyes: "arc" }; }
  } else {
    if (F < B.s5) { face = { ...FC2, eyes: "moon", lid: 0.4, mouth: "line" };   // watching the waves over the rail (A leans on it)
      if (who === "A") { handR = toD([mark[0] - 0.18, 0.9, -2.0]); handL = toD([mark[0] + 0.18, 0.9, -2.0]); lean = [0, -0.12]; } else { handR = rel([0.45, 0.55, 0.05]); handL = rel([-0.45, 0.55, 0.05]); } }
    else if (F < B.s6) { const s = F >= B.shakes && F < B.drum + 12 ? Math.sin((F - B.shakes) * (who === "A" ? 1.0 : 0.8)) : 0; face = F >= B.shakes ? shock : amazed; lean = [0.1 * s, -0.06 * s];
      handR = rel([0.6, 0.9 + 0.2 * Math.abs(s), 0.2]); handL = rel([-0.6, 0.9 + 0.2 * Math.abs(s), 0.2]); }
    else if (F < B.s10) { face = laugh; dy += 0.03 * laughBob(F, B.laughs + (who === "A" ? 2 : 6), B.s7 + 10) + 0.03 * laughBob(F, B.climbs + 4, B.s9);
      handR = rel([0.45, 0.55, 0.05]); handL = rel([-0.45, 0.55, 0.05]); if (F >= B.s7 && F < B.s8) face = FC2; }
    else if (F < B.s13) {   // waiting… the yawn (A on "yawns", B a beat later), then bored
      const y0 = who === "A" ? B.yawns - 6 : B.yawns + 6, y = ramp(F, y0, y0 + 8) * (1 - ramp(F, y0 + 30, y0 + 40));
      face = y > 0.4 ? yawn : { ...FC2, eyes: "moon", lid: 0.6, mouth: "line" }; faceY = -0.08 * y;
      handR = mix3(rel([0.45, 0.42, 0.12]), rel([0.55, 2.05, 0.05]), y); handL = mix3(rel([-0.45, 0.42, 0.12]), rel([-0.55, 2.05, 0.05]), y); lean = [-Math.sin(t) * 0.06 * y, -Math.cos(t) * 0.06 * y]; }
    else if (F < B.s20) { const k = ramp(F, STRIKE - 2, STRIKE + 3); face = F >= STRIKE ? shock : FC2;   // the strike: arms up over the head
      handR = mix3(handR, rel([0.3, 1.75, 0.35]), k); handL = mix3(handL, rel([-0.3, 1.75, 0.35]), k); lean = [-Math.sin(t) * 0.08 * k, -Math.cos(t) * 0.08 * k]; }
    else { face = laugh; dy += 0.025 * laughBob(F, B.one, B.and); }
  }
  face = { ...face, blink: face.blink ?? blinkAt(F, who === "A" ? [150, 420, 800, 1150, 1700] : [90, 330, 620, 1080, 1520, 1800]) };
  return stance({ at, turn: t, weight: who === "A" ? -1 : 1, open: 0.1, lean, dy, head: { turn: headTo(F, at, t, 0.9), tilt, faceY }, handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handR, handLAt: handL,
    elbowR: dl(t, 1, -0.4, -0.3), elbowL: dl(t, -1, -0.4, -0.3), face });
};

// ---------------- who is on screen ----------------
export type CastEntry = { id: string; member: CastMember; pose: (F: number) => Pose3; on: (F: number) => boolean };
export const CAST_STORY: CastEntry[] = [
  { id: "boy", member: BOY, pose: boyPose, on: () => true },
  { id: "captain", member: CAPTAIN, pose: captainPose, on: (F) => F < B.and - 1 },
  { id: "crewA", member: CREW_A, pose: crewPose("A"), on: () => true },
  { id: "crewB", member: CREW_B, pose: crewPose("B"), on: () => true },
];
/** the joints of a pose as the renderer solves them (for props that sit on a body) */
export const jointsOf = (pose: Pose3, F: number) => { const s = shotAt(F).shot, c = s.pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize()); };
