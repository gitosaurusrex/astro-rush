# The Overmind falls

On the last spire hit in a voyage, the camera leaves the tactical view for five seconds. The blast returns from four different directions. After the Level 1 film, the player can reconsider what made those sounds.

[Previous ending](before.jpg) · [Six frames from the new ending](sequence.jpg)

| Seconds | Picture and sound |
| --- | --- |
| 0–1.4 | Fragments fly from the spire that took the last hit. The camera turns toward the keep as blue arcs bridge the dark towers. |
| 1.4–1.82 | All five spires light together. The boss music cuts out. |
| 1.82–2.42 | The armour sections tumble inward. A single point of light takes their place. |
| 2.42–3.62 | The blast crosses the deck, darkens the hexes and shuts down the other enemies. The Skiff and supplies remain. The sound dies away. |
| 3.62–5 | Four faint, overlapping blasts approach from different bearings as fragments drift down. Fade to black and bring up Victory. |

## Implementation

The mission result and bonus are recorded before the camera changes. The sequence uses the current board, Overmind model and Skiff position. Only the render objects of the other enemies disappear. Their simulation state, points, salvage and kill counts stay intact. The existing solo Level 1 film still begins on Continue.

The game routes the existing boss sound through progressively lower cutoff frequencies and alternating stereo positions. The private effects bus follows the sound effects volume and disconnects on skip. Music uses the usual music control. No new media download is required.

Click, tap, Space, Enter or Escape skips the fall. Fast halves the duration and Reduce motion keeps the short explosion and Victory transition.

## Checks and follow-up

Run `node tools/tests/overmindfall.js` with a Chromium build supporting H.264 and AAC. It jumps to a forced final shot at the centre and each outside spire. It checks the handoff into the film, debrief and next level, plus skip, mute, score and Reduce motion. The shared camera and spire checks are `gatekeeper.js` and `overmindfx.js`.

For the next documentation sweep, mention the skippable shutdown and Reduce motion option in the Codex mission ending. No rules, controls in play, manual screenshots, README or workbench entries need changes. The developer notes can list the new check beside the other boss tests.
