/* ===== LotteryCoreV2 (BN-583) =====
   Pure logic core for the 6-digit numbers lottery, rebuilt
   from the BN-583 spec (lottery-03-rebuild-spec.md). No DOM,
   no storage, no coins, and NO randomness of its own: every
   draw / quick pick takes an injected next() stream, and the
   seeded helpers below are the ARCADE_RNG family (module 03)
   verbatim, used only by the fixed vectors / selfTest.

   FROZEN (spec section 3 -- odds, payouts, appearance rates
   and RTP never change):
   - one ticket = 10 coins, a 6-digit number (000000-999999),
     at most 10 tickets per draw;
   - TIERS: full x50,000 / adj (+-1, NON-circular) x12,500 /
     last5 x5,000 / last4 x500 / last3 x50 / last2 x7 /
     last1 x2; each ticket takes its HIGHEST tier only;
   - exact RTP by full enumeration over all 1,000,000 winning
     numbers: a middle ticket (e.g. 500000) totals 453,000
     of multipliers -> RTP 45.3% (breakdown full 1 / adj 2 /
     last5 9 / last4 90 / last3 900 / last2 9,000 /
     last1 90,000); the edge tickets 000000 / 999999 have
     only ONE adjacent number, totalling 440,500 -> RTP
     44.05%. A definition whose recomputed enumeration
     differs from these frozen values is rejected by the
     core (definitionsValid).

   What the rebuild changes (spec sections 1-2, with the
   section-4 inventory settled in STATUS-BN583):
   - the definitions (TIERS / prizeFor / the enumeration)
     and the settlement calculation live in exactly ONE
     place: this core. The shell (module 52) and the lab
     (module 199) delegate here when the core is ready;
     their own copies stay verbatim as fallback only.
   - draws are a pure function draw(next, seq) carrying a
     drawId ("lotteryv2-d<seq>"); quick picks go through
     the core too (quickPick), consuming the SAME single
     gameRng("lottery") stream in the shipped order.
   - settlement moves to the BN-484 keyed path:
     settleKeyFor(drawId) = "lottery:settle:<drawId>",
     passed to ARCADE_gamble.settleBet -- a repeated key
     returns the stored result and moves nothing. The key
     applies to coin and free settlements alike (the
     shipped big-six / sic-bo precedent, BN-582 / BN-581).
   - the shell's finishDraw now records each finished draw
     in the lab (module 199 recordDraw, id = drawId; the
     lab record is idempotent). The lab archive stays
     uncapped, as shipped.
   - rtpFor(ticket) is added beside exactRtp(): exactRtp()
     keeps returning the representative (500000) value and
     registerSim is unchanged; rtpFor exposes the edge
     tickets' 44.05% as a fact.
   - the rules text (module 38) is corrected as a TEXT fix
     only: numbers ARE selectable (input / quick pick), and
     the return reads 45.3% with the edge-ticket note. No
     odds changed. The presentation pricing stays the
     body's flat 340 ms steps as canonical; the lab's
     drawPlan remains a lab-side explanation only.

   The core never pays: settlement stays shell-side
   (module 52 finishDraw -> ARCADE_gamble.settleBet with
   the key above, plus the BN-347 exit refund). */
