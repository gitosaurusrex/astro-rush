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
.vercelignore       files and folders left out of the Vercel and GitHub Pages deployments
.github/            workflows: deploy-pages.yml (publish on release) and release-check.yml (checks release PRs); pull_request_template.md (the follow-on checklist)
CLAUDE.md           notes for Claude: points to these docs and the follow-on checklist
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

## Rendering budgets

The Full profile updates a half-size reflection at most 20 times a second during steady play, capped at 720 pixels on its longest side. It draws the walls and miniatures from a mirrored camera, with shadows reused and tactical overlays excluded. The deck shader projects the last image in world space. Local glow comes from small additive meshes and texture stamps. The main view renders directly to the canvas.

| Profile | Deck pixels per unit | Pixel ratio cap | Reflection pass and shadow maps |
|---|---:|---:|---|
| Full | 96 | 2 | Yes |
| Standard | 72 | 1.25 | No |
| Lite | 60 | 1 | No |

Lite also skips the environment map. The two base and emission maps together use about 50, 28 and 20 MiB respectively before mipmaps, excluding staging canvases.

A coarse pointer defaults to Standard and a fine pointer defaults to Full. The saved `astroRush.graphics` choice takes precedence. With no saved profile, the old `astroRush.lite=1` still selects Lite. A WebGL loss saves Lite for the next load. Players can change it in Settings. The `?lite` link forces Lite without changing the preference. The `?full` and `?standard` shortcuts save a choice once and remove themselves from the URL so later changes and fallback still work. Free Look exports use the running canvas resolution on the lighter profiles.

Use `node tools/tests/graphics.js` to check the rendering paths and `node tools/tests/profiles.js` to check Settings, the active renderer and reloads. For hardware measurements compare frame times during camera motion, the Gatekeeper rail and the shielded approach. Touch emulation checks the code path and controls but cannot measure a phone GPU.

## Checks

The headless checks in [`tools/tests/`](../tools/tests/README.md) drive the real game in Chromium with [Playwright](https://playwright.dev/): the acceptance checks, play-through bots, the level validator, the ACTION menu, the stuck-Skiff fix, the top bar, the debug view and the screenshot and cover renders. Its README lists each script and how to run them where jsDelivr is blocked.

## Every change: the follow-on checklist

A change to the game rarely ends at `index.html`. Four things describe or mirror the game, and each falls out of step quietly. For every change, go through the list below and make the follow-on changes **in the same pull request**. If one needs nothing, say why in the PR description (for example "Audio workbench: no sound or timing changed"). The [pull request template](../.github/pull_request_template.md) carries the same list.

1. **The debug tool and the developer docs.** The top-down debug view ([`debug-view.js`](../debug-view.js)) and the replay viewer ([`tools/replay.html`](../tools/replay.html)) draw the board, the pieces and the header from the game's state and rules. A new or changed piece, zone, warned line, roll or bit of state the player tracks needs drawing there, in Copy state and in the replay file; pass any new constant through `__astroRush.DBG` in `index.html`. If what a replay file holds changes, raise its `formatVersion` and keep older files opening. Then update the page in [`docs/`](README.md) that describes what you changed, [`tools/tests/README.md`](../tools/tests/README.md) for a new or changed check, and the list under [What's inside](#whats-inside) for a new file or folder. Check: `node tools/tests/debugview.js`. See [Debugging](debugging.md).
2. **The audio workbench.** [`tools/sfx.html`](../tools/sfx.html) reads the sounds from `index.html`, but its notes and scenes live in [`tools/sfx-notes.js`](../tools/sfx-notes.js). Adding, renaming or moving a sound means updating `SFX`, its `sfx()` calls, `SC_SFX` (the Settings sound check) and its notes. A change to when sounds play or to game timing (waits, Speed, the die-roll void's `VT`) means updating the notes and scenes, including `SFX_NOTES.roll`. Check: `node tools/tests/sfxbench.js`. See [Sound effects](sound-effects.md).
3. **The README.** It is for players: what the game is, a short how-to-play, four screenshots, the codex chapter table and the credits, with no rule numbers. Update it when a change alters any of those: a headline feature, a screenshot that no longer matches (re-take it with `node tools/tests/shots.js <names>`), a codex chapter added or renamed, music or credits. Inspirations are listed in five places that must match: the About sheet, the Credits panel, `CREDITS.md`, the README and the codex.
4. **The codex.** Anything a player would notice belongs in [`manual/`](../manual/): rules, units, hazards, the interface, controls and settings. Quote the game's numbers through `data-n` spans rather than typing them, re-render any picture the change makes wrong with `node tools/tests/codex.js <names>`, and if it is a must-know rule, update the in-game Rules sheet (`rulesTpl` in `index.html`) too. Check: `node tools/tests/codex.js check`. See [The codex](codex.md).

## Versions and the changelog

Every change that ships bumps `VERSION` in `index.html` and gets an entry in [CHANGELOG.md](../CHANGELOG.md). `RELEASED`, beside `VERSION`, is that entry's date (`## [x.y.z] - YYYY-MM-DD`); the About dialog shows both, and `node tools/tests/topbar.js` fails if they disagree. While the game is in 0.x, new features bump the middle number and fixes bump the last.

A change that touches only developer files (`docs/`, `.github/`, `CLAUDE.md`, `tools/tests/`, `design/`) changes nothing a player sees, so it doesn't bump `VERSION` or need a changelog entry.
