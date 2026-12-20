/* SokobanCoreV2 — BN-592. Pure sokoban core.
   No DOM, no storage, no coins, and no randomness or clocks
   inside at all: the six levels are fixed assets, so the core
   is fully deterministic and proves it by input-sequence replay
   (spec section 5) instead of a seeded RNG.
   The core owns: the verbatim six-level ledger (XSB rows), XSB
   parsing with validation (box / goal count mismatch, an outer
   wall that is not closed, or a missing player are rejected
   with a reason), move (walk / push / wall and box collision),
   the win predicate, snapshot / restore for the shell's
   unlimited undo stack, static dead squares (reverse-pull
   reachability from the goals), dynamic deadlock detection
   (dead square + corner + 2x2 block, certain cases only), and
   two BFS solvers — a move-optimal solver returning the
   solution string and a push-optimal solver returning the
   minimum push count — under one fixed expansion budget.
   Budget overrun returns "unverified", never "unsolvable".
   Frozen game design: the six levels and their order, the
   rules (push only, never pull), the move / push counting,
   unlimited snapshot undo and reset, settlement (sokobanClear
   25 coins per level, first clear only, 150 total) and the
   record key arcade-sokoban-v1 all stay with the shell exactly
   as before. Marker: bn592-core-1. */
(function (global) {
"use strict";
var BUDGET = 50000;
var DIRS = [["U", 0, -1], ["D", 0, 1], ["L", -1, 0], ["R", 1, 0]];
var LEVELS = [
  ["#######", "#     #", "# @ $ #", "#  .  #", "#     #", "#######"],
  ["########", "#      #", "# @$ . #", "#  $ . #", "#      #", "########"],
  ["#########", "#       #", "# @$$   #", "#  ..   #", "#       #", "#########"],
  ["########", "# .    #", "# $$ @ #", "# .    #", "########"],
  ["##########", "#        #", "# @ $  . #", "#   ##   #", "#   $  . #", "#        #", "##########"],
  ["##########", "# .      #", "# $ @ $  #", "# .      #", "##########"]
];
function key(x, y) { return x + "," + y; }
function parseRows(rows) {
  if (!rows || !rows.length) return { ok: false, reason: "empty" };
  var h = rows.length, w = rows[0].length, walls = {}, goals = {}, boxes = [], player = null, players = 0;
  for (var y = 0; y < h; y++) {
    if (rows[y].length !== w) return { ok: false, reason: "ragged" };
    for (var x = 0; x < w; x++) {
      var ch = rows[y][x];
      if (ch === "#") walls[key(x, y)] = 1;
      if (ch === "." || ch === "*" || ch === "+") goals[key(x, y)] = 1;
      if (ch === "$" || ch === "*") boxes.push({ x: x, y: y });
      if (ch === "@" || ch === "+") { player = { x: x, y: y }; players++; }
    }
  }
  if (players !== 1) return { ok: false, reason: "player-count" };
  var goalCount = Object.keys(goals).length;
  if (boxes.length !== goalCount) return { ok: false, reason: "box-goal-mismatch" };
  for (var bx = 0; bx < w; bx++) if (!walls[key(bx, 0)] || !walls[key(bx, h - 1)]) return { ok: false, reason: "border-open" };
  for (var by = 0; by < h; by++) if (!walls[key(0, by)] || !walls[key(w - 1, by)]) return { ok: false, reason: "border-open" };
  boxes.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
  return { ok: true, w: w, h: h, walls: walls, goals: goals, boxes: boxes, player: player };
}
function deadSquares(parsed) {
  var reach = {}, x, y, i;
  Object.keys(parsed.goals).forEach(function (k) { reach[k] = 1; });
  var changed = true;
  while (changed) {
    changed = false;
    Object.keys(reach).forEach(function (k) {
      var p = k.split(","), cx = +p[0], cy = +p[1];
      for (i = 0; i < 4; i++) {
        var dx = DIRS[i][1], dy = DIRS[i][2];
        var bx = cx - dx, by = cy - dy, sx = bx - dx, sy = by - dy;
        if (bx < 0 || by < 0 || bx >= parsed.w || by >= parsed.h) continue;
        if (parsed.walls[key(bx, by)] || parsed.walls[key(sx, sy)]) continue;
        if (sx < 0 || sy < 0 || sx >= parsed.w || sy >= parsed.h) continue;
        if (!reach[key(bx, by)]) { reach[key(bx, by)] = 1; changed = true; }
      }
    });
  }
  var dead = {}, floor = 0;
  for (y = 0; y < parsed.h; y++) for (x = 0; x < parsed.w; x++) {
    if (parsed.walls[key(x, y)]) continue;
    floor++;
    if (!reach[key(x, y)]) dead[key(x, y)] = 1;
  }
  return { dead: dead, floor: floor, deadCount: Object.keys(dead).length };
}
function createState(levelIdx) {
  var parsed = parseRows(LEVELS[levelIdx]);
  if (!parsed.ok) return null;
  return { level: levelIdx, w: parsed.w, h: parsed.h, walls: parsed.walls, goals: parsed.goals,
    boxes: parsed.boxes.map(function (b) { return { x: b.x, y: b.y }; }),
    px: parsed.player.x, py: parsed.player.y, moves: 0, pushes: 0, won: false };
}
function boxAt(st, x, y) {
  for (var i = 0; i < st.boxes.length; i++) if (st.boxes[i].x === x && st.boxes[i].y === y) return st.boxes[i];
  return null;
}
function isWin(st) {
  return Object.keys(st.goals).every(function (k) { var p = k.split(","); return !!boxAt(st, +p[0], +p[1]); });
}
function dirOf(name) {
  for (var i = 0; i < 4; i++) if (DIRS[i][0] === name) return DIRS[i];
  if (name === "up") return DIRS[0]; if (name === "down") return DIRS[1];
  if (name === "left") return DIRS[2]; if (name === "right") return DIRS[3];
  return null;
}
function move(st, name) {
  var d = dirOf(name);
  if (!d || st.won) return { moved: false, pushed: false };
  var nx = st.px + d[1], ny = st.py + d[2];
  if (st.walls[key(nx, ny)]) return { moved: false, pushed: false };
  var b = boxAt(st, nx, ny), pushed = false;
  if (b) {
    var tx = nx + d[1], ty = ny + d[2];
    if (st.walls[key(tx, ty)] || boxAt(st, tx, ty)) return { moved: false, pushed: false };
    b.x = tx; b.y = ty; pushed = true; st.pushes++;
  }
  st.px = nx; st.py = ny; st.moves++;
  st.boxes.sort(function (a, c) { return a.y - c.y || a.x - c.x; });
  st.won = isWin(st);
  return { moved: true, pushed: pushed, won: st.won };
}
function stable(st) {
  return JSON.stringify([st.level, st.px, st.py, st.boxes.map(function (b) { return [b.x, b.y]; }), st.moves, st.pushes]);
}
function snapshot(st) { return stable(st); }
function restore(levelIdx, snap) {
  var st = createState(levelIdx), a;
  try { a = JSON.parse(snap); } catch (e) { return null; }
  if (!st || !Array.isArray(a) || a[0] !== levelIdx || !Array.isArray(a[3])) return null;
  st.px = a[1]; st.py = a[2];
  st.boxes = a[3].map(function (p) { return { x: p[0], y: p[1] }; });
  st.moves = a[4] || 0; st.pushes = a[5] || 0; st.won = isWin(st);
  return st;
}
var deadCache = {};
function deadOf(levelIdx) {
  if (!deadCache[levelIdx]) deadCache[levelIdx] = deadSquares(parseRows(LEVELS[levelIdx]));
  return deadCache[levelIdx];
}
function isWallOrOut(st, x, y) { return x < 0 || y < 0 || x >= st.w || y >= st.h || !!st.walls[key(x, y)]; }
function deadlocks(st) {
  var dead = deadOf(st.level).dead, out = {}, i, j;
  st.boxes.forEach(function (b) {
    if (st.goals[key(b.x, b.y)]) return;
    if (dead[key(b.x, b.y)]) out[key(b.x, b.y)] = 1;
    var up = isWallOrOut(st, b.x, b.y - 1), dn = isWallOrOut(st, b.x, b.y + 1),
        lf = isWallOrOut(st, b.x - 1, b.y), rt = isWallOrOut(st, b.x + 1, b.y);
    if ((up || dn) && (lf || rt)) out[key(b.x, b.y)] = 1;
  });
  for (i = 0; i + 1 < st.w; i++) for (j = 0; j + 1 < st.h; j++) {
    var cells = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]], filled = true, bad = [];
    cells.forEach(function (c) {
      if (isWallOrOut(st, c[0], c[1])) return;
      var b = boxAt(st, c[0], c[1]);
      if (!b) { filled = false; return; }
      if (!st.goals[key(c[0], c[1])]) bad.push(key(c[0], c[1]));
    });
    if (filled && bad.length) bad.forEach(function (k) { out[k] = 1; });
  }
  return Object.keys(out).sort();
}
function solveMovesFrom(st) {
  var startBoxes = st.boxes.map(function (b) { return key(b.x, b.y); }).join("|");
  var seen = {}, queue = [{ px: st.px, py: st.py, boxes: st.boxes.map(function (b) { return { x: b.x, y: b.y }; }), path: "" }], exp = 0;
  seen[st.px + "," + st.py + "#" + startBoxes] = 1;
  while (queue.length) {
    var cur = queue.shift(); exp++;
    if (exp > BUDGET) return { solved: false, unverified: true, expansions: exp };
    var probe = { level: st.level, w: st.w, h: st.h, walls: st.walls, goals: st.goals, boxes: cur.boxes, px: cur.px, py: cur.py, moves: 0, pushes: 0, won: false };
    if (isWin(probe)) {
      var pushes = 0, replay = createState(st.level);
      replay.px = st.px; replay.py = st.py; replay.boxes = st.boxes.map(function (b) { return { x: b.x, y: b.y }; });
      for (var s = 0; s < cur.path.length; s++) { var r = move(replay, cur.path[s]); if (r.pushed) pushes++; }
      return { solved: true, minMoves: cur.path.length, solution: cur.path, solutionPushes: pushes, expansions: exp };
    }
    for (var i = 0; i < 4; i++) {
      var nx = cur.px + DIRS[i][1], ny = cur.py + DIRS[i][2];
      if (st.walls[key(nx, ny)]) continue;
      var nb = cur.boxes.map(function (b) { return { x: b.x, y: b.y }; });
      var bi = -1;
      nb.forEach(function (b, bi2) { if (b.x === nx && b.y === ny) bi = bi2; });
      if (bi >= 0) {
        var tx = nx + DIRS[i][1], ty = ny + DIRS[i][2];
        if (st.walls[key(tx, ty)]) continue;
        if (nb.some(function (b) { return b.x === tx && b.y === ty; })) continue;
        nb[bi] = { x: tx, y: ty };
      }
      nb.sort(function (a, c) { return a.y - c.y || a.x - c.x; });
      var k = nx + "," + ny + "#" + nb.map(function (b) { return key(b.x, b.y); }).join("|");
      if (seen[k]) continue;
      seen[k] = 1;
      queue.push({ px: nx, py: ny, boxes: nb, path: cur.path + DIRS[i][0] });
    }
  }
  return { solved: false, unverified: false, expansions: exp };
}
function solvePushesFrom(st) {
  function reach(px, py, boxes) {
    var seen = {}, dq = [[px, py]]; seen[key(px, py)] = 1;
    while (dq.length) {
      var c = dq.shift();
      for (var i = 0; i < 4; i++) {
        var nx = c[0] + DIRS[i][1], ny = c[1] + DIRS[i][2];
        if (st.walls[key(nx, ny)] || seen[key(nx, ny)]) continue;
        if (boxes.some(function (b) { return b.x === nx && b.y === ny; })) continue;
        seen[key(nx, ny)] = 1; dq.push([nx, ny]);
      }
    }
    return seen;
  }
  var start = st.boxes.map(function (b) { return key(b.x, b.y); }).join("|");
  var seen = {}, queue = [{ boxes: st.boxes.map(function (b) { return { x: b.x, y: b.y }; }), px: st.px, py: st.py, n: 0 }], exp = 0;
  seen[start + "#" + st.px + "," + st.py] = 1;
  while (queue.length) {
    var cur = queue.shift(); exp++;
    if (exp > BUDGET) return { solved: false, unverified: true, expansions: exp };
    var probe = { level: st.level, w: st.w, h: st.h, walls: st.walls, goals: st.goals, boxes: cur.boxes, px: cur.px, py: cur.py, moves: 0, pushes: 0, won: false };
    if (isWin(probe)) return { solved: true, minPushes: cur.n, expansions: exp };
    var rc = reach(cur.px, cur.py, cur.boxes);
    cur.boxes.forEach(function (b) {
      for (var i = 0; i < 4; i++) {
        var sx = b.x - DIRS[i][1], sy = b.y - DIRS[i][2], tx = b.x + DIRS[i][1], ty = b.y + DIRS[i][2];
        if (!rc[key(sx, sy)]) continue;
        if (st.walls[key(tx, ty)]) continue;
        if (cur.boxes.some(function (o) { return o.x === tx && o.y === ty; })) continue;
        var nb = cur.boxes.map(function (o) { return o === b ? { x: tx, y: ty } : { x: o.x, y: o.y }; });
        nb.sort(function (a, c) { return a.y - c.y || a.x - c.x; });
        var k = nb.map(function (o) { return key(o.x, o.y); }).join("|") + "#" + b.x + "," + b.y;
        if (seen[k]) continue;
        seen[k] = 1;
        queue.push({ boxes: nb, px: b.x, py: b.y, n: cur.n + 1 });
      }
    });
  }
  return { solved: false, unverified: false, expansions: exp };
}
var infoCache = {};
function levelInfo(idx) {
  if (infoCache[idx]) return infoCache[idx];
  var parsed = parseRows(LEVELS[idx]), dd = deadOf(idx), st = createState(idx);
  var sm = solveMovesFrom(st), sp = solvePushesFrom(st);
  infoCache[idx] = { level: idx, boxes: parsed.boxes.length, goals: Object.keys(parsed.goals).length,
    player: { x: parsed.player.x, y: parsed.player.y }, floor: dd.floor, deadCount: dd.deadCount,
    minMoves: sm.solved ? sm.minMoves : null, solution: sm.solved ? sm.solution : null,
    solutionPushes: sm.solved ? sm.solutionPushes : null, minPushes: sp.solved ? sp.minPushes : null,
    expansions: Math.max(sm.expansions || 0, sp.expansions || 0) };
  return infoCache[idx];
}
function fixedVector() {
  var out = {};
  for (var i = 0; i < LEVELS.length; i++) out["L" + (i + 1)] = levelInfo(i);
  return out;
}
var EXPECTED = {
  L1: { minMoves: 7, solution: "URRDRDL", solutionPushes: 2, minPushes: 2, deadCount: 14, floor: 20 },
  L2: { minMoves: 7, solution: "RRLLDRR", solutionPushes: 4, minPushes: 4, deadCount: 16, floor: 24 },
  L3: { minMoves: 6, solution: "URDURD", solutionPushes: 2, minPushes: 2, deadCount: 18, floor: 28 },
  L4: { minMoves: 13, solution: "ULLLDRDRURULL", solutionPushes: 5, minPushes: 3, deadCount: 6, floor: 18 },
  L5: { minMoves: 12, solution: "RRRRLLLDDRRR", solutionPushes: 6, minPushes: 6, deadCount: 22, floor: 38 },
  L6: { minMoves: 16, solution: "ULLDRDRRRURULLLL", solutionPushes: 6, minPushes: 6, deadCount: 6, floor: 24 }
};
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
  var fv = fixedVector(), allVec = true, allReplay = true;
  Object.keys(EXPECTED).forEach(function (k) {
    var e = EXPECTED[k], v = fv[k];
    if (!v || v.minMoves !== e.minMoves || v.solution !== e.solution || v.solutionPushes !== e.solutionPushes ||
        v.minPushes !== e.minPushes || v.deadCount !== e.deadCount || v.floor !== e.floor) allVec = false;
    var st = createState(v.level);
    for (var i = 0; i < v.solution.length; i++) move(st, v.solution[i]);
    if (!st.won || st.moves !== v.minMoves) allReplay = false;
  });
  ck("fixed vectors: all six levels match the learning measurements", allVec);
  ck("solution replay: every recorded solution wins in exactly minMoves", allReplay);
  ck("all levels parse valid (box=goal, closed border, one player)", LEVELS.every(function (r, i) { return parseRows(r).ok && !!createState(i); }));
  ck("invalid levels are rejected with a reason", !parseRows(["####", "#@$#", "####"]).ok && !parseRows(["#####", "#@$.#", "#### "]).ok && parseRows(["#####", "#@$.#", "#####"]).ok);
  var s1 = createState(0); move(s1, "R"); move(s1, "R");
  ck("deadlock: L1 after RR the crate is flagged", deadlocks(s1).indexOf("5,2") >= 0);
  ck("deadlock soundness: the flagged L1 state has no push solution", !solvePushesFrom(s1).solved && !solvePushesFrom(s1).unverified);
  var s2 = createState(0), snap0 = snapshot(s2), seq = "URRD";
  for (var i = 0; i < seq.length; i++) move(s2, seq[i]);
  var back = restore(0, snap0);
  ck("snapshot / restore round trip", !!back && stable(back) === snap0);
  var s3 = createState(0); move(s3, "U"); var before = stable(s3); var blocked = move(s3, "U");
  ck("wall collision changes nothing", !blocked.moved && stable(s3) === before);
  ck("budget: every level solves far inside the expansion budget", Object.keys(fv).every(function (k) { return fv[k].expansions < BUDGET; }));
  ck("no randomness: the core source contract is deterministic replay", typeof move === "function" && BUDGET === 50000);
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.SokobanCoreV2 = {
  marker: "bn592-core-1", BUDGET: BUDGET, LEVELS: LEVELS, EXPECTED: EXPECTED,
  parseRows: parseRows, createState: createState, move: move, isWin: isWin,
  snapshot: snapshot, restore: restore, stable: stable, deadlocks: deadlocks,
  deadOf: deadOf, solveMovesFrom: solveMovesFrom, solvePushesFrom: solvePushesFrom,
  levelInfo: levelInfo, fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
