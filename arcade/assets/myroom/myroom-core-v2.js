/* ===== BN-618: MyroomCoreV2 =====
   Pure core for the My Room.
   Marker bn618-core-1. Canonical home of: the
   catalog derivation catalogFrom(stores), the
   placement rules placeIn / unplaceFrom /
   deriveLayout, the single light derivation
   phaseOf / seasonOf / lightAt, the visitor
   index visitorIndex(dateStr, count), and the
   one-part-away bench derivation benchRows(snap)
   with its ledgers BENCH_SPOTS / BENCH_STAGES.
   Lane decisions (spec section 4, recorded in
   STATUS-BN618 before any room state was touched):
   (1) Core scope is the five derivations above;
   all rendering (renderRoom string building, the
   trophy / fish / mascot SVG) stays in the shell.
   (2) No free-layout UI is added this round: the
   core only canonicalises derivations and the
   placement rules; the spec section 6 budget is
   spent on the two education-mode lines only.
   (3) Module 39 roomPhase() delegates to the
   core phaseOf only (one function); the legacy
   band copy stays inside roomPhase as the
   fallback for when the bundle is not loaded.
   (4) Sync: module 29 mergeS2Progress DOES merge
   arcade-expansion-v1 but pins EXP.room to the
   LOCAL side (room toggles are a per-device
   preference), and arcade-room-lab458-v1 is not
   in the S2 value-key list at all, so the lab
   layout is device-local only. Recorded, not
   changed: the sync layer is not rewritten.
   (5) BENCH_SPOTS stays a verbatim copy of the
   fishing roster names inside this core (the
   bench must not hard-depend on the fishing
   core's lazy bundle); the probe asserts the
   copy equals FishingCoreV2's roster names for
   all five spots so the copy cannot drift.
   (6) Module 38 has no room-specific rule text
   (grep-verified); no wording changes. The two
   section 6 education lines use new dictionary
   keys whose words are the existing source
   names (achievements / fishing dex / memories /
   gacha) and the phase / season names, one word
   each, added in module 39 for this display only.
   The core is pure and stateless: no clock, no
   entropy, no storage, no coins. Dates, hours
   and store snapshots are passed in by the shell.
   No ARCADE_RNG: the room is deterministic by
   nature (the visitor pick is an FNV-1a hash).
   Frozen (spec section 3): the room stage and
   its elements, the four EXP.room flags and their
   defaults, trophy cap 12, fish cap 6 and the
   fish geometry formulas, SPOTS (7, in order),
   the catalog's four sources and conditions,
   the place / unplace return contract, the phase
   and season bands, lamp / window rules, the
   FNV visitor pick and recordVisit idempotence
   (shell-side), the bench row set and its
   one-away rule, every save key, the lab public
   face __roomLab458, and no settlement. */
