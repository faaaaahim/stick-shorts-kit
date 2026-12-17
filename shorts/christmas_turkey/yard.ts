// Christmas turkey · THE SET: a snowy back yard at blue hour. Metres; snow y = 0, the back of the house at z = HOUSE.z.
//   const Y = buildYard();  root.add(Y.g);  every frame:  Y.update(t)
// Corners (each dressed for the camera): A the back of the red house (door, porch lamp, string lights, the tree window) ·
// B the open shed with the garage FRIDGE · C the FRYER on its burner with the propane tank · D the family's picnic table ·
// E the picket fence and the neighbour's SNOWMAN · F pines and the neighbour's house far back.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { catenary } from "../../kit/rope";
import { paintedWood } from "../../kit/painted_wood";
import { mt, STEEL, STEEL_DARK, glow, letterSign, signMat, steam } from "../germiest_kitchen/props";
import { FRIDGE_SHELF, GROUND, HOUSE, DOOR, PORCH_LAMP, WIN_TREE, WIN_KITCHEN, SHED, FRIDGE, FRYER, OIL_Y, TABLE, FENCE, SNOWMAN } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
type V3 = [number, number, number];
const canvasTex = (W: number, H: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void) => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d")!, W, H);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; };

export type Fridge = THREE.Group & { setDoors: (fridge: number, freezer: number) => void };
export type Fryer = THREE.Group & { setFlame: (k: number, t: number) => void; oil: THREE.Mesh };
export type Yard = { g: THREE.Group; fridge: Fridge; fryer: Fryer; lamps: THREE.PointLight[]; snowman: THREE.Group; update: (t: number) => void };

/** soft snow: off-white with a cool shade (it takes the blue fill), a little sparkle */
const SNOW = () => mt("#e6edf7", 0.12);
const SNOW_BLUE = () => mt("#dfe8f6", 0.1);

// ---------------- the garage FRIDGE (origin = centre of its base, front towards +z) ----------------
const buildFridge = (): Fridge => {
  const g = new THREE.Group() as Fridge, A = new Builder(), { w, h, d, freezer } = FRIDGE, body = mt("#9fd8d2", 0.55), chrome = mt("#e8edf2", 0.95, 0.8);
  // a hollow cabinet: back, sides, top, bottom, the freezer floor, a glass shelf; white inside
  const T = 0.05, inner = mt("#eef4f3", 0.4), zb = -d / 2, zf = d / 2 - 0.04, H0 = 0.06, yF0 = h - freezer;
  A.box(w, h - H0, T, body, 0, H0 + (h - H0) / 2, zb + T / 2, 0.02);
  for (const s of [-1, 1]) A.box(T, h - H0, d - 0.04, body, s * (w / 2 - T / 2), H0 + (h - H0) / 2, -0.02, 0.03);
  A.box(w, T, d - 0.04, body, 0, h - T / 2, -0.02, 0.03); A.box(w, T, d - 0.04, body, 0, H0 + T / 2, -0.02, 0.02);
  A.box(w - 2 * T, h - H0 - 2 * T, 0.01, inner, 0, H0 + (h - H0) / 2, zb + T + 0.006, 0.0);
  for (const s of [-1, 1]) A.box(0.01, h - H0 - 2 * T, d - 0.1, inner, s * (w / 2 - T - 0.006), H0 + (h - H0) / 2, -0.04, 0);
  A.box(w - 2 * T, 0.04, d - 0.06, body, 0, yF0, -0.03, 0.01);                                 // the freezer floor
  A.box(w - 2 * T - 0.02, 0.012, d - 0.14, mt("#d8eef0", 0.9), 0, FRIDGE_SHELF, -0.06, 0.003); // glass shelf
  A.box(w - 2 * T - 0.04, 0.16, 0.2, mt("#dfeee9", 0.6), 0, H0 + T + 0.09, -0.1, 0.03);            // a crisper drawer
  for (let i = 0; i < 4; i++) A.box(0.06, 0.12, 0.06, mt(["#e8423a", "#f2c230", "#3f9b4e", "#f4f1e8"][i], 0.5), -0.26 + i * 0.07, yF0 + 0.08, -0.2, 0.01);   // tubs in the freezer's back corner
  A.box(w - 0.06, 0.06, d - 0.1, mt("#3a3f48"), 0, 0.03, -0.02, 0.01);                       // kick plate
  g.add(A.done());
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.06), glow("#f2fbff", 2)); lamp.position.set(0, yF0 - 0.045, -0.15); lamp.userData.noInk = true; g.add(lamp);
  const inLight = new THREE.PointLight("#e8f6ff", 0, 2.2, 1.4); inLight.position.set(0, yF0 - 0.12, 0.0); g.add(inLight);
  const coldLight = new THREE.PointLight("#bfe6ff", 0, 1.4, 1.6); coldLight.position.set(0, h - 0.15, 0.0); g.add(coldLight);
  // two doors hinged on the left edge (freezer on top): each a group turning about y at the hinge
  const mkDoor = (y0: number, y1: number, handleY: number) => { const D = new THREE.Group(), B = new Builder(), hh = y1 - y0;
    B.box(w - 0.02, hh - 0.02, 0.06, body, w / 2, hh / 2, 0.03, 0.05);
    B.box(0.035, Math.min(0.32, hh * 0.5), 0.04, chrome, w - 0.09, handleY - y0, 0.08, 0.015);    // chrome handle
    B.box(0.02, 0.02, 0.05, chrome, w - 0.09, handleY - y0 + Math.min(0.32, hh * 0.5) / 2 - 0.02, 0.05, 0.005);
    B.box(0.02, 0.02, 0.05, chrome, w - 0.09, handleY - y0 - Math.min(0.32, hh * 0.5) / 2 + 0.02, 0.05, 0.005);
    D.add(B.done()); D.position.set(-w / 2, y0, d / 2 - 0.04); g.add(D); return D; };
  const yF = h - freezer, lower = mkDoor(0.08, yF - 0.01, yF - 0.25), upper = mkDoor(yF + 0.01, h - 0.02, yF + 0.16);
  // fridge magnets and a child's drawing on the lower door (they move with it)
  { const M = new Builder(), cols = ["#e8423a", "#f2c230", "#3f9b4e", "#3a6fd8", "#f07fb0"], R = rnd(31);
    for (let i = 0; i < 7; i++) M.box(0.05, 0.05, 0.014, mt(cols[i % 5], 0.6), 0.14 + R() * (w - 0.3), 0.35 + R() * 0.65, 0.067, 0.008);
    lower.add(M.done());
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.26), signMat(256, 320, (c, W, H) => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#3f9b4e"; c.beginPath(); c.moveTo(W / 2, 40); c.lineTo(W - 50, H - 90); c.lineTo(50, H - 90); c.closePath(); c.fill();      // a crayon Christmas tree
      c.fillStyle = "#8b5a2b"; c.fillRect(W / 2 - 16, H - 90, 32, 40); c.fillStyle = "#f2c230"; c.beginPath(); c.arc(W / 2, 40, 18, 0, 7); c.fill();
      for (const [x, y, k] of [[110, 140, "#e8423a"], [150, 190, "#3a6fd8"], [95, 210, "#f2c230"], [170, 120, "#e8423a"]] as [number, number, string][]) { c.fillStyle = k; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); } }, 0.25));
    pic.position.set(w * 0.42, 1.0, 0.065); pic.rotation.z = 0.06; lower.add(pic); }
  g.setDoors = (kF: number, kZ: number) => { lower.rotation.y = -1.9 * kF; upper.rotation.y = -1.9 * kZ;
    const on = Math.min(1, kF * 4); inLight.intensity = 1.6 * on; (lamp.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + 1.8 * on; coldLight.intensity = 1.0 * Math.min(1, kZ * 4); };
  g.setDoors(0, 0);
  g.position.set(...FRIDGE.at); return g;
};

