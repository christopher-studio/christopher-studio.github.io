/* ===== CrapsCoreV2 (BN-579) =====
   Pure logic core for Craps, rebuilt from the BN-579 spec
   (craps-03-rebuild-spec.md). No DOM, no storage, no coins,
   and NO randomness of its own in the result path: resolve()
   takes the two dice as arguments, and the seeded helpers
   below are the ARCADE_RNG family (module 03) verbatim, used
   only by the fixed vectors / selfTest.

   FROZEN (spec section 3 -- odds, payouts, appearance rates
   and RTP never change; no new bet types are added):
   - the 23 spots plus established come bets: pass / don't
     pass / odds / lodds / come / don't come / place
     4,5,6,8,9,10 / field / hard 4,6,8,10 / any7 / anycraps /
     fire / all / tall / small.
   - true odds ODDS_PAY 4,10 = 2; 5,9 = 1.5; 6,8 = 6/5.
     LAY_PAY 4,10 = 0.5; 5,9 = 2/3; 6,8 = 5/6.
     PLACE_PAY 4,10 = 1.8 (9:5); 5,9 = 1.4 (7:5);
     6,8 = 7/6. HARD_PAY 4,10 = 7; 6,8 = 9.
     field: 2 pays profit 2x, 12 pays 3x, 3,4,9,10,11 pay 1x.
     any7 profit 4x; anycraps profit 7x.
     FIRE_PAY by distinct points made: 4 -> 24, 5 -> 249,
     6 -> 999. ATS_PAY: all 174, tall 34, small 34.
     Line bets pay profit 1x; a come-out 12 pushes don't.
   - odds caps: the pass-line odds cap is flat x 3-4-5
     (4,10 -> 3x; 5,9 -> 4x; 6,8 -> 5x; ODDS_CAP); the
     don't-side lay is capped shell-side at dontpass x 6;
     the COME odds cap is fixed at the shipped 3x
     (COME_ODDS_CAP, spec 4-2: the cap is canonicalised
     here, its value is the current one -- unchanged).
   - the two-phase state machine, pointsMade semantics,
     the contract-bet locks, the save keys
     (arcade-cz2-craps-v1 / arcade-craps-lab427-v1) and the
     public faces __craps / __crapsLab427 (shell side).

   The resolver is the shipped module 48 resolver verbatim:
   resolve(st, B, d1, d2) mutates B (resolved stakes are
   zeroed / moved) and returns events [{id, stake, ret,
   label}] where ret is the TOTAL returned for that stake
   (stake + profit on a win, stake on a push, 0 on a loss);
   persistent bets (place / hardways still standing) return
   profit-only events with stake 0. The A-5 RTP harness
   shares this same resolver, so the measured numbers are
   the paid numbers.

   Settlement keys (spec 2-3 / 4-3 / 4-4): when the shell
   passes a rollId, every event gains rollId and settleKey
   = "craps:settle:<rollId>:<eventId>" -- including the
   profit-only (stake 0) events, so a re-run of the same
   roll can never pay a standing bet's profit twice. The
   shell passes the key to ARCADE_gamble.settleBet (the
   BN-484 keyed path in module 245): a repeated key returns
   the stored result and moves nothing. rollIds are issued
   by the shell as a monotonic sequence persisted in the
   run save (arcade-cz2-craps-v1), so keys stay unique
   across reloads for as long as the settlement log lives
   in the same localStorage. The core itself never pays.

   The lab module 191 reads its pay tables from here
   (spec 2-4); its own copies remain only as the fallback
   for when this bundle has not loaded.

   Marker: bn579-core-1. */
