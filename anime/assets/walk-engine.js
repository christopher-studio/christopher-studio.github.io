/* STUDIO Walk Engine — single-clock scroll film.
   Canonical method: game_programming/deep-84 (single time value drives film,
   captions and HUD; poster-first; pre-decode via WebCodecs, never <video> seek).
   Layers, in order of preference:
     1. film  — WebCodecs pre-decode of the walk film in a worker (mp4box demux).
     2. stills — the same clock crossfades/zooms the stops' own images.
   Stills are also what plays while the film decodes, and the permanent mode
   wherever WebCodecs is missing or errors. prefers-reduced-motion collapses
   the section to a static stacked gallery (CSS .walk-static).
   Probe surface: window.__WALK__ = { mode, time(), frames, stops }. */
(function () {
  "use strict";
  var mount = document.querySelector("[data-walk]");
  if (!mount) return;
  var canvas = mount.querySelector(".walk-canvas");
  var ctx = canvas.getContext("2d");
  var stops = Array.prototype.slice.call(mount.querySelectorAll("[data-stop]"));
  var N = stops.length;
  var bar = mount.querySelector(".walk-bar i");
  var dotsWrap = mount.querySelector(".walk-dots");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  var dots = stops.map(function (_, i) {
    var d = document.createElement("i");
    if (dotsWrap) dotsWrap.appendChild(d);
    return d;
  });

  /* ---------- clock ---------- */
  var target = 0, p = 0, running = false, visible = true;
  function measure() {
    var r = mount.getBoundingClientRect();
    var total = mount.offsetHeight - window.innerHeight;
    if (total <= 0) { target = 0; return; }
    target = Math.min(1, Math.max(0, -r.top / total));
  }
  function envelope(t, i) {
    // opacity envelope of stop i: fade in/out over 18% of its window at the
    // inner ends only — the first stop is fully present at t=0, the last at t=1
    var a = i / N, b = (i + 1) / N, m = 0.18 / N;
    if (t < a || t > b) return 0;
    var e = 1;
    if (i > 0 && t < a + m) e = (t - a) / m;
    if (i < N - 1 && t > b - m) e = Math.min(e, (b - t) / m);
    return Math.max(0, Math.min(1, e));
  }
  function activeIndex(t) { return Math.min(N - 1, Math.floor(t * N)); }

  /* ---------- stills renderer ---------- */
  var stillImgs = stops.map(function (el) {
    var src = el.getAttribute("data-img");
    if (!src) return null;
    var im = new Image();
    im.decoding = "async";
    im.src = src;
    return im;
  });
  function drawCover(img, zoom, alpha) {
    if (!img || !img.complete || !img.naturalWidth) return;
    var cw = canvas.width, ch = canvas.height;
    var s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight) * zoom;
    var w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    ctx.globalAlpha = 1;
  }
  function drawStills(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // blurred backdrop from the active stop image, then the two stops around t
    var ai = activeIndex(t);
    var bg = stillImgs[ai];
    if (bg && bg.complete && bg.naturalWidth) {
      ctx.save();
      ctx.filter = "blur(28px) brightness(0.5) saturate(0.85)";
      drawCover(bg, 1.25, 1);
      ctx.restore();
    }
    for (var i = 0; i < N; i++) {
      var e = envelope(t, i);
      if (e <= 0) continue;
      var local = Math.min(1, Math.max(0, t * N - i));
      drawCover(stillImgs[i], 1.02 + 0.06 * local, e);
    }
  }

  /* ---------- film renderer (WebCodecs pre-decode in a worker) ---------- */
  var film = { ok: false, done: false, count: 0, blobs: [], bitmaps: new Map(), failed: false };
  function filmTime(t) {
    // film spans the era stops only: stops 1..N-2 map to [0,1] of the film
    var a = 1 / N, b = (N - 1) / N;
    return Math.min(1, Math.max(0, (t - a) / (b - a)));
  }
  function drawFilm(t) {
    if (!film.count) return false;
    var ft = filmTime(t) * (film.count - 1);
    var i0 = Math.floor(ft), i1 = Math.min(film.count - 1, i0 + 1), fr = ft - i0;
    var b0 = film.bitmaps.get(i0), b1 = film.bitmaps.get(i1);
    if (!b0) { requestBitmap(i0); return false; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
    ctx.drawImage(b0, 0, 0, canvas.width, canvas.height);
    if (b1 && fr > 0) { ctx.globalAlpha = fr; ctx.drawImage(b1, 0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1; }
    else if (fr > 0) requestBitmap(i1);
    // keep a ±20 frame window of bitmaps, close the rest
    film.bitmaps.forEach(function (bmp, k) { if (bmp && Math.abs(k - i0) > 20) { bmp.close(); film.bitmaps.delete(k); } });
    return true;
  }
  function requestBitmap(i) {
    if (film.bitmaps.has(i) || !film.blobs[i]) return;
    film.bitmaps.set(i, null); // in-flight marker
    createImageBitmap(film.blobs[i]).then(function (bmp) {
      if (film.bitmaps.get(i) === null) film.bitmaps.set(i, bmp); else bmp.close();
    }).catch(function () { film.bitmaps.delete(i); });
  }
  function startFilm() {
    if (!("VideoDecoder" in window) || !("Worker" in window)) { film.failed = true; return; }
    var avc = mount.getAttribute("data-film-avc"), vp9 = mount.getAttribute("data-film-vp9");
    var candidates = [];
    if (avc) candidates.push({ url: avc, codec: "avc1.640028" });
    if (vp9) candidates.push({ url: vp9, codec: "vp09.00.10.08" });
    var chain = Promise.resolve(false);
    candidates.forEach(function (c) {
      chain = chain.then(function (found) {
        if (found) return true;
        return VideoDecoder.isConfigSupported({ codec: c.codec, codedWidth: 960, codedHeight: 540 })
          .then(function (s) { if (s.supported) { launchWorker(c); return true; } return false; })
          .catch(function () { return false; });
      });
    });
    chain.then(function (found) { if (!found) film.failed = true; });
  }
  function launchWorker(cand) {
    var w;
    try { w = new Worker(mount.getAttribute("data-worker")); }
    catch (e) { film.failed = true; return; }
    w.onmessage = function (ev) {
      var m = ev.data || {};
      if (m.type === "meta") { film.count = m.count; }
      else if (m.type === "frame") { film.blobs[m.index] = m.blob; }
      else if (m.type === "done") { film.done = true; film.ok = film.count > 0; if (!film.ok) film.failed = true; }
      else if (m.type === "error") { film.failed = true; w.terminate(); }
    };
    w.onerror = function () { film.failed = true; };
    w.postMessage({
      type: "start",
      url: new URL(cand.url, location.href).href,
      mp4box: new URL(mount.getAttribute("data-mp4box"), location.href).href
    });
  }

  /* ---------- captions / HUD (same clock) ---------- */
  function renderCaptions(t) {
    var ai = activeIndex(t);
    stops.forEach(function (el, i) {
      var e = envelope(t, i);
      el.style.opacity = e.toFixed(3);
      el.style.visibility = e <= 0.01 ? "hidden" : "visible";
      el.style.transform = "translateY(" + ((1 - e) * 14).toFixed(1) + "px)";
      if (dots[i]) dots[i].className = i === ai ? "on" : "";
    });
    if (bar) bar.style.width = (t * 100).toFixed(2) + "%";
  }

  /* ---------- main loop ---------- */
  var lastTs = 0;
  function frame(ts) {
    if (!running) return;
    var dt = lastTs ? Math.min(100, ts - lastTs) : 16; lastTs = ts;
    measure();
    // time-based smoothing (~130ms time constant): the clock tracks scroll at
    // the same speed on a 120Hz phone and a struggling 15fps renderer alike
    var k = 1 - Math.exp(-dt / 130);
    p += (target - p) * k; if (Math.abs(target - p) < 0.0004) p = target;
    var drewFilm = film.ok && p >= 1 / N && drawFilm(p);
    if (!drewFilm) drawStills(p);
    renderCaptions(p);
    requestAnimationFrame(frame);
  }
  function start() { if (reduced.matches) return; if (!running) { running = true; requestAnimationFrame(frame); } }
  function stop() { running = false; }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); else stop(); }, { rootMargin: "80px" }).observe(mount);
  } else start();
  window.addEventListener("resize", measure, { passive: true });
  measure(); p = target;
  if (reduced.matches) {
    // static gallery: CSS stacks the stops; no loop, no film download
    mount.classList.add("walk-static");
    stops.forEach(function (el) { el.style.opacity = 1; el.style.visibility = "visible"; });
  } else {
    if (reduced.addEventListener) reduced.addEventListener("change", function () { if (reduced.matches) location.reload(); });
    startFilm();
  }

  window.__WALK__ = {
    get mode() { return film.ok ? "film" : (film.failed ? "stills" : "stills-loading"); },
    time: function () { return p; },
    get frames() { return film.count; },
    stops: N
  };
})();
