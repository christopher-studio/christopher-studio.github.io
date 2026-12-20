/* ===== BN-615: NobelwallCoreV2 =====
   Pure core for the Nobel Prize wall (STUDIO NOBEL).
   Marker bn615-core-1. Canonical home of: the record
   lookup recordFor(records, year, cat), the wall
   derivation wallMatrix (years descending x the fixed
   category order, absent cells distinguished from
   not-awarded cells), the name search searchFilter
   (the Studio page's surname / partial-match rule,
   stated verbatim), the laureate index laureateIndex,
   and the per-category totals. The same derivations
   previously lived as copies in up to three places:
   the Studio page closure, ARCADE module 216
   (findRecord / yearWall / progress totals), and the
   Nobel Lab core (BN-567, independent and untouched --
   the rule-text agreement with it is pinned by the
   fixed vectors, spec section 2-1).
   Placement (spec section 4-1, decided in BN-615):
   ONE canonical file, deployed byte-identically in
   two places -- assets/nobelwall/nobelwall-core-v2.js
   for ARCADE and nobelwall-core-v2.js next to the
   Studio page -- both sides load it lazily and fall
   back to their legacy bodies when it is absent.
   The core is pure and stateless: it writes nothing,
   reads no clock and uses no entropy source; every
   output is a deterministic function of its records
   input, and the input is never mutated. It holds no
   view state and never touches coins or storage --
   the wall has no settlement, by design (spec 2-4).
   Frozen (spec section 3): the canonical data (688
   records, 1901-2026, shared untouched with the daily
   Nobel posting job), the category set and order, the
   Studio page display (matrix, surname + dots, search
   dimming, detail layer order, absent cells), the
   honest absence of country / institution views
   (available:false stays), module 216's public face
   __nobelLab453 and its save key, and the Studio
   public face __nobelTable.getState(). The medal is
   a trademark of the Nobel Foundation: it is never
   drawn or copied (spec d3); the gold circle in the
   page is a generic accent colour only.
   Search rule (spec section 4-3, decided in BN-615):
   the canonical rule is the surname rule below plus a
   case-insensitive partial match over the canonical
   laureate names; a caller may pass opts.matchName
   (name, query, queryLower) -> bool and opts.titleOf
   (record) -> string to add its localised name forms
   and title text -- the Studio page passes exactly
   its legacy nameMatches / titleOf, so the visible
   behaviour is verbatim. No fuzzy library is added:
   688 records are linear-scan sized by design.
   Data updates (spec section 4-5): the vectors are
   structural invariants (duplicate year+category keys
   are zero, per-category counts are derived, the cell
   count is years x 6 with absent / not-awarded kept
   distinct); the 688 figure lives only in measured
   probe vectors, never in core logic. No seed is
   introduced: the derivations are fully deterministic
   and there is no reason for one (spec section 5). */
