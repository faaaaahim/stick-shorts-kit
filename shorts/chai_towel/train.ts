// Chai towel short · THE MORNING EXPRESS: an electric locomotive and four blue coaches with barred windows full of sleepy faces.
//   const T = train();  root.add(T);  every frame:  T.set(front x, t)   (it runs along −x on the near track; local x = 0 is the loco's nose)
// Invented design in the spirit of Indian Railways stock (no real numbers or logos).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { mt, glow } from "../germiest_kitchen/props";
import { canvasTex } from "./station";
import { COACH, TRACK } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const RAIL = -TRACK.drop + 0.255;              // rail top (platform top is 0)
const BODY0 = 0.12, ROOF = COACH.roof;         // coach body bottom and roof (eaves) heights

/** one coach side: blue with a cream band, two doors, 12 barred windows with sleepy passengers (heads with shut eyes, some leaning) */
const coachSide = (seed: number, code: string) => canvasTex(2048, 420, (c, W, H) => { const R = rnd(seed), sy = H / (ROOF - BODY0), Y = (y: number) => H - (y - BODY0) * sy;
  c.fillStyle = "#24539c"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.03 * R()})`; c.fillRect(R() * W, R() * H, 40 + 200 * R(), 4 + 20 * R()); }
  c.fillStyle = "#f1e6c8"; c.fillRect(0, Y(1.0), W, 18); c.fillRect(0, Y(2.6), W, 12);
  const doorW = W * 0.055;
  for (const dx of [W * 0.02, W - W * 0.02 - doorW]) { c.fillStyle = "#1c447f"; c.fillRect(dx, Y(2.35), doorW, Y(0.35) - Y(2.35)); c.fillStyle = "#0f1c2c"; c.fillRect(dx + doorW * 0.25, Y(2.0), doorW * 0.5, Y(1.55) - Y(2.0));
    c.strokeStyle = "#c9ced4"; c.lineWidth = 5; c.beginPath(); c.moveTo(dx - 6, Y(0.6)); c.lineTo(dx - 6, Y(2.0)); c.moveTo(dx + doorW + 6, Y(0.6)); c.lineTo(dx + doorW + 6, Y(2.0)); c.stroke(); }
  const n = 12, x0 = W * 0.1, x1 = W * 0.9, ww = (x1 - x0) / n * 0.72, wy0 = Y(2.25), wy1 = Y(1.25);
  for (let k = 0; k < n; k++) { const x = x0 + (k + 0.14) * (x1 - x0) / n;
    c.fillStyle = "#cfd6dc"; c.beginPath(); c.roundRect(x - 8, wy0 - 8, ww + 16, wy1 - wy0 + 16, 14); c.fill();
    c.fillStyle = "#16212e"; c.beginPath(); c.roundRect(x, wy0, ww, wy1 - wy0, 10); c.fill();
    // one to three sleepy heads per window
    const m = 1 + Math.floor(R() * 3);
    for (let j = 0; j < m; j++) { const hx = x + ww * (j + 0.5) / m + (R() - 0.5) * 10, hy = wy0 + (wy1 - wy0) * (0.55 + 0.15 * R()), r = (wy1 - wy0) * 0.22, tilt = (R() - 0.5) * 0.7;
      c.save(); c.translate(hx, hy); c.rotate(tilt);
      c.fillStyle = ["#f1c9a5", "#d9a679", "#b98457", "#f6dcc4"][Math.floor(R() * 4)]; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
      c.fillStyle = ["#1d1a1a", "#3a2a1f", "#5c5c5c"][Math.floor(R() * 3)]; c.beginPath(); c.arc(0, -r * 0.2, r * 1.02, Math.PI * 1.05, Math.PI * 1.95); c.fill();
      c.strokeStyle = "#1d1416"; c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.38, r * 0.05, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
      if (R() > 0.5) { c.beginPath(); c.ellipse(0, r * 0.5, r * 0.14, r * 0.18, 0, 0, 7); c.fillStyle = "#5a2a2a"; c.fill(); }
      c.fillStyle = ["#d84a3a", "#3a8f5a", "#e0b23a", "#7a4ab8", "#e8e2d4"][Math.floor(R() * 5)]; c.fillRect(-r * 1.1, r * 0.9, r * 2.2, r * 1.4); c.restore(); }
    c.strokeStyle = "#aab3bb"; c.lineWidth = 5; for (let b = 1; b < 6; b++) { const y = wy0 + (wy1 - wy0) * b / 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ww, y); c.stroke(); } }
  c.fillStyle = "#f1e6c8"; c.font = "900 56px Inter"; c.textAlign = "center"; c.fillText(code, W * 0.5, Y(0.55));
  c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, H - 10, W, 10); });

const coach = (seed: number, code: string) => { const g = new THREE.Group(), A = new Builder(), L = COACH.len, w = COACH.w, z = TRACK.z;
  const side = new THREE.MeshStandardMaterial({ map: coachSide(seed, code), roughness: 0.55, metalness: 0.15 });
  const bodyH = ROOF - BODY0, near = new THREE.Mesh(new THREE.PlaneGeometry(L, bodyH), side); near.position.set(L / 2, BODY0 + bodyH / 2, z + w / 2); near.castShadow = true; near.receiveShadow = true; g.add(near);
  const far = near.clone(); far.position.z = z - w / 2; far.rotation.y = Math.PI; g.add(far);
  A.box(L, bodyH, w - 0.04, mt("#24539c", 0.4, 0.15), L / 2, BODY0 + bodyH / 2, z, 0.0);
  // the curved roof, end walls with the rubber gangway, the under-frame, two bogies with wheels
  A.put(new THREE.CylinderGeometry(w / 2 / Math.sin(0.62), w / 2 / Math.sin(0.62), L, 32, 1, false, -0.62, 1.24), mt("#8f969c", 0.3, 0.3), [L / 2, ROOF - w / 2 / Math.tan(0.62), z], [0, 0, Math.PI / 2]);
  for (const ex of [0.02, L - 0.02]) { A.box(0.06, bodyH, w - 0.1, mt("#1d3f75", 0.3), ex, BODY0 + bodyH / 2, z, 0.0); A.box(0.4, 2.2, 1.2, mt("#2b2b2b", 0.2), ex, 1.25, z, 0.05); }
  A.box(L - 0.6, 0.45, w - 0.6, mt("#2a2c30", 0.3, 0.3), L / 2, BODY0 - 0.25, z, 0.01);
  for (const bx of [2.4, L - 2.4]) { A.box(2.6, 0.32, w - 0.5, mt("#232427", 0.3, 0.4), bx, RAIL + 0.5, z, 0.02);
    for (const wx of [-0.9, 0.9]) for (const s of [-1, 1]) { A.cyl(0.46, 0.12, mt("#3b3d42", 0.4, 0.6), bx + wx, RAIL + 0.46, z + s * TRACK.gauge / 2, [Math.PI / 2, 0, 0], 20); A.cyl(0.18, 0.14, mt("#8f949a", 0.6, 0.7), bx + wx, RAIL + 0.46, z + s * (TRACK.gauge / 2 + 0.01), [Math.PI / 2, 0, 0], 12); } }
  // a footstep under each door (near side)
  for (const dx of [L * 0.02 + L * 0.0275, L - L * 0.02 - L * 0.0275]) A.box(0.7, 0.05, 0.25, mt("#8f949a", 0.6, 0.6), dx, BODY0 - 0.05, z + w / 2 + 0.08, 0.005);
  g.add(A.done()); return g; };

/** the electric locomotive (nose at local x = 0, body to +x): red with a cream band, a sloped cab, headlights, a pantograph to the wire */
const loco = () => { const g = new THREE.Group(), A = new Builder(), L = 17, w = COACH.w * 1.02, z = TRACK.z, red = mt("#c8352b", 0.55, 0.2), cream = mt("#f1e6c8", 0.5), dark = mt("#1a1d22", 0.7, 0.3);
  A.box(L - 1.2, ROOF - BODY0 - 0.15, w, red, 1.2 + (L - 1.2) / 2, BODY0 + (ROOF - BODY0 - 0.15) / 2, z, 0.08);
  // the cab nose: a sloped block at the front
  const sh = new THREE.Shape([new THREE.Vector2(0, BODY0), new THREE.Vector2(1.3, BODY0), new THREE.Vector2(1.3, ROOF - 0.15), new THREE.Vector2(0.75, ROOF - 0.15), new THREE.Vector2(0.15, 1.6), new THREE.Vector2(0, 1.4)]);
  A.put(new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), red, [0, 0, z - w / 2]);
  A.box(L, 0.22, w + 0.02, cream, L / 2, 1.05, z, 0.02); A.box(0.06, 0.6, w * 0.8, mt("#f2c21a", 0.4), 0.06, 0.9, z, 0.01);
  // windscreen and side cab windows; headlights; buffers; the roof gear and a pantograph up to the overhead wire
  A.box(0.05, 0.7, w * 0.8, dark, 0.48, 2.12, z, 0.02, [0, 0, -0.78]); for (const s of [-1, 1]) A.box(0.7, 0.55, 0.03, dark, 1.0, 2.15, z + s * (w / 2 + 0.01), 0.02);
  for (const s of [-1, 1]) { A.cyl(0.08, 0.1, mt("#2a2a2a"), 0.02, 0.75, z + s * 0.75, [0, 0, Math.PI / 2], 10); A.cyl(0.12, 0.25, mt("#2a2a2a", 0.4, 0.5), -0.1, 0.35, z + s * 0.7, [0, 0, Math.PI / 2], 12); }
  for (const bx of [3.2, L - 3.2]) { A.box(3.4, 0.4, w - 0.4, mt("#232427", 0.3, 0.4), bx, RAIL + 0.55, z, 0.02); for (const wx of [-1.1, 0, 1.1]) for (const s of [-1, 1]) A.cyl(0.55, 0.12, mt("#3b3d42", 0.4, 0.6), bx + wx, RAIL + 0.55, z + s * TRACK.gauge / 2, [Math.PI / 2, 0, 0], 20); }
  A.box(L - 3, 0.3, w - 0.8, mt("#6c7177", 0.4, 0.4), L / 2 + 0.6, ROOF - 0.05, z, 0.02);
  const px = L * 0.3, pTop = 5.85; A.box(1.4, 0.05, 0.05, mt("#2a2a2a", 0.4, 0.5), px, ROOF + 0.15, z, 0); A.box(0.04, Math.hypot(pTop - ROOF - 0.15, 0.6), 0.04, mt("#2a2a2a", 0.4, 0.5), px, (pTop + ROOF + 0.15) / 2, z, 0, [0, 0, 0.3]);
  A.box(1.2, 0.04, 0.6, mt("#2a2a2a", 0.4, 0.5), px - 0.25, pTop, z, 0);
  g.add(A.done());
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), glow("#fff6d0", 2.4)); lamp.position.set(-0.02, 2.75, z); lamp.rotation.y = -Math.PI / 2; lamp.userData.noInk = true; g.add(lamp);
  for (const s of [-1, 1]) { const l2 = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), glow("#fff6d0", 2.2)); l2.position.set(-0.03, 0.75, z + s * 0.75); l2.rotation.y = -Math.PI / 2; l2.userData.noInk = true; g.add(l2); }
  return Object.assign(g, { len: L }); };

export const train = () => { const g = new THREE.Group(), lo = loco(); g.add(lo); let x = lo.len + COACH.gap;
  ["S3", "S4", "S5", "S6"].slice(0, COACH.n).forEach((code, i) => { const c = coach(11 + i * 7, code); c.position.x = x; g.add(c); x += COACH.len + COACH.gap; });
  const set = (front: number, _t = 0) => { g.position.x = front; g.visible = front < 40; };
  return Object.assign(g, { set, length: x }); };
