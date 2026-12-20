/* TangramCoreV2 — BN-593. Pure tangram core.
   No DOM, no storage, no coins, and no randomness or clocks
   inside at all: the seven pieces, the start poses and the one
   puzzle are fixed assets, so the core is fully deterministic
   and proves it by replaying the same pose list to the identical
   coverage result (spec section 5) instead of a seeded RNG.
   The core owns: the verbatim seven-piece ledger (grid polygons,
   colours, symmetry periods, the one flippable piece, areas and
   shape groups), pose geometry (world vertices from a centroid
   pose, the centroid being the vertex average exactly as the
   shell has always defined it), the snap predicate with the
   frozen thresholds (centroid distance <= 9 field units, angle
   difference <= 10 degrees measured on the piece's symmetry
   period, the parallelogram must be unflipped), an exact
   coverage judge (vertical-slab union of the convex pieces
   clipped to the target silhouette: union / overlap / outside
   areas and the covered ratio), the puzzle ledger (the classic
   square only in this round, each entry carrying its verified
   solution poses), and serialize / restore for the shell's
   in-progress record.
   Completion is two-stage (spec section 4-1): the classic snap
   path stays first; the coverage path is the rescue path that
   also accepts geometrically exact tilings the snap path
   rejects — above all swapping the two large triangles or the
   two small triangles, which share a shape group. Coverage
   completes at coveredRatio >= 0.995 with overlap and outside
   each <= 0.5% of the target area and all seven pieces used.
   Frozen game design: the seven pieces' geometry, colours,
   symmetry and flippability, the start poses, the snap
   thresholds, 45-degree rotation steps, flip for the
   parallelogram only, settlement (tangramClear 30 coins, key
   tangram:square, first clear only) and the record key
   arcade-tangram-v1 all stay with the shell exactly as before.
   Marker: bn593-core-1. */
(function (global) {
"use strict";
var U = 40, OX = 10, OY = 10;
var SNAP_DIST = 9, SNAP_ANG = 10;
var COV_RATIO = 0.995, COV_TOL = 0.005;
var PIECES = [
  { id: "lt1", pts: [[0, 0], [4, 0], [2, 2]], color: "#e0483e", sym: 360, group: "large-tri" },
  { id: "lt2", pts: [[0, 0], [0, 4], [2, 2]], color: "#f2a03d", sym: 360, group: "large-tri" },
  { id: "mt", pts: [[4, 4], [2, 4], [4, 2]], color: "#2e9e4f", sym: 360, group: "mid-tri" },
  { id: "st1", pts: [[4, 0], [4, 2], [3, 1]], color: "#38b6ff", sym: 360, group: "small-tri" },
  { id: "st2", pts: [[2, 2], [1, 3], [3, 3]], color: "#7c5cd6", sym: 360, group: "small-tri" },
  { id: "sq", pts: [[3, 1], [4, 2], [3, 3], [2, 2]], color: "#f2c53d", sym: 90, group: "square" },
  { id: "pg", pts: [[0, 4], [1, 3], [3, 3], [2, 4]], color: "#e06aa8", sym: 180, group: "para", flippable: true }
];
var START = {
  lt1: { x: 262, y: 92, a: 90 }, lt2: { x: 262, y: 262, a: 270 }, mt: { x: 66, y: 262, a: 45 },
  st1: { x: 150, y: 238, a: 0 }, st2: { x: 150, y: 306, a: 90 }, sq: { x: 318, y: 150, a: 0 }, pg: { x: 262, y: 352, a: 0 }
};
function byId(id) { for (var i = 0; i < PIECES.length; i++) if (PIECES[i].id === id) return PIECES[i]; return null; }
function centroid(pts) { var x = 0, y = 0; pts.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / pts.length, y / pts.length]; }
function polyArea(pts) { var s = 0; for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; }
PIECES.forEach(function (p) {
  var c = centroid(p.pts);
  p.centroidGrid = c;
  p.area = polyArea(p.pts);
  p.local = p.pts.map(function (pt) { return [(pt[0] - c[0]) * U, (pt[1] - c[1]) * U]; });
  p.tx = OX + c[0] * U; p.ty = OY + c[1] * U;
});
var TARGET = [[OX, OY], [OX + 4 * U, OY], [OX + 4 * U, OY + 4 * U], [OX, OY + 4 * U]];
var TARGET_AREA = 16 * U * U;
var PUZZLES = [{
  id: "square",
  silhouette: [[0, 0], [4, 0], [4, 4], [0, 4]],
  area: 16,
  solution: PIECES.map(function (p) { return { id: p.id, x: p.tx, y: p.ty, a: 0, flip: false }; })
}];
function puzzle(id) { for (var i = 0; i < PUZZLES.length; i++) if (PUZZLES[i].id === id) return PUZZLES[i]; return PUZZLES[0]; }
function poseOf(id, pose) {
  var p = byId(id); if (!p || !pose) return null;
  var rad = (pose.a || 0) * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad), fx = pose.flip ? -1 : 1;
  return p.local.map(function (pt) {
    var x = pt[0] * fx, y = pt[1];
    return [pose.x + x * cos - y * sin, pose.y + x * sin + y * cos];
  });
}
function angDiff(a, b, sym) { var d = Math.abs(((a - b) % sym + sym) % sym); return Math.min(d, sym - d); }
function snapCheck(id, pose, puzzleId) {
  var p = byId(id); if (!p || !pose) return false;
  var sol = null;
  puzzle(puzzleId).solution.forEach(function (s) { if (s.id === id) sol = s; });
  if (!sol) return false;
  var dx = pose.x - sol.x, dy = pose.y - sol.y;
  return Math.hypot(dx, dy) <= SNAP_DIST && angDiff(pose.a || 0, sol.a || 0, p.sym) <= SNAP_ANG && (!p.flippable || !!pose.flip === !!sol.flip);
}
/* Sutherland-Hodgman clip of a convex subject by a convex clip
   polygon (either winding; the inside test follows the clip
   polygon's signed area). */
