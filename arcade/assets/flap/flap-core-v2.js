/* ===== FlapCoreV2 (BN-551) =====
   Pure logic core for Flappy, rebuilt from the BN-551 spec
   (flap-03-rebuild-spec.md). No DOM, no real clock, no ambient
   randomness: physics runs on a fixed step and the pipe course
   is a pure function of its seed.
   Frozen (unchanged from the legacy shell): the physics
   constants (GRAV 1500, FLAP_V -442 as an assignment, fall cap
   640, bird R 15 with the 3 px forgiving hit shrink), the field
   (360x480, ground 36, pipe width 62, spacing 196, margin 64),
   the difficulty table (gap 150/124/104, mul 0.8/1/1.22), the
   speed ramp (128 + min(58, score x 1.3)) x mul with its cap at
   score 45, the state machine and settlement (shell-side).
   Changed here, per spec section 4 inventory (frozen 2026-12-04):
   (1) the fixed step is 1/60 s with an accumulator -- the step
   IS the legacy 60 Hz frame, so the measured 60 Hz vectors
   (flap rise 61.48 px, apex 0.300 s, rest fall to ground
   0.517 s) hold exactly, and 30/60/120 Hz displays now produce
   identical runs; the legacy 50 ms clamp stays as the maximum
   physics time one frame may advance;
   (2) the pipe course uses the lab's own LCG and rounding
   formula, so seed 410 / normal still yields the published
   sample 140/154/170/226/186 and the lab (module 174) can
   delegate instead of copying;
   (3) reachability is validated, never clamped: validatePlan
   checks every consecutive pair, crediting the bird the gap
   slack (it may leave one gap at its top edge and enter the
   next at its bottom edge) against a climb simulated with the
   core's own physics (re-flap the moment vy reaches 0) and a
   free-fall descent, both at the difficulty's top speed;
   (4) every pass and death is an event (a death keeps its
   cause: pipe-top / pipe-bottom / ground) and summarize() is
   a pure function of the event list;
   (5) run saves may carry seed + diff + nextIdx alongside the
   legacy fields (a save without them restores on the legacy
   path, as before).
   Marker: bn551-core-1. */
