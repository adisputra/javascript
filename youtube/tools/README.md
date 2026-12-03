# Video build tools

Pipeline used for video #22 (run from a working folder outside the repo; audio and video never go into this public repo):

1. `words.py narration.mp3 words.json`: word timestamps with faster-whisper.
2. `timeline.py`: map on-screen cards to the spoken keyword that triggers them, writes `cards.json`.
3. `node render.js`: render each card to a 1920x1080 PNG with Playwright.
4. `subs.py`: build `subs.ass` (burn-in) and `subs.srt` (YouTube upload), with term fixes.
5. ffmpeg concat of the PNGs + narration + burned subtitles into the draft MP4.

`timeline.py` and `subs.py` contain paths and card text specific to video #22; copy and edit them for the next video.

## Animated version (v5 style)

`anim/` renders motion-graphic scenes with Playwright, frame by frame, so every animation is synced to the narration word times.

- `shot.js`: screenshot a source web page and find the line to highlight.
- `page-22-intro.html` (0–67 s) and `page-22-main.html` (67 s–end): scenes for video #22; set `PAGE=` when running rend.js. `render(t)` draws the frame at time `t`; clip frames are read from `fr/<clip>/NNNN.jpg`.
- `rend.js`: `node rend.js run <startFrame> <endFrame>` writes `frames/NNNNN.jpg` at 30 fps; run several in parallel, then encode with ffmpeg and the narration.
