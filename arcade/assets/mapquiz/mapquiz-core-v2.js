/* MapquizCoreV2 — BN-601. Pure map-quiz core.
   No DOM, no storage, no coins. The core owns: the frozen
   place ledger (Japan 12 cities / World 15 places, verbatim,
   in registration order — the order is the shuffle input and
   must never change), the schematic SVG strings and viewBox
   heights, question generation (shuffle the mode ledger with
   a caller-supplied draw stream and take the first 10), the
   nearest-marker judgment (Euclid distance on schematic
   coordinates, TAP_RADIUS 13 frozen), and the answer
   progression (qi / firstTry / mistakes / triedWrong /
   wrongIds / over). Coordinates are schematic hand-drawn
   values on a 100-wide viewBox, NOT latitude/longitude.
   The core holds no draw source of its own: the shell passes
   a stream built by ARCADE_RNG.createRng(seed), whose output
   sequence was verified identical to the legacy local
   mulberry stream (200 draws x 6 seeds, plus both frozen
   order vectors), so the fixed vectors below are unchanged.
   The shell keeps the unseeded-seed convention (an explicit
   seed is always handed to the core) and the settlement:
   mapQuizClear 25 coins once per game, shell-side, keyed
   mapquiz:<mode>:<gameId>:<seed or shell clock value> — the
   key shape is frozen; its "once per game" guarantee rests
   on the over guard, exactly as before (spec section 1).
   gameId stays a shell-side section-local counter (spec
   section 4 item 2). wrongIds is the per-question record of
   places missed at least once (first-miss order), kept for
   the education-mode review list; lastClose records a
   correct answer whose tap landed beyond half of
   TAP_RADIUS, for the education-mode "close" mark. Both are
   display records only and never touch judgment or payment.
   Frozen game design: 10 questions, clear at 7+ first-try,
   unlimited misses, no timer, TAP_RADIUS 13, the ledger and
   every coordinate, the schematic SVGs, settlement (25
   coins, once per game, key shape), the save key
   arcade-mapquiz-v1 and the public face __mapquiz.
   Section-4 inventory (STATUS-BN601): (1) ARCADE_RNG
   sequence identity verified — vectors stay canonical;
   (2) gameId stays shell-side; (3) wrong-answer reveal of
   the correct position is NOT adopted (current form kept);
   (4) no zoom and no judgment change for the dense
   Kyoto/Osaka/Nagoya triangle; (5) the 2 (Japan) / 5
   (World) unasked places per game stay as designed;
   (6) rules text (module 38) re-checked, unchanged.
   Marker: bn601-core-1. */
