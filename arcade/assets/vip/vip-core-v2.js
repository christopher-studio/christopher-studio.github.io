/* ===== BN-619: VipCoreV2 =====
   Pure core for the Casino VIP Room.
   Marker bn619-core-1. Canonical home of: the
   eligibility derivation eligibility(lifetime)
   (lifetime only, never balance), the table
   ledger TABLES (18 casino titles) with the VIP
   five and VIP_DENOMS, the chip remap plan
   chipPlan / restorePlan (pure data; the shell
   holds the per-view snapshot and applies it),
   the settlement fold settleId / foldSettles
   (FNV-1a idempotent ids, verbatim from lab 223),
   the lab derivations summaryFrom / interiorFrom
   / formLabel, and rankFor (module 26 RANKS copy).
   Lane decisions (spec section 4, recorded in
   STATUS-BN619 before any VIP state was touched):
   (1) Chip counts measured: every target view
   carries NINE chips (values 1..1000), so the
   frozen index rule sends indices 4..8 to 500;
   recorded as a fixed vector, rule unchanged.
   (2) c125 colour: the chip colour ledger in
   seg-001 had no c125; one line is added in the
   shell CSS (#9d174d deep magenta, white text --
   the unused hue between the c5 purple and the
   c50 red / c250 orange family) for both
   .cz-chip.c125 and .bj-chipbtn.c125. Amounts
   and function are unaffected.
   (3) Progress bar rounding: the core returns
   the unrounded ratio; the shell bar now floors
   the percent so 4,999 no longer paints 100%
   while locked. The gate itself is unchanged.
   (4) The settlement fold moves into the core
   (id rule fixed by vector); lab 223 keeps the
   storage and the BN-431 face reading.
   (5) Restore firing point: the state of a view
   is settled every time it is opened -- module
   354 wraps __openArcadeView: a VIP entry (the
   room's own button, which sets the chips first)
   keeps the VIP plan, every other entry restores
   from the shell snapshot. Re-applying the plan
   to an already-VIP view never overwrites the
   snapshot. The dead MutationObserver and the
   lobby-button-id restore are removed.
   (6) Rule wording: module 38 has no VIP screen;
   vipWelcome / vipNeed were re-checked against
   the implementation (5 tables, 4 denoms, same
   payout rates, 5,000 gate) and are unchanged.
   The core is pure and stateless: no clock, no
   entropy, no storage, no coins. Snapshots are
   passed in by the shell / lab.
   Frozen (spec section 3): the gate
   lifetime >= 5000 (Master rank, balance never
   read), the VIP five and their order, the 18
   table order, VIP_DENOMS [50,125,250,500] and
   the index remap rule, the same-rules /
   same-payout contract and its wording, the
   lock and stage compositions, EXP.flags.vip
   and the vip achievement trigger, the lab's
   fold id rule, summary / form rules, favourite
   rules and the canonical seat route, the
   interior thresholds [1,10,25,50,100,200] and
   its two principles (use only, never bet size;
   never invent unobserved settlements), the
   lab public face __vipLab461, every save key. */
