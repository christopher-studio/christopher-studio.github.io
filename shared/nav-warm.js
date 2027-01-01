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

/* =====================================================================
 * studio-cache-care (2026-12-31, Ryuichi): two guards against a stale
 * or broken cache making a room unopenable. Appended to nav-warm.js —
 * the one script the portal and every room already load — so both
 * guards exist everywhere at once. The warming code above is untouched.
 *
 *  1) Manual button: a small, quiet strip injected into the page
 *     footer (the last <footer>; if a page has none, a slim strip at
 *     the end of <body>, moved into a footer if one appears later).
 *     One tap clears EVERYTHING — service-worker registrations and
 *     all of Cache Storage — then reloads. Never rate-limited: it is
 *     the visitor's own hand. localStorage is never written or
 *     cleared by the wipe (saves, settings and language stay); it is
 *     only read for the UI language and the recovery guard below.
 *
 *  2) Guarded auto-recovery: if the page's ready marker has not
 *     arrived by the room's budget, the room's OWN share of the cache
 *     (entries stored under its path) is deleted and the page
 *     reloads itself once. The ready marker is: window load fired +
 *     a painted frame after load + rendered content present (text,
 *     or a sized canvas/svg/img/video). "Merely slow" is not a
 *     trigger: the marker is re-checked after one grace pass, the
 *     recovery never fires while the tab is hidden or the browser
 *     is offline, it fires at most once per room per day
 *     (localStorage), and never twice in one session
 *     (sessionStorage) — so a slow network cannot loop it.
 *     Budgets are per room, measured on the real pages (see the
 *     lane report); the default is 9000 ms from this script's run.
 * ===================================================================== */