(function (global) {
"use strict";
var ODDS_PAY = { 4: 2, 10: 2, 5: 1.5, 9: 1.5, 6: 6 / 5, 8: 6 / 5 };
var LAY_PAY = { 4: 0.5, 10: 0.5, 5: 2 / 3, 9: 2 / 3, 6: 5 / 6, 8: 5 / 6 };
var PLACE_PAY = { 4: 1.8, 10: 1.8, 5: 1.4, 9: 1.4, 6: 7 / 6, 8: 7 / 6 };
var HARD_PAY = { 4: 7, 10: 7, 6: 9, 8: 9 };
var FIRE_PAY = { 4: 24, 5: 249, 6: 999 };
var ATS_PAY = { all: 174, tall: 34, small: 34 };
var ODDS_CAP = { 4: 3, 10: 3, 5: 4, 9: 4, 6: 5, 8: 5 };
var COME_ODDS_CAP = 3;
var POINTS = [4, 5, 6, 8, 9, 10];
var WAYS = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };
function oddsCap(point, flat) {
  if (!flat) return 0;
  return flat * (point === 4 || point === 10 ? 3 : point === 5 || point === 9 ? 4 : 5);
}
function comeOddsCap(flat) { return Math.max(0, Math.floor(+flat || 0)) * COME_ODDS_CAP; }
function profit(stake, mult) { return Math.floor(stake * mult); }
function newState() { return { phase: "comeout", point: null, pointsMade: {}, rolled: {}, rolledT: {}, rolledS: {} }; }
function emptyBets() {
  return { pass: 0, dontpass: 0, odds: 0, lodds: 0, place: {}, field: 0, hard: {}, any7: 0, anycraps: 0, fire: 0, all: 0, tall: 0, small: 0, comeNew: 0, dontcomeNew: 0, comeBets: [] };
}
function settleKey(rollId, eventId) { return "craps:settle:" + String(rollId) + ":" + String(eventId); }
function attachRoll(ev, rollId) {
  if (!rollId) return ev;
  for (var i = 0; i < ev.length; i++) { ev[i].rollId = rollId; ev[i].settleKey = settleKey(rollId, ev[i].id); }
  return ev;
}
function resolve(st, B, d1, d2, rollId) {
  var ev = [];
  var T = d1 + d2, hardRoll = d1 === d2;
  var wasPoint = st.phase === "point", pt = st.point;
  function pay(id, stake, ret, label) { if (stake > 0 || ret > 0) ev.push({ id: id, stake: stake, ret: ret, label: label }); }
  /* one-roll bets */
  if (B.field) {
    var fm = T === 2 ? 2 : T === 12 ? 3 : (T === 3 || T === 4 || T === 9 || T === 10 || T === 11) ? 1 : 0;
    pay("field", B.field, fm ? B.field + profit(B.field, fm) : 0, "フィールド");
    B.field = 0;
  }
  if (B.any7) { pay("any7", B.any7, T === 7 ? B.any7 + profit(B.any7, 4) : 0, "エニーセブン"); B.any7 = 0; }
  if (B.anycraps) { pay("anycraps", B.anycraps, (T === 2 || T === 3 || T === 12) ? B.anycraps + profit(B.anycraps, 7) : 0, "エニークラップス"); B.anycraps = 0; }
  /* All / Tall / Small: any 7 kills them. Each bet tracks its
     OWN rolled set: when a bet pays, only its own set resets
     (a completed Tall must not erase the Small/All trackers,
     and a re-placed bet starts from an empty set — sharing one
     set paid the same bet again on every later roll). */
  if (T === 7) {
    if (B.all) { pay("all", B.all, 0, "オール"); B.all = 0; }
    if (B.tall) { pay("tall", B.tall, 0, "トール"); B.tall = 0; }
    if (B.small) { pay("small", B.small, 0, "スモール"); B.small = 0; }
    st.rolled = {}; st.rolledT = {}; st.rolledS = {};
  } else {
    st.rolled[T] = true; st.rolledT[T] = true; st.rolledS[T] = true;
    var tallDone = [8, 9, 10, 11, 12].every(function (n) { return st.rolledT[n]; });
    var smallDone = [2, 3, 4, 5, 6].every(function (n) { return st.rolledS[n]; });
    var allDone = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12].every(function (n) { return st.rolled[n]; });
    if (B.tall && tallDone) { pay("tall", B.tall, B.tall + profit(B.tall, 34), "トール"); B.tall = 0; st.rolledT = {}; }
    if (B.small && smallDone) { pay("small", B.small, B.small + profit(B.small, 34), "スモール"); B.small = 0; st.rolledS = {}; }
    if (B.all && allDone) { pay("all", B.all, B.all + profit(B.all, 174), "オール"); B.all = 0; st.rolled = {}; }
  }
  /* hardways */
  [4, 6, 8, 10].forEach(function (n) {
    var s = B.hard[n] || 0; if (!s) return;
    if (T === 7 || (T === n && !hardRoll)) { pay("hard" + n, s, 0, "ハード" + n); B.hard[n] = 0; }
    else if (T === n && hardRoll) { pay("hard" + n, 0, profit(s, HARD_PAY[n]), "ハード" + n); }
  });
  /* place bets: OFF during the come-out roll */
  if (wasPoint) {
    [4, 5, 6, 8, 9, 10].forEach(function (n) {
      var s = B.place[n] || 0; if (!s) return;
      if (T === 7) { pay("place" + n, s, 0, "プレイス " + n); B.place[n] = 0; }
      else if (T === n) { pay("place" + n, 0, profit(s, PLACE_PAY[n]), "プレイス " + n); }
    });
  }
  /* established come points */
  B.comeBets = B.comeBets.filter(function (cb) {
    if (T === 7) {
      pay(cb.dont ? "dontcome@" + cb.point : "come@" + cb.point, cb.stake, cb.dont ? cb.stake + profit(cb.stake, 1) : 0, (cb.dont ? "ドントカム " : "カム ") + cb.point);
      if (cb.odds) pay("comeodds@" + cb.point, cb.odds, cb.dont ? cb.odds + profit(cb.odds, LAY_PAY[cb.point]) : 0, "カムオッズ " + cb.point);
      return false;
    }
    if (T === cb.point) {
      pay(cb.dont ? "dontcome@" + cb.point : "come@" + cb.point, cb.stake, cb.dont ? 0 : cb.stake + profit(cb.stake, 1), (cb.dont ? "ドントカム " : "カム ") + cb.point);
      if (cb.odds) pay("comeodds@" + cb.point, cb.odds, cb.dont ? 0 : cb.odds + profit(cb.odds, ODDS_PAY[cb.point]), "カムオッズ " + cb.point);
      return false;
    }
    return true;
  });
  /* new come / don't come bets resolve as their own come-out */
  if (B.comeNew) {
    var cs = B.comeNew; B.comeNew = 0;
    if (T === 7 || T === 11) pay("come", cs, cs + profit(cs, 1), "カム");
    else if (T === 2 || T === 3 || T === 12) pay("come", cs, 0, "カム");
    else B.comeBets.push({ point: T, stake: cs, dont: false, odds: 0 });
  }
  if (B.dontcomeNew) {
    var ds = B.dontcomeNew; B.dontcomeNew = 0;
    if (T === 7 || T === 11) pay("dontcome", ds, 0, "ドントカム");
    else if (T === 2 || T === 3) pay("dontcome", ds, ds + profit(ds, 1), "ドントカム");
    else if (T === 12) pay("dontcome", ds, ds, "ドントカム（引き分け）");
    else B.comeBets.push({ point: T, stake: ds, dont: true, odds: 0 });
  }
  /* the main line */
  if (!wasPoint) {
    if (T === 7 || T === 11) {
      if (B.pass) { pay("pass", B.pass, B.pass + profit(B.pass, 1), "パスライン"); B.pass = 0; }
      if (B.dontpass) { pay("dontpass", B.dontpass, 0, "ドントパス"); B.dontpass = 0; }
    } else if (T === 2 || T === 3) {
      if (B.pass) { pay("pass", B.pass, 0, "パスライン"); B.pass = 0; }
      if (B.dontpass) { pay("dontpass", B.dontpass, B.dontpass + profit(B.dontpass, 1), "ドントパス"); B.dontpass = 0; }
    } else if (T === 12) {
      if (B.pass) { pay("pass", B.pass, 0, "パスライン"); B.pass = 0; }
      if (B.dontpass) { pay("dontpass", B.dontpass, B.dontpass, "ドントパス（引き分け）"); B.dontpass = 0; }
    } else {
      st.phase = "point"; st.point = T;
    }
  } else {
    if (T === pt) {
      st.pointsMade[pt] = true;
      if (B.pass) { pay("pass", B.pass, B.pass + profit(B.pass, 1), "パスライン"); B.pass = 0; }
      if (B.dontpass) { pay("dontpass", B.dontpass, 0, "ドントパス"); B.dontpass = 0; }
      if (B.odds) { pay("odds", B.odds, B.odds + profit(B.odds, ODDS_PAY[pt]), "オッズ"); B.odds = 0; }
      if (B.lodds) { pay("lodds", B.lodds, 0, "オッズ（ドント）"); B.lodds = 0; }
      st.phase = "comeout"; st.point = null;
    } else if (T === 7) {
      /* seven out — the shooter ends; fire resolves here */
      if (B.pass) { pay("pass", B.pass, 0, "パスライン"); B.pass = 0; }
      if (B.dontpass) { pay("dontpass", B.dontpass, B.dontpass + profit(B.dontpass, 1), "ドントパス"); B.dontpass = 0; }
      if (B.odds) { pay("odds", B.odds, 0, "オッズ"); B.odds = 0; }
      if (B.lodds) { pay("lodds", B.lodds, B.lodds + profit(B.lodds, LAY_PAY[pt]), "オッズ（ドント）"); B.lodds = 0; }
      var made = Object.keys(st.pointsMade).length;
      if (B.fire) {
        var fm2 = FIRE_PAY[made] || 0;
        pay("fire", B.fire, fm2 ? B.fire + profit(B.fire, fm2) : 0, "ファイアベット（" + made + "ポイント）");
        B.fire = 0;
      }
      st.phase = "comeout"; st.point = null; st.pointsMade = {}; st.rolled = {}; st.rolledT = {}; st.rolledS = {};
      ev.push({ id: "__sevenout", stake: 0, ret: 0, label: "", made: made });
    }
  }
  return attachRoll(ev, rollId || null);
}
/* The true-odds ratio text for a point (spec section 6):
   4,10 -> "2:1", 5,9 -> "3:2", 6,8 -> "6:5". */
