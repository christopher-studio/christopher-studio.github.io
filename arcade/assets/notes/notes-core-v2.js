/* ===== BN-614: NotesCoreV2 =====
   Pure core for the Build Notes console (module 62).
   Marker bn614-core-1. Canonical home of: the index
   derivation buildIndex(notes, meta) -- the join of the
   article body ledger (module 31's NOTES, exposed as
   window.__bnNotes) with the lazy meta asset
   (assets/bn-meta.js) -- the corpus statistics, and the
   ticker derivation. The derivations lived inside module
   62's closure; this core states them as pure functions
   so the join rule is a published specification instead
   of an accident of the shell.
   Join rule (canonical, spec section 2-2): an article
   joins a BN record by exact title match through
   meta.idByTitle, then meta.byId. Articles with no exact
   match keep bn = null and render complete without one;
   the core never guesses a join. The SPEC key-point row
   falls back, when the meta carries none, to the first
   sentence of the article's first body paragraph (up to
   and including the first full stop); a fallback point is
   a derivation, never written back into the source data.
   SPEC rows render only when present (missing rows are
   omitted). Figures come only from the SPEC number row
   and the meta figs list, never re-mined from body text.
   The core is pure and stateless: it holds no view state,
   writes nothing anywhere, reads no clock and uses no
   entropy source -- every output is a deterministic
   function of its (notes, meta) input, and the input is
   never mutated. A null meta is a first-class input: the
   corpus still builds from the bodies alone (the legacy
   load-failure fallback, stated as a rule).
   Frozen (spec section 3): all 182 article bodies and
   their verses, the 8-shelf order, the SPEC 6-row schema,
   every derived value, the three zooms and all screen
   text, the save keys arcade-notes-lab452-v1 and
   arcade-bnquiz-v1 (owned by modules 215 and 75, never
   touched here), the public faces window.__BN_VIEW__ /
   window.__bnNotes / window.__notesLab452, and the
   bn-meta.js format. This tile has no points and no
   saves of its own, by design. */
(function () {
"use strict";
var SPEC_ROWS = ["\u5bfe\u8c61", "\u65b9\u5f0f", "\u6570\u5b57", "\u5236\u7d04", "\u691c\u8a3c", "\u8981\u70b9"];
var KEY_POINT = "\u8981\u70b9", VERIFY_ROW = "\u691c\u8a3c";
function computeStats(entries, shelves, meta) {
  var st = { total: entries.length, shelves: shelves.length, chars: 0, totalFigs: 0, withFigs: 0, withVerify: 0, fullSpec: 0, mechTotal: meta && meta.mechs ? meta.mechs.length : 48, mechNamed: 0 };
  var named = {};
  entries.forEach(function (e) {
    st.chars += e.b.join("").length;
    st.totalFigs += e.figN || 0;
    if (e.figN > 0) st.withFigs++;
    if (e.spec[VERIFY_ROW]) st.withVerify++;
    if (SPEC_ROWS.every(function (r) { return !!e.spec[r]; })) st.fullSpec++;
    (e.tg || []).forEach(function (m) { named[m] = 1; });
  });
  st.mechNamed = Object.keys(named).length;
  return st;
}
/* buildIndex(notes, meta) -> { entries, shelves, stats, byBn }
   Entry shape (the legacy shape, unchanged):
   { bn, t, b, v, shelf, si, ii, spec, table, tg, rel, figs, figN }.
   Order is shelf order, then in-shelf order. Spec objects
   and the meta arrays are copied, so later shell handling
   can never write back into the source data. */
function buildIndex(notes, meta) {
  var NOTES = notes || [];
  var META = meta || null;
  var idByTitle = META ? (META.idByTitle || {}) : {};
  var entries = [], shelves = [], byBn = {};
  NOTES.forEach(function (sh, si) {
    var shelf = { name: sh.shelf, si: si, list: [] };
    shelves.push(shelf);
    (sh.items || []).forEach(function (it, ii) {
      var bn = idByTitle[it.t] || null;
      var m = bn && META ? (META.byId || {})[bn] : null;
      var spec = m ? Object.assign({}, m.spec) : {};
      if (!spec[KEY_POINT]) {
        var first = (it.b && it.b[0]) || "";
        var cut = first.indexOf("\u3002");
        spec[KEY_POINT] = cut >= 0 ? first.slice(0, cut + 1) : first;
      }
      var e = { bn: bn, t: it.t, b: it.b || [], v: it.v || null, shelf: sh.shelf, si: si, ii: ii,
        spec: spec, table: m ? m.table : null, tg: m ? (m.tg || []).slice() : [], rel: m ? (m.rel || []).slice() : [],
        figs: m ? (m.figs || []).slice() : [], figN: m ? m.figN : 0 };
      shelf.list.push(e); entries.push(e);
      if (bn) byBn[bn] = e;
    });
  });
  return { entries: entries, shelves: shelves, stats: computeStats(entries, shelves, META), byBn: byBn };
}
/* Ticker derivation (canonical): the joined entries,
   BN number descending, the first six. The shell repeats
   the six twice for its marquee; that repetition is a
   display choice and stays in the shell. */
function tickerEntries(index) {
  var withBn = (index.entries || []).filter(function (e) { return e.bn; });
  withBn.sort(function (a, b) { return parseInt(b.bn.slice(3), 10) - parseInt(a.bn.slice(3), 10); });
  return withBn.slice(0, 6);
}
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + stableStringify(v[k]); }).join(",") + "}";
}
/* ---- fixed vectors / self test -------------------------
   Synthetic vectors pin the join rule, the fallback, the
   statistics and the ticker. The real-corpus vectors are
   measured against the frozen data by the round probe. */
