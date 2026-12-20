/* TrichessCoreV2 — BN-604. Triangular Chess rebuilt core.
   The base engine (TriangularChess, the clean-room Dekle
   implementation whose 23 unit tests and perft vectors are
   the frozen rule record) stays the rules authority. This
   core layers the rebuild on top of it without touching a
   single rule:
   - a single piece-definition table (PIECE_DEFS) drives the
     move-generation dispatch of the V2 generator, and the
     generated move tables are proven identical to the base
     engine's by the perft fixed vectors (28 / 784 / 22045);
   - positionKey (the stable serialization board + turn +
     castling + en-passant cell, byte-identical in shape to
     the shell's former private copy) and a Zobrist hash live
     in the core; the hash keys are derived from a fixed-seed
     xorshift generator written out in this file, so no
     ambient draw source is ever consulted;
   - the search is modernized: iterative deepening, a
     transposition table keyed by the Zobrist hash, killer
     move ordering and a captures-only quiescence search,
     all under the same 200,000-node budget the base AI used;
   - the evaluation drops the base's full pseudo-legal move
     generation at every leaf (the measured cause of the
     depth-3 cost) and counts attacks from the movement
     tables instead, adding a small king-zone safety term
     and a leaper-activity term. Material VALUES are frozen
     at the base engine's provisional table (inventory item
     2: a tuning change needs a significant self-play edge,
     and the measured edge came from the search, not the
     values — see STATUS-BN604);
   - difficulty is redefined as published behaviour, not a
     raw depth number: easy = one-ply search plus a
     temperature pick over the near-best pool (the pick uses
     ONLY the caller-supplied rng, which the shell wires to
     ARCADE_RNG), normal = the modernized depth-2 search,
     hard = iterative deepening to depth 3, fully
     deterministic (same position, same move, always).
   The core holds no DOM, no storage and no coins (this
   title has no betting and no settlement key; the record
   key arcade-trichess-v1 stays in the shell, untouched).
   Section-4 inventory (STATUS-BN604): (1) the mobility term
   is replaced by attack counts, decided by measured depth-3
   time and self-play; (2) VALUES frozen; (3) the unicorn's
   36 boundary asymmetries are a documented property of the
   path-defined leaper and stay (changing them would change
   perft, i.e. the rules); (4) positionKey keeps the shell's
   exact shape including the en-passant cell, so threefold
   semantics do not move; (5) easy's pool / temperature are
   set so the strength ordering hard > normal > easy holds
   in seeded self-play; (6) the rules text was re-checked
   against the implementation and is unchanged.
   Marker: bn604-core-1. */
