// Chai towel short · PROPS: the giant kettle on its stove, the chai stream, glasses, the paper-towel tower (rolls that melt into porridge),
// a paper sheet, the bin and its paper mountain, Grandpa (the old vest) and other cloths, the chai wave, the bucket, the Kitchenova roll.
// Metres. Every piece has its origin where it touches what holds it (base, hook or hand). Pure functions of the values given to set().
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { mt, glow } from "../germiest_kitchen/props";
import { canvasTex } from "./station";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
type V3 = [number, number, number];
export const CHAI = "#c47f3d", CHAI_FOAM = "#ecc897";
export const chaiMat = () => new THREE.MeshStandardMaterial({ color: CHAI, roughness: 0.18, metalness: 0, emissive: new THREE.Color("#5a2a08"), emissiveIntensity: 0.12 });

// ---------------- the giant KETTLE (origin = bottom centre; the spout points at +z, the handle at −z) ----------------
export const KETTLE_SPOUT: V3 = [0, 0.43, 0.45];
export const kettle = () => { const g = new THREE.Group(), A = new Builder();
  const alu = mt("#dfe3e7", 0.7, 0.35), soot = mt("#3b3735", 0.3, 0.3), dark = mt("#2b2826", 0.4, 0.4);
  const prof = [[0.0, 0], [0.17, 0], [0.2, 0.015], [0.228, 0.11], [0.225, 0.22], [0.19, 0.32], [0.135, 0.39], [0.1, 0.43], [0.106, 0.445], [0.112, 0.452]].map(([r, y]) => new THREE.Vector2(r, y));
  A.put(new THREE.LatheGeometry(prof, 36), alu);
  A.put(new THREE.LatheGeometry([[0, -0.002], [0.175, -0.002], [0.205, 0.016], [0.222, 0.075]].map(([r, y]) => new THREE.Vector2(r + 0.003, y)), 36), soot);
  // dents and a soot streak (small dark ellipses on the belly), the lid with its knob
  A.put(new THREE.LatheGeometry([[0, 0.5], [0.05, 0.494], [0.095, 0.468], [0.114, 0.452]].map(([r, y]) => new THREE.Vector2(r, y)), 28), alu);
  A.ball(0.026, dark, 0, 0.51, 0); A.cyl(0.012, 0.02, dark, 0, 0.497, 0, [0, 0, 0], 10);
  // the spout: a curved tube from low on the belly up and out
  const sp = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.1, 0.17), new THREE.Vector3(0, 0.16, 0.27), new THREE.Vector3(0, 0.3, 0.37), new THREE.Vector3(...KETTLE_SPOUT)]);
  A.put(new THREE.TubeGeometry(sp, 24, 0.028, 12, false), alu); A.put(new THREE.TorusGeometry(0.028, 0.006, 6, 16), alu, KETTLE_SPOUT, [-0.5, 0, 0]);
  // the handle at the back: a thick loop wrapped with black tape
  const hd = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.37, -0.15), new THREE.Vector3(0, 0.38, -0.27), new THREE.Vector3(0, 0.26, -0.33), new THREE.Vector3(0, 0.13, -0.26), new THREE.Vector3(0, 0.1, -0.2)]);
  A.put(new THREE.TubeGeometry(hd, 24, 0.02, 10, false), alu);
  const hw = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.33, -0.3), new THREE.Vector3(0, 0.26, -0.33), new THREE.Vector3(0, 0.18, -0.3)]); A.put(new THREE.TubeGeometry(hw, 12, 0.026, 10, false), dark);
  g.add(A.done()); return g; };
/** world position of the spout tip and its direction, for a kettle group already placed */
export const spoutOf = (k: THREE.Object3D) => { k.updateMatrixWorld(); const p = new THREE.Vector3(...KETTLE_SPOUT).applyMatrix4(k.matrixWorld);
  const d = new THREE.Vector3(0, 0.35, 1).normalize().transformDirection(k.matrixWorld); return { p, d }; };
/** the black iron STOVE under the kettle with a ring of blue flame (origin = bottom centre) */
export const stove = () => { const g = new THREE.Group(), A = new Builder(), iron = mt("#2a2a2c", 0.3, 0.4);
  A.box(0.44, 0.1, 0.44, iron, 0, 0.05, 0, 0.015); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) A.box(0.04, 0.03, 0.04, iron, x * 0.18, 0.115, z * 0.18, 0.005);
  A.put(new THREE.TorusGeometry(0.1, 0.012, 6, 24), mt("#555", 0.5, 0.6), [0, 0.105, 0], [Math.PI / 2, 0, 0]); A.cyl(0.02, 0.06, mt("#7a6a3a", 0.6, 0.6), 0.25, 0.06, 0, [0, 0, Math.PI / 2], 8);
  g.add(A.done());
  const fl = new THREE.Group(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, c = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.05, 6), glow(i % 2 ? "#5ab8ff" : "#8fd4ff", 2.2)); c.position.set(Math.cos(a) * 0.1, 0.13, Math.sin(a) * 0.1); c.userData.noInk = true; fl.add(c); }
  g.add(fl); return Object.assign(g, { set: (t: number, on = 1) => { fl.visible = on > 0; fl.children.forEach((c, i) => { c.scale.y = 0.8 + 0.35 * Math.sin(t * 17 + i * 1.7); }); } }); };

