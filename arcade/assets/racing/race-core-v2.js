/* RaceCoreV2 (BN-520, clean-room rebuild of the racing titles'
   shared pure logic — module 54's probability layer).
   The positional engine (simulate), the pari-mutuel pool builder
   and every title's odds / payout / return-rate table are NOT
   touched here and never change: this core only replaces how
   ORDERING probabilities are modelled from the win probabilities
   that module 54's estimate() already produces.

   - Generalized Harville with calibrated stage exponents.
     Legacy module 54 used raw Harville (exponent 1 at both the
     second and third stages). The BN-520 calibration round
     (STATUS-BN520, 2026-12-03) ran the shipped engine itself:
     6 frozen keiba fields (generator seeds 101..606) x 2,000
     simulated races each, win probabilities from estimate()
     (K=240). Against the empirical finishing-order frequencies,
     the log-likelihood / SSE optimum was NOT the textbook
     discount (<1): this engine's top order is near-deterministic
     and estimate()'s win probabilities carry a smoothing floor
     for eternal runners-up, so the fitted exponents concentrate
     rather than discount. Frozen values: LAMBDA2 = 3.0,
     LAMBDA3 = 3.5. Measured improvement over raw Harville on the
     calibration set: ordered-pair log-likelihood -15234.3 ->
     -10706.3, ordered-triple log-likelihood -36130.5 ->
     -25648.9, pair SSE 2.1922 -> 1.6784, triple SSE 3.6353 ->
     3.5427 (12,000 races). Exponent 1 reproduces the legacy
     model exactly (the fallback identity).
   - estimate() smoothing constants are gathered here as frozen
     calibration parameters: pseudo-count 10, top2 multiplier
     1.9, top3 multiplier 2.8, prior exponent 3.2. The calibration
     round checked them against the same MC frequencies: the
     estimate top2/top3 maximum deviation was 0.0399 / 0.0379,
     inside the MC noise band of the K=240 estimator itself
     (sigma ~0.032), so the shipped values passed the gate and
     are frozen as-is.
   - raceId determinism: every race card carries a raceId
     (game + race number + card seed + field fingerprint). The
     live race is driven by a dedicated rng stream created from
     the raceId, so the same field + same raceId reproduces the
     same finishing order, times and event list exactly, and a
     restored (unsettled) race card replays identically.
   - Settlement idempotency lives in BN-484's GambleCoreV2
     settled space and is claimed by the connector (module 265)
     once per raceId, so a restored race can never credit twice.
   The core holds no implicit randomness: no Math.random
   anywhere; every stream is created from an explicit seed.
   Odds, payouts, return rates and the base outcome distribution
   are NEVER changed here. */
