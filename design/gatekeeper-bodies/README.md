# The Gatekeeper's body

The Gatekeeper was a lone crystal spire until v0.50.0. The owner asked for something that isn't a spire, a mobile weapon by the makers of the Overmind, and picked the **Stilt** from the four bodies below.

![The spire, the first walker, and the walker as it stands now](before-after.jpg)
![On a phone](phone.jpg)
![Its fall](fall.jpg)

## As built

- `buildKeeper` in `index.html`: a hex hull and three blade legs in the Overmind's black walls with falling light, joined only by red light. No joints, bolts or hinges.
- `KEEP_GUNS` holds the three crystals, one for each beam: on the hull (S) and the two front legs (SW, SE). Beams and warning lines start there.
- `KEEP_LEGS` holds the feet: the front two along the SW and SE beams, the third straight back, all at the edge of its own hex.
- `PIT_Y` is the row between its track and the wall, a dark trench. Its cells are sealed like the wall's (`pit: true` marks them), so nothing flies in behind the Gatekeeper, where no beam reaches. They open with the wall. Sector A gained a row for it (`A_ROWS` 19), so the arena keeps its five rows.
- `keeperGait` moves the legs, one step for each hex of the walk in `keeperPhase` (320 ms a hex, 560 ms when it is a single hex). How far it walks is [its own study](../gatekeeper-walk/README.md).
- `keepTouch` is an unseen solid between the legs, so a tap on the middle of it still scans it.
- `?debug&fight=gatekeeper` lands in the arena; `&keeper=B` stands it on column B, `&stride=3` shortens the walk. `__astroRush.keeperPose(x, f)` holds it part of the way through a step and returns how deep each leg is in the wall.

## Why the extra row

The study's third leg stood behind the hull, inside the wall on every other column, so the walker looked two-legged. The first fix pulled that foot into its own hex, off to one side. All three legs showed, but it stood askew and no longer pointed at the hexes it covers. The owner's answer was to move its track a row forward. Missions simulated with the row and the longer walk (1,500, `node tools/hex-sim/sim.js 1500 keeper now`): Gatekeeper beaten 89.8%, 19.5 fuel left, 37.9% won, about the same as without the row (89.0%, 19.5 and 35.0% over 500).

## The study

![The four bodies at rest](four-bodies.jpg)
![Each one sliding, firing and down to its last hit](in-action.jpg)

| | Idea | Slide | Damage |
|---|---|---|---|
| **Stilt** (picked) | A walking gun on three blades | Steps across, a leg at a time | Pips only |
| **Tumbler** | A hexagonal gate standing on the rail round a crystal that never turns | Tips over one face for each hex | Pips only |
| **Shoal** | Loose hex plates round a crystal | The plates stream after the crystal | A third of the plates goes with each hit |
| **Trio** | Three small craft with one mind, one for each beam | One after another | One craft falls with each hit and the leader takes over its beam |

The study's code is in commit 74735db.
