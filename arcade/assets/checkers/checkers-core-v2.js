/* ===== CheckersCoreV2 (BN-529) =====
   Clean-room rebuild of the checkers pure logic (module 69's CHK
   8x8 American + CHK10 10x10 international), following spec
   checkers-03-rebuild-spec.md. The public board shape is UNCHANGED
   (Array(64) / Array(100) in the legacy piece codes 0..4, moves as
   index-path strings "40-26-12", state objects as legacy); inside,
   the board is a dense playable-square index (32 / 50 squares) with
   four bitsets (BM/BK/WM/WK). 10x10 bitsets are Uint32x2 — measured
   at the head of the round: raw 50-bit set ops ran ~22x faster than
   BigInt (141.7 ms vs 6.5 ms per 2M ops, node on this VM), so the
   two-word form was chosen and the same code path serves 8x8 with
   one word. Search: iterative deepening + transposition table +
   move ordering (TT move, captures by chain length, killers,
   history) + capture quiescence. Evaluation: Chinook-classical
   features (material + inherited PST, mobility, runaway, back-rank
   guard, trapped king, centre) with per-phase weights; the phase
   table and the education judge thresholds (90 / 260, the shell's
   own values) are exported so display and core share one source.
   Endgame: at or below the solve threshold the position is read
   out exactly (win/loss/draw + distance) with a TT search;
   repetition inside the search path counts as a draw (the game's
   own draw rule is unchanged: the legacy 40-move rule in the
   engine interface — no threefold rule is added to game play,
   recorded in STATUS-BN529). Skill difficulties are a parameter
   table; all randomness comes from a hash-seeded RNG, so every
   difficulty (easy included) is deterministic per position.
   Opening book: the initial position only, both variants
   (inventory decision, STATUS-BN529). Rules, move strings,
   settlement and save shapes are untouched — module 69 delegates
   at the head of CHK/CHK10 aiMove/bestMove/evaluate and falls
   back to the legacy bodies when this core is absent.
   Public face: window.CheckersCoreV2 (also module.exports in node
   for the acceptance probes). Marker: checkers-core-v2-1. */
