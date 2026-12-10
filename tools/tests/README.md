# Astro Rush checks

Headless Chromium checks with [Playwright](https://playwright.dev/) (`npm i playwright` anywhere on your path). Each script prints a JSON result and the page's console errors (`errors []` means none).

| Script | What it checks |
|---|---|
| `node accept.js` | The acceptance checks: a roll of 1 always has a legal move, All Range Mode switches at row 30 and aims six ways, shields slide and wrap over the live spires (skipping knocked-out ones), a Pylon removes a shield for good, the spires' lanes (a spire's column hits, an armour column is absorbed, a dead spire absorbs and stops firing), one hit on each of the five spires wins with the last shield powering down, and Hold position works in the zone. |
| `node bot.js solo` / `node bot.js duo` | A greedy bot plays a full 1-player mission or a 2-pilot game. |
| `node tut.js` | Drives the cadet run through all 20 steps to "Cadet run complete". The tutorial is hidden from players until its overhaul; this keeps its code working. |
| `node validate.js [n]` | The no-trap validator over 500 generated levels, in Node only (no browser). Also checks that no reachable hex and altitude is a dead end (the approach zone can always still be reached). |
| `node choice.js` | The choice pop-up (v0.19.1): Fire at or Scan in the shoot step, Fire at, Fly to or Scan in the move step, Escape closes without acting, and a click with one meaning scans at once. |
| `node stuck.js` | The stuck-Skiff regression check (v0.19.1): pinned at ALT 0 against the inner wall with a roll of 2, clicking the Skiff (then Climb in its pop-up), the Climb button and Space each climb in place. |
| `node topbar.js` | The top bar (v0.20.0): level, game type, turn and thrust pips, the Move / Shoot / Overmind tracker and its sliding pill, the menu (with Debug view, since the checks run with `?debug`), Escape, Restart level (asks first, then the same fortress from the start), and the View button that shows and hides the view controls. |
| `node freelook.js` | Free look as a photo mode (v0.22.0): the top bar and side panel hide, the view controls read + − ? Reset view under a FREE LOOK label, the help card opens the first time only and ? reopens it, R restores everything; then the side panel's SKIFF HUD / ACTION LOG pill swaps the HUD for the log and back. |
| `node shots.js [names]` | Re-takes the README screenshots into `assets/` (`title sector approach reticle pylon action victory defeat scanner freelook log`, plus `cadet` only when named; the debug view's menu item is hidden in them). The debrief and death-recap shots come from `SHOT=<prefix> node bot.js solo`. |
| `node debugview.js [turns]` | The top-down debug view: ` opens it, it lists every piece in play, records every turn, steps back into replay, ignores game keys while open, and Copy state's text holds the seed, the Skiff and the history; Export replay saves a file and `tools/replay.html` opens it without the game. `SHOT=<prefix>` saves screenshots. |
| `node autopilot.js [missions] [level]` | The autopilot bot (`autopilot.js`, level 0-3) flies whole missions in the real game; any move or shot the game refuses is listed under `bad`. Prints each mission's result and the bot's think time per turn. `THROTTLE=4` slows the page's CPU four times (about a mid-range phone). See [docs/autopilot.md](../../docs/autopilot.md). |
| `node cover.js` | Renders `assets/cover.png` and `assets/banner.png` from the game's own title scene (`__astroRush.boxArt`). |

The game is opened with `?debug`, which adds the test helpers (`forceRolls`, `kill`, `slideShields`) to `window.__astroRush`, loads the autopilot bot with the game's rules in `__astroRush.rules`, and loads the debug view (`debugView()`, `debugDump()`, `debugHistory()`, `debugReplay()`).

Where jsDelivr is blocked, set `ASTRO_VENDOR` to a folder holding the extracted npm packs `three-0.158.0/package` and `jsfxr-1.4.1/package` (`npm pack three@0.158.0 jsfxr@1.4.1`), and `ASTRO_NO_AUDIO=1` to skip the music files.
