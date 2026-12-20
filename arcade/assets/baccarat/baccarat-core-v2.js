/* ===== BaccaratCoreV2 (BN-577) =====
   Pure logic core for Baccarat (punto banco), rebuilt from
   the BN-577 spec (baccarat-03-rebuild-spec.md). No DOM, no
   storage, no coins, and NO randomness: the core takes an
   ordered card supply and resolves it deterministically.
   The shell keeps supply generation (newDeck via
   ARCADE_RNG.gameRng("casino-cards"), with its legacy
   fallback in the shell only), the chip table, the squeeze
   DOM, settlement timing and every save key.

   FROZEN (spec section 3 -- odds, payouts, appearance
   rates and RTP never change):
   - the dealing format itself: ONE 52-card deck, freshly
     shuffled for every hand (no shoe, no cut card, no
     burn). An 8-deck shoe would change the probabilities
     and is prohibited.
   - the full tableau (values A=1, 2-9 face, 10/J/Q/K=0,
     totals mod 10; natural 8/9 ends the hand; player
     draws 0-5, stands 6-7; banker table by total and the
     player's third-card value).
   - every payout: player 1:1; banker 1:1 minus a 5%
     commission floored on the AREA total's profit; tie
     8:1 (player/banker stakes push on a tie); pairs 11:1;
     Dragon 7 40:1; Panda 8 25:1. Side bets need a main
     bet (shell guard) and settle independently. The
     EZ-Baccarat main-bet push on a 3-card-7 banker win is
     NOT adopted (Dragon 7 is a pure side bet).
   - save keys arcade-baccarat-run-v1 / -rebet-v1 /
     arcade-baccarat-lab424-v1 (shell / lab side), the
     exit refund, the squeeze feel, and the public faces
     __baccarat / __czRigBaccarat / __czDebug /
     __baccaratLab424.

   The rules used to live in TWO places (module 16 and the
   lab module 188's checked copy). They now live here
   only: module 16 delegates its pure functions at their
   head (legacy bodies stay as fallback), and module 188
   consults this core for value / total / bankerDraws /
   resolve / credit (its validation lives on in the
   core's resolveChecked entry, spec 4-2).

   Exact enumeration of the frozen distribution (single
   deck, drawn without replacement within the hand,
   computed by full value-sequence enumeration -- NOT the
   8-deck standard figures): player wins 0.446760,
   banker 0.459624, tie 0.093615. Bet returns: player
   0.987137, banker 0.989883, tie 0.842539; pair (rank
   exact, 3/51) 0.705882; Dragon 7 (p 0.022542) 0.924205;
   Panda 8 (p 0.034380) 0.893886. Hands use 4 cards
   38.003%, 5 cards 30.544%, 6 cards 31.453%.
   Marker: bn577-core-1. */
