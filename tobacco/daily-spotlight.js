/* TOBACCO daily spotlight (2026-12-26, STUDIO A/B/C rollout C):
   one record a day, picked with the very same seed and pool as the
   room's existing vitrine (head brands, daySeed = YYYYMMDD), so the
   spotlight and the vitrine always name the same record. The strip
   is visible in the first view and tapping it lands on that record's
   detail through the room's own [data-open] delegation (openDetail).
   Addition only: no existing data or design is changed. All UI copy
   comes from this file's 10-language dictionary — no fallback to
   another language for the label or the hint. */
(function () {
  "use strict";
  var STR = {
    lab: { ja: "今日の1件", en: "Today's Record", ko: "오늘의 한 건", es: "El registro de hoy", fr: "La pièce du jour", zh: "今日这一件", zht: "今日這一件", pt: "O registo de hoje", de: "Das Stück des Tages", it: "Il pezzo di oggi" },
    sub: { ja: "タップでこのレコードを開く", en: "Tap to open this record", ko: "탭하면 이 기록이 열립니다", es: "Toca para abrir este registro", fr: "Touchez pour ouvrir cette fiche", zh: "点按打开这条记录", zht: "點按打開這條記錄", pt: "Toque para abrir este registo", de: "Tippen, um diesen Eintrag zu öffnen", it: "Tocca per aprire questa scheda" }
  };
  var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  function lang() {
    try { var v = localStorage.getItem("studio-lang"); if (v && LANGS.indexOf(v) >= 0) return v; } catch (e) {}
    return "ja";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function daySeed(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function pool() {
    var D = window.TOBACCO || { brands: [] };
    return (D.brands || []).filter(function (b) { return !b.family; });
  }
  function pickFor(d) {
    var pl = pool();
    if (!pl.length) return null;
    return pl[daySeed(d) % pl.length];
  }
  window.__DAILY_SPOTLIGHT__ = { pickFor: pickFor, daySeed: daySeed };
  var styleDone = false;
  function addStyle() {
    if (styleDone) return; styleDone = true;
    var st = document.createElement("style");
    st.textContent = "#daily-spot{max-width:1180px;margin:14px auto 0;padding:0 16px}" +
      "#daily-spot .ds-card{display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:1.5px solid var(--gold,#b08d3e);border-radius:12px;padding:13px 16px;color:inherit;font:inherit}" +
      "#daily-spot .ds-lab{font-size:11px;font-weight:700;letter-spacing:.24em;color:var(--gold,#b08d3e)}" +
      "#daily-spot .ds-date{font-size:11px;opacity:.65;margin-left:10px;letter-spacing:.08em}" +
      "#daily-spot .ds-title{display:block;font-size:20px;font-weight:700;line-height:1.35;margin-top:5px}" +
      "#daily-spot .ds-meta{display:block;font-size:12.5px;opacity:.72;margin-top:4px}" +
      "#daily-spot .ds-sub{display:block;font-size:12.5px;font-weight:700;margin-top:8px}";
    document.head.appendChild(st);
  }
  var curLang = null, curId = null;
  function render() {
    var pl = pool();
    if (!pl.length) return false;
    var tabs = document.querySelector("nav.tabs");
    if (!tabs || !tabs.parentNode) return false;
    var lg = lang();
    var p = pickFor(new Date());
    if (!p) return false;
    var sec = document.getElementById("daily-spot");
    if (!sec) {
      addStyle();
      sec = document.createElement("section");
      sec.id = "daily-spot";
      tabs.parentNode.insertBefore(sec, tabs);
    }
    if (curLang === lg && curId === p.id && sec.innerHTML) return true;
    curLang = lg; curId = p.id;
    sec.setAttribute("aria-label", STR.lab[lg]);
    var d = new Date();
    var dstr = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    var sub = p.names && p.names[lg] && p.names[lg] !== p.name ? p.names[lg] : (lg === "ja" && p.name_ja ? p.name_ja : "");
    var meta = [sub, (typeof p.maker==="object"&&p.maker?(p.maker[lg]||p.maker.en||p.maker.ja||""):p.maker)].filter(Boolean).join(" · ");
    sec.innerHTML = '<button type="button" class="ds-card" data-open="' + esc(p.id) + '">' +
      '<span class="ds-lab">' + esc(STR.lab[lg]) + '</span><span class="ds-date">' + esc(dstr) + "</span>" +
      '<span class="ds-title">' + esc(p.name || "") + "</span>" +
      (meta ? '<span class="ds-meta">' + esc(meta) + "</span>" : "") +
      '<span class="ds-sub">' + esc(STR.sub[lg]) + " →</span></button>";
    return true;
  }
  var tries = 0;
  (function boot() { if (render()) { setInterval(render, 1000); } else if (tries++ < 80) setTimeout(boot, 250); })();
})();