(function (global) {
"use strict";
var PLACES = [
  { id: "sapporo", ja: "札幌", en: "Sapporo", x: 69, y: 13 },
  { id: "aomori", ja: "青森", en: "Aomori", x: 65, y: 29 },
  { id: "sendai", ja: "仙台", en: "Sendai", x: 67, y: 43 },
  { id: "niigata", ja: "新潟", en: "Niigata", x: 57, y: 47 },
  { id: "tokyo", ja: "東京", en: "Tokyo", x: 63, y: 57 },
  { id: "nagoya", ja: "名古屋", en: "Nagoya", x: 52, y: 62 },
  { id: "kyoto", ja: "京都", en: "Kyoto", x: 46, y: 59 },
  { id: "osaka", ja: "大阪", en: "Osaka", x: 44, y: 64 },
  { id: "hiroshima", ja: "広島", en: "Hiroshima", x: 32, y: 62 },
  { id: "matsuyama", ja: "松山", en: "Matsuyama", x: 30, y: 70 },
  { id: "fukuoka", ja: "福岡", en: "Fukuoka", x: 16, y: 66 },
  { id: "naha", ja: "那覇", en: "Naha", x: 9, y: 104 }
];
var MAPSVG = '<svg viewBox="0 0 100 118" class="mq-map" aria-hidden="true">'
  + '<path d="M58 4 L78 2 L84 12 L76 24 L62 22 L56 12 Z" fill="#bcd7a8"/>'
  + '<path d="M60 24 L70 26 L68 40 L63 56 L58 68 L50 72 L44 66 L47 56 L54 44 L57 32 Z" fill="#cfe3b4"/>'
  + '<path d="M50 72 L44 66 L38 68 L34 74 L40 78 L48 76 Z" fill="#cfe3b4"/>'
  + '<path d="M24 72 L38 70 L38 76 L26 78 Z" fill="#d8e8c0"/>'
  + '<path d="M8 58 L22 56 L24 68 L16 76 L8 70 Z" fill="#cfe3b4"/>'
  + '<path d="M4 100 L12 98 L14 106 L6 110 Z" fill="#d8e8c0"/>'
  + "</svg>";
var WPLACES = [
  { id: "canada", ja: "カナダ", en: "Canada", x: 15, y: 9 },
  { id: "newyork", ja: "ニューヨーク", en: "New York", x: 25, y: 18 },
  { id: "losangeles", ja: "ロサンゼルス", en: "Los Angeles", x: 9, y: 20 },
  { id: "brazil", ja: "ブラジル", en: "Brazil", x: 25, y: 43 },
  { id: "london", ja: "ロンドン", en: "London", x: 46, y: 13 },
  { id: "rome", ja: "ローマ", en: "Rome", x: 53, y: 19 },
  { id: "egypt", ja: "エジプト", en: "Egypt", x: 57, y: 28 },
  { id: "africa", ja: "アフリカ大陸", en: "Africa", x: 50, y: 35 },
  { id: "kenya", ja: "ケニア", en: "Kenya", x: 59, y: 39 },
  { id: "russia", ja: "ロシア", en: "Russia", x: 72, y: 9 },
  { id: "india", ja: "インド", en: "India", x: 68, y: 23 },
  { id: "china", ja: "中国", en: "China", x: 81, y: 16 },
  { id: "tokyo", ja: "東京", en: "Tokyo", x: 91, y: 18 },
  { id: "sydney", ja: "シドニー", en: "Sydney", x: 90, y: 49 },
  { id: "antarctica", ja: "南極大陸", en: "Antarctica", x: 50, y: 60 }
];
var WMAPSVG = '<svg viewBox="0 0 100 64" class="mq-map" aria-hidden="true">'
  + '<path d="M2 6 L28 4 L32 12 L26 24 L18 28 L8 22 L3 14 Z" fill="#cfe3b4"/>'
  + '<path d="M19 32 L29 31 L31 40 L27 54 L21 51 L17 39 Z" fill="#d8e8c0"/>'
  + '<path d="M43 8 L57 6 L59 14 L53 21 L44 19 Z" fill="#bcd7a8"/>'
  + '<path d="M44 24 L59 22 L63 33 L57 48 L47 46 L43 33 Z" fill="#d8e8c0"/>'
  + '<path d="M58 6 L90 4 L96 14 L88 27 L71 25 L59 16 Z" fill="#cfe3b4"/>'
  + '<path d="M80 42 L95 40 L97 49 L87 54 L79 49 Z" fill="#bcd7a8"/>'
  + '<path d="M0 57 L100 57 L100 64 L0 64 Z" fill="#eef4fa"/>'
  + "</svg>";
var DATASETS = {
  japan: { places: PLACES, svg: MAPSVG, h: 118, w: 100 },
  world: { places: WPLACES, svg: WMAPSVG, h: 64, w: 100 }
};
var TAP_RADIUS = 13;
var QUESTIONS = 10;
var CLEAR_FIRST = 7;
function dataset(mode) { return DATASETS[mode] || DATASETS.japan; }
function placesOf(mode) { return dataset(mode).places; }
function placeById(mode, id) {
  var ps = placesOf(mode);
  for (var i = 0; i < ps.length; i++) if (ps[i].id === id) return ps[i];
  return null;
}
function shuffled(arr, rnd) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function orderFor(rnd, mode) {
  return shuffled(placesOf(mode), rnd).slice(0, QUESTIONS).map(function (p) { return p.id; });
}
function newGame(rnd, mode, seed) {
  return {
    seed: seed, mode: mode, order: orderFor(rnd, mode),
    qi: 0, firstTry: 0, mistakes: 0, triedWrong: false, over: false,
    wrongIds: [], lastClose: null, core: true
  };
}
function current(S) { return S && !S.over ? placeById(S.mode, S.order[S.qi]) : null; }
function judgeAt(mode, x, y) {
  var ps = placesOf(mode), best = null, bd = Infinity;
  for (var i = 0; i < ps.length; i++) {
    var dx = ps[i].x - x, dy = ps[i].y - y, d = Math.sqrt(dx * dx + dy * dy);
    if (d < bd) { bd = d; best = ps[i]; }
  }
  return best ? { id: best.id, dist: bd } : null;
}
/* dist is the tap distance to the correct marker when the
   shell knows it (a judged tap); null for direct answers. */
function answer(S, id, dist) {
  if (!S || S.over) return false;
  var cur = current(S);
  if (!cur) return false;
  if (id === cur.id) {
    if (!S.triedWrong) S.firstTry++;
    S.lastClose = (typeof dist === "number" && dist > TAP_RADIUS / 2) ? { id: id, dist: dist } : null;
    S.qi++; S.triedWrong = false;
    if (S.qi >= S.order.length) S.over = true;
    return true;
  }
  S.mistakes++; S.triedWrong = true;
  if (S.wrongIds.indexOf(cur.id) < 0) S.wrongIds.push(cur.id);
  S.lastClose = null;
  return false;
}
function minPair(mode) {
  var ps = placesOf(mode), best = null, bd = Infinity;
  for (var i = 0; i < ps.length; i++) for (var j = i + 1; j < ps.length; j++) {
    var dx = ps[i].x - ps[j].x, dy = ps[i].y - ps[j].y, d = Math.sqrt(dx * dx + dy * dy);
    if (d < bd) { bd = d; best = [ps[i].id, ps[j].id]; }
  }
  return { pair: best, dist: Math.round(bd * 100) / 100 };
}
function snapshot(S) {
  var o = { seed: S.seed, mode: S.mode, order: S.order, qi: S.qi, firstTry: S.firstTry, mistakes: S.mistakes, triedWrong: S.triedWrong, over: S.over, wrongIds: S.wrongIds, lastClose: S.lastClose };
  var keys = Object.keys(o).sort(), out = {};
  keys.forEach(function (k) { out[k] = o[k]; });
  return JSON.stringify(out);
}
function playthrough(rnd, mode, seed, missFirst) {
  var S = newGame(rnd, mode, seed);
  var guard = 0;
  while (!S.over && guard++ < 60) {
    var cur = current(S);
    if (!cur) break;
    if (missFirst && S.qi === 0 && !S.triedWrong) {
      var other = placesOf(mode).filter(function (p) { return p.id !== cur.id; })[0];
      answer(S, other.id, null);
    }
    var pl = placeById(mode, cur.id);
    var j = judgeAt(mode, pl.x, pl.y);
    answer(S, j.id, j.dist);
  }
  return S;
}
function fixedVector(createRng) {
  function ord(seed, mode) { return orderFor(createRng(seed), mode); }
  function j(mode, x, y) { var r = judgeAt(mode, x, y); return { id: r.id, dist: Math.round(r.dist * 100) / 100 }; }
  return {
    japan410: ord(410, "japan"), world410: ord(410, "world"),
    japan42: ord(42, "japan"), world42: ord(42, "world"),
    jTokyo: j("japan", 63, 57), jKyoto: j("japan", 45, 61), jFar: j("japan", 0, 0),
    minJapan: minPair("japan"), minWorld: minPair("world")
  };
}
function selfTest(createRng) {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
  var v = fixedVector(createRng);
  ck("order seed 410 japan matches the frozen vector", JSON.stringify(v.japan410) === "[\"aomori\",\"osaka\",\"hiroshima\",\"nagoya\",\"kyoto\",\"tokyo\",\"fukuoka\",\"naha\",\"niigata\",\"sapporo\"]");
  ck("order seed 410 world matches the frozen vector", JSON.stringify(v.world410) === "[\"sydney\",\"rome\",\"tokyo\",\"india\",\"russia\",\"kenya\",\"africa\",\"antarctica\",\"egypt\",\"losangeles\"]");
  ck("order seed 42 japan matches the frozen vector", JSON.stringify(v.japan42) === "[\"sendai\",\"sapporo\",\"nagoya\",\"fukuoka\",\"matsuyama\",\"naha\",\"niigata\",\"aomori\",\"kyoto\",\"hiroshima\"]");
  ck("order seed 42 world matches the frozen vector", JSON.stringify(v.world42) === "[\"africa\",\"canada\",\"antarctica\",\"brazil\",\"india\",\"tokyo\",\"sydney\",\"london\",\"losangeles\",\"rome\"]");
  ck("judgeAt(63,57) is tokyo at 0", v.jTokyo.id === "tokyo" && v.jTokyo.dist === 0);
  ck("judgeAt(45,61) is kyoto at 2.24", v.jKyoto.id === "kyoto" && v.jKyoto.dist === 2.24);
  ck("judgeAt(0,0) is fukuoka at 67.91 (outside TAP_RADIUS)", v.jFar.id === "fukuoka" && v.jFar.dist === 67.91 && v.jFar.dist > TAP_RADIUS);
  ck("ledger minimum distance japan is kyoto-osaka 5.39", v.minJapan.dist === 5.39 && v.minJapan.pair.join("/") === "kyoto/osaka");
  ck("ledger minimum distance world is london-rome 9.22", v.minWorld.dist === 9.22 && v.minWorld.pair.join("/") === "london/rome");
  ck("every order has 10 unique ids inside its ledger", ["japan", "world"].every(function (m) { var o = orderFor(createRng(7), m); var seen = {}; return o.length === 10 && o.every(function (id) { if (seen[id]) return false; seen[id] = 1; return !!placeById(m, id); }); }));
  ck("judgeAt returns each marker itself at its own centre (all 27)", ["japan", "world"].every(function (m) { return placesOf(m).every(function (p) { var r = judgeAt(m, p.x, p.y); return r.id === p.id && r.dist === 0; }); }));
  ck("all ledger coordinates sit inside the viewBox", ["japan", "world"].every(function (m) { var d = dataset(m); return d.places.every(function (p) { return p.x >= 0 && p.x <= d.w && p.y >= 0 && p.y <= d.h; }); }));
  ck("clean playthrough: firstTry 10, over, no mistakes", (function () { var S = playthrough(createRng(410), "japan", 410, false); return S.over && S.firstTry === 10 && S.mistakes === 0 && S.qi === 10; })());
  ck("answers after over are refused and change nothing", (function () { var S = playthrough(createRng(42), "world", 42, false); var s1 = snapshot(S); var r = answer(S, S.order[0], 0); return r === false && snapshot(S) === s1; })());
  ck("a missed first question is recorded once in wrongIds", (function () { var S = playthrough(createRng(410), "japan", 410, true); return S.mistakes === 1 && S.firstTry === 9 && S.wrongIds.length === 1 && S.wrongIds[0] === S.order[0]; })());
  ck("seed determinism: same seed and inputs give the same snapshot", snapshot(playthrough(createRng(601), "world", 601, true)) === snapshot(playthrough(createRng(601), "world", 601, true)));
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.MapquizCoreV2 = {
  marker: "bn601-core-1",
  DATASETS: DATASETS, TAP_RADIUS: TAP_RADIUS, QUESTIONS: QUESTIONS, CLEAR_FIRST: CLEAR_FIRST,
  dataset: dataset, placesOf: placesOf, placeById: placeById,
  orderFor: orderFor, newGame: newGame, current: current,
  judgeAt: judgeAt, answer: answer, minPair: minPair,
  snapshot: snapshot, playthrough: playthrough,
  fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