// ---------------- the CHAI STREAM: a tube along the throw's arc, with drops at the front ----------------
/** set(p0, v0 m/s, age s, on): the stream leaves p0 with speed v0 and falls; age = how long it has poured (its front); cut = time when it stopped (the tail leaves) */
export const stream = (r = 0.028) => { const g = new THREE.Group(), mat = chaiMat(); let tube: THREE.Mesh | null = null;
  const drops = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r * (0.5 + 0.5 * ((i * 7) % 5) / 5), 10, 8), mat); m.userData.noInk = true; g.add(m); return m; });
  g.userData.noInk = true;
  const set = (p0: THREE.Vector3, v0: THREE.Vector3, age: number, on: boolean, cut = 1e9, floorY = -10) => {
    if (tube) { g.remove(tube); tube.geometry.dispose(); tube = null; } drops.forEach((d) => (d.visible = false)); g.visible = on && age > 0; if (!g.visible) return;
    const at = (t: number) => new THREE.Vector3(p0.x + v0.x * t, p0.y + v0.y * t - 4.9 * t * t, p0.z + v0.z * t);
    const t1 = Math.min(age, 0.7), t0 = Math.max(0, age - cut); if (t1 - t0 < 0.01) return;
    const pts: THREE.Vector3[] = []; for (let i = 0; i <= 28; i++) { const p = at(t0 + (t1 - t0) * i / 28); if (p.y < floorY) { p.y = floorY; pts.push(p); break; } pts.push(p); }
    if (pts.length >= 2) { tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, r, 10, false), mat); tube.userData.noInk = true; tube.castShadow = true; g.add(tube); }
    // drops scattering off the front
    const front = pts[pts.length - 1]; drops.forEach((d, i) => { const k = ((age * 6 + i / drops.length) % 1); d.visible = true; const a = i * 2.4;
      d.position.set(front.x + Math.cos(a) * 0.12 * k, front.y + 0.05 * Math.sin(k * Math.PI) + (i % 3) * 0.01, front.z + Math.sin(a) * 0.12 * k); }); };
  return { g, set }; };

// ---------------- GLASSES of chai ----------------
/** one small glass tumbler (origin = bottom centre): fill 0-1 */
export const chaiGlass = () => { const g = new THREE.Group();
  const glassM = new THREE.MeshStandardMaterial({ color: "#e8f4f6", roughness: 0.05, transparent: true, opacity: 0.38, depthWrite: false });
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.085, 14, 1, true), glassM); gl.position.y = 0.0425; gl.userData.noInk = true; g.add(gl);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 14), glassM); base.position.y = 0.004; base.userData.noInk = true; g.add(base);
  const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.025, 1, 14), chaiMat()); tea.userData.noInk = true; g.add(tea);
  const foam = new THREE.Mesh(new THREE.CircleGeometry(0.029, 14), mt(CHAI_FOAM, 0.3)); foam.rotation.x = -Math.PI / 2; foam.userData.noInk = true; g.add(foam);
  const set = (fill: number) => { tea.visible = foam.visible = fill > 0.02; const h = 0.075 * fill; tea.scale.y = Math.max(0.001, h); tea.position.y = 0.008 + h / 2; foam.position.y = 0.0085 + h; };
  set(0.8); return Object.assign(g, { set }); };
/** the steel tray with six glasses (origin = bottom centre) */
export const glassTray = () => { const g = new THREE.Group(), A = new Builder(); A.cyl(0.16, 0.012, mt("#c9cdd2", 0.85, 0.7), 0, 0.006, 0, [0, 0, 0], 28); A.put(new THREE.TorusGeometry(0.16, 0.008, 6, 28), mt("#c9cdd2", 0.85, 0.7), [0, 0.014, 0], [Math.PI / 2, 0, 0]); g.add(A.done());
  const gs = Array.from({ length: 6 }, (_, i) => { const c = chaiGlass(), a = i / 6 * Math.PI * 2 + 0.3; c.position.set(Math.cos(a) * 0.095, 0.012, Math.sin(a) * 0.095); g.add(c); return c; });
  return Object.assign(g, { glasses: gs }); };

