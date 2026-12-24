// Chai towel short · THE STORY: shots, acting, day/night and props as PURE functions of the frame (no scene, no browser).
// Every beat is a word of the voice (words.ts). World in metres (layout.ts); kit poses in D (head widths): D = m / D_SCALE.
// The hook (f0) is the SPILL, seen again at the very end (the loop): every hook value is a function of h = F (start) or F − FRAMES (end).
import { local, type Pose3, type V3, type Face, type Foot } from "../../kit/character/skeleton";
import { talk, blinkAt, ramp, mix, mix3, smooth, clamp } from "../../kit/character/motion";
import { BOY, OWNER, GUARD, PASSENGERS, type CastMember } from "./cast";
import { stance, dl } from "./acting";
import { D_SCALE, FRAMES, STALL, KETTLE, TOWER, BIN, ROLL, LINE_Y, BOARD, EXS, type Shot } from "./layout";
import type { XBeats } from "./explain";
import { cue, S, lineWords } from "./words";

// ---------------- tools ----------------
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
export const pick = <T,>(f: number, k: Key<T>[]): T => { let v = k[0][1]; for (const [t, x] of k) if (f >= t) v = x; return v; };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const toD = (p: V3): V3 => [p[0] / D_SCALE, p[1] / D_SCALE, p[2] / D_SCALE];
const D2 = (m: XZ): XZ => [m[0] / D_SCALE, m[1] / D_SCALE];
const towards = (p: XZ, q: XZ) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dist2 = (a: XZ, b: XZ) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pulse = (f: number, a: number, b: number) => Math.sin(Math.PI * clamp((f - a) / (b - a)));

// ---------------- beats: every one is a word ----------------
export const B = {
  vest1: cue("old vest"), drank: cue("drank"), drop1: cue("drop", 1),
  s2: S(2), busiest: cue("busiest"), s3: S(3), rags: cue("rags"), museum: cue("museum"),
  s4: S(4), stacks: cue("stacks"), tall: cue("tall"), kettle4: cue("kettle", 2),
  s5: S(5), future: cue("future"), says: cue("says"),
  s6: S(6), points: cue("points"), hello: cue("hello"), grandpa6: cue("grandpa", 1),
  s7: S(7), washes: cue("washes"), hangs7: cue("hangs", 1), dry7: cue("dry", 1),
  s8: S(8), rips: cue("rips"), drop8: cue("drop", 2),
  s9: S(9), swells: cue("swells"), mountain: cue("mountain"),
  s10: S(10), week: cue("week"), wrong: cue("wrong"),
  s11: S(11), express: cue("express"), pulls: cue("pulls"), passengers: cue("passengers"),
  s12: S(12), shoves: cue("shoves"), tips: cue("tips"), wave: cue("wave", 1), rolls: cue("rolls"), platform12: cue("platform", 1),
  s13: S(13), throws: cue("throws"), tower: cue("tower"), melts: cue("melts"), porridge: cue("porridge"),
  s14: S(14), apart: cue("apart"),
  s15: S(15), fibres15: cue("fibres", 1), hands: cue("hands", 1), sticky: cue("sticky"),
  s16: S(16), slides: cue("slides"), letgo: cue("let go"), strength: cue("strength"),
  s17: S(17), twisted: cue("twisted"), threads: cue("threads"), woven: cue("woven"), net: cue("net"),
  s18: S(18), cotton: cue("cotton"), stronger: cue("stronger"),
  s19: S(19), soaks1: cue("soaks", 1), wrings: cue("wrings"), soaks2: cue("soaks", 2),
  s20: S(20), dry20: cue("dry", 2), guard: cue("guard"), blows: cue("blows"), whistle: cue("whistle"),
  s21: S(21), hangs21: cue("hangs", 2), kitchenova: cue("kitchenovas"), reusable: cue("reusable"), bamboo: cue("bamboo"), kettle21: cue("kettle", 4), just: cue("just before"),
};
export const END0 = 1850;               // the last shot: the hook framing again
export const XB: XBeats = { s15: B.s15, hands: B.hands, sticky: B.sticky, s16: B.s16, slides: B.slides, letgo: B.letgo, strength: B.strength, s17: B.s17, twisted: B.twisted, threads: B.threads, woven: B.woven, net: B.net,
  s18: B.s18, cotton: B.cotton, stronger: B.stronger, end: B.s19 };
/** hook time: F at the start, F − FRAMES at the end (so the end flows into f0); null elsewhere */
export const hk = (F: number): number | null => (F < B.s2 ? F : F >= END0 ? F - FRAMES : null);

// ---------------- day and night ----------------
export function nightAt(F: number): number {
  if (F >= B.s7 && F < B.s8) return 1;
  const dip = (f: number) => (F >= f - 9 && F < f + 9 ? 0.92 * Math.sin(Math.PI * (F - (f - 9)) / 18) : 0);
  return F >= B.s10 && F < B.s11 ? Math.max(dip(B.s10 + 12), dip(B.s10 + 32)) : 0;
}

// ---------------- the camera ----------------
type ShotDef = { id: string; f0: number; cam: (F: number, a: number, b: number) => Shot };
const drift = (p0: V3, p1: V3, t0: V3, t1: V3, fov: number) => (F: number, a: number, b: number): Shot => {
  const u = clamp((F - a) / Math.max(1, b - a)); return { pos: mix3(p0, p1, u), target: mix3(t0, t1, u), fov, roll: 0 }; };
const shake = (s: Shot, F: number, f: number, amp = 0.02, len = 10): Shot => { const k = F >= f && F < f + len ? amp * (1 - (F - f) / len) : 0;
  return { ...s, pos: add(s.pos, [k * Math.sin(F * 3.1), k * Math.cos(F * 2.7), 0]), target: add(s.target, [k * Math.sin(F * 2.3), k * Math.cos(F * 3.7), 0]) }; };
type CamKey = [number, V3, V3, number];
const keyed = (k: CamKey[]) => (F: number): Shot => ({ pos: trackV(F, k.map((x) => [x[0], x[1]] as Key<V3>)), target: trackV(F, k.map((x) => [x[0], x[2]] as Key<V3>)), fov: trackN(F, k.map((x) => [x[0], x[3]] as Key<number>)), roll: 0 });
const ex = (p: V3): V3 => add(EXS, p);
/** the hook camera, on h: low in front of the stall looking up at the tipping kettle; it sinks to the flood as the vest lands */
const hookCam = (h: number): Shot => {
  const drop = smooth(clamp((h - 40) / 40)), u = clamp((h + 40) / 80);
  const pos = mix3([0.8, 1.04, 0.86], [0.66, 0.98, 0.6], u), tgt = mix3([0.52, 1.11, -0.85], [0.47, 1.08, -0.85], u);
  return { pos: mix3(pos, [0.45, 1.2, 1.55], drop), target: mix3(tgt, [0.12, 0.12, 0.22], drop), fov: 60, roll: 0 }; };
