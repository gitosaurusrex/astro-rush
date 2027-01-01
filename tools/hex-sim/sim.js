// Astro Rush playability simulator: today's square rules vs the hex + thrust overhaul (OVERMIND's shield wall).
// Usage: node sim.js [runs]   (node sim.js [runs] p2 runs only the Phase 2 variant; loop compares the Somersault)
// 'Phase 1' variant (v0.16.0): hex board at parity. It loads the game's own level generator, hex helpers, Dart and
// rocket steps from the repo's index.html (set ASTRO_INDEX to point elsewhere), and plays today's rules on hexes:
// 1-3 forward hex steps with altitude ±1, hover/sidestep in the vault, and the old core-altitude boss (before OVERMIND).
// It reproduces out-phase1.json only with ASTRO_INDEX pointing at the v0.16.0 index.html; against later versions its
// layouts carry Pylons and OVERMIND's wall, so its numbers drift.
// The autopilot (../../autopilot.js) plays these rules through p2TurnBot/runP2Bot: bench.js measures it against the
// greedy bot here, fit.js refits its value estimate. See docs/autopilot.md.
'use strict';
const W = 9, L = 36;
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const B = a => a.reduce((m, v) => m | 1 << v, 0);
const SPEC = { keeper: { hp: 3, h: 3 }, fighter: { hp: 1, air: 1 }, missile: { hp: 1, air: 1 }, turret: { hp: 1, h: 1 }, fuel: { hp: 1, h: 1 }, radar: { hp: 1, h: 1 }, flak: { hp: 2, h: 2 }, repair: { hp: 1, h: 1 }, gen: { hp: 2, h: 1 }, overmind: { hp: 3, h: 3 } };

// ---------- geometry ----------
const SQ = {
  dist: (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)),
};
const NB = { even: { N: [0, 1], S: [0, -1], NE: [1, 0], SE: [1, -1], NW: [-1, 0], SW: [-1, -1] }, odd: { N: [0, 1], S: [0, -1], NE: [1, 1], SE: [1, 0], NW: [-1, 1], SW: [-1, 0] } };
const hstep = (x, y, d) => { const v = NB[x & 1 ? 'odd' : 'even'][d]; return [x + v[0], y + v[1]]; };
const cube = (x, y) => { const z = y - (x - (x & 1)) / 2; return [x, -x - z, z]; };
const HX = { dist: (a, b) => { const p = cube(a.x, a.y), q = cube(b.x, b.y); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])); } };
const DIR6 = ['N', 'S', 'NE', 'SE', 'NW', 'SW'], FWD = ['N', 'NE', 'NW'];

// ---------- layout ----------
function blank() { const c = []; for (let y = 0; y < L; y++) { const r = []; for (let x = 0; x < W; x++) r.push({ w: 0, f: 0 }); c.push(r); } return c; }
function makeLayout(seed, level, hex, stats) {
  const R = rng(seed), ri = n => Math.floor(R() * n);
  const cells = blank();
  const g1 = 2 + ri(3);
  for (let x = 0; x < W; x++) { const c = cells[8][x]; if (x >= g1 && x < g1 + 3) c.f = B([2, 3]); else { c.w = 3; c.f = B([3]); } }
  const left = R() < .5;
  for (let x = 0; x < W; x++) { const c = cells[18][x]; const gap = left ? x < 2 : x > 6; if (gap) c.f = B([0, 3]); else { c.w = 2; c.f = B([3]); } }
  const open = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = ri(i + 1); [open[i], open[j]] = [open[j], open[i]]; }
  for (let x = 0; x < W; x++) { const c = cells[28][x]; if (x >= 3 && x <= 5) c.f = B([0, 1, 2, 3].filter(a => a !== open[x - 3])); else { c.w = 3; c.f = B([3]); } }
  const ents = []; let id = 1;
  const add = o => { o.id = id++; o.hp = SPEC[o.type].hp; o.alive = true; ents.push(o); return o; };
  const D = hex ? HX : SQ;
  // one sector, optionally with its own seed and a no-trap check
  const sector = (z, y0, y1, n, rr, occ) => {
    const r2 = n2 => Math.floor(rr() * n2);
    const out = [];
    const put = (type, a, b, extra) => { for (let t = 0; t < 400; t++) { const x = r2(W), y = a + r2(b - a + 1), k = x + ',' + y; if (occ.has(k)) continue; occ.add(k); const o = { type, x, y, ...extra }; out.push(o); return o; } };
    put('radar', y0 + 3, y1, { zone: z });
    for (let i = 0; i < n.k; i++) put('flak', y0 + 1, y1, { zone: z });
    for (let i = 0; i < n.t; i++) put('turret', y0, y1, { zone: z });
    put('repair', y0, y1, { zone: z });
    for (let i = 0; i < n.f; i++) put('fuel', y0, y1, { zone: z });
    if (hex) put('gen', y0 + 1, y1 - 1, { zone: z });
    return out;
  };
  const trap = (list, y0, y1) => { // a hex covered by both a turret and an ion tower
    const t = list.filter(e => e.type === 'turret'), k = list.filter(e => e.type === 'flak');
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = 0; x < W; x++) { const p = { x, y };
      const nt = t.filter(e => D.dist(e, p) <= 2).length, nk = k.filter(e => D.dist(e, p) <= 2).length;
      if (stats.strictTrap ? (nt && nk) : Math.min(nt, nk) >= 2) return true; }
    return false;
  };
  const darts = 4 + Math.min(3, level - 1);
  const occ = new Set();
  for (let i = 0; i < darts; i++) { for (let t = 0; t < 400; t++) { const x = ri(W), y = 3 + ri(5), k = x + ',' + y; if (occ.has(k)) continue; occ.add(k); add({ type: 'fighter', x, y, alt: ri(4) }); break; } }
  const secs = [['A', 10, 17, { t: 3 + (level >= 3), k: 1, f: 3 }], ['B', 20, 27, { t: 4 + (level >= 2), k: 2, f: 3 }]];
  for (const [z, y0, y1, n] of secs) {
    if (hex && stats.noTrap) {
      for (let att = 0; att < 200; att++) {
        const occ2 = new Set(occ), list = sector(z, y0, y1, n, rng(seed * 31 + z.charCodeAt(0) * 977 + att * 7919), occ2);
        if (!trap(list, y0, y1) || att === 199) { if (att) stats.rerolls += att; list.forEach(o => { occ.add(o.x + ',' + o.y); add(o); }); break; }
      }
    } else sector(z, y0, y1, n, R, occ).forEach(add);
  }
  if (hex) {
    add({ type: 'turret', x: 0, y: 30, zone: 'C' }); add({ type: 'turret', x: 8, y: 30, zone: 'C' });
    add({ type: 'gen', x: 1, y: 31, zone: 'C' });
    add({ type: 'overmind', x: 0, y: 34 }); // the wall: rows 34-35, all columns
  } else {
    add({ type: 'turret', x: 0, y: 30, zone: 'C' }); add({ type: 'turret', x: 8, y: 30, zone: 'C' });
    add({ type: 'overmind', x: 3, y: 32, core: 1 });
  }
  return { cells, ents, nextId: id };
}

// ---------- game ----------
const SECTIONS = [[0, 1], [2, 3], [4], [5, 6], [7, 8]];
let GAME = null;
const DiceFree = require('../../dicefree.js');
function game() {
  if (GAME) return GAME;
  const fs = require('fs'), path = require('path');
  const src = fs.readFileSync(process.env.ASTRO_INDEX || path.join(__dirname, '..', '..', 'index.html'), 'utf8');
  const code = src.slice(src.indexOf('const VERSION='), src.indexOf('/* ================= three.js scene'));
  GAME = new Function('window', 'document', 'localStorage', 'matchMedia', 'addEventListener', 'THREE', 'Overmind', 'DiceFree', code + ';return {altitudeVolley:typeof altitudeVolley==="function"?altitudeVolley:null,planVolley:typeof planVolley==="function"?planVolley:null,rocketLimit:typeof rocketLimit==="undefined"?()=>3:rocketLimit,rocketForecast:typeof rocketForecast==="undefined"?null:rocketForecast,makeLayout,fwdTargets,fwdPath,dartStep,dartFires,nextDart,dartPath,hexToward,rocketStep:typeof rocketStep==="undefined"?null:rocketStep,hexStep,passed,genStats:()=>genStats,TUNE,crossLines,pickCrossfire,cfLive:typeof cfLive==="undefined"?null:cfLive,stepsFrom,hexLine,hexDist,gunNeed,secOf,SPEC,hy,ZONE_Y,WALL_Y,MAXROW,SECTIONS,SPIRES,SPIRE_Y,spireOf,closedSecs,liveSecs,OUTER_Y,INNER_Y,OM_WAKE_Y,ROCKET_Y,FIGHT_START:typeof FIGHT_START==="undefined"?null:FIGHT_START,ARENA_Y0:typeof ARENA_Y0==="undefined"?null:ARENA_Y0,KEEP_Y:typeof KEEP_Y==="undefined"?null:KEEP_Y,KEEP_WAKE:typeof KEEP_WAKE==="undefined"?null:KEEP_WAKE,keeperWalk,keeperWays,strideOf,lanceLines,armClip:typeof armClip==="undefined"?null:armClip,W,L,SALVAGE,SEAL_W:typeof SEAL_W==="undefined"?null:SEAL_W};')({}, {}, {}, () => ({ matches: false }), () => {}, { Color: class {} },require('../../overmind.js'),DiceFree);
  GAME.DiceFree = DiceFree;  // THREE: the logic slice builds a few colours (v0.33.1)
  // the Somersault's thrust is defined further down the page, with the UI code
  const lc = /const LOOP_COST=(\d+)/.exec(src); if (lc) GAME.LOOP_COST = +lc[1];
  return GAME;
}
function newGame(seed, hex, opt, stats) {
  let lay;
  if (opt.p1) { const g = game(), before = g.genStats().rerolls; const b0 = before.space + before.A + before.B; lay = g.makeLayout(seed, 1); const r = g.genStats().rerolls; stats.rerolls += r.space + r.A + r.B - b0; }
  else lay = makeLayout(seed, 1, hex, stats);
  return { p1: !!opt.p1, wall: hex && !opt.p1, hex, opt, R: rng(seed ^ 0x9e3779b9), cells: lay.cells, ents: lay.ents, nextId: lay.nextId, ship: { x: 4, y: 0, alt: 2, hull: 4, fuel: 16 }, radar: {}, shields: [0, 2, 4], gensDown: 0, turn: 0, log: {} };
}
const d6 = G => 1 + Math.floor(G.R() * 6);
const D_ = G => G.hex ? HX : SQ;
const covers = (G, e, x, y) => e.type === 'overmind' ? (G.wall ? y >= 34 : (x >= e.x && x < e.x + 3 && y >= e.y && y < e.y + 3)) : (e.x === x && e.y === y);
const blocksAlt = (e, a) => SPEC[e.type].air ? e.alt === a : a < SPEC[e.type].h;
const at = (G, x, y) => G.ents.filter(e => e.alive && covers(G, e, x, y));
const isAir = e => !!SPEC[e.type].air;
const overmindOf = G => G.ents.find(e => e.type === 'overmind');
const inVault = (G, y) => y >= 29;
const shieldCols = G => { const s = new Set(); const n = Math.max(0, 3 - G.gensDown); G.shields.slice(0, n).forEach(i => SECTIONS[i].forEach(c => s.add(c))); return s; };
const maxRow = G => G.wall ? 32 : 31;

