"""Germiest kitchen · ESTIMATED word times, until the real voice exists.

    python shorts/germiest_kitchen/estimate_words.py            -> shorts/germiest_kitchen/words_est.json

Same format as audio/voice_prep.py's words_<lang>.json: [{"w": word, "a": start_s, "b": end_s}].
Each word gets time in proportion to its syllables, plus a pause after punctuation; the whole read is scaled to TOTAL seconds.
Once voice_en.mp3 is recorded, run audio/voice_prep.py --words-out shorts/germiest_kitchen/words_en.json and words.ts uses it.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
TOTAL = 61.6          # seconds of voice (226 words at ~3.65 words/s plus the pauses)
LEAD = 0.05           # the first word starts almost on f0 (the hook)
PAUSE = {",": 0.16, ":": 0.22, ".": 0.38, "?": 0.42, "!": 0.38}


def syllables(w: str) -> int:
    w = re.sub(r"[^a-z]", "", w.lower())
    if not w:
        return 1
    n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and not w.endswith(("le", "ee")) and n > 1:
        n -= 1
    return max(1, n)


def main() -> None:
    text = open(os.path.join(HERE, "voice_en.txt"), encoding="utf-8").read()
    toks = text.split()
    syl = [syllables(t) + 0.6 for t in toks]          # every word has a fixed part too (consonants, attack)
    gap = [PAUSE.get(t.rstrip('"')[-1:], 0.0) for t in toks]
    gap[-1] = 0.0
    k = (TOTAL - LEAD - sum(gap)) / sum(syl)
    out, t = [], LEAD
    for tok, s, g in zip(toks, syl, gap):
        d = s * k
        out.append({"w": tok, "a": round(t, 3), "b": round(t + d, 3)})
        t += d + g
    with open(os.path.join(HERE, "words_est.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=0, ensure_ascii=False)
    print(f"{len(out)} words, {out[-1]['b']:.2f} s, {k:.3f} s per syllable unit")


if __name__ == "__main__":
    main()
