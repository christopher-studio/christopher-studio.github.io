/* ===== BN-535: HitokakiCoreV2 =====
   Clean-room rebuild of the Hitokaki (one-stroke Hamiltonian fill)
   pure logic, following tile-rebuild-study/hitokaki-03-rebuild-spec.md
   (IPS 1982 + Numberlink solver lineage; hitokaki-01-best-deep.md).

   The core owns ONE explorer: a backtracking Hamiltonian-path search
   with the legacy prunes (bipartite parity pre-check, remainder
   connectivity, effective-degree prune, Warnsdorff ordering) whose
   result is ALWAYS status-tagged:
     { status: "found" | "none" | "unknown", ... }
   "none" is returned only when the search ran to completion and
   proved no completion exists; a node-budget exhaustion is always
   "unknown" and proves nothing. This fixes the legacy proveDead
   defect (module 81: solve() returned null both for proven-none and
   for budget exhaustion, so proveDead reported a completable prefix
   as dead at budget 1 -- measured in the BN-535 learning round).

   Generation is a pure function of levelId: genLevel(tier, levelId)
   seeds mulberry32 with FNV-1a(levelId), so the same levelId always
   reproduces the same board, witness and measures, and the shell
   settles on the levelId as the canonical key. Every generated level
   is measured at serve time (solution count capped at 20, forced-move
   ratio and branch points along the witness, explorer nodes) and
   must fall inside the frozen per-tier bands below (measured on 100
   legacy levels per tier in the BN-535 round; the solution count
   saturated the cap on every tier, so per spec section 4-2 it is
   reported but is NOT a band criterion -- a measure that does not
   separate the tiers is dropped as a criterion, not faked).
   Frozen bands: easy forced [0.30,0.65] branch [0,4];
   normal forced [0.25,0.60] branch [0,6];
   hard forced [0.20,0.58] branch [0,10].
   (Observed legacy ranges: forced easy 0.368-0.600 / normal
   0.310-0.560 / hard 0.268-0.548; branch easy 0-3 / normal 0-5 /
   hard 0-8. Bands are the observed ranges widened slightly, so
   retries are rare; after 60 attempts the first valid witness level
   is served with measure.outOfBand set, never an unproven board.)

   The ultra bank (24 unique-solution boards) is the BN-222 data,
   carried over verbatim; serving re-proves uniqueness with the
   explorer before handing a board out. The daily level is the
   BN-403 lab construction (boustrophedon snake + hash flips),
   moved here unchanged so the lab and the shell share one source.
   No ambient randomness anywhere in this file.
   Marker: bn535-core-1. */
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

/* ---------- shapes ---------- */
function rectShape(w, h) { var open = new Uint8Array(w * h); for (var i = 0; i < open.length; i++) open[i] = 1; return { w: w, h: h, open: open }; }
function notchShape(rng, w, h) {
  var s = rectShape(w, h);
  var corner = Math.floor(rng() * 4);
  var r0 = corner < 2 ? 0 : h - 2, c0 = corner % 2 === 0 ? 0 : w - 2;
  for (var r = r0; r < r0 + 2; r++) for (var c = c0; c < c0 + 2; c++) s.open[r * w + c] = 0;
  return s;
}
function donutShape(rng, w, h) {
  var s = rectShape(w, h);
  var r0 = 1 + Math.floor(rng() * (h - 3)), c0 = 1 + Math.floor(rng() * (w - 3));
  for (var r = r0; r < r0 + 2; r++) for (var c = c0; c < c0 + 2; c++) s.open[r * w + c] = 0;
  return s;
}
function makeShape(rng, kind, w, h) { if (kind === "notch") return notchShape(rng, w, h); if (kind === "donut") return donutShape(rng, w, h); return rectShape(w, h); }
function openCells(shape) { var out = []; for (var i = 0; i < shape.open.length; i++) if (shape.open[i]) out.push(i); return out; }
function neighbours(shape, idx) {
  var w = shape.w, h = shape.h, r = Math.floor(idx / w), c = idx % w, out = [];
  if (r > 0 && shape.open[idx - w]) out.push(idx - w);
  if (r < h - 1 && shape.open[idx + w]) out.push(idx + w);
  if (c > 0 && shape.open[idx - 1]) out.push(idx - 1);
  if (c < w - 1 && shape.open[idx + 1]) out.push(idx + 1);
  return out;
}
function toShape(level) {
  if (!level) return null;
  var open = level.open instanceof Uint8Array ? level.open : Uint8Array.from(level.open || []);
  return { w: level.w | 0, h: level.h | 0, open: open };
}

