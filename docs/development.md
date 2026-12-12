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

It's static files with no build step, so any static host works. The official copies are set up like this (details, one-time setup and the release steps are in [Previews and releases](releasing.md)):

- **GitHub Pages** serves the live game at <https://gitosaurusrex.github.io/astro-rush/>. The [`deploy-pages.yml`](../.github/workflows/deploy-pages.yml) workflow publishes it only when the `production` branch moves, so merging into `main` doesn't change what players see.
- **Vercel** builds a preview of every pull request, every pushed branch and `main`, for playtesting before a release, plus a production copy from the `production` branch. [`vercel.json`](../vercel.json) sets the preset to **Other** with no build step.
- Files that aren't part of the game (`design/`, the test scripts, the simulator) are listed in [`.vercelignore`](../.vercelignore) and left out of both.

For your own copy, any of these works:

- **Vercel:** import the repo and deploy; `vercel.json` covers the settings.
- **Render:** create a **Static Site** from the repo, leave the build command empty, and set the publish directory to `.`.
- **GitHub Pages:** the simplest is **Settings → Pages → Deploy from a branch**, `main`, root folder. That publishes every merge straight away; to publish only on release, follow [Previews and releases](releasing.md#one-time-setup).

## What's inside

```
index.html          the whole game
debug-view.js       the top-down debug view and replay viewer (loads only with ?debug)
CHANGELOG.md        what changed in each version
CREDITS.md          music licenses and attributions
assets/             cover art, banner and screenshots
assets/audio/music/ the six music tracks (see CREDITS.md)
docs/               these developer docs
vercel.json         Vercel settings: static site, no build step
.vercelignore       folders left out of the Vercel and GitHub Pages deployments
.github/workflows/  deploy-pages.yml (publish on release) and release-check.yml (checks release PRs)
tools/cover.html    renders the box art from the game in a browser
tools/replay.html   opens replay files exported from the debug view
tools/sfx.html      the sound workbench: audit, edit and export every sound effect (see docs/sound-effects.md)
tools/hex-sim/      playability simulator (node tools/hex-sim/sim.js) and its Phase 1 and 2 results
tools/tests/        headless checks: acceptance, play-through bots, level validator, debug view, screenshots
design/choice-popup/ the ACTION menu: how it looks in each step
design/salvage/     salvage design: the sketch and the drop odds (SALVAGE.md)
design/stuck-skiff/  the stuck-Skiff report: before and after the climb-in-place fix
design/sun/         on-hold concept drafts and work log for an in-game sun
design/wall-scan/   the scanning wall bands
design/debug-view/  screenshots of the debug view and replay viewer
design/free-look-photo-mode/  the approved sketches for v0.22.0: free look as a photo mode, the spire orb, the sidebar toggle
design/hud-redesign/  the approved sketches for v0.26.0 (fixed-zone HUD, aim ring, phone dock) and the built phone layout
```

## Checks

The headless checks in [`tools/tests/`](../tools/tests/README.md) drive the real game in Chromium with [Playwright](https://playwright.dev/): the acceptance checks, play-through bots, the level validator, the ACTION menu, the stuck-Skiff fix, the top bar, the debug view and the screenshot and cover renders. Its README lists each script and how to run them where jsDelivr is blocked.

## Versions and the changelog

Every change that ships bumps `VERSION` in `index.html` and gets an entry in [CHANGELOG.md](../CHANGELOG.md). `RELEASED`, beside `VERSION`, is that entry's date (`## [x.y.z] - YYYY-MM-DD`); the About dialog shows both, and `node tools/tests/topbar.js` fails if they disagree. While the game is in 0.x, new features bump the middle number and fixes bump the last. The version also appears under the Play link at the top of the README.
