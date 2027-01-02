// Board-only progression. Test the new four-spire phase without enabling memory.
'use strict';
const assert = require('node:assert/strict');
const sim = require('../hex-sim/sim.js');
const { planner } = require('../hex-sim/tactics.js');
const { guarded, hasExit } = require('../hex-sim/refraction.js');
const { progression } = require('../hex-sim/progression.js');
const g = sim.rules(), { cells } = g.makeLayout(10101,1);
g.FIGHT_START = null;   // the stored study flew before v0.48.0, when the fight started on the hex you crossed at
const reference = planner(false), early = planner(false,undefined,4);
const key = fan => fan.map(l => JSON.stringify(l.hexes)).sort().join('/');
const timing = [];
let changed = 0, checks = 0, cases = 0, denied = 0, gained = 0;

function state(x,y,alt,hp,missing) {
  const order = g.SPIRES.map((_,i) => (i+missing)%5);
  const down = order.slice(0,5-hp), alive = order.slice(5-hp);
  const shields = alive.slice(1, 1+((x+y+alt)%3));
  const om = {id:1, type:'overmind', x:0, y:g.WALL_Y, alive:true, hp, down, shields};
  const ship = {x,y,alt,hull:3,fuel:10};
  const open = alive.filter(i=>!shields.includes(i)).sort((a,b)=>a-b);
  const source = open.map(i=>g.SPIRES[i]).sort((a,b)=>Math.abs(x-a)-Math.abs(x-b))[0];
  const gap = source===0 ? 1 : source===8 ? 7 : source+(x>=source?1:-1);
  const m = {id:2, type:'missile', x:gap, y:g.SPIRE_Y, alt:alt%3, fresh:true, alive:true};
  if ((x+y+missing)%2) Object.assign(m,{fresh:false,x:(x+3)%g.W,y:g.ZONE_Y+2});
  const ents = [om,m], turn = 20+(x%2);
  const cf = guarded(g, g.pickCrossfire(x,y,g.closedSecs(om),1,ents),hp,turn,ship);
  return {ship, cells, ents, turn, cf};
}

function outcomes(view, opts, warning) {
  const rocket = {...view.ents[1],x:warning.launch};
  const ents = [view.ents[0],rocket], state = {...view,ents}, s = view.ship;
  const linedUp = sim.p2Shot(state,s.x,s.y,s.alt)?.e.type === 'overmind';
  let escape = false;
  for (const o of opts) {
    if (o.haz || o.fuel>=s.fuel) continue;
    if (warning.fan.some(l=>l.hexes.some(([x,y])=>x===o.x && y===o.y))) continue;
    if (g.rocketForecast(rocket,{x:o.x,y:o.y,alt:o.a},ents,cells).hit) continue;
    escape = true;
    if (linedUp || sim.p2Shot(state,o.x,o.y,o.a)?.e.type === 'overmind') return {escape,attack:true};
  }
  return {escape,attack:false};
}

for (let missing=0;missing<5;missing++) for (let x=0;x<g.W;x++)
  for (let y=g.ZONE_Y;y<=g.MAXROW;y++) for (let alt=0;alt<4;alt++) {
    const v = state(x,y,alt,4,missing), [om,m] = v.ents;
    const before = reference.decide(v);
    assert.equal(before.fan,v.cf);
    assert.equal(before.launch,m.x);
    const start = performance.now(), after = early.decide(v);
    timing.push(performance.now()-start);
    cases++;
    assert(hasExit(g,after.fan,v.ship));
    const sec = after.fan[0].sec;
    assert(!g.closedSecs(om).includes(sec));
    const direct = g.crossLines(g.closedSecs(om),v.ents).filter(l=>l.sec===sec);
    assert.equal(key(after.fan),key(direct),'premature reflection or invalid fan');
    if (m.fresh) assert(g.SPIRES.some((sx,i)=>!g.closedSecs(om).includes(i) && Math.abs(sx-after.launch)===1));
    else assert.equal(after.launch,m.x);
    if (after.launch===m.x && key(before.fan)===key(after.fan)) continue;
    changed++;
    for (let roll=1;roll<=6;roll++) {
      const opts = sim.p2Options(v,roll);
      const old = outcomes(v,opts,before), trial = outcomes(v,opts,after);
      if (old.escape) assert(trial.escape);
      if (old.attack && !trial.attack) denied++;
      if (!old.attack && trial.attack) gained++;
      checks++;
    }
  }
assert(changed>0);
for (const hp of [5,3,2,1]) for (let i=0;i<12;i++) {
  const v = state(i%9,g.ZONE_Y+i%6,i%4,hp,i%5);
  // The two policies must agree outside the new phase, even after prior actions.
  early.observeShot('missile');
  assert.deepEqual(early.decide(v),reference.decide(v));
}
const a = progression(3,24), b = progression(4,24);
assert.deepEqual(a.phases[0],b.phases[0]);
/* recorded at v0.54.2: the archive's missions predate the longer arena, the boss fights without dice and the Gatekeeper's stomp and walk, which change every seed's flight */
assert.equal(a.winBySeed,'010011110001111111000010');
assert.deepEqual(b,progression(4,24));
assert.equal(b.phases[1].reflectedTurns,0);
assert.equal(b.phases[1].noFanExit,0);
timing.sort((a,b)=>a-b);
console.log({ cases,changed,checks,denied,gained,otherPhaseChecks:48,smokeMissions:72,
  medianMs:timing[Math.floor(.5*cases)],p95Ms:timing[Math.floor(.95*cases)] });
