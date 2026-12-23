/* SOUND adoption round 2 (2026-12-22, lane 2C) — NS-1 + NS-2. Additive only.
   NS-1: jacket / singer / song surfaces answer a tap with a paired motion + a
         small "hand action" sound (earshot `ui` set design: tap = mechanical
         key, open = camera shutter, lineage face = felt pop; set levelled
         within +2.5 dB, peaks under -8 dBFS; rendered by code, see RECORD).
         Hover gives the motion half only. Sounds never autoplay: they fire
         only on the visitor's own tap, and stay silent when the shared BGM
         state (studio-bgm-v1) has volume 0.
   NS-2: a NEW panel at the head of the lineage view whose wordmark is made of
         particles on springs (windward grammar): touch scatters it, letting
         go always springs it back into readable letters. The lineage map
         itself and the River entrance are untouched. */
(function () {
  "use strict";
  function lang() { try { return LANG; } catch (e) { return "ja"; } }
  var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ================= NS-1 ================= */
  var cache = {};
  function player(name) {
    if (!cache[name]) {
      var a = new Audio(); a.preload = "auto"; a.volume = 0.55;
      var w = document.createElement("source"); w.src = name + ".webm"; w.type = "audio/webm; codecs=opus";
      var m = document.createElement("source"); m.src = name + ".mp3"; m.type = "audio/mpeg";
      a.appendChild(w); a.appendChild(m); cache[name] = a;
    }
    return cache[name];
  }
  function bgmMuted() {
    try { var s = JSON.parse(localStorage.getItem("studio-bgm-v1") || "null"); return !!(s && s.vol === 0); }
    catch (e) { return false; }
  }
  function play(name) {
    if (bgmMuted()) return;
    try { var a = player(name); a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () {}); }
    catch (e) {}
  }
  function pulse(el) {
    if (REDUCED || !el) return;
    el.classList.remove("ns1-pulse"); void el.offsetWidth; el.classList.add("ns1-pulse");
    setTimeout(function () { el.classList.remove("ns1-pulse"); }, 420);
  }
  function arm(root) {
    (root || document).querySelectorAll(".jcard:not(.ns1-armed), .scard:not(.ns1-armed)").forEach(function (el) {
      el.classList.add("ns1-armed");
    });
  }
  document.addEventListener("pointerdown", function (ev) {
    var jc = ev.target.closest && ev.target.closest(".jcard");
    if (jc) { play("ns-tap"); pulse(jc); return; }
    var face = ev.target.closest && ev.target.closest(".lin .fwrap");
    if (face) { play("ns-pop"); return; }
    var sc = ev.target.closest && ev.target.closest(".scard");
    if (sc) { play(sc.classList.contains("gcard") ? "ns-tap" : "ns-open"); pulse(sc); }
  }, { passive: true });

  /* ================= NS-2 ================= */
  var WORD = { ja: "系譜", en: "Lineage", ko: "계보", es: "Linaje", fr: "Lignée", zh: "谱系", zht: "譜系", pt: "Linhagem", de: "Abstammung", it: "Discendenza" };
  var door = null, engine = null, builtLang = null;

  function buildDoor() {
    var main = document.getElementById("main");
    if (!main || !main.querySelector(".lin")) { door = null; return; }
    if (door && door.isConnected) return;
    door = document.createElement("div"); door.className = "ns2-door";
    var word = WORD[lang()] || WORD.en; builtLang = lang();
    var sr = document.createElement("span"); sr.className = "ns2-sr"; sr.textContent = word; door.appendChild(sr);
    if (REDUCED) {
      var st = document.createElement("div"); st.className = "ns2-static"; st.textContent = word; door.appendChild(st);
    } else {
      var cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); door.appendChild(cv);
      engine = makeEngine(cv, word);
    }
    var sub = main.querySelector(".secsub");
    if (sub && sub.parentNode === main) main.insertBefore(door, sub.nextSibling);
    else main.insertBefore(door, main.firstChild);
    if (engine) engine.start();
  }
  function rebuildIfLangChanged() {
    if (!door || !door.isConnected) return;
    if (builtLang !== lang()) {
      var p = door.parentNode; if (p) p.removeChild(door);
      if (engine) engine.stop(); engine = null; door = null; buildDoor();
    }
  }
  function makeEngine(cv, word) {
    var ctx = cv.getContext("2d"), W = 0, H = 0, parts = [], raf = 0, running = false;
    var ptr = { x: -9999, y: -9999, active: false, movedAt: 0 };
    var DPR = Math.min(2, window.devicePixelRatio || 1);
    function seed() {
      var r = cv.parentNode.getBoundingClientRect();
      W = Math.max(200, r.width); H = Math.max(48, r.height);
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      var off = document.createElement("canvas"); off.width = cv.width; off.height = cv.height;
      var o = off.getContext("2d");
      o.fillStyle = "#fff"; o.textAlign = "center"; o.textBaseline = "middle";
      var fs = Math.min(H * 0.62, W / Math.max(2.2, word.length * 0.92)) * DPR;
      o.font = "800 " + fs + "px sans-serif";
      o.fillText(word, off.width / 2, off.height / 2 + fs * 0.04);
      var img = o.getImageData(0, 0, off.width, off.height).data;
      var step = Math.max(3, Math.round(3.2 * DPR));
      parts = [];
      for (var y = 0; y < off.height; y += step) for (var x = 0; x < off.width; x += step) {
        if (img[(y * off.width + x) * 4 + 3] > 128) {
          parts.push({ hx: x / DPR, hy: y / DPR, x: x / DPR + (Math.random() - .5) * 30, y: y / DPR + (Math.random() - .5) * 30, vx: 0, vy: 0 });
        }
      }
      if (parts.length > 1400) { var k = Math.ceil(parts.length / 1400); parts = parts.filter(function (_, i) { return i % k === 0; }); }
    }
    function frame() {
      if (!running) return;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#E8B06A";
      var K = 0.030, DAMP = 0.86, R = 84;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        var fx = (p.hx - p.x) * K, fy = (p.hy - p.y) * K;
        if (ptr.active) {
          /* windward rule: a pointer that has stopped moving loses its wind —
             the letters spring back even while the finger still rests there. */
          var idle = performance.now() - ptr.movedAt;
          var wind = idle < 120 ? 1 : Math.max(0, 1 - (idle - 120) / 220);
          var dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
          if (wind > 0 && d2 < R * R && d2 > 0.01) {
            var d = Math.sqrt(d2), f = (1 - d / R) * 2.4 * wind;
            fx += (dx / d) * f + Math.sin((p.hy + p.hx) * 0.05 + performance.now() * 0.002) * f * 0.35;
            fy += (dy / d) * f;
          }
        }
        p.vx = (p.vx + fx) * DAMP; p.vy = (p.vy + fy) * DAMP;
        p.x += p.vx; p.y += p.vy;
        ctx.fillRect(p.x, p.y, 1.7, 1.7);
      }
      raf = requestAnimationFrame(frame);
    }
    function onPtr(ev) {
      var r = cv.getBoundingClientRect();
      var t = ev.touches ? ev.touches[0] : ev;
      if (!t) { ptr.active = false; return; }
      ptr.x = t.clientX - r.left; ptr.y = t.clientY - r.top; ptr.active = true; ptr.movedAt = performance.now();
    }
    cv.addEventListener("pointermove", onPtr, { passive: true });
    cv.addEventListener("pointerdown", onPtr, { passive: true });
    cv.addEventListener("pointerleave", function () { ptr.active = false; }, { passive: true });
    cv.addEventListener("touchmove", onPtr, { passive: true });
    cv.addEventListener("touchend", function () { ptr.active = false; }, { passive: true });
    return {
      start: function () { seed(); if (!running) { running = true; raf = requestAnimationFrame(frame); } },
      stop: function () { running = false; cancelAnimationFrame(raf); },
      meanDist: function () {
        if (!parts.length) return -1;
        var s = 0; for (var i = 0; i < parts.length; i++) { var p = parts[i]; s += Math.hypot(p.hx - p.x, p.hy - p.y); }
        return s / parts.length;
      }
    };
  }
  window.__NS2__ = { get engine() { return engine; }, get door() { return door; } };

  /* ---------- lifecycle: follow the app's own rendering ---------- */
  function tick() { arm(document); buildDoor(); rebuildIfLangChanged(); }
  var mo = new MutationObserver(function () { tick(); });
  function boot() {
    var main = document.getElementById("main");
    if (main) mo.observe(main, { childList: true, subtree: false });
    tick();
    setInterval(rebuildIfLangChanged, 900);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
