// Chicken short · BIRDS: hens and chicks in the kit's look (painted toon volumes with a thick ink shell, a cartoon face on the front).
// Built once per bird (makeBird), posed every frame (poseBird: pure function of the pose). Metres; origin on the ground between the feet,
// +z = where the beak points. `round` 0-1 swells the body into a ball (Balloon, full of eggs); `sit` folds the legs.
import * as THREE from "three";
import { paintMat, inkMat } from "../../kit/character/paint";

export type BirdKind = "hen" | "chick";
export interface BirdStyle { kind: BirdKind; body: string; chest?: string; wing: string; tail: string; comb?: string; beak: string; legs: string; size?: number; cheek?: string }
export type BirdEyes = "open" | "closed" | "happy" | "wide" | "angry" | "sad" | "dizzy";
export interface BirdPose {
  at: [number, number]; y?: number; fly?: number; turn: number;   // y: what the feet stand on; fly: height above it
  round?: number; sit?: number; squash?: number; lean?: number; roll?: number;
  wings?: [number, number];           // flap 0-1 (left, right)
  walk?: { phase: number; amp: number };
  head?: { turn?: number; tilt?: number; peck?: number; dy?: number };
  beak?: number; eyes?: BirdEyes; blink?: number; look?: [number, number];
  hidden?: boolean;
}
export type Bird = THREE.Group & { style: BirdStyle; parts: Record<string, THREE.Object3D> };

const INKC = "#2B1820";
const MATS = new Map<string, THREE.ShaderMaterial>();
const pm = (color: string) => { let m = MATS.get(color); if (!m) { m = paintMat({ color, shade: [0.8, 0.76, 0.9], bright: 0.05, rim: 0.12, sheen: 0.35, paint: 0.6, light: [0.5, 0.7, 0.5] }); MATS.set(color, m); } return m; };
const INK_MAT = inkMat(INKC, THREE.BackSide);
const SPH = new THREE.SphereGeometry(1, 28, 20), CONE = new THREE.ConeGeometry(1, 1, 20, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 10), TOR = new THREE.TorusGeometry(1, 0.22, 8, 20, Math.PI);
/** all birds' paint materials: the light direction and site light are set on these every frame */
export const birdMaterials = () => [...MATS.values()];

/** an ellipsoid with its ink shell (shell t metres thicker) */
const blob = (color: string, r: [number, number, number], t: number) => { const g = new THREE.Group(), f = new THREE.Mesh(SPH, pm(color)), s = new THREE.Mesh(SPH, INK_MAT);
  f.scale.set(...r); s.scale.set(r[0] + t, r[1] + t, r[2] + t); g.add(f, s); g.userData.r = r; g.userData.t = t; return g; };
const setR = (g: THREE.Object3D, r: [number, number, number]) => { const t = g.userData.t as number; g.children[0].scale.set(...r); g.children[1].scale.set(r[0] + t, r[1] + t, r[2] + t); };
const flat = (color: string, r: [number, number, number]) => { const m = new THREE.Mesh(SPH, new THREE.MeshBasicMaterial({ color, toneMapped: false })); m.scale.set(...r); return m; };
const stick = (color: string, r: number, t: number) => { const g = new THREE.Group(), f = new THREE.Mesh(CYL, pm(color)), s = new THREE.Mesh(CYL, INK_MAT); f.scale.set(r, 1, r); s.scale.set(r + t, 1, r + t); g.add(f, s); g.userData.r = r; return g; };
/** a stick between two points (in the parent's space) */
const span = (o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a), L = d.length(); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); o.scale.set(1, Math.max(L, 1e-4), 1); };

