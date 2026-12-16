// Germiest kitchen · PLACE E: the sponge as a city of tiny wet caves (the mechanism, sentences 13-16). A macro world built far from
// the kitchen (CITY_O), so a change of place is a cut, never a camera trip. Everything moves as a pure function of the frame.
//   E1 the city: porous yellow mounds with cave mouths, water drops in the caves, crumbs for breakfast; germs with suitcases move in.
//   E2 the cross-section: a cut face of the sponge; microwave waves shake the drops, they boil, steam blasts out of every cave and the
//      germs flee; then (no water) the waves heat the sponge itself and it glows orange.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { inkOutline } from "../../kit/ink";
import { ramp, clamp, mix } from "../../kit/character/motion";
import { mt, glow, burst, letterSign } from "./props";
import { cue, S } from "./words";

/** where the two set pieces stand (world, m): the city, and the cross-section wall 40 m to its right */
export const CITY_O: [number, number, number] = [100, 0, 0], CUT_O: [number, number, number] = [140, 0, 0];
export const C = {
  s13: S(13), city: cue("city"), crumbs: cue("crumbs"), s14: S(14), tenants: cue("tenants"), free: cue("free hotel"), double: cue("double"), lunch: cue("lunch"),
  s15: S(15), shakes: cue("shakes"), boils: cue("boils"), steam: cue("steam cooks"), every: cue("every cave"), s16: S(16), noWater: cue("no water"), heats: cue("heats"), itself: cue("itself"), s17: S(17),
};

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const canvasTex = (W: number, H: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void, repeat = 1) => {
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; draw(cv.getContext("2d")!, W, H);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8; return t; };
/** sponge foam: warm yellow with dark-amber pores of every size */
const foamTex = (seed: number, repeat: number) => canvasTex(512, 512, (c) => { const R = rnd(seed); c.fillStyle = "#d8ae66"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const r = 2 + 9 * R() ** 2; c.fillStyle = `rgba(${70 + 40 * R()},${42 + 24 * R()},18,${0.45 + 0.4 * R()})`; c.beginPath(); c.ellipse(R() * 512, R() * 512, r, r * (0.6 + 0.5 * R()), R() * 3, 0, 7); c.fill(); }
  for (let i = 0; i < 160; i++) { c.fillStyle = "rgba(255,240,190,0.55)"; c.beginPath(); c.arc(R() * 512, R() * 512, 1 + 3 * R(), 0, 7); c.fill(); } }, repeat);


/** the city's mounds: [x, z, radius, height] (city space); each has cave mouths facing the camera side (+z) */
const MOUNDS: [number, number, number, number][] = [[-3, -4, 1.6, 1.5], [0.6, -5, 2.0, 2.1], [3.8, -3.4, 1.4, 1.3], [-1.5, -1.5, 0.95, 0.85], [2.1, -1.0, 1.0, 0.95],
  [-4.6, -0.8, 1.2, 1.05], [5.4, -6.5, 2.3, 2.5], [-6.2, -6.2, 2.4, 2.7], [0.2, -10, 3.2, 3.4], [-0.3, 1.6, 0.55, 0.45], [4.4, 0.6, 0.8, 0.6], [-8, -2, 1.6, 1.6]];
const mouthCount = (i: number) => { const r = MOUNDS[i][2]; return r > 1.5 ? 4 : r > 0.9 ? 3 : 2; };
/** cave mouth k of mound i: centre p (on the mound's surface), outward normal, radius */
export const mouth = (i: number, k: number) => {
  const [x, z, r, h] = MOUNDS[i], n = mouthCount(i);
  const az = (k - (n - 1) / 2) * 0.62 + 0.15 * Math.sin(i * 3 + k), el = 0.18 + 0.32 * ((k * 7 + i) % 3) / 2;
  const nrm = new THREE.Vector3(Math.sin(az) * Math.cos(el) / r, Math.sin(el) / h, Math.cos(az) * Math.cos(el) / r).normalize();
  const p = new THREE.Vector3(x + r * Math.sin(az) * Math.cos(el), h * Math.sin(el), z + r * Math.cos(az) * Math.cos(el));
  return { p, nrm, cr: Math.min(0.42, 0.13 * r + 0.08) * (0.85 + 0.3 * Math.abs(Math.sin(i * 7.3 + k * 2.1))) };
};

