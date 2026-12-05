/* ===== TunnelCoreV2 (BN-557) =====
   Pure logic core for Tunnel Rush, rebuilt from the BN-557 spec
   (tunnelrush-03-rebuild-spec.md). No DOM, no real clock, no
   ambient randomness: the course (obstacle rows + gate rings)
   is generated from the run's seeded LCG on two separated
   channels, and the timing (speed ramp / player physics /
   centre lag) advances on a fixed step, so the same seed +
   the same per-step input column reproduces the same event
   column.
   Frozen (unchanged from the legacy shell, module 85): GRID 5,
   PR 0.16, HITBOX 0.85, MAXMOVE 2, TIERS (easy blockProb 0.30 /
   maxBlocks 2, normal 0.42 / 3, hard 0.52 / 4), SPEED (easy
   13 + 0.20/s cap 30, normal 17 + 0.30 cap 42, hard 21 + 0.42
   cap 54), ROW_FIRST 150 / ROW_GAP 36, GOAL_M 1000, gates every
   250 m (radius 0.40, PERFECT centre 0.15, bloom x1.13 for
   1.2 s), turbo x1.3, the near-miss line edgeGap < PR + 0.10
   (= 0.26, PERFECT adds +2 near misses), the drag feel
   (sensitivity 2.4, velocity decay exp(-3.2/s), centre lag
   7/s, position clamp +-0.92, velocity cap 3.4), generation by
   reachability propagation (stepReach, 60 attempts, empty-row
   fallback), collision (circle vs 0.85-shrunk rect, closest
   point), settlement (goal only: tunnelGoal 10 pts x difficulty
   multiplier, module 26 is the canonical table -- the core
   never pays), the state machine, controls, art, the rules
   text and the public face __tunnelrush.
   Changed here, per spec section 4 inventory (frozen
   2026-12-05):
   (1) the fixed step is 1/60 s with an accumulator -- the step
   IS the legacy 60 Hz frame, so the legacy per-second rates
   become per-step constants verbatim (decay exp(-3.2 x STEP),
   lag min(1, 7 x STEP), speed ramp on tick time); the legacy
   50 ms frame clamp stays as the most physics time one frame
   may advance;
   (2) the core rng is the lab-lineage LCG
   (1664525 / 1013904223), the same judgement as BN-551..556:
   the tunnelrush lab (module 181) publishes no rng sequence
   (its themes are a distance computation, a separate lineage),
   so the LCG keeps every published lab sample (tunnelSpec)
   intact while making the course reproducible. The fixed
   vectors of the learning round were measured with exactly
   this LCG (seed 410: easy rngState 485589158, normal
   2735850018, hard 38205046 after 8 rows);
   (3) determinism covers the course generation AND the gate
   column AND the timing / input column: the same seed + the
   same per-step inputs reproduce the full event column. Rows
   and gates draw from SEPARATED rng channels (TUNRUN style):
   the gate channel is seeded seed XOR 0x9E3779B9, so gate
   draws never shift the row column (asserted in selfTest).
   Endless extension inherits the reachability set: genRows
   continues from the engine's live reach set, so the chunk
   boundary no longer restarts from all-cells-free and the
   reachability guarantee holds across boundaries (asserted
   over 600 + 300 rows in selfTest). Presentation draws
   (audio noise buffer, screen shake, wall-light flicker
   seeds, wind) stay outside the seed;
   (4) records flow through core events: rowPass {row, gap} /
   nearMiss {row} / gate {dist, perfect} / goal {} /
   crash {row, dist}; summarize() is a pure function of the
   event list and rebuilds the results fields. The lab's
   recordRun (module 181, waveOf over the gap column) is
   connected from the shell through an idempotent mapping
   (run id = seed + run counter, gaps mapped from the core
   event column); BN-319 / BN-417 public faces are untouched.
   The core never pays;
   (5) a minimal run save is NEW: {seed, tier, turbo, dist,
   rowIdx, rngState} (the shell also carries its tick count
   and near-miss count alongside, backward compatible). On
   restore the course is regenerated from the seed
   (deterministic, so it is the same course), dist / rowIdx /
   elapsed ticks are re-applied and the player position /
   velocity / lag restart at the centre -- that is the
   restore semantics, stated here and in the STATUS. There
   was no legacy run save (leaving mid-run used to drop the
   run);
   (6) difficulty text agrees with the canonical table as
   shipped: module 26 tunnelGoal is 10 pts with the
   difficulty multiplier, and both the rules screen and
   module 85's noteLine already publish exactly that
   (1,000 m for 10 coins, difficulty multiplier applies) --
   this is the no-text-change branch, nothing is edited.
   Marker: bn557-core-1. */