// ---------------- PAPER: rolls, the tower, one sheet ----------------
const paperTex = () => canvasTex(256, 256, (c, W, H) => { c.fillStyle = "#fbfbf8"; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(190,195,205,0.35)";
  for (let y = 6; y < H; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < W; x += 12) { c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); }
  c.strokeStyle = "rgba(170,175,190,0.5)"; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(0, H - 2); c.lineTo(W, H - 2); c.stroke(); });
let PAPER: THREE.MeshStandardMaterial | null = null; const paperMat = () => (PAPER ??= new THREE.MeshStandardMaterial({ map: paperTex(), roughness: 0.95 }));
const PORRIDGE = mt("#cbbd9f", 0.35);
/** one PAPER TOWEL roll standing (origin = bottom centre) that can melt into a lump of porridge: set(melt 0-1, soak 0-1) */
export const paperRoll = (r = 0.065, h = 0.17) => { const g = new THREE.Group(), roll = new THREE.Group();
  const side = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 22), paperMat()); side.position.y = h / 2; side.castShadow = true; roll.add(side);
  const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.38, r, 22), mt("#f6f5f0")); ring.rotation.x = -Math.PI / 2; ring.position.y = h + 0.001; roll.add(ring);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.38, r * 0.38, h + 0.002, 16, 1, true), mt("#b98a55")); core.position.y = h / 2; roll.add(core);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(r * 0.34, 16), mt("#3a2a1c")); hole.rotation.x = -Math.PI / 2; hole.position.y = h - 0.02; hole.userData.noInk = true; roll.add(hole);
  const flap = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.1, h * 0.55), paperMat()); flap.position.set(r * 0.55, h * 0.3, r * 0.86); flap.rotation.set(0, 0.6, 0); (flap.material as THREE.Material).side = THREE.DoubleSide; roll.add(flap);
  g.add(roll);
  // the porridge lump: a squashed bumpy ball
  const lg = new THREE.SphereGeometry(1, 20, 14), lp = lg.attributes.position as THREE.BufferAttribute, R = rnd(Math.round(r * 1e4) + 7);
  const seeds = [R(), R(), R()]; for (let i = 0; i < lp.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(lp, i), n = 1 + 0.18 * Math.sin(v.x * 5 + seeds[0] * 9) * Math.sin(v.z * 4 + seeds[1] * 7) + 0.1 * Math.sin(v.y * 7 + seeds[2] * 5); v.multiplyScalar(n); lp.setXYZ(i, v.x, v.y, v.z); }
  lg.computeVertexNormals(); const lump = new THREE.Mesh(lg, PORRIDGE); lump.castShadow = true; g.add(lump);
  const set = (melt: number, soak = 0) => { const m = Math.max(0, Math.min(1, melt));
    roll.visible = m < 0.55; roll.scale.set(1 + 0.6 * m, Math.max(0.05, 1 - 1.4 * m), 1 + 0.6 * m); side.material = soak > 0.05 || m > 0 ? wetPaper(Math.max(soak, m)) : paperMat();
    lump.visible = m > 0.3; const k = (m - 0.3) / 0.7; lump.scale.set(r * (1.2 + 1.6 * k), r * (1.2 - 0.5 * k) * 0.55, r * (1.2 + 1.6 * k)); lump.position.y = lump.scale.y * 0.6; };
  set(0); return Object.assign(g, { set }); };
const WET = new Map<number, THREE.MeshStandardMaterial>();
const wetPaper = (k: number) => { const q = Math.round(k * 8) / 8; let m = WET.get(q); if (!m) { m = new THREE.MeshStandardMaterial({ map: paperTex(), color: new THREE.Color("#ffffff").lerp(new THREE.Color("#c9a77d"), q), roughness: 0.95 - 0.6 * q }); WET.set(q, m); } return m; };

/** the TOWER: rolls stacked 4-3-2-1 (origin = bottom centre). homes[i] = local position of roll i */
export const tower = (r = 0.065, h = 0.17) => { const g = new THREE.Group(), homes: V3[] = [], rolls: ReturnType<typeof paperRoll>[] = [];
  for (let row = 0; row < 4; row++) for (let k = 0; k < 4 - row; k++) { const x = (k - (3 - row) / 2) * (2 * r + 0.004); homes.push([x, row * (h + 0.002), 0]); }
  homes.forEach((p) => { const pr = paperRoll(r, h); pr.position.set(...p); g.add(pr); rolls.push(pr); });
  return Object.assign(g, { rolls, homes }); };

