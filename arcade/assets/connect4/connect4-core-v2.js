/* ===== BN-530: Connect4CoreV2 =====
   Clean-room rebuild of the Connect Four pure logic, following
   the reference design studied in the BN-530 learning round
   (tile-rebuild-study/connect4-01-best-deep.md): a 49-bit
   bitboard (7 columns x 7 bits: 6 playable rows + 1 sentinel),
   negamax + alpha-beta + transposition table (with the mirrored
   symmetry key), the possibleNonLosingMoves pruning, an exact
   endgame read-out below a measured empties threshold, a small
   self-generated book, a threat-enumeration API for the
   education mode, and Skill difficulties whose only randomness
   is a position-hash seeded RNG (Math.random is never used).
   No external solver code or database is copied: the opening
   classification in BOOK is the published Allis / Allen result,
   stored as literature values (see STATUS-BN530 for the solver
   cross-check record).

   Representation: bit index = col*7 + h, h = 0 is the bottom
   cell (Array(42) row 5), h = 5 the top cell (row 0), h = 6 the
   sentinel (never set in a mask). A position is {pos, mask} of
   BigInts: mask = every stone, pos = the stones of the side to
   move. The external board stays Array(42) with 0/1/2; the
   conversion lives only at this boundary. BigInt was chosen
   over a Uint32x2 split after measurement at the head of the
   round (raw pair ops are ~3.8x faster, but every stride
   1/6/7/8 shift crosses the word boundary and the pair form
   needs allocation in JS; the BigInt form mirrors the
   reference design and its solver node rate is measured in
   STATUS-BN530).

   Exact score convention (side to move): a win scores
   +(empties at the terminal node + 1), so a faster win scores
   higher; a loss is the mirror; a draw is 0. Winning on this
   move therefore scores exactly `empties` of the current node.
   Marker: bn530-core-1. */
(function (root) {
"use strict";

/* ---------- bitboard primitives ---------- */
var COLS = 7, ROWS = 6;
var BOTTOM = 0n, BOARD_MASK = 0n, COL_BOTTOM = [], COL_TOP = [], CENTER_ORDER = [3, 2, 4, 1, 5, 0, 6];
for (var bc = 0; bc < COLS; bc++) {
  COL_BOTTOM.push(1n << BigInt(bc * 7));
  COL_TOP.push(1n << BigInt(bc * 7 + 5));
  BOTTOM |= COL_BOTTOM[bc];
  for (var bh = 0; bh < ROWS; bh++) BOARD_MASK |= 1n << BigInt(bc * 7 + bh);
}
function popcnt(x) { var n = 0; while (x) { x &= x - 1n; n++; } return n; }
function hasWonBB(x) {
  var m;
  m = x & (x >> 1n); if (m & (m >> 2n)) return true;   /* vertical, stride 1 */
  m = x & (x >> 7n); if (m & (m >> 14n)) return true;  /* horizontal, stride 7 */
  m = x & (x >> 6n); if (m & (m >> 12n)) return true;  /* diagonal, stride 6 */
  m = x & (x >> 8n); if (m & (m >> 16n)) return true;  /* diagonal, stride 8 */
  return false;
}
function mirrorBB(x) {
  var out = 0n;
  for (var c = 0; c < COLS; c++) {
    var colBits = (x >> BigInt(c * 7)) & 0x7fn;
    out |= colBits << BigInt((6 - c) * 7);
  }
  return out;
}
function canPlay(mask, c) { return (mask & COL_TOP[c]) === 0n; }
function playBit(mask, c) { var nm = mask | (mask + COL_BOTTOM[c]); return nm ^ mask; } /* the newly set bit; c must be playable. The OR restores the carried-through low bits so the XOR isolates exactly the landing bit. */
/* winning columns for the player owning stones `mine` on `mask` */
function winningColsBB(mask, mine) {
  var out = [];
  for (var i = 0; i < COLS; i++) {
    var c = CENTER_ORDER[i];
    if (!canPlay(mask, c)) continue;
    if (hasWonBB(mine | playBit(mask, c))) out.push(c);
  }
  return out;
}

/* ---------- Array(42) boundary ---------- */
function bitOf(idx) { var r = Math.floor(idx / 7), c = idx % 7; return 1n << BigInt(c * 7 + (5 - r)); }
function fromArray(board, p) {
  var pos = 0n, mask = 0n;
  for (var i = 0; i < 42; i++) {
    if (!board[i]) continue;
    var b = bitOf(i);
    mask |= b;
    if (board[i] === p) pos |= b;
  }
  return { pos: pos, mask: mask, turn: p };
}
function toArray(st) {
  var out = [], other = st.turn === 1 ? 2 : 1, opp = st.mask ^ st.pos;
  for (var i = 0; i < 42; i++) {
    var b = bitOf(i);
    out.push((st.pos & b) ? st.turn : (opp & b) ? other : 0);
  }
  return out;
}
function legalColsBB(mask) {
  var out = [];
  for (var c = 0; c < COLS; c++) if (canPlay(mask, c)) out.push(c);
  return out;
}
function dropBitIdx(mask, c) { /* Array(42) index a disc lands on in column c */
  var colMask = (mask >> BigInt(c * 7)) & 0x3fn, h = popcnt(colMask);
  return (5 - h) * 7 + c;
}

/* the 69 winning windows as Array-index quads + bit masks */
var WINDOWS = [];
(function () {
  var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) for (var d = 0; d < 4; d++) {
    var quad = [], ok = true;
    for (var k = 0; k < 4; k++) {
      var nr = r + dirs[d][0] * k, nc = c + dirs[d][1] * k;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) { ok = false; break; }
      quad.push(nr * COLS + nc);
    }
    if (ok) {
      var m = 0n;
      quad.forEach(function (idx) { m |= bitOf(idx); });
      WINDOWS.push({ cells: quad, mask: m });
    }
  }
})();
function hasWon(board, p) {
  var st = fromArray(board, p);
  return hasWonBB(st.pos);
}
function winLine(board, p) {
  for (var i = 0; i < WINDOWS.length; i++) {
    var q = WINDOWS[i].cells, ok = true;
    for (var k = 0; k < 4; k++) if (board[q[k]] !== p) { ok = false; break; }
    if (ok) return q.slice();
  }
  return null;
}