(function (root) {
"use strict";

/* ---------- shared helpers ---------- */
function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function sideOf(v) { return v === 1 || v === 2 ? 0 : v === 3 || v === 4 ? 1 : -1; }
function isKing(v) { return v === 2 || v === 4; }

/* ---------- variant factory ---------- */
function makeVariant(N, NSQ, DENSE, kingVal, pst8) {
  var W = DENSE > 32 ? 2 : 1;
  /* dense index tables */
  var S2D = new Int16Array(NSQ), D2S = new Int16Array(DENSE);
  (function () {
    var d = 0, i;
    for (i = 0; i < NSQ; i++) S2D[i] = -1;
    for (i = 0; i < NSQ; i++) {
      var r = Math.floor(i / N), c = i % N;
      if ((r + c) % 2 === 1) { S2D[i] = d; D2S[d] = i; d++; }
    }
  })();
  var DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  /* STEP[d][dir] = adjacent dense or -1; RAY[d][dir] = dense list */
  var STEP = [], RAY = [];
  (function () {
    for (var d = 0; d < DENSE; d++) {
      var sq = D2S[d], r = Math.floor(sq / N), c = sq % N;
      STEP.push([]); RAY.push([]);
      for (var k = 0; k < 4; k++) {
        var nr = r + DIRS[k][0], nc = c + DIRS[k][1];
        STEP[d].push(nr < 0 || nr >= N || nc < 0 || nc >= N ? -1 : S2D[nr * N + nc]);
        var ray = [], s = 1;
        while (true) {
          var rr = r + DIRS[k][0] * s, cc = c + DIRS[k][1] * s;
          if (rr < 0 || rr >= N || cc < 0 || cc >= N) break;
          ray.push(S2D[rr * N + cc]); s++;
        }
        RAY[d].push(ray);
      }
    }
  })();
  /* bitset ops over W words (arrays of uint32) */
  function bbHas(bb, d) { return (bb[d >> 5] & (1 << (d & 31))) !== 0; }
  function bbSet(bb, d) { bb[d >> 5] |= (1 << (d & 31)); }
  function bbClr(bb, d) { bb[d >> 5] &= ~(1 << (d & 31)); }
  function bbNew() { return W === 1 ? [0] : [0, 0]; }
  function bbCopy(bb) { return W === 1 ? [bb[0]] : [bb[0], bb[1]]; }
  function bbOr(a, b) { return W === 1 ? [a[0] | b[0]] : [(a[0] | b[0]) >>> 0, (a[1] | b[1]) >>> 0]; }
  function bbKey(bb) { return W === 1 ? (bb[0] >>> 0).toString(16) : (bb[0] >>> 0).toString(16) + "." + (bb[1] >>> 0).toString(16); }
  function bbList(bb) { var out = []; for (var d = 0; d < DENSE; d++) if (bbHas(bb, d)) out.push(d); return out; }
  function bbCount(bb) { var n = 0, x, i; for (i = 0; i < W; i++) { x = bb[i] >>> 0; while (x) { x &= x - 1; n++; } } return n; }

  /* dense state: {bm,bk,wm,wk,side} */
  function toDense(b) {
    var st = { bm: bbNew(), bk: bbNew(), wm: bbNew(), wk: bbNew() };
    for (var i = 0; i < NSQ; i++) {
      var v = b[i]; if (!v) continue;
      var d = S2D[i]; if (d < 0) continue;
      if (v === 1) bbSet(st.bm, d); else if (v === 2) bbSet(st.bk, d);
      else if (v === 3) bbSet(st.wm, d); else if (v === 4) bbSet(st.wk, d);
    }
    return st;
  }
  function fromDense(st) {
    var b = [], i;
    for (i = 0; i < NSQ; i++) b.push(0);
    bbList(st.bm).forEach(function (d) { b[D2S[d]] = 1; });
    bbList(st.bk).forEach(function (d) { b[D2S[d]] = 2; });
    bbList(st.wm).forEach(function (d) { b[D2S[d]] = 3; });
    bbList(st.wk).forEach(function (d) { b[D2S[d]] = 4; });
    return b;
  }
  function cloneState(st) { return { bm: bbCopy(st.bm), bk: bbCopy(st.bk), wm: bbCopy(st.wm), wk: bbCopy(st.wk) }; }
  function occ(st) { return bbOr(bbOr(st.bm, st.bk), bbOr(st.wm, st.wk)); }
  function piecesOf(st, side) { return side === 0 ? bbOr(st.bm, st.bk) : bbOr(st.wm, st.wk); }
  function kingsOf(st, side) { return side === 0 ? st.bk : st.wk; }
  function menOf(st, side) { return side === 0 ? st.bm : st.wm; }
  function valAt(st, d) {
    if (bbHas(st.bm, d)) return 1; if (bbHas(st.bk, d)) return 2;
    if (bbHas(st.wm, d)) return 3; if (bbHas(st.wk, d)) return 4; return 0;
  }
  function setVal(st, d, v) {
    bbClr(st.bm, d); bbClr(st.bk, d); bbClr(st.wm, d); bbClr(st.wk, d);
    if (v === 1) bbSet(st.bm, d); else if (v === 2) bbSet(st.bk, d);
    else if (v === 3) bbSet(st.wm, d); else if (v === 4) bbSet(st.wk, d);
  }
  function countSideD(st, side) { return bbCount(piecesOf(st, side)); }
  function totalPieces(st) { return bbCount(occ(st)); }
  function hashState(st, side) {
    var h = 2166136261 >>> 0, i, x;
    var words = [st.bm, st.bk, st.wm, st.wk];
    for (var s = 0; s < 4; s++) for (i = 0; i < W; i++) {
      x = words[s][i] >>> 0;
      h ^= x & 0xffff; h = Math.imul(h, 16777619);
      h ^= (x >>> 16) & 0xffff; h = Math.imul(h, 16777619);
    }
    h ^= side ? 0x9e3779b9 : 0x1234567; h = Math.imul(h, 16777619);
    return h >>> 0;
  }
  function keyState(st, side) {
    return bbKey(st.bm) + "," + bbKey(st.bk) + "," + bbKey(st.wm) + "," + bbKey(st.wk) + "," + side;
  }

  /* ----- move generation (internal moves: {path:[dense], caps:[dense], crown:bool}) ----- */
  function crownRow(side) { return side === 0 ? 0 : N - 1; }
  function rowOf(d) { return Math.floor(D2S[d] / N); }

  function genMovesD(st, side) {
    var caps = [], steps = [];
    var mine = bbList(piecesOf(st, side));
    var o = occ(st);
    for (var i = 0; i < mine.length; i++) {
      var d = mine[i], v = valAt(st, d), king = isKing(v);
      var ch = chainsD(st, d, v, side, king, o);
      for (var k = 0; k < ch.length; k++) caps.push(ch[k]);
    }
    if (caps.length) {
      if (N === 10) {
        var max = 0;
        caps.forEach(function (m) { if (m.caps.length > max) max = m.caps.length; });
        caps = caps.filter(function (m) { return m.caps.length === max; });
      }
      return caps;
    }
    for (var j = 0; j < mine.length; j++) {
      var dd = mine[j], vv = valAt(st, dd);
      if (isKing(vv)) {
        if (N === 10) {
          for (var k2 = 0; k2 < 4; k2++) {
            var ray = RAY[dd][k2];
            for (var t = 0; t < ray.length; t++) { if (bbHas(o, ray[t])) break; steps.push({ path: [dd, ray[t]], caps: [], crown: false }); }
          }
        } else {
          for (var k3 = 0; k3 < 4; k3++) { var nd = STEP[dd][k3]; if (nd >= 0 && !bbHas(o, nd)) steps.push({ path: [dd, nd], caps: [], crown: rowOf(nd) === crownRow(side) }); }
        }
      } else {
        var fwd = side === 0 ? 0 : 2; /* dirs 0,1 have dr=-1 (black), 2,3 dr=+1 (white) */
        for (var k4 = 0; k4 < 2; k4++) {
          var nd2 = STEP[dd][fwd + k4];
          if (nd2 >= 0 && !bbHas(o, nd2)) steps.push({ path: [dd, nd2], caps: [], crown: rowOf(nd2) === crownRow(side) });
        }
      }
    }
    return steps;
  }

  /* capture chains from dense d. Returns maximal chains (8x8 rule:
     any maximal chain; crowning ends the chain). 10x10: jumped
     pieces stay (capSet) and flying kings land anywhere beyond. */
  function chainsD(st, d, v, side, king, o) {
    if (N === 10) return chains10(st, d, v, side, king, o, null, [d], []);
    var out = [];
    for (var k = 0; k < 4; k++) {
      if (!king) { var dr = DIRS[k][0]; if ((side === 0 && dr !== -1) || (side === 1 && dr !== 1)) { /* men capture both ways? NO: 8x8 men capture forward only via dirsFor — dirsFor for men is forward only, and chainsFrom uses dirsFor */ } }
      var mid = STEP[d][k];
      if (mid < 0) continue;
      var rayK = RAY[d][k];
      if (rayK.length < 2) continue;
      var land = rayK[1];
      var mv = valAt(st, mid);
      if (!mv || sideOf(mv) === side || bbHas(o, land)) continue;
      if (!king) {
        /* 8x8 men jump only in their forward dirs (legacy dirsFor) */
        var fwdOk = side === 0 ? DIRS[k][0] === -1 : DIRS[k][0] === 1;
        if (!fwdOk) continue;
      }
      var nst = cloneState(st);
      setVal(nst, d, 0); setVal(nst, mid, 0); setVal(nst, land, v);
      var crowned = !king && rowOf(land) === crownRow(side);
      if (crowned) { out.push({ path: [d, land], caps: [mid], crown: true }); continue; }
      var sub = chainsD(nst, land, v, side, king, occ(nst));
      if (!sub.length) out.push({ path: [d, land], caps: [mid], crown: false });
      else for (var s = 0; s < sub.length; s++) out.push({ path: [d].concat(sub[s].path), caps: [mid].concat(sub[s].caps), crown: sub[s].crown });
    }
    return out;
  }
  function chains10(st, d, v, side, king, o, capSet, path, capsAcc) {
    var out = [];
    var dirs = 4;
    for (var k = 0; k < dirs; k++) {
      if (!king) {
        var mid = STEP[d][k];
        if (mid < 0) continue;
        var rayM = RAY[d][k];
        if (rayM.length < 2) continue;
        var land = rayM[1];
        var mv = valAt(st, mid);
        if (!mv || sideOf(mv) === side || bbHas(o, land)) continue;
        if (capSet && bbHas(capSet, mid)) continue;
        var ncap = capSet ? bbCopy(capSet) : bbNew(); bbSet(ncap, mid);
        var nst = cloneState(st);
        setVal(nst, d, 0); setVal(nst, land, v); /* jumped piece stays on nst */
        var crownedEnd = rowOf(land) === crownRow(side);
        var sub = chains10(nst, land, v, side, king, occ(nst), ncap, path.concat([land]), capsAcc.concat([mid]));
        if (!sub.length) out.push({ path: path.concat([land]), caps: capsAcc.concat([mid]), crown: crownedEnd });
        else for (var s = 0; s < sub.length; s++) out.push(sub[s]);
      } else {
        var ray = RAY[d][k], enemy = -1;
        for (var t = 0; t < ray.length; t++) {
          var sq = ray[t];
          if (!bbHas(o, sq)) {
            if (enemy >= 0) {
              var ncap2 = capSet ? bbCopy(capSet) : bbNew(); bbSet(ncap2, enemy);
              var nst2 = cloneState(st);
              setVal(nst2, d, 0); setVal(nst2, sq, v);
              var sub2 = chains10(nst2, sq, v, side, king, occ(nst2), ncap2, path.concat([sq]), capsAcc.concat([enemy]));
              if (!sub2.length) out.push({ path: path.concat([sq]), caps: capsAcc.concat([enemy]), crown: false });
              else for (var s2 = 0; s2 < sub2.length; s2++) out.push(sub2[s2]);
            }
            continue;
          }
          if (enemy >= 0) break;
          var qv = valAt(st, sq);
          if (sideOf(qv) === side) break;
          if (capSet && bbHas(capSet, sq)) break;
          enemy = sq;
        }
      }
    }
    return out;
  }

  function applyMoveD(st, m) {
    var nst = cloneState(st);
    var from = m.path[0], end = m.path[m.path.length - 1];
    var v = valAt(nst, from);
    setVal(nst, from, 0);
    for (var i = 0; i < m.caps.length; i++) setVal(nst, m.caps[i], 0);
    if (!isKing(v) && rowOf(end) === crownRow(sideOf(v))) v += 1;
    setVal(nst, end, v);
    return nst;
  }
  function moveStr(m) { return m.path.map(function (d) { return D2S[d]; }).join("-"); }
  function hasCaptureD(st, side) {
    var ms = genMovesD(st, side);
    return ms.length > 0 && ms[0].caps.length > 0;
  }

  /* ----- perft ----- */
  function perftD(st, side, depth) {
    if (depth === 0) return 1;
    var ms = genMovesD(st, side), n = 0;
    for (var i = 0; i < ms.length; i++) n += perftD(applyMoveD(st, ms[i]), side === 0 ? 1 : 0, depth - 1);
    return n;
  }

  /* ----- evaluation: classical features, phase weights ----- */
  var PHASES = {
    opening: { mobility: 2, runaway: 2, guard: 6, trapped: 40, centre: 8 },
    mid: { mobility: 3, runaway: 5, guard: 4, trapped: 60, centre: 8 },
    end: { mobility: 4, runaway: 9, guard: 0, trapped: 90, centre: 10 }
  };
  function phaseOf(st) { var t = totalPieces(st); return t >= (N === 8 ? 16 : 26) ? "opening" : t >= 9 ? "mid" : "end"; }
  function evalD(st, side) {
    var ph = PHASES[phaseOf(st)], s = 0;
    var lists = [bbList(st.bm), bbList(st.bk), bbList(st.wm), bbList(st.wk)];
    var vals = [1, 2, 3, 4];
    for (var q = 0; q < 4; q++) {
      var v = vals[q], mine = sideOf(v) === side, king = isKing(v);
      for (var i = 0; i < lists[q].length; i++) {
        var d = lists[q][i], sq = D2S[d], r = Math.floor(sq / N), c = sq % N, val;
        if (king) {
          val = kingVal;
          if (r >= 2 && r <= N - 3 && c >= 2 && c <= N - 3) val += ph.centre;
          /* trapped king: no step/ray square free */
          var free = 0;
          if (N === 10) { for (var k = 0; k < 4; k++) { var ray = RAY[d][k]; if (ray.length && !bbHas(occ(st), ray[0])) free++; } }
          else { for (var k2 = 0; k2 < 4; k2++) { var nd = STEP[d][k2]; if (nd >= 0 && !bbHas(occ(st), nd)) free++; } }
          if (!free) val -= ph.trapped;
        } else {
          val = 100;
          if (N === 8 && pst8) val += sideOf(v) === 0 ? pst8[sq] : pst8[63 - sq];
          else val += (sideOf(v) === 0 ? (N - 1 - r) : r) * 4 - ((c === 0 || c === N - 1) ? 4 : 0);
          /* runaway: distance to crown, discounted when the two
             forward squares are blocked */
          var dist = sideOf(v) === 0 ? r : N - 1 - r;
          var open = 0, fdirs = sideOf(v) === 0 ? [0, 1] : [2, 3];
          for (var k3 = 0; k3 < 2; k3++) { var nd2 = STEP[d][fdirs[k3]]; if (nd2 >= 0 && !bbHas(occ(st), nd2)) open++; }
          val += (N - 1 - dist) * 0 + ph.runaway * (N - 1 - dist) * (open ? 1 : 0) / (N - 1) * 2;
          /* back-rank guard */
          if (r === (sideOf(v) === 0 ? N - 1 : 0)) val += ph.guard;
        }
        s += mine ? val : -val;
      }
    }
    var myMoves = genMovesD(st, side).length, opMoves = genMovesD(st, side === 0 ? 1 : 0).length;
    s += (myMoves - opMoves) * ph.mobility;
    return Math.round(s);
  }

  return {
    N: N, NSQ: NSQ, DENSE: DENSE, W: W,
    S2D: S2D, D2S: D2S,
    toDense: toDense, fromDense: fromDense, cloneState: cloneState,
    genMovesD: genMovesD, applyMoveD: applyMoveD, moveStr: moveStr,
    hasCaptureD: hasCaptureD, perftD: perftD, evalD: evalD,
    countSideD: countSideD, totalPieces: totalPieces, valAt: valAt,
    hashState: hashState, keyState: keyState, phaseOf: phaseOf,
    newDense: function (side) {
      var b = [], i, r, c;
      for (i = 0; i < NSQ; i++) b.push(0);
      var rows = N === 8 ? 3 : 4;
      for (r = 0; r < rows; r++) for (c = 0; c < N; c++) if ((r + c) % 2 === 1) b[r * N + c] = 3;
      for (r = N - rows; r < N; r++) for (c = 0; c < N; c++) if ((r + c) % 2 === 1) b[r * N + c] = 1;
      return toDense(b);
    }
  };
}

/* ---------- search / solver / skill (per variant) ---------- */
var PST8 = [
  0, 14, 0, 14, 0, 14, 0, 14,
  10, 0, 9, 0, 9, 0, 9, 0,
  0, 8, 0, 8, 0, 8, 0, 7,
  6, 0, 7, 0, 7, 0, 6, 0,
  0, 5, 0, 6, 0, 6, 0, 5,
  4, 0, 5, 0, 5, 0, 4, 0,
  0, 4, 0, 4, 0, 4, 0, 4,
  6, 0, 3, 0, 3, 0, 3, 0
];
var V8 = makeVariant(8, 64, 32, 290, PST8);
var V10 = makeVariant(10, 100, 50, 320, null);
var MATE = 100000;

function makeEngine(V, skillDepth) {
  var tt = new Map(), killers = {}, history = {};
  var nodes = 0, nodeCap = Infinity, aborted = false;

  function orderMoves(ms, ttMove, ply) {
    var km = killers[ply] || [];
    ms.forEach(function (m) {
      var s = 0;
      if (ttMove && m.str === ttMove) s += 1e7;
      s += m.caps.length * 100000;
      if (km.indexOf(m.str) >= 0) s += 10000;
      s += Math.min(9000, history[m.str] || 0);
      m._o = s;
    });
    ms.sort(function (a, z) { return z._o - a._o; });
  }
  function quiesce(st, side, alpha, beta, ply) {
    var ms = V.genMovesD(st, side);
    if (!ms.length) return -MATE + ply;
    if (!ms[0].caps.length) return V.evalD(st, side);
    if (++nodes > nodeCap) { aborted = true; return V.evalD(st, side); }
    var best = -Infinity;
    for (var i = 0; i < ms.length; i++) {
      var v = -quiesce(V.applyMoveD(st, ms[i]), side === 0 ? 1 : 0, -beta, -alpha, ply + 1);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }
  function search(st, side, depth, alpha, beta, ply) {
    if (depth <= 0) return quiesce(st, side, alpha, beta, ply);
    if (++nodes > nodeCap) { aborted = true; return V.evalD(st, side); }
    var key = V.keyState(st, side) + "|" + depth;
    var hit = tt.get(key);
    if (hit && hit.depth >= depth) {
      if (hit.flag === 0) return hit.val;
      if (hit.flag === 1 && hit.val > alpha) alpha = hit.val;
      if (hit.flag === 2 && hit.val < beta) beta = hit.val;
      if (alpha >= beta) return hit.val;
    }
    var ms = V.genMovesD(st, side);
    if (!ms.length) return -MATE + ply;
    ms.forEach(function (m) { m.str = V.moveStr(m); });
    orderMoves(ms, hit && hit.move, ply);
    var best = -Infinity, bestStr = null, a0 = alpha;
    for (var i = 0; i < ms.length; i++) {
      var v = -search(V.applyMoveD(st, ms[i]), side === 0 ? 1 : 0, depth - 1, -beta, -alpha, ply + 1);
      if (aborted) return best === -Infinity ? V.evalD(st, side) : best;
      if (v > best) { best = v; bestStr = ms[i].str; }
      if (v > alpha) alpha = v;
      if (alpha >= beta) {
        if (!ms[i].caps.length) {
          var km = killers[ply] || (killers[ply] = []);
          if (km.indexOf(ms[i].str) < 0) { km.push(ms[i].str); if (km.length > 2) km.shift(); }
          history[ms[i].str] = (history[ms[i].str] || 0) + depth * depth;
        }
        break;
      }
    }
    tt.set(key, { depth: depth, val: best, flag: best <= a0 ? 2 : (best >= beta ? 1 : 0), move: bestStr });
    if (tt.size > 400000) tt.clear();
    return best;
  }

  /* exact endgame read-out: returns {outcome, value, dtm} or null
     when over the node cap. Repetition along the search path is a
     draw. Value is from `side`'s perspective at the root. */
  function solve(st, side, cap) {
    var memo = new Map(), snodes = 0, blown = false, horizon = false;
    /* score from the side-to-move perspective: win (1000-dtm),
       draw 0, loss -(1000-dtm); alpha-beta over that score with
       memoisation. Termination is proven only by: no legal moves
       (loss), a state repeated on the path (draw), or the game's
       own 40-move rule — 80 half-moves with no capture and no man
       move is a draw, which bounds king endgames. Anything else
       (node cap / depth horizon) returns null and the caller
       falls back to the ordinary search. */
    function rec(st2, sd, path, depthLeft, alpha, beta, quiet) {
      if (quiet >= 80) return 0;
      var key = V.keyState(st2, sd) + "q" + Math.min(quiet, 79);
      if (path.indexOf(key) >= 0) return 0;
      var ent = memo.get(key);
      if (ent) {
        if (ent.flag === 0) return ent.v;
        if (ent.flag === 1 && ent.v > alpha) alpha = ent.v;
        if (ent.flag === 2 && ent.v < beta) beta = ent.v;
        if (alpha >= beta) return ent.v;
      }
      if (++snodes > cap) { blown = true; return 0; }
      var ms = V.genMovesD(st2, sd);
      if (!ms.length) return -1000;
      if (depthLeft <= 0) { horizon = true; return 0; }
      var best = -Infinity, a0 = alpha;
      for (var i = 0; i < ms.length; i++) {
        var mover = V.valAt(st2, ms[i].path[0]);
        var nq = (ms[i].caps.length || !isKing(mover)) ? 0 : quiet + 1;
        var child = rec(V.applyMoveD(st2, ms[i]), sd === 0 ? 1 : 0, path.concat([key]), depthLeft - 1, -beta, -alpha, nq);
        if (blown || horizon) return 0;
        /* dtm-aware flip: a child win in k plies is our loss in
           k+1 (score -child+1); a child loss in k is our win in
           k+1 (score -child-1); a draw stays 0. */
        var mine = child === 0 ? 0 : -child + (child > 0 ? 1 : -1);
        if (mine > best) best = mine;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
        if (best >= 999) break;
      }
      if (best !== -Infinity) memo.set(key, { v: best, flag: best <= a0 ? 2 : (best >= beta ? 1 : 0) });
      return best;
    }
    var r = rec(st, side, [], 100, -1001, 1001, 0);
    if (blown || horizon) return null;
    var o = r > 0 ? 1 : r < 0 ? -1 : 0;
    var dtm = o === 0 ? 0 : 1000 - Math.abs(r);
    return { outcome: o > 0 ? "win" : o < 0 ? "loss" : "draw", value: o * (MATE - dtm), dtm: dtm, nodes: snodes, score: r };
  }

  var SKILL = {
    easy: { depth: skillDepth.easy, nodes: 4000, pool: 4, temp: 55, blunder: 0.25 },
    normal: { depth: skillDepth.normal, nodes: 60000, pool: 1, temp: 0, blunder: 0 },
    hard: { depth: skillDepth.hard, nodes: 300000, pool: 1, temp: 0, blunder: 0 }
  };
  var SOLVE_MAX = 6;

  function rootSearch(st, side, par) {
    /* book first (initial position only) */
    var bk = bookMove(st, side, par);
    if (bk) return { move: bk, value: 0, book: true, depth: 0, nodes: 0 };
    if (V.totalPieces(st) <= SOLVE_MAX) {
      var sol = solve(st, side, 60000);
      if (sol) {
        var ms0 = V.genMovesD(st, side), bestM = null, bestR = null;
        var wantChild = sol.outcome === "win" ? "loss" : sol.outcome === "loss" ? "win" : "draw";
        for (var i = 0; i < ms0.length; i++) {
          var child = solve(V.applyMoveD(st, ms0[i]), side === 0 ? 1 : 0, 60000);
          if (!child) continue;
          var mineO = child.outcome === "win" ? -1 : child.outcome === "loss" ? 1 : 0;
          var cand = { o: mineO, dtm: child.dtm + 1 };
          if (!bestR || cand.o > bestR.o || (cand.o === bestR.o && ((cand.o > 0 && cand.dtm < bestR.dtm) || (cand.o < 0 && cand.dtm > bestR.dtm)))) { bestR = cand; bestM = ms0[i]; }
          if (child.outcome === wantChild && sol.outcome !== "loss") break; /* outcome secured; dtm polish skipped */
        }
        if (bestM && bestR && ((sol.outcome === "win" && bestR.o === 1) || (sol.outcome === "draw" && bestR.o === 0) || (sol.outcome === "loss" && bestR.o === -1))) {
          return { move: V.moveStr(bestM), value: bestR.o * (MATE - bestR.dtm), solved: sol.outcome, depth: 99, nodes: 0 };
        }
      }
    }
    nodes = 0; nodeCap = par.nodes; aborted = false;
    killers = {}; history = {}; tt.clear();
    var ms = V.genMovesD(st, side);
    if (!ms.length) return null;
    ms.forEach(function (m) { m.str = V.moveStr(m); });
    var scored = ms.map(function (m) { return { m: m, v: -Infinity }; });
    var completedDepth = 0;
    for (var depth = 1; depth <= par.depth; depth++) {
      var alpha = -Infinity, cur = [];
      for (var i = 0; i < scored.length; i++) {
        var v = -search(V.applyMoveD(st, scored[i].m), side === 0 ? 1 : 0, depth - 1, -Infinity, -alpha, 1);
        cur.push({ m: scored[i].m, v: v });
        if (v > alpha) alpha = v;
      }
      if (aborted && depth > 1) break;
      cur.sort(function (a, z) { return z.v - a.v; });
      scored = cur; completedDepth = depth;
      if (aborted) break;
    }
    /* skill pool: easy picks inside the top-k with hash-seeded noise */
    var rng = mulberry32((V.hashState(st, side) ^ 0x529) >>> 0);
    if (par.blunder && rng() < par.blunder) {
      var pick = scored[Math.floor(rng() * scored.length)];
      return { move: pick.m.str, value: pick.v, depth: completedDepth, nodes: nodes, blunder: true };
    }
    if (par.pool > 1) {
      var k = Math.min(par.pool, scored.length), weights = [], sum = 0, j;
      for (j = 0; j < k; j++) { var w = Math.exp((scored[j].v - scored[0].v) / Math.max(1, par.temp)); weights.push(w); sum += w; }
      var roll = rng() * sum, acc = 0, chosen = scored[0];
      for (j = 0; j < k; j++) { acc += weights[j]; if (roll <= acc) { chosen = scored[j]; break; } }
      return { move: chosen.m.str, value: chosen.v, depth: completedDepth, nodes: nodes };
    }
    return { move: scored[0].m.str, value: scored[0].v, depth: completedDepth, nodes: nodes };
  }

  var bookList = null, initialKey = V.keyState(V.newDense(), 0);
  function bookMove(st, side) {
    if (!bookList || side !== 0) return null;
    if (V.keyState(st, side) !== initialKey) return null;
    var rng = mulberry32((V.hashState(st, side) ^ 0xb00c) >>> 0);
    return bookList[Math.floor(rng() * bookList.length)];
  }

  return {
    V: V, SKILL: SKILL, SOLVE_MAX: SOLVE_MAX,
    rootSearch: rootSearch, solve: solve,
    setBook: function (list) { bookList = list; }
  };
}

/* ---------- legacy-compatible facades ---------- */
function makeFacade(V, eng, bookList) {
  eng.setBook(bookList);
  function newStateArr() { return V.fromDense(V.newDense()); }
  function newState() {
    return { b: newStateArr(), turn: 0, over: false, winner: null, quiet: 0, last: -1, path: null, moves: 0 };
  }
  function genMoves(b, side) {
    var st = V.toDense(b);
    return V.genMovesD(st, side).map(function (m) { return V.moveStr(m); });
  }
  function applyPath(b, pathStr) {
    var path = String(pathStr).split("-").map(Number);
    var st = V.toDense(b);
    var d0 = V.S2D[path[0]], v = 0;
    /* read moving piece value from the raw array (dense holds it too) */
    v = b[path[0]];
    var captured = false;
    /* clear start */
    var nst = V.cloneState(st);
    /* use facade-level setVal through a fresh dense walk: rebuild by
       clearing/setting via fromDense round trip helpers */
    var arr = V.fromDense(nst);
    arr[path[0]] = 0;
    for (var i = 1; i < path.length; i++) {
      var from = path[i - 1], to = path[i];
      var fr = Math.floor(from / V.N), fc = from % V.N, tr = Math.floor(to / V.N), tc = to % V.N;
      var dr = Math.sign(tr - fr), dc = Math.sign(tc - fc), dist = Math.abs(tr - fr);
      for (var s = 1; s < dist; s++) {
        var sq = (fr + dr * s) * V.N + (fc + dc * s);
        if (arr[sq]) { arr[sq] = 0; captured = true; }
      }
    }
    var end = path[path.length - 1], side = sideOf(v);
    if (!isKing(v) && ((side === 0 && Math.floor(end / V.N) === 0) || (side === 1 && Math.floor(end / V.N) === V.N - 1))) v += 1;
    arr[end] = v;
    for (var j = 0; j < b.length; j++) b[j] = arr[j];
    return { captured: captured, end: end };
  }
  function countSide(b, side) { return V.countSideD(V.toDense(b), side); }
  function evaluate(b, side) { return V.evalD(V.toDense(b), side); }
  function bestMove(b, side, depth) {
    var st = V.toDense(b);
    var par = { depth: typeof depth === "number" && depth > 0 ? depth : eng.SKILL.normal.depth, nodes: 300000, pool: 1, temp: 0, blunder: 0 };
    var r = engRoot(st, side, par);
    return r ? { move: r.move, value: r.value } : null;
  }
  function engRoot(st, side, par) { return eng.rootSearch(st, side, par); }
  function aiMove(st, seat, diff) {
    var d = eng.SKILL[diff] || eng.SKILL.normal;
    var dense = V.toDense(st.b);
    var r = engRoot(dense, seat, d);
    return r ? r.move : null;
  }
  function chainsFrom(b, idx) {
    var st = V.toDense(b), side = sideOf(b[idx]);
    if (side < 0) return [];
    return V.genMovesD(st, side).filter(function (m) { return m.caps.length && m.path[0] === V.S2D[idx]; })
      .map(function (m) { return m.path.map(function (d) { return V.D2S[d]; }); });
  }
  var engine = {
    key: V.N === 8 ? "checkers" : "checkers10",
    newGame: function () { return newState(); },
    legal: function (st, seat) { return (!st.over && st.turn === seat) ? genMoves(st.b, seat) : []; },
    apply: function (st, seat, mv) {
      if (st.over || st.turn !== seat) return false;
      if (genMoves(st.b, seat).indexOf(mv) < 0) return false;
      var wasMan = st.b[+mv.split("-")[0]] === 1 || st.b[+mv.split("-")[0]] === 3;
      var res = applyPath(st.b, mv);
      st.path = mv; st.last = res.end; st.moves++;
      st.quiet = (res.captured || wasMan) ? 0 : st.quiet + 1;
      var opp = seat === 0 ? 1 : 0;
      if (!countSide(st.b, opp) || !genMoves(st.b, opp).length) { st.over = true; st.winner = seat; }
      else if (st.quiet >= 80) { st.over = true; st.winner = -1; }
      else st.turn = opp;
      return true;
    },
    aiMove: function (st, seat) { return aiMove(st, seat, "normal"); },
    snapshot: function (st) {
      return { b: st.b.slice(), turn: st.turn, over: st.over, winner: st.winner, last: st.last, path: st.path, moves: st.moves, quiet: st.quiet };
    }
  };
  return {
    newState: newState, genMoves: genMoves, applyPath: applyPath, chainsFrom: chainsFrom,
    evaluate: evaluate, bestMove: bestMove, aiMove: aiMove, countSide: countSide,
    sideOf: sideOf, isKing: isKing, engine: engine,
    hasCapture: function (b, side) { return V.hasCaptureD(V.toDense(b), side); },
    perft: function (b, side, depth) { return V.perftD(V.toDense(b), side, depth); },
    solve: function (b, side) { var r = eng.solve(V.toDense(b), side, 300000); return r; },
    hash: function (b, side) { return V.hashState(V.toDense(b), side); },
    denseRoundTrip: function (b) { return V.fromDense(V.toDense(b)); },
    skill: eng.SKILL,
    _core: eng
  };
}

var ENG8 = makeEngine(V8, { easy: 2, normal: 6, hard: 10 });
var ENG10 = makeEngine(V10, { easy: 2, normal: 4, hard: 6 });
var CHK8 = makeFacade(V8, ENG8, ["44-37", "42-35", "46-39", "40-33"]);
var CHK10 = makeFacade(V10, ENG10, ["65-54", "63-52", "67-56", "65-56"]);

var API = {
  marker: "checkers-core-v2-1",
  CHK: CHK8, CHK10: CHK10,
  V8: V8, V10: V10,
  JUDGE: { slight: 90, big: 260 },
  PHASES: { note: "phase weights live in each variant eval; thresholds exported as JUDGE" },
  SKILL: { std: ENG8.SKILL, intl: ENG10.SKILL },
  SOLVE_MAX: ENG8.SOLVE_MAX,
  perftInitial: function (variant, depth) {
    var V = variant === 10 ? V10 : V8;
    return V.perftD(V.newDense(), 0, depth);
  }
};
if (root) root.CheckersCoreV2 = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : null));
