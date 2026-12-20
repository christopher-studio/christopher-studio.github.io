/* ===== BN-617: AlbumCoreV2 =====
   Pure core for the memories album.
   Marker bn617-core-1. Canonical home of: the record
   rule record(entries, kind, detail, ts), the kind
   title-key ledger, the kind/source revisit tables,
   and the pure derivations deriveTimeline(canonical,
   lab) and onThisDay(items, dateStr).
   Lane decisions (spec section 4, recorded in
   STATUS-BN617 before any record was touched):
   (1) plate / tourney title keys are NOT added:
   the legacy "highlight" fallback is frozen, so
   titleKeyFor maps both to "highlight" explicitly
   (adding keys would need ten new language strings
   and would change displayed titles, which the
   freeze forbids). (2) The module 60 / 76 writers
   ARE connected to the core record rule through
   the module 352 connector (minimum replacement
   of their appendMemory bodies only); the stored
   list is re-sorted on the next record, which
   restores the newest-first invariant without
   changing any recorded content. (3) onThisDay
   keeps the lab's UTC ISO date basis verbatim;
   the local-time display in the shell and the UTC
   month-day basis can differ at the day boundary
   (America/Vancouver, up to 8 hours) -- recorded
   as a known, frozen gap. (4) Lab reversal covers
   timeline / onThisDay / revisit only; collect,
   the plans and the panel stay in module 220.
   (5) The module 29 sync merge is NOT rewritten;
   its rule (dedupe by ts|kind|detail, ts-desc,
   cap 60) is asserted identical to record in the
   probe, and future rule changes go core-first.
   (6) No album rule text exists in module 38
   (grep-verified); no wording changes.
   The core is pure and stateless: it holds no
   clock and no entropy (timestamps are passed in
   by the shell), writes nothing and never touches
   coins. No ARCADE_RNG is introduced: the album
   is deterministic by nature (spec section 5).
   Frozen (spec section 3): the nine recorded kinds
   and their conditions/details, the save keys
   arcade-memories-v1 / arcade-album-lab457-v1,
   the {ts, kind, detail} shape, cap 60, all title
   and empty-state wording in module 39, the row
   layout, the lab public face __albumLab457, every
   reader's current reading, and the no-settlement
   contract. */
