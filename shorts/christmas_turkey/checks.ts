// Christmas turkey · CHECKS WITHOUT RENDERING: the camera path and the contacts of the whole short, measured on every frame.
//   npx esbuild shorts/christmas_turkey/checks.ts --bundle --platform=node --outfile=out/ct_checks.cjs --loader:.json=json --log-level=error && node out/ct_checks.cjs
// Exit code 0 = all PASS, 1 = something FAILS. It only reports.
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, plane, capsuleAir, type P3, type Planted, type Touch } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { FRAMES, HEIGHT, D_SCALE, FRYER, FRIDGE, TABLE, TURKEY } from "./layout";
import { shotAt, SHOTS, B, LAUNCH, LAND, CAST_STORY, t1At, t2At, lifterAt, BRO_STEPS } from "./story";
import { HAND_R } from "./acting";

const m = (p: V3 | THREE.Vector3): P3 => (Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE]);
const joints = (pose: Pose3, F: number) => { const c = shotAt(F).shot.pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize()); };

// ---------- CAMERA ----------
const cuts = SHOTS.map((s) => s.f0).filter((f) => f > 0);
const cam = checkCamera({ frames: FRAMES - 1, height: HEIGHT, shot: (F) => shotAt(F).shot, cuts,
  sweeps: [{ f0: B.grandpa2 - 7, f1: B.grandpa2 + 4 }, { f0: LAUNCH - 1, f1: LAUNCH + 22 }, { f0: LAND - 23, f1: LAND - 3 }], limits: { maxCuts: cuts.length, loop: true } });
const perMin = (cuts.length / (FRAMES / 30)) * 60;

// ---------- CONTACTS ----------
type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const body = (pose: Pose3, width = 1): Cap[] => { const x = pose.hips[0] * D_SCALE, z = pose.hips[2] * D_SCALE, y = pose.hips[1], hr = DIM.headR + DIM.inkHead;
  return [{ x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE }, { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.2 - hr) * D_SCALE, r: hr * D_SCALE }]; };
const air = (A: Cap[], B2: Cap[]) => { let w = Infinity; for (const a of A) for (const b of B2) w = Math.min(w, capsuleAir(a, b)); return w; };
const boxAir = (c: Cap, b: { x0: number; x1: number; z0: number; z1: number; h: number }) => {
  if (c.y0 > b.h) return Infinity; const dx = Math.max(b.x0 - c.x, 0, c.x - b.x1), dz = Math.max(b.z0 - c.z, 0, c.z - b.z1); return Math.hypot(dx, dz) - c.r; };
const cylAir = (c: Cap, x: number, z: number, r: number, h: number) => (c.y0 > h ? Infinity : Math.hypot(c.x - x, c.z - z) - r - c.r);
const FRIDGE_BOX = { x0: FRIDGE.at[0] - FRIDGE.w / 2, x1: FRIDGE.at[0] + FRIDGE.w / 2, z0: FRIDGE.at[2] - FRIDGE.d / 2, z1: FRIDGE.at[2] + FRIDGE.d / 2, h: FRIDGE.h };
const TABLE_BOX = { x0: TABLE.at[0] - TABLE.w / 2, x1: TABLE.at[0] + TABLE.w / 2, z0: TABLE.at[2] - TABLE.d / 2, z1: TABLE.at[2] + TABLE.d / 2, h: TABLE.h };
const ids = CAST_STORY.map((c) => c.id), who = Object.fromEntries(CAST_STORY.map((c) => [c.id, c]));
const on = (id: string, F: number) => who[id].on(F), poseOf = (id: string, F: number) => who[id].pose(F), width = (id: string) => who[id].member.style.width ?? 1;

