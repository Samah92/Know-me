# Arabic alphabet 3D Short (Kaila Corner style, in Arabic)

Modelled on @kaila-co (Kaila Corner): ~50 s vertical ABC Shorts with glossy 3D candy letters popping in one at a time on a dark confetti stage.

- `arabic-alphabet-3d.mp4`: 1080x1920, 51 s, H.264 + AAC
- `cover-9x16.png`, `thumbnail-16x9.png` (1280x720)
- `post-text.md`: YouTube / Facebook / Instagram / TikTok text

Sound is voice only: a male TTS voice (ElevenLabs v4 Turbo via Higgsfield) says each letter name, re-timed to a 1.5 s grid, plus soft non-musical "pop" effects. No music or instruments.
Unlike the original channel, the letters have no eyes or mouths, because Manarat's rules say no faces.

Source project: `manarat-rouh/projects/arabic-alphabet-3d` (Remotion 4.0.548 + @remotion/three + three 0.170.0).
Rebuild: `npm i`, then `node render.mjs video x <outdir>` and `node render.mjs stills x <outdir>`.
