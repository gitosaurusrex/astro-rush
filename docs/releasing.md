# Previews and releases

Astro Rush lives in two places:

| Where | What it shows | When it changes |
|---|---|---|
| **GitHub Pages**, <https://gitosaurusrex.github.io/astro-rush/> | The latest **release**. This is the Play link in the README and the address to share. | Only when a release PR is merged into the `production` branch |
| **Vercel** previews | Work that isn't released yet: every pull request, every pushed branch, and `main` | On every push |

Vercel also keeps a production copy of each release at the project's own `.vercel.app` address. It updates from the same `production` branch at the same moment as GitHub Pages, so the two always match.

## How it fits together

```
feature branch ──PR──▶ main ──release PR──▶ production
      │                  │                      │
 Vercel preview    Vercel preview         GitHub Pages + Vercel production
 (link on the PR)  (main's branch URL)    (the live game)
```

- **`main` is the staging line.** Merging a PR into `main` no longer touches the live game. Vercel rebuilds `main`'s preview, so you can play everything merged so far before releasing it.
- **`production` is the live line.** Nothing is committed to it directly. A release is a pull request from `main` into `production`; merging it puts that version live.
- **[`deploy-pages.yml`](../.github/workflows/deploy-pages.yml)** publishes to GitHub Pages on every push to `production`, and only then.
- **[`release-check.yml`](../.github/workflows/release-check.yml)** runs on every release PR and fails it unless `VERSION` in `index.html` is higher than the live version and [CHANGELOG.md](../CHANGELOG.md) has a `## [x.y.z]` entry for it.
- **[`.vercelignore`](../.vercelignore)** lists what isn't part of the game (`design/`, the test scripts, the simulator). Both Vercel and the Pages workflow leave those out.

## Playtest a change (preview)

1. Open a pull request into `main` as usual. Within a minute or so, Vercel's bot comments on the PR with a **Preview** link for that exact branch. Each new push to the branch updates it.
2. After merging, `main`'s own preview has everything merged so far. Its address stays the same between deployments; find it in Vercel under the project's **Deployments**, filtered to the `main` branch, or under **Domains** on any `main` deployment. It looks like `astro-rush-git-main-<your-vercel-name>.vercel.app`.

Preview links are private by default: Vercel's **Standard Protection** asks visitors to sign in with a Vercel account that has access to the project, so you can open them and strangers can't. To let a playtester in without a Vercel account, open a preview deployment in Vercel and use **Share** → **Anyone with the link**. A Hobby account gets one shareable link in total, so for a regular group of playtesters it's simpler to set **Settings → Deployment Protection → Vercel Authentication** to off; previews are then public to anyone who has the (long, unlisted) link.

## Release a version (production)

1. **Make sure `main` is ready.** The [docs sweep](pipeline.md#the-docs-sweep) for everything merged since the last one has landed, so `node tools/tests/codex.js check` passes on `main`. `VERSION` in `index.html` is the version you want to release, and its notes are under `## [x.y.z] - date` in CHANGELOG.md (not under Unreleased). Set `RELEASED` beside `VERSION` to the release day, and the same date on that CHANGELOG heading: the About dialog shows it as the release date. Several merged PRs can go out in one release; the release is whatever `main` holds.
2. **Open the release PR.** On GitHub: **Pull requests → New pull request**, base **`production`**, compare **`main`**, titled for example *Release v0.23.0*. Or open `https://github.com/gitosaurusrex/astro-rush/compare/production...main`.
3. **Check it.** The **Release check** must pass. Vercel comments a preview of the PR: that is exactly what goes live, so give it a last play if you like.
4. **Merge with "Create a merge commit".** Don't squash or rebase a release PR: a merge commit keeps `production` and `main` sharing history, so the next release PR stays clean.
5. **Watch it go live.** **Actions → Deploy to GitHub Pages** runs, usually within a couple of minutes, and Vercel builds its production copy. Reload the Play link: the title screen shows the version (for example **v0.23.0**).
6. **Publish the release notes.** **Releases → Draft a new release**, tag `v0.23.0`, target **`production`**, and paste that version's CHANGELOG entry. (The tag is a bookmark of what went live; publishing it doesn't deploy anything.)

## Roll back

- **GitHub Pages:** **Actions → Deploy to GitHub Pages**, open the last good run, **Re-run all jobs**. It republishes the commit that run built.
- **Vercel production:** in Vercel, open an earlier production deployment and choose **Instant Rollback**.

Then fix the problem on `main` and release again as usual. The next release PR puts both sites back in step.

## One-time setup

Done once, by the repo owner, in this order. Each step needs your own GitHub or Vercel login.

**GitHub**

1. Merge the PR that adds this page and the two workflows.
2. **Settings → Pages → Build and deployment → Source:** choose **GitHub Actions**. From now on, merges to `main` stop updating the live site. (The site keeps serving the last build until the first release.)
3. **Settings → Branches** (or **Code** tab → branch menu → **View all branches**) → **New branch**: name `production`, source `main`. Creating it runs the first deployment, so the live game stays on the current version.
4. **Settings → Environments → github-pages → Deployment branches and tags:** add a rule for the branch **`production`**, and delete the `main` rule if there is one. GitHub only lets the branches listed here publish to Pages. If step 3's deployment failed with *"Branch production is not allowed to deploy to github-pages"*, re-run it from **Actions** after this step.
5. Optional but recommended: **Settings → Rules → Rulesets → New branch ruleset** targeting `production`, with **Require a pull request before merging** and **Require status checks to pass** (pick **Release check**). This stops anyone, Claude included, from pushing straight to the live branch.

**Vercel** (Hobby is fine for a non-commercial game)

1. **Add New… → Project**, pick **astro-rush** from GitHub (install or configure the Vercel GitHub app for this repo if it isn't listed). [`vercel.json`](../vercel.json) already sets the preset to **Other** with no install or build step, so leave those settings alone and **Deploy**.
2. **Project Settings → Environments → Production → Branch Tracking:** change `main` to **`production`** and **Save**. From now on `main` deploys as a preview.
3. **Deployments → Create Deployment**, branch **`production`**, so Vercel's production copy matches the live version.
4. Optional: **Project Settings → Git** lets you turn off the bot's PR comments or deployment notices if they get noisy.

## Later: the leaderboard

The planned leaderboard needs a small server and database (see [The autopilot program](autopilot-roadmap.md#4-the-leaderboard) on replay verification). That's a separate service, a likely fit for Render's free tier, and it will get its own preview and production endpoints when it's built. Nothing here depends on it.
