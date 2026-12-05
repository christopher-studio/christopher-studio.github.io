/* ===== SmashCoreV2 (BN-556) =====
   Pure logic core for Smash Down, rebuilt from the BN-556 spec
   (smashdown-03-rebuild-spec.md). No DOM, no real clock, no
   ambient randomness: the tower is generated from the run's
   seeded LCG and the timing (rotation / bounce phase / fall /
   scroll) advances on a fixed step, so the same seed + the
   same per-step input column reproduces the same event column.
   Frozen (unchanged from the legacy shell, module 84): TIERS
   (easy 12 floors / danger 0.20, normal 18 / 0.28, hard 25 /
   0.35), FLAME_AT 5, MAX_STEP 1.15 (channel walk x0.8), the
   safe window half-width 0.75..1.05, the filler arcs 0.5..1.1,
   BASE_OMEGA (0.5 / 0.85 / 1.25 rad/s, turbo x1.5), BOUNCE_PERIOD
   (1.0 / 0.92 / 0.84 s, turbo x0.8), the reverse floors (hard,
   i % 7 == 3), fall 0.13 s / scroll 0.18 s, the drag feel
   (dx x 0.045, userVel clamp +-7, decay exp(-2.1 / s)), the
   thunk pitch ladder (140 + min(combo, 12) x 14 Hz), 16 shards,
   the generation by inversion (channel carved first, danger
   scattered outside the window, the leftover sliver folded
   into the last segment -- the BN-191 intentional deviation),
   the flame rule (5 combo lights it, a bounce landing puts it
   out, it pierces ONE danger floor), settlement (clear only:
   smashClear 10 pts x difficulty multiplier, module 26 is the
   canonical table -- the core never pays), the state machine,
   controls, art, the rules text and the public face
   __smashdown.
   Changed here, per spec section 4 inventory (frozen
   2026-12-05):
   (1) the fixed step is 1/60 s with an accumulator -- the step
   IS the legacy 60 Hz frame, so the legacy per-second rates
   become per-step constants verbatim (fall resolves on tick 8
   and scroll on tick 11, exactly as a 60 Hz legacy frame
   count); the legacy 50 ms frame clamp stays as the most
   physics time one frame may advance;
   (2) the core rng is the lab-lineage LCG
   (1664525 / 1013904223), the same judgement as BN-551..555:
   the smashdown lab (module 180) publishes no rng sequence
   (its daily material is an FNV-1a date computation, a
   separate lineage), so the LCG keeps every published lab
   sample (smashSpec) intact while making the tower
   reproducible;
   (3) determinism covers BOTH the tower generation and the
   timing / input column: the same seed + the same per-step
   inputs (userVel impulses and smash ticks) reproduce the
   full event column. Presentation draws (audio noise, the
   16 shards, screen shake, the flame trail) stay outside the
   seed, exactly as the spec allows;
   (4) records flow through core events: break {floor, combo} /
   flamebreak {floor} / bounce / crash {floor, cause} /
   clear {tier, floors}; summarize() is a pure function of the
   event list and rebuilds the results fields. The lab's
   recordRun (module 180) is connected from the shell through
   an idempotent mapping (run id = seed + run counter, the
   event column mapped to the lab's string form); BN-434 /
   BN-319 public faces are untouched. The core never pays;
   (5) a minimal run save is NEW: {seed, tier, turbo, floor,
   combo, flame, rngState} carried alongside nothing legacy
   (there was no legacy run save). On restore the tower is
   regenerated from the seed (deterministic, so it is the
   same tower), floor / combo / flame are re-applied and the
   bounce phase restarts at 0 -- that is the restore
   semantics, stated here and in the STATUS;
   (6) difficulty text agrees with the canonical table as
   shipped: module 26 smashClear is 10 pts with the
   difficulty multiplier, and both the rules screen and
   module 84's noteLine already publish exactly that -- this
   is the no-text-change branch, nothing is edited.
   Marker: bn556-core-1. */
