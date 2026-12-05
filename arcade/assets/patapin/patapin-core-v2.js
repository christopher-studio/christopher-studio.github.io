/* ===== PatapinCoreV2 (BN-560) =====
   Pure logic core for Patapin, rebuilt from the BN-560 spec
   (patapin-03-rebuild-spec.md). No DOM, no real clock, no
   ambient randomness: a run is generated from its seeded
   LCG, the ring draws run on a separated rng channel, and
   the ball advances on a fixed step, so the same seed +
   the same per-step paddle column reproduces the same
   event column.
   Frozen (unchanged from the legacy shell, module 88):
   the court 360x560, PADDLE_Y 28, BALL_R 9, TIERS (easy
   gravity 1500 / start 330 / cap 520 / paddle 96, normal
   1700 / 380 / 680 / 84, hard 1900 / 430 / 840 / 72), the
   bounce law (offset clamped to [-1,1] -> +-60 degrees,
   corner kick up to +0.30 rad beyond |off| 0.85, speed
   x1.02 per bounce up to the tier cap, english 0.08,
   minimum horizontal share 0.18, centre band |off| <=
   0.25, reach |off| <= 1.05, contact window paddleTop+14),
   GLIDE 620, the rings (radius 20, life 5 s, worth 5 /
   hard 10, doubled by the ring-x2 unlock -- the shell
   prices them, the core never pays), the goal (30
   bounces pays patapinGoal 10 coins at the tier
   multiplier, module 26 is the canonical table -- the
   core never pays), the score accounting (score =
   bounces + ring points), the state machine, controls,
   art and the public face __patapin.
   Changed here, per spec section 4 inventory (frozen
   2026-12-05):
   (1) the fixed step is 1/240 s with an accumulator --
   the legacy shell already sub-stepped at exactly this
   rate (its verified anti-tunnelling rate: at the hard
   cap 840 the ball moves 3.5 units per step, under the
   ball radius 9), so the step IS the legacy sub-step and
   the contact window keeps its meaning; the legacy
   50 ms frame clamp stays as the most physics time one
   frame may advance, and the shell's tick splitting
   (ceil(sdt/0.033), max 10) is gone on the core path;
   (2) the core rng is the lab-lineage LCG
   (1664525 / 1013904223), the same judgement as
   BN-551..559: the patapin lab (module 184) publishes
   no rng sequence (its seasons / daily shift are FNV
   date computations, a separate lineage), so the LCG
   keeps every published lab sample (patapinSpec)
   intact while making runs reproducible. The launch /
   engine draws (launch / bounce / ring spawn position)
   stay on the ONE legacy engine column, so the fixed
   vectors of the learning round (seed 410 launch and
   spawnRing samples) are preserved verbatim; the ring
   spawn TIMING -- which the legacy shell drew from its
   own Math.random, outside the engine -- runs on a
   SEPARATED second channel (seed XOR 0x9E3779B9), so
   timing draws never shift the engine column (asserted
   in selfTest). Presentation
   draws stay outside the seed (display only);
   (3) the ring spawn prediction gravity is
   canonicalised on the TIER's gravity: the legacy
   spawnRing predicted with a fixed 1700 while the ball
   actually flew at the tier gravity (1500 / 1900), so
   on easy / hard the published "rings appear only
   where the ball can reach" drifted from the real
   trajectory. The core predicts with TIERS[tier]
   .gravity, and the generator, the real trajectory and
   the published text now agree per tier (the ring
   distribution on easy / hard shifts slightly from the
   legacy fixed-1700 prediction -- that shift is the
   correction itself, recorded in STATUS-BN560);
   (4) records flow through core events: paddle {off,
   zone, angleDeg, speedAfter, streak} / wall / ring
   {value, chain} / floor {bounces, score} / goal
   {bounces:30}; summarize() is a pure function of the
   event list. The lab's recordRun (module 184,
   bestChain / bestStreak) is connected from the shell
   through module 296 with the minimal mapping (the
   core counts the chain column from its own events --
   rings between two paddle bounces -- and passes
   bestChain / bestStreak; the lab's seasonal
   redecoration and chainPlan public face, BN-420, are
   untouched). The core never pays;
   (5) a minimal run save is NEW: {seed, tier, ticks,
   ball {x, y, vx, vy, bounces, streak, bestStreak},
   paddleX, ring {x, y, r, ageTicks} | null,
   ringTimerTicks, chain, bestChain, ringCount,
   ringPts, rngState, ringRngState} (the shell also
   carries its run id / paid flag alongside, backward
   compatible). On restore the ball, paddle, ring and
   both rng states resume exactly (the bounce / ring
   columns are seed-deterministic, so carrying the rng
   states makes the restored run identical to the
   uninterrupted one); the trail / ripples restart
   empty -- that is the restore semantics, stated here
   and in the STATUS. There was no legacy run save
   (leaving mid-run used to drop the run);
   (6) the rules screen and the in-game note said the
   difficulty changes only ball speed, the cap and the
   bar width; the implementation has always also
   changed gravity per tier (1500 / 1700 / 1900) -- the
   texts are corrected to the implementation (text-only
   branch, no behaviour change).
   Marker: bn560-core-1. */