(function (global) {
"use strict";
var PRICE = 10, MAX_TICKETS = 10;
var TIERS = [
  { id: "full", mult: 50000, label: "全桁一致（1等）" },
  { id: "adj", mult: 12500, label: "前後賞" },
  { id: "last5", mult: 5000, label: "下5桁" },
  { id: "last4", mult: 500, label: "下4桁" },
  { id: "last3", mult: 50, label: "下3桁" },
  { id: "last2", mult: 7, label: "下2桁" },
  { id: "last1", mult: 2, label: "下1桁" }
];
var TIER_BY_ID = {};
TIERS.forEach(function (t) { TIER_BY_ID[t.id] = t; });
function pad6(n) { var s = String(n); while (s.length < 6) s = "0" + s; return s; }
function isNum(x) { return typeof x === "number" && Math.floor(x) === x && x >= 0 && x <= 999999; }
/* Highest applicable tier for ticket t against winning w.
   The adjacent prize is NON-circular: 0 and 999999 are not
   neighbours. */
function prizeFor(t, w) {
  if (!isNum(t) || !isNum(w)) return null;
  if (t === w) return TIERS[0];
  if (Math.abs(t - w) === 1) return TIERS[1];
  var ts = pad6(t), ws = pad6(w);
  for (var k = 5; k >= 1; k--) {
    if (ts.slice(6 - k) === ws.slice(6 - k)) return TIERS[7 - k];
  }
  return null;
}
function prizeChecked(t, w) {
  if (!isNum(t)) return { ok: false, reason: "bad-ticket" };
  if (!isNum(w)) return { ok: false, reason: "bad-win" };
  var p = prizeFor(t, w);
  return { ok: true, tier: p ? { id: p.id, mult: p.mult, label: p.label } : null };
}
/* Full enumeration over all 1,000,000 winning numbers for
   one ticket: { total (multiplier sum), counts per tier }. */
function enumerateFor(t) {
  var counts = { full: 0, adj: 0, last5: 0, last4: 0, last3: 0, last2: 0, last1: 0 }, total = 0;
  for (var w = 0; w < 1000000; w++) {
    var p = prizeFor(t, w);
    if (p) { counts[p.id]++; total += p.mult; }
  }
  return { ticket: t, total: total, counts: counts, rtp: total / 1000000 };
}
var FROZEN_MID = 453000, FROZEN_EDGE = 440500;
var _enumCache = {};
function enumCached(t) { if (!_enumCache[t]) _enumCache[t] = enumerateFor(t); return _enumCache[t]; }
function exactRtp() { return enumCached(500000).total / 1000000; }
function rtpFor(t) { return isNum(t) ? enumCached(t).total / 1000000 : null; }
function definitionsValid() {
  var mid = enumCached(500000), e0 = enumCached(0), e9 = enumCached(999999);
  return mid.total === FROZEN_MID && e0.total === FROZEN_EDGE && e9.total === FROZEN_EDGE &&
    mid.counts.full === 1 && mid.counts.adj === 2 && mid.counts.last5 === 9 && mid.counts.last4 === 90 &&
    mid.counts.last3 === 900 && mid.counts.last2 === 9000 && mid.counts.last1 === 90000 &&
    e0.counts.adj === 1 && e9.counts.adj === 1 && TIERS.length === 7 && PRICE === 10;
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
function quickPick(next) { return Math.floor(next() * 1000000); }
function draw(next, seq) { return { drawId: "lotteryv2-d" + (seq | 0), win: Math.floor(next() * 1000000) }; }
function settleKeyFor(drawId) { return "lottery:settle:" + drawId; }
/* Settlement calculation (shipped finishDraw arithmetic +
   the lab's per-row shape): tickets, win ->
   { totalRet, stake, rows: [{ticket, tier, ret}], best,
     bestTier }. */
function settle(tickets, win) {
  var totalRet = 0, best = 0, bestTier = null, rows = [];
  (tickets || []).forEach(function (t) {
    var p = prizeFor(t, win);
    var ret = p ? p.mult * PRICE : 0;
    if (p) { totalRet += ret; if (p.mult > best) { best = p.mult; bestTier = p; } }
    rows.push({ ticket: t, tier: p ? p.id : null, ret: ret });
  });
  return { totalRet: totalRet, stake: (tickets || []).length * PRICE, rows: rows, best: best, bestTier: bestTier ? { id: bestTier.id, mult: bestTier.mult, label: bestTier.label } : null };
}
function settleChecked(tickets, win) {
  if (!Array.isArray(tickets) || !tickets.length || tickets.length > MAX_TICKETS) return { ok: false, reason: "bad-tickets" };
  for (var i = 0; i < tickets.length; i++) if (!isNum(tickets[i])) return { ok: false, reason: "bad-ticket" };
  if (!isNum(win)) return { ok: false, reason: "bad-win" };
  var s = settle(tickets, win);
  return { ok: true, totalRet: s.totalRet, stake: s.stake, rows: s.rows, best: s.best, bestTier: s.bestTier };
}
function pinnedSeq(seed, n) {
  var rng = createRng(hashSeed(seed, "lottery")), out = [];
  for (var i = 0; i < n; i++) out.push(Math.floor(rng() * 1000000));
  return out;
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  (function () {
    var cases = [
      [123456, 123456, "full"], [123456, 123457, "adj"], [123456, 123455, "adj"],
      [123456, 223456, "last5"], [123456, 123450, null], [0, 1, "adj"], [0, 999999, null],
      [999999, 999998, "adj"], [99999, 100000, "adj"], [100000, 200000, "last5"]
    ];
    t("prize vectors: full/adj/last5/null, non-circular edges (0 vs 999999 -> null), digit-carry adjacency", cases.every(function (c) { var p = prizeFor(c[0], c[1]); return (p ? p.id : null) === c[2]; }));
  })();
  (function () {
    var mid = enumCached(500000);
    t("enumeration (middle ticket 500000): multiplier total 453,000, RTP 0.453, breakdown 1/2/9/90/900/9000/90000", mid.total === 453000 && Math.abs(mid.rtp - 0.453) < 1e-12 && mid.counts.full === 1 && mid.counts.adj === 2 && mid.counts.last5 === 9 && mid.counts.last4 === 90 && mid.counts.last3 === 900 && mid.counts.last2 === 9000 && mid.counts.last1 === 90000);
  })();
  (function () {
    var e0 = enumCached(0), e9 = enumCached(999999);
    t("enumeration (edge tickets 0 / 999999): multiplier total 440,500, RTP 0.4405, adj count 1", e0.total === 440500 && e9.total === 440500 && Math.abs(e0.rtp - 0.4405) < 1e-12 && e0.counts.adj === 1 && e9.counts.adj === 1 && definitionsValid());
  })();
  t("pinned draws: master 1 -> 819951,238435,350889,228824,065469,234559,209016,949371,464652,994605", JSON.stringify(pinnedSeq(1, 10)) === JSON.stringify([819951, 238435, 350889, 228824, 65469, 234559, 209016, 949371, 464652, 994605]));
  t("pinned draws: master 42 -> 302767,695901,351704,309032,084766,404923,439033,869436,476757,712659", JSON.stringify(pinnedSeq(42, 10)) === JSON.stringify([302767, 695901, 351704, 309032, 84766, 404923, 439033, 869436, 476757, 712659]));
  t("pinned draws: master 999 -> 360756,739775,426048,314430,785664,068093,542896,881801,626066,860853", JSON.stringify(pinnedSeq(999, 10)) === JSON.stringify([360756, 739775, 426048, 314430, 785664, 68093, 542896, 881801, 626066, 860853]));
  (function () {
    var rng = createRng(hashSeed(1, "lottery"));
    var qp = [quickPick(rng), quickPick(rng), quickPick(rng)];
    var d = draw(rng, 1);
    t("consumption order: master 1 stream, 3 quick picks then the draw share one stream (tickets 819951/238435/350889, win 228824, drawId lotteryv2-d1)", JSON.stringify(qp) === JSON.stringify([819951, 238435, 350889]) && d.win === 228824 && d.drawId === "lotteryv2-d1" && settleKeyFor(d.drawId) === "lottery:settle:lotteryv2-d1");
  })();
  (function () {
    var s = settle([819951, 819950, 119951], 819951);
    var z = settle([0], 999999);
    t("settle vectors: win 819951 over [819951,819950,119951] -> 675,000 / stake 30 (full+adj+last5); [000000] vs 999999 -> 0 (non-circular)", s.totalRet === 675000 && s.stake === 30 && s.best === 50000 && z.totalRet === 0 && z.rows[0].tier === null);
  })();
  (function () {
    var bad1 = prizeChecked(-1, 5), bad2 = prizeChecked(5, 1000000), bad3 = prizeChecked(1.5, 5), good = prizeChecked(5, 5);
    var badS = settleChecked([1000000], 5), badW = settleChecked([5], -1);
    t("validation: out-of-range / fractional numbers refused by prizeChecked and settleChecked; a valid pair resolves", !bad1.ok && !bad2.ok && !bad3.ok && good.ok && good.tier.id === "full" && !badS.ok && !badW.ok);
  })();
  (function () {
    function scenario() { var rng = createRng(hashSeed(99, "lottery")); var out = []; for (var i = 0; i < 12; i++) out.push(draw(rng, i + 1)); return JSON.stringify(out); }
    t("determinism: the same seeded stream draws the same drawId/win sequence twice", scenario() === scenario());
  })();
  (function () {
    var rng = createRng(hashSeed(999, "lottery")), buckets = [], i;
    for (i = 0; i < 10; i++) buckets.push(0);
    for (i = 0; i < 100000; i++) buckets[Math.floor(Math.floor(rng() * 1000000) / 100000)]++;
    var chi = 0, mn = Infinity, mx = 0;
    buckets.forEach(function (n) { chi += (n - 10000) * (n - 10000) / 10000; if (n < mn) mn = n; if (n > mx) mx = n; });
    t("uniformity: pinned master 999, 100,000 draws, first-digit chi-square 13.43 (df 9), bucket min 9774 / max 10174", Math.abs(chi - 13.43) < 0.5 && mn === 9774 && mx === 10174);
  })();
  (function () {
    var rng = createRng(hashSeed(583002, "lottery")), okAll = true;
    for (var i = 0; i < 300 && okAll; i++) {
      var d = draw(rng, i + 1);
      if (!(d.win >= 0 && d.win <= 999999 && Math.floor(d.win) === d.win)) okAll = false;
      var s = settleChecked([123456, 0, 999999], d.win);
      if (!s.ok || s.stake !== 30 || s.rows.reduce(function (a, x) { return a + x.ret; }, 0) !== s.totalRet || s.totalRet < 0) okAll = false;
    }
    t("conservation/sanity: draws stay in 0..999999; settle rows sum to the total; stakes are tickets x 10", okAll);
  })();
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.LotteryCoreV2 = {
  marker: "bn583-core-1",
  TIERS: TIERS, TIER_BY_ID: TIER_BY_ID, PRICE: PRICE, MAX_TICKETS: MAX_TICKETS,
  FROZEN_MID: FROZEN_MID, FROZEN_EDGE: FROZEN_EDGE,
  pad6: pad6, isNum: isNum, prizeFor: prizeFor, prizeChecked: prizeChecked,
  enumerateFor: enumerateFor, exactRtp: exactRtp, rtpFor: rtpFor, definitionsValid: definitionsValid,
  quickPick: quickPick, draw: draw, settleKeyFor: settleKeyFor, settle: settle, settleChecked: settleChecked,
  hashSeed: hashSeed, createRng: createRng, pinnedSeq: pinnedSeq,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
