/* ===== BN-486: HoldemCoreV2 (clean-room rebuild) =====
   Pure-logic core for the Hold'em tiles (solo module 41 and
   multiplayer module 43), rebuilt per
   tile-rebuild-study/holdem-03-rebuild-spec.md:
   - one shared core for both shells: a seeded deck, the hand
     state machine's legal-action / decision-validation rules,
     side-pot construction and pot award (odd chips to the
     first winner clockwise from the button, exactly the
     legacy awardPots ordering), all as pure functions over
     plain seat data;
   - the 169 starting-hand classes (13 pairs + 78 suited + 78
     offsuit) as frozen TABLE DATA: each class's strength was
     measured offline as its Monte Carlo equity against one
     random opponent (6,000 seeded trials per class through
     the BN-484 evaluator, bn486-work/gen169.js) and linearly
     frozen onto 0..1; the legacy Chen-style formula stays in
     the shells as the fallback;
   - equity estimation on explicit seeded rng only (a
     function, a seed, or a deterministic hash of the spot) —
     no implicit global randomness anywhere in this core;
     trial counts are the frozen public table ITERS, copied
     from module 41's DIFFS (easy 150 / normal 350 / hard 800);
   - the showdown evaluator is the BN-484 frozen score format
     (cat << 20 | five tiebreak nibbles), re-implemented here
     so the core stands alone in its delayed bundle;
   - a deterministic six-seat bot match (duplicate-deal
     capable: the same seed replays the identical deal and
     action sequence) as the strength gate's measuring stick.
   The host authority, the ledger and the networking of
   module 43 stay in the shell; this core is pure logic only.
   Blinds (5/10), buy-in / cash-out economics, BN-347 stack
   preservation, BN-426 lab displays, odds, payouts and RTP
   are all unchanged. Public face: window.HoldemCoreV2.
   Marker: bn486-1. Game ids: hdv2-*. */