(function (global) {
"use strict";
var STEP = 1 / 240, DT_CLAMP = 0.05;
var W = 360, H = 560, PADDLE_Y = 28, BALL_R = 9;
var TIERS = {
  easy:   { gravity: 1500, startSpeed: 330, cap: 520, paddleW: 96 },
  normal: { gravity: 1700, startSpeed: 380, cap: 680, paddleW: 84 },
  hard:   { gravity: 1900, startSpeed: 430, cap: 840, paddleW: 72 }
};
var GLIDE = 620, GOAL = 30;
var RING_R = 20, RING_LIFE_TICKS = 5 * 240;
var BAND = 0.25, REACH = 1.05, CORNER_AT = 0.85, CORNER_RAD = 0.30;
var ENGLISH = 0.08, MIN_VX_SHARE = 0.18, SPEED_GROWTH = 1.02;
var RING_SEED_XOR = 0x9E3779B9;
function lcgNext(state) { return (Math.imul(1664525, state | 0) + 1013904223) >>> 0; }
function makeRng(state) {
  var s = state >>> 0;
  return { next: function () { s = lcgNext(s); return s / 4294967296; }, state: function () { return s >>> 0; } };
}
function bounceLaw(off) {
  var clamped = Math.max(-1, Math.min(1, off));
  var ang = clamped * Math.PI / 3;
  if (Math.abs(clamped) > CORNER_AT) ang += Math.sign(clamped) * ((Math.abs(clamped) - CORNER_AT) / 0.15) * CORNER_RAD;
  var zone = Math.abs(off) <= BAND ? "band" : Math.abs(off) <= 1.05 ? "hit" : "miss";
  return { clamped: clamped, angleRad: ang, angleDeg: Math.round(ang * 57.29577951308232 * 1000) / 1000, zone: zone };
}
function newBallWith(rng, tier) {
  var spec = TIERS[tier];
  var ang = -0.4 + rng.next() * 0.8;
  return { x: W / 2, y: H * 0.35, vx: Math.sin(ang) * spec.startSpeed, vy: Math.cos(ang) * spec.startSpeed * 0.4, bounces: 0, streak: 0, bestStreak: 0, rings: 0, over: false };
}
function createRun(seed, tier) {
  tier = TIERS[tier] ? tier : "normal";
  var rng = makeRng(seed >>> 0), ringRng = makeRng((seed >>> 0) ^ RING_SEED_XOR);
  var st = { seed: seed >>> 0, tier: tier, ticks: 0, acc: 0, ball: newBallWith(rng, tier), paddleX: W / 2,
    ring: null, ringAgeTicks: 0, ringTimerTicks: Math.round(3.2 * 240), chain: 0, bestChain: 0,
    ringCount: 0, ringPts: 0, goalFired: false, finished: false, result: null,
    rng: rng, ringRng: ringRng, events: [] };
  return st;
}
function spawnRing(st) {
  var spec = TIERS[st.tier], ball = st.ball, rng = st.rng;
  function rr(a, b) { return a + rng.next() * (b - a); }
  for (var attempt = 0; attempt < 60; attempt++) {
    var t = rr(0.3, 1.4);
    var px = ball.x + ball.vx * t;
    var py = ball.y + ball.vy * t + 0.5 * spec.gravity * t * t;
    var jx = px + rr(-46, 46), jy = py + rr(-30, 30);
    if (jx > 34 && jx < W - 34 && jy > 40 && jy < H - PADDLE_Y - 40) return { x: jx, y: jy, r: RING_R, born: 0 };
  }
  return null;
}
function predictLanding(st) {
  if (!st || !st.ball || st.ball.vy === 0) return null;
  var spec = TIERS[st.tier];
  var x = st.ball.x, y = st.ball.y, vx = st.ball.vx, vy = st.ball.vy;
  var paddleTop = H - PADDLE_Y, dt = 1 / 120;
  for (var i = 0; i < 120 * 3; i++) {
    vy += spec.gravity * dt; x += vx * dt; y += vy * dt;
    if (x < BALL_R) { x = BALL_R; vx = Math.abs(vx); }
    if (x > W - BALL_R) { x = W - BALL_R; vx = -Math.abs(vx); }
    if (vy > 0 && y >= paddleTop - BALL_R) return x;
    if (y > H) return null;
  }
  return null;
}
function ringBaseValue(tier) { return tier === "hard" ? 10 : 5; }
/* One fixed 1/240 s tick. paddleX is the paddle centre for this tick.
   Returns the events fired on this tick (also appended to st.events). */
function stepRun(st, paddleX) {
  var out = [];
  if (!st || st.finished || !st.ball || st.ball.over) return out;
  var ball = st.ball, spec = TIERS[st.tier], rng = st.rng;
  st.ticks++;
  st.paddleX = paddleX;
  var paddle = { x: paddleX, w: spec.paddleW };
  ball.vy += spec.gravity * STEP;
  ball.x += ball.vx * STEP;
  ball.y += ball.vy * STEP;
  function emit(e) { st.events.push(e); out.push(e); }
  if (ball.x < BALL_R) { ball.x = BALL_R; ball.vx = Math.abs(ball.vx); emit({ type: "wall", tick: st.ticks }); }
  else if (ball.x > W - BALL_R) { ball.x = W - BALL_R; ball.vx = -Math.abs(ball.vx); emit({ type: "wall", tick: st.ticks }); }
  var paddleTop = H - PADDLE_Y;
  if (ball.vy > 0 && ball.y + BALL_R >= paddleTop && ball.y - BALL_R < paddleTop + 14) {
    var off = (ball.x - paddle.x) / (paddle.w / 2);
    if (Math.abs(off) <= REACH) {
      var law = bounceLaw(off);
      var speed = Math.min(spec.cap, Math.hypot(ball.vx, ball.vy) * SPEED_GROWTH);
      ball.vx = Math.sin(law.angleRad) * speed + ball.vx * ENGLISH;
      ball.vx += (rng.next() - 0.5) * 0.042 * speed;
      var rem = Math.sqrt(Math.max(0, speed * speed - ball.vx * ball.vx));
      ball.vy = -rem;
      var minVx = speed * MIN_VX_SHARE;
      if (Math.abs(ball.vx) < minVx) {
        var sgn = law.clamped !== 0 ? Math.sign(law.clamped) : (ball.vx !== 0 ? Math.sign(ball.vx) : (rng.next() < 0.5 ? -1 : 1));
        ball.vx = sgn * minVx;
        ball.vy = -Math.sqrt(Math.max(0, speed * speed - ball.vx * ball.vx));
      }
      ball.y = paddleTop - BALL_R;
      ball.bounces++;
      if (Math.abs(off) <= BAND) { ball.streak++; if (ball.streak > ball.bestStreak) ball.bestStreak = ball.streak; } else ball.streak = 0;
      if (st.chain > st.bestChain) st.bestChain = st.chain;
      st.chain = 0;
      emit({ type: "paddle", tick: st.ticks, off: Math.round(off * 1000) / 1000, zone: law.zone, angleDeg: law.angleDeg, speedAfter: Math.round(Math.hypot(ball.vx, ball.vy) * 1000) / 1000, streak: ball.streak });
      if (ball.bounces >= GOAL && !st.goalFired) { st.goalFired = true; emit({ type: "goal", tick: st.ticks, bounces: GOAL }); }
    }
  }
  if (!st.finished && ball.y - BALL_R > H) {
    ball.over = true; st.finished = true; st.result = "floor";
    emit({ type: "floor", tick: st.ticks, bounces: ball.bounces, score: ball.bounces + st.ringPts });
    return out;
  }
  /* rings: pass check, ageing, spawn timing (ring channel) */
  if (st.ring) {
    var dx = ball.x - st.ring.x, dy = ball.y - st.ring.y;
    if (dx * dx + dy * dy < st.ring.r * st.ring.r) {
      st.chain++; if (st.chain > st.bestChain) st.bestChain = st.chain;
      st.ringCount++; ball.rings = st.ringCount;
      var val = ringBaseValue(st.tier);
      st.ringPts += val;
      emit({ type: "ring", tick: st.ticks, value: val, chain: st.chain });
      st.ring = null;
      st.ringTimerTicks = Math.round((4.5 + st.ringRng.next() * 2.5) * 240);
    } else {
      st.ringAgeTicks++; st.ring.born += STEP;
      if (st.ringAgeTicks > RING_LIFE_TICKS) { st.ring = null; st.ringTimerTicks = Math.round((3 + st.ringRng.next() * 2) * 240); }
    }
  } else {
    st.ringTimerTicks--;
    if (st.ringTimerTicks <= 0) {
      st.ring = spawnRing(st);
      st.ringAgeTicks = 0;
      if (!st.ring) st.ringTimerTicks = Math.round(1.2 * 240);
    }
  }
  return out;
}
function advanceRun(st, dt, paddleFn) {
  if (!st || st.finished) return 0;
  var d = Math.max(0, Math.min(DT_CLAMP, dt || 0));
  st.acc += d;
  var n = 0;
  while (st.acc >= STEP && !st.finished) {
    st.acc -= STEP;
    var px = typeof paddleFn === "function" ? paddleFn(st) : st.paddleX;
    stepRun(st, px);
    n++;
    if (n > 240) break;
  }
  return n;
}
function summarize(events) {
  var out = { bounces: 0, rings: 0, ringPts: 0, score: 0, bestStreak: 0, bestChain: 0, goal: false, floor: false };
  var chain = 0, streak = 0;
  (events || []).forEach(function (e) {
    if (e.type === "paddle") { out.bounces++; if (chain > out.bestChain) out.bestChain = chain; chain = 0; streak = e.streak || 0; if (streak > out.bestStreak) out.bestStreak = streak; }
    else if (e.type === "ring") { out.rings++; out.ringPts += e.value || 0; chain++; if (chain > out.bestChain) out.bestChain = chain; }
    else if (e.type === "goal") out.goal = true;
    else if (e.type === "floor") out.floor = true;
  });
  if (chain > out.bestChain) out.bestChain = chain;
  out.score = out.bounces + out.ringPts;
  return out;
}
function replay(seed, tier, paddleFn) {
  var st = createRun(seed, tier);
  var guard = 0;
  while (!st.finished && guard < 240 * 600) { stepRun(st, paddleFn ? paddleFn(st) : st.ball.x); guard++; }
  var sm = summarize(st.events);
  return { seed: st.seed, tier: st.tier, ticks: st.ticks, finished: st.finished, result: st.result, bounces: sm.bounces, rings: sm.rings, ringPts: sm.ringPts, score: sm.score, bestStreak: sm.bestStreak, bestChain: sm.bestChain, events: st.events };
}
function snapshot(st) {
  return { seed: st.seed, tier: st.tier, ticks: st.ticks,
    ball: { x: st.ball.x, y: st.ball.y, vx: st.ball.vx, vy: st.ball.vy, bounces: st.ball.bounces, streak: st.ball.streak, bestStreak: st.ball.bestStreak, rings: st.ball.rings, over: st.ball.over },
    paddleX: st.paddleX, ring: st.ring ? { x: st.ring.x, y: st.ring.y, r: st.ring.r, born: st.ring.born } : null,
    ringAgeTicks: st.ringAgeTicks, ringTimerTicks: st.ringTimerTicks, chain: st.chain, bestChain: st.bestChain,
    ringCount: st.ringCount, ringPts: st.ringPts, goalFired: st.goalFired, rngState: st.rng.state(), ringRngState: st.ringRng.state() };
}
function restoreRun(snap) {
  if (!snap || !snap.ball) return null;
  var st = createRun(snap.seed, snap.tier);
  st.ticks = snap.ticks | 0; st.ball = { x: snap.ball.x, y: snap.ball.y, vx: snap.ball.vx, vy: snap.ball.vy, bounces: snap.ball.bounces | 0, streak: snap.ball.streak | 0, bestStreak: snap.ball.bestStreak | 0, rings: snap.ball.rings | 0, over: !!snap.ball.over };
  st.paddleX = snap.paddleX; st.ring = snap.ring || null; st.ringAgeTicks = snap.ringAgeTicks | 0; st.ringTimerTicks = snap.ringTimerTicks | 0;
  st.chain = snap.chain | 0; st.bestChain = snap.bestChain | 0; st.ringCount = snap.ringCount | 0; st.ringPts = snap.ringPts | 0; st.goalFired = !!snap.goalFired;
  st.rng = makeRng(snap.rngState >>> 0); st.ringRng = makeRng(snap.ringRngState >>> 0);
  st.events = [];
  return st;
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var e = createRun(410, "easy"), n = createRun(410, "normal"), h = createRun(410, "hard");
  ck("fixed vectors seed 410 launch", Math.abs(e.ball.vx + 27.697) < 0.01 && Math.abs(e.ball.vy - 131.534) < 0.01 && Math.abs(n.ball.vx + 31.893) < 0.01 && Math.abs(n.ball.vy - 151.464) < 0.01 && Math.abs(h.ball.vx + 36.090) < 0.01 && Math.abs(h.ball.vy - 171.393) < 0.01 && e.ball.x === 180 && Math.abs(e.ball.y - 196) < 0.001);
  var probe = createRun(410, "normal"); probe.ball.x = 180; probe.ball.y = 200; probe.ball.vx = 100; probe.ball.vy = -200;
  var ring = spawnRing(probe);
  ck("fixed vector spawnRing (tier gravity)", !!ring && Math.abs(ring.x - 200.353) < 0.01 && Math.abs(ring.y - 355.244) < 0.01 && ring.r === 20);
  var r1 = replay(777, "normal", function (st) { return st.ball.x; }), r2 = replay(777, "normal", function (st) { return st.ball.x; });
  ck("determinism replay identical", JSON.stringify(r1.events) === JSON.stringify(r2.events) && r1.ticks === r2.ticks);
  function ticksAt(hz) { var s = createRun(99, "normal"); var total = 0; for (var i = 0; i < hz * 2; i++) total += advanceRun(s, 1 / hz, function (st) { return st.ball.x; }); return total; }
  ck("frame-rate independence 30/60/120Hz", ticksAt(30) === 480 && ticksAt(60) === 480 && ticksAt(120) === 480);
  var capOk = true, minOk = true;
  var s2 = createRun(410, "normal");
  for (var i = 0; i < 240 * 120 && !s2.finished; i++) { var evs = stepRun(s2, s2.ball.x); for (var j = 0; j < evs.length; j++) if (evs[j].type === "paddle") { if (evs[j].speedAfter > TIERS.normal.cap + 0.001) capOk = false; var sp = Math.hypot(s2.ball.vx, s2.ball.vy); if (Math.abs(s2.ball.vx) < sp * MIN_VX_SHARE - 0.001) minOk = false; } }
  ck("speed cap invariant", capOk);
  ck("minimum horizontal share invariant", minOk);
  ck("score accounting conserved", summarize(r1.events).score === r1.score && summarize(r1.events).bounces === r1.bounces);
  var away = replay(31, "easy", function () { return 0; });
  ck("unreachable paddle always floors", away.finished && away.result === "floor");
  var chan = createRun(410, "normal"); var ringState0 = chan.ringRng.state(); spawnRing(chan); ck("timing channel separated (spawn leaves it unmoved)", chan.ringRng.state() === ringState0);
  var snap = snapshot(r1 && createRun(55, "hard")); var rest = restoreRun(JSON.parse(JSON.stringify(snap)));
  ck("snapshot/restore round trip", !!rest && rest.ball.vx === snap.ball.vx && rest.rng.state() === snap.rngState && rest.ringRng.state() === snap.ringRngState);
  var law = bounceLaw(0); ck("bounceLaw centre band", law.zone === "band" && law.angleDeg === 0 && Math.abs(bounceLaw(1).angleDeg - 77.189) < 0.01 && Math.abs(bounceLaw(0.5).angleDeg - 30) < 0.001);
  var pl = createRun(410, "normal"); ck("predictLanding consumes no rng", (function () { var a = pl.rng.state(), b = pl.ringRng.state(); predictLanding(pl); return pl.rng.state() === a && pl.ringRng.state() === b; })());
  var t0 = Date.now(); for (var k = 0; k < 1000; k++) createRun(k, "normal"); var genMs = Date.now() - t0;
  var s3 = createRun(1, "normal"); t0 = Date.now(); for (var m = 0; m < 1000; m++) stepRun(s3, 180); var stepMs = Date.now() - t0;
  ck("performance budget (1000 launches + 1000 steps)", genMs < 2000 && stepMs < 2000);
  ck("tables frozen", TIERS.easy.gravity === 1500 && TIERS.normal.gravity === 1700 && TIERS.hard.gravity === 1900 && TIERS.hard.cap === 840 && STEP === 1 / 240 && GOAL === 30);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks, perf: { gen1000Ms: genMs, step1000Ms: stepMs } };
}
var api = { marker: "bn560-core-1", STEP: STEP, DT_CLAMP: DT_CLAMP, W: W, H: H, PADDLE_Y: PADDLE_Y, BALL_R: BALL_R, TIERS: TIERS, GLIDE: GLIDE, GOAL: GOAL, RING_R: RING_R, BAND: BAND,
  lcgNext: lcgNext, makeRng: makeRng, bounceLaw: bounceLaw, createRun: createRun, spawnRing: spawnRing, predictLanding: predictLanding, stepRun: stepRun, advanceRun: advanceRun,
  summarize: summarize, replay: replay, snapshot: snapshot, restoreRun: restoreRun, ringBaseValue: ringBaseValue, selfTest: selfTest };
global.PatapinCoreV2 = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
