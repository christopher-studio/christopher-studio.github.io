/* ===== PachinkoCoreV2 (BN-584) =====
   Pure logic core for pachinko, rebuilt from the BN-584 spec
   (pachinko-03-rebuild-spec.md). No DOM, no storage, no coins,
   and no randomness of its own: every draw takes an injected
   next() stream, and the seeded helpers below are the
   ARCADE_RNG family (module 03) verbatim, used only by the
   fixed vectors / selfTest. Display selection (figures, the
   full-announcement lamp) takes a SEPARATE display stream and
   never touches the draw stream.

   FROZEN (spec section 3 -- odds, payouts, appearance rates
   and RTP never change):
   - one pack = 100 balls for 20 coins (0.2 coins per ball);
   - start-pocket entry chance 1/6 per launched ball;
   - each entry draws x = floor(next()*99): x 0 -> jackpot
     255 balls (1/99), x 1..4 -> mid 40 balls (4/99),
     x 5..13 -> small 10 balls (9/99), x 14..98 -> miss (85/99);
   - entry EV = 101/99 coins against an expected entry cost
     of 6 balls = 1.2 coins -> designed RTP (101/99)/1.2
     = 0.850168... (about 85.02%);
   - cash-out converts ALL balls at 5 balls = 1 coin, rounded
     DOWN (disclosed in the rules text);
   - board 340x380, pocket (170, 350) r=10, decision zone
     130 px, launch interval 340 ms, at most 6 balls aloft;
   - pins are the deterministic LCG (seed 20261115) forest:
     193 grid + 8 funnel + 9 rim = 210 pins at 340x380.

   What the rebuild changes (spec sections 1-2, with the
   section-4 inventory settled in STATUS-BN584):
   - the definitions (pack / ENTRY_P / DRAW / board / physics
     constants / pin generation) and the settlement
     calculation live in exactly ONE place: this core. The
     shell (module 53) and the lab (module 200) delegate here
     when the core is ready; their own copies stay verbatim
     as fallback only.
   - launches carry a launchId ("pachinkov2-l<seq>"); the
     draw consumption order (entry roll, then the entry draw
     only on an entry) is the shipped order, frozen by the
     section-5 fixed vectors.
   - display randomness (figure choice, the full-announce
     lamp, flight jitter in the shell) moves off the shell random source
     onto a dedicated ARCADE_RNG display stream
     ("pachinko-fx"); the draw stream's consumption is
     untouched (proven by the fixed vectors).
   - settlement moves to the BN-484 keyed path:
     settleKeyFor(cashoutId) = "pachinko:settle:<cashoutId>",
     cashoutId = "pachinkov2-c<seq>"; the key applies to coin
     and free settlements alike (the BN-582 / BN-581
     precedent). On cash-out the shell records the session
     in the lab (module 200 recordSession, id = cashoutId,
     idempotent; the lab archive stays uncapped).
   - reachPlanOf(result) is the canonical presentation plan
     (the body's figure timing 420 ms / +560 ms, 40 ms under
     reduced motion; the lab's reachPlan delegates here).
   - the rules text (module 38) was re-checked against the
     core definitions and matches verbatim -- no text change
     (the shipped line already reads that the draw decides
     and the ball flight is presentation).

   The core never pays: settlement stays shell-side
   (module 53 cashOut -> ARCADE_gamble.settleBet with the
   key above; purchases stay spend-at-buy). */
