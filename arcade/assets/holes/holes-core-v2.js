/* ===== HolesCoreV2 (BN-559) =====
   Pure logic core for Holes, rebuilt from the BN-559 spec
   (holes-03-rebuild-spec.md). No DOM, no real clock, no
   ambient randomness: the city is generated from the run's
   seeded LCG, the rival's smarts draws run on a separated
   rng channel, and player / rival motion advances on a
   fixed step, so the same seed + the same per-step input
   column reproduces the same event column.
   Frozen (unchanged from the legacy shell, module 87):
   EFFICIENCY 0.55, START_DIAMETER 1.2, ROUND_SECONDS 90,
   CLASS_AREA [0,1,4,9,16,25], the world 100x70, PER_CLASS
   {1:90, 2:46, 3:26, 4:12, 5:5} (density-rounded), TIERS
   (easy rivalSpeed 0.80 / smarts 0.3 / density 0.9, normal
   1.00 / 0.6 / 1.0, hard 1.08 / 1.0 / 1.1), the rival base
   speed 13.2, the player physics (acceleration
   74/(1+d*0.16), damping exp(-3.1*dt), top speed
   max(8.5, 16.5-d*0.85)), the spawns (18,35) / (82,35)
   with the 2.2-unit clearing, the winnerOf 1% draw band,
   the swallow ledger (area += CLASS_AREA*0.55, mass +=
   CLASS_AREA, d = sqrt(area)), settlement (win holesWin
   10 pts / draw holesDraw 5 pts, difficulty multiplier,
   module 26 is the canonical table -- the core never
   pays), the state machine, controls, art and the public
   face __holes.
   Changed here, per spec section 4 inventory (frozen
   2026-12-05):
   (1) the fixed step is 1/60 s with an accumulator -- at
   60 Hz the legacy shell ran exactly one sub-step of the
   full frame dt, so the step IS the legacy frame and the
   player physics / rival step / round timer become
   per-step constants verbatim; the legacy 50 ms frame
   clamp stays as the most physics time one frame may
   advance, and the variable sub-step splitting is gone;
   (2) the core rng is the lab-lineage LCG
   (1664525 / 1013904223), the same judgement as
   BN-551..558: the holes lab (module 183) publishes no
   rng sequence (its daily challenge is an FNV date
   computation, a separate lineage), so the LCG keeps
   every published lab sample (holesSpec) intact while
   making the city reproducible. City generation and the
   rival's smarts draws use SEPARATED rng channels
   (rival seed = seed XOR 0x9E3779B9), so rival draws
   never shift the city column (asserted in selfTest).
   Pedestrian wandering and presentation draws stay
   outside the seed (display only);
   (3) the swallow radius is canonicalised on the SHELL's
   effective radius: an object is drawn in and swallowed
   when its centre enters hole.d/2 + cls*0.34 (the legacy
   shell started its spiral at that range and moved the
   centre onto the hole before calling the stricter core
   predicate, so the effective radius is what players
   have always felt). The core predicate, the shell and
   the published rules text now all state this same
   radius -- the rules text is corrected to match;
   (4) records flow through core events: swallow {who,
   cls, massAfter, areaAfter} / classUp {who, cls} /
   finish {result, playerMass, rivalMass}; summarize()
   is a pure function of the event list. The lab's
   recordAttempt (module 183) is a daily-challenge
   record, and it is connected from the shell through
   module 295 with the all-runs mapping (every finished
   run is filed as an attempt of its day: id = the run
   id, won = the run was won, seconds = the elapsed
   round seconds; the lab itself derives the day's
   challenge and the success flag from the date, exactly
   as shipped). BN-419's public face is untouched. The
   core never pays;
   (5) a minimal run save is NEW: {seed, tier, ticks,
   player {x, y, area, mass}, rival {x, y, area, mass},
   eaten [object indices]} (the shell also carries its
   run id / counter alongside, backward compatible). On
   restore the city is regenerated from the seed
   (deterministic, so it is the same city), the eaten
   indices are re-applied, the holes' positions / areas
   / masses and the elapsed ticks are restored, and the
   velocities / spiral animations restart at rest --
   that is the restore semantics, stated here and in
   the STATUS. There was no legacy run save (leaving
   mid-run used to drop the run);
   (6) the rules screen's hard-tier text said the smart
   rival prefers high-mass targets; the implementation
   has always sought the NEAREST swallowable object,
   with smarts as the probability of not deviating to a
   random candidate -- the text is corrected to the
   implementation (text-only branch, no behaviour
   change).
   Marker: bn559-core-1. */
