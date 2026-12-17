// Future sight (pirate) · THE WORLD: a storm at night at sea. The kit's sloop on a heavy swell, a painted storm sky with
// lightning, rain, lanterns, the captain's cabin and the copper chain. Metres.
//   const W = mountWorld(scene, gl);   every frame:  W.float(F);  …camera on the ship…;  W.update(F, cam, flashes);  W.siteLight(W.chars)
// Light from what you can see: a cool moon behind thin storm clouds (key, crisp shadows), the blue sky fill, warm lanterns and
// the cabin windows at the characters' height, and the lightning (a flash light from the bolt's side of the sky).
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { palette, mountLight } from "../../kit/light";
import { inkOutline, INK } from "../../kit/ink";
import { Sea, type Wave } from "../../kit/sea";
import { ropeTime } from "../../kit/rope";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { buildShip, SLOOP } from "./ship";
import { dressDeck, lightningBolt } from "./deck";
import { D_SCALE, LANTERNS, flashAt, type Flash } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
/** a heavy storm swell: the kit's calm groundswell × 2.6, shorter crests */
export const STORM_WAVES: Wave[] = [
  { ang: 0.35, len: 21, amp: 0.5, phase: 0 }, { ang: -0.6, len: 12, amp: 0.32, phase: 1.7 }, { ang: 1.25, len: 7.4, amp: 0.17, phase: 4.1 }, { ang: -1.4, len: 4.6, amp: 0.09, phase: 2.4 },
];
const MOON = new THREE.Vector3(0.55, 0.62, 0.55).normalize();
const SEA_STORM = { near: "#0f3878", far: "#1a4388", crest: "#4f8ed8", sky: "#2c4c98", horizon: "#3b5ca6", foam: "#d4e4ff", stroke: 1.0, sunGlint: 0.55, fog: "#273e7c", fogD: [140, 1300] as [number, number], warm: 0.15 };

