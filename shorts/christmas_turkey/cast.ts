// Christmas turkey · THE CAST: data (styles and resting faces) + the headwear the kit does not have (beanie, Santa hat, bun).
// Rule (references/character_sheet.md): 2-4 big saturated shapes per character; the archetype comes from the hat or hair; at most one mark.
// Invented designs.
import * as THREE from "three";
import type { Style3, Env } from "../../kit/character/build";
import type { Face, Pose3, Joints } from "../../kit/character/skeleton";
import { paintMat, inkMat, INK } from "../../kit/character/paint";

const SKIN = "#FFF4EA";
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: SKIN, skinShade: [0.88, 0.88, 0.97] as [number, number, number] };

export type Wear = "beanie" | "santa" | "bun";
export interface CastMember { id: string; style: Style3; face: Face; wear: Wear }

/** the HERO ("Grandpa Fridge"): forest-green Christmas jumper with a white zig-zag band, a blue beanie (darker blue cuff, so it reads blue from below too) with a white pompom */
export const HERO: CastMember = {
  id: "hero", wear: "beanie",
  style: { ...BASE, width: 0.96, hat: null, hair: { color: "#5a3424", theta: 0.55, spikes: 9, amp: 0.08, vol: 0.02 },
    clothes: [{ t: "plain", color: "#1F7A4A" }, { t: "band", s0: 0.62, s1: 0.74, color: "#F6F1E6" }, { t: "ribs", s0: 0.64, s1: 0.72, n: 9, color: "#D8352B" }, { t: "band", s0: 0.0, s1: 0.09, color: "#16613A" }] },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02, brows: { ang: 0.06, height: 0.02 } },
};

/** the BROTHER (the fry king): big, mustard jumper under a black BBQ apron, a moustache and a Santa hat */
export const BROTHER: CastMember = {
  id: "brother", wear: "santa",
  style: { ...BASE, width: 1.2, hat: null, hair: { color: "#2a1d1a", theta: 0.62, spikes: 7, amp: 0.1 }, mark: { t: "mustache" },
    clothes: [{ t: "plain", color: "#E9A92A" }, { t: "panel", s0: 0.0, s1: 0.95, a: 0.62, color: "#2B2A30" }, { t: "band", s0: 0.55, s1: 0.6, color: "#2B2A30" }, { t: "buttons", ang: 0, s0: 0.42, s1: 0.42, n: 1, r: 0.06, color: "#E8423A" }] },
  face: { eyes: "moon", lid: 0.45, mouth: "smirk", mouthTilt: -0.1, brows: { ang: -0.12, height: 0.01 }, eyesY: 0.035 },
};

/** GRANDMA: lilac cardigan open over a white blouse, white hair in a bun */
export const GRANDMA: CastMember = {
  id: "grandma", wear: "bun",
  style: { ...BASE, width: 0.92, size: 0.93, hat: null, hair: { color: "#ECEAF2", theta: 1.05, vol: 0.03, tufts: 3 },
    clothes: [{ t: "plain", color: "#8E5BC8" }, { t: "open", s0: 0.3, s1: 1.25, a0: 0.1, a1: 0.28, inner: "#F6F2EA" }, { t: "buttons", ang: 0.4, s0: 0.45, s1: 0.95, n: 3, r: 0.03, color: "#F2C230" }] },
  face: { eyes: "arc", mouth: "smile", brows: { ang: 0.08, height: 0.03 }, eyesY: 0.03 },
};

// ---------------- headwear (head space: origin at the head centre, +y up, +z the face, unit D) ----------------
type P2 = [number, number];
const lathe = (profile: P2[], seg: number, mod?: (r: number, y: number, phi: number) => P2) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], n = profile.length, W = seg + 1;
  for (let i = 0; i < n; i++) for (let j = 0; j <= seg; j++) { const phi = (j / seg) * Math.PI * 2 - Math.PI; let [r, y] = profile[i]; if (mod) [r, y] = mod(r, y, phi); pos.push(r * Math.sin(phi), y, r * Math.cos(phi)); uv.push(j / seg, 1 - i / (n - 1)); }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * W + j, b = a + W, c = a + 1, d = b + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
const inflate = (p: P2[], T: number): P2[] => p.map(([r, y]) => [r + T, y + (y > 0.3 ? T : 0)]);
const mat = (color: string, light: [number, number, number]) => paintMat({ color, shade: [0.8, 0.74, 0.86], bright: 0.04, rim: 0.08, sheen: 0.4, paint: 1, light, side: THREE.DoubleSide });
/** a painted solid with its ink shell */
const solid = (geo: THREE.BufferGeometry, shell: THREE.BufferGeometry, color: string, light: [number, number, number]) => { const g = new THREE.Group(); g.add(new THREE.Mesh(geo, mat(color, light)), new THREE.Mesh(shell, inkMat(INK, THREE.BackSide))); return g; };
const ballG = (r: number, color: string, light: [number, number, number]) => solid(new THREE.SphereGeometry(r, 24, 16), new THREE.SphereGeometry(r + 0.03, 24, 16), color, light);

