/* RhythmCoreV2 — BN-599. Pure rhythm-tap core.
   No DOM, no storage, no coins. The chart and the judgement
   are pure functions of (seed, input list): the core never
   reads a clock — it receives nowMs / atMs from the shell —
   and its only draw source is the rng stream it is handed
   (the shell passes an ARCADE_RNG stream; the algorithm is
   the same mulberry32 the legacy shell used inline, verified
   byte-for-byte against it, so the frozen chart is unchanged).
   The core owns: the frozen constants (seed 357, 48 notes,
   first note at 900 ms, gaps 420 + floor(rnd*380) ms, four
   lanes, fall speed 300 px/s, judgement line at y=420), the
   chart builder, the tap judgement (PERFECT within 60 ms,
   GOOD within 140 ms, MISS once a note passes +140 ms, each
   hit recording its signed error errMs), the score rule
   (PERFECT 300 / GOOD 100 plus combo bonus
   min(200, combo*4) computed with the post-increment combo),
   the miss sweep, and the signed-error statistics.
   Section-4 inventory (STATUS-BN599): (1) the legacy inline
   mulberry and ARCADE_RNG.createRng were measured identical
   over 200 draws, so the chart now draws from the handed-in
   ARCADE_RNG stream and the fixed vectors are unchanged.
   (2) The uneven gap chart stays frozen — no beat-grid
   re-charting (the assist text already promises the same
   chart every run). (3) Sound is shell-side only: a short
   synthesized tap blip per hit, no beat guide, no files.
   (4) No lab module is created; the signed-error statistics
   ride the debug face. (5) The shell refines the tap time
   from the input event's own timestamp (the rAF accumulation
   stays the advance clock), and judgeTap takes atMs
   explicitly so the refinement is probe-visible on the core.
   (6) Rules text (module 38) is unchanged: FAST/SLOW is a
   self-describing display label and no number in the text
   moves.
   Frozen game design: the judgement windows, the score
   rule, the 48-note chart itself, settlement (a finished
   run with at least one hit pays rhythmClear 25 coins once,
   shell-side), the save key arcade-rhythm-v1 and the public
   face __rhythm.
   Marker: bn599-core-1. */
