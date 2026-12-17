// Christmas turkey · THE WORLD: the yard set + blue-hour light + falling snow. Metres.
//   const W = mountWorld(scene, gl);   every frame:  W.update(F, cam)
// Light from what you can see: a cool moon high on the right (the key, crisp shadows), the blue sky over the snow (fill),
// and warm practicals at the characters' height: the porch lamp, the windows, the shed bulb, the string lights.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { palette, mountLight } from "../../kit/light";
import { inkOutline, INK } from "../../kit/ink";
import { buildYard } from "./yard";
import { D_SCALE } from "./layout";

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

/** painted blue-hour sky: deep blue overhead, a warm afterglow band low behind the house, stars and a moon */
const duskSky = (scene: THREE.Scene, moonDir: THREE.Vector3) => {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uM: { value: moonDir } },
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }",
    fragmentShader: `uniform vec3 uM; varying vec3 vD;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0);
        vec3 top = vec3(0.10, 0.16, 0.38), mid = vec3(0.24, 0.36, 0.66), low = vec3(0.55, 0.62, 0.82);
        vec3 c = mix(low, mid, smoothstep(0.0, 0.18, h)); c = mix(c, top, smoothstep(0.18, 0.75, h));
        float back = smoothstep(0.2, -0.9, d.z);                                   // the afterglow sits behind the house (-z)
        c = mix(c, vec3(0.98, 0.68, 0.50), back * (1.0 - smoothstep(0.0, 0.13, h)) * 0.85);
        c = mix(c, vec3(0.86, 0.62, 0.72), back * smoothstep(0.03, 0.1, h) * (1.0 - smoothstep(0.1, 0.24, h)) * 0.35);
        vec2 g = floor(vec2(atan(d.x, d.z) * 180.0, asin(d.y) * 180.0)); float s = hs(g);
        c += vec3(1.0, 0.97, 0.9) * step(0.996, s) * smoothstep(0.12, 0.4, h) * (0.6 + 0.4 * hs(g + 3.0));
        float mm = dot(d, normalize(uM)); c = mix(c, vec3(1.0, 0.98, 0.9) * 1.6, smoothstep(0.99975, 0.99985, mm)); c += vec3(0.5, 0.6, 0.9) * pow(max(mm, 0.0), 300.0) * 0.6;
        if (d.y < 0.0) c = low; gl_FragColor = vec4(c, 1.0); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), m); s.frustumCulled = false; s.renderOrder = -10; s.userData.noInk = true; scene.add(s); return s; };

/** falling snow: flakes in a box around the camera, a pure function of the frame */
const snowfall = (scene: THREE.Scene, n = 900) => {
  const R = rnd(11), base = new Float32Array(n * 4), pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) base.set([R(), R(), R(), R()], i * 4);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const tex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.035, map: tex, transparent: true, depthWrite: false, color: "#ffffff", opacity: 0.95, sizeAttenuation: true }));
  pts.frustumCulled = false; pts.userData.noInk = true; scene.add(pts);
  const B = 9, H = 6;
  return (F: number, cam: THREE.Vector3) => { const t = F / 30;
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [base[i * 4], base[i * 4 + 1], base[i * 4 + 2], base[i * 4 + 3]];
      const y = ((b * H - t * (0.45 + 0.35 * d)) % H + H) % H, x = a * 2 * B - B + 0.15 * Math.sin(t * 1.3 + d * 9), z = c * 2 * B - B + 0.12 * Math.cos(t * 1.1 + a * 7);
      const wx = cam.x + ((x - cam.x) % (2 * B) + 3 * B) % (2 * B) - B, wz = cam.z + ((z - cam.z) % (2 * B) + 3 * B) % (2 * B) - B;
      pos.set([wx, y, wz], i * 3); }
    geo.attributes.position.needsUpdate = true; };
};

export type World = ReturnType<typeof mountWorld>;
export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 0.85;
  scene.background = new THREE.Color("#1a2650");
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); scene.environmentIntensity = 0.12;
  // key: the moon, cool white, high on the right and in front; fill: a strong blue sky over bright snow
  const light = mountLight(scene, gl, palette("#eef2fa", "#3e5f9a", "#ffb050"), { sun: [0.55, 0.9, 0.5], strength: 0.8, fill: 0.5, warm: "#cfdcff", soft: 2.0, skyCol: "#6a86c8", groundCol: "#8fa4cf", map: 4096 });
  duskSky(scene, new THREE.Vector3(0.75, 0.62, -0.25));
  const Y = buildYard(); scene.add(Y.g);
  inkOutline(Y.g, { width: 0.012, min: 1.4, max: 3.5 }); INK.color.set("#26203a");
  const snow = snowfall(scene);
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); scene.add(chars);
  return { Y, light, chars,
    update: (F: number, cam: THREE.PerspectiveCamera) => { const t = F / 30; light.fit(cam, 18, 6); scene.userData.camera = cam; Y.update(t); snow(F, cam.position);
      const qInv = chars.getWorldQuaternion(new THREE.Quaternion()).invert(), k = light.sunDir.clone().applyQuaternion(qInv);
      return { key: [k.x, k.y, k.z] as [number, number, number] }; } };
};