/* ---------- the single explorer ---------- */
function explore(shape, start, end, opts) {
  opts = opts || {};
  var cap = opts.cap || 1, budget = opts.budget || 250000;
  var cells = openCells(shape), total = cells.length;
  var bad = { status: "none", solutions: 0, witness: null, nodes: 0, exhausted: false };
  if (!shape.open[start]) return bad;
  if (end != null && !shape.open[end]) return bad;
  var colour = new Int8Array(shape.open.length), cnt = [0, 0], i, idx;
  for (i = 0; i < cells.length; i++) { idx = cells[i]; var col = (Math.floor(idx / shape.w) + idx % shape.w) % 2; colour[idx] = col; cnt[col]++; }
  if (Math.abs(cnt[0] - cnt[1]) > 1) return bad;
  var startCol = colour[start];
  if (total % 2 === 1 && cnt[startCol] * 2 < total) return bad;
  if (end != null) { var needEndCol = total % 2 === 1 ? startCol : 1 - startCol; if (colour[end] !== needEndCol) return bad; }
  var visited = new Uint8Array(shape.open.length);
  var path = [start]; visited[start] = 1;
  var nodes = 0, solutions = 0, witness = null, blown = false;
  function remainderConnected(head) {
    var seen = new Uint8Array(shape.open.length), stack = [head], reached = 0, remaining = 0, j;
    for (j = 0; j < cells.length; j++) if (!visited[cells[j]]) remaining++;
    seen[head] = 1;
    while (stack.length) {
      var cur = stack.pop(), ns = neighbours(shape, cur);
      for (var k = 0; k < ns.length; k++) { var n = ns[k]; if (visited[n] || seen[n]) continue; seen[n] = 1; reached++; stack.push(n); }
    }
    return reached === remaining;
  }
  function degreeOk(head) {
    var forcedEnds = 0, j, remaining = total - path.length;
    for (j = 0; j < cells.length; j++) {
      var cell = cells[j]; if (visited[cell]) continue;
      var ns = neighbours(shape, cell), deg = 0;
      for (var k = 0; k < ns.length; k++) if (!visited[ns[k]]) deg++;
      var nearHead = ns.indexOf(head) >= 0 || cell === head;
      var eff = deg + (nearHead ? 1 : 0);
      if (eff === 0 && remaining > 1) return false;
      if (eff <= 1 && !nearHead && remaining > 1) { if (end != null && cell !== end) return false; forcedEnds++; if (forcedEnds > 1) return false; }
    }
    return true;
  }
  function dfs(head) {
    if (solutions >= cap || blown) return;
    if (path.length === total) { if (end == null || head === end) { solutions++; if (!witness) witness = path.slice(); } return; }
    if (++nodes > budget) { blown = true; return; }
    var ns = neighbours(shape, head), scored = [];
    for (var k = 0; k < ns.length; k++) {
      var n = ns[k]; if (visited[n]) continue;
      if (end != null && n === end && path.length !== total - 1) continue;
      var onward = 0, ns2 = neighbours(shape, n);
      for (var m = 0; m < ns2.length; m++) if (!visited[ns2[m]]) onward++;
      scored.push([onward, n]);
    }
    scored.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    for (var s = 0; s < scored.length; s++) {
      var nxt = scored[s][1];
      visited[nxt] = 1; path.push(nxt);
      if (path.length === total || (remainderConnected(nxt) && degreeOk(nxt))) dfs(nxt);
      visited[nxt] = 0; path.pop();
      if (solutions >= cap || blown) return;
    }
  }
  if (remainderConnected(start) && degreeOk(start)) dfs(start);
  var exhausted = blown && solutions < cap;
  return { status: exhausted ? "unknown" : (solutions > 0 ? "found" : "none"), solutions: solutions, witness: witness, nodes: nodes, exhausted: exhausted };
}

