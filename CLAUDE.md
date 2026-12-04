# Manarat Rouh (منارة روح) video work

- Animation engine: use **three.js** (via `@remotion/three` + `@react-three/fiber` inside Remotion) for all new explainer videos, from 2026-12-04 on.
  Tested versions: remotion 4.0.548, @remotion/three 4.0.548, three 0.170.0, @react-three/fiber 8.18.0, React 18.
  Render with system Chrome: `browserExecutable: '/usr/bin/google-chrome', chromeMode: 'chrome-for-testing', chromiumOptions: {gl: 'swangle'}`.
- Text, captions and Arabic typography stay as HTML/CSS layers over the 3D canvas.
- Keep the Manarat red lines: scholar's voice only, no music, no faces/women, no depiction of the unseen or of prophets/companions, exact Quran with sura:verse, hadith with sources, credit the clip owner.
- Deliver per video: 9:16 MP4, 9:16 cover, 16:9 YouTube thumbnail (1280x720), post text for YouTube/Facebook/Instagram/TikTok.

## Brand palette (use in every video, cover and thumbnail)
| Role | Hex |
|---|---|
| Navy (night sky / dark background) | `#16294F` |
| Green (main brand colour) | `#13836A` |
| Gold (light, highlights) | `#E3A62A` (light gold `#F7D06B`) |
| Cream (text on dark) | `#FFF8EC` |
| Red (hook word / key-word box only) | `#C0182F` |
| Ink (dark text) | `#0E2233` |

- Thumbnails stay fixed: «منارة روح» logo top-left, same Arabic title font, red box on the key word, gold accents.
- Thumbnails change: the main object and its background, so each video is recognisable as a different topic.
- Don't reuse the same thumbnail layout and object, or near-identical titles, across videos.
