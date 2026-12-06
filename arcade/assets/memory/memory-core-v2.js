/* ===== BN-534: MemoryCoreV2 =====
   Clean-room rebuild of the Memory (concentration) pure logic,
   following the design studied in the BN-534 learning round
   (tile-rebuild-study/memory-01-best-deep.md: Velleman &
   Warrington's optimal strategy and Foerster & Wattenhofer's
   bounds; memory-03-rebuild-spec.md is the build spec).

   The core owns: the seeded deal (mulberry32 + Fisher-Yates,
   no ambient randomness anywhere in this file), the attempt list as
   the canonical record of a game with a pure flip() transition
   and a replay() that reproduces the final state and the lab
   classification (remembered / half / first-sight / forgotten
   misses), the residual afterimage formula (100 * 0.82^ago,
   frozen from BN-392), the daily layout (byte-identical to the
   BN-392 lab's FNV-1a + LCG deal so existing daily seeds do not
   move), an optimal bot, and the exact expected move count
   from the (u, k) state DP:
     u = unseen cards, k = known singletons whose mates are
     among the unseen. From the start-of-turn state (u, k):
       - flip an unseen card: with prob k/u it is the mate of a
         known singleton -> take the pair, state (u-1, k-1);
       - with prob (u-k)/u it is a new symbol; flip a second
         unseen card: mate of the new card (1/(u-1)) -> state
         (u-2, k); mate of a known singleton (k/(u-1)) -> that
         pair is now fully known and is taken next turn (+1
         move), state (u-2, k); a second new symbol
         ((u-k-2)/(u-1)) -> state (u-2, k+2).
   Frozen values (verified against a 20,000-game Monte Carlo of
   the optimal bot in the learning round and in this round's
   gate): E(4)=5.9238, E(6)=9.1625, E(8)=12.3930, E(10)=15.6217,
   E(12)=18.8498 moves; worst case guarantee 2n-1, minimum n.
   Marker: bn534-core-1. */
