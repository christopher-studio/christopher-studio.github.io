/* ===== BackgammonCoreV2 (BN-588) =====
   Pure logic core for Backgammon, rebuilt from the BN-588
   spec (backgammon-03-rebuild-spec.md). No DOM, no
   storage, no coins, and NO randomness of its own except
   through injected rng streams: dice take a next()
   function, and the seeded helpers below are the
   ARCADE_RNG family (module 03) verbatim, used by the
   fixed vectors / selfTest and by deterministic sims.

   FROZEN (spec section 3 -- rules, points and settlement
   never change):
   - the standard 24-point board and opening setup
     (pip counts 167 / 167, 30 checkers in total);
   - movement direction, hitting a blot, the bar
     (re-entry before anything else moves), doubles
     move four times, bearing off with the exact /
     farthest-checker rule;
   - NO doubling cube, NO opening roll (the player
     always moves first), NO gammon / backgammon
     distinction (win or lose only);
   - settlement stays shell-side (module 26 earn
     "backgammonWin", 30 coins, player win only, once
     per game, key backgammon:<unique>) and the record
     key arcade-backgammon-v1 {wins, plays};
   - the public face window.__backgammon (enter /
     debug / start / roll / legalMoves / move /
     autoGame -- legalMoves stays for compatibility
     and delegates here) and the BN-506 dice faces.

   What the rebuild changes (spec sections 1-2, with
   the section-4 inventory settled in STATUS-BN588):
   - the pure logic lives in exactly ONE canonical
     place: this core. The shell (module 126
     backgammon section) delegates legalMoves and the
     live CPU turn here when the core is ready; its own
     copies stay verbatim as fallback (legacySingle /
     legacyMoveScore / legacySequence below are that
     same legacy policy, kept as the fixed-vector
     yardstick and the strength baseline).
   - legalPlays enumerates COMPLETE turns (both dice,
     both orders; four moves on doubles), deduplicated
     by resulting position, and applies the official
     dice-use obligation as the named filter
     applyObligation: when a play using both dice
     exists only those plays are legal; otherwise the
     plays using the most dice; and when only one die
     can be used, only the larger die (spec 4-1:
     ENABLED -- it is the soundness of the legal-move
     set, an engine-quality matter, and touches no
     number in the frozen list). The filter is a
     separate function so the unfiltered set stays
     inspectable.
   - the CPU thinks in whole turns: every legal play's
     resulting position is scored by evaluate(), which
     classifies the position (contact / race / bearoff)
     in the gnubg manner and uses human-readable
     weights (WEIGHTS below, a public table settled by
     seeded self-play against the legacy greedy policy,
     STATUS-BN588). The bearoff branch uses an exact
     solo bearoff DP (expected remaining rolls) for
     positions whose side to bear off has at most
     DP_MAX_CHECKERS checkers left, all in the home
     board; outside that range it falls back to the
     race evaluation (spec 4-2).
   - difficulty stays a single strength (1-ply full
     evaluation, no noise): no new selection UI is
     added (spec 4-3).
   - all dice come through ARCADE_RNG: a pinned seed
     uses createRng(seed), normal play uses the
     gameRng("backgammon") stream in the shell; the
     in-section mulberry and its clock seed
     (the clock-derived seed, % 100000 + 3580) are retired. The seed
     is exposed on the debug face only and is never
     saved (spec 4-4); the core API keeps a seed
     argument as the extension point.
   - the assist module 109 tips stay static text and
     are NOT connected to evaluate() (spec 4-5).
   Marker: bn588-core-1. */
