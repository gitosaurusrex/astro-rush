# Boss fights without dice

Since v0.51.0 the Gatekeeper and the Overmind fight without dice. In the sectors the thrust die and to-hit rolls stay as they were.

Since v0.54.0 the Gatekeeper [stomps](../gatekeeper-fight/README.md) instead of firing beams: its relay and mirrors (rules 9 and 10) are gone, and the ring without arrows shows where it will walk.

Straight into a fight, from `?debug`:

- [The Gatekeeper](../../index.html?debug&fight=gatekeeper), then Sector B with dice, then the Overmind
- [The Overmind](../../index.html?debug&fight=overmind)

**Menu → Boss fight playtest** has the same two with settings. The form writes them to the address, so copying it shares the setup, and Restart replays the same fight.

| Setting | Link | In a real mission |
| --- | --- | --- |
| Overmind starting shields | `shields=1` to `4` | 4 |
| Rockets in flight at once | `rockets=1` or `2` | 1 |
| Sector Pylons already destroyed | `pylons=0` to `2` (at the Gatekeeper, `0` or `1`) | as you left them |
| Longest Gatekeeper walk | `stride=1` to `6` | 6 |
| Live spires, Skiff shields, fuel, seed | `spires=`, `hull=`, `fuel=`, `seed=` | |
| Gatekeeper's column | `keeper=A` to `I` | |
| Perk you start with | `perk=lock`, `ghost`, `overcharge`, `deflector` or `coldburn` | what you carry in |

## Rules

`dicefree.js` holds what the game, the simulator and the autopilot must agree on. The state is `S.df`.

1. **Nothing misses.** Your ray, the crossfire, the Gatekeeper's beams and rockets always hit. Thrust is 3 every turn.
2. **Shields break.** A shield takes one hit and is gone.
3. **The Overmind places its shields** on its own turn, on the spires you can hit most easily. It can shield every live spire but one, so there is always a spire to hit, and the last spire never has a shield.
4. **A shielded spire still fires.** With all five standing, the spire nearest you fires the crossfire.
5. **Arena Pylons.** A standing Pylon adds a shield every 3 turns, if the boss has room for it. One hit destroys it and gives 2 fuel, no points. The next one rises 2 turns later on whichever side is farther from the Skiff, and its hex is marked a turn ahead: B60 or H60 at the Overmind, B32 or H32 at the Gatekeeper.
6. **Sector Pylons.** Each one destroyed takes one starting shield from the Overmind. With both destroyed, its first arena Pylon also comes 2 turns late.
7. **Rockets** launch at your altitude, at most ALT 2, from the nearest live spire.
8. **The Gatekeeper** starts with a shield and can hold one. How far it walks next, 1 to 6 hexes, is rolled out of sight before your turn. Gold frames mark the two hexes it can stop on. When your turn ends it takes the way that leaves you the worse shot, and the ring and arrows show which that is for the hex you point at.
9. **Its relay.** A crystal on its rail goes to the column you stop in and fires a second fan of three. The relay can't be shot. If the Gatekeeper stops in your column, the relay stays down.
10. **Its mirrors.** Once it is down to 2 hits, diagonal beams that reach the arena's sides turn back in, as the Overmind's do.
11. **There is always a way out.** A relay beam or a reflection that would leave no safe hex, staying or one thrust away, is left out. The Overmind's crossfire has its own older version of this rule with one small gap: at ALT 0 beside or behind a standing Pylon (110 of 19,902 positions) some volleys leave only two-thrust dodges. You always have 3.
12. **Targeting lock** waits for a shield. Your next shot at a shielded boss goes through and hits what is behind it: the Gatekeeper loses a hit, or the spire falls. That ends the lock, whatever uses were left. The shield is not broken: the Gatekeeper keeps its own, and the Overmind moves a fallen spire's shield to another spire on its turn, if it has room. Shots at open spires, Pylons and rockets don't use the lock.
13. **Ghost signal** makes the boss aim at the hex and altitude you started the turn on. The Gatekeeper's walk and relay, the Overmind's shields, crossfire and altitude pulse all go by it. Homing rockets still fly at you and rise where you are. Each turn it is fooled uses one of the three; staying put uses none. A violet mark shows where it aims, and the preview shows the answer it will really give. The way out in rule 11 is still counted from where you are.
14. **ALT 3** lifts you over the relay's beams and the reflected part of any beam. Direct beams, rockets and the altitude pulse still hit. The way out in rule 11 doesn't count on it, so there is one at every altitude either way.

![The Gatekeeper](gatekeeper.jpg)

*It is on column C and rolled 6. The ring is where it will stop if you hold still, the arrows show the way, and the orange frame is where the relay goes.*

![Its mirrors](gatekeeper-mirrors.jpg)

*Down to 2 hits, the beams turn back off the arena's sides.*

![The Overmind](overmind.jpg)

*Four of five spires shielded, a Pylon counting down to the next shield, and the open spire framed in gold.*

![The arena with and without the small arrows](no-arrows-before-after.jpg)

*Until v0.53.5, small arrows marked each hex that lined up with two spires, gold to an open spire and cyan to a shielded one. The owner asked for them to go.*

![Ghost signal](ghost-signal.jpg)

*Ghost signal: the violet mark is the hex the Gatekeeper aims at. You are about to stop two hexes away, and its relay will still go to the old column.*

