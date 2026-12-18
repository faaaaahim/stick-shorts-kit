// Chicken short · the farm with its light and living things; the set stills, or the story with its cast, birds and props.
//   npx remotion studio shorts/chicken_chicken/index.ts
// Order inside every frame: camera → light and set with that camera → props and birds → the characters (pure functions of the frame).
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { inkOutline } from "../../kit/ink";
import { steam } from "../germiest_kitchen/props";
import { mountWorld, type World } from "./world";
import { makeBird, poseBird, birdMaterials, birdHead, type Bird, type BirdStyle, type BirdPose } from "./bird";
import { setCam, WIDTH, HEIGHT, D_SCALE, NEST, NEST_Z, POT, type Shot } from "./layout";
import { addFox, FARMER, FOX } from "./cast";
import { egg, basket, fryPan, grate, flames, soupPot, label, counter, bigEgg, xrayEgg, balance, popStar, feathers, sweat, burst } from "./props";
import { shotAt, nightAt, farmerPose, foxAt, birdsAt, potState, fireAt, panAt, explainAt, fx, EGG_ROUND, BAL_NIGHT, STAGE, POT_AT, B } from "./story";
import { WORDS } from "./words";

type Mode = "set" | "set2" | "story";
/** the explainer balance, scaled to fit the tall frame */
const BAL_S = 0.75;
const shotOf = (mode: Mode, F: number): Shot => (mode === "story" ? shotAt(F).shot : setCam(F, mode === "set2" ? 1 : 0));

export const HEN_W: BirdStyle = { kind: "hen", body: "#FBF6EE", chest: "#FFFFFF", wing: "#EDE4D6", tail: "#E8DECF", comb: "#E2372B", beak: "#F2A23A", legs: "#F0A23C", cheek: "#F7A6A0" };
export const BALLOON: BirdStyle = { kind: "hen", body: "#D9823B", chest: "#EDA25A", wing: "#B8652A", tail: "#6E3A1E", comb: "#E2372B", beak: "#F6C04A", legs: "#F0A23C", cheek: "#F49A8A", size: 0.92 };
export const HEN_B: BirdStyle = { kind: "hen", body: "#3A3540", chest: "#55505E", wing: "#2A2530", tail: "#1E3A30", comb: "#E2372B", beak: "#F2C04A", legs: "#D9A23C", cheek: "#E98A86" };
export const HEN_S: BirdStyle = { kind: "hen", body: "#BFC6CF", chest: "#E3E7EC", wing: "#8E97A3", tail: "#5D6672", comb: "#E2372B", beak: "#F2B13A", legs: "#F0A23C", cheek: "#F2A1A0", size: 0.96 };
export const CHICK: BirdStyle = { kind: "chick", body: "#FFD93B", wing: "#F7C21F", tail: "#F7C21F", beak: "#F28C28", legs: "#F08A2A", cheek: "#FFA98A" };

