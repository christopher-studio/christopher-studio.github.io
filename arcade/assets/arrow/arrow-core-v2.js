/* ===== BN-536: ArrowCoreV2 =====
   Clean-room rebuild of the Arrow Puzzle pure logic, following
   tile-rebuild-study/arrow-03-rebuild-spec.md (monotone peeling +
   Brightwell & Winkler 1991; arrow-01-best-deep.md).

   Removal is monotone: taking an arrow out never blocks another
   arrow, so solvability is decided by ONE linear peel (Kahn-style
   topological stripping), never by exponential search. The legacy
   core ran a bitmask DFS (2^n) and returned null both for "too
   big" (n > 20) and for "no solution" -- a solvable 21-arrow board
   measured null in the BN-536 learning round. Here peel() is
   ALWAYS status-tagged:
     { status: "solved" | "deadlocked", order?, jamGroups?, ... }
   and carries no size cap, so the confusion is structurally gone.

   Counting is a separate concern (linear extensions of a poset
   are #P-complete in general, Brightwell & Winkler): countOrders
   is a subset DP used ONLY as a difficulty measure, capped and
   honest about capping; it never decides solvability.

   Generation is a pure function of levelId: genLevel(tier,
   levelId) seeds mulberry32 with FNV-1a(levelId); the reverse
   construction + independent peel re-verification of the legacy
   generator are kept (the witness is the peel order itself).
   Every served level is measured (order count capped at 10,000,
   forced-move ratio and branch steps along the canonical peel,
   longest chain, blocked count, peel nodes) and must fall inside
   the frozen per-tier bands below (measured on 100 generated
   levels per tier in the BN-536 round; see STATUS-BN536 section
   4-2 for the observed ranges the bands were frozen from; after
   60 attempts the first witness-carrying level is served with
   measure.outOfBand set -- an unproven board is never served).

   The lab parts (isBoard / validateOrder / flowPreview / jam via
   Tarjan SCC) are the module 168 originals moved here verbatim in
   behaviour, so modules 82 and 168 share ONE implementation.
   No ambient randomness anywhere in this file.
   Marker: bn536-core-1. */