// ---------------- the FRYER: three-leg burner stand, ring burner, tall steel pot, propane tank and hose ----------------
const buildFryer = (): Fryer => {
  const g = new THREE.Group() as Fryer, A = new Builder(), { stand: H, potR: r, potH: ph } = FRYER, black = mt("#24262b", 0.3, 0.3), red = mt("#c7362f", 0.6);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.3, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3;
    A.cyl(0.016, H / Math.cos(0.32), black, x * 0.78, H / 2, z * 0.78, [Math.sin(a) * -0.32, 0, Math.cos(a) * 0.32], 8);
    A.box(0.1, 0.012, 0.1, black, x, 0.006, z, 0.004); }
  A.put(new THREE.TorusGeometry(0.27, 0.016, 8, 32), black, [0, H - 0.02, 0], [Math.PI / 2, 0, 0]);       // the ring the pot sits on
  A.put(new THREE.TorusGeometry(0.11, 0.022, 8, 24), STEEL_DARK(), [0, H - 0.14, 0], [Math.PI / 2, 0, 0]);  // the burner ring
  A.box(0.06, 0.06, 0.08, red, 0.33, H - 0.16, 0, 0.012);                                                   // the red regulator knob
  // the pot: open top, rolled rim, two side handles, a dial thermometer clipped on the rim
  const pot = new THREE.CylinderGeometry(r, r * 0.97, ph, 40, 1, true); A.put(pot, STEEL(), [0, H + ph / 2, 0]);
  A.cyl(r * 0.97, 0.01, STEEL_DARK(), 0, H + 0.005, 0, [0, 0, 0], 40);
  A.put(new THREE.TorusGeometry(r, 0.012, 8, 40), STEEL(), [0, H + ph, 0], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) A.put(new THREE.TorusGeometry(0.045, 0.01, 6, 14, Math.PI), STEEL(), [s * (r + 0.02), H + ph - 0.08, 0], [0, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI / 2]);
  A.cyl(0.006, 0.3, STEEL(), -r * 0.6, H + ph - 0.05, r * 0.72, [0.12, 0, 0], 6); A.cyl(0.038, 0.014, mt("#f4f1e8", 0.6), -r * 0.6, H + ph + 0.12, r * 0.79, [Math.PI / 2 + 0.12, 0, 0], 20);
  // the propane tank: white, rounded, with its collar, valve and a black hose to the regulator
  const T = FRYER.tank, tx = T[0] - FRYER.at[0], tz = T[2] - FRYER.at[2], white = mt("#f3f3ee", 0.6);
  A.cyl(0.155, 0.42, white, tx, 0.25, tz, [0, 0, 0], 24); A.ball(0.155, white, tx, 0.46, tz, [1, 0.45, 1]); A.ball(0.155, white, tx, 0.04, tz, [1, 0.35, 1]);
  A.cyl(0.13, 0.09, white, tx, 0.56, tz, [0, 0, 0], 20, 0.11); A.cyl(0.02, 0.07, mt("#d9b44a", 0.8, 0.6), tx, 0.6, tz); A.cyl(0.05, 0.02, mt("#3a6fd8", 0.6), tx, 0.64, tz);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), letterSign(["PROPANE"], { bg: "#f3f3ee", fg: "#c7362f", border: "#c7362f", w: 256, h: 128, e: 0.3 }));
  lab.position.set(tx - 0.06, 0.27, tz + 0.156); lab.rotation.y = -0.35; g.add(lab);
  const hose = catenary([tx, 0.6, tz], [0.34, H - 0.16, 0], 0.18, 14); A.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hose), 24, 0.012, 6), black);
  g.add(A.done());
  // hot OIL inside the pot (golden, a little glow), and the burner's blue flame ring (animated)
  const oil = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 40), new THREE.MeshStandardMaterial({ color: "#e0a83a", emissive: new THREE.Color("#b06a10"), emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.5, depthWrite: false }));
  oil.rotation.x = -Math.PI / 2; oil.position.y = OIL_Y; oil.userData.noInk = true; g.add(oil); g.oil = oil;
  const flames: THREE.Mesh[] = [], fm = new THREE.MeshBasicMaterial({ color: "#5fb4ff", transparent: true, opacity: 0.85, depthWrite: false });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, f = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.07, 6), fm); f.position.set(Math.cos(a) * 0.11, H - 0.1, Math.sin(a) * 0.11); f.userData.noInk = true; flames.push(f); g.add(f); }
  const fl = new THREE.PointLight("#7fb8ff", 0.6, 1.6, 1.5); fl.position.set(0, H - 0.08, 0); g.add(fl);
  g.setFlame = (k: number, t: number) => { flames.forEach((f, i) => { f.visible = k > 0.02; f.scale.set(1, k * (0.85 + 0.15 * Math.sin(t * 23 + i * 1.7)), 1); }); fl.intensity = 0.6 * k; };
  g.setFlame(1, 0);
  g.position.set(...FRYER.at); return g;
};

