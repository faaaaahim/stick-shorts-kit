// Future sight (pirate) · THE CAST: data (styles and resting faces) + the pieces the kit does not have:
// the captain's beard (it stands up when the bolt hits), his cutlass, the flying tricorn, and the pop-up words and numbers.
// Rule (references/character_sheet.md): 2-4 big saturated shapes per character; the archetype comes from the hat or the hair; at most one mark.
// Invented designs.
import * as THREE from "three";
import type { Style3, Env } from "../../kit/character/build";
import type { Face, Pose3, Joints } from "../../kit/character/skeleton";
import { paintMat, inkMat, INK } from "../../kit/character/paint";
import { makeHat } from "../../kit/character/hats";

const SKIN = "#FFF3E3";
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: SKIN, skinShade: [0.84, 0.8, 0.95] as [number, number, number] };
const NAVY = "#27409A", GOLD = "#F2B92E", RED = "#E3352B";
export const TRICORN = { t: "tricorn" as const, color: "#22306B", trim: GOLD };

export interface CastMember { id: string; style: Style3; face: Face }

/** the CABIN BOY (the hero): small, red-and-white stripes, a sunny yellow polka-dot bandana, round eyes */
export const BOY: CastMember = {
  id: "boy",
  style: { ...BASE, stripeA: "#E54826", stripeB: "#FBF2E6", bandana: "#F7BF26", dots: "#FFF7E0", width: 0.9, size: 0.84 },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02, brows: { ang: 0.06, height: 0.02 } },
};

/** the CAPTAIN: navy coat open over a light shirt, gold buttons, red sash, tricorn with a gold trim, handlebar mustache and a big ginger beard (prop) */
export const CAPTAIN: CastMember = {
  id: "captain",
  style: {
    ...BASE, width: 1.16,
    clothes: [{ t: "plain", color: NAVY }, { t: "open", s0: 0.46, s1: 1.28, a0: 0.1, a1: 0.3, inner: "#F8EEDF" }, { t: "buttons", ang: 0.5, s0: 0.62, s1: 0.94, n: 3, r: 0.04, color: GOLD },
      { t: "buttons", ang: -0.5, s0: 0.62, s1: 0.94, n: 3, r: 0.04, color: GOLD }, { t: "band", s0: 0.28, s1: 0.46, color: RED }],
    hat: TRICORN, hair: { color: "#7a3f22", theta: 0.75 }, mark: { t: "mustache" },
  },
  face: { eyes: "moon", lid: 0.42, mouth: "teeth", mouthTilt: -0.12, mouthScale: 1.05, brows: { ang: -0.14, height: 0 }, eyesY: 0.035 },
};

/** CREW 1: the kit's striped shirt in blue, a red polka-dot bandana */
export const CREW_A: CastMember = {
  id: "crewA",
  style: { ...BASE, stripeA: "#2F62C9", stripeB: "#F7F0E8", bandana: "#E13525", dots: "#FFE9E2", width: 1.02 },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 },
};
/** CREW 2: big, a mustard shirt under a green vest, a green bandana, a scar */
export const CREW_B: CastMember = {
  id: "crewB",
  style: { ...BASE, width: 1.2, size: 1.04, bandana: "#2E9A57", dots: "#E9FFE9", mark: { t: "scar", side: 1 },
    clothes: [{ t: "plain", color: "#2F7D49" }, { t: "open", s0: 0.0, s1: 1.25, a0: 0.16, a1: 0.34, inner: "#E9A92A" }] },
  face: { eyes: "moon", lid: 0.4, mouth: "smirk", eyesY: 0.03, brows: { ang: -0.1, height: 0.01 } },
};

// ---------------- pieces in head space (origin at the head centre, +y up, +z the face, unit D) ----------------
type P2 = [number, number];
const mat = (color: string, light: [number, number, number]) => paintMat({ color, shade: [0.78, 0.66, 0.8], bright: 0.05, rim: 0.12, sheen: 0.35, paint: 1, light, side: THREE.DoubleSide });

/** the captain's BEARD: a spade of ginger tufts (cones with an ink shell) hung on a ring under the mouth.
 *  stand 0 = hangs down over the chest; 1 = every tuft stands out like a lit fuse (the strike) */
const beard = (light: [number, number, number], stand: number, burnt: number) => {
  const g = new THREE.Group(), col = new THREE.Color("#B5602C").lerp(new THREE.Color("#3a2a26"), burnt * 0.7), tip = new THREE.Color("#E08A3C").lerp(new THREE.Color("#6a5a50"), burnt * 0.7);
  const cone = new THREE.ConeGeometry(1, 1, 7, 1); cone.translate(0, 0.5, 0);
  const ink = inkMat(INK, THREE.BackSide), N = 11;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), phi = (u - 0.5) * 2.2, row = i % 2;   // around the chin, from cheek to cheek
    const root = new THREE.Vector3(0.33 * Math.sin(phi), -0.4 - 0.04 * row - 0.03 * Math.cos(phi), 0.33 * Math.cos(phi) + 0.02);
    const down = new THREE.Vector3(0.25 * Math.sin(phi), -1, 0.32).normalize(), out = new THREE.Vector3(Math.sin(phi) * 1.1, 0.35 + 0.5 * Math.abs(Math.sin(phi)) - 0.55 * Math.cos(phi) * 0.4, Math.cos(phi) * 0.9).normalize();
    const dir = down.clone().lerp(out, stand).normalize(), len = (0.42 + 0.2 * Math.cos(phi) - 0.06 * row) * (1 + 0.35 * stand), r = 0.11 + 0.03 * Math.cos(phi);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const m1 = new THREE.Mesh(cone, mat(`#${col.clone().lerp(tip, row * 0.5).getHexString()}`, light)); m1.position.copy(root); m1.quaternion.copy(q); m1.scale.set(r, len, r);
    const m2 = new THREE.Mesh(cone, ink); m2.position.copy(root).addScaledVector(dir, -0.02); m2.quaternion.copy(q); m2.scale.set(r + 0.03, len + 0.06, r + 0.03);
    g.add(m2, m1);
  }
  // a small sideburn on each side so the beard joins the hair
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), mat(`#${col.getHexString()}`, light)); b.position.set(s * 0.43, -0.12, 0.12); b.scale.set(0.7, 1.3, 0.8); g.add(b); }
  return g;
};

