# Release fixes for v0.54.2

## Audio Workbench

The editor, game and loudness check now share cue spacing and the end-of-turn delay. With die rolls off, the two enemy shots start at 0 and 130 ms, the hit at 60 ms and the chime at 200 ms. Manually set start times stay fixed. The captures below use the same scene with no edits. Effects that use noise vary between renders.

| Before | After |
| --- | --- |
| ![Two shots and a chime start together, peaking at +3.5 dBFS](before-timing.png) | ![Staggered cues peak at −3.0 dBFS](after-timing.png) |
| ![The old Backup tab saved edited sounds only](before-export.png) | ![The full backup includes projects, takes, stars and custom scenes](after-export.png) |

## Moving sites

The old editor address checks for its two storage keys. With neither present, it forwards immediately. With saved work, it offers a local download and a link to the new site. No edits are sent across origins. Import asks before replacing the corresponding stores and rolls back the first write if the second fails. Sound-only files still merge into the editor.

![Recovery page shown for existing Workbench data](pages-recovery.png)

## Rules and replays

The Gatekeeper now completes a short stride to the first legal column when a hit narrows its range. If the Skiff occupies that stop, the existing extra step still applies. The game, simulator and autopilot share the walk. Format 5 replays carry the optional `KEEP_RETURN` flag so older files keep their original destinations.

## Verification

- `node tools/tests/music.js` checks both mute and track replacement while playback starts.
- `node tools/tests/gatekeeper.js` covers both remaining side crystals, every column, both directions, six strides and Skiff positions.
- `node tools/tests/debugview.js 3` checks the old and new replay rules.
- `node tools/tests/migration.js` builds the Pages artifact, follows old section links and round-trips the download, including invalid input, cancellation and a simulated storage failure.
- `node tools/tests/sfxbench.js` and `node tools/tests/sfxstudio.js` cover timing, playback, saved projects and edits.
- `node tools/tests/entrymix.js` measures the effects bus during the two entrance cues. It now includes the rumble fade and source gain.