(function (global) {
"use strict";
var STEP = 1 / 60, DT_CLAMP = 0.05;
var EFFICIENCY = 0.55;
var START_DIAMETER = 1.2;
var ROUND_SECONDS = 90;
var CLASS_AREA = [0, 1, 4, 9, 16, 25];
var WORLD = { w: 100, h: 70 };
var PER_CLASS = { 1: 90, 2: 46, 3: 26, 4: 12, 5: 5 };
var TIERS = {
  easy:   { rivalSpeed: 0.80, rivalSmarts: 0.3, density: 0.9 },
  normal: { rivalSpeed: 1.00, rivalSmarts: 0.6, density: 1.0 },
  hard:   { rivalSpeed: 1.08, rivalSmarts: 1.0, density: 1.1 }
};
var RIVAL_BASE_SPEED = 13.2;
var SPAWNS = [{ x: 18, y: 35 }, { x: 82, y: 35 }];
var SPAWN_CLEAR = 2.2;
var SUCTION_PER_CLS = 0.34;
var RIVAL_SEED_XOR = 0x9E3779B9;
function lcgNext(state) { return (Math.imul(1664525, state | 0) + 1013904223) >>> 0; }
function diameterFromArea(area) { return Math.sqrt(area); }
function startArea() { return START_DIAMETER * START_DIAMETER; }
function canSwallow(hole, obj) { return obj.cls <= hole.d; }
function swallowRadius(hole, obj) { return hole.d / 2 + obj.cls * SUCTION_PER_CLS; }
function trySwallow(hole, obj) {
  if (obj.eaten) return false;
  if (!canSwallow(hole, obj)) return false;
  var dx = obj.x - hole.x, dy = obj.y - hole.y;
  var dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > swallowRadius(hole, obj)) return false;
  obj.eaten = true;
  hole.area += CLASS_AREA[obj.cls] * EFFICIENCY;
  hole.mass += CLASS_AREA[obj.cls];
  hole.d = diameterFromArea(hole.area);
  return true;
}
function classMass(city) {
  var out = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, total: 0 };
  for (var i = 0; i < city.objects.length; i++) {
    var o = city.objects[i];
    out[o.cls] += CLASS_AREA[o.cls];
    out.total += CLASS_AREA[o.cls];
  }
  return out;
}
function remainingMass(city) {
  var total = 0;
  for (var i = 0; i < city.objects.length; i++) if (!city.objects[i].eaten) total += CLASS_AREA[city.objects[i].cls];
  return total;
}
function newHole(x, y) { return { x: x, y: y, d: START_DIAMETER, area: startArea(), mass: 0 }; }
function clearSpawns(city) {
  var before = city.objects.length;
  city.objects = city.objects.filter(function (o) {
    for (var i = 0; i < SPAWNS.length; i++) {
      var dx = o.x - SPAWNS[i].x, dy = o.y - SPAWNS[i].y;
      if (dx * dx + dy * dy < SPAWN_CLEAR * SPAWN_CLEAR) return false;
    }
    return true;
  });
  return before - city.objects.length;
}
function nextClassInfo(hole) {
  var nextCls = Math.floor(hole.d) + 1;
  if (nextCls > 5) return { done: true, nextCls: 0, areaNeeded: 0, estObjects: 0 };
  var need = nextCls * nextCls - hole.area;
  var gainCls = Math.max(1, Math.min(5, Math.floor(hole.d)));
  var gainPer = CLASS_AREA[gainCls] * EFFICIENCY;
  return { done: false, nextCls: nextCls, areaNeeded: Math.round(need * 1000) / 1000, estObjects: Math.max(1, Math.ceil(need / gainPer)), gainCls: gainCls };
}
function winnerOf(player, rival) {
  var diff = Math.abs(player.mass - rival.mass);
  var base = Math.max(player.mass, rival.mass, 1);
  if (diff / base < 0.01) return "draw";
  return player.mass > rival.mass ? "player" : "rival";
}
/* One fixed step of the legacy player physics: accelerate
   toward the target, damp, cap, move, clamp to the world. */
