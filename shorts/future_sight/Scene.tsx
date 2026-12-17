// Future sight (pirate) · THE SCENE: the storm-night ship. Modes: "set" / "set2" = the set still (stop 3); "story" = the short.
// Order inside every frame: the ship floats → the camera (on the deck, or in the world for the explainer) → light, sea, sky, rain,
// lightning with that camera → props → the characters (pure functions of the frame).
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env, type Style3 } from "../../kit/character/build";
import { burst } from "../germiest_kitchen/props";
import { mountWorld, type World } from "./world";
import { lightningBolt, COPPER } from "./deck";
import { setCam, SET_FLASHES, WIDTH, HEIGHT, D_SCALE, MAST_AT, CHAIN, type Shot } from "./layout";
import { addBeard, cutlass, looseTricorn, headFrame, popSprite, setPop } from "./cast";
import { mountExplainer } from "./explainer";
import { shotAt, CAST_STORY, FLASHES, chainAt, mastBoltAt, hissAt, splashAt, popsAt, captainSword, captainLook, hatFlight, HOOK, SPLASH_AT, B, STRIKE } from "./story";
import { WORDS } from "./words";

export type Mode = "set" | "set2" | "story";

/** a chain that changes shape every frame: up to `max` links along a polyline (deck metres) */
const liveChain = (max = 900, link = CHAIN.link) => {
  const mat = COPPER(), geo = new THREE.TorusGeometry(link * 0.5, link * 0.16, 6, 12); geo.scale(1.45, 1, 1);
  const im = new THREE.InstancedMesh(geo, mat, max); im.count = 0; im.castShadow = true; im.receiveShadow = true; im.userData.noInk = true; im.frustumCulled = false;
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), tw = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), one = new THREE.Vector3(1, 1, 1);
  const set = (paths: [number, number, number][][]) => { let i = 0;
    for (const pts of paths) { if (pts.length < 2) continue; const v = pts.map((p) => new THREE.Vector3(...p)), curve = new THREE.CatmullRomCurve3(v, false, "centripetal", 0.3), len = curve.getLength(), n = Math.floor(len / (link * 0.78));
      for (let k = 0; k < n && i < max; k++, i++) { const u = (k + 0.5) / n, p = curve.getPointAt(u), t = curve.getTangentAt(u);
        q.setFromUnitVectors(X, t); tw.setFromAxisAngle(t, i % 2 ? Math.PI / 2 : 0); q.premultiply(tw); M.compose(p, q, one); im.setMatrixAt(i, M); } }
    im.count = i; im.instanceMatrix.needsUpdate = true; };
  const hot = (k: number) => { mat.emissive.set(k > 0.02 ? "#9fc4ff" : "#5a2208"); mat.emissiveIntensity = k > 0.02 ? 0.35 + 3 * k : 0.35; };
  return { im, set, hot };
};
const glowTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(190,215,255,0.85)"); gr.addColorStop(1, "rgba(120,160,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); t = new THREE.CanvasTexture(c); return t; }; })();

/** the story's props: made once, moved every frame */
const mountProps = (W: World, scene: THREE.Scene) => {
  const deck = W.ship.deck, chain = liveChain(); deck.add(chain.im);
  const coilEnd = W.deck.chain.children[2];   // the coil's loose end to the mast foot (replaced by the live chain once he grabs it)
  // the iron hook on the band
  const hook = new THREE.Group(), iron = new THREE.MeshStandardMaterial({ color: "#2e2c30", roughness: 0.5, metalness: 0.6 });
  const hk = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14, Math.PI * 1.4), iron); hk.rotation.z = -0.3; hook.add(hk); hook.position.set(HOOK[0], HOOK[1] + 0.04, HOOK[2]); deck.add(hook);
  // the strike: the bolt on the masthead, the current running down (a glow + a light), steam where it hisses into the sea, the splash
  const bolt = lightningBolt(11, true); bolt.visible = false; scene.add(bolt);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: "#dbe8ff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
  glow.userData.noInk = true; glow.scale.setScalar(0.9); deck.add(glow); const glowL = new THREE.PointLight("#a8c6ff", 0, 6, 1.6); deck.add(glowL);
  const steam = burst({ n: 26, gap: 1.6, life: 46, size: 0.55, rise: 1.6, opacity: 0.85, color: "#e8f0ff", seed: 17 }); deck.add(steam.g);
  const splash = burst({ n: 16, gap: 0.5, life: 26, size: 0.3, rise: 0.5, opacity: 0.9, color: "#dfeaff", seed: 23 }); deck.add(splash.g);
  const hatSmoke = burst({ n: 22, gap: 1.6, life: 36, size: 0.22, rise: 0.4, opacity: 0.8, color: "#4a4652", seed: 29 }); deck.add(hatSmoke.g);
  const beardSmoke = burst({ n: 20, gap: 2.4, life: 44, size: 0.2, rise: 0.6, opacity: 0.6, color: "#5a5660", seed: 37 }); deck.add(beardSmoke.g);
  smokes.hat = hatSmoke; smokes.beard = beardSmoke;
  const pops = Array.from({ length: 4 }, () => { const s = popSprite(); deck.add(s); return s; });
  const explain = mountExplainer(scene);
  const mastTop = new THREE.Vector3(MAST_AT[0], 11.5, MAST_AT[1]);
  return (F: number, cam: THREE.PerspectiveCamera) => {
    hatSmoke.set(-1, [0, 0, 0], [0, 0, 0]); beardSmoke.set(-1, [0, 0, 0], [0, 0, 0]);
    const c = chainAt(F); chain.set([...(c.up ? [c.up] : []), ...(c.over ? [c.over] : [])]); chain.hot(c.hot); coilEnd.visible = !c.hideRest;
    hook.visible = F >= B.hooks - 1;
    const mb = mastBoltAt(F); bolt.visible = mb.on;
    if (mb.on) { const top = deck.localToWorld(mastTop.clone()), H = 45; bolt.scale.set(H * 0.22, H, H * 0.22); bolt.position.copy(top); bolt.rotation.set(0, 0, 0); bolt.scale.y = H;
      bolt.position.y = top.y; bolt.lookAt(cam.position.x, top.y, cam.position.z); }
    glow.visible = !!c.glow; glowL.intensity = c.glow ? 6 : mb.on ? 0 : 0; if (c.glow) { glow.position.set(...c.glow); glowL.position.set(...c.glow); glow.scale.setScalar(0.7 + 0.25 * Math.sin(F * 2.1)); }
    steam.set(hissAt(F), [SPLASH_AT[0], SPLASH_AT[1] + 0.2, SPLASH_AT[2] + 0.1], [0.002, 0.012, 0.006]);
    splash.set(splashAt(F), SPLASH_AT, [0, 0.02, 0.004]);
    const P = popsAt(F); pops.forEach((s, i) => { const p = P[i]; setPop(s, p ? p.text : null, p ? p.age : -1, p ? p.h : 0.3, p?.fill); if (p) s.position.set(...p.pos); });
    explain(F, W.sea, cam, false);
  };
};

