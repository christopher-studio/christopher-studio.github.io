/* DominoCoreV2 — BN-589. Pure domino core (draw game, double-six).
   No DOM, no storage, no coins, no platform randomness or clocks:
   every random source is an injected rng function (the shell passes
   ARCADE_RNG createRng / gameRng streams, which are mulberry32-family,
   so the pinned-seed fixed vectors of the legacy section logic are
   reproduced exactly). Marker: bn589-core-1. */
(function (global) {
"use strict";
function createRng(seed) { var a = seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffled(n, rnd) { var a = []; for (var i = 0; i < n; i++) a.push(i); for (var i = n - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function allTiles() { var tiles = []; for (var a = 0; a <= 6; a++) for (var b = a; b <= 6; b++) tiles.push([a, b]); return tiles; }
function cloneTile(t) { return [t[0], t[1]]; }
function cloneState(S) {
  if (!S) return null;
  return { pHand: S.pHand.map(cloneTile), cHand: S.cHand.map(cloneTile), stock: S.stock.map(cloneTile),
    table: S.table.map(cloneTile), turn: S.turn, passes: S.passes, over: S.over, winner: S.winner, score: S.score,
    missingP: (S.missingP || []).slice(), missingC: (S.missingC || []).slice(),
    log: (S.log || []).map(function (e) { return { side: e.side, tile: cloneTile(e.tile), end: e.end }; }) };
}
function endsOf(S) { if (!S.table.length) return null; return { l: S.table[0][0], r: S.table[S.table.length - 1][1] }; }
function pips(hand) { return hand.reduce(function (s, t) { return s + t[0] + t[1]; }, 0); }
function handOf(S, side) { return side === "p" ? S.pHand : S.cHand; }
function newGame(rng) {
  var tiles = allTiles();
  var order = shuffled(28, rng);
  var deck = order.map(function (i) { return tiles[i]; });
  return { pHand: deck.slice(0, 7), cHand: deck.slice(7, 14), stock: deck.slice(14), table: [],
    turn: "p", passes: 0, over: false, winner: "", score: 0, missingP: [], missingC: [], log: [] };
}
function playsFor(S, side) {
  var hand = handOf(S, side), e = endsOf(S), out = [];
  hand.forEach(function (t, i) {
    if (!e) { out.push({ idx: i, end: "r" }); return; }
    if (t[0] === e.l || t[1] === e.l) out.push({ idx: i, end: "l" });
    if (t[0] === e.r || t[1] === e.r) out.push({ idx: i, end: "r" });
  });
  return out;
}
function evaluateEnd(S) {
  var pp = pips(S.pHand), cp = pips(S.cHand);
  return pp < cp ? "p" : cp < pp ? "c" : "draw";
}
function finishInPlace(S, winner) {
  S.over = true; S.winner = winner;
  S.score = winner === "p" ? pips(S.cHand) : winner === "c" ? pips(S.pHand) : 0;
}
function applyPlay(S0, side, idx, end) {
  var S = cloneState(S0);
  var hand = handOf(S, side);
  var t = hand.splice(idx, 1)[0];
  var e = endsOf(S);
  if (!e) S.table.push(t);
  else if (end === "l") S.table.unshift(t[1] === e.l ? t : [t[1], t[0]]);
  else S.table.push(t[0] === e.r ? t : [t[1], t[0]]);
  S.passes = 0;
  S.log.push({ side: side, tile: t, end: e ? end : "r" });
  if (!hand.length) { finishInPlace(S, side); return S; }
  S.turn = side === "p" ? "c" : "p";
  return S;
}
function applyDraw(S0, side) {
  var S = cloneState(S0);
  if (!S.stock.length) return S;
  handOf(S, side).push(S.stock.pop());
  return S;
}
function applyPass(S0, side) {
  var S = cloneState(S0);
  /* Strong pass evidence only (spec section 4-4): a pass can only
     happen once the stock is empty, and it proves the passer holds
     no tile touching either open end at this moment. */
  var e = endsOf(S);
  if (e) {
    var miss = side === "p" ? S.missingP : S.missingC;
    [e.l, e.r].forEach(function (n) { if (miss.indexOf(n) < 0) miss.push(n); });
  }
  S.passes++;
  if (S.passes >= 2) { finishInPlace(S, evaluateEnd(S)); return S; }
  S.turn = side === "p" ? "c" : "p";
  return S;
}
/* Layer 1: the legacy greedy, verbatim in behaviour — among the
   legal plays, the tile with the largest pip sum; ties keep the
   playsFor generation order (left end first). Kept as the strength
   yardstick and the fixed-vector policy. */
function greedyPick(S, side) {
  var hand = handOf(S, side);
  var plays = playsFor(S, side);
  if (!plays.length) return null;
  var best = plays[0], bs = hand[best.idx][0] + hand[best.idx][1];
  for (var i = 1; i < plays.length; i++) { var s = hand[plays[i].idx][0] + hand[plays[i].idx][1]; if (s > bs) { bs = s; best = plays[i]; } }
  return best;
}
/* Public-information helpers for layer 2. "Seen" = tiles on the
   table plus the AI's own hand; the opponent's hand and the stock
   contents are never read (information-boundary property test). */
function seenTiles(S, side) {
  var seen = {};
  S.table.forEach(function (t) { seen[Math.min(t[0], t[1]) + "-" + Math.max(t[0], t[1])] = true; });
  handOf(S, side).forEach(function (t) { seen[Math.min(t[0], t[1]) + "-" + Math.max(t[0], t[1])] = true; });
  return seen;
}
function unseenWith(S, side, n) {
  var seen = seenTiles(S, side), c = 0;
  for (var b = 0; b <= 6; b++) { var t = [Math.min(n, b), Math.max(n, b)]; if (!seen[t[0] + "-" + t[1]]) c++; }
  return c;
}
/* Layer 2 weights, tuned by self-play against layer 1 over the
   fixed seed set 589000..589499 with this layer playing second
   (the harder seat): see STATUS-BN589. Frozen after tuning. */
var WEIGHTS = { shed: 1.0, mobility: 0.9, passBlock: 2.2, unseen: 1.2, keepDouble: 0.0 };
function scorePlay(S, side, play, W) {
  var hand = handOf(S, side);
  var tile = hand[play.idx];
  var after = applyPlay(S, side, play.idx, play.end);
  if (after.over) return 10000 + (tile[0] + tile[1]);
  var e2 = endsOf(after);
  var sc = W.shed * (tile[0] + tile[1]);
  /* mobility: how many of my remaining tiles still touch an end */
  var cover = 0;
  handOf(after, side).forEach(function (t) { if (t[0] === e2.l || t[1] === e2.l || t[0] === e2.r || t[1] === e2.r) cover++; });
  sc += W.mobility * cover;
  /* pass evidence: leaving an end the opponent provably cannot
     touch (passed on it with an empty stock) is worth a bonus */
  var oppMiss = side === "p" ? S.missingC : S.missingP;
  if (oppMiss.indexOf(e2.l) >= 0) sc += W.passBlock;
  if (oppMiss.indexOf(e2.r) >= 0) sc += W.passBlock;
  /* counting: an end few unseen tiles can touch is safer */
  sc += W.unseen * ((7 - unseenWith(after, side, e2.l)) + (7 - unseenWith(after, side, e2.r)));
  return sc;
}
function choosePlay(S, side, W) {
  W = W || WEIGHTS;
  var plays = playsFor(S, side);
  if (!plays.length) return null;
  var best = plays[0], bs = scorePlay(S, side, plays[0], W);
  for (var i = 1; i < plays.length; i++) { var s = scorePlay(S, side, plays[i], W); if (s > bs) { bs = s; best = plays[i]; } }
  return best;
}
function pickFor(S, side, policy, W) { return policy === "v2" ? choosePlay(S, side, W) : greedyPick(S, side); }
/* One full turn for `side` inside a simulation: play if possible,
   otherwise draw until a play exists, otherwise pass. Mirrors the
   legacy section's autoTurn exactly for the greedy policy. */
function simTurn(S, side, policy, W) {
  var guard = 0;
  while (!S.over && S.turn === side && guard++ < 40) {
    var pick = pickFor(S, side, policy, W);
    if (pick) return applyPlay(S, side, pick.idx, pick.end);
    if (S.stock.length) { S = applyDraw(S, side); continue; }
    return applyPass(S, side);
  }
  return S;
}
function simGame(seed, policyP, policyC, W) {
  var S = newGame(createRng(seed));
  var guard = 0;
  while (!S.over && guard++ < 400) S = simTurn(S, S.turn, S.turn === "p" ? policyP : policyC, W);
  return { winner: S.winner, score: S.score, over: S.over, pPips: pips(S.pHand), cPips: pips(S.cHand), table: S.table.length, turns: guard };
}
function autoGame(seed) { return simGame(seed, "greedy", "greedy"); }
function distribution(n, start) {
  var p = 0, c = 0, d = 0;
  for (var i = 0; i < n; i++) { var r = autoGame(start + i); if (r.winner === "p") p++; else if (r.winner === "c") c++; else d++; }
  return { p: p, c: c, draw: d };
}
function fixedVector() {
  var seeds = [35800, 1, 42, 589, 2026], out = {};
  seeds.forEach(function (s) {
    var S = newGame(createRng(s));
    out[s] = { pHand: S.pHand.map(function (t) { return t[0] + "-" + t[1]; }), cHand: S.cHand.map(function (t) { return t[0] + "-" + t[1]; }), auto: autoGame(s) };
  });
  return out;
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var fv = fixedVector();
  ck("seed 35800 deal + auto (p wins, score 2)", fv[35800].pHand.join(",") === "0-2,2-4,1-5,0-1,4-6,1-6,2-5" && fv[35800].auto.winner === "p" && fv[35800].auto.score === 2 && fv[35800].auto.table === 17);
  ck("seed 1 auto (p wins, score 22)", fv[1].auto.winner === "p" && fv[1].auto.score === 22);
  ck("seed 42 auto (p wins, score 0 boundary)", fv[42].auto.winner === "p" && fv[42].auto.score === 0);
  ck("seed 589 auto (p wins, score 19)", fv[589].auto.winner === "p" && fv[589].auto.score === 19);
  ck("seed 2026 auto (p wins, score 54)", fv[2026].auto.winner === "p" && fv[2026].auto.score === 54);
  ck("greedy distribution 2000 seeds (1047/943/10)", (function () { var d = distribution(2000, 100000); return d.p === 1047 && d.c === 943 && d.draw === 10; })());
  ck("tile conservation in a fresh game", (function () { var S = newGame(createRng(7)); return S.pHand.length + S.cHand.length + S.stock.length === 28; })());
  ck("playsFor empty table offers every tile once", playsFor(newGame(createRng(7)), "p").length === 7);
  ck("v2 information boundary: swapping the hidden hand keeps the choice", (function () {
    var S = newGame(createRng(99));
    S = simTurn(S, "p", "greedy"); /* one tile on the table */
    var before = choosePlay(S, "c");
    var S2 = cloneState(S); S2.cHand = S.cHand; /* keep own hand */
    S2.pHand = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5]]; /* unseen swap of the hidden hand, same count */
    var after = choosePlay(S2, "c");
    return JSON.stringify(before) === JSON.stringify(after);
  })());
  ck("pass evidence is recorded on an empty-stock pass", (function () {
    var S = newGame(createRng(3)); S.stock = []; S.table = [[2, 5]]; S.pHand = [[0, 1]]; S.cHand = [[3, 4]]; S.turn = "p";
    var S2 = applyPass(S, "p");
    return S2.missingP.indexOf(2) >= 0 && S2.missingP.indexOf(5) >= 0;
  })());
  ck("termination: v2 self-play finishes inside the guard", (function () { for (var s = 0; s < 30; s++) if (!simGame(589300 + s, "v2", "v2").over) return false; return true; })());
  ck("score equals the loser's remaining pips", (function () { var r = autoGame(589); return r.score === r.cPips; })());
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, total: checks.length, passed: passed, checks: checks };
}
global.DominoCoreV2 = { marker: "bn589-core-1", createRng: createRng, allTiles: allTiles, newGame: newGame, cloneState: cloneState,
  endsOf: endsOf, pips: pips, playsFor: playsFor, applyPlay: applyPlay, applyDraw: applyDraw, applyPass: applyPass,
  greedyPick: greedyPick, choosePlay: choosePlay, scorePlay: scorePlay, WEIGHTS: WEIGHTS, unseenWith: unseenWith,
  simGame: simGame, autoGame: autoGame, distribution: distribution, fixedVector: fixedVector, selfTest: selfTest };
})(typeof window !== "undefined" ? window : globalThis);
