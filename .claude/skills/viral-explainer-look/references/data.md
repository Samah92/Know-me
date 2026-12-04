# Evidence behind viral-explainer-look

Collected December 2026 from public YouTube data (view counts, like and comment counts, and thumbnails).

## Method

- **Colors:** 982 videos from 12 animated explainer channels. For each thumbnail I measured hue shares,
  black/white share, saturation, brightness, contrast and colorfulness. Views were turned into a score
  relative to the video's own channel (z-score of log views), so channel size doesn't skew results.
  The 3 newest videos per channel were excluded because their views hadn't settled.
- **Style:** 15 channels (about 550 videos with like counts). Each channel was labeled with an animation
  style by looking at its thumbnails. "Likes per 1k views" measures how much viewers like a video,
  independent of how many viewers it had.

## Color results

No color feature had a meaningful link to views. All correlations were |ρ| < 0.07. The strongest was
purple (ρ = 0.066, p = 0.04), which is not significant after testing 15 features.

| | Main colors by share of the image |
|---|---|
| Top 25% by views | `#1a1822` 26%, `#f4f1ed` 22%, `#676053` 16%, `#94b1c2` 12%, `#d6a76b` 10%, `#2a5eac` 7%, `#c2292e` 6% |
| Bottom 25% by views | `#16131d` 22%, `#f2f6f4` 20%, `#504e51` 17%, `#b69757` 13%, `#c8bcb5` 12%, `#4483c7` 7%, `#bb2a25` 6% |

Channel palettes (median views per video):

| Channel | Median views | Palette |
|---|---|---|
| OverSimplified | 41M | `#eeecea` `#1c1b2d` `#a9a7a1` `#525f6f` `#b5442e` |
| Kurzgesagt | 8.8M | `#171235` `#4b60a8` `#e2e2e4` `#b62541` `#daab3e` |
| Jared Owen | 3.0M | `#4f5352` `#7d91a2` `#151717` `#d6d7d4` `#bb8754` |
| AsapSCIENCE | 907K | `#fafaf9` `#cab89d` `#a76749` `#282a24` `#3e6ac4` |
| MinutePhysics | 708K | `#f7f7f7` `#bfc4bb` `#1b191d` `#8f6854` `#2673c2` |
| The Infographics Show | 478K | `#202044` `#4373aa` `#e3945f` `#dadae4` `#a52f38` |
| TED-Ed | 418K | `#d9dcdd` `#291f29` `#5a74b6` `#e6be6a` `#c34932` |
| Domain of Science | 340K | `#231d27` `#535759` `#7ea1ae` `#e0ebef` `#c2ac34` |
| Simple History | 231K | `#856544` `#383425` `#c1a57b` `#dfe2e3` `#569fd1` |
| The School of Life | 152K | `#efeae1` `#6d564f` `#181c26` `#d89f75` `#8699b3` |
| Life Noggin | 30K | `#27241e` `#bea54d` `#ede3de` `#bb2527` `#2897c8` |

## Style results

| Channel | Style | Median views | Likes per 1k views | Comments per 1k views | Median length |
|---|---|---|---|---|---|
| Kurzgesagt | Flat vector, glowing on dark | 7.2M | 32.7 | 1.37 | 12.4 min |
| OverSimplified | Bold comedic 2D characters | 41.8M | 14.2 | 0.79 | 17.1 min |
| The Infographics Show | Bold comedic 2D characters | 604K | 7.1 | 1.33 | 16.1 min |
| Jared Owen | Clean 3D render | 3.0M | 14.2 | 0.64 | 6.8 min |
| What If | Realistic cinematic CGI | 531K | 12.5 | 1.04 | 24.2 min |
| Bright Side | Realistic cinematic CGI | 33K | 5.4 | 0.28 | 21.4 min |
| MinutePhysics | Hand-drawn / whiteboard | 707K | 41.9 | 1.62 | 5.2 min |
| Sprouts | Hand-drawn / whiteboard | 117K | 28.8 | 1.98 | 4.9 min |
| AsapSCIENCE | Hand-drawn / whiteboard | 871K | 36.2 | 1.68 | 7.4 min |
| The School of Life | Painterly / editorial | 122K | 38.0 | 1.50 | 4.5 min |
| TED-Ed | Painterly / editorial | 437K | 23.8 | 0.90 | 5.7 min |
| History Matters | Simple blocky cartoon | 905K | 40.8 | 1.86 | 3.8 min |
| Life Noggin | Simple blocky cartoon | 29K | 51.9 | 4.31 | 3.9 min |
| Simple History | Semi-realistic 2D | 230K | 18.4 | 0.83 | 11.2 min |
| Domain of Science | Infographic map / diagram | 371K | 36.5 | 1.65 | 12.9 min |

## Caveats

- Each style is represented by only 1–3 channels, so a channel's topic, voice and audience are mixed
  into the style numbers.
- Smaller channels with loyal fans tend to have higher like rates (Life Noggin, for example).
- The color analysis used thumbnails, not the frames inside the videos.
- The channels are mostly English-language science and history. Results may differ by niche or language.
- These are correlations, not proof of cause and effect.
