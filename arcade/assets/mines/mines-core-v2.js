/* MinesCoreV2 — clean-room pure-logic core for Minesweeper (BN-475).
   Variable board {cols, rows, mines}; seeded deterministic layout
   generation (mulberry32, no Math.random anywhere in this file);
   a 3-stage solver (1: single-cell rules, 2: subset rule,
   3: frontier enumeration by connected components with per-cell
   mine probabilities and honest "incomplete" reporting when the
   enumeration caps are exceeded); no-guess generation with an
   adjustment pass (relocate mines out of the stuck frontier and
   re-verify) instead of the legacy silent fallback; the classic
   chord rule (fires only when the surrounding flag count equals
   the number); and the competitive metrics 3BV / openings /
   completion ratio (3BV = openings + isolated numbered cells, the
   standard definition from the competitive community).
   Everything here is pure: no DOM, no storage, no globals besides
   the exported window.MinesCoreV2. */
(function (global) {
"use strict";

function mulberry32(seed) {
  var s = (seed >>> 0) || 1;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    var t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

var PRESETS = {
  beginner:     { cols: 9,  rows: 9,  mines: 10, label: "beginner 9x9/10" },
  intermediate: { cols: 16, rows: 16, mines: 40, label: "intermediate 16x16/40" },
  expert:       { cols: 30, rows: 16, mines: 99, label: "expert 16x30/99" },
  legacyEasy:   { cols: 9,  rows: 9,  mines: 8,  label: "legacy easy 9x9/8" },
  legacyNormal: { cols: 9,  rows: 9,  mines: 10, label: "legacy normal 9x9/10" },
  legacyHard:   { cols: 9,  rows: 9,  mines: 14, label: "legacy hard 9x9/14" }
};

function neighbors(idx, cols, rows) {
  var r = Math.floor(idx / cols), c = idx % cols, out = [], dr, dc, nr, nc;
  for (dr = -1; dr <= 1; dr++) for (dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    nr = r + dr; nc = c + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push(nr * cols + nc);
  }
  return out;
}

function numbersFor(mine, cols, rows) {
  var total = cols * rows, num = new Array(total), i;
  for (i = 0; i < total; i++) {
    if (mine[i]) { num[i] = -1; continue; }
    var n = 0, nb = neighbors(i, cols, rows);
    for (var j = 0; j < nb.length; j++) if (mine[nb[j]]) n++;
    num[i] = n;
  }
  return num;
}

/* Queue-based flood fill: opens start and, through 0-cells, their
   whole region plus the bordering numbered cells. Mutates `open`;
   returns the list of newly opened cells. Flagged cells and mines
   are never opened. */
function floodOpen(mine, num, cols, rows, open, flag, start) {
  var opened = [];
  if (open[start] || flag[start] || mine[start]) return opened;
  var queue = [start], head = 0;
  open[start] = true; opened.push(start);
  while (head < queue.length) {
    var x = queue[head++];
    if (num[x] !== 0) continue;
    var nb = neighbors(x, cols, rows);
    for (var j = 0; j < nb.length; j++) {
      var k = nb[j];
      if (open[k] || flag[k] || mine[k]) continue;
      open[k] = true; opened.push(k);
      if (num[k] === 0) queue.push(k);
    }
  }
  return opened;
}

function threeBV(mine, cols, rows) {
  var total = cols * rows, num = numbersFor(mine, cols, rows);
  var covered = new Array(total).fill(false);
  var openings = 0, i, j;
  for (i = 0; i < total; i++) {
    if (mine[i] || num[i] !== 0 || covered[i]) continue;
    /* one opening: BFS the zero region, covering its border */
    openings++;
    var queue = [i]; covered[i] = true;
    while (queue.length) {
      var x = queue.pop(), nb = neighbors(x, cols, rows);
      for (j = 0; j < nb.length; j++) {
        var k = nb[j];
        if (mine[k] || covered[k]) continue;
        covered[k] = true;
        if (num[k] === 0) queue.push(k);
      }
    }
  }
  var isolated = 0;
  for (i = 0; i < total; i++) if (!mine[i] && num[i] > 0 && !covered[i]) isolated++;
  return { threeBV: openings + isolated, openings: openings, isolatedNumbers: isolated };
}

function boardId(cols, rows, mines, seed, safe) {
  return "mc2-" + cols + "x" + rows + "-" + mines + "-" + (seed >>> 0).toString(16) + "-" + safe;
}

/* ---------- constraints ---------- */
function buildConstraints(num, cols, rows, open, flag) {
  var total = cols * rows, cons = [], i;
  for (i = 0; i < total; i++) {
    if (!open[i] || num[i] <= 0) continue;
    var unk = [], fl = 0, nb = neighbors(i, cols, rows);
    for (var j = 0; j < nb.length; j++) {
      var k = nb[j];
      if (flag[k]) fl++; else if (!open[k]) unk.push(k);
    }
    if (unk.length) cons.push({ from: i, cells: unk, rem: num[i] - fl });
  }
  return cons;
}

/* ---------- stage 3: frontier enumeration ----------
   Groups frontier cells into connected components (cells linked by
   a shared constraint), enumerates each component completely under
   its local constraints, and reports per-cell mine probabilities.
   A component larger than capCells, or one whose enumeration
   exceeds capSolutions, is skipped and reported as incomplete —
   never silently approximated. Probabilities are component-local
   (the standard solver practice); cells at exactly 0 or 1 are
   certain in every global solution too, because any global
   solution restricts to a local one. */
function enumerateFrontier(cons, totalMinesLeft, unknownCount, capCells, capSolutions) {
  var frontier = {}, i, j;
  cons.forEach(function (c) { c.cells.forEach(function (k) { frontier[k] = true; }); });
  var fCells = Object.keys(frontier).map(Number);
  /* union-find over cells sharing a constraint */
  var parent = {};
  fCells.forEach(function (k) { parent[k] = k; });
  function find(x) { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
  cons.forEach(function (c) {
    for (j = 1; j < c.cells.length; j++) { var a = find(c.cells[0]), b = find(c.cells[j]); if (a !== b) parent[a] = b; }
  });
  var comps = {};
  fCells.forEach(function (k) { var r = find(k); (comps[r] = comps[r] || []).push(k); });
  var prob = {}, incomplete = false, solutions = 0;
  var compList = Object.keys(comps).map(function (r) { return comps[r]; });
  /* global feasibility window for a component's mine count:
     other frontier cells can hold between 0 and their count, and
     the non-frontier unknowns between 0 and their count. */
  var nonFrontierUnknowns = unknownCount - fCells.length;
  compList.forEach(function (cells) {
    if (cells.length > capCells) { incomplete = true; cells.forEach(function (k) { prob[k] = null; }); return; }
    var local = cons.filter(function (c) { return c.cells.every(function (k) { return cells.indexOf(k) >= 0; }); });
    var idxOf = {}; cells.forEach(function (k, ix) { idxOf[k] = ix; });
    var assign = new Array(cells.length).fill(0);
    var mineHits = new Array(cells.length).fill(0);
    var found = 0;
    var otherFrontier = fCells.length - cells.length;
    var kMin = Math.max(0, totalMinesLeft - otherFrontier - nonFrontierUnknowns);
    var kMax = Math.min(cells.length, totalMinesLeft);
    function consistent(upto) {
      for (var ci = 0; ci < local.length; ci++) {
        var c = local[ci], sum = 0, rest = 0;
        for (var cj = 0; cj < c.cells.length; cj++) {
          var ix = idxOf[c.cells[cj]];
          if (ix <= upto) sum += assign[ix]; else rest++;
        }
        if (sum > c.rem || sum + rest < c.rem) return false;
      }
      return true;
    }
    (function rec(pos, minesSoFar) {
      if (found > capSolutions) return;
      if (pos === cells.length) {
        if (minesSoFar < kMin || minesSoFar > kMax) return;
        if (!consistent(pos - 1)) return;
        found++;
        for (var q = 0; q < cells.length; q++) if (assign[q]) mineHits[q]++;
        return;
      }
      assign[pos] = 0; if (consistent(pos)) rec(pos + 1, minesSoFar);
      assign[pos] = 1; if (consistent(pos)) rec(pos + 1, minesSoFar + 1);
      assign[pos] = 0;
    })(0, 0);
    if (found > capSolutions || found === 0) { incomplete = true; cells.forEach(function (k) { prob[k] = null; }); return; }
    solutions += found;
    cells.forEach(function (k, ix) { prob[k] = mineHits[ix] / found; });
  });
  /* non-frontier unknowns share the leftover probability evenly */
  var frontierMinesExpected = 0;
  fCells.forEach(function (k) { if (typeof prob[k] === "number") frontierMinesExpected += prob[k]; });
  return { prob: prob, incomplete: incomplete, solutions: solutions, frontier: fCells.length, nonFrontierUnknowns: nonFrontierUnknowns, frontierMinesExpected: frontierMinesExpected };
}

/* ---------- the 3-stage solver ----------
   state: {mine, cols, rows, open, flag} — open/flag are copied, the
   input is not mutated. With start given and nothing open yet, the
   first-click flood is applied first. Returns the deduction result:
   solved, the highest stage that made progress, certain-safe and
   certain-mine cells, per-cell probabilities (stage 3), and whether
   enumeration was incomplete. */
function solve(mineIn, cols, rows, opts) {
  opts = opts || {};
  var total = cols * rows;
  var mine = mineIn.slice(0, total).map(Boolean);
  var num = numbersFor(mine, cols, rows);
  var open = new Array(total).fill(false), flag = new Array(total).fill(false);
  var i, j;
  if (opts.open) for (i = 0; i < total; i++) open[i] = !!opts.open[i];
  if (opts.flag) for (i = 0; i < total; i++) flag[i] = !!opts.flag[i];
  if (typeof opts.start === "number" && !open.some(Boolean)) floodOpen(mine, num, cols, rows, open, flag, opts.start);
  var totalMines = mine.filter(Boolean).length;
  var stage = 0, incomplete = false, prob = {}, solutions = 0;
  var guard = 0;
  while (guard++ < 300) {
    var changed = false, usedStage = 0;
    var cons = buildConstraints(num, cols, rows, open, flag);
    /* stage 1: single-cell rules */
    for (i = 0; i < cons.length; i++) {
      var c1 = cons[i];
      if (c1.rem === 0) {
        for (j = 0; j < c1.cells.length; j++) if (!open[c1.cells[j]]) { floodOpen(mine, num, cols, rows, open, flag, c1.cells[j]); changed = true; usedStage = Math.max(usedStage, 1); }
      } else if (c1.rem === c1.cells.length) {
        for (j = 0; j < c1.cells.length; j++) if (!flag[c1.cells[j]]) { flag[c1.cells[j]] = true; changed = true; usedStage = Math.max(usedStage, 1); }
      }
    }
    if (changed) { stage = Math.max(stage, usedStage); continue; }
    /* stage 2: subset rule */
    cons = buildConstraints(num, cols, rows, open, flag);
    for (i = 0; i < cons.length && !changed; i++) for (j = 0; j < cons.length && !changed; j++) {
      if (i === j) continue;
      var A = cons[i], B = cons[j];
      if (!A.cells.length || A.cells.length >= B.cells.length) continue;
      var inB = {}; B.cells.forEach(function (k) { inB[k] = 1; });
      if (!A.cells.every(function (k) { return inB[k]; })) continue;
      var diff = B.cells.filter(function (k) { return A.cells.indexOf(k) < 0; });
      var dm = B.rem - A.rem;
      if (dm === 0) { diff.forEach(function (k) { floodOpen(mine, num, cols, rows, open, flag, k); }); changed = true; }
      else if (dm === diff.length) { diff.forEach(function (k) { flag[k] = true; }); changed = true; }
    }
    if (changed) { stage = Math.max(stage, 2); continue; }
    /* stage 3: frontier enumeration */
    cons = buildConstraints(num, cols, rows, open, flag);
    if (!cons.length) break;
    var flagsUsed = flag.filter(Boolean).length;
    var unknownCount = 0;
    for (i = 0; i < total; i++) if (!open[i] && !flag[i]) unknownCount++;
    var en = enumerateFrontier(cons, totalMines - flagsUsed, unknownCount, opts.capCells || 22, opts.capSolutions || 50000);
    prob = en.prob; solutions = en.solutions;
    if (en.incomplete) incomplete = true;
    var progressed = false;
    Object.keys(prob).forEach(function (k) {
      var idx = Number(k), p = prob[k];
      if (p === 0 && !open[idx]) { floodOpen(mine, num, cols, rows, open, flag, idx); progressed = true; }
      else if (p === 1 && !flag[idx]) { flag[idx] = true; progressed = true; }
    });
    if (progressed) { stage = 3; continue; }
    break;
  }
  var safe = [], minesFound = [];
  for (i = 0; i < total; i++) {
    if (open[i] && !mine[i]) safe.push(i);
    if (flag[i]) minesFound.push(i);
  }
  var solved = true;
  for (i = 0; i < total; i++) if (!mine[i] && !open[i]) { solved = false; break; }
  return { solved: solved, stage: stage, open: open, flag: flag, safe: safe, minesFound: minesFound, prob: prob, incomplete: incomplete, solutions: solutions };
}

/* ---------- assist: analyse a live position ----------
   Uses ONLY the visible state (numbers, open, flag) plus the total
   mine count — never the mine layout. Returns certain moves when
   they exist, otherwise the minimum-probability cell, each with a
   structured reason the UI can phrase. */
function analyze(numIn, cols, rows, openIn, flagIn, totalMines) {
  var total = cols * rows, i;
  var num = numIn.slice(0, total);
  var open = openIn.slice(0, total).map(Boolean), flag = flagIn.slice(0, total).map(Boolean);
  var cons = buildConstraints(num, cols, rows, open, flag);
  for (i = 0; i < cons.length; i++) {
    var c = cons[i];
    if (c.rem === 0) return { kind: "certain-safe", cell: c.cells[0], from: c.from, number: num[c.from], rem: 0, candidates: c.cells.length, prob: 0 };
    if (c.rem === c.cells.length) return { kind: "certain-mine", cell: c.cells[0], from: c.from, number: num[c.from], rem: c.rem, candidates: c.cells.length, prob: 1 };
  }
  /* subset certainties */
  for (var a = 0; a < cons.length; a++) for (var b = 0; b < cons.length; b++) {
    if (a === b) continue;
    var A = cons[a], B = cons[b];
    if (!A.cells.length || A.cells.length >= B.cells.length) continue;
    var inB = {}; B.cells.forEach(function (k) { inB[k] = 1; });
    if (!A.cells.every(function (k) { return inB[k]; })) continue;
    var diff = B.cells.filter(function (k) { return A.cells.indexOf(k) < 0; });
    var dm = B.rem - A.rem;
    if (dm === 0) return { kind: "certain-safe", cell: diff[0], from: B.from, number: num[B.from], rem: B.rem, candidates: diff.length, prob: 0, via: "subset" };
    if (dm === diff.length) return { kind: "certain-mine", cell: diff[0], from: B.from, number: num[B.from], rem: B.rem, candidates: diff.length, prob: 1, via: "subset" };
  }
  var flagsUsed = flag.filter(Boolean).length, unknownCount = 0;
  for (i = 0; i < total; i++) if (!open[i] && !flag[i]) unknownCount++;
  var en = enumerateFrontier(cons, totalMines - flagsUsed, unknownCount, 22, 50000);
  var best = null;
  Object.keys(en.prob).forEach(function (k) {
    var p = en.prob[k];
    if (typeof p !== "number") return;
    if (!best || p < best.prob) {
      var fromC = cons.filter(function (c) { return c.cells.indexOf(Number(k)) >= 0; })[0];
      best = { kind: p === 0 ? "certain-safe" : (p === 1 ? "certain-mine" : "prob"), cell: Number(k), prob: p, from: fromC ? fromC.from : -1, number: fromC ? num[fromC.from] : 0, rem: fromC ? fromC.rem : 0, candidates: fromC ? fromC.cells.length : 0 };
    }
  });
  if (!best) {
    /* no frontier information: any unknown cell is a pure guess */
    for (i = 0; i < total; i++) if (!open[i] && !flag[i]) { best = { kind: "guess", cell: i, prob: unknownCount ? (totalMines - flagsUsed) / unknownCount : 0, from: -1, number: 0, rem: 0, candidates: unknownCount }; break; }
  }
  if (best) best.incomplete = en.incomplete;
  return best;
}

/* ---------- chord (classic rule) ---------- */
function chord(num, cols, rows, open, flag, idx) {
  if (!open[idx] || num[idx] <= 0) return { fire: false, reason: "not-a-number" };
  var nb = neighbors(idx, cols, rows), fl = 0, targets = [];
  nb.forEach(function (k) { if (flag[k]) fl++; else if (!open[k]) targets.push(k); });
  if (fl !== num[idx]) return { fire: false, reason: "flag-count", flags: fl, number: num[idx], targets: targets };
  return { fire: true, flags: fl, number: num[idx], targets: targets };
}

/* ---------- generation ---------- */
function drawLayout(rnd, cols, rows, mines, banned) {
  var total = cols * rows, arr = new Array(total).fill(false), placed = 0;
  while (placed < mines) {
    var x = Math.floor(rnd() * total);
    if (banned[x] || arr[x]) continue;
    arr[x] = true; placed++;
  }
  return arr;
}

function generate(opts) {
  var cols = opts.cols || 9, rows = opts.rows || 9, mines = opts.mines || 10;
  var seed = (opts.seed >>> 0) || 1, safe = (typeof opts.safe === "number") ? opts.safe : Math.floor(cols * rows / 2);
  var rnd = mulberry32(seed);
  var banned = {}; banned[safe] = true;
  neighbors(safe, cols, rows).forEach(function (k) { banned[k] = true; });
  var maxTries = opts.maxTries || 200, adjustTries = opts.adjustTries || 40;
  var layout = drawLayout(rnd, cols, rows, mines, banned);
  if (!opts.noGuess) {
    return { mine: layout, numbers: numbersFor(layout, cols, rows), verified: false, stage: 0, tries: 1, adjusted: 0, boardId: boardId(cols, rows, mines, seed, safe), incomplete: false };
  }
  var tries = 0, last = null;
  while (tries < maxTries) {
    tries++;
    last = solve(layout, cols, rows, { start: safe });
    if (last.solved) return { mine: layout, numbers: numbersFor(layout, cols, rows), verified: true, stage: last.stage, tries: tries, adjusted: 0, boardId: boardId(cols, rows, mines, seed, safe), incomplete: false };
    layout = drawLayout(rnd, cols, rows, mines, banned);
  }
  /* adjustment pass: take the last layout the solver got stuck on,
     move every mine sitting in the stuck (unopened, unflagged)
     region to a random cell outside that region, and re-verify.
     Finite; if it still fails the board is returned explicitly
     marked unverified — the caller must say so, never silently. */
  var stuckLayout = layout;
  for (var adj = 1; adj <= adjustTries; adj++) {
    var st = solve(stuckLayout, cols, rows, { start: safe });
    if (st.solved) return { mine: stuckLayout, numbers: numbersFor(stuckLayout, cols, rows), verified: true, stage: st.stage, tries: tries, adjusted: adj, boardId: boardId(cols, rows, mines, seed, safe), incomplete: false };
    var stuck = {};
    for (var i = 0; i < cols * rows; i++) if (!st.open[i] && !st.flag[i]) stuck[i] = true;
    var next = stuckLayout.slice();
    var movable = [];
    for (i = 0; i < cols * rows; i++) if (next[i] && stuck[i]) movable.push(i);
    if (!movable.length) break;
    movable.forEach(function (m) {
      next[m] = false;
      var placedOk = false, guardDraw = 0;
      while (!placedOk && guardDraw++ < 500) {
        var x = Math.floor(rnd() * cols * rows);
        if (banned[x] || stuck[x] || next[x]) continue;
        next[x] = true; placedOk = true;
      }
      if (!placedOk) { next[m] = true; }
    });
    stuckLayout = next;
  }
  var fin = solve(stuckLayout, cols, rows, { start: safe });
  if (fin.solved) return { mine: stuckLayout, numbers: numbersFor(stuckLayout, cols, rows), verified: true, stage: fin.stage, tries: tries, adjusted: adjustTries, boardId: boardId(cols, rows, mines, seed, safe), incomplete: false };
  return { mine: stuckLayout, numbers: numbersFor(stuckLayout, cols, rows), verified: false, stage: fin.stage, tries: tries, adjusted: adjustTries, boardId: boardId(cols, rows, mines, seed, safe), incomplete: true };
}

function metrics(mine, cols, rows, open) {
  var total = cols * rows, mineCount = mine.filter(Boolean).length;
  var bv = threeBV(mine, cols, rows);
  var openedSafe = 0, i;
  for (i = 0; i < total; i++) if (open[i] && !mine[i]) openedSafe++;
  return { threeBV: bv.threeBV, openings: bv.openings, isolatedNumbers: bv.isolatedNumbers, completion: (total - mineCount) ? openedSafe / (total - mineCount) : 0, openedSafe: openedSafe, safeTotal: total - mineCount };
}

global.MinesCoreV2 = {
  version: "bn475-1",
  PRESETS: PRESETS,
  neighbors: neighbors,
  numbersFor: numbersFor,
  floodOpen: floodOpen,
  threeBV: threeBV,
  boardId: boardId,
  solve: solve,
  analyze: analyze,
  chord: chord,
  generate: generate,
  metrics: metrics,
  _mulberry32: mulberry32
};
})(typeof window !== "undefined" ? window : globalThis);
