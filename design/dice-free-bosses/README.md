# Dice-free boss fights

A playtest option for the Gatekeeper and the Overmind: nothing misses, thrust is the same every turn, and the Overmind decides which spires to shield. It is a debug option. The normal game plays by its usual rules and none of this shows there.

## Try it

Open the game with `?debug` and choose **Menu → Dice-free playtest**, or use a link and start a 1 player game:

- [The Overmind, recommended settings](../../index.html?debug&overmind=free)
- [Harder: two starting shields](../../index.html?debug&overmind=free&shields=2)
- [Hardest: two rockets](../../index.html?debug&overmind=free&rockets=2)
- [The Gatekeeper](../../index.html?debug&overmind=free&fight=gatekeeper), then Sector B by the normal rules, then the dice-free Overmind

Restart and Retry replay the same fight. The form changes the address, so copying it shares the setup.

| Setting | Link | Default |
| --- | --- | --- |
| Fight | `fight=overmind` or `gatekeeper` | `overmind` |
| Overmind starting shields | `shields=1` or `2` | 1 |
| Rockets in flight at once | `rockets=1` or `2` | 1 |
| Sector Pylons already destroyed | `pylons=0` to `2` (at the Gatekeeper, `0` or `1`) | 0 |
| Live spires (Overmind only) | `spires=1` to `5` | 5 |
| Skiff shields | `hull=1` to `4` | 3 at the Overmind, 4 at the Gatekeeper |
| Fuel | `fuel=1` to `30` | 16 at the Overmind, 18 at the Gatekeeper |
| Mark hexes that line up with two spires | `marks=0` hides them | on |
| Seed | `seed=` | 10101 |

At the Overmind you start with what the middle simulated mission arrives with: 3 shields and 16 fuel.

## Rules in All Range Mode

1. **Nothing misses.** Your ray, the crossfire, the Gatekeeper's beams and rockets always hit. Thrust is 3 every turn.
2. **Shields break.** A shield takes one hit and is gone. In the normal game it holds until it moves.
3. **The Overmind places its shields** on its own turn, before yours, on the spires you can hit most easily. It may cover every live spire.
4. **Arena Pylons.** A standing Pylon adds a shield every 3 turns, up to 3. One hit destroys it and gives 2 fuel. The next one rises 2 turns later at B59 or H59, whichever is farther from the Skiff. The first stands at B59 when the fight starts.
5. **Sector Pylons.** Each one destroyed takes one starting shield. With both destroyed, the first arena Pylon also comes 2 turns late.
6. **Rockets** launch at your altitude, at most ALT 2, from any live spire.
7. **The Gatekeeper** slides one hex toward your column each turn. Its one Pylon, at B32, shields it every 3 turns. That Pylon doesn't come back.

The last spire's altitude pulse is unchanged. Outside All Range Mode the dice work as usual, for guns and Darts too.

`dicefree.js` holds the rules the game and the bot must agree on. The state is `S.df`.

## What the board shows

- The number over a Pylon counts the turns to its next shield.
- A cyan ring marks where the next Pylon rises, one turn ahead.
- Arrows mark hexes that line up with two spires, gold for an open spire and cyan for a shielded one.
- Shielded spires carry the usual shield. A shielded Gatekeeper gets one too.

![The Overmind today](overmind-before.jpg) ![The Overmind without dice](overmind-after.jpg)

*Before and after: the Overmind fight in the normal game and with the option on.*

![The Gatekeeper today](gatekeeper-before.jpg) ![The Gatekeeper without dice](gatekeeper-after.jpg)

*Before and after: the Gatekeeper.*

![The next Pylon](next-pylon.jpg) ![The settings](setup.jpg)

*The ring on the next Pylon's hex, and the settings form.*

## Choices made while building

These weren't in the agreed rules:

- The next Pylon's hex is fixed when it is announced, so it can't move at the last moment. If something stands there it rises on the other one. This makes no clear difference in the simulator: 33% of missions won, against 34% when the hex is picked as it rises (1,500 missions each).
- Arena Pylons give no points and no salvage, only fuel.
- After the Gatekeeper falls the mission carries on, with the Overmind also dice-free.

## Not solved

- **Targeting lock** does nothing where nothing misses.
- **ALT 3** no longer makes you harder to hit in the arenas.

Both need a new effect if the option becomes the real rules.

## Evidence

Simulated pilots only. The simple pilot looks one turn ahead and plays whole missions. The planner sees every reply in advance and starts at the Overmind, so it shows that a fight is fair, not that it is easy.

| Setting | Simple pilot, missions won | Planner, fights won |
| --- | --- | --- |
| Recommended | 34% of 1,500 | 60 of 60 |
| 2 starting shields | 15% of 1,000 | 40 of 40 |
| 2 rockets | 11% of 1,000 | 12 of 12 |

An earlier run of 400 missions gave 40% for the recommended rules, and the same pilot won 39% with today's dice. The longer runs above are the ones to trust.

Shields that break and Pylons that give fuel are what stop the Overmind from stalling. In the exact worst case, with two starting shields and no rockets, it lasts 9 turns from E57.

Run `node tools/tests/dicefree.js` to check the rules, the text on screen, the bot's model against the game, and that the normal game is untouched.