function gunNeed(G, e, a) {
  const r = G.radar[e.zone] ? 1 : 0;
  if (e.type === 'turret') { const n = 4 + a + r; return n <= 6 ? n : 0; }
  if (e.type === 'flak' && a >= 1) { const n = (a === 1 ? 5 : 4) + r; return n <= 6 ? n : 0; }
  return 0;
}
const pHit = n => n ? (7 - n) / 6 : 0;

// lines of OVERMIND crossfire (hex) for current shield state and ship position
function crossfire(G, sx) {
  const sc = shieldCols(G), open = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(c => !sc.has(c));
  const ports = open.slice().sort((a, b) => Math.abs(a - sx) - Math.abs(b - sx)).slice(0, G.opt.wallLines || 3);
  const set = new Set();
  for (const c of ports) for (const d of ['SW', 'SE']) { let p = [c, 33]; for (let i = 0; i < 12; i++) { p = hstep(p[0], p[1], d); if (p[0] < 0 || p[0] >= W || p[1] < 27) break; set.add(p[0] + ',' + p[1]); } }
  return set;
}

// expected damage at a spot (for the bot) and the real threat list (for the enemy phase)
function threats(G, x, y, a) {
  const out = [], D = D_(G);
  for (const e of G.ents) { if (!e.alive || (e.type !== 'turret' && e.type !== 'flak')) continue; if (D.dist(e, { x, y }) <= 2) { const n = gunNeed(G, e, a); if (n) out.push({ e, need: n }); } }
  return out;
}
function expDamage(G, x, y, a) {
  let d = 0;
  for (const t of threats(G, x, y, a)) d += pHit(t.need);
  for (const f of G.ents) { if (!f.alive || f.type !== 'fighter') continue; const dy = f.y - y; if (dy > 0 && dy <= 5 && Math.abs(f.x - x) <= 2 && Math.abs(f.alt - a) <= 1) d += 0.25; }
  const wd = overmindOf(G);
  if (wd && wd.alive) {
    if (G.wall && y >= 29) { const cf = crossfire(G, x); if (cf.has(x + ',' + y)) d += pHit(a === 3 ? 5 : 4) * 0.6; }
    if (!G.wall && y === 31 && x >= 2 && x <= 6) d += pHit(5);
    if (y >= 27) d += 0.2 * G.ents.filter(e => e.alive && e.type === 'missile').length;
  }
  return d;
}

// ray from (x,y,a) along a direction (square: N only). Returns {e,r,need} or null
function ray(G, x, y, a, dir) {
  const R = 4; let p = [x, y];
  for (let r = 1; r <= R; r++) {
    p = G.hex ? hstep(p[0], p[1], dir) : [p[0], p[1] + 1];
    const [cx, cy] = p; if (cx < 0 || cx >= W || cy < 0 || cy >= L) return null;
    const c = G.cells[cy][cx];
    if (G.wall && cy === 33 && shieldCols(G).has(cx)) return { shield: true };
    if (c.w > a) return null;
    const es = at(G, cx, cy).filter(e => blocksAlt(e, a));
    if (es.length) { const e = es[0]; if (e.type === 'overmind') { if (G.wall) { if (shieldCols(G).has(cx)) return { shield: true }; } else if (e.core !== a) return { armor: true }; }
      return { e, r, need: r <= 2 ? 3 : 4 }; }
    if (c.f >> a & 1) return null;
  }
  return null;
}
function targetValue(G, e) {
  const s = G.ship;
  switch (e.type) {
    case 'overmind': return 12; case 'gen': return 5;
    case 'fuel': return s.fuel <= 6 ? 6 : s.fuel <= 10 ? 3 : 1;
    case 'repair': return s.hull < 4 ? (s.hull <= 2 ? 6 : 3) : 0.5;
    case 'turret': case 'flak': return 2; case 'radar': return 1.5; case 'fighter': return 1.5; case 'missile': return 2;
  } return 0;
}
function bestShot(G, x, y, a) {
  const dirs = G.hex && inVault(G, y) && G.opt.allRange ? DIR6 : ['N'];
  let best = null;
  for (const d of dirs) { const h = ray(G, x, y, a, d); if (!h || !h.e) continue; const v = targetValue(G, h.e) * pHit(h.need); if (!best || v > best.v) best = { ...h, v, d }; }
  return best;
}

// ---------- move options ----------
const passable = (G, x, y, a) => { if (x < 0 || x >= W || y < 0 || y > maxRow(G)) return false; const c = G.cells[y][x]; if (c.w > a) return false; if (at(G, x, y).some(e => !isAir(e) && blocksAlt(e, a))) return false; return true; };
function hexOptions(G, thrust) {
  const s = G.ship, out = new Map();
  const startK = s.x + ',' + s.y + ',' + s.alt;
  // state: x,y,a,cost,zaps,rams,climb
  let frontier = [{ x: s.x, y: s.y, a: s.alt, cost: 0, zap: 0, ram: 0, climb: 0, path: [] }];
  const seen = new Map([[startK, { zap: 0, ram: 0, climb: 0 }]]);
  out.set(startK, frontier[0]);
  for (let step = 0; step < thrust; step++) {
    const next = [];
    for (const st of frontier) {
      const moves = [];
      const dirs = inVault(G, st.y) && G.opt.allRange ? DIR6 : FWD;
      for (const d of dirs) { const [nx, ny] = hstep(st.x, st.y, d); moves.push([nx, ny, st.a]); }
      if (st.a < 3) moves.push([st.x, st.y, st.a + 1]); if (st.a > 0) moves.push([st.x, st.y, st.a - 1]);
      for (const [nx, ny, na] of moves) {
        if (!passable(G, nx, ny, na)) continue;
        const moved = nx !== st.x || ny !== st.y;
        let zap = st.zap, ram = st.ram;
        if (moved) { if (G.cells[ny][nx].f >> na & 1) zap++; if (at(G, nx, ny).some(e => isAir(e) && e.alt === na)) ram++; }
        else { if (G.cells[ny][nx].f >> na & 1) zap++; }
        const climb = st.climb + (na > st.a ? 1 : 0);
        const k = nx + ',' + ny + ',' + na, pr = seen.get(k);
        const bad = zap * 3 + ram * 2 + climb * 0.3;
        if (pr && pr.zap * 3 + pr.ram * 2 + pr.climb * 0.3 <= bad) continue;
        const ns = { x: nx, y: ny, a: na, cost: st.cost + 1, zap, ram, climb, path: st.path.concat([[nx, ny, na]]) };
        seen.set(k, { zap, ram, climb }); out.set(k, ns); next.push(ns);
      }
    }
    frontier = next;
  }
  return [...out.values()].map(o => ({ ...o, fuel: 1 + o.climb }));
}
// Phase 1: today's move on hexes (altitude ±1, then 1-3 forward hex steps; hover or sidestep SW/SE in the vault)
function p1Options(G) {
  const s = G.ship, o = [], g = game();
  const tg = g.fwdTargets(s.x, s.y, 3);
  if (s.y >= 29) { tg.unshift({ x: s.x, y: s.y, f: 0 }); for (const d of ['SW', 'SE']) { const [tx, ty] = g.hexStep(s.x, s.y, d); if (tx >= 0 && tx < W && ty >= 29) tg.push({ x: tx, y: ty, f: 0 }); } }
  for (let a = Math.max(0, s.alt - 1); a <= Math.min(3, s.alt + 1); a++)
    for (const t of tg) {
      if (t.y > maxRow(G)) continue;
      const raw = t.f === 0 ? (t.x === s.x && t.y === s.y ? [] : [[t.x, t.y]]) : g.fwdPath(s.x, s.y, t.x, t.y);
      const path = raw.map(([x, y]) => [x, y, a]);
      let ok = true, zap = 0, ram = 0;
      for (const [px, py] of path) { if (!passable(G, px, py, a)) { ok = false; break; } if (G.cells[py][px].f >> a & 1) zap++; if (at(G, px, py).some(e => isAir(e) && e.alt === a)) ram++; }
      if (!ok) continue;
      o.push({ x: t.x, y: t.y, a, path, zap, ram, fuel: 1 + (a > s.alt ? 1 : 0) + (t.f === 3 ? 1 : 0), climb: a > s.alt ? 1 : 0 });
    }
  return o;
}
function sqOptions(G) {
  const s = G.ship, o = [];
  const minF = s.y >= 29 ? 0 : 1;
  for (let a = Math.max(0, s.alt - 1); a <= Math.min(3, s.alt + 1); a++)
    for (let f = minF; f <= 3; f++) {
      const ty = s.y + f; if (ty > maxRow(G)) continue; const m = f === 0 ? 1 : f;
      for (let dx = -m; dx <= m; dx++) {
        const tx = s.x + dx; if (tx < 0 || tx >= W) continue;
        const path = []; let x = s.x, y = s.y; const n = Math.max(ty - s.y, Math.abs(tx - s.x));
        for (let i = 0; i < n; i++) { if (y < ty) y++; if (x !== tx) x += Math.sign(tx - x); path.push([x, y, a]); }
        let ok = true, zap = 0, ram = 0;
        for (const [px, py] of path) { if (!passable(G, px, py, a)) { ok = false; break; } if (G.cells[py][px].f >> a & 1) zap++; if (at(G, px, py).some(e => isAir(e) && e.alt === a)) ram++; }
        if (!ok) continue;
        o.push({ x: tx, y: ty, a, path, zap, ram, fuel: 1 + (a > s.alt ? 1 : 0) + (f === 3 ? 1 : 0), climb: a > s.alt ? 1 : 0 });
      }
    }
  return o;
}

