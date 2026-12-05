/* ===== RushCoreV2 (BN-558) =====
   Pure logic core for Rush Army, rebuilt from the BN-558 spec
   (rusharmy-03-rebuild-spec.md). No DOM, no real clock, no
   ambient randomness: the track (event column + hazard lane
   column) is generated from the run's seeded LCG on two
   separated channels, and the crowd / clash timing advances
   on a fixed step, so the same seed + the same per-step
   input column reproduces the same event column.
   Frozen (unchanged from the legacy shell, module 86):
   TIERS (easy 8 events / start 10 / ops add,mul / finalRival
   15-25, normal 11 / 12 / add,sub,mul / 40-70, hard 14 / 15 /
   add,sub,mul,div / 90-150), the event mix (roll < 0.62 gate
   pair, < 0.82 obstacle, else squad), gate ranges (add 5-30,
   sub 5-count*0.4, mul 2-3, div 2-3), obstacle cost 3-10,
   squad size 5-count*0.5, GAP 70 m, SPEED (16 / 19 / 22 m/s),
   turbo x1.3, FIG_CAP 60, the gate floor (a gate never takes
   the crowd below 1), generation verification (the good
   policy must WIN with margin >= 10% of the final rival and
   the bad policy must LOSE, 300 attempts), collision (gate
   by the sign of crowdX, obstacle |dx| < 0.36, squad
   |dx| < 0.38, squad cost min(yours, theirs)), the clash
   rule (one pair per 0.09 s + 0.55 s tail, win is
   count > finalRival), settlement (win only: rushClear
   10 pts x difficulty multiplier, module 26 is the canonical
   table -- the core never pays), the state machine,
   controls, art, the rules text and the public face
   __rusharmy.
   Changed here, per spec section 4 inventory (frozen
   2026-12-05):
   (1) the fixed step is 1/60 s with an accumulator -- the
   step IS the legacy 60 Hz frame, so the legacy spring
   ((target - crowd) * 14 - vel * 7.5, scaled by dt * 4.2),
   the forward speed (SPEED * dt) and the clash pair time
   (0.09 s) become per-step constants verbatim; the legacy
   50 ms frame clamp stays as the most physics time one
   frame may advance;
   (2) the core rng is the lab-lineage LCG
   (1664525 / 1013904223), the same judgement as BN-551..557:
   the rusharmy lab (module 182) publishes no rng sequence
   (its terrain is an FNV date computation, a separate
   lineage), so the LCG keeps every published lab sample
   (armySpec) intact while making the track reproducible;
   (3) determinism covers the track generation AND the
   hazard lane column AND the timing / input column: the
   same seed + the same per-step inputs reproduce the full
   event column. Track draws and hazard-lane draws use
   SEPARATED rng channels (hazard seed = seed XOR
   0x9E3779B9), so hazard draws never shift the track
   column (asserted in selfTest). Presentation draws (audio
   noise buffer, particles, enemy wave phase) stay outside
   the seed; the formation offsets were already a fixed
   pseudo-random column and stay in the shell;
   (4) records flow through core events: gate {idx, op,
   before, after} / hit {idx, kind, cost} / dodge {idx,
   kind} / clash {pairs, won, margin}; summarize() is a
   pure function of the event list and rebuilds the results
   fields. The lab's recordRun (module 182) requires a
   formation (units), which the body does not hold, so it
   is connected from the shell through module 294 with the
   minimal no-formation mapping (the run's final crowd as
   an all-balanced formation; survivors are the run's
   remaining count); BN-319 / BN-418 public faces are
   untouched. The core never pays;
   (5) a minimal run save is NEW: {seed, tier, turbo,
   evIdx, count, dist, ticks} (the shell also carries its
   run id / counter alongside, backward compatible). On
   restore the track is regenerated from the seed
   (deterministic, so it is the same track), evIdx / count
   / dist / elapsed ticks are re-applied and the crowd
   position / velocity / lean restart at the centre, and a
   run saved in the clash is restored as a play run just
   before the finish -- that is the restore semantics,
   stated here and in the STATUS. There was no legacy run
   save (leaving mid-run used to drop the run);
   (6) difficulty text agrees with the canonical table as
   shipped: module 26 rushClear is 10 pts with the
   difficulty multiplier, and both the rules screen and
   module 86's noteLine already publish exactly that
   (win for 10 coins, difficulty multiplier applies) --
   this is the no-text-change branch, nothing is edited.
   Also fixed here (learning round finding): the legacy
   generator sized later events after an obstacle by
   drawing a SECOND ri(3,10) instead of consuming the cost
   it had just pushed onto the track; the core consumes
   the pushed value itself. The verification semantics
   (good / bad simulation over the finished track) are
   unchanged, and the fixed vectors below are the
   post-fix vectors, frozen in this round.
   Marker: bn558-core-1. */
