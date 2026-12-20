/* ===== HanafudaCoreV2 (BN-587) =====
   Pure logic core for Hanafuda Koi-Koi, rebuilt from the
   BN-587 spec (hanafuda-03-rebuild-spec.md). No DOM, no
   storage, no coins, and NO randomness of its own except
   through injected rng streams: every shuffle takes a
   next() function, and the seeded helpers below are the
   ARCADE_RNG family (module 03) verbatim, used by the
   fixed vectors / selfTest and by deterministic sims.

   FROZEN (spec section 3 -- yaku, points, settlement and
   the rules of the round never change):
   - the yaku table and points: five brights 10, four
     brights 8, rain four brights 7, three brights 5
     (a three-bright set including the rain bright scores
     0), inoshikacho 5, red ribbons 5, blue ribbons 5,
     animals 5 cards = 5 then +1 per card, ribbons
     5 cards = 5 then +1, plains 10 cards = 5 then +1,
     hanami-zake 5, tsukimi-zake 5;
   - the overlap semantics: only the top light yaku
     counts, but inoshikacho stacks with animals and
     red/blue ribbons stack with ribbons (measured:
     inoshikacho + animals = 10, red + blue + 6 ribbons
     = 16, five brights + both sake = 20);
   - the multiplier: final = winner score x 2 when the
     loser had called koi-koi, else x 1 (no 7-point
     doubling, no compounding);
   - the three endings (stop after a growing turn wins
     outright with no score comparison, CPU stop the
     same, both hands empty = score comparison, tie =
     draw) and the deal (8 / 8 / 8 / 24, player first);
   - the capture rule (1-2 field matches: the single
     highest-cVal card is taken automatically; 3
     matches: all are taken);
   - settlement stays shell-side (module 26 earn
     "hanafudaWin", 25 coins, player win only, once per
     game) and the record key arcade-hanafuda-v1.

   What the rebuild changes (spec sections 1-2, with
   the section-4 inventory settled in STATUS-BN587):
   - KINDS / scoreCap / capture live in exactly ONE
     canonical place: this core. The shell (module 126
     hanafuda section) delegates here when the core is
     ready; its own copies stay verbatim as fallback.
   - the 2-card capture choice is the named policy
     captureChoiceAuto (highest cVal, ties keep field
     order) -- behaviour identical to the shipped game.
   - the turn machine (play -> capture -> flip ->
     capture -> evaluate -> phase) and the three
     endings are core state functions; setTimeout CPU
     pacing stays in the shell.
   - the CPU gains the yaku-progress evaluation
     (section 2-3b): the legacy greedy value stays as
     the base layer, and the core adds the scoreCap
     gain of the capture, newly created one-card
     reaches, denial of the opponent's reach cards,
     and the risk of feeding the opponent a reach
     card. Weights are the public WEIGHTS table,
     settled by seeded self-play against the legacy
     policy (STATUS-BN587). The CPU stop condition
     was separated into the named policy cpuStopLegacy;
     two measured variants (earlier stop with no
     reach) changed zero outcomes over 3,000 seeded
     games, so the legacy condition itself stays as
     the shipped stop policy (STATUS-BN587 section 4).
   - ISMCTS is NOT in this round: the core keeps the
     state copyable (cloneState) and every sim
     deterministic, so rollouts stay possible as the
     stage-2 candidate named in the spec.
   - shuffles go through ARCADE_RNG in the shell
     (createRng(seed) for a pinned seed -- the same
     mulberry32 the shipped section used, so every
     fixed vector below is unchanged -- and
     gameRng("hanafuda") in normal play). The old
     in-section mulberry + clock seed are retired.
     This bundle contains no platform-random call. */
