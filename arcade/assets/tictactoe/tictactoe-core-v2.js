/* ===== TicTacToeCoreV2 (BN-532) =====
   Clean-room rebuild of the tic-tac-toe core, one implementation
   for all three board sizes (3x3 / 4x4 / 5x5, n in a row wins):

   - 3x3 is SOLVED: a table built at load by retrograde negamax
     over every reachable position (5,478 positions, D4 canonical
     forms 765). Each entry carries the game value for the side to
     move, the plies to the terminal under optimal play (fastest
     win / slowest loss, the legacy minimax ordering) and the full
     optimal move set. Move reasons follow the Newell & Simon
     (1972) priority vocabulary (win / block / fork / block-fork /
     center / opposite-corner / corner / side) as descriptive tags
     on optimal moves.
   - 4x4 / 5x5 run one threat-centred alpha-beta search with a
     transposition table. The old
     line-count heuristic (sum of 10^c) is demoted to a minor
     tie-break term; the main terms are immediate threats (n-1 in
     a line) and forks (a move that stands up two threats at
     once). 4x4 hard is NOT claimed solved: its gate is the fixed
     counter-example line the legacy depth-5 search lost, plus an
     exhaustive opponent counter-search (see STATUS-BN532).
   - threats(board, n, side) is the single enumeration API for
     the education panel and the lab: immediate winning cells,
     cells that block the opponent's win, fork moves with both
     threat cells, and the cells that answer an opponent fork.
   - Skill tiers: every random choice comes from a position-hash
     seeded RNG (mulberry32 over an FNV-1a hash of board + size +
     side + tier). No Math.random anywhere in move selection, so
     the same position + tier always yields the same move.
   Board shape is the shell's: Array(n*n), 0 empty, 1 / 2 sides.
   Public face: window.TicTacToeCoreV2. Marker: bn532-core-1. */
