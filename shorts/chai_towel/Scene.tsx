// Chai towel short · the station with its light and life; the set stills, or the story with its cast and props.
//   npx remotion studio shorts/chai_towel/index.ts
// Order inside every frame: camera → light and set with that camera → props → the characters (pure functions of the frame).
import React, { useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import type { Pose3, Joints } from "../../kit/character/skeleton";
import { inkOutline } from "../../kit/ink";
import { steam } from "../germiest_kitchen/props";
import { mountWorld, type World } from "./world";
import { setCam, WIDTH, HEIGHT, D_SCALE, KETTLE, TOWER, TRAY, BIN, ROLL, LINE_Y, STALL, MARK, type Shot, type V3 } from "./layout";
import { BOY, OWNER, GUARD, PASSENGERS, type CastMember } from "./cast";
import { stance } from "./acting";
import { kettle, stove, stream, glassTray, chaiGlass, tower, sheet, bin, cloth, wave, puddle, bucket, knHolder, loadWrap, spoutOf } from "./props";
import { train } from "./train";
import { WORDS } from "./words";
import wrapUrl from "./ref/kitchenova_wrap.jpg";

type Mode = "set" | "set2" | "set3" | "story";

/** everything that moves, made once */
const mountProps = (W: World) => {
  const P = new THREE.Group(); W.props.add(P);
  const st = stove(); st.position.set(KETTLE.at[0], STALL.top, KETTLE.at[2]); P.add(st);
  const ket = kettle(); ket.position.set(...KETTLE.at); P.add(ket);
  const tw = tower(TOWER.r, TOWER.h); tw.position.set(...TOWER.at); P.add(tw);
  const tray = glassTray(); tray.position.set(...TRAY.at); P.add(tray);
  const b = bin(BIN.r, BIN.h); b.position.set(...BIN.at); P.add(b);
  const kn = knHolder(); kn.position.set(...ROLL.at); P.add(kn);
  const bk = bucket(); bk.position.set(1.55, 0, -0.55); P.add(bk);
  const tr = train(); P.add(tr);
  inkOutline(P, { width: 0.008, min: 1.2, max: 3 });
  // after the outline (they change shape every frame): cloths, the wave, the stream, puddles, sheets, steam
  const vest = cloth("vest"); P.add(vest); const bam = cloth("bamboo"); P.add(bam);
  const wv = wave(); P.add(wv); const sm = stream(); P.add(sm.g); const pd = puddle(4); P.add(pd);
  const sh = sheet(); P.add(sh); const glass = chaiGlass(); P.add(glass);
  const kSteam = steam({ at: [KETTLE.at[0], KETTLE.at[1] + 0.52, KETTLE.at[2]], rate: 3, rise: 0.5, size: 0.14, life: 2.2, opacity: 0.4, seed: 3 }); P.add(kSteam.g);
  return { P, st, ket, tw, tray, b, kn, bk, tr, vest, bam, wv, sm, pd, sh, glass, kSteam };
};
export type Props3 = ReturnType<typeof mountProps>;

/** the set stills: the stall dressed, the train standing at the platform, a few people to judge the scale */
const setPoses = (night: boolean): { m: CastMember; pose: Pose3 }[] => {
  const D = (x: number) => x / D_SCALE;
  const r: { m: CastMember; pose: Pose3 }[] = [
    { m: BOY, pose: stance({ at: [D(MARK.boy[0]), D(MARK.boy[1])], turn: 0.2, handR: [0.35, 0.95, 0.3], handL: [-0.4, 0.9, 0.3], face: BOY.face }) },
    { m: OWNER, pose: stance({ at: [D(MARK.owner[0]), D(MARK.owner[1])], turn: 0.5, handR: [0.45, 0.85, 0.3], handL: [-0.5, 0.5, 0.1], face: OWNER.face }) },
  ];
  if (!night) { r.push({ m: PASSENGERS[0], pose: stance({ at: [D(-1.3), D(0.5)], turn: -0.4, handR: [0.3, 0.5, 0.2], handL: [-0.4, 0.45, 0.1], face: PASSENGERS[0].face }) });
    r.push({ m: PASSENGERS[1], pose: stance({ at: [D(1.9), D(0.9)], turn: 0.6, weight: -1, handR: [0.4, 0.5, 0.1], handL: [-0.35, 0.95, 0.35], face: PASSENGERS[1].face }) });
    r.push({ m: GUARD, pose: stance({ at: [D(-3.2), D(-1.6)], turn: 0.3, handR: [0.35, 0.5, 0.1], handL: [-0.35, 0.5, 0.1], face: GUARD.face }) }); }
  return r;
};

/** world point (metres) of a joint of a character built in W.chars */
export const jointW = (W: World, g: THREE.Group, name: keyof Joints): THREE.Vector3 | null => { const jt = g.userData.joints as Joints; if (!jt || !jt[name]) return null;
  const v = (jt[name] as THREE.Vector3).clone(); return g.localToWorld(v); };

const Inner: React.FC<{ mode: Mode }> = ({ mode }) => {
  const F = useCurrentFrame();
  const [handle] = useState(() => delayRender("kitchenova wrap"));
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const P = useMemo(() => mountProps(W), [W]);
  useMemo(() => { loadWrap(wrapUrl).then(() => { P.kn.roll.refresh(); continueRender(handle); }); }, [P, handle]);
  const night = mode === "set2" ? 1 : 0;
  const s: Shot = setCam(F, mode === "set2" ? 1 : mode === "set3" ? 2 : 0);
  cam.position.set(...s.pos); cam.up.set(...(s.up ?? [0, 1, 0])); cam.lookAt(new THREE.Vector3(...s.target)); cam.fov = s.fov; cam.near = 0.02; cam.far = 500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e = W.update(F, cam, night);
  const t = F / 30;
  // set dressing for the stills
  P.st.set(t, 1); P.kSteam.update(t); P.kn.roll.refresh();
  P.tr.set(night ? 99 : -16.5); P.b.set(night ? 0.18 : 0.08); P.bk.set(0.6, 0);
  P.tw.rolls.forEach((r) => r.set(0)); P.wv.visible = false; P.sm.set(new THREE.Vector3(), new THREE.Vector3(), 0, false); P.pd.set(0); P.sh.visible = false; P.glass.visible = false; P.bam.visible = false;
  if (night) { P.vest.visible = true; P.vest.position.set(-0.55, LINE_Y, STALL.z1 + 0.03); P.vest.set({ wave: 0.4, t, wash: 0.6 }); } else P.vest.visible = false;
  const cast = setPoses(night > 0);
  const camD = W.chars.worldToLocal(cam.position.clone());
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: e.key, shadow: "#2c2d3e", shadowStrength: 0.5, shadowLength: 1.3 };
  useLayoutEffect(() => {
    const gs: THREE.Group[] = [];
    for (const c of cast) { const g = buildCharacter(c.pose, c.m.style, env); W.chars.add(g); gs.push(g); }
    // Grandpa on the boy's shoulder (day)
    if (!night && gs[0]) { const sh = jointW(W, gs[0], "shoulderL" as keyof Joints) ?? jointW(W, gs[0], "neck" as keyof Joints); if (sh) { P.vest.visible = true; P.vest.position.copy(sh).add(new THREE.Vector3(0.0, 0.03, 0.05)); P.vest.rotation.set(0, 0.2, 0.15); P.vest.set({ fold: 2.4, squeeze: 0.45, t }); } }
    const lit = W.Fm.lamps.filter((l) => l.light.intensity > 0.6).sort((a, b) => b.light.intensity - a.light.intensity);
    const lampsW = lit.map((l) => ({ p: l.light.getWorldPosition(new THREE.Vector3()), strength: Math.min(1, l.light.intensity / 6) }));
    const toLamp = (k: number, space: (v: THREE.Vector3) => THREE.Vector3): Lamp[] => lampsW.map(({ p, strength }) => { const q = space(p.clone()); return { pos: [q.x, q.y, q.z] as V3, color: "#ffc986", strength: 0.6 * strength, reach: 3.2 * k }; });
    const day = { color: "#fff0d8", ambient: "#d8d6e6" }, nite = { color: "#c9cdf0", ambient: "#6d7298" }, n = night;
    const mixC = (a: string, b: string) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), n).getHexString();
    applySiteLight(W.chars, { color: mixC(day.color, nite.color), ambient: mixC(day.ambient, nite.ambient), lamps: n > 0.5 ? toLamp(1 / D_SCALE, (v) => W.chars.worldToLocal(v)) : [] });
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

export const StationScene: React.FC<{ mode?: Mode; captions?: boolean }> = ({ mode = "set", captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#e9dcc6" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 60, near: 0.02, far: 500 }}>
      <Inner mode={mode} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(25,15,10,0.2) 100%)", pointerEvents: "none" }} />
    {mode === "story" && captions && <Caption />}
  </AbsoluteFill>
);