/* ---------- heuristic evaluation (legacy windowScore scale) ---------- */
function evalBB(pos, mask) {
  var opp = mask ^ pos, s = 0, i, w, mine, theirs;
  var heights = [];
  for (i = 0; i < COLS; i++) heights.push(popcnt((mask >> BigInt(i * 7)) & 0x3fn));
  var myThr = 0, opThr = 0;
  for (i = 0; i < WINDOWS.length; i++) {
    w = WINDOWS[i].mask;
    mine = popcnt(w & pos); theirs = popcnt(w & opp);
    if (mine && theirs) continue;
    if (mine === 3) {
      s += 90;
      /* threat term (spec 2-2): the window is a real next-turn
         winning threat only when its empty cell is exactly the
         cell a disc would land on in that column */
      var eb = w & ~mask, ebi = 0, tmp = eb;
      while (tmp > 1n) { tmp >>= 1n; ebi++; }
      if (ebi % 7 === heights[Math.floor(ebi / 7)]) myThr++;
    }
    else if (mine === 2) s += 12; else if (mine === 1) s += 2;
    else if (theirs === 3) {
      s -= 95;
      var eb2 = w & ~mask, ebi2 = 0, tmp2 = eb2;
      while (tmp2 > 1n) { tmp2 >>= 1n; ebi2++; }
      if (ebi2 % 7 === heights[Math.floor(ebi2 / 7)]) opThr++;
    }
    else if (theirs === 2) s -= 10;
  }
  var center = 0x3fn << BigInt(3 * 7);
  s += 6 * popcnt(pos & center) - 6 * popcnt(opp & center);
  s += 30 * myThr - 30 * opThr;
  return s;
}

