# The Gatekeeper's body

The Gatekeeper was a lone crystal spire until v0.50.0. The owner asked for something that isn't a spire, a mobile weapon by the makers of the Overmind, and picked the **Stilt** from the four bodies below.

![Before, and after on two neighbouring columns](before-after.jpg)
![On a phone](phone.jpg)
![Its fall](fall.jpg)

## As built

- `buildKeeper` in `index.html`: a hex hull and three blade legs in the Overmind's black walls with falling light, joined only by red light. No joints, bolts or hinges.
- `KEEP_GUNS` holds the three crystals, one for each beam: on the hull (S) and the two front legs (SW, SE). Beams and warning lines start there.
- `KEEP_LEGS` holds the feet. The wall closes in on three sides on every other column, so the third foot stays inside the Gatekeeper's own hex, on the right, where the game's camera sees it past the front leg. In the study it stood straight behind the hull, inside the wall.
- `keeperWalk(k, column)` walks any number of hexes, a step for each; `keeperGait` moves the legs. Rules decide how far.
- `keepTouch` is an unseen solid between the legs, so a tap on the middle of it still scans it.
- `?debug&keeper` lands in the arena with the fan warned; `?debug&keeper=B` stands it on column B. `__astroRush.keeperPose(x, f)` holds it part of the way through a step and returns how deep each leg is in the wall.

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
