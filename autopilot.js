/* Astro Rush autopilot: a lookahead bot that plays one turn of a mission at a time.
 *
 * It plays the real rules: create() takes the game's own geometry, constants and helpers (rules), and the forward
 * model below follows the game's turn: the thrust die, one free shot before or after the move, then the response in
 * the game's order (Darts, turrets and ion towers, the Gatekeeper's laser beams and rail slide, then the Overmind's
 * homing rockets, crossfire, the shield slide, a new rocket and next turn's crossfire warning).
 *
 * It only knows what the player knows: the board, every piece and its hit points (a scan shows them), the shields,
 * the warned crossfire lines and laser beams, its shields, fuel, perk and banked perk, and this turn's thrust. It never sees the game's random
 * numbers: every future die it imagines comes from its own generator, so its lookahead is a guess about the dice,
 * never a peek at them.
 *
 * How it decides: every plan for this turn (a move, and a shot before or after it) gets a quick score, a one-turn
 * expectimax: the exact chance of each hit the Overmind's response could land on a Skiff ending its move there (Darts
 * and rockets fly fixed courses, so only the dice are open), weighed with the shot's hit and miss, over a learned
 * estimate of the chance to win from where it ends up (V, fitted by tools/hex-sim/fit.js). The best few plans are then
 * played out many times in the model: this turn's dice, the response, a few more turns flown by the quick score, then
 * V. Each plan sees the same imagined dice (common random numbers), so the comparison measures the plan, not the
 * luck, and successive halving spends more playouts on the plans still in contention.
 *
 * Strength is set by the budget (see LEVELS): how many plans reach the playouts, how many playouts each gets, how many
 * turns each looks ahead, and a time cap per decision for slow devices. Level 0 is the quick score alone.
 * docs/autopilot.md has the details and the numbers.
 *
 * Use in the game:
 *   const ap = AstroAutopilot.create(rules);              // rules: see RULE_KEYS
 *   const act = ap.decide(S, {level: 2});                  // at the move or fire step
 *   // act: {type:'fire', dir} | {type:'move', x, y, a} | {type:'hold'} | {type:'somersault'} | {type:'perk'} | {type:'end'}, plus act.ms
 *   // 'perk' means press Use on the banked perk (useBank), then ask again
 * decide() reads S.phase ('move' or 'fire'), S.shot, S.left (thrust left, else S.thrust) and the board; it never
 * changes S. Call it again after each action: a shot's result can change the best move.
 */
