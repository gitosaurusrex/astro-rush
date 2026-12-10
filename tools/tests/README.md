# Astro Rush checks

Headless Chromium checks with [Playwright](https://playwright.dev/) (`npm i playwright` anywhere on your path). Each script prints a JSON result and the page's console errors (`errors []` means none).

| Script | What it checks |
|---|---|
| `node accept.js` | The acceptance checks: a roll of 1 always has a legal move, All Range Mode switches at row 30 and aims six ways, shields slide and wrap over the live spires (skipping knocked-out ones), a Pylon removes a shield for good, the spires' lanes (a spire's column hits, an armour column is absorbed, a dead spire absorbs and stops firing), one hit on each of the five spires wins with the last shield powering down, and Hold position works in the zone. |
| `node bot.js solo` / `node bot.js duo` | A greedy bot plays a full 1-player mission or a 2-pilot game. |
| `node tut.js` | Drives the cadet run through all 20 steps to "Cadet run complete". The tutorial is hidden from players until its overhaul; this keeps its code working. |
| `node validate.js [n]` | The no-trap validator over 500 generated levels, in Node only (no browser). Also checks that no reachable hex and altitude is a dead end (the approach zone can always still be reached). Also reports stacked pickups and `secondShot`: how many pickups and Pylons can be shot only from the hex right in front, from both 2 and 1 hexes out, or have a piece right in front. |
| `node stacked.js [n]` | Stacked pickups (v0.22.1), in Node only: no two fuel pods, repair cells or Pylons in one column within ray range of each other, on hand-made pairs and over 500 generated levels. Exits 1 on a failure. |
| `node somersault.js` | The Somersault and the fire-before-you-move hint (v0.23.0): button, Space and ACTION menu, back on the same hex and altitude for 1 fuel, greyed out on a roll of 1, ALT 3 loops through ALT 2 (and its force field), Hold position in the zone, then a missed shot: Fire ray pulses, the toast, and the retry before moving hits. `SHOT=<prefix>` saves frames. |
| `node choice.js` | The choice pop-up (v0.19.1): Fire at or Scan in the shoot step, Fire at, Fly to or Scan in the move step, Escape closes without acting, and a click with one meaning scans at once. |
| `node darts.js` | Darts (v0.24.0): every deep-space Dart starts waiting, exactly one launches each turn (the waiting Dart nearest you), waiting Darts hold their hex and altitude, a hunting Dart fires only from your own column, turns back if you fly past it and breaks off when its 2-turn hunt is over. |
| `node stuck.js` | The stuck-Skiff regression check (v0.19.1): pinned at ALT 0 against the inner wall with a roll of 2, clicking the Skiff (then Climb in its pop-up), the Climb button and Space each climb in place; with no climb planned, the Skiff's pop-up offers Somersault or Scan. |
| `node topbar.js` | The top bar (v0.20.0): level, game type, turn and thrust pips, the Move / Shoot / Overmind tracker and its sliding pill, the menu (with Debug view, since the checks run with `?debug`), Escape, Restart level (asks first, then the same fortress from the start), and the View button that shows and hides the view controls. |
| `node freelook.js` | Free look as a photo mode (v0.22.0): the top bar and side panel hide, the view controls read + − ? Reset view under a FREE LOOK label, the help card opens the first time only and ? reopens it, R restores everything; then the side panel's SKIFF HUD / ACTION LOG pill swaps the HUD for the log and back. |
| `node shots.js [names]` | Re-takes the README screenshots into `assets/` (`title sector approach reticle pylon action victory defeat scanner freelook log`, plus `cadet` only when named; the debug view's menu item is hidden in them). The debrief and death-recap shots come from `SHOT=<prefix> node bot.js solo`. |
| `node debugview.js [turns]` | The top-down debug view: ` opens it, it lists every piece in play, records every turn, steps back into replay, ignores game keys while open, and Copy state's text holds the seed, the Skiff and the history; Export replay saves a file and `tools/replay.html` opens it without the game. `SHOT=<prefix>` saves screenshots. |
| `node cover.js` | Renders `assets/cover.png` and `assets/banner.png` from the game's own title scene (`__astroRush.boxArt`). |

The game is opened with `?debug`, which adds the test helpers (`forceRolls`, `kill`, `slideShields`) to `window.__astroRush` and loads the debug view (`debugView()`, `debugDump()`, `debugHistory()`, `debugReplay()`).

Where jsDelivr is blocked, set `ASTRO_VENDOR` to a folder holding the extracted npm packs `three-0.158.0/package` and `jsfxr-1.4.1/package` (`npm pack three@0.158.0 jsfxr@1.4.1`), and `ASTRO_NO_AUDIO=1` to skip the music files.
