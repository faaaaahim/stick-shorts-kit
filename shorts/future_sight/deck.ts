// Future sight (pirate) · DECK DRESSING: the captain's cabin, the wheel, the copper storm chain (hero object), crates, barrels,
// the ship's bell, plus the lightning bolt. Deck-local metres (x = bow, y = up from the planks, z = starboard).
//   const D = dressDeck(ship.deck);   D.cabinLight etc.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { signMat } from "../germiest_kitchen/props";
import { mt, deckBarrel, lantern, type Lantern } from "./props";
import { CABIN, WHEEL, CHAIN, BARRELS, CRATES, MAST_AT, MAST_R } from "./layout";

const font = (px: number) => `900 ${px}px "Arial Black", Arial, sans-serif`;
/** painted lettering on wood (stencil look): wood ground, dark letters; it glows a little so it reads at night */
const woodSign = (lines: string[], o: { w?: number; h?: number; bg?: string; fg?: string; e?: number; frame?: string } = {}) => signMat(o.w ?? 512, o.h ?? 192, (g, W, H) => {
  g.fillStyle = o.frame ?? "#5a3418"; g.fillRect(0, 0, W, H); g.fillStyle = o.bg ?? "#d8b07a"; g.fillRect(10, 10, W - 20, H - 20);
  g.strokeStyle = "rgba(90,52,24,0.25)"; g.lineWidth = 3; for (let y = 30; y < H; y += 34) { g.beginPath(); g.moveTo(14, y); g.lineTo(W - 14, y + 4); g.stroke(); }
  g.fillStyle = o.fg ?? "#2a1608"; g.textAlign = "center"; g.textBaseline = "middle"; let px = (H - 30) / (lines.length + 0.25);
  g.font = font(px); while (Math.max(...lines.map((l) => g.measureText(l).width)) > W - 60) { px -= 4; g.font = font(px); }
  lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * px * 1.05)); }, o.e ?? 0.35);
const plane = (w: number, h: number, m: THREE.Material, p: [number, number, number], ry = 0) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(...p); s.rotation.y = ry; s.userData.noInk = true; return s; };

/** the copper chain: links (two alternating orientations) along a path; returns an InstancedMesh */
export const COPPER = () => { const m = new THREE.MeshStandardMaterial({ color: "#d27a3c", roughness: 0.32, metalness: 0.75, emissive: new THREE.Color("#5a2208"), emissiveIntensity: 0.35 }); return m; };
export const chainAlong = (pts: THREE.Vector3[], link = CHAIN.link, mat: THREE.Material = COPPER()) => {
  const curve = new THREE.CatmullRomCurve3(pts), len = curve.getLength(), n = Math.max(2, Math.floor(len / (link * 0.78)));
  const geo = new THREE.TorusGeometry(link * 0.5, link * 0.16, 6, 12); geo.scale(1.45, 1, 1);
  const im = new THREE.InstancedMesh(geo, mat, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), tw = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = curve.getPointAt(u), t = curve.getTangentAt(u);
    q.setFromUnitVectors(X, t); tw.setFromAxisAngle(t, i % 2 ? Math.PI / 2 : 0); q.premultiply(tw); M.compose(p, q, one); im.setMatrixAt(i, M); }
  im.castShadow = true; im.receiveShadow = true; im.userData.noInk = true; return im; };
/** the chain coiled flat on the deck (centre c, outer radius R, n turns) with its loose end towards the mast */
export const chainCoil = (c: [number, number], R = CHAIN.R, turns = CHAIN.turns, link = CHAIN.link) => {
  const pts: THREE.Vector3[] = [], N = turns * 40, gap = link * 1.25;
  for (let i = 0; i <= N; i++) { const a = (i / 40) * Math.PI * 2, r = R - (i / 40) * gap; pts.push(new THREE.Vector3(c[0] + r * Math.cos(a), link * 0.2 + (i % 40 === 0 ? 0 : 0) + 0.004 * Math.sin(a * 3), c[1] + r * Math.sin(a))); }
  // second layer on top (half the turns) and the end running to the mast foot
  const top: THREE.Vector3[] = []; for (let i = 0; i <= 60; i++) { const a = (i / 40) * Math.PI * 2 + 0.6, r = R * 0.85 - (i / 40) * gap; top.push(new THREE.Vector3(c[0] + r * Math.cos(a), link * 0.62, c[1] + r * Math.sin(a))); }
  const end = [new THREE.Vector3(c[0] + R, link * 0.2, c[1]), new THREE.Vector3(c[0] + R + 0.12, link * 0.2, c[1] - 0.18), new THREE.Vector3(MAST_AT[0] + MAST_R + 0.1, link * 0.2, MAST_AT[1] + 0.25)];
  const g = new THREE.Group(); g.add(chainAlong(pts, link), chainAlong(top, link), chainAlong(end.reverse(), link)); return g; };

