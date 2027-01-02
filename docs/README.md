# Astro Rush developer docs

The [main README](../README.md) is for players. These pages are for working on the game.

| Page | What's in it |
|---|---|
| [Governance](governance.md) | Who decides what, how decisions are made and recorded, the standing rules, and who updates which files |
| [The pipeline](pipeline.md) | How a change goes from an ask to the live game: threads, branches, pull requests, previews, the docs sweep and releases |
| [Recommendations](recommendations.md) | Proposed improvements to the process, with sources (not adopted) |
| [Debugging and bug reports](debugging.md) | The top-down debug view, replay files and the replay viewer, the boss fight and Overmind playtests, the `?debug` test helpers, and how to report a bug |
| [Previews and releases](releasing.md) | Where the game is hosted, Vercel previews for playtesting, how to release a version to the live site, rolling back, and the one-time setup |
| [Development](development.md) | Running the game locally, deploying it, how the repo is laid out, the headless checks, [the follow-on checklist every change goes through](development.md#every-change-the-follow-on-checklist), versions and the changelog |
| [The codex](codex.md) | The player's manual in `manual/`: how its pages, pictures and rule numbers are kept in step with the game, and how to add a chapter |
| [Sound effects](sound-effects.md) | Audio Workbench 2.0 (`tools/sfx.html`) for auditing, editing and mixing every jsfxr sound, and how to add a sound and keep it under full scale |
| [The autopilot bot](autopilot.md) | `autopilot.js`: how the lookahead bot decides, what it knows (never the dice), its strength levels, the value estimate and how to refit it, and its checks and benchmarks |
| [The autopilot program](autopilot-roadmap.md) | The plan around the bot: a real-game check, a difficulty setting, the Autopilot toggle and the leaderboard, in that order; what's decided and what's open |
| [Cover art](cover-art.md) | The illustrated box cover, spine and banner, the start screen built from them, and how to update or check them |

Design notes for individual features live next to their sketches in [`design/`](../design/), for example the salvage drop odds in [`design/salvage/SALVAGE.md`](../design/salvage/SALVAGE.md).

These docs live in the repo rather than a GitHub wiki so they are versioned and reviewed with the game. Before opening a pull request, go through [the follow-on checklist](development.md#every-change-the-follow-on-checklist): keep the debug tool and the checks in step, and report what the README, the codex, the audio workbench and these docs need. Those four are updated together in a [docs sweep](pipeline.md#the-docs-sweep) before each release.
