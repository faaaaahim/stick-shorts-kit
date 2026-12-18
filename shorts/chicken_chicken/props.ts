// Chicken short · THE PROPS: eggs, the basket, the frying pan, the fire, the giant soup pot, the pop, and the explainer pieces
// (the lunch-box egg, labels, the x-ray egg, the day counter, the balance). Origins and sizes in metres. Every prop is moved by Scene.
import * as THREE from "three";
import { mt, glow, burst } from "../germiest_kitchen/props";
import { PIT, POT } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0], s?: [number, number, number]) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); if (s) m.scale.set(...s); m.castShadow = true; m.receiveShadow = true; return m; };
const unlit = (c: string, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
/** the egg profile (a lathe): r(y) for y in 0..1 of the height, pointed at the top */
const EGGP = (n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, y = t, a = Math.acos(1 - 2 * t); return new THREE.Vector2(Math.max(0.0005, 0.5 * Math.sin(a) * (1 - 0.18 * t)), y); });

// ---------------- small eggs ----------------
/** a hen's egg (origin = bottom), about 5.7 cm tall */
export const egg = (color = "#F3E6D2") => { const g = new THREE.Group(); g.add(mesh(new THREE.LatheGeometry(EGGP(), 20), mt(color, 0.25), [0, 0, 0], [0, 0, 0], [0.085, 0.057, 0.085])); return g; };

/** the farmer's wicker basket (origin = the handle top, where he holds it) with up to 4 eggs in it */
export const basket = () => { const g = new THREE.Group(), w = mt("#C99A5A"), wd = mt("#A97A40");
  g.add(mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.12, 16, 1, true), w, [0, -0.3, 0]), mesh(new THREE.CircleGeometry(0.11, 16), wd, [0, -0.36, 0], [-Math.PI / 2, 0, 0]),
    mesh(new THREE.TorusGeometry(0.15, 0.012, 6, 24), wd, [0, -0.24, 0], [Math.PI / 2, 0, 0]), mesh(new THREE.TorusGeometry(0.15, 0.01, 6, 20, Math.PI), wd, [0, -0.24, 0], [0, 0, 0]));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.TorusGeometry(0.135, 0.006, 4, 24), wd, [0, -0.33 + i * 0.03, 0], [Math.PI / 2, 0, 0]));
  const eggs = [0, 1, 2, 3].map((i) => { const e = egg(i % 2 ? "#E9C9A0" : "#F3E6D2"); e.position.set(Math.cos(i * 1.7) * 0.06, -0.32, Math.sin(i * 1.7) * 0.06); e.rotation.z = 0.5 * Math.sin(i * 2.3); g.add(e); return e; });
  const set = (n: number) => eggs.forEach((e, i) => (e.visible = i < n)); set(0);
  return Object.assign(g, { set }); };

// ---------------- the frying pan on a grate over the fire ----------------
export const fryPan = () => { const g = new THREE.Group(), iron = mt("#2E2A2B", 0.55, 0.3);
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.05, 28, 1, true), iron, [0, 0.025, 0]), mesh(new THREE.CircleGeometry(0.17, 28), iron, [0, 0.003, 0], [-Math.PI / 2, 0, 0]),
    mesh(new THREE.BoxGeometry(0.34, 0.025, 0.04), iron, [0.36, 0.05, 0], [0, 0, 0.18]));
  const white = mesh(new THREE.CircleGeometry(0.1, 24), mt("#FBFAF6", 0.3), [0, 0.008, 0], [-Math.PI / 2, 0, 0]), yolk = mesh(new THREE.SphereGeometry(0.035, 16, 10), mt("#FFB41F", 0.6), [0.01, 0.01, 0], [0, 0, 0], [1, 0.55, 1]);
  const raw = egg(); raw.rotation.z = Math.PI; g.add(white, yolk, raw);
  const sizzle = Array.from({ length: 10 }, (_, i) => { const s = mesh(new THREE.SphereGeometry(0.008, 6, 4), unlit("#fff6d8", 0.9)); s.userData.noInk = true; g.add(s); return s; });
  /** k: -1 hidden; 0-1 the raw egg falls and cracks; then cooked. t = seconds for the sizzle */
  const set = (k: number, t: number) => { g.visible = k > -1; raw.visible = k >= 0 && k < 0.5; raw.position.set(0, 0.6 - 1.1 * Math.min(0.5, k), 0);
    const c = Math.max(0, Math.min(1, (k - 0.45) / 0.25)); white.visible = yolk.visible = k >= 0.45; white.scale.setScalar(0.3 + 0.7 * c); yolk.scale.set(1, 0.55, 1);
    sizzle.forEach((s, i) => { const u = (t * 2.2 + i / sizzle.length) % 1, a = i * 2.4; s.visible = k >= 0.45; s.position.set(Math.cos(a) * 0.09, 0.01 + 0.12 * u, Math.sin(a) * 0.09); s.scale.setScalar(1 - u); }); };
  return Object.assign(g, { set }); };
