// Simulator-only configuration C-R. Run each arm with the same deterministic seeds:
// node tools/hex-sim/refraction.js C 2000   (substitute CR or guarded for C)
'use strict';
const sim = require('./sim.js');
const assert = require('node:assert/strict');

// Turn on the last side-column hex and continue toward the rear. An outer
// spire has no outward branch. Never invent a beam that missed the board.
function refract(g, fan, hp, turn, ship, guard = false) {
  if (hp > 3) return fan;
  const candidates = [];
  for (const l of fan) {
    if (l.stop || !l.hexes.length) continue;
    const [x, y] = l.hexes.at(-1);
    const d = x === 0 && l.d === 'SW' ? 'SE' : x === g.W - 1 && l.d === 'SE' ? 'SW' : null;
    if (!d) continue;
    const extra = g.hexLine(x, y, d, g.W).filter(([, row]) => row >= g.ZONE_Y);
    if (extra.length) candidates.push({ l, extra });
  }
  // Prefer the longer return. Break centre-spire ties by turn parity, without consuming dice.
  if (turn % 2) candidates.reverse();
  candidates.sort((a, b) => b.extra.length - a.extra.length);
  const withReturns = chosen => fan.map(l => {
    const c = chosen.find(c => c.l === l);
    if (!c) return l;
    const full = l.hexes.concat(c.extra);
    return { ...l, direct: l.hexes.length, full, hexes: full };
  });
  const desired = withReturns(candidates.slice(0, hp === 3 ? 1 : 2));
  if (!guard || hasExit(g, desired, ship)) return desired;
  // Decide at warning time, with no knowledge of the next die. Keep as
  // many reflections as possible. Only guarantee an exit from the fan.
  for (const candidate of candidates) {
    const single = withReturns([candidate]);
    if (hasExit(g, single, ship)) return single;
  }
  return fan;
}

function hasExit(g, fan, {x,y,alt}) {
  const destinations = [[x,y], ...g.stepsFrom(x,y,alt,true)];
  return destinations.some(([a,b]) => !fan.some(l => l.hexes.some(([u,v]) => a === u && b === v)));
}

function guarded(g, fan, hp, turn, ship) {
  return refract(g, fan, hp, turn, ship, true);
}

function counters() {
  return { entries: 0, turns: 0, dry: 0, noFanExit: 0, noExit: 0, rocketOnlyLocks: 0,
    oneExit: 0, safeHexes: 0, extraLocks: 0, covered: 0, added: 0, reflectedTurns: 0,
    fanRolls: 0, fanHits: 0, returnRolls: 0, returnHits: 0, intersectRolls: 0,
    rocketHits: 0, doubleHits: 0, deaths: {} };
}

