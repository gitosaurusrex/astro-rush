# The Gatekeeper's stomp

Since v0.54.0 the Gatekeeper fights with its feet. It marks three lines, a stomp turns them into plasma flares, and you win by dropping its shield and destroying its three red crystals one at a time. Its legs are never harmed. This replaces the laser beams, the relay and the mirrors of v0.51.0 ([diceless boss fights](../diceless-bosses/README.md), rules 8 to 10 and the Gatekeeper's part of 12 to 14).

Straight into the fight, from `?debug`:

- [The fight](../../index.html?debug&fight=gatekeeper), the same on every level
- [On its last crystal](../../index.html?debug&fight=gatekeeper&crystals=2)

`&crystals=` sets the crystals it has left (1 left, 2 middle, 3 right, so `crystals=13` has lost the middle one). The other settings are the ones every Gatekeeper link takes. **Menu → Boss fight playtest** has them too.

![A turn into the fight: plasma flares burn on the last stomp's lines, red hexes mark the next ones, and the amber circle shows where it will walk.](posts.jpg)

## A turn

`dicefree.js` holds the rules that the game, the simulator and the autopilot share.

1. **You move and fire**, 3 thrust, nothing misses. The red hexes are what it will stomp.
2. **Flares whose time is up fall.**
3. **It stomps.** Its crystals charge as it lifts a foreleg, the foot comes down as they peak, and every red hex erupts. On one you lose one shield, however many marks cross it.
4. **Its Pylon** raises the shield again if it stands, or counts down to the next one.
5. **It walks** the 1 to 6 hexes it rolled before your turn, to the side that leaves you the worse shot, and marks its next hexes.

## Rules

- **Three lines, always.** Its legs are never harmed, so it stomps all three lines whatever crystals it has left. Destroying a crystal cancels that line for the turn only.
- **Where you stand.** Nothing follows you: a hex off the three lines is safe. The second and third builds also marked the hex you stopped on and the six round it, which was too much once flares cost a shield each and could be flown over. Marking only the hex you stopped on was offered too, and the playtest chose the three lines alone.
- **Its shield is its Pylon.** While the Pylon stands the shield is back at the end of every turn. Destroy the Pylon (one hit from ALT 0, 2 fuel) and the shield drops at once. The next Pylon rises at the end of your second turn after that, and the shield with it.
- **Plasma flares** burn through your next two turns (`BURN`). The eruption hits every altitude. Settled, they stand just under ALT 3 (`FLARE`), so ALT 3 flies over them. Each one you fly into lower down, or drop into from ALT 3, costs a shield: cross two and stop on a third and you lose three. A Deflector absorbs the first. Staying on one is free unless the next stomp hits it, and so is leaving it. They never stop your ray: when they did, a careful pilot's wins fell from 100% to 67%.
- **Three altitudes, three jobs.** ALT 3 crosses the flares, ALT 1 and 2 hit the crystals (`GEM_LOW`; at ALT 0 the ray passes between its legs), and ALT 0 hits the Pylon.
- **Each crystal has its own line.** Fire N, straight up its column, for the middle crystal; NE for the left one; NW for the right one.
- **Its own Pylon.** A line that runs into it stops there, and the stomp destroys the Pylon: you get the 2 fuel, and the next one rises 3 turns later. It picks the other way to walk when that avoids it.
- **There is always a way out.** Two thrust always reach a hex off the red, without changing altitude or flying into a flare. When they wouldn't, lines are held back.
- **On one side crystal** it stays at least 3 columns clear of the side that crystal points at. Without that, the last crystal was often out of reach.
- **Targeting lock** goes through the shield and destroys the crystal behind it. **Ghost signal** makes it choose its walk as if you were still where you started.

**Hard from the start.** Level 1 first had a gentler setting whose flares burned for one turn. The playtest beat it in five turns and asked for a fight that starts and stays difficult, so the setting is gone.

## Look

![It lifts a foreleg and slams it down. The picture is from before the crystals charged.](stomp.jpg)

- **The charge.** The crystals with a line marked glow up as the leg lifts, peak as the foot lands 0.95 s later and let go with the boom, the same way the Overmind's spires charge (`gemGlow`, `STOMP_MS`).
- **A destroyed crystal** bursts into red shards and is gone. The ray runs up to the crystal it hits. The first build broke the leg off at the knee; the playtest asked for the legs to stay.
- One slim amber beam a hex with a soft glow at its foot. Full walls of light were too much clutter.
- The wave leaves the Gatekeeper at 85 ms a hex. Each flare peaks at 2.4 times its resting height, well past ALT 3, settles and flickers, then drops fast while its glow closes (`POST_T`).
- The rail, the relay and the amber arrows are gone from this arena. The amber circle on the hex it will walk to stays, and faint amber frames mark the two it can reach.
- A hex that is both red and behind a flare has an amber frame inside the red one.
- The red ring under each foot shows only while that foot is on the deck: it goes as the leg lifts, in a step or a stomp, and for good just before the fall's cinematic (`keeperFeet`).
- Reduce motion skips the rear-up, the shake, the wave and the flicker. The crystals still charge, as the spires do.

## Sound

`SFX.keeperStomp`, four layers: a sine thump falling from about 200 Hz to 40, the crack of the foot, a low body whose overtones carry on a phone's speaker, and a rumble under the eruption.

## Numbers

The first build took a line away with every crystal, let you stand still for free and shielded the Gatekeeper every 3 turns. The playtest called it trivial and mostly waiting. The second build charged one shield a move however many flares you crossed, and the next playtest asked for one each. After the third, the eruption kept hitting every altitude but settled flares can be flown over. The fight alone, in a fast model of it, with three pilots: one that takes the first good shot (150 fights), one that looks a turn ahead (80) and one that looks three ahead (14):

| | First build, one turn | First build, two turns | Second build, one turn | Second build, two turns | Third build, every flare costs a shield | **The game: over them at ALT 3** |
| --- | --- | --- | --- | --- | --- | --- |
| Turns the strongest pilot sits still | 23% | 36% | 9% | 9% | 7% | 14% |
| Careless pilot wins | 80% | 59% | 83% | 44% | 36% | 67% |
| Careful pilot wins | 99% | 91% | 99% | 95% | 79% | 84% |
| Shields a careless pilot loses | 1.9 | 2.6 | 2.1 | 3.2 | 3.4 | 2.2 |
| Shields a careful pilot loses | 0.5 | 0.9 | 0.9 | 1.5 | 1.8 | 1.3 |

With the hex you stopped on marked as well, a careless pilot wins 56%, a careful one 83%, and the strongest sits still on 4% of its turns. With the splash of seven hexes kept, 28% and 68%.

Also tried: marking only your own hex until the last crystal (careless 93%), a Pylon that rises a turn sooner (73%, but one shot between Pylons), and marking nothing (waiting stays). Longer flares on their own only add waiting.

The model marks the same hexes as the game in 99% of 2,896 random positions. The rest differ in which line is held back.

Whole missions with the greedy pilot, 400 each (`node tools/hex-sim/sim.js 400 keeper`): it beats the Gatekeeper in 66% on v0.53.4, 74% in the first build's gentle setting, 62% and 49% in the second build's one and two turns, 38% in the third, where every flare cost a shield, and 57% now that ALT 3 clears them and only the three lines are marked.
