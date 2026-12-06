/* ===== MoleCoreV2 (BN-549) =====
   Pure logic core for Whack-a-Mole, rebuilt from the BN-549 spec
   (mole-03-rebuild-spec.md). No DOM, no real clock: time enters
   only as injected dt, randomness only as a seed.
   Frozen (unchanged from the legacy shell): 60 s game, 9 holes,
   score normal 10 / gold 50, gold rate 8%, the progress ladder
   (up time 1150-480p ms, gap 900-520p ms, max-up 1/2/3 at
   p<0.34 / p<0.67, jitter bands up 0.85-1.15 / gap 0.7-1.3),
   difficulty up-time multipliers (easy 1.3 / normal 1.0 /
   hard 0.72), settlement (shell-side, game-over earnScore once).
   Changed here, per spec section 4 inventory (frozen 2026-12-04):
   (1) DT_CLAMP 100 ms on the game clock (background return can
   no longer jump the clock to instant time-up);
   (2) the difficulty table lives here as one canonical table
   (upMul only -- the gap has no difficulty multiplier, and the
   rules text was corrected to match, spec 4-2 text branch);
   (3) best score persists under its own key arcade-mole-best-v1
   (shell-side storage, core provides the key name + merge rule);
   (4) every spawn / hit / miss is an event and summarize() is a
   pure function of the event list (empty taps on holes are NOT
   misses, as legacy);
   (5) the lab (module 172) delegates its copied formulas here.
   Marker: bn549-core-1. */
