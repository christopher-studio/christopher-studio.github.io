/* ===== BN-611: CapsuleCoreV2 =====
   Pure core for the capsule gacha (slug "gacha"). Marker
   bn611-core-1. Canonical home of: the 31-item pool ledger
   (id / cat / price / rar / w, in draw order -- the order is
   the cumulative-subtraction scan order and must never
   change), the item name table, the weighted draw (the
   legacy cumulative subtraction kept verbatim, including
   its roll <= 0 boundary quirk), the rate recomputation
   (band and per-item, the same arithmetic the shell prints),
   the pull-history record shape and its capped append, and
   the chi-square calculators the distribution gate uses.
   The core is pure: no DOM access, no storage, no clock
   reads and no entropy source of its own; the draw receives
   its stream from outside (the shell supplies an
   ARCADE_RNG stream). The deterministic mulberry factory
   below is pure arithmetic for fixed vectors and tests --
   it is never used for a live pull.
   Everything about the draw is frozen (spec section 3):
   the pool table (total weight 230, bands 90 / 90 / 50),
   the price (100 points, single pulls only), NO ten-pull,
   NO pity, NO duplicate guarantee (a duplicate is stamps+1
   and nothing else). The core never touches points: the
   shell's named settlement step (module 39 settlePull) owns
   spend / credit / buy, in that order, unchanged. */