(function (root) {
"use strict";

function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function fnv(str) { var h = 0x811c9dc5; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }

var DIRS = [[-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1]];
var DIRNAMES = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

/* ---------- board primitives (single implementation) ---------- */
function isBoard(board) {
  if (!board || typeof board.w !== "number" || typeof board.h !== "number") return false;
  if (board.w < 1 || board.h < 1 || board.w > 12 || board.h > 12) return false;
  if (!Array.isArray(board.arrows)) return false;
  var seen = {};
  for (var i = 0; i < board.arrows.length; i++) {
    var a = board.arrows[i];
    if (!a || typeof a.idx !== "number" || typeof a.dir !== "number") return false;
    if (a.idx < 0 || a.idx >= board.w * board.h || a.dir < 0 || a.dir > 7) return false;
    if (seen[a.idx]) return false;
    seen[a.idx] = 1;
  }
  return true;
}
function occupancy(board) {
  var occ = new Int16Array(board.w * board.h).fill(-1);
  for (var i = 0; i < board.arrows.length; i++) occ[board.arrows[i].idx] = i;
  return occ;
}
function rayCells(board, pos) {
  var a = board.arrows[pos], w = board.w, h = board.h;
  var r = Math.floor(a.idx / w), c = a.idx % w, out = [];
  var dr = DIRS[a.dir][0], dc = DIRS[a.dir][1];
  r += dr; c += dc;
  while (r >= 0 && r < h && c >= 0 && c < w) { out.push(r * w + c); r += dr; c += dc; }
  return out;
}
function arrowsInRay(board, occ, pos) {
  return rayCells(board, pos).map(function (cell) { return occ[cell]; }).filter(function (p) { return p >= 0; });
}
function blocker(board, occ, pos) {
  var inRay = arrowsInRay(board, occ, pos);
  return inRay.length ? inRay[0] : -1;
}
function removableSet(board) {
  var occ = occupancy(board), out = [];
  for (var i = 0; i < board.arrows.length; i++) if (blocker(board, occ, i) < 0) out.push(i);
  return out;
}
/* blockers of pos in the CURRENT board: every arrow in its ray
   (all of them must leave before pos can). */
function blockersOf(board, pos) {
  var occ = occupancy(board);
  return arrowsInRay(board, occ, pos);
}

/* ---------- Tarjan SCC over the blocking graph ---------- */
function sccGroups(board) {
  var occ = occupancy(board);
  var deps = board.arrows.map(function (a, i) { return arrowsInRay(board, occ, i); });
  var index = 0, indices = {}, low = {}, onStack = {}, stack = [], groups = [];
  function strongconnect(v) {
    indices[v] = index; low[v] = index; index++;
    stack.push(v); onStack[v] = 1;
    deps[v].forEach(function (w) {
      if (indices[w] == null) { strongconnect(w); low[v] = Math.min(low[v], low[w]); }
      else if (onStack[w]) low[v] = Math.min(low[v], indices[w]);
    });
    if (low[v] === indices[v]) {
      var comp = [], w;
      do { w = stack.pop(); onStack[w] = 0; comp.push(w); } while (w !== v);
      if (comp.length > 1) groups.push(comp.sort(function (a, b) { return a - b; }));
    }
  }
  for (var i = 0; i < board.arrows.length; i++) if (indices[i] == null) strongconnect(i);
  groups.sort(function (a, b) { return a[0] - b[0]; });
  return groups;
}

/* ---------- the peel (the one and only solvability judge) ---------- */
/* Canonical peel: at each step remove the lowest-index removable
   arrow. Deterministic, so the witness order, the forced ratio
   and the branch count are properties of the board itself. */
function peel(board) {
  var n = board.arrows.length;
  var alive = board.arrows.map(function () { return true; });
  var order = [], nodes = 0, forcedSteps = 0, branchSteps = 0, steps = 0;
  while (true) {
    var sub = { w: board.w, h: board.h, arrows: [] }, map = [];
    board.arrows.forEach(function (a, i) { if (alive[i]) { map.push(i); sub.arrows.push(a); } });
    if (!sub.arrows.length) break;
    var rem = removableSet(sub);
    nodes += sub.arrows.length;
    if (!rem.length) break;
    steps++;
    if (rem.length === 1) forcedSteps++; else branchSteps++;
    var pick = map[rem[0]];
    alive[pick] = false;
    order.push(pick);
  }
  var remainingIdx = [];
  alive.forEach(function (a, i) { if (a) remainingIdx.push(i); });
  if (!remainingIdx.length) {
    return { status: "solved", order: order, nodes: nodes, steps: steps,
             forcedRatio: steps ? forcedSteps / steps : 1, branchSteps: branchSteps, forcedSteps: forcedSteps };
  }
  var remBoard = { w: board.w, h: board.h, arrows: remainingIdx.map(function (i) { return board.arrows[i]; }) };
  var groupsLocal = sccGroups(remBoard);
  var jamGroups = groupsLocal.map(function (g) { return g.map(function (li) { return remainingIdx[li]; }); });
  return { status: "deadlocked", order: order, remaining: remainingIdx, jamGroups: jamGroups,
           nodes: nodes, steps: steps, forcedRatio: steps ? forcedSteps / steps : 0, branchSteps: branchSteps, forcedSteps: forcedSteps };
}
function isDeadlocked(board) {
  return board.arrows.length > 0 && peel(board).status === "deadlocked";
}

/* ---------- longest dependency chain (legacy semantics, frozen) ---------- */
function longestChain(board) {
  var occ = occupancy(board);
  var deps = board.arrows.map(function (a, ai) { return arrowsInRay(board, occ, ai); });
  var memo = new Array(board.arrows.length).fill(-2);
  function depth(i, stack) {
    if (memo[i] !== -2) return memo[i];
    if (stack[i]) return -1000;
    stack[i] = 1;
    var best = 0;
    for (var k = 0; k < deps[i].length; k++) {
      var d = depth(deps[i][k], stack);
      if (d < 0) { stack[i] = 0; memo[i] = -1; return -1; }
      if (d + 1 > best) best = d + 1;
    }
    stack[i] = 0; memo[i] = best; return best;
  }
  var max = 0;
  for (var i = 0; i < board.arrows.length; i++) {
    var d = depth(i, {});
    if (d < 0) return -1;
    if (d > max) max = d;
  }
  return max;
}

/* ---------- counting (measure only, never a judge) ---------- */
/* Subset DP over removal prerequisites: arrow i may be removed
   once every arrow in its ray is gone. Counts linear extensions,
   capped; capped=true means "at least cap". n <= 22 (2^n states);
   larger boards are reported capped without running. */
function countOrders(board, cap) {
  cap = cap || 10000;
  var n = board.arrows.length;
  if (n === 0) return { count: 1, capped: false };
  if (n > 22) return { count: cap, capped: true, skipped: true };
  var occ = occupancy(board);
  var prereq = board.arrows.map(function (a, i) {
    var m = 0;
    arrowsInRay(board, occ, i).forEach(function (j) { m |= (1 << j); });
    return m;
  });
  var size = 1 << n;
  var dp = new Float64Array(size);
  dp[0] = 1;
  var hitCap = false;
  for (var mask = 0; mask < size; mask++) {
    var cur = dp[mask];
    if (!cur) continue;
    for (var i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      if ((prereq[i] & ~mask) !== 0) continue;
      var nm = mask | (1 << i);
      dp[nm] += cur;
      if (dp[nm] >= cap) { dp[nm] = cap; hitCap = true; }
    }
  }
  var total = dp[size - 1];
  return { count: total, capped: hitCap && total >= cap };
}

/* ---------- order validation (lab original, moved) ---------- */
function validateOrder(board, order) {
  if (!isBoard(board)) return { ok: false, reason: "bad-board" };
  if (!Array.isArray(order)) return { ok: false, reason: "bad-order" };
  var alive = board.arrows.map(function () { return true; }), seen = {};
  for (var s = 0; s < order.length; s++) {
    var pos = order[s];
    if (typeof pos !== "number" || pos < 0 || pos >= board.arrows.length) return { ok: false, reason: "bad-arrow", at: s };
    if (seen[pos]) return { ok: false, reason: "repeat-arrow", at: s };
    seen[pos] = 1;
    var sub = { w: board.w, h: board.h, arrows: [] }, map = [];
    board.arrows.forEach(function (a, i) { if (alive[i]) { map.push(i); sub.arrows.push(a); } });
    var subPos = map.indexOf(pos);
    var occ = occupancy(sub);
    if (blocker(sub, occ, subPos) >= 0) return { ok: false, reason: "not-removable", at: s };
    alive[pos] = false;
  }
  return { ok: true, complete: order.length === board.arrows.length };
}

/* ---------- flow preview (lab original, moved; no verdict) ---------- */
function flowPreview(board, pos) {
  if (!isBoard(board)) return { ok: false, reason: "bad-board" };
  if (typeof pos !== "number" || pos < 0 || pos >= board.arrows.length) return { ok: false, reason: "bad-arrow" };
  var occ = occupancy(board);
  var chain = [], steps = [], seen = {}, cur = pos, end = "edge", cycleAt = -1;
  while (true) {
    if (seen[cur]) { end = "cycle"; cycleAt = cur; break; }
    seen[cur] = 1; chain.push(cur);
    var nxt = blocker(board, occ, cur);
    steps.push({ pos: cur, idx: board.arrows[cur].idx, dir: DIRNAMES[board.arrows[cur].dir],
                 ray: rayCells(board, cur), inRay: arrowsInRay(board, occ, cur), next: nxt });
    if (nxt < 0) break;
    cur = nxt;
  }
  return { ok: true, start: pos, chain: chain, steps: steps, end: end, cycleAt: cycleAt, length: chain.length };
}
function flowMap(board) {
  if (!isBoard(board)) return { ok: false, reason: "bad-board" };
  var flows = [], maxChain = 0, edge = 0, cycle = 0;
  for (var i = 0; i < board.arrows.length; i++) {
    var f = flowPreview(board, i);
    flows.push({ pos: i, chain: f.chain, end: f.end, length: f.length });
    if (f.length > maxChain) maxChain = f.length;
    if (f.end === "cycle") cycle++; else edge++;
  }
  return { ok: true, flows: flows, maxChain: maxChain, toEdge: edge, toCycle: cycle };
}

/* ---------- jam display (lab original, moved; state only) ---------- */
function jam(board) {
  if (!isBoard(board)) return { ok: false, reason: "bad-board" };
  var groups = sccGroups(board);
  var rem = removableSet(board);
  return { ok: true, deadlocked: board.arrows.length > 0 && rem.length === 0,
           removableCount: rem.length, groups: groups,
           jammed: groups.reduce(function (acc, g) { return acc.concat(g); }, []) };
}

/* ---------- generation (reverse construction, seeded) ---------- */
var TIERS = {
  easy:   { w: 4, h: 4, count: [6, 8],   dirs: [0, 2, 4, 6],          minBlocked: 2, minChain: 1 },
  normal: { w: 5, h: 5, count: [10, 13], dirs: [0, 2, 4, 6],          minBlocked: 4, minChain: 2 },
  hard:   { w: 6, h: 6, count: [14, 18], dirs: [0, 1, 2, 3, 4, 5, 6, 7], minBlocked: 6, minChain: 3 }
};
/* Frozen measure bands (BN-536 round, 100 levels/tier measured;
   STATUS-BN536 section 4-2). Observed forced-ratio ranges:
   easy 0.125-0.500 / normal 0.077-0.417 / hard 0.056-0.357 --
   bands are those ranges widened slightly, so retries are rare.
   The order count saturated the 10,000 cap on every normal and
   hard level (and 14% of easy), so per the spec section 4-2
   monotonicity rule it is reported in the measure but is NOT a
   band criterion. */
var BANDS = {
  easy:   { forced: [0.10, 0.55] },
  normal: { forced: [0.05, 0.47] },
  hard:   { forced: [0.03, 0.41] }
};
function construct(rng, spec) {
  function ri(a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  var target = ri(spec.count[0], spec.count[1]);
  var board = { w: spec.w, h: spec.h, arrows: [] };
  var used = new Uint8Array(spec.w * spec.h);
  var attempts = 0;
  while (board.arrows.length < target && attempts < 400) {
    attempts++;
    var idx = ri(0, spec.w * spec.h - 1);
    if (used[idx]) continue;
    var dir = spec.dirs[ri(0, spec.dirs.length - 1)];
    board.arrows.push({ idx: idx, dir: dir });
    var occ = occupancy(board);
    if (blocker(board, occ, board.arrows.length - 1) >= 0) { board.arrows.pop(); continue; }
    used[idx] = 1;
  }
  return board.arrows.length >= spec.count[0] ? board : null;
}
function measure(board) {
  var p = peel(board);
  var co = countOrders(board, 10000);
  var rem = removableSet(board);
  return { orders: co.count, ordersCapped: co.capped, forcedRatio: p.forcedRatio,
           branchSteps: p.branchSteps, chain: longestChain(board),
           blocked: board.arrows.length - rem.length, peelNodes: p.nodes };
}
function inBand(tier, m) {
  var b = BANDS[tier];
  if (!b) return true;
  return m.forcedRatio >= b.forced[0] && m.forcedRatio <= b.forced[1];
}
function genLevel(tier, levelId) {
  var spec = TIERS[tier];
  if (!spec) return null;
  var rng = mulberry32(fnv(String(levelId)));
  var first = null;
  for (var t = 0; t < 200; t++) {
    var board = construct(rng, spec);
    if (!board) continue;
    var rem = removableSet(board);
    var blocked = board.arrows.length - rem.length;
    if (blocked < spec.minBlocked) continue;
    var chain = longestChain(board);
    if (chain < spec.minChain) continue;
    var p = peel(board);
    if (p.status !== "solved") continue;
    var lv = { tier: tier, levelId: String(levelId), w: board.w, h: board.h,
               arrows: board.arrows.map(function (a) { return { idx: a.idx, dir: a.dir }; }),
               solution: p.order.slice(), blocked: blocked, chain: chain };
    lv.measure = measure(board);
    lv.measure.outOfBand = !inBand(tier, lv.measure);
    if (!first) first = lv;
    if (!lv.measure.outOfBand) return lv;
    if (t >= 59 && first) return first;
  }
  return first;
}
function dailyLevel(dateStr) {
  var ds = String(dateStr || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ds)) return { ok: false, reason: "bad-date" };
  var levelId = "daily-" + ds;
  var lv = genLevel("normal", levelId);
  if (!lv) return { ok: false, reason: "gen-failed" };
  return { ok: true, date: ds, levelId: levelId, level: lv };
}

root.ArrowCoreV2 = {
  marker: "bn536-core-1",
  DIRS: DIRS, DIRNAMES: DIRNAMES, TIERS: TIERS, BANDS: BANDS,
  isBoard: isBoard, occupancy: occupancy, rayCells: rayCells, arrowsInRay: arrowsInRay,
  blocker: blocker, blockersOf: blockersOf, removableSet: removableSet,
  peel: peel, isDeadlocked: isDeadlocked, longestChain: longestChain,
  countOrders: countOrders, validateOrder: validateOrder,
  flowPreview: flowPreview, flowMap: flowMap, jam: jam, sccGroups: sccGroups,
  measure: measure, genLevel: genLevel, dailyLevel: dailyLevel
};
})(typeof window !== "undefined" ? window : globalThis);
