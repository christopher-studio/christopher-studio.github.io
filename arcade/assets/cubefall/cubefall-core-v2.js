/* CubefallCoreV2 — clean-room pure logic core for CUBEFALL 3D
   (BN-482). The well stays 10x20 and the piece stays a chunk of
   genuine Rubik's cubies whose FRONT PROJECTION STAMP decides the
   cells — that stamp method is the tile's identity (a true 3D pit
   is a separate title, spec section 6). Published tables moved
   here as the single source: piece cubies, rotation matrices,
   re-anchor kicks [[0,0],[-1,0],[1,0],[0,1],[-2,0],[2,0],[0,-1]],
   weighted bag (shell weights as-is: 3x5 + 2x4 + 1 = 24 draws
   per bag — the spec text's "total 22" was a miscount found in
   the BN-482 inventory; the shell's actual weights are the
   source of truth), 6-colour target bag (one full cycle
   guaranteed), fall curve max(0.06, 0.9*0.82^level) seconds,
   lock delay 400ms / move-reset cap 12 / clear flash 250ms, and
   LINE_BASE [0,4800,10800,16800,24000] with the legacy guard
   score = LINE_BASE[min(cleared,4)] (module 07 inventory: a lock
   can only complete rows its stamp touches, stamp height <= 4,
   and the shell already capped at 4). All randomness flows
   through an explicit rng state carried in the state record —
   there is no Math.random anywhere in this core. The resident
   cube's scramble generation (22 moves, no same face twice in a
   row) and its inverse solution list also live here; the shell
   keeps the animation. Assist / bot: exhaustive search over the
   effective orientations (24 rotations deduplicated by stamp)
   times every column, evaluated with the published weights
   EVAL below. Game ids are cfv2-*. */
