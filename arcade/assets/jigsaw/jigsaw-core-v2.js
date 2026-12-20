/* JigsawCoreV2 — BN-591. Pure jigsaw core.
   No DOM, no storage, no coins, and no platform randomness or clocks
   inside: every random draw comes from the rng function injected by
   the shell (ARCADE_RNG.createRng(seed * 31 + size) — the same
   mulberry32 family and the same consumption order as the legacy
   in-section copy, so every fixed vector and every settlement key
   is unchanged).
   The core owns: seeded generation (tray permutation + the BN-509
   tab / blank sign tables + the verbatim knobbed piece outline),
   the piece / group state (groups are the connected components of
   pieces sitting at exact home-relative offsets, computed with a
   union-find on demand — a group is fully described by its single
   origin vector, the offset of every member from its home cell),
   tap placement with the legacy semantics, drag moves of whole
   groups, relative connection (snap tolerance SNAP, in cell units,
   for both the board lock and neighbour joins), the completion
   predicate, and export / import of an in-progress board.
   Frozen game design: 3x3 / 4x4, three generated scenes chosen by
   |seed| % 3, a piece placed on its own cell locks, wrong-cell
   placement and unplace stay legal, settlement (jigsawClear 30,
   once per scene + size + seed) and the record key stay with the
   shell exactly as before. Marker: bn591-core-1. */