(function (global) {
  "use strict";

  /* ---------------- lines / terminal ---------------- */
  var linesCache = {};
  function linesFor(n) {
    if (linesCache[n]) return linesCache[n];
    var lines = [], r, c, i, line;
    for (r = 0; r < n; r++) { line = []; for (c = 0; c < n; c++) line.push(r * n + c); lines.push(line); }
    for (c = 0; c < n; c++) { line = []; for (r = 0; r < n; r++) line.push(r * n + c); lines.push(line); }
    line = []; for (i = 0; i < n; i++) line.push(i * n + i); lines.push(line);
    line = []; for (i = 0; i < n; i++) line.push(i * n + (n - 1 - i)); lines.push(line);
    linesCache[n] = lines;
    return lines;
  }
  function winner(b, n) {
    var L = linesFor(n);
    for (var i = 0; i < L.length; i++) {
      var v = b[L[i][0]];
      if (v) {
        var all = true;
        for (var j = 1; j < n; j++) if (b[L[i][j]] !== v) { all = false; break; }
        if (all) return v;
      }
    }
    return b.indexOf(0) === -1 ? 0 : -1; /* 0 = draw, -1 = ongoing */
  }
  function winLine(b, n) {
    var L = linesFor(n);
    for (var i = 0; i < L.length; i++) {
      var v = b[L[i][0]];
      if (v) {
        var all = true;
        for (var j = 1; j < n; j++) if (b[L[i][j]] !== v) { all = false; break; }
        if (all) return L[i].slice();
      }
    }
    return null;
  }
  function legalMoves(b) {
    var out = [];
    for (var i = 0; i < b.length; i++) if (!b[i]) out.push(i);
    return out;
  }
  function other(side) { return side === 1 ? 2 : 1; }
  function marksOf(b) { var m = 0; for (var i = 0; i < b.length; i++) if (b[i]) m++; return m; }

  /* ---------------- D4 canonical form ---------------- */
  function d4Maps(n) {
    var maps = [], t, r, c;
    for (t = 0; t < 8; t++) {
      var map = new Array(n * n);
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
        var nr = r, nc = c, k;
        for (k = 0; k < (t >> 1); k++) { var tmp = nr; nr = nc; nc = n - 1 - tmp; } /* rotate k*90 */
        if (t & 1) nc = n - 1 - nc; /* mirror */
        map[nr * n + nc] = r * n + c;
      }
      maps.push(map);
    }
    return maps;
  }
  var d4Cache = {};
  function canonicalKey(b, n) {
    var maps = d4Cache[n] || (d4Cache[n] = d4Maps(n));
    var best = null, t, i, s;
    for (t = 0; t < 8; t++) {
      var map = maps[t], arr = new Array(b.length);
      for (i = 0; i < b.length; i++) arr[i] = b[map[i]];
      s = arr.join("");
      if (best === null || s < best) best = s;
    }
    return best;
  }

  /* ---------------- seeded RNG (position hash) ---------------- */
  function hashPos(b, n, side, tier) {
    var h = 2166136261 >>> 0, i;
    for (i = 0; i < b.length; i++) { h ^= (b[i] + 1); h = Math.imul(h, 16777619); }
    h ^= n * 31 + side * 7 + (tier === "easy" ? 3 : tier === "normal" ? 5 : 11);
    h = Math.imul(h ^ (h >>> 13), 16777619);
    return h >>> 0;
  }
  function rngFrom(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seededPick(b, n, side, tier, pool) {
    if (!pool.length) return -1;
    if (pool.length === 1) return pool[0];
    var rng = rngFrom(hashPos(b, n, side, tier));
    return pool[Math.floor(rng() * pool.length)];
  }

  /* ---------------- threats / forks enumeration ---------------- */
  function winCells(b, n, side) {
    var L = linesFor(n), out = [], i, j;
    for (i = 0; i < L.length; i++) {
      var cnt = 0, empty = -1, blocked = false;
      for (j = 0; j < n; j++) {
        var v = b[L[i][j]];
        if (v === side) cnt++;
        else if (v === 0) { if (empty >= 0) { blocked = true; break; } empty = L[i][j]; }
        else { blocked = true; break; }
      }
      if (!blocked && cnt === n - 1 && empty >= 0 && out.indexOf(empty) === -1) out.push(empty);
    }
    return out.sort(function (a, z) { return a - z; });
  }
  function forkMoves(b, n, side) {
    /* a fork move stands up >= 2 immediate threats at once. A line
       through the played cell with (n-2) of `side`, the cell itself
       and exactly one other empty becomes a threat, so counting
       such lines per cell is exact. */
    var L = linesFor(n), byCell = {}, i, j;
    for (i = 0; i < L.length; i++) {
      var cnt = 0, empt = [];
      for (j = 0; j < n; j++) {
        var v = b[L[i][j]];
        if (v === side) cnt++;
        else if (v === 0) empt.push(L[i][j]);
      }
      if (cnt === n - 2 && empt.length === 2) {
        for (j = 0; j < 2; j++) {
          var cell = empt[j], oth = empt[1 - j];
          if (!byCell[cell]) byCell[cell] = [];
          byCell[cell].push({ line: L[i].slice(), threatCell: oth });
        }
      }
    }
    var out = [];
    Object.keys(byCell).forEach(function (k) {
      var cell = +k, recs = byCell[k];
      if (recs.length >= 2) {
        out.push({
          cell: cell,
          threats: recs.map(function (r) { return r.threatCell; }).sort(function (a, z) { return a - z; }),
          lines: recs.map(function (r) { return r.line; })
        });
      }
    });
    return out.sort(function (a, z) { return a.cell - z.cell; });
  }
  function threats(b, n, side) {
    var opp = other(side);
    var myForks = forkMoves(b, n, side);
    var oppForks = forkMoves(b, n, opp);
    var blockFork = [];
    if (oppForks.length) {
      var inSet = {};
      oppForks.forEach(function (f) { inSet[f.cell] = true; });
      /* answering cells: occupying a fork cell, or any move after
         which the opponent has no fork left */
      legalMoves(b).forEach(function (m) {
        if (inSet[m]) { blockFork.push(m); return; }
        b[m] = side;
        var left = forkMoves(b, n, opp).length;
        b[m] = 0;
        if (left === 0) blockFork.push(m);
      });
    }
    return {
      win: winCells(b, n, side),
      block: winCells(b, n, opp),
      forks: myForks,
      oppForks: oppForks,
      blockFork: blockFork.sort(function (a, z) { return a - z; })
    };
  }

  /* ---------------- reason tags (Newell & Simon vocabulary) ---------------- */
  var TAG_ORDER = ["win", "block", "fork", "block-fork", "center", "opposite-corner", "corner", "side"];
  function tagMove(b, n, side, move) {
    if (move < 0 || b[move]) return null;
    var opp = other(side), th = threats(b, n, side);
    b[move] = side;
    var won = winner(b, n) === side;
    b[move] = 0;
    if (won) return "win";
    if (th.block.indexOf(move) !== -1) return "block";
    var isFork = false;
    th.forks.forEach(function (f) { if (f.cell === move) isFork = true; });
    if (isFork) return "fork";
    if (th.blockFork.indexOf(move) !== -1) return "block-fork";
    if (n % 2 === 1 && move === (n * n - 1) / 2) return "center";
    if (n === 3) {
      var corners = [0, 2, 6, 8];
      if (corners.indexOf(move) !== -1) {
        var oppCornerOf = { 0: 8, 2: 6, 6: 2, 8: 0 };
        if (b[oppCornerOf[move]] === opp) return "opposite-corner";
        return "corner";
      }
    } else {
      var r = Math.floor(move / n), c = move % n;
      if ((r === 0 || r === n - 1) && (c === 0 || c === n - 1)) return "corner";
    }
    return "side";
  }

  /* ---------------- 3x3 solved table ---------------- */
  var table3 = null;      /* canonical key -> {v, plies} for side to move */
  var table3Raw = 0;      /* reachable positions (all orientations) */
  var table3Games = null; /* full playout counts */
  function solve3(b, turn) {
    var key = canonicalKey(b, 3) + "|" + turn;
    var hit = table3.get(key);
    if (hit) return hit;
    var w = winner(b, 3), res;
    if (w === turn) res = { v: 1, plies: 0 };
    else if (w === other(turn)) res = { v: -1, plies: 0 };
    else if (w === 0) res = { v: 0, plies: 0 };
    else {
      var moves = legalMoves(b), best = null, i;
      for (i = 0; i < moves.length; i++) {
        b[moves[i]] = turn;
        var child = solve3(b, other(turn));
        b[moves[i]] = 0;
        var cand = { v: -child.v, plies: child.plies + 1 };
        if (!best || cand.v > best.v ||
            (cand.v === best.v && ((cand.v === 1 && cand.plies < best.plies) ||
                                   (cand.v === -1 && cand.plies > best.plies) ||
                                   (cand.v === 0 && cand.plies < best.plies)))) best = cand;
      }
      res = best;
    }
    table3.set(key, res);
    return res;
  }
  function bestMoves3(b, side) {
    var w0 = winner(b, 3);
    if (w0 !== -1) return { value: w0 === 0 ? 0 : (w0 === side ? 1 : -1), plies: 0, moves: [] };
    var moves = legalMoves(b), scored = [], i;
    for (i = 0; i < moves.length; i++) {
      b[moves[i]] = side;
      var child = solve3(b, other(side));
      b[moves[i]] = 0;
      scored.push({ move: moves[i], v: -child.v, plies: child.plies + 1 });
    }
    if (!scored.length) return { value: solve3(b, side).v, plies: solve3(b, side).plies, moves: [] };
    var bv = -2;
    scored.forEach(function (s) { if (s.v > bv) bv = s.v; });
    var pool = scored.filter(function (s) { return s.v === bv; });
    var bp;
    if (bv === 1) { bp = Math.min.apply(null, pool.map(function (s) { return s.plies; })); }
    else if (bv === -1) { bp = Math.max.apply(null, pool.map(function (s) { return s.plies; })); }
    else { bp = Math.min.apply(null, pool.map(function (s) { return s.plies; })); }
    return { value: bv, plies: bp, moves: pool.filter(function (s) { return s.plies === bp; }).map(function (s) { return s.move; }) };
  }
  function buildTable3() {
    table3 = new Map();
    /* enumerate every reachable position by DFS from the empty
       board (side 1 starts, turns alternate) */
    var seen = new Set(), stack = [{ b: [0, 0, 0, 0, 0, 0, 0, 0, 0], turn: 1 }];
    while (stack.length) {
      var cur = stack.pop(), k = cur.b.join("");
      if (seen.has(k)) continue;
      seen.add(k);
      solve3(cur.b, cur.turn);
      if (winner(cur.b, 3) !== -1) continue;
      legalMoves(cur.b).forEach(function (m) {
        var nb = cur.b.slice(); nb[m] = cur.turn;
        stack.push({ b: nb, turn: other(cur.turn) });
      });
    }
    table3Raw = seen.size;
    /* full playout census */
    var counts = { p1: 0, p2: 0, draw: 0, total: 0 };
    (function walk(b, turn) {
      var w = winner(b, 3);
      if (w !== -1) {
        counts.total++;
        if (w === 1) counts.p1++; else if (w === 2) counts.p2++; else counts.draw++;
        return;
      }
      legalMoves(b).forEach(function (m) { b[m] = turn; walk(b, other(turn)); b[m] = 0; });
    })([0, 0, 0, 0, 0, 0, 0, 0, 0], 1);
    table3Games = counts;
  }
  buildTable3();

  /* legacy-scale score for the education judge: CPU-style minimax
     score (10 - final marks for a win) reconstructed from the
     table's value + plies */
  function score3For(b, sideToMove, perspective) {
    var res = solve3(b, sideToMove);
    var marks = marksOf(b), finalMarks = marks + res.plies;
    if (res.v === 0) return 0;
    var winSide = res.v === 1 ? sideToMove : other(sideToMove);
    var s = 10 - finalMarks; /* winner's speed bonus */
    return winSide === perspective ? s : -s;
  }

  /* ---------------- variant search (4x4 / 5x5) ---------------- */
  var POW = [0, 1, 10, 100, 1000, 10000, 100000];
  function evalPos(b, n, side) {
    /* from `side` perspective. Main terms: immediate threats and
       fork availability; line potential is a minor tie-break. */
    var opp = other(side), L = linesFor(n), score = 0, i, j;
    var myThreatLines = 0, oppThreatLines = 0;
    for (i = 0; i < L.length; i++) {
      var cs = 0, co = 0;
      for (j = 0; j < n; j++) { var v = b[L[i][j]]; if (v === side) cs++; else if (v === opp) co++; }
      if (cs && co) continue;
      if (cs) { score += POW[cs]; if (cs === n - 1) myThreatLines++; }
      else if (co) { score -= POW[co]; if (co === n - 1) oppThreatLines++; }
    }
    score += (myThreatLines - oppThreatLines) * POW[n - 1];
    if (forkExists(b, n, side)) score += 2 * POW[n - 1];
    if (forkExists(b, n, opp)) score -= 2 * POW[n - 1];
    return score;
  }
  function forkExists(b, n, side) {
    var L = linesFor(n), counts = {}, i, j;
    for (i = 0; i < L.length; i++) {
      var cnt = 0, empt = 0, e1 = -1;
      for (j = 0; j < n; j++) {
        var v = b[L[i][j]];
        if (v === side) cnt++;
        else if (v === 0) { empt++; e1 = L[i][j]; }
      }
      if (cnt === n - 2 && empt === 2) {
        /* both empty cells of this line gain one fork arm */
        for (j = 0; j < n; j++) if (b[L[i][j]] === 0) {
          var cell = L[i][j];
          counts[cell] = (counts[cell] || 0) + 1;
          if (counts[cell] >= 2) return true;
        }
      }
    }
    return false;
  }
  function orderMoves(b, n, side, moves, withFork) {
    var winSet = {}, blockSet = {}, forkSet = {};
    winCells(b, n, side).forEach(function (m) { winSet[m] = 1; });
    winCells(b, n, other(side)).forEach(function (m) { blockSet[m] = 1; });
    if (withFork) forkMoves(b, n, side).forEach(function (f) { forkSet[f.cell] = 1; });
    var center = n % 2 === 1 ? (n * n - 1) / 2 : -1;
    return moves.slice().sort(function (a, z) {
      function rank(m) {
        if (winSet[m]) return 0;
        if (blockSet[m]) return 1;
        if (forkSet[m]) return 2;
        if (m === center) return 3;
        return 4;
      }
      var d = rank(a) - rank(z);
      return d !== 0 ? d : a - z;
    });
  }
  var tt = new Map();
  var nodeCount = 0, nodeCap = 200000;
  function search(b, n, depth, alpha, beta, turn, rootSide) {
    var w = winner(b, n);
    if (w === rootSide) return 1000000 + depth * 1000 + (100 - marksOf(b));
    if (w === other(rootSide)) return -1000000 - depth * 1000 - (100 - marksOf(b));
    if (w === 0) return 0;
    if (depth === 0) return evalPos(b, n, rootSide);
    if (++nodeCount > nodeCap) return evalPos(b, n, rootSide);
    var key = b.join("") + "|" + turn + "|" + depth;
    var alphaOrig = alpha, betaOrig = beta;
    var hit = tt.get(key);
    if (hit && hit.depth === depth) {
      if (hit.flag === 0) return hit.value;
      if (hit.flag === 1) { if (hit.value > alpha) alpha = hit.value; }
      else { if (hit.value < beta) beta = hit.value; }
      if (alpha >= beta) return hit.value;
    }
    var moves = orderMoves(b, n, turn, legalMoves(b), depth >= 4), i, v;
    var maximizing = turn === rootSide;
    var best = maximizing ? -Infinity : Infinity;
    for (i = 0; i < moves.length; i++) {
      b[moves[i]] = turn;
      v = search(b, n, depth - 1, alpha, beta, other(turn), rootSide);
      b[moves[i]] = 0;
      if (maximizing) { if (v > best) best = v; if (best > alpha) alpha = best; }
      else { if (v < best) best = v; if (best < beta) beta = best; }
      if (alpha >= beta) break;
    }
    /* flag: 0 exact / 1 lower bound (best >= betaOrig) / 2 upper
       bound (best <= alphaOrig). Storing a cut-off value as exact
       would poison later probes — the BN-532 counter-search found
       exactly that in the 4x4 endgame. */
    var flag = best <= alphaOrig ? 2 : (best >= betaOrig ? 1 : 0);
    tt.set(key, { depth: depth, value: best, flag: flag });
    return best;
  }
  function rootRepresentatives(b, n, moves) {
    /* D4 transforms that leave the board invariant make moves in
       one orbit equivalent; evaluate one representative per orbit
       at the root (the representative itself is the move played). */
    var maps = d4Cache[n] || (d4Cache[n] = d4Maps(n)), syms = [], t, i, j;
    for (t = 0; t < 8; t++) {
      var map = maps[t], same = true;
      for (i = 0; i < b.length; i++) if (b[map[i]] !== b[i]) { same = false; break; }
      if (same) syms.push(map);
    }
    if (syms.length <= 1) return moves;
    var seen = {}, out = [];
    moves.forEach(function (m) {
      if (seen[m]) return;
      /* orbit of m: image of the cell under each symmetry. A map
         sends source index -> destination index as map[dest]=src,
         so the image of cell m is the dest d with map[d]===m. */
      for (var s = 0; s < syms.length; s++) {
        var mp = syms[s];
        for (j = 0; j < mp.length; j++) if (mp[j] === m) seen[j] = true;
      }
      out.push(m);
    });
    return out;
  }
  function searchRoot(b, n, side, depth, cap) {
    tt = new Map(); nodeCount = 0; nodeCap = cap || 200000;
    var moves = rootRepresentatives(b, n, orderMoves(b, n, side, legalMoves(b), true)), scored = [], i;
    for (i = 0; i < moves.length; i++) {
      b[moves[i]] = side;
      var v = search(b, n, depth - 1, -Infinity, Infinity, other(side), side);
      b[moves[i]] = 0;
      scored.push({ move: moves[i], value: v });
    }
    scored.sort(function (a, z) { return z.value - a.value || a.move - z.move; });
    return { scored: scored, nodes: nodeCount, best: scored.length ? scored[0].move : -1, value: scored.length ? scored[0].value : 0 };
  }

  /* ---------------- Skill tiers ---------------- */
  var SKILL = {
    easy:   { variantDepth: { 4: 1, 5: 1 }, nodeCap: 20000 },
    normal: { variantDepth: { 4: 5, 5: 3 }, nodeCap: 80000, deviate: 0.35 },
    hard:   { variantDepth: { 4: 7, 5: 5 }, nodeCap: 400000 }
  };
  function variantDepth(n, tier, empties) {
    if (tier === "hard" && empties <= (n === 4 ? 13 : 10)) return empties; /* endgame: read to the end */
    if (tier === "hard" && n === 4 && empties <= 14) return 9;
    return SKILL[tier].variantDepth[n];
  }
  function aiMove(b, n, side, tier) {
    tier = SKILL[tier] ? tier : "hard";
    if (winner(b, n) !== -1) return -1;
    var moves = legalMoves(b);
    if (!moves.length) return -1;
    if (n === 3) {
      var bm = bestMoves3(b, side);
      if (tier === "hard") return seededPick(b, n, side, tier, bm.moves);
      if (tier === "normal") {
        var rngN = rngFrom(hashPos(b, n, side, tier));
        if (rngN() < 0.35) {
          var others = moves.filter(function (m) { return bm.moves.indexOf(m) === -1; });
          if (others.length) return others[Math.floor(rngN() * others.length)];
        }
        return seededPick(b, n, side, tier, bm.moves);
      }
      return seededPick(b, n, side, tier, moves); /* easy: seeded random legal */
    }
    var empties = moves.length;
    if (tier === "easy") return seededPick(b, n, side, tier, moves);
    var depth = variantDepth(n, tier, empties);
    var root = searchRoot(b.slice(), n, side, depth, SKILL[tier].nodeCap);
    if (!root.scored.length) return -1;
    if (tier === "normal") {
      var rng = rngFrom(hashPos(b, n, side, tier));
      if (rng() < SKILL.normal.deviate) {
        var rest = root.scored.slice(1).map(function (s) { return s.move; });
        if (rest.length) return rest[Math.floor(rng() * rest.length)];
      }
    }
    /* hard / normal-best: seeded pick among exact ties at the top */
    var top = root.scored.filter(function (s) { return s.value === root.value; }).map(function (s) { return s.move; });
    return seededPick(b, n, side, tier, top);
  }

  /* analysis for the education panel: best move for `side`, its
     legacy-scale judge score and its reason tag */
  function analyze(b, n, side, tier) {
    tier = tier || "hard";
    if (n === 3) {
      var bm = bestMoves3(b, side);
      if (!bm.moves.length) return { move: -1, value: 0, judgeScore: 0, tag: null, threats: threats(b, n, side) };
      var mv = aiMove(b, n, side, tier);
      if (bm.moves.indexOf(mv) === -1) mv = bm.moves[0];
      /* judge score: legacy minimax (opponent perspective) after the move */
      var bb = b.slice(); bb[mv] = side;
      var js = score3For(bb, other(side), other(side));
      return { move: mv, value: bm.value, plies: bm.plies, judgeScore: js, tag: tagMove(b, n, side, mv), threats: threats(b, n, side) };
    }
    var depth = variantDepth(n, "hard", legalMoves(b).length);
    var root = searchRoot(b.slice(), n, side, depth, SKILL.hard.nodeCap);
    if (!root.scored.length) return { move: -1, value: 0, judgeScore: 0, tag: null, threats: threats(b, n, side) };
    return { move: root.best, value: root.value, judgeScore: -root.value, tag: tagMove(b, n, side, root.best), threats: threats(b, n, side), nodes: root.nodes };
  }

  /* ---------------- legacy engine face (module 154 / debug) ---------------- */
  function createEngine() {
    return {
      LINES: linesFor(3),
      winner: function (b) { return winner(b, 3); },
      winLine: function (b) { return winLine(b, 3); },
      legalMoves: function (b) { return legalMoves(b); },
      minimax: function (b, turn) { return score3For(b, turn, 2); },
      bestMove: function (b) {
        var bm = bestMoves3(b, 2);
        return bm.moves.length ? bm.moves[0] : -1;
      },
      cpuMove: function (b, tier) { return aiMove(b.slice(), 3, 2, tier || "hard"); }
    };
  }

  global.TicTacToeCoreV2 = {
    marker: "bn532-core-1",
    SKILL: SKILL,
    linesFor: linesFor,
    winner: winner,
    winLine: winLine,
    legalMoves: legalMoves,
    threats: threats,
    forkMoves: forkMoves,
    winCells: winCells,
    tagMove: tagMove,
    TAG_ORDER: TAG_ORDER,
    canonicalKey: canonicalKey,
    table3: {
      size: function () { return table3.size; },
      rawPositions: function () { return table3Raw; },
      games: function () { return table3Games; },
      solve: function (b, side) { var r = solve3(b.slice(), side); return { v: r.v, plies: r.plies }; },
      bestMoves: function (b, side) { return bestMoves3(b.slice(), side); }
    },
    score3For: score3For,
    evalPos: evalPos,
    searchRoot: searchRoot,
    aiMove: aiMove,
    analyze: analyze,
    createEngine: createEngine
  };
})(typeof window !== "undefined" ? window : globalThis);