export const makeBird = (style: BirdStyle): Bird => {
  const g = new THREE.Group() as Bird, P: Record<string, THREE.Object3D> = {}, hen = style.kind === "hen", T = hen ? 0.011 : 0.007;
  g.style = style; g.parts = P;
  const root = new THREE.Group(); g.add(root); P.root = root;
  const body = new THREE.Group(); root.add(body); P.body = body;
  P.torso = blob(style.body, [1, 1, 1], T); body.add(P.torso);
  if (style.chest) { P.chest = blob(style.chest, [1, 1, 1], 0); body.add(P.chest); }
  // tail feathers (3 for a hen, a tuft for a chick)
  const tail = new THREE.Group(); body.add(tail); P.tail = tail;
  (hen ? [-0.42, 0, 0.42] : [-0.3, 0.3]).forEach((a) => { const f = blob(style.tail, hen ? [0.035, 0.13, 0.055] : [0.012, 0.03, 0.015], T * 0.8); f.rotation.set(-0.7, 0, a); f.children.forEach((c) => (c.position.y = hen ? 0.1 : 0.02)); tail.add(f); });
  // wings: pivot at the shoulder, the feather blob hanging back and down from it
  for (const s of [-1, 1]) { const w = new THREE.Group(), f = blob(style.wing, hen ? [0.045, 0.11, 0.16] : [0.018, 0.035, 0.045], T * 0.8); f.position.set(0, hen ? -0.06 : -0.02, hen ? -0.06 : -0.015); f.rotation.x = 0.25; w.add(f); body.add(w); P[s < 0 ? "wingL" : "wingR"] = w; }
  // head
  const head = new THREE.Group(); root.add(head); P.head = head;
  const HR = hen ? 0.1 : 0.052; P.skull = blob(style.body, [HR, HR * 1.02, HR], T); head.add(P.skull);
  if (style.cheek) { for (const s of [-1, 1]) { const c = flat(style.cheek, [HR * 0.2, HR * 0.13, 0.004]); c.position.set(s * HR * 0.55, -HR * 0.25, HR * 0.86); c.rotation.y = s * 0.55; head.add(c); } }
  if (hen && style.comb) { const comb = new THREE.Group(); [[-0.035, 0.032], [0.0, 0.042], [0.037, 0.034]].forEach(([z, r]) => { const b = blob(style.comb!, [r * 0.7, r, r], T * 0.8); b.position.set(0, HR * 0.95, z); comb.add(b); }); head.add(comb); P.comb = comb;
    const wat = blob(style.comb, [0.022, 0.035, 0.02], T * 0.7); wat.position.set(0, -HR * 0.62, HR * 0.72); head.add(wat); P.wattle = wat; }
  if (!hen) { const tuft = blob(style.body, [0.01, 0.028, 0.01], T * 0.7); tuft.position.set(0, HR * 1.05, 0); tuft.rotation.x = -0.4; head.add(tuft); }
  // beak: upper and lower halves (cones pointing +z); the lower one opens
  const BL = hen ? 0.075 : 0.04, BR = hen ? 0.034 : 0.02;
  const mkBeak = (sy: number) => { const b = new THREE.Group(), f = new THREE.Mesh(CONE, pm(style.beak)), s = new THREE.Mesh(CONE, INK_MAT); f.scale.set(BR, BL, BR * 0.55); s.scale.set(BR + T * 0.7, BL + T, BR * 0.55 + T * 0.7);
    f.rotation.x = s.rotation.x = Math.PI / 2; f.position.z = s.position.z = BL / 2; b.add(f, s); b.position.set(0, sy, HR * 0.78); return b; };
  P.beakU = mkBeak(-HR * 0.1); P.beakL = mkBeak(-HR * 0.24); P.beakL.scale.set(0.8, 0.8, 0.7); head.add(P.beakU, P.beakL);
  // eyes: on the front of the face (cartoon); white, pupil, a shine; a closed eye is an ink arc; brows for anger and sadness
  for (const s of [-1, 1]) { const e = new THREE.Group(), ER = hen ? 0.03 : 0.022;
    const white = new THREE.Mesh(SPH, new THREE.MeshBasicMaterial({ color: "#fffdf8", toneMapped: false })); white.scale.set(ER, ER * 1.25, ER * 0.5);
    const rim = new THREE.Mesh(SPH, INK_MAT); rim.scale.set(ER + 0.005, ER * 1.25 + 0.005, ER * 0.5); rim.position.z = -0.002;
    const pupil = flat("#1a1014", [ER * 0.58, ER * 0.72, ER * 0.3]); pupil.position.z = ER * 0.32;
    const shine = flat("#ffffff", [ER * 0.2, ER * 0.2, ER * 0.1]); shine.position.set(ER * 0.18, ER * 0.3, ER * 0.5);
    const arc = new THREE.Mesh(TOR, new THREE.MeshBasicMaterial({ color: INKC, toneMapped: false })); arc.scale.set(ER * 0.9, ER * 0.9, ER * 0.9); arc.position.z = ER * 0.3;
    const brow = flat(INKC, [ER * 1.0, ER * 0.22, ER * 0.2]); brow.position.set(0, ER * 1.75, ER * 0.3);
    e.add(rim, white, pupil, shine, arc, brow); e.position.set(s * HR * 0.42, HR * 0.18, HR * 0.8); e.rotation.y = s * 0.38; head.add(e);
    P[s < 0 ? "eyeL" : "eyeR"] = e; e.userData = { white, rim, pupil, shine, arc, brow, ER }; }
  // legs: thigh-less sticks to the ankle, three toes forward and one back
  for (const s of [-1, 1]) { const leg = new THREE.Group(), shin = stick(style.legs, hen ? 0.013 : 0.006, T * 0.6), foot = new THREE.Group();
    [-0.55, 0, 0.55, Math.PI].forEach((a) => { const toe = stick(style.legs, hen ? 0.009 : 0.005, T * 0.5); const L = (hen ? 0.06 : 0.025) * (a === Math.PI ? 0.6 : 1); span(toe, new THREE.Vector3(0, 0.006, 0), new THREE.Vector3(Math.sin(a) * L, 0.004, Math.cos(a) * L)); foot.add(toe); });
    leg.add(shin, foot); root.add(leg); P[s < 0 ? "legL" : "legR"] = leg; leg.userData = { shin, foot }; }
  // a soft blob shadow on the ground
  const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: "#1d1a2a", transparent: true, opacity: 0.32, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.userData.noInk = true; sh.renderOrder = 1; g.add(sh); P.shadow = sh;
  g.traverse((o) => { o.userData.noInk = true; if ((o as THREE.Mesh).isMesh) { o.castShadow = false; o.frustumCulled = false; } });
  return g;
};

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** poses a bird (pure function of the pose) */
export const poseBird = (b: Bird, p: BirdPose) => {
  const P = b.parts, st = b.style, hen = st.kind === "hen", S = st.size ?? 1;
  b.visible = !p.hidden; if (p.hidden) return;
  const k = Math.max(0, p.round ?? 0), sit = p.sit ?? 0, sq = p.squash ?? 1;
  // body radii: an egg-shaped hen (longer front to back) that swells into a ball
  const b0: [number, number, number] = hen ? [0.15, 0.14, 0.19] : [0.058, 0.056, 0.062];
  const grow = 1 + 1.35 * k, roundK = Math.min(1, k * 1.4);
  const r: [number, number, number] = [b0[0] * grow * (1 + 0.18 * roundK), b0[1] * grow * (1 + 0.27 * roundK) * sq, b0[2] * grow * (1 - 0.0 * roundK) / Math.sqrt(sq)];
  const LEG = hen ? 0.15 : 0.045, legVis = 1 - sit;
  const base = p.y ?? 0, fly = p.fly ?? 0;
  const bodyY = (LEG * legVis + r[1] * (hen ? 0.92 : 0.95)) + base + fly;
  // walking: a bob and a waddle
  const ph = p.walk?.phase ?? 0, amp = p.walk?.amp ?? 0, bob = amp * (hen ? 0.012 : 0.008) * Math.abs(Math.sin(ph)), waddle = amp * 0.08 * Math.sin(ph);
  b.position.set(p.at[0], 0, p.at[1]); b.scale.setScalar(S); P.root.rotation.set(0, p.turn, 0);
  P.body.position.set(0, bodyY + bob, 0); P.body.rotation.set(-(p.lean ?? 0) - (hen ? 0.12 * (1 - roundK) : 0), 0, (p.roll ?? 0) + waddle);
  setR(P.torso, r);
  if (P.chest) { setR(P.chest, [r[0] * 0.78, r[1] * 0.72, r[2] * 0.6]); P.chest.position.set(0, -r[1] * 0.12, r[2] * 0.45); }
  P.tail.position.set(0, r[1] * 0.35, -r[2] * 0.85); P.tail.scale.setScalar(1 + 0.4 * k);
  const fl = p.wings ?? [0, 0];
  for (const [s, w] of [[-1, P.wingL], [1, P.wingR]] as [number, THREE.Object3D][]) { const f = fl[s < 0 ? 0 : 1];
    w.position.set(s * r[0] * 0.93, r[1] * 0.25, r[2] * 0.12); w.rotation.set(0.15 - 0.4 * f, s * (0.05 + 0.3 * f), s * (0.1 + 1.9 * f)); w.scale.setScalar(1 + 0.45 * k); }
  // head: on the front-top of the body, turns and pecks
  const H = p.head ?? {}, HR = hen ? 0.1 : 0.052, peck = H.peck ?? 0;
  const hp = v(0, bodyY + bob + r[1] * (hen ? 0.72 : 0.82) + (hen ? 0.07 : 0.03) * (1 - 0.6 * roundK) + (H.dy ?? 0) - peck * (hen ? 0.18 : 0.05), r[2] * (hen ? 0.62 : 0.3) + peck * (hen ? 0.1 : 0.03));
  P.head.position.copy(hp); P.head.rotation.set((H.tilt ?? 0) * 0 + peck * 0.9, (H.turn ?? 0), H.tilt ?? 0, "YXZ");
  // beak
  const bo = p.beak ?? 0; P.beakL.rotation.x = 0.55 * bo; P.beakU.rotation.x = -0.18 * bo;
  // eyes
  const ey = p.eyes ?? "open", blink = p.blink ?? 0, look = p.look ?? [0, 0];
  for (const [s, e] of [[-1, P.eyeL], [1, P.eyeR]] as [number, THREE.Object3D][]) { const u = e.userData as { white: THREE.Mesh; rim: THREE.Mesh; pupil: THREE.Mesh; shine: THREE.Mesh; arc: THREE.Mesh; brow: THREE.Mesh; ER: number }, ER = u.ER;
    const shut = ey === "closed" || ey === "happy", open = !shut, wide = ey === "wide" ? 1.3 : ey === "dizzy" ? 1.1 : 1, bl = Math.max(0.08, 1 - blink);
    u.white.visible = u.rim.visible = u.pupil.visible = open; u.shine.visible = open && ey !== "dizzy"; u.arc.visible = shut;
    e.scale.set(wide, wide * (open ? bl : 1), wide);
    u.pupil.position.set(look[0] * ER * 0.35, look[1] * ER * 0.35, ER * 0.32); u.pupil.scale.set(ER * (ey === "wide" ? 0.42 : 0.58), ER * (ey === "wide" ? 0.52 : 0.72), ER * 0.3);
    if (ey === "dizzy") u.pupil.position.x = s * ER * 0.25;
    u.arc.rotation.set(0, 0, ey === "happy" ? 0 : Math.PI); u.arc.position.y = ey === "happy" ? -ER * 0.2 : ER * 0.15;
    u.brow.visible = ey === "angry" || ey === "sad"; u.brow.rotation.z = (ey === "angry" ? -1 : 1) * s * -0.5; u.brow.position.y = ER * (ey === "angry" ? 1.35 : 1.6); }
  // legs: from under the body to the feet; walking swings the feet; sitting tucks them away
  for (const [s, leg] of [[-1, P.legL], [1, P.legR]] as [number, THREE.Object3D][]) { const u = leg.userData as { shin: THREE.Object3D; foot: THREE.Object3D };
    leg.visible = sit < 0.9; const side = s * (hen ? 0.055 : 0.022) * (1 + 0.5 * roundK), q = Math.sin(ph + (s < 0 ? 0 : Math.PI));
    const foot = v(side, Math.max(0, q) * amp * (hen ? 0.05 : 0.025) + base + fly, q * amp * (hen ? 0.06 : 0.025));
    const hip = v(side * 0.9, bodyY - r[1] * 0.75 + bob, r[2] * 0.05);
    span(u.shin, hip, foot.clone().add(v(0, 0.012, 0))); u.foot.position.copy(foot); u.foot.rotation.y = s * 0.15; }
  // shadow: shrinks when the bird is in the air
  const air = fly, shr = Math.max(r[0], r[2]) * 1.15 * (1 / (1 + air * 2));
  P.shadow.position.set(0, base + 0.012, 0); P.shadow.scale.set(shr, shr, 1); (P.shadow as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material.opacity = 0.3 / (1 + air * 3);
};

/** the head's world position (for pops, tears, looks) */
export const birdHead = (b: Bird) => b.parts.head.getWorldPosition(new THREE.Vector3());