(function (root) {
"use strict";

var SYMBOLS = ["apple", "lemon", "grapes", "berry", "peach", "cherry", "kiwi", "pine", "fox", "frog", "blossom", "star"];

function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function fnv(str) { var h = 0x811c9dc5; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }

function validPairs(pairs) { return typeof pairs === "number" && Math.floor(pairs) === pairs && pairs >= 1 && pairs <= SYMBOLS.length; }

/* ---------- seeded deal ---------- */
function deal(pairs, seed) {
  if (!validPairs(pairs)) return null;
  var rnd = mulberry32((seed >>> 0) || 1);
  var deck = [];
  SYMBOLS.slice(0, pairs).forEach(function (s) { deck.push(s); deck.push(s); });
  for (var i = deck.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
  return deck;
}

/* ---------- daily layout (BN-392 compatible deal) ---------- */
function dailyLayout(dateStr, pairs) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return { ok: false, reason: "bad-date" };
  var n = (typeof pairs === "number") ? pairs : 12;
  if (!validPairs(n)) return { ok: false, reason: "bad-pairs" };
  var seed = fnv("bn392-daily-" + dateStr);
  var s = seed;
  function rnd() { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }
  var deck = [];
  SYMBOLS.slice(0, n).forEach(function (sym) { deck.push(sym); deck.push(sym); });
  for (var i = deck.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
  return { ok: true, date: dateStr, seed: seed, pairs: n, layout: deck };
}

/* ---------- layout validation ---------- */
function validLayout(l) {
  if (!Array.isArray(l) || !l.length || l.length % 2) return { ok: false, reason: "bad-layout-length" };
  var counts = {};
  for (var i = 0; i < l.length; i++) {
    if (SYMBOLS.indexOf(l[i]) < 0) return { ok: false, reason: "bad-symbol" };
    counts[l[i]] = (counts[l[i]] || 0) + 1;
  }
  var syms = Object.keys(counts);
  for (var j = 0; j < syms.length; j++) if (counts[syms[j]] !== 2) return { ok: false, reason: "bad-pair-count" };
  return { ok: true, pairs: syms.length };
}

/* ---------- pure game state + flip transition ---------- */
function newGame(pairs, seed) {
  var layout = deal(pairs, seed);
  if (!layout) return null;
  return { layout: layout, seed: seed >>> 0, pairs: pairs, matched: layout.map(function () { return false; }),
           first: -1, attempts: [], moves: 0, misses: 0, matchedPairs: 0, cleared: false };
}
function flip(st, idx) {
  if (!st || st.cleared) return { ok: false, reason: "not-playing" };
  if (typeof idx !== "number" || idx < 0 || idx >= st.layout.length || Math.floor(idx) !== idx) return { ok: false, reason: "bad-index" };
  if (st.matched[idx]) return { ok: false, reason: "already-matched" };
  if (st.first === idx) return { ok: false, reason: "already-up" };
  if (st.first < 0) { st.first = idx; return { ok: true, phase: "first", idx: idx, sym: st.layout[idx] }; }
  var a = st.first; st.first = -1;
  st.attempts.push([a, idx]); st.moves++;
  if (st.layout[a] === st.layout[idx]) {
    st.matched[a] = true; st.matched[idx] = true; st.matchedPairs++;
    if (st.matchedPairs >= st.pairs) st.cleared = true;
    return { ok: true, phase: "match", idx: idx, sym: st.layout[idx], moves: st.moves, cleared: st.cleared };
  }
  st.misses++;
  return { ok: true, phase: "miss", idx: idx, sym: st.layout[idx], moves: st.moves, misses: st.misses };
}

/* ---------- replay + lab classification ---------- */
function replay(layout, attempts) {
  var v = validLayout(layout);
  if (!v.ok) return { ok: false, reason: v.reason };
  if (!Array.isArray(attempts)) return { ok: false, reason: "bad-attempts" };
  var mate = {};
  layout.forEach(function (s, i) { layout.forEach(function (s2, j) { if (i !== j && s2 === s) mate[i] = j; }); });
  var seen = {}, matched = {}, pairs = { remembered: [], half: [], firstSight: [] };
  var moves = 0, misses = 0, forgottenMisses = 0, forgottenDetail = [];
  for (var a = 0; a < attempts.length; a++) {
    var at = attempts[a];
    if (!Array.isArray(at) || at.length !== 2 || typeof at[0] !== "number" || typeof at[1] !== "number" ||
        at[0] === at[1] || at[0] < 0 || at[1] < 0 || at[0] >= layout.length || at[1] >= layout.length)
      return { ok: false, reason: "bad-attempt" };
    if (matched[at[0]] || matched[at[1]]) return { ok: false, reason: "already-matched" };
    moves++;
    var seen0 = !!seen[at[0]], seen1 = !!seen[at[1]];
    if (layout[at[0]] === layout[at[1]]) {
      var cat = (seen0 && seen1) ? "remembered" : (seen0 || seen1) ? "half" : "firstSight";
      pairs[cat].push(layout[at[0]]);
      matched[at[0]] = 1; matched[at[1]] = 1;
    } else {
      misses++;
      if (seen[mate[at[0]]]) { forgottenMisses++; forgottenDetail.push({ move: moves, card: at[0], sym: layout[at[0]], mateCard: mate[at[0]] }); }
    }
    seen[at[0]] = 1; seen[at[1]] = 1;
  }
  var done = Object.keys(matched).length === layout.length;
  return { ok: true, moves: moves, misses: misses, forgottenMisses: forgottenMisses, forgottenDetail: forgottenDetail,
           remembered: pairs.remembered, half: pairs.half, firstSight: pairs.firstSight,
           matchedPairs: pairs.remembered.length + pairs.half.length + pairs.firstSight.length,
           totalPairs: layout.length / 2, cleared: done,
           matched: layout.map(function (_, i) { return !!matched[i]; }) };
}

/* ---------- residual afterimage ---------- */
function residualStrength(agoMoves) {
  if (typeof agoMoves !== "number" || agoMoves < 0) return 0;
  return Math.round(100 * Math.pow(0.82, agoMoves));
}
function ghosts(layout, attempts, currentMove) {
  var v = validLayout(layout);
  if (!v.ok) return { ok: false, reason: v.reason };
  if (!Array.isArray(attempts)) return { ok: false, reason: "bad-attempts" };
  var matched = {}, lastSeen = {};
  attempts.forEach(function (at, ix) {
    if (!Array.isArray(at) || at.length !== 2) return;
    lastSeen[at[0]] = ix + 1; lastSeen[at[1]] = ix + 1;
    if (layout[at[0]] === layout[at[1]]) { matched[at[0]] = 1; matched[at[1]] = 1; }
  });
  var cur = (typeof currentMove === "number") ? currentMove : attempts.length;
  var out = [];
  Object.keys(lastSeen).forEach(function (k) {
    var card = +k;
    if (matched[card]) return;
    var ago = cur - lastSeen[k];
    if (ago < 0) return;
    out.push({ card: card, sym: layout[card], lastMove: lastSeen[k], ago: ago, strength: residualStrength(ago) });
  });
  out.sort(function (a, b) { return a.card - b.card; });
  return { ok: true, ghosts: out };
}

/* ---------- optimal bot (Velleman & Warrington strategy) ---------- */
function optimalPlay(layout) {
  var v = validLayout(layout);
  if (!v.ok) return { ok: false, reason: v.reason };
  var st = { layout: layout.slice(), seed: 0, pairs: v.pairs, matched: layout.map(function () { return false; }),
             first: -1, attempts: [], moves: 0, misses: 0, matchedPairs: 0, cleared: false };
  var seenAt = {}; // card -> true once revealed and not yet matched
  function knownPair() {
    var bySym = {};
    Object.keys(seenAt).forEach(function (k) { var c = +k; if (!st.matched[c]) { (bySym[layout[c]] = bySym[layout[c]] || []).push(c); } });
    var syms = Object.keys(bySym);
    for (var i = 0; i < syms.length; i++) if (bySym[syms[i]].length >= 2) return bySym[syms[i]].slice(0, 2);
    return null;
  }
  function firstUnseen() { for (var i = 0; i < layout.length; i++) if (!st.matched[i] && !seenAt[i]) return i; return -1; }
  function mateOf(idx) { for (var i = 0; i < layout.length; i++) if (i !== idx && layout[i] === layout[idx]) return i; return -1; }
  var guard = 0;
  while (!st.cleared && guard++ < 1000) {
    var kp = knownPair();
    if (kp) { flip(st, kp[0]); flip(st, kp[1]); delete seenAt[kp[0]]; delete seenAt[kp[1]]; continue; }
    var a = firstUnseen();
    if (a < 0) break;
    flip(st, a); seenAt[a] = true;
    var m = mateOf(a);
    if (seenAt[m] && !st.matched[m]) { flip(st, m); delete seenAt[a]; delete seenAt[m]; continue; }
    var b = firstUnseen();
    if (b < 0) break;
    flip(st, b); seenAt[b] = true;
    if (st.matched[b]) { delete seenAt[a]; delete seenAt[b]; }
  }
  return { ok: true, moves: st.moves, misses: st.misses, attempts: st.attempts, cleared: st.cleared };
}

/* ---------- exact expectation DP over (u, k) ---------- */
var dpMemo = {};
function expectUK(u, k) {
  if (u <= 0) return 0;
  var key = u + "," + k;
  if (dpMemo[key] !== undefined) return dpMemo[key];
  var total = 1;
  if (k > 0) total += (k / u) * expectUK(u - 1, k - 1);
  if (u - k > 0) {
    var inner = 0;
    inner += (1 / (u - 1)) * expectUK(u - 2, k);
    if (k > 0) inner += (k / (u - 1)) * (1 + expectUK(u - 2, k));
    if (u - k - 2 > 0) inner += ((u - k - 2) / (u - 1)) * expectUK(u - 2, k + 2);
    total += ((u - k) / u) * inner;
  }
  dpMemo[key] = total;
  return total;
}
function expectedMoves(pairs) { if (!validPairs(pairs)) return null; return expectUK(2 * pairs, 0); }
function par(pairs) {
  var e = expectedMoves(pairs);
  if (e === null) return null;
  return { pairs: pairs, expected: e, worst: 2 * pairs - 1, min: pairs };
}
function parBand(pairs, moves) {
  var p = par(pairs);
  if (!p || typeof moves !== "number") return null;
  if (moves <= p.min) return "perfect";
  if (moves <= Math.round(p.expected)) return "below";
  if (moves <= p.worst) return "around";
  return "above";
}

root.MemoryCoreV2 = {
  marker: "bn534-core-1",
  SYMBOLS: SYMBOLS.slice(),
  mulberry32: mulberry32,
  fnv: fnv,
  deal: deal,
  dailyLayout: dailyLayout,
  validLayout: validLayout,
  newGame: newGame,
  flip: flip,
  replay: replay,
  residualStrength: residualStrength,
  ghosts: ghosts,
  optimalPlay: optimalPlay,
  expectedMoves: expectedMoves,
  par: par,
  parBand: parBand
};
})(typeof window !== "undefined" ? window : globalThis);
