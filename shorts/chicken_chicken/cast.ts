// Chicken short · THE CAST of people-shaped characters: the farmer and the fox (kit humans), plus the fox's own pieces
// the kit does not have (ears, a snout with a jaw that opens, a bushy tail). The hens and chicks are in bird.ts.
// Invented designs.
import * as THREE from "three";
import type { Style3, Env } from "../../kit/character/build";
import type { Face, Pose3, Joints } from "../../kit/character/skeleton";
import { paintMat, inkMat, INK } from "../../kit/character/paint";

export interface CastMember { id: string; style: Style3; face: Face }
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: "#FFF4EA", skinShade: [0.88, 0.88, 0.97] as [number, number, number] };

/** the FARMER: red shirt under blue overalls with yellow buttons, a straw hat, a big moustache */
export const FARMER: CastMember = {
  id: "farmer",
  style: { ...BASE, width: 1.12, hat: { t: "straw", color: "#EBC766", band: "#C0392B" }, hair: { color: "#6b3f24", theta: 0.6, spikes: 7, amp: 0.06 }, mark: { t: "mustache" },
    clothes: [{ t: "plain", color: "#D8432F" }, { t: "panel", s0: 0.0, s1: 0.82, a: 0.78, color: "#3F6FB8" }, { t: "band", s0: 0.0, s1: 0.36, color: "#3F6FB8" },
      { t: "buttons", ang: 0.42, s0: 0.78, s1: 0.78, n: 1, r: 0.05, color: "#F2C230" }, { t: "buttons", ang: -0.42, s0: 0.78, s1: 0.78, n: 1, r: 0.05, color: "#F2C230" }] },
  face: { eyes: "moon", lid: 0.5, mouth: "smile", brows: { ang: 0.05, height: 0.02 }, eyesY: 0.03 },
};

/** the FOX: orange all over with a white belly; ears, snout and tail are added by addFox */
export const FOX: CastMember = {
  id: "fox",
  style: { ...BASE, skin: "#F08A3A", skinShade: [0.86, 0.8, 0.9], width: 0.86, size: 0.8, hat: null,
    clothes: [{ t: "plain", color: "#EC7A2C" }, { t: "panel", s0: 0.0, s1: 0.9, a: 0.5, color: "#FBF1E4" }] },
  face: { eyes: "chevron", mouth: "smirk", brows: { ang: -0.2, height: 0.0 }, eyesY: -0.04 },
};

// ---------------- the fox's pieces (head space: origin at the head centre, +y up, +z the face, unit D) ----------------
const mat = (color: string, light: [number, number, number]) => paintMat({ color, shade: [0.8, 0.74, 0.86], bright: 0.04, rim: 0.08, sheen: 0.3, paint: 1, light, side: THREE.DoubleSide });
const shell = (geo: THREE.BufferGeometry) => new THREE.Mesh(geo, inkMat(INK, THREE.BackSide));
const ear = (light: [number, number, number], s: number) => { const g = new THREE.Group();
  const o = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.42, 4, 1), mat("#EC7A2C", light)); o.scale.set(1, 1, 0.45); o.rotation.y = Math.PI / 4;
  const sh = shell(new THREE.ConeGeometry(0.2, 0.47, 4, 1)); sh.scale.copy(o.scale); sh.rotation.copy(o.rotation); sh.position.y = 0.005;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.16, 4, 1), mat("#2E2226", light)); tip.scale.set(1, 1, 0.5); tip.rotation.y = Math.PI / 4; tip.position.y = 0.14;
  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 3, 1), mat("#FBF1E4", light)); inner.scale.set(1, 1, 0.2); inner.position.set(0, -0.04, 0.05);
  g.add(o, sh, tip, inner); g.position.set(s * 0.3, 0.5, -0.02); g.rotation.z = -s * 0.32; return g; };