/** a metal grate on the stones, under the pan */
export const grate = () => { const g = new THREE.Group(), m = mt("#3a3436", 0.4, 0.4);
  for (let i = -3; i <= 3; i++) g.add(mesh(new THREE.BoxGeometry(0.5, 0.012, 0.012), m, [0, 0, i * 0.06])); g.add(mesh(new THREE.BoxGeometry(0.012, 0.012, 0.42), m, [-0.22, 0, 0]), mesh(new THREE.BoxGeometry(0.012, 0.012, 0.42), m, [0.22, 0, 0])); return g; };

// ---------------- the fire: flame tongues (bright, unlit) and embers ----------------
export const flames = () => { const g = new THREE.Group(), R = rnd(77), cols = ["#FFD23F", "#FF9A1F", "#FF5E1A"];
  const tongues = Array.from({ length: 9 }, (_, i) => { const m = mesh(new THREE.ConeGeometry(0.07, 0.3, 8), new THREE.MeshBasicMaterial({ color: cols[i % 3], transparent: true, opacity: 0.92, depthWrite: false })); m.userData.noInk = true; m.castShadow = false;
    m.userData.ph = R() * 6.28; m.userData.r = 0.05 + 0.12 * R(); m.userData.a = R() * 6.28; g.add(m); return m; });
  const core = mesh(new THREE.SphereGeometry(0.16, 14, 10), glow("#FFB43A", 2.2), [0, 0.05, 0], [0, 0, 0], [1, 0.45, 1]); core.userData.noInk = true; g.add(core);
  /** k = size 0-1 (0 = out), t = seconds */
  const set = (k: number, t: number) => { g.visible = k > 0.01; tongues.forEach((m, i) => { const u = m.userData, f = 0.75 + 0.25 * Math.sin(t * 9 + u.ph) + 0.12 * Math.sin(t * 23 + i);
    m.position.set(Math.cos(u.a) * u.r, 0.1 * k * f, Math.sin(u.a) * u.r); m.scale.set(k * (1 - 0.2 * (i % 3)), k * f * (1.2 - 0.25 * (i % 3)), k); m.rotation.set(0.15 * Math.sin(t * 5 + u.ph), 0, 0.15 * Math.cos(t * 6 + u.ph)); });
    core.scale.set(k, 0.45 * k, k); };
  g.position.set(PIT.at[0], 0.1, PIT.at[2]); return Object.assign(g, { set }); };

