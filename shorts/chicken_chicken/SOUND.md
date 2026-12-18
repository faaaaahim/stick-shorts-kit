# Sound for "What if a chicken laid a chicken instead of an egg"

All sound is CC0 (public domain, free for commercial use, no credit required). The voice is ElevenLabs (see its licence note below).

- Farm sounds: FSD50K CC0 subset, https://huggingface.co/datasets/Atotti/fsd50k-cc0-Qwen3-Omni-captioned (clip names = FSD50K ids).
  Snippets cut with ffmpeg (start s, length s) into `s/`:
  buk 200335 (8.1, 2.2) · agitated 233103 (0.15, 4.6) · chorus 200330 (0, 4.2) · chorus2 200330 (7.9, 1.1) ·
  fox1/2/3 200336 (3.4, 0.9 / 7.7, 0.75 / 9.75, 0.6) · wings 120107 (0.8, 2.6) · potclank 119864 (0.95, 0.8) ·
  sizzle 341937 (0, 3.6) · boil 415893 (2, 10) · cluck 233093 · cluck2 233124 · squawk 316920 · crow 240231 · splash 212143 · peep 405477.
- Other effects: SFX Kit by Wyzowl, CC0 (https://huggingface.co/datasets/wyzowl/sfx-kit, `<category>__<name>` ids) and
  SFXMint CC0 sample set (https://huggingface.co/datasets/flreey/sfxmint-cc0-sound-effects, `mint__` ids; AI-generated
  with Stable Audio, some platforms ask you to disclose AI-generated content).
  101 cues in `cues.json` (frames at 30 fps): clucks at the egg round, sizzle on "fries", the hens laughing, a clock for "day by day",
  empty-nest "poofs", the pot clank and fire whoosh, the fox, wing flaps up to the roost, a thud on "sits down hard",
  pops and dings on the explainer labels, a riser into the pop, the big pop + 12 chick pops with peeps, the chase, a slide whistle
  and splash into the pot, the rooster on "Next morning", and the chick peeps of the loop.
- Ambience (`amb.wav`, 27 LU under the voice): FSD50K 116135 (early-morning rural yard) by day, 129678 (cricket chorus) by night,
  crossfaded by the story's `nightAt()` curve, looped to 63 s.
- Music: "a positive instrumental tune featuring ukulele, whistling, and percussion", https://huggingface.co/datasets/mrfakename/cc0-music-captioned
  (shard 00031, row 1), 0.15–63.15 s; dipped to 42 % for night one (25.9–35.3 s) and the fox's mouth (51.5–53.2 s),
  silent 53.2–53.6 s (the beat before the pop), 1.3 s fade at the end.

Rebuild:

    ffmpeg -i m31_1.wav -filter_complex "atrim=0.15:63.15,asetpts=N/SR/TB,aresample=48000,volume='if(between(t,25.9,35.3),0.42,1)':eval=frame,volume='if(between(t,51.5,53.2),0.42,1)':eval=frame,volume='if(between(t,53.2,53.6),0,1)':eval=frame,afade=t=out:st=61.6:d=1.3" bed.wav
    python ../../audio/sound.py --voice voice_en.wav --cues cues.json --sfx-lib my_sfx --music bed.wav --music-lu 15 \
      --ambience amb.wav --ambience-lu 27 --ceiling -2 --out mix.wav
    ffmpeg -y -i chicken_silent.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart chicken_final.mp4

Result: -14.0 LUFS, true peak -2.9 dBTP in the WAV, music 19.5 LU under the voice, no gap over 4 s, hit on frame 0.

Voice licence: the voice was made on an ElevenLabs free-tier account. ElevenLabs' free tier does not include a commercial licence
and asks for attribution; for a brand post (Kitchenova) the voice needs a paid plan, or a re-generation on one, before publishing.