(function (global) {
"use strict";
var PACK_BALLS = 100, PACK_COST = 20, BALL_COST = 0.2;
var ENTRY_P = 1 / 6;
var DRAW = [
  { id: "jackpot", count: 1, balls: 255, tier: "大当たり" },
  { id: "mid", count: 4, balls: 40, tier: "中当たり" },
  { id: "small", count: 9, balls: 10, tier: "小当たり" }
];
var MISS_COUNT = 85, DRAW_TOTAL = 99;
var BOARD = { w: 340, h: 380, pocket: { x: 170, y: 350, r: 10 }, zonePx: 130, launchMs: 340, maxBalls: 6 };
var PHYS = {
  gravity: 0.36, pinRest: 0.56, wallRestX: 0.55, wallRestTop: 0.5,
  tangentKeep: 0.9, spinFeed: 0.35, spinTake: 0.14, spinDecay: 0.015, spinCurve: 0.0022,
  pinSeed: 20261115, rowStep: 17.5, colStep: 21, jitterX: 6, jitterY: 5,
  pocketClear: 36, domeR: 28, chuteZoneAge: 240, nonEntryZoneAge: 500,
  gravitySurgeAge: 1150, forceResolveAge: 1320, excursionWindow: 90, excursionPx: 7,
  halfStepSpeed: 8, trailPoints: 7, ballR: 5, sfxThrottleMs: 42
};
function entryEvCoins() { return (1 * 51 + 4 * 8 + 9 * 2) / 99; }
function designRtp() { return entryEvCoins() / (6 * BALL_COST); }
function definitionsValid() {
  var counts = 0;
  DRAW.forEach(function (t) { counts += t.count; });
  return PACK_BALLS === 100 && PACK_COST === 20 && counts + MISS_COUNT === DRAW_TOTAL &&
    DRAW[0].balls === 255 && DRAW[1].balls === 40 && DRAW[2].balls === 10 &&
    Math.abs(entryEvCoins() - 101 / 99) < 1e-12 && Math.abs(designRtp() - (101 / 99) / 1.2) < 1e-12 &&
    BOARD.pocket.x === 170 && BOARD.pocket.y === 350 && BOARD.pocket.r === 10;
}
/* One entry draw on the injected stream. Returns
   { x, balls, tier, tierId } (tier "" / tierId "miss" on a miss). */
function entryDraw(next) {
  var x = Math.floor(next() * 99);
  if (x < 1) return { x: x, balls: 255, tier: "大当たり", tierId: "jackpot" };
  if (x < 5) return { x: x, balls: 40, tier: "中当たり", tierId: "mid" };
  if (x < 14) return { x: x, balls: 10, tier: "小当たり", tierId: "small" };
  return { x: x, balls: 0, tier: "", tierId: "miss" };
}
function entryDrawChecked(next) {
  if (typeof next !== "function") return { ok: false, reason: "bad-stream" };
  var d = entryDraw(next);
  if (!(d.x >= 0 && d.x <= 98 && Math.floor(d.x) === d.x)) return { ok: false, reason: "bad-x" };
  return { ok: true, x: d.x, balls: d.balls, tier: d.tier, tierId: d.tierId };
}
function rollEntry(next) { return next() < ENTRY_P; }
/* One launch on the draw stream, in the shipped consumption
   order: the entry roll first, the entry draw only on an
   entry. Carries the launchId. */
function launch(next, seq) {
  var enters = rollEntry(next);
  var draw = enters ? entryDraw(next) : null;
  return { launchId: "pachinkov2-l" + (seq | 0), enters: enters, draw: draw };
}
function cashoutIdFor(seq) { return "pachinkov2-c" + (seq | 0); }
function settleKeyFor(cashoutId) { return "pachinko:settle:" + cashoutId; }
/* Cash-out calculation: all balls at 5 balls = 1 coin,
   rounded down. { ret, remainder } (+ coins alias). */
function cashOutFor(totalBalls) {
  if (typeof totalBalls !== "number" || !(totalBalls >= 0) || Math.floor(totalBalls) !== totalBalls) return null;
  var ret = Math.floor(totalBalls / 5);
  return { ret: ret, coins: ret, remainder: totalBalls - ret * 5 };
}
/* --- presentation: figure / lamp selection on the DISPLAY
   stream (never the draw stream) --- */
var FIG_POOLS = { jackpot: ["7"], mid: ["2", "4", "6", "8"], small: ["1", "3", "5", "9"] };
var FIG_CLS = { jackpot: "gold", mid: "green", small: "blue", miss: "" };
var HEAT = { jackpot: 1, mid: 0.6, small: 0.35, miss: 0 };
function figurePlan(res, fx) {
  var tierId = res && (res.tierId || (res.tier === "大当たり" ? "jackpot" : res.tier === "中当たり" ? "mid" : res.tier === "小当たり" ? "small" : "miss"));
  if (!(tierId in HEAT)) tierId = "miss";
  var kanzen = tierId === "jackpot" && fx() < 0.2;
  if (tierId === "miss") {
    var a = 1 + Math.floor(fx() * 9), b = 1 + Math.floor(fx() * 9), c = 1 + Math.floor(fx() * 9);
    if (a === b && b === c) c = (c % 9) + 1;
    return { kanzen: false, digits: [String(a), String(b), String(c)], digit: null, cls: "", heat: 0, tierId: "miss" };
  }
  var pool = FIG_POOLS[tierId];
  var digit = pool[Math.floor(fx() * pool.length)];
  return { kanzen: kanzen, digits: [digit, digit, digit], digit: digit, cls: FIG_CLS[tierId], heat: HEAT[tierId], tierId: tierId };
}
/* The canonical reach presentation plan (the body's figure
   timing; the lab module 200 reachPlan delegates here). */
function reachPlanOf(tierId, opts) {
  if (!(tierId in HEAT)) return { ok: false, reason: "bad-tier" };
  var rm = !!(opts && opts.reducedMotion);
  if (rm) {
    return { ok: true, tier: tierId, reducedMotion: true,
      steps: [{ fig: 0, atMs: 0 }, { fig: 1, atMs: 40 }, { fig: 2, atMs: 80, revealMs: 40, slow: 1 }],
      kanzen: { applies: tierId === "jackpot", prob: 0.2 }, heat: HEAT[tierId], holdMs: 0, totalMs: 120 };
  }
  var jackpot = tierId === "jackpot";
  var reveal = jackpot ? 1600 : 560;
  return { ok: true, tier: tierId, reducedMotion: false,
    steps: [{ fig: 0, atMs: 0 }, { fig: 1, atMs: 420 },
      { fig: 2, atMs: 980, revealMs: reveal, slow: jackpot ? 0.35 : 1 }],
    kanzen: { applies: jackpot, prob: 0.2 }, heat: HEAT[tierId],
    holdMs: jackpot ? 900 : 0, totalMs: 980 + reveal + (jackpot ? 900 : 0) };
}
/* --- pin forest: the body's deterministic generation,
   verbatim (LCG seed 20261115) --- */
function buildPins(W, H) {
  var pins = [], rows = [], rim = [];
  var pocket = { x: W / 2, y: H - 30, r: 10 };
  var seed = PHYS.pinSeed;
  function rnd() { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; }
  var rowStep = PHYS.rowStep, nRows = 0, grid = 0;
  for (var y = 54; y <= H - 88; y += rowStep, nRows++) {
    var rowArr = [];
    var off = (nRows % 2) ? 10.5 : 0;
    for (var x = 26 + off; x <= W - 24; x += PHYS.colStep) {
      var px = x + (rnd() - 0.5) * PHYS.jitterX, py = y + (rnd() - 0.5) * PHYS.jitterY;
      var dxp = px - pocket.x, dyp = py - pocket.y;
      if (dxp * dxp + dyp * dyp < PHYS.pocketClear * PHYS.pocketClear) continue;
      if (px > W - 44 && py < 92) continue;
      var p = { x: px, y: py, r: 2.2, gold: false };
      rowArr.push(p); pins.push(p); grid++;
    }
    rows.push({ y: y, pins: rowArr });
  }
  var funnel = 0;
  for (var s = -1; s <= 1; s += 2) for (var k = 0; k < 4; k++) {
    var fp = { x: pocket.x + s * (54 - k * 12), y: (H - 88) + k * 11, r: 2.4, gold: true };
    rim.push(fp); pins.push(fp); funnel++;
  }
  var rimCount = 0;
  for (var a = 0; a < 360; a += 30) {
    if (a < 50 || a > 310) continue;
    var rad = (a - 90) * Math.PI / 180;
    var rp = { x: pocket.x + Math.cos(rad) * 19, y: pocket.y + Math.sin(rad) * 19, r: 2.4, gold: true };
    rim.push(rp); pins.push(rp); rimCount++;
  }
  return { pins: pins, rows: rows, rim: rim, pocket: pocket, counts: { grid: grid, funnel: funnel, rim: rimCount, total: pins.length } };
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
function entryDrawSeq(seed, n) {
  var rng = createRng(hashSeed(seed, "pachinko")), out = [];
  for (var i = 0; i < n; i++) { var d = entryDraw(rng); out.push(d.x + ":" + d.balls); }
  return out;
}
function launchSeq(seed, n) {
  var rng = createRng(hashSeed(seed, "pachinko")), out = [];
  for (var i = 0; i < n; i++) { var L = launch(rng, i + 1); out.push(L.enters ? "E" + L.draw.balls : "-"); }
  return out;
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  t("entryDraw vectors master 1: 9:10, 94:0, 29:0, 79:0, 58:0, 73:0, 89:0, 42:0, 72:0, 54:0",
    JSON.stringify(entryDrawSeq(1, 10)) === JSON.stringify(["9:10", "94:0", "29:0", "79:0", "58:0", "73:0", "89:0", "42:0", "72:0", "54:0"]));
  t("entryDraw vectors master 42: 25:0, 38:0, 32:0, 26:0, 11:10, 62:0, 33:0, 33:0, 44:0, 38:0",
    JSON.stringify(entryDrawSeq(42, 10)) === JSON.stringify(["25:0", "38:0", "32:0", "26:0", "11:10", "62:0", "33:0", "33:0", "44:0", "38:0"]));
  t("entryDraw vectors master 410: 33:0, 81:0, 60:0, 11:10, 36:0, 6:10, 56:0, 39:0, 12:10, 3:40",
    JSON.stringify(entryDrawSeq(410, 10)) === JSON.stringify(["33:0", "81:0", "60:0", "11:10", "36:0", "6:10", "56:0", "39:0", "12:10", "3:40"]));
  t("launch vectors master 1 (20 launches): E0 at 1, 10, 16, 18 only",
    JSON.stringify(launchSeq(1, 20)) === JSON.stringify(["E0", "-", "-", "-", "-", "-", "-", "-", "-", "E0", "-", "-", "-", "-", "-", "E0", "-", "E0", "-", "-"]));
  t("launch vectors master 42 / 410 (20 launches each)",
    JSON.stringify(launchSeq(42, 20)) === JSON.stringify(["-", "-", "-", "-", "E0", "-", "-", "-", "-", "-", "E0", "-", "E0", "-", "-", "-", "-", "-", "-", "-"]) &&
    JSON.stringify(launchSeq(410, 20)) === JSON.stringify(["-", "-", "-", "E0", "E0", "-", "E40", "E0", "-", "-", "-", "-", "E0", "E0", "-", "-", "-", "-", "-", "E0"]));
  t("definitions: entry EV 101/99, design RTP (101/99)/1.2 = 0.850168..., definitionsValid",
    definitionsValid() && Math.abs(entryEvCoins() - 101 / 99) < 1e-12 && Math.abs(designRtp() - 0.850168) < 1e-6);
  (function () {
    var cases = [[0, 0, 0], [4, 0, 4], [5, 1, 0], [103, 20, 3], [255, 51, 0]];
    t("cash-out vectors: 0->0, 4->0 (rem 4), 5->1, 103->20 (rem 3), 255->51; bad input refused",
      cases.every(function (c) { var r = cashOutFor(c[0]); return r && r.ret === c[1] && r.remainder === c[2]; }) && cashOutFor(-1) === null && cashOutFor(2.5) === null);
  })();
  (function () {
    var bp = buildPins(340, 380);
    t("pin forest at 340x380: grid 193 + funnel 8 + rim 9 = 210 pins, pocket (170, 350) r10",
      bp.counts.grid === 193 && bp.counts.funnel === 8 && bp.counts.rim === 9 && bp.counts.total === 210 &&
      bp.pocket.x === 170 && bp.pocket.y === 350 && bp.pocket.r === 10);
  })();
  (function () {
    var rng = createRng(hashSeed(999, "pachinko")), c = { jackpot: 0, mid: 0, small: 0, miss: 0 };
    for (var i = 0; i < 99000; i++) c[entryDraw(rng).tierId]++;
    t("uniformity: pinned master 999, 99,000 entry draws -> jackpot 1011 / mid 4009 / small 8980 / miss 85000",
      c.jackpot === 1011 && c.mid === 4009 && c.small === 8980 && c.miss === 85000);
  })();
  (function () {
    var rng = createRng(hashSeed(999, "pachinko")), e = 0;
    for (var i = 0; i < 60000; i++) if (rollEntry(rng)) e++;
    t("uniformity: pinned master 999, 60,000 entry rolls -> 10090 entries (expectation 10000)",
      e === 10090);
  })();
  (function () {
    var fxA = createRng(hashSeed(7, "pachinko-fx")), fxB = createRng(hashSeed(7, "pachinko-fx"));
    var miss = figurePlan({ tierId: "miss" }, fxA);
    var miss2 = figurePlan({ tierId: "miss" }, fxB);
    var jackFx = function () { return 0.1; };
    var jack = figurePlan({ tierId: "jackpot" }, jackFx);
    var midFx = createRng(hashSeed(8, "pachinko-fx"));
    var okMid = true;
    for (var i = 0; i < 50; i++) { var mp = figurePlan({ tierId: "mid" }, midFx); if (["2", "4", "6", "8"].indexOf(mp.digit) < 0 || mp.cls !== "green") okMid = false; }
    t("figurePlan: miss figures never all-equal and are display-stream deterministic; jackpot digit 7 with kanzen at fx<0.2; mid pool is even digits, green",
      JSON.stringify(miss) === JSON.stringify(miss2) && !(miss.digits[0] === miss.digits[1] && miss.digits[1] === miss.digits[2]) &&
      jack.digit === "7" && jack.kanzen === true && jack.cls === "gold" && okMid);
  })();
  (function () {
    var p = reachPlanOf("jackpot", null), m = reachPlanOf("mid", null), rm = reachPlanOf("small", { reducedMotion: true });
    t("reachPlanOf: body timing 420/+560 (fig2 at 980), jackpot reveal 1600 at slow 0.35 with 900 hold, RM total 120, bad tier refused",
      p.ok && p.steps[1].atMs === 420 && p.steps[2].atMs === 980 && p.steps[2].revealMs === 1600 && p.steps[2].slow === 0.35 && p.holdMs === 900 &&
      m.steps[2].revealMs === 560 && rm.totalMs === 120 && !reachPlanOf("nope", null).ok);
  })();
  (function () {
    var a = JSON.stringify(launchSeq(99, 20)), b = JSON.stringify(launchSeq(99, 20));
    var L = launch(createRng(hashSeed(5, "pachinko")), 12);
    t("determinism + ids: same seed launches identically twice; launchId pachinkov2-l12; settle key pachinko:settle:pachinkov2-c3",
      a === b && L.launchId === "pachinkov2-l12" && cashoutIdFor(3) === "pachinkov2-c3" && settleKeyFor("pachinkov2-c3") === "pachinko:settle:pachinkov2-c3");
  })();
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.PachinkoCoreV2 = {
  marker: "bn584-core-1",
  PACK_BALLS: PACK_BALLS, PACK_COST: PACK_COST, BALL_COST: BALL_COST, ENTRY_P: ENTRY_P,
  DRAW: DRAW, MISS_COUNT: MISS_COUNT, DRAW_TOTAL: DRAW_TOTAL, BOARD: BOARD, PHYS: PHYS,
  FIG_POOLS: FIG_POOLS, HEAT: HEAT,
  entryEvCoins: entryEvCoins, designRtp: designRtp, definitionsValid: definitionsValid,
  entryDraw: entryDraw, entryDrawChecked: entryDrawChecked, rollEntry: rollEntry, launch: launch,
  cashoutIdFor: cashoutIdFor, settleKeyFor: settleKeyFor, cashOutFor: cashOutFor,
  figurePlan: figurePlan, reachPlanOf: reachPlanOf, buildPins: buildPins,
  hashSeed: hashSeed, createRng: createRng, entryDrawSeq: entryDrawSeq, launchSeq: launchSeq,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