// ---------------- the giant soup pot (hangs from the tripod by a chain; origin = the bottom centre) ----------------
export const soupPot = () => { const g = new THREE.Group(), iron = mt("#2B2729", 0.5, 0.35), R = POT.r, H = POT.h;
  const prof = [new THREE.Vector2(0.001, 0), new THREE.Vector2(R * 0.8, 0.0), new THREE.Vector2(R * 0.98, H * 0.15), new THREE.Vector2(R, H * 0.6), new THREE.Vector2(R * 0.96, H * 0.95), new THREE.Vector2(R * 1.04, H)];
  const body = mesh(new THREE.LatheGeometry(prof, 32), iron); (body.material as THREE.Material).side = THREE.DoubleSide; g.add(body);
  g.add(mesh(new THREE.TorusGeometry(R * 1.04, 0.022, 8, 40), iron, [0, H, 0], [Math.PI / 2, 0, 0]));
  const bail = mesh(new THREE.TorusGeometry(R * 1.05, 0.01, 6, 40, Math.PI), mt("#4a4446", 0.4, 0.5), [0, H, 0], [0, 0, 0]); g.add(bail);
  for (const s of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(0.03, 8, 6), iron, [s * R * 1.04, H * 0.85, 0]));
  const water = mesh(new THREE.CircleGeometry(R * 0.97, 32), new THREE.MeshStandardMaterial({ color: "#9cc4c8", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }), [0, H * 0.78, 0], [-Math.PI / 2, 0, 0]); water.userData.noInk = true; g.add(water);
  const veg = Array.from({ length: 9 }, (_, i) => { const m = mesh(new THREE.SphereGeometry(0.035, 8, 6), mt(["#E8782A", "#3E8F3A", "#F1E1A6"][i % 3], 0.3), [0, 0, 0], [0, 0, 0], [1, 0.5, 1]); g.add(m); return m; });
  const chain = mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), mt("#3a3436", 0.5, 0.6)); chain.userData.noInk = true; g.add(chain);
  const bubbles = Array.from({ length: 12 }, () => { const m = mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshStandardMaterial({ color: "#d8f0f2", roughness: 0.1, transparent: true, opacity: 0.8 })); m.userData.noInk = true; g.add(m); return m; });
  /** top = height of the tripod hook (chain to the bail), boil 0-1, t seconds; the water level rises with `fill` */
  const set = (show: boolean, at: [number, number, number], hookY: number, boil: number, t: number) => { g.visible = show; if (!show) return; g.position.set(...at);
    const top = H + R * 1.05, len = Math.max(0.01, hookY - at[1] - top); chain.scale.set(1, len, 1); chain.position.set(0, top + len / 2, 0);
    const wl = H * 0.78; water.position.y = wl + 0.006 * Math.sin(t * 7) * boil;
    veg.forEach((m, i) => { const a = i * 2.1 + t * 0.6; m.position.set(Math.cos(a) * R * 0.55 * ((i % 3) / 3 + 0.4), wl + 0.008, Math.sin(a) * R * 0.55 * ((i % 3) / 3 + 0.4)); });
    bubbles.forEach((b, i) => { const u = (t * 1.4 + i / 12) % 1, a = i * 2.39; b.visible = boil > 0.05; b.position.set(Math.cos(a) * R * 0.6 * ((i % 4) / 4 + 0.2), wl + 0.01, Math.sin(a) * R * 0.6 * ((i % 4) / 4 + 0.2)); b.scale.setScalar(boil * Math.sin(Math.PI * u) * 1.2); }); };
  return Object.assign(g, { set }); };

