# The autopilot program

The plan for letting players hand some turns to the bot, and for a leaderboard that can tell those runs apart. It is built in four steps, in this order, because each one needs the one before it:

| Step | What | Status | Issue |
|---|---|---|---|
| 1 | [The lookahead bot](#1-the-lookahead-bot) | Done in v0.42.0 (PR 32). One check left: [real-game win rates](#1b-check-the-bot-in-the-real-game) | [#78](https://github.com/gitosaurusrex/astro-rush/issues/78) |
| 2 | [A difficulty setting](#2-a-difficulty-setting) | Not started | [#79](https://github.com/gitosaurusrex/astro-rush/issues/79) |
| 3 | [The Autopilot toggle](#3-the-autopilot-toggle) | Not started | [#80](https://github.com/gitosaurusrex/astro-rush/issues/80) |
| 4 | [The leaderboard](#4-the-leaderboard) | Not started | [#81](https://github.com/gitosaurusrex/astro-rush/issues/81) |

Each open step has a GitHub issue; keep the issue and this page in step when a decision is made. Below, **decided** means the owner has agreed to it, and **open** means it still needs a decision.

## 1. The lookahead bot

[`autopilot.js`](../autopilot.js), described in [The autopilot bot](autopilot.md). It plays by the game's own rules, sees only what a player sees, never reads the dice, and runs at four strength levels (0 reflex to 3 ace). It has no UI yet: the game loads it only with `?debug`.

**Decided:** the bot searches ahead with its own dice (no language model, no peeking at the game's rolls) and must be quick enough for phones.

### 1b. Check the bot in the real game

In the simulator, level 1 wins 95.6% of 500 missions on the v0.53 rules (78.6% on v0.47.7's, 65.2% of 2,000 on v0.42.0's). In the real game, on the v0.42.0 rules, it won 4 of 11 missions at levels 0 to 2, three of them with the CPU slowed 4x. That's too small a sample to call, but it's below the simulator's rate. Before the bot's numbers set the difficulty levels:

- Fly a bigger batch in the real game (`node tools/tests/autopilot.js [missions] [level]`, about 4 minutes a mission), at full speed and at `THROTTLE=4`.
- Compare causes of defeat with the simulator's (`node tools/hex-sim/bench.js`), and fix whichever side the gap comes from: the simulator's rules or the bot's model of the game.
- Look into the rare early Dart drift (1 Dart in 176 checked flights went somewhere other than the model predicted, on turn 2).

## 2. A difficulty setting

**Decided:**
- Each difficulty gives a fixed number of autopilot turns per mission: more on the easier ones, few or none on the hardest.

**Open:**
- How many difficulties there are, and their names.
- What else a difficulty changes, if anything (fuel, enemy odds, shields, the Gatekeeper's or the Overmind's numbers).
- The allowance at each difficulty.

Per the [governance](governance.md) rule *numbers before balance*, each difficulty is simulated first. The bot gives a strong player's win rate at each one, and the simulator's greedy bot a weak player's.

## 3. The Autopilot toggle

**Decided:**
- The player can turn Autopilot on or off on any turn, mid-mission.
- While it's on, the bot plays the turn: it flies, shoots, uses the banked perk and answers the Keep or Activate now question.
- Each autopilot turn uses one turn of the difficulty's allowance. When the allowance runs out, the player flies.
- The debrief shows how many turns were on autopilot.
- A mission flown without autopilot earns a commendation on the debrief. This applies only on difficulties that give autopilot turns.

**Open:**
- Which bot level the toggle uses. Level 1 suits phones (a median 212 ms a turn with the CPU slowed 4x); level 2 takes 721 ms.
- How the toggle looks and where it sits on desktop and on phones (the [mobile overhaul](https://github.com/gitosaurusrex/astro-rush/issues/23) is still to come).
- Whether the bot's turns play at a different speed, and how the player sees what it chose.

## 4. The leaderboard

**Decided:**
- One leaderboard, split by difficulty.
- Runs that used autopilot carry a badge. Of two equal scores, the one with fewer autopilot turns ranks higher.
- The game stays in the browser. Scores go to a small hosted API and database. Each deployment points at its own endpoint, a setting, so a fork or a local copy can run its own leaderboard.
- **Against faked scores:** no client-side encryption, since the keys would be public in an open-source game. The defence is:
  - HTTPS;
  - a seed the server issues for each mission;
  - a submitted replay that the server re-plays with that seed and checks against the score;
  - rate limits and sanity checks.
- **Abuse monitoring:**
  - log rejected replays;
  - flag statistical outliers for review, never remove them automatically;
  - a filter on player names, and a way to hide entries;
  - an admin page or digest.

**Open:**
- The host. [Releasing](releasing.md#later-the-leaderboard) suggests Render's free tier; a serverless function and database would also fit.
- What it takes for the server to re-play a mission. Today the dice are rolled with `Math.random()` when they're thrown. For verification, every roll has to come from the server's seed, and the replay has to record the player's actions. The debug view's replay format is a starting point (see [Debugging](debugging.md)).
- What a player enters (a name only, or an account), and how long scores are kept.
