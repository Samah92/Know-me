---
name: manarat-night-explainer
description: Turn a scholar's Islamic clip (TikTok/Reels/YouTube video or audio) into an animated 9:16 paper cut-out explainer video in Remotion, in the Manarat Rouh identity's NIGHT look (dark emerald-ink base, cream paper cut-outs, glowing gold accents), following the viral-explainer-look color/style rules. Strips the platform outro jingle, keeps only the speaker's voice, adds word-by-word Arabic captions with an English line, and delivers MP4 + cover + post caption. Use when the user sends a religious clip to animate, asks for a Manarat video, or asks to "apply the colors/style" to a clip.
---

# Manarat Night Explainer (منارة روح — الليل)

Clip in → fully illustrated animated explainer out (1080×1920, 30 fps, voice only). Work straight through; ask only
if the size is unclear (default 9:16). Everything here was proven on «غفلة القلب أثناء الذكر» (see `template/src/Video.example.tsx`).

## Look — Manarat identity mapped onto viral-explainer-look roles
| Role (viral-explainer-look) | Manarat color | Use |
|---|---|---|
| Dark base (~45%) | night0 `#0c201c` → night1 `#132f29` → ink `#183b33` (sky gradient) | background, caption box `rgba(8,24,20,.93)` |
| Off-white | paper `#fffaf0`, cream `#fbf5e6` | cut-out cards, chips, clouds |
| Cool carrier | blocks `#2f8f6f` `#5aa58a` `#8fc9b0` `#c9dcc0`, hills `#1d4a3f` `#25604f` | objects, beads, gears, laptop |
| Warm accent 1 (~10%) | gold `#d9a520`, goldL `#f3cf6a` | glow, rays, stars, active caption word, stamps |
| Warm accent 2 (≤5%) | accent `#b83b32` | only the hook key word and "bad" things (knot, «مشكلة») |
| Neutral / "loss" | grey `#9aa8a3` / `#6f7d78` | heedless heart, fog, mechanical gears |

- Paper cut-out: flat shapes, no outlines, hard offset shadow `drop-shadow(0 9px 0 rgba(0,0,0,.28))`, grain PNG at .05, calm springs.
- Night world: stars twinkling, moon top-right, faint drifting clouds, two paper hills. **Lighting by meaning**: lerp the
  sky warmer (`warm` 0→1) when the heart becomes present, back to night on heedlessness.
- Simple, stylized, one idea per scene, one focal point lit with gold. Never realistic. Brand «منارة روح» small top-left in goldL.
- Fonts (local woff2 from @fontsource, no network): El Messiri 700 (titles/chips/stamps), Tajawal 800/500 (captions/English), Amiri 700 (Quran).

## Red lines (never break)
Voice only, no music. No women or girls drawn (use objects). No faces or footage from the clip; prefer no human figures at all
(use objects: chairs for a "sit-down", a plate for breakfast, gears for a "mechanical mind"). Never depict the unseen (Allah,
angels, Paradise/Hell, the grave) or prophets/companions (names in a roundel only). Quran exact, with tashkeel, ﴿﴾ and
[سورة: آية], in Amiri. Call something حديث only if it is one, with its source. Captions = the speaker's exact words (dialect kept).
Credit the clip owner (the @handle in the watermark) in the post. Never invent the speaker's name.

## 1. Setup
```bash
P=<project dir>; mkdir -p $P && cp -r <skill>/template/. $P && cd $P && npm init -y
npm i remotion@4 @remotion/cli@4 @remotion/renderer@4 @remotion/bundler@4 react@18 react-dom@18 typescript @types/react@18 \
  @fontsource/el-messiri @fontsource/tajawal @fontsource/amiri
pip install --break-system-packages sherpa-onnx soundfile scipy
M=<scratch>/models; mkdir -p $M && cd $M && curl -sSL -o w.tar.bz2 \
  https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-turbo.tar.bz2 && tar xjf w.tar.bz2 && rm w.tar.bz2
mkdir -p public/fonts && for f in el-messiri/files/el-messiri-{arabic,latin}-700-normal tajawal/files/tajawal-arabic-{800,500}-normal \
  tajawal/files/tajawal-latin-500-normal amiri/files/amiri-arabic-700-normal; do cp node_modules/@fontsource/$f.woff2 public/fonts/; done
python3 -c "from PIL import Image;import numpy as np;Image.fromarray((np.random.default_rng(7).random((512,512))*255).astype('uint8'),'L').convert('RGBA').save('public/grain.png')"
```
- Browser flags (always): `--browser-executable=/usr/bin/google-chrome --chrome-mode=chrome-for-testing --gl=swangle`
  (`scripts/stills.mjs` has them built in; it reads the composition id from `COMP`, default `Main`).
