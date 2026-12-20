// node tools/hex-sim/approach.js 2000
// Observe the regular greedy p2 missions without changing choices or consuming dice.
// Entry is the first player decision inside the approach, after the launch response.
'use strict';
const sim = require('./sim.js'), g = sim.rules();
const n = Number(process.argv[2] || 2000);
if (!Number.isSafeInteger(n) || n < 1) throw new Error('Expected a positive mission count');
const flights = new WeakMap(), arrivals = {}, outcomes = {}, decisions = [], wins = [];
let launches = 0, turns = 0, dry = 0, noExit = 0, oneExit = 0, noFanExit = 0, distinct = 0;
let current, doubleHits = 0, doubleHitMissions = 0, bothThreats = 0;
function recordDamage(G) {
  if (G.log.rocket > current.rocket && G.log.crossfire > current.fan) {
    doubleHits++;
    if (!current.doubleHit) doubleHitMissions++;
    current.doubleHit = true;
  }
}
const study = {
  turn(G, opts) {
    const s = G.ship;
    if (!current) current = { first: G.turn, fuel: s.fuel };
    else recordDamage(G);
    current.rocket = G.log.rocket || 0;
    current.fan = G.log.crossfire || 0;
    turns++;
    const rocket = G.ents.find(e => e.type === 'missile' && e.alive);
    if (rocket?.fresh) { flights.set(rocket, G.turn); launches++; }
    // Count distinct destinations (including hold) at any reachable altitude,
    // before a shot, without relying on a miss, shield or interception.
    const safe = new Set();
    let affordable = false, offFan = false, offRocket = false;
    for (const o of opts) {
      if (o.fuel >= s.fuel) continue;
      affordable = true;
      if (o.haz) continue;
      const fan = G.cf.some(l => l.hexes.some(([x, y]) => x === o.x && y === o.y));
      if (fan && offRocket) continue;
      if (!fan) offFan = true;
      const k = o.y * g.W + o.x;
      if (safe.has(k)) continue;
      if (rocket && g.rocketForecast(rocket, { x: o.x, y: o.y, alt: o.a }, G.ents, G.cells).hit) continue;
      offRocket = true;
      if (!fan) safe.add(k);
    }
    if (!affordable) { dry++; return; }
    if (!offFan) noFanExit++;
    if (!safe.size) { noExit++; if (offFan && offRocket) bothThreats++; }
    if (safe.size === 1) oneExit++;
    distinct += safe.size;
  },
  arrival(G, m) {
    const flight = G.turn - flights.get(m) + 1;
    if (!Number.isInteger(flight)) throw new Error('Untracked rocket');
    arrivals[flight] = (arrivals[flight] || 0) + 1;
  },
  end(G) {
    if (!current) return;
    recordDamage(G);
    const cause = G.won ? 'won' : G.cause || 'timeout';
    outcomes[cause] = (outcomes[cause] || 0) + 1;
    const entry = { turns: G.turn - current.first + 1, fuel: current.fuel, spent: current.fuel - G.ship.fuel };
    decisions.push(entry);
    if (G.won) wins.push(entry);
    current = null;
  }
};
function stats(rows) {
  if (!rows.length) return null;
  const mean = key => +(rows.reduce((sum, r) => sum + r[key], 0) / rows.length).toFixed(2);
  const t = rows.map(r => r.turns).sort((a, b) => a - b);
  return { count: t.length, medianTurns: t[t.length >> 1], p90Turns: t[Math.ceil(.9 * t.length) - 1],
    meanFuelOnEntry: mean('fuel'), meanFuelSpent: mean('spent') };
}
const st = sim.runP2(n, null, null, study, (g,fan)=>fan);
console.log(JSON.stringify({
  width: g.W, rows: g.SPIRE_Y - g.ZONE_Y, runs: n, wins: st.wins, causes: st.causes,
  approach: stats(decisions), winningApproach: stats(wins), outcomes,
  turns, noAffordableMove: dry, noFanExit, noExit, oneExit,
  meanClearHexesWhenFueled: +(distinct / Math.max(1, turns - dry)).toFixed(2),
  doubleHits, doubleHitMissions, noExitButCanAvoidEither: bothThreats,
  launches, arrivalsByFlight: arrivals
}, null, 2));
