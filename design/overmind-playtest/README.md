# Overmind playtest

Open [the lab](../../index.html?debug&overmind=lab) and choose **Start 1 Player Game**. The first warning uses three spires, seed 10101, two spire shields, four hull and 14 fuel. Use **Menu → Overmind playtest** to restart from a different phase, adjust those resources, or switch mirrors and targeting independently. Starting a test replaces the current run. Copy the resulting URL to share a setup. Repeat the same actions to reproduce its dice and launch altitudes. The seed alone does not replay the player's decisions.

- [Five spires](../../index.html?debug&overmind=lab&spires=5) starts with a direct fan.
- [Four](../../index.html?debug&overmind=lab&spires=4) lets the Overmind coordinate the fan and launch gap.
- [Three](../../index.html?debug&overmind=lab&spires=3) adds one reflection.
- [Two](../../index.html?debug&overmind=lab&spires=2) and [one](../../index.html?debug&overmind=lab&spires=1) allow both reflections and weight risk more heavily. The fixture starts at E60 here. At E59 a double return from E would close all one-step exits.
- [Entry](../../index.html?debug&overmind=entry) starts one row before combat. For a complete mission, open the game without the overmind query.

The lab shows the turn, distinct reachable hexes clear of the warned fan and rocket before shooting, and damage taken from each source. Use Debug view to export the actual turn history. A hooked arrow next to a warned line names its mirror hex. Format 3 already records all the warned hexes. The optional direct count tells the viewer where the line turns.

## What to watch

Both arenas use plain hex centers and standard movement colors. A full red border marks a reachable hex under fire. A smaller red border marks a threatened hex outside the current move. Color-blind mode keeps its crosshatching. The player’s chosen route and the rocket forecast keep their direction cues.

In Attack, tap a line to select its target, then press Fire. Check that changing altitude, shields and range removes invalid lines. Try [five spires with no shields](../../index.html?debug&overmind=lab&spires=5&shields=0) and move to E61 at ALT 1 to compare three targets.

Can the pilot identify the firing spire, read the red hexes and cancel the attack? Do players notice when a rocket can be intercepted, especially on one thrust? Record the seed, phase, thrust, device and turn when an attack feels unavoidable. A rocket can still hit on the same turn as a fan. The one-thrust safeguard applies to the fan alone. The targeting planner also rejects combinations that raise the minimum thrust needed to escape both threats from the same state.

The planner shares geometry and scoring with the [seeded study](../overmind-progression/README.md). It reads the board before rolling thrust, leaves flying rockets alone and uses no pilot history or remote service. The browser uses live movement, shots and active perks, including the seventh thrust from Cold burn. The study pilot used simplified perks. Only a fresh rocket can switch launch gaps. The debug autopilot reads the exact current warning and counts overlaps once. Its lookahead still approximates future warnings with direct fire.

[Approved deployment storyboard](storyboard.png) · [Workbench handoff](audio-follow-on.md)

## Follow-on changes

- Player README and codex. Carry forward [the arena changes](../overmind-arena-c/README.md#follow-on-changes). Cover mirror timing, red warnings, and the single fan roll. Replace the old aim ring instructions for both arenas. Show how to tap a target or aim line and cycle valid shots with Q / E. Refresh the approach, overview, victory, free-look, board, om-front, om-crossfire and om-rocket captures.
- Developer docs. Document the shared overmind.js planner, lab parameters, and optional direct count on replay lines. The browser's three graphics modes use the same rules. Reduce motion skips deployment travel and the reflection delay.
- Audio workbench. See [the sound slots, trigger matrix and scene request](audio-follow-on.md).

## Playtest captures and checks

[Three spires](three-spires.png) · [Two spires](two-spires.png) · [Reflected volley](reflection.png) · [Phone setup](setup.png) · [Lite](phone-lite.png) · [Standard](phone-standard.png)

Run `node tools/tests/mirrors.js` from the repository root. The same check runs in portrait touch emulation with `PHONE=1` and in Lite with `PHONE=1 LITE=1`. The tests compare repeated seeds, toggle the two features, cancel the firing spire and force a miss on the triple intersection. The next forced die would hit if the game rolled twice. The test checks all four sound triggers and visits all five spire counts. The captures use Chromium. Physical phone performance and speaker balance still need human testing.

The reference encounters and model checks are in `tools/tests/approach.js`, `tools/tests/refraction.js`, `tools/tests/tactics.js` and `tools/tests/progression.js`.
