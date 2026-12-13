# Recommendations

**These are proposals, not adopted practice.** Each one needs the owner's go-ahead before anything here changes how Astro Rush is built; when one is adopted, it moves into [Governance](governance.md) or [the pipeline](pipeline.md) and comes off this page. Researched December 2026; sources are linked under each.

The current setup already follows much of what the sources below recommend: one goal per pull request, previews before release, a protected live branch, a written definition of done (the checks), evidence in every pull request, and human approval for every merge. The gaps are mostly about **enforcement** (rules that live only in prose) and **shared hotspots** (files every branch edits).

## Summary

| # | Proposal | Effort | Payoff |
|---|---|---|---|
| 1 | [Run the fast checks on every pull request](#1-run-the-fast-checks-on-every-pull-request) | Small | High |
| 2 | [Make the release gate real](#2-make-the-release-gate-real) | Small | High |
| 3 | [Track the sweep with a label](#3-track-the-sweep-with-a-label) | Small | Medium |
| 4 | [Check the Follow-on changes section automatically](#4-check-the-follow-on-changes-section-automatically) | Small | Medium |
| 5 | [Changelog fragments and versions at release](#5-changelog-fragments-and-versions-at-release) | Medium | High |
| 6 | [Record decisions in the repo](#6-record-decisions-in-the-repo) | Medium | High |
| 7 | [Add an AGENTS.md for other agents](#7-add-an-agentsmd-for-other-agents) | Small | Medium |
| 8 | [A flaky-check policy](#8-a-flaky-check-policy) | Small | Medium |
| 9 | [A fresh-eyes review before marking ready](#9-a-fresh-eyes-review-before-marking-ready) | Small | Medium |
| 10 | [Limit work in progress on `index.html`](#10-limit-work-in-progress-on-indexhtml) | None | Medium |
| 11 | [Split `index.html` into a few scripts](#11-split-indexhtml-into-a-few-scripts) | Large | High, later |

## 1. Run the fast checks on every pull request

**Today:** the checks in `tools/tests/` run only inside each agent's session, and the pull request says which ones were run. Nothing re-runs them on the merged result, so two pull requests that each pass can fail together on `main`.

**Proposal:** a GitHub Actions workflow on every pull request into `main` that runs the fast, deterministic checks: `validate.js` and `stacked.js` (Node only), then `topbar.js`, `debugview.js` and `sfxbench.js` in Playwright's Chromium. jsDelivr is reachable from GitHub's runners, so the `ASTRO_VENDOR` workaround isn't needed there. Add a ruleset on `main` that requires it to pass. Slower or randomised checks (`bot.js`, `shots.js`) stay manual.

**Why:** Anthropic's guidance for Claude Code is to give the agent "a check to run" and to enforce what must always happen with CI or hooks rather than instructions, because instructions are followed "nearly every time" but not always. GitHub Actions is free on standard runners for public repositories, which this one is.

Sources: [Claude Code best practices](https://code.claude.com/docs/en/best-practices) · [GitHub Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage)

## 2. Make the release gate real

**Today:** the `prod-rules` ruleset on `production` requires a pull request and blocks force-pushes and deletion, but its list of required status checks is empty, so **Release check** can fail and the release PR can still be merged. Under the new follow-on split, nothing stops a release going out before the docs sweep.

**Proposal:** add **Release check** to the ruleset's required checks, and extend the workflow to run `node tools/tests/codex.js check` (it fails if the codex is out of step with the game, which is exactly "the sweep hasn't happened").

Sources: [About rulesets and required status checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets)

## 3. Track the sweep with a label

**Today:** the coordinator finds the pull requests to sweep by date and by reading their bodies.

**Proposal:** a `needs-sweep` label on every merged pull request whose Follow-on changes aren't all "none" (the thread adds it when it opens the pull request). The sweep removes the label from each pull request it covers. The sweep's list is then one search: `is:pr is:merged label:needs-sweep`.

## 4. Check the Follow-on changes section automatically

**Today:** the template asks for it, and agents nearly always write it.

**Proposal:** a few lines of workflow that fail a pull request into `main` whose body lacks a `## Follow-on changes` heading with an entry for each of the four (README, Codex, Audio workbench, Developer docs). This turns a guideline into a rule with no exceptions, which is where the Claude Code guidance says such rules belong.

Sources: [Claude Code best practices: enforce the rules that can't have exceptions](https://code.claude.com/docs/en/best-practices)

## 5. Changelog fragments and versions at release

**Today:** every shipping pull request bumps `VERSION`, `RELEASED` and the top of `CHANGELOG.md`. Whenever one merges, every other open pull request conflicts there and has to be renumbered. `main`'s history already holds 16 commits that merge `main` back into a branch.

**Proposal:** each pull request adds its changelog entry as its own file, `changes/<branch>.md`, with a `type:` (Added, Changed, Fixed) and the text. Pull requests stop touching `VERSION` and `CHANGELOG.md`. At release, one step (a small script, or the release thread) picks the version from the fragments' types (any Added → minor, else patch), writes them under `## [x.y.z] - date`, sets `VERSION` and `RELEASED`, and deletes the fragments. This is the "news fragments" pattern used by towncrier and Changesets, which exist to stop the single changelog file causing merge conflicts.

**Trade-off:** previews and `main` would show the last released version until the release, and versions would count releases rather than pull requests (fewer, bigger version jumps). The About sheet could show "v0.37.3 + unreleased changes" on previews.

Sources: [towncrier](https://towncrier.readthedocs.io/en/stable/) · [Changesets](https://www.npmjs.com/package/@changesets/cli)

## 6. Record decisions in the repo

**Today:** settled decisions (forward-only movement, no unwinnable levels, one move a turn, the follow-on split) live in pull request threads and in the agents' project memory, which sits outside the repo. Another agent, or a future contributor, can't see the memory.

**Proposal:** a `docs/decisions/` folder of short, numbered decision records, one per settled choice: the question, the options, what the owner chose and why, the date, and what would reopen it. A record is never edited after it's accepted; a new decision supersedes it and links back. Each owner decision card that settles a rule becomes one. Start by back-filling the standing rules in [Governance](governance.md#standing-rules).

**Why:** this is the Architecture Decision Record practice: short records kept in the repo next to the code, numbered, and superseded rather than rewritten, so the reasoning survives the people (or sessions) who made it.

Sources: [Martin Fowler, Architecture Decision Record](https://martinfowler.com/bliki/ArchitectureDecisionRecord.html) · [ADR templates](https://adr.github.io/adr-templates/) · [MADR](https://adr.github.io/madr/)

## 7. Add an AGENTS.md for other agents

**Today:** `CLAUDE.md` points agents to these docs, but other coding agents (Codex has already worked on a branch here) read `AGENTS.md` instead.

**Proposal:** an `AGENTS.md` at the root with the same short pointer to [Governance](governance.md), [the pipeline](pipeline.md) and the checks, and `CLAUDE.md` reduced to a line that points to it (or the reverse), so there is one copy of the instructions. Keep both short: the Claude Code guidance is that every line of `CLAUDE.md` costs attention on every task, so it should hold only what can't be worked out from the code.

Sources: [AGENTS.md](https://agents.md/) · [Claude Code best practices: keep CLAUDE.md short](https://code.claude.com/docs/en/best-practices)

## 8. A flaky-check policy

**Today:** the rule is "never skip a failing check", which is right, but there is no written answer for a check that fails and then passes on the same code (the headless WebGL checks run slowly under software rendering and depend on timing).

**Proposal:**

- A check that fails is re-run once on its own. If it passes, it is **flaky**: the pull request may go ahead, but the thread opens an issue labelled `flaky` with the failing output and the seed or state.
- A flaky check gets fixed within a week or two: usually by waiting on the game's state rather than on time, or by forcing rolls and using the fake clock (see `tools/tests/lib.js`).
- A check is never deleted, weakened or skipped to get green.

Google found that about 16% of its tests showed some flakiness and that flaky tests caused most pass-to-fail transitions; its mitigations are targeted re-runs, marking, and tracking with a filed bug, while warning that quarantine can hide real bugs.

Sources: [Flaky tests at Google and how we mitigate them](https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html)

## 9. A fresh-eyes review before marking ready

**Proposal:** before a thread marks its pull request ready, a reviewer that hasn't seen the work (a fresh Claude Code session or `/code-review`) reads the diff against the brief and reports only correctness gaps, not style. The owner still reviews and merges.

**Why:** the Claude Code guidance recommends review "by someone who didn't write the code", and warns that a reviewer asked to find problems will always find something, so it should be scoped to correctness.

Sources: [Claude Code best practices: give Claude a check to run](https://code.claude.com/docs/en/best-practices)

## 10. Limit work in progress on `index.html`

**Proposal:** no more than three or four open pull requests that change `index.html` at once; further asks queue in the project chat until one lands. Docs-only, design and tooling work doesn't count.

**Why:** small, self-contained changes are reviewed faster and more thoroughly, conflict less and are easier to roll back. DORA's 2025 report on AI-assisted development names "working in small batches" and "strong version control practices" among the seven capabilities that amplify the benefits of AI, and finds that AI adoption now raises throughput but still raises instability.

Sources: [Google engineering practices: small CLs](https://google.github.io/eng-practices/review/developer/small-cls.html) · [DORA 2025 State of AI-assisted Software Development](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf) · [Google's summary of the report](https://blog.google/technology/developers/dora-report-2025/)

## 11. Split `index.html` into a few scripts

**Today:** the whole game is one 460 KB file, so every gameplay pull request edits the same file, and unrelated changes conflict.

**Proposal (later, not before the gameplay settles):** split it into a handful of plain `<script src>` files by subsystem (rules and level generation, rendering, HUD and dialogs, audio, debug hooks), still with no build step. The debug view already lives in its own file this way. This is the "modular, decoupled" side of the same DORA finding, and the biggest single reduction in conflicts, but it is a large change best done in one quiet window with no other pull requests open.

## Not recommended now

- **GitHub's merge queue.** It re-tests each pull request against the latest `main` before merging, which would catch "passes alone, fails together". It is only available to repositories owned by an organisation, and this one is owned by a user. Proposal 1 plus the existing "update every open pull request after a merge" covers most of the benefit. Source: [Merging a pull request with a merge queue](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-a-pull-request-with-a-merge-queue)
- **More instructions in `CLAUDE.md`.** Adding emphasis to a line that agents miss rarely helps; the line either belongs in a check (proposals 1, 2 and 4) or the file has grown too long.