/** one paper SHEET in a hand (origin = the corner held): crumple 0-1 balls it up; soak tints it */
export const sheet = (w = 0.24) => { const g = new THREE.Group();
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, w, 6, 6), new THREE.MeshStandardMaterial({ map: paperTex(), roughness: 0.95, side: THREE.DoubleSide })); pl.position.set(0, -w / 2, 0); g.add(pl);
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 1), mt("#f3f1ea")); ball.castShadow = true; g.add(ball);
  const set = (crumple: number, soak = 0) => { const k = Math.max(0, Math.min(1, crumple)); pl.visible = k < 0.6; pl.scale.setScalar(1 - 0.85 * k); pl.position.y = -w / 2 * (1 - 0.85 * k);
    pl.rotation.set(0.3 * k, 0.5 * k, 0); ball.visible = k > 0.4; ball.scale.setScalar(Math.min(1, (k - 0.4) / 0.6) * (1 - 0.2 * soak)); ball.material = soak > 0.3 ? mt("#d6bf9c", 0.3) : mt("#f3f1ea"); };
  set(0); return Object.assign(g, { set }); };

// ---------------- the BIN and its PAPER MOUNTAIN ----------------
/** the tin bin (origin = bottom centre) with crumpled balls: set(fill 0-1); at 1 the mountain stands 1.5 m over the bin and spills round it */
export const bin = (r = 0.24, h = 0.62) => { const g = new THREE.Group(), A = new Builder(), tin = mt("#8f9b98", 0.55, 0.5), band = mt("#6f7a78", 0.55, 0.5);
  A.put(new THREE.CylinderGeometry(r, r * 0.9, h, 24, 1, true), tin, [0, h / 2, 0]); A.cyl(r * 0.9, 0.01, mt("#5a6462", 0.4, 0.4), 0, 0.005, 0, [0, 0, 0], 24);
  for (const y of [0.12, h * 0.55, h - 0.02]) A.put(new THREE.TorusGeometry(r * (1 - 0.1 * (1 - y / h)) + 0.004, 0.01, 6, 24), band, [0, y, 0], [Math.PI / 2, 0, 0]);
  const bm = A.done(); bm.children.forEach((m) => ((m as THREE.Mesh).material as THREE.Material).side = THREE.DoubleSide); g.add(bm);
  // the balls: first the inside of the bin (bottom-up), then a skirt on the floor round it, then the MOUNTAIN bursting out of the top (a cone of balls on a white core)
  const NI = 70, NS = 110, NC = 520, N = NI + NS + NC, R = rnd(91), pts: { p: V3; s: number; key: number }[] = [], Hm = 1.5, Rc = 0.5;
  for (let i = 0; i < NI; i++) { const rr = Math.sqrt(R()) * r * 0.8, a = R() * Math.PI * 2, y = (i + R()) / NI * h; pts.push({ p: [Math.cos(a) * rr, y, Math.sin(a) * rr], s: 0.045 + 0.02 * R(), key: y }); }
  for (let i = 0; i < NS; i++) { const u = R(), rr = r + 0.02 + u * 0.36, a = R() * Math.PI * 2, s = 0.04 + 0.02 * R(); pts.push({ p: [Math.cos(a) * rr, s * 0.8 + R() * 0.16 * (1 - u), Math.sin(a) * rr], s, key: h + 0.01 * R() }); }
  for (let i = 0; i < NC; i++) { const rr = Math.sqrt(R()) * Rc, a = R() * Math.PI * 2, top = h + Hm * (1 - rr / Rc), y = Math.max(h - 0.02, top - R() * 0.1), s = 0.042 + 0.024 * R();
    pts.push({ p: [Math.cos(a) * rr, y, Math.sin(a) * rr], s, key: h + 0.05 + (y - h) }); }
  pts.sort((a, b) => a.key - b.key);
  const geo = new THREE.IcosahedronGeometry(1, 1), im = new THREE.InstancedMesh(geo, mt("#f4f2ec"), N), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  pts.forEach((b, i) => { e.set(R() * 3, R() * 3, R() * 3); q.setFromEuler(e); M.compose(new THREE.Vector3(...b.p), q, new THREE.Vector3(b.s, b.s * (0.8 + 0.3 * R()), b.s)); im.setMatrixAt(i, M);
    im.setColorAt(i, new THREE.Color().setHSL(0.1, 0.12 * R(), 0.88 + 0.1 * R())); });
  im.castShadow = true; im.receiveShadow = true; im.userData.noInk = true; g.add(im);
  const cg = new THREE.ConeGeometry(Rc - 0.06, Hm - 0.08, 20, 1, true); cg.translate(0, (Hm - 0.08) / 2, 0); const core = new THREE.Mesh(cg, mt("#e9e5da")); core.position.y = h; core.userData.noInk = true; g.add(core);
  const set = (fill: number) => { im.count = Math.round(N * Math.max(0, Math.min(1, fill))); im.visible = im.count > 0; const k = Math.max(0, Math.min(1, (im.count - NI - NS) / NC)); core.visible = k > 0.05; core.scale.setScalar(Math.max(0.01, k)); };
  set(0); return Object.assign(g, { set }); };

