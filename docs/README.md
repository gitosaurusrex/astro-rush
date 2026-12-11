# Astro Rush developer docs

The [main README](../README.md) is for players. These pages are for working on the game.

| Page | What's in it |
|---|---|
| [Debugging and bug reports](debugging.md) | The top-down debug view, replay files and the replay viewer, the `?debug` test helpers, and how to report a bug |
| [Previews and releases](releasing.md) | Where the game is hosted, Vercel previews for playtesting, how to release a version to the live site, rolling back, and the one-time setup |
| [Development](development.md) | Running the game locally, deploying it, how the repo is laid out, the headless checks, versions and the changelog |
| [The autopilot bot](autopilot.md) | `autopilot.js`: how the lookahead bot decides, what it knows (never the dice), its strength levels, the value estimate and how to refit it, and its checks and benchmarks |
| [Cover art](cover-art.md) | How the box cover, banner and title scene are rendered by the game, and how to re-render them |

Design notes for individual features live next to their sketches in [`design/`](../design/), for example the salvage drop odds in [`design/salvage/SALVAGE.md`](../design/salvage/SALVAGE.md).

These docs live in the repo rather than a GitHub wiki so that a change to the game and the docs that describe it land in the same pull request.