export const SWEEPS: { f0: number; f1: number }[] = [];
const sweep = (f0: number, f1: number) => { SWEEPS.push({ f0, f1 }); return [f0, f1]; };
const [w0, w1] = sweep(B.s17 - 6, B.s17 + 4), [v0, v1] = sweep(B.s18 - 6, B.s18 + 4);
export const SHOTS: ShotDef[] = [
  { id: "hook", f0: 0, cam: (F) => hookCam(F) },
  { id: "station", f0: B.s2, cam: drift([2.6, 2.9, 7.2], [1.7, 1.55, 4.4], [-0.1, 2.3, -1.6], [0.0, 1.05, -1.0], 66) },
  { id: "owner", f0: B.s3, cam: keyed([[B.s3, [-0.7, 1.45, 1.75], [-1.35, 1.22, -0.7], 58], [B.s4 - 2, [-0.62, 1.42, 1.72], [-1.3, 1.2, -0.7], 58], [B.stacks + 6, [-0.55, 1.36, 1.78], [-0.95, 1.15, -0.7], 60], [B.tall + 2, [-0.15, 1.36, 1.92], [-0.12, 1.15, -0.75], 62], [B.s5, [-0.12, 1.35, 1.86], [-0.12, 1.15, -0.75], 62]]) },
  { id: "future", f0: B.s5, cam: drift([-0.95, 0.85, 0.55], [-1.05, 0.82, 0.42], [-1.45, 1.32, -0.8], [-1.45, 1.34, -0.8], 52) },
  { id: "grandpa", f0: B.s6, cam: (F, a, b) => shake(drift([-0.62, 1.45, 2.45], [-0.58, 1.42, 2.2], [-0.62, 1.2, -1.0], [-0.6, 1.2, -1.0], 64)(F, a, b), F, B.hello, 0.012) },
  { id: "night", f0: B.s7, cam: drift([0.85, 1.15, 2.1], [0.7, 1.12, 1.9], [-0.45, 0.85, -0.3], [-0.5, 0.95, -0.35], 62) },
  { id: "sheets", f0: B.s8, cam: drift([-0.55, 1.48, 1.85], [-0.72, 1.4, 1.48], [-0.7, 1.05, -0.65], [-0.76, 1.05, -0.65], 62) },
  { id: "mountain", f0: B.s9, cam: keyed([[B.s9, [-0.85, 0.5, 1.3], [-1.6, 0.65, -0.3], 58], [B.mountain + 8, [-0.7, 0.62, 1.75], [-1.62, 1.6, -0.3], 64], [B.s10 + 6, [-0.4, 0.85, 2.6], [-1.2, 1.3, -0.5], 66], [B.s11, [0.2, 1.1, 3.4], [-0.9, 1.2, -0.7], 66]]) },
  { id: "express", f0: B.s11, cam: keyed([[B.s11, [-6.6, 1.0, 0.6], [12, 1.8, -3.2], 62], [B.passengers - 6, [-6.2, 1.05, 0.45], [-1.0, 1.4, -2.9], 62], [B.s12, [-6.0, 1.08, 0.4], [-0.2, 1.3, -2.6], 62]]) },
  { id: "spill", f0: B.s12, cam: keyed([[B.s12, [2.9, 1.45, 2.25], [0.45, 0.95, -0.9], 62], [B.tips + 6, [2.6, 1.4, 2.2], [0.4, 0.95, -0.85], 62], [B.rolls, [0.4, 1.15, 2.7], [-2.6, 0.3, -0.3], 66], [B.s13, [0.2, 1.15, 2.7], [-3.2, 0.3, -0.3], 66]]) },
  { id: "throw", f0: B.s13, cam: drift([0.6, 1.32, 2.25], [0.45, 1.3, 2.1], [-2.0, 0.65, -0.5], [-2.25, 0.6, -0.5], 64) },
  { id: "soggy", f0: B.s14, cam: keyed([[B.s14, [-0.62, 1.22, 1.55], [-1.0, 1.08, -0.12], 56], [B.apart, [-0.75, 1.16, 1.05], [-1.0, 1.05, -0.12], 52], [B.s15, [-0.82, 1.12, 0.75], [-1.0, 1.05, -0.12], 48]]) },
  { id: "explain", f0: B.s15, cam: keyed([
    [B.s15, ex([0.1, 2.6, 1.9]), ex([0, 0, 0]), 58], [B.sticky, ex([0.25, 1.35, 1.25]), ex([0, 0, -0.05]), 58], [B.s16, ex([0.15, 1.3, 1.25]), ex([0, 0, 0]), 58], [B.letgo, ex([-0.1, 1.55, 1.45]), ex([0, 0, 0]), 60],
    [w0, ex([0.0, 1.75, 1.6]), ex([0, 0, 0]), 60], [w1, ex([0.45, 0.55, 1.45]), ex([0, 0.2, 0]), 58], [B.threads, ex([0.35, 0.65, 1.4]), ex([0, 0.18, 0]), 58], [B.woven + 6, ex([0.1, 1.9, 1.35]), ex([0, 0.05, 0]), 60],
    [v0, ex([0.05, 1.95, 1.4]), ex([0, 0.05, 0]), 60], [v1, ex([0.0, 0.75, 2.1]), ex([0, 0.5, 0]), 54], [B.s19, ex([0.0, 0.72, 1.7]), ex([0, 0.55, 0]), 52]]) },
  { id: "soak", f0: B.s19, cam: drift([-1.75, 0.95, 3.05], [-2.0, 0.84, 2.5], [-2.6, 0.38, 0.62], [-2.66, 0.38, 0.6], 58) },
  { id: "whistle", f0: B.s20, cam: (F, a, b) => shake(drift([-1.3, 1.5, 3.7], [-1.45, 1.48, 3.5], [-2.75, 1.05, -0.6], [-2.8, 1.05, -0.65], 62)(F, a, b), F, B.whistle, 0.01) },
  { id: "roll", f0: B.s21, cam: keyed([[B.s21, [1.75, 1.42, 1.7], [1.05, 1.22, -0.5], 58], [B.hangs21 + 4, [1.55, 1.38, 1.25], [1.22, 1.28, -0.35], 54], [B.kitchenova - 2, [1.5, 1.37, 1.12], [1.24, 1.29, -0.32], 54]]) },
  { id: "label", f0: B.kitchenova - 2, cam: drift([1.32, 1.33, 0.48], [1.31, 1.32, 0.36], [1.29, 1.31, -0.26], [1.29, 1.31, -0.26], 46) },
  { id: "wring", f0: B.reusable + 8, cam: drift([1.25, 1.38, 1.8], [1.25, 1.36, 1.6], [1.3, 1.18, -0.7], [1.3, 1.2, -0.7], 62) },
  { id: "end", f0: END0, cam: (F) => hookCam(F - (FRAMES - 1)) },   // the last frame's camera is frame 0's: the loop closes
];
export function shotAt(F: number) {
  let i = 0; for (let k = 0; k < SHOTS.length; k++) if (F >= SHOTS[k].f0) i = k;
  const s = SHOTS[i], end = i + 1 < SHOTS.length ? SHOTS[i + 1].f0 : FRAMES;
  return { id: s.id, index: i, shot: s.cam(F, s.f0, end) };
}
const camXZ = (F: number): XZ => { const p = shotAt(F).shot.pos; return [p[0], p[2]]; };
const toCam = (F: number, at: XZ, turn: number, max = 1.2) => { let d = towards(at, camXZ(F)) - turn; d = Math.atan2(Math.sin(d), Math.cos(d)); return turn + clamp(d, -max, max); };

