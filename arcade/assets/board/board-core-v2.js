/* ===== BoardCoreV2 (BN-566) =====
   Pure logic core for Meet the Board, rebuilt from the
   BN-566 spec (board-03-rebuild-spec.md). No DOM, no
   storage, no coins: the core holds the canonical board
   table (board ids + part id order), the seeded reverse-
   quiz target choice, the hash-based reverse choices,
   the progress judgement, and the DevKit dependency
   graph shared with the lab (module 213).
   Frozen (unchanged from the legacy shell, module 35 +
   assets/board-data.js + module 213): 3 boards / 32
   parts (devkit 11 / flipper 12 / pico 9) with all
   facts, descriptions, questions and 10-language text
   (the 187 KB expansion data STAYS lazy in board-data.js
   -- spec section 4-1: the core is the thin canonical
   table of ids and order, it completes from the shell's
   loaded data via validatePart / counts, it does not
   duplicate the data payload); the 3 modes (quiz /
   reverse / assembly time attack, wrong tap +3 s);
   the exploded slider and name labels; settlement
   (completion base 10 on first full clear + 1 per
   first-correct question, arcade-quiz-paid-v1 "board"
   namespaces, module 35 shell side -- the core never
   pays); every legacy save key; the public faces
   __board and __boardLab450.
   Changed here, per spec section 4 inventory (frozen
   2026-12-05):
   (1) ledger: thin canonical form (above). Board/part
   ORDER is canonical here: devkit = module 35 PARTS
   order followed by DEVKIT_EXTRA order (uart, btn,
   caps) exactly as bdInit concatenates them; flipper /
   pico = the board-data.js array order verbatim. The
   assembly time attack's "standard order" is this
   order, so reordering is forbidden;
   (2) the core rng is ARCADE_RNG's mulberry32 (module
   03 lineage, as in BN-561..565);
   (3) reverse target consumption order matches the
   legacy pickRevTarget exactly: filter the unpaid
   pool (parts whose "<id>~r" is not in the solved
   list; if empty, all parts), then ONE rng draw picks
   pool[floor(rng()*pool.length)];
   (4) the dependency graph stays the DevKit 8-part
   graph from module 213 verbatim (needs / FUNCTIONS /
   REMOVAL). No Flipper / Pico extension: their parts'
   needs cannot be written in a verifiable form from
   the stored fact set, so extension is a second-stage
   decision (named gap in STATUS-BN566);
   (5) run save: no existing key changes shape. The
   reverse seed lives in ONE new optional key owned by
   the connector (arcade-board-revseed-v1, a bare
   number): a save without it behaves exactly as
   before (the shell seeds from the clock on first
   core pick, then advances the stored seed);
   (6) the rules text (module 38, boardView) was
   re-checked against the implementation (3 boards,
   modes, 10 + 1 settlement, attack +15/day in the
   addendum): no text change.
   Marker: bn566-core-1. */
