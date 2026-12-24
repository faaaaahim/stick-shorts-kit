// Chai towel short · THE SET: a busy Indian railway platform with a chai stall. Metres; the near platform top is y = 0.
//   const St = buildStation();  root.add(St.g);  every frame:  St.update(t, night)
// Corners (each dressed for the camera): A the near PLATFORM (stone slabs, yellow edge line, canopy on cast-iron pillars, benches,
// the station board) · B the CHAI STALL (counter, tin roof, sign, biscuit jars, snack strips, stove, bulb) · C the TRACKS (ballast,
// sleepers, rails) · D the FAR PLATFORM and the station building (arches, clock, footbridge) · E trees, a water tank, the town behind.
// The kettle, the paper tower, the bin, the glasses and the train are story props (they move): props.ts, train.ts.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood } from "../../kit/painted_wood";
import { mt, glow } from "../germiest_kitchen/props";
import { PLAT, TRACK, FAR, STALL, CANOPY, BULB, LINE_Y, BOARD, type V3 } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
export const canvasTex = (W: number, H: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void, srgb = true) => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d")!, W, H);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
/** a painted sign: text centred on a coloured board (a plane facing +z); lines = [text, size 0-1 of the height] */
export const signTex = (w: number, h: number, bg: string, fg: string, lines: [string, number][], o: { border?: string; font?: string } = {}) =>
  canvasTex(Math.round(512 * w / h), 512, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H);
    if (o.border) { c.strokeStyle = o.border; c.lineWidth = H * 0.06; c.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H - H * 0.1); }
    c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; let y = 0; const tot = lines.reduce((s, l) => s + l[1], 0);
    for (const [t, k] of lines) { let px = H * k * 0.8; c.font = `900 ${px}px ${o.font ?? "Inter"}`; while (c.measureText(t).width > W * 0.88) { px *= 0.95; c.font = `900 ${px}px ${o.font ?? "Inter"}`; }
      c.fillText(t, W / 2, H * ((1 - tot) / 2 + y + k / 2)); y += k; } });
const plane = (w: number, h: number, map: THREE.Texture, rough = 0.7) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: rough })); m.castShadow = true; m.receiveShadow = true; return m; };

export type Station = { g: THREE.Group; lamps: { light: THREE.PointLight; day: number; night: number }[]; update: (t: number, night: number) => void };

const tree = (A: Builder, x: number, z: number, h: number, R: () => number, y0 = 0) => {
  const greens = ["#4f9a3c", "#5aa845", "#3f8a35"];
  A.cyl(0.1 * h / 4, h * 0.5, mt("#6b4a33"), x, y0 + h * 0.25, z, [0, 0, 0], 8, 0.07 * h / 4);
  for (let i = 0; i < 4; i++) { const a = R() * 6.28; A.ball(h * (0.17 + 0.08 * R()), mt(greens[i % 3], 0.05), x + Math.cos(a) * h * 0.14, y0 + h * (0.62 + 0.12 * R()), z + Math.sin(a) * h * 0.1, [1, 0.85, 1]); }
  A.ball(h * 0.22, mt(greens[1], 0.05), x, y0 + h * 0.8, z, [1, 0.8, 1]); };

