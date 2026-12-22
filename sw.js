/* STUDIO offline service worker (2026-12-21) — root scope "/".
   One worker for the whole christopher-studio.github.io origin.
   The ARCADE subtree (/arcade/) keeps its own worker (arcade/sw.js);
   the longest-scope match wins there, so arcade pages never see this
   file's fetch handler.

   Policy — "cache the rooms you visit" (owner decision 2026-12-21):
   nothing is precached in bulk. Whatever a visit loads is stored, so a
   room that has been opened once keeps working offline.

   Freshness contract (the anti-stale rule):
   - Navigations (HTML) and scripts / JSON data are NETWORK-FIRST.
     Online, the newest published bytes always win — the daily portal
     refresh (04:30) and BRAIN updates can never be masked by a cache.
     The cache copy is only the offline fallback.
   - Styles, images, fonts and audio are stale-while-revalidate: the
     cached copy renders instantly, a background fetch refreshes it,
     and the next load is current. A stale picture is harmless; a stale
     page or data file is not, which is why they are treated apart.
   - Cross-origin media (TMDB posters, Google Fonts) is cached at
     display time only, in a separate size-capped cache.

   Room precache (v2, owner decision 2026-12-22 "②"): once the portal
   has been opened online, this worker downloads every room's page and
   data files (JS/JSON/CSS — no images) in the background, in small
   resumable rounds, so all rooms open offline afterwards. Rounds run
   inside waitUntil of successful navigations: the portal navigation
   starts the process, any later successful navigation resumes it,
   and a round never delays the page it rides on. Precached entries
   are ordinary CORE entries, so the freshness contract above applies
   unchanged — online, network-first still wins over the precache.
   A URL that answers with an HTTP error three times is given up for
   this version (recorded in the state entry) instead of blocking
   completion; a network failure (offline) just pauses the round.
   The ARCADE subtree is NOT precached here: /arcade/ requests are
   controlled by arcade/sw.js (longest scope match), which precaches
   its own shell at its own install and keeps its own freshness
   contract — it stays visit-driven by design.

   Progress reporting (v3, owner decision 2026-12-22): the HOW TO
   panel's offline gauge asks this worker for the real saving state.
   A "studio-progress-query" message is answered with a fresh count
   of PRECACHE_URLS against the CORE cache on this device (plus the
   completion flag), so the number is the state right now — after a
   reopen, and offline too. The same snapshot is also written into
   the cache after every round (PRECACHE_PROGRESS) for readers that
   cannot message the worker. The percent is count-based by design;
   byte counts are not tracked.

   ANIME room (v4, 2026-12-22): the anime atlas joined the precache
   inventory (6 URLs, 2,004,605 bytes measured on the bundle files),
   bringing the list to 108 URLs / approx. 75.58 MB. No other change
   to the list or the policy.

   Versioning: bump VERSION whenever this file changes. On activate,
   every older "studio-*" cache is deleted; other workers' caches
   (arcade-pwa-*) are never touched. */
var VERSION = "v4";
var CORE = "studio-core-" + VERSION;
var XDOM = "studio-xdom-" + VERSION;
var XDOM_LIMIT = 400;
var MED_INDEX = "/medicine-guide/";
var MED_EMERGENCY = "/medicine-guide/emergency.html";

self.addEventListener("install", function (ev) {
  /* Almost no precache: caching is visit-driven. The single exception
     is the portal shell "/". The page that registers this worker is
     navigated to BEFORE the worker exists, so its document can never
     be stored by the fetch handler on that first visit — and the
     portal is the hub every other room hangs off. One file, cached at
     install; every room page itself is still cached by visiting it. */
  ev.waitUntil(
    caches.open(CORE).then(function (c) { return c.add("/"); })
      .catch(function () {})
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (ev) {
  ev.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf("studio-") === 0 && k !== CORE && k !== XDOM) return caches.delete(k);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function putIn(cacheName, req, res) {
  if (!res || !(res.ok || res.type === "opaque")) return Promise.resolve();
  var copy = res.clone();
  return caches.open(cacheName).then(function (c) { return c.put(req, copy); }).catch(function () {});
}

function trimCache(cacheName, limit) {
  return caches.open(cacheName).then(function (c) {
    return c.keys().then(function (keys) {
      if (keys.length <= limit) return null;
      return Promise.all(keys.slice(0, keys.length - limit).map(function (k) { return c.delete(k); }));
    });
  }).catch(function () {});
}

/* Network-first: fresh bytes online, cache offline. Used for pages and
   for script/JSON data so a publish is visible on the very next load. */
function networkFirst(ev, req) {
  var fetched = fetch(req).then(function (res) {
    if (res && res.ok) {
      ev.waitUntil(putIn(CORE, req, res));
      maybeCacheEmergency(ev, req);
      ev.waitUntil(precacheRound(req));
    }
    return res;
  });
  return fetched.catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return Response.error();
    });
  });
}