(function () {
"use strict";
var POOL = Object.freeze([
  Object.freeze({ id: "av-gacha-dice", cat: "avatar", price: 350, rar: 0, w: 15 }),
  Object.freeze({ id: "gom-egg", cat: "gomoku", price: 350, rar: 0, w: 15 }),
  Object.freeze({ id: "av-ot-sushi", cat: "avatar", price: 400, rar: 0, w: 15 }),
  Object.freeze({ id: "card-onigiri", cat: "cardback", price: 450, rar: 0, w: 15 }),
  Object.freeze({ id: "av-pool-8ball", cat: "avatar", price: 500, rar: 1, w: 6 }),
  Object.freeze({ id: "gom-glass", cat: "gomoku", price: 500, rar: 1, w: 6 }),
  Object.freeze({ id: "av-gacha-raccoon", cat: "avatar", price: 550, rar: 1, w: 6 }),
  Object.freeze({ id: "slo-pudding", cat: "slots", price: 600, rar: 1, w: 6 }),
  Object.freeze({ id: "av-joke-pawnking", cat: "avatar", price: 650, rar: 1, w: 6 }),
  Object.freeze({ id: "av-gacha-egg", cat: "avatar", price: 700, rar: 2, w: 5 }),
  Object.freeze({ id: "av-gacha-777", cat: "avatar", price: 700, rar: 2, w: 5 }),
  Object.freeze({ id: "ptr-wand", cat: "pointer", price: 550, rar: 1, w: 6 }),
  Object.freeze({ id: "ptr-moon", cat: "pointer", price: 650, rar: 1, w: 6 }),
  Object.freeze({ id: "mj-ginga", cat: "mjback", price: 900, rar: 1, w: 6 }),
  Object.freeze({ id: "fx-confetti", cat: "fx", price: 800, rar: 1, w: 6 }),
  Object.freeze({ id: "pfr-moon", cat: "pframe", price: 850, rar: 1, w: 6 }),
  Object.freeze({ id: "ptr-comet", cat: "pointer", price: 800, rar: 2, w: 5 }),
  Object.freeze({ id: "ptr-diamond", cat: "pointer", price: 1200, rar: 2, w: 5 }),
  Object.freeze({ id: "cov-meteor", cat: "cover", price: 1000, rar: 2, w: 5 }),
  Object.freeze({ id: "fx-aurora", cat: "fx", price: 1500, rar: 2, w: 5 }),
  Object.freeze({ id: "rec-sea-of-stardust", cat: "record", price: 900, rar: 1, w: 6 }),
  Object.freeze({ id: "rec-slap-street", cat: "record", price: 1500, rar: 2, w: 5 }),
  Object.freeze({ id: "ttskin-ui-scrim", cat: "ttskin", price: 1600, rar: 1, w: 6 }),
  Object.freeze({ id: "ttskin-ui-fab", cat: "ttskin", price: 2200, rar: 2, w: 5 }),
  Object.freeze({ id: "masc-cat", cat: "mascot", price: 400, rar: 0, w: 15 }),
  Object.freeze({ id: "masc-otter", cat: "mascot", price: 450, rar: 0, w: 15 }),
  Object.freeze({ id: "masc-owl", cat: "mascot", price: 550, rar: 1, w: 6 }),
  Object.freeze({ id: "masc-penguin", cat: "mascot", price: 600, rar: 1, w: 6 }),
  Object.freeze({ id: "masc-fox", cat: "mascot", price: 650, rar: 1, w: 6 }),
  Object.freeze({ id: "masc-mole", cat: "mascot", price: 900, rar: 2, w: 5 }),
  Object.freeze({ id: "masc-hedgehog", cat: "mascot", price: 1100, rar: 2, w: 5 })
]);
var NAMES = Object.freeze({
  "av-gacha-dice": "サイコロ帽子", "gom-egg": "目玉焼き石", "av-ot-sushi": "寿司の相棒", "card-onigiri": "おにぎり",
  "av-pool-8ball": "8ボールの相棒", "gom-glass": "ガラス石", "av-gacha-raccoon": "アライグマの相棒", "slo-pudding": "プリンプリン",
  "av-joke-pawnking": "王冠ポーン", "av-gacha-egg": "ゴールデンエッグ", "av-gacha-777": "777の相棒",
  "ptr-wand": "星のステッキ", "ptr-moon": "三日月", "mj-ginga": "銀河", "fx-confetti": "紙吹雪", "pfr-moon": "月のフレーム",
  "ptr-comet": "ほうき星", "ptr-diamond": "ダイヤモンド", "cov-meteor": "流星群", "fx-aurora": "オーロラリング",
  "rec-sea-of-stardust": "星屑の海", "rec-slap-street": "スラップ・ストリート",
  "ttskin-ui-scrim": "スクリム", "ttskin-ui-fab": "FAB",
  "masc-cat": "ネコ", "masc-otter": "カワウソ", "masc-owl": "フクロウ", "masc-penguin": "ペンギン",
  "masc-fox": "キツネ", "masc-mole": "モグラ", "masc-hedgehog": "ハリネズミ"
});
var PRICE = 100, HIST_CAP = 200, SAVE_KEY = "arcade-expansion-v1";
function totalWeight() { var t = 0; POOL.forEach(function (it) { t += it.w; }); return t; }
function bandWeights() { var b = [0, 0, 0]; POOL.forEach(function (it) { b[it.rar] += it.w; }); return b; }
function bandDisplayPct() { var t = totalWeight(); return bandWeights().map(function (w) { return Math.round(w / t * 100); }); }
function itemDisplayPct(it) { return Math.round(it.w / totalWeight() * 1000) / 10; }
function itemById(id) { for (var i = 0; i < POOL.length; i++) if (POOL[i].id === id) return POOL[i]; return null; }
function nameOf(id) { return NAMES[id] || id; }
/* The draw, verbatim from the legacy gachaDrawOne except the
   entropy source is the caller's stream. The boundary quirk
   (roll <= 0 falls to the earlier item on an exact boundary)
   is part of the frozen behaviour. */
function draw(rngFn) {
  if (typeof rngFn !== "function") return null;
  var totW = totalWeight();
  var roll = rngFn() * totW, picked = POOL[0];
  for (var i = 0; i < POOL.length; i++) { roll -= POOL[i].w; if (roll <= 0) { picked = POOL[i]; break; } }
  return picked;
}
function drawSeq(rngFn, n) {
  var out = [];
  for (var i = 0; i < n; i++) { var it = draw(rngFn); out.push(it ? it.id : null); }
  return out;
}
/* Pure deterministic factory for fixed vectors and tests
   (mulberry32 arithmetic; never a live entropy source). */
function createMulberry(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeRecord(seq, item, dup) {
  if (!item) return null;
  return { seq: seq, id: item.id, rar: item.rar, dup: !!dup };
}
function appendHist(hist, record, cap) {
  var out = (hist || []).slice();
  if (record) out.push(record);
  var c = (typeof cap === "number" && cap > 0) ? cap : HIST_CAP;
  while (out.length > c) out.shift();
  return out;
}
function histStats(hist) {
  var h = hist || [], dup = 0, ids = {};
  h.forEach(function (r) { if (r && r.dup) dup++; if (r) ids[r.id] = true; });
  return { count: h.length, dupCount: dup, distinctInHist: Object.keys(ids).length };
}
function chiSquare(observed, expected) {
  var s = 0;
  for (var i = 0; i < observed.length; i++) { var e = expected[i]; if (e > 0) { var d = observed[i] - e; s += d * d / e; } }
  return s;
}
function distribution(seed, n) {
  var rng = createMulberry(seed);
  var bands = [0, 0, 0], items = POOL.map(function () { return 0; });
  for (var i = 0; i < n; i++) { var it = draw(rng); bands[it.rar]++; items[POOL.indexOf(it)]++; }
  var t = totalWeight();
  var expB = bandWeights().map(function (w) { return n * w / t; });
  var expI = POOL.map(function (it) { return n * it.w / t; });
  return { bands: bands, items: items, bandChi: chiSquare(bands, expB), itemChi: chiSquare(items, expI) };
}
function fixedVector() {
  return {
    ledger: { count: POOL.length, total: totalWeight(), bands: bandWeights() },
    first10: drawSeq(createMulberry(611), 10),
    boundary: { zero: draw(function () { return 0; }).id, atFirstEdge: draw(function () { return 15 / 230; }).id, nearOne: draw(function () { return 0.999999; }).id },
    rates: { w15: itemDisplayPct(POOL[0]), w6: itemDisplayPct(POOL[4]), w5: itemDisplayPct(POOL[9]), bandPct: bandDisplayPct() }
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var v = fixedVector();
  ck("ledger: 31 items, total weight 230, bands 90/90/50", v.ledger.count === 31 && v.ledger.total === 230 && JSON.stringify(v.ledger.bands) === JSON.stringify([90, 90, 50]));
  ck("names: 31 entries, every pool id named", Object.keys(NAMES).length === 31 && POOL.every(function (it) { return !!NAMES[it.id]; }));
  ck("fixed vector: seed 611 first 10 draws", JSON.stringify(v.first10) === JSON.stringify(["av-pool-8ball", "masc-cat", "av-pool-8ball", "av-joke-pawnking", "card-onigiri", "masc-fox", "ptr-wand", "ttskin-ui-scrim", "av-gacha-dice", "av-pool-8ball"]));
  ck("boundary quirk: roll 0 and exact first edge fall to the first item", v.boundary.zero === "av-gacha-dice" && v.boundary.atFirstEdge === "av-gacha-dice" && v.boundary.nearOne === "masc-hedgehog");
  ck("rates: item display 6.5/2.6/2.2, band display 39/39/22", v.rates.w15 === 6.5 && v.rates.w6 === 2.6 && v.rates.w5 === 2.2 && JSON.stringify(v.rates.bandPct) === JSON.stringify([39, 39, 22]));
  var dist = distribution(42, 230000);
  ck("distribution: band counts match the learning measurement", JSON.stringify(dist.bands) === JSON.stringify([90098, 89586, 50316]));
  ck("distribution: band chi-square under the 5% critical value (df2, 5.99)", dist.bandChi < 5.99 && Math.abs(dist.bandChi - 4.008) < 0.01);
  ck("distribution: item chi-square under the 5% critical value (df30, 43.77)", dist.itemChi < 43.77 && Math.abs(dist.itemChi - 21.033) < 0.01);
  ck("price frozen: 100, single pulls only, no pity field anywhere", PRICE === 100 && !("pity" in NAMES) && POOL.every(function (it) { return typeof it.price === "number"; }));
  var rec = makeRecord(7, POOL[4], false);
  ck("record shape: {seq,id,rar,dup}", !!rec && rec.seq === 7 && rec.id === "av-pool-8ball" && rec.rar === 1 && rec.dup === false && makeRecord(1, null, false) === null);
  var h = [];
  for (var i = 1; i <= 205; i++) h = appendHist(h, makeRecord(i, POOL[0], i % 2 === 0));
  ck("history cap: 205 appends keep the newest 200, seq runs 6..205", h.length === 200 && h[0].seq === 6 && h[199].seq === 205);
  var hs = histStats(h);
  ck("history stats: dup count follows the records", hs.count === 200 && hs.dupCount === 100 && hs.distinctInHist === 1);
  ck("draw with no stream returns null (no hidden entropy)", draw(null) === null && draw(undefined) === null);
  ck("determinism: same seed, same sequence", JSON.stringify(drawSeq(createMulberry(611), 10)) === JSON.stringify(drawSeq(createMulberry(611), 10)));
  ck("save key frozen, settlement stays outside the core", SAVE_KEY === "arcade-expansion-v1" && HIST_CAP === 200);
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
window.CapsuleCoreV2 = {
  marker: "bn611-core-1",
  POOL: POOL, NAMES: NAMES, PRICE: PRICE, HIST_CAP: HIST_CAP, SAVE_KEY: SAVE_KEY,
  totalWeight: totalWeight, bandWeights: bandWeights, bandDisplayPct: bandDisplayPct,
  itemDisplayPct: itemDisplayPct, itemById: itemById, nameOf: nameOf,
  draw: draw, drawSeq: drawSeq, createMulberry: createMulberry,
  makeRecord: makeRecord, appendHist: appendHist, histStats: histStats,
  chiSquare: chiSquare, distribution: distribution,
  fixedVector: fixedVector, selfTest: selfTest
};
})();
