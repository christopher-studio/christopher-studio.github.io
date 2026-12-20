/* ===== SicboCoreV2 (BN-581) =====
   Pure logic core for Sic Bo, rebuilt from the BN-581 spec
   (sicbo-03-rebuild-spec.md). No DOM, no storage, no coins,
   and NO randomness of its own: every draw takes an injected
   next() stream, and the seeded helpers below are the
   ARCADE_RNG family (module 03) verbatim, used only by the
   fixed vectors / selfTest.

   FROZEN (spec section 3 -- odds, payouts, appearance rates
   and RTP never change):
   - the 52 bet keys and their generation order;
   - TOTAL_PAY (the Wizard of Odds AU totals table):
     4/17:62, 5/16:31, 6/15:18, 7/14:12, 8/13:8, 9/12:7,
     10/11:6 (gross return is stake x (multiple + 1));
   - big / small / odd / even pay 1:1 and lose on any triple
     (RTP 97.22%); single pays 1:1 / 2:1 / 3:1 by match count
     (the disclosed ARCADE deviation from the AU 1/2/12 --
     RTP 92.13%, NOT reverted); double 11:1; any triple
     31:1; specific triple 180:1; two-dice combo 6:1;
   - the exact total distribution over 216 outcomes
     (WAYS below) and every per-key RTP from the full
     enumeration (ENUM_RTP below).
   NOT introduced: random multipliers, new bet types,
   hot-number / prediction displays.

   What the rebuild changes (spec sections 1-2, with the
   section-4 inventory settled in STATUS-BN581):
   - the definitions (TOTAL_PAY / KEYS / WAYS) and the
     resolver live in exactly ONE place: this core. The
     shell (module 50) and the lab (module 193) delegate
     here when the core is ready; their own copies stay
     verbatim as fallback only.
   - draws are a pure function draw(next, seq) carrying a
     rollId ("sicv2-r<seq>"); the shell's roll sequence is
     persisted (arcade-cz2-sicbo-rollseq-v1) so rollIds and
     settlement keys stay unique across reloads.
   - settlement moves to the BN-484 keyed path:
     settleKeyFor(rollId) = "sicbo:settle:<rollId>", passed
     to ARCADE_gamble.settleBet (module 245 wrapper) -- a
     repeated key returns the stored result and moves
     nothing. The key applies to coin and free settlements
     alike (the shipped craps precedent, BN-579).
   - the shell's roll() now records each finished roll in
     the lab (module 193 recordRoll, id = rollId; the lab
     record is idempotent, so no double recording).
   - the lab's shakerPlan staging price (2,640 ms) is NOT
     wired into the shell: the shipped 780 ms cover beat
     stays frozen, exactly like the casinowar warPlan line
     in BN-580.
   - CZ.registerSim("sicbo", ...) stays as the sample-based
     simulator (its contract expects the family keys); the
     standing theoretical check is this core's enumeration,
     exercised by the probe and the acceptance gate.
   - the rules-screen mini dice icon (module 38) stays as
     the schematic diagram: the faces it depicts are 2/3/2,
     none of them a red-regulated 1 or 4, so the BN-506
     red-pip rule is not violated by its content; the live
     dice themselves are the BN-506 canonical faces.

   The core never pays: settlement stays shell-side
   (module 50 roll() -> ARCADE_gamble.settleBet with the
   key above, plus the BN-347 exit refund). */
