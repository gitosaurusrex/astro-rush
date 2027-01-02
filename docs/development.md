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

- **Vercel** serves the live game at <https://astro-rush.vercel.app/>, from the `production` branch, so merging into `main` doesn't change what players see. It also builds a preview of every pull request, every pushed branch and `main`, for playtesting before a release. [`vercel.json`](../vercel.json) sets the preset to **Other** with no build step, and `trailingSlash`, without which `/manual` opens the codex unstyled.
- **GitHub Pages** only forwards. Until v0.54.2 the game lived at `gitosaurusrex.github.io/astro-rush/`, and [`pages-redirect.yml`](../.github/workflows/pages-redirect.yml) publishes a small site there that opens the same page at the new address.
- Files that aren't part of the game (`design/`, the test scripts, the simulator) are listed in [`.vercelignore`](../.vercelignore) and left out of every deployment.

For your own copy, any of these works:

- **Vercel:** import the repo and deploy; `vercel.json` covers the settings.
- **Render:** create a **Static Site** from the repo, leave the build command empty, and set the publish directory to `.`.
- **GitHub Pages:** the simplest is **Settings → Pages → Deploy from a branch**, `main`, root folder. That publishes every merge straight away.

## What's inside

```
index.html          the whole game
debug-view.js       the top-down debug view and replay viewer (loads only with ?debug)
autopilot.js        the lookahead autopilot bot (not in the UI yet; loads only with ?debug)
dicefree.js         the boss fights' shared rules, which have no dice: shields, arena Pylons, the Gatekeeper's walk, crystals, stomp and plasma flares (used by the game, the simulator and the bot)
overmind.js         the Overmind's crossfire planner: which spires fire, mirror bounces and the one-thrust way out (also used by the simulator and the bot)
domain.js           the Overmind's arena: the hex grid that spreads on entry, the machinery, the pulse wedges, the damage glow and the shockwave
overmind-arena.js   the set of the Overmind fight: the crescent's layout, the pit, the mirror shards and their live picture, and the glowing outlines
defeat-units.js     the enemies and the powerless Skiff drawn on the DEFEAT banner
sfx-fx.js           the sound effects' post effects (reverb, echo, pitch variety and so on; see docs/sound-effects.md)
manual/             the codex, the player's manual (see docs/codex.md)
CHANGELOG.md        what changed in each version
manifest.webmanifest  makes the game installable as an app: its name, colours and icons
icon*.png, icon.svg, favicon.ico, apple-touch-icon.png  the favicon, home screen and app icons (see design/favicon/)
CREDITS.md          music and sound effect licenses and attributions
LICENSE             MIT License for Astro Rush's own code and art
THIRD_PARTY_NOTICES.md  licenses of the music, the recorded sound effect, libraries and fonts
assets/             cover art, banner, box spine, perk badges and screenshots
assets/audio/music/ the six music tracks (see CREDITS.md)
assets/audio/sfx/   the recorded sound effect, the brass in the Overmind's reveal (see CREDITS.md)
docs/               these developer docs
vercel.json         Vercel settings: static site, no build step
.vercelignore       files and folders left out of the Vercel deployments
.github/            workflows: pages-redirect.yml (forwards the old GitHub Pages address, built by pages-redirect/build.sh) and release-check.yml (checks release PRs); pull_request_template.md (the follow-on checklist and Follow-on changes section)
CLAUDE.md           notes for Claude: points to these docs, governance, the pipeline and the follow-on checklist
tools/cover.html    renders the earlier 3D box art studies from the game (the shipped cover is an illustration; see docs/cover-art.md)
tools/replay.html   opens replay files exported from the debug view
tools/sfx.html      Audio Workbench 2.0: audit, edit, mix and export every sound effect (see docs/sound-effects.md)
tools/sfx-*.js      the workbench's notes and scenes (sfx-notes.js), starters (sfx-library.js), rendering and WAV export (sfx-audio.js), scene mixer (sfx-mixer.js) editor (sfx-studio.js, sfx-studio.css) and full backups (sfx-backup.js)
tools/hex-sim/      playability simulator (node tools/hex-sim/sim.js) and its Phase 1 and 2 results; bench.js and fit.js for the autopilot; approach.js, refraction.js, tactics.js, progression.js and multifan.js for the Overmind studies
tools/tests/        headless checks: acceptance, play-through bots, level validator, debug view, screenshots
design/art-direction/ the Gatekeeper Run cover, banner and start screen, and how to update them
design/overmind-*/  the Overmind fight: the open arena (arena-c), mirrors (refraction), the planner (tactics), the phases (progression), the playtest lab and its measurements (playtest), the arena reveal (domain) and the arena's set (cave)
design/gatekeeper-bodies/  the walking Gatekeeper: the four concepts, the one picked, and its row, trench and wall
design/gatekeeper-walk/  how far the Gatekeeper walks, and the simulations behind it
design/gatekeeper-fight/  the Gatekeeper's stomp: rules, look, sound and simulated numbers
design/diceless-bosses/  the boss fights without dice: rules, settings, perks and simulated numbers
design/audio-levels/  every sound's and track's loudness before and after v0.53.7
design/skiff-facing/  how the Skiff turns to face its target
design/defeat-units/  the drawn DEFEAT screens
design/debrief-tally/  the debrief holding still while its numbers tally
design/developer-bible/  campaign design and lore, illustrated PDF, editable source and workshop notes (spoilers)
design/choice-popup/ the ACTION menu: how it looks in each step
design/salvage/     salvage design: the sketch and the drop odds (SALVAGE.md)
design/stuck-skiff/  the stuck-Skiff report: before and after the climb-in-place fix
design/sun/         on-hold concept drafts and work log for an in-game sun
design/wall-scan/   the scanning wall bands
design/debug-view/  screenshots of the debug view and replay viewer
design/free-look-photo-mode/  the approved sketches for v0.22.0: free look as a photo mode, the spire orb, the sidebar toggle
design/hud-redesign/  the approved sketches for v0.26.0 (fixed-zone HUD, aim ring, phone dock) and the built phone layout
```