(function () {
  "use strict";
  try {
    var LS_KEY = "studio-cache-recovery-v1";
    var DAY = 24 * 60 * 60 * 1000;
    var GRACE = 2500;
    var BUDGETS = {
      portal: 15000, universe: 20000, earth: 20000, stars: 12000,
      tobacco: 12000, "photo-wall": 12000, arcade: 15000
    };
    var DEFAULT_BUDGET = 9000;

    var seg = (location.pathname.split("/").filter(Boolean)[0] || "").replace(/\.html$/, "");
    var ROOM = seg || "portal";

    /* ---------------- shared text (10 studio languages) ---------------- */
    var TXT = {
      btn: {
        en: "Clear cache and reload", ja: "キャッシュを削除して再読み込み",
        ko: "캐시를 지우고 새로고침", es: "Borrar la caché y recargar",
        fr: "Vider le cache et recharger", zh: "清除缓存并重新加载",
        zht: "清除快取並重新載入", pt: "Limpar o cache e recarregar",
        de: "Cache leeren und neu laden", it: "Svuota la cache e ricarica"
      },
      note: {
        en: "For when the page looks wrong. Only the cache is cleared — saves and settings are not deleted.",
        ja: "表示がおかしいときに押してください。消えるのはキャッシュだけです。セーブデータや設定は消えません。",
        ko: "화면이 이상하게 보일 때 눌러 주세요. 지워지는 것은 캐시뿐이며, 저장 데이터와 설정은 지워지지 않습니다.",
        es: "Pulsa esto si la página se ve mal. Solo se borra la caché; tus partidas y ajustes no se eliminan.",
        fr: "À utiliser si la page s'affiche mal. Seul le cache est effacé — vos sauvegardes et réglages restent.",
        zh: "页面显示异常时请点这里。只会清除缓存，不会删除存档和设置。",
        zht: "頁面顯示異常時請點這裡。只會清除快取，不會刪除存檔和設定。",
        pt: "Toque aqui se a página parecer errada. Só o cache é apagado — seus dados salvos e configurações ficam.",
        de: "Tippe hier, wenn die Seite falsch aussieht. Nur der Cache wird gelöscht — Spielstände und Einstellungen bleiben.",
        it: "Tocca qui se la pagina sembra sbagliata. Viene cancellata solo la cache — salvataggi e impostazioni restano."
      },
      busy: {
        en: "Clearing…", ja: "削除中…", ko: "지우는 중…", es: "Borrando…",
        fr: "Effacement…", zh: "清除中…", zht: "清除中…", pt: "Limpando…",
        de: "Wird geleert…", it: "Cancellazione…"
      }
    };
    function lang() { try { return localStorage.getItem("studio-lang") || "ja"; } catch (e) { return "ja"; } }
    function t(k) { var e = TXT[k]; if (!e) return ""; return e[lang()] || e.en || ""; }

    /* ---------------- cache wipes (shared by button + recovery) ---------------- */
    function urlInRoom(u) {
      var p;
      try { p = new URL(u).pathname; } catch (e) { return false; }
      if (ROOM === "portal") {
        return p === "/" || p === "/index.html" || p === "/portal-rest.html" || p.indexOf("/portal-late/") === 0
          || p === "/now.json" || p.indexOf("/portal-index") === 0;
      }
      return p.indexOf("/" + ROOM + "/") === 0 || p === "/" + ROOM;
    }
    function wipeRoom() {
      if (!window.caches || !caches.keys) return Promise.resolve(0);
      return caches.keys().then(function (names) {
        var n = 0;
        return Promise.all(names.map(function (name) {
          return caches.open(name).then(function (cache) {
            return cache.keys().then(function (reqs) {
              return Promise.all(reqs.map(function (req) {
                if (urlInRoom(req.url)) { n++; return cache.delete(req).catch(function () {}); }
                return null;
              }));
            });
          }).catch(function () {});
        })).then(function () { return n; });
      }).catch(function () { return 0; });
    }
    function wipeAll() {
      var jobs = [];
      if ("serviceWorker" in navigator && navigator.serviceWorker.getRegistrations) {
        jobs.push(navigator.serviceWorker.getRegistrations().then(function (regs) {
          return Promise.all(regs.map(function (r) { return r.unregister().catch(function () {}); }));
        }).catch(function () {}));
      }
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (names) {
          return Promise.all(names.map(function (n) { return caches.delete(n).catch(function () { return false; }); }));
        }).catch(function () {}));
      }
      return Promise.all(jobs);
    }
    function reloadSoon(ms) {
      var done = false;
      function go() { if (done) return; done = true; try { location.reload(); } catch (e) { location.href = location.href; } }
      setTimeout(go, 4000); /* never trap the page, even if a promise hangs */
      setTimeout(go, ms);
      return go;
    }

    /* ---------------- 1) the footer button ---------------- */
    var btnEl = null, noteEl = null, busy = false;
    function renderText() {
      if (btnEl && !busy) btnEl.textContent = t("btn");
      if (noteEl) noteEl.textContent = t("note");
    }
    function injectStyle() {
      if (document.getElementById("studio-cache-care-style")) return;
      var st = document.createElement("style");
      st.id = "studio-cache-care-style";
      st.textContent =
        ".studio-cache-care{margin:14px auto 6px;padding:8px 12px;text-align:center;" +
        "font-size:12px;line-height:1.5;opacity:.85}" +
        ".studio-cache-care .scc-btn{appearance:none;-webkit-appearance:none;background:none;border:0;" +
        "padding:4px 6px;cursor:pointer;font:inherit;font-weight:700;color:inherit;" +
        "text-decoration:underline;text-underline-offset:3px}" +
        ".studio-cache-care .scc-btn:disabled{opacity:.5;cursor:default;text-decoration:none}" +
        ".studio-cache-care .scc-btn:active{opacity:.65}" +
        ".studio-cache-care .scc-note{display:block;margin-top:1px;font-size:11px;opacity:.75}";
      (document.head || document.documentElement).appendChild(st);
    }
    function buildStrip() {
      var el = document.createElement("div");
      el.className = "studio-cache-care";
      el.id = "studioCacheCare";
      btnEl = document.createElement("button");
      btnEl.type = "button";
      btnEl.className = "scc-btn";
      noteEl = document.createElement("span");
      noteEl.className = "scc-note";
      el.appendChild(btnEl);
      el.appendChild(noteEl);
      btnEl.addEventListener("click", function () {
        if (busy) return; busy = true;
        btnEl.disabled = true; btnEl.textContent = t("busy");
        var go = reloadSoon(60);
        wipeAll().then(go, go);
      });
      renderText();
      return el;
    }
    function lastFooter() {
      var f = document.querySelectorAll("footer");
      return f.length ? f[f.length - 1] : null;
    }
    function place() {
      var el = document.getElementById("studioCacheCare");
      if (!el) {
        injectStyle();
        el = buildStrip();
        var host = lastFooter();
        if (host) host.appendChild(el); else document.body.appendChild(el);
        return !!host;
      }
      /* built as a body-end fallback, but a footer showed up later: move in */
      if (el.parentElement && el.parentElement.tagName !== "FOOTER") {
        var f = lastFooter();
        if (f) { f.appendChild(el); return true; }
      }
      return el.parentElement && el.parentElement.tagName === "FOOTER";
    }
    function mountButton() {
      if (!document.body) { setTimeout(mountButton, 100); return; }
      if (place()) return;
      if (!("MutationObserver" in window)) return;
      var mo = new MutationObserver(function () { if (place()) mo.disconnect(); });
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { mo.disconnect(); }, 15000);
    }
    document.addEventListener("studio-lang-change", renderText);
    mountButton();

    /* ---------------- 2) guarded auto-recovery ---------------- */
    var loadFired = document.readyState === "complete";
    var painted = false;
    function armPaint() {
      requestAnimationFrame(function () { requestAnimationFrame(function () { painted = true; }); });
    }
    if (loadFired) armPaint();
    else window.addEventListener("load", function () { loadFired = true; armPaint(); });
    function hasContent() {
      var b = document.body;
      if (!b) return false;
      var txt = (b.innerText || "").trim();
      if (txt.length >= 40) return true;
      var m = b.querySelector("canvas, svg, img, video");
      if (!m) return false;
      var r = m.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }
    function isReady() { return loadFired && painted && hasContent(); }
    /* exposed for the site's own checks and the verification rig */
    window.__studioCacheCare = { room: ROOM, isReady: isReady, wipeRoom: wipeRoom, wipeAll: wipeAll };

    function lastRecovery() {
      try { var m = JSON.parse(localStorage.getItem(LS_KEY) || "{}"); return m[ROOM] || 0; }
      catch (e) { return 0; }
    }
    function sessionRecovered() {
      try { return !!sessionStorage.getItem("scc-recovered:" + ROOM); } catch (e) { return false; }
    }
    function markRecovery() {
      try {
        var m = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
        m[ROOM] = Date.now();
        localStorage.setItem(LS_KEY, JSON.stringify(m));
      } catch (e) {}
      try { sessionStorage.setItem("scc-recovered:" + ROOM, "1"); } catch (e) {}
    }
    function fireRecovery() {
      markRecovery();
      var go = reloadSoon(60);
      wipeRoom().then(go, go);
    }
    (function armWatchdog() {
      if (sessionRecovered()) return;              /* never twice in one session */
      if (Date.now() - lastRecovery() < DAY) return; /* at most once per room per day */
      var budget = BUDGETS[ROOM] || DEFAULT_BUDGET;
      var started = performance.now();
      var graced = false;
      var iv = setInterval(function () {
        if (isReady()) { clearInterval(iv); return; }
        if (performance.now() - started < budget) return;
        if (document.visibilityState !== "visible") return; /* wait for a visible tick */
        if (navigator.onLine === false) { clearInterval(iv); return; }
        if (!graced) { graced = true; budget += GRACE; return; } /* one grace pass: "merely slow" gets its chance */
        clearInterval(iv);
        fireRecovery();
      }, 500);
    })();
  } catch (e) {}
})();

