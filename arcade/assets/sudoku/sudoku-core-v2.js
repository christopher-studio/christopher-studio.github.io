/* SudokuCoreV2 — clean-room pure logic core for the sudoku tile
   (BN-476). Board = 81 cells, candidates = 9-bit masks (bit d for
   digit d). Units / peers are derived from definition data.
   Technique solver in 5 stages: 1 singles, 2 locked candidates,
   3 subsets, 4 basic fish (X-Wing / Swordfish), 5 wings (XY / XYZ).
   A board beyond stage 5 returns solved:false honestly.
   Rating is ARCADE's own stage table (not copied from any external
   rating table): rating = the hardest technique stage the solving
   path needed. Generation is seeded (mulberry32; no Math.random
   anywhere in this core) and only accepts boards that are unique
   AND technique-solvable AND inside the difficulty band; if the
   attempt budget runs out the closest board is returned with
   outOfBand:true, never silently. Killer cages are a constraint
   plugin: combination tables (size x sum -> digit sets) prune
   candidates, and the cage-aware counter proves uniqueness. */
(function (global) {
"use strict";
function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffleR(a, rng) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/* ---- definition data: units and peers derived, never hand-listed per cell ---- */
var UNITS = [];
(function () {
  var r, c, br, bc, u;
  for (r = 0; r < 9; r++) { u = []; for (c = 0; c < 9; c++) u.push(r * 9 + c); UNITS.push({ kind: "row", idx: r, cells: u }); }
  for (c = 0; c < 9; c++) { u = []; for (r = 0; r < 9; r++) u.push(r * 9 + c); UNITS.push({ kind: "col", idx: c, cells: u }); }
  for (br = 0; br < 3; br++) for (bc = 0; bc < 3; bc++) { u = []; for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) u.push((br * 3 + r) * 9 + bc * 3 + c); UNITS.push({ kind: "box", idx: br * 3 + bc, cells: u }); }
})();
var PEERS = [];
(function () {
  for (var i = 0; i < 81; i++) {
    var set = {};
    UNITS.forEach(function (u) { if (u.cells.indexOf(i) >= 0) u.cells.forEach(function (x) { if (x !== i) set[x] = 1; }); });
    PEERS.push(Object.keys(set).map(Number).sort(function (a, b) { return a - b; }));
  }
})();
function rowOf(i) { return Math.floor(i / 9); }
function colOf(i) { return i % 9; }
function boxOf(i) { return Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3); }
function bitCount(m) { var n = 0; while (m) { m &= m - 1; n++; } return n; }
function digitsOf(m) { var out = []; for (var d = 1; d <= 9; d++) if (m & (1 << d)) out.push(d); return out; }
var FULL = 0; for (var fd = 1; fd <= 9; fd++) FULL |= (1 << fd);
function candidates(board, cages) {
  var cand = new Array(81), i, d;
  for (i = 0; i < 81; i++) {
    if (board[i]) { cand[i] = 0; continue; }
    var m = FULL;
    PEERS[i].forEach(function (p) { if (board[p]) m &= ~(1 << board[p]); });
    cand[i] = m;
  }
  if (cages && cages.cells) {
    cages.cells.forEach(function (cells, cid) {
      var used = 0, empty = [];
      cells.forEach(function (x) { if (board[x]) used |= (1 << board[x]); else empty.push(x); });
      var rem = cages.sums[cid], k;
      cells.forEach(function (x) { if (board[x]) rem -= board[x]; });
      var combos = cageCombos(empty.length, rem), union = 0;
      combos.forEach(function (cb) { cb.forEach(function (dg) { union |= (1 << dg); }); });
      empty.forEach(function (x) { cand[x] &= union & ~used; });
    });
  }
  return cand;
}
function conflicts(board) {
  var bad = {};
  UNITS.forEach(function (u) {
    var seen = {};
    u.cells.forEach(function (x) { if (board[x]) { if (seen[board[x]]) { bad[x] = 1; bad[seen[board[x]]] = 1; } else seen[board[x]] = x; } });
  });
  return Object.keys(bad).map(Number).sort(function (a, b) { return a - b; });
}
/* ---- search layer (moved from module 18, kept as the uniqueness proof) ---- */
function countSolutions(board, limit, cages) {
  var g = board.slice(), count = 0, nodes = 0;
  var cageOf = null, cageUsed = null, cageLeftSum = null;
  if (cages && cages.cells) {
    cageOf = new Array(81);
    cageUsed = cages.cells.map(function () { return 0; });
    var remSum = cages.sums.slice();
    cages.cells.forEach(function (cells, cid) { cells.forEach(function (x) { cageOf[x] = cid; if (g[x]) { cageUsed[cid] |= (1 << g[x]); remSum[cid] -= g[x]; } }); });
    cageLeftSum = remSum;
  }
  function bt() {
    if (count >= limit || nodes > 400000) return;
    nodes++;
    var cand = candidates(g), bi = -1, bcnt = 10, i;
    for (i = 0; i < 81; i++) {
      if (g[i]) continue;
      var cnt = bitCount(cand[i]);
      if (cnt === 0) return;
      if (cnt < bcnt) { bcnt = cnt; bi = i; if (cnt === 1) break; }
    }
    if (bi < 0) { count++; return; }
    var ds = digitsOf(cand[bi]);
    for (var k = 0; k < ds.length; k++) {
      var n = ds[k];
      if (cageOf) {
        var cid = cageOf[bi];
        if (cageUsed[cid] & (1 << n)) continue;
        if (n > cageLeftSum[cid]) continue;
        var leftCells = 0; cages.cells[cid].forEach(function (x) { if (!g[x] && x !== bi) leftCells++; });
        if (leftCells === 0 && n !== cageLeftSum[cid]) continue;
        g[bi] = n; cageUsed[cid] |= (1 << n); cageLeftSum[cid] -= n;
        bt();
        g[bi] = 0; cageUsed[cid] &= ~(1 << n); cageLeftSum[cid] += n;
      } else { g[bi] = n; bt(); g[bi] = 0; }
      if (count >= limit || nodes > 400000) return;
    }
  }
  bt();
  return count;
}
function solveSearch(board, cages) {
  if (countSolutions(board, 1, cages) !== 1) {
    // still return a first solution if one exists (count capped check above is for uniqueness callers)
  }
  var g = board.slice();
  function bt() {
    var cand = candidates(g, cages), bi = -1, bcnt = 10, i;
    for (i = 0; i < 81; i++) { if (g[i]) continue; var cnt = bitCount(cand[i]); if (cnt === 0) return false; if (cnt < bcnt) { bcnt = cnt; bi = i; if (cnt === 1) break; } }
    if (bi < 0) return true;
    var ds = digitsOf(cand[bi]);
    for (var k = 0; k < ds.length; k++) { g[bi] = ds[k]; if (bt()) return true; g[bi] = 0; }
    return false;
  }
  return bt() ? g : null;
}
/* ---- killer cage combinations (constraint plugin data) ---- */
function cageCombos(size, sum) {
  var out = [];
  (function rec(start, left, need, acc) {
    if (left === 0) { if (need === 0) out.push(acc.slice()); return; }
    for (var d = start; d <= 9; d++) { if (d > need) break; acc.push(d); rec(d + 1, left - 1, need - d, acc); acc.pop(); }
  })(1, size, sum, []);
  return out;
}
function cageComboMask(size, sum) { var m = 0; cageCombos(size, sum).forEach(function (cb) { cb.forEach(function (d) { m |= (1 << d); }); }); return m; }
/* ---- technique finders. Each returns a step or null.
   step = {stage, technique, placements:[{cell,digit}], eliminations:[{cell,digit}], unit:{kind,idx}|null, digit} ---- */