/** the ship's wheel (origin = centre of the post's foot); the wheel turns about x (`setTurn`) */
export const shipWheel = () => {
  const g = new THREE.Group(), A = new Builder(), wood = paintedWood({ base: "#9a5f30", metres: 0.8, vertical: true, width: 0.2, len: 0, nails: false, grain: 1 }), brass = mt("#d9a93e", 0.8);
  A.box(0.18, WHEEL.hub + 0.05, 0.22, wood, 0, (WHEEL.hub + 0.05) / 2, 0, 0.02); A.box(0.4, 0.06, 0.5, wood, 0, 0.03, 0, 0.02);
  g.add(A.done());
  const W = new THREE.Group(), B = new Builder(), r = WHEEL.r;
  B.put(new THREE.TorusGeometry(r, 0.032, 8, 40), wood, [0, 0, 0], [0, Math.PI / 2, 0]); B.put(new THREE.TorusGeometry(r * 0.55, 0.02, 6, 28), wood, [0, 0, 0], [0, Math.PI / 2, 0]);
  B.cyl(0.07, 0.14, brass, 0, 0, 0, [0, 0, Math.PI / 2], 16);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; B.at([0, 0, 0], [a, 0, 0], 1, () => { B.cyl(0.02, r * 1.0, wood, 0, r / 2, 0, [0, 0, 0], 8); B.cyl(0.028, 0.2, wood, 0, r + 0.1, 0, [0, 0, 0], 8, 0.02); }); }
  W.add(B.done()); W.position.set(-0.16, WHEEL.hub, 0); g.add(W);
  return Object.assign(g, { setTurn: (a: number) => { W.rotation.x = a; } }); };

/** a plank crate (origin = centre of its base) with stencilled signs on two faces */
export const crate = (s: [number, number, number], sign: string[]) => {
  const g = new THREE.Group(), A = new Builder(), wood = paintedWood({ base: "#b98a52", metres: 0.8, width: 0.14, len: 0, nails: true, grain: 1.2 }), dark = paintedWood({ base: "#7a5230", metres: 0.8, width: 0.1, len: 0, nails: false });
  const [w, h, d] = s; A.box(w, h, d, wood, 0, h / 2, 0, 0.015);
  for (const y of [0.04, h - 0.04]) for (const z of [-1, 1]) A.box(w + 0.01, 0.06, 0.02, dark, 0, y, z * (d / 2 + 0.006), 0.005);
  for (const x of [-1, 1]) for (const z of [-1, 1]) A.box(0.05, h - 0.02, 0.05, dark, x * (w / 2 - 0.02), h / 2, z * (d / 2 - 0.02), 0.008);
  g.add(A.done());
  const m = woodSign(sign, { w: 512, h: 256, bg: "#c99a5e", frame: "#c99a5e", e: 0.3 });
  g.add(plane(w * 0.78, h * 0.62, m, [0, h * 0.5, d / 2 + 0.013])); g.add(plane(d * 0.78, h * 0.62, m, [w / 2 + 0.013, h * 0.5, 0], Math.PI / 2));
  return g; };

/** the captain's cabin (deckhouse) aft: plank walls, a roof with a little rail, a door with iron straps and a sign, two warm windows,
 *  the ship's name board, a lantern on a bracket by the door. Returns the group and its warm lights */
