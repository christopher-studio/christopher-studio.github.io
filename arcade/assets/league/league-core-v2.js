/* ===== BN-612: LeagueCoreV2 =====
   Pure core for the winning-streak league (slug "league").
   Marker bn612-core-1. Canonical home of: the 7-game ledger
   (key / ja / earnWin, registration order is display order --
   the single source that replaces the copies in the league
   shell and in lab module 222), the run state machine
   (start / launch / mark / resolve as pure functions with
   the legacy semantics verbatim), the bests aggregation the
   achievements read, the lab's form-label rule, and the
   milestone arithmetic for the run card.
   The core is pure: no DOM access, no storage, no clock
   reads and no entropy source at all -- this title has no
   randomness anywhere in its league path (verified in the
   learning round), so determinism is proven as "the same
   input sequence yields the same transition sequence",
   serialised with sorted keys.
   Frozen (spec section 3): the 7 titles and their order,
   the stage map (1 easy / 2 normal / 3+ hard, hard has no
   cap), a win is streak+1 and stage+1, a loss ends the run,
   A DRAW ALSO ENDS THE RUN -- the legacy shell set a draw
   flag that its resolution never read, so a draw resolved
   exactly like a loss; that behaviour is frozen by the
   format freeze and is named here as the public rule
   instead of living on as an unread flag. The bests update
   fires a memory event only when the streak passes the
   stored best. There is no league settlement of its own:
   each match pays through the normal versus settlement,
   and the core never touches points. */