(function (global) {
"use strict";
var THRESHOLD = 5000;
var VIP_DENOMS = [50, 125, 250, 500];
var TABLES = [
{ key: "blackjack", ja: "ブラックジャック", vip: true },
{ key: "roulette", ja: "ルーレット", vip: true },
{ key: "slots", ja: "スロット", vip: true },
{ key: "baccarat", ja: "バカラ", vip: true },
{ key: "videopoker", ja: "ビデオポーカー", vip: true },
{ key: "holdem", ja: "テキサスホールデム", vip: false },
{ key: "craps", ja: "クラップス", vip: false },
{ key: "casinowar", ja: "カジノウォー", vip: false },
{ key: "sicbo", ja: "シックポー", vip: false },
{ key: "bigsix", ja: "ビッグシックス", vip: false },
{ key: "lottery", ja: "数字くじ", vip: false },
{ key: "pachinko", ja: "パチンコ", vip: false },
{ key: "keiba", ja: "競馬", vip: false },
{ key: "keirin", ja: "競輪", vip: false },
{ key: "kyotei", ja: "ボートレース", vip: false },
{ key: "autorace", ja: "オートレース", vip: false },
{ key: "sportsbet", ja: "架空リーグベット", vip: false },
{ key: "stocks", ja: "マーケット", vip: false }
];
var VIP_GAMES = TABLES.filter(function (t) { return t.vip; }).map(function (t) { return [t.key, t.ja]; });
var PIECES = [
{ id: "rug", ja: "絨毯", at: 1 },
{ id: "lamp", ja: "ランプ", at: 10 },
{ id: "painting", ja: "絵画", at: 25 },
{ id: "cabinet", ja: "飾り棚", at: 50 },
{ id: "chandelier", ja: "シャンデリア", at: 100 },
{ id: "fireplace", ja: "暖炉", at: 200 }
];
var RANKS = [
{ at: 0, name: "見習い" }, { at: 500, name: "常連" }, { at: 2000, name: "中堅" },
{ at: 5000, name: "達人" }, { at: 12000, name: "名人" }, { at: 30000, name: "伝説" }
];
var CHIP_CLASSES = { 1: "c1", 5: "c5", 10: "c10", 25: "c25", 50: "c50", 100: "c100", 125: "c125", 250: "c250", 500: "c500", 1000: "c1000" };
function fnv36(str) {
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return (h >>> 0).toString(36);
}
/* ---------- eligibility (lifetime only) ---------- */
function eligibility(lifetime) {
  var lt = Math.floor(Number(lifetime) || 0);
  if (lt < 0) lt = 0;
  return { ok: true, lifetime: lt, threshold: THRESHOLD,
    eligible: lt >= THRESHOLD,
    progress: Math.min(1, lt / THRESHOLD),
    remaining: Math.max(0, THRESHOLD - lt) };
}
function newlyEligible(lifetime, flagSet) {
  return eligibility(lifetime).eligible && !flagSet;
}
function rankFor(lifetime) {
  var lt = Math.floor(Number(lifetime) || 0), idx = 0;
  RANKS.forEach(function (r, j) { if (lt >= r.at) idx = j; });
  var next = idx + 1 < RANKS.length ? { at: RANKS[idx + 1].at, name: RANKS[idx + 1].name } : null;
  return { idx: idx, at: RANKS[idx].at, name: RANKS[idx].name, next: next };
}
/* ---------- chip remap plan (pure data) ---------- */
function chipClassFor(v) { return CHIP_CLASSES[Math.floor(Number(v) || 0)] || ""; }
function chipPlan(values) {
  var list = Array.isArray(values) ? values : [];
  return list.map(function (v, i) {
    var from = Math.floor(Number(v) || 0);
    var to = VIP_DENOMS[Math.min(i, VIP_DENOMS.length - 1)];
    return { index: i, from: from, to: to, fromClass: chipClassFor(from), toClass: chipClassFor(to) };
  });
}
function restorePlan(plan) {
  var list = Array.isArray(plan) ? plan : [];
  return list.map(function (p) {
    return { index: p.index, from: p.to, to: p.from, fromClass: p.toClass, toClass: p.fromClass };
  });
}
/* ---------- settlement fold (verbatim id rule from lab 223) ---------- */
function settleId(rec) {
  var r = rec || {};
  return fnv36("bn461:settle:" + Math.floor(Number(r.at) || 0) + ":" + String(r.game || "") + ":" + Math.floor(Number(r.ret) || 0) + ":" + Math.floor(Number(r.stake) || 0) + ":" + String(r.kind || "settle"));
}
function tableOf(key) { for (var i = 0; i < TABLES.length; i++) if (TABLES[i].key === key) return TABLES[i]; return null; }
function foldSettles(existing, incoming) {
  var seen = {}, out = [];
  (Array.isArray(existing) ? existing : []).forEach(function (s) { if (s && s.id && !seen[s.id]) { seen[s.id] = 1; out.push(s); } });
  var added = 0;
  (Array.isArray(incoming) ? incoming : []).forEach(function (r) {
    if (!r || !tableOf(r.game)) return;
    var rec = { at: Math.floor(Number(r.at) || 0), game: r.game, kind: String(r.kind || "settle"),
      ret: Math.floor(Number(r.ret) || 0), stake: Math.floor(Number(r.stake) || 0) };
    rec.delta = rec.ret - rec.stake;
    rec.id = settleId(rec);
    if (seen[rec.id]) return;
    seen[rec.id] = 1; out.push(rec); added++;
  });
  out.sort(function (a, b) { return a.at - b.at; });
  return { ok: true, settles: out, added: added, total: out.length };
}
/* ---------- lab derivations ---------- */
function formLabel(net, n) {
  if (!n) return "no-data";
  if (net > 0) return "good";
  if (net < 0) return "poor";
  return "even";
}
function summaryFrom(counts, settles) {
  var c = counts || {};
  var rows = TABLES.map(function (t) {
    return { game: t.key, ja: t.ja, vip: t.vip, plays: Math.max(0, Math.floor(Number(c[t.key]) || 0)), settles: 0, wins: 0, draws: 0, losses: 0, staked: 0, returned: 0, net: 0 };
  });
  var byKey = {};
  rows.forEach(function (r) { byKey[r.game] = r; });
  (Array.isArray(settles) ? settles : []).forEach(function (s) {
    var r = byKey[s.game]; if (!r) return;
    var delta = Math.floor(Number(s.delta != null ? s.delta : (Number(s.ret) || 0) - (Number(s.stake) || 0)) || 0);
    r.settles++; r.staked += Math.floor(Number(s.stake) || 0); r.returned += Math.floor(Number(s.ret) || 0); r.net += delta;
    if (delta > 0) r.wins++; else if (delta < 0) r.losses++; else r.draws++;
  });
  var totals = { plays: 0, settles: 0, staked: 0, returned: 0, net: 0, distinct: 0 };
  rows.forEach(function (r) { totals.plays += r.plays; totals.settles += r.settles; totals.staked += r.staked; totals.returned += r.returned; totals.net += r.net; if (r.plays > 0) totals.distinct++; });
  var favorite = null;
  rows.forEach(function (r) { if (r.plays > 0 && (!favorite || r.plays > favorite.plays)) favorite = { game: r.game, ja: r.ja, plays: r.plays, vip: r.vip }; });
  var recent = (Array.isArray(settles) ? settles : []).slice(-10);
  var recentNet = recent.reduce(function (a, s) { return a + Math.floor(Number(s.delta != null ? s.delta : (Number(s.ret) || 0) - (Number(s.stake) || 0)) || 0); }, 0);
  return { ok: true, rows: rows, totals: totals, favoriteTable: favorite,
    form: { settles: recent.length, net: recentNet, label: formLabel(recentNet, recent.length) } };
}
function interiorFrom(counts) {
  var c = counts || {}, plays = 0, distinct = 0;
  TABLES.forEach(function (t) { var n = Math.max(0, Math.floor(Number(c[t.key]) || 0)); plays += n; if (n > 0) distinct++; });
  var pieces = PIECES.map(function (p) { return { id: p.id, ja: p.ja, at: p.at, unlocked: plays >= p.at }; });
  var next = null;
  for (var i = 0; i < PIECES.length; i++) if (plays < PIECES[i].at) { next = { id: PIECES[i].id, ja: PIECES[i].ja, at: PIECES[i].at, remaining: PIECES[i].at - plays }; break; }
  return { ok: true, plays: plays, distinct: distinct, basis: "plays-only", pieces: pieces,
    unlockedCount: pieces.filter(function (p) { return p.unlocked; }).length, next: next };
}
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + stableStringify(v[k]); }).join(",") + "}";
}
function fixedVector() {
  var counts37 = { blackjack: 20, roulette: 17 };
  var settles = [
    { at: 1000, game: "blackjack", kind: "settle", ret: 150, stake: 100 },
    { at: 2000, game: "roulette", kind: "settle", ret: 0, stake: 50 },
    { at: 3000, game: "slots", kind: "settle", ret: 50, stake: 50 }
  ];
  var fold1 = foldSettles([], settles);
  var fold2 = foldSettles(fold1.settles, settles);
  var sum = summaryFrom({ blackjack: 3, roulette: 1 }, fold1.settles);
  return {
    elig: [0, 2500, 4999, 5000, 30000].map(function (lt) { var e = eligibility(lt); return lt + ":" + e.eligible + "/" + e.progress + "/" + e.remaining; }).join(" "),
    newly: [newlyEligible(5000, false), newlyEligible(5000, true), newlyEligible(4999, false)].join(","),
    rank5000: rankFor(5000), rank4999: rankFor(4999), rank30000: rankFor(30000),
    plan4: chipPlan([1, 5, 10, 25]).map(function (p) { return p.from + ">" + p.to; }).join(","),
    plan9: chipPlan([1, 5, 10, 25, 50, 100, 250, 500, 1000]).map(function (p) { return p.to; }).join(","),
    planClasses: chipPlan([10, 100]).map(function (p) { return p.fromClass + ">" + p.toClass; }).join(","),
    restore4: restorePlan(chipPlan([1, 5, 10, 25])).map(function (p) { return p.from + ">" + p.to; }).join(","),
    foldIds: fold1.settles.map(function (s) { return s.id; }).join(","),
    foldAdded: fold1.added, foldAgainAdded: fold2.added, foldTotal: fold2.total,
    sumTotals: sum.totals, sumFav: sum.favoriteTable, sumForm: sum.form,
    formCases: [formLabel(0, 0), formLabel(5, 3), formLabel(-5, 3), formLabel(0, 3)].join(","),
    interior: [0, 1, 37, 200].map(function (p) { var it = interiorFrom({ blackjack: p }); return p + ":" + it.unlockedCount + "/" + (it.next ? it.next.id + "@" + it.next.remaining : "null"); }).join(" "),
    interior37: interiorFrom(counts37)
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, pass: !!ok }); }
  var v = fixedVector();
  ck("eligibility: fixed vectors 0 / 2500 / 4999 / 5000 / 30000", v.elig === "0:false/0/5000 2500:false/0.5/2500 4999:false/0.9998/1 5000:true/1/0 30000:true/1/0");
  ck("newlyEligible: eligible and flag unset only", v.newly === "true,false,false");
  ck("rankFor: 5000 is Master, 4999 is regular, 30000 is Legend with no next", v.rank5000.name === "達人" && v.rank5000.idx === 3 && v.rank4999.name === "中堅" && v.rank30000.name === "伝説" && v.rank30000.next === null);
  ck("ledger: 18 tables, VIP five in frozen order, denoms frozen", TABLES.length === 18 && VIP_GAMES.map(function (g) { return g[0]; }).join(",") === "blackjack,roulette,slots,baccarat,videopoker" && VIP_DENOMS.join(",") === "50,125,250,500");
  ck("chipPlan: [1,5,10,25] maps to the VIP tiers", v.plan4 === "1>50,5>125,10>250,25>500");
  ck("chipPlan: nine chips, indices 4..8 all land on 500 (frozen index rule)", v.plan9 === "50,125,250,500,500,500,500,500,500");
  ck("chipPlan: colour classes travel with the plan (c125 exists in the plan)", v.planClasses === "c10>c50,c100>c125" && chipClassFor(125) === "c125");
  ck("restorePlan: the exact inverse of chipPlan", v.restore4 === "50>1,125>5,250>10,500>25");
  ck("fold: ids are stable FNV-1a and the fold is idempotent", v.foldAdded === 3 && v.foldAgainAdded === 0 && v.foldTotal === 3 && v.foldIds.split(",").every(function (x) { return x.length > 0; }) && foldSettles([], [{ at: 1000, game: "blackjack", kind: "settle", ret: 150, stake: 100 }]).settles[0].id === v.foldIds.split(",")[0]);
  ck("fold: unknown games are never invented into the log", foldSettles([], [{ at: 1, game: "chess", kind: "settle", ret: 1, stake: 1 }]).total === 0);
  ck("summary: totals, favourite (table order tie-break) and form from the same snapshot", v.sumTotals.plays === 4 && v.sumTotals.settles === 3 && v.sumTotals.net === 0 && v.sumTotals.staked === 200 && v.sumTotals.returned === 200 && v.sumFav.game === "blackjack" && v.sumForm.label === "even" && v.sumForm.net === 0);
  ck("formLabel: no-data / good / poor / even", v.formCases === "no-data,good,poor,even");
  ck("interior: thresholds 0 / 1 / 37 / 200 plays", v.interior === "0:0/rug@1 1:1/lamp@9 37:3/cabinet@13 200:6/null");
  ck("interior: plays and distinct aggregate over the ledger only", v.interior37.plays === 37 && v.interior37.distinct === 2 && v.interior37.basis === "plays-only");
  ck("determinism: fixedVector repeats identically", stableStringify(fixedVector()) === stableStringify(v));
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { passed: passed, total: checks.length, checks: checks };
}
global.VipCoreV2 = { marker: "bn619-core-1", version: "BN-619", threshold: THRESHOLD, vipDenoms: VIP_DENOMS.slice(), tables: TABLES, vipGames: VIP_GAMES, pieces: PIECES, ranks: RANKS, chipClasses: CHIP_CLASSES, fnv36: fnv36, eligibility: eligibility, newlyEligible: newlyEligible, rankFor: rankFor, chipClassFor: chipClassFor, chipPlan: chipPlan, restorePlan: restorePlan, settleId: settleId, tableOf: tableOf, foldSettles: foldSettles, formLabel: formLabel, summaryFrom: summaryFrom, interiorFrom: interiorFrom, stableStringify: stableStringify, fixedVector: fixedVector, selfTest: selfTest };
})(typeof window !== "undefined" ? window : globalThis);