(function (global) {
"use strict";
var W = 10, H = 20;
var COLORS = { white: "#f2f2f2", yellow: "#ffd21f", red: "#e5322d", orange: "#ff7a1a", green: "#00a651", blue: "#2470e0" };
var COLOR_KEYS = Object.keys(COLORS);
var DIRS = { px: [1, 0, 0], nx: [-1, 0, 0], py: [0, 1, 0], ny: [0, -1, 0], pz: [0, 0, 1], nz: [0, 0, -1] };
var PIECE_CUBIES = {
  "2X2": null, "3X3": null,
  "I-CUBE": [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0]],
  "L-CUBE": [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, -1, 0]],
  "T-CUBE": [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0]],
  "Z-CUBE": [[0, 1, 0], [1, 1, 0], [1, 0, 0], [2, 0, 0]],
  "S-CUBE": [[0, 0, 0], [1, 0, 0], [1, 1, 0], [2, 1, 0]],
  "STEP": [[0, 0, 1], [1, 0, 1], [1, 0, 0], [2, 0, 0], [2, 1, 0], [2, 1, -1]],
  "CORNER": [[0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], [2, 0, 0], [0, 0, 2]],
  "PILLAR": [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0]]
};
(function buildCubes() {
  var a = [], b = [], x, y, z;
  for (x = 0; x < 2; x++) for (y = 0; y < 2; y++) for (z = 0; z < 2; z++) a.push([x, y, z]);
  for (x = 0; x < 3; x++) for (y = 0; y < 3; y++) for (z = 0; z < 3; z++) b.push([x, y, z]);
  PIECE_CUBIES["2X2"] = a; PIECE_CUBIES["3X3"] = b;
})();
var PIECE_NAMES = Object.keys(PIECE_CUBIES);
var BAG_WEIGHTS = { "I-CUBE": 3, "L-CUBE": 3, "T-CUBE": 3, "Z-CUBE": 3, "S-CUBE": 3, "2X2": 2, "STEP": 2, "CORNER": 2, "PILLAR": 2, "3X3": 1 };
var IDENT = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
var ROT = {
  z: { "1": [[0, 1, 0], [-1, 0, 0], [0, 0, 1]], "-1": [[0, -1, 0], [1, 0, 0], [0, 0, 1]] },
  y: { "1": [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], "-1": [[0, 0, -1], [0, 1, 0], [1, 0, 0]] },
  x: { "1": [[1, 0, 0], [0, 0, -1], [0, 1, 0]], "-1": [[1, 0, 0], [0, 0, 1], [0, -1, 0]] }
};
var KICKS = [[0, 0], [-1, 0], [1, 0], [0, 1], [-2, 0], [2, 0], [0, -1]];
var LINE_BASE = [0, 4800, 10800, 16800, 24000];
var LOCK_DELAY_MS = 400, MAX_RESETS = 12, CLEAR_FLASH_MS = 250;
var EVAL = { clear: 1000, aggHeight: -5, holes: -30, bumpiness: -8 };
function matMul(a, b) { var r = [[0,0,0],[0,0,0],[0,0,0]], i, j; for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) r[i][j] = a[i][0]*b[0][j] + a[i][1]*b[1][j] + a[i][2]*b[2][j]; return r; }
function matVec(m, v) { return [m[0][0]*v[0] + m[0][1]*v[1] + m[0][2]*v[2], m[1][0]*v[0] + m[1][1]*v[1] + m[1][2]*v[2], m[2][0]*v[0] + m[2][1]*v[1] + m[2][2]*v[2]]; }
function dirKeyOf(v) { var x = Math.round(v[0]), y = Math.round(v[1]), z = Math.round(v[2]), k; for (k in DIRS) { var d = DIRS[k]; if (d[0] === x && d[1] === y && d[2] === z) return k; } return "pz"; }
function rngNext(st) { st.rngS = (st.rngS + 0x6D2B79F5) >>> 0; var t = st.rngS; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function gameId(seed, n) { return "cfv2-" + (seed >>> 0).toString(36) + "-" + (n | 0); }
function fallIntervalSec(level) { return Math.max(0.06, 0.9 * Math.pow(0.82, level | 0)); }
function scoreFor(cleared) { return LINE_BASE[Math.min(Math.max(cleared | 0, 0), 4)]; }
function emptyGrid() { var g = [], r; for (r = 0; r < H; r++) g.push(new Array(W).fill(null)); return g; }
function cloneGrid(g) { return g.map(function (r) { return r.slice(); }); }
function computeStamp(piece) {
  var frontDir = dirKeyOf(piece.R[2]), map = {}, cells = [], minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, k;
  piece.cubies.forEach(function (c) {
    var w = matVec(piece.R, c.p), key = w[0] + "," + w[1];
    if (!map[key] || w[2] > map[key].wz) map[key] = { wx: w[0], wy: w[1], wz: w[2], color: c.stickers[frontDir] || "white" };
  });
  for (k in map) { var c = map[k]; cells.push(c); if (c.wx < minX) minX = c.wx; if (c.wx > maxX) maxX = c.wx; if (c.wy < minY) minY = c.wy; if (c.wy > maxY) maxY = c.wy; }
  cells.sort(function (a, b) { return (a.wy - b.wy) || (a.wx - b.wx); });
  return { cells: cells, minX: minX, maxX: maxX, minY: minY, maxY: maxY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
function collides(grid, stamp, ax, ay) {
  for (var i = 0; i < stamp.cells.length; i++) { var c = stamp.cells[i], col = ax + c.wx, row = ay - c.wy; if (col < 0 || col >= W || row >= H) return true; if (row >= 0 && grid[row][col]) return true; }
  return false;
}
function ghostAy(grid, stamp, ax, ay) { var gy = ay; while (!collides(grid, stamp, ax, gy + 1)) gy++; return gy; }
/* Spawn state: the bag + target bag + rng live in one record so a
   snapshot restores the exact draw sequence. */
function createDrawState(seed) { return { rngS: (seed >>> 0) || 1, bag: [], targetBag: [], drawn: 0, id: gameId(seed >>> 0, 0) }; }
function refillBag(st) { st.bag = []; PIECE_NAMES.forEach(function (n) { for (var i = 0; i < (BAG_WEIGHTS[n] || 1); i++) st.bag.push(n); }); for (var i = st.bag.length - 1; i > 0; i--) { var j = Math.floor(rngNext(st) * (i + 1)), t = st.bag[i]; st.bag[i] = st.bag[j]; st.bag[j] = t; } }
function drawTarget(st) { if (!st.targetBag.length) { st.targetBag = COLOR_KEYS.slice(); for (var i = st.targetBag.length - 1; i > 0; i--) { var j = Math.floor(rngNext(st) * st.targetBag.length), t = st.targetBag[i]; st.targetBag[i] = st.targetBag[j]; st.targetBag[j] = t; } } return st.targetBag.pop(); }
function createPiece(st, name) {
  if (!st.bag.length) refillBag(st);
  name = name || st.bag.pop();
  var defs = PIECE_CUBIES[name], posSet = new Set(defs.map(function (p) { return p.join(","); }));
  var cubies = defs.map(function (p) {
    var stickers = {};
    for (var k in DIRS) { var d = DIRS[k]; if (!posSet.has((p[0] + d[0]) + "," + (p[1] + d[1]) + "," + (p[2] + d[2]))) stickers[k] = COLOR_KEYS[Math.floor(rngNext(st) * 6)]; }
    return { p: p.slice(), stickers: stickers };
  });
  var convOrder = cubies.map(function (c, i) { return i; });
  for (var i = convOrder.length - 1; i > 0; i--) { var j = Math.floor(rngNext(st) * (i + 1)), t = convOrder[i]; convOrder[i] = convOrder[j]; convOrder[j] = t; }
  st.drawn++;
  return { name: name, cubies: cubies, R: IDENT.map(function (r) { return r.slice(); }), ax: 0, ay: 0, target: drawTarget(st), convOrder: convOrder, convCount: 0, flips: {}, spawnAy: 0, dropTotal: 1 };
}
/* Rotation with the legacy re-anchor (preserve left edge and
   bottom row) and the published kick table. Returns null when no
   kick fits (rotation cancelled, exactly like the shell). */
function rotateTry(grid, piece, axis, dir) {
  var oldStamp = computeStamp(piece), oldLeft = piece.ax + oldStamp.minX, oldBottom = piece.ay - oldStamp.minY;
  var newR = matMul(ROT[axis][String(dir)], piece.R);
  var probe = { name: piece.name, cubies: piece.cubies, R: newR, ax: 0, ay: 0 }, ns = computeStamp(probe);
  var baseAx = oldLeft - ns.minX, baseAy = oldBottom + ns.minY;
  for (var i = 0; i < KICKS.length; i++) { var cax = baseAx + KICKS[i][0], cay = baseAy - KICKS[i][1]; if (!collides(grid, ns, cax, cay)) return { R: newR, ax: cax, ay: cay, kick: i, stamp: ns }; }
  return null;
}
/* Lock: at lock every cubie is the target colour, so the stamp is
   written in the target colour. Returns a NEW grid. */
function lock(grid, piece) {
  var g = cloneGrid(grid), st = computeStamp(piece), topOut = false, written = 0;
  st.cells.forEach(function (c) { var col = piece.ax + c.wx, row = piece.ay - c.wy; if (row < 0) { topOut = true; return; } if (row < H && col >= 0 && col < W) { g[row][col] = piece.target; written++; } });
  var full = []; for (var r = 0; r < H; r++) if (g[r].every(function (v) { return !!v; })) full.push(r);
  return { grid: g, cleared: full.length, fullRows: full, written: written, stampCells: st.cells.length, topOut: topOut, scoreBase: scoreFor(full.length) };
}
function collapse(grid, rows) { var keep = []; for (var r = 0; r < H; r++) if (rows.indexOf(r) < 0) keep.push(grid[r].slice()); while (keep.length < H) keep.unshift(new Array(W).fill(null)); return keep; }
function settle(grid, piece) { var lk = lock(grid, piece); return { grid: lk.cleared ? collapse(lk.grid, lk.fullRows) : lk.grid, cleared: lk.cleared, fullRows: lk.fullRows, written: lk.written, stampCells: lk.stampCells, topOut: lk.topOut, scoreBase: lk.scoreBase }; }
/* Effective orientations: all 24 rotations, deduplicated by the
   stamp signature (shape + front colours are NOT part of the
   signature — placement geometry only; colour converges anyway). */
var OR_CACHE = {};
function orientations(name) {
  if (OR_CACHE[name]) return OR_CACHE[name];
  var base = { name: name, cubies: PIECE_CUBIES[name].map(function (p) { return { p: p.slice(), stickers: { pz: "white" } }; }), R: IDENT.map(function (r) { return r.slice(); }) };
  var seen = {}, out = [], mats = [IDENT.map(function (r) { return r.slice(); })];
  var gens = [ROT.z["1"], ROT.y["1"], ROT.x["1"]];
  for (var i = 0; i < mats.length; i++) gens.forEach(function (g) { var m = matMul(g, mats[i]); var key = m.flat().join(","); if (!mats.some(function (x) { return x.flat().join(",") === key; })) mats.push(m); });
  mats.forEach(function (m) { var p = { name: name, cubies: base.cubies, R: m }, st = computeStamp(p), sig = st.cells.map(function (c) { return (c.wx - st.minX) + "," + (c.wy - st.minY); }).sort().join(";"); if (!seen[sig]) { seen[sig] = 1; out.push({ R: m, stamp: st }); } });
  OR_CACHE[name] = out;
  return out;
}
function evaluate(grid) {
  var heights = [], holes = 0, agg = 0, bump = 0, x, r;
  for (x = 0; x < W; x++) { var hgt = 0; for (r = 0; r < H; r++) { if (grid[r][x]) { if (!hgt) hgt = H - r; } else if (hgt) holes++; } heights.push(hgt); agg += hgt; }
  for (x = 0; x < W - 1; x++) bump += Math.abs(heights[x] - heights[x + 1]);
  return { aggHeight: agg, holes: holes, bumpiness: bump, value: EVAL.aggHeight * agg + EVAL.holes * holes + EVAL.bumpiness * bump };
}
function bestMove(grid, piece) {
  var ors = orientations(piece.name), best = null;
  ors.forEach(function (o) {
    for (var left = -o.stamp.minX; left + o.stamp.maxX < W; left++) {
      var ax = left, ay = o.stamp.maxY;
      if (collides(grid, o.stamp, ax, ay)) continue;
      var gy = ghostAy(grid, o.stamp, ax, ay);
      var placed = { name: piece.name, cubies: piece.cubies, R: o.R, ax: ax, ay: gy, target: piece.target };
      var res = settle(grid, placed), ev = evaluate(res.grid);
      var value = EVAL.clear * res.cleared + ev.value;
      if (!best || value > best.value) best = { R: o.R, ax: ax, ay: gy, value: value, cleared: res.cleared, holes: ev.holes, aggHeight: ev.aggHeight, bumpiness: ev.bumpiness, grid: res.grid, reason: res.cleared > 0 ? "clear-" + res.cleared : (ev.holes === 0 ? "no-new-hole-best" : "least-damage") };
    }
  });
  return best;
}
var REASON_JA = { "no-new-hole-best": "穴が増えない最善の置き方", "least-damage": "穴と凹凸の増加が最も小さい置き方" };
function reasonJa(r) { if (!r) return ""; if (r.reason.indexOf("clear-") === 0) return r.reason.slice(6) + "行消える置き方"; return REASON_JA[r.reason] || ""; }
/* Bot: plays a full game on its own draw stream with bestMove. */
function bot(seed, maxPieces) {
  var st = createDrawState(seed), grid = emptyGrid(), placed = 0, lines = 0, score = 0, cap = maxPieces || 1000;
  while (placed < cap) {
    var piece = createPiece(st), ors = orientations(piece.name), spawnStamp = computeStamp(piece);
    var ax0 = Math.floor((W - spawnStamp.w) / 2) - spawnStamp.minX, ay0 = spawnStamp.maxY;
    if (collides(grid, spawnStamp, ax0, ay0)) break;
    var mv = bestMove(grid, piece);
    if (!mv) break;
    var res = settle(grid, { name: piece.name, cubies: piece.cubies, R: mv.R, ax: mv.ax, ay: mv.ay, target: piece.target });
    if (res.topOut) break;
    grid = res.grid; lines += res.cleared; score += res.scoreBase + 120 * res.stampCells; placed++;
  }
  return { placed: placed, lines: lines, score: score, toppedOut: placed < cap, id: gameId(seed >>> 0, placed) };
}
/* Resident cube scramble: 22 moves, never the same face twice in
   a row; solution is the exact inverse sequence reversed. */
function scramble(st) {
  var faces = [];
  ["x", "y", "z"].forEach(function (a, ai) { faces.push({ axis: a, ai: ai, layer: 1 }); faces.push({ axis: a, ai: ai, layer: -1 }); });
  var scr = [], prev = null;
  for (var i = 0; i < 22; i++) { var f; do { f = faces[Math.floor(rngNext(st) * 6)]; } while (prev && f.axis === prev.axis && f.layer === prev.layer); var mv = { axis: f.axis, ai: f.ai, layer: f.layer, dir: rngNext(st) < 0.5 ? 1 : -1 }; scr.push(mv); prev = f; }
  return { moves: scr, solution: scr.slice().reverse().map(function (m) { return { axis: m.axis, ai: m.ai, layer: m.layer, dir: -m.dir }; }) };
}
function snapshot(st) { return { rngS: st.rngS, bag: st.bag.slice(), targetBag: st.targetBag.slice(), drawn: st.drawn, id: st.id }; }
function restoreDraw(snap) { return { rngS: snap.rngS >>> 0, bag: (snap.bag || []).slice(), targetBag: (snap.targetBag || []).slice(), drawn: snap.drawn | 0, id: snap.id || "" }; }
global.CubefallCoreV2 = {
  W: W, H: H, COLORS: COLORS, COLOR_KEYS: COLOR_KEYS, PIECE_CUBIES: PIECE_CUBIES, PIECE_NAMES: PIECE_NAMES,
  BAG_WEIGHTS: BAG_WEIGHTS, ROT: ROT, KICKS: KICKS, LINE_BASE: LINE_BASE, LOCK_DELAY_MS: LOCK_DELAY_MS,
  MAX_RESETS: MAX_RESETS, CLEAR_FLASH_MS: CLEAR_FLASH_MS, EVAL: EVAL,
  fallIntervalSec: fallIntervalSec, scoreFor: scoreFor, gameId: gameId,
  computeStamp: computeStamp, collides: collides, ghostAy: ghostAy, emptyGrid: emptyGrid, cloneGrid: cloneGrid,
  createDrawState: createDrawState, createPiece: createPiece, drawTarget: drawTarget,
  rotateTry: rotateTry, lock: lock, collapse: collapse, settle: settle,
  orientations: orientations, evaluate: evaluate, bestMove: bestMove, reasonJa: reasonJa, bot: bot,
  scramble: scramble, snapshot: snapshot, restoreDraw: restoreDraw, rngNext: rngNext
};
})(typeof window !== "undefined" ? window : globalThis);