/* =====================================================================
 * studio-motion (2026-12-31, Ryuichi "5件実装する"): the motion
 * standards adopted from the Charles Liu 20-effects study
 * (~/workspace/site-design-study-2026-12-31-DgYO7KYRrdQ/STUDY.md).
 * Appended to nav-warm.js — the one script the portal and every room
 * already load — so the standards exist everywhere at once. The
 * warming and cache-care code above is untouched.
 *
 *  1) Overshoot tokens: photo-wall's --spring / --spring-soft are
 *     promoted to the shared :root tokens every room can use. Rooms
 *     that defined their own --spring keep working; the shared value
 *     is the standard landing curve (cubic-bezier(.3,1.45,.55,1)).
 *  2) Pop-in: the standard appearance for overlay sheets / modals /
 *     panels — scale .96 -> 1 with the spring landing, transform
 *     kept on the independent `scale` property so it composes with
 *     each element's own transform (centering translates etc.).
 *     The animation (re)starts whenever a display:none overlay is
 *     shown, which is exactly the appearance moment. Under
 *     prefers-reduced-motion it degrades to a plain fade.
 *  3) Count-up (portal + Universe only): a count that is shown for
 *     the first time counts up once and always settles on the exact
 *     final value (the element's original text is restored at the
 *     end, so no rounded intermediate can survive). Reduced motion
 *     or no IntersectionObserver = the static value, untouched.
 * ===================================================================== */
