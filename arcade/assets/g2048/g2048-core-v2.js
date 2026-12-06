/* ===== Game2048CoreV2 (BN-477) =====
   Clean-room rebuild of the 2048 logic core. The source of truth is
   an exponent board: 16 cells, 0 = empty, e >= 1 means tile value
   2^e. Row slides are pure functions (extract -> merge at most once
   per tile -> pack). Spawns are seeded: the core never calls
   Math.random; every random decision takes an rng function or a
   seed. Difficulty only changes the published spawn rate of 4s
   (easy 5% / normal 10% / hard 20%). Special tiles (x2 multiplier,
   lock) enter through merge hooks in moveCells: the multiplier of a
   merge is the product of the two tiles' x2 flags (max x4) and a
   locked tile (lockN > 0) cannot merge; a merge result is always a
   plain tile. The AI layer is expectimax (max nodes = 4 directions,
   chance nodes = empty cell x {2,4} at the difficulty spawn rate)
   with an adaptive depth table, a transposition table and a node
   budget, over a published 4-factor evaluation (monotonicity,
   emptiness, smoothness, corner). Game id: g48v2-{diff}-{std|sp}-
   {seed36}; the same seed + same move list replays the same game.
   Public face: window.Game2048CoreV2 (also module.exports). */
(function (global) {
"use strict";

/* ---------- deterministic PRNG (mulberry32) ---------- */
function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- board geometry ---------- */
var DIRS = ["L", "R", "U", "D"];
/* LINES[dir] = 4 lines, each 4 cell indices in slide order
   (index 0 of a line is where tiles pile up). */
var LINES = (function () {
  var out = {}, d, line, k;
  DIRS.forEach(function (dir) {
    out[dir] = [];
    for (line = 0; line < 4; line++) {
      var pos = [];
      for (k = 0; k < 4; k++) {
        var r = (dir === "U" || dir === "D") ? (dir === "D" ? 3 - k : k) : line;
        var c = (dir === "L" || dir === "R") ? (dir === "R" ? 3 - k : k) : line;
        pos.push(r * 4 + c);
      }
      out[dir].push(pos);
    }
  });
  return out;
})();

function emptyBoard() { var b = []; for (var i = 0; i < 16; i++) b.push(0); return b; }
function emptiesOf(b) { var n = 0; for (var i = 0; i < 16; i++) if (!b[i]) n++; return n; }
function maxEOf(b) { var m = 0; for (var i = 0; i < 16; i++) if (b[i] > m) m = b[i]; return m; }
function valueOf(e) { return e ? Math.pow(2, e) : 0; }

/* ---------- one exponent line, slid toward index 0 ----------
   Returns the packed line, the score gained and the merges
   ({at, from:[i,j], e} with e = result exponent). Each tile merges
   at most once: [1,1,1,1] -> [2,2], [1,1,2] -> [2,2] (never 3). */
function slideLine(vals) {
  var tiles = [];
  vals.forEach(function (v, i) { if (v) tiles.push({ e: v, from: i }); });
  var out = [0, 0, 0, 0], merges = [], gained = 0, oi = 0, j;
  for (j = 0; j < tiles.length; j++) {
    if (j + 1 < tiles.length && tiles[j + 1].e === tiles[j].e) {
      var e = tiles[j].e + 1;
      out[oi] = e;
      merges.push({ at: oi, from: [tiles[j].from, tiles[j + 1].from], e: e });
      gained += valueOf(e);
      j++; oi++;
    } else { out[oi] = tiles[j].e; oi++; }
  }
  return { out: out, merges: merges, gained: gained };
}

/* ---------- plain move on an exponent board ---------- */
function move(board, dir) {
  var lines = LINES[dir];
  if (!lines) return null;
  var out = emptyBoard(), merges = [], gained = 0, li, k;
  for (li = 0; li < 4; li++) {
    var pos = lines[li];
    var sl = slideLine(pos.map(function (cell) { return board[cell]; }));
    sl.out.forEach(function (e, k2) { out[pos[k2]] = e; });
    sl.merges.forEach(function (m) {
      merges.push({ cell: pos[m.at], sources: [pos[m.from[0]], pos[m.from[1]]], e: m.e, value: valueOf(m.e), line: li });
      gained += valueOf(m.e);
    });
  }
  var moved = out.some(function (e, i) { return e !== board[i]; });
  return { board: out, gained: gained, moved: moved, merges: merges };
}

function legalMoves(board) {
  return DIRS.filter(function (d) { var m = move(board, d); return m && m.moved; });
}
function isOver(board) { return legalMoves(board).length === 0; }

/* ---------- move on rich cells (special-tile hooks) ----------
   cells: 16 x ({e, kind, lockN, id} | null). Pure: the input is not
   mutated. Merge predicate: equal exponents and neither side is a
   locked tile with lockN > 0. Multiplier hook: (a.x2?2:1)*(b.x2?2:1)
   so the result value is 2^(e+1) * mult (still a power of two).
   Returns the final cells plus identity events for a renderer:
   moves [{id, from, to}] and merges [{cell, survivorId, deadId,
   resultE, resultValue}]. Lock countdown is NOT done here (the
   renderer owns it, as in the legacy game). */
function moveCells(cells, dir) {
  var lines = LINES[dir];
  if (!lines) return null;
  function canMerge(a, b) {
    return a.e === b.e && !(a.kind === "lock" && a.lockN > 0) && !(b.kind === "lock" && b.lockN > 0);
  }
  function multOf(t) { return t.kind === "x2" ? 2 : 1; }
  var out = [], li, k;
  for (k = 0; k < 16; k++) out.push(null);
  var merges = [], moves = [], gained = 0;
  for (li = 0; li < 4; li++) {
    var pos = lines[li];
    var lineTiles = [];
    pos.forEach(function (cell) { var t = cells[cell]; if (t) lineTiles.push({ t: t, from: cell }); });
    var packed = [], j;
    for (j = 0; j < lineTiles.length; j++) {
      var cur = lineTiles[j];
      if (j + 1 < lineTiles.length && canMerge(cur.t, lineTiles[j + 1].t)) {
        var other = lineTiles[j + 1];
        var mult = multOf(cur.t) * multOf(other.t);
        var resultE = cur.t.e + 1 + (mult === 2 ? 1 : mult === 4 ? 2 : 0);
        var resultValue = valueOf(cur.t.e) * 2 * mult;
        packed.push({ t: { e: resultE, kind: "", lockN: 0, id: cur.t.id }, from: cur.from });
        merges.push({ survivorId: cur.t.id, deadId: other.t.id, resultE: resultE, resultValue: resultValue, line: li });
        gained += resultValue;
        j++;
      } else {
        packed.push({ t: { e: cur.t.e, kind: cur.t.kind || "", lockN: cur.t.lockN | 0, id: cur.t.id }, from: cur.from });
      }
    }
    packed.forEach(function (p, k2) {
      var cell = pos[k2];
      out[cell] = p.t;
      var mg = null;
      merges.forEach(function (m) { if (m.survivorId === p.t.id && m.cell === undefined) mg = m; });
      if (mg) mg.cell = cell;
      if (p.from !== cell) moves.push({ id: p.t.id, from: p.from, to: cell });
    });
  }
  var moved = moves.length > 0 || merges.length > 0;
  return { cells: out, gained: gained, moved: moved, merges: merges, moves: moves };
}
function isOverCells(cells) {
  return DIRS.every(function (d) { var m = moveCells(cells, d); return !m || !m.moved; });
}

/* ---------- seeded spawn ----------
   rng: () -> [0,1). fourP: probability the new tile is a 4
   (difficulty table: easy 0.05 / normal 0.10 / hard 0.20).
   special: also roll kind (x2 8%, lock 5%; a lock 2 becomes a 4,
   the legacy rule). forceKind overrides the kind roll. */
function spawn(board, rng, opts) {
  opts = opts || {};
  var fourP = typeof opts.fourP === "number" ? opts.fourP : 0.1;
  var empty = [];
  board.forEach(function (e, i) { if (!e) empty.push(i); });
  if (!empty.length) return null;
  var cell = empty[Math.floor(rng() * empty.length)];
  var e = rng() < fourP ? 2 : 1;
  var kind = "";
  if (opts.forceKind) kind = opts.forceKind;
  else if (opts.special) {
    var roll = rng();
    if (roll < 0.08) kind = "x2";
    else if (roll < 0.13) kind = "lock";
  }
  if (kind === "lock" && e === 1) e = 2;
  return { cell: cell, e: e, value: valueOf(e), kind: kind, lockN: kind === "lock" ? 3 : 0 };
}

/* ---------- evaluation: published 4-factor table ----------
   Factors (all on exponents):
   - emptiness: log2(empties+1) * W.empty
   - monotonicity: -W.mono * sum over rows/cols of min(rise, fall)
     (a line that only ever falls toward one end costs nothing)
   - smoothness: sum over adjacent non-empty pairs of
     (equal ? +W.smoothPair : -W.smoothDiff * |de|)
   - corner: W.cornerMax * maxE, plus W.cornerBonus * maxE when a
     max tile sits in a corner, minus W.cornerPenalty * maxE when
     no max tile is in any corner. */
var WEIGHTS = { empty: 100, mono: 25, smoothDiff: 10, smoothPair: 20, cornerMax: 50, cornerBonus: 60, cornerPenalty: 30 };
var CORNERS = [0, 3, 12, 15];
function evaluate(board) {
  var empties = 0, maxE = 0, i, r, c;
  for (i = 0; i < 16; i++) { if (!board[i]) empties++; if (board[i] > maxE) maxE = board[i]; }
  var emptyTerm = Math.log(empties + 1) / Math.LN2 * WEIGHTS.empty;
  var monoPen = 0;
  function linePen(vals) {
    var rise = 0, fall = 0, k;
    for (k = 0; k < 3; k++) { var d = vals[k + 1] - vals[k]; if (d > 0) rise += d; else fall -= d; }
    return Math.min(rise, fall);
  }
  for (r = 0; r < 4; r++) monoPen += linePen([board[r * 4], board[r * 4 + 1], board[r * 4 + 2], board[r * 4 + 3]]);
  for (c = 0; c < 4; c++) monoPen += linePen([board[c], board[c + 4], board[c + 8], board[c + 12]]);
  var monoTerm = -monoPen * WEIGHTS.mono;
  var smooth = 0;
  function pair(a, b) { if (a && b) smooth += (a === b) ? WEIGHTS.smoothPair : -WEIGHTS.smoothDiff * Math.abs(a - b); }
  for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) {
    if (c < 3) pair(board[r * 4 + c], board[r * 4 + c + 1]);
    if (r < 3) pair(board[r * 4 + c], board[(r + 1) * 4 + c]);
  }
  var maxInCorner = CORNERS.some(function (cell) { return board[cell] === maxE && maxE > 0; });
  var cornerTerm = WEIGHTS.cornerMax * maxE + (maxE ? (maxInCorner ? WEIGHTS.cornerBonus * maxE : -WEIGHTS.cornerPenalty * maxE) : 0);
  var parts = { empty: emptyTerm, mono: monoTerm, smooth: smooth, corner: cornerTerm };
  return { score: emptyTerm + monoTerm + smooth + cornerTerm, parts: parts, weights: WEIGHTS, empties: empties, maxE: maxE, maxInCorner: maxInCorner };
}

/* ---------- expectimax ----------
   Depth table (plies of max+chance): empties >= 4 -> 3,
   <= 3 -> 4 (measured: depth 4 on a mid board cost ~200ms in the
   build cell, over the 100ms hint target, so the table was set
   from that measurement). A node budget (default 30000) caps the
   search; when it runs out the static evaluation is returned, so
   the answer is always in bounded time. Chance branches below the
   probability cut are folded into the kept branches by
   renormalisation (the kept mass is tracked honestly). */
var PROB_CUT = 0.004;
function depthFor(empties) { return empties >= 4 ? 3 : 4; }
function expectimax(board, opts) {
  opts = opts || {};
  var fourP = typeof opts.fourP === "number" ? opts.fourP : 0.1;
  var budget = opts.nodeBudget || 30000;
  var depth = opts.depth || depthFor(emptiesOf(board));
  var tt = new Map(), nodes = 0;
  function ev(b) { return evaluate(b).score; }
  function chance(b, d) {
    if (d <= 0) return ev(b);
    var empty = [];
    b.forEach(function (e, i) { if (!e) empty.push(i); });
    if (!empty.length) return maxNode(b, d);
    var key = "c" + d + "|" + b.join(",");
    if (tt.has(key)) return tt.get(key);
    nodes++;
    var cellP = 1 / empty.length, total = 0, keptMass = 0, i, v;
    var branches = [];
    empty.forEach(function (cell) {
      branches.push({ cell: cell, e: 1, p: cellP * (1 - fourP) });
      branches.push({ cell: cell, e: 2, p: cellP * fourP });
    });
    branches.sort(function (a, b2) { return b2.p - a.p; });
    for (i = 0; i < branches.length; i++) {
      var br = branches[i];
      if (br.p < PROB_CUT && keptMass > 0.9) break;
      if (nodes > budget) break;
      var nb = b.slice(); nb[br.cell] = br.e;
      total += br.p * maxNode(nb, d - 1);
      keptMass += br.p;
    }
    var res = keptMass > 0 ? total / keptMass : ev(b);
    tt.set(key, res);
    return res;
  }
  function maxNode(b, d) {
    if (d <= 0) return ev(b);
    var key = "m" + d + "|" + b.join(",");
    if (tt.has(key)) return tt.get(key);
    nodes++;
    var best = -Infinity, any = false;
    for (var i = 0; i < 4; i++) {
      var m = move(b, DIRS[i]);
      if (!m || !m.moved) continue;
      any = true;
      var s = chance(m.board, d);
      if (s > best) best = s;
      if (nodes > budget) break;
    }
    var res = any ? best : ev(b) - 100000; /* terminal: no legal move */
    tt.set(key, res);
    return res;
  }
  var t0 = Date.now(), bestDir = null, bestScore = -Infinity, perDir = {};
  for (var i = 0; i < 4; i++) {
    var m0 = move(board, DIRS[i]);
    if (!m0 || !m0.moved) continue;
    var s0 = chance(m0.board, depth);
    perDir[DIRS[i]] = s0;
    if (s0 > bestScore) { bestScore = s0; bestDir = DIRS[i]; }
  }
  return { dir: bestDir, score: bestScore, perDir: perDir, depth: depth, nodes: nodes, ms: Date.now() - t0, over: !bestDir };
}

/* reason for a recommended direction: the strongest evaluation
   factor of the post-move board, named so the UI can say why. */
function reasonFor(board, dir) {
  var m = move(board, dir);
  if (!m || !m.moved) return null;
  var ev = evaluate(m.board);
  var ranked = [
    { factor: "empty", term: ev.parts.empty },
    { factor: "mono", term: ev.parts.mono },
    { factor: "smooth", term: ev.parts.smooth },
    { factor: "corner", term: ev.parts.corner }
  ].sort(function (a, b) { return b.term - a.term; });
  return { factor: ranked[0].factor, parts: ev.parts, gained: m.gained, merges: m.merges.length, maxInCorner: ev.maxInCorner };
}

/* ---------- autoplay bot (core only, seeded) ---------- */
function bot(seed, opts) {
  opts = opts || {};
  var fourP = opts.diff === "easy" ? 0.05 : opts.diff === "hard" ? 0.20 : 0.10;
  var rng = mulberry32(seed >>> 0);
  var board = emptyBoard(), score = 0, moves = 0;
  var s1 = spawn(board, rng, { fourP: fourP }); if (s1) board[s1.cell] = s1.e;
  var s2 = spawn(board, rng, { fourP: fourP }); if (s2) board[s2.cell] = s2.e;
  var cap = opts.maxMoves || 10000;
  while (moves < cap) {
    var bm = expectimax(board, { fourP: fourP, nodeBudget: opts.nodeBudget || 6000, depth: Math.min(depthFor(emptiesOf(board)), opts.depthCap || 3) });
    if (!bm.dir) break;
    var m = move(board, bm.dir);
    if (!m || !m.moved) break;
    board = m.board; score += m.gained; moves++;
    var sp = spawn(board, rng, { fourP: fourP });
    if (sp) board[sp.cell] = sp.e;
  }
  return { seed: seed >>> 0, score: score, moves: moves, maxE: maxEOf(board), maxValue: valueOf(maxEOf(board)), board: board, over: isOver(board) };
}

function gameId(diff, special, seed) {
  return "g48v2-" + (diff || "normal") + "-" + (special ? "sp" : "std") + "-" + (seed >>> 0).toString(36);
}

global.Game2048CoreV2 = {
  version: "g2048-core-v2",
  DIRS: DIRS, LINES: LINES, WEIGHTS: WEIGHTS,
  mulberry32: mulberry32,
  emptyBoard: emptyBoard, emptiesOf: emptiesOf, maxEOf: maxEOf, valueOf: valueOf,
  slideLine: slideLine, move: move, moveCells: moveCells,
  legalMoves: legalMoves, isOver: isOver, isOverCells: isOverCells,
  spawn: spawn, evaluate: evaluate, expectimax: expectimax, depthFor: depthFor,
  reasonFor: reasonFor, bot: bot, gameId: gameId
};
if (typeof module !== "undefined" && module.exports) module.exports = global.Game2048CoreV2;
})(typeof window !== "undefined" ? window : globalThis);
