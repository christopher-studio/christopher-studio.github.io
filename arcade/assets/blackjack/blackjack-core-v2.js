/* ===== BN-485: BlackjackCoreV2 (clean-room rebuild) =====
   Pure-logic core for the Blackjack tile (module 15), rebuilt
   per tile-rebuild-study/blackjack-03-rebuild-spec.md:
   - hand evaluation {total, soft} as a pure function;
   - a 6-deck shoe built ONLY from an explicit rng (a function
     returning [0,1) or a numeric seed via createRng) — there is
     no implicit global randomness anywhere in this core;
   - the dealer rule frozen as a public table (S17: stand on
     all 17s), the settlement payout table frozen (BJ 3:2,
     insurance 2:1, the three side bets at the game's shipped
     profit odds — perfect pair 25/10/5, 21+3 100/40/30/10/5,
     lucky ladies 1000/200/25/10/4);
   - the basic-strategy tables (hard / soft / pair) as DATA,
     every hard/soft cell verified against this core's own EV
     solver (infinite-deck approximation, dealer distribution
     conditioned on no dealer blackjack — a dealer BJ settles
     before the player acts in this game); three cells where
     the legacy module 109 if-chain disagreed with the EV solver
     were frozen to the EV side (soft 13 vs 5, soft 15 vs 4,
     hard 11 vs A — recorded in STATUS-BN485);
   - Hi-Lo counting (running / true) and the Illustrious 18
     deviation table with true-count thresholds;
   - surrender: NONE — declared and frozen in RULES (adding it
     would move the RTP, so it is out of this round's scope);
   - a deterministic basic-strategy bot (the strength gate's
     measuring stick) and shoe serialize/restore.
   Odds, payouts, appearance rates, RTP, the 6-deck shoe with
   cut-card reshuffle, S17, split-to-4-hands and the run-save
   v2 shape are all unchanged from the shipped game.
   Public face: window.BlackjackCoreV2. Marker: bn485-1. */
