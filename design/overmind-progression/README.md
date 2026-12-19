# Overmind progression in the 9 × 6 arena

**Playtest coordination at four spires.** It makes the first kill matter and gives the pilot a turn-by-turn reason to weigh offense against evasion before mirrors appear. We found no clear increase in overall difficulty for this simulated pilot.

## Timing

Only the four-spire phase changes from [the previous board-only planner](../overmind-tactics/README.md). The Overmind chooses a legal warning before the thrust roll using the current board. It can choose a gap for a new rocket and must keep its rolled altitude. Rockets already in flight keep their course. No player history or network service is used.

| Live spires | Trial behavior | Safe route plus spire shot, start at 3 | Start at 4 |
|---|---|---:|---:|
| 5 | Ordinary fan and rocket | 80.59% | 80.59% |
| 4 | Coordinate fan and launch, no reflections | 73.57% | 66.65% |
| 3 | Allow one guarded reflection | 42.53% | 42.02% |
| 2 | Allow both eligible reflections and give predicted risk more weight | 24.03% | 23.80% |
| 1 | Keep the same guard and risk weighting with the surviving spire | 23.87% | 23.97% |

Safety uses fueled turns and assumes the pilot's shot misses. A legal hold or move must leave fuel, avoid movement hazards, end outside the warned fan and avoid predicted rocket contact. A spire shot can come before or after moving. A warning can still miss or be canceled. The two planners can reach different positions after four spires even where their rules match.

## Four spires

Both runs saw 1,746 missions at four spires, including 444 that destroyed a spire on entry before their first arena decision. Earlier coordination changed 1,085 of 2,639 evaluated warnings, including 945 changes of fan and 342 changes of launch gap. Some warnings changed both.

| Measure | Start at 3 | Start at 4 |
|---|---:|---:|
| Fueled turns | 2,626 | 2,639 |
| Can evade and shoot | 1,932 (73.57%) | 1,759 (66.65%) |
| Can evade or shoot, separately | 276 (10.51%) | 458 (17.36%) |
| No route clear of both threats | 353 (13.44%) | 359 (13.60%) |
| No route clear of the fan alone | 0 | 0 |
| No clear route on one thrust | 181/365 (49.59%) | 191/377 (50.66%) |
| Turns with damage from both attacks | 22 | 19 |
| Deaths in this phase | 70 | 81 |

The rocket alone threatened every safe movement option on 342 of the trial's 359 turns with no clear route. Only 17 required both threats to close the board. In human testing, watch whether pilots on one thrust can recognize a chance to intercept the rocket. Also watch the 444 immediate transitions, where the pilot never sees the opening pattern.

[Turn 27, seed 1035](example.json) compares both warnings from the same trial position. The rocket is already in flight. Switching from C to E covers H61, I61 and E59, leaving 12 safe destinations and no safe spire shot. Both fans cover 14 hexes.

![Comparison of both fans in the same position](turn-27.png)

## Matched results

Each version ran 2,000 level-one missions with the same seeds (`1000 + 7i`), greedy pilot and simplified perks. The start-at-three control matched the earlier board-only win record on every seed. The simulator changed no browser behavior.

| Measure | [Start at 3](three.json) | [Start at 4](four.json) |
|---|---:|---:|
| Mission wins | 1,020 (51.00%) | 1,034 (51.70%) |
| Wins among 1,769 arena entries | 57.66% | 58.45% |
| Median and 90th percentile arena turns | 6 and 9 | 6 and 9 |
| Mean arena fuel spent | 6.29 | 6.31 |
| Missions with at least one double hit | 199 | 181 |

Earlier coordination lost 113 previously won missions and won 127 previous losses. The win rate change was +0.70 percentage points. An approximate paired 95% interval runs from −0.82 to +2.22 points, using the mean of the per-seed differences in `winBySeed` plus or minus 1.96 standard errors. These results describe one automated pilot. Human difficulty and mobile performance remain untested.

## Reproduce

Run from the repository root.

```sh
node tools/tests/refraction.js
node tools/tests/progression.js
node tools/hex-sim/progression.js 3 2000
node tools/hex-sim/progression.js 4 2000
```

The JSON lists phases from five spires down to one and decision counters from one up to the activation count. Decisions require more than one candidate and fuel above one. The four-spire test covers all 54 hexes, four altitudes and five missing spires with varying shields and rocket states. Of 1,080 positions, 368 changed warning. Across those 2,208 position and thrust combinations, the new warning preserved every existing escape from both attacks while removing the safe spire shot in 307 cases and adding it in zero. This checks the same position and roll. Later moves can still create more dangerous positions.
