# Sound for "The germiest thing in your kitchen"

All sound is CC0 (public domain, free for commercial use, no credit required).

- Effects (89 cues in `cues.json`, one per movement, by frame at 30 fps):
  - SFX Kit by Wyzowl, CC0: https://huggingface.co/datasets/wyzowl/sfx-kit (`<category>__<name>` ids)
  - SFXMint CC0 Sound Effects, sample set: https://huggingface.co/datasets/flreey/sfxmint-cc0-sound-effects (`mint__` ids).
    These are AI-generated (Stable Audio); some platforms ask you to disclose AI-generated content.
- Music: "A joyful and uplifting instrumental piece featuring ukulele, guitar, and glockenspiel",
  file 6257.wav from https://huggingface.co/datasets/mrfakename/cc0-music-captioned (shard 00032, row 12), first 62 s,
  dipped to 40 % from 31.4 s to 34.4 s ("For a long moment, nothing happens").

Rebuild the mix (library folder = both packs, one subfolder per category, SFXMint in `mint/`):

    python ../../audio/sfxlib.py build-index my_sfx
    python ../../audio/sound.py --voice voice_en.wav --cues cues.json --sfx-lib my_sfx --music bed_dip.wav --music-lu 14 --out mix_en.wav
    ffmpeg -y -i germiest_final_silent.mp4 -i mix_en.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest germiest_kitchen_final.mp4

Result: -14.0 LUFS, true peak -1.3 dBTP, music 19 LU under the voice, no gap over 4 s, hit on frame 0.
