# Daily quiz (Remotion + three.js)

1. Edit `src/content.ts` (questions), `data/narration.json` (voiced text, full tashkeel) and the objects in `src/World.tsx`.
2. `npm i`; voice: `pip install piper-tts` in a venv, download `vits-piper-ar_JO-kareem-medium.tar.bz2` from the
   k2-fsa/sherpa-onnx `tts-models` release, then `python scripts/voice.py <model.onnx> data/narration.json public/voice`.
3. `node scripts/tl.mjs` (timings) → `python3 scripts/mix.py` (needs `out/`) → `node scripts/render.mjs bundle`
4. Check: `node scripts/render.mjs stills Main 0,400,1800 out/st 0.5`; also `stills Cover 0` and `stills Thumb 0`.
5. `node scripts/render.mjs part 0 99999 seq 4`, then encode `seq/` with `out/voice.wav` using ffmpeg.

Transcribe each clip back to check pronunciation. Very short clips can go wrong: add a word or change the ending.

Piper gives a slightly different take each run: keep good takes, and re-record only the bad clips (then refresh `data/durations.json`).
Episode 1's questions and objects are in git history (`src/content.ts`, `obj` list in `src/World.tsx`); its 3D components are still in `World.tsx`.
`PREV` in `src/content.ts` is the answer to the previous video's open question.

Colours: `src/theme.ts` holds one palette per scene (sky, hills, island, cards). Change them for every new video, keep the correct answer green, teal, blue or violet (never red), and check with `bash scripts/sheet.sh <out.jpg>`.

Narration: natural takes are kept in `voice-raw/`; `python3 scripts/speed.py 1.15` makes the faster clips in `public/voice/` and refreshes `data/durations.json`. Write new `voice.py` takes to a scratch folder, then copy the good ones to `voice-raw/`.