![ALT 3](alt3.jpg)

*The same turn planned at ALT 3. The small faint outlines are beams that pass beneath you.*

## How the Gatekeeper picks its walk

The roll had to go out of sight without the walk becoming a surprise, so its length is known before you move. Three ways to pick the direction were simulated on the arena of v0.50.0 (150 missions, the quick pilot; "safe" is the share of hexes in reach that cost no shield):

| | Safe hexes | Turns to beat it | Shields lost there | Shot down there |
| --- | --- | --- | --- | --- |
| Direction fixed before your turn | 53% | 5.2 | 0.34 | 3 of 148 |
| The same, with 4 hits instead of 3 | 51% | 6.8 | 0.50 | 14 of 148 |
| **It answers your move (built)** | 46% | 6.7 | 0.53 | 8 of 148 |

With a fixed direction you can walk to where it will be and wait, and the fight is easier than the 0.49.1 playtest that was "still a little easy". Letting it answer keeps the fight at 3 hits, and the preview keeps it readable.

## Evidence

Simulated pilots on the autopilot's model of the game, not people.

- **Fair:** a planner that sees every reply in advance beats the Gatekeeper without damage from all nine columns, in 6 or 7 turns, and won 16 of 16 Overmind fights from simulated arrivals without losing a shield.
- **Never boxed in** at the Gatekeeper: 0 of 14,175 positions.
- **No loops:** none of 74 single moves, and 6 of 2,738 two-move patterns from E31, beat the Gatekeeper, and those 6 cost 2 or 3 shields.
- **Whole missions (300, quick pilot):** the Gatekeeper falls in 279 of the 297 fights reached, in 6.7 turns, for 0.54 shields. 18 end there and none runs out of fuel there. The Overmind falls in 37% of the fights reached, and 35% of missions are won.

## Would jamming perks be worth a Pylon?

An idea on the table was that a standing Pylon jams your perks. The worry was that going for a Pylon puts you out of position. Measured with a pilot that reads one reply ahead (60 Gatekeeper fights, 40 Overmind fights):

| | Gatekeeper | Overmind |
| --- | --- | --- |
| Never goes for Pylons | won 85%, 9.7 turns | won 15% |
| Shoots a Pylon when it is handy | won 100%, 8.7 turns | won 33% |
| Goes after every Pylon at once | won 100%, 11.0 turns | won 97%, 18.2 turns |

- **At the Gatekeeper a detour costs about 1.5 turns** for each extra Pylon. Getting Cold burn or Overcharge back saves 0.5 to 1 turn over the whole fight, so it never repays the trip. With the next Pylon rising on the Gatekeeper's side the detour is only a third of a turn cheaper over a fight.
- **At the Overmind you go for the Pylons anyway,** because the fight is lost on fuel if you don't. A jam would only take perks from players who are already losing.
- **The jam itself hardly shows** for a pilot that shoots handy Pylons: 8.6 turns with perks jammed, against 8.1 to 8.7 with them free.

It isn't built, and these numbers don't support it.

## Is either perk too strong?

Targeting lock and Ghost signal went in as a trial, and stayed after a playtest on 2026-12-31. Each run starts with a full perk. The first two columns are the autopilot's quick pilot with one careless turn in four (300 Gatekeeper fights, 400 Overmind fights with 2 to 4 shields and 13 to 19 fuel). The last is a pilot that reads one reply ahead (80 Gatekeeper fights).

| Perk you start with | Gatekeeper, quick pilot | Overmind, quick pilot | Gatekeeper, reads ahead |
| --- | --- | --- | --- |
| None | won 98%, 9.0 turns | won 35% | won 80%, 9.5 turns |
| **Targeting lock** | won 97%, 8.3 turns | won 49% | won 86%, 8.1 turns |
| **Ghost signal** | won 99%, 8.7 turns | won 49% | won 81%, 8.7 turns |
| Overcharge | won 99%, 9.0 turns | won 48% | |
| Cold burn | won 98%, 8.4 turns | won 43% | |
| Deflector | won 100%, 7.4 turns | won 37% | |

- **Both land beside Overcharge** at the Overmind, so neither stands out.
- **At the Gatekeeper the lock saves a turn or so,** because it skips one shield. Three uses that each went through a shield would have been another matter, so it is one shot.
- **The fastest clean win hardly moves.** A planner needed 6 to 7 turns at the Gatekeeper with no perk or the lock, and 5 to 6 with Ghost signal (four columns).
- **Ghost signal keeps the way out:** 0 of 127,575 Gatekeeper positions, over every column it could aim at, are boxed in. At the Overmind the share is the same as without it (540 of 99,510).
- **With the lock, a shielded spire can fall on your first turn** at the Overmind, which makes it a four-spire fight. Holding the lock back until turn two was simulated (600 fights): it drops the quick pilot from 50% to 38%, against 35% with no perk, so the perk would hardly be worth saving. It stays as it is.

## What ALT 3 changes

Beams passing beneath ALT 3 raise the Gatekeeper's safe hexes from 46% to 57% for the pilot that reads ahead. Whole missions come out the same (300 simulated, 35% won, the Gatekeeper beaten in 279 of 297 fights), because the quick pilot hardly ever climbs that high in a fight. It adds no shot: ALT 3 is above both bosses, and every turn up there still burns fuel.