(function (global) {
"use strict";
var W = 360, H = 480, GROUND = 36, BIRD_X = 92, BIRD_R = 15, HIT_R = 12;
var GRAV = 1500, FLAP_V = -442, VMAX = 640;
var PIPE_W = 62, PIPE_SPACING = 196, MARGIN = 64;
var STEP_MS = 1000 / 60, DT_CLAMP_MS = 50;
var DIFFS = {
  easy:   { gap: 150, mul: 0.8 },
  normal: { gap: 124, mul: 1 },
  hard:   { gap: 104, mul: 1.22 }
};
function diffOf(diff) { return DIFFS[diff] || DIFFS.normal; }
function gapOf(diff) { return diffOf(diff).gap; }
function mulOf(diff) { return diffOf(diff).mul; }
function round3(x) { return Math.round(x * 1000) / 1000; }
function speedAt(score, diff) {
  var s = (typeof score === "number" && score > 0) ? Math.floor(score) : 0;
  return round3((128 + Math.min(58, s * 1.3)) * mulOf(diff));
}
/* The lab's LCG (module 174 makeRng), adopted verbatim so the
   published seed-410 sample stays the fixed vector. */
function makeRng(seed) {
  var s = (seed >>> 0) || 1;
  return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function topHAt(rng, diff) {
  var gap = gapOf(diff);
  return Math.round(MARGIN + rng() * (H - GROUND - gap - MARGIN * 2));
}
function pipePlan(seed, count, diff) {
  var n = (typeof count === "number" && count > 0) ? Math.min(4096, Math.floor(count)) : 0;
  var rng = makeRng(seed | 0), out = [];
  for (var i = 0; i < n; i++) out.push(topHAt(rng, diff));
  return out;
}
/* One fixed physics substep for a bare bird (no pipes): the
   canonical step the lab's stepPhysics delegates to. flap is
   the legacy assignment vy = FLAP_V before gravity. */
function stepOnce(y, vy, flap) {
  var h = STEP_MS / 1000;
  var v = flap ? FLAP_V : vy;
  v = Math.min(VMAX, v + GRAV * h);
  var ny = y + v * h, ground = false, ceiling = false;
  if (ny + BIRD_R >= H - GROUND) { ny = H - GROUND - BIRD_R; ground = true; }
  if (ny - BIRD_R <= 0) { ny = BIRD_R; v = Math.max(v, 0); ceiling = true; }
  return { y: ny, vy: v, ground: ground, ceiling: ceiling };
}
/* Pure collision query: cause for a bird at y against pipes
   [{x, topH}] under a gap, or null. Same inequalities (and the
   same 3 px shrink) as the legacy shell loop. */
function collideAt(y, pipes, gap) {
  for (var i = 0; i < pipes.length; i++) {
    var p = pipes[i];
    if (BIRD_X + HIT_R > p.x && BIRD_X - HIT_R < p.x + PIPE_W) {
      if (y - HIT_R < p.topH) return "pipe-top";
      if (y + HIT_R > p.topH + gap) return "pipe-bottom";
    }
  }
  return null;
}
function clearanceAt(y, topH, gap) {
  var topClear = (y - HIT_R) - topH;
  var bottomClear = (topH + gap) - (y + HIT_R);
  return round3(Math.min(topClear, bottomClear));
}
/* Capability model for validatePlan: climb by re-flapping the
   moment vy reaches 0 (the best sustained climb a player can
   command without frame-perfect input), descent by free fall,
   both simulated with stepOnce over one pipe interval at the
   difficulty's top (score >= 45) speed. */
function climbCap(intervalSec) {
  var steps = Math.max(1, Math.round(intervalSec * 60));
  var y = H / 2, vy = 0, minY = y;
  for (var i = 0; i < steps; i++) {
    var r = stepOnce(y, vy, vy >= 0);
    y = r.y; vy = r.vy; if (y < minY) minY = y;
    if (r.ground) break;
  }
  return round3(H / 2 - minY);
}
function fallCap(intervalSec) {
  var steps = Math.max(1, Math.round(intervalSec * 60));
  var y = H / 2, vy = 0;
  for (var i = 0; i < steps; i++) {
    var r = stepOnce(y, vy, false);
    y = r.y; vy = r.vy;
    if (r.ground) break;
  }
  return round3(y - H / 2);
}
function validatePlan(plan, diff) {
  var gap = gapOf(diff);
  var intervalSec = PIPE_SPACING / speedAt(45, diff);
  var climb = climbCap(intervalSec), fall = fallCap(intervalSec);
  var slack = gap - HIT_R * 2;
  var maxUp = 0, maxDown = 0, ok = true;
  for (var i = 1; i < plan.length; i++) {
    var jump = (plan[i] + gap / 2) - (plan[i - 1] + gap / 2);
    var need = Math.max(0, Math.abs(jump) - slack);
    if (jump < 0) { if (need > maxUp) maxUp = need; if (need > climb) ok = false; }
    else if (jump > 0) { if (need > maxDown) maxDown = need; if (need > fall) ok = false; }
  }
  return { ok: ok, pairs: Math.max(0, plan.length - 1), intervalMs: round3(intervalSec * 1000),
           climbCap: climb, fallCap: fall, slack: slack, maxNeedUp: round3(maxUp), maxNeedDown: round3(maxDown) };
}
function createRun(seed, diff) {
  var d = DIFFS[diff] ? diff : "normal";
  return {
    seed: seed | 0, diff: d, gap: gapOf(d),
    y: H / 2, vy: 0, score: 0,
    pipes: [], nextIdx: 0, rng: makeRng(seed | 0),
    acc: 0, elapsedMs: 0, over: false, cause: null,
    pendingFlap: false, started: false
  };
}
function queueFlap(st) { if (st && !st.over) st.pendingFlap = true; }
/* Advance a run by one display frame: dtMs is clamped to the
   legacy 50 ms, accumulated, and consumed in fixed 1/60 s
   substeps, so the trajectory depends only on the seed and the
   flap times, never on the display rate. Returns the events
   produced by this frame (pass / death). After death the run
   is inert: further calls change nothing and emit nothing. */
function stepFrame(st, dtMs) {
  var events = [];
  if (!st || st.over) return events;
  var dt = (typeof dtMs === "number" && dtMs > 0) ? Math.min(DT_CLAMP_MS, dtMs) : 0;
  st.acc += dt;
  var h = STEP_MS / 1000;
  while (st.acc >= STEP_MS - 1e-9) {
    st.acc = Math.max(0, st.acc - STEP_MS);
    st.elapsedMs += STEP_MS;
    var flap = st.pendingFlap; st.pendingFlap = false;
    var r = stepOnce(st.y, st.vy, flap);
    st.y = r.y; st.vy = r.vy;
    var speed = speedAt(st.score, st.diff);
    if (!st.pipes.length || st.pipes[st.pipes.length - 1].x < W - PIPE_SPACING) {
      st.pipes.push({ x: W + 12, topH: topHAt(st.rng, st.diff), counted: false, idx: st.nextIdx });
      st.nextIdx++;
    }
    var died = null;
    for (var i = st.pipes.length - 1; i >= 0; i--) {
      var p = st.pipes[i];
      p.x -= speed * h;
      if (!p.counted && p.x + PIPE_W < BIRD_X - BIRD_R) {
        p.counted = true; st.score++;
        events.push({ type: "pass", pipeIdx: p.idx, score: st.score, clearance: clearanceAt(st.y, p.topH, st.gap), t: round3(st.elapsedMs) });
      }
      if (p.x < -PIPE_W - 10) { st.pipes.splice(i, 1); continue; }
      var cause = collideAt(st.y, [p], st.gap);
      if (cause) { died = { cause: cause, pipe: p }; break; }
    }
    if (!died && r.ground) died = { cause: "ground", pipe: null };
    if (died) {
      st.over = true; st.cause = died.cause;
      events.push({ type: "death", cause: died.cause, pipeIdx: died.pipe ? died.pipe.idx : -1,
                    topH: died.pipe ? died.pipe.topH : null, gap: st.gap, y: round3(st.y), score: st.score, t: round3(st.elapsedMs) });
      break;
    }
  }
  return events;
}
function summarize(events) {
  var passes = 0, deaths = 0, byCause = { "pipe-top": 0, "pipe-bottom": 0, ground: 0 };
  var minClearance = null, lastDeath = null;
  (events || []).forEach(function (e) {
    if (!e) return;
    if (e.type === "pass") { passes++; if (typeof e.clearance === "number" && (minClearance === null || e.clearance < minClearance)) minClearance = e.clearance; }
    else if (e.type === "death") { deaths++; if (byCause[e.cause] !== undefined) byCause[e.cause]++; lastDeath = { cause: e.cause, pipeIdx: e.pipeIdx, score: e.score }; }
  });
  return { passes: passes, deaths: deaths, byCause: byCause, minClearance: minClearance, lastDeath: lastDeath };
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, pass: !!cond }); }
  /* Fixed vectors: the legacy 60 Hz measurements, now exact. */
  var y = H / 2, vy = FLAP_V, minY = y, apexSteps = 0;
  for (var i = 0; i < 120; i++) { var r0 = stepOnce(y, vy, false); y = r0.y; vy = r0.vy; if (y < minY) minY = y; if (vy >= 0) { apexSteps = i + 1; break; } }
  ck("flap rise 61.48px, apex 0.300s at the fixed step", Math.abs((H / 2 - minY) - 61.48) < 0.05 && Math.abs(apexSteps * STEP_MS / 1000 - 0.3) < 0.001);
  var fy = H / 2, fvy = 0, fallSteps = 0;
  for (var j = 0; j < 240; j++) { var rf = stepOnce(fy, fvy, false); fy = rf.y; fvy = rf.vy; fallSteps++; if (rf.ground) break; }
  ck("rest fall to ground 0.517s", Math.abs(fallSteps * STEP_MS / 1000 - 0.517) < 0.02);
  ck("speed table score0 102.4/128/156.16, score45 cap 148.8/186/226.92",
    speedAt(0, "easy") === 102.4 && speedAt(0, "normal") === 128 && speedAt(0, "hard") === 156.16 &&
    speedAt(45, "easy") === 148.8 && speedAt(45, "normal") === 186 && speedAt(45, "hard") === 226.92 &&
    speedAt(100, "normal") === 186);
  ck("pipePlan seed410 normal = lab sample 140/154/170/226/186",
    JSON.stringify(pipePlan(410, 5, "normal")) === JSON.stringify([140, 154, 170, 226, 186]));
  ck("pipePlan deterministic + ranges per difficulty",
    JSON.stringify(pipePlan(7, 64, "hard")) === JSON.stringify(pipePlan(7, 64, "hard")) &&
    pipePlan(7, 64, "easy").every(function (t) { return t >= 64 && t <= 64 + 166; }) &&
    pipePlan(7, 64, "hard").every(function (t) { return t >= 64 && t <= 64 + 212; }));
  var allValid = true, worst = null;
  ["easy", "normal", "hard"].forEach(function (d) {
    for (var s = 1; s <= 60; s++) {
      var v = validatePlan(pipePlan(s * 977 + 13, 256, d), d);
      if (!v.ok) allValid = false;
      if (!worst || v.maxNeedUp > worst.maxNeedUp) worst = v;
    }
  });
  ck("validatePlan: 180 plans x 256 pipes, every pair reachable", allValid);
  /* Determinism + frame-rate independence: the same flap
     schedule (by simulation time) driven in 1/2/4-substep
     frames lands on the identical final state. */
  function drive(mults) {
    var st = createRun(551, "normal"), evts = [], fi = 0, lastQueued = -1;
    while (st.elapsedMs < 3600 * STEP_MS && !st.over) {
      var stepsDone = Math.round(st.elapsedMs / STEP_MS);
      if (stepsDone % 36 === 0 && stepsDone !== lastQueued) { queueFlap(st); lastQueued = stepsDone; }
      var ev = stepFrame(st, mults[fi++ % mults.length] * STEP_MS);
      evts = evts.concat(ev);
    }
    return { y: round3(st.y), vy: round3(st.vy), score: st.score, over: st.over, cause: st.cause, evts: evts.length, t: round3(st.elapsedMs) };
  }
  var d1 = drive([1]), d2 = drive([2]), d3 = drive([0.5, 0.5]), d4 = drive([3]);
  ck("same seed + flap schedule identical at 20/30/60/120Hz framing",
    JSON.stringify(d1) === JSON.stringify(d2) && JSON.stringify(d2) === JSON.stringify(d3) && JSON.stringify(d3) === JSON.stringify(d4));
  /* Pass idempotence + death singularity + post-death inertia. */
  var st2 = createRun(410, "normal"), evAll = [], guard = 0;
  while (!st2.over && st2.score < 20 && guard++ < 60 * 60) {
    /* autopilot: while falling and below the next gap centre,
       flap -- the rise (61.5 px) stays inside every gap band */
    var nxt = null;
    for (var q = 0; q < st2.pipes.length; q++) if (st2.pipes[q].x + PIPE_W >= BIRD_X - BIRD_R) { nxt = st2.pipes[q]; break; }
    if (nxt && st2.vy > 0 && st2.y > nxt.topH + st2.gap / 2 + 25) queueFlap(st2);
    evAll = evAll.concat(stepFrame(st2, STEP_MS));
  }
  /* then hands off: the run must end on its own */
  guard = 0;
  while (!st2.over && guard++ < 60 * 10) evAll = evAll.concat(stepFrame(st2, STEP_MS));
  var passCount = evAll.filter(function (e) { return e.type === "pass"; }).length;
  var deathCount = evAll.filter(function (e) { return e.type === "death"; }).length;
  ck("autopilot run: passes counted once each (score == pass events), exactly one death",
    st2.over && passCount === st2.score && passCount >= 3 && deathCount === 1);
  var frozenY = st2.y, frozenScore = st2.score;
  var after = stepFrame(st2, STEP_MS);
  ck("post-death stepFrame is inert", after.length === 0 && st2.y === frozenY && st2.score === frozenScore);
  ck("ceiling never kills", (function () { var s3 = createRun(1, "normal"); for (var k = 0; k < 600 && !s3.over; k++) { queueFlap(s3); stepFrame(s3, STEP_MS); if (s3.pipes.length) break; } return !s3.over && s3.y >= BIRD_R; })());
  var sm = summarize(evAll);
  ck("summarize counts passes/deaths and keeps the death cause",
    sm.passes === passCount && sm.deaths === 1 && sm.lastDeath && sm.lastDeath.cause === st2.cause && typeof sm.minClearance === "number");
  ck("collideAt classifies pipe-top / pipe-bottom / clear",
    collideAt(100, [{ x: 80, topH: 140 }], 124) === "pipe-top" &&
    collideAt(300, [{ x: 80, topH: 140 }], 124) === "pipe-bottom" &&
    collideAt(200, [{ x: 80, topH: 140 }], 124) === null &&
    collideAt(200, [{ x: 300, topH: 140 }], 124) === null);
  ck("diff table frozen", DIFFS.easy.gap === 150 && DIFFS.normal.gap === 124 && DIFFS.hard.gap === 104 &&
    DIFFS.easy.mul === 0.8 && DIFFS.normal.mul === 1 && DIFFS.hard.mul === 1.22 &&
    GRAV === 1500 && FLAP_V === -442 && VMAX === 640 && STEP_MS === 1000 / 60 && DT_CLAMP_MS === 50);
  var t0 = Date.now();
  var big = pipePlan(999, 256, "hard");
  var stp = createRun(999, "hard");
  for (var m = 0; m < 1000; m++) { if (m % 17 === 0) queueFlap(stp); stepFrame(stp, STEP_MS); if (stp.over) { stp = createRun(999 + m, "hard"); } }
  ck("performance: plan(256) + 1000 stepFrames under 1000ms", big.length === 256 && (Date.now() - t0) < 1000);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.FlapCoreV2 = {
  marker: "bn551-core-1",
  W: W, H: H, GROUND: GROUND, BIRD_X: BIRD_X, BIRD_R: BIRD_R, HIT_R: HIT_R,
  GRAV: GRAV, FLAP_V: FLAP_V, VMAX: VMAX, PIPE_W: PIPE_W, PIPE_SPACING: PIPE_SPACING, MARGIN: MARGIN,
  STEP_MS: STEP_MS, DT_CLAMP_MS: DT_CLAMP_MS, DIFFS: DIFFS,
  gapOf: gapOf, mulOf: mulOf, speedAt: speedAt, makeRng: makeRng,
  pipePlan: pipePlan, stepOnce: stepOnce, collideAt: collideAt, clearanceAt: clearanceAt,
  climbCap: climbCap, fallCap: fallCap, validatePlan: validatePlan,
  createRun: createRun, queueFlap: queueFlap, stepFrame: stepFrame,
  summarize: summarize, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