// ---------------- CLOTH: Grandpa (the old vest) and the Kitchenova bamboo sheet ----------------
const vestShape = (c: CanvasRenderingContext2D, W: number, H: number) => {   // a ribbed sleeveless vest, seen flat (neck scoop, deep armholes, thin straps)
  c.beginPath(); c.moveTo(W * 0.3, 0); c.lineTo(W * 0.4, 0); c.quadraticCurveTo(W * 0.5, H * 0.2, W * 0.6, 0); c.lineTo(W * 0.7, 0);
  c.quadraticCurveTo(W * 0.72, H * 0.25, W * 0.96, H * 0.34); c.lineTo(W, H); c.lineTo(0, H); c.lineTo(W * 0.04, H * 0.34); c.quadraticCurveTo(W * 0.28, H * 0.25, W * 0.3, 0); c.closePath(); };
const clothTex = (kind: "vest" | "bamboo" | "rag") => canvasTex(512, 640, (c, W, H) => { const R = rnd(kind === "vest" ? 3 : 8);
  if (kind === "vest") { c.fillStyle = "#f1ead6"; c.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 7) { c.fillStyle = x % 14 ? "rgba(200,190,160,0.35)" : "rgba(255,255,250,0.4)"; c.fillRect(x, 0, 3, H); }     // ribs
    for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(${170 + 30 * R()},${130 + 20 * R()},70,${0.12 + 0.12 * R()})`; c.beginPath(); c.ellipse(R() * W, H * 0.3 + R() * H * 0.7, 20 + 40 * R(), 14 + 30 * R(), R() * 3, 0, 7); c.fill(); }   // old tea stains
    // a darned patch (a square of blue check cloth with big stitches) and a small hole near the hem
    c.save(); c.translate(W * 0.64, H * 0.66); c.rotate(-0.12); c.fillStyle = "#6f97c9"; c.fillRect(-46, -40, 92, 80); c.strokeStyle = "#3d5f92"; c.lineWidth = 6;
    for (let k = -40; k <= 40; k += 20) { c.beginPath(); c.moveTo(-46, k); c.lineTo(46, k); c.stroke(); c.beginPath(); c.moveTo(k, -40); c.lineTo(k, 40); c.stroke(); }
    c.strokeStyle = "#2b2522"; c.lineWidth = 4; for (let k = -46; k <= 46; k += 14) { c.beginPath(); c.moveTo(k, -48); c.lineTo(k + 6, -34); c.stroke(); c.beginPath(); c.moveTo(k, 48); c.lineTo(k + 6, 34); c.stroke(); } c.restore();
    c.fillStyle = "#3a3030"; c.beginPath(); c.ellipse(W * 0.3, H * 0.83, 13, 9, 0.3, 0, 7); c.fill();
    c.strokeStyle = "#e3d9bf"; c.lineWidth = 10; c.stroke(); vestShape(c, W, H); c.strokeStyle = "rgba(150,135,100,0.9)"; c.lineWidth = 8; c.stroke(); }
  else if (kind === "rag") { c.fillStyle = "#8d8376"; c.fillRect(0, 0, W, H);   // a filthy old rag: grey-brown, stains, frayed holes
    for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(${60 + 40 * R()},${50 + 30 * R()},30,${0.3 + 0.3 * R()})`; c.beginPath(); c.ellipse(R() * W, R() * H, 20 + 50 * R(), 14 + 30 * R(), R() * 3, 0, 7); c.fill(); }
    c.fillStyle = "#2b2420"; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(60 + R() * (W - 120), 60 + R() * (H - 120), 12 + 14 * R(), 9 + 10 * R(), R() * 3, 0, 7); c.fill(); } }
  else { c.fillStyle = "#f7f6f1"; c.fillRect(0, 0, W, H);   // the bamboo sheet: a soft white non-woven cloth with a fine dotted emboss and stitched edges
    for (let y = 8; y < H; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < W; x += 16) { c.fillStyle = "rgba(200,200,190,0.55)"; c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill(); }
    for (let i = 0; i < 2500; i++) { c.strokeStyle = `rgba(210,208,198,${0.3 * R()})`; c.lineWidth = 1; const x = R() * W, y = R() * H, a = R() * 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); c.stroke(); }
    c.strokeStyle = "rgba(160,160,150,0.8)"; c.setLineDash([10, 8]); c.lineWidth = 4; c.strokeRect(14, 14, W - 28, H - 28); } });
