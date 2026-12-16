// Germiest kitchen · PROPS and painted materials: tiles, signs, steel, the hero microwave, sink, stove, sponges, steam.
// Flat clean colours, a little relief, no photos. Every piece has its origin where it touches what holds it (base or hook).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood } from "../../kit/painted_wood";

// ---------------- materials ----------------
const MATS = new Map<string, THREE.MeshStandardMaterial>();
/** cached flat material: shine 0 = matte, 1 = glossy paint */
export const mt = (c: string, shine = 0, metal = 0) => { const k = `${c}|${shine}|${metal}`; let m = MATS.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 - 0.62 * shine, metalness: metal }); MATS.set(k, m); } return m; };
/** brushed stainless steel: needs scene.environment to read as metal */
export const STEEL = () => mt("#c9d0d8", 0.95, 0.7);
export const STEEL_DARK = () => mt("#8d96a2", 0.8, 0.6);
export const glow = (c: string, e = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: e, roughness: 0.6 });

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const canvasTex = (W: number, H: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void, srgb = true) => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d")!, W, H);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };

/** PAINTED TILES with box projection (metres = side of one repeat): clean tiles, a soft tone change per tile, light top edge, grout seams.
 *  `brick` offsets every other row (subway tiles). Relief only in the grout (bump of the same drawing). */
