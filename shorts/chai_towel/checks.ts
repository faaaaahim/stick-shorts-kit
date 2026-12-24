// Chai towel short · CHECKS WITHOUT RENDERING: the camera path, the feet and the clearances of the whole short, measured on every frame.
//   npx esbuild shorts/chai_towel/checks.ts --bundle --platform=node --outfile=out/ck_checks.cjs --loader:.json=json --log-level=error && node out/ck_checks.cjs
// Exit code 0 = all PASS, 1 = something FAILS. It only reports.
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, type P3, type Planted, type Clear } from "../../checkers/contacts";
import type { Pose3, V3 } from "../../kit/character/skeleton";
import { FRAMES, HEIGHT, D_SCALE, BOARD, STALL } from "./layout";
import { shotAt, SHOTS, SWEEPS, boyPose, ownerPose, extrasAt, kettleTip, kettleAt, pourAt, hk, nightAt, vestAt, END0 } from "./story";
import { BOY, OWNER, PASSENGERS, GUARD, type CastMember } from "./cast";

const m = (p: V3): P3 => [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE];
const lines: string[] = []; let pass = true;

// ---------- the beats are in order ----------
const order = SHOTS.every((s, i) => i === 0 || s.f0 > SHOTS[i - 1].f0);
lines.push(`SHOT ORDER: ${SHOTS.length} shots, starts rising → ${order ? "PASS" : "FAIL"}`); pass &&= order;

// ---------- CAMERA ----------
const cuts = SHOTS.map((s) => s.f0).filter((f) => f > 0);
const cam = checkCamera({ frames: FRAMES - 1, height: HEIGHT, shot: (F) => shotAt(F).shot, cuts, sweeps: SWEEPS, limits: { maxCuts: cuts.length, loop: true, jumpMetres: 0.25, jumpDegrees: 6 } });
const perMin = (cuts.length / (FRAMES / 30)) * 60;
lines.push("CAMERA", ...cam.lines, `CUTS PER MINUTE: ${perMin.toFixed(1)} (style: 10-18) → ${perMin <= 18 ? "PASS" : "FAIL"}`); pass &&= cam.pass && perMin <= 18;

// ---------- THE LOOP: the last frame flows into the first (hook time h = F − FRAMES at the end) ----------
const seam = [kettleTip(FRAMES - 1) - kettleTip(0), pourAt(FRAMES - 1).age - pourAt(0).age, nightAt(FRAMES - 1) - nightAt(0)];
const seamOk = hk(FRAMES - 1) === -1 && hk(0) === 0 && Math.abs(seam[0]) < 0.12 && Math.abs(seam[1] - -1 / 30) < 1e-6 && seam[2] === 0 && vestAt(FRAMES - 1).mode === vestAt(0).mode;
lines.push(`LOOP SEAM: kettle tip step ${seam[0].toFixed(3)} rad, pour step ${(seam[1] * 30).toFixed(2)} f, night ${seam[2]}, end shot from f${END0} → ${seamOk ? "PASS" : "FAIL"}`); pass &&= seamOk;

// ---------- FEET: planted spans of everyone (a move of > 5 cm in one frame starts a new span); on the platform or on the duckboard ----------
const feet: Planted[] = [];
const who: [string, CastMember, (F: number) => Pose3 | null][] = [["boy", BOY, boyPose], ["owner", OWNER, ownerPose],
  ...[...PASSENGERS, GUARD].map((c) => [c.id, c, (F: number) => extrasAt(F).find((x) => x.m === c)?.pose ?? null] as [string, CastMember, (F: number) => Pose3 | null])];
for (const [id, c, get] of who) { const K = c.style.size ?? 1;
  for (const side of ["footR", "footL"] as const) {
    let a = -1; const f = (F: number): P3 => { const p = get(F)!, q = m(p[side].p), piv = m(p.hips); return [piv[0] + K * (q[0] - piv[0]), q[1], piv[2] + K * (q[2] - piv[2])]; };
    const close = (s: number, e: number) => { if (a < 0 || e - s < 8) return; const y = f(s)[1], onBoard = Math.abs(y - (BOARD.top + 0.017)) < 0.03; if (y > 0.04 && !onBoard) return;
      feet.push({ name: `${id} ${side}`, from: s, to: e, foot: f, ground: onBoard ? BOARD.top + 0.017 : 0.017, minOnGround: 1, tol: 0.02 }); };
    for (let F = 0; F < FRAMES; F++) { const p = get(F); if (!p || (p[side].p[1] * D_SCALE > 0.03 && Math.abs(p[side].p[1] * D_SCALE - (BOARD.top + 0.017)) > 0.03)) { close(a, F - 1); a = -1; continue; } if (a < 0) { a = F; continue; }
      const x = f(F), y = f(F - 1); if (Math.hypot(x[0] - y[0], x[2] - y[2]) > 0.05) { close(a, F - 1); a = F; } }
    close(a, FRAMES - 1);
  } }

// ---------- CLEARANCES ----------
const hips = (p: Pose3 | null) => (p ? m(p.hips) : null);
const clear: Clear[] = [
  // the boy behind the counter stands on the duckboard, never inside the counter
  { name: "boy ↔ counter (behind it)", minAir: 0.05, air: (F) => { const h = hips(boyPose(F)); if (!h || h[2] > STALL.z0 + 0.3 || h[1] < 0.4) return Infinity; return STALL.z0 - (h[2] + 0.12); } },
  // the owner never stands inside the counter
  { name: "owner ↔ counter", minAir: 0.02, air: (F) => { const h = hips(ownerPose(F)); if (!h) return Infinity; const inX = h[0] > STALL.x0 - 0.15 && h[0] < STALL.x1 + 0.15, inZ = h[2] > STALL.z0 - 0.15 && h[2] < STALL.z1 + 0.15; return inX && inZ ? -1 : Infinity; } },
  // the kettle never sinks into the counter as it tips (its bottom-front edge is the pivot)
  { name: "kettle above the counter", minAir: -0.005, air: (F) => kettleAt(kettleTip(F)).at[1] - STALL.top },
];
const con = checkContacts({ frames: FRAMES, feet, clear });
lines.push("", "CONTACTS", ...con.lines); pass &&= con.pass;
lines.push("", `RESULT: ${pass ? "PASS" : "FAIL"}`);
console.log(lines.join("\n")); process.exit(pass ? 0 : 1);
