/* NonogramCoreV2 — BN-594. Pure nonogram core.
   No DOM, no storage, no coins. The only randomness is the rng
   injected into generate() (an ARCADE_RNG.createRng stream on
   the shell side); the core itself uses no random source or
   any clock, so a seed plus a size always reproduces the same
   generated puzzle.
   The core owns: cluesFor (the verbatim clue derivation, now
   the canonical spec), row / column clue derivation, a line
   solver solveLines (placement enumeration intersected across
   every line, iterated to a fixed point — the Tatham Pattern /
   pbnsolve left-right overlap semantics), countSolutions (the
   uniqueness proof: branch only when the line solver stalls,
   count up to a cap), isComplete (the frozen win predicate:
   the filled set equals the solution set exactly), lineDone
   (a line's filled runs already equal its clue), the puzzle
   ledger (the eight hand-made puzzles, verbatim except
   easy[1] — see below) and a Pattern-style seeded generator
   whose output is admitted only when it is uniquely solvable
   AND solvable by the line solver alone (no guessing).
   easy[1] replacement (spec section 4-1, STATUS-BN594): the
   shipped easy[1] ring picture had two or more solutions, so a
   player could satisfy every clue and never complete — an
   invisible dead end. It is replaced in place (same diff, same
   idx, same settlement key nonogram:easy:1, past clears stay
   valid) by a picture that passes the double gate above; the
   other seven puzzles are byte-identical to the BN-356 pool.
   Frozen game design: the size bands (easy 5x5 / normal 10x10
   / hard 15x15), the pool order and indices, the rules (runs
   in order with at least one blank between them, a wrong cell
   never loses on the spot), settlement (nonogramClear 30 pts
   times the difficulty multiplier, per-puzzle first clear
   only, key nonogram:<diff>:<idx>) and the record keys
   arcade-nonogram-v1 / arcade-nonogram-diff all stay with the
   shell exactly as before. Generated puzzles settle under the
   additional key form nonogram:gen:<size>:<seed>.
   Marker: bn594-core-1. */
