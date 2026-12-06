/* RouletteCoreV2 (BN-487, clean-room rebuild of the roulette
   tile's pure logic — module 16's roulette section).
   The definitions are frozen data, measured from the shipped
   module 16 and cross-checked against the real European table
   (learning round roulette-01/02): the standard single-zero
   wheel order, the 18 reds, the outside bet table, the inside
   bet key grammar (straight / split / street / corner) and the
   French called-bet sectors (voisins 9 units / tiers 6 /
   orphelins 5). A win returns stake x (mult + 1) at every
   coverage, so RTP is exactly 36/37 at every bet — odds,
   payouts, appearance rates and RTP are NEVER changed here.
   Differences from the legacy path, by design:
   - Bet keys are geometrically validated: a split must be two
     pockets adjacent on the betting grid, a street one grid
     row (or the two zero streets), a corner one grid rectangle.
     The legacy parser accepted any numbers; the grid only ever
     generates valid keys, so this is a defence layer.
   - The draw is a pure function draw(rng, seq) returning
     { spinId, index, number }; the core holds no implicit
     randomness (no Math.random anywhere) — the caller passes
     an explicit rng stream (the shell passes its ARCADE_RNG
     roulette stream). spinId is "rouv2-<seq>".
   - Settlement is a pure function settle(bets, result); the
     settlement-KEY idempotency lives in BN-484's GambleCoreV2
     space and is claimed by the connector (module 250) once
     per spinId, so a restored spin can never pay twice.
   Frozen declarations: La Partage / En Prison are ABSENT and
   frozen (they would move the RTP); the six-line (line) bet
   is ABSENT and frozen in this round (inventory decision in
   STATUS-BN487 — the grid has no line hotspots; adding one is
   a shell + rules-screen round of its own). */
