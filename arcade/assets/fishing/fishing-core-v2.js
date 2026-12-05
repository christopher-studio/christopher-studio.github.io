/* ===== FishingCoreV2 (BN-553) =====
   Pure logic core for the fishing dex, rebuilt from the
   BN-553 spec (fishing-03-rebuild-spec.md). No DOM, no real
   clock, no ambient randomness: the fight runs on a fixed
   step and every outcome-relevant draw (tier / species /
   size, the wait delay and nibble list, the dash direction
   and interval jitter, the fish's lateral seed) comes from
   the trip's seeded LCG.
   Frozen (unchanged from the legacy shell, module 36): the
   five spots and their full rosters with size bands, the
   night rosters at the three classic spots, the tier weights
   55/28/12/5 with the cast-quality shifts, TIER_PTS
   2/5/10/20 plus the first-catch +5 (paid shell-side), the
   hook windows 1300/1000/750 ms, the dash interval table
   [2.4, 2.1, 1.8, 1.5] with the difficulty frequency factor
   and the (1 + fatigue x 1.6) fatigue factor, the landing
   ring LAND_R0 118 / LAND_TARGET_R 34 / LAND_TOL 13 over a
   0.85 s leap, the fight's per-second rates, settlement
   (trip-end earnScore once, shell-side) and the BN-193
   milestone gates (shell-side; the core never pays).
   Changed here, per spec section 4 inventory (frozen
   2026-12-04):
   (1) the fight's fixed step is 1/60 s with an accumulator --
   the step IS the legacy 60 Hz frame, so the legacy
   per-second rates become per-step constants verbatim and
   20/30/60/120 Hz displays produce identical fights; the
   legacy 50 ms frame clamp stays as the most physics time
   one frame may advance;
   (2) the core rng is the lab-lineage LCG
   (1664525/1013904223), the same judgement as BN-551/552:
   the fishing lab (module 177) publishes no rng sequence
   (its weatherAt is FNV-derived and rng-independent), so
   the LCG keeps every published lab sample intact while
   making the trip fully reproducible from its seed;
   (3) determinism covers every outcome draw: tier, species,
   size, the wait delay + nibble list, and the fight's dash
   direction / interval / lateral seed. Presentation-only
   randomness (ripples, splashes, the school, clouds, click
   tone jitter) stays shell-side and outside the seed;
   (4) records flow through core events: cast / bite / hook /
   escape {cause: late|tension|stamina} / land {species,
   tier, size, perfect}; summarize() is a pure function of
   the event list, and the shell writes its catch log from
   the land events (milestone payments stay shell-side,
   exactly as before -- the core never touches coins);
   (5) trip saves may carry seed + difficulty + rng state
   alongside the legacy fields (a save without them restores
   on the legacy path, as before); the dex / night-dex /
   catch-log / milestone stores are untouched.
   Marker: bn553-core-1. */