// ---------- bot ----------
function gateTerm(G, o) {
  // steer toward the next wall's passable spot when it is close ahead
  for (const wr of G.p2 ? [game().OUTER_Y, game().INNER_Y, game().ZONE_Y - 1] : [8, 18, 28]) {
    if (o.y >= wr || wr - o.y > 6) continue;
    if (G.cells[wr].some(c => c.seal)) continue; // v0.28.0: the sealed wall opens when the Gatekeeper falls
    let best = 99;
    for (let x = 0; x < W; x++) for (let a = 0; a < 4; a++) { const c = G.cells[wr][x]; if (c.w > a || (c.f >> a & 1)) continue; const d = Math.abs(x - o.x) + Math.abs(a - o.a) * (G.hex && !G.p1 ? 0.4 : 1.6); if (d < best) best = d; }
    return -best * 1.2 * (7 - (wr - o.y)) / 4;
  }
  return 0;
}
function vaultTerm(G, o) {
  if (!inVault(G, o.y)) return 0;
  const wd = overmindOf(G); if (!wd || !wd.alive) return 0;
  // prefer spots from which an open OVERMIND section / core is in line
  if (G.wall) { const sc = shieldCols(G); let best = 9; for (let x = 0; x < W; x++) if (!sc.has(x)) best = Math.min(best, Math.abs(x - o.x)); return -best * 0.4 - Math.max(0, 30 - o.y) * 0.3; }
  return -(Math.abs(o.x - 4) * 0.3) - Math.abs(o.a - wd.core) * 0.3;
}
function score(G, o) {
  const s = G.ship;
  const hullW = s.hull <= 1 ? 4.5 : s.hull === 2 ? 3 : 2.2;
  const fuelW = s.fuel <= 4 ? 1.5 : s.fuel <= 8 ? 0.8 : 0.35;
  let v = 0;
  const fy = (x, y) => G.p1 ? y + (x & 1) * 0.5 : y; // Phase 1: odd columns sit half a row forward
  v += inVault(G, s.y) ? 0 : (fy(o.x, o.y) - fy(s.x, s.y)) * 0.75;
  if (!inVault(G, s.y) && o.y > maxRow(G) - 3) v += 0.3;
  v -= expDamage(G, o.x, o.y, o.a) * hullW;
  v -= (o.zap * 1.0 + o.ram * 1.0) * hullW;
  v -= o.fuel * fuelW;
  const sh = bestShot(G, o.x, o.y, o.a); if (sh) v += sh.v;
  if (s.fuel <= 12 || s.hull < 3) for (const e of G.ents) { if (!e.alive || (e.type !== 'fuel' && e.type !== 'repair')) continue; const dy = e.y - o.y; if (dy < 1 || dy > 6) continue; const want = e.type === 'fuel' ? (s.fuel <= 6 ? 2.2 : 1.2) : (s.hull <= 2 ? 1.8 : 0.8); v += want * Math.max(0, 1 - Math.abs(e.x - o.x) / 3) * (o.a === 0 ? 1 : o.a === 1 ? 0.6 : 0.3); }
  for (const m of G.ents) if (m.alive && m.type === 'missile' && D_(G).dist(m, o) <= 3) v -= 0.5 * hullW * (Math.abs(m.alt - o.a) <= 2 ? 1 : 0.5);
  v += gateTerm(G, o) + vaultTerm(G, o);
  return v;
}

// ---------- turn ----------
// the Deflector absorbs enemy hits: a Dart ramming you counts, a piece you fly into (G.myRam) or a force field doesn't (as the game)
function dmg(G, n, src) { if (G.perk && G.perk.k === 'deflector' && src !== 'forcefield' && !(src === 'ram' && (G.myRam || !PK))) { if (PK) { PK.use(G, 'absorb'); PK.end(G, 'absorbed'); } else G.perk = null; G.absorbed = (G.absorbed || 0) + 1; return; } G.ship.hull -= n; G.log[src] = (G.log[src] || 0) + n; if (G.ship.hull <= 0 && !G.cause) G.cause = src; }
function killE(G, e) {
  e.alive = false; const s = G.ship;
  if (e.type === 'fuel') s.fuel = Math.min(16, s.fuel + 4);
  if (e.type === 'repair') s.hull = Math.min(4, s.hull + 1);
  if (e.type === 'radar') G.radar[e.zone] = true;
  if (e.type === 'gen') G.gensDown++;
}
const stepTo = (a, b) => a + Math.sign(b - a);
function hexToward(x, y, tx, ty, dirs) { let best = [x, y], bd = HX.dist({ x, y }, { x: tx, y: ty }); for (const d of dirs) { const [nx, ny] = hstep(x, y, d); if (nx < 0 || nx >= W) continue; const dd = HX.dist({ x: nx, y: ny }, { x: tx, y: ty }); if (dd < bd) { bd = dd; best = [nx, ny]; } } return best; }

function playTurn(G, st) {
  const s = G.ship; G.turn++;
  // move
  let opts, roll = 0;
  if (G.p1) opts = p1Options(G);
  else if (G.hex) { roll = G.opt.die(G); opts = hexOptions(G, roll); }
  else opts = sqOptions(G);
  if (!opts.length) { st.stuck++; G.cause = G.cause || 'stuck'; s.hull = 0; return; }
  let best = null, bs = -1e9; for (const o of opts) { const v = score(G, o); if (v > bs) { bs = v; best = o; } }
  const eD = expDamage(G, best.x, best.y, best.a) + best.zap + best.ram;
  if (G.hex && !G.p1 && roll === 1) { st.ones++; if (eD >= 0.5) st.badOnes++; }
  if (eD >= 1) st.grimTurns++;
  st.turns++;
  s.fuel -= best.fuel; st.fuelBurn += best.fuel;
  for (const [px, py, pa] of best.path) {
    s.x = px; s.y = py; s.alt = pa;
    const air = at(G, px, py).find(e => isAir(e) && e.alt === pa); if (air) { dmg(G, 1, 'ram'); air.alive = false; }
    if (G.cells[py][px].f >> pa & 1) dmg(G, 1, 'forcefield');
    if (s.hull <= 0) return;
  }
  s.x = best.x; s.y = best.y; s.alt = best.a;
  if (s.fuel <= 0) { G.cause = 'fuel'; s.hull = 0; return; }
  // fire
  const sh = bestShot(G, s.x, s.y, s.alt);
  if (sh && sh.v > 0.05) { st.shots++; if (d6(G) >= sh.need) { st.hits++; const e = sh.e; e.hp--; if (e.hp <= 0) { killE(G, e); if (e.type === 'overmind') { G.won = true; return; } } } }
  // enemy phase
  for (const f of G.ents.filter(e => e.alive && e.type === 'fighter' && e.y - s.y <= 8)) {
    for (let i = 0; i < 2 && f.alive; i++) {
      let nx, ny; if (G.p1) [nx, ny] = game().dartStep(f.x, f.y, s.x); else if (G.hex) [nx, ny] = hexToward(f.x, f.y, s.x, s.y - 3, ['S', 'SE', 'SW']); else { nx = stepTo(f.x, s.x); ny = f.y - 1; }
      f.x = nx; f.y = ny; f.alt = stepTo(f.alt, s.alt);
      if (f.x === s.x && f.y === s.y && f.alt === s.alt) { dmg(G, 1, 'ram'); f.alive = false; }
    }
    if (!f.alive) { if (s.hull <= 0) return; continue; }
    if (G.p1 ? game().passed(f, s) : f.y < s.y) { f.alive = false; continue; }
    const inFront = G.p1 ? game().dartFires(f, s) : G.hex ? (f.y > s.y && HX.dist(f, s) <= 3) : (f.y - s.y <= 3 && Math.abs(f.x - s.x) <= 1);
    if (f.alt === s.alt && inFront) { if (d6(G) >= 4) dmg(G, 1, 'dart'); if (s.hull <= 0) return; }
  }
  for (const { e, need } of threats(G, s.x, s.y, s.alt)) { if (d6(G) >= need) dmg(G, 1, e.type); if (s.hull <= 0) return; }
  const wd = overmindOf(G);
  if (wd && wd.alive && s.y >= 24) {
    for (const m of G.ents.filter(e => e.alive && e.type === 'missile')) {
      for (let i = 0; i < 3 && m.alive; i++) {
        let nx, ny; if (G.p1) [nx, ny] = game().hexToward(m.x, m.y, s.x, s.y); else if (G.hex) [nx, ny] = hexToward(m.x, m.y, s.x, s.y, DIR6); else { nx = stepTo(m.x, s.x); ny = stepTo(m.y, s.y); }
        const na = stepTo(m.alt, s.alt); m.x = nx; m.y = ny; m.alt = na;
        const c = G.cells[ny] && G.cells[ny][nx];
        if (!c || c.w > na || (c.f >> na & 1)) { m.alive = false; break; }
        if (nx === s.x && ny === s.y && na === s.alt) { m.alive = false; if (d6(G) >= 3) dmg(G, 1, 'rocket'); break; }
      }
      if (m.alive && (G.p1 ? game().passed(m, s) : m.y < s.y)) m.alive = false;
      if (s.hull <= 0) return;
    }
    const live = G.ents.filter(e => e.alive && e.type === 'missile').length;
    if (G.wall) {
      const v = d6(G); const n = G.shields.length; if (v <= 2) G.shields = G.shields.map(i => (i + 4) % 5); else if (v >= 5) G.shields = G.shields.map(i => (i + 1) % 5);
      if (s.y >= 29) { const cf = crossfire(G, s.x); if (cf.has(s.x + ',' + s.y)) { if (d6(G) >= (s.alt === 3 ? 5 : 4)) dmg(G, 1, 'overmind'); if (s.hull <= 0) return; } }
      if (s.y >= 27 && live < (G.opt.rockets || 2)) { const sc = shieldCols(G); const open = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(c => !sc.has(c)).sort((a, b) => Math.abs(a - s.x) - Math.abs(b - s.x)); G.ents.push({ type: 'missile', x: open[0], y: 33, alt: Math.floor(G.R() * 3), id: G.nextId++, hp: 1, alive: true }); }
    } else {
      const v = d6(G); wd.core = v <= 2 ? 0 : v <= 4 ? 1 : 2;
      if (s.y === 31 && s.x >= 2 && s.x <= 6) { if (d6(G) >= 5) dmg(G, 1, 'overmind'); }
      else if (s.y >= 27 && live < 2) G.ents.push({ type: 'missile', x: Math.max(3, Math.min(5, s.x)), y: 31, alt: wd.core, id: G.nextId++, hp: 1, alive: true });
    }
  }
}