/** feet: planted spans found automatically (a jump of more than 5 cm in one frame is a change of mark at a cut) */
const ANKLE = 0.034 * D_SCALE, feet: Planted[] = [], toes: Touch[] = [];
for (const id of ids) for (const side of ["footR", "footL"] as const) {
  let a = -1; const f = (F: number) => m((poseOf(id, F) as any)[side].p as V3);
  const close = (s: number, e: number) => { if (a < 0 || e - s < 6) return;
    if (f(s)[1] - ANKLE > 0.02) { toes.push({ name: `${id} ${side} toe (relaxed leg)`, from: s, to: e, point: (F: number) => m((joints(poseOf(id, F), F) as any)[side === "footR" ? "toeR" : "toeL"]), surface: plane(ANKLE), maxGap: 0.01 }); return; }
    feet.push({ name: `${id} ${side}`, from: s, to: e, foot: f, ground: ANKLE, minOnGround: 1 }); };
  const stepping = (F: number) => id === "brother" && BRO_STEPS.some((s) => (s.side === "R") === (side === "footR") && F >= s.f0 && F <= s.f1);
  for (let F = 0; F < FRAMES; F++) { if (!on(id, F) || stepping(F)) { close(a, F - 1); a = -1; continue; } if (a < 0) { a = F; continue; }
    const p = f(F), q = f(F - 1); if (Math.hypot(p[0] - q[0], p[2] - q[2]) > 0.05) { close(a, F - 1); a = F; } }
  close(a, FRAMES - 1);
}
/** hands that hold: the brother's hands on the frozen turkey (S6-S7) and on the hero's turkey (S20), his left hand on the lifter's grip (S9) */
const handOn = (name: string, from: number, to: number, hand: "handR" | "handL", target: (F: number) => P3): Touch => ({ name, from, to, point: (F) => m(joints(poseOf("brother", F), F)[hand]), radius: HAND_R,
  surface: (p) => Math.hypot(p[0] - target(F0)[0], p[1] - target(F0)[1], p[2] - target(F0)[2]) - 0, maxGap: 0.02 });
let F0 = 0;
const sideOf = (t: { pos: V3; rotY: number }, s: number): P3 => { const a = t.rotY; return [t.pos[0] + Math.sin(a) * s * (TURKEY.w / 2), t.pos[1] + TURKEY.h / 2, t.pos[2] + Math.cos(a) * s * (TURKEY.w / 2)]; };
const touch = (name: string, from: number, to: number, hand: "handR" | "handL", at: (F: number) => P3): Touch => ({ name, from, to,
  point: (F) => { F0 = F; return m(joints(poseOf("brother", F), F)[hand]); }, radius: HAND_R, surface: (p) => Math.hypot(p[0] - at(F0)[0], p[1] - at(F0)[1], p[2] - at(F0)[2]) - 0.0, maxGap: 0.03, maxBite: 0.06 });
const con = checkContacts({ frames: FRAMES,
  touches: [
    touch("brother right hand on the frozen turkey", B.grabs + 4, B.s8 - 1, "handR", (F) => sideOf(t2At(F), 1)),
    touch("brother left hand on the frozen turkey", B.grabs + 4, B.s8 - 1, "handL", (F) => sideOf(t2At(F), -1)),
    touch("brother left hand on the lifter grip", B.s9, B.s10 - 1, "handL", (F) => lifterAt(F).grip as P3),
    touch("brother right hand on the hero's turkey", B.s20, B.s20 + 38, "handR", (F) => sideOf(t1At(F), 1)),
    ...toes.filter((t) => t.to! - t.from! >= 6),
  ],
  feet: feet.filter((p) => p.to! - p.from! >= 6),
  clear: [
    ...ids.flatMap((a, i) => ids.slice(i + 1).map((b) => ({ name: `${a} ↔ ${b}`, minAir: 0.03, air: (F: number) => (on(a, F) && on(b, F) ? air(body(poseOf(a, F), width(a)), body(poseOf(b, F), width(b))) : Infinity) }))),
    ...ids.flatMap((id) => [
      { name: `${id} ↔ fridge (torso; the head is a card turned to the lens)`, minAir: 0.03, air: (F: number) => (on(id, F) ? boxAir(body(poseOf(id, F), width(id))[0], FRIDGE_BOX) : Infinity) },
      { name: `${id} ↔ table`, minAir: 0.03, air: (F: number) => (on(id, F) ? Math.min(...body(poseOf(id, F), width(id)).map((c) => boxAir(c, TABLE_BOX))) : Infinity) },
      { name: `${id} ↔ fryer pot`, minAir: 0.03, air: (F: number) => (on(id, F) ? Math.min(...body(poseOf(id, F), width(id)).map((c) => cylAir(c, FRYER.at[0], FRYER.at[2], FRYER.potR + 0.03, FRYER.stand + FRYER.potH))) : Infinity) }]),
  ] });

console.log(["CAMERA", ...cam.lines, `CUTS PER MINUTE: ${perMin.toFixed(1)} (style: 10-18) → ${perMin <= 18 ? "PASS" : "FAIL"}`, "",
  "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass && perMin <= 18 ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