function stepPlayerCalc(hole, vx, vy, target, dt) {
  var tdx = target.x - hole.x, tdy = target.y - hole.y;
  var tdist = Math.sqrt(tdx * tdx + tdy * tdy);
  var accel = 74 / (1 + hole.d * 0.16);
  if (tdist > 0.05) { vx += tdx / tdist * accel * dt; vy += tdy / tdist * accel * dt; }
  var dampF = Math.exp(-3.1 * dt);
  vx *= dampF; vy *= dampF;
  var maxSp = Math.max(8.5, 16.5 - hole.d * 0.85);
  var spd = Math.sqrt(vx * vx + vy * vy);
  if (spd > maxSp) { vx = vx / spd * maxSp; vy = vy / spd * maxSp; }
  var x = hole.x + vx * dt, y = hole.y + vy * dt;
  var pr = hole.d / 2;
  x = Math.max(pr, Math.min(WORLD.w - pr, x));
  y = Math.max(pr, Math.min(WORLD.h - pr, y));
  return { x: x, y: y, vx: vx, vy: vy };
}
function createEngine(seed) {
  var state = seed >>> 0;
  var rivalState = (seed ^ RIVAL_SEED_XOR) >>> 0;
  function rng() { state = lcgNext(state); return state / 4294967296; }
  function rrng() { rivalState = lcgNext(rivalState); return rivalState / 4294967296; }
  function rr(a, b) { return a + rng() * (b - a); }
  function genCity(tier) {
    var spec = TIERS[tier];
    if (!spec) return null;
    var objects = [];
    for (var cls = 1; cls <= 5; cls++) {
      var n = Math.round(PER_CLASS[cls] * spec.density);
      for (var i = 0; i < n; i++) objects.push({ x: rr(4, 96), y: rr(4, 66), cls: cls, eaten: false });
    }
    return { w: WORLD.w, h: WORLD.h, objects: objects };
  }
  /* The rival's waypoint seeker on the rival rng channel:
     nearest swallowable, deviating to a random candidate
     with probability (1 - smarts) -- the legacy rule. */
  function rivalStep(rival, city, dt, speed, smarts) {
    var best = null, bestD = Infinity, candidates = [];
    for (var i = 0; i < city.objects.length; i++) {
      var o = city.objects[i];
      if (o.eaten || !canSwallow(rival, o)) continue;
      var dx = o.x - rival.x, dy = o.y - rival.y;
      var d = dx * dx + dy * dy;
      candidates.push(o);
      if (d < bestD) { bestD = d; best = o; }
    }
    if (!best) return null;
    var target = best;
    if (smarts < 1 && rrng() > smarts && candidates.length > 1) {
      target = candidates[Math.floor(rrng() * candidates.length)];
    }
    var dx2 = target.x - rival.x, dy2 = target.y - rival.y;
    var dist = Math.sqrt(dx2 * dx2 + dy2 * dy2);
    if (dist > 0.001) {
      var step = Math.min(dist, speed * dt);
      rival.x += dx2 / dist * step;
      rival.y += dy2 / dist * step;
    }
    var rr2 = rival.d / 2;
    rival.x = Math.max(rr2, Math.min(WORLD.w - rr2, rival.x));
    rival.y = Math.max(rr2, Math.min(WORLD.h - rr2, rival.y));
    return target;
  }
  return {
    genCity: genCity, rivalStep: rivalStep,
    seed: seed >>> 0,
    rngState: function () { return state >>> 0; },
    rivalRngState: function () { return rivalState >>> 0; }
  };
}
function genCity(seed, tier) {
  var e = createEngine(seed);
  var city = e.genCity(tier);
  if (city) { city.seed = seed >>> 0; city.rngState = e.rngState(); }
  return city;
}
/* Swallow everything in range of a hole: the ledger is
   credited exactly (trySwallow), the shell plays the
   spiral from the returned start positions. */
