// Future sight (pirate) · THE EXPLAINER SET (S13-S16): the sea seen from high above the ship, at diagram scale (1 mile = MILE m).
// A storm cloud with its bolt, mile buoys, the light as a streak that arrives at once, the sound as a tired donkey with a drum that plods.
// Built once in WORLD metres; `set(state, F, sea, cam)` every frame.
import * as THREE from "three";
import { lightningBolt } from "./deck";
import { popTex } from "./cast";
import { MILE, CLOUD0, diagramAt } from "./story";
import type { Sea } from "../../kit/sea";

const lam = (c: string, e = 0) => new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: e });

/** the donkey (side view, facing right), 4 walk frames: grey body, pale belly and muzzle, long ears, droopy tired eyes, a red drum "BOOM" on its back */
const donkeyTex = (() => { const cache: THREE.Texture[] = []; return (k: number) => { const i = ((k % 4) + 4) % 4; if (cache[i]) return cache[i];
  const c = document.createElement("canvas"); c.width = 640; c.height = 560; const g = c.getContext("2d")!, INK = "#120c10";
  g.lineCap = "round"; g.lineJoin = "round";
  const leg = (x: number, a: number) => { g.save(); g.translate(x, 330); g.rotate(a); g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 150); g.stroke();
    g.strokeStyle = "#8d8f9c"; g.lineWidth = 20; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 140); g.stroke(); g.fillStyle = INK; g.fillRect(-16, 140, 34, 22); g.restore(); };
  const sw = [0.28, 0.1, -0.28, 0.1][i], sw2 = -sw;
  leg(205, sw2 * 0.8); leg(435, sw * 0.8);                     // far legs
  // tail
  g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(150, 260); g.quadraticCurveTo(105, 300, 112, 372); g.stroke(); g.fillStyle = "#4a4552"; g.beginPath(); g.ellipse(112, 378, 14, 24, 0, 0, Math.PI * 2); g.fill();
  // body
  g.fillStyle = "#9a9cab"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.ellipse(320, 280, 185, 92, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#d7d6de"; g.beginPath(); g.ellipse(320, 330, 120, 36, 0, 0, Math.PI); g.fill();
  leg(230, sw); leg(410, sw2);                                  // near legs
  // neck and head (drooping: tired)
  g.fillStyle = "#9a9cab"; g.beginPath(); g.moveTo(450, 230); g.quadraticCurveTo(520, 215, 548, 280); g.lineTo(500, 312); g.quadraticCurveTo(470, 280, 440, 300); g.closePath(); g.fill(); g.stroke();
  g.save(); g.translate(545, 300); g.rotate(0.55);
  // ears (one flops)
  for (const [ex, a] of [[-12, -0.5], [14, 0.25]] as [number, number][]) { g.save(); g.translate(ex, -40); g.rotate(a); g.fillStyle = "#9a9cab"; g.beginPath(); g.ellipse(0, -55, 18, 60, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = "#e3b6c4"; g.beginPath(); g.ellipse(0, -55, 8, 42, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.fillStyle = "#9a9cab"; g.beginPath(); g.ellipse(0, 0, 58, 46, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#d7d6de"; g.beginPath(); g.ellipse(42, 18, 36, 30, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(52, 14, 5, 0, 7); g.fill();
  // tired eye: a half-shut lid
  g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(-6, -10, 15, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(-2, -4, 5, 0, 7); g.fill();
  g.fillStyle = "#9a9cab"; g.beginPath(); g.ellipse(-6, -15, 17, 11, 0, Math.PI, Math.PI * 2); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(-23, -12); g.lineTo(11, -12); g.stroke();
  g.restore();
  // the drum on its back, tied with a strap
  g.lineWidth = 10; g.strokeStyle = INK; g.fillStyle = "#e0402e"; g.beginPath(); g.ellipse(300, 160, 92, 30, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#e0402e"; g.fillRect(208, 160, 184, 70); g.beginPath(); g.moveTo(208, 160); g.lineTo(208, 230); g.stroke(); g.beginPath(); g.moveTo(392, 160); g.lineTo(392, 230); g.stroke();
  g.fillStyle = "#e0402e"; g.beginPath(); g.ellipse(300, 230, 92, 30, 0, 0, Math.PI); g.fill(); g.stroke();
  g.fillStyle = "#f6e7c8"; g.beginPath(); g.ellipse(300, 160, 84, 24, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#f2c230"; g.lineWidth = 6; for (let x = 220; x < 390; x += 34) { g.beginPath(); g.moveTo(x, 170); g.lineTo(x + 17, 225); g.lineTo(x + 34, 170); g.stroke(); }
  g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 9; g.font = '900 40px "Arial Black", Arial, sans-serif'; g.textAlign = "center"; g.strokeText("BOOM", 300, 214); g.fillText("BOOM", 300, 214);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; cache[i] = t; return t; }; })();

const label = (text: string, h: number, fill = "#FFD23A") => { const t = popTex(text, fill), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false }));
  s.scale.set(h * (t.userData.aspect as number), h, 1); s.renderOrder = 40; s.userData.noInk = true; return s; };

export const mountExplainer = (scene: THREE.Scene) => {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  // the storm cloud: puffs of slate, lighter on top
  const cloud = new THREE.Group(), R = (s: number) => { s = Math.sin(s * 91.7) * 43758.5; return s - Math.floor(s); };
  for (let i = 0; i < 16; i++) { const r = 6 + 6 * R(i), m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), lam(i % 3 ? "#3b4a7e" : "#55659a", 0.18));
    m.position.set((R(i + 3) - 0.5) * 34, (R(i + 7) - 0.3) * 7 + (i % 3 ? 0 : 3), (R(i + 11) - 0.5) * 20); m.scale.y = 0.7; cloud.add(m); }
  g.add(cloud);
  const bolt = lightningBolt(5); g.add(bolt);
  // buoys: 1 and 2 miles out; the cloud stands at 3
  const buoys = [1, 2].map((n) => { const b = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 2.6, 16), lam("#e2402e", 0.25)); body.position.y = 1.0; b.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 0.7, 16), lam("#f4efe6", 0.3)); band.position.y = 1.4; b.add(band);
    const l = label(n === 1 ? "1 MILE" : "2 MILES", 6.5, "#ffffff"); l.position.y = 9; b.add(l); g.add(b); return { b, z: -n * MILE }; });
  const cloudLabel = label("3 MILES", 7, "#ffffff"); g.add(cloudLabel);
  // the light: a glowing streak from the bolt to the ship
  const streakM = new THREE.MeshBasicMaterial({ color: "#fff6c8", transparent: true, opacity: 1, toneMapped: false, fog: false, depthWrite: false, blending: THREE.AdditiveBlending });
  const streak = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1, 10, 1, true), streakM); streak.userData.noInk = true; g.add(streak);
  const lightLabel = label("LIGHT", 7.5, "#FFF06A"), soundLabel = label("SOUND", 7.5, "#FF9F2E"); g.add(lightLabel, soundLabel);
  // the sound: a ring spreading over the water, and the donkey on its rim
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.35, 6, 96), new THREE.MeshBasicMaterial({ color: "#ffb860", transparent: true, opacity: 0.75, toneMapped: false, fog: false, depthWrite: false }));
  ring.rotation.x = Math.PI / 2; ring.userData.noInk = true; g.add(ring); let ringR = 1;
  const donkey = new THREE.Sprite(new THREE.SpriteMaterial({ map: donkeyTex(0), transparent: true, depthWrite: false, toneMapped: false, fog: false })); donkey.userData.noInk = true; donkey.renderOrder = 30; g.add(donkey);
  const counter = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false })); counter.renderOrder = 45; g.add(counter);
  g.traverse((o) => { o.userData.noInk = true; });

  return (F: number, sea: Sea, cam: THREE.Camera, flip = false) => {
    const d = diagramAt(F); g.visible = d.show; if (!d.show) return;
    const t = 3 + F / 30, z = d.cloudZ;
    cloud.position.set(CLOUD0[0], CLOUD0[1], z); cloudLabel.position.set(14, CLOUD0[1] + 13, z); cloudLabel.visible = F < 1376;
    bolt.visible = d.boltOn; if (bolt.visible) { const H = CLOUD0[1] - 3; bolt.scale.set(H, H, H); bolt.position.set(0, -0.5, z); bolt.lookAt(cam.position.x, bolt.position.y, cam.position.z); }
    for (const b of buoys) { b.b.position.set(0, sea.height(0, b.z, t) - 0.8, b.z); b.b.visible = F < 1376 || b.z > z; }
    // light streak: from the bolt's foot to the ship
    const A = new THREE.Vector3(0, 1.2, z), Bp = new THREE.Vector3(0, 1.2, -3);
    streak.visible = !!d.streak; lightLabel.visible = !!d.streak && F >= 1185 && F < 1240;
    if (d.streak) { const head = A.clone().lerp(Bp, d.streak.head), mid = A.clone().add(head).multiplyScalar(0.5), len = head.distanceTo(A);
      streak.position.copy(mid); streak.scale.set(1, Math.max(0.01, len), 1); streak.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), head.clone().sub(A).normalize()); streakM.opacity = d.streak.alpha;
      lightLabel.position.set(-9, 9, mix(A.z, Bp.z, 0.45)); }
    ring.visible = d.ring > 0; if (ring.visible) { if (Math.abs(ringR - d.ring) > 1e-3) { ring.geometry.dispose(); ring.geometry = new THREE.TorusGeometry(d.ring, 0.45, 6, 128); ringR = d.ring; } ring.position.set(0, 0.6 + sea.height(0, z + d.ring, t) * 0.3, z); }
    donkey.visible = !!d.donkey; soundLabel.visible = !!d.donkey && F >= 1238 && F < 1300;
    if (d.donkey) { const k = d.donkey.walking ? Math.floor(d.donkey.phase) : 1, bob = d.donkey.walking ? 0.9 * Math.abs(Math.sin(d.donkey.phase * Math.PI)) : 0, H = 13;
      (donkey.material as THREE.SpriteMaterial).map = donkeyTex(k); donkey.position.set(0, sea.height(0, d.donkey.z, t) + H * 0.42 + bob, d.donkey.z); donkey.scale.set((flip ? -1 : 1) * H * 640 / 560, H, 1);
      soundLabel.position.set(12, H + 9, d.donkey.z); }
    counter.visible = !!d.counter && !!d.donkey; if (counter.visible) { const tx = popTex(d.counter!, "#ffffff", 180), m = counter.material as THREE.SpriteMaterial; if (m.map !== tx) { m.map = tx; m.needsUpdate = true; }
      const h = 6.5; counter.scale.set(h * (tx.userData.aspect as number), h, 1); counter.position.set(0, 20, d.donkey!.z); }
  };
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