(function (root) {
'use strict';

const RULE_KEYS = ['W', 'L', 'MAXROW', 'ZONE_Y', 'WALL_Y', 'SPIRE_Y', 'SPIRES', 'SECTIONS', 'SPEC', 'TUNE',
  'hexStep', 'hexDist', 'hy', 'gunNeed', 'dartStep', 'passed', 'dartFires', 'pickCrossfire', 'rocketLimit'];
/* optional rules, used when the game has them: SALVAGE (perk numbers), nextDart (Darts that launch one a turn),
   LOOP_COST (the Somersault's thrust), dartPath (hunting Darts), WALLROWS (or OUTER_Y and INNER_Y), OM_Y (or OM_WAKE_Y) and ROCKET_Y (rows; defaults 8 and 18, ZONE_Y, ZONE_Y),
   FIGHT_START (v0.48.0: the hex {x,y} the Overmind fight starts on, wherever the Skiff crosses into its zone),
   and what the boss fights need (v0.51.0: no dice in All Range Mode; every mission state carries df): DiceFree (dicefree.js),
   planVolley (overmind.js) and the Gatekeeper's arena: ARENA_Y0, KEEP_Y, KEEP_WAKE, INNER_Y, lanceLines and keeperWays */

/* Budgets. cand: plans that reach the playouts. sims: playouts per plan in the first round of successive halving
   (later rounds double it for the survivors). depth: turns per playout after this one (Infinity = to the end).
   ms: a soft cap on think time per decision (0 = none). */
const LEVELS = [
  { name: 'reflex', cand: 0, sims: 0, depth: 0, ms: 0 },
  { name: 'steady', cand: 6, sims: 8, depth: 3, ms: 400 },
  { name: 'sharp', cand: 8, sims: 16, depth: 3, ms: 1000 },
  { name: 'ace', cand: 12, sims: 24, depth: 5, ms: 2500 }
];

/* a small fast generator for the bot's own imagined dice (mulberry32) */
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const now = (typeof performance !== 'undefined' && performance.now) ? () => performance.now() : () => Date.now();

function create(R) {
  for (const k of RULE_KEYS) if (R[k] === undefined) throw new Error('AstroAutopilot: rules.' + k + ' is missing');
  const { W, L, MAXROW, ZONE_Y, WALL_Y, SPIRE_Y, SPIRES, SPEC } = R;
  const SALV = R.SALVAGE || { ghostPenalty: 1, lockBonus: 1, overchargeRange: 6, supply: { shield: 1, fuel: 3 }, lifetime: 2 };
  const N = W * L;
  /* rows the game keeps as numbers: the walls, where the Overmind starts to respond, where it launches rockets */
  const WALLS = R.WALLROWS || (R.OUTER_Y != null ? [R.OUTER_Y, R.INNER_Y] : [8, 18]),
    OM_Y = R.OM_Y || R.OM_WAKE_Y || ZONE_Y, ROCKET_Y = R.ROCKET_Y || ZONE_Y;
  /* where the Overmind fight starts (rules with FIGHT_START): its board cell, or -1 to stay where the Skiff crossed */
  const START_K = R.FIGHT_START ? R.FIGHT_START.y * W + R.FIGHT_START.x : -1;
  /* the tank holds what a level starts with (TUNE.startFuel; FUEL_MAX if the game names it) */
  const TANK = () => R.FUEL_MAX || R.TUNE.startFuel || 20;
  /* the Gatekeeper's arena (rules with ARENA_Y0): All Range Mode while it stands, a sealed wall behind it */
  const ARENA = R.ARENA_Y0 != null && R.KEEP_Y != null && !!R.lanceLines;
  const ARENA_Y0 = ARENA ? R.ARENA_Y0 : -1, KEEP_Y = ARENA ? R.KEEP_Y : -1, KEEP_WAKE = ARENA ? (R.KEEP_WAKE != null ? R.KEEP_WAKE : R.ARENA_Y0 - 2) : -1;
  const USES = (R.SALVAGE && R.SALVAGE.perkUses) || { overcharge: 3, lock: 3, deflector: 1, coldburn: 3, ghost: 3 };
  /* the game's direction orders matter: the move search keeps the first of equal paths, as the game's does */
  const D = ['N', 'NE', 'SE', 'S', 'SW', 'NW'];
  const FWD = [5, 0, 1];          // NW, N, NE (the game's FWD)
  const ARM = [0, 1, 2, 3, 4, 5];   // the game's DIR6
  const AIM = ['N', 'NE', 'NW', 'SE', 'SW', 'S'];
  const STEP = new Int16Array(6 * N).fill(-1);
  for (let y = 0; y < L; y++) for (let x = 0; x < W; x++) for (let d = 0; d < 6; d++) {
    const [nx, ny] = R.hexStep(x, y, D[d]); if (nx >= 0 && nx < W && ny >= 0 && ny < L) STEP[d * N + y * W + x] = ny * W + nx;
  }
  const DIST = new Int8Array(N * N);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) DIST[i * N + j] = R.hexDist(i % W, (i / W) | 0, j % W, (j / W) | 0);
  const HY = new Float64Array(N); for (let i = 0; i < N; i++) HY[i] = R.hy(i % W, (i / W) | 0);
  const DIRI = {}; D.forEach((d, i) => { DIRI[d] = i; });
  const inZone = y => y >= ZONE_Y;
  const inArena = y => ARENA && y >= ARENA_Y0 && y <= KEEP_Y;
  /* All Range Mode at row y: the approach zone, and the arena while the Gatekeeper stands (ix.arena) */
  const armAt = (ix, y) => inZone(y) || (ix.arena && inArena(y));
  /* the boss fights (st.df): in All Range Mode everything hits and thrust is fixed */
  const DF_ = R.DiceFree, cloneDf = d => d ? Object.assign({}, d, { py: d.py && Object.assign({}, d.py), kp: d.kp && Object.assign({}, d.kp) }) : null;
  const freeAt = (st, y) => !!st.df && (inZone(y) || (inArena(y) && !!(keeperOf(st) || {}).alive));
  const isAir = e => !!SPEC[e.type].air;
  const cfHexes = (st, l) => R.cfLive ? R.cfLive(l, st.ents).hexes : l.hexes;
  /* those that hit at altitude a (DiceFree.strikes): reflected beams pass beneath ALT 3 */
  const hitsAt = (st, l, a) => { const h = cfHexes(st, l); return DF_.strikes({ hexes: h, direct: l.direct }, a); };
  const pOf = need => need > 0 ? Math.max(0, Math.min(6, 7 - need)) / 6 : 0;
  const spireOf = (x, y) => y === SPIRE_Y ? SPIRES.indexOf(x) : -1;
  const liveSecs = om => SPIRES.map((_, i) => i).filter(i => !om.down.includes(i));
  const closedSecs = om => om.shields.concat(om.down);

  /* ---------------- the model's state ---------------- */
  /* a plain copy of what the player can see. Works on the game's S and on the simulator's state alike. */
  function snapshot(S) {
    const ents = S.ents.map(e => {
      const c = { fresh: e.fresh, id: e.id, type: e.type, x: e.x, y: e.y, alt: e.alt | 0, hp: e.hp, alive: !!e.alive, zone: e.zone, wait: !!e.wait, hunt: e.hunt | 0, step: e.step, boss: e.boss, sh: e.sh };
      if (e.type === 'overmind') { c.shields = (e.shields || []).slice(); c.down = (e.down || []).slice(); }
      if (e.type === 'keeper') c.gems = DF_ ? DF_.gemsOf(e).slice() : [];
      return c;
    });
    const s = S.ship;
    return {
      ship: { x: s.x, y: s.y, alt: s.alt, hull: s.hull, fuel: s.fuel },
      cells: S.cells, ents, radar: Object.assign({}, S.radar || {}),
      cf: (S.cf || []).map(l => ({ sec: l.sec, hexes: l.hexes, full: l.full, direct: l.direct })), lance: (S.lance || []).map(l => ({ d: l.d, at: l.at, x: l.x, hexes: l.hexes, full: l.full })), posts: S.posts || [],
      perk: S.perk ? { k: S.perk.k, left: S.perk.left == null ? USES[S.perk.k] || 1 : S.perk.left, cb: S.perk.cb != null ? S.perk.cb : S.perk.k === 'coldburn' ? S.turn | 0 : null } : null,
      bank: S.bank ? { k: S.bank.k || S.bank } : null,
      salv: (S.salv || []).map(c => ({ x: c.x, y: c.y, kind: c.kind, perk: c.perk, bank: !!c.bank, born: c.born, left: c.left })),
      pulse:S.pulse, lab:S.lab, was: S.was || null, df: cloneDf(S.df), turn: S.turn | 0, won: !!S.won, over: null
    };
  }
  function clone(st) {
    const ents = new Array(st.ents.length);
    for (let i = 0; i < ents.length; i++) {
      const e = st.ents[i], c = { fresh: e.fresh, id: e.id, type: e.type, x: e.x, y: e.y, alt: e.alt, hp: e.hp, alive: e.alive, zone: e.zone, wait: e.wait, hunt: e.hunt, step: e.step, boss: e.boss, sh: e.sh };
      if (e.type === 'overmind') { c.shields = e.shields.slice(); c.down = e.down.slice(); }
      if (e.type === 'keeper') c.gems = e.gems;
      ents[i] = c;
    }
    return {
      ship: { x: st.ship.x, y: st.ship.y, alt: st.ship.alt, hull: st.ship.hull, fuel: st.ship.fuel },
      cells: st.cells, ents, radar: Object.assign({}, st.radar), cf: st.cf, lance: st.lance, posts: st.posts,
      perk: st.perk ? { k: st.perk.k, left: st.perk.left, cb: st.perk.cb } : null, bank: st.bank,
      salv: st.salv.map(c => Object.assign({}, c)), pulse:st.pulse, lab:st.lab, was: st.was, df: cloneDf(st.df), turn: st.turn, won: st.won, over: st.over, nextId: st.nextId
    };
  }
  const omOf = st => { for (const e of st.ents) if (e.type === 'overmind') return e; return null; };
  const keeperOf = st => { for (const e of st.ents) if (e.type === 'keeper') return e; return null; };
  const perkOn = (st, k) => !!(st.perk && st.perk.k === k);

  /* per-turn lookups: wall heights and force fields from the cells, ground pieces by hex, air units */
  const statics = new WeakMap();
  /* The board as the Gatekeeper's fall leaves it: the sealed wall's cells (c.seal) gone. Both variants are kept, so a
     playout can kill the Gatekeeper without touching the shared cells; index() picks one by whether it stands. */
  function cellInfo(cells) {
    let c = statics.get(cells); if (c) return c;
    const w = new Int8Array(N), f = new Uint8Array(N), seal = [];
    for (let y = 0; y < L; y++) for (let x = 0; x < W; x++) { const q = cells[y][x]; w[y * W + x] = q.w; f[y * W + x] = q.f; if (q.seal) seal.push(y * W + x); }
    /* how far (x,a) is from a way through each wall row: gate[wr][x*4+a] */
    const gates = (w, f) => {
      const gate = {};
      for (const wr of WALLS) {
        const g = new Float64Array(W * 4);
        for (let x = 0; x < W; x++) for (let a = 0; a < 4; a++) {
          let bd = 99;
          for (let gx = 0; gx < W; gx++) for (let ga = 0; ga < 4; ga++) { const k = wr * W + gx; if (w[k] > ga || (f[k] >> ga & 1)) continue; const d = Math.abs(gx - x) + Math.abs(ga - a) * 0.4; if (d < bd) bd = d; }
          g[x * 4 + a] = bd;
        }
        gate[wr] = g;
      }
      return gate;
    };
    c = { w, f, gate: gates(w, f), sealed: seal.length > 0 };
    if (seal.length) { const w2 = w.slice(), f2 = f.slice(); for (const k of seal) { w2[k] = 0; f2[k] = 0; } c.open = { w: w2, f: f2, gate: gates(w2, f2) }; }
    else c.open = c;
    statics.set(cells, c); return c;
  }
  const IXS = { g: new Int16Array(N), gh: new Int8Array(N), cfN: new Int8Array(N) };   // scratch for playouts
  function index(st, scratch) {
    const cs = cellInfo(st.cells), air = [];
    let kp = null; for (const e of st.ents) if (e.type === 'keeper') { kp = e; break; }
    const arena = ARENA && (!kp || kp.alive), ci = kp && !kp.alive ? cs.open : cs;
    let g, gh, cfN;
    if (scratch) { g = scratch.g.fill(-1); gh = scratch.gh.fill(0); cfN = scratch.cfN.fill(0); }
    else { g = new Int16Array(N).fill(-1); gh = new Int8Array(N); cfN = new Int8Array(N); }
    const guns = [], darts = [], rockets = [], picks = [];
    let nGens = 0, om = null, waiting = 0;
    for (let i = 0; i < st.ents.length; i++) {
      const e = st.ents[i];
      if (e.type === 'overmind') { om = e; continue; }
      if (!e.alive) continue;
      if (e.type === 'keeper') { const k = e.y * W + e.x; g[k] = i; gh[k] = SPEC.keeper ? SPEC.keeper.h : 3; continue; }
      if (isAir(e)) { air.push(i); if (e.type === 'fighter') { darts.push(i); if (e.wait) waiting++; } else rockets.push(i); continue; }
      const k = e.y * W + e.x; if (g[k] < 0) g[k] = i; const h = SPEC[e.type].h; if (h > gh[k]) gh[k] = h;
      if (e.type === 'turret' || e.type === 'flak') guns.push(i);
      else if (e.type === 'fuel' || e.type === 'repair') picks.push(i);
      else if (e.type === 'gen' && !e.boss) nGens++;
    }
    // a warned crossfire line ends on the first ground piece in its path (v0.42.2), so a piece shot down lets it run on
    for (const l of st.cf) for (const [hx, hy] of cfHexes(st, l)) cfN[hy * W + hx] = 1;
    for (const l of st.cf) for (const [hx, hy] of hitsAt(st, l, 3)) cfN[hy * W + hx] = 2;   // 2: at ALT 3 too
    // the lines the Gatekeeper stomps when the turn ends (lnN), at every altitude, and the plasma flares burning now (pst)
    const lnN = new Uint8Array(N); for (const l of st.lance || []) for (const [hx, hy] of cfHexes(st, l)) lnN[hy * W + hx] = 1;
    const pst = new Uint8Array(N); for (const p of st.posts || []) pst[p.y * W + p.x] = 1;
    const shut = om ? closedSecs(om) : [];
    const nSh = om ? om.shields.length : 0, nOpen = om ? SPIRES.length - shut.length : 0;
    // the ground pieces a homing rocket steers around (v0.44.4): gh without the Gatekeeper
    const rh = Int8Array.from(gh); if (kp && kp.alive) rh[kp.y * W + kp.x] = 0;
    return { w: ci.w, f: ci.f, gate: ci.gate, sealed: cs.sealed && !(kp && !kp.alive), g, gh, rh, air, om, kp, kpI: kp ? st.ents.indexOf(kp) : -1, arena, guns, darts, rockets, picks, cfN, lnN, pst, shut, nSh, nOpen, nGens, waiting };
  }

  /* ---------------- moves: the game's moveSearch ---------------- */
  const MS = { bs: new Int32Array(N * 4), ns: new Int32Array(N * 4), best: new Array(N * 4), next: new Array(N * 4), t: 0 };
  const better = (h, c, k, q) => h < q.haz || (h === q.haz && (c < q.climb || (c === q.climb && k < q.cost)));
  function moves(st, ix, thrust) {
    const s = st.ship, k0 = s.y * W + s.x, bs = MS.bs, ns = MS.ns, best = MS.best, next = MS.next;
    const tb = ++MS.t; let tn;
    const st0 = { k: k0, a: s.alt, cost: 0, haz: 0, zap: 0, ram: 0, burn: 0, climb: 0, rams: null, par: null };
    const order = [k0 * 4 + s.alt]; bs[order[0]] = tb; best[order[0]] = st0;
    let front = [st0];
    for (let t = 0; t < thrust && front.length; t++) {
      tn = ++MS.t; const nlist = [];
      for (const n of front) {
        const ny0 = (n.k / W) | 0, am = armAt(ix, ny0), dirs = am ? ARM : FWD, nd = dirs.length;
        // no step leaves the arena or the approach zone backwards (their edge force field)
        const floor = am && inArena(ny0) ? ARENA_Y0 * W : am && inZone(ny0) ? ZONE_Y * W : 0;
        for (let j = 0; j < nd + 2; j++) {
          let k = n.k, a = n.a;
          if (j < nd) { k = STEP[dirs[j] * N + n.k]; if (k < floor || k >= (MAXROW + 1) * W) continue; }
          else if (j === nd) { if (a >= 3) continue; a++; } else { if (a <= 0) continue; a--; }
          if (ix.w[k] > a || a < ix.gh[k]) continue;
          let zap = n.zap, ram = n.ram, rams = n.rams;
          if (ix.f[k] >> a & 1) zap++;
          const burn = n.burn + (a < DF_.FLARE && (k !== n.k || n.a >= DF_.FLARE) ? ix.pst[k] : 0);   // one shield for every flare it flies into (DiceFree.sears)
          for (const ai of ix.air) {
            const e = st.ents[ai];
            if (e.alt === a && e.y * W + e.x === k && !(rams && rams.includes(e.id))) { ram++; rams = rams ? rams.concat([e.id]) : [e.id]; break; }
          }
          const haz = zap + ram + burn, climb = n.climb + (a > n.a ? 1 : 0), cost = n.cost + 1, kk = k * 4 + a;
          const inN = ns[kk] === tn, inB = bs[kk] === tb;
          const bN = !inN || better(haz, climb, cost, next[kk]), bB = !inB || better(haz, climb, cost, best[kk]);
          if (!bN && !bB) continue;
          const nn = { k, a, cost, haz, zap, ram, burn, climb, rams, par: n };
          if (bN) { if (!inN) { ns[kk] = tn; nlist.push(kk); } next[kk] = nn; }
          if (bB) { if (!inB) { bs[kk] = tb; order.push(kk); } best[kk] = nn; }
        }
      }
      front = nlist.map(kk => next[kk]);
    }
    const out = [], hold = armAt(ix, s.y);
    for (const kk of order) {
      const n = best[kk]; if (n.cost === 0 && !hold) continue;
      n.x = n.k % W; n.y = (n.k / W) | 0; n.fuel = 1 + n.climb; out.push(n);
      // n.x, n.y stay the hex to click; n.k is where the Skiff ends up, which is what the scoring reads
      if (START_K >= 0 && !inZone(s.y) && inZone(n.y)) { n.end = n.k; n.k = START_K; }
    }
    // the Somersault (rules with LOOP_COST): outside the zone, loop through the altitude above (below, from ALT 3) and
    // back to the same hex and altitude, for LOOP_COST thrust and 1 fuel; zaps and rams on the way as on any path
    if (R.LOOP_COST && !hold && thrust >= R.LOOP_COST) {
      const top = s.alt < 3 ? s.alt + 1 : s.alt - 1;
      if (!(ix.w[k0] > top || top < ix.gh[k0])) {
        let zap = (ix.f[k0] >> top & 1) + (ix.f[k0] >> s.alt & 1), ram = 0, rams = null;
        for (const ai of ix.air) { const e = st.ents[ai]; if (e.alt === top && e.y * W + e.x === k0) { ram = 1; rams = [e.id]; break; } }
        const mid = { k: k0, a: top, cost: 1, haz: 0, zap: 0, ram: 0, climb: 0, rams: null, par: st0 };
        out.push({ k: k0, a: s.alt, cost: R.LOOP_COST, haz: zap + ram, zap, ram, climb: 0, rams, par: mid, loop: true, x: s.x, y: s.y, fuel: 1 });
      }
    }
    return out;
  }
  function pathOf(n) { const p = []; for (let q = n; q && q.par; q = q.par) { const k = q.end != null ? q.end : q.k; p.push([k % W, (k / W) | 0, q.a]); } return p.reverse(); }

  /* ---------------- the ray: the game's laser() ---------------- */
  function ray(st, ix, x, y, a, d) {
    const over = perkOn(st, 'overcharge'), Rr = over ? SALV.overchargeRange : 4, near = over ? 3 : 2, lock = perkOn(st, 'lock');
    // in All Range Mode the ray stays inside the zone it's fired from (the game's armClip)
    const clip = !armAt(ix, y) ? 0 : inZone(y) ? 1 : 2;
    const free = !!st.df && armAt(ix, y);
    let k = y * W + x;
    for (let r = 1; r <= Rr; r++) {
      k = STEP[d * N + k]; if (k < 0) return null;
      const cx = k % W, cy = (k / W) | 0;
      if (clip === 1 ? !inZone(cy) : clip === 2 ? !inArena(cy) : false) return null;
      let need = r <= near ? 3 : 4; if (lock) need = Math.max(2, need - SALV.lockBonus); if (free) need = 1;
      if (cy >= SPIRE_Y) {
        const sec = spireOf(cx, cy);
        if (sec >= 0 || cy >= WALL_Y) {
          const om = ix.om; if (!om || !om.alive) return null;
          const sh = om.shields.includes(sec);   // a shielded spire is a target too, and the hit breaks the shield
          if (a >= 3 || sec < 0 || om.down.includes(sec) || (sh && !free)) return null;
          return { e: om, i: st.ents.indexOf(om), sec, r, need, d, sh: sh && !lock, pierce: sh && lock, free };
        }
      }
      if (ix.w[k] > a) return null;
      let hit = -1;
      if (ix.g[k] >= 0 && a < SPEC[st.ents[ix.g[k]].type].h) hit = ix.g[k];
      for (const ai of ix.air) { const e = st.ents[ai]; if (e.alt === a && e.y * W + e.x === k && (hit < 0 || ai < hit)) hit = ai; }
      if (hit >= 0) { const e = st.ents[hit], sh = !!e.sh, pierce = sh && free && lock;
        let gem; if (e.type === 'keeper') { gem = DF_.GEM_AT[D[d]]; if (a < DF_.GEM_LOW || !e.gems.includes(gem)) return null; }   // each crystal only along its own line, and not from ALT 0
        return { e, i: hit, sec: -1, r, need, d, gem, sh: sh && !pierce, pierce, free }; }
      if (ix.f[k] >> a & 1) return null;
    }
    return null;
  }
  /* every line with a target from (x,y,a): N only outside All Range Mode, six ways inside */
  function shots(st, ix, x, y, a) {
    const out = [];
    for (const dn of armAt(ix, y) ? AIM : ['N']) { const h = ray(st, ix, x, y, a, DIRI[dn]); if (h) { h.dir = dn; out.push(h); } }
    return out;
  }

  /* ---------------- resolving a turn in the model ---------------- */
  const d6 = rnd => 1 + Math.floor(rnd() * 6);
  /* hit=true for enemy fire and Dart rams, which a Deflector absorbs */
  function damage(st, hit) { if (hit && perkOn(st, 'deflector')) { st.perk = null; return; } st.ship.hull--; if (st.ship.hull <= 0) st.over = 'lost'; }
  function kill(st, e) {
    e.alive = false; const s = st.ship;
    if (e.boss) { s.fuel = Math.max(s.fuel, Math.min(TANK(), s.fuel + DF_.FUEL)); DF_.shot(st.df, e.boss); if (e.boss === 'gk') { const kp = keeperOf(st); if (kp) kp.sh = 0; } return; }
    if (e.type === 'gen') {
      const d = st.df, om = omOf(st); d.gens++;
      if (!d.py) { d.n = Math.max(0, d.shields - d.gens); om.shields = om.shields.slice(0, d.n); }
      return;
    }
    if (e.type === 'fuel') s.fuel = Math.max(s.fuel, Math.min(TANK(), s.fuel + 4));
    else if (e.type === 'repair') s.hull = Math.min(4, s.hull + 1);
    else if (e.type === 'radar') st.radar[e.zone] = true;
    else if (e.type === 'overmind') { st.won = true; st.over = 'won'; }
    else if (e.type === 'keeper') {
      // the wall sinks (index() switches to the open board), the wreck gives fuel, the banked perk drops in a canister
      s.fuel = Math.min(TANK(), s.fuel + (R.TUNE.keeperFuel || 0)); st.lance = []; st.posts = [];
      for (const q of st.ents) if (q.boss === 'gk') q.alive = false;
      st.salv = st.salv.concat([{ x: e.x, y: e.y, kind: 'perk', perk: '?', bank: true, born: st.turn, left: SALV.lifetime || 2 }]);
    }
  }
  /* one use of the running perk k; the last one ends it */
  function spend(st, k) { if (perkOn(st, k) && --st.perk.left <= 0) st.perk = null; }
  function fire(st, h, v) {
    // a shot, hit or miss; in a boss fight Targeting lock waits for a shield, and going through one ends it
    if (h.pierce) st.perk = null;
    else if (st.perk && (st.perk.k === 'overcharge' || (st.perk.k === 'lock' && !h.free)) && --st.perk.left <= 0) st.perk = null;
    if (v < h.need) return false;
    const e = st.ents[h.i];
    if (h.sh) { if (e.type === 'keeper') e.sh = 0; else { e.shields = e.shields.filter(i => i !== h.sec); st.df.n = Math.max(0, st.df.n - 1); } return true; }
    // a destroyed crystal takes its warned line with it
    if (h.gem) { e.gems = e.gems.filter(d => d !== h.gem); e.hp = e.gems.length; st.lance = st.lance.filter(l => l.d !== h.gem); } else e.hp--;
    // a knocked-out spire's warned fan never fires (v0.44.4)
    if (e.type === 'overmind') { e.down.push(h.sec); if (h.pierce) e.shields = e.shields.filter(i => i !== h.sec); st.cf = st.cf.filter(l => l.sec !== h.sec); if (e.hp <= 0) kill(st, e); }
    else if (e.hp <= 0) kill(st, e);
    return true;
  }
  function fly(st, n) {
    const s = st.ship, ci = cellInfo(st.cells), outside = !inZone(s.y);
    s.fuel = Math.max(0, s.fuel - n.fuel);
    for (const [x, y, a] of pathOf(n)) {
      const moved = x !== s.x || y !== s.y, was = { x: s.x, y: s.y, alt: s.alt }; s.x = x; s.y = y; s.alt = a;
      for (const e of st.ents) if (e.alive && isAir(e) && e.x === x && e.y === y && e.alt === a) { e.alive = false; s.hull--; if (s.hull <= 0) st.over = 'lost'; break; }
      if (ci.f[y * W + x] >> a & 1) { s.hull--; if (s.hull <= 0) st.over = 'lost'; }
      if (s.hull > 0 && st.posts.length && DF_.sears(was, s, (px, py) => st.posts.some(p => p.x === px && p.y === py))) damage(st, true);
      if (s.hull > 0 && moved) { const c = st.salv.findIndex(q => q.x === x && q.y === y); if (c >= 0 && (st.salv[c].kind !== 'perk' || st.salv[c].bank || activate(st, st.salv[c].perk))) collect(st, c); }
      if (s.hull <= 0) break;
    }
    if (!st.over && s.fuel <= 0) st.over = 'lost';
    if (!st.over && START_K >= 0 && outside && inZone(s.y)) { s.x = START_K % W; s.y = (START_K / W) | 0; if (st.df && !st.df.py) openFree(st, 'om'); }
  }
  function collect(st, i) {
    const c = st.salv[i], s = st.ship; st.salv.splice(i, 1);
    if (c.kind === 'shield') s.hull = Math.min(4, s.hull + SALV.supply.shield);
    else if (c.kind === 'fuel') s.fuel = Math.max(s.fuel, Math.min(TANK(), s.fuel + SALV.supply.fuel));
    else if (c.bank) st.bank = { k: c.perk };
    else if (c.perk) st.perk = { k: c.perk, left: USES[c.perk] || 1 };
  }
  /* a second perk while one runs: the game asks Keep or Activate now. The bot swaps when the new perk is worth more than
     what is left of the old one (a perk's worth by kind, times the share of its uses left); the same perk tops up. */
  const PW = { deflector: 1, lock: .8, overcharge: .7, ghost: .5, coldburn: .4, '?': .6 };
  const activate = (st, nk) => { const o = st.perk; return !o || o.k === nk || (PW[nk] || .5) > (PW[o.k] || .5) * o.left / (USES[o.k] || 1); };
  /* press Use on the banked perk (an unknown one, '?', does nothing in the model) */
  function useBank(st) { const b = st.bank; if (!b) return; st.bank = null; st.perk = b.k === '?' ? null : { k: b.k, left: USES[b.k] || 1 }; }
  /* the bot's habit with a banked perk, the simulator's greedy bot's: in the Overmind's zone, or a Deflector at 1 shield */
  const bankNow = st => !!st.bank && (inZone(st.ship.y) || (st.bank.k === 'deflector' && st.ship.hull <= 1)) && activate(st, st.bank.k);
  const stepTo = (a, b) => a + Math.sign(b - a);
  /* a homing rocket's next hex, the game's rocketStep: since v0.44.4 it steers around hexes a ground piece holds
     (held[k] > 0, the piece's height; the Gatekeeper isn't one), takes the free hex closing on tk most, else sidesteps to
     a free hex no further away that isn't prev, else holds. The Skiff's hex tk is never skipped. */
  function rocketToward(k, tk, held, prev) {
    if (k === tk) return k; const free = nk => nk === tk || !held[nk]; let best = k, bd = DIST[k * N + tk];
    for (let d = 0; d < 6; d++) { const nk = STEP[d * N + k]; if (nk < 0 || !free(nk)) continue; const dd = DIST[nk * N + tk]; if (dd < bd) { bd = dd; best = nk; } }
    if (best === k) for (let d = 0; d < 6; d++) { const nk = STEP[d * N + k]; if (nk >= 0 && nk !== prev && free(nk) && DIST[nk * N + tk] === bd) return nk; }
    return best;
  }
  /* the heights of the ground pieces a rocket steers around, by hex */
  function rocketHeld(st) {
    const h = new Int8Array(N);
    for (const e of st.ents) if (e.alive && !isAir(e) && e.type !== 'overmind' && e.type !== 'keeper') { const k = e.y * W + e.x; h[k] = Math.max(h[k], SPEC[e.type].h); }
    return h;
  }
  /* a rocket's altitude after a step to hex k: one level toward a, and at least as high as a ground piece there */
  const rocketAlt = (ma, a, held, k) => Math.max(stepTo(ma, a), held[k]);
  /* a boss's Pylon counts down, then the Overmind places its shields or the Gatekeeper walks (the game's bossReply) */
  function openFree(st, boss) { const at = DF_.open(R, st.df, boss, taken(st)); if (at) raisePylon(st, DF_.spots(R, boss)[at - 1], boss); }
  function raisePylon(st, [x, y], boss) { st.ents.push({ type: 'gen', boss, x, y, alt: 0, hp: 1, alive: true, id: -(st.ents.length + 1) }); }
  const taken = st => (x, y) => (st.ship.x === x && st.ship.y === y) || st.ents.some(e => e.alive && e.type !== 'overmind' && e.x === x && e.y === y);
  /* where a boss takes the Skiff to be while Ghost signal runs: where it started the turn (the game's ghostAim) */
  const ghostAim = st => st.df && perkOn(st, 'ghost') && armAt(index(st), st.ship.y) ? DF_.fooled(st.was, st.ship, y => armAt(index(st), y) && inZone(y) === inZone(st.ship.y)) : null;
  /* what your ray can hit of boss e: from here, and after each move next turn's thrust allows. f reads the hits found. */
  function sights(st, e, f) {
    const from = ghostAim(st); if (from) st = Object.assign({}, st, { perk: st.perk, was: null, ship: Object.assign({}, st.ship, { x: from.x, y: from.y, alt: from.alt }) });
    const s = st.ship, ix = index(st), hit = (x, y, a) => { const o = []; for (let d = 0; d < 6; d++) { const h = ray(st, ix, x, y, a, d); if (h && h.e === e && !o.includes(h.sec)) o.push(h.sec); } return o; };
    const reach = []; for (const n of moves(st, ix, DF_.THRUST)) if (n.cost && !n.haz) { const secs = hit(n.x, n.y, n.a); if (secs.length) reach.push({ cost: n.cost, secs }); }
    return f(hit(s.x, s.y, s.alt), reach);
  }
  function freeShields(st, om) {
    const live = liveSecs(om);
    if (!st.df.py) openFree(st, 'om');
    const what = DF_.tick(R, st.df, live.length, st.ship, taken(st));
    if (what === 'rise') raisePylon(st, DF_.spots(R, 'om')[st.df.py.at - 1], 'om');
    om.shields = !st.df.n ? [] : sights(st, om, (now, reach) => DF_.guard(live, st.df.n, now, reach));
  }
  function freeKeeper(st, kp) {
    const s = st.ship, d = st.df;
    if (!d.kp) { openFree(st, 'gk'); kp.sh = 1; }
    const what = DF_.clock(R, d, 'gk', s, taken(st), !kp.sh);
    if (what === 'rise') raisePylon(st, DF_.spots(R, 'gk')[d.kp.at - 1], 'gk');
    if (DF_.guarded(d)) kp.sh = 1;   // its Pylon is its shield
    const trod = nx => R.lanceLines(nx, st.ents).some(l => l.stop && l.stop.type === 'gen');
    kp.x = DF_.stride(R, R.keeperWays(kp.x, kp.step, s, kp.gems), nx => { kp.x = nx; return sights(st, kp, (now, reach) => ({ now: now.length > 0, costs: reach.map(o => o.cost), trod: trod(nx) })); }).x;
  }
  /* the Overmind's response, in the game's order. rnd: the bot's own dice. */
  function enemy(st, rnd) {
    const s = st.ship, T = R.TUNE, ci = cellInfo(st.cells), sk = s.y * W + s.x;
    if (R.nextDart) {   // Darts that launch one a turn (rules with nextDart): drop waiting ones left behind, launch one
      for (const f of st.ents) if (f.alive && f.type === 'fighter' && f.wait && R.passed(f, s)) f.alive = false;
      const go = R.nextDart(st.ents, s); if (go) { go.wait = false; if (R.dartPath) go.hunt = T.dartHunt; }
    }
    for (const f of st.ents) {
      if (!f.alive || f.type !== 'fighter' || f.wait || f.y - s.y > 8) continue;
      if (R.dartPath) {   // hunting Darts (rules with dartPath): a few turns on dartPath's course, then they break off
        if (!(f.hunt > 0)) { f.alive = false; continue; }
        f.hunt--;
        for (const [nx, ny, na] of R.dartPath(f, s, st.ents)) {
          f.x = nx; f.y = ny; f.alt = na;
          if (nx === s.x && ny === s.y && na === s.alt) { damage(st, true); f.alive = false; break; }
        }
        if (!f.alive) { if (st.over) return; continue; }
        // its shot is stopped like your ray (v0.26.7): another piece, a wall or a force field in its line
        if (f.alt === s.alt && R.dartFires(f, s, st.ents, st.cells)) { if (d6(rnd) >= 4) damage(st, true); if (st.over) return; }
        continue;
      }
      for (let i = 0; i < 2 && f.alive; i++) {
        const [nx, ny] = R.dartStep(f.x, f.y, s.x); f.x = nx; f.y = ny; f.alt = stepTo(f.alt, s.alt);
        if (f.x === s.x && f.y === s.y && f.alt === s.alt) { damage(st, true); f.alive = false; }
      }
      if (!f.alive) { if (st.over) return; continue; }
      if (R.passed(f, s) || f.y < 0) { f.alive = false; continue; }
      if (f.alt === s.alt && R.dartFires(f, s)) { if (d6(rnd) >= 4) damage(st, true); if (st.over) return; }
    }
    const r0 = perkOn(st, 'ghost') ? SALV.ghostPenalty : 0;
    let fired = false;
    for (const e of st.ents) {
      if (!e.alive || (e.type !== 'turret' && e.type !== 'flak')) continue;
      const need = R.gunNeed(e, s.x, s.y, s.alt, (st.radar[e.zone] ? 1 : 0) + r0);
      if (need) { fired = true; if (d6(rnd) >= need) damage(st, true); if (st.over) return; }
    }
    const aim = ghostAim(st);
    if (fired && !aim) spend(st, 'ghost');   // one use a turn the guns fire at you, however many (or a boss is fooled, below)
    // the Gatekeeper, once you're 2 rows short of its arena: it stomps the lines it warned of last turn, takes the
    // walk it showed, then it warns of its next lines and rolls its next walk (the bot's own guess at a hidden die)
    const kp = ARENA ? keeperOf(st) : null;
    if (kp && kp.alive && s.y >= KEEP_WAKE && s.y <= KEEP_Y) {
      const lines = st.lance.map(l => Object.assign({}, l, R.cfLive(l, st.ents)));
      if (lines.some(l => l.hexes.some(([hx, hy]) => hx === s.x && hy === s.y))) { damage(st, true); if (st.over) return; }
      const lit = DF_.erupt(st.df, lines, st.posts); st.posts = lit.posts;
      if (lit.pylon) { const e = st.ents.find(q => q.alive && q.id === lit.pylon.id); if (e) { kill(st, e); DF_.trodden(st.df, 'gk'); } }
      freeKeeper(st, kp);
      st.lance = DF_.stomps(R, kp.x, s, st.ents, st.cells, st.posts, ghostAim(st), st.df.mark);
      kp.step = R.strideOf(d6(rnd));
    } else { st.lance = []; st.posts = []; }
    const om = omOf(st);
    const finale = T.altitudeFinale && om && om.hp === 1 && !st.lab?.rockets && R.altitudeVolley;
    if (om && om.alive && s.y >= OM_Y) {
      for (const m of st.ents) {
        if (!m.alive || m.type !== 'missile') continue;
        let mk = m.y * W + m.x, pk = -1; const held = rocketHeld(st);
        for (let i = 0; i < R.rocketLimit(m) && m.alive; i++) {
          const nk = rocketToward(mk, sk, held, pk); pk = mk; mk = nk; const na = rocketAlt(m.alt, s.alt, held, mk); m.x = mk % W; m.y = (mk / W) | 0; m.alt = na;
          if (ci.w[mk] > na || (ci.f[mk] >> na & 1)) { m.alive = false; break; }
          if (mk === sk && na === s.alt) { m.alive = false; damage(st, true); break; }
        }
        m.fresh = false;
        if (m.alive && R.passed(m, s)) m.alive = false;
        if (st.over) return;
      }
      if (st.pulse === s.alt) {
        damage(st, true);
        if (st.over) return;
      } else for (const l of st.cf) {
        if (hitsAt(st, l, s.alt).some(([hx, hy]) => hx === s.x && hy === s.y)) { damage(st, true); if (st.over) return; break; }
      }
      st.pulse = null; st.cf = [];
      freeShields(st, om);
      let rockets = 0; for (const e of st.ents) if (e.alive && e.type === 'missile') rockets++;
      if (!finale && s.y >= ROCKET_Y && rockets < st.df.rockets) {
        const open = liveSecs(om).sort((a, b) => Math.abs(SPIRES[a] - s.x) - Math.abs(SPIRES[b] - s.x));
        if (open.length) {
          const sx = SPIRES[open[0]], mx = sx === 0 ? 1 : sx === W - 1 ? W - 2 : sx + (s.x >= sx ? 1 : -1);
          st.ents.push({ id: -(st.ents.length + 1), fresh: true, type: 'missile', x: mx, y: SPIRE_Y, alt: Math.min(2, s.alt), hp: 1, alive: true });
        }
      }
    }
    if (om && om.alive && s.y >= OM_Y) {
      st.cf = R.planVolley(s,om,st.ents,st.turn,st.lab || {},aim || s);
      if (finale) {
        const plan = R.altitudeVolley(s,st.ents,st.cells,st.cf,aim || s);
        st.cf = plan.fan; st.pulse = plan.pulse;
      }
    }
    if (aim) spend(st, 'ghost');
    st.was = { x: s.x, y: s.y, alt: s.alt };
    for (let i = st.salv.length - 1; i >= 0; i--) { const c = st.salv[i]; if (c.born >= st.turn) continue; c.left--; if (c.left <= 0) st.salv.splice(i, 1); }
    // perks count uses (v0.37.0), not turns: Cold burn spends the roll it boosted, here at the end of the turn
    if (st.perk && st.perk.k === 'coldburn' && st.perk.cb === st.turn) spend(st, 'coldburn');
    st.turn++;
  }

  /* ---------------- the one-turn heuristic ---------------- */
  /* chance of losing at least k shields to independent hits with chances ps */
  function tail(ps, k) {
    if (k <= 0) return 1; const P = new Float64Array(k + 1); P[0] = 1;   // P[j] = chance of exactly j (P[k] = k or more)
    for (const p of ps) { for (let j = k; j >= 1; j--) P[j] = j === k ? P[j] + P[j - 1] * p : P[j] * (1 - p) + P[j - 1] * p; P[0] *= 1 - p; }
    return P[k];
  }
  /* what the Overmind's response would do to a Skiff that ends its move at (x,y,a): a list of {p, i} hit chances
     (i: the piece's index, so a shot that kills it removes its threat). Dart and rocket flight is deterministic. */
  const TP = new Float64Array(64), TI = new Int16Array(64), DF = { x: 0, y: 0, alt: 0 }, DS = { x: 0, y: 0, alt: 0 };
  function threatsAt(st, ix, n) {
    const x = n.k % W, y = (n.k / W) | 0, a = n.a, k = n.k; let c = 0;
    let go = null;
    if (R.nextDart && ix.waiting) { DS.x = x; DS.y = y; go = R.nextDart(st.ents, DS); }
    for (const i of ix.darts) {
      const f = st.ents[i]; if (f.y - y > 8 || (f.wait && f !== go)) continue;
      if (n.rams && n.rams.includes(f.id)) continue;
      if (R.dartPath) {
        if (!f.wait && !(f.hunt > 0)) continue;   // breaks off this turn
        DS.x = x; DS.y = y; DS.alt = a;
        let rammed = false, ex = f.x, ey = f.y, ea = f.alt;
        for (const [nx, ny, na] of R.dartPath(f, DS, st.ents)) { ex = nx; ey = ny; ea = na; if (nx === x && ny === y && na === a) { rammed = true; break; } }
        if (rammed) { TP[c] = 1; TI[c++] = i; continue; }
        if (ea === a) {   // fire from where it ends up: move it there for the check, then put it back
          const ox = f.x, oy = f.y, oa = f.alt; f.x = ex; f.y = ey; f.alt = ea;
          const fires = R.dartFires(f, DS, st.ents, st.cells); f.x = ox; f.y = oy; f.alt = oa;
          if (fires) { TP[c] = .5; TI[c++] = i; }
        }
        continue;
      }
      let fx = f.x, fy = f.y, fa = f.alt, rammed = false;
      for (let j = 0; j < 2; j++) { fy--; if (x > fx) { if (fx & 1) fy++; fx++; } else if (x < fx) { if (fx & 1) fy++; fx--; } fa = stepTo(fa, a); if (fx === x && fy === y && fa === a) { rammed = true; break; } }
      if (rammed) { TP[c] = 1; TI[c++] = i; continue; }
      if (fy < 0 || fa !== a) continue; const fk = fy * W + fx; if (HY[fk] < HY[k]) continue;
      DF.x = fx; DF.y = fy; DS.x = x; DS.y = y;
      if (R.dartFires(DF, DS)) { TP[c] = .5; TI[c++] = i; }
    }
    const r0 = perkOn(st, 'ghost') ? SALV.ghostPenalty : 0;
    if (ix.kp && ix.kp.alive && ix.lnN[k] && y >= KEEP_WAKE && y <= KEEP_Y) { TP[c] = 1; TI[c++] = ix.kpI; }
    for (const i of ix.guns) {
      const e = st.ents[i]; if (DIST[(e.y * W + e.x) * N + k] > 2) continue;
      const need = R.gunNeed(e, x, y, a, (st.radar[e.zone] ? 1 : 0) + r0); if (need) { TP[c] = pOf(need); TI[c++] = i; }
    }
    const om = ix.om;
    if (om && om.alive && y >= OM_Y) {
      for (const i of ix.rockets) {
        const m = st.ents[i];
        if (n.rams && n.rams.includes(m.id)) continue;
        let mk = m.y * W + m.x, ma = m.alt, pk = -1;
        for (let j = 0; j < R.rocketLimit(m); j++) {
          const nk = rocketToward(mk, k, ix.rh, pk); pk = mk; mk = nk; ma = rocketAlt(ma, a, ix.rh, mk);
          if (ix.w[mk] > ma || (ix.f[mk] >> ma & 1)) break;
          if (mk === k && ma === a) { TP[c] = 1; TI[c++] = i; break; }
        }
      }
      if (a === st.pulse) { TP[c] = 1; TI[c++] = -1; }
      else if (ix.cfN[k] > (a > 2 ? 1 : 0)) { TP[c] = 1; TI[c++] = -1; }
    }
    return c;
  }
  /* ---------------- the value estimate ---------------- */
  /* A position's chance to win, as a logistic model over a few features of it. The weights were fitted by
     tools/hex-sim/fit.js from missions flown in the model (outcome: won or not), so they say what the heuristic's
     own continuation makes of a position. q: {x,y,a,fuel,hull,hp,sh,open,gens,pods,reps,rocket}. */
  const FEATS = ['bias', 'rows', 'close', 'slackNeg', 'slackPos', 'fuel', 'h1', 'h2', 'h3', 'hp', 'shields', 'open', 'gens', 'pods', 'reps', 'rocket', 'gate', 'spire', 'podLine', 'alt3', 'closeHull', 'closeSlackNeg', 'closeHp', 'closeSpire',
    'keeperHp', 'keeperLine', 'bank'];
  let WV = [1.33, -0.965, 0.871, 1.014, 0.389, 1.171, -1.863, -1.052, -0.363, -1.075, -1.438, -0.5, 0.844, 0.643, 0.081, -0.217, -0.556, 0.044, 0.219, -0.023, 1.29, 1.686, -1.401, -0.467,
    -0.8, -0.3, 0.3];
  const NF = FEATS.length, FV = new Float64Array(NF);
  let LOOP_TAX = 0.03;
  /* fuel pods on the board: TUNE.fuelPods in each of Sectors A and B (3 each before v0.24.0) */
  const PODS = 2 * (R.TUNE.fuelPods || 3);
  const fuelNeed = (y, hp, khp) => Math.max(0, ZONE_Y - y) / 2.6 + 2 + hp * 1.6 + khp * 1.5;
  /* KD[gem][kx*N+k]: hexes from k to the nearest arena hex with a line (4 hexes) to that crystal of a Gatekeeper at column kx */
  const KD = {};
  if (ARENA) for (const d of [0, 1, 5]) {
    const at = KD[DF_.GEM_AT[D[d]]] = new Int8Array(W * N);
    for (let kx = 0; kx < W; kx++) {
      const kk = KEEP_Y * W + kx, on = [];
      for (let y = ARENA_Y0; y <= KEEP_Y; y++) for (let x = 0; x < W; x++) {
        const k0 = y * W + x; let k = k0;
        for (let r = 1; r <= 4; r++) { k = STEP[d * N + k]; if (k < 0 || !inArena((k / W) | 0)) break; if (k === kk) { on.push(k0); break; } }
      }
      for (let k = 0; k < N; k++) { let bd = 9; for (const h of on) bd = Math.min(bd, DIST[k * N + h]); at[kx * N + k] = bd; }
    }
  }
  /* close ramps from 0 at row 21 to 1 at the approach zone, so no feature jumps at its edge */
  function featsOf(q, f) {
    const close = Math.max(0, Math.min(1, (q.y - (ZONE_Y - 8)) / 8)), slack = q.fuel - fuelNeed(q.y, q.hp, q.khp);
    f[0] = 1; f[1] = Math.max(0, ZONE_Y - q.y) / ZONE_Y; f[2] = close;
    f[3] = Math.min(0, slack) / 5; f[4] = Math.min(6, Math.max(0, slack)) / 6; f[5] = q.fuel / TANK();
    f[6] = q.hull === 1 ? 1 : 0; f[7] = q.hull === 2 ? 1 : 0; f[8] = q.hull === 3 ? 1 : 0;
    f[9] = q.hp / 5; f[10] = q.sh / 2; f[11] = q.open / 5; f[12] = q.gens / 3; f[13] = q.pods / PODS; f[14] = q.reps / 3;
    f[15] = q.rocket; f[16] = q.gate; f[17] = q.spire / 4; f[18] = q.podLine; f[19] = q.y >= ZONE_Y && q.a >= 3 ? 1 : 0;
    f[20] = close * q.hull / 4; f[21] = close * f[3]; f[22] = close * f[9]; f[23] = close * f[17];
    f[24] = q.khp / 3; f[25] = q.kline / 3; f[26] = q.bank;
    return f;
  }
  function V(q) {
    if (q.hp <= 0) return 1; if (q.hull <= 0 || q.fuel <= 0) return 0;
    featsOf(q, FV); let z = 0; for (let i = 0; i < NF; i++) z += WV[i] * FV[i];
    return 1 / (1 + Math.exp(-z));
  }
  /* the features of the Skiff at (x,y,a) with this fuel and hull, given the per-decision counts in ix */
  function qAt(st, ix, x, y, a, fuel, hull) {
    const om = ix.om, k = y * W + x;
    let pods = 0, reps = 0, podLine = 0;
    for (const i of ix.picks) {
      const e = st.ents[i]; if (e.y <= y) continue;
      if (e.type === 'fuel') pods++; else reps++;
      if (e.y - y <= 5 && Math.abs(e.x - x) <= 1 && (e.type === 'fuel' ? fuel <= TANK() - 6 : hull <= 3)) podLine = Math.max(podLine, (a === 0 ? 1 : a === 1 ? 0.5 : 0.2) * (e.x === x ? 1 : 0.5));
    }
    let rocket = 0;
    for (const i of ix.rockets) { const m = st.ents[i]; if (DIST[(m.y * W + m.x) * N + k] <= 4) rocket = 1; }
    let gate = 0;
    // the sealed wall has no gate while the Gatekeeper stands: the keeper features weigh the fight instead
    if (y < ZONE_Y) for (const wr of WALLS) { if (y >= wr || wr - y > 5) continue; if (!(ix.sealed && wr === R.INNER_Y)) gate = ix.gate[wr][x * 4 + a] * (6 - (wr - y)) / 5; break; }
    const kp = ix.kp, kAlive = !!(kp && kp.alive);
    const kline = kAlive && y >= KEEP_WAKE - 2 && y <= KEEP_Y ? Math.min(3, Math.max(...R.keeperWays(kp.x, kp.step, null, kp.gems).map(w => Math.min(...kp.gems.map(d => KD[d][w.x * N + k]))))) : 0;   // it picks the worse of the two hexes it can reach
    let spire = 0;
    if (y >= ZONE_Y - 8 && om && om.alive) { let bd = 9; for (let i = 0; i < SPIRES.length; i++) if (!ix.shut.includes(i)) bd = Math.min(bd, DIST[(SPIRE_Y * W + SPIRES[i]) * N + k]); spire = Math.min(8, Math.max(0, bd - 2)); }
    return { x, y, a, fuel, hull, hp: om && om.alive ? om.hp : 0, sh: ix.nSh, open: ix.nOpen, gens: ix.nGens, pods, reps, rocket, gate, spire, podLine,
      khp: kAlive ? kp.hp : 0, kline, bank: st.bank ? 1 : 0, defl: perkOn(st, 'deflector') ? 1 : 0 };
  }
  /* what a hit on e does to the features (a kill where it has 1 hit point left), in place; false if nothing */
  function hitQ(q, e) {
    switch (e.type) {
      case 'overmind': q.hp--; if (q.open > 0) q.open--; if (q.sh >= q.hp && q.sh > 0) { q.sh--; q.open++; } return true;
      case 'gen': if (e.boss) { q.fuel = Math.max(q.fuel, Math.min(TANK(), q.fuel + DF_.FUEL)); return true; } if (e.hp > 1) return false; q.gens--; if (q.sh > 0) { q.sh--; q.open++; } return true;
      case 'fuel': q.fuel = Math.max(q.fuel, Math.min(TANK(), q.fuel + 4)); q.pods--; return true;
      case 'repair': q.hull = Math.min(4, q.hull + 1); q.reps--; return true;
      case 'keeper': q.khp--; if (q.khp <= 0) { q.fuel = Math.min(TANK(), q.fuel + (R.TUNE.keeperFuel || 0)); q.kline = 0; q.bank = 1; } return true;
    }
    return false;
  }
  const SAVE = { fuel: 0, hull: 0, hp: 0, sh: 0, open: 0, gens: 0, pods: 0, reps: 0, khp: 0, kline: 0, bank: 0 };
  const save = q => { for (const k in SAVE) SAVE[k] = q[k]; };
  const restore = q => { for (const k in SAVE) q[k] = SAVE[k]; };
  /* expected V over the response's damage: c hit chances in TP (skipping the piece at index skip), hull shields left */
  const DP = new Float64Array(8);
  /* (a Deflector absorbs the first hit) */
  function EV(q, c, skip, hull) {
    if (q.hp <= 0) return 1;
    const D0 = q.defl | 0, H = Math.min(hull + D0, 7); DP.fill(0); DP[0] = 1;
    for (let t = 0; t < c; t++) { if (skip >= 0 && TI[t] === skip) continue; const p = TP[t]; for (let j = H; j >= 1; j--) DP[j] = j === H ? DP[j] + DP[j - 1] * p : DP[j] * (1 - p) + DP[j - 1] * p; DP[0] *= 1 - p; }
    let v = 0; const h0 = q.hull;
    for (let j = 0; j < H; j++) if (DP[j] > 1e-9) { q.hull = hull - Math.max(0, j - D0); v += DP[j] * V(q); }
    q.hull = h0; return v;
  }
  /* the value of shot h (hit or miss) on top of a move whose response is in TP/TI[0..c) */
  function shotValue(q, h, c, base, hull, st, k) {
    const p = pOf(h.need); let hv;
    if (h.sh) {   // the hit only breaks a shield
      save(q); if (h.sec >= 0) { q.sh--; q.open++; } hv = EV(q, c, -1, hull) + (h.sec < 0 ? DF_ && DF_.guarded(st.df) ? 0 : 0.03 : 0); restore(q);   // the Gatekeeper's is back at once while its Pylon stands
    } else if (h.e.type === 'overmind' && h.e.hp <= 1) hv = 1;
    else {
      // (a destroyed crystal's line doesn't erupt this turn: its hit goes if no other line covers the hex)
      const safe = h.gem && !st.lance.some(l => l.d !== h.gem && cfHexes(st, l).some(([hx, hy]) => hy * W + hx === k));
      let kills = -1; if (h.e.hp <= 1 || safe) for (let t = 0; t < c; t++) if (TI[t] === h.i) { kills = h.i; break; }
      save(q); const changed = hitQ(q, h.e);
      hv = !changed && kills < 0 ? base : EV(q, c, kills, q.hull - SAVE.hull + hull);
      restore(q);
      if (h.e.type === 'radar' || (h.e.type === 'gen' && h.e.hp > 1)) hv += 0.004;
      if (h.e.boss) hv += h.e.boss === 'gk' ? 0.05 : 0.03;   // the shields it would have made   // progress the features can't see
    }
    return p * hv + (1 - p) * base;
  }

  /* Score a move n: the expected V after this turn's dice, the shot's (hit or miss) and the response's (every hit
     chance from threatsAt). With canShoot, v includes the best shot after the move (post); pres are the shots that
     could be taken before it instead, and pv[i] is the move's value with pres[i] taken first. */
  function score(st, ix, n, canShoot, pres) {
    const s = st.ship, x = n.k % W, y = (n.k / W) | 0, a = n.a;
    // the Deflector absorbs the first flare it flies into, and that uses it up
    const soak = n.burn && perkOn(st, 'deflector') ? 1 : 0;
    let hull = s.hull - n.haz + soak; const fuel = s.fuel - n.fuel, dead = -1 + y * 1e-3;
    const pv = pres.length ? new Array(pres.length) : null;
    if (hull <= 0 || fuel <= 0) {
      for (let i = 0; i < pres.length; i++) pv[i] = pres[i].e.type === 'overmind' && pres[i].e.hp <= 1 && !pres[i].sh ? pOf(pres[i].need) : dead;
      return { v: dead, post: null, pv };
    }
    const c = threatsAt(st, ix, n), q = qAt(st, ix, x, y, a, fuel, hull);
    if (soak) q.defl = 0;
    // salvage canisters the move flies through (not the hex it starts on): supplies, a perk, or the Gatekeeper's banked perk
    let bonus = 0;
    if (st.salv.length) {
      let px = s.x, py = s.y;
      for (const [hx, hy] of pathOf(n)) {
        if (hx !== px || hy !== py) for (const cn of st.salv) if (cn.x === hx && cn.y === hy) {
          if (cn.kind === 'shield') { q.hull = Math.min(4, q.hull + 1); hull = q.hull; }
          else if (cn.kind === 'fuel') q.fuel = Math.max(q.fuel, Math.min(TANK(), q.fuel + (SALV.supply ? SALV.supply.fuel : 3)));
          else if (cn.bank) q.bank = 1; else if (activate(st, cn.perk)) bonus += 0.01;
        }
        px = hx; py = hy;
      }
    }
    const base = EV(q, c, -1, hull);
    let v = base, post = null;
    if (canShoot) for (const h of shots(st, ix, x, y, a)) { const val = shotValue(q, h, c, base, hull, st, n.k); if (val > v + 1e-9) { v = val; post = h; } }
    for (let i = 0; i < pres.length; i++) pv[i] = shotValue(q, pres[i], c, base, hull, st, n.k);
    // V can't see time: a Somersault looks as safe as standing still and costs only the fuel. Tax it, so the quick score
    // loops to fire again rather than to wait (tuned with tools/hex-sim/bench.js; playouts weigh the rest).
    if (n.loop) bonus -= LOOP_TAX;
    if (pv) for (let i = 0; i < pv.length; i++) pv[i] += bonus;
    return { v: v + bonus, post, pv };
  }
  /* every plan for this turn, scored: moves with their best shot after, and each shot before with its best move.
     A plan: {pre, n, v, post}. A plan that shoots first is re-planned once the shot's die is known. */
  function plans(st, ix, thrust, canShoot) {
    const opts = moves(st, ix, thrust), out = [], s = st.ship;
    const pres = canShoot ? shots(st, ix, s.x, s.y, s.alt) : [];
    const bestPre = pres.map(h => ({ pre: h, n: null, v: -1e9, post: null }));
    for (const n of opts) {
      const r = score(st, ix, n, canShoot, pres);
      out.push({ pre: null, n, v: r.v, post: r.post });
      for (let i = 0; i < pres.length; i++) if (r.pv[i] > bestPre[i].v) { bestPre[i].v = r.pv[i]; bestPre[i].n = n; }
    }
    for (const b of bestPre) if (b.n) out.push(b);
    out.sort((a, b) => b.v - a.v);
    return out;
  }
  /* the heuristic flies a whole turn of the model, dice from rnd */
  function greedyTurn(st, rnd) {
    if (bankNow(st)) useBank(st);
    const cb = perkOn(st, 'coldburn'); if (cb) st.perk.cb = st.turn;
    playPlan(st, null, Math.min(7, (freeAt(st, st.ship.y) ? DF_.THRUST : d6(rnd)) + (cb ? 1 : 0)), rnd);
  }
  /* play a turn from its start: a given first plan (or the heuristic's), then the response */
  function playPlan(st, plan, thrust, rnd) {
    let ix = index(st, IXS);
    if (!plan) { const ps = plans(st, ix, thrust, true); if (!ps.length) { st.over = 'lost'; return; } plan = ps[0]; }
    let shot = false;
    if (plan.pre) {
      fire(st, plan.pre, d6(rnd)); shot = true; if (st.over) return;
      ix = index(st, IXS); const ps = plans(st, ix, thrust, false); if (!ps.length) { st.over = 'lost'; return; }
      plan = ps[0];
    }
    fly(st, plan.n); if (st.over) return;
    if (!shot) {
      ix = index(st, IXS); const s = st.ship;
      // the shot after the move: the one the plan was scored with, if its line still has that target
      if (plan.post) { const h = ray(st, ix, s.x, s.y, s.alt, DIRI[plan.post.dir]); if (h && h.e === plan.post.e) { fire(st, h, d6(rnd)); if (st.over) return; } }
    }
    enemy(st, rnd);
  }

  /* the chance to win from a state, for playouts that stop at a horizon */
  function value(st) {
    if (st.over === 'won') return 1; if (st.over) return 0;
    const s = st.ship, ix = index(st, IXS);
    return V(qAt(st, ix, s.x, s.y, s.alt, s.fuel, s.hull));
  }
  function playout(st, depth, rnd) {
    for (let t = 0; t < depth && !st.over && st.turn < 200; t++) greedyTurn(st, rnd);
    return value(st);
  }

  /* ---------------- the decision ---------------- */
  /* S: the game's state (or a snapshot). opt.level picks a budget from LEVELS; opt.cand/sims/depth/ms override it;
     opt.seed fixes the bot's own dice (for tests). */
  function decide(S, opt) {
    opt = opt || {};
    const t0 = now(), L0 = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, opt.level == null ? 2 : opt.level))];
    const B = { cand: opt.cand != null ? opt.cand : L0.cand, sims: opt.sims != null ? opt.sims : L0.sims, depth: opt.depth != null ? opt.depth : L0.depth, ms: opt.ms != null ? opt.ms : L0.ms };
    const st = snapshot(S);
    const phase = S.phase || 'move', shot = !!S.shot, thrust = S.left != null && S.left > 0 ? S.left : (S.thrust || 0);
    const ix = index(st), s = st.ship;
    const res = a => { a.ms = now() - t0; return a; };
    // a banked perk: press Use by the habit in bankNow (the move step, or a Deflector in the fire step too)
    if (st.bank && bankNow(st) && (phase === 'move' || st.bank.k === 'deflector')) return res({ type: 'perk', perk: st.bank.k });
    if (phase === 'fire') {
      const hs = shots(st, ix, s.x, s.y, s.alt);
      if (!hs.length) return res({ type: 'end' });
      if (hs.length === 1 || !B.cand) { const r = score(st, ix, { k: s.y * W + s.x, a: s.alt, haz: 0, fuel: 0, rams: null }, true, []); const best = r.post; return res(best ? { type: 'fire', dir: best.dir, target: best.e.type } : { type: 'end' }); }
      // more than one target in All Range Mode: play each choice out
      const cands = hs.map(h => ({ h })).concat([{ h: null }]);
      const pick = search(cands, (c, seed) => { const x = clone(st), r = rng(seed); if (c.h) fire(x, c.h, d6(r)); if (!x.over) enemy(x, r); return playout(x, B.depth, r); }, B, t0, opt);
      return res(pick.h ? { type: 'fire', dir: pick.h.dir, target: pick.h.e.type } : { type: 'end' });
    }
    // the move step
    const ps = plans(st, ix, thrust, !shot);
    if (!ps.length) return res({ type: 'end', stuck: true });
    let choice = ps[0];
    if (B.cand > 1 && B.sims > 0 && ps.length > 1) {
      const cands = [];
      for (const p of ps) { if (cands.length >= B.cand) break; cands.push(p); }
      // keep the best plan that shoots first in the running too, if the heuristic left it out
      const pre = ps.find(p => p.pre); if (pre && !cands.includes(pre)) cands[cands.length - 1] = pre;
      choice = search(cands, (c, seed) => {
        const x = clone(st), r = rng(seed);
        if (c.pre) { fire(x, c.pre, d6(r)); if (x.over) return value(x); const ix2 = index(x, IXS), ps2 = plans(x, ix2, thrust, false); if (!ps2.length) return 0; fly(x, ps2[0].n); }
        else { fly(x, c.n); if (!x.over && !shot && c.post) { const ix2 = index(x, IXS), h = ray(x, ix2, x.ship.x, x.ship.y, x.ship.alt, DIRI[c.post.dir]); if (h && h.e.id === c.post.e.id) fire(x, h, d6(r)); } }
        if (!x.over) enemy(x, r);
        return playout(x, B.depth, r);
      }, B, t0, opt);
    }
    if (choice.pre) return res({ type: 'fire', dir: choice.pre.dir, target: choice.pre.e.type, v: choice.v });
    const n = choice.n;
    if (n.cost === 0) return res({ type: 'hold', x: n.x, y: n.y, a: n.a });
    if (n.loop) return res({ type: 'somersault', x: n.x, y: n.y, a: n.a, cost: n.cost, path: pathOf(n) });
    return res({ type: 'move', x: n.x, y: n.y, a: n.a, cost: n.cost, path: pathOf(n) });
  }
  /* successive halving with common random numbers: every candidate in a round sees the same seeds */
  function search(cands, play, B, t0, opt) {
    const base = opt.seed != null ? opt.seed >>> 0 : (Math.random() * 4294967296) >>> 0;
    let pool = cands.map(c => ({ c, sum: 0, n: 0 })), sims = B.sims, seedAt = 0;
    while (pool.length > 1) {
      for (let i = 0; i < sims; i++) {
        const seed = (base + 0x9E3779B1 * (seedAt + i + 1)) >>> 0;
        for (const p of pool) { p.sum += play(p.c, seed); p.n++; }
        if (B.ms && now() - t0 > B.ms && i >= 1) break;
      }
      seedAt += sims;
      pool.sort((a, b) => b.sum / b.n - a.sum / a.n);
      if (B.ms && now() - t0 > B.ms) break;
      pool = pool.slice(0, Math.ceil(pool.length / 2)); sims *= 2;
    }
    return pool[0].c;
  }

  /* where the model expects every Dart and homing rocket to be after the Overmind's next response: with the Skiff where
     it is, or after it flies the game's move to `to` ({x,y,a}, rams included). Their flight is fixed, so
     tools/tests/autopilot.js compares this with the game to catch the model drifting from the rules. A new rocket's
     altitude is rolled, so new rockets are left out. */
  function predictAir(S, to) {
    const st = snapshot(S), ids = new Set(st.ents.filter(e => e.alive && isAir(e)).map(e => e.id));
    st.ship.hull = 99; st.ship.fuel = 99;   // the dice decide hits, not flight: keep the Skiff flying through them
    if (to) { const n = moves(st, index(st), S.left || S.thrust || 0).find(o => o.x === to.x && o.y === to.y && o.a === to.a && !!o.loop === !!to.loop); if (n) fly(st, n); }
    enemy(st, rng(1));
    return st.ents.filter(e => ids.has(e.id)).map(e => ({ id: e.id, type: e.type, x: e.x, y: e.y, alt: e.alt, alive: e.alive }));
  }
  /* the game's Keep or Activate question: true activates perk k now, false keeps the running one.
     S: the game's state (or any {perk:{k,left}}); k: the new perk's kind. */
  const choosePerk = (S, k) => activate({ perk: S.perk && { k: S.perk.k, left: S.perk.left } }, k);
  return { decide, choosePerk, snapshot, predictAir, LEVELS, model: { V, qAt, featsOf, FEATS, get WV() { return WV.slice(); }, setWeights: w => { WV = w.slice(); }, setLoopTax: t => { LOOP_TAX = t; }, clone, index, moves, pathOf, ray, shots, fire, fly, enemy, plans, score, playPlan, greedyTurn, value, rng, useBank } };
}

const API = { create, LEVELS, RULE_KEYS };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
else root.AstroAutopilot = API;
})(typeof self !== 'undefined' ? self : this);
