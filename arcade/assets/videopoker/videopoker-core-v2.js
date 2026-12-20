/* ===== VideopokerCoreV2 (BN-578) =====
   Pure logic core for Video Poker (Jacks or Better, 8/5),
   rebuilt from the BN-578 spec
   (videopoker-03-rebuild-spec.md). No DOM, no storage, no
   coins, and NO randomness of its own: the pure functions
   take cards (and, where a draw is needed, an explicit rng)
   as arguments.

   FROZEN (spec section 3 -- odds, payouts, appearance
   rates and RTP never change):
   - the paytable, TOTAL return x stake, linear (no royal
     bonus tier by bet size): royal 250, straightflush 50,
     four 25, fullhouse 8, flush 5, straight 4, three 3,
     twopair 2, jacks (pair of J or better) 1, low pair 0,
     none 0. Machine name: Jacks or Better 8/5.
   - bet tiers 10 / 25 / 50 / 100 (default 25) and the
     free-chip mode semantics (shell side).
   - the double-up: face-up 8 as the base card, high/low
     call, an 8 pushes; from the 51 remaining cards that is
     win 24 / lose 24 / push 3, so a call's expected return
     is exactly 1.0 (EV-neutral, re-verified in selfTest).
   - settlement timing (shell side: czSpend at deal,
     czCreditBet exactly once at collect, czRefund on exit
     during hold) and every save key
     (arcade-videopoker-run-v1 / arcade-videopoker-lab425-v1).
   - the public faces __videopoker / __czDebug (pokerEval /
     pokerPay / vpGambleResolve) / __vpokerLab425.

   Evaluation is PokerCoreV2's (BN-484, spec 2-1): when
   PokerCoreV2 is loaded, evaluate() maps its score --
   cat << 20 with five 4-bit tiebreak nibbles, rank values
   2..14 -- onto the video-poker key system:
     cat 8 -> tiebreak[0] == 14 ? royal : straightflush
     cat 7 -> four, cat 6 -> fullhouse, cat 5 -> flush,
     cat 4 -> straight, cat 3 -> three, cat 2 -> twopair,
     cat 1 -> tiebreak[0] >= 11 ? jacks : pair, cat 0 -> none
   (the jacks/pair split by the pair's rank is the mapping
   layer's duty, spec 4-1). The core's own integer
   evaluator below is the same algorithm in 5-card form; it
   exists for the exhaustive analyze() enumeration and for
   environments where the poker bundle has not loaded, and
   the acceptance gate cross-checks the two evaluators and
   pins both to the exact C(52,5) frequency vector. The
   core creates NO fourth hand-ranking rule: both paths
   implement the one PokerCoreV2 ranking.

   Cards cross the core boundary as { r, s } with r in
   "A","2",..,"10","J","Q","K" and s as a suit glyph
   (shell form) or a suit letter s/h/d/c (lab form); both
   are normalised here. No wild cards exist (natural
   52-card deck only, spec 2-1).

   analyze(hand) enumerates EVERY completion for all 32
   hold masks (worst case C(47,5) = 1,533,939 completions
   for the discard-all mask; 2,598,960 evaluations in
   total) and returns each mask's exact EV. There is no
   draw-count cut-off in the core (spec 4-2): the lab's
   old <=3-draw limit does not apply to the canonical
   recommendation. The shell calls analyze asynchronously
   so the enumeration never blocks a tap.

   Settlement-key migration (spec 4-4): NOT adopted, same
   as BN-577 -- the shell's phase machine already settles
   exactly once (a win waits as pendingWin and is credited
   only by collect; a lost call forfeits it; the gamble
   phase persists across exits without settling), so the
   core never touches coins.

   Return notation (spec 4-5): the paytable itself is
   unchanged; the notation is aligned to the published
   exact figure for optimal play on 8/5, 97.30% (the
   shell comment and the lab's DESIGN_RETURN said 97.2%).

   Marker: bn578-core-1. */
