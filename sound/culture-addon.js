/* SOUND room culture-history addon — SEPARATE file (2026-12-23 expansion lane).
   Adds one tab, "Instruments & Formats — a cultural history", to the SOUND room
   without modifying canonical SOUND code or data. Data: window.SOUND_CULTURE
   (culture-data.js). Labels in all 10 languages; body text ja/en (SOUND's
   recorded body convention). Language follows the room: localStorage
   'studio-lang', else <html lang>, else 'ja'. Colours reuse the room's CSS
   variables only — no new colours. */
(function () {
  'use strict';
  var L = {
    ja: { tab: '楽器とフォーマットの文化史', fmt: 'フォーマットの文化史', inst: '楽器の文化史', view: '音楽学の視点', spec: '規格・成り立ち', src: '出典', close: '閉じる', back: '戻る', count: '件のレコード' },
    en: { tab: 'Instruments & Formats: A Cultural History', fmt: 'Formats — Cultural History', inst: 'Instruments — Cultural History', view: "Musicology View", spec: 'Standard & Origins', src: 'Source', close: 'Close', back: 'Back', count: 'records' },
    ko: { tab: '악기와 포맷의 문화사', fmt: '포맷의 문화사', inst: '악기의 문화사', view: '음악학의 시점', spec: '규격·기원', src: '출처', close: '닫기', back: '뒤로', count: '개 레코드' },
    es: { tab: 'Historia cultural de instrumentos y formatos', fmt: 'Formatos — historia cultural', inst: 'Instrumentos — historia cultural', view: 'Mirada musicológica', spec: 'Estándar y orígenes', src: 'Fuente', close: 'Cerrar', back: 'Atrás', count: 'registros' },
    fr: { tab: 'Histoire culturelle des instruments et des formats', fmt: 'Formats — histoire culturelle', inst: 'Instruments — histoire culturelle', view: 'Regard musicologique', spec: 'Standard et origines', src: 'Source', close: 'Fermer', back: 'Retour', count: 'fiches' },
    zh: { tab: '乐器与格式的文化史', fmt: '格式的文化史', inst: '乐器的文化史', view: '音乐学视角', spec: '规格与起源', src: '出处', close: '关闭', back: '返回', count: '条记录' },
    zht: { tab: '樂器與格式的文化史', fmt: '格式的文化史', inst: '樂器的文化史', view: '音樂學視角', spec: '規格與起源', src: '出處', close: '關閉', back: '返回', count: '條記錄' },
    pt: { tab: 'História cultural de instrumentos e formatos', fmt: 'Formatos — história cultural', inst: 'Instrumentos — história cultural', view: 'Olhar musicológico', spec: 'Padrão e origens', src: 'Fonte', close: 'Fechar', back: 'Voltar', count: 'registos' },
    de: { tab: 'Kulturgeschichte der Instrumente und Formate', fmt: 'Formate — Kulturgeschichte', inst: 'Instrumente — Kulturgeschichte', view: 'Musikwissenschaftliche Sicht', spec: 'Standard und Herkunft', src: 'Quelle', close: 'Schließen', back: 'Zurück', count: 'Einträge' },
    it: { tab: 'Storia culturale di strumenti e formati', fmt: 'Formati — storia culturale', inst: 'Strumenti — storia culturale', view: 'Sguardo musicologico', spec: 'Standard e origini', src: 'Fonte', close: 'Chiudi', back: 'Indietro', count: 'schede' }
  };
  function lang() {
    var v = null;
    try { v = localStorage.getItem('studio-lang'); } catch (e) {}
    if (!v) v = document.documentElement.getAttribute('lang') || 'ja';
    v = String(v).toLowerCase().replace('_', '-');
    if (v.indexOf('zh-tw') === 0 || v.indexOf('zh-hk') === 0) v = 'zht';
    else v = v.split('-')[0];
    return L[v] ? v : 'ja';
  }
  function tx(o) { var l = lang(); return (o && (o[l] || o.en || o.ja)) || ''; }
  function bt(o) { var l = lang(); return (o && (o[l === 'ja' || l === 'en' ? l : 'en'] || o.en || o.ja)) || ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var DATA = window.SOUND_CULTURE || [];
  var stack = [];

  function tile(r) {
    return '<button class="cul-tile" data-cul="' + r.id + '">' +
      '<span class="cul-img"><img src="' + esc(r.img) + '" alt="" loading="lazy" onerror="this.parentNode.classList.add(\'cul-noimg\');this.remove()"></span>' +
      '<span class="cul-name">' + esc(tx(r.name)) + '</span>' +
      '<span class="cul-year">' + esc(r.year) + '</span></button>';
  }
  function renderView() {
    var t = L[lang()];
    var fmt = DATA.filter(function (r) { return r.cat === 'format'; });
    var inst = DATA.filter(function (r) { return r.cat === 'instrument'; });
    var main = document.querySelector('#main');
    if (!main) return;
    main.innerHTML = '<section class="view on cul-view">' +
      '<p class="cul-count">' + DATA.length + ' ' + esc(t.count) + '</p>' +
      '<h3 class="cul-h">' + esc(t.fmt) + '</h3><div class="cul-grid">' + fmt.map(tile).join('') + '</div>' +
      '<h3 class="cul-h">' + esc(t.inst) + '</h3><div class="cul-grid">' + inst.map(tile).join('') + '</div>' +
      '</section>';
    main.querySelectorAll('[data-cul]').forEach(function (b) {
      b.addEventListener('click', function () { openDetail(b.getAttribute('data-cul')); });
    });
    window.scrollTo({ top: 0 });
  }
  function openDetail(id) {
    var r = null;
    DATA.forEach(function (x) { if (x.id === id) r = x; });
    if (!r) return;
    stack.push(id);
    var t = L[lang()];
    var ov = document.getElementById('culOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'culOverlay';
      document.body.appendChild(ov);
    }
    ov.innerHTML = '<div class="cul-sheet" role="dialog" aria-modal="true">' +
      '<div class="cul-bar">' +
      (stack.length > 0 ? '<button class="cul-btn" id="culBack">' + esc(t.back) + '</button>' : '') +
      '<button class="cul-btn" id="culClose">' + esc(t.close) + '</button></div>' +
      '<span class="afit cul-hero-wrap"><img class="cul-hero" src="' + esc(r.img) + '" alt="" onerror="this.parentNode.remove()"></span>' +
      '<h3 class="cul-title">' + esc(tx(r.name)) + ' <span class="cul-yr">' + esc(r.year) + '</span></h3>' +
      '<p class="cul-head">' + esc(bt(r.head)) + '</p>' +
      '<h4 class="cul-sh">' + esc(t.spec) + '</h4><p>' + esc(bt(r.spec)) + '</p>' +
      '<h4 class="cul-sh">' + esc(t.view) + '</h4><p>' + esc(bt(r.view)) + '</p>' +
      '<p class="cul-src">' + esc(t.src) + ': ' + esc(bt(r.src)) + '</p>' +
      '</div>';
    ov.classList.add('on');
    document.getElementById('culClose').addEventListener('click', closeDetail);
    var bk = document.getElementById('culBack');
    if (bk) bk.addEventListener('click', function () { stack.pop(); closeDetail(); });
    ov.querySelector('.cul-sheet').scrollTop = 0;
  }
  function closeDetail() {
    var ov = document.getElementById('culOverlay');
    if (ov) { ov.classList.remove('on'); ov.innerHTML = ''; }
    stack = [];
  }
  function injectTab() {
    var tabs = document.getElementById('tabs');
    if (!tabs || tabs.querySelector('[data-culture-tab]')) return;
    var b = document.createElement('button');
    b.className = 'tab';
    b.setAttribute('role', 'tab');
    b.setAttribute('data-culture-tab', '1');
    b.setAttribute('aria-selected', 'false');
    b.textContent = L[lang()].tab;
    b.addEventListener('click', function () {
      tabs.querySelectorAll('.tab').forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
      b.setAttribute('aria-selected', 'true');
      renderView();
    });
    tabs.appendChild(b);
    // when the room re-renders with another tab active, our view is replaced by the room itself.
    tabs.querySelectorAll('.tab:not([data-culture-tab])').forEach(function (x) {
      x.addEventListener('click', function () { b.setAttribute('aria-selected', 'false'); });
    });
  }
  var mo = new MutationObserver(injectTab);
  function boot() {
    injectTab();
    var tabs = document.getElementById('tabs');
    if (tabs) mo.observe(tabs, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