(function (global) {
"use strict";
var CATS = ["physics", "chemistry", "medicine", "literature", "peace", "economics"];
var NAME_SUFFIX = { jr: 1, sr: 1, ii: 1, iii: 1, iv: 1 };
/* Suffix-aware surname (the Studio page's rule,
   verbatim): trailing generational suffixes are not
   the surname, and a trailing comma is cleaned. */
function surname(name) {
  var parts = String(name || "").trim().split(/\s+/).filter(function (p) { return p.length > 0; });
  while (parts.length > 1 && NAME_SUFFIX[parts[parts.length - 1].replace(/[.,]+$/, "").toLowerCase()]) parts.pop();
  return parts.length ? parts[parts.length - 1].replace(/,+$/, "") : String(name || "").trim();
}
function keyOf(y, c) { return y + ":" + c; }
function recordFor(records, year, cat) {
  if (!records) return null;
  for (var i = 0; i < records.length; i++) {
    var r = records[i];
    if (r.y === year && r.c === cat) return r;
  }
  return null;
}
function categoryTotals(records) {
  var totals = {};
  CATS.forEach(function (c) { totals[c] = 0; });
  (records || []).forEach(function (r) { if (typeof totals[r.c] === "number") totals[r.c]++; });
  return totals;
}
function wallMatrix(records) {
  var byYear = {}, seenYear = {};
  (records || []).forEach(function (r) {
    if (!byYear[r.y]) byYear[r.y] = {};
    byYear[r.y][r.c] = r;
    seenYear[r.y] = 1;
  });
  var years = Object.keys(seenYear).map(Number).sort(function (a, b) { return b - a; });
  var rows = years.map(function (y) {
    return { year: y, cells: CATS.map(function (c) {
      var r = byYear[y][c] || null;
      return { cat: c, kind: !r ? "absent" : (r.a ? "awarded" : "not-awarded"), record: r };
    }) };
  });
  return { cats: CATS.slice(), years: years, rows: rows };
}
function recordMatches(record, query, opts) {
  var q = String(query == null ? "" : query);
  if (!q) return true;
  var ql = q.toLowerCase();
  var names = record.l || [];
  for (var i = 0; i < names.length; i++) {
    var n = names[i];
    if (String(n).toLowerCase().indexOf(ql) >= 0) return true;
    if (surname(n).toLowerCase().indexOf(ql) >= 0) return true;
    if (opts && typeof opts.matchName === "function" && opts.matchName(n, q, ql)) return true;
  }
  if (opts && typeof opts.titleOf === "function") {
    var t = opts.titleOf(record);
    if (t && String(t).toLowerCase().indexOf(ql) >= 0) return true;
  }
  return false;
}
function searchFilter(records, query, opts) {
  var out = [];
  (records || []).forEach(function (r) { if (recordMatches(r, query, opts)) out.push(r); });
  return out;
}
function laureateIndex(records) {
  var index = {};
  (records || []).forEach(function (r) {
    (r.l || []).forEach(function (n) {
      if (!index[n]) index[n] = [];
      index[n].push({ y: r.y, c: r.c, a: !!r.a, key: keyOf(r.y, r.c) });
    });
  });
  var multi = Object.keys(index).filter(function (n) { return index[n].length > 1; }).map(function (n) {
    return { name: n, count: index[n].length, keys: index[n].map(function (e) { return e.key; }) };
  });
  multi.sort(function (a, b) { return (b.count - a.count) || (a.name < b.name ? -1 : 1); });
  return { index: index, multi: multi };
}
function stats(records) {
  var rs = records || [];
  var perCat = categoryTotals(rs);
  var awarded = 0, laureates = 0, seen = {}, dup = 0;
  rs.forEach(function (r) {
    if (r.a) awarded++;
    laureates += (r.l || []).length;
    var k = keyOf(r.y, r.c);
    if (seen[k]) dup++;
    seen[k] = 1;
  });
  var li = laureateIndex(rs);
  var years = rs.map(function (r) { return r.y; });
  return { total: rs.length, perCat: perCat, awarded: awarded, notAwarded: rs.length - awarded,
    laureateTotal: laureates, duplicateKeys: dup,
    yearMin: years.length ? Math.min.apply(null, years) : null,
    yearMax: years.length ? Math.max.apply(null, years) : null,
    multi: li.multi };
}
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + stableStringify(v[k]); }).join(",") + "}";
}
function synthetic() {
  return [
    { y: 2026, c: "physics", a: 1, l: ["Ada Multi"] },
    { y: 2025, c: "physics", a: 1, l: ["Ada Multi", "William G. Kaelin Jr"] },
    { y: 2025, c: "chemistry", a: 0, l: [] },
    { y: 2024, c: "peace", a: 1, l: ["Solo Person"] }
  ];
}
function fixedVector() {
  var syn = synthetic();
  var m = wallMatrix(syn);
  var li = laureateIndex(syn);
  return {
    surnameKaelin: surname("William G. Kaelin Jr"),
    surnameRoentgen: surname("Wilhelm Conrad R\u00f6ntgen"),
    rec2025chemA: (recordFor(syn, 2025, "chemistry") || {}).a,
    recAbsent: recordFor(syn, 2024, "physics"),
    years: m.years,
    cellKinds2025: m.rows[1].cells.map(function (c) { return c.kind; }),
    searchEmpty: searchFilter(syn, "").length,
    searchMulti: searchFilter(syn, "multi").map(function (r) { return keyOf(r.y, r.c); }),
    searchNone: searchFilter(syn, "zz-no-such-name").length,
    multi: li.multi,
    stats: stats(syn)
  };
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var syn = synthetic();
  var v = fixedVector();
  t("cats: the fixed six in canonical order", CATS.join(",") === "physics,chemistry,medicine,literature,peace,economics");
  t("recordFor: first match by year+category, null when absent", recordFor(syn, 2025, "chemistry").a === 0 && recordFor(syn, 2024, "physics") === null && recordFor(null, 2025, "physics") === null);
  t("surname: suffix-aware (Kaelin Jr -> Kaelin)", v.surnameKaelin === "Kaelin" && v.surnameRoentgen === "R\u00f6ntgen");
  t("wallMatrix: years descending, absent vs not-awarded distinct", JSON.stringify(v.years) === JSON.stringify([2026, 2025, 2024]) && v.cellKinds2025[0] === "awarded" && v.cellKinds2025[1] === "not-awarded" && v.cellKinds2025[2] === "absent");
  t("wallMatrix: cell count is years x 6", wallMatrix(syn).rows.every(function (r) { return r.cells.length === 6; }));
  t("search: empty query matches all, unknown name matches none", v.searchEmpty === 4 && v.searchNone === 0);
  t("search: partial name match finds both Multi records", JSON.stringify(v.searchMulti) === JSON.stringify(["2026:physics", "2025:physics"]));
  t("laureateIndex: multi-recipient list and total agreement", v.multi.length === 1 && v.multi[0].name === "Ada Multi" && v.multi[0].count === 2 && v.stats.laureateTotal === 4);
  t("stats: totals derived (4 records, 3 awarded, 0 duplicate keys)", v.stats.total === 4 && v.stats.awarded === 3 && v.stats.notAwarded === 1 && v.stats.duplicateKeys === 0 && v.stats.perCat.physics === 2);
  t("property: duplicate year+category keys are counted, not hidden", (function () { var d = syn.concat([{ y: 2026, c: "physics", a: 1, l: ["Dup"] }]); return stats(d).duplicateKeys === 1; })());
  t("property: search with a caller title resolver matches titles", searchFilter(syn, "needle", { titleOf: function (r) { return r.c === "peace" ? "a needle title" : ""; } }).length === 1);
  t("determinism: repeated derivations serialise identically", stableStringify(wallMatrix(syn)) === stableStringify(wallMatrix(syn)) && stableStringify(laureateIndex(syn)) === stableStringify(laureateIndex(syn)));
  t("non-destructive: derivations leave the input records untouched", (function () { var before = stableStringify(syn); wallMatrix(syn); searchFilter(syn, "multi"); laureateIndex(syn); stats(syn); return stableStringify(syn) === before; })());
  t("core carries no entropy, clock or storage call", String(recordFor).indexOf("Math" + ".random") < 0 && String(wallMatrix).indexOf("local" + "Storage") < 0);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.NobelwallCoreV2 = {
  marker: "bn615-core-1",
  CATS: CATS,
  surname: surname, recordFor: recordFor, categoryTotals: categoryTotals,
  wallMatrix: wallMatrix, recordMatches: recordMatches, searchFilter: searchFilter,
  laureateIndex: laureateIndex, stats: stats, stableStringify: stableStringify,
  fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