(function (global) {
"use strict";
var BOARDS = [
  { id: "devkit", key: "board", partIds: ["ant", "soc", "usb", "reg", "headers", "led", "flash", "xtal", "uart", "btn", "caps"] },
  { id: "flipper", key: "boardFZ", partIds: ["fz-screen", "fz-dpad", "fz-mcu", "fz-subghz", "fz-nfc", "fz-rfid", "fz-ir", "fz-ibutton", "fz-gpio", "fz-usb", "fz-sd", "fz-batt"] },
  { id: "pico", key: "boardPico", partIds: ["pi-soc", "pi-flash", "pi-bootsel", "pi-usb", "pi-gpio", "pi-led", "pi-xtal", "pi-reg", "pi-swd"] }
];
var GRAPH_PARTS = [
  { id: "ant", ja: "アンテナ", en: "Antenna", needs: ["soc", "reg"] },
  { id: "soc", ja: "メインSoC（ESP32-S3）", en: "Main SoC (ESP32-S3)", needs: ["reg", "xtal", "flash"] },
  { id: "usb", ja: "USBポート", en: "USB port", needs: [] },
  { id: "reg", ja: "電圧レギュレータ", en: "Voltage regulator", needs: ["usb"] },
  { id: "headers", ja: "ピンヘッダー", en: "Pin headers", needs: ["soc", "reg"] },
  { id: "led", ja: "RGB LED（WS2812）", en: "RGB LED (WS2812)", needs: ["soc", "reg"] },
  { id: "flash", ja: "フラッシュメモリ", en: "Flash memory", needs: ["reg"] },
  { id: "xtal", ja: "水晶発振子", en: "Crystal oscillator", needs: [] }
];
var FUNCTIONS = [
  { id: "power", ja: "電源（3.3V供給）", en: "Power (3.3 V rail)", needs: ["usb", "reg"] },
  { id: "brain", ja: "演算（プログラム実行）", en: "Computing (running the program)", needs: ["soc", "xtal", "flash"] },
  { id: "radio", ja: "無線（Wi-Fi／Bluetooth LE）", en: "Radio (Wi-Fi / Bluetooth LE)", needs: ["ant", "soc"] },
  { id: "light", ja: "光（RGB LED表示）", en: "Light (RGB LED)", needs: ["led", "soc"] },
  { id: "io", ja: "入出力（GPIO）", en: "I/O (GPIO)", needs: ["headers", "soc"] },
  { id: "program", ja: "書き込み（USBからプログラム転送）", en: "Programming (loading over USB)", needs: ["usb", "soc", "flash"] }
];
var REMOVAL = ["ant", "led", "headers", "usb", "flash", "xtal", "reg", "soc"];
function createRng(seed) {
  var a = (typeof seed === "number" && isFinite(seed)) ? (seed >>> 0) : 0;
  function rng() {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  rng.state = function () { return a >>> 0; };
  return rng;
}
function hashId(id) {
  var h = 0;
  for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}
function boardOf(id) {
  for (var i = 0; i < BOARDS.length; i++) if (BOARDS[i].id === id) return BOARDS[i];
  return null;
}
function boardTable() {
  return BOARDS.map(function (b) { return { id: b.id, key: b.key, partIds: b.partIds.slice(), count: b.partIds.length }; });
}
function totalParts() { return BOARDS.reduce(function (a, b) { return a + b.partIds.length; }, 0); }
/* Progress judgement (legacy boardDone / boardProg):
   completion = every part's Q1 id is in the solved list. */
function boardProg(partIds, solved) {
  var s = solved || [], n = 0;
  partIds.forEach(function (id) { if (s.indexOf(id) >= 0) n++; });
  return n;
}
function boardDone(partIds, solved) {
  var s = solved || [];
  return partIds.every(function (id) { return s.indexOf(id) >= 0; });
}
function revSolvedCount(partIds, solved) {
  var s = solved || [], n = 0;
  partIds.forEach(function (id) { if (s.indexOf(id + "~r") >= 0) n++; });
  return n;
}
/* Reverse target: legacy pickRevTarget pool semantics,
   one rng draw (spec section 4-3). */
function pickTarget(partIds, solved, rng) {
  var s = solved || [];
  var unpaid = partIds.filter(function (id) { return s.indexOf(id + "~r") < 0; });
  var pool = unpaid.length ? unpaid : partIds.slice();
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)];
}
/* Reverse choices: legacy revChoices hash walk, verbatim
   on ids (h*31 over the target id, stride 3, rotation h). */
function revChoices(targetId, partIds) {
  var others = partIds.filter(function (id) { return id !== targetId; });
  var h = hashId(targetId);
  var picks = [];
  for (var k = 0; k < 3 && k < others.length; k++) picks.push(others[(h + k * 3) % others.length]);
  var arr = picks.concat([targetId]);
  var rot = arr.length ? h % arr.length : 0;
  return arr.slice(rot).concat(arr.slice(0, rot));
}
/* Dependency graph (module 213 verbatim semantics):
   cascade = transitive closure of "needs the broken
   part", returned in graph board order. */
function graphPartOf(id) { for (var i = 0; i < GRAPH_PARTS.length; i++) if (GRAPH_PARTS[i].id === id) return GRAPH_PARTS[i]; return null; }
function faultOf(id) {
  var p = graphPartOf(id);
  if (!p) return { ok: false, reason: "bad-part" };
  var direct = GRAPH_PARTS.filter(function (q) { return q.needs.indexOf(id) >= 0; }).map(function (q) { return q.id; });
  var dead = {}; dead[id] = true;
  var changed = true;
  while (changed) {
    changed = false;
    GRAPH_PARTS.forEach(function (q) {
      if (dead[q.id]) return;
      if (q.needs.some(function (n) { return dead[n]; })) { dead[q.id] = true; changed = true; }
    });
  }
  var cascade = GRAPH_PARTS.filter(function (q) { return dead[q.id] && q.id !== id; }).map(function (q) { return q.id; });
  var stopped = [], working = [];
  FUNCTIONS.forEach(function (f) {
    var hit = f.needs.some(function (n) { return dead[n]; });
    (hit ? stopped : working).push(f.id);
  });
  return { ok: true, broken: id, nameJa: p.ja, nameEn: p.en, direct: direct, cascade: cascade,
    deadCount: Object.keys(dead).length, stoppedFunctions: stopped, workingFunctions: working };
}
function reassemblyOf() { return { ok: true, removal: REMOVAL.slice(), assembly: REMOVAL.slice().reverse() }; }
/* One quiz part's shape: exactly one correct choice by
   construction (a is the index), choices >= 2, and the
   same for q2 when present. Used by the accept gate on
   the shell's loaded data (the core holds no payload). */
function validatePart(p) {
  if (!p || typeof p.id !== "string" || !p.id) return false;
  function qOk(q) {
    return !!q && Array.isArray(q.c) && q.c.length >= 2 && typeof q.a === "number" && q.a >= 0 && q.a < q.c.length;
  }
  if (!qOk(p)) return false;
  if (p.q2 && !qOk(p.q2)) return false;
  return true;
}
var VECTOR_HASH = { ant: 96743, soc: 114055, usb: 116100, reg: 112788, headers: 795307910, led: 107019, flash: 97513456, xtal: 3689511 };
var VECTOR_FAULT = {
  soc: { cascade: ["ant", "headers", "led"], stopped: ["brain", "radio", "light", "io", "program"] },
  usb: { cascade: ["ant", "soc", "reg", "headers", "led", "flash"], stopped: ["power", "brain", "radio", "light", "io", "program"] },
  reg: { cascade: ["ant", "soc", "headers", "led", "flash"], stopped: ["power", "brain", "radio", "light", "io", "program"] },
  flash: { cascade: ["ant", "soc", "headers", "led"], stopped: ["brain", "radio", "light", "io", "program"] },
  xtal: { cascade: ["ant", "soc", "headers", "led"], stopped: ["brain", "radio", "light", "io", "program"] },
  ant: { cascade: [], stopped: ["radio"] },
  headers: { cascade: [], stopped: ["io"] },
  led: { cascade: [], stopped: ["light"] }
};
var VECTOR_TARGET_410 = ["uart", "usb", "ant", "led", "soc"];
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var r1 = createRng(410), r2 = createRng(410), r3 = createRng(411);
  var s1 = [r1(), r1(), r1()].join(","), s2 = [r2(), r2(), r2()].join(","), s3 = [r3(), r3(), r3()].join(",");
  t("rng reproducible and distinct", s1 === s2 && s1 !== s3);
  t("board table counts (3 boards, 32 parts, 11/12/9)",
    BOARDS.length === 3 && totalParts() === 32 && BOARDS[0].partIds.length === 11 && BOARDS[1].partIds.length === 12 && BOARDS[2].partIds.length === 9);
  var uniq = {}, dup = false;
  BOARDS.forEach(function (b) { b.partIds.forEach(function (id) { if (uniq[id]) dup = true; uniq[id] = 1; }); });
  t("part ids unique across boards", !dup && Object.keys(uniq).length === 32);
  var hashOk = true;
  Object.keys(VECTOR_HASH).forEach(function (id) { if (hashId(id) !== VECTOR_HASH[id]) hashOk = false; });
  t("fixed vector reverse-choice hashes (h*31, 8 parts)", hashOk);
  var faultOk = true;
  Object.keys(VECTOR_FAULT).forEach(function (id) {
    var f = faultOf(id), v = VECTOR_FAULT[id];
    if (!f.ok || JSON.stringify(f.cascade) !== JSON.stringify(v.cascade) || JSON.stringify(f.stoppedFunctions) !== JSON.stringify(v.stopped)) faultOk = false;
  });
  t("fixed vector fault cascades (8 parts, transitive closure)", faultOk);
  t("fault of unknown part is rejected", faultOf("nope").ok === false && faultOf("fz-mcu").ok === false);
  t("cascade is a transitive closure (faulting a cascade member stays inside the dead set)", GRAPH_PARTS.every(function (p) {
    var f = faultOf(p.id), deadSet = {};
    deadSet[p.id] = true; f.cascade.forEach(function (c) { deadSet[c] = true; });
    return f.cascade.every(function (c) {
      var g = faultOf(c);
      return [c].concat(g.cascade).every(function (x) { return !!deadSet[x]; });
    });
  }));
  var rngT = createRng(410), solvedT = [], colT = [];
  for (var ti = 0; ti < 5; ti++) {
    var tgt = pickTarget(BOARDS[0].partIds, solvedT, rngT);
    colT.push(tgt); solvedT.push(tgt + "~r");
  }
  t("fixed vector reverse target column seed 410 (devkit, unpaid-first)", JSON.stringify(colT) === JSON.stringify(VECTOR_TARGET_410));
  var detA = (function () { var r = createRng(7), s = [], o = []; for (var i = 0; i < 4; i++) { var x = pickTarget(BOARDS[1].partIds, s, r); o.push(x); s.push(x + "~r"); } return o.join(","); })();
  var detB = (function () { var r = createRng(7), s = [], o = []; for (var i = 0; i < 4; i++) { var x = pickTarget(BOARDS[1].partIds, s, r); o.push(x); s.push(x + "~r"); } return o.join(","); })();
  t("reverse target determinism (same seed + solved, same column)", detA === detB);
  t("reverse target falls back to all parts when all paid",
    (function () { var all = BOARDS[2].partIds.map(function (id) { return id + "~r"; }); var x = pickTarget(BOARDS[2].partIds, all, createRng(3)); return BOARDS[2].partIds.indexOf(x) >= 0; })());
  var chOk = true;
  BOARDS.forEach(function (b) {
    b.partIds.forEach(function (id) {
      var ch = revChoices(id, b.partIds);
      if (ch.length !== Math.min(4, b.partIds.length) || ch.indexOf(id) < 0) chOk = false;
      var ch2 = revChoices(id, b.partIds);
      if (JSON.stringify(ch) !== JSON.stringify(ch2)) chOk = false;
    });
  });
  t("reverse choices deterministic, contain the target (all 32 parts)", chOk);
  t("boardDone equals all-Q1-solved, boardProg counts (synthetic)",
    boardDone(["a", "b"], ["a", "b"]) === true && boardDone(["a", "b"], ["a"]) === false &&
    boardProg(["a", "b", "c"], ["c", "a"]) === 2 && boardDone([], []) === true &&
    revSolvedCount(["a", "b"], ["a~r"]) === 1);
  var re = reassemblyOf();
  t("removal / assembly orders are exact reverses",
    JSON.stringify(re.removal) === JSON.stringify(REMOVAL) && JSON.stringify(re.assembly) === JSON.stringify(["soc", "reg", "xtal", "flash", "usb", "headers", "led", "ant"]));
  t("validatePart shape (one correct index in range, q2 too)",
    validatePart({ id: "x", c: ["a", "b"], a: 1 }) && !validatePart({ id: "x", c: ["a"], a: 0 }) &&
    !validatePart({ id: "x", c: ["a", "b"], a: 2 }) && validatePart({ id: "x", c: ["a", "b"], a: 0, q2: { c: ["a", "b", "c"], a: 2 } }) &&
    !validatePart({ id: "x", c: ["a", "b"], a: 0, q2: { c: ["a"], a: 0 } }));
  t("graph integrity (every needs entry names a graph part; every function need too)",
    GRAPH_PARTS.every(function (p) { return p.needs.every(function (n) { return !!graphPartOf(n); }); }) &&
    FUNCTIONS.every(function (f) { return f.needs.every(function (n) { return !!graphPartOf(n); }); }));
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.BoardCoreV2 = {
  marker: "bn566-core-1",
  BOARDS: boardTable(), GRAPH_PARTS: GRAPH_PARTS, FUNCTIONS: FUNCTIONS, REMOVAL: REMOVAL.slice(),
  createRng: createRng, hashId: hashId, boardOf: boardOf, boardTable: boardTable, totalParts: totalParts,
  boardProg: boardProg, boardDone: boardDone, revSolvedCount: revSolvedCount,
  pickTarget: pickTarget, revChoices: revChoices, faultOf: faultOf, reassemblyOf: reassemblyOf,
  validatePart: validatePart, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
