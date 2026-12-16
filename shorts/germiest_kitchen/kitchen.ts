// Germiest kitchen · THE SET: a small restaurant kitchen at night. Metres; floor y = 0, back wall z = ROOM.back.
//   const K = buildKitchen();  root.add(K.g);  every frame:  K.update(t)
// Corners (each dressed for the camera): A dish station + hero microwave · B prep island · stove · C swinging door · pantry shelf · left wall.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood } from "../../kit/painted_wood";
import { ROOM, TOP, DISH, SHELF, MICRO, PREP, STOVE, DOOR, WINDOW, RAIL, SPRINKLERS } from "./layout";
import { mt, STEEL, STEEL_DARK, glow, tileMat, letterSign, signMat, microwave, steam, plate, pot, hangingPan, hangingLadle, chickenBoard, knife, type Microwave } from "./props";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
type V3 = [number, number, number];

export type Kitchen = { g: THREE.Group; micro: Microwave; lamps: THREE.PointLight[]; update: (t: number) => void; anchors: Record<string, THREE.Vector3>; /** the swinging door's angle (rad, + = into the kitchen) */ setSwing: (a: number) => void };

export const buildKitchen = (): Kitchen => {
  const g = new THREE.Group(), A = new Builder(), R = rnd(17), { left: XL, right: XR, back: ZB, front: ZF, ceiling: YC, tileTop: YT } = ROOM;
  const updaters: ((t: number) => void)[] = []; let swing = 0;

  // ---------------- shell: quarry-tile floor, subway tiles to YT, mint paint above, ceiling tiles ----------------
  const floorM = tileMat({ base: "#ece3d0", alt: "#557894", grout: "#c9c0b0", tw: 0.3, th: 0.3, metres: 1.2, variation: 0.06, rough: 0.55, seed: 2 });
  const subway = tileMat({ base: "#f3f0e8", grout: "#c9c3b6", tw: 0.15, th: 0.075, metres: 0.6, brick: true, variation: 0.03, rough: 0.3, seed: 4 });
  const paint = mt("#93c6b6", 0.15), ceilM = tileMat({ base: "#f1ece1", grout: "#b9b2a6", tw: 0.6, th: 0.6, metres: 1.2, variation: 0.02, rough: 0.85, seed: 6 });
  const S = new Builder();   // the shell casts no shadow (the key light comes from above, through the ceiling)
  const plane = (m: THREE.Material, w: number, h: number, p: V3, r: V3) => S.put(new THREE.PlaneGeometry(w, h), m, p, r);
  plane(floorM, XR - XL, ZF - ZB, [(XL + XR) / 2, 0, (ZB + ZF) / 2], [-Math.PI / 2, 0, 0]);
  plane(ceilM, XR - XL, ZF - ZB, [(XL + XR) / 2, YC, (ZB + ZF) / 2], [Math.PI / 2, 0, 0]);
  // back wall (facing +z) and left wall (facing +x): tiles below, paint above
  plane(subway, XR - XL, YT, [(XL + XR) / 2, YT / 2, ZB], [0, 0, 0]); plane(paint, XR - XL, YC - YT, [(XL + XR) / 2, (YT + YC) / 2, ZB], [0, 0, 0]);
  plane(subway, ZF - ZB, YT, [XL, YT / 2, (ZB + ZF) / 2], [0, Math.PI / 2, 0]); plane(paint, ZF - ZB, YC - YT, [XL, (YT + YC) / 2, (ZB + ZF) / 2], [0, Math.PI / 2, 0]);
  // right wall (facing −x) with the door opening
  for (const [z0, z1] of [[ZB, DOOR.z0], [DOOR.z1, ZF]]) { plane(subway, z1 - z0, YT, [XR, YT / 2, (z0 + z1) / 2], [0, -Math.PI / 2, 0]); plane(paint, z1 - z0, YC - YT, [XR, (YT + YC) / 2, (z0 + z1) / 2], [0, -Math.PI / 2, 0]); }
  plane(paint, DOOR.z1 - DOOR.z0, YC - DOOR.h, [XR, (DOOR.h + YC) / 2, (DOOR.z0 + DOOR.z1) / 2], [0, -Math.PI / 2, 0]);
  // cove skirting (dark red) and a tile cap rail where the tiles stop
  const skirt = mt("#8e2f24", 0.4), cap = mt("#2f6f80", 0.5);
  A.box(XR - XL, 0.1, 0.03, skirt, (XL + XR) / 2, 0.05, ZB + 0.015, 0.01); A.box(0.03, 0.1, ZF - ZB, skirt, XL + 0.015, 0.05, (ZB + ZF) / 2, 0.01);
  A.box(XR - XL, 0.035, 0.025, cap, (XL + XR) / 2, YT, ZB + 0.012, 0.01); A.box(0.025, 0.035, ZF - ZB, cap, XL + 0.012, YT, (ZB + ZF) / 2, 0.01);
  for (const [z0, z1] of [[ZB, DOOR.z0], [DOOR.z1, ZF]]) { A.box(0.03, 0.1, z1 - z0, skirt, XR - 0.015, 0.05, (z0 + z1) / 2, 0.01); A.box(0.025, 0.035, z1 - z0, cap, XR - 0.012, YT, (z0 + z1) / 2, 0.01); }
  // floor drain and a dark blue rubber mat in front of the sink
  A.cyl(0.1, 0.012, STEEL(), 2.2, 0.006, 0.4, [0, 0, 0], 24); for (let i = -2; i <= 2; i++) A.box(0.012, 0.004, 0.15, mt("#2a2d33"), 2.2 + i * 0.03, 0.0125, 0.4, 0);
  { const mat = mt("#24345a", 0.1); A.box(2.2, 0.018, 0.62, mat, (DISH.x0 + DISH.x1) / 2, 0.009, ZB + DISH.depth + 0.36, 0.008);
    for (let i = 0; i < 26; i++) for (let j = 0; j < 7; j++) A.cyl(0.018, 0.004, mt("#3a4d7c"), (DISH.x0 + DISH.x1) / 2 - 1.04 + i * 0.083, 0.02, ZB + DISH.depth + 0.1 + j * 0.087, [0, 0, 0], 8); }

  // ---------------- A. DISH STATION: teal base cabinets, steel worktop with two basins, gooseneck tap, drying rack ----------------
  const zc = ZB + DISH.depth / 2, zf = ZB + DISH.depth, teal = mt("#2f86a0", 0.45), kick = mt("#1f2a33", 0.3);
  A.box(DISH.x1 - DISH.x0, TOP - 0.14, DISH.depth - 0.04, teal, (DISH.x0 + DISH.x1) / 2, (TOP - 0.14) / 2 + 0.1, zc - 0.02, 0.02);
  A.box(DISH.x1 - DISH.x0 - 0.04, 0.1, 0.02, kick, (DISH.x0 + DISH.x1) / 2, 0.05, zf - 0.07, 0.005);
  { const n = 4, dw = (DISH.x1 - DISH.x0) / n; for (let i = 0; i < n; i++) { const x = DISH.x0 + dw * (i + 0.5);
    A.box(dw - 0.03, TOP - 0.2, 0.02, mt("#3595b0", 0.5), x, (TOP - 0.2) / 2 + 0.12, zf - 0.035, 0.015); A.box(0.18, 0.02, 0.03, STEEL(), x, TOP - 0.17, zf - 0.015, 0.008); } }
  // worktop: slabs around the two basin holes
  { const th = 0.04, y = TOP - th / 2, bw = DISH.basin.w, bd = DISH.basin.d, bz0 = zc - bd / 2, bz1 = zc + bd / 2, xs = DISH.basins;
    const seg = (x0: number, x1: number, z0: number, z1: number) => A.box(x1 - x0, th, z1 - z0, STEEL(), (x0 + x1) / 2, y, (z0 + z1) / 2, 0.006);
    let x = DISH.x0; for (const bx of xs) { seg(x, bx - bw / 2, ZB, zf); seg(bx - bw / 2, bx + bw / 2, ZB, bz0); seg(bx - bw / 2, bx + bw / 2, bz1, zf); x = bx + bw / 2; } seg(x, DISH.x1, ZB, zf);
    A.box(DISH.x1 - DISH.x0, 0.03, 0.05, STEEL(), (DISH.x0 + DISH.x1) / 2, TOP - 0.02, zf - 0.005, 0.012);            // rolled front edge
    A.box(DISH.x1 - DISH.x0, 0.16, 0.02, STEEL(), (DISH.x0 + DISH.x1) / 2, TOP + 0.08, ZB + 0.01, 0.006);             // splash upstand
    for (const bx of xs) { const d = DISH.basin.deep, yb = TOP - d;    // basin: four walls and a bottom (steel)
      A.box(bw, 0.01, bd, STEEL_DARK(), bx, yb, zc, 0); for (const s of [-1, 1]) { A.box(0.01, d, bd, STEEL(), bx + s * bw / 2, yb + d / 2, zc, 0); A.box(bw, d, 0.01, STEEL(), bx, yb + d / 2, zc + s * bd / 2, 0); } } }
  // soapy water in both basins (with bubbles); dirty plates soaking in the right one
  for (const bx of DISH.basins) { const yW = TOP - 0.11; const water = new THREE.Mesh(new THREE.PlaneGeometry(DISH.basin.w - 0.012, DISH.basin.d - 0.012), new THREE.MeshStandardMaterial({ color: "#8fd0e6", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.82 }));
    water.rotation.x = -Math.PI / 2; water.position.set(bx, yW, zc); water.userData.noInk = true; g.add(water);
    for (let i = 0; i < 46; i++) A.ball(0.012 + 0.028 * R(), mt("#ffffff", 0.9), bx + (R() - 0.5) * (DISH.basin.w - 0.08), yW + 0.006, zc + (R() - 0.5) * (DISH.basin.d - 0.08), [1, 0.55, 1]);
    const cols = ["#d8432f", "#2f86a0", "#f2b53a", "#3aa05a"]; if (bx === DISH.basins[1]) for (let i = 0; i < 5; i++) plate(A, cols[i % 4], 0.12, [DISH.basins[1] + 0.02 * Math.sin(i * 2), TOP - DISH.basin.deep + 0.012 + i * 0.016, zc + 0.02 * Math.cos(i * 3)], [0.05 * (R() - 0.5), 0, 0.05 * (R() - 0.5)]); }
  // gooseneck tap between the basins, with red and blue handles; a drop falls from the spout every 1.6 s
  const tapX = (DISH.basins[0] + DISH.basins[1]) / 2, spout = new THREE.Vector3(tapX, TOP + 0.33, zc - 0.02);
  { const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(tapX, TOP, ZB + 0.1), new THREE.Vector3(tapX, TOP + 0.3, ZB + 0.1), new THREE.Vector3(tapX, TOP + 0.45, zc - 0.12), new THREE.Vector3(tapX, TOP + 0.4, zc - 0.03), spout]);
    A.put(new THREE.TubeGeometry(curve, 40, 0.016, 10, false), STEEL()); A.cyl(0.035, 0.05, STEEL(), tapX, TOP + 0.025, ZB + 0.1, [0, 0, 0], 16);
    for (const [s, c] of [[-1, "#d8432f"], [1, "#2f6fd0"]] as const) { A.cyl(0.012, 0.06, STEEL(), tapX + s * 0.09, TOP + 0.06, ZB + 0.11, [0, 0, 0], 8); A.box(0.07, 0.016, 0.022, mt(c, 0.6), tapX + s * 0.09, TOP + 0.095, ZB + 0.11, 0.007); }
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), new THREE.MeshStandardMaterial({ color: "#bfe8ff", roughness: 0.05, transparent: true, opacity: 0.85 })); drop.userData.noInk = true; g.add(drop);
    updaters.push((t) => { const u = (t % 1.6) / 1.6, fall = Math.max(0, (u - 0.7) / 0.3); drop.scale.setScalar(Math.min(1, u / 0.7) * 1 + 0.001); drop.position.set(spout.x, spout.y - 0.012 - 0.22 * fall * fall, spout.z); drop.visible = u < 0.98; }); }
  // drying rack with colourful plates (left end); the sponges are story props (story.ts)
  { const x0 = DISH.x0 + 0.08, w = 0.42, y = TOP; for (const z of [zc - 0.14, zc + 0.14]) A.cyl(0.006, w, STEEL(), x0 + w / 2, y + 0.04, z, [0, 0, Math.PI / 2], 6);
    for (let i = 0; i <= 8; i++) for (const z of [zc - 0.14, zc + 0.14]) A.cyl(0.004, 0.12, STEEL(), x0 + i * w / 8, y + 0.08, z, [0, 0, 0], 6);
    const cols = ["#f2b53a", "#d8432f", "#2f86a0", "#3aa05a", "#e2687a", "#f2b53a"]; cols.forEach((c, i) => plate(A, c, 0.115, [x0 + 0.04 + i * 0.065, y + 0.125, zc], [0, 0, Math.PI / 2 - 0.12]));
  }
  // towel rail on the cabinet front with a striped towel (the Kitchenova towel takes its place in the last shot)
  { const y = TOP - 0.1, z = zf + 0.03; A.cyl(0.009, 0.6, STEEL(), DISH.x1 - 0.55, y, z, [0, 0, Math.PI / 2], 10); for (const s of [-1, 1]) A.cyl(0.008, 0.035, STEEL(), DISH.x1 - 0.55 + s * 0.28, y, z - 0.017, [Math.PI / 2, 0, 0], 8);
    // the KITCHENOVA bamboo towel (sentence 20; it hangs here from f0 so the loop cut matches): natural bamboo weave with a kraft paper band.
    // The band carries the brand name and the product name only: no claims (RULES.md 2). Placeholder look until the brand's own pack arrives.
    const tw = signMat(360, 504, (c, W, H) => { c.fillStyle = "#ece2c8"; c.fillRect(0, 0, W, H);
      c.fillStyle = "rgba(170,150,105,0.35)"; for (let x = 0; x < W; x += 6) c.fillRect(x, 0, 2, H); for (let y = 0; y < H; y += 9) c.fillRect(0, y, W, 1.5);
      c.fillStyle = "#7f9a5a"; for (const y0 of [0.06, 0.09, 0.91, 0.94]) c.fillRect(0, y0 * H, W, 0.012 * H);
      const b0 = 0.36 * H, bh = 0.27 * H; c.fillStyle = "#b8884e"; c.fillRect(0, b0, W, bh); c.fillStyle = "rgba(90,60,30,0.25)"; c.fillRect(0, b0, W, 5); c.fillRect(0, b0 + bh - 5, W, 5);
      c.fillStyle = "#1f4d36"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = '900 50px "Arial Black", Arial'; c.fillText("KITCHENOVA", W / 2, b0 + bh * 0.4, W * 0.9);
      c.font = '700 30px Arial'; c.fillText("bamboo towel", W / 2, b0 + bh * 0.74); }, 0.05);
    for (const [dz, dy] of [[0.012, 0], [-0.012, 0.0]]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.42), tw); pl.position.set(DISH.x1 - 0.55, y - 0.2 + dy, z + dz); pl.material.side = THREE.DoubleSide; pl.castShadow = true; g.add(pl); } }
  // shelf over the sink on two brackets: bowls, the green dish soap, a stack of clean plates, glasses and jars
  { const sy = SHELF.y, sz = ZB + SHELF.depth / 2;
    A.cyl(0.04, 0.2, mt("#3ab45a", 0.7), -2.2, sy + 0.1, sz, [0, 0, 0], 16); A.cyl(0.013, 0.045, mt("#f4f1ea", 0.6), -2.2, sy + 0.222, sz, [0, 0, 0], 8);
    for (let i = 0; i < 7; i++) A.cyl(0.11, 0.012, mt(i % 3 === 2 ? "#2f86a0" : "#f6f2ea", 0.7), -1.85, sy + 0.008 + i * 0.016, sz + 0.02, [0, 0, 0], 28, 0.13); A.box(SHELF.x1 - SHELF.x0, 0.03, SHELF.depth, STEEL(), (SHELF.x0 + SHELF.x1) / 2, sy - 0.015, sz, 0.008);
    for (const x of [SHELF.x0 + 0.15, SHELF.x1 - 0.15]) { A.box(0.02, 0.22, 0.02, STEEL_DARK(), x, sy - 0.14, ZB + 0.012, 0.004); A.box(0.02, 0.02, SHELF.depth - 0.05, STEEL_DARK(), x, sy - 0.05, sz - 0.02, 0.004); }
    for (let i = 0; i < 4; i++) A.cyl(0.11 - i * 0.012, 0.05, mt("#eef2f6", 0.9, 0.4), SHELF.x0 + 0.22, sy + 0.025 + i * 0.038, sz, [0, 0, 0], 24, 0.13 - i * 0.012);
    for (let i = 0; i < 3; i++) A.cyl(0.03, 0.1, new THREE.MeshStandardMaterial({ color: "#d6f0f4", roughness: 0.1, transparent: true, opacity: 0.6 }), SHELF.x1 - 0.45 + i * 0.075, sy + 0.05, sz + 0.06, [0, 0, 0], 14);
    const jars = ["#e8b63a", "#d8432f", "#3aa05a", "#8a5ac8"]; jars.forEach((c, i) => { A.cyl(0.032, 0.11, new THREE.MeshStandardMaterial({ color: "#e6f2f2", roughness: 0.15, transparent: true, opacity: 0.55 }), SHELF.x1 - 0.42 + i * 0.075, sy + 0.055, sz - 0.1, [0, 0, 0], 14);
      A.cyl(0.026, 0.07, mt(c, 0.3), SHELF.x1 - 0.42 + i * 0.075, sy + 0.035, sz - 0.1, [0, 0, 0], 14); A.cyl(0.034, 0.018, mt("#2b2d33", 0.5), SHELF.x1 - 0.42 + i * 0.075, sy + 0.119, sz - 0.1, [0, 0, 0], 14); }); }
  // upper shelf over the sink (dense corner): stock pots, stacked bowls, a paper-towel roll, a spray bottle and a little radio with a blinking light
  { const y = 2.02, d = 0.36, zs = ZB + d / 2, x0 = SHELF.x0 - 0.3, x1 = SHELF.x1 + 0.25; A.box(x1 - x0, 0.03, d, STEEL(), (x0 + x1) / 2, y - 0.015, zs, 0.008);
    for (const x of [x0 + 0.12, x1 - 0.12]) A.box(0.02, 0.02, d - 0.05, STEEL_DARK(), x, y - 0.05, zs - 0.02, 0.004);
    pot(A, "#c9d0d8", 0.15, 0.24, [x0 + 0.22, y, zs], 0); pot(A, "#d9733a", 0.12, 0.16, [x0 + 0.55, y, zs], 0);
    const bc = ["#2f86a0", "#f2b53a", "#d8432f", "#3aa05a"]; bc.forEach((c, i) => A.cyl(0.1 - i * 0.004, 0.045, mt(c, 0.6), x0 + 0.88, y + 0.022 + i * 0.04, zs, [0, 0, 0], 24, 0.12 - i * 0.004));
    A.cyl(0.055, 0.24, mt("#fbf8f1", 0.2), x0 + 1.15, y + 0.12, zs, [0, 0, 0], 20); A.cyl(0.015, 0.26, mt("#c9a46a"), x0 + 1.15, y + 0.12, zs, [0, 0, 0], 8);
    A.cyl(0.04, 0.16, mt("#2f6fd0", 0.7), x0 + 1.38, y + 0.08, zs, [0, 0, 0], 14); A.box(0.03, 0.05, 0.06, mt("#f4f1ea", 0.6), x0 + 1.38, y + 0.19, zs + 0.02, 0.01);
    A.box(0.26, 0.15, 0.1, mt("#d8432f", 0.6), x1 - 0.3, y + 0.075, zs, 0.02); A.cyl(0.04, 0.012, mt("#2b2d33"), x1 - 0.36, y + 0.08, zs + 0.052, [Math.PI / 2, 0, 0], 16);
    A.cyl(0.004, 0.25, STEEL(), x1 - 0.2, y + 0.27, zs, [0, 0, -0.3], 6);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), glow("#6dff9a", 2)); led.position.set(x1 - 0.22, y + 0.11, zs + 0.052); g.add(led);
    updaters.push((t) => { led.visible = Math.floor(t * 2) % 2 === 0; }); }
  const micro = microwave(MICRO.w, MICRO.h, MICRO.d); micro.position.set(...MICRO.at); g.add(micro);
  // WASH YOUR HANDS sign over the shelf; a fluorescent light panel on the ceiling over the sink
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), letterSign(["WASH YOUR", "HANDS"], { bg: "#ffffff", fg: "#1f5fae", px: 74 })); s.position.set(-2.05, 2.55, ZB + 0.006); g.add(s);
    A.box(1.3, 0.06, 0.32, mt("#e8e8e4", 0.4), -2.05, YC - 0.03, zc + 0.15, 0.01); A.box(1.24, 0.01, 0.26, glow("#fff7e6", 1.4), -2.05, YC - 0.065, zc + 0.15, 0); }

  // ---------------- pantry shelf under the window: cans, jars, flour bin, oil; magnetic knife strip ----------------
  { const x0 = DISH.x1 + 0.05, x1 = STOVE.x0 - 0.06, d = 0.42, zs = ZB + d / 2; for (const x of [x0 + 0.02, x1 - 0.02]) for (const z of [ZB + 0.03, ZB + d - 0.03]) A.cyl(0.014, 1.6, STEEL(), x, 0.8, z, [0, 0, 0], 8);
    const levels = [0.18, 0.62, 1.06, 1.5]; for (const y of levels) A.box(x1 - x0, 0.02, d, STEEL(), (x0 + x1) / 2, y, zs, 0.005);
    const cans = ["#d8432f", "#f2b53a", "#3aa05a", "#2f86a0", "#e2687a", "#f08a2a"];
    for (const [li, y] of levels.entries()) { if (li === 0) { A.box(0.42, 0.36, 0.34, mt("#f4efe4", 0.3), x0 + 0.3, y + 0.19, zs, 0.04); A.box(0.3, 0.5, 0.3, mt("#2f86a0", 0.4), x1 - 0.3, y + 0.26, zs, 0.06); continue; }
      let x = x0 + 0.08; while (x < x1 - 0.08) { const k = Math.floor(R() * 4), c = cans[Math.floor(R() * cans.length)];
        if (k === 0) { A.cyl(0.045, 0.12, mt("#c7ccd2", 0.8, 0.5), x, y + 0.07, zs + 0.06, [0, 0, 0], 16); A.cyl(0.0455, 0.07, mt(c, 0.4), x, y + 0.07, zs + 0.06, [0, 0, 0], 16); x += 0.11; }
        else if (k === 1) { A.cyl(0.04, 0.22, new THREE.MeshStandardMaterial({ color: c === "#3aa05a" ? "#c8a832" : "#e8c860", roughness: 0.1, transparent: true, opacity: 0.8 }), x, y + 0.12, zs - 0.05, [0, 0, 0], 14); A.cyl(0.012, 0.05, mt("#2b2d33"), x, y + 0.255, zs - 0.05, [0, 0, 0], 8); x += 0.1; }
        else if (k === 2) { A.box(0.16, 0.2 + 0.08 * R(), 0.12, mt(c, 0.2), x + 0.04, y + 0.11, zs, 0.015); x += 0.2; }
        else { A.cyl(0.05, 0.1, new THREE.MeshStandardMaterial({ color: "#e6f2f2", roughness: 0.15, transparent: true, opacity: 0.55 }), x, y + 0.06, zs + 0.05, [0, 0, 0], 14); A.cyl(0.042, 0.06, mt(c, 0.3), x, y + 0.04, zs + 0.05, [0, 0, 0], 14); x += 0.12; } } }
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), letterSign(["FLOUR"], { bg: "#f4efe4", fg: "#8e2f24", w: 384, h: 144, px: 88, round: 10, e: 0.3 })); fl.position.set(x0 + 0.3, levels[0] + 0.22, zs + 0.171); g.add(fl);
    A.box(0.8, 0.04, 0.015, mt("#1e1f24", 0.6), (x0 + x1) / 2, 1.78, ZB + 0.008, 0.006);
    for (let i = 0; i < 6; i++) { const x = (x0 + x1) / 2 - 0.3 + i * 0.12, L = 0.18 + 0.06 * (i % 3); A.box(0.03 + 0.01 * (i % 2), L, 0.004, STEEL(), x, 1.76 - L / 2 - 0.05, ZB + 0.018, 0.002); A.box(0.028, 0.11, 0.022, mt(i % 2 ? "#1e1f24" : "#6a3a22", 0.5), x, 1.8, ZB + 0.02, 0.008); } }
  // night window: frame, mullions and a painted night outside (moon, clouds, a lit window across the street)
  { const w = WINDOW.x1 - WINDOW.x0, h = WINDOW.y1 - WINDOW.y0, cx = (WINDOW.x0 + WINDOW.x1) / 2, cy = (WINDOW.y0 + WINDOW.y1) / 2;
    const night = signMat(512, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#14266e"); gr.addColorStop(1, "#3e6ad0"); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      const mg = c.createRadialGradient(W * 0.72, H * 0.3, 0, W * 0.72, H * 0.3, 70); mg.addColorStop(0, "rgba(255,250,220,1)"); mg.addColorStop(0.3, "rgba(255,250,220,0.9)"); mg.addColorStop(0.32, "rgba(200,215,255,0.35)"); mg.addColorStop(1, "rgba(200,215,255,0)"); c.fillStyle = mg; c.fillRect(0, 0, W, H);
      c.fillStyle = "rgba(30,52,130,0.85)"; for (const [x, y, rx] of [[90, 70, 70], [170, 60, 60], [300, 110, 90]]) { c.beginPath(); c.ellipse(x, y, rx, 22, 0, 0, 7); c.fill(); }
      c.fillStyle = "#0e1a48"; c.fillRect(0, H * 0.72, W, H * 0.28); c.fillRect(W * 0.08, H * 0.55, W * 0.22, H * 0.45); c.fillRect(W * 0.55, H * 0.62, W * 0.3, H * 0.4);
      c.fillStyle = "#ffcf6a"; for (const [x, y] of [[0.13, 0.62], [0.21, 0.62], [0.13, 0.76], [0.62, 0.7], [0.75, 0.82]]) c.fillRect(x * W, y * H, 0.045 * W, 0.07 * H); }, 1.0);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), night); pane.position.set(cx, cy, ZB + 0.004); g.add(pane);
    const fr = mt("#f4f1ea", 0.5); A.box(w + 0.1, 0.05, 0.08, fr, cx, WINDOW.y0 - 0.02, ZB + 0.04, 0.01); A.box(w + 0.1, 0.05, 0.05, fr, cx, WINDOW.y1 + 0.02, ZB + 0.025, 0.01);
    for (const x of [WINDOW.x0 - 0.025, cx, WINDOW.x1 + 0.025]) A.box(0.045, h + 0.06, 0.05, fr, x, cy, ZB + 0.025, 0.01); A.box(w, 0.03, 0.04, fr, cx, cy, ZB + 0.02, 0.008); }

  // ---------------- B. PREP ISLAND: steel table, under-shelf with bowls and a tomato crate; chicken board, knives, the chef's grey sponge ----------------
  { const cx = (PREP.x0 + PREP.x1) / 2, cz = (PREP.z0 + PREP.z1) / 2, w = PREP.x1 - PREP.x0, d = PREP.z1 - PREP.z0;
    A.box(w, 0.04, d, STEEL(), cx, TOP - 0.02, cz, 0.012); A.box(w - 0.06, 0.02, d - 0.06, STEEL(), cx, 0.25, cz, 0.006);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = cx + sx * (w / 2 - 0.05), z = cz + sz * (d / 2 - 0.05); A.cyl(0.02, TOP - 0.04, STEEL(), x, (TOP - 0.04) / 2, z, [0, 0, 0], 10); A.cyl(0.026, 0.03, STEEL_DARK(), x, 0.015, z, [0, 0, 0], 10); }
    for (let i = 0; i < 3; i++) A.cyl(0.16 - i * 0.02, 0.08, mt("#e9eef2", 0.9, 0.5), PREP.x0 + 0.3, 0.3 + i * 0.05, cz, [0, 0, 0], 24, 0.2 - i * 0.02);
    const cr = paintedWood({ base: "#c99a5a", metres: 0.5, width: 0.07, len: 0, nails: false, grain: 0.8 }); A.box(0.5, 0.2, 0.36, cr, PREP.x1 - 0.4, 0.36, cz, 0.01);
    for (let i = 0; i < 16; i++) A.ball(0.04, mt("#e2352a", 0.7), PREP.x1 - 0.6 + (i % 5) * 0.09 + 0.01 * R(), 0.47 + 0.01 * R(), cz - 0.12 + Math.floor(i / 5) * 0.085);
    const cb = chickenBoard(); cb.position.set(cx - 0.25, TOP, cz - 0.05); cb.rotation.y = 0.12; g.add(cb);
    knife(A, [cx + 0.15, TOP, cz + 0.12], -0.4); knife(A, [cx - 0.55, TOP, cz + 0.18], 0.2);
    // lemons in a steel bowl, salt and pepper (the chef's grey sponge is a story prop: story.ts)
    A.cyl(0.1, 0.06, STEEL(), cx + 0.45, TOP + 0.03, cz - 0.12, [0, 0, 0], 24, 0.13); for (let i = 0; i < 5; i++) A.ball(0.04, mt("#f6d23a", 0.6), cx + 0.45 + 0.06 * Math.cos(i * 1.3), TOP + 0.07 + 0.02 * (i % 2), cz - 0.12 + 0.06 * Math.sin(i * 1.3), [1.2, 0.95, 0.95]);
    A.cyl(0.022, 0.08, mt("#f4f1ea", 0.6), cx + 0.75, TOP + 0.04, cz + 0.24, [0, 0, 0], 12); A.cyl(0.022, 0.08, mt("#2b2d33", 0.6), cx + 0.81, TOP + 0.04, cz + 0.24, [0, 0, 0], 12); }   // salt and pepper at the front right (the chef wipes the back edge)
  // pot rail over the island: two rods down from the ceiling, pans and ladles that swing a little (living)
  { A.cyl(0.015, RAIL.x1 - RAIL.x0, STEEL(), (RAIL.x0 + RAIL.x1) / 2, RAIL.y, RAIL.z, [0, 0, Math.PI / 2], 10);
    for (const x of [RAIL.x0 + 0.05, RAIL.x1 - 0.05]) A.cyl(0.01, YC - RAIL.y, STEEL_DARK(), x, (RAIL.y + YC) / 2, RAIL.z, [0, 0, 0], 8);
    const hang = [hangingPan("#2b2d33", 0.13), hangingLadle(), hangingPan("#d9733a", 0.11), hangingLadle(), hangingPan("#2f86a0", 0.12)];
    hang.forEach((h, i) => { const piv = new THREE.Group(); piv.position.set(RAIL.x0 + 0.15 + i * (RAIL.x1 - RAIL.x0 - 0.3) / 4, RAIL.y - 0.02, RAIL.z); piv.add(h); g.add(piv);
      A.put(new THREE.TorusGeometry(0.02, 0.004, 6, 12), STEEL_DARK(), [piv.position.x, RAIL.y - 0.005, RAIL.z], [0, 0, 0]);
      updaters.push((t) => { piv.rotation.z = 0.05 * Math.sin(t * 2.1 + i * 1.3); piv.rotation.x = 0.03 * Math.sin(t * 1.6 + i); }); }); }

  // ---------------- STOVE: steel range with oven window, red knobs, grates, blue flames, two steaming pots; hood with HOT! ----------------
  { const x0 = STOVE.x0, x1 = STOVE.x1, cx = (x0 + x1) / 2, d = STOVE.depth, zc2 = ZB + d / 2, zf2 = ZB + d;
    A.box(x1 - x0, TOP - 0.1, d, STEEL(), cx, (TOP - 0.1) / 2 + 0.1, zc2, 0.015); A.box(x1 - x0 - 0.04, 0.1, d - 0.06, kick, cx, 0.05, zc2 - 0.03, 0.005);
    A.box(x1 - x0, 0.04, d, mt("#2b2d33", 0.5), cx, TOP - 0.02, zc2, 0.01);
    A.box(0.9, 0.42, 0.02, mt("#aab3bd", 0.9, 0.6), cx, 0.42, zf2 + 0.005, 0.012); A.box(0.5, 0.18, 0.01, glow("#ff9a3a", 0.5), cx, 0.45, zf2 + 0.016, 0.008);
    A.cyl(0.015, 0.8, STEEL(), cx, 0.68, zf2 + 0.06, [0, 0, Math.PI / 2], 10); for (const s of [-1, 1]) A.cyl(0.012, 0.05, STEEL(), cx + s * 0.38, 0.68, zf2 + 0.035, [Math.PI / 2, 0, 0], 8);
    for (let i = 0; i < 6; i++) A.cyl(0.03, 0.03, mt("#d8432f", 0.6), x0 + 0.2 + i * 0.2, TOP - 0.12, zf2 + 0.015, [Math.PI / 2, 0, 0], 14);
    const burners: [number, number][] = [[x0 + 0.35, zc2 - 0.15], [x1 - 0.35, zc2 - 0.15], [x0 + 0.35, zc2 + 0.18], [x1 - 0.35, zc2 + 0.18]];
    const iron = mt("#1b1c20", 0.4); for (const [bx, bz] of burners) { for (const r of [0, Math.PI / 2]) A.box(0.3, 0.025, 0.025, iron, bx, TOP + 0.03, bz, 0.005, [0, r, 0]); A.put(new THREE.TorusGeometry(0.14, 0.012, 6, 24), iron, [bx, TOP + 0.03, bz], [Math.PI / 2, 0, 0]); A.cyl(0.05, 0.02, iron, bx, TOP + 0.01, bz, [0, 0, 0], 16); }
    const flameM = new THREE.MeshStandardMaterial({ color: "#5ab8ff", emissive: new THREE.Color("#3a8cff"), emissiveIntensity: 2.2, transparent: true, opacity: 0.85 });
    const flames: THREE.Mesh[] = []; for (const [bx, bz] of burners.slice(0, 2)) for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, f = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.035, 6), flameM);
      f.position.set(bx + 0.055 * Math.cos(a), TOP + 0.035, bz + 0.055 * Math.sin(a)); f.userData.noInk = true; g.add(f); flames.push(f); }
    updaters.push((t) => flames.forEach((f, i) => { f.scale.y = 1 + 0.18 * Math.sin(t * 19 + i * 2.3) + 0.08 * Math.sin(t * 31 + i); }));
    pot(A, "#d8432f", 0.15, 0.2, [burners[0][0], TOP + 0.045, burners[0][1]], -0.18); pot(A, "#c9d0d8", 0.17, 0.28, [burners[1][0], TOP + 0.045, burners[1][1]], 0);
    for (const [i, s] of [steam({ at: [burners[0][0], TOP + 0.3, burners[0][1] + 0.08], rate: 3, rise: 0.75, size: 0.2, seed: 3 }), steam({ at: [burners[1][0], TOP + 0.36, burners[1][1]], rate: 2.5, rise: 0.8, size: 0.24, seed: 8 })].entries()) { g.add(s.g); updaters.push((t) => s.update(t + i * 0.37)); }
    // hood: a steel box tapering into a duct, with a red HOT! plate
    const hy = 1.95; A.put(new THREE.CylinderGeometry(0.42 * Math.SQRT2, 0.8 * Math.SQRT2, 0.42, 4, 1), STEEL(), [cx, hy + 0.21, ZB + 0.45], [0, Math.PI / 4, 0], [1, 1, 0.62]);
    A.box(0.32, YC - hy - 0.42, 0.3, STEEL(), cx, (hy + 0.42 + YC) / 2, ZB + 0.2, 0.01); A.box(1.5, 0.06, 0.86, STEEL_DARK(), cx, hy - 0.03, ZB + 0.45, 0.01);
    const hot = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.15), letterSign(["HOT!"], { bg: "#d8432f", fg: "#ffffff", w: 384, h: 168, px: 120, e: 0.7 })); hot.position.set(cx, hy + 0.2, ZB + 0.45 + 0.5 * 0.62 + 0.005); hot.rotation.x = -0.32; g.add(hot); }

  // ---------------- C. SWINGING DOOR in the right wall: steel frame, blue leaf with a round porthole of warm dining-room light; STAFF ONLY; EXIT; fire extinguisher ----------------
  { const zc3 = (DOOR.z0 + DOOR.z1) / 2, w = DOOR.z1 - DOOR.z0, fr = STEEL();
    for (const z of [DOOR.z0 - 0.03, DOOR.z1 + 0.03]) A.box(0.12, DOOR.h + 0.06, 0.06, fr, XR - 0.04, (DOOR.h + 0.06) / 2, z, 0.01);
    A.box(0.12, 0.06, w + 0.12, fr, XR - 0.04, DOOR.h + 0.03, zc3, 0.01);
    const leaf = new Builder(), lw = w - 0.02; leaf.box(0.045, DOOR.h - 0.02, lw, mt("#2f6fb0", 0.55), 0, (DOOR.h - 0.02) / 2 + 0.01, 0, 0.012);
    leaf.box(0.05, 0.3, lw - 0.04, STEEL(), 0, 0.17, 0, 0.008); leaf.box(0.05, 0.03, 0.22, STEEL(), 0, 1.05, lw / 2 - 0.16, 0.01);
    leaf.put(new THREE.TorusGeometry(0.15, 0.025, 10, 32), STEEL(), [-0.025, 1.55, 0], [0, Math.PI / 2, 0]);
    leaf.cyl(0.15, 0.01, glow("#ffd08a", 1.1), -0.005, 1.55, 0, [0, 0, Math.PI / 2], 32);
    const L = leaf.done(); const piv = new THREE.Group(); piv.position.set(XR - 0.04, 0, DOOR.z0 + 0.005); L.position.set(0, 0, lw / 2); piv.add(L); g.add(piv);   // hinged on the back side: open, it lies along the back and leaves the doorway in view
    updaters.push((t) => { piv.rotation.y = -swing + 0.012 * Math.sin(t * 0.7); });   // the story swings it (setSwing); it settles a hair on its springs (it never freezes dead)
    const staff = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.17), letterSign(["STAFF ONLY"], { bg: "#1f2a33", fg: "#ffd23a", w: 512, h: 180, px: 76, round: 12, e: 0.5 }));
    staff.position.set(-0.026, 1.25, 0); staff.rotation.y = -Math.PI / 2; L.add(staff);
    const exit = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.06), [mt("#e8e8e4"), mt("#e8e8e4"), mt("#e8e8e4"), mt("#e8e8e4"),
      letterSign(["EXIT"], { bg: "#17a34a", fg: "#ffffff", w: 384, h: 170, px: 120, round: 6, e: 1.4 }), mt("#e8e8e4")]); exit.position.set(XR - 0.04, DOOR.h + 0.2, zc3); exit.rotation.y = -Math.PI / 2; g.add(exit);
    const ex = new Builder(); ex.cyl(0.075, 0.42, mt("#d42a1e", 0.75), 0, 0.21, 0, [0, 0, 0], 20); ex.ball(0.075, mt("#d42a1e", 0.75), 0, 0.42, 0, [1, 0.5, 1]);
    ex.box(0.06, 0.07, 0.05, mt("#2b2d33", 0.6), 0, 0.5, 0, 0.01); ex.put(new THREE.TorusGeometry(0.06, 0.012, 6, 16, Math.PI), mt("#1e1f24"), [0.04, 0.38, 0], [0, 0, -Math.PI / 2]);
    const ext = ex.done(); ext.position.set(XR - 0.1, 1.0, DOOR.z1 + 0.35); g.add(ext); A.box(0.03, 0.05, 0.16, STEEL_DARK(), XR - 0.015, 1.05, DOOR.z1 + 0.35, 0.005); }

  // ---------------- left wall: SPECIALS chalkboard, a wall clock, mop bucket and a yellow bin ----------------
  { const cb = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.6), signMat(640, 480, (c, W, H) => { c.fillStyle = "#5a3a22"; c.fillRect(0, 0, W, H); c.fillStyle = "#26342e"; c.fillRect(22, 22, W - 44, H - 44);
      c.fillStyle = "#f4f1ea"; c.textAlign = "center"; c.font = '700 70px "Comic Sans MS", "Arial", sans-serif'; c.fillText("SPECIALS", W / 2, 120);
      c.fillStyle = "#ffd23a"; c.font = '700 92px "Comic Sans MS", "Arial", sans-serif'; c.fillText("CHICKEN", W / 2, 250);
      c.strokeStyle = "#f4f1ea"; c.lineWidth = 6; c.beginPath(); c.ellipse(W / 2 - 40, 360, 60, 40, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(W / 2 + 15, 350); c.lineTo(W / 2 + 90, 330); c.stroke(); c.beginPath(); c.arc(W / 2 + 100, 325, 14, 0, 7); c.stroke(); }, 0.35));
    cb.position.set(XL + 0.006, 1.55, -0.6); cb.rotation.y = Math.PI / 2; g.add(cb);
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40), signMat(256, 256, (c, W) => { c.fillStyle = "#1f2a33"; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.fill(); c.fillStyle = "#fbf8f1"; c.beginPath(); c.arc(W / 2, W / 2, W / 2 - 14, 0, 7); c.fill();
      c.fillStyle = "#1f2a33"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillRect(W / 2 + Math.sin(a) * 96 - 4, W / 2 - Math.cos(a) * 96 - 4, 8, 8); }
      c.strokeStyle = "#1f2a33"; c.lineCap = "round"; c.lineWidth = 10; c.beginPath(); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 - 20, W / 2 - 50); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 + 40, W / 2 - 74); c.stroke(); }, 0.3));
    clock.position.set(XL + 0.012, 2.4, 0.5); clock.rotation.y = Math.PI / 2; g.add(clock);
    A.cyl(0.18, 0.3, mt("#f2c230", 0.6), XL + 0.4, 0.15, 0.9, [0, 0, 0], 20, 0.2); A.cyl(0.17, 0.02, mt("#5a7ab0", 0.1, 0), XL + 0.4, 0.26, 0.9, [0, 0, 0], 20);
    A.cyl(0.013, 1.3, paintedWood({ base: "#c99a5a", metres: 0.5, width: 0.05, len: 0, nails: false }), XL + 0.42, 0.85, 0.88, [0.12, 0, -0.1], 8);
    A.cyl(0.2, 0.62, mt("#f2b53a", 0.5), XL + 0.32, 0.31, 1.6, [0, 0, 0], 20, 0.22); A.cyl(0.235, 0.05, mt("#e0a020", 0.5), XL + 0.32, 0.64, 1.6, [0, 0, 0], 20); }

  // ---------------- ceiling: sprinkler heads, two pendant lamps over the island (the warm key) ----------------
  const brass = mt("#e6eaee", 0.9, 0.6);
  for (const [x, z] of SPRINKLERS) { A.cyl(0.035, 0.012, mt("#f4f1ea", 0.6), x, YC - 0.006, z, [0, 0, 0], 16); A.cyl(0.012, 0.05, brass, x, YC - 0.035, z, [0, 0, 0], 8); A.cyl(0.03, 0.006, brass, x, YC - 0.064, z, [0, 0, 0], 12); A.ball(0.006, mt("#d42a1e", 0.8), x, YC - 0.045, z); }
  const lamps: THREE.PointLight[] = [];
  for (const x of [-0.1, 1.3]) { const y = 2.42, z = 0.1; A.cyl(0.006, YC - y - 0.12, mt("#1e1f24"), x, (y + 0.12 + YC) / 2, z, [0, 0, 0], 6);
    A.cyl(0.04, 0.12, mt("#1f5a46", 0.6), x, y + 0.06, z, [0, 0, 0], 12, 0.03); A.put(new THREE.CylinderGeometry(0.06, 0.22, 0.16, 24, 1, true), mt("#1f5a46", 0.6), [x, y - 0.06, z]);
    A.ball(0.06, glow("#fff2d0", 3), x, y - 0.12, z); const pl = new THREE.PointLight("#ffd9a0", 2.2, 6, 1.6); pl.position.set(x, y - 0.2, z); g.add(pl); lamps.push(pl); }

  // ---------------- the DINING ROOM behind the swinging door (seen only through the doorway): warm walls, a wood floor, a table with a checked cloth, a sconce ----------------
  { const x0 = XR, x1 = XR + 1.8, z0 = DOOR.z0 - 1.2, z1 = DOOR.z1 + 1.2, h = 2.6, wall = mt("#e7b073", 0.2), wood = paintedWood({ base: "#9a6238", metres: 1.2, width: 0.12, len: 0, nails: false, grain: 1 });
    plane(wood, x1 - x0, z1 - z0, [(x0 + x1) / 2, 0.001, (z0 + z1) / 2], [-Math.PI / 2, 0, 0]); plane(mt("#f4e6cc", 0.3), x1 - x0, z1 - z0, [(x0 + x1) / 2, h, (z0 + z1) / 2], [Math.PI / 2, 0, 0]);
    plane(wall, z1 - z0, h, [x1, h / 2, (z0 + z1) / 2], [0, -Math.PI / 2, 0]); plane(wall, x1 - x0, h, [(x0 + x1) / 2, h / 2, z0], [0, 0, 0]); plane(wall, x1 - x0, h, [(x0 + x1) / 2, h / 2, z1], [0, Math.PI, 0]);
    A.box(0.05, 0.5, 0.7, mt("#6a3f24", 0.4), x1 - 0.03, 1.5, (z0 + z1) / 2, 0.01); A.box(0.02, 0.4, 0.6, mt("#3f7f6a", 0.3), x1 - 0.06, 1.5, (z0 + z1) / 2, 0.005);   // a framed green painting
    A.box(0.7, 0.04, 0.7, mt("#d8432f", 0.3), x0 + 1.0, 0.74, DOOR.z0 - 0.2, 0.01); A.cyl(0.04, 0.72, mt("#3a2a20"), x0 + 1.0, 0.36, DOOR.z0 - 0.2, [0, 0, 0], 10);   // a red-cloth table
    A.box(0.04, 0.02, 0.04, glow("#ffd9a0", 1.6), x1 - 0.03, 2.0, DOOR.z1 + 0.2, 0.005);
    const lamp = new THREE.PointLight("#ffcf8a", 1.2, 3.2, 1.6); lamp.position.set(x0 + 1.0, 2.1, (z0 + z1) / 2); g.add(lamp); }
  g.add(A.done(), S.done(false));
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
  const anchors = { spout: spout.clone(), microFront: new THREE.Vector3(MICRO.at[0], MICRO.at[1] + MICRO.h / 2, MICRO.at[2] + MICRO.d / 2) };
  return { g, micro, lamps, anchors, update: (t) => updaters.forEach((u) => u(t)), setSwing: (a) => { swing = a; } };
};