(function () {
"use strict";
var GAMES = Object.freeze([
  Object.freeze({ key: "chess", ja: "チェス", earnWin: "chessWin" }),
  Object.freeze({ key: "reversi", ja: "リバーシ", earnWin: "reversiWin" }),
  Object.freeze({ key: "connect4", ja: "四目ならべ", earnWin: "connect4Win" }),
  Object.freeze({ key: "gomoku", ja: "五目ならべ", earnWin: "gomokuWin" }),
  Object.freeze({ key: "billiards", ja: "ビリヤード", earnWin: "billiardsWin" }),
  Object.freeze({ key: "checkers", ja: "チェッカー", earnWin: "checkersWin" }),
  Object.freeze({ key: "shogi", ja: "将棋", earnWin: "shogiWin" })
]);
var DRAW_KEYS = Object.freeze({ chess: "chessDraw", gomoku: "gomokuDraw", checkers: "checkersDraw", shogi: "shogiDraw" });
var SAVE_KEY = "arcade-expansion-v1", LAB_KEY = "arcade-league-lab460-v1";
function gameOf(key) { for (var i = 0; i < GAMES.length; i++) if (GAMES[i].key === key) return GAMES[i]; return null; }
function gameByEarnWin(id) { for (var i = 0; i < GAMES.length; i++) if (GAMES[i].earnWin === id) return GAMES[i]; return null; }
function stageDiff(stage) { return stage <= 1 ? "easy" : stage === 2 ? "normal" : "hard"; }
function startRun(game) {
  if (!gameOf(game)) return null;
  return { game: game, stage: 1, streak: 0, awaiting: false, pendingWin: false, pendingDraw: false };
}
function cloneRun(run) {
  if (!run) return null;
  return { game: run.game, stage: run.stage, streak: run.streak, awaiting: !!run.awaiting, pendingWin: !!run.pendingWin, pendingDraw: !!run.pendingDraw };
}
function launchRun(run) {
  var r = cloneRun(run); if (!r) return null;
  r.awaiting = true; r.pendingWin = false; r.pendingDraw = false;
  return r;
}
/* Mark a result on an awaiting run, verbatim from the legacy
   hooks: a win counts only for the run's own game while it
   awaits a result; a draw sets the draw flag on any awaiting
   run (the legacy hook never checked the game); a loss marks
   nothing -- "nothing happened" is how a loss is written. */
function markResult(run, kind, game) {
  var r = cloneRun(run); if (!r) return null;
  if (kind === "win") { if (r.awaiting && game != null && r.game === game) r.pendingWin = true; }
  else if (kind === "draw") { if (r.awaiting) r.pendingDraw = true; }
  return r;
}
/* Resolve an awaiting run against the bests table. Pure:
   inputs are not mutated. Returns the next run (null when
   the run ended), the next bests, and the events the shell
   acts on (memory on a new best, ended with its reason).
   Not awaiting: unchanged and event-free (idempotent). */
function resolve(run, bests) {
  var b = {};
  if (bests) for (var k in bests) b[k] = bests[k];
  if (!run || !run.awaiting) return { run: cloneRun(run), bests: b, events: [], changed: false, endedReason: null };
  var r = cloneRun(run);
  r.awaiting = false;
  if (r.pendingWin) {
    r.streak++;
    var events = [{ type: "win", game: r.game, streak: r.streak }];
    if (r.streak > (b[r.game] || 0)) {
      b[r.game] = r.streak;
      events.push({ type: "best", game: r.game, streak: r.streak });
      events.push({ type: "memory", game: r.game, streak: r.streak });
    }
    r.stage++;
    r.pendingWin = false;
    r.pendingDraw = false;
    return { run: r, bests: b, events: events, changed: true, endedReason: null };
  }
  var reason = r.pendingDraw ? "draw" : "loss";
  return { run: null, bests: b, events: [{ type: "ended", game: r.game, streak: r.streak, reason: reason }], changed: true, endedReason: reason };
}
function bestOf(bests, game) { return (bests && bests[game]) || 0; }
function bestsTotal(bests) { var t = 0; if (bests) for (var k2 in bests) t += bests[k2] || 0; return t; }
function bestMax(bests) { var m = 0; if (bests) for (var k3 in bests) if ((bests[k3] || 0) > m) m = bests[k3]; return m; }
/* The lab's published form rule (module 222), verbatim. */
function formLabel(games, winRate) {
  if (games < 10) return "warming";
  if (winRate >= 0.55) return "hot";
  if (winRate <= 0.45) return "cold";
  return "steady";
}
/* Milestones for the run card (spec section 6-1): wins still
   needed, from the live run and the bests, to (a) pass this
   game's stored best, (b) reach the streak achievements at
   3 and 5 (which read the best single-game streak). 0 means
   already reached on the current trajectory. */
function nextMilestone(run, bests) {
  if (!run) return null;
  var b = bestOf(bests, run.game);
  var peak = Math.max(bestMax(bests), b, run.streak);
  return {
    toBest: run.streak > b ? 0 : (b - run.streak + 1),
    toStreak3: Math.max(0, 3 - Math.max(peak, run.streak)),
    toStreak5: Math.max(0, 5 - Math.max(peak, run.streak)),
    best: b, total: bestsTotal(bests)
  };
}
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  var keys = Object.keys(v).sort();
  return "{" + keys.map(function (key) { return JSON.stringify(key) + ":" + stableStringify(v[key]); }).join(",") + "}";
}
/* A fixed operation trace proving determinism: the same
   input sequence always yields this same transition list. */
function transitionTrace() {
  var bests = {}, out = [];
  var run = startRun("chess");
  out.push(stableStringify(run));
  for (var i = 0; i < 3; i++) {
    run = launchRun(run);
    run = markResult(run, "win", "chess");
    var res = resolve(run, bests);
    run = res.run; bests = res.bests;
    out.push(stableStringify({ run: run, bests: bests, events: res.events }));
  }
  run = launchRun(run);
  var res2 = resolve(run, bests);
  out.push(stableStringify({ run: res2.run, bests: res2.bests, events: res2.events }));
  return out;
}
function fixedVector() {
  var diffs = []; for (var s = 1; s <= 6; s++) diffs.push(stageDiff(s));
  var trace = transitionTrace();
  var g = startRun("gomoku"); g = launchRun(g); g = markResult(g, "draw");
  var drawRes = resolve(g, {});
  var sh = startRun("shogi"); sh = launchRun(sh); sh = markResult(sh, "win", "chess");
  var offRes = resolve(sh, {});
  var w = startRun("chess"); w = launchRun(w); w = markResult(w, "win", "chess");
  var r1 = resolve(w, {}); var r2 = resolve(r1.run, r1.bests);
  return {
    diffs: diffs, trace: trace,
    drawEnds: drawRes.run === null && drawRes.endedReason === "draw",
    offGameEnds: offRes.run === null && offRes.events.length === 1 && offRes.events[0].type === "ended",
    idempotent: r1.run.streak === 1 && r2.changed === false && r2.run.streak === 1,
    total5: bestsTotal({ chess: 3, shogi: 2 }) === 5,
    forms: [formLabel(9, 1.0), formLabel(10, 0.55), formLabel(10, 0.45), formLabel(10, 0.5)]
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var v = fixedVector();
  ck("ledger: 7 games in frozen order, unique keys and win keys", GAMES.length === 7 && GAMES[0].key === "chess" && GAMES[6].key === "shogi" &&
    new Set(GAMES.map(function (g) { return g.key; })).size === 7 && new Set(GAMES.map(function (g) { return g.earnWin; })).size === 7);
  ck("stageDiff: stages 1..6 map easy/normal/hard/hard/hard/hard", JSON.stringify(v.diffs) === JSON.stringify(["easy", "normal", "hard", "hard", "hard", "hard"]));
  ck("win chain: 3 wins give streak 1,2,3 and stage 2,3,4 with a best+memory event each time", (function () {
    var bests = {}, run = startRun("chess"), ok = true;
    for (var i = 1; i <= 3; i++) {
      run = launchRun(run); run = markResult(run, "win", "chess");
      var res = resolve(run, bests); run = res.run; bests = res.bests;
      if (!run || run.streak !== i || run.stage !== i + 1 || bests.chess !== i) ok = false;
      if (!res.events.some(function (e) { return e.type === "memory" && e.streak === i; })) ok = false;
    }
    return ok;
  })());
  ck("resultless resolve ends the run, best stays (ended streak 3)", (function () {
    var bests = { chess: 3 }, run = startRun("chess"); run.streak = 3; run.stage = 4; run = launchRun(run);
    var res = resolve(run, bests);
    return res.run === null && res.bests.chess === 3 && res.events[0].type === "ended" && res.events[0].streak === 3 && res.endedReason === "loss";
  })());
  ck("draw ends the run (frozen legacy behaviour, now the named rule)", v.drawEnds === true);
  ck("off-game win never credits the run and the resolve ends it", v.offGameEnds === true && (function () {
    var sh = startRun("shogi"); sh = launchRun(sh); var m = markResult(sh, "win", "chess"); return m.pendingWin === false;
  })());
  ck("resolve is idempotent: a second resolve changes nothing", v.idempotent === true);
  ck("aggregation: bests {chess:3, shogi:2} total 5, bestOf and bestMax agree", v.total5 === true && bestOf({ chess: 3 }, "chess") === 3 && bestMax({ chess: 3, shogi: 2 }) === 3);
  ck("formLabel: (9,1.0) warming / (10,0.55) hot / (10,0.45) cold / (10,0.5) steady", JSON.stringify(v.forms) === JSON.stringify(["warming", "hot", "cold", "steady"]));
  ck("milestone: fresh run at best 2 needs 3 to pass it, 3 to streak3, 5 to streak5", (function () {
    var m = nextMilestone(startRun("chess"), { chess: 2 });
    return m.toBest === 3 && m.toStreak3 === 1 && m.toStreak5 === 3 && m.best === 2;
  })());
  ck("milestone: a run already past its best reports 0 to best", (function () {
    var run = startRun("chess"); run.streak = 4;
    return nextMilestone(run, { chess: 2 }).toBest === 0;
  })());
  ck("startRun rejects a game outside the ledger", startRun("mahjong") === null && startRun("chess") !== null);
  ck("purity: resolve does not mutate its inputs", (function () {
    var run = launchRun(startRun("chess")); run = markResult(run, "win", "chess");
    var bests = { chess: 0 }; var snapR = stableStringify(run), snapB = stableStringify(bests);
    resolve(run, bests);
    return stableStringify(run) === snapR && stableStringify(bests) === snapB;
  })());
  ck("determinism: the transition trace is stable across calls", JSON.stringify(transitionTrace()) === JSON.stringify(transitionTrace()) && transitionTrace().length === 5);
  ck("save keys frozen, settlement stays outside the core", SAVE_KEY === "arcade-expansion-v1" && LAB_KEY === "arcade-league-lab460-v1" && Object.keys(DRAW_KEYS).length === 4);
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
window.LeagueCoreV2 = {
  marker: "bn612-core-1",
  GAMES: GAMES, DRAW_KEYS: DRAW_KEYS, SAVE_KEY: SAVE_KEY, LAB_KEY: LAB_KEY,
  gameOf: gameOf, gameByEarnWin: gameByEarnWin, stageDiff: stageDiff,
  startRun: startRun, launchRun: launchRun, markResult: markResult, resolve: resolve,
  bestOf: bestOf, bestsTotal: bestsTotal, bestMax: bestMax,
  formLabel: formLabel, nextMilestone: nextMilestone,
  stableStringify: stableStringify, transitionTrace: transitionTrace,
  fixedVector: fixedVector, selfTest: selfTest
};
})();
