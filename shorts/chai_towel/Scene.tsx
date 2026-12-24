// Chai towel short · the station with its light and life; the set stills, or the story with its cast and props.
//   npx remotion studio shorts/chai_towel/index.ts
// Order inside every frame: camera → light and set with that camera → props → the characters (pure functions of the frame).
import React, { useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, staticFile } from "remotion";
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
import { kettle, stove, stream, glassTray, chaiGlass, tower, sheet, bin, cloth, wave, puddle, bucket, knHolder, loadWrap, spoutOf, smallPot, whistle, flag, paperRoll, KN, KN_ARM, KN_FWD } from "./props";
import { explainer } from "./explain";
import * as ST from "./story";
import { train } from "./train";
import { WORDS } from "./words";
const wrapUrl = staticFile("chai_towel/kitchenova_wrap.jpg");   // public/chai_towel (a copy of ref/kitchenova_wrap.jpg)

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
  const pot = smallPot(); P.add(pot); const wh = whistle(); P.add(wh); const fl = flag(); P.add(fl);
  const halves = [0, 1].map(() => { const r = paperRoll(TOWER.r * 1.15, TOWER.h * 0.62); P.add(r); return r; });
  inkOutline(P, { width: 0.008, min: 1.2, max: 3 });
  // after the outline (they change shape every frame): cloths, the wave, the stream, puddles, sheets, steam
  const vest = cloth("vest"); P.add(vest); const bam = cloth("bamboo"); P.add(bam);
  const wv = wave(); P.add(wv); const sm = stream(); P.add(sm.g); const pd = puddle(4); P.add(pd);
  const sh = sheet(); P.add(sh); const glass = chaiGlass(); P.add(glass);
  const kSteam = steam({ at: [KETTLE.at[0], KETTLE.at[1] + 0.52, KETTLE.at[2]], rate: 3, rise: 0.5, size: 0.14, life: 2.2, opacity: 0.4, seed: 3 }); P.add(kSteam.g);
  const rag = cloth("rag"); P.add(rag); const pd2 = puddle(7); P.add(pd2);
  const X = explainer(); W.props.add(X);
  return { P, st, ket, tw, tray, b, kn, bk, tr, vest, bam, wv, sm, pd, sh, glass, kSteam, pot, wh, fl, halves, rag, pd2, X };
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

