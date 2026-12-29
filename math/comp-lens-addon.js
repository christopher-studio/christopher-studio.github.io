/* COMPUTING-MECHANISMS LENS (comp) addon — MATH. Separate file; appends one
   section.blk (the room's own detail grammar: <section class="blk">
   <h3> + <p>) into #sheet .body for cards with an comp entry in
   comp-lens-data.js (window.__COMP_LENS__, key = card id from
   [data-open] clicks). Language follows the room: localStorage
   'studio-lang' / <html lang>. */
(function () {
  'use strict';
  var HEAD = { ja: "計算機の仕組みの視点", en: "A Computing-Mechanisms Lens", ko: "컴퓨팅 메커니즘의 시점", zh: "计算机制的视角", zht: "計算機制的視角", es: "Una mirada a los mecanismos de computación", fr: "Un regard sur les mécanismes informatiques", de: "Ein Blick auf Rechenmechanismen", pt: "Um olhar sobre os mecanismos de computação", it: "Uno sguardo ai meccanismi di calcolo" };
  var lastId = null;
  function lang() {
    var l = null;
    try { l = localStorage.getItem('studio-lang'); } catch (e) {}
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (HEAD[l]) return l;
    var two = l.slice(0, 2);
    return HEAD[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-open]') : null;
    if (t) { lastId = t.getAttribute('data-open'); setTimeout(ensure, 80); }
  }, true);
  function ensure() {
    var D = window.__COMP_LENS__; if (!D || !lastId) return;
    var sheet = document.getElementById('sheet');
    if (!sheet) return;
    var body = sheet.querySelector('.body');
    if (!body) return;
    var lg = lang();
    var existing = body.querySelector('.comp-blk');
    if (existing) {
      if (existing.getAttribute('data-comp-id') === lastId && existing.getAttribute('data-comp-lang') === lg) return;
      existing.remove();
    }
    var e = D[lastId]; if (!e) return;
    var txt = e[lg] || e.en || e.ja; if (!txt) return;
    var s = document.createElement('section');
    s.className = 'blk comp-blk';
    s.setAttribute('data-comp-id', lastId);
    s.setAttribute('data-comp-lang', lg);
    s.innerHTML = '<h3>' + esc(HEAD[lg]) + '</h3><p>' + esc(txt) + '</p>';
    body.appendChild(s);
  }
  function boot() {
    var sheet = document.getElementById('sheet');
    if (sheet && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 40); }).observe(sheet, { childList: true, subtree: true });
    setInterval(ensure, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