(function () {
  "use strict";
  try {
    var seg = (location.pathname.split("/").filter(Boolean)[0] || "").replace(/\.html$/, "");
    var ROOM = seg || "portal";
    try { document.documentElement.classList.add("studio-pg-" + ROOM); } catch (e) {}

    if (!document.getElementById("studio-motion-style")) {
      var st = document.createElement("style");
      st.id = "studio-motion-style";
      st.textContent =
        "html:root{--spring:cubic-bezier(.3,1.45,.55,1);--spring-soft:cubic-bezier(.3,1.22,.55,1)}" +
        "@keyframes studio-pop-in{0%{opacity:0;scale:.96}100%{opacity:1;scale:1}}" +
        "@keyframes studio-fade-in{0%{opacity:0}100%{opacity:1}}" +
        ".studio-pop-in{animation:studio-pop-in .32s var(--spring) both}" +
        ".modal-bg .modal{animation:studio-pop-in .32s var(--spring) both;transform-origin:50% 100%}" +
        ".overlay .sheet{animation:studio-pop-in .32s var(--spring) both}" +
        "#modal .sheet{animation:studio-pop-in .32s var(--spring) both}" +
        ".rt-ovl .rt-panel{animation:studio-pop-in .32s var(--spring) both}" +
        ".lpv .lpv-img{animation:studio-pop-in .3s var(--spring) both}" +
        ".sv-layer .sv-2dcard{animation:studio-pop-in .3s var(--spring) both}" +
        ".studio-pg-universe #card,.studio-pg-universe #pin-preview{animation:studio-pop-in .3s var(--spring) both}" +
        ".studio-pg-portal #studio-lang-menu{animation:studio-pop-in .3s var(--spring) both}" +
        ".studio-pg-portal #studio-acct-panel{transition:transform .34s var(--spring),opacity .34s var(--spring)}" +
        "@media (prefers-reduced-motion: reduce){" +
        ".studio-pop-in,.modal-bg .modal,.overlay .sheet,#modal .sheet,.rt-ovl .rt-panel," +
        ".lpv .lpv-img,.sv-layer .sv-2dcard,.studio-pg-universe #card,.studio-pg-universe #pin-preview," +
        ".studio-pg-portal #studio-lang-menu{animation:studio-fade-in .18s ease both}}";
      (document.head || document.documentElement).appendChild(st);
    }

    var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reduced || !("requestAnimationFrame" in window)) return;

    /* ---------------- count-up core ---------------- */
    function fmt(n) { return n.toLocaleString("en-US"); }
    function countUp(target, render) {
      var t0 = null, DUR = 900;
      function frame(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / DUR);
        var e = 1 - Math.pow(1 - p, 3);
        render(Math.round(target * e), p === 1);
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
    function makeIO(cb) {
      if (!("IntersectionObserver" in window)) return null;
      return new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { cb(en.target); }
        });
      }, { threshold: 0.2 });
    }

    /* ---------------- portal: .onair count badges ---------------- */
    function setupPortalCounts() {
      var io = makeIO(function (el) { if (io) io.unobserve(el); runOnAir(el); });
      document.querySelectorAll(".onair").forEach(function (el) {
        var node = null;
        for (var i = 0; i < el.childNodes.length; i++) {
          var nd = el.childNodes[i];
          if (nd.nodeType === 3 && /\d/.test(nd.nodeValue || "")) { node = nd; break; }
        }
        if (!node) return;
        var m = (node.nodeValue || "").match(/^(\s*)(\d[\d,]*)(\s+[\s\S]*)$/);
        if (!m) return;
        el.__cu = { node: node, pre: m[1], num: parseInt(m[2].replace(/,/g, ""), 10), rest: m[3], finalText: node.nodeValue };
        if (io) io.observe(el); else runOnAir(el);
      });
    }
    function runOnAir(el) {
      var d = el.__cu;
      if (!d || el.__cuDone) return;
      el.__cuDone = true;
      countUp(d.num, function (v, done) {
        if (!d.node.parentNode) return; /* language switch replaced the text: leave it alone */
        d.node.nodeValue = done ? d.finalText : d.pre + fmt(v) + d.rest;
      });
    }

    /* ---------------- universe: legend .cnt counts ---------------- */
    /* Both legends carry counts: #rooms (room legend, sky mode) and
     * #genres (genre legend, earth mode) — the app toggles which one
     * is shown, so the observer sits on their common parent #side
     * and the scan covers both. */
    function setupUniverseCounts() {
      var box = document.getElementById("side") || document.getElementById("rooms");
      if (!box) { setTimeout(setupUniverseCounts, 600); return; }
      /* "already counted" is tracked per row element and per
       * colour|value key — but only once a count actually ran.
       * (The legend exists twice in the DOM, one list hidden; a
       * seen-gate would let the hidden list consume the keys and
       * starve the visible one.) */
      var countedRows = new WeakSet();
      var countedKeys = {};
      var io = makeIO(function (el) { if (io) io.unobserve(el); runCnt(el); });
      function scan() {
        box.querySelectorAll("#rooms .cnt, #genres .cnt").forEach(function (c) {
          if (c.__cuSeen) return;
          var raw = (c.textContent || "").trim();
          var v = parseInt(raw.replace(/[^\d]/g, ""), 10);
          if (!isFinite(v) || String(v) !== raw.replace(/,/g, "")) return;
          var row = c.parentElement;
          var dot = row ? row.querySelector(".dot") : null;
          var key = (dot ? dot.style.background : "") + "|" + v;
          if ((row && countedRows.has(row)) || countedKeys[key]) { c.__cuSeen = true; return; }
          c.__cuSeen = true;
          c.__cu = { num: v, finalText: c.textContent, row: row, key: key, countedRows: countedRows, countedKeys: countedKeys };
          if (io) io.observe(c); else runCnt(c);
        });
      }
      if ("MutationObserver" in window) {
        new MutationObserver(scan).observe(box, { childList: true, subtree: true, characterData: true });
      }
      scan();
    }
    function runCnt(c) {
      var d = c.__cu;
      if (!d || c.__cuDone) return;
      c.__cuDone = true;
      if (d.row && d.countedRows) d.countedRows.add(d.row);
      if (d.key && d.countedKeys) d.countedKeys[d.key] = true;
      countUp(d.num, function (v, done) {
        c.textContent = done ? d.finalText : fmt(v);
      });
    }

    function boot() {
      if (ROOM === "portal") setupPortalCounts();
      else if (ROOM === "universe") setupUniverseCounts();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  } catch (e) {}
})();

