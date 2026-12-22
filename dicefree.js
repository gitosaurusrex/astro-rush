// The dice-free boss fights: a playtest option (?debug only), off in the normal game. These are the parts of its rules
// that the game (index.html) and the bot (autopilot.js) must agree on. They only read public board state and never
// roll anything. The rules, the numbers and the evidence are in design/dice-free-bosses/README.md.
//
// The option's state is S.df, next to the rest of the mission, so checkpoints, replays, the bot and the debug view see it:
//   shields  starting shields on the Overmind (a playtest setting: 1 or 2)
//   rockets  homing rockets in flight at once (a playtest setting: 1 or 2)
//   gens     sector Pylons destroyed: each takes one starting shield, and with both down the first arena Pylon comes late
//   n        shields the Overmind holds now. It places them afresh on its own turn, before yours
//   py       the Overmind's Pylon, null until the fight starts: {at, t, next}. at: the spot it stands on (1 or 2; 0: none
//            standing). t: Overmind turns until its next shield, or until the next Pylon rises. next: the spot it will rise
//            on, known one turn ahead
//   kt       the Gatekeeper's Pylon: enemy turns until its next shield (null until the Gatekeeper wakes)
(function(root) {
'use strict';
const THRUST = 3;        // every turn in a boss fight
const EVERY = 3;         // turns a standing Pylon takes to add a shield
const MAX = 3;           // shields the Overmind can hold, however many spires still stand
const FUEL = 2;          // fuel back from an arena Pylon

const create = ({shields=1, rockets=1, gens=0}={}) =>
  ({shields, rockets, gens, n:Math.max(0,shields-gens), py:null, kt:null});

// Where the Overmind's Pylons rise: B59 and H59 on the board.
const spots = g => [[1,g.ZONE_Y+2],[g.W-2,g.ZONE_Y+2]];

// The fight opens. The counts are one high because the Overmind's first turn takes one off before you see a full round.
function open(df) {
  df.py = df.gens > 1 ? {at:0,t:EVERY,next:0} : {at:1,t:EVERY+1,next:0};
  return df.py.at
}

// The spot farther from the Skiff. Something standing on it (the Skiff, a rocket) sends the Pylon to the other one;
// with both taken it waits (0). prefer is the spot already announced.
function pick(g, ship, blocked, prefer) {
  const [a,b] = spots(g), far = g.hexDist(ship.x,ship.y,...a) > g.hexDist(ship.x,ship.y,...b) ? 1 : 2;
  const first = prefer || far, free = at => !blocked(...spots(g)[at-1]);
  return free(first) ? first : free(3-first) ? 3-first : 0
}

// One Overmind turn of the Pylon clock. Returns what happened: 'shield' (one added), 'full' (nowhere to put another),
// 'rise' (stands on df.py.at now), 'next' (df.py.next is known) or null.
function tick(g, df, live, ship, blocked) {
  const p = df.py, cap = Math.min(MAX,live);
  let what = null;
  if (--p.t <= 0) {
    if (p.at) {
      what = df.n < cap ? 'shield' : 'full';
      df.n++; p.t = EVERY
    } else {
      p.at = pick(g,ship,blocked,p.next);
      if (p.at) { what = 'rise'; p.t = EVERY; p.next = 0 } else p.t = 1
    }
  } else if (!p.at && p.t === 1) { p.next = pick(g,ship,blocked,0) || 1; what = 'next' }
  df.n = Math.min(df.n,cap);
  return what
}

// The Overmind's Pylon is shot: the next one rises on the third Overmind turn from now, counting this one.
const shot = df => { df.py = {at:0,t:EVERY,next:0} };

// Which live spires to shield: the set that leaves you the fewest and dearest shots. now: the spires you can hit from
// where you are, whatever covers them. reach: one entry for each move you could make next turn, {cost, secs}.
function guard(live, n, now, reach) {
  n = Math.max(0,Math.min(n,live.length));
  const open = (secs, shut) => secs.some(sec => !shut.includes(sec));
  const sets = [[]];
  for (const sec of live) for (const set of sets.slice()) if (set.length < n) sets.push(set.concat(sec));
  let best = [], low = Infinity;
  for (const shut of sets) {
    if (shut.length !== n) continue;
    // Whole numbers (6, 3 or 2 for a move of 1, 2 or 3 thrust), so the game and the bot settle ties alike.
    let v = open(now,shut) ? 360 : 0;
    for (const o of reach) if (open(o.secs,shut)) v += 6/o.cost;
    if (v < low) { low = v; best = shut }
  }
  return best
}

const api = {THRUST,EVERY,MAX,FUEL,create,spots,open,pick,tick,shot,guard};
if (typeof module === 'object' && module.exports) module.exports = api;
else root.DiceFree = api;
})(globalThis);