export const cabin = () => {
  const g = new THREE.Group(), A = new Builder(), { x0, x1, hw, h, door } = CABIN, L = x1 - x0;
  const wall = paintedWood({ base: "#8e5a32", metres: 1.4, vertical: true, width: 0.17, len: 0, nails: false, grain: 0.8 });
  const trim = paintedWood({ base: "#5e3a1e", metres: 1, width: 0.12, len: 0, nails: false }), roofM = paintedWood({ base: "#a8743e", metres: 1.6, width: 0.2, len: 2.4, nails: true });
  const T = 0.08, cx = (x0 + x1) / 2;
  A.box(T, h, 2 * hw, wall, x1 - T / 2, h / 2, 0, 0.01);                          // front wall (door + windows cut by overlays)
  A.box(T, h, 2 * hw, wall, x0 + T / 2, h / 2, 0, 0.01);                          // back wall
  for (const s of [-1, 1]) A.box(L, h, T, wall, cx, h / 2, s * (hw - T / 2), 0.01);
  A.box(L + 0.3, 0.1, 2 * hw + 0.3, roofM, cx, h + 0.05, 0, 0.02);                 // roof (overhangs)
  for (const s of [-1, 1]) A.box(L + 0.3, 0.06, 0.06, trim, cx, h + 0.13, s * (hw + 0.12), 0.01);
  for (const s of [-1, 1]) for (let i = 0; i <= 4; i++) A.box(0.05, 0.3, 0.05, trim, x0 - 0.12 + (i / 4) * (L + 0.24), h + 0.25, s * (hw + 0.12), 0.01);
  for (const s of [-1, 1]) A.box(L + 0.3, 0.05, 0.05, trim, cx, h + 0.4, s * (hw + 0.12), 0.01);
  for (const s of [-1, 1]) A.box(0.1, h, 0.1, trim, x1 + 0.01, h / 2, s * (hw - 0.03), 0.015);  // corner posts
  // the door: dark planks, iron straps, a brass ring
  const doorM = paintedWood({ base: "#5a3519", metres: 1, vertical: true, width: 0.14, len: 0, nails: true }), iron = paintedMetal("#2e2c30");
  A.box(0.05, door.h, door.w, doorM, x1 + 0.02, door.h / 2, 0, 0.01);
  for (const y of [0.3, door.h - 0.3]) A.box(0.02, 0.06, door.w * 0.9, iron, x1 + 0.05, y, 0, 0.004);
  A.put(new THREE.TorusGeometry(0.05, 0.01, 6, 16), mt("#d9a93e", 0.8), [x1 + 0.065, 0.95, door.w * 0.32], [0, Math.PI / 2, 0]);
  A.box(0.06, 0.1, door.w + 0.16, trim, x1 + 0.03, door.h + 0.05, 0, 0.01);
  // windows either side: warm glass with a cross mullion and a frame
  const glass = new THREE.MeshStandardMaterial({ color: "#ffd089", emissive: new THREE.Color("#ffaa48"), emissiveIntensity: 1.6, roughness: 0.4 });
  for (const s of [-1, 1]) { const z = s * 0.82; A.box(0.03, 0.5, 0.42, glass, x1 + 0.01, 1.25, z, 0.0);
    A.box(0.04, 0.56, 0.05, trim, x1 + 0.03, 1.25, z - 0.23, 0.005); A.box(0.04, 0.56, 0.05, trim, x1 + 0.03, 1.25, z + 0.23, 0.005);
    A.box(0.04, 0.05, 0.5, trim, x1 + 0.03, 1.53, z, 0.005); A.box(0.06, 0.06, 0.56, trim, x1 + 0.04, 0.97, z, 0.005);
    A.box(0.035, 0.5, 0.025, trim, x1 + 0.025, 1.25, z, 0); A.box(0.035, 0.025, 0.42, trim, x1 + 0.025, 1.25, z, 0); }
  g.add(A.done());
  // signs: CAPTAIN on the door, the ship's name across the top of the front wall
  g.add(plane(0.56, 0.2, woodSign(["CAPTAIN"], { w: 512, h: 180, bg: "#e3c48a", e: 0.45 }), [x1 + 0.052, 1.38, 0], Math.PI / 2));
  g.add(plane(2.1, 0.32, woodSign(["THE SALTY DRUM"], { w: 1024, h: 160, bg: "#1f3a5c", fg: "#f2c94a", frame: "#d9a93e", e: 0.55 }), [x1 + 0.03, h - 0.2, 0], Math.PI / 2));
  // the lantern on an iron bracket by the door, and the warm light that spills out of the windows
  const lan: Lantern = lantern(true); lan.position.set(x1 + 0.28, 1.95, -0.62); g.add(lan);
  { const B = new Builder(); B.box(0.25, 0.025, 0.025, iron, x1 + 0.15, 1.98, -0.62, 0.004); B.box(0.02, 0.2, 0.02, iron, x1 + 0.05, 1.9, -0.62, 0.004); g.add(B.done()); }
  const win = new THREE.PointLight("#ffb060", 2.2, 4.5, 1.6); win.position.set(x1 + 0.6, 1.3, 0.8); g.add(win);
  return { g, lan, lights: [win] }; };

