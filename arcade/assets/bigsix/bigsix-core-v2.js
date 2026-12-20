/* ===== BigSixCoreV2 (BN-582) =====
   Pure logic core for the Big Six wheel, rebuilt from the
   BN-582 spec (bigsix-03-rebuild-spec.md). No DOM, no
   storage, no coins, and NO randomness of its own: every
   draw takes an injected next() stream, and the seeded
   helpers below are the ARCADE_RNG family (module 03)
   verbatim, used only by the fixed vectors / selfTest.

   FROZEN (spec section 3 -- odds, payouts, appearance
   rates and RTP never change):
   - SPOTS: s1 $1 pay 1 x23, s2 $2 pay 2 x15, s5 $5 pay 5
     x8, s10 $10 pay 10 x4, s20 $20 pay 20 x2, joker JOKER
     pay 40 x1, logo LOGO pay 40 x1 (54 segments total);
   - per-spot RTP = count x (1 + pay) / 54 =
     85.19 / 83.33 / 88.89 / 81.48 / 77.78 / 75.93 / 75.93 %
     (a definition whose recomputed RTP differs from these
     frozen values is rejected by the core at load);
   - SEGMENTS: the shipped layout -- the SPOTS multiset
     spread by the fixed-seed CZ.rng(20261115) Fisher-Yates
     shuffle (section 4-2 of the spec settled this order
     as canonical; the regulated clockwise order was NOT
     adopted);
   - the gross return formula stake x (1 + pay) on the
     stopped spot only.

   What the rebuild changes (spec sections 1-2, with the
   section-4 inventory settled in STATUS-BN582):
   - the definitions (SPOTS / SEGMENTS) and the resolver
     live in exactly ONE place: this core. The shell
     (module 51) and the lab (module 194) delegate here
     when the core is ready; their own copies stay
     verbatim as fallback only.
   - draws are a pure function draw(next, seq) carrying a
     spinId ("bigsixv2-s<seq>"); the shell's spin sequence
     is persisted (arcade-cz2-bigsix-spinseq-v1) so spinIds
     and settlement keys stay unique across reloads.
   - settlement moves to the BN-484 keyed path:
     settleKeyFor(spinId) = "bigsix:settle:<spinId>",
     passed to ARCADE_gamble.settleBet (module 245
     wrapper) -- a repeated key returns the stored result
     and moves nothing. The key applies to coin and free
     settlements alike (the shipped craps / sic-bo
     precedent, BN-579 / BN-581).
   - the shell's spin() now records each finished spin in
     the lab (module 194 recordSpin, id = spinId; the lab
     record is idempotent, so no double recording). The
     lab history stays uncapped, as shipped.
   - the rules text (module 38) RTP range is corrected
     as a TEXT fix only: 77.78-88.89% -> 75.93-88.89%
     (the true minimum is the JOKER / LOGO 75.93%). No
     odds changed.

   The core never pays: settlement stays shell-side
   (module 51 spin() -> ARCADE_gamble.settleBet with the
   key above, plus the BN-347 exit refund). */
