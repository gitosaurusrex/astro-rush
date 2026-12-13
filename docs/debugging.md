# Debugging and bug reports

The 3D view is great to play in but hard to read off a screenshot: which hex is that turret on, and how high is that rocket? The debug view answers that at a glance, and replay files keep a whole level for later.

## Turn on debug mode

Add `?debug` to the address:

- Online: <https://gitosaurusrex.github.io/astro-rush/?debug>
- Locally: `index.html?debug` (see [Development](development.md#run-it-locally))

Nothing changes for players without `?debug`: the debug view lives in its own file, [`debug-view.js`](../debug-view.js), and the game only loads it when `?debug` is in the address.

## The debug view

Press the backquote key `` ` `` or pick **Debug view** in the ☰ menu (it is only there with `?debug`). Press `` ` `` or `Esc` to go back to the game. The view is read-only: game keys do nothing while it's open.

![The debug view in the approach zone](../design/debug-view/runway.png)

**The board** is the whole level, flattened and turned on its side:

- Forward runs left to right: rows 1–63 along the top and bottom (1–36 before v0.24.0), columns A–I down both sides. Every hex prints its own name (`E18`).
- The board is wider than the window, so it is a strip that scrolls sideways on its own: use the mouse wheel, drag it, or use its scroll bar. The header, the history bar and the panels underneath stay where they are, and each panel scrolls up and down by itself. The column letters stay pinned to both edges, and a band above the row numbers names each stretch of the board and its rows.
- The strip follows the Skiff: it scrolls to it when the view opens, at each new turn and when a replay step moves it off screen. **⌖ Skiff** in the bar scrolls back to it.
- The **overview** between the bar and the board is the whole board in one thin strip, one cell per hex, with the Skiff in white and a white frame around the part the board shows. Click or drag it to scroll there.
- Each piece is a chip with an ID: two letters for the type and its number. `TU28` is ray turret 28. Flying pieces add their altitude: `RK33@0` is a homing rocket at ALT 0, and `SK@1` is your Skiff at ALT 1.
- `W3` is a wall 3 levels high. `F2–3` is a force field at ALT 2 and 3. A dashed cyan ring marks a force-field gate.
- A red tint means a gun can hit the Skiff in that hex at its current altitude; darker means an easier hit. Green outlines are this turn's legal moves, the dashed yellow line is where the ray goes, and red hatching marks the Overmind's crossfire lines (`XF1`, `XF2`).
- The Overmind's five spires stand on row 61 (A, C, E, G, I), each reading SHIELD, OPEN or DOWN. Its armour fills rows 62–63 in grey.

**The header** has the version, seed, level, mode, turn, phase, thrust die and thrust left, whether the shot is used, the aim, any perk with its uses left ("2 shots left", "until hit") and a banked perk. Under that are the Skiff's hex, altitude, shields, fuel and score, and the Overmind's spires down and open spires.

**Every piece in play** is listed under the board, nearest the Skiff first, with its hex, altitude (`h1` is the height of a ground piece), hit points, distance and a note such as `HITS SKIFF 5+`, `in ray line 4+` or `+4 fuel`. Destroyed pieces are listed underneath.

| Chip | Piece | Chip | Piece |
|---|---|---|---|
| `SK` | your Skiff | `FU` | fuel pod |
| `TU` | ray turret | `RE` | repair cell |
| `IO` | ion tower | `PY` | Pylon |
| `SC` | scanner dish | `DA` | Dart |
| `RK` | homing rocket | `OM` | OVERMIND |
| `SV` | salvage canister | | |

### History

The view saves the state at the start of every turn of the level. The Skiff's path is drawn on the board with turn numbers. `T7` marks where turn 7 started, and the dot is red if the Skiff was hit during that turn. Step back through earlier turns with `←` `→` or the slider; a pink REPLAY banner shows which turn you're looking at, and **Live** jumps back to now. The panel on the right lists the ship's log grouped by turn.

![Replaying an earlier turn](../design/debug-view/replay.png)

## Copy state

**Copy state** copies everything as plain text: the header, the legal moves, the ray, crossfire lines, walls and force fields, every piece, and the level's history turn by turn. Paste it into a bug report or a chat. In the browser console, `__astroRush.debugDump()` returns the same text.

## Replay files

**Export replay** saves the level as a `.json` file (about 10 KB a turn), named after its seed, level and turn, such as `astro-rush-replay-seed944305183-L1-T7.json`. It holds every recorded turn, the events by turn and a copy of the rules the drawing needs, so it still opens after the game changes.

To open one later, use the replay viewer, [`tools/replay.html`](https://gitosaurusrex.github.io/astro-rush/tools/replay.html) (or `tools/replay.html` in your copy of the repo). Drop the file on the page or pick it. You get the same view and turn slider, starting on the last turn, without loading the game at all.

![The replay viewer](../design/debug-view/replay-viewer.png)

## Reporting a bug

1. Play with `?debug` in the address, so the level is recorded from turn 1. Turns before the debug view loaded aren't recorded.
2. When something goes wrong, press `` ` `` and then **Export replay**.
3. Attach the replay file to the issue or chat and say which turn it happened on. A screenshot of the debug view or the **Copy state** text works too, but the replay file has every turn.

## Test helpers

With `?debug`, `window.__astroRush` also has helpers for testing in the browser console or a script:

| Helper | What it does |
|---|---|
| `forceRolls(...values)` | Queues d6 results for the next rolls, in order: thrust, shots, enemy fire, shields, Gatekeeper slides |
| `forceSalvage(...values)` | Queues d20 results for the next salvage rolls |
| `clearRolls()` | Empties both queues |
| `roll(tag, need, mine, opt)` | Plays one roll (the void unless Die rolls is Off) and resolves to its value |
| `void` | The roll on screen: `{on, t, word, tag, v, die, gl}` |
| `voidAt(ms)` | Holds the void at that moment of its timeline (for screenshots); `voidAt(null)` lets it run |
| `kill(piece, award)` | Destroys a piece (pass the piece object from `S.ents`; `award` true also scores it and gives its pickup) |
| `slideShields(overmind, dir)` | Moves the Overmind's shields one live spire (`dir` −1 left, 1 right), as its turn does: the old sleeves dismantle, then the new ones build (at once under Reduce motion) |
| `kch`, `och` | The Gatekeeper's and the spires' crystal charge, 0 to 1 (`och` keyed by spire and face, such as `2SW`) |
| `shb`, `shieldSleeves()` | Build levels of shields powering up or down, by spire; each spire's sleeve, whether it shows and its build level |
| `debugView(on)` | Opens or closes the debug view |
| `debugDump()` | The Copy state text |
| `debugReplay()` | The replay file's contents as an object |
| `debugHistory()` | The recorded turns and which one is on show |

`window.__astroRush.S` is the game state itself, with or without `?debug`. The headless checks in [`tools/tests/`](../tools/tests/README.md) use all of this; `node tools/tests/debugview.js` checks the debug view, the export and the replay viewer.
