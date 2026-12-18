// Chicken short · THE SET: a small farm yard. Metres; ground y = 0.
//   const Fm = buildFarm();  root.add(Fm.g);  every frame:  Fm.update(t, night)
// Corners (each dressed for the camera): A the chicken RUN (packed earth, straw) with the red HEN HOUSE and its three nest boxes ·
// B the HIGH ROOST (bar on two posts, a ladder) · C the wire FENCE on the farmhouse side, with a dug hollow under it ·
// D the FIRE PIT (stone ring, logs, tripod) · E the back of the white FARMHOUSE (door, kitchen window, lamp) · F barn, trees, hills.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood } from "../../kit/painted_wood";
import { mt, glow } from "../germiest_kitchen/props";
import { GROUND, RUN, COOP, NEST, NEST_Z, ROOST, PIT, HOUSE, BARN, type V3 } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const canvasTex = (W: number, H: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void, srgb = true) => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d")!, W, H);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };

export type Farm = { g: THREE.Group; lamps: { light: THREE.PointLight; day: number; night: number }[]; fire: THREE.Group; update: (t: number, night: number) => void };

/** a round leafy tree (trunk + 3-5 green balls) */
const tree = (A: Builder, x: number, z: number, h: number, R: () => number) => {
  const trunk = mt("#6b4a33"), greens = ["#4f9a3c", "#5aa845", "#468c37"];
  A.cyl(0.12 * h / 4, h * 0.5, trunk, x, h * 0.25, z, [0, 0, 0], 8, 0.08 * h / 4);
  for (let i = 0; i < 4; i++) { const a = R() * 6.28, rr = h * (0.16 + 0.08 * R()); A.ball(rr, mt(greens[i % 3], 0.05), x + Math.cos(a) * h * 0.13, h * (0.62 + 0.12 * R()), z + Math.sin(a) * h * 0.1, [1, 0.9, 1]); }
  A.ball(h * 0.22, mt(greens[1], 0.05), x, h * 0.78, z, [1, 0.85, 1]);
};