(function (global) {
"use strict";
var STEP_MS = 1000 / 60, DT_CLAMP_MS = 50;
var TIER_PTS = [2, 5, 10, 20];
var TIER_WEIGHTS = [[55, 28, 12, 5], [54, 28, 13, 5], [51, 28, 14, 7]];
var HOOK_WINDOW_MS = { easy: 1300, normal: 1000, hard: 750 };
var DASH_BASE = [2.4, 2.1, 1.8, 1.5];
var DASH_POW = [0.10, 0.12, 0.145, 0.17];
var TIER_FACTOR = [1, 1.3, 1.7, 2.2];
var LAND_R0 = 118, LAND_TARGET_R = 34, LAND_TOL = 13, LEAP_SEC = 0.85;
var SPOT_KEYS = ["lake", "river", "sea", "stream", "harbour"];
var SPOT_NAMES = { lake: "湖", river: "川", sea: "海", stream: "渓流", harbour: "港" };
/* Roster canonical form: [name, tier, minCm, maxCm] -- the
   shell adds its line-icon face by name; points and odds
   never read the size band (presentation + dex record). */
var DAY = {
  lake: [["フナ",0,15,35],["タナゴ",0,5,9],["ウグイ",0,15,30],["ワカサギ",0,8,14],["ドジョウ",0,8,14],["ブルーギル",0,12,22],["コイ",1,40,80],["ブラックバス",1,25,50],["ニジマス",1,25,45],["ナマズ",2,40,90],["イワナ",2,20,35],["ヌシ",3,100,180]],
  river: [["オイカワ",0,10,16],["カワムツ",0,10,17],["ハヤ",0,10,15],["メダカ",0,3,5],["ギギ",0,10,18],["カジカ",0,8,13],["アユ",1,15,28],["ヤマメ",1,15,28],["アマゴ",1,15,27],["サツキマス",2,25,40],["ウナギ",2,40,90],["イトウ",3,60,120]],
  sea: [["アジ",0,15,28],["イワシ",0,15,22],["サバ",0,25,40],["キス",0,15,25],["ハゼ",0,10,18],["カレイ",0,20,40],["タイ",1,30,60],["スズキ",1,40,80],["ブリ",1,60,100],["マグロ",2,100,200],["タコ",2,30,70],["リュウグウノツカイ",3,200,400]],
  stream: [["アブラハヤ",0,6,12],["タカハヤ",0,8,14],["カワヨシノボリ",0,4,8],["シマドジョウ",0,6,11],["ホトケドジョウ",0,5,9],["ムギツク",0,7,13],["ニッコウイワナ",1,18,32],["ヤマトイワナ",1,18,30],["オショロコマ",1,15,28],["ヒメマス",2,25,40],["クニマス",2,25,38],["オオヤマメ",3,35,60]],
  harbour: [["ボラ",0,25,45],["コノシロ",0,15,25],["サッパ",0,12,18],["チチブ",0,6,10],["ゴンズイ",0,12,20],["ネンブツダイ",0,6,10],["クロダイ",1,30,50],["メジナ",1,25,40],["カサゴ",1,15,25],["イシダイ",2,40,70],["ヒラメ",2,40,80],["クエ",3,60,120]]
};
var NIGHT = {
  lake: [["ホタルエビ",0,3,6],["ヨルガレイ",1,20,35],["ツキミウナギ",2,40,80],["ゲッコウヌシ",3,90,160]],
  river: [["ホタルガエル",0,4,7],["ヨルアユ",1,15,26],["ツキヨウナギ",2,40,85],["セイリュウ",3,120,220]],
  sea: [["ヒカリイカ",0,10,18],["チンアナゴ",1,25,40],["リュウグウハゼ",2,8,14],["ウミガメ",3,70,110]]
};
function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
function round3(x) { return Math.round(x * 1000) / 1000; }
function roster(spot, night) {
  if (SPOT_KEYS.indexOf(spot) < 0) return null;
  if (night && NIGHT[spot]) return NIGHT[spot];
  return DAY[spot];
}
function speciesOf(spot, night, name) {
  var list = roster(spot, night) || [];
  for (var i = 0; i < list.length; i++) if (list[i][0] === name) return { name: name, tier: list[i][1], minCm: list[i][2], maxCm: list[i][3] };
  return null;
}
/* ---------- trip + seeded rng ---------- */
function createTrip(seed, diff) {
  var d = HOOK_WINDOW_MS[diff] ? diff : "normal";
  return { seed: seed | 0, diff: d, rngState: ((seed | 0) >>> 0) || 1, events: [], casts: 0 };
}
function tripNext(trip) {
  trip.rngState = (Math.imul(trip.rngState >>> 0, 1664525) + 1013904223) >>> 0;
  return trip.rngState / 4294967296;
}
function recordEvent(trip, ev) {
  if (!trip || !ev || !ev.type) return null;
  trip.events.push(ev);
  return ev;
}
/* ---------- the draw (tier / species / size) ---------- */
function rollFish(trip, spot, night, castQ) {
  var q = castQ === 2 ? 2 : castQ === 1 ? 1 : 0;
  var weights = TIER_WEIGHTS[q];
  var x = tripNext(trip) * 100, tier = 0, acc = 0, i;
  for (i = 0; i < 4; i++) { acc += weights[i]; if (x < acc) { tier = i; break; } }
  var isNightFish = !!night && !!NIGHT[spot];
  var src = isNightFish ? NIGHT[spot] : DAY[spot];
  if (!src) return null;
  var pool = src.filter(function (f) { return f[1] === tier; });
  var f = pool[Math.floor(tripNext(trip) * pool.length)];
  var size = Math.round((f[2] + tripNext(trip) * (f[3] - f[2])) * 10) / 10;
  var ev = { type: "roll", name: f[0], tier: tier, size: size, night: isNightFish, spot: spot, castQ: q };
  recordEvent(trip, { type: "cast", castQ: q, spot: spot, night: !!night });
  recordEvent(trip, ev);
  return { name: f[0], tier: tier, size: size, night: isNightFish, minCm: f[2], maxCm: f[3] };
}
/* ---------- the wait (delay + nibble list) ---------- */
function bitePlan(trip, castQ) {
  var q = castQ === 2 ? 2 : castQ === 1 ? 1 : 0;
  var delay = (2.4 + tripNext(trip) * 3.4) * (q === 2 ? 0.75 : q === 1 ? 1 : 1.3);
  var n = 1 + Math.floor(tripNext(trip) * 3);
  var nibbles = [];
  for (var i = 0; i < n; i++) nibbles.push(delay * (0.18 + 0.62 * ((i + 1) / (n + 1))) + tripNext(trip) * 0.25);
  return { delay: round3(delay), nibbles: nibbles.map(round3), castQ: q };
}
/* ---------- the hook ---------- */
function hookWindowMs(diff) { return HOOK_WINDOW_MS[diff] || 1000; }
function hookJudge(reactMs, diff) {
  var win = hookWindowMs(diff);
  if (!(reactMs >= 0)) return { hooked: false, cause: "late", windowMs: win };
  if (reactMs > win) return { hooked: false, cause: "late", windowMs: win, reactMs: reactMs };
  return { hooked: true, quality: reactMs <= win * 0.25 ? 2 : reactMs <= win * 0.65 ? 1 : 0, windowMs: win, reactMs: reactMs };
}
/* ---------- the fight (fixed step) ---------- */
function startFight(trip, fish, hookQ) {
  var q = hookQ === 2 ? 2 : hookQ === 1 ? 1 : 0;
  var st = {
    tier: fish && typeof fish.tier === "number" ? fish.tier : 0,
    diff: trip ? trip.diff : "normal",
    dist: q === 2 ? 0.85 : q === 1 ? 0.95 : 1,
    tension: 8, danger: 0,
    fatigue: q === 2 ? 0.3 : q === 1 ? 0.12 : 0,
    dashState: "calm", dashT: 0,
    nextDash: 1.3 + tripNext(trip) * 0.9,
    dashDir: 1,
    fishLat: tripNext(trip) * 0.8 - 0.4,
    fishSeed: tripNext(trip) * 9,
    now: 0, steps: 0, acc: 0, done: false, result: null
  };
  recordEvent(trip, { type: "hook", quality: q });
  return st;
}
function stepFightOnce(trip, st, holding) {
  var h = STEP_MS / 1000;
  var evts = [];
  var tier = st.tier;
  var diffStr = st.diff === "easy" ? 0.85 : st.diff === "hard" ? 1.2 : 1;
  var diffFreq = st.diff === "easy" ? 1.25 : st.diff === "hard" ? 0.8 : 1;
  st.now += h; st.steps++;
  st.fatigue = Math.min(1, st.fatigue + h / (16 + tier * 8));
  var dashPow = DASH_POW[tier] * diffStr * (1 - st.fatigue * 0.5);
  if (st.dashState === "calm") {
    st.fishLat += (Math.sin(st.now * 0.9 + st.fishSeed) * 0.75 - st.fishLat) * Math.min(1, h * 1.6);
    if (st.now >= st.nextDash) {
      st.dashState = "tele"; st.dashT = 0;
      st.dashDir = st.fishLat > 0.2 ? -1 : st.fishLat < -0.2 ? 1 : (tripNext(trip) < 0.5 ? -1 : 1);
      evts.push({ type: "tele", dir: st.dashDir });
    }
  } else if (st.dashState === "tele") {
    st.dashT += h;
    st.fishLat += st.dashDir * h * 1.1;
    if (st.dashT >= 0.5) { st.dashState = "dash"; st.dashT = 0; evts.push({ type: "dash", dir: st.dashDir }); }
  } else if (st.dashState === "dash") {
    st.dashT += h;
    st.dist += dashPow * h;
    st.tension += (holding ? 30 : 8) * h;
    st.fishLat += st.dashDir * h * 2.1;
    if (st.fishLat > 1) { st.fishLat = 1; st.dashDir = -1; }
    if (st.fishLat < -1) { st.fishLat = -1; st.dashDir = 1; }
    if (st.dashT >= 0.7 + tier * 0.08) {
      st.dashState = "calm";
      st.nextDash = st.now + DASH_BASE[tier] * diffFreq * (1 + st.fatigue * 1.6) * (0.75 + tripNext(trip) * 0.5);
      evts.push({ type: "dashEnd" });
    }
  }
  if (st.dashState !== "dash") {
    if (holding) st.tension += 15 * diffStr * (1 + tier * 0.08) * h;
    else st.tension -= 36 * h;
  }
  if (holding) st.dist -= (0.20 / TIER_FACTOR[tier]) * (0.9 + st.fatigue * 0.35) * h;
  else st.dist += 0.028 * (1 - st.fatigue * 0.5) * h;
  st.tension = clamp(st.tension, 0, 100);
  if (st.tension >= 92) st.danger += h; else st.danger = Math.max(0, st.danger - h * 1.4);
  if (st.danger >= 1.2) { st.done = true; st.result = "escape"; evts.push({ type: "escape", cause: "tension" }); }
  else if (st.dist >= 1.18) { st.done = true; st.result = "escape"; evts.push({ type: "escape", cause: "stamina" }); }
  else if (st.dist <= 0) { st.dist = 0; st.done = true; st.result = "land"; evts.push({ type: "land" }); }
  return evts;
}
function stepFight(trip, st, dtMs, input) {
  if (!st || st.done) return [];
  var add = typeof dtMs === "number" && isFinite(dtMs) ? Math.min(Math.max(dtMs, 0), DT_CLAMP_MS) : 0;
  st.acc += add;
  var evts = [], holding = !!(input && input.holding);
  while (st.acc >= STEP_MS - 1e-9 && !st.done) {
    st.acc = Math.max(0, st.acc - STEP_MS);
    evts = evts.concat(stepFightOnce(trip, st, holding));
  }
  return evts;
}
/* ---------- the landing ---------- */
function ringRadiusAt(tSec) { return LAND_R0 * (1 - Math.min(1, Math.max(0, tSec) / LEAP_SEC)); }
function landingJudge(tapSec) {
  var r = ringRadiusAt(tapSec);
  return { perfect: Math.abs(r - LAND_TARGET_R) <= LAND_TOL, r: round3(r), target: LAND_TARGET_R, tol: LAND_TOL };
}
/* ---------- records ---------- */
function summarize(events) {
  var out = { casts: 0, bites: 0, hooks: 0, lands: 0, perfects: 0, escapes: { late: 0, tension: 0, stamina: 0 }, byTier: [0, 0, 0, 0], maxSize: {} };
  (events || []).forEach(function (e) {
    if (!e) return;
    if (e.type === "cast") out.casts++;
    else if (e.type === "bite") out.bites++;
    else if (e.type === "hook") out.hooks++;
    else if (e.type === "escape") { if (out.escapes[e.cause] !== undefined) out.escapes[e.cause]++; }
    else if (e.type === "land") {
      out.lands++;
      if (e.perfect) out.perfects++;
      if (typeof e.tier === "number" && out.byTier[e.tier] !== undefined) out.byTier[e.tier]++;
      if (e.species && typeof e.size === "number") {
        var k = (e.night ? "night:" : "") + (e.spot ? e.spot + ":" : "") + e.species;
        if (out.maxSize[k] === undefined || e.size > out.maxSize[k]) out.maxSize[k] = e.size;
      }
    }
  });
  return out;
}
function serializeFight(st) {
  if (!st) return null;
  return { tier: st.tier, diff: st.diff, dist: round3(st.dist), tension: round3(st.tension), danger: round3(st.danger),
           fatigue: round3(st.fatigue), dashState: st.dashState, fishLat: round3(st.fishLat), steps: st.steps,
           done: st.done, result: st.result };
}
function serializeTrip(trip) {
  if (!trip) return null;
  return { seed: trip.seed, diff: trip.diff, rngState: trip.rngState, events: trip.events };
}
/* ---------- self test ---------- */
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var lake = roster("lake", false);
  var tiers = [0, 0, 0, 0]; lake.forEach(function (f) { tiers[f[1]]++; });
  t("roster-lake-vector", lake.length === 12 && tiers.join(",") === "6,3,2,1" && lake[11][0] === "ヌシ" && lake[11][2] === 100 && lake[11][3] === 180);
  var tot = 0, okR = true;
  SPOT_KEYS.forEach(function (sk) { var r = roster(sk, false); tot += r.length; var tt = [0, 0, 0, 0]; r.forEach(function (f) { tt[f[1]]++; if (!(f[2] < f[3])) okR = false; }); if (tt.join(",") !== "6,3,2,1") okR = false; });
  var nt = 0; ["lake", "river", "sea"].forEach(function (sk) { nt += roster(sk, true).length; });
  t("roster-all-spots", tot === 60 && nt === 12 && okR && roster("stream", true).length === 12);
  t("weights-table", TIER_WEIGHTS[0].join(",") === "55,28,12,5" && TIER_WEIGHTS[1].join(",") === "54,28,13,5" && TIER_WEIGHTS[2].join(",") === "51,28,14,7" && TIER_PTS.join(",") === "2,5,10,20");
  t("hook-windows", hookWindowMs("easy") === 1300 && hookWindowMs("normal") === 1000 && hookWindowMs("hard") === 750 &&
    hookJudge(100, "normal").quality === 2 && hookJudge(500, "normal").quality === 1 && hookJudge(900, "normal").quality === 0 && hookJudge(1001, "normal").hooked === false);
  t("dash-and-landing-constants", DASH_BASE.join(",") === "2.4,2.1,1.8,1.5" && LAND_R0 === 118 && LAND_TARGET_R === 34 && LAND_TOL === 13 && LEAP_SEC === 0.85 && STEP_MS === 1000 / 60 && DT_CLAMP_MS === 50);
  t("landing-judge", landingJudge(0.6051).perfect === true && landingJudge(0).perfect === false && landingJudge(0.85).perfect === false);
  function driveTrip(seed) {
    var trip = createTrip(seed, "normal"), seq = [];
    for (var i = 0; i < 6; i++) {
      var plan = bitePlan(trip, i % 3);
      var f = rollFish(trip, "lake", false, i % 3);
      seq.push([plan.delay, plan.nibbles.length, f.name, f.tier, f.size]);
    }
    return JSON.stringify(seq) + "|" + trip.rngState;
  }
  t("draw-determinism", driveTrip(553) === driveTrip(553) && driveTrip(553) !== driveTrip(554));
  var dist = [0, 0, 0, 0], sound = true;
  var dtrip = createTrip(99, "normal");
  for (var di = 0; di < 20000; di++) {
    var rf = rollFish(dtrip, "sea", false, 0);
    dist[rf.tier]++;
    var sp = speciesOf("sea", false, rf.name);
    if (!sp || sp.tier !== rf.tier || rf.size < sp.minCm || rf.size > sp.maxCm) sound = false;
  }
  t("draw-soundness-and-distribution", sound && Math.abs(dist[0] / 200 - 55) < 3 && Math.abs(dist[1] / 200 - 28) < 3 && Math.abs(dist[2] / 200 - 12) < 2.5 && Math.abs(dist[3] / 200 - 5) < 2);
  function driveFight(mults) {
    var trip = createTrip(4242, "normal");
    var fish = rollFish(trip, "lake", false, 1);
    var st = startFight(trip, fish, 1);
    var stepIdx = 0, guard = 0, fi = 0;
    while (!st.done && guard++ < 60 * 120) {
      var holding = Math.floor(stepIdx / 30) % 2 === 0;
      var k = mults[fi++ % mults.length];
      stepFight(trip, st, k * STEP_MS, { holding: holding });
      stepIdx += k;
    }
    return JSON.stringify(serializeFight(st)) + "|" + trip.rngState;
  }
  var f1 = driveFight([1]), f2 = driveFight([2]), f3 = driveFight([0.5, 0.5]), f4 = driveFight([3]);
  t("fight-determinism-frame-independent", f1 === f2 && f2 === f3 && f3 === f4);
  var term = true;
  for (var s = 1; s <= 24; s++) {
    var tr = createTrip(s * 977 + 13, s % 3 === 0 ? "hard" : "normal");
    var ff = rollFish(tr, SPOT_KEYS[s % 5], false, s % 3);
    var fs = startFight(tr, ff, s % 3), g2 = 0;
    while (!fs.done && g2++ < 60 * 300) stepFight(tr, fs, STEP_MS, { holding: g2 % 90 < 45 });
    if (!fs.done) term = false;
  }
  t("fight-termination", term);
  var sum = summarize([
    { type: "cast", castQ: 0 }, { type: "bite" }, { type: "hook", quality: 1 },
    { type: "land", species: "フナ", spot: "lake", tier: 0, size: 20, perfect: true },
    { type: "land", species: "フナ", spot: "lake", tier: 0, size: 18 },
    { type: "escape", cause: "tension" }, { type: "escape", cause: "late" }
  ]);
  t("summarize", sum.casts === 1 && sum.hooks === 1 && sum.lands === 2 && sum.perfects === 1 && sum.escapes.tension === 1 && sum.escapes.late === 1 && sum.maxSize["lake:フナ"] === 20);
  var t0 = Date.now();
  var pt = createTrip(7, "hard"), pf = rollFish(pt, "river", false, 2), ps = startFight(pt, pf, 0);
  for (var m = 0; m < 1000; m++) { stepFight(pt, ps, STEP_MS, { holding: m % 2 === 0 }); if (ps.done) { ps = startFight(pt, pf, 0); } }
  for (var r2 = 0; r2 < 1000; r2++) rollFish(pt, "harbour", true, r2 % 3);
  t("perf-budget", Date.now() - t0 < 1000);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.FishingCoreV2 = {
  marker: "bn553-core-1",
  STEP_MS: STEP_MS, DT_CLAMP_MS: DT_CLAMP_MS,
  TIER_PTS: TIER_PTS, TIER_WEIGHTS: TIER_WEIGHTS, DASH_BASE: DASH_BASE,
  LAND_R0: LAND_R0, LAND_TARGET_R: LAND_TARGET_R, LAND_TOL: LAND_TOL, LEAP_SEC: LEAP_SEC,
  SPOT_KEYS: SPOT_KEYS, SPOT_NAMES: SPOT_NAMES, DAY: DAY, NIGHT: NIGHT,
  roster: roster, speciesOf: speciesOf, hookWindowMs: hookWindowMs, hookJudge: hookJudge,
  createTrip: createTrip, tripNext: tripNext, recordEvent: recordEvent,
  rollFish: rollFish, bitePlan: bitePlan,
  startFight: startFight, stepFight: stepFight,
  ringRadiusAt: ringRadiusAt, landingJudge: landingJudge,
  summarize: summarize, serializeFight: serializeFight, serializeTrip: serializeTrip,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
