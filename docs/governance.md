# Governance

Who decides what in Astro Rush, how decisions are made and recorded, and the standing rules every change follows. [The pipeline](pipeline.md) covers how a change moves from an idea to the live game; [Recommendations](recommendations.md) lists proposed improvements to both.

Astro Rush is built by one person working with several AI agents at once. Most of the practices below exist because of that: many branches are open in parallel, agents start each piece of work without the history of the last one, and the owner reads results in short visits rather than watching the work happen. These pages are written so they can be copied as a blueprint for another project run the same way (see [Using this as a blueprint](#using-this-as-a-blueprint)).

## Roles

| Role | Who | Decides | Does |
|---|---|---|---|
| **Owner** | The repository owner (`@gitosaurusrex`) | Goals, what gets built, every design choice that changes the game, when to release, the release's name | Merges every pull request into `main` and every release PR into `production`, publishes GitHub Releases, makes all account and settings changes (GitHub, Vercel) |
| **Coordinator** | A Claude session in the project chat | How a request is split into pieces of work, the order they land in | Turns each request into a work thread, briefs it, relays the owner's decisions, keeps project memory, gathers the follow-on reports into the docs sweep, drafts release notes |
| **Work thread** | A Claude session per piece of work | Implementation details within the brief | Works on its own branch, builds, tests, opens the pull request with evidence, keeps it current with `main`, asks the owner when a choice is theirs |
| **Other agents** | For example OpenAI Codex | As for a work thread | Their branches follow the same rules. Work an agent started is continued on its own branch, not restarted on a new one |

Two rules hold for every agent:

- **Approval comes only from the owner.** A request from one agent to another is a colleague's request, never the owner's approval. An agent does not merge, release, delete or change settings because another agent asked.
- **Nothing reaches players without the owner.** Agents never push or merge into `production`. The `prod-rules` ruleset on `production` requires a pull request and blocks force-pushes and deletion.

## Decisions

### Whose call it is

| Kind of decision | Made by | How |
|---|---|---|
| A choice that changes the game or the goal (a rule, a mechanic, a look, a name) | Owner | A decision card: one question, two to four options, one recommended, each with its consequence. The work goes ahead on the recommended option while the card waits, unless the step can't be undone |
| A step that can't be undone (merging, releasing, deleting, anything sent outside the project) | Owner | Asked once; the owner's request for the step is the approval |
| How to build what was decided | The work thread | Said in the pull request, with the reason |
| Which reading of an ambiguous request to follow | The work thread | Starts on the most likely reading and says which one it chose |

### Evidence before a decision

- **Look before build.** A change to the interface or the art starts as a mockup or sketch, rendered by the game itself where possible (for example [`design/top-bar/`](../design/top-bar/), [`design/hud-redesign/`](../design/hud-redesign/)). The owner picks one; the build follows.
- **Numbers before balance.** A change to difficulty, odds or level layout is simulated first: the playability simulator ([`tools/hex-sim/`](../tools/hex-sim/)) or a focused sim over hundreds of generated levels, with the results in the proposal (for example the Darts' firing options or the salvage drop odds in [`design/salvage/SALVAGE.md`](../design/salvage/SALVAGE.md)).
- **Research for practice questions.** When a question depends on current practice (touch targets, release processes, these pages), the answer cites live sources rather than memory.

### Where decisions are recorded

| Record | Holds | Lives |
|---|---|---|
| The pull request | What was built and why, the owner's choice it implements, before and after pictures | GitHub |
| [`CHANGELOG.md`](../CHANGELOG.md) | Each shipped change, in the player's terms, often opening with the owner's question ("You asked whether…") | Repo |
| [`design/<topic>/`](../design/) | Sketches, mockups, sim results and the note explaining a feature's design | Repo |
| These pages and [`docs/`](README.md) | Process and how things work | Repo |
| Project memory | Working notes for the agents: settled rules, what each feature shipped, gotchas, what's in flight | The Claude project (outside the repo) |

Project memory is the agents' notebook, not the source of truth: anything a contributor without access to it would need belongs in the repo. [Recommendations](recommendations.md#6-record-decisions-in-the-repo) proposes moving settled decisions into the repo as decision records.

## Standing rules

These are settled. Changing one is the owner's call.

**Gameplay** (the reasoning is in the pull requests that settled them)

- No new movement mechanics. The Skiff flies forward only; side-steps and hovering belong to All Range Mode zones.
- The level generator never builds a level that can't be won. Every layout is validated and rerolled if it fails, rather than patching death traps with new rules. Pickups are placed where they can be shot; they are not lined up in front of wall gaps. No three guns (ray turrets or ion towers) stand within 2 hexes of each other.
- One move a turn. A climb or dive in place is the whole move.

**Words**

- A run is a *mission*. The final boss is *the Overmind*. The codex never uses the names it bans (`node tools/tests/codex.js check` lists them).
- Player text is plain, second person, short sentences, no rule numbers in the README.

**Sources of truth**

- The game (`index.html`) owns every rule and number. The codex quotes numbers through `data-n` spans filled from the running game, never typed.
- The codex ([`manual/`](../manual/)) is the full player manual. The README is the front door: what the game is, a short how-to-play, screenshots, the chapter table, credits. The in-game Rules sheet is the one deliberate duplicate: must-know rules only.
- The README is for players; developer material lives in `docs/`.
- The README's pictures (banner, cover and screenshots) never show the Overmind, so a new player meets it in the game; its text may mention the fight. The codex is the complete manual and shows the Overmind in full.
- Inspirations are listed in five places that must match: the About sheet, the Credits panel, `CREDITS.md`, the README and the codex.

**Evidence and testing**

- Screenshots, clips and checks jump straight to the state they need through the `?debug` hooks on `window.__astroRush` (forced rolls, placing pieces, setting shields). They never play the game to reach a state. If a real run is unavoidable, the Skiff is made invincible.
- Every visible change comes with before and after pictures in its pull request.
- A failing check is fixed, never skipped, disabled or weakened to get green.

**Releases**

- `main` is staging; `production` is live. Only a release PR, merged by the owner with a merge commit, changes what players see.
- Every change that ships bumps `VERSION` and `RELEASED` and adds a changelog entry. Developer-only changes don't. Details in [Development](development.md#versions-and-the-changelog).

## Who updates what

Some files describe or mirror the game rather than being part of it. With several branches open at once, those shared files become the main source of merge conflicts and duplicated work, so they are split into two groups. The full procedure is in [the pipeline](pipeline.md#the-follow-on-split).

| Kept in step in every pull request | Reported in the pull request, changed in the docs sweep |
|---|---|
| The game itself, including in-game text (the Rules sheet, hints, About) | The README and its screenshots |
| The debug tool: [`debug-view.js`](../debug-view.js), [`tools/replay.html`](../tools/replay.html), the replay format | The codex ([`manual/`](../manual/)), its pictures and its version stamp |
| The checks in [`tools/tests/`](../tools/tests/) and their rows in its README | The audio workbench's notes and scenes ([`tools/sfx-notes.js`](../tools/sfx-notes.js), [`tools/sfx.html`](../tools/sfx.html)) |
| `VERSION`, `RELEASED` and the `CHANGELOG.md` entry | Developer prose in [`docs/`](README.md) |
| The feature's own notes and pictures in [`design/<topic>/`](../design/) | |

The left column is everything that breaks, or misleads a player in the game, if it lags. The right column can lag safely until the sweep, which runs before each release.

## Changing these rules

The rules live in three places that must agree: these pages, the project instructions in the Claude project, and [`CLAUDE.md`](../CLAUDE.md) (which points agents here). A change to the process is a pull request that edits this page and [the pipeline](pipeline.md); the owner merges it, and the coordinator updates the project instructions to match.

## Using this as a blueprint

Most of this carries over to another project as it is. What to change:

- **Keep:** the roles and the approval rule, decision cards, look-before-build and numbers-before-balance, jumping straight to states for evidence, the staging and live branches with owner-merged releases, the follow-on split and the docs sweep.
- **Replace:** the specific files in each column of the follow-on split (list your own mirrors of the product: docs site, API reference, design tokens, sample data), the standing gameplay and word rules, the hosts.
- **Start with:** a `docs/` folder holding these two pages, a pull request template with a Follow-on changes section, a `CLAUDE.md` (or `AGENTS.md`) that points to them, and a `production` branch with a ruleset before the first release.
