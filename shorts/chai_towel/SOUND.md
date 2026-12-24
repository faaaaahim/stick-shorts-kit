# Sound for "The Vest That Beat a Thousand Paper Towels"

All effects and music are CC0 (public domain, free for commercial use, no credit required). The voice is ElevenLabs (see its licence note below).

- Station sounds: FSD50K CC0 subset, https://huggingface.co/datasets/Atotti/fsd50k-cc0-Qwen3-Omni-captioned (clip names = FSD50K ids).
  Snippets cut with ffmpeg (start s, length s, 10 ms fade in / 60 ms fade out) into `s/`:
  pour 144275 (3.0, 3.0) · pour2 144275 (8.0, 1.6) · splash 240692 (0, 1.6) · splash2 212143 (0, 1.5) · rumble 378837 (0, 3.4, train on the rails) ·
  horn 141273 (0, 1.3, the express) · brake 153412 (0, 1.6) · walla 245695 (4.0, 3.5, platform crowd) · cheer 182571 (0.4, 3.0) ·
  whistle 186933 (0, 1.1, the guard) · rip 10427 (0.1, 0.95, paper tearing) · farhorn 116926 (0, 1.6, a distant train) ·
  rush 195877 (0, 3.0, the chai wave) · clank 119864 (0.95, 0.8, the kettle) · crickets 129678 (0, 12).
- Other effects: SFX Kit by Wyzowl, CC0 (https://huggingface.co/datasets/wyzowl/sfx-kit, `<category>__<name>` ids) and
  SFXMint CC0 sample set (https://huggingface.co/datasets/flreey/sfxmint-cc0-sound-effects, `mint__` ids: mud squelch, paper crumple,
  crowd "ooh", cartoon boing, sparkle pop, kettle whistle; AI-generated with Stable Audio, some platforms ask you to disclose AI-generated content).
  116 cues in `cues.json` (frames at 30 fps): the pour, clank and splash on frame 0; the vest thrown and soaking; pours at the stall;
  a paper tap for each of the ten rolls in the tower; the "Hello, Grandpa!" boing; the night wash; three paper rips, crumples and tosses;
  the mountain riser and pop; a clock for the week; the express (rumble, horn, brakes, crowd); the shove, the kettle clank, the pour and
  the chai wave with a crowd "ooh"; ten rolls thrown (whooshes, splashes) and the porridge squelches; the soggy roll tearing; pops, dings and
  risers on the explainer; the vest slapped down and wrung into the bucket; the cheer and the guard's two whistle blasts; the roll hung,
  the Kitchenova sparkle, drips from the bamboo towel, the kettle whistle, and the shove and pour that run into the loop.
- Ambience (`amb.wav`, 27 LU under the voice): FSD50K 278176 (large urban train station) + 245695 (outdoor crowd) by day,
  129678 (crickets) by night, crossfaded by the story's `nightAt()` curve, looped to 62.7 s.
- Music: "A lively, instrumental piece with Indian influences featuring a sitar and drums", https://huggingface.co/datasets/mrfakename/cc0-music-captioned
  (shard 00019, row 7), 0–62.7 s; 50 % for the night (15.6–18.4 s), silent 30.4–30.7 s (the beat before the kettle tips),
  75 % under the explainer (38.4–52.2 s), 0.3 s fade at the end (the music restarts at full on frame 0, so the loop lands on the beat).

Rebuild:

    ffmpeg -i m19_7.bin -filter_complex "atrim=0:62.7,asetpts=N/SR/TB,aresample=48000,volume='if(between(t,15.6,18.4),0.5,1)':eval=frame,volume='if(between(t,30.4,30.7),0,1)':eval=frame,volume='if(between(t,38.4,52.2),0.75,1)':eval=frame,afade=t=out:st=62.35:d=0.3" bed.wav
    python ../../audio/sound.py --voice voice_en.wav --cues cues.json --sfx-lib my_sfx --music bed.wav --music-lu 15 \
      --ambience amb.wav --ambience-lu 27 --ceiling -2 --out mix.wav
    ffmpeg -y -i chai_towel_silent.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart chai_towel_final.mp4

Result: -14.0 LUFS, true peak -2.8 dBTP in the WAV, music 19.9 LU under the voice, no gap over 4 s, hit on frame 0.

Voice licence: the voice was made on an ElevenLabs free-tier account. ElevenLabs' free tier does not include a commercial licence
and asks for attribution; for a brand post (Kitchenova) the voice needs a paid plan, or a re-generation on one, before publishing.