- Add `node_modules/ seq/ out/` to `.gitignore` before committing.

## 2. Audio — cut the platform outro, keep only the voice
1. `python3 scripts/find_outro.py clip.mp4` → last scene cut + loud jingle spike → suggested cut time `T` (TikTok logo + jingle = last ~4 s).
   Confirm with a 0.1 s RMS printout around `T` that speech has ended (the jingle jumps to ≈ −5 dB RMS).
2. Two steps (one combined filter chain silently drops the delay):
```bash
ffmpeg -i clip.mp4 -vn -ac 1 -ar 44100 -af "atrim=0:T,afade=t=out:st=T-0.25:d=0.25,loudnorm=I=-16,aresample=44100" trim.wav
ffmpeg -i trim.wav -af "adelay=600:all=1,apad=pad_dur=0.6" public/voice.wav
ffmpeg -i public/voice.wav -ar 16000 v16.wav
```
3. Verify: first 0.6 s silent, total = T + 1.2 s. If there's background music, ask for a clean version.

## 3. Transcript
- `python3 scripts/pauses.py public/voice.wav` → pauses + chunk cuts (10–13 s at pauses).
- `python3 scripts/asr.py $M/sherpa-onnx-whisper-turbo v16.wav <cuts>` — it sets `max_tokens_per_second=20` per stream
  (the default 6 silently truncates Arabic). Run it twice with different cuts, then once on finer pieces
  (`pauses.py voice.wav 0.08`, pieces ≥1.6 s) to place each phrase in time. Re-run unclear passages alone.
- Whisper token timestamps are NOT available for this model (empty) — don't rely on them.
- Interviews: mark each phrase `spk: "q"` (question) or `"s"` (sheikh); the switch point is often overlapping speech —
  pick the deepest RMS dip.
- Write `data/phrases.json` = `[{start,end,spk,text,en}]` (voice.wav timeline, i.e. including the 0.6 s lead). Correct the text
  yourself: dialect kept, «» for hadith, ﴿﴾ for Quran. ≤ ~11 words per phrase (2 caption lines).
- Keep a list of uncertain words with timestamps for the user.

## 4. Word timing
`python3 scripts/align.py public/voice.wav data/phrases.json public/captions.json` (letter-count proportional, snapped
±150 ms to RMS dips < 45% of the phrase median, ≥80 ms per word).

## 4b. Hook and format (from YouTube data, see `manarat-rouh/channel-insights.md` in the repo)
- Shorts: the hook is a 2–5 word question about the viewer's **daily life** («شغل البيت عبادة؟» held 62% vs 26–39%).
  For a story clip, lead with the lesson for today, not the historical name. Promise in the first 1–2 s («بنية واحدة بس»).
- Long clips: state the question and promise the answer in the first 15 s; a visual change every 4–8 s; cut a 30–55 s Short
  from the strongest everyday moment.

## 5. Plan 8–10 scenes (one idea each, every beat on a spoken word)
Use `wt(word, nth)` — searches stripped words (no tashkeel), throws if missing; check substrings
(«المعاني» contains «معاني» → nth). Proven ideas:
- heedless vs present heart: grey heart + grey fog clouds → gold heart, glow, rays, gentle beat; chips «قلبٌ غافل» / «قلبٌ حاضر»
- counting dhikr: ring of 33 beads filling gold + counter in Arabic digits (`ar()`), «٢٣ / ٣٣»
- morning/evening: sun with rotating rays + crescent moon on a dashed arc; after-prayer: paper mosque dome + minaret
- Quran mention: paper card, Amiri ﴿verse﴾ + [سورة: آية], spring pop
- "beautiful question": gold chip + rising sparkles
- read an explanation: book opening (lines appear), "even online": laptop with gold lines typing in
- numbered tips: `Stamp` (gold numeral roundel + cream label, overshoot scale) — «١ افهم المعاني», «٢ استحضر المعاني», «٣ غيّر الترتيب»
- change the order: cards of adhkar names (آية الكرسي، المعوذات، سيد الاستغفار، التسبيح) that swap positions on the verb
- mechanical mind: three grey gears turning + bead conveyor; chip «اللسان يقول… والقلب غائب»
- wandering mind: big cream thought cloud filling with objects (plate+tea = breakfast, table+2 chairs = meeting, red knot = problem)
  while a progress bar of the adhkar fills to half («لنص») then full («آخرها»)