/* ================================================================
   studio-version-catchup (appended 2026-12-31, catch-up fix).
   Owner requirement: every page catches up to the newest published
   version by itself, whatever state the device's caches or service
   worker are in, without the owner clearing anything by hand — and
   without ever wiping the saved offline library (this module never
   deletes a cache; it only asks for an update and reloads, once,
   guarded).
   Two triggers:
   (1) controllerchange — a new worker took control: reload once so
       THIS page's bytes are the new version too (the worker alone
       does not swap an already-open document).
   (2) resume probe — on pageshow (persisted) and on becoming
       visible, fetch this page's own URL with cache:"no-store" and
       compare the ETag with the remembered one. If the published
       bytes moved, update the worker registration and reload once.
       This is the only path that reaches the home-screen-app case,
       where iOS restores a memory snapshot with no navigation and
       no fetch event at all.
   Guards: one catch-up reload per page per 10 minutes
   (sessionStorage), at most 3 per day per page (localStorage);
   never while hidden or offline. localStorage only — no cache or
   service-worker state is modified here beyond registration.update().
   ================================================================ */
(function () {
  try {
    if (!("serviceWorker" in navigator)) return;
    var DAY = new Date().toISOString().slice(0, 10);
    function guardAllows() {
      try {
        if (document.hidden || (navigator.onLine === false)) return false;
        var last = +(sessionStorage.getItem("svcReloadAt") || 0);
        if (Date.now() - last < 10 * 60 * 1000) return false;
        var dc = JSON.parse(localStorage.getItem("svcReloadDay") || "null");
        if (dc && dc.day === DAY && dc.count >= 3) return false;
        return true;
      } catch (e) { return false; }
    }
    function guardMark() {
      try {
        sessionStorage.setItem("svcReloadAt", String(Date.now()));
        var dc = JSON.parse(localStorage.getItem("svcReloadDay") || "null");
        if (!dc || dc.day !== DAY) dc = { day: DAY, count: 0 };
        dc.count += 1;
        localStorage.setItem("svcReloadDay", JSON.stringify(dc));
      } catch (e) {}
    }
    function reloadOnce() {
      if (!guardAllows()) return;
      guardMark();
      try { location.reload(); } catch (e) {}
    }
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (hadController) reloadOnce();
    });
    var pathKey = "svcEtag:" + location.pathname;
    function probe() {
      if (document.hidden || (navigator.onLine === false)) return;
      fetch(location.href, { method: "GET", cache: "no-store", credentials: "same-origin" })
        .then(function (res) {
          if (!res || !res.ok) return null;
          var tag = res.headers.get("ETag") || res.headers.get("Last-Modified") || "";
          return res.text().then(function () { return tag; });
        })
        .then(function (tag) {
          if (!tag) return;
          var prev = null;
          try { prev = localStorage.getItem(pathKey); } catch (e) {}
          try { localStorage.setItem(pathKey, tag); } catch (e) {}
          if (prev && prev !== tag) {
            if (navigator.serviceWorker.getRegistration) {
              navigator.serviceWorker.getRegistration()
                .then(function (reg) { if (reg) return reg.update(); })
                .catch(function () {})
                .then(function () { reloadOnce(); });
            } else {
              reloadOnce();
            }
          }
        })
        .catch(function () {});
    }
    var probeQueued = false;
    function queueProbe() {
      if (probeQueued) return;
      probeQueued = true;
      setTimeout(function () { probeQueued = false; probe(); }, 1200);
    }
    window.addEventListener("pageshow", function (ev) { if (ev.persisted) queueProbe(); });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) queueProbe();
    });
    /* One probe at boot as well: it sets the baseline validator for
       this visit and, if the document itself was served stale (an
       older worker's stored copy), detects the move against the
       validator remembered from the previous visit and reloads onto
       the current bytes. Without it, a publish landing between page
       load and the first resume would be absorbed as the baseline
       while the page still shows the old bytes. */
    setTimeout(probe, 1500);
  } catch (e) {}
})();