const clothAlpha = (kind: "vest" | "bamboo" | "rag") => canvasTex(256, 320, (c, W, H) => { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; if (kind === "vest") { vestShape(c, W, H); c.fill(); } else c.fillRect(0, 0, W, H); }, false);

/** a CLOTH that bends: origin = the middle of its top edge (where it hangs or is held).
 *  set({ fold, twist, squeeze, wave, ball, t, soak, drip }): fold = the top half bends back over a shoulder (rad); twist = turns of wringing (the cloth becomes a rope);
 *  squeeze 0-1 narrows it; wave = flutter; ball 0-1 = balled up in a fist; soak 0-1 = soaked with chai (darker, heavier). */
export const cloth = (kind: "vest" | "bamboo" | "rag") => { const w = kind === "vest" ? 0.44 : 0.3, h = kind === "vest" ? 0.56 : 0.3;
  const geo = new THREE.PlaneGeometry(w, h, 12, 16); geo.translate(0, -h / 2, 0); const base = Float32Array.from(geo.attributes.position.array as Float32Array);
  const mat = new THREE.MeshStandardMaterial({ map: clothTex(kind), alphaMap: clothAlpha(kind), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.userData.noInk = true; const g = new THREE.Group(); g.add(m);
  const dry = new THREE.Color("#ffffff"), wet = new THREE.Color(kind === "bamboo" ? "#c99a64" : "#b9844a"), clean = new THREE.Color(kind === "bamboo" ? "#f2f2ee" : "#e9e4d8");
  const set = (o: { fold?: number; twist?: number; squeeze?: number; wave?: number; ball?: number; t?: number; soak?: number; wash?: number } = {}) => {
    const p = geo.attributes.position as THREE.BufferAttribute, t = o.t ?? 0, tw = o.twist ?? 0, sq = o.squeeze ?? Math.min(1, Math.abs(tw) * 0.8), fold = o.fold ?? 0, wv = o.wave ?? 0, bl = o.ball ?? 0;
    for (let i = 0; i < p.count; i++) { let x = base[i * 3], y = base[i * 3 + 1], z = 0; const v = -y / h;   // v: 0 top → 1 bottom
      x *= 1 - 0.85 * sq; z += wv * 0.03 * Math.sin(t * 7 + v * 6 + x * 9) * v;
      if (tw) { const a = tw * Math.PI * 2 * v, c = Math.cos(a), s = Math.sin(a), xx = x * c - z * s; z = x * s + z * c; x = xx; }
      if (fold) { const y0 = -h * 0.45; if (y > y0) { const d = y - y0, a = fold * Math.min(1, d / (h * 0.2)); y = y0 + d * Math.cos(a) * 0.9; z -= d * Math.sin(a); } }
      if (bl) { const r = 0.06 + 0.02 * Math.sin(i * 1.7), cx = 0, cy = -0.06, n = Math.hypot(x - cx, y - cy, z) || 1, rr = r * (0.85 + 0.3 * Math.sin(i * 3.1)); x += (cx + (x - cx) / n * rr - x) * bl; y += (cy + (y - cy) / n * rr - y) * bl; z += ((z / n) * rr - z) * bl; }
      p.setXYZ(i, x, y, z); }
    p.needsUpdate = true; geo.computeVertexNormals();
    mat.color.copy(dry).lerp(wet, o.soak ?? 0).lerp(clean, o.wash ?? 0); mat.roughness = 0.95 - 0.5 * (o.soak ?? 0); };
  set(); return Object.assign(g, { set, w, h }); };

// ---------------- the CHAI WAVE: a height field along the platform ----------------
/** a wave rolling along −x over the platform. set(front x, height m, tail x, t, z0, z1): the crest stands at the front, a puddle behind it to the tail;
 *  absorb 0-1 shrinks the whole flood towards nothing (the vest drinks it). Built once; vertices move every frame. */
export const wave = (x0 = -9, x1 = 2.5, z0 = -2.45, z1 = 1.6) => { const nx = 150, nz = 26, W = x1 - x0, D = z1 - z0;
  const geo = new THREE.PlaneGeometry(W, D, nx, nz); geo.rotateX(-Math.PI / 2); geo.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const cols = new Float32Array(geo.attributes.position.count * 3); geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  const base = Float32Array.from(geo.attributes.position.array as Float32Array);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, metalness: 0, emissive: new THREE.Color("#4a2206"), emissiveIntensity: 0.1 });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.userData.noInk = true; const g = new THREE.Group(); g.add(m);
  const cBody = new THREE.Color(CHAI), cDeep = new THREE.Color("#a25f28"), cFoam = new THREE.Color(CHAI_FOAM);
  const set = (o: { front: number; h: number; tail: number; t: number; za?: number; zb?: number; puddle?: number; absorb?: number; edge?: number; dir?: number }) => {
    const p = geo.attributes.position as THREE.BufferAttribute, za = o.za ?? z0, zb = o.zb ?? z1, ab = o.absorb ?? 0, pud = (o.puddle ?? 0.025) * (1 - ab), hh = o.h * (1 - ab), sg = o.dir ?? 1;   // dir −1: it rolls along −x
    g.visible = (o.front - o.tail) * sg > 0.01 && (hh > 0.003 || pud > 0.003); if (!g.visible) return;
    for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2];
      const zc = (za + zb) / 2, zh = (zb - za) / 2, ez = 1 - Math.min(1, Math.abs(z - zc) / zh), wob = 0.08 * Math.sin(z * 3.1 + o.t * 2.2) + 0.05 * Math.sin(z * 7.3 - o.t * 3);
      const fr = o.front + wob * (0.4 + 0.6 * ez), u = (fr - x) * sg;   // u > 0 behind the front
      let y = -0.02, foam = 0;
      if (u > 0 && (x - o.tail) * sg > 0 && ez > 0) { const crest = hh * (u < 0.18 ? Math.sin((u / 0.18) * Math.PI / 2) : Math.exp(-(((u - 0.18) / 0.9) ** 2))) * Math.pow(ez, 0.35);
        const edgeT = Math.min(1, (x - o.tail) * sg / 0.3), puddle = pud * Math.min(1, ez * 4) * edgeT; y = Math.max(puddle, crest) + 0.006 * Math.sin(x * 9 + o.t * 4) * Math.min(1, u);
        foam = hh > 0.02 ? Math.max(0, Math.min(1, (crest / hh - 0.55) * 2.5)) * (u < 0.6 ? 1 : 0.3) : 0; }
      p.setY(i, y); const c = cBody.clone().lerp(cDeep, Math.min(1, y * 3)).lerp(cFoam, foam); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
    p.needsUpdate = true; (geo.attributes.color as THREE.BufferAttribute).needsUpdate = true; geo.computeVertexNormals(); };
  return Object.assign(g, { set }); };