(function (global) {
"use strict";
var GAME_MS = 60000, HOLES = 9, GOLD_RATE = 0.08;
var DT_CLAMP = 100;
var UP_FLOOR = 400;
var BEST_KEY = "arcade-mole-best-v1";
var DIFFS = {
  easy:   { upMul: 1.3,  gapMul: 1, goldRate: GOLD_RATE },
  normal: { upMul: 1,    gapMul: 1, goldRate: GOLD_RATE },
  hard:   { upMul: 0.72, gapMul: 1, goldRate: GOLD_RATE }
};
function diffOf(diff) { return DIFFS[diff] || DIFFS.normal; }
function mulberry32(seed) {
  var a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function maxUp(p) { return p < 0.34 ? 1 : (p < 0.67 ? 2 : 3); }
function upMs(p, jitter, diff) {
  var raw = (1150 - 480 * p) * diffOf(diff).upMul * (0.85 + 0.3 * jitter);
  return Math.max(UP_FLOOR, Math.round(raw * 1000) / 1000);
}
function gapMs(p, jitter, diff) {
  return Math.round((900 - 520 * p) * diffOf(diff).gapMul * (0.7 + 0.6 * jitter) * 1000) / 1000;
}
/* Deterministic spawn plan: the legacy spawn loop replayed with a
   seeded rng. Draw order per attempt mirrors the legacy shell:
   hole, gold, up-jitter, then the gap jitter (drawn every attempt,
   spawn or skip). Simultaneous cap is enforced at generation, so
   the shell never skips at runtime. */
function plan(seed, diff) {
  var rng = mulberry32(seed | 0);
  var d = diffOf(diff);
  var entries = [], active = [];
  var t = 350, guard = 0;
  while (t < GAME_MS && guard++ < 5000) {
    active = active.filter(function (a) { return a.hideAt > t; });
    var p = t / GAME_MS;
    if (active.length < maxUp(p)) {
      var busy = {};
      active.forEach(function (a) { busy[a.hole] = true; });
      var free = [];
      for (var h = 0; h < HOLES; h++) if (!busy[h]) free.push(h);
      if (free.length) {
        var hole = free[Math.floor(rng() * free.length)];
        var gold = rng() < d.goldRate;
        var up = upMs(p, rng(), diff);
        var e = { at: Math.round(t), hole: hole, gold: gold, upMs: Math.round(up), hideAt: Math.round(t + up) };
        entries.push(e); active.push(e);
      }
    }
    t += gapMs(p, rng(), diff);
  }
  return entries;
}
function stepClock(t, dt, running) {
  if (!running) return { t: t, ended: false, applied: 0 };
  var a = Math.max(0, Math.min(DT_CLAMP, dt || 0));
  var nt = Math.min(GAME_MS, t + a);
  return { t: nt, ended: nt >= GAME_MS, applied: a };
}
function judgeHit(entry, atMs) {
  if (!entry || typeof atMs !== "number") return { ok: false, reason: "bad-input" };
  if (atMs < entry.at || atMs >= entry.hideAt) return { ok: false, reason: "not-up" };
  return { ok: true, reaction: Math.round(atMs - entry.at), points: entry.gold ? 50 : 10, gold: !!entry.gold };
}
function summarize(events) {
  var spawns = 0, hits = 0, goldHits = 0, misses = 0, score = 0, rSum = 0, rN = 0, rBest = null;
  (events || []).forEach(function (e) {
    if (!e) return;
    if (e.type === "spawn") spawns++;
    else if (e.type === "hit") {
      hits++; score += e.gold ? 50 : 10; if (e.gold) goldHits++;
      if (typeof e.reaction === "number" && e.reaction >= 0) { rSum += e.reaction; rN++; if (rBest === null || e.reaction < rBest) rBest = e.reaction; }
    } else if (e.type === "miss") misses++;
  });
  return {
    spawns: spawns, hits: hits, goldHits: goldHits, misses: misses, score: score,
    hitRate: spawns ? Math.round(hits / spawns * 1000) / 10 : 0,
    avgReaction: rN ? Math.round(rSum / rN) : null,
    fastestReaction: rBest
  };
}
function mergeBest(stored, runBest) {
  var a = (typeof stored === "number" && stored > 0) ? stored : 0;
  var b = (typeof runBest === "number" && runBest > 0) ? runBest : 0;
  return Math.max(a, b);
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var p1 = plan(549, "normal"), p2 = plan(549, "normal");
  ck("plan deterministic", JSON.stringify(p1) === JSON.stringify(p2));
  ck("plan count band normal 70-100", p1.length >= 70 && p1.length <= 100);
  var pe = plan(549, "easy"), ph = plan(549, "hard");
  ck("plan count band easy 65-95", pe.length >= 65 && pe.length <= 95);
  ck("plan count band hard 75-110", ph.length >= 75 && ph.length <= 110);
  var capOk = true, floorOk = true;
  [p1, pe, ph].forEach(function (pl) {
    for (var i = 0; i < pl.length; i++) {
      if (pl[i].upMs < UP_FLOOR) floorOk = false;
      var up = 0;
      for (var j = 0; j < pl.length; j++) if (pl[j].at <= pl[i].at && pl[i].at < pl[j].hideAt) up++;
      if (up > maxUp(pl[i].at / GAME_MS)) capOk = false;
    }
  });
  ck("simultaneous cap respected", capOk);
  ck("up-time floor 400ms", floorOk);
  var gold = 0; p1.forEach(function (e) { if (e.gold) gold++; });
  ck("gold share band 2-16%", p1.length && gold / p1.length >= 0.02 && gold / p1.length <= 0.16);
  var c1 = stepClock(1000, 5000, true);
  ck("dt clamp 100ms", c1.t === 1100 && c1.applied === 100);
  ck("paused clock frozen", stepClock(1000, 50, false).t === 1000);
  ck("clock ends at 60000", stepClock(59950, 100, true).ended === true);
  var j = judgeHit(p1[0], p1[0].at + 200);
  ck("judge hit reaction+points", j.ok && j.reaction === 200 && j.points === (p1[0].gold ? 50 : 10));
  ck("judge rejects after hide", !judgeHit(p1[0], p1[0].hideAt + 1).ok);
  var ev = [{ type: "spawn" }, { type: "spawn" }, { type: "hit", gold: false, reaction: 300 }, { type: "miss" }];
  var s = summarize(ev);
  ck("summarize sanity", s.spawns === 2 && s.hits === 1 && s.misses === 1 && s.score === 10 && s.hitRate === 50 && s.avgReaction === 300 && (s.hits + s.misses === s.spawns));
  ck("mergeBest", mergeBest(120, 80) === 120 && mergeBest(null, 0) === 0 && mergeBest(0, 45) === 45);
  ck("diff table frozen", DIFFS.easy.upMul === 1.3 && DIFFS.normal.upMul === 1 && DIFFS.hard.upMul === 0.72 && DIFFS.hard.gapMul === 1);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.MoleCoreV2 = {
  marker: "bn549-core-1",
  GAME_MS: GAME_MS, HOLES: HOLES, GOLD_RATE: GOLD_RATE,
  DT_CLAMP: DT_CLAMP, UP_FLOOR: UP_FLOOR, BEST_KEY: BEST_KEY, DIFFS: DIFFS,
  mulberry32: mulberry32, maxUp: maxUp, upMs: upMs, gapMs: gapMs,
  plan: plan, stepClock: stepClock, judgeHit: judgeHit,
  summarize: summarize, mergeBest: mergeBest, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