/* ---------- exact solver: negamax + TT + symmetry ---------- */
var SOLVE_NODE_CAP = 4000000;
function solveBB(pos, mask, tt, ctr) {
  function negamax(pos, mask, alpha, beta) {
    ctr.n++;
    if (ctr.n > ctr.cap) { ctr.over = true; return 0; }
    var empties = 42 - popcnt(mask);
    if (empties === 0) return 0;
    var opp = mask ^ pos;
    if (hasWonBB(opp)) return -(empties + 1);
    /* bound narrowing: best possible is winning now (= empties),
       worst is being mated next (= -(empties-1)) */
    if (beta > empties) { beta = empties; if (alpha >= beta) return alpha; }
    if (alpha < -(empties - 1)) { alpha = -(empties - 1); if (alpha >= beta) return alpha; }
    /* immediate win */
    var wc = winningColsBB(mask, pos);
    if (wc.length) return empties;
    /* possible non-losing moves */
    var nonLosing = [];
    for (var i = 0; i < COLS; i++) {
      var c = CENTER_ORDER[i];
      if (!canPlay(mask, c)) continue;
      var bit = playBit(mask, c), mask2 = mask | bit, mine2 = pos | bit;
      if (!winningColsBB(mask2, opp).length || hasWonBB(mine2)) nonLosing.push({ c: c, bit: bit, mask2: mask2, mine2: mine2 });
    }
    if (!nonLosing.length) return -(empties - 1);
    /* transposition table (canonical mirrored key) */
    var key = pos < mirrorBB(pos) || (pos === mirrorBB(pos) && mask <= mirrorBB(mask)) ? (pos << 49n) | mask : (mirrorBB(pos) << 49n) | mirrorBB(mask);
    var ent = tt.get(key);
    if (ent) {
      if (ent.f === 0) return ent.v;
      if (ent.f === 1 && ent.v >= beta) return ent.v;
      if (ent.f === 2 && ent.v <= alpha) return ent.v;
    }
    /* ordering: moves creating the most next-turn winning
       columns first, then centre order */
    nonLosing.forEach(function (mv) {
      mv.s = winningColsBB(mv.mask2, mv.mine2).length * 10 - Math.abs(mv.c - 3);
    });
    nonLosing.sort(function (a, b) { return b.s - a.s; });
    var a0 = alpha, best = -Infinity;
    for (var j = 0; j < nonLosing.length; j++) {
      var m2 = nonLosing[j];
      var v = -negamax(m2.mask2 ^ m2.mine2, m2.mask2, -beta, -alpha);
      if (ctr.over) return 0;
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    tt.set(key, { v: best, f: best <= a0 ? 2 : (best >= beta ? 1 : 0) });
    return best;
  }
  return negamax(pos, mask, -100, 100);
}
/* exact solve of an Array(42) position; null when the position
   is beyond SOLVE_MAX empties or the node cap is exceeded */
var SOLVE_MAX = 18;
function solve(board, p, capOverride, ignoreMax) {
  var st = fromArray(board, p);
  var empties = 42 - popcnt(st.mask);
  if (!ignoreMax && empties > SOLVE_MAX) return null;
  if (hasWonBB(st.mask ^ st.pos)) return { score: -(empties + 1), bestCols: [], scores: {}, exact: true, nodes: 0 };
  var tt = new Map(), ctr = { n: 0, cap: capOverride || SOLVE_NODE_CAP, over: false };
  var wc = winningColsBB(st.mask, st.pos);
  if (wc.length) return { score: empties, bestCols: wc, scores: {}, exact: true, nodes: 0 };
  var legal = legalColsBB(st.mask);
  if (!legal.length) return { score: 0, bestCols: [], scores: {}, exact: true, nodes: 0 };
  var best = -Infinity, bestCols = [], scores = {};
  for (var i = 0; i < legal.length; i++) {
    var c = legal[i], bit = playBit(st.mask, c), mask2 = st.mask | bit, mine2 = st.pos | bit;
    var v = -solveBB(mask2 ^ mine2, mask2, tt, ctr);
    if (ctr.over) return null;
    scores[c] = v;
    if (v > best) { best = v; bestCols = [c]; } else if (v === best) bestCols.push(c);
  }
  bestCols.sort(function (a, b) { return Math.abs(a - 3) - Math.abs(b - 3); });
  return { score: best, bestCols: bestCols, scores: scores, exact: true, nodes: ctr.n };
}

/* ---------- depth-limited search (heuristic range) ---------- */
function searchBB(pos, mask, depth, alpha, beta, ctr) {
  ctr.n++;
  var empties = 42 - popcnt(mask);
  var opp = mask ^ pos;
  if (hasWonBB(opp)) return -(10000 + depth);
  if (empties === 0) return 0;
  if (depth === 0) return evalBB(pos, mask);
  var wc = winningColsBB(mask, pos);
  if (wc.length) return 10000 + depth - 1;
  var best = -Infinity;
  for (var i = 0; i < COLS; i++) {
    var c = CENTER_ORDER[i];
    if (!canPlay(mask, c)) continue;
    var bit = playBit(mask, c), mask2 = mask | bit, mine2 = pos | bit;
    var v = -searchBB(mask2 ^ mine2, mask2, depth - 1, -beta, -alpha, ctr);
    if (v > best) best = v;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

/* ---------- Skill difficulties (deterministic) ---------- */
function hashState(pos, mask) {
  var h = 2166136261 >>> 0;
  var s = pos.toString(36) + ":" + mask.toString(36);
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
  return h;
}
function seededPick(pos, mask, salt, n) {
  var h = (hashState(pos, mask) ^ (salt * 2654435761)) >>> 0;
  h = (h ^ (h >> 13)) >>> 0; h = (h * 1274126177) >>> 0; h = (h ^ (h >> 16)) >>> 0;
  return h % n;
}
var SKILL = {
  easy:   { depth: 2, pool: 3, solveMax: 0 },
  normal: { depth: 6, pool: 1, solveMax: SOLVE_MAX },
  hard:   { depth: 8, pool: 1, solveMax: SOLVE_MAX },
  sixer:  { depth: 7, pool: 1, solveMax: SOLVE_MAX }
};
function aiMove(board, p, diff) {
  var st = fromArray(board, p);
  var legal = legalColsBB(st.mask);
  if (!legal.length) return -1;
  var wc = winningColsBB(st.mask, st.pos);
  if (wc.length) return wc[0];
  var sk = SKILL[diff] || SKILL.normal;
  var empties = 42 - popcnt(st.mask);
  if (sk.solveMax && empties <= sk.solveMax) {
    var sv = solve(board, p);
    if (sv && sv.bestCols.length) return sv.bestCols[0];
  }
  var ctr = { n: 0 }, scored = [], alpha = -Infinity;
  for (var i = 0; i < COLS; i++) {
    var c = CENTER_ORDER[i];
    if (!canPlay(st.mask, c)) continue;
    var bit = playBit(st.mask, c), mask2 = st.mask | bit, mine2 = st.pos | bit;
    var v = -searchBB(mask2 ^ mine2, mask2, sk.depth, -Infinity, -alpha, ctr);
    scored.push({ c: c, v: v });
    if (v > alpha) alpha = v;
  }
  scored.sort(function (a, b) { return b.v - a.v || Math.abs(a.c - 3) - Math.abs(b.c - 3); });
  if (sk.pool > 1 && scored.length > 1) {
    var pool = scored.slice(0, Math.min(sk.pool, scored.length));
    return pool[seededPick(st.pos, st.mask, diff === "easy" ? 7 : 13, pool.length)].c;
  }
  return scored[0].c;
}

/* ---------- threat enumeration (education / assist) ---------- */
function threats(board, p) {
  var st = fromArray(board, p);
  var opp = st.mask ^ st.pos;
  var win = winningColsBB(st.mask, st.pos);
  var block = winningColsBB(st.mask, opp);
  var dbl = [], odbl = [], squares = [];
  function doubles(mask, mine) {
    var out = [];
    for (var c = 0; c < COLS; c++) {
      if (!canPlay(mask, c)) continue;
      var bit = playBit(mask, c), mask2 = mask | bit, mine2 = mine | bit;
      if (hasWonBB(mine2)) continue; /* an immediate win is not a double threat */
      if (winningColsBB(mask2, mine2).length >= 2) out.push(c);
    }
    return out;
  }
  dbl = doubles(st.mask, st.pos);
  odbl = doubles(st.mask, opp);
  win.forEach(function (c) { squares.push(dropBitIdx(st.mask, c)); });
  return { win: win, block: block, double: dbl, oppDouble: odbl, squares: squares };
}

/* ---------- perft (drop-sequence enumeration, frozen vectors) ---------- */
function perftBB(pos, mask, depth) {
  if (depth === 0) return 1;
  var total = 0;
  for (var c = 0; c < COLS; c++) {
    if (!canPlay(mask, c)) continue;
    var bit = playBit(mask, c), mask2 = mask | bit, mine2 = pos | bit;
    total += perftBB(mask2 ^ mine2, mask2, depth - 1);
  }
  return total;
}
function perftInitial(depth) { return perftBB(0n, 0n, depth); }

/* ---------- book (self-generated small book) ---------- */
/* First-move classification is the published weak-solution
   result (Allis / Allen 1988): centre wins, centre-adjacent
   draws, the four outer columns lose. Stored as literature
   values; the solver cross-check record lives in STATUS-BN530
   (the full opening proof exceeds the on-device node cap, so
   these entries are NOT claimed as solver-proven). Exact
   solver-proven entries are produced at run time by solve()
   for every position inside SOLVE_MAX. */
var BOOK = {
  firstMove: [-1, -1, 0, 1, 0, -1, -1],
  source: "Allis/Allen 1988 weak solution (literature values; see STATUS-BN530)"
};

root.Connect4CoreV2 = {
  marker: "bn530-core-1",
  SKILL: SKILL,
  SOLVE_MAX: SOLVE_MAX,
  BOOK: BOOK,
  WINDOWS: WINDOWS.length,
  fromArray: fromArray,
  toArray: toArray,
  hasWon: hasWon,
  winLine: winLine,
  legal: function (board) { return legalColsBB(fromArray(board, 1).mask); },
  threats: threats,
  solve: solve,
  solveCapped: function (board, p, cap) { return solve(board, p, cap, true); },
  aiMove: aiMove,
  evalBoard: function (board, p) { var st = fromArray(board, p); return evalBB(st.pos, st.mask); },
  perftInitial: perftInitial
};
})(typeof window !== "undefined" ? window : globalThis);
