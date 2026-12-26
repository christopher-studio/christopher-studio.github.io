/* VOCAB expansion addon (2026-12-23): illustrations + meanings for word entries.
   Data: window.VOCAB_ILLUS  (illustrations.js)  vid -> "img/<vid>.webp"
         window.VOCAB_MEANINGS (meanings.js)    "sid|genre" -> {pos, def_en, def_ja, ex_en, ex_ja, src}
         Meanings may also carry view_en / view_ja (the discipline's
         viewpoint reading; 2026-12-24 lang-special entries). When present,
         a viewpoint section is appended at the end of the meaning block.
   Both files are optional: if absent or an entry is missing, the UI is
   exactly as before (no broken images, no empty blocks).
   - Tiles: a small thumb is prepended when an illustration exists.
   - Detail modal: full illustration under the action row, then a
     meaning/example block (definition + example in en/ja) before the source box.
   Implemented as an addon (like elements-addon.js) so app.js stays untouched. */
(function () {
  'use strict';
  var ILLUS = window.VOCAB_ILLUS || {};
  var MEAN = window.VOCAB_MEANINGS || {};
  /* startup-speed lane (2026-12-26): meanings.js (5.2MB) used to be a
     parser-blocking <script> in index.html; it now loads lazily so the
     wall renders without waiting for its parse. When it lands, MEAN is
     refreshed and a repaint is scheduled — including a detail modal
     that was opened before arrival (its exp-block is rebuilt if it has
     no definition yet). Meanings are an enhancement only: until the
     file arrives the UI is exactly as it was without the data. */
  if (!window.VOCAB_MEANINGS) {
    var __ms = document.createElement('script');
    __ms.src = 'meanings.js';
    __ms.onload = function () {
      MEAN = window.VOCAB_MEANINGS || MEAN;
      var mb = document.getElementById('modalBody');
      if (mb && mb.hasAttribute('data-exp-painted') && !mb.querySelector('.exp-block .d-def')) {
        mb.removeAttribute('data-exp-painted');
        var old = mb.querySelector('.exp-block');
        if (old) old.remove();
      }
      schedule();
    };
    (document.head || document.documentElement).appendChild(__ms);
  }
  var LBL = {
    ja: { def: '意味', ex: '例文', view: '言語学の視点' }, en: { def: 'Meaning', ex: 'Example', view: 'Linguistics viewpoint' },
    ko: { def: '의미', ex: '예문', view: '언어학의 관점' }, es: { def: 'Significado', ex: 'Ejemplo', view: 'Perspectiva lingüística' },
    fr: { def: 'Sens', ex: 'Exemple', view: 'Point de vue linguistique' }, zh: { def: '释义', ex: '例句', view: '语言学视角' },
    zht: { def: '釋義', ex: '例句', view: '語言學視角' }, pt: { def: 'Significado', ex: 'Exemplo', view: 'Perspectiva linguística' },
    de: { def: 'Bedeutung', ex: 'Beispiel', view: 'Sprachwissenschaftliche Perspektive' }, it: { def: 'Significato', ex: 'Esempio', view: 'Prospettiva linguistica' }
  };
  function uiLang() {
    var s = document.querySelector('select');
    return (window.__vocabLang) || (document.documentElement.lang || 'ja').slice(0, 3).replace('zh-', 'zh');
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---- tiles ---- */
  function paintTiles(root) {
    (root || document).querySelectorAll('.tile[data-vid]:not([data-illus])').forEach(function (t) {
      t.setAttribute('data-illus', '1');
      var f = ILLUS[t.getAttribute('data-vid')];
      if (!f) return;
      var img = document.createElement('img');
      img.className = 'tile-illus'; img.loading = 'lazy'; img.alt = '';
      img.src = f;
      img.onerror = function () { img.remove(); };
      t.insertBefore(img, t.firstChild);
    });
  }

  /* ---- detail modal ---- */
  function paintDetail() {
    var body = document.getElementById('modalBody');
    if (!body || body.hasAttribute('data-exp-painted')) return;
    var sid = body.getAttribute('data-vocab-sid'), genre = body.getAttribute('data-vocab-group');
    if (!sid) return;
    body.setAttribute('data-exp-painted', '1');
    var host = body.querySelector('.d-actions');
    if (!host) return;
    // find vid from the speak button (data-speak="<vid>")
    var spk = body.querySelector('[data-speak]');
    var vid = spk ? spk.getAttribute('data-speak') : null;
    var frag = '';
    if (vid && ILLUS[vid]) {
      frag += '<span class="afit d-illus-wrap"><img class="d-illus" src="' + esc(ILLUS[vid]) + '" alt="" onerror="this.parentElement.remove()"></span>';
    }
    var m = MEAN[sid + '|' + genre];
    if (m) {
      var L = LBL[uiLang()] || LBL.en;
      var def = (uiLang() === 'ja' ? m.def_ja : m.def_en) || m.def_en || m.def_ja || '';
      frag += '<div class="d-sec">' + esc(L.def) + (m.pos ? ' · ' + esc(m.pos) : '') + '</div>' +
        '<div class="d-def">' + esc(def) + '</div>';
      if (m.def_en && m.def_ja && uiLang() !== 'ja') frag += '<div class="d-def sub">' + esc(m.def_ja) + '</div>';
      if (m.ex_en) {
        frag += '<div class="d-sec">' + esc(L.ex) + '</div><div class="d-ex">' + esc(m.ex_en) +
          (m.ex_ja ? '<span class="d-ex-ja">' + esc(m.ex_ja) + '</span>' : '') + '</div>';
      }
      if (m.view_en || m.view_ja) {
        var vw = (uiLang() === 'ja' ? m.view_ja : m.view_en) || m.view_en || m.view_ja || '';
        if (vw) {
          frag += '<div class="d-sec">' + esc(L.view) + '</div><div class="d-def">' + esc(vw) + '</div>';
          if (m.view_en && m.view_ja && uiLang() !== 'ja') frag += '<div class="d-def sub">' + esc(m.view_ja) + '</div>';
        }
      }
    }
    if (frag) {
      var div = document.createElement('div');
      div.className = 'exp-block';
      div.innerHTML = frag;
      host.parentNode.insertBefore(div, host.nextSibling);
    }
  }

  var pending = false;
  function schedule() {
    if (pending) return; pending = true;
    requestAnimationFrame(function () { pending = false; paintTiles(document); paintDetail(); });
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', schedule);
  schedule();
})();