export const buildFarm = (): Farm => {
  const g = new THREE.Group(), A = new Builder(), R = rnd(17), updaters: ((t: number, n: number) => void)[] = [];
  const lamps: Farm["lamps"] = [];

  // ---------------- the GROUND: grass outside, packed earth inside the run, a worn path to the farmhouse ----------------
  { const W = GROUND.x1 - GROUND.x0, D = GROUND.z1 - GROUND.z0, geo = new THREE.PlaneGeometry(W, D, 160, 150); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position as THREE.BufferAttribute, cx = (GROUND.x0 + GROUND.x1) / 2, cz = (GROUND.z0 + GROUND.z1) / 2;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz, inRun = x > RUN.x0 && x < RUN.x1 && z > RUN.z0 && z < RUN.z1;
      let y = inRun ? 0.008 * Math.sin(x * 3 + z * 2) : 0.03 * Math.sin(x * 0.9 + z * 0.6) + 0.025 * Math.sin(x * 0.4 - z * 1.3);
      if (z < -14) y += 0.9 * ((-14 - z) / 16) ** 2 * (1 + 0.5 * Math.sin(x * 0.15));   // rolling fields rise far back
      // the hollow the fox digs under the fence
      y -= 0.12 * Math.exp(-(((x - RUN.x1) / 0.3) ** 2 + ((z + 0.5) / 0.35) ** 2));
      p.setY(i, y); }
    geo.computeVertexNormals();
    const tex = canvasTex(2048, 2048, (c, CW, CH) => { const sx = CW / W, sz = CH / D, X = (x: number) => (x - GROUND.x0) * sx, Z = (z: number) => (z - GROUND.z0) * sz, r2 = rnd(5);
      c.fillStyle = "#79b04a"; c.fillRect(0, 0, CW, CH);
      for (let i = 0; i < 1400; i++) { c.fillStyle = r2() > 0.5 ? "rgba(70,130,50,0.35)" : "rgba(150,200,90,0.3)"; c.beginPath(); c.ellipse(r2() * CW, r2() * CH, 8 + 30 * r2(), 5 + 14 * r2(), r2() * 3, 0, 7); c.fill(); }
      for (let i = 0; i < 6000; i++) { c.strokeStyle = r2() > 0.5 ? "rgba(60,120,40,0.55)" : "rgba(170,215,100,0.55)"; c.lineWidth = 1.5; const x = r2() * CW, y = r2() * CH; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r2() - 0.5) * 4, y - 6 - 6 * r2()); c.stroke(); }
      // the run: warm packed earth with straw bits, scratch marks and little stones
      c.fillStyle = "#c79a64"; c.beginPath(); c.roundRect(X(RUN.x0), Z(RUN.z0), (RUN.x1 - RUN.x0) * sx, (RUN.z1 - RUN.z0) * sz, 0.4 * sx); c.fill();
      for (let i = 0; i < 700; i++) { c.fillStyle = r2() > 0.5 ? "rgba(150,105,60,0.35)" : "rgba(225,190,130,0.35)"; c.beginPath(); c.ellipse(X(RUN.x0 + r2() * (RUN.x1 - RUN.x0)), Z(RUN.z0 + r2() * (RUN.z1 - RUN.z0)), 6 + 22 * r2(), 4 + 10 * r2(), r2() * 3, 0, 7); c.fill(); }
      for (let i = 0; i < 900; i++) { c.strokeStyle = r2() > 0.4 ? "rgba(242,210,110,0.9)" : "rgba(205,165,80,0.9)"; c.lineWidth = 2; const x = X(RUN.x0 + r2() * (RUN.x1 - RUN.x0)), y = Z(RUN.z0 + r2() * (RUN.z1 - RUN.z0)), a = r2() * 6.28, l = 6 + 10 * r2(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
      for (let i = 0; i < 60; i++) { const x = X(RUN.x0 + 0.3 + r2() * (RUN.x1 - RUN.x0 - 0.6)), y = Z(RUN.z0 + 0.3 + r2() * (RUN.z1 - RUN.z0 - 0.6)), a = r2() * 6.28; c.strokeStyle = "rgba(120,80,45,0.5)"; c.lineWidth = 2;
        for (const d of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + d) * 9, y + Math.sin(a + d) * 9); c.stroke(); } }   // little chicken footprints
      for (let i = 0; i < 160; i++) { c.fillStyle = r2() > 0.5 ? "#a89c8c" : "#8f8577"; c.beginPath(); c.ellipse(X(RUN.x0 + r2() * (RUN.x1 - RUN.x0)), Z(RUN.z0 + r2() * (RUN.z1 - RUN.z0)), 3 + 4 * r2(), 2 + 3 * r2(), r2() * 3, 0, 7); c.fill(); }
      // the worn dirt path from the farmhouse door to the fire pit
      c.strokeStyle = "rgba(190,150,95,0.9)"; c.lineWidth = 1.1 * sx; c.lineCap = "round"; c.beginPath(); c.moveTo(X(8.2), Z(HOUSE.z + 0.6)); c.bezierCurveTo(X(7.2), Z(-3), X(5.8), Z(-1.8), X(PIT.at[0] + 0.4), Z(PIT.at[2])); c.stroke();
      c.fillStyle = "rgba(150,120,85,0.8)"; c.beginPath(); c.ellipse(X(PIT.at[0]), Z(PIT.at[2]), 1.3 * sx, 1.2 * sz, 0, 0, 7); c.fill(); });
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 });
    const ground = new THREE.Mesh(geo, m); ground.position.set(cx, 0, cz); ground.receiveShadow = true; ground.userData.noInk = true; g.add(ground); }

  // ---------------- A. THE HEN HOUSE: red boards on four stilts, white trim, a dark shingle roof, a ramp; three nest boxes on the front ----------------
  const red = paintedWood({ base: "#c8412f", width: 0.14, metres: 1.4, grain: 0.6, seed: 4 }), white = mt("#f4eee2", 0.3), roof = mt("#4a3a3c", 0.15), post = mt("#7a5638");
  { const { x0, x1, z0, z1, floor: F0, wall: W1, ridge } = COOP, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    for (const [x, z] of [[x0 + 0.08, z0 + 0.08], [x1 - 0.08, z0 + 0.08], [x0 + 0.08, z1 - 0.08], [x1 - 0.08, z1 - 0.08]]) A.box(0.12, F0, 0.12, post, x, F0 / 2, z, 0.015);
    A.box(w, 0.08, d, mt("#8a5f3c"), cx, F0 + 0.04, cz, 0.01);                                   // floor
    A.box(w, W1 - F0, 0.06, red, cx, (F0 + W1) / 2, z0 + 0.03, 0.01); A.box(w, W1 - F0, 0.06, red, cx, (F0 + W1) / 2, z1 - 0.03, 0.01);
    for (const s of [-1, 1]) { const x = s < 0 ? x0 + 0.03 : x1 - 0.03; A.box(0.06, W1 - F0, d, red, x, (F0 + W1) / 2, cz, 0.01);
      // the gable: a triangle of boards
      const tri = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, ridge - W1)]), ge = new THREE.ExtrudeGeometry(tri, { depth: 0.06, bevelEnabled: false }); ge.rotateY(Math.PI / 2); A.put(ge, red, [x - 0.03, W1, cz]); }
    // white trim on the corners and along the eaves
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) A.box(0.09, W1 - F0 + 0.05, 0.09, white, x, (F0 + W1) / 2, z, 0.015);
    A.box(w + 0.1, 0.08, 0.09, white, cx, W1, z1, 0.015); A.box(w + 0.1, 0.08, 0.09, white, cx, F0 + 0.06, z1 + 0.01, 0.015);
    // roof: two slopes with shingle rows, overhanging
    const half = Math.hypot(d / 2 + 0.25, ridge - W1), ang = Math.atan2(ridge - W1, d / 2 + 0.25);
    for (const s of [-1, 1]) { A.box(w + 0.45, 0.07, half, roof, cx, (W1 + ridge) / 2 - 0.02, cz + s * (d / 4 + 0.12), 0.01, [s * ang, 0, 0]);
      for (let k = 1; k < 5; k++) { const u = k / 5, y = ridge - (ridge - W1 + 0.04) * u, z = cz + s * (d / 2 + 0.25) * u; A.box(w + 0.47, 0.025, 0.05, mt("#3b2e31", 0.1), cx, y + 0.04, z, 0.008, [s * ang, 0, 0]); } }
    A.box(w + 0.5, 0.09, 0.12, mt("#3b2e31"), cx, ridge + 0.03, cz, 0.03);
    // a small window with a cross bar (wire behind), on the right side; a hen door with a ramp on the right
    A.box(0.04, 0.36, 0.42, white, x1 + 0.01, 1.15, cz - 0.1, 0.01); A.box(0.03, 0.3, 0.36, mt("#3a2a26"), x1 + 0.015, 1.15, cz - 0.1, 0.0);
    A.box(0.045, 0.3, 0.04, white, x1 + 0.025, 1.15, cz - 0.1, 0.005); A.box(0.045, 0.04, 0.36, white, x1 + 0.025, 1.15, cz - 0.1, 0.005);
    A.box(0.03, 0.34, 0.28, mt("#2b1f1c"), x1 + 0.015, F0 + 0.2, cz + 0.35, 0.0);              // the dark hen door
    const rl = Math.hypot(0.9, F0), ra = Math.atan2(F0, 0.9);
    A.box(rl, 0.035, 0.3, mt("#a07650"), x1 + 0.45, F0 / 2, cz + 0.35, 0.01, [0, 0, -ra]);
    for (let k = 1; k < 6; k++) A.box(0.025, 0.03, 0.3, mt("#7a5638"), x1 + 0.9 * k / 6 - 0.02, F0 * (1 - k / 6) + 0.035, cz + 0.35, 0.005);
    // a sign over the nest boxes
    { const t = canvasTex(512, 128, (c, W2, H2) => { c.fillStyle = "#f4eee2"; c.beginPath(); c.roundRect(4, 4, W2 - 8, H2 - 8, 20); c.fill(); c.strokeStyle = "#3a2a26"; c.lineWidth = 8; c.stroke();
        c.fillStyle = "#c8412f"; c.font = "bold 78px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("EGGS", W2 / 2, H2 / 2 + 4); });
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.15), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); s.position.set(cx, NEST.y + NEST.h + 0.2, z1 + 0.01); g.add(s); }
    // the NEST BOXES: a row of three open boxes sticking out of the front wall, straw in each, a lip at the front
    const nestWood = paintedWood({ base: "#d9a768", width: 0.12, metres: 1, grain: 0.8, seed: 9 }), y0 = NEST.y, nx0 = NEST.xs[0] - NEST.w / 2 - 0.03, nx1 = NEST.xs[2] + NEST.w / 2 + 0.03;
    A.box(nx1 - nx0, 0.05, NEST.d, nestWood, (nx0 + nx1) / 2, y0 - 0.025, NEST_Z, 0.01);                       // floor
    A.box(nx1 - nx0, 0.05, NEST.d + 0.06, nestWood, (nx0 + nx1) / 2, y0 + NEST.h + 0.025, NEST_Z + 0.02, 0.01, [0.12, 0, 0]);   // sloping top
    for (let i = 0; i <= 3; i++) { const x = i === 0 ? nx0 + 0.02 : i === 3 ? nx1 - 0.02 : (NEST.xs[i - 1] + NEST.xs[i]) / 2; A.box(0.04, NEST.h, NEST.d, nestWood, x, y0 + NEST.h / 2, NEST_Z, 0.008); }
    A.box(nx1 - nx0, 0.09, 0.04, nestWood, (nx0 + nx1) / 2, y0 + 0.045, NEST_Z + NEST.d / 2 - 0.02, 0.01);           // front lip
    for (const [x0b, x1b] of [[nx0 + 0.04, nx0 + 0.12], [nx1 - 0.12, nx1 - 0.04]]) A.box(0.05, y0 - 0.02, 0.05, post, (x0b + x1b) / 2, (y0 - 0.02) / 2, NEST_Z + NEST.d / 2 - 0.05, 0.01);   // legs under the front
    const straw = [mt("#f2cd62", 0.1), mt("#e0b347", 0.1), mt("#f7dc84", 0.1)];
    for (const nx of NEST.xs) { A.ball(0.19, straw[0], nx, y0 + 0.02, NEST_Z + 0.02, [1.05, 0.35, 0.9]);
      for (let k = 0; k < 22; k++) { const a = R() * 6.28, rr = 0.1 + 0.1 * R(); A.cyl(0.006, 0.15, straw[k % 3], nx + Math.cos(a) * rr, y0 + 0.07, NEST_Z + 0.02 + Math.sin(a) * rr * 0.8, [R() * 2 - 1, R() * 3, R() * 2 - 1], 4); } } }

  // ---------------- B. THE HIGH ROOST: two posts, a round bar, a little ladder; a feeder and a water dish under it ----------------
  { const { x0, x1, z, y } = ROOST, wood = mt("#8a6440", 0.1);
    for (const x of [x0, x1]) A.box(0.1, y + 0.12, 0.1, wood, x, (y + 0.12) / 2, z, 0.015);
    A.cyl(0.045, x1 - x0 + 0.3, mt("#9a7249", 0.15), (x0 + x1) / 2, y, z, [0, 0, Math.PI / 2], 12);
    A.cyl(0.035, x1 - x0 - 0.2, mt("#9a7249", 0.15), (x0 + x1) / 2, y * 0.55, z - 0.05, [0, 0, Math.PI / 2], 10);   // a lower bar
    // ladder: two rails from the ground in front up to the bar, with rungs
    const lz0 = z + 1.0, lx = (x0 + x1) / 2 + 0.5, L = Math.hypot(1.0, y), la = Math.atan2(1.0, y);
    for (const s of [-1, 1]) A.box(0.05, L, 0.05, wood, lx + s * 0.2, y / 2, (z + lz0) / 2, 0.01, [la, 0, 0]);
    for (let k = 1; k < 6; k++) { const u = k / 6; A.cyl(0.02, 0.44, wood, lx, y * u, lz0 - 1.0 * u, [0, 0, Math.PI / 2], 8); }
    // a red feeder (cone roof, tray) and a steel water dish
    const fx = 2.6, fz = -3.05; A.cyl(0.09, 0.35, mt("#d23b2e", 0.5), fx, 0.27, fz, [0, 0, 0], 16); A.cyl(0.24, 0.05, mt("#d23b2e", 0.5), fx, 0.05, fz, [0, 0, 0], 20); A.cyl(0.0, 0.1, mt("#b33124", 0.5), fx, 0.5, fz, [0, 0, 0], 16, 0.14);
    A.cyl(0.2, 0.06, mt("#b8c2cc", 0.8, 0.5), -2.45, 0.03, -0.55, [0, 0, 0], 20); const water = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), new THREE.MeshStandardMaterial({ color: "#8ab8d8", roughness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.set(-2.45, 0.055, -0.55); water.userData.noInk = true; g.add(water);
    // hay bales in the corner of the run
    const hay = mt("#e3bf5c", 0.05); A.box(0.9, 0.42, 0.5, hay, -3.4, 0.21, -2.2, 0.06, [0, 0.4, 0]); A.box(0.9, 0.42, 0.5, hay, -3.2, 0.63, -2.4, 0.06, [0, 0.2, 0]); A.box(0.9, 0.42, 0.5, hay, -3.0, 0.21, -1.4, 0.06, [0, -0.3, 0]);
    for (const [hx, hz, hy] of [[-3.4, -2.2, 0.21], [-3.2, -2.4, 0.63], [-3.0, -1.4, 0.21]]) for (const s of [-0.12, 0.12]) A.box(0.92, 0.43, 0.02, mt("#a5763c"), hx + s * 0.2, hy, hz + s, 0.005, [0, 0.4 * (hz < -2 ? 1 : -0.75), 0]); }

  // ---------------- C. THE RUN FENCE: posts, a top rail and chicken wire on three sides; a gap under the wire at the hollow ----------------
  { const wireTex = canvasTex(256, 256, (c, W2, H2) => { c.clearRect(0, 0, W2, H2); c.strokeStyle = "rgba(205,212,220,1)"; c.lineWidth = 3; const s = 32, h = s * 0.866;
      for (let j = -1; j < 10; j++) for (let i = -1; i < 10; i++) { const x = i * s + (j % 2 ? s / 2 : 0), y = j * h; c.beginPath(); for (let k = 0; k < 7; k++) { const a = Math.PI / 6 + k * Math.PI / 3; const px = x + Math.cos(a) * s * 0.55, py = y + Math.sin(a) * s * 0.55; if (k) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); } }, true);
    wireTex.wrapS = wireTex.wrapT = THREE.RepeatWrapping;
    const wireMat = (len: number) => { const t = wireTex.clone(); t.needsUpdate = true; t.repeat.set(len / 0.22, 1.05 / 0.22); return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.4, metalness: 0.4 }); };
    const fpost = mt("#8a6a4a", 0.05), H = 1.15;
    const side = (a: [number, number], b: [number, number], gap?: [number, number]) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 1.3), ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
      for (let i = 0; i <= n; i++) { const u = i / n; A.box(0.09, H + 0.12, 0.09, fpost, a[0] + (b[0] - a[0]) * u, (H + 0.12) / 2, a[1] + (b[1] - a[1]) * u, 0.015); }
      A.box(0.06, 0.06, L, fpost, (a[0] + b[0]) / 2, H + 0.06, (a[1] + b[1]) / 2, 0.01, [0, ang, 0]);
      const segs: [number, number][] = gap ? [[0, gap[0]], [gap[1], L]] : [[0, L]];
      for (const [s0, s1] of segs) { const l = s1 - s0, mid = (s0 + s1) / 2 / L, w = new THREE.Mesh(new THREE.PlaneGeometry(l, H - 0.06), wireMat(l));
        w.position.set(a[0] + (b[0] - a[0]) * mid, 0.06 + (H - 0.06) / 2, a[1] + (b[1] - a[1]) * mid); w.rotation.y = ang + Math.PI / 2; w.userData.noInk = true; w.castShadow = false; g.add(w); }
      if (gap) { const l = gap[1] - gap[0], mid = (gap[0] + gap[1]) / 2 / L, w = new THREE.Mesh(new THREE.PlaneGeometry(l, H - 0.2), wireMat(l));   // the bent-up wire over the hollow
        w.position.set(a[0] + (b[0] - a[0]) * mid, 0.2 + (H - 0.2) / 2, a[1] + (b[1] - a[1]) * mid); w.rotation.y = ang + Math.PI / 2; w.userData.noInk = true; g.add(w); } };
    side([RUN.x0, RUN.z0], [RUN.x1, RUN.z0]); side([RUN.x0, RUN.z0], [RUN.x0, RUN.z1]);
    const z0 = RUN.z0, holeAt = -0.5 - z0; side([RUN.x1, RUN.z0], [RUN.x1, RUN.z1], [holeAt - 0.32, holeAt + 0.32]);
    // loose dirt heaped at the hollow
    for (let k = 0; k < 4; k++) A.ball(0.16 + 0.06 * R(), mt("#a58360"), RUN.x1 + (k % 2 ? 0.42 : -0.42) + (R() - 0.5) * 0.1, -0.08, -0.5 + (k < 2 ? -0.22 : 0.22), [1.3, 0.35, 1]); }

  // ---------------- D. THE FIRE PIT: a ring of stones, logs, a tripod of three poles with a hook chain ----------------
  const fire = new THREE.Group();
  { const [px, , pz] = PIT.at, stone = [mt("#8d8a86", 0.1), mt("#a6a29b", 0.1), mt("#77736f", 0.1)];
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28; A.ball(0.12 + 0.03 * R(), stone[k % 3], px + Math.cos(a) * PIT.r, 0.06, pz + Math.sin(a) * PIT.r, [1.2, 0.75, 1]); }
    const log = mt("#5a3d28"), charred = mt("#2d2422");
    for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.4; A.cyl(0.045, 0.5, k % 2 ? log : charred, px + Math.cos(a) * 0.1, 0.08, pz + Math.sin(a) * 0.1, [Math.PI / 2 - 0.25, a, 0], 8); }
    const tp = mt("#3d2e26", 0.1), T = PIT.tripod;
    for (let k = 0; k < 3; k++) { const a = k / 3 * 6.28 + 0.5, fx = px + Math.cos(a) * 0.75, fz = pz + Math.sin(a) * 0.75, L = Math.hypot(0.75, T), dir = new THREE.Vector3(px - fx, T, pz - fz).normalize();
      const geo = new THREE.CylinderGeometry(0.025, 0.035, L, 8), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), e = new THREE.Euler().setFromQuaternion(q);
      A.put(geo, tp, [(px + fx) / 2, T / 2, (pz + fz) / 2], [e.x, e.y, e.z]); }
    A.cyl(0.06, 0.1, mt("#2a2422", 0.3), px, T, pz, [0, 0, 0], 10);
    // a log bench and a stack of firewood beside the pit
    A.cyl(0.16, 1.2, mt("#7a5638"), px + 0.3, 0.16, pz + 1.25, [0, 0, Math.PI / 2], 12); for (let k = 0; k < 5; k++) A.cyl(0.07, 0.55, k % 2 ? log : mt("#6b4a33"), px + 1.25, 0.07 + Math.floor(k / 3) * 0.13, pz - 0.5 + (k % 3) * 0.15 + (k > 2 ? 0.07 : 0), [Math.PI / 2, 0, 0], 8);
    fire.position.set(px, 0.1, pz); g.add(fire); }

  // ---------------- E. THE BACK OF THE FARMHOUSE: white boards, a red door, a kitchen window (warm at night), a porch lamp ----------------
  { const { x0, x1, z, eave, ridge } = HOUSE, boards = paintedWood({ base: "#f1ece2", width: 0.2, metres: 2, grain: 0.3, seed: 21 }), trim = mt("#b5352a", 0.3), cx = (x0 + x1) / 2;
    A.box(x1 - x0, eave, 0.25, boards, cx, eave / 2, z, 0.02);
    const tri = new THREE.Shape([new THREE.Vector2(-(x1 - x0) / 2 - 0.4, 0), new THREE.Vector2((x1 - x0) / 2 + 0.4, 0), new THREE.Vector2(0, ridge - eave)]);
    const roofG = new THREE.ExtrudeGeometry(tri, { depth: 0.25, bevelEnabled: false }); A.put(roofG, mt("#4a3a3c", 0.15), [cx, eave, z - 0.25]);
    A.box(x1 - x0 + 0.8, 0.12, 0.6, mt("#3b2e31"), cx, eave + 0.02, z + 0.2, 0.02);
    // door with steps and a little porch roof
    const dx = 8.2; A.box(0.9, 2.0, 0.06, trim, dx, 1.0, z + 0.14, 0.02); A.box(1.05, 0.08, 0.1, mt("#f4eee2"), dx, 2.05, z + 0.15, 0.01); A.ball(0.035, mt("#e2b84a", 0.8, 0.6), dx + 0.32, 1.0, z + 0.2);
    A.box(1.3, 0.12, 0.6, mt("#9b8b78"), dx, 0.06, z + 0.4, 0.02); A.box(1.3, 0.12, 0.35, mt("#9b8b78"), dx, 0.18, z + 0.28, 0.02);
    A.box(1.6, 0.06, 0.8, mt("#4a3a3c"), dx, 2.35, z + 0.5, 0.01, [0.25, 0, 0]); for (const s of [-1, 1]) A.box(0.07, 2.3, 0.07, mt("#f4eee2"), dx + s * 0.7, 1.15, z + 0.85, 0.01);
    // kitchen window with checked curtains (glows at night)
    const wx = 10.4, wy = 1.55; const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.95), glow("#ffcf86", 0)); win.position.set(wx, wy, z + 0.13); win.userData.noInk = true; g.add(win);
    A.box(1.34, 1.08, 0.05, mt("#f4eee2"), wx, wy, z + 0.12, 0.02); A.box(0.05, 0.95, 0.04, mt("#f4eee2"), wx, wy, z + 0.16, 0.01); A.box(1.2, 0.05, 0.04, mt("#f4eee2"), wx, wy, z + 0.16, 0.01);
    A.box(1.45, 0.07, 0.16, mt("#f4eee2"), wx, wy - 0.55, z + 0.18, 0.02);
    for (const s of [-1, 1]) A.box(0.3, 0.9, 0.03, mt("#e05a4a", 0.1), wx + s * 0.48, wy + 0.02, z + 0.17, 0.01);
    A.box(0.5, 0.22, 0.2, mt("#b5352a", 0.2), wx, wy - 0.7, z + 0.28, 0.02); for (let k = 0; k < 3; k++) A.ball(0.07, mt(["#f2c230", "#e8423a", "#f4f1e8"][k], 0.2), wx - 0.15 + k * 0.15, wy - 0.55, z + 0.3);   // window box with flowers
    // porch lamp
    const lb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.12), glow("#ffd08a", 0.3)); lb.position.set(dx + 0.75, 1.95, z + 0.25); lb.userData.noInk = true; g.add(lb);
    const pl = new THREE.PointLight("#ffb866", 0, 7, 1.3); pl.position.set(dx + 0.7, 1.9, z + 0.6); g.add(pl); lamps.push({ light: pl, day: 0, night: 5 });
    const kl = new THREE.PointLight("#ffbf70", 0, 6, 1.3); kl.position.set(wx, wy, z + 0.9); g.add(kl); lamps.push({ light: kl, day: 0, night: 3.5 });
    updaters.push((t, n) => { (win.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.3 * n; (win.material as THREE.MeshStandardMaterial).color.set(n > 0.5 ? "#ffcf86" : "#6f8796"); (lb.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + 2.6 * n; });
    // milk cans and a washtub by the wall
    for (const [mx, mz] of [[6.4, z + 0.45], [6.75, z + 0.4]]) { A.cyl(0.13, 0.42, mt("#c5ccd4", 0.8, 0.5), mx, 0.21, mz, [0, 0, 0], 16); A.cyl(0.08, 0.1, mt("#c5ccd4", 0.8, 0.5), mx, 0.47, mz, [0, 0, 0], 14); }
    A.cyl(0.38, 0.3, mt("#9aa6b2", 0.7, 0.5), 12.4, 0.15, z + 0.6, [0, 0, 0], 22, 0.42); }

  // ---------------- F. THE BARN, a silo, trees, a far rail fence, haystacks and hills ----------------
  { const barnRed = paintedWood({ base: "#b8352a", width: 0.22, metres: 2.4, grain: 0.4, seed: 31, vertical: true }), [bx, , bz] = BARN, bw = 6, bh = 3.6, bd = 5;
    A.box(bw, bh, bd, barnRed, bx, bh / 2, bz, 0.03);
    const sh = new THREE.Shape([new THREE.Vector2(-bw / 2 - 0.3, 0), new THREE.Vector2(-bw / 2 + 0.6, 1.4), new THREE.Vector2(0, 2.3), new THREE.Vector2(bw / 2 - 0.6, 1.4), new THREE.Vector2(bw / 2 + 0.3, 0)]);
    const rg = new THREE.ExtrudeGeometry(sh, { depth: bd + 0.4, bevelEnabled: false }); A.put(rg, mt("#5a4446", 0.1), [bx, bh, bz - bd / 2 - 0.2]);
    const tri = new THREE.Shape([new THREE.Vector2(-bw / 2, 0), new THREE.Vector2(-bw / 2 + 0.9, 1.4), new THREE.Vector2(0, 2.3), new THREE.Vector2(bw / 2 - 0.9, 1.4), new THREE.Vector2(bw / 2, 0)]);
    const tg = new THREE.ExtrudeGeometry(tri, { depth: 0.1, bevelEnabled: false }); A.put(tg, barnRed, [bx, bh, bz + bd / 2 - 0.1]);
    const wt = mt("#f4eee2", 0.2), fz = bz + bd / 2 + 0.03;
    A.box(2.4, 2.6, 0.05, mt("#9c2c24"), bx, 1.3, fz, 0.01); for (const [x0b, y0b, x1b, y1b] of [[-1.2, 0, 1.2, 2.6], [-1.2, 2.6, 1.2, 0]]) { const L = Math.hypot(x1b - x0b, y1b - y0b); A.box(L, 0.12, 0.06, wt, bx, 1.3, fz + 0.02, 0.01, [0, 0, Math.atan2(y1b - y0b, x1b - x0b)]); }
    A.box(2.5, 0.12, 0.06, wt, bx, 2.63, fz + 0.02, 0.01); A.box(2.5, 0.12, 0.06, wt, bx, 0.06, fz + 0.02, 0.01); A.box(0.12, 2.6, 0.06, wt, bx, 1.3, fz + 0.03, 0.01);
    A.box(1.0, 0.8, 0.05, mt("#3a2a26"), bx, bh + 0.8, fz, 0.01); A.box(1.15, 0.95, 0.04, wt, bx, bh + 0.8, fz - 0.01, 0.01);
    A.cyl(1.3, 6.5, mt("#c9ced4", 0.4, 0.3), bx - 5, 3.25, bz - 0.5, [0, 0, 0], 24); A.ball(1.32, mt("#8b96a2", 0.4, 0.3), bx - 5, 6.5, bz - 0.5, [1, 0.6, 1]);
    const T = new Builder(), R2 = rnd(44);
    for (const [x, z, h] of [[-6, -7, 5.5], [-14, -9, 6.5], [-4.5, -16, 6], [3.5, -12, 6.8], [9, -11, 6.2], [15.5, -8, 6], [19, -13, 7], [-16, -2, 5.5], [-12, 4, 5], [17, 2, 5.5], [1.5, -20, 7], [-1, -9.5, 5]] as V3[]) tree(T, x + (R2() - 0.5) * 0.5, z, h * (0.9 + 0.2 * R2()), R2);
    g.add(T.done());
    // far rail fence along the field edge
    const rail = mt("#a58460", 0.05); for (let x = -20; x <= 24; x += 2.2) A.box(0.1, 1.0, 0.1, rail, x, 0.5, -17, 0.01); for (const y of [0.45, 0.85]) A.box(44, 0.08, 0.06, rail, 2, y, -17, 0.01);
    // haystacks out in the field
    for (const [hx, hz] of [[6, -22], [12, -24], [-8, -24]]) { A.cyl(1.2, 1.4, mt("#e2bd5a", 0.05), hx, 1.0, hz, [0, 0, 0], 18, 0.9); A.cyl(0.0, 1.1, mt("#d9b04c", 0.05), hx, 2.2, hz, [0, 0, 0], 18, 0.95); }
    const hills = [[0, -60, 70, 9], [-40, -55, 50, 12], [40, -58, 55, 10]];
    for (const [hx, hz, hr, hh] of hills) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), mt("#6ea248", 0.02)); m.scale.set(hr, hh, hr * 0.35); m.position.set(hx, -0.3, hz); m.userData.noInk = true; g.add(m); } }

  g.add(A.done());

  // the fire's warm light (its flames are a story prop: they burn in the morning under the pan and at night under the pot)
  const fl = new THREE.PointLight("#ff9a48", 0, 8, 1.4); fl.position.set(PIT.at[0], 0.7, PIT.at[2] + 0.2); g.add(fl); lamps.push({ light: fl, day: 1.2, night: 7 });
  // a lantern hanging on the roost post (the hens' night light)
  { const lt = new THREE.Group(), frame = mt("#2b2624", 0.4); const B = new Builder(); B.box(0.12, 0.02, 0.12, frame, 0, 0.18, 0, 0.005); B.box(0.13, 0.02, 0.13, frame, 0, 0, 0, 0.005); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(0.012, 0.18, 0.012, frame, sx * 0.055, 0.09, sz * 0.055, 0); B.cyl(0.0, 0.06, frame, 0, 0.22, 0, [0, 0, 0], 4, 0.08);
    lt.add(B.done()); const flame = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), glow("#ffcf70", 0.2)); flame.position.y = 0.08; flame.userData.noInk = true; lt.add(flame);
    lt.position.set(ROOST.x0 - 0.12, 1.15, ROOST.z + 0.1); g.add(lt);
    const ll = new THREE.PointLight("#ffbf6a", 0, 5, 1.4); ll.position.set(ROOST.x0 - 0.12, 1.25, ROOST.z + 0.3); g.add(ll); lamps.push({ light: ll, day: 0, night: 2.6 });
    updaters.push((t, n) => { (flame.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + 2.8 * n * (0.9 + 0.1 * Math.sin(t * 13)); }); }

  return { g, lamps, fire, update: (t: number, night: number) => { updaters.forEach((u) => u(t, night));
    for (const l of lamps) l.light.intensity = (l.day + (l.night - l.day) * night) * (l.light === fl ? 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3) : 1); } };
};