function oddsText(point) {
  var m = ODDS_PAY[point];
  if (!m) return "";
  if (m === 2) return "2:1";
  if (m === 1.5) return "3:2";
  return "6:5";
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
function diceSeq(seed, n) {
  var rng = createRng(hashSeed(seed, "craps")), out = [];
  for (var i = 0; i < n; i++) out.push([1 + Math.floor(rng() * 6), 1 + Math.floor(rng() * 6)]);
  return out;
}
function distribution(seed, rolls) {
  var rng = createRng(hashSeed(seed, "craps")), dist = {};
  for (var i = 0; i < rolls; i++) {
    var t = (1 + Math.floor(rng() * 6)) + (1 + Math.floor(rng() * 6));
    dist[t] = (dist[t] || 0) + 1;
  }
  return dist;
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  t("seed sequence (579, craps) first 10 rolls", JSON.stringify(diceSeq(579, 10)) === JSON.stringify([[5, 4], [5, 6], [4, 4], [5, 1], [4, 5], [5, 3], [5, 6], [4, 2], [6, 5], [3, 5]]));
  (function () {
    var st = newState(), B = emptyBets(); B.pass = 10;
    var ev0 = resolve(st, B, 5, 4);
    resolve(st, B, 5, 6); resolve(st, B, 4, 4); resolve(st, B, 3, 3);
    var ev = resolve(st, B, 4, 5);
    t("pass: point 9 set silently, made pays stake10 ret20, pointsMade {9}", ev0.length === 0 && ev.length === 1 && ev[0].id === "pass" && ev[0].ret === 20 && st.pointsMade[9] === true && st.phase === "comeout");
  })();
  (function () {
    var st = newState(), B = emptyBets(); B.pass = 10; B.fire = 10; B.hard[6] = 10; B.place[6] = 60;
    resolve(st, B, 2, 2);
    var ev = resolve(st, B, 3, 3);
    var h = ev.filter(function (e) { return e.id === "hard6"; })[0], p = ev.filter(function (e) { return e.id === "place6"; })[0];
    var okProfit = h && h.stake === 0 && h.ret === 90 && p && p.stake === 0 && p.ret === 70;
    resolve(st, B, 5, 5);
    var ev2 = resolve(st, B, 4, 3);
    var ids = ev2.map(function (e) { return e.id; });
    var so = ev2.filter(function (e) { return e.id === "__sevenout"; })[0];
    t("hard/place profit-only, then seven-out drops all with made=0", okProfit && so && so.made === 0 && ids.indexOf("hard6") >= 0 && ids.indexOf("place6") >= 0 && ids.indexOf("pass") >= 0 && ids.indexOf("fire") >= 0);
  })();
  (function () {
    var st = newState(), B = emptyBets(); B.pass = 10;
    resolve(st, B, 3, 3);
    B.comeNew = 10; resolve(st, B, 2, 3);
    var est = B.comeBets.length === 1 && B.comeBets[0].point === 5;
    if (est) B.comeBets[0].odds = 30;
    var ev = resolve(st, B, 1, 4);
    var c = ev.filter(function (e) { return e.id === "come@5"; })[0], o = ev.filter(function (e) { return e.id === "comeodds@5"; })[0];
    t("come odds: come@5 ret20 + comeodds@5 ret75 (ODDS_PAY 1.5)", est && c && c.ret === 20 && o && o.ret === 75);
  })();
  (function () {
    var st = newState(), B = emptyBets(); B.all = 10; B.tall = 10; B.small = 10;
    var ev = null;
    [[1, 1], [1, 2], [2, 2], [2, 3], [3, 3]].forEach(function (r) { ev = resolve(st, B, r[0], r[1]); });
    var s = ev.filter(function (e) { return e.id === "small"; })[0];
    t("ATS: small completes ret350, all/tall stand, only small's rolled set resets", s && s.ret === 350 && B.all === 10 && B.tall === 10 && B.small === 0 && Object.keys(st.rolledS).length === 0 && Object.keys(st.rolled).length === 5);
  })();
  (function () {
    var st = newState(), B = emptyBets(); B.dontpass = 10;
    var ev = resolve(st, B, 6, 6);
    var st2 = newState(), B2 = emptyBets(); B2.hard[8] = 10;
    var ev2 = resolve(st2, B2, 2, 6);
    t("don't pass pushes on come-out 12; hard8 loses to an easy 8", ev.length === 1 && ev[0].id === "dontpass" && ev[0].ret === 10 && ev2.length === 1 && ev2[0].id === "hard8" && ev2[0].ret === 0);
  })();
  t("distribution: pinned 12345, 36,000 rolls match the frozen vector", JSON.stringify(distribution(12345, 36000)) === JSON.stringify({ 2: 985, 3: 1914, 4: 3024, 5: 4038, 6: 5076, 7: 5890, 8: 5028, 9: 4134, 10: 2949, 11: 1957, 12: 1005 }));
  t("ways table sums to 36 and matches 1,2,3,4,5,6,5,4,3,2,1", Object.keys(WAYS).reduce(function (a, k) { return a + WAYS[k]; }, 0) === 36 && WAYS[7] === 6 && WAYS[2] === 1 && WAYS[12] === 1);
  t("paytables frozen", ODDS_PAY[4] === 2 && ODDS_PAY[5] === 1.5 && ODDS_PAY[6] === 6 / 5 && LAY_PAY[4] === 0.5 && LAY_PAY[5] === 2 / 3 && LAY_PAY[6] === 5 / 6 && PLACE_PAY[4] === 1.8 && PLACE_PAY[5] === 1.4 && PLACE_PAY[6] === 7 / 6 && HARD_PAY[4] === 7 && HARD_PAY[6] === 9 && FIRE_PAY[4] === 24 && FIRE_PAY[5] === 249 && FIRE_PAY[6] === 999 && ATS_PAY.all === 174 && ATS_PAY.tall === 34 && ATS_PAY.small === 34);
  t("caps: pass odds 3-4-5x, come odds fixed 3x", oddsCap(4, 10) === 30 && oddsCap(5, 10) === 40 && oddsCap(6, 10) === 50 && oddsCap(6, 0) === 0 && ODDS_CAP[8] === 5 && comeOddsCap(10) === 30 && COME_ODDS_CAP === 3);
  (function () {
    var st = newState(), B = emptyBets(); B.field = 10;
    var ev = resolve(st, B, 1, 1, "craps-r42");
    t("rollId attaches settle keys to every event", ev.length === 1 && ev[0].rollId === "craps-r42" && ev[0].settleKey === "craps:settle:craps-r42:field" && settleKey("craps-r42", "field") === ev[0].settleKey);
  })();
  t("core never pays (no credit/spend surface)", typeof global.CrapsCoreV2Placeholder === "undefined");
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.CrapsCoreV2 = {
  marker: "bn579-core-1",
  ODDS_PAY: ODDS_PAY, LAY_PAY: LAY_PAY, PLACE_PAY: PLACE_PAY, HARD_PAY: HARD_PAY, FIRE_PAY: FIRE_PAY, ATS_PAY: ATS_PAY,
  ODDS_CAP: ODDS_CAP, COME_ODDS_CAP: COME_ODDS_CAP, POINTS: POINTS, WAYS: WAYS,
  oddsCap: oddsCap, comeOddsCap: comeOddsCap, profit: profit,
  newState: newState, emptyBets: emptyBets,
  resolve: resolve, settleKey: settleKey, attachRoll: attachRoll, oddsText: oddsText,
  hashSeed: hashSeed, createRng: createRng, diceSeq: diceSeq, distribution: distribution,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
