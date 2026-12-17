# Sound for "The Turkey That Couldn't Wait"

All sound is CC0 (public domain, free for commercial use, no credit required).

- Effects (67 cues in `cues.json`, by frame at 30 fps):
  - SFX Kit by Wyzowl, CC0: https://huggingface.co/datasets/wyzowl/sfx-kit (`<category>__<name>` ids)
  - SFXMint CC0 Sound Effects, sample set: https://huggingface.co/datasets/flreey/sfxmint-cc0-sound-effects (`mint__` ids).
    These are AI-generated (Stable Audio); some platforms ask you to disclose AI-generated content.
- Ambience: SFXMint `blizzard-wind-01`, looped 30 LU under the voice (snowy night).
- Music: "A happy, uplifting classical orchestral piece featuring pizzicato strings, sleigh bells, and a woodwind ensemble",
  file 286.wav from https://huggingface.co/datasets/mrfakename/cc0-music-captioned (shard 00267, row 13), first 63 s,
  dipped to 40 % from 28.4 s to 32.0 s ("For a moment, nothing happens").

Rebuild the mix (library folder = both packs, one subfolder per category, SFXMint in `mint/`):

    ffmpeg -i 286.wav -t 63 -af "volume='if(between(t,28.4,32.0),0.4,1)':eval=frame" -ar 48000 xmas_dip.wav
    python ../../audio/sound.py --voice voice_en.wav --cues cues.json --sfx-lib my_sfx --music xmas_dip.wav --music-lu 14 \
      --ambience my_sfx/mint/blizzard-wind-01.mp3 --ambience-lu 30 --out mix_en.wav
    ffmpeg -y -i turkey_final_silent.mp4 -i mix_en.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart turkey_final.mp4

Result: -14.0 LUFS, true peak -1.9 dBTP (WAV; -1.6 dB peak after AAC in the mp4), music 18.8 LU under the voice, no gap over 4 s, hit on frame 0.

Cover: `TurkeyNoCaptions` frame 1530 (the fireball), title added with `python cover_title.py f1530.png turkey_cover.png`.