function solve(shape, start, end, nodeBudget) {
  var r = explore(shape, start, end, { cap: 1, budget: nodeBudget || 250000 });
  return { status: r.status, path: r.status === "found" ? r.witness : null, nodes: r.nodes };
}
function countSolutions(shape, start, end, cap, nodeBudget) {
  var r = explore(shape, start, end, { cap: cap || 2, budget: nodeBudget || 800000 });
  return { count: r.solutions, exhausted: r.exhausted, witness: r.witness, nodes: r.nodes, status: r.status };
}
/* Residual problem for a partial path: visited cells (except the head)
   close, the head becomes the start. */
function residualShape(shape, partialPath) {
  var open2 = new Uint8Array(shape.open);
  for (var i = 0; i < partialPath.length - 1; i++) open2[partialPath[i]] = 0;
  return { w: shape.w, h: shape.h, open: open2 };
}
function proveDeadEx(shape, partialPath, end, nodeBudget) {
  if (!partialPath || !partialPath.length) return { dead: false, status: "unknown" };
  if (partialPath.length >= openCells(shape).length) return { dead: false, status: "unknown" };
  var head = partialPath[partialPath.length - 1];
  var r = explore(residualShape(shape, partialPath), head, end, { cap: 1, budget: nodeBudget || 60000 });
  return { dead: r.status === "none", status: r.status };
}
function proveDead(shape, partialPath, end, nodeBudget) { return proveDeadEx(shape, partialPath, end, nodeBudget).dead; }
function solveFrom(shape, prefix, end, budget) {
  if (!prefix || !prefix.length) return { status: "unknown", path: null, nodes: 0 };
  var head = prefix[prefix.length - 1];
  var r = explore(residualShape(shape, prefix), head, end, { cap: 1, budget: budget || 200000 });
  if (r.status !== "found") return { status: r.status, path: null, nodes: r.nodes };
  return { status: "found", path: prefix.slice(0, prefix.length - 1).concat(r.witness), nodes: r.nodes };
}
/* Exact stranded set: unvisited cells unreachable from the head over
   unvisited cells. This is a plain reachability computation (no
   budget), so a non-empty result is proven, never a guess. */
function strandedCells(shape, path) {
  if (!path || !path.length) return [];
  var visited = {}; path.forEach(function (c) { visited[c] = 1; });
  var head = path[path.length - 1], seen = {}; seen[head] = 1;
  var stack = [head];
  while (stack.length) {
    var cur = stack.pop(), ns = neighbours(shape, cur);
    for (var i = 0; i < ns.length; i++) { var n = ns[i]; if (!visited[n] && !seen[n]) { seen[n] = 1; stack.push(n); } }
  }
  var out = [];
  for (var j = 0; j < shape.open.length; j++) if (shape.open[j] && !visited[j] && !seen[j]) out.push(j);
  return out;
}
/* Forced cells for education mode: (a) the head's only legal next cell
   (kind "next"), (b) unvisited cells with exactly one unvisited
   neighbour that are not next to the head -- they can only ever be
   entered from that neighbour, the core degree prune's own notion. */
function forcedCells(shape, path) {
  if (!path || !path.length) return [];
  var visited = {}; path.forEach(function (c) { visited[c] = 1; });
  var head = path[path.length - 1], out = [];
  var headOpts = neighbours(shape, head).filter(function (n) { return !visited[n]; });
  if (headOpts.length === 1) out.push({ cell: headOpts[0], kind: "next" });
  for (var j = 0; j < shape.open.length; j++) {
    if (!shape.open[j] || visited[j]) continue;
    var ns = neighbours(shape, j).filter(function (n) { return !visited[n]; });
    if (ns.length === 1 && neighbours(shape, j).indexOf(head) < 0 && j !== (headOpts[0])) out.push({ cell: j, kind: "endpoint" });
  }
  return out;
}

