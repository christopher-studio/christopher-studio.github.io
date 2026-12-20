/* ShanghaiCoreV2 — BN-590. Pure mahjong-solitaire (Shanghai) core.
   No DOM, no storage, no coins, no platform randomness or clocks:
   every random source is an injected rng function (the shell passes
   ARCADE_RNG createRng / gameRng streams, which are the same
   mulberry32 family as the legacy in-section copy, so the pinned-seed
   fixed vectors of the legacy logic are reproduced exactly).
   The core owns: the 42-position table, the grid-form free-tile rule,
   reverse-removal deal generation (the removal order IS a solution),
   the available-pair enumeration, the stuck predicate, and the undo
   history. Frozen game design: 42 tiles (21 kinds x 2), three layers,
   tap semantics, hint semantics, shuffle semantics, settlement
   (shanghaiClear 30, once per layout) and the record key stay with
   the shell exactly as before. Marker: bn590-core-1. */
(function (global) {
"use strict";
function createRng(seed) { var a = seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
var KINDS = ["筒1", "筒2", "筒3", "筒4", "筒5", "筒6", "筒7", "筒8", "筒9",
             "条1", "条2", "条3", "条4", "条5", "条6", "条7", "条8", "条9", "中", "發", "白"];
function positions() {
  var pos = [], x, y;
  for (y = 0; y < 4; y++) for (x = 0; x < 7; x++) pos.push({ x: x, y: y, z: 0 });
  for (y = 1; y < 3; y++) for (x = 1; x < 6; x++) pos.push({ x: x, y: y, z: 1 });
  for (x = 2; x < 6; x++) pos.push({ x: x, y: 1, z: 2 });
  return pos;
}
function isFree(t, tiles) {
  var left = false, right = false;
  for (var i = 0; i < tiles.length; i++) {
    var o = tiles[i];
    if (o === t || o.gone) continue;
    if (o.z === t.z + 1 && o.x === t.x && o.y === t.y) return false;
    if (o.z === t.z && o.y === t.y && o.x === t.x - 1) left = true;
    if (o.z === t.z && o.y === t.y && o.x === t.x + 1) right = true;
  }
  return !left || !right;
}
function dealKinds(posList, rnd) {
  var tiles = posList.map(function (p, i) { return { x: p.x, y: p.y, z: p.z, kind: -1, gone: false, id: i }; });
  var kinds = [];
  for (var ki = 0; ki < 21; ki++) kinds.push(ki);
  var order = [], guard = 0;
  var work = tiles.slice();
  while (work.length && guard++ < 500) {
    var free = work.filter(function (t) { return isFree(t, work); });
    if (free.length < 2) return null;
    var a = free[Math.floor(rnd() * free.length)], b = null;
    for (var tries = 0; tries < 12 && !b; tries++) { var cand = free[Math.floor(rnd() * free.length)]; if (cand !== a) b = cand; }
    if (!b) b = free.find(function (t) { return t !== a; });
    var kind = kinds[order.length % kinds.length];
    a.kind = kind; b.kind = kind;
    order.push([a.id, b.id]);
    work.splice(work.indexOf(a), 1); work.splice(work.indexOf(b), 1);
  }
  if (work.length) return null;
  return { tiles: tiles, order: order };
}
function newLayout(seed) {
  var rnd = createRng(seed);
  var dealt = null, tries = 0;
  while (!dealt && tries++ < 40) dealt = dealKinds(positions(), rnd);
  var used = seed;
  if (!dealt) { dealt = dealKinds(positions(), createRng(3590)); used = 3590; }
  return { tiles: dealt.tiles, order: dealt.order, seed: used };
}
function shuffleLayout(remTiles, rnd) {
  var posList = remTiles.map(function (t) { return { x: t.x, y: t.y, z: t.z }; });
  var dealt = null, tries = 0;
  while (!dealt && tries++ < 40) dealt = dealKinds(posList, rnd);
  if (!dealt) return null;
  return { kinds: dealt.tiles.map(function (t) { return t.kind; }),
           order: dealt.order.map(function (pair) { return [remTiles[pair[0]].id, remTiles[pair[1]].id]; }) };
}
function remaining(tiles) { return tiles.filter(function (t) { return !t.gone; }); }
function freeTiles(tiles) { var rem = remaining(tiles); return rem.filter(function (t) { return isFree(t, rem); }); }
function availablePairs(tiles) {
  var free = freeTiles(tiles), out = [];
  for (var i = 0; i < free.length; i++) for (var j = i + 1; j < free.length; j++)
    if (free[i].kind === free[j].kind) out.push([free[i].id, free[j].id]);
  return out;
}
function isStuck(tiles) { return remaining(tiles).length > 0 && availablePairs(tiles).length === 0; }
function cloneTiles(tiles) { return tiles.map(function (t) { return { x: t.x, y: t.y, z: t.z, kind: t.kind, gone: !!t.gone, id: t.id }; }); }
function removePair(tiles, history, aId, bId) {
  var ta = tiles[aId], tb = tiles[bId];
  if (!ta || !tb || ta.gone || tb.gone || ta.kind !== tb.kind) return false;
  var rem = remaining(tiles);
  if (!isFree(ta, rem) || !isFree(tb, rem)) return false;
  ta.gone = true; tb.gone = true;
  history.push([aId, bId]);
  return true;
}
function undo(tiles, history) {
  if (!history.length) return null;
  var pair = history.pop();
  var ta = tiles[pair[0]], tb = tiles[pair[1]];
  if (ta) ta.gone = false;
  if (tb) tb.gone = false;
  return pair;
}
function replayOrder(tiles, order) {
  var work = cloneTiles(tiles), steps = 0;
  for (var i = 0; i < order.length; i++) {
    var a = order[i][0], b = order[i][1];
    var ta = work[a], tb = work[b];
    if (!ta || !tb || ta.gone || tb.gone || ta.kind !== tb.kind) return { ok: false, steps: steps, remaining: remaining(work).length };
    var rem = remaining(work);
    if (!isFree(ta, rem) || !isFree(tb, rem)) return { ok: false, steps: steps, remaining: remaining(work).length };
    ta.gone = true; tb.gone = true; steps++;
  }
  return { ok: remaining(work).length === 0, steps: steps, remaining: remaining(work).length };
}
function autoClear(seed) {
  var L = newLayout(seed);
  var r = replayOrder(L.tiles, L.order);
  return { ok: r.ok, steps: r.steps, remaining: r.remaining, seed: L.seed, kinds: L.tiles.map(function (t) { return t.kind; }) };
}
function kindsOf(seed) { return newLayout(seed).tiles.map(function (t) { return t.kind; }); }
function fixedVector() {
  var out = {};
  [410, 3590, 1, 42].forEach(function (s) {
    var L = newLayout(s);
    out[s] = { kinds: L.tiles.map(function (t) { return t.kind; }), order: L.order.map(function (p) { return p.slice(); }), seedUsed: L.seed };
  });
  return out;
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
  var V410 = "2,16,19,20,15,5,1,10,14,19,20,15,12,0,2,18,17,16,14,7,1,5,6,9,13,8,6,3,9,18,13,12,10,3,4,11,4,0,17,11,8,7";
  var V3590 = "6,7,8,20,15,14,5,1,4,12,19,20,16,6,2,7,13,19,15,11,0,8,9,12,13,17,17,3,2,11,18,18,10,4,10,16,14,9,3,5,1,0";
  var fv = fixedVector();
  ck("fixed vector seed 410 kinds", fv[410].kinds.join(",") === V410);
  ck("fixed vector seed 410 order head", JSON.stringify(fv[410].order.slice(0, 5)) === "[[37,13],[6,20],[0,14],[33,27],[34,36]]");
  ck("fixed vector seed 3590 kinds", fv[3590].kinds.join(",") === V3590);
  ck("fixed vector seed 3590 order head", JSON.stringify(fv[3590].order[0]) === "[20,41]");
  ck("solvability replay (410/3590/1/42)", [410, 3590, 1, 42].every(function (s) { var r = autoClear(s); return r.ok && r.steps === 21 && r.remaining === 0; }));
  ck("multiset: 42 tiles, each kind exactly twice", [410, 7, 2026].every(function (s) { var ks = kindsOf(s); if (ks.length !== 42) return false; var c = {}; ks.forEach(function (k) { c[k] = (c[k] || 0) + 1; }); return Object.keys(c).length === 21 && Object.keys(c).every(function (k) { return c[k] === 2; }); }));
  ck("determinism: same seed, same layout", JSON.stringify(kindsOf(410)) === JSON.stringify(kindsOf(410)) && JSON.stringify(kindsOf(99)) !== JSON.stringify(kindsOf(410)));
  (function () {
    var L = newLayout(410), tiles = cloneTiles(L.tiles), hist = [];
    var p0 = L.order[0];
    var before = JSON.stringify(tiles.map(function (t) { return t.gone; }));
    var okR = removePair(tiles, hist, p0[0], p0[1]);
    var mid = remaining(tiles).length;
    var back = undo(tiles, hist);
    ck("undo is the exact inverse of a removal", okR && mid === 40 && JSON.stringify(back) === JSON.stringify(p0) && JSON.stringify(tiles.map(function (t) { return t.gone; })) === before && hist.length === 0);
  })();
  (function () {
    var L = newLayout(410), tiles = cloneTiles(L.tiles);
    var pairs = availablePairs(tiles);
    ck("initial layout always offers a pair, never stuck", pairs.length > 0 && !isStuck(tiles));
    var blocked = cloneTiles(L.tiles);
    blocked.forEach(function (t) { if (t.id !== L.order[0][0] && t.id !== L.order[0][1]) t.gone = true; });
    var two = remaining(blocked);
    var stuckTwo = two.length === 2 && availablePairs(blocked).length === 1 && !isStuck(blocked);
    ck("pair enumeration agrees with the stuck predicate", stuckTwo && (isStuck(blocked) === (remaining(blocked).length > 0 && availablePairs(blocked).length === 0)));
  })();
  (function () {
    var fails = 0, total = 300;
    for (var s = 0; s < total; s++) { if (!dealKinds(positions(), createRng(900000 + s))) fails++; }
    ck("generation failure rate stays in the measured band", fails / total > 0.02 && fails / total < 0.30);
  })();
  (function () {
    var L = newLayout(42), tiles = cloneTiles(L.tiles), hist = [];
    var rem = remaining(tiles);
    var sh = shuffleLayout(rem, createRng(4242));
    var beforeKinds = rem.map(function (t) { return t.kind; }).sort().join(",");
    var afterKinds = sh ? sh.kinds.slice().sort().join(",") : "";
    ck("shuffle preserves the remaining kind multiset", !!sh && beforeKinds === afterKinds && sh.order.length === 21);
  })();
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.ShanghaiCoreV2 = {
  marker: "bn590-core-1",
  KINDS: KINDS.slice(),
  createRng: createRng,
  positions: positions,
  isFree: isFree,
  dealKinds: dealKinds,
  newLayout: newLayout,
  shuffleLayout: shuffleLayout,
  remaining: remaining,
  freeTiles: freeTiles,
  availablePairs: availablePairs,
  isStuck: isStuck,
  cloneTiles: cloneTiles,
  removePair: removePair,
  undo: undo,
  replayOrder: replayOrder,
  autoClear: autoClear,
  kindsOf: kindsOf,
  fixedVector: fixedVector,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