(function () {
"use strict";

/* ---- ARCADE_RNG family (module 03), verbatim ---- */
function hashSeed(a, b) {
  var h = 0x811c9dc5 ^ 0;
  var s = String(a) + "::" + String(b);
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 16; h = Math.imul(h, 0x21f0aaad);
  h ^= h >>> 15; h = Math.imul(h, 0x735a2d97);
  h ^= h >>> 15;
  return h >>> 0;
}
function toUint32(seed) {
  if (typeof seed === "number" && isFinite(seed)) return seed >>> 0;
  return hashSeed(seed, "seed");
}
function createRng(seed) {
  var a = toUint32(seed);
  function rng() {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  rng.int = function (n) { return Math.floor(rng() * n); };
  rng.range = function (lo, hi) { return lo + rng() * (hi - lo); };
  rng.pick = function (arr) { return arr[Math.floor(rng() * arr.length)]; };
  rng.shuffle = function (arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = out[i]; out[i] = out[j]; out[j] = t; }
    return out;
  };
  rng.chance = function (p) { return rng() < p; };
  rng.state = function () { return a >>> 0; };
  return rng;
}

/* ---- board primitives (state = {pts, barP, barC, offP, offC};
        pts is the signed 24-array, + player / - cpu) ---- */
function setupPts() {
  var pts = []; for (var i = 0; i < 24; i++) pts.push(0);
  pts[23] = 2; pts[12] = 5; pts[7] = 3; pts[5] = 5;
  pts[0] = -2; pts[11] = -5; pts[16] = -3; pts[18] = -5;
  return pts;
}
function setup() { return { pts: setupPts(), barP: 0, barC: 0, offP: 0, offC: 0 }; }
function cloneState(S) {
  return { pts: S.pts.slice(), barP: S.barP, barC: S.barC, offP: S.offP, offC: S.offC };
}
function own(v, side) { return side === "p" ? v > 0 : v < 0; }
function cnt(v, side) { return side === "p" ? Math.max(0, v) : Math.max(0, -v); }
function opp(side) { return side === "p" ? "c" : "p"; }
function barOf(S, side) { return side === "p" ? S.barP : S.barC; }
function offOf(S, side) { return side === "p" ? S.offP : S.offC; }
function canLand(S, idx, side) {
  if (idx < 0 || idx > 23) return false;
  var v = S.pts[idx];
  return v === 0 || own(v, side) || cnt(v, opp(side)) === 1;
}
function allHome(S, side) {
  var i;
  if (side === "p") { if (S.barP > 0) return false; for (i = 6; i < 24; i++) if (S.pts[i] > 0) return false; return true; }
  if (S.barC > 0) return false; for (i = 0; i < 18; i++) if (S.pts[i] < 0) return false; return true;
}
function pipCount(S, side) {
  var n = 0, i, v;
  for (i = 0; i < 24; i++) {
    v = S.pts[i];
    if (side === "p") { if (v > 0) n += v * (i + 1); }
    else if (v < 0) n += (-v) * (24 - i);
  }
  n += barOf(S, side) * 25;
  return n;
}
function totalCheckers(S) {
  var n = S.barP + S.barC + S.offP + S.offC;
  for (var i = 0; i < 24; i++) n += Math.abs(S.pts[i]);
  return n;
}

/* ---- single-die moves: the legacy generation rule, verbatim in
        behaviour, lifted onto an explicit state ---- */
function singleMoves(S, side, dice) {
  var out = [], seen = {};
  var vals = [];
  dice.forEach(function (d) { if (vals.indexOf(d) < 0) vals.push(d); });
  var bar = barOf(S, side);
  vals.forEach(function (d) {
    if (bar > 0) {
      var entry = side === "p" ? 24 - d : d - 1;
      if (canLand(S, entry, side)) out.push({ from: -1, to: entry, die: d });
      return;
    }
    for (var i = 0; i < 24; i++) {
      if (!own(S.pts[i], side)) continue;
      var dest = side === "p" ? i - d : i + d;
      if (dest >= 0 && dest <= 23) { if (canLand(S, dest, side)) out.push({ from: i, to: dest, die: d }); }
      else if (allHome(S, side)) {
        var need = side === "p" ? i + 1 : 24 - i;
        if (d === need) out.push({ from: i, to: -2, die: d });
        else if (d > need) {
          var higher = false, h;
          if (side === "p") { for (h = i + 1; h <= 5; h++) if (S.pts[h] > 0) higher = true; }
          else { for (h = 18; h < i; h++) if (S.pts[h] < 0) higher = true; }
          if (!higher) out.push({ from: i, to: -2, die: d });
        }
      }
    }
  });
  return out.filter(function (m) { var k = m.from + ":" + m.to + ":" + m.die; if (seen[k]) return false; seen[k] = true; return true; });
}
function applyMovePure(S, m, side) {
  var N = cloneState(S);
  if (m.from === -1) { if (side === "p") N.barP--; else N.barC--; }
  else N.pts[m.from] += side === "p" ? -1 : 1;
  if (m.to === -2) { if (side === "p") N.offP++; else N.offC++; }
  else {
    var v = N.pts[m.to];
    if (v !== 0 && !own(v, side) && cnt(v, opp(side)) === 1) {
      if (side === "p") N.barC++; else N.barP++;
      N.pts[m.to] = 0;
    }
    N.pts[m.to] += side === "p" ? 1 : -1;
  }
  return N;
}
function stateKey(S) {
  return S.pts.join(",") + "|" + S.barP + "," + S.barC + "," + S.offP + "," + S.offC;
}

/* ---- complete-turn enumeration + the dice-use obligation ---- */
function expandPlays(S, side, diceSeq) {
  var plays = [{ state: S, moves: [], used: [] }];
  for (var k = 0; k < diceSeq.length; k++) {
    var d = diceSeq[k], next = [];
    for (var j = 0; j < plays.length; j++) {
      var ms = singleMoves(plays[j].state, side, [d]);
      if (!ms.length) next.push(plays[j]);
      else for (var q = 0; q < ms.length; q++) next.push({
        state: applyMovePure(plays[j].state, ms[q], side),
        moves: plays[j].moves.concat([ms[q]]),
        used: plays[j].used.concat([d])
      });
    }
    plays = next;
  }
  return plays;
}
function applyObligation(plays, roll) {
  if (!plays.length) return plays;
  var maxUsed = 0, i;
  for (i = 0; i < plays.length; i++) if (plays[i].used.length > maxUsed) maxUsed = plays[i].used.length;
  var out = plays.filter(function (p) { return p.used.length === maxUsed; });
  if (maxUsed === 1 && roll[0] !== roll[1]) {
    var big = Math.max(roll[0], roll[1]);
    var withBig = out.filter(function (p) { return p.used[0] === big; });
    if (withBig.length) out = withBig;
  }
  return out;
}
function legalPlays(S, side, roll, opts) {
  var seqs;
  if (roll[0] === roll[1]) seqs = [[roll[0], roll[0], roll[0], roll[0]]];
  else seqs = [[roll[0], roll[1]], [roll[1], roll[0]]];
  var all = [], seen = {}, i, j;
  for (i = 0; i < seqs.length; i++) {
    var ps = expandPlays(S, side, seqs[i]);
    for (j = 0; j < ps.length; j++) {
      var k = stateKey(ps[j].state);
      if (!seen[k] || ps[j].moves.length > seen[k].moves.length) seen[k] = ps[j];
    }
  }
  all = Object.keys(seen).map(function (k) { return seen[k]; });
  if (opts && opts.noObligation) return all;
  return applyObligation(all, roll);
}
/* Is the move sequence `prefix` the start of some obligation-legal
   complete play from (S, roll)? The shell uses this to validate the
   player's taps against the obligation without re-teaching the UI. */
function playsPrefixOk(S, side, roll, prefix) {
  var plays = legalPlays(S, side, roll), i, j;
  for (i = 0; i < plays.length; i++) {
    var ms = plays[i].moves;
    if (ms.length < prefix.length) continue;
    var okAll = true;
    for (j = 0; j < prefix.length; j++) {
      if (ms[j].from !== prefix[j].from || ms[j].to !== prefix[j].to || ms[j].die !== prefix[j].die) { okAll = false; break; }
    }
    if (okAll) return true;
  }
  return false;
}

/* ---- position classification + evaluation ---- */
function hasContact(S) {
  var minP = 99, maxC = -1, i;
  for (i = 0; i < 24; i++) {
    if (S.pts[i] > 0 && i < minP) minP = i;
    if (S.pts[i] < 0 && i > maxC) maxC = i;
  }
  if (S.barP > 0) minP = -1;
  if (S.barC > 0) maxC = 24;
  return minP < maxC;
}
function classify(S) {
  if (allHome(S, "p") && allHome(S, "c") && S.barP === 0 && S.barC === 0) return "bearoff";
  return hasContact(S) ? "contact" : "race";
}
/* hitting chances against one blot: the number of dice outcomes
   (of 36) with which the opponent, moving toward the blot, can hit
   it directly from a checker exactly d points behind it. */
function hitChance(S, blotIdx, blotSide) {
  var os = opp(blotSide), hits = 0, d, from;
  var direct = [0, 11, 12, 14, 15, 15, 11];
  for (d = 1; d <= 6; d++) {
    from = blotSide === "p" ? blotIdx + d : blotIdx - d;
    if (from < 0 || from > 23) continue;
    if (cnt(S.pts[from], os) > 0) hits = Math.max(hits, direct[d]);
  }
  if (barOf(S, os) > 0) {
    var entryDist = blotSide === "p" ? 24 - blotIdx : blotIdx + 1;
    if (entryDist >= 1 && entryDist <= 6) hits = Math.max(hits, direct[entryDist]);
  }
  return hits / 36;
}
var WEIGHTS = {
  pip: 3.0,          /* per pip of pip-count difference */
  off: 14.0,         /* per checker borne off */
  barOwn: -30.0,     /* per own checker on the bar */
  barOpp: 24.0,      /* per opponent checker on the bar */
  blotOwn: -2.6,     /* per unit of own blot hit probability */
  blotOpp: 1.6,      /* per unit of opponent blot hit probability */
  made: 4.0,         /* per made point (2+ checkers) */
  homeMade: 5.0,     /* extra per made point in the own home board */
  anchor: 10.0,      /* per made point held in the opponent home board */
  prime: 6.0,        /* per point of the longest prime beyond 2 */
  racePip: 4.5,      /* race positions: pip weight instead of pip */
  bearoffRoll: 22.0  /* per roll of bearoff expectation advantage */
};
function sideFeatures(S, side) {
  var os = opp(side), f = { made: 0, homeMade: 0, anchor: 0, prime: 0, blotRisk: 0 };
  var run = 0, i, v, c;
  var homeLo = side === "p" ? 0 : 18, homeHi = side === "p" ? 5 : 23;
  var oppHomeLo = side === "p" ? 18 : 0, oppHomeHi = side === "p" ? 23 : 5;
  for (i = 0; i < 24; i++) {
    v = S.pts[i]; c = cnt(v, side);
    if (c >= 2) {
      f.made++;
      if (i >= homeLo && i <= homeHi) f.homeMade++;
      if (i >= oppHomeLo && i <= oppHomeHi) f.anchor++;
      run++;
      if (run > f.prime) f.prime = run;
    } else run = 0;
    if (c === 1) f.blotRisk += hitChance(S, i, side);
  }
  return f;
}
/* ---- exact solo bearoff DP (expected remaining rolls) ---- */
var DP_MAX_CHECKERS = 10;
var dpMemo = {};
function bearoffExpect(S, side) {
  var remaining = 15 - offOf(S, side);
  if (remaining <= 0) return 0;
  if (remaining > DP_MAX_CHECKERS || !allHome(S, side)) return null;
  var key = side + ":" + S.pts.join(",") + ":" + offOf(S, side);
  if (dpMemo[key] != null) return dpMemo[key];
  dpMemo[key] = 0; /* cycle guard; bearoff strictly reduces pips, so no real cycle */
  var total = 0, outcomes = 0, a, b;
  for (a = 1; a <= 6; a++) for (b = a; b <= 6; b++) {
    var w = a === b ? 1 : 2;
    var plays = legalPlays(S, side, [a, b]);
    var best = Infinity;
    for (var j = 0; j < plays.length; j++) {
      var e = bearoffExpect(plays[j].state, side);
      if (e != null && e < best) best = e;
    }
    if (best === Infinity) best = 0;
    total += w * best; outcomes += w;
  }
  var val = 1 + total / outcomes;
  dpMemo[key] = val;
  return val;
}
function evaluate(S, side) {
  var os = opp(side);
  if (offOf(S, side) >= 15) return 100000;
  if (offOf(S, os) >= 15) return -100000;
  var cls = classify(S);
  var myPips = pipCount(S, side), opPips = pipCount(S, os);
  var score;
  if (cls === "race") {
    score = (opPips - myPips) * WEIGHTS.racePip
      + (offOf(S, side) - offOf(S, os)) * WEIGHTS.off;
    return score;
  }
  if (cls === "bearoff") {
    var eMine = bearoffExpect(S, side), eOpp = bearoffExpect(S, os);
    if (eMine != null && eOpp != null) {
      return (eOpp - eMine) * WEIGHTS.bearoffRoll
        + (offOf(S, side) - offOf(S, os)) * WEIGHTS.off
        + (opPips - myPips) * 1.0;
    }
    score = (opPips - myPips) * WEIGHTS.racePip
      + (offOf(S, side) - offOf(S, os)) * WEIGHTS.off;
    return score;
  }
  var fm = sideFeatures(S, side), fo = sideFeatures(S, os);
  score = (opPips - myPips) * WEIGHTS.pip
    + (offOf(S, side) - offOf(S, os)) * WEIGHTS.off
    + barOf(S, side) * WEIGHTS.barOwn + barOf(S, os) * WEIGHTS.barOpp
    + fm.blotRisk * WEIGHTS.blotOwn * 10 + fo.blotRisk * WEIGHTS.blotOpp * 10
    + (fm.made - fo.made) * WEIGHTS.made
    + (fm.homeMade - fo.homeMade) * WEIGHTS.homeMade
    + (fm.anchor - fo.anchor) * WEIGHTS.anchor
    + (Math.max(0, fm.prime - 2) - Math.max(0, fo.prime - 2)) * WEIGHTS.prime;
  return score;
}
function choosePlay(S, side, roll) {
  var plays = legalPlays(S, side, roll);
  if (!plays.length) return null;
  var best = null, bestScore = -Infinity;
  for (var i = 0; i < plays.length; i++) {
    var sc = evaluate(plays[i].state, side);
    if (sc > bestScore) { bestScore = sc; best = plays[i]; }
  }
  return best;
}

/* ---- the legacy greedy policy, verbatim in behaviour (the
        fixed-vector yardstick + the strength baseline) ---- */
function legacyMoveScore(S, m, side) {
  var s = m.die;
  if (m.to === -2) s += 100;
  if (m.from === -1) s += 40;
  if (m.to >= 0) {
    var v = S.pts[m.to];
    if (v !== 0 && !own(v, side)) s += 50;
    if (cnt(v, side) === 1) s += 20;
  }
  if (m.from >= 0 && cnt(S.pts[m.from], side) === 2) s -= 8;
  return s;
}
function legacySequence(S0, side, dice) {
  var S = cloneState(S0), left = dice.slice(), moves = [];
  var guard = 0;
  while (left.length && guard++ < 6) {
    var ms = singleMoves(S, side, left);
    if (!ms.length) break;
    ms.sort(function (x, y) { return legacyMoveScore(S, y, side) - legacyMoveScore(S, x, side); });
    var m = ms[0];
    S = applyMovePure(S, m, side);
    moves.push(m);
    var di = left.indexOf(m.die);
    if (di >= 0) left.splice(di, 1);
    if (offOf(S, side) >= 15) break;
  }
  return { state: S, moves: moves, used: dice.slice(0, moves.length) };
}

/* ---- deterministic simulation (policies: "v2" / "legacy") ---- */
function rollPair(rng) { return [1 + Math.floor(rng() * 6), 1 + Math.floor(rng() * 6)]; }
function simGame(seed, polP, polC) {
  var rng = createRng(seed);
  var S = setup(), turn = "p", turns = 0;
  while (offOf(S, "p") < 15 && offOf(S, "c") < 15 && turns < 800) {
    var roll = rollPair(rng);
    var pol = turn === "p" ? polP : polC;
    var play = pol === "v2" ? choosePlay(S, turn, roll) : legacySequence(S, turn, roll[0] === roll[1] ? [roll[0], roll[0], roll[0], roll[0]] : roll.slice());
    if (play) S = play.state;
    turn = opp(turn);
    turns++;
  }
  var winner = offOf(S, "p") >= 15 ? "p" : offOf(S, "c") >= 15 ? "c" : "";
  return { winner: winner, offP: S.offP, offC: S.offC, turns: turns, over: !!winner };
}
/* The shell autoGame yardstick: legacy vs legacy on the core dice
   stream (createRng(seed) pairs). Values are re-measured at BN-588
   implementation time (the spec allows the values to change with
   the ARCADE_RNG route; the FORM is fixed). */
function autoGame(seed) { return simGame(seed, "legacy", "legacy"); }
function diceVector(seed, n) {
  var rng = createRng(seed), out = [];
  for (var i = 0; i < (n || 10); i++) { var r = rollPair(rng); out.push(r[0] * 10 + r[1]); }
  return out;
}
function openingCounts() {
  var counts = {}, total = 0, a, b;
  for (a = 1; a <= 6; a++) for (b = a; b <= 6; b++) {
    var key = a * 10 + b;
    var n = singleMoves(setup(), "p", [a, b]).length;
    counts[key] = n; total += n;
  }
  return { counts: counts, total: total };
}
function openingPlays() {
  var out = {}, a, b;
  for (a = 1; a <= 6; a++) for (b = a; b <= 6; b++) {
    var raw = legalPlays(setup(), "p", [a, b], { noObligation: true });
    var legal = legalPlays(setup(), "p", [a, b]);
    out[a * 10 + b] = { rawStates: raw.length, legalStates: legal.length };
  }
  return out;
}
function fixedVector() {
  return {
    setup: setupPts(),
    pips: { p: pipCount(setup(), "p"), c: pipCount(setup(), "c") },
    total: totalCheckers(setup()),
    opening: openingCounts(),
    openingPlays: openingPlays(),
    dice1: diceVector(1), dice42: diceVector(42), dice588: diceVector(588),
    auto1: autoGame(1), auto42: autoGame(42), auto588: autoGame(588), autoBig: autoGame(20261206)
  };
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var S0 = setup();
  t("setup pips 167/167 and 30 checkers", pipCount(S0, "p") === 167 && pipCount(S0, "c") === 167 && totalCheckers(S0) === 30);
  var oc = openingCounts();
  t("opening single-move counts total 120", oc.total === 120 && oc.counts[11] === 3 && oc.counts[26] === 7 && oc.counts[66] === 3);
  var op = openingPlays();
  t("opening complete-turn enumeration (11: 42 raw states)", op[11].rawStates === 42);
  t("dice vectors are stable across calls", JSON.stringify(diceVector(42)) === JSON.stringify(diceVector(42)));
  var hit = setup(); hit.pts = setupPts(); hit.pts[10] = 1; hit.pts[23] = 1; hit.pts[7] = -1; hit.pts[0] = -1;
  var hm = singleMoves(hit, "p", [3]).filter(function (m) { return m.from === 10 && m.to === 7; });
  var afterHit = hm.length ? applyMovePure(hit, hm[0], "p") : null;
  t("hit sends the blot to the bar", !!afterHit && afterHit.barC === 1 && afterHit.pts[7] === 1);
  var bar = setup(); bar.pts = setupPts(); bar.barP = 1; bar.pts[23] = -2; bar.pts[18] = 0;
  var entries = singleMoves(bar, "p", [1, 6]);
  t("bar re-entry only where not blocked (idx23 closed, idx18 only)", entries.length === 1 && entries[0].from === -1 && entries[0].to === 18 && entries[0].die === 6);
  var bo = setup(); bo.pts = [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; bo.offP = 14;
  var boMoves = singleMoves(bo, "p", [2, 6]);
  t("bearoff choices (exact move or oversize from the farthest)", boMoves.length === 2);
  var gap = setup(); gap.pts = [0, 0, 0, 0, 0, 0, 0, -2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  var gapPlays = legalPlays(gap, "p", [2, 3]);
  t("dice-use obligation: only the larger die survives when one die must be wasted", gapPlays.length >= 1 && gapPlays.every(function (p) { return p.used.length === 1 && p.used[0] === 3; }));
  var cons = true;
  for (var s = 0; s < 30 && cons; s++) {
    var g = simGame(s, "v2", "legacy");
    if (!g.over) cons = false;
  }
  t("seeded sims terminate inside the guard", cons);
  var det1 = JSON.stringify(autoGame(42)), det2 = JSON.stringify(autoGame(42));
  t("autoGame determinism (seed 42 twice identical)", det1 === det2);
  var prop = true;
  for (var s2 = 0; s2 < 20 && prop; s2++) {
    var rng = createRng(588000 + s2);
    var S = setup(), turn = "p", guard = 0;
    while (offOf(S, "p") < 15 && offOf(S, "c") < 15 && guard++ < 800) {
      var roll = rollPair(rng);
      var plays = legalPlays(S, turn, roll);
      for (var q = 0; q < plays.length; q++) if (totalCheckers(plays[q].state) !== 30) { prop = false; break; }
      if (!prop) break;
      var chosen = choosePlay(S, turn, roll);
      if (chosen) S = chosen.state;
      turn = opp(turn);
    }
  }
  t("checker conservation across every enumerated play (20 seeded games)", prop);
  var be = setup(); be.pts = [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, -1, -1, -1, -1, -1]; be.offP = 9; be.offC = 9;
  var beVal = bearoffExpect(be, "p");
  t("bearoff DP returns a finite expectation inside its range", beVal != null && isFinite(beVal) && beVal > 0);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}

window.BackgammonCoreV2 = {
  marker: "bn588-core-1",
  WEIGHTS: WEIGHTS,
  DP_MAX_CHECKERS: DP_MAX_CHECKERS,
  hashSeed: hashSeed, createRng: createRng,
  setup: setup, setupPts: setupPts, cloneState: cloneState,
  pipCount: pipCount, totalCheckers: totalCheckers, allHome: allHome,
  singleMoves: singleMoves, applyMovePure: applyMovePure,
  legalPlays: legalPlays, applyObligation: applyObligation, playsPrefixOk: playsPrefixOk,
  classify: classify, evaluate: evaluate, choosePlay: choosePlay,
  bearoffExpect: bearoffExpect,
  legacySequence: legacySequence, legacyMoveScore: legacyMoveScore,
  simGame: simGame, autoGame: autoGame, diceVector: diceVector,
  openingCounts: openingCounts, openingPlays: openingPlays,
  fixedVector: fixedVector, selfTest: selfTest
};
})();
