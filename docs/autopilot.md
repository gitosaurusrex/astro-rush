# The autopilot bot

[`autopilot.js`](../autopilot.js) is a bot that plays Astro Rush one decision at a time: which way to aim and when to fire, and where to fly. It is the engine for the planned Autopilot toggle (a fixed number of assisted turns per mission, set by difficulty); [The autopilot program](autopilot-roadmap.md) has the plan from here. It isn't in the game's UI yet: the game loads it only with `?debug`, for the checks.

## What it knows

Only what a player can see: the board, every piece and its hit points (a scan shows them), the Overmind's shields and knocked-out spires, the crossfire lines (mirrored ones included), the altitude pulse and the lines the Gatekeeper will stomp, its crystals and the plasma flares burning, the Skiff's shields, fuel, perk (and its uses left), banked perk and salvage canisters, and this turn's thrust. It never reads the game's dice. When it looks ahead, every future roll comes from its own random number generator, so its plans are bets on the dice, never a peek at them. In the game, dice are rolled with `Math.random()` at the moment they're thrown, so there is nothing to peek at anyway; in the simulator, the bot gets a plain copy of the board and never the simulator's seeded generator.

## How it decides

1. **Every plan for the turn.** It runs the game's own move search for the thrust it has (`moveSearch`: walls and ground pieces block, force fields, air units and each plasma flare it flies into cost a shield, the path with the fewest hazards wins), adds the Somersault outside the zone, and pairs each move with the best shot after it. Each shot it could take *before* moving is a plan too, with the best move to follow.
2. **A quick score for each plan.** The response to a Skiff ending its move on a hex is nearly all predictable: Darts and homing rockets fly fixed courses (a Dart's shot is stopped by whatever is in its line; a rocket steers around ground pieces, and flies `TUNE.firstRocketFlight` hexes on its first flight), the guns in range, the Gatekeeper's red lines and the Overmind's warned crossfire are known, the altitude pulse hits for certain at the altitude it has locked, and only the sectors' dice are open. In a boss fight nothing is rolled: thrust is 3 a turn and every shot hits. A Deflector takes the first hit, and canisters the move flies through count. So each plan gets the exact chance of every hit the Skiff would take, then the chance of losing 0, 1, 2… shields, then the expected *value* of where it ends up (below), with the shot's hit and miss weighed by its odds. This one-turn expectimax is level 0.
3. **Play the best few out.** The top plans are flown forward in the bot's model of the rules: this turn's dice, the Overmind's response, then a few more turns flown by the quick score, ending at the value estimate. Every plan sees the same imagined dice in the same order (common random numbers), so the comparison measures the plans, not the luck. Successive halving spends the playouts: each round drops the worse half of the plans and doubles the playouts for the rest.
4. **Re-plan after each action.** A shot's result can change the best move, so the game calls it again after every action.

### The Gatekeeper, perks and salvage

- **The arena.** While the Gatekeeper stands, its rows are All Range Mode: the bot flies and aims six ways there, never steps back out of the arena, and its ray stops at the arena's edge, as the game's `stepsFrom` and `armClip` do. The trench and the wall behind it are sealed, so the fight can't be skipped. Each response the Gatekeeper drops the plasma flares whose time is up and stomps the lines it marked (`DiceFree.erupt`: one shield if the Skiff is on any of them, at any altitude), its Pylon raises its shield again (or the next Pylon comes closer), it walks the 1 to 6 hexes it has shown, the way that leaves the Skiff the worse shot (`DiceFree.stride`), and it marks its next three lines (`DiceFree.stomps`).
- **The flares.** Each plasma flare a move flies into below ALT 3, or drops into from it, costs a shield (`DiceFree.sears`, `FLARE`), so the plans price a path by the flares on it and weigh a climb over them.
- **The crystals.** A shot counts only along the line of a crystal it still has (`GEM_AT`) and from ALT 1 or 2 (`GEM_LOW`). Destroying one cancels its line in the model for that turn, as in the game, so the bot can shoot its own way off a red hex. The value estimate measures how far the Skiff is from a hex with a line to a crystal that is left, after the walk that suits the Gatekeeper best.
- **When it falls** the wall sinks, the wreck gives back `TUNE.keeperFuel`, and the banked perk drops in a canister on the Gatekeeper's hex: the bot banks it by flying through within the canister's 2 moves. Its playouts work from a second copy of the board with the sealed cells open, so a playout can kill the Gatekeeper without changing the game's cells.
- **Using the banked perk** is the action `{type:'perk'}`, the game's Use button (or P). The bot keeps the simulator's greedy habit: it presses Use in the Overmind's approach zone, or straight away for a Deflector when it is down to one shield.
- **A second perk while one runs** (v0.38.0): the game asks Keep or Activate now, when the Skiff flies into a different perk's canister and when Use is pressed on a different banked perk. `choosePerk(S, k)` gives the bot's answer (`true` activates `k`): it swaps when the new perk is worth more than what is left of the running one, each perk's worth by kind (Deflector, then Targeting lock, Overcharge, Ghost signal, Cold burn) times the share of its uses left. The same perk tops up, so it's always taken. Its model and plans follow the same rule: a kept canister stays on the board, and Use waits until it would activate.
- **Perks count uses** (v0.37.0): a shot for Overcharge and Targeting lock, the boosted thrust roll for Cold burn, a turn the guns fire for Ghost signal, the absorbed hit for a Deflector.
- **New salvage drops** are rolled on a d20 when a piece dies; the bot doesn't imagine them, but it collects canisters already on the board.

### Boss fights without dice

Both arenas follow [`dicefree.js`](../dicefree.js) (v0.51.0), the rules the game and the simulator share: 3 thrust every turn, sure hits, shields that break with one hit, and a Pylon that adds one (every 3 turns for the Overmind, every turn for the Gatekeeper) until it is shot for 2 fuel. Targeting lock goes through a shield there, Ghost signal makes the boss aim at the hex the Skiff left, and at ALT 3 the Overmind's reflected beams pass beneath it. The Overmind places its shields after each move on the spires the Skiff can hit most easily (`DiceFree.guard`), so the bot plans for where they will be, not where they are.

### The Overmind

- **Where it starts.** A move into the approach zone lands on `FIGHT_START` (E58), whatever column it crosses in, and the model moves the Skiff there too.

- **One planner for everyone.** The Overmind's fans come from [`overmind.js`](../overmind.js), which the game, the bot and the simulator all load. The bot calls the game's own `planVolley` (`rules.planVolley`) after each imagined response, so its playouts see the same rules as the pilot: one fan at 5 spires, every live spire's fan from 4 spires down, beams mirrored off the side edges from 3 spires down, and always a hex you can reach with 1 thrust that no beam crosses.
- **One shield.** However many beams cross the Skiff's hex, they always hit, and cost it one shield together.
- **The last spire.** With one spire left the Overmind launches no more rockets. `altitudeVolley` warns of its altitude pulse; the bot counts a move that ends at the locked altitude as a certain hit, and any other altitude as safe from it. The pulse is only sent when the Skiff can climb or dive in place with fuel left over, and the crossfire beams on the Skiff's own hex are dropped that turn, so an escape always exists.
- **Rockets.** A new rocket hangs where it launched until the next response, so the bot has a turn to shoot it. The bot steers it around ground pieces the way the game's `rocketStep` does, in the plans and in the playouts.

### The value estimate

A position's chance to win is a logistic model over a few of its features: rows to the approach zone, fuel against what the rest of the mission is likely to need, shields, spires left, shields on the Overmind and open spires, Pylons and fuel pods and repair cells still ahead, a rocket close by, lining up with a wall's gap or an open spire, the Gatekeeper's hit points, how far the Skiff is from a hex with a clear line to it, a banked perk, and a few of those weighted more as the Skiff nears the Overmind. The weights (`WV` in `autopilot.js`) were fitted by [`tools/hex-sim/fit.js`](../tools/hex-sim/fit.js) from missions the bot flew in its own model, labelled won or lost. If the rules or `TUNE` change a lot, re-run it and paste its weights in, but only if they fly better: its first round flies the current weights, and it prints which round won most. On the v0.42.0 rules (the Gatekeeper, the crossfire fan, perks counting uses) the refits flew worse than the old weights again (41% against 46% at level 0 in the model), so the old weights stayed, and the three Gatekeeper weights were set by hand and checked in the simulator (each within a point of the others over 800 missions). They haven't been refitted for the open approach zone, the volleys and the altitude pulse (v0.45.0 to v0.47.0), nor for the boss fights without dice (v0.51.0) or the stomp (v0.54.0): they were fitted when bosses rolled to hit.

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

On the v0.54 rules (both boss fights without dice, the Gatekeeper that stomps three lines into plasma flares, and an Overmind that places its shields after you stop), with `MS=0` and perks on:

| Bot | Missions | Wins | Main causes of defeat | Gatekeeper killed | Think time a turn (median / p90 / max) |
|---|---|---|---|---|---|
| Simulator's greedy bot | 2,000 | 5.2% | crossfire 31.8%, plasma flares 29.6%, rocket 17.1%, the stomp 8.3% | 55.9% | 1.5 / 7.3 / 46 ms |
| 0 reflex | 2,000 | 28.9% | fuel 24.8%, crossfire 18.9%, ram 11.7%, the stomp 10.9% | 84.0% | 0.3 / 1.0 / 52 ms |
| 1 steady | 500 | 93.4% | fuel 5.6%, turret 0.6%, ram 0.2%, plasma flares 0.2% | 99.4% | 119 / 331 / 1,032 ms |
| 2 sharp | 200 | 94.0% | fuel 5.0%, ram 0.5%, turret 0.5% | 100% | 267 / 808 / 2,313 ms |

Every mission is seeded from 0 up, and no action was refused (`mismatch` 0). At these sample sizes a win rate is good to about 2 points either way, 1 for the greedy bot. Level 3 hasn't been re-flown on these rules.

The new Gatekeeper is hard on the bots that don't look ahead. On the v0.53 rules the four rows won 5.8%, 45.0%, 95.6% and 97.5%, and the first two killed the Gatekeeper in 70.8% and 92.6% of missions. The bots that play their plans out lose little: they see the flares two turns ahead, and what beats them is still mostly an empty tank. Levels 1 and 2 are too close to tell apart at these sample sizes, so the levels don't make an even ladder for a difficulty setting.

The value estimate's Gatekeeper weights stayed as they were. Six other settings of the two that matter (its crystals left, and the distance to a line on one) won 17% to 27% at level 0 over 800 missions, against 29%. A version that went for the Gatekeeper's Pylon first while the shield was up, tried at four weights, won 25% to 26%: the detour crosses more flares than the open crystals repay.

Think times are one core of a cloud machine with all four cores busy, so read the longest turns as upper limits. In Chromium at 4x CPU throttling (about a mid-range phone, measured on v0.42.0), a level 1 mission took a median 212 ms a turn (max 805 ms) and a level 2 mission 721 ms (max 2.0 s); the time caps (400 ms and 1 s) keep the slowest turns in check on a real phone. Level 3's 2.5 s cap makes it a desktop level.

## Use it

```js
const ap = AstroAutopilot.create(rules);   // the game's rules: geometry, constants and helpers (RULE_KEYS)
const act = ap.decide(S, {level: 1});      // in the move or fire step, when the game isn't busy
// {type:'fire', dir} | {type:'move', x, y, a, path} | {type:'hold', x, y, a} | {type:'somersault', x, y, a} | {type:'perk'} | {type:'end'}; act.ms is the think time
const go = ap.choosePerk(S, k);             // the Keep or Activate now question for new perk k: true activates it
```

`decide` reads `S.phase` (`'move'` or `'fire'`), `S.shot`, `S.left` and the board, and never changes `S`. For a move, pick the game's own option with the same `x`, `y` and `a` from `options()` and fly it with `doMove`; for a Somersault, `setPlanTo(S.ship.alt)` then `doHold()` (it shares the Hold position button); for `perk`, `useBank()` and ask again; when the Keep or Activate now pop-up opens (mid-move or on Use), answer `answerPerk(ap.choosePerk(S, k))`, where `k` is the new perk; for a shot, `setAim(dir)` in All Range Mode, then `doFire()`; for `end` in the fire step, `doHold()`. With `?debug` the game builds `rules` as `__astroRush.rules`. In Node, `require('./autopilot.js')` gives the same `create`.

## Checks and benchmarks

- `node tools/tests/autopilot.js [missions] [level]` flies whole missions in the real game and fails on any action the game refuses. `THROTTLE=4` slows the page's CPU four times, about a mid-range phone, to measure think time. It sets Die rolls to Off and Speed to Fast, which shorten the pauses but change no rule. `CONTINUES=n` (v0.44.0) takes Continue on the DEFEAT banner up to n times once the Gatekeeper is down, and reports `continues` per mission; the bot's model needs no change for it, since a continue is a new turn in a known state.
- `node tools/hex-sim/bench.js [runs] [level|greedy] [workers]` plays the simulator's missions (the same seeds as `sim.js`) with the bot or the simulator's own greedy bot, over several processes, and prints the win rate, causes of defeat and think time per turn. `MS=0` turns the time cap off; `CAND=`, `SIMS=`, `DEPTH=` and `LOOP_TAX=` try other settings. Both bots fly with salvage and perks as in the game ([`perks.js`](../tools/hex-sim/perks.js)'s hooks, perks counting uses) and with the Gatekeeper's perk dropped in a canister to fly through; `NOPERKS=1` leaves salvage out. `mismatch` counts actions the simulator couldn't carry out, a sign that the bot's model and the rules disagree; it should be 0.

The bot reads the board's rows (`WALLROWS`, `OM_Y`, `ROCKET_Y`, `INNER_Y`, `ARENA_Y0`, `KEEP_Y`, `KEEP_WAKE`), the tank (`TUNE.startFuel`), the perks (`SALVAGE.perkUses`) and the Dart, rocket, crossfire, pulse and stomp rules (`nextDart`, `dartPath`, `dartFires`, `rocketLimit`, `planVolley`, `altitudeVolley`, `lanceLines`, `keeperWays`), where the Overmind fight starts (`FIGHT_START`) and the boss fights' rules (`DiceFree`) from the rules it is given, so a longer or shorter board needs no change to it. The bot's model of the rules leaves out new salvage drops (they're rolled with `Math.random()` when a piece dies), but it does use canisters already on the board and the perks.
