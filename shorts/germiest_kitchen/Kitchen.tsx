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
import { shotAt, CAST_STORY, microAt, yellowAt, greyState, PRINTS, ISLAND_PLATES, steamAt, swingAt, browFly, inspectorHeld, type PropState } from "./story";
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
    PRINTS.forEach((p, i) => { const m = prints[i]; m.visible = F >= p.from; m.position.set(...p.at); m.rotation.set(-Math.PI / 2, 0, p.rot); });
    const st = steamAt(F); cloud.set(st.age, st.origin, st.dir); } };
};

/** the prop a hand holds, placed so the hand ball rests on it, turned with the body */
const heldProp = (h: Held, handD: [number, number, number], turn: number, W: World) => {
  const o = h.kind === "sponge" ? sponge(false) : clipboard(), p = W.chars.localToWorld(new THREE.Vector3(...handD));
  o.position.set(p.x, p.y - HAND_R - (h.kind === "sponge" ? 0.045 : 0), p.z); o.rotation.y = turn; return o; };

const Inner: React.FC<{ mode: Mode }> = ({ mode }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const s = shotOf(mode, F);
  cam.position.set(...s.pos); cam.up.set(...(s.up ?? [0, 1, 0])); cam.lookAt(new THREE.Vector3(...s.target)); cam.fov = s.fov; cam.near = 0.03; cam.far = 60; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (mode === "story") W.K.setSwing(swingAt(F));
  // PLACE E: the sponge city and its cross-section, built once far from the kitchen (shown only while the camera is there)
  const City = useMemo(() => { if (mode !== "story") return null; const c = buildCity(); scene.add(c.g); return c; }, [scene, mode]);
  City?.update(F, cam);
  const e = W.update(F, cam);
  const P = useMemo(() => (mode === "story" ? mountProps(scene, W.chars) : null), [scene, mode, W]);
  if (P) { P.update(F); const m = microAt(F), mw = W.K.micro; mw.setDoor(m.door); mw.setOn(m.on); mw.setDisplay(m.display); mw.plate.rotation.y = m.plate; }
  const cast: { id: string; pose: (f: number) => Pose3; member: CastMember; held?: Held | null; on?: (f: number) => boolean }[] = mode === "cast" ? CAST_STILL : mode === "story" ? CAST_STORY : [];
  // camera and key light in the characters' space (D)
  const camD = W.chars.worldToLocal(cam.position.clone());
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: e.key, shadow: "#2c2d3e", shadowStrength: 0.5, shadowLength: 1.1 };
  useLayoutEffect(() => {
    const objs: THREE.Object3D[] = [], gs: THREE.Group[] = [], built: { id: string; pose: Pose3; g: THREE.Group }[] = [];
    for (const c of cast) { if (c.on && !c.on(F)) continue; const pose = c.pose(F), g = buildCharacter(pose, c.member.style, env); if (c.member.toque) addToque(g, pose, env); W.chars.add(g); gs.push(g); built.push({ id: c.id, pose, g });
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

export const KitchenScene: React.FC<{ mode?: Mode; captions?: boolean }> = ({ mode = "set", captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#101522" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 84, near: 0.03, far: 60 }}>
      <Inner mode={mode} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(30,15,20,0.22) 100%)", pointerEvents: "none" }} />
    {mode === "story" && captions && <Caption />}
  </AbsoluteFill>
);
