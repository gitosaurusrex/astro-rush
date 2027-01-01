# Astro Rush — The Architecture of Eternity

Developer bible, edition 02. Contains campaign spoilers.

- [Read the 40-page PDF](Astro-Rush-Developer-Bible-02.pdf). The flight plan on page 3 links to each section. Pages 8–15 cover Aleph Zero, the Overmind’s fall, first contact and the proposed Echo system.
- [Browse the illustrated manuscript](Manuscript.md) or [edit the layout and book text](build.py).
- [Open the workshop notes](Workshop.md) for the continuity checklist, playtest worksheets and [Aleph Zero’s proposed launch dialogue and lore](Workshop.md#aleph-zero-and-the-opening-story).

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
