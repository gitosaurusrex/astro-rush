# The Gatekeeper's stomp

Since v0.54.0 the Gatekeeper fights with its feet. Each leg marks a line, a stomp turns the marked lines into light posts, and you win by cutting the legs one at a time. This replaces the laser beams, the relay and the mirrors of v0.51.0 ([diceless boss fights](../diceless-bosses/README.md), rules 8 to 10 and the Gatekeeper's part of 12 to 14).

Straight into the fight, from `?debug`:

- [Gentle](../../index.html?debug&fight=gatekeeper), the setting for level 1
- [Harder](../../index.html?debug&fight=gatekeeper&hard=1), the setting from level 2 on

`&legs=` sets the legs it still stands on (1 left, 2 hind, 3 right, so `legs=13` has lost its hind leg). The other settings are the ones every Gatekeeper link takes. **Menu → Boss fight playtest** has the gentle or harder choice too.

![A turn into the fight: posts stand on the last stomp's lines, red hexes mark the next ones, and the amber circle shows where it will walk.](posts.jpg)

## A turn

`dicefree.js` holds the rules that the game, the simulator and the autopilot share.

1. **You move and fire**, 3 thrust, nothing misses. The red hexes are the lines it will stomp.
2. **Posts whose time is up fall.**
3. **It stomps.** One foreleg comes down and every marked line erupts, out to the arena's edge. On a marked hex you lose one shield, however many lines cross it.
4. **Its Pylon counts down**, and may shield it.
5. **It walks** the 1 to 6 hexes it rolled before your turn, to the side that leaves you the worse shot, and marks its next lines.

## Rules

| | Gentle | Harder |
| --- | --- | --- |
| Posts stand for | your next turn; your next two once it has lost a leg | your next two turns |
| Its Pylon shields it every | 3 turns | 2 turns |

- **Light posts** cost one shield to fly into, once a move, at every altitude. Staying on one is free, and so is leaving it. They never stop your ray: when they did, a careful pilot's wins fell from 100% to 67%.
- **Each leg has its own line.** Fire N, straight up its column, for the hind leg; NE for the left leg; NW for the right leg. A hit cuts that leg, and the line it had marked never erupts. A hit on its shield only breaks the shield, and every line still erupts.
- **Its own Pylon.** A line that runs into it stops there, and the stomp destroys the Pylon: you get the 2 fuel, and the next one rises 3 turns later. It picks the other way to walk when that avoids it.
- **There is always a way out.** A line that would leave no hex off the red, by staying or with one thrust and without flying into a post, is held back.
- **On one side leg** it stays at least 3 columns clear of the side that leg points at. Without that, the last leg was often out of reach.
- **Targeting lock** goes through the shield and cuts the leg behind it. **Ghost signal** makes it choose its walk as if you were still where you started.

`TUNE.keeperHard` is the first level on the harder setting (2). Set it to 1 for every level, or 99 for none.

## Look

![It rears up and slams a foreleg down.](stomp.jpg) ![With its left leg cut, two lines are left.](cut-leg.jpg)

- One slim amber beam a hex with a soft glow at its foot. Full walls of light were too much clutter.
- The wave leaves the Gatekeeper at 85 ms a hex. Each post peaks at twice its resting height, settles and flickers, then drops fast while its glow closes (`POST_T`).
- The rail, the relay and the amber arrows are gone from this arena. The amber circle on the hex it will walk to stays, and faint amber frames mark the two it can reach.
- A hex that is both red and behind a post has an amber frame inside the red one.
- Reduce motion skips the rear-up, the shake, the wave and the flicker.

## Sound

`SFX.keeperStomp`, four layers: a sine thump falling from about 200 Hz to 40, the crack of the foot, a low body whose overtones carry on a phone's speaker, and a rumble under the eruption.

## Numbers

The fight alone, 400 fights a cell, with a pilot that looks ahead and one that takes the first good shot:

| | v0.51.0 | Gentle | Harder |
| --- | --- | --- | --- |
| Careful pilot wins | 93% | 99% | 91% |
| Turns to win | 10.4 | 7.7 | 9.3 |
| Shields lost | 0.33 | 0.47 | 0.97 |
| Careless pilot wins | 68% | 78% | 61% |

The game's rules gave the same turn as the model behind these numbers in all 2,841 random positions compared, on both settings. Whole missions with the greedy pilot (`node tools/hex-sim/sim.js 400 keeper`): it beats the Gatekeeper in 66% of missions on v0.53.4, 74% on the gentle setting and 64% on the harder one.
