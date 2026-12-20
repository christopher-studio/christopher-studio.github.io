/* ===== SportsbetCoreV2 (BN-585) =====
   Pure logic core for the fictional-league betting title,
   rebuilt from the BN-585 spec (sportsbet-03-rebuild-spec.md).
   No DOM, no storage, no coins, and no randomness of its own:
   every random draw takes an injected rng() stream, and the
   seeded helpers below are the ARCADE_RNG family (module 03)
   verbatim, used only by the fixed vectors / selfTest.

   FROZEN (spec section 3 -- odds, payouts, appearance rates
   and RTP never change):
   - 10 fictional teams (TEAM_DEFS verbatim); abilities
     atk / def = 0.78 + rng() * 0.5 (0.78..1.28, both);
   - expected goals lh = clamp(1.45 * atkH * defA * 1.15,
     0.25, 4.2), la = clamp(1.45 * atkA * defH * 0.92, 0.2, 3.8);
   - matchProbs: independent Poisson matrix 0..10 x 0..10,
     normalised; markets 1X2 / handicap home -1.5 (gh-ga>=2)
     and away +1.5 (gh-ga<=1) / totals 2.5 (over = total>=3);
   - oddsOf(p) = max(1.02, floor(0.95 / max(0.01, p) * 100) / 100)
     (5% margin, 1.02 floor, 2dp truncation, p floor 0.01);
   - fixtures: three shuffles taking 5 + 5 + 3 = 13 matches
     (duplicate cards allowed, as shipped -- spec section 4-4
     settled as a verbatim freeze in STATUS-BN585);
   - toto: 10 coins per unit, units 1 / 5 / 10; pool =
     round(2,000,000 * (0.8 + rng() * 0.5)) + carry; prize
     pool = pool * 0.5; tier shares 13:60% / 12:15% / 11:15% /
     10:10%; NPC marks = squared probabilities normalised;
     displayed prize = floor(tier pool / max(expected winning
     units, 1)) with the Poisson-binomial distribution over
     per-match hit probabilities; the real division
     (totoPrizes) re-conditions on the actual results;
   - carryover: when no player 13-hit and the expected 13-hit
     count e13 < 1, newCarry = floor(tierPool13 * (1 - e13)),
     else 0;
   - fixed odds: default stake 25; a single settles per ticket;
     a parlay of 2..13 legs pays floor(stake * product of leg
     odds) only when every leg hits;
   - match simulation: goal counts by poisSample (Knuth),
     goal minutes drawn without replacement from 1..90.

   What the rebuild changes (spec sections 1-2, with the
   section-4 inventory settled in STATUS-BN585):
   - the generation / pool / conditional-prize / settlement
     maths live in exactly ONE place: this core. The shell
     (module 59) and the lab (module 205) delegate here when
     the core is ready; their own copies stay verbatim as
     fallback only.
   - rounds are roundId-deterministic: roundId =
     "sportsbetv2-r<round>-c<carry>"; the round's generation
     stream is createRng(hashSeed(roundId, "sportsbet")) and
     its simulation stream is createRng(hashSeed(roundId,
     "sportsbet-sim")) -- the same roundId + the same input
     column reproduces the same teams, cards and results.
     (The shipped game used one stream consumed continuously
     across rounds, which no per-round seed could reproduce.
     The probability / odds formulas are untouched, so the
     RTP harness values do not move.)
   - settlement moves to the BN-484 keyed path:
     settleKeyFor(roundId) = "sportsbet:settle:<roundId>",
     one key per round for all of the round's tickets (the
     shipped bulk-settle shape), free settlements included
     (the BN-581 / BN-582 / BN-584 precedent).
   - on settlement the shell records the round in the lab
     (module 205 recordResults + recordRound, id = roundId,
     idempotent; the lab archive stays uncapped). Standings /
     form stay lab-side only (spec section 4-6).
   - calibration material (model probabilities vs the round's
     realised frequencies) is a read-only face
     (calibrationOf); it never feeds back into prices.

   The core never pays: settlement stays shell-side
   (module 59 settle -> ARCADE_gamble.settleBet with the key
   above; purchases stay spend-at-buy). */
