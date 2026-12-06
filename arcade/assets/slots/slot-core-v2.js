/* SlotCoreV2 (BN-497, clean-room rebuild of the slots tile's
   pure logic — module 16's slots section).
   The definitions are frozen data, measured from the shipped
   module 16 and verified by full enumeration in the learning
   round (slot-01/02/03): the three 10-stop reel strips, the
   paytable (7:200 / star:50 / bell:20 / lemon:12 / cherry:7),
   the five paylines, the bet tiers (10/25/50/100 per line) and
   the line choices (1/3/5). The raw math is exact: over all
   1,000 stop combinations the return is 0.9100 of the stake at
   every line count, with per-symbol contributions
   7: 0.200 / star: 0.200 / bell: 0.240 / lemon: 0.144 /
   cherry: 0.126. Odds, payouts, strips and RTP are NEVER
   changed here.
   The one deliberate change from the legacy path (spec
   slot-03 section 1/2-3, inventoried in STATUS-BN497): the
   legacy drawStops RE-DREW a losing reach-eye triple up to 40
   times, which silently pushed the effective RTP to about
   0.9248 (1 line) / 0.9211 (3/5 lines) — above the published
   0.9100. The core replaces the re-draw with reachRemap: a
   deterministic map INSIDE the losing set (third reel shifted
   +1 step at a time, first candidate that is losing and not a
   reach-eye wins; full enumeration proves such a candidate
   exists for every reach-eye loser at every line count).
   Winning triples are the identity, so the payout distribution
   is preserved exactly and the displayed RTP is exactly
   0.9100 at every line count, while a reach-eye still never
   shows on a loss.
   - The draw is a pure function drawStops(rng, seq, lineCount)
     returning { spinId, stops, rawStops, remapped }; the core
     holds no implicit randomness (no Math.random anywhere) —
     the caller passes an explicit rng stream (the shell passes
     its ARCADE_RNG slots stream). spinId is "slotv2-<seq>".
   - The gamble card is drawn from the same core:
     drawGambleCard(rng) returns { s, r } uniformly over the 52
     cards (the legacy path shuffled a full deck through the
     casino-cards stream and took [0] — the same uniform
     distribution; the shell passes that same stream in).
   - Settlement idempotency lives in BN-484's GambleCoreV2
     space and is claimed by the connector (module 251) once
     per spinId, so a restored spin / restored gamble can
     never credit twice. The core itself is stateless. */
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
var STRIPS = [
  ["cherry", "bell", "cherry", "star", "lemon", "cherry", "7", "bell", "lemon", "star"],
  ["lemon", "cherry", "star", "bell", "lemon", "7", "cherry", "bell", "star", "lemon"],
  ["bell", "cherry", "star", "lemon", "bell", "7", "cherry", "bell", "lemon", "cherry"]
];
var PAY = { "7": 200, "star": 50, "bell": 20, "lemon": 12, "cherry": 7 };
var ORDER = ["7", "star", "bell", "lemon", "cherry"];
var LINES = [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]];
var BET_TIERS = [10, 25, 50, 100];
var LINE_COUNTS = [1, 3, 5];
var CONTRIB = { "7": 0.2, "star": 0.2, "bell": 0.24, "lemon": 0.144, "cherry": 0.126 };
var RULES = {
  reels: 3, stopsPerReel: 10, combos: 1000,
  rtp: 0.91, publishedRtp: 0.91,
  legacyEffectiveRtp: { "1": 0.9248, "3": 0.9211, "5": 0.9211 },
  betTiers: BET_TIERS.slice(), lineCounts: LINE_COUNTS.slice(),
  gamble: "redblack-double", settleKeySpace: "slotv2-settle:"
};
var SUITS = ["♠", "♥", "♦", "♣"];
var RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

function validStops(stops) {
  return Array.isArray(stops) && stops.length === 3 &&
    stops.every(function (n) { return typeof n === "number" && Math.floor(n) === n && n >= 0 && n <= 9; });
}
function clampLines(lineCount) {
  var n = Math.floor(+lineCount || 0);
  return Math.max(0, Math.min(n, LINES.length));
}

/* ---------- grid + evaluation (pure) ---------- */
function grid(stops) {
  var g = [[], [], []];
  for (var r = 0; r < 3; r++) for (var row = 0; row < 3; row++)
    g[row][r] = STRIPS[r][(stops[r] + row - 1 + STRIPS[r].length) % STRIPS[r].length];
  return g;
}
function evaluate(stops, lineCount, perLine) {
  var gr = grid(stops), wins = [], total = 0;
  var n = clampLines(lineCount);
  for (var li = 0; li < n; li++) {
    var rows = LINES[li];
    var s0 = gr[rows[0]][0];
    if (s0 === gr[rows[1]][1] && s0 === gr[rows[2]][2]) {
      var amt = perLine * (PAY[s0] || 0);
      if (amt > 0) { wins.push({ line: li + 1, sym: s0, amount: amt }); total += amt; }
    }
  }
  return { grid: gr, wins: wins, total: total };
}
/* Legacy centre-line settle (the debug surface's shape). */
function settleCentre(syms, bet) {
  if (syms[0] === syms[1] && syms[1] === syms[2]) return bet * (PAY[syms[0]] || 0);
  return 0;
}