export const tileMat = (o: { base: string; /** checkerboard: every other tile in this colour */ alt?: string; grout: string; tw: number; th: number; metres: number; brick?: boolean; variation?: number; seed?: number; rough?: number; gloss?: number }) => {
  const W = 1024, R = rnd((o.seed ?? 5) * 977 + 3), nx = Math.max(1, Math.round(o.metres / o.tw)), ny = Math.max(1, Math.round(o.metres / o.th)), tw = W / nx, th = W / ny;
  const base = new THREE.Color(o.base), gw = Math.max(3, W / 170);
  const tones: number[] = []; for (let i = 0; i < nx * ny + nx; i++) tones.push(1 + (R() - 0.5) * 2 * (o.variation ?? 0.05));
  const draw = (bump: boolean) => (g: CanvasRenderingContext2D) => {
    g.fillStyle = bump ? "#000" : o.grout; g.fillRect(0, 0, W, W);
    for (let j = 0; j < ny; j++) { const off = o.brick && j % 2 ? tw / 2 : 0;
      for (let i = -1; i < nx + 1; i++) { const x = i * tw + off, y = j * th, k = tones[(j * nx + ((i + nx) % nx)) % tones.length];
        if (bump) { g.fillStyle = "#fff"; g.fillRect(x + gw / 2, y + gw / 2, tw - gw, th - gw); continue; }
        const c = (o.alt && (i + j) % 2 ? new THREE.Color(o.alt) : base.clone()).multiplyScalar(k); g.fillStyle = `#${c.getHexString()}`; g.fillRect(x + gw / 2, y + gw / 2, tw - gw, th - gw);
        const lite = c.clone().lerp(new THREE.Color("#ffffff"), 0.35); g.fillStyle = `#${lite.getHexString()}`; g.fillRect(x + gw / 2, y + gw / 2, tw - gw, Math.max(2, th * 0.07));   // light top edge
        g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x + tw * 0.12, y + th * 0.2, tw * 0.18, th * 0.12); } } };   // a painted gloss dash
  const col = canvasTex(W, W, draw(false)), bmp = canvasTex(W, W, draw(true), false);
  for (const t of [col, bmp]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map: col, bumpMap: bmp, bumpScale: 1.4, roughness: o.rough ?? 0.45, metalness: 0 }), U = { uScale: { value: 1 / o.metres } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = "uniform float uScale;\n" + sh.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
      { vec3 an = abs(normal); vec2 q = an.x > an.y && an.x > an.z ? position.zy : (an.y > an.z ? position.xz : position.xy);
        q *= uScale; vMapUv = q; vBumpMapUv = q; }`); };
  m.customProgramCacheKey = () => "tilep"; return m; };

/** SIGN: a canvas drawing that glows a little (signs stay readable whatever the light); w × h px */
export const signMat = (w: number, h: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void, e = 0.55) => {
  const t = canvasTex(w, h, draw); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color("#ffffff"), emissiveIntensity: e, roughness: 0.7 }); };
const font = (px: number, w = 900) => `${w} ${px}px "Arial Black", Arial, sans-serif`;
/** plain lettered sign: background, border, centred lines of text */
export const letterSign = (lines: string[], o: { bg: string; fg: string; border?: string; w?: number; h?: number; px?: number; e?: number; round?: number }) =>
  signMat(o.w ?? 512, o.h ?? 256, (g, W, H) => { const r = o.round ?? 24;
    g.fillStyle = o.border ?? o.fg; g.beginPath(); g.roundRect(0, 0, W, H, r); g.fill(); g.fillStyle = o.bg; g.beginPath(); g.roundRect(12, 12, W - 24, H - 24, r * 0.7); g.fill();
    g.fillStyle = o.fg; g.textAlign = "center"; g.textBaseline = "middle"; const px = o.px ?? H / (lines.length + 0.8);
    g.font = font(px); lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * px * 1.08)); }, o.e);

const msh = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; return m; };

// ---------------- THE HERO: MICROWAVE ----------------
export type Microwave = THREE.Group & { setDisplay: (s: string) => void; setOn: (k: number) => void; setDoor: (k: number) => void; plate: THREE.Object3D; door: THREE.Group };
/** cream microwave standing on its base (origin = centre of the base, front towards +z): a hinged mesh-window door on the left over a
 *  real cavity, control panel on the right (green display, keypad, red START). setOn(k): the oven light (0-1); setDoor(k): 0 shut, 1 open (105°). */
export const microwave = (W = 0.54, H = 0.32, D = 0.4): Microwave => {
  const g = new THREE.Group() as Microwave, A = new Builder(), body = mt("#f2ece0", 0.55), inner = mt("#b8ae9c", 0.35), trim = mt("#3a3d46", 0.5), PW = W * 0.27, DW = W - PW, fz = D / 2, t = 0.022;
  // shell around the cavity: floor, roof, left wall, back wall, and the solid control column on the right
  A.box(DW, t, D, body, -W / 2 + DW / 2, t / 2, 0, 0.01); A.box(DW, t, D, body, -W / 2 + DW / 2, H - t / 2, 0, 0.01);
  A.box(t, H, D, body, -W / 2 + t / 2, H / 2, 0, 0.01); A.box(DW, H, t, body, -W / 2 + DW / 2, H / 2, -D / 2 + t / 2, 0.01);
  A.box(PW, H, D, body, W / 2 - PW / 2, H / 2, 0, 0.012);
  A.box(DW - 2 * t, 0.004, D - 2 * t, inner, -W / 2 + DW / 2, t + 0.002, 0, 0); A.box(DW - 2 * t, H - 2 * t, 0.004, inner, -W / 2 + DW / 2, H / 2, -D / 2 + t + 0.002, 0);
  A.box(PW - 0.02, H - 0.03, 0.012, mt("#e4ddcf", 0.5), W / 2 - PW / 2, H / 2, fz + 0.002, 0.006); // panel
  for (const x of [-W / 2 + 0.05, W / 2 - 0.05]) for (const z of [-D / 2 + 0.05, D / 2 - 0.05]) A.cyl(0.018, 0.012, trim, x, -0.006, z, [0, 0, 0], 10);   // feet (they sink 6 mm: no gap)
  for (let i = 0; i < 6; i++) A.box(0.004, H * 0.5, 0.05, trim, W / 2 - 0.004, H * 0.5, -D / 2 + 0.06 + i * 0.016, 0);   // side vents (where the smoke will come out)
  const kp = W / 2 - PW / 2; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) A.box(0.028, 0.02, 0.008, mt("#cfc6b6", 0.4), kp + (c - 1) * 0.036, H * 0.56 - r * 0.028, fz + 0.012, 0.004);
  A.box(0.1, 0.026, 0.01, mt("#e0412e", 0.5), kp, H * 0.12, fz + 0.012, 0.006);                 // START
  g.add(A.done());
  // the door: its own group hinged on the left front edge
  const door = new THREE.Group(); door.position.set(-W / 2, 0, fz + 0.006); g.add(door); g.door = door;
  // the door is a FRAME around the window opening (x .01-.384, y .015-.305; opening = the window), so you see inside through the glass
  const B = new Builder(), wx0 = (DW - 0.05) / 2 + 0.005 - (DW * 0.72) / 2, wx1 = wx0 + DW * 0.72, wy0 = H / 2 - (H * 0.66) / 2, wy1 = H / 2 + (H * 0.66) / 2, dx0 = 0.01, dx1 = DW - 0.01, dy0 = 0.015, dy1 = H - 0.015;
  B.box(wx0 - dx0, dy1 - dy0, 0.02, body, (dx0 + wx0) / 2, H / 2, 0, 0.004); B.box(dx1 - wx1, dy1 - dy0, 0.02, body, (wx1 + dx1) / 2, H / 2, 0, 0.004);
  B.box(wx1 - wx0, wy0 - dy0, 0.02, body, (wx0 + wx1) / 2, (dy0 + wy0) / 2, 0, 0.003); B.box(wx1 - wx0, dy1 - wy1, 0.02, body, (wx0 + wx1) / 2, (wy1 + dy1) / 2, 0, 0.003);
  B.box(0.022, H * 0.62, 0.03, trim, DW - 0.03, H / 2, 0.024, 0.01); door.add(B.done());
  // window: dark see-through glass behind a dotted metal mesh (alpha: the dots are solid, the glass between them lets the inside show)
  const meshA = canvasTex(256, 160, (c, Wc, Hc) => { c.fillStyle = "rgb(70,70,70)"; c.fillRect(0, 0, Wc, Hc); c.fillStyle = "rgb(235,235,235)"; for (let y = 4; y < Hc; y += 8) for (let x = (y / 8) % 2 ? 8 : 4; x < Wc; x += 8) { c.beginPath(); c.arc(x, y, 2.1, 0, 7); c.fill(); } }, false);
  const win = new THREE.MeshStandardMaterial({ color: "#15181e", roughness: 0.2, metalness: 0.1, transparent: true, alphaMap: meshA, emissive: new THREE.Color("#ffcf7a"), emissiveIntensity: 0, side: THREE.DoubleSide, depthWrite: false });
  const ww = DW * 0.72, wh = H * 0.66;
  const wm = msh(new THREE.PlaneGeometry(ww, wh), win, [(DW - 0.05) / 2 + 0.005, H / 2, 0.0115]); wm.userData.noInk = true; wm.castShadow = false; door.add(wm);
  // display
  let txt = "12:00"; const dispT = canvasTex(256, 96, () => {}), redraw = () => { const c = dispT.image as HTMLCanvasElement, x = c.getContext("2d")!;
    x.fillStyle = "#0c1a12"; x.fillRect(0, 0, 256, 96); x.fillStyle = "#6dff9a"; x.font = '700 70px "Courier New", monospace'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 128, 52); dispT.needsUpdate = true; };
  redraw();
  g.add(msh(new THREE.PlaneGeometry(PW - 0.04, 0.042), new THREE.MeshStandardMaterial({ map: dispT, emissiveMap: dispT, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 1.2, roughness: 0.4 }), [kp, H * 0.8, fz + 0.0095]));
  // inside: the glass turntable on its little roller ring
  const plate = msh(new THREE.CylinderGeometry(W * 0.27, W * 0.27, 0.008, 32), new THREE.MeshStandardMaterial({ color: "#cfe6e8", roughness: 0.1, transparent: true, opacity: 0.7 }), [-PW / 2, 0.03, 0]);
  plate.add(msh(new THREE.TorusGeometry(W * 0.24, 0.004, 6, 32), mt("#b9c2c6", 0.6), [0, 0.004, 0], [Math.PI / 2, 0, 0]));
  g.add(plate); g.plate = plate;
  const lamp = new THREE.PointLight("#ffcf7a", 0, 0.9, 2); lamp.position.set(-PW / 2, H * 0.8, 0); g.add(lamp);
  g.setDisplay = (s) => { if (s !== txt) { txt = s; redraw(); } };
  g.setOn = (k) => { win.emissiveIntensity = 0.05 * k; lamp.intensity = 1.3 * k; };
  g.setDoor = (k) => { door.rotation.y = -1.83 * k; };
  return g; };

// ---------------- SPONGES ----------------
/** kitchen sponge lying on its face (origin = centre of the bottom): soft foam with pores + a scrubber layer on top.
 *  `old` = the chef's grey crusty one (stains, crumbs) */
export const sponge = (old = false) => {
  const g = new THREE.Group(), w = 0.11, h = 0.045, d = 0.072;
  const poreT = canvasTex(256, 256, (c) => { const R = rnd(old ? 11 : 7); c.fillStyle = old ? "#9a9886" : "#ffd23c"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) { c.fillStyle = old ? `rgba(60,58,44,${0.35 + 0.4 * R()})` : `rgba(190,130,10,${0.3 + 0.4 * R()})`; c.beginPath(); c.arc(R() * 256, R() * 256, 1.5 + 4 * R(), 0, 7); c.fill(); }
    if (old) for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(110,82,40,${0.25 + 0.2 * R()})`; c.beginPath(); c.ellipse(R() * 256, R() * 256, 20 + 30 * R(), 12 + 20 * R(), R() * 3, 0, 7); c.fill(); } });
  const A = new Builder(); A.box(w, h * 0.7, d, new THREE.MeshStandardMaterial({ map: poreT, roughness: 0.95 }), 0, h * 0.35, 0, 0.012);
  A.box(w, h * 0.3, d, mt(old ? "#4f5a48" : "#2f9e4e", 0.1), 0, h * 0.85, 0, 0.006); g.add(A.done());
  if (old) { const C = new Builder(); const R = rnd(3); for (let i = 0; i < 7; i++) C.ball(0.004 + 0.004 * R(), mt("#c99a52"), (R() - 0.5) * w * 0.8, h + 0.002, (R() - 0.5) * d * 0.8, [1, 0.6, 1]); g.add(C.done()); }
  return g; };