/* Independent witness checker (shares no search code). */
function validate(shape, start, end, path) {
  if (!path || path.length === 0) return false;
  var cells = openCells(shape);
  if (path.length !== cells.length) return false;
  if (path[0] !== start) return false;
  if (end != null && path[path.length - 1] !== end) return false;
  var seen = new Uint8Array(shape.open.length);
  for (var i = 0; i < path.length; i++) {
    var idx = path[i];
    if (!shape.open[idx] || seen[idx]) return false;
    seen[idx] = 1;
    if (i > 0) {
      var prev = path[i - 1];
      var dr = Math.abs(Math.floor(idx / shape.w) - Math.floor(prev / shape.w));
      var dc = Math.abs(idx % shape.w - prev % shape.w);
      if (dr + dc !== 1) return false;
    }
  }
  return true;
}

/* ---------- measures + bands ---------- */
var BANDS = {
  easy:   { forced: [0.30, 0.65], branch: [0, 4] },
  normal: { forced: [0.25, 0.60], branch: [0, 6] },
  hard:   { forced: [0.20, 0.58], branch: [0, 10] }
};
function measure(level) {
  var shape = toShape(level);
  var cnt = countSolutions(shape, level.start, level.end, 20, 800000);
  var visited = {}, forced = 0, branch = 0, w = level.witness || [];
  for (var i = 0; i < w.length; i++) {
    var opts = neighbours(shape, w[i]).filter(function (n) { return !visited[n]; });
    if (i < w.length - 1) { if (opts.length === 1) forced++; if (opts.length > 2) branch++; }
    visited[w[i]] = 1;
  }
  var steps = Math.max(1, w.length - 1);
  return { solutions: cnt.count, solutionsExhausted: cnt.exhausted, forcedRatio: Math.round(1000 * forced / steps) / 1000, branchPoints: branch, nodes: cnt.nodes };
}
function inBand(tier, m) {
  var b = BANDS[tier]; if (!b) return true;
  return m.forcedRatio >= b.forced[0] && m.forcedRatio <= b.forced[1] && m.branchPoints >= b.branch[0] && m.branchPoints <= b.branch[1];
}

