# Astro Rush — The Architecture of Eternity

Developer bible, edition 02. Contains campaign spoilers.

- [Read the 40-page PDF](Astro-Rush-Developer-Bible-02.pdf). The flight plan on page 3 links to each section. Pages 8–15 cover Aleph Zero, the Overmind’s fall, first contact and the proposed Echo system.
- [Browse the illustrated manuscript](Manuscript.md) or [edit the layout and book text](build.py).
- [Open the workshop notes](Workshop.md) for the continuity checklist, playtest worksheets and [Aleph Zero’s proposed launch dialogue and lore](Workshop.md#aleph-zero-and-the-opening-story).

## What has changed since this edition

The book is a record of its own build and hasn't been rewritten since. The game on `main` has moved on, so check these pages against [the codex](../../manual/) before building from them:

- **The expansion build isn't on `main`.** The five-second collapse, the film after the first victory and Aleph Zero's opening text live only on `codex/architecture-of-eternity`. The game's own v0.44.0 is a different version (the checkpoint after the Gatekeeper).
- **Page 4, the rules:** the dice now stay in the sectors. Against both bosses you get 3 thrust every turn and nothing misses (v0.51.0).
- **Page 7, the Gatekeeper:** it is no longer a crystal on a rail. It is a three-legged walker that stomps lines of plasma flares across its arena, and it falls when its three red crystals are destroyed ([the fight](../gatekeeper-fight/README.md), v0.54.0). Workshop.md's "smaller rail guardian" refers to the old one.
- **Page 7, the Overmind:** it fights in an open 9 × 6 arena with a filmed entrance. It places its shields after you stop, its beams bounce off edge mirrors from three spires down, and the last spire fires an altitude pulse (v0.45.0 to v0.51.0).

## Verify the ending

The book describes [the v0.44.0 expansion build](https://github.com/gitosaurusrex/astro-rush/tree/7fb060a0602f6d4ab8ef38040a1e465479fbc8c8) on `codex/architecture-of-eternity`. The [five-second collapse](https://github.com/gitosaurusrex/astro-rush/tree/7fb060a0602f6d4ab8ef38040a1e465479fbc8c8/design/overmind-fall) runs in the engine. Continue from the solo Level 1 victory crest starts the [34-second film](https://github.com/gitosaurusrex/astro-rush/tree/7fb060a0602f6d4ab8ef38040a1e465479fbc8c8/design/continuum). Later installations and the Echo system remain proposals.

From the repository root, check out the exact game build alongside this documentation branch. The tests require Node.js, Playwright and Chromium with H.264 and AAC playback.

```sh
git fetch origin refs/heads/codex/architecture-of-eternity
git worktree add --detach ../astro-rush-v044 7fb060a0602f6d4ab8ef38040a1e465479fbc8c8
cd ../astro-rush-v044
node tools/tests/overmindfall.js
node tools/tests/continuum.js
```

## Rebuild the book

Run `sh export.sh` in this folder with Python 3, ReportLab 4, Pillow and Ghostscript. The script regenerates `Manuscript.md` and the distribution PDF from `build.py`. Edit `Workshop.md` directly. It is the only copy of the playtest and writing notes.

The [art folder](art/) holds the images used by the book and workshop. The eight concept paintings use the full-resolution JPEGs embedded in the published edition. The [fonts folder](fonts/) includes the four font files and the three families’ OFL licenses. Rebuilding the book requires no game checkout or media downloads.
