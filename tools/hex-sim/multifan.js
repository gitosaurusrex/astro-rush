// Seeded mission comparison. Use "tuned" to test the optional difficulty pair.
// Pass "reflex" as the last argument to drive sim.js with the game's autopilot.
'use strict';
const sim = require('./sim');
const {create} = require('../../autopilot');
const n = Number(process.argv[2] || 2000), tuned = process.argv[3] === 'tuned';
const tune = tuned ? {firstRocketFlight:3, crossfireNeed:3} : {};
const reflex = process.argv[4] === 'reflex';
const phases = {};
let rolls = 0, overlaps = 0;
const observer = {
  turn(G) {
    const hp = G.ents.find(e => e.type === 'overmind').hp;
    const phase = phases[hp] ??= {warnings:0, reduced:0, multiple:0};
    const count = new Set(G.cf.map(l => l.sec)).size;
    phase.warnings++;
    if (hp <= 4 && count < hp) phase.reduced++;
    if (count > 1) phase.multiple++;
  },
  crossfire(G) {
    rolls++;
    const {x,y} = G.ship;
    const hits = G.cf.filter(l => l.hexes.some(([u,v]) => u===x && v===y));
    if (new Set(hits.map(l => l.sec)).size > 1) overlaps++;
  },
  arrival() {}, end() {}
};
// Reflex uses the normal banked canister and perk hooks from bench.js.
const counts = () => ({shield:0,fuel:0,perk:0});
const pk = reflex && require('./perks').hooks({kind:'charges'},{
  inst:[],drops:counts(),got:counts(),lostCan:counts(),bankLost:0,kept:0
},sim.rules().TUNE.startFuel);
const st = reflex
  ? sim.runP2Bot(n,create(sim.rules()),{level:0},tune,0,pk)
  : sim.runP2(n,tune,null,observer);
console.log(JSON.stringify({n,tuned,pilot:reflex?'reflex':'greedy',wins:st.wins,
  winPct:100*st.wins/n,losses:st.causes,mismatches:st.mismatch,
  ...(!reflex && {phases,rolls,overlaps})},null,2));