/* ---------- reach-eye (frozen signatures from module 16) ---------- */
function reachEye(gr) {
  function is7(s) { return s === "7"; }
  function isStar(s) { return s === "star"; }
  for (var row = 0; row < 3; row++) {
    var g = gr[row];
    if (is7(g[0]) && isStar(g[1]) && is7(g[2])) return true;
    if (isStar(g[0]) && is7(g[1]) && isStar(g[2])) return true;
  }
  if (is7(gr[0][0]) && isStar(gr[1][1]) && is7(gr[2][2])) return true;
  if (is7(gr[0][2]) && isStar(gr[1][1]) && is7(gr[2][0])) return true;
  return false;
}
/* Deterministic map inside the losing set: shift the third
   reel +1 step at a time and take the first candidate that is
   losing and not a reach-eye. Winning triples and plain losers
   are the identity. Full enumeration (probe-bn497) proves a
   candidate exists within 9 steps for every reach-eye loser at
   every line count, so the fallback return below is dead code
   kept only as a guard. */
function reachRemap(stops, lineCount) {
  if (!validStops(stops)) return null;
  var ev = evaluate(stops, lineCount, 1);
  if (ev.total > 0 || !reachEye(ev.grid)) return stops.slice();
  for (var k = 1; k < 10; k++) {
    var cand = [stops[0], stops[1], (stops[2] + k) % 10];
    var e2 = evaluate(cand, lineCount, 1);
    if (e2.total === 0 && !reachEye(e2.grid)) return cand;
  }
  return stops.slice();
}

/* ---------- draw: spinId-tagged seeded sequence ---------- */
var spinCounter = 0;
function drawStops(rng, seq, lineCount) {
  if (typeof rng !== "function") return null;
  var raw = [Math.floor(rng() * 10), Math.floor(rng() * 10), Math.floor(rng() * 10)];
  raw = raw.map(function (n) { return (n >= 0 && n < 10) ? n : 0; });
  var stops = reachRemap(raw, lineCount);
  var s = (typeof seq === "number" && isFinite(seq)) ? Math.floor(seq) : ++spinCounter;
  return {
    spinId: "slotv2-" + s, stops: stops, rawStops: raw,
    remapped: stops.join(",") !== raw.join(",")
  };
}

/* ---------- gamble card (same seeded column) ---------- */
function drawGambleCard(rng) {
  if (typeof rng !== "function") return null;
  var si = Math.floor(rng() * 4), ri = Math.floor(rng() * 13);
  if (!(si >= 0 && si < 4)) si = 0;
  if (!(ri >= 0 && ri < 13)) ri = 0;
  return { s: SUITS[si], r: RANKS[ri] };
}
function gambleColor(card) { return (card && (card.s === "♥" || card.s === "♦")) ? "red" : "black"; }
function gambleResolve(win, pick, drawn) { return pick === drawn ? win * 2 : 0; }

/* ---------- slip curve (frozen from module 16) ---------- */
function decelPos(startOff, F, k) {
  var e = 1 - Math.pow(1 - k, 3);
  return startOff + (F - startOff) * e + 0.55 * Math.sin(Math.PI * k);
}

/* ---------- PAR sheet: full enumeration, every call ---------- */
function parSheet() {
  var retByLines = {}, contrib = {}, hitFreq = {}, reachRate = {}, totalRet5 = 0;
  ORDER.forEach(function (s) { contrib[s] = 0; });
  LINE_COUNTS.forEach(function (lc) {
    var ret = 0, hits = 0, reachLoss = 0;
    for (var a = 0; a < 10; a++) for (var b = 0; b < 10; b++) for (var c = 0; c < 10; c++) {
      var ev = evaluate([a, b, c], lc, 1);
      ret += ev.total;
      if (ev.total > 0) hits++;
      else if (reachEye(ev.grid)) reachLoss++;
      if (lc === 5) ev.wins.forEach(function (w) { contrib[w.sym] += w.amount; });
    }
    retByLines[lc] = ret / (1000 * lc);
    hitFreq[lc] = hits / 1000;
    reachRate[lc] = reachLoss / 1000;
    if (lc === 5) totalRet5 = ret;
  });
  ORDER.forEach(function (s) { contrib[s] = contrib[s] / (1000 * 5); });
  return {
    rtp: retByLines[5], rtpByLines: retByLines,
    lineContrib: contrib, hitFreq: hitFreq, reachRate: reachRate,
    combos: 1000, totalRetPerLine1: totalRet5 / 5
  };
}
function rtp() { return parSheet().rtp; }

global.SlotCoreV2 = {
  version: "BN-497",
  STRIPS: STRIPS.map(function (s) { return s.slice(); }),
  PAY: Object.assign({}, PAY), ORDER: ORDER.slice(),
  LINES: LINES.map(function (l) { return l.slice(); }),
  BET_TIERS: BET_TIERS.slice(), LINE_COUNTS: LINE_COUNTS.slice(),
  CONTRIB: Object.assign({}, CONTRIB), RULES: RULES,
  SUITS: SUITS.slice(), RANKS: RANKS.slice(),
  createRng: createRng, hashSeed: hashSeed,
  validStops: validStops, grid: grid, evaluate: evaluate,
  settleCentre: settleCentre, reachEye: reachEye, reachRemap: reachRemap,
  drawStops: drawStops, drawGambleCard: drawGambleCard,
  gambleColor: gambleColor, gambleResolve: gambleResolve,
  decelPos: decelPos, parSheet: parSheet, rtp: rtp
};
})(typeof window !== "undefined" ? window : globalThis);