// ---------------- walks with planted feet (from the chicken short) ----------------
type Feet = { footR: Foot; footL: Foot; bob: number };
const FOOT_Y = 0.034;
function walker(path: (f: number) => XZ, f0: number, f1: number, L0: number, o: { lift: number; width: number; close?: number }) {
  const fe = f1 - (o.close ?? 6), N = Math.max(4, Math.ceil((fe - f0) * 4)), ts: number[] = [], ds: number[] = [], ps: XZ[] = [];
  let d = 0, prev = path(f0); for (let i = 0; i <= N; i++) { const t = f0 + ((fe - f0) * i) / N, p = path(t); d += dist2(p, prev); prev = p; ts.push(t); ds.push(d); ps.push(p); }
  const Dd = Math.max(1e-6, d), n = Math.max(1, Math.round(Dd / L0)), L = Dd / n;
  const station = (sd: number): { p: XZ; h: number } => { sd = clamp(sd, 0, Dd); let i = 1; while (i < N && ds[i] < sd) i++; const u = (sd - ds[i - 1]) / Math.max(1e-9, ds[i] - ds[i - 1]);
    const p = lin2(ps[i - 1], ps[i], clamp(u)), a = ps[Math.max(0, i - 2)], b = ps[Math.min(N, i + 1)]; return { p, h: dist2(a, b) > 1e-6 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : 0 }; };
  const distAt = (t: number) => { const x = clamp((t - f0) / Math.max(1e-6, fe - f0)) * N, i = Math.min(N - 1, Math.floor(x)); return mix(ds[i], ds[i + 1], x - i); };
  const place = (sd: number, side: number): V3 => { const s = station(sd), r: XZ = [-Math.cos(s.h), Math.sin(s.h)]; return [s.p[0] + r[0] * side * o.width, 0, s.p[1] + r[1] * side * o.width]; };
  return (F: number): Feet & { hips: XZ; heading: number } => {
    const dd = distAt(F), hips = path(clamp(F, f0, fe)), hd = station(dd).h;
    const foot = (side: number) => {
      let from = 0, to = 0, q = 0, sw = false;
      for (let i = side > 0 ? 1 : 2; i <= n; i += 2) { const a = Math.max(0, (i - 2) * L), b = Math.min(Dd, i * L);
        if (dd >= i * L - 1e-9) { from = to = b; continue; } if (dd > (i - 1) * L) { from = a; to = b; q = (dd - (i - 1) * L) / L; sw = true; } break; }
      const closer = n % 2 === 1 ? -1 : 1;
      if (side === closer && F > fe) { from = (n - 1) * L; to = Dd; q = clamp((F - fe) / Math.max(1, f1 - fe)); sw = q < 1; if (!sw) from = to = Dd; }
      const w = sw ? mix3(place(from, side), place(to, side), smooth(q)) : place(to, side);
      return { w, h: station(sw ? mix(from, to, q) : to).h, lift: sw ? Math.sin(Math.PI * q) : 0, q: sw ? q : 0 }; };
    const un = (f: { w: V3; h: number; lift: number; q: number }): Foot => ({ p: [f.w[0] / D_SCALE, FOOT_Y + f.lift * o.lift, f.w[2] / D_SCALE], heading: f.h, toe: 0.5 * Math.sin(Math.PI * f.q) });
    const R = foot(1), Lf = foot(-1);
    return { footR: un(R), footL: un(Lf), bob: 0.05 * Math.max(R.lift, Lf.lift), hips, heading: hd };
  };
}

// ---------------- a standing pose with world-space hands (metres), for characters of any size, on the ground or on the duckboard ----------------
type StandOpt = { lean?: [number, number]; head?: Pose3["head"]; dy?: number; feet?: { footR: Foot; footL: Foot }; up?: number; weight?: 1 | -1; open?: number; elbowR?: V3; elbowL?: V3; blinks?: number[] };
/** at (m), turn; hands: world metres (V3) or body-relative [right, up, front] in D (tagged rel). up = the floor height (m) under the feet. */
type Hand = { w: V3 } | { r: V3 };
const W = (p: V3): Hand => ({ w: p }), Rl = (p: V3): Hand => ({ r: p });
function stand(F: number, m: CastMember, at: XZ, turn: number, hR: Hand, hL: Hand, face: Face, o: StandOpt = {}): Pose3 {
  const k = m.style.size ?? 1, up = (o.up ?? 0) / D_SCALE, breath = 0.012 * Math.sin(F / 19 + at[0]);
  const blink = blinkAt(F, o.blinks ?? [40, 190, 330, 520, 690, 880, 1060, 1240, 1420, 1600, 1780].map((b) => b + Math.round(at[0] * 7) % 11));
  const p = stance({ at: D2(at), turn, weight: o.weight ?? 1, open: o.open ?? 0.04, lean: o.lean, dy: breath + (o.dy ?? 0), head: o.head ?? { turn: toCam(F, at, turn, 0.9), tilt: 0.04 },
    handR: [0, 0, 0], handL: [0, 0, 0], handRAt: [0, 0, 0], handLAt: [0, 0, 0], elbowR: o.elbowR ?? dl(turn, 1, -0.4, -0.3), elbowL: o.elbowL ?? dl(turn, -1, -0.4, -0.3), face: { ...face, blink: Math.max(blink, face.blink ?? 0) } });
  const hips = p.hips, piv: V3 = [hips[0], 0, hips[2]];
  // planted feet are world positions: the builder scales a character of size k about its hips, so place them at 1/k from the hips (they land where they were planted)
  if (o.feet) { const un = (f: Foot): Foot => ({ ...f, p: [piv[0] + (f.p[0] - piv[0]) / k, f.p[1], piv[2] + (f.p[2] - piv[2]) / k] }); p.footR = un(o.feet.footR); p.footL = un(o.feet.footL); }
  const res = (h: Hand): V3 => ("r" in h ? local(hips, turn, ...h.r) : (() => { const w = toD(h.w); return [piv[0] + (w[0] - piv[0]) / k, (w[1] - up) / k, piv[2] + (w[2] - piv[2]) / k] as V3; })());
  p.handR = res(hR); p.handL = res(hL);
  if (up) { const lift = (v: V3): V3 => [v[0], v[1] + up, v[2]]; p.hips = lift(p.hips); p.handR = lift(p.handR); p.handL = lift(p.handL); p.footR = { ...p.footR, p: lift(p.footR.p) }; p.footL = { ...p.footL, p: lift(p.footL.p) }; }
  return p; }

// ---------------- faces ----------------
const BF = BOY.face, OF = OWNER.face;
const B_HAPPY: Face = { ...BF, eyes: "arc", mouth: "smile" }, B_GRIN: Face = { ...BF, eyes: "arc", mouth: "laugh" }, B_SHOCK: Face = { ...BF, eyes: "O", mouth: "o", brows: { ang: 0.3, height: 0.1 } };
const B_SULK: Face = { ...BF, eyes: "moon", lid: 0.35, mouth: "line", brows: { ang: -0.28, height: -0.01 } }, B_FOCUS: Face = { ...BF, eyes: "moon", lid: 0.5, mouth: "smirk", brows: { ang: -0.1, height: 0 } };
const B_DROP: Face = { ...BF, eyes: "line", mouth: "wavy", brows: { ang: 0.2, height: 0.04 } }, B_TIRED: Face = { ...BF, eyes: "line", mouth: "line" };
const O_SMUG: Face = { ...OF }, O_LAUGH: Face = { ...OF, eyes: "arc", mouth: "laugh", brows: { ang: 0.1, height: 0.04 } }, O_YUCK: Face = { ...OF, eyes: "line", mouth: "wavy", brows: { ang: 0.25, height: 0.06 } };
const O_PANIC: Face = { ...OF, eyes: "O", mouth: "o", brows: { ang: 0.35, height: 0.1 } }, O_SAD: Face = { ...OF, eyes: "moon", lid: 0.7, mouth: "wavy", brows: { ang: 0.3, height: 0.06 } }, O_PROUD: Face = { ...OF, eyes: "arc", mouth: "smile" };
const O_FIERCE: Face = { ...OF, eyes: "moon", lid: 0.35, mouth: "teeth", brows: { ang: -0.3, height: -0.01 } };
const P_CHEER = (f: Face): Face => ({ ...f, eyes: "arc", mouth: "laugh" }), P_SHOCK = (f: Face): Face => ({ ...f, eyes: "O", mouth: "o", brows: { ang: 0.3, height: 0.1 } });

// ---------------- places ----------------
const BOY_HOME: XZ = [0.35, -1.38], BOY_KET: XZ = [0.98, -1.3], OWN_HOME: XZ = [-1.38, -0.78], THROW_AT: XZ = [-1.0, -0.12];
const KTOP: V3 = [KETTLE.at[0], KETTLE.at[1], KETTLE.at[2]];
const towerTop = (): V3 => [TOWER.at[0], TOWER.at[1] + 4 * TOWER.h, TOWER.at[2]];
const FLOOD = { front: -5.2, tail: 0.5, za: -2.4, zb: 1.0 };
const SOAK_AT: V3 = [-2.55, 0.01, 0.72], BUCKET_19: V3 = [-2.25, 0, 0.98], BUCKET_7: V3 = [-0.25, 0, 0.29];

