// Exhaustive open-board checks for the actual warning policy used in the browser.
'use strict';
const assert = require('node:assert/strict');
const sim = require('../hex-sim/sim');
const g = sim.rules();
const all = g.SPIRES.map((_,i)=>i);
let cases=0, trimmed=0, shielded=0, overlaps=0, maxMirrors=0;
for (let mask=1;mask<31;mask++) {
  const down=all.filter(i=>!(mask>>i&1)), live=all.filter(i=>mask>>i&1);
  const hp=live.length, om={hp,down,shields:live.slice(1,3)};
  for(let y=g.ZONE_Y;y<=g.MAXROW;y++) for(let x=0;x<g.W;x++)
  for(let alt=0;alt<4;alt++) for(const turn of [0,1]) {
    const s={x,y,alt};
    const fan=g.planVolley(s,om,[],turn);
    const sources=[...new Set(fan.map(l=>l.sec))];
    assert(sources.length);
    assert.deepEqual(fan,g.planVolley(s,{...om,shields:[]},[],turn));
    if(sources.length<hp)trimmed++;
    if(sources.some(i=>om.shields.includes(i)))shielded++;
    const red=new Map();
    for(const i of sources){
      assert(live.includes(i));
      const rays=fan.filter(l=>l.sec===i);
      assert.deepEqual(rays.map(l=>l.d),g.crossLines(down,[]).filter(l=>l.sec===i).map(l=>l.d));
      assert(rays.filter(l=>l.direct).length<=(hp===4?0:hp===3?1:2));
      for(const l of rays)for(const [u,v] of l.hexes){
        const k=v*g.W+u;
        if(!red.has(k))red.set(k,new Set());
        red.get(k).add(i);
      }
    }
    maxMirrors=Math.max(maxMirrors,fan.filter(l=>l.direct).length);
    if([...red.values()].some(set=>set.size>1))overlaps++;
    const legal=[[x,y],...g.stepsFrom(x,y,alt,true)];
    assert(legal.some(([u,v])=>!red.has(v*g.W+u)),JSON.stringify({mask,x,y,alt,turn}));
    cases++;
  }
}
assert.equal(cases,12960);
assert(trimmed&&shielded&&overlaps&&maxMirrors===4);

// Force all six dice on a three-source overlap, then destroy E. The remaining
// two fans still cover E61. Neither a hit nor a miss consumes a second die.
let rolls=0;
for(const alt of [0,1,2,3]) for(let die=1;die<=6;die++) for(const cancel of [false,true]){
  const om={type:'overmind',id:1,alive:true,hp:3,down:[1,3],shields:[]};
  const s={x:4,y:g.ZONE_Y+4,alt,hull:4};
  const cf=g.planVolley({...s,y:g.ZONE_Y+2},om,[om],0);
  const G={ship:s,turn:1,ents:[om],cf,radar:{},log:{},nextId:2,R:()=>.99};
  if(cancel)sim.p2Fire(G,{shots:0,hits:0},{e:om,sec:2,need:3});
  assert.deepEqual(G.cf,cf.filter(l=>!cancel||l.sec!==2));
  const hits=G.cf.filter(l=>l.hexes.some(([u,v])=>u===s.x&&v===s.y));
  assert.equal(new Set(hits.map(l=>l.sec)).size,cancel?2:3);
  const before=rolls;
  G.observer={crossfire(){rolls++}};
  G.R=()=>(die-.5)/6;
  sim.p2Enemy(G);
  assert.equal(rolls-before,1);
  assert.equal(4-s.hull,+(die>=g.TUNE.crossfireNeed+(alt===3?1:0)));
}
console.log({cases,trimmed,shielded,overlaps,maxMirrors,rolls});
