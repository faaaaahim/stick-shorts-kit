// Christmas turkey · STORY PROPS: the turkey (thawed / frozen / burnt), the lifter hook, the dial thermometer, the boil-over,
// the fire and the fireball, the steam-room demonstration. Metres; each prop is made once and moved every frame (Scene.tsx).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { mt, STEEL, glow, signMat, burst } from "../germiest_kitchen/props";
import { FRYER, OIL_Y, LIFTER_ROD } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

// ---------------- the TURKEY: origin = bottom centre, the drumsticks point to +x, length 0.36 m ----------------
export type Turkey = THREE.Group & { setFrost: (k: number) => void; setBurnt: (k: number) => void };
export const turkey = (frozen0 = 0): Turkey => {
  const g = new THREE.Group() as Turkey, skinM = new THREE.MeshStandardMaterial({ color: "#f3c9a6", roughness: 0.55 }), boneM = mt("#fbf6ea", 0.4);
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, p: number[], s: number[] = [1, 1, 1], r: number[] = [0, 0, 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(p[0], p[1], p[2]); o.scale.set(s[0], s[1], s[2]); o.rotation.set(r[0], r[1], r[2]); o.castShadow = true; g.add(o); return o; };
  const ball = new THREE.SphereGeometry(1, 28, 18);
  add(ball, skinM, [0, 0.105, 0], [0.18, 0.105, 0.135]);                        // the body
  add(ball, skinM, [0.04, 0.15, 0], [0.12, 0.07, 0.1]);                         // the breast
  add(ball, skinM, [-0.15, 0.09, 0], [0.05, 0.05, 0.06]);                       // the neck end
  for (const s of [-1, 1]) { add(ball, skinM, [0.14, 0.13, s * 0.075], [0.09, 0.05, 0.05], [0, s * 0.35, 0.35]);   // the drumsticks
    add(new THREE.CylinderGeometry(0.012, 0.014, 0.07, 8), boneM, [0.23, 0.17, s * 0.1], [1, 1, 1], [0, 0, -1.0]);
    add(ball, boneM, [0.26, 0.19, s * 0.11], [0.02, 0.018, 0.022]);
    add(ball, skinM, [-0.02, 0.1, s * 0.13], [0.08, 0.04, 0.03], [0, 0, 0.3]); }                                      // the wings
  // ice: a frosty shell with crystals, white-blue; it melts away (scale and opacity)
  const iceM = new THREE.MeshStandardMaterial({ color: "#eaf6ff", roughness: 0.35, metalness: 0.05, emissive: new THREE.Color("#9fcfff"), emissiveIntensity: 0.12, transparent: true, opacity: 0.92 });
  const ice = new THREE.Group(); ice.add(new THREE.Mesh(ball, iceM)); ice.children[0].scale.set(0.2, 0.125, 0.155); ice.children[0].position.y = 0.11;
  const R = rnd(7); for (let i = 0; i < 26; i++) { const a = R() * Math.PI * 2, e = R() * 1.2, c = new THREE.Mesh(new THREE.OctahedronGeometry(0.018 + 0.016 * R()), iceM);
    c.position.set(0.19 * Math.cos(a) * Math.cos(e), 0.11 + 0.12 * Math.sin(e), 0.15 * Math.sin(a) * Math.cos(e)); c.rotation.set(R() * 3, R() * 3, R() * 3); ice.add(c); }
  for (const s of [-1, 1]) { const c = new THREE.Mesh(ball, iceM); c.position.set(0.17, 0.14, s * 0.085); c.scale.set(0.11, 0.065, 0.065); ice.add(c); }
  ice.traverse((o) => (o.userData.noInk = false)); g.add(ice);
  g.setFrost = (k) => { ice.visible = k > 0.02; ice.scale.setScalar(0.92 + 0.08 * k); iceM.opacity = 0.35 + 0.57 * k; };
  const raw = new THREE.Color("#f3c9a6"), gold = new THREE.Color("#c9822e"), char = new THREE.Color("#4a2a16");
  g.setBurnt = (k) => { skinM.color.copy(raw).lerp(gold, Math.min(1, k * 2)).lerp(char, Math.max(0, k * 2 - 1)); };
  g.setFrost(frozen0); return g; };