(function (global) {
"use strict";
var TEAM_DEFS = [
  ["ベイポート・マリンズ", "マリンズ"], ["マウンテン・アルパイン", "アルパイン"],
  ["リバーサイド・ユナイテッド", "リバーサイド"], ["オールドタウン・ローバーズ", "ローバーズ"],
  ["サンセット・シティ", "サンセット"], ["ノース・フォレスト", "フォレスト"],
  ["ハーバー・ライトニング", "ライトニング"], ["キャピタル・クラウンズ", "クラウンズ"],
  ["アイランド・ウェーブス", "ウェーブス"], ["バレー・イーグルス", "イーグルス"]
];
var FIXTURES = 13, TOTO_UNIT = 10, TOTO_RETURN = 0.5, MARGIN = 0.95, ODDS_FLOOR = 1.02;
var SHARES = { 13: 0.60, 12: 0.15, 11: 0.15, 10: 0.10 };
var POOL_BASE = 2000000, DEFAULT_STAKE = 25;

function poisPmf(lam, kmax) {
  var p = [Math.exp(-lam)], out = [p[0]];
  for (var k = 1; k <= kmax; k++) { p[0] = p[0] * lam / k; out.push(p[0]); }
  return out;
}
function matchProbs(lh, la) {
  var ph = poisPmf(lh, 10), pa = poisPmf(la, 10);
  var w = 0, d = 0, l = 0, over = 0, hcpH = 0, hcpA = 0, tot = 0;
  for (var gh = 0; gh <= 10; gh++) for (var ga = 0; ga <= 10; ga++) {
    var p = ph[gh] * pa[ga];
    tot += p;
    if (gh > ga) w += p; else if (gh === ga) d += p; else l += p;
    if (gh + ga >= 3) over += p;
    if (gh - ga >= 2) hcpH += p;
    if (gh - ga <= 1) hcpA += p;
  }
  return { w: w / tot, d: d / tot, l: l / tot, over: over / tot, under: 1 - over / tot, hcpH: hcpH / tot, hcpA: hcpA / tot };
}
function oddsOf(p) { return Math.max(1.02, Math.floor(0.95 / Math.max(0.01, p) * 100) / 100); }
function oddsFor(pr) {
  return { "1": oddsOf(pr.w), "0": oddsOf(pr.d), "2": oddsOf(pr.l),
    hcpH: oddsOf(pr.hcpH), hcpA: oddsOf(pr.hcpA), over: oddsOf(pr.over), under: oddsOf(pr.under) };
}
function poisSample(lam, rng) {
  var L = Math.exp(-lam), k = 0, p = 1;
  do { k++; p *= rng(); } while (p > L);
  return k - 1;
}
function poisBinomDist(pHit) {
  var dist = [1];
  pHit.forEach(function (p) {
    var nd = [];
    for (var h = 0; h <= dist.length; h++) nd[h] = (dist[h] || 0) * (1 - p) + (h > 0 ? dist[h - 1] * p : 0);
    dist = nd;
  });
  return dist;
}
function expectedGoals(h, a) {
  return { lh: Math.min(4.2, Math.max(0.25, 1.45 * h.atk * a.def * 1.15)),
           la: Math.min(3.8, Math.max(0.2, 1.45 * a.atk * h.def * 0.92)) };
}
function markProbs(fixtures) {
  return fixtures.map(function (f) {
    var sq = [f.probs.w * f.probs.w, f.probs.d * f.probs.d, f.probs.l * f.probs.l];
    var ss = sq[0] + sq[1] + sq[2];
    return { "1": sq[0] / ss, "0": sq[1] / ss, "2": sq[2] / ss };
  });
}
/* Round generation, verbatim from the shipped newRound():
   teams, then three shuffles taking 5 + 5 + 3 fixtures, then
   the toto pool. Consumes rng in exactly the shipped order,
   so a stream equal to the shipped one reproduces the
   shipped round (the section-5 learning vectors). */
function genRound(rng, carry) {
  carry = carry | 0;
  var teams = TEAM_DEFS.map(function (t) {
    return { name: t[0], short: t[1], atk: 0.78 + rng() * 0.5, def: 0.78 + rng() * 0.5 };
  });
  function shuffled() {
    var a = teams.map(function (_, i) { return i; });
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  var fixtures = [];
  [shuffled(), shuffled(), shuffled()].forEach(function (ord, ri) {
    var n = ri < 2 ? 5 : 3;
    for (var k = 0; k < n; k++) {
      var h = teams[ord[k * 2]], a = teams[ord[k * 2 + 1]];
      var eg = expectedGoals(h, a);
      var pr = matchProbs(eg.lh, eg.la);
      fixtures.push({ h: h, a: a, lh: eg.lh, la: eg.la, probs: pr, odds: oddsFor(pr) });
    }
  });
  var pool = Math.round(POOL_BASE * (0.8 + rng() * 0.5)) + carry;
  var nTickets = Math.floor(pool / TOTO_UNIT);
  var markP = markProbs(fixtures);
  var pHit = fixtures.map(function (f, i) {
    return markP[i]["1"] * f.probs.w + markP[i]["0"] * f.probs.d + markP[i]["2"] * f.probs.l;
  });
  var dist = poisBinomDist(pHit);
  var prizePool = pool * TOTO_RETURN;
  var tiers = {}, tierPools = {};
  [13, 12, 11, 10].forEach(function (h) {
    var exp = nTickets * (dist[h] || 0);
    tierPools[h] = prizePool * SHARES[h];
    tiers[h] = { exp: exp, prize: Math.floor(tierPools[h] / Math.max(exp, 1)) };
  });
  var poolInfo = { pool: pool, carry: carry, prizePool: prizePool, tiers: tiers, tierPools: tierPools, tierPool13: prizePool * 0.60, nTickets: nTickets, markP: markP };
  return { teams: teams, fixtures: fixtures, poolInfo: poolInfo };
}
function simMatch(f, rng) {
  var gh = poisSample(f.lh, rng), ga = poisSample(f.la, rng);
  var events = [];
  var used = {};
  function minute() { var m; do { m = 1 + Math.floor(rng() * 90); } while (used[m]); used[m] = 1; return m; }
  for (var i = 0; i < gh; i++) events.push({ min: minute(), side: "h" });
  for (var j = 0; j < ga; j++) events.push({ min: minute(), side: "a" });
  events.sort(function (x, y) { return x.min - y.min; });
  return { gh: gh, ga: ga, events: events };
}
function signOf(r) { return r.gh > r.ga ? "1" : r.gh === r.ga ? "0" : "2"; }
function legHit(leg, r) {
  if (leg.market === "1x2") return signOf(r) === leg.pick;
  if (leg.market === "hcp") return leg.pick === "H" ? (r.gh - r.ga >= 2) : (r.gh - r.ga <= 1);
  return leg.pick === "O" ? (r.gh + r.ga >= 3) : (r.gh + r.ga <= 2);
}
/* Prize division given the actual results (the shipped
   totoPrizes body, parameterised). */
function totoPrizes(poolInfo, fixtures, results) {
  var q = fixtures.map(function (f, i) { return poolInfo.markP[i][signOf(results[i])]; });
  var distGiven = poisBinomDist(q);
  var prizes = {};
  [13, 12, 11, 10].forEach(function (h) {
    var exp = poolInfo.nTickets * (distGiven[h] || 0);
    prizes[h] = Math.floor(poolInfo.tierPools[h] / Math.max(exp, 1));
  });
  return prizes;
}
/* One ticket's settlement against the round's results.
   toto: hits >= 10 pays prizes[hits] x units. Fixed odds:
   every leg must hit, pays floor(stake x comb). */
function settleTicket(ticket, results, prizes) {
  if (!ticket || !Array.isArray(results)) return null;
  if (ticket.type === "toto") {
    if (!prizes || !Array.isArray(ticket.marks)) return null;
    var hits = 0;
    ticket.marks.forEach(function (mk, i) { if (results[i] && mk === signOf(results[i])) hits++; });
    return { hits: hits, ret: hits >= 10 ? prizes[hits] * ticket.units : 0 };
  }
  if (!Array.isArray(ticket.legs)) return null;
  var all = ticket.legs.every(function (L) { return results[L.fix] && legHit(L, results[L.fix]); });
  return { hits: null, ret: all ? Math.floor(ticket.stake * ticket.comb) : 0 };
}
function carryoverFor(poolInfo, player13) {
  var e13 = poolInfo.tiers[13].exp;
  return (player13 || e13 >= 1) ? 0 : Math.floor(poolInfo.tierPool13 * (1 - e13));
}
function roundIdFor(round, carry) { return "sportsbetv2-r" + (round | 0) + "-c" + (carry | 0); }
function settleKeyFor(roundId) { return "sportsbet:settle:" + roundId; }
/* Read-only calibration material (spec section 2-6): model
   probabilities vs the round's realised sign frequencies.
   Display only -- never fed back into prices. */
function calibrationOf(fixtures, results) {
  if (!Array.isArray(fixtures) || !Array.isArray(results) || fixtures.length !== results.length) return null;
  var n = fixtures.length, mw = 0, md = 0, ml = 0, aw = 0, ad = 0, al = 0;
  fixtures.forEach(function (f, i) {
    mw += f.probs.w; md += f.probs.d; ml += f.probs.l;
    var s = signOf(results[i]);
    if (s === "1") aw++; else if (s === "0") ad++; else al++;
  });
  return { n: n,
    model: { w: mw / n, d: md / n, l: ml / n },
    actual: { w: aw / n, d: ad / n, l: al / n } };
}
function definitionsValid() {
  var shareSum = SHARES[13] + SHARES[12] + SHARES[11] + SHARES[10];
  return TEAM_DEFS.length === 10 && FIXTURES === 13 && TOTO_UNIT === 10 &&
    Math.abs(TOTO_RETURN - 0.5) < 1e-12 && Math.abs(shareSum - 1) < 1e-12 &&
    oddsOf(0.5) === 1.90 && oddsOf(0.25) === 3.80 && oddsOf(0.99) === 1.02 && oddsOf(0.01) === 95.00;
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
function rngForRound(roundId) { return createRng(hashSeed(roundId, "sportsbet")); }
function simRngForRound(roundId) { return createRng(hashSeed(roundId, "sportsbet-sim")); }
/* The section-5 learning vectors, regenerated: the pinned
   master-585 stream is exactly the stream the shipped game
   drew from (ARCADE_RNG.gameRng("sportsbet") at master 585),
   so genRound + a continued sim must reproduce the learning
   round's measured round verbatim. */
function learningVector() {
  var rng = createRng(hashSeed(585, "sportsbet"));
  var R = genRound(rng, 0);
  var results = R.fixtures.map(function (f) { return simMatch(f, rng); });
  var prizes = totoPrizes(R.poolInfo, R.fixtures, results);
  var favMarks = R.fixtures.map(function (f) {
    return f.probs.w >= f.probs.d && f.probs.w >= f.probs.l ? "1" : f.probs.d >= f.probs.l ? "0" : "2";
  });
  var fav = settleTicket({ type: "toto", marks: favMarks, units: 1, stake: 10 }, results, prizes);
  return { round: R, results: results, prizes: prizes, favTicket: fav };
}
function roundSummary(roundId, carry) {
  var R = genRound(rngForRound(roundId), carry);
  var rng = simRngForRound(roundId);
  var results = R.fixtures.map(function (f) { return simMatch(f, rng); });
  return {
    roundId: roundId, pool: R.poolInfo.pool,
    teams: R.teams.map(function (t) { return [t.short, Math.round(t.atk * 10000), Math.round(t.def * 10000)]; }),
    cards: R.fixtures.map(function (f) { return f.h.short + ">" + f.a.short; }),
    scores: results.map(function (r) { return r.gh + ":" + r.ga; }),
    prizes: totoPrizes(R.poolInfo, R.fixtures, results)
  };
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  function close(a, b, eps) { return Math.abs(a - b) <= (eps || 1e-9); }
  t("function vectors: oddsOf(0.5)=1.90 / oddsOf(0.25)=3.80 / oddsOf(0.99)=1.02 / oddsOf(0.01)=95.00",
    oddsOf(0.5) === 1.90 && oddsOf(0.25) === 3.80 && oddsOf(0.99) === 1.02 && oddsOf(0.01) === 95.00);
  (function () {
    var pr = matchProbs(1.45, 1.45);
    t("function vectors: matchProbs(1.45,1.45) w 0.37612 / d 0.24776 / l 0.37612 / over 0.55404 / under 0.44596 / hcpH 0.17734 / hcpA 0.82266",
      close(pr.w, 0.37612, 1e-5) && close(pr.d, 0.24776, 1e-5) && close(pr.l, 0.37612, 1e-5) &&
      close(pr.over, 0.55404, 1e-5) && close(pr.under, 0.44596, 1e-5) && close(pr.hcpH, 0.17734, 1e-5) && close(pr.hcpA, 0.82266, 1e-5));
  })();
  (function () {
    var V = learningVector(), R = V.round;
    var tm = {};
    R.teams.forEach(function (x) { tm[x.short] = x; });
    var want = { "マリンズ": [0.8547, 1.2260], "アルパイン": [0.8453, 0.9365], "リバーサイド": [1.1040, 1.2593], "ローバーズ": [1.2395, 0.8915], "サンセット": [1.0233, 1.0872], "フォレスト": [0.8464, 1.1259], "ライトニング": [0.9026, 1.0664], "クラウンズ": [0.8920, 1.0994], "ウェーブス": [1.2694, 1.1665], "イーグルス": [0.9286, 0.9268] };
    var okT = Object.keys(want).every(function (k) { return tm[k] && close(tm[k].atk, want[k][0], 5e-5) && close(tm[k].def, want[k][1], 5e-5); });
    var f0 = R.fixtures[0];
    t("learning vector: team abilities (master 585, all 10 teams) + fixture 1 Crowns vs Rovers lh 1.3261 / la 1.8180, probs w 0.2804 / d 0.2292 / l 0.4903, odds 3.38 / 4.14 / 1.93 / hcpH 7.89 / hcpA 1.08 / over 1.56 / under 2.42",
      okT && f0.h.short === "クラウンズ" && f0.a.short === "ローバーズ" &&
      close(f0.lh, 1.3261, 5e-5) && close(f0.la, 1.8180, 5e-5) &&
      close(f0.probs.w, 0.2804, 5e-5) && close(f0.probs.d, 0.2292, 5e-5) && close(f0.probs.l, 0.4903, 5e-5) &&
      f0.odds["1"] === 3.38 && f0.odds["0"] === 4.14 && f0.odds["2"] === 1.93 &&
      f0.odds.hcpH === 7.89 && f0.odds.hcpA === 1.08 && f0.odds.over === 1.56 && f0.odds.under === 2.42);
    var f9 = R.fixtures[9];
    t("learning vector: fixture 10 Rovers vs Riverside lh 2.6029 / la 1.3129, w 0.6513, odds 1 = 1.45",
      f9.h.short === "ローバーズ" && f9.a.short === "リバーサイド" &&
      close(f9.lh, 2.6029, 5e-5) && close(f9.la, 1.3129, 5e-5) && close(f9.probs.w, 0.6513, 5e-5) && f9.odds["1"] === 1.45);
    var pi = R.poolInfo;
    t("learning vector: pool 1,683,694 / expected units 168,369 / prize pool 841,847; displayed prizes 13:505,108 12:7,684 11:808 10:93",
      pi.pool === 1683694 && pi.nTickets === 168369 && pi.prizePool === 841847 &&
      pi.tiers[13].prize === 505108 && pi.tiers[12].prize === 7684 && pi.tiers[11].prize === 808 && pi.tiers[10].prize === 93);
    var scores = V.results.map(function (r) { return r.gh + ":" + r.ga; }).join(", ");
    var signs = V.results.map(signOf).join("");
    var ev0 = V.results[0].events.map(function (e) { return e.side + " " + e.min; }).join(", ");
    t("learning vector: results 3:3, 0:1, 1:3, 1:1, 0:1, 2:3, 2:1, 2:1, 2:3, 2:4, 1:3, 3:1, 3:0 / signs 0220221122211 / fixture-1 goal minutes a 5, a 18, a 41, h 71, h 78, h 90",
      scores === "3:3, 0:1, 1:3, 1:1, 0:1, 2:3, 2:1, 2:1, 2:3, 2:4, 1:3, 3:1, 3:0" &&
      signs === "0220221122211" && ev0 === "a 5, a 18, a 41, h 71, h 78, h 90");
    t("learning vector: conditional prizes 13:505,108 12:48,038 11:3,023 10:231; favourite-mark ticket hits 6 and pays 0",
      V.prizes[13] === 505108 && V.prizes[12] === 48038 && V.prizes[11] === 3023 && V.prizes[10] === 231 &&
      V.favTicket.hits === 6 && V.favTicket.ret === 0);
  })();
  (function () {
    var a = JSON.stringify(roundSummary("sportsbetv2-r7-c0", 0));
    var b = JSON.stringify(roundSummary("sportsbetv2-r7-c0", 0));
    var R = genRound(rngForRound("sportsbetv2-r7-c0"), 0);
    t("roundId determinism: same roundId + carry reproduces teams / cards / scores / prizes verbatim; roundId and settle key shapes",
      a === b && R.fixtures.length === 13 && R.teams.length === 10 &&
      roundIdFor(7, 0) === "sportsbetv2-r7-c0" && settleKeyFor("sportsbetv2-r7-c0") === "sportsbet:settle:sportsbetv2-r7-c0");
  })();
  (function () {
    var R = genRound(rngForRound("sportsbetv2-r3-c120"), 120);
    var okP = R.fixtures.every(function (f) {
      return close(f.probs.w + f.probs.d + f.probs.l, 1, 1e-9) && close(f.probs.over + f.probs.under, 1, 1e-9);
    });
    var dist = poisBinomDist(R.poolInfo.markP.map(function (m, i) {
      return m["1"] * R.fixtures[i].probs.w + m["0"] * R.fixtures[i].probs.d + m["2"] * R.fixtures[i].probs.l;
    }));
    var dsum = dist.reduce(function (x, y) { return x + y; }, 0);
    t("conservation: every fixture w+d+l = 1 and over+under = 1; the Poisson-binomial distribution sums to 1",
      okP && close(dsum, 1, 1e-9));
  })();
  (function () {
    var okO = true;
    for (var p = 0.005; p <= 1.0001; p += 0.005) {
      var o = oddsOf(p);
      /* the 1.02 floor binds for p >~ 0.93 by design (the
         shipped floor); the margin bound applies elsewhere */
      if (!(o >= 1.02) || (o > 1.02 && o * Math.max(0.01, p) > 0.95 + 0.01)) okO = false;
    }
    var prev = Infinity, mono = true;
    [0.05, 0.1, 0.2, 0.35, 0.5, 0.7, 0.9].forEach(function (p) { var o = oddsOf(p); if (o > prev) mono = false; prev = o; });
    t("odds sanity: every odds >= 1.02, odds x p <= 0.95 + truncation slack, odds non-increasing in p",
      okO && mono);
  })();
  (function () {
    var res = [{ gh: 2, ga: 0, events: [] }, { gh: 1, ga: 1, events: [] }];
    var tk = { type: "odds", legs: [{ fix: 0, market: "1x2", pick: "1" }, { fix: 1, market: "tot", pick: "U" }], comb: 2.5, stake: 100 };
    var hit = settleTicket(tk, res, null);
    var miss = settleTicket({ type: "odds", legs: [{ fix: 0, market: "1x2", pick: "2" }], comb: 3, stake: 100 }, res, null);
    var toto = settleTicket({ type: "toto", marks: ["1", "0"], units: 5, stake: 50 },
      [{ gh: 1, ga: 0, events: [] }, { gh: 0, ga: 0, events: [] }].concat(res), { 13: 0, 12: 0, 11: 0, 10: 7 });
    t("settleTicket: parlay pays floor(stake x comb) only when every leg hits; a miss pays 0; toto below 10 hits pays 0",
      hit.ret === 250 && miss.ret === 0 && toto.hits === 2 && toto.ret === 0);
  })();
  (function () {
    var rng = rngForRound("sportsbetv2-r11-c0");
    var R = genRound(rngForRound("sportsbetv2-r11-c0"), 0);
    var okS = R.fixtures.every(function (f) {
      var r = simMatch(f, rng);
      var mins = r.events.map(function (e) { return e.min; });
      return r.events.length === r.gh + r.ga &&
        mins.every(function (m) { return m >= 1 && m <= 90; }) &&
        new Set(mins).size === mins.length &&
        mins.slice().sort(function (x, y) { return x - y; }).join(",") === mins.join(",");
    });
    t("termination space: every simulated match ends with unique minutes in 1..90, sorted, count = goals",
      okS);
  })();
  (function () {
    var cal = calibrationOf(
      [{ probs: { w: 0.5, d: 0.25, l: 0.25 } }, { probs: { w: 0.25, d: 0.25, l: 0.5 } }],
      [{ gh: 1, ga: 0 }, { gh: 0, ga: 0 }]);
    t("calibrationOf: model means vs realised frequencies, read-only shape",
      cal && cal.n === 2 && close(cal.model.w, 0.375) && close(cal.actual.w, 0.5) && close(cal.actual.d, 0.5) &&
      definitionsValid());
  })();
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.SportsbetCoreV2 = {
  marker: "bn585-core-1",
  TEAM_DEFS: TEAM_DEFS, FIXTURES: FIXTURES, TOTO_UNIT: TOTO_UNIT, TOTO_RETURN: TOTO_RETURN,
  MARGIN: MARGIN, ODDS_FLOOR: ODDS_FLOOR, SHARES: SHARES, POOL_BASE: POOL_BASE, DEFAULT_STAKE: DEFAULT_STAKE,
  poisPmf: poisPmf, matchProbs: matchProbs, oddsOf: oddsOf, oddsFor: oddsFor, poisSample: poisSample,
  poisBinomDist: poisBinomDist, expectedGoals: expectedGoals, markProbs: markProbs,
  genRound: genRound, simMatch: simMatch, signOf: signOf, legHit: legHit,
  totoPrizes: totoPrizes, settleTicket: settleTicket, carryoverFor: carryoverFor,
  roundIdFor: roundIdFor, settleKeyFor: settleKeyFor, calibrationOf: calibrationOf,
  definitionsValid: definitionsValid,
  hashSeed: hashSeed, createRng: createRng, rngForRound: rngForRound, simRngForRound: simRngForRound,
  learningVector: learningVector, roundSummary: roundSummary,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
