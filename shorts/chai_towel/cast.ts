// Chai towel short · THE CAST: data (styles and resting faces). Kit humans (2D cards that always face the camera); invented designs.
// Rule (references/character_sheet.md): 2-4 big saturated shapes per character; the archetype comes from the hair or clothes; at most one mark.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skinShade: [0.88, 0.86, 0.95] as [number, number, number] };
export interface CastMember { id: string; style: Style3; face: Face }

/** the BOY: a sky-blue shirt with white buttons, messy black hair; Grandpa (the old vest) rides on his shoulder */
export const BOY: CastMember = {
  id: "boy",
  style: { ...BASE, skin: "#C98E62", width: 0.88, size: 0.84, hat: null, hair: { color: "#1d1716", theta: 0.62, spikes: 9, amp: 0.1, vol: 0.03 },
    clothes: [{ t: "plain", color: "#3E9BE0" }, { t: "buttons", ang: 0, s0: 0.25, s1: 0.85, n: 3, r: 0.035, color: "#FFFFFF" }, { t: "band", s0: 0.0, s1: 0.07, color: "#2F7FC0" }] },
  face: { eyes: "moon", lid: 0.55, mouth: "smile", brows: { ang: 0.06, height: 0.02 }, eyesY: 0.03 },
};

/** the OWNER: round, a cream kurta under a brown sleeveless jacket with gold buttons, a big moustache, slicked hair */
export const OWNER: CastMember = {
  id: "owner",
  style: { ...BASE, skin: "#B9784E", width: 1.32, size: 1.0, hat: null, hair: { color: "#231c1b", theta: 0.48, spikes: 0, amp: 0.02, vol: 0.02 }, mark: { t: "mustache" },
    clothes: [{ t: "plain", color: "#8A4F2C" }, { t: "open", s0: 0.0, s1: 1.25, a0: 0.16, a1: 0.22, inner: "#F4EBD3" }, { t: "buttons", ang: 0.3, s0: 0.3, s1: 0.85, n: 3, r: 0.035, color: "#F2C230" }] },
  face: { eyes: "moon", lid: 0.45, mouth: "smirk", mouthTilt: -0.08, brows: { ang: -0.1, height: 0.01 }, eyesY: 0.035 },
};

/** the GUARD: a black coat with brass buttons over white trousers' colour band, grey hair; whistle and green flag are props */
export const GUARD: CastMember = {
  id: "guard",
  style: { ...BASE, skin: "#A86F48", width: 1.02, size: 0.98, hat: null, hair: { color: "#cfcbc6", theta: 0.6, spikes: 5, amp: 0.05, vol: 0.02 },
    clothes: [{ t: "plain", color: "#1E2433" }, { t: "buttons", ang: 0, s0: 0.2, s1: 0.95, n: 4, r: 0.035, color: "#E8B83A" }, { t: "band", s0: 0.0, s1: 0.1, color: "#F2EFE6" }] },
  face: { eyes: "moon", lid: 0.4, mouth: "line", brows: { ang: -0.05, height: 0.0 }, eyesY: 0.03 },
};

/** PASSENGERS: six looks, each a bright saturated block (saree pallu = a sash tail; checked shirt = stripes) */
export const PASSENGERS: CastMember[] = [
  { id: "p0", style: { ...BASE, skin: "#C8875A", width: 1.0, size: 0.96, hat: null, hair: { color: "#1b1515", theta: 1.05, vol: 0.03 }, ponytail: { color: "#1b1515", band: "#E8423A", az: Math.PI, length: 0.6 },
      clothes: [{ t: "plain", color: "#E0407A" }, { t: "tail", ang: 0.5, s0: 0.1, s1: 1.2, width: 0.32, color: "#F6C23A" }] }, face: { eyes: "line", mouth: "line", brows: { ang: 0.05, height: 0.02 }, eyesY: 0.03 } },
  { id: "p1", style: { ...BASE, skin: "#9C6440", width: 1.06, size: 1.02, hat: null, hair: { color: "#2a201c", theta: 0.55, spikes: 6, amp: 0.06 },
      clothes: [{ t: "stripes", a: "#2E8B57", b: "#EAF2E4" }] }, face: { eyes: "line", mouth: "wavy", brows: { ang: 0.1, height: 0.03 }, eyesY: 0.03 } },
  { id: "p2", style: { ...BASE, skin: "#D9A06F", width: 0.9, size: 0.9, hat: null, hair: { color: "#151212", theta: 0.7, spikes: 10, amp: 0.12, vol: 0.03 },
      clothes: [{ t: "plain", color: "#F2B12A" }, { t: "band", s0: 0.45, s1: 0.55, color: "#2B2A30" }] }, face: { eyes: "moon", lid: 0.7, mouth: "o", eyesY: 0.03 } },
  { id: "p3", style: { ...BASE, skin: "#B07448", width: 1.12, size: 0.98, hat: null, hair: { color: "#e8e5e0", theta: 0.4, spikes: 4, amp: 0.04 },
      clothes: [{ t: "plain", color: "#F3F0E6" }, { t: "tail", ang: -0.6, s0: 0.3, s1: 1.2, width: 0.28, color: "#8E5BC8" }] }, face: { eyes: "line", mouth: "smirk", brows: { ang: 0.15, height: 0.03 }, eyesY: 0.04 } },
  { id: "p4", style: { ...BASE, skin: "#8A5534", width: 0.96, size: 0.95, hat: null, hair: { color: "#1b1515", theta: 1.1, vol: 0.03, fall: { phi: 0.6, width: 0.9, length: 0.3 } },
      clothes: [{ t: "plain", color: "#2F6FD6" }, { t: "tail", ang: 0.4, s0: 0.0, s1: 1.2, width: 0.3, color: "#E8423A" }] }, face: { eyes: "line", mouth: "line", eyesY: 0.03 } },
  { id: "p5", style: { ...BASE, skin: "#C58A5C", width: 1.18, size: 1.04, hat: null, hair: { color: "#2a201c", theta: 0.45, spikes: 3, amp: 0.03 }, mark: { t: "mustache" },
      clothes: [{ t: "plain", color: "#D8432F" }, { t: "buttons", ang: 0, s0: 0.25, s1: 0.85, n: 3, r: 0.035, color: "#F6E7C8" }] }, face: { eyes: "line", mouth: "wavy", eyesY: 0.03 } },
];