/** painted storm sky: slate-blue gradient, heavy rolling clouds lit from behind by the moon, a flash that lights them from the bolt's side */
const stormSky = (scene: THREE.Scene) => {
  const U = { uT: { value: 0 }, uM: { value: MOON.clone() }, uF: { value: 0 }, uFD: { value: new THREE.Vector3(1, 0.2, 0) } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }",
    fragmentShader: `uniform float uT, uF; uniform vec3 uM, uFD; varying vec3 vD;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * ns(p); p *= 2.07; a *= 0.5; } return v; }
      void main(){ vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0);
        vec3 top = vec3(0.05, 0.08, 0.20), mid = vec3(0.13, 0.19, 0.42), low = vec3(0.24, 0.32, 0.58);
        vec3 c = mix(low, mid, smoothstep(0.0, 0.2, h)); c = mix(c, top, smoothstep(0.2, 0.85, h));
        vec2 uv = d.xz / max(d.y + 0.16, 0.05) * 1.1 + vec2(uT * 0.035, uT * 0.012);
        float n = fbm(uv * 0.8 + 3.0), n2 = fbm(uv * 2.1 + 9.0);
        float cov = smoothstep(0.36, 0.62, n);                                     // heavy cover with gaps
        float mm = max(dot(d, uM), 0.0), rim = pow(mm, 10.0);
        vec3 cl = mix(vec3(0.09, 0.12, 0.27), vec3(0.20, 0.26, 0.50), smoothstep(0.4, 0.8, n2));   // cloud bodies: dark slate, lighter tops
        cl += vec3(0.55, 0.62, 0.85) * rim * smoothstep(0.45, 0.7, n2) * 0.9;     // silver lining near the moon
        c = mix(c, cl, cov * smoothstep(-0.02, 0.1, d.y));
        c += vec3(0.75, 0.8, 0.95) * pow(mm, 260.0) * (1.0 - cov * 0.75) * 1.4;   // the moon disc peeks through the gaps
        c += vec3(0.25, 0.32, 0.6) * pow(mm, 12.0) * 0.35;                         // moon glow
        float fd = max(dot(d, normalize(uFD)), 0.0);
        c += vec3(0.50, 0.60, 1.0) * uF * (0.2 + 1.0 * pow(fd, 4.0)) * (0.4 + 0.7 * cov);    // the flash lights the clouds from inside
        if (d.y < 0.0) c = low; gl_FragColor = vec4(c, 1.0); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 24), m); s.frustumCulled = false; s.renderOrder = -10; s.userData.noInk = true; scene.add(s);
  return { s, U }; };

/** rain: short streaks in a box around the camera, slanted by the wind; a pure function of the frame */
const rainfall = (scene: THREE.Scene, n = 1800) => {
  const R = rnd(7), base = new Float32Array(n * 4), pos = new Float32Array(n * 6), geo = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) base.set([R(), R(), R(), R()], i * 4);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: "#b9c9f2", transparent: true, opacity: 0.42, depthWrite: false, fog: false });
  const lines = new THREE.LineSegments(geo, mat); lines.frustumCulled = false; lines.userData.noInk = true; scene.add(lines);
  const B = 7, H = 9, V = new THREE.Vector3(-2.2, -9.5, 1.2), len = 0.032;
  return (F: number, cam: THREE.Vector3, flash: number) => { const t = F / 30;
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [base[i * 4], base[i * 4 + 1], base[i * 4 + 2], base[i * 4 + 3]], sp = 0.85 + 0.3 * d;
      const x = a * 2 * B - B + V.x * t * sp, y = ((b * H + V.y * t * sp) % H + H) % H, z = c * 2 * B - B + V.z * t * sp;
      const wx = cam.x + (((x - cam.x) % (2 * B)) + 3 * B) % (2 * B) - B, wz = cam.z + (((z - cam.z) % (2 * B)) + 3 * B) % (2 * B) - B, wy = cam.y - H / 2 + y;
      pos.set([wx, wy, wz, wx - V.x * len * sp, wy - V.y * len * sp, wz - V.z * len * sp], i * 6); }
    geo.attributes.position.needsUpdate = true; mat.opacity = 0.42 + 0.4 * flash; };
};

export type World = ReturnType<typeof mountWorld>;
export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.localClippingEnabled = true;
  scene.background = new THREE.Color("#0f1838"); scene.fog = new THREE.Fog(new THREE.Color("#233a78"), 45, 420);
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); scene.environmentIntensity = 0.16;
  // key: the moon, cool, high on the starboard bow; fill: a deep blue sky over a dark sea
  const light = mountLight(scene, gl, palette("#dfe6ff", "#3e5f9a", "#ffb050"), { sun: [MOON.x, MOON.y, MOON.z], strength: 0.95, fill: 0.36, warm: "#a9bcff", soft: 2.0, skyCol: "#4a68c0", groundCol: "#1c2c62", map: 4096 });
  const flashL = new THREE.DirectionalLight("#d6e2ff", 0); scene.add(flashL, flashL.target);
  const sky = stormSky(scene);
  const root = new THREE.Group(); scene.add(root);
  const sea = new Sea(root, STORM_WAVES); sea.roll = 0.8;
  const ship = buildShip({ ...SLOOP, lanterns: LANTERNS }); root.add(ship.g); ship.sides.forEach((m) => { m.castShadow = false; });
  const deck = dressDeck(ship.deck);
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
  inkOutline(ship.g, { width: 0.02, min: 2.6, max: 6 }); INK.color.set("#0b0e22");
  const rain = rainfall(scene);
  const bolt = lightningBolt(3); bolt.visible = false; scene.add(bolt);
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); ship.deck.add(chars);
  const lamps = [...ship.lanterns, ...deck.lamps];
  lamps.forEach((l) => l.light(1));
  const hullFoam = () => { const a = new THREE.Vector3(-SLOOP.length / 2, 0, 0).applyMatrix4(ship.g.matrixWorld), b = new THREE.Vector3((SLOOP.length / 2) * 0.92, 0, 0).applyMatrix4(ship.g.matrixWorld);
    return { a: [a.x, a.z] as [number, number], b: [b.x, b.z] as [number, number], r: SLOOP.beam * 0.42 }; };
  let flashNow = 0;

  return { root, sea, ship, deck, chars, light, bolt,
    /** 1) the ship rides the swell at frame F (before placing a camera mounted on the ship) */
    float: (F: number) => { const t = 3 + F / 30, f = sea.floatHull(0, 0, 0, SLOOP.length, SLOOP.beam, t);
      ship.g.position.set(0, f.y - 0.05, 0); ship.g.rotation.set(f.rx, 0, f.rz, "YXZ"); root.updateMatrixWorld(true); },
    /** 2) light, sea, sky, rain and lightning for this camera. Returns the flash (0-1) */
    update: (F: number, cam: THREE.PerspectiveCamera, flashes: Flash[]) => {
      const t = 3 + F / 30; scene.userData.camera = cam; light.fit(cam, 24, 12);
      const fk = flashAt(F, flashes); flashNow = fk;
      const cur = flashes.filter((s) => F >= s.f && F - s.f <= 14).pop();
      const az = THREE.MathUtils.degToRad(cur?.az ?? 0), fd = new THREE.Vector3(Math.cos(az), 0.35, Math.sin(az)).normalize();
      sky.U.uT.value = t; sky.U.uF.value = fk; sky.U.uFD.value.copy(fd);
      flashL.intensity = 4 * fk; flashL.position.copy(cam.position).addScaledVector(fd, 100); flashL.target.position.copy(cam.position); flashL.target.updateMatrixWorld();
      sky.s.position.copy(cam.position);
      if (cur && cur.bolt !== false && F - cur.f <= 5 && fk > 0.3) { const D = 140 + 420 * cur.far, H = D * 0.42; bolt.visible = true; bolt.scale.set(H, H, H);
        bolt.position.set(cam.position.x + Math.cos(az) * D, -H * 0.06, cam.position.z + Math.sin(az) * D); bolt.lookAt(cam.position.x, bolt.position.y, cam.position.z); }
      else bolt.visible = false;
      sea.foam = [hullFoam()];
      sea.update(t, cam, { ...SEA_STORM, crest: fk > 0.2 ? "#9cc4ff" : SEA_STORM.crest, sun: MOON, sunCol: new THREE.Color("#c8d4ff") });
      ship.update(t, MOON, new THREE.Color("#a9bcff"), cam); ropeTime.value = t;
      lamps.forEach((l, i) => l.light(0.94 + 0.06 * Math.sin(t * 9 + i * 2.1)));     // only flames flicker
      rain(F, cam.position, fk);
      return fk; },
    /** site light on the characters: cool moon colour on the lit side, deep blue in the shade, the 2 nearest warm lamps (in D) */
    siteLight: (group: THREE.Object3D) => {
      const L: Lamp[] = lamps.map((l) => { const p = group.worldToLocal(l.getWorldPosition(new THREE.Vector3()));
        return { pos: [p.x, p.y, p.z] as [number, number, number], color: "#ffb050", strength: 1.3, reach: 4 / D_SCALE, d: p.length() }; })
        .sort((a, b) => a.d - b.d).slice(0, 2).map(({ d: _d, ...q }) => q);
      const c = new THREE.Color("#c4d0f6").lerp(new THREE.Color("#ffffff"), flashNow * 0.6);
      applySiteLight(group, { color: `#${c.getHexString()}`, ambient: "#6c7cbc", lamps: L }); },
  };
};
