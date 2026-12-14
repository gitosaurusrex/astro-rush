# The Architecture of Eternity • First contact

A 23-second film after the solo Level 1 victory crest. Continue begins the film, preserving a user gesture for playback. The game downloads no video before that point. Music controls the embedded score. A tap, click, Enter, Space or Escape jumps to the debrief. Reduce motion, multiplayer and later levels take the original route. Playback failure or ten seconds without progress also releases the debrief.

## Shot and sound

| Seconds | Cue |
| --- | --- |
| 0–5.5 | The Skiff banks over the five spent spires. The last impact decays into three suspended notes. |
| 5.5–8.6 | One friendly return. The near deck falls away. |
| 8.6–17 | Identical calls answer in stereo. A wave reveals more Bastions. The counter includes contacts beyond the frame. The synth harmony closes in as the pulse accelerates. |
| 17–18 | Smash cut to silent black. |
| 18–23 | White TO BE CONTINUED fades in over 1.25 seconds, holds for two, fades out over 1.25 and leaves half a second of black. |

The set is a stylized miniature of the Bastion. The hero uses the game’s buildShip and skiffTrim geometry. Instanced decks, crystals and distant Skiffs share a moving reveal boundary. Neither the seed nor the live board is needed to play the shot. Score, level progression, replay events and the next fortress remain unchanged. The Foundry is still a proposed mission.

## Rebuilding

Use Chromium with WebGL, Python 3, Playwright, NumPy, SciPy, Pillow and FFmpeg with libx264. Supply the Three.js 0.158.0 browser build used by the game and a font directory containing the game’s Google Fonts ChakraPetch-Bold.ttf and ZenDots-Regular.ttf. From the repository root, with THREE and FONTS set to those paths, run

```sh
python design/continuum/render.py "$THREE" /tmp/continuum-frames
python design/continuum/score.py /tmp/continuum.wav
python design/continuum/finish.py /tmp/continuum-frames "$FONTS" /tmp/continuum.wav assets/continuum.mp4
node tools/tests/continuum.js
```

Render and finish accept an optional list of frame numbers after the normal arguments for spot checks. The browser render stores JPEGs alongside projected contact coordinates. The score is synthesized from oscillators and seeded noise. The end card is part of the file and works with sound off.

## Follow-on changes

In the Codex missions chapter mention a skippable film between the first solo victory and the debrief without spoiling the reveal. The existing victory image still depicts the crest. No control or scoring changes for the README. The film uses its own score and adds no workbench effects. Developer docs can list the new film and its offline source under project layout.
