/* work-deeplink.js — ART ?work=<key> receiver (pair-07 reverse, 2026-12-26)
 * Landing contract for cross-room chips from FILM / ANIME details:
 *   ../art/?work=<ART work key>   e.g. ../art/?work=mona-lisa
 * The key is the ART work's own ID (ART_DATA.works[].key — the same slug
 * ART_openDetail takes). On load, if the key resolves to a real work, its
 * detail is opened through the room's real code path (window.ART_openDetail)
 * so the work itself is visible on landing, not just the wall behind it.
 * Unknown / missing keys are ignored: the page behaves exactly as before.
 * No visual or content change — this file only adds the receiver. */
(function () {
  "use strict";
  var key = null;
  try { key = new URLSearchParams(window.location.search).get("work"); } catch (e) {}
  if (!key) return;

  var done = false;
  function tryOpen() {
    if (done) return true;
    var open = window.ART_openDetail;
    var works = window.ART_DATA && window.ART_DATA.works;
    if (typeof open !== "function" || !works) return false;
    var known = false;
    for (var i = 0; i < works.length; i++) {
      if (works[i].key === key) { known = true; break; }
    }
    if (!known) { done = true; return true; } /* unknown key: stay a normal visit */
    open(key, false);
    var d = document.getElementById("detail");
    if (d && !d.hidden) { done = true; return true; }
    return false;
  }

  if (tryOpen()) return;
  document.addEventListener("DOMContentLoaded", tryOpen);
  var n = 0;
  var iv = setInterval(function () {
    if (tryOpen() || ++n > 50) clearInterval(iv); /* ~5s of retries, then give up silently */
  }, 100);
})();