## The installed app

[`manifest.webmanifest`](../manifest.webmanifest) lets phones and desktop Chromium install the game. `index.html` and every codex page link it.

- **Paths are relative** (`./`), so the game can be installed from any address: Vercel serves it at the root, and a copy on GitHub Pages would sit under `/astro-rush/`. There is no `id`, so the app is identified by `start_url`. Changing `start_url` later would make a second app on players' phones.
- **The link has `crossorigin="use-credentials"`.** Browsers fetch a manifest without cookies by default, and Vercel previews answer that with a login page.
- **There is no service worker,** so there is no offline play, and no old copy of the game can get stuck on a phone. Chrome's menu [doesn't need one](https://developer.chrome.com/blog/update-install-criteria) to install.
- **Android uses the `maskable` icons** and cuts them to the phone's own shape. Without them it puts the icon on a white circle.

Check: `node tools/tests/install.js`. It can't install the app on a phone or show the phone's icon shape.

## Rendering budgets

The Full profile updates a half-size reflection at most 20 times a second during steady play, capped at 720 pixels on its longest side. It draws the walls and miniatures from a mirrored camera, with shadows reused and tactical overlays excluded. The deck shader projects the last image in world space. Local glow comes from small additive meshes and texture stamps. The main view renders directly to the canvas.

| Profile | Deck pixels per unit | Pixel ratio cap | Reflection pass and shadow maps |
|---|---:|---:|---|
| Full | 96 | 2 | Yes |
| Standard | 72 | 1.25 | No |
| Lite | 60 | 1 | No |

Lite also skips the environment map. The two base and emission maps together use about 50, 28 and 20 MiB respectively before mipmaps, excluding staging canvases.

A coarse pointer defaults to Standard and a fine pointer defaults to Full. The saved `astroRush.graphics` choice takes precedence. With no saved profile, the old `astroRush.lite=1` still selects Lite. A WebGL loss saves Lite for the next load. Players can change it in Settings. The `?lite` link forces Lite without changing the preference. The `?full` and `?standard` shortcuts save a choice once and remove themselves from the URL so later changes and fallback still work. Free Look exports use the running canvas resolution on the lighter profiles.

A solid (non-transparent) material that skips depth writes gets painted over by whatever draws after it, because three.js sorts solid meshes by material, not by distance. That is why the health pips came and went before v0.42.1: they now write depth and stay out of the reflection pass. Clicks follow the same idea: `pick()` takes a click only on a solid, visible mesh (`solidHit()`), never a line, additive glow or hidden part, because three.js counts a line as hit anywhere within about a hex of it.

Use `node tools/tests/graphics.js` to check the rendering paths and `node tools/tests/profiles.js` to check Settings, the active renderer and reloads. For hardware measurements compare frame times during camera motion, the Gatekeeper's walk and the shielded approach. Touch emulation checks the code path and controls but cannot measure a phone GPU.

## Checks

The headless checks in [`tools/tests/`](../tools/tests/README.md) drive the real game in Chromium with [Playwright](https://playwright.dev/): the acceptance checks, play-through bots, the level validator, the ACTION menu, the stuck-Skiff fix, the top bar, the debug view, the boss fights without dice (`dicefree.js`, `nodice.js`, `facing.js`), the Overmind fight (`approach.js`, `arenaset.js`, `reveal.js`, `domain.js`, `mirrors.js`, `pulse.js`, `multifan.js` and others), the sound workbench and the sounds' loudness (`loudness.js`, `sfxbench.js`, `sfxstudio.js`, `entrymix.js`, `pulsemix.js`) and the screenshot and cover renders. Its README lists each script and how to run them where jsDelivr is blocked.

## Every change: the follow-on checklist

A change to the game rarely ends at `index.html`. Several things describe or mirror the game, and each falls out of step quietly. They are split in two (the reasons and the full procedure are in [the pipeline](pipeline.md#the-follow-on-split)):

- **Kept in step in the pull request:** anything that breaks, or misleads a player inside the game, if it lags.
- **Reported in the pull request, changed later in one docs sweep:** the README, the codex, the audio workbench's notes and the prose in `docs/`. Several branches are usually open at once, and these shared files are where they conflicted and where each branch redid the same work. The sweep runs after a batch of pull requests lands, before each release.

The [pull request template](../.github/pull_request_template.md) carries both lists.

### Kept in step: do these in the pull request

1. **The game's own text.** The Rules sheet (`rulesTpl` in `index.html`) for a must-know rule, hints, toasts and the About sheet are part of the game, so they change with it.
2. **The debug tool.** The top-down debug view ([`debug-view.js`](../debug-view.js)) and the replay viewer ([`tools/replay.html`](../tools/replay.html)) draw the board, the pieces and the header from the game's state and rules. A new or changed piece, zone, warned line, roll or bit of state the player tracks needs drawing there, in Copy state and in the replay file; pass any new constant through `__astroRush.DBG` in `index.html`. If what a replay file holds changes, raise its `formatVersion` and keep older files opening. Check: `node tools/tests/debugview.js`.
3. **The checks.** Add or update the checks in [`tools/tests/`](../tools/tests/) for what changed, with their row in [its README](../tools/tests/README.md). Every check the change touches stays green. Where a check covers a deferred file, do the least that keeps it passing: a new or renamed sound gets its `SFX` entry, its `sfx()` calls, its `SC_SFX` line (the Settings sound check) and a placeholder entry in [`tools/sfx-notes.js`](../tools/sfx-notes.js) (`name`, `group`, `often` and a one-line `when`) so `node tools/tests/sfxbench.js` passes.
4. **The version.** `VERSION`, `RELEASED` and a `CHANGELOG.md` entry (see [below](#versions-and-the-changelog)).
5. **The feature's design notes** and pictures in `design/<topic>/`.

### Reported: write these in the PR's Follow-on changes section

For each of the four, say exactly what should change, or "none" and why. Name the pictures that no longer match by the names `shots.js` and `codex.js` take. [What the follow-on report says](pipeline.md#what-the-follow-on-report-says) has an example.

1. **The README.** It is for players: what the game is, a short how-to-play, four screenshots, the codex chapter table and the credits, with no rule numbers. Its pictures never show the Overmind ([standing rule](governance.md#standing-rules)). Report a change to any of those: a headline feature, a screenshot that no longer matches (`node tools/tests/shots.js <names>` re-takes it), a codex chapter added or renamed, music or credits. Inspirations are listed in five places that must match: the About sheet, the Credits panel, `CREDITS.md`, the README and the codex.
2. **The codex.** Anything a player would notice belongs in [`manual/`](../manual/): rules, units, hazards, the interface, controls and settings. Report the page and section, what it should say, any number the game now owns that a page should quote through `data-n`, and the picture groups to re-render (`node tools/tests/codex.js <names>`). Don't run `codex.js pages` in a feature pull request: it rewrites every page's version stamp. `node tools/tests/codex.js check` fails on `main` between sweeps for that reason, and passes again after each sweep. See [The codex](codex.md).
3. **The audio workbench.** [`tools/sfx.html`](../tools/sfx.html) reads the sounds from `index.html`; its notes and scenes live in [`tools/sfx-notes.js`](../tools/sfx-notes.js). Report a new sound's real notes (when it plays, each trigger, what it's heard with) and the scenes it belongs in, and any change to when sounds play or to game timing (waits, Speed, the die-roll void's `VT`) that the notes, the scenes or `SFX_NOTES.roll` describe. See [Sound effects](sound-effects.md). Check: `node tools/tests/sfxbench.js` and `node tools/tests/sfxstudio.js`.
4. **The developer docs.** The page in [`docs/`](README.md) that describes what changed (for example the debug view in [Debugging](debugging.md)), and the list under [What's inside](#whats-inside) for a new file or folder.

A change to the process itself, and the docs sweep's own pull request, edit these files directly.

## Versions and the changelog

Every change that ships bumps `VERSION` in `index.html` and gets an entry in [CHANGELOG.md](../CHANGELOG.md). `RELEASED`, beside `VERSION`, is that entry's date (`## [x.y.z] - YYYY-MM-DD`); the About dialog shows both, and `node tools/tests/topbar.js` fails if they disagree. While the game is in 0.x, new features bump the middle number and fixes bump the last.

A change that touches only developer files (`docs/`, `.github/`, `CLAUDE.md`, `tools/tests/`, `design/`) changes nothing a player sees, so it doesn't bump `VERSION` or need a changelog entry. A docs sweep that changes the README or the codex does bump the patch version, since players read both.

When several pull requests are open, the one that merges first keeps its version; the others take the next number when they are brought up to date with `main`, renaming their changelog heading and title to match.
