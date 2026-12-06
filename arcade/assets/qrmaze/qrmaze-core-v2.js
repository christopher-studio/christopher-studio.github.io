/* ===== BN-537: QrMazeCoreV2 =====
   Clean-room rebuild of the QR Maze pure logic, following
   tile-rebuild-study/qrmaze-03-rebuild-spec.md (Nayuki qrcodegen
   encoding discipline + Jamis Buck maze measurement + 0-1 BFS;
   qrmaze-01-best-deep.md).

   The legacy shell (module 99) had three structural defects,
   measured in the BN-537 learning round:
   1. The hard payload embedded the day's knowledge-card TITLE:
      on ~9% of days (157 of 1,746 library titles) it exceeded
      the version-10/H byte capacity (119) and the encoder threw,
      so hard silently produced no maze at all.
   2. The settlement key carried run.nonce, so re-clearing the
      SAME daily maze (restart / walk again) paid again.
   3. The "solution" was the 0-1 BFS carve route (a witness),
      while the true shortest walk is 0..14 steps shorter; the
      resident and solutionLength followed the witness.

   This core fixes all three structurally:
   - payloadFor() is canonical and title-free on every tier
     (easy keeps its compact idx-only form at ECC M -- spec
     section 4-1 inventory decision, STATUS-BN537 section 4-1;
     normal/hard use the CARD form at ECC H). buildBoard()
     pre-checks the UTF-8 byte count against the level cap and
     returns { status: "too-long" } instead of ever letting an
     encoder exception reach the shell; minimalPayload() is the
     shell's automatic fallback.
   - settlementKey() is the maze identity itself:
     "qrmaze:<date>:<diff>" -- nonce is not part of identity.
   - carve (the 0-1 BFS witness, ring-buffer deque, semantics
     identical to the legacy carveRoute) and shortest (plain BFS
     over the walk graph) are returned SEPARATELY; the resident
     and solutionLength follow shortest.
   - Difficulty is measure-then-select: all 8 mask matrices of
     the same payload (all valid QR codes decoding to the same
     payload) are measured (solution length / detour / branches /
     dead ends / carved count / finder-zone crowding) and the
     candidate closest to the frozen per-tier bands wins; ties
     go to the lower QR penalty. Bands were frozen from a
     100-day x 3-tier x 8-mask measurement in the BN-537 round
     (STATUS-BN537 section 4-2); measures that are not monotone
     across tiers are reported only, never banded.
   - The lab's measurement parts (zoneProfile /
     difficultyDesign / verifyScan, module 170 originals) live
     here too, so modules 99 and 170 share ONE implementation.
   The encoder itself stays module 68's verified original; the
   core reaches its all-mask face through an injected function.
   No ambient randomness anywhere in this file.
   Marker: bn537-core-1. */
