/* ===== BN-531: GomokuCoreV2 =====
   Clean-room rebuild of the Gomoku pure logic, following the
   design studied in the BN-531 learning round
   (tile-rebuild-study/gomoku-01-best-deep.md: Allis's threat-
   space search + proof-number search solved freestyle and
   standard gomoku; Rapfi's incremental pattern evaluation +
   threat-driven alpha-beta is the strongest current open
   engine). No external code is copied: the renju rule part is
   a move of the in-house legacy logic (module 36), which the
   learning round verified as correct and designated the
   canonical part to move into the core.

   Design:
   - The external board stays Array(225), 0/1/2, 15x15.
   - Pattern evaluation is window-based (length-5 and length-6
     windows on every line) and INCREMENTAL: a search state
     keeps per-player pattern counts plus a Zobrist hash, and
     make/unmake updates only the windows through the played
     cell (the hand-made version of Rapfi's incremental
     update). A full recount exists as the reference and the
     two are fuzz-proven identical.
   - Threat machinery is exact and trial-based (the legacy
     dirIsFour / dirIsLiveThree tests, moved here): a move is
     classified per direction as five / four / live-three /
     sleep-three / two, and the threat API enumerates winning
     points, four-making points, live-three points and
     four-three points (with their direction pairs).
   - VCF (victory by continuous four) and VCT (victory by
     continuous threat) solvers walk only forcing moves and
     return the forced win and its first move.
   - Normal play is alpha-beta with iterative deepening, a
     transposition table keyed by the incremental Zobrist
     hash, and threat-first move ordering.
   - Skill difficulties are a parameter table (search depth /
     VCF-VCT depth / candidate pool / node cap). NOTE on the
     measured record (STATUS-BN531): the VCT solver passes its
     examples, but using it for move selection measurably
     WEAKENED hard in self-play against the legacy AI (its
     defender model omits the defender's own live-three
     counter-threats), so every shipped tier sets vctPly 0 —
     hard's backbone is VCF + alpha-beta. The solver stays a
     public API for the education/lab surfaces. Every random
     choice is a position-hash seeded RNG; Math.random is
     never used anywhere in this file.
   - Renju: renjuForbidden (overline / double-four /
     double-three for black only, an exact five wins
     outright) is the legacy implementation moved verbatim in
     logic; winFrom is corrected to return the WHOLE run for
     an overline (the legacy returned only the first 5 cells;
     win/loss semantics are unchanged).
   Marker: bn531-core-1. */
