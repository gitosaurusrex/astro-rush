// Win rate of the autopilot (autopilot.js) against the simulator's rules, split over worker processes.
//   node bench.js [runs] [level|greedy] [workers]      e.g. node bench.js 2000 2 4
// 'greedy' runs the simulator's own one-turn bot (the baseline). Seeds are the same as sim.js's (1000 + 7i).
// Extra budget overrides: CAND=, SIMS=, DEPTH=, MS=, LOOP_TAX= (env). Prints the sim report plus think time per turn.
// Salvage and perks play as in the game (perks.js's hooks, perks counting uses) and the Gatekeeper's perk drops in a
// canister to fly through, for both bots; NOPERKS=1 leaves salvage out.
'use strict';
const { fork } = require('child_process');
const path = require('path');
const sim = require('./sim.js');
const AP = require(path.join(__dirname, '..', '..', 'autopilot.js'));
const PERKS = require('./perks.js');
const pkHooks = () => process.env.NOPERKS ? null : PERKS.hooks({ kind: 'charges' }, { inst: [], drops: { shield: 0, fuel: 0, perk: 0 }, got: { shield: 0, fuel: 0, perk: 0 }, lostCan: { shield: 0, fuel: 0, perk: 0 }, bankLost: 0 }, sim.rules().TUNE.startFuel);
const envOpt = () => { const o = {}; for (const k of ['cand', 'sims', 'depth', 'ms']) { const v = process.env[k.toUpperCase()]; if (v != null) o[k] = v === 'inf' ? Infinity : +v; } return o; };
if (process.argv[2] === '--worker') {
  const [, , , from, n, level] = process.argv;
  let st;
  if (level === 'greedy') { sim.setPK(pkHooks()); st = runGreedy(+from, +n); }
  else { const ap = AP.create(sim.rules()); if (process.env.LOOP_TAX != null) ap.model.setLoopTax(+process.env.LOOP_TAX); st = sim.runP2Bot(+n, ap, Object.assign({ level: +level }, envOpt()), null, +from, pkHooks()); }
  process.send(st, () => process.exit(0));   // exit once the result is flushed: a large one can be cut off otherwise
} else main();
function runGreedy(from, n) {
  // sim.runP2 always starts at seed index 0: replay its loop for a slice
  const st = { runs: n, wins: 0, turns: 0, causes: {}, dmgBy: {}, ones: 0, badOnes: 0, grimTurns: 0, shots: 0, hits: 0, fuelBurn: 0, stuck: 0, rerolls: 0, gens: 0, reachVault: 0, hullAtEnd: 0, fuelAtEnd: 0, winTurns: [], ms: [], keeperKills: 0, banksUsed: 0, loops: 0 };
  for (let i = from; i < from + n; i++) {
    const G = sim.p2New(1000 + i * 7, st); G.loop = { fuel: 1 }; G.lance = []; G.keeperCan = true;   // today's rules
    while (G.ship.hull > 0 && !G.won && G.turn < 150) { const t0 = process.hrtime.bigint(); sim.p2Turn(G, st); st.ms.push(Number(process.hrtime.bigint() - t0) / 1e6); }
    if (G.won) { st.wins++; st.winTurns.push(G.turn); st.hullAtEnd += G.ship.hull; st.fuelAtEnd += G.ship.fuel; }
    else { const c = G.turn >= 150 ? 'timeout' : G.cause || '?'; st.causes[c] = (st.causes[c] || 0) + 1; }
    if (G.ship.y >= sim.rules().ZONE_Y) st.reachVault++;
    if (G.keeperDown) st.keeperKills++; st.banksUsed += G.banksUsed || 0;
    for (const k in G.log) st.dmgBy[k] = (st.dmgBy[k] || 0) + G.log[k];
  }
  return st;
}
function main() {
const runs = +process.argv[2] || 200, level = process.argv[3] || '2', workers = +process.argv[4] || 4;
const t0 = Date.now(), per = Math.ceil(runs / workers), parts = [];
let done = 0;
for (let w = 0; w < workers; w++) {
  const from = w * per, n = Math.min(per, runs - from); if (n <= 0) { if (++done === workers) finish(level, t0, parts); continue; }
  const c = fork(__filename, ['--worker', from, n, level], { env: process.env });
  c.on('message', m => { parts.push(m); });
  c.on('exit', () => { if (++done === workers) finish(level, t0, parts); });
}
}
function finish(level, t0, parts) {
  const st = { runs: 0, wins: 0, turns: 0, causes: {}, dmgBy: {}, ones: 0, badOnes: 0, grimTurns: 0, shots: 0, hits: 0, fuelBurn: 0, stuck: 0, rerolls: 0, gens: 0, reachVault: 0, hullAtEnd: 0, fuelAtEnd: 0, winTurns: [], ms: [], mismatch: 0, keeperKills: 0, banksUsed: 0, loops: 0 };
  for (const p of parts) for (const k in st) {
    if (Array.isArray(st[k])) st[k] = st[k].concat(p[k] || []);
    else if (typeof st[k] === 'object') for (const j in p[k]) st[k][j] = (st[k][j] || 0) + p[k][j];
    else st[k] += p[k] || 0;
  }
  const r = sim.report(level === 'greedy' ? 'sim greedy bot' : 'autopilot level ' + level + ' ' + JSON.stringify(envOpt()), st);
  const ms = st.ms.slice().sort((a, b) => a - b), q = f => ms.length ? +ms[Math.min(ms.length - 1, Math.floor(f * ms.length))].toFixed(2) : 0;
  r.thinkMsPerTurn = { mean: +(ms.reduce((a, b) => a + b, 0) / Math.max(1, ms.length)).toFixed(2), median: q(.5), p90: q(.9), p99: q(.99), max: q(1) };
  r.gatekeeperKills = (100 * st.keeperKills / Math.max(1, st.runs)).toFixed(1) + '%'; r.bankedPerksUsed = (st.banksUsed / Math.max(1, st.runs)).toFixed(2); r.somersaultsPerMission = (st.loops / Math.max(1, st.runs)).toFixed(2);
  r.mismatch = st.mismatch; r.wallClockS = ((Date.now() - t0) / 1000).toFixed(0);
  console.log(JSON.stringify(r, null, 1));
}