(function (global) {
"use strict";

/* ---------- seeded rng (same mulberry32 family as BN-484) ---------- */
function hashSeed(a, b) {
  var h = 0x811c9dc5 ^ 0, s = String(a) + "::" + String(b), i;
  for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 16; h = Math.imul(h, 0x21f0aaad); h ^= h >>> 15; h = Math.imul(h, 0x735a2d97); h ^= h >>> 15;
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
  rng.state = function () { return a >>> 0; };
  return rng;
}

/* ---------- frozen calibration (BN-520, 2026-12-03) ---------- */
var LAMBDAS = { lambda2: 3.0, lambda3: 3.5 };
var SMOOTH = { pseudo: 10, top2Mult: 1.9, top3Mult: 2.8, priorExp: 3.2 };
var CALIBRATION = {
  fields: 6, racesPerField: 2000, estimateK: 240,
  pairLLRaw: -15234.3, pairLLCal: -10706.3,
  tripleLLRaw: -36130.5, tripleLLCal: -25648.9,
  pairSSERaw: 2.1922, pairSSECal: 1.6784,
  tripleSSERaw: 3.6353, tripleSSECal: 3.5427,
  top2MaxDev: 0.0399, top3MaxDev: 0.0379
};

/* ---------- generalized Harville ordering probabilities ---------- */
function powSum(p, skip, lam) {
  var s = 0;
  for (var k = 0; k < p.length; k++) {
    if (skip.indexOf(k) >= 0) continue;
    s += Math.pow(Math.max(0, p[k]), lam);
  }
  return s;
}
function harv2(p, i, j, lam) {
  var l = (lam == null ? LAMBDAS.lambda2 : lam);
  if (i === j || !p[i] || !p[j]) return 0;
  var den = powSum(p, [i], l);
  if (den <= 0) return 0;
  return p[i] * (Math.pow(p[j], l) / den);
}
function harv3(p, i, j, k, lam2, lam3) {
  var l3 = (lam3 == null ? LAMBDAS.lambda3 : lam3);
  if (i === j || j === k || i === k || !p[i] || !p[j] || !p[k]) return 0;
  var den = powSum(p, [i, j], l3);
  if (den <= 0) return 0;
  return harv2(p, i, j, lam2) * (Math.pow(p[k], l3) / den);
}
function probTop2(p, i) {
  var s = p[i] || 0;
  for (var j = 0; j < p.length; j++) if (j !== i) s += harv2(p, j, i);
  return s;
}
function probTop3(p, i) {
  var s = probTop2(p, i);
  for (var a = 0; a < p.length; a++) if (a !== i) for (var b = 0; b < p.length; b++) if (b !== i && b !== a) {
    s += harv3(p, a, b, i);
  }
  return s;
}
function wideProb(p, i, j) {
  var s = 0, n = p.length, k;
  for (k = 0; k < n; k++) {
    if (k === i || k === j) continue;
    s += harv3(p, i, j, k) + harv3(p, i, k, j) + harv3(p, j, i, k) + harv3(p, j, k, i) + harv3(p, k, i, j) + harv3(p, k, j, i);
  }
  return s;
}
/* Model probability for a selection; sel = competitor INDEXES
   (ordered for O-kinds); frameOf: index -> frame no. Mirrors the
   legacy module 54 modelProb kind-for-kind. */
function modelProb(kind, sel, p, frameOf) {
  var i, j, s;
  switch (kind) {
    case "win": return p[sel[0]] || 0;
    case "place2": return probTop2(p, sel[0]);
    case "place3": return probTop3(p, sel[0]);
    case "pairO": return harv2(p, sel[0], sel[1]);
    case "pairU": return harv2(p, sel[0], sel[1]) + harv2(p, sel[1], sel[0]);
    case "wide": return wideProb(p, sel[0], sel[1]);
    case "tripleO": return harv3(p, sel[0], sel[1], sel[2]);
    case "tripleU":
      s = 0;
      var perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
      for (var q = 0; q < 6; q++) s += harv3(p, sel[perms[q][0]], sel[perms[q][1]], sel[perms[q][2]]);
      return s;
    case "framePairO": case "framePairU": {
      s = 0;
      var f1 = sel[0], f2 = sel[1];
      for (i = 0; i < p.length; i++) if (frameOf(i) === f1) for (j = 0; j < p.length; j++) if (frameOf(j) === f2 && j !== i) {
        s += harv2(p, i, j);
      }
      if (kind === "framePairU" && f1 !== f2) {
        var s2 = 0;
        for (i = 0; i < p.length; i++) if (frameOf(i) === f2) for (j = 0; j < p.length; j++) if (frameOf(j) === f1 && j !== i) s2 += harv2(p, i, j);
        s += s2;
      }
      return s;
    }
  }
  return 0;
}

/* ---------- raceId ---------- */
function fingerprint(field) {
  var s = "";
  (field || []).forEach(function (c) {
    s += c.num + ":" + Math.round((c.ability || 0) * 1000) + ":" + (c.style || 0) + ":" + Math.round((c.stamina || 0) * 1000) + ":" + Math.round((c.startSkill || 0) * 1000) + ";";
  });
  return ("0000000" + hashSeed(s, "racefp").toString(16)).slice(-8);
}
function raceIdFor(game, raceNo, seed, field) {
  return "racev2-" + String(game || "?") + "-" + String(raceNo || 1) + "-" + String(seed || 0) + "-" + fingerprint(field);
}
function settleKey(raceId) { return "racev2-settle:" + String(raceId); }

global.RaceCoreV2 = {
  version: 2, marker: "bn520-1",
  LAMBDAS: LAMBDAS, SMOOTH: SMOOTH, CALIBRATION: CALIBRATION,
  createRng: createRng, hashSeed: hashSeed,
  harv2: harv2, harv3: harv3, probTop2: probTop2, probTop3: probTop3,
  wideProb: wideProb, modelProb: modelProb,
  fingerprint: fingerprint, raceIdFor: raceIdFor, settleKey: settleKey
};
})(typeof window !== "undefined" ? window : globalThis);
