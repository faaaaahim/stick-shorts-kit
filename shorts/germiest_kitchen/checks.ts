// Germiest kitchen · CHECKS WITHOUT RENDERING: the camera path and the contacts of the whole short, measured on every frame.
//   npx esbuild shorts/germiest_kitchen/checks.ts --bundle --platform=node --outfile=out/gk_checks.cjs --loader:.json=json --log-level=error && node out/gk_checks.cjs
// Exit code 0 = all PASS, 1 = something FAILS. It only reports.
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, sphere, plane, capsuleAir, type P3, type Planted, type Touch } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { FRAMES, HEIGHT, D_SCALE, TOP, PREP, DISH, ROOM, MICRO, MICRO_HANDLE } from "./layout";
import { shotAt, SHOTS, B, CAST_STORY, CHECK, dishwasherPose, chefPose, inspectorPose, microAt } from "./story";
import { HAND_R } from "./acting";

const m = (p: V3 | THREE.Vector3): P3 => (Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE]);
const joints = (pose: Pose3, F: number) => { const c = shotAt(F).shot.pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize()); };

// ---------- CAMERA ----------
const cuts = SHOTS.map((s) => s.f0).filter((f) => f > 0);
const cam = checkCamera({ frames: FRAMES - 1, height: HEIGHT, shot: (F) => shotAt(F).shot, cuts, sweeps: [{ f0: B.door - 5, f1: B.door + 5 }], limits: { maxCuts: cuts.length, loop: true } });
const perMin = (cuts.length / (FRAMES / 30)) * 60;

// ---------- CONTACTS ----------
type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const body = (pose: Pose3, width = 1): Cap[] => { const x = pose.hips[0] * D_SCALE, z = pose.hips[2] * D_SCALE, y = pose.hips[1], hr = DIM.headR + DIM.inkHead;
  return [{ x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE }, { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.2 - hr) * D_SCALE, r: hr * D_SCALE }]; };
const air = (A: Cap[], B2: Cap[]) => { let w = Infinity; for (const a of A) for (const b of B2) w = Math.min(w, capsuleAir(a, b)); return w; };
/** air from an upright capsule to an axis-aligned box (x0..x1, 0..h, z0..z1) */
const boxAir = (c: Cap, b: { x0: number; x1: number; z0: number; z1: number; h: number }) => {
  if (c.y0 > b.h) return Infinity; const dx = Math.max(b.x0 - c.x, 0, c.x - b.x1), dz = Math.max(b.z0 - c.z, 0, c.z - b.z1); return Math.hypot(dx, dz) - c.r; };
const ISLAND = { x0: PREP.x0, x1: PREP.x1, z0: PREP.z0, z1: PREP.z1, h: TOP }, SINKRUN = { x0: DISH.x0, x1: DISH.x1, z0: ROOM.back, z1: ROOM.back + DISH.depth, h: TOP };
const who = Object.fromEntries(CAST_STORY.map((c) => [c.id, c]));
const on = (id: string, F: number) => who[id].on(F);
const W = { dishwasher: who.dishwasher.member.style.width ?? 1, chef: who.chef.member.style.width ?? 1, inspector: who.inspector.member.style.width ?? 1 };
const poseOf = { dishwasher: dishwasherPose, chef: chefPose, inspector: inspectorPose } as const;
const ids = ["dishwasher", "chef", "inspector"] as const;