(function (global) {
"use strict";
var STEP = 1 / 60, DT_CLAMP = 0.05;
var GRID = 5, PR = 0.16, HITBOX = 0.85, MAXMOVE = 2;
var TIERS = {
  easy:   { blockProb: 0.30, maxBlocks: 2 },
  normal: { blockProb: 0.42, maxBlocks: 3 },
  hard:   { blockProb: 0.52, maxBlocks: 4 }
};
var SPEED = {
  easy:   { base: 13, ramp: 0.20, cap: 30 },
  normal: { base: 17, ramp: 0.30, cap: 42 },
  hard:   { base: 21, ramp: 0.42, cap: 54 }
};
var ROW_FIRST = 150, ROW_GAP = 36, GOAL_M = 1000;
var GATE_EVERY = 250, GATE_R = 0.40, PERFECT_R = 0.15;
var TURBO_MUL = 1.3, BLOOM_MUL = 1.13, BLOOM_SEC = 1.2, NEAR_GAP = 0.26;
var DRAG = 2.4, DECAY = 3.2, LAG = 7, POS_LIM = 0.92, VEL_CAP = 3.4;
var GATE_SEED_XOR = 0x9E3779B9;
function lcgNext(state) { return (Math.imul(1664525, state | 0) + 1013904223) >>> 0; }
function cellCenter(i) { return -0.8 + (i % GRID) * 0.4; }
function cellCenterY(i) { return -0.8 + Math.floor(i / GRID) * 0.4; }
function rowFromCells(cells) {
  var blocks = cells.map(function (ci) { return { x: cellCenter(ci), y: cellCenterY(ci), w: 0.4, h: 0.4 }; });
  return { blocked: cells.slice(), blocks: blocks };
}
function stepReach(cur, row) {
  var blocked = new Set(row.blocked);
  var next = [];
  for (var cc = 0; cc < GRID * GRID; cc++) {
    if (blocked.has(cc)) continue;
    for (var k = 0; k < cur.length; k++) {
      var dx = Math.abs(cc % GRID - cur[k] % GRID);
      var dy = Math.abs(Math.floor(cc / GRID) - Math.floor(cur[k] / GRID));
      if (Math.max(dx, dy) <= MAXMOVE) { next.push(cc); break; }
    }
  }
  return next.length ? next : null;
}
function reachable(rows) {
  var cur = [];
  for (var c = 0; c < GRID * GRID; c++) cur.push(c);
  for (var r = 0; r < rows.length; r++) {
    var n = stepReach(cur, rows[r]);
    if (!n) return false;
    cur = n;
  }
  return true;
}
function crashes(row, px, py) {
  for (var i = 0; i < row.blocks.length; i++) {
    var b = row.blocks[i];
    var hw = b.w / 2 * HITBOX, hh = b.h / 2 * HITBOX;
    var dx = Math.abs(px - b.x), dy = Math.abs(py - b.y);
    var cx = Math.max(dx - hw, 0), cy = Math.max(dy - hh, 0);
    if (cx * cx + cy * cy < PR * PR) return true;
  }
  return false;
}
function edgeGap(row, px, py) {
  var best = Infinity;
  for (var i = 0; i < row.blocks.length; i++) {
    var b = row.blocks[i];
    var hw = b.w / 2 * HITBOX, hh = b.h / 2 * HITBOX;
    var dx = Math.abs(px - b.x), dy = Math.abs(py - b.y);
    var cx = Math.max(dx - hw, 0), cy = Math.max(dy - hh, 0);
    var d = Math.sqrt(cx * cx + cy * cy);
    if (d < best) best = d;
  }
  return best;
}
function rowDist(i) { return ROW_FIRST + i * ROW_GAP; }
function speedAt(tier, ticks, turbo, bloom) {
  var sp = SPEED[tier] || SPEED.easy;
  var v = Math.min(sp.cap, sp.base + sp.ramp * (ticks * STEP));
  if (turbo) v *= TURBO_MUL;
  if (bloom) v *= BLOOM_MUL;
  return v;
}
function createEngine(seed) {
  var rowState = seed >>> 0;
  var gateState = (seed ^ GATE_SEED_XOR) >>> 0;
  var reach = null; /* live reach set for chunk-continuous generation */
  function rng() { rowState = lcgNext(rowState); return rowState / 4294967296; }
  function grng() { gateState = lcgNext(gateState); return gateState / 4294967296; }
  function ri(a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function allCells() { var a = []; for (var i = 0; i < GRID * GRID; i++) a.push(i); return a; }
  /* Legacy genRows algorithm verbatim (same rng consumption
     order), except the reach set is carried on the engine so
     chunk extension inherits it instead of restarting free. */
  function genRows(tier, count) {
    var spec = TIERS[tier];
    if (!spec) return null;
    var rows = [];
    var cur = reach ? reach.slice() : allCells();
    for (var r = 0; r < count; r++) {
      var accepted = null, nextSet = null;
      for (var attempt = 0; attempt < 60 && !accepted; attempt++) {
        var nBlocks = ri(0, spec.maxBlocks);
        var cells = new Set();
        while (cells.size < nBlocks) {
          var ci = ri(0, GRID * GRID - 1);
          if (rng() < spec.blockProb + 0.35) cells.add(ci);
        }
        var cand = rowFromCells(Array.from(cells));
        var ns = stepReach(cur, cand);
        if (ns) { accepted = cand; nextSet = ns; }
      }
      if (!accepted) { accepted = rowFromCells([]); nextSet = stepReach(cur, accepted); }
      rows.push(accepted);
      cur = nextSet;
    }
    reach = cur;
    return rows;
  }
  function genGate(dist) {
    var a = grng() * Math.PI * 2;
    return { dist: dist, x: Math.cos(a) * 0.45, y: Math.sin(a) * 0.45, r: GATE_R };
  }
  function genGates(upToDist) {
    var gates = [];
    for (var d = GATE_EVERY; d <= upToDist; d += GATE_EVERY) gates.push(genGate(d));
    return gates;
  }
  return {
    GRID: GRID, PR: PR, HITBOX: HITBOX, MAXMOVE: MAXMOVE, TIERS: TIERS,
    cellCenter: cellCenter, cellCenterY: cellCenterY, rowFromCells: rowFromCells,
    reachable: reachable, stepReach: stepReach, genRows: genRows, crashes: crashes, edgeGap: edgeGap,
    genGate: genGate, genGates: genGates,
    seed: seed >>> 0,
    rngState: function () { return rowState >>> 0; },
    gateRngState: function () { return gateState >>> 0; },
    reachSet: function () { return reach ? reach.slice() : null; }
  };
}
function createCourse(seed, tier, count) {
  var e = createEngine(seed);
  var rows = e.genRows(tier, count || 600);
  var upTo = rowDist((count || 600) - 1);
  var gates = e.genGates(upTo);
  return { rows: rows, gates: gates, rngState: e.rngState(), gateRngState: e.gateRngState(), engine: e };
}
/* Fixed-step player physics: one step of the legacy shell
   model (impulse -> integrate -> exp decay -> clamp -> lag). */
function newPlayer() { return { px: 0, py: 0, pvx: 0, pvy: 0, lagX: 0, lagY: 0 }; }
function stepPlayer(p, ix, iy) {
  if (typeof ix === "number") p.pvx += ix;
  if (typeof iy === "number") p.pvy += iy;
  if (p.pvx > VEL_CAP) p.pvx = VEL_CAP; if (p.pvx < -VEL_CAP) p.pvx = -VEL_CAP;
  if (p.pvy > VEL_CAP) p.pvy = VEL_CAP; if (p.pvy < -VEL_CAP) p.pvy = -VEL_CAP;
  p.px += p.pvx * STEP; p.py += p.pvy * STEP;
  var decay = Math.exp(-STEP * DECAY);
  p.pvx *= decay; p.pvy *= decay;
  if (p.px > POS_LIM) { p.px = POS_LIM; p.pvx = Math.min(p.pvx, 0); }
  if (p.px < -POS_LIM) { p.px = -POS_LIM; p.pvx = Math.max(p.pvx, 0); }
  if (p.py > POS_LIM) { p.py = POS_LIM; p.pvy = Math.min(p.pvy, 0); }
  if (p.py < -POS_LIM) { p.py = -POS_LIM; p.pvy = Math.max(p.pvy, 0); }
  var lagK = Math.min(1, STEP * LAG);
  p.lagX += (p.px - p.lagX) * lagK;
  p.lagY += (p.py - p.lagY) * lagK;
  return p;
}
function newTiming() { return { player: newPlayer(), dist: 0, ticks: 0, acc: 0 }; }
/* Advance a bare player by dt in fixed steps (accumulator);
   input is a constant per-step impulse {x, y} or null. */
function advancePlayer(st, dt, tier, turbo, bloom, impulse) {
  st.acc += Math.min(Math.max(dt || 0, 0), DT_CLAMP);
  var n = 0;
  while (st.acc >= STEP) {
    st.acc -= STEP;
    stepPlayer(st.player, impulse ? impulse.x : 0, impulse ? impulse.y : 0);
    st.dist += speedAt(tier, st.ticks, turbo, bloom) * STEP;
    st.ticks++;
    n++;
  }
  return n;
}
/* A deterministic headless run: same seed + same per-step
   input column ({x, y} velocity impulses) -> same events. */
function replay(seed, tier, inputs, opts) {
  opts = opts || {};
  var course = createCourse(seed, tier, 600);
  var rows = course.rows, gates = course.gates;
  var eng = course.engine;
  var p = newPlayer();
  var dist = 0, rowIdx = 0, gateIdx = 0, reach = null;
  var events = [], nearMiss = 0, goal = false, over = false;
  var bloomTicks = 0;
  var all = []; for (var c = 0; c < GRID * GRID; c++) all.push(c);
  reach = all;
  for (var i = 0; i < inputs.length && !over; i++) {
    var inp = inputs[i] || {};
    stepPlayer(p, inp.x || 0, inp.y || 0);
    var v = speedAt(tier, i, !!opts.turbo, bloomTicks > 0);
    dist += v * STEP;
    if (bloomTicks > 0) bloomTicks--;
    if (!goal && dist >= GOAL_M) { goal = true; events.push({ type: "goal", dist: Math.floor(dist) }); }
    while (gateIdx < gates.length && gates[gateIdx].dist <= dist) {
      var g = gates[gateIdx]; gateIdx++;
      var gd = Math.hypot(p.px - g.x, p.py - g.y);
      if (gd <= g.r) {
        bloomTicks = Math.round(BLOOM_SEC / STEP);
        var perfect = gd <= PERFECT_R;
        if (perfect) nearMiss += 2;
        events.push({ type: "gate", dist: g.dist, perfect: perfect });
      }
    }
    while (rowIdx < rows.length && rowDist(rowIdx) <= dist) {
      var row = rows[rowIdx];
      var nxt = eng.stepReach(reach, row);
      if (eng.crashes(row, p.px, p.py)) {
        events.push({ type: "crash", row: rowIdx, dist: Math.floor(dist) });
        rowIdx++;
        over = true;
        break;
      }
      var gap = row.blocks.length ? eng.edgeGap(row, p.px, p.py) : Infinity;
      events.push({ type: "rowPass", row: rowIdx, gap: gap === Infinity ? 9 : Math.round(gap * 1000) / 1000 });
      if (row.blocks.length && gap < NEAR_GAP) { nearMiss++; events.push({ type: "nearMiss", row: rowIdx }); }
      reach = nxt || reach;
      rowIdx++;
      if (rowIdx > rows.length - 80) { rows = rows.concat(eng.genRows(tier, 300)); }
    }
  }
  return { events: events, dist: Math.floor(dist), nearMiss: nearMiss, goal: goal, crashed: over, rowIdx: rowIdx, ticks: inputs.length, rngState: eng.rngState(), gateRngState: eng.gateRngState() };
}
function summarize(events) {
  var out = { dist: 0, rowsPassed: 0, nearMiss: 0, gates: 0, perfects: 0, goal: false, crashed: false, crashRow: -1, gaps: [] };
  (events || []).forEach(function (ev) {
    if (!ev) return;
    if (ev.type === "rowPass") { out.rowsPassed++; if (typeof ev.gap === "number") out.gaps.push(ev.gap); }
    else if (ev.type === "nearMiss") out.nearMiss++;
    else if (ev.type === "gate") { out.gates++; if (ev.perfect) { out.perfects++; out.nearMiss += 2; } if (typeof ev.dist === "number" && ev.dist > out.dist) out.dist = ev.dist; }
    else if (ev.type === "goal") { out.goal = true; if (typeof ev.dist === "number" && ev.dist > out.dist) out.dist = ev.dist; }
    else if (ev.type === "crash") { out.crashed = true; out.crashRow = ev.row; if (typeof ev.dist === "number" && ev.dist > out.dist) out.dist = ev.dist; }
  });
  return out;
}
function avgBlocks(tier, seed, count) {
  var e = createEngine(seed);
  var rows = e.genRows(tier, count || 200);
  if (!rows || !rows.length) return 0;
  var tot = 0;
  rows.forEach(function (r) { tot += r.blocked.length; });
  return tot / rows.length;
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  t("tables frozen", GRID === 5 && PR === 0.16 && HITBOX === 0.85 && MAXMOVE === 2 && TIERS.easy.blockProb === 0.30 && TIERS.easy.maxBlocks === 2 && TIERS.normal.blockProb === 0.42 && TIERS.normal.maxBlocks === 3 && TIERS.hard.blockProb === 0.52 && TIERS.hard.maxBlocks === 4 && SPEED.easy.base === 13 && SPEED.easy.ramp === 0.20 && SPEED.easy.cap === 30 && SPEED.normal.base === 17 && SPEED.hard.cap === 54 && ROW_FIRST === 150 && ROW_GAP === 36 && GOAL_M === 1000 && GATE_EVERY === 250 && GATE_R === 0.40 && PERFECT_R === 0.15 && TURBO_MUL === 1.3 && BLOOM_MUL === 1.13 && BLOOM_SEC === 1.2 && NEAR_GAP === 0.26);
  t("step + clamp", STEP === 1 / 60 && DT_CLAMP === 0.05);
  var ve = createCourse(410, "easy", 8), vn = createCourse(410, "normal", 8), vh = createCourse(410, "hard", 8);
  t("seed 410 fixed vectors (rngState per tier)", ve.rngState === 485589158 && vn.rngState === 2735850018 && vh.rngState === 38205046);
  t("seed 410 normal sample rows", JSON.stringify(vn.rows.slice(0, 4).map(function (r) { return r.blocked; })) === JSON.stringify([[11], [15, 1, 2], [12, 3, 15], [20, 21]]));
  t("seed 410 courses reachable", reachable(ve.rows) && reachable(vn.rows) && reachable(vh.rows));
  var c1 = createCourse(777, "normal", 120), c2 = createCourse(777, "normal", 120);
  t("course deterministic (rows + gates)", JSON.stringify(c1.rows) === JSON.stringify(c2.rows) && JSON.stringify(c1.gates) === JSON.stringify(c2.gates) && c1.rngState === c2.rngState && c1.gateRngState === c2.gateRngState);
  var rowsOnly = createEngine(777); rowsOnly.genRows("normal", 120);
  t("gate channel separated (row rngState untouched by gates)", rowsOnly.rngState() === c1.rngState);
  var ext = createEngine(99); var first = ext.genRows("hard", 600); var more = ext.genRows("hard", 300);
  t("chunk boundary keeps the guarantee (600 + 300 inherited reach)", reachable(first.concat(more)));
  t("speed table at tick time", speedAt("easy", 0, false, false) === 13 && speedAt("normal", 600, false, false) === 20 && speedAt("hard", 6000, false, false) === 54 && Math.abs(speedAt("easy", 0, true, false) - 16.9) < 1e-9 && Math.abs(speedAt("easy", 0, false, true) - 14.69) < 1e-9);
  var be = createEngine(5); var brow = be.rowFromCells([12]);
  t("collision soundness (block centre crashes, free centre does not)", crashes(brow, cellCenter(12), cellCenterY(12)) === true && crashes(brow, cellCenter(0), cellCenterY(0)) === false && crashes(be.rowFromCells([]), 0, 0) === false);
  function adv(hz) { var st = newTiming(); var per = 1 / hz; for (var q = 0; q < hz; q++) advancePlayer(st, per, "normal", false, false, { x: 0.3, y: 0 }); return st; }
  var a20 = adv(20), a30 = adv(30), a60 = adv(60), a120 = adv(120);
  t("timing frame-split invariant (20/30/60/120 Hz)", a20.ticks === 60 && a30.ticks === 60 && a60.ticks === 60 && a120.ticks === 60 && Math.abs(a20.player.px - a60.player.px) < 1e-9 && Math.abs(a120.player.px - a60.player.px) < 1e-9 && Math.abs(a20.dist - a60.dist) < 1e-9);
  var inputs = [];
  for (var i = 0; i < 300; i++) inputs.push({ x: i % 7 === 0 ? 0.8 : 0, y: i % 11 === 0 ? -0.5 : 0 });
  var r1 = replay(4242, "normal", inputs), r2 = replay(4242, "normal", inputs);
  t("replay deterministic (seed + input column)", JSON.stringify(r1) === JSON.stringify(r2));
  var sm = summarize([{ type: "rowPass", row: 0, gap: 0.5 }, { type: "rowPass", row: 1, gap: 0.2 }, { type: "nearMiss", row: 1 }, { type: "gate", dist: 250, perfect: true }, { type: "goal", dist: 1000 }, { type: "crash", row: 9, dist: 1200 }]);
  t("summarize rebuilds the results", sm.rowsPassed === 2 && sm.nearMiss === 3 && sm.gates === 1 && sm.perfects === 1 && sm.goal && sm.crashed && sm.crashRow === 9 && sm.gaps.length === 2 && sm.dist === 1200);
  var avg = avgBlocks("easy", 7, 200);
  t("block distribution near the learning sample (easy seed 7 avg 0.99)", Math.abs(avg - 0.99) < 0.35);
  /* termination / reachability of a full course: steering the
     player onto a reachable free cell at every row never
     crashes and the goal distance is crossed */
  var se = createEngine(2024); var srows = se.genRows("easy", 600); var sgates = se.genGates(rowDist(599));
  var sp = newPlayer(); var sreach = []; for (var cc = 0; cc < 25; cc++) sreach.push(cc);
  var sdist = 0, sidx = 0, sOk = true, sTicks = 0;
  while (sdist < GOAL_M && sTicks < 60 * 300) {
    var sv = speedAt("easy", sTicks, false, false);
    sdist += sv * STEP; sTicks++;
    while (sidx < srows.length && rowDist(sidx) <= sdist) {
      var srow = srows[sidx];
      var snxt = se.stepReach(sreach, srow);
      if (!snxt) { sOk = false; break; }
      sp.px = se.cellCenter(snxt[0]); sp.py = se.cellCenterY(snxt[0]);
      if (se.crashes(srow, sp.px, sp.py)) { sOk = false; break; }
      sreach = snxt; sidx++;
    }
    if (!sOk) break;
  }
  t("safe steering crosses the goal without crashing", sOk && sdist >= GOAL_M && sidx > 20);
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
var api = {
  marker: "bn557-core-1", STEP: STEP, DT_CLAMP: DT_CLAMP,
  GRID: GRID, PR: PR, HITBOX: HITBOX, MAXMOVE: MAXMOVE, TIERS: TIERS, SPEED: SPEED,
  ROW_FIRST: ROW_FIRST, ROW_GAP: ROW_GAP, GOAL_M: GOAL_M,
  GATE_EVERY: GATE_EVERY, GATE_R: GATE_R, PERFECT_R: PERFECT_R,
  TURBO_MUL: TURBO_MUL, BLOOM_MUL: BLOOM_MUL, BLOOM_SEC: BLOOM_SEC, NEAR_GAP: NEAR_GAP,
  DRAG: DRAG, DECAY: DECAY, LAG: LAG, POS_LIM: POS_LIM, VEL_CAP: VEL_CAP,
  lcgNext: lcgNext, cellCenter: cellCenter, cellCenterY: cellCenterY, rowFromCells: rowFromCells,
  stepReach: stepReach, reachable: reachable, crashes: crashes, edgeGap: edgeGap, rowDist: rowDist, speedAt: speedAt,
  createEngine: createEngine, createCourse: createCourse,
  newPlayer: newPlayer, stepPlayer: stepPlayer, newTiming: newTiming, advancePlayer: advancePlayer,
  replay: replay, summarize: summarize, avgBlocks: avgBlocks, selfTest: selfTest
};
global.TunnelCoreV2 = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
