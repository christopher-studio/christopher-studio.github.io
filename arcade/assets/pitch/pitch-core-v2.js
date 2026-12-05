/* ===== PitchCoreV2 (BN-563) =====
   Pure logic core for the Pitch Quiz, rebuilt from the
   BN-563 spec (pitch-03-rebuild-spec.md). No DOM, no
   WebAudio, no ambient randomness: a test round is a pure
   function of its seed, and a practice list is a pure
   function of (level, stats snapshot, seed), both through
   one mulberry32 column (ARCADE_RNG.createRng, module 03).
   Frozen (unchanged from the legacy shell, module 98):
   TOTAL 5 questions; HEARTS 3; pool C4..C5 (MIDI 60..72,
   targets drawn without replacement); the decoy distance
   table (idx 0,1 = 2; idx 2 = 2 or 3; idx 3 = 1 or 2;
   idx 4 = 1 -- the last question is always the semitone
   trap, direction flipped at the pool boundary so the
   decoy stays inside and never equals the target); the
   practice weight formula (unseen 2; seen 1 + 4*(1 -
   correct/attempts)) -- an empirical formula until now,
   published here as the canonical spec, values unchanged;
   TRAIN_TOTAL 8; level pools (beginner/intermediate =
   white keys, advanced = all 13 notes); settlement flat
   (test only: completion base 10 + 1 per first-time
   correct note, module 26 canonical, the core never
   pays); per-note stats arcade-pitch-stats-v1 (the shell
   owns it); sounds and the public face __pitch.
   Changed here, per spec section 4 inventory (frozen
   2026-12-05):
   (1) determinism unit: seed -> one whole test round;
   seed + stats snapshot -> one practice list (the stats
   snapshot is a generation input, the same shape as
   BN-562's progress snapshot). No physical tick exists
   in this title, so no fixed-step question arises;
   (2) the core rng is ARCADE_RNG's mulberry32 (the lab
   module 210 publishes no rng sequence -- its melody /
   interval drills are an FNV date lineage of their
   own -- so, as in BN-561/562, mulberry32 is adopted
   and the fixed vectors below were measured with
   createRng(410) against a replica of the legacy
   buildRound / buildTrain);
   (3) rng consumption order inside buildRound matches
   the legacy evaluation order exactly: target draws
   (rejection sampling), then per question the decoy
   distance branch (idx 2/3 only), the direction draw,
   and the display-order draw. buildTrain consumes one
   draw per pick attempt, including the draws skipped
   for repeating the previous note -- identical to the
   legacy loop;
   (4) records: the lab's record functions (phrase /
   melody / interval) belong to the lab panel's own
   drills and have no receiver in the main title, so
   there is NO main-to-lab connection (the BN-561/562
   minimal mapping does not apply here). The connection
   form is the invariance guarantee: the read surface
   the lab consumes -- window.__pitch.debug() and the
   arcade-pitch-stats-v1 shape -- is unchanged by this
   rebuild, and the probe asserts it;
   (5) the run save moves to a minimal form
   arcade-pitch-run-v2 {seed, events}: on restore the
   round is regenerated from the seed and the events
   are re-applied through grade() (score / hearts /
   correctNotes reconstructed). Legacy v1 saves (the
   whole round) are still read by the shell verbatim;
   (6) the rules text (module 38, pitchquizView) was
   re-checked in the learning round and matches the
   implementation (stages, anchor counts, unlock
   condition, decoy approach, settlement, the honest
   no-guarantee note): no text change. The weight
   formula is published in this core header, not in
   player-facing rules text.
   Marker: bn563-core-1. */