// ---------------- the KETTLE: tipping about its front-bottom edge ----------------
/** tip angle (rad, forward = +z) */
export function kettleTip(F: number): number {
  const up = (u: number) => 0.62 * (1 - u / -14) ** 2, fall = (u: number) => 0.62 + 0.88 * (1 - (1 - clamp(u / 20)) ** 2);   // the same slope at the seam
  const h = hk(F); if (h !== null) return h < -14 ? 0 : h < 0 ? up(h) : fall(h);
  if (F >= B.tips - 14 && F < B.s14) return F < B.tips ? up(F - B.tips) : fall(F - B.tips);
  if (F >= B.s14 && F < B.s21) return F < B.s19 ? 1.5 : 0;
  return 0; }
/** the kettle's bottom centre for a tip angle (pivot = its front-bottom edge, local z = +0.2); the spout looks front-left (yaw), so it tips in 3/4 profile */
export const KETTLE_YAW = -0.6;
export const kettleAt = (tip: number): { at: V3; rotX: number; yaw: number } => { const e = 0.2, fwd = e - e * Math.cos(tip), sy = Math.sin(KETTLE_YAW), cy = Math.cos(KETTLE_YAW);
  return { at: [KETTLE.at[0] + sy * fwd, KETTLE.at[1] + e * Math.sin(tip), KETTLE.at[2] + cy * fwd], rotX: tip, yaw: KETTLE_YAW }; };
/** the chai pouring out of the spout: on, how long it has poured (s), how long since it stopped (cut, s) */
export function pourAt(F: number): { on: boolean; age: number; cut: number } {
  const h = hk(F); if (h !== null) { const hs = -8, he = 70; return { on: h > hs && h < he + 25, age: (h - hs) / 30, cut: (he - hs) / 30 }; }
  const s = B.tips - 2, e = B.tips + 60; if (F > s && F < e + 25) return { on: true, age: (F - s) / 30, cut: (e - s) / 30 };
  return { on: false, age: 0, cut: 1e9 }; }

// ---------------- the FLOOD: a puddle in front of the stall (hook), the wave down the platform (S12-S19) ----------------
export function puddleAt(F: number): { r: number; at: V3 } {
  const h = hk(F), land: V3 = [0.1, 0.006, 0.42];
  if (h !== null) { const grow = 1.3 * smooth(clamp((h - 6) / 34)), shrink = 1 - smooth(clamp((h - B.drank + 4) / 28)); return { r: grow * shrink, at: mix3([0.2, 0.006, 0.05], land, 1 - shrink) }; }
  if (F >= B.tips && F < B.s14) return { r: 1.2 * smooth(clamp((F - B.tips - 4) / 24)), at: [0.2, 0.006, 0.05] };
  return { r: 0, at: land }; }
export function waveAt(F: number): { show: boolean; front: number; h: number; tail: number; za: number; zb: number; puddle: number; absorb: number; dir: number } {
  const off = { show: false, front: 0, h: 0, tail: 0, za: FLOOD.za, zb: FLOOD.zb, puddle: 0, absorb: 0, dir: -1 };
  if (F < B.wave - 4 || F >= B.s20) return off;
  if (F >= B.s14 && F < B.s19) return { ...off, show: true, front: FLOOD.front, h: 0.06, tail: FLOOD.tail, puddle: 0.035 };
  if (F >= B.s19) { const a = 0.5 * smooth(clamp((F - B.soaks1 - 2) / 20)) + 0.5 * smooth(clamp((F - B.soaks2 - 2) / 16));
    return { ...off, show: a < 0.995, front: mix(FLOOD.front, SOAK_AT[0] - 0.6, a), h: 0.06, tail: mix(FLOOD.tail, SOAK_AT[0] + 0.6, a), puddle: 0.035, absorb: a }; }
  const u = clamp((F - (B.wave - 4)) / (B.melts + 10 - (B.wave - 4))), front = mix(0.4, FLOOD.front, 1 - (1 - u) ** 1.6), h = mix(0.48, 0.06, smooth(u)) * smooth(clamp((F - (B.wave - 4)) / 10));
  return { ...off, show: true, front, h, tail: FLOOD.tail, puddle: 0.035 * smooth(clamp((F - B.wave) / 20)) }; }

// ---------------- the PAPER TOWER: built in S4, thrown in S13 ----------------
const THROW = Array.from({ length: 10 }, (_, j) => { const idx = 9 - j, f = B.throws + j * 4; const land: V3 = [-2.1 - 0.23 * j, 0.05, -1.0 + ((j * 7) % 10) / 10 * 1.7]; return { idx, f, land }; });
export function rollsAt(F: number): { show: boolean; at: V3; rot: number; melt: number; soak: number }[] {
  const homes: V3[] = []; for (let row = 0; row < 4; row++) for (let k = 0; k < 4 - row; k++) homes.push([TOWER.at[0] + (k - (3 - row) / 2) * (2 * TOWER.r + 0.004), TOWER.at[1] + row * (TOWER.h + 0.002), TOWER.at[2]]);
  return homes.map((home, i) => {
    if (F < B.stacks || F >= B.s14) return { show: false, at: home, rot: 0, melt: 0, soak: 0 };
    const placed = B.stacks + 2 + i * 5.2; if (F < placed - 4) return { show: false, at: home, rot: 0, melt: 0, soak: 0 };
    const drop = clamp((placed - F) / 4); let at: V3 = [home[0], home[1] + 0.12 * drop * drop, home[2]];
    const t = THROW.find((x) => x.idx === i)!; if (F >= t.f) { const fly = 12, u = clamp((F - t.f) / fly), hand: V3 = [THROW_AT[0] + 0.2, 1.4, THROW_AT[1] + 0.05];
      const a = u < 0.15 ? mix3(home, hand, u / 0.15) : (() => { const v = (u - 0.15) / 0.85, p = mix3(hand, t.land, v); return [p[0], p[1] + 0.9 * Math.sin(Math.PI * v), p[2]] as V3; })();
      at = a; const landed = F >= t.f + fly, melt = landed ? smooth(clamp((F - Math.max(t.f + fly, B.melts - 6 + (i % 4) * 3)) / 16)) : 0;
      return { show: true, at, rot: landed ? 0 : (F - t.f) * 0.5, melt, soak: landed ? 1 : 0 }; }
    return { show: true, at, rot: 0, melt: 0, soak: 0 }; }); }

// ---------------- the BIN's fill ----------------
export const binFill = (F: number) => { if (hk(F) !== null || F < B.s3) return 0.04; if (F < B.s8) return 0.06; if (F < B.s9) return 0.06 + 0.035 * SHEETS.filter((s) => F >= s.f + 22).length; if (F < B.s10) return 0.17 + 0.83 * smooth(clamp((F - B.swells) / (B.mountain + 6 - B.swells))); if (F < B.s21) return 1; return 0.25; };
/** the morning SHEETS (S8): a drop, a rip, a wipe, a crumple, a throw into the bin */
export const SHEETS = [0, 1, 2].map((i) => ({ f: B.rips - 8 + i * 25 }));

