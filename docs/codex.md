# The codex

The codex is the player's manual: plain HTML pages in [`manual/`](../manual/), served with the game at `<site>/manual/` (on the live site and on every Vercel preview). There is no build step and no wiki. A feature's pull request reports what the codex should change, and the [docs sweep](pipeline.md#the-docs-sweep) before each release makes those changes and re-renders the pictures, so `node tools/tests/codex.js check` fails on `main` between sweeps (a version bump alone puts every page out of step) and passes after each.

The game links to it from two places, both opening a new tab: **Codex ↗** in the title screen's footer, and **Full codex ↗** at the bottom of the in-game **Rules** sheet. The Rules sheet is the one deliberate duplicate: it keeps only the must-know rules, and everything else lives in the codex. The README is for what the game is and how to start; it links to the codex rather than repeating it.

## What's in `manual/`

| File | What it is |
|---|---|
| `index.html` | Contents: a one-minute primer and a card for every chapter |
| `interface.html` … `controls.html` | One page per chapter (the list is `CHAPTERS` in `tools/tests/codex.js`) |
| `codex.css` | The look, matched to the game: its colours and its three fonts |
| `codex.js` | The only script: opens the chapter list on narrow screens, where each chapter is a button that opens its sections in place |
| `img/` | Pictures rendered by the game. Full-size screens are used straight from `../assets/`, some shared with the README |

## Keeping it in step: `tools/tests/codex.js`

```sh
cd tools/tests
node codex.js pages      # pages only (about 10 seconds)
node codex.js            # pages, then every picture (a few minutes)
node codex.js units zone # pages, then only the named pictures
node codex.js check      # changes nothing; exits 1 if anything is out of step
```

It needs Playwright, like the other checks (`ASTRO_VENDOR` and `ASTRO_NO_AUDIO` work the same; see [the checks' README](../tools/tests/README.md)). It loads the game with `?debug` and then:

- **Rule numbers.** A page never types a number the game owns. It writes `<span data-n="TUNE.startFuel">30</span>`, and the script replaces the span's text with the value read from the running game. The keys are built in `facts()`: `TUNE.*`, `SPEC.<piece>.pts` and `.hp`, `SALVAGE.*`, `PERKS.<perk>.n`, `.long` and, for the perks that work differently in a boss fight, `.bl` and `.bh`, `boss.*` (the diceless fights' thrust, shield timer, Pylon fuel and longest walk), `rows.*` (board rows of each region), `darts.*`, `version` and a few more. Change a number in the game, run `node codex.js pages`, and every page that quotes it follows. An unknown key is reported and its text left alone.
- **Shared parts.** The top bar (with the version), the chapter list (with every chapter's sections, taken from each page's `<h2 id>`s; desktop shows only the current page's, a phone opens one chapter at a time with a "Start of chapter" link first) and the previous / next links are written between the `<!-- codex:… -->` markers on every page. Edit `CHAPTERS` to add or reorder a chapter. The `<head>` isn't written for you: copy the icon and manifest links from another page.
- **Pictures.** Each entry in `SHOTS` stages a moment in a real game (placing the Skiff, picking a piece to scan, setting the Overmind's shields, or starting the [boss fight playtest](debugging.md#the-boss-fight-playtest) or the older [Overmind playtest](debugging.md#the-overmind-playtest) on a fixed seed) and saves a crop to `manual/img/`. Unit cards and UI crops are taken at 2x. The one exception is `portraits`: each unit's picture (`unit-*.jpg`, `gk-unit.jpg`) shows the piece alone on the box art's backdrop, rendered by `__astroRush.unitArt(type, w, h)` in the game, so nothing else on the board gets in the way. Its pose and framing per piece live in `ART` beside it in `index.html`. Every `<img>` gets its real width and height written in.
- **Perk badges.** The perk badges (`img/perk-*.png`, one card per perk in the Salvage chapter) are the one set of pictures `codex.js` doesn't make. They come from [`design/perk-badges/codex-export.py`](../design/perk-badges/codex-export.py), which uses the front captures taken by `capture.py` beside it. After a change to `assets/perk-badges.js`, re-run both.
- **Checks.** Missing pictures, broken links and anchors, and the names game text avoids are reported. `check` fails on any of them, or on a page that `pages` would change.

## Writing for the codex

- Same voice as the game: plain, second person, short sentences. "The Overmind" in prose (never "Warden"), a run is a "mission", and no board-game or arcade names in rules text.
- Quote numbers through `data-n` whenever the game owns them; numbers hard-coded in the game (like a fuel pod's +4) can be typed.
- The codex is the complete manual: it shows and explains the Overmind in full. Only the README keeps it out of its pictures.
- Every picture needs alt text that says what it shows, numbers included, so it reads without the image.