/* The medicine guide's emergency card is the one page that matters
   most offline: cache it alongside the guide itself, first visit. */
function maybeCacheEmergency(ev, req) {
  try {
    var u = new URL(req.url);
    if (u.pathname !== MED_INDEX && u.pathname !== MED_INDEX + "index.html") return;
    ev.waitUntil(
      caches.open(CORE).then(function (c) {
        return c.match(MED_EMERGENCY).then(function (hit) {
          if (hit) return null;
          return c.add(MED_EMERGENCY);
        });
      }).catch(function () {})
    );
  } catch (e) {}
}

/* Stale-while-revalidate for media/styles: instant render from cache,
   background refresh lands the new bytes for the next load. */
function staleWhileRevalidate(ev, req, cacheName, trim) {
  return caches.match(req, { ignoreSearch: true }).then(function (hit) {
    var refresh = fetch(req).then(function (res) {
      if (res && (res.ok || res.type === "opaque")) {
        var p = putIn(cacheName, req, res);
        if (trim) p = p.then(function () { return trimCache(cacheName, XDOM_LIMIT); });
        ev.waitUntil(p);
      }
      return res;
    }).catch(function () { return null; });
    if (hit) {
      ev.waitUntil(refresh);
      return hit;
    }
    return refresh.then(function (res) { return res || Response.error(); });
  });
}


/* ---- Room precache (v2, progress reporting added in v3) --------------
   PRECACHE_URLS is the full inventory of every room's page + data
   files, measured on the live origin on 2026-12-22 (108 URLs,
   approx. 75.58 MB — the original 102 entries GET-verified 200;
   the 6 ANIME entries added in v4 measured on the publish bundle,
   2,004,605 bytes; see the lane record).
   Images are deliberately absent: they keep arriving visit-driven
   through the SWR path, exactly as before. */
