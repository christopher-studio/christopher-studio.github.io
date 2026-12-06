/* PokerCoreV2 + GambleCoreV2 (BN-484, clean-room rebuild of the
   module 40 foundations). Delayed bundle; the main bundle never
   inlines this file.
   PokerCoreV2: the 7-card evaluator with the legacy score format
   frozen (cat << 20 | five 4-bit tiebreak nibbles, rank values
   2..14 — identical scores to the legacy evaluateN for every
   input, gated exhaustively), describe with the tiebreak column
   added, and deck/equity whose randomness runs only on an
   explicit rng or the ARCADE_RNG stream (no implicit global
   random fallback inside the core).
   GambleCoreV2: the settlement-key idempotency space and the
   append-only settlement log (ring, capped) as pure helpers —
   the money itself still moves through module 40's
   ARCADE_gamble (creditBetReturn semantics unchanged); this
   core only decides "already settled?" and records what
   happened so the log can reconstruct lifetime gains.
   Odds, payouts, appearance rates, RTP and the points economy
   rules are untouched. Game ids: pokv2-*. */
(function (global) {
"use strict";

/* ---------- deterministic rng (mulberry32, same family as ARCADE_RNG) ---------- */
function hashSeed(a, b) {
  var h = 0x811c9dc5 ^ 0, s = String(a) + "::" + String(b), i;
  for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 16; h = Math.imul(h, 0x21f0aaad); h ^= h >>> 15; h = Math.imul(h, 0x735a2d97); h ^= h >>> 15;
  return h >>> 0;
}
function createRng(seed) {
  var a = (typeof seed === "number" && isFinite(seed)) ? seed >>> 0 : hashSeed(seed, "seed");
  function rng() {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  rng.int = function (n) { return Math.floor(rng() * n); };
  rng.state = function () { return a >>> 0; };
  return rng;
}
function supplyRng(name) {
  try {
    if (global.ARCADE_RNG && global.ARCADE_RNG.gameRng) return global.ARCADE_RNG.gameRng(name || "poker-core-v2");
  } catch (e) {}
  return createRng(hashSeed("pokv2-fallback", name || "poker"));
}
function resolveRng(rng, name) {
  if (typeof rng === "function" && rng !== Math.random) return rng;
  return supplyRng(name);
}

/* ---------- evaluator (legacy score format, frozen) ---------- */
var CAT_NAMES = ["ハイカード", "ワンペア", "ツーペア", "スリーカード", "ストレート", "フラッシュ", "フルハウス", "フォーカード", "ストレートフラッシュ"];
function straightTop(mask) {
  for (var t = 12; t >= 4; t--) { var need = 31 << (t - 4); if ((mask & need) === need) return t; }
  if ((mask & (1 << 12)) && (mask & 15) === 15) return 3;
  return -1;
}
function pack(cat, tb) {
  var s = cat << 20;
  for (var i = 0; i < 5; i++) s |= (tb[i] || 0) << (16 - 4 * i);
  return s;
}
function evaluate(cards) {
  var rc = [0,0,0,0,0,0,0,0,0,0,0,0,0], sc = [0,0,0,0], sr = [0,0,0,0];
  var n = cards.length, i, c, r, s;
  for (i = 0; i < n; i++) { c = cards[i]; r = c >> 2; s = c & 3; rc[r]++; sc[s]++; sr[s] |= (1 << r); }
  var flushSuit = -1;
  for (s = 0; s < 4; s++) if (sc[s] >= 5) flushSuit = s;
  if (flushSuit >= 0) { var sf = straightTop(sr[flushSuit]); if (sf >= 0) return pack(8, [sf + 2]); }
  var groups = [];
  for (r = 12; r >= 0; r--) if (rc[r] > 0) groups.push([rc[r], r]);
  groups.sort(function (a, b) { return b[0] - a[0] || b[1] - a[1]; });
  function kickers(exclude, k) {
    var out = [];
    for (var j = 12; j >= 0 && out.length < k; j--) if (rc[j] > 0 && exclude.indexOf(j) < 0) out.push(j + 2);
    return out;
  }
  if (groups[0][0] === 4) return pack(7, [groups[0][1] + 2].concat(kickers([groups[0][1]], 1)));
  if (groups[0][0] === 3 && groups.length > 1 && groups[1][0] >= 2) return pack(6, [groups[0][1] + 2, groups[1][1] + 2]);
  if (flushSuit >= 0) {
    var fr = [];
    for (r = 12; r >= 0 && fr.length < 5; r--) if (sr[flushSuit] & (1 << r)) fr.push(r + 2);
    return pack(5, fr);
  }
  var allMask = sr[0] | sr[1] | sr[2] | sr[3];
  var st = straightTop(allMask);
  if (st >= 0) return pack(4, [st + 2]);
  if (groups[0][0] === 3) return pack(3, [groups[0][1] + 2].concat(kickers([groups[0][1]], 2)));
  if (groups[0][0] === 2 && groups.length > 1 && groups[1][0] === 2) {
    var hi = Math.max(groups[0][1], groups[1][1]), lo = Math.min(groups[0][1], groups[1][1]);
    return pack(2, [hi + 2, lo + 2].concat(kickers([hi, lo], 1)));
  }
  if (groups[0][0] === 2) return pack(1, [groups[0][1] + 2].concat(kickers([groups[0][1]], 3)));
  return pack(0, kickers([], 5));
}
function tiebreakOf(score) {
  var out = [];
  for (var i = 0; i < 5; i++) { var v = (score >> (16 - 4 * i)) & 15; if (v) out.push(v); }
  return out;
}
function describe(score, cards) {
  var cat = score >> 20, name = CAT_NAMES[cat];
  if (cat === 8 && ((score >> 16) & 15) === 14) name = "ロイヤルストレートフラッシュ";
  var tb = tiebreakOf(score);
  /* Material for the next category up: how many cards of the
     hand already point at it (flush draw / straight draw /
     pairing), reported honestly as counts, never as odds. */
  var next = null;
  if (cat < 8 && cards && cards.length >= 5) {
    var sc = [0,0,0,0], mask = 0, i;
    for (i = 0; i < cards.length; i++) { sc[cards[i] & 3]++; mask |= 1 << (cards[i] >> 2); }
    var maxSuit = Math.max(sc[0], sc[1], sc[2], sc[3]);
    var run = 0, bestRun = 0;
    for (i = 0; i < 13; i++) { run = (mask & (1 << i)) ? run + 1 : 0; if (run > bestRun) bestRun = run; }
    next = { cat: cat + 1, name: CAT_NAMES[cat + 1], flushCards: maxSuit, straightRun: bestRun };
  }
  return { cat: cat, name: name, tiebreak: tb, next: next };
}
var RANK_CH = "23456789TJQKA", SUIT_CH = ["s", "h", "d", "c"];
var SUIT_GLYPH = ["♠", "♥", "♦", "♣"];
function cardStr(c) { return RANK_CH[c >> 2] + SUIT_CH[c & 3]; }
function parseCard(str) { return RANK_CH.indexOf(str[0]) * 4 + SUIT_CH.indexOf(str[1]); }
function newDeck(rng) {
  var rand = resolveRng(rng, "poker-deck");
  var d = [], i;
  for (i = 0; i < 52; i++) d.push(i);
  for (var j = d.length - 1; j > 0; j--) { var k = Math.floor(rand() * (j + 1)); var t = d[j]; d[j] = d[k]; d[k] = t; }
  return d;
}
function equityMC(hole, board, opponents, iterations, rng) {
  var rand = resolveRng(rng, "poker-equity");
  var known = {};
  hole.concat(board).forEach(function (c) { known[c] = 1; });
  var rest = [], i;
  for (i = 0; i < 52; i++) if (!known[i]) rest.push(i);
  var need = opponents * 2 + (5 - board.length);
  if (rest.length < need) return 0;
  var iters = iterations || 600, share = 0, t;
  for (t = 0; t < iters; t++) {
    var pool = rest.slice();
    for (var j = 0; j < need; j++) { var k = j + Math.floor(rand() * (pool.length - j)); var tmp = pool[j]; pool[j] = pool[k]; pool[k] = tmp; }
    var fullBoard = board.slice(), p = opponents * 2;
    while (fullBoard.length < 5) fullBoard.push(pool[p++]);
    var heroScore = evaluate(hole.concat(fullBoard));
    var best = heroScore, winners = 1;
    for (var o = 0; o < opponents; o++) {
      var os = evaluate([pool[o * 2], pool[o * 2 + 1]].concat(fullBoard));
      if (os > best) { best = os; winners = 1; } else if (os === best) winners++;
    }
    if (heroScore === best) share += 1 / winners;
  }
  return share / iters;
}
function equityExact(holes, board, rng) {
  var n = holes.length, shares = [], i;
  for (i = 0; i < n; i++) shares.push(0);
  var known = {};
  holes.forEach(function (h) { h.forEach(function (c) { known[c] = 1; }); });
  board.forEach(function (c) { known[c] = 1; });
  var rest = [];
  for (i = 0; i < 52; i++) if (!known[i]) rest.push(i);
  var missing = 5 - board.length;
  function settle(fullBoard) {
    var scores = holes.map(function (h) { return evaluate(h.concat(fullBoard)); });
    var best = Math.max.apply(null, scores), cnt = 0;
    scores.forEach(function (s) { if (s === best) cnt++; });
    scores.forEach(function (s, j) { if (s === best) shares[j] += 1 / cnt; });
  }
  if (missing === 0) { settle(board.slice()); return shares; }
  if (missing === 1) { for (i = 0; i < rest.length; i++) settle(board.concat(rest[i])); return shares.map(function (x) { return x / rest.length; }); }
  if (missing === 2) {
    var total = 0;
    for (var a = 0; a < rest.length - 1; a++) for (var b = a + 1; b < rest.length; b++) { settle(board.concat([rest[a], rest[b]])); total++; }
    return shares.map(function (x) { return x / total; });
  }
  var rand = resolveRng(rng, "poker-equity-exact"), iters = 1500, t;
  for (t = 0; t < iters; t++) {
    var pool = rest.slice();
    for (var j = 0; j < missing; j++) { var k = j + Math.floor(rand() * (pool.length - j)); var tmp = pool[j]; pool[j] = pool[k]; pool[k] = tmp; }
    settle(board.concat(pool.slice(0, missing)));
  }
  return shares.map(function (x) { return x / iters; });
}
function improvementOuts(hole, board) {
  if (board.length < 3 || board.length > 4) return 0;
  var cur = evaluate(hole.concat(board)) >> 20, known = {}, outs = 0;
  hole.concat(board).forEach(function (c) { known[c] = 1; });
  for (var c = 0; c < 52; c++) { if (known[c]) continue; if ((evaluate(hole.concat(board).concat([c])) >> 20) > cur) outs++; }
  return outs;
}
function gameId(seed, n) { return "pokv2-" + (seed >>> 0).toString(36) + "-" + (n | 0); }

var PokerCoreV2 = {
  version: 2, marker: "bn484-1",
  evaluate: evaluate, describe: describe, tiebreakOf: tiebreakOf,
  CAT_NAMES: CAT_NAMES, cardStr: cardStr, parseCard: parseCard,
  RANK_CH: RANK_CH, SUIT_GLYPH: SUIT_GLYPH,
  newDeck: newDeck, equityMC: equityMC, equityExact: equityExact,
  improvementOuts: improvementOuts,
  createRng: createRng, hashSeed: hashSeed, gameId: gameId
};

/* ---------- GambleCoreV2: settle keys + append-only log ---------- */
var SETTLED_KEY = "arcade-gamble-settled-v1";
var LOG_KEY = "arcade-gamble-log-v1";
var LOG_CAP = 200, SETTLED_CAP = 200;
function storage() { try { return global.localStorage || null; } catch (e) { return null; } }
var memSettled = {}, memLog = [];
function readSettled() {
  var ls = storage();
  if (!ls) return memSettled;
  try { return JSON.parse(ls.getItem(SETTLED_KEY) || "{}") || {}; } catch (e) { return {}; }
}
function writeSettled(map) {
  memSettled = map;
  var ls = storage(); if (!ls) return;
  try { ls.setItem(SETTLED_KEY, JSON.stringify(map)); } catch (e) {}
}
function readLog() {
  var ls = storage();
  if (!ls) return memLog.slice();
  try { var v = JSON.parse(ls.getItem(LOG_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function writeLog(log) {
  memLog = log.slice();
  var ls = storage(); if (!ls) return;
  try { ls.setItem(LOG_KEY, JSON.stringify(log)); } catch (e) {}
}
var GambleCoreV2 = {
  version: 2, marker: "bn484-1",
  SETTLED_KEY: SETTLED_KEY, LOG_KEY: LOG_KEY, LOG_CAP: LOG_CAP,
  settleKey: function (game, kind, id) { return String(game || "?") + ":" + String(kind || "settle") + ":" + String(id); },
  /* Returns the stored result for a key, or null. */
  settledResult: function (key) {
    if (!key) return null;
    var m = readSettled();
    return Object.prototype.hasOwnProperty.call(m, key) ? m[key] : null;
  },
  /* Records a result under its key (ring-capped, oldest first out). */
  recordSettled: function (key, result) {
    if (!key) return;
    var m = readSettled();
    m[key] = result;
    var keys = Object.keys(m);
    while (keys.length > SETTLED_CAP) { delete m[keys[0]]; keys.shift(); }
    writeSettled(m);
  },
  appendLog: function (entry) {
    var log = readLog();
    log.push({
      at: entry.at || Date.now(), game: String(entry.game || "?"), kind: String(entry.kind || "settle"),
      stake: Math.floor(+entry.stake || 0), ret: Math.floor(+entry.ret || 0),
      profit: Math.floor(+entry.profit || 0), free: !!entry.free, key: entry.key ? String(entry.key) : null
    });
    while (log.length > LOG_CAP) log.shift();
    writeLog(log);
    return log.length;
  },
  log: function () { return readLog(); },
  /* Reconstruct the lifetime gain implied by the log: only
     positive profits of real (non-free, non-practice) settles
     join lifetime — the same rule creditBetReturn applies. */
  reconstructLifetimeGain: function () {
    var log = readLog(), sum = 0;
    for (var i = 0; i < log.length; i++) {
      var e = log[i];
      if (!e.free && e.kind !== "exitRefund" && e.profit > 0) sum += e.profit;
    }
    return sum;
  },
  checkInvariant: function (balance, lifetime) {
    return { ok: balance >= 0 && lifetime >= 0 && balance <= lifetime, balance: balance, lifetime: lifetime };
  }
};

global.PokerCoreV2 = PokerCoreV2;
global.GambleCoreV2 = GambleCoreV2;
})(typeof window !== "undefined" ? window : globalThis);