/* ---------- ultra bank (BN-222 data, verbatim) ---------- */
var ULTRA_BANK = [[9,8,"011100111110110101100011101110111001010101101111110101101010101111110111",56,45,[56,47,46,37,28,27,18,9,10,1,2,3,12,13,22,23,24,15,6,7,8,17,26,35,44,53,62,71,70,69,60,51,42,41,32,31,30,39,48,49,58,67,66,65,64,63,54,45]],[8,8,"1110011110111101100111011101011101011000110011111011100111101111",52,60,[52,51,50,58,57,56,48,40,41,33,25,24,16,8,0,1,2,10,11,12,13,5,6,7,15,23,31,30,29,21,20,19,27,35,36,44,45,46,47,55,63,62,61,60]],[9,8,"110111101111110111101011011101101100110110111010010001011001111001111011",49,8,[49,40,39,30,29,20,11,10,1,0,9,18,27,36,37,46,55,56,65,66,67,68,59,60,61,70,71,62,53,44,43,42,33,32,23,22,13,12,3,4,5,6,15,16,25,26,17,8]],[9,8,"111110111100011001111001111111110000110011100111100111100101001111101111",59,6,[59,68,69,70,71,62,53,52,51,42,41,40,31,30,29,20,19,28,37,46,47,48,57,66,65,64,63,54,45,36,27,18,9,0,1,2,3,4,13,14,23,24,25,26,17,8,7,6]],[8,8,"1100011111111101100001101011101111101101011101011101010111110111",15,21,[15,7,6,5,13,12,11,10,9,1,0,8,16,24,32,33,41,49,48,56,57,58,59,51,43,42,34,26,27,28,36,37,45,53,61,62,63,55,47,39,31,30,22,21]],[8,8,"1111011110010101110111010111000111010111111111001000100111111111",52,55,[52,44,45,37,38,39,31,23,15,7,6,5,13,21,20,19,11,3,2,1,0,8,16,17,25,26,27,35,43,42,41,33,32,40,48,56,57,58,59,60,61,62,63,55]],[9,8,"111011111101100001110111011011001110001110011111010001101110111111111100",33,4,[33,32,23,22,21,12,11,2,1,0,9,18,19,28,29,38,39,40,49,58,57,56,47,46,45,54,63,64,65,66,67,68,69,60,61,62,53,44,43,34,25,26,17,8,7,6,5,4]],[8,7,"11110001111100011011000110111001101111111111111111111111",7,54,[7,15,23,31,39,38,37,36,28,27,35,34,26,18,19,11,3,2,10,9,1,0,8,16,24,32,40,48,49,41,42,50,51,43,44,52,53,45,46,47,55,54]],[8,8,"1111111110111001101011111011000011011111010000011101110111110111",47,55,[47,39,38,37,36,35,27,26,18,10,11,12,20,21,22,23,15,7,6,5,4,3,2,1,0,8,16,24,32,33,41,49,48,56,57,58,59,51,52,53,61,62,63,55]],[8,8,"1110111110101011101011101011011110011101111100111001101011101110",41,58,[41,42,43,51,52,60,61,62,54,46,47,39,31,30,22,14,15,7,6,5,4,12,20,21,29,37,36,35,27,26,18,10,2,1,0,8,16,24,32,40,48,56,57,58]],[9,8,"111011111001010111011010110110110011101101101101001101100111101111100111",0,47,[0,1,2,11,20,19,28,27,36,45,54,63,64,65,66,57,58,59,50,41,42,51,60,69,70,71,62,53,44,35,34,25,24,15,16,17,8,7,6,5,4,13,22,31,30,39,38,47]],[8,8,"1110111110111001100001111111010011010111110111011110001110111110",38,56,[38,39,47,55,54,62,61,60,59,58,50,49,41,33,25,26,27,35,43,44,45,37,29,21,22,23,15,7,6,5,4,12,11,10,2,1,0,8,16,24,32,40,48,56]],[8,8,"1111111010000011111111011101011100110011111011111001100111110011",27,62,[27,35,34,42,41,40,48,56,57,58,59,51,52,44,45,46,38,30,29,21,20,19,18,17,25,24,16,8,0,1,2,3,4,5,6,14,15,23,31,39,47,55,63,62]],[9,8,"111011111101110011100011110111110111000001101111110001100010111111111100",58,41,[58,49,48,47,46,45,54,63,64,65,66,67,68,69,60,61,62,53,44,35,34,25,16,17,8,7,6,5,4,13,12,11,2,1,0,9,18,27,28,29,30,31,22,23,24,33,42,41]],[8,8,"0111001111010111101101011011110111010011011100111001110111110111",35,48,[35,43,42,41,33,32,24,16,8,9,1,2,3,11,19,18,26,27,28,29,21,13,14,6,7,15,23,31,39,38,46,47,55,63,62,61,53,52,51,59,58,57,56,48]],[8,8,"0111111111000001101111011110011100011001111110111000111011111111",30,63,[30,29,21,20,19,18,26,25,24,16,8,9,1,2,3,4,5,6,7,15,23,31,39,47,46,54,53,52,44,36,35,43,42,41,40,48,56,57,58,59,60,61,62,63]],[8,8,"1111111110001001111111011101010101110111110000011011101111101110",12,31,[12,20,21,29,37,38,39,47,55,54,62,61,60,52,51,50,58,57,56,48,40,41,33,34,35,27,19,18,17,25,24,16,8,0,1,2,3,4,5,6,7,15,23,31]],[9,8,"111011111101010001101011101101111101100111011101101110110000001011111111",47,62,[47,48,39,40,41,50,51,52,43,44,35,26,17,8,7,6,5,4,13,22,23,24,33,32,31,30,29,20,11,2,1,0,9,18,27,36,45,54,55,64,65,66,67,68,69,70,71,62]],[9,8,"111110111100011101111100011001111110111010011100011001111001111001111011",60,25,[60,61,70,71,62,53,44,43,34,33,32,31,40,49,50,59,68,67,66,65,56,55,54,45,36,37,38,29,30,21,20,19,18,9,0,1,2,3,4,13,14,15,6,7,8,17,26,25]],[9,8,"111111111101110001101011110111100011010111001110011011101110110111001100",68,17,[68,69,60,61,52,53,44,35,34,25,24,23,22,13,12,11,20,29,30,39,40,41,50,49,58,57,56,65,64,63,54,45,46,37,28,27,18,9,0,1,2,3,4,5,6,7,8,17]],[9,8,"011101111010011001110110011101101110101011000101011111101110001111111111",32,3,[32,33,34,25,26,17,8,7,6,5,14,13,22,21,30,29,38,47,56,57,58,49,40,41,50,51,52,53,62,71,70,69,68,67,66,65,64,63,54,45,36,27,18,19,10,1,2,3]],[8,8,"1111011111011101010000110101101011011111101101011000111111111011",52,42,[52,60,59,58,57,56,48,40,32,33,25,17,9,8,0,1,2,3,11,12,13,5,6,7,15,23,22,30,38,39,47,55,63,62,54,53,45,37,36,28,27,35,43,42]],[8,8,"1011111111101101110111110011001011100011100111011101010101110111",19,0,[19,27,26,34,33,32,40,48,49,57,58,59,51,43,44,45,53,61,62,63,55,47,39,38,30,22,23,15,7,6,5,13,21,20,12,4,3,2,10,9,17,16,8,0]],[8,8,"1111001110110111011011011101100110110111100001001111011111011111",34,8,[34,35,27,28,20,21,13,14,6,7,15,23,31,39,38,37,45,53,54,55,63,62,61,60,59,51,50,49,57,56,48,40,32,24,25,17,18,10,11,3,2,1,0,8]]];
var ultraStats = { served: 0, reproved: 0, rejected: 0 };
function genUltraLevel(levelId) {
  if (!ULTRA_BANK.length) return null;
  var startIdx = fnv("ultra:" + String(levelId || "")) % ULTRA_BANK.length;
  for (var attempt = 0; attempt < ULTRA_BANK.length; attempt++) {
    var idx = (startIdx + attempt) % ULTRA_BANK.length;
    var e = ULTRA_BANK[idx];
    var open = new Uint8Array(e[0] * e[1]);
    for (var i = 0; i < e[2].length; i++) open[i] = e[2].charCodeAt(i) === 49 ? 1 : 0;
    var shape = { w: e[0], h: e[1], open: open };
    var res = countSolutions(shape, e[3], e[4], 2, 800000);
    if (res.exhausted || res.count !== 1 || !res.witness || !validate(shape, e[3], e[4], res.witness)) { ultraStats.rejected++; continue; }
    ultraStats.reproved++; ultraStats.served++;
    return { tier: "ultra", levelId: String(levelId || ""), w: shape.w, h: shape.h, open: Array.prototype.slice.call(shape.open), start: e[3], end: e[4], witness: res.witness, unique: true, bankIdx: idx, measure: { solutions: 1, solutionsExhausted: false, forcedRatio: 0, branchPoints: 0, nodes: res.nodes } };
  }
  return null;
}