const BEANIE: P2[] = [[0, 0.62], [0.2, 0.6], [0.36, 0.52], [0.45, 0.38], [0.49, 0.22], [0.5, 0.12], [0, 0.12]];
const CUFF: P2[] = [[0.47, 0.27], [0.53, 0.25], [0.54, 0.1], [0.5, 0.05], [0, 0.05]];
const makeBeanie = (light: [number, number, number], burnt = 0) => {
  const g = new THREE.Group(), knit = (r: number, y: number, phi: number): P2 => [r * (1 + 0.025 * Math.cos(phi * 14)), y];
  g.add(solid(lathe(BEANIE, 48, knit), lathe(inflate(BEANIE, 0.03), 48, knit), "#2F6FD0", light), solid(lathe(CUFF, 48), lathe(inflate(CUFF, 0.03), 48), "#1E4FA6", light));
  const pom = ballG(0.15, "#F6F1E6", light); pom.position.y = 0.7; g.add(pom); g.rotation.x = -0.1; return g; };

/** the Santa hat: a cone that flops to the side, a white fur band and pompom; `burnt` 0-1 turns it grey and frayed, the pompom gone */
const makeSanta = (light: [number, number, number], burnt = 0, flop = 0) => {
  const g = new THREE.Group(), red = burnt > 0.5 ? "#5a3c38" : "#D62F2A", fur = burnt > 0.5 ? "#8c8680" : "#FBF8F2";
  const N = 10, prof: P2[] = []; for (let i = 0; i <= N; i++) { const u = i / N; prof.push([0.47 * Math.pow(u, 0.8), 0.95 - 0.8 * u]); }
  const bend = (r: number, y: number, phi: number): P2 => [r, y];
  const cone = new THREE.Group(); cone.add(solid(lathe(prof, 40, bend), lathe(inflate(prof, 0.03), 40, bend), red, light));
  // the floppy tip: bend the cone to the side by scaling and rotating the top part
  cone.rotation.z = -0.35 - 0.2 * flop; cone.position.set(0.12, 0.05, 0); g.add(cone);
  const band: P2[] = [[0.5, 0.3], [0.57, 0.27], [0.58, 0.12], [0.53, 0.07], [0, 0.07]];
  g.add(solid(lathe(band, 48), lathe(inflate(band, 0.03), 48), fur, light));
  if (burnt < 0.5) { const pom = ballG(0.13, fur, light); const tip = new THREE.Vector3(0, 0.95, 0).applyEuler(cone.rotation).add(cone.position); pom.position.copy(tip).add(new THREE.Vector3(0.02, -0.04, 0)); g.add(pom); }
  g.rotation.x = -0.08; return g; };

/** grandma's bun: a ball on the back of the crown with a hairpin */
const makeBun = (light: [number, number, number]) => { const g = new THREE.Group(), b = ballG(0.2, "#ECEAF2", light); b.position.set(0, 0.42, -0.26); b.scale.set(1, 0.9, 0.9); g.add(b);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6), mat("#F2C230", light)); pin.position.set(0, 0.47, -0.26); pin.rotation.z = 1.2; g.add(pin); return g; };

/** puts the headwear on a built character: the same head transform the kit uses (kit/character/build.ts: head group) */
export const addWear = (g: THREE.Group, pose: Pose3, env: Env, wear: Wear, o: { burnt?: number; flop?: number; off?: boolean } = {}) => {
  const jt = g.userData.joints as Joints; if (!jt || o.off) return;
  const cam = new THREE.Vector3(...env.cam), toCam = cam.clone().sub(jt.head), dist = toCam.length(); toCam.normalize();
  const BIAS = 0.42, kc = 1 - BIAS / dist, head = new THREE.Group();
  head.position.copy(jt.head).addScaledVector(toCam, BIAS); head.scale.setScalar(kc);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), pose.head?.turn ?? pose.turn));
  const L = env.light, w = wear === "beanie" ? makeBeanie(L, o.burnt) : wear === "santa" ? makeSanta(L, o.burnt, o.flop) : makeBun(L);
  w.position.y += pose.head?.hatY ?? 0; w.rotation.x += pose.head?.hatTilt ?? 0; head.add(w); g.add(head); };
