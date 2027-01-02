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
assert.deepEqual([...traps].sort(), ['C→B63','E→E60','G→H63']);
// The crossfire is certain (v0.51.0): every warned hex costs one shield, a mirror-only hex and an intersection of
// several lines included, except that a reflected beam passes beneath ALT 3. Every other hex is safe.
let shots = 0, returnHits = 0, intersectionHits = 0;
const cells = Array.from({length:g.L}, () => Array.from({length:g.W}, () => ({w:0,f:0})));
for (const sec of g.SPIRES.keys()) {
  const fan = lines.filter(l => l.sec === sec);
  const down = [...g.SPIRES.keys()].filter(i => i !== sec).slice(0,3);
  const om = { id:1, type:'overmind', alive:true, hp:2, down, shields:[] };
  const cf = refract(g, fan, 2, 2);
  for (let x=0;x<g.W;x++) for (let y=g.ZONE_Y;y<=g.MAXROW;y++) {
    for (let alt=0;alt<4;alt++) {
      const covers = l => (alt === 3 && l.direct ? l.hexes.slice(0,l.direct) : l.hexes).some(([u,v]) => u === x && v === y);
      const hits = cf.filter(covers).length;
      let crossed = 0;
      const G = { ship:{ x,y,alt,hull:4,fuel:9 }, ents:[om], cells, refraction:refract, cf, nextId:2, radar:{}, log:{},
        df:g.DiceFree.create({shields:0,rockets:1,gens:2}), turn:2, R:() => .5, observer:{ crossfire() { crossed++; } } };
      p2Enemy(G);
      assert.equal(crossed, +!!hits);
      assert.equal(4-G.ship.hull, +!!hits);
      if (hits > 1) intersectionHits += crossed;
      if (!fan.some(covers)) returnHits += crossed;
      shots++;
    }
  }
  const G = {ship:{ x:g.SPIRES[sec], y:g.MAXROW, alt:1 }, cf, R:()=>.99};
  p2Fire(G, {shots:0, hits:0}, { e:om, sec, need:1 });
  assert.deepEqual(G.cf, []);
}
assert(returnHits && intersectionHits);
const a = study('C',32), b = study('CR',32), c = study('guarded',32);
assert.deepEqual(a.phases[0], b.phases[0]);
assert.deepEqual(b.phases[0], c.phases[0]);
assert(b.phases.some(p => p.reflectedTurns));   // the pilot no longer flies onto a sure hit, so intersections are checked above
assert.equal(study('C',32).winBySeed, a.winBySeed);
console.log({ cases, shots, returnHits, intersectionHits, traps:[...traps], guardedTraps:0, smokeMissions:128 });
