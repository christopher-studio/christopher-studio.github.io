/* Photo-coach elements addon (separated file; canonical page untouched).
 * Adds inside each gear card's detail area two always-visible sections:
 *  1) Taken-with samples — data: gear-examples.json. NOTE: at build time
 *     (2026-12-23) ZERO products passed EXIF verification, so this section
 *     renders nothing until a verified record exists. It must never render
 *     the rejected candidates as samples.
 *  2) Settings before/after — data: before-after.json. Pairs are
 *     situation-based (coach detail), NOT per-product; the gear-card hook
 *     therefore renders nothing per product. The situation hook
 *     (renderSituationPairs) is for the coach situation cards.
 * INTEGRATED version (2026-12-24): labels in all 10 languages and also
 * registered as ce.* keys; language follows the room (localStorage
 * 'studio-lang' / <html lang>). Per the integration scope, only the
 * situation pairs are wired: the shim watches the advice area (#advice),
 * reads the situation id from the host's own report button
 * (data-rpt "PHOTO-COACH | <situation id> | <name>") in the rendered
 * situation card, and calls renderSituationPairs with just that
 * situation's pair subset. Gear samples stay unwired (honest zero). */
(function () {
  "use strict";
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  var L = {
    ja: { samples: "その機材で撮った作例", beforeAfter: "設定ビフォー・アフター", before: "変更前", after: "変更後", license: "ライセンス" },
    en: { samples: "Shot with this gear", beforeAfter: "Settings before / after", before: "Before", after: "After", license: "License" },
    ko: { samples: "이 장비로 찍은 예시", beforeAfter: "설정 비포·애프터", before: "변경 전", after: "변경 후", license: "라이선스" },
    es: { samples: "Ejemplos con este equipo", beforeAfter: "Ajustes: antes y después", before: "Antes", after: "Después", license: "Licencia" },
    fr: { samples: "Exemples pris avec ce matériel", beforeAfter: "Réglages avant / après", before: "Avant", after: "Après", license: "Licence" },
    zh: { samples: "用这台器材拍的示例", beforeAfter: "设置前后对比", before: "调整前", after: "调整后", license: "许可证" },
    zht: { samples: "用這台器材拍的示例", beforeAfter: "設置前後對比", before: "調整前", after: "調整後", license: "授權" },
    pt: { samples: "Exemplos com este equipamento", beforeAfter: "Ajustes antes / depois", before: "Antes", after: "Depois", license: "Licença" },
    de: { samples: "Mit dieser Ausrüstung aufgenommen", beforeAfter: "Einstellungen vorher / nachher", before: "Vorher", after: "Nachher", license: "Lizenz" },
    it: { samples: "Esempi con questa attrezzatura", beforeAfter: "Impostazioni prima / dopo", before: "Prima", after: "Dopo", license: "Licenza" }
  };
  function lang() {
    var l = null;
    try { if (typeof window.__studioLang === 'function') l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (L[l]) return l;
    var two = l.slice(0, 2);
    return L[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function renderGearSamples(cardEl, gearId, data) {
    if (!cardEl || !data) return;
    var rec = (data.fulfilled || []).find(function (r) { return r.id === gearId; });
    if (!rec || !rec.examples || !rec.examples.length) return; /* nothing verified -> no section, no filler */
    var t = L[lang()];
    var box = document.createElement("section");
    box.className = "ce-sec ce-samples";
    box.innerHTML = "<h4>" + esc(t.samples) + "</h4>" + rec.examples.map(function (x) {
      return '<figure><a href="' + esc(x.pageUrl) + '" target="_blank" rel="noopener"><img loading="lazy" src="' + esc(x.thumbUrl) + '" alt=""></a>' +
        "<figcaption>" + esc(x.title || "") + " — " + esc(t.license) + ": " + esc(x.license || "") + "</figcaption></figure>";
    }).join("");
    cardEl.appendChild(box);
  }
  function renderSituationPairs(el, data) {
    if (!el || !data) return;
    var t = L[lang()];
    var pairs = (data.pairs || []).filter(function (p) { return p.filesExist; });
    if (!pairs.length) return;
    var box = document.createElement("section");
    box.className = "ce-sec ce-ba";
    box.innerHTML = "<h4>" + esc(t.beforeAfter) + "</h4>" + pairs.map(function (p) {
      return '<div class="ce-pair" data-pair="' + esc(p.id) + '"><span>' + esc(t.before) + ": " + esc(p.beforeFile) + "</span><span>" + esc(t.after) + ": " + esc(p.afterFile) + "</span></div>";
    }).join("");
    el.appendChild(box);
  }
  window.__coachElements = { renderGearSamples: renderGearSamples, renderSituationPairs: renderSituationPairs, labels: L };

  try {
    var D = window.__STUDIO_DICT__ = window.__STUDIO_DICT__ || {};
    LANGS.forEach(function (lg) {
      var d = D[lg] = D[lg] || {};
      Object.keys(L[lg]).forEach(function (k) { d['ce.' + k] = L[lg][k]; });
    });
  } catch (e) {}

  /* ---- auto-integration shim (situation pairs only) ---- */
  var BASE = './';
  try { var cs = document.currentScript; if (cs && cs.src) BASE = cs.src.replace(/[^\/]*$/, ''); } catch (e) {}
  var DATA = null, renderedKey = null;
  function ensure() {
    if (!DATA) return;
    var btn = document.querySelector('#advice .studio-rpt-btn');
    if (!btn) { renderedKey = null; return; }
    var raw = btn.getAttribute('data-rpt');
    if (!raw) return;
    var sit = null;
    try {
      var parts = decodeURIComponent(raw).split(' | ');
      if (parts.length >= 2 && parts[0] === 'PHOTO-COACH') sit = parts[1];
    } catch (e) {}
    if (!sit) return;
    var key = sit + '|' + lang();
    if (key === renderedKey) return;
    var card = btn.closest('.card');
    if (!card) return;
    if (card.querySelector('.ce-ba')) { renderedKey = key; return; }
    var subset = { pairs: (DATA.pairs || []).filter(function (p) { return p.id === sit || p.id.indexOf(sit + '-') === 0; }) };
    if (!subset.pairs.length) { renderedKey = key; return; }
    renderSituationPairs(card, subset);
    renderedKey = key;
  }
  function boot() {
    var adv = document.getElementById('advice');
    if (adv && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 40); }).observe(adv, { childList: true, subtree: true });
    document.addEventListener('click', function () { setTimeout(ensure, 80); }, true);
    document.addEventListener('studio-lang-change', function () { renderedKey = null; setTimeout(ensure, 60); });
    setInterval(ensure, 1000);
    fetch(BASE + 'before-after.json').then(function (r) { return r.json(); }).then(function (d) { DATA = d; ensure(); }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