// ---------------- GRANDPA (the vest) ----------------
export type VestState = { mode: "shoulder" } | { mode: "hand"; hand: "R" | "L"; ball: number; twist: number; soak: number; wash: number; fold?: number } | { mode: "world"; at: V3; rot: V3; fold: number; wave: number; soak: number; wash: number; flat?: boolean; puff?: number };
export function vestAt(F: number): VestState {
  const h = hk(F);
  if (h !== null) { if (h < 50) return { mode: "shoulder" };
    const land: V3 = [0.1, 0.012, 0.42]; if (h < 64) return { mode: "hand", hand: "R", ball: 0.5, twist: 0, soak: 0, wash: 0.5 };
    if (h < 78) { const u = (h - 64) / 14, hand: V3 = [0.8, 1.45, -1.1], p = mix3(hand, land, u); return { mode: "world", at: [p[0], p[1] + 0.7 * Math.sin(Math.PI * u), p[2]], rot: [-Math.PI / 2 * u, 0.4 * (1 - u), 2.5 * u], fold: 0.6 * (1 - u), wave: 1, soak: 0, wash: 0.5 }; }
    const soak = smooth(clamp((h - B.drank + 4) / 28)); return { mode: "world", at: land, rot: [-Math.PI / 2, 0, 0], fold: 0, wave: 0, soak, wash: 0, flat: true, puff: soak }; }
  if (F >= B.s7 && F < B.s8) { // the night wash: in the bucket, wrung, hung on the line
    if (F < B.hangs7 - 6) return { mode: "hand", hand: "R", ball: 0.6, twist: F > B.hangs7 - 22 ? smooth(clamp((F - (B.hangs7 - 22)) / 12)) * 1.2 : 0, soak: 0, wash: 1 };
    if (F < B.hangs7 + 2) return { mode: "hand", hand: "R", ball: 0, twist: 0, soak: 0, wash: 1, fold: 0 };
    return { mode: "world", at: [-0.55, LINE_Y, STALL.z1 + 0.035], rot: [0, 0, 0], fold: 0, wave: 0.5, soak: 0, wash: 1 }; }
  if (F >= B.s19 && F < B.s20) { const slap = (f: number) => F >= f - 3 && F < f + 22, wring = F >= B.wrings - 4 && F < B.soaks2 - 4;
    const soak = clamp(smooth(clamp((F - B.soaks1) / 18)) - (wring ? 0.5 * smooth(clamp((F - B.wrings) / 18)) : F >= B.soaks2 - 4 ? 0.5 : 0) + (F >= B.soaks2 ? 0.5 * smooth(clamp((F - B.soaks2) / 14)) : 0));
    if (slap(B.soaks1) || slap(B.soaks2)) return { mode: "world", at: SOAK_AT, rot: [-Math.PI / 2, 0, 0.3], fold: 0, wave: 0, soak, wash: 0, flat: true };
    if (wring) return { mode: "hand", hand: "R", ball: 0, twist: 2.2 * smooth(clamp((F - B.wrings + 2) / 18)), soak, wash: 0 };
    return { mode: "hand", hand: "R", ball: 0.35, twist: 0, soak, wash: 0 }; }
  if (F >= B.s20 && F < B.s21) return { mode: "hand", hand: "R", ball: 0, twist: 0, soak: 0.9, wash: 0 };
  return { mode: "shoulder" }; }

// ---------------- the KITCHENOVA roll and sheet (S21 and the hook) ----------------
export const rollHung = (F: number) => (hk(F) !== null ? true : F >= B.hangs21 + 2);
export const rollInHand = (F: number) => F >= B.s21 && F < B.hangs21 + 2;
/** the bamboo sheet in the owner's hands (S21): torn off, wrung into a rope, then held up whole by its top corners */
export const BAM0 = B.reusable + 8;
export function bambooAt(F: number): { show: boolean; mode: "hand" | "up"; twist: number; wipe: number } {
  const t0 = BAM0; if (F < t0 || F >= END0) return { show: false, mode: "hand", twist: 0, wipe: 0 };
  if (F < t0 + 28) return { show: true, mode: "hand", twist: 1.8 * smooth(clamp((F - t0 - 5) / 18)), wipe: 1 };
  return { show: true, mode: "up", twist: 1.8 * (1 - smooth(clamp((F - t0 - 28) / 8))), wipe: 1 }; }

// ---------------- the small POT and the boy's long pour (S2, S8, S10) ----------------
export function pourPot(F: number): { show: boolean; pour: boolean; hi: number } {
  if (F >= B.s2 && F < B.s3) return { show: true, pour: F > B.s2 + 18 && F < B.s3 - 6, hi: smooth(clamp((F - B.s2 - 6) / 14)) };
  if (F >= B.s8 && F < B.s9) return { show: true, pour: (F - B.s8) % 25 < 16 && F > B.s8 + 8, hi: 0.4 + 0.6 * pulse(((F - B.s8) % 25), 0, 25) };
  if (F >= B.s10 && F < B.s11) return { show: true, pour: (F - B.s10) % 20 < 12, hi: 0.6 + 0.4 * pulse(((F - B.s10) % 20), 0, 20) };
  return { show: false, pour: false, hi: 0 }; }

// ---------------- the TRAIN ----------------
export const trainAt = (F: number): number => { if (hk(F) !== null) return -16.5;
  if (F < B.s11 - 8) return 99; if (F < 838) { const u = clamp((F - (B.s11 - 8)) / (838 - (B.s11 - 8))); return -16.5 + 66.5 * (1 - u) ** 2; }
  if (F < B.whistle + 2) return -16.5; if (F < B.s21) return -16.5 - 0.5 * ((F - B.whistle - 2) / 30) ** 2 * 30; return 99; };

