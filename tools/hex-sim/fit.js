// Fits the autopilot's value estimate (autopilot.js FEATS / WV): a logistic model of "this mission is won" over the
// features of each turn's starting position, from missions flown in the bot's model by its one-turn heuristic.
//   node fit.js [missions] [rounds]
// Each round flies missions with the current weights, refits, and flies the next round with the new ones (the
// heuristic itself scores plans with this estimate). Layout seeds start at 500000, away from the benchmark's.
// Prints the weights to paste into WV, and each round's win rate.
'use strict';
const path = require('path');
const sim = require('./sim.js');
const AP = require(path.join(__dirname, '..', '..', 'autopilot.js'));
const ap = AP.create(sim.rules()), M = ap.model;
const games = +process.argv[2] || 3000, rounds = +process.argv[3] || 3;
const st0 = { rerolls: 0 };
const layouts = []; for (let i = 0; i < games; i++) layouts.push(ap.snapshot(sim.p2New(500000 + i * 13, st0)));
function fly(seedBase) {
  const X = [], Y = []; let wins = 0;
  for (let i = 0; i < games; i++) {
    const s = M.clone(layouts[i]), r = M.rng(seedBase + i), rows = [];
    while (!s.over && s.turn < 150) {
      const ix = M.index(s), q = M.qAt(s, ix, s.ship.x, s.ship.y, s.ship.alt, s.ship.fuel, s.ship.hull);
      rows.push(Array.from(M.featsOf(q, new Float64Array(M.FEATS.length))));
      M.greedyTurn(s, r);
    }
    const won = s.over === 'won' ? 1 : 0; wins += won;
    for (const f of rows) { X.push(f); Y.push(won); }
  }
  return { X, Y, win: wins / games };
}
// Newton's method (IRLS) with a little ridge
function fitLogit(X, Y, w0) {
  const n = X[0].length; let w = w0 ? w0.slice() : new Array(n).fill(0);
  for (let it = 0; it < 25; it++) {
    const g = new Array(n).fill(0), H = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < X.length; i++) {
      const x = X[i]; let z = 0; for (let j = 0; j < n; j++) z += w[j] * x[j];
      const p = 1 / (1 + Math.exp(-z)), d = p - Y[i], v = p * (1 - p);
      for (let j = 0; j < n; j++) { g[j] += d * x[j]; if (!x[j]) continue; for (let k = 0; k < n; k++) H[j][k] += v * x[j] * x[k]; }
    }
    for (let j = 0; j < n; j++) { g[j] += 1e-3 * w[j] * X.length / 100; H[j][j] += 1e-3 * X.length / 100 + 1e-6; }
    // solve H dw = g
    const A = H.map((r, i) => r.concat([g[i]]));
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; } }
    let step = 0; for (let j = 0; j < n; j++) { const dw = A[j][n] / A[j][j]; w[j] -= dw; step = Math.max(step, Math.abs(dw)); }
    if (step < 1e-6) break;
  }
  return w;
}
function logloss(X, Y, w) { let s = 0; for (let i = 0; i < X.length; i++) { let z = 0; for (let j = 0; j < w.length; j++) z += w[j] * X[i][j]; const p = Math.min(1 - 1e-9, Math.max(1e-9, 1 / (1 + Math.exp(-z)))); s -= Y[i] ? Math.log(p) : Math.log(1 - p); } return s / X.length; }
// round r flies with the weights fitted in round r-1 (round 0 with the ones in autopilot.js), so each round's win
// rate scores the previous fit. The weights that flew best are printed.
// Each fit uses the positions of every round so far: fitting only the last round's lets the weights swing
// between rounds, as the heuristic leans on whatever the last fit got wrong.
let w = null, best = null; const PX = [], PY = [];
for (let r = 0; r <= rounds; r++) {
  const t0 = Date.now(), d = fly(7777 + r * 100003);
  for (let i = 0; i < d.X.length; i++) { PX.push(d.X[i]); PY.push(d.Y[i]); }
  console.log(`round ${r}: ${r ? 'fit ' + (r - 1) : 'current weights'} won ${(100 * d.win).toFixed(1)}% of ${games}, ${d.X.length} positions, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  if (w && (!best || d.win > best.win)) best = { w, win: d.win, r: r - 1 };
  if (r === rounds) break;
  w = fitLogit(PX, PY, w);
  console.log(`  fit ${r}: logloss ${logloss(PX, PY, w).toFixed(4)}  WV = [${w.map(v => +v.toFixed(3)).join(', ')}]`);
  M.setWeights(w);
}
console.log(`best: fit ${best.r}, ${(100 * best.win).toFixed(1)}%`);
console.log('WV = [' + best.w.map(v => +v.toFixed(3)).join(', ') + '];');
