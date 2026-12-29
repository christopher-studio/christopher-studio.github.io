/* SOCIOLOGY LENS (soc) addon — COCKTAILS. Separate file; appends one
   section in the card's own grammar (.rsec head + .rtext body) at the
   end of article.card for drinks that have a soc entry in
   soc-lens-data.js (window.__SOC_LENS__). Current drink id is read
   from the card's report button data-rpt ("COCKTAILS | <id> | <name>").
   Language follows the room: window.__CK_LANG__ / <html lang>. */
(function () {
  'use strict';
  var HEAD = { ja: "社会学の視点", en: "A Sociology Lens", ko: "사회학의 시점", zh: "社会学的视角", zht: "社會學的視角", es: "Una mirada sociológica", fr: "Un regard sociologique", de: "Ein soziologischer Blick", pt: "Um olhar sociológico", it: "Uno sguardo sociologico" };
  function lang() {
    var l = (window.__CK_LANG__ || document.documentElement.lang || 'ja').toLowerCase();
    if (HEAD[l]) return l;
    var two = l.slice(0, 2);
    return HEAD[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function cardId(card) {
    var btn = card.querySelector('.studio-rpt-btn');
    if (!btn) return null;
    var raw = btn.getAttribute('data-rpt');
    if (!raw) return null;
    try {
      var parts = decodeURIComponent(raw).split(' | ');
      if (parts.length >= 2 && parts[0] === 'COCKTAILS' && parts[1]) return parts[1];
    } catch (e) {}
    return null;
  }
  function ensure() {
    var D = window.__SOC_LENS__; if (!D) return;
    var card = document.querySelector('article.card');
    if (!card) return;
    var id = cardId(card); if (!id) return;
    var lg = lang();
    var existing = card.querySelector('.ck-soc');
    if (existing) {
      if (existing.getAttribute('data-soc-id') === id && existing.getAttribute('data-soc-lang') === lg) return;
      existing.remove();
    }
    var e = D[id]; if (!e) return;
    var txt = e[lg] || e.en || e.ja; if (!txt) return;
    var wrap = document.createElement('div');
    wrap.className = 'ck-soc';
    wrap.setAttribute('data-soc-id', id);
    wrap.setAttribute('data-soc-lang', lg);
    wrap.innerHTML = '<div class="rsec">' + esc(HEAD[lg]) + '</div><p class="rtext">' + esc(txt) + '</p>';
    card.appendChild(wrap);
  }
  function boot() {
    if (window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 40); }).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('click', function () { setTimeout(ensure, 80); }, true);
    setInterval(ensure, 900);
    ensure();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
