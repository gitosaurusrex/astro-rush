// The boss fights' rules (the Gatekeeper and the Overmind), which have no dice. These are the parts that the game
// (index.html), the bot (autopilot.js) and the simulator must agree on. They only read public board state and never roll
// anything. The rules, the numbers and the evidence are in design/diceless-bosses/README.md and design/gatekeeper-fight/README.md.
//
// The fights' state is S.df, next to the rest of the mission, so checkpoints, replays, the bot and the debug view see it:
//   shields  starting shields on the Overmind (TUNE.wallShields)
//   rockets  homing rockets in flight at once (TUNE.liveRockets)
//   gens     sector Pylons destroyed: each takes one starting shield, and with both down the first arena Pylon comes late
//   n        shields the Overmind holds now. It places them afresh on its own turn, before yours
//   py       the Overmind's Pylon, null until the fight starts: {at, t, next}. at: the spot it stands on (1 or 2; 0: none
//            standing). t: Overmind turns until its next shield, or until the next Pylon rises. next: the spot it will rise
//            on, known one turn ahead
//   kp       the Gatekeeper's Pylon, the same way (null until the Gatekeeper wakes, with its own shield up)
//   mark     1: the Gatekeeper also stomps the hex you stopped on. 0: only its three lines (a playtest setting, &mark=0)
//
// The Gatekeeper's fight (v0.54.0, design/gatekeeper-fight/README.md) also keeps, on the mission:
//   gems     on the Gatekeeper itself: the red crystals it has left, out of GEMS. hp is always how many that is
//   S.lance  what it will stomp at the end of your turn, warned in red: its three lines, and the hex you stopped on ({at:true})
//   S.posts  the plasma flares burning now, [{x, y, t}]. t: how many more of your turns they burn
(function(root) {
'use strict';
const THRUST = 3;        // every turn in a boss fight
const EVERY = 3;         // turns a standing Pylon takes to add a shield
const GK_EVERY = 1;      // the same for the Gatekeeper's: its shield is back every turn
const FUEL = 2;          // fuel back from an arena Pylon

const create = ({shields=4, rockets=1, gens=0, mark=1}={}) =>
  ({shields, rockets, gens, n:Math.max(0,shields-gens), py:null, kp:null, mark});
// turns a boss's standing Pylon takes to add a shield
const shieldTurns = (df, boss) => boss === 'gk' ? GK_EVERY : EVERY;
// The Gatekeeper's Pylon is its shield: up again every turn while one stands, gone the moment it falls.
const guarded = df => !!(df.kp && df.kp.at);

// The Overmind shields every live spire but one, so there is always a spire to hit and no way to stall.
const cap = live => Math.max(0,live-1);

// Where a boss's Pylons rise, 'om' or 'gk': B60 and H60 on the board, or B32 and H32.
const spots = (g, boss) => { const y = boss === 'gk' ? g.ARENA_Y0+1 : g.ZONE_Y+2; return [[1,y],[g.W-2,y]] };
const clockOf = (df, boss) => boss === 'gk' ? df.kp : df.py;
const setClock = (df, boss, p) => { if (boss === 'gk') df.kp = p; else df.py = p };

// The fight opens. Returns the spot its first Pylon stands on, 0 for none yet. The counts are one high because the boss's
// first turn takes one off before you see a full round.
function open(g, df, boss, blocked) {
  const at = boss !== 'gk' && df.gens > 1 ? 0 : blocked(...spots(g,boss)[0]) ? 2 : 1;
  setClock(df,boss,{at,t:!at ? EVERY : boss === 'gk' ? GK_EVERY : EVERY+1,next:0});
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
    if (p.at) { p.t = shieldTurns(df,boss); return room ? 'shield' : 'full' }
    p.at = pick(g,boss,ship,blocked,p.next);
    if (p.at) { p.t = shieldTurns(df,boss); p.next = 0; return 'rise' }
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
// The Gatekeeper's own stomp destroys it. The clock ticks right after, so the wait is as long as if you shot it next turn.
const trodden = (df, boss) => setClock(df,boss,{at:0,t:EVERY+1,next:0});

// How good your shots at a boss are, judged by both of them the same way: a shot you have from where you stopped, then every move that ends on one. Whole
// numbers (6, 3 or 2 for a move of 1, 2 or 3 thrust), so the game and the bot settle ties alike.
const threat = (now, costs) => costs.reduce((v,c) => v+6/c, now ? 360 : 0);

// ---- the Gatekeeper ----
// Its three red crystals, one at the head of each line it stomps. Each can only be hit along its own line: fire N, straight up the column, for the middle one; NE, up its down-left line, for the left; NW for the right. All three destroyed: it falls.
const GEMS = ['SW','S','SE'], GEM_AT = {N:'S',NE:'SW',NW:'SE'};
const gemsOf = k => k.gems || GEMS.slice(0,k.hp);
const BURN = 2;          // your turns its plasma flares burn for
const FLARE = 3;         // once they settle they reach up to here: ALT 3 flies over them. The eruption itself hits every altitude
const GEM_LOW = 1;       // the lowest altitude that hits it: at ALT 0 your ray passes between its legs
// Does this step go into a settled flare? Onto its hex, or down into it from above. Not while you stay in it.
const sears = (from, to, lit) => to.alt < FLARE && (from.x !== to.x || from.y !== to.y || from.alt >= FLARE) && lit(to.x,to.y);

// Its stomp: the warned lines erupt into plasma flares, and flares whose time is up fall (before the new ones erupt,
// even on the same hex). Returns the flares that burn now, those that fell, and the Pylon a line ran into, if any: that stomp destroys it.
function erupt(df, lines, posts) {
  const now = new Map(), fell = [];
  for (const p of posts) if (p.t > 1) now.set(p.x+','+p.y,{...p,t:p.t-1}); else fell.push(p);
  for (const l of lines) for (const [x,y] of l.hexes) { const q = now.get(x+','+y); now.set(x+','+y,{x,y,t:Math.max(BURN,q ? q.t : 0)}) }
  const hit = lines.find(l => l.stop && l.stop.type === 'gen');
  return {posts:[...now.values()], fell, pylon:hit ? hit.stop : null}
}

// The columns it may stop on. Once a wound leaves it only one of its side crystals, it stays EDGE columns clear of the arena's
// side that crystal points at, so its line is always long enough to use. Returns [lowest, highest].
const EDGE = 3;
function limits(g, gems) {
  const l = gems.includes('SW'), r = gems.includes('SE');
  return [l && !r ? EDGE : 0, r && !l ? g.W-1-EDGE : g.W-1]
}
// Its walk: n hexes along the rail from column x, setting off dir (-1 left, 1 right) and turning back at the limits. It
// never lands on the Skiff: a walk that would end there goes one hex further, over it. Returns the columns it passes, in
// order, and the one it stops on.
function walk(g, x, dir, n, ship, [lo,hi] = [0,g.W-1]) {
  const path = [], step = () => { if (x+dir < lo || x+dir > hi) dir = x < lo ? 1 : x > hi ? -1 : -dir; x += dir; path.push(x) };
  for (; n > 0; n--) step();
  if (ship && ship.y === g.KEEP_Y && ship.x === x) step();
  return {path,x}
}

// Which way it walks: it rolled how far before your turn, and it answers the hex you stop on by setting off the way that
// leaves you the worse shot. It also keeps its next stomp off its own Pylon when it can. ways: its walk to the left and to
// the right, each {x, ...}. see(x): {now, costs, trod} with it standing at column x, where trod says a line from there
// runs into its Pylon. Ties go to the one that ends nearer the middle, then left.
const AVOID = 400;
function stride(g, ways, see) {
  let best = null, low = Infinity, mid = 0;
  for (const w of ways) {
    const {now,costs,trod} = see(w.x), v = threat(now,costs)+(trod ? AVOID : 0), m = Math.abs(w.x-(g.W>>1));
    if (v < low || (v === low && m < mid)) { low = v; mid = m; best = w }
  }
  return best
}

// What it will stomp next, once it stands on column x. Its three lines, whatever crystals it has left (its legs never fall, so
// destroying a crystal only cancels that line for the turn), each running to the arena's edge or to its own Pylon. And a mark,
// {at:true}: the hex you stopped on, so standing still is never free. aim: where it thinks the Skiff
// stopped, if that isn't where it is (Ghost signal).
// There is always a way out: a hex off all of it that two thrust reach (or staying put), without flying into a flare. If
// there is none, lines are held back (the mark first, if it alone shuts you in). Only a hex you can fly to counts: not one
// behind a wall (the sealed wall is right behind the rail) or a force field, or with a piece on it.
const AWAY = 2;
function stomps(g, x, ship, ents, cells, posts, aim, own1 = 1) {
  const alt = ship.alt, inside = y => y >= g.ARENA_Y0 && y <= g.KEEP_Y, standing = (a,b) => ents.some(e => e.alive && e.x === a && e.y === b);
  const open = ([a,b]) => cells[b][a].w <= alt && !(cells[b][a].f >> alt & 1) && !standing(a,b) && (alt >= FLARE || !posts.some(p => p.x === a && p.y === b));
  const near = (a,b) => g.stepsFrom(a,b,alt,true), exits = [[ship.x,ship.y]], seen = new Set([ship.x+','+ship.y]);
  for (let n = 0, from = 0; n < AWAY; n++) {
    const to = exits.length;
    for (; from < to; from++) for (const h of near(...exits[from])) if (!seen.has(h[0]+','+h[1]) && open(h)) { seen.add(h[0]+','+h[1]); exits.push(h) }
  }
  // full: past a Pylon that stops the line today, since shooting it before you move lets the line run on
  const clear = ls => exits.some(([a,b]) => !ls.some(l => (l.full || l.hexes).some(([u,v]) => u === a && v === b)));
  const on = aim || ship, mark = hs => {
    const hexes = hs.filter(([a,b]) => inside(b) && !(a === x && b === g.KEEP_Y) && !ents.some(e => e.alive && e.type === 'gen' && e.x === a && e.y === b)).map(([a,b]) => [a,b]);
    return hexes.length ? [{d:'at',at:true,x,hexes,full:hexes}] : []
  };
  const lines = g.lanceLines(x,ents);
  let own = own1 && inside(on.y) ? mark([[on.x,on.y]]) : [];
  if (!clear(own)) own = [];
  const all = () => lines.concat(own);
  while (lines.length && !clear(all())) {
    const i = lines.findIndex(l => clear(all().filter(q => q !== l)));
    lines.splice(i < 0 ? lines.length-1 : i,1)
  }
  return all()
}

// The hexes of one of the Overmind's warned beams that hit a Skiff at this altitude: at ALT 3 the reflected part of a beam
// passes beneath it. The way out (overmind.js) doesn't count on that: it holds at every altitude without it.
const CLEAR = 3;
const strikes = (l, alt) => alt < CLEAR || !l.direct ? l.hexes : l.hexes.slice(0,l.direct);

// Ghost signal in a boss fight: the boss aims at the hex and altitude the Skiff started its turn on. was: that place, ship:
// where it is now, same: whether a row is in the same fight. Null when it aims at the Skiff itself.
const fooled = (was, ship, same) => was && same(was.y) && (was.x !== ship.x || was.y !== ship.y || was.alt !== ship.alt) ? was : null;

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

const api = {THRUST,EVERY,FUEL,create,cap,shieldTurns,guarded,spots,clockOf,open,clock,tick,shot,trodden,GEMS,GEM_AT,gemsOf,BURN,FLARE,GEM_LOW,sears,erupt,EDGE,limits,walk,stride,stomps,CLEAR,strikes,fooled,guard};
if (typeof module === 'object' && module.exports) module.exports = api;
else root.DiceFree = api;
})(globalThis);
