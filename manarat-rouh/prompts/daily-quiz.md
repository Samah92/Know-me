# Daily Islamic quiz video: master prompt

Make today's Manarat Rouh (منارة روح) quiz video: one 9:16 video, about 2 minutes, Arabic,
with 10 questions: 9 answered and the last one left for the comments.
Follow `CLAUDE.md` and its red lines. Work straight through and stop only where this prompt says to.

**Settings for today**
- TOPIC: [leave empty to choose one: Quran, seerah, companions, prophets, fiqh basics, adhkar, Islamic history]
- LEVEL: start easy and get harder
- VOICE: [none | my own recording | free Piper voice `ar_JO-kareem-medium` | ai33.pro]

## 1. Choose the questions
1. Read `manarat-rouh/quiz/log.csv` (create it if missing: `date,question,answer,source`). Never repeat a question.
2. Draft 14 candidates. Each has one short question (12 words at most) and 3 short options.
3. Wrong options must be plausible, clearly wrong, and spelled correctly. Never make a joke of a prophet or companion.
4. Prefer questions that teach something surprising over ones everyone knows.

## 2. Verify in Shamela (nothing is drawn before this passes)
Use the Shamela connector. Memory is not a source.
1. For each candidate, search, then open and read the actual page. A search snippet is not enough.
2. Quran: fetch the verse with the Quran tool. Copy it exactly, with sura and verse number.
3. Hadith: find the wording in a hadith collection, and quote a scholar's grading that the tool returned.
   Never grade it yourself. Drop weak, fabricated or ungraded hadith.
4. Seerah and history: find it in at least 2 books by different authors. One copying the other counts as one.
5. Actively search for disagreement. If scholars differ, drop the question or word it so that the answer is certain
   («في رواية ابن إسحاق…»). Never show one opinion as the only answer.
6. Check that the wording is exact, that only one option can be right, and that the options contain no typos.
7. Check every quotation with the quote-verification tool.
8. If a question fails any check, replace it. If fewer than 10 pass, draft more. Never lower the standard.

Save `manarat-rouh/quiz/<date>/sources.md`. For each question: the answer, the exact Arabic quote, book, author,
volume/page, the grading and who gave it, and any disagreement found.

**Stop here:** show me the 10 questions, options, answers and sources. Render only after I approve.

## 3. Structure
| Time | What happens |
|---|---|
| 0–2 s | Hook: a challenge tied to today's topic, e.g. «١٠ أسئلة… كم ستجيب منها؟». No logo intro |
| about 10 s × 9 | One round per question |
| after question 5, about 11 s | Comment stop: «وصلت إلى النصف!», tap-a-score 0–5, «اكتب نتيجتك من ٥ في التعليقات», then a follow line. Must take one number to answer |
| last 6–8 s | Question 10, no answer: «اكتب إجابتك في التعليقات، والجواب في فيديو الغد» |

Each round:
1. The question appears (about 2.5 s), with its key word in gold.
2. The 3 options arrive one after another, then a 3 s countdown.
3. Reveal: the right option turns green-gold with a check mark, and the others fade.
4. Proof (about 2.5 s): one line of explanation and the source, e.g. «سورة النمل: ٢٢». Every answer gets this.

Show progress as «١ / ١٠». Each round must look different: new object, new camera move, new light.
If yesterday's video left a question open, put its answer and source in today's post text.

## 4. Look
- Start from `manarat-rouh/projects/daily-quiz/` (see its README) and change the questions, narration and 3D objects.
- Engine: three.js in Remotion (versions and render flags in `CLAUDE.md`). All Arabic text is HTML/CSS above the canvas.
- Night emerald background (`#0c201c` to `#183b33`), cream cards (`#fffaf0`), gold accents (`#d9a520`, `#f3cf6a`).
  No orange gradient, stock photos or subscribe stickers.
- One 3D paper-craft object per question that hints at the subject without giving away the answer:
  a lantern, an open book, a feather, a Kaaba model, a compass.
- The countdown belongs to the scene: a lantern burning down, beads filling, or a moon waning.
- Fonts: El Messiri for questions, Tajawal for options and explanations, Amiri for Quran.
- Text must be readable on a phone: questions at least 64 px, options 50 px, sources 34 px (at 1080×1920).
- Keep text out of the top 200 px, the bottom 380 px and the right 130 px, where app buttons sit.
- No people, faces, angels, prophets, companions or scenes of the unseen. Names appear as text only.

## 5. Sound
No music. Follow VOICE. If it is "none", the video must be fully understandable on mute.
If there is a narrator, it reads each question and answer, never recites Quran, and stays silent during the countdown.

## 6. Check before delivery
- View stills of every question, countdown, reveal and proof. Fix clipped, overlapping or broken Arabic text.
- Compare every word on screen with `sources.md`, letter by letter.
- Confirm that the check mark is on the right option and that the right option's position varies between rounds.
- Watch the final MP4 for flicker, and confirm its length and audio.

## 7. Deliver in `manarat-rouh/quiz/<date>/`
1. 9:16 MP4 (1080×1920, 30 fps)
2. 9:16 cover
3. 16:9 YouTube thumbnail (1280×720)
4. Post text for YouTube, Facebook, Instagram and TikTok: hook, the comment question, sources, 5 hashtags at most, starting with #منارة_روح
5. `sources.md`

Add the 10 questions to `log.csv`, then commit. Tell me plainly about anything that could not be verified.

## Colours (requested 2026-12-27)
Do not repeat the same colours. Every question gets its own sky and card colours, and each new video gets a new set of palettes and a differently coloured cover. The lanterns, fonts and the name «منارة روح» stay the same so the channel is still recognisable.

## Structure (from YouTube's analysis of quiz 1, 2026-12-28). This replaces the timing above where they differ
- No title intro: question 1 is on screen from the first frame and spoken straight away, with a small level label.
- Halftime stop: under 5 seconds, «اكتب نتيجتك من خمسة» only. No follow request there.
- The previous video's answer comes just before question 10; a small line in question 1 says it is coming.
- End: question 10 left open, then «أرسله لمن يظن أنه يعرف كل الإجابات» and «تابعنا».
- Narration at 1.15x. Total length under 2 minutes.
