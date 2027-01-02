# Reflected crossfire · C-R

**Use the safeguard for a playtest.** The mirrors substantially reduce late-game maneuvering room. The change in mission wins is too small to establish a difficulty increase with this pilot. Nothing here changes the browser game or its graphics.

## Rules tested

Start with [configuration C](../overmind-arena-c/README.md) on the open 9×6 board. Pick the firing spire using the ordinary direct fan. Keep the same rockets, accuracy, damage, fuel, shields, entry sequence and spire-cancellation rule. No pulse.

- Five or four live spires use the original fan.
- At three, turn one diagonal at its last side-column hex. Prefer the longer return and alternate tied sides by turn parity. This uses no extra randomness.
- At two or one, reflect both eligible diagonals. A and I have just one incoming diagonal on the board. The other would point off the board from the start.
- Continue toward the rear until leaving the arena or reaching the opposite side. A line can turn once. The full path is part of the warning before movement. Any intersection gets one crossfire roll, even if the first die misses. A rocket can still hit independently.
- The extra **guarded** run checks the current hex and neighbors before issuing the warning, without looking at future dice. If the fan covers every option, try each single reflection in preference order, then the direct fan. This guarantees a fan escape on the open board. Rockets, rams and fuel can still prevent a safe move.

## Comparison

Each arm ran 2,000 level-one missions using the same greedy pilot with simplified perks and the same seeds `1000 + 7i`, starting at i = 0. The rerun of C reproduces the earlier totals. All arms reached 1,769 arena decisions at entry, with identical opening-phase results. The first player turn after the launch starts the arena clock. Phase counts use the warning in play when the player decides.

| Measure | [C](C.json) | [C-R](CR.json) | [C-R guarded](guarded.json) |
|---|---:|---:|---:|
| Wins | 1,048 | 1,038 | 1,038 |
| Mission win rate | 52.4% | 51.9% | 51.9% |
| Win rate after entry | 59.2% | 58.7% | 58.7% |
| Crossfire / rocket / fuel losses | 261 / 362 / 98 | 269 / 363 / 99 | 270 / 362 / 99 |
| Median / 90th percentile arena turns | 6 / 9 | 6 / 9 | 6 / 9 |
| Mean fuel spent after entry | 6.31 | 6.31 | 6.31 |
| Turns with fuel for a move or hold | 11,202 | 11,195 | 11,198 |
| Of those, no way off the fan | 0 | 9 | 0 |
| Of those, no route clear of both threats | 1,525 | 1,557 | 1,555 |
| Damage from both on the same turn | 194 / 11,311 | 200 / 11,305 | 198 / 11,308 |

The two mirror rules won on exactly the same seeds. Compared with C, 21 wins became losses and 11 losses became wins. The paired mean difference was −0.50 percentage points. Its approximate 95% interval was −1.05 to +0.05 points, using the sample standard error of the 2,000 per-seed differences in win indicators. Dice sequences can diverge as soon as choices or rolls change. These estimates describe one simulated policy.

| Live spires | Survival C / guarded | Mean fan coverage C / guarded | Mean clear hexes C / guarded |
|---|---:|---:|---:|
| 5–4 | 94.7% / 94.7% | 14 / 14 | 15.6 / 15.6 |
| 3 | 89.6% / 89.4% | 14 / 19.8 | 13.6 / 11.5 |
| 2–1 | 69.8% / 69.2% | 14 / 21.7 | 13.7 / 10.9 |

Survival means reaching the next phase or winning. An escape counts each destination once if any reachable altitude works, including holding. It excludes fatal fuel costs, rams, force fields, beams and rocket contact. It is evaluated before firing. A shot, a shield or a missed die can still save the Skiff.

The guarded pilot never faced a hit roll on a hex covered only by a reflection. It faced 213 rolls on intersections. On 42 turns, deleting just the reflected segments from that position would have restored a clear route. Of 1,555 turns with no clear route, on 1,442 the rocket could reach every otherwise safe option even without the fan. Check whether human pilots can read these choices in time before adding further pressure.

## Geometry checks

Spire C can surround B62, G can surround H62, and E can surround E59. The guarded rule eliminated every one-thrust fan trap in 10,800 checks covering 54 hexes, four altitudes, five spires, five live counts and both tie directions. The 6,480 forced resolution checks used every die face, position, altitude and final-phase firing spire. They included 1,056 rolls on return-only hexes and 168 on intersections. Destroying the firing spire canceled its entire fan.

![Original and guarded warnings for each trap](escapes.png)

## Reproduce from the repository root

```sh
node tools/tests/refraction.js
node tools/hex-sim/refraction.js C 2000
node tools/hex-sim/refraction.js CR 2000
node tools/hex-sim/refraction.js guarded 2000
```

Each output includes the ordered win indicators as `winBySeed`. The simulator leaves the original rules active by default. No player documentation, audio, replay or release changes are needed for this study.
