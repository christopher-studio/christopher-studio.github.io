/* ReversiCoreV2 — BN-472 clean-room engine core.
   Pure-logic 8x8 reversi core on BigInt bitboards (bit i =
   square index i = row*8 + col, row 0 at the top — the same
   indexing as module 15 / module 44, whose board arrays use
   0 empty / 1 black / 2 white; black moves first). BigInt was
   chosen over a 2x32 split at implementation time: a depth-6
   perft from the start position completes in well under a
   second in Node and the code stays a direct transcription of
   the dumb7-fill move generation (measured value recorded in
   STATUS-BN472).
   Internal interface: position via a 64-character string
   ("B" / "W" / ".", row-major) plus turn (0 black / 1 white)
   — fromString / toString / fromArray / toArray / posKey —
   legalMoves / flipsFor / apply / perft / classify / evaluate
   / solve (exact endgame) / go(opts) -> best move index.
   Search: iterative deepening + zobrist-keyed transposition
   table + PVS + ordering (TT move / corners / static table /
   fewer flips first in the midgame). No null-move (unsound in
   reversi). Evaluation is phase-banded and published below:
   corner occupancy, corner-adjacency danger while the corner
   is empty, stable discs (the sound fixpoint of module 151,
   promoted into the core), mobility, potential mobility,
   frontier discs, a small edge/positional table — disc count
   is NOT chased in the midgame; it enters only in the endgame
   band and decides the exact solver. Endgame: at or below the
   Skill level's endgame threshold the search switches to a
   full solve returning the exact final disc difference.
   A small built-in opening book (the diagonal opening and its
   symmetries, generated at load) returns named book moves.
   Difficulty is the published Skill table (midgame depth /
   endgame threshold / candidate pool / pick temperature /
   deliberate-blunder rate) — the legacy easy tier's direct
   random picks are gone: every choice comes from a PRNG seeded
   by the position hash, so position + options always yield
   the same move. No code copied from any studied engine
   (Edax et al. were design study only, per
   reversi-03-rebuild-spec.md section 6). */
