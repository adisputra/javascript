# SFX pipeline (Openverse + real-sfx + earshot)

1. **Library**: `python3 -I fetch_openverse.py <libdir>` downloads short CC0 sounds (Openverse API, no key;
   anonymous limit: page_size <= 20, ~1000 requests/day, it waits out 429s). Credits land in `<libdir>/CREDITS.json`.
2. **Gaps**: `earshot make --sound <name> --seed N -o file.wav` (github.com/Leonxlnx/earshot, MIT, CPU) for sounds
   the recordings lack. Registered as an `extra` tier library, so real recordings win.
3. **Placement**: real-sfx (github.com/Clipwing/skills, `skills/real-sfx`, MIT).
   `setup.py init --library main=<lib> --index`, `setup.py add-library earshot <lib_es> --tier extra --index`.
   Write the typed event list from the animation timeline (see `../../22-what-japan-taught-me/sfx/events-22.json`),
   expand typing/counter runs into single events, then
   `from_cues.py events.json --video V.mp4 --out cues.json --ui library --kind key=slices:<ids> --kind tick=slices:<ids>`,
   `sheet.py freeze`, `mix.py cues.json --out r.mp4 --drop-original --stems --no-loudnorm`.
4. **Final mix (ffmpeg)**: the `--base-audio` route dropped the voice in our test, so the stems are mixed by hand on top
   of the finished music+voice track: motion +7 dB, impacts +8 dB, interface +15 dB, light sidechain duck keyed by the
   voice stem (ratio 2.5), then `loudnorm=I=-14:TP=-1.5`.