var PRECACHE_URLS = [
  "/anime/",
  "/anime/app.js",
  "/anime/data.js",
  "/anime/manifest.webmanifest",
  "/anime/songs-data.js",
  "/anime/study-data.js",
  "/brain/",
  "/brain/assets/brain-data.js",
  "/brain/assets/brain-features.js",
  "/brain/assets/brain-lenses.js",
  "/brain/assets/brain-review.js",
  "/brain/assets/brain-shell-data.js",
  "/brain/assets/earth-data.js",
  "/brain/assets/library-data.js",
  "/brain/assets/library-i18n-de-2.js",
  "/brain/assets/library-i18n-de.js",
  "/brain/assets/library-i18n-en-2.js",
  "/brain/assets/library-i18n-en.js",
  "/brain/assets/library-i18n-es-2.js",
  "/brain/assets/library-i18n-es.js",
  "/brain/assets/library-i18n-fr-2.js",
  "/brain/assets/library-i18n-fr.js",
  "/brain/assets/library-i18n-it-2.js",
  "/brain/assets/library-i18n-it.js",
  "/brain/assets/library-i18n-ko-2.js",
  "/brain/assets/library-i18n-ko.js",
  "/brain/assets/library-i18n-pt-2.js",
  "/brain/assets/library-i18n-pt.js",
  "/brain/assets/library-i18n-zh-2.js",
  "/brain/assets/library-i18n-zh.js",
  "/brain/assets/library-i18n-zht-2.js",
  "/brain/assets/library-i18n-zht.js",
  "/brain/assets/nobel-cards.js",
  "/brain/assets/stars-data.js",
  "/brain/manifest.webmanifest",
  "/cocktails/",
  "/cocktails/manifest.webmanifest",
  "/fillers/",
  "/film/",
  "/film/enrich-data.js",
  "/film/films-data-1.js",
  "/film/films-data-2.js",
  "/film/films-data-3.js",
  "/film/films-meta.js",
  "/film/lens-data.js",
  "/film/lens2-data.js",
  "/film/manifest.webmanifest",
  "/film/study-data.js",
  "/free-atlas/",
  "/free-atlas/atlas-img.js",
  "/free-atlas/manifest.webmanifest",
  "/manifest.webmanifest",
  "/manner/",
  "/manner/app.js",
  "/manner/data.js",
  "/manner/manifest.webmanifest",
  "/medicine-guide/",
  "/medicine-guide/emergency.html",
  "/medicine-guide/guide.js",
  "/medicine-guide/ing.js",
  "/medicine-guide/lens.js",
  "/medicine-guide/pkgimg.js",
  "/medicine-guide/qbank-i18n.js",
  "/medicine-guide/supp.js",
  "/medicine-guide/suppimg.js",
  "/medicine-guide/version.json",
  "/medicine-guide/xstr.js",
  "/medicine-guide/xtr.js",
  "/papers/",
  "/papers/manifest.webmanifest",
  "/papers/papers-data.js",
  "/papers/papers-details-2.js",
  "/papers/papers-details.js",
  "/papers/papers-lens.js",
  "/papers/papers-lens2.js",
  "/papers/papers-review.js",
  "/passages-data.js",
  "/photo-coach/",
  "/photo-coach/manifest.webmanifest",
  "/photo-wall/",
  "/photo-wall/glass.js",
  "/photo-wall/i18n/pw-i18n-de.js",
  "/photo-wall/i18n/pw-i18n-en.js",
  "/photo-wall/i18n/pw-i18n-es.js",
  "/photo-wall/i18n/pw-i18n-fr.js",
  "/photo-wall/i18n/pw-i18n-it.js",
  "/photo-wall/i18n/pw-i18n-ko.js",
  "/photo-wall/i18n/pw-i18n-pt.js",
  "/photo-wall/i18n/pw-i18n-zh.js",
  "/photo-wall/i18n/pw-i18n-zht.js",
  "/photo-wall/manifest.js",
  "/photo-wall/manifest.webmanifest",
  "/photo-wall/photo-lens.js",
  "/photo-wall/photo-lens2.js",
  "/photo-wall/photo-review-data.js",
  "/photo-wall/photo-review.js",
  "/portal-index-ext.js",
  "/portal-index.js",
  "/signs/",
  "/sound/",
  "/sound/app.js",
  "/sound/data.js",
  "/sound/manifest.webmanifest",
  "/sound/songs-data.js",
  "/sound/study-data.js",
  "/tobacco/",
  "/tobacco/data.js",
  "/tobacco/manifest.webmanifest"
];
var PRECACHE_STATE = "/__studio-precache-state-v4.json";
var PRECACHE_DONE = "/__studio-precache-done-v4";
var PRECACHE_PROGRESS = "/__studio-precache-progress-v4.json";
var PRECACHE_CHUNK = 6;
var PRECACHE_BUDGET_MS = 20000;
var PRECACHE_MAX_ATTEMPTS = 3;
var precacheRunning = false;