// ---------------- labels: flat bold text with an outline, always facing the camera ----------------
const textTex = (lines: string[], o: { fg: string; bg?: string; stroke?: string; w?: number; h?: number; px?: number }) => {
  const c = document.createElement("canvas"); c.width = o.w ?? 512; c.height = o.h ?? 256; const x = c.getContext("2d")!, W = c.width, H = c.height;
  if (o.bg) { x.fillStyle = "#1c1418"; x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 40); x.fill(); x.fillStyle = o.bg; x.beginPath(); x.roundRect(16, 16, W - 32, H - 32, 30); x.fill(); }
  let px = o.px ?? H / (lines.length + 0.6); x.font = `900 ${px}px "Arial Black", Arial, sans-serif`;
  const widest = Math.max(...lines.map((l) => x.measureText(l).width)), room = W * (o.bg ? 0.8 : 0.88); if (widest > room) { px *= room / widest; x.font = `900 ${px}px "Arial Black", Arial, sans-serif`; } x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  lines.forEach((l, i) => { const y = H / 2 + (i - (lines.length - 1) / 2) * px * 1.05 + px * 0.04; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = px * 0.22; x.strokeText(l, W / 2, y); } x.fillStyle = o.fg; x.fillText(l, W / 2, y); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
/** a text sprite (w metres wide); pop(k) scales it in with an overshoot */
export const label = (lines: string[], w: number, o: { fg: string; bg?: string; stroke?: string; px?: number; aspect?: number } = { fg: "#fff", stroke: "#1c1418" }) => {
  const asp = o.aspect ?? 2, t = textTex(lines, { ...o, w: 512, h: Math.round(512 / asp) }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.userData.noInk = true; s.renderOrder = 5; const base = new THREE.Vector3(w, w / asp, 1); s.scale.copy(base);
  const pop = (k: number) => { const e = k <= 0 ? 0 : k >= 1 ? 1 : 1 + 0.35 * Math.sin(Math.PI * k) * (1 - k) * 2 + (k < 0.4 ? -1 + k / 0.4 : 0); s.visible = k > 0; s.scale.copy(base).multiplyScalar(Math.max(0.01, k < 0.4 ? (k / 0.4) * 1.2 : e)); };
  return Object.assign(s, { pop }); };
/** a counter label whose text changes (redrawn only when it changes) */
export const counter = (fmt: (n: number) => string[], w: number, o: { fg: string; bg?: string; stroke?: string; aspect?: number }) => {
  const asp = o.aspect ?? 2, s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); s.userData.noInk = true; s.renderOrder = 5; s.scale.set(w, w / asp, 1);
  let last = NaN; const set = (n: number) => { if (n === last) return; last = n; const m = s.material as THREE.SpriteMaterial; m.map?.dispose(); m.map = textTex(fmt(n), { ...o, w: 512, h: Math.round(512 / asp) }); m.needsUpdate = true; };
  return Object.assign(s, { set }); };

// ---------------- explainer: the lunch-box egg ----------------
/** a giant egg (origin = bottom; height h): the shell splits at the waist and the top half hinges back like a lunch-box lid,
 *  showing the white (clear blue, "water") and the yolk ("food"); the shell has tiny pores. open 0-1, xray 0-1 (the shell turns see-through). */
export const bigEgg = (h = 0.9) => { const g = new THREE.Group(), shellM = mt("#F6EBDD", 0.25), cut = 0.48;
  const prof = EGGP(40), lo = prof.filter((p) => p.y <= cut + 1e-6), hi = prof.filter((p) => p.y >= cut - 1e-6).map((p) => new THREE.Vector2(p.x, p.y - cut));
  const bottom = new THREE.Group(), lid = new THREE.Group(), lidPivot = new THREE.Group();
  const bm = mesh(new THREE.LatheGeometry(lo, 40), shellM); (bm.material as THREE.Material).side = THREE.DoubleSide; bottom.add(bm);
  const tm = mesh(new THREE.LatheGeometry(hi, 40), shellM); lid.add(tm); lid.position.set(0, 0, 0.5 * (1 - 0.18 * cut) * Math.sin(Math.acos(1 - 2 * cut)));   // hinge on the back rim
  lidPivot.position.set(0, cut, -lid.position.z); lidPivot.add(lid); lid.position.z = lid.position.z;
  // zig-zag crack edge rings
  const rim = (y: number) => mesh(new THREE.TorusGeometry(0.5 * (1 - 0.18 * cut) * Math.sin(Math.acos(1 - 2 * cut)), 0.008, 6, 40), mt("#E2D3BF"), [0, y, 0], [Math.PI / 2, 0, 0]);
  bottom.add(rim(cut)); const lr = rim(0); lid.add(lr);
  // the inside: the white as a clear blue jelly, the yolk ball
  const white = mesh(new THREE.SphereGeometry(0.3, 28, 18), new THREE.MeshStandardMaterial({ color: "#a8dcff", roughness: 0.1, transparent: true, opacity: 0.45, depthWrite: false }), [0, 0.42, 0], [0, 0, 0], [1, 0.6, 1]); white.userData.noInk = true; white.renderOrder = 3;
  const yolk = mesh(new THREE.SphereGeometry(0.15, 24, 16), mt("#FFB020", 0.6), [0, 0.47, 0.02]);
  g.add(bottom, lidPivot, white, yolk);
  // pores: dark dots on the bottom half's surface, and little air arrows that fly in
  const R = rnd(13), pores: THREE.Mesh[] = [];
  for (let i = 0; i < 40; i++) { const y = 0.08 + 0.36 * R(), a = R() * 6.28, t = y, r = 0.5 * Math.sin(Math.acos(1 - 2 * t)) * (1 - 0.18 * t) + 0.002;
    const p = mesh(new THREE.CircleGeometry(0.008, 8), unlit("#7a6450")); p.position.set(Math.sin(a) * r, y, Math.cos(a) * r); p.lookAt(p.position.clone().multiplyScalar(2).setY(y)); p.userData.noInk = true; bottom.add(p); pores.push(p); }
  const arrows = Array.from({ length: 6 }, (_, i) => { const a = new THREE.Group(), m = unlit("#7fd3ff"); m.depthTest = true;
    a.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6), m, [0, 0.06, 0]), mesh(new THREE.ConeGeometry(0.025, 0.05, 8), m, [0, 0.14, 0])); a.traverse((o) => (o.userData.noInk = true)); g.add(a); return a; });
  g.scale.setScalar(h);
  /** open 0-1 (the lid), food/water glow 0-1, air 0-1 (the arrows fly in on a loop), t seconds */
  const set = (o: { open: number; food?: number; water?: number; air?: number; t: number }) => {
    lidPivot.rotation.x = -2.0 * o.open; white.visible = yolk.visible = o.open > 0.05;
    (yolk.material as THREE.MeshStandardMaterial).emissive.set("#ff9a00"); (yolk.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.25 + 0.5 * (o.food ?? 0);
    (white.material as THREE.MeshStandardMaterial).emissive.set("#3aa8ff"); (white.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 * (o.water ?? 0);
    pores.forEach((p) => (p.scale.setScalar(1 + 1.5 * (o.air ?? 0))));
    arrows.forEach((a, i) => { const ang = i * 1.05 + 0.3, u = (o.t * 0.9 + i / 6) % 1, y = 0.18 + 0.05 * (i % 3), dist = 0.75 - 0.27 * u;
      a.visible = (o.air ?? 0) > 0.05; a.position.set(Math.sin(ang) * dist, y, Math.cos(ang) * dist); a.lookAt(new THREE.Vector3(0, y, 0).applyMatrix4(g.matrixWorld)); a.rotateX(Math.PI / 2); a.scale.setScalar((o.air ?? 0) * Math.sin(Math.PI * u) * 1.3); }); };
  return Object.assign(g, { set }); };

/** an x-ray egg: a see-through shell with a glowing rim; the chick (added by Scene) grows inside */
export const xrayEgg = (h = 0.5) => { const g = new THREE.Group();
  const sh = mesh(new THREE.LatheGeometry(EGGP(30), 32), new THREE.MeshStandardMaterial({ color: "#cfefff", roughness: 0.2, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })); sh.userData.noInk = true; sh.renderOrder = 4;
  const rim = mesh(new THREE.LatheGeometry(EGGP(30), 32), new THREE.MeshBasicMaterial({ color: "#7fd3ff", side: THREE.BackSide, transparent: true, opacity: 0.9 }), [0, -0.01, 0], [0, 0, 0], [1.04, 1.02, 1.04]); rim.userData.noInk = true;
  const yolk = mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: "#ffb020", transparent: true, opacity: 0.85, roughness: 0.4 }), [0, 0.3, 0]); yolk.userData.noInk = true;
  g.add(sh, rim, yolk); g.scale.setScalar(h); const set = (grow: number) => { yolk.scale.setScalar(Math.max(0.05, 1 - 0.95 * grow)); }; return Object.assign(g, { set }); };

