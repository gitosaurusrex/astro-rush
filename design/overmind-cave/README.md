# The Overmind's arena: crescent, pit and shattered mirror

Built in v0.48.0. The brief: a wider, symmetrical Overmind with staggered hex towers; machinery that flashes with each hit and glows redder as it weakens; and the mood of a machine's underground prison. Three rounds of sketches led here.

| Full health, desktop | One spire left, desktop |
| --- | --- |
| ![Pale blue outlines, five spires](desktop-5.jpg) | ![Bright red outlines, one spire](desktop-1.jpg) |

| Phone, two spires left | The shockwave, 0.3 s after spire I falls |
| --- | --- |
| ![The arena in portrait](phone-2.jpg) | ![White light spreads from the fallen spire on the right](shockwave.jpg) |

![The outlines at five, four, three, two and one spires: pale blue, lilac, pink, rose and red](glow-steps.jpg)

[Clip: the arrival, one hit at each spire count, and the fall](arena.mp4)

## What was decided

| Question | Picked | Turned down |
| --- | --- | --- |
| The wider front | A crescent. Towers only ever merge diagonally | Straight wings, twin bastions, towers merged up a column |
| The back wall | A shattered mirror: large shards that reflect and refract the arena | Vertical slabs, bismuth steps, crystal blades, a kaleidoscope |
| The ground | The pit: the arena stands alone on columns over an abyss | A floor running to the horizon, rough rock, catwalks |
| The hit | Pale blue outlines that turn a step redder and brighter with every lost spire, and a shockwave from the spire that fell | Every outline flashing at once; red from the first hit |
| The towers' feet | None. The crescent's towers run down into the abyss, falling light and outlines included. The towers on solid ground lose the line round their foot. The five spires keep theirs, because their outlines show which are open, shielded or down | A border at floor level |
| The camera | Landscape stands back 19.5% and centres half a row further up. Portrait stays | |
| Where the fight starts | E57, the middle of the back row, wherever you cross | The hex you flew to |

## Rules it touches

Only the last row of that table. `FIGHT_START` in `index.html` holds the hex. The Skiff keeps its altitude, fuel and shields, and moves while the curtain is closed. The autopilot and `tools/hex-sim/sim.js` read the same constant.

In 1,000 simulated missions the greedy pilot won 48.0%, against 52.1% before. Fights run a little longer (6.9 turns against 6.4 on average), because a deep entry no longer saves the flight up the arena.

Everything else is scenery. The crescent, the shards and the columns have no hit box, stop no beam and never use the mission's dice. `arenaset.js` checks that none of it hides a playable hex or a spire.

## How it is drawn

- **Crescent** (`buildCrescent` in `index.html`). The footprint is `OvermindArena.CRESCENT`, mirrored. All 30 towers are one mesh, 15 units deep, drawn nearest first. Below the floor their shader skips the lighting and shows only the falling light.
- **Pit** (`overmind-arena.js`). A 32 × 32 mask tells the floor shader which hexes still stand. The rim gets real columns.
- **Outlines.** Ribbons that keep their width on screen. `OvermindArena.damageColor` holds the five colours, pale blue to red, for the outlines, the machines and the falling light. The spires keep their own colours, so open, shielded and fallen ones read as before.
- **Shockwave.** It travels 17 units a second from the fallen spire and flares once. There is one flash per hit, well under the three a second that [WCAG 2.3.1](https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html) allows, and none with Reduce motion.
- **The last spire.** `lastStand` in `index.html` runs one clock, `domain.stand.k`, over 1.6 s when the second-to-last spire falls. It eases the portrait camera back and raises the four pulse wedges (`createPulseArray` in `domain.js`): each climbs out of the abyss, then unfolds on its inner edge. They stay for the rest of the fight. Their lamps burn only while a pulse is locked. A fight that opens on its last spire, and Reduce motion, start with both in place. [Clip, on a phone screen](last-spire.mp4).
- **Shards.** One live picture of the arena, taken by a fixed camera, is sampled by every facet at its own angle. Shards never show other shards. Glass cools and dims what it shows, so a reflected outline doesn't pass for a real one.

| Graphics | The shards' picture | Its size |
| --- | --- | --- |
| Full | Up to 20 times a second. The deck's reflection is off in this arena, so this takes its place | 1088 × 640 |
| Standard | Up to 10 times a second, only while something moves | 816 × 480 |
| Lite | Once a turn, and when the Overmind changes | 544 × 320 |

Draw calls a frame, three spires, measured in headless Chromium:

| | Before | Now | Each new picture |
| --- | --- | --- | --- |
| Full, 1440 × 900 | 279 | 288 | 202 |
| Standard, 390 × 844 | 262 | 271 | about 200 |

Running the crescent's towers down into the abyss added no draw calls. In a software renderer, where the CPU draws every pixel, a frame took about 59 ms before and after on the phone-sized Standard view, and about 387 ms against 337 ms on Full (15% more). A graphics card should feel it less.

Frame rate and heat on a real phone have not been measured.

## Try it

Run `node tools/tests/arenaset.js` from the repo root. In the game: [entry](../../index.html?debug&overmind=entry), [three spires](../../index.html?debug&overmind=lab&spires=3&seed=10101), [last spire](../../index.html?debug&overmind=lab&spires=1&seed=10101).
