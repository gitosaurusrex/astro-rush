# Overmind tactics · C-T

**Recommendation.** Keep the one-thrust fan safeguard. Try board-only coordination in a human playtest before investing further in player modeling. Its largest observed effect was at three spires, where a safe route plus a spire shot fell from 45.20% of fueled turns to 42.53%. The four-turn memory changed that to 42.42%.

## Matched missions

Each version used the same 2,000 level-one seeds, `1000 + 7i`, and the same greedy pilot with simplified perks. All three reached the arena 1,769 times. The guarded control reproduced [C-R](../overmind-refraction/README.md) on every seed. This study holds the player policy fixed, so the results describe that policy and do not estimate human win rates.

| Measure | Guarded C-R | C-T board only | C-T adaptive |
|---|---:|---:|---:|
| Mission wins | 1,038 (51.90%) | 1,020 (51.00%) | 1,019 (50.95%) |
| Wins after entering | 58.68% | 57.66% | 57.60% |
| Crossfire / rocket / fuel deaths | 270 / 362 / 99 | 263 / 389 / 96 | 263 / 390 / 96 |
| Median / 90th percentile arena turns | 6 / 9 | 6 / 9 | 6 / 9 |
| Mean fuel spent in arena | 6.31 | 6.29 | 6.30 |
| Both attacks dealt damage, all arena turns | 1.75% | 1.79% | 1.81% |
| No way off the fan, fueled decisions | 0 | 0 | 0 |

One additional ram death occurred with each C-T variant. The pilot’s 73 wins that became losses with adaptive C-T were offset by 54 losses becoming wins. Compared with guarded C-R, the estimated change is −0.95 percentage points (approximate paired 95% interval −2.05 to +0.15). Compared with board-only C-T, adaptive C-T lost eight and gained seven (−0.05 points, interval −0.43 to +0.33). Intervals use 1.96 times the standard error of the paired win indicators. Matching seeds fixes the initial random sequence, but choices can change how many rolls are consumed.

## Three spires or fewer

| Measure | Guarded C-R | C-T board only | C-T adaptive |
|---|---:|---:|---:|
| Turns with fuel for a move or hold | 6,491 | 6,437 | 6,443 |
| Safe route plus a spire shot | 32.60% | 31.10% | 31.12% |
| Safe move and shot available separately only | 47.53% | 48.78% | 48.81% |
| No move clear of both threats | 16.45% | 16.72% | 16.68% |
| Final phase survival (two or one left) | 69.25% | 68.05% | 67.98% |

An escape can be a move or hold. It must leave fuel in the tank and avoid rams, fields, rocket contact and crossfire without relying on a hit, shield or enemy miss. Movement rates use turns with affordable moves. Time starts after the entry response. The pilot can shoot before moving. In the final phase, every position from which it can fire on the sole surviving spire is already on the direct fan. The geometry test covered all 144 standard-range and 198 extended-range firing states across five possible survivors and four altitudes.
## Same number of exits, different decision

In [seed 1112, turn 29](example.json) the pilot has five thrust at I62. Spire E warns the same fan in both versions. A fresh rocket at F63 gives the pilot a safe firing position at D61, lined up on A. Adaptive C-T launches from D63 instead. D61 is threatened and F61 becomes safe. Both warnings leave 17 safe destinations, but the second leaves no safe spire shot. This compares the two warnings in the same simulated state. The warning was set before the die roll.

![Turn 29 comparison and phase metrics](turn-29.png)

## Decision audit

Adaptive C-T changed 530 warnings at three spires and 131 at two. With one spire, its only possible choice is the launch side of a fresh rocket from an interior spire. Across 341 such decisions, the alternate gap tied the original 124 times, scored worse 205 times and failed the escape check 12 times. The policy keeps the original on ties. The single-spire result is specific to these states, scoring weights and the one-turn prediction horizon.

The planner counts fans by their geometry. The original direct fan can be sorted by distance or by direction. Sorting the signature removed redundant candidates. Repeating both C-T runs with that fix reproduced every mission outcome and every movement and damage metric.

## What the planner can do

- With five or four live spires the ordinary C-R warning and rocket are unchanged. The adaptive version observes the last four arena turns, including lateral direction, destination column, altitude and target type. Memory resets every mission.
- With three live spires, score the legal fans with either single return and any legal new rocket gap beside an open spire. This permits launching to either side of an interior spire. Keep the rolled altitude. A rocket already flying cannot be reassigned.
- With two or one left, keep the guarded reflections. Put more weight on the estimated cost of the pilot’s best response. If only one combination is legal, keep it.
- For each possible thrust, score a player response using shot quality, movement cost, rocket contact, beam coverage and the chance of canceling an attack. A safe shot counts before or after moving. The preferred combination removes safe firing opportunities, with a smaller incentive to threaten likely destinations and make the pilot spend fuel. This is a one-turn heuristic. It does not inspect the random stream or change a warning after it appears.
- Reject any combination that raises the minimum thrust needed to avoid the fan or to evade both threats relative to guarded C-R in the same state. That is a local comparison. Moving to a different position can still cause trouble on later turns. Each fan gets at most one damage roll and destroying the source cancels it.

## Reproduce

Run from the repository root.

```sh
node tools/tests/refraction.js
node tools/tests/tactics.js
node tools/hex-sim/tactics.js guarded 2000
node tools/hex-sim/tactics.js board 2000
node tools/hex-sim/tactics.js adaptive 2000
```

[Guarded C-R](guarded.json) · [Board-only C-T](board.json) · [Adaptive C-T](adaptive.json)

The three outputs include win indicators in seed order. The three decision records correspond to one, two and three live spires, in that order. They count only warnings with multiple choices and enough fuel for a move. Vetoes count rejected options. Ties count allowable alternatives with the same score as the default. A change is measured against the default guarded warning in the same position. Fan and launch changes can occur together.

The tests cover 810 fixed positions. Against a scripted move history, 100 warnings changed and all six thrust rolls preserved any available escape in all 100 cases. The separate C-R suite checks 10,800 fan geometries, 6,480 forced hit rolls and cancellation. The simulator runs locally. No browser code, cloud service, audio, graphics, player documentation or release version changes are included.
