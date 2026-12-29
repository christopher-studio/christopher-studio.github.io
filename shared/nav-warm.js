/* nav-warm — page moves start on the press, not on the click
 * (nav-freeze fix, 2026-12-29).
 *
 * The complaint this answers: tap a card and the current page sits
 * frozen before the move begins. A click only fires after the
 * press is released, and on a busy main thread it queues behind
 * whatever is running; the navigation then still has to fetch the
 * destination document before anything can change on screen.
 *
 * Two structural answers, neither of which touches design or
 * content:
 *  1. Press-warming: on pointerdown / touchstart over a same-origin
 *     link, fetch that document at once. The service worker's
 *     stale-while-revalidate route stores the fresh copy, so the
 *     navigation the click then starts is served from the device
 *     cache the moment it commits.
 *  2. Idle prefetch: once the page has loaded and the browser is
 *     idle, warm the documents of the room cards that are actually
 *     on screen (IntersectionObserver), one at a time. Documents
 *     only — never media — and never on a save-data or 2G
 *     connection. The offline library's own download remains the
 *     portal button's job; this only warms pages the visitor is
 *     looking at, the same set the CORE precache tier targets.
 *
 * A warmed URL is fetched once per page view. Failures are silent:
 * warming is an optimisation, never a dependency. */
(function () {
  "use strict";
  try {
    if (!("fetch" in window)) return;
    var conn = navigator.connection || {};
    if (conn.saveData) return;
    if (/(^|-)2g/.test(conn.effectiveType || "")) return;

    var warmed = new Set();
    function warm(href) {
      var u;
      try { u = new URL(href, location.href); } catch (e) { return; }
      if (u.origin !== location.origin) return;
      if (u.pathname === location.pathname) return;
      var key = u.pathname;
      if (warmed.has(key)) return;
      warmed.add(key);
      try {
        fetch(u.href, { credentials: "same-origin" }).then(function (r) {
          /* Drain the body so the worker's store completes. */
          if (r && r.body && r.body.cancel) r.body.cancel();
        }).catch(function () {});
      } catch (e) {}
    }

    /* 1) press-warming: the press, not the click, starts the move. */
    function onPress(e) {
      var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (a) warm(a.href);
    }
    document.addEventListener("pointerdown", onPress, { passive: true });
    document.addEventListener("touchstart", onPress, { passive: true });

    /* 2) idle prefetch of the cards on screen, one at a time. */
    function startIdlePrefetch() {
      var links = Array.prototype.slice.call(document.querySelectorAll("a[href]"));
      if (!links.length) return;
      var queue = [], queued = new Set(), busy = false;
      function pump() {
        if (busy || !queue.length) return;
        busy = true;
        warm(queue.shift());
        setTimeout(function () { busy = false; pump(); }, 350);
      }
      if (!("IntersectionObserver" in window)) return;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var h = en.target.href;
          if (h && !queued.has(h)) { queued.add(h); queue.push(h); }
          io.unobserve(en.target);
        });
        pump();
      }, { rootMargin: "200px 0px" });
      links.forEach(function (a) {
        try {
          var u = new URL(a.href);
          if (u.origin === location.origin && u.pathname !== location.pathname) io.observe(a);
        } catch (e) {}
      });
    }
    if (document.readyState === "complete") {
      if (window.requestIdleCallback) requestIdleCallback(startIdlePrefetch, { timeout: 5000 });
      else setTimeout(startIdlePrefetch, 2000);
    } else {
      window.addEventListener("load", function () {
        if (window.requestIdleCallback) requestIdleCallback(startIdlePrefetch, { timeout: 5000 });
        else setTimeout(startIdlePrefetch, 2000);
      });
    }
  } catch (e) {}
})();
