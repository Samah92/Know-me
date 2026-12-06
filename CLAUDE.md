# Manarat Rouh (منارة روح) video work

- Animation engine: use **three.js** (via `@remotion/three` + `@react-three/fiber` inside Remotion) for all new explainer videos, from 2026-12-04 on.
  Tested versions: remotion 4.0.548, @remotion/three 4.0.548, three 0.170.0, @react-three/fiber 8.18.0, React 18.
  Render with system Chrome: `browserExecutable: '/usr/bin/google-chrome', chromeMode: 'chrome-for-testing', chromiumOptions: {gl: 'swangle'}`.
- Text, captions and Arabic typography stay as HTML/CSS layers over the 3D canvas.
- Keep the Manarat red lines: scholar's voice only, no music, no faces/women, no depiction of the unseen or of prophets/companions, exact Quran with sura:verse, hadith with sources, credit the clip owner.
- Deliver per video: 9:16 MP4, 9:16 cover, 16:9 YouTube thumbnail (1280x720), post text for YouTube/Facebook/Instagram/TikTok.
- Growth rules from YouTube's channel data live in `manarat-rouh/channel-insights.md`: read it before choosing a hook, title or thumbnail.
  Short version: Shorts open on an everyday-life question («شغل البيت عبادة؟»), not a distant story name; long-video thumbnails are
  high-contrast (night base + gold/paper text), one symbolic object + 2–4 big words, no faces (we never use the speaker's face),
  checked at 320×180, 2–3 versions for YouTube A/B; long titles ≤ 45 characters before «|». Log new YouTube numbers there.
- Don't use vidIQ tools (the user asked not to). For a clip, ask the user to upload the video file.