(function (global) {
"use strict";
var SPOTS = ["wall-left", "wall-right", "shelf-1", "shelf-2", "shelf-3", "floor", "window-side"];
var RESIDENTS = { golden: "こがね" };
var BENCH_SPOTS = {
  lake: ["フナ", "タナゴ", "ウグイ", "ワカサギ", "ドジョウ", "ブルーギル", "コイ", "ブラックバス", "ニジマス", "ナマズ", "イワナ", "ヌシ"],
  river: ["オイカワ", "カワムツ", "ハヤ", "メダカ", "ギギ", "カジカ", "アユ", "ヤマメ", "アマゴ", "サツキマス", "ウナギ", "イトウ"],
  sea: ["アジ", "イワシ", "サバ", "キス", "ハゼ", "カレイ", "タイ", "スズキ", "ブリ", "マグロ", "タコ", "リュウグウノツカイ"],
  stream: ["アブラハヤ", "タカハヤ", "カワヨシノボリ", "シマドジョウ", "ホトケドジョウ", "ムギツク", "ニッコウイワナ", "ヤマトイワナ", "オショロコマ", "ヒメマス", "クニマス", "オオヤマメ"],
  harbour: ["ボラ", "コノシロ", "サッパ", "チチブ", "ゴンズイ", "ネンブツダイ", "クロダイ", "メジナ", "カサゴ", "イシダイ", "ヒラメ", "クエ"]
};
var BENCH_SPOT_KEYS = ["lake", "river", "sea", "stream", "harbour"];
var BENCH_STAGES = [["copper", "stCopper"], ["gate1", "stGate1"], ["jade", "stJade"], ["gate2", "stGate2"], ["crystal", "stCrystal"], ["gate3", "stGate3"]];
function fnv36(str) {
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return (h >>> 0).toString(36);
}
function validDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ""))) return false;
  var d = new Date(String(s) + "T00:00:00Z");
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === String(s);
}
/* ---------- light (single canonical derivation) ---------- */
function phaseOf(hour) { if (hour >= 5 && hour < 8) return "dawn"; if (hour >= 8 && hour < 17) return "day"; if (hour >= 17 && hour < 20) return "dusk"; return "night"; }
function seasonOf(month) { if (month >= 3 && month <= 5) return "spring"; if (month >= 6 && month <= 8) return "summer"; if (month >= 9 && month <= 11) return "autumn"; return "winter"; }
function lightAt(hour, month) {
  var h = Math.floor(Number(hour)), m = Math.floor(Number(month));
  if (!(h >= 0 && h <= 23)) return { ok: false, reason: "bad-hour" };
  if (!(m >= 1 && m <= 12)) return { ok: false, reason: "bad-month" };
  var phase = phaseOf(h), season = seasonOf(m);
  return { ok: true, hour: h, month: m, phase: phase, season: season,
    lamp: phase === "night" || phase === "dawn",
    window: season === "winter" ? "frosted" : season === "summer" ? "bright" : "clear" };
}
/* ---------- catalog derivation ---------- */
function catalogFrom(stores) {
  var s = stores || {};
  var items = [];
  (Array.isArray(s.trophyShelf) ? s.trophyShelf : []).forEach(function (id) {
    items.push({ ref: "trophy:" + id, kind: "trophy", label: String(id) });
  });
  var works = s.hairlineWorks || {};
  Object.keys(works).sort().forEach(function (wid) {
    if (works[wid] && works[wid].placement === "wall") items.push({ ref: "art:" + wid, kind: "art", label: String(works[wid].figure || wid) });
  });
  var fused = s.gachaFused || {};
  Object.keys(fused).sort().forEach(function (id) {
    var t = (fused[id] || {}).tier || 0;
    if (t >= 1) items.push({ ref: "gacha:" + id, kind: "gacha", label: String(id) + " (tier " + t + ")" });
  });
  var eggs = s.huntEggs || {};
  var today = String(s.today || "");
  Object.keys(eggs).sort().forEach(function (kind) {
    var rec = eggs[kind];
    if (!rec || !rec.foundDate || !RESIDENTS[kind]) return;
    var days = Math.floor((Date.parse(today + "T00:00:00Z") - Date.parse(rec.foundDate + "T00:00:00Z")) / 86400000);
    if (days >= 7) items.push({ ref: "resident:" + kind, kind: "resident", label: RESIDENTS[kind] });
  });
  var byKind = {};
  items.forEach(function (x) { byKind[x.kind] = (byKind[x.kind] || 0) + 1; });
  return { ok: true, items: items, count: items.length, byKind: byKind };
}
/* ---------- placement rules (pure; saving is the shell's job) ---------- */
function copyLayout(layout) { var out = {}; if (layout && typeof layout === "object") for (var k in layout) out[k] = layout[k]; return out; }
function deriveLayout(layout, items) {
  var known = {};
  (Array.isArray(items) ? items : []).forEach(function (x) { known[x.ref] = x; });
  var lay = (layout && typeof layout === "object") ? layout : {};
  var spots = {}, placed = 0;
  SPOTS.forEach(function (sp) { spots[sp] = lay[sp] && known[lay[sp]] ? known[lay[sp]] : null; if (spots[sp]) placed++; });
  return { ok: true, spots: spots, placed: placed, spotsTotal: SPOTS.length };
}
function placeIn(layout, ref, spot, knownRefs) {
  if (SPOTS.indexOf(spot) < 0) return { ok: false, reason: "no-such-spot", spot: spot };
  var known = {};
  (Array.isArray(knownRefs) ? knownRefs : []).forEach(function (r) { known[r] = 1; });
  if (!known[ref]) return { ok: false, reason: "no-such-item", ref: ref };
  var cur = (layout && typeof layout === "object") ? layout : {};
  if (cur[spot] === ref) return { ok: true, placed: false, ref: ref, spot: spot, layout: copyLayout(cur) };
  if (cur[spot]) return { ok: false, reason: "spot-taken", spot: spot, by: cur[spot] };
  var next = copyLayout(cur);
  for (var s in next) if (next[s] === ref) delete next[s];
  next[spot] = ref;
  return { ok: true, placed: true, ref: ref, spot: spot, layout: next };
}
function unplaceFrom(layout, spot) {
  if (SPOTS.indexOf(spot) < 0) return { ok: false, reason: "no-such-spot", spot: spot };
  var cur = (layout && typeof layout === "object") ? layout : {};
  if (!cur[spot]) return { ok: true, removed: false, spot: spot, layout: copyLayout(cur) };
  var next = copyLayout(cur);
  delete next[spot];
  return { ok: true, removed: true, spot: spot, layout: next };
}
/* ---------- visitor index (FNV-1a daily pick) ---------- */
function visitorIndex(dateStr, count) {
  if (!validDate(dateStr)) return -1;
  var n = Math.floor(Number(count));
  if (!(n >= 1)) return -1;
  return parseInt(fnv36("bn458:visit:" + dateStr), 36) % n;
}
/* ---------- one-part-away bench derivation ---------- */
function benchRows(snap) {
  var s = snap || {};
  var d = s.dex || {}, owned = Array.isArray(s.owned) ? s.owned : [], stamps = s.stamps || {},
    ach = s.ach || {}, hunt = s.hunt || {}, L = s.labels || {};
  var pool = Array.isArray(s.pool) ? s.pool : [], achAll = Array.isArray(s.achAll) ? s.achAll : [];
  var rows = [];
  function spotRow(key, labelKey) {
    var list = BENCH_SPOTS[key], have = 0, missing = null;
    list.forEach(function (n) { if (d[key + ":" + n]) have++; else if (!missing) missing = n; });
    rows.push({ name: L[labelKey], have: have, total: list.length, miss: have === list.length - 1 ? missing : null });
  }
  spotRow("lake", "benchLake"); spotRow("river", "benchRiver"); spotRow("sea", "benchSea"); spotRow("stream", "benchStream"); spotRow("harbour", "benchHarbour");
  var allHave = 0, allMiss = null;
  BENCH_SPOT_KEYS.forEach(function (k) { BENCH_SPOTS[k].forEach(function (n) { if (d[k + ":" + n]) allHave++; else if (!allMiss) allMiss = n; }); });
  rows.push({ name: L.benchDexAll, have: allHave, total: 60, miss: allHave === 59 ? allMiss : null });
  var gHave = 0, gMiss = null;
  pool.forEach(function (it) { if (owned.indexOf(it.id) >= 0 || stamps[it.id]) gHave++; else if (!gMiss) gMiss = it.name; });
  rows.push({ name: L.benchGachaAll, have: gHave, total: pool.length, miss: gHave === pool.length - 1 ? gMiss : null });
  var stTotal = 0; for (var k1 in stamps) stTotal += stamps[k1];
  rows.push({ name: L.benchStamps, have: Math.min(10, stTotal), total: 10, miss: stTotal === 9 ? L.benchStampOne : null });
  var aHave = 0, aMiss = null;
  achAll.forEach(function (a) { if (ach[a.id]) aHave++; else if (!aMiss) aMiss = a.name; });
  rows.push({ name: L.benchAchAll, have: aHave, total: achAll.length, miss: aHave === achAll.length - 1 ? aMiss : null });
  var stageNames = s.stageNames || {};
  var hHave = 0, hMiss = null;
  BENCH_STAGES.forEach(function (st) { if (hunt[st[0]]) hHave++; else if (!hMiss) hMiss = stageNames[st[0]]; });
  rows.push({ name: L.benchHunt, have: hHave, total: 6, miss: hHave === 5 ? hMiss : null });
  var memN = Math.floor(Number(s.memCount) || 0);
  rows.push({ name: L.benchMemories, have: Math.min(5, memN), total: 5, miss: memN === 4 ? L.benchMemoryOne : null });
  var bests = s.leagueBests || {};
  var lgSum = 0; for (var k2 in bests) lgSum += bests[k2];
  rows.push({ name: L.benchLeague, have: Math.min(10, lgSum), total: 10, miss: lgSum === 9 ? L.benchLeagueOne : null });
  var dexCount = Math.floor(Number(s.dexCount) || 0);
  function combo(nameKey, els) {
    var have = 0, miss = null;
    els.forEach(function (e) { if (e[0]) have++; else if (!miss) miss = e[1]; });
    rows.push({ name: L[nameKey], have: have, total: els.length, miss: have === els.length - 1 ? miss : null, combo: true });
  }
  combo("benchComboA", [[!!hunt.copper, stageNames.copper], [!!ach.firstWin, L.elFirstWin], [dexCount >= 1, L.elDexOne]]);
  combo("benchComboB", [[owned.indexOf("av-gacha-egg") >= 0, L.elEgg], [aHave >= 1, L.elAchOne], [dexCount >= 1, L.elDexOne]]);
  combo("benchComboC", [[gHave >= 5, L.elGachaFive], [stTotal >= 5, L.elStampsFive], [aHave >= 1, L.elTitleOne]]);
  return rows;
}
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + stableStringify(v[k]); }).join(",") + "}";
}
function fixedVector() {
  var light = [];
  [4, 5, 7, 8, 16, 17, 19, 20].forEach(function (h) { [1, 4, 7, 10].forEach(function (m) { var r = lightAt(h, m); light.push(h + "/" + m + ":" + r.phase + "/" + r.season + "/" + (r.lamp ? 1 : 0) + "/" + r.window); }); });
  var stores = {
    trophyShelf: ["gold-cup", "silver-cup"],
    hairlineWorks: { w2: { placement: "wall", figure: "padlock" }, w1: { placement: "shelf", figure: "key" }, w3: { placement: "wall" } },
    gachaFused: { a: { tier: 0 }, b: { tier: 1 }, c: { tier: 3 } },
    huntEggs: { golden: { foundDate: "2026-11-30" } },
    today: "2026-12-07"
  };
  var cat = catalogFrom(stores);
  var refs = cat.items.map(function (x) { return x.ref; });
  var p1 = placeIn({}, "trophy:gold-cup", "wall-left", refs);
  var p2 = placeIn(p1.layout, "trophy:gold-cup", "wall-left", refs);
  var pTaken = placeIn(p1.layout, "gacha:b", "wall-left", refs);
  var pItem = placeIn(p1.layout, "trophy:nope", "floor", refs);
  var pSpot = placeIn(p1.layout, "trophy:gold-cup", "ceiling", refs);
  var pMove = placeIn(p1.layout, "trophy:gold-cup", "floor", refs);
  var uEmpty = unplaceFrom(pMove.layout, "shelf-1");
  var uDone = unplaceFrom(pMove.layout, "floor");
  var benchSnap = {
    dex: { "lake:フナ": 1, "lake:タナゴ": 1, "river:オイカワ": 1 },
    owned: ["av-gacha-egg", "p1"], stamps: { p2: 1 }, ach: { firstWin: 1, a2: 1 },
    pool: [{ id: "p1", name: "P1" }, { id: "p2", name: "P2" }, { id: "p3", name: "P3" }],
    achAll: [{ id: "firstWin", name: "First" }, { id: "a2", name: "A2" }, { id: "a3", name: "A3" }],
    hunt: { copper: 1 }, memCount: 4, leagueBests: { chess: 9 }, dexCount: 3,
    labels: { benchLake: "Lake", benchRiver: "River", benchSea: "Sea", benchStream: "Stream", benchHarbour: "Harbour", benchDexAll: "DexAll", benchGachaAll: "GachaAll", benchStamps: "Stamps", benchAchAll: "AchAll", benchHunt: "Hunt", benchMemories: "Memories", benchLeague: "League", benchStampOne: "one stamp", benchMemoryOne: "one memory", benchLeagueOne: "a league streak", benchComboA: "ComboA", benchComboB: "ComboB", benchComboC: "ComboC", elFirstWin: "first win", elDexOne: "one dex", elEgg: "the egg", elAchOne: "one ach", elGachaFive: "gacha five", elStampsFive: "stamps five", elTitleOne: "one title" },
    stageNames: { copper: "Copper", gate1: "Gate1", jade: "Jade", gate2: "Gate2", crystal: "Crystal", gate3: "Gate3" }
  };
  var bench = benchRows(benchSnap);
  return {
    light: light.join(" "),
    lightBadHour: lightAt(24, 1), lightBadMonth: lightAt(0, 0),
    catRefs: refs.join(","), catCount: cat.count, catByKind: cat.byKind,
    place1: { ok: p1.ok, placed: p1.placed }, placeAgain: { ok: p2.ok, placed: p2.placed },
    placeTaken: pTaken, placeItem: pItem, placeSpot: pSpot,
    placeMoveLayout: pMove.layout, unplaceEmpty: { ok: uEmpty.ok, removed: uEmpty.removed }, unplaceDone: { ok: uDone.ok, removed: uDone.removed },
    visit7: [visitorIndex("2026-12-07", 7), visitorIndex("2026-01-01", 7), visitorIndex("2025-03-05", 7)],
    visit13: [visitorIndex("2026-12-07", 13), visitorIndex("2026-01-01", 13), visitorIndex("2025-03-05", 13)],
    visitBad: visitorIndex("2026-13-40", 7),
    bench: bench.map(function (r) { return r.have + "/" + r.total + ":" + (r.miss || "-"); }).join(" ")
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, pass: !!ok }); }
  var v = fixedVector();
  ck("light: all 32 boundary cells match the legacy lab", v.light === "4/1:night/winter/1/frosted 4/4:night/spring/1/clear 4/7:night/summer/1/bright 4/10:night/autumn/1/clear 5/1:dawn/winter/1/frosted 5/4:dawn/spring/1/clear 5/7:dawn/summer/1/bright 5/10:dawn/autumn/1/clear 7/1:dawn/winter/1/frosted 7/4:dawn/spring/1/clear 7/7:dawn/summer/1/bright 7/10:dawn/autumn/1/clear 8/1:day/winter/0/frosted 8/4:day/spring/0/clear 8/7:day/summer/0/bright 8/10:day/autumn/0/clear 16/1:day/winter/0/frosted 16/4:day/spring/0/clear 16/7:day/summer/0/bright 16/10:day/autumn/0/clear 17/1:dusk/winter/0/frosted 17/4:dusk/spring/0/clear 17/7:dusk/summer/0/bright 17/10:dusk/autumn/0/clear 19/1:dusk/winter/0/frosted 19/4:dusk/spring/0/clear 19/7:dusk/summer/0/bright 19/10:dusk/autumn/0/clear 20/1:night/winter/1/frosted 20/4:night/spring/1/clear 20/7:night/summer/1/bright 20/10:night/autumn/1/clear");
  ck("light: bad hour / bad month are rejected", v.lightBadHour.ok === false && v.lightBadHour.reason === "bad-hour" && v.lightBadMonth.ok === false && v.lightBadMonth.reason === "bad-month");
  ck("light: total over the whole domain (24x12 all ok, 4 phases only)", (function () { var ph = {}; for (var h = 0; h < 24; h++) for (var m = 1; m <= 12; m++) { var r = lightAt(h, m); if (!r.ok) return false; ph[r.phase] = 1; if (r.lamp !== (r.phase === "night" || r.phase === "dawn")) return false; } return Object.keys(ph).length === 4; })());
  ck("catalog: boundary snapshot matches the legacy lab (tier 0 out, wall only, 7-day resident in)", v.catRefs === "trophy:gold-cup,trophy:silver-cup,art:w2,art:w3,gacha:b,gacha:c,resident:golden" && v.catCount === 7 && v.catByKind.resident === 1);
  ck("catalog: resident at 6 days is excluded", catalogFrom({ huntEggs: { golden: { foundDate: "2026-12-01" } }, today: "2026-12-07" }).count === 0);
  ck("place: first placement succeeds", v.place1.ok === true && v.place1.placed === true);
  ck("place: same spot + same item is idempotent (placed:false)", v.placeAgain.ok === true && v.placeAgain.placed === false);
  ck("place: occupied spot is spot-taken with the holder named", v.placeTaken.ok === false && v.placeTaken.reason === "spot-taken" && v.placeTaken.by === "trophy:gold-cup");
  ck("place: unknown item / unknown spot are rejected verbatim", v.placeItem.reason === "no-such-item" && v.placeSpot.reason === "no-such-spot");
  ck("place: moving an item frees its old spot (one item, one spot)", Object.keys(v.placeMoveLayout).length === 1 && v.placeMoveLayout.floor === "trophy:gold-cup");
  ck("unplace: empty spot removed:false, occupied removed:true", v.unplaceEmpty.removed === false && v.unplaceDone.removed === true);
  ck("visitor: FNV index matches the legacy lab for 3 dates x 2 counts", v.visit7.join(",") === "0,0,1" && v.visit13.join(",") === "4,6,6" && v.visitBad === -1);
  ck("bench: fixed snapshot rows match the hand-derived legacy values", v.bench === "2/12:- 1/12:- 0/12:- 0/12:- 0/12:- 3/60:- 2/3:P3 1/10:- 2/3:A3 1/6:- 4/5:one memory 9/10:a league streak 3/3:- 3/3:- 1/3:-");
  ck("bench: one-away rule only fires at exactly total-1", (function () { var rows = benchRows({ dex: {}, owned: [], stamps: {}, ach: {}, pool: [], achAll: [], hunt: {}, memCount: 3, leagueBests: {}, dexCount: 0, labels: {}, stageNames: {} }); return rows.every(function (r) { return r.miss === null || r.miss === undefined || r.have === r.total - 1; }) && rows[11].miss === null; })());
  ck("determinism: derivations repeat identically and inputs are not mutated", (function () { var lay = { floor: "trophy:x" }; var before = stableStringify(lay); var a = placeIn(lay, "trophy:x", "floor", ["trophy:x"]); return stableStringify(lay) === before && stableStringify(a) === stableStringify(placeIn(lay, "trophy:x", "floor", ["trophy:x"])); })());
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { passed: passed, total: checks.length, checks: checks };
}
global.MyroomCoreV2 = { marker: "bn618-core-1", version: "BN-618", spots: SPOTS.slice(), residents: RESIDENTS, benchSpots: BENCH_SPOTS, benchStages: BENCH_STAGES.map(function (x) { return x.slice(); }), fnv36: fnv36, validDate: validDate, phaseOf: phaseOf, seasonOf: seasonOf, lightAt: lightAt, catalogFrom: catalogFrom, deriveLayout: deriveLayout, placeIn: placeIn, unplaceFrom: unplaceFrom, visitorIndex: visitorIndex, benchRows: benchRows, stableStringify: stableStringify, fixedVector: fixedVector, selfTest: selfTest };
})(typeof window !== "undefined" ? window : globalThis);
