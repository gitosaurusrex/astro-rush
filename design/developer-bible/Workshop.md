# Astro Rush • Workshop notes

Companion to edition 02. The ending is implemented. The Echo and Foundry exercises are proposed tests. Results are blank.

## Design question

Can a pilot make a dramatic recovery by reading the board better? Preserve the deliberate pace of a board game. Resolve feedback quickly and leave the next decision untimed. When borrowing a dramatic moment from an action game, identify the choice that earns it here.

## Level 1 continuity checks

Use [v0.44.0 at `7fb060a`](https://github.com/gitosaurusrex/astro-rush/tree/7fb060a0602f6d4ab8ef38040a1e465479fbc8c8). See the [checkout and test instructions](README.md#verify-the-ending). Pages 8–12 show the intended result. Record the build, settings and any unexpected transition. The written launch introduction is still planned. If testing recognition before that introduction exists, record whether the pilot knew the call sign going in.

| Check | Expected result | Observation |
|---|---|---|
| Last hit on different spires | Fragments start at the struck crystal. All five briefly reignite. No target reopens. | |
| After the blast | Darkness reaches the Skiff. Supplies remain. No additional kill, score or salvage. Four softer returns sound before Victory. | |
| Continue from Victory | Solo Level 1 starts the film. A pilot who skipped the fall can still see the film. | |
| First match | Small lavender ALEPH ZERO and XRT-595 stay in the corners. The first identical return sits alone for two seconds. The opening chord trails off as it appears. | |
| Orbit | The first look down the highway is empty. On the next pass the other pilots are already fighting. No visible arrival effect. | |
| Final cut | Picture and audio cut at 27 seconds. After one silent second the white title fades in and out. Debrief follows at 34 seconds. | |
| Playback controls | Skipping the film reaches debrief. Muting Music silences the entire film. Effects volume controls the live blasts. | |
| Alternate routes | Fast halves the fall. Reduce motion gives the short ending and no film. Multiplayer and later victories bypass the film. | |

**First look, 12.83 seconds**

![The first look down the empty highway with matching IDs on the terminal](art/empty.jpg)

**Second pass, 24.2 seconds**

![Neighboring pilots already in combat](art/battle.jpg)

Ask after the debrief, before explaining the premise, “When did you first notice something was wrong? What did you recognize? What do you think made those sounds?” On a second viewing, ask what the last four blasts mean now. The pilot can miss the sound clue and still follow the story.

## Echo trial • proposed

Use the small arena on page 15. Record two or three completed turns from the pilot’s own earlier attempt, including position, altitude, attack, result and which threats were present. Choose a sequence the pilot can recognize by a distinctive decision. Replay only where the route and shot remain legal. For an incompatible board or missing history, test the room without an Echo. A stand-in recording for development needs a visible test label.

| Trial | What to observe | Replay ID or notes |
|---|---|---|
| Watch without helping | Can the player predict the incoming hit from the flight they remember? | |
| Help and hit | Can they identify the move the other pilot made independently? Did giving up their own shot cost something clear? | |
| Help and miss | Is there still a legal safe exit? Can the pilot distinguish a miss from a scripted loss? | |
| Repeat, reload or rewind | Does a past kill stay in the past? Check points, upgrades, fuel, salvage and shield changes for duplicates. | |
| Try both branch orders | If the fork survives testing, recognition should come before anticipation whichever installation comes first. | |
| Test a prediction | Show the boss guarding the pilot’s favorite route before input. Change route. The defense must stay where it was forecast. | |

The debug autopilot introduced in v0.42.0 can exercise legal moves in the current game. A bot run cannot tell us whether a player recognizes their own choices. Test that with a person before investing in persistent records or adaptive bosses.

## Story questions for the writers

- What can Earth Control reasonably know when it addresses Aleph Zero at the Axis? Keep the proposed transmission on page 28 distinct from the silent Level 1 title.
- Does a choice create a history or expose one that already exists? Which evidence should support both readings?
- Could a machine the player fought once have been a failed Skiff? Treat this as an open question. The first film establishes matching identities and separate battles.
- What does the pilot remember after a history is discarded? Give the Archive a consistent answer before scripting the Other.

## First playable Foundry room

Use a small All Range Mode arena. Number the central line E13–E18. Keep at least one unobstructed flank. Spawn at E13, ALT 0, with 12 fuel and three shields. The Colossus at E15 plans to move before the overhead press hits it. A Welder at E18 stays idle in the teaching pass. Pages 32 and 33 describe expected results.

For the worked example, fix first thrust at four and record the drive roll separately. Follow both outcomes with second thrust rolls one through six. This gives twelve teaching cases. Run a broader randomized pass only after these resolve correctly.

| Observation | Expected result | Actual or replay ID |
|---|---|---|
| Drive hit before movement | The Colossus stays at E15 through the press impact. | |
| Drive miss | The highlighted escape remains possible. The press never follows the target. | |
| Thrust 1 after impact | Dive to ALT 1 at E14 and choose a conventional finish. | |
| Thrust 2 | Enter E15 at ALT 1 and stop. Grant one repair at most. | |
| Thrust 3–6 | E16 is reachable through E15 at ALT 1. A shot is available if unspent. | |
| Full shields | The repair never exceeds four. The preview shows no repair gain. | |
| Wrong altitude | The ordinary collision or blocked-path warning remains visible. | |
| Ignored opening | The shell closes as announced with old component damage intact. | |
| Rewind or restart | No repeated score, perk or repair for the same event. | |

Ask the pilot to predict the press, the open altitude and the next safe position before they confirm. If they cannot, change the preview first. Next, activate the Welder and compare whether the first target changes. Keep the geometry and dice identical.

## Encounter candidates after the teaching room

| Idea | Pilot decision | Keep only if |
|---|---|---|
| Herald | Its rings identify linked units. First it improves aim, then repairs allies. Interrupt the link or finish the exposed threat. | The pilot can tell which units will benefit and when. |
| Conductor | A fixed obelisk powers one effect. Follow a conduit to its source or push through the covered lane. | The link remains legible on a phone. Introduce it separately from the Herald. |
| Arbiter | At one hex it repels. At two or three it opens briefly. At four or more it sends a pursuer. | A low roll leaves another option. Test a press or a shot from above as a second counter. |
| Returning guardian | A smaller rail guardian revisits the Gatekeeper pattern alongside a Mason. | The player recognizes the tell without rereading the boss chapter. |
| Enhanced Deflector | Compare absorbing a hit with returning a marked shot while consuming the perk. | The player can predict the eligible line before committing. Preserve ordinary absorption elsewhere. |
| Tactical salvage | Compare one guaranteed close-range reward against Breach alone. | Approaching danger stays optional and farming never pays for an indefinite loop. |

## Additional room objectives

Use a sealed arena when the six-way controls change the decision. Reveal the victory condition and any scheduled arrivals before the entrance closes. Test interception, destroying supports, protecting a marked capsule or finding a short escape route. Avoid a surprise endurance test immediately before a boss.

## Campaign questions still open

- What carries from one installation to the next? Compare the current refill and one-shield repair with a fresh start at each installation. Track abandonment and resource shortages separately from score.
- Can the scanner distinguish a future pulse, a locked tile and a replayed shot in monochrome? Test a two-effect room with sound disabled.
- Should a pilot who spares the Other hear that pilot first at the Axis? Give the choice a recognizable sound before adding a reward.
- Does the endgame need three visible histories? Prototype the two-board interaction first. Add the third only if pilots can explain the relay, the lane and the core.
- Consider a boss sequence and a mixed-installation challenge after the authored campaign and Master Bastion. Keep the original escalating fortress available.

## Revision record

| Edition | Scope | Evidence |
|---|---|---|
| 01 | Proposed campaign, concept paintings and encounter walkthrough | Codex v0.41.5 and badge captures. New mechanics await prototype tests. |
| 02 | Aleph Zero, the Overmind’s fall, first contact, the Continuum and the proposed Echo system | Expansion v0.44.0 at [7fb060a](https://github.com/gitosaurusrex/astro-rush/tree/7fb060a0602f6d4ab8ef38040a1e465479fbc8c8), film and engine captures, story and design discussions. |

## Aleph Zero and the opening story

Proposed copy for the About screen, the player’s Codex and the launch sequence. The writer’s notes below contain campaign spoilers. See edition 02, pages 8–13, 25 and 28.

### About • The story so far

The first evidence of extraterrestrial intelligence was discovered beyond the asteroid belt.

An immense artificial structure, growing steadily in the darkness between worlds.

For months, humanity watched as autonomous machines assembled its towering walls, crystalline spires and vast geometric causeways. Every attempt at communication went unanswered.

We named it the **Bastion**.

Then, without warning, the invasion began.

At the heart of the fortress resides the **Overmind**, an intelligence of extraordinary computational power. Every hostile vessel, every automated defense and every coordinated assault on Earth originates from within its walls.

Its creators remain unknown. Its purpose is becoming increasingly clear.

Humanity has one opportunity to end the invasion before our defenses collapse.

A single experimental fighter has been dispatched to penetrate the Bastion and destroy the Overmind.

You are its pilot.

**Call sign — ALEPH ZERO**<br>
**Transponder — XRT-595**

### Codex • Aleph Zero

*Experimental Interstellar Fighter*

| Flight record | Details |
| --- | --- |
| Class | Skiff |
| Call sign | ALEPH ZERO |
| Transponder | XRT-595 |
| Origin | Earth |
| Crew | 1 |
| Operational units | 1 |

The most advanced spacecraft ever constructed by humanity, Aleph Zero is the culmination of an unprecedented international scientific endeavor.

Its development brought together Earth’s foremost physicists, aerospace engineers and materials scientists under a single mandate to build a craft capable of carrying humanity beyond the boundaries of its solar system.

The arrival of the Bastion gave that endeavor a new purpose.

With its distinctive white delta hull, crimson dorsal spine and twin vertical stabilizers, the Skiff conceals an extraordinary concentration of experimental technology beneath its compact exterior.

Its propulsion system permits abrupt changes in altitude and direction that would tear a conventional spacecraft apart. An advanced shielding system protects its single occupant, while its forward-mounted ray emitter provides the precision necessary to operate within the Bastion’s confined architecture.

Only one flightworthy prototype exists.

The scientists who built it named it after **aleph-null (ℵ₀)**, the mathematical designation for the smallest infinity. A tribute to the limitless possibilities that awaited humanity among the stars.

Today, the survival of that humanity rests aboard it.

### Before launch • Radio check

> **EARTH CONTROL**<br>
> Final systems check complete. Confirm transponder.
>
> **ALEPH ZERO**<br>
> XRT-595. Transmitting.
>
> **EARTH CONTROL**<br>
> Signal acquired. We have you, Aleph Zero.
>
> *A brief pause.*
>
> **EARTH CONTROL**<br>
> Good luck out there. We’ll be listening.

### Writer’s notes • Campaign spoilers

**Give the pilot one ship to bring home.** At launch, Earth is under attack and destroying the Overmind can end the invasion. Let the pilot believe that all the way through Victory. The campaign gradually reveals that the pilot is fighting for the right of humanity’s future to exist.

**Let recognition come first.** Show `ALEPH ZERO` and `XRT-595` together during the radio check, using the same lettering and placement as the navicomputer in the film. Give players who skip the Codex or play without sound a chance to learn both. When the first friendly return appears after the Bastion falls, leave it alone for the planned two seconds. Let the player recognize their own ship before the list fills up. Keep the Level 1 title silent.

**Save the competing histories for the Archive.** The Continuum compares histories and discards futures in which Earth wins. Keep that knowledge out of the opening. The earlier idea of images of Earth converging on a dark, silent planet could appear among the Archive’s records. Let the player discover what the machine discarded alongside what it kept. Leave open whether each choice creates a history or reveals one that already existed.

**Put a map of home beneath the canopy.** A small illuminated map shows Earth at night. Each point of light marks a place where someone helped build Aleph Zero, from university laboratories and factories to remote observatories and tracking stations. The map stays lit on emergency power. Show it briefly at launch. Return to it later, once the pilot understands how many versions of home are at stake.

**Bring Earth Control back at the Axis.** Let “We’ll be listening” hang unanswered until the proposed final transmission on page 28. Earth Control can acknowledge a brief loss of contact without explaining what it knows about the pilot’s journey.

> Aleph Zero, this is Earth Control.
>
> We lost you for a second there.
>
> Welcome home.

Hold on black through the first two lines. On “Welcome home,” trace the horizon of Earth in a thin line of light and bring back the title melody in a single voice.