type Who = "boy" | "owner" | "guard" | "x";
/** the story's props that do not hang on a hand (pure functions of F) */
const storyProps = (F: number, P: Props3) => {
  const t = F / 30, v3 = (p: V3) => new THREE.Vector3(...p);
  P.st.set(t, 1); P.kn.roll.refresh();
  const tip = ST.kettleTip(F), ka = ST.kettleAt(tip); P.ket.position.set(...ka.at); P.ket.rotation.set(ka.rotX, ka.yaw, 0, "YXZ");
  P.kSteam.g.visible = tip < 0.25 && ST.nightAt(F) < 0.5; P.kSteam.update(t);
  const pr = ST.pourAt(F); if (pr.on) { const sp = spoutOf(P.ket); P.sm.set(sp.p, sp.d.clone().multiplyScalar(1.7), pr.age, true, pr.cut, 0.004); } else P.sm.set(new THREE.Vector3(), new THREE.Vector3(), 0, false);
  const pu = ST.puddleAt(F); P.pd.position.set(...pu.at); P.pd.set(pu.r);
  const wv = ST.waveAt(F); if (wv.show) P.wv.set({ ...wv, t }); else P.wv.visible = false;
  ST.rollsAt(F).forEach((r, i) => { const roll = P.tw.rolls[i]; if (!roll) return; roll.visible = r.show; roll.position.set(r.at[0] - TOWER.at[0], r.at[1] - TOWER.at[1], r.at[2] - TOWER.at[2]); roll.rotation.set(0, 0, r.rot); roll.set(r.melt, r.soak); });
  P.b.set(ST.binFill(F)); P.tr.set(ST.trainAt(F)); P.X.set(F, ST.XB);
  // the bucket: by the stall; at the night wash; by the flood in S19
  const night7 = F >= ST.B.s7 && F < ST.B.s8, s19 = F >= ST.B.s19 && F < ST.B.s20;
  if (night7) { P.bk.position.set(...ST.BUCKET_7); P.bk.set(0.6, 0); } else if (s19) { P.bk.position.set(...ST.BUCKET_19); P.bk.set(0.15 + 0.5 * ramp01(F, ST.B.wrings, ST.B.soaks2), 1); } else { P.bk.position.set(-1.85, 0, -1.4); P.bk.set(0.6, 0); }
  // the morning sheets (S8): a spill on the counter, a sheet wiped, balled and thrown into the bin
  P.sh.visible = false; P.pd2.set(0);
  if (F >= ST.B.s8 - 10 && F < ST.B.s9) { const sx = [...ST.SHEETS].reverse().find((x) => F >= x.f - 10) ?? ST.SHEETS[0], q = F - sx.f;
    P.pd2.position.set(-0.25, STALL.top + 0.004, -0.55); P.pd2.set(q < 6 ? 0.09 * Math.min(1, (q + 10) / 6) : 0.09 * (1 - ramp01(q, 6, 16)));
    if (q >= 20 && q < 25) { const u = (q - 20) / 5, a = v3([-1.3, 1.25, -0.35]), b = v3([BIN.at[0], BIN.at[1] + BIN.h + 0.1, BIN.at[2]]), p = a.clone().lerp(b, u); p.y += 0.25 * Math.sin(Math.PI * u);
      P.sh.visible = true; P.sh.position.copy(p); P.sh.rotation.set(0, 0, 0); P.sh.set(1, 0.6); } }
  // the rag (S3) falling into the bin after "museum"
  P.rag.visible = false;
  P.glass.visible = false; P.pot.visible = false; P.wh.visible = false; P.fl.visible = false; P.halves.forEach((h) => (h.visible = false)); P.bam.visible = false; P.vest.visible = false;
  P.kn.roll.visible = ST.rollHung(F); if (ST.rollHung(F)) P.kn.roll.position.set(KN_ARM, -0.03 - KN.h, KN_FWD);
  P.tray.visible = !(F >= ST.B.tips && F < ST.B.s19);
};
const ramp01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));
/** the props held by a character, placed on the built joints */
const attachProps = (F: number, P: Props3, W: World, built: { who: Who; g: THREE.Group }[]) => {
  const t = F / 30, find = (w: Who) => built.find((b) => b.who === w)?.g, J = (w: Who, n: keyof Joints) => { const g = find(w); return g ? jointW(W, g, n) : null; };
  // GRANDPA
  const vs = ST.vestAt(F);
  if (vs.mode === "shoulder") { const sh = J("boy", "shoulderL"); if (sh) { P.vest.visible = true; P.vest.position.copy(sh).add(new THREE.Vector3(0, 0.03, 0.05)); P.vest.rotation.set(0, 0.2, 0.15); P.vest.set({ fold: 2.4, squeeze: 0.45, t }); } }
  else if (vs.mode === "hand") { const hd = J("boy", vs.hand === "R" ? "handR" : "handL"); if (hd) { P.vest.visible = true; P.vest.position.copy(hd); P.vest.rotation.set(0, 0, 0); P.vest.set({ ball: vs.ball, twist: vs.twist, soak: vs.soak, wash: vs.wash, fold: vs.fold ?? 0, t }); } }
  else { P.vest.visible = true; P.vest.position.set(...vs.at); P.vest.rotation.set(...vs.rot); P.vest.set({ fold: vs.fold, wave: vs.wave, soak: vs.soak, wash: vs.wash, t }); }
  // the boy's small pot and glass (the long pour)
  const pp = ST.pourPot(F), hR = J("boy", "handR"), hL = J("boy", "handL");
  if (pp.show && hR && hL) { P.pot.visible = true; P.pot.position.copy(hR); P.pot.rotation.set(0, Math.PI, pp.pour ? -0.75 : -0.1); P.glass.visible = true; P.glass.position.copy(hL).add(new THREE.Vector3(0, -0.04, 0)); P.glass.set(0.3 + 0.5 * pp.hi);
    if (pp.pour && !ST.pourAt(F).on) { P.pot.updateMatrixWorld(); const lip = P.pot.localToWorld(P.pot.lip.clone()), top = P.glass.position.y + 0.07, dy = Math.max(0.05, lip.y - top), T = Math.sqrt((2 * dy) / 9.8);
      P.sm.set(lip, new THREE.Vector3((P.glass.position.x - lip.x) / T, 0, (P.glass.position.z - lip.z) / T), 0.7, true, 1e9, top); } }
  // the owner: the rag (S3), the soggy roll (S14), the Kitchenova roll and bamboo sheet (S21)
  const oR = J("owner", "handR"), oL = J("owner", "handL");
  if (F >= ST.B.s3 && F < ST.B.s4 && oR) { const fall = ramp01(F, ST.B.museum - 2, ST.B.museum + 6);
    if (fall <= 0) { P.rag.visible = true; P.rag.position.copy(oR); P.rag.rotation.set(0, 0.3, 0); P.rag.set({ wave: 0.6, t, squeeze: 0.2 }); }
    else if (fall < 1) { const top = new THREE.Vector3(BIN.at[0], BIN.at[1] + BIN.h + 0.25, BIN.at[2]); P.rag.visible = true; P.rag.position.set(BIN.at[0], mix(1.0, top.y - 0.15, fall * fall), BIN.at[2]); P.rag.rotation.set(0, 0.3, 0.4 * fall); P.rag.set({ wave: 1, t, ball: 0.4 * fall }); } }
  if (F >= ST.B.s14 && F < ST.B.s15 && oR && oL) { const sag = ramp01(F, ST.B.s14 + 10, ST.B.apart + 4);
    [oR, oL].forEach((hd, i) => { const r = P.halves[i], s = i === 0 ? 1 : -1; r.visible = true; r.position.copy(hd).add(new THREE.Vector3(0, -TOWER.r * 0.5, 0)); r.rotation.set(0, 0, s * (Math.PI / 2 + 0.9 * sag)); r.set(0.03 + 0.15 * sag, 0.45); }); }
  if (ST.rollInHand(F) && oR) { P.kn.roll.visible = true; P.kn.roll.position.copy(oR).sub(new THREE.Vector3(...ROLL.at)).add(new THREE.Vector3(0, -KN.h / 2, 0)); }
  const bm = ST.bambooAt(F);
  if (bm.show && oR && oL) { P.bam.visible = true;
    if (bm.mode === "hand") { P.bam.position.copy(oR); P.bam.rotation.set(0, 0.35, 0); P.bam.set({ twist: bm.twist, soak: 0.12, t }); }
    else { P.bam.position.copy(oR).add(oL).multiplyScalar(0.5); P.bam.rotation.set(0, 0.35, 0); P.bam.set({ twist: bm.twist, soak: 0.1, wave: 0.3, t }); } }
  // the guard's whistle and flag
  const gk = ST.guardKit(F), gR = J("guard", "handR"), gL = J("guard", "handL");
  if (gk.show && gR && gL) { P.wh.visible = true; P.wh.position.copy(gR); P.wh.rotation.set(0, 0, 0); P.fl.visible = true; P.fl.position.copy(gL); P.fl.rotation.set(0, 0.4, 0); P.fl.set(t); }
};
const mix = (a: number, b: number, u: number) => a + (b - a) * u;

