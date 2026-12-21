# The Overmind’s domain

Can a pilot see the entire fight on a phone and still tell where the Skiff can fly? These captures use the existing three-spire playtest, seed 10101, in a 390 × 844 touch viewport with Lite graphics.

| Previous approach | Domain |
| --- | --- |
| ![The old diagonal board with the outer spires at the edges](../overmind-playtest/multi-three-lite.png) | ![The three spires and side mirrors in the new view](phone.png) |

[Full on desktop at entry](arrival.jpg) · [Full with three spires](desktop.jpg)

## Playtest

Choose **Start 1 Player Game** for each link. Starting a test replaces the current run.

- [Entry](../../index.html?debug&overmind=entry) starts at E56. Fly one hex forward to E57. The board fades and the grid expands from the Skiff. Tap the board or press Space to skip. Reduce motion bypasses the cut.
- [Three spires](../../index.html?debug&overmind=lab&spires=3&seed=10101) starts on the first warning. Can you see the two edges, find an escape and distinguish a safe move from a threatened one? Try the same turn in Lite on a phone.
- [Last spire](../../index.html?debug&overmind=lab&spires=1&seed=10101) starts with the centre spire lined up. A successful shot brings down the keep and extinguishes the grid. Start training afterwards to check that the normal board returns.

## Scope

The bright 9 × 6 area is the existing approach. The dim grid and outboard machinery occupy no playable hexes. The light shifts from blue to red as spires fall. The last spire activates the four sockets when it can warn an altitude attack.

The scene reuses a procedural floor and a single mesh for the machinery. Lite simplifies the towers and floor shading. Standard adds moving light along the grid. Full adds light waves and a field of particles. The hidden board skips its reflection pass. The eye flare uses two sprites with a shared material. No new sound slots are required.

Run `node tools/tests/domain.js` from the repo root with `MODE=lite PHONE=1`, `MODE=standard` or `MODE=full`. Set `SHOT=/tmp/domain` to save captures. Browser emulation checks framing and interaction. Measure frame rate and heat on physical devices.

## Concealing the approach

| Previous Free Look, Lite | Shrouded Free Look, Full |
| --- | --- |
| ![Exposed spires before entering](old-free-look.jpg) | ![A glint in violet clouds](shroud-full.jpg) |

| Phone Lite at E56 | After crossing to E57 |
| --- | --- |
| ![Green moves through the mist](shroud-phone.jpg) | ![The five spires revealed](reveal-phone.jpg) |

The keep, including its light, shield effects, shadows and reflection, stays hidden until the blackout. The title, banner and cover omit the gas and glint. The mist samples a single seeded noise texture at three depths on Lite, five on Standard and seven on Full. Free Look can orbit the volume from behind or enter it without exposing the model. The lab and resumed fights open directly in the domain.

To reproduce, open the entry fixture, choose **View → Free look** and orbit before moving. Return to the Skiff, then fly into a highlighted hex. Try skipping the cinematic, then repeat with Reduce motion. The cadet course should stay clear.

## Last spire · altitude pulse

[One-thrust test](../../index.html?debug&overmind=lab&spires=1&seed=10011). The Skiff starts at E60 on ALT 1. Choose ALT 0 and tap the Skiff or press Space to dive in place. Hold fire to see the next lock. Stay at ALT 0 for the next response to take the hit. A climb costs one extra fuel.

![One thrust at E60 with the four ALT 1 lights and the marked altimeter](altitude-phone.jpg)

- At one spire, launches stop. A rocket already in flight finishes normally. Once clear, the four emitters mark the current altitude before the next thrust roll.
- The pulse is withheld unless a single vertical step can leave fuel in the tank. Crossfire keeps the Skiff’s starting hex clear on pulse turns, including reflected paths. Other hexes may still be under fire.
- Staying on the marked layer costs one shield without a roll. The Deflector absorbs it. Pulse and beam overlap costs at most one shield. Destroying the last spire cancels the entire warning.
- On 500 matched missions with the simulator’s greedy pilot, the rocket control won 201 and the pulse won 208. Both reached the approach 435 times. These results do not establish increased difficulty. For human tests, record how often the warning changes the shot order or the decision to spend fuel on a climb.
- Reproduce with `node tools/tests/pulse.js` and `node tools/tests/multifan.js`. In `tools/hex-sim/sim.js`, compare `runP2(500, {altitudeFinale: false})` with `runP2(500)`.

## Earlier rocket experiment

The rocket control uses a two-hex first flight. In **Menu → Overmind playtest**, the optional last-spire setting lets a newly launched rocket travel three hexes on its first flight. It makes that decision before rolling thrust. The rocket remains stationary on the launch turn. There is still one rocket and one shared crossfire roll.

- [Control](../../index.html?debug&overmind=lab&spires=1&seed=10020&hull=3&fuel=5&final=rocket) and [faster launch](../../index.html?debug&overmind=lab&spires=1&seed=10020&hull=3&fuel=5&surge=1) both start at E60, ALT 1 with one thrust.
- Preview D60 and F60 at the same altitude before firing. The faster rocket reaches F60. D60 stays safe. The rocket still needs a 3+ to hit. Run `node tools/tests/lastspire.js` to check the forecast against actual flight.
- The speedup is withheld unless holding or a one-thrust move avoids movement hazards, the warned fan and the faster rocket while leaving fuel. The ordinary launch can still threaten all exits if the original position was already difficult. A shot or perk can change the outcome.

### Why keep this optional?

A local study ran 500 seeded missions per pilot. Each time the last spire was reached, it copied the position and random stream before launching and warning. The control matched the original mission outcomes. Counts below are wins out of the runs that reached the last spire. The two pilots use different tactics and perk policies.

| Final phase | Greedy, 242 encounters | Reflex, 354 encounters |
| --- | ---: | ---: |
| Original rocket | 201 (83.1%) | 309 (87.3%) |
| Redirect the straight beam back toward the Skiff from the rear row | 202 (83.5%) | 309 (87.3%) |
| Always start a new rocket at three hexes | 195 (80.6%) | 300 (84.7%) |
| Three hexes only with an escape | 197 (81.4%) | 303 (85.6%) |

The control ended in a first-turn win for 130 Greedy and 162 Reflex encounters. Across 368 and 705 final turns respectively, the pilots climbed on only three and seven turns. The redirected beam reduced the number of safe cells without much impact on results. The guarded launch changed a few outcomes, with little change to mean fuel burn. Human testing should check whether it creates an interesting movement decision after a miss. These small differences are exploratory. Only the guarded launch is available in the game as an opt-in lab test.

## Wider keep study

These are concept frames made with the game’s own hexagonal tower geometry. Only the study adds the two wings. The playable scene and camera are unchanged.

| Current | Proposed |
| --- | --- |
| ![Central keep and two shoulders](towers-before.png) | ![Two stepped wings flank the keep](towers-after.png) |

![Three-quarter view of the extended keep](towers-angle.png)

Each wing mirrors twelve towers in three staggered rows. The tallest flank reaches about 85% of the central tower’s height. Lower towers step forward toward the arena. The five red crystals remain the only firing spires. The wide camera is for comparing silhouettes. On phones the outermost towers would continue beyond the edges of the normal play view.

[Phone study at the existing play zoom](towers-phone.png)

At this scale, the wings extend offscreen while the five targets and both side edges remain visible. A wider establishing shot during the reveal would show the full silhouette before returning to this framing.
