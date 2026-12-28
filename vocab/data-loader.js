/* C-01 static API separation (案A) — VOCAB data loader.
   Replaces the old parser-blocking <script src="data.js"> (3.19 MB of JS
   that the parser had to execute before anything could render).
   Behaviour:
     1. fetch data/vocab-data.json (pure JSON, HTTP-cacheable on its own).
     2. On success the raw JSON is also stored in Cache Storage
        ("opened pages keep their data" — the C-01 offline trade-off:
        only rooms actually opened have their data cached).
     3. On fetch failure the Cache Storage copy is used instead
        (stale-while-error: the page never goes blank just because the
        network hiccuped).
     4. If neither network nor cache has the data, a visible error box
        with a retry button is shown in place of the (empty) book view.
     5. Once window.VOCAB_DATA is set, the scripts that used to follow
        data.js are loaded in exactly the original order.
   No visual design changes: on the success path the DOM app.js builds
   is identical to the pre-split page. */
(function () {
  'use strict';
  var DATA_URL = 'data/vocab-data.json';
  var CACHE_NAME = 'c01-vocab-data-v1';
  /* Scripts that followed data.js in index.html, in original order.
     motion.js is type=module and stays as-is after known-check.js. */
  var CHAIN = [
    'flipside-vocab.js',
    'app.js',
    'daily-spotlight.js',
    'ling-data.js',
    'ling-addon.js',
    'lottie.min.js',
    'known-check.js'
  ];

  function loadScript(src) {
    return new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { resolve(true); };
      s.onerror = function () { resolve(false); };
      document.body.appendChild(s);
    });
  }
  function loadChain() {
    var p = Promise.resolve();
    CHAIN.forEach(function (src) { p = p.then(function () { return loadScript(src); }); });
    return p.then(function () {
      var s = document.createElement('script');
      s.type = 'module';
      s.src = 'motion.js';
      document.body.appendChild(s);
    });
  }

  function showError() {
    var host = document.getElementById('bookView') || document.body;
    if (document.getElementById('c01DataError')) return;
    var el = document.createElement('div');
    el.id = 'c01DataError';
    el.style.cssText = 'margin:14px 0 6px;padding:14px 16px;border:1px solid var(--line2,#D8CFBB);border-left:5px solid var(--red,#B03A2E);border-radius:14px;background:var(--card,#FFFDF7);color:var(--ink,#1D2433);font-size:14px;line-height:1.6';
    var msg = document.createElement('div');
    msg.textContent = 'データを読み込めませんでした。通信状態を確認して、もう一度お試しください。 / Could not load the word data. Check your connection and try again.';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '再読み込み / Retry';
    btn.style.cssText = 'margin-top:10px;padding:8px 14px;border:1px solid var(--line2,#D8CFBB);border-radius:10px;background:none;color:inherit;font:inherit;cursor:pointer';
    btn.addEventListener('click', function () { location.reload(); });
    el.appendChild(msg);
    el.appendChild(btn);
    host.insertBefore(el, host.firstChild);
  }

  function cachePut(text) {
    if (!('caches' in window)) return;
    caches.open(CACHE_NAME).then(function (c) {
      c.put(DATA_URL, new Response(text, { headers: { 'Content-Type': 'application/json' } }));
    }).catch(function () {});
  }
  function cacheGet() {
    if (!('caches' in window)) return Promise.resolve(null);
    return caches.open(CACHE_NAME).then(function (c) { return c.match(DATA_URL); })
      .then(function (r) { return r ? r.text() : null; })
      .catch(function () { return null; });
  }

  function start(data) {
    window.VOCAB_DATA = data;
    window.__C01_DATA_SOURCE__ = start._source || 'network';
    loadChain();
  }

  fetch(DATA_URL, { credentials: 'same-origin' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    })
    .then(function (text) {
      var data = JSON.parse(text);
      cachePut(text);
      start._source = 'network';
      start(data);
    })
    .catch(function () {
      return cacheGet().then(function (text) {
        if (text) {
          try {
            var data = JSON.parse(text);
            start._source = 'cache';
            start(data);
            return;
          } catch (e) { /* fall through to error */ }
        }
        showError();
      });
    });
})();
