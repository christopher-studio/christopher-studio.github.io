/* SOCIOLOGY LENS (soc) addon — SIGNS (HANDS). Separate file; appends
   one .row in the room's own row grammar (<div class="row"><div
   class="lab">HEAD</div><p>TEXT</p></div>) into:
   - dictionary cards article.sign (key "dict:<GLOSS>" from the h2), and
   - world language cards article#wlang-<CODE> .wlang-body .rows
     (key "wlang:<CODE>").
   Data: soc-lens-data.js (window.__SOC_LENS__). Language follows
   window.__STUDIO_LANG__ / localStorage 'studio-lang' / <html lang>. */
(function () {
  "use strict";
  var HEAD = { ja: "社会学の視点", en: "A Sociology Lens", ko: "사회학의 시점", zh: "社会学的视角", zht: "社會學的視角", es: "Una mirada sociológica", fr: "Un regard sociologique", de: "Ein soziologischer Blick", pt: "Um olhar sociológico", it: "Uno sguardo sociologico" };
  function lang() {
    var l = null;
    try { if (typeof window.__STUDIO_LANG__ !== 'undefined' && window.__STUDIO_LANG__) l = window.__STUDIO_LANG__; } catch (e) {}
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'en';
    l = String(l).toLowerCase();
    if (HEAD[l]) return l;
    var two = l.slice(0, 2);
    return HEAD[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function rowHtml(key, lg, D) {
    var e = D[key]; if (!e) return null;
    var txt = e[lg] || e.en || e.ja; if (!txt) return null;
    return '<div class="row soc-row" data-soc-key="' + esc(key) + '" data-soc-lang="' + lg + '"><div class="lab">' + esc(HEAD[lg]) + '</div><p>' + esc(txt) + '</p></div>';
  }
  function mountInto(rowsEl, key, lg, D) {
    if (!rowsEl) return;
    var existing = rowsEl.querySelector('.soc-row');
    if (existing) {
      if (existing.getAttribute('data-soc-key') === key && existing.getAttribute('data-soc-lang') === lg) return;
      existing.remove();
    }
    var html = rowHtml(key, lg, D);
    if (html) rowsEl.insertAdjacentHTML('beforeend', html);
  }
  function ensureAll() {
    var D = window.__SOC_LENS__; if (!D) return;
    var lg = lang();
    document.querySelectorAll('#grid article.sign').forEach(function (card) {
      var h2 = card.querySelector('h2');
      if (!h2) return;
      var gloss = h2.textContent.trim();
      if (!D['dict:' + gloss]) { var ex = card.querySelector('.soc-row'); if (ex) ex.remove(); return; }
      mountInto(card.querySelector('.rows'), 'dict:' + gloss, lg, D);
    });
    document.querySelectorAll('article.wlang[id^="wlang-"]').forEach(function (card) {
      var code = card.id.slice(6);
      var body = card.querySelector('.wlang-body .rows');
      if (!D['wlang:' + code]) return;
      mountInto(body, 'wlang:' + code, lg, D);
    });
  }
  function boot() {
    if (window.MutationObserver) new MutationObserver(function () { setTimeout(ensureAll, 60); }).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('click', function () { setTimeout(ensureAll, 80); }, true);
    setInterval(ensureAll, 1500);
    ensureAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
