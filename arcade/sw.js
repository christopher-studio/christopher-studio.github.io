/* ARCADE service worker (Wave 5, BN-179; BN-792 perf round 2) —
   GitHub Pages only. This file is a standalone repo file (never baked
   into the single-file build); module 77 registers it only on
   *.github.io hosts.

   Strategy (BN-792): stale-while-revalidate for same-origin GETs. A
   repeat visit renders instantly from the runtime cache while a
   background fetch refreshes the entry, so the NEXT load is current.
   The cache name carries the build round: every sync ships this file
   with a bumped round, the new worker installs with a fresh cache
   (CORE precached from the network at install time), activates
   immediately (skipWaiting + clients.claim) and deletes every older
   cache. Freshness contract: after a publish, no visitor stays on a
   stale build beyond one load — either the new worker's empty cache
   forces a network fetch, or the old worker's SWR refresh lands the
   new bytes for the following load. Offline behaviour is unchanged:
   the last good copy still opens, with the shell as the navigation
   fallback. */
var CACHE = "arcade-pwa-v3-bn808";
var CORE = ["./space-6.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", function (ev) {
  ev.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (ev) {
  ev.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return (k.indexOf("arcade-pwa-") === 0 && k !== CACHE) ? caches.delete(k) : null; }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (ev) {
  var req = ev.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* Firebase etc. pass through */
  ev.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var refresh = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return null; });
      if (hit) {
        /* Serve the cached copy now; the refresh above lands the new
           bytes in the cache for the next load. */
        ev.waitUntil(refresh);
        return hit;
      }
      return refresh.then(function (res) {
        if (res) return res;
        if (req.mode === "navigate") return caches.match("./space-6.html", { ignoreSearch: true });
        return Response.error();
      });
    })
  );
});