// ---------------- STEAM ----------------
const puffTex = (() => { let t: THREE.CanvasTexture | null = null; return () => t ?? (t = canvasTex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.5, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); })); })();
/** STEAM: soft puffs that rise, widen and fade on a loop (a pure function of time t in s). `rate` puffs per second */
export const steam = (o: { at: [number, number, number]; rate?: number; rise?: number; size?: number; life?: number; color?: string; opacity?: number; seed?: number }) => {
  const g = new THREE.Group(), n = Math.ceil((o.rate ?? 3) * (o.life ?? 2.2)), R = rnd(o.seed ?? 9), ph: number[] = [], dx: number[] = [];
  const sp: THREE.Sprite[] = []; for (let i = 0; i < n; i++) { ph.push(i / n + 0.08 * R()); dx.push((R() - 0.5) * 2);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: o.color ?? "#ffffff", transparent: true, depthWrite: false, opacity: 0 })); s.userData.noInk = true; sp.push(s); g.add(s); }
  g.position.set(...o.at);
  const update = (t: number) => { const life = o.life ?? 2.2; sp.forEach((s, i) => { const u = ((t / life + ph[i]) % 1 + 1) % 1, size = (o.size ?? 0.18) * (0.5 + 1.6 * u);
    s.position.set(dx[i] * 0.05 * u + 0.04 * Math.sin(t * 1.7 + i), (o.rise ?? 0.6) * u, dx[i] * 0.03 * u); s.scale.setScalar(size);
    (s.material as THREE.SpriteMaterial).opacity = (o.opacity ?? 0.5) * Math.sin(Math.PI * u) * (u < 0.15 ? u / 0.15 : 1); }); };
  return { g, update }; };

