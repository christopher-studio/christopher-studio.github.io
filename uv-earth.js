/* uv-earth.js — the portal hero's universe entrance becomes the
 * canonical 3D Earth (2026-12-25, Ryuichi's order: "この宇宙に行く
 * ボタンを地球の3Dモデルにして分かりやすく").
 *
 * The hero logo's ringed-planet pictogram (.uv-planet, a flat ink icon)
 * is replaced in place by a real-time render of THE canonical Earth —
 * shared/earth-canonical.js, byte-identical to the registered original
 * in the 3D library (~/workspace/3d-library/materials/earth-canonical.js,
 * md5 00810cde2baef2a4cf7cfe52a9d7cc00) — with the same Blue Marble
 * texture the Universe itself uses (art/img/earth-blue-marble.jpg).
 * The Earth rides the pictogram's own orbit (the r=290 circle around
 * the mark at (380,400) in the hero's 1856x800 viewBox, one lap per
 * 26s, matching the CSS uvOrbit it replaces) and turns slowly on its
 * axis, starting from the pictogram's measured on-screen position so
 * the swap has no jump.
 *
 * Performance contract (the portal's first paint is guarded by the
 * perf lane): nothing here is fetched or built during initial load.
 * three.min.js (the Universe's own copy, so it is warm in cache when
 * the visitor walks through the door; skipped when the door gate has
 * already loaded the byte-identical shared copy — window.THREE present
 * means no second 608KB parse) and the Earth builder load only
 * after the hero has been seen and the browser is idle; the texture
 * follows inside the builder. Rendering pauses whenever the hero is
 * off-screen or the tab is hidden. If anything fails (no WebGL, a
 * blocked script), the pictogram simply stays — the entrance never
 * regresses.
 */