// ---------------- the LIFTER: a T handle, a steel rod and a hook; origin = the middle of the T (the hand), the rod hangs down ----------------
export const lifter = () => { const A = new Builder(), s = STEEL();
  A.cyl(0.012, 0.2, mt("#2b2a30", 0.4), 0, 0, 0, [0, 0, Math.PI / 2], 8);                        // the T grip (black)
  A.cyl(0.008, LIFTER_ROD, s, 0, -LIFTER_ROD / 2, 0, [0, 0, 0], 6);
  A.put(new THREE.TorusGeometry(0.035, 0.007, 6, 16, Math.PI * 1.3), s, [0.035, -LIFTER_ROD, 0], [0, 0, Math.PI]);   // the hook
  return A.done(); };

// ---------------- the DIAL THERMOMETER on the pot's rim: a face with °C and a needle (in the fryer's group) ----------------
export const dial = () => { const g = new THREE.Group(), R = 0.036;
  const face = new THREE.Mesh(new THREE.CircleGeometry(R, 40), signMat(512, 512, (c, W, H) => { c.fillStyle = "#fbf8f0"; c.fillRect(0, 0, W, H); const cx = W / 2, cy = H / 2;
    c.strokeStyle = "#1c1c22"; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, 236, 0, 7); c.stroke();
    // 0-250 °C over 270° (from -225° to +45°): ticks, numbers, a red band 160-200
    const ang = (v: number) => (-225 + (v / 250) * 270) * Math.PI / 180;
    c.strokeStyle = "#d42a1e"; c.lineWidth = 34; c.beginPath(); c.arc(cx, cy, 190, ang(160), ang(200)); c.stroke();
    c.fillStyle = "#1c1c22"; c.strokeStyle = "#1c1c22"; c.font = "900 54px Arial"; c.textAlign = "center"; c.textBaseline = "middle";
    for (let v = 0; v <= 250; v += 10) { const a = ang(v), L = v % 50 ? 18 : 34; c.lineWidth = v % 50 ? 5 : 9; c.beginPath(); c.moveTo(cx + Math.cos(a) * 214, cy + Math.sin(a) * 214); c.lineTo(cx + Math.cos(a) * (214 - L), cy + Math.sin(a) * (214 - L)); c.stroke();
      if (v % 50 === 0) c.fillText(String(v), cx + Math.cos(a) * 150, cy + Math.sin(a) * 150); }
    c.font = "900 50px Arial"; c.fillText("°C", cx, cy + 105); c.font = "900 24px Arial"; c.fillStyle = "#ffffff"; c.save(); c.translate(cx + Math.cos(ang(191)) * 190, cy + Math.sin(ang(191)) * 190); c.rotate(ang(191) + Math.PI / 2); c.fillText("FRY", 0, 1); c.restore(); }, 0.35));
  face.userData.noInk = true; g.add(face);
  const needle = new THREE.Group(), nm = new THREE.MeshBasicMaterial({ color: "#d42a1e" });
  const n = new THREE.Mesh(new THREE.BoxGeometry(0.003, R * 0.8, 0.0015), nm); n.position.y = R * 0.38; n.userData.noInk = true; needle.add(n);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(0.004, 12), new THREE.MeshBasicMaterial({ color: "#1c1c22" })); hub.position.z = 0.0012; hub.userData.noInk = true; needle.add(hub);
  needle.position.z = 0.0015; g.add(needle);
  /** the needle at v °C */
  const setTemp = (v: number) => { const a = (-225 + (Math.max(0, Math.min(250, v)) / 250) * 270) * Math.PI / 180; needle.rotation.z = -(a + Math.PI / 2); };
  // on the pot: in front of the dial body that yard.ts builds (fryer space)
  g.position.set(-FRYER.potR * 0.6, FRYER.stand + FRYER.potH + 0.12 - 0.001, FRYER.potR * 0.79 + 0.009); g.rotation.x = -0.12;
  setTemp(20); return { g, setTemp }; };

