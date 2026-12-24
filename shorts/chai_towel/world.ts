// Chai towel short · THE WORLD: the station set + its light, by time of day. Metres.
//   const W = mountWorld(scene, gl);   every frame:  W.update(F, cam, night)   (night 0 = a hazy golden morning, 1 = night under the tube lights)
// Morning: a warm low sun from the front right through dusty air (long shadows), a pale blue sky with haze at the horizon.
// Night: a cool moon (key), a deep blue fill, warm and green-white practicals: the stall bulb, the tube lights under the canopy.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { palette, mountLight } from "../../kit/light";
import { inkOutline, INK } from "../../kit/ink";
import { buildStation } from "./station";
import { D_SCALE } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

/** painted sky for both times of day: uN = night (0-1) */
const stationSky = (scene: THREE.Scene, sunDir: THREE.Vector3, moonDir: THREE.Vector3) => {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uS: { value: sunDir }, uM: { value: moonDir }, uN: { value: 0 } },
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }",
    fragmentShader: `uniform vec3 uS; uniform vec3 uM; uniform float uN; varying vec3 vD;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1,0)), f.x), mix(hs(i + vec2(0,1)), hs(i + vec2(1,1)), f.x), f.y); }
      void main(){ vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0);
        // morning
        vec3 dTop = vec3(0.36, 0.60, 0.88), dMid = vec3(0.66, 0.80, 0.93), dLow = vec3(1.0, 0.86, 0.66);
        vec3 day = mix(dLow, dMid, smoothstep(0.0, 0.16, h)); day = mix(day, dTop, smoothstep(0.16, 0.7, h));
        float sd = dot(d, normalize(uS)); day += vec3(1.0, 0.85, 0.6) * pow(max(sd, 0.0), 24.0) * 0.35; day = mix(day, vec3(1.0, 0.97, 0.85) * 1.5, smoothstep(0.9993, 0.9996, sd));
        vec2 q = vec2(atan(-d.x, -d.z) * 2.2, d.y * 7.0); float cl = vn(q * 1.3) * 0.6 + vn(q * 2.9) * 0.3 + vn(q * 6.0) * 0.1;
        float cloud = smoothstep(0.58, 0.72, cl) * smoothstep(0.03, 0.12, h) * (1.0 - smoothstep(0.35, 0.6, h));
        day = mix(day, mix(vec3(1.0), vec3(0.86, 0.9, 0.97), smoothstep(0.62, 0.8, cl)), cloud * 0.9);
        // night
        vec3 nTop = vec3(0.04, 0.06, 0.17), nMid = vec3(0.10, 0.16, 0.36), nLow = vec3(0.22, 0.30, 0.52);
        vec3 night = mix(nLow, nMid, smoothstep(0.0, 0.18, h)); night = mix(night, nTop, smoothstep(0.18, 0.75, h));
        vec2 g = floor(vec2(atan(d.x, d.z) * 180.0, asin(d.y) * 180.0)); float s = hs(g);
        night += vec3(1.0, 0.97, 0.9) * step(0.995, s) * smoothstep(0.08, 0.35, h) * (0.5 + 0.5 * hs(g + 3.0));
        float mm = dot(d, normalize(uM)); night = mix(night, vec3(1.0, 0.98, 0.88) * 1.5, smoothstep(0.99955, 0.9997, mm)); night += vec3(0.45, 0.55, 0.9) * pow(max(mm, 0.0), 120.0) * 0.5;
        night = mix(night, vec3(0.16, 0.2, 0.36), cloud * 0.5);
        vec3 c = mix(day, night, uN); if (d.y < 0.0) c = mix(dLow * 0.9, nLow * 0.8, uN); gl_FragColor = vec4(c, 1.0); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), m); s.frustumCulled = false; s.renderOrder = -10; s.userData.noInk = true; scene.add(s); return m; };

/** moths round the lights: a few warm dots drifting at night near the stall */
const motes = (scene: THREE.Scene, n = 120) => {
  const R = rnd(13), base = new Float32Array(n * 4), pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) base.set([R(), R(), R(), R()], i * 4);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const tex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!, gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const mat = new THREE.PointsMaterial({ size: 0.05, map: tex, transparent: true, depthWrite: false, color: "#ffe27a", opacity: 0, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.userData.noInk = true; scene.add(pts);
  return (F: number, night: number) => { const t = F / 30; mat.opacity = 0.9 * night;
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [base[i * 4], base[i * 4 + 1], base[i * 4 + 2], base[i * 4 + 3]];
      pos.set([-3 + a * 6 + 0.3 * Math.sin(t * 0.7 + d * 9), 0.3 + b * 1.8 + 0.15 * Math.sin(t * 1.1 + a * 7), -6 + c * 9 + 0.3 * Math.cos(t * 0.6 + b * 5)], i * 3);
      geo.attributes.position.needsUpdate = true; } }; };

export type World = ReturnType<typeof mountWorld>;
export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping;
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); scene.environmentIntensity = 0.15;
  const SUN = new THREE.Vector3(0.62, 0.62, 0.48).normalize(), MOON = new THREE.Vector3(0.55, 0.85, 0.25).normalize();
  const light = mountLight(scene, gl, palette("#fff4e2", "#5f7fb0", "#d23b2e"), { sun: [SUN.x, SUN.y, SUN.z], strength: 2.4, fill: 0.9, warm: "#ffe0b0", soft: 2.0, skyCol: "#9cc6f2", groundCol: "#c8b48e", map: 4096 });
  const sky = stationSky(scene, SUN, new THREE.Vector3(-0.3, 0.42, -0.86).normalize());
  scene.fog = new THREE.Fog(new THREE.Color("#e9dcc6"), 22, 120);
  const Fm = buildStation(); scene.add(Fm.g);
  inkOutline(Fm.g, { width: 0.012, min: 1.4, max: 3.5 });
  const mo = motes(scene);
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); scene.add(chars);
  const birds = new THREE.Group(); scene.add(birds);
  const props = new THREE.Group(); scene.add(props);
  const cDay = { sun: new THREE.Color("#ffe0b0"), sky: new THREE.Color("#9cc6f2"), gnd: new THREE.Color("#c8b48e"), fog: new THREE.Color("#e9dcc6"), ink: new THREE.Color("#2e1a10") };
  const cNight = { sun: new THREE.Color("#b9cbff"), sky: new THREE.Color("#3d5a9a"), gnd: new THREE.Color("#23304c"), fog: new THREE.Color("#1c2a52"), ink: new THREE.Color("#141226") };
  let night = 0;
  return { Fm, light, chars, birds, props, get night() { return night; },
    update: (F: number, cam: THREE.PerspectiveCamera, n: number) => { const t = F / 30; night = n;
      light.move(n > 0.5 ? MOON : SUN);
      light.sun.color.copy(cDay.sun).lerp(cNight.sun, n); light.sun.intensity = 2.4 + (0.6 - 2.4) * n;
      light.sky.color.copy(cDay.sky).lerp(cNight.sky, n); light.sky.groundColor.copy(cDay.gnd).lerp(cNight.gnd, n); light.sky.intensity = 0.9 + (0.55 - 0.9) * n;
      (scene.fog as THREE.Fog).color.copy(cDay.fog).lerp(cNight.fog, n); scene.background = (scene.fog as THREE.Fog).color;
      INK.color.copy(cDay.ink).lerp(cNight.ink, n); gl.toneMappingExposure = 0.92 - 0.04 * n;
      sky.uniforms.uN.value = n;
      light.fit(cam, 18, 6); scene.userData.camera = cam; Fm.update(t, n); mo(F, n);
      const qInv = chars.getWorldQuaternion(new THREE.Quaternion()).invert(), k = light.sunDir.clone().applyQuaternion(qInv);
      return { key: [k.x, k.y, k.z] as [number, number, number], sunW: [light.sunDir.x, light.sunDir.y, light.sunDir.z] as [number, number, number] }; } };
};