/* ---------- generation (pure in levelId) ---------- */
var TIERS = {
  easy:   { shapes: [[4, 4, "rect"], [5, 4, "rect"], [4, 5, "rect"]], fixedEnd: 0 },
  normal: { shapes: [[5, 5, "rect"], [6, 5, "rect"], [5, 6, "rect"], [6, 5, "notch"], [5, 5, "notch"]], fixedEnd: 0 },
  hard:   { shapes: [[6, 6, "rect"], [7, 6, "rect"], [6, 7, "rect"], [6, 6, "notch"], [7, 6, "notch"], [6, 6, "donut"], [7, 6, "donut"]], fixedEnd: 0.5 },
  ultra:  { shapes: [], fixedEnd: 1 }
};
function genLevel(tier, levelId) {
  if (tier === "ultra") return genUltraLevel(levelId);
  var spec = TIERS[tier]; if (!spec) return null;
  var rng = mulberry32(fnv("hk2:" + tier + ":" + String(levelId || "")));
  function ri(a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }
  var fallback = null;
  for (var attempt = 0; attempt < 60; attempt++) {
    var def = pick(spec.shapes);
    var shape = makeShape(rng, def[2], def[0], def[1]);
    var cells = openCells(shape);
    var start = pick(cells), end = null;
    if (rng() < spec.fixedEnd) { end = pick(cells); if (end === start) continue; }
    var r = solve(shape, start, end, 250000);
    if (r.status !== "found" || !validate(shape, start, end, r.path)) continue;
    var lv = { tier: tier, levelId: String(levelId || ""), w: shape.w, h: shape.h, open: Array.prototype.slice.call(shape.open), start: start, end: end, witness: r.path };
    lv.measure = measure(lv);
    lv.measure.outOfBand = !inBand(tier, lv.measure);
    if (!lv.measure.outOfBand) return lv;
    if (!fallback) fallback = lv;
  }
  return fallback;
}