// ---------------- the SNOWMAN (origin = base), facing +z; the head is its own group (it gets knocked off) ----------------
const buildSnowman = () => {
  const g = new THREE.Group(), A = new Builder(), coal = mt("#22232a", 0.3), snow = SNOW();
  A.ball(0.42, snow, 0, 0.36, 0, [1, 0.9, 1]); A.ball(0.3, snow, 0, 0.92, 0, [1, 0.95, 1]);
  for (const y of [0.82, 0.95, 1.08]) A.ball(0.035, coal, 0, y, 0.29);
  // stick arms
  const stick = mt("#5b3a22"); A.cyl(0.018, 0.62, stick, -0.48, 1.02, 0, [0, 0, 1.05], 6); A.cyl(0.012, 0.16, stick, -0.68, 1.2, 0, [0, 0, 0.4], 5);
  A.cyl(0.018, 0.62, stick, 0.48, 1.06, 0, [0, 0, -1.2], 6); A.cyl(0.012, 0.16, stick, 0.7, 1.22, 0, [0, 0, -0.5], 5);
  // red scarf
  const scarf = mt("#d6372f", 0.2); A.put(new THREE.TorusGeometry(0.2, 0.06, 8, 24), scarf, [0, 1.17, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8]);
  A.box(0.11, 0.34, 0.04, scarf, 0.12, 1.0, 0.2, 0.02, [0.15, 0, 0.18]); A.box(0.11, 0.03, 0.045, mt("#f4f1e8"), 0.137, 0.86, 0.21, 0.01, [0.15, 0, 0.18]);
  g.add(A.done());
  const head = new THREE.Group(), Hb = new Builder();
  Hb.ball(0.21, snow, 0, 0, 0); for (const s of [-1, 1]) Hb.ball(0.028, coal, s * 0.075, 0.05, 0.19);
  Hb.cyl(0.03, 0.2, mt("#f07a1e", 0.4), 0, 0, 0.27, [Math.PI / 2, 0, 0], 10, 0.004);                  // the carrot nose
  for (let i = 0; i < 5; i++) { const a = -0.7 + i * 0.35; Hb.ball(0.016, coal, Math.sin(a) * 0.12, -0.08 - Math.cos(a) * 0.02, 0.18); }   // coal smile
  Hb.cyl(0.2, 0.02, coal, 0, 0.17, 0, [0, 0, 0.12], 24); Hb.cyl(0.13, 0.22, coal, 0.012, 0.28, 0, [0, 0, 0.12], 24);                         // top hat
  Hb.cyl(0.132, 0.045, mt("#2f7d3a", 0.4), 0.004, 0.2, 0, [0, 0, 0.12], 24);
  head.add(Hb.done()); head.position.set(0, 1.42, 0); g.add(head); g.userData.head = head;
  g.position.set(...SNOWMAN); g.rotation.y = -0.55; return g;
};

/** a pine: three stacked cones with snow on the tips, trunk; h = height */
const pine = (A: Builder, x: number, z: number, h: number, R: () => number) => {
  const green = mt(R() > 0.5 ? "#1f5a45" : "#24674a", 0.1), snow = SNOW(), n = 5;
  A.cyl(0.06 * h / 4, h * 0.16, mt("#4a3224"), x, h * 0.08, z, [0, 0, 0], 8);
  for (let i = 0; i < n; i++) { const u = i / n, y0 = h * (0.12 + u * 0.7), cr = h * 0.27 * (1 - u * 0.78), ch = h * (0.3 - u * 0.08);
    A.cyl(0, ch, green, x, y0 + ch / 2, z, [0, R() * 3, 0], 10, cr); A.cyl(0, ch * 0.3, snow, x, y0 + ch * 0.86, z, [0, R() * 3, 0], 10, cr * 0.3);
    A.cyl(cr * 0.97, 0.035, snow, x, y0 + 0.02, z, [0, R(), 0], 10, cr * 0.8); }
};

