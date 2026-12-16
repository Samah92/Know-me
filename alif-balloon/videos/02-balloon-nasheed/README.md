# Arabic alphabet nasheed: balloon sky style (2nd video)

The same 28 letters as `../01-candy-night-alphabet`, in a different look: shiny foil balloon letters on strings, floating up through a bright daytime sky with 3D clouds.

**Halal music: a cappella nasheed, voice only, no instruments.**
`scripts/nasheed.py` uses the WORLD vocoder (pyworld) to re-pitch the recorded voice so it sings each letter name on an original 100 BPM melody in maqam ʿAjam. A sung harmony (a third below) and an "aah" choir pad, both made from the same human voice, sit under it. The only other sounds are soft balloon "pops".

- `arabic-alphabet-balloons-nasheed.mp4`: 1080x1920, 45 s
- `cover-9x16.png`, `thumbnail-16x9.png`, `post-text.md`

Rebuild (from `manarat-rouh/projects/arabic-alphabet-3d`):
`python3 scripts/nasheed.py <voice.wav> <raw.wav>`, then ffmpeg `aecho` + `loudnorm` to `public/nasheed.wav`.
Then run `node render.mjs video x <outdir> balloons` and `node render.mjs stills x <outdir> balloons`.