/** STEAM BURST: a cloud that pours out of an opening and rolls forward and up, a pure function of its age (frames).
 *  set(age, origin, dir): puff i leaves the origin at age i·gap and drifts along dir (m per frame), rising and widening; hidden when age < 0. */
export const burst = (o: { n?: number; gap?: number; life?: number; size?: number; rise?: number; opacity?: number; color?: string; seed?: number } = {}) => {
  const n = o.n ?? 16, gap = o.gap ?? 1.4, life = o.life ?? 34, R = rnd(o.seed ?? 5), g = new THREE.Group(), jit: [number, number, number][] = [];
  const sp = Array.from({ length: n }, () => { jit.push([(R() - 0.5) * 2, R(), (R() - 0.5) * 2]); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: o.color ?? "#ffffff", transparent: true, depthWrite: false, opacity: 0 }));
    s.userData.noInk = true; g.add(s); return s; });
  const set = (age: number, origin: [number, number, number], dir: [number, number, number]) => {
    g.visible = age >= 0; sp.forEach((s, i) => { const a = age - i * gap, u = a / life; s.visible = u > 0 && u < 1; if (!s.visible) return;
      const j = jit[i], d = a * (0.6 + 0.5 * j[1]); s.position.set(origin[0] + dir[0] * d + j[0] * 0.08 * u, origin[1] + dir[1] * d + (o.rise ?? 0.25) * u * u + 0.02 * j[1], origin[2] + dir[2] * d + j[2] * 0.06 * u);
      s.scale.setScalar((o.size ?? 0.16) * (0.4 + 2.2 * Math.sqrt(u)) * (0.8 + 0.4 * j[1])); (s.material as THREE.SpriteMaterial).opacity = (o.opacity ?? 0.75) * (u < 0.12 ? u / 0.12 : 1) * (1 - u) ** 1.3; }); };
  return { g, set }; };