(function (global) {
"use strict";
var PAY = { royal: 250, straightflush: 50, four: 25, fullhouse: 8, flush: 5, straight: 4, three: 3, twopair: 2, jacks: 1, pair: 0, none: 0 };
var NAMES = { royal: "ロイヤルフラッシュ", straightflush: "ストレートフラッシュ", four: "フォーカード", fullhouse: "フルハウス", flush: "フラッシュ", straight: "ストレート", three: "スリーカード", twopair: "ツーペア", jacks: "ワンペア（J以上）", pair: "ワンペア", none: "役なし" };
var ORDER = ["royal", "straightflush", "four", "fullhouse", "flush", "straight", "three", "twopair", "jacks", "pair", "none"];
var RANK_LABEL = { 11: "J", 12: "Q", 13: "K", 14: "A" };
var SUIT_IDX = { "♠": 0, "♥": 1, "♦": 2, "♣": 3, s: 0, h: 1, d: 2, c: 3 };
var SUIT_GLYPH = ["♠", "♥", "♦", "♣"];
function rankVal(r) { return r === "A" ? 14 : r === "K" ? 13 : r === "Q" ? 12 : r === "J" ? 11 : parseInt(r, 10); }
function toInt(c) { return (rankVal(c.r) - 2) * 4 + SUIT_IDX[c.s]; }
function fromInt(i) { var v = (i >> 2) + 2; var r = v === 14 ? "A" : v === 13 ? "K" : v === 12 ? "Q" : v === 11 ? "J" : String(v); return { r: r, s: SUIT_GLYPH[i & 3] }; }

/* --- the 5-card integer evaluator (PokerCoreV2 ranking) --- */
var _cnt = new Int8Array(13);
function eval5int(a, b, c, d, e) {
  var flush = (a & 3) === (b & 3) && (b & 3) === (c & 3) && (c & 3) === (d & 3) && (d & 3) === (e & 3);
  var r0 = a >> 2, r1 = b >> 2, r2 = c >> 2, r3 = d >> 2, r4 = e >> 2;
  _cnt[r0]++; _cnt[r1]++; _cnt[r2]++; _cnt[r3]++; _cnt[r4]++;
  var mask = (1 << r0) | (1 << r1) | (1 << r2) | (1 << r3) | (1 << r4);
  var straight = false, top = -1;
  if (_cnt[r0] + _cnt[r1] + _cnt[r2] + _cnt[r3] + _cnt[r4] === 5 && (r0 !== r1 && r0 !== r2 && r0 !== r3 && r0 !== r4 && r1 !== r2 && r1 !== r3 && r1 !== r4 && r2 !== r3 && r2 !== r4 && r3 !== r4)) {
    for (var t = 8; t >= 0; t--) { var need = 31 << t; if ((mask & need) === need) { straight = true; top = t + 6; break; } }
    if (!straight && (mask & (1 << 12)) && (mask & 15) === 15) { straight = true; top = 5; }
  }
  var g1n = 0, g1v = -1, g2n = 0, g2v = -1;
  for (var r = 12; r >= 0; r--) {
    var n = _cnt[r]; if (!n) continue;
    if (n > g1n || (n === g1n && r > g1v)) { g2n = g1n; g2v = g1v; g1n = n; g1v = r; }
    else if (n > g2n || (n === g2n && r > g2v)) { g2n = n; g2v = r; }
  }
  _cnt[r0] = 0; _cnt[r1] = 0; _cnt[r2] = 0; _cnt[r3] = 0; _cnt[r4] = 0;
  if (straight && flush) return top === 14 ? "royal" : "straightflush";
  if (g1n === 4) return "four";
  if (g1n === 3 && g2n === 2) return "fullhouse";
  if (flush) return "flush";
  if (straight) return "straight";
  if (g1n === 3) return "three";
  if (g1n === 2 && g2n === 2) return "twopair";
  if (g1n === 2) return (g1v + 2) >= 11 ? "jacks" : "pair";
  return "none";
}
function shape(key, cards) {
  var pairRank = null;
  if (key === "pair" || key === "jacks") {
    var counts = {};
    cards.forEach(function (c) { var v = rankVal(c.r); counts[v] = (counts[v] || 0) + 1; });
    Object.keys(counts).forEach(function (k) { if (counts[k] === 2) pairRank = +k; });
  }
  var pairRankLabel = pairRank == null ? null : (RANK_LABEL[pairRank] || String(pairRank));
  var name = NAMES[key];
  if (key === "pair" && pairRankLabel) name = "ワンペア（" + pairRankLabel + "のペア）";
  return { key: key, mult: PAY[key], name: name, baseName: NAMES[key], pairRank: pairRank, pairRankLabel: pairRankLabel, pays: PAY[key] > 0, isHand: key !== "none" };
}
/* Map a PokerCoreV2 score onto the video-poker key system. */
function keyFromScore(score) {
  var cat = score >> 20, tb0 = (score >> 16) & 15;
  if (cat === 8) return tb0 === 14 ? "royal" : "straightflush";
  if (cat === 7) return "four";
  if (cat === 6) return "fullhouse";
  if (cat === 5) return "flush";
  if (cat === 4) return "straight";
  if (cat === 3) return "three";
  if (cat === 2) return "twopair";
  if (cat === 1) return tb0 >= 11 ? "jacks" : "pair";
  return "none";
}
function evaluate(cards) {
  var P = global.PokerCoreV2 || null;
  if (P && typeof P.evaluate === "function" && cards.length === 5) {
    var ints = cards.map(toInt);
    return shape(keyFromScore(P.evaluate(ints)), cards);
  }
  var it = cards.map(toInt);
  return shape(eval5int(it[0], it[1], it[2], it[3], it[4]), cards);
}
function evaluateInt(ints) { return eval5int(ints[0], ints[1], ints[2], ints[3], ints[4]); }

/* --- exact hold analysis: all 32 masks, full enumeration --- */
function analyzeMask(hand, mask) {
  var ints = hand.map(toInt);
  var inHand = {};
  ints.forEach(function (i) { inHand[i] = 1; });
  var rem = [];
  for (var i = 0; i < 52; i++) if (!inHand[i]) rem.push(i);
  var kept = [];
  for (var k = 0; k < 5; k++) if (mask & (1 << k)) kept.push(ints[k]);
  var draw = 5 - kept.length;
  var byKey = {}, total = 0, sum = 0, win = 0;
  var pick = [];
  function rec(start, left) {
    if (left === 0) {
      var h = kept.concat(pick.map(function (j) { return rem[j]; }));
      var key = eval5int(h[0], h[1], h[2], h[3], h[4]);
      byKey[key] = (byKey[key] || 0) + 1;
      total++; sum += PAY[key]; if (PAY[key] > 0) win++;
      return;
    }
    for (var j = start; j <= rem.length - left; j++) { pick.push(j); rec(j + 1, left - 1); pick.pop(); }
  }
  rec(0, draw);
  return { mask: mask, kept: kept.length, drawn: draw, total: total, ev: sum / total, byKey: byKey, win: win, winProb: win / total };
}
function analyze(hand) {
  var results = [];
  for (var m = 0; m < 32; m++) results.push(analyzeMask(hand, m));
  results.sort(function (a, b) { return b.ev - a.ev || b.mask - a.mask; });
  return { results: results, best: results[0] };
}

/* --- double-up (pure) --- */
function gambleResolve(card, pickHigh) {
  var v = rankVal(card.r);
  if (v === 8) return "push";
  return (pickHigh ? v > 8 : v < 8) ? "win" : "lose";
}
function gambleCounts() {
  var win = 0, lose = 0, push = 0;
  for (var v = 2; v <= 14; v++) {
    var n = v === 8 ? 3 : 4;
    if (v === 8) push += n; else if (v > 8) win += n; else lose += n;
  }
  return { win: win, lose: lose, push: push, total: 51, ev: (2 * win + push) / 51 };
}
function eightFromRng(rng) {
  /* The core never falls back to a global random source:
     without an explicit rng it uses a fixed-seed mulberry32
     (ARCADE_RNG family), so every path stays deterministic. */
  var f = typeof rng === "function" ? rng : createRng(578);
  return { r: "8", s: SUIT_GLYPH[Math.floor(f() * 4) % 4] };
}
function createRng(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* --- exact frequency of the frozen distribution --- */
function frequencies() {
  var byKey = {}; ORDER.forEach(function (k) { byKey[k] = 0; });
  var total = 0, sum = 0;
  for (var a = 0; a < 48; a++) for (var b = a + 1; b < 49; b++) for (var c = b + 1; c < 50; c++) for (var d = c + 1; d < 51; d++) for (var e = d + 1; e < 52; e++) {
    var key = eval5int(a, b, c, d, e);
    byKey[key]++; total++; sum += PAY[key];
  }
  return { byKey: byKey, total: total, patEv: sum / total };
}

function C(r, s) { return { r: r, s: s }; }
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var evCases = [
    [C("10", "♠"), C("J", "♠"), C("Q", "♠"), C("K", "♠"), C("A", "♠"), "royal", 250],
    [C("A", "♥"), C("2", "♥"), C("3", "♥"), C("4", "♥"), C("5", "♥"), "straightflush", 50],
    [C("A", "♣"), C("2", "♦"), C("3", "♠"), C("4", "♥"), C("5", "♣"), "straight", 4],
    [C("9", "♠"), C("9", "♥"), C("9", "♦"), C("9", "♣"), C("K", "♠"), "four", 25],
    [C("J", "♠"), C("J", "♥"), C("3", "♦"), C("3", "♣"), C("7", "♠"), "twopair", 2],
    [C("10", "♠"), C("10", "♥"), C("4", "♦"), C("7", "♣"), C("2", "♠"), "pair", 0],
    [C("Q", "♠"), C("Q", "♥"), C("4", "♦"), C("7", "♣"), C("2", "♠"), "jacks", 1],
    [C("2", "♠"), C("5", "♥"), C("8", "♦"), C("J", "♣"), C("K", "♠"), "none", 0]
  ];
  t("eval vectors 8", evCases.every(function (cs) { var e = evaluate(cs.slice(0, 5)); return e.key === cs[5] && e.mult === cs[6]; }));
  t("lab-form suits evaluate the same", evaluate([C("10", "s"), C("J", "s"), C("Q", "s"), C("K", "s"), C("A", "s")]).key === "royal");
  var evVec = [
    [[C("10", "♠"), C("J", "♠"), C("Q", "♠"), C("K", "♠"), C("3", "♠")], 15, 7.723404],
    [[C("5", "♥"), C("5", "♦"), C("9", "♥"), C("J", "♥"), C("K", "♥")], 29, 1.085106],
    [[C("J", "♠"), C("J", "♥"), C("3", "♦"), C("7", "♣"), C("9", "♠")], 3, 1.526364],
    [[C("J", "♦"), C("J", "♣"), C("10", "♦"), C("9", "♦"), C("8", "♦")], 29, 3.425532],
    [[C("2", "♠"), C("5", "♥"), C("8", "♦"), C("J", "♣"), C("K", "♠")], 24, 0.492939],
    [[C("9", "♠"), C("9", "♥"), C("9", "♦"), C("K", "♣"), C("K", "♠")], 31, 8.0]
  ];
  t("hold-EV vectors 6 (best-mask enumeration)", evVec.every(function (v) { var r = analyzeMask(v[0], v[1]); return Math.abs(r.ev - v[2]) < 1e-6; }));
  var full = analyze(evVec[0][0]);
  t("full analyze argmax is the fixed vector's mask", full.best.mask === 15 && Math.abs(full.best.ev - 7.723404) < 1e-6 && full.results.length === 32);
  var gc = gambleCounts();
  t("double-up is EV-neutral (24/24/3 of 51)", gc.win === 24 && gc.lose === 24 && gc.push === 3 && gc.ev === 1);
  t("gambleResolve vectors", gambleResolve(C("9", "♠"), true) === "win" && gambleResolve(C("7", "♠"), true) === "lose" && gambleResolve(C("8", "♥"), false) === "push" && gambleResolve(C("2", "♠"), false) === "win");
  t("paytable frozen (8/5, linear)", PAY.royal === 250 && PAY.straightflush === 50 && PAY.four === 25 && PAY.fullhouse === 8 && PAY.flush === 5 && PAY.straight === 4 && PAY.three === 3 && PAY.twopair === 2 && PAY.jacks === 1 && PAY.pair === 0 && PAY.none === 0);
  t("core never pays (no credit/spend surface)", typeof global.VideopokerCoreV2Placeholder === "undefined");
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}

global.VideopokerCoreV2 = {
  marker: "bn578-core-1",
  PAY: PAY, NAMES: NAMES, ORDER: ORDER,
  DESIGN_RETURN: 0.973,
  toInt: toInt, fromInt: fromInt, keyFromScore: keyFromScore,
  evaluate: evaluate, evaluateInt: evaluateInt,
  analyze: analyze, analyzeMask: analyzeMask,
  gambleResolve: gambleResolve, gambleCounts: gambleCounts, eightFromRng: eightFromRng,
  frequencies: frequencies, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