(function (global) {
"use strict";
var SNAP = 0.25;
function homeOf(id, size) { return { col: id % size, row: Math.floor(id / size) }; }
function edgeSeg(x0, y0, x1, y1, nx, ny, s, cell) {
  if (!s) return "L " + x1 + " " + y1;
  var h = cell * 0.22;
  function P(t, w) { return (x0 + (x1 - x0) * t + nx * w * s).toFixed(1) + " " + (y0 + (y1 - y0) * t + ny * w * s).toFixed(1); }
  return "L " + P(0.35, 0) + " C " + P(0.44, 0) + " " + P(0.40, h) + " " + P(0.50, h) +
         " C " + P(0.60, h) + " " + P(0.56, 0) + " " + P(0.65, 0) + " L " + x1 + " " + y1;
}
function piecePath(piece, size, hSign, vSign) {
  var cell = 300 / size;
  var col = piece % size, row = Math.floor(piece / size);
  var top = row === 0 ? 0 : -hSign[row][col];
  var bottom = row === size - 1 ? 0 : hSign[row + 1][col];
  var left = col === 0 ? 0 : -vSign[row][col];
  var right = col === size - 1 ? 0 : vSign[row][col + 1];
  return "M 0 0 " +
    edgeSeg(0, 0, cell, 0, 0, -1, top, cell) +
    edgeSeg(cell, 0, cell, cell, 1, 0, right, cell) +
    edgeSeg(cell, cell, 0, cell, 0, 1, bottom, cell) +
    edgeSeg(0, cell, 0, 0, -1, 0, left, cell) + " Z";
}
function createGame(seed, size, rng) {
  size = size === 4 ? 4 : 3;
  var n = size * size, i, r, c;
  var perm = [];
  for (i = 0; i < n; i++) perm.push(i);
  for (i = n - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  if (perm.every(function (v, k) { return v === k; })) { var t0 = perm[0]; perm[0] = perm[1]; perm[1] = t0; }
  var hSign = [], vSign = [];
  for (r = 0; r < size; r++) { hSign.push([]); vSign.push([]); for (c = 0; c < size; c++) { hSign[r].push(r > 0 ? (rng() < 0.5 ? 1 : -1) : 0); vSign[r].push(c > 0 ? (rng() < 0.5 ? 1 : -1) : 0); } }
  var pieces = [];
  for (i = 0; i < n; i++) pieces.push({ id: i, mode: "tray", x: null, y: null });
  return { seed: seed, size: size, scene: Math.abs(seed) % 3, perm: perm, hSign: hSign, vSign: vSign, pieces: pieces };
}
function pieceAt(g, x, y) {
  for (var i = 0; i < g.pieces.length; i++) { var p = g.pieces[i]; if (p.mode === "placed" && p.x === x && p.y === y) return p; }
  return null;
}
function originOf(g, p) { var h = homeOf(p.id, g.size); return { x: p.x - h.col, y: p.y - h.row }; }
/* Union-find over placed pieces: two pieces join when they are
   home-adjacent and sit at exactly that home-relative offset. */
function groupsOf(g) {
  var parent = {};
  function find(a) { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; }
  var placed = g.pieces.filter(function (p) { return p.mode === "placed"; });
  placed.forEach(function (p) { parent[p.id] = p.id; });
  placed.forEach(function (p) {
    placed.forEach(function (q) {
      if (q.id <= p.id) return;
      var hp = homeOf(p.id, g.size), hq = homeOf(q.id, g.size);
      var dhx = hq.col - hp.col, dhy = hq.row - hp.row;
      if (Math.abs(dhx) + Math.abs(dhy) !== 1) return;
      if (Math.abs((q.x - p.x) - dhx) < 0.01 && Math.abs((q.y - p.y) - dhy) < 0.01) {
        var ra = find(p.id), rb = find(q.id); if (ra !== rb) parent[ra] = rb;
      }
    });
  });
  var map = {};
  placed.forEach(function (p) { var r = find(p.id); if (!map[r]) map[r] = []; map[r].push(p.id); });
  return Object.keys(map).map(function (k) { return map[k].sort(function (a, b) { return a - b; }); });
}
function groupOf(g, id) {
  var gs = groupsOf(g);
  for (var i = 0; i < gs.length; i++) if (gs[i].indexOf(id) >= 0) return gs[i];
  return [id];
}
function groupOrigin(g, ids) {
  var p = g.pieces[ids[0]];
  return p && p.mode === "placed" ? originOf(g, p) : null;
}
function isLockedGroup(g, ids) { var o = groupOrigin(g, ids); return !!o && o.x === 0 && o.y === 0; }
function shiftGroup(g, ids, dx, dy) { ids.forEach(function (id) { var p = g.pieces[id]; if (p.mode === "placed") { p.x += dx; p.y += dy; } }); }
/* After a group lands at origin O: snap O to (0,0) when within
   tolerance (the board lock), then merge every other placed group
   whose origin is within tolerance of O (relative connection).
   Returns the ids that joined or locked in this call. */
function settleGroup(g, ids) {
  var joined = [];
  var o = groupOrigin(g, ids);
  if (!o) return joined;
  if (Math.abs(o.x) <= SNAP && Math.abs(o.y) <= SNAP) { shiftGroup(g, ids, -o.x, -o.y); o = { x: 0, y: 0 }; }
  var gs = groupsOf(g);
  for (var i = 0; i < gs.length; i++) {
    var other = gs[i];
    if (other.indexOf(ids[0]) >= 0) continue;
    var oo = groupOrigin(g, other);
    if (oo && Math.abs(oo.x - o.x) <= SNAP && Math.abs(oo.y - o.y) <= SNAP) {
      shiftGroup(g, other, o.x - oo.x, o.y - oo.y);
      other.forEach(function (id) { joined.push(id); });
    }
  }
  if (joined.length || (o.x === 0 && o.y === 0)) ids.forEach(function (id) { if (joined.indexOf(id) < 0) joined.push(id); });
  return joined;
}
function placeAtCell(g, piece, cell) {
  if (!g || piece < 0 || cell < 0 || piece >= g.pieces.length || cell >= g.pieces.length) return null;
  var p = g.pieces[piece];
  if (p.mode !== "tray") return null;
  var col = cell % g.size, row = Math.floor(cell / g.size);
  if (pieceAt(g, col, row)) return null;
  p.mode = "placed"; p.x = col; p.y = row;
  var joined = settleGroup(g, [piece]);
  return { placed: true, locked: isLockedGroup(g, groupOf(g, piece)), joined: joined };
}
function unplace(g, cell) {
  if (!g || cell < 0 || cell >= g.pieces.length) return false;
  var col = cell % g.size, row = Math.floor(cell / g.size);
  var p = pieceAt(g, col, row);
  if (!p) return false;
  if (p.id === cell && isLockedGroup(g, groupOf(g, p.id))) return false;
  p.mode = "tray"; p.x = null; p.y = null;
  return true;
}
function toTray(g, piece) {
  if (!g || piece < 0 || piece >= g.pieces.length) return false;
  var p = g.pieces[piece];
  if (p.mode !== "placed" || isLockedGroup(g, groupOf(g, piece))) return false;
  p.mode = "tray"; p.x = null; p.y = null;
  return true;
}
/* Drag: move the whole group of `piece` so that piece lands with
   its top-left at (x, y) in cell units, then settle (snap + join). */
function moveGroup(g, piece, x, y) {
  if (!g || piece < 0 || piece >= g.pieces.length || typeof x !== "number" || typeof y !== "number" || !isFinite(x) || !isFinite(y)) return null;
  var p = g.pieces[piece];
  if (p.mode === "placed" && isLockedGroup(g, groupOf(g, piece))) return null;
  var ids = p.mode === "placed" ? groupOf(g, piece) : [piece];
  if (p.mode === "tray") { p.mode = "placed"; p.x = x; p.y = y; }
  else shiftGroup(g, ids, x - p.x, y - p.y);
  var joined = settleGroup(g, ids);
  return { moved: true, group: groupOf(g, piece), locked: isLockedGroup(g, groupOf(g, piece)), joined: joined };
}
function isComplete(g) {
  return g.pieces.every(function (p) { var h = homeOf(p.id, g.size); return p.mode === "placed" && p.x === h.col && p.y === h.row; });
}
function exportState(g) {
  return { v: 1, seed: g.seed, size: g.size, scene: g.scene, perm: g.perm.slice(),
           hSign: g.hSign.map(function (r) { return r.slice(); }), vSign: g.vSign.map(function (r) { return r.slice(); }),
           pieces: g.pieces.map(function (p) { return { id: p.id, mode: p.mode, x: p.x, y: p.y }; }) };
}
function importState(d) {
  try {
    if (!d || d.v !== 1 || (d.size !== 3 && d.size !== 4) || typeof d.seed !== "number" || !isFinite(d.seed)) return null;
    var n = d.size * d.size, i, r, c;
    if (d.scene !== Math.abs(d.seed) % 3) return null;
    if (!Array.isArray(d.perm) || d.perm.length !== n) return null;
    var seen = {};
    for (i = 0; i < n; i++) { if (typeof d.perm[i] !== "number" || d.perm[i] < 0 || d.perm[i] >= n || seen[d.perm[i]]) return null; seen[d.perm[i]] = 1; }
    if (!Array.isArray(d.hSign) || !Array.isArray(d.vSign) || d.hSign.length !== d.size || d.vSign.length !== d.size) return null;
    for (r = 0; r < d.size; r++) {
      if (!Array.isArray(d.hSign[r]) || !Array.isArray(d.vSign[r]) || d.hSign[r].length !== d.size || d.vSign[r].length !== d.size) return null;
      for (c = 0; c < d.size; c++) {
        var hv = d.hSign[r][c], vv = d.vSign[r][c];
        if (r === 0 ? hv !== 0 : (hv !== 1 && hv !== -1)) return null;
        if (c === 0 ? vv !== 0 : (vv !== 1 && vv !== -1)) return null;
      }
    }
    if (!Array.isArray(d.pieces) || d.pieces.length !== n) return null;
    var pseen = {}, pieces = [];
    for (i = 0; i < n; i++) {
      var dp = d.pieces[i];
      if (!dp || typeof dp.id !== "number" || dp.id < 0 || dp.id >= n || pseen[dp.id]) return null;
      pseen[dp.id] = 1;
      if (dp.mode === "tray") pieces[dp.id] = { id: dp.id, mode: "tray", x: null, y: null };
      else if (dp.mode === "placed" && typeof dp.x === "number" && typeof dp.y === "number" && isFinite(dp.x) && isFinite(dp.y) && dp.x >= -1 && dp.y >= -1 && dp.x <= d.size && dp.y <= d.size) pieces[dp.id] = { id: dp.id, mode: "placed", x: dp.x, y: dp.y };
      else return null;
    }
    return { seed: d.seed, size: d.size, scene: d.scene, perm: d.perm.slice(),
             hSign: d.hSign.map(function (r2) { return r2.slice(); }), vSign: d.vSign.map(function (r2) { return r2.slice(); }), pieces: pieces };
  } catch (e) { return null; }
}
function stable(g) { return JSON.stringify(exportState(g)); }
var P4 = "M 0 0 L 35.0 0.0 C 44.0 0.0 40.0 -22.0 50.0 -22.0 C 60.0 -22.0 56.0 0.0 65.0 0.0 L 100 0L 100.0 35.0 C 100.0 44.0 122.0 40.0 122.0 50.0 C 122.0 60.0 100.0 56.0 100.0 65.0 L 100 100L 65.0 100.0 C 56.0 100.0 60.0 78.0 50.0 78.0 C 40.0 78.0 44.0 100.0 35.0 100.0 L 0 100L 0.0 65.0 C 0.0 56.0 -22.0 60.0 -22.0 50.0 C -22.0 40.0 0.0 44.0 0.0 35.0 L 0 0 Z";
function fixedVector(makeRng) {
  var out = {};
  [[410, 3], [410, 4], [1080, 3], [2026, 4], [7, 3]].forEach(function (sv) {
    var g = createGame(sv[0], sv[1], makeRng(sv[0], sv[1]));
    out[sv[0] + "x" + sv[1]] = { scene: g.scene, perm: g.perm, hSign: g.hSign, vSign: g.vSign };
  });
  return out;
}
function selfTest(makeRng) {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
  var V = fixedVector(makeRng);
  ck("vector 410x3 perm+scene", V["410x3"].scene === 2 && JSON.stringify(V["410x3"].perm) === "[7,3,4,5,0,6,8,1,2]");
  ck("vector 410x3 signs", JSON.stringify(V["410x3"].hSign) === "[[0,0,0],[1,-1,1],[1,-1,-1]]" && JSON.stringify(V["410x3"].vSign) === "[[0,-1,-1],[0,-1,1],[0,1,1]]");
  ck("vector 410x4 perm", JSON.stringify(V["410x4"].perm) === "[7,15,9,1,6,13,10,8,14,4,12,11,0,5,2,3]");
  ck("vector 1080x3 perm+scene", V["1080x3"].scene === 0 && JSON.stringify(V["1080x3"].perm) === "[2,1,8,0,4,3,7,6,5]");
  ck("vector 2026x4 perm+scene", V["2026x4"].scene === 1 && JSON.stringify(V["2026x4"].perm) === "[8,10,4,2,0,5,1,9,6,14,13,3,7,15,11,12]");
  ck("vector 7x3 perm+scene", V["7x3"].scene === 1 && JSON.stringify(V["7x3"].perm) === "[5,2,8,6,1,4,3,7,0]");
  ck("BN-509 canonical path (seed 410 piece 4)", piecePath(4, 3, V["410x3"].hSign, V["410x3"].vSign) === P4);
  var sane = true;
  for (var s = 0; s < 60 && sane; s++) {
    var g = createGame(9100 + s, s % 2 ? 4 : 3, makeRng(9100 + s, s % 2 ? 4 : 3));
    var seen = {};
    g.perm.forEach(function (v) { if (seen[v]) sane = false; seen[v] = 1; });
    if (Object.keys(seen).length !== g.size * g.size) sane = false;
    for (var r = 0; r < g.size; r++) for (var c = 0; c < g.size; c++) {
      if (r === 0 && g.hSign[r][c] !== 0) sane = false;
      if (c === 0 && g.vSign[r][c] !== 0) sane = false;
      if (r > 0 && Math.abs(g.hSign[r][c]) !== 1) sane = false;
      if (c > 0 && Math.abs(g.vSign[r][c]) !== 1) sane = false;
    }
  }
  ck("generation soundness over 60 seeds", sane);
  var g2 = createGame(410, 3, makeRng(410, 3));
  var mv = moveGroup(g2, 0, 0.3, 2.3);
  var mv2 = moveGroup(g2, 1, 1.32, 2.28);
  var grp = groupOf(g2, 0);
  ck("relative connection joins at a shared origin and stays unlocked", !!mv && !!mv2 && grp.length === 2 && !isLockedGroup(g2, grp));
  var snapBefore = stable(g2);
  moveGroup(g2, 0, g2.pieces[0].x, g2.pieces[0].y);
  ck("re-applying the same connection is idempotent", stable(g2) === snapBefore);
  var g3 = createGame(410, 3, makeRng(410, 3));
  for (var cell = 0; cell < 9; cell++) placeAtCell(g3, cell, cell);
  ck("tap placement alone completes the same board", isComplete(g3) && groupsOf(g3).length === 1);
  var g4 = createGame(410, 3, makeRng(410, 3));
  for (var k = 0; k < 9; k++) { var h = homeOf(k, 3); moveGroup(g4, k, h.col + 0.11, h.row - 0.07); }
  ck("drag with snap completes the identical final state", isComplete(g4) && stable(g4) === stable(g3));
  var rt = importState(JSON.parse(JSON.stringify(exportState(g2))));
  ck("export / import round trip is exact", !!rt && stable(rt) === stable(g2));
  var bad = JSON.parse(JSON.stringify(exportState(g2))); bad.pieces[0].mode = "placed"; bad.pieces[0].x = 99;
  var bad2 = JSON.parse(JSON.stringify(exportState(g2))); bad2.perm[0] = bad2.perm[1];
  ck("broken dumps are rejected", importState(bad) === null && importState(bad2) === null);
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.JigsawCoreV2 = {
  marker: "bn591-core-1", SNAP: SNAP,
  createGame: createGame, piecePath: piecePath, edgeSeg: edgeSeg,
  placeAtCell: placeAtCell, unplace: unplace, toTray: toTray, moveGroup: moveGroup,
  groupsOf: groupsOf, groupOf: groupOf, groupOrigin: groupOrigin, isLockedGroup: isLockedGroup,
  isComplete: isComplete, exportState: exportState, importState: importState, stable: stable,
  fixedVector: fixedVector, selfTest: selfTest, homeOf: homeOf
};
})(typeof window !== "undefined" ? window : this);