/** three dirty plates stacked (origin = bottom centre): sauce smears and crumbs on the top one */
export const dirtyPlates = () => { const A = new Builder(), R = rnd(31);
  for (let i = 0; i < 3; i++) plate(A, i === 1 ? "#2f86a0" : "#d8432f", 0.12, [0.006 * Math.sin(i * 2), 0.006 + i * 0.014, 0.006 * Math.cos(i * 3)], [0, 0, 0]);
  for (let i = 0; i < 5; i++) A.ball(0.018 + 0.02 * R(), mt(i % 2 ? "#b8442a" : "#8a5a2a", 0.4), (R() - 0.5) * 0.12, 0.042, (R() - 0.5) * 0.12, [1, 0.12, 0.8]);
  for (let i = 0; i < 8; i++) A.ball(0.005 + 0.004 * R(), mt("#c99a52"), (R() - 0.5) * 0.16, 0.046, (R() - 0.5) * 0.16, [1, 0.6, 1]);
  return A.done(); };

/** a wet print left by the sponge on a surface: a dark translucent rounded rectangle lying flat (origin = its centre) */
export const wetPrint = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.078), new THREE.MeshStandardMaterial({ color: "#3a4a52", roughness: 0.15, transparent: true, opacity: 0.35, depthWrite: false,
  alphaMap: canvasTex(64, 48, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, 64, 48); c.fillStyle = "#fff"; c.beginPath(); c.roundRect(4, 4, 56, 40, 12); c.fill(); }, false) }));
  m.rotation.x = -Math.PI / 2; m.userData.noInk = true; m.receiveShadow = true; return m; };

// ---------------- KITCHEN PIECES ----------------
/** a plate standing or lying: thin cylinder with a coloured rim */
export const plate = (A: Builder, col: string, r = 0.12, p: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0]) => {
  A.at(p, rot, 1, () => { A.cyl(r, 0.012, mt("#fbf8f1", 0.6), 0, 0, 0, [0, 0, 0], 24, r * 1.0); A.cyl(r * 1.005, 0.006, mt(col, 0.6), 0, 0.004, 0, [0, 0, 0], 24); A.cyl(r * 0.62, 0.0135, mt("#fffdf8", 0.6), 0, 0.0005, 0, [0, 0, 0], 24); }); };

/** cooking pot with lid and two handles, standing on its base (origin) */
export const pot = (A: Builder, col: string, r = 0.14, h = 0.16, p: [number, number, number] = [0, 0, 0], lidTilt = 0) =>
  A.at(p, [0, 0, 0], 1, () => { const m = mt(col, 0.75, 0.15); A.cyl(r, h, m, 0, h / 2, 0, [0, 0, 0], 28); A.cyl(r * 1.03, 0.012, STEEL(), 0, h - 0.004, 0, [0, 0, 0], 28);
    for (const s of [-1, 1]) A.box(0.06, 0.018, 0.03, STEEL_DARK(), s * (r + 0.025), h * 0.8, 0, 0.006);
    A.at([0, h + 0.008, 0], [lidTilt, 0, 0], 1, () => { A.cyl(r * 1.01, 0.014, STEEL(), 0, 0, 0, [0, 0, 0], 28, r * 0.85); A.ball(0.018, mt("#2b2d33", 0.5), 0, 0.022, 0, [1, 0.7, 1]); }); });