export const buildStation = (): Station => {
  const g = new THREE.Group(), A = new Builder(), R = rnd(23), updaters: ((t: number, n: number) => void)[] = [], lamps: Station["lamps"] = [];
  const drop = TRACK.drop;

  // ---------------- A. THE NEAR PLATFORM: worn stone slabs, the yellow line, the coping stone over the tracks ----------------
  { const W = PLAT.x1 - PLAT.x0, D = PLAT.z1 - PLAT.edge, cx = (PLAT.x0 + PLAT.x1) / 2, cz = (PLAT.edge + PLAT.z1) / 2;
    const tex = canvasTex(4096, 1024, (c, CW, CH) => { const sx = CW / W, sz = CH / D, r2 = rnd(7);
      c.fillStyle = "#cdbca2"; c.fillRect(0, 0, CW, CH);
      // slabs 0.6 m, each a slightly different stone colour
      for (let x = 0; x < W; x += 0.6) for (let z = 0; z < D; z += 0.6) { const v = r2(); c.fillStyle = v > 0.66 ? "#d4c4a9" : v > 0.33 ? "#cab99e" : "#cfbea3"; c.fillRect(x * sx + 1, z * sz + 1, 0.6 * sx - 2, 0.6 * sz - 2); }
      for (let i = 0; i < 900; i++) { c.fillStyle = r2() > 0.5 ? "rgba(90,75,60,0.12)" : "rgba(255,250,240,0.12)"; c.beginPath(); c.ellipse(r2() * CW, r2() * CH, 6 + 30 * r2(), 4 + 14 * r2(), r2() * 3, 0, 7); c.fill(); }
      // old chai and paan stains (darker blotches), mostly near the stall end
      for (let i = 0; i < 70; i++) { c.fillStyle = "rgba(110,70,40,0.13)"; c.beginPath(); c.ellipse((W / 2 + (r2() - 0.5) * 14) * sx, r2() * CH, 10 + 20 * r2(), 6 + 12 * r2(), r2() * 3, 0, 7); c.fill(); }
      // the yellow safety line and the tactile strip next to it
      const zl = (PLAT.line - PLAT.edge) * sz; c.fillStyle = "#f2c21a"; c.fillRect(0, zl - 0.06 * sz, CW, 0.12 * sz);
      c.fillStyle = "#e2b52a"; c.fillRect(0, zl + 0.18 * sz, CW, 0.3 * sz); c.fillStyle = "rgba(160,120,20,0.6)";
      for (let x = 0; x < CW; x += 0.05 * sx) for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + 0.025 * sx, zl + (0.21 + k * 0.06) * sz, 0.012 * sx, 0, 7); c.fill(); } });
    const top = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); top.rotation.x = -Math.PI / 2; top.position.set(cx, 0, cz); top.receiveShadow = true; top.userData.noInk = true; g.add(top);
    // the platform wall down to the track bed (old brick, whitewashed band at the top) and the rounded coping stone
    const wallT = canvasTex(2048, 256, (c, CW, CH) => { const r2 = rnd(9); c.fillStyle = "#8f5a44"; c.fillRect(0, 0, CW, CH);
      for (let y = 0; y < CH; y += 16) for (let x = (y / 16) % 2 ? -12 : 0; x < CW; x += 24) { const v = r2(); c.fillStyle = v > 0.6 ? "#9c6450" : v > 0.3 ? "#86513d" : "#93604a"; c.fillRect(x + 1, y + 1, 22, 14); }
      c.fillStyle = "#e9e2d4"; c.fillRect(0, 0, CW, CH * 0.22); c.fillStyle = "rgba(40,30,25,0.35)"; c.fillRect(0, CH * 0.75, CW, CH * 0.25); });
    wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.set(8, 1);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(W, drop), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 })); wall.position.set(cx, -drop / 2, PLAT.edge); wall.receiveShadow = true; wall.userData.noInk = true; g.add(wall);
    A.box(W, 0.09, 0.32, mt("#d8d2c6", 0.05), cx, -0.04, PLAT.edge + 0.1, 0.03); }

  // ---------------- C. THE TRACKS: grey ballast, concrete sleepers, two steel rails; the far platform wall ----------------
  { const W = PLAT.x1 - PLAT.x0, cx = (PLAT.x0 + PLAT.x1) / 2, D = PLAT.edge - FAR.edge;
    const bal = canvasTex(2048, 512, (c, CW, CH) => { const r2 = rnd(13); c.fillStyle = "#7d7670"; c.fillRect(0, 0, CW, CH);
      for (let i = 0; i < 9000; i++) { const v = r2(); c.fillStyle = v > 0.7 ? "#9a938c" : v > 0.4 ? "#6a635e" : v > 0.15 ? "#857d75" : "#5a4a3e"; c.beginPath(); c.ellipse(r2() * CW, r2() * CH, 2 + 4 * r2(), 2 + 3 * r2(), r2() * 3, 0, 7); c.fill(); } });
    bal.wrapS = THREE.RepeatWrapping; bal.repeat.set(10, 1);
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: bal, roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.set(cx, -drop, (PLAT.edge + FAR.edge) / 2); bed.receiveShadow = true; bed.userData.noInk = true; g.add(bed);
    const sleeper = mt("#9d978e"), rail = mt("#8c8f95", 0.6, 0.7), railTop = mt("#c9ccd2", 0.8, 0.8);
    for (let x = PLAT.x0; x < PLAT.x1; x += 0.62) A.box(0.24, 0.12, TRACK.gauge + 0.9, sleeper, x, -drop + 0.06, TRACK.z, 0);
    for (const s of [-1, 1]) { A.box(W, 0.12, 0.07, rail, cx, -drop + 0.18, TRACK.z + s * TRACK.gauge / 2, 0); A.box(W, 0.02, 0.075, railTop, cx, -drop + 0.245, TRACK.z + s * TRACK.gauge / 2, 0); }
    // far platform: wall, coping and its top
    const fw = new THREE.Mesh(new THREE.PlaneGeometry(W, drop), new THREE.MeshStandardMaterial({ color: "#8a5a46", roughness: 0.95 })); fw.position.set(cx, -drop / 2, FAR.edge); fw.rotation.y = Math.PI; fw.userData.noInk = true; g.add(fw);
    A.box(W, 0.09, 0.3, mt("#d8d2c6", 0.05), cx, -0.04, FAR.edge - 0.1, 0.03);
    const ft = canvasTex(2048, 512, (c, CW, CH) => { const r2 = rnd(15); c.fillStyle = "#b6a998"; c.fillRect(0, 0, CW, CH); for (let i = 0; i < 500; i++) { c.fillStyle = r2() > 0.5 ? "rgba(90,75,60,0.12)" : "rgba(255,250,240,0.14)"; c.beginPath(); c.ellipse(r2() * CW, r2() * CH, 8 + 26 * r2(), 5 + 12 * r2(), r2() * 3, 0, 7); c.fill(); }
      c.fillStyle = "#f2c21a"; c.fillRect(0, CH - 0.45 / (FAR.edge - FAR.z0) * CH - 4, CW, 8); });
    const far = new THREE.Mesh(new THREE.PlaneGeometry(W, FAR.edge - FAR.z0), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.9 })); far.rotation.x = -Math.PI / 2; far.position.set(cx, 0, (FAR.edge + FAR.z0) / 2); far.receiveShadow = true; far.userData.noInk = true; g.add(far); }

  // ---------------- canopy over the near platform: cast-iron pillars (cream and maroon), steel trusses, a tin roof with a wooden valance ----------------
  const iron = mt("#2f4a3c", 0.3, 0.2), cream = mt("#efe3c8", 0.1), maroon = mt("#8e2f2a", 0.15);
  const canopy = (zP: number, z0: number, z1: number, y: number, xs: number[]) => {
    for (const x of xs) { A.cyl(0.11, y - 0.1, iron, x, (y - 0.1) / 2, zP, [0, 0, 0], 14); A.cyl(0.17, 0.35, iron, x, 0.17, zP, [0, 0, 0], 14, 0.13); A.box(0.26, 0.5, 0.26, cream, x, 1.0, zP, 0.02); A.box(0.3, 0.06, 0.3, maroon, x, 1.27, zP, 0.01);
      // brackets up to the roof beam
      for (const s of [-1, 1]) A.box(0.06, 0.06, 1.6, iron, x, y - 0.45, zP + s * 0.7, 0.01, [s * 0.5, 0, 0]); }
    A.box(PLAT.x1 - PLAT.x0, 0.18, 0.14, iron, 0, y - 0.1, zP, 0.01);
    for (const x of xs) A.box(0.1, 0.1, z1 - z0, iron, x, y - 0.05, (z0 + z1) / 2, 0.01);
    const roof = canvasTex(256, 1024, (c, CW, CH) => { for (let x = 0; x < CW; x += 16) { const gr = c.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, "#a8aeb2"); gr.addColorStop(0.5, "#d4d8da"); gr.addColorStop(1, "#8f959a"); c.fillStyle = gr; c.fillRect(x, 0, 16, CH); }
      const r2 = rnd(3); for (let i = 0; i < 60; i++) { c.fillStyle = "rgba(140,80,40,0.25)"; c.beginPath(); c.ellipse(r2() * CW, r2() * CH, 6 + 10 * r2(), 20 + 60 * r2(), 0, 0, 7); c.fill(); } });
    roof.wrapS = THREE.RepeatWrapping; roof.repeat.set(60, 1);
    const rm = new THREE.Mesh(new THREE.BoxGeometry(PLAT.x1 - PLAT.x0, 0.05, z1 - z0), new THREE.MeshStandardMaterial({ map: roof, roughness: 0.6, metalness: 0.3 })); rm.position.set(0, y + 0.03, (z0 + z1) / 2); rm.castShadow = true; rm.receiveShadow = true; g.add(rm);
    // the valance: a strip of painted boards with a zig-zag bottom edge along the front
    const val = canvasTex(1024, 128, (c, CW, CH) => { c.fillStyle = "#efe3c8"; c.beginPath(); c.moveTo(0, 0); c.lineTo(CW, 0); c.lineTo(CW, CH * 0.55);
      for (let x = CW; x >= 0; x -= 32) { c.lineTo(x - 16, CH); c.lineTo(x - 32, CH * 0.55); } c.closePath(); c.fill(); c.fillStyle = "#8e2f2a"; c.fillRect(0, CH * 0.12, CW, CH * 0.12); });
    val.wrapS = THREE.RepeatWrapping; val.repeat.set(40, 1);
    const vm = new THREE.Mesh(new THREE.PlaneGeometry(PLAT.x1 - PLAT.x0, 0.42), new THREE.MeshStandardMaterial({ map: val, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }));
    vm.position.set(0, y - 0.2, z0); vm.userData.noInk = true; vm.castShadow = true; g.add(vm); };
  canopy(CANOPY.z[1], CANOPY.z[0], 10.5, CANOPY.roof, CANOPY.xs);
  canopy(FAR.edge - 3.2, FAR.edge - 6.5, FAR.edge - 0.6, CANOPY.roof, CANOPY.xs.map((x) => x + 1.5));

  // tube lights under the near canopy (they glow at night); a hanging clock; the platform number
  for (const x of [-6, 0, 6]) { const tl = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.06), glow("#eafff4", 0.2)); tl.position.set(x, CANOPY.roof - 0.25, CANOPY.z[0] + 0.5); tl.userData.noInk = true; g.add(tl);
    const pl = new THREE.PointLight("#e4fff0", 0, 9, 1.2); pl.position.set(x, CANOPY.roof - 0.4, CANOPY.z[0] + 0.2); g.add(pl); lamps.push({ light: pl, day: 0, night: 3.2 });
    updaters.push((t, n) => { (tl.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + 2.4 * n; }); }
  { const ct = canvasTex(256, 256, (c) => { c.fillStyle = "#fbf6ea"; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.strokeStyle = "#1d1a18"; c.lineWidth = 12; c.stroke();
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; c.lineWidth = k % 3 ? 4 : 9; c.beginPath(); c.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); c.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); c.stroke(); }
      c.lineWidth = 9; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + 50, 128 - 30); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 - 10, 128 - 85); c.stroke(); });
    const cl = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.5 })); cl.position.set(-3.2, 2.75, CANOPY.z[1] + 0.2); g.add(cl);
    A.cyl(0.31, 0.1, mt("#2a2a2a", 0.4, 0.3), -3.2, 2.75, CANOPY.z[1] + 0.14, [Math.PI / 2, 0, 0], 32); A.box(0.04, 0.5, 0.04, iron, -3.2, 3.2, CANOPY.z[1] + 0.14, 0); }

  // ---------------- the station boards (yellow, black letters) and the platform number ----------------
  const board = (x: number, z: number, y: number, w: number, text: string, sub: string, ry = 0) => {
    const tx = signTex(w, 0.62, "#f5c518", "#141414", [[text, 0.62], [sub, 0.24]], { border: "#141414" });
    const p = plane(w, 0.62, tx, 0.6); p.position.set(x, y, z + 0.03); p.rotation.y = ry; g.add(p);
    A.box(w + 0.08, 0.7, 0.05, mt("#141414", 0.2), x, y, z, 0.01, [0, ry, 0]);
    for (const s of [-1, 1]) A.cyl(0.04, y, mt("#1d1d1d", 0.3, 0.2), x + s * (w / 2 - 0.1) * Math.cos(ry), y / 2, z - s * (w / 2 - 0.1) * Math.sin(ry), [0, 0, 0], 8); };
  board(-4.6, 0.9, 1.85, 2.3, "CHAIPUR JN.", "PLATFORM 1");
  board(5.5, FAR.edge - 1.4, 1.9, 2.3, "CHAIPUR JN.", "PLATFORM 2");
  { const nt = signTex(0.5, 0.5, "#123f8c", "#ffffff", [["1", 0.8]], { border: "#ffffff" }); const p = plane(0.42, 0.42, nt); p.position.set(3.2, 2.35, CANOPY.z[1] + 0.15); g.add(p); }

  // ---------------- benches, luggage, a drinking-water tap, a stack of parcels ----------------
  const bench = (x: number, z: number, ry: number) => A.at([x, 0, z], [0, ry, 0], 1, () => {
    for (const s of [-1, 1]) { A.box(0.06, 0.42, 0.42, iron, s * 0.7, 0.21, 0, 0.01); A.box(0.06, 0.45, 0.06, iron, s * 0.7, 0.65, -0.2, 0.01); }
    for (let k = 0; k < 3; k++) A.box(1.6, 0.04, 0.12, paintedWood({ base: "#a8743f", width: 0.12, metres: 1.6, grain: 0.5, seed: 40 + k }), 0, 0.44, -0.14 + k * 0.14, 0.01);
    for (let k = 0; k < 2; k++) A.box(1.6, 0.1, 0.03, paintedWood({ base: "#a8743f", width: 0.1, metres: 1.6, grain: 0.5, seed: 50 + k }), 0, 0.62 + k * 0.16, -0.22, 0.01); });
  bench(2.9, 0.9, 0); bench(-7.5, 1.2, 0); bench(-3.0, FAR.edge - 2.0, Math.PI); bench(9, FAR.edge - 2.0, Math.PI);
  // a tin trunk and a sack of parcels by the far bench; a blue water drum with a tap near the canopy pillar
  A.box(0.7, 0.36, 0.42, mt("#2f6db0", 0.3, 0.2), -8.6, 0.18, 0.9, 0.02); A.box(0.72, 0.05, 0.44, mt("#c8a33a", 0.5, 0.6), -8.6, 0.37, 0.9, 0.01);
  A.ball(0.32, mt("#c9b48a"), -9.2, 0.28, 1.5, [1, 0.85, 0.8]); A.ball(0.25, mt("#bba378"), -8.9, 0.22, 1.9, [1, 0.8, 0.9]);
  A.cyl(0.3, 0.75, mt("#2b74c9", 0.35), 4.4, 0.375, 1.3, [0, 0, 0], 22); A.cyl(0.31, 0.05, mt("#1f5aa0", 0.35), 4.4, 0.76, 1.3, [0, 0, 0], 22); A.cyl(0.025, 0.12, mt("#c0c4c8", 0.7, 0.8), 4.4, 0.25, 1.62, [Math.PI / 2, 0, 0], 8);

  // ---------------- B. THE CHAI STALL: a blue-green wooden counter with a painted front, four poles, a rusty tin roof, the sign ----------------
  { const { x0, x1, z0, z1, top, roof, back } = STALL, cx = (x0 + x1) / 2, w = x1 - x0, d = z1 - z0;
    const teal = paintedWood({ base: "#2f8f8a", width: 0.12, metres: 1.2, grain: 0.5, seed: 61 }), wood = paintedWood({ base: "#8a5a34", width: 0.14, metres: 1.4, grain: 0.7, seed: 62 });
    A.box(w, top - 0.05, d, teal, cx, (top - 0.05) / 2, (z0 + z1) / 2, 0.02);
    A.box(w + 0.08, 0.06, d + 0.1, wood, cx, top - 0.02, (z0 + z1) / 2 + 0.02, 0.015);                         // the counter top
    A.box(w + 0.02, 0.08, d + 0.02, mt("#d9a636", 0.2), cx, 0.04, (z0 + z1) / 2, 0.01);                         // painted skirting
    // the painted front panel: CHAI in big letters with a steaming glass
    const ft = canvasTex(1024, 352, (c, W, H) => { c.fillStyle = "#2f8f8a"; c.fillRect(0, 0, W, H); c.fillStyle = "#f6d24a"; c.fillRect(18, 18, W - 36, H - 36); c.fillStyle = "#c2372c"; c.fillRect(32, 32, W - 64, H - 64);
      c.fillStyle = "#fff4d6"; c.font = "900 190px Inter"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("CHAI", W * 0.42, H * 0.53);
      c.fillStyle = "#f6d24a"; c.font = "900 70px Inter"; c.fillText("₹10", W * 0.82, H * 0.72);
      c.strokeStyle = "#fff4d6"; c.lineWidth = 10; c.beginPath(); c.moveTo(W * 0.77, H * 0.25); c.lineTo(W * 0.79, H * 0.52); c.lineTo(W * 0.87, H * 0.52); c.lineTo(W * 0.89, H * 0.25); c.stroke();
      for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(W * (0.79 + k * 0.03), H * 0.2); c.bezierCurveTo(W * (0.77 + k * 0.03), H * 0.14, W * (0.81 + k * 0.03), H * 0.1, W * (0.79 + k * 0.03), H * 0.04); c.stroke(); } });
    const fp = plane(w - 0.16, (top - 0.2) * 0.86, ft, 0.6); fp.position.set(cx, top * 0.5, z1 + 0.012); g.add(fp);
    // poles and the tin roof (sloping back), with a red-and-yellow sign board on the front
    const pole = mt("#5d4a3a", 0.1); for (const [px, pz] of [[x0 + 0.04, z1 + 0.02], [x1 - 0.04, z1 + 0.02], [x0 + 0.04, back], [x1 - 0.04, back]]) A.box(0.06, roof, 0.06, pole, px, roof / 2, pz, 0.01);
    const tin = canvasTex(512, 256, (c, W, H) => { for (let x = 0; x < W; x += 20) { const gr = c.createLinearGradient(x, 0, x + 20, 0); gr.addColorStop(0, "#6f7a7f"); gr.addColorStop(0.5, "#aab4b8"); gr.addColorStop(1, "#5f696e"); c.fillStyle = gr; c.fillRect(x, 0, 20, H); }
      const r2 = rnd(19); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${150 + 40 * r2()},${70 + 30 * r2()},30,${0.25 + 0.3 * r2()})`; c.beginPath(); c.ellipse(r2() * W, r2() * H, 8 + 24 * r2(), 6 + 16 * r2(), r2() * 3, 0, 7); c.fill(); } });
    const rl = Math.hypot(z1 - back + 0.5, 0.25), ra = Math.atan2(0.25, z1 - back + 0.5);
    const rf = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.03, rl), new THREE.MeshStandardMaterial({ map: tin, roughness: 0.55, metalness: 0.35 })); rf.position.set(cx, roof + 0.12, (z1 + back) / 2 + 0.1); rf.rotation.x = ra; rf.castShadow = true; rf.receiveShadow = true; g.add(rf);
    const sg = signTex(2.2, 0.42, "#c2372c", "#fff4d6", [["RAJU CHAI CORNER", 0.7]], { border: "#f6d24a" });
    const sp = plane(w + 0.2, 0.42, sg, 0.6); sp.position.set(cx, roof + 0.45, z1 + 0.25); g.add(sp); A.box(w + 0.28, 0.48, 0.04, mt("#f6d24a"), cx, roof + 0.45, z1 + 0.22, 0.01);
    // under the roof: snack strips hanging at the back (bright packets), a garland of marigolds, the CLOTHESLINE along the front (Grandpa dries on it), the bulb (front left)
    A.box(w, 0.012, 0.012, mt("#333"), cx, roof - 0.05, back + 0.12, 0);
    const pk = ["#e8412f", "#f2b51e", "#2e9a4f", "#2a6fd6", "#e85aa0", "#f07a1f"];
    for (let k = 0; k < 7; k++) for (let j = 0; j < 4; j++) A.box(0.1, 0.13, 0.015, mt(pk[(k + j) % pk.length], 0.45), x0 + 0.3 + k * 0.1 + (k > 3 ? 0.75 : 0), roof - 0.14 - j * 0.14, back + 0.12 + 0.002 * j, 0.008, [0, 0, (j % 2 ? 0.08 : -0.08)]);
    A.cyl(0.004, w - 0.08, mt("#e8e0c8"), cx, LINE_Y, z1 + 0.02, [0, 0, Math.PI / 2], 6);
    for (let k = 0; k < 18; k++) { const u = k / 17, x = x0 + 0.1 + u * (w - 0.2), y = roof - 0.02 - 0.18 * Math.sin(u * Math.PI); A.ball(0.035, mt(k % 2 ? "#f29a1a" : "#f4c21c", 0.1), x, y, z1 + 0.04); }
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), glow("#fff1c2", 0.3)); bulb.position.set(...BULB.at); bulb.userData.noInk = true; g.add(bulb);
    A.cyl(0.03, 0.06, mt("#3a3a3a", 0.3), BULB.at[0], BULB.at[1] + 0.07, BULB.at[2], [0, 0, 0], 10); A.box(0.008, roof - BULB.at[1] - 0.08, 0.008, mt("#222"), BULB.at[0], (roof + BULB.at[1]) / 2 + 0.02, BULB.at[2], 0);
    const bl = new THREE.PointLight("#ffcf86", 0, 6, 1.3); bl.position.set(BULB.at[0] + 0.2, BULB.at[1] - 0.1, BULB.at[2] + 0.4); g.add(bl); lamps.push({ light: bl, day: 0, night: 5.5 });
    updaters.push((t, n) => { (bulb.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.3 + 3.2 * n; });
    // biscuit jars on a shelf at the back (round glass jars with red lids and coloured biscuits), a steel milk can, a sugar tin, stools
    A.box(w - 0.2, 0.04, 0.3, wood, cx, 1.18, back + 0.18, 0.01); for (const s of [-1, 1]) A.box(0.04, 0.32, 0.28, wood, cx + s * (w / 2 - 0.12), 1.02, back + 0.18, 0.01);
    const glass = new THREE.MeshStandardMaterial({ color: "#dff2f5", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.35 });
    const bisc = ["#d79a46", "#f2d07a", "#8a5530", "#e9b860"];
    for (let k = 0; k < 6; k++) { const x = x0 + 0.3 + k * 0.32, z = back + 0.18; A.cyl(0.1, 0.12, mt(bisc[k % 4], 0.1), x, 1.26, z, [0, 0, 0], 14); A.cyl(0.075, 0.04, mt("#d33a2c", 0.4), x, 1.42, z, [0, 0, 0], 14);
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.2, 18), glass); jar.position.set(x, 1.3, z); jar.userData.noInk = true; g.add(jar); }
    A.cyl(0.13, 0.42, mt("#c7ccd1", 0.75, 0.6), x1 - 0.25, 0.21, back + 0.25, [0, 0, 0], 18); A.cyl(0.07, 0.1, mt("#c7ccd1", 0.75, 0.6), x1 - 0.25, 0.47, back + 0.25, [0, 0, 0], 14);
    A.cyl(0.16, 0.42, mt("#8a5a34"), x0 + 0.35, 0.21, back + 0.35, [0, 0, 0], 12); A.cyl(0.17, 0.04, wood, x0 + 0.35, 0.44, back + 0.35, [0, 0, 0], 14);
    // the duckboard behind the counter (slats on two beams): the boy stands on it to reach the counter
    for (const bz of [BOARD.z0 + 0.06, BOARD.z1 - 0.06]) A.box(BOARD.x1 - BOARD.x0, BOARD.top - 0.04, 0.08, mt("#6b4a30"), (BOARD.x0 + BOARD.x1) / 2, (BOARD.top - 0.04) / 2, bz, 0.01);
    for (let k = 0; k < 6; k++) A.box(BOARD.x1 - BOARD.x0, 0.035, 0.07, mt(k % 2 ? "#a77a4c" : "#9b6f43"), (BOARD.x0 + BOARD.x1) / 2, BOARD.top - 0.018, BOARD.z0 + 0.04 + k * (BOARD.z1 - BOARD.z0 - 0.08) / 5, 0.008); }

  // ---------------- D. THE STATION BUILDING across the tracks: cream walls, maroon bands, arched doors, a clock gable; the footbridge ----------------
  { const z = FAR.z0 + 1.5, H = 5.2, x0 = -14, x1 = 16;
    const wallT = canvasTex(2048, 512, (c, CW, CH) => { c.fillStyle = "#efdcb0"; c.fillRect(0, 0, CW, CH); const r2 = rnd(31); for (let i = 0; i < 300; i++) { c.fillStyle = r2() > 0.5 ? "rgba(120,90,60,0.08)" : "rgba(255,255,240,0.1)"; c.beginPath(); c.ellipse(r2() * CW, r2() * CH, 20 + 60 * r2(), 10 + 40 * r2(), 0, 0, 7); c.fill(); }
      c.fillStyle = "#8e2f2a"; c.fillRect(0, CH * 0.08, CW, CH * 0.05); c.fillRect(0, CH * 0.92, CW, CH * 0.08);
      for (let k = 0; k < 15; k++) { const ax = (k + 0.5) / 15 * CW, aw = CW / 15 * 0.5; c.fillStyle = "#8e2f2a"; c.beginPath(); c.moveTo(ax - aw / 2 - 8, CH * 0.92); c.lineTo(ax - aw / 2 - 8, CH * 0.45); c.arc(ax, CH * 0.45, aw / 2 + 8, Math.PI, 0); c.lineTo(ax + aw / 2 + 8, CH * 0.92); c.fill();
        c.fillStyle = k % 4 === 1 ? "#5b3a2a" : "#2d3a44"; c.beginPath(); c.moveTo(ax - aw / 2, CH * 0.92); c.lineTo(ax - aw / 2, CH * 0.45); c.arc(ax, CH * 0.45, aw / 2, Math.PI, 0); c.lineTo(ax + aw / 2, CH * 0.92); c.fill(); } });
    const bw = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, H, 2), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 })); bw.position.set((x0 + x1) / 2, H / 2, z - 1); bw.receiveShadow = true; bw.castShadow = true; g.add(bw);
    A.box(x1 - x0 + 0.6, 0.3, 2.4, mt("#8e2f2a", 0.1), (x0 + x1) / 2, H + 0.1, z - 1, 0.03);
    // the clock gable in the middle
    const gx = 1.0; A.box(3.2, 2.4, 1.6, mt("#efdcb0"), gx, H + 1.2, z - 1.1, 0.03); const tri = new THREE.Shape([new THREE.Vector2(-1.9, 0), new THREE.Vector2(1.9, 0), new THREE.Vector2(0, 1.2)]);
    A.put(new THREE.ExtrudeGeometry(tri, { depth: 1.8, bevelEnabled: false }), mt("#8e2f2a", 0.1), [gx, H + 2.4, z - 2.0]);
    const ct = canvasTex(256, 256, (c) => { c.fillStyle = "#fbf6ea"; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.strokeStyle = "#1d1a18"; c.lineWidth = 10; c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(128, 128); c.lineTo(178, 98); c.stroke(); c.beginPath(); c.moveTo(128, 128); c.lineTo(118, 44); c.stroke(); });
    const cl = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.5 })); cl.position.set(gx, H + 1.3, z - 0.28); g.add(cl);
    const nm = signTex(5.6, 0.7, "#f5c518", "#141414", [["CHAIPUR JUNCTION", 0.8]], { border: "#141414" }); const np = plane(5.6, 0.7, nm, 0.6); np.position.set(gx, H - 0.75, z + 0.02); g.add(np);
    // the footbridge: a steel truss over the tracks at x = 9, with stairs down to both platforms
    const fb = mt("#4a5d6e", 0.3, 0.3), bx = 10.5, by = 5.0;
    A.box(1.8, 0.16, Math.abs(FAR.z0 - 2), fb, bx, by, (FAR.z0 + 2) / 2 - 1, 0.01); for (const s of [-1, 1]) { A.box(0.06, 1.0, Math.abs(FAR.z0 - 2), fb, bx + s * 0.9, by + 0.55, (FAR.z0 + 2) / 2 - 1, 0); A.box(0.08, 0.08, Math.abs(FAR.z0 - 2), fb, bx + s * 0.9, by + 1.05, (FAR.z0 + 2) / 2 - 1, 0);
      for (let zz = FAR.z0 + 0.5; zz < 1.5; zz += 0.8) A.box(0.05, 1.0, 0.05, fb, bx + s * 0.9, by + 0.55, zz - 0.5, 0, [0.6, 0, 0]); }
    A.box(1.8, 0.1, 2.0, fb, bx, by - 0.02, 2.0, 0.01); const sl = Math.hypot(by, 5.5), sa = Math.atan2(by, 5.5);
    A.box(1.5, 0.12, sl, mt("#9aa3aa", 0.2), bx, by / 2, 2.0 + 2.75 + 1.0, 0.01, [sa, 0, 0]); for (const s of [-1, 1]) A.box(0.05, 0.9, sl, fb, bx + s * 0.75, by / 2 + 0.45, 2.0 + 2.75 + 1.0, 0, [sa, 0, 0]);
    for (const x of [bx - 0.9, bx + 0.9]) for (const zz of [FAR.edge - 0.6, PLAT.edge + 0.4]) A.cyl(0.09, by, fb, x, by / 2 - (zz < PLAT.edge ? 0 : 0), zz, [0, 0, 0], 10); }

  // ---------------- E. behind the station: trees, a water tank on legs, low town buildings, wires ----------------
  { const T = new Builder(), R2 = rnd(47);
    for (const [x, z, h] of [[-20, -17, 7], [-12, -19, 8], [-3, -18, 7.5], [6, -19, 8.5], [14, -17, 7], [22, -18, 8], [-26, -14, 6.5], [27, -13, 6.5], [-17, 8, 6], [18, 9, 6.5]] as V3[]) tree(T, x + (R2() - 0.5), z, h * (0.9 + 0.2 * R2()), R2);
    g.add(T.done());
    const tx = -10; for (const s of [-1, 1]) for (const s2 of [-1, 1]) A.box(0.18, 9, 0.18, mt("#9a9388"), tx + s * 1.2, 4.5, -21 + s2 * 1.2, 0.01); A.cyl(2.0, 2.2, mt("#d8d0c0", 0.1), tx, 10.1, -21, [0, 0, 0], 24); A.cyl(2.05, 0.2, mt("#8e2f2a"), tx, 11.2, -21, [0, 0, 0], 24);
    const town = ["#e7b5a0", "#b8d4e6", "#f0d78a", "#d9e6c4", "#e8c1d6", "#f2efe6"];
    for (let k = 0; k < 14; k++) { const x = -32 + k * 4.8 + R2() * 1.2, h = 4 + R2() * 6, w = 3 + R2() * 1.6; A.box(w, h, 3, mt(town[k % town.length], 0.05), x, h / 2, -26 - R2() * 4, 0.05);
      for (let j = 0; j < Math.floor(h / 1.6); j++) A.box(w * 0.6, 0.5, 0.05, mt("#4b5866", 0.3), x, 1.2 + j * 1.6, -24.4 - R2() * 0.01, 0.01); }
    // overhead wires above the track (catenary posts every 15 m)
    for (const x of [-27, -12, 3.5, 18, 33]) { A.box(0.22, 7.2, 0.22, mt("#8e969c", 0.3, 0.4), x, 3.6 - drop / 2, FAR.edge + 0.3, 0.01); A.box(0.1, 0.1, 2.4, mt("#8e969c", 0.3, 0.4), x, 6.2, TRACK.z - 0.2, 0.01); }
    A.box(PLAT.x1 - PLAT.x0, 0.02, 0.02, mt("#3a3a3a"), 0, 5.85, TRACK.z, 0); A.box(PLAT.x1 - PLAT.x0, 0.015, 0.015, mt("#3a3a3a"), 0, 6.15, TRACK.z, 0);
    // the ground beyond both platforms (dusty earth) so the horizon is closed
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: "#c2ab86", roughness: 1 })); gm.rotation.x = -Math.PI / 2; gm.position.set(0, -0.02, -110 + FAR.z0); gm.userData.noInk = true; g.add(gm);
    const gn = gm.clone(); gn.position.set(0, -0.02, PLAT.z1 + 100); g.add(gn); }

  g.add(A.done());
  return { g, lamps, update: (t: number, night: number) => { updaters.forEach((u) => u(t, night)); for (const l of lamps) l.light.intensity = l.day + (l.night - l.day) * night; } };
};
