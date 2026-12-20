/* CrosswordCoreV2 — BN-595. Pure crossword core.
   No DOM, no storage, no coins, no randomness and no clock:
   any future generation or shuffle MUST go through ARCADE_RNG
   (module 03) on the shell side; direct use of the global random function is forbidden in
   this core (asserted by probe-bn595).
   The core owns: the puzzle ledger (the three hand-built
   puzzles, verbatim from module 127), buildGrid (the verbatim
   derivation of the solution grid from the word list — the
   word list stays the single source of truth), numbering (the
   deterministic row-major numbering of word start cells),
   wordIndex (cell -> direction -> word index), clueList (the
   numbered across / down clue table; language rule frozen:
   ja uses clueJa, every other language prefers clueEn),
   validate (the board lint: crossing conflicts, out-of-bounds,
   unchecked letters, isolated words, white-cell components,
   duplicate words, minimum word length 3), the input state
   machine (createState / select / type / backspace / check /
   filledCorrect with the shell's exact semantics) and
   wordComplete (a word whose every cell matches the solution).
   Section-4 inventory (STATUS-BN595): (1) the puzzle data is
   FROZEN as shipped — the lint is kept as a measured warning,
   because replacing boards would silently change the meaning
   of the existing cleared records under the same settlement
   keys crossword:<idx>; the lint values are pinned in the
   fixed vector so any future data edit is measured, not
   silent. (2) Numbered clues in the "1. clue" form. (3) The
   in-progress run save arcade-crossword-run-v1 is added by the
   shell; the existing key arcade-crossword-v1 is unchanged.
   (4) No external vocabulary is imported. (5) Check stays
   whole-board only, exactly as shipped. (6) Rules and assist
   texts were re-checked against this core and need no edit.
   Frozen game design: the three puzzles and their bilingual
   clues, the input semantics (tap to select, same-cell tap
   toggles direction only when a word exists that way, typing
   advances inside the word and stops at its end, backspace
   deletes then steps back deleting), the check semantics
   (only filled-in wrong cells are marked and counted), the
   win predicate (every white cell equals the solution),
   settlement (crosswordClear 25 pts, first clear per puzzle
   only, key crossword:<idx>) and the record key
   arcade-crossword-v1 all stay with the shell as before.
   Marker: bn595-core-1. */