// ================= the BOY =================
const lean2 = (turn: number, a: number): [number, number] => [Math.sin(turn) * a, Math.cos(turn) * a];
export function boyPose(F: number): Pose3 | null {
  const m = BOY, h = hk(F), up = BOARD.top;
  const behind = (at: XZ, hR: Hand, hL: Hand, face: Face, o: StandOpt = {}) => stand(F, m, at, 0.05, hR, hL, face, { up, ...o });
  // ---- the hook: shoved into the kettle; rips Grandpa off and throws it; cheers
  if (h !== null) { const shove = h < 14 ? pulse(h, -22, 14) : 0, at: XZ = BOY_KET;
    const hR: Hand = h < 44 ? W([0.78 + 0.1 * shove, 1.25 + 0.25 * shove, -1.05]) : h < 64 ? W(trackV(h, [[44, [0.75, 1.2, -1.05]], [52, [0.62, 1.15, -1.25]], [58, [0.85, 1.6, -1.35]], [64, [0.8, 1.45, -0.95]]])) : h < 104 ? W([0.82, 1.05, -0.9]) : W([0.95, 1.75, -1.2]);
    const hL: Hand = h < 44 ? W([0.4 + 0.2 * shove, 1.3 + 0.2 * shove, -0.95]) : h < 104 ? W([0.62, 1.12, -0.95]) : W([0.55, 1.75, -1.2]);
    const face = h < -6 ? B_FOCUS : h < 46 ? B_SHOCK : h < 80 ? B_FOCUS : h < 104 ? B_SHOCK : B_GRIN;
    return stand(F, m, at, 0.1, hR, hL, face, { up, lean: [-0.35 * shove, 0.15 * (h > 58 && h < 70 ? 1 : 0)], head: { turn: 0.25, tilt: h > 70 && h < 104 ? 0.25 : 0.05 } }); }
  // ---- S2: the long pour from a small pot (high) into a glass (low)
  if (F >= B.s2 && F < B.s3) { const pp = pourPot(F); return behind(BOY_HOME, W([0.63, 1.08 + 0.22 * pp.hi, -1.0]), W([0.38, 0.98, -0.95]), F > B.busiest ? B_HAPPY : B_FOCUS); }
  // ---- S3-S5: working behind the counter; S6: clutches Grandpa, sulks
  if (F >= B.s3 && F < B.s6) return behind(BOY_HOME, Rl([0.35, 0.55, 0.45]), Rl([-0.35, 0.5, 0.45]), F >= B.tall ? B_SULK : B_FOCUS);
  if (F >= B.s6 && F < B.s7) { const hug = ramp(F, B.hello - 4, B.hello + 4); return behind(BOY_HOME, Rl([0.35, 0.55, 0.45]), mix3H(Rl([-0.35, 0.5, 0.45]), Rl([0.1, 1.05, 0.25]), hug), hug > 0.5 ? B_SULK : B_FOCUS); }
  // ---- S7 (night): scrubs Grandpa in the bucket, stands, wrings it, hangs it on the line
  if (F >= B.s7 && F < B.s8) { const scrub = 0.06 * Math.sin(F * 0.9), crouch = 1 - ramp(F, B.hangs7 - 26, B.hangs7 - 16);
    if (crouch > 0) { const at: XZ = [-0.45, 0.0], turn = 0.6;
      return stand(F, m, at, turn, W([BUCKET_7[0] + 0.06 + scrub, 0.34, BUCKET_7[2]]), W([BUCKET_7[0] - 0.06 - scrub, 0.34, BUCKET_7[2] + 0.02]), B_TIRED, { dy: -0.55 * crouch, lean: lean2(turn, 0.35 * crouch) }); }
    const at: XZ = [-0.55, 0.02], turn = 3.0, reach = ramp(F, B.hangs7 - 8, B.hangs7);
    return stand(F, m, at, turn, W(mix3([-0.45, 0.95, -0.05], [-0.42, LINE_Y + 0.02, STALL.z1 + 0.04], reach)), W(mix3([-0.62, 0.95, -0.05], [-0.68, LINE_Y + 0.02, STALL.z1 + 0.04], reach)), B_TIRED, { head: { turn: turn, tilt: 0.2 * reach } }); }
  // ---- S8: the long pour again; S9: watches the mountain; S10: pours, pours
  if (F >= B.s8 && F < B.s9) { const pp = pourPot(F); return behind([0.15, -1.38], W([0.43, 1.08 + 0.22 * pp.hi, -1.0]), W([0.18, 0.98, -0.92]), B_FOCUS); }
  if (F >= B.s9 && F < B.s10) return behind([-0.55, -1.38], Rl([0.3, 0.5, 0.45]), Rl([-0.3, 0.5, 0.45]), B_DROP, { head: { turn: -0.7, tilt: -0.15 } });
  if (F >= B.s10 && F < B.s11) { const pp = pourPot(F); return behind(BOY_HOME, W([0.63, 1.08 + 0.22 * pp.hi, -1.0]), W([0.38, 0.98, -0.95]), B_FOCUS); }
  // ---- S11-S13: serving; shoved into the kettle; horrified
  if (F >= B.s11 && F < B.s14) { const shove = pulse(F, B.shoves - 2, B.tips + 6), at: XZ = BOY_KET;
    const face = F < B.shoves ? B_HAPPY : F < B.s13 ? B_SHOCK : B_SHOCK;
    const hR: Hand = F < B.shoves ? W([1.1, 1.15, -0.95]) : F < B.tips + 12 ? W([0.72, 1.3 + 0.2 * shove, -1.05]) : W([0.85, 1.55, -1.3]), hL: Hand = F < B.shoves ? W([0.75, 1.05, -0.95]) : F < B.tips + 12 ? W([0.45, 1.35, -0.95]) : W([0.6, 1.55, -1.3]);
    return stand(F, m, at, 0.1, hR, hL, face, { up, lean: [-0.4 * shove, 0] }); }
  // ---- S14: offstage; S19: kneels at the flood, slaps Grandpa down, wrings it into the bucket, slaps again
  if (F >= B.s19 && F < B.s20) { const at: XZ = [-2.75, 0.5], turn = 0.5, v = vestAt(F), down = v.mode === "world" ? 1 : 0;
    const slapK = Math.max(pulse(F, B.soaks1 - 6, B.soaks1 + 2), pulse(F, B.soaks2 - 6, B.soaks2 + 2));
    const wring = F >= B.wrings - 4 && F < B.soaks2 - 4, bk: V3 = [BUCKET_19[0], 0.55, BUCKET_19[2]];
    const hR: Hand = wring ? W(add(bk, [0.05, 0.18, 0])) : down ? W([SOAK_AT[0] + 0.12, 0.08, SOAK_AT[2] + 0.15]) : W([-2.45 + 0.1 * slapK, 0.55 + 0.35 * slapK, 0.8]);
    const hL: Hand = wring ? W(add(bk, [-0.05, 0.42, 0])) : down ? W([SOAK_AT[0] - 0.12, 0.08, SOAK_AT[2] + 0.15]) : W([-2.68, 0.52 + 0.3 * slapK, 0.8]);
    return stand(F, m, at, turn, hR, hL, wring ? B_FOCUS : F > B.soaks2 + 10 ? B_HAPPY : B_FOCUS, { dy: -0.6, lean: lean2(turn, down ? 0.45 : 0.25) }); }
  // ---- S20: holds the soaked Grandpa up, beaming
  if (F >= B.s20 && F < B.s21) { const at: XZ = [-2.1, 0.75]; return stand(F, m, at, 0.2, W([-2.0, 1.55, 0.88]), W([-2.27, 1.42, 0.88]), B_GRIN, { head: { turn: 0.2, tilt: 0.12 } }); }
  // ---- S21: watches the owner hang the roll; face drops; then grins with a thumbs-up
  if (F >= B.s21 && F < END0) { const grin = F >= B.reusable + 40; return behind([0.4, -1.38], grin ? W([0.62, 1.45, -1.05]) : Rl([0.35, 0.5, 0.45]), Rl([-0.35, 0.5, 0.45]), F < B.kitchenova ? B_HAPPY : grin ? B_GRIN : B_DROP, { head: { turn: 0.6, tilt: 0 } }); }
  return null; }
const mix3H = (a: Hand, b: Hand, t: number): Hand => ("r" in a && "r" in b ? Rl(mix3(a.r, b.r, t)) : t < 0.5 ? a : b);