(function (global) {
"use strict";
var STEP = 1 / 60, DT_CLAMP = 0.05, TAU = Math.PI * 2;
var FLAME_AT = 5, MAX_STEP = 1.15, SHARDS = 16;
var TIERS = {
  easy:   { floors: 12, danger: 0.20 },
  normal: { floors: 18, danger: 0.28 },
  hard:   { floors: 25, danger: 0.35 }
};
var BASE_OMEGA = { easy: 0.5, normal: 0.85, hard: 1.25 };
var BOUNCE_PERIOD = { easy: 1.0, normal: 0.92, hard: 0.84 };
var FALL_S = 0.13, SCROLL_S = 0.18;
var FALL_TICKS = 8, SCROLL_TICKS = 11; /* ceil at the 1/60 step, = the 60 Hz legacy frame counts */
function lcgNext(state) { return (Math.imul(1664525, state | 0) + 1013904223) >>> 0; }
function norm(a) { a = a % TAU; return a < 0 ? a + TAU : a; }
function thunkPitch(combo) { return 140 + Math.min(combo, 12) * 14; }
function isReverseFloor(tier, i) { return tier === "hard" && i % 7 === 3; }

function createEngine(seed) {
  var state = seed >>> 0;
  function rng() { state = lcgNext(state); return state / 4294967296; }
  function rr(a, b) { return a + rng() * (b - a); }
  function segAt(floor, angle) {
    var a = norm(angle);
    for (var i = 0; i < floor.segs.length; i++) {
      var s = floor.segs[i];
      if (norm(a - s.start) < s.span) return s;
    }
    return floor.segs[floor.segs.length - 1];
  }
  function genTower(tier) {
    var spec = TIERS[tier];
    if (!spec) return null;
    var channel = [], a = rr(0, TAU);
    for (var f = 0; f < spec.floors; f++) {
      channel.push(a);
      a = norm(a + rr(-MAX_STEP, MAX_STEP) * 0.8);
    }
    var floors = [];
    for (var i = 0; i < spec.floors; i++) {
      var halfWin = rr(0.75, 1.05);
      var winStart = norm(channel[i] - halfWin), winSpan = halfWin * 2;
      var segs = [{ start: winStart, span: winSpan, kind: "safe" }];
      var cursor = norm(winStart + winSpan);
      var remaining = TAU - winSpan;
      while (remaining > 0.05) {
        var span = Math.min(remaining, rr(0.5, 1.1));
        var kind = rng() < spec.danger ? "danger" : "safe";
        segs.push({ start: cursor, span: span, kind: kind });
        cursor = norm(cursor + span);
        remaining -= span;
      }
      if (remaining > 0) segs[segs.length - 1].span += remaining;
      floors.push({ segs: segs });
    }
    return { tier: tier, floors: floors, channel: channel, maxStep: MAX_STEP };
  }
  function verifyChannel(tower) {
    for (var i = 0; i < tower.floors.length; i++) {
      if (segAt(tower.floors[i], tower.channel[i]).kind !== "safe") return false;
      if (i > 0) {
        var dd = Math.abs(norm(tower.channel[i] - tower.channel[i - 1] + Math.PI) - Math.PI);
        if (dd > tower.maxStep) return false;
      }
    }
    return true;
  }
  function newRun(tower) {
    return { tower: tower, floor: 0, rotation: 0, combo: 0, flame: false, over: false, cleared: false, smashed: 0 };
  }
  function contactAngle(run) { return norm(-run.rotation); }
  function bounce(run) { if (run.over) return; run.combo = 0; run.flame = false; }
  function advance(run) { run.floor++; if (run.floor >= run.tower.floors.length) { run.cleared = true; run.over = true; } }
  function smash(run) {
    if (run.over) return "over";
    var floor = run.tower.floors[run.floor];
    var seg = segAt(floor, contactAngle(run));
    if (seg.kind === "danger") {
      if (run.flame) { run.flame = false; run.combo = 0; run.smashed++; advance(run); return "flamebreak"; }
      run.over = true;
      return "crash";
    }
    run.combo++; run.smashed++;
    if (run.combo >= FLAME_AT) run.flame = true;
    advance(run);
    return "break";
  }
  return {
    TAU: TAU, FLAME_AT: FLAME_AT, MAX_STEP: MAX_STEP, TIERS: TIERS, norm: norm,
    segAt: segAt, genTower: genTower, verifyChannel: verifyChannel, newRun: newRun,
    contactAngle: contactAngle, bounce: bounce, smash: smash,
    seed: seed >>> 0,
    rngState: function () { return state >>> 0; }
  };
}
function createTower(seed, tier) {
  var e = createEngine(seed);
  var tower = e.genTower(tier);
  return { tower: tower, rngState: e.rngState(), engine: e };
}
/* Fixed-step timing. st = {angle, userVel, bouncePhase, acc,
   ticks}; stepTiming advances exactly one 1/60 s step and
   reports whether the bounce phase wrapped on this step. */
function newTiming() { return { angle: 0, userVel: 0, bouncePhase: 0, acc: 0, ticks: 0 }; }
function stepRotation(st, tier, turbo, reverse) {
  var omega = (BASE_OMEGA[tier] || 0.85) * (turbo ? 1.5 : 1);
  if (reverse) omega = -omega;
  st.angle = norm(st.angle + (omega + st.userVel) * STEP);
  st.userVel *= Math.exp(-STEP * 2.1);
}
function stepTiming(st, tier, turbo, reverse) {
  stepRotation(st, tier, turbo, reverse);
  var period = (BOUNCE_PERIOD[tier] || 0.92) * (turbo ? 0.8 : 1);
  st.bouncePhase += STEP / period;
  var wrapped = false;
  if (st.bouncePhase >= 1) { st.bouncePhase -= 1; wrapped = true; }
  st.ticks++;
  return wrapped;
}
function advanceTiming(st, dt, tier, turbo, reverse, onWrap) {
  st.acc += Math.min(Math.max(dt || 0, 0), DT_CLAMP);
  var n = 0;
  while (st.acc >= STEP) {
    st.acc -= STEP;
    if (stepTiming(st, tier, turbo, reverse) && onWrap) onWrap();
    n++;
  }
  return n;
}
/* A deterministic headless replay: same seed + same input
   column (per-step {vel, smash}) -> same event column. */
function replay(seed, tier, inputs) {
  var e = createEngine(seed);
  var tower = e.genTower(tier);
  var run = e.newRun(tower);
  var st = newTiming();
  var events = [];
  for (var i = 0; i < inputs.length && !run.over; i++) {
    var inp = inputs[i] || {};
    if (typeof inp.vel === "number") { st.userVel += inp.vel; if (st.userVel > 7) st.userVel = 7; if (st.userVel < -7) st.userVel = -7; }
    var wrapped = stepTiming(st, tier, false, isReverseFloor(tier, run.floor));
    if (wrapped && !run.over) { e.bounce(run); events.push({ type: "bounce" }); }
    if (inp.smash) {
      run.rotation = st.angle;
      var res = e.smash(run);
      if (res === "break") events.push({ type: "break", floor: run.floor - 1, combo: run.combo });
      else if (res === "flamebreak") events.push({ type: "flamebreak", floor: run.floor - 1 });
      else if (res === "crash") events.push({ type: "crash", floor: run.floor, cause: "danger" });
      if (run.cleared) events.push({ type: "clear", tier: tier, floors: tower.floors.length });
    }
  }
  return { events: events, floor: run.floor, combo: run.combo, flame: run.flame, smashed: run.smashed, over: run.over, cleared: run.cleared, angle: st.angle, ticks: st.ticks, rngState: e.rngState() };
}
function summarize(events) {
  var out = { reached: 0, maxCombo: 0, smashed: 0, flamebreaks: 0, bounces: 0, cleared: false, crashed: false };
  (events || []).forEach(function (ev) {
    if (!ev) return;
    if (ev.type === "break") { out.smashed++; if (typeof ev.floor === "number" && ev.floor + 1 > out.reached) out.reached = ev.floor + 1; if (typeof ev.combo === "number" && ev.combo > out.maxCombo) out.maxCombo = ev.combo; }
    else if (ev.type === "flamebreak") { out.smashed++; out.flamebreaks++; if (typeof ev.floor === "number" && ev.floor + 1 > out.reached) out.reached = ev.floor + 1; }
    else if (ev.type === "bounce") out.bounces++;
    else if (ev.type === "crash") out.crashed = true;
    else if (ev.type === "clear") { out.cleared = true; if (typeof ev.floors === "number") out.reached = ev.floors; }
  });
  return out;
}
function dangerRate(tier, samples) {
  var tot = 0, dan = 0;
  for (var s = 0; s < (samples || 200); s++) {
    var t = createTower(1000 + s * 7919, tier).tower;
    /* the danger draw applies to the filler arcs outside the
       carved safe window (segs[0]); the rate is measured over
       those arcs, arc-length weighted */
    t.floors.forEach(function (f) { f.segs.slice(1).forEach(function (sg) { tot += sg.span; if (sg.kind === "danger") dan += sg.span; }); });
  }
  return tot ? dan / tot : 0;
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  t("tables frozen", TIERS.easy.floors === 12 && TIERS.easy.danger === 0.20 && TIERS.normal.floors === 18 && TIERS.normal.danger === 0.28 && TIERS.hard.floors === 25 && TIERS.hard.danger === 0.35 && FLAME_AT === 5 && MAX_STEP === 1.15 && SHARDS === 16 && BASE_OMEGA.hard === 1.25 && BOUNCE_PERIOD.easy === 1.0);
  t("step + clamp", STEP === 1 / 60 && DT_CLAMP === 0.05 && FALL_TICKS === 8 && SCROLL_TICKS === 11);
  var a = createTower(410, "normal"), b = createTower(410, "normal"), c = createTower(411, "normal");
  t("seeded tower deterministic", JSON.stringify(a.tower) === JSON.stringify(b.tower) && a.rngState === b.rngState);
  t("different seed differs", JSON.stringify(a.tower) !== JSON.stringify(c.tower));
  t("channel verified + tiles the circle", a.tower.floors.every(function (f) { var s = 0; f.segs.forEach(function (sg) { s += sg.span; }); return Math.abs(s - TAU) < 1e-9; }) && createEngine(410).verifyChannel(a.tower));
  var allOk = true;
  for (var s2 = 0; s2 < 60; s2++) { var e2 = createEngine(s2 * 131 + 7); var tw = e2.genTower(["easy", "normal", "hard"][s2 % 3]); if (!e2.verifyChannel(tw)) allOk = false; }
  t("verifyChannel holds over 60 seeded towers", allOk);
  var inputs = [];
  for (var i = 0; i < 40; i++) inputs.push({ vel: i % 5 === 0 ? 1.2 : 0, smash: i % 3 === 0 });
  var r1 = replay(777, "normal", inputs), r2 = replay(777, "normal", inputs);
  t("replay deterministic (seed + input column)", JSON.stringify(r1) === JSON.stringify(r2));
  /* frame-split independence: advancing 1 s in 20/30/60/120 Hz
     slices lands on the same timing state */
  function adv(hz) { var st = newTiming(); var per = 1 / hz; for (var q = 0; q < hz; q++) advanceTiming(st, per, "normal", false, false, null); return st; }
  var s20 = adv(20), s60 = adv(60), s120 = adv(120);
  t("timing frame-split invariant", s20.ticks === 60 && s60.ticks === 60 && s120.ticks === 60 && Math.abs(s20.angle - s60.angle) < 1e-9 && Math.abs(s120.angle - s60.angle) < 1e-9);
  /* flame: 5 breaks light it, one danger pierce spends it */
  var fe = createEngine(99); var ft = fe.genTower("easy"); var fr = fe.newRun(ft);
  var flameOk = true;
  for (var f3 = 0; f3 < 5; f3++) { fr.rotation = -ft.channel[fr.floor]; if (fe.smash(fr) !== "break") flameOk = false; }
  if (!fr.flame) flameOk = false;
  var dfl = ft.floors[fr.floor]; var dseg = null;
  for (var j = 0; j < dfl.segs.length; j++) if (dfl.segs[j].kind === "danger") dseg = dfl.segs[j];
  if (dseg) { fr.rotation = -norm(dseg.start + dseg.span / 2); if (fe.smash(fr) !== "flamebreak" || fr.flame) flameOk = false; }
  t("flame lights at 5 and is spent by one pierce", flameOk);
  t("thunk ladder", thunkPitch(0) === 140 && thunkPitch(1) === 154 && thunkPitch(12) === 308 && thunkPitch(30) === 308);
  var sm = summarize([{ type: "break", floor: 0, combo: 1 }, { type: "break", floor: 1, combo: 2 }, { type: "flamebreak", floor: 2 }, { type: "bounce" }, { type: "crash", floor: 3, cause: "danger" }]);
  t("summarize rebuilds the results", sm.smashed === 3 && sm.reached === 3 && sm.maxCombo === 2 && sm.flamebreaks === 1 && sm.bounces === 1 && sm.crashed && !sm.cleared);
  var dr = dangerRate("normal", 120);
  t("danger rate near the tier table (arc-length weighted)", Math.abs(dr - 0.28) < 0.05);
  /* termination: always smashing at the channel angle clears */
  var te = createEngine(2024); var tt = te.genTower("easy"); var tr = te.newRun(tt); var guard = 0;
  while (!tr.over && guard++ < 100) { tr.rotation = -tt.channel[tr.floor]; te.smash(tr); }
  t("finite play terminates (channel play clears)", tr.cleared && guard <= 12);
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
var api = {
  marker: "bn556-core-1", STEP: STEP, DT_CLAMP: DT_CLAMP, TAU: TAU,
  FLAME_AT: FLAME_AT, MAX_STEP: MAX_STEP, SHARDS: SHARDS, TIERS: TIERS,
  BASE_OMEGA: BASE_OMEGA, BOUNCE_PERIOD: BOUNCE_PERIOD, FALL_S: FALL_S, SCROLL_S: SCROLL_S,
  FALL_TICKS: FALL_TICKS, SCROLL_TICKS: SCROLL_TICKS,
  lcgNext: lcgNext, norm: norm, thunkPitch: thunkPitch, isReverseFloor: isReverseFloor,
  createEngine: createEngine, createTower: createTower,
  newTiming: newTiming, stepRotation: stepRotation, stepTiming: stepTiming, advanceTiming: advanceTiming,
  replay: replay, summarize: summarize, dangerRate: dangerRate, selfTest: selfTest
};
global.SmashCoreV2 = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