/** a flat spill on a surface (origin = centre): set(radius, alpha) */
export const puddle = (seed = 3) => { const R = rnd(seed), pts: THREE.Vector2[] = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = 1 + 0.18 * Math.sin(a * 3 + R() * 6) + 0.08 * Math.sin(a * 7); pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
  const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts)), chaiMat()); m.rotation.x = -Math.PI / 2; m.userData.noInk = true; m.receiveShadow = true;
  const g = new THREE.Group(); g.add(m); return Object.assign(g, { set: (r: number) => { g.visible = r > 0.003; m.scale.set(r, r, 1); } }); };

// ---------------- the BUCKET (origin = bottom centre) ----------------
export const bucket = () => { const g = new THREE.Group(), A = new Builder(), st = mt("#b7bec5", 0.8, 0.6);
  A.put(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 24, 1, true), st, [0, 0.15, 0]); A.cyl(0.13, 0.01, st, 0, 0.005, 0, [0, 0, 0], 24); A.put(new THREE.TorusGeometry(0.17, 0.008, 6, 24), st, [0, 0.3, 0], [Math.PI / 2, 0, 0]);
  A.put(new THREE.TorusGeometry(0.17, 0.006, 6, 24, Math.PI), mt("#7d858c", 0.6, 0.6), [0, 0.3, 0], [0, 0, 0]);
  const bm = A.done(); bm.children.forEach((m) => ((m as THREE.Mesh).material as THREE.Material).side = THREE.DoubleSide); g.add(bm);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshStandardMaterial({ color: "#9a7a52", roughness: 0.1, transparent: true, opacity: 0.85 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.22; water.userData.noInk = true; g.add(water);
  return Object.assign(g, { set: (level: number, tint = 0) => { water.visible = level > 0.02; water.position.y = 0.012 + 0.27 * level; water.scale.setScalar(0.8 + 0.2 * level); (water.material as THREE.MeshStandardMaterial).color.set(tint > 0.5 ? "#a8743e" : "#8fb4c4"); } }); };

// ---------------- the KITCHENOVA roll in its sleeve (the pack photo, wrapped) ----------------
/** the holder: a bracket on the outer face of the stall's front-right pole, an arm out along +x, a short arm forward, the roll hanging below */
export const KN = { r: 0.046, h: 0.31 }, KN_ARM = 0.15, KN_FWD = 0.07;
let WRAP: THREE.Texture | null = null; let WRAP_READY: Promise<void> | null = null;
/** start loading the wrap texture (call inside delayRender; resolves when it can be drawn) */
export const loadWrap = (url: string) => (WRAP_READY ??= new Promise<void>((res) => { new THREE.TextureLoader().load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; WRAP = t; res(); }, undefined, (e) => { console.log("wrap FAILED", url, String(e)); res(); }); }));
export const knRoll = () => { const g = new THREE.Group(), { r, h } = KN;
  const sideM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6, map: WRAP }); const side = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40, 1, true), sideM); side.position.y = h / 2; side.rotation.y = Math.PI; side.castShadow = true; g.add(side);
  for (const y of [0, h]) { const cap = new THREE.Mesh(new THREE.RingGeometry(r * 0.36, r, 32), new THREE.MeshStandardMaterial({ map: paperTex(), roughness: 0.9, side: THREE.DoubleSide })); cap.rotation.x = -Math.PI / 2; cap.position.y = y + (y ? 0.001 : -0.001); g.add(cap); }
  const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.36, r * 0.36, h, 16, 1, true), new THREE.MeshStandardMaterial({ color: "#b98a55", side: THREE.DoubleSide })); core.position.y = h / 2; g.add(core);
  return Object.assign(g, { refresh: () => { if (WRAP && sideM.map !== WRAP) { sideM.map = WRAP; sideM.needsUpdate = true; } } }); };