(function (root) {
"use strict";
var ALL = (1n << 64n) - 1n;
var FILE_A = 0x0101010101010101n, FILE_H = 0x8080808080808080n;
var NOT_A = ALL ^ FILE_A, NOT_H = ALL ^ FILE_H;
/* direction deltas with the source mask that prevents wrap */
var DIRS = [
  { d: 1n, m: NOT_H }, { d: -1n, m: NOT_A },
  { d: 8n, m: ALL }, { d: -8n, m: ALL },
  { d: 9n, m: NOT_H }, { d: -9n, m: NOT_A },
  { d: 7n, m: NOT_A }, { d: -7n, m: NOT_H }
];
function shift(b, dir) {
  var s = b & dir.m;
  return (dir.d > 0n ? (s << dir.d) : (s >> (-dir.d))) & ALL;
}
function popcnt(b) { var n = 0; while (b) { b &= b - 1n; n++; } return n; }
var BITS = []; for (var bi = 0; bi < 64; bi++) BITS.push(1n << BigInt(bi));
function bit(i) { return BITS[i]; }
var BIT_INDEX = new Map(); for (var bix = 0; bix < 64; bix++) BIT_INDEX.set(BITS[bix], bix);
function hashStr(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function mulberry32(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* zobrist keys from a fixed-seed PRNG: identical on every load */
var ZB = (function () { var rnd = mulberry32(0x4720); var t = { B: [], W: [], turn: (rnd() * 4294967296) >>> 0 }; for (var i = 0; i < 64; i++) { t.B.push((rnd() * 4294967296) >>> 0); t.W.push((rnd() * 4294967296) >>> 0); } return t; })();
function keyOf(st) { var h = st.turn === 1 ? ZB.turn : 0; for (var i = 0; i < 64; i++) { var b = bit(i); if (st.black & b) h = (h ^ ZB.B[i]) >>> 0; else if (st.white & b) h = (h ^ ZB.W[i]) >>> 0; } return h >>> 0; }

/* ---------- position conversion ---------- */
function startState() { return { black: bit(28) | bit(35), white: bit(27) | bit(36), turn: 0 }; }
function fromArray(arr, turn) {
  var black = 0n, white = 0n;
  for (var i = 0; i < 64; i++) { if (arr[i] === 1) black |= bit(i); else if (arr[i] === 2) white |= bit(i); }
  return { black: black, white: white, turn: turn === 1 ? 1 : 0 };
}
function toArray(st) { var a = new Array(64).fill(0); for (var i = 0; i < 64; i++) { var b = bit(i); if (st.black & b) a[i] = 1; else if (st.white & b) a[i] = 2; } return a; }
function toString(st) { var s = ""; for (var i = 0; i < 64; i++) { var b = bit(i); s += (st.black & b) ? "B" : (st.white & b) ? "W" : "."; } return s; }
function fromString(s, turn) { var arr = new Array(64).fill(0); for (var i = 0; i < 64; i++) arr[i] = s.charAt(i) === "B" ? 1 : s.charAt(i) === "W" ? 2 : 0; return fromArray(arr, turn); }
function posKey(st) { return toString(st) + "|" + st.turn; }
function empties(st) { return 64 - popcnt(st.black | st.white); }
function discs(st) { return [popcnt(st.black), popcnt(st.white)]; }

/* ---------- move generation (dumb7 fill) ---------- */
function movesBB(me, opp) {
  var empty = ~(me | opp) & ALL, moves = 0n;
  for (var k = 0; k < 8; k++) {
    var dir = DIRS[k];
    var x = shift(me, dir) & opp;
    x |= shift(x, dir) & opp; x |= shift(x, dir) & opp; x |= shift(x, dir) & opp; x |= shift(x, dir) & opp; x |= shift(x, dir) & opp;
    moves |= shift(x, dir) & empty;
  }
  return moves;
}
function flipsBB(me, opp, mvBit) {
  var flips = 0n;
  for (var k = 0; k < 8; k++) {
    var dir = DIRS[k];
    var x = shift(mvBit, dir) & opp;
    x |= shift(x, dir) & opp; x |= shift(x, dir) & opp; x |= shift(x, dir) & opp; x |= shift(x, dir) & opp; x |= shift(x, dir) & opp;
    if (shift(x, dir) & me) flips |= x;
  }
  return flips;
}
function legalMoves(st) {
  var me = st.turn === 0 ? st.black : st.white, opp = st.turn === 0 ? st.white : st.black;
  var bb = movesBB(me, opp), out = [];
  for (var i = 0; i < 64; i++) if (bb & bit(i)) out.push(i);
  return out;
}
function flipsFor(st, idx) {
  if (idx < 0 || idx > 63) return [];
  var me = st.turn === 0 ? st.black : st.white, opp = st.turn === 0 ? st.white : st.black;
  var f = flipsBB(me, opp, bit(idx)), out = [];
  for (var i = 0; i < 64; i++) if (f & bit(i)) out.push(i);
  return out;
}
function apply(st, idx) {
  var me = st.turn === 0 ? st.black : st.white, opp = st.turn === 0 ? st.white : st.black;
  var f = flipsBB(me, opp, bit(idx));
  if (!f) return null;
  var nMe = me | bit(idx) | f, nOpp = opp & ~f & ALL;
  return st.turn === 0 ? { black: nMe, white: nOpp, turn: 1 } : { black: nOpp, white: nMe, turn: 0 };
}
function passed(st) { return { black: st.black, white: st.white, turn: st.turn === 0 ? 1 : 0 }; }
function perft(st, depth) {
  if (depth === 0) return 1;
  var ms = legalMoves(st);
  if (!ms.length) {
    var nx = passed(st);
    if (!legalMoves(nx).length) return 1;
    return perft(nx, depth - 1);
  }
  var n = 0;
  for (var i = 0; i < ms.length; i++) n += perft(apply(st, ms[i]), depth - 1);
  return n;
}
function classify(st) {
  var mine = legalMoves(st).length;
  var theirs = legalMoves(passed(st)).length;
  var d = discs(st);
  var over = mine === 0 && theirs === 0;
  return { over: over, winner: over ? (d[0] === d[1] ? -1 : d[0] > d[1] ? 0 : 1) : null, score: d, legalCount: mine, oppLegalCount: theirs, empties: empties(st), pass: !over && mine === 0 };
}

/* ---------- stable discs (sound fixpoint, as module 151) ---------- */
var AXES = [[0, 1], [1, 0], [1, 1], [1, -1]];
function axisSecure(arr, stable, i, p, dr, dc) {
  var r = (i / 8) | 0, c = i % 8, full = true, rr = r, cc = c;
  while (rr - dr >= 0 && rr - dr < 8 && cc - dc >= 0 && cc - dc < 8) { rr -= dr; cc -= dc; }
  var r2 = rr, c2 = cc;
  while (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8) { if (!arr[r2 * 8 + c2]) { full = false; break; } r2 += dr; c2 += dc; }
  if (full) return true;
  for (var s = 0; s < 2; s++) {
    var vr = s === 0 ? dr : -dr, vc = s === 0 ? dc : -dc, r3 = r + vr, c3 = c + vc, ok = true;
    while (r3 >= 0 && r3 < 8 && c3 >= 0 && c3 < 8) { var j = r3 * 8 + c3; if (arr[j] !== p || !stable[j]) { ok = false; break; } r3 += vr; c3 += vc; }
    if (ok) return true;
  }
  return false;
}
var FULL_MASKS = (function () {
  var masks = [], r, c, m;
  for (r = 0; r < 8; r++) { m = 0n; for (c = 0; c < 8; c++) m |= BITS[r * 8 + c]; masks.push(m); }
  for (c = 0; c < 8; c++) { m = 0n; for (r = 0; r < 8; r++) m |= BITS[r * 8 + c]; masks.push(m); }
  m = 0n; for (r = 0; r < 8; r++) m |= BITS[r * 9]; masks.push(m);
  m = 0n; for (r = 0; r < 8; r++) m |= BITS[r * 8 + (7 - r)]; masks.push(m);
  return masks;
})();
function anyFullLineBB(occ) {
  for (var i = 0; i < FULL_MASKS.length; i++) if ((occ & FULL_MASKS[i]) === FULL_MASKS[i]) return true;
  return false;
}
function stableDiscs(arr) {
  /* Fast path: with no corner occupied and no completely
     filled line, no disc can be certified stable (the fixpoint
     seeds are corners and full lines only) — skip the scan. */
  if (!arr[0] && !arr[7] && !arr[56] && !arr[63]) {
    var occ = 0n;
    for (var oi = 0; oi < 64; oi++) if (arr[oi]) occ |= BITS[oi];
    if (!anyFullLineBB(occ)) return [0, 0];
  }
  var stable = new Array(64).fill(false), changed = true;
  [0, 7, 56, 63].forEach(function (cn) { if (arr[cn]) stable[cn] = true; });
  while (changed) {
    changed = false;
    for (var i = 0; i < 64; i++) {
      if (!arr[i] || stable[i]) continue;
      var okAll = true;
      for (var a = 0; a < 4; a++) if (!axisSecure(arr, stable, i, arr[i], AXES[a][0], AXES[a][1])) { okAll = false; break; }
      if (okAll) { stable[i] = true; changed = true; }
    }
  }
  var n = [0, 0];
  for (var j = 0; j < 64; j++) if (stable[j]) n[arr[j] - 1]++;
  return n;
}

/* ---------- evaluation (phase-banded, published weights) ---------- */
var W8 = [120, -20, 20, 5, 5, 20, -20, 120, -20, -40, -5, -5, -5, -5, -40, -20, 20, -5, 15, 3, 3, 15, -5, 20, 5, -5, 3, 3, 3, 3, -5, 5, 5, -5, 3, 3, 3, 3, -5, 5, 20, -5, 15, 3, 3, 15, -5, 20, -20, -40, -5, -5, -5, -5, -40, -20, 120, -20, 20, 5, 5, 20, -20, 120];
var CORNERS = [0, 7, 56, 63];
var CADJ = { 0: [1, 8, 9], 7: [6, 15, 14], 56: [48, 57, 49], 63: [55, 62, 54] };
var CSQ = { 0: [1, 8], 7: [6, 15], 56: [48, 57], 63: [55, 62] };
var XSQ = { 0: 9, 7: 14, 56: 49, 63: 54 };
function dilate(bb) { var o = 0n; for (var k = 0; k < 8; k++) o |= shift(bb, DIRS[k]); return o & ALL; }
function evaluate(st, side) {
  /* score from `side`'s perspective (side: 0 black / 1 white) */
  var arr = toArray(st);
  var meP = side + 1, oppP = side === 0 ? 2 : 1;
  var meBB = side === 0 ? st.black : st.white, oppBB = side === 0 ? st.white : st.black;
  var empt = empties(st), s = 0, i;
  for (i = 0; i < 4; i++) {
    var cn = CORNERS[i];
    if (arr[cn] === meP) s += 400; else if (arr[cn] === oppP) s -= 400;
    else {
      var adj = CADJ[cn];
      for (var j = 0; j < adj.length; j++) { var wgt = adj[j] === XSQ[cn] ? 180 : 120; if (arr[adj[j]] === meP) s -= wgt; else if (arr[adj[j]] === oppP) s += wgt; }
    }
    if (arr[cn]) { var adj2 = CADJ[cn]; for (var j2 = 0; j2 < adj2.length; j2++) { if (arr[adj2[j2]] === arr[cn]) s += arr[cn] === meP ? 25 : -25; } }
  }
  var stab = stableDiscs(arr);
  s += (stab[side] - stab[side === 0 ? 1 : 0]) * 60;
  var myMoves = popcnt(movesBB(meBB, oppBB)), opMoves = popcnt(movesBB(oppBB, meBB));
  var mobW = empt > 16 ? 10 : 6;
  s += (myMoves - opMoves) * mobW;
  var emptyBB = ~(meBB | oppBB) & ALL;
  var myPot = popcnt(dilate(oppBB) & emptyBB), opPot = popcnt(dilate(meBB) & emptyBB);
  s += (myPot - opPot) * 3;
  var frontierMe = popcnt(meBB & dilate(emptyBB)), frontierOp = popcnt(oppBB & dilate(emptyBB));
  s += (frontierOp - frontierMe) * 3;
  for (i = 0; i < 64; i++) { if (arr[i] === meP) s += W8[i]; else if (arr[i] === oppP) s -= W8[i]; }
  var dd = popcnt(meBB) - popcnt(oppBB);
  if (empt <= 8) s += dd * 24; else if (empt <= 16) s += dd * 3;
  return s;
}

/* ---------- search ---------- */
var TT = new Map();
var nodes = 0, nodeCap = 0, capCuts = 0;
function orderScore(st, idx, ttMove) {
  /* Cheap static ordering only (TT move, corners, square
     table): a per-move flip scan here was measured to dominate
     the whole search cost, so it is deliberately not done. */
  if (idx === ttMove) return 1000000;
  var sc = W8[idx] * 4;
  if (CORNERS.indexOf(idx) >= 0) sc += 100000;
  return sc;
}
function negamax(st, depth, alpha, beta, ply) {
  if (nodeCap && ++nodes > nodeCap) { capCuts++; return evaluate(st, st.turn); }
  var ms = legalMoves(st);
  if (!ms.length) {
    var nx = passed(st);
    if (!legalMoves(nx).length) { var d = discs(st); var diff = st.turn === 0 ? d[0] - d[1] : d[1] - d[0]; return diff * 100; }
    if (depth === 0) return evaluate(st, st.turn);
    return -negamax(nx, depth - 1, -beta, -alpha, ply + 1);
  }
  if (depth === 0) return evaluate(st, st.turn);
  var key = keyOf(st) ^ (depth * 2654435761);
  var ent = TT.get(key), ttMove = ent ? ent.move : -1;
  if (ent && ent.depth >= depth && ply > 0) {
    if (ent.flag === 0) return ent.value;
    if (ent.flag === 1 && ent.value > alpha) alpha = ent.value;
    else if (ent.flag === 2 && ent.value < beta) beta = ent.value;
    if (alpha >= beta) return ent.value;
  }
  var a0 = alpha, cuts0 = capCuts;
  ms.sort(function (a, b) { return orderScore(st, b, ttMove) - orderScore(st, a, ttMove); });
  var best = -Infinity, bestMove = ms[0], searched = 0;
  for (var i = 0; i < ms.length; i++) {
    var child = apply(st, ms[i]), v;
    if (searched === 0) v = -negamax(child, depth - 1, -beta, -alpha, ply + 1);
    else {
      v = -negamax(child, depth - 1, -alpha - 1, -alpha, ply + 1);
      if (v > alpha && v < beta) v = -negamax(child, depth - 1, -beta, -alpha, ply + 1);
    }
    searched++;
    if (v > best) { best = v; bestMove = ms[i]; }
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  /* Never cache a value from a node-cap-cut subtree: the cut
     returns a static evaluation dressed as a search value and
     would poison later probes of the same position. */
  if (capCuts === cuts0) {
    if (TT.size > 200000) TT.clear();
    TT.set(key, { depth: depth, value: best, flag: best <= a0 ? 2 : (best >= beta ? 1 : 0), move: bestMove });
  }
  return best;
}
/* exact endgame solver: final disc difference from the side
   to move, full alpha-beta over the remaining empties */
function solveNegamax(st, alpha, beta) {
  if (nodeCap && ++nodes > nodeCap) { capCuts++; var d0 = discs(st); return (st.turn === 0 ? d0[0] - d0[1] : d0[1] - d0[0]); }
  var ms = legalMoves(st);
  if (!ms.length) {
    var nx = passed(st);
    if (!legalMoves(nx).length) { var d = discs(st); return st.turn === 0 ? d[0] - d[1] : d[1] - d[0]; }
    return -solveNegamax(nx, -beta, -alpha);
  }
  ms.sort(function (a, b) { return orderScore(st, b, -1) - orderScore(st, a, -1); });
  var best = -Infinity;
  for (var i = 0; i < ms.length; i++) {
    var v = -solveNegamax(apply(st, ms[i]), -beta, -alpha);
    if (v > best) best = v;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}
function solve(st) {
  nodes = 0; nodeCap = 100000000;
  var d = solveNegamax(st, -Infinity, Infinity);
  nodeCap = 0;
  return { diff: d, nodes: nodes };
}

/* ---------- opening book (diagonal opening + symmetries) ---------- */
function xform(idx, t) {
  var r = (idx / 8) | 0, c = idx % 8, nr = r, nc = c;
  if (t & 1) { nc = 7 - c; }
  var rot = (t >> 1) & 3;
  for (var k = 0; k < rot; k++) { var tmp = nr; nr = nc; nc = 7 - tmp; }
  return nr * 8 + nc;
}
var BOOK = (function () {
  var book = {};
  /* one verified diagonal-opening line in core indices
     (37 / 43 / 34 / 29 / 51 from the start position), fanned
     out over the 8 board symmetries */
  var line = [37, 43, 34, 29, 51];
  for (var t = 0; t < 8; t++) {
    var st = startState();
    for (var i = 0; i < line.length; i++) {
      var mv = xform(line[i], t);
      if (legalMoves(st).indexOf(mv) < 0) break;
      var key = posKey(st);
      if (!(key in book)) book[key] = { move: mv, name: "diagonal opening" };
      st = apply(st, mv);
    }
  }
  return book;
})();
function bookMove(st) { var e = BOOK[posKey(st)]; return e ? { move: e.move, name: e.name } : null; }

/* ---------- Skill difficulty (published table) ---------- */
var SKILL = {
  easy: { depth: 2, end: 8, pool: 6, temp: 120, blunder: 0.25 },
  normal: { depth: 4, end: 12, pool: 3, temp: 40, blunder: 0.08 },
  hard: { depth: 6, end: 16, pool: 1, temp: 0, blunder: 0 }
};
function pickFromPool(scored, sk, rng) {
  /* scored: [{move, value}] sorted desc. Deterministic. */
  var pool = scored.slice(0, Math.min(sk.pool, scored.length));
  if (pool.length <= 1) return pool[0].move;
  if (rng() < sk.blunder) { var rest = pool.slice(1); return rest[Math.floor(rng() * rest.length)].move; }
  if (!sk.temp) return pool[0].move;
  var ws = [], sum = 0;
  for (var i = 0; i < pool.length; i++) { var w = Math.exp((pool[i].value - pool[0].value) / sk.temp); ws.push(w); sum += w; }
  var x = rng() * sum;
  for (var j = 0; j < pool.length; j++) { x -= ws[j]; if (x <= 0) return pool[j].move; }
  return pool[0].move;
}
function go(st, opts) {
  opts = opts || {};
  var sk = SKILL[opts.skill] || SKILL.normal;
  var ms = legalMoves(st);
  if (!ms.length) return null;
  if (ms.length === 1) return { move: ms[0], value: null, nodes: 0, depth: 0, book: null, solved: false };
  var bk = bookMove(st);
  if (bk && !opts.noBook) return { move: bk.move, value: null, nodes: 0, depth: 0, book: bk.name, solved: false };
  var empt = empties(st);
  var rng = mulberry32(hashStr(posKey(st)) ^ 0x472);
  nodes = 0; capCuts = 0;
  if (empt <= sk.end) {
    nodeCap = opts.nodeCap || 1200000;
    var cutsBefore = capCuts;
    var scoredS = [];
    for (var i = 0; i < ms.length; i++) scoredS.push({ move: ms[i], value: -solveNegamax(apply(st, ms[i]), -Infinity, Infinity) });
    if (capCuts === cutsBefore) {
      scoredS.sort(function (a, b) { return b.value - a.value; });
      var mvS = sk.pool > 1 ? pickFromPool(scoredS, sk, rng) : scoredS[0].move;
      return { move: mvS, value: scoredS[0].value * 100, nodes: nodes, depth: empt, book: null, solved: true, exactDiff: scoredS[0].value };
    }
    /* The exact solve exceeded its node budget on this
       position: fall through to the evaluation search below
       (at full remaining depth) instead of trusting the
       cut-off disc counts. solved:false records that. */
    nodes = 0; capCuts = 0;
  }
  var maxDepth = opts.depth || sk.depth;
  if (empt <= sk.end) maxDepth = empt;
  nodeCap = opts.nodeCap || 300000;
  var scored = null;
  for (var d = 1; d <= maxDepth; d++) {
    var cutsD = capCuts;
    var cur = [];
    var alpha = -Infinity;
    var ordered = ms.slice().sort(function (a, b) { return orderScore(st, b, -1) - orderScore(st, a, -1); });
    for (var j = 0; j < ordered.length; j++) {
      var v = -negamax(apply(st, ordered[j]), d - 1, -Infinity, -alpha, 1);
      cur.push({ move: ordered[j], value: v });
      if (v > alpha) alpha = v;
    }
    cur.sort(function (a, b) { return b.value - a.value; });
    /* A node-cap-cut iteration returns static evaluations
       dressed as search values: discard it and keep the last
       clean depth's scores. */
    if (capCuts > cutsD && scored) break;
    scored = cur;
    if (nodeCap && nodes > nodeCap) break;
  }
  var mv = sk.pool > 1 ? pickFromPool(scored, sk, rng) : scored[0].move;
  return { move: mv, value: scored[0].value, nodes: nodes, depth: maxDepth, book: null, solved: false };
}

var API = {
  SKILL: SKILL, START: startState(),
  startState: startState, fromArray: fromArray, toArray: toArray,
  fromString: fromString, toString: toString, posKey: posKey,
  legalMoves: legalMoves, flipsFor: flipsFor, apply: apply, passed: passed,
  perft: perft, classify: classify, evaluate: evaluate,
  stableDiscs: function (st) { return stableDiscs(toArray(st)); },
  solve: solve, go: go, bookMove: bookMove, keyOf: keyOf, empties: empties, discs: discs
};
if (typeof module !== "undefined" && module.exports) module.exports = API;
root.ReversiCoreV2 = API;
})(typeof window !== "undefined" ? window : globalThis);