(function (root) {
"use strict";
var N = 15, CELLS = N * N;
var DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
function rc(idx) { return [Math.floor(idx / N), idx % N]; }
function inB(r, c) { return r >= 0 && r < N && c >= 0 && c < N; }

/* ---------- runs (legacy logic, moved) ---------- */
function runThrough(b, x, p, d) {
  var r = Math.floor(x / N), c = x % N, tMin = 0, tMax = 0, k, nr, nc;
  for (k = 1; k < 9; k++) { nr = r + d[0] * k; nc = c + d[1] * k; if (!inB(nr, nc) || b[nr * N + nc] !== p) break; tMax = k; }
  for (k = 1; k < 9; k++) { nr = r - d[0] * k; nc = c - d[1] * k; if (!inB(nr, nc) || b[nr * N + nc] !== p) break; tMin = -k; }
  return { len: tMax - tMin + 1, tMin: tMin, tMax: tMax };
}
/* winFrom: the whole run (overline returns every cell). */
function winFrom(b, idx, p) {
  for (var di = 0; di < 4; di++) {
    var run = runThrough(b, idx, p, DIRS[di]);
    if (run.len >= 5) {
      var r = Math.floor(idx / N), c = idx % N, cells = [], t;
      for (t = run.tMin; t <= run.tMax; t++) cells.push((r + DIRS[di][0] * t) * N + (c + DIRS[di][1] * t));
      return cells;
    }
  }
  return null;
}
function winExact(b, idx, p) {
  for (var di = 0; di < 4; di++) {
    var run = runThrough(b, idx, p, DIRS[di]);
    if (run.len === 5) {
      var r = Math.floor(idx / N), c = idx % N, cells = [], t;
      for (t = run.tMin; t <= run.tMax; t++) cells.push((r + DIRS[di][0] * t) * N + (c + DIRS[di][1] * t));
      return cells;
    }
  }
  return null;
}
function dirIsFour(b, idx, p, d) {
  var r = Math.floor(idx / N), c = idx % N, k;
  for (k = -4; k <= 4; k++) {
    if (!k) continue;
    var nr = r + d[0] * k, nc = c + d[1] * k;
    if (!inB(nr, nc)) continue;
    var s = nr * N + nc;
    if (b[s] !== 0) continue;
    b[idx] = p; b[s] = p;
    var run = runThrough(b, s, p, d);
    b[idx] = 0; b[s] = 0;
    if (run.len === 5 && run.tMin <= -k && -k <= run.tMax) return true;
  }
  return false;
}
function dirIsLiveThree(b, idx, p, d) {
  var r = Math.floor(idx / N), c = idx % N, k;
  for (k = -4; k <= 4; k++) {
    if (!k) continue;
    var nr = r + d[0] * k, nc = c + d[1] * k;
    if (!inB(nr, nc)) continue;
    var s = nr * N + nc;
    if (b[s] !== 0) continue;
    b[idx] = p; b[s] = p;
    var run = runThrough(b, s, p, d);
    var ok = false;
    if (run.len === 4 && run.tMin <= -k && -k <= run.tMax) {
      var sr = Math.floor(s / N), sc = s % N;
      var loR = sr + d[0] * (run.tMin - 1), loC = sc + d[1] * (run.tMin - 1);
      var hiR = sr + d[0] * (run.tMax + 1), hiC = sc + d[1] * (run.tMax + 1);
      ok = inB(loR, loC) && b[loR * N + loC] === 0 && inB(hiR, hiC) && b[hiR * N + hiC] === 0;
    }
    b[idx] = 0; b[s] = 0;
    if (ok) return true;
  }
  return false;
}
/* renjuForbidden: legacy logic moved verbatim (black only). */
function renjuForbidden(b, idx) {
  if (b[idx] !== 0) return null;
  b[idx] = 1;
  var lens = [], di;
  for (di = 0; di < 4; di++) lens.push(runThrough(b, idx, 1, DIRS[di]).len);
  b[idx] = 0;
  for (di = 0; di < 4; di++) if (lens[di] === 5) return null;
  for (di = 0; di < 4; di++) if (lens[di] >= 6) return "長連（6つ以上）";
  var fours = 0, threes = 0;
  for (di = 0; di < 4; di++) {
    if (dirIsFour(b, idx, 1, DIRS[di])) fours++;
    else if (dirIsLiveThree(b, idx, 1, DIRS[di])) threes++;
  }
  if (fours >= 2) return "四四（四が2つ）";
  if (threes >= 2) return "三三（活三が2つ）";
  return null;
}

/* ---------- move classification ---------- */
/* Per direction, what placing p at idx (empty) creates.
   kind: five | overline | openFour | four | liveThree |
         sleepThree | liveTwo | sleepTwo | none.
   four/liveThree use the exact trial tests (they see the
   discontinuous jump patterns); the run-based kinds cover
   the contiguous shapes. */
function classifyDir(b, idx, p, di) {
  var d = DIRS[di];
  b[idx] = p;
  var run = runThrough(b, idx, p, d);
  b[idx] = 0;
  var r = Math.floor(idx / N), c = idx % N;
  var loR = r + d[0] * (run.tMin - 1), loC = c + d[1] * (run.tMin - 1);
  var hiR = r + d[0] * (run.tMax + 1), hiC = c + d[1] * (run.tMax + 1);
  var open = 0;
  if (inB(loR, loC) && b[loR * N + loC] === 0) open++;
  if (inB(hiR, hiC) && b[hiR * N + hiC] === 0) open++;
  if (run.len >= 6) return { kind: "overline", len: run.len, open: open };
  if (run.len === 5) return { kind: "five", len: 5, open: open };
  if (run.len === 4) return { kind: open === 2 ? "openFour" : "four", len: 4, open: open };
  if (dirIsFour(b, idx, p, d)) return { kind: "four", len: 4, open: open, jump: true };
  if (dirIsLiveThree(b, idx, p, d)) return { kind: "liveThree", len: 3, open: open };
  if (run.len === 3) return { kind: open >= 1 ? "sleepThree" : "none", len: 3, open: open };
  if (run.len === 2) return { kind: open === 2 ? "liveTwo" : (open === 1 ? "sleepTwo" : "none"), len: 2, open: open };
  return { kind: open === 2 ? "liveTwo" : "none", len: 1, open: open };
}
function classifyMove(b, idx, p) {
  var fours = [], threes = [], five = false, overline = false, openFour = false, dirs = [];
  for (var di = 0; di < 4; di++) {
    var cl = classifyDir(b, idx, p, di);
    dirs.push(cl.kind);
    if (cl.kind === "overline") overline = true;
    if (cl.kind === "five" || cl.kind === "overline") five = true;
    if (cl.kind === "openFour") openFour = true;
    if (cl.kind === "four" || cl.kind === "openFour") fours.push(di);
    else if (cl.kind === "liveThree") threes.push(di);
  }
  return { cell: idx, fours: fours, threes: threes, five: five, overline: overline, openFour: openFour,
           fourThree: fours.length >= 1 && threes.length >= 1,
           doubleFour: fours.length >= 2, doubleThree: threes.length >= 2, dirs: dirs };
}
/* legacy-compatible scoring value of one direction kind */
var KIND_VAL = { five: 100000, overline: 100000, openFour: 30000, four: 8000, liveThree: 2400, sleepThree: 300, liveTwo: 160, sleepTwo: 24, none: 1 };
function moveScore(b, idx, p, opp) {
  var atk = 0, def = 0, i;
  var ca = classifyMove(b, idx, p), co = classifyMove(b, idx, opp);
  var ba = 0, ra = 0, bd = 0, rd = 0;
  for (i = 0; i < 4; i++) {
    var va = KIND_VAL[ca.dirs[i]] || 1, vd = KIND_VAL[co.dirs[i]] || 1;
    if (va > ba) { ra += ba; ba = va; } else ra += va;
    if (vd > bd) { rd += bd; bd = vd; } else rd += vd;
  }
  atk = ba + ra * 0.3;
  if (ca.doubleFour || ca.fourThree) atk = Math.max(atk, 45000);
  else if (ca.doubleThree) atk = Math.max(atk, 20000);
  def = bd + rd * 0.3;
  if (co.doubleFour || co.fourThree) def = Math.max(def, 45000);
  else if (co.doubleThree) def = Math.max(def, 20000);
  var r = Math.floor(idx / N), c = idx % N;
  var centre = (7 - Math.abs(7 - r)) + (7 - Math.abs(7 - c));
  return atk + def * 0.92 + centre;
}

/* ---------- candidates ---------- */
function candidates(b, dist) {
  dist = dist || 2;
  var seen = {}, out = [], i, r, c, dr, dc;
  for (i = 0; i < CELLS; i++) {
    if (!b[i]) continue;
    r = Math.floor(i / N); c = i % N;
    for (dr = -dist; dr <= dist; dr++) for (dc = -dist; dc <= dist; dc++) {
      var nr = r + dr, nc = c + dc;
      if (!inB(nr, nc)) continue;
      var j = nr * N + nc;
      if (!b[j] && !seen[j]) { seen[j] = 1; out.push(j); }
    }
  }
  return out.length ? out : [112];
}
function winPoints(b, p) {
  var out = [];
  candidates(b, 2).forEach(function (idx) {
    b[idx] = p;
    var w = winFrom(b, idx, p);
    b[idx] = 0;
    if (w) out.push(idx);
  });
  return out;
}

/* ---------- threat enumeration API ---------- */
function threats(b, p) {
  var opp = p === 1 ? 2 : 1;
  var win = [], four = [], liveThree = [], fourThree = [], dblThree = [], dblFour = [];
  candidates(b, 2).forEach(function (idx) {
    var cl = classifyMove(b, idx, p);
    if (cl.five) { win.push(idx); return; }
    if (cl.fourThree) fourThree.push({ cell: idx, fourDir: cl.fours[0], threeDir: cl.threes[0], fours: cl.fours, threes: cl.threes });
    if (cl.doubleFour) dblFour.push(idx);
    if (cl.doubleThree) dblThree.push(idx);
    if (cl.fours.length) four.push(idx);
    else if (cl.threes.length) liveThree.push(idx);
  });
  return { win: win, four: four, liveThree: liveThree, fourThree: fourThree,
           doubleFour: dblFour, doubleThree: dblThree, block: winPoints(b, opp) };
}

/* ---------- window pattern counts (incremental eval) ---------- */
/* All length-5 and length-6 windows on every line, indexed by
   the cells they contain so a move updates only its own. */
var WIN5 = [], WIN6 = [], CELL_WIN = [];
(function () {
  var i, r, c, di, k;
  for (i = 0; i < CELLS; i++) CELL_WIN.push([]);
  function addWin(list, cells) {
    var id = list.length;
    list.push(cells);
    cells.forEach(function (x) { CELL_WIN[x].push({ list: list === WIN5 ? 5 : 6, id: id }); });
  }
  for (r = 0; r < N; r++) for (c = 0; c < N; c++) for (di = 0; di < 4; di++) {
    var d = DIRS[di];
    [5, 6].forEach(function (L) {
      var cells = [], ok = true;
      for (k = 0; k < L; k++) {
        var nr = r + d[0] * k, nc = c + d[1] * k;
        if (!inB(nr, nc)) { ok = false; break; }
        cells.push(nr * N + nc);
      }
      if (ok) addWin(L === 5 ? WIN5 : WIN6, cells);
    });
  }
})();
/* pattern keys: five, openFour, four, liveThree, three, two */
function classWin5(b, cells, p) {
  var s = 0, e = 0, i;
  for (i = 0; i < 5; i++) { var v = b[cells[i]]; if (v === p) s++; else if (v === 0) e++; else return null; }
  if (s === 5) return "five";
  if (s === 4) return "four";
  if (s === 3) return "three";
  if (s === 2) return "two";
  return null;
}
function classWin6(b, cells, p) {
  /* open four: _XXXX_ ; live three: ends empty, 3 stones, and
     some placement inside makes an open four */
  var v0 = b[cells[0]], v5 = b[cells[5]];
  var s = 0, i;
  for (i = 0; i < 6; i++) { var v = b[cells[i]]; if (v === p) s++; else if (v !== 0) return null; }
  if (s === 4 && v0 === 0 && v5 === 0) return "openFour";
  if (s === 3 && v0 === 0 && v5 === 0) {
    for (i = 1; i < 5; i++) {
      if (b[cells[i]] !== 0) continue;
      b[cells[i]] = p;
      var isOF = classWin6(b, cells, p) === "openFour";
      b[cells[i]] = 0;
      if (isOF) return "liveThree";
    }
  }
  return null;
}
var PAT_VAL = { five: 1000000, openFour: 120000, four: 12000, liveThree: 9000, three: 700, two: 60 };
function emptyCounts() { return { five: 0, openFour: 0, four: 0, liveThree: 0, three: 0, two: 0 }; }
function countsScore(cnt) {
  var s = 0, k;
  for (k in PAT_VAL) s += PAT_VAL[k] * (cnt[k] || 0);
  if (cnt.four >= 1 && cnt.liveThree >= 1) s += 60000;
  if (cnt.liveThree >= 2) s += 30000;
  if (cnt.four >= 2) s += 80000;
  return s;
}
function fullCounts(b, p) {
  var cnt = emptyCounts(), i, k;
  for (i = 0; i < WIN5.length; i++) { k = classWin5(b, WIN5[i], p); if (k) cnt[k]++; }
  for (i = 0; i < WIN6.length; i++) { k = classWin6(b, WIN6[i], p); if (k) cnt[k]++; }
  return cnt;
}
/* Zobrist table (fixed seed, deterministic) */
var ZOB = (function () {
  var t = [], s = 987654321, i, j;
  function rnd() { s = (s * 1103515245 + 12345) & 0x7fffffff; return s; }
  for (i = 0; i < CELLS; i++) { t.push([0, rnd(), rnd()]); }
  return t;
})();
function hashBoard(b) {
  var h = 0;
  for (var i = 0; i < CELLS; i++) if (b[i]) h ^= ZOB[i][b[i]];
  return h >>> 0;
}
/* search state with incremental counts + hash */
function makeState(b) {
  var st = { b: b.slice(), cnt: [null, fullCounts(b, 1), fullCounts(b, 2)], hash: hashBoard(b), stones: 0 };
  for (var i = 0; i < CELLS; i++) if (b[i]) st.stones++;
  return st;
}
function stateAdjust(st, idx, delta) {
  /* recount the windows through idx on the CURRENT board and
     add delta * their pattern keys for both players */
  var ws = CELL_WIN[idx], i, w, k, p;
  for (i = 0; i < ws.length; i++) {
    w = ws[i];
    var cells = w.list === 5 ? WIN5[w.id] : WIN6[w.id];
    for (p = 1; p <= 2; p++) {
      k = w.list === 5 ? classWin5(st.b, cells, p) : classWin6(st.b, cells, p);
      if (k) st.cnt[p][k] += delta;
    }
  }
}
function statePlay(st, idx, p) {
  stateAdjust(st, idx, -1);
  st.b[idx] = p;
  st.hash ^= ZOB[idx][p];
  st.stones++;
  stateAdjust(st, idx, +1);
}
function stateUndo(st, idx, p) {
  stateAdjust(st, idx, -1);
  st.b[idx] = 0;
  st.hash ^= ZOB[idx][p];
  st.stones--;
  stateAdjust(st, idx, +1);
}
function stateEval(st, p) {
  var opp = p === 1 ? 2 : 1;
  return countsScore(st.cnt[p]) - countsScore(st.cnt[opp]) * 1.05;
}

/* ---------- VCF / VCT ---------- */
function fourMoves(b, p) {
  var out = [];
  candidates(b, 2).forEach(function (idx) {
    var cl = classifyMove(b, idx, p);
    if (cl.five || cl.fours.length) out.push(idx);
  });
  return out;
}
/* VCF: attacker wins by an unbroken chain of fours. Returns
   {win, first, line} — line is the forcing sequence. */
function vcf(b, p, maxPly) {
  var opp = p === 1 ? 2 : 1;
  var board = b.slice();
  function solve(ply) {
    if (ply > maxPly) return null;
    var wp = winPoints(board, p);
    if (wp.length) return [wp[0]];
    var ow0 = winPoints(board, opp);
    if (ow0.length >= 2) return null;
    var fms = fourMoves(board, p);
    if (ow0.length === 1) fms = fms.filter(function (x) { return x === ow0[0]; });
    for (var i = 0; i < fms.length; i++) {
      var m = fms[i];
      board[m] = p;
      var comp = winPoints(board, p);
      var res = null;
      if (comp.length >= 2) res = [m];
      else if (comp.length === 1) {
        var block = comp[0];
        /* defender wins instead if it has its own five point
           elsewhere; the block itself may also complete five
           for the defender only if block is that point */
        var oppWin = winPoints(board, opp);
        var oppWinsElsewhere = oppWin.some(function (x) { return x !== block; });
        if (!oppWinsElsewhere) {
          board[block] = opp;
          var sub = winFrom(board, block, opp) ? null : solve(ply + 2);
          board[block] = 0;
          if (sub) res = [m, block].concat(sub);
        }
      }
      board[m] = 0;
      if (res) return res;
    }
    return null;
  }
  var line = solve(0);
  return line ? { win: true, first: line[0], line: line } : { win: false, first: -1, line: [] };
}
/* VCT: attacker wins by continuous threats (fours and live
   threes). Defender replies are limited to the threat's own
   blocking cells, its own five, or a counter-four. */
function threatMoves(b, p) {
  var out = [];
  candidates(b, 2).forEach(function (idx) {
    var cl = classifyMove(b, idx, p);
    if (cl.five || cl.fours.length || cl.threes.length) out.push({ idx: idx, cl: cl });
  });
  /* strongest threats first: five, four-three, four, three */
  out.sort(function (a, z) {
    function rank(cl) { return cl.five ? 4 : (cl.fourThree ? 3 : (cl.fours.length ? 2 : 1)); }
    return rank(z.cl) - rank(a.cl);
  });
  return out;
}
function blockCellsFor(b, atk, cl, def) {
  /* cells that answer the threat created at atk: the five
     completion of a four, and the cells where the attacker
     would next make an open four / five out of a live three */
  var set = {}, out = [];
  function add(x) { if (x >= 0 && !set[x]) { set[x] = 1; out.push(x); } }
  winPoints(b, atk).forEach(add);
  /* extension cells: empty neighbours along the three's dirs */
  var r = Math.floor(atk / N), c = atk % N;
  cl.threes.forEach(function (di) {
    var d = DIRS[di], k, nr, nc;
    for (k = -4; k <= 4; k++) {
      if (!k) continue;
      nr = r + d[0] * k; nc = c + d[1] * k;
      if (!inB(nr, nc)) continue;
      var s = nr * N + nc;
      if (b[s] === 0) add(s);
    }
  });
  return out;
}
function vct(b, p, maxPly) {
  var opp = p === 1 ? 2 : 1;
  var board = b.slice();
  function solve(ply) {
    if (ply > maxPly) return null;
    var wp = winPoints(board, p);
    if (wp.length) return [wp[0]];
    /* if the defender already has a winning point, the only
       viable attacker move is the block itself (playing
       anywhere else loses on the spot); two winning points
       are unstoppable */
    var ow = winPoints(board, opp);
    if (ow.length >= 2) return null;
    var tms = threatMoves(board, p);
    if (ow.length === 1) tms = tms.filter(function (t) { return t.idx === ow[0]; });
    for (var i = 0; i < tms.length; i++) {
      var m = tms[i].idx, cl = tms[i].cl;
      board[m] = p;
      var res = null;
      var comp = winPoints(board, p);
      if (comp.length >= 2) res = [m];
      else {
        /* defender candidate replies */
        var defs = {};
        var defList = [];
        function addDef(x) { if (x >= 0 && board[x] === 0 && !defs[x]) { defs[x] = 1; defList.push(x); } }
        blockCellsFor(board, p, cl, opp).forEach(addDef);
        winPoints(board, opp).forEach(addDef);
        fourMoves(board, opp).forEach(addDef);
        /* counter-threats: a defender four-three point also
           answers, because the attacker must then spend its
           next move on the defender's threat */
        threats(board, opp).fourThree.forEach(function (x) { addDef(x.cell); });
        if (cl.fours.length && comp.length === 1) { defList = [comp[0]]; /* a four leaves exactly one answer (plus a defender five) */
          winPoints(board, opp).forEach(function (x) { if (x !== comp[0]) addDef(x); });
          defList = Object.keys(defs).map(Number); defList.push(comp[0]);
          defList = defList.filter(function (x, ix) { return defList.indexOf(x) === ix; });
        }
        if (!defList.length) res = [m];
        else {
          var allFail = true, chosen = null;
          for (var j = 0; j < defList.length; j++) {
            var dm = defList[j];
            board[dm] = opp;
            var sub = null;
            if (!winFrom(board, dm, opp)) sub = solve(ply + 2);
            board[dm] = 0;
            if (!sub) { allFail = false; break; }
            chosen = { dm: dm, sub: sub };
          }
          if (allFail && chosen) res = [m, chosen.dm].concat(chosen.sub);
        }
      }
      board[m] = 0;
      if (res) return res;
    }
    return null;
  }
  var line = solve(0);
  return line ? { win: true, first: line[0], line: line } : { win: false, first: -1, line: [] };
}

/* ---------- alpha-beta (iterative deepening + TT) ---------- */
function orderedCandidates(st, p, opp, limit) {
  var cand = candidates(st.b, 2);
  var scored = cand.map(function (idx) { return { idx: idx, s: moveScore(st.b, idx, p, opp) }; });
  scored.sort(function (a, z) { return z.s - a.s; });
  return scored.slice(0, limit || scored.length).map(function (x) { return x.idx; });
}
function search(st, p, depth, alpha, beta, ctr, cap, tt) {
  ctr.n++;
  if (ctr.n > cap) { ctr.over = true; return 0; }
  var opp = p === 1 ? 2 : 1;
  var key = st.hash * 4 + p * 2 + depth;
  var ent = tt.get(key);
  if (ent && ent.d >= depth) {
    if (ent.f === 0) return ent.v;
    if (ent.f === 1 && ent.v >= beta) return ent.v;
    if (ent.f === 2 && ent.v <= alpha) return ent.v;
  }
  if (depth === 0) return stateEval(st, p);
  var wp = winPoints(st.b, p);
  if (wp.length) return 900000 + depth * 1000;
  var bw = winPoints(st.b, opp);
  var cand;
  if (bw.length === 1) cand = [bw[0]];
  else if (bw.length >= 2) return -900000 - depth * 1000;
  else cand = orderedCandidates(st, p, opp, depth >= 3 ? 14 : 18);
  if (!cand.length) return 0;
  var a0 = alpha, best = -Infinity;
  for (var i = 0; i < cand.length; i++) {
    var m = cand[i];
    statePlay(st, m, p);
    var v = winFrom(st.b, m, p) ? 900000 + depth * 1000 : -search(st, opp, depth - 1, -beta, -alpha, ctr, cap, tt);
    stateUndo(st, m, p);
    if (ctr.over) return 0;
    if (v > best) best = v;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  tt.set(key, { d: depth, v: best, f: best <= a0 ? 2 : (best >= beta ? 1 : 0) });
  return best;
}

/* ---------- Skill difficulties (deterministic) ---------- */
function seededRng(seed) {
  var s = seed >>> 0 || 1;
  return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x80000000; };
}
var SKILL = {
  easy:   { depth: 1, pool: 3, vcfPly: 0, vctPly: 0, nodeCap: 4000 },
  normal: { depth: 2, pool: 1, vcfPly: 11, vctPly: 0, nodeCap: 30000 },
  hard:   { depth: 3, pool: 1, vcfPly: 21, vctPly: 0, nodeCap: 120000 }
};
function legalFor(b, idx, p, renju) {
  if (b[idx] !== 0) return false;
  if (renju && p === 1 && renjuForbidden(b, idx)) {
    b[idx] = p;
    var five = !!winExact(b, idx, p);
    b[idx] = 0;
    return five;
  }
  return true;
}
function aiMove(b, p, diff, renju) {
  var sk = SKILL[diff] || SKILL.normal;
  var opp = p === 1 ? 2 : 1;
  var cand = candidates(b, 2).filter(function (idx) { return legalFor(b, idx, p, renju); });
  if (!cand.length) return -1;
  if (cand.length === 1) return cand[0];
  var i, m;
  /* 1. win now */
  var wp = winPoints(b, p).filter(function (idx) { return legalFor(b, idx, p, renju); });
  if (wp.length) return wp[0];
  /* 2. block the opponent's win */
  var bw = winPoints(b, opp);
  if (bw.length === 1 && legalFor(b, bw[0], p, renju)) return bw[0];
  /* 3. my four-three (decisive unless the opponent already
        has two winning points, handled above) */
  var th = threats(b, p);
  if (th.fourThree.length) {
    var ft = th.fourThree.map(function (x) { return x.cell; }).filter(function (idx) { return legalFor(b, idx, p, renju); });
    if (ft.length) return ft[0];
  }
  /* 4. VCF for me */
  if (sk.vcfPly) {
    var v1 = vcf(b, p, sk.vcfPly);
    if (v1.win && legalFor(b, v1.first, p, renju)) return v1.first;
  }
  /* 5. answer the opponent's four-three */
  var oth = threats(b, opp);
  if (oth.fourThree.length) {
    var cells = oth.fourThree.map(function (x) { return x.cell; }).filter(function (idx) { return legalFor(b, idx, p, renju); });
    if (cells.length) {
      cells.sort(function (a, z) { return moveScore(b, z, p, opp) - moveScore(b, a, p, opp); });
      return cells[0];
    }
  }
  /* 6. break the opponent's VCF: try my best-scoring moves
        and keep the first after which the VCF is gone */
  if (sk.vcfPly) {
    var ov = vcf(b, opp, sk.vcfPly);
    if (ov.win) {
      var scored = cand.slice().sort(function (a, z) { return moveScore(b, z, p, opp) - moveScore(b, a, p, opp); }).slice(0, 10);
      for (i = 0; i < scored.length; i++) {
        m = scored[i];
        b[m] = p;
        var still = vcf(b, opp, sk.vcfPly).win;
        b[m] = 0;
        if (!still) return m;
      }
      /* unstoppable: fall through to the best-scoring move */
    }
  }
  /* 7. VCT for me (hard) */
  if (sk.vctPly) {
    var v2 = vct(b, p, sk.vctPly);
    if (v2.win && legalFor(b, v2.first, p, renju)) return v2.first;
  }
  /* 8. alpha-beta over the pattern evaluation */
  var st = makeState(b);
  var tt = new Map(), ctr = { n: 0, over: false };
  var ordered = orderedCandidates(st, p, opp, 18);
  var scoredList = [];
  var alpha = -Infinity;
  for (i = 0; i < ordered.length; i++) {
    m = ordered[i];
    if (!legalFor(b, m, p, renju)) continue;
    statePlay(st, m, p);
    var v = winFrom(st.b, m, p) ? 900000 : -search(st, opp, sk.depth - 1, -Infinity, -alpha, ctr, sk.nodeCap, tt);
    stateUndo(st, m, p);
    scoredList.push({ idx: m, v: v });
    if (v > alpha) alpha = v;
    if (ctr.over) break;
  }
  if (!scoredList.length) return cand[0];
  scoredList.sort(function (a, z) { return z.v - a.v || a.idx - z.idx; });
  if (sk.pool > 1 && scoredList.length > 1) {
    var pool = scoredList.slice(0, Math.min(sk.pool, scoredList.length));
    var rng = seededRng(hashBoard(b) ^ (p * 2654435761) ^ 531);
    return pool[Math.floor(rng() * pool.length)].idx;
  }
  return scoredList[0].idx;
}

root.GomokuCoreV2 = {
  marker: "bn531-core-1",
  SKILL: SKILL,
  DIRS: DIRS,
  runThrough: runThrough,
  winFrom: winFrom,
  winExact: winExact,
  renjuForbidden: renjuForbidden,
  classifyDir: classifyDir,
  classifyMove: classifyMove,
  moveScore: moveScore,
  candidates: candidates,
  winPoints: winPoints,
  threats: threats,
  fullCounts: fullCounts,
  countsScore: countsScore,
  makeState: makeState,
  statePlay: statePlay,
  stateUndo: stateUndo,
  stateEval: stateEval,
  hashBoard: hashBoard,
  vcf: vcf,
  vct: vct,
  aiMove: aiMove,
  legalFor: legalFor,
  PAT_VAL: PAT_VAL
};
})(typeof window !== "undefined" ? window : globalThis);