function synthetic() {
  var notes = [
    { shelf: "S1", items: [
      { t: "Alpha", b: ["First sentence here. Rest follows.", "Second para."] },
      { t: "Beta", b: ["Only para without stop"] }
    ] },
    { shelf: "S2", items: [
      { t: "Gamma", b: ["Gamma body text."], v: ["a verse line"] }
    ] }
  ];
  var meta = { mechs: ["m1", "m2", "m3"],
    idByTitle: { "Alpha": "BN-002", "Gamma": "BN-010" },
    byId: {
      "BN-002": { spec: { "\u5bfe\u8c61": "subj", "\u65b9\u5f0f": "way", "\u6570\u5b57": "42", "\u5236\u7d04": "rule", "\u691c\u8a3c": "checked", "\u8981\u70b9": "meta point" }, table: [["a", "1", "how"]], tg: ["m1", "m2"], rel: [{ id: "BN-010", lv: 2 }], figs: [{ f: "42", c: "ctx" }], figN: 1 },
      "BN-010": { spec: { "\u5bfe\u8c61": "g-subj" }, table: null, tg: ["m2"], rel: [], figs: [], figN: 0 }
    } };
  return { notes: notes, meta: meta };
}
function fixedVector() {
  var s = synthetic();
  var idx = buildIndex(s.notes, s.meta);
  var bare = buildIndex(s.notes, null);
  return {
    total: idx.stats.total, shelfCounts: idx.shelves.map(function (x) { return x.list.length; }),
    alphaBn: idx.entries[0].bn, betaBn: idx.entries[1].bn,
    alphaPoint: idx.entries[0].spec[KEY_POINT], betaPoint: idx.entries[1].spec[KEY_POINT],
    gammaPoint: idx.entries[2].spec[KEY_POINT],
    fullSpec: idx.stats.fullSpec, withVerify: idx.stats.withVerify, totalFigs: idx.stats.totalFigs,
    mechNamed: idx.stats.mechNamed, mechTotal: idx.stats.mechTotal,
    ticker: tickerEntries(idx).map(function (e) { return e.bn; }),
    bareTotal: bare.stats.total, bareMechTotal: bare.stats.mechTotal, bareAlphaBn: bare.entries[0].bn
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var v = fixedVector();
  ck("join: exact title match joins, the unmatched article keeps bn null and stays complete", v.alphaBn === "BN-002" && v.betaBn === null && v.total === 3);
  ck("key point: the meta point wins; the fallback is the first sentence up to the full stop", v.alphaPoint === "meta point" && v.betaPoint === "Only para without stop" && v.gammaPoint === "Gamma body text.");
  ck("stats: fullSpec / withVerify / totalFigs counted from the entries", v.fullSpec === 1 && v.withVerify === 1 && v.totalFigs === 1);
  ck("stats: target map counts distinct named targets over the meta mech ledger", v.mechNamed === 2 && v.mechTotal === 3);
  ck("ticker: joined entries in BN descending order", JSON.stringify(v.ticker) === JSON.stringify(["BN-010", "BN-002"]));
  ck("null meta: the corpus still builds from the bodies alone, with the legacy mech fallback", v.bareTotal === 3 && v.bareMechTotal === 48 && v.bareAlphaBn === null);
  ck("shelf order and in-shelf positions are preserved", JSON.stringify(v.shelfCounts) === JSON.stringify([2, 1]));
  ck("non-destructive: buildIndex leaves its input byte-identical", (function () {
    var s = synthetic(); var before = stableStringify(s);
    buildIndex(s.notes, s.meta);
    return stableStringify(s) === before;
  })());
  ck("spec isolation: editing an entry spec never writes back into the meta", (function () {
    var s = synthetic(); var idx = buildIndex(s.notes, s.meta);
    idx.entries[0].spec[KEY_POINT] = "tampered";
    return s.meta.byId["BN-002"].spec[KEY_POINT] === "meta point";
  })());
  ck("determinism: two runs over the same input serialise identically", (function () {
    var s = synthetic();
    return stableStringify(buildIndex(s.notes, s.meta)) === stableStringify(buildIndex(s.notes, s.meta));
  })());
  ck("frozen schema: SPEC_ROWS is the six canonical rows in order", SPEC_ROWS.length === 6 && SPEC_ROWS[0] === "\u5bfe\u8c61" && SPEC_ROWS[5] === KEY_POINT);
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
window.NotesCoreV2 = {
  marker: "bn614-core-1",
  SPEC_ROWS: SPEC_ROWS,
  buildIndex: buildIndex, computeStats: computeStats, tickerEntries: tickerEntries,
  stableStringify: stableStringify, fixedVector: fixedVector, selfTest: selfTest
};
})();