(function (global) {
"use strict";
var SEED = 357, TOTAL = 48, START_MS = 900, GAP_BASE = 420, GAP_VAR = 380;
var LANES = 4, ZONE = 420, SPEED = 300;
var WIN_PERFECT = 60, WIN_GOOD = 140;
var SCORE_PERFECT = 300, SCORE_GOOD = 100, COMBO_BONUS_CAP = 200, COMBO_BONUS_PER = 4;
var LANE_COLORS = ["#38b6ff", "#4ade80", "#f2c53d", "#e06aa8"];
function mulberry(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function rngFor(seed, rng) {
  if (typeof rng === "function") return rng;
  if (global.ARCADE_RNG && global.ARCADE_RNG.createRng) return global.ARCADE_RNG.createRng(seed);
  return mulberry(seed);
}
function makeChart(seed, rng) {
  var rnd = rngFor(seed == null ? SEED : seed, rng), out = [], t = START_MS;
  for (var i = 0; i < TOTAL; i++) {
    out.push({ time: t, lane: Math.floor(rnd() * LANES), judged: "", errMs: null, y: -30 });
    t += GAP_BASE + Math.floor(rnd() * GAP_VAR);
  }
  return out;
}
function newState(seed, rng) {
  return {
    seed: seed == null ? SEED : seed,
    notes: makeChart(seed, rng),
    now: 0, score: 0, combo: 0, maxCombo: 0,
    counts: { perfect: 0, good: 0, miss: 0 },
    phase: "play", over: false, finished: false,
    lastJudge: null, missFlashes: []
  };
}
function judgeTap(S, lane, atMs) {
  if (!S || S.phase !== "play") return { hit: false, kind: "", errMs: null };
  var best = null, bd = Infinity, berr = 0;
  for (var i = 0; i < S.notes.length; i++) {
    var n = S.notes[i];
    if (n.lane !== lane || n.judged) continue;
    var err = atMs - n.time, d = Math.abs(err);
    if (d < bd) { bd = d; best = n; berr = err; }
  }
  if (!best || bd > WIN_GOOD) return { hit: false, kind: "", errMs: null };
  var kind = bd <= WIN_PERFECT ? "perfect" : "good";
  best.judged = kind; best.errMs = berr;
  S.counts[kind]++;
  S.combo++; if (S.combo > S.maxCombo) S.maxCombo = S.combo;
  S.score += (kind === "perfect" ? SCORE_PERFECT : SCORE_GOOD) + Math.min(COMBO_BONUS_CAP, S.combo * COMBO_BONUS_PER);
  S.lastJudge = { kind: kind, errMs: berr, lane: lane, ttl: 0.45 };
  return { hit: true, kind: kind, errMs: berr };
}
function advance(S, ms) {
  if (!S || S.phase !== "play") return S;
  S.now += ms;
  if (S.lastJudge) { S.lastJudge.ttl -= ms / 1000; if (S.lastJudge.ttl <= 0) S.lastJudge = null; }
  for (var f = S.missFlashes.length - 1; f >= 0; f--) { S.missFlashes[f].ttl -= ms / 1000; if (S.missFlashes[f].ttl <= 0) S.missFlashes.splice(f, 1); }
  for (var i = 0; i < S.notes.length; i++) {
    var n = S.notes[i];
    n.y = ZONE - (n.time - S.now) / 1000 * SPEED;
    if (!n.judged && S.now - n.time > WIN_GOOD) {
      n.judged = "miss"; n.errMs = null; S.counts.miss++; S.combo = 0;
      S.missFlashes.push({ lane: n.lane, ttl: 0.3 });
    }
  }
  var last = S.notes[S.notes.length - 1];
  if (last.judged && S.now - last.time > 300) S.finished = true;
  return S;
}
function stats(S) {
  var hits = 0, sum = 0, absSum = 0, fast = 0, slow = 0;
  if (S) for (var i = 0; i < S.notes.length; i++) {
    var n = S.notes[i];
    if ((n.judged === "perfect" || n.judged === "good") && typeof n.errMs === "number") {
      hits++; sum += n.errMs; absSum += Math.abs(n.errMs);
      if (n.errMs < 0) fast++; else if (n.errMs > 0) slow++;
    }
  }
  return {
    hits: hits,
    meanErrMs: hits ? Math.round((sum / hits) * 10) / 10 : 0,
    meanAbsErrMs: hits ? Math.round((absSum / hits) * 10) / 10 : 0,
    fast: fast, slow: slow
  };
}
function snapshot(S) {
  return JSON.stringify({
    now: S.now, score: S.score, combo: S.combo, maxCombo: S.maxCombo, counts: S.counts,
    finished: S.finished,
    notes: S.notes.map(function (n) { return [n.time, n.lane, n.judged, n.errMs]; })
  });
}
function runInputs(seed, inputs, rng) {
  var S = newState(seed, rng);
  var sorted = inputs.slice().sort(function (a, b) { return a.at - b.at; });
  for (var i = 0; i < sorted.length; i++) {
    if (sorted[i].at > S.now) advance(S, sorted[i].at - S.now);
    judgeTap(S, sorted[i].lane, sorted[i].at);
  }
  var last = S.notes[S.notes.length - 1];
  advance(S, Math.max(0, last.time + 400 - S.now));
  return S;
}
function playAll(offsetMs, alternate) {
  var S = newState(SEED);
  for (var i = 0; i < S.notes.length; i++) {
    var n = S.notes[i];
    var off = alternate ? (i % 2 ? 100 : 0) : offsetMs;
    advance(S, Math.max(0, n.time + off - S.now));
    judgeTap(S, n.lane, n.time + off);
  }
  advance(S, 400);
  return S;
}
function fixedVector() {
  var ch = makeChart(SEED);
  var dist = [0, 0, 0, 0], gaps = [];
  for (var i = 0; i < ch.length; i++) { dist[ch[i].lane]++; if (i) gaps.push(ch[i].time - ch[i - 1].time); }
  var bp = newState(SEED), bounds = [];
  [[-60, "perfect"], [60, "perfect"], [-61, "good"], [61, "good"], [-140, "good"], [140, "good"], [141, ""]].forEach(function (pair) {
    var S = newState(SEED), n0 = S.notes[0];
    var r = judgeTap(S, n0.lane, n0.time + pair[0]);
    bounds.push(r.hit ? r.kind : "");
  });
  return {
    first8: ch.slice(0, 8).map(function (n) { return [n.time, n.lane]; }),
    last: [ch[ch.length - 1].time, ch[ch.length - 1].lane],
    total: ch.length, dist: dist,
    gapMin: Math.min.apply(null, gaps), gapMax: Math.max.apply(null, gaps),
    scorePerfect: playAll(0, false).score,
    scoreGood: playAll(100, false).score,
    scoreAlt: playAll(0, true).score,
    scoreMiss: (function () { var S = newState(SEED); advance(S, ch[ch.length - 1].time + 400); return { score: S.score, miss: S.counts.miss, finished: S.finished }; })(),
    bounds: bounds
  };
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
  var v = fixedVector();
  ck("chart has 48 notes", v.total === 48);
  ck("first 8 notes match the learning vector", JSON.stringify(v.first8) === JSON.stringify([[900, 2], [1556, 1], [2060, 0], [2565, 1], [3052, 0], [3617, 0], [4395, 3], [4866, 2]]));
  ck("last note and lane distribution match", JSON.stringify(v.last) === "[29197,1]" && JSON.stringify(v.dist) === "[17,11,11,9]");
  ck("gap range 421..778", v.gapMin === 421 && v.gapMax === 778);
  ck("all-PERFECT score 19104", v.scorePerfect === 19104);
  ck("all-GOOD score 9504", v.scoreGood === 9504);
  ck("alternating score 14304", v.scoreAlt === 14304);
  ck("all-MISS scores 0 with 48 misses and finishes", v.scoreMiss.score === 0 && v.scoreMiss.miss === 48 && v.scoreMiss.finished === true);
  ck("window bounds 60/61/140/141", JSON.stringify(v.bounds) === JSON.stringify(["perfect", "perfect", "good", "good", "good", "good", ""]));
  ck("double tap on one note scores once", (function () { var S = newState(SEED), n0 = S.notes[0]; judgeTap(S, n0.lane, n0.time); var s1 = S.score; judgeTap(S, n0.lane, n0.time); return S.score === s1 && S.counts.perfect === 1; })());
  ck("input-list replay is deterministic", snapshot(runInputs(SEED, [{ at: 900, lane: 2 }, { at: 2000, lane: 0 }, { at: 5000, lane: 3 }])) === snapshot(runInputs(SEED, [{ at: 900, lane: 2 }, { at: 2000, lane: 0 }, { at: 5000, lane: 3 }])));
  ck("signed-error stats: all-GOOD mean err is +100", (function () { var S = playAll(100, false), st = stats(S); return st.hits === 48 && st.meanErrMs === 100 && st.slow === 48 && st.fast === 0; })());
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.RhythmCoreV2 = {
  marker: "bn599-core-1",
  SEED: SEED, TOTAL: TOTAL, ZONE: ZONE, SPEED: SPEED,
  WIN_PERFECT: WIN_PERFECT, WIN_GOOD: WIN_GOOD, LANE_COLORS: LANE_COLORS,
  makeChart: makeChart, newState: newState, judgeTap: judgeTap, advance: advance,
  stats: stats, snapshot: snapshot, runInputs: runInputs,
  fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
