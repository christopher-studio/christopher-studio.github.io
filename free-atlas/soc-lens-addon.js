/* SOCIOLOGY LENS (soc) addon — FREE-ATLAS. Separate file; appends one
   section.fa-elements (same grammar as elements-addon.js: fa-block >
   h4.fa-h + p) into the .detail of article cards #rec-<id> for
   records with a soc entry in soc-lens-data.js (window.__SOC_LENS__).
   Language follows the room: window.__studioLang() / localStorage
   'studio-lang' / <html lang>. */
(function () {
  'use strict';
  var HEAD = { ja: "社会学の視点", en: "A Sociology Lens", ko: "사회학의 시점", zh: "社会学的视角", zht: "社會學的視角", es: "Una mirada sociológica", fr: "Un regard sociologique", de: "Ein soziologischer Blick", pt: "Um olhar sociológico", it: "Uno sguardo sociologico" };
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
    var D = window.__SOC_LENS__; if (!D) return;
    var id = card.id.replace(/^rec-/, '');
    var det = card.querySelector('.detail');
    if (!det) return;
    var lg = lang();
    var existing = det.querySelector('.fa-soc');
    if (existing) {
      if (existing.getAttribute('data-fa-lang') === lg) return;
      existing.remove();
    }
    var e = D[id]; if (!e) return;
    var txt = e[lg] || e.en || e.ja; if (!txt) return;
    var sec = document.createElement('section');
    sec.className = 'fa-elements fa-soc';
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