// ================= the OWNER =================
export function ownerPose(F: number): Pose3 | null {
  const m = OWNER, at = OWN_HOME, turn = 0.55;
  const st = (hR: Hand, hL: Hand, face: Face, o: StandOpt = {}) => stand(F, m, o.feet ? at : at, turn, hR, hL, face, o);
  // the hook: at the left end, watching in horror (seen only at the edge of frame)
  if (hk(F) !== null) return st(Rl([0.5, 0.9, 0.3]), Rl([-0.5, 0.9, 0.3]), O_PANIC);
  // S2: arms folded, proud of his stall
  if (F >= B.s2 && F < B.s3) return st(Rl([0.05, 0.62, 0.42]), Rl([-0.05, 0.66, 0.42]), O_SMUG);
  // S3: a dirty rag pinched at arm's length, dropped into the bin on "museum"
  if (F >= B.s3 && F < B.s4) { const drop = ramp(F, B.museum - 6, B.museum + 2); return st(drop < 0.5 ? Rl([0.55, 1.0, 0.55]) : W([-1.6, 0.95, -0.3]), Rl([-0.4, 0.5, 0.2]), O_YUCK, { head: { turn: turn + 0.6, tilt: -0.15 } }); }
  // S4: stacks the rolls one by one, hand to the tower top
  if (F >= B.s4 && F < B.s5) { const n = Math.floor(clamp((F - B.stacks) / 5.2, 0, 9)), bob = pulse((F - B.stacks) % 5.2, 0, 5.2);
    const homes: V3[] = []; for (let row = 0; row < 4; row++) for (let k = 0; k < 4 - row; k++) homes.push([TOWER.at[0] + (k - (3 - row) / 2) * (2 * TOWER.r + 0.004), TOWER.at[1] + row * (TOWER.h + 0.002) + TOWER.h, TOWER.at[2] + 0.05]);
    const tgt = F < B.stacks ? ([-1.1, 1.1, -0.5] as V3) : add(homes[n], [0, 0.06 * bob, 0.06]);
    return st(W(tgt), W(add(tgt, [-0.22, -0.1 + 0.05 * bob, 0.1])), F > B.tall ? O_PROUD : O_SMUG, { lean: lean2(turn, 0.18) }); }
  // S5: "Paper is the future," a hand on the tower
  if (F >= B.s5 && F < B.s6) { const t = talk(F, lineWords("Paper is the future,")); return st(W([-1.05, 1.1, -0.62]), Rl([-0.2, 0.95, 0.35]), { ...O_PROUD, eyes: "moon", lid: 0.4, mouth: t.talking ? "talk" : "smile", talk: t.mouth }, { head: { turn: turn - 0.3, tilt: -0.1 } }); }
  // S6: points at Grandpa: "Hello, Grandpa!", laughing
  if (F >= B.s6 && F < B.s7) { const t = talk(F, lineWords("Hello, Grandpa!")), pt = ramp(F, B.points - 4, B.points + 4), laugh = F >= B.hello + 16;
    return st(mix3H(Rl([0.4, 0.5, 0.2]), Rl([0.85, 1.25, 0.7]), pt), Rl([-0.35, 0.75 + (laugh ? 0.15 * Math.sin(F * 1.2) : 0), 0.4]), laugh ? O_LAUGH : { ...O_SMUG, mouth: t.talking ? "talk" : "smirk", talk: t.mouth }, { lean: lean2(turn, laugh ? -0.12 : 0.05) }); }
  if (F >= B.s7 && F < B.s8) return null;
  // S8: a sheet for every drop: reach to the tower, wipe, crumple, throw to the bin
  if (F >= B.s8 && F < B.s9) { const s = [...SHEETS].reverse().find((x) => F >= x.f) ?? SHEETS[0], q = F - s.f;
    const tt = towerTop(), hand: V3 = q < 0 ? [-1.2, 1.1, -0.5] : q < 6 ? mix3([-1.2, 1.1, -0.5], add(tt, [0.05, 0.05, 0.08]), q / 6) : q < 16 ? mix3([-0.6, 0.92, -0.45], [-0.05, 0.92, -0.5], (q - 6) / 10) : q < 20 ? [-0.6, 1.1, -0.45] : mix3([-1.1, 1.35, -0.3], [-1.3, 1.1, -0.3], (q - 20) / 5);
    return st(W(hand), Rl([-0.4, 0.55, 0.25]), O_SMUG, { lean: lean2(turn, q > 5 && q < 18 ? 0.25 : 0.05) }); }
  // S9: proud beside his paper mountain (thumbs up over it)
  if (F >= B.s9 && F < B.s10) return stand(F, m, [-1.05, 0.05], -0.3, Rl([0.35, 1.25, 0.3]), Rl([-0.35, 0.5, 0.25]), O_PROUD, { head: { turn: -0.6, tilt: -0.12 } });
  if (F >= B.s10 && F < B.s11) return st(Rl([0.35, 0.6, 0.35]), Rl([-0.35, 0.6, 0.35]), O_SMUG);
  // S11-S12: counting the crowd, then panic
  if (F >= B.s11 && F < B.s13) return st(Rl([0.5, F > B.tips ? 1.0 : 0.55, 0.3]), Rl([-0.5, F > B.tips ? 1.0 : 0.55, 0.3]), F > B.tips ? O_PANIC : O_PROUD);
  // S13: throws his tower at the wave, roll after roll
  if (F >= B.s13 && F < B.s14) { const j = clamp(Math.floor((F - B.throws) / 4), 0, 9), q = ((F - B.throws) % 4 + 4) % 4, right = j % 2 === 0, active = F >= B.throws - 4 && F < B.throws + 42;
    const wind: V3 = [THROW_AT[0] + 0.25, 1.45, THROW_AT[1] + 0.1], fling: V3 = [THROW_AT[0] - 0.4, 1.25, THROW_AT[1] + 0.15], rest: Hand = Rl([0.4, 0.5, 0.2]);
    const arm = (on: boolean): Hand => (active && on ? W(mix3(wind, fling, q / 4)) : active ? W([THROW_AT[0] + 0.15, 1.05, THROW_AT[1] - 0.05]) : rest);
    return stand(F, m, THROW_AT, -1.0, arm(right), active ? arm(!right) : Rl([-0.4, 0.5, 0.2]), F < B.melts ? O_FIERCE : O_PANIC, { lean: lean2(-1.0, active ? 0.2 : 0) }); }
  // S14: the soggy roll collapses in his hands
  if (F >= B.s14 && F < B.s15) { const sag = ramp(F, B.s14 + 10, B.apart + 4); return stand(F, m, THROW_AT, 0.3, Rl([0.18 + 0.34 * sag, 0.98 - 0.22 * sag, 0.5]), Rl([-0.18 - 0.34 * sag, 0.98 - 0.22 * sag, 0.5]), sag > 0.5 ? O_SAD : O_PANIC, { head: { turn: turn - 0.3, tilt: 0.25 } }); }
  // S20: claps, sheepish
  if (F >= B.s20 && F < B.s21) { const c = 0.06 * Math.sin(F * 1.4); return stand(F, m, [-1.45, 0.05], 0.3, Rl([0.12 + c, 0.75, 0.45]), Rl([-0.12 - c, 0.75, 0.45]), O_SAD); }
  // S21: hangs the Kitchenova roll on its hook by the kettle; tears a sheet, wipes, wrings it, puts it over his shoulder
  if (F >= B.s21 && F < END0) { const at2: XZ = [1.72, -0.6], turn2 = -0.5, hook: V3 = [ROLL.at[0] + 0.15, ROLL.at[1] - 0.18, ROLL.at[2] + 0.07];
    const b = bambooAt(F); let hR: Hand = W(trackV(F, [[B.s21, [1.45, 1.1, -0.25]], [B.hangs21 - 8, [1.25, 1.42, -0.18]], [B.hangs21 + 2, hook], [B.hangs21 + 12, [1.35, 1.1, -0.2]]])), hL: Hand = Rl([-0.4, 0.5, 0.2]);
    if (b.show && b.mode === "hand") { const pull = smooth(clamp((F - BAM0 - 3) / 6)); hR = W([1.36, 1.3, -0.3]); hL = W(mix3([1.36, 1.24, -0.3], [1.36, 1.0 + 0.03 * Math.sin(F * 0.8), -0.3], pull)); }
    if (b.show && b.mode === "up") { const up = smooth(clamp((F - BAM0 - 28) / 8)); hR = W(mix3([1.36, 1.3, -0.3], [1.27, 1.3, -0.28], up)); hL = W(mix3([1.36, 1.0, -0.3], [1.55, 1.3, -0.28], up)); }
    return stand(F, m, at2, turn2, hR, hL, F < B.hangs21 + 4 ? O_SMUG : O_PROUD); }
  return null; }

// ================= the PASSENGERS and the GUARD =================
export type Extra = { m: CastMember; pose: Pose3 };
const P = PASSENGERS;
const WALKS = {
  s2a: walker((f) => trackP(f, [[B.s2 - 20, [-5.5, 1.6]], [B.s3 + 10, [3.8, 1.9]]]), B.s2 - 20, B.s3 + 10, 0.28, { lift: 0.5, width: 0.07, close: 0 }),
  s2b: walker((f) => trackP(f, [[B.s2 - 10, [5.2, 0.55]], [B.s3 + 6, [-3.2, 0.75]]]), B.s2 - 10, B.s3 + 6, 0.28, { lift: 0.5, width: 0.07, close: 0 }),
  s2c: walker((f) => trackP(f, [[B.s2, [-2.5, 3.2]], [B.s3, [2.8, 3.4]]]), B.s2, B.s3, 0.28, { lift: 0.5, width: 0.07, close: 0 }),
  out0: walker((f) => trackP(f, [[838, [1.62, -2.1]], [B.shoves - 2, [1.42, -1.15]]]), 838, B.shoves - 2, 0.28, { lift: 0.5, width: 0.07 }),
  out1: walker((f) => trackP(f, [[842, [1.9, -2.15]], [B.shoves + 4, [1.95, -0.55]]]), 842, B.shoves + 4, 0.28, { lift: 0.5, width: 0.07 }),
  out2: walker((f) => trackP(f, [[846, [1.9, -2.15]], [B.shoves + 8, [2.35, -0.95]]]), 846, B.shoves + 8, 0.28, { lift: 0.5, width: 0.07 }),
};
const walkPose = (F: number, m: CastMember, wk: ReturnType<typeof walker>, face: Face): Pose3 => { const w = wk(F), sw = 0.15 * Math.sin(F * 0.6);
  return stand(F, m, w.hips, w.heading, Rl([0.38, 0.45 + sw * 0.2, sw]), Rl([-0.38, 0.45 - sw * 0.2, -sw]), face, { feet: w, dy: -w.bob, head: { turn: toCam(F, w.hips, w.heading, 0.9), tilt: 0.03 } }); };
