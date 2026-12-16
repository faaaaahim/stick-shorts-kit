// Germiest kitchen · the kitchen with its light and living things; with the cast or without (set still).
//   npx remotion studio shorts/germiest_kitchen/index.ts
//   npx remotion still shorts/germiest_kitchen/index.ts KitchenSet out/kitchen_set.png --frame=60 --scale=0.5
// Order inside every frame: camera → light and set with that camera → the characters (pure functions of the frame) and what they hold.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountWorld, type World } from "./world";
import { setCam, WIDTH, HEIGHT, D_SCALE, type Shot } from "./layout";
import { CAST_STILL, CAST_CAM, HAND_R, type Held } from "./acting";
import { addToque, type CastMember } from "./cast";
import type { Pose3 } from "../../kit/character/skeleton";
import { sponge, clipboard, dirtyPlates, wetPrint, burst, pen } from "./props";
import { shotAt, CAST_STORY, microAt, yellowAt, greyState, PRINTS, ISLAND_PLATES, steamAt, swingAt, browFly, inspectorHeld, fireAt, rainAt, RAIN_FROM, finedLetters, B4, type PropState } from "./story";
import { SPRINKLERS, ROOM } from "./layout";
import type { Style3 } from "../../kit/character/build";
import { WORDS } from "./words";
import { buildCity } from "./city";

type Mode = "set" | "set2" | "cast" | "story";
const shotOf = (mode: Mode, F: number): Shot => (mode === "story" ? shotAt(F).shot : mode === "cast" ? { ...CAST_CAM, roll: 0 } : setCam(F, mode === "set2" ? 1 : 0));

