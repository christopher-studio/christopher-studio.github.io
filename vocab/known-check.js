/* VOCAB known-check (2026-12-23, delegated decision — library item F):
   Lottie (light player, local) plays a small drawn check once at the tap
   point when a word is marked "known" — the success-check placement the
   Lottie notes prescribe. Pure feedback: a fixed, pointer-events-none
   overlay that removes itself; no layout, colour or data changes.
   Un-marking a word plays nothing. If the player or the asset fails to
   load, marking known works exactly as before, just without the check. */
(function () {
  'use strict';
  if (!window.lottie) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var animData = null, loading = false, waiters = [];
  function ensureData(cb) {
    if (animData) { cb(animData); return; }
    waiters.push(cb);
    if (loading) return;
    loading = true;
    fetch('known-check.json').then(function (r) { return r.json(); }).then(function (d) {
      animData = d;
      var w = waiters; waiters = [];
      w.forEach(function (f) { f(d); });
    }).catch(function () { waiters = []; });
  }
  function playAt(x, y) {
    ensureData(function (data) {
      var host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:' + (x - 30) + 'px;top:' + (y - 30) + 'px;width:60px;height:60px;pointer-events:none;z-index:1200;';
      host.setAttribute('aria-hidden', 'true');
      document.body.appendChild(host);
      var anim = window.lottie.loadAnimation({ container: host, renderer: 'svg', loop: false, autoplay: true, animationData: data });
      anim.addEventListener('complete', function () { host.remove(); });
      setTimeout(function () { if (host.parentNode) host.remove(); }, 2500);
    });
  }
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-known], #deckKnown') : null;
    if (!btn) return;
    var x = e.clientX, y = e.clientY;
    var vid = btn.getAttribute('data-known');
    var isDeck = btn.id === 'deckKnown';
    setTimeout(function () {
      /* the click re-renders the button; the marked state shows a ✓ label */
      var label = '';
      if (isDeck) {
        var dk = document.getElementById('deckKnown');
        label = dk ? dk.textContent : '';
      } else if (vid) {
        var now = document.querySelector('[data-known="' + vid + '"]');
        label = now ? now.textContent : '';
      }
      if (label.indexOf('\u2713') >= 0) playAt(x, y);
    }, 60);
  }, true);
})();