/** the balance: a post with a beam and two pans (origin = the floor under the post); tilt + = the left pan goes down */
export const balance = () => { const g = new THREE.Group(), wood = mt("#8a5a36"), brass = mt("#D9A43A", 0.7, 0.6);
  g.add(mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.08, 20), wood, [0, 0.04, 0]), mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.9, 12), wood, [0, 0.49, 0]), mesh(new THREE.SphereGeometry(0.06, 12, 8), brass, [0, 0.95, 0]));
  const beam = new THREE.Group(); beam.position.y = 0.95; g.add(beam); beam.add(mesh(new THREE.BoxGeometry(1.5, 0.04, 0.05), brass));
  const pans = [-1, 1].map((s) => { const p = new THREE.Group(); p.add(mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.05, 24), brass, [0, 0, 0]));
    for (let k = 0; k < 3; k++) { const a = k * 2.09, top = new THREE.Vector3(0, 0.42, 0), bot = new THREE.Vector3(Math.cos(a) * 0.27, 0.02, Math.sin(a) * 0.27), mid = top.clone().add(bot).multiplyScalar(0.5);
      const c = mesh(new THREE.CylinderGeometry(0.004, 0.004, top.distanceTo(bot), 4), mt("#5b4a3a")); c.position.copy(mid); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bot).normalize()); c.userData.noInk = true; p.add(c); }
    g.add(p); return Object.assign(p, { side: s }); });
  /** returns the world-space top centre of each pan (for whoever sits on it) */
  const set = (tilt: number) => { beam.rotation.z = tilt; pans.forEach((p) => { const x = p.side * 0.72; p.position.set(x * Math.cos(tilt), 0.95 + x * Math.sin(tilt) - 0.42, 0); }); };
  set(0); return Object.assign(g, { set, pans }); };

