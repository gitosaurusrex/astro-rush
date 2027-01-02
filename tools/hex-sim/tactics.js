// Simulator-only C-T. Reuses the guarded C-R warning, damage and flight rules.
// node tools/hex-sim/tactics.js [guarded|board|adaptive] [mission count]
'use strict';
const sim = require('./sim.js');
const { study } = require('./refraction.js');
const { choose, fans, gaps, rate } = require('../../overmind.js');

// The study is about the fight before v0.51.0: a shield stopped the ray, and a shot needed 3+ to range 2, 4+ beyond.
const diceShot = (...a) => { const h = sim.p2Shot(...a); return !h || h.sh ? null : {...h, need:h.r <= 2 ? 3 : 4}; };

function planner(memory, report = () => {}, startAt = 3) {
  const g = sim.rules(), history = [];
  function bias({x,a},shot,ship) {
    let habit = 0;
    for (const h of history) {
      if (h.column === x) habit += .35;
      if (h.alt === a) habit += .15;
      if (h.direction === Math.sign(x-ship.x)) habit += .25;
      if (h.shot && h.shot === shot?.e.type) habit += .4;
    }
    return habit / Math.max(2,history.length);
  }
  let last, shot;
  return {
    observeShot(type) { if (memory) shot = type; },
    decide(view) {
      const {ship,turn} = view;
      if (memory && last) {
        history.push({ column:ship.x, alt:ship.alt, direction:Math.sign(ship.x-last.x), shot });
        if (history.length > 4) history.shift();
      }
      if (memory) { last = {x:ship.x}; shot = undefined; }
      // Simplified pilot automatically activates its bank on entry.
      const perk = view.bank ? { k:view.bank } : view.perk?.until > turn ? view.perk : null;
      return choose(g,{...view,perk},{options:sim.p2Options,shotAt:diceShot,
        bias:memory ? bias : null,report,startAt});
    }
  };
}

function run(mode,n,{startAt = 3, bySpire = false} = {}) {
  if (startAt !== 3 && !(startAt === 4 && mode === 'board')) throw Error('Start at three spires or use board mode at four');
  if (!['guarded','board','adaptive'].includes(mode)) throw Error('Expected guarded, board or adaptive');
  const decisions = Array.from({length:startAt},()=>({evaluated:0,candidates:0,vetoes:0,ties:0,changed:0,fan:0,rocket:0}));
  function report(d) {
    const row = decisions[d.hp-1];
    row.evaluated++; row.candidates+=d.candidates; row.vetoes+=d.vetoes; row.ties+=d.ties;
    if (d.fan || d.rocket) row.changed++;
    if (d.fan) row.fan++;
    if (d.rocket) row.rocket++;
  }
  const createPlanner = mode === 'guarded' ? null : () => planner(mode === 'adaptive',report,startAt);
  return { ...study('guarded',n,{createPlanner,bySpire}), variant:mode, decisions };
}
module.exports = { run, planner, fans, gaps, rate };
if (require.main === module) console.log(JSON.stringify(run(process.argv[2] || 'adaptive',Number(process.argv[3] || 2000)),null,2));
