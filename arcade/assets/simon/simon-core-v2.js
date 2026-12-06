/* ===== SimonCoreV2 (BN-550) =====
   Pure logic core for Simon, rebuilt from the BN-550 spec
   (simon-03-rebuild-spec.md). No DOM, no real clock, no ambient
   randomness: a run's sequence is a pure function of its seed.
   Frozen (unchanged from the legacy shell): the rules (replay the
   whole sequence in order, one mistake ends the run), the pad
   tones FREQS (green E4 329.63 / red A3 220 / yellow C#4 277.18 /
   blue E3 164.81 -- an A-major triad), the playback skeleton
   (480 ms lead-in, on-time = step x 0.62, 120 ms tail), the tempo
   formula step = max(230, (620 - 24 x len) x diffMul) with
   diffMul easy 1.3 / normal 1.0 / hard 0.75, no sequence-length
   cap, no input timeout, settlement (shell-side, game-over
   earnScore once with the completed-round count).
   Changed here, per spec section 4 inventory (frozen 2026-12-04):
   (1) the sequence comes from a seeded stream instead of runtime
   Math.random, and the playback plan is pre-generated;
   (2) the best is defined as the longest COMPLETED sequence and
   persists under its own key arcade-simon-best-v1 (legacy: the
   best was bumped the moment the sequence grew -- one ahead of
   the completed count and the settlement argument -- and it died
   with the run save, resetting to 0 on the next boot);
   (3) the tempo table lives here as one canonical table; the
   230 ms floor is kept as-is, so past its onset (easy len 19 /
   normal len 17 / hard len 14) the difficulties converge and at
   len >= 20 even the total playback time is identical (5,200 ms
   at len 20, 7,730 ms at len 31) -- a named consequence of the
   frozen table, recorded in STATUS-BN550;
   (4) every show / input / completion / failure is an event and
   summarize() is a pure function of the event list (a failure
   keeps its position, the expected pad and the pressed pad);
   (5) the lab (module 173) delegates its copied formulas here;
   its phrase composition rules and its rescue stay lab-only and
   never enter this core's sequences.
   Marker: bn550-core-1. */
