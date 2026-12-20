/* PinballCoreV2 — BN-598. Pure pinball physics core.
   No DOM, no storage, no coins, and no random source or clock
   anywhere in this bundle: the step is a pure function of
   (state, dt, inputs), so the same input list replays to the
   same trajectory and score, twice, with nothing pinned.
   The core owns: the frozen constant table (table 360x520,
   ball R=8, gravity 1500, three bumpers at r=22 scoring 100,
   four rollover lanes scoring 50 with the y>90 re-arm rule,
   the eight wall segments, two flippers of length 50, the
   fixed launch vy=-1250 from (328,440), the plunger-lane top
   deflection, drain at y>540, the 240 Hz substep split), the
   segment collision (push-out plus 1.45 normal reflection,
   tangential component lossless), the bumper response (the
   velocity is re-aimed along the normal with speed floored
   at 520 — the tangential component is discarded, kept as
   shipped per the section-4 inventory), and the score /
   ball / phase state machine (ready -> play -> ready|over).
   Section-4 inventory (STATUS-BN598): (1) the flipper strike
   is a contact-position table, three points interpolated
   piecewise-linearly — root t=0: vy -560, vx grant 70;
   middle t=0.5: vy -680, vx grant 130 (the legacy mean
   strike); tip t=1: vy -740, vx grant 175 — so the assist
   text (tip strikes fly harder, root strikes rise weakly
   and straighter) is now true of the implementation, and
   the one direct random draw the legacy shell had is gone.
   (2) The bumper tangential handling stays as shipped.
   (3) Determinism is proved by two identical runs of one
   input list; there is no draw to pin. (4) The shell dt
   clamp (0.033) stays frozen shell-side. (5) No lab module
   exists for this title and none is created. (6) The rules
   text (module 38) and the assist text (module 109) were
   re-checked against this core and need no edit — the
   physics side was fixed to match them.
   Frozen game design: bumper 100 / lane 50 and no other
   score source, three balls, launch only from ready at the
   fixed speed, settlement (300+ pays pinballGame 20 coins
   once per game, guarded shell-side), the save key
   arcade-pinball-v1 and the public face __pinball.
   Marker: bn598-core-1. */