(function (global) {
"use strict";
var SPOTS = [
  { key: "s1", label: "$1", pay: 1, count: 23, color: "#e8e4da", ink: "#26262e" },
  { key: "s2", label: "$2", pay: 2, count: 15, color: "#3f7fbf", ink: "#ffffff" },
  { key: "s5", label: "$5", pay: 5, count: 8, color: "#c9a227", ink: "#26262e" },
  { key: "s10", label: "$10", pay: 10, count: 4, color: "#7a4fa3", ink: "#ffffff" },
  { key: "s20", label: "$20", pay: 20, count: 2, color: "#c0272d", ink: "#ffffff" },
  { key: "joker", label: "JOKER", pay: 40, count: 1, color: "#ffd94d", ink: "#26262e" },
  { key: "logo", label: "LOGO", pay: 40, count: 1, color: "#2e9e6b", ink: "#ffffff" }
];
var SPOT_BY_KEY = {};
SPOTS.forEach(function (s) { SPOT_BY_KEY[s.key] = s; });
var SEG_COUNT = 54;
/* Frozen per-spot RTP (count x (1 + pay) / 54), checked
   exactly at load: a definition that recomputes to
   anything else is not this wheel. */
var FROZEN_RTP = { s1: 46 / 54, s2: 45 / 54, s5: 48 / 54, s10: 44 / 54, s20: 42 / 54, joker: 41 / 54, logo: 41 / 54 };
function rtpOf(key) { var s = SPOT_BY_KEY[key]; return s ? s.count * (1 + s.pay) / SEG_COUNT : null; }
function definitionsValid() {
  var total = 0;
  for (var i = 0; i < SPOTS.length; i++) {
    total += SPOTS[i].count;
    if (Math.abs(rtpOf(SPOTS[i].key) - FROZEN_RTP[SPOTS[i].key]) > 1e-12) return false;
  }
  return total === SEG_COUNT;
}
/* --- ARCADE_RNG family (module 03 verbatim) --- */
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
/* The 54-segment layout: the SPOTS multiset spread by the
   fixed-seed (20261115) Fisher-Yates shuffle -- the exact
   shipped construction, now canonical here. */
var SEGMENTS = (function () {
  var list = [];
  SPOTS.forEach(function (s) { for (var i = 0; i < s.count; i++) list.push(s.key); });
  var rng = createRng(20261115);
  for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; }
  return list;
})();
function isInt(x) { return typeof x === "number" && Math.floor(x) === x; }
/* Bet validation: the core refuses keys outside SPOTS
   and non-positive / non-integer stakes. The shipped UI
   only ever generates valid keys, so this is a defence
   layer and changes no live behaviour. */
function validateBets(B) {
  if (!B || typeof B !== "object" || Array.isArray(B)) return { ok: false, reason: "bad-bets" };
  var ks = Object.keys(B);
  for (var i = 0; i < ks.length; i++) {
    if (!SPOT_BY_KEY[ks[i]]) return { ok: false, reason: "bad-key" };
    if (!isInt(B[ks[i]]) || B[ks[i]] <= 0) return { ok: false, reason: "bad-stake" };
  }
  return { ok: true };
}
/* The resolver (shipped module 51 bigsixReturn, with the
   lab's rows): B = {key: stake}, segKey ->
   { totalRet, totalStake, rows: [{key, stake, ret}] }. */
function ret(B, segKey) {
  var totalStake = 0, totalRet = 0, rows = [];
  Object.keys(B).forEach(function (k) {
    var s = B[k] || 0;
    if (!s) return;
    totalStake += s;
    var r = k === segKey ? s * (1 + SPOT_BY_KEY[k].pay) : 0;
    totalRet += r;
    rows.push({ key: k, stake: s, ret: r });
  });
  return { totalRet: totalRet, totalStake: totalStake, rows: rows };
}
function retChecked(B, segKey) {
  var vb = validateBets(B); if (!vb.ok) return vb;
  if (!SPOT_BY_KEY[segKey]) return { ok: false, reason: "bad-seg" };
  var r = ret(B, segKey);
  return { ok: true, totalRet: r.totalRet, totalStake: r.totalStake, rows: r.rows };
}
/* One draw from an injected stream (spec 2-2): the index
   is drawn first, the wheel animation is the shell's. */
function draw(next, seq) {
  var idx = Math.floor(next() * SEG_COUNT);
  return { spinId: "bigsixv2-s" + (seq | 0), idx: idx, key: SEGMENTS[idx] };
}
function settleKeyFor(spinId) { return "bigsix:settle:" + spinId; }
/* Algebraic check: the total gross return of a unit bet
   on one spot over all 54 segments, from the resolver
   itself -- equals count x (1 + pay), i.e. RTP x 54. */
function cycleReturn(key) {
  var B = {}; B[key] = 1;
  var sum = 0;
  for (var i = 0; i < SEG_COUNT; i++) sum += ret(B, SEGMENTS[i]).totalRet;
  return sum;
}
function pinnedIdx(seed, n) {
  var rng = createRng(hashSeed(seed, "bigsix")), out = [];
  for (var i = 0; i < n; i++) out.push(draw(rng, i + 1).idx);
  return out;
}
function drawSeq(next, n) { var out = []; for (var i = 0; i < n; i++) out.push(draw(next, i + 1)); return out; }
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  t("segments frozen: the 54-segment layout matches the shipped shuffle list verbatim", JSON.stringify(SEGMENTS) === JSON.stringify(["s1", "s2", "s5", "s2", "s10", "s2", "s2", "s5", "s10", "joker", "s1", "s2", "s1", "s1", "s20", "s1", "s2", "s1", "s1", "s5", "s2", "s2", "s10", "s1", "s2", "s1", "s1", "s2", "s1", "s1", "s2", "s1", "s1", "s5", "s1", "s5", "s1", "s1", "s2", "s1", "s2", "s1", "s2", "s5", "s1", "s2", "s5", "s10", "s20", "logo", "s1", "s1", "s5", "s1"]));
  (function () {
    var counts = {};
    SEGMENTS.forEach(function (k) { counts[k] = (counts[k] || 0) + 1; });
    t("counts frozen: s1 23 / s2 15 / s5 8 / s10 4 / s20 2 / joker 1 / logo 1, total 54", counts.s1 === 23 && counts.s2 === 15 && counts.s5 === 8 && counts.s10 === 4 && counts.s20 === 2 && counts.joker === 1 && counts.logo === 1 && SEGMENTS.length === 54 && definitionsValid());
  })();
  (function () {
    var near = function (x, y) { return Math.abs(x - y) < 1e-12; };
    t("RTP frozen: 85.19 / 83.33 / 88.89 / 81.48 / 77.78 / 75.93 / 75.93 %", near(rtpOf("s1"), 46 / 54) && near(rtpOf("s2"), 45 / 54) && near(rtpOf("s5"), 48 / 54) && near(rtpOf("s10"), 44 / 54) && near(rtpOf("s20"), 42 / 54) && near(rtpOf("joker"), 41 / 54) && near(rtpOf("logo"), 41 / 54));
  })();
  (function () {
    var a = ret({ s1: 10, s5: 10 }, "s5");
    var b = ret({ joker: 10 }, "joker");
    var c = ret({ s1: 10 }, "s2");
    var rows = JSON.stringify(a.rows) === JSON.stringify([{ key: "s1", stake: 10, ret: 0 }, { key: "s5", stake: 10, ret: 60 }]);
    t("resolver vectors: {s1:10,s5:10} on s5 -> 60/20 with rows; {joker:10} on joker -> 410/10; {s1:10} on s2 -> 0/10", a.totalRet === 60 && a.totalStake === 20 && rows && b.totalRet === 410 && b.totalStake === 10 && c.totalRet === 0 && c.totalStake === 10);
  })();
  (function () {
    var all = { s1: 10, s2: 10, s5: 10, s10: 10, s20: 10, joker: 10, logo: 10 }, sum = 0;
    for (var i = 0; i < SEG_COUNT; i++) sum += ret(all, SEGMENTS[i]).totalRet;
    /* per segment: 10 x sum over spots of (1+pay) for the stopped spot,
       totalled = 10 x (46+45+48+44+42+41+41) = 3070 */
    t("cycle check: a 10-on-every-spot bet returns 3070 in total over all 54 stops (the frozen RTP sum)", sum === 3070 && SPOTS.every(function (s) { return cycleReturn(s.key) === s.count * (1 + s.pay); }));
  })();
  t("pinned draws: master 1 -> idx 17,30,1,51,45,42,13,49,53,15 (keys s1,s2,s2,s1,s2,s2,s1,logo,s1,s1)", JSON.stringify(pinnedIdx(1, 10)) === JSON.stringify([17, 30, 1, 51, 45, 42, 13, 49, 53, 15]) && JSON.stringify(pinnedIdx(1, 10).map(function (i) { return SEGMENTS[i]; })) === JSON.stringify(["s1", "s2", "s2", "s1", "s2", "s2", "s1", "logo", "s1", "s1"]));
  t("pinned draws: master 42 -> idx 28,26,0,7,35,4,45,51,42,31 (keys s1,s1,s1,s5,s5,s10,s2,s1,s2,s1)", JSON.stringify(pinnedIdx(42, 10)) === JSON.stringify([28, 26, 0, 7, 35, 4, 45, 51, 42, 31]) && JSON.stringify(pinnedIdx(42, 10).map(function (i) { return SEGMENTS[i]; })) === JSON.stringify(["s1", "s1", "s1", "s5", "s5", "s10", "s2", "s1", "s2", "s1"]));
  (function () {
    var rng = createRng(hashSeed(999, "bigsix")), seg = [], i;
    for (i = 0; i < SEG_COUNT; i++) seg.push(0);
    for (i = 0; i < 54000; i++) seg[Math.floor(rng() * SEG_COUNT)]++;
    var chi = 0, mn = Infinity, mx = 0;
    seg.forEach(function (n) { chi += (n - 1000) * (n - 1000) / 1000; if (n < mn) mn = n; if (n > mx) mx = n; });
    t("uniformity: pinned master 999, 54,000 draws, chi-square 58.26 (df 53), per-segment min 927 / max 1067", Math.abs(chi - 58.26) < 0.5 && mn === 927 && mx === 1067);
  })();
  (function () {
    var badKey = retChecked({ nope: 10 }, "s1");
    var badStake = retChecked({ s1: 0 }, "s1");
    var badStake2 = retChecked({ s1: 2.5 }, "s1");
    var badSeg = retChecked({ s1: 10 }, "nope");
    var good = retChecked({ s1: 10 }, "s1");
    t("validation: unknown key / zero stake / fractional stake / bad segment refused; a valid bet resolves", !badKey.ok && badKey.reason === "bad-key" && !badStake.ok && !badStake2.ok && !badSeg.ok && good.ok && good.totalRet === 20);
  })();
  (function () {
    var d = draw(createRng(582582), 7);
    t("draw: spinId bigsixv2-s7, idx in 0..53, key is SEGMENTS[idx]; settle key derives from the spinId", d.spinId === "bigsixv2-s7" && d.idx >= 0 && d.idx < 54 && d.key === SEGMENTS[d.idx] && settleKeyFor(d.spinId) === "bigsix:settle:bigsixv2-s7");
  })();
  (function () {
    function scenario() { var rng = createRng(hashSeed(99, "bigsix")); return JSON.stringify(drawSeq(rng, 24)); }
    t("determinism: the same seeded stream draws the same spin sequence twice", scenario() === scenario());
  })();
  (function () {
    var rng = createRng(hashSeed(582002, "bigsix")), okAll = true;
    for (var i = 0; i < 300 && okAll; i++) {
      var d = draw(rng, i + 1);
      var r = ret({ s1: 10, s5: 5, joker: 5 }, d.key);
      var stakeSum = r.rows.reduce(function (a, x) { return a + x.stake; }, 0);
      if (r.totalStake !== 20 || stakeSum !== 20 || r.totalRet < 0 || Math.floor(r.totalRet) !== r.totalRet) okAll = false;
    }
    t("conservation: rows' stakes always sum to the bet total; returns are non-negative integers", okAll);
  })();
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.BigSixCoreV2 = {
  marker: "bn582-core-1",
  SPOTS: SPOTS, SPOT_BY_KEY: SPOT_BY_KEY, SEGMENTS: SEGMENTS, SEG_COUNT: SEG_COUNT,
  FROZEN_RTP: FROZEN_RTP, rtpOf: rtpOf, definitionsValid: definitionsValid,
  validateBets: validateBets, ret: ret, retChecked: retChecked,
  draw: draw, settleKeyFor: settleKeyFor, cycleReturn: cycleReturn,
  hashSeed: hashSeed, createRng: createRng, pinnedIdx: pinnedIdx, drawSeq: drawSeq,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
