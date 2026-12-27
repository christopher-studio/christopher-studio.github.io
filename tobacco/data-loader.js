/* TOBACCO detail-data lazy loader (speed fix, 2026-12-26).
   data.js (10.44MB, all 813 records with every field) was split into
   data-core.js (wall / index / search fields for all records, loaded at boot)
   and data-detail-N.js chunks (reg / history / design / anchors / sources,
   keyed by record id). A chunk is fetched only when a record in it is opened,
   or when the reading view — which scans the history/design of every
   record — is entered. Display content is unchanged; only load timing and
   file structure changed. data.js itself stays in the repo (sw.js precache
   still references it); it is simply no longer loaded by this page. */
(function () {
  "use strict";
  var CHUNK = 68; /* records per detail chunk, by brands array order */
  var brands = (window.TOBACCO && window.TOBACCO.brands) || [];
  var NCH = Math.ceil(brands.length / CHUNK);
  var loaded = {}, loading = {}, waiters = {};
  var indexById = {};
  brands.forEach(function (b, i) { indexById[b.id] = i; });

  function chunkOf(id) {
    var i = indexById[id];
    return (i == null) ? -1 : Math.floor(i / CHUNK);
  }
  function hasDet(id) { var n = chunkOf(id); return n >= 0 && !!loaded[n]; }

  /* Called by each data-detail-N.js chunk: merges its records' detail
     fields into the core records, then releases queued taps. */
  window.__TOB_DET_REG__ = function (n, obj) {
    var map = {};
    brands.forEach(function (b) { map[b.id] = b; });
    for (var id in obj) {
      var b = map[id]; if (!b) continue;
      var d = obj[id];
      for (var k in d) b[k] = d[k];
    }
    loaded[n] = true; loading[n] = false;
    var ws = waiters[n] || []; waiters[n] = [];
    for (var i = 0; i < ws.length; i++) ws[i]();
    checkAll();
  };

  function flushWaiters(n) {
    loading[n] = false;
    var ws = waiters[n] || []; waiters[n] = [];
    for (var i = 0; i < ws.length; i++) ws[i]();
  }

  function ensureChunk(n, cb) {
    if (n < 0 || loaded[n]) { if (cb) cb(); return; }
    if (cb) (waiters[n] = waiters[n] || []).push(cb);
    if (loading[n]) return;
    loading[n] = true;
    var s = document.createElement("script");
    s.src = "data-detail-" + (n + 1) + ".js";
    s.onerror = function () { flushWaiters(n); };
    document.head.appendChild(s);
  }

  var detAll = false, allWaiters = [];
  function checkAll() {
    if (detAll) return;
    for (var n = 0; n < NCH; n++) if (!loaded[n]) return;
    detAll = true;
    var ws = allWaiters; allWaiters = [];
    for (var i = 0; i < ws.length; i++) ws[i]();
  }
  function ensureAll(cb) {
    if (detAll) { if (cb) cb(); return; }
    if (cb) allWaiters.push(cb);
    for (var n = 0; n < NCH; n++) ensureChunk(n, null);
    checkAll();
  }

  /* The reading view is rendered at boot from core data only, so its
     history/design sections are incomplete until every chunk is in.
     Once they are, re-run the app's own render entry (the same one a
     language switch uses) so those sections fill with identical content. */
  var readingDirty = true;
  function inReading() {
    var v = document.getElementById("view-reading");
    return !!(v && v.classList.contains("on"));
  }
  function fixReading() {
    if (detAll && readingDirty && inReading() && window.__STUDIO_APPLY_LANG__) {
      readingDirty = false;
      window.__STUDIO_APPLY_LANG__();
    }
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    /* Detail open: hold the tap until that record's chunk has merged,
       then re-fire the same tap so the app's own [data-open] delegation
       opens the detail exactly as before. */
    var op = t.closest("[data-open]");
    if (op) {
      var id = op.getAttribute("data-open");
      if (id && !hasDet(id) && !op.__tobBypass) {
        e.stopPropagation();
        e.preventDefault();
        ensureChunk(chunkOf(id), function () {
          op.__tobBypass = 1;
          op.click();
          op.__tobBypass = 0;
        });
        return;
      }
    }
    /* Reading-view entry points: the reading sections scan every record's
       history/design, so entering the view loads all remaining chunks. */
    var feat = t.closest("[data-feat]");
    var toReading = t.closest('.tab[data-view="reading"]') || t.closest("[data-hjump]") ||
      (feat && (feat.getAttribute("data-feat") || "").indexOf("anchor:") === 0);
    if (toReading) {
      ensureAll(fixReading);
      setTimeout(fixReading, 60);
    }
  }, true);

  window.__TOB_LAZY__ = { ensureChunk: ensureChunk, ensureAll: ensureAll, hasDet: hasDet, chunkOf: chunkOf };
})();
