# The autopilot bot

[`autopilot.js`](../autopilot.js) is a bot that plays Astro Rush one decision at a time: which way to aim and when to fire, and where to fly. It is the engine for the planned Autopilot toggle (a fixed number of assisted turns per mission, set by difficulty). It isn't in the game's UI yet: the game loads it only with `?debug`, for the checks.

## What it knows

Only what a player can see: the board, every piece and its hit points (a scan shows them), the Overmind's shields and knocked-out spires, the crossfire lines it has warned of, the Skiff's shields, fuel, perk and salvage, and this turn's thrust. It never reads the game's dice. When it looks ahead, every future roll comes from its own random number generator, so its plans are bets on the dice, never a peek at them. In the game, dice are rolled with `Math.random()` at the moment they're thrown, so there is nothing to peek at anyway; in the simulator, the bot gets a plain copy of the board and never the simulator's seeded generator.

## How it decides

1. **Every plan for the turn.** It runs the game's own move search for the thrust it has (`moveSearch`: walls and ground pieces block, force fields and air units cost a shield, the path with the fewest hazards wins), adds the Somersault outside the zone, and pairs each move with the best shot after it. Each shot it could take *before* moving is a plan too, with the best move to follow.
2. **A quick score for each plan.** The Overmind's response to a Skiff ending its move on a hex is nearly all predictable: Darts and homing rockets fly fixed courses, the guns in range and the warned crossfire lines are known, and only the dice are open. So each plan gets the exact chance of every hit the Skiff would take, then the chance of losing 0, 1, 2… shields, then the expected *value* of where it ends up (below), with the shot's hit and miss weighed by its odds. This one-turn expectimax is level 0.
3. **Play the best few out.** The top plans are flown forward in the bot's model of the rules: this turn's dice, the Overmind's response, then a few more turns flown by the quick score, ending at the value estimate. Every plan sees the same imagined dice in the same order (common random numbers), so the comparison measures the plans, not the luck. Successive halving spends the playouts: each round drops the worse half of the plans and doubles the playouts for the rest.
4. **Re-plan after each action.** A shot's result can change the best move, so the game calls it again after every action.

### The value estimate

A position's chance to win is a logistic model over a few of its features: rows to the approach zone, fuel against what the rest of the mission is likely to need, shields, spires left, shields on the Overmind and open spires, Pylons and fuel pods and repair cells still ahead, a rocket close by, lining up with a wall's gap or an open spire, and a few of those weighted more as the Skiff nears the Overmind. The weights (`WV` in `autopilot.js`) were fitted by [`tools/hex-sim/fit.js`](../tools/hex-sim/fit.js) from missions the bot flew in its own model, labelled won or lost. If the rules or `TUNE` change a lot, re-run it and paste its weights in, but only if they fly better: its first round flies the current weights, and it prints which round won most.

```
node tools/hex-sim/fit.js 3000 6
```

The quick score also docks a Somersault a little (`LOOP_TAX`, 0.03, `model.setLoopTax`): without it the bot loops to re-take good shots more often than its fuel can pay for. `LOOP_TAX=` on `bench.js` tries other values.

## Strength

`decide(S, {level})` picks a budget from `LEVELS`; `cand`, `sims`, `depth` and `ms` override it.

| Level | Plans played out | Playouts per plan (first round) | Turns ahead | Time cap |
|---|---|---|---|---|
| 0 reflex | none: the quick score alone | – | – | – |
| 1 steady | 6 | 8 | 3 | 400 ms |
| 2 sharp | 8 | 16 | 3 | 1 s |
| 3 ace | 12 | 24 | 5 | 2.5 s |

The time cap only stops a search early on a slow device; the benchmark runs without it.

On the v0.24.0 board (63 rows, hunting Darts, 30-fuel tank), with `MS=0`:

| Bot | Missions | Wins | Main causes of defeat | Think time a turn (median / p90 / max) |
|---|---|---|---|---|
| Simulator's greedy bot | 2,000 | 28.1% | rocket 38.7%, turret 12.1%, crossfire 11.8% | 0.3 / 1.4 / 39 ms |
| 0 reflex | 2,000 | 71.9% | rocket 14.1%, turret 7.3%, fuel 3.5% | 0.06 / 0.3 / 25 ms |
| 1 steady | 2,000 | 79.8% | rocket 10.8%, turret 5.0%, crossfire 2.4% | 28 / 106 / 419 ms |
| 2 sharp | 2,000 | 87.1% | rocket 7.6%, turret 2.6%, crossfire 1.6% | 61 / 237 / 768 ms |
| 3 ace | 500 | 89.2% | rocket 6.4%, turret 2.0%, crossfire 1.2% | 277 / 874 / 2,011 ms |

Think times are one core of a cloud machine. In Chromium at 4x CPU throttling (about a mid-range phone), a level 1 mission took a median 132 ms a turn (max 693 ms) and a level 2 mission 324 ms (max 1.8 s).

## Use it

```js
const ap = AstroAutopilot.create(rules);   // the game's rules: geometry, constants and helpers (RULE_KEYS)
const act = ap.decide(S, {level: 1});      // in the move or fire step, when the game isn't busy
// {type:'fire', dir} | {type:'move', x, y, a, path} | {type:'hold', x, y, a} | {type:'somersault', x, y, a} | {type:'end'}; act.ms is the think time
```

`decide` reads `S.phase` (`'move'` or `'fire'`), `S.shot`, `S.left` and the board, and never changes `S`. For a move, pick the game's own option with the same `x`, `y` and `a` from `options()` and fly it with `doMove`; for a Somersault, `setPlanTo(S.ship.alt)` then `doHold()` (it shares the Hold position button); for a shot, `setAim(dir)` in All Range Mode, then `doFire()`; for `end` in the fire step, `doHold()`. With `?debug` the game builds `rules` as `__astroRush.rules`. In Node, `require('./autopilot.js')` gives the same `create`.

## Checks and benchmarks

- `node tools/tests/autopilot.js [missions] [level]` flies whole missions in the real game and fails on any action the game refuses. `THROTTLE=4` slows the page's CPU four times, about a mid-range phone, to measure think time.
- `node tools/hex-sim/bench.js [runs] [level|greedy] [workers]` plays the simulator's missions (the same seeds as `sim.js`) with the bot or the simulator's own greedy bot, over several processes, and prints the win rate, causes of defeat and think time per turn. `MS=0` turns the time cap off; `CAND=`, `SIMS=`, `DEPTH=` and `LOOP_TAX=` try other settings. `mismatch` counts actions the simulator couldn't carry out, a sign that the bot's model and the rules disagree; it should be 0.

The bot reads the board's rows (`WALLROWS`, `OM_Y`, `ROCKET_Y`), the tank (`TUNE.startFuel`) and the Dart rules (`nextDart`, `dartPath`) from the rules it is given, so a longer or shorter board needs no change to it. The bot's model of the rules leaves out new salvage drops (they're rolled with `Math.random()` when a piece dies), but it does use canisters already on the board and the perks.
