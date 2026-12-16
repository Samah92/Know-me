# Bassam in the oasis (living-painting film)

22-second 9:16 film made from one painting of Bassam and his fennec fox, without AI video credits.

- `bassam-oasis.mp4`: the film (natural ambience, no music, no dialogue)
- `bassam-oasis-cover.jpg`: 9:16 cover

How it is made:
1. `tools/upscale.py`: removes the "BASSAM" label and upscales the painting x4 (OpenCV EDSR; model file not committed: EDSR_x4.pb from github.com/Saafke/EDSR_Tensorflow).
2. `tools/masks.py`: cuts Bassam out along his white sticker outline, fills the background behind him, builds sky / palm-frond / depth masks.
3. `src/`: Remotion + three.js: 5 camera shots, palms sway, clouds drift, Bassam breathes and waves, birds at sunset, dusk with stars, lit windows and fireflies.
4. `tools/sound.py`: synthesized breeze, palm rustle, birds, crickets.
5. `node render.mjs all`, then `tools/fix_frames.sh` (re-renders any garbled WebGL frame).

Send the original full-resolution painting for a sharper result.
