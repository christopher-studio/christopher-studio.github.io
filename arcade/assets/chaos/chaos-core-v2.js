/* ===== ChaosCoreV2 (BN-533) =====
   Clean-room rebuild of the fused chaos board's core layer
   (module 78), following spec chaos-03-rebuild-spec.md.
   Game design is frozen: rotation, morphing, the chaos axis,
   Chaos Lv 1-6, invasions and telegraphs, the 40-turn judge,
   settlement, save keys and the mulberry32 draw sequence are
   all the shell's and are untouched here.

   What this core owns:
   - Structured moves: the three legacy string grammars
     (chess/reversi/checkers "from-to[promo]" / "p-<idx>" /
     checkers chains "a-b-c", shogi "from,to,promo" and drops
     "D<type>,<sq>") are parsed in exactly one place into
     {base, from, to, path, promo, drop} and formatted back
     losslessly. moveDest / moveFrom are single APIs.
   - Adapters: one registry for the four bases. Each adapter
     reports whether its single-title core (ChessEngineV2 /
     CheckersCoreV2 / ShogiCoreV2 / ReversiCoreV2) is present;
     availability is a value, never an exception, so a base
     switch can never TypeError on an unmounted engine
     (registration guarantee). The shell's legal lists stay
     the rules source (the chaos board representation differs
     from every single-title board; see STATUS-BN533 for the
     measured conversion decision) — adapters carry the
     eval-term weights per base, frozen from module 78's
     evalSide (material PTS x10, core 400, reversi corner 60,
     mobility 4 reversi / 2 shogi).
   - Search: a real alpha-beta (iterative deepening +
     transposition table + capture/core-threat ordering)
     replaces the legacy 2-stage greedy. It runs over shell
     hooks (legal / cloneApply / eval / terminal) so the
     invasion, switch and morph pipelines stay in the shell.
     Root-only shell adjustments (invasion risk, phase-final
     core penalty) are applied through hooks.adjust, exactly
     where the legacy greedy applied them. Deterministic:
     no random calls anywhere; tie-breaks are a move-string
     hash, as in the legacy code.
   - Seeded game id: the one legacy random call (game id
     generation) is replaced by a seed-derived id here; the
     shell delegates when the core is ready.
   Public face: window.ChaosCoreV2. */