(function (global) {
"use strict";
var FREQS = [329.63, 220, 277.18, 164.81];
var NAMES = ["E4", "A3", "C#4", "E3"];
var LEAD_MS = 480, TAIL_MS = 120, ON_RATIO = 0.62;
var STEP_FLOOR = 230;
var BEST_KEY = "arcade-simon-best-v1";
var DIFFS = {
  easy:   { mul: 1.3 },
  normal: { mul: 1 },
  hard:   { mul: 0.75 }
};
function diffOf(diff) { return DIFFS[diff] || DIFFS.normal; }
function diffMul(diff) { return diffOf(diff).mul; }
function mulberry32(seed) {
  var a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* A seeded pad stream: nextPad() draws one pad at a time so the
   shell can grow the sequence round by round, while sequence()
   recomputes any prefix of the same stream from the seed alone. */
function createStream(seed) {
  var rng = mulberry32(seed | 0), drawn = 0;
  return {
    seed: seed | 0,
    nextPad: function () { drawn++; return Math.floor(rng() * 4); },
    drawn: function () { return drawn; }
  };
}
function sequence(seed, len) {
  var st = createStream(seed), out = [];
  var n = (typeof len === "number" && len > 0) ? Math.floor(len) : 0;
  for (var i = 0; i < n; i++) out.push(st.nextPad());
  return out;
}
function tempo(len, diff) {
  var step = Math.max(STEP_FLOOR, Math.round((620 - len * 24) * diffMul(diff)));
  var on = Math.round(step * ON_RATIO);
  return { stepMs: step, onMs: on, gapMs: step - on };
}
function plan(seq, diff) {
  var t = tempo(seq.length, diff);
  var entries = seq.map(function (pad, k) {
    return { at: LEAD_MS + k * t.stepMs, pad: pad, name: NAMES[pad], freq: FREQS[pad], onMs: t.onMs };
  });
  return { entries: entries, stepMs: t.stepMs, onMs: t.onMs, gapMs: t.gapMs, leadMs: LEAD_MS, tailMs: TAIL_MS, totalMs: LEAD_MS + seq.length * t.stepMs + TAIL_MS };
}
function judge(seq, inputIdx, pad) {
  if (!Array.isArray(seq) || !seq.length) return { ok: false, reason: "bad-seq" };
  if (typeof inputIdx !== "number" || Math.floor(inputIdx) !== inputIdx || inputIdx < 0 || inputIdx >= seq.length) return { ok: false, reason: "bad-index" };
  if (typeof pad !== "number" || Math.floor(pad) !== pad || pad < 0 || pad > 3) return { ok: false, reason: "bad-pad" };
  var expected = seq[inputIdx];
  var ok = pad === expected;
  return { ok: ok, position: inputIdx, expected: expected, got: pad, complete: ok && inputIdx + 1 >= seq.length };
}
function namesOf(seq) { return (seq || []).map(function (p) { return NAMES[p]; }); }
function summarize(events) {
  var shows = 0, inputs = 0, correct = 0, completed = 0, bestCompleted = 0, fails = 0, lastFail = null;
  (events || []).forEach(function (e) {
    if (!e) return;
    if (e.type === "show") shows++;
    else if (e.type === "input") { inputs++; if (e.ok) correct++; }
    else if (e.type === "complete") { completed++; if (typeof e.len === "number" && e.len > bestCompleted) bestCompleted = e.len; }
    else if (e.type === "fail") { fails++; lastFail = { position: e.position, expected: e.expected, got: e.got }; }
  });
  return { shows: shows, inputs: inputs, correct: correct, completed: completed, bestCompleted: bestCompleted, fails: fails, lastFail: lastFail };
}
function mergeBest(stored, runCompleted) {
  var a = (typeof stored === "number" && stored > 0) ? Math.floor(stored) : 0;
  var b = (typeof runCompleted === "number" && runCompleted > 0) ? Math.floor(runCompleted) : 0;
  return Math.max(a, b);
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var s1 = sequence(550, 32), s2 = sequence(550, 32);
  ck("sequence deterministic", JSON.stringify(s1) === JSON.stringify(s2));
  ck("sequence sanity (0..3, exact length)", s1.length === 32 && s1.every(function (p) { return p >= 0 && p <= 3; }));
  var st = createStream(550), prefix = [];
  for (var i = 0; i < 10; i++) prefix.push(st.nextPad());
  ck("stream prefix equals sequence", JSON.stringify(prefix) === JSON.stringify(sequence(550, 10)));
  var dist = [0, 0, 0, 0], stream = createStream(99);
  for (var d = 0; d < 40000; d++) dist[stream.nextPad()]++;
  ck("pad distribution uniform band 22-28%", dist.every(function (c) { return c / 40000 >= 0.22 && c / 40000 <= 0.28; }));
  var t1e = tempo(1, "easy"), t1n = tempo(1, "normal"), t1h = tempo(1, "hard");
  ck("tempo len1 vectors 775/481/294, 596/370/226, 447/277/170",
    t1e.stepMs === 775 && t1e.onMs === 481 && t1e.gapMs === 294 &&
    t1n.stepMs === 596 && t1n.onMs === 370 && t1n.gapMs === 226 &&
    t1h.stepMs === 447 && t1h.onMs === 277 && t1h.gapMs === 170);
  var t10e = tempo(10, "easy"), t10n = tempo(10, "normal"), t10h = tempo(10, "hard");
  ck("tempo len10 steps 494/380/285", t10e.stepMs === 494 && t10n.stepMs === 380 && t10h.stepMs === 285);
  function floorOnset(diff) { for (var L = 1; L <= 40; L++) if (tempo(L, diff).stepMs === STEP_FLOOR) return L; return 0; }
  ck("floor onset easy 19 / normal 17 / hard 14", floorOnset("easy") === 19 && floorOnset("normal") === 17 && floorOnset("hard") === 14);
  var mono = true, noOverlap = true;
  ["easy", "normal", "hard"].forEach(function (diff) {
    for (var L = 1; L <= 64; L++) {
      var pl = plan(sequence(7, L), diff);
      for (var k = 1; k < pl.entries.length; k++) if (pl.entries[k].at <= pl.entries[k - 1].at) mono = false;
      if (!(pl.onMs < pl.stepMs)) noOverlap = false;
      if (pl.entries.length && pl.entries[pl.entries.length - 1].at + pl.onMs > pl.totalMs) noOverlap = false;
    }
  });
  ck("plan monotonic, lights never overlap (len 1..64, all diffs)", mono && noOverlap);
  var tot = function (L, diff) { return plan(sequence(3, L), diff).totalMs; };
  ck("total playback len20 = 5200 all diffs, len31 = 7730 all diffs",
    tot(20, "easy") === 5200 && tot(20, "normal") === 5200 && tot(20, "hard") === 5200 &&
    tot(31, "easy") === 7730 && tot(31, "normal") === 7730 && tot(31, "hard") === 7730);
  var jOk = judge([2, 0, 1], 1, 0), jBad = judge([2, 0, 1], 1, 3), jFin = judge([2, 0, 1], 2, 1);
  ck("judge ok / wrong keeps position+expected+got / complete flag",
    jOk.ok && !jOk.complete && !jBad.ok && jBad.position === 1 && jBad.expected === 0 && jBad.got === 3 && jFin.ok && jFin.complete);
  var ev = [
    { type: "show", len: 1 }, { type: "input", ok: true }, { type: "complete", len: 1 },
    { type: "show", len: 2 }, { type: "input", ok: true }, { type: "input", ok: false },
    { type: "fail", position: 1, expected: 2, got: 3 }
  ];
  var sm = summarize(ev);
  ck("summarize sanity (completed counts completions only, fail keeps its fields)",
    sm.shows === 2 && sm.inputs === 3 && sm.correct === 2 && sm.completed === 1 && sm.bestCompleted === 1 && sm.fails === 1 &&
    sm.lastFail.position === 1 && sm.lastFail.expected === 2 && sm.lastFail.got === 3);
  ck("mergeBest", mergeBest(5, 3) === 5 && mergeBest(null, 0) === 0 && mergeBest(0, 7) === 7);
  ck("namesOf maps pads to the frozen tones", JSON.stringify(namesOf([1, 1, 3, 3, 0, 1, 2, 1])) === JSON.stringify(["A3", "A3", "E3", "E3", "E4", "A3", "C#4", "A3"]));
  ck("freqs frozen (A-major triad)", FREQS[0] === 329.63 && FREQS[1] === 220 && FREQS[2] === 277.18 && FREQS[3] === 164.81);
  ck("diff table frozen", DIFFS.easy.mul === 1.3 && DIFFS.normal.mul === 1 && DIFFS.hard.mul === 0.75 && STEP_FLOOR === 230 && LEAD_MS === 480 && TAIL_MS === 120);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.SimonCoreV2 = {
  marker: "bn550-core-1",
  FREQS: FREQS, NAMES: NAMES, LEAD_MS: LEAD_MS, TAIL_MS: TAIL_MS, ON_RATIO: ON_RATIO,
  STEP_FLOOR: STEP_FLOOR, BEST_KEY: BEST_KEY, DIFFS: DIFFS,
  diffMul: diffMul, mulberry32: mulberry32, createStream: createStream,
  sequence: sequence, tempo: tempo, plan: plan, judge: judge,
  namesOf: namesOf, summarize: summarize, mergeBest: mergeBest, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