(function (global) {
"use strict";

/* ---------- seeded rng (same mulberry32 family as BN-484) ---------- */
function hashSeed(a, b) {
  var h = 0x811c9dc5 ^ 0, s = String(a) + "::" + String(b), i;
  for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 16; h = Math.imul(h, 0x21f0aaad); h ^= h >>> 15; h = Math.imul(h, 0x735a2d97); h ^= h >>> 15;
  return h >>> 0;
}
function toUint32(seed) {
  if (typeof seed === "number" && isFinite(seed)) return seed >>> 0;
  return hashSeed(seed, "seed");
}
function createRng(seed) {
  var a = toUint32(seed);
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

/* ---------- frozen definitions (measured from module 16) ---------- */
var WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
var REDS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
var BLACKS = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];
var REDSET = {}; REDS.forEach(function (n) { REDSET[n] = 1; });
function range(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
function filterNums(fn) { return range(1, 36).filter(fn); }
var OUT = {
  red:    { name: "赤", mult: 1, nums: REDS.slice() },
  black:  { name: "黒", mult: 1, nums: BLACKS.slice() },
  even:   { name: "偶数", mult: 1, nums: filterNums(function (n) { return n % 2 === 0; }) },
  odd:    { name: "奇数", mult: 1, nums: filterNums(function (n) { return n % 2 === 1; }) },
  low:    { name: "ロー（1–18）", mult: 1, nums: range(1, 18) },
  high:   { name: "ハイ（19–36）", mult: 1, nums: range(19, 36) },
  dozen1: { name: "ダズン 1", mult: 2, nums: range(1, 12) },
  dozen2: { name: "ダズン 2", mult: 2, nums: range(13, 24) },
  dozen3: { name: "ダズン 3", mult: 2, nums: range(25, 36) },
  col1:   { name: "コラム 1", mult: 2, nums: filterNums(function (n) { return n % 3 === 1; }) },
  col2:   { name: "コラム 2", mult: 2, nums: filterNums(function (n) { return n % 3 === 2; }) },
  col3:   { name: "コラム 3", mult: 2, nums: filterNums(function (n) { return n % 3 === 0; }) }
};
var SECTORS = {
  voisins:   { name: "ヴォワゾン・デュ・ゼロ", units: 9, parts: [["street:0-2-3", 2], ["split:4-7", 1], ["split:12-15", 1], ["split:18-21", 1], ["split:19-22", 1], ["corner:25-26-28-29", 2], ["split:32-35", 1]] },
  tiers:     { name: "ティエル", units: 6, parts: [["split:5-8", 1], ["split:10-11", 1], ["split:13-16", 1], ["split:23-24", 1], ["split:27-30", 1], ["split:33-36", 1]] },
  orphelins: { name: "オルフェリン", units: 5, parts: [["straight:1", 1], ["split:6-9", 1], ["split:14-17", 1], ["split:17-20", 1], ["split:31-34", 1]] }
};
var RULES = {
  pockets: 37, zero: 1, rtp: 36 / 37,
  laPartage: false, enPrison: false, sixLine: false,
  spinMs: 2800, settleKeySpace: "rouv2-settle:"
};

function colorOf(n) { return n === 0 ? "green" : (REDSET[n] ? "red" : "black"); }
function isPocket(n) { return typeof n === "number" && Math.floor(n) === n && n >= 0 && n <= 36; }

/* ---------- bet key grammar + geometric validation ----------
   Grid geometry (module 16's buildGrid): pocket n (1..36) sits
   in column c = floor((n-1)/3), row r = (n-1)%3; a column holds
   {3c+1, 3c+2, 3c+3}. Adjacent = same column with |a-b| = 1, or
   same row with |a-b| = 3; zero is adjacent to 1, 2 and 3. */
function colOf(n) { return Math.floor((n - 1) / 3); }
function rowOf(n) { return (n - 1) % 3; }
function validSplit(a, b) {
  if (!isPocket(a) || !isPocket(b) || a === b) return false;
  if (a === 0 || b === 0) { var o = a === 0 ? b : a; return o >= 1 && o <= 3; }
  return (colOf(a) === colOf(b) && Math.abs(a - b) === 1) ||
         (rowOf(a) === rowOf(b) && Math.abs(a - b) === 3);
}
function validStreet(ns) {
  var s = ns.slice().sort(function (x, y) { return x - y; });
  if (s.length !== 3) return false;
  if (s[0] === 0) return (s[1] === 1 && s[2] === 2) || (s[1] === 2 && s[2] === 3);
  return s[0] % 3 === 1 && s[1] === s[0] + 1 && s[2] === s[0] + 2;
}
function validCorner(ns) {
  var s = ns.slice().sort(function (x, y) { return x - y; });
  if (s.length !== 4) return false;
  var a = s[0];
  return a >= 1 && a % 3 !== 0 && s[1] === a + 1 && s[2] === a + 3 && s[3] === a + 4 && s[3] <= 36;
}
function betDef(key) {
  if (typeof key !== "string") return null;
  if (OUT[key]) { var o = OUT[key]; return { name: o.name, mult: o.mult, nums: o.nums.slice() }; }
  var m;
  if ((m = key.match(/^straight:(\d+)$/))) {
    var n = +m[1];
    return isPocket(n) ? { name: "単一数字 " + n, mult: 35, nums: [n] } : null;
  }
  if ((m = key.match(/^split:(\d+)-(\d+)$/))) {
    var a = +m[1], b = +m[2];
    return validSplit(a, b) ? { name: "スプリット " + a + "–" + b, mult: 17, nums: [a, b] } : null;
  }
  if ((m = key.match(/^street:(\d+)-(\d+)-(\d+)$/))) {
    var ns = [+m[1], +m[2], +m[3]];
    return validStreet(ns) ? { name: "ストリート " + ns.join("–"), mult: 11, nums: ns } : null;
  }
  if ((m = key.match(/^corner:(\d+)-(\d+)-(\d+)-(\d+)$/))) {
    var cs = [+m[1], +m[2], +m[3], +m[4]];
    return validCorner(cs) ? { name: "コーナー " + cs.join("–"), mult: 8, nums: cs } : null;
  }
  return null;
}
function betReturn(key, result, stake) {
  var d = betDef(key);
  if (!d || !isPocket(result)) return 0;
  return d.nums.indexOf(result) >= 0 ? stake * (d.mult + 1) : 0;
}
function coverage(key) {
  var d = betDef(key);
  if (!d) return null;
  return { covered: d.nums.length, prob: d.nums.length / 37, evPerUnit: (d.mult + 1) * d.nums.length / 37 - 1 };
}
function allKeys() {
  var keys = Object.keys(OUT), n, a, b;
  for (n = 0; n <= 36; n++) keys.push("straight:" + n);
  for (a = 0; a <= 36; a++) for (b = a + 1; b <= 36; b++) if (validSplit(a, b)) keys.push("split:" + a + "-" + b);
  for (a = 1; a <= 34; a += 3) keys.push("street:" + a + "-" + (a + 1) + "-" + (a + 2));
  keys.push("street:0-1-2", "street:0-2-3");
  for (a = 1; a + 4 <= 36; a++) if (a % 3 !== 0) keys.push("corner:" + a + "-" + (a + 1) + "-" + (a + 3) + "-" + (a + 4));
  return keys;
}
function sectorPockets(name) {
  var sec = SECTORS[name];
  if (!sec) return null;
  var set = {};
  sec.parts.forEach(function (p) { var d = betDef(p[0]); if (d) d.nums.forEach(function (n) { set[n] = 1; }); });
  return Object.keys(set).map(Number).sort(function (x, y) { return x - y; });
}

/* ---------- draw: spinId-tagged seeded sequence ---------- */
var spinCounter = 0;
function draw(rng, seq) {
  if (typeof rng !== "function") return null;
  var idx = Math.floor(rng() * 37);
  if (!(idx >= 0 && idx < 37)) idx = 0;
  var s = (typeof seq === "number" && isFinite(seq)) ? Math.floor(seq) : ++spinCounter;
  return { spinId: "rouv2-" + s, index: idx, number: WHEEL[idx] };
}

/* ---------- settlement (pure) ---------- */
function settle(bets, result) {
  var rows = [], totalStake = 0, totalRet = 0;
  Object.keys(bets || {}).forEach(function (k) {
    var st = (bets[k] || []).reduce(function (x, y) { return x + y; }, 0);
    var d = betDef(k);
    var ret = betReturn(k, result, st);
    totalStake += st; totalRet += ret;
    rows.push({ key: k, label: d ? d.name : k, stake: st, ret: ret });
  });
  return { rows: rows, totalStake: totalStake, totalRet: totalRet, result: result };
}

/* ---------- uniformity gate helper ---------- */
function chiSquare(counts) {
  var total = counts.reduce(function (x, y) { return x + y; }, 0);
  var exp = total / counts.length, x2 = 0;
  counts.forEach(function (c) { var d = c - exp; x2 += d * d / exp; });
  return x2;
}
function uniformity(seed, n) {
  var rng = createRng(seed), counts = [], i;
  for (i = 0; i < 37; i++) counts.push(0);
  for (i = 0; i < n; i++) counts[Math.floor(rng() * 37)]++;
  return { n: n, counts: counts, chi2: chiSquare(counts) };
}

global.RouletteCoreV2 = {
  version: "BN-487",
  WHEEL: WHEEL.slice(), REDS: REDS.slice(), BLACKS: BLACKS.slice(),
  OUT: OUT, SECTORS: SECTORS, RULES: RULES,
  createRng: createRng, hashSeed: hashSeed,
  colorOf: colorOf, isPocket: isPocket,
  betDef: betDef, betReturn: betReturn, coverage: coverage, allKeys: allKeys,
  validSplit: validSplit, validStreet: validStreet, validCorner: validCorner,
  sectorPockets: sectorPockets, draw: draw, settle: settle,
  chiSquare: chiSquare, uniformity: uniformity
};
})(typeof window !== "undefined" ? window : globalThis);