(function (global) {
"use strict";
var W = 360, H = 520, R = 8, GRAV = 1500;
var BUMPERS = [ { x: 88, y: 150, r: 22 }, { x: 180, y: 108, r: 22 }, { x: 272, y: 150, r: 22 } ];
var LANE_X = [70, 130, 230, 290];
var SEGS = [
  { x1: 16, y1: 60, x2: 16, y2: 400 }, { x1: 344, y1: 60, x2: 344, y2: 400 },
  { x1: 16, y1: 60, x2: 60, y2: 16 }, { x1: 344, y1: 60, x2: 300, y2: 16 },
  { x1: 60, y1: 16, x2: 300, y2: 16 },
  { x1: 16, y1: 400, x2: 104, y2: 452 }, { x1: 312, y1: 438, x2: 252, y2: 464 },
  { x1: 312, y1: 150, x2: 312, y2: 452 }
];
var SCORES = { bumper: 100, lane: 50 };
var HIT_TABLE = [ { t: 0, vy: -560, vx: 70 }, { t: 0.5, vy: -680, vx: 130 }, { t: 1, vy: -740, vx: 175 } ];
function flipperHitAt(t) {
  t = Math.max(0, Math.min(1, t));
  for (var i = 0; i < HIT_TABLE.length - 1; i++) {
    var a = HIT_TABLE[i], b = HIT_TABLE[i + 1];
    if (t <= b.t) { var u = (t - a.t) / (b.t - a.t); return { vy: a.vy + (b.vy - a.vy) * u, vx: a.vx + (b.vx - a.vx) * u }; }
  }
  var last = HIT_TABLE[HIT_TABLE.length - 1]; return { vy: last.vy, vx: last.vx };
}
function makeFlipper(px, rest, up) {
  return { px: px, py: 468, len: 50, rest: rest, up: up, a: rest, t: 0 };
}
function newState() {
  return {
    score: 0, balls: 3, phase: "ready",
    ball: { x: 328, y: 440, vx: 0, vy: 0, live: false },
    flash: 0, flashB: [0, 0, 0], hitFlash: null,
    flippers: { l: makeFlipper(118, 0.52, -0.55), r: makeFlipper(242, Math.PI - 0.52, Math.PI + 0.55) },
    lanes: LANE_X.map(function (x) { return { x: x, hit: false }; }),
    over: false, drainedToOver: false
  };
}
function launch(S) {
  if (!S || S.phase !== "ready" || S.balls <= 0) return false;
  S.ball = { x: 328, y: 440, vx: 0, vy: -1250, live: true };
  S.phase = "play";
  return true;
}
function flip(S, side) { var f = S && S.flippers[side]; if (f) f.t = 1; }
function segHit(b, s) {
  var dx = s.x2 - s.x1, dy = s.y2 - s.y1, L2 = dx * dx + dy * dy || 1;
  var t = ((b.x - s.x1) * dx + (b.y - s.y1) * dy) / L2; t = Math.max(0, Math.min(1, t));
  var cx = s.x1 + dx * t, cy = s.y1 + dy * t, ox = b.x - cx, oy = b.y - cy, d = Math.hypot(ox, oy);
  if (d >= R || d === 0) return;
  var nx = ox / d, ny = oy / d;
  b.x = cx + nx * R; b.y = cy + ny * R;
  var vn = b.vx * nx + b.vy * ny;
  if (vn < 0) { b.vx -= 1.45 * vn * nx; b.vy -= 1.45 * vn * ny; }
}
function flipperHit(S, b, f, side) {
  var ex = f.px + Math.cos(f.a) * f.len, ey = f.py + Math.sin(f.a) * f.len;
  segHit(b, { x1: f.px, y1: f.py, x2: ex, y2: ey });
  if (f.t > 0) {
    var dx = b.x - f.px, dy = b.y - f.py;
    if (Math.hypot(dx, dy) < f.len + R + 4 && b.vy > -650) {
      var dirx = Math.cos(f.a), diry = Math.sin(f.a);
      var t = ((b.x - f.px) * dirx + (b.y - f.py) * diry) / f.len;
      var hit = flipperHitAt(t);
      b.vy = hit.vy;
      b.vx += (side === "l" ? hit.vx : -hit.vx);
      S.hitFlash = { x: Math.round(b.x), y: Math.round(b.y), ttl: 0.05, t: Math.round(Math.max(0, Math.min(1, t)) * 100) / 100 };
    }
  }
}
function step(S, dt) {
  if (!S) return S;
  ["l", "r"].forEach(function (k) { var f = S.flippers[k]; var target = f.t > 0 ? f.up : f.rest; f.a += (target - f.a) * Math.min(1, dt * 28); if (f.t > 0) f.t = Math.max(0, f.t - dt * 6); });
  if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 4);
  for (var fi = 0; fi < 3; fi++) if (S.flashB[fi] > 0) S.flashB[fi] = Math.max(0, S.flashB[fi] - dt * 4);
  if (S.hitFlash) { S.hitFlash.ttl -= dt; if (S.hitFlash.ttl <= 0) S.hitFlash = null; }
  var b = S.ball;
  if (!b.live) return S;
  var sub = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / sub, i;
  for (i = 0; i < sub; i++) {
    b.vy += GRAV * h; b.x += b.vx * h; b.y += b.vy * h;
    if (b.x > 304 && b.y < 66 && b.vy < 0) { b.vx = -320; b.vy = -140; }
    for (var s = 0; s < SEGS.length; s++) segHit(b, SEGS[s]);
    flipperHit(S, b, S.flippers.l, "l"); flipperHit(S, b, S.flippers.r, "r");
    for (var j = 0; j < BUMPERS.length; j++) {
      var bp = BUMPERS[j], ox = b.x - bp.x, oy = b.y - bp.y, d = Math.hypot(ox, oy);
      if (d < R + bp.r && d > 0) {
        var nx = ox / d, ny = oy / d, sp = Math.max(520, Math.hypot(b.vx, b.vy));
        b.x = bp.x + nx * (R + bp.r); b.y = bp.y + ny * (R + bp.r);
        b.vx = nx * sp; b.vy = ny * sp;
        if (S.phase === "play") { S.score += SCORES.bumper; S.flash = 1; S.flashB[j] = 1; }
      }
    }
    for (var q = 0; q < S.lanes.length; q++) {
      var ln = S.lanes[q];
      if (!ln.hit && b.y < 66 && b.y > 30 && Math.abs(b.x - ln.x) < 13) { ln.hit = true; if (S.phase === "play") S.score += SCORES.lane; }
      if (b.y > 90) ln.hit = false;
    }
    if (b.y > H + 20) {
      if (S.phase !== "play") { b.live = false; break; }
      b.live = false; S.balls--;
      if (S.balls > 0) { S.phase = "ready"; S.ball = { x: 328, y: 440, vx: 0, vy: 0, live: false }; }
      else { S.phase = "over"; S.drainedToOver = true; }
      break;
    }
  }
  return S;
}
function snapshot(S) {
  return { score: S.score, balls: S.balls, phase: S.phase, bx: Math.round(S.ball.x), by: Math.round(S.ball.y), bvx: Math.round(S.ball.vx), bvy: Math.round(S.ball.vy) };
}
function runInputs(inputs, steps) {
  var S = newState();
  for (var i = 0; i < steps; i++) {
    (inputs || []).forEach(function (inp) { if (inp.at === i) { if (inp.do === "launch") launch(S); if (inp.do === "flipL") flip(S, "l"); if (inp.do === "flipR") flip(S, "r"); } });
    step(S, 1 / 60);
  }
  return S;
}
function fixedVector() {
  var v1 = newState(); launch(v1);
  var snap = {};
  for (var i = 1; i <= 105; i++) { step(v1, 1 / 60); if (i === 30 || i === 60 || i === 90) snap["s" + i] = snapshot(v1); }
  var v1end = snapshot(v1);
  var v2 = newState(); v2.phase = "play"; v2.ball = { x: BUMPERS[0].x, y: BUMPERS[0].y - R - BUMPERS[0].r + 2, vx: 0, vy: 120, live: true };
  step(v2, 1 / 60); step(v2, 1 / 60);
  var v3 = runInputs([{ at: 0, do: "launch" }, { at: 50, do: "flipL" }, { at: 90, do: "flipR" }, { at: 140, do: "flipL" }], 150);
  var v4 = newState(), steps4 = 0;
  while (!v4.drainedToOver && steps4 < 2000) { if (v4.phase === "ready") launch(v4); step(v4, 1 / 60); steps4++; }
  var v5 = newState(); v5.phase = "play"; v5.ball = { x: 150, y: 455, vx: 0, vy: 100, live: true }; flip(v5, "l"); step(v5, 1 / 60);
  return {
    v1snap: snap, v1end: v1end,
    v2: snapshot(v2),
    v3at150: snapshot(v3),
    v4: { steps: steps4, end: snapshot(v4) },
    v5: snapshot(v5),
    hitRoot: flipperHitAt(0), hitMid: flipperHitAt(0.5), hitTip: flipperHitAt(1)
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var fv = fixedVector();
  ck("constant table integrity (3 bumpers / 4 lanes / 8 segments / scores 100+50)", BUMPERS.length === 3 && LANE_X.length === 4 && SEGS.length === 8 && SCORES.bumper === 100 && SCORES.lane === 50);
  ck("flipper hit table (root -560/70, mid -680/130, tip -740/175, monotone)", fv.hitRoot.vy === -560 && fv.hitRoot.vx === 70 && fv.hitMid.vy === -680 && fv.hitMid.vx === 130 && fv.hitTip.vy === -740 && fv.hitTip.vx === 175 && flipperHitAt(0.25).vy === -620 && flipperHitAt(0.75).vy === -710);
  ck("V1 launch no-input vector (positions/velocities match the learning vectors; score reaches 200 by drain)", fv.v1snap.s30.bx === 295 && fv.v1snap.s30.by === 51 && fv.v1snap.s30.bvy === -96 && fv.v1snap.s60.bx === 279 && fv.v1snap.s60.by === 45 && fv.v1snap.s60.bvy === -50 && fv.v1snap.s90.bx === 325 && fv.v1snap.s90.by === 278 && fv.v1snap.s90.bvy === 879 && fv.v1end.balls === 2 && fv.v1end.phase === "ready" && fv.v1end.score === 200);
  ck("V2 dropOnBumper vector (score 100, ball (88,106), vy -476)", fv.v2.score === 100 && fv.v2.bx === 88 && fv.v2.by === 106 && fv.v2.bvy === -476);
  ck("V4 three no-input balls end the game at 315 steps with score 600", fv.v4.steps === 315 && fv.v4.end.score === 600 && fv.v4.end.balls === 0 && fv.v4.end.phase === "over");
  ck("V5 left flipper strike follows the contact table (ball (152,447), vx 142, vy -677 — re-taken for BN-598, replacing the legacy random-fixed vector)", fv.v5.bx === 152 && fv.v5.by === 447 && fv.v5.bvx === 142 && fv.v5.bvy === -677);
  ck("determinism: the same input list replays to the identical trajectory and score twice", (function () { var inp = [{ at: 0, do: "launch" }, { at: 50, do: "flipL" }, { at: 90, do: "flipR" }, { at: 140, do: "flipL" }]; var a = runInputs(inp, 300), b = runInputs(inp, 300); return JSON.stringify(snapshot(a)) === JSON.stringify(snapshot(b)) && a.score === b.score; })());
  ck("P1 score monotonicity: score never decreases and grows only by +50/+100", (function () { var S = newState(), prev = 0; for (var i = 0; i < 600; i++) { if (S.phase === "ready") launch(S); if (i % 37 === 0) flip(S, i % 74 === 0 ? "l" : "r"); step(S, 1 / 60); var d = S.score - prev; if (d < 0 || (d !== 0 && d % 50 !== 0)) return false; prev = S.score; if (S.drainedToOver) break; } return true; })());
  ck("P2 ball conservation: each drain removes exactly one ball and the game ends once", (function () { var S = newState(), seen = []; for (var i = 0; i < 2000 && !S.drainedToOver; i++) { if (S.phase === "ready") launch(S); step(S, 1 / 60); if (seen[seen.length - 1] !== S.balls) seen.push(S.balls); } return JSON.stringify(seen) === "[3,2,1,0]" && S.phase === "over"; })());
  ck("P3 containment: the ball never leaves the table except by draining, and one substep moves less than R at launch speed", (function () { var S = newState(); launch(S); for (var i = 0; i < 105; i++) { step(S, 1 / 60); if (S.ball.live && (S.ball.x < 8 || S.ball.x > 352 || S.ball.y < 8)) return false; } return 1250 / 240 < R; })());
  ck("P4 flipper boundedness: angles stay inside [up, rest] and settle back to rest", (function () { var S = newState(); flip(S, "l"); for (var i = 0; i < 240; i++) { step(S, 1 / 60); var f = S.flippers.l; if (f.a < f.up - 0.001 || f.a > f.rest + 0.001) return false; } return Math.abs(S.flippers.l.a - S.flippers.l.rest) < 0.01; })());
  ck("P5 termination and phase legality: a launched ball drains within finite steps and phases follow ready->play->ready/over", (function () { var S = newState(), trans = [], last = S.phase; for (var i = 0; i < 2000 && !S.drainedToOver; i++) { if (S.phase === "ready") launch(S); step(S, 1 / 60); if (S.phase !== last) { trans.push(last + ">" + S.phase); last = S.phase; } } return S.drainedToOver && trans.every(function (x) { return x === "ready>play" || x === "play>ready" || x === "play>over"; }); })());
  var passed = checks.filter(function (x) { return x.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.PinballCoreV2 = {
  marker: "bn598-core-1",
  W: W, H: H, R: R, GRAV: GRAV,
  BUMPERS: BUMPERS, LANE_X: LANE_X, SEGS: SEGS, SCORES: SCORES, HIT_TABLE: HIT_TABLE,
  flipperHitAt: flipperHitAt,
  newState: newState, launch: launch, flip: flip, step: step, segHit: segHit,
  snapshot: snapshot, runInputs: runInputs,
  fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
