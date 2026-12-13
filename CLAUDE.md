# Astro Rush: notes for Claude

Developer docs are in [`docs/`](docs/README.md); start with [docs/development.md](docs/development.md) for the layout, checks and versioning.

**Every change goes through the follow-on checklist** in [docs/development.md](docs/development.md#every-change-the-follow-on-checklist): consider what it needs in the debug tool and developer docs, the audio workbench, the README and the codex, make those changes in the same pull request, and say in the PR description why any of the four needed nothing. The PR template carries the same list.

- The README is for players; developer material goes in `docs/`.
- Every change that ships bumps `VERSION` and `RELEASED` in `index.html` and adds a `CHANGELOG.md` entry; developer-only changes don't.
- Headless checks live in `tools/tests/` (see its README, including how to run them where jsDelivr is blocked).
