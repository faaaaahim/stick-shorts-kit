# Sound for "The Stickman Who Could See 5 Seconds Into the Future"

All sound is CC0 (public domain, free for commercial use, no credit required).

- Effects (116 cues in `cues.json`, by frame at 30 fps):
  - SFX Kit by Wyzowl, CC0: https://huggingface.co/datasets/wyzowl/sfx-kit (`<category>__<name>` ids)
  - SFXMint CC0 Sound Effects, sample set: https://huggingface.co/datasets/flreey/sfxmint-cc0-sound-effects (`mint__` ids).
    These are AI-generated (Stable Audio); some platforms ask you to disclose AI-generated content.
  - Thunder lands on each "BOOM" (f2, 337, 640, 1834); the strike (f1452) is thunder + boom + zap all on the flash ("arrive together"),
    and again on "hits" (1516); fuse and hum as the glow runs down the chain, a hiss into the sea (1570); boings for the beard and the hat;
    pops on every counted number; hooves (wood taps) for the sound-donkey in the explainer.
- Ambience (`amb.wav`, 27 LU under the voice): SFXMint `ambience-rain-03` + `owner-continuous-…-ocean-arriving-ships-composite` (−3 dB)
  + `blizzard-wind-01` (−9 dB, low-passed), looped to 63 s.
- Music: "A lively folk tune with a marching beat, featuring a prominent accordion sound and a chord progression that shifts between
  major and minor keys", file 3676.wav from https://huggingface.co/datasets/mrfakename/cc0-music-captioned (shard 00027, row 4),
  first 63 s; dipped to 45 % from 31.9 s to 35.4 s ("nothing happens"), cut to silence 48.0–48.4 s (the beat before the strike),
  1.2 s fade at the end.

Rebuild (library folder = both packs, one subfolder per category, SFXMint in `mint/`):

    ffmpeg -i 3676.wav -filter_complex "atrim=0:63,asetpts=N/SR/TB,aresample=48000,volume='if(between(t,31.9,35.4),0.45,1)':eval=frame,volume='if(between(t,47.9,48.4),0,1)':eval=frame,afade=t=out:st=61.5:d=1.2" bed.wav
    python ../../audio/sound.py --voice voice_en.wav --cues cues.json --sfx-lib my_sfx --music bed.wav --music-lu 15 \
      --ambience amb.wav --ambience-lu 27 --ceiling -2 --out mix.wav
    ffmpeg -y -i future_sight_silent.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart future_sight_final.mp4

Result: -14.0 LUFS, true peak -2.7 dBTP in the WAV (-1.6 dB after AAC in the mp4), music 19.8 LU under the voice, no gap over 4 s, hit on frame 0.

Cover: `FutureSightNoCaptions` frame 1831 (the boy, lightning behind him), title added with `python cover_title.py f1831.png future_sight_cover.png`.