(function (global) {
"use strict";
var CAP = 60;
var KINDS = ["rankup", "gachaSuper", "legend", "league", "slots777", "yakuman", "hunt", "plate", "tourney"];
var TITLE_KEYS = { rankup: "memRankup", gachaSuper: "memSuper", legend: "memLegend", league: "memLeague", slots777: "mem777", yakuman: "memYakuman", hunt: "memHunt", plate: "highlight", tourney: "highlight" };
var KIND_VIEWS = {
  rankup: { view: "trophy", via: "exp" },
  gachaSuper: { view: "gacha", via: "exp" },
  legend: { view: "trophy", via: "exp" },
  league: { view: "league", via: "exp" },
  slots777: { view: "slots", via: "game" },
  yakuman: { view: "mahjong", via: "game" },
  hunt: { view: "hunt", via: "genre" },
  highlight: { view: "album", via: "exp" }
};
var SOURCES = {
  spectate: { view: "spectate", via: "game" },
  nobellab: { view: "nobellab", via: "game" },
  hairline: { view: "hairline", via: "genre" },
  hunt: { view: "hunt", via: "genre" },
  gacha: { view: "gacha", via: "exp" },
  slots: { view: "slots", via: "game" },
  chess: { view: "chess", via: "game" },
  retro: { view: "retro", via: "genre" }
};
function keyOf(e) { return (e.ts || 0) + "|" + (e.kind || "") + "|" + (e.detail || ""); }
function record(entries, kind, detail, ts) {
  var out = [], seen = {};
  var list = Array.isArray(entries) ? entries.slice() : [];
  list.unshift({ ts: ts, kind: kind, detail: detail || "" });
  list.forEach(function (e) {
    if (!e || typeof e !== "object") return;
    var k = keyOf(e);
    if (seen[k]) return;
    seen[k] = 1;
    out.push({ ts: e.ts, kind: e.kind, detail: e.detail || "" });
  });
  out.sort(function (x, y) { return (y.ts || 0) - (x.ts || 0); });
  if (out.length > CAP) out.length = CAP;
  return out;
}
function titleKeyFor(kind) { return TITLE_KEYS[kind] || "highlight"; }
function dateOfTs(ts) { var d = new Date(ts); return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10); }
function validDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ""))) return false;
  var d = new Date(String(s) + "T00:00:00Z");
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === String(s);
}
function deriveTimeline(canonicalEntries, labEntries) {
  var items = [];
  (Array.isArray(canonicalEntries) ? canonicalEntries : []).forEach(function (m, i) {
    var kv = KIND_VIEWS[m.kind] || KIND_VIEWS.highlight;
    items.push({ origin: "canonical", ref: "canonical-" + i, kind: m.kind || "highlight",
      detail: m.detail || "", ts: m.ts, date: dateOfTs(m.ts), view: kv.view, via: kv.via });
  });
  (Array.isArray(labEntries) ? labEntries : []).forEach(function (e) {
    items.push({ origin: "lab", ref: e.id, kind: e.source, source: e.source,
      detail: e.detail, ts: e.ts, date: e.date, view: e.view, via: e.via });
  });
  items.sort(function (x, y) { return (y.ts - x.ts) || (x.ref < y.ref ? -1 : 1); });
  var byKind = {}, bySource = {};
  items.forEach(function (x) {
    byKind[x.kind] = (byKind[x.kind] || 0) + 1;
    var s = x.origin === "lab" ? x.source : "canonical";
    bySource[s] = (bySource[s] || 0) + 1;
  });
  return { items: items, count: items.length,
    canonical: items.filter(function (x) { return x.origin === "canonical"; }).length,
    collected: items.filter(function (x) { return x.origin === "lab"; }).length,
    byKind: byKind, bySource: bySource };
}
function onThisDay(items, dateStr) {
  if (!validDate(dateStr)) return { ok: false, reason: "bad-date" };
  var md = dateStr.slice(5), year = parseInt(dateStr.slice(0, 4), 10);
  var list = Array.isArray(items) ? items : [];
  var found = null;
  for (var i = 0; i < list.length; i++) {
    var x = list[i];
    if (!x.date) continue;
    if (x.date.slice(5) === md && parseInt(x.date.slice(0, 4), 10) < year) { found = x; break; }
  }
  if (!found) return { ok: true, date: dateStr, found: false, entry: null, yearsAgo: 0 };
  return { ok: true, date: dateStr, found: true, entry: found,
    yearsAgo: year - parseInt(found.date.slice(0, 4), 10) };
}
function revisitFor(entry) {
  if (!entry || !entry.view) return { ok: false, reason: "no-such-entry" };
  return { ok: true, view: entry.view, via: entry.via || "game",
    opener: entry.via === "exp" ? "__expOpen" : "__openArcadeView", ref: entry.ref || null };
}
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + stableStringify(v[k]); }).join(",") + "}";
}
function fixedVector() {
  var col = [];
  col = record(col, "rankup", "5,000", 300);
  col = record(col, "hunt", "", 100);
  col = record(col, "plate", "plate-x", 200);
  var dup = record(col, "rankup", "5,000", 300);
  var big = [];
  for (var i = 1; i <= 61; i++) big = record(big, "rankup", "d" + i, i);
  var tl = deriveTimeline(
    [{ ts: 200, kind: "league", detail: "chess 3" }, { ts: 100, kind: "rankup", detail: "500" }],
    [{ id: "alb457-x", source: "retro", detail: "shot", ts: 200, date: "1970-01-01", view: "retro", via: "genre" }]);
  var otdItems = [
    { ref: "a", ts: Date.UTC(2025, 2, 5), date: "2025-03-05", kind: "rankup", detail: "" },
    { ref: "b", ts: Date.UTC(2024, 2, 5), date: "2024-03-05", kind: "hunt", detail: "" }];
  return {
    recordOrder: col.map(function (e) { return e.ts + ":" + e.kind; }).join(","),
    recordDupSame: stableStringify(dup) === stableStringify(col),
    capCount: big.length, capOldest: big[big.length - 1].ts,
    tlOrder: tl.items.map(function (x) { return x.ref; }).join(","),
    tlCount: tl.count, tlCanonical: tl.canonical, tlCollected: tl.collected,
    otd: onThisDay(otdItems, "2026-03-05"),
    otdSameYear: onThisDay(otdItems, "2024-03-05"),
    titleKeys: KINDS.map(titleKeyFor).join(","),
    unknownTitle: titleKeyFor("nope")
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, pass: !!ok }); }
  var v = fixedVector();
  ck("record: fixed vector sorts ts-desc [300 rankup, 200 plate, 100 hunt]", v.recordOrder === "300:rankup,200:plate,100:hunt");
  ck("record: duplicate (ts,kind,detail) is idempotent", v.recordDupSame === true);
  ck("record: 61st record drops the oldest, cap 60", v.capCount === 60 && v.capOldest === 2);
  ck("record: cap invariant on a long sweep", (function () { var c = []; for (var i = 0; i < 200; i++) c = record(c, "hunt", "x" + i, i); return c.length <= 60; })());
  ck("record: order invariant on a shuffled sweep", (function () { var c = []; [5, 1, 9, 3, 7].forEach(function (t) { c = record(c, "league", "d" + t, t); }); for (var i = 1; i < c.length; i++) if (c[i - 1].ts < c[i].ts) return false; return true; })());
  ck("record: input list is never mutated", (function () { var inp = [{ ts: 1, kind: "hunt", detail: "" }]; var before = stableStringify(inp); record(inp, "rankup", "x", 2); return stableStringify(inp) === before; })());
  ck("deriveTimeline: tie-break by ref asc on equal ts", v.tlOrder === "alb457-x,canonical-0,canonical-1");
  ck("deriveTimeline: lossless (count = canonical + lab)", v.tlCount === 3 && v.tlCanonical === 2 && v.tlCollected === 1);
  ck("deriveTimeline: aggregation is input-order independent", (function () {
    var a = deriveTimeline([{ ts: 1, kind: "hunt", detail: "" }, { ts: 2, kind: "rankup", detail: "" }], []);
    var b = deriveTimeline([{ ts: 2, kind: "rankup", detail: "" }, { ts: 1, kind: "hunt", detail: "" }], []);
    return stableStringify(a.byKind) === stableStringify(b.byKind) && stableStringify(a.bySource) === stableStringify(b.bySource);
  })());
  ck("onThisDay: most recent past year wins", v.otd.found === true && v.otd.yearsAgo === 1 && v.otd.entry.ref === "a");
  ck("onThisDay: same year is excluded", v.otdSameYear.found === false);
  ck("onThisDay: bad date is rejected", onThisDay([], "2026-13-40").ok === false);
  ck("titleKeyFor: nine kinds map, plate/tourney frozen to highlight, unknown falls back", v.titleKeys === "memRankup,memSuper,memLegend,memLeague,mem777,memYakuman,memHunt,highlight,highlight" && v.unknownTitle === "highlight");
  ck("revisitFor: canonical kinds resolve through KIND_VIEWS, unknown to album", revisitFor({ view: KIND_VIEWS.slots777.view, via: KIND_VIEWS.slots777.via, ref: "canonical-0" }).view === "slots" && (KIND_VIEWS.plate || KIND_VIEWS.highlight).view === "album");
  ck("determinism: derivations repeat identically", stableStringify(deriveTimeline([{ ts: 2, kind: "league", detail: "x" }], [])) === stableStringify(deriveTimeline([{ ts: 2, kind: "league", detail: "x" }], [])));
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { passed: passed, total: checks.length, checks: checks };
}
global.AlbumCoreV2 = { marker: "bn617-core-1", version: "BN-617", cap: CAP, kinds: KINDS.slice(), titleKeys: TITLE_KEYS, kindViews: KIND_VIEWS, sources: SOURCES, record: record, titleKeyFor: titleKeyFor, dateOfTs: dateOfTs, validDate: validDate, deriveTimeline: deriveTimeline, onThisDay: onThisDay, revisitFor: revisitFor, stableStringify: stableStringify, fixedVector: fixedVector, selfTest: selfTest };
})(typeof window !== "undefined" ? window : globalThis);