/** the story's props: made once, moved every frame */
const mountProps = (scene: THREE.Scene, chars: THREE.Group) => {
  const yellow = sponge(false), grey = sponge(true), plates = dirtyPlates(), prints = PRINTS.map(() => wetPrint()), cloud = burst({ n: 26, gap: 1.2, life: 50, size: 0.27, rise: 0.32, opacity: 0.85 });
  plates.position.set(...ISLAND_PLATES); [yellow, grey, plates, ...prints, cloud.g].forEach((o) => scene.add(o));
  const put = (o: THREE.Object3D, s: PropState) => { o.visible = s.visible; o.position.set(...s.pos); o.rotation.set(0, s.spin, 0); o.scale.set(1, s.sq, 1); };
  // the inspector's clipboard and pen; her flying eyebrows (in the characters' group, D)
  const board = clipboard(), penO = pen(), browM = new THREE.MeshBasicMaterial({ color: "#2a1a22" }), brows = [0, 1].map(() => new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.02), browM));
  scene.add(board, penO); brows.forEach((b) => { b.userData.noInk = true; chars.add(b); });
  // block 4: the grey sponge glows (its own materials, so the shared ones stay as they are), flames, a fire light, smoke out of the door
  const greyMats: THREE.MeshStandardMaterial[] = []; grey.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.material = (m.material as THREE.MeshStandardMaterial).clone(); greyMats.push(m.material as THREE.MeshStandardMaterial); } });
  const flameCols = ["#ff7a1a", "#ffb21a", "#ff5a14", "#ffd34a", "#ff8a20"], flames = new THREE.Group();
  flameCols.forEach((c, i) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.028 - 0.003 * (i % 2), 0.11, 10).translate(0, 0.055, 0), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92 })); f.userData.noInk = true; flames.add(f); });
  const fireLight = new THREE.PointLight("#ff8a30", 0, 1.6, 1.5); scene.add(flames, fireLight);
  const smoke = burst({ n: 44, gap: 1.2, life: 52, size: 0.42, rise: 0.5, opacity: 0.9, color: "#3e3936", seed: 21 }); scene.add(smoke.g);
  // the sprinklers: falling streaks (one instanced mesh, every drop on its own clock) and a burst of mist at each head
  const PER = 110, N = SPRINKLERS.length * PER, rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.016, 0.24, 0.016), new THREE.MeshBasicMaterial({ color: "#3f8fd6", transparent: true, opacity: 0.85 }), N);
  rain.userData.noInk = true; rain.frustumCulled = false; scene.add(rain);
  const mists = SPRINKLERS.map((_, i) => { const m = burst({ n: 8, gap: 1.2, life: 20, size: 0.3, rise: -0.25, opacity: 0.8, seed: 40 + i }); scene.add(m.g); return m; });
  const hsh = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S4 = new THREE.Vector3(1, 1, 1), P4 = new THREE.Vector3();
  // FINED, written on her form letter by letter (a transparent layer on the clipboard's form)
  const fc = document.createElement("canvas"); fc.width = 256; fc.height = 340; const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace;
  const fined = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.26), new THREE.MeshBasicMaterial({ map: ftex, transparent: true, depthWrite: false }));
  fined.position.set(0, -0.32 / 2 - 0.02, 0.0062); fined.userData.noInk = true; board.add(fined); let finedN = -1;
  const drawFined = (n: number) => { const c = fc.getContext("2d")!; c.clearRect(0, 0, 256, 340); if (!n) return;
    c.save(); c.translate(128, 196); c.rotate(-0.12); c.fillStyle = "#d42a1e"; c.font = '900 76px "Arial Black", Arial'; c.textAlign = "center"; c.textBaseline = "middle";
    const word = "FINED".slice(0, n), full = c.measureText("FINED").width; c.textAlign = "left"; c.fillText(word, -full / 2, 0);
    if (n === 5) { c.strokeStyle = "#d42a1e"; c.lineWidth = 7; c.beginPath(); c.moveTo(-full / 2, 44); c.lineTo(full / 2, 40); c.stroke(); } c.restore(); ftex.needsUpdate = true; };
  /** after the characters are built: what they hold follows their solved hands */
  const after = (F: number, built: { id: string; pose: Pose3; g: THREE.Group }[], camD: THREE.Vector3) => {
    const ins = built.find((b) => b.id === "inspector"), h = inspectorHeld(F);
    board.visible = !!ins && h.clipboard; penO.visible = !!ins && h.pen; brows.forEach((b) => (b.visible = false));
    if (!ins) return;
    const W = (v: number[]) => chars.localToWorld(new THREE.Vector3(v[0], v[1], v[2]));
    const hl = W(ins.pose.handL), hr = W(ins.pose.handR);
    board.position.set(hl.x, hl.y - HAND_R, hl.z); board.rotation.set(0, ins.pose.turn, 0);
    penO.position.copy(hr); penO.rotation.set(0, ins.pose.turn, 0);
    const fly = browFly(F); if (fly === null) return;
    const head = (ins.g.userData.joints?.head as THREE.Vector3 | undefined)?.clone(); if (!head) return;
    // the kit draws the head 0.42 D towards the camera and scaled by kc (same as addToque): put the brows on that drawn face
    const toC = camD.clone().sub(head), dist = toC.length(); toC.normalize(); const kc = 1 - 0.42 / dist, c = head.clone().addScaledVector(toC, 0.42);
    const lat = new THREE.Vector3(0, 1, 0).cross(toC).normalize();
    brows.forEach((b, i) => { const sgn = i ? 1 : -1; b.visible = true; b.scale.setScalar(kc); b.position.copy(c).addScaledVector(toC, 0.5 * kc).addScaledVector(lat, 0.17 * sgn * kc).add(new THREE.Vector3(0, (0.16 + fly) * kc, 0));
      b.lookAt(chars.localToWorld(camD.clone())); b.rotateZ(sgn * 0.25 * (1 - fly)); });
  };
  return { after, update: (F: number) => { put(yellow, yellowAt(F)); put(grey, greyState(F));
    PRINTS.forEach((p, i) => { const m = prints[i]; m.visible = F >= p.from && F < B4.s20; m.position.set(...p.at); m.rotation.set(-Math.PI / 2, 0, p.rot); });
    const fa = fireAt(F); greyMats.forEach((m) => { m.emissive.set("#ff4a12"); m.emissiveIntensity = 1.6 * fa.glow; });
    flames.visible = fa.flame > 0.01; flames.position.copy(grey.position).add(new THREE.Vector3(0, 0.04, 0));
    flames.children.forEach((f, i) => { const a = (i / flameCols.length) * Math.PI * 2 + 0.4 * i, r = i === 0 ? 0 : 0.03, fl = fa.flame * (0.75 + 0.3 * Math.sin(F * 1.7 + i * 2.1) + 0.15 * Math.sin(F * 3.3 + i));
      f.position.set(r * Math.sin(a), 0, r * Math.cos(a)); f.scale.set(fl * (1 + 0.15 * Math.sin(F * 2.3 + i)), fl * (i === 0 ? 1.5 : 1), fl); f.rotation.set(0.15 * Math.sin(F * 1.1 + i), 0, 0.2 * Math.sin(F * 1.3 + i * 1.7)); });
    fireLight.position.copy(grey.position).add(new THREE.Vector3(0, 0.12, 0)); fireLight.intensity = 1.2 * fa.glow + 3.5 * fa.flame * (0.85 + 0.15 * Math.sin(F * 2.9));
    smoke.set(fa.smokeAge, fa.origin, [0.0008, 0.0045, 0.0035]);
    const rk = rainAt(F); rain.visible = rk > 0; if (rk > 0) { let n = 0; const H = ROOM.ceiling - 0.07;
      SPRINKLERS.forEach(([sx, sz], si) => { for (let j = 0; j < PER; j++, n++) { const id = si * PER + j, el = (F - RAIN_FROM) * 0.16 - hsh(id, 1) * H, fall = ((el % H) + H) % H, r = fall * (0.08 + 0.32 * hsh(id, 2)), a = hsh(id, 3) * Math.PI * 2;
        const born = el >= 0 ? 1 : 0; /* each drop leaves its head at its own moment, so the water reaches the floor after the burst */ P4.set(sx + r * Math.cos(a), H - fall, sz + r * Math.sin(a)); S4.set(1, born * rk, 1); M4.compose(P4, Q4, S4); rain.setMatrixAt(n, M4); } });
      rain.instanceMatrix.needsUpdate = true; }
    mists.forEach((m, i) => m.set(F - (RAIN_FROM + (i % 3)), [SPRINKLERS[i][0], ROOM.ceiling - 0.08, SPRINKLERS[i][1]], [0, -0.004, 0]));
    const fn = finedLetters(F); if (fn !== finedN) { drawFined(fn); finedN = fn; }
    const st = steamAt(F); cloud.set(st.age, st.origin, st.dir); } };
};