/** the roll hanging upright from a steel hook (origin = where the bracket meets the pole; the arm reaches +z, the roll hangs below it) */
export const knHolder = () => { const g = new THREE.Group(), A = new Builder(), st = mt("#c9cdd2", 0.85, 0.7);
  A.box(0.02, 0.05, 0.03, st, 0, 0, 0, 0.005); A.cyl(0.007, KN_ARM, st, KN_ARM / 2, 0, 0, [0, 0, Math.PI / 2], 8); A.cyl(0.007, KN_FWD, st, KN_ARM, 0, KN_FWD / 2, [Math.PI / 2, 0, 0], 8);
  A.cyl(0.006, KN.h + 0.03, st, KN_ARM, -KN.h / 2 - 0.01, KN_FWD, [0, 0, 0], 8);
  g.add(A.done()); const roll = knRoll(); roll.position.set(KN_ARM, -0.03 - KN.h, KN_FWD); g.add(roll); return Object.assign(g, { roll }); };

/** the boy's small steel POT for the long pour (origin = where the hand holds the handle; the pot sits ahead along +x, its lip spout at the far side) */
export const smallPot = () => { const g = new THREE.Group(), A = new Builder(), st = mt("#d4d9de", 0.8, 0.5);
  A.box(0.12, 0.016, 0.022, mt("#3a2c24", 0.3), 0.06, 0, 0, 0.006); A.put(new THREE.CylinderGeometry(0.075, 0.065, 0.1, 22, 1, true), st, [0.19, 0, 0]); A.cyl(0.065, 0.006, st, 0.19, -0.05, 0, [0, 0, 0], 22);
  A.put(new THREE.TorusGeometry(0.075, 0.005, 6, 22), st, [0.19, 0.05, 0], [Math.PI / 2, 0, 0]);
  const pm = A.done(); pm.children.forEach((m) => ((m as THREE.Mesh).material as THREE.Material).side = THREE.DoubleSide); g.add(pm);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.07, 18), chaiMat()); tea.rotation.x = -Math.PI / 2; tea.position.set(0.19, 0.03, 0); tea.userData.noInk = true; g.add(tea);
  return Object.assign(g, { lip: new THREE.Vector3(0.265, 0.05, 0) }); };
/** the guard's whistle (origin = its mouthpiece) and green flag on a stick (origin = the grip) */
export const whistle = () => { const g = new THREE.Group(), A = new Builder(), st = mt("#d4d9de", 0.9, 0.7); A.cyl(0.012, 0.05, st, 0, 0, 0.025, [Math.PI / 2, 0, 0], 10); A.ball(0.02, st, 0, -0.005, 0.055); g.add(A.done()); return g; };
export const flag = () => { const g = new THREE.Group(), A = new Builder(); A.cyl(0.008, 0.5, mt("#6b4a30"), 0, 0.2, 0, [0, 0, 0], 8); g.add(A.done());
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.18, 6, 1), new THREE.MeshStandardMaterial({ color: "#1f9a4a", side: THREE.DoubleSide, roughness: 0.8 })); f.position.set(0.13, 0.36, 0); f.userData.noInk = true; g.add(f);
  return Object.assign(g, { set: (t: number) => { const p = f.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 0.13; p.setZ(i, 0.03 * Math.sin(t * 9 - x * 18) * (x / 0.26)); } p.needsUpdate = true; } }); };
