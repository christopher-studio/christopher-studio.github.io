/* ChessEngineV2 — BN-469 clean-room engine core.
   Mailbox board (index = rank*8 + file, rank 0 = rank 1) with a
   declarative MOVE_DEF table per piece kind, iterative deepening +
   PVS + MVV-LVA / killer / history ordering + null-move pruning,
   LMR and futility pruning, capture quiescence, a small zobrist
   transposition table, a modernised handcrafted evaluation
   (material + PST + pawn structure + bishop pair + rook files +
   king shelter, tapered king table by game phase) and Stockfish-
   style Skill difficulty: a published parameter table of candidate
   pool size, pick temperature and deliberate-blunder rate — depth
   is never the only difference between levels.
   Internal UCI-like interface: position(fen) / go(opts) ->
   bestmove. Deterministic: all randomness comes from a seeded
   PRNG (default seed = hash of the position), node caps are
   counts, never wall-clock, so the same position + options always
   yield the same move. No code copied from any studied engine. */
(function (root) {
"use strict";
var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
var MATE = 100000, INF = 1000000;
/* Declarative movement definition table (the mailbox "how each
   kind moves" spec shared in spirit with the triangular engine). */
var MOVE_DEF = {
  n: { leap: [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]] },
  k: { leap: [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]] },
  b: { slide: [[1,1],[1,-1],[-1,1],[-1,-1]] },
  r: { slide: [[1,0],[-1,0],[0,1],[0,-1]] },
  q: { slide: [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]] },
  p: { pawn: true }
};
var PST_MG = {
  p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
};
var KING_EG = [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50];
function fileOf(sq) { return sq & 7; }
function rankOf(sq) { return sq >> 3; }
function onBoard(f, r) { return f >= 0 && f < 8 && r >= 0 && r < 8; }
function sqName(sq) { return "abcdefgh"[fileOf(sq)] + (rankOf(sq) + 1); }
function parseSq(s) { return (Number(s[1]) - 1) * 8 + "abcdefgh".indexOf(s[0]); }
function isWhite(p) { return p === p.toUpperCase(); }
function kindOf(p) { return p.toLowerCase(); }
function hashStr(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function mulberry32(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* zobrist keys from a fixed-seed PRNG: identical on every load */
var ZB = (function () { var rnd = mulberry32(0xC469); var t = {}; var kinds = "pnbrqkPNBRQK"; for (var i = 0; i < kinds.length; i++) { t[kinds[i]] = []; for (var s = 0; s < 64; s++) t[kinds[i]].push((rnd() * 4294967296) >>> 0); } return { piece: t, turn: (rnd() * 4294967296) >>> 0 }; })();
function parseFEN(fen) {
  var parts = String(fen || "").trim().split(/\s+/);
  var board = new Array(64).fill(null);
  var rows = (parts[0] || "").split("/");
  for (var row = 0; row < 8; row++) { var rank = 7 - row, file = 0; var line = rows[row] || ""; for (var j = 0; j < line.length; j++) { var ch = line[j]; if (/\d/.test(ch)) file += Number(ch); else { board[rank * 8 + file] = ch; file++; } } }
  return { board: board, turn: parts[1] === "b" ? "b" : "w", castling: (!parts[2] || parts[2] === "-") ? "" : parts[2], ep: (parts[3] && parts[3] !== "-") ? parseSq(parts[3]) : -1, half: Number(parts[4] || 0), full: Number(parts[5] || 1) };
}
var START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
function toFEN(st) {
  var rows = [];
  for (var r = 7; r >= 0; r--) { var row = "", empty = 0; for (var f = 0; f < 8; f++) { var p = st.board[r * 8 + f]; if (!p) { empty++; continue; } if (empty) { row += empty; empty = 0; } row += p; } if (empty) row += empty; rows.push(row); }
  return rows.join("/") + " " + st.turn + " " + (st.castling || "-") + " " + (st.ep >= 0 ? sqName(st.ep) : "-") + " " + st.half + " " + st.full;
}
function keyOf(st) { var h = st.turn === "b" ? ZB.turn : 0; for (var s = 0; s < 64; s++) { var p = st.board[s]; if (p) h = (h ^ ZB.piece[p][s]) >>> 0; } return h >>> 0; }
function findKing(board, w) { var t = w ? "K" : "k"; for (var s = 0; s < 64; s++) if (board[s] === t) return s; return -1; }
function attacked(board, target, byWhite) {
  var tf = fileOf(target), tr = rankOf(target), f, r, s, p;
  var pr = byWhite ? tr - 1 : tr + 1, pg = byWhite ? "P" : "p";
  for (var d = -1; d <= 1; d += 2) { f = tf + d; if (onBoard(f, pr) && board[pr * 8 + f] === pg) return true; }
  var defs = ["n", "k", "b", "r", "q"];
  for (var di = 0; di < defs.length; di++) {
    var kind = defs[di], def = MOVE_DEF[kind], glyph = byWhite ? kind.toUpperCase() : kind;
    if (def.leap) { for (var i = 0; i < def.leap.length; i++) { f = tf + def.leap[i][0]; r = tr + def.leap[i][1]; if (onBoard(f, r) && board[r * 8 + f] === glyph) return true; } }
    if (def.slide) { for (var j = 0; j < def.slide.length; j++) { f = tf; r = tr; for (;;) { f += def.slide[j][0]; r += def.slide[j][1]; if (!onBoard(f, r)) break; p = board[r * 8 + f]; if (p) { if (p === glyph) return true; break; } } } }
  }
  return false;
}
function inCheck(st, white) { var k = findKing(st.board, white); return k >= 0 && attacked(st.board, k, !white); }
function pseudoMoves(st, white) {
  var moves = [], board = st.board;
  function push(from, to, opt) { var m = { from: from, to: to, capture: !!opt.capture, promotion: opt.promotion || null, ep: !!opt.ep, castle: opt.castle || null, double: !!opt.double }; moves.push(m); }
  for (var sq = 0; sq < 64; sq++) {
    var p = board[sq]; if (!p || isWhite(p) !== white) continue;
    var kind = kindOf(p), f = fileOf(sq), r = rankOf(sq), def = MOVE_DEF[kind];
    if (def.pawn) {
      var dir = white ? 1 : -1, startRank = white ? 1 : 6, promoRank = white ? 7 : 0;
      var oneR = r + dir;
      if (onBoard(f, oneR) && !board[oneR * 8 + f]) {
        if (oneR === promoRank) { ["q", "r", "b", "n"].forEach(function (pr) { push(sq, oneR * 8 + f, { promotion: pr }); }); }
        else { push(sq, oneR * 8 + f, {}); var twoR = r + 2 * dir; if (r === startRank && !board[twoR * 8 + f]) push(sq, twoR * 8 + f, { double: true }); }
      }
      for (var d = -1; d <= 1; d += 2) { var cf = f + d; if (!onBoard(cf, oneR)) continue; var to = oneR * 8 + cf, tp = board[to];
        if (tp && isWhite(tp) !== white) { if (oneR === promoRank) { ["q", "r", "b", "n"].forEach(function (pr) { push(sq, to, { capture: true, promotion: pr }); }); } else push(sq, to, { capture: true }); }
        else if (to === st.ep) push(sq, to, { capture: true, ep: true }); }
      continue;
    }
    if (def.leap) { for (var i = 0; i < def.leap.length; i++) { var lf = f + def.leap[i][0], lr = r + def.leap[i][1]; if (!onBoard(lf, lr)) continue; var lp = board[lr * 8 + lf]; if (!lp) push(sq, lr * 8 + lf, {}); else if (isWhite(lp) !== white) push(sq, lr * 8 + lf, { capture: true }); } }
    if (def.slide) { for (var j = 0; j < def.slide.length; j++) { var sf = f, sr = r; for (;;) { sf += def.slide[j][0]; sr += def.slide[j][1]; if (!onBoard(sf, sr)) break; var sp = board[sr * 8 + sf]; if (!sp) push(sq, sr * 8 + sf, {}); else { if (isWhite(sp) !== white) push(sq, sr * 8 + sf, { capture: true }); break; } } } }
  }
  /* castling */
  var home = white ? 0 : 7, kingSq = home * 8 + 4, kg = white ? "K" : "k", rk = white ? "R" : "r";
  if (board[kingSq] === kg) {
    var rights = st.castling || "";
    function tryCastle(right, rookFile, emptyFiles, safeFiles, toFile) {
      if (rights.indexOf(right) < 0) return; if (board[home * 8 + rookFile] !== rk) return;
      for (var i = 0; i < emptyFiles.length; i++) if (board[home * 8 + emptyFiles[i]]) return;
      for (var j = 0; j < safeFiles.length; j++) if (attacked(board, home * 8 + safeFiles[j], !white)) return;
      push(kingSq, home * 8 + toFile, { castle: toFile === 6 ? "K" : "Q" });
    }
    tryCastle(white ? "K" : "k", 7, [5, 6], [4, 5, 6], 6);
    tryCastle(white ? "Q" : "q", 0, [1, 2, 3], [4, 3, 2], 2);
  }
  return moves;
}
function applyMove(st, m) {
  var board = st.board.slice(), p = board[m.from], white = isWhite(p);
  board[m.from] = null;
  if (m.ep) board[rankOf(m.from) * 8 + fileOf(m.to)] = null;
  board[m.to] = m.promotion ? (white ? m.promotion.toUpperCase() : m.promotion) : p;
  if (m.castle) { var home = white ? 0 : 7; if (m.castle === "K") { board[home * 8 + 5] = board[home * 8 + 7]; board[home * 8 + 7] = null; } else { board[home * 8 + 3] = board[home * 8 + 0]; board[home * 8 + 0] = null; } }
  var castling = st.castling || "";
  function strip(chars) { for (var i = 0; i < chars.length; i++) castling = castling.split(chars[i]).join(""); }
  if (p === "K") strip("KQ"); if (p === "k") strip("kq");
  if (m.from === 0 || m.to === 0) strip("Q"); if (m.from === 7 || m.to === 7) strip("K");
  if (m.from === 56 || m.to === 56) strip("q"); if (m.from === 63 || m.to === 63) strip("k");
  return { board: board, turn: white ? "b" : "w", castling: castling, ep: m.double ? (m.from + m.to) / 2 : -1, half: (kindOf(p) === "p" || m.capture) ? 0 : st.half + 1, full: st.full + (white ? 0 : 1) };
}
function legalMoves(st) {
  var white = st.turn === "w", out = [];
  var ps = pseudoMoves(st, white);
  for (var i = 0; i < ps.length; i++) { var nx = applyMove(st, ps[i]); var k = findKing(nx.board, white); if (k >= 0 && !attacked(nx.board, k, !white)) out.push(ps[i]); }
  return out;
}
function uci(m) { return sqName(m.from) + sqName(m.to) + (m.promotion || ""); }
function insufficient(st) { var rest = []; for (var s = 0; s < 64; s++) { var p = st.board[s]; if (p && kindOf(p) !== "k") rest.push(kindOf(p)); } if (!rest.length) return true; if (rest.length === 1 && (rest[0] === "b" || rest[0] === "n")) return true; return false; }
function classify(st) {
  var moves = legalMoves(st), chk = inCheck(st, st.turn === "w");
  return { legal: moves.length, check: chk, mate: chk && moves.length === 0, stalemate: !chk && moves.length === 0, draw50: st.half >= 100, insufficient: insufficient(st) };
}
function perft(st, depth) {
  if (depth === 0) return 1;
  var moves = legalMoves(st), n = 0;
  if (depth === 1) return moves.length;
  for (var i = 0; i < moves.length; i++) n += perft(applyMove(st, moves[i]), depth - 1);
  return n;
}
/* ---------- evaluation (white-relative centipawns) ---------- */
function evaluate(st) {
  var board = st.board, score = 0, phase = 0, bishops = { w: 0, b: 0 };
  var pawns = { w: [], b: [] }, kings = { w: -1, b: -1 };
  for (var s = 0; s < 64; s++) { var p = board[s]; if (!p) continue; var k = kindOf(p), w = isWhite(p);
    if (k === "n" || k === "b") phase += 1; else if (k === "r") phase += 2; else if (k === "q") phase += 4;
    if (k === "b") bishops[w ? "w" : "b"]++;
    if (k === "p") pawns[w ? "w" : "b"].push(s);
    if (k === "k") kings[w ? "w" : "b"] = s;
  }
  var egMix = Math.min(1, phase / 24); /* 1 = middlegame weight for king table blend */
  for (s = 0; s < 64; s++) { p = board[s]; if (!p) continue; k = kindOf(p); w = isWhite(p);
    var idx = w ? (7 - rankOf(s)) * 8 + fileOf(s) : rankOf(s) * 8 + fileOf(s);
    var v = VAL[k];
    if (k === "k") { var egIdx = w ? (7 - rankOf(s)) * 8 + fileOf(s) : (7 - rankOf(s)) * 8 + fileOf(s); v = VAL.k + Math.round(PST_MG.k[idx] * egMix + KING_EG[egIdx] * (1 - egMix)); }
    else v += PST_MG[k][idx];
    score += w ? v : -v;
  }
  if (bishops.w >= 2) score += 30; if (bishops.b >= 2) score -= 30;
  /* pawn structure + king shelter */
  ["w", "b"].forEach(function (side) {
    var list = pawns[side], sign = side === "w" ? 1 : -1, files = {};
    list.forEach(function (sq) { files[fileOf(sq)] = (files[fileOf(sq)] || 0) + 1; });
    list.forEach(function (sq) { var f = fileOf(sq);
      if (files[f] > 1) score -= sign * 12; /* doubled */
      if (!files[f - 1] && !files[f + 1]) score -= sign * 10; /* isolated */
    });
    var ksq = kings[side]; if (ksq >= 0) { var kf = fileOf(ksq), kr = rankOf(ksq), shield = 0;
      for (var df = -1; df <= 1; df++) { var sf = kf + df, sr = kr + (side === "w" ? 1 : -1); if (onBoard(sf, sr) && board[sr * 8 + sf] === (side === "w" ? "P" : "p")) shield++; }
      score += sign * Math.round(shield * 9 * egMix);
    }
  });
  return score;
}
/* ---------- search ---------- */
var TT = new Map(), nodes = 0, nodeCap = 200000, stopped = false;
var killers = {}, historyT = {};
function orderScore(st, m, ttMove, ply) {
  var s = 0;
  if (ttMove && m.from === ttMove.from && m.to === ttMove.to && m.promotion === ttMove.promotion) s += 1000000;
  if (m.capture) { var victim = m.ep ? 100 : VAL[kindOf(st.board[m.to] || "p")]; var att = VAL[kindOf(st.board[m.from] || "p")]; s += 100000 + victim * 10 - att; }
  if (m.promotion) s += 90000 + VAL[m.promotion];
  var kk = killers[ply] || []; for (var i = 0; i < kk.length; i++) if (kk[i].from === m.from && kk[i].to === m.to) s += 50000 - i * 1000;
  s += Math.min(40000, (historyT[(st.turn === "w" ? "w" : "b") + m.from + "-" + m.to] || 0));
  return s;
}
function qsearch(st, alpha, beta, ply) {
  nodes++; if (nodes >= nodeCap) { stopped = true; return 0; }
  var white = st.turn === "w", chk = inCheck(st, white);
  var stand = white ? evaluate(st) : -evaluate(st);
  var best = -INF;
  if (!chk) { if (stand >= beta) return beta; best = stand; if (stand > alpha) alpha = stand; }
  if (ply > 16) return stand;
  var moves = legalMoves(st), any = false;
  moves.sort(function (a, b) { return orderScore(st, b, null, ply) - orderScore(st, a, null, ply); });
  for (var i = 0; i < moves.length; i++) { var m = moves[i]; if (!chk && !m.capture && !m.promotion) continue; any = true;
    var v = -qsearch(applyMove(st, m), -beta, -alpha, ply + 1); if (stopped) return 0;
    if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break; }
  if (chk && !any) return -MATE + ply;
  return best;
}
function search(st, depth, alpha, beta, ply, allowNull) {
  if (ply > 0) {
    if (st.half >= 100 || insufficient(st)) return 0;
    var cls = null;
  }
  if (depth <= 0) return qsearch(st, alpha, beta, ply);
  nodes++; if (nodes >= nodeCap) { stopped = true; return 0; }
  var key = keyOf(st), tt = TT.get(key), ttMove = null;
  if (tt && tt.depth >= depth) { if (tt.flag === 0) return tt.score; if (tt.flag === 1 && tt.score > alpha) alpha = tt.score; if (tt.flag === 2 && tt.score < beta) beta = tt.score; if (alpha >= beta) return tt.score; }
  if (tt) ttMove = tt.move;
  var white = st.turn === "w", chk = inCheck(st, white);
  /* null-move pruning */
  if (allowNull && !chk && depth >= 3 && beta < MATE - 1000) {
    var hasMajor = st.board.some(function (p) { return p && isWhite(p) === white && "nbrq".indexOf(kindOf(p)) >= 0; });
    if (hasMajor) { var nullSt = { board: st.board, turn: white ? "b" : "w", castling: st.castling, ep: -1, half: st.half, full: st.full };
      var nv = -search(nullSt, depth - 3, -beta, -beta + 1, ply + 1, false); if (stopped) return 0; if (nv >= beta) return beta; }
  }
  var moves = legalMoves(st);
  if (moves.length === 0) return chk ? -MATE + ply : 0;
  moves.sort(function (a, b) { return orderScore(st, b, ttMove, ply) - orderScore(st, a, ttMove, ply); });
  var best = -INF, bestMove = null, alpha0 = alpha, searched = 0;
  for (var i = 0; i < moves.length; i++) {
    var m = moves[i], nx = applyMove(st, m), v;
    /* futility at shallow depth */
    if (depth <= 2 && searched > 0 && !chk && !m.capture && !m.promotion) { var moverScore = white ? evaluate(nx) : -evaluate(nx); if (moverScore + 150 * depth < alpha) { searched++; continue; } }
    if (searched === 0) v = -search(nx, depth - 1, -beta, -alpha, ply + 1, true);
    else {
      var lmr = (depth >= 3 && searched >= 3 && !m.capture && !m.promotion && !chk) ? 1 : 0;
      v = -search(nx, depth - 1 - lmr, -alpha - 1, -alpha, ply + 1, true);
      if (!stopped && v > alpha && (lmr > 0 || beta - alpha > 1)) v = -search(nx, depth - 1, -beta, -alpha, ply + 1, true);
    }
    if (stopped) return 0;
    searched++;
    if (v > best) { best = v; bestMove = m; }
    if (v > alpha) alpha = v;
    if (alpha >= beta) {
      if (!m.capture) { var kk2 = killers[ply] || (killers[ply] = []); if (!kk2.some(function (x) { return x.from === m.from && x.to === m.to; })) { kk2.unshift(m); kk2.length = Math.min(2, kk2.length); } var hk = (white ? "w" : "b") + m.from + "-" + m.to; historyT[hk] = Math.min(30000, (historyT[hk] || 0) + depth * depth); }
      break;
    }
  }
  if (best === -INF) best = white ? evaluate(st) : -evaluate(st); /* every move futility-skipped: static fallback, never leak -INF */
  if (!stopped && bestMove) TT.set(key, { depth: depth, score: best, flag: best <= alpha0 ? 2 : (best >= beta ? 1 : 0), move: bestMove });
  return best;
}
function rootBest(st, depth) {
  var moves = legalMoves(st), key = keyOf(st), tt = TT.get(key), ttMove = tt ? tt.move : null;
  moves.sort(function (a, b) { return orderScore(st, b, ttMove, 0) - orderScore(st, a, ttMove, 0); });
  var best = null, bestScore = -INF, alpha = -INF;
  for (var i = 0; i < moves.length; i++) {
    var m = moves[i], v;
    if (i === 0) v = -search(applyMove(st, m), depth - 1, -INF, -alpha, 1, true);
    else { v = -search(applyMove(st, m), depth - 1, -alpha - 1, -alpha, 1, true); if (!stopped && v > alpha) v = -search(applyMove(st, m), depth - 1, -INF, -alpha, 1, true); }
    if (stopped) break;
    if (v > bestScore) { bestScore = v; best = m; }
    if (v > alpha) alpha = v;
  }
  if (!best) return null;
  TT.set(key, { depth: depth, score: bestScore, flag: 0, move: best });
  var pv = [], cur = st, guard = 0;
  while (cur && guard++ < 12) { var e = TT.get(keyOf(cur)); if (!e || !e.move) break; pv.push(uci(e.move)); cur = applyMove(cur, e.move); if (classify(cur).legal === 0) break; }
  return { move: best, uci: uci(best), score: bestScore, pv: pv.length ? pv : [uci(best)] };
}
function rootScores(st, depth) {
  var moves = legalMoves(st), out = [];
  for (var i = 0; i < moves.length; i++) { var v = -search(applyMove(st, moves[i]), depth - 1, -INF, INF, 1); if (stopped) break; out.push({ move: moves[i], uci: uci(moves[i]), score: v }); }
  out.sort(function (a, b) { return b.score - a.score; });
  return out;
}
/* Skill table — published parameters (spec BN-469 section 2.3).
   easy: wide pool, hot pick, frequent small blunders (beginner
   texture). medium: narrow pool, cool pick, rare blunders.
   hard: best move only, no deliberate error. */
var SKILL = {
  easy:   { depth: 2, pool: 6, temperature: 120, blunderRate: 0.25, blunderWindow: 300, nodeCap: 30000 },
  medium: { depth: 3, pool: 3, temperature: 40,  blunderRate: 0.08, blunderWindow: 180, nodeCap: 80000 },
  hard:   { depth: 4, pool: 1, temperature: 0,   blunderRate: 0,    blunderWindow: 0,   nodeCap: 200000 }
};
function go(fen, opts) {
  opts = opts || {};
  var st = parseFEN(fen || START_FEN);
  var skillName = SKILL[opts.skill] ? opts.skill : (opts.difficulty && SKILL[opts.difficulty] ? opts.difficulty : "hard");
  var P = SKILL[skillName];
  var depth = Math.max(1, opts.depth || P.depth);
  nodeCap = opts.nodeCap || P.nodeCap;
  var seed = (typeof opts.seed === "number") ? opts.seed : hashStr(toFEN(st));
  var rng = mulberry32(seed);
  TT = new Map(); killers = {}; historyT = {}; nodes = 0; stopped = false;
  var cls = classify(st);
  if (cls.legal === 0) return { bestmove: null, reason: cls.mate ? "checkmate" : "stalemate", nodes: 0, depth: 0, skill: skillName };
  var scored = null, usedDepth = 0, fastPv = null;
  if (P.pool <= 1 && P.blunderRate <= 0) {
    for (var d = 1; d <= depth; d++) { nodes = 0; stopped = false; var rb = rootBest(st, d); if (rb && !stopped) { scored = [{ move: rb.move, uci: rb.uci, score: rb.score }]; fastPv = rb.pv; usedDepth = d; } if (stopped && scored) break; }
    if (!scored) { nodes = 0; stopped = false; var rb1 = rootBest(st, 1); if (rb1) { scored = [{ move: rb1.move, uci: rb1.uci, score: rb1.score }]; fastPv = rb1.pv; usedDepth = 1; } }
    if (scored) return { bestmove: scored[0].uci, score: scored[0].score, depth: usedDepth, nodes: nodes, pv: fastPv || [scored[0].uci], skill: skillName, pick: "best", candidates: scored.map(function (c) { return { move: c.uci, score: c.score }; }) };
  }
  for (var d = 1; d <= depth; d++) { nodes = 0; stopped = false; var s = rootScores(st, d); if (s.length && !stopped) { scored = s; usedDepth = d; } if (stopped && scored) break; if (nodes >= nodeCap) break; }
  if (!scored) { nodes = 0; stopped = false; scored = rootScores(st, 1); usedDepth = 1; }
  var pick = scored[0], pickReason = "best";
  if (scored.length > 1 && (P.pool > 1 || P.blunderRate > 0)) {
    if (rng() < P.blunderRate) {
      var bl = scored.filter(function (c) { return scored[0].score - c.score <= P.blunderWindow && c !== scored[0]; });
      if (bl.length) { pick = bl[Math.floor(rng() * bl.length)]; pickReason = "blunder"; }
    }
    if (pickReason === "best" && P.pool > 1) {
      var pool = scored.slice(0, Math.min(P.pool, scored.length));
      var weights = pool.map(function (c) { return Math.exp((c.score - pool[0].score) / Math.max(1, P.temperature)); });
      var sum = weights.reduce(function (a, b) { return a + b; }, 0), roll = rng() * sum, acc = 0;
      for (var i = 0; i < pool.length; i++) { acc += weights[i]; if (roll <= acc) { pick = pool[i]; break; } }
      if (pick !== scored[0]) pickReason = "pool";
    }
  }
  /* PV for the picked move at the used depth */
  var pv = [pick.uci], pvSt = applyMove(st, legalMoves(st).filter(function (m) { return uci(m) === pick.uci; })[0]);
  nodes = 0; stopped = false;
  for (var step = 1; step < 6; step++) { var nx = rootScores(pvSt, Math.max(1, usedDepth - 1)); if (!nx.length) break; pv.push(nx[0].uci); var lm = legalMoves(pvSt).filter(function (m) { return uci(m) === nx[0].uci; })[0]; if (!lm) break; pvSt = applyMove(pvSt, lm); if (classify(pvSt).legal === 0) break; }
  return { bestmove: pick.uci, score: pick.score, depth: usedDepth, nodes: nodes, pv: pv, skill: skillName, pick: pickReason, candidates: scored.slice(0, 6).map(function (c) { return { move: c.uci, score: c.score }; }) };
}
var api = {
  version: "bn469-1", MOVE_DEF: MOVE_DEF, SKILL: SKILL, START_FEN: START_FEN,
  parseFEN: parseFEN, toFEN: toFEN, hash: hashStr,
  legalMoves: function (fen) { return legalMoves(parseFEN(fen || START_FEN)).map(uci); },
  perft: function (fen, depth) { return perft(parseFEN(fen || START_FEN), depth); },
  classify: function (fen) { return classify(parseFEN(fen || START_FEN)); },
  evaluate: function (fen) { return evaluate(parseFEN(fen || START_FEN)); },
  position: function (fen) { return { fen: toFEN(parseFEN(fen || START_FEN)) }; },
  apply: function (fen, u) { var st = parseFEN(fen || START_FEN); var ms = legalMoves(st); for (var i = 0; i < ms.length; i++) if (uci(ms[i]) === u) return toFEN(applyMove(st, ms[i])); return null; },
  isAttacked: function (fen, sq, byWhite) { var st = parseFEN(fen || START_FEN); return attacked(st.board, parseSq(sq), !!byWhite); },
  kingSquare: function (fen, white) { var st = parseFEN(fen || START_FEN); var k = findKing(st.board, !!white); return k >= 0 ? sqName(k) : null; },
  go: go
};
root.ChessEngineV2 = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
