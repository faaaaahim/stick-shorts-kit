// Germiest kitchen · THE CAST: data (styles and resting faces) + the chef's toque, built here because the kit has no chef hat.
// Rule (references/character_sheet.md): 2-4 big saturated shapes per character; the archetype comes from the hat or hair; at most one mark.
// Invented designs.
import * as THREE from "three";
import type { Style3, Env } from "../../kit/character/build";
import type { Face, Pose3, Joints } from "../../kit/character/skeleton";
import { paintMat, inkMat, INK } from "../../kit/character/paint";

const SKIN = "#FFF6EC";   // interior skin, warmed a hair by the lamps (sheet §8: #FBF6F1)
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: SKIN, skinShade: [0.9, 0.87, 0.95] as [number, number, number] };

export interface CastMember { id: string; style: Style3; face: Face; toque?: boolean }

/** the DISHWASHER (hero): turquoise shirt, a big yellow apron, spiky brown hair */
export const DISHWASHER: CastMember = {
  id: "dishwasher",
  style: { ...BASE, width: 0.96, hat: null, hair: { color: "#4a2e22", theta: 1.0, spikes: 11, amp: 0.13, tufts: 6, vol: 0.02 },
    clothes: [{ t: "plain", color: "#0A97A3" }, { t: "panel", s0: 0.0, s1: 0.92, a: 0.55, color: "#F2B92E" }, { t: "band", s0: 0.56, s1: 0.62, color: "#F2B92E" }] },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02, brows: { ang: 0.06, height: 0.02 } },
};

/** the CHEF (mocker): round belly, white double-breasted jacket, red neckerchief, a big moustache and a tall pleated toque */
export const CHEF: CastMember = {
  id: "chef", toque: true,
  style: { ...BASE, width: 1.2, hat: null, hair: { color: "#2e2220", theta: 1.05 }, mark: { t: "mustache" },
    clothes: [{ t: "plain", color: "#F6F2EA" }, { t: "buttons", ang: 0.32, s0: 0.3, s1: 0.86, n: 4, r: 0.035, color: "#2b2d33" }, { t: "buttons", ang: -0.32, s0: 0.3, s1: 0.86, n: 4, r: 0.035, color: "#2b2d33" },
      { t: "band", s0: 0.95, s1: 1.08, color: "#D8352B" }] },
  face: { eyes: "moon", lid: 0.42, mouth: "smirk", mouthTilt: -0.1, brows: { ang: -0.12, height: 0.01 }, eyesY: 0.035 },
};

/** the INSPECTOR: royal blue blazer open over a white shirt, a gold badge, dark ponytail; she carries a clipboard */
export const INSPECTOR: CastMember = {
  id: "inspector",
  style: { ...BASE, width: 0.92, hat: null, hair: { color: "#2a1e2e", theta: 1.12, vol: 0.025, fall: { phi: 0.55, width: 0.9, length: 0.35 } }, ponytail: { color: "#2a1e2e", band: "#D8352B", az: Math.PI, length: 0.55 },
    clothes: [{ t: "plain", color: "#164BA8" }, { t: "open", s0: 0.4, s1: 1.28, a0: 0.12, a1: 0.32, inner: "#F6F2EA" }, { t: "buttons", ang: 0.75, s0: 0.82, s1: 0.82, n: 1, r: 0.07, color: "#F2B92E" }] },
  face: { eyes: "line", mouth: "line", brows: { ang: -0.18, height: 0 }, eyesY: 0.03 },
};

// ---------------- the chef's toque (head space: origin at the head centre, +y up, +z the face, unit D) ----------------
type P2 = [number, number];
/** solid of revolution from an (r, y) profile; `mod` deforms the radius by angle (pleats) */
const lathe = (profile: P2[], seg: number, mod?: (r: number, y: number, phi: number) => number) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], n = profile.length, W = seg + 1;
  for (let i = 0; i < n; i++) for (let j = 0; j <= seg; j++) { const phi = (j / seg) * Math.PI * 2 - Math.PI, [r0, y] = profile[i], r = mod ? mod(r0, y, phi) : r0; pos.push(r * Math.sin(phi), y, r * Math.cos(phi)); uv.push(j / seg, 1 - i / (n - 1)); }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * W + j, b = a + W, c = a + 1, d = b + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
/** profile from the crown of the puff down to the bottom of the band */
const TOQUE: P2[] = [[0, 1.02], [0.2, 1.0], [0.38, 0.95], [0.5, 0.86], [0.55, 0.74], [0.53, 0.62], [0.47, 0.54], [0.43, 0.5], [0.43, 0.42], [0.435, 0.3], [0.44, 0.22], [0, 0.22]];
const pleat = (r: number, y: number, phi: number) => (y > 0.5 ? r * (1 + 0.035 * Math.cos(phi * 11) * Math.min(1, (y - 0.5) / 0.15)) : r);
const toqueCache = new Map<string, THREE.Group>();
const makeToque = (light: [number, number, number]) => {
  const k = light.map((v) => v.toFixed(2)).join(","); const c = toqueCache.get(k); if (c) return c.clone();
  const g = new THREE.Group(), white = paintMat({ color: "#FBF8F2", shade: [0.84, 0.82, 0.94], bright: 0.04, rim: 0.08, sheen: 0.4, paint: 1, light, side: THREE.DoubleSide });
  const shell = TOQUE.map(([r, y]) => [r + 0.04, y + (y > 0.9 ? 0.035 : 0)] as P2);
  g.add(new THREE.Mesh(lathe(TOQUE, 64, pleat), white), new THREE.Mesh(lathe(shell, 64, pleat), inkMat(INK, THREE.BackSide)));
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.014, 6, 64).rotateX(Math.PI / 2), inkMat(INK)); seam.position.y = 0.5; g.add(seam);
  g.rotation.x = -0.12; toqueCache.set(k, g); return g.clone(); };

/** puts the toque on a built character: the same head transform the kit uses (kit/character/build.ts: head group) */
export const addToque = (g: THREE.Group, pose: Pose3, env: Env, sag = 0) => {
  const jt = g.userData.joints as Joints; if (!jt) return;
  const cam = new THREE.Vector3(...env.cam), toCam = cam.clone().sub(jt.head), dist = toCam.length(); toCam.normalize();
  const BIAS = 0.42, kc = 1 - BIAS / dist, head = new THREE.Group();
  head.position.copy(jt.head).addScaledVector(toCam, BIAS); head.scale.setScalar(kc);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), pose.head?.turn ?? pose.turn));
  const t = makeToque(env.light); t.position.y += pose.head?.hatY ?? 0; t.rotation.x += pose.head?.hatTilt ?? 0;
  // sag (0..1): the wet toque collapses: squashed down onto the head, flopped forward and to one side
  if (sag > 0) { const puff = new THREE.Group(); puff.add(t); puff.position.y = 0.22; t.position.y -= 0.22; puff.scale.set(1 + 0.25 * sag, 1 - 0.72 * sag, 1 + 0.15 * sag); puff.rotation.set(0.85 * sag, 0, -0.55 * sag); head.add(puff); }
  else head.add(t);
  g.add(head); };
