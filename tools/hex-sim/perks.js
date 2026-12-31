'use strict';
// Salvage and perk timing on top of sim.js's greedy bot (2026-12-13, v0.37.0).
// sim.js leaves salvage out; this plugs in hooks (setPK) that add the game's salvage: a d20 drop roll per Dart, ray turret,
// scanner dish or ion tower kill (SALVAGE odds, pity and the low bonus), at most 2 canisters out, each lasting 2 moves,
// collected by flying through; supplies when low, else one of five perks. The bot steers through canisters
// (pathValue) and fires as usual, so Overcharge's range and Targeting lock's +1 apply through sim.js's own rules.
// Usage: node perks.js [runs] [modes]   modes, comma-separated (default turns3,charges):
//   turns3   v0.36: 3 turns, every turn counts (the pickup turn too)       turns5  5 turns
//   charges  v0.37.0: Overcharge and Targeting lock 3 shots, Cold burn 3 thrust rolls, Ghost signal 3 turns that
//            turrets or ion towers fire at you, Deflector until it absorbs a hit
//   chance   3 turns, counting only turns it could matter (a shot lined up, a gun firing at you)
//   bank     every perk banked, then 3 turns from Use (the bot's Use habit is crude)
//   never    perks never run out (the upper limit)
// "Did nothing" per perk: Overcharge never fired at 3+ hexes (where it changes the roll or reach), Targeting lock never
// fired, Deflector absorbed nothing, Ghost signal never had a turret or ion tower fire at you, Cold burn never rolled.
const SIM = require('./sim.js');
const BASE = { fighter: 20, turret: 20, radar: 30, flak: 35 }, PERKS = ['overcharge', 'lock', 'deflector', 'coldburn', 'ghost'];
const CHARGES = { overcharge: 3, lock: 3, deflector: 1, coldburn: 3, ghost: 3 };
const MODES = {
  turns3: ['v0.36: 3 turns, every turn counts', { kind: 'turns', n: 3 }],
  turns5: ['5 turns, every turn counts', { kind: 'turns', n: 5 }],
  charges: ['v0.37.0: charges (3 shots, 3 rolls, 3 gun turns, Deflector until hit)', { kind: 'charges' }],
  chance: ['3 turns, counting only turns it could matter', { kind: 'chance', n: 3 }],
  bank: ['Every perk banked, 3 turns from Use', { kind: 'bank', n: 3 }],
  never: ['Perks never run out (upper limit)', { kind: 'turns', n: 1e9 }]
};
function hooks(mode, stats, startFuel) {
  const rec = (G, why) => { const p = G.perk; if (p) stats.inst.push({ k: p.k, src: p.src, why, turns: p.turns, shots: p.shots, far: p.far, guns: p.guns, abs: p.abs, rolls: p.rolls, firstAvail: p.firstAvail }); };
  const start = (G, k, src) => {
    if (G.perk) rec(G, 'replaced');
    const left = mode.kind === 'charges' ? CHARGES[k] : mode.n;
    G.perk = { k, src, left, turns: 0, shots: 0, far: 0, guns: 0, abs: 0, rolls: 0, t0: G.turn, firstAvail: null, f: {} };
  };
  const PK = {
    turnStart(G) {
      const s = G.ship; if (!G.bank) return;
      const b = G.bank.k, zone = SIM.p2zone(s.y) || SIM.inArena(G, s.y); let go;
      // the Gatekeeper's perk keeps sim.js's habit (the Overmind's zone, or a Deflector at 1 shield), without cutting a running perk short
      if (G.bank.keeper) go = !G.perk && (SIM.p2zone(s.y) || (b === 'deflector' && s.hull <= 1));
      else if (G.perk) go = false;
      else if (zone || b === 'coldburn') go = true;
      else if (b === 'deflector') go = s.hull <= 2;
      else if (b === 'ghost') go = G.ents.some(e => e.alive && (e.type === 'turret' || e.type === 'flak') && e.y >= s.y - 2 && e.y - s.y <= 3);
      else go = !!SIM.p2Shot(G, s.x, s.y, s.alt);
      if (go) { const src = G.bank.keeper ? 'keeper' : 'salv'; G.bank = null; G.banksUsed = (G.banksUsed || 0) + 1; start(G, b, src); }
    },
    // the autopilot's Use: start the banked perk now (sim.js p2TurnBot; the greedy bot's habit is turnStart's)
    useBank(G) { if (!G.bank) return; const b = G.bank, src = b.keeper ? 'keeper' : 'salv'; G.bank = null; G.banksUsed = (G.banksUsed || 0) + 1; start(G, b.k, src); },
    avail(G, any) { const p = G.perk; if (p && any) { p.f.avail = true; if (p.firstAvail == null) p.firstAvail = G.turn - p.t0; } },
    shot(G, sh) { const p = G.perk; if (!p) return; p.shots++; p.f.shot = true; if (sh.r >= 3) p.far++; },
    use(G, what, e) { const p = G.perk; if (!p) return; if (what === 'roll') { p.rolls++; p.f.roll = true; } else if (what === 'gun' && (e.type === 'turret' || e.type === 'flak')) { p.guns++; p.f.gun = true; } else if (what === 'fooled') { p.guns++; p.f.gun = true; } else if (what === 'absorb') p.abs++; },
    end(G, why) { rec(G, why); G.perk = null; },
    drop(G, e) {
      if (BASE[e.type] == null) return; const s = G.ship;
      if (G.salv.length >= 2 || G.salv.some(c => c.x === e.x && c.y === e.y)) return;
      const low = s.hull <= 1 || s.fuel <= 4, chance = Math.min(100, BASE[e.type] + (low ? 15 : 0) + G.pity * 10), need = 21 - Math.round(chance / 5);
      if (need > 1 && 1 + Math.floor(G.R() * 20) < need) { G.pity++; return; }
      G.pity = 0; let kind = 'perk', perk = null;
      if (low) kind = s.hull / 4 <= s.fuel / startFuel ? 'shield' : 'fuel'; else perk = PERKS[Math.floor(G.R() * 5)];
      const c = { x: e.x, y: e.y, kind, perk, born: G.turn, left: 2 }; G.salv.push(c); stats.drops[kind]++;
      if (s.x === c.x && s.y === c.y) PK.collect(G, c);
    },
    collect(G, c) {
      const s = G.ship; G.salv = G.salv.filter(q => q !== c); stats.got[c.kind]++;
      if (c.kind === 'shield') s.hull = Math.min(4, s.hull + 1);
      else if (c.kind === 'fuel') s.fuel = Math.max(s.fuel, Math.min(startFuel, s.fuel + 3));
      else if (c.bank) G.bank = { k: c.perk, keeper: true };   // the Gatekeeper's canister (runP2Bot's G.keeperCan)
      else if (mode.kind === 'bank') { if (G.bank) stats.bankLost++; G.bank = { k: c.perk, keeper: false }; }
      else start(G, c.perk, 'salv');
    },
    collectAt(G, x, y) {
      const c = G.salv.find(q => q.x === x && q.y === y); if (!c) return;
      // a second perk while one runs: the game asks Keep or Activate now; Keep leaves the canister (G.choosePerk, else activate)
      if (c.kind === 'perk' && !c.bank && G.perk && G.perk.k !== c.perk && G.choosePerk && !G.choosePerk(G, c.perk)) { stats.kept = (stats.kept || 0) + 1; return; }
      PK.collect(G, c);
    },
    pathValue(G, o, hullW, fuelW) {
      let v = 0; const s = G.ship;
      for (const c of G.salv) if (o.path.some(([x, y]) => x === c.x && y === c.y && !(x === s.x && y === s.y))) v += c.kind === 'shield' ? (s.hull < 4 ? hullW : 0) : c.kind === 'fuel' ? fuelW * 3 : 0.6;
      return v;
    },
    tick(G) {   // end of the enemy turn: canisters age a move, the perk counts down by its mode's rule
      for (const c of [...G.salv]) { if (c.born >= G.turn) continue; if (--c.left <= 0) { G.salv = G.salv.filter(q => q !== c); stats.lostCan[c.kind]++; } }
      const p = G.perk; if (!p) return; p.turns++; const f = p.f; p.f = {};
      let dec = true;
      if (mode.kind === 'charges' || mode.kind === 'chance') {
        if (p.k === 'deflector') dec = false;
        else if (p.k === 'coldburn') dec = !!f.roll;
        else if (p.k === 'ghost') dec = !!f.gun;
        else dec = mode.kind === 'charges' ? !!f.shot : !!f.avail;
      }
      if (dec && --p.left <= 0) PK.end(G, 'ran out');
    },
    missionEnd(G) { if (G.perk) PK.end(G, G.won ? 'won' : 'lost'); }
  };
  return PK;
}
const pct = (a, b) => b ? (100 * a / b).toFixed(0) + '%' : '-';
const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2) : '-';
const did = i => i.k === 'overcharge' ? i.far : i.k === 'lock' ? i.shots : i.k === 'deflector' ? i.abs : i.k === 'ghost' ? i.guns : i.rolls;
function runMode(key, n) {
  const [name, mode] = MODES[key], G0 = SIM.p2New(1, { rerolls: 0 });
  const stats = { inst: [], drops: { shield: 0, fuel: 0, perk: 0 }, got: { shield: 0, fuel: 0, perk: 0 }, lostCan: { shield: 0, fuel: 0, perk: 0 }, bankLost: 0 };
  SIM.setPK(hooks(mode, stats, G0.ship.fuel));
  const st = SIM.runP2(n), rep = SIM.report(name, st); SIM.setPK(null);
  const salv = stats.inst.filter(i => i.src === 'salv'), per = x => (x / n).toFixed(2);
  const byPerk = {}; for (const k of PERKS) { const L = salv.filter(i => i.k === k); byPerk[k] = { picked: L.length, didNothing: pct(L.filter(i => !did(i)).length, L.length), turnsActive: avg(L.map(i => i.turns)), usesEach: avg(L.map(did)) }; }
  const fire = salv.filter(i => i.k === 'overcharge' || i.k === 'lock'), first = {}; for (const i of fire) { const k = i.firstAvail == null ? 'never' : i.firstAvail >= 3 ? '3+' : 'turn ' + (i.firstAvail + 1); first[k] = (first[k] || 0) + 1; }
  return { name, win: rep.win, avgHullOnWin: rep.avgHullOnWin, losses: rep.losses, perksPerMission: per(salv.length), canistersDropped: Object.fromEntries(Object.entries(stats.drops).map(([k, v]) => [k, per(v)])), collected: Object.fromEntries(Object.entries(stats.got).map(([k, v]) => [k, per(v)])),
    perksThatDidNothing: pct(salv.filter(i => !did(i)).length, salv.length), byPerk, firstTargetForFiringPerks: Object.fromEntries(Object.entries(first).sort().map(([k, v]) => [k, pct(v, fire.length)])), banksUsedPerMission: per(st.banksUsed), gatekeeperKills: pct(st.keeperKills, n) };
}
module.exports = { runMode, MODES, CHARGES, hooks };
if (require.main === module) {
  const n = +process.argv[2] || 2000, keys = (process.argv[3] || 'turns3,charges').split(',');
  console.log(JSON.stringify(keys.map(k => runMode(k, n)), null, 1));
}