(function () {
  'use strict';
  var hero = document.getElementById('heroLogo');
  if (!hero) return;
  var plate = hero.querySelector('.hero-plate');
  var inner = hero.querySelector('.hero-inner');
  var svg = inner ? inner.querySelector('svg') : null;
  var orbitG = hero.querySelector('.uv-orbit');
  var planet = hero.querySelector('.uv-planet');
  if (!plate || !svg || !orbitG || !planet) return;
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* Hero viewBox geometry: orbit centre (380,400), radius 290, the
     pictogram starts at the top (380,110); CSS drives it clockwise,
     one lap per 26s. BOX is the canvas footprint in viewBox units —
     Earth body diameter 60 plus the canonical glow (2.9R across). */
  var VBW = 1856, VBH = 800, CX = 380, CY = 400, ORBR = 290, PERIOD = 26000;
  var BOX = 184, ERAD = 30;

  var cv = document.createElement('canvas');
  cv.id = 'uvEarth';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;left:0;top:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .45s ease;transform-origin:0 0;';
  plate.appendChild(cv);

  var dead = false;
  function fail() {
    dead = true;
    if (cv.parentNode) cv.parentNode.removeChild(cv);
  }

  /* ---- lazy boot: hero seen + browser idle, never during load ---- */
  var armed = false;
  function arm() {
    if (armed || dead) return;
    armed = true;
    /* BN-819: the Earth stack (three.min.js parse, canonical map
       derivation, texture upload) must not compete with the portal's
       own startup. Boot only after window load, on a long idle
       timeout; the flat pictogram is the designed base state and
       stays in place until the swap, exactly as before. */
    var begin = function () {
    var ric = window.requestIdleCallback
      ? function (f) { requestIdleCallback(f, { timeout: 8000 }); }
      : function (f) { setTimeout(f, 1000); };
    ric(function () { if (window.THREE) { inject('shared/earth-canonical.js', function (ok2) { ok2 ? init() : fail(); }); } else { inject('universe/three.min.js', function (ok) { ok ? inject('shared/earth-canonical.js', function (ok2) { ok2 ? init() : fail(); }) : fail(); }); } });
    };
    if (document.readyState === 'complete') begin();
    else window.addEventListener('load', begin);
  }
  function inject(src, cb) {
    var s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = function () { cb(true); };
    s.onerror = function () { cb(false); };
    document.head.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    var io0 = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { arm(); io0.disconnect(); }
    }, { threshold: 0.05 });
    io0.observe(hero);
  } else if (document.readyState === 'complete') { arm(); }
  else window.addEventListener('load', arm);

  /* ---- the Earth ---- */
  var renderer, scene, camera, earth, raf = 0, running = false, inView = false;
  /* Absolute-clock motion: the pictogram's CSS orbit runs on the
     compositor and keeps perfect time even when the main thread is
     busy, so the canvas must read the time, never integrate frame
     deltas (a busy portal would make an integrator fall behind). */
  var phase0 = -Math.PI / 2, t0 = 0, spin0 = 2.27, zoom = 1, zoomT = 1, revealed = false;

  function init() {
    if (!window.THREE || !window.buildCanonicalEarth || !window.addCanonicalEarthLights) { fail(); return; }
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
    } catch (e) { fail(); return; }
    renderer.setPixelRatio(1);
    renderer.setSize(384, 384, false);
    renderer.setClearColor(0x000000, 0);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 1000);
    camera.position.set(0, 0, 343); /* frustum at z=0 spans BOX units */
    var sunDir = new THREE.Vector3(-0.48, 0.36, 0.80).normalize();
    earth = buildCanonicalEarth(THREE, ERAD, {
      textureUrl: 'art/img/earth-blue-marble.jpg',
      sunDirection: sunDir
    });
    earth.group.rotation.set(0.10, 0, -0.10);
    earth.spin.rotation.y = spin0; /* Japan facing the visitor first */
    scene.add(earth.group);
    addCanonicalEarthLights(THREE, scene, sunDir.clone().multiplyScalar(300), new THREE.Vector3(0, 0, 0));

    /* Start exactly where the pictogram is right now — no jump. */
    var pr = planet.getBoundingClientRect(), sr = svg.getBoundingClientRect();
    if (sr.width > 0 && pr.width > 0) {
      var px = (pr.left + pr.width / 2 - sr.left) / sr.width * VBW;
      var py = (pr.top + pr.height / 2 - sr.top) / sr.height * VBH;
      phase0 = Math.atan2(py - CY, px - CX);
    }
    t0 = performance.now();
    /* Launch feel: as the deep-space veil swallows the card, the
       Earth itself grows toward the visitor. */
    if ('MutationObserver' in window) {
      new MutationObserver(function () {
        if (plate.classList.contains('uv-go')) zoomT = 2.1;
      }).observe(plate, { attributes: true, attributeFilter: ['class'] });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        for (var i = 0; i < es.length; i++) inView = es[i].isIntersecting;
        syncRun();
      }, { threshold: 0.02 }).observe(hero);
    } else inView = true;
    document.addEventListener('visibilitychange', syncRun);
    window.addEventListener('resize', function () { if (reduced) draw(0); });
    inView = true;
    syncRun();
    if (reduced) draw(0);
  }

  function syncRun() {
    running = inView && !document.hidden && !reduced;
    if (running && !raf) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0;
    if (!running) return;
    draw(now);
    raf = requestAnimationFrame(tick);
  }

  /* Layout metrics are cached (speed round2, 2026-12-26): the two
     getBoundingClientRect() reads per frame forced layout work every
     frame, yet their DIFFERENCE (plate-relative offset) and the scale
     only change when the layout itself changes — scrolling moves both
     rects together. Recompute on resize and every 30 frames as a
     safety net; write width/height only when they actually change.
     The motion itself (phase from the absolute clock, transform every
     frame) is untouched. */
  var layCache = null, layAge = 0, lastW = -1, lastH = -1;
  function layoutMetrics() {
    if (layCache && layAge < 30) { layAge++; return layCache; }
    var sr = svg.getBoundingClientRect(), prt = plate.getBoundingClientRect();
    if (!(sr.width > 0)) { layCache = null; return null; }
    layCache = {
      sc: sr.width / VBW,
      ox: sr.left - prt.left - plate.clientLeft,
      oy: sr.top - prt.top - plate.clientTop
    };
    layAge = 0;
    return layCache;
  }
  window.addEventListener('resize', function () { layCache = null; });

  function draw(now) {
    var el = (now - t0) / 1000; /* seconds since the hand-over */
    var phase = phase0;
    if (!reduced) {
      phase = phase0 + el * 1000 / PERIOD * Math.PI * 2;
      earth.spin.rotation.y = spin0 + el * Math.PI * 2 / 44; /* one turn per 44s */
    }
    zoom += (zoomT - zoom) * 0.12;
    var lm = layoutMetrics();
    if (lm) {
      var sc = lm.sc;
      var x = CX + ORBR * Math.cos(phase), y = CY + ORBR * Math.sin(phase);
      /* the canvas is positioned from the plate's padding box, so the
         plate's border (clientLeft/Top) belongs in the offset */
      var ccx = lm.ox + x * sc;
      var ccy = lm.oy + y * sc;
      var w = BOX * sc * zoom;
      var bw = BOX * sc;
      if (Math.abs(bw - lastW) > 0.01) { cv.style.width = bw + 'px'; lastW = bw; }
      if (Math.abs(bw - lastH) > 0.01) { cv.style.height = bw + 'px'; lastH = bw; }
      cv.style.transform = 'translate(' + (ccx - w / 2) + 'px,' + (ccy - w / 2) + 'px) scale(' + zoom + ')';
    }
    renderer.render(scene, camera);
    if (!revealed) {
      revealed = true;
      orbitG.style.visibility = 'hidden'; /* the pictogram hands over */
      cv.style.opacity = '1';
    }
  }
})();
