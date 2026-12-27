/* FILM speed fix (2026-12-26, staged — not yet published):
   films-data-1..3.js (8.95MB, parser-blocking) is split into
   films-core.js (boot fields for all 694 films + a dictionary-encoded
   provider-NAME index) and films-detail-1..12.js (detail fields, keyed by
   TMDB id, 58 films per chunk). This loader:
   1. expands the provider-name index into a name-only providers object at
      parse time, so boot code that reads provider NAMES (ALL_CC, facet
      counts, the media fan, the provider-name filter) behaves exactly as
      before. The detail chunk overwrites it with the exact original
      categorized providers object when the film's chunk is merged.
   2. merges a detail chunk into window.__CINEMA_FILMS__ when it arrives
      (window.__FILM_DET_REG__ is the chunks' entry point).
   3. loads chunks on demand only:
      - a tap that would open a film's detail (wall/list card, cylinder
        poster, [data-openid], detail-internal [data-rel] hop) is held in
        the capture phase until that film's chunk has merged, then the
        same element is re-clicked so the app's own handler opens it;
      - the first search input/focus loads ALL chunks (full-text search
        reads detail fields), then re-renders;
      - opening the "tonight" fold loads ALL chunks (its pick shows an
        overview excerpt), then re-renders;
      - a #a=<id> address deeplink starts its chunk immediately, and if
        the detail sheet opened before the merge, the film's card is
        re-clicked after the merge so the sheet re-renders complete.
   No background prefetch: nothing is fetched at boot. */
(function () {
  "use strict";
  var FILMS = window.__CINEMA_FILMS__ || [];
  var NAMES = window.__FILM_PROV_NAMES__ || [];
  var CHUNK = 58, NCH = 12;

  /* ---- 1. provider-name expansion (parse time, synchronous) ---- */
  for (var i = 0; i < FILMS.length; i++) {
    var f = FILMS[i], prov = f.prov;
    if (prov) {
      var out = {};
      for (var cc in prov) {
        out[cc] = { flatrate: prov[cc].map(function (ix) { return NAMES[ix]; }) };
      }
      f.providers = out;
      delete f.prov;
    }
  }

  /* ---- 2. chunk registry / merge ---- */
  var byId = {};
  FILMS.forEach(function (f, ix) { byId[f.tmdb] = { f: f, chunk: Math.floor(ix / CHUNK) }; });
  var state = {}; // chunkIdx -> {loaded, promise}
  window.__FILM_DET_STATE__ = state;

  window.__FILM_DET_REG__ = function (n, obj) {
    for (var id in obj) {
      var slot = byId[id];
      if (slot) { for (var k in obj[id]) slot.f[k] = obj[id][k]; }
    }
    if (state[n]) state[n].loaded = true;
  };

  function loadChunk(n) {
    if (state[n] && (state[n].loaded || state[n].promise)) return state[n].promise || Promise.resolve();
    var st = state[n] = { loaded: false, promise: null };
    st.promise = new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = "films-detail-" + (n + 1) + ".js";
      s.onload = function () { st.loaded = true; resolve(); };
      s.onerror = function () { st.promise = null; resolve(); }; // a later tap retries
      (document.head || document.documentElement).appendChild(s);
    });
    return st.promise;
  }
  function ensureFor(id) {
    var slot = byId[id];
    if (!slot) return Promise.resolve();
    if (state[slot.chunk] && state[slot.chunk].loaded) return Promise.resolve();
    return loadChunk(slot.chunk);
  }
  var allPromise = null;
  function ensureAll() {
    if (!allPromise) {
      var ps = [];
      for (var n = 0; n < NCH; n++) ps.push(loadChunk(n));
      allPromise = Promise.all(ps);
    }
    return allPromise;
  }
  function refresh() {
    try {
      if (window.__CINEMA_TEST__ && window.__CINEMA_TEST__.setState) { window.__CINEMA_TEST__.setState({}); return; }
    } catch (e) {}
    var q = document.getElementById("q");
    if (q) q.dispatchEvent(new Event("input", { bubbles: true }));
  }
  window.__FILM_ENSURE__ = { for: ensureFor, all: ensureAll };

  /* ---- 3a. hold detail-opening taps until the chunk has merged ---- */
  function openTarget(el) {
    if (!el || !el.closest) return null;
    var rel = el.closest("[data-rel]");
    if (rel) return { el: rel, id: +rel.getAttribute("data-rel") };
    var oid = el.closest("[data-openid]");
    if (oid) return { el: oid, id: +oid.getAttribute("data-openid") };
    var cyl = el.closest("[data-cylid]");
    if (cyl) return { el: cyl, id: +cyl.getAttribute("data-cylid") };
    var open = el.closest('[data-act="open"]');
    if (open) {
      var card = open.closest("[data-id]");
      if (card) return { el: open, id: +card.getAttribute("data-id") };
    }
    return null;
  }
  document.addEventListener("click", function (e) {
    var t = openTarget(e.target);
    if (!t || !byId[t.id]) return;
    var slot = byId[t.id];
    if (state[slot.chunk] && state[slot.chunk].loaded) return;
    e.preventDefault();
    e.stopPropagation();
    ensureFor(t.id).then(function () { t.el.click(); });
  }, true);

  /* ---- 3b. full-text search + tonight fold need every detail field ---- */
  document.addEventListener("input", function (e) {
    if (e.target && e.target.id === "q") ensureAll().then(refresh);
  }, true);
  document.addEventListener("focus", function (e) {
    if (e.target && e.target.id === "q") ensureAll();
  }, true);
  document.addEventListener("click", function (e) {
    var x = e.target && e.target.closest ? e.target.closest('[data-xfold="xTonight"]') : null;
    if (x) ensureAll().then(refresh);
  }, true);

  /* ---- 3c. #a=<id> address deeplink: start the chunk now; if the sheet
         opened before the merge, re-open it complete after the merge ---- */
  function hashId() {
    var m = /^#a=(-?[0-9a-z]+)(?:\.([a-z]+))?$/.exec(location.hash || "");
    if (!m) return null;
    var id = parseInt(m[1].replace(/^-/, ""), 36);
    if (m[1].charAt(0) === "-") id = -id;
    return id;
  }
  var hid = hashId();
  if (hid != null && byId[hid]) {
    ensureFor(hid).then(function () {
      var det = document.getElementById("detail");
      if (det && det.classList.contains("on")) {
        var note = det.querySelector(".tmdb-note");
        var mm = note ? /TMDB ID\s+(\d+)/.exec(note.textContent || "") : null;
        if (mm && Math.abs(hid) === +mm[1]) {
          var tile = document.querySelector('.wcard[data-id="' + hid + '"] [data-act="open"]')
            || document.querySelector('[data-openid="' + hid + '"]');
          if (tile) tile.click();
        }
      }
    });
  }
})();