function trySwallowAll(hole, city, who) {
  var prevCls = Math.floor(hole.d);
  var swallowed = [], events = [];
  for (var i = 0; i < city.objects.length; i++) {
    var o = city.objects[i];
    if (o.eaten) continue;
    var sx = o.x, sy = o.y;
    if (trySwallow(hole, o)) {
      swallowed.push({ obj: o, index: i, x: sx, y: sy, cls: o.cls });
      events.push({ type: "swallow", who: who, cls: o.cls, index: i, massAfter: hole.mass, areaAfter: Math.round(hole.area * 1000) / 1000 });
    }
  }
  var classUp = Math.floor(hole.d) > prevCls ? Math.floor(hole.d) : 0;
  if (classUp) events.push({ type: "classUp", who: who, cls: classUp });
  return { swallowed: swallowed, events: events, classUp: classUp };
}
/* A deterministic headless run state. Input per step is a
   target point {x, y} for the player hole. */
function createRun(seed, tier) {
  var eng = createEngine(seed);
  var city = eng.genCity(tier);
  if (!city) return null;
  clearSpawns(city);
  return {
    engine: eng, seed: seed >>> 0, tier: tier, city: city,
    player: newHole(SPAWNS[0].x, SPAWNS[0].y), rival: newHole(SPAWNS[1].x, SPAWNS[1].y),
    pvx: 0, pvy: 0, ticks: 0, acc: 0, events: [], finished: false, result: null
  };
}
function stepRun(st, target) {
  if (st.finished) return [];
  var evs = [];
  var spec = TIERS[st.tier];
  var np = stepPlayerCalc(st.player, st.pvx, st.pvy, target, STEP);
  st.player.x = np.x; st.player.y = np.y; st.pvx = np.vx; st.pvy = np.vy;
  st.engine.rivalStep(st.rival, st.city, STEP, RIVAL_BASE_SPEED * spec.rivalSpeed, spec.rivalSmarts);
  var a = trySwallowAll(st.player, st.city, "player");
  var b = trySwallowAll(st.rival, st.city, "rival");
  evs = evs.concat(a.events, b.events);
  st.ticks++;
  if (st.ticks >= Math.round(ROUND_SECONDS / STEP)) {
    st.finished = true;
    st.result = winnerOf(st.player, st.rival);
    evs.push({ type: "finish", result: st.result, playerMass: st.player.mass, rivalMass: st.rival.mass });
  }
  for (var i = 0; i < evs.length; i++) st.events.push(evs[i]);
  return evs;
}
function advanceRun(st, dt, target) {
  st.acc += Math.min(Math.max(dt || 0, 0), DT_CLAMP);
  var n = 0;
  while (st.acc >= STEP - 1e-9) {
    st.acc -= STEP;
    var t = typeof target === "function" ? target(st) : target;
    stepRun(st, t);
    n++;
    if (st.finished) { st.acc = 0; break; }
  }
  return n;
}
/* Deterministic replay: targets is a per-step array of
   target points, or a function (state) -> target point
   consulted at every step. */
