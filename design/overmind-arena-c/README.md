# Overmind approach · configuration C

**Keep the 9×6 layout for playtesting.** The fan always left a way out on turns with fuel to move. The point to watch is whether players can spot an incoming rocket in time to shoot it or change course. The 52.4% full-mission win rate also warrants a difficulty review before release.

## What the player sees

The eye follows the Skiff over the last five rows of Sector B. On entry the rear field goes up, All Range Mode begins and the music changes. The field shuts out Sector B guns. The two sector Pylons still power one shield each. All 54 hexes on rows 57–62 are open.

The first enemy response warns of a fan and launches a stationary rocket. There is a full player turn before either can deal damage. The spires on row 63 can reach the rear of the arena. The Skiff needs to close to four hexes to shoot back, or six with Overcharge. Destroying the spire that warned a fan cancels it. The rocket flies two hexes on its first flight, then three. The dots follow the previewed move and turn pink when a hit roll is possible. There is no floor pulse or new damage cap.

[Desktop, 1320×850](arena-1320.png) · [Phone viewport, 390×844](arena-390.png)

![Opening fan and rocket course at E57](arena-1320.png)

## Results

The greedy pilot played 2,000 deterministic level-one missions from the start, seeds `1000 + 7i` for zero-based mission index `i`. Both reports use the same missions. This pilot uses a simplified perk model with the Gatekeeper reward. Its choices and win rate do not predict how often people will win.

| Measure | Result |
|---|---:|
| Reached a player turn inside the arena | 1,769 of 2,000 (88.5%) |
| Won the mission | 1,048 of 2,000 (52.4%) |
| Won after reaching the arena | 1,048 of 1,769 (59.2%) |
| Lost after entry | 362 rocket, 261 fan, 98 fuel |
| Arena turns, median / 90th percentile | 6 / 9 |
| Arena turns on wins, median | 7 |
| Average fuel on entry / used after entry | 13.99 / 6.31 |
| Median mission length on wins | 29 turns |
| Average shields / fuel remaining on wins | 1.93 / 7.5 |

Arena time starts at the first decision after launch and includes the final turn. The move into the arena is excluded. Of 11,311 arena decisions, 109 lacked fuel to move or hold and survive the fuel cost. The pilot could still shoot first.

Of the remaining 11,202 decisions, all had a destination clear of the fan and 86.4% had a destination clear of both threats. 9,381 had multiple destinations clear of both threats, 296 had one and 1,525 (13.6%) had none. We count each hex once if at least one reachable altitude works, including holding. A safe route avoids rams, force fields, warned beams and rocket contact before shooting. Interception, destroying a firing spire, absorbing damage and missed enemy rolls can still save the Skiff.

On 1,455 of the 1,525 turns without a clean escape (95.4%), the rocket could reach every affordable destination without a ram or field collision. Only 70 involved a tradeoff where either threat could be dodged individually but the two could not be dodged together. The pilot took damage from both attacks on 194 of 11,311 arena turns (1.7%), across 192 of 1,769 arena visits (10.9%). Double hits include turns where the pilot chose to stay exposed. They are not a count of forced damage.

For the next playtest, watch whether players understand the rocket’s next flight and can plan an interception. Review its timing before changing the arena size. A further reduction in rocket pressure would likely raise the win rate.

Of 5,461 launches, 3,050 rockets reached the Skiff for a hit roll. Of those, 409 arrived on flight one, 2,010 on flight two, 524 on flight three, 102 on flight four and five on flight five. An arrival can miss. Launch is flight zero.

The Chromium checks used desktop and portrait phone viewports. A physical phone playtest is still needed to assess touch targeting and frame rate.

The validator found two Pylons per level, zero approach Pylons, and no traps, dead ends or unshootable pickups or Pylons across 500 levels. The existing force-field-only states outside the arena still occur.

## Reproduce

```sh
node tools/hex-sim/sim.js 2000 p2
node tools/hex-sim/approach.js 2000
node tools/tests/validate.js 500
SHOT=/tmp/arena node tools/tests/approach.js
```

[Full missions](greedy.json) · [Arena measurements](approach.json) · [Layout checks](validate.json)

For a focused browser check, open `/?debug&overmind=entry`, start a one-player game and move from E56 to E57. This fixture clears the earlier enemies and leaves both shields in play. End the attack step to see the first warning. The simulation uses ordinary generated levels.

## Follow-on changes

- **Player README and codex** — Update the board map, approach, combat, units and Overmind sections for rows 57–62, two Pylons, the rear field, first warning and rocket forecast. Remove the approach guards section and its navigation links. Refresh the approach, outline, victory and free-look screenshots and the board, `om-front`, `om-crossfire` and `om-rocket` pictures.
- **Developer docs** — Record the six rows, entry triggers, first-flight flag, replay format 3, focused fixture and simulation commands.
- **Audio workbench** — No new sounds or mixes. The existing boss music now starts on entry.