/** standing where a walk ended: the feet stay where the walk planted them */
const arrive = (F: number, m: CastMember, wk: ReturnType<typeof walker>, hR: Hand, hL: Hand, face: Face, o: StandOpt = {}): Pose3 => { const w = wk(F); return stand(F, m, w.hips, w.heading, hR, hL, face, { ...o, feet: w }); };
const hop = (F: number, f: number) => { const q = clamp((F - f) / 14); return q > 0 && q < 1 ? Math.sin(Math.PI * q) : 0; };
export function extrasAt(F: number): Extra[] {
  const out: Extra[] = [], put = (m: CastMember, pose: Pose3) => out.push({ m, pose });
  const idle = (m: CastMember, at: XZ, turn: number, face: Face, o: StandOpt & { hR?: Hand; hL?: Hand } = {}) => put(m, stand(F, m, at, turn, o.hR ?? Rl([0.38, 0.45, 0.1]), o.hL ?? Rl([-0.38, 0.45, 0.1]), face, o));
  const h = hk(F);
  if (h !== null) { // the crowd at the stall's right end: the big man shoves
    const sh = h < 14 ? pulse(h, -22, 14) : 0;
    idle(P[5], [1.36, -1.22], -0.9, P_SHOCK(P[5].face), { lean: [-0.35 * sh, 0], hR: Rl([0.4, 0.8, 0.4]), hL: Rl([-0.2, 0.85, 0.5]) });
    idle(P[2], [1.95, -0.55], -0.8, h > 0 ? P_SHOCK(P[2].face) : P[2].face, { hR: Rl([0.4, 1.0, 0.3]), hL: Rl([-0.4, 1.0, 0.3]) });
    return out; }
  if (F >= B.s2 && F < B.s3) { put(P[0], walkPose(F, P[0], WALKS.s2a, P[0].face)); put(P[1], walkPose(F, P[1], WALKS.s2b, P[1].face)); put(P[3], walkPose(F, P[3], WALKS.s2c, P[3].face));
    idle(GUARD, [-4.4, -1.65], 0.4, GUARD.face); idle(P[4], [1.75, -0.6], -0.6, { ...P[4].face, eyes: "arc", mouth: "smile" }, { hR: Rl([0.15, 0.75, 0.45]) }); return out; }
  if (F >= B.s10 && F < B.s11) { idle(P[4], [1.7, -0.6], -0.6, P[4].face, { hR: Rl([0.15, 0.75, 0.45]) }); idle(P[1], [-2.6, 0.2], 0.5, P[1].face); return out; }
  if (F >= 836 && F < B.s13) { // they pour out of the coach door and press round the stall
    { put(P[5], F < B.shoves - 2 ? walkPose(F, P[5], WALKS.out0, P[5].face) : arrive(F, P[5], WALKS.out0, Rl([0.4, 0.8, 0.45]), Rl([-0.25, 0.85, 0.5]), P_SHOCK(P[5].face), { lean: [-0.35 * pulse(F, B.shoves - 2, B.tips + 4), 0] }));
      put(P[2], F < B.shoves + 4 ? walkPose(F, P[2], WALKS.out1, P[2].face) : arrive(F, P[2], WALKS.out1, Rl([0.4, 1.0, 0.3]), Rl([-0.4, 1.0, 0.3]), F > B.tips ? P_SHOCK(P[2].face) : P[2].face));
      put(P[0], F < B.shoves + 8 ? walkPose(F, P[0], WALKS.out2, P[0].face) : arrive(F, P[0], WALKS.out2, Rl([0.3, 1.05, 0.4]), Rl([-0.3, 0.6, 0.3]), F > B.tips ? P_SHOCK(P[0].face) : P[0].face)); }
    if (F >= B.s12) { const j3 = hop(F, B.wave + 10), j4 = hop(F, B.rolls + 2), j1 = hop(F, B.platform12 - 2);
      idle(P[3], [-1.1, 0.65], 0.3, j3 > 0 ? P_SHOCK(P[3].face) : P[3].face, { dy: 0.5 * j3, hR: Rl([0.45, 0.6 + 0.5 * j3, 0.2]), hL: Rl([-0.45, 0.6 + 0.5 * j3, 0.2]) });
      idle(P[4], [-2.3, 0.1], 0.2, j4 > 0 ? P_SHOCK(P[4].face) : P[4].face, { dy: 0.5 * j4, hR: Rl([0.45, 0.6 + 0.5 * j4, 0.2]), hL: Rl([-0.45, 0.6 + 0.5 * j4, 0.2]) });
      idle(P[1], [-3.6, -0.6], 0.4, j1 > 0 ? P_SHOCK(P[1].face) : P[1].face, { dy: 0.5 * j1, hR: Rl([0.45, 0.6 + 0.5 * j1, 0.2]), hL: Rl([-0.45, 0.6 + 0.5 * j1, 0.2]) }); }
    else if (F >= 840) idle(P[3], [0.2, -2.0], 0.1, P[3].face);
    if (F >= B.s13) { /* S13: two stand ankle-deep in the flood, gaping */ }
    return out; }
  if (F >= B.s13 && F < B.s14) { idle(P[3], [-3.7, 0.2], 0.4, P_SHOCK(P[3].face), { hR: Rl([0.4, 1.0, 0.3]), hL: Rl([-0.4, 1.0, 0.3]) }); idle(P[1], [-4.4, -1.4], 0.5, P_SHOCK(P[1].face)); return out; }
  if (F >= B.s20 && F < B.s21) { const ch = (i: number) => 0.15 * Math.sin(F * 0.5 + i);
    [[0, [-3.2, 0.3]], [1, [-1.15, 0.2]], [2, [-2.35, -1.15]], [3, [-1.65, -0.65]], [4, [-3.9, -0.2]]].forEach(([i, at]) => { const k = i as number, p = at as XZ; idle(P[k], p, 0.3, P_CHEER(P[k].face), { hR: Rl([0.4, 1.15 + ch(k), 0.2]), hL: Rl([-0.4, 1.15 - ch(k), 0.2]), dy: 0.08 * Math.max(0, Math.sin(F * 0.5 + k)) }); });
    const blow = ramp(F, B.blows - 4, B.blows + 2);
    idle(GUARD, [-3.55, -1.5], 0.5, blow > 0.5 ? { ...GUARD.face, mouth: "o", eyes: "line" } : GUARD.face, { hR: Rl(mix3([0.38, 0.45, 0.1], [0.05, 1.42, 0.38], blow)), hL: Rl(mix3([-0.38, 0.45, 0.1], [-0.45, 1.6, 0.1], blow)) });
    return out; }
  return out; }

/** the guard's whistle and flag (S20): in his hands */
export const guardKit = (F: number) => ({ show: F >= B.s20 && F < B.s21, blow: ramp(F, B.blows - 4, B.blows + 2) });
export { THROW, FLOOD, SOAK_AT, BUCKET_19, BUCKET_7, KTOP };
