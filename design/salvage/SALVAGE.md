# Salvage drops: design and odds

This is the durable copy of the salvage system's numbers. Change the numbers here first, add a row to the **History** table at the bottom, then mirror them in the `SALVAGE` config object in `index.html`. The code should never hold a number that isn't in this file.

Status: **in the game since v0.10.0** (model v1.2 since v0.37.0: perks count uses, not turns).

## Why

A voyage can be lost to bad dice rather than bad play: six missed shots in a row at 3+ (about 1 in 730) can strand a pilot short of fuel before the next fuel pod. Salvage gives a rare, visible lifeline to pilots who are struggling, and a small, timed reward to pilots who are doing well. It never shows up uninvited: the pilot has to see it, decide it's worth the detour, and fly through it.

## The canister

- When an eligible piece is destroyed, roll for a drop. On a drop, a **salvage canister** appears on that piece's square.
- It lasts for your **next 2 moves**. It expires at the end of OVERMIND's response on the second turn after it drops, so even a kill at your ray's full range (4 rows, or 6 with Overcharge) drops within reach of two moves. Its colour band flickers on its last turn.
- **Collect it by flying through its square** at any altitude: any square on the move's path counts, including the destination. Collection is part of the move, with no extra fuel.
- It is not a piece: it never blocks your ray, a wall's gate or a crash check, it can't be shot, and OVERMIND's forces can't destroy it.
- It can be scanned like any piece. The card shows its tag (SALVAGE), what dropped it, ALT any, the turns left as pips, and a note with exactly what it contains.
- It floats free of the deck, bobbing around mid-height (between ALT 1 and 2) inside a tilted holo ring, so it reads as collectable at any altitude. A pad on the deck and a faint full-height column mark its square.
- Its colour band shows the contents at a glance: **cyan** shield, **orange** fuel, **magenta** perk.
- At most **2** canisters on the board at once. A drop that would make a third doesn't happen and doesn't count as a dry kill.

## Drop odds

| Destroyed piece | Base chance |
|---|---|
| Dart | 20% |
| Ray turret | 20% |
| Scanner dish | 30% |
| Ion tower | 35% |
| Homing rocket | never |
| Pylon | never |
| OVERMIND | never |
| Fuel pod, repair cell | never (they're already supplies) |

Modifiers, added to the base chance:

- **Low:** +15% while shields ≤ 1 or fuel ≤ 4, checked at the moment of the kill.
- **Pity:** +10% for every eligible kill since the last drop (a dry kill). The counter resets to 0 on a drop. It carries over between turns but not between voyages.

The chance is capped at 100%.

### What this works out to

Average number of kills per drop, and the longest possible dry streak, from a fresh pity counter:

| Base chance | Pity +10% (v1): average | Longest | Pity +5%: average | Longest |
|---|---|---|---|---|
| 20% (Dart, turret) | 2.96 | 9 | 3.42 | 17 |
| 30% (scanner dish) | 2.44 | 8 | 2.71 | 15 |
| 35% (ion tower, or Dart/turret while low) | 2.24 | 8 | 2.44 | 14 |

So with v1 numbers roughly one kill in three drops something. The pity step matters most here; lowering it is the first knob to turn if drops feel too common.

## Contents

- **Low** (shields ≤ 1 or fuel ≤ 4): a supply.
  - **+1 shield** or **+3 fuel**, whichever gauge is lower as a fraction of full (shields out of 4, fuel out of 20). Ties go to shields.
  - Supplies never exceed the gauge's maximum.
- **Healthy:** a **perk**, chosen evenly from the list below. A perk lasts for a number of **uses**, not turns (v1.2): it counts down only when it acts, and doesn't wear off with time. It ends when its last use is spent, when a new perk replaces it, or when the mission ends.

### Perks

| Perk | Effect | Lasts |
|---|---|---|
| Overcharge | Your ray reaches 6 rows instead of 4. Range bands stretch with it: 3+ for the first 3 rows, 4+ beyond. | 3 shots (each shot you fire, hit or miss) |
| Targeting lock | +1 to your attack rolls (a natural 1 still misses). | 3 shots |
| Deflector | The next enemy hit on you is absorbed: Dart fire, turret and ion tower fire, rockets, crossfire, the Gatekeeper's laser beams, a Dart ramming you. Crashes, force fields and rams you fly into still hurt. | until it absorbs a hit |
| Cold burn | +1 to every thrust roll. | 3 thrust rolls, starting with the next |
| Ghost signal | Turrets and ion towers need +1 to hit you. | 3 volleys: each enemy turn in which turrets or ion towers fire at you, however many |

- **One perk at a time.** Collecting a new perk replaces the active one, and the log says so. Supplies always apply.
- An active perk shows as a Perk row in the side panel (name, one pip per use left, and "2 shots left" or "until hit") and as a note on the Skiff's card. The perk's effect shows wherever the changed stat appears, such as the reticle lane for Overcharge.

## The cadet run

No random drops in the cadet run, so the lessons stay on rails. If salvage gets a lesson later, it will be a scripted drop.

Related decision: in the cadet run, hovering in place to retry a missed shot costs no fuel.

## Tunable parameters

Everything above that's a number, as it will appear in code:

```js
const SALVAGE={
  base:{fighter:20,turret:20,radar:30,flak:35}, // % per kill (fighter = Dart); anything not listed never drops
  lowBonus:15, pityStep:10, cap:100,            // %
  low:{shields:1,fuel:4},                       // at or below either = low
  lifetime:2, maxOnBoard:2,                     // moves to collect it, canisters at once
  supply:{shield:1,fuel:3},
  perkUses:{overcharge:3, lock:3, deflector:1, coldburn:3, ghost:3}, // v1.2: uses, not turns
  perks:['overcharge','lock','deflector','coldburn','ghost'],
  overchargeRange:6, lockBonus:1, ghostPenalty:1
};
```

## History

| Version | Date | Change | Why |
|---|---|---|---|
| v1 | 2026-12-02 | First approved model: the odds, contents, perks and canister rules above. | A run of missed shots could end a voyage with no way to recover. |
| v1.1 | 2026-12-02 | A canister lasts for your next 2 moves, not "the turn it drops and the next one". Deflector absorbs enemy hits only. Canister rendered in 3D, floating at mid-height. Shipped in v0.10.0. | With the old count, a kill at range 4 dropped a canister one move could never reach. |
| v1.2 | 2026-12-13 | Perks last for uses, not turns: Overcharge and Targeting lock 3 shots, Cold burn 3 thrust rolls, Ghost signal 3 volleys of turret or ion tower fire, Deflector until it absorbs a hit. Shipped in v0.37.0. | Perks ran out before you found a target: in the bot sim 35% of perks did nothing (Deflector 65%, Ghost signal 78%). With uses, 10%. See `tools/hex-sim/perks.js`. |

## Open questions for playtesting

- Is one drop every ~3 kills too generous? If so, try pity +5% first.
- Should Deflector, which is stronger than the others, last fewer turns or appear less often?
- Is a ~1.5-altitude bob the right height, or should the canister sit lower so it reads closer to the deck pieces that drop it?