function study(variant, n, experiment) {
  assert(['C', 'CR', 'guarded'].includes(variant) && Number.isSafeInteger(n) && n > 0);
  const g = sim.rules(), split = experiment?.bySpire;
  const phases = split ? Array.from({length:5}, (_,i) => ({
    ...counters(), spires:5-i, entryHull:0, entryFuel:0, lowThrust:0, lowThrustNoExit:0
  })) : [counters(), counters(), counters()];
  const wins = [], turns = [], fuel = [];
  let state, p, direct, coverage, doubleHitMissions = 0, arrivals = 0;
  const key = (x,y) => y * g.W + x;
  function record(G) {
    const rocket = (G.log.rocket || 0) - state.rocket;
    const fan = (G.log.crossfire || 0) - state.fan;
    assert(fan <= 1 && rocket <= 1);
    if (experiment && G.ents.find(e => e.type === 'overmind').down.includes(state.source)) p.cancelled++;
    p.rocketHits += rocket;
    if (rocket && fan) {
      p.doubleHits++;
      if (!state.double) doubleHitMissions++;
      state.double = true;
    }
  }
  const observer = {
    turn(G, opts) {
      const s = G.ship, om = G.ents.find(e => e.type === 'overmind');
      if (state) record(G);
      else state = { first: G.turn, fuel: s.fuel };
      state.rocket = G.log.rocket || 0;
      state.fan = G.log.crossfire || 0;
      state.rolled = false;
      p = phases[split ? 5-om.hp : om.hp >= 4 ? 0 : om.hp === 3 ? 1 : 2];
      if (state.phase !== p) {
        p.entries++; state.phase = p;
        if (split) { p.entryHull += s.hull; p.entryFuel += s.fuel; }
      }
      p.turns++;
      if (experiment) {
        state.source = G.cf[0].sec;
        if (p.turns === 1) Object.assign(p, {cancelled:0, safeAttack:0, moveThenAttack:0, tradeoff:0});
      }
      direct = new Set();
      coverage = new Map();
      for (const l of G.cf) l.hexes.forEach(([x,y],i) => {
        const k = key(x,y);
        if (l.direct === undefined || i < l.direct) direct.add(k);
        coverage.set(k, (coverage.get(k) || 0) + 1);
      });
      p.covered += coverage.size;
      p.added += coverage.size - direct.size;
      if (coverage.size > direct.size) p.reflectedTurns++;
      // Compare with the same position minus the reflected segments, before shooting.
      const m = G.ents.find(e => e.type === 'missile' && e.alive);
      let affordable = false, offFan = false, offRocket = false, directExit = false;
      const safe = new Set();
      const now = experiment && sim.p2Shot(G,s.x,s.y,s.alt)?.e.type === 'overmind';
      let any = now, after = false;
      for (const o of opts) {
        if (o.fuel >= s.fuel) continue;
        affordable = true;
        if (o.haz) continue;
        const k = key(o.x,o.y);
        if (!coverage.has(k)) offFan = true;
        const shot = experiment && !after && sim.p2Shot(G,o.x,o.y,o.a)?.e.type === 'overmind';
        if (shot) any = true;
        if (safe.has(k) && !shot) continue;
        if (m && g.rocketForecast(m, { x:o.x, y:o.y, alt:o.a }, G.ents, G.cells).hit) continue;
        offRocket = true;
        if (!direct.has(k)) directExit = true;
        if (!coverage.has(k)) { safe.add(k); if (shot) after = true; }
      }
      if (!affordable) { p.dry++; return; }
      if (split && opts.every(o => o.cost <= 1)) {
        p.lowThrust++;
        if (!safe.size) p.lowThrustNoExit++;
      }
      if (experiment && safe.size) {
        if (now || after) p.safeAttack++;
        if (after) p.moveThenAttack++;
        if (any && !(now || after)) p.tradeoff++;
      }
      p.safeHexes += safe.size;
      if (!offFan) p.noFanExit++;
      if (!offRocket) p.rocketOnlyLocks++;
      if (!safe.size) { p.noExit++; if (directExit) p.extraLocks++; }
      if (safe.size === 1) p.oneExit++;
    },
    arrival() { arrivals++; },
    crossfire(G, damage) {
      const k = key(G.ship.x,G.ship.y);
      assert(!state.rolled && coverage.has(k), 'duplicate or unwarned roll');
      state.rolled = true;
      p.fanRolls++;
      p.fanHits += damage;
      if (!direct.has(k)) { p.returnRolls++; p.returnHits += damage; }
      if (coverage.get(k) > 1) p.intersectRolls++;
    },
    end(G) {
      wins.push(+!!G.won);
      if (!state) return;
      record(G);
      if (!G.won) p.deaths[G.cause] = (p.deaths[G.cause] || 0) + 1;
      turns.push(G.turn - state.first + 1);
      fuel.push(state.fuel - G.ship.fuel);
      state = null;
    }
  };
  const st = sim.runP2(n, null, null, observer, { C: null, CR: refract, guarded }[variant], experiment?.createPlanner);
  turns.sort((a,b) => a-b);
  return { variant, n, wins: st.wins, losses: st.causes, entries: turns.length, doubleHitMissions,
    medianTurns: turns[turns.length >> 1], p90Turns: turns[Math.ceil(.9 * turns.length)-1],
    fuelSpent: fuel.reduce((a,b) => a+b,0), arrivals, phases, winBySeed: wins.join('') };
}
module.exports = { refract, guarded, hasExit, study };
if (require.main === module) console.log(JSON.stringify(study(process.argv[2], Number(process.argv[3] || 2000)), null, 2));
