# Changelog

All notable changes to Astro Rush are recorded here. Versions follow [semantic versioning](https://semver.org/): while the game is in 0.x, new features bump the middle number and fixes bump the last.

## [Unreleased]

## [0.16.0] - 2026-12-09

Phase 1 of the hex overhaul: the same game on a hex board, with level generation that can't build a no-win layout. Thrust dice, All Range Mode and OVERMIND come in Phase 2.

### Changed
- **The board is made of hexes.** Flat-topped hexes in 9 columns and 36 rows, with odd columns set half a row forward, so a column still runs straight up the board. Walls are hex columns with a neon band at every level, force fields are glowing hex rings, and move previews, gun reach and the ray's path are drawn as hexes.
- **Moves are 1–3 hex steps**, each straight ahead or diagonally forward (the hex version of advancing 1–3 rows and drifting a column per row). A 3-step move is still a burn and costs 1 extra fuel. In the Warden's vault you can still hover in place, or sidestep to either back-diagonal hex.
- **Ranges count hexes.** Ray turrets and ion towers reach 2 hexes in every direction. Darts dive 2 hexes a turn toward your column and fire from up to 3 hexes ahead within one column of yours. Homing rockets take the hex that closes on you fastest. Your ray still fires straight up your column for 4 rows with the same rolls.
- **The vault is open.** The core gate at row 29 and the vault's rings are gone. A cyan seam marks where the Warden's approach starts, and every hex past it carries a faint six-way mark (All Range Mode arrives there in Phase 2). The death recap's track now ends at the vault and the Warden.
- The cadet run's last lessons moved to match the hex board (the fuel pod, the repair cell and the second turret sit a little earlier), so every lesson still takes the moves its card describes.
- Games saved by an earlier version start fresh, because their board was square.

### Added
- **No-trap level generation.** Every sector (deep space with the outer wall, Sector A, Sector B with the inner wall) now has its own seed, made from the level seed, the sector and the attempt. Sectors are built in flight order and checked against the ones already locked, seams included: every hex you can stop on has at least one safe altitude (one you can fly at where no ray turret or ion tower can shoot you), every wall gap and the vault can be reached, and every fuel pod and repair cell can be shot. A sector that fails is rerolled on its own. Turrets and ion towers are kept more than 4 hexes apart so their reach never overlaps. Hexes with a piece on them and the wall rows (which one move always carries you through) are not counted.
- `tools/hex-sim/`: the playability simulator, updated with a Phase 1 variant that loads the game's own generator and hex helpers from `index.html`.
- The debug hook (`window.__astroRush`) gains `hexTests()`, the hex helpers, `makeLayout`, `trapHexes` and `genStats` (layouts built and rerolls per sector).

### Fixed
- Restored the 0.14.0 and 0.12.0 headings in this changelog.
- **No more unreachable fuel pods or repair cells.** A pod or cell could land just behind a wall, off to the side of its gate, where the forward-only ray gun could never line up on it. The level generator now traces every square and altitude the Skiff can reach by legal moves (without crashing or crossing a force field) and places pickups only where they can be shot from ALT 0. They are still scattered: near a wall they sit close to the gate, deeper in a sector they spread across the full width.

## [0.15.0] - 2026-12-09

### Added
- **The Skiff explodes when its shields hit zero.** Three quick hull pops with sparks and hits of the camera, then a fireball, a white-hot core, two shockwave rings (one across the deck) and around thirty pieces of white, red and gunmetal hull plus embers that arc out, bounce on the deck, settle and fade. The Skiff and its altitude stand vanish at the blast.
- **Out of fuel, the Skiff falls.** Its engine sputters, it noses over and drifts down onto the deck, landing with a puff and a dust ring, then sits dark and tilted.
- The DEFEAT banner now fades in only after either animation has finished, instead of on a fixed timer.
- **A start splash.** A new visit opens on the game box floating over a scrolling neon grid with PRESS ANY KEY (TAP TO START on phones). Browsers keep audio silent until a click or key press, so the press that dismisses the splash also starts the title music as the title screen appears. That press never reaches a title-screen button.

## [0.14.0] - 2026-12-09

### Added
- **Sound effects.** The 22 effects picked on the Astro Rush soundboard, synthesized in the browser with [jsfxr](https://github.com/chr15m/jsfxr) 1.4.1 (public domain), so there are no audio files to load:
  - Weapons: your ray, an overcharged ray while the Overcharge perk is active, enemy fire from Darts, turrets, ion towers and the Warden's shock pulse, and homing rocket launches.
  - Impacts: an explosion for every kill, a hull hit when you lose shields, a Deflector absorb, and a layered Warden explosion when it falls.
  - Pickups and perks: fuel and shield canisters (and destroyed fuel pods and repair cells), perk canisters, a chime when salvage drops, and a fade when a perk wears off.
  - Scanner and alerts: a sweep and readout when you scan a piece, a threat warning when that piece can hit you this turn, and a low-fuel alarm.
  - Interface: title-screen option ticks and launch, altitude changes, menu buttons, and a turn-end chime.
- **Music** from OpenGameArt.org, one track per mood, crossfading as the game moves between them: "Hella Bumps" on the title screen, "Exploration Theme" in the levels, "Rising Tension" once the Warden opens fire (row 24 on), "Victory Tune" with the victory banner and "Space" with the defeat banner. Browsers only start audio after the first click or key press.
- **Settings panel** from the gear button in the top bar or the Settings link on the title screen: turn sound effects and music on or off and set their volumes. Choices are remembered. M toggles music in game.
- **Credits panel** from the title screen (and the settings panel), with the full attribution and license for each track. `CREDITS.md` has the same text.

### Changed
- The victory and defeat music hooks (`FANFARE`, `DIRGE`) are replaced by `MUSIC.victory` and `MUSIC.defeat`. The `astro:victory` and `astro:defeat` events still fire.

## [0.13.0] - 2026-12-09

### Added
- **Defeat banner**, the counterpart to the victory banner. When you lose your last shield or run out of fuel, the board greys out, the Warden's pyramid rises behind DEFEAT, its tiers light up, its eye slit opens and its beacon ignites while magenta vault rings ripple out. The subtitle says what happened and where ("The Warden holds · Skiff down in Sector B"). Retry Level N starts the level again right away; Debrief opens the stats. Two-pilot games show Continue instead.
- **Death recap** at the top of the debrief after a loss: hits taken by source with bars, the final blow with its roll and the nearby altitude that would have been safer, or how your fuel ran out, plus a track of how far through the fortress you got and your best row on this level across retries.
- **Defeat music hook.** `DIRGE.src` plays a file as the banner starts, and the game fires an `astro:defeat` window event (level, score, pilot, cause).

### Changed
- The loss debrief is titled "Skiff down" or "Out of fuel" instead of "Lost in space".

## [0.12.0] - 2026-12-08

### Added
- **Victory banner.** When the Warden falls, the board dims, light rays fan out, a winged crest assembles from flying shards, VICTORY materialises letter by letter with a gold shine, and a Continue button leads on. Click, Enter or Space skips the build-up. Honours reduced-motion settings.
- **Post-mission debrief** after every Level 1+ voyage, win or lose: shots fired, hits, misses, accuracy, best hit streak, enemy shots taken and dodged, shields lost, closest call, deflected hits, fuel burned and recovered, salvage and perks, turns, enemies destroyed, favourite altitude and dice luck. The numbers count up one tile after another; the score breakdown folds away under the total. An "Open debrief" button in the side panel brings it back after "Look at the board".
- **Levels.** After a solo win, "Fly Level N" starts a fresh fortress one level up: one more Dart per level (up to 7), an extra turret in Sector B from Level 2 and in Sector A from Level 3. Score carries over, fuel is topped up to 16 and the Skiff gets one shield point back. Losing offers "Retry Level N" from that level's starting score.
- **Fanfare hook.** `FANFARE.src` plays a music file when the banner starts, and the game fires an `astro:victory` window event (level, score, pilot) for any audio code to hook into.

## [0.11.0] - 2026-12-08

### Added
- **A title screen** styled after the box art: the chrome ASTRO RUSH lettering, the striped synthwave sun, the neon grid, the Skiff firing on a Dart in front of the Bastion's force-field gate, the sunset corner stripes and the box's bottom band. The 3D scene is rendered with the game's own piece models and laid out for laptops, tablets and phones.
- Tutorial, Start 1 Player Game and Start 2 Player Game now live on the title screen. **New game** in the header returns to it, with a Back to the board button (or `Esc`) if you change your mind.

### Removed
- The welcome and New game pop-ups with the three game choices, and the "Skip this and go straight to Level 1 next time" checkbox: the title screen now opens every visit.

## [0.10.0] - 2026-12-02

### Added
- **Salvage.** A destroyed Dart, ray turret, ion tower or scanner dish sometimes leaves a salvage canister: a 3D capsule bobbing at mid-height over its square, banded cyan (+1 shield), orange (+3 fuel) or magenta (a perk). Fly through its square at any altitude within 2 moves to collect it. The odds rise after each kill without a drop and when you're low on shields or fuel; homing rockets and the Warden never drop. The full model lives in `design/salvage/SALVAGE.md`.
- **Perks**, 3 turns each, one at a time: Overcharge (ray range 6), Targeting lock (+1 to your rolls), Deflector (absorbs the next enemy hit), Cold burn (3-row burns cost no extra fuel) and Ghost signal (turrets and ion towers need 1 more).
- Canisters can be scanned: the unit card shows a SALVAGE tag in the canister's colour, what dropped it, the turns left and exactly what's inside.
- A Perk row in the status card while a perk is active, a matching note on the Skiff's card, a course-plotter line when a flight picks up a canister, and log lines for every drop, pickup, expiry and perk ending.
- A Salvage section in the rules.

### Changed
- Cadet run: hovering in place to retry a missed shot no longer costs fuel.

### Fixed
- The "Cadet run complete" screen showed stray backslashes (`You\'ve earned your wings`).

## [0.9.0] - 2026-12-02

The first numbered release: a complete, playable game, still open to balance tuning before 1.0.

### The game
- A turn-based 3D board game in the browser: fly the Skiff through the Bastion's three walls and shut down the Warden.
- Four altitudes decide what you can fly over, what your ray gun can reach and how easily you're hit.
- Each turn: move (change altitude by one, advance 1–3 rows), fire straight down your column, then the Bastion responds.
- Every shot is one six-sided die roll, shown as a badge on the board where it lands; HIT or MISS drifts up as it fades, and the ship's log keeps every roll.
- Enemies and pieces: Darts, ray turrets, ion towers, scanner dishes, homing rockets and the Warden, whose core shifts altitude every turn.
- Supplies: fuel pods (+4 fuel) and repair cells (+1 shield), zapped from ALT 0.
- A fresh fortress layout every voyage; two pilots can share one console and fly the same fortress.

### Level 0: the cadet run
- A 20-step guided course that puts you in every situation: a dogfight, burning fuel and winning it back, a force-field gate, an ambush, repairs and outranging a turret.
- Each lesson marks one square with a pulsing ring; the cadet run also rings squares a gun can reach. Level 1 drops those threat hints.

### Interface
- Click any piece to scan it: a sweeping scanner effect on its model and a unit card with a 3D portrait, bounty, HP bar, altitude, range, a hit table by altitude, and notes for bonuses, effects, threats and warnings.
- Navicomputer tips for every control, a course plotter for moves, a lock-on reticle for shots, and a ship's log.
- Segmented shield and fuel gauges.
- Custom cursors: a delta-wing pointer, a move cross skewed to the board while panning, and an animated tile scan while scanning.

### Look
- Outrun with a hint of vaporwave: a flat neon glass deck floating in a synthwave void, chrome pieces on holo tethers, and magenta and cyan light.
- Box art and banner rendered with three.js from the game's own models.

### Phones
- Touch play throughout; on narrow screens the cadet coach card and unit card dock below the board.
- A lighter graphics profile on phones, shaders compiled up front, and an automatic "lite graphics" fallback if the browser resets the 3D view.

[0.10.0]: https://github.com/gitosaurusrex/astro-rush/releases/tag/v0.10.0
[0.9.0]: https://github.com/gitosaurusrex/astro-rush/releases/tag/v0.9.0
