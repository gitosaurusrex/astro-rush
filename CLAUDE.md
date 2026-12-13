# Astro Rush: notes for Claude

Developer docs are in [`docs/`](docs/README.md). Read [docs/governance.md](docs/governance.md) (roles, approvals, standing rules) and [docs/pipeline.md](docs/pipeline.md) (ask → branch → PR → docs sweep → release) before your first change; [docs/development.md](docs/development.md) has the layout, checks and versioning.

**Every pull request goes through the follow-on checklist** in [docs/development.md](docs/development.md#every-change-the-follow-on-checklist):

- **Keep in step in the PR:** the game and its in-game text (Rules sheet, hints, About), the debug tool (`debug-view.js`, `tools/replay.html`, the replay format), the checks in `tools/tests/` (every check you touch stays green), `VERSION`/`RELEASED`/`CHANGELOG.md`, and `design/<topic>/`.
- **Don't edit** the README, the codex (`manual/`), the audio workbench notes (`tools/sfx-notes.js`, `tools/sfx.html`) or prose in `docs/`. Instead, the PR's **Follow-on changes** section says exactly what each should change (or "none" and why) and names the affected pictures. A docs sweep makes those changes before each release. Exception: a new sound needs a placeholder in `tools/sfx-notes.js` so `sfxbench.js` passes.
- Don't run `node tools/tests/codex.js pages` in a feature PR; `codex.js check` fails on `main` between sweeps by design.

Other rules:

- The README is for players; developer material goes in `docs/`.
- Every change that ships bumps `VERSION` and `RELEASED` in `index.html` and adds a `CHANGELOG.md` entry; developer-only changes don't.
- Screenshots and checks jump straight to a state through the `?debug` hooks; never play the game to reach one.
- Never push or merge into `production`; the owner merges every PR and release.
- Headless checks live in `tools/tests/` (see its README, including how to run them where jsDelivr is blocked).
