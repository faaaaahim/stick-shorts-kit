"""Chai towel short · put the SCRIPT's words on the voice's clock.
faster-whisper hears the take and gives times, but its spelling and splitting can differ from the script ("bone dry",
"find", "Kitchen Nova's"). The timeline looks words up by the script's text and splits sentences on its punctuation, so
this aligns the two word lists (difflib on letters-only keys) and writes the script's words with whisper's times.
Script words whisper missed take times shared out between their timed neighbours; every word is listed in the report.
  python align_words.py voice_takes/words_take1.json --text voice_en.txt --out words_en.json
"""
import argparse
import difflib
import json
import re

ap = argparse.ArgumentParser()
ap.add_argument("whisper")
ap.add_argument("--text", required=True)
ap.add_argument("--out", required=True)
a = ap.parse_args()

key = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
script = open(a.text).read().split()
heard = json.load(open(a.whisper))
# whisper may join or split hyphenated words: split its words on hyphens/spaces, sharing the time by letters
hw = []
for x in heard:
    parts = [p for p in re.split(r"[\s\-]+", x["w"]) if key(p)]
    L = sum(len(key(p)) for p in parts) or 1
    t = x["a"]
    for p in parts:
        d = (x["b"] - x["a"]) * len(key(p)) / L
        hw.append({"k": key(p), "a": t, "b": t + d})
        t += d
sw = []  # script tokens, also split on hyphens, remembering which script word they belong to
for i, w in enumerate(script):
    for p in [p for p in re.split(r"-", w) if key(p)]:
        sw.append({"k": key(p), "i": i})

sm = difflib.SequenceMatcher(None, [x["k"] for x in sw], [x["k"] for x in hw], autojunk=False)
times = [None] * len(sw)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1):
            times[i1 + k] = (hw[j1 + k]["a"], hw[j1 + k]["b"])
    elif tag == "replace":  # n script tokens heard as m words: spread the heard span over them
        A, B = hw[j1]["a"], hw[j2 - 1]["b"]
        for k in range(i2 - i1):
            times[i1 + k] = (A + (B - A) * k / (i2 - i1), A + (B - A) * (k + 1) / (i2 - i1))
missing = [sw[k]["k"] for k in range(len(sw)) if times[k] is None]
# fill gaps between timed neighbours
k = 0
while k < len(sw):
    if times[k] is None:
        e = k
        while e < len(sw) and times[e] is None:
            e += 1
        A = times[k - 1][1] if k > 0 else 0.0
        B = times[e][0] if e < len(sw) else A + 0.3 * (e - k)
        for q in range(k, e):
            times[q] = (A + (B - A) * (q - k) / (e - k), A + (B - A) * (q - k + 1) / (e - k))
        k = e
    k += 1

out = []
for i, w in enumerate(script):
    ts = [times[k] for k in range(len(sw)) if sw[k]["i"] == i]
    out.append({"w": w, "a": round(ts[0][0], 3), "b": round(ts[-1][1], 3)})
json.dump(out, open(a.out, "w"), indent=0)
print(f"{len(out)} script words, {len(hw)} heard words, {len(missing)} script tokens not heard: {missing}")
print(f"voice: {out[0]['a']:.2f} s .. {out[-1]['b']:.2f} s")
for i, w in enumerate(script):
    if re.search(r"[.?!]\"?$", w) or i == 0:
        nxt = out[i + 1] if i + 1 < len(out) else None
        if i == 0:
            print(f"  s1 starts {out[0]['a']:.2f}s f{round(out[0]['a'] * 30)}")
        if nxt:
            print(f"  next sentence starts {nxt['a']:.2f}s f{round(nxt['a'] * 30)}  ({nxt['w']})")
