# Previews and releases

Astro Rush lives on Vercel, in two forms:

| Where | What it shows | When it changes |
|---|---|---|
| **Vercel production**, <https://astro-rush.vercel.app/> | The latest **release**. This is the Play link in the README and the address to share. | Only when a release PR is merged into the `production` branch |
| **Vercel previews** | Work that isn't released yet: every pull request, every pushed branch, and `main` | On every push |

The game's first home, `gitosaurusrex.github.io/astro-rush/` on GitHub Pages, only forwards since v0.54.2: every old link opens the same page at the new address, `?debug` and `#section` included. The one exception is the old Audio Workbench, for a browser with work saved in it: browser storage doesn't move between addresses, so [that page](../.github/pages-redirect/workbench.html) offers the work as a download to import at the new address, with a link there.

## How it fits together

```
feature branch ──PR──▶ main ──release PR──▶ production
      │                  │                      │
 Vercel preview    Vercel preview         Vercel production
 (link on the PR)  (main's branch URL)    (the live game)
```

- **`main` is the staging line.** Merging a PR into `main` no longer touches the live game. Vercel rebuilds `main`'s preview, so you can play everything merged so far before releasing it.
- **`production` is the live line.** Nothing is committed to it directly. A release is a pull request from `main` into `production`; merging it puts that version live.
- **Vercel** deploys the live game on every push to `production`. The project's Production Branch is set to `production`, so no workflow is involved.
- **[`pages-redirect.yml`](../.github/workflows/pages-redirect.yml)** publishes the forwarding site on GitHub Pages, built by [`build.sh`](../.github/pages-redirect/build.sh). It runs only when a release changes one of those two files, or by hand from the `production` branch.
- **[`release-check.yml`](../.github/workflows/release-check.yml)** runs on every release PR and fails it unless `VERSION` in `index.html` is higher than the live version and [CHANGELOG.md](../CHANGELOG.md) has a `## [x.y.z]` entry for it.
- **[`.vercelignore`](../.vercelignore)** lists what isn't part of the game (`design/`, the test scripts, the simulator). Vercel leaves those out of every deployment.

## Playtest a change (preview)

1. Open a pull request into `main` as usual. Within a minute or so, Vercel's bot comments on the PR with a **Preview** link for that exact branch. Each new push to the branch updates it.
2. After merging, `main`'s own preview has everything merged so far. Its address stays the same between deployments; find it in Vercel under the project's **Deployments**, filtered to the `main` branch, or under **Domains** on any `main` deployment. It looks like `astro-rush-git-main-<your-vercel-name>.vercel.app`.

Previews open without a login: **Settings → Deployment Protection → Vercel Authentication** is off for this project, so anyone who has a preview's (long, unlisted) link can play it. To keep previews to yourself, turn it on.

## Release a version (production)

1. **Make sure `main` is ready.** The [docs sweep](pipeline.md#the-docs-sweep) for everything merged since the last one has landed, so `node tools/tests/codex.js check` passes on `main`. `VERSION` in `index.html` is the version you want to release, and its notes are under `## [x.y.z] - date` in CHANGELOG.md (not under Unreleased). Set `RELEASED` beside `VERSION` to the release day, and the same date on that CHANGELOG heading: the About dialog shows it as the release date. Several merged PRs can go out in one release; the release is whatever `main` holds.
2. **Open the release PR.** On GitHub: **Pull requests → New pull request**, base **`production`**, compare **`main`**, titled for example *Release v0.23.0*. Or open `https://github.com/gitosaurusrex/astro-rush/compare/production...main`.
3. **Check it.** The **Release check** must pass. Vercel comments a preview of the PR: that is exactly what goes live, so give it a last play if you like.
4. **Merge with "Create a merge commit".** Don't squash or rebase a release PR: a merge commit keeps `production` and `main` sharing history, so the next release PR stays clean.
5. **Watch it go live.** In Vercel, **Deployments** shows a new **Production** deployment for the merge commit, usually ready within a minute or two. Reload the Play link: the title screen shows the version (for example **v0.23.0**). If the release changed the forwarding site, **Actions → Forward GitHub Pages to Vercel** runs as well.
6. **Publish the release notes.** **Releases → Draft a new release**, tag `v0.23.0`, target **`production`**, and paste that version's CHANGELOG entry. (The tag is a bookmark of what went live; publishing it doesn't deploy anything.)

## Roll back

In Vercel, open the project and choose **Instant Rollback** on the production deployment. On the Hobby plan you can only go back to the deployment just before it. Vercel then stops moving the live address to new production deployments until you undo the rollback or promote one, so do that when the fix is released.

Then fix the problem on `main` and release again as usual.

## One-time setup

Done once, by the repo owner, in this order. Each step needs your own GitHub or Vercel login.

**GitHub**

1. **Settings → Branches** (or **Code** tab → branch menu → **View all branches**) → **New branch**: name `production`, source `main`.
2. **Settings → Pages → Build and deployment → Source:** choose **GitHub Actions**. Pages only serves the forwarding site.
3. **Settings → Environments → github-pages → Deployment branches and tags:** add a rule for the branch **`production`**, and delete the `main` rule if there is one. GitHub only lets the branches listed here publish to Pages. If the workflow failed with *"Branch production is not allowed to deploy to github-pages"*, re-run it from **Actions** after this step.
4. Optional but recommended: **Settings → Rules → Rulesets → New branch ruleset** targeting `production`, with **Require a pull request before merging** and **Require status checks to pass** (pick **Release check**). This stops anyone, Claude included, from pushing straight to the live branch.

**Vercel** (Hobby is fine for a non-commercial game)

1. **Add New… → Project**, pick **astro-rush** from GitHub (install or configure the Vercel GitHub app for this repo if it isn't listed). [`vercel.json`](../vercel.json) already sets the preset to **Other** with no install or build step, so leave those settings alone and **Deploy**.
2. **Project Settings → Environments → Production → Branch Tracking:** change `main` to **`production`** and **Save**. From now on `main` deploys as a preview.
3. **Deployments → Create Deployment**, branch **`production`**, so the live game is the current release.
4. Optional: **Project Settings → Git** lets you turn off the bot's PR comments or deployment notices if they get noisy.

## Later: the leaderboard

The planned leaderboard needs a small server and database (see [The autopilot program](autopilot-roadmap.md#4-the-leaderboard) on replay verification). That's a separate service, a likely fit for Render's free tier, and it will get its own preview and production endpoints when it's built. Nothing here depends on it.
