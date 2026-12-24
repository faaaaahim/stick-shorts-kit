// Chai towel short · THE EXPLAINER, a macro world far from the station (inside its own warm dome): why wet paper falls apart, why cloth does not.
//   const X = explainer(); scene.add(X); every frame: X.set(F, beats)
// S15 paper fibres lie in a net and HOLD HANDS; sticky glue blobs pop on the hands · S16 water blobs slide in between the hands, the glue melts,
// the fibres LET GO and drift apart · S17 three cotton fibres TWIST into a thread, then threads WEAVE into a net · S18 one thread holds a glass;
// water drops land on it and it pulls a little tighter (stronger when wet).
import * as THREE from "three";
import { mt } from "../germiest_kitchen/props";
import { canvasTex } from "./station";
import { chaiGlass } from "./props";
import { EXS } from "./layout";
export { EXS };

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const rp = (f: number, a: number, b: number) => sm((f - a) / (b - a));
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
export type XBeats = { s15: number; hands: number; sticky: number; s16: number; slides: number; letgo: number; strength: number; s17: number; twisted: number; threads: number; woven: number; net: number; s18: number; cotton: number; stronger: number; end: number };

/** a fibre creature: a soft capsule lying along +x (length L), a face in the middle looking up (+y), stick arms and hands at both ends */
const fibre = (L: number, color: string, seed: number) => { const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.75 }); const R = rnd(seed);
  const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, L - 0.24, 6, 14), m); cap.rotation.z = Math.PI / 2; cap.castShadow = true; body.add(cap);
  const ink = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, L - 0.24, 6, 14), new THREE.MeshBasicMaterial({ color: "#2a1a12", side: THREE.BackSide })); ink.rotation.z = Math.PI / 2; body.add(ink);
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), mt("#a8925c")); s.position.set((R() - 0.5) * (L - 0.3), 0.04, (R() - 0.5) * 0.05); body.add(s); }   // fibre speckles
  const eyeM = mt("#1c1416"), eyes = [-1, 1].map((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), eyeM); e.position.set(s * 0.035, 0.047, 0.018); body.add(e); return e; });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 5, 12, Math.PI), eyeM); smile.rotation.set(-Math.PI / 2, 0, Math.PI); smile.position.set(0, 0.05, -0.008); body.add(smile);
  const oh = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.005, 5, 12), eyeM); oh.rotation.x = -Math.PI / 2; oh.position.set(0, 0.05, -0.014); body.add(oh);
  const armM = new THREE.MeshBasicMaterial({ color: "#2a1a12" }), hands: THREE.Mesh[] = [], arms: THREE.Mesh[] = [];
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 5), armM); body.add(a); arms.push(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), mt("#2a1a12")); body.add(h); hands.push(h); }
  /** reach = how far each arm stretches out of the body end (m); shock 0-1 swaps the smile for an "o"; wig = a wiggle phase */
  const set = (reach: [number, number], shock: number, wig: number, blink: number) => {
    [-1, 1].forEach((s, i) => { const x0 = s * (L / 2 - 0.04), x1 = s * (L / 2 + reach[i]), a = arms[i], h = hands[i]; const mid = (x0 + x1) / 2, len = Math.max(0.001, Math.abs(x1 - x0));
      a.position.set(mid, 0, 0); a.scale.set(1, len, 1); a.rotation.z = Math.PI / 2; h.position.set(x1, 0, 0); });
    smile.visible = shock < 0.5; oh.visible = shock >= 0.5; eyes.forEach((e) => (e.scale.y = blink > 0.5 ? 0.2 : 1 + 0.4 * shock)); body.rotation.x = 0.06 * Math.sin(wig); body.position.y = 0.01 * Math.sin(wig * 1.3); };
  set([0.04, 0.04], 0, 0, 0); return Object.assign(g, { set, L }); };

/** a blob (glue: amber; water: blue) */
const blob = (color: string, r: number, opacity = 0.75) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshStandardMaterial({ color, roughness: 0.08, transparent: true, opacity, emissive: new THREE.Color(color), emissiveIntensity: 0.15 })); m.userData.noInk = true; return m; };

