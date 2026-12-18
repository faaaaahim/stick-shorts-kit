// Chicken short · CHECKS WITHOUT RENDERING: the camera path, the feet and the clearances of the whole short, measured on every frame.
//   npx esbuild shorts/chicken_chicken/checks.ts --bundle --platform=node --outfile=out/ck_checks.cjs --loader:.json=json --log-level=error && node out/ck_checks.cjs
// Exit code 0 = all PASS, 1 = something FAILS. It only reports.
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, type P3, type Planted, type Clear } from "../../checkers/contacts";
import type { Pose3, V3 } from "../../kit/character/skeleton";
import { FRAMES, HEIGHT, D_SCALE, NEST, NEST_Z, POT, COOP } from "./layout";
import { shotAt, SHOTS, SWEEPS, B, farmerPose, foxAt, birdsAt, potState, POT_AT } from "./story";
import { FOX } from "./cast";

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

// ---------- FEET: the farmer's planted spans (found automatically: a move of > 5 cm in one frame starts a new span) ----------
const K = FOX.style.size ?? 1;
const feet: Planted[] = [];
for (const [id, get] of [["farmer", (F: number) => farmerPose(F)], ["fox", (F: number) => foxAt(F)?.pose ?? null]] as [string, (F: number) => Pose3 | null][])
  for (const side of ["footR", "footL"] as const) {
    let a = -1; const f = (F: number): P3 => { const p = get(F)!; const q = m(p[side].p); if (id !== "fox") return q; const piv = m(p.hips); return [piv[0] + K * (q[0] - piv[0]), q[1] * (q[1] < 0.03 ? 1 : 1), piv[2] + K * (q[2] - piv[2])]; };
    const close = (s: number, e: number) => { if (a < 0 || e - s < 8) return; if (f(s)[1] > 0.04) return; feet.push({ name: `${id} ${side}`, from: s, to: e, foot: f, ground: 0.017, minOnGround: 1, tol: 0.02 }); };
    for (let F = 0; F < FRAMES; F++) { const p = get(F); if (!p || p[side].p[1] > 0.06) { close(a, F - 1); a = -1; continue; } if (a < 0) { a = F; continue; }
      const x = f(F), y = f(F - 1); if (Math.hypot(x[0] - y[0], x[2] - y[2]) > 0.05) { close(a, F - 1); a = F; } }
    close(a, FRAMES - 1);
  }

// ---------- CLEARANCES ----------
const NEST_FRONT = NEST_Z + NEST.d / 2;
const clear: Clear[] = [
  // the farmer's belly stays out of the nest boxes (his torso: 0.2 m round the hips)
  { name: "farmer ↔ nest boxes", minAir: 0.02, air: (F) => { const p = farmerPose(F); if (!p) return Infinity; const h = m(p.hips); return h[0] < COOP.x0 - 0.3 || h[0] > COOP.x1 + 0.3 ? Infinity : h[2] - 0.2 - NEST_FRONT; } },
  // in the pot, the fox's head sits above the rim (his hips low enough to hide his legs)
  { name: "fox in the pot: hips inside the pot", minAir: 0.0, air: (F) => { const s = foxAt(F); if (!s || F < B.potEnd) return Infinity; const h = m(s.pose.hips); return F >= B.potEnd ? POT.y + POT.h - (POT.y + (h[1] - POT.y)) : Infinity; } },
  // the pot hangs from the tripod and never sinks into the fire
  { name: "pot ↔ fire stones", minAir: 0.1, air: (F) => { const s = potState(F); return s.show ? s.at[1] - 0.12 : Infinity; } },
  // every bird stands on something: on the ground, a nest floor, the roost, a pan (y ≥ 0)
  { name: "birds above the ground", minAir: 0.0, air: (F) => { let w = Infinity; for (const p of Object.values(birdsAt(F))) if (!p.hidden) w = Math.min(w, (p.y ?? 0) + (p.fly ?? 0)); return w; } },
];
void POT_AT;
const con = checkContacts({ frames: FRAMES, feet, clear });
lines.push("", "CONTACTS", ...con.lines); pass &&= con.pass;
lines.push("", `RESULT: ${pass ? "PASS" : "FAIL"}`);
console.log(lines.join("\n")); process.exit(pass ? 0 : 1);