/** the story's props: made once, moved every frame */
const mountProps = (W: World) => {
  const P = new THREE.Group(); W.props.add(P);
  const nestEggs = [0, 1, 2].map((i) => { const e = egg(i === 1 ? "#E9C9A0" : "#F3E6D2"); e.position.set(NEST.xs[i] + 0.04, NEST.y + 0.02, NEST_Z + 0.06); e.rotation.z = Math.PI / 2 - 0.1; P.add(e); return e; });
  const handEgg = egg("#F3E6D2"); P.add(handEgg);
  const laidEgg = egg("#F3E6D2"); P.add(laidEgg);
  const bask = basket(); P.add(bask);
  const pan = fryPan(); P.add(pan); const gr = grate(); gr.position.set(POT_AT[0], 0.3, POT_AT[2]); P.add(gr);
  const fl = flames(); P.add(fl);
  const pot = soupPot(); P.add(pot);
  const potSteam = steam({ at: [POT_AT[0], POT.y + POT.h + 0.02, POT_AT[2]], rate: 4, rise: 0.8, size: 0.22, life: 2.4, opacity: 0.45, seed: 5 }); P.add(potSteam.g);
  const egg9 = bigEgg(0.9); egg9.position.set(STAGE[0], 0, STAGE[1]); P.add(egg9);
  const xr = xrayEgg(0.52); xr.position.set(STAGE[0], 0.0, STAGE[1]); P.add(xr);
  const bal = balance(); bal.position.set(STAGE[0], 0, STAGE[1]); bal.scale.setScalar(BAL_S); P.add(bal);
  inkOutline(P, { width: 0.008, min: 1.2, max: 3 });
  const L = {
    q: label(["?"], 0.32, { fg: "#FFD23F", stroke: "#1c1418", aspect: 1 }),
    box: label(["LUNCH BOX"], 0.85, { fg: "#ffffff", stroke: "#1c1418", aspect: 3.2 }),
    food: label(["FOOD"], 0.46, { fg: "#FFB020", stroke: "#1c1418", aspect: 2.4 }),
    water: label(["WATER"], 0.52, { fg: "#7FD3FF", stroke: "#1c1418", aspect: 2.6 }),
    air: label(["AIR"], 0.36, { fg: "#DFF6FF", stroke: "#1c1418", aspect: 2 }),
    day1: label(["1 DAY"], 0.55, { fg: "#1c1418", bg: "#FFE07A", aspect: 2.2 }),
    quarter: label(["¼"], 0.36, { fg: "#FFD23F", stroke: "#1c1418", aspect: 1 }),
    hen: label(["2 kg"], 0.34, { fg: "#ffffff", stroke: "#1c1418", aspect: 2 }),
    chicks: label(["½ kg"], 0.34, { fg: "#ffffff", stroke: "#1c1418", aspect: 2 }),
  };
  const days = counter((n) => [`DAY ${n}`], 0.42, { fg: "#1c1418", bg: "#FFE07A", aspect: 2.4 });
  Object.values(L).forEach((s) => P.add(s)); P.add(days);
  const star = popStar(); P.add(star); const minis = [popStar(), popStar(), popStar()]; minis.forEach((m) => P.add(m));
  const fe = feathers("#D9823B", 16, 7); P.add(fe);
  const sw = sweat(); P.add(sw);
  const dust = burst({ n: 14, gap: 0.4, life: 26, size: 0.16, rise: 0.08, opacity: 0.7, color: "#c9a77a", seed: 12 }); P.add(dust.g);
  const splash = burst({ n: 22, gap: 0.3, life: 30, size: 0.2, rise: 0.5, opacity: 0.85, color: "#e8f6ff", seed: 21 }); P.add(splash.g);
  const drops = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshStandardMaterial({ color: "#bfe6ff", roughness: 0.1 })); m.userData.v = [Math.cos(i * 2.4) * 0.03, 0.05 + 0.03 * ((i * 7) % 5) / 5, Math.sin(i * 2.4) * 0.03]; P.add(m); return m; });
  return (F: number, cam: THREE.Camera, birds: Map<string, Bird>, farmerHands: { R: THREE.Vector3; L: THREE.Vector3 } | null) => {
    const t = F / 30, ex = explainAt(F), e = fx(F);
    // eggs: in the nests during the egg round until his hand takes each; then in his hand; then in the basket
    let inBasket = 0; handEgg.visible = false;
    EGG_ROUND.forEach((r, i) => { nestEggs[i].visible = F >= B.s2 && F < r.grab && F < B.fries - 9; if (F >= r.drop) inBasket++;
      if (F >= r.grab && F < r.drop && farmerHands) { handEgg.visible = true; handEgg.position.copy(farmerHands.R).add(new THREE.Vector3(0, -0.03, 0)); } });
    bask.visible = F >= B.s2 && F < B.fries - 9 && !!farmerHands; if (bask.visible && farmerHands) { bask.position.copy(farmerHands.L); bask.set(inBasket); }
    const pa = panAt(F); pan.position.set(...pa.at); pan.set(pa.show ? pa.k : -1, t);
    fl.set(fireAt(F), t);
    const ps = potState(F); pot.set(ps.show, ps.at, 1.55, ps.boil, t);
    potSteam.g.visible = ps.show && e.steam > 0 && nightAt(F) < 0.99 ? true : ps.show && e.steam > 0; potSteam.update(t);
    // explainer
    egg9.visible = ex.bigEgg; if (ex.bigEgg) { egg9.rotation.y = 0.25; egg9.updateMatrixWorld(); egg9.set({ open: ex.open, food: ex.food, water: ex.water, air: ex.air, t }); }
    xr.visible = ex.xray; if (ex.xray) xr.set(ex.grow);
    bal.visible = ex.balance; if (ex.balance) bal.set(ex.tilt);
    laidEgg.visible = ex.laid; laidEgg.position.set(STAGE[0] + 0.02, 0, STAGE[1] - 0.02); laidEgg.rotation.z = 0.2;
    const wh = birds.get("white")!, hh = wh.visible ? birdHead(wh) : new THREE.Vector3(STAGE[0], 0.4, STAGE[1]);
    L.q.position.set(hh.x + 0.05, hh.y + 0.28, hh.z); L.q.pop(ex.balance ? 0 : ex.qMark);
    L.box.position.set(STAGE[0], 1.2, STAGE[1]); L.box.pop(ex.lBox);
    L.food.position.set(STAGE[0] - 0.36, 0.78, STAGE[1] + 0.2); L.food.pop(ex.lFood);
    L.water.position.set(STAGE[0] + 0.34, 0.98, STAGE[1] + 0.1); L.water.pop(ex.lWater);
    L.air.position.set(STAGE[0] + 0.36, 0.12, STAGE[1] + 0.4); L.air.pop(ex.lAir);
    L.day1.position.set(STAGE[0], 0.78, STAGE[1]); L.day1.pop(ex.lDay1);
    days.position.set(STAGE[0], 0.7, STAGE[1]); days.visible = ex.lDays > 0; days.set(ex.day); days.scale.set(0.42 * Math.min(1, ex.lDays * 1.2), 0.175 * Math.min(1, ex.lDays * 1.2), 1);
    const pl = new THREE.Vector3(), pr = new THREE.Vector3(); if (ex.balance) { bal.updateMatrixWorld(); bal.pans[0].getWorldPosition(pl); bal.pans[1].getWorldPosition(pr); }
    L.quarter.position.set(STAGE[0], 1.0, STAGE[1]); L.quarter.pop(ex.balance ? ex.lQuarter : 0);
    L.hen.position.set(pl.x - 0.05, pl.y + 0.82, pl.z); L.hen.pop(ex.balance ? ex.lKg : 0);
    L.chicks.position.set(pr.x - 0.08, pr.y + 0.36, pr.z); L.chicks.pop(ex.balance ? ex.lKg : 0);
    // the pop, the chick pops, feathers, sweat, dust, the splash
    const bh = birds.get("balloon")!, bc = bh.parts.body.getWorldPosition(new THREE.Vector3());
    star.set(e.pop, bc.clone().add(new THREE.Vector3(0, 0.05, 0.2)), cam, 0.38);
    const recent = e.chickPops.map((a, i) => [a, i]).filter(([a]) => a >= 0 && a < 10).slice(-3);
    minis.forEach((m, j) => { const r = recent[j]; if (!r) { m.visible = false; return; } m.set(r[0], bc.clone().add(new THREE.Vector3(0.12 * Math.sin(r[1] * 2), 0.25, 0.15)), cam, 0.18); });
    fe.set(e.feathers, [BAL_NIGHT[0], 0.45, BAL_NIGHT[1]]);
    const hd = bh.visible ? birdHead(bh) : new THREE.Vector3(); sw.set(bh.visible ? e.sweat : -1, hd, 1);
    dust.set(e.dust >= 0 && e.dust < 40 ? e.dust : -1, [BAL_NIGHT[0], 0.03, BAL_NIGHT[1] + 0.1], [0.004, 0.0005, 0.003]);
    splash.set(e.splash >= 0 && e.splash < 50 ? e.splash : -1, [POT_AT[0], POT.y + POT.h, POT_AT[2]], [0, 0.006, 0.002]);
    drops.forEach((d) => { const a = e.splash, v = d.userData.v as number[]; d.visible = a >= 0 && a < 24; if (!d.visible) return; d.position.set(POT_AT[0] + v[0] * a, POT.y + POT.h + v[1] * a - 0.0045 * a * a, POT_AT[2] + v[2] * a); });
  };
};

