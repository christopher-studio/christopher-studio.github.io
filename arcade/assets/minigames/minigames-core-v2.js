/* ===== BN-608: MinigamesCoreV2 =====
   Pure core for the planet mini-games (marker bn608-core-1).
   Canonical home of: the MG declaration ledger (the six games'
   time limits, counts, placement arcs, pickup radii, speeds and
   reward breakdowns as data), the seeded placement functions
   (placeDir / placeDirs / pickIndex), the deterministic ring
   course, the swept pickup distance (BN-328), the treasure beep
   equations and the tag constants + transition table.
   The core is pure: no DOM, no storage, no coins, no clock, and
   no direct entropy source - every draw goes through the rng
   function the caller passes in (an ARCADE_RNG stream in the
   shell). Vectors are plain {x, y, z} unit vectors; the planet
   radius is R = 30 and distances are arc lengths, exactly as in
   module 91. All numeric values are verbatim from the former
   literals scattered through mgStartGame / mgTick in module 91;
   the game design itself is frozen (spec section 3). */
(function () {
"use strict";
var R = 30;
var DEFS = Object.freeze([
  Object.freeze({ id: "coins", timeSec: 90, record: "count", count: 8, minArc: 6, maxArc: 24, pickupR: 1.7, payClear: 10, comboEvery: 5, comboPay: 5, chainWindowSec: 4, coinSpin: 2.4, coinHeight: 0.55 }),
  Object.freeze({ id: "treasure", timeSec: 120, record: "count", minArc: 9, maxArc: 24, pickupR: 1.6, pay: 30, beaconVisibleR: 3.2, beaconHeight: 0.5, beepSpan: 26 }),
  Object.freeze({ id: "rings", timeSec: 180, record: "time", count: 6, heights: Object.freeze([0.85, 2.5]), stepArc: 4.6, twist: 0.85, twistFactor: 0.3, passR: 1.35, hoverLift: 0.75, payFast: 35, fastSec: 75, paySlow: 20 }),
  Object.freeze({ id: "tag", timeSec: 60, record: "count", fleeSec: 20, payEscape: 25, payCaught: 5, captureR: 1.05, graceSec: 1.2, backoff: 4.5, runnerSpeedChase: 3.5, runnerSpeedFlee: 3.45 }),
  Object.freeze({ id: "hide", timeSec: 120, record: "count", pickupR: 1.6, pay: 30, hintEverySec: 30, hideOffsetArc: 2.1 }),
  Object.freeze({ id: "delivery", timeSec: 90, record: "count", pickupR: 1.7, pay: 35, minArc: 11 })
]);
var DEF_BY_ID = {};
DEFS.forEach(function (d) { DEF_BY_ID[d.id] = d; });
var PICKUP_R = Object.freeze({ coins: 1.7, treasure: 1.6, hide: 1.6, delivery: 1.7 });
/* Tag state machine, as a transition table (spec 2-4). The shell
   keeps the live state; this table is the canonical description
   of the chase -> flee swap and of how each game can end. */
var TRANSITIONS = Object.freeze([
  Object.freeze({ game: "tag", from: "chase", event: "catch", to: "flee", note: "grace + backoff, flee timer starts" }),
  Object.freeze({ game: "tag", from: "flee", event: "caught", to: "end", win: true, pay: 5, tag: "tag-caught" }),
  Object.freeze({ game: "tag", from: "flee", event: "timeout", to: "end", win: true, pay: 25, tag: "tag" }),
  Object.freeze({ game: "tag", from: "chase", event: "timeout", to: "end", win: false, pay: 0, tag: null }),
  Object.freeze({ game: "coins", from: "play", event: "all-picked", to: "end", win: true, pay: 10, tag: "coins-clear" }),
  Object.freeze({ game: "treasure", from: "play", event: "reach", to: "end", win: true, pay: 30, tag: "treasure" }),
  Object.freeze({ game: "rings", from: "play", event: "all-passed", to: "end", win: true, pay: null, tag: "rings" }),
  Object.freeze({ game: "hide", from: "play", event: "reach", to: "end", win: true, pay: 30, tag: "hide" }),
  Object.freeze({ game: "delivery", from: "play", event: "reach", to: "end", win: true, pay: 35, tag: "delivery" })
]);
/* (d1) the current target is the one strong light: the emphasis
   parameters the shell's ring / beacon rendering already uses,
   declared here as the shared display rule for all six games. */
var EMPHASIS = Object.freeze({ currentEmissive: 1.6, pulse: 0.5, doneEmissive: 0.15, upcomingEmissive: 0.7, beaconPulse: 0.15, beaconScaleBase: 1 });
function def(id) { return DEF_BY_ID[id] || null; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function dot(a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
function cross(a, b) { return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }; }
function lenSq(a) { return a.x * a.x + a.y * a.y + a.z * a.z; }
function norm(a) { var l = Math.sqrt(lenSq(a)) || 1; return { x: a.x / l, y: a.y / l, z: a.z / l }; }
function arcDist(a, b) { return Math.acos(clamp(dot(a, b), -1, 1)) * R; }
function tangentBasis(pDir) {
  var t1 = cross({ x: 0, y: 1, z: 0 }, pDir);
  if (lenSq(t1) < 1e-6) t1 = { x: 1, y: 0, z: 0 }; else t1 = norm(t1);
  var t2 = norm(cross(pDir, t1));
  return { t1: t1, t2: t2 };
}
/* mgRandDir, purified: the angle draw comes first, then the
   azimuth draw, both from the caller's rng - the draw order is
   part of the fixed vector. */
function placeDir(rng, pDir, minArc, maxArc) {
  var basis = tangentBasis(pDir), t1 = basis.t1, t2 = basis.t2;
  var ang = minArc + rng() * (maxArc - minArc), th = rng() * Math.PI * 2;
  var c = Math.cos(ang / R), s = Math.sin(ang / R), ct = Math.cos(th), st = Math.sin(th);
  return norm({
    x: pDir.x * c + t1.x * s * ct + t2.x * s * st,
    y: pDir.y * c + t1.y * s * ct + t2.y * s * st,
    z: pDir.z * c + t1.z * s * ct + t2.z * s * st
  });
}
function placeDirs(rng, pDir, count, minArc, maxArc) {
  var out = [];
  for (var i = 0; i < count; i++) out.push(placeDir(rng, pDir, minArc, maxArc));
  return out;
}
function pickIndex(rng, n) { return Math.floor(rng() * n); }
/* The ring course, verbatim from mgStartGame: deterministic,
   no draws. step is the heading the shell aims the ring at. */
function ringCourse(pDir) {
  var d = def("rings");
  var dir = { x: pDir.x, y: pDir.y, z: pDir.z };
  var basis = tangentBasis(dir), t1 = basis.t1, t2 = basis.t2;
  var out = [];
  for (var k = 0; k < d.count; k++) {
    var stepA = d.stepArc / R, th = k * d.twist, f = th * d.twistFactor;
    var step = norm({ x: t1.x * Math.cos(f) + t2.x * Math.sin(f), y: t1.y * Math.cos(f) + t2.y * Math.sin(f), z: t1.z * Math.cos(f) + t2.z * Math.sin(f) });
    var ca = Math.cos(stepA), sa = Math.sin(stepA);
    dir = norm({ x: dir.x * ca + t1.x * sa * Math.cos(f) + t2.x * sa * Math.sin(f), y: dir.y * ca + t1.y * sa * Math.cos(f) + t2.y * sa * Math.sin(f), z: dir.z * ca + t1.z * sa * Math.cos(f) + t2.z * sa * Math.sin(f) });
    var nb = tangentBasis(dir); t1 = nb.t1; t2 = nb.t2;
    out.push({ dir: dir, step: step, h: d.heights[k % 2] });
  }
  return out;
}
/* BN-328 swept pickup: the minimum arc over prev -> mid -> now,
   so a fast step can never tunnel past a target. */
function sweptDist(prevDir, pDir, targetDir) {
  var d = arcDist(pDir, targetDir);
  if (prevDir) {
    d = Math.min(d, arcDist(prevDir, targetDir));
    var mid = { x: prevDir.x + pDir.x, y: prevDir.y + pDir.y, z: prevDir.z + pDir.z };
    if (lenSq(mid) > 1e-8) { mid = norm(mid); d = Math.min(d, arcDist(mid, targetDir)); }
  }
  return d;
}
function beepInterval(dist) { return Math.max(0.22, dist * 0.055); }
function beepVolume(dist) { return 0.02 + Math.max(0, (1 - dist / 26)) * 0.035; }
function beepFreq(dist) { return dist < 4 ? 1420 : 880; }
/* The generic timeout rule from mgTick: every game ends on its
   limit except rings (handled in its own branch) and tag in the
   flee phase (its end is decided by catch / escape). */
function timeoutEnds(id, phase) {
  if (id === "rings") return false;
  if (id === "tag" && phase === "flee") return false;
  return true;
}
/* Best-record shape (frozen; lab module 226 reads the same keys):
   rings keeps the fastest time, the rest count clears. This is
   the monotonicity rule: a time best only ever drops, a count
   best only ever rises by one per win. */
function bestAfterWin(id, prev, usedSec) {
  if (id === "rings") {
    var used = Math.round(usedSec * 10) / 10;
    return (typeof prev !== "number" || used < prev) ? used : prev;
  }
  return (typeof prev === "number" ? prev : 0) + 1;
}
/* Deterministic mulberry32 replica of module 03's createRng for
   numeric seeds - used only by fixedVector / selfTest so the
   vectors can be checked without a live ARCADE_RNG. */
function mulberry(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function r4(v) { return Math.round(v * 10000) / 10000; }
function rv(v) { return { x: r4(v.x), y: r4(v.y), z: r4(v.z) }; }
function fixedVector(rngFactory) {
  var make = rngFactory || mulberry;
  var north = { x: 0, y: 1, z: 0 };
  var rng = make(259);
  var coins = placeDirs(rng, north, 8, 6, 24).map(rv);
  var treasure = rv(placeDir(make(259), north, 9, 24));
  var prng = make(259);
  var pick40 = pickIndex(prng, 40);
  var pick12 = pickIndex(prng, 12);
  var rings = ringCourse(north).map(function (r) { return { dir: rv(r.dir), h: r.h }; });
  return {
    coins: coins, treasure: treasure, pick40: pick40, pick12: pick12, rings: rings,
    beep: [0, 5, 10, 20, 26].map(function (d) { return r4(beepInterval(d)); }),
    arcQuarter: r4(arcDist(north, { x: 1, y: 0, z: 0 }))
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var v = fixedVector();
  ck("DEFS: 6 games in panel order coins,treasure,rings,tag,hide,delivery", DEFS.map(function (d) { return d.id; }).join(",") === "coins,treasure,rings,tag,hide,delivery");
  ck("DEFS values: times 90/120/180/60+20/120/90 and pays verbatim", def("coins").timeSec === 90 && def("treasure").timeSec === 120 && def("rings").timeSec === 180 && def("tag").timeSec === 60 && def("tag").fleeSec === 20 && def("hide").timeSec === 120 && def("delivery").timeSec === 90 && def("coins").payClear === 10 && def("coins").comboPay === 5 && def("treasure").pay === 30 && def("rings").payFast === 35 && def("rings").paySlow === 20 && def("rings").fastSec === 75 && def("tag").payEscape === 25 && def("tag").payCaught === 5 && def("hide").pay === 30 && def("delivery").pay === 35);
  ck("pickup radii table verbatim", PICKUP_R.coins === 1.7 && PICKUP_R.treasure === 1.6 && PICKUP_R.hide === 1.6 && PICKUP_R.delivery === 1.7 && def("tag").captureR === 1.05 && def("treasure").beaconVisibleR === 3.2 && def("delivery").minArc === 11);
  ck("tag constants: grace 1.2, backoff 4.5, speeds 3.5 / 3.45", def("tag").graceSec === 1.2 && def("tag").backoff === 4.5 && def("tag").runnerSpeedChase === 3.5 && def("tag").runnerSpeedFlee === 3.45);
  ck("coins fixed vector (seed 259, north pole)", JSON.stringify(v.coins[0]) === JSON.stringify({ x: -0.0648, y: 0.8512, z: -0.5208 }) && JSON.stringify(v.coins[7]) === JSON.stringify({ x: 0.1638, y: 0.9672, z: -0.1942 }) && v.coins.length === 8);
  ck("treasure fixed vector", JSON.stringify(v.treasure) === JSON.stringify({ x: -0.0691, y: 0.8289, z: -0.5552 }));
  ck("pick sequence: n=40 -> 23, then n=12 -> 3", v.pick40 === 23 && v.pick12 === 3);
  ck("ring course fixed vector + alternating heights", JSON.stringify(v.rings[0].dir) === JSON.stringify({ x: 0.1527, y: 0.9883, z: 0 }) && JSON.stringify(v.rings[5].dir) === JSON.stringify({ x: 0.0622, y: 0.9968, z: -0.0505 }) && v.rings.map(function (r) { return r.h; }).join(",") === "0.85,2.5,0.85,2.5,0.85,2.5");
  ck("beep interval table 0.22/0.275/0.55/1.1/1.43", v.beep.join(",") === "0.22,0.275,0.55,1.1,1.43");
  ck("arcDist sanity: pole to equator = 47.124 (47.1239 at 4dp)", v.arcQuarter === 47.1239 && Math.round(v.arcQuarter * 1000) / 1000 === 47.124);
  ck("swept distance never exceeds the point distance", (function () { var a = { x: 0, y: 1, z: 0 }, b = norm({ x: 0.3, y: 0.95, z: 0.1 }), t = norm({ x: -0.2, y: 0.97, z: -0.05 }); return sweptDist(a, b, t) <= arcDist(b, t) + 1e-9 && sweptDist(null, b, t) === arcDist(b, t); })());
  ck("timeout rule: rings and tag-flee are exempt, the rest end", timeoutEnds("coins") && timeoutEnds("tag", "chase") && !timeoutEnds("tag", "flee") && !timeoutEnds("rings") && timeoutEnds("delivery"));
  ck("best monotonicity: rings only faster, counts only +1", bestAfterWin("rings", null, 90) === 90 && bestAfterWin("rings", 80, 85) === 80 && bestAfterWin("rings", 80, 79.94) === 79.9 && bestAfterWin("coins", 3) === 4 && bestAfterWin("coins", null) === 1);
  ck("placement stays inside the declared arc band", (function () { var rng = mulberry(608); var p = { x: 0, y: 1, z: 0 }; for (var i = 0; i < 200; i++) { var d = placeDir(rng, p, 6, 24); var a = arcDist(p, d); if (a < 6 - 1e-6 || a > 24 + 1e-6) return false; } return true; })());
  ck("core never touches coins", !("earn" in window.MinigamesCoreV2 || "settle" in window.MinigamesCoreV2 || "ledger" in window.MinigamesCoreV2));
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { passed: passed, total: checks.length, checks: checks };
}
window.MinigamesCoreV2 = {
  marker: "bn608-core-1",
  R: R, DEFS: DEFS, PICKUP_R: PICKUP_R, TRANSITIONS: TRANSITIONS, EMPHASIS: EMPHASIS,
  def: def, arcDist: arcDist, tangentBasis: tangentBasis,
  placeDir: placeDir, placeDirs: placeDirs, pickIndex: pickIndex, ringCourse: ringCourse,
  sweptDist: sweptDist, beepInterval: beepInterval, beepVolume: beepVolume, beepFreq: beepFreq,
  timeoutEnds: timeoutEnds, bestAfterWin: bestAfterWin,
  fixedVector: fixedVector, selfTest: selfTest
};
})();
