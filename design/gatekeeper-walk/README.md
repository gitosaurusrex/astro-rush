# The Gatekeeper's walk (v0.49.0)

The ask: instead of rolling to move 1 hex at a time, could the Gatekeeper roll to move more than one, like thrust?

**Built:** it rolls a d6 and walks that many hexes along its rail (`keeperWalk` in `index.html`), turning back at the ends. Its heading (`dir` on the piece) is fixed before you move and shown by three gold arrows on the rail, on its scan card and in the debug view. Only the distance is left to the die. If the walk would end on the Skiff it goes one hex further, lifting over it. `TUNE.keeperStride` is how far a 6 takes it: 6 is a hex a pip, 3 is 1 to 3 hexes.

![The arrows show its heading](heading.png)

Play it: `?debug&fight=gatekeeper` opens in the arena. `stride=1`-`6`, `hull=1`-`4`, `fuel=1`-`30` and `seed=` are optional.

## The options, simulated

800 fights each in an otherwise empty arena, the simulator's greedy one-turn pilot, 4 shields and 24 fuel at the start. That pilot doesn't read the arrows, so a player who does should fare better.

| How it moves | Hexes moved a turn (net) | Turns to beat it | Fuel, 9 in 10 fights at most | Shields lost | Beaten |
|---|---:|---:|---:|---:|---:|
| 1 hex: 1-2 left, 3-4 hold, 5-6 right (until v0.48.1) | 0.57 | 5.1 | 7 | 0.40 | 100% |
| 3 left to 3 right on one die, no warning | 1.51 | 5.1 | 7 | 0.48 | 99.9% |
| 1 to 3 hexes, heading shown (`stride=3`) | 1.36 | 5.1 | 7 | 0.47 | 100% |
| **1 to 6 hexes, heading shown (built)** | 2.00 | 5.3 | 8 | 0.52 | 99.9% |
| 1 to 6 hexes, random side | 2.08 | 5.1 | 7 | 0.43 | 100% |

The worry was a chase that burns fuel. It doesn't happen: the Skiff can hit from three lines, so a long walk still lands near one of them, and a fight lasts about as long as before. Over 500 whole missions (`node tools/hex-sim/sim.js 500 keeper now`), the pilot beat the Gatekeeper in 89.0% (88.6% before) with 19.5 fuel left (19.9 before), and won 35.0% (38.0% before; the difference is about the size of the noise at 500 missions). The table was run with the walk treating the Skiff as a rail end; the built rule steps over it.