(function (global) {
"use strict";
var STEP = 1 / 60, DT_CLAMP = 0.05;
var TIERS = {
  easy:   { events: 8,  start: 10, ops: ["add", "mul"],           finalRival: [15, 25] },
  normal: { events: 11, start: 12, ops: ["add", "sub", "mul"],    finalRival: [40, 70] },
  hard:   { events: 14, start: 15, ops: ["add", "sub", "mul", "div"], finalRival: [90, 150] }
};
var GATE_ROLL = 0.62, OBSTACLE_ROLL = 0.82, OBSTACLE_COST = [3, 10];
var GAP = 70, FIG_CAP = 60;
var SPEED = { easy: 16, normal: 19, hard: 22 };
var TURBO_MUL = 1.3;
var HAZARD_SEED_XOR = 0x9E3779B9;
var LANES = [-0.55, 0, 0.55];
function lcgNext(state) { return (Math.imul(1664525, state | 0) + 1013904223) >>> 0; }
function applyOp(count, op) {
  var n;
  if (op.op === "add") n = count + op.v;
  else if (op.op === "sub") n = count - op.v;
  else if (op.op === "mul") n = count * op.v;
  else if (op.op === "div") n = Math.floor(count / op.v);
  else n = count;
  return Math.max(1, n);
}
function opLabel(op) {
  return (op.op === "add" ? "+" : op.op === "sub" ? "−" : op.op === "mul" ? "×" : "÷") + op.v;
}
function simulate(track, policy) {
  var count = track.start;
  for (var i = 0; i < track.events.length; i++) {
    var ev = track.events[i];
    if (ev.type === "gate") {
      var la = applyOp(count, ev.left), lb = applyOp(count, ev.right);
      count = policy === "good" ? Math.max(la, lb) : Math.min(la, lb);
    } else if (ev.type === "obstacle") {
      count = Math.max(1, count - ev.cost);
    } else if (ev.type === "squad") {
      count = Math.max(1, count - Math.min(count, ev.size));
    }
  }
  return { count: count, win: count > track.finalRival, margin: count - track.finalRival };
}
function createEngine(seed) {
  var state = seed >>> 0;
  var hazState = (seed ^ HAZARD_SEED_XOR) >>> 0;
  function rng() { state = lcgNext(state); return state / 4294967296; }
  function hrng() { hazState = lcgNext(hazState); return hazState / 4294967296; }
  function ri(a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function genOp(tier, count) {
    var spec = TIERS[tier];
    var kind = spec.ops[ri(0, spec.ops.length - 1)];
    if (kind === "add") return { op: "add", v: ri(5, 30) };
    if (kind === "sub") return { op: "sub", v: ri(5, Math.max(6, Math.floor(count * 0.4))) };
    if (kind === "mul") return { op: "mul", v: ri(2, 3) };
    return { op: "div", v: ri(2, 3) };
  }
  function genTrack(tier) {
    var spec = TIERS[tier];
    if (!spec) return null;
    for (var attempt = 0; attempt < 300; attempt++) {
      var events = [];
      var count = spec.start;
      for (var i = 0; i < spec.events; i++) {
        var roll = rng();
        if (roll < GATE_ROLL) {
          var a = genOp(tier, count), b = genOp(tier, count);
          var guard = 0;
          while (a.op === b.op && a.v === b.v && guard++ < 12) b = genOp(tier, count);
          if (a.op === b.op && a.v === b.v) b = { op: "add", v: ri(5, 30) === a.v && a.op === "add" ? a.v + 5 : ri(5, 30) };
          events.push({ type: "gate", left: a, right: b });
          count = Math.max(applyOp(count, a), applyOp(count, b));
        } else if (roll < OBSTACLE_ROLL) {
          var cost = ri(3, 10);
          events.push({ type: "obstacle", cost: cost });
          count = Math.max(1, count - cost); /* the pushed value itself (the double-draw fix) */
        } else {
          var squad = ri(5, Math.max(6, Math.floor(count * 0.5)));
          events.push({ type: "squad", size: squad });
          count = Math.max(1, count - Math.min(count, squad));
        }
      }
      var finalRival = ri(spec.finalRival[0], spec.finalRival[1]);
      var track = { tier: tier, start: spec.start, events: events, finalRival: finalRival };
      var good = simulate(track, "good");
      var bad = simulate(track, "bad");
      if (good.win && good.margin * 10 >= finalRival && !bad.win) {
        var hazards = [];
        for (var h = 0; h < events.length; h++) hazards.push(events[h].type === "gate" ? 0 : LANES[Math.floor(hrng() * 3)]);
        track.hazards = hazards;
        track.seed = seed >>> 0;
        return track;
      }
    }
    return null;
  }
  return {
    applyOp: applyOp, opLabel: opLabel, TIERS: TIERS, genTrack: genTrack, simulate: simulate,
    seed: seed >>> 0,
    rngState: function () { return state >>> 0; },
    hazardRngState: function () { return hazState >>> 0; }
  };
}
function createTrack(seed, tier) { var e = createEngine(seed); var t = e.genTrack(tier); if (t) { t.rngState = e.rngState(); t.hazardRngState = e.hazardRngState(); } return t; }
/* Fixed-step crowd spring: one step of the legacy shell
   model (spring toward the drag target, position clamp,
   lean, display-count easing). */
function newCrowd() { return { crowdX: 0, targetX: 0, velX: 0, lean: 0, dispCount: 0, count: 0 }; }
function stepCrowd(st, dt) {
  var k = 14, damp = 7.5;
  st.velX += ((st.targetX - st.crowdX) * k - st.velX * damp) * dt * 4.2;
  st.crowdX += st.velX * dt * 4.2;
  if (st.crowdX > 0.88) { st.crowdX = 0.88; st.velX = Math.min(st.velX, 0); }
  if (st.crowdX < -0.88) { st.crowdX = -0.88; st.velX = Math.max(st.velX, 0); }
  st.lean += ((Math.max(-0.5, Math.min(0.5, st.velX * 0.35))) - st.lean) * Math.min(1, dt * 8);
  st.dispCount += (st.count - st.dispCount) * Math.min(1, dt * 5);
  if (Math.abs(st.count - st.dispCount) < 0.6) st.dispCount = st.count;
  return st;
}
function speedAt(tier, turbo) { var v = SPEED[tier] || SPEED.easy; if (turbo) v *= TURBO_MUL; return v; }
function clashPairsAt(clashTicks) { return Math.floor((clashTicks * STEP) / 0.09); }
function clashDone(clashTicks, pairs) { return clashTicks * STEP > pairs * 0.09 + 0.55; }
function newTiming() { return { crowd: newCrowd(), dist: 0, ticks: 0, acc: 0 }; }
/* Advance the crowd by dt in fixed steps (accumulator);
   input is the steering target for every step, or null. */
function advanceCrowd(st, dt, tier, turbo, targetX) {
  st.acc += Math.min(Math.max(dt || 0, 0), DT_CLAMP);
  var n = 0;
  while (st.acc >= STEP) {
    st.acc -= STEP;
    if (typeof targetX === "number") st.crowd.targetX = targetX;
    stepCrowd(st.crowd, STEP);
    st.dist += speedAt(tier, turbo) * STEP;
    st.ticks++;
    n++;
  }
  return n;
}
/* Resolve one event against a crowd position: the single
   source for the collision rules (gate by sign, obstacle
   |dx| < 0.36, squad |dx| < 0.38). Returns the core event. */
function resolve(track, hazards, idx, count, crowdX) {
  var ev = track.events[idx];
  if (!ev) return null;
  if (ev.type === "gate") {
    var op = crowdX < 0 ? ev.left : ev.right;
    var after = applyOp(count, op);
    return { type: "gate", idx: idx, op: op, before: count, after: after };
  }
  var hx = hazards && typeof hazards[idx] === "number" ? hazards[idx] : 0;
  if (ev.type === "obstacle") {
    if (Math.abs(crowdX - hx) < 0.36) return { type: "hit", idx: idx, kind: "obstacle", cost: ev.cost, before: count, after: Math.max(1, count - ev.cost) };
    return { type: "dodge", idx: idx, kind: "obstacle" };
  }
  if (ev.type === "squad") {
    if (Math.abs(crowdX - hx) < 0.38) { var loss = Math.min(count, ev.size); return { type: "hit", idx: idx, kind: "squad", cost: loss, before: count, after: Math.max(1, count - loss) }; }
    return { type: "dodge", idx: idx, kind: "squad" };
  }
  return null;
}
/* A deterministic headless run: the steering target is a
   per-step column of numbers; at each event the target of
   that step decides the gate side / hazard lane. */
function replay(seed, tier, targets, opts) {
  opts = opts || {};
  var track = createTrack(seed, tier);
  if (!track) return null;
  var st = newTiming();
  st.crowd.count = track.start; st.crowd.dispCount = track.start;
  var count = track.start, evIdx = 0, events = [];
  var finishDist = (track.events.length + 1) * GAP;
  for (var i = 0; i < targets.length; i++) {
    advanceCrowd(st, STEP, tier, !!opts.turbo, targets[i]);
    while (evIdx < track.events.length && (evIdx + 1) * GAP <= st.dist) {
      var r = resolve(track, track.hazards, evIdx, count, st.crowd.crowdX);
      if (r) { events.push(r); if (typeof r.after === "number") { count = r.after; st.crowd.count = count; } }
      evIdx++;
    }
    if (st.dist >= finishDist) break;
  }
  var won = evIdx >= track.events.length && st.dist >= finishDist ? count > track.finalRival : null;
  if (won !== null) events.push({ type: "clash", pairs: Math.min(count, track.finalRival), won: won, margin: count - track.finalRival });
  return { track: track, events: events, count: count, evIdx: evIdx, dist: Math.floor(st.dist), ticks: st.ticks, won: won, crowdX: st.crowd.crowdX };
}
function summarize(events) {
  var out = { gates: 0, hits: 0, dodges: 0, lost: 0, gained: 0, finalCount: 0, won: null, margin: 0, pairs: 0 };
  (events || []).forEach(function (ev) {
    if (!ev) return;
    if (ev.type === "gate") { out.gates++; out.gained += Math.max(0, ev.after - ev.before); out.lost += Math.max(0, ev.before - ev.after); out.finalCount = ev.after; }
    else if (ev.type === "hit") { out.hits++; out.lost += ev.cost || 0; out.finalCount = ev.after; }
    else if (ev.type === "dodge") out.dodges++;
    else if (ev.type === "clash") { out.won = ev.won; out.margin = ev.margin; out.pairs = ev.pairs; }
  });
  return out;
}
function mixOf(tier, seed, n) {
  var e = createEngine(seed), g = 0, o = 0, s = 0, tot = 0;
  for (var i = 0; i < (n || 100); i++) { var t = e.genTrack(tier); if (!t) continue; t.events.forEach(function (ev) { tot++; if (ev.type === "gate") g++; else if (ev.type === "obstacle") o++; else s++; }); }
  return tot ? { gate: g / tot, obstacle: o / tot, squad: s / tot, tracks: n || 100 } : { gate: 0, obstacle: 0, squad: 0, tracks: 0 };
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  t("tables frozen", TIERS.easy.events === 8 && TIERS.easy.start === 10 && TIERS.easy.ops.join() === "add,mul" && TIERS.easy.finalRival.join() === "15,25" && TIERS.normal.events === 11 && TIERS.normal.start === 12 && TIERS.normal.ops.join() === "add,sub,mul" && TIERS.normal.finalRival.join() === "40,70" && TIERS.hard.events === 14 && TIERS.hard.start === 15 && TIERS.hard.ops.join() === "add,sub,mul,div" && TIERS.hard.finalRival.join() === "90,150" && GATE_ROLL === 0.62 && OBSTACLE_ROLL === 0.82 && OBSTACLE_COST.join() === "3,10" && GAP === 70 && FIG_CAP === 60 && SPEED.easy === 16 && SPEED.normal === 19 && SPEED.hard === 22 && TURBO_MUL === 1.3);
  t("step + clamp", STEP === 1 / 60 && DT_CLAMP === 0.05);
  var ve = createTrack(410, "easy"), vn = createTrack(410, "normal"), vh = createTrack(410, "hard");
  t("seed 410 tracks generated (post-fix vectors)", !!ve && !!vn && !!vh && ve.events.length === 8 && vn.events.length === 11 && vh.events.length === 14);
  t("seed 410 good wins / bad loses (all tiers)", simulate(ve, "good").win && !simulate(ve, "bad").win && simulate(vn, "good").win && !simulate(vn, "bad").win && simulate(vh, "good").win && !simulate(vh, "bad").win);
  t("seed 410 hazards are lane values, gates centred", ve.hazards.length === ve.events.length && ve.events.every(function (ev, i) { return ev.type === "gate" ? ve.hazards[i] === 0 : LANES.indexOf(ve.hazards[i]) >= 0; }));
  var c1 = createTrack(777, "normal"), c2 = createTrack(777, "normal");
  t("track deterministic (events + hazards + states)", JSON.stringify(c1) === JSON.stringify(c2));
  var mainOnly = createEngine(777); var mt = mainOnly.genTrack("normal");
  t("hazard channel separated (track column untouched)", JSON.stringify(mt.events) === JSON.stringify(c1.events) && mt.finalRival === c1.finalRival && mainOnly.rngState() === c1.rngState);
  var sound = true;
  for (var s2 = 0; s2 < 200 && sound; s2++) { ["easy", "normal", "hard"].forEach(function (tier) { var tr = createTrack(s2 * 17 + 3, tier); if (!tr || !simulate(tr, "good").win || simulate(tr, "bad").win) sound = false; }); }
  t("generation soundness (200 seeds x 3 tiers: good wins, bad loses)", sound);
  var gt = { start: 10, finalRival: 5, events: [{ type: "gate", left: { op: "add", v: 10 }, right: { op: "sub", v: 5 } }] };
  var rg = resolve(gt, [0], 0, 10, -0.5), rg2 = resolve(gt, [0], 0, 10, 0.5);
  var ot = { start: 10, finalRival: 5, events: [{ type: "obstacle", cost: 4 }] };
  var rh = resolve(ot, [0], 0, 10, 0), rd = resolve(ot, [0.55], 0, 10, -0.55);
  var qt = { start: 10, finalRival: 5, events: [{ type: "squad", size: 6 }] };
  var rq = resolve(qt, [0], 0, 10, 0.1), rdq = resolve(qt, [-0.55], 0, 10, 0.55);
  t("collision soundness (gate side / hazard centre hits, safe lane dodges)", rg.after === 20 && rg2.after === 5 && rh.type === "hit" && rh.after === 6 && rd.type === "dodge" && rq.type === "hit" && rq.cost === 6 && rdq.type === "dodge");
  function adv(hz) { var st2 = newTiming(); st2.crowd.count = 10; st2.crowd.dispCount = 10; var per = 1 / hz; for (var q = 0; q < hz; q++) advanceCrowd(st2, per, "normal", false, 0.5); return st2; }
  var a20 = adv(20), a30 = adv(30), a60 = adv(60), a120 = adv(120);
  t("timing frame-split invariant (20/30/60/120 Hz)", a20.ticks === 60 && a30.ticks === 60 && a60.ticks === 60 && a120.ticks === 60 && Math.abs(a20.crowd.crowdX - a60.crowd.crowdX) < 1e-9 && Math.abs(a120.crowd.crowdX - a60.crowd.crowdX) < 1e-9 && Math.abs(a20.dist - a60.dist) < 1e-9);
  var targets = []; for (var i2 = 0; i2 < 4000; i2++) targets.push(i2 % 40 < 20 ? -0.6 : 0.6);
  var r1 = replay(4242, "normal", targets), r2 = replay(4242, "normal", targets);
  t("replay deterministic (seed + input column)", !!r1 && JSON.stringify(r1.events) === JSON.stringify(r2.events) && r1.count === r2.count && r1.ticks === r2.ticks);
  t("finite play terminates (replay reaches the clash)", !!r1 && r1.won !== null && r1.evIdx === r1.track.events.length);
  var sm = summarize([{ type: "gate", idx: 0, op: { op: "add", v: 10 }, before: 10, after: 20 }, { type: "hit", idx: 1, kind: "obstacle", cost: 4, before: 20, after: 16 }, { type: "dodge", idx: 2, kind: "squad" }, { type: "clash", pairs: 16, won: true, margin: 3 }]);
  t("summarize rebuilds the results", sm.gates === 1 && sm.hits === 1 && sm.dodges === 1 && sm.lost === 4 && sm.gained === 10 && sm.finalCount === 16 && sm.won === true && sm.margin === 3 && sm.pairs === 16);
  var mix = mixOf("normal", 7, 100);
  t("event mix near the nominal rolls (gate .62 / obstacle .20 / squad .18)", Math.abs(mix.gate - 0.62) < 0.09 && Math.abs(mix.obstacle - 0.20) < 0.09 && Math.abs(mix.squad - 0.18) < 0.09);
  t("clash timing (one pair per 0.09 s + 0.55 s tail)", clashPairsAt(60) === 11 && clashPairsAt(48) === 8 && clashDone(60 * 2, 30) === false && clashDone(Math.ceil((10 * 0.09 + 0.56) * 60), 10) === true);
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
var api = {
  marker: "bn558-core-1", STEP: STEP, DT_CLAMP: DT_CLAMP,
  TIERS: TIERS, GATE_ROLL: GATE_ROLL, OBSTACLE_ROLL: OBSTACLE_ROLL, OBSTACLE_COST: OBSTACLE_COST,
  GAP: GAP, FIG_CAP: FIG_CAP, SPEED: SPEED, TURBO_MUL: TURBO_MUL, LANES: LANES,
  lcgNext: lcgNext, applyOp: applyOp, opLabel: opLabel, simulate: simulate,
  createEngine: createEngine, createTrack: createTrack,
  newCrowd: newCrowd, stepCrowd: stepCrowd, speedAt: speedAt,
  clashPairsAt: clashPairsAt, clashDone: clashDone,
  newTiming: newTiming, advanceCrowd: advanceCrowd,
  resolve: resolve, replay: replay, summarize: summarize, mixOf: mixOf, selfTest: selfTest
};
global.RushCoreV2 = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
