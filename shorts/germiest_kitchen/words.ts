// Germiest kitchen · WORD TIMES: every beat, cut and caption looks up its word here, so when the voice changes everything moves with it.
// Now: ESTIMATED times (estimate_words.py → words_est.json). Once voice_en.mp3 exists:
//   python audio/voice_prep.py take_en.wav --out voice_en.wav --lang en --words-out shorts/germiest_kitchen/words_en.json
// and change the import below to "./words_en.json" (same format: [{ w, a, b }] in seconds).
import SRC from "./words_est.json";
import type { Word } from "../../kit/character/motion";
import { FPS } from "./layout";

export const ESTIMATED = true;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** every word of the voice, in frames (f0 = first frame of the word, f1 = its last) */
export const WORDS: (Word & { raw: string; i: number })[] = (SRC as { w: string; a: number; b: number }[]).map((x, i) => ({ t: x.w.replace(/^"|"$/g, ""), raw: x.w, i, f0: Math.round(x.a * FPS), f1: Math.round(x.b * FPS) }));
const KEYS = WORDS.map((w) => norm(w.raw));

/** index of the first word of the n-th (1-based) occurrence of a phrase ("one minute", "the chef") */
export function wordAt(phrase: string, n = 1): number {
  const p = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = 0, k = 0; i + p.length <= KEYS.length; i++) if (p.every((q, j) => KEYS[i + j] === q) && ++k === n) return i;
  throw new Error(`words.ts: "${phrase}" #${n} is not in the voice`);
}
/** frame where a phrase starts / ends */
export const cue = (phrase: string, n = 1) => WORDS[wordAt(phrase, n)].f0;
export const cueEnd = (phrase: string, n = 1) => { const p = phrase.split(/\s+/).filter(Boolean).length; return WORDS[wordAt(phrase, n) + p - 1].f1; };
/** the sentences, as word ranges (a sentence ends on . ? !) */
export const SENTENCES: { i0: number; i1: number; f0: number; f1: number }[] = (() => {
  const out = [], n = WORDS.length; let s = 0;
  for (let i = 0; i < n; i++) if (/[.?!]"?$/.test(WORDS[i].raw) || i === n - 1) { out.push({ i0: s, i1: i, f0: WORDS[s].f0, f1: WORDS[i].f1 }); s = i + 1; }
  return out; })();
/** start frame of sentence k (1-based, as in the production sheet) */
export const S = (k: number) => SENTENCES[k - 1].f0;
export const VOICE_END = WORDS[WORDS.length - 1].f1;
/** the words of a quoted line (the chef's "Waste of electricity"), for talk() */
export const lineWords = (phrase: string) => { const i = wordAt(phrase), n = phrase.split(/\s+/).length; return WORDS.slice(i, i + n); };