function run(n, hex, opt) {
  const st = { strictTrap: !!opt.strict, runs: n, wins: 0, turns: 0, games: [], causes: {}, dmgBy: {}, ones: 0, badOnes: 0, grimTurns: 0, shots: 0, hits: 0, fuelBurn: 0, stuck: 0, rerolls: 0, noTrap: opt.noTrap, gens: 0, reachVault: 0, hullAtEnd: 0, fuelAtEnd: 0, winTurns: [] };
  for (let i = 0; i < n; i++) {
    const G = newGame(1000 + i * 7, hex, opt, st);
    while (G.ship.hull > 0 && !G.won && G.turn < 90) playTurn(G, st);
    if (G.won) { st.wins++; st.winTurns.push(G.turn); st.hullAtEnd += G.ship.hull; st.fuelAtEnd += G.ship.fuel; }
    else { const c = G.turn >= 90 ? 'timeout' : G.cause || '?'; st.causes[c] = (st.causes[c] || 0) + 1; }
    if (G.ship.y >= 29) st.reachVault++;
    st.gens += G.gensDown;
    for (const k in G.log) st.dmgBy[k] = (st.dmgBy[k] || 0) + G.log[k];
  }
  return st;
}
function report(name, st) {
  const pct = x => (100 * x / st.runs).toFixed(1) + '%';
  const wt = st.winTurns.sort((a, b) => a - b), med = wt.length ? wt[wt.length >> 1] : 0;
  const out = { name, win: pct(st.wins), reachVault: pct(st.reachVault), medianTurnsToWin: med, avgHullOnWin: st.wins ? (st.hullAtEnd / st.wins).toFixed(2) : '-', avgFuelOnWin: st.wins ? (st.fuelAtEnd / st.wins).toFixed(1) : '-', losses: Object.fromEntries(Object.entries(st.causes).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, pct(v)])), dmgPerGame: Object.fromEntries(Object.entries(st.dmgBy).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, (v / st.runs).toFixed(2)])), hitRate: (100 * st.hits / Math.max(1, st.shots)).toFixed(0) + '%', grimTurnShare: (100 * st.grimTurns / st.turns).toFixed(1) + '%', onesThatHurt: st.ones ? (100 * st.badOnes / st.ones).toFixed(0) + '% of ' + st.ones : '-', gensPerGame: (st.gens / st.runs).toFixed(2), rerollsPerLayout: (st.rerolls / st.runs).toFixed(2) };
  return out;
}

