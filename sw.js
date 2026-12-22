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

   Versioning: bump VERSION whenever this file changes. On activate,
   every older "studio-*" cache is deleted; other workers' caches
   (arcade-pwa-*) are never touched. */
var VERSION = "v1";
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
