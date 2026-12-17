// Future sight (pirate) · LAYOUT: where things are and when, as plain numbers (no three.js, no browser).
// The scene and the checkers read the same numbers. Metres on the DECK (x = towards the bow, y = up from the planks,
// z = to starboard); the ship rides the sea, so everything on deck (props, characters, most cameras) is deck-local.
// Characters work in D: 1 D = D_SCALE m.

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
/** the prepared voice (62.67 s) */
export const FRAMES = 1880;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
type V3 = [number, number, number];

// ---------- the ship (the kit's 15 m sloop: stern at x = -7.5, bow at x = +7.5) ----------
/** the mast (deck x/z) and its radius at the deck */
export const MAST_AT: [number, number] = [-0.75, 0], MAST_R = 0.17;
/** the captain's cabin aft: a deckhouse (x0..x1, half width, height); its door faces the bow (+x), centred on z = 0 */
export const CABIN = { x0: -6.35, x1: -4.35, hw: 1.25, h: 2.05, door: { w: 0.8, h: 1.65 } };
/** the ship's wheel on its post, in front of the cabin; the wheel faces aft (the helmsman stands at x < WHEEL.x) */
export const WHEEL = { at: [-3.55, 0] as [number, number], hub: 1.05, r: 0.46 };
/** THE HERO OBJECT: the copper storm chain, coiled flat at the foot of the mast (centre, outer radius, turns) */
export const CHAIN = { at: [-0.15, 0.62] as [number, number], R: 0.3, turns: 4, link: 0.045 };
/** deck barrels (centre of the base, height) and crates (centre, size, sign) */
export const BARRELS: { at: [number, number]; h: number; tint: string; sign?: string }[] = [
  { at: [2.35, -1.35], h: 0.9, tint: "#cc8c40", sign: "WATER" }, { at: [2.95, -0.85], h: 0.72, tint: "#b97a38" }, { at: [-2.75, 1.5], h: 0.85, tint: "#c7843c" },
];
export const CRATES: { at: [number, number]; s: [number, number, number]; ry: number; sign: string[] }[] = [
  { at: [2.45, 1.55], s: [0.7, 0.55, 0.6], ry: 0.35, sign: ["RUM"] },
  { at: [-2.15, -1.55], s: [0.8, 0.6, 0.62], ry: -0.15, sign: ["POWDER", "KEEP DRY"] },
];
/** lanterns: hung from davits on the rail (|z| > 0.5) or posts; [x, y, z] in ship space (y from the waterline, deck at 1.25) */
export const LANTERNS: V3[] = [[-2.6, 1.75, 2.05], [1.4, 1.75, -2.15], [3.35, 1.75, 2.0]];

// ---------- the storm: lightning flashes as a pure function of the frame ----------
/** a flash = { f: frame of the strike, dir: the bolt's direction on the horizon (deg, 0 = bow, 90 = starboard), far: 0 = overhead … 1 = horizon } */
export type Flash = { f: number; az: number; far: number; bolt?: boolean };
/** brightness of the sky and the flash light at frame F (0-1): a sharp double flicker, then a fast decay */
export const flashAt = (F: number, flashes: Flash[]) => {
  let k = 0; for (const s of flashes) { const d = F - s.f; if (d < 0 || d > 14) continue;
    const v = d < 1 ? 1 : d < 3 ? 0.45 : d < 4 ? 0.85 : Math.exp(-(d - 4) / 2.5) * 0.6; k = Math.max(k, v); }
  return k; };
/** the set still's flashes (stop 3): one far bolt astern to port, one nearer astern to starboard */
export const SET_FLASHES: Flash[] = [{ f: 96, az: 196, far: 0.8 }, { f: 228, az: 160, far: 0.5 }];

// ---------- the camera ----------
export type Shot = { pos: V3; target: V3; fov: number; roll: number };
const lerp3 = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as V3;
/** the set still (stop 3), deck-local: view 0 = from the starboard bow quarter aft over the deck (mast, chain, cabin, wheel);
 *  view 1 = from the cabin door forward and up the mast into the storm */
export const setCam = (F: number, view = 0): Shot => {
  const k = Math.min(1, Math.max(0, F / 299)), e = k * (1.2 - 0.2 * k);
  if (view === 1) return { pos: lerp3([-3.0, 1.15, -1.3], [-2.85, 1.15, -1.25], e), target: lerp3([1.4, 3.2, 0.5], [1.45, 3.3, 0.5], e), fov: 84, roll: 0 };
  return { pos: lerp3([4.6, 1.75, 1.55], [4.4, 1.72, 1.45], e), target: lerp3([-2.8, 1.05, -0.35], [-2.9, 1.05, -0.4], e), fov: 82, roll: 0 };
};
