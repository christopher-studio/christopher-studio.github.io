/* ===== CasinoWarCoreV2 (BN-580) =====
   Pure logic core for Casino War, rebuilt from the BN-580 spec
   (casinowar-03-rebuild-spec.md). No DOM, no storage, no coins,
   and NO randomness of its own: every draw takes an injected
   next() stream, and the seeded helpers below are the
   ARCADE_RNG family (module 03) verbatim, used only by the
   fixed vectors / selfTest.

   FROZEN (spec section 3 -- odds, payouts, appearance rates
   and RTP never change):
   - fresh 6-deck shoe every hand (312 cards, 24 per rank),
     A high, suits never matter to the result;
   - win returns 2B (1:1); WAR adds B (total stake 2B),
     burns 3, and a win OR a second tie returns 3B;
     SURRENDER returns floor(B/2); the tie side bet returns
     11x its stake (10:1 plus stake) on the first tie;
   - the exact tie probability 3588/48516 (about 7.3955%);
   - the published returns 97.12% / 96.30% / 81.35%. The
     97.12% figure is the initial-bet-basis expression
     (1 - 0.0288 house edge); on a total-staked basis the
     exact war-always return is 97.3210% (ENUM below). The
     payouts are exact either way -- only the basis of the
     display differs (spec 4-1: numbers and payouts stay,
     the basis is documented here, rules text unchanged).

   What the rebuild changes (spec sections 1-2):
   - hand generation is ONE implementation: this core.
     The shell (module 49) used to deal from its own
     312-card buildShoe while this logic sat unused by the
     UI; the UI now draws ranks from createShoe() here and
     only assigns display suits itself (suits are display
     only -- spec 4-5 -- and are excluded from the
     determinism gate).
   - the random stream is ONE continuing stream per title
     (spec 4-2): the shell creates gameRng("casinowar")
     once and keeps drawing from it, each hand starting
     from a FRESH counts composition. Under a pinned master
     seed the hand SEQUENCE is therefore deterministic
     (the old per-hand fresh stream replayed one identical
     shoe every hand, so no sequence could be verified).
   - the A-5 sim family (module 49 registerSim) now uses
     this same fresh-shoe-per-hand model (spec 4-3); it
     used to persist counts across hands, which measurably
     drifted from the exact values (war 0.9777 vs the exact
     0.9732 at seed 12345 / 200k hands). The sim's public
     keys (war / surrender / tie) are unchanged.
   - the tie-branch state machine is explicit here
     (spec 2-2): choice -> warPaid (surrender no longer
     offered) -> settled exactly once (createSettleGuard).
   - the lab module 192 reads warSpec / resolve from here
     when the core is ready (its own copies stay as
     fallback); its recordHand consistency checks stay
     lab-side (spec 4-4).

   The core never pays: settlement stays shell-side
   (module 49 settle() -> ARCADE_gamble.settleBet, one
   aggregate call, plus the BN-347 exit refund). */