/** the head frame the kit uses (kit/character/build.ts, head group): put head-space pieces on a built character */
export const headFrame = (g: THREE.Group, pose: Pose3, env: Env) => {
  const jt = g.userData.joints as Joints; if (!jt) return null;
  const cam = new THREE.Vector3(...env.cam), toCam = cam.clone().sub(jt.head), dist = toCam.length(); toCam.normalize();
  const BIAS = 0.42, kc = 1 - BIAS / dist, head = new THREE.Group();
  head.position.copy(jt.head).addScaledVector(toCam, BIAS); head.scale.setScalar(kc);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.headAxis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), pose.head?.turn ?? pose.turn));
  return head; };
export const addBeard = (g: THREE.Group, pose: Pose3, env: Env, stand: number, burnt: number) => { const h = headFrame(g, pose, env); if (!h) return; h.add(beard(env.light, stand, burnt)); g.add(h); };

/** the CUTLASS (D units): origin at the grip where the hand closes, the blade along +y (a curved silver blade, a gold guard) */
export const cutlass = (light: [number, number, number]) => {
  const g = new THREE.Group(), sh = new THREE.Shape(), L = 1.15;
  sh.moveTo(-0.055, 0); sh.quadraticCurveTo(-0.07, L * 0.6, 0.05, L); sh.quadraticCurveTo(0.09, L * 0.55, 0.06, 0); sh.lineTo(-0.055, 0);
  const blade = new THREE.ExtrudeGeometry(sh, { depth: 0.018, bevelEnabled: false }); blade.translate(0, 0.16, -0.009);
  const steel = paintMat({ color: "#dfe7f2", shade: [0.7, 0.74, 0.86], bright: 0.12, rim: 0.3, sheen: 0.9, paint: 0.4, light, side: THREE.DoubleSide });
  const ink = inkMat(INK, THREE.BackSide), b = new THREE.Mesh(blade, steel), bi = new THREE.Mesh(blade.clone().scale(1.12, 1.03, 2.2), ink); bi.position.set(0, -0.01, 0);
  const guard = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 16, Math.PI), mat(GOLD, light)); guard.position.y = 0.15; guard.rotation.z = Math.PI;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 8), mat("#3b2418", light)); grip.position.y = 0.02;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat(GOLD, light)); pom.position.y = -0.12;
  g.add(bi, b, guard, grip, pom); g.traverse((o) => { o.userData.noInk = true; }); return g; };

/** the captain's tricorn on its own (it flies off): the kit's hat, in head-space units (D) */
export const looseTricorn = (light: [number, number, number]) => makeHat(TRICORN, light);

// ---------------- pop-up lettering (comic style: thick ink outline), as sprites ----------------
const texCache = new Map<string, THREE.Texture>();
export const popTex = (text: string, fill = "#FFD23A", px = 200) => {
  const k = `${text}|${fill}|${px}`; const y = texCache.get(k); if (y) return y;
  const c = document.createElement("canvas"), g = c.getContext("2d")!; g.font = `900 ${px}px "Arial Black", Arial, sans-serif`;
  const w = Math.ceil(g.measureText(text).width + px * 0.7), h = Math.ceil(px * 1.5); c.width = w; c.height = h;
  g.font = `900 ${px}px "Arial Black", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = px * 0.24; g.strokeStyle = "#120c10"; g.strokeText(text, w / 2, h / 2); g.fillStyle = fill; g.fillText(text, w / 2, h / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.aspect = w / h; texCache.set(k, t); return t; };
export const popSprite = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false }));
  s.renderOrder = 50; s.userData.noInk = true; s.visible = false; return s; };
/** show `text` on a sprite: h = height in metres; scale pops with age (frames since it appeared) */
export const setPop = (s: THREE.Sprite, text: string | null, age: number, h: number, fill?: string) => {
  if (!text || age < 0) { s.visible = false; return; }
  const t = popTex(text, fill), m = s.material as THREE.SpriteMaterial; if (m.map !== t) { m.map = t; m.needsUpdate = true; }
  const k = age < 3 ? 0.4 + 0.3 * age : age < 6 ? 1.3 - 0.1 * (age - 3) : 1, a = t.userData.aspect as number;
  s.visible = true; s.scale.set(h * a * k, h * k, 1); m.opacity = 1; };
export type { P2 };