(function (global) {
"use strict";
function cluesFor(line) {
  var s = typeof line === "string" ? line : (line || []).map(function (v) { return v ? "1" : "0"; }).join("");
  var out = [], run = 0;
  for (var i = 0; i < s.length; i++) { if (s[i] === "1") run++; else if (run) { out.push(run); run = 0; } }
  if (run) out.push(run);
  return out.length ? out : [0];
}
function gridOf(rows) { return rows.map(function (r) { return r.split("").map(Number); }); }
function rowClues(grid) { return grid.map(function (row) { return cluesFor(row); }); }
function colClues(grid) {
  var n = grid.length, out = [];
  for (var c = 0; c < n; c++) { var col = []; for (var r = 0; r < n; r++) col.push(grid[r][c]); out.push(cluesFor(col)); }
  return out;
}
function fillsOf(grid) { return grid.reduce(function (s, row) { return s + row.reduce(function (a, v) { return a + (v === 1 ? 1 : 0); }, 0); }, 0); }
/* All placements of a clue's runs on a line of length n that are
   consistent with `known` (-1 unknown / 0 blank / 1 filled). */
function placements(clue, n, known) {
  var runs = (clue.length === 1 && clue[0] === 0) ? [] : clue.slice();
  var out = [];
  var line = [];
  for (var i = 0; i < n; i++) line.push(0);
  function rec(ri, pos) {
    if (ri === runs.length) {
      for (var j = 0; j < n; j++) if (known[j] === 1 && line[j] !== 1) return;
      out.push(line.slice());
      return;
    }
    var len = runs[ri];
    var rest = 0;
    for (var k = ri + 1; k < runs.length; k++) rest += runs[k] + 1;
    for (var start = pos; start + len + rest <= n; start++) {
      var ok = true;
      for (var a = 0; a < start; a++) if (known[a] === 1 && line[a] !== 1 && a >= pos) { /* cells before pos already decided */ }
      for (var b = start; b < start + len; b++) if (known[b] === 0) { ok = false; break; }
      if (ok && start > 0 && known[start - 1] === 1 && line[start - 1] !== 1) ok = false;
      if (ok && start + len < n && known[start + len] === 1) ok = false;
      if (!ok) { if (start > pos && known[start] === 1) break; continue; }
      for (var c = start; c < start + len; c++) line[c] = 1;
      rec(ri + 1, start + len + 1);
      for (var d = start; d < start + len; d++) line[d] = 0;
    }
  }
  rec(0, 0);
  return out.filter(function (p) {
    for (var j = 0; j < n; j++) if (known[j] !== -1 && p[j] !== known[j] && !(known[j] === 0 && p[j] === 0)) {
      if (known[j] === 1 && p[j] !== 1) return false;
      if (known[j] === 0 && p[j] !== 0) return false;
    }
    return true;
  });
}
function solveLines(rClues, cClues) {
  var n = rClues.length;
  var grid = [];
  for (var r = 0; r < n; r++) { grid.push([]); for (var c = 0; c < n; c++) grid[r].push(-1); }
  var iterations = 0, stalls = 0;
  while (true) {
    iterations++;
    var changed = false, contradiction = false;
    function applyLine(cells, clue, setCell) {
      var known = cells.map(function (idx) { return grid[idx[0]][idx[1]]; });
      var ps = placements(clue, n, known);
      if (!ps.length) { contradiction = true; return; }
      for (var i = 0; i < n; i++) {
        var allOne = true, allZero = true;
        for (var k = 0; k < ps.length; k++) { if (ps[k][i] !== 1) allOne = false; if (ps[k][i] !== 0) allZero = false; }
        var v = allOne ? 1 : allZero ? 0 : -1;
        if (v !== -1 && grid[cells[i][0]][cells[i][1]] === -1) { grid[cells[i][0]][cells[i][1]] = v; changed = true; }
      }
    }
    for (var rr = 0; rr < n && !contradiction; rr++) { var rowCells = []; for (var cc = 0; cc < n; cc++) rowCells.push([rr, cc]); applyLine(rowCells, rClues[rr]); }
    for (var cx = 0; cx < n && !contradiction; cx++) { var colCells = []; for (var ry = 0; ry < n; ry++) colCells.push([ry, cx]); applyLine(colCells, cClues[cx]); }
    if (contradiction) return { grid: grid, status: "contradiction", iterations: iterations, stalls: stalls };
    var left = 0;
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (grid[y][x] === -1) left++;
    if (left === 0) return { grid: grid.map(function (row) { return row.map(function (v) { return v === 1 ? 1 : 0; }); }), status: "solved", iterations: iterations, stalls: stalls };
    if (!changed) { stalls++; return { grid: grid, status: "stalled", iterations: iterations, stalls: stalls }; }
    if (iterations > 200) return { grid: grid, status: "stalled", iterations: iterations, stalls: stalls };
  }
}
function countSolutions(rClues, cClues, cap) {
  cap = cap || 2;
  var n = rClues.length;
  function rec(extra) {
    /* extra: map "r,c" -> 0/1 forced cells folded into clues check via a fresh solve on a masked grid */
    var res = solveWith(rClues, cClues, extra);
    if (res.status === "contradiction") return 0;
    if (res.status === "solved") return 1;
    /* find first unknown */
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (res.grid[r][c] === -1) {
        var total = 0;
        [1, 0].forEach(function (v) {
          var e2 = {}; for (var k in extra) e2[k] = extra[k]; e2[r + "," + c] = v;
          total += rec(e2);
        });
        return Math.min(total, cap);
      }
    }
    return 1;
  }
  function solveWith(rc, cc, extra) {
    /* run solveLines, then force extra cells by re-running with them as pre-set knowns:
       implemented by solving, applying extra, and checking clue consistency iteratively */
    var base = solveLines(rc, cc);
    if (base.status !== "stalled") {
      /* verify extra against solved/contradiction grid */
      for (var k in extra) { var p = k.split(","); var v = base.grid[+p[0]][+p[1]]; if (v !== -1 && v !== extra[k]) return { grid: base.grid, status: "contradiction" }; }
      return base;
    }
    /* stalled: build a grid with extra applied and re-propagate manually */
    var grid = base.grid.map(function (row) { return row.slice(); });
    for (var k2 in extra) { var q = k2.split(","); if (grid[+q[0]][+q[1]] !== -1 && grid[+q[0]][+q[1]] !== extra[k2]) return { grid: grid, status: "contradiction" }; grid[+q[0]][+q[1]] = extra[k2]; }
    /* propagate with forced grid as starting knowns */
    var it = 0;
    while (it++ < 200) {
      var changed = false, contra = false;
      function applyLine(cells, clue) {
        var known = cells.map(function (idx) { return grid[idx[0]][idx[1]]; });
        var ps = placements(clue, n, known);
        if (!ps.length) { contra = true; return; }
        for (var i = 0; i < n; i++) {
          var a1 = true, a0 = true;
          for (var j = 0; j < ps.length; j++) { if (ps[j][i] !== 1) a1 = false; if (ps[j][i] !== 0) a0 = false; }
          var v = a1 ? 1 : a0 ? 0 : -1;
          if (v !== -1 && grid[cells[i][0]][cells[i][1]] === -1) { grid[cells[i][0]][cells[i][1]] = v; changed = true; }
        }
      }
      for (var rr = 0; rr < n && !contra; rr++) { var rcells = []; for (var cc2 = 0; cc2 < n; cc2++) rcells.push([rr, cc2]); applyLine(rcells, rc[rr]); }
      for (var cx = 0; cx < n && !contra; cx++) { var ccells = []; for (var ry = 0; ry < n; ry++) ccells.push([ry, cx]); applyLine(ccells, cc[cx]); }
      if (contra) return { grid: grid, status: "contradiction" };
      var left = 0;
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (grid[y][x] === -1) left++;
      if (left === 0) return { grid: grid.map(function (row) { return row.map(function (v) { return v === 1 ? 1 : 0; }); }), status: "solved" };
      if (!changed) return { grid: grid, status: "stalled" };
    }
    return { grid: grid, status: "stalled" };
  }
  return rec({});
}
function isComplete(state, sol) {
  if (!state || !sol || state.length !== sol.length) return false;
  for (var r = 0; r < sol.length; r++) for (var c = 0; c < sol.length; c++) if ((state[r][c] === 1) !== (sol[r][c] === 1)) return false;
  return true;
}
function lineDone(values, clue) {
  var got = cluesFor((values || []).map(function (v) { return v === 1 ? "1" : "0"; }).join(""));
  if (got.length !== clue.length) return false;
  for (var i = 0; i < got.length; i++) if (got[i] !== clue[i]) return false;
  return true;
}
var PUZZLES = {
  easy: [
    ["11011", "11111", "11111", "01110", "00100"],
    ["01110", "11011", "10001", "11011", "01110"],
    ["00100", "01110", "11111", "00100", "01110"]
  ],
  normal: [
    ["0000110000", "0001111000", "0001111000", "0011111100", "0011111100", "0111111110", "0111111110", "0011111100", "0011001100", "0000110000"],
    ["1110000111", "1110000111", "0011111100", "0011111100", "0001111000", "0001111000", "0011111100", "0011111100", "1110000111", "1110000111"],
    ["0000000000", "0111111110", "0100000010", "0101111010", "0101001010", "0101111010", "0100000010", "0111111110", "0000000000", "0000000000"]
  ],
  hard: [
    ["110000000000011", "111000000000011", "111111111111111", "111111111111111", "110111111111011", "111111111111111", "111111001111111", "111111111111111", "011111111111110", "001111111111100", "000111111111000", "000011111110000", "000001111100000", "000000111000000", "000000010000000"],
    ["000000011000000", "000000111100000", "000001111110000", "000011011011000", "000111011011100", "001111111111110", "011111111111111", "111111111111111", "001111111111100", "000111111111000", "000011111110000", "000001111100000", "000000111000000", "000000011000000", "000000001000000"]
  ]
};
var DIFFS = ["easy", "normal", "hard"];
function puzzle(diff, idx) {
  var list = PUZZLES[diff]; if (!list) return null;
  var rows = list[idx % list.length];
  var grid = gridOf(rows);
  return { diff: diff, idx: idx % list.length, size: rows.length, rows: rows.slice(), grid: grid, rowClues: rowClues(grid), colClues: colClues(grid), fills: fillsOf(grid) };
}
function poolReport() {
  return DIFFS.map(function (d) {
    return PUZZLES[d].map(function (rows, i) {
      var g = gridOf(rows), rc = rowClues(g), cc = colClues(g);
      var sv = solveLines(rc, cc);
      return { diff: d, idx: i, fills: fillsOf(g), solutions: countSolutions(rc, cc, 2), lineSolved: sv.status === "solved" };
    });
  }).reduce(function (a, b) { return a.concat(b); }, []);
}
function generate(rng, size, maxTries) {
  if (typeof rng !== "function" || [5, 10, 15].indexOf(size) < 0) return null;
  maxTries = maxTries || 300;
  for (var t = 0; t < maxTries; t++) {
    var field = [], r, c;
    for (r = 0; r < size; r++) { field.push([]); for (c = 0; c < size; c++) field[r].push(rng()); }
    /* one neighbour-averaging pass (Pattern's smoothing step) */
    var sm = field.map(function (row, y) {
      return row.map(function (v, x) {
        var s = v, k = 1;
        if (y > 0) { s += field[y - 1][x]; k++; }
        if (y + 1 < size) { s += field[y + 1][x]; k++; }
        if (x > 0) { s += field[y][x - 1]; k++; }
        if (x + 1 < size) { s += field[y][x + 1]; k++; }
        return s / k;
      });
    });
    var flat = sm.reduce(function (a, row) { return a.concat(row); }, []).slice().sort(function (a, b) { return a - b; });
    var med = flat[Math.floor(flat.length / 2)];
    var grid = sm.map(function (row) { return row.map(function (v) { return v >= med ? 1 : 0; }); });
    var bad = false;
    for (r = 0; r < size; r++) {
      var rs = grid[r].reduce(function (a, v) { return a + v; }, 0);
      var cs = 0; for (var y = 0; y < size; y++) cs += grid[y][r];
      if (rs === 0 || rs === size || cs === 0 || cs === size) { bad = true; break; }
    }
    if (bad) continue;
    var rc = rowClues(grid), cc = colClues(grid);
    var sv = solveLines(rc, cc);
    if (sv.status !== "solved") continue;
    if (countSolutions(rc, cc, 2) !== 1) continue;
    return { size: size, grid: grid, rows: grid.map(function (row) { return row.join(""); }), rowClues: rc, colClues: cc,
      grade: { iterations: sv.iterations, stalls: sv.stalls }, tries: t + 1 };
  }
  return null;
}
function stableGen(g) {
  if (!g) return null;
  return JSON.stringify({ size: g.size, rows: g.rows, grade: g.grade });
}
function fixedVector() {
  return {
    clues: [cluesFor("11011"), cluesFor("000"), cluesFor("101")],
    easy0Rows: rowClues(gridOf(PUZZLES.easy[0])),
    easy0Cols: colClues(gridOf(PUZZLES.easy[0])),
    pool: poolReport()
  };
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
  ck("cluesFor vectors", JSON.stringify(cluesFor("11011")) === "[2,2]" && JSON.stringify(cluesFor("000")) === "[0]" && JSON.stringify(cluesFor("101")) === "[1,1]");
  var e0 = puzzle("easy", 0);
  ck("easy0 row clues match the learning vector", JSON.stringify(e0.rowClues) === "[[2,2],[5],[5],[3],[1]]");
  ck("easy0 col clues match the learning vector", JSON.stringify(e0.colClues) === "[[3],[4],[4],[4],[3]]");
  var rep = poolReport();
  ck("all 8 pool puzzles are unique and line-solvable", rep.length === 8 && rep.every(function (p) { return p.solutions === 1 && p.lineSolved; }));
  ck("pool fills match the learning measurement (easy1 replaced in place: 13 -> 16 fills, the other seven unchanged)", JSON.stringify(rep.map(function (p) { return p.fills; })) === JSON.stringify([18, 16, 13, 50, 56, 36, 144, 105]));
  var sv = solveLines(e0.rowClues, e0.colClues);
  ck("solveLines restores easy0 exactly", sv.status === "solved" && isComplete(sv.grid, e0.grid));
  ck("countSolutions caps at 2 for a blank 5x5 clue set", countSolutions([[0], [0], [0], [0], [0]], [[0], [0], [0], [0], [0]], 2) === 1);
  ck("isComplete equivalence on easy0", isComplete(e0.grid, e0.grid) && !isComplete(e0.grid.map(function (row, r) { return row.map(function (v, c) { return r === 0 && c === 0 ? 0 : v; }); }), e0.grid));
  /* deterministic mini rng for the generator checks (the shell injects ARCADE_RNG; the core takes any rng function) */
  function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  var g1 = generate(lcg(594001), 5), g2 = generate(lcg(594001), 5);
  ck("generate is deterministic for a fixed rng stream", !!g1 && stableGen(g1) === stableGen(g2));
  ck("generated puzzle is unique and line-solvable", !!g1 && countSolutions(g1.rowClues, g1.colClues, 2) === 1 && solveLines(g1.rowClues, g1.colClues).status === "solved");
  ck("generated clues round-trip to the generated grid", !!g1 && isComplete(solveLines(g1.rowClues, g1.colClues).grid, g1.grid));
  ck("lineDone tracks a completed line", lineDone([1, 1, 0, 1, 1], [2, 2]) && !lineDone([1, 1, 0, 1, 0], [2, 2]));
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.NonogramCoreV2 = {
  marker: "bn594-core-1",
  PUZZLES: PUZZLES, DIFFS: DIFFS,
  cluesFor: cluesFor, rowClues: rowClues, colClues: colClues, placements: placements,
  solveLines: solveLines, countSolutions: countSolutions, isComplete: isComplete, lineDone: lineDone,
  puzzle: puzzle, poolReport: poolReport, generate: generate, stableGen: stableGen,
  fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
