/* BaseballCoreV2 — BN-597. Pure baseball core.
   No DOM, no storage, no coins. The core holds no direct
   random source and no clock: every result-affecting draw is
   supplied by the shell as an injected rng function, which the
   shell builds through ARCADE_RNG (module 03) — one stream per
   match, seeded by a per-match seed the shell draws from
   ARCADE_RNG.gameRng("baseball"), so a match can be replayed
   from its seed plus its recorded input list. The engine body
   below is the module 227 engine carried over verbatim, except
   its no-argument default (formerly the global random
   function), which is now a fixed-seed LCG so the core stays
   deterministic even standalone.
   The core owns: the six-pitch table (speed bands, break,
   telegraph classification), travelMs = round(62000/kmh),
   flightAt (the t^2 break curve), the timing judge bands
   (50/120/200 ms), the contact result table, the base-advance
   table, the AI batter / pitcher-mix tables, the adaptation
   formula min(0.6, 0.15 x repeats), zoneCell, aiBatterSwing,
   aiPitch, the match state machine (newMatch / applyPitch /
   endHalf: 3 innings, extra innings to 6, walk-off, the draw
   reason) and simulateMatch (the deterministic bot match,
   internal LCG). Flight distances are display values drawn
   from per-outcome ranges, not a physics model — frozen as
   shipped and labelled as such here per the spec.
   Section-4 inventory (STATUS-BN597): (1) the ARCADE_RNG
   migration takes the per-match-seed form — at match start the
   shell draws matchSeed from its baseball stream, builds the
   match engine with ARCADE_RNG.createRng(matchSeed), and the
   release-error draws in the shell come from the same match
   stream; the seed is disclosed on the debug face and is NOT
   saved (no resume feature exists). (2) The draw consumption
   order inside a match is unchanged (aiPitch: pitch pick,
   speed, zone; contactResult: distance) and is proved by the
   fixed vectors. (3) The module 281 contract's assist
   declaration mismatch is the contract module's own territory
   and is NOT touched this round. (4) The replay input list
   records every resolved pitch (swing offsets and aim,
   takes, release choices) in memory only. (5) On load failure
   of this bundle the shell keeps its own embedded engine as
   fallback (the BN-561..566 pattern). (6) The rules text
   (module 38) was re-checked against this core and needs no
   edit — no number changed.
   Frozen game design: the 3-inning form (top = you bat,
   bottom = you pitch, extra innings to 6, walk-off, the draw
   reason), the six pitches and their bands, the easy four-
   pitch limit, the travel formula, the telegraph rule, the
   judge bands, the whole result table (including the
   unreachable triple branch — a named gap, frozen), the
   direction rule, every distance range, the advance table,
   the count rules, every AI table value, the adaptation
   formula, the release-meter accuracy formula, the three
   difficulties, settlement (baseballWin 25 coins times the
   difficulty multiplier, idempotent per match id, paid by
   the shell), the three collection cards, every save key and
   the public face window.__baseball.
   Marker: bn597-core-1. */