(function (global) {
"use strict";
var SB = 5, BB = 10, SEATS = 6;
var RULES = { sb: SB, bb: BB, seats: SEATS, aiStack: 1000, buyIns: [200, 500, 1000] };
var ITERS = { easy: 150, normal: 350, hard: 800 };
var DIFFS = { easy: { noise: 0.13, iters: 150 }, normal: { noise: 0.07, iters: 350 }, hard: { noise: 0.025, iters: 800 } };
var RANK_CH = "23456789TJQKA", SUIT_CH = ["s", "h", "d", "c"];
function hashSeed(a, b) {
  var h = 0x811c9dc5 ^ 0, s = String(a) + "::" + String(b), i;
  for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 16; h = Math.imul(h, 0x21f0aaad); h ^= h >>> 15; h = Math.imul(h, 0x735a2d97); h ^= h >>> 15;
  return h >>> 0;
}
function createRng(seed) {
  var a = (typeof seed === "number" && isFinite(seed)) ? seed >>> 0 : hashSeed(seed, "hdv2");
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
function asRng(rng, salt) {
  if (typeof rng === "function") return rng;
  if (typeof rng === "number" || typeof rng === "string") return createRng(rng);
  return createRng(hashSeed("hdv2-spot", salt || "x"));
}
function cardStr(c) { return RANK_CH[c >> 2] + SUIT_CH[c & 3]; }
function parseCard(str) { return RANK_CH.indexOf(str[0]) * 4 + SUIT_CH.indexOf(str[1]); }
function newDeck(rng) {
  var rand = asRng(rng, "deck");
  var d = [], i;
  for (i = 0; i < 52; i++) d.push(i);
  for (var j = d.length - 1; j > 0; j--) { var k = Math.floor(rand() * (j + 1)); var t = d[j]; d[j] = d[k]; d[k] = t; }
  return d;
}
/* ---------- evaluator (BN-484 frozen score format) ---------- */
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
    var hi2 = Math.max(groups[0][1], groups[1][1]), lo2 = Math.min(groups[0][1], groups[1][1]);
    return pack(2, [hi2 + 2, lo2 + 2].concat(kickers([hi2, lo2], 1)));
  }
  if (groups[0][0] === 2) return pack(1, [groups[0][1] + 2].concat(kickers([groups[0][1]], 3)));
  return pack(0, kickers([], 5));
}
/* ---------- 169-class preflop table (frozen measured data) ---------- */
var EQ169 = {"22":0.5023,"33":0.5347,"44":0.5811,"55":0.596,"66":0.6228,"77":0.6669,"88":0.6824,"99":0.7242,"32s":0.3601,"32o":0.318,"42s":0.3679,"42o":0.3341,"43s":0.3801,"43o":0.3477,"52s":0.3787,"52o":0.3373,"53s":0.3974,"53o":0.3749,"54s":0.4138,"54o":0.3815,"62s":0.3784,"62o":0.3419,"63s":0.4031,"63o":0.3646,"64s":0.4088,"64o":0.3784,"65s":0.4348,"65o":0.3912,"72s":0.3825,"72o":0.352,"73s":0.3939,"73o":0.3845,"74s":0.4178,"74o":0.3785,"75s":0.4296,"75o":0.4035,"76s":0.4655,"76o":0.427,"82s":0.3988,"82o":0.3598,"83s":0.4018,"83o":0.3637,"84s":0.4329,"84o":0.3824,"85s":0.4478,"85o":0.4203,"86s":0.4663,"86o":0.4478,"87s":0.474,"87o":0.4585,"92s":0.4252,"92o":0.3925,"93s":0.4243,"93o":0.3992,"94s":0.4436,"94o":0.4068,"95s":0.4566,"95o":0.4315,"96s":0.4653,"96o":0.45,"97s":0.4903,"97o":0.4569,"98s":0.5137,"98o":0.4843,"T2s":0.4469,"T2o":0.41,"T3s":0.458,"T3o":0.4234,"T4s":0.462,"T4o":0.4413,"T5s":0.4911,"T5o":0.451,"T6s":0.4893,"T6o":0.4517,"T7s":0.5058,"T7o":0.4834,"T8s":0.5124,"T8o":0.4935,"T9s":0.5438,"T9o":0.5188,"TT":0.7483,"J2s":0.471,"J2o":0.4481,"J3s":0.479,"J3o":0.4477,"J4s":0.4937,"J4o":0.4635,"J5s":0.4889,"J5o":0.4588,"J6s":0.5128,"J6o":0.4811,"J7s":0.5236,"J7o":0.4963,"J8s":0.5337,"J8o":0.5105,"J9s":0.5514,"J9o":0.5205,"JTs":0.5794,"JTo":0.5499,"JJ":0.7792,"Q2s":0.4992,"Q2o":0.4762,"Q3s":0.5013,"Q3o":0.4798,"Q4s":0.5125,"Q4o":0.4992,"Q5s":0.5344,"Q5o":0.4928,"Q6s":0.5273,"Q6o":0.5123,"Q7s":0.5409,"Q7o":0.5297,"Q8s":0.5574,"Q8o":0.5265,"Q9s":0.5842,"Q9o":0.5451,"QTs":0.5992,"QTo":0.5704,"QJs":0.604,"QJo":0.5815,"QQ":0.7897,"K2s":0.5362,"K2o":0.5012,"K3s":0.5467,"K3o":0.5176,"K4s":0.5441,"K4o":0.5113,"K5s":0.5618,"K5o":0.5336,"K6s":0.573,"K6o":0.5442,"K7s":0.5712,"K7o":0.5645,"K8s":0.5896,"K8o":0.5643,"K9s":0.6029,"K9o":0.5757,"KTs":0.6166,"KTo":0.588,"KJs":0.6287,"KJo":0.5936,"KQs":0.6384,"KQo":0.6081,"KK":0.8275,"A2s":0.5625,"A2o":0.5414,"A3s":0.5852,"A3o":0.5584,"A4s":0.591,"A4o":0.5691,"A5s":0.5933,"A5o":0.5805,"A6s":0.5963,"A6o":0.5738,"A7s":0.6182,"A7o":0.5861,"A8s":0.6232,"A8o":0.6058,"A9s":0.6143,"A9o":0.6161,"ATs":0.6526,"ATo":0.6227,"AJs":0.6509,"AJo":0.6324,"AQs":0.6747,"AQo":0.6388,"AKs":0.6638,"AKo":0.6653,"AA":0.8531};
var STR169 = {"22":0.343,"33":0.404,"44":0.491,"55":0.519,"66":0.569,"77":0.652,"88":0.681,"99":0.76,"32s":0.075,"32o":0,"42s":0.09,"42o":0.026,"43s":0.113,"43o":0.052,"52s":0.11,"52o":0.033,"53s":0.146,"53o":0.103,"54s":0.176,"54o":0.116,"62s":0.11,"62o":0.041,"63s":0.156,"63o":0.084,"64s":0.167,"64o":0.11,"65s":0.216,"65o":0.134,"72s":0.117,"72o":0.06,"73s":0.139,"73o":0.121,"74s":0.184,"74o":0.11,"75s":0.206,"75o":0.157,"76s":0.273,"76o":0.201,"82s":0.148,"82o":0.075,"83s":0.154,"83o":0.082,"84s":0.212,"84o":0.117,"85s":0.24,"85o":0.189,"86s":0.275,"86o":0.24,"87s":0.289,"87o":0.26,"92s":0.198,"92o":0.136,"93s":0.196,"93o":0.149,"94s":0.232,"94o":0.163,"95s":0.257,"95o":0.21,"96s":0.273,"96o":0.244,"97s":0.32,"97o":0.257,"98s":0.364,"98o":0.309,"T2s":0.239,"T2o":0.169,"T3s":0.259,"T3o":0.194,"T4s":0.267,"T4o":0.228,"T5s":0.322,"T5o":0.246,"T6s":0.318,"T6o":0.247,"T7s":0.349,"T7o":0.307,"T8s":0.362,"T8o":0.326,"T9s":0.421,"T9o":0.374,"TT":0.805,"J2s":0.284,"J2o":0.241,"J3s":0.299,"J3o":0.24,"J4s":0.326,"J4o":0.27,"J5s":0.318,"J5o":0.261,"J6s":0.362,"J6o":0.303,"J7s":0.383,"J7o":0.331,"J8s":0.402,"J8o":0.358,"J9s":0.435,"J9o":0.377,"JTs":0.488,"JTo":0.432,"JJ":0.863,"Q2s":0.337,"Q2o":0.294,"Q3s":0.341,"Q3o":0.3,"Q4s":0.362,"Q4o":0.337,"Q5s":0.403,"Q5o":0.325,"Q6s":0.39,"Q6o":0.362,"Q7s":0.415,"Q7o":0.394,"Q8s":0.446,"Q8o":0.388,"Q9s":0.497,"Q9o":0.423,"QTs":0.525,"QTo":0.471,"QJs":0.534,"QJo":0.492,"QQ":0.883,"K2s":0.406,"K2o":0.341,"K3s":0.426,"K3o":0.371,"K4s":0.421,"K4o":0.359,"K5s":0.454,"K5o":0.401,"K6s":0.476,"K6o":0.421,"K7s":0.472,"K7o":0.46,"K8s":0.507,"K8o":0.459,"K9s":0.532,"K9o":0.481,"KTs":0.557,"KTo":0.504,"KJs":0.58,"KJo":0.514,"KQs":0.599,"KQo":0.542,"KK":0.954,"A2s":0.456,"A2o":0.416,"A3s":0.498,"A3o":0.448,"A4s":0.509,"A4o":0.468,"A5s":0.514,"A5o":0.49,"A6s":0.519,"A6o":0.477,"A7s":0.56,"A7o":0.5,"A8s":0.57,"A8o":0.537,"A9s":0.553,"A9o":0.557,"ATs":0.625,"ATo":0.569,"AJs":0.622,"AJo":0.587,"AQs":0.667,"AQo":0.599,"AKs":0.646,"AKo":0.649,"AA":1};
function classOf(hole) {
  var r1 = hole[0] >> 2, r2 = hole[1] >> 2;
  var hi = Math.max(r1, r2), lo = Math.min(r1, r2);
  var suited = (hole[0] & 3) === (hole[1] & 3);
  var key = hi === lo ? RANK_CH[hi] + RANK_CH[lo] : RANK_CH[hi] + RANK_CH[lo] + (suited ? "s" : "o");
  return { key: key, hi: hi, lo: lo, pair: hi === lo, suited: suited && hi !== lo };
}
function preflopStrength(hole) {
  var v = STR169[classOf(hole).key];
  return typeof v === "number" ? v : 0;
}
function preflopEq(hole) {
  var v = EQ169[classOf(hole).key];
  return typeof v === "number" ? v : 0;
}
/* ---------- seeded equity ---------- */
function equityMC(hole, board, opponents, iterations, rng) {
  var rand = asRng(rng, hole.join(",") + "|" + board.join(","));
  var known = {};
  hole.concat(board).forEach(function (c) { known[c] = 1; });
  var rest = [], i;
  for (i = 0; i < 52; i++) if (!known[i]) rest.push(i);
  var need = opponents * 2 + (5 - board.length);
  if (rest.length < need) return 0;
  var iters = iterations || ITERS.normal, share = 0, t;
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
function aiEquity(seat, view, rng, diffKey) {
  var D = DIFFS[diffKey] || DIFFS.normal;
  var skill = seat.pers && typeof seat.pers.skill === "number" ? seat.pers.skill : 1;
  var eq;
  if (view.board.length === 0) eq = 0.18 + preflopStrength(seat.hole) * 0.75;
  else eq = equityMC(seat.hole, view.board, view.liveCount - 1, Math.round(D.iters * skill) || 60, rng);
  var noise = (rng() + rng() + rng() - 1.5) / 1.5 * D.noise * (1.2 - skill * 0.7);
  return Math.max(0.01, Math.min(0.99, eq + noise));
}
/* The core's raw recommendation: the legacy decision tree with
   a neutral personality (agg .55 / bluff .08 / widen 0). The
   shells keep their own personality layer on top. */
function aiRecommend(seat, view, rng) {
  var pers = { agg: 0.55, bluff: 0.08, widen: 0 };
  var eq = view.board.length === 0 ? 0.18 + preflopStrength(seat.hole) * 0.75
    : equityMC(seat.hole, view.board, view.liveCount - 1, ITERS.normal, rng);
  var toCall = view.currentBet - seat.bet;
  var potOdds = toCall > 0 ? toCall / (view.pot + toCall) : 0;
  var stack = seat.stack, maxTo = seat.bet + stack;
  function raiseTo(target) {
    target = Math.min(maxTo, Math.max(target, view.minRaiseTo));
    if (target <= view.currentBet) target = Math.min(maxTo, view.currentBet + BB);
    return { type: target >= maxTo ? "allin" : "raise", to: target, eq: eq, potOdds: potOdds, isBluff: eq < 0.35 };
  }
  if (toCall === 0) {
    if (eq > 0.62 && rng() < pers.agg + 0.25) return raiseTo(seat.bet + Math.max(BB, Math.round(view.pot * 0.6)));
    if (eq > 0.5 && rng() < pers.agg) return raiseTo(seat.bet + Math.max(BB, Math.round(view.pot * 0.5)));
    if (rng() < pers.bluff * (view.street === "preflop" ? 0.7 : 1)) return raiseTo(seat.bet + Math.max(BB, Math.round(view.pot * 0.55)));
    return { type: "check", to: seat.bet, eq: eq, potOdds: 0, isBluff: false };
  }
  if (stack <= toCall) {
    return eq - pers.widen * 0.5 > potOdds
      ? { type: "allin", to: maxTo, eq: eq, potOdds: potOdds, isBluff: false }
      : { type: "fold", to: seat.bet, eq: eq, potOdds: potOdds, isBluff: false };
  }
  if (eq > 0.74 && rng() < pers.agg) return raiseTo(view.currentBet + Math.max(view.minRaiseSize || BB, Math.round(view.pot * 0.85)));
  if (eq - pers.widen > potOdds) return { type: "call", to: view.currentBet, eq: eq, potOdds: potOdds, isBluff: false };
  if (rng() < pers.bluff * 0.45 && stack > view.currentBet * 3) return raiseTo(view.currentBet + Math.max(view.minRaiseSize || BB, Math.round(view.pot * 0.7)));
  return { type: "fold", to: seat.bet, eq: eq, potOdds: potOdds, isBluff: false };
}
/* ---------- pots (pure; seats are plain {totalBet, folded, hole}) ---------- */
function buildPots(seats) {
  var levels = [];
  seats.forEach(function (s) { if (s.totalBet > 0 && levels.indexOf(s.totalBet) < 0) levels.push(s.totalBet); });
  levels.sort(function (a, b) { return a - b; });
  var pots = [], prev = 0;
  levels.forEach(function (lv) {
    var amt = 0;
    seats.forEach(function (s) { amt += Math.max(0, Math.min(s.totalBet, lv) - prev); });
    var eligible = [];
    seats.forEach(function (s, i) { if (!s.folded && s.totalBet >= lv) eligible.push(i); });
    if (amt > 0) pots.push({ amount: amt, eligible: eligible });
    prev = lv;
  });
  return pots;
}
function awardShares(pots, seats, board, button, byFold) {
  var n = seats.length, out = [];
  pots.forEach(function (pot, pi) {
    var winners;
    if (byFold || pot.eligible.length === 1) winners = pot.eligible.slice();
    else {
      var best = -1;
      pot.eligible.forEach(function (i) { var sc = evaluate(seats[i].hole.concat(board)); if (sc > best) best = sc; });
      winners = pot.eligible.filter(function (i) { return evaluate(seats[i].hole.concat(board)) === best; });
    }
    var share = Math.floor(pot.amount / winners.length);
    var odd = pot.amount - share * winners.length;
    var ordered = winners.slice().sort(function (a, b) { return ((a - button + n) % n) - ((b - button + n) % n); });
    ordered.forEach(function (idx, k) { out.push({ pot: pi, idx: idx, amount: share + (k < odd ? 1 : 0) }); });
  });
  return out;
}
/* ---------- legal actions / decision validation (pure) ---------- */
function legalActions(st, i) {
  var s = st.seats[i];
  var toCall = st.currentBet - s.bet;
  var liveOpp = st.seats.filter(function (x, j) { return j !== i && !x.folded; });
  var someoneCanRespond = liveOpp.some(function (x) { return !x.allin; });
  return {
    toCall: toCall, canCheck: toCall === 0, canCall: toCall > 0,
    canRaise: s.stack > toCall && someoneCanRespond,
    minRaiseTo: st.currentBet + st.minRaiseSize, maxTo: s.bet + s.stack,
    noReopen: !!(s.hasActed && s.actedSeq === st.fullRaiseSeq && toCall > 0)
  };
}
function validateDecision(st, i, dec) {
  var s = st.seats[i];
  var legal = legalActions(st, i);
  var maxTo = s.bet + s.stack;
  if (!dec || dec.type === "fold") return { type: "fold" };
  if (dec.type === "check") return legal.toCall === 0 ? { type: "check" } : { type: "call" };
  if (dec.type === "call") return { type: "call" };
  if (!legal.canRaise || legal.noReopen) return { type: "call" };
  var to = Math.max(st.currentBet + st.minRaiseSize, Math.min(maxTo, +dec.to || 0));
  return { type: to >= maxTo ? "allin" : "raise", to: to };
}
/* ---------- deterministic bot match (strength gate) ---------- */
var BOT_PERS = [
  { agg: 0.55, bluff: 0.08, widen: 0, skill: 0.9 },
  { agg: 0.75, bluff: 0.10, widen: 0.03, skill: 0.8 },
  { agg: 0.25, bluff: 0.05, widen: -0.10, skill: 0.45 },
  { agg: 0.30, bluff: 0.04, widen: 0.05, skill: 0.6 },
  { agg: 0.85, bluff: 0.22, widen: -0.02, skill: 0.65 },
  { agg: 0.65, bluff: 0.13, widen: 0.0, skill: 1.0 }
];
function botDecide(seat, view, rng) {
  var pers = seat.pers;
  var eq = aiEquity(seat, view, rng, "normal");
  var toCall = view.currentBet - seat.bet;
  var potOdds = toCall > 0 ? toCall / (view.pot + toCall) : 0;
  var stack = seat.stack, maxTo = seat.bet + stack;
  function raiseTo(target) {
    target = Math.min(maxTo, Math.max(target, view.minRaiseTo));
    if (target <= view.currentBet) target = Math.min(maxTo, view.currentBet + BB);
    return { type: target >= maxTo ? "allin" : "raise", to: target, eq: eq, potOdds: potOdds, isBluff: eq < 0.35 };
  }
  if (toCall === 0) {
    if (eq > 0.62 && rng() < pers.agg + 0.25) return raiseTo(seat.bet + Math.max(BB, Math.round(view.pot * 0.6)));
    if (eq > 0.5 && rng() < pers.agg) return raiseTo(seat.bet + Math.max(BB, Math.round(view.pot * 0.5)));
    if (rng() < pers.bluff * (view.street === "preflop" ? 0.7 : 1)) return raiseTo(seat.bet + Math.max(BB, Math.round(view.pot * 0.55)));
    return { type: "check", to: seat.bet, eq: eq, potOdds: 0, isBluff: false };
  }
  if (stack <= toCall) {
    return eq - pers.widen * 0.5 > potOdds
      ? { type: "allin", to: maxTo, eq: eq, potOdds: potOdds, isBluff: false }
      : { type: "fold", to: seat.bet, eq: eq, potOdds: potOdds, isBluff: false };
  }
  if (eq > 0.74 && rng() < pers.agg) return raiseTo(view.currentBet + Math.max(view.minRaiseSize || BB, Math.round(view.pot * 0.85)));
  if (eq - pers.widen > potOdds) return { type: "call", to: view.currentBet, eq: eq, potOdds: potOdds, isBluff: false };
  if (rng() < pers.bluff * 0.45 && stack > view.currentBet * 3) return raiseTo(view.currentBet + Math.max(view.minRaiseSize || BB, Math.round(view.pot * 0.7)));
  return { type: "fold", to: seat.bet, eq: eq, potOdds: potOdds, isBluff: false };
}
function simulate(seed, hands) {
  var rng = createRng("hdv2-sim-" + seed);
  var seats = [];
  for (var i = 0; i < SEATS; i++) seats.push({ hole: [], stack: 1000, bet: 0, totalBet: 0, folded: true, allin: false, hasActed: false, actedSeq: -1, pers: BOT_PERS[i] });
  var addedBy = [0, 0, 0, 0, 0, 0], winsBy = [0, 0, 0, 0, 0, 0];
  var added = 0, showdowns = 0, completed = 0, button = SEATS - 1;
  function seatAt(off) { return seats[(button + off) % SEATS]; }
  function commit(s, amt) { amt = Math.min(amt, s.stack); s.stack -= amt; s.bet += amt; s.totalBet += amt; if (s.stack === 0) s.allin = true; return amt; }
  function potTotal() { var t = 0; seats.forEach(function (s) { t += s.totalBet; }); return t; }
  function live() { return seats.filter(function (s) { return !s.folded; }); }
  for (var h = 0; h < hands; h++) {
    seats.forEach(function (s, si) { if (s.stack < BB) { var add = 1000 - s.stack; s.stack = 1000; added += add; addedBy[si] += add; } });
    button = (button + 1) % SEATS;
    seats.forEach(function (s) { s.hole = []; s.folded = s.stack <= 0; s.allin = false; s.bet = 0; s.totalBet = 0; s.hasActed = false; s.actedSeq = -1; });
    var deck = newDeck(rng), ptr = 0, board = [];
    var order = [1, 2, 3, 4, 5, 0];
    for (var pass = 0; pass < 2; pass++) order.forEach(function (off) { seatAt(off).hole.push(deck[ptr++]); });
    var st = { seats: seats, currentBet: 0, minRaiseSize: BB, fullRaiseSeq: 0 };
    commit(seatAt(1), Math.min(SB, seatAt(1).stack));
    commit(seatAt(2), Math.min(BB, seatAt(2).stack));
    st.currentBet = Math.max(seatAt(1).bet, seatAt(2).bet);
    var streets = ["preflop", "flop", "turn", "river"], done = false;
    for (var si2 = 0; si2 < 4 && !done; si2++) {
      var street = streets[si2];
      if (si2 > 0) {
        seats.forEach(function (s) { s.bet = 0; s.hasActed = false; s.actedSeq = -1; });
        st.currentBet = 0; st.minRaiseSize = BB; st.fullRaiseSeq = 0;
        ptr++;
        if (street === "flop") { board = [deck[ptr++], deck[ptr++], deck[ptr++]]; }
        else board.push(deck[ptr++]);
      }
      var from = button + (street === "preflop" ? 3 : 1), guard = 0;
      while (guard++ < 600) {
        var lv = live();
        if (lv.length <= 1) break;
        if (lv.every(function (s) { return s.allin; })) break;
        var actor = null;
        for (var step = 0; step < SEATS; step++) {
          var cand = seats[(from + step) % SEATS];
          if (!cand.folded && !cand.allin && (cand.bet < st.currentBet || !cand.hasActed || cand.actedSeq < st.fullRaiseSeq)) { actor = cand; break; }
        }
        if (!actor) break;
        var view = { street: street, board: board.slice(), pot: potTotal(), currentBet: st.currentBet, minRaiseSize: st.minRaiseSize, minRaiseTo: st.currentBet + st.minRaiseSize, liveCount: lv.length, position: 0 };
        var dec = validateDecision(st, seats.indexOf(actor), botDecide(actor, view, rng));
        var prevBet = st.currentBet;
        actor.hasActed = true; actor.actedSeq = st.fullRaiseSeq;
        if (dec.type === "fold") actor.folded = true;
        else if (dec.type === "check") {}
        else if (dec.type === "call") commit(actor, Math.min(st.currentBet - actor.bet, actor.stack));
        else {
          var to = Math.min(dec.to, actor.bet + actor.stack);
          var raiseSize = to - prevBet;
          commit(actor, to - actor.bet);
          if (to > prevBet) { st.currentBet = to; if (raiseSize >= st.minRaiseSize) { st.minRaiseSize = raiseSize; st.fullRaiseSeq++; actor.actedSeq = st.fullRaiseSeq; } }
        }
        from = seats.indexOf(actor) + 1;
      }
      var lv2 = live();
      if (lv2.length <= 1) { done = true; break; }
      if (street === "river") { done = true; break; }
      var canBet = lv2.filter(function (s) { return !s.allin; }).length >= 2;
      if (!canBet) {
        while (board.length < 5) { ptr++; board.push(deck[ptr++]); }
        done = true; break;
      }
    }
    var lvF = live();
    var byFold = lvF.length === 1;
    if (!byFold) showdowns++;
    var shares = awardShares(buildPots(seats), seats, board, button, byFold);
    shares.forEach(function (sh) { seats[sh.idx].stack += sh.amount; if (sh.amount > 0) winsBy[sh.idx]++; });
    completed++;
  }
  var finalTotal = 0, netBy = [];
  seats.forEach(function (s, si3) { finalTotal += s.stack; netBy.push(s.stack - 1000 - addedBy[si3]); });
  return { seed: seed, hands: completed, showdowns: showdowns, added: added, finalTotal: finalTotal, netBySeat: netBy, winsBySeat: winsBy };
}
function gameId(seed, n) { return "hdv2-" + hashSeed(seed, "game").toString(36) + "-" + (n | 0); }
global.HoldemCoreV2 = {
  version: 2, marker: "bn486-1",
  RULES: RULES, ITERS: ITERS, DIFFS: DIFFS, SB: SB, BB: BB,
  EQ169: EQ169, STR169: STR169,
  createRng: createRng, hashSeed: hashSeed, gameId: gameId,
  cardStr: cardStr, parseCard: parseCard, newDeck: newDeck,
  evaluate: evaluate,
  classOf: classOf, preflopStrength: preflopStrength, preflopEq: preflopEq,
  equityMC: equityMC, aiEquity: aiEquity, aiRecommend: aiRecommend,
  buildPots: buildPots, awardShares: awardShares,
  legalActions: legalActions, validateDecision: validateDecision,
  simulate: simulate
};
})(typeof window !== "undefined" ? window : globalThis);