/** frying pan hanging from its handle hole (origin = the hole): handle up, pan down */
export const hangingPan = (col: string, r = 0.13) => { const A = new Builder(), L = 0.2;
  A.box(0.022, L, 0.01, STEEL_DARK(), 0, -L / 2, 0, 0.004);
  A.cyl(r, 0.04, mt(col, 0.6, 0.2), 0, -L - r, 0, [Math.PI / 2, 0, 0], 28, r * 0.88); A.cyl(r * 0.86, 0.006, mt("#2c2f36", 0.5), 0, -L - r, 0.021, [Math.PI / 2, 0, 0], 28);
  return A.done(); };
/** ladle hanging from its hook (origin = hook) */
export const hangingLadle = () => { const A = new Builder(), L = 0.32;
  A.cyl(0.008, L, STEEL(), 0, -L / 2, 0, [0, 0, 0], 8); A.ball(0.055, STEEL(), 0, -L - 0.035, 0.015, [1, 0.75, 1]); return A.done(); };

/** wooden cutting board with raw chicken pieces on it (origin = centre of the board's bottom) */
export const chickenBoard = () => { const A = new Builder(), wood = paintedWood({ base: "#d8a466", metres: 0.6, width: 0.32, len: 0, nails: false, grain: 1.2 });
  A.box(0.52, 0.03, 0.34, wood, 0, 0.015, 0, 0.012);
  const raw = mt("#f6b9a8", 0.55), fat = mt("#fbe2c8", 0.5), R = rnd(21);
  for (let i = 0; i < 3; i++) { const x = -0.14 + i * 0.13, z = (R() - 0.5) * 0.1;   // drumsticks
    A.at([x, 0.05, z], [0, R() * 1.5, Math.PI / 2], 1, () => { A.ball(0.045, raw, 0, 0.02, 0, [1, 1.5, 0.9]); A.cyl(0.013, 0.08, fat, 0, -0.06, 0, [0, 0, 0], 10); A.ball(0.019, fat, 0, -0.105, 0); }); }
  A.ball(0.09, raw, 0.12, 0.055, 0.05, [1.1, 0.42, 0.8]);   // a breast fillet
  return A.done(); };

/** chef's knife lying flat (origin = centre of its bottom) */
export const knife = (A: Builder, p: [number, number, number], ry = 0) => A.at(p, [0, ry, 0], 1, () => {
  A.box(0.2, 0.004, 0.045, STEEL(), 0.1, 0.002, 0, 0.002); A.box(0.12, 0.022, 0.026, mt("#1e1f24", 0.5), -0.06, 0.011, 0, 0.008); });

/** a ballpoint PEN held in a fist (origin = the hand-ball centre): it sticks out below the hand, tip forward-down */
export const pen = () => { const g = new THREE.Group(), A = new Builder();
  A.at([0, -0.05, 0.02], [0.5, 0, 0], 1, () => { A.cyl(0.0065, 0.14, mt("#1f5fae", 0.5), 0, 0, 0, [0, 0, 0], 10); A.cyl(0.007, 0.03, mt("#f4f1ea", 0.5), 0, 0.075, 0, [0, 0, 0], 10); A.cyl(0.003, 0.012, mt("#2b2d33"), 0, -0.076, 0, [0, 0, 0], 8); });
  g.add(A.done()); return g; };

/** CLIPBOARD held by its clip (origin = the top of the clip, where the hand ball rests): brown board, steel clip, a form with lines */
export const clipboard = () => { const g = new THREE.Group(), A = new Builder(), W = 0.23, H = 0.32;
  A.box(W, H, 0.008, mt("#a8703c", 0.3), 0, -H / 2 - 0.01, 0, 0.01); A.box(0.09, 0.035, 0.016, STEEL(), 0, -0.02, 0.006, 0.008); g.add(A.done());
  const form = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.03, H - 0.06), signMat(256, 340, (c, Wc, Hc) => { c.fillStyle = "#fbf8f1"; c.fillRect(0, 0, Wc, Hc);
    c.fillStyle = "#1f5fae"; c.font = '900 26px "Arial Black", Arial'; c.textAlign = "center"; c.fillText("INSPECTION", Wc / 2, 36);
    c.strokeStyle = "#9aa7b8"; c.lineWidth = 3; for (let y = 70; y < Hc - 20; y += 30) { c.beginPath(); c.moveTo(24, y); c.lineTo(Wc - 24, y); c.stroke(); c.strokeRect(Wc - 52, y - 20, 16, 16); } }, 0.25));
  form.position.set(0, -H / 2 - 0.02, 0.0045); g.add(form); return g; };