(function (global) {
"use strict";
function createBaseballEngine(rng) {
  rng = rng || (function () { var s = 465465; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
  function rr(a, b) { return a + rng() * (b - a); }
  function pick(w) { /* weighted pick over [[item, weight], ...] */
    var tot = 0, i; for (i = 0; i < w.length; i++) tot += w[i][1];
    var r = rng() * tot; for (i = 0; i < w.length; i++) { r -= w[i][1]; if (r <= 0) return w[i][0]; }
    return w[w.length - 1][0];
  }
  /* Pitch table. telegraph: the cap colour shows the speed BAND and
     the wind-up lean shows the break DIRECTION, one beat before the
     pitch (BN-434 telegraph rule) — never the exact pitch. */
  var PITCHES = {
    straight: { id: "straight", ja: "ストレート", en: "Fastball", kmh: [138, 152], brkX: 0.00, brkY: 0.00, band: "fast", dir: "straight", cap: "#e0483e" },
    curve:    { id: "curve",    ja: "カーブ",     en: "Curveball", kmh: [108, 122], brkX: -0.55, brkY: 0.35, band: "slow", dir: "down-left", cap: "#7e6ae0" },
    slider:   { id: "slider",   ja: "スライダー", en: "Slider",    kmh: [122, 134], brkX: 0.60, brkY: 0.15, band: "mid",  dir: "right", cap: "#38b6ff" },
    changeup: { id: "changeup", ja: "チェンジアップ", en: "Changeup", kmh: [102, 116], brkX: 0.10, brkY: 0.30, band: "slow", dir: "down", cap: "#7ed491" },
    fork:     { id: "fork",     ja: "フォーク",   en: "Forkball",  kmh: [118, 130], brkX: 0.00, brkY: 0.70, band: "mid",  dir: "down", cap: "#f2c53d" },
    sinker:   { id: "sinker",   ja: "シンカー",   en: "Sinker",    kmh: [128, 140], brkX: -0.40, brkY: 0.45, band: "fast", dir: "down-left", cap: "#e08a3e" }
  };
  var PITCH_IDS = ["straight", "curve", "slider", "changeup", "fork", "sinker"];
  var BASE_IDS = ["straight", "curve", "slider", "changeup"];
  function pitchesFor(diff) { return diff === "easy" ? BASE_IDS.slice() : PITCH_IDS.slice(); }
  function travelMs(kmh) { return Math.round(62000 / kmh); }
  function makePitch(id, diff) {
    var p = PITCHES[id]; if (!p) return null;
    var kmh = Math.round(rr(p.kmh[0], p.kmh[1]) * 10) / 10;
    return { id: id, kmh: kmh, travelMs: travelMs(kmh), brkX: p.brkX, brkY: p.brkY,
             telegraph: { band: p.band, dir: p.dir, cap: p.cap } };
  }
  /* Ball position at t01 in [0,1]: starts at the release point
     (zoneX*0.35, zoneY*0.35 - 0.4) and the break bends in with t^2. */
  function flightAt(pitch, zone, t01) {
    var t = Math.max(0, Math.min(1, t01));
    var ax = zone.x + pitch.brkX, ay = zone.y + pitch.brkY;
    var sx = zone.x * 0.35, sy = zone.y * 0.35 - 0.4;
    var bend = t * t;
    return { x: sx + (zone.x - sx) * t + pitch.brkX * bend, y: sy + (zone.y - sy) * t + pitch.brkY * bend, arriveX: ax, arriveY: ay };
  }
  function judge(offsetMs) {
    if (typeof offsetMs !== "number" || !isFinite(offsetMs)) return null;
    var a = Math.abs(offsetMs);
    return a <= 50 ? "PERFECT" : a <= 120 ? "GOOD" : a <= 200 ? "OK" : "MISS";
  }
  /* Contact result table (published in the rules screen).
     Rows: timing grade x aim band (aimDist in zone units).
     Direction: early (<-30ms) = pull, late (>30ms) = opposite. */
  function contactResult(grade, aimDist, offsetMs) {
    if (!grade || grade === "MISS" || aimDist > 0.85) return { outcome: "swingmiss" };
    var dir = offsetMs < -30 ? "pull" : offsetMs > 30 ? "opposite" : "center";
    var band = aimDist <= 0.30 ? "close" : aimDist <= 0.60 ? "mid" : "far";
    var out;
    if (grade === "PERFECT") out = band === "close" ? "homer" : band === "mid" ? (dir === "center" ? "double" : "single") : (dir === "pull" ? "grounder" : "flyout");
    else if (grade === "GOOD") out = band === "close" ? (dir === "center" ? "double" : "single") : band === "mid" ? (dir === "pull" ? "grounder" : "flyout") : "foul";
    else /* OK */ out = band === "close" ? (dir === "center" ? "single" : "foul") : "foul";
    var dist = 0;
    if (out === "homer") dist = Math.round(rr(375, 465));
    else if (out === "triple") dist = Math.round(rr(330, 390));
    else if (out === "double") dist = Math.round(rr(280, 360));
    else if (out === "single") dist = Math.round(rr(120, 240));
    else if (out === "flyout") dist = Math.round(rr(180, 330));
    return { outcome: out, direction: dir, distanceFt: dist };
  }
  /* Base-advance table (published). bases: [1B,2B,3B] booleans. */
  function advance(bases, outcome) {
    var b = [!!bases[0], !!bases[1], !!bases[2]], runs = 0, nb = [false, false, false];
    function score(i) { if (b[i]) runs++; }
    if (outcome === "homer") { runs = (b[0] ? 1 : 0) + (b[1] ? 1 : 0) + (b[2] ? 1 : 0) + 1; }
    else if (outcome === "triple") { runs = (b[0] ? 1 : 0) + (b[1] ? 1 : 0) + (b[2] ? 1 : 0); nb = [false, false, true]; }
    else if (outcome === "double") { runs = (b[0] ? 1 : 0) + (b[1] ? 1 : 0) + (b[2] ? 1 : 0); nb = [false, true, false]; }
    else if (outcome === "single") { score(2); score(1); if (b[0]) nb[2] = true; nb[0] = true; }
    else if (outcome === "walk") {
      if (b[0] && b[1] && b[2]) runs++;
      nb[0] = true; if (b[0]) nb[1] = true; if (b[0] && b[1]) nb[2] = true; if (b[2] && !(b[0] && b[1])) nb[2] = true;
    } else if (outcome === "grounder" || outcome === "flyout") { nb = b; }
    return { bases: nb, runs: runs };
  }
  /* AI tables (published). eye: takes balls; power: contact quality;
     weak: the pitch id this batter reads worst. */
  var AI_BATTER = {
    easy:   { eye: 0.55, power: 0.35, aimErr: 0.85, timingSd: 175, weak: "curve" },
    normal: { eye: 0.70, power: 0.55, aimErr: 0.68, timingSd: 140, weak: "slider" },
    hard:   { eye: 0.85, power: 0.75, aimErr: 0.52, timingSd: 110, weak: "fork" }
  };
  var AI_PITCHER_MIX = {
    easy:   [["straight", 55], ["curve", 20], ["changeup", 25]],
    normal: [["straight", 38], ["curve", 18], ["slider", 20], ["changeup", 14], ["sinker", 10]],
    hard:   [["straight", 28], ["curve", 14], ["slider", 20], ["changeup", 12], ["fork", 14], ["sinker", 12]]
  };
  /* Adaptation (published formula): repeating the same pitch in the
     same zone cell inside one plate appearance sharpens the batter:
     adapt = min(0.6, 0.15 * repeats); it shrinks timing error and aim
     error by (1 - adapt) and raises swing accuracy. */
  function adaptation(repeats) { return Math.min(0.6, 0.15 * Math.max(0, repeats | 0)); }
  function zoneCell(z) { var cx = z.x < -0.34 ? 0 : z.x > 0.34 ? 2 : 1, cy = z.y < -0.34 ? 0 : z.y > 0.34 ? 2 : 1; return cy * 3 + cx; }
  function aiBatterSwing(pitch, zone, diff, repeats) {
    var P = AI_BATTER[diff]; if (!P) return null;
    var adapt = adaptation(repeats);
    var inZone = Math.abs(zone.x + pitch.brkX) <= 1 && Math.abs(zone.y + pitch.brkY) <= 1;
    var pSwing = inZone ? 0.82 : (1 - P.eye) * 0.55;
    if (pitch.id === P.weak) pSwing *= 0.8;
    pSwing = Math.min(0.97, pSwing * (1 + adapt * 0.5));
    var swings = rng() < pSwing;
    if (!swings) return { swings: false, inZone: inZone, adapt: adapt, outcome: inZone ? "calledstrike" : "ball" };
    var off = Math.round((rng() * 2 - 1) * P.timingSd * (1 - adapt) + (pitch.id === P.weak ? (rng() * 90 - 45) : 0));
    var grade = judge(off);
    var f = flightAt(pitch, zone, 1);
    var aim = { x: f.x + (rng() * 2 - 1) * P.aimErr * (1 - adapt), y: f.y + (rng() * 2 - 1) * P.aimErr * (1 - adapt) };
    var aimDist = Math.hypot(aim.x - f.x, aim.y - f.y);
    var res = contactResult(grade, aimDist, off);
    if (res.outcome !== "swingmiss" && res.outcome !== "foul" && rng() > P.power + 0.35) {
      res = { outcome: rng() < 0.5 ? "grounder" : "flyout", direction: res.direction, distanceFt: res.distanceFt || 0 };
    }
    return { swings: true, inZone: inZone, adapt: adapt, offsetMs: off, grade: grade, aimDist: Math.round(aimDist * 100) / 100, outcome: res.outcome, distanceFt: res.distanceFt || 0, direction: res.direction || "center" };
  }
  function aiPitch(diff) {
    var mix = AI_PITCHER_MIX[diff]; if (!mix) return null;
    var id = pick(mix);
    var pitch = makePitch(id, diff);
    var zone = { x: Math.round(rr(-1.3, 1.3) * 20) / 20, y: Math.round(rr(-1.2, 1.3) * 20) / 20 };
    return { pitch: pitch, zone: zone };
  }
  /* ---------- match state machine ---------- */
  var DRAW_REASON = { id: "tied-after-regulation", ja: "規定回を終えて同点", en: "Tied after the regulation innings" };
  function newMatch(diff) {
    return { diff: diff, inning: 1, half: "top", outs: 0, balls: 0, strikes: 0,
             bases: [false, false, false], score: { you: 0, cpu: 0 }, over: false,
             winner: null, drawReason: null, pitches: 0, paHistory: [] };
  }
  function battingSide(m) { return m.half === "top" ? "you" : "cpu"; }
  function endHalf(m) {
    m.outs = 0; m.balls = 0; m.strikes = 0; m.bases = [false, false, false];
    if (m.half === "top") { m.half = "bottom"; }
    else {
      if (m.inning >= 3 && m.score.you !== m.score.cpu) { finish(m); return; }
      if (m.inning >= 6) { finish(m); return; }
      m.inning++; m.half = "top";
    }
    if (m.inning > 6) finish(m);
  }
  function finish(m) {
    m.over = true;
    if (m.score.you > m.score.cpu) m.winner = "you";
    else if (m.score.cpu > m.score.you) m.winner = "cpu";
    else { m.winner = "draw"; m.drawReason = DRAW_REASON; }
  }
  /* Apply one resolved pitch outcome to the match.
     outcome: ball | calledstrike | swingmiss | foul | walk |
     single | double | triple | homer | grounder | flyout */
  function applyPitch(m, outcome) {
    if (m.over) return m;
    m.pitches++;
    var side = battingSide(m);
    function addRuns(n) { m.score[side] += n; }
    function resetCount() { m.balls = 0; m.strikes = 0; }
    function out() { m.outs++; resetCount(); if (m.outs >= 3) endHalf(m); }
    if (outcome === "ball") { m.balls++; if (m.balls >= 4) { var w = advance(m.bases, "walk"); addRuns(w.runs); m.bases = w.bases; resetCount(); } }
    else if (outcome === "calledstrike" || outcome === "swingmiss") { m.strikes++; if (m.strikes >= 3) out(); }
    else if (outcome === "foul") { if (m.strikes < 2) m.strikes++; }
    else if (outcome === "single" || outcome === "double" || outcome === "triple" || outcome === "homer") {
      var a = advance(m.bases, outcome); addRuns(a.runs); m.bases = a.bases; resetCount();
      /* walk-off: bottom of the 3rd or later, CPU (home) takes the lead */
      if (m.half === "bottom" && m.inning >= 3 && m.score.cpu > m.score.you) finish(m);
    }
    else if (outcome === "grounder" || outcome === "flyout") out();
    return m;
  }
  /* Deterministic bot match: the bot bats with centre aim and a
     published timing spread, and pitches with the AI mix + a fixed
     release accuracy. Used by the probe to prove a full match always
     terminates with a result. */
  function simulateMatch(seed, diff) {
    var s = seed >>> 0;
    var local = function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    var saved = rng; rng = local;
    try {
      var m = newMatch(diff), guard = 0, seen = {};
      while (!m.over && guard < 4000) {
        guard++;
        if (m.half === "top") {
          var ap = aiPitch(diff); if (!ap) break;
          var f = flightAt(ap.pitch, ap.zone, 1);
          var inZ = Math.abs(f.x) <= 1 && Math.abs(f.y) <= 1;
          if (!inZ && local() < 0.7) { applyPitch(m, "ball"); continue; }
          var off = Math.round(((local() * 2 - 1) + (local() * 2 - 1)) * 110);
          var g = judge(off);
          var ad = Math.abs((local() * 2 - 1) * 0.95);
          var res = contactResult(g, ad, off);
          applyPitch(m, res.outcome);
        } else {
          var id = pick(AI_PITCHER_MIX[diff].map(function (e) { return [e[0], e[1]]; }));
          var pitch = makePitch(id === "fork" && diff === "easy" ? "curve" : id, diff);
          var zone = { x: Math.round((local() * 2 - 1) * 0.8 * 20) / 20, y: Math.round((local() * 2 - 1) * 0.8 * 20) / 20 };
          var key = pitch.id + ":" + zoneCell(zone);
          var rep = seen[key] || 0; seen[key] = rep + 1;
          var sw = aiBatterSwing(pitch, zone, diff, rep);
          applyPitch(m, sw.outcome);
        }
      }
      return m;
    } finally { rng = saved; }
  }
  return { PITCHES: PITCHES, PITCH_IDS: PITCH_IDS, pitchesFor: pitchesFor, travelMs: travelMs,
           makePitch: makePitch, flightAt: flightAt, judge: judge, contactResult: contactResult,
           advance: advance, AI_BATTER: AI_BATTER, AI_PITCHER_MIX: AI_PITCHER_MIX,
           adaptation: adaptation, zoneCell: zoneCell, aiBatterSwing: aiBatterSwing, aiPitch: aiPitch,
           newMatch: newMatch, applyPitch: applyPitch, simulateMatch: simulateMatch, DRAW_REASON: DRAW_REASON };
}

function lcg(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function mulberry32(seed) { var a = seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function createEngine(rngFn) { return createBaseballEngine(rngFn || mulberry32(597597)); }
function engineWithSeed(seed) { return createEngine(mulberry32(seed)); }
function replay(seed, diff, outcomes) {
  var eng = engineWithSeed(seed);
  var m = eng.newMatch(diff);
  (outcomes || []).forEach(function (o) { eng.applyPitch(m, o); });
  return m;
}
function fixedVector() {
  var eng = createEngine(lcg(410));
  var chain = eng.PITCH_IDS.map(function (id) { var p = eng.makePitch(id, "hard"); return { id: id, kmh: p.kmh, travelMs: p.travelMs }; });
  var sim = createEngine(lcg(1));
  var m1 = sim.simulateMatch(1234, "normal");
  var m2 = sim.simulateMatch(777, "easy");
  var e2 = createEngine(lcg(99)), mix = {};
  for (var i = 0; i < 10000; i++) { var ap = e2.aiPitch("hard"); mix[ap.pitch.id] = (mix[ap.pitch.id] || 0) + 1; }
  return {
    chain: chain,
    judge: [50, 51, 120, 121, 200, 201, -50, -201].map(function (x) { return eng.judge(x); }),
    travel: [eng.travelMs(152), eng.travelMs(102)],
    advanceFullSingle: eng.advance([true, true, true], "single"),
    advanceFullWalk: eng.advance([true, true, true], "walk"),
    advanceEmptyHomer: eng.advance([false, false, false], "homer"),
    adaptation: [0, 1, 2, 4, 9].map(function (x) { return eng.adaptation(x); }),
    sim1234: { you: m1.score.you, cpu: m1.score.cpu, inning: m1.inning, winner: m1.winner, pitches: m1.pitches },
    sim777: { you: m2.score.you, cpu: m2.score.cpu, winner: m2.winner, pitches: m2.pitches },
    mix99: mix
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var fv = fixedVector();
  ck("makePitch chain matches the learning vectors (LCG 410)", JSON.stringify(fv.chain) === JSON.stringify([{ id: "straight", kmh: 143.5, travelMs: 432 }, { id: "curve", kmh: 114.5, travelMs: 541 }, { id: "slider", kmh: 128.6, travelMs: 482 }, { id: "changeup", kmh: 113.8, travelMs: 545 }, { id: "fork", kmh: 125.6, travelMs: 494 }, { id: "sinker", kmh: 130.2, travelMs: 476 }]));
  ck("judge boundaries are symmetric (50 PERFECT / 120 GOOD / 200 OK / 201 MISS)", JSON.stringify(fv.judge) === JSON.stringify(["PERFECT", "GOOD", "GOOD", "OK", "OK", "MISS", "PERFECT", "MISS"]));
  ck("travelMs vectors (152->408, 102->608)", JSON.stringify(fv.travel) === "[408,608]");
  ck("advance vectors (full+single 2 runs [1B,3B] / full+walk 1 run / empty+homer 1 run)", fv.advanceFullSingle.runs === 2 && JSON.stringify(fv.advanceFullSingle.bases) === "[true,false,true]" && fv.advanceFullWalk.runs === 1 && JSON.stringify(fv.advanceFullWalk.bases) === "[true,true,true]" && fv.advanceEmptyHomer.runs === 1);
  ck("adaptation caps at 0.6 (0 / .15 / .3 / .6 / .6)", JSON.stringify(fv.adaptation) === "[0,0.15,0.3,0.6,0.6]");
  ck("simulate determinism vectors (1234 normal 16-3 in 3, 96 pitches / 777 easy 15-4, 68 pitches)", fv.sim1234.you === 16 && fv.sim1234.cpu === 3 && fv.sim1234.inning === 3 && fv.sim1234.winner === "you" && fv.sim1234.pitches === 96 && fv.sim777.you === 15 && fv.sim777.cpu === 4 && fv.sim777.winner === "you" && fv.sim777.pitches === 68);
  ck("aiPitch hard mix over 10000 draws (seed 99) stays within 1.5pt of the published weights", (function () { var w = { straight: 28, curve: 14, slider: 20, changeup: 12, fork: 14, sinker: 12 }; return Object.keys(w).every(function (k) { return Math.abs((fv.mix99[k] || 0) / 100 - w[k]) <= 1.5; }); })());
  ck("P1 termination: simulate ends with a result for every difficulty and seed band", (function () { var e = createEngine(lcg(7)); var diffs = ["easy", "normal", "hard"]; for (var d = 0; d < 3; d++) for (var s = 0; s < 12; s++) { var m = e.simulateMatch(1000 + s * 37, diffs[d]); if (!m.over || !m.winner) return false; if (m.inning > 6) return false; } return true; })());
  ck("P2 state shape: outs 0-3, balls 0-3, strikes 0-2, bases a 3-boolean array, scores non-negative", (function () { var e = engineWithSeed(42); var m = e.newMatch("normal"); var seq = ["ball", "calledstrike", "foul", "single", "grounder", "ball", "homer", "flyout", "walk", "double"]; for (var i = 0; i < seq.length; i++) { e.applyPitch(m, seq[i]); if (!(m.outs >= 0 && m.outs <= 3 && m.balls >= 0 && m.balls <= 3 && m.strikes >= 0 && m.strikes <= 2 && Array.isArray(m.bases) && m.bases.length === 3 && m.bases.every(function (b) { return typeof b === "boolean"; }) && m.score.you >= 0 && m.score.cpu >= 0)) return false; } return true; })());
  ck("P3 pitch table integrity: bands ordered, judge bands increasing, easy offers four pitches", (function () { var e = createEngine(lcg(3)); var okBands = Object.keys(e.PITCHES).every(function (k) { var p = e.PITCHES[k]; return p.kmh[0] < p.kmh[1] && p.kmh[0] > 0; }); return okBands && e.judge(50) === "PERFECT" && e.judge(120) === "GOOD" && e.judge(200) === "OK" && e.pitchesFor("easy").length === 4 && e.pitchesFor("hard").length === 6; })());
  ck("determinism: same seed and same outcome list replay to the identical match state twice", (function () { var outs = ["ball", "single", "calledstrike", "homer", "foul", "grounder", "walk", "double", "flyout", "ball"]; var a = replay(597, "normal", outs), b = replay(597, "normal", outs); return JSON.stringify(a) === JSON.stringify(b); })());
  ck("determinism: two engines on one seed draw the identical aiPitch sequence", (function () { var a = engineWithSeed(410), b = engineWithSeed(410); for (var i = 0; i < 20; i++) { var x = a.aiPitch("hard"), y = b.aiPitch("hard"); if (x.pitch.id !== y.pitch.id || x.pitch.kmh !== y.pitch.kmh || x.zone.x !== y.zone.x || x.zone.y !== y.zone.y) return false; } return true; })());
  var passed = checks.filter(function (x) { return x.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.BaseballCoreV2 = {
  marker: "bn597-core-1",
  createEngine: createEngine, engineWithSeed: engineWithSeed, replay: replay,
  lcg: lcg, mulberry32: mulberry32, fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