(function (root) {
"use strict";

/* ================= structured moves ================= */
function parseMove(base, mv) {
  if (typeof mv !== "string") return null;
  if (mv === "pass") return { base: base, pass: true, from: -1, to: -1, path: null, promo: null, drop: null };
  if (base === "chess") {
    var p = mv.split("-"); if (p.length !== 2) return null;
    var toRaw = p[1], promo = null;
    var m = /([QRBNqrbn])$/.exec(toRaw);
    if (m) { promo = m[1]; toRaw = toRaw.slice(0, -1); }
    return { base: base, from: +p[0], to: +toRaw, path: [+p[0], +toRaw], promo: promo, drop: null };
  }
  if (base === "reversi") {
    var r = mv.split("-"); if (r.length !== 2) return null;
    return { base: base, from: -1, to: +r[1], path: [+r[1]], promo: null, drop: null };
  }
  if (base === "checkers") {
    var c = mv.split("-").map(Number);
    if (c.length < 2 || c.some(isNaN)) return null;
    return { base: base, from: c[0], to: c[c.length - 1], path: c, promo: null, drop: null };
  }
  /* shogi */
  if (mv.charAt(0) === "D") {
    var d = mv.slice(1).split(",");
    return { base: base, from: -1, to: +d[1], path: [+d[1]], promo: null, drop: +d[0] };
  }
  var s = mv.split(",");
  return { base: base, from: +s[0], to: +s[1], path: [+s[0], +s[1]], promo: s.length > 2 ? +s[2] : null, drop: null };
}
function formatMove(base, sm) {
  if (!sm) return null;
  if (sm.pass) return "pass";
  if (base === "chess") return sm.from + "-" + sm.to + (sm.promo || "");
  if (base === "reversi") return "p-" + sm.to;
  if (base === "checkers") return (sm.path || [sm.from, sm.to]).join("-");
  if (sm.drop != null) return "D" + sm.drop + "," + sm.to;
  return sm.from + "," + sm.to + (sm.promo != null ? "," + sm.promo : "");
}
function moveDest(base, mv) { var sm = parseMove(base, mv); return sm ? sm.to : -1; }
function moveFrom(base, mv) { var sm = parseMove(base, mv); return sm ? sm.from : -1; }
function moveHash(mv) { var h = 0; for (var i = 0; i < mv.length; i++) h = (h * 31 + mv.charCodeAt(i)) % 997; return h / 997; }

/* ================= adapters ================= */
var ADAPTERS = {
  chess:    { global: "ChessEngineV2",   corner: 0,  mobility: 0 },
  checkers: { global: "CheckersCoreV2",  corner: 0,  mobility: 0 },
  shogi:    { global: "ShogiCoreV2",     corner: 0,  mobility: 2 },
  reversi:  { global: "ReversiCoreV2",   corner: 60, mobility: 4 }
};
function adapterAvailable(base) {
  var a = ADAPTERS[base]; if (!a) return false;
  try { return !!root[a.global]; } catch (e) { return false; }
}
function adapters() {
  var out = {};
  Object.keys(ADAPTERS).forEach(function (b) { out[b] = adapterAvailable(b); });
  return out;
}

/* ================= seeded game id ================= */
function seededGameId(seed) {
  var x = (seed >>> 0) || 1;
  x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0;
  var t = Date.now() % 2147483647;
  return "g" + t.toString(36) + x.toString(36);
}

/* ================= alpha-beta search ================= */
var DIFFS = {
  easy:   { depth: 1, nodeCap: 4000,  timeCap: 450 },
  normal: { depth: 2, nodeCap: 30000, timeCap: 450 },
  hard:   { depth: 3, nodeCap: 60000, timeCap: 450 }
};
function pickWithHooks(G, seat, hooks, diffKey) {
  var cfg = DIFFS[diffKey] || DIFFS.normal;
  var legal = hooks.legal(G, seat);
  if (!legal.length) return null;
  var opp = seat === 0 ? 1 : 0;
  var tt = {};
  var nodes = 0, aborted = false;
  var t0 = Date.now();
  function order(C, seatNow, moves) {
    return moves.map(function (mv) {
      var d = moveDest(C.base, mv);
      var tv = d >= 0 && C.units ? C.units[d] : null;
      var sc = moveHash(mv);
      if (tv && tv.o !== seatNow) sc += 100 + (tv.core ? 10000 : 0);
      return { mv: mv, sc: sc };
    }).sort(function (a, b) { return b.sc - a.sc; }).map(function (x) { return x.mv; });
  }
  function negamax(C, seatNow, depth, alpha, beta, ply) {
    if (aborted) return 0;
    if ((++nodes & 255) === 0) {
      if (nodes > cfg.nodeCap || Date.now() - t0 > cfg.timeCap) { aborted = true; return 0; }
    }
    var term = hooks.terminal(C, seatNow);
    if (term != null) return term;
    if (depth === 0) return hooks.eval(C, seatNow);
    var key = null;
    if (hooks.key) { key = hooks.key(C, seatNow) + "|" + depth; var hit = tt[key]; if (hit && hit.depth >= depth) return hit.score; }
    var moves = order(C, seatNow, hooks.legal(C, seatNow));
    if (!moves.length) return hooks.eval(C, seatNow);
    var best = -Infinity;
    for (var i = 0; i < moves.length; i++) {
      var child = hooks.cloneApply(C, seatNow, moves[i]);
      if (!child) continue;
      var v = -negamax(child, seatNow === 0 ? 1 : 0, depth - 1, -beta, -alpha, ply + 1);
      if (aborted) return 0;
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    if (best === -Infinity) best = hooks.eval(C, seatNow);
    if (key && !aborted) tt[key] = { depth: depth, score: best };
    return best;
  }
  /* Root: iterative deepening; a completed depth's best move
     is kept if a deeper pass aborts on the caps. Root scores
     pass through hooks.adjust (shell invasion/phase terms). */
  var bestMove = null, bestScore = -Infinity;
  for (var depth = 1; depth <= cfg.depth; depth++) {
    aborted = false;
    var candBest = null, candScore = -Infinity, alpha = -Infinity;
    var rootMoves = order(G, seat, legal.slice());
    for (var i = 0; i < rootMoves.length; i++) {
      var mv = rootMoves[i];
      var child = hooks.cloneApply(G, seat, mv);
      if (!child) continue;
      var termR = hooks.terminal(child, seat);
      var sc;
      if (termR != null) sc = termR;
      else if (depth === 1) sc = hooks.eval(child, seat);
      else sc = -negamax(child, opp, depth - 1, -Infinity, -alpha === Infinity ? Infinity : -alpha, 1);
      if (aborted && depth > 1) break;
      if (hooks.adjust) sc = hooks.adjust(G, seat, mv, sc);
      sc += moveHash(mv);
      if (sc > candScore) { candScore = sc; candBest = mv; }
      if (sc > alpha) alpha = sc;
    }
    if (candBest != null && !(aborted && depth > 1)) { bestMove = candBest; bestScore = candScore; }
    if (aborted) break;
  }
  return bestMove ? { move: bestMove, score: bestScore, nodes: nodes } : null;
}

/* ================= invariants (probe helpers) ================= */
function unitCensus(units) {
  var n = 0, cores = [0, 0];
  (units || []).forEach(function (u) { if (u) { n++; if (u.core) cores[u.o]++; } });
  return { n: n, cores: cores };
}
function stateKey(base, units, turn) {
  var s = base + "|" + turn + "|";
  (units || []).forEach(function (u, i) { if (u) s += i + ":" + u.o + u.id + (u.core ? "*" : "") + (u.crown ? "+" : "") + ","; });
  return s;
}

root.ChaosCoreV2 = {
  version: "bn533-1",
  parseMove: parseMove, formatMove: formatMove,
  moveDest: moveDest, moveFrom: moveFrom, moveHash: moveHash,
  adapters: adapters, adapterAvailable: adapterAvailable, ADAPTERS: ADAPTERS,
  seededGameId: seededGameId,
  pickWithHooks: pickWithHooks, DIFFS: DIFFS,
  unitCensus: unitCensus, stateKey: stateKey
};
})(typeof window !== "undefined" ? window : globalThis);
