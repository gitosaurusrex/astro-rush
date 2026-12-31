// Shared by the browser and the seeded encounter studies. The inputs are public
// board state and movement/shot queries. No access to dice, player inputs or saves.
(function(root) {
'use strict';
// Turn on the last side-column hex and continue toward the rear. An outer
// spire has no outward branch. Never invent a beam that missed the board.
function refract(g, fan, hp, turn, ship, guard = false) {
  if (hp > 3) return fan;
  const candidates = [];
  for (const l of fan) {
    if (l.stop || !l.hexes.length) continue;
    const [x, y] = l.hexes.at(-1);
    const d = x === 0 && l.d === 'SW' ? 'SE' : x === g.W - 1 && l.d === 'SE' ? 'SW' : null;
    if (!d) continue;
    const extra = g.hexLine(x, y, d, g.W).filter(([, row]) => row >= g.ZONE_Y);
    if (extra.length) candidates.push({ l, extra });
  }
  // Prefer the longer return. Break centre-spire ties by turn parity, without consuming dice.
  if (turn % 2) candidates.reverse();
  candidates.sort((a, b) => b.extra.length - a.extra.length);
  const withReturns = chosen => fan.map(l => {
    const c = chosen.find(c => c.l === l);
    if (!c) return l;
    const full = l.hexes.concat(c.extra);
    return { ...l, direct: l.hexes.length, full, hexes: full };
  });
  const desired = withReturns(candidates.slice(0, hp === 3 ? 1 : 2));
  if (!guard || hasExit(g, desired, ship)) return desired;
  // Decide at warning time, with no knowledge of the next die. Keep as
  // many reflections as possible. Only guarantee an exit from the fan.
  for (const candidate of candidates) {
    const single = withReturns([candidate]);
    if (hasExit(g, single, ship)) return single;
  }
  return fan;
}

function hasExit(g, fan, {x,y,alt}) {
  const destinations = [[x,y], ...g.stepsFrom(x,y,alt,true)];
  return destinations.some(([a,b]) => !fan.some(l => l.hexes.some(([u,v]) => a === u && b === v)));
}

function guarded(g, fan, hp, turn, ship) {
  return refract(g, fan, hp, turn, ship, true);
}

// Rank direct fans before adding mirrors. Never re-plan after the warning:
// the only change before resolution is removing a destroyed source.
// A shielded spire can fire too (at five spires only since v0.51.0; shielded:false is the rule before that, for old studies).
// aim: where it takes the Skiff to be (Ghost signal makes that its last hex). The way out is always the Skiff's own.
function volley(g, ship, om, ents, turn, {mirrors=true,multi=true,shielded=true}={}, aim=ship) {
  if (!multi || om.hp > 4 || !g.TUNE.crossfireFan) {
    const base = g.pickCrossfire(aim.x,aim.y,shielded ? om.down || [] : g.closedSecs(om),g.TUNE.crossfireLines,ents);
    return mirrors && g.TUNE.crossfireFan ? guarded(g,base,om.hp,turn,ship) : base;
  }
  const lines = g.crossLines(om.down || [],ents);
  const groups = [];
  for (const [sec,x] of g.SPIRES.entries()) {
    const base = lines.filter(l => l.sec === sec);
    if (!base.length) continue;
    let distance = Infinity;
    for (const l of base) for (const [u,v] of l.hexes)
      distance = Math.min(distance,g.hexDist(u,v,aim.x,aim.y));
    groups.push({base, distance, dx:Math.abs(x-aim.x), sec});
  }
  groups.sort((a,b) => a.distance-b.distance || a.dx-b.dx || a.sec-b.sec);
  // The seeded study guards each source first. This also allows a two-mirror
  // source to keep one useful reflection instead of losing both.
  const fans = groups.map(({base}) => mirrors ? guarded(g,base,om.hp,turn,ship) : base);
  while (fans.length > 1 && !hasExit(g,fans.flat(),ship)) {
    const i = fans.length-1;
    if (fans[i].some(l => l.direct)) fans[i] = groups[i].base;
    else fans.pop();
  }
  return fans.flat();
}

// pickCrossfire sorts by proximity, crossLines by direction. Ignore ordering.
const signature = fan => fan.map(l => l.sec + l.d + ':' + l.hexes.length).sort().join('/');
const spire = shot => shot?.e.type === 'overmind';
const chance = shot => shot ? (7 - shot.need) / 6 : 0;

// Preserve the ordinary warning first for deterministic ties. The single-return
// phase may use either rail. In the last phase keep all eligible returns unless
// the C-R guard needs to suppress one.
function fans(g, view, om) {
  const { ship, ents, cf, turn } = view;
  const lines = g.crossLines(g.closedSecs(om), ents);
  const choices = new Map([[signature(cf), cf]]);
  for (const sec of new Set(lines.map(l => l.sec))) {
    const base = lines.filter(l => l.sec === sec);
    const standard = view.mirrors === false ? base : guarded(g, base, om.hp, turn, ship);
    choices.set(signature(standard), standard);
    if (view.mirrors === false || om.hp !== 3) continue;
    const both = refract(g, base, 2, turn);
    for (const line of both) if (line.direct) {
      const single = base.map(l => l.d === line.d ? line : l);
      if (hasExit(g, single, ship)) choices.set(signature(single), single);
    }
  }
  return [...choices.values()];
}

// Only a stationary new rocket can be assigned a launch gap. Its altitude
// has already been rolled. Existing rockets remain entirely on autopilot.
function gaps(g, om, m) {
  const columns = new Set([m?.x]);
  if (m?.fresh) g.SPIRES.forEach((x,i) => {
    if (!g.closedSecs(om).includes(i)) for (const col of [x-1,x+1])
      if (col >= 0 && col < g.W) columns.add(col);
  });
  return [...columns];
}

function reactions(g, view, m, launch, moves, shotAt, bias) {
  const ship = view.ship;
  const rocket = m && { ...m, x:launch };
  const state = { ...view, ents:view.ents.map(e => e === m ? rocket : e) };
  const before = shotAt(state,ship.x,ship.y,ship.alt);
  return moves.map(o => {
    const {x,y,a} = o;
    const after = shotAt(state,x,y,a);
    const shot = (before?.v || 0) > (after?.v || 0) ? before : after;
    const attack = spire(shot);
    const contact = rocket && g.rocketForecast(rocket,{x,y,alt:a},state.ents,state.cells).hit;
    return { cell:y*g.W+x, cost:o.cost, fuel:o.fuel, contact, shot, attack,
      fanChance:1, habit:bias ? bias(o,shot,ship) : 0 };
  });
}

// Evaluate the player's best response for each possible next thrust, never
// the actual die. Losing a safe attack matters more than painting empty tiles.
function rate(fan, replies, hp, bonus, width, limit) {
  const red = new Set(fan.flatMap(l => l.hexes.map(([x,y]) => y*width+x)));
  const best = Array(limit+1).fill(-Infinity), danger = Array(limit+1).fill(0);
  let firstClear = Infinity, firstFanExit = Infinity, firstSafeShot = Infinity;
  for (const r of replies) {
    const beam = red.has(r.cell);
    if (!beam) firstFanExit = Math.min(firstFanExit,r.cost);
    if (!beam && !r.contact) {
      firstClear = Math.min(firstClear,r.cost);
      if (r.attack) firstSafeShot = Math.min(firstSafeShot,r.cost);
    }
    // A successful shot can cancel the fan, intercept a rocket or end the fight.
    const hit = chance(r.shot);
    const finish = r.attack && hp === 1;
    const cancel = r.attack && r.shot.sec === fan[0].sec;
    const intercept = r.shot?.e.type === 'missile';
    const risk = (beam ? r.fanChance * (cancel ? 1-hit : 1) : 0)
      + (r.contact ? 4/6 * (intercept || finish ? 1-hit : 1) : 0);
    const value = (r.attack ? 10*hit : intercept ? 1 : 0) - 3*risk - .35*r.fuel + r.habit;
    if (value > best[r.cost]) {
      best[r.cost] = value;
      danger[r.cost] = 3*risk + .2*(r.fuel-1) + (r.attack ? 0 : 1);
    }
  }
  let score = 0, index = 0;
  for (let thrust=1;thrust<=6;thrust++) {
    if (best[thrust] > best[index]) index = thrust;
    // At four or three spires use predicted risk as a tiebreaker. At two or one,
    // increase its weight relative to denying clean shots.
    const roll = Math.min(limit,thrust+bonus);
    if (bonus && best[roll] > best[index]) index = roll;
    if (firstSafeShot > roll) score += 4;
    score += danger[index] * (hp <= 2 ? 1 : .15);
  }
  return { score, clear:Math.max(1,firstClear), exit:Math.max(1,firstFanExit) };
}

function choose(g, view, {options,shotAt,bias,report,startAt=4,extraThrust=false}) {
  const {ship,ents,cf,perk} = view;
  const om = ents.find(e => e.type === 'overmind');
  const m = ents.find(e => e.alive && e.type === 'missile');
  const original = { fan:cf, launch:m?.x };
  if (om.hp > startAt) return original;
  const choices = fans(g,view,om), launches = gaps(g,om,m);
  if (choices.length * launches.length === 1 || ship.fuel <= 1) return original;
  const limit = extraThrust && perk?.k === 'coldburn' ? 7 : 6;
  const moves = options(view,limit).filter(o => !o.haz && o.fuel < ship.fuel);
  let base, winner = original, top = -Infinity, vetoes = 0, ties = 0;
  for (const launch of launches) {
    const replies = reactions(g,view,m,launch,moves,shotAt,bias);
    for (const fan of choices) {
      const rank = rate(fan,replies,om.hp,+(perk?.k === 'coldburn'),g.W,limit);
      base ??= rank;
      // Never make a simultaneous escape require a higher roll than C-R
      // would require from this same position. Do not create a fan trap.
      if (rank.clear > base.clear || rank.exit > base.exit) { vetoes++; continue; }
      if (rank !== base && rank.score === base.score) ties++;
      if (rank.score > top) { top = rank.score; winner = {fan,launch}; }
    }
  }
  report?.({ hp:om.hp, candidates:choices.length*launches.length, vetoes, ties,
    fan:signature(winner.fan) !== signature(cf), rocket:winner.launch !== m?.x });
  return winner;
}

const api = {volley,refract,guarded,hasExit,choose,fans,gaps,rate};
if (typeof module === 'object' && module.exports) module.exports = api;
else root.Overmind = api;
})(globalThis);
