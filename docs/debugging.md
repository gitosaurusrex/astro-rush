# Debugging and bug reports

The 3D view is great to play in but hard to read off a screenshot: which hex is that turret on, and how high is that rocket? The debug view answers that at a glance, and replay files keep a whole level for later.

## Turn on debug mode

Add `?debug` to the address:

- Online: <https://astro-rush.vercel.app/?debug>
- Locally: `index.html?debug` (see [Development](development.md#run-it-locally))

Nothing changes for players without `?debug`: the debug view lives in its own file, [`debug-view.js`](../debug-view.js), and the game only loads it when `?debug` is in the address.

## The debug view

Press the backquote key `` ` `` or pick **Debug view** in the ☰ menu (it is only there with `?debug`). Press `` ` `` or `Esc` to go back to the game. The view is read-only: game keys do nothing while it's open.

![The debug view in deep space, with a Dart near the Skiff and the outer wall ahead](../design/debug-view/runway.png)

**The board** is the whole level, flattened and turned on its side:

- Forward runs left to right: rows 1–66 along the top and bottom (1–65 before v0.50.0, 1–63 before v0.45.0, 1–36 before v0.24.0), columns A–I down both sides. Every hex prints its own name (`E18`).
- The board is wider than the window, so it is a strip that scrolls sideways on its own: use the mouse wheel, drag it, or use its scroll bar. The header, the history bar and the panels underneath stay where they are, and each panel scrolls up and down by itself. The column letters stay pinned to both edges, and a band above the row numbers names each stretch of the board and its rows.
- The strip follows the Skiff: it scrolls to it when the view opens, at each new turn and when a replay step moves it off screen. **⌖ Skiff** in the bar scrolls back to it.
- The **overview** between the bar and the board is the whole board in one thin strip, one cell per hex, with the Skiff in white and a white frame around the part the board shows. Click or drag it to scroll there.
- Each piece is a chip with an ID: two letters for the type and its number. `TU28` is ray turret 28. Flying pieces add their altitude: `RK33@0` is a homing rocket at ALT 0, and `SK@1` is your Skiff at ALT 1.
- `W3` is a wall 3 levels high. `F2–3` is a force field at ALT 2 and 3. A dashed cyan ring marks a force-field gate.
- A red tint means a gun can hit the Skiff in that hex at its current altitude; darker means an easier hit. Green outlines are this turn's legal moves and the dashed yellow line is where the ray goes.
- Red hatching marks the warned laser lines, each named at its far end: `XF E-SW always` is spire E's crossfire going SW, and `ST S always` is the Gatekeeper's line going S, which its stomp will make erupt. They always hit, and together they cost one shield; in a replay from before v0.51.0 the roll each needed stands there instead (`XF E-SW 4+`). With five spires standing one of them warns of its fan of three (SW, S, SE), and with four or fewer every live spire does, shielded or not. The Gatekeeper marks three, one for each crystal, whatever it has left. In a replay from before v0.54.0 it fires laser beams instead: `GL S` is its own beam going S and `GR` one from its relay. `↳ A61` after a line's name means it bounces off a mirror beside hex A61, and the hatching follows the whole path. Since v0.42.2 a line ends just before the first ground piece in its way, so its hatching stops there and Copy state adds `STOPS before` and the piece. In the arenas only a Pylon can do that.
- An amber hex marked `PF 2` has one of the Gatekeeper's **plasma flares** on it, which burns through 2 more of the player's turns. Flying into one below ALT 3 costs a shield.
- A purple floor is All Range Mode: the approach zone, and the Gatekeeper's arena (rows 31–35) only while the Gatekeeper stands. After it falls the arena is plain hexes again.
- A glowing cyan bar along the back of a row is the **edge force field**: in All Range Mode no move takes the Skiff back past it. It stands behind row 31 in the Gatekeeper's arena and behind row 58 in the approach zone.
- The Gatekeeper (`GK`) walks along row 35 (gold dashes mark its old rail in replays from before v0.54.0). Behind it are a trench on row 36 (each hex reads `PIT W4`) and the sealed inner wall on row 37 (`SEAL W4` in violet). Both stay closed until the Gatekeeper falls and the wall sinks.
- The approach zone (rows 58–63) is the Overmind's arena: 54 open hexes with no guns. A dashed gold ring marks E58, where the fight starts whatever column the Skiff crosses in, until it does.
- A boss's Pylon stands on B60 or H60 in the Overmind's arena, and on B32 or H32 in the Gatekeeper's. The hex of the next one is marked a turn before it rises.
- The Overmind's five spires stand on row 64 (A, C, E, G, I), each reading SHIELD, OPEN or DOWN. Its armour fills rows 65–66 in grey, with OVERMIND written down them in large red letters outlined in black.

![The debug view in the Gatekeeper's arena: the sealed wall and trench, the Gatekeeper's row, its red lines, plasma flares and the edge field](../design/debug-view/arena.png)

**The header** has four lines:

1. The version, seed, level, mode, turn, phase (the game's own ids: `roll`, `move`, `fire` (shown as `fire (Attack step)` since v0.41.1, when the step was renamed), `anim`, `over`), thrust die (`NO DICE` in a boss fight) and thrust left, whether the shot is used, the aim, any perk with its uses left ("2 shots left", "until hit"), a banked perk and the **Die rolls** setting. While a die roll is on screen it also says `ROLLING NOW` with the roll's name, die and result.
2. The Skiff's hex, altitude, shields, fuel, score and stretch of the board, whether All Range Mode is on, where the edge field stands, `ON WARNED LINE` with the line's name when the Skiff sits on one, and `PULSE ALT 1 · one shield, no roll` while the last spire's altitude pulse is locked.
3. The Gatekeeper (its hex, its crystals left, such as `2/3 crystals (SW S)`: `SW` is the left one, `S` the middle and `SE` the right, `SHIELDED` while its shield is up, awake or asleep until row 29, how far it walks next and the two hexes that can take it to, such as `walks 4 to A35 or I35`, the wall sealed or open, or down; once it is down, `CHECKPOINT set: Continue flies on from row 31` with the continues used so far) and the Overmind (spires down, shielded and open; the shields it holds, what it started with and the sector Pylons down; the turns until its Pylon's next shield, or until the next Pylon and where; the row its crossfire and rockets start: 58, as you enter its arena).
4. The number of legal moves, where the ray goes and the warned lines, ending in `always hit, one shield` in a boss fight.

**Every piece in play** is listed under the board, nearest the Skiff first, with its hex, altitude (`h1` is the height of a ground piece), hit points, distance and a note such as `HITS SKIFF 5+`, `in ray line 4+` or `+4 fuel`. A homing rocket's note says how far it flies next (`2 hexes next` on its first flight, then 3). Pieces that can drop salvage add the d20 a kill needs (`salvage 17+`; it gets easier when your shields or fuel are low). The Overmind's Pylon says when its next shield is due (`shield in 2`), the Gatekeeper's that it shields it while it stands, and both what they give. The Gatekeeper's note says whether it's awake, its crystals, how far it walks next, the lines it will stomp and whether the Skiff is on one (in red); the Overmind's names its open spires and every warned crossfire line. A salvage canister says what it holds, how many moves are left to collect it, and whether it goes to the bank (the Gatekeeper's perk). An ion tower or Pylon that took an armour hit shows it in HP (`1/2`). Destroyed pieces are listed underneath.

| Chip | Piece | Chip | Piece |
|---|---|---|---|
| `SK` | your Skiff | `FU` | fuel pod |
| `TU` | ray turret | `RE` | repair cell |
| `IO` | ion tower | `PY` | Pylon |
| `SC` | scanner dish | `DA` | Dart |
| `RK` | homing rocket | `OM` | OVERMIND |
| `SV` | salvage canister | `GK` | Gatekeeper |

### History

The view saves the state at the start of every turn of the level. The Skiff's path is drawn on the board with turn numbers. `T7` marks where turn 7 started, and the dot is red if the Skiff was hit during that turn. Each Continue from the Gatekeeper's arena (v0.44.0) starts a new stretch of path back in the arena, its first dot ringed and labelled `C1`, `C2` and so on. Step back through earlier turns with `←` `→` or the slider; a pink REPLAY banner shows which turn you're looking at, and **Live** jumps back to now. The panel on the right lists the ship's log grouped by turn.

![Replaying an earlier turn](../design/debug-view/replay.png)

## Copy state

**Copy state** copies everything as plain text: the header, the legal moves, the ray, the All Range Mode rows and the edge field, `OVERMIND FIGHT starts on E58` until the Skiff enters, every warned line with its hexes (`CROSSFIRE XF E-S …, always hits`, `STOMP LINE ST S …`, and `SKIFF ON IT`), the sealed wall, shields that are still building or dismantling (live only), walls and force fields, every piece, and the level's history turn by turn.

![The Overmind's arena with four live spires: every warned line of their volley and the edge field](../design/debug-view/zone.png)

Paste it into a bug report or a chat. In the browser console, `__astroRush.debugDump()` returns the same text.

## Replay files

**Export replay** saves the level as a `.json` file (about 10 KB a turn), named after its seed, level and turn, such as `astro-rush-replay-seed944305183-L1-T7.json`. It holds every recorded turn, the events by turn and a copy of the rules the drawing needs, so it still opens after the game changes.

The file's `formatVersion` is 5 since v0.54.0. It adds the Gatekeeper's stomp: `gems` on the Gatekeeper, the crystals it has left (`SW` left, `S` middle, `SE` right); `S.posts`, the plasma flares burning (`{x, y, t}`, `t` the player's turns left); and `KEEP_EDGE` in the rules, the columns it keeps clear of one side on its last side crystal. Since v0.54.2 the rules also carry `KEEP_RETURN`: a wounded Gatekeeper outside those columns walks on until it is back inside them. Without it, the viewer shows the shorter walk of the time. `S.lance` holds the lines it stomps next. A file without `S.posts` is from before that and is drawn with its laser beams, relay and rail.

Format 4 (v0.51.0) records the boss fights' own state (`S.df`: the settings, the shields held and the Pylon clocks), `boss` on the Pylons that rise in a fight, `sh` on a shielded Gatekeeper and `step`, the hexes it walks next, and `S.was`, the hex and altitude the turn started on, which a boss aims at while Ghost signal runs. A file without `S.df` is from before that and is drawn with the dice rules. Files from v0.48.0 on also carry `FIGHT_START` in their rules, the hex the Overmind fight starts on, and files from v0.49.0 and v0.50.0 the Gatekeeper's heading (`dir`) and the longest walk (`KEEP_STRIDE`).

Format 3 (v0.45.0) records whether a rocket is still on its first flight (`fresh`), the altitude a pulse has locked (`pulse`), and on each warned line how many of its hexes come before the mirror (`direct`), and the rules add the first flight's length. Format 2 (v0.37.1) added the Gatekeeper's wake row, the Overmind's crossfire and rocket rows, the sealed wall's height, the warned lines' rolls, the approach zone's edge and which pieces drop salvage, and each turn adds its salvage needs (`sneed`) and the Die rolls setting (`dice`). Since v0.44.0 a turn may also carry the checkpoint, but only as a flag: `S.cp` is true once it is set (the game itself holds a whole copy of the state there), and `S.start.conts` counts the continues. The viewer still opens formats 1 to 4, the first three on the shorter boards they were recorded on. Format 1 files draw everything they recorded, without the rolls on warned lines or the salvage needs, and with an edge field only in the arena.

To open one later, use the replay viewer, [`tools/replay.html`](https://astro-rush.vercel.app/tools/replay.html) (or `tools/replay.html` in your copy of the repo). Drop the file on the page or pick it. You get the same view and turn slider, starting on the last turn, without loading the game at all.

![The replay viewer](../design/debug-view/replay-viewer.png)

## The boss fight playtest

With `?debug`, **☰ → Boss fight playtest** starts either boss fight on the game's own rules, with settings that make it harder or easier. The form writes them to the address, so copying the address shares the setup, and Restart replays the same fight.

- `?debug&fight=gatekeeper` opens the game in the Gatekeeper's arena, past the title, with the rest of the mission ahead (`?debug&keeper` does the same). `?debug&fight=overmind` starts at the Overmind.
- For either fight: `hull=1`–`4`, `fuel=1`–`30`, `seed=`, `perk=lock`, `ghost`, `overcharge`, `deflector` or `coldburn` (the perk you start with), `pylons=0`–`2` (sector Pylons already destroyed; at the Gatekeeper `0` or `1`), and `near`, which starts two hexes from the boss, where the Skiff's turn to face its target shows best.
- For the Overmind: `shields=1`–`4` (starting shields), `rockets=1` or `2` (in flight at once) and `spires=1`–`5`.
- For the Gatekeeper: `stride=1`–`6` (the longest walk), `keeper=A`–`I` (the column it starts on) and `crystals=` (the ones it has left: `1` left, `2` middle, `3` right, so `crystals=13` has lost the middle one).

The rules, the settings and the simulated numbers are in [`design/diceless-bosses/`](../design/diceless-bosses/README.md), and for the Gatekeeper's stomp in [`design/gatekeeper-fight/`](../design/gatekeeper-fight/README.md).

## The DEFEAT and debrief screens

`?debug&defeat=` opens the game on the DEFEAT banner of whatever brought you down, without playing: `gatekeeper`, `turret`, `tower`, `dart`, `overmind`, `rocket`, `field` (a force field) or `fuel`. Add `&cp` for the Continue card.

`?debug&debrief=victory` or `?debug&debrief=defeat` opens the game on that debrief as its numbers start to tally, with set stats, without playing.

## The Overmind playtest

The older playtest is for looking at one phase of the Overmind. With `?debug`, **☰ → Overmind playtest** jumps straight into its arena at any phase, without flying there. Pick the spires left, shields, hull, fuel, whether mirrors and multi-spire fire are on, and what the last spire uses, then start. It replaces the current run. The address takes the same choices, so a setup can be shared as a link:

- `?debug&overmind=lab` then **Start 1 Player Game**: three spires, seed 10101, two shields, 4 hull, 14 fuel.
- Add any of `spires=1`–`5`, `shields=0`–`2`, `hull=1`–`4`, `fuel=1`–`30`, `seed=`, `mirrors=0`, `multi=0` (one fan a turn at every phase), `final=rocket` (the last spire keeps launching rockets instead of pulsing) or `surge=1` (that last rocket flies 3 hexes at once).
- `?debug&overmind=entry` starts one row short of the arena, to fly in and see the entrance. `?debug&overmind=reveal` plays the entrance straight away.

The seed fixes the dice and launch altitudes, so the same actions from the same setup play out the same way. The seed alone doesn't record what you did: export a replay for that. The design notes and simulated win rates are in [`design/overmind-playtest/`](../design/overmind-playtest/README.md).

## Reporting a bug

1. Play with `?debug` in the address, so the level is recorded from turn 1. Turns before the debug view loaded aren't recorded.
2. When something goes wrong, press `` ` `` and then **Export replay**.
3. Attach the replay file to the issue or chat and say which turn it happened on. A screenshot of the debug view or the **Copy state** text works too, but the replay file has every turn.

## Test helpers

With `?debug`, `window.__astroRush` also has helpers for testing in the browser console or a script:

| Helper | What it does |
|---|---|
| `forceRolls(...values)` | Queues d6 results for the next rolls, in order: thrust, shots and enemy fire. Boss fights roll nothing (v0.51.0), so nothing in them uses the queue: not thrust, shots, shields or the Gatekeeper's walk |
| `forceSalvage(...values)` | Queues d20 results for the next salvage rolls |
| `clearRolls()` | Empties both queues |
| `roll(tag, need, mine, opt)` | Plays one roll (the void unless Die rolls is Off) and resolves to its value |
| `void` | The roll on screen: `{on, t, word, tag, v, die, gl, at}`; `at` is where its void opened, `{x, y, R, corner}` in stage pixels (`corner`: the desktop's top-left space, since v0.40.1). On a desktop `R` is the solid disk's radius, and the soft edge fades out to 1.28 R (v0.41.7). It is still one size per window, framed on the middle column |
| `snapCamera()` | After staging a shot with `syncRP()` (which also shows or hides the Overmind's arena to match where the Skiff is), finish the camera follow immediately and refresh the next reflection. Only available with `?debug`. |
| `gl()` | Reports the active pixel ratio, shadows, deck pixels per unit, mirror dimensions (null on the lighter paths), texture and geometry counts and most recent render calls. |
| `voidAt(ms)` | Holds the void at that moment of its timeline (for screenshots); `voidAt(null)` lets it run |
| `kill(piece, award)` | Destroys a piece (pass the piece object from `S.ents`; `award` true also scores it and gives its pickup) |
| `setShields(overmind, sections)` | Puts the Overmind's shields on those spires (0 to 4, for A, C, E, G and I), as its turn does: the old sleeves dismantle, then the new ones build (at once under Reduce motion) |
| `bossAnswer(option)`, `answerNote()` | What the boss will do if the turn ends at that option (`{x, y, a}`), null outside a boss fight; and the course plotter's line about it for the previewed hex |
| `lightPosts()` | The plasma flares on the board: where each is, how tall, wide and bright it is at this moment, whether it is falling, and the ms until it goes up |
| `stomp(v)`, `charge(v)` | The Gatekeeper's stomp pose and its crystals' charge. Pass values to hold one for a still; both return the current values |
| `keeperParts()` | Which of the Gatekeeper's legs, feet and crystals show, and how high each foot is off the deck |
| `cine` | The kill scene and the Overmind's entrance as they play: whether the film camera runs, the sealed wall's height (`gate`), the trench's pieces (`pit`) and the arena's rows |
| `keeperPose(x, f)` | Puts the Gatekeeper on column `x`, a share `f` (−1 to 1) of the way into a step to the next one, for stills. Returns how far each leg reaches into the wall, 0 when it is clear |
| `rules.DiceFree` | The boss fights' shared rules ([`dicefree.js`](../dicefree.js)) |
| `raiseEdge(row)` | Raises the edge force field behind that row (internal row numbers, one less than the board's) |
| `edge` | The 3D edge field: `{on, y0, k, fx}` |
| `dropAt(x, y, kind, perk)` | Drops a salvage canister there (`kind` shield, fuel or perk) |
| `lanceLines(x)`, `crossLines(closed, ents)` | The Gatekeeper's three lines from column `x`, and every spire's lines; set `S.lance` or `S.cf` to one to warn of it (then `refresh()`). Since v0.42.2 each line is cut short by the first ground piece in its way (`cfLive`): `hexes` is where it reaches, `full` the whole line and `stop` the piece it ends on. `cutCrossfire()` runs after every kill, so a line runs on once that piece is gone |
| `startArenaLab(params)`, `labStats()` | Starts an [Overmind playtest](#the-overmind-playtest) from a `URLSearchParams`; the turn, how many reachable hexes are clear of the warned fire and rocket, and the damage taken from each source |
| `planVolley(ship, overmind, ents, turn, settings)` | The crossfire the Overmind would warn of for that position (from [`overmind.js`](../overmind.js)) |
| `rules.altitudeVolley(ship, ents, cells, fan)` | The last spire's choice: the altitude it would lock and the beams left with it, or `pulse: null` when a dodge isn't affordable |
| `mirrors()` | The edge mirrors that are up, how far each has opened and where |
| `rocketStep(rocket, ship, ents, prev)` | One hex of a homing rocket's flight, steering round ground pieces (v0.44.4); `rules.rocketForecast` gives the whole next flight and whether it hits, and `rules.rocketLimit` how many hexes it flies |
| `domainInfo()` | The Overmind's arena scenery: whether it is showing, the gas in front of it, the entrance (`entry`, `dawn`, `darkFloor`, and `cam` while the film's camera runs), the pulse wedges (`stand`, 0 to 1, how far the last spire's camera and wedges have come, and `pulseLit`), the view's `halfHeight` and the collapse |
| `openModal(html)` | Opens any dialog, such as the Rules sheet's template |
| `pipInfo(id)` | A piece's health pips: how many show, how many are in the target outline, whether they write depth, and where each pip and its deck mirror image land on screen (v0.42.1) |
| `pipMeshes(id)` | The pip meshes themselves, for counting draws |
| `solidHit(obj)` | Whether a mesh hit can take a click: only a solid, visible body, never a line, additive glow or hidden part |
| `kch`, `och` | The Gatekeeper's and the spires' crystal charge, 0 to 1 (`och` keyed by spire and face, such as `2SW`) |
| `shb`, `shieldSleeves()` | Build levels of shields powering up or down, by spire; each spire's sleeve, whether it shows and its build level |
| `debugView(on)` | Opens or closes the debug view |
| `debugDump()` | The Copy state text |
| `debugReplay()` | The replay file's contents as an object |
| `debugHistory()` | The recorded turns and which one is on show |

`window.__astroRush.S` is the game state itself, with or without `?debug`. The headless checks in [`tools/tests/`](../tools/tests/README.md) use all of this; `node tools/tests/debugview.js` checks the debug view, the export and the replay viewer.