// ---------------- the BOIL-OVER: rising oil (the fryer's disc), foam on top, oil running down the outside ----------------
export const boil = () => { const g = new THREE.Group(), r = FRYER.potR, R = rnd(13), N = 70;
  const foamM = new THREE.MeshStandardMaterial({ color: "#f1cf7a", emissive: new THREE.Color("#a06010"), emissiveIntensity: 0.3, roughness: 0.25 });
  const foam = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), foamM, N); foam.userData.noInk = true; foam.frustumCulled = false; g.add(foam);
  const seeds = Array.from({ length: N }, () => [R(), R(), R(), R()]);
  // the run-down: a shell just outside the pot wall, open, that grows down from the rim (golden, glossy)
  const runM = new THREE.MeshStandardMaterial({ color: "#d89a2c", emissive: new THREE.Color("#7a4008"), emissiveIntensity: 0.25, roughness: 0.15, transparent: true, opacity: 0.92, side: THREE.DoubleSide });
  const run = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.012, r + 0.014, 1, 40, 1, true), runM); run.userData.noInk = true; g.add(run);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(r + 0.004, 0.022, 8, 40), runM); lip.rotation.x = Math.PI / 2; lip.userData.noInk = true; g.add(lip);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
  /** level: oil surface height (fryer space); froth 0-1: bubbles; over 0-1: how far it has run down the outside */
  const set = (F: number, level: number, froth: number, over: number) => {
    foam.visible = froth > 0.01; for (let i = 0; i < N; i++) { const [a, b, c, d] = seeds[i], ph = (F * (0.15 + 0.2 * d) + a * 10) % 1, rr = Math.sqrt(b) * r * 0.95, an = c * Math.PI * 2 + F * 0.01;
      P.set(rr * Math.cos(an), level + 0.01 * Math.sin(ph * Math.PI) * froth, rr * Math.sin(an)); S.setScalar((0.006 + 0.022 * d) * froth * Math.sin(ph * Math.PI)); M4.compose(P, Q, S); foam.setMatrixAt(i, M4); }
    foam.instanceMatrix.needsUpdate = true;
    const top = FRYER.stand + FRYER.potH, len = Math.max(0.001, over * (FRYER.potH + 0.02)); run.visible = lip.visible = over > 0.01;
    run.scale.set(1, len, 1); run.position.y = top - len / 2; lip.position.y = top + 0.006; };
  return { g, set }; };

// ---------------- FIRE: flames that run along the spill and up the pot, a fireball, smoke ----------------
const flameCols = ["#ff7a1a", "#ffb21a", "#ff5a14", "#ffd34a", "#ff8a20"];
export const fire = () => { const g = new THREE.Group(), R = rnd(17), N = 40, H = FRYER.stand, r = FRYER.potR;
  const tongues = Array.from({ length: N }, (_, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.16, 8).translate(0, 0.08, 0), new THREE.MeshBasicMaterial({ color: flameCols[i % 5], transparent: true, opacity: 0.92, depthWrite: false }));
    m.userData.noInk = true; g.add(m); return { m, a: R() * Math.PI * 2, b: R(), c: R() }; });
  const light = new THREE.PointLight("#ff8a30", 0, 9, 1.3); light.position.set(0, H + 0.3, 0.2); g.add(light);
  // the fireball: a cluster of glowing balls that swells and rises, and its own light
  const ballM = ["#ffb300", "#ff6a00", "#e02a00"].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95, toneMapped: false })), balls = new THREE.Group();
  const bs = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), ballM[i % 3]); m.userData.noInk = true; balls.add(m); return [R(), R(), R(), R()]; });
  g.add(balls); const smoke = burst({ n: 40, gap: 1.0, life: 70, size: 0.9, rise: 2.2, opacity: 0.9, color: "#3a3640", seed: 23 }); g.add(smoke.g);
  /** k: the spill fire (0-1, how far up it has climbed: 0 burner, 0.5 the spill on the ground, 1 the pot's walls); fb: fireball age (frames, <0 none); sm: smoke age */
  const set = (F: number, k: number, fb: number, sm: number) => {
    tongues.forEach((t, i) => { const on = k > 0.02 && t.b < k * 1.3; t.m.visible = on; if (!on) return;
      const up = t.b > 0.5, rr = up ? r + 0.02 : 0.08 + 0.3 * t.c, y = up ? H + (t.b - 0.5) * 2 * FRYER.potH * 0.9 : (t.b < 0.15 ? H - 0.12 : 0.0);
      const fl = (0.7 + 0.35 * Math.sin(F * 1.7 + i * 2.1) + 0.15 * Math.sin(F * 3.3 + i)) * (up ? 1.3 : 1) * Math.min(1, k * 2);
      t.m.position.set(rr * Math.cos(t.a), y, rr * Math.sin(t.a)); t.m.scale.set(fl, fl * (1.2 + t.c), fl); t.m.rotation.set(0.2 * Math.sin(F * 1.1 + i), 0, 0.25 * Math.sin(F * 1.3 + i * 1.7)); });
    const u = fb < 0 ? -1 : fb / 40; balls.visible = u >= 0 && u < 1;
    if (balls.visible) balls.children.forEach((m, i) => { const [a, b, c, d] = bs[i], s = (0.3 + 0.9 * Math.sqrt(u)) * (0.5 + 0.7 * d) * (1 - Math.pow(u, 3));
      m.position.set(Math.cos(a * 6.3) * (0.1 + 0.7 * u) * b, H + FRYER.potH + 0.2 + 3.0 * Math.sqrt(u) * (0.4 + 0.6 * c), Math.sin(a * 6.3) * (0.1 + 0.6 * u) * b); m.scale.setScalar(Math.max(0.001, s)); });
    light.intensity = 6 * Math.min(1, k * 2) * (0.85 + 0.15 * Math.sin(F * 2.9)) + (balls.visible ? 40 * (1 - u) : 0);
    light.position.y = balls.visible ? H + 1.2 : H + 0.3;
    smoke.set(sm, [0, H + FRYER.potH + 0.3, 0], [0.002, 0.012, 0.004]); };
  return { g, set }; };

