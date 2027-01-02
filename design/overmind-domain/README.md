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

## The reveal (v0.48.1)

The first version lifted the curtain on the whole Overmind, already lit, in a black void. The user asked for it to come out of the dark in pieces, and then for the pieces to be filmed: three head-on camera shots, each cut further back than the last, with sound.

![Before, the whole Overmind as the title fades; after, the eye alone, filling the screen](reveal-before-after.jpg)

![Nine moments of the reveal, from the eye to the finished arena](reveal-steps.jpg)

[Play it](../../index.html?debug&overmind=reveal): choose **Start 1 Player Game** and it starts

One beat is 500 ms, twice the game's `HALF_BEAT`. Times are at Normal speed, from the start of the fade to black.

| Starts at | Picture | Camera | Sound |
| --- | --- | --- | --- |
| 0 s | Fade to black under the title, then the title fades. Only darkness behind it | | A rumble (Wall sinks) |
| 1.9 s | The eye fades in alone (0.8 s) | **Shot 1:** fills the screen, slowly pulls out | The braaam |
| 6.7 s | The eye, further off | **Shot 2:** cut back, still pulling away | The braaam |
| 7.0 s | The central keep's outline flickers on (0.5 s) | | Low boom, with a crackle under it |
| 7.6 s | The keep's tracers fade up (0.7 s), then a hold until the braaam has died away | | |
| 11.7 s | The keep, smaller | **Shot 3:** cut to a wide lens over the spires. It backs away and sinks, slowing to a stop at 15.7 s at floor level in the middle of the battlefield | The braaam |
| 12.0 s | The other towers' outlines flicker on, from the keep out to both tips (2.1 s) | | Six booms, each higher than the last |
| 14.0 s | Their tracers, the same way (1.7 s) | | |
| 16.0 s | The spires fire, the middle one first, then sink to their usual height (2 s) | At rest, with a shake | Three blasts, 200 ms apart |
| 18.2 s | The cavern walls fade up (1.5 s) and hold for three beats | At rest, perfectly still (the user's ask) | The low boom again, lower and longer |
| 21.2 s | The whole arena, still on its dark floor | Up over the Skiff and back to the game's view (2.6 s) | |
| 24.1 s | The solid hexes blip in from the Skiff outwards, and the dark floor round them drops away into the pit (2.1 s) | At rest in the game's view | The rumble again |
| 26.5 s | All Range Mode | | |

Flicker keeps to WCAG 2.3.1: no part of the picture dips more than twice.

### Settled on the way

The user picked the camera's flight back over a fade through black, and a blast of low brass on each cut. Then they asked for a floor: without one the Overmind floated in space, and you could see through the feet of its towers.

In v0.53.1 the user replaced the synthesized brass with a recording, "Deep Braaam" by Film Crux. It starts on the cut, swells to its loudest about 1.5 s later and rings for 6 s. The user then asked for at least half a second of silence between blasts, so the first two shots grew to 5 s each: `hush` fades what is left at 4 s and holds the picture for the last second. The original WAV carried a constant offset that used up 3 dB of headroom without being heard. Filtering below 18 Hz removed it, and the mix stays under full scale with no limiter. `SFX_FILES` in `index.html` holds recorded sounds, and the old jsfxr entry is the stand-in when the file can't load.

### How it works

`enterDomain` in `index.html` is the shot list. `shot(from, to, ms, ease)` cuts to a framing and glides to another while the lights play, so adding or retiming a shot is one line. Framings are given as a width or height to fit (`fitW`, `fitH`), or as a place to stand and how many degrees to see from side to side, so each one fits a phone held upright as well as a wide window. In shot 1 the narrow screen crops the eye's corners to keep it tall.

`domain.dawn` holds how far each light has come. `OvermindArena.dawning` teaches the Overmind's materials to follow it: their own light (tracers, outlines) by distance from the keep, everything else by the light in the room. A part that is still dark is exactly the colour of the void, so it leaves no silhouette. Until the towers' turn nothing else is drawn at all, so the keep stands alone at its full height. The eye has a layer of fine detail that shows only during the scene. The arena is drawn once in full behind the closed curtain first, so nothing stalls when it comes into view.

The dark floor (`still` in `domain.js`) is one plane under everything, there from the first frame to the last solid hex. It shows a picture of the arena taken from below the floor (`reflectStill` in `index.html`), blurred towards the viewer and broken up by a small tilt of each hex, slight unevenness and grain, so it reads as polished stone and not as a mirror. The picture is taken only during this scene: 30 times a second on Full, 20 on Standard and 12 on Lite, at a smaller size each. In play the floor is the usual one, and nothing is spent on it.

Run `node tools/tests/reveal.js`.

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
