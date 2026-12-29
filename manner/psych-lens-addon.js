/* PSYCHOLOGY LENS (psych) addon — MANNER. Separate file; appends one
   .mx-addon section (same grammar as elements-addon.js) into the
   .body of details.rule[data-rid] for rules that have an psych entry in
   psych-lens-data.js (window.__PSYCH_LENS__). Language follows the room:
   window.__studioLang() / localStorage 'studio-lang' / <html lang>. */
(function () {
  "use strict";
  var HEAD = { ja: "心理学の視点", en: "A Psychology Lens", ko: "심리학의 시점", zh: "心理学视角", zht: "心理學視角", es: "Una mirada psicológica", fr: "Un regard psychologique", de: "Ein psychologischer Blick", pt: "Um olhar psicológico", it: "Uno sguardo psicologico" };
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
    var D = window.__PSYCH_LENS__; if (!D) return;
    var lg = lang();
    document.querySelectorAll('details.rule[data-rid]').forEach(function (det) {
      var id = det.getAttribute('data-rid');
      var body = det.querySelector('.body');
      if (!body) return;
      var existing = body.querySelector('.mx-psych');
      if (existing) {
        if (existing.getAttribute('data-psych-lang') === lg) return;
        existing.remove();
      }
      var e = D[id]; if (!e) return;
      var txt = e[lg] || e.en || e.ja; if (!txt) return;
      body.insertAdjacentHTML("beforeend", '<section class="mx-addon mx-psych" data-psych-lang="' + lg + '"><h4>' + esc(HEAD[lg]) + '</h4><p>' + esc(txt) + '</p></section>');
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
