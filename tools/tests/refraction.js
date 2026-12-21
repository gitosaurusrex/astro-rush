// Geometry and deterministic mission checks for the simulator-only C-R study.
'use strict';
const assert = require('node:assert/strict');
const { refract, guarded, hasExit, study } = require('../hex-sim/refraction.js');
const {rules, p2Enemy, p2Fire} = require('../hex-sim/sim.js');
const g = rules();
const names = 'ACEGI', traps = new Set();
let cases = 0;
const lines = g.crossLines([], []);
for (let sec=0; sec<5; sec++) {
  const fan = lines.filter(l => l.sec === sec);
  for (const hp of [5,4,3,2,1]) for (const turn of [2,3]) {
    const warning = refract(g, fan, hp, turn);
    const width = new Set(warning.flatMap(l => l.hexes.map(([x,y]) => y*g.W+x))).size;
    const expected = hp >= 4 ? 14 : (hp === 3 ? [18,21,21,21,18] : [18,25,28,25,18])[sec];
    assert.equal(width, expected);
    for (const l of warning) {
      assert.deepEqual(g.cfLive(l, []).hexes, l.hexes);
      assert.equal(l.sec, sec); // destroying this spire removes all its warned paths
      if (!l.direct) continue;
      const [x,y] = l.hexes[l.direct-1];
      assert.equal(x, l.d === 'SW' ? 0 : g.W-1);
      const d = l.d === 'SW' ? 'SE' : 'SW';
      let prev = [x,y];
      for (const next of l.hexes.slice(l.direct)) {
        assert.deepEqual(next, g.hexStep(...prev,d));
        assert(next[1] >= g.ZONE_Y && next[1] <= g.MAXROW);
        assert(g.hy(...next) < g.hy(...prev));
        prev = next;
      }
      const [a,b] = g.hexStep(...prev,d);
      assert(a < 0 || a >= g.W || b < g.ZONE_Y);
    }
    for (let x=0;x<g.W;x++) for (let y=g.ZONE_Y;y<=g.MAXROW;y++) for (let alt=0;alt<4;alt++) {
      const ship = {x,y,alt};
      const safe = guarded(g,fan,hp,turn,ship);
      assert(hasExit(g, safe, ship));
      if (hasExit(g, warning, ship)) assert.deepEqual(safe,warning);
      else traps.add(names[sec] + '→' + 'ABCDEFGHI'[x] + (y+1));
      cases++;
    }
  }
}
assert.deepEqual([...traps].sort(), ['C→B62','E→E59','G→H62']);
// Force every possible crossfire die against every hex at every altitude.
// A mirror-only hex must still roll. Intersections get exactly one chance,
// including when the first die misses.
let shots = 0, returnRolls = 0, intersectionRolls = 0;
for (const sec of g.SPIRES.keys()) {
  const fan = lines.filter(l => l.sec === sec);
  const down = [...g.SPIRES.keys()].filter(i => i !== sec).slice(0,3);
  const om = { id:1, type:'overmind', alive:true, hp:2, down, shields:[] };
  const cf = refract(g, fan, 2, 2);
  for (let x=0;x<g.W;x++) for (let y=g.ZONE_Y;y<=g.MAXROW;y++) {
    const covers = l => l.hexes.some(([u,v]) => u === x && v === y);
    const hits = cf.filter(covers).length;
    for (let alt=0;alt<4;alt++) for (let die=1;die<=6;die++) {
      let rolls = 0;
      const G = { ship:{ x,y,alt,hull:4 }, ents:[om], refraction:refract, cf, nextId:2, radar:{}, log:{},
        turn:2, R:() => (die-.5)/6, observer:{ crossfire() { rolls++; } } };
      p2Enemy(G);
      assert.equal(rolls, +!!hits);
      assert.equal(4-G.ship.hull, +(hits > 0 && die >= (alt === 3 ? 5 : 4)));
      if (hits > 1) intersectionRolls += rolls;
      if (!fan.some(covers)) returnRolls += rolls;
      shots++;
    }
  }
  const G = {ship:{ x:g.SPIRES[sec], y:g.MAXROW, alt:1 }, cf, R:()=>.99};
  p2Fire(G, {shots:0, hits:0}, { e:om, sec, need:3 });
  assert.deepEqual(G.cf, []);
}
assert(returnRolls && intersectionRolls);
const a = study('C',32), b = study('CR',32), c = study('guarded',32);
assert.deepEqual(a.phases[0], b.phases[0]);
assert.deepEqual(b.phases[0], c.phases[0]);
assert(b.phases.some(p => p.intersectRolls));
assert.equal(study('C',32).winBySeed, a.winBySeed);
console.log({ cases, shots, returnRolls, intersectionRolls, traps:[...traps], guardedTraps:0, smokeMissions:128 });