- pulling the mind back: grey thought clouds pulled along dashed gold lines into the heart, which lights fully
- Hook: frame 0 = opaque night radial bg, title with key word in accent on a cream tag, subtitle in goldL, heart in bead ring,
  gold command pill (e.g. «٣ خطوات ليحضر قلبك مع لسانك»). Fades out by ~0.7 s, returns over the last 0.6 s → last frame = first frame.

## 6. Build
Start from `template/src/Video.example.tsx`: keep the helpers (`ramp`, `sp`, `rnd`, `mix`, `wt`, `ar`, `s2f`), fonts loader,
art kit (Glow, Rays, Sparkle, Heart, Beads, Sun, Moon, Dome, Book, Laptop, Gear, Cloud, Breakfast, Chairs, Knot), `World`,
`Scene` (slide in with spring + slight rotation, slide out, alternate `dir`), `Chip`, `Stamp`, `Captions`, `Hook`;
replace the scenes and the beat table `B`. Set `DUR` in `Root.tsx`. Rules:
- Don't render a chip/card/stamp while its scale < 0.02 (zero-scale borders show as hairlines).
- Captions: dark box at y≈1290 with a faint gold border, question/answer tag on top, words as inline-block spans
  (grey → goldL while spoken → paper after), English line in `#8fc9b0`. No transforms on caption words. No mix-blend-mode.
- `npx tsc -p .` must pass.

## 7. Check, render, repair
1. `COMP=Main node scripts/stills.mjs 0,60,…,<last> out/stills 0.5` (≈24 frames) → contact sheet → look at every scene.
   Check: frame 0 == last frame, no clipped/wrapped labels (`whiteSpace: nowrap`), Arabic digits.
2. Full sequence in the background (≈10 min for 2,200 frames):
   `npx remotion render src/index.ts Main seq --sequence --image-format=jpeg --jpeg-quality=95 --concurrency=3 <browser flags> --log=error`
3. `python3 scripts/glitch.py seq` → re-render flagged frames with `stills.mjs <frames> fix 1`, replace, rescan.
   Frames that re-render identical (mean diff < 1) are real animation, not glitches.
4. Encode: `ffmpeg -framerate 30 -i seq/element-%04d.jpeg -i public/voice.wav -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/<name>.mp4`
5. Spot-check 5 frames, confirm audio (volumedetect), cover = `seq/element-0000.jpeg`.

## 7b. Thumbnail and title (long videos and YouTube)
- 16:9 1280×720: night base, ONE glowing symbolic object (~35–40% of the frame), 2–4 huge words (El Messiri 700,
  cap height ≥ 18% of the height, ≤ 2 lines), one accent word. No faces, ever: contrast and one focal object do the job a face would.
- Never mid-tone text on a mid-tone background. Downscale to 320×180 and look: object + words must read.
- Make 2–3 versions (different object/words) for YouTube "Test & compare".
- Title ≤ 45 characters before «|», curiosity first; the thumbnail words add to the title, they don't repeat it.

## 8. Deliver
Send MP4 + cover, 16:9 thumbnail versions, a short scene summary, the uncertain words (with timestamps), and the post caption:
```
[hook line] 🤍

«[key sentence]»

[one or two lines of meaning]

[a small action: ابعتها لـ…]

🎙️ الشيخ [name — only if known; otherwise omit this line]
جزاك الله خيرًا [@clip owner] على المقطع 🤍

#منارة_روح #[topic] #[topic] #[type]
```
At most 5 hashtags, the account's first. Offer to fix captions and re-render if the user corrects any word.
