/* SOCIOLOGY LENS (soc) addon — MANNER. Separate file; appends one
   .mx-addon section (same grammar as elements-addon.js) into the
   .body of details.rule[data-rid] for rules that have a soc entry in
   soc-lens-data.js (window.__SOC_LENS__). Language follows the room:
   window.__studioLang() / localStorage 'studio-lang' / <html lang>. */
(function () {
  "use strict";
  var HEAD = { ja: "社会学の視点", en: "A Sociology Lens", ko: "사회학의 시점", zh: "社会学的视角", zht: "社會學的視角", es: "Una mirada sociológica", fr: "Un regard sociologique", de: "Ein soziologischer Blick", pt: "Um olhar sociológico", it: "Uno sguardo sociologico" };
  function lang() {
    var l = null;
    try { if (typeof window.__studioLang === 'function') l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (HEAD[l]) return l;
    var two = l.slice(0, 2);
    return HEAD[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ensureAll() {
    var D = window.__SOC_LENS__; if (!D) return;
    var lg = lang();
    document.querySelectorAll('details.rule[data-rid]').forEach(function (det) {
      var id = det.getAttribute('data-rid');
      var body = det.querySelector('.body');
      if (!body) return;
      var existing = body.querySelector('.mx-soc');
      if (existing) {
        if (existing.getAttribute('data-soc-lang') === lg) return;
        existing.remove();
      }
      var e = D[id]; if (!e) return;
      var txt = e[lg] || e.en || e.ja; if (!txt) return;
      body.insertAdjacentHTML("beforeend", '<section class="mx-addon mx-soc" data-soc-lang="' + lg + '"><h4>' + esc(HEAD[lg]) + '</h4><p>' + esc(txt) + '</p></section>');
    });
  }
  function boot() {
    if (window.MutationObserver) new MutationObserver(function () { setTimeout(ensureAll, 40); }).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('toggle', function () { setTimeout(ensureAll, 40); }, true);
    document.addEventListener('studio-lang-change', function () { setTimeout(ensureAll, 60); });
    setInterval(ensureAll, 1200);
    ensureAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