export const buildYard = (): Yard => {
  const g = new THREE.Group(), A = new Builder(), R = rnd(23), lamps: THREE.PointLight[] = [], updaters: ((t: number) => void)[] = [];
  const { x0: HX0, x1: HX1, z: HZ, eave: YE, ridge: YR, depth: HD, over: OV } = HOUSE;

  // ---------------- the SNOW: a gentle rolling ground with drifts against the house and the fence; a cleared paver path ----------------
  { const W = GROUND.x1 - GROUND.x0, D = GROUND.z1 - GROUND.z0, geo = new THREE.PlaneGeometry(W, D, 190, 170); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (GROUND.x0 + GROUND.x1) / 2, z = p.getZ(i) + (GROUND.z0 + GROUND.z1) / 2;
      let y = 0.035 * Math.sin(x * 1.3 + z * 0.7) + 0.03 * Math.sin(x * 0.45 - z * 1.1) + 0.02 * Math.sin(x * 2.9 + 1.3);
      y += 0.28 * Math.exp(-(((z - HZ - 0.15) / 0.45) ** 2)) * (x > HX0 && x < HX1 + 3.2 ? 1 : 0) * (Math.abs(x - DOOR.x) < 0.9 ? 0.2 : 1);   // drift against the wall
      y += 0.3 * Math.exp(-(((x - FENCE.x) / 0.5) ** 2));                                                                                       // drift along the fence
      // the cleared path: from the back steps to the fryer, flat and a little lower
      const px = DOOR.x + (FRYER.at[0] - DOOR.x) * Math.min(1, Math.max(0, (z - HZ - 0.9) / (FRYER.at[2] - HZ - 0.9))), path = Math.exp(-(((x - px) / 0.55) ** 4)) * (z > HZ + 0.6 && z < FRYER.at[2] + 0.6 ? 1 : 0);
      y = y * (1 - path) - 0.02 * path; if (z < HZ) y = Math.max(y, 0.05); p.setY(i, y); }
    geo.computeVertexNormals();
    // painted snow: bright with soft blue hollows, sparkles, footprint trails (the family's) and sled tracks
    const tex = canvasTex(2048, 2048, (c, CW, CH) => { const sx = CW / W, sz = CH / D, X = (x: number) => (x - GROUND.x0) * sx, Z = (z: number) => (z - GROUND.z0) * sz;
      c.fillStyle = "#dbe4f2"; c.fillRect(0, 0, CW, CH); const r2 = rnd(5);
      for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(110,140,200,${0.1 + 0.14 * r2()})`; c.beginPath(); c.ellipse(r2() * CW, r2() * CH, 20 + 60 * r2(), 10 + 30 * r2(), r2() * 3, 0, 7); c.fill(); }
      for (let i = 0; i < 4000; i++) { c.fillStyle = "rgba(255,255,255,0.9)"; c.fillRect(r2() * CW, r2() * CH, 2, 2); }
      const steps = (a: [number, number], b: [number, number], n: number) => { for (let i = 0; i < n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, side = i % 2 ? 1 : -1, ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
        c.save(); c.translate(X(x + Math.cos(ang) * 0.09 * side), Z(z - Math.sin(ang) * 0.09 * side)); c.rotate(-ang); c.fillStyle = "rgba(120,150,200,0.3)"; c.beginPath(); c.ellipse(0, 0, 0.04 * sx, 0.1 * sz, 0, 0, 7); c.fill(); c.restore(); } };
      steps([SHED.x0 + 0.8, SHED.z1 + 0.2], [FRYER.at[0] + 0.4, FRYER.at[2] - 0.3], 16); steps([TABLE.at[0] + 0.4, TABLE.at[2] - 0.5], [DOOR.x - 0.3, HZ + 1.0], 14);
      steps([TABLE.at[0] - 2.5, 3.5], [TABLE.at[0] - 0.6, TABLE.at[2] + 0.5], 14); steps([FRYER.at[0] + 0.6, 0.4], [4.5, 3.8], 14);
      c.strokeStyle = "rgba(120,150,200,0.35)"; c.lineWidth = 0.05 * sx; for (const o of [-0.18, 0.18]) { c.beginPath(); c.moveTo(X(-6 + o), Z(5)); c.bezierCurveTo(X(-4 + o), Z(2), X(-6 + o), Z(0.5), X(-4.2 + o), Z(-2.5)); c.stroke(); }
      // the paver path: grey-blue stones in the cleared strip
      const r3 = rnd(9); for (let i = 0; i < 26; i++) { const u = i / 25, x = DOOR.x + (FRYER.at[0] - DOOR.x) * u + (r3() - 0.5) * 0.25, z = HZ + 1.0 + (FRYER.at[2] - HZ - 1.0) * u;
        for (const o of [-0.22, 0.22]) { c.fillStyle = r3() > 0.5 ? "#8b97ab" : "#7c889e"; c.beginPath(); c.roundRect(X(x + o) - 0.18 * sx, Z(z) - 0.09 * sz, 0.36 * sx, 0.18 * sz, 0.05 * sx); c.fill(); } } });
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0 });
    const ground = new THREE.Mesh(geo, m); ground.position.set((GROUND.x0 + GROUND.x1) / 2, 0, (GROUND.z0 + GROUND.z1) / 2); ground.receiveShadow = true; ground.userData.noInk = true; g.add(ground); }

  // ---------------- A. THE BACK OF THE RED HOUSE ----------------
  const siding = paintedWood({ base: "#b8463c", width: 0.16, metres: 2, grain: 0.4, variation: 0.06, edge: 0.3, len: 0, relief: 1.6, seed: 3 });
  const trim = mt("#f4efe4", 0.4), roofM = mt("#5b3b3b", 0.2), sideM = paintedWood({ base: "#b8463c", width: 0.16, metres: 2, grain: 0.4, variation: 0.06, edge: 0.3, len: 0, seed: 4 });
  { const S = new Builder(), thick = 0.2, zc = HZ - HD / 2;
    S.box(HX1 - HX0, YE, thick, siding, (HX0 + HX1) / 2, YE / 2, HZ - thick / 2, 0.01);
    // gable end on the right (the shed side) and the left: a pentagon extruded
    const sh = new THREE.Shape([new THREE.Vector2(-HD / 2, 0), new THREE.Vector2(HD / 2, 0), new THREE.Vector2(HD / 2, YE), new THREE.Vector2(0, YR), new THREE.Vector2(-HD / 2, YE)]);
    const gable = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false }); gable.rotateY(Math.PI / 2);
    S.put(gable, sideM, [HX1 - thick, 0, zc]); S.put(gable, sideM, [HX0, 0, zc]);
    A.box(0.12, YE, 0.12, trim, HX1 + 0.01, YE / 2, HZ - 0.05, 0.02); A.box(0.12, YE, 0.12, trim, HX0 - 0.01, YE / 2, HZ - 0.05, 0.02);   // corner boards
    A.box(HX1 - HX0, 0.22, 0.05, mt("#7a2e28"), (HX0 + HX1) / 2, 0.11, HZ + 0.03, 0.01);                                                     // foundation band
    // the near roof slope (shingles) with a thick snow blanket and icicles; the gutter at the eave
    const run = HD / 2 + OV, rise = YR - YE + OV * ((YR - YE) / (HD / 2)), L = Math.hypot(run, rise), ang = Math.atan2(rise, run);
    const shingle = paintedWood({ base: "#5b3b3b", width: 0.22, metres: 2, grain: 0, variation: 0.1, len: 0.32, seam: "#3a2424", relief: 2, seed: 8 });
    S.box(HX1 - HX0 + 2 * OV, 0.08, L, shingle, (HX0 + HX1) / 2, YE - OV * Math.tan(ang) + rise / 2, HZ + OV - run / 2, 0.01, [ang, 0, 0]);
    S.box(HX1 - HX0 + 2 * OV, 0.08, L, roofM, (HX0 + HX1) / 2, YE - OV * Math.tan(ang) + rise / 2, HZ - HD - OV + run / 2, 0.01, [-ang, 0, 0]);   // the far slope (seen past the gable)
    g.add(S.done());
    const snowRoof = SNOW(); A.box(HX1 - HX0 + 2 * OV - 0.2, 0.14, L - 0.25, snowRoof, (HX0 + HX1) / 2, YE - OV * Math.tan(ang) + rise / 2 + 0.1, HZ + OV - run / 2 - 0.02, 0.07, [ang, 0, 0]);
    for (let x = HX0 - OV + 0.2; x < HX1 + OV - 0.2; x += 0.3) A.ball(0.09, snowRoof, x + (R() - 0.5) * 0.1, YE - 0.02, HZ + OV - 0.02, [1.4, 0.8, 1]);         // the rounded snow lip
    for (let x = HX0 - OV + 0.3; x < HX1 + OV - 0.3; x += 0.17 + R() * 0.2) { const l = 0.08 + R() * 0.28; A.cyl(0.0, l, mt("#dff1ff", 0.95), x, YE - 0.12 - l / 2, HZ + OV + 0.04, [Math.PI, 0, 0], 6, 0.018); }   // icicles
    A.box(HX1 - HX0 + 2 * OV, 0.1, 0.12, mt("#e9e4da", 0.5), (HX0 + HX1) / 2, YE - 0.08, HZ + OV - 0.02, 0.03);                                             // gutter
    // chimney (brick) with snow cap; smoke rises from it
    const brick = paintedWood({ base: "#9a4b3a", width: 0.075, metres: 1, len: 0.22, seam: "#d8cfc2", grain: 0, relief: 1.5, seed: 12 });
    A.box(0.62, 1.9, 0.62, brick, HX0 + 1.6, YR - 0.2, zc + 0.8, 0.02); A.box(0.72, 0.12, 0.72, SNOW(), HX0 + 1.6, YR + 0.78, zc + 0.8, 0.05);
    const smoke = steam({ at: [HX0 + 1.6, YR + 0.85, zc + 0.8], rate: 2.4, rise: 2.4, size: 0.5, life: 4.5, color: "#c9d2e6", opacity: 0.45, seed: 4 }); g.add(smoke.g); updaters.push(smoke.update);
  }
  // back door: green, with a little window, a wreath, the porch steps and the lamp
  { const x = DOOR.x, z = HZ + 0.02, green = mt("#1f6b4f", 0.5);
    A.box(DOOR.w + 0.16, DOOR.h + 0.1, 0.06, trim, x, (DOOR.h + 0.1) / 2 + 0.3, z, 0.02); A.box(DOOR.w, DOOR.h, 0.06, green, x, DOOR.h / 2 + 0.3, z + 0.02, 0.02);
    for (const [dy, hh] of [[0.55, 0.5], [1.25, 0.5]] as [number, number][]) A.box(DOOR.w - 0.25, hh, 0.02, mt("#246f55", 0.5), x, 0.3 + dy + hh / 2 - 0.1, z + 0.06, 0.02);
    const doorWin = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.w - 0.35, 0.36), glow("#ffc977", 0.9)); doorWin.position.set(x, 0.3 + DOOR.h - 0.36, z + 0.071); g.add(doorWin);
    A.cyl(0.03, 0.03, mt("#d9b44a", 0.9, 0.7), x + DOOR.w / 2 - 0.12, 0.3 + 1.0, z + 0.08, [Math.PI / 2, 0, 0], 12);
    // wreath: a ring of green tufts, red berries and a red bow
    for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; A.ball(0.06, mt(i % 2 ? "#1d6a3e" : "#2a7d48", 0.1), x + Math.cos(a) * 0.2, 0.3 + 1.42 + Math.sin(a) * 0.2, z + 0.12); if (i % 3 === 0) A.ball(0.022, mt("#d82a2a", 0.7), x + Math.cos(a) * 0.24, 0.3 + 1.42 + Math.sin(a) * 0.24, z + 0.17); }
    A.box(0.2, 0.09, 0.04, mt("#d82a2a", 0.6), x, 0.3 + 1.24, z + 0.17, 0.03);
    // steps (wood, snow on the treads) and a little porch roof
    const wood = paintedWood({ base: "#8a6a4a", width: 0.14, metres: 1.5, seed: 21 });
    A.box(1.6, 0.15, 0.95, wood, x, 0.075, z + 0.47, 0.02); A.box(1.6, 0.15, 0.55, wood, x, 0.225, z + 0.27, 0.02);
    A.box(1.4, 0.05, 0.3, SNOW(), x - 0.05, 0.17, z + 0.86, 0.025); A.box(0.4, 0.05, 0.3, SNOW(), x + 0.55, 0.32, z + 0.3, 0.025);
    A.box(1.7, 0.08, 0.8, roofM, x, 0.3 + DOOR.h + 0.35, z + 0.4, 0.02, [-0.25, 0, 0]); A.box(1.66, 0.1, 0.76, SNOW(), x, 0.3 + DOOR.h + 0.43, z + 0.38, 0.05, [-0.25, 0, 0]);
    for (const s of [-1, 1]) A.box(0.08, 0.08, 0.7, wood, x + s * 0.75, 0.3 + DOOR.h + 0.2, z + 0.36, 0.01, [0.6, 0, 0]);
    // a doormat that says HO HO HO
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.42), letterSign(["HO HO HO"], { bg: "#a5402f", fg: "#f4e6c8", border: "#7d2f22", w: 512, h: 288, e: 0.15, round: 10 }));
    mat.rotation.x = -Math.PI / 2; mat.position.set(x, 0.306, z + 0.3); g.add(mat);
    // the porch lamp (the key's source): brass lantern with a warm bulb
    const [lx, ly, lz] = PORCH_LAMP; A.box(0.16, 0.24, 0.16, mt("#2b2b30", 0.5, 0.4), lx, ly, lz + 0.06, 0.02); A.box(0.05, 0.05, 0.12, mt("#2b2b30"), lx, ly + 0.08, lz - 0.02, 0.01);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.17, 0.11), glow("#ffd38a", 3)); bulb.position.set(lx, ly, lz + 0.06); bulb.userData.noInk = true; g.add(bulb);
    const L = new THREE.PointLight("#ffbf70", 5.5, 12, 1.2); L.position.set(lx, ly - 0.05, lz + 0.35); g.add(L); lamps.push(L); }
  // windows: white frames, snow on the sills; the living room shows the lit Christmas tree, the kitchen a warm room with curtains
  const windowAt = (w: { x0: number; x1: number; y0: number; y1: number }, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void, glowK: number) => {
    const cx = (w.x0 + w.x1) / 2, cy = (w.y0 + w.y1) / 2, ww = w.x1 - w.x0, hh = w.y1 - w.y0, z = HZ + 0.02;
    A.box(ww + 0.18, hh + 0.18, 0.06, trim, cx, cy, z, 0.02);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), signMat(512, Math.round((512 * hh) / ww), draw, glowK)); pane.position.set(cx, cy, z + 0.035); pane.userData.noInk = true; g.add(pane);
    A.box(0.04, hh, 0.04, trim, cx, cy, z + 0.05, 0.01); A.box(ww, 0.04, 0.04, trim, cx, cy, z + 0.05, 0.01);
    A.box(ww + 0.3, 0.06, 0.16, trim, cx, w.y0 - 0.1, z + 0.08, 0.02); A.box(ww + 0.24, 0.07, 0.14, SNOW(), cx, w.y0 - 0.05, z + 0.09, 0.03);
    for (const s of [-1, 1]) A.box(0.32, hh + 0.2, 0.04, mt("#1f6b4f", 0.4), cx + s * (ww / 2 + 0.27), cy, z + 0.03, 0.02);          // green shutters
    const L = new THREE.PointLight("#ffc27a", 1.1, 5, 1.6); L.position.set(cx, cy, z + 0.6); g.add(L); lamps.push(L); };
  windowAt(WIN_TREE, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#ffd9a0"); gr.addColorStop(1, "#f0a860"); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = "#c9805a"; c.fillRect(0, H * 0.78, W, H * 0.22);                                                                   // the room's floor
    c.fillStyle = "#1f6b3a"; for (let i = 0; i < 4; i++) { const y = H * (0.12 + i * 0.17), hw = W * (0.08 + i * 0.07); c.beginPath(); c.moveTo(W * 0.55, y); c.lineTo(W * 0.55 + hw, y + H * 0.24); c.lineTo(W * 0.55 - hw, y + H * 0.24); c.closePath(); c.fill(); }
    c.fillStyle = "#6b4226"; c.fillRect(W * 0.53, H * 0.78, W * 0.04, H * 0.06);
    const r2 = rnd(3), cols = ["#ff4b3e", "#ffd23e", "#4bb6ff", "#ff7fd0", "#ffffff"]; for (let i = 0; i < 46; i++) { const u = r2(), y = H * (0.16 + 0.62 * u), hw = W * (0.04 + 0.27 * u); c.fillStyle = cols[i % 5]; c.beginPath(); c.arc(W * 0.55 + (r2() - 0.5) * 2 * hw * 0.85, y, 5 + 3 * r2(), 0, 7); c.fill(); }
    c.fillStyle = "#ffe14a"; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 10 : 24; c.lineTo(W * 0.55 + Math.cos(a) * rr, H * 0.1 + Math.sin(a) * rr); } c.closePath(); c.fill();
    for (const [x, k] of [[0.3, "#d82a2a"], [0.4, "#2a7dd8"], [0.72, "#2aa84a"]] as [number, string][]) { c.fillStyle = k; c.fillRect(W * x, H * 0.7, W * 0.09, H * 0.08); c.fillStyle = "#ffe14a"; c.fillRect(W * x + W * 0.04, H * 0.7, W * 0.012, H * 0.08); } }, 1.0);
  windowAt(WIN_KITCHEN, (c, W, H) => { c.fillStyle = "#ffe2aa"; c.fillRect(0, 0, W, H); c.fillStyle = "#e9c27a"; c.fillRect(0, H * 0.62, W, H * 0.38);
    c.fillStyle = "#d84a3a"; for (const x of [0, W * 0.78]) { c.fillRect(x, 0, W * 0.22, H); } c.fillStyle = "#ffffff"; for (let y = 0; y < H; y += 26) for (const x of [0, W * 0.78]) for (let xx = 6; xx < W * 0.22; xx += 26) c.fillRect(x + xx, y + 6, 8, 8);
    c.fillStyle = "#6b4a3a"; c.fillRect(W * 0.3, H * 0.4, W * 0.4, H * 0.05); c.fillStyle = "#8ab6d8"; c.fillRect(W * 0.38, H * 0.28, W * 0.1, H * 0.12); c.fillStyle = "#e8a23a"; c.fillRect(W * 0.53, H * 0.25, W * 0.08, H * 0.15); }, 0.9);
  // STRING LIGHTS along the eave: a dark green wire in sags, coloured bulbs (they twinkle softly)
  { const hooks: V3[] = []; for (let x = HX0 - OV + 0.15; x <= HX1 + OV - 0.1; x += 1.1) hooks.push([x, YE - 0.16, HZ + OV + 0.07]);
    const wire = mt("#1d3a2a"), cols = ["#ff3b30", "#ffd23e", "#2fa8ff", "#3ee06a", "#ff7fd0"], bulbs: THREE.Mesh[] = [];
    for (let i = 0; i + 1 < hooks.length; i++) { const pts = catenary(hooks[i], hooks[i + 1], 0.16, 10); A.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.007, 5), wire);
      for (let j = 1; j < 5; j++) { const p = pts[Math.round((j / 5) * (pts.length - 1))], b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), glow(cols[(i * 4 + j) % 5], 2.2)); b.scale.set(1, 1.5, 1); b.position.set(p.x, p.y - 0.04, p.z); b.userData.noInk = true; bulbs.push(b); g.add(b); } }
    updaters.push((t) => bulbs.forEach((b, i) => { (b.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.8 + 0.6 * Math.sin(t * 2.2 + i * 2.1); }));
    for (const [x, c] of [[HX0 + 2.2, "#ff6a50"], [DOOR.x + 2.2, "#ffd060"], [HX1 - 0.3, "#60b8ff"]] as [number, string][]) { const L = new THREE.PointLight(c, 0.55, 3.2, 1.6); L.position.set(x, YE - 0.4, HZ + OV + 0.3); g.add(L); } }

  // ---------------- B. THE OPEN SHED with the garage FRIDGE ----------------
  const fridge = buildFridge(); g.add(fridge);
  { const plank = paintedWood({ base: "#8b6142", width: 0.18, metres: 2, grain: 0.6, variation: 0.08, vertical: true, edge: 0.15, seed: 14 }), inner = paintedWood({ base: "#c49a6c", width: 0.18, metres: 2, grain: 0.5, vertical: true, seed: 15 });
    const { x0, x1, z0, z1, h } = SHED, t = 0.08;
    A.box(x1 - x0, h, t, inner, (x0 + x1) / 2, h / 2, z0, 0.01);
    A.box(t, h, z1 - z0, plank, x1, h / 2, (z0 + z1) / 2, 0.01);   // the left side is the house gable: the fridge shows from the yard
    A.box(x1 - x0 + 0.5, 0.1, z1 - z0 + 0.6, roofM, (x0 + x1) / 2, h + 0.1, (z0 + z1) / 2 + 0.15, 0.02, [-0.12, 0, 0]);
    A.box(x1 - x0 + 0.4, 0.16, z1 - z0 + 0.45, SNOW(), (x0 + x1) / 2, h + 0.22, (z0 + z1) / 2 + 0.12, 0.08, [-0.12, 0, 0]);
    for (let x = x0 - 0.1; x < x1 + 0.2; x += 0.22 + R() * 0.15) { const l = 0.06 + R() * 0.2; A.cyl(0, l, mt("#dff1ff", 0.95), x, h - 0.06 - l / 2, z1 + 0.42, [Math.PI, 0, 0], 6, 0.015); }
    A.box(x1 - x0, 0.03, z1 - z0, mt("#7d8592", 0.1), (x0 + x1) / 2, 0.06, (z0 + z1) / 2, 0.01);                            // concrete floor
    // shelves full of colourful tins and boxes on the right wall; a snow shovel, a red sled, a firewood stack outside
    const cols = ["#e8423a", "#f2c230", "#3f9b4e", "#3a6fd8", "#f07fb0", "#f08a3a", "#ffffff"];
    for (const y of [0.9, 1.4, 1.9]) { A.box(0.06 + 0.32, 0.03, 1.4, mt("#a77b52"), x1 - 0.22, y, z0 + 0.95, 0.008);
      for (let i = 0; i < 6; i++) { const k = R(); if (k < 0.5) A.cyl(0.06, 0.13 + 0.05 * R(), mt(cols[Math.floor(R() * 7)], 0.6), x1 - 0.2, y + 0.09, z0 + 0.35 + i * 0.22, [0, 0, 0], 14); else A.box(0.18, 0.2, 0.16, mt(cols[Math.floor(R() * 7)], 0.3), x1 - 0.22, y + 0.115, z0 + 0.35 + i * 0.22, 0.01); } }
    A.box(0.03, 1.25, 0.03, mt("#a77b52"), x0 + 0.6, 0.72, z0 + 0.12, 0.01, [0, 0, 0.12]); A.box(0.32, 0.36, 0.03, mt("#3a6fd8", 0.5), x0 + 0.53, 0.18, z0 + 0.14, 0.01, [0, 0, 0.12]);   // shovel
    A.box(0.5, 0.06, 1.0, mt("#d6372f", 0.6), x1 + 0.38, 0.5, z1 + 0.2, 0.03, [0, 0, -1.25]); for (const s of [-1, 1]) A.box(0.04, 0.3, 1.1, mt("#c9d0d8", 0.8, 0.5), x1 + 0.28, 0.45, z1 + 0.2 + s * 0.0, 0.01, [0, 0, -1.25 + s * 0.0]);   // sled leaning
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7 - i; j++) A.cyl(0.075, 0.9, mt(R() > 0.5 ? "#8a5a36" : "#9b6a42"), x0 - 0.5, 0.08 + i * 0.14, z1 - 0.1 - j * 0.16 - i * 0.08, [0, 0, Math.PI / 2], 9);
    A.box(1.0, 0.08, 1.2, SNOW(), x0 - 0.5, 0.62, z1 - 0.55, 0.04);
    // the bare bulb inside (warm) and a calendar sign
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), glow("#ffe0a0", 3)); bulb.position.set((x0 + x1) / 2, h - 0.3, (z0 + z1) / 2 - 0.2); bulb.userData.noInk = true; g.add(bulb);
    A.cyl(0.004, 0.25, mt("#222"), (x0 + x1) / 2, h - 0.15, (z0 + z1) / 2 - 0.2, [0, 0, 0], 4);
    const L = new THREE.PointLight("#ffd08a", 1.6, 5, 1.5); L.position.set((x0 + x1) / 2, h - 0.4, (z0 + z1) / 2); g.add(L); lamps.push(L);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.3), letterSign(["SANTA STOP HERE"], { bg: "#f4efe4", fg: "#c7362f", border: "#1f6b4f", w: 512, h: 248, px: 54, e: 0.35 })); sign.position.set(x1 - 0.75, 1.95, z0 + 0.05); g.add(sign); }

  // ---------------- C. THE FRYER (on the cleared path, well away from the house) ----------------
  const fryer = buildFryer(); g.add(fryer);
  A.cyl(0.62, 0.01, mt("#6f7b8e", 0.05), FRYER.at[0], 0.005, FRYER.at[2], [0, 0, 0], 32);                // the patch of bare paving under it

  // ---------------- D. THE FAMILY'S TABLE: red cloth, cookies, cocoa mugs, a thermos; folding chairs ----------------
  { const [tx, , tz] = TABLE.at, { w, d, h } = TABLE, cloth = mt("#c7362f", 0.2), white = mt("#f4efe4", 0.5), leg = mt("#3a3f48", 0.4, 0.3);
    A.box(w, 0.04, d, cloth, tx, h, tz, 0.015); A.box(w + 0.02, 0.2, 0.02, cloth, tx, h - 0.1, tz + d / 2, 0.005); A.box(w + 0.02, 0.2, 0.02, cloth, tx, h - 0.1, tz - d / 2, 0.005);
    for (let i = 0; i < 9; i++) A.box(0.06, 0.005, d - 0.02, white, tx - w / 2 + 0.1 + i * 0.2, h + 0.022, tz, 0.002);     // white checks
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) A.cyl(0.02, h, leg, tx + sx * (w / 2 - 0.1), h / 2, tz + sz * (d / 2 - 0.08), [0, 0, 0], 8);
    A.cyl(0.16, 0.02, white, tx - 0.45, h + 0.03, tz, [0, 0, 0], 24); for (let i = 0; i < 6; i++) A.cyl(0.035, 0.012, mt("#b8742e", 0.2), tx - 0.45 + Math.cos(i) * 0.08, h + 0.05 + (i % 2) * 0.01, tz + Math.sin(i) * 0.08, [0, 0, 0], 14);
    for (const [x, c] of [[0.1, "#f2c230"], [0.3, "#3a6fd8"], [0.55, "#3f9b4e"]] as [number, string][]) { A.cyl(0.04, 0.09, mt(c, 0.6), tx + x, h + 0.065, tz + 0.12, [0, 0, 0], 14); A.cyl(0.035, 0.005, mt("#6b3f22"), tx + x, h + 0.108, tz + 0.12, [0, 0, 0], 14); }
    A.cyl(0.055, 0.3, mt("#2f7d3a", 0.6), tx + 0.75, h + 0.17, tz - 0.15, [0, 0, 0], 16); A.cyl(0.045, 0.06, mt("#c9d0d8", 0.8, 0.5), tx + 0.75, h + 0.35, tz - 0.15, [0, 0, 0], 16);
    for (const [cx, cz, ry] of [[tx - 0.5, tz + 0.75, 0.2], [tx + 0.4, tz + 0.8, -0.15], [tx - 1.25, tz + 0.1, 1.4]] as V3[]) A.at([cx, 0, cz], [0, ry, 0], 1, () => {
      A.box(0.44, 0.05, 0.42, mt("#2f6fa0", 0.3), 0, 0.45, 0, 0.02); A.box(0.44, 0.42, 0.05, mt("#2f6fa0", 0.3), 0, 0.7, -0.2, 0.02, [-0.12, 0, 0]);
      for (const sx of [-1, 1]) { A.cyl(0.012, 0.6, leg, sx * 0.2, 0.3, 0, [0.5, 0, 0], 6); A.cyl(0.012, 0.6, leg, sx * 0.2, 0.3, 0, [-0.5, 0, 0], 6); } }); }

  // ---------------- E. THE PICKET FENCE and the NEIGHBOUR's yard with the SNOWMAN ----------------
  { const wood = mt("#f1ede4", 0.3), snow = SNOW();
    for (let z = FENCE.z0; z <= FENCE.z1; z += 2) { A.box(0.1, FENCE.h + 0.15, 0.1, wood, FENCE.x, (FENCE.h + 0.15) / 2, z, 0.015); A.box(0.14, 0.08, 0.14, snow, FENCE.x, FENCE.h + 0.18, z, 0.04); }
    for (const y of [0.35, 0.95]) { A.box(0.05, 0.08, FENCE.z1 - FENCE.z0, wood, FENCE.x + 0.06, y, (FENCE.z0 + FENCE.z1) / 2, 0.01); A.box(0.07, 0.04, FENCE.z1 - FENCE.z0, snow, FENCE.x + 0.06, y + 0.06, (FENCE.z0 + FENCE.z1) / 2, 0.02); }
    for (let z = FENCE.z0 + 0.08; z < FENCE.z1; z += 0.16) { const hh = FENCE.h - 0.05 + 0.04 * Math.sin(z * 3); A.box(0.025, hh, 0.09, wood, FENCE.x + 0.1, hh / 2, z, 0.008); A.cyl(0, 0.06, wood, FENCE.x + 0.1, hh + 0.03, z, [0, 0, 0], 4, 0.05); A.ball(0.045, snow, FENCE.x + 0.1, hh + 0.04, z, [0.7, 0.6, 1]); } }
  const snowman = buildSnowman(); g.add(snowman);
  { const post = new Builder(), iron = mt("#2a2d36", 0.4); post.cyl(0.035, 1.5, iron, 9.7, 0.75, -0.7); post.box(0.2, 0.04, 0.2, iron, 9.7, 1.84, -0.7); post.cyl(0.0, 0.12, iron, 9.7, 1.92, -0.7, [0, 0, 0], 4, 0.16); g.add(post.done());
    const lb = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, 0.15), glow("#ffd08a", 2.6)); lb.position.set(9.7, 1.66, -0.7); lb.userData.noInk = true; g.add(lb);
    const ll = new THREE.PointLight("#ffb866", 5, 7, 1.3); ll.position.set(9.6, 1.6, -0.55); g.add(ll); lamps.push(ll); }
  // the neighbour's blue house with its own white lights, far right
  { const blue = paintedWood({ base: "#3e6f9e", width: 0.18, metres: 2, grain: 0.3, seed: 33 }), x0 = 10.5, x1 = 18, z = -7.5;
    A.box(x1 - x0, 3.0, 0.3, blue, (x0 + x1) / 2, 1.5, z, 0.02); A.box(x1 - x0 + 0.8, 0.12, 3.2, roofM, (x0 + x1) / 2, 3.6, z - 1.2, 0.02, [-0.45, 0, 0]); A.box(x1 - x0 + 0.7, 0.16, 3.0, SNOW(), (x0 + x1) / 2, 3.72, z - 1.2, 0.08, [-0.45, 0, 0]);
    for (const wx of [11.6, 13.4, 15.6]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.9), glow("#ffcf86", 1.3)); p.position.set(wx, 1.6, z + 0.2); g.add(p); A.box(1.12, 1.02, 0.05, trim, wx, 1.6, z + 0.16, 0.02); A.box(0.05, 0.9, 0.03, trim, wx, 1.6, z + 0.21, 0.01); A.box(1.0, 0.05, 0.03, trim, wx, 1.6, z + 0.21, 0.01); }
    { const nl = new THREE.PointLight("#ffb866", 6, 11, 1.2); nl.position.set(12.5, 2.3, z + 1.2); g.add(nl); lamps.push(nl); const nb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.12), glow("#ffd38a", 3)); nb.position.set(12.5, 2.3, z + 0.25); nb.userData.noInk = true; g.add(nb); }
    for (let x = x0 - 0.3; x < x1 + 0.3; x += 0.28) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), glow("#fff2c8", 2.2)); b.position.set(x, 2.95 - 0.08 * Math.abs(Math.sin(x * 2.2)), z + 0.75); b.userData.noInk = true; g.add(b); } }

  // ---------------- F. PINES around the yard, and a far hill ----------------
  { const P = new Builder(), R2 = rnd(77);
    for (const [x, z, h] of [[-9.5, -6.5, 6.5], [-11, -3.5, 5.2], [-8.2, -9.5, 7.5], [4.2, -9.5, 7.0], [6.0, -10.5, 6.2], [-2.0, -10.5, 8.0], [1.0, -12, 7.0], [-12, 1.5, 4.8], [9.5, -11.5, 6.5], [13.5, -12, 7.5], [19, -9.5, 6], [-14, -9, 7]] as V3[])
      pine(P, x + (R2() - 0.5) * 0.4, z, h * (0.9 + 0.2 * R2()), R2);
    for (const [x, z, h] of [[5.4, -7.2, 2.2], [2.9, -6.9, 1.6], [7.6, -6.0, 2.4]] as V3[]) pine(P, x, z, h, R2);                             // small ones behind the shed
    g.add(P.done());
    const hill = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), SNOW_BLUE()); hill.scale.set(1.6, 0.18, 0.5); hill.position.set(4, -0.5, -40); hill.userData.noInk = true; g.add(hill); }

  g.add(A.done());
  // ---------------- G. FOREGROUND: candy-cane stakes along the path, a glowing wire reindeer, a half-built snow fort ----------------
  { const red = mt("#d8333a", 0.3), white = mt("#f6f3ee", 0.3);
    for (const [x, z] of [[-2.35, -2.2], [-0.75, -1.9], [-2.2, -0.6], [-0.45, 0.2], [-2.0, 0.9], [-0.2, 1.3]] as [number, number][]) {
      const cc = new THREE.Group(); for (let k = 0; k < 6; k++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 10), k % 2 ? white : red); seg.position.y = 0.05 + k * 0.1; cc.add(seg); }
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.03, 8, 16, Math.PI), red); hook.position.set(0.07, 0.6, 0); cc.add(hook);
      cc.position.set(x, 0, z); cc.rotation.y = R() * 3; g.add(cc); }
    // the wire reindeer: a frame of glowing tubes (warm white), head up
    const deer = new THREE.Group(), wire = glow("#fff1c4", 2.4), tube = (a: number[], b: number[]) => { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, v.length(), 6), wire);
      m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); m.userData.noInk = true; deer.add(m); };
    const P = { h: [0.42, 0.62, 0], n: [0.55, 1.0, 0], t: [-0.42, 0.66, 0] };
    for (const z of [-0.12, 0.12]) { tube([0.32, 0, z], [0.3, 0.6, z]); tube([-0.32, 0, z], [-0.34, 0.62, z]); }
    tube(P.t, P.h); tube([-0.42, 0.66, -0.12], [-0.42, 0.66, 0.12]); tube([0.36, 0.64, -0.12], [0.36, 0.64, 0.12]); tube(P.h, P.n); tube(P.n, [0.72, 0.95, 0]); tube([0.72, 0.95, 0], [0.7, 0.88, 0]);
    tube(P.n, [0.5, 1.25, 0.08]); tube([0.5, 1.18, 0.08], [0.38, 1.3, 0.1]); tube(P.n, [0.6, 1.24, -0.08]); tube([0.6, 1.18, -0.08], [0.72, 1.3, -0.1]); tube(P.t, [-0.5, 0.78, 0]); tube([-0.34, 0.5, 0], [0.3, 0.5, 0]); tube([-0.34, 0.5, 0], P.t); tube([0.3, 0.5, 0], P.h); tube([0.36, 0.66, 0], [0.5, 0.86, 0]);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), glow("#ff3a3a", 3)); nose.position.set(0.74, 0.92, 0); deer.add(nose);
    deer.position.set(-1.25, 0, 0.0); deer.rotation.y = -0.45; deer.scale.setScalar(0.85); g.add(deer);
    const dl = new THREE.PointLight("#ffe2a8", 2.2, 4.5, 1.4); dl.position.set(-1.0, 0.8, 0.4); g.add(dl); lamps.push(dl);
    updaters.push((t) => { (nose.material as THREE.MeshStandardMaterial).emissiveIntensity = 2 + 1.5 * (Math.sin(t * 3.1) > 0 ? 1 : 0); });
    // a low snow fort (a row of snow blocks) cut by the frame edge, near the camera
    const snow = SNOW(), FB = new Builder(); for (let i = 0; i < 5; i++) for (let j = 0; j < 2 - (i > 2 ? 1 : 0); j++) FB.box(0.3, 0.18, 0.22, snow, -3.3 + i * 0.32 + (j ? 0.16 : 0), 0.09 + j * 0.19, 1.6 - i * 0.04, 0.05, [0, 0.12, 0]); g.add(FB.done()); }

  return { g, fridge, fryer, lamps, snowman, update: (t: number) => { updaters.forEach((u) => u(t)); fryer.setFlame(1, t); } };
};