/** the ship's bell on a bracket at the front of the mast */
export const shipBell = () => { const g = new THREE.Group(), A = new Builder(), brass = mt("#e0b04a", 0.85), iron = paintedMetal("#2e2c30");
  const prof = [[0, 0.16], [0.03, 0.16], [0.06, 0.13], [0.075, 0.05], [0.1, 0.0], [0.1, -0.01], [0, -0.01]].map(([x, y]) => new THREE.Vector2(x, y));
  A.put(new THREE.LatheGeometry(prof, 24), brass, [0.3, -0.2, 0]); A.box(0.3, 0.03, 0.03, iron, 0.15, 0, 0, 0.005); A.box(0.02, 0.05, 0.02, iron, 0.3, -0.03, 0, 0.004);
  g.add(A.done()); return g; };

/** everything on deck. `deck` = ship.deck (y = 0 is the planking) */
export const dressDeck = (deck: THREE.Object3D) => {
  const C = cabin(); deck.add(C.g);
  const wheel = shipWheel(); wheel.position.set(WHEEL.at[0], 0, WHEEL.at[1]); deck.add(wheel);
  const chain = chainCoil(CHAIN.at); deck.add(chain);
  for (const b of BARRELS) { const o = deckBarrel(b.h, b.tint); o.position.set(b.at[0], 0, b.at[1]); o.rotation.y = b.at[0] * 1.7; deck.add(o);
    if (b.sign) { const r = b.h * 0.34; o.add(plane(0.3, 0.14, woodSign([b.sign], { w: 384, h: 180, bg: "#e8d3a2", e: 0.35 }), [Math.sin(0.9) * (r + 0.01), b.h * 0.5, Math.cos(0.9) * (r + 0.01)], 0.9)); } }
  for (const c of CRATES) { const o = crate(c.s, c.sign); o.position.set(c.at[0], 0, c.at[1]); o.rotation.y = c.ry; deck.add(o); }
  const bell = shipBell(); bell.position.set(MAST_AT[0] + MAST_R - 0.02, 1.95, MAST_AT[1]); deck.add(bell);
  return { cabin: C, wheel, chain, lamps: [C.lan], lights: C.lights }; };

/** a lightning bolt: a jagged white core and a blue glow, in unit height (y 0..1, top at 1); scale and place it far away */
export const lightningBolt = (seed = 1, groundEnd = false) => {
  let s = seed * 9301 + 49297; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const main: THREE.Vector3[] = []; let x = 0; for (let i = 0; i <= 14; i++) { const y = 1 - i / 14; main.push(new THREE.Vector3(x, y, 0)); x += (R() - 0.5) * 0.16; }
  if (groundEnd) { const ex = main[14].x; for (const p of main) p.x -= ex * (1 - p.y); } // shear so the bottom tip lands on the origin
  const g = new THREE.Group(), core = new THREE.MeshBasicMaterial({ color: "#f4f8ff", toneMapped: false, fog: false }), glowM = new THREE.MeshBasicMaterial({ color: "#7aa6ff", transparent: true, opacity: 0.35, toneMapped: false, fog: false, depthWrite: false, blending: THREE.AdditiveBlending });
  const tube = (p: THREE.Vector3[], r: number, m: THREE.Material) => { const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, "catmullrom", 0), p.length * 4, r, 5), m); t.userData.noInk = true; t.frustumCulled = false; return t; };
  g.add(tube(main, 0.006, core), tube(main, 0.025, glowM));
  for (const k of [4, 8]) { const b: THREE.Vector3[] = [main[k].clone()]; let bx = main[k].x; for (let i = 1; i <= 4; i++) { bx += (R() - 0.3) * 0.08; b.push(new THREE.Vector3(bx, main[k].y - i * 0.05, 0)); } g.add(tube(b, 0.004, core), tube(b, 0.015, glowM)); }
  return g; };