function clipConvex(subject, clip) {
  var area = 0; for (var i = 0; i < clip.length; i++) { var a = clip[i], b = clip[(i + 1) % clip.length]; area += a[0] * b[1] - b[0] * a[1]; }
  var sgn = area >= 0 ? 1 : -1;
  var out = subject.slice();
  for (var e = 0; e < clip.length; e++) {
    var A = clip[e], B = clip[(e + 1) % clip.length];
    function inside(pt) { return sgn * ((B[0] - A[0]) * (pt[1] - A[1]) - (B[1] - A[1]) * (pt[0] - A[0])) >= -1e-9; }
    function crossPt(P, Q) {
      var d1 = (B[0] - A[0]) * (P[1] - A[1]) - (B[1] - A[1]) * (P[0] - A[0]);
      var d2 = (B[0] - A[0]) * (Q[1] - A[1]) - (B[1] - A[1]) * (Q[0] - A[0]);
      var t = d1 / (d1 - d2);
      return [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
    }
    var inp = out; out = [];
    if (!inp.length) break;
    var S = inp[inp.length - 1];
    for (var j = 0; j < inp.length; j++) {
      var E = inp[j];
      if (inside(E)) { if (!inside(S)) out.push(crossPt(S, E)); out.push(E); }
      else if (inside(S)) out.push(crossPt(S, E));
      S = E;
    }
  }
  return out;
}
function segX(a, b, c, d) {
  var r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]];
  var den = r[0] * s[1] - r[1] * s[0]; if (!den) return null;
  var t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
  var u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  if (t < -1e-12 || t > 1 + 1e-12 || u < -1e-12 || u > 1 + 1e-12) return null;
  return a[0] + t * r[0];
}
/* Exact union area of convex polygons by vertical slabs: the
   slab boundaries are every vertex x and every edge-crossing
   x, so inside a slab each polygon's vertical section is one
   interval whose length is linear in x and the midpoint rule
   is exact. */