const smokes: { hat?: ReturnType<typeof burst>; beard?: ReturnType<typeof burst> } = {};
const Inner: React.FC<{ mode: Mode }> = ({ mode }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  W.float(F);
  const st = mode === "story" ? shotAt(F) : null;
  const s: Shot = st ? st.shot : setCam(F, mode === "set2" ? 1 : 0), M = st?.world ? new THREE.Matrix4() : W.ship.deck.matrixWorld;
  const cp = new THREE.Vector3(...s.pos).applyMatrix4(M), tp = new THREE.Vector3(...s.target).applyMatrix4(M);
  const fwd = tp.clone().sub(cp).normalize(), up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp); cam.up.copy(up); cam.lookAt(tp); cam.fov = s.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  W.update(F, cam, mode === "story" ? FLASHES : SET_FLASHES);
  const qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert(), keyD = W.light.sunDir ? W.light.sunDir.clone().applyQuaternion(qInv) : new THREE.Vector3(0.55, 0.62, 0.55).normalize().applyQuaternion(qInv);
  const P = useMemo(() => (mode === "story" ? mountProps(W, scene) : null), [W, scene, mode]);
  if (P) P(F, cam);
  useLayoutEffect(() => {
    const gs: THREE.Object3D[] = [], trash: THREE.Object3D[] = [];
    if (mode === "story") {
      const camD = W.chars.worldToLocal(cam.position.clone());
      const env: Env = { cam: [camD.x, camD.y, camD.z], light: [keyD.x, keyD.y, keyD.z], shadow: "#1c2246", shadowStrength: 0.45, shadowLength: 1.1 };
      const look = captainLook(F);
      for (const c of CAST_STORY) { if (!c.on(F)) continue; const pose = c.pose(F);
        let style: Style3 = c.member.style;
        if (c.id === "captain") { if (!look.hatOn) style = { ...style, hat: null }; if (look.frizz && style.hair) style = { ...style, hair: { ...style.hair, amp: 0.22, spikes: 14, color: "#5a3424" } }; }
        const g = buildCharacter(pose, style, env);
        if (c.id === "captain") { addBeard(g, pose, env, look.beardStand, look.burnt);
          const sw = captainSword(F); if (sw) { const o = cutlass(env.light); o.position.set(...sw.at); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...sw.dir).normalize()); g.add(o); }
          const hf = hatFlight(F); if (hf && F < B.s20) { const h = headFrame(g, pose, env); if (h) { const hat = looseTricorn(env.light); h.add(hat); h.position.add(new THREE.Vector3(...hf.off)); h.rotateX(hf.rot[0]); h.rotateY(hf.rot[1]); h.rotateZ(hf.rot[2]); g.add(h);
              const hp = h.position.clone().multiplyScalar(D_SCALE); smokes.hat?.set(F - B.hat, [hp.x, hp.y + 0.1, hp.z], [0.001, 0.004, -0.002]); } }
          const jt = g.userData.joints; if (jt && F >= B.beard && F < B.s20 + 60) smokes.beard?.set(F - B.beard, [jt.head.x * D_SCALE, jt.head.y * D_SCALE - 0.15, jt.head.z * D_SCALE], [0.0005, 0.004, 0.0005]); }
        W.chars.add(g); gs.push(g); }
      W.siteLight(W.chars);
    }
    invalidate();
    return () => { gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); }); trash.forEach((o) => o.removeFromParent()); };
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

export const ShipScene: React.FC<{ mode: Mode; captions?: boolean }> = ({ mode, captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#0f1838" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 80, near: 0.05, far: 2500 }}>
      <Inner mode={mode} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(8,10,30,0.25) 100%)", pointerEvents: "none" }} />
    {mode === "story" && captions && <Caption />}
  </AbsoluteFill>
);
