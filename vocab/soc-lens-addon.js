/* SOCIOLOGY LENS (soc) addon — VOCAB. Separate file; appends one
   .vx-block (same grammar as elements-addon.js) inside its own
   section.vx-elements into the word detail view carrying
   data-vocab-sid / data-vocab-group, for words that have a soc entry
   in soc-lens-data.js (window.__SOC_LENS__, key "<sid>|<group>").
   Language follows the room: localStorage 'vocab-lang' / <html lang>. */
(function () {
  'use strict';
  var HEAD = { ja: "社会学の視点", en: "A Sociology Lens", ko: "사회학의 시점", zh: "社会学的视角", zht: "社會學的視角", es: "Una mirada sociológica", fr: "Un regard sociologique", de: "Ein soziologischer Blick", pt: "Um olhar sociológico", it: "Uno sguardo sociologico" };
  function lang() {
    var l = null;
    try { l = localStorage.getItem('vocab-lang'); } catch (e) {}
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (HEAD[l]) return l;
    var two = l.slice(0, 2);
    return HEAD[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function scan() {
    var D = window.__SOC_LENS__; if (!D) return;
    var el = document.querySelector('[data-vocab-sid]');
    if (!el) return;
    var key = el.getAttribute('data-vocab-sid') + '|' + (el.getAttribute('data-vocab-group') || '');
    var lg = lang();
    var existing = el.querySelector('.vx-soc');
    if (existing) {
      if (existing.getAttribute('data-vx-key') === key && existing.getAttribute('data-vx-lang') === lg) return;
      existing.remove();
    }
    var e = D[key]; if (!e) return;
    var txt = e[lg] || e.en || e.ja; if (!txt) return;
    var sec = document.createElement('section');
    sec.className = 'vx-elements vx-soc';
    sec.setAttribute('data-vx-key', key);
    sec.setAttribute('data-vx-lang', lg);
    sec.innerHTML = '<div class="vx-block"><h4 class="vx-h">' + esc(HEAD[lg]) + '</h4><p class="vx-story">' + esc(txt) + '</p></div>';
    el.appendChild(sec);
  }
  function boot() {
    if (window.MutationObserver) new MutationObserver(function () { scan(); }).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', scan);
    setInterval(scan, 900);
    scan();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
