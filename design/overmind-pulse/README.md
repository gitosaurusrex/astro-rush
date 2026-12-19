# Overmind playtest · v0.45.0

Open `/?debug&overmind=2` and choose solo. This isolated encounter starts at E59, ALT 1, with two thrust, a fresh rocket, and a fan from spire E. The other enemies are cleared so the warnings are easy to compare. Open the root URL to fly a normal mission.

- Fire first. A hit on E removes the red fan immediately. The amber corners remain because the armour fires independently. Try D58 or F58 and watch the dotted rocket course change with the destination.
- Hold on amber to test the cost. The pulse resolves after the rocket and fan. It costs one shield at every altitude and consumes a Deflector if one is active. The last spire ends the fight immediately.
- Move first and knock out the second spire in a normal mission. The earliest possible pulse is on the **following** enemy response. The Overmind marks the spire columns and rows 59–60, skipping ground pieces. If no hold or single step clears both warnings without a collision, it skips the entire pulse. Other enemies can still attack.
- Destroy cover after the fan appears. Its footprint stays fixed until the next warning. The Gatekeeper still recalculates its own beams.

## What changed on the board

The same isolated position in Lite mode at 1320 × 850 and 390 × 844. The broken amber outline sits outside the red fan. A pink dotted path predicts a rocket attack roll. A cyan path ends short of a hit.

| View | Before | After |
| --- | --- | --- |
| Desktop | [v0.44.4](before1320.png) | [v0.45.0](after1320.png) |
| Phone viewport | [v0.44.4](before390.png) | [v0.45.0](after390.png) |

## Balance

Run `node tools/hex-sim/sim.js 2000 p2` on baseline `5722339` and this branch. Percentages use all 2,000 missions as the denominator. The pilot is the simulator’s greedy bot. Human win rates remain unknown.

| Outcome | Baseline | Playtest |
| --- | ---: | ---: |
| Win | 33.1% | 20.3% |
| Rocket | 34.8% | 28.8% |
| Armour pulse | — | 16.6% |
| Turret | 9.7% | 14.1% |
| Crossfire | 11.9% | 7.4% |
| Fuel | 2.3% | 4.7% |
| Gatekeeper lance | 4.5% | 4.5% |
| Dart | 2.8% | 2.8% |
| Ram | 0.9% | 0.9% |

Median winning length stayed at 28 turns. Check whether the two-hex opening flight gives time to plan, whether the distinction between the red fan and amber pulse reads on a phone, and whether the extra fuel and turret losses feel fair.