/** world point (metres) of a joint of a character built in W.chars */
export const jointW = (W: World, g: THREE.Group, name: keyof Joints): THREE.Vector3 | null => { const jt = g.userData.joints as Joints; if (!jt || !jt[name]) return null;
  const v = (jt[name] as THREE.Vector3).clone(); return g.localToWorld(v); };

const Inner: React.FC<{ mode: Mode }> = ({ mode }) => {
  const F = useCurrentFrame();
  const [handle] = useState(() => delayRender("kitchenova wrap"));
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const P = useMemo(() => mountProps(W), [W]);
  useMemo(() => { loadWrap(wrapUrl).then(() => { P.kn.roll.refresh(); requestAnimationFrame(() => { gl.render(scene, camera); continueRender(handle); }); }); }, [P, handle, gl, scene, camera]);   // the canvas draws only on a new frame: draw again once the label is in
  const story = mode === "story";
  const night = story ? ST.nightAt(F) : mode === "set2" ? 1 : 0;
  const s: Shot = story ? ST.shotAt(F).shot : setCam(F, mode === "set2" ? 1 : mode === "set3" ? 2 : 0);
  cam.position.set(...s.pos); cam.up.set(...(s.up ?? [0, 1, 0])); cam.lookAt(new THREE.Vector3(...s.target)); cam.fov = s.fov; cam.near = 0.02; cam.far = 500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e = W.update(F, cam, night);
  const t = F / 30;
  let cast: { who: Who; m: CastMember; pose: Pose3 }[];
  if (story) { storyProps(F, P);
    const b = ST.boyPose(F), o = ST.ownerPose(F); cast = [];
    if (b) cast.push({ who: "boy", m: BOY, pose: b }); if (o) cast.push({ who: "owner", m: OWNER, pose: o });
    for (const x of ST.extrasAt(F)) cast.push({ who: x.m === GUARD ? "guard" : "x", m: x.m, pose: x.pose });
  } else { cast = setPoses(night > 0).map((c, i) => ({ who: i === 0 ? "boy" : i === 1 ? "owner" : "x", ...c }));
  // set dressing for the stills
  P.st.set(t, 1); P.kSteam.update(t); P.kn.roll.refresh();
  P.tr.set(night ? 99 : -16.5); P.b.set(night ? 0.18 : 0.08); P.bk.set(0.6, 0);
  P.tw.rolls.forEach((r) => r.set(0)); P.wv.visible = false; P.sm.set(new THREE.Vector3(), new THREE.Vector3(), 0, false); P.pd.set(0); P.sh.visible = false; P.glass.visible = false; P.bam.visible = false;
  if (night) { P.vest.visible = true; P.vest.position.set(-0.55, LINE_Y, STALL.z1 + 0.03); P.vest.set({ wave: 0.4, t, wash: 0.6 }); } else P.vest.visible = false;
  P.pot.visible = P.wh.visible = P.fl.visible = P.rag.visible = false; P.halves.forEach((h) => (h.visible = false)); P.pd2.set(0); P.X.visible = false; }
  const camD = W.chars.worldToLocal(cam.position.clone());
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: e.key, shadow: "#2c2d3e", shadowStrength: 0.5, shadowLength: 1.3 };
  useLayoutEffect(() => {
    const gs: THREE.Group[] = [];
    for (const c of cast) { const g = buildCharacter(c.pose, c.m.style, env); W.chars.add(g); gs.push(g); }
    W.chars.updateMatrixWorld(true);
    if (story) attachProps(F, P, W, cast.map((c, i) => ({ who: c.who, g: gs[i] })));
    // Grandpa on the boy's shoulder (day)
    else if (!night && gs[0]) { const sh = jointW(W, gs[0], "shoulderL" as keyof Joints) ?? jointW(W, gs[0], "neck" as keyof Joints); if (sh) { P.vest.visible = true; P.vest.position.copy(sh).add(new THREE.Vector3(0.0, 0.03, 0.05)); P.vest.rotation.set(0, 0.2, 0.15); P.vest.set({ fold: 2.4, squeeze: 0.45, t }); } }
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