export const explainer = () => { const g = new THREE.Group(); g.position.set(...EXS);
  // the macro world: a warm dome with soft bokeh and a fibrous paper floor
  const dome = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: canvasTex(1024, 512, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#fff3dc"); gr.addColorStop(0.55, "#f6d9ae"); gr.addColorStop(1, "#e9b884"); c.fillStyle = gr; c.fillRect(0, 0, W, H); const R = rnd(4);
    for (let i = 0; i < 40; i++) { const x = R() * W, y = R() * H * 0.7, r = 10 + 40 * R(), gg = c.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, "rgba(255,255,255,0.5)"); gg.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gg; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }) }));
  dome.userData.noInk = true; g.add(dome);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(8.5, 48), new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(1024, 1024, (c, W, H) => { c.fillStyle = "#f4ecdc"; c.fillRect(0, 0, W, H); const R = rnd(6);
    for (let i = 0; i < 900; i++) { c.strokeStyle = `rgba(${170 + 40 * R()},${150 + 30 * R()},${100 + 30 * R()},${0.25 + 0.25 * R()})`; c.lineWidth = 2 + 3 * R(); const x = R() * W, y = R() * H, a = R() * 3.14, l = 30 + 80 * R();
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + 0.4) * l / 2, y + Math.sin(a + 0.4) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } }) }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.userData.noInk = true; g.add(floor);

  // ---- PAPER: a 3×3 lattice of nodes; a fibre on every edge (12) ----
  const S = 0.62, nodes: THREE.Vector3[] = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) nodes.push(new THREE.Vector3((i - 1) * S, 0.06, (j - 1) * S));
  const edges: [number, number][] = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) edges.push([j * 3 + i, j * 3 + i + 1]); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) edges.push([j * 3 + i, (j + 1) * 3 + i]);
  const paper = new THREE.Group(); g.add(paper);
  const fibres = edges.map(([a, b], k) => { const f = fibre(S - 0.12, ["#cdb67e", "#c2a96c", "#d6c08a"][k % 3], 30 + k); paper.add(f); return f; });
  const glue = nodes.map(() => { const b = blob("#f2b632", 0.06, 0.8); paper.add(b); return b; });
  const water = Array.from({ length: 10 }, (_, i) => { const b = blob("#5fb8f0", 0.08 + 0.03 * ((i * 7) % 3) / 2, 0.7); paper.add(b); return b; });
  const drift = edges.map((_, k) => { const R = rnd(70 + k); return { dx: (R() - 0.5) * 0.7, dz: (R() - 0.5) * 0.7, rot: (R() - 0.5) * 1.6, ph: R() * 6 }; });

  // ---- CLOTH: three white fibres twist into a thread; then threads weave a net ----
  const cloth = new THREE.Group(); g.add(cloth);
  const cot = [0, 1, 2].map((k) => { const f = fibre(1.1, ["#fbf7ee", "#f3efe4", "#fffdf7"][k], 90 + k); cloth.add(f); return f; });
  const threadM = mt("#f6f2e8", 0.2);
  let weave: THREE.Group | null = null;
  const buildWeave = (k: number) => { if (weave) { cloth.remove(weave); weave.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); } weave = new THREE.Group(); cloth.add(weave);
    const n = 7, sp = 0.2, len = (n - 1) * sp + 0.3, shown = k * 2 * n;
    for (let d = 0; d < 2; d++) for (let i = 0; i < n; i++) { const idx = d === 0 ? i * 2 : i * 2 + 1; if (idx >= shown) continue; const u = clamp(shown - idx); const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 40; s++) { const t = -len / 2 + (len * s) / 40 * u, c = (i - (n - 1) / 2) * sp, ph = Math.round((t + len / 2) / sp), y = 0.035 * Math.cos(Math.PI * ((t + len / 2) / sp + i + d)); pts.push(d === 0 ? new THREE.Vector3(t, 0.08 + y, c) : new THREE.Vector3(c, 0.08 - y, t)); void ph; }
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.022, 7, false), threadM); m.castShadow = true; weave.add(m); } };

  // ---- the STRONG thread: between two pegs, a glass hanging from the middle; drops land on it ----
  const strong = new THREE.Group(); g.add(strong);
  const pegM = mt("#9a6a3c", 0.2); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.9, 12), pegM); p.position.set(s * 0.75, 0.45, 0); p.castShadow = true; strong.add(p); }
  let tube: THREE.Mesh | null = null; const glass = chaiGlass(); glass.scale.setScalar(4); strong.add(glass); glass.set(0.75);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), mt("#f6f2e8")); strong.add(string);
  const drops = Array.from({ length: 6 }, () => { const b = blob("#6ec2f5", 0.035, 0.85); strong.add(b); return b; });
  const sparks = Array.from({ length: 6 }, () => { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), new THREE.MeshBasicMaterial({ color: "#fff2a0" })); s.userData.noInk = true; strong.add(s); return s; });

  const set = (F: number, B: XBeats) => {
    g.visible = F >= B.s15 - 1 && F < B.end; if (!g.visible) return; const t = F / 30;
    // PAPER (S15-S16)
    paper.visible = F < B.s17; if (paper.visible) {
      const letgo = rp(F, B.letgo - 4, B.letgo + 10), apart = rp(F, B.letgo, B.strength + 10), wet = rp(F, B.slides - 4, B.letgo);
      fibres.forEach((f, k) => { const [a, b] = edges[k], pa = nodes[a], pb = nodes[b], d = drift[k], c = pa.clone().add(pb).multiplyScalar(0.5), ang = Math.atan2(-(pb.z - pa.z), pb.x - pa.x);
        f.position.set(c.x + d.dx * apart, c.y, c.z + d.dz * apart); f.rotation.set(0, ang + d.rot * apart, 0);
        const reach = 0.06 - 0.1 * letgo; f.set([Math.max(0.0, reach), Math.max(0.0, reach)], letgo, t * 3 + d.ph, (Math.floor(F + k * 13) % 97) < 3 ? 1 : 0); });
      glue.forEach((b, i) => { const pop = rp(F, B.sticky - 6 + i, B.sticky + 4 + i), melt = 1 - wet * 0.9; b.visible = pop > 0.01 && melt > 0.12; b.position.copy(nodes[i]); b.scale.setScalar(Math.max(0.01, pop * melt * (1 + 0.06 * Math.sin(t * 8 + i)))); });
      water.forEach((b, i) => { const R = rnd(300 + i), sx = -2.2 - R(), tz = (R() - 0.5) * 1.4, tgt = nodes[(i * 4) % 9], k = rp(F, B.slides - 8 + i * 3, B.slides + 18 + i * 3); b.visible = k > 0.001;
        b.position.set(sx + (tgt.x - sx) * k, 0.07, tz + (tgt.z - tz) * k); b.scale.set(1 + 0.3 * Math.sin(t * 6 + i), 0.75, 1); }); }
    // CLOTH (S17)
    cloth.visible = F >= B.s17 && F < B.s18; if (cloth.visible) {
      const tw = rp(F, B.twisted - 10, B.threads), wv = rp(F, B.threads - 2, B.net + 4), gather = rp(F, B.s17, B.twisted);
      cot.forEach((f, k) => { const a = (k / 3) * Math.PI * 2 + tw * Math.PI * 4, r = 0.25 * (1 - gather) + 0.045 * gather; f.visible = wv < 0.35;
        f.position.set(-0.2 * wv, 0.2 + Math.sin(a) * r * 0.6, Math.cos(a) * r); f.rotation.set(tw * Math.PI * 1.5 + k, 0, 0.0); f.set([0.03, 0.03], 0, t * 3 + k, 0); });
      buildWeave(wv); }
    else if (weave) { cloth.remove(weave); weave = null; }
    // the STRONG thread (S18)
    strong.visible = F >= B.s18; if (strong.visible) {
      const wet = rp(F, B.cotton + 6, B.stronger), sag = 0.32 - 0.12 * wet, bump = Math.sin(Math.PI * rp(F, B.stronger - 2, B.stronger + 10)) * 0.03;
      if (tube) { strong.remove(tube); tube.geometry.dispose(); } const pts: THREE.Vector3[] = []; for (let s = 0; s <= 30; s++) { const x = -0.75 + 1.5 * s / 30, u = x / 0.75; pts.push(new THREE.Vector3(x, 0.88 - (sag + bump) * (1 - u * u), 0)); }
      tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.024, 8, false), new THREE.MeshStandardMaterial({ color: new THREE.Color("#f6f2e8").lerp(new THREE.Color("#cfe6f5"), wet), roughness: 0.6 - 0.4 * wet })); tube.castShadow = true; strong.add(tube);
      const low = 0.88 - sag - bump; string.position.set(0, low - 0.09, 0); string.scale.y = 0.18; glass.position.set(0, low - 0.18 - 0.34, 0); glass.rotation.z = 0.05 * Math.sin(t * 3);
      drops.forEach((d, i) => { const f0 = B.cotton + 4 + i * 5, a = (F - f0) / 30; d.visible = a > 0 && a < 0.55; if (!d.visible) return; const x = -0.4 + 0.16 * i, yT = 0.88 - (sag) * (1 - (x / 0.75) ** 2); d.position.set(x, Math.max(yT + 0.03, 1.6 - 4.9 * a * a * 3), 0.0); });
      sparks.forEach((s, i) => { const k = rp(F, B.stronger, B.stronger + 14); s.visible = k > 0 && k < 1; const a = i / 6 * Math.PI * 2; s.position.set(Math.cos(a) * (0.2 + 0.5 * k), low + 0.2 + Math.sin(a) * (0.15 + 0.35 * k), 0.05); s.scale.setScalar(1 - k); s.rotation.z = t * 4; }); }
  };
  return Object.assign(g, { set }); };