/* ---------- daily (BN-403 construction, moved unchanged) ---------- */
function dailyLevel(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return { ok: false, reason: "bad-date" };
  var hash = fnv("hitokaki-daily-" + dateStr);
  var sizes = [[6, 5], [5, 6], [6, 6], [7, 5]];
  var sz = sizes[hash % sizes.length];
  var w = sz[0], h = sz[1];
  if ((hash >> 3) & 1) { var t = w; w = h; h = t; }
  var open = [], i;
  for (i = 0; i < w * h; i++) open.push(1);
  var snake = [], r, c;
  for (r = 0; r < h; r++) {
    if (r % 2 === 0) { for (c = 0; c < w; c++) snake.push(r * w + c); }
    else { for (c = w - 1; c >= 0; c--) snake.push(r * w + c); }
  }
  if ((hash >> 4) & 1) { snake = snake.map(function (idx) { var rr = (idx / w) | 0, cc = idx % w; return rr * w + (w - 1 - cc); }); }
  if ((hash >> 5) & 1) { snake = snake.map(function (idx) { var rr = (idx / w) | 0, cc = idx % w; return (h - 1 - rr) * w + cc; }); }
  var level = { w: w, h: h, open: open, start: snake[0], end: snake[snake.length - 1], witness: snake };
  var shape = { w: w, h: h, open: Uint8Array.from(open) };
  if (!validate(shape, level.start, level.end, snake)) return { ok: false, reason: "daily-invalid" };
  return { ok: true, date: dateStr, hash: hash, levelId: "daily-" + dateStr, level: level, cells: w * h };
}

root.HitokakiCoreV2 = {
  marker: "bn535-core-1",
  mulberry32: mulberry32, fnv: fnv,
  rectShape: rectShape, makeShape: makeShape, openCells: openCells, neighbours: neighbours, toShape: toShape,
  explore: explore, solve: solve, countSolutions: countSolutions,
  proveDead: proveDead, proveDeadEx: proveDeadEx, solveFrom: solveFrom,
  strandedCells: strandedCells, forcedCells: forcedCells,
  validate: validate, measure: measure, inBand: inBand, BANDS: BANDS,
  genLevel: genLevel, genUltraLevel: genUltraLevel, dailyLevel: dailyLevel,
  ultraStats: function () { return { served: ultraStats.served, reproved: ultraStats.reproved, rejected: ultraStats.rejected, bankSize: ULTRA_BANK.length }; },
  TIERS: TIERS
};
})(typeof window !== "undefined" ? window : globalThis);
