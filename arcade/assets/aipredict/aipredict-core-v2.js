/* AipredictCoreV2 — BN-603. Pure prediction core.
   No DOM, no storage, no coins, and no draw source of its
   own: the match result is an oracle input produced by the
   spectate shell's real engines, never by this core.
   The core owns: the honest-odds pure functions (Laplace
   smoothing, reciprocal odds floored to two decimals with a
   1.00 floor, payout floored), winner normalization (the
   spectate debug winner in any of its accepted spellings maps
   to "a" / "b" / "draw"), the bet lifecycle state machine
   (idle / pending; transitions place / settle / refund, where
   every settling transition marks the pending bet settled and
   clears it BEFORE any money command is issued, so a repeated
   settle or refund against the same pending bet moves money
   exactly once), the finished-match guard (a settlement is
   only ever issued for a finished match of the pending title
   with at least one move), and the hit-rate definition (draws
   excluded). Money itself never moves here: settle / refund
   return settlement COMMANDS that the shell executes through
   the shared gamble base, in order.
   Calibration (spec 2-5, inventory item 3 decided YES): the
   pending bet snapshots the chosen side's estimated win
   probability p at placement, and the settle / refund records
   carry it forward as an additive field; older records simply
   have no p. The odds snapshot itself is frozen at placement
   and never recomputed.
   Frozen game design: the 7 pair titles (mahjong excluded as
   a 4-seat game), stake chips, one pending bet at a time, the
   two modes and their switch-time refund, draw = push (full
   refund, streak untouched), history capped at 50, the save
   key arcade-bn350-predict-v1 and the public face __bn350.
   Section-4 inventory (STATUS-BN603): (1) the core cut is the
   odds trio + normWinner + the lifecycle machine + hit rate;
   DOM rendering, the 900ms detection polling and the mode UI
   stay in the shell, with the settle judgment delegated here;
   (2) the spectate base's own draw source is out of scope —
   this title's determinism is settlement determinism (same
   oracle inputs give the same settlement commands);
   (3) the calibration field p is added (additive only);
   (4) no extra note for a 1.00 side: the placement preview
   already shows the payout, which equals the stake at 1.00;
   (5) polling stays in the shell (the spectate base offers
   no completion callback), judgment moves here; (6) the
   rules text was re-checked against the implementation and
   is unchanged.
   Marker: bn603-core-1. */