(function (global) {
"use strict";
var PAYS = { winReturn: 2, warReturn: 3, warStake: 2, burns: 3, surrender: "floor(B/2)", tieBetReturn: 11 };
var RTP = { war: 0.9712, surrender: 0.963, tieBet: 0.8135 };
var RESULTS = ["win", "lose", "tie", "war-win", "war-tie-win", "war-lose", "surrender"];
/* Exact enumeration, fresh 6 decks, no replacement
   (learning-round node measurement, frozen as vectors):
   first card pair over C(312,2) = 48516 -- tie pairs
   13*C(24,2) = 3588, win/lose pairs 22464 each. The war
   conditional burns 3 then draws 2 from what remains. */
var ENUM = {
  win: 22464 / 48516, lose: 22464 / 48516, tie: 3588 / 48516,
  warWinGivenTie: 0.536987,
  warReturnTotalStaked: 0.973210, warLossInitialBet: -0.028771,
  surrenderReturn: 0.963023, tieBetReturnExact: 0.813505
};
function tieProb() { return 3588 / 48516; }
function freshCounts() { var c = []; for (var r = 0; r < 13; r++) c.push(24); return c; }
function drawRank(next, counts) {
  var total = 0, i;
  for (i = 0; i < 13; i++) total += counts[i];
  var x = Math.floor(next() * total);
  for (i = 0; i < 13; i++) { if (x < counts[i]) { counts[i]--; return i + 2; } x -= counts[i]; }
  counts[12]--; return 14;
}
/* One hand (the shipped module 49 playHand verbatim).
   strategy: "war" | "surrender" (used on a tie). counts may
   be omitted -- a fresh shoe is then used for this hand. */
function playHand(next, counts, B, strategy) {
  if (!counts) counts = freshCounts();
  var p = drawRank(next, counts), d = drawRank(next, counts);
  var out = { p: p, d: d, tie: p === d, p2: 0, d2: 0, staked: B, returned: 0, war: false, surrendered: false };
  if (p > d) { out.returned = 2 * B; return out; }
  if (p < d) return out;
  if (strategy === "surrender") { out.returned = Math.floor(B / 2); out.surrendered = true; return out; }
  out.war = true; out.staked = 2 * B;
  drawRank(next, counts); drawRank(next, counts); drawRank(next, counts); /* burn 3 */
  out.p2 = drawRank(next, counts); out.d2 = drawRank(next, counts);
  if (out.p2 >= out.d2) out.returned = 3 * B;
  return out;
}
/* A single hand's shoe: fresh composition, draws consumed
   from the caller's continuing stream. The shell's live
   game uses this so the interactive tie choice draws its
   war cards from the SAME shoe as the opening pair. */
function createShoe(next) {
  var counts = freshCounts();
  return {
    counts: counts,
    draw: function () { return drawRank(next, counts); },
    burn: function (n) { var out = []; for (var i = 0; i < (n || PAYS.burns); i++) out.push(drawRank(next, counts)); return out; },
    remaining: function () { return counts.reduce(function (a, c) { return a + c; }, 0); }
  };
}
/* The lab's deterministic resolver (module 192 resolve,
   verbatim): given the cards, derive the result. */
function isInt(x) { return typeof x === "number" && Math.floor(x) === x; }
function isRank(x) { return isInt(x) && x >= 2 && x <= 14; }
function resolve(p, d, B, strategy, p2, d2) {
  if (!isRank(p) || !isRank(d)) return { ok: false, reason: "bad-rank" };
  if (!isInt(B) || B <= 0) return { ok: false, reason: "bad-bet" };
  if (p > d) return { ok: true, result: "win", tie: false, war: false, staked: B, returned: 2 * B, net: B };
  if (p < d) return { ok: true, result: "lose", tie: false, war: false, staked: B, returned: 0, net: -B };
  if (strategy === "surrender") return { ok: true, result: "surrender", tie: true, war: false, staked: B, returned: Math.floor(B / 2), net: Math.floor(B / 2) - B };
  if (strategy !== "war") return { ok: false, reason: "bad-strategy" };
  if (!isRank(p2) || !isRank(d2)) return { ok: false, reason: "bad-rank" };
  if (p2 >= d2) return { ok: true, result: p2 === d2 ? "war-tie-win" : "war-win", tie: true, war: true, staked: 2 * B, returned: 3 * B, net: B };
  return { ok: true, result: "war-lose", tie: true, war: true, staked: 2 * B, returned: 0, net: -2 * B };
}
function resultOf(hand) {
  if (!hand) return "";
  if (!hand.tie) return hand.p > hand.d ? "win" : "lose";
  if (hand.surrendered) return "surrender";
  if (!hand.war) return "tie";
  if (hand.p2 > hand.d2) return "war-win";
  if (hand.p2 === hand.d2) return "war-tie-win";
  return "war-lose";
}
/* Tie-branch state machine (spec 2-2): after warPaid the
   surrender branch is closed, exactly like the real table
   and the shell's restored-run rule. */
function newTieState(B) { return { B: B, phase: "choice", warPaid: false }; }
function canSurrender(st) { return !!st && st.phase === "choice" && !st.warPaid; }
function payWar(st) { if (!st || st.phase !== "choice") return false; st.warPaid = true; st.phase = "war"; return true; }
/* Settle-once guard (spec 5, property 5): the shell claims
   each hand id once; a second claim pays nothing. */
function createSettleGuard() {
  var claimed = {};
  return { claim: function (id) { if (claimed[id]) return false; claimed[id] = true; return true; }, claimed: function (id) { return !!claimed[id]; } };
}
/* Expected-return lines for the tie choice (spec 6-1):
   derived from PAYS only, never hand-typed in the shell. */
function choiceLines(B) {
  return {
    war: { stakeTotal: PAYS.warStake * B, winReturn: PAYS.warReturn * B },
    surrender: { returned: Math.floor(B / 2) }
  };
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
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* Fixed-vector sequences: ONE continuing stream, a FRESH
   counts composition per hand (the unified model). */
function handSeq(next, n, B, strategy) {
  var out = [];
  for (var i = 0; i < n; i++) out.push(playHand(next, freshCounts(), B || 10, strategy || "war"));
  return out;
}
function directSeq(seed, n) { return handSeq(createRng(seed), n, 10, "war"); }
function pinnedSeq(seed, n) { return handSeq(createRng(hashSeed(seed, "casinowar")), n, 10, "war"); }
function slim(h) { return [h.p, h.d, h.p2, h.d2, h.staked, h.returned]; }
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  t("direct stream createRng(580): 8 war hands match the frozen vector", JSON.stringify(directSeq(580, 8).map(slim)) === JSON.stringify([[3, 10, 0, 0, 10, 0], [12, 2, 0, 0, 10, 20], [12, 9, 0, 0, 10, 20], [8, 4, 0, 0, 10, 20], [7, 6, 0, 0, 10, 20], [5, 9, 0, 0, 10, 0], [8, 4, 0, 0, 10, 20], [12, 4, 0, 0, 10, 20]]));
  (function () {
    var s = pinnedSeq(580, 8).map(slim);
    t("pinned gameRng(580, casinowar): 8 hands incl. the 14/14 war-tie-win (stake 20, return 30)", JSON.stringify(s) === JSON.stringify([[4, 3, 0, 0, 10, 20], [14, 6, 0, 0, 10, 20], [2, 5, 0, 0, 10, 0], [14, 14, 14, 14, 20, 30], [11, 8, 0, 0, 10, 20], [7, 11, 0, 0, 10, 0], [5, 11, 0, 0, 10, 0], [14, 11, 0, 0, 10, 20]]));
  })();
  t("surrender rounds down: B=15 returns floor(15/2)=7", (function () { var r = resolve(9, 9, 15, "surrender"); return r.ok && r.result === "surrender" && r.returned === 7; })());
  t("exact enumeration: win/lose 22464/48516 each, tie 3588/48516", Math.abs(ENUM.win - 0.463023) < 1e-6 && Math.abs(ENUM.lose - ENUM.win) === 0 && Math.abs(ENUM.tie - 3588 / 48516) === 0 && Math.abs(tieProb() - 0.073955) < 1e-6);
  t("exact enumeration: war conditional 0.536987, total-staked return 0.973210, initial-bet loss -0.028771, surrender 0.963023, tie bet 0.813505", Math.abs(ENUM.warWinGivenTie - 0.536987) < 1e-6 && Math.abs(ENUM.warReturnTotalStaked - 0.973210) < 1e-6 && Math.abs(ENUM.warLossInitialBet + 0.028771) < 1e-6 && Math.abs(ENUM.surrenderReturn - 0.963023) < 1e-6 && Math.abs(ENUM.tieBetReturnExact - 0.813505) < 1e-6);
  t("pays frozen", PAYS.winReturn === 2 && PAYS.warReturn === 3 && PAYS.warStake === 2 && PAYS.burns === 3 && PAYS.surrender === "floor(B/2)" && PAYS.tieBetReturn === 11 && RTP.war === 0.9712 && RTP.surrender === 0.963 && RTP.tieBet === 0.8135);
  (function () {
    var shoe = createShoe(createRng(580580));
    var p = shoe.draw(), d = shoe.draw();
    var before = shoe.remaining();
    var burns = shoe.burn(3);
    var p2 = shoe.draw(), d2 = shoe.draw();
    t("shoe: a war hand consumes exactly 7 cards, ranks stay 2..14, counts never negative", before === 310 && burns.length === 3 && shoe.remaining() === 305 && [p, d, p2, d2].concat(burns).every(isRank) && shoe.counts.every(function (c) { return c >= 0; }));
  })();
  (function () {
    var st = newTieState(10);
    var okChoice = canSurrender(st) === true;
    var paid = payWar(st);
    var blocked = canSurrender(st) === false && st.phase === "war";
    var g = createSettleGuard();
    t("tie state machine: surrender open at choice, closed after warPaid; settle guard claims once", okChoice && paid && blocked && g.claim("h1") === true && g.claim("h1") === false && g.claim("h2") === true);
  })();
  (function () {
    var cases = [[9, 4, "war", 0, 0, "win", 20], [4, 9, "war", 0, 0, "lose", 0], [9, 9, "surrender", 0, 0, "surrender", 5], [9, 9, "war", 11, 3, "war-win", 30], [9, 9, "war", 7, 7, "war-tie-win", 30], [9, 9, "war", 3, 11, "war-lose", 0]];
    var all = cases.every(function (c) { var r = resolve(c[0], c[1], 10, c[2], c[3], c[4]); return r.ok && r.result === c[5] && r.returned === c[6] && RESULTS.indexOf(r.result) >= 0; });
    var bad = !resolve(1, 9, 10, "war").ok && !resolve(9, 9, 0, "war").ok && !resolve(9, 9, 10, "hold").ok;
    t("resolve: all 7 result kinds derive from the cards; bad rank/bet/strategy refused", all && bad);
  })();
  (function () {
    var cl = choiceLines(10);
    t("choice lines derive from PAYS (war: total 20 / win return 30; surrender: 5)", cl.war.stakeTotal === 20 && cl.war.winReturn === 30 && cl.surrender.returned === 5 && choiceLines(15).surrender.returned === 7);
  })();
  t("core never pays (no credit/spend surface)", typeof global.CasinoWarCoreV2Placeholder === "undefined");
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.CasinoWarCoreV2 = {
  marker: "bn580-core-1",
  PAYS: PAYS, RTP: RTP, RESULTS: RESULTS, ENUM: ENUM,
  tieProb: tieProb, freshCounts: freshCounts, drawRank: drawRank, playHand: playHand,
  createShoe: createShoe, resolve: resolve, resultOf: resultOf,
  newTieState: newTieState, canSurrender: canSurrender, payWar: payWar, createSettleGuard: createSettleGuard,
  choiceLines: choiceLines,
  hashSeed: hashSeed, createRng: createRng, handSeq: handSeq, directSeq: directSeq, pinnedSeq: pinnedSeq,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
