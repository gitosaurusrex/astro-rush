# Overmind playtest

Open [the lab](../../index.html?debug&overmind=lab) and choose **Start 1 Player Game**. The first warning uses three spires, seed 10101, two spire shields, four hull and 14 fuel. Use **Menu → Overmind playtest** to restart from a different phase, adjust those resources, or switch mirrors and multi-spire fire independently. Starting a test replaces the current run. Copy the resulting URL to share a setup. Repeat the same actions to reproduce its dice and launch altitudes. The seed alone does not replay the player's decisions.

- [Five spires](../../index.html?debug&overmind=lab&spires=5) uses the nearest open fan.
- [Four spires](../../index.html?debug&overmind=lab&spires=4) starts with all four firing, including shielded A and I. No reflections yet.
- [Three spires](../../index.html?debug&overmind=lab&spires=3) allows one reflection per fan. A, E and I all cover E61. Shoot E from E59 before moving, then inspect E61. A and I still cover it, even through their own shields.
- [Two spires](../../index.html?debug&overmind=lab&spires=2) and [one spire](../../index.html?debug&overmind=lab&spires=1) allow both eligible reflections per fan. Outer spires have only one on-board diagonal.
- [One-fan control](../../index.html?debug&overmind=lab&spires=3&multi=0) uses the nearest open fan with guarded mirrors, without the earlier targeting planner.
- [Entry](../../index.html?debug&overmind=entry) starts one row before combat. For a complete mission, open the game without the overmind query.

The lab shows the turn, distinct reachable hexes clear of the warned fan and rocket before shooting, and damage taken from each source. Use Debug view to export the actual turn history. A hooked arrow next to a warned line names its mirror hex. Format 3 already records all the warned hexes. The optional direct count tells the viewer where the line turns.

## What to watch

Both arenas use plain hex centers and standard movement colors. A full red border marks a reachable hex under fire. A smaller red border marks a threatened hex outside the current move. Color-blind mode keeps its crosshatching. The player’s chosen route and the rocket forecast keep their direction cues.

In Attack, tap a line to select its target, then press Fire. Check that changing altitude, shields and range removes invalid lines. Try [five spires with no shields](../../index.html?debug&overmind=lab&spires=5&shields=0) and move to E61 at ALT 1 to compare three targets.

Can the pilot distinguish red hexes that will clear after a shot from ones that remain dangerous? Does the rocket forecast help when thrust is low? Record the seed, phase, thrust, device and turn.

## Shared roll and safety

The browser, simulator and autopilot use the same warning policy in `overmind.js`. At four or fewer spires it orders live fans by the nearest direct beam, then column distance and spire order. It guards each fan as in the mirror study. If the union leaves no hold or one-step escape, it removes the farthest fan’s reflections, checks again, then removes that fan if necessary. It repeats before warning, without reading the thrust die. Only the warned lines fire. The nearest open spire launches the rocket, which can still threaten a crossfire escape.

Every beam retains its spire through the player's turn. At impact the game rolls one die if any surviving beam covers the Skiff. One miss ends crossfire. One hit costs at most one shield. A rocket rolls separately. A single sound cue accompanies each charge and discharge.

## Seeded checks

The table shows wins across whole level-one missions using seeds `1000 + 7i`. The default uses a two-hex first flight and 4+ crossfire. The alternate uses three and 3+. ALT 3 raises either threshold by one.

| Pilot | Default | Alternate |
| --- | ---: | ---: |
| Greedy, simplified perks | [855 / 2,000 (42.75%)](greedy-default.json) | [555 / 2,000 (27.75%)](greedy-tuned.json) |
| Game autopilot, Reflex with salvage and perk hooks | [309 / 500 (61.8%)](reflex-default.json) | [169 / 500 (33.8%)](reflex-tuned.json) |

Run `node tools/hex-sim/multifan.js 2000 default` or `node tools/hex-sim/multifan.js 500 default reflex`. Substitute `tuned` for `default` to try the alternate. The Reflex runs use the game decision module inside the simulator. The two pilots use different perk handling, so compare settings within a row.

The earlier 46.2% and 32.3% figures reproduce when each hex is assigned to the first beam that covers it before the player acts. Removing that beam then removes coverage by every other spire on that hex. Keeping each source through cancellation gives the results above. Multiple sources covered the Skiff on 860 of 3,519 default crossfire rolls. The guard reduced the number of firing spires on 1,293 of 2,604 four-spire warnings. These counts refer to turns, not the number of individual fans withheld.

[Approved deployment storyboard](storyboard.png) · [Workbench handoff](audio-follow-on.md)

## Follow-on changes

- Player README and codex. Carry forward [the arena changes](../overmind-arena-c/README.md#follow-on-changes). Cover mirror timing, red warnings, and the single shared roll. Replace the old aim ring instructions for both arenas. Show how to tap a target or aim line and cycle valid shots with Q / E. Refresh the approach, overview, victory, free-look, board, om-front, om-crossfire and om-rocket captures.
- Developer docs. Document the shared overmind.js warning policy, lab parameters, and optional direct count on replay lines. The browser's three graphics modes use the same rules. Reduce motion skips deployment travel and the reflection delay.
- Audio workbench. See [the sound slots, trigger matrix and scene request](audio-follow-on.md).

## Playtest captures and checks

[Three spires on Lite](multi-three-lite.png) · [Two spires on Lite](multi-two-lite.png)

Run `node tools/tests/multifan.js` to check every surviving spire combination, position, altitude and mirror parity, plus forced hits and misses before and after a cancellation.

Run `node tools/tests/mirrors.js` from the repository root. The same check runs in portrait touch emulation with `PHONE=1` and in Lite with `PHONE=1 LITE=1`. The tests compare repeated seeds, toggle the two features, cancel a single source, check that shielded warnings remain and force a miss on an intersection. The next forced die would hit if the game rolled twice. The test checks all four sound triggers and visits all five spire counts. The captures use Chromium. Physical phone performance and speaker balance still need human testing.

The reference encounters and model checks are in `tools/tests/approach.js`, `tools/tests/refraction.js`, `tools/tests/tactics.js` and `tools/tests/progression.js`.