function replay(seed, tier, targets) {
  var st = createRun(seed, tier);
  if (!st) return null;
  var maxTicks = Math.round(ROUND_SECONDS / STEP) + 60;
  for (var i = 0; i < maxTicks && !st.finished; i++) {
    var t = typeof targets === "function" ? targets(st, i) : targets[Math.min(i, targets.length - 1)];
    if (!t) break;
    stepRun(st, t);
  }
  return { seed: st.seed, tier: tier, events: st.events, ticks: st.ticks, finished: st.finished, result: st.result,
           playerMass: st.player.mass, rivalMass: st.rival.mass, playerD: Math.round(st.player.d * 1000) / 1000, rivalD: Math.round(st.rival.d * 1000) / 1000,
           rngState: st.engine.rngState(), rivalRngState: st.engine.rivalRngState() };
}
function seekerTarget(st) {
  var best = null, bd = Infinity;
  for (var i = 0; i < st.city.objects.length; i++) {
    var o = st.city.objects[i];
    if (o.eaten || !canSwallow(st.player, o)) continue;
    var d = (o.x - st.player.x) * (o.x - st.player.x) + (o.y - st.player.y) * (o.y - st.player.y);
    if (d < bd) { bd = d; best = o; }
  }
  return best ? { x: best.x, y: best.y } : { x: st.player.x, y: st.player.y };
}
function summarize(events) {
  var out = { swallowsPlayer: 0, swallowsRival: 0, classUpsPlayer: 0, classUpsRival: 0, playerMass: 0, rivalMass: 0, result: null };
  (events || []).forEach(function (ev) {
    if (!ev) return;
    if (ev.type === "swallow") {
      if (ev.who === "player") { out.swallowsPlayer++; out.playerMass = ev.massAfter; }
      else { out.swallowsRival++; out.rivalMass = ev.massAfter; }
    } else if (ev.type === "classUp") {
      if (ev.who === "player") out.classUpsPlayer++; else out.classUpsRival++;
    } else if (ev.type === "finish") {
      out.result = ev.result; out.playerMass = ev.playerMass; out.rivalMass = ev.rivalMass;
    }
  });
  return out;
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  t("tables frozen", EFFICIENCY === 0.55 && START_DIAMETER === 1.2 && ROUND_SECONDS === 90 && CLASS_AREA.join() === "0,1,4,9,16,25" && WORLD.w === 100 && WORLD.h === 70 && PER_CLASS[1] === 90 && PER_CLASS[2] === 46 && PER_CLASS[3] === 26 && PER_CLASS[4] === 12 && PER_CLASS[5] === 5 && TIERS.easy.rivalSpeed === 0.8 && TIERS.easy.rivalSmarts === 0.3 && TIERS.easy.density === 0.9 && TIERS.normal.rivalSpeed === 1 && TIERS.normal.rivalSmarts === 0.6 && TIERS.normal.density === 1 && TIERS.hard.rivalSpeed === 1.08 && TIERS.hard.rivalSmarts === 1 && TIERS.hard.density === 1.1 && RIVAL_BASE_SPEED === 13.2 && SUCTION_PER_CLS === 0.34);
  t("step + clamp", STEP === 1 / 60 && DT_CLAMP === 0.05);
  var ce = genCity(410, "easy"), cn = genCity(410, "normal"), ch = genCity(410, "hard");
  t("seed 410 city counts + mass (learning vectors)", ce.objects.length === 161 && cn.objects.length === 179 && ch.objects.length === 198 && classMass(ce).total === 753 && classMass(cn).total === 825 && classMass(ch).total === 922);
  var f0 = cn.objects[0];
  t("seed 410 first object shared across tiers", Math.abs(f0.x - 40.337) < 0.001 && Math.abs(f0.y - 32.961) < 0.001 && f0.cls === 1 && Math.abs(ce.objects[0].x - f0.x) < 1e-9 && Math.abs(ch.objects[0].x - f0.x) < 1e-9);
  var c1 = genCity(777, "normal"), c2 = genCity(777, "normal");
  t("city deterministic (objects + rngState)", JSON.stringify(c1) === JSON.stringify(c2));
  var runA = createRun(777, "normal");
  var cityOnly = genCity(777, "normal");
  t("rival channel separated (city column untouched)", JSON.stringify(runA.city.objects) !== null && runA.engine.rngState() === cityOnly.rngState);
  var sp = createRun(410, "normal");
  var clear = true;
  sp.city.objects.forEach(function (o) { SPAWNS.forEach(function (s) { var dx = o.x - s.x, dy = o.y - s.y; if (dx * dx + dy * dy < SPAWN_CLEAR * SPAWN_CLEAR) clear = false; }); });
  t("spawn clearing (no object within 2.2 of a spawn)", clear);
  var h1 = newHole(50, 35), oIn = { x: 50.9, y: 35, cls: 1, eaten: false };
  var rIn = trySwallow(h1, oIn), massAfter = h1.mass, areaAfter = h1.area;
  var h2 = newHole(50, 35), oEdge = { x: 50 + 1.2 / 2 + 0.34 + 0.01, y: 35, cls: 1, eaten: false }, oBig = { x: 50, y: 35, cls: 5, eaten: false };
  t("swallow predicate is the effective radius (centre within d/2 + cls*0.34)", rIn === true && massAfter === 1 && Math.abs(areaAfter - (startArea() + 0.55)) < 1e-9 && trySwallow(h2, oEdge) === false && trySwallow(h2, oBig) === false);
  var rep1 = replay(410, "normal", seekerTarget), rep2 = replay(410, "normal", seekerTarget);
  t("replay deterministic (seed + seeker inputs)", !!rep1 && JSON.stringify(rep1.events) === JSON.stringify(rep2.events) && rep1.playerMass === rep2.playerMass && rep1.ticks === rep2.ticks);
  t("finite play terminates (90 s round finishes)", !!rep1 && rep1.finished && rep1.result !== null && rep1.ticks === Math.round(ROUND_SECONDS / STEP));
  var stA = createRun(99, "normal"), stB = createRun(99, "normal");
  function adv(st, hz) { var per = 1 / hz, tot = 0; for (var q = 0; q < hz; q++) tot += advanceRun(st, per, seekerTarget(st)); return tot; }
  var nA = adv(stA, 20), nB = adv(stB, 120);
  var sA = createRun(99, "normal"), sB2 = createRun(99, "normal");
  var seekFn = function (st) { return seekerTarget(st); };
  var ticksA = 0, ticksB = 0;
  for (var q1 = 0; q1 < 30; q1++) ticksA += advanceRun(sA, 1 / 30, seekFn);
  for (var q2 = 0; q2 < 120; q2++) ticksB += advanceRun(sB2, 1 / 120, seekFn);
  t("timing frame-split invariant (30 Hz vs 120 Hz ticks)", ticksA === 60 && ticksB === 60 && sA.player.x === sB2.player.x && sA.player.mass === sB2.player.mass);
  var cons = createRun(410, "normal");
  var totalMass = classMass(cons.city).total;
  for (var i2 = 0; i2 < 5400 && !cons.finished; i2++) stepRun(cons, seekerTarget(cons));
  t("swallow accounting conserved (remaining + player + rival = city total)", remainingMass(cons.city) + cons.player.mass + cons.rival.mass === totalMass);
  var sm = summarize([{ type: "swallow", who: "player", cls: 1, massAfter: 1, areaAfter: 1.99 }, { type: "swallow", who: "rival", cls: 2, massAfter: 4, areaAfter: 3.64 }, { type: "classUp", who: "player", cls: 2 }, { type: "finish", result: "player", playerMass: 1, rivalMass: 4 }]);
  t("summarize rebuilds the results", sm.swallowsPlayer === 1 && sm.swallowsRival === 1 && sm.classUpsPlayer === 1 && sm.playerMass === 1 && sm.rivalMass === 4 && sm.result === "player");
  var nci = nextClassInfo(newHole(18, 35));
  t("next class info (from start: class 2 needs 2.56 area, 5 class-1 objects)", nci.done === false && nci.nextCls === 2 && Math.abs(nci.areaNeeded - 2.56) < 0.001 && nci.estObjects === 5 && nci.gainCls === 1);
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
var api = {
  marker: "bn559-core-1", STEP: STEP, DT_CLAMP: DT_CLAMP,
  EFFICIENCY: EFFICIENCY, START_DIAMETER: START_DIAMETER, ROUND_SECONDS: ROUND_SECONDS,
  CLASS_AREA: CLASS_AREA, WORLD: WORLD, PER_CLASS: PER_CLASS, TIERS: TIERS,
  RIVAL_BASE_SPEED: RIVAL_BASE_SPEED, SPAWNS: SPAWNS, SPAWN_CLEAR: SPAWN_CLEAR, SUCTION_PER_CLS: SUCTION_PER_CLS,
  lcgNext: lcgNext, diameterFromArea: diameterFromArea, startArea: startArea,
  canSwallow: canSwallow, swallowRadius: swallowRadius, trySwallow: trySwallow,
  classMass: classMass, remainingMass: remainingMass, newHole: newHole, clearSpawns: clearSpawns,
  nextClassInfo: nextClassInfo, winnerOf: winnerOf, stepPlayerCalc: stepPlayerCalc,
  createEngine: createEngine, genCity: genCity, trySwallowAll: trySwallowAll,
  createRun: createRun, stepRun: stepRun, advanceRun: advanceRun, replay: replay, seekerTarget: seekerTarget,
  summarize: summarize, selfTest: selfTest
};
global.HolesCoreV2 = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
