/* PAPERS daily spotlight (2026-12-26, STUDIO A/B/C rollout C):
   one paper a day, picked deterministically from the room's own
   canonical list (window.__PAPERS__) by the local date — the same
   grammar as FILM "Today's Pick" / BRAIN "Today's Knowledge".
   Addition only: no existing data or design is changed. Tapping the
   card lands on that paper's detail through the room's own route
   (#p=<slug>, handled by the page's hashchange route). All UI copy
   comes from this file's 10-language dictionary — no fallback to
   another language for the label or the hint. */
(function () {
  "use strict";
  var STR = {
    lab: { ja: "今日の1本", en: "Today's Paper", ko: "오늘의 한 편", es: "El artículo de hoy", fr: "L'article du jour", zh: "今日这一篇", zht: "今日這一篇", pt: "O artigo de hoje", de: "Der Artikel des Tages", it: "L'articolo di oggi" },
    sub: { ja: "タップでこの論文を開く", en: "Tap to open this paper", ko: "탭하면 이 논문이 열립니다", es: "Toca para abrir este artículo", fr: "Touchez pour ouvrir cet article", zh: "点按打开这篇论文", zht: "點按打開這篇論文", pt: "Toque para abrir este artigo", de: "Tippen, um diesen Artikel zu öffnen", it: "Tocca per aprire questo articolo" }
  };
  var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  function lang() {
    try { var v = localStorage.getItem("studio-lang"); if (v && LANGS.indexOf(v) >= 0) return v; } catch (e) {}
    return "ja";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dayNum(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function pickFor(d) {
    var pool = window.__PAPERS__ || [];
    if (!pool.length) return null;
    return pool[dayNum(d) % pool.length];
  }
  window.__DAILY_SPOTLIGHT__ = { pickFor: pickFor, dayNum: dayNum };
  function titleOf(p, lg) {
    if (lg === "ja") return p.jaTitle || p.title || "";
    var pack = window.__PAPERS_I18N__ && window.__PAPERS_I18N__[lg];
    var e = pack && pack[p.slug];
    if (e && e.title) return e.title;
    return p.title || p.jaTitle || "";
  }
  var styleDone = false;
  function addStyle() {
    if (styleDone) return; styleDone = true;
    var st = document.createElement("style");
    st.textContent = "#daily-spot{margin-top:26px}" +
      "#daily-spot .ds-card{display:block;width:100%;text-align:left;cursor:pointer;background:var(--paper,#fff);border:2px solid var(--edge,#22304a);border-radius:14px;box-shadow:6px 7px 0 rgba(34,48,74,.14);padding:16px 18px;color:var(--ink,#1c2733);font:inherit}" +
      "#daily-spot .ds-card:active{transform:translate(2px,2px);box-shadow:4px 5px 0 rgba(34,48,74,.14)}" +
      "#daily-spot .ds-lab{font-size:11px;font-weight:800;letter-spacing:.22em;color:var(--blue,#22304a)}" +
      "#daily-spot .ds-date{font-size:11px;color:var(--dim,#66707c);margin-left:10px;letter-spacing:.08em}" +
      "#daily-spot .ds-title{display:block;font-size:19px;font-weight:700;line-height:1.45;margin-top:6px}" +
      "#daily-spot .ds-meta{display:block;font-size:12.5px;color:var(--dim,#66707c);margin-top:5px;line-height:1.6}" +
      "#daily-spot .ds-sub{display:block;font-size:12.5px;font-weight:700;margin-top:8px}";
    document.head.appendChild(st);
  }
  var curLang = null, curSlug = null;
  function render() {
    var pool = window.__PAPERS__ || [];
    if (!pool.length) return false;
    var home = document.getElementById("view-home");
    if (!home) return false;
    var lg = lang();
    var p = pickFor(new Date());
    if (!p) return false;
    var sec = document.getElementById("daily-spot");
    if (!sec) {
      addStyle();
      sec = document.createElement("section");
      sec.id = "daily-spot";
      sec.setAttribute("aria-label", STR.lab[lg]);
      var anchor = home.querySelector(".colswitch") || home.querySelector(".fields") || document.getElementById("r2-weekly-sec");
      if (anchor && anchor.parentNode === home) home.insertBefore(sec, anchor);
      else home.appendChild(sec);
    }
    if (curLang === lg && curSlug === p.slug && sec.innerHTML) return true;
    curLang = lg; curSlug = p.slug;
    sec.setAttribute("aria-label", STR.lab[lg]);
    var d = new Date();
    var dstr = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    var meta = [p.authors, p.year, p.journal].filter(Boolean).join(" · ");
    sec.innerHTML = '<button type="button" class="ds-card" data-slug="' + esc(p.slug) + '">' +
      '<span class="ds-lab">' + esc(STR.lab[lg]) + '</span><span class="ds-date">' + esc(dstr) + "</span>" +
      '<span class="ds-title">' + esc(titleOf(p, lg)) + "</span>" +
      (meta ? '<span class="ds-meta">' + esc(meta) + "</span>" : "") +
      '<span class="ds-sub">' + esc(STR.sub[lg]) + " →</span></button>";
    var btn = sec.querySelector(".ds-card");
    btn.addEventListener("click", function () {
      var slug = btn.getAttribute("data-slug");
      if (location.hash === "#p=" + slug) { window.dispatchEvent(new HashChangeEvent("hashchange")); }
      else location.hash = "p=" + slug;
    });
    return true;
  }
  var tries = 0;
  (function boot() { if (render()) { setInterval(render, 1000); } else if (tries++ < 60) setTimeout(boot, 250); })();
})();