(function (global) {
"use strict";
var TITLES = ["chess", "shogi", "checkers", "reversi", "connect4", "gomoku", "tictactoe"];
var STAKES = [10, 25, 50, 100, 250];
var HISTORY_MAX = 50;
function rateOf(rec) { return (rec.wins + 1) / (rec.wins + rec.losses + 2); }
function oddsFromRecords(recA, recB) {
  var rA = rateOf(recA), rB = rateOf(recB);
  var pA = rA / (rA + rB), pB = 1 - pA;
  function od(p) { var o = Math.floor(100 / p) / 100; return o < 1 ? 1 : o; }
  return { pA: pA, pB: pB, oddsA: od(pA), oddsB: od(pB) };
}
function payoutFor(stake, odds) { return Math.floor(stake * odds); }
function hitRate(stats) {
  var decided = stats.bets - stats.pushes;
  return decided > 0 ? Math.round(stats.hits / decided * 1000) / 10 : null;
}
function normWinner(winner, pair) {
  if (winner === 0 || winner === "0" || (pair && winner === pair[0])) return "a";
  if (winner === 1 || winner === "1" || (pair && winner === pair[1])) return "b";
  return "draw";
}
function shouldSettle(debug, pending) {
  return !!(debug && pending && !pending.settled && debug.title === pending.title && debug.over && debug.moves > 0);
}
function emptyStats() { return { bets: 0, hits: 0, pushes: 0, refunds: 0, streak: 0, bestStreak: 0 }; }
function newState() { return { stats: emptyStats(), history: [], pending: null, lastSettle: null }; }
function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
function buildPending(card, side, stake, free, now) {
  var picked = side === "a" ? card.a : card.b;
  return {
    title: card.title, pair: card.pair.slice(), side: side, stake: Math.floor(+stake || 0),
    odds: picked.odds, p: picked.p, free: !!free, placedAt: now, settled: false
  };
}
function validatePlace(state, title, side, stake) {
  if (TITLES.indexOf(title) < 0) return { ok: false, reason: "unknown-title" };
  if (side !== "a" && side !== "b") return { ok: false, reason: "bad-side" };
  if (!(Math.floor(+stake || 0) > 0)) return { ok: false, reason: "bad-stake" };
  if (state.pending) return { ok: false, reason: "already-pending" };
  return { ok: true };
}
function place(state, card, side, stake, free, now) {
  var v = validatePlace(state, card && card.title, side, stake);
  if (!v.ok) return { ok: false, reason: v.reason, commands: [] };
  state.pending = buildPending(card, side, stake, free, now);
  return { ok: true, pending: clone(state.pending), commands: [{ kind: "spend", stake: state.pending.stake }] };
}
/* The one invariant that makes settlement idempotent: the
   pending bet is marked settled and cleared first; only then
   are money commands described. A second settle / refund call
   finds no pending bet and issues nothing. */
function takePending(state) {
  var pd = state.pending;
  if (!pd || pd.settled) return null;
  pd.settled = true;
  state.pending = null;
  return pd;
}
function pushRecord(state, rec) {
  state.history.unshift(rec);
  if (state.history.length > HISTORY_MAX) state.history = state.history.slice(0, HISTORY_MAX);
}
function settle(state, winner, now) {
  var pd = takePending(state);
  if (!pd) return null;
  var result, ret = 0, commands = [];
  if (winner === "draw") {
    result = "push";
    commands.push({ kind: "refund", stake: pd.stake });
    ret = pd.stake;
    state.stats.pushes++;
  } else if (winner === pd.side) {
    result = "hit";
    ret = payoutFor(pd.stake, pd.odds);
    commands.push({ kind: "settleBet", ret: ret, stake: pd.stake });
    state.stats.hits++;
    state.stats.streak++;
    if (state.stats.streak > state.stats.bestStreak) state.stats.bestStreak = state.stats.streak;
  } else {
    result = "miss";
    state.stats.streak = 0;
  }
  state.stats.bets++;
  var rec = { at: now, title: pd.title, pair: pd.pair.slice(), side: pd.side, stake: pd.stake, odds: pd.odds, p: (pd.p == null ? null : pd.p), free: pd.free, result: result, ret: ret, winner: winner };
  state.lastSettle = clone(rec);
  state.lastSettle.delta = ret - pd.stake;
  pushRecord(state, clone(rec));
  return { result: result, ret: ret, stake: pd.stake, odds: pd.odds, p: rec.p, commands: commands };
}
function refund(state, reason, now) {
  var pd = takePending(state);
  if (!pd) return null;
  state.stats.refunds++;
  var rec = { at: now, title: pd.title, pair: pd.pair.slice(), side: pd.side, stake: pd.stake, odds: pd.odds, p: (pd.p == null ? null : pd.p), free: pd.free, result: "refund", ret: pd.stake, winner: null, why: reason || "exit" };
  state.lastSettle = clone(rec);
  state.lastSettle.delta = 0;
  pushRecord(state, clone(rec));
  return { result: "refund", ret: pd.stake, stake: pd.stake, odds: pd.odds, commands: [{ kind: "refund", stake: pd.stake }] };
}
function snapshot(state) {
  var o = { stats: state.stats, pending: state.pending, lastSettle: state.lastSettle, history: state.history };
  return JSON.stringify(o);
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
  function near(a, b) { return Math.abs(a - b) < 0.00005; }
  var o0 = oddsFromRecords({ wins: 0, losses: 0 }, { wins: 0, losses: 0 });
  ck("vector: no records on either side gives pA 0.5 and odds 2.00 / 2.00", near(o0.pA, 0.5) && o0.oddsA === 2 && o0.oddsB === 2);
  var o1 = oddsFromRecords({ wins: 10, losses: 2 }, { wins: 3, losses: 9 });
  ck("vector: 10W2L vs 3W9L gives pA 0.7333 and odds 1.36 / 3.75", near(o1.pA, 0.73333) && o1.oddsA === 1.36 && o1.oddsB === 3.75);
  var o2 = oddsFromRecords({ wins: 1, losses: 0 }, { wins: 0, losses: 1 });
  ck("vector: 1W0L vs 0W1L gives pA 0.6667 and odds 1.50 / 2.99 (floor asymmetry kept)", near(o2.pA, 0.66667) && o2.oddsA === 1.5 && o2.oddsB === 2.99);
  var o3 = oddsFromRecords({ wins: 100, losses: 0 }, { wins: 0, losses: 100 });
  ck("vector: 100W0L vs 0W100L gives pA 0.9902 and odds clamped 1.00 / 102.00", near(o3.pA, 0.99020) && o3.oddsA === 1 && o3.oddsB === 102);
  ck("vector: payouts floor(25x1.66)=41, floor(250x2.87)=717, floor(10x1.00)=10",
    payoutFor(25, 1.66) === 41 && payoutFor(250, 2.87) === 717 && payoutFor(10, 1) === 10);
  ck("vector: hit rate with bets 10 / hits 7 / pushes 2 is 87.5 percent",
    hitRate({ bets: 10, hits: 7, pushes: 2 }) === 87.5 && hitRate({ bets: 0, hits: 0, pushes: 0 }) === null);
  ck("normWinner: 0 / '0' / first persona id map to a; 1 / '1' / second id map to b; anything else is draw",
    normWinner(0, ["x", "y"]) === "a" && normWinner("0", ["x", "y"]) === "a" && normWinner("x", ["x", "y"]) === "a" &&
    normWinner(1, ["x", "y"]) === "b" && normWinner("1", ["x", "y"]) === "b" && normWinner("y", ["x", "y"]) === "b" &&
    normWinner("draw", ["x", "y"]) === "draw" && normWinner(null, ["x", "y"]) === "draw" && normWinner(2, ["x", "y"]) === "draw");
  var card = { title: "chess", pair: ["pa", "pb"], a: { odds: 1.36, p: 0.7333 }, b: { odds: 3.75, p: 0.2667 } };
  ck("snapshot invariance: records moving after placement never change the pending odds or p",
    (function () {
      var S = newState();
      place(S, card, "a", 25, false, 1000);
      oddsFromRecords({ wins: 50, losses: 0 }, { wins: 0, losses: 50 });
      return S.pending.odds === 1.36 && S.pending.p === 0.7333 && S.pending.stake === 25;
    })());
  ck("odds soundness: over a records grid the odds are finite, at least 1.00, and pA + pB is 1",
    (function () {
      for (var w1 = 0; w1 <= 20; w1 += 5) for (var l1 = 0; l1 <= 20; l1 += 7) for (var w2 = 0; w2 <= 20; w2 += 3) {
        var o = oddsFromRecords({ wins: w1, losses: l1 }, { wins: w2, losses: 4 });
        if (!isFinite(o.oddsA) || !isFinite(o.oddsB) || o.oddsA < 1 || o.oddsB < 1 || Math.abs(o.pA + o.pB - 1) > 1e-9) return false;
      }
      return true;
    })());
  ck("idempotency: settling the same pending bet twice moves money once",
    (function () {
      var S = newState();
      place(S, card, "a", 25, false, 1000);
      var r1 = settle(S, "a", 2000);
      var r2 = settle(S, "a", 3000);
      return r1 && r1.result === "hit" && r1.commands.length === 1 && r2 === null && S.stats.bets === 1 && S.history.length === 1;
    })());
  ck("idempotency: refund after settle and settle after refund both issue nothing",
    (function () {
      var S = newState();
      place(S, card, "b", 50, true, 1000);
      var rf = refund(S, "cancel", 2000);
      var st = settle(S, "b", 3000);
      var S2 = newState();
      place(S2, card, "a", 10, false, 1000);
      settle(S2, "draw", 2000);
      var rf2 = refund(S2, "exit", 3000);
      return rf && rf.commands.length === 1 && st === null && rf2 === null && S.stats.refunds === 1 && S2.stats.pushes === 1;
    })());
  ck("push: a draw refunds the full stake, counts as a push and leaves the streak untouched",
    (function () {
      var S = newState();
      S.stats.streak = 3; S.stats.bestStreak = 3;
      place(S, card, "a", 100, false, 1000);
      var r = settle(S, "draw", 2000);
      return r.result === "push" && r.ret === 100 && r.commands[0].kind === "refund" && S.stats.pushes === 1 && S.stats.streak === 3 && S.stats.bets === 1;
    })());
  ck("miss: a loss pays nothing, issues no money command and resets the streak",
    (function () {
      var S = newState();
      S.stats.streak = 2;
      place(S, card, "a", 25, false, 1000);
      var r = settle(S, "b", 2000);
      return r.result === "miss" && r.ret === 0 && r.commands.length === 0 && S.stats.streak === 0 && S.stats.hits === 0;
    })());
  ck("finished guard: only a finished match of the pending title with moves can settle",
    (function () {
      var S = newState();
      place(S, card, "a", 25, false, 1000);
      return !shouldSettle({ title: "chess", over: false, moves: 9 }, S.pending) &&
        !shouldSettle({ title: "chess", over: true, moves: 0 }, S.pending) &&
        !shouldSettle({ title: "shogi", over: true, moves: 9 }, S.pending) &&
        shouldSettle({ title: "chess", over: true, moves: 9 }, S.pending) &&
        !shouldSettle(null, S.pending);
    })());
  ck("calibration: the settle and refund records carry the placement-time p of the chosen side",
    (function () {
      var S = newState();
      place(S, card, "b", 25, false, 1000);
      var r = settle(S, "b", 2000);
      var S2 = newState();
      place(S2, card, "a", 25, false, 1000);
      refund(S2, "exit", 2000);
      return r.p === 0.2667 && S.lastSettle.p === 0.2667 && S.history[0].p === 0.2667 && S2.lastSettle.p === 0.7333;
    })());
  ck("determinism: the same oracle input sequence gives the same settlement snapshot twice",
    (function () {
      function run() {
        var S = newState();
        place(S, card, "a", 25, false, 1000);
        settle(S, normWinner(0, S.pending ? ["pa", "pb"] : ["pa", "pb"]), 2000);
        place(S, card, "b", 50, true, 3000);
        refund(S, "lobby-exit", 4000);
        return snapshot(S);
      }
      return run() === run();
    })());
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.AipredictCoreV2 = {
  marker: "bn603-core-1",
  TITLES: TITLES, STAKES: STAKES, HISTORY_MAX: HISTORY_MAX,
  rateOf: rateOf, oddsFromRecords: oddsFromRecords, payoutFor: payoutFor,
  hitRate: hitRate, normWinner: normWinner, shouldSettle: shouldSettle,
  emptyStats: emptyStats, newState: newState,
  buildPending: buildPending, validatePlace: validatePlace, place: place,
  settle: settle, refund: refund, snapshot: snapshot, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