(function (global) {
"use strict";
var TOTAL_PAY = { 4: 62, 5: 31, 6: 18, 7: 12, 8: 8, 9: 7, 10: 6, 11: 6, 12: 7, 13: 8, 14: 12, 15: 18, 16: 31, 17: 62 };
var KEYS = ["big", "small", "odd", "even", "anytriple"];
(function () {
  var n, x, y;
  for (n = 4; n <= 17; n++) KEYS.push("total" + n);
  for (n = 1; n <= 6; n++) { KEYS.push("single" + n); KEYS.push("double" + n); KEYS.push("triple" + n); }
  for (x = 1; x <= 5; x++) for (y = x + 1; y <= 6; y++) KEYS.push("combo" + x + y);
})();
var WAYS = { 3: 1, 4: 3, 5: 6, 6: 10, 7: 15, 8: 21, 9: 25, 10: 27, 11: 27, 12: 25, 13: 21, 14: 15, 15: 10, 16: 6, 17: 3, 18: 1 };
/* Family gross multiples (stake x multiple = gross return
   on a hit): big/small/odd/even 2, single by count
   2/3/4, double 12, any triple 32, specific triple 181,
   combo 7, totals 1 + TOTAL_PAY[n]. */
var FAMILY = { evenMoneyGross: 2, singleGrossByCount: [0, 2, 3, 4], doubleGross: 12, anyTripleGross: 32, tripleGross: 181, comboGross: 7 };
function isInt(x) { return typeof x === "number" && Math.floor(x) === x; }
function isFace(x) { return isInt(x) && x >= 1 && x <= 6; }
/* Bet validation (spec 2-2): the core refuses keys outside
   KEYS and non-positive / non-integer stakes. The shipped
   UI only ever generates valid keys, so this is a defence
   layer and changes no live behaviour. */
function validateBets(B) {
  if (!B || typeof B !== "object" || Array.isArray(B)) return { ok: false, reason: "bad-bets" };
  var ks = Object.keys(B);
  for (var i = 0; i < ks.length; i++) {
    if (KEYS.indexOf(ks[i]) < 0) return { ok: false, reason: "bad-key" };
    if (!isInt(B[ks[i]]) || B[ks[i]] <= 0) return { ok: false, reason: "bad-stake" };
  }
  return { ok: true };
}
function validateDice(d) {
  if (!Array.isArray(d) || d.length !== 3 || !d.every(isFace)) return { ok: false, reason: "bad-dice" };
  return { ok: true };
}
/* The resolver (shipped module 50 sicReturns, verbatim):
   B = {key: stake}, d = [a,b,c] ->
   { totalRet, totalStake, rows: [{key, stake, ret}] }. */
function sicReturns(B, d) {
  var T = d[0] + d[1] + d[2];
  var triple = d[0] === d[1] && d[1] === d[2];
  var counts = [0, 0, 0, 0, 0, 0, 0];
  d.forEach(function (v) { counts[v]++; });
  var totalRet = 0, totalStake = 0, rows = [];
  function add(key, ret) {
    var s = B[key] || 0;
    if (!s) return;
    totalStake += s; totalRet += ret;
    rows.push({ key: key, stake: s, ret: ret });
  }
  var s;
  s = B.big || 0; if (s) add("big", (!triple && T >= 11 && T <= 17) ? s * 2 : 0);
  s = B.small || 0; if (s) add("small", (!triple && T >= 4 && T <= 10) ? s * 2 : 0);
  s = B.odd || 0; if (s) add("odd", (!triple && T % 2 === 1) ? s * 2 : 0);
  s = B.even || 0; if (s) add("even", (!triple && T % 2 === 0) ? s * 2 : 0);
  for (var n = 4; n <= 17; n++) { s = B["total" + n] || 0; if (s) add("total" + n, T === n ? s * (1 + TOTAL_PAY[n]) : 0); }
  for (var k = 1; k <= 6; k++) {
    s = B["single" + k] || 0; if (s) add("single" + k, counts[k] === 1 ? s * 2 : counts[k] === 2 ? s * 3 : counts[k] === 3 ? s * 4 : 0);
    s = B["double" + k] || 0; if (s) add("double" + k, counts[k] >= 2 ? s * 12 : 0);
    s = B["triple" + k] || 0; if (s) add("triple" + k, triple && d[0] === k ? s * 181 : 0);
  }
  s = B.anytriple || 0; if (s) add("anytriple", triple ? s * 32 : 0);
  for (var x = 1; x <= 5; x++) for (var y = x + 1; y <= 6; y++) {
    s = B["combo" + x + y] || 0;
    if (s) add("combo" + x + y, counts[x] > 0 && counts[y] > 0 ? s * 7 : 0);
  }
  return { totalRet: totalRet, totalStake: totalStake, rows: rows };
}
function sicReturnsChecked(B, d) {
  var vb = validateBets(B); if (!vb.ok) return vb;
  var vd = validateDice(d); if (!vd.ok) return vd;
  var r = sicReturns(B, d);
  return { ok: true, totalRet: r.totalRet, totalStake: r.totalStake, rows: r.rows };
}
/* One draw from an injected stream (spec 2-3). */
function draw(next, seq) {
  var dice = [1 + Math.floor(next() * 6), 1 + Math.floor(next() * 6), 1 + Math.floor(next() * 6)];
  return { rollId: "sicv2-r" + (seq | 0), dice: dice, total: dice[0] + dice[1] + dice[2] };
}
function settleKeyFor(rollId) { return "sicbo:settle:" + rollId; }
/* Full 216-outcome enumeration: per-key hit ways and RTP.
   Computed from the resolver itself, so the theoretical
   check can never drift from the shipped rules. */
var _enumCache = null;
function enumerate() {
  if (_enumCache) return _enumCache;
  var hit = {}, ret = {}, a, b, c, k, i;
  KEYS.forEach(function (key) { hit[key] = 0; ret[key] = 0; });
  for (a = 1; a <= 6; a++) for (b = 1; b <= 6; b++) for (c = 1; c <= 6; c++) {
    for (i = 0; i < KEYS.length; i++) {
      k = KEYS[i];
      var B = {}; B[k] = 216;
      var r = sicReturns(B, [a, b, c]).totalRet;
      ret[k] += r;
      if (r > 0) hit[k]++;
    }
  }
  var rtp = {};
  KEYS.forEach(function (key) { rtp[key] = ret[key] / (216 * 216); });
  _enumCache = { ways: Object.assign({}, WAYS), hitWays: hit, rtp: rtp };
  return _enumCache;
}
function keyInfo(key) {
  if (KEYS.indexOf(key) < 0) return null;
  var e = enumerate();
  return { key: key, hitWays: e.hitWays[key], outcomes: 216, rtp: e.rtp[key] };
}
function waysFor(total) { return WAYS[total] || 0; }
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
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pinnedSeq(seed, n) {
  var rng = createRng(hashSeed(seed, "sicbo")), out = [];
  for (var i = 0; i < n; i++) out.push(draw(rng, i + 1).dice);
  return out;
}
function drawSeq(next, n) { var out = []; for (var i = 0; i < n; i++) out.push(draw(next, i + 1)); return out; }
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  t("pinned gameRng(581, sicbo): first 5 rolls match the frozen vector", JSON.stringify(pinnedSeq(581, 5)) === JSON.stringify([[6, 4, 2], [2, 5, 2], [6, 6, 5], [5, 2, 1], [6, 2, 5]]));
  (function () {
    var rng = createRng(hashSeed(581, "sicbo")), dist = {}, i;
    for (i = 0; i < 21600; i++) { var d = draw(rng, i + 1); dist[d.total] = (dist[d.total] || 0) + 1; }
    t("sample distribution: 21,600 pinned rolls match the frozen counts", JSON.stringify(dist) === JSON.stringify({ 3: 106, 4: 313, 5: 610, 6: 1014, 7: 1472, 8: 2056, 9: 2477, 10: 2652, 11: 2760, 12: 2454, 13: 2191, 14: 1514, 15: 994, 16: 580, 17: 314, 18: 93 }));
  })();
  (function () {
    var cases = [
      [{ big: 10 }, [6, 5, 4], 20, 10], [{ big: 10 }, [3, 3, 3], 0, 10],
      [{ total4: 10 }, [1, 1, 2], 630, 10], [{ single3: 10 }, [3, 5, 2], 20, 10],
      [{ single3: 10 }, [3, 3, 3], 40, 10],
      [{ combo12: 10 }, [1, 2, 6], 70, 10], [{ combo12: 10 }, [1, 1, 6], 0, 10]
    ];
    var all = cases.every(function (cs) { var r = sicReturns(cs[0], cs[1]); return r.totalRet === cs[2] && r.totalStake === cs[3]; });
    var v = sicReturns({ double4: 10, triple4: 10, anytriple: 10 }, [4, 4, 4]);
    var rows = JSON.stringify(v.rows) === JSON.stringify([{ key: "double4", stake: 10, ret: 120 }, { key: "triple4", stake: 10, ret: 1810 }, { key: "anytriple", stake: 10, ret: 320 }]) && v.totalRet === 2250 && v.totalStake === 30;
    var v4 = sicReturns({ small: 5, total10: 5, single6: 5, combo56: 5 }, [4, 5, 6]);
    var rows4 = v4.totalRet === 45 && v4.totalStake === 20 && JSON.stringify(v4.rows.map(function (r) { return r.ret; })) === JSON.stringify([0, 0, 10, 35]);
    t("resolver vectors: 7 single-bet cases + the [4,4,4] triple rows (120/1810/320 = 2250) + the mixed rows (0/0/10/35 = 45)", all && rows && rows4);
  })();
  (function () {
    var e = enumerate(), near = function (x, y) { return Math.abs(x - y) < 1e-9; };
    t("enumeration RTP frozen: even-money/combo 0.972222, single 0.921296, double/any-triple 0.888889, specific triple 0.837963", near(e.rtp.big, 210 / 216) && near(e.rtp.small, e.rtp.big) && near(e.rtp.odd, e.rtp.big) && near(e.rtp.even, e.rtp.big) && near(e.rtp.combo12, e.rtp.big) && near(e.rtp.single1, 0.9212962962962963) && near(e.rtp.double1, 8 / 9) && near(e.rtp.anytriple, 8 / 9) && near(e.rtp.triple1, 0.8379629629629629));
    t("enumeration RTP frozen: totals 4/17 0.875, 5/16 0.888889, 6/15 0.879630, 7/14 0.902778, 8/13 0.875, 9/12 0.925926, 10/11 0.875", near(e.rtp.total4, 0.875) && near(e.rtp.total17, 0.875) && near(e.rtp.total5, 8 / 9) && near(e.rtp.total16, 8 / 9) && near(e.rtp.total6, 0.8796296296296297) && near(e.rtp.total15, e.rtp.total6) && near(e.rtp.total7, 0.9027777777777778) && near(e.rtp.total14, e.rtp.total7) && near(e.rtp.total8, 0.875) && near(e.rtp.total13, 0.875) && near(e.rtp.total9, 0.9259259259259259) && near(e.rtp.total12, e.rtp.total9) && near(e.rtp.total10, 0.875) && near(e.rtp.total11, 0.875));
  })();
  (function () {
    var sum = 0, sym = true, n;
    for (n = 3; n <= 18; n++) { sum += WAYS[n]; if (WAYS[n] !== WAYS[21 - n]) sym = false; }
    var e = enumerate();
    t("ways: sum 216, symmetric n <-> 21-n, TOTAL_PAY symmetric, big/small hit ways 105 each", sum === 216 && sym && TOTAL_PAY[4] === TOTAL_PAY[17] && TOTAL_PAY[10] === TOTAL_PAY[11] && e.hitWays.big === 105 && e.hitWays.small === 105);
  })();
  t("pays frozen: TOTAL_PAY AU table + family gross multiples", TOTAL_PAY[4] === 62 && TOTAL_PAY[5] === 31 && TOTAL_PAY[6] === 18 && TOTAL_PAY[7] === 12 && TOTAL_PAY[8] === 8 && TOTAL_PAY[9] === 7 && TOTAL_PAY[10] === 6 && TOTAL_PAY[11] === 6 && FAMILY.evenMoneyGross === 2 && FAMILY.doubleGross === 12 && FAMILY.anyTripleGross === 32 && FAMILY.tripleGross === 181 && FAMILY.comboGross === 7 && JSON.stringify(FAMILY.singleGrossByCount) === JSON.stringify([0, 2, 3, 4]));
  t("keys frozen: 52 keys in the shipped generation order", KEYS.length === 52 && KEYS[0] === "big" && KEYS[4] === "anytriple" && KEYS[5] === "total4" && KEYS[18] === "total17" && KEYS[19] === "single1" && KEYS[36] === "triple6" && KEYS[37] === "combo12" && KEYS[51] === "combo56");
  (function () {
    var badKey = sicReturnsChecked({ nope: 10 }, [1, 2, 3]);
    var badStake = sicReturnsChecked({ big: 0 }, [1, 2, 3]);
    var badStake2 = sicReturnsChecked({ big: 2.5 }, [1, 2, 3]);
    var badDice = sicReturnsChecked({ big: 10 }, [1, 2, 7]);
    var good = sicReturnsChecked({ big: 10 }, [6, 5, 4]);
    t("validation: unknown key / zero stake / fractional stake / bad die refused; a valid bet resolves", !badKey.ok && badKey.reason === "bad-key" && !badStake.ok && !badStake2.ok && !badDice.ok && good.ok && good.totalRet === 20);
  })();
  (function () {
    var d = draw(createRng(581581), 7);
    t("draw: rollId sicv2-r7, dice are 3 faces 1..6, total is their sum; settle key derives from the rollId", d.rollId === "sicv2-r7" && d.dice.length === 3 && d.dice.every(isFace) && d.total === d.dice[0] + d.dice[1] + d.dice[2] && settleKeyFor(d.rollId) === "sicbo:settle:sicv2-r7");
  })();
  (function () {
    function scenario() { var rng = createRng(hashSeed(99, "sicbo")); return JSON.stringify(drawSeq(rng, 24)); }
    t("determinism: the same seeded stream draws the same roll sequence twice", scenario() === scenario());
  })();
  (function () {
    var t10 = keyInfo("total10"), c12 = keyInfo("combo12"), s3 = keyInfo("single3");
    t("keyInfo from the enumeration: total10 = 27 ways / RTP 0.875, combo12 = 30 ways / 0.972222, single3 = 91 ways", !!t10 && t10.hitWays === 27 && Math.abs(t10.rtp - 0.875) < 1e-9 && !!c12 && c12.hitWays === 30 && Math.abs(c12.rtp - 210 / 216) < 1e-9 && !!s3 && s3.hitWays === 91 && waysFor(10) === 27 && waysFor(18) === 1);
  })();
  (function () {
    var rng = createRng(hashSeed(581002, "sicbo")), okAll = true;
    for (var i = 0; i < 300 && okAll; i++) {
      var d = draw(rng, i + 1).dice;
      var B = { big: 10, total9: 5, single2: 5, combo34: 5 };
      var r = sicReturns(B, d);
      var stakeSum = r.rows.reduce(function (a, x) { return a + x.stake; }, 0);
      if (r.totalStake !== 25 || stakeSum !== 25 || r.totalRet < 0 || Math.floor(r.totalRet) !== r.totalRet) okAll = false;
    }
    t("conservation: rows' stakes always sum to the bet total; returns are non-negative integers", okAll);
  })();
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.SicboCoreV2 = {
  marker: "bn581-core-1",
  TOTAL_PAY: TOTAL_PAY, KEYS: KEYS, WAYS: WAYS, FAMILY: FAMILY,
  validateBets: validateBets, validateDice: validateDice,
  sicReturns: sicReturns, sicReturnsChecked: sicReturnsChecked,
  draw: draw, settleKeyFor: settleKeyFor,
  enumerate: enumerate, keyInfo: keyInfo, waysFor: waysFor,
  hashSeed: hashSeed, createRng: createRng, pinnedSeq: pinnedSeq, drawSeq: drawSeq,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