/** feet: planted spans found automatically (a jump of more than 5 cm in one frame is a change of mark at a cut, unseen) */
const ANKLE = 0.034 * D_SCALE, feet: Planted[] = [], toes: Touch[] = [];
for (const id of ids) for (const side of ["footR", "footL"] as const) {
  let a = -1; const f = (F: number) => m((poseOf[id](F) as any)[side].p as V3);
  const close = (s: number, e: number) => { if (a < 0 || e < s) return; const walking = id === "inspector" && s <= CHECK.walk[1] && e >= CHECK.walk[0];
    if (!walking && f(s)[1] - ANKLE > 0.02) { toes.push({ name: `${id} ${side === "footR" ? "right" : "left"} toe (relaxed leg)`, from: s, to: e,
      point: (F: number) => m((joints(poseOf[id](F), F) as any)[side === "footR" ? "toeR" : "toeL"]), surface: plane(ANKLE), maxGap: 0.01 }); return; }
    feet.push({ name: `${id} ${side}${walking ? " (walk)" : ""}`, from: s, to: e, foot: f, ground: ANKLE, minOnGround: walking ? 0.5 : 1 }); };
  for (let F = 0; F < FRAMES; F++) { if (!on(id, F)) { close(a, F - 1); a = -1; continue; } if (a < 0) { a = F; continue; }
    const p = f(F), q = f(F - 1); if (Math.hypot(p[0] - q[0], p[2] - q[2]) > 0.05) { close(a, F - 1); a = F; } }
  close(a, FRAMES - 1);
}
// keep the long spans (a span under 6 frames is a cut-over, not a stance)
const feetLong = feet.filter((p) => (p.to! - p.from!) >= 6), toesLong = toes.filter((p) => (p.to! - p.from!) >= 6);

const tap = (name: string, pose: (F: number) => Pose3, f: number, key: V3) => ({ name, from: f, to: f, point: (F: number) => m(joints(pose(F), F).handR), radius: HAND_R, surface: sphere(key, 0) });
/** the handle as a ball at the door's state on that frame */
const handleAt = (F: number): ((p: P3) => number) => { const h = MICRO_HANDLE(microAt(F).door); return sphere([h[0], h[1], h[2]], 0.016); };
let curF = 0; const handleSurface = (p: P3) => handleAt(curF)(p);
const con = checkContacts({ frames: FRAMES,
  touches: [
    ...CHECK.dishTaps.map((t, i) => tap(`dishwasher finger on key ${i + 1}`, dishwasherPose, t.f, t.key)),
    ...CHECK.chefTaps.map((t, i) => tap(`chef finger on key ${i + 1}`, chefPose, t.f, t.key)),
    ...CHECK.dishHandle.map((h, i) => ({ name: `dishwasher hand on the door handle ${i + 1}`, from: h.f0, to: h.f1, point: (F: number) => { curF = F; return m(joints(dishwasherPose(F), F).handR); }, radius: HAND_R, surface: handleSurface })),
    ...toesLong,
    ...CHECK.chefHandle.map((h, i) => ({ name: `chef hand on the door handle ${i + 1}`, from: h.f0, to: h.f1, point: (F: number) => { curF = F; return m(joints(chefPose(F), F).handR); }, radius: HAND_R, surface: handleSurface })),
  ],
  feet: feetLong,
  clear: [
    ...([["dishwasher", "chef"], ["dishwasher", "inspector"], ["chef", "inspector"]] as const).map(([a, b]) => ({ name: `${a} ↔ ${b}`, minAir: 0.03,
      air: (F: number) => (on(a, F) && on(b, F) ? air(body(poseOf[a](F), W[a]), body(poseOf[b](F), W[b])) : Infinity) })),
    ...ids.flatMap((id) => [{ name: `${id} ↔ island`, minAir: 0.03, air: (F: number) => (on(id, F) ? Math.min(...body(poseOf[id](F), W[id]).map((c) => boxAir(c, ISLAND))) : Infinity) },
      { name: `${id} ↔ sink counter`, minAir: 0.03, air: (F: number) => (on(id, F) ? Math.min(...body(poseOf[id](F), W[id]).map((c) => boxAir(c, SINKRUN))) : Infinity) }]),
  ] });

console.log(["CAMERA", ...cam.lines, `CUTS PER MINUTE: ${perMin.toFixed(1)} (style: 10-18; hard cuts 7-15 per video) → ${perMin <= 18 ? "PASS" : "FAIL"}`, "",
  "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass && perMin <= 18 ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
