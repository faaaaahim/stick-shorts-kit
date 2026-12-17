// Christmas turkey · the yard with its light and living things; the set still, or the story with its cast and props.
//   npx remotion studio shorts/christmas_turkey/index.ts
// Order inside every frame: camera → light and set with that camera → props → the characters (pure functions of the frame).
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env, type Style3 } from "../../kit/character/build";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { burst } from "../germiest_kitchen/props";
import { mountWorld, type World } from "./world";
import { setCam, WIDTH, HEIGHT, D_SCALE, FRYER, FREEZER_SPOT, type Shot } from "./layout";
import { addWear } from "./cast";
import { turkey, lifter, dial, boil, fire, bubbles, steamDemo, type Turkey } from "./props";
import { shotAt, CAST_STORY, t1At, t2At, lifterAt, snowHead, fryerAt, steamDemoAt, frostPuff, doorsAt, flight, brotherLook, LAUNCH, LAND, B, type TurkeyState } from "./story";
import { WORDS } from "./words";

type Mode = "set" | "set2" | "story";
const shotOf = (mode: Mode, F: number): Shot => (mode === "story" ? shotAt(F).shot : setCam(F, mode === "set2" ? 1 : 0));

const puffTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); return t; }; })();

/** the story's props: made once, moved every frame */
const mountProps = (W: World, scene: THREE.Scene) => {
  const Y = W.Y, fr = Y.fryer, T1 = turkey(0), T2 = turkey(1), lift = lifter(), dl = dial(), bo = boil(), fi = fire(), bu = bubbles(), sd = steamDemo();
  scene.add(T1, T2, lift, sd.g); fr.add(dl.g, bo.g, fi.g, bu.g);
  const puff = burst({ n: 14, gap: 1.0, life: 40, size: 0.22, rise: 0.05, opacity: 0.8, color: "#eaf6ff", seed: 9 }); scene.add(puff.g);
  const headSmoke = burst({ n: 24, gap: 2.5, life: 50, size: 0.28, rise: 0.7, opacity: 0.75, color: "#4b4650", seed: 31 }); scene.add(headSmoke.g);
  const hitPuff = burst({ n: 18, gap: 0.6, life: 30, size: 0.35, rise: 0.2, opacity: 0.9, color: "#f4f8ff", seed: 41 }); scene.add(hitPuff.g);
  // the smoke trail behind the flying turkey: sprites at its past positions
  const trail = Array.from({ length: 26 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: "#55505a", transparent: true, depthWrite: false })); s.userData.noInk = true; scene.add(s); return s; });
  const trailFire = Array.from({ length: 6 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: i % 2 ? "#ffb21a" : "#ff6a14", transparent: true, depthWrite: false })); s.userData.noInk = true; scene.add(s); return s; });
  const put = (o: Turkey, s: TurkeyState) => { o.visible = s.visible; o.position.set(...s.pos); o.rotation.set(s.rotX ?? 0, s.rotY, s.rotZ ?? 0, "YXZ"); o.scale.set(1, s.squash ?? 1, 1); o.setFrost(s.frost); o.setBurnt(s.burnt); };
  const head = Y.snowman.userData.head as THREE.Group;
  return (F: number, cam: THREE.Camera) => {
    put(T1, t1At(F)); put(T2, t2At(F));
    const L = lifterAt(F); lift.visible = L.visible; lift.position.set(...L.grip); lift.rotation.set(0, 0.4, L.rotZ);
    const d = doorsAt(F); Y.fridge.setDoors(d.fridge, d.freezer);
    const f = fryerAt(F); fr.oil.position.y = f.level; dl.setTemp(f.temp); fr.setFlame(f.burner, F / 30); bo.set(F, f.level, f.froth, f.over); fi.set(F, f.fireK, f.ball, f.smoke); bu.set(F, f.bubbles, f.level);
    const sdS = steamDemoAt(F); sd.g.position.set(FRYER.at[0], f.level + 0.03, FRYER.at[2]); sd.set(sdS.k, sdS.show, cam.position);
    puff.set(frostPuff(F), [FREEZER_SPOT[0], FREEZER_SPOT[1] + 0.15, FREEZER_SPOT[2] + 0.2], [0, -0.001, 0.006]);
    headSmoke.set(F >= B.s19 - 40 && F < B.s20 ? F - (B.s19 - 40) : -1, [0.5, 1.45, -0.62], [0.0005, 0.004, 0.001]);
    hitPuff.set(F >= LAND ? F - LAND : -1, [8.4, 1.3, -1.6], [0.004, 0.003, 0.002]);
    const fly = F >= LAUNCH && F < LAND + 30;
    trail.forEach((s, i) => { const g = F - 2 - i * 1.6, a = (F - LAUNCH) - i * 1.6; s.visible = fly && g >= LAUNCH && g < LAND; if (!s.visible) return;
      const p = flight(g), age = i / trail.length; s.position.set(p[0], p[1] + 0.12, p[2]); s.scale.setScalar(0.3 + 1.1 * age); (s.material as THREE.SpriteMaterial).opacity = 0.75 * (1 - age) * Math.min(1, a / 3); });
    trailFire.forEach((s, i) => { s.visible = F >= LAUNCH && F < LAND; if (!s.visible) return; const p = flight(F - 0.6 * i); s.position.set(p[0], p[1] + 0.1, p[2]); s.scale.setScalar(0.5 - 0.05 * i + 0.06 * Math.sin(F * 2 + i)); (s.material as THREE.SpriteMaterial).opacity = 0.9; });
    // the snowman's head: from the snowman's own space
    const h = snowHead(F), sm = Y.snowman; const lp = sm.worldToLocal(new THREE.Vector3(...h.pos)); head.position.copy(lp); head.rotation.set(h.rot[0], h.rot[1] + 0.55, h.rot[2]);
  };
};