// ---------------- the STEAM ROOM demonstration: one water drop and its steam (1 : 1700 by volume = 1 : 11.9 by radius) ----------------
export const steamDemo = () => { const g = new THREE.Group();
  const drop = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: "#3d8fe0", roughness: 0.1, metalness: 0.1, emissive: new THREE.Color("#1a4a90"), emissiveIntensity: 0.3 }));
  drop.scale.setScalar(0.012); g.add(drop);
  const bub = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshStandardMaterial({ color: "#e4f0ff", roughness: 0.2, transparent: true, opacity: 0.78, depthWrite: false, emissive: new THREE.Color("#a8c8ff"), emissiveIntensity: 0.3 }));
  bub.userData.noInk = true; g.add(bub);
  const tag = (txt: string, bg: string) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.06), signMat(640, 192, (c, W, H) => { c.fillStyle = bg; c.beginPath(); c.roundRect(6, 6, W - 12, H - 12, 40); c.fill();
    c.strokeStyle = "#1c1c22"; c.lineWidth = 12; c.stroke(); c.fillStyle = "#ffffff"; let px = 104; c.font = `900 ${px}px Arial Black, Arial`; while (c.measureText(txt).width > W - 70 && px > 30) { px -= 4; c.font = `900 ${px}px Arial Black, Arial`; } c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, W / 2, H / 2 + 4); }, 0.6)); m.userData.noInk = true; return m; };
  const t1 = tag("WATER", "#2f7fd8"), t2 = tag("STEAM ×1700", "#d8352b"); t1.scale.set(0.8, 0.8, 1); t2.scale.set(1.25, 1.25, 1); g.add(t1, t2);
  /** k: 0 the drop alone, 1 full steam volume; cam: face the labels to it (world) */
  const set = (k: number, show: boolean, camW: THREE.Vector3) => { g.visible = show; if (!show) return;
    const rB = 0.012 * (1 + 10.9 * k); bub.visible = k > 0.01; bub.scale.setScalar(rB); bub.position.set(0, rB - 0.012, 0);
    t1.position.set(-0.13, 0.05, 0.02); t2.position.set(0.02, 2 * rB + 0.03, 0.03); t2.visible = k > 0.6;
    g.updateMatrixWorld(true); for (const t of [t1, t2]) t.lookAt(camW); };
  return { g, set }; };

// ---------------- the RISING BUBBLES around the turkey in the oil (block 3 macro) ----------------
export const bubbles = () => { const N = 60, R = rnd(29), m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: "#fff6dc", roughness: 0.1, transparent: true, opacity: 0.85 }), N);
  m.userData.noInk = true; m.frustumCulled = false; const s = Array.from({ length: N }, () => [R(), R(), R(), R()]), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
  /** k 0-1: how fiercely; level: oil surface (fryer space) */
  const set = (F: number, k: number, level: number) => { m.visible = k > 0.01; for (let i = 0; i < N; i++) { const [a, b, c, d] = s[i], ph = ((F * (0.03 + 0.05 * d) + a) % 1), rr = 0.05 + b * 0.16, an = c * Math.PI * 2;
    P.set(rr * Math.cos(an), FRYER.stand + 0.05 + ph * (level - FRYER.stand - 0.05), rr * Math.sin(an)); S.setScalar((0.004 + 0.012 * d) * k * (0.5 + ph)); M4.compose(P, Q, S); m.setMatrixAt(i, M4); }
    m.instanceMatrix.needsUpdate = true; };
  return { g: m, set }; };

/** the oil's resting height (fryer space) */
export const OIL_REST = OIL_Y;