const Inner: React.FC<{ mode: Mode }> = ({ mode }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const night = mode === "set2" ? 1 : mode === "set" ? 0 : nightAt(F);
  const s = shotOf(mode, F);
  cam.position.set(...s.pos); cam.up.set(...(s.up ?? [0, 1, 0])); cam.lookAt(new THREE.Vector3(...s.target)); cam.fov = s.fov; cam.near = 0.02; cam.far = 500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e = W.update(F, cam, night);
  // the birds: made once
  const birds = useMemo(() => { const m = new Map<string, Bird>(); const add = (id: string, st: BirdStyle) => { const b = makeBird(st); W.birds.add(b); m.set(id, b); };
    add("balloon", BALLOON); add("white", HEN_W); add("black", HEN_B); add("speck", HEN_S); add("nestChick", CHICK); add("xChick", CHICK);
    for (let i = 0; i < 12; i++) add(`c${i}`, CHICK); return m; }, [W]);
  const P = useMemo(() => (mode === "story" ? mountProps(W) : null), [W, mode]);
  // the kit characters: poses for this frame
  const fPose = mode === "story" ? farmerPose(F) : null, xs = mode === "story" ? foxAt(F) : null;
  const camD = W.chars.worldToLocal(cam.position.clone());
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: e.key, shadow: "#2c2d3e", shadowStrength: 0.5, shadowLength: 1.2 };
  // birds: pose (the balance and the x-ray chick sit on their props)
  if (mode === "story") { const poses = birdsAt(F), ex = explainAt(F);
    let pl: THREE.Vector3 | null = null, pr: THREE.Vector3 | null = null;
    if (ex.balance) { const L = 0.72, tilt = ex.tilt, S = BAL_S; pl = new THREE.Vector3(STAGE[0] - S * L * Math.cos(tilt), S * (0.95 - L * Math.sin(tilt) - 0.42 + 0.025), STAGE[1]); pr = new THREE.Vector3(STAGE[0] + S * L * Math.cos(tilt), S * (0.95 + L * Math.sin(tilt) - 0.42 + 0.025), STAGE[1]); }
    for (const [id, b] of birds) { let p: BirdPose = poses[id] ?? { at: [0, 0], turn: 0, hidden: true };
      if (ex.balance && pl && pr && !p.hidden) { if (id === "white") p = { ...p, at: [pl.x, pl.z], y: pl.y }; else if (id.startsWith("c")) p = { ...p, at: [pr.x + 0.8 * (p.at[0] - (STAGE[0] + 0.58)), pr.z + 0.8 * (p.at[1] - STAGE[1])], y: pr.y }; }
      poseBird(b, p); if (id === "xChick" && !p.hidden) b.scale.multiplyScalar(0.4 + 1.6 * ex.grow); }
  } else { // the set stills: a few birds to judge the look
    const set: Record<string, BirdPose> = { balloon: { at: [0.1, 0.2], turn: 0.5, eyes: "open" }, white: { at: [-0.6, -0.4], turn: 0.9, eyes: "happy", beak: 0.8, wings: [0.5, 0.5] },
      black: { at: [-1.2, 0.3], turn: 0.3, eyes: "angry" }, speck: { at: [1.3, -3.6], y: 1.47, turn: 0.2, eyes: "open" }, nestChick: { at: [NEST.xs[1], NEST_Z + 0.02], y: NEST.y + 0.02, turn: 0.3, eyes: "wide" } };
    for (let i = 0; i < 6; i++) set[`c${i}`] = { at: [0.4 + i * 0.16, 1.1 + (i % 2) * 0.12], turn: 0.3 * i - 0.6, eyes: i % 2 ? "wide" : "open", walk: { phase: i, amp: 1 } };
    for (const [id, b] of birds) poseBird(b, set[id] ?? { at: [0, 0], turn: 0, hidden: true });
  }
  W.birds.updateMatrixWorld(true);
  const hands = fPose ? { R: new THREE.Vector3(...fPose.handR).multiplyScalar(D_SCALE), L: new THREE.Vector3(...fPose.handL).multiplyScalar(D_SCALE) } : null;
  if (P) P(F, cam, birds, hands);
  useLayoutEffect(() => {
    const gs: THREE.Group[] = [];
    if (fPose) { const g = buildCharacter(fPose, FARMER.style, env); W.chars.add(g); gs.push(g); }
    if (xs) { const g = buildCharacter(xs.pose, FOX.style, env); addFox(g, xs.pose, env, { jaw: xs.jaw, tail: xs.tail, soggy: xs.soggy }); W.chars.add(g); gs.push(g); }
    // site light: the fire, the lantern, the porch lamp (warm); moonlit blue at night
    const lit = W.Fm.lamps.filter((l) => l.light.intensity > 0.6).sort((a, b) => b.light.intensity - a.light.intensity);
    const lampsW = lit.map((l) => { const p = l.light.getWorldPosition(new THREE.Vector3()); return { p, strength: Math.min(1, l.light.intensity / 6) }; });
    const toLamp = (k: number, space: (v: THREE.Vector3) => THREE.Vector3): Lamp[] => lampsW.map(({ p, strength }) => { const q = space(p.clone()); return { pos: [q.x, q.y, q.z] as [number, number, number], color: "#ffb870", strength: 0.6 * strength, reach: 3.2 * k }; });
    const day = { color: "#fff1dc", ambient: "#d4dcef" }, nite = { color: "#c9cdf0", ambient: "#757aa2" }, n = night;
    const mixC = (a: string, b: string) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), n).getHexString();
    const base = { color: mixC(day.color, nite.color), ambient: mixC(day.ambient, nite.ambient) };
    applySiteLight(W.chars, { ...base, lamps: n > 0.5 ? toLamp(1 / D_SCALE, (v) => W.chars.worldToLocal(v)) : [] });
    for (const m of birdMaterials()) m.uniforms.uLight.value.set(...e.sunW);
    applySiteLight(W.birds, { ...base, lamps: n > 0.5 ? toLamp(1, (v) => v) : [] });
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

export const FarmScene: React.FC<{ mode?: Mode; captions?: boolean }> = ({ mode = "set", captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#8fb8e0" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 60, near: 0.02, far: 500 }}>
      <Inner mode={mode} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(15,15,40,0.2) 100%)", pointerEvents: "none" }} />
    {mode === "story" && captions && <Caption />}
  </AbsoluteFill>
);