/** the prop a hand holds, placed so the hand ball rests on it, turned with the body */
const heldProp = (h: Held, handD: [number, number, number], turn: number, W: World) => {
  const o = h.kind === "sponge" ? sponge(false) : clipboard(), p = W.chars.localToWorld(new THREE.Vector3(...handD));
  o.position.set(p.x, p.y - HAND_R - (h.kind === "sponge" ? 0.045 : 0), p.z); o.rotation.y = turn; return o; };

const Inner: React.FC<{ mode: Mode; cover?: Cover }> = ({ mode, cover }) => {
  const now = useCurrentFrame(), F = cover ? cover.f : now;
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const s = cover ? cover.shot : shotOf(mode, F);
  cam.position.set(...s.pos); cam.up.set(...(s.up ?? [0, 1, 0])); cam.lookAt(new THREE.Vector3(...s.target)); cam.fov = s.fov; cam.near = 0.03; cam.far = 60; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (mode === "story") W.K.setSwing(swingAt(F));
  // PLACE E: the sponge city and its cross-section, built once far from the kitchen (shown only while the camera is there)
  const City = useMemo(() => { if (mode !== "story") return null; const c = buildCity(); scene.add(c.g); return c; }, [scene, mode]);
  City?.update(F, cam);
  const e = W.update(F, cam);
  const P = useMemo(() => (mode === "story" ? mountProps(scene, W.chars) : null), [scene, mode, W]);
  if (P) { P.update(F); const m = microAt(F), mw = W.K.micro; mw.setDoor(m.door); mw.setOn(m.on); mw.setDisplay(m.display); mw.plate.rotation.y = m.plate; }
  const cast: { id: string; pose: (f: number) => Pose3; member: CastMember; held?: Held | null; on?: (f: number) => boolean; styleAt?: (f: number) => Style3; toqueAt?: (f: number) => number }[] = mode === "cast" ? CAST_STILL : mode === "story" ? CAST_STORY : [];
  // camera and key light in the characters' space (D)
  const camD = W.chars.worldToLocal(cam.position.clone());
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: e.key, shadow: "#2c2d3e", shadowStrength: 0.5, shadowLength: 1.1 };
  useLayoutEffect(() => {
    const objs: THREE.Object3D[] = [], gs: THREE.Group[] = [], built: { id: string; pose: Pose3; g: THREE.Group }[] = [];
    for (const c of cast) { if (c.on && !c.on(F)) continue; const pose = c.pose(F), g = buildCharacter(pose, c.styleAt ? c.styleAt(F) : c.member.style, env); if (c.member.toque) addToque(g, pose, env, c.toqueAt ? c.toqueAt(F) : 0); W.chars.add(g); gs.push(g); built.push({ id: c.id, pose, g });
      if (c.held) { const o = heldProp(c.held, c.held.hand === "R" ? pose.handR : pose.handL, pose.turn, W); scene.add(o); objs.push(o); } }
    if (P) P.after(F, built, camD);
    // site light: warm lamps over the island, the lit side tinted warm white, the shaded side a cool lilac
    const lamps: Lamp[] = W.K.lamps.map((l) => { const p = W.chars.worldToLocal(l.getWorldPosition(new THREE.Vector3())); return { pos: [p.x, p.y, p.z] as [number, number, number], color: "#ffd9a0", strength: 0.35, reach: 3 / D_SCALE }; });
    applySiteLight(W.chars, { color: "#fff4e6", ambient: "#dcdcf4", lamps });
    invalidate();
    return () => { gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); }); objs.forEach((o) => scene.remove(o)); };
  });
  return null;
};

/** word-by-word captions: ONE white word with a black outline at 70 % of the height, a hard change on every word (sound_and_subtitles.md §5) */
const Caption: React.FC = () => {
  const F = useCurrentFrame(); let w: (typeof WORDS)[number] | undefined;
  for (const x of WORDS) if (F >= x.f0 - 1) w = x; if (!w || F > w.f1 + 12) return null;
  return (<AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 1344, left: 0, right: 0, transform: "translateY(-50%)", textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 104, fontWeight: 900,
      textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "14px #120c10", paintOrder: "stroke" }}>{w.t.replace(/[.,:?!"]/g, "")}</div></AbsoluteFill>);
};

/** a cover still: one story frame seen from its own camera (no captions) */
export type Cover = { f: number; shot: Shot };
export const KitchenScene: React.FC<{ mode?: Mode; captions?: boolean; cover?: Cover }> = ({ mode = "set", captions = true, cover }) => (
  <AbsoluteFill style={{ backgroundColor: "#101522" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 84, near: 0.03, far: 60 }}>
      <Inner mode={mode} cover={cover} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(30,15,20,0.22) 100%)", pointerEvents: "none" }} />
    {mode === "story" && captions && !cover && <Caption />}
  </AbsoluteFill>
);