(function (global) {
"use strict";
var TOTAL = 5, HEARTS = 3, TRAIN_TOTAL = 8;
var POOL_MIN = 60, POOL_MAX = 72;
var WHITE = [60, 62, 64, 65, 67, 69, 71, 72];
var ALL13 = [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72];
var LEVELS = {
  beginner: { pool: WHITE, anchorLimit: Infinity },
  intermediate: { pool: WHITE, anchorLimit: 3 },
  advanced: { pool: ALL13, anchorLimit: 0 }
};
var LETTER = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function createRng(seed) {
  var a = (typeof seed === "number" && isFinite(seed)) ? (seed >>> 0) : 0;
  function rng() {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  rng.state = function () { return a >>> 0; };
  return rng;
}
function freq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
function noteName(midi) { return LETTER[midi % 12] + (Math.floor(midi / 12) - 1); }
/* Decoy distance in semitones per question index. The
   idx 2 / idx 3 branches consume one rng draw each --
   part of the deterministic column. */
function decoyDist(idx, rng) {
  if (idx <= 1) return 2;
  if (idx === 2) return rng() < 0.5 ? 2 : 3;
  if (idx === 3) return rng() < 0.5 ? 1 : 2;
  return 1;
}
function buildRound(rng) {
  var targets = [], guard = 0;
  while (targets.length < TOTAL && guard++ < 300) {
    var m = POOL_MIN + Math.floor(rng() * (POOL_MAX - POOL_MIN + 1));
    if (targets.indexOf(m) < 0) targets.push(m);
  }
  var list = targets.map(function (m, i) {
    var dist = decoyDist(i, rng);
    var dir = rng() < 0.5 ? -1 : 1;
    var d = m + dir * dist;
    if (d < POOL_MIN || d > POOL_MAX) d = m - dir * dist;
    return { m: m, d: d, ord: rng() < 0.5 ? 0 : 1 };
  });
  return { list: list, idx: 0, score: 0, hearts: HEARTS, answered: false, picked: -1, correctNotes: [], plays: 0, over: false };
}
/* The practice weight formula, canonical: an unseen
   note weighs 2; a seen note weighs 1 + 4*(1 - c/a),
   so a weak note weighs up to 5x an always-right one. */
function noteWeight(midi, stats) {
  var n = stats && stats.notes ? stats.notes[String(midi)] : null;
  if (!n || !n.a) return 2;
  return 1 + 4 * (1 - n.c / n.a);
}
function buildTrain(level, stats, rng) {
  var pool = (LEVELS[level] || LEVELS.beginner).pool;
  var list = [], prev = -1, guard = 0;
  while (list.length < TRAIN_TOTAL && guard++ < 500) {
    var tot = 0, i;
    for (i = 0; i < pool.length; i++) tot += noteWeight(pool[i], stats);
    var r = rng() * tot, pick = pool[pool.length - 1];
    for (i = 0; i < pool.length; i++) { r -= noteWeight(pool[i], stats); if (r <= 0) { pick = pool[i]; break; } }
    if (pick === prev && pool.length > 1) continue;
    list.push(pick); prev = pick;
  }
  return { level: level, list: list, idx: 0, score: 0, answered: false, picked: -1, anchorUses: 0, plays: 0 };
}
/* Pure grading of an event list [{midi, picked, ok}]:
   score, hearts (floored at 0), per-note tallies and
   the distinct correct-note ledger ("m" + midi, first
   occurrence order) the settlement reads. */
function grade(events) {
  var score = 0, hearts = HEARTS, perNote = {}, correctNotes = [];
  (events || []).forEach(function (ev) {
    if (!ev) return;
    var k = String(ev.midi), n = perNote[k] || (perNote[k] = { a: 0, c: 0 });
    n.a++;
    if (ev.ok) {
      score++; n.c++;
      var id = "m" + ev.midi;
      if (correctNotes.indexOf(id) < 0) correctNotes.push(id);
    } else {
      hearts = Math.max(0, hearts - 1);
    }
  });
  return { score: score, hearts: hearts, perNote: perNote, correctNotes: correctNotes, answered: (events || []).length };
}
var FREQ_TABLE = [261.6, 277.2, 293.7, 311.1, 329.6, 349.2, 370.0, 392.0, 415.3, 440.0, 466.2, 493.9, 523.3];
var VECTOR_ROUND = [[70, 68, 1], [63, 65, 1], [61, 64, 0], [65, 66, 1], [60, 61, 1]];
var VECTOR_TRAIN = [71, 62, 60, 65, 60, 64, 69, 67];
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var r1 = createRng(410), r2 = createRng(410), r3 = createRng(411);
  var s1 = [r1(), r1(), r1()].join(","), s2 = [r2(), r2(), r2()].join(","), s3 = [r3(), r3(), r3()].join(",");
  t("rng reproducible and distinct", s1 === s2 && s1 !== s3);
  var fOk = true;
  for (var fi = 0; fi < 13; fi++) { if (Math.abs(freq(60 + fi) - FREQ_TABLE[fi]) > 0.051) fOk = false; }
  t("frequency table (13 notes, A4 = 440.0, 0.1 Hz display rounding)", fOk && freq(69) === 440);
  var mono = true;
  for (var mi = 1; mi < 13; mi++) if (!(freq(60 + mi) > freq(60 + mi - 1))) mono = false;
  t("frequency monotonic over the pool", mono);
  var vr = buildRound(createRng(410));
  t("fixed vector test round seed 410", JSON.stringify(vr.list.map(function (q) { return [q.m, q.d, q.ord]; })) === JSON.stringify(VECTOR_ROUND));
  var vt = buildTrain("beginner", { notes: {}, sessions: {} }, createRng(410));
  t("fixed vector practice beginner seed 410 (empty stats)", JSON.stringify(vt.list) === JSON.stringify(VECTOR_TRAIN));
  var d1 = JSON.stringify(buildRound(createRng(99)).list), d2 = JSON.stringify(buildRound(createRng(99)).list), d3 = JSON.stringify(buildRound(createRng(100)).list);
  var t1 = JSON.stringify(buildTrain("advanced", { notes: { "60": { a: 4, c: 1 } }, sessions: {} }, createRng(7)).list);
  var t2 = JSON.stringify(buildTrain("advanced", { notes: { "60": { a: 4, c: 1 } }, sessions: {} }, createRng(7)).list);
  t("determinism (same seed same round/train, different seed differs)", d1 === d2 && d1 !== d3 && t1 === t2);
  var sane = true, lastSemi = true, distinct = true, reach = {};
  for (var si = 0; si < 2000; si++) {
    var rr = buildRound(createRng(si * 17 + 1)).list, seen = {};
    rr.forEach(function (q, qi) {
      if (q.d < POOL_MIN || q.d > POOL_MAX || q.d === q.m) sane = false;
      if (qi === TOTAL - 1 && Math.abs(q.m - q.d) !== 1) lastSemi = false;
      if (seen[q.m]) distinct = false;
      seen[q.m] = 1; reach[q.m] = 1;
    });
  }
  t("decoy sanity (2000 seeds: in-pool, never equal to target)", sane);
  t("last question is always a semitone (2000 seeds)", lastSemi);
  t("test targets distinct + all 13 notes reachable (2000 seeds)", distinct && Object.keys(reach).length === 13);
  var ncOk = true;
  for (var ni = 0; ni < 300; ni++) {
    ["beginner", "intermediate", "advanced"].forEach(function (lv) {
      var tr = buildTrain(lv, { notes: {}, sessions: {} }, createRng(ni * 3 + 1)).list;
      for (var k = 1; k < tr.length; k++) if (tr[k] === tr[k - 1]) ncOk = false;
      if (tr.length !== TRAIN_TOTAL) ncOk = false;
    });
  }
  t("practice lists: 8 notes, never twice in a row (300 seeds x 3 levels)", ncOk);
  t("weight formula (unseen 2 / always-right 1 / always-wrong 5 / half 3)",
    noteWeight(60, { notes: {} }) === 2 &&
    noteWeight(60, { notes: { "60": { a: 4, c: 4 } } }) === 1 &&
    noteWeight(60, { notes: { "60": { a: 4, c: 0 } } }) === 5 &&
    noteWeight(60, { notes: { "60": { a: 4, c: 2 } } }) === 3);
  /* Weak-note boost: with C4 always wrong (weight 5) vs
     the other white keys always right (weight 1), C4
     must appear far above the uniform 1/8 share. */
  var weakStats = { notes: {}, sessions: {} };
  WHITE.forEach(function (m) { weakStats.notes[String(m)] = { a: 10, c: 10 }; });
  weakStats.notes["60"] = { a: 10, c: 0 };
  var c60 = 0, tot8 = 0;
  for (var wi = 0; wi < 400; wi++) {
    buildTrain("beginner", weakStats, createRng(wi + 11)).list.forEach(function (m) { tot8++; if (m === 60) c60++; });
  }
  t("weak note boosted (C4 share > 25% vs 12.5% uniform)", tot8 === 3200 && c60 / tot8 > 0.25);
  var evs = [
    { midi: 70, picked: 70, ok: true }, { midi: 63, picked: 65, ok: false },
    { midi: 61, picked: 61, ok: true }, { midi: 70, picked: 70, ok: true },
    { midi: 60, picked: 62, ok: false }
  ];
  var g = grade(evs);
  t("grade reconstructs score/hearts/per-note/correctNotes", g.score === 3 && g.hearts === 1 && g.answered === 5 && g.correctNotes.join("|") === "m70|m61" && g.perNote["70"].a === 2 && g.perNote["70"].c === 2 && g.perNote["63"].c === 0);
  var g0 = grade([{ midi: 60, picked: 61, ok: false }, { midi: 62, picked: 61, ok: false }, { midi: 64, picked: 61, ok: false }, { midi: 65, picked: 61, ok: false }]);
  t("grade hearts floor at 0 (termination: 5 answers or 0 hearts)", g0.hearts === 0 && g0.score === 0);
  var t0 = Date.now();
  for (var pi = 0; pi < 1000; pi++) { buildRound(createRng(pi)); buildTrain("advanced", { notes: {} }, createRng(pi)); }
  t("performance (1000 rounds + 1000 trains < 5000 ms)", Date.now() - t0 < 5000);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.PitchCoreV2 = {
  marker: "bn563-core-1",
  TOTAL: TOTAL, HEARTS: HEARTS, TRAIN_TOTAL: TRAIN_TOTAL,
  POOL_MIN: POOL_MIN, POOL_MAX: POOL_MAX,
  WHITE: WHITE.slice(), ALL13: ALL13.slice(), LEVELS: LEVELS,
  createRng: createRng, freq: freq, noteName: noteName,
  decoyDist: decoyDist, buildRound: buildRound,
  noteWeight: noteWeight, buildTrain: buildTrain, grade: grade,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
