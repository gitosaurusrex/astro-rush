# The development pipeline

How a change moves from an idea to the live game. [Governance](governance.md) covers who decides what; [Previews and releases](releasing.md) has the step-by-step release and rollback instructions; [Development](development.md) covers running the game, the checks and versioning.

```
 ask ─▶ thread ─▶ branch ─▶ (mockup / sim) ─▶ build + checks ─▶ PR ─▶ preview ─▶ owner merges to main
                                                                                    │
            ┌───────────────────────────────────────────────────────────────────────┘
            ▼
   other open PRs updated against main ─▶ … more PRs land … ─▶ docs sweep PR ─▶ release PR ─▶ owner merges to production
                                                                                                │
                                                                                    Vercel deploys the live game
                                                                                                │
                                                                        owner publishes the GitHub Release
```

## 1. The ask

The owner asks in the project chat. The coordinator answers small questions there and turns anything that needs work into a **work thread**: one thread per goal, briefed with the owner's own messages and the context it needs. Unrelated asks get separate threads so each pull request does one thing.

## 2. The branch

Each thread works on its own branch from the latest `main` (`claude/<thread>` for Claude, or the agent's own branch name). Several threads run at once, each in its own clone, so nothing is shared between them except `main` and the project's shared files.

Work another agent started (for example a Codex branch) is continued on that branch, with new commits on top, rather than redone.

## 3. Design first, when it's visual or balance

- **Visual changes** start as mockups or sketches, preferably rendered by the game itself, posted for the owner to pick from. They are kept in `design/<topic>/`.
- **Balance and layout changes** start with simulated numbers (`tools/hex-sim/`, or a focused sim over hundreds of generated levels).
- Choices that change the game go to the owner as a decision card. The thread keeps working on its recommended option while it waits.

## 4. Build and check

- The change is built in the game and **kept in step** with everything that breaks if it lags (see [the follow-on split](#the-follow-on-split)).
- The relevant checks in [`tools/tests/`](../tools/tests/README.md) are run headlessly, plus any new check the change needs. Where jsDelivr is blocked, the checks run against vendored copies of three.js and jsfxr (`ASTRO_VENDOR`, see the tests README).
- After a failure, only the failing checks are re-run while fixing. A failing check is fixed, never skipped.
- **Evidence:** before and after screenshots or short clips, taken by jumping straight to the state through the `?debug` hooks (never by playing to it). Pictures for the pull request go in `design/<topic>/` and are embedded from the branch.

## 5. The pull request

Opened against `main`, assigned to the owner with a review request, using [the template](../.github/pull_request_template.md):

- **What changed:** what the player (or developer) will notice and why, opening with the owner's question when there was one.
- **Follow-on changes:** what the docs sweep should change, item by item (see [below](#what-the-follow-on-report-says)).
- **Version:** the `VERSION` bump, or "developer files only, no bump".
- Before and after pictures and the checks that were run.

Vercel comments a preview link within a minute or so. The owner plays it there.

## 6. Merge, and keeping the others current

The owner merges into `main`. When one pull request merges, every other open one is brought up to date with `main` by its thread. The usual conflicts are `VERSION`, `RELEASED` and the top of `CHANGELOG.md`: the later pull request takes the next version number, renames its changelog heading and its title to match, and re-runs its checks. Merged work stays on `main` (staging) and does not reach players yet.

## 7. The docs sweep

After a batch of pull requests has landed, and before each release, the owner asks the coordinator for the sweep. The coordinator gathers the **Follow-on changes** sections of every pull request merged since the last sweep and starts one thread to make them all. See [The docs sweep](#the-docs-sweep) for the procedure.

## 8. Release

When the owner decides to release:

1. The sweep has landed, so the README, codex and workbench match `main`.
2. The coordinator (or a thread) sets `RELEASED` and the changelog date, drafts release notes (grouped by theme, in `release-notes/<version>.md` in the project's shared files) and opens the release PR `main` → `production`. The **Release check** workflow confirms the version is newer than live and has a changelog entry.
3. The owner reviews the notes and merges the release PR **with a merge commit**.
4. Vercel deploys the live game from `production`. When the release changes the forwarding site on GitHub Pages, **Forward GitHub Pages to Vercel** runs too.
5. The owner publishes the GitHub Release: tag `vX.Y.Z` on `production`, named `vX.Y.Z - <release name>`, body from the drafted notes.

Rolling back and the one-time hosting setup are in [Previews and releases](releasing.md).

## The follow-on split

A change rarely ends at `index.html`: the debug tool, the tests, the README, the codex, the audio workbench and the developer docs all describe or mirror the game. Updating all of them in every pull request made the shared ones (the codex pages, the README, `tools/sfx-notes.js`) conflict whenever several branches were open, and made each thread spend time re-rendering pictures that the next pull request would change again. So they are split:

**Keep in step, in the pull request.** Anything that breaks, or misleads a player inside the game, if it lags:

- The game itself, including its in-game text: the Rules sheet (`rulesTpl`), hints, toasts, the About sheet.
- The debug tool: [`debug-view.js`](../debug-view.js), [`tools/replay.html`](../tools/replay.html), Copy state, the replay format (raise `formatVersion` and keep older files opening), and any constant passed through `__astroRush.DBG`.
- The checks in [`tools/tests/`](../tools/tests/) and their rows in its README. **The checks a pull request touches stay green.** Where a deferred file is checked by a test, the pull request does the least that keeps the check passing: a new sound gets its `SFX` entry, its `sfx()` calls, its `SC_SFX` line and a placeholder entry in `tools/sfx-notes.js` (its `name`, `group`, `often` and a one-line `when`) so `sfxbench.js` passes; the sweep writes its real notes and scenes.
- `VERSION`, `RELEASED` and the `CHANGELOG.md` entry.
- The feature's own `design/<topic>/` notes and pictures.

**Report, and leave to the sweep.** Anything that describes the game and can lag safely until the release:

- The README: player text, its four screenshots, the codex chapter table, credits and inspirations.
- The codex in [`manual/`](../manual/): pages, pictures, rule numbers and the version stamp. Feature pull requests don't run `node tools/tests/codex.js pages`.
- The audio workbench: the notes and scenes in [`tools/sfx-notes.js`](../tools/sfx-notes.js) (beyond the placeholder above) and [`tools/sfx.html`](../tools/sfx.html).
- Developer prose in [`docs/`](README.md), including the [What's inside](development.md#whats-inside) list.

Because the codex quotes `VERSION` and the game's numbers, **`node tools/tests/codex.js check` is expected to fail on `main` between sweeps**: a version bump alone puts every page out of step. It is a sweep and release check, not a feature check.

Changes to the process itself (like the pull request that added this page) and the sweep's own pull request edit the deferred files directly.

### What the follow-on report says

Each pull request's **Follow-on changes** section has one line per item, written so the sweep thread can act on it without reading the code:

- **What** should change, specifically: the page and section, the sentence or number, the new sound and when it plays, the new file for the What's inside list.
- **Why**, in a few words, if it isn't obvious.
- **Pictures affected:** the README screenshots and codex pictures that no longer match, by the names `shots.js` and `codex.js` take (for example `approach` for the README, `salvage` for the codex).
- Or **none**, with the reason ("no sound or timing changed").

For example (made up):

```markdown
## Follow-on changes

- **README:** none. The how-to-play summary is still accurate.
- **Codex:** `salvage.html#perks`: perks now count uses, not turns; Overcharge "3 shots", Cold burn "one per thrust roll". Pictures affected: `salvage` (the Perk row now reads "3 shots left").
- **Audio workbench:** new sound `perkSpent` (plays when a perk's last use goes); placeholder note added, needs real notes and a scene with `overcharge`.
- **Developer docs:** `docs/debugging.md` Copy state section: add the `uses` field on perks.
```

## The docs sweep

One thread makes every reported follow-on change in one pull request.

1. **Gather.** The coordinator lists the pull requests merged into `main` since the last sweep (the last sweep's pull request names the range it covered) and collects their Follow-on changes sections, in merge order, into the sweep thread's brief.
2. **Check each item against `main`, not the report.** A later pull request may have changed the same thing again; the game as it is on `main` wins. Items that no longer apply are dropped and noted.
3. **Make the changes,** README, codex, workbench and docs together, in the project's voice.
4. **Re-render pictures once:** the README screenshots (`node tools/tests/shots.js <names>`) and codex pictures (`node tools/tests/codex.js <names>`) named across all the reports, then `node tools/tests/codex.js pages`.
5. **Check:** `codex.js check`, `sfxbench.js` and `debugview.js` all pass.
6. **Open the pull request:** title "Docs sweep after PRs a–b", a list of the pull requests covered, what was done for each (or dropped and why), and before and after pictures. The README and codex are player-facing, so the sweep bumps the patch version and adds a changelog entry; a sweep that touches only `docs/` doesn't.

## Hotspots

The files most often in conflict between parallel branches, and how each is handled today:

| File | Why it conflicts | Handling |
|---|---|---|
| `index.html` | The whole game is one file | Keep each pull request to one goal; bring open pull requests up to date after every merge |
| `VERSION` / `RELEASED` | Every shipping pull request bumps it | The later pull request takes the next number on update |
| `CHANGELOG.md` | Every shipping pull request adds at the top | Same; the entry moves under the new number |
| `manual/`, `README.md`, `tools/sfx-notes.js` | Shared descriptions of the game | Deferred to the sweep (above) |

[Recommendations](recommendations.md) proposes ways to remove the first three.
