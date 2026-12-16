# VICTORY banner: the Skiff climbs (v0.43.0)

The owner asked for the VICTORY banner's art to be based on the Skiff, pointed upward, keeping the gold outline style
and pairing with the DEFEAT banner's composition. Three sketches were rendered by the game's own banner code (Ascent: one
big Skiff; Formation: a lead Skiff and four wingmen in a V; Over the fallen fortress: the Skiff rising out of the dead
spires). The owner picked **Ascent**. The sketches and their generator are in the project files (`victory-screen/`).

- The emblem (`svg.vship` in `#victory`) is the Skiff's plan view drawn from `buildShip`'s numbers: the delta wing
  (nose 0.47, tips ±0.47, trailing edge −0.33), the 0.15-wide fuselage, the canopy at 0.1, the pink-orange wingtip panels,
  the twin fins, two nozzles and their flames. Gold stroke (`vgold`) over the purple fill (`vfill`), as the old crest.
- It matches the DEFEAT emblem: width `min(72vw,500px)`, viewBox 400×260, stroke 3.4, the word overlapping it by
  `.925em`, and the board dimmed behind the banner (`backdrop-filter`).
- Build-up (`build-up.gif`, `build-up-frames.jpg`): the Skiff climbs 80 px into place (`vicClimb`, as `dftRise`) with its
  engines igniting, speed lines streak down, the wing flashes and settles at 12 % (`vicLit`, as `dftTier`), the canopy's
  glow pops (`dftOrb`) and the canopy opens (`vicCan`, as `dftEye`). The engine flames then pulse slowly (`vicBurn`,
  2.4 s), like the spires' shafts on DEFEAT; with Reduce motion they hold still.
- The ring burst (`.vring`) was a square: the game-wide `border-radius:0!important` overrode its `50%`. Now `!important`.

Pictures: `desktop-before-after.jpg`, `phone-before-after.jpg`, `pair-with-defeat.jpg`.

Re-check: `node tools/tests/banners.js` (jumps straight to the banners; no gameplay). `SHOT=<prefix>` saves both.