(function (global) {
"use strict";
var KINDS = [
  ["B", "R", "P", "P"], ["A", "R", "P", "P"], ["Bf", "R", "P", "P"], ["A", "N", "P", "P"],
  ["A", "N", "P", "P"], ["A", "U", "P", "P"], ["A", "N", "P", "P"], ["Bm", "A", "P", "P"],
  ["As", "U", "P", "P"], ["A", "U", "P", "P"], ["B", "A", "N", "P"], ["B", "P", "P", "P"]
];
var MONTHS = ["松", "梅", "桜", "藤", "菖蒲", "牡丹", "萩", "芒", "菊", "楓", "柳", "桐"];
var KIND_LBL = { B: "光", A: "種", R: "赤短", U: "青短", N: "短冊", P: "カス" };
function cMonth(c) { return Math.floor(c / 4); }
function cKind(c) { var k = KINDS[cMonth(c)][c % 4]; return k.charAt(0); }
function cTag(c) { var k = KINDS[cMonth(c)][c % 4]; return k.length > 1 ? k.charAt(1) : ""; }
function cVal(c) { var k = cKind(c); return k === "B" ? 5 : k === "A" ? 4 : (k === "R" || k === "U") ? 3 : k === "N" ? 2 : 1; }
function scoreCap(cards) {
  var brights = [], animals = 0, red = 0, blue = 0, ribbons = 0, plains = 0, yaku = [];
  var has = {};
  cards.forEach(function (c) {
    var k = cKind(c); has[c] = true;
    if (k === "B") brights.push(c); else if (k === "A") animals++;
    else if (k === "R") { red++; ribbons++; } else if (k === "U") { blue++; ribbons++; }
    else if (k === "N") ribbons++; else plains++;
  });
  var score = 0;
  var rain = brights.some(function (c) { return cMonth(c) === 10; });
  if (brights.length === 5) { score += 10; yaku.push("五光"); }
  else if (brights.length === 4) { score += rain ? 7 : 8; yaku.push(rain ? "雨四光" : "四光"); }
  else if (brights.length === 3 && !rain) { score += 5; yaku.push("三光"); }
  var ino = [5, 6, 9].every(function (m) { return cards.some(function (c) { return cMonth(c) === m && cKind(c) === "A"; }); });
  if (ino) { score += 5; yaku.push("猪鹿蝶"); }
  if (red === 3) { score += 5; yaku.push("赤短"); }
  if (blue === 3) { score += 5; yaku.push("青短"); }
  if (animals >= 5) { score += 5 + (animals - 5); yaku.push("タネ"); }
  if (ribbons >= 5) { score += 5 + (ribbons - 5); yaku.push("タン"); }
  if (plains >= 10) { score += 5 + (plains - 10); yaku.push("カス"); }
  var sake = cards.some(function (c) { return cTag(c) === "s"; });
  if (sake && cards.some(function (c) { return cTag(c) === "f"; })) { score += 5; yaku.push("花見酒"); }
  if (sake && cards.some(function (c) { return cTag(c) === "m"; })) { score += 5; yaku.push("月見酒"); }
  return { score: score, yaku: yaku };
}
function deckCheck() { var n = { B: 0, A: 0, R: 0, U: 0, N: 0, P: 0 }; for (var c = 0; c < 48; c++) n[cKind(c)]++; return n; }
/* Named capture policy (spec 2-2): among 1-2 same-month
   field cards, take the single highest cVal; ties keep
   the field order (the shipped sort was stable). */
function captureChoiceAuto(hits) {
  var best = null, bv = -1;
  hits.forEach(function (c) { var v = cVal(c); if (v > bv) { bv = v; best = c; } });
  return best;
}
function capturePure(card, field, cap) {
  var m = cMonth(card), hits = field.filter(function (c) { return cMonth(c) === m; });
  var nf = field.slice(), nc = cap.slice();
  if (!hits.length) { nf.push(card); return { field: nf, cap: nc, took: false, taken: [] }; }
  var take = hits.length >= 3 ? hits.slice() : [captureChoiceAuto(hits)];
  take.forEach(function (c) { nf.splice(nf.indexOf(c), 1); nc.push(c); });
  nc.push(card);
  return { field: nf, cap: nc, took: true, taken: take.slice() };
}
/* One-card reaches (spec 6-1): every card not yet
   captured whose addition would raise the score,
   grouped by the yaku it completes. Pure; the yaku
   table itself is untouched. */
function reachFor(cards) {
  var base = scoreCap(cards), have = {};
  cards.forEach(function (c) { have[c] = true; });
  var groups = {}, order = [];
  for (var c = 0; c < 48; c++) {
    if (have[c]) continue;
    var sc = scoreCap(cards.concat([c]));
    var gain = sc.score - base.score;
    if (gain <= 0) continue;
    var gained = sc.yaku.filter(function (y) { return base.yaku.indexOf(y) < 0; });
    var key;
    if (gained.length) key = gained.join("・");
    else {
      /* same yaku, higher count tier (tane / tan / kasu) */
      var up = sc.yaku.filter(function (y) { return y === "タネ" || y === "タン" || y === "カス"; });
      key = up.length ? up[0] : sc.yaku.join("・");
    }
    if (!groups[key]) { groups[key] = { yaku: key, missing: [], gain: gain }; order.push(key); }
    groups[key].missing.push(c);
    if (gain > groups[key].gain) groups[key].gain = gain;
  }
  return order.map(function (k) { return groups[k]; });
}
/* Legacy greedy pick, verbatim from the shipped
   section (the base layer and the yardstick). */
function legacyPick(hand, field) {
  var best = -1, bv = -1;
  hand.forEach(function (c, i) {
    var hits = field.filter(function (f) { return cMonth(f) === cMonth(c); }).length;
    var v = hits ? (hits >= 3 ? 40 : 10 + cVal(c)) : cVal(c) * 0.1;
    if (v > bv) { bv = v; best = i; }
  });
  return best;
}
function legacyValue(c, field) {
  var hits = field.filter(function (f) { return cMonth(f) === cMonth(c); }).length;
  return hits ? (hits >= 3 ? 40 : 10 + cVal(c)) : cVal(c) * 0.1;
}
/* Yaku-progress evaluation (spec 2-3b). Weights are
   settled by seeded self-play vs the legacy policy;
   see STATUS-BN587 for the measured table. */
var WEIGHTS = { gain: 6, reach: 1, denial: 4, feed: 5 };
function reachGainSum(cards) { return reachFor(cards).reduce(function (a, g) { return a + g.gain; }, 0); }
function evaluatePick(hand, field, cap, oppCap, W) {
  W = W || WEIGHTS;
  var baseScore = scoreCap(cap).score;
  var myReach0 = reachGainSum(cap);
  var oppMissing = {};
  reachFor(oppCap || []).forEach(function (g) { g.missing.forEach(function (c) { oppMissing[c] = true; }); });
  var best = -1, bv = -Infinity;
  hand.forEach(function (c, i) {
    var v = legacyValue(c, field);
    var r = capturePure(c, field, cap);
    if (r.took) {
      var gain = scoreCap(r.cap).score - baseScore;
      v += W.gain * gain;
      v += W.reach * (reachGainSum(r.cap) - myReach0);
      var denied = 0;
      r.taken.forEach(function (t) { if (oppMissing[t]) denied++; });
      if (oppMissing[c]) denied++;
      v += W.denial * denied;
    } else {
      if (oppMissing[c]) v -= W.feed;
    }
    if (v > bv) { bv = v; best = i; }
  });
  return best;
}
/* CPU stop policies (spec 2-3c). Legacy, verbatim from
   the shipped afterTurn; kept as the fallback. */
function cpuStopLegacy(score, pHandLen, cKoi, cHandLen) {
  return score >= 4 || (score >= 2 && pHandLen <= 2) || cKoi >= 2 || !cHandLen;
}

/* ---- turn machine (mirrors the shipped section) ---- */
function shuffled48(rng) { var a = []; for (var i = 0; i < 48; i++) a.push(i); for (var i = 47; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function newGameState(rng) {
  var deck = shuffled48(rng);
  return { pHand: deck.slice(0, 8), cHand: deck.slice(8, 16), field: deck.slice(16, 24), deck: deck.slice(24),
    pCap: [], cCap: [], phase: "player", pScore: 0, cScore: 0, pLast: 0, cLast: 0,
    pKoi: 0, cKoi: 0, winner: "", final: 0, over: false, moves: 0 };
}
function cloneState(S) { return JSON.parse(JSON.stringify(S)); }
function captureIn(S, card, who) {
  var cap = who === "p" ? S.pCap : S.cCap;
  var r = capturePure(card, S.field, cap);
  S.field = r.field; if (who === "p") S.pCap = r.cap; else S.cCap = r.cap;
}
function flipIn(S, who) { if (S.deck.length) captureIn(S, S.deck.shift(), who); }
function finishIn(S, force) {
  if (S.over) return S;
  S.over = true; S.phase = "over";
  var winner = force || "";
  if (!winner) { if (S.pScore > S.cScore) winner = "p"; else if (S.cScore > S.pScore) winner = "c"; else winner = "draw"; }
  S.winner = winner;
  var wScore = winner === "p" ? S.pScore : winner === "c" ? S.cScore : 0;
  var loserKoi = winner === "p" ? S.cKoi : winner === "c" ? S.pKoi : 0;
  S.final = wScore * (loserKoi > 0 ? 2 : 1);
  S.finalBreak = { winner: winner, score: wScore, mult: loserKoi > 0 ? 2 : 1, loserKoi: loserKoi, final: S.final,
    yaku: winner === "p" ? scoreCap(S.pCap).yaku : winner === "c" ? scoreCap(S.cCap).yaku : [] };
  return S;
}
function afterIn(S, who, pol) {
  var cap = who === "p" ? S.pCap : S.cCap;
  var sc = scoreCap(cap);
  if (who === "p") {
    var grew = sc.score > S.pLast;
    S.pScore = sc.score; S.pLast = sc.score;
    if (S.over) return;
    if (!S.pHand.length && !S.cHand.length) { finishIn(S); return; }
    if (grew && sc.score > 0 && S.pHand.length) { S.phase = "koi"; return; }
    if (grew && sc.score > 0 && !S.pHand.length) { finishIn(S, "p"); return; }
    S.phase = "cpu";
  } else {
    var grewC = sc.score > S.cLast;
    S.cScore = sc.score; S.cLast = sc.score;
    if (S.over) return;
    if (!S.pHand.length && !S.cHand.length) { finishIn(S); return; }
    if (grewC && sc.score > 0) {
      var stop = pol.cpuStop(S);
      if (stop) { finishIn(S, "c"); return; }
      S.cKoi++;
    }
    S.phase = "player";
  }
}
function playIn(S, who, idx, pol) {
  var hand = who === "p" ? S.pHand : S.cHand;
  var card = hand.splice(idx, 1)[0];
  captureIn(S, card, who);
  flipIn(S, who);
  S.moves++;
  afterIn(S, who, pol);
}
var POL_LEGACY = {
  pPick: function (S) { return legacyPick(S.pHand, S.field); },
  cPick: function (S) { return legacyPick(S.cHand, S.field); },
  pKoi: function (S) { return !(S.pScore >= 3 || S.pHand.length <= 1); },
  cpuStop: function (S) { return cpuStopLegacy(S.cScore, S.pHand.length, S.cKoi, S.cHand.length); }
};
var POL_V2CPU = {
  pPick: POL_LEGACY.pPick,
  cPick: function (S) { return evaluatePick(S.cHand, S.field, S.cCap, S.pCap); },
  pKoi: POL_LEGACY.pKoi,
  cpuStop: function (S) { return cpuStopLegacy(S.cScore, S.pHand.length, S.cKoi, S.cHand.length); }
};
function simGame(rng, pol) {
  var S = newGameState(rng), guard = 0;
  while (!S.over && guard++ < 300) {
    if (S.phase === "player") playIn(S, "p", pol.pPick(S), pol);
    else if (S.phase === "koi") { if (pol.pKoi(S)) { S.pKoi++; S.phase = "cpu"; } else finishIn(S, "p"); }
    else if (S.phase === "cpu") { if (!S.cHand.length) afterIn(S, "c", pol); else playIn(S, "c", pol.cPick(S), pol); }
    else break;
  }
  return S;
}
function autoGame(seed) {
  var S = simGame(createRng(seed == null ? 0 : seed), POL_LEGACY);
  return { winner: S.winner, pScore: S.pScore, cScore: S.cScore, final: S.final, over: S.over, moves: S.moves };
}
/* Final breakdown line data (spec 6-2): the core's
   own final formula, broken open. No new numbers. */
function explainFinal(S) {
  if (!S || !S.over) return null;
  var b = S.finalBreak || finishIn(cloneState(S)).finalBreak;
  return b || null;
}
/* --- ARCADE_RNG family (module 03 verbatim; vectors only) --- */
function hashSeed(a, b) {
  var h = 0x811c9dc5 ^ 0;
  var s = String(a) + "::" + String(b);
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 16; h = Math.imul(h, 0x21f0aaad);
  h ^= h >>> 15; h = Math.imul(h, 0x735a2d97);
  h ^= h >>> 15;
  return h >>> 0;
}
function createRng(seed) {
  var a = (typeof seed === "number" && isFinite(seed)) ? seed >>> 0 : hashSeed(seed, "seed");
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function dealVector(seed) {
  var S = newGameState(createRng(seed));
  return { pHand: S.pHand, field: S.field, deckHead: S.deck.slice(0, 4) };
}
function fixedVector() {
  return {
    deck: deckCheck(),
    deal0: dealVector(0), deal587: dealVector(587),
    auto: [0, 1, 42, 587, 12345].map(function (s) { var r = autoGame(s); return { seed: s, winner: r.winner, pScore: r.pScore, cScore: r.cScore, final: r.final }; })
  };
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var dc = deckCheck();
  t("deck composition B5 A9 R3 U3 N4 P24", dc.B === 5 && dc.A === 9 && dc.R === 3 && dc.U === 3 && dc.N === 4 && dc.P === 24);
  var d0 = dealVector(0), d587 = dealVector(587);
  t("deal seed 0 matches the learning vector", JSON.stringify(d0.pHand) === "[46,40,5,11,30,45,16,27]" && JSON.stringify(d0.field) === "[31,13,1,7,37,47,43,39]" && JSON.stringify(d0.deckHead) === "[2,8,38,44]");
  t("deal seed 587 matches the learning vector", JSON.stringify(d587.pHand) === "[47,3,29,15,34,22,36,27]" && JSON.stringify(d587.field) === "[18,41,11,45,37,28,38,16]");
  var sc = function (a) { return scoreCap(a).score; };
  t("yaku vectors: lights", sc([0, 8, 28, 40, 44]) === 10 && sc([0, 8, 28, 44]) === 8 && sc([0, 8, 28, 40]) === 7 && sc([0, 8, 44]) === 5 && sc([0, 8, 40]) === 0);
  t("yaku vectors: sets and thresholds", sc([20, 24, 36]) === 5 && sc([1, 5, 9]) === 5 && sc([21, 33, 37]) === 5 && sc([4, 12, 16, 20, 24]) === 5 && sc([4, 12, 16, 20, 24, 29]) === 6 && sc([1, 13, 17, 25, 33]) === 5 && sc([2, 3, 6, 7, 10, 11, 14, 15, 18, 19]) === 5 && sc([8, 32]) === 5 && sc([28, 32]) === 5 && sc([32]) === 0 && sc([]) === 0);
  t("overlap semantics frozen", sc([20, 24, 36, 4, 12]) === 10 && sc([1, 5, 9, 21, 33, 37]) === 16 && sc([0, 8, 28, 40, 44, 32]) === 20 && sc([2, 3, 6, 7, 10, 11, 14, 15, 18, 32]) === 0);
  var cap1 = capturePure(1, [2, 0], []);
  t("capture: 2-match takes the cVal max", cap1.took && JSON.stringify(cap1.cap) === "[0,1]" && JSON.stringify(cap1.field) === "[2]");
  var cap3 = capturePure(23, [20, 21, 22], []);
  t("capture: 3-match takes all four", cap3.took && cap3.cap.length === 4 && cap3.field.length === 0);
  var cap0 = capturePure(5, [20, 21], []);
  t("capture: no match places the card", !cap0.took && JSON.stringify(cap0.field) === "[20,21,5]");
  var av = [0, 1, 42, 587, 12345].map(function (s) { return autoGame(s); });
  t("autoGame legacy vectors", av[0].winner === "c" && av[0].cScore === 5 && av[0].final === 5 && av[1].winner === "p" && av[1].pScore === 5 && av[1].final === 5 && av[2].winner === "c" && av[2].final === 5 && av[3].winner === "c" && av[3].cScore === 6 && av[3].final === 6 && av[4].winner === "p" && av[4].pScore === 10 && av[4].final === 10);
  (function () {
    var w = { p: 0, c: 0, d: 0, open: 0 };
    for (var s = 0; s < 200; s++) { var r = autoGame(s); if (!r.over) w.open++; else if (r.winner === "p") w.p++; else if (r.winner === "c") w.c++; else w.d++; }
    t("autoGame 200-seed distribution 105/91/4, all finished", w.p === 105 && w.c === 91 && w.d === 4 && w.open === 0);
  })();
  (function () {
    var rng = createRng(587587), mono = true;
    for (var i = 0; i < 300 && mono; i++) {
      var cap = shuffled48(rng).slice(0, 20), prev = -1;
      for (var k = 0; k <= cap.length; k++) { var s2 = scoreCap(cap.slice(0, k)).score; if (s2 < prev) { mono = false; break; } prev = s2; }
    }
    t("monotonicity: adding a captured card never lowers the score (300 seeded sets)", mono);
  })();
  (function () {
    var okAll = true;
    for (var s = 0; s < 100 && okAll; s++) {
      var S = simGame(createRng(s), POL_LEGACY);
      var all = S.pHand.concat(S.cHand, S.field, S.deck, S.pCap, S.cCap).slice().sort(function (a, b) { return a - b; });
      if (all.length !== 48) { okAll = false; break; }
      for (var i = 0; i < 48; i++) if (all[i] !== i) { okAll = false; break; }
      if (!S.over || !(S.final === 0 || S.final === S.pScore || S.final === S.cScore || S.final === S.pScore * 2 || S.final === S.cScore * 2)) okAll = false;
    }
    t("conservation + final formula over 100 seeded sims (48-card partition, final = score x1/x2)", okAll);
  })();
  var r587 = reachFor([20, 24]);
  t("reach: [boar, deer] reaches inoshikacho missing the maple animal", r587.some(function (g) { return g.yaku === "猪鹿蝶" && g.missing.indexOf(36) >= 0; }));
  t("cloneState deep-copies (rollout readiness)", (function () { var S = newGameState(createRng(3)); var C = cloneState(S); C.pHand.push(99); return S.pHand.length === 8 && C.pHand.length === 9; })());
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.HanafudaCoreV2 = {
  marker: "bn587-core-1",
  KINDS: KINDS, MONTHS: MONTHS, KIND_LBL: KIND_LBL,
  cMonth: cMonth, cKind: cKind, cTag: cTag, cVal: cVal,
  scoreCap: scoreCap, deckCheck: deckCheck,
  captureChoiceAuto: captureChoiceAuto, capturePure: capturePure,
  reachFor: reachFor,
  legacyPick: legacyPick, legacyValue: legacyValue,
  WEIGHTS: WEIGHTS, evaluatePick: evaluatePick,
  cpuStopLegacy: cpuStopLegacy,
  newGameState: newGameState, cloneState: cloneState, simGame: simGame,
  POL_LEGACY: POL_LEGACY, POL_V2CPU: POL_V2CPU,
  autoGame: autoGame, explainFinal: explainFinal,
  hashSeed: hashSeed, createRng: createRng,
  dealVector: dealVector, fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