function precacheRound(navReq, viaQuery) {
  /* Rounds ride on successful navigations: the portal navigation
     starts the process, any later navigation resumes it. A network
     failure aborts the round without consuming attempts, so going
     offline mid-precache simply pauses it. Since v3 a progress
     query from the HOW TO gauge also resumes a paused round (the
     round then rides the message's waitUntil instead of a
     navigation's) — a visitor watching the gauge climb is exactly
     the visitor who wants the saving to finish, and a round still
     never delays any page. A query can only resume, never start:
     the started flag still comes from a portal navigation. */
  if (precacheRunning) return Promise.resolve();
  var isPortal = false;
  if (navReq) {
    if (navReq.mode !== "navigate") return Promise.resolve();
    var p = "/";
    try { p = new URL(navReq.url).pathname; } catch (e) {}
    isPortal = (p === "/" || p === "/index.html");
  }
  precacheRunning = true;
  return caches.open(CORE).then(function (c) {
    return c.match(PRECACHE_DONE).then(function (done) {
      if (done) return null;
      return c.match(PRECACHE_STATE).then(function (stRes) {
        var state = { started: false, attempts: {}, givenUp: [] };
        if (stRes) {
          return stRes.json().then(function (j) { if (j) state = j; return state; }).catch(function () { return state; });
        }
        return state;
      }).then(function (state) {
        if (!state.started && !isPortal) return null;
        state.started = true;
        var deadline = Date.now() + PRECACHE_BUDGET_MS;
        function saveState() {
          return c.put(PRECACHE_STATE, new Response(JSON.stringify(state), {
            headers: { "Content-Type": "application/json" }
          })).catch(function () {});
        }
        function step() {
          var missing = [];
          var chain = Promise.resolve();
          PRECACHE_URLS.forEach(function (u) {
            if (state.givenUp.indexOf(u) >= 0) return;
            chain = chain.then(function () {
              return c.match(u, { ignoreSearch: true }).then(function (hit) { if (!hit) missing.push(u); });
            });
          });
          return chain.then(function () {
            if (!missing.length) {
              return c.put(PRECACHE_DONE, new Response("done", {
                headers: { "Content-Type": "text/plain" }
              })).then(function () { return c.delete(PRECACHE_STATE); }).catch(function () {});
            }
            var batch = missing.slice(0, PRECACHE_CHUNK);
            return Promise.all(batch.map(function (u) {
              return fetch(u).then(function (res) {
                if (res && res.ok) return c.put(u, res).catch(function () {});
                state.attempts[u] = (state.attempts[u] || 0) + 1;
                if (state.attempts[u] >= PRECACHE_MAX_ATTEMPTS && state.givenUp.indexOf(u) < 0) {
                  state.givenUp.push(u);
                }
                return null;
              }).catch(function () { return "NETERR"; });
            })).then(function (results) {
              if (results.indexOf("NETERR") >= 0) return saveState();
              return saveState().then(function () {
                if (Date.now() > deadline) return null;
                return step();
              });
            });
          });
        }
        return step();
      });
    });
  }).catch(function () {}).then(function () {
    return writeProgressSnapshot();
  }).then(function () { precacheRunning = false; });
}

/* ---- Precache progress (v3) ------------------------------------------
   The single source of truth is the CORE cache itself: how many of
   PRECACHE_URLS are actually stored on this device right now. The
   message handler recounts on every query, so the gauge in the HOW TO
   panel never shows a remembered number — reopening the portal, or
   asking while offline, reports the state as it is (an OS eviction
   honestly lowers the count, and the next online portal visit simply
   resumes the rounds). The snapshot entry is the same count, written
   after each round for readers that cannot message the worker. */
function precacheProgress() {
  return caches.open(CORE).then(function (c) {
    return c.match(PRECACHE_DONE).then(function (doneRes) {
      var saved = 0;
      var chain = Promise.resolve();
      PRECACHE_URLS.forEach(function (u) {
        chain = chain.then(function () {
          return c.match(u, { ignoreSearch: true }).then(function (hit) { if (hit) saved++; });
        });
      });
      return chain.then(function () {
        return {
          type: "studio-progress",
          version: VERSION,
          total: PRECACHE_URLS.length,
          saved: saved,
          complete: !!doneRes
        };
      });
    });
  }).catch(function () {
    return { type: "studio-progress", version: VERSION, total: PRECACHE_URLS.length, saved: 0, complete: false };
  });
}

function writeProgressSnapshot() {
  return precacheProgress().then(function (p) {
    return caches.open(CORE).then(function (c) {
      return c.put(PRECACHE_PROGRESS, new Response(JSON.stringify(p), {
        headers: { "Content-Type": "application/json" }
      }));
    });
  }).catch(function () {});
}

self.addEventListener("message", function (ev) {
  var d = ev.data || {};
  if (d.type !== "studio-progress-query") return;
  var port = (ev.ports && ev.ports[0]) || null;
  ev.waitUntil(precacheProgress().then(function (p) {
    if (port) { try { port.postMessage(p); } catch (e) {} }
    if (!p.complete) return precacheRound(null, true);
    return null;
  }));
});

self.addEventListener("fetch", function (ev) {
  var req = ev.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  if (url.origin === self.location.origin) {
    if (req.mode === "navigate" || req.destination === "document") {
      ev.respondWith(networkFirst(ev, req));
      return;
    }
    if (req.destination === "script" || /\.(js|json|webmanifest)$/i.test(url.pathname)) {
      /* Data and code follow the same freshness rule as pages. */
      ev.respondWith(networkFirst(ev, req));
      return;
    }
    ev.respondWith(staleWhileRevalidate(ev, req, CORE, false));
    return;
  }

  /* Cross-origin: cache display media only (posters, fonts). Scripts
     and APIs from other origins always go to the network untouched. */
  if (req.destination === "image" || req.destination === "font" || req.destination === "style") {
    ev.respondWith(staleWhileRevalidate(ev, req, XDOM, true));
  }
});