/** POP: a flat comic star burst that flashes and grows (age in frames) + flying feathers */
export const popStar = () => { const g = new THREE.Group(), N = 12, pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 2 * N; i++) { const a = (i / (2 * N)) * Math.PI * 2, r = i % 2 ? 0.45 : 1; pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
  const shape = new THREE.Shape(pts), m1 = mesh(new THREE.ShapeGeometry(shape), unlit("#FFF2A8", 1)), m2 = mesh(new THREE.ShapeGeometry(shape), unlit("#FF8A2A", 1), [0, 0, -0.01], [0, 0, 0.13], [1.25, 1.25, 1]);
  [m1, m2].forEach((m) => { m.userData.noInk = true; (m.material as THREE.Material).transparent = true; m.castShadow = false; }); g.add(m2, m1);
  const set = (age: number, at: THREE.Vector3, cam: THREE.Camera, size: number) => { g.visible = age >= 0 && age < 14; if (!g.visible) return; const k = age / 14;
    g.position.copy(at); g.quaternion.copy(cam.quaternion); g.scale.setScalar(size * (0.4 + 1.2 * Math.sqrt(k))); g.rotation.z += 0.0; [m1, m2].forEach((m) => ((m.material as THREE.MeshBasicMaterial).opacity = 1 - k * k)); };
  return Object.assign(g, { set }); };
/** feathers that fly out and drift down (age in frames) */
export const feathers = (color: string, n = 14, seed = 3) => { const g = new THREE.Group(), R = rnd(seed), f = Array.from({ length: n }, () => {
    const m = mesh(new THREE.SphereGeometry(0.03, 8, 6), mt(color), [0, 0, 0], [0, 0, 0], [0.35, 0.12, 1]); m.userData.v = [(R() - 0.5) * 0.05, 0.02 + 0.04 * R(), (R() - 0.5) * 0.05]; m.userData.s = R() * 6; g.add(m); return m; });
  const set = (age: number, at: [number, number, number]) => { g.visible = age >= 0 && age < 70; if (!g.visible) return; const a = age;
    f.forEach((m) => { const v = m.userData.v as number[], d = Math.min(a, 12) + Math.max(0, a - 12) * 0.25; m.position.set(at[0] + v[0] * d * 1.2 + 0.03 * Math.sin(a * 0.2 + m.userData.s), Math.max(0.02, at[1] + v[1] * Math.min(a, 12) - Math.max(0, a - 12) * 0.006), at[2] + v[2] * d * 1.2);
      m.rotation.set(Math.sin(a * 0.15 + m.userData.s), a * 0.05, Math.cos(a * 0.13)); }); };
  return Object.assign(g, { set }); };
/** a sweat drop that pops off a head */
export const sweat = () => { const m = mesh(new THREE.SphereGeometry(0.02, 10, 8), new THREE.MeshStandardMaterial({ color: "#8fd0ff", roughness: 0.1, emissive: "#3a8fd0", emissiveIntensity: 0.3 }), [0, 0, 0], [0, 0, 0], [1, 1.5, 1]); m.userData.noInk = true;
  const set = (age: number, at: THREE.Vector3, side = 1) => { m.visible = age >= 0 && age < 16; if (!m.visible) return; m.position.set(at.x + side * (0.06 + 0.004 * age), at.y + 0.08 + 0.01 * age - 0.0009 * age * age, at.z); };
  return Object.assign(m, { set }); };

export { burst };