// ---------- Phase 2 (v0.17.0): the shipped rules, loaded from index.html ----------
// d6 thrust die (1 thrust per hex step or altitude level), one free shot per turn (before or after the move), fuel
// 1 per turn + 1 per level climbed, All Range Mode from ZONE_Y (six-way moves and rays, holding position), the
// Overmind's five spires (one hit knocks out an open spire, all five must fall), and since v0.51.0 no dice in the boss
// fights (dicefree.js): 3 thrust and sure hits in All Range Mode, shields that break, the bosses' own Pylons.
// Guarded crossfire from surviving spires and TUNE.liveRockets homing rocket. Salvage is left out, except the Gatekeeper's
// banked perk (v0.28.0), unless perks.js plugs in its hooks (PK, via setPK): salvage drops, canisters and perk timing (v0.37.0).
function p2New(seed, st) {
  const g = game(), b = g.genStats().rerolls, b0 = b.space + b.A + b.B;
  const lay = g.makeLayout(seed, 1), r = g.genStats().rerolls; st.rerolls += r.space + r.A + r.B - b0;
  return { p2: true, hex: true, opt: {}, R: rng(seed ^ 0x9e3779b9), cells: lay.cells, ents: lay.ents, nextId: lay.nextId, ship: { x: 4, y: 0, alt: 2, hull: 4, fuel: g.TUNE.startFuel }, radar: {}, cf: [], turn: 0, log: {}, gensDown: 0, df: DiceFree.create({ shields: g.TUNE.wallShields, rockets: g.TUNE.liveRockets }), salv: [], pity: 0 };
}
const p2om = G => G.ents.find(e => e.type === 'overmind');
const p2at = (G, x, y) => G.ents.filter(e => e.alive && (e.type === 'overmind' ? (y >= e.y && y < e.y + 2) || game().spireOf(x, y) >= 0 : e.x === x && e.y === y));
const p2zone = y => y >= game().ZONE_Y;
// v0.28.0: the Gatekeeper's arena (All Range Mode rows ARENA_Y0..KEEP_Y) in front of the sealed inner wall
const p2keeper = G => G.ents.find(e => e.type === 'keeper');
// All Range Mode in the arena lasts while the Gatekeeper stands (v0.31.0); the fight's stats check p2keeper's alive flag
const inArena = (G, y) => { const g = game(), k = p2keeper(G); return !!k && k.alive && g.ARENA_Y0 != null && y >= g.ARENA_Y0 && y <= g.KEEP_Y; };
const armY = (G, y) => p2zone(y) || inArena(G, y);
const postAt = (G, x, y) => (G.posts || []).some(p => p.x === x && p.y === y);
const p2perk = (G, k) => !!(G.perk && G.perk.k === k);
const rangeOf = G => p2perk(G, 'overcharge') ? 6 : 4;
const needOf = (G, r) => { if (armY(G, G.ship.y)) return 1; let n = r <= (rangeOf(G) > 4 ? 3 : 2) ? 3 : 4; if (p2perk(G, 'lock')) n = Math.max(2, n - 1); return n; };
function p2Options(G, thrust) {
  const g = game(), s = G.ship, key = (x, y, a) => x + ',' + y + ',' + a;
  const blocked = (x, y, a) => G.cells[y][x].w > a || p2at(G, x, y).some(e => !isAir(e) && blocksAlt(e, a));
  const better = (p, q) => !q || p.haz < q.haz || (p.haz === q.haz && (p.climb < q.climb || (p.climb === q.climb && p.cost < q.cost)));
  const st0 = { x: s.x, y: s.y, a: s.alt, cost: 0, haz: 0, zap: 0, ram: 0, burn: 0, climb: 0, path: [], rams: [] }, best = new Map([[key(s.x, s.y, s.alt), st0]]);
  let front = [st0];
  for (let k = 0; k < thrust && front.length; k++) {
    const next = new Map();
    for (const st of front) for (const [x, y, a] of g.stepsFrom(st.x, st.y, st.a, armY(G, st.y))) {
      if (blocked(x, y, a)) continue;
      let zap = st.zap, ram = st.ram; const rams = st.rams.slice();
      if (G.cells[y][x].f >> a & 1) zap++;
      const air = p2at(G, x, y).find(e => isAir(e) && e.alt === a && !rams.includes(e.id)); if (air) { ram++; rams.push(air.id); }
      const burn = st.burn + (DiceFree.sears({ x: st.x, y: st.y, alt: st.a }, { x, y, alt: a }, (px, py) => postAt(G, px, py)) ? 1 : 0);   // one shield for every plasma flare it flies into
      const ns = { x, y, a, cost: st.cost + 1, haz: zap + ram + burn, zap, ram, burn, rams, climb: st.climb + (a > st.a ? 1 : 0), path: st.path.concat([[x, y, a]]) }, kk = key(x, y, a);
      if (better(ns, next.get(kk))) next.set(kk, ns); if (better(ns, best.get(kk))) best.set(kk, ns);
    }
    front = [...next.values()];
  }
  const out = [...best.values()].filter(o => o.cost > 0 || armY(G, s.y)).map(o => ({ ...o, fuel: 1 + o.climb }));
  // the Somersault (v0.23.0): outside the zone, 2 thrust loops through the altitude above (below, from ALT 3) and back
  if (G.loop && !armY(G, s.y) && thrust >= 2) {
    const top = s.alt < 3 ? s.alt + 1 : s.alt - 1;
    if (!blocked(s.x, s.y, top)) {
      const zap = (G.cells[s.y][s.x].f >> top & 1) + (G.cells[s.y][s.x].f >> s.alt & 1), air = p2at(G, s.x, s.y).find(e => isAir(e) && e.alt === top), ram = air ? 1 : 0;
      out.push({ x: s.x, y: s.y, a: s.alt, cost: 2, haz: zap + ram, zap, ram, burn: 0, rams: air ? [air.id] : [], climb: 0, path: [[s.x, s.y, top], [s.x, s.y, s.alt]], loop: true, fuel: G.loop.fuel });
    }
  }
  return out;
}
// Targeting lock in a boss fight goes through a shield instead of breaking it (sh: the shield takes the hit)
const p2Behind = (G, sh) => sh && armY(G, G.ship.y) && p2perk(G, 'lock') ? { sh: false, pierce: true } : { sh };
// Ghost signal in a boss fight: where the Skiff started the turn, which the boss still aims at (the game's ghostAim)
const p2Aim = G => { const s = G.ship; return p2perk(G, 'ghost') && armY(G, s.y) ? DiceFree.fooled(G.was, s, y => armY(G, y) && p2zone(y) === p2zone(s.y)) : null; };
const p2Seen = (G, f) => { const w = p2Aim(G), s = G.ship; if (!w) return f(); const { x, y, alt } = s; Object.assign(s, { x: w.x, y: w.y, alt: w.alt }); try { return f(); } finally { Object.assign(s, { x, y, alt }); } };
function p2Ray(G, x, y, a, d) {
  const g = game(), ln = g.hexLine(x, y, d, rangeOf(G)), line = g.armClip && armY(G, y) ? g.armClip(ln, y) : ln;   // v0.33.1: the ray stays inside its zone
  for (let i = 0; i < line.length; i++) {
    const [cx, cy] = line[i], r = i + 1, c = G.cells[cy][cx];
    const sec = g.spireOf(cx, cy);
    if (sec >= 0 || cy >= g.WALL_Y) { const om = p2om(G); if (!om || !om.alive || a >= 3 || sec < 0 || om.down.includes(sec)) return null; const sh = om.shields.includes(sec); if (sh && !armY(G, y)) return null; return { e: om, sec, r, need: needOf(G, r), ...p2Behind(G, sh) }; }
    if (c.w > a) return null;
    const es = p2at(G, cx, cy).filter(e => blocksAlt(e, a)), gem = es.length && es[0].type === 'keeper' ? DiceFree.GEM_AT[d] : undefined;
    if (es.length && es[0].type === 'keeper' && (a < DiceFree.GEM_LOW || !es[0].gems.includes(gem))) return null;   // each crystal only along its own line, and not from ALT 0
    if (es.length) return { e: es[0], gem, r, need: needOf(G, r), ...p2Behind(G, !!es[0].sh) };
    if (c.f >> a & 1) return null;
  }
  return null;
}
function p2Shot(G, x, y, a) {
  let best = null;
  for (const d of armY(G, y) ? DIR6 : ['N']) { const h = p2Ray(G, x, y, a, d); if (!h) continue; const tv = (h.e.type === 'overmind' ? 12 : h.e.type === 'keeper' ? 10 : h.e.boss ? 5 : targetValue(G, h.e)) * (h.sh ? .6 : 1), v = tv * pHit(h.need); if (!best || v > best.v) best = { ...h, v, d }; }
  return best;
}
function p2Threats(G, x, y, a) { const g = game(), out = []; for (const e of G.ents) { if (!e.alive) continue; const n = g.gunNeed(e, x, y, a, (G.radar[e.zone] ? 1 : 0) + (p2perk(G, 'ghost') ? 1 : 0)); if (n) out.push({ e, need: n }); } return out; }
// a warned line cut at the pieces standing now, and its hexes that hit at altitude a
const p2Live = (g, l, ents) => g.cfLive ? { ...l, ...g.cfLive(l, ents) } : l;
const p2Hexes = (g, l, ents, a) => DiceFree.strikes(p2Live(g, l, ents), a);
function p2Exp(G, x, y, a) {
  const g = game(); let d = 0;
  for (const t of p2Threats(G, x, y, a)) d += pHit(t.need);
  for (const f of G.ents) { if (!f.alive || f.type !== 'fighter') continue; const dy = f.y - y; if (dy > 0 && dy <= 5 && Math.abs(f.x - x) <= 2 && Math.abs(f.alt - a) <= 1) d += 0.25; }
  if (G.pulse === a) d++;
  else for (const l of G.cf) if (DiceFree.strikes(l, a).some(([hx, hy_]) => hx === x && hy_ === y)) {
    d++;
    break; // one risk for the entire volley
  }
  if ((G.lance || []).some(l => p2Live(g, l, G.ents).hexes.some(([hx, hy_]) => hx === x && hy_ === y))) d++;
  return d;
}
function p2Score(G, o, shotNow) {
  const g = game(), s = G.ship, om = p2om(G);
  const hullW = s.hull <= 1 ? 4.5 : s.hull === 2 ? 3 : 2.2, fuelW = s.fuel <= 4 ? 1.5 : s.fuel <= 8 ? 0.8 : 0.35;
  const kp = p2keeper(G), fighting = kp && kp.alive && inArena(G, s.y);
  let v = p2zone(s.y) || fighting ? 0 : (g.hy(o.x, o.y) - g.hy(s.x, s.y)) * 0.75;
  if (fighting) v -= Math.max(...g.keeperWays(kp.x, kp.step, null, kp.gems).map(w => Math.abs(w.x - o.x))) * 0.25 + Math.max(0, g.ARENA_Y0 + 1 - o.y) * 0.3 + (o.a >= 3 ? 0.4 : 0);
  v -= p2Exp(G, o.x, o.y, o.a) * hullW + (o.zap + o.ram + o.burn) * hullW + o.fuel * fuelW;
  const sh = p2Shot(G, o.x, o.y, o.a); v += Math.max(sh ? sh.v : 0, shotNow ? shotNow.v : 0);
  if (s.fuel <= 12 || s.hull < 3) for (const e of G.ents) { if (!e.alive || (e.type !== 'fuel' && e.type !== 'repair')) continue; const dy = e.y - o.y; if (dy < 1 || dy > 6) continue; const want = e.type === 'fuel' ? (s.fuel <= 6 ? 2.2 : 1.2) : (s.hull <= 2 ? 1.8 : 0.8); v += want * Math.max(0, 1 - Math.abs(e.x - o.x) / 3) * (o.a === 0 ? 1 : o.a === 1 ? 0.6 : 0.3); }
  for (const m of G.ents) if (m.alive && m.type === 'missile' && g.hexDist(m.x, m.y, o.x, o.y) <= g.rocketLimit(m)) v -= 0.5 * hullW * (Math.abs(m.alt - o.a) <= 2 ? 1 : 0.5);
  v += gateTerm(G, o) + (PK ? PK.pathValue(G, o, hullW, fuelW) : 0);
  if (p2zone(o.y) && om && om.alive) { let bd = 9; const shut = om.down; g.SPIRES.forEach((x, i) => { if (!shut.includes(i)) bd = Math.min(bd, Math.abs(x - o.x)); }); v -= bd * 0.25 + Math.max(0, g.ZONE_Y + 1 - o.y) * 0.3 + (o.a >= 3 ? 0.4 : 0); }
  return v;
}
function p2Kill(G, e) {
  const g = game(); e.alive = false; const s = G.ship;
  if (e.type === 'fuel') s.fuel = Math.min(g.TUNE.startFuel, s.fuel + 4);
  if (e.type === 'repair') s.hull = Math.min(4, s.hull + 1);
  if (e.type === 'radar') G.radar[e.zone] = true;
  if (e.boss) { s.fuel = Math.max(s.fuel, Math.min(g.TUNE.startFuel, s.fuel + DiceFree.FUEL)); DiceFree.shot(G.df, e.boss); if (e.boss === 'gk') { const k = p2keeper(G); if (k) k.sh = 0; } }
  else if (e.type === 'gen') { G.gensDown++; const d = G.df, om = p2om(G); d.gens++; if (!d.py) { d.n = Math.max(0, d.shields - d.gens); om.shields = om.shields.slice(0, d.n); } }
  if (e.type === 'overmind') G.won = true;
  if (e.type === 'keeper') { for (const q of G.ents) if (q.boss === 'gk') q.alive = false; // the wall sinks, +TUNE.keeperFuel, and a perk is banked for later
    for (const r of G.cells) for (const c of r) if (c.seal) { c.w = 0; c.f = 0; c.seal = false; }
    s.fuel = Math.min(g.TUNE.startFuel, s.fuel + (g.TUNE.keeperFuel || 0)); G.lance = []; G.posts = [];
    G.bank = ['overcharge', 'lock', 'deflector', 'coldburn', 'ghost'][Math.floor(G.R() * 5)];
    // as the game does (dropBanked): the perk drops in a canister on the Gatekeeper's hex, banked once you fly through it
    if (PK && G.keeperCan) { G.salv.push({ x: e.x, y: e.y, kind: 'perk', perk: G.bank, bank: true, born: G.turn, left: g.SALVAGE.lifetime }); G.bank = null; }
    else if (PK) G.bank = { k: G.bank, keeper: true };
    G.keeperDown = G.turn; G.fuelAtKill = s.fuel;
  }
}
function p2Fire(G, st, sh) {
  if (G.planner && p2zone(G.ship.y)) G.planner.observeShot(sh.e.type);
  if (PK && (!armY(G, G.ship.y) || G.perk?.k !== 'lock')) PK.shot(G, sh); st.shots++; if (sh.need > 1 && d6(G) < sh.need) return; st.hits++;
  if (sh.sh) { if (sh.e.type === 'keeper') sh.e.sh = 0; else { sh.e.shields = sh.e.shields.filter(i => i !== sh.sec); G.df.n = Math.max(0, G.df.n - 1); } return; }
  if (sh.gem) { sh.e.gems = sh.e.gems.filter(d => d !== sh.gem); sh.e.hp = sh.e.gems.length; G.lance = (G.lance || []).filter(l => l.d !== sh.gem); }   // its warned line goes with the crystal
  else sh.e.hp--;
  if (sh.pierce) { if (PK) PK.end(G, 'pierced'); else G.perk = null; }
  if (sh.e.type === 'overmind') {
    sh.e.down.push(sh.sec); if (sh.pierce) sh.e.shields = sh.e.shields.filter(i => i !== sh.sec); G.cf = (G.cf || []).filter(l => l.sec !== sh.sec);   // its warned fan never fires (v0.44.4)
  }
  if (sh.e.hp <= 0) { p2Kill(G, sh.e); if (PK) PK.drop(G, sh.e); }
}
// where a move leaves the Skiff: since v0.48.0 the Overmind fight starts on one hex, wherever you cross into its zone
function p2Land(G, o) { const at = game().FIGHT_START; return at && !p2zone(G.ship.y) && p2zone(o.y) ? { ...o, x: at.x, y: at.y } : o; }
// fly a move option; false if the mission ended on the way (shields or fuel)
function p2Move(G, st, best) {
  const s = G.ship, land = p2Land(G, best);
  s.fuel -= best.fuel; st.fuelBurn += best.fuel;
  for (const [px, py, pa] of best.path) {
    const moved = px !== s.x || py !== s.y, was = { x: s.x, y: s.y, alt: s.alt }; s.x = px; s.y = py; s.alt = pa;
    const air = p2at(G, px, py).find(e => isAir(e) && e.alt === pa); if (air) { G.myRam = true; dmg(G, 1, 'ram'); G.myRam = false; air.alive = false; if (PK && s.hull > 0) PK.drop(G, air); }
    if (G.cells[py][px].f >> pa & 1) dmg(G, 1, 'forcefield');
    if (DiceFree.sears(was, s, (a, b) => postAt(G, a, b))) { G.postHits = (G.postHits || 0) + 1; dmg(G, 1, 'plasma flare'); }
    if (s.hull <= 0) return false;
    if (PK && moved) PK.collectAt(G, px, py);
  }
  if (s.fuel <= 0) { G.cause = 'fuel'; s.hull = 0; return false; }
  if (land.x !== s.x || land.y !== s.y || (p2zone(s.y) && !G.df.py)) { s.x = land.x; s.y = land.y; if (!G.df.py) p2OpenBoss(G, 'om'); }
  return true;
}
// A turn flown by a bot from autopilot.js (or anything with its decide()). The bot sees a plain view of the board
// and this turn's thrust, never G.R: the dice it rolls in its head are its own. With perks.js's hooks (pk in runP2Bot)
// salvage and perks play as in the game, and the bot decides when to use a banked perk. st.ms collects think time per
// turn; st.mismatch counts actions the simulator couldn't carry out (a sign the bot's model and these rules disagree).
function p2TurnBot(G, st, ap, opt) {
  const s = G.ship; G.turn++; G.was = { x: s.x, y: s.y, alt: s.alt };
  if (PK && p2perk(G, 'coldburn')) PK.use(G, 'roll');
  let roll = Math.min(7, (armY(G, s.y) ? DiceFree.THRUST : d6(G)) + (p2perk(G, 'coldburn') ? 1 : 0)), ms = 0, shot = false, k = 0;
  const view = (phase) => ({ phase, shot, thrust: roll, left: phase === 'move' ? roll : 0, ship: s, cells: G.cells, ents: G.ents, radar: G.radar, pulse: G.pulse, cf: G.cf, lance: G.lance || [], posts: G.posts || [], turn: G.turn, df: G.df, was: G.was,
    salv: G.salv || [], perk: G.perk ? { k: G.perk.k, left: G.perk.left } : null, bank: G.bank ? { k: G.bank.k || G.bank } : null });
  // the bot's own dice get a seed from the mission and turn, so a benchmark repeats exactly (it never sees G.R)
  const ask = (phase) => { const a = ap.decide(view(phase), opt.seed != null || G.idx == null ? opt : Object.assign({ seed: (G.idx * 100003 + G.turn * 101 + k++) >>> 0 }, opt)); ms += a.ms; return a; };
  const fireDir = d => { const sh = p2Ray(G, s.x, s.y, s.alt, d); if (!sh) { st.mismatch = (st.mismatch || 0) + 1; return; } p2Fire(G, st, sh); };
  const useBank = () => { if (!G.bank || !PK) { st.mismatch = (st.mismatch || 0) + 1; return; } PK.useBank(G); st.banksUsed = (st.banksUsed || 0) + 1; if (p2perk(G, 'coldburn')) { roll = Math.min(7, roll + 1); PK.use(G, 'roll'); } };
  const done = () => { st.ms.push(ms); };
  let act = ask('move');
  for (let i = 0; i < 3 && (act.type === 'perk' || act.type === 'fire'); i++) {
    if (act.type === 'perk') useBank();
    else { if (shot) break; fireDir(act.dir); shot = true; if (G.won) return done(); }
    act = ask('move');
  }
  st.turns++;
  const opts = p2Options(G, roll);
  const o = opts.find(q => q.x === act.x && q.y === act.y && q.a === act.a && !!q.loop === (act.type === 'somersault'));
  if (!o) { st.mismatch = (st.mismatch || 0) + 1; st.stuck++; G.cause = G.cause || 'stuck'; s.hull = 0; return done(); }
  if (o.loop) st.loops = (st.loops || 0) + 1;
  if (!p2Move(G, st, o)) return done();
  if (!shot) { act = ask('fire'); if (act.type === 'perk') { useBank(); act = ask('fire'); } if (act.type === 'fire') { fireDir(act.dir); if (G.won) return done(); } }
  done();
  p2Enemy(G);
}
function p2Turn(G, st) {
  const g = game(), T = g.TUNE, s = G.ship; G.turn++; G.was = { x: s.x, y: s.y, alt: s.alt };
  if (PK) PK.turnStart(G);
  else {
    if (G.perk && G.turn > G.perk.until) G.perk = null;
    // the bot's banked-perk habit: keep it for the Overmind's zone, or spend a Deflector when down to one shield
    if (G.bank && (p2zone(s.y) || (G.bank === 'deflector' && s.hull <= 1))) { G.perk = { k: G.bank, until: G.turn + 2 }; G.bank = null; G.banksUsed = (G.banksUsed || 0) + 1; }
  }
  if (PK && p2perk(G, 'coldburn')) PK.use(G, 'roll');
  const roll = Math.min(PK ? 7 : 6, (armY(G, s.y) ? DiceFree.THRUST : d6(G)) + (p2perk(G, 'coldburn') ? 1 : 0)), opts = p2Options(G, roll);
  if (G.observer && p2zone(s.y)) G.observer.turn(G, opts);
  if (!opts.length) { st.stuck++; G.cause = G.cause || 'stuck'; s.hull = 0; return; }
  const now = p2Shot(G, s.x, s.y, s.alt);
  let best = null, bs = -1e9; for (const o of opts) { const v = p2Score(G, p2Land(G, o), now); if (v > bs) { bs = v; best = o; } }
  // a camping pilot: still lined up on something after this turn's shot, so loop in place to fire again next turn
  if (G.loop && G.loop.camp && now) { const lp = opts.find(o => o.loop && !o.haz); if (lp) best = lp; }
  const land = p2Land(G, best), eD = p2Exp(G, land.x, land.y, best.a) + best.zap + best.ram + best.burn;
  if (roll === 1) { st.ones++; if (eD >= 0.5) st.badOnes++; } if (eD >= 1) st.grimTurns++; st.turns++;
  if (best.loop) st.loops++;
  const after = p2Shot(G, land.x, land.y, best.a); let shot = false;
  if (PK) PK.avail(G, !!now);
  if (now && now.v > 0.05 && (!after || now.v >= after.v)) { p2Fire(G, st, now); shot = true; if (G.won) return; }
  if (!p2Move(G, st, best)) return;
  if (PK) PK.avail(G, shot || !!after);
  if (!shot) { const sh = p2Shot(G, s.x, s.y, s.alt); if (sh && sh.v > 0.05) { p2Fire(G, st, sh); if (G.won) return; } }
  p2Enemy(G);
}
// the Overmind's response, in the game's order
function p2Enemy(G) {
  const g = game(), T = g.TUNE, s = G.ship;
  for (const e of G.ents) if (e.alive && e.type === 'fighter' && e.wait && g.passed(e, s)) e.alive = false; // left behind
  const go = g.nextDart(G.ents, s); if (go) { go.wait = false; go.hunt = T.dartHunt; } // one waiting Dart launches a turn, nearest first
  for (const f of G.ents.filter(e => e.alive && e.type === 'fighter' && !e.wait && e.y - s.y <= 8)) {
    if (!(f.hunt > 0)) { f.alive = false; continue; } // breaks off after T.dartHunt turns
    f.hunt--;
    for (const [nx, ny, na] of g.dartPath(f, s, G.ents)) { f.x = nx; f.y = ny; f.alt = na; if (f.x === s.x && f.y === s.y && f.alt === s.alt) { dmg(G, 1, 'ram'); f.alive = false; if (PK && s.hull > 0) PK.drop(G, f); break; } }
    if (!f.alive) { if (s.hull <= 0) return; continue; }
    if (f.alt === s.alt && g.dartFires(f, s, G.ents, G.cells)) { if (d6(G) >= 4) dmg(G, 1, 'dart'); if (s.hull <= 0) return; }
  }
  for (const { e, need } of p2Threats(G, s.x, s.y, s.alt)) { if (PK && !p2Aim(G)) PK.use(G, 'gun', e); if (d6(G) >= need) dmg(G, 1, e.type === 'flak' ? 'ion tower' : e.type); if (s.hull <= 0) return; }
  p2KeeperPhase(G); if (s.hull <= 0) return;
  const om = p2om(G);
  if (om && om.alive && s.y >= g.OM_WAKE_Y) {
    for (const m of G.ents.filter(e => e.alive && e.type === 'missile')) {
      for (let i = 0, pv = null; i < g.rocketLimit(m) && m.alive; i++) {
        // since v0.44.4 a rocket steers around ground pieces (the game's rocketStep)
        const [nx, ny, na] = g.rocketStep ? g.rocketStep(m, s, G.ents, pv) : [...g.hexToward(m.x, m.y, s.x, s.y), stepTo(m.alt, s.alt)], c = G.cells[ny][nx]; pv = [m.x, m.y]; m.x = nx; m.y = ny; m.alt = na;
        if (c.w > na || (c.f >> na & 1)) { m.alive = false; break; }
        if (nx === s.x && ny === s.y && na === s.alt) {
          if (G.observer) G.observer.arrival(G, m);
          m.alive = false; dmg(G, 1, 'rocket'); break;
        }
      }
      m.fresh = false;
      if (m.alive && g.passed(m, s)) m.alive = false;
      if (s.hull <= 0) return;
    }
    if (G.pulse === s.alt) {
      dmg(G, 1, 'pulse');
      if (s.hull <= 0) return;
    } else for (const l of G.cf) if (p2Hexes(g, l, G.ents, s.alt).some(([hx, hy_]) => hx === s.x && hy_ === s.y)) {
      const hull = s.hull;
      dmg(G, 1, 'crossfire');
      G.observer?.crossfire?.(G, hull - s.hull);
      if (s.hull <= 0) return;
      break; // one hit for all the spires together
    }
    G.pulse = null; G.cf = [];
    p2Shields(G, om);
    const live = G.ents.filter(e => e.alive && e.type === 'missile').length;
    const study = G.refraction || G.planner || T.cfMode || !g.planVolley;
    const finale = !study && T.altitudeFinale && om.hp === 1 && g.altitudeVolley;
    if (!finale && s.y >= g.ROCKET_Y && live < G.df.rockets) { const open = g.liveSecs(om).sort((a, b) => Math.abs(g.SPIRES[a] - s.x) - Math.abs(g.SPIRES[b] - s.x));
      if (open.length) { const sx = g.SPIRES[open[0]], mx = sx === 0 ? 1 : sx === W - 1 ? W - 2 : sx + (s.x >= sx ? 1 : -1); G.ents.push({ fresh: true, type: 'missile', x: mx, y: g.SPIRE_Y, alt: Math.min(2, s.alt), id: G.nextId++, hp: 1, alive: true }); } }
    // Older studies pin their own warning policy. Current missions and autopilot
    // benchmarks use the browser's warning, including all shielded live sources.
    G.cf = study ? cfPick(g,s,om,T,G.ents) : g.planVolley(s,om,G.ents,G.turn,undefined,p2Aim(G) || s);
    if (finale) {
      const plan = g.altitudeVolley(s, G.ents, G.cells, G.cf, p2Aim(G) || s);
      G.cf = plan.fan; G.pulse = plan.pulse;
    }
    // Experimental C-R changes the warned path only after ordinary spire selection.
    if (G.refraction) G.cf = G.refraction(g, G.cf, om.hp, G.turn, s);
    // Optional simulator policy sees the board after shield and launch rolls.
    // Never pass the dice stream, the seed, or the player's next thrust.
    if (G.planner) {
      const m = G.ents.find(e => e.alive && e.type === 'missile');
      const choice = G.planner.decide({ ship:s, cells:G.cells, ents:G.ents, turn:G.turn,
        perk:G.perk, bank:G.bank, cf:G.cf });
      if (m?.fresh) m.x = choice.launch;
      G.cf = choice.fan;
    }
    if (PK && p2Aim(G)) PK.use(G, 'fooled');
  }
  if (PK) PK.tick(G);
}
// Direct warning for the earlier single-fan studies and open-spire control.
function cfPick(g, s, om, T, ents) {
  const shut = g.closedSecs(om);
  return T.cfMode === 'all' ? g.crossLines(shut, ents) : g.pickCrossfire(s.x, s.y, shut, T.crossfireLines, ents);
}
// ---- the boss fights without dice (v0.51.0), as in index.html ----
const p2Spots = () => { const g = game(); return { W, ZONE_Y: g.ZONE_Y, ARENA_Y0: g.ARENA_Y0, hexDist: g.hexDist }; };
const p2Taken = G => (x, y) => (G.ship.x === x && G.ship.y === y) || G.ents.some(e => e.alive && e.type !== 'overmind' && e.x === x && e.y === y);
function p2Raise(G, at, boss) { const [x, y] = DiceFree.spots(p2Spots(), boss)[at - 1]; G.ents.push({ type: 'gen', boss, x, y, zone: boss === 'gk' ? 'K' : 'C', id: G.nextId++, hp: 1, alive: true }); }
function p2OpenBoss(G, boss) { const at = DiceFree.open(p2Spots(), G.df, boss, p2Taken(G)); if (at) p2Raise(G, at, boss); }
// the Overmind's Pylon counts down, then it shields the spires you could hit most easily (freeShields)
function p2Shields(G, om) {
  const g = game(), s = G.ship, live = g.liveSecs(om); if (!G.df.py) p2OpenBoss(G, 'om');
  if (DiceFree.tick(p2Spots(), G.df, live.length, s, p2Taken(G)) === 'rise') p2Raise(G, G.df.py.at, 'om');
  const hit = (x, y, a) => [...new Set(DIR6.map(d => p2Ray(G, x, y, a, d)).filter(h => h && h.e === om).map(h => h.sec))];
  om.shields = !G.df.n ? [] : p2Seen(G, () => DiceFree.guard(live, G.df.n, hit(s.x, s.y, s.alt), p2Options(G, DiceFree.THRUST).filter(o => o.cost && !o.haz).map(o => ({ cost: o.cost, secs: hit(o.x, o.y, o.a) })).filter(o => o.secs.length)));
}
// the Gatekeeper's turn (keeperPhase): it stomps the lines it warned of (plasma flares burn there, and a line that ends at
// its own Pylon destroys it), the Pylon counts down, it walks the way that leaves you the worse shot, marks its next lines
// and rolls its next walk
function p2KeeperPhase(G) {
  const g = game(), s = G.ship, k = p2keeper(G);
  if (!k || !k.alive || s.y < g.KEEP_WAKE || s.y > g.KEEP_Y) { G.lance = []; G.posts = []; return; }
  G.kTurns = (G.kTurns || 0) + 1;
  const lines = (G.lance || []).map(l => p2Live(g, l, G.ents)), lit = DiceFree.erupt(G.df, lines, G.posts || []); G.posts = lit.posts;
  if (lines.some(l => l.hexes.some(([hx, hy_]) => hx === s.x && hy_ === s.y))) { G.lanceHits = (G.lanceHits || 0) + 1; dmg(G, 1, 'stomp'); if (s.hull <= 0) return; }
  if (lit.pylon) { const e = G.ents.find(q => q.alive && q.id === lit.pylon.id); if (e) { p2Kill(G, e); DiceFree.trodden(G.df, 'gk'); G.trod = (G.trod || 0) + 1; } }
  if (!G.df.kp) { p2OpenBoss(G, 'gk'); k.sh = 1; }
  const what = DiceFree.clock(p2Spots(), G.df, 'gk', s, p2Taken(G), !k.sh);
  if (what === 'rise') p2Raise(G, G.df.kp.at, 'gk'); if (DiceFree.guarded(G.df)) k.sh = 1;
  const x0 = k.x, hit = o => DIR6.some(d => { const h = p2Ray(G, o.x, o.y, o.a, d); return h && h.e === k; });
  const see = x => { k.x = x; return { now: hit({ x: s.x, y: s.y, a: s.alt }), costs: p2Options(G, DiceFree.THRUST).filter(o => o.cost && !o.haz && hit(o)).map(o => o.cost), trod: g.lanceLines(x, G.ents).some(l => l.stop && l.stop.type === 'gen') }; };
  const ways = g.keeperWays(x0, k.step, s, k.gems); k.x = p2Seen(G, () => DiceFree.stride(g, ways, see)).x;
  G.lance = DiceFree.stomps({ W, ARENA_Y0: g.ARENA_Y0, KEEP_Y: g.KEEP_Y, lanceLines: g.lanceLines, stepsFrom: g.stepsFrom }, k.x, s, G.ents, G.cells, G.posts, p2Aim(G), G.df.mark); if (PK && p2Aim(G)) PK.use(G, 'fooled');
  k.step = g.strideOf(d6(G));
}
function runP2Bot(n, ap, opt, tune, from, pk) {
  const T = game().TUNE, keep = { ...T }, pk0 = PK; Object.assign(T, tune || {}); if (pk !== undefined) PK = pk;
  const st = { loops: 0, runs: n, wins: 0, turns: 0, causes: {}, dmgBy: {}, ones: 0, badOnes: 0, grimTurns: 0, shots: 0, hits: 0, fuelBurn: 0, stuck: 0, rerolls: 0, gens: 0, reachVault: 0, hullAtEnd: 0, fuelAtEnd: 0, winTurns: [], ms: [], mismatch: 0, keeperKills: 0, banksUsed: 0 };
  for (let i = from || 0; i < (from || 0) + n; i++) {
    const G = p2New(1000 + i * 7, st); G.idx = i; G.loop = { fuel: 1 }; G.lance = []; G.keeperCan = true; G.choosePerk = (G, k) => ap.choosePerk(G, k);   // today's rules
    while (G.ship.hull > 0 && !G.won && G.turn < 150) p2TurnBot(G, st, ap, opt);
    if (PK) PK.missionEnd(G, st);
    if (G.won) { st.wins++; st.winTurns.push(G.turn); st.hullAtEnd += G.ship.hull; st.fuelAtEnd += G.ship.fuel; }
    else { const c = G.turn >= 150 ? 'timeout' : G.cause || '?'; st.causes[c] = (st.causes[c] || 0) + 1; }
    if (G.ship.y >= game().ZONE_Y) st.reachVault++;
    st.gens += G.gensDown; if (G.keeperDown) st.keeperKills++;
    for (const k in G.log) st.dmgBy[k] = (st.dmgBy[k] || 0) + G.log[k];
  }
  Object.assign(T, keep); PK = pk0;
  return st;
}
// the game's rules, as autopilot.js's create() wants them
function rules() { return game(); }
function runP2(n, tune, loop, observer, refraction, createPlanner) {
  const T = game().TUNE, keep = { ...T }; Object.assign(T, tune || {});
  const st = { loops: 0, runs: n, wins: 0, turns: 0, causes: {}, dmgBy: {}, ones: 0, badOnes: 0, grimTurns: 0, shots: 0, hits: 0, fuelBurn: 0, stuck: 0, rerolls: 0, gens: 0, reachVault: 0, hullAtEnd: 0, fuelAtEnd: 0, winTurns: [], keeperKills: 0, banksUsed: 0 };
  for (let i = 0; i < n; i++) {
    const G = p2New(1000 + i * 7, st); G.loop = loop || null; G.lance = [];
    if (observer) G.observer = observer;
    if (refraction) G.refraction = refraction;
    if (createPlanner) G.planner = createPlanner();
    while (G.ship.hull > 0 && !G.won && G.turn < 150) p2Turn(G, st);
    if (observer) observer.end(G);
    if (PK) PK.missionEnd(G, st);
    if (G.won) { st.wins++; st.winTurns.push(G.turn); st.hullAtEnd += G.ship.hull; st.fuelAtEnd += G.ship.fuel; }
    else { const c = G.turn >= 150 ? 'timeout' : G.cause || '?'; st.causes[c] = (st.causes[c] || 0) + 1; }
    if (G.ship.y >= game().ZONE_Y) st.reachVault++;
    st.gens += G.gensDown; if (G.keeperDown) st.keeperKills++; st.banksUsed += G.banksUsed || 0;
    st.kTurns = (st.kTurns || 0) + (G.kTurns || 0); st.lanceHits = (st.lanceHits || 0) + (G.lanceHits || 0);
    if (G.keeperDown) { st.fuelAtKill = (st.fuelAtKill || 0) + G.fuelAtKill; st.killTurns = (st.killTurns || 0) + (G.kTurns || 0); }
    else if (G.kTurns && !G.won) { const c = G.turn >= 150 ? 'timeout' : G.cause || '?'; st.arenaDeaths = st.arenaDeaths || {}; st.arenaDeaths[c] = (st.arenaDeaths[c] || 0) + 1; }
    for (const k in G.log) st.dmgBy[k] = (st.dmgBy[k] || 0) + G.log[k];
  }
  Object.assign(T, keep);
  return st;
}
let PK = null; // salvage + perk hooks, set by perks.js; null keeps the runs above exactly as before
module.exports = { run, runP2, runP2Bot, report, p2New, p2Turn, p2TurnBot, p2Options, p2Fire, p2Enemy, p2Shot, p2Threats, p2zone, inArena, rules, setPK: x => { PK = x; } };
if (require.main === module) {
  const n = +process.argv[2] || 1000;
  const d6die = G => d6(G), smooth = G => [2, 3, 3, 4, 4, 5][Math.floor(G.R() * 6)];
  const res = [];
  if (process.argv[3] === 'p2') { console.log(JSON.stringify([(st => ({ ...report('Overmind approach (greedy pilot, current game rules)', st), gatekeeperKills: (100 * st.keeperKills / st.runs).toFixed(1) + '%', bankedPerksUsed: (st.banksUsed / st.runs).toFixed(2) }))(runP2(n))], null, 1)); process.exit(0); }
  if (process.argv[3] === 'keeper') { // the Gatekeeper's fight and shorter walks
    const r = (name, tune) => { const st = runP2(n, tune), pct = x => (100 * x / st.runs).toFixed(1) + '%', rep = report(name, st), k = st.keeperKills || 1;
      return { name, win: rep.win, gatekeeperKills: pct(st.keeperKills), shieldsToStomp: rep.dmgPerGame.stomp || '0.00', shieldsToFlares: rep.dmgPerGame['plasma flare'] || '0.00', keeperTurnsToKill: (st.killTurns / k).toFixed(1), fuelAtKill: (st.fuelAtKill / k).toFixed(1), diedInArena: Object.fromEntries(Object.entries(st.arenaDeaths || {}).map(([c, v]) => [c, pct(v)])), losses: rep.losses, avgHullOnWin: rep.avgHullOnWin }; };
    const sets = { now: ['The rules as they are', {}], stride3: ['Gatekeeper walks 1-3 hexes', { keeperStride: 3 }] };
    const pick = (process.argv[4] || Object.keys(sets).join(',')).split(',');
    console.log(JSON.stringify(pick.map(k => r(...sets[k])), null, 1)); process.exit(0); }
  if (process.argv[3] === 'loop') { const r = (name, loop) => { const st = runP2(n, null, loop); return { ...report(name, st), somersaultsPerGame: (st.loops / st.runs).toFixed(2), shotsPerGame: (st.shots / st.runs).toFixed(1) }; };
    console.log(JSON.stringify([r('v0.22 rules, no Somersault'), r('  Somersault: 2 thrust, 1 fuel', { fuel: 1 }), r('  Somersault: 2 thrust, 2 fuel', { fuel: 2 }), r('  1 fuel, camping pilot (loops whenever lined up)', { fuel: 1, camp: true }), r('  2 fuel, camping pilot', { fuel: 2, camp: true })], null, 1)); process.exit(0); }
  if (process.argv[3] === 'cf') { // the crossfire options (2026-12-12): one line (v0.34) vs a spire's fan (v0.35.0, the user's pick) vs every open spire
    const r = (name, tune) => { const st = runP2(n, tune), rep = report(name, st); return { name, win: rep.win, losses: rep.losses, crossfirePerGame: rep.dmgPerGame.crossfire || '0.00', reachVault: rep.reachVault }; };
    console.log(JSON.stringify([r('v0.34: one diagonal line', { crossfireFan: 0 }), r('Current: guarded live spires', {}), r('Every open spire, both diagonals', { crossfireFan: 0, cfMode: 'all' }), r('Every open spire, its fan of three', { cfMode: 'all' })], null, 1)); process.exit(0); }
  if (process.argv[3] === 'tune') { console.log(JSON.stringify([4, 3, 2].map(k => report(`${k} starting shields`, runP2(n, { wallShields: k }))), null, 1)); process.exit(0); }
  res.push(report('Today (squares)', run(n, false, {})));
  res.push(report('Phase 1: hex board at parity (v0.16.0 rules + generator)', run(n, true, { p1: true })));
  res.push(report('Today: v0.21.0 rules (thrust d6, All Range Mode, the Overmind\'s five spires, game generator)', runP2(n)));
  res.push(report('Hex + d6 + All Range + shield wall', run(n, true, { die: d6die, allRange: true, noTrap: true })));
  res.push(report('  same, without no-trap check', run(n, true, { die: d6die, allRange: true, noTrap: false })));
  res.push(report('  same, strict no-trap rule (no turret+ion overlap)', run(n, true, { die: d6die, allRange: true, noTrap: true, strict: true })));
  res.push(report('  same, smoothed die 2-5', run(n, true, { die: smooth, allRange: true, noTrap: true })));
  res.push(report('  tuned: 1 rocket at a time', run(n, true, { die: d6die, allRange: true, noTrap: true, rockets: 1 })));
  res.push(report('  tuned: 1 rocket, 2 crossfire lines', run(n, true, { die: d6die, allRange: true, noTrap: true, rockets: 1, wallLines: 2 })));
  res.push(report('  no All Range Mode (forward-only in vault)', run(n, true, { die: d6die, allRange: false, noTrap: true })));
  console.log(JSON.stringify(res, null, 1));
}