// ---------------- a germ: a lime blob with two big eyes and two little antennae (it faces the camera like the cast) ----------------
const GERM_COL = ["#7ed957", "#5cc8a0", "#a3d94a", "#62c46a"];
const makeGerm = (i: number, suitcase: boolean) => {
  const g = new THREE.Group(), body = new THREE.Group(), A = new Builder(), col = GERM_COL[i % GERM_COL.length];
  A.ball(0.17, mt(col, 0.35), 0, 0.15, 0, [1, 0.88, 0.95]);
  for (const s of [-1, 1]) { A.ball(0.05, mt("#ffffff", 0.6), s * 0.06, 0.2, 0.135); A.ball(0.024, mt("#1a1418", 0.8), s * 0.058, 0.2, 0.178);
    A.cyl(0.008, 0.12, mt("#3f8a33"), s * 0.07, 0.33, 0, [0, 0, -s * 0.35], 6); A.ball(0.022, mt(col, 0.4), s * 0.095, 0.39, 0); }
  A.box(0.06, 0.012, 0.01, mt("#1a1418"), 0, 0.12, 0.165, 0.004);   // a little flat mouth
  if (suitcase) { A.box(0.16, 0.12, 0.06, mt("#9a5a2c", 0.4), 0.2, 0.1, 0.05, 0.012); A.box(0.06, 0.012, 0.012, mt("#3a2416"), 0.2, 0.168, 0.05, 0.004); A.box(0.008, 0.12, 0.062, mt("#e8c04a", 0.5), 0.16, 0.1, 0.05, 0.002); }
  body.add(A.done()); g.add(body); return { g, body };
};

// ---------------- the camera in PLACE E (story.ts adds these shots after "why") ----------------
type V3 = [number, number, number];
const cityP = (v: number[]): V3 => [CITY_O[0] + v[0], CITY_O[1] + v[1], CITY_O[2] + v[2]], cutP = (v: number[]): V3 => [CUT_O[0] + v[0], CUT_O[1] + v[1], CUT_O[2] + v[2]];
const lerp = (a: number[], b: number[], u: number): V3 => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
const ease = (u: number) => u * u * (3 - 2 * u);
export type CityShot = { id: string; f0: number; cam: (F: number, a: number, b: number) => { pos: V3; target: V3; fov: number; roll: number } };
const M0 = mouth(4, 1);   // the cave the reveal starts in
export const CITY_SHOTS: CityShot[] = [
  // E1 the reveal: from inside a cave mouth (a drop in front of us) pulling back and up until the whole city shows, on "city"
  { id: "city", f0: C.s13, cam: (F, a) => { const u = ease(ramp(F, a + 2, C.city + 14)), d = (F - a) * 0.004;
      const near = M0.p.clone().addScaledVector(M0.nrm, 0.55).add(new THREE.Vector3(0, 0.08, 0)), far = [0.9 + d, 2.9, 6.2];
      return { pos: cityP(lerp([near.x, near.y, near.z], far, u)), target: cityP(lerp([M0.p.x, M0.p.y, M0.p.z], [0.4, 0.7, -2.6], u)), fov: 87.7, roll: 0 }; } },
  // crumbs for breakfast: down on the ground among crumbs and drops
  { id: "crumbs", f0: C.crumbs - 4, cam: (F, a, b) => { const u = clamp((F - a) / (b - a));
      return { pos: cityP(lerp([-1.2, 0.3, 2.9], [-1.05, 0.28, 2.7], u)), target: cityP([0.2, 0.2, 0.4]), fov: 87.7, roll: 0 }; } },
  // E2 tenants: germs with suitcases hop to the caves; zoom hit on "double" towards the splitting germ
  { id: "tenants", f0: C.s14, cam: (F, a, b) => { const u = clamp((F - a) / (b - a)), k = 0.32 * ramp(F, C.double - 1, C.double + 2);
      const pos = lerp([1.0, 0.62, 4.1], [0.9, 0.6, 3.9], u), tg: V3 = [0.6, 0.38, 0.6];
      return { pos: cityP(lerp(pos, [0.75, 0.3, 1.5], k)), target: cityP(lerp(tg, [0.7, 0.25, 1.5], k * 0.6)), fov: 87.7, roll: 0 }; } },
  // E3 the cross-section, wet: waves, the drops shake and boil, steam from every cave, the germs flee
  { id: "boil", f0: C.s15, cam: (F, a, b) => { const u = clamp((F - a) / (b - a)), sh = ramp(F, C.boils, C.boils + 2) * (1 - ramp(F, C.boils + 4, C.boils + 10)) * 0.04 * Math.sin(F * 2.7);
      return { pos: cutP([0.15 + sh, 4.0, 5.6 - 0.35 * u]), target: cutP([0.1, 4.0, 0]), fov: 87.7, roll: 0 }; } },
  // E4 dry: same wall, no water: the waves heat the sponge itself, it glows and smokes; a slow push in
  { id: "dry", f0: C.s16, cam: (F, a, b) => { const u = clamp((F - a) / (b - a));
      return { pos: cutP([-0.3, 3.7, 6.4 - 0.8 * u]), target: cutP([-0.1, 3.8, 0]), fov: 87.7, roll: 0 }; } },
];