(function (global) {
"use strict";
var PUZZLES = [
      { name: "第1問", nameEn: "Puzzle 1", rows: 6, cols: 7, words: [
        { w: "SPY", r: 0, c: 2, d: "D", clueJa: "スパイ", clueEn: "spy" },
        { w: "APPLE", r: 1, c: 1, d: "A", clueJa: "りんご", clueEn: "apple (fruit)" },
        { w: "EGG", r: 1, c: 5, d: "D", clueJa: "たまご", clueEn: "egg" },
        { w: "BUS", r: 2, c: 0, d: "D", clueJa: "乗り物のバス", clueEn: "bus (vehicle)" },
        { w: "DOG", r: 3, c: 3, d: "A", clueJa: "犬", clueEn: "dog" },
        { w: "SUN", r: 4, c: 0, d: "A", clueJa: "太陽", clueEn: "sun" },
        { w: "MOON", r: 5, c: 3, d: "A", clueJa: "月", clueEn: "moon" } ] },
      { name: "第2問", nameEn: "Puzzle 2", rows: 7, cols: 7, words: [
        { w: "TOP", r: 0, c: 2, d: "D", clueJa: "一番上", clueEn: "top (highest part)" },
        { w: "TOKYO", r: 1, c: 1, d: "A", clueJa: "日本の首都", clueEn: "capital of Japan" },
        { w: "MOON", r: 3, c: 5, d: "D", clueJa: "月", clueEn: "moon" },
        { w: "SKY", r: 4, c: 0, d: "A", clueJa: "空", clueEn: "sky" },
        { w: "RAIN", r: 6, c: 2, d: "A", clueJa: "雨", clueEn: "rain" } ] },
      { name: "第3問", nameEn: "Puzzle 3", rows: 6, cols: 6, words: [
        { w: "CAT", r: 0, c: 2, d: "D", clueJa: "猫", clueEn: "cat" },
        { w: "CAKE", r: 1, c: 1, d: "A", clueJa: "ケーキ", clueEn: "cake" },
        { w: "GOAT", r: 2, c: 5, d: "D", clueJa: "ヤギ", clueEn: "goat" },
        { w: "BEE", r: 3, c: 0, d: "D", clueJa: "ハチ", clueEn: "bee" },
        { w: "EGG", r: 4, c: 0, d: "A", clueJa: "たまご", clueEn: "egg" },
        { w: "MILK", r: 5, c: 1, d: "A", clueJa: "牛乳", clueEn: "milk" } ] }
    ];
function buildGrid(pz) {
  var grid = [], conflicts = [];
  for (var r = 0; r < pz.rows; r++) { grid.push([]); for (var c = 0; c < pz.cols; c++) grid[r].push(null); }
  pz.words.forEach(function (wd) {
    for (var i = 0; i < wd.w.length; i++) {
      var rr = wd.r + (wd.d === "D" ? i : 0), cc = wd.c + (wd.d === "A" ? i : 0);
      if (rr < 0 || cc < 0 || rr >= pz.rows || cc >= pz.cols) { conflicts.push(wd.w + "@bounds"); continue; }
      if (grid[rr][cc] && grid[rr][cc] !== wd.w[i]) conflicts.push(wd.w + "@" + rr + "," + cc);
      grid[rr][cc] = wd.w[i];
    }
  });
  var cells = 0;
  grid.forEach(function (row) { row.forEach(function (v) { if (v) cells++; }); });
  return { grid: grid, conflicts: conflicts, cells: cells };
}
function wordCells(wd) {
  var out = [];
  for (var i = 0; i < wd.w.length; i++) out.push({ r: wd.r + (wd.d === "D" ? i : 0), c: wd.c + (wd.d === "A" ? i : 0) });
  return out;
}
function numbering(pz) {
  var starts = {};
  pz.words.forEach(function (wd, wi) { starts[wd.r + "," + wd.c] = true; });
  var nums = {}, list = [], n = 0;
  for (var r = 0; r < pz.rows; r++) for (var c = 0; c < pz.cols; c++) {
    if (starts[r + "," + c]) { n++; nums[r + "," + c] = n; }
  }
  pz.words.forEach(function (wd, wi) { list.push({ num: nums[wd.r + "," + wd.c], wi: wi, r: wd.r, c: wd.c, d: wd.d, w: wd.w }); });
  return { nums: nums, list: list };
}
function wordIndex(pz) {
  var idx = {};
  pz.words.forEach(function (wd, wi) {
    wordCells(wd).forEach(function (cell) {
      var k = cell.r + "," + cell.c;
      if (!idx[k]) idx[k] = {};
      idx[k][wd.d] = wi;
    });
  });
  return idx;
}
function wordAt(pz, r, c, dir) {
  var idx = wordIndex(pz), e = idx[r + "," + c];
  if (!e || e[dir] == null) return null;
  return pz.words[e[dir]];
}
function clueText(wd, lang) { return lang === "ja" ? (wd.clueJa || wd.clueEn) : (wd.clueEn || wd.clueJa); }
function clueList(pz, lang) {
  var nb = numbering(pz), out = { across: [], down: [] };
  nb.list.slice().sort(function (a, b) { return a.num - b.num; }).forEach(function (e) {
    var wd = pz.words[e.wi];
    (e.d === "A" ? out.across : out.down).push({ num: e.num, wi: e.wi, w: e.w, clue: clueText(wd, lang) });
  });
  return out;
}
function validate(pz) {
  var b = buildGrid(pz), idx = wordIndex(pz);
  var checked = 0, unchecked = 0, white = 0;
  for (var r = 0; r < pz.rows; r++) for (var c = 0; c < pz.cols; c++) {
    if (!b.grid[r][c]) continue;
    white++;
    var e = idx[r + "," + c] || {};
    if (e.A != null && e.D != null) checked++; else unchecked++;
  }
  var isolated = [];
  pz.words.forEach(function (wd, wi) {
    var crosses = wordCells(wd).some(function (cell) {
      var e = idx[cell.r + "," + cell.c] || {};
      return (e.A != null && e.A !== wi && wd.d !== "A") || (e.D != null && e.D !== wi && wd.d !== "D") || (wd.d === "A" ? e.D != null : e.A != null);
    });
    if (!crosses) isolated.push(wd.w);
  });
  var seen = {}, comps = 0;
  for (var r2 = 0; r2 < pz.rows; r2++) for (var c2 = 0; c2 < pz.cols; c2++) {
    if (!b.grid[r2][c2] || seen[r2 + "," + c2]) continue;
    comps++;
    var stack = [[r2, c2]]; seen[r2 + "," + c2] = true;
    while (stack.length) {
      var cur = stack.pop();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nr = cur[0] + d[0], nc = cur[1] + d[1], k = nr + "," + nc;
        if (nr >= 0 && nc >= 0 && nr < pz.rows && nc < pz.cols && b.grid[nr][nc] && !seen[k]) { seen[k] = true; stack.push([nr, nc]); }
      });
    }
  }
  var counts = {}, dups = [];
  pz.words.forEach(function (wd) { counts[wd.w] = (counts[wd.w] || 0) + 1; });
  Object.keys(counts).forEach(function (w) { if (counts[w] > 1) dups.push(w); });
  var minLenOk = pz.words.every(function (wd) { return wd.w.length >= 3; });
  var oob = b.conflicts.filter(function (x) { return /@bounds$/.test(x); }).length;
  return { conflicts: b.conflicts.length, outOfBounds: oob, cells: white, checked: checked, unchecked: unchecked, isolated: isolated, components: comps, duplicates: dups, minLenOk: minLenOk };
}
function createState(idx) {
  var pz = PUZZLES[idx], built = buildGrid(pz);
  var S = { idx: idx, sol: built.grid, input: built.grid.map(function (row) { return row.map(function () { return ""; }); }), sel: null, dir: "A", wrong: {}, over: false };
  var w0 = pz.words[0];
  S.sel = { r: w0.r, c: w0.c }; S.dir = w0.d;
  return S;
}
function select(S, r, c) {
  if (!S || !S.sol[r] || !S.sol[r][c]) return S;
  var pz = PUZZLES[S.idx];
  if (S.sel && S.sel.r === r && S.sel.c === c) {
    var alt = S.dir === "A" ? "D" : "A";
    if (wordAt(pz, r, c, alt)) S.dir = alt;
  } else {
    S.sel = { r: r, c: c };
    if (!wordAt(pz, r, c, S.dir)) { var alt2 = S.dir === "A" ? "D" : "A"; if (wordAt(pz, r, c, alt2)) S.dir = alt2; }
  }
  return S;
}
function type(S, ch) {
  if (!S || S.over || !S.sel) return false;
  var pz = PUZZLES[S.idx], r = S.sel.r, c = S.sel.c;
  S.input[r][c] = ch; delete S.wrong[r + "," + c];
  var wd = wordAt(pz, r, c, S.dir);
  if (wd) {
    var i = S.dir === "A" ? c - wd.c : r - wd.r;
    if (i + 1 < wd.w.length) {
      var nr = S.dir === "D" ? r + 1 : r, nc = S.dir === "A" ? c + 1 : c;
      if (S.sol[nr] && S.sol[nr][nc]) S.sel = { r: nr, c: nc };
    }
  }
  return true;
}
function backspace(S) {
  if (!S || S.over || !S.sel) return S;
  var pz = PUZZLES[S.idx], r = S.sel.r, c = S.sel.c;
  if (S.input[r][c]) { S.input[r][c] = ""; return S; }
  var wd = wordAt(pz, r, c, S.dir);
  if (wd) {
    var i = S.dir === "A" ? c - wd.c : r - wd.r;
    if (i > 0) { var nr = S.dir === "D" ? r - 1 : r, nc = S.dir === "A" ? c - 1 : c; S.sel = { r: nr, c: nc }; S.input[nr][nc] = ""; }
  }
  return S;
}
function check(S) {
  if (!S || S.over) return 0;
  S.wrong = {};
  var n = 0;
  for (var r = 0; r < S.sol.length; r++) for (var c = 0; c < S.sol[r].length; c++)
    if (S.sol[r][c] && S.input[r][c] && S.input[r][c] !== S.sol[r][c]) { S.wrong[r + "," + c] = 1; n++; }
  return n;
}
function filledCorrect(S) {
  if (!S) return false;
  for (var r = 0; r < S.sol.length; r++) for (var c = 0; c < S.sol[r].length; c++)
    if (S.sol[r][c] && S.input[r][c] !== S.sol[r][c]) return false;
  return true;
}
function wordComplete(S, wi) {
  if (!S) return false;
  var wd = PUZZLES[S.idx].words[wi];
  return wordCells(wd).every(function (cell) { return S.input[cell.r][cell.c] === S.sol[cell.r][cell.c]; });
}
function stableState(S) {
  return JSON.stringify({ idx: S.idx, input: S.input, sel: S.sel, dir: S.dir, wrong: Object.keys(S.wrong).sort(), over: S.over });
}
function gridStrings(pz) { return buildGrid(pz).grid.map(function (row) { return row.map(function (v) { return v || "#"; }).join(""); }); }
function fixedVector() {
  return {
    builds: PUZZLES.map(function (pz) { var b = buildGrid(pz); return { cells: b.cells, conflicts: b.conflicts.length, words: pz.words.length, grid: gridStrings(pz) }; }),
    numbering: PUZZLES.map(function (pz) { return numbering(pz).list.map(function (e) { return e.num + "=" + e.w + "(" + e.d + ")"; }); }),
    lint: PUZZLES.map(validate)
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var fv = fixedVector();
  ck("builds: cells 20/17/19, conflicts 0, words 7/5/6", JSON.stringify(fv.builds.map(function (b) { return [b.cells, b.conflicts, b.words]; })) === "[[20,0,7],[17,0,5],[19,0,6]]");
  ck("solution grids match the learning vectors", JSON.stringify(fv.builds.map(function (b) { return b.grid; })) === JSON.stringify([["##S####","#APPLE#","B#Y##G#","U##DOG#","SUN####","###MOON"],["##T####","#TOKYO#","##P####","#####M#","SKY##O#","#####O#","##RAIN#"],["##C###","#CAKE#","##T##G","B####O","EGG##A","EMILKT"]]));
  ck("numbering matches the learning vectors", JSON.stringify(fv.numbering) === JSON.stringify([["1=SPY(D)", "2=APPLE(A)", "3=EGG(D)", "4=BUS(D)", "5=DOG(A)", "6=SUN(A)", "7=MOON(A)"], ["1=TOP(D)", "2=TOKYO(A)", "3=MOON(D)", "4=SKY(A)", "5=RAIN(A)"], ["1=CAT(D)", "2=CAKE(A)", "3=GOAT(D)", "4=BEE(D)", "5=EGG(A)", "6=MILK(A)"]]));
  ck("lint matches the learning vectors (unchecked 16/15/17, isolated MOON / SKY / GOAT+MILK)", JSON.stringify(fv.lint.map(function (l) { return [l.unchecked, l.isolated.join("+"), l.conflicts]; })) === "[[16,\"MOON\",0],[15,\"SKY\",0],[17,\"GOAT+MILK\",0]]");
  var s = createState(0);
  ck("initial selection is the first word's start and direction", s.sel.r === 0 && s.sel.c === 2 && s.dir === "D");
  type(s, "S"); type(s, "P"); type(s, "Y");
  ck("typing advances inside the word and stops at its end", s.input[0][2] === "S" && s.input[1][2] === "P" && s.input[2][2] === "Y" && s.sel.r === 2 && s.sel.c === 2 && wordComplete(s, 0));
  select(s, 2, 2);
  ck("same-cell select does not toggle when no across word exists there", s.dir === "D");
  select(s, 1, 2);
  var dirBeforeToggle = s.dir;
  select(s, 1, 2);
  ck("same-cell select toggles direction when the other word exists", dirBeforeToggle === "D" && s.dir === "A" && s.sel.r === 1 && s.sel.c === 2);
  var s2 = createState(0);
  type(s2, "X");
  ck("check counts only filled wrong cells", check(s2) === 1 && s2.wrong["0,2"] === 1);
  backspace(s2);
  ck("backspace deletes the current cell first", s2.input[0][2] === "" && s2.sel.r === 0 && s2.sel.c === 2);
  var s3 = createState(0), seq = ["S", "P", "Y"];
  seq.forEach(function (ch) { type(s3, ch); });
  var s4 = createState(0);
  seq.forEach(function (ch) { type(s4, ch); });
  ck("determinism: same puzzle plus same input sequence serialises identically", stableState(s3) === stableState(s4));
  var s5 = createState(0);
  PUZZLES[0].words.forEach(function (wd) { wordCells(wd).forEach(function (cell, i) { s5.input[cell.r][cell.c] = wd.w[i]; }); });
  ck("filledCorrect is true exactly when every white cell equals the solution", filledCorrect(s5) === true && filledCorrect(s3) === false);
  var passed = checks.filter(function (x) { return x.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.CrosswordCoreV2 = {
  marker: "bn595-core-1", PUZZLES: PUZZLES, buildGrid: buildGrid, wordCells: wordCells,
  numbering: numbering, wordIndex: wordIndex, wordAt: wordAt, clueText: clueText, clueList: clueList,
  validate: validate, createState: createState, select: select, type: type, backspace: backspace,
  check: check, filledCorrect: filledCorrect, wordComplete: wordComplete, stableState: stableState,
  fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
