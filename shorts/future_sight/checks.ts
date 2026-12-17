// Future sight (pirate) · CHECKS WITHOUT RENDERING: the camera path and the contacts of the whole short, measured on every frame.
//   npx esbuild shorts/future_sight/checks.ts --bundle --platform=node --outfile=out/fs_checks.cjs --loader:.json=json --log-level=error && node out/fs_checks.cjs
// Exit code 0 = all PASS, 1 = something FAILS. It only reports.
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, type P3, type Planted, type Touch } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { FRAMES, HEIGHT, D_SCALE, MAST_AT, BARRELS, CRATES } from "./layout";
import { shotAt, SHOTS, B, CAST_STORY, STRIKE } from "./story";
import { mastR, HAND_R } from "./acting";

const m = (p: V3 | THREE.Vector3): P3 => (Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE]);
const ids = CAST_STORY.map((c) => c.id), who = Object.fromEntries(CAST_STORY.map((c) => [c.id, c]));
const poseOf = (id: string, F: number) => who[id].pose(F), width = (id: string) => who[id].member.style.width ?? 1, size = (id: string) => who[id].member.style.size ?? 1;
/** joints as built: solved on the pose, then scaled about the pivot for a smaller character (style.size) */
const joints = (id: string, F: number) => { const pose = poseOf(id, F), sh = shotAt(F); const c = sh.world ? [6, 6, 6] : sh.shot.pos.map((v) => v / D_SCALE);
  const jt = solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize()), k = size(id);
  if (k === 1) return jt; const ys = Math.min(jt.ankleR.y, jt.ankleL.y, jt.toeR.y, jt.toeL.y) - DIM.stroke * 1.1, piv = new THREE.Vector3(pose.hips[0], ys, pose.hips[2]);
  const out: any = {}; for (const [k2, v] of Object.entries(jt)) out[k2] = v instanceof THREE.Vector3 && k2 !== "headAxis" ? piv.clone().add(v.clone().sub(piv).multiplyScalar(k)) : v; return out as typeof jt; };

// ---------- CAMERA ----------
const cuts = SHOTS.map((s) => s.f0).filter((f) => f > 0);
const cam = checkCamera({ frames: FRAMES - 1, height: HEIGHT, shot: (F) => shotAt(F).shot, cuts,
  sweeps: [{ f0: B.shakes - 5, f1: B.shakes + 27 }], limits: { maxCuts: cuts.length, loop: true } });
const perMin = (cuts.length / (FRAMES / 30)) * 60;

// ---------- CONTACTS ----------
type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const body = (id: string, F: number): Cap[] => { const jt = joints(id, F), k = size(id), hr = (DIM.headR + DIM.inkHead) * k, w = width(id);
  const hp = poseOf(id, F).hips, base = m(k === 1 ? hp : [hp[0], jt.hipR.y - 0.07 * k, hp[2]] as V3);
  return [{ x: base[0], z: base[2], y0: base[1], y1: base[1] + 1.3 * k * D_SCALE, r: 0.365 * w * k * D_SCALE }, { x: jt.head.x * D_SCALE, z: jt.head.z * D_SCALE, y0: (jt.head.y - 0.1) * D_SCALE, y1: (jt.head.y + 0.1) * D_SCALE, r: hr * D_SCALE }]; };
const air = (A: Cap[], B2: Cap[]) => { let w = Infinity; for (const a of A) for (const b of B2) w = Math.min(w, capsuleAir(a, b)); return w; };
const mastAir = (c: Cap) => Math.hypot(c.x - MAST_AT[0], c.z - MAST_AT[1]) - mastR((c.y0 + c.y1) / 2) - c.r;
const cylAir = (c: Cap, x: number, z: number, r: number, h: number) => (c.y0 > h ? Infinity : Math.hypot(c.x - x, c.z - z) - r - c.r);

/** feet planted on the deck: spans found automatically while a foot is on the planks (a jump > 5 cm in a frame = a change of mark at a cut) */
const ANKLE = 0.034 * D_SCALE, feet: Planted[] = [];
for (const id of ids) for (const side of ["ankleR", "ankleL"] as const) {
  let a = -1; const f = (F: number) => { const j = joints(id, F)[side]; return m(j); };
  const onDeck = (F: number) => f(F)[1] < ANKLE * size(id) + 0.012;
  const close = (s: number, e: number) => { if (a < 0 || e - s < 6) return; feet.push({ name: `${id} ${side}`, from: s, to: e, foot: f, ground: ANKLE * size(id), tol: 0.03, minOnGround: 1 }); };
  for (let F = 0; F < FRAMES; F++) { if (!onDeck(F)) { close(a, F - 1); a = -1; continue; } if (a < 0) { a = F; continue; }
    const p = f(F), q = f(F - 1); if (Math.hypot(p[0] - q[0], p[2] - q[2]) > 0.05) { close(a, F - 1); a = F; } }
  close(a, FRAMES - 1);
}
/** hands that grip the mast while climbing (the free ones are given as targets and skipped): the hand ball touches the wood */
const touches: Touch[] = [];
const mastSurf = (p: P3) => Math.hypot(p[0] - MAST_AT[0], p[2] - MAST_AT[1]) - mastR(p[1]);
const climbing = (id: string, F: number) => (id === "boy" ? F >= B.climbs - 1 && F < B.s9 : id === "captain" ? F >= B.s10 && F < B.s20 : false);
for (const [id, hand, from, to] of [["boy", "handL", B.climbs, B.s9 - 1], ["captain", "handL", B.s10, B.s20 - 1]] as const)
  touches.push({ name: `${id} ${hand} on the mast`, from, to, point: (F) => m(joints(id, F)[hand]), radius: HAND_R * size(id), surface: mastSurf, maxGap: 0.14, maxBite: 0.03 });

const con = checkContacts({ frames: FRAMES, touches, feet: feet.filter((p) => p.to! - p.from! >= 6),
  clear: [
    ...ids.flatMap((a, i) => ids.slice(i + 1).map((b) => ({ name: `${a} ↔ ${b}`, minAir: 0.02, air: (F: number) => air(body(a, F), body(b, F)) }))),
    ...ids.map((id) => ({ name: `${id} ↔ mast`, minAir: 0.0, air: (F: number) => Math.min(...body(id, F).map(mastAir)) })),
    ...ids.map((id) => ({ name: `${id} ↔ barrels and crates`, minAir: 0.02, air: (F: number) => Math.min(...body(id, F).flatMap((c) => [
      ...BARRELS.map((b) => cylAir(c, b.at[0], b.at[1], b.h * 0.36, b.h)), ...CRATES.map((k) => cylAir(c, k.at[0], k.at[1], Math.hypot(k.s[0], k.s[2]) / 2 * 0.85, k.s[1]))])) })),
  ] });
void climbing; void STRIKE;

console.log(["CAMERA", ...cam.lines, `CUTS PER MINUTE: ${perMin.toFixed(1)} (style: 10-18) → ${perMin <= 18 ? "PASS" : "FAIL"}`, "",
  "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass && perMin <= 18 ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