export type City = { g: THREE.Group; update: (F: number, cam: THREE.Camera) => void };
export const buildCity = (): City => {
  const g = new THREE.Group(), city = new THREE.Group(), cut = new THREE.Group(); city.position.set(...CITY_O); cut.position.set(...CUT_O); g.add(city, cut);
  const R = rnd(41), foam = new THREE.MeshStandardMaterial({ map: foamTex(5, 18), color: "#b6aa96", roughness: 0.9 }), foamBig = new THREE.MeshStandardMaterial({ map: foamTex(9, 3), color: "#c2b6a2", roughness: 0.9 });
  const dark = mt("#2a1606", 0.1), rim = mt("#b07a2a", 0.4), waterM = new THREE.MeshStandardMaterial({ color: "#8fd8f6", roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.85, emissive: new THREE.Color("#1d5a78"), emissiveIntensity: 0.25 });
  // the warm haze all around (a dome, unlit), so the macro world has no black sky
  const sky = canvasTex(8, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#5a96b6"); gr.addColorStop(0.42, "#d2ecf2"); gr.addColorStop(0.6, "#fbf3e2"); gr.addColorStop(1, "#9a7240"); c.fillStyle = gr; c.fillRect(0, 0, 8, 256); });
  for (const o of [city, cut]) { const d = new THREE.Mesh(new THREE.SphereGeometry(28, 32, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false })); d.userData.noInk = true; o.add(d);
    const sun = new THREE.PointLight("#fff1cc", 0.8, 30, 1.2); sun.position.set(-3, 7, 6); o.add(sun); }

  // ================= E1: THE CITY =================
  const A = new Builder();
  { const ground = new THREE.Mesh(new THREE.PlaneGeometry(56, 56, 1, 1), foam); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; city.add(ground); }
  /** cave doors (city space): a germ walks to one and goes in */
  const DOORS: THREE.Vector3[] = [];
  MOUNDS.forEach(([x, z, r, h], i) => {
    A.put(new THREE.SphereGeometry(1, 40, 24), foamBig, [x, 0, z], [0, 0, 0], [r, h, r]);
    for (let k = 0; k < mouthCount(i); k++) {
      const { p, nrm, cr } = mouth(i, k);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), nrm), e = new THREE.Euler().setFromQuaternion(q);
      A.put(new THREE.CircleGeometry(cr, 24), dark, [p.x + nrm.x * 0.01, p.y + nrm.y * 0.01, p.z + nrm.z * 0.01], [e.x, e.y, e.z]);
      A.put(new THREE.TorusGeometry(cr, cr * 0.16, 8, 24), rim, [p.x + nrm.x * 0.015, p.y + nrm.y * 0.015, p.z + nrm.z * 0.015], [e.x, e.y, e.z]);
      // a water drop sitting in the mouth of most caves
      if ((i + k) % 3 !== 2) { const d = new THREE.Mesh(new THREE.SphereGeometry(cr * 0.45, 20, 14), waterM); d.position.set(p.x + nrm.x * cr * 0.35, p.y - cr * 0.4 + cr * 0.45, p.z + nrm.z * cr * 0.35); d.scale.set(1, 0.85, 1); d.castShadow = true; city.add(d); }
      DOORS.push(new THREE.Vector3(p.x + nrm.x * 0.05, Math.max(0, p.y - cr * 0.7), p.z + nrm.z * 0.05));
    } });
  // crumbs for breakfast: tan and brown lumps on the ground and at the cave doors
  for (let i = 0; i < 46; i++) { const c = ["#c99a52", "#a8743a", "#e0b878", "#8a5a2a"][i % 4], s = 0.05 + 0.13 * R() ** 1.5, x = (R() - 0.5) * 12, z = 2.5 - R() * 10;
    A.put(new THREE.DodecahedronGeometry(s, 0), mt(c, 0.3), [x, s * 0.6, z], [R() * 3, R() * 3, R() * 3]); }
  // loose drops on the ground (the sponge is wet)
  for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.08 + 0.1 * R(), 18, 12), waterM); const s = d.geometry.parameters.radius; d.position.set((R() - 0.5) * 9, s * 0.8, 2 - R() * 8); d.scale.set(1, 0.8, 1); city.add(d); }
  // a little signpost by the biggest mound's cave: FREE ROOMS (a sign that belongs to the world)
  { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), mt("#7a4a26")); post.position.set(1.9, 0.45, -3.0); city.add(post);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.42), letterSign(["FREE", "ROOMS"], { bg: "#fbf3df", fg: "#c0392b", border: "#7a4a26", w: 300, h: 140, px: 50 }));
    sign.position.set(1.9, 0.98, -2.98); city.add(sign); }
  city.add(A.done());

  // germs moving in: each hops from its start to a cave door (beats from "Germs move in like tenants") and goes inside (shrinks into it)
  const MOVERS = [{ from: [-0.6, 1.2], door: 9, t0: 0 }, { from: [1.4, 1.4], door: 13, t0: 6 }, { from: [3.2, 1.9], door: 17, t0: 12 }, { from: [-2.6, 1.5], door: 11, t0: 9 }, { from: [0.6, 2.4], door: 15, t0: 16 }]
    .map((m, i) => ({ ...m, ...makeGerm(i, true) }));
  MOVERS.forEach((m) => city.add(m.g));
  // the splitting germ (front centre): one, then two, then four (it "doubles before lunch")
  const SPLIT = [0, 1, 2, 3].map((i) => makeGerm(i + 1, false)); SPLIT.forEach((s) => city.add(s.g));

  // ================= E2: THE CROSS-SECTION =================
  const W = 5.2, H = 8, holes: { x: number; y: number; r: number }[] = [];
  const B2 = new Builder(), wallM = new THREE.MeshStandardMaterial({ map: foamTex(13, 4), color: "#c2b6a2", roughness: 0.9, emissive: new THREE.Color("#ff6a1a"), emissiveIntensity: 0 });
  B2.box(W, H, 0.6, wallM, 0, H / 2, -0.3, 0.05);
  { const R2 = rnd(77); for (let i = 0; i < 400 && holes.length < 13; i++) { const x = (R2() - 0.5) * (W - 1.2), y = 0.8 + R2() * (H - 1.7), r = 0.28 + 0.26 * R2();
      if (holes.every((h) => Math.hypot(h.x - x, h.y - y) > h.r + r + 0.22)) holes.push({ x, y, r }); } }
  holes.forEach((h) => { B2.put(new THREE.CircleGeometry(h.r, 28), dark, [h.x, h.y, 0.005], [0, 0, 0]); B2.put(new THREE.TorusGeometry(h.r, h.r * 0.12, 8, 28), rim, [h.x, h.y, 0.01], [0, 0, 0]); });
  B2.box(30, 0.1, 30, foam, 0, -0.05, 0, 0);
  cut.add(B2.done());
  const drops = holes.map((h) => { const d = new THREE.Mesh(new THREE.SphereGeometry(h.r * 0.55, 20, 14), waterM); d.castShadow = true; cut.add(d); return d; });
  const tenants = holes.slice(0, 7).map((h, i) => { const m = makeGerm(i, false); cut.add(m.g); return { ...m, h }; });
  const bubbles = holes.map((h, i) => Array.from({ length: 5 }, (_, k) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035 + 0.02 * ((i + k) % 3), 10, 8), mt("#ffffff", 0.6)); b.userData.noInk = true; cut.add(b); return b; }));
  const puffs = holes.map((_, i) => { const p = burst({ n: 10, gap: 2.2, life: 38, size: 0.85, rise: 1.4, opacity: 0.9, seed: 11 + i }); cut.add(p.g); return p; });
  const smoke = holes.map((_, i) => { const p = burst({ n: 9, gap: 3, life: 44, size: 0.8, rise: 1.6, opacity: 0.75, color: "#5e5650", seed: 31 + i }); cut.add(p.g); return p; });
  // the microwave waves: three glowing rings rolling across the cut from the left
  const waves = [0, 1, 2].map(() => { const w = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 8, 96), new THREE.MeshBasicMaterial({ color: "#ff6fb0", transparent: true, opacity: 0.5, depthWrite: false, fog: false })); w.userData.noInk = true; cut.add(w); return w; });

  inkOutline(city, { width: 0.02, min: 1.4, max: 4 }); inkOutline(cut, { width: 0.025, min: 1.4, max: 4 });

  const faceCam = (o: THREE.Object3D, cam: THREE.Camera) => { const p = cam.position.clone(); o.parent!.worldToLocal(p); o.rotation.set(0, Math.atan2(p.x - o.position.x, p.z - o.position.z), 0); };
  const hopY = (t: number) => 0.12 * Math.abs(Math.sin(t * 0.45));
  const update = (F: number, cam: THREE.Camera) => {
    const here = Math.abs(cam.position.x - CITY_O[0]) < 30, there = Math.abs(cam.position.x - CUT_O[0]) < 30;
    city.visible = here; cut.visible = there; if (!here && !there) return;
    // ---- movers ----
    MOVERS.forEach((m, i) => { const a = C.s14 + 4 + m.t0, b = a + 46, u = clamp((F - a) / (b - a)), d = DOORS[m.door % DOORS.length];
      const x = mix(m.from[0], d.x, u), z = mix(m.from[1], d.z, u), inside = ramp(F, b - 2, b + 8);
      m.g.position.set(x, d.y * u + hopY(F + i * 7) * (1 - inside), z); m.g.scale.setScalar(1 - 0.92 * inside); m.g.visible = inside < 0.99; faceCam(m.g, cam); });
    // ---- the splitting germ: 1 → 2 on "double" → 4 before "lunch" ----
    const s1 = ramp(F, C.double - 3, C.double + 5), s2 = ramp(F, C.lunch - 8, C.lunch);
    const base = new THREE.Vector3(0.7, 0, 1.5), off = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    SPLIT.forEach((s, i) => { const [a, b] = off[i]; s.g.visible = i === 0 || (i === 2 && s1 > 0) || ((i === 1 || i === 3) && s2 > 0);
      s.g.position.set(base.x + a * 0.26 * s1 + b * 0.15 * s2 * (a > 0 ? 1 : 1), hopY(F + i * 5) * 0.6, base.z + b * 0.2 * s2);
      const pop = i === 0 ? 1 : i === 2 ? s1 : s2; s.body.scale.set(mix(0.4, 1, pop), mix(1.4, 1, pop), mix(0.4, 1, pop)); faceCam(s.g, cam); });
    // ---- the cross-section ----
    const wet = F < C.s16, wavesOn = F >= C.s15;
    waves.forEach((w, i) => { const per = 34, u = ((((F - C.s15 + i * (per / 3)) % per) + per) % per) / per; w.visible = wavesOn; w.position.set(-W / 2 - 0.5, H / 2, 0.45); w.scale.setScalar(0.4 + 6.5 * u); (w.material as THREE.MeshBasicMaterial).opacity = 0.55 * Math.sin(Math.PI * u); });
    const shake = wet ? ramp(F, C.shakes, C.shakes + 6) : 0, boil = wet ? ramp(F, C.boils - 4, C.boils + 6) : 0;
    holes.forEach((h, i) => {
      const d = drops[i], jit = shake * 0.04 * Math.sin(F * 2.3 + i * 1.7), shrink = ramp(F, C.steam, C.every + 10);
      d.visible = wet && shrink < 0.98; d.position.set(h.x - 0.3 * h.r + jit, h.y - h.r + h.r * 0.5 * (1 - 0.4 * shrink), 0.25); d.scale.setScalar(1 - 0.85 * shrink);
      bubbles[i].forEach((b, k) => { const u = (((F + k * 6 + i * 3) % 24) / 24); b.visible = wet && boil > 0 && shrink < 0.9; b.position.set(h.x + 0.6 * h.r * Math.sin(k * 2.1 + i), h.y - h.r * 0.6 + h.r * 1.4 * u, 0.32); });
      const st = puffs[i]; st.set(wet ? F - (C.steam - 6 + (i % 5) * 2) : -1, [h.x, h.y, 0.3], [0, 0.004, 0.012]);
      const sm = smoke[i]; sm.set(!wet ? F - (C.heats + 4 + (i % 4) * 3) : -1, [h.x, h.y + h.r * 0.5, 0.25], [0, 0.006, 0.006]);
    });
    tenants.forEach((t, i) => { const flee = wet ? ramp(F, C.boils + 4 + i * 2, C.boils + 22 + i * 2) : 1, dir = t.h.x < 0 ? -1 : 1;
      t.g.visible = flee < 0.995; t.g.position.set(t.h.x + 0.35 * t.h.r + dir * 7 * flee * flee, t.h.y - t.h.r * 0.8 + 1.2 * Math.sin(Math.PI * Math.min(1, flee * 1.4)) * (flee > 0 ? 1 : 0), 0.4 + 0.3 * flee); t.g.scale.setScalar(t.h.r * 3.0); faceCam(t.g, cam); });
    wallM.emissiveIntensity = wet ? 0 : 0.38 * ramp(F, C.heats - 2, C.itself + 10);
  };
  return { g, update };
};