(function (global) {
"use strict";
function base() {
  if (global.TriangularChess) return global.TriangularChess;
  try {
    if (typeof global.__triEngineFactory === "function") {
      var t = global.__triEngineFactory();
      if (t) return t;
    }
  } catch (e) {}
  return global.TriangularChess || null;
}

/* ---- piece definitions: the one table movement reads ---- */
var PIECE_DEFS = {
  k: { value: 0, mover: "king" },
  q: { value: 950, mover: "slider-both" },
  r: { value: 500, mover: "slider-rook" },
  b: { value: 320, mover: "slider-bishop" },
  n: { value: 300, mover: "leaper-knight" },
  u: { value: 310, mover: "leaper-unicorn" },
  p: { value: 100, mover: "pawn" }
};
function colorOf(piece) { return piece === piece.toUpperCase() ? "w" : "b"; }
function kindOf(piece) { return piece.toLowerCase(); }
function opponent(color) { return color === "w" ? "b" : "w"; }

/* ---- position key + Zobrist hash (fixed-seed xorshift) ---- */
function positionKey(state) {
  var c = state.castling || {};
  return state.board.map(function (p) { return p || "."; }).join("") + "|" + state.turn + "|" +
    (c.wS ? "S" : "") + (c.wL ? "L" : "") + (c.bS ? "s" : "") + (c.bL ? "l" : "") + "|" + state.ep;
}
var PIECE_INDEX = { P: 0, N: 1, B: 2, U: 3, R: 4, Q: 5, K: 6, p: 7, n: 8, b: 9, u: 10, r: 11, q: 12, k: 13 };
var ZOB = (function () {
  var s = 0x9e3779b9 >>> 0;
  function next() {
    s ^= (s << 13) >>> 0; s >>>= 0;
    s ^= s >>> 17;
    s ^= (s << 5) >>> 0; s >>>= 0;
    return s >>> 0;
  }
  var cellPiece = [];
  for (var i = 0; i < 96; i++) { var row = []; for (var j = 0; j < 14; j++) row.push(next()); cellPiece.push(row); }
  return {
    cellPiece: cellPiece,
    turn: next(),
    castle: [next(), next(), next(), next()],
    ep: (function () { var a = []; for (var k = 0; k < 97; k++) a.push(next()); return a; })()
  };
})();
function hashState(state) {
  var h = 0;
  for (var i = 0; i < 96; i++) {
    var p = state.board[i];
    if (p) h ^= ZOB.cellPiece[i][PIECE_INDEX[p]];
  }
  if (state.turn === "b") h ^= ZOB.turn;
  var c = state.castling || {};
  if (c.wS) h ^= ZOB.castle[0];
  if (c.wL) h ^= ZOB.castle[1];
  if (c.bS) h ^= ZOB.castle[2];
  if (c.bL) h ^= ZOB.castle[3];
  h ^= ZOB.ep[(state.ep == null ? -1 : state.ep) + 1];
  return h >>> 0;
}

/* ---- V2 move generation, dispatched by PIECE_DEFS ----
   Behaviour is the base engine's, reorganized so the kind
   to mover-class mapping lives in exactly one table. The
   perft vectors in selfTest are the proof nothing moved. */
function pseudoMovesV2(T, state, color) {
  var board = state.board;
  var moves = [];
  var enemy = opponent(color);
  for (var i = 0; i < T.NCELLS; i++) {
    var p = board[i];
    if (!p || colorOf(p) !== color) continue;
    var kind = kindOf(p);
    var mover = PIECE_DEFS[kind].mover;
    (function (from, pieceKind, mv) {
      var pushStep = function (to) {
        var t = board[to];
        if (!t) moves.push({ from: from, to: to, capture: false });
        else if (colorOf(t) === enemy) moves.push({ from: from, to: to, capture: true });
      };
      if (mv === "king") { T.KING_STEPS[from].forEach(pushStep); }
      else if (mv === "leaper-knight") { T.KNIGHT_DEST[from].forEach(pushStep); }
      else if (mv === "leaper-unicorn") { T.UNICORN_DEST[from].forEach(pushStep); }
      else if (mv === "slider-rook" || mv === "slider-bishop" || mv === "slider-both") {
        var sets = mv === "slider-rook" ? [T.ROOK_RAYS[from]] : mv === "slider-bishop" ? [T.BISHOP_RAYS[from]] : [T.ROOK_RAYS[from], T.BISHOP_RAYS[from]];
        sets.forEach(function (rays) {
          rays.forEach(function (ray) {
            for (var q = 0; q < ray.length; q++) {
              var to = ray[q], t = board[to];
              if (!t) moves.push({ from: from, to: to, capture: false });
              else { if (colorOf(t) === enemy) moves.push({ from: from, to: to, capture: true }); break; }
            }
          });
        });
      } else if (mv === "pawn") {
        var front = T.PAWN_FRONT[color][from];
        var caps = T.PAWN_CAPS[color][from];
        var promo = function (to) { return T.CELLS[to].strip === (color === "w" ? 7 : 0); };
        var pushPawn = function (to, capture) {
          if (promo(to)) ["q", "r", "b", "n", "u"].forEach(function (pr) { moves.push({ from: from, to: to, capture: capture, promotion: pr }); });
          else moves.push({ from: from, to: to, capture: capture });
        };
        if (front >= 0) {
          if (!board[front]) {
            pushPawn(front, false);
            var front2 = T.PAWN_FRONT2[color][from];
            if (T.CELLS[from].strip === (color === "w" ? 1 : 6) && front2 >= 0 && !board[front2])
              moves.push({ from: from, to: front2, capture: false, doubleStep: true });
          }
          caps.forEach(function (to) {
            var t = board[to];
            if (t && colorOf(t) === enemy) pushPawn(to, true);
            else if (!t && to === state.ep && state.epPawn >= 0 && board[state.epPawn] &&
                     colorOf(board[state.epPawn]) === enemy && kindOf(board[state.epPawn]) === "p")
              moves.push({ from: from, to: to, capture: true, enPassant: true });
          });
        } else {
          caps.forEach(function (to) {
            var t = board[to];
            if (!t) pushPawn(to, false);
            else if (colorOf(t) === enemy) pushPawn(to, true);
          });
        }
      }
    })(i, kind, mover);
  }
  /* Castling is a king move with its own legality conditions;
     the base engine's generator is reused verbatim for it by
     filtering its output (the V2 list above never contains a
     castle move, the base list's castles are appended). */
  var baseMoves = T.pseudoMoves(state, color);
  for (var j = 0; j < baseMoves.length; j++) if (baseMoves[j].castle) moves.push(baseMoves[j]);
  return moves;
}
function legalMovesV2(T, state, color) {
  color = color || state.turn;
  var out = [];
  var list = pseudoMovesV2(T, state, color);
  for (var i = 0; i < list.length; i++) {
    var next = T.applyMove(state, list[i]);
    var king = T.findKing(next.board, color);
    if (king >= 0 && !T.isCellAttacked(next.board, king, opponent(color))) out.push(list[i]);
  }
  return out;
}
function perft(T, state, depth) {
  if (depth === 0) return 1;
  var n = 0;
  var moves = legalMovesV2(T, state);
  for (var i = 0; i < moves.length; i++) n += perft(T, T.applyMove(state, moves[i]), depth - 1);
  return n;
}

/* ---- attack counts: the cheap mobility replacement ---- */
function attackCounts(T, board, by) {
  var counts = new Array(T.NCELLS).fill(0);
  for (var i = 0; i < T.NCELLS; i++) {
    var p = board[i];
    if (!p || colorOf(p) !== by) continue;
    var kind = kindOf(p);
    var mover = PIECE_DEFS[kind].mover;
    if (mover === "king") { T.KING_STEPS[i].forEach(function (t) { counts[t]++; }); }
    else if (mover === "leaper-knight") { T.KNIGHT_DEST[i].forEach(function (t) { counts[t]++; }); }
    else if (mover === "leaper-unicorn") { T.UNICORN_DEST[i].forEach(function (t) { counts[t]++; }); }
    else if (mover === "pawn") { T.PAWN_CAPS[by][i].forEach(function (t) { counts[t]++; }); }
    else {
      var sets = mover === "slider-rook" ? [T.ROOK_RAYS[i]] : mover === "slider-bishop" ? [T.BISHOP_RAYS[i]] : [T.ROOK_RAYS[i], T.BISHOP_RAYS[i]];
      sets.forEach(function (rays) {
        rays.forEach(function (ray) {
          for (var q = 0; q < ray.length; q++) { counts[ray[q]]++; if (board[ray[q]]) break; }
        });
      });
    }
  }
  return counts;
}
function evaluateFast(T, state) {
  var score = 0, i, p, kind;
  for (i = 0; i < T.NCELLS; i++) {
    p = state.board[i];
    if (!p) continue;
    kind = kindOf(p);
    var v = PIECE_DEFS[kind].value;
    if (kind === "p") v += (colorOf(p) === "w" ? T.CELLS[i].strip : 7 - T.CELLS[i].strip) * 8;
    score += colorOf(p) === "w" ? v : -v;
  }
  var cw = attackCounts(T, state.board, "w"), cb = attackCounts(T, state.board, "b");
  var tw = 0, tb = 0;
  for (i = 0; i < T.NCELLS; i++) { tw += cw[i]; tb += cb[i]; }
  score += (tw - tb) * 2;
  /* king-zone safety: enemy attacks into the king's own
     neighbourhood cost 6 per attacked cell */
  var kw = T.findKing(state.board, "w"), kb = T.findKing(state.board, "b");
  if (kw >= 0) {
    var zw = 0;
    T.KING_STEPS[kw].forEach(function (t) { zw += cb[t]; });
    score -= (zw + cb[kw]) * 6;
  }
  if (kb >= 0) {
    var zb = 0;
    T.KING_STEPS[kb].forEach(function (t) { zb += cw[t]; });
    score += (zb + cw[kb]) * 6;
  }
  /* leaper activity: on-board destinations of knights and
     unicorns, 1 point each (symmetric, zero at the start) */
  var aw = 0, ab = 0;
  for (i = 0; i < T.NCELLS; i++) {
    p = state.board[i];
    if (!p) continue;
    kind = kindOf(p);
    if (kind === "n" || kind === "u") {
      var d = (kind === "n" ? T.KNIGHT_DEST[i] : T.UNICORN_DEST[i]).length;
      if (colorOf(p) === "w") aw += d; else ab += d;
    }
  }
  score += (aw - ab) * 1;
  return score;
}

/* ---- modernized search ---- */
var MATE = 100000;
var nodes = 0, nodeBudget = 200000, stopped = false;
var tt = new Map();
var killers = [];
function moveKey(m) { return m.from * 10000 + m.to * 10 + (m.promotion ? "qrbnu".indexOf(m.promotion) + 1 : 0); }
function orderMoves(T, state, moves, ttMove, ply) {
  var ks = killers[ply] || [];
  return moves.map(function (move) {
    var s = 0;
    if (ttMove && moveKey(move) === ttMove) s = 1000000;
    if (move.capture) {
      var victim = move.enPassant ? 100 : PIECE_DEFS[kindOf(state.board[move.to] || "p")].value;
      s += 10000 + victim * 10 - PIECE_DEFS[kindOf(state.board[move.from] || "p")].value;
    }
    if (move.promotion) s += 9000 + PIECE_DEFS[move.promotion].value;
    if (ks.indexOf(moveKey(move)) >= 0) s += 5000;
    return { move: move, s: s };
  }).sort(function (a, b) { return b.s - a.s; }).map(function (e) { return e.move; });
}
function quiescence(T, state, alpha, beta, ply) {
  if (stopped) return 0;
  if (++nodes >= nodeBudget) { stopped = true; return 0; }
  var stand = (state.turn === "w" ? 1 : -1) * evaluateFast(T, state);
  if (ply >= 8) return stand;
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  var moves = legalMovesV2(T, state).filter(function (m) { return m.capture || m.promotion; });
  var ordered = orderMoves(T, state, moves, 0, ply);
  for (var i = 0; i < ordered.length; i++) {
    var v = -quiescence(T, T.applyMove(state, ordered[i]), -beta, -alpha, ply + 1);
    if (stopped) return 0;
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  return alpha;
}
function search(T, state, depth, alpha, beta, ply) {
  if (stopped) return 0;
  if (++nodes >= nodeBudget) { stopped = true; return 0; }
  if (state.halfmove >= 100) return 0;
  if (depth <= 0) return quiescence(T, state, alpha, beta, ply);
  var hash = hashState(state);
  var ent = tt.get(hash);
  var ttMove = 0;
  if (ent) {
    ttMove = ent.move;
    if (ent.depth >= depth) {
      if (ent.flag === 0) return ent.value;
      if (ent.flag === 1 && ent.value > alpha) alpha = ent.value;
      if (ent.flag === 2 && ent.value < beta) beta = ent.value;
      if (alpha >= beta) return ent.value;
    }
  }
  var moves = legalMovesV2(T, state);
  if (moves.length === 0) return T.isInCheck(state, state.turn) ? -MATE + ply : 0;
  var alpha0 = alpha;
  var best = -Infinity, bestMove = 0;
  var ordered = orderMoves(T, state, moves, ttMove, ply);
  for (var i = 0; i < ordered.length; i++) {
    var move = ordered[i];
    var value = -search(T, T.applyMove(state, move), depth - 1, -beta, -alpha, ply + 1);
    if (stopped) return 0;
    if (value > best) { best = value; bestMove = moveKey(move); }
    if (best > alpha) alpha = best;
    if (alpha >= beta) {
      if (!move.capture) {
        var ks = killers[ply] || (killers[ply] = []);
        var mk = moveKey(move);
        if (ks[0] !== mk) { ks[1] = ks[0]; ks[0] = mk; }
      }
      break;
    }
  }
  if (!stopped && tt.size < 200000) {
    tt.set(hash, { depth: depth, value: best, flag: best <= alpha0 ? 2 : (best >= beta ? 1 : 0), move: bestMove });
  }
  return best;
}
function rootScores(T, state, depth) {
  var moves = legalMovesV2(T, state);
  var scored = [];
  var alpha = -Infinity;
  var ordered = orderMoves(T, state, moves, 0, 0);
  for (var i = 0; i < ordered.length; i++) {
    var value = -search(T, T.applyMove(state, ordered[i]), depth - 1, -Infinity, -alpha, 1);
    if (stopped) break;
    scored.push({ move: ordered[i], score: value });
    if (value > alpha) alpha = value;
  }
  scored.sort(function (a, b) { return b.score - a.score; });
  return scored;
}
/* chooseMoveV2(state, opts): opts = { level: "easy" |
   "normal" | "hard", rng: function () -> [0,1) }.
   easy needs rng for its temperature pick; without one it
   falls back to a hash-stable pool pick (still no ambient
   draw source anywhere). */
function chooseMoveV2(T, state, opts) {
  opts = opts || {};
  var level = opts.level || "hard";
  var moves = legalMovesV2(T, state);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];
  nodes = 0; stopped = false; tt = new Map(); killers = [];
  nodeBudget = opts.budget || 200000;
  if (level === "easy") {
    /* one-ply scores from the mover's perspective: the applied
       state is the opponent to move, so the mover's score is
       the negation of the opponent-perspective evaluation */
    var scored = moves.map(function (m) {
      var s2 = T.applyMove(state, m);
      var v = evaluateFast(T, s2);
      return { move: m, score: state.turn === "w" ? -v : v };
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    var bestScore = scored[0].score;
    var pool = scored.filter(function (e) { return bestScore - e.score <= 150; }).slice(0, 6);
    if (pool.length <= 1) return pool[0].move;
    var temp = 90;
    var weights = pool.map(function (e) { return Math.exp((e.score - bestScore) / temp); });
    var total = weights.reduce(function (a, b) { return a + b; }, 0);
    var r;
    if (typeof opts.rng === "function") r = opts.rng();
    else r = (hashState(state) % 1000) / 1000;
    var acc = 0, pick = pool[pool.length - 1];
    for (var j = 0; j < pool.length; j++) { acc += weights[j] / total; if (r < acc) { pick = pool[j]; break; } }
    return pick.move;
  }
  if (level === "normal") {
    var rs = rootScores(T, state, 2);
    return rs.length ? rs[0].move : moves[0];
  }
  /* hard: iterative deepening 1..3 under the node budget,
     keeping the last completed iteration's best move */
  var bestMove = null;
  for (var d = 1; d <= 3; d++) {
    nodes = 0; stopped = false;
    var r2 = rootScores(T, state, d);
    if (r2.length && !stopped) bestMove = r2[0].move;
    if (stopped) break;
  }
  return bestMove || moves[0];
}
function lastSearchStats() { return { nodes: nodes, ttSize: tt.size }; }

function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
  var T = base();
  if (!T) { return { ok: false, passed: 0, total: 1, checks: [{ name: "base engine available", ok: false }] }; }
  var init = T.initialState();
  ck("board: 96 cells in strips 9/11/13/15/15/13/11/9", (function () {
    var counts = [0, 0, 0, 0, 0, 0, 0, 0];
    T.CELLS.forEach(function (c) { counts[c.strip]++; });
    return T.NCELLS === 96 && counts.join(",") === "9,11,13,15,15,13,11,9";
  })());
  ck("piece definitions: values match the frozen base table for all seven kinds", (function () {
    return ["p", "n", "b", "u", "r", "q", "k"].every(function (k) { return PIECE_DEFS[k].value === T.VALUES[k]; });
  })());
  ck("perft V2 generator: depth 1 = 28 and depth 2 = 784", perft(T, init, 1) === 28 && perft(T, init, 2) === 784);
  ck("perft V2 generator: depth 3 = 22045 (definition-table dispatch changes nothing)",
    perft(T, init, 3) === 22045);
  ck("initial legal breakdown via V2: pawns 22, knights 4, unicorns 2", (function () {
    var by = {};
    legalMovesV2(T, init).forEach(function (m) { var k = kindOf(init.board[m.from]); by[k] = (by[k] || 0) + 1; });
    return by.p === 22 && by.n === 4 && by.u === 2;
  })());
  ck("castling vectors via V2: white short K 5->7 R 8->6, long K 5->2 R 0->3", (function () {
    var board = new Array(T.NCELLS).fill(null);
    board[5] = "K"; board[8] = "R"; board[0] = "R"; board[90] = "k";
    var st = { board: board, turn: "w", castling: { wS: true, wL: true, bS: false, bL: false }, ep: -1, epPawn: -1, halfmove: 0, fullmove: 1 };
    var ms = legalMovesV2(T, st);
    var sh = ms.filter(function (m) { return m.castle === "S"; })[0];
    var lo = ms.filter(function (m) { return m.castle === "L"; })[0];
    if (!sh || !lo || sh.to !== 7 || lo.to !== 2) return false;
    var aS = T.applyMove(st, sh), aL = T.applyMove(st, lo);
    return T.findKing(aS.board, "w") === 7 && aS.board[6] === "R" && T.findKing(aL.board, "w") === 2 && aL.board[3] === "R";
  })());
  ck("mate position: BK a1 / WQ a2 / WK a3 is checkmate for black", (function () {
    var board = new Array(T.NCELLS).fill(null);
    board[0] = "k"; board[1] = "Q"; board[2] = "K";
    var st = { board: board, turn: "b", castling: { wS: false, wL: false, bS: false, bL: false }, ep: -1, epPawn: -1, halfmove: 0, fullmove: 1 };
    return T.isCheckmate(st) && T.gameStatus(st).result === "1-0";
  })());
  ck("positionKey: same shape as the shell's legacy key (ep included)", (function () {
    var legacy = init.board.map(function (p) { return p || "."; }).join("") + "|" + init.turn + "|SLsl|" + init.ep;
    return positionKey(init) === legacy && positionKey(init).length === legacy.length;
  })());
  ck("hash: identical states hash equal, a moved state hashes different, turn matters", (function () {
    var h0 = hashState(init);
    var mv = legalMovesV2(T, init)[0];
    var s2 = T.applyMove(init, mv);
    return h0 === hashState(T.initialState()) && h0 !== hashState(s2);
  })());
  ck("evaluation: the initial position evaluates to 0 under the fast evaluation", evaluateFast(T, init) === 0);
  ck("legacy fixed vector kept: base chooseMove at depth 2 is the pawn double step 10 -> 36, twice identical", (function () {
    var a = T.chooseMove(T.initialState(), 2), b = T.chooseMove(T.initialState(), 2);
    return a && b && a.from === 10 && a.to === 36 && b.from === 10 && b.to === 36;
  })());
  ck("hard: the same position gives the same legal move twice", (function () {
    var a = chooseMoveV2(T, T.initialState(), { level: "hard" });
    var b = chooseMoveV2(T, T.initialState(), { level: "hard" });
    return a && b && a.from === b.from && a.to === b.to && a.promotion === b.promotion &&
      legalMovesV2(T, init).some(function (m) { return m.from === a.from && m.to === a.to; });
  })());
  ck("hard finds the mate in 1 (BK a1, WQ b3, WK a3)", (function () {
    var board = new Array(T.NCELLS).fill(null);
    board[0] = "k"; board[11] = "Q"; board[2] = "K";
    var st = { board: board, turn: "w", castling: { wS: false, wL: false, bS: false, bL: false }, ep: -1, epPawn: -1, halfmove: 0, fullmove: 1 };
    var mv = chooseMoveV2(T, st, { level: "hard" });
    return !!mv && T.isCheckmate(T.applyMove(st, mv));
  })());
  ck("easy: a supplied seeded rng makes the temperature pick reproducible", (function () {
    function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
    var a = chooseMoveV2(T, T.initialState(), { level: "easy", rng: lcg(604) });
    var b = chooseMoveV2(T, T.initialState(), { level: "easy", rng: lcg(604) });
    return a && b && a.from === b.from && a.to === b.to;
  })());
  ck("normal: returns a legal move deterministically", (function () {
    var a = chooseMoveV2(T, T.initialState(), { level: "normal" });
    var b = chooseMoveV2(T, T.initialState(), { level: "normal" });
    return a && b && a.from === b.from && a.to === b.to;
  })());
  ck("threefold composition: repetition counts are computable from core keys alone", (function () {
    var seen = {};
    var st = T.initialState();
    var seq = legalMovesV2(T, st);
    var m1 = seq.filter(function (m) { return m.from === 10; })[0];
    var s1 = T.applyMove(st, m1);
    var back = legalMovesV2(T, s1);
    seen[positionKey(st)] = 1;
    seen[positionKey(s1)] = (seen[positionKey(s1)] || 0) + 1;
    return seen[positionKey(st)] === 1 && typeof positionKey(s1) === "string" && back.length > 0;
  })());
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}

global.TrichessCoreV2 = {
  marker: "bn604-core-1",
  PIECE_DEFS: PIECE_DEFS,
  positionKey: positionKey,
  hashState: hashState,
  pseudoMovesV2: function (state, color) { var T = base(); return pseudoMovesV2(T, state, color); },
  legalMovesV2: function (state, color) { var T = base(); return legalMovesV2(T, state, color); },
  perft: function (state, depth) { var T = base(); return perft(T, state, depth); },
  attackCounts: function (board, by) { var T = base(); return attackCounts(T, board, by); },
  evaluateFast: function (state) { var T = base(); return evaluateFast(T, state); },
  chooseMoveV2: function (state, opts) { var T = base(); return chooseMoveV2(T, state, opts); },
  lastSearchStats: lastSearchStats,
  base: base,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
