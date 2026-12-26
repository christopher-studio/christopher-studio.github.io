/* VOCAB — 今日の単語 (daily spotlight, C-fill 2026-12-26).
   Same grammar as FILM 今日の一本 / BRAIN 今日の知識: one word chosen
   deterministically by the local date seed, shown at the top of the book
   view, tap lands on that word's detail through the room's own deep
   link (?vid=, which app.js opens on load). Pool = the room's canonical
   VOCAB_DATA only; no new facts. Added file only. */
(function () {
  'use strict';
  var T = {
    head: { ja: '今日の単語', en: "Today's Word", ko: '오늘의 단어', es: 'La palabra de hoy', fr: 'Le mot du jour', zh: '今日单词', zht: '今日單詞', pt: 'A palavra de hoje', de: 'Wort des Tages', it: 'La parola di oggi' },
    sub: { ja: '日付で決まる今日の1語です。タップすると詳細が開きます。', en: 'One word chosen by the date. Tap to open its detail.', ko: '날짜로 정해지는 오늘의 단어 하나. 누르면 상세가 열립니다.', es: 'Una palabra elegida por la fecha. Toca para ver el detalle.', fr: 'Un mot choisi par la date. Touchez pour ouvrir le détail.', zh: '由日期决定的一词。点按打开详情。', zht: '由日期決定的一詞。點按開啟詳情。', pt: 'Uma palavra escolhida pela data. Toque para abrir o detalhe.', de: 'Ein Wort, gewählt nach dem Datum. Tippen öffnet die Details.', it: 'Una parola scelta dalla data. Tocca per aprire il dettaglio.' }
  };
  var LANGS = window.VOCAB_LANGS || ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  function lang() {
    var v = null;
    try { v = localStorage.getItem('vocab-lang'); } catch (e) {}
    return LANGS.indexOf(v) >= 0 ? v : 'ja';
  }
  function seedIndex(n) {
    var d = new Date();
    var s = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var h = 2166136261;
    var str = 'vocab:' + s;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) % n;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function build() {
    var DATA = window.VOCAB_DATA || [];
    if (!DATA.length) return false;
    var host = document.getElementById('bookView');
    if (!host) return false;
    if (document.getElementById('dailySpotlight')) return true;
    var L = lang();
    var e = DATA[seedIndex(DATA.length)];
    var w = e.n[L] || e.n.en || e.n.ja || '';
    var gloss = (L !== 'en' && e.n.en && e.n.en !== w) ? e.n.en : '';
    var gname = '';
    (window.VOCAB_GENRES || []).forEach(function (g) { if (g.k === e.g) gname = (g.n && (g.n[L] || g.n.en)) || ''; });
    var el = document.createElement('section');
    el.id = 'dailySpotlight';
    el.setAttribute('aria-label', T.head[L]);
    el.style.cssText = 'margin:14px 0 6px;padding:14px 16px;border:1px solid var(--line2,#D8CFBB);border-left:5px solid var(--red,#B03A2E);border-radius:14px;background:var(--card,#FFFDF7);color:var(--ink,#1D2433);box-shadow:var(--shadow,none)';
    el.innerHTML =
      '<div style="font-size:11px;font-weight:800;letter-spacing:.14em;opacity:.75">' + esc(T.head[L]) + (gname ? ' · ' + esc(gname) : '') + '</div>' +
      '<button type="button" id="dsGo" style="display:block;width:100%;text-align:left;background:none;border:0;padding:8px 0 0;cursor:pointer;color:inherit;font:inherit">' +
      '<span style="display:block;font-size:21px;font-weight:800;line-height:1.35">' + esc(w) + '</span>' +
      (gloss ? '<span style="display:block;margin-top:4px;font-size:14px;color:var(--ink2,#4A5265)">' + esc(gloss) + '</span>' : '') +
      '<span style="display:block;margin-top:9px;font-size:12px;color:var(--ink2,#4A5265)">' + esc(T.sub[L]) + '</span>' +
      '</button>';
    var band = host.querySelector('.exhibit-band');
    if (band) host.insertBefore(el, band); else host.insertBefore(el, host.firstChild);
    document.getElementById('dsGo').addEventListener('click', function () {
      location.href = location.pathname + '?vid=' + encodeURIComponent(e.vid);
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