function mkStep(stage, technique, placements, eliminations, unit, digit) { return { stage: stage, technique: technique, placements: placements || [], eliminations: eliminations || [], unit: unit || null, digit: digit || 0 }; }
function findSingles(st) {
  var i, u, d;
  for (i = 0; i < 81; i++) if (!st.grid[i] && bitCount(st.cand[i]) === 1) { d = digitsOf(st.cand[i])[0]; return mkStep(1, "naked-single", [{ cell: i, digit: d }], [], null, d); }
  for (var ui = 0; ui < UNITS.length; ui++) {
    u = UNITS[ui];
    for (d = 1; d <= 9; d++) {
      var spots = u.cells.filter(function (x) { return !st.grid[x] && (st.cand[x] & (1 << d)); });
      var present = u.cells.some(function (x) { return st.grid[x] === d; });
      if (!present && spots.length === 1) return mkStep(1, u.cells.filter(function (x) { return !st.grid[x]; }).length === 1 ? "full-house" : "hidden-single", [{ cell: spots[0], digit: d }], [], { kind: u.kind, idx: u.idx }, d);
    }
  }
  return null;
}
function findLocked(st) {
  var b, d, r, c, i;
  // pointing: digit confined to one line inside a box -> elim rest of line outside box
  for (b = 0; b < 9; b++) {
    var boxCells = UNITS[18 + b].cells;
    for (d = 1; d <= 9; d++) {
      var spots = boxCells.filter(function (x) { return !st.grid[x] && (st.cand[x] & (1 << d)); });
      if (spots.length < 2) continue;
      var rows = {}, cols = {}; spots.forEach(function (x) { rows[rowOf(x)] = 1; cols[colOf(x)] = 1; });
      if (Object.keys(rows).length === 1) {
        r = rowOf(spots[0]); var el = [];
        for (c = 0; c < 9; c++) { i = r * 9 + c; if (boxOf(i) !== b && !st.grid[i] && (st.cand[i] & (1 << d))) el.push({ cell: i, digit: d }); }
        if (el.length) return mkStep(2, "pointing", [], el, { kind: "box", idx: b }, d);
      }
      if (Object.keys(cols).length === 1) {
        c = colOf(spots[0]); var el2 = [];
        for (r = 0; r < 9; r++) { i = r * 9 + c; if (boxOf(i) !== b && !st.grid[i] && (st.cand[i] & (1 << d))) el2.push({ cell: i, digit: d }); }
        if (el2.length) return mkStep(2, "pointing", [], el2, { kind: "box", idx: b }, d);
      }
    }
  }
  // claiming: digit confined to one box inside a line -> elim rest of box outside line
  for (var li = 0; li < 18; li++) {
    var u = UNITS[li];
    for (d = 1; d <= 9; d++) {
      var sp = u.cells.filter(function (x) { return !st.grid[x] && (st.cand[x] & (1 << d)); });
      if (sp.length < 2) continue;
      var boxes = {}; sp.forEach(function (x) { boxes[boxOf(x)] = 1; });
      if (Object.keys(boxes).length !== 1) continue;
      b = boxOf(sp[0]); var el3 = [];
      UNITS[18 + b].cells.forEach(function (x) { if (u.cells.indexOf(x) < 0 && !st.grid[x] && (st.cand[x] & (1 << d))) el3.push({ cell: x, digit: d }); });
      if (el3.length) return mkStep(2, "claiming", [], el3, { kind: u.kind, idx: u.idx }, d);
    }
  }
  return null;
}
function findSubsets(st) {
  var ui, k;
  for (ui = 0; ui < UNITS.length; ui++) {
    var u = UNITS[ui], empties = u.cells.filter(function (x) { return !st.grid[x]; });
    // naked pair / triple
    for (k = 2; k <= 3; k++) {
      var candCells = empties.filter(function (x) { return bitCount(st.cand[x]) >= 2 && bitCount(st.cand[x]) <= k; });
      var seen = {};
      for (var a = 0; a < candCells.length; a++) for (var b2 = a + 1; b2 < candCells.length; b2++) {
        var group = [candCells[a], candCells[b2]];
        if (k === 3) { for (var c3 = b2 + 1; c3 < candCells.length; c3++) { var g3 = group.concat([candCells[c3]]); var un3 = 0; g3.forEach(function (x) { un3 |= st.cand[x]; }); if (bitCount(un3) === 3) { var el3 = []; empties.forEach(function (x) { if (g3.indexOf(x) < 0) digitsOf(st.cand[x] & un3).forEach(function (dg) { el3.push({ cell: x, digit: dg }); }); }); if (el3.length) return mkStep(3, "naked-triple", [], el3, { kind: u.kind, idx: u.idx }, 0); } } continue; }
        var un = st.cand[group[0]] | st.cand[group[1]];
        if (bitCount(un) === 2) { var key = u.kind + u.idx + ":" + group.join(","); if (seen[key]) continue; seen[key] = 1; var el = []; empties.forEach(function (x) { if (group.indexOf(x) < 0) digitsOf(st.cand[x] & un).forEach(function (dg) { el.push({ cell: x, digit: dg }); }); }); if (el.length) return mkStep(3, "naked-pair", [], el, { kind: u.kind, idx: u.idx }, 0); }
      }
    }
    // hidden pair / triple
    for (k = 2; k <= 3; k++) {
      var digs = [];
      for (var d = 1; d <= 9; d++) { var sp = empties.filter(function (x) { return st.cand[x] & (1 << d); }); if (sp.length >= 2 && sp.length <= k) digs.push({ d: d, spots: sp }); }
      for (var a2 = 0; a2 < digs.length; a2++) for (var b3 = a2 + 1; b3 < digs.length; b3++) {
        var cellSet = {}; digs[a2].spots.concat(digs[b3].spots).forEach(function (x) { cellSet[x] = 1; });
        var cells = Object.keys(cellSet).map(Number);
        if (k === 2 && cells.length === 2) { var keep = (1 << digs[a2].d) | (1 << digs[b3].d); var el2 = []; cells.forEach(function (x) { digitsOf(st.cand[x] & ~keep).forEach(function (dg) { el2.push({ cell: x, digit: dg }); }); }); if (el2.length) return mkStep(3, "hidden-pair", [], el2, { kind: u.kind, idx: u.idx }, 0); }
        if (k === 3) for (var c4 = b3 + 1; c4 < digs.length; c4++) { var cs2 = {}; digs[a2].spots.concat(digs[b3].spots, digs[c4].spots).forEach(function (x) { cs2[x] = 1; }); var cells3 = Object.keys(cs2).map(Number); if (cells3.length === 3) { var keep3 = (1 << digs[a2].d) | (1 << digs[b3].d) | (1 << digs[c4].d); var el4 = []; cells3.forEach(function (x) { digitsOf(st.cand[x] & ~keep3).forEach(function (dg) { el4.push({ cell: x, digit: dg }); }); }); if (el4.length) return mkStep(3, "hidden-triple", [], el4, { kind: u.kind, idx: u.idx }, 0); } }
      }
    }
  }
  return null;
}
function findFish(st) {
  var d, size, base, cover;
  for (d = 1; d <= 9; d++) {
    for (size = 2; size <= 3; size++) {
      // rows as base, cols as cover
      var rowSpots = [];
      for (var r = 0; r < 9; r++) { var cols = []; for (var c = 0; c < 9; c++) { var i = r * 9 + c; if (!st.grid[i] && (st.cand[i] & (1 << d))) cols.push(c); } if (cols.length >= 2 && cols.length <= size) rowSpots.push({ line: r, spots: cols }); }
      var found = combFish(rowSpots, size, true);
      if (found) return found;
      var colSpots = [];
      for (var c2 = 0; c2 < 9; c2++) { var rows = []; for (var r2 = 0; r2 < 9; r2++) { var i2 = r2 * 9 + c2; if (!st.grid[i2] && (st.cand[i2] & (1 << d))) rows.push(r2); } if (rows.length >= 2 && rows.length <= size) colSpots.push({ line: c2, spots: rows }); }
      var found2 = combFish(colSpots, size, false);
      if (found2) return found2;
    }
  }
  function combFish(list, sz, byRow) {
    var idx = list.map(function (_, i) { return i; });
    var combos = [];
    (function rec(start, acc) { if (acc.length === sz) { combos.push(acc.slice()); return; } for (var i = start; i < idx.length; i++) { acc.push(idx[i]); rec(i + 1, acc); acc.pop(); } })(0, []);
    for (var ci = 0; ci < combos.length; ci++) {
      var coverSet = {}, lines = [];
      combos[ci].forEach(function (li) { lines.push(list[li].line); list[li].spots.forEach(function (s) { coverSet[s] = 1; }); });
      if (Object.keys(coverSet).length !== sz) continue;
      var el = [];
      Object.keys(coverSet).map(Number).forEach(function (cv) {
        for (var t = 0; t < 9; t++) { if (lines.indexOf(t) >= 0) continue; var cell = byRow ? t * 9 + cv : cv * 9 + t; if (!st.grid[cell] && (st.cand[cell] & (1 << d))) el.push({ cell: cell, digit: d }); }
      });
      if (el.length) return mkStep(4, sz === 2 ? "x-wing" : "swordfish", [], el, null, d);
    }
    return null;
  }
  return null;
}
function findWings(st) {
  var bivalue = [];
  for (var i = 0; i < 81; i++) if (!st.grid[i] && bitCount(st.cand[i]) === 2) bivalue.push(i);
  var trivalue = [];
  for (var j = 0; j < 81; j++) if (!st.grid[j] && bitCount(st.cand[j]) === 3) trivalue.push(j);
  // XY-Wing
  for (var p = 0; p < bivalue.length; p++) {
    var pivot = bivalue[p], pd = digitsOf(st.cand[pivot]);
    var pincers = bivalue.filter(function (x) { return x !== pivot && PEERS[pivot].indexOf(x) >= 0; });
    for (var a = 0; a < pincers.length; a++) for (var b = a + 1; b < pincers.length; b++) {
      var da = digitsOf(st.cand[pincers[a]]), db = digitsOf(st.cand[pincers[b]]);
      var sharedA = da.filter(function (x) { return pd.indexOf(x) >= 0; }), sharedB = db.filter(function (x) { return pd.indexOf(x) >= 0; });
      if (sharedA.length !== 1 || sharedB.length !== 1 || sharedA[0] === sharedB[0]) continue;
      var za = da.filter(function (x) { return x !== sharedA[0]; })[0], zb = db.filter(function (x) { return x !== sharedB[0]; })[0];
      if (za !== zb) continue;
      var el = [];
      PEERS[pincers[a]].forEach(function (x) { if (PEERS[pincers[b]].indexOf(x) >= 0 && x !== pivot && !st.grid[x] && (st.cand[x] & (1 << za))) el.push({ cell: x, digit: za }); });
      if (el.length) return mkStep(5, "xy-wing", [], el, null, za);
    }
  }
  // XYZ-Wing
  for (var q = 0; q < trivalue.length; q++) {
    var pv = trivalue[q], pvd = digitsOf(st.cand[pv]);
    var pin = bivalue.filter(function (x) { return PEERS[pv].indexOf(x) >= 0 && digitsOf(st.cand[x]).every(function (dg) { return pvd.indexOf(dg) >= 0; }); });
    for (var a2 = 0; a2 < pin.length; a2++) for (var b2 = a2 + 1; b2 < pin.length; b2++) {
      var da2 = digitsOf(st.cand[pin[a2]]), db2 = digitsOf(st.cand[pin[b2]]);
      var common = da2.filter(function (x) { return db2.indexOf(x) >= 0 && pvd.indexOf(x) >= 0; });
      if (common.length !== 1) continue;
      var z = common[0];
      if (!(st.cand[pin[a2]] & (1 << z)) || !(st.cand[pin[b2]] & (1 << z)) || !(st.cand[pv] & (1 << z))) continue;
      // pincers must each share a different other digit with the pivot
      var oA = da2.filter(function (x) { return x !== z; })[0], oB = db2.filter(function (x) { return x !== z; })[0];
      if (oA === oB) continue;
      var el2 = [];
      for (var x2 = 0; x2 < 81; x2++) { if (x2 === pv || x2 === pin[a2] || x2 === pin[b2]) continue; if (PEERS[pv].indexOf(x2) >= 0 && PEERS[pin[a2]].indexOf(x2) >= 0 && PEERS[pin[b2]].indexOf(x2) >= 0 && !st.grid[x2] && (st.cand[x2] & (1 << z))) el2.push({ cell: x2, digit: z }); }
      if (el2.length) return mkStep(5, "xyz-wing", [], el2, null, z);
    }
  }
  return null;
}
var FINDERS = [findSingles, findLocked, findSubsets, findFish, findWings];
var STAGE_NAMES = { 1: "singles", 2: "locked candidates", 3: "subsets", 4: "basic fish", 5: "wings" };
var RATING = { 1: 1.0, 2: 2.5, 3: 3.5, 4: 4.5, 5: 5.5 };
var BANDS = { easy: [1, 1], normal: [1, 3], hard: [4, 5] };
function bandOf(maxStage) { if (maxStage <= 1) return "easy"; if (maxStage <= 3) return "normal"; return "hard"; }
function solveTechniques(board, opts) {
  opts = opts || {};
  var st = { grid: board.slice(), cand: candidates(board, opts.cages || null) };
  var steps = [], maxStage = 0, guard = 0;
  function applyStep(s) {
    s.placements.forEach(function (pl) {
      st.grid[pl.cell] = pl.digit; st.cand[pl.cell] = 0;
      PEERS[pl.cell].forEach(function (p) { st.cand[p] &= ~(1 << pl.digit); });
      if (opts.cages && opts.cages.cells) { /* cage pruning re-derived next round */ st.cand = candidates(st.grid, opts.cages); }
    });
    s.eliminations.forEach(function (e) { st.cand[e.cell] &= ~(1 << e.digit); });
  }
  while (guard++ < 500) {
    var empty = st.grid.filter(function (v) { return !v; }).length;
    if (!empty) break;
    var dead = st.grid.some(function (v, i) { return !v && st.cand[i] === 0; });
    if (dead) return { solved: false, grid: st.grid, steps: steps, maxStage: maxStage, rating: RATING[maxStage] || 0, band: bandOf(maxStage), reason: "contradiction" };
    var step = null;
    for (var f = 0; f < FINDERS.length; f++) { step = FINDERS[f](st); if (step) break; }
    if (!step) return { solved: false, grid: st.grid, steps: steps, maxStage: maxStage, rating: RATING[maxStage] || 0, band: bandOf(maxStage), reason: "needs-advanced-technique" };
    applyStep(step); steps.push(step); if (step.stage > maxStage) maxStage = step.stage;
  }
  var solved = st.grid.every(function (v) { return !!v; }) && conflicts(st.grid).length === 0;
  return { solved: solved, grid: st.grid, steps: steps, maxStage: maxStage, rating: RATING[maxStage] || 0, band: bandOf(maxStage), reason: solved ? "" : "incomplete" };
}
function nextStep(board, opts) {
  opts = opts || {};
  var st = { grid: board.slice(), cand: candidates(board, opts.cages || null) };
  for (var f = 0; f < FINDERS.length; f++) { var s = FINDERS[f](st); if (s) return s; }
  return null;
}
/* ---- generation ---- */
function genSolutionR(rng) {
  var g = new Array(81).fill(0);
  function fill(pos) {
    if (pos >= 81) return true;
    var nums = shuffleR([1, 2, 3, 4, 5, 6, 7, 8, 9], rng);
    for (var k = 0; k < 9; k++) { var ok = true; PEERS[pos].forEach(function (p) { if (g[p] === nums[k]) ok = false; }); if (ok) { g[pos] = nums[k]; if (fill(pos + 1)) return true; g[pos] = 0; } }
    return false;
  }
  fill(0); return g;
}
var CLUES = { easy: 40, normal: 33, hard: 28 };
function digClassic(sol, target, rng) {
  var puz = sol.slice(), clues = 81, i;
  var pairs = shuffleR(Array.from({ length: 41 }, function (_, k) { return k; }), rng);
  for (i = 0; i < pairs.length && clues > target; i++) {
    var a = pairs[i], b = 80 - a, sa = puz[a], sb = puz[b];
    puz[a] = 0; if (b !== a) puz[b] = 0;
    if (countSolutions(puz, 2) !== 1) { puz[a] = sa; puz[b] = sb; } else clues -= (b === a ? 1 : 2);
  }
  if (clues > target) {
    var singles = shuffleR(Array.from({ length: 81 }, function (_, k) { return k; }), rng);
    for (i = 0; i < singles.length && clues > target; i++) { var s = singles[i]; if (!puz[s]) continue; var sv = puz[s]; puz[s] = 0; if (countSolutions(puz, 2) !== 1) puz[s] = sv; else clues--; }
  }
  return puz;
}
function boardId(mode, diff, seed) { return "sdk2-" + mode + "-" + diff + "-" + (seed >>> 0).toString(16); }
function generate(opts) {
  var diff = opts.diff || "normal", seed = (opts.seed >>> 0), rng = mulberry32(seed);
  var band = BANDS[diff], maxAttempts = diff === "hard" ? 8 : 6;
  var best = null, bestDist = 1e9;
  for (var att = 0; att < maxAttempts; att++) {
    var sol = genSolutionR(rng);
    var puz = digClassic(sol, CLUES[diff], rng);
    var res = solveTechniques(puz);
    var dist = 0;
    if (res.maxStage < band[0]) dist = band[0] - res.maxStage;
    if (res.maxStage > band[1]) dist = res.maxStage - band[1];
    if (!res.solved) dist = 10 + att;
    var cand = { puzzle: puz, solution: sol, solved: res.solved, maxStage: res.maxStage, rating: res.rating, band: res.band, steps: res.steps.length, attempts: att + 1, boardId: boardId("classic", diff, seed) };
    if (res.solved && dist === 0) { cand.outOfBand = false; return cand; }
    if (dist < bestDist) { bestDist = dist; best = cand; }
  }
  if (best) { best.outOfBand = true; return best; }
  return null;
}
/* ---- killer ---- */
function genCagesR(sol, rng) {
  var id = new Array(81).fill(-1), cages = [];
  var order = shuffleR(Array.from({ length: 81 }, function (_, k) { return k; }), rng);
  order.forEach(function (s) {
    if (id[s] >= 0) return;
    var cid = cages.length, roll = rng();
    var size = roll < 0.08 ? 1 : roll < 0.50 ? 2 : roll < 0.82 ? 3 : roll < 0.97 ? 4 : 5;
    var cells = [s], used = {}; id[s] = cid; used[sol[s]] = 1;
    while (cells.length < size) {
      var frontier = [];
      cells.forEach(function (x) { [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (dd) { var nr = rowOf(x) + dd[0], nc = colOf(x) + dd[1]; if (nr < 0 || nr > 8 || nc < 0 || nc > 8) return; var y = nr * 9 + nc; if (id[y] < 0 && !used[sol[y]] && frontier.indexOf(y) < 0) frontier.push(y); }); });
      if (!frontier.length) break;
      var pick = frontier[Math.floor(rng() * frontier.length)];
      id[pick] = cid; used[sol[pick]] = 1; cells.push(pick);
    }
    cages.push(cells);
  });
  var sums = cages.map(function (cells) { return cells.reduce(function (a, x) { return a + sol[x]; }, 0); });
  return { id: id, cells: cages, sums: sums };
}
var KILLER_GIVENS = { easy: 14, normal: 6, hard: 0 };
function generateKiller(opts) {
  var diff = opts.diff || "normal", seed = (opts.seed >>> 0), rng = mulberry32(seed);
  var sol = genSolutionR(rng);
  var cg = genCagesR(sol, rng);
  var cages = { cells: cg.cells, sums: cg.sums };
  var puz = sol.slice(), clues = 81, target = KILLER_GIVENS[diff];
  var order = shuffleR(Array.from({ length: 81 }, function (_, k) { return k; }), rng);
  for (var i = 0; i < order.length && clues > target; i++) { var s = order[i], sv = puz[s]; puz[s] = 0; if (countSolutions(puz, 2, cages) !== 1) puz[s] = sv; else clues--; }
  return { puzzle: puz, solution: sol, cageId: cg.id, cageCells: cg.cells, cageSum: cg.sums, givens: clues, boardId: boardId("killer", diff, seed) };
}
global.SudokuCoreV2 = {
  UNITS: UNITS, PEERS: PEERS, FULL: FULL,
  candidates: candidates, conflicts: conflicts,
  countSolutions: countSolutions, solveSearch: solveSearch,
  solveTechniques: solveTechniques, nextStep: nextStep,
  cageCombos: cageCombos, cageComboMask: cageComboMask,
  generate: generate, generateKiller: generateKiller, genCages: genCagesR,
  RATING: RATING, BANDS: BANDS, STAGE_NAMES: STAGE_NAMES, CLUES: CLUES, KILLER_GIVENS: KILLER_GIVENS,
  boardId: boardId, mulberry32: mulberry32
};
if (typeof module !== "undefined" && module.exports) module.exports = global.SudokuCoreV2;
})(typeof window !== "undefined" ? window : globalThis);
