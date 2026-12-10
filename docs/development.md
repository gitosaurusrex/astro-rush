# Development

## Run it locally

It's a single static page, so any web server works:

```bash
npx serve .
```

or

```bash
python3 -m http.server 8000
```

Then open the address it prints. Opening `index.html` straight from disk also works in most browsers. Add `?debug` for the debug view and test helpers (see [Debugging](debugging.md)).

Astro Rush loads three.js (r158) and jsfxr (1.4.1, for the sound effects) from jsDelivr and its fonts (Zen Dots, Chakra Petch, Barlow) from Google Fonts, so it needs an internet connection the first time.

## Deploy it

It's static files with no build step.

- **Vercel:** import the repo, set the framework preset to **Other**, leave the build command empty, and deploy.
- **Render:** create a **Static Site** from the repo, leave the build command empty, and set the publish directory to `.`.
- **GitHub Pages:** Settings → Pages → deploy from the `main` branch, root folder. This is how <https://gitosaurusrex.github.io/astro-rush/> is served.

## What's inside

```
index.html          the whole game
debug-view.js       the top-down debug view and replay viewer (loads only with ?debug)
autopilot.js        the lookahead autopilot bot (not in the UI yet; loads only with ?debug)
CHANGELOG.md        what changed in each version
CREDITS.md          music licenses and attributions
assets/             cover art, banner and screenshots
assets/audio/music/ the five music tracks (see CREDITS.md)
docs/               these developer docs
tools/cover.html    renders the box art from the game in a browser
tools/replay.html   opens replay files exported from the debug view
tools/hex-sim/      playability simulator (node tools/hex-sim/sim.js) and its Phase 1 and 2 results; bench.js and fit.js for the autopilot
tools/tests/        headless checks: acceptance, play-through bots, level validator, debug view, screenshots
design/choice-popup/ the ACTION menu: how it looks in each step
design/salvage/     salvage design: the sketch and the drop odds (SALVAGE.md)
design/stuck-skiff/  the stuck-Skiff report: before and after the climb-in-place fix
design/sun/         on-hold concept drafts and work log for an in-game sun
design/wall-scan/   the scanning wall bands
design/debug-view/  screenshots of the debug view and replay viewer
design/free-look-photo-mode/  the approved sketches for v0.22.0: free look as a photo mode, the spire orb, the sidebar toggle
```

## Checks

The headless checks in [`tools/tests/`](../tools/tests/README.md) drive the real game in Chromium with [Playwright](https://playwright.dev/): the acceptance checks, play-through bots, the level validator, the ACTION menu, the stuck-Skiff fix, the top bar, the debug view and the screenshot and cover renders. Its README lists each script and how to run them where jsDelivr is blocked.

## Versions and the changelog

Every change that ships bumps `VERSION` in `index.html` and gets an entry in [CHANGELOG.md](../CHANGELOG.md). While the game is in 0.x, new features bump the middle number and fixes bump the last. The version also appears under the Play link at the top of the README.
