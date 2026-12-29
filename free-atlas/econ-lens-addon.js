/* ECONOMICS LENS (econ) addon — FREE-ATLAS. Separate file; appends one
   section.fa-elements (same grammar as elements-addon.js: fa-block >
   h4.fa-h + p) into the .detail of article cards #rec-<id> for
   records with an econ entry in econ-lens-data.js (window.__ECON_LENS__).
   Language follows the room: window.__studioLang() / localStorage
   'studio-lang' / <html lang>. */
(function () {
  'use strict';
  var HEAD = { ja: "経済学の視点", en: "An Economics Lens", ko: "경제학의 시점", zh: "经济学视角", zht: "經濟學視角", es: "Una mirada económica", fr: "Un regard économique", de: "Ein wirtschaftlicher Blick", pt: "Um olhar económico", it: "Uno sguardo economico" };
  function lang() {
    var l = null;
    try { if (typeof window.__studioLang === 'function') l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.getAttribute('lang') || 'ja';
    l = String(l).toLowerCase();
    if (HEAD[l]) return l;
    var two = l.slice(0, 2);
    return HEAD[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ensureCard(card) {
    var D = window.__ECON_LENS__; if (!D) return;
    var id = card.id.replace(/^rec-/, '');
    var det = card.querySelector('.detail');
    if (!det) return;
    var lg = lang();
    var existing = det.querySelector('.fa-econ');
    if (existing) {
      if (existing.getAttribute('data-fa-lang') === lg) return;
      existing.remove();
    }
    var e = D[id]; if (!e) return;
    var txt = e[lg] || e.en || e.ja; if (!txt) return;
    var sec = document.createElement('section');
    sec.className = 'fa-elements fa-econ';
    sec.setAttribute('data-fa-id', id);
    sec.setAttribute('data-fa-lang', lg);
    sec.innerHTML = '<div class="fa-block"><h4 class="fa-h">' + esc(HEAD[lg]) + '</h4><p>' + esc(txt) + '</p></div>';
    det.appendChild(sec);
  }
  function ensureAll() {
    document.querySelectorAll('article.rec[id^="rec-"]').forEach(ensureCard);
  }
  function boot() {
    if (window.MutationObserver) new MutationObserver(function () { setTimeout(ensureAll, 60); }).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('click', function () { setTimeout(ensureAll, 100); }, true);
    setInterval(ensureAll, 1500);
    ensureAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
