# Dice-free boss fights

A playtest option for the Gatekeeper and the Overmind: nothing misses, thrust is the same every turn, and the Overmind decides which spires to shield. It is a debug option. The normal game plays by its usual rules and none of this shows there.

## Try it

Open the game with `?debug` and choose **Menu → Dice-free playtest**, or use a link and start a 1 player game:

- [The Overmind, recommended settings](../../index.html?debug&overmind=free)
- [Easier: two starting shields](../../index.html?debug&overmind=free&shields=2)
- [Harder: two rockets](../../index.html?debug&overmind=free&rockets=2)
- [The Gatekeeper](../../index.html?debug&overmind=free&fight=gatekeeper), then Sector B by the normal rules, then the dice-free Overmind

Restart and Retry replay the same fight. The form changes the address, so copying it shares the setup.

| Setting | Link | Default |
| --- | --- | --- |
| Fight | `fight=overmind` or `gatekeeper` | `overmind` |
| Overmind starting shields | `shields=1` to `4` | 4 |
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
3. **The Overmind places its shields** on its own turn, before yours, on the spires you can hit most easily. It can shield every live spire but one, so there is always a spire to hit, and the last spire never has a shield.
4. **A shielded spire still fires.** With all five standing, the spire nearest you fires the crossfire whether or not it has a shield.
5. **Arena Pylons.** A standing Pylon adds a shield every 3 turns, if the boss has room for it. One hit destroys it and gives 2 fuel. The next one rises 2 turns later on whichever side is farther from the Skiff: B59 or H59 at the Overmind, B32 or H32 at the Gatekeeper. The first stands in column B when the fight starts.
6. **Sector Pylons.** Each one destroyed takes one starting shield from the Overmind. With both destroyed, its first arena Pylon also comes 2 turns late.
7. **Rockets** launch at your altitude, at most ALT 2, from any live spire.
8. **The Gatekeeper** starts with a shield and can hold one. After its beams fire it slides one hex, always, to the side that leaves you the worse shot. If the Skiff is right beside it on its row it slides past, so it can't be pinned in a corner.

The last spire's altitude pulse is unchanged. Outside All Range Mode the dice work as usual, for guns and Darts too.

`dicefree.js` holds the rules the game and the bot must agree on. The state is `S.df`.

## What the board shows

- The number over a Pylon counts the turns to its next shield.
- A cyan ring marks where the next Pylon rises, one turn ahead.
- **The boss's reply.** Point at a hex, or stay put, and the board shows what the boss will do if you end your turn there. A gold ring and arrows show where the Gatekeeper will slide. A gold frame marks each spire the Overmind will leave open. The briefing panel says the same in words.
- Arrows mark hexes that line up with two spires, gold for an open spire and cyan for a shielded one.
- Shielded spires carry the usual shield. A shielded Gatekeeper gets one too.

![The Overmind today](overmind-before.jpg) ![The Overmind without dice](overmind-after.jpg)

*Before and after: the Overmind fight in the normal game and with the option on.*

![The Gatekeeper today](gatekeeper-before.jpg) ![The Gatekeeper without dice](gatekeeper-after.jpg)

*Before and after: the Gatekeeper.*

![The next Pylon](next-pylon.jpg) ![The settings](setup.jpg)

*The ring on the next Pylon's hex, and the settings form.*

## Why the rules changed after the first playtest

The first version (0.49.0) was too easy in two places:

- **The Gatekeeper lost to a loop:** fire, move one column, repeat. It slid toward your column after firing, which lined it up with you again. It fell on turn 3 without a hit back, in either direction, before its Pylon had finished a single shield.
- **The Overmind's first spire was free.** Its one shield left a safe shot on turn 1 from G59 or C59, and destroying the spire that was about to fire cancelled its crossfire too. After a quick start, though, it could later shield every spire left, and careful play ran out of fuel.

Rules 3, 4, 5 and 8 above are the answer. The preview came with them, because without dice a boss that replies to your move should be something you can plan around.

## Choices made while building

These weren't in the agreed rules:

- The next Pylon's hex is fixed when it is announced, so it can't move at the last moment. If something stands there it rises on the other one.
- Arena Pylons give no points and no salvage, only fuel.
- The Gatekeeper's starting shield, its returning Pylon and the preview of each reply.
- After the Gatekeeper falls the mission carries on, with the Overmind also dice-free.

## Not solved

- **Targeting lock** does nothing where nothing misses.
- **ALT 3** no longer makes you harder to hit in the arenas.

Both need a new effect if the option becomes the real rules.

## Evidence

Simulated pilots only, on the bot's model of the game. "First version" is 0.49.0.

| | First version | Now |
| --- | --- | --- |
| Gatekeeper: "fire, one column over, repeat" | wins on turn 3, no damage, both ways | never wins |
| Gatekeeper: one move repeated, from E31 (74 patterns) | 10 win without damage | none |
| Gatekeeper: two moves alternated, from E31 (2,738 patterns) | 300 win without damage | none |
| Overmind: safe kills on turn 1 | 2 hexes | none |
| Overmind: turn-1 stops that leave a safe kill on turn 2 | 41 of 46 | 1 of 37 |
| Simple pilot: Gatekeeper lasts | 2.8 turns | 6.8 turns |
| Simple pilot: whole missions won | 58% of 300 | 36% of 300 |
| Simple pilot: out of fuel at the Overmind | 100 of 300 | 42 of 300 |

- **From every entry column,** 2 of 24,642 two-move patterns beat the Gatekeeper without damage. Both are zigzags of 6 turns, from D31 and F31. Accepting damage, some patterns win, mostly down to the last shield.
- **Both fights stay winnable.** Exact play beats the Gatekeeper without damage from every entry column, in 6 or 7 turns. A planner that sees every reply in advance won 90 of 90 Overmind fights from simulated arrivals, losing no shields, in 10 turns at most.
- The simple pilot looks one turn ahead and picks up no salvage. The planner shows that a fight is fair, not that it is easy. Starting shields below 4 and two rockets have not been simulated under these rules.

Run `node tools/tests/dicefree.js` to check the rules, the text on screen, the bot's model against the game, and that the normal game is untouched.