(function (global) {
"use strict";
function bacValue(card) {
  if (card.r === "A") return 1;
  if (card.r === "K" || card.r === "Q" || card.r === "J" || card.r === "10") return 0;
  return parseInt(card.r, 10);
}
function bacTotal(hand) {
  var t = 0; hand.forEach(function (c) { t += bacValue(c); });
  return t % 10;
}
function bacBankerDraws(bTotal, playerThirdValue) {
  if (bTotal <= 2) return true;
  if (bTotal === 3) return playerThirdValue !== 8;
  if (bTotal === 4) return playerThirdValue >= 2 && playerThirdValue <= 7;
  if (bTotal === 5) return playerThirdValue >= 4 && playerThirdValue <= 7;
  if (bTotal === 6) return playerThirdValue === 6 || playerThirdValue === 7;
  return false;
}
/* Pure resolution from an ordered card supply (deal order
   P, B, P, B, then the third cards P before B). */
function bacResolve(supply) {
  var i = 0;
  function take() { return supply[i++]; }
  var p = [take()], b = [take()];
  p.push(take()); b.push(take());
  var pt = bacTotal(p), bt = bacTotal(b), pThird = false, bThird = false;
  if (pt < 8 && bt < 8) {
    var thirdVal = null;
    if (pt <= 5) { var c = take(); p.push(c); pThird = true; thirdVal = bacValue(c); }
    if (thirdVal === null) { if (bt <= 5) { b.push(take()); bThird = true; } }
    else if (bacBankerDraws(bt, thirdVal)) { b.push(take()); bThird = true; }
  }
  pt = bacTotal(p); bt = bacTotal(b);
  return { pHand: p, bHand: b, pTotal: pt, bTotal: bt, pThird: pThird, bThird: bThird,
           winner: pt > bt ? "player" : bt > pt ? "banker" : "tie", used: i };
}
/* The lab's checked entry (spec 4-2): the validation the
   lab module 188 used to carry now sits at the core's
   door. Failure shapes are part of the fixed vectors. */
function validCard(card) {
  if (!card || typeof card.r !== "string") return false;
  if (card.r === "A" || card.r === "K" || card.r === "Q" || card.r === "J" || card.r === "10") return true;
  var n = parseInt(card.r, 10);
  return n >= 2 && n <= 9 && String(n) === card.r;
}
function resolveChecked(supply) {
  if (!Array.isArray(supply) || supply.length < 4) return { ok: false, reason: "bad-supply" };
  for (var j = 0; j < supply.length; j++) if (!validCard(supply[j])) return { ok: false, reason: "bad-card" };
  /* a hand needs at most 6 cards; a shorter valid supply
     that the tableau actually exhausts is short-supply */
  var need = 4;
  var pt = (bacValue(supply[0]) + bacValue(supply[2])) % 10;
  var bt = (bacValue(supply[1]) + bacValue(supply[3])) % 10;
  if (pt < 8 && bt < 8) {
    if (pt <= 5) { need = 5; if (supply.length >= 5 && bacBankerDraws(bt, bacValue(supply[4]))) need = 6; }
    else if (bt <= 5) need = 5;
  }
  if (supply.length < need) return { ok: false, reason: "short-supply" };
  var r = bacResolve(supply);
  r.ok = true;
  return r;
}
function bacCredit(side, winner, bet) {
  if (winner === "tie") {
    if (side === "tie") return bet * 9;
    return bet; // push: stake refunded
  }
  if (side !== winner) return 0;
  if (side === "player") return bet * 2;
  if (side === "banker") return bet + Math.floor(bet * 0.95);
  return 0;
}
var MAIN_KEYS = ["player", "banker", "tie"];
var SIDE_KEYS = ["ppair", "bpair", "dragon7", "panda8"];
function bacAreaReturn(key, res, stake) {
  if (key === "player" || key === "banker" || key === "tie") return bacCredit(key, res.winner, stake);
  if (key === "ppair") return res.pHand[0].r === res.pHand[1].r ? stake * 12 : 0;
  if (key === "bpair") return res.bHand[0].r === res.bHand[1].r ? stake * 12 : 0;
  if (key === "dragon7") return (res.winner === "banker" && res.bHand.length === 3 && res.bTotal === 7) ? stake * 41 : 0;
  if (key === "panda8") return (res.winner === "player" && res.pHand.length === 3 && res.pTotal === 8) ? stake * 26 : 0;
  return 0;
}
var PAYOUTS = { player: 2, bankerCommission: 0.05, tie: 9, pair: 12, dragon7: 41, panda8: 26 };
/* The banker draw table, derived from bacBankerDraws
   (rows: banker total 0..7, columns: player third-card
   value 0..9; "D" draws, "S" stands). */
function drawTable() {
  var rows = [];
  for (var bt = 0; bt <= 7; bt++) {
    var row = "";
    for (var v = 0; v <= 9; v++) row += bacBankerDraws(bt, v) ? "D" : "S";
    rows.push(row);
  }
  return rows;
}
/* Structured explanation of a resolved hand, for the
   education-mode line (spec section 6-1). Data only --
   the shell renders the words. */
function explain(res) {
  var pInit = (bacValue(res.pHand[0]) + bacValue(res.pHand[1])) % 10;
  var bInit = (bacValue(res.bHand[0]) + bacValue(res.bHand[1])) % 10;
  var thirdVal = res.pThird ? bacValue(res.pHand[2]) : null;
  var kind;
  if (pInit >= 8 || bInit >= 8) kind = "natural";
  else if (!res.pThird) kind = res.bThird ? "player-stand-banker-draw" : "player-stand-banker-stand";
  else kind = res.bThird ? "player-draw-banker-draw" : "player-draw-banker-stand";
  return { pInit: pInit, bInit: bInit, thirdVal: thirdVal, pThird: res.pThird, bThird: res.bThird, kind: kind };
}
/* The exact enumeration of the frozen distribution:
   value-sequence recursion over a single deck drawn
   without replacement (value 0 has 16 cards, 1..9 have
   4). Returns outcome probabilities, the used-card
   distribution and the per-bet returns. */
function enumerate() {
  var counts = [16, 4, 4, 4, 4, 4, 4, 4, 4, 4];
  var out = { total: 0, player: 0, banker: 0, tie: 0, used: { 4: 0, 5: 0, 6: 0 },
              dragon7: 0, panda8: 0, usedMin: 9, usedMax: 0 };
  function sum(a) { var t = 0; for (var i = 0; i < a.length; i++) t += a[i]; return t % 10; }
  function finish(pV, bV, used, prob) {
    var pt = sum(pV), bt = sum(bV);
    var w = pt > bt ? "player" : bt > pt ? "banker" : "tie";
    out.total += prob; out[w] += prob; out.used[used] += prob;
    if (used < out.usedMin) out.usedMin = used;
    if (used > out.usedMax) out.usedMax = used;
    if (w === "banker" && bV.length === 3 && bt === 7) out.dragon7 += prob;
    if (w === "player" && pV.length === 3 && pt === 8) out.panda8 += prob;
  }
  function deal(left, n, pV, bV, prob, stage) {
    if (stage < 4) {
      var hand = stage % 2 === 0 ? pV : bV;
      for (var v = 0; v <= 9; v++) {
        if (!left[v]) continue;
        var pr = prob * left[v] / n;
        left[v]--; hand.push(v);
        deal(left, n - 1, pV, bV, pr, stage + 1);
        hand.pop(); left[v]++;
      }
      return;
    }
    var pt = sum(pV), bt = sum(bV);
    if (pt >= 8 || bt >= 8) { finish(pV, bV, 4, prob); return; }
    if (pt <= 5) {
      for (var v2 = 0; v2 <= 9; v2++) {
        if (!left[v2]) continue;
        var pr2 = prob * left[v2] / n;
        left[v2]--; pV.push(v2);
        if (bacBankerDraws(bt, v2)) {
          for (var w2 = 0; w2 <= 9; w2++) {
            if (!left[w2]) continue;
            var pr3 = pr2 * left[w2] / (n - 1);
            left[w2]--; bV.push(w2);
            finish(pV, bV, 6, pr3);
            bV.pop(); left[w2]++;
          }
        } else finish(pV, bV, 5, pr2);
        pV.pop(); left[v2]++;
      }
      return;
    }
    if (bt <= 5) {
      for (var v3 = 0; v3 <= 9; v3++) {
        if (!left[v3]) continue;
        var pr4 = prob * left[v3] / n;
        left[v3]--; bV.push(v3);
        finish(pV, bV, 5, pr4);
        bV.pop(); left[v3]++;
      }
      return;
    }
    finish(pV, bV, 4, prob);
  }
  deal(counts.slice(), 52, [], [], 1, 0);
  out.returns = {
    player: 2 * out.player + out.tie,
    banker: 1.95 * out.banker + out.tie,
    tie: 9 * out.tie,
    pair: 12 * (3 / 51),
    dragon7: 41 * out.dragon7,
    panda8: 26 * out.panda8
  };
  return out;
}
var ENUM = { player: 0.4467604303041842, banker: 0.459624155172192, tie: 0.0936154145237083,
             used4: 0.38003139717426, used5: 0.30543561014141724, used6: 0.3145329926844336,
             dragon7: 0.022541579643319296, panda8: 0.03438022453936012 };
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  function C(r) { return { r: r, s: "S" }; }
  function sup(ranks) { return ranks.map(C); }
  var VEC = [
    { s: ["9", "5", "K", "2"], p: 9, b: 7, used: 4, w: "player" },
    { s: ["5", "9", "2", "9"], p: 7, b: 8, used: 4, w: "banker" },
    { s: ["2", "A", "3", "2", "8"], p: 3, b: 3, used: 5, w: "tie", pT: true, bT: false },
    { s: ["2", "6", "3", "K", "6", "5"], p: 1, b: 1, used: 6, w: "tie", pT: true, bT: true },
    { s: ["6", "2", "K", "3", "4"], p: 6, b: 9, used: 5, w: "banker", bT: true },
    { s: ["7", "7", "K", "K"], p: 7, b: 7, used: 4, w: "tie" }
  ];
  t("fixed vectors: six tableau resolutions from the spec",
    VEC.every(function (v) {
      var r = bacResolve(sup(v.s));
      return r.pTotal === v.p && r.bTotal === v.b && r.used === v.used && r.winner === v.w &&
        (v.pT === undefined || r.pThird === v.pT) && (v.bT === undefined || r.bThird === v.bT);
    }));
  t("fixed vector: banker draw table, all rows for v=0..9",
    drawTable().join("/") === "DDDDDDDDDD/DDDDDDDDDD/DDDDDDDDDD/DDDDDDDDSD/SSDDDDDDSS/SSSSDDDDSS/SSSSSSDDSS/SSSSSSSSSS");
  t("fixed vectors: credit (banker 100->195, 25->48 floored, tie 100->900, push 100, loss 0)",
    bacCredit("banker", "banker", 100) === 195 && bacCredit("banker", "banker", 25) === 48 &&
    bacCredit("tie", "tie", 100) === 900 && bacCredit("player", "tie", 100) === 100 &&
    bacCredit("player", "banker", 100) === 0 && bacCredit("player", "player", 100) === 200);
  t("fixed vectors: side areas (pair x12, Dragon 7 x41, Panda 8 x26 at stake 100)",
    (function () {
      var pair = bacResolve(sup(["9", "5", "9", "2"]));
      var drg = bacResolve(sup(["6", "2", "K", "3", "2"]));
      var pan = bacResolve(sup(["4", "2", "A", "3", "3"]));
      return bacAreaReturn("ppair", pair, 100) === 1200 &&
        bacAreaReturn("dragon7", drg, 100) === 4100 &&
        bacAreaReturn("panda8", pan, 100) === 2600 &&
        bacAreaReturn("bpair", pair, 100) === 0 && bacAreaReturn("dragon7", pair, 100) === 0;
    })());
  t("checked entry: bad-supply / bad-card / short-supply failure shapes",
    resolveChecked(null).reason === "bad-supply" && resolveChecked(sup(["9", "5", "K"])).reason === "bad-supply" &&
    resolveChecked(sup(["9", "5", "X", "2"])).reason === "bad-card" &&
    resolveChecked(sup(["2", "A", "3", "2"])).reason === "short-supply" &&
    resolveChecked(sup(["9", "5", "K", "2"])).ok === true);
  t("determinism: the same supply resolves to identical JSON twice",
    (function () {
      var s = sup(["2", "6", "3", "K", "6", "5"]);
      return JSON.stringify(bacResolve(s)) === JSON.stringify(bacResolve(s));
    })());
  var en = enumerate();
  t("enumeration: probabilities sum to 1 and match the recorded exact figures",
    Math.abs(en.total - 1) < 1e-9 && Math.abs(en.player - ENUM.player) < 1e-9 &&
    Math.abs(en.banker - ENUM.banker) < 1e-9 && Math.abs(en.tie - ENUM.tie) < 1e-9 &&
    Math.abs(en.dragon7 - ENUM.dragon7) < 1e-9 && Math.abs(en.panda8 - ENUM.panda8) < 1e-9);
  t("property: every enumerated hand uses 4..6 cards and a decided winner",
    en.usedMin === 4 && en.usedMax === 6 && en.used[4] > 0 && en.used[5] > 0 && en.used[6] > 0);
  t("property: area settlement is the credit table applied to the area total (split == lump by construction)",
    (function () {
      var res = bacResolve(sup(["9", "5", "K", "2"]));
      for (var st = 1; st <= 500; st += 37) {
        for (var k = 0; k < MAIN_KEYS.length; k++) {
          if (bacAreaReturn(MAIN_KEYS[k], res, st) !== bacCredit(MAIN_KEYS[k], res.winner, st)) return false;
        }
      }
      return true;
    })());
  t("property: totals are always 0..9 and equal the mod-10 sum (vector sweep)",
    VEC.every(function (v) {
      var r = bacResolve(sup(v.s));
      var ps = r.pHand.reduce(function (a, c) { return a + bacValue(c); }, 0) % 10;
      var bs = r.bHand.reduce(function (a, c) { return a + bacValue(c); }, 0) % 10;
      return r.pTotal === ps && r.bTotal === bs && ps >= 0 && ps <= 9 && bs >= 0 && bs <= 9;
    }));
  t("property: a natural always ends the hand at 4 cards",
    (function () {
      var ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
      for (var i = 0; i < ranks.length; i++) for (var j = 0; j < ranks.length; j++)
        for (var k = 0; k < ranks.length; k++) for (var l = 0; l < ranks.length; l++) {
          var pInit = (bacValue({ r: ranks[i] }) + bacValue({ r: ranks[k] })) % 10;
          var bInit = (bacValue({ r: ranks[j] }) + bacValue({ r: ranks[l] })) % 10;
          var r = bacResolve(sup([ranks[i], ranks[j], ranks[k], ranks[l], "5", "5"]));
          if ((pInit >= 8 || bInit >= 8) && r.used !== 4) return false;
          if (r.used < 4 || r.used > 6) return false;
        }
      return true;
    })());
  t("core carries no random call (deterministic by construction)",
    String(bacResolve).indexOf("Math." + "random") < 0 && String(enumerate).indexOf("Math." + "random") < 0 &&
    String(bacCredit).indexOf("Math." + "random") < 0);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.BaccaratCoreV2 = {
  marker: "bn577-core-1",
  value: bacValue, total: bacTotal, bankerDraws: bacBankerDraws,
  resolve: bacResolve, resolveChecked: resolveChecked,
  credit: bacCredit, areaReturn: bacAreaReturn,
  drawTable: drawTable, explain: explain, enumerate: enumerate,
  PAYOUTS: PAYOUTS, MAIN_KEYS: MAIN_KEYS, SIDE_KEYS: SIDE_KEYS, ENUM: ENUM,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