/** snout: a wedge pointing at +z; the lower jaw hinges open (jaw 0-1) and shows a red mouth with teeth */
const snout = (light: [number, number, number], jaw: number) => { const g = new THREE.Group();
  const up = new THREE.Group(), lo = new THREE.Group();
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat("#F4EDE4", light)); top.scale.set(0.95, 0.5, 1.45);
  const topS = shell(new THREE.SphereGeometry(0.245, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)); topS.scale.copy(top.scale);
  const roof = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), mat("#B22A33", light)); roof.rotation.x = Math.PI / 2; roof.scale.set(0.95, 1.45, 1); roof.position.y = -0.002;
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), mat("#241A1E", light)); nose.position.set(0, 0.07, 0.31);
  up.add(top, topS, roof, nose);
  for (let i = -2; i <= 2; i++) { if (i === 0) continue; const t = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 6), mat("#FFFFFF", light)); t.rotation.x = Math.PI; const a = (i / 2.4) * 1.1;
    t.position.set(Math.sin(a) * 0.17, -0.03, Math.cos(a) * 0.26); up.add(t); }
  const bot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat("#F4EDE4", light)); bot.scale.set(0.85, 0.35, 1.3);
  const botS = shell(new THREE.SphereGeometry(0.225, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)); botS.scale.copy(bot.scale);
  const tongue = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), mat("#C8323C", light)); tongue.rotation.x = -Math.PI / 2; tongue.scale.set(0.85, 1.3, 1); tongue.position.y = 0.002;
  lo.add(bot, botS, tongue);
  for (let i = -1; i <= 1; i += 2) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.07, 6), mat("#FFFFFF", light)); t.position.set(i * 0.11, 0.03, 0.17); lo.add(t); }
  lo.rotation.x = 0.85 * jaw; up.rotation.x = -0.25 * jaw;
  g.add(up, lo); g.position.set(0, -0.14, 0.36); return g; };
/** puts the ears and snout on the fox's head, the same head transform the kit uses (kit/character/build.ts) */
export const addFox = (g: THREE.Group, pose: Pose3, env: Env, o: { jaw?: number; tail?: number; soggy?: number } = {}) => {
  const jt = g.userData.joints as Joints; if (!jt) return;
  const cam = new THREE.Vector3(...env.cam), toCam = cam.clone().sub(jt.head), dist = toCam.length(); toCam.normalize();
  const BIAS = 0.42, kc = 1 - BIAS / dist, head = new THREE.Group();
  head.position.copy(jt.head).addScaledVector(toCam, BIAS); head.scale.setScalar(kc);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), pose.head?.turn ?? pose.turn));
  const L = env.light, droop = o.soggy ?? 0, eL = ear(L, -1), eR = ear(L, 1);
  eL.rotation.z += 0.9 * droop; eR.rotation.z -= 0.9 * droop; head.add(eL, eR, snout(L, o.jaw ?? 0)); g.add(head);
  // the tail: from the back of the hips, a bushy cone with a white tip that sways
  const t = new THREE.Group(), sw = o.tail ?? 0, tw = 1 - 0.55 * droop;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), mat("#EC7A2C", L)); body.scale.set(0.75 * tw, 1, 0.75 * tw); body.position.y = 0.36;
  const bodyS = shell(new THREE.SphereGeometry(0.33, 18, 12)); bodyS.scale.copy(body.scale); bodyS.position.copy(body.position);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), mat("#FBF1E4", L)); tip.position.y = 0.7; tip.scale.setScalar(tw);
  const tipS = shell(new THREE.SphereGeometry(0.19, 14, 10)); tipS.position.copy(tip.position); tipS.scale.setScalar(tw);
  t.add(body, bodyS, tip, tipS); const hp = new THREE.Vector3(...pose.hips), back = new THREE.Vector3(-Math.sin(pose.turn), 0, -Math.cos(pose.turn));
  t.position.copy(hp).addScaledVector(back, 0.2).add(new THREE.Vector3(0, 0.12, 0));
  t.rotation.set(0, pose.turn, 0); t.rotateX(-1.15 + 0.5 * droop); t.rotateZ(0.35 * sw); g.add(t);
};