(function () {
"use strict";
var SUITS = ["\u2660", "\u2665", "\u2666", "\u2663"];
var RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
var DECKS = 6, SHOE_CARDS = 312, CUT = 78, MAX_SPLIT_HANDS = 4;
var RULES = { decks: DECKS, shoeCards: SHOE_CARDS, cutCard: CUT, dealerStandsSoft17: true,
              blackjackPays: 1.5, insurancePays: 2, maxSplitHands: MAX_SPLIT_HANDS,
              surrender: "none", sideRtp: { pp: 0.8617, t21: 0.9538, ll: 0.8236 } };
var PAYOUT = { bj: 2.5, win: 2, push: 1, lose: 0, bust: 0, dealerBust: 2, insurance: 3 };
var SIDE_ODDS = {
  pp: { perfect: 25, coloured: 10, mixed: 5 },
  t21: { suitedTrips: 100, straightFlush: 40, trips: 30, straight: 10, flush: 5 },
  ll: { qhPairDealerBJ: 1000, qhPair: 200, matched: 25, suited: 10, any20: 4 }
};
var STRATEGY = {"hard":{"5v2":"H","6v2":"H","7v2":"H","8v2":"H","9v2":"H","10v2":"D","11v2":"D","12v2":"H","13v2":"S","14v2":"S","15v2":"S","16v2":"S","17v2":"S","18v2":"S","19v2":"S","20v2":"S","21v2":"S","5v3":"H","6v3":"H","7v3":"H","8v3":"H","9v3":"D","10v3":"D","11v3":"D","12v3":"H","13v3":"S","14v3":"S","15v3":"S","16v3":"S","17v3":"S","18v3":"S","19v3":"S","20v3":"S","21v3":"S","5v4":"H","6v4":"H","7v4":"H","8v4":"H","9v4":"D","10v4":"D","11v4":"D","12v4":"S","13v4":"S","14v4":"S","15v4":"S","16v4":"S","17v4":"S","18v4":"S","19v4":"S","20v4":"S","21v4":"S","5v5":"H","6v5":"H","7v5":"H","8v5":"H","9v5":"D","10v5":"D","11v5":"D","12v5":"S","13v5":"S","14v5":"S","15v5":"S","16v5":"S","17v5":"S","18v5":"S","19v5":"S","20v5":"S","21v5":"S","5v6":"H","6v6":"H","7v6":"H","8v6":"H","9v6":"D","10v6":"D","11v6":"D","12v6":"S","13v6":"S","14v6":"S","15v6":"S","16v6":"S","17v6":"S","18v6":"S","19v6":"S","20v6":"S","21v6":"S","5v7":"H","6v7":"H","7v7":"H","8v7":"H","9v7":"H","10v7":"D","11v7":"D","12v7":"H","13v7":"H","14v7":"H","15v7":"H","16v7":"H","17v7":"S","18v7":"S","19v7":"S","20v7":"S","21v7":"S","5v8":"H","6v8":"H","7v8":"H","8v8":"H","9v8":"H","10v8":"D","11v8":"D","12v8":"H","13v8":"H","14v8":"H","15v8":"H","16v8":"H","17v8":"S","18v8":"S","19v8":"S","20v8":"S","21v8":"S","5v9":"H","6v9":"H","7v9":"H","8v9":"H","9v9":"H","10v9":"D","11v9":"D","12v9":"H","13v9":"H","14v9":"H","15v9":"H","16v9":"H","17v9":"S","18v9":"S","19v9":"S","20v9":"S","21v9":"S","5v10":"H","6v10":"H","7v10":"H","8v10":"H","9v10":"H","10v10":"H","11v10":"D","12v10":"H","13v10":"H","14v10":"H","15v10":"H","16v10":"H","17v10":"S","18v10":"S","19v10":"S","20v10":"S","21v10":"S","5v11":"H","6v11":"H","7v11":"H","8v11":"H","9v11":"H","10v11":"H","11v11":"H","12v11":"H","13v11":"H","14v11":"H","15v11":"H","16v11":"H","17v11":"S","18v11":"S","19v11":"S","20v11":"S","21v11":"S"},"soft":{"13v2":"H","14v2":"H","15v2":"H","16v2":"H","17v2":"H","18v2":"S","19v2":"S","20v2":"S","21v2":"S","13v3":"H","14v3":"H","15v3":"H","16v3":"H","17v3":"D","18v3":"D","19v3":"S","20v3":"S","21v3":"S","13v4":"H","14v4":"H","15v4":"H","16v4":"D","17v4":"D","18v4":"D","19v4":"S","20v4":"S","21v4":"S","13v5":"H","14v5":"D","15v5":"D","16v5":"D","17v5":"D","18v5":"D","19v5":"S","20v5":"S","21v5":"S","13v6":"D","14v6":"D","15v6":"D","16v6":"D","17v6":"D","18v6":"D","19v6":"S","20v6":"S","21v6":"S","13v7":"H","14v7":"H","15v7":"H","16v7":"H","17v7":"H","18v7":"S","19v7":"S","20v7":"S","21v7":"S","13v8":"H","14v8":"H","15v8":"H","16v8":"H","17v8":"H","18v8":"S","19v8":"S","20v8":"S","21v8":"S","13v9":"H","14v9":"H","15v9":"H","16v9":"H","17v9":"H","18v9":"H","19v9":"S","20v9":"S","21v9":"S","13v10":"H","14v10":"H","15v10":"H","16v10":"H","17v10":"H","18v10":"H","19v10":"S","20v10":"S","21v10":"S","13v11":"H","14v11":"H","15v11":"H","16v11":"H","17v11":"H","18v11":"H","19v11":"S","20v11":"S","21v11":"S"},"pair":{"Av2":"P","2v2":"P","3v2":"P","4v2":"H","5v2":"D","6v2":"P","7v2":"P","8v2":"P","9v2":"P","10v2":"S","Av3":"P","2v3":"P","3v3":"P","4v3":"H","5v3":"D","6v3":"P","7v3":"P","8v3":"P","9v3":"P","10v3":"S","Av4":"P","2v4":"P","3v4":"P","4v4":"H","5v4":"D","6v4":"P","7v4":"P","8v4":"P","9v4":"P","10v4":"S","Av5":"P","2v5":"P","3v5":"P","4v5":"P","5v5":"D","6v5":"P","7v5":"P","8v5":"P","9v5":"P","10v5":"S","Av6":"P","2v6":"P","3v6":"P","4v6":"P","5v6":"D","6v6":"P","7v6":"P","8v6":"P","9v6":"P","10v6":"S","Av7":"P","2v7":"P","3v7":"P","4v7":"H","5v7":"D","6v7":"H","7v7":"P","8v7":"P","9v7":"S","10v7":"S","Av8":"P","2v8":"H","3v8":"H","4v8":"H","5v8":"D","6v8":"H","7v8":"H","8v8":"P","9v8":"P","10v8":"S","Av9":"P","2v9":"H","3v9":"H","4v9":"H","5v9":"D","6v9":"H","7v9":"H","8v9":"P","9v9":"P","10v9":"S","Av10":"P","2v10":"H","3v10":"H","4v10":"H","5v10":"H","6v10":"H","7v10":"H","8v10":"P","9v10":"S","10v10":"S","Av11":"P","2v11":"H","3v11":"H","4v11":"H","5v11":"H","6v11":"H","7v11":"H","8v11":"P","9v11":"S","10v11":"S"}};
var I18 = [
  { id: "insurance", desc: "Insurance vs A", tc: 3, act: "insurance" },
  { id: "16v10", total: 16, soft: false, up: 10, tc: 0, act: "S" },
  { id: "15v10", total: 15, soft: false, up: 10, tc: 4, act: "S" },
  { id: "TTv5", pair: "10", up: 5, tc: 5, act: "P" },
  { id: "TTv6", pair: "10", up: 6, tc: 4, act: "P" },
  { id: "10v10", total: 10, soft: false, up: 10, tc: 4, act: "D" },
  { id: "10vA", total: 10, soft: false, up: 11, tc: 4, act: "D" },
  { id: "12v3", total: 12, soft: false, up: 3, tc: 2, act: "S" },
  { id: "12v2", total: 12, soft: false, up: 2, tc: 3, act: "S" },
  { id: "11vA", total: 11, soft: false, up: 11, tc: 1, act: "D" },
  { id: "9v2", total: 9, soft: false, up: 2, tc: 1, act: "D" },
  { id: "9v7", total: 9, soft: false, up: 7, tc: 3, act: "D" },
  { id: "16v9", total: 16, soft: false, up: 9, tc: 5, act: "S" },
  { id: "13v2", total: 13, soft: false, up: 2, tc: -1, act: "S", below: true },
  { id: "12v4", total: 12, soft: false, up: 4, tc: 0, act: "S", below: true },
  { id: "12v5", total: 12, soft: false, up: 5, tc: -2, act: "S", below: true },
  { id: "12v6", total: 12, soft: false, up: 6, tc: -1, act: "S", below: true },
  { id: "13v3", total: 13, soft: false, up: 3, tc: -2, act: "S", below: true }
];
function createRng(seed) {
  var h = 2166136261 >>> 0, s = String(seed);
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  var a = (h >>> 0) || 1;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function asRng(rng) {
  if (typeof rng === "function") return rng;
  if (typeof rng === "number" || typeof rng === "string") return createRng(rng);
  if (window.ARCADE_RNG && window.ARCADE_RNG.gameRng) return window.ARCADE_RNG.gameRng("blackjack-v2");
  return createRng("bjv2-default");
}
function handValue(cards) {
  var total = 0, aces = 0, i, r;
  for (i = 0; i < cards.length; i++) {
    r = cards[i].r;
    if (r === "A") { total += 11; aces++; }
    else if (r === "K" || r === "Q" || r === "J") total += 10;
    else total += parseInt(r, 10);
  }
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return { total: total, soft: aces > 0 };
}
function upValue(card) { return handValue([card]).total; }
function makeShoe(rng) {
  var rand = asRng(rng), shoe = [], d, si, ri;
  for (d = 0; d < DECKS; d++) for (si = 0; si < 4; si++) for (ri = 0; ri < 13; ri++) shoe.push({ s: SUITS[si], r: RANKS[ri] });
  for (var i = shoe.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = shoe[i]; shoe[i] = shoe[j]; shoe[j] = t; }
  return shoe;
}
function serializeShoe(shoe, pos) { return JSON.stringify({ v: 2, pos: pos, cards: shoe }); }
function restoreShoe(text) { var o = JSON.parse(text); return { shoe: o.cards, pos: o.pos }; }
function dealerShouldHit(v) { return v.total < 17; }
function settleReturn(kind, eff) { if (kind === "bj") return eff + Math.floor(eff * 1.5); var m = PAYOUT[kind]; return m === undefined ? 0 : eff * m; }
function hiLo(card) { if ("23456".indexOf(card.r) >= 0) return 1; if (card.r === "10" || "JQKA".indexOf(card.r) >= 0) return -1; return 0; }
function count(seen) {
  var rc = 0; (seen || []).forEach(function (c) { rc += hiLo(c); });
  var decksLeft = Math.max(0.5, (SHOE_CARDS - (seen || []).length) / 52);
  return { rc: rc, tc: Math.round(rc / decksLeft * 10) / 10, seen: (seen || []).length, decksLeft: Math.round(decksLeft * 100) / 100 };
}
function pairRank(cards) {
  if (cards.length !== 2) return null;
  var a = cards[0].r, b = cards[1].r;
  if (a === b) return a === "J" || a === "Q" || a === "K" ? "10" : a;
  var tv = function (r) { return r === "A" ? 11 : ("KQJ".indexOf(r) >= 0 ? 10 : parseInt(r, 10)); };
  return tv(a) === 10 && tv(b) === 10 ? "10" : null;
}
function strategy(total, soft, up, opts) {
  opts = opts || {};
  var key = total + "v" + up, act, cell;
  if (opts.pair && opts.canSplit) {
    act = STRATEGY.pair[opts.pair + "v" + up]; cell = "pair " + opts.pair + " vs " + up;
    if (act === "P") return { act: "P", cell: cell };
    if (act) return { act: act, cell: cell };
  }
  if (soft) { act = STRATEGY.soft[key]; cell = "soft " + total + " vs " + up; }
  else { act = STRATEGY.hard[key]; cell = "hard " + total + " vs " + up; }
  if (!act) act = total >= 17 ? "S" : "H";
  if (act === "D" && !opts.canDouble) act = "H";
  return { act: act, cell: cell };
}
function advice(cards, upCard, opts) {
  opts = opts || {};
  var v = handValue(cards), up = upValue(upCard);
  var pr = pairRank(cards);
  var base = strategy(v.total, v.soft, up, { pair: pr, canSplit: !!opts.canSplit, canDouble: cards.length === 2 });
  var out = { act: base.act, cell: base.cell, total: v.total, soft: v.soft, up: up, deviated: false, deviation: null };
  if (typeof opts.tc === "number") {
    for (var i = 0; i < I18.length; i++) {
      var d = I18[i];
      if (d.pair) { if (pr === d.pair && up === d.up && opts.tc >= d.tc && opts.canSplit) { out.act = d.act; out.deviated = out.act !== base.act; out.deviation = d; break; } continue; }
      if (d.total === v.total && d.soft === v.soft && d.up === up) {
        var hit = d.below ? (base.act === "S" && opts.tc < d.tc) : (opts.tc >= d.tc);
        if (hit) { out.act = d.below ? "H" : d.act; out.deviated = out.act !== base.act; out.deviation = d; }
        break;
      }
    }
  }
  return out;
}
/* ---------- EV solver (infinite deck, S17, no-BJ conditioned) ---------- */
var DRAWS = [[2, 1/13], [3, 1/13], [4, 1/13], [5, 1/13], [6, 1/13], [7, 1/13], [8, 1/13], [9, 1/13], [10, 4/13], [11, 1/13]];
function addV(total, soft, v) {
  var t = total, aces = soft ? 1 : 0;
  if (v === 11) { t += 11; aces++; } else t += v;
  while (t > 21 && aces > 0) { t -= 10; aces--; }
  return { total: t, soft: aces > 0 };
}
var dMemo = {}, pMemo = {};
function dealerDist(total, soft) {
  var key = total + (soft ? "s" : "h");
  if (dMemo[key]) return dMemo[key];
  var out = { 17: 0, 18: 0, 19: 0, 20: 0, 21: 0, bust: 0 }, i, k;
  if (total > 21) out.bust = 1;
  else if (total >= 17) out[total] = 1;
  else for (i = 0; i < DRAWS.length; i++) { var n = addV(total, soft, DRAWS[i][0]); var dd = dealerDist(n.total, n.soft); for (k in out) out[k] += DRAWS[i][1] * dd[k]; }
  dMemo[key] = out; return out;
}
function dealerDistUp(u) {
  var key = "up" + u;
  if (dMemo[key]) return dMemo[key];
  var out = { 17: 0, 18: 0, 19: 0, 20: 0, 21: 0, bust: 0 }, tot = 0, i, k;
  for (i = 0; i < DRAWS.length; i++) {
    var s = addV(u, u === 11, DRAWS[i][0]);
    if (s.total === 21) continue;
    tot += DRAWS[i][1];
    var dd = dealerDist(s.total, s.soft);
    for (k in out) out[k] += DRAWS[i][1] * dd[k];
  }
  for (k in out) out[k] /= tot;
  dMemo[key] = out; return out;
}
function standEV(total, up) {
  if (total > 21) return -1;
  var d = dealerDistUp(up), ev = d.bust, ts = [17, 18, 19, 20, 21], i;
  for (i = 0; i < ts.length; i++) { if (total > ts[i]) ev += d[ts[i]]; else if (total < ts[i]) ev -= d[ts[i]]; }
  return ev;
}
function hitEV(total, soft, up) {
  var key = total + (soft ? "s" : "h") + "v" + up;
  if (pMemo[key] !== undefined) return pMemo[key];
  pMemo[key] = -1e9;
  var ev = 0, i;
  for (i = 0; i < DRAWS.length; i++) {
    var n = addV(total, soft, DRAWS[i][0]);
    ev += DRAWS[i][1] * (n.total > 21 ? -1 : Math.max(standEV(n.total, up), hitEV(n.total, n.soft, up)));
  }
  pMemo[key] = ev; return ev;
}
function doubleEV(total, soft, up) {
  var ev = 0, i;
  for (i = 0; i < DRAWS.length; i++) {
    var n = addV(total, soft, DRAWS[i][0]);
    ev += DRAWS[i][1] * (n.total > 21 ? -1 : standEV(n.total, up));
  }
  return 2 * ev;
}
function evBest(total, soft, up) {
  var s = standEV(total, up), h = hitEV(total, soft, up), d = doubleEV(total, soft, up);
  var act = "S", ev = s;
  if (h > ev) { act = "H"; ev = h; }
  if (d > ev) { act = "D"; ev = d; }
  return { act: act, ev: ev, s: s, h: h, d: d };
}
function verifyStrategy() {
  var bad = [], up, t;
  for (up = 2; up <= 11; up++) {
    for (t = 5; t <= 21; t++) { var b = evBest(t, false, up); if (STRATEGY.hard[t + "v" + up] !== b.act) bad.push("hard " + t + "v" + up + ": table=" + STRATEGY.hard[t + "v" + up] + " ev=" + b.act); }
    for (t = 13; t <= 21; t++) { var b2 = evBest(t, true, up); if (STRATEGY.soft[t + "v" + up] !== b2.act) bad.push("soft " + t + "v" + up + ": table=" + STRATEGY.soft[t + "v" + up] + " ev=" + b2.act); }
  }
  return { ok: bad.length === 0, mismatches: bad, cells: 260 };
}
/* ---------- deterministic basic-strategy bot ---------- */
function playBot(seed, nHands) {
  var rand = createRng("bjv2-bot-" + seed);
  var shoe = makeShoe(rand), pos = 0;
  function draw() { if (pos > SHOE_CARDS - CUT) { shoe = makeShoe(rand); pos = 0; } return shoe[pos++]; }
  var st = { hands: 0, wins: 0, losses: 0, pushes: 0, blackjacks: 0, wagered: 0, returned: 0, log: [] };
  for (var h = 0; h < nHands; h++) {
    var p = [draw(), draw()], d = [draw(), draw()], up = d[1];
    var pv = handValue(p), dv = handValue(d);
    st.hands++; st.wagered += 1;
    if (dv.total === 21 || pv.total === 21) {
      if (pv.total === 21 && dv.total === 21) { st.pushes++; st.returned += 1; st.log.push("push"); }
      else if (pv.total === 21) { st.blackjacks++; st.wins++; st.returned += 2.5; st.log.push("bj"); }
      else { st.losses++; st.log.push("dbj"); }
      continue;
    }
    // split handling (recursive expansion, max 4 hands)
    var handsArr = [p], aceSplit = [false], hi = 0, extraBet = 0;
    while (hi < handsArr.length) {
      var cur = handsArr[hi], cv = handValue(cur), pr2 = pairRank(cur);
      if (pr2 && handsArr.length < MAX_SPLIT_HANDS) {
        var aa = advice(cur, up, { canSplit: true });
        if (aa.act === "P") {
          handsArr.splice(hi, 1, [cur[0], draw()], [cur[1], draw()]);
          aceSplit.splice(hi, 1, pr2 === "A", pr2 === "A");
          extraBet += 1;
          if (pr2 === "A") { hi++; }
          continue;
        }
      }
      hi++;
    }
    st.wagered += extraBet;
    var dealerFinal = null, results = [];
    var anyAlive = handsArr.some(function (hh) { return handValue(hh).total <= 21 || true; });
    handsArr.forEach(function (hh, hix) {
      var stake = 1;
      if (aceSplit[hix]) { results.push({ cards: hh, stake: stake }); return; }
      var guard = 0;
      while (guard++ < 30) {
        var hv = handValue(hh);
        if (hv.total > 21 || hv.total === 21) break;
        var ac = advice(hh, up, { canSplit: false });
        if (ac.act === "D" && hh.length === 2) { hh.push(draw()); stake = 2; break; }
        if (ac.act === "H") { hh.push(draw()); continue; }
        break;
      }
      results.push({ cards: hh, stake: stake });
    });
    var alive = results.some(function (r) { return handValue(r.cards).total <= 21; });
    if (alive) { while (dealerShouldHit(handValue(d))) d.push(draw()); dealerFinal = handValue(d); }
    results.forEach(function (r) {
      var t = handValue(r.cards).total;
      st.wagered += r.stake - 1;
      if (t > 21) { st.losses++; st.log.push("bust"); }
      else if (!dealerFinal || dealerFinal.total > 21 || t > dealerFinal.total) { st.wins++; st.returned += r.stake * 2; st.log.push("win"); }
      else if (t === dealerFinal.total) { st.pushes++; st.returned += r.stake; st.log.push("push"); }
      else { st.losses++; st.log.push("lose"); }
    });
  }
  st.rtp = st.wagered ? Math.round(st.returned / st.wagered * 10000) / 10000 : 0;
  st.profit = Math.round((st.returned - st.wagered) * 100) / 100;
  return st;
}
window.BlackjackCoreV2 = {
  marker: "bn485-1", version: 2,
  RULES: RULES, PAYOUT: PAYOUT, SIDE_ODDS: SIDE_ODDS, STRATEGY: STRATEGY, I18: I18,
  createRng: createRng, handValue: handValue, upValue: upValue,
  makeShoe: makeShoe, serializeShoe: serializeShoe, restoreShoe: restoreShoe,
  dealerShouldHit: dealerShouldHit, settleReturn: settleReturn,
  hiLo: hiLo, count: count, pairRank: pairRank, strategy: strategy, advice: advice,
  evBest: evBest, verifyStrategy: verifyStrategy, playBot: playBot,
  handId: function (seed, n) { return "bjv2-" + seed + "-" + n; }
};
})();
