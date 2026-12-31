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
        return p === "/" || p === "/index.html" || p === "/portal-rest.html" || p.indexOf("/portal-late/") === 0;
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
