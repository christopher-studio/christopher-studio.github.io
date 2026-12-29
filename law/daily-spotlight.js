/* LAW — 今日のカード (daily spotlight, C-fill 2026-12-26).
   Same grammar as FILM 今日の一本 / BRAIN 今日の知識: one card chosen
   deterministically by the local date seed, shown near the first view,
   tap lands on that card's detail (the room's own openCard).
   Pool = the room's canonical CARDS only; no new facts. Added file only. */
(function () {
  'use strict';
  var T = {
    head: { ja: '今日のカード', en: "Today's Card", ko: '오늘의 카드', es: 'La tarjeta de hoy', fr: 'La carte du jour', zh: '今日卡片', zht: '今日卡片', pt: 'O cartão de hoje', de: 'Karte des Tages', it: 'La carta di oggi' },
    sub: { ja: '日付で決まる今日の1枚です。タップすると詳細が開きます。', en: 'One card chosen by the date. Tap to open its detail.', ko: '날짜로 정해지는 오늘의 한 장. 누르면 상세가 열립니다.', es: 'Una tarjeta elegida por la fecha. Toca para ver el detalle.', fr: 'Une carte choisie par la date. Touchez pour ouvrir le détail.', zh: '由日期决定的一张卡片。点按打开详情。', zht: '由日期決定的一張卡片。點按開啟詳情。', pt: 'Um cartão escolhido pela data. Toque para abrir o detalhe.', de: 'Eine Karte, gewählt nach dem Datum. Tippen öffnet die Details.', it: 'Una carta scelta dalla data. Tocca per aprire il dettaglio.' }
  };
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  function lang() {
    var v = null;
    try { v = localStorage.getItem('law-lang') || localStorage.getItem('studio-lang'); } catch (e) {}
    return LANGS.indexOf(v) >= 0 ? v : 'ja';
  }
  function tx(o, L) { return (o && (o[L] || o.en || o.ja)) || ''; }
  function seedIndex(n) {
    var d = new Date();
    var s = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var h = 2166136261;
    var str = 'law:' + s;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) % n;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function build() {
    if (typeof CARDS === 'undefined' || !CARDS.length) return false;
    var host = document.getElementById('view-wall');
    if (!host) return false;
    var L = lang();
    var c = CARDS[seedIndex(CARDS.length)];
    var scene = (typeof SCENES !== 'undefined' && SCENES[c.scene]) ? tx(SCENES[c.scene].names, L) : '';
    var lawLine = tx(c.lawName, L) + ' ' + tx(c.articleLabel, L);
    var el = document.createElement('section');
    el.id = 'dailySpotlight';
    el.setAttribute('aria-label', T.head[L]);
    el.style.cssText = 'margin:0 0 14px;padding:14px 16px;border:1px solid var(--line,#D8CFBB);border-radius:14px;background:var(--card,#FFFDF7);color:var(--ink,#1D2433)';
    el.innerHTML =
      '<div style="font-size:11px;font-weight:800;letter-spacing:.14em;opacity:.75">' + esc(T.head[L]) + (scene ? ' · ' + esc(scene) : '') + '</div>' +
      '<button type="button" id="dsGo" style="display:block;width:100%;text-align:left;background:none;border:0;padding:8px 0 0;cursor:pointer;color:inherit;font:inherit">' +
      '<span style="display:block;font-size:19px;font-weight:800;line-height:1.35">' + esc(tx(c.title, L)) + '</span>' +
      '<span style="display:block;margin-top:5px;font-size:13.5px;line-height:1.55;color:var(--ink2,#4A5265)">' + esc(tx(c.one, L)) + '</span>' +
      '<span style="display:block;margin-top:7px;font-size:12.5px;font-weight:700">' + esc(lawLine) + '</span>' +
      '<span style="display:block;margin-top:9px;font-size:12px;color:var(--ink2,#4A5265)">' + esc(T.sub[L]) + '</span>' +
      '</button>';
    host.insertBefore(el, host.firstChild);
    document.getElementById('dsGo').addEventListener('click', function () {
      if (typeof openCard === 'function') openCard(c.id);
    });
    var sel = document.getElementById('langSel');
    if (sel) sel.addEventListener('change', function () {
      setTimeout(function () { var old = document.getElementById('dailySpotlight'); if (old) old.remove(); build(); }, 80);
    });
    return true;
  }
  if (!build()) {
    var n = 0, t = setInterval(function () { if (build() || ++n > 40) clearInterval(t); }, 100);
  }
})();