(function (root) {
"use strict";

function fnv1a(s) {
  var h = 0x811c9dc5;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
function utf8Len(s) {
  var n = 0;
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff) { n += 4; i++; }
    else n += 3;
  }
  return n;
}

/* Version-10 byte-mode capacities, measured against the shipped
   encoder (module 68 self-test: 119 bytes round-trips at H,
   213 bytes at M; 120 at H throws). */
var PAYLOAD_CAPS = { h: 119, m: 213 };

function payloadFor(date, idx, diff) {
  if (diff === "easy") return { text: "ARCADE-QR-" + String(date).replace(/-/g, "") + "-" + idx, level: "m" };
  return { text: "ARCADE QR MAZE " + date + " CARD " + idx, level: "h" };
}
function minimalPayload(date) { return { text: "ARCADE QR MAZE " + date, level: "h" }; }
function settlementKey(date, diff) { return "qrmaze:" + date + ":" + diff; }
function cardIndex(date, count) { return count > 0 ? fnv1a("qrmaze:" + date) % count : 0; }

/* 0-1 BFS carve: cheapest route start->goal (light cell costs 0,
   dark cell 1). Deque semantics replicate the legacy carveRoute
   exactly (same relaxation order, same done[] rule) on a ring
   buffer instead of Array.shift/unshift. */
function carveRoute(modules, size, start, goal) {
  var n = size * size;
  var dist = new Array(n), prev = new Array(n), done = new Array(n);
  for (var i = 0; i < n; i++) { dist[i] = Infinity; prev[i] = -1; done[i] = false; }
  var s = start.y * size + start.x, g = goal.y * size + goal.x;
  dist[s] = 0;
  var cap = 4 * n + 16, buf = new Int32Array(cap), head = 0, tail = 0, len = 0;
  function pushBack(v) { buf[tail] = v; tail = (tail + 1) % cap; len++; }
  function pushFront(v) { head = (head - 1 + cap) % cap; buf[head] = v; len++; }
  function popFront() { var v = buf[head]; head = (head + 1) % cap; len--; return v; }
  pushBack(s);
  var DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  while (len > 0) {
    var cur = popFront();
    if (done[cur]) continue;
    done[cur] = true;
    if (cur === g) break;
    var cx = cur % size, cy = (cur / size) | 0;
    for (var d = 0; d < 4; d++) {
      var nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
      if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
      var ni = ny * size + nx, w = modules[ni] === 1 ? 1 : 0;
      if (dist[cur] + w < dist[ni]) {
        dist[ni] = dist[cur] + w; prev[ni] = cur;
        if (w === 0) pushFront(ni); else pushBack(ni);
      }
    }
  }
  var path = [], at = g;
  while (at !== -1) { path.push(at); if (at === s) break; at = prev[at]; }
  path.reverse();
  var carvedCells = [];
  for (var j = 0; j < path.length; j++) if (modules[path[j]] === 1) carvedCells.push(path[j]);
  return { path: path, cost: dist[g], steps: path.length - 1, carvedCells: carvedCells };
}
/* Reference Dijkstra over the same cost field (fuzz oracle). */
function dijkstraCost(modules, size, start, goal) {
  var n = size * size, dist = new Array(n), done = new Array(n);
  for (var i = 0; i < n; i++) { dist[i] = Infinity; done[i] = false; }
  var s = start.y * size + start.x, g = goal.y * size + goal.x;
  dist[s] = 0;
  for (var it = 0; it < n; it++) {
    var cur = -1, best = Infinity;
    for (var i = 0; i < n; i++) if (!done[i] && dist[i] < best) { best = dist[i]; cur = i; }
    if (cur < 0 || cur === g) break;
    done[cur] = true;
    var cx = cur % size, cy = (cur / size) | 0;
    var D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (var d = 0; d < 4; d++) {
      var nx = cx + D[d][0], ny = cy + D[d][1];
      if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
      var ni = ny * size + nx, w = modules[ni] === 1 ? 1 : 0;
      if (dist[cur] + w < dist[ni]) dist[ni] = dist[cur] + w;
    }
  }
  return dist[g];
}
function walkSet(modules, size, carvePath, start, goal) {
  var walk = {}, count = 0, i;
  for (i = 0; i < size * size; i++) if (modules[i] !== 1) { walk[i] = 1; count++; }
  for (i = 0; i < carvePath.length; i++) if (!walk[carvePath[i]]) { walk[carvePath[i]] = 1; count++; }
  var si = start.y * size + start.x, gi = goal.y * size + goal.x;
  if (!walk[si]) { walk[si] = 1; count++; }
  if (!walk[gi]) { walk[gi] = 1; count++; }
  return { map: walk, count: count };
}
function shortestPath(walkMap, size, start, goal) {
  var s = start.y * size + start.x, g = goal.y * size + goal.x;
  var prev = {}, seen = {};
  var q = [s]; seen[s] = 1;
  var DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (var h = 0; h < q.length; h++) {
    var cur = q[h];
    if (cur === g) break;
    var cx = cur % size, cy = (cur / size) | 0;
    for (var d = 0; d < 4; d++) {
      var nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
      if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
      var ni = ny * size + nx;
      if (!walkMap[ni] || seen[ni]) continue;
      seen[ni] = 1; prev[ni] = cur; q.push(ni);
    }
  }
  if (!seen[g]) return null;
  var path = [], at = g;
  while (at !== undefined && at !== null) { path.push(at); if (at === s) break; at = prev[at]; }
  path.reverse();
  return { path: path, steps: path.length - 1 };
}
function measures(modules, size, walk, carve, shortest) {
  var branches = 0, deadEnds = 0;
  for (var idx in walk) {
    var i = +idx, x = i % size, y = (i / size) | 0, nb = 0;
    if (x > 0 && walk[i - 1]) nb++;
    if (x < size - 1 && walk[i + 1]) nb++;
    if (y > 0 && walk[i - size]) nb++;
    if (y < size - 1 && walk[i + size]) nb++;
    if (nb >= 3) branches++; else if (nb === 1) deadEnds++;
  }
  var fWalk = 0, fCells = 0;
  var boxes = [[0, 0], [size - 10, 0], [0, size - 10]];
  for (var b = 0; b < 3; b++) {
    for (var yy = boxes[b][1]; yy < boxes[b][1] + 10; yy++) {
      for (var xx = boxes[b][0]; xx < boxes[b][0] + 10; xx++) {
        if (xx < 0 || yy < 0 || xx >= size || yy >= size) continue;
        fCells++;
        if (walk[yy * size + xx]) fWalk++;
      }
    }
  }
  var carveSteps = carve.steps, shortSteps = shortest ? shortest.steps : -1;
  return {
    size: size,
    solutionSteps: shortSteps,
    carveSteps: carveSteps,
    detour: shortSteps > 0 ? Math.round((carveSteps / shortSteps) * 1000) / 1000 : 1,
    branches: branches,
    deadEnds: deadEnds,
    carved: carve.carvedCells.length,
    walkable: Object.keys(walk).length,
    finderCrowding: fCells ? Math.round((fWalk / fCells) * 1000) / 1000 : 0
  };
}
/* Frozen per-tier bands (BN-537 measurement, STATUS-BN537 4-2).
   Only measures that separate the tiers monotonically are banded;
   detour and finderCrowding are reported only. */
var BANDS = {
  easy:   { solutionSteps: [42, 64], branches: [70, 108], deadEnds: [45, 66], carved: [2, 6] },
  normal: { solutionSteps: [58, 88], branches: [138, 184], deadEnds: [98, 125], carved: [3, 7] },
  hard:   { solutionSteps: [66, 110], branches: [156, 208], deadEnds: [108, 136], carved: [4, 10] }
};
function bandScore(meas, diff) {
  var band = BANDS[diff] || BANDS.normal, total = 0;
  for (var k in band) {
    var lo = band[k][0], hi = band[k][1], v = meas[k];
    if (v < lo) total += (lo - v) / Math.max(1, hi - lo);
    else if (v > hi) total += (v - hi) / Math.max(1, hi - lo);
  }
  return Math.round(total * 10000) / 10000;
}
function buildBoard(opts) {
  opts = opts || {};
  var date = String(opts.date || ""), idx = opts.idx | 0, diff = opts.diff || "normal";
  var pay = payloadFor(date, idx, diff);
  var bytes = utf8Len(pay.text), cap = PAYLOAD_CAPS[pay.level];
  if (bytes > cap) return { status: "too-long", bytes: bytes, cap: cap, payload: pay.text, level: pay.level };
  var cands = null;
  try {
    if (typeof opts.encodeMasks === "function") cands = opts.encodeMasks(pay.text, pay.level);
    else if (typeof opts.encode === "function") {
      var one = opts.encode(pay.text, pay.level);
      if (one) cands = [{ mask: one.mask, modules: one.modules, size: one.size, version: one.version, penalty: one.penalty != null ? one.penalty : 0 }];
    }
  } catch (e) {
    return { status: "too-long", bytes: bytes, cap: cap, payload: pay.text, level: pay.level, err: String(e && e.message || e) };
  }
  if (!cands || !cands.length) return { status: "no-encoder", payload: pay.text, level: pay.level };
  var select = opts.selectMask !== false;
  var best = null;
  for (var ci = 0; ci < cands.length; ci++) {
    var c = cands[ci];
    var modules = Array.prototype.slice.call(c.modules);
    var size = c.size;
    var start = { x: 1, y: size - 2 }, goal = { x: size - 2, y: 1 };
    var carve = carveRoute(modules, size, start, goal);
    var ws = walkSet(modules, size, carve.path, start, goal);
    var shortest = shortestPath(ws.map, size, start, goal);
    if (!shortest) continue;
    var meas = measures(modules, size, ws.map, carve, shortest);
    var score = select ? bandScore(meas, diff) : 0;
    var entry = { cand: c, modules: modules, carve: carve, walk: ws, shortest: shortest, measures: meas, score: score };
    if (!best) best = entry;
    else if (select) {
      if (entry.score < best.score - 1e-9 ||
          (Math.abs(entry.score - best.score) <= 1e-9 && (c.penalty || 0) < (best.cand.penalty || 0))) best = entry;
    } else {
      if ((c.penalty || 0) < (best.cand.penalty || 0)) best = entry;
    }
  }
  if (!best) return { status: "unsolvable", payload: pay.text, level: pay.level };
  return {
    status: "ok", payload: pay.text, level: pay.level, bytes: bytes,
    mask: best.cand.mask, penalty: best.cand.penalty || 0,
    version: best.cand.version, size: best.cand.size, modules: best.modules,
    start: { x: 1, y: best.cand.size - 2 }, goal: { x: best.cand.size - 2, y: 1 },
    carve: best.carve, walk: best.walk.map, walkable: best.walk.count,
    shortest: best.shortest, measures: best.measures,
    score: best.score, outOfBand: best.score > 0, viaMasks: cands.length > 1
  };
}

/* ---- lab parts (module 170 originals, one implementation) ---- */
function isMatrix(modules, size) {
  if (!Array.isArray(modules) && !(modules instanceof Uint8Array)) return false;
  if (typeof size !== "number" || size < 21 || size > 177 || size % 4 !== 1) return false;
  if (modules.length !== size * size) return false;
  for (var i = 0; i < modules.length; i++) if (modules[i] !== 0 && modules[i] !== 1) return false;
  return true;
}
function zoneProfile(modules, size, walk) {
  if (!isMatrix(modules, size)) return { ok: false, reason: "bad-matrix" };
  var walkable = {}, i;
  if (Array.isArray(walk)) { walk.forEach(function (idx) { walkable[idx] = 1; }); }
  else { for (i = 0; i < modules.length; i++) if (modules[i] !== 1) walkable[i] = 1; }
  function neighbours(idx) {
    var x = idx % size, y = (idx / size) | 0, n = 0;
    if (x > 0 && walkable[idx - 1]) n++;
    if (x < size - 1 && walkable[idx + 1]) n++;
    if (y > 0 && walkable[idx - size]) n++;
    if (y < size - 1 && walkable[idx + size]) n++;
    return n;
  }
  function measure(name, inZone) {
    var cells = 0, walkCells = 0, branch = 0, dead = 0, dark = 0;
    for (var idx = 0; idx < modules.length; idx++) {
      if (!inZone(idx % size, (idx / size) | 0)) continue;
      cells++;
      if (modules[idx] === 1) dark++;
      if (walkable[idx]) { walkCells++; var n = neighbours(idx); if (n >= 3) branch++; else if (n === 1) dead++; }
    }
    return { name: name, cells: cells, walkCells: walkCells, branchCells: branch,
             deadEnds: dead, darkCells: dark, complexity: branch * 3 + dead * 2 + walkCells };
  }
  function finderBox(x0, y0) { return function (x, y) { return x >= x0 && x < x0 + 10 && y >= y0 && y < y0 + 10; }; }
  var zones = [
    measure("finderTL", finderBox(0, 0)),
    measure("finderTR", finderBox(size - 10, 0)),
    measure("finderBL", finderBox(0, size - 10)),
    measure("timing", function (x, y) { return x === 6 || y === 6; }),
    measure("data", function (x, y) {
      return !finderBox(0, 0)(x, y) && !finderBox(size - 10, 0)(x, y) && !finderBox(0, size - 10)(x, y) && x !== 6 && y !== 6;
    })
  ];
  var finders = zones.slice(0, 3), hottest = finders[0];
  finders.forEach(function (z) { if (z.complexity > hottest.complexity) hottest = z; });
  var totalScore = zones.reduce(function (acc, z) { return acc + z.complexity; }, 0);
  return { ok: true, size: size, zones: zones, hottest: hottest.name, hottestScore: hottest.complexity, totalScore: totalScore };
}
function difficultyDesign(modules, size, walk) {
  var p = zoneProfile(modules, size, walk);
  if (!p.ok) return p;
  return { ok: true, size: p.size, basis: "finder-zone-complexity", hottest: p.hottest,
           hottestScore: p.hottestScore, totalScore: p.totalScore,
           finderScores: p.zones.slice(0, 3).map(function (z) { return { name: z.name, complexity: z.complexity }; }) };
}
function verifyScan(modules, size, payload, level, encode) {
  if (!isMatrix(modules, size)) return { ok: false, reason: "bad-matrix" };
  if (typeof payload !== "string" || !payload) return { ok: false, reason: "bad-payload" };
  var enc = null;
  try { if (typeof encode === "function") enc = encode(payload, level || "h"); } catch (e) {}
  if (!enc) return { ok: false, reason: "no-encoder" };
  if (enc.size !== size) return { ok: true, verified: false, reason: "size-mismatch", encSize: enc.size };
  var diffs = 0;
  for (var i = 0; i < size * size; i++) if (enc.modules[i] !== modules[i]) diffs++;
  return { ok: true, verified: diffs === 0, diffs: diffs, size: size, version: enc.version };
}

root.QrMazeCoreV2 = {
  marker: "bn537-core-1",
  fnv1a: fnv1a, utf8Len: utf8Len, PAYLOAD_CAPS: PAYLOAD_CAPS,
  payloadFor: payloadFor, minimalPayload: minimalPayload,
  settlementKey: settlementKey, cardIndex: cardIndex,
  carveRoute: carveRoute, dijkstraCost: dijkstraCost,
  walkSet: walkSet, shortestPath: shortestPath, measures: measures,
  BANDS: BANDS, bandScore: bandScore, buildBoard: buildBoard,
  isMatrix: isMatrix, zoneProfile: zoneProfile,
  difficultyDesign: difficultyDesign, verifyScan: verifyScan
};
if (typeof module !== "undefined" && module.exports) module.exports = root.QrMazeCoreV2;
})(typeof window !== "undefined" ? window : globalThis);
