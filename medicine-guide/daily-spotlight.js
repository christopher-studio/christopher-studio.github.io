/* MEDICINE — 今日の成分 (daily spotlight, C-fill 2026-12-26).
   Same grammar as FILM 今日の一本 / BRAIN 今日の知識: one core
   ingredient chosen deterministically by the local date seed, tap
   lands on that ingredient's detail via the room's own
   openDetail(id). Pool = window.__ING__, the room's canonical
   core-ingredient data only; no new facts. Added file only.
   Placement (2026-12-28, owner request): shown ONLY inside the
   学ぶ view (#view-study), as its first block — no longer after
   the tab bar, so it never appears on the symptom-check view. */
(function () {
  'use strict';
  var T = {
    head: { ja: '今日の成分', en: "Today's Ingredient", ko: '오늘의 성분', es: 'El ingrediente de hoy', fr: "L'ingrédient du jour", zh: '今日成分', zht: '今日成分', pt: 'O ingrediente de hoje', de: 'Wirkstoff des Tages', it: "L'ingrediente di oggi" },
    sub: { ja: '日付で決まる今日の成分です。タップすると詳細が開きます。', en: 'One ingredient chosen by the date. Tap to open its detail.', ko: '날짜로 정해지는 오늘의 성분 하나. 누르면 상세가 열립니다.', es: 'Un ingrediente elegido por la fecha. Toca para ver el detalle.', fr: 'Un ingrédient choisi par la date. Touchez pour ouvrir le détail.', zh: '由日期决定的一种成分。点按打开详情。', zht: '由日期決定的一種成分。點按開啟詳情。', pt: 'Um ingrediente escolhido pela data. Toque para abrir o detalhe.', de: 'Ein Wirkstoff, gewählt nach dem Datum. Tippen öffnet die Details.', it: 'Un ingrediente scelto dalla data. Tocca per aprire il dettaglio.' }
  };
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  function lang() {
    var v = null;
    try { v = localStorage.getItem('studio-lang'); } catch (e) {}
    return LANGS.indexOf(v) >= 0 ? v : 'ja';
  }
  function seedIndex(n) {
    var d = new Date();
    var s = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var h = 2166136261;
    var str = 'medicine:' + s;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) % n;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function build() {
    var DATA = window.__ING__ || [];
    if (!DATA.length) return false;
    var study = document.getElementById('view-study');
    if (!study) return false;
    if (document.getElementById('dailySpotlight')) return true;
    var L = lang();
    var g = DATA[seedIndex(DATA.length)];
    var name = (g.name && (g.name[L] || g.name.en || g.name.ja)) || g.id;
    var gloss = (L !== 'en' && g.name && g.name.en && g.name.en !== name) ? g.name.en : '';
    var el = document.createElement('section');
    el.id = 'dailySpotlight';
    el.setAttribute('aria-label', T.head[L]);
    el.style.cssText = 'margin:14px 0 6px;padding:14px 16px;border:1px solid var(--line2,#D8CFBB);border-left:5px solid var(--red,#B03A2E);border-radius:14px;background:var(--card,#FFFDF7);color:var(--ink,#1D2433)';
    el.innerHTML =
      '<div style="font-size:11px;font-weight:800;letter-spacing:.14em;opacity:.75">' + esc(T.head[L]) + '</div>' +
      '<button type="button" id="dsGo" style="display:block;width:100%;text-align:left;background:none;border:0;padding:8px 0 0;cursor:pointer;color:inherit;font:inherit">' +
      '<span style="display:block;font-size:21px;font-weight:800;line-height:1.35">' + esc(name) + '</span>' +
      (gloss ? '<span style="display:block;margin-top:4px;font-size:14px;color:var(--ink2,#4A5265)">' + esc(gloss) + '</span>' : '') +
      '<span style="display:block;margin-top:9px;font-size:12px;color:var(--ink2,#4A5265)">' + esc(T.sub[L]) + '</span>' +
      '</button>';
    study.insertBefore(el, study.firstChild);
    document.getElementById('dsGo').addEventListener('click', function () {
      if (typeof window.openDetail === 'function') window.openDetail(g.id);
    });
    return true;
  }
  if (!build()) {
    var n = 0, t = setInterval(function () { if (build() || ++n > 100) clearInterval(t); }, 150);
  }
})();
