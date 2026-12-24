// The dice-free boss fights: a playtest option (?debug only), off in the normal game. These are the parts of its rules
// that the game (index.html) and the bot (autopilot.js) must agree on. They only read public board state and never
// roll anything. The rules, the numbers and the evidence are in design/dice-free-bosses/README.md.
//
// The option's state is S.df, next to the rest of the mission, so checkpoints, replays, the bot and the debug view see it:
//   shields  starting shields on the Overmind (a playtest setting: 1 to 4)
//   rockets  homing rockets in flight at once (a playtest setting: 1 or 2)
//   gens     sector Pylons destroyed: each takes one starting shield, and with both down the first arena Pylon comes late
//   n        shields the Overmind holds now. It places them afresh on its own turn, before yours
//   py       the Overmind's Pylon, null until the fight starts: {at, t, next}. at: the spot it stands on (1 or 2; 0: none
//            standing). t: Overmind turns until its next shield, or until the next Pylon rises. next: the spot it will rise
//            on, known one turn ahead
//   kp       the Gatekeeper's Pylon, the same way (null until the Gatekeeper wakes, with its own shield up)
(function(root) {
'use strict';
const THRUST = 3;        // every turn in a boss fight
const EVERY = 3;         // turns a standing Pylon takes to add a shield
const FUEL = 2;          // fuel back from an arena Pylon

const create = ({shields=4, rockets=1, gens=0}={}) =>
  ({shields, rockets, gens, n:Math.max(0,shields-gens), py:null, kp:null});

// The Overmind shields every live spire but one, so there is always a spire to hit and no way to stall.
const cap = live => Math.max(0,live-1);

// Where a boss's Pylons rise, 'om' or 'gk': B59 and H59 on the board, or B32 and H32.
const spots = (g, boss) => { const y = boss === 'gk' ? g.ARENA_Y0+1 : g.ZONE_Y+2; return [[1,y],[g.W-2,y]] };
const clockOf = (df, boss) => boss === 'gk' ? df.kp : df.py;
const setClock = (df, boss, p) => { if (boss === 'gk') df.kp = p; else df.py = p };

// The fight opens. Returns the spot its first Pylon stands on, 0 for none yet. The counts are one high because the boss's
// first turn takes one off before you see a full round.
function open(g, df, boss, blocked) {
  const at = boss !== 'gk' && df.gens > 1 ? 0 : blocked(...spots(g,boss)[0]) ? 2 : 1;
  setClock(df,boss,{at,t:at ? EVERY+1 : EVERY,next:0});
  return at
}

// The spot farther from the Skiff. Something standing on it (the Skiff, a rocket) sends the Pylon to the other one;
// with both taken it waits (0). prefer is the spot already announced.
function pick(g, boss, ship, blocked, prefer) {
  const [a,b] = spots(g,boss), far = g.hexDist(ship.x,ship.y,...a) > g.hexDist(ship.x,ship.y,...b) ? 1 : 2;
  const first = prefer || far, free = at => !blocked(...spots(g,boss)[at-1]);
  return free(first) ? first : free(3-first) ? 3-first : 0
}

// One turn of a boss's Pylon clock. room: it can hold another shield. Returns what happened: 'shield' (one finished),
// 'full' (finished, but no room), 'rise' (stands on at now), 'next' (next is known) or null.
function clock(g, df, boss, ship, blocked, room) {
  const p = clockOf(df,boss);
  if (--p.t <= 0) {
    if (p.at) { p.t = EVERY; return room ? 'shield' : 'full' }
    p.at = pick(g,boss,ship,blocked,p.next);
    if (p.at) { p.t = EVERY; p.next = 0; return 'rise' }
    p.t = 1
  } else if (!p.at && p.t === 1) { p.next = pick(g,boss,ship,blocked,0) || 1; return 'next' }
  return null
}
// The Overmind's: a finished shield joins the ones it holds, and shields with no spire to guard are gone.
function tick(g, df, live, ship, blocked) {
  const what = clock(g,df,'om',ship,blocked,df.n < cap(live));
  if (what === 'shield') df.n++;
  df.n = Math.min(df.n,cap(live));
  return what
}

// A boss's Pylon is shot: the next one rises on its third turn from now, counting this one.
const shot = (df, boss) => setClock(df,boss,{at:0,t:EVERY,next:0});

// How good your shots at a boss are, judged by both of them the same way: a shot you have from where you stopped, then
// every move that ends on one. Whole numbers (6, 3 or 2 for a move of 1, 2 or 3 thrust), so the game and the bot settle
// ties alike.
const threat = (now, costs) => costs.reduce((v,c) => v+6/c, now ? 360 : 0);

// The Gatekeeper slides one hex every turn, to the side that leaves you the worse shot. It never holds: with the Skiff on
// the rail beside it (taken: the Skiff's column there, or null) it slides past, so it can't be pinned in a corner.
// see(x): {now, costs} with the Gatekeeper at column x. Ties go to the side nearer the middle, then left.
function slide(g, x, taken, see) {
  let best = x, low = Infinity, mid = 0;
  for (const d of [-1,1]) {
    const nx = x+d === taken ? x+2*d : x+d;
    if (nx < 0 || nx >= g.W) continue;
    const {now,costs} = see(nx), v = threat(now,costs), m = Math.abs(nx-(g.W>>1));
    if (v < low || (v === low && m < mid)) { low = v; mid = m; best = nx }
  }
  return best
}

// The Gatekeeper's beams for its next turn, once it has slid to column x. Its own fan of three, then a second fan from the
// relay, a crystal on its rail that stops over the column the Skiff stopped in (relay: true; none when that is column x).
// The relay's rail hex is on its straight beam. Once the Gatekeeper is down to BOUNCE hits, a diagonal that ends on a side
// column turns back into the arena, like the Overmind's edge mirrors: direct counts the hexes before the turn. A beam that
// would leave the Skiff no safe hex, staying or one thrust away, is left out. Only a hex it can fly to counts: not one
// behind a wall (the sealed wall is right behind the rail) or a force field, or with a piece on it.
const BOUNCE = 2;
function beams(g, hp, x, ship, ents, cells) {
  const cut = l => { const c = g.cfLive(l,ents); return {...l,full:l.full || l.hexes,hexes:c.hexes,stop:c.stop} };
  const open = ([a,b,alt]) => cells[b][a].w <= alt && !(cells[b][a].f >> alt & 1) && !ents.some(e => e.alive && e.x === a && e.y === b);
  const exits = [[ship.x,ship.y],...g.stepsFrom(ship.x,ship.y,ship.alt,true).filter(open)];
  // full: past a Pylon that stops the beam today, since shooting it before you move lets the beam run on
  const clear = ls => exits.some(([a,b]) => !ls.some(l => (l.full || l.hexes).some(([u,v]) => u === a && v === b)));
  let all = g.pickLance(x,ship.x,ship.y,ents);
  const turnBack = fan => {
    if (hp > BOUNCE) return;
    for (const l of fan) {
      const [u,v] = l.hexes.at(-1) || [], d = u === 0 && l.d === 'SW' ? 'SE' : u === g.W-1 && l.d === 'SE' ? 'SW' : null;
      if (l.stop || !d || !all.includes(l)) continue;
      const more = g.hexLine(u,v,d,g.W).filter(([,y]) => y >= g.ARENA_Y0);
      if (!more.length) continue;
      const full = l.hexes.concat(more), next = all.map(q => q === l ? cut({...l,direct:l.hexes.length,full,hexes:full}) : q);
      if (clear(next)) all = next
    }
  };
  turnBack(all.slice());
  if (ship.x === x) return all;
  const straightFirst = (a, b) => (b.d === 'S')-(a.d === 'S'), second = g.pickLance(ship.x,ship.x,ship.y,ents).sort(straightFirst)
    .map(l => { if (l.d !== 'S') return {...l,relay:true}; const full = [[ship.x,g.KEEP_Y]].concat(l.full); return cut({...l,relay:true,full,hexes:full}) });
  for (const l of second) if (clear(all.concat(l))) all = all.concat(l);
  turnBack(second);
  return all
}

// Which live spires to shield: the set that leaves you the fewest and dearest shots. now: the spires you can hit from
// where you are, whatever covers them. reach: one entry for each move you could make next turn, {cost, secs}.
function guard(live, n, now, reach) {
  n = Math.max(0,Math.min(n,live.length));
  const bare = (secs, shut) => secs.some(sec => !shut.includes(sec));
  const sets = [[]];
  for (const sec of live) for (const set of sets.slice()) if (set.length < n) sets.push(set.concat(sec));
  let best = [], low = Infinity;
  for (const shut of sets) {
    if (shut.length !== n) continue;
    const v = threat(bare(now,shut),reach.filter(o => bare(o.secs,shut)).map(o => o.cost));
    if (v < low) { low = v; best = shut }
  }
  return best
}

const api = {THRUST,EVERY,FUEL,create,cap,spots,clockOf,open,clock,tick,shot,slide,beams,guard};
if (typeof module === 'object' && module.exports) module.exports = api;
else root.DiceFree = api;
})(globalThis);
