/* SnakeCoreV2 — clean-room pure logic core for the snake tile
   (BN-479). Board {cols, rows}; the body is an array of cell
   indices (y*cols+x, head first) plus an occupancy Set. step() is
   a pure transition over the state record (rng state lives inside
   the state, so a snapshot restores the exact game). Food spawns
   uniformly from the free-cell list through the seeded stream —
   there is no Math.random anywhere in this core. A full board is
   a win. Two solvers share one face solve(state) -> {dir, reason,
   solver}: Hamilton (seeded spanning-tree contour cycle + safe
   shortcuts, demo / clear bot) and Greedy (BFS shortest path with
   a post-eat tail-reachability check, then tail chase, then
   max-space; the BN-344 assist). Portals are transition edges for
   both the step and the BFS; Hamilton honestly declines to
   "greedy" while portals are on. Published tables: speed curve
   150ms, -3ms per food, floor 68ms (difficulty multipliers stay
   shell-side). */
(function (global) {
"use strict";
var DIRS = { U: { x: 0, y: -1 }, D: { x: 0, y: 1 }, L: { x: -1, y: 0 }, R: { x: 1, y: 0 } };
var DIR_NAMES = ["U", "D", "L", "R"];
var OPP = { U: "D", D: "U", L: "R", R: "L" };
function mulberry32(seed) {
  var s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    var t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function rngNext(st) {
  st.rngS = (st.rngS + 0x6D2B79F5) >>> 0;
  var t = st.rngS;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function gameId(seed) { return "snkv2-" + (seed >>> 0).toString(36) + "-" + (seed >>> 0).toString(16); }
function intervalFor(eaten) { return Math.max(68, 150 - 3 * (eaten | 0)); }
function idx(cols, x, y) { return y * cols + x; }
function xy(cols, i) { return { x: i % cols, y: Math.floor(i / cols) }; }
function portalPair(cols, rows) { return [idx(cols, 1, 1), idx(cols, cols - 2, rows - 2)]; }
function freeCells(st) {
  var out = [], i, N = st.cols * st.rows;
  var portals = st.portals ? portalPair(st.cols, st.rows) : null;
  for (i = 0; i < N; i++) {
    if (st.occ.has(i)) continue;
    if (portals && (i === portals[0] || i === portals[1])) continue;
    out.push(i);
  }
  return out;
}
function placeFood(st) {
  var free = freeCells(st);
  if (!free.length) { st.food = -1; return -1; }
  st.food = free[Math.floor(rngNext(st) * free.length)];
  return st.food;
}
function create(opts) {
  opts = opts || {};
  var cols = opts.cols || 18, rows = opts.rows || 18;
  var st = {
    cols: cols, rows: rows, portals: !!opts.portals,
    body: [], dir: "R", food: -1, eaten: 0, steps: 0,
    alive: true, won: false, rngS: (opts.seed >>> 0) || 1,
    occ: new Set(), id: gameId(opts.seed >>> 0)
  };
  var cy = Math.floor(rows / 2), cx = Math.floor(cols / 2);
  st.body = [idx(cols, cx, cy), idx(cols, cx - 1, cy), idx(cols, cx - 2, cy)];
  st.body.forEach(function (c) { st.occ.add(c); });
  placeFood(st);
  return st;
}
function snapshot(st) {
  return { cols: st.cols, rows: st.rows, portals: st.portals, body: st.body.slice(), dir: st.dir, food: st.food, eaten: st.eaten, steps: st.steps, alive: st.alive, won: st.won, rngS: st.rngS, id: st.id };
}
function restore(snap) {
  var st = { cols: snap.cols, rows: snap.rows, portals: !!snap.portals, body: snap.body.slice(), dir: snap.dir, food: snap.food, eaten: snap.eaten | 0, steps: snap.steps | 0, alive: snap.alive !== false, won: !!snap.won, rngS: snap.rngS >>> 0, occ: new Set(), id: snap.id || gameId(snap.rngS >>> 0) };
  st.body.forEach(function (c) { st.occ.add(c); });
  return st;
}
function clone(st) { return restore(snapshot(st)); }
/* One transition. dirName may be null (keep current). Reverse
   input is ignored (the shell queue applies the same guard). */
function step(st, dirName) {
  var events = [];
  if (!st.alive || st.won) return events;
  var dir = st.dir;
  if (dirName && DIRS[dirName] && !(st.body.length > 1 && dirName === OPP[st.dir])) dir = dirName;
  st.dir = dir;
  var v = DIRS[dir], head = st.body[0], hx = head % st.cols, hy = Math.floor(head / st.cols);
  var nx = hx + v.x, ny = hy + v.y;
  if (nx < 0 || ny < 0 || nx >= st.cols || ny >= st.rows) { st.alive = false; events.push("die"); return events; }
  var nh = idx(st.cols, nx, ny);
  if (st.portals) {
    var pp = portalPair(st.cols, st.rows);
    if (nh === pp[0]) { nh = pp[1]; events.push("warp"); }
    else if (nh === pp[1]) { nh = pp[0]; events.push("warp"); }
  }
  var tail = st.body[st.body.length - 1];
  if (st.occ.has(nh) && nh !== tail) { st.alive = false; events.push("die"); return events; }
  var ate = nh === st.food;
  st.body.unshift(nh); st.occ.add(nh);
  st.steps++;
  if (ate) {
    st.eaten++; events.push("eat");
    if (st.body.length >= st.cols * st.rows) { st.won = true; st.food = -1; events.push("win"); }
    else placeFood(st);
  } else {
    var t = st.body.pop();
    if (t !== nh) st.occ.delete(t);
  }
  return events;
}
/* ---- Hamilton cycle: spanning tree over the half-resolution
   grid (seeded), then contour merging of 2x2 block cycles. ---- */
function buildCycle(cols, rows, seed) {
  var hc = cols / 2, hr = rows / 2, N = cols * rows;
  if (hc !== Math.floor(hc) || hr !== Math.floor(hr)) return null;
  var rng = mulberry32(seed >>> 0);
  var H = hc * hr, seen = new Array(H).fill(false), edges = [];
  var stack = [0]; seen[0] = true;
  while (stack.length) {
    var cur = stack[stack.length - 1], cx = cur % hc, cy = Math.floor(cur / hc);
    var cand = [];
    if (cx > 0 && !seen[cur - 1]) cand.push(cur - 1);
    if (cx < hc - 1 && !seen[cur + 1]) cand.push(cur + 1);
    if (cy > 0 && !seen[cur - hc]) cand.push(cur - hc);
    if (cy < hr - 1 && !seen[cur + hc]) cand.push(cur + hc);
    if (!cand.length) { stack.pop(); continue; }
    var nxt = cand[Math.floor(rng() * cand.length)];
    seen[nxt] = true; edges.push([cur, nxt]); stack.push(nxt);
  }
  var succ = new Array(N);
  function cell(i, j, dx, dy) { return idx(cols, 2 * i + dx, 2 * j + dy); }
  var i, j;
  for (j = 0; j < hr; j++) for (i = 0; i < hc; i++) {
    var a = cell(i, j, 0, 0), b = cell(i, j, 1, 0), c = cell(i, j, 1, 1), d = cell(i, j, 0, 1);
    succ[a] = b; succ[b] = c; succ[c] = d; succ[d] = a;
  }
  edges.forEach(function (e) {
    var p = e[0], q = e[1];
    var pi = p % hc, pj = Math.floor(p / hc), qi = q % hc, qj = Math.floor(q / hc);
    if (qj === pj && qi === pi + 1) { /* right */
      var b = cell(pi, pj, 1, 0), c = cell(pi, pj, 1, 1), a2 = cell(qi, qj, 0, 0), d2 = cell(qi, qj, 0, 1);
      succ[b] = a2; succ[d2] = c;
    } else if (qj === pj && qi === pi - 1) { /* left: swap roles */
      var bq = cell(qi, qj, 1, 0), cq = cell(qi, qj, 1, 1), a2p = cell(pi, pj, 0, 0), d2p = cell(pi, pj, 0, 1);
      succ[bq] = a2p; succ[d2p] = cq;
    } else if (qi === pi && qj === pj + 1) { /* down */
      var cc = cell(pi, pj, 1, 1), dd = cell(pi, pj, 0, 1), a3 = cell(qi, qj, 0, 0), b3 = cell(qi, qj, 1, 0);
      succ[cc] = b3; succ[a3] = dd;
    } else if (qi === pi && qj === pj - 1) { /* up: swap roles */
      var cq2 = cell(qi, qj, 1, 1), dq2 = cell(qi, qj, 0, 1), a3u = cell(pi, pj, 0, 0), b3u = cell(pi, pj, 1, 0);
      succ[cq2] = b3u; succ[a3u] = dq2;
    }
  });
  var pos = new Array(N), cur2 = 0;
  for (i = 0; i < N; i++) { pos[cur2] = i; cur2 = succ[cur2]; }
  if (cur2 !== 0) return null;
  return { next: succ, pos: pos, size: N };
}
function cycleDist(cyc, from, to) { return (cyc.pos[to] - cyc.pos[from] + cyc.size) % cyc.size; }
function bodyOnArc(st, cyc) {
  /* The invariant a shortcut preserves is cycle ORDER, not
     contiguity: walking the body from tail to head, cycle
     positions strictly advance and never wrap a full turn. */
  var i, acc = 0;
  for (i = st.body.length - 1; i >= 1; i--) {
    var d = cycleDist(cyc, st.body[i], st.body[i - 1]);
    if (d < 1) return false;
    acc += d;
    if (acc >= cyc.size) return false;
  }
  return true;
}
function neighbors(st, cellI) {
  var x = cellI % st.cols, y = Math.floor(cellI / st.cols), out = [];
  for (var k = 0; k < 4; k++) {
    var d = DIR_NAMES[k], v = DIRS[d], nx = x + v.x, ny = y + v.y;
    if (nx < 0 || ny < 0 || nx >= st.cols || ny >= st.rows) continue;
    var ni = idx(st.cols, nx, ny);
    if (st.portals) { var pp = portalPair(st.cols, st.rows); if (ni === pp[0]) ni = pp[1]; else if (ni === pp[1]) ni = pp[0]; }
    out.push({ dir: d, cell: ni });
  }
  return out;
}
function legalMoves(st) {
  var tail = st.body[st.body.length - 1];
  return neighbors(st, st.body[0]).filter(function (m) {
    if (st.body.length > 1 && m.dir === OPP[st.dir] && st.body[1] === m.cell) return false;
    return !st.occ.has(m.cell) || m.cell === tail;
  });
}
function bfsPath(st, from, to, blocked) {
  if (from === to) return [from];
  var N = st.cols * st.rows, prev = new Int32Array(N).fill(-2), q = [from], qh = 0;
  prev[from] = -1;
  while (qh < q.length) {
    var cur = q[qh++];
    var ns = neighbors(st, cur), k;
    for (k = 0; k < ns.length; k++) {
      var ni = ns[k].cell;
      if (prev[ni] !== -2) continue;
      if (blocked.has(ni) && ni !== to) continue;
      prev[ni] = cur;
      if (ni === to) { qh = q.length; break; }
      q.push(ni);
    }
  }
  if (prev[to] === -2) return null;
  var path = [], c = to;
  while (c !== -1) { path.unshift(c); c = prev[c]; }
  return path;
}
function dirBetween(st, a, b) {
  var ax = a % st.cols, ay = Math.floor(a / st.cols), bx = b % st.cols, by = Math.floor(b / st.cols);
  var ns = neighbors(st, a), k;
  for (k = 0; k < ns.length; k++) if (ns[k].cell === b) return ns[k].dir;
  if (bx === ax && by === ay - 1) return "U";
  if (bx === ax && by === ay + 1) return "D";
  if (bx === ax - 1 && by === ay) return "L";
  if (bx === ax + 1 && by === ay) return "R";
  return null;
}
function floodCount(st, from, blocked) {
  var N = st.cols * st.rows, seen = new Uint8Array(N), q = [from], n = 0;
  seen[from] = 1;
  while (q.length) {
    var cur = q.pop(); n++;
    var ns = neighbors(st, cur), k;
    for (k = 0; k < ns.length; k++) { var ni = ns[k].cell; if (!seen[ni] && !blocked.has(ni)) { seen[ni] = 1; q.push(ni); } }
  }
  return n;
}
function solveGreedy(st) {
  var head = st.body[0], tail = st.body[st.body.length - 1];
  var blocked = new Set(st.body); blocked.delete(tail);
  if (st.food >= 0) {
    var path = bfsPath(st, head, st.food, blocked);
    if (path && path.length > 1) {
      var sim = clone(st), ok = true, s;
      for (s = 1; s < path.length; s++) {
        var d = dirBetween(sim, sim.body[0], path[s]);
        if (!d) { ok = false; break; }
        var ev = step(sim, d);
        if (ev.indexOf("die") >= 0) { ok = false; break; }
      }
      if (ok && sim.alive) {
        var nt = sim.body[sim.body.length - 1];
        var nb = new Set(sim.body); nb.delete(nt);
        if (bfsPath(sim, sim.body[0], nt, nb)) return { dir: dirBetween(st, head, path[1]), reason: "shortest-safe", solver: "greedy" };
      }
    }
    var chase = bfsPath(st, head, tail, blocked);
    if (chase && chase.length > 1) return { dir: dirBetween(st, head, chase[1]), reason: "chase-tail", solver: "greedy" };
  }
  var legal = legalMoves(st);
  if (!legal.length) return { dir: st.dir, reason: "any-legal", solver: "greedy" };
  var best = null, bestScore = -1;
  legal.forEach(function (m) {
    var b2 = new Set(st.body); b2.delete(tail);
    var space = floodCount(st, m.cell, b2);
    var fd = st.food >= 0 ? Math.abs((m.cell % st.cols) - (st.food % st.cols)) + Math.abs(Math.floor(m.cell / st.cols) - Math.floor(st.food / st.cols)) : 0;
    var score = space * 1000 + fd;
    if (score > bestScore) { bestScore = score; best = m; }
  });
  return { dir: best.dir, reason: "max-distance", solver: "greedy" };
}
function solveHamilton(st, cyc) {
  if (st.portals || !cyc) { var g = solveGreedy(st); g.solver = "greedy"; return g; }
  if (!bodyOnArc(st, cyc)) { var g2 = solveGreedy(st); return g2; }
  var head = st.body[0], tail = st.body[st.body.length - 1];
  var occRatio = st.body.length / (st.cols * st.rows);
  if (occRatio <= 0.5 && st.food >= 0) {
    var dTail = cycleDist(cyc, head, tail), dFood = cycleDist(cyc, head, st.food);
    var legal = legalMoves(st), best = null, bestJump = 1;
    legal.forEach(function (m) {
      var jump = cycleDist(cyc, head, m.cell);
      if (jump > bestJump && jump < dTail - 1 && jump <= dFood) { bestJump = jump; best = m; }
    });
    if (best) return { dir: best.dir, reason: "shortcut", solver: "hamilton" };
  }
  var nxt = cyc.next[head];
  var d = dirBetween(st, head, nxt);
  return { dir: d || st.dir, reason: "cycle", solver: "hamilton" };
}
function solve(st, cyc) { return cyc && !st.portals ? solveHamilton(st, cyc) : solveGreedy(st); }
function bot(seed, solverName, opts) {
  opts = opts || {};
  var cols = opts.cols || 18, rows = opts.rows || 18;
  var st = create({ cols: cols, rows: rows, seed: seed >>> 0, portals: false });
  var cyc = buildCycle(cols, rows, (seed >>> 0) ^ 0x5f3759df);
  if (solverName === "hamilton" && cyc) {
    /* start the body on the cycle arc */
    var h = st.body[0], p1 = 0, i;
    /* find predecessor chain: cells whose next is h */
    var inv = new Array(cyc.size);
    for (i = 0; i < cyc.size; i++) inv[cyc.next[i]] = i;
    var b1 = inv[h], b2 = inv[b1];
    st.occ.delete(st.body[1]); st.occ.delete(st.body[2]);
    st.body = [h, b1, b2]; st.occ.add(b1); st.occ.add(b2);
    var dv = dirBetween(st, b1, h); if (dv) st.dir = dv;
  }
  var maxSteps = opts.maxSteps || 400000, guard = 0;
  while (st.alive && !st.won && guard++ < maxSteps) {
    var s = solverName === "hamilton" ? solveHamilton(st, cyc) : solveGreedy(st);
    step(st, s.dir);
  }
  return { len: st.body.length, won: st.won, alive: st.alive, steps: st.steps, eaten: st.eaten, solver: solverName };
}
global.SnakeCoreV2 = {
  marker: "bn479-core-1",
  DIRS: DIRS, OPP: OPP,
  mulberry32: mulberry32, gameId: gameId, intervalFor: intervalFor,
  idx: idx, xy: xy, portalPair: portalPair,
  create: create, snapshot: snapshot, restore: restore, clone: clone,
  placeFood: placeFood, freeCells: freeCells, step: step,
  buildCycle: buildCycle, cycleDist: cycleDist, bodyOnArc: bodyOnArc,
  legalMoves: legalMoves, solveGreedy: solveGreedy, solveHamilton: solveHamilton, solve: solve,
  bot: bot
};
})(typeof window !== "undefined" ? window : globalThis);