function unionArea(polys) {
  var xs = [];
  polys.forEach(function (poly) { poly.forEach(function (pt) { xs.push(pt[0]); }); });
  for (var i = 0; i < polys.length; i++) for (var j = i + 1; j < polys.length; j++) {
    var A = polys[i], B = polys[j];
    for (var e1 = 0; e1 < A.length; e1++) for (var e2 = 0; e2 < B.length; e2++) {
      var x = segX(A[e1], A[(e1 + 1) % A.length], B[e2], B[(e2 + 1) % B.length]);
      if (x != null) xs.push(x);
    }
  }
  xs.sort(function (a, b) { return a - b; });
  var uniq = [];
  xs.forEach(function (x) { if (!uniq.length || Math.abs(x - uniq[uniq.length - 1]) > 1e-9) uniq.push(x); });
  var total = 0;
  for (var sIdx = 0; sIdx + 1 < uniq.length; sIdx++) {
    var x0 = uniq[sIdx], x1 = uniq[sIdx + 1], mid = (x0 + x1) / 2, ivs = [];
    polys.forEach(function (poly) {
      var ys = [];
      for (var e = 0; e < poly.length; e++) {
        var P = poly[e], Q = poly[(e + 1) % poly.length];
        if ((P[0] <= mid && Q[0] > mid) || (Q[0] <= mid && P[0] > mid)) ys.push(P[1] + (Q[1] - P[1]) * (mid - P[0]) / (Q[0] - P[0]));
      }
      if (ys.length >= 2) ivs.push([Math.min.apply(null, ys), Math.max.apply(null, ys)]);
    });
    ivs.sort(function (a, b) { return a[0] - b[0]; });
    var len = 0, cur = null;
    ivs.forEach(function (iv) {
      if (!cur) cur = iv.slice();
      else if (iv[0] <= cur[1]) cur[1] = Math.max(cur[1], iv[1]);
      else { len += cur[1] - cur[0]; cur = iv.slice(); }
    });
    if (cur) len += cur[1] - cur[0];
    total += len * (x1 - x0);
  }
  return total;
}
function coverage(poses, puzzleId) {
  var pz = puzzle(puzzleId);
  var target = pz.silhouette.map(function (pt) { return [OX + pt[0] * U, OY + pt[1] * U]; });
  var targetArea = polyArea(target);
  var world = [], clipped = [], sumClipped = 0, used = 0;
  (poses || []).forEach(function (pose) {
    var w = poseOf(pose.id, pose); if (!w) return;
    used++;
    world.push(w);
    var c = clipConvex(w, target);
    if (c.length >= 3) { clipped.push(c); sumClipped += polyArea(c); }
  });
  var unionIn = unionArea(clipped);
  var unionAll = unionArea(world);
  var ratio = targetArea ? unionIn / targetArea : 0;
  var overlap = Math.max(0, sumClipped - unionIn);
  var outside = Math.max(0, unionAll - unionIn);
  var complete = used === PIECES.length && ratio >= COV_RATIO && overlap <= COV_TOL * targetArea && outside <= COV_TOL * targetArea;
  return { unionArea: unionIn / (U * U), overlapArea: overlap / (U * U), outsideArea: outside / (U * U),
    coveredRatio: ratio, targetArea: targetArea / (U * U), used: used, complete: complete };
}
function serialize(poses) {
  if (!Array.isArray(poses)) return null;
  var out = [];
  for (var i = 0; i < poses.length; i++) {
    var p = poses[i]; if (!p || !byId(p.id)) return null;
    out.push({ id: p.id, x: +p.x, y: +p.y, a: +(p.a || 0), flip: !!p.flip });
  }
  out.sort(function (a, b) { return a.id < b.id ? -1 : 1; });
  return out;
}
function restore(data) {
  var v = serialize(data);
  if (!v || v.length !== PIECES.length) return null;
  var seen = {};
  for (var i = 0; i < v.length; i++) { if (seen[v[i].id]) return null; seen[v[i].id] = 1; if (!isFinite(v[i].x) || !isFinite(v[i].y) || !isFinite(v[i].a)) return null; }
  return v;
}
function stable(poses) { var v = serialize(poses); return v ? JSON.stringify(v.map(function (p) { return [p.id, Math.round(p.x * 1000) / 1000, Math.round(p.y * 1000) / 1000, p.a, p.flip ? 1 : 0]; })) : null; }
function fixedVector() {
  var areas = {}, targets = {};
  PIECES.forEach(function (p) { areas[p.id] = p.area; targets[p.id] = [Math.round(p.tx * 100) / 100, Math.round(p.ty * 100) / 100]; });
  var sol = puzzle("square").solution;
  var swapped = sol.map(function (s) {
    if (s.id === "lt1") return { id: "lt1", x: byId("lt2").tx, y: byId("lt2").ty, a: 270, flip: false };
    if (s.id === "lt2") return { id: "lt2", x: byId("lt1").tx, y: byId("lt1").ty, a: 90, flip: false };
    if (s.id === "st1") return { id: "st1", x: byId("st2").tx, y: byId("st2").ty, a: 90, flip: false };
    if (s.id === "st2") return { id: "st2", x: byId("st1").tx, y: byId("st1").ty, a: 270, flip: false };
    return s;
  });
  return { areas: areas, targets: targets, totalArea: PIECES.reduce(function (s, p) { return s + p.area; }, 0),
    solution: coverage(sol, "square"), swapped: coverage(swapped, "square"),
    startDistances: PIECES.map(function (p) { var st = START[p.id]; return Math.round(Math.hypot(st.x - p.tx, st.y - p.ty) * 10) / 10; }) };
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
  var fv = fixedVector();
  ck("ledger areas sum to the 4x4 target", fv.totalArea === 16 && fv.areas.lt1 === 4 && fv.areas.lt2 === 4 && fv.areas.mt === 2 && fv.areas.st1 === 1 && fv.areas.st2 === 1 && fv.areas.sq === 2 && fv.areas.pg === 2);
  ck("target centroids match the learning vectors", JSON.stringify(fv.targets) === JSON.stringify({ lt1: [90, 36.67], lt2: [36.67, 90], mt: [143.33, 143.33], st1: [156.67, 50], st2: [90, 116.67], sq: [130, 90], pg: [70, 150] }));
  var sol = puzzle("square").solution;
  ck("solution poses snap for every piece", sol.every(function (s) { return snapCheck(s.id, s, "square"); }));
  ck("snap distance boundary 9 ok / 9.1 not", snapCheck("mt", { x: byId("mt").tx + 9, y: byId("mt").ty, a: 0, flip: false }) && !snapCheck("mt", { x: byId("mt").tx + 9.1, y: byId("mt").ty, a: 0, flip: false }));
  ck("snap angle boundary 10 ok / 11 not", snapCheck("mt", { x: byId("mt").tx, y: byId("mt").ty, a: 10, flip: false }) && !snapCheck("mt", { x: byId("mt").tx, y: byId("mt").ty, a: 11, flip: false }));
  ck("square symmetry 90 and parallelogram 180 accepted, flipped parallelogram rejected", snapCheck("sq", { x: byId("sq").tx, y: byId("sq").ty, a: 90, flip: false }) && snapCheck("pg", { x: byId("pg").tx, y: byId("pg").ty, a: 180, flip: false }) && !snapCheck("pg", { x: byId("pg").tx, y: byId("pg").ty, a: 0, flip: true }));
  ck("no start pose is snapped (distances 141.6..283.5)", PIECES.every(function (p) { var st = START[p.id]; return !snapCheck(p.id, { x: st.x, y: st.y, a: st.a, flip: false }); }) && Math.min.apply(null, fv.startDistances) >= 141 && Math.max.apply(null, fv.startDistances) <= 284);
  ck("solution coverage is exact (union 16, overlap 0, outside 0, ratio 1)", fv.solution.complete && Math.abs(fv.solution.unionArea - 16) < 1e-6 && fv.solution.overlapArea < 1e-6 && fv.solution.outsideArea < 1e-6 && Math.abs(fv.solution.coveredRatio - 1) < 1e-9);
  ck("swapped identical-shape pieces also complete by coverage", fv.swapped.complete && Math.abs(fv.swapped.coveredRatio - 1) < 1e-9);
  ck("start poses do not complete", !coverage(PIECES.map(function (p) { var st = START[p.id]; return { id: p.id, x: st.x, y: st.y, a: st.a, flip: false }; }), "square").complete);
  ck("serialize / restore round trip is stable", stable(restore(serialize(sol))) === stable(sol) && restore([{ id: "lt1", x: 0, y: 0, a: 0 }]) === null);
  ck("coverage ratio stays inside 0..1 for a scattered pose list", (function () { var c = coverage(PIECES.map(function (p, i) { return { id: p.id, x: 40 + i * 30, y: 300, a: i * 45, flip: false }; }), "square"); return c.coveredRatio >= 0 && c.coveredRatio <= 1; })());
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.TangramCoreV2 = {
  marker: "bn593-core-1",
  U: U, OX: OX, OY: OY, SNAP_DIST: SNAP_DIST, SNAP_ANG: SNAP_ANG, COV_RATIO: COV_RATIO, COV_TOL: COV_TOL,
  PIECES: PIECES, START: START, PUZZLES: PUZZLES, TARGET_AREA: TARGET_AREA / (U * U),
  piece: byId, puzzle: puzzle, poseOf: poseOf, angDiff: angDiff, snapCheck: snapCheck,
  coverage: coverage, serialize: serialize, restore: restore, stable: stable,
  fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
