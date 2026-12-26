/* COCKTAILS daily spotlight (2026-12-26, STUDIO A/B/C rollout C):
   one cocktail a day, picked deterministically from the room's own
   canonical list (DRINKS) by the local date — the same grammar as
   FILM "Today's Pick" / BRAIN "Today's Knowledge". Addition only:
   no existing data or design is changed. Tapping the card lands on
   that drink's recipe card through the room's own openDrink().
   All UI copy comes from this file's 10-language dictionary — no
   fallback to another language for the label or the hint. */
(function () {
  "use strict";
  var STR = {
    lab: { ja: "今日のカクテル", en: "Today's Cocktail", ko: "오늘의 칵테일", es: "El cóctel de hoy", fr: "Le cocktail du jour", zh: "今日鸡尾酒", zht: "今日雞尾酒", pt: "O coquetel de hoje", de: "Der Cocktail des Tages", it: "Il cocktail di oggi" },
    sub: { ja: "タップでレシピを開く", en: "Tap to open the recipe", ko: "탭하면 레시피가 열립니다", es: "Toca para abrir la receta", fr: "Touchez pour ouvrir la recette", zh: "点按打开配方", zht: "點按打開配方", pt: "Toque para abrir a receita", de: "Tippen, um das Rezept zu öffnen", it: "Tocca per aprire la ricetta" }
  };
  var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  function lang() {
    try { var v = localStorage.getItem("studio-lang"); if (v && LANGS.indexOf(v) >= 0) return v; } catch (e) {}
    return "ja";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dayNum(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function pool() { try { return (typeof DRINKS !== "undefined" && DRINKS) || []; } catch (e) { return []; } }
  function pickFor(d) {
    var pl = pool();
    if (!pl.length) return null;
    return pl[dayNum(d) % pl.length];
  }
  window.__DAILY_SPOTLIGHT__ = { pickFor: pickFor, dayNum: dayNum };
  var styleDone = false;
  function addStyle() {
    if (styleDone) return; styleDone = true;
    var st = document.createElement("style");
    st.textContent = "#daily-spot{margin:18px auto 0;max-width:1180px;padding:0 16px}" +
      "#daily-spot .ds-card{display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:1.5px solid currentColor;border-radius:12px;padding:14px 16px;color:inherit;font:inherit}" +
      "#daily-spot .ds-lab{font-size:11px;font-weight:700;letter-spacing:.24em;opacity:.75}" +
      "#daily-spot .ds-date{font-size:11px;opacity:.6;margin-left:10px;letter-spacing:.08em}" +
      "#daily-spot .ds-title{display:block;font-size:21px;font-weight:700;line-height:1.35;margin-top:5px}" +
      "#daily-spot .ds-meta{display:block;font-size:12.5px;opacity:.7;margin-top:4px}" +
      "#daily-spot .ds-sub{display:block;font-size:12.5px;font-weight:700;margin-top:8px}";
    document.head.appendChild(st);
  }
  var curLang = null, curId = null;
  function render() {
    var pl = pool();
    if (!pl.length) return false;
    var search = document.getElementById("cksearch");
    if (!search || !search.parentNode) return false;
    var lg = lang();
    var p = pickFor(new Date());
    if (!p) return false;
    var sec = document.getElementById("daily-spot");
    if (!sec) {
      addStyle();
      sec = document.createElement("section");
      sec.id = "daily-spot";
      search.parentNode.insertBefore(sec, search);
    }
    if (curLang === lg && curId === p.id && sec.innerHTML) return true;
    curLang = lg; curId = p.id;
    sec.setAttribute("aria-label", STR.lab[lg]);
    var d = new Date();
    var dstr = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    var meta = [p.cat, p.glass].filter(Boolean).join(" · ");
    sec.innerHTML = '<button type="button" class="ds-card" data-id="' + esc(p.id) + '">' +
      '<span class="ds-lab">' + esc(STR.lab[lg]) + '</span><span class="ds-date">' + esc(dstr) + "</span>" +
      '<span class="ds-title">' + esc(p.name || "") + "</span>" +
      (meta ? '<span class="ds-meta">' + esc(meta) + "</span>" : "") +
      '<span class="ds-sub">' + esc(STR.sub[lg]) + " →</span></button>";
    var btn = sec.querySelector(".ds-card");
    btn.addEventListener("click", function () {
      /* Land through the room's own shelf button for this drink (the
         same tap a reader makes on the shelf): it calls the room's
         openCard() into that section's card wrap and scrolls to it. */
      var pl2 = pool();
      var pick = null;
      for (var i = 0; i < pl2.length; i++) if (pl2[i].id === btn.getAttribute("data-id")) pick = pl2[i];
      if (!pick) return;
      var scope = document.getElementById("sec-" + pick.sec) || document.getElementById("shelves");
      if (!scope) return;
      var btns = scope.querySelectorAll("button.drink");
      for (var j = 0; j < btns.length; j++) {
        var nm = btns[j].querySelector(".nm");
        if (nm && nm.textContent === pick.name) { btns[j].click(); return; }
      }
    });
    return true;
  }
  var tries = 0;
  (function boot() { if (render()) { setInterval(render, 1000); } else if (tries++ < 80) setTimeout(boot, 250); })();
})();
