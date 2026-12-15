# The Architecture of Eternity • First contact

A 34-second film after the solo Level 1 victory crest. Continue begins the film, preserving a user gesture for playback. The game downloads no video before that point. Music controls the embedded score. A tap, click, Enter, Space or Escape jumps to the debrief. Reduce motion, multiplayer and later levels take the original route. Playback failure or ten seconds without progress also releases the debrief.

## Shot and sound

| Seconds | Cue |
| --- | --- |
| 0–5.5 | Fade up alongside the starboard wing. The Skiff flies at 3.8 rows per second. A quiet major chord supports a five-note phrase. |
| 5.5–6.5 | The navicomputer grows vertically from a point and opens sideways with a rising zip. ALEPH ZERO and XRT-595 sit in small lavender type in the top corners. A white cursor blinks below. |
| 6.5–8.5 | The terminal prints FRIENDLY TRANSPONDER DETECTED... The opening chord continues quietly under the bleeps. |
| 8.5–10.5 | The camera begins to orbit. The opening chord fades over the first matching ID. A low D enters at 9.25 seconds, once the pilot has had time to read the match. |
| 10.5–18 | More matches arrive in a single column. The pulse follows them, then the list accelerates past it to eight contacts per second. |
| 18–18.5 | The panel folds away. The music dips as the camera faces the pilot. |
| 18.5–25.5 | A downbeat as the camera swings past the nose. The second pass reveals the other pilots and their battles. |
| 25.5–27 | The pulse drops out. The camera holds behind the pilot and the chord swells into the cut. |
| 27–28 | Hard cut to silent black. |
| 28–34 | White TO BE CONTINUED... fades up over 1.25 seconds, holds for three, fades for 1.25 and leaves half a second of black before the debrief. |

[Compare the previous and current navicomputer at the first match](navicomputer.jpg). The local identifiers stay in the corners while the brighter contact list scrolls below.

## Art and movement

The offline renderer runs in a copy of the game page, replacing its startup with the shot. It uses the game’s backdrop, lighting, Skiff and exhaust wake. The lead lane repeats a seamless 12-row strip of the deep-space board with the numbered margins removed. Adjacent lanes reuse the numbered board, wall batches, Darts, installations and Overminds. The cinematic grades the deck toward indigo and blue, with the hero lane clear for uninterrupted flight.

The first look astern is empty. Each side switches on while outside the camera frustum. The neighboring pilots follow staggered, choreographed paths, including a hit, a missed shot and return fire. They are part of the encoded film. Playback never runs additional missions, changes the current seed or consumes resources.

## Rebuilding

Use Chromium with WebGL, Python 3, Playwright, NumPy, SciPy, Pillow and FFmpeg with libx264. Supply the Three.js 0.158.0 browser build used by the game and a font directory containing the game’s Google Fonts ChakraPetch-Bold.ttf and ZenDots-Regular.ttf. From the repository root, with THREE and FONTS set to those paths, run

```sh
python design/continuum/render.py "$THREE" "$FONTS" /tmp/continuum-frames
python design/continuum/score.py /tmp/continuum.wav
python design/continuum/finish.py /tmp/continuum-frames "$FONTS" /tmp/continuum.wav assets/continuum.mp4
node tools/tests/continuum.js
```

Render and finish accept an optional list of frame numbers after the normal arguments for spot checks. The browser render writes frames 0000 through 0647 as JPEGs. The shared timing module schedules both the terminal and the sound cues. The score is synthesized from oscillators and seeded noise. The end card is part of the file and works with sound off.

## Follow-on changes

In the Codex missions chapter mention a skippable film between the first solo victory and the debrief without spoiling the reveal. The existing victory image still depicts the crest. No control or scoring changes for the README. The film uses its own score and adds no workbench effects. Developer docs can list the new film and its offline source under project layout.