const Inner: React.FC<{ mode: Mode }> = ({ mode }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const s = shotOf(mode, F);
  cam.position.set(...s.pos); cam.up.set(...(s.up ?? [0, 1, 0])); cam.lookAt(new THREE.Vector3(...s.target)); cam.fov = s.fov; cam.near = 0.02; cam.far = 500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e = W.update(F, cam);
  const P = useMemo(() => (mode === "story" ? mountProps(W, scene) : null), [W, scene, mode]);
  if (P) P(F, cam);
  const camD = W.chars.worldToLocal(cam.position.clone());
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: e.key, shadow: "#2c2d3e", shadowStrength: 0.5, shadowLength: 1.2 };
  useLayoutEffect(() => {
    const gs: THREE.Group[] = [];
    if (mode === "story") for (const c of CAST_STORY) { if (!c.on(F)) continue; const pose = c.pose(F);
      let style: Style3 = c.member.style; const burnt = c.id === "brother" ? brotherLook(F).burnt : 0;
      if (burnt && style.hair) style = { ...style, hair: { ...style.hair, amp: 0.24, spikes: 15, color: "#3a2a24" } };
      const g = buildCharacter(pose, style, env); addWear(g, pose, env, c.member.wear, { burnt }); W.chars.add(g); gs.push(g); }
    // site light: the warm lamps of the yard (and the fire), the lit side warm, the shaded side cool blue
    const lamps: Lamp[] = W.Y.lamps.map((l) => { const p = W.chars.worldToLocal(l.getWorldPosition(new THREE.Vector3())); return { pos: [p.x, p.y, p.z] as [number, number, number], color: "#ffcf98", strength: 0.35, reach: 4 / D_SCALE }; });
    if (mode === "story") { const f = fryerAt(F); if (f.fireK > 0.05 || f.ball >= 0 && f.ball < 40) { const p = W.chars.worldToLocal(new THREE.Vector3(FRYER.at[0], 1.2, FRYER.at[2]));
      lamps.push({ pos: [p.x, p.y, p.z], color: "#ff9a40", strength: 0.9, reach: 5 / D_SCALE }); }
      if (doorsAt(F).fridge > 0.5 || doorsAt(F).freezer > 0.5) { const p = W.chars.worldToLocal(new THREE.Vector3(3.35, 1.1, -5.3)); lamps.push({ pos: [p.x, p.y, p.z], color: "#e6f4ff", strength: 0.6, reach: 1.6 / D_SCALE }); } }
    applySiteLight(W.chars, { color: "#e8eeff", ambient: "#c8d2f0", lamps });
    invalidate();
    return () => { gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); }); };
  });
  return null;
};

/** word-by-word captions: ONE white word with a black outline at 70 % of the height, a hard change on every word */
const Caption: React.FC = () => {
  const F = useCurrentFrame(); let w: (typeof WORDS)[number] | undefined;
  for (const x of WORDS) if (F >= x.f0 - 1) w = x; if (!w || F > w.f1 + 12) return null;
  return (<AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 1344, left: 0, right: 0, transform: "translateY(-50%)", textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 104, fontWeight: 900,
      textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "14px #120c10", paintOrder: "stroke" }}>{w.t.replace(/[.,:?!"]/g, "")}</div></AbsoluteFill>);
};

export const YardScene: React.FC<{ mode?: Mode; captions?: boolean }> = ({ mode = "set", captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#1a2650" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 84, near: 0.02, far: 500 }}>
      <Inner mode={mode} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(15,15,40,0.22) 100%)", pointerEvents: "none" }} />
    {mode === "story" && captions && <Caption />}
  </AbsoluteFill>
);
