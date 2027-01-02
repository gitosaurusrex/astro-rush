// Simulator-only C-T integration and escape checks. No browser required.
'use strict';
const assert = require('node:assert/strict');
const sim = require('../hex-sim/sim.js');
const { planner, run, fans } = require('../hex-sim/tactics.js');
const { guarded, hasExit } = require('../hex-sim/refraction.js');
const g = sim.rules(), { cells } = g.makeLayout(10101,1);
g.FIGHT_START = null;   // the stored study flew before v0.48.0, when the fight started on the hex you crossed at
const timers = [];
let positions=0, changed=0, habits=0, rejected=0, escapes=0;
function situation(x,y,alt,hp,config) {
  const blocked = config === 'shield' && hp > 1;
  const live = [2,1,3,0,4].slice(0,hp);
  const om = { type:'overmind', alive:true, hp, x:0, y:g.WALL_Y, id:1,
    down:g.SPIRES.map((_,i)=>i).filter(i=>!live.includes(i)),
    shields:blocked ? live.slice(1) : [] };
  const m = { type:'missile', id:2, x:3, y:g.SPIRE_Y, alive:true, fresh:true, alt:1 };
  if (config === 'flight') Object.assign(m, { x:6,y:g.ZONE_Y+3,fresh:false });
  const ship = { x,y,alt,hull:3,fuel:12 };
  const ents = [om,m], turn = 20 + (y%2);
  const cf = guarded(g,g.pickCrossfire(x,y,g.closedSecs(om),1,ents),hp,turn,ship);
  return { ship, ents, cells, turn, cf };
}
function prior() {
  const ai = planner(true, ({vetoes})=>{rejected+=vetoes;});
  for (const x of [0,1,1,2]) {
    ai.decide(situation(x,g.ZONE_Y+2,1,5,'open'));
    ai.observeShot('overmind');
  }
  return ai;
}
function key(fan) {
  return fan.map(l=>[l.sec,l.d,JSON.stringify(l.hexes)].join(':')).sort().join('|');
}
function same(a,b) {
  return a.launch===b.launch && key(a.fan)===key(b.fan);
}
// Independently enumerate real movement options one die face at a time.
function clear(view, opts, fan, launch) {
  const rocket = {...view.ents[1], x:launch};
  return opts.some(o => !o.haz && o.fuel < view.ship.fuel &&
    !fan.some(l=>l.hexes.some(([x,y])=>x===o.x && y===o.y)) &&
    !g.rocketForecast(rocket,{x:o.x,y:o.y,alt:o.a},view.ents,cells).hit);
}
for (const config of ['open','shield','flight']) for (const hp of [1,2,3,4,5])
  for (let x=0;x<g.W;x++) for (let y=g.ZONE_Y;y<g.SPIRE_Y;y++) {
    const view = situation(x,y,(x+y+hp)%4,hp,config);
    const [om,m] = view.ents;
    const choices = fans(g,view,om);
    assert.equal(new Set(choices.map(key)).size,choices.length);
    if (hp===1) assert.equal(choices.length,1);
    const snapshot = JSON.stringify([view.ship,view.cf,view.ents]);
    const ai = prior(), start = performance.now();
    const pick = ai.decide(view);
    if (hp <= 3) timers.push(performance.now()-start);
    assert.equal(snapshot,JSON.stringify([view.ship,view.cf,view.ents]));
    const base = {fan:view.cf, launch:m.x};
    if (hp >= 4) assert(same(pick,base));
    if (!m.fresh) assert.equal(pick.launch,m.x);
    else assert(g.SPIRES.some((sx,i)=>!g.closedSecs(om).includes(i) && Math.abs(sx-pick.launch)===1));
    assert(pick.fan.every(l=>l.sec===pick.fan[0].sec && !g.closedSecs(om).includes(l.sec)));
    assert(hasExit(g,pick.fan,view.ship));
    assert(same(prior().decide(view),pick));
    if (!same(planner(false).decide(view),pick)) habits++;
    positions++;
    if (same(pick,base)) continue;
    changed++;
    for (let thrust=1;thrust<=6;thrust++) {
      const opts = sim.p2Options(view,thrust);
      if (clear(view,opts,base.fan,base.launch)) assert(clear(view,opts,pick.fan,pick.launch));
      escapes++;
    }
  }
assert(changed && habits && rejected);
// The Skiff's six-way ray and the fan use the same hex axes. Test every
// last-spire firing line with both ranges and no intervening missile.
const lanes = [0,0];
for (const sec of g.SPIRES.keys()) {
  const om = {id:1,type:'overmind',alive:true,hp:1,x:0,y:g.WALL_Y,
    down:[...g.SPIRES.keys()].filter(i=>i!==sec),shields:[]};
  const fan = g.crossLines(g.closedSecs(om),[om]);
  for (const [range,perk] of [null,{k:'overcharge'}].entries()) {
    for (let x=0;x<g.W;x++) for (let y=g.ZONE_Y;y<g.SPIRE_Y;y++) for (let alt=0;alt<4;alt++) {
      const view = {ship:{x,y,alt},cells,ents:[om],perk};
      if (!sim.p2Shot(view,x,y,alt)) continue;
      lanes[range]++;
      assert(fan.some(l=>l.hexes.some(([u,v])=>x===u && y===v)));
    }
  }
}
assert.deepEqual(lanes,[144,198]);
const base=run('guarded',24), moving=run('adaptive',24);
assert.deepEqual(base.phases[0],moving.phases[0]);
assert.deepEqual(moving,run('adaptive',24));
/* recorded at v0.54.2: the archive's missions predate the longer arena, the boss fights without dice and the Gatekeeper's stomp and walk, which change every seed's flight */
assert.equal(base.winBySeed,'010011110001111111000010');
timers.sort((a,b)=>a-b);
console.log({lanes,positions,changed,habits,rejected,escapes,smokeMissions:72,
  medianMs:timers[Math.floor(.5*timers.length)],p95Ms:timers[Math.floor(.95*timers.length)]});
