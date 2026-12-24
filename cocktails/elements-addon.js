/* COCKTAILS room elements addon — SEPARATE file. Does not modify canonical COCKTAILS code/data
   (surgical addon only, per the room's settled rule; no rebuild).
   Adds three always-visible sections inside the drink detail view:
     (1) home-reproduction conversions  (window.CK_CONVERSIONS, data-conversions.js)
     (2) taste chart                    (window.CK_TASTE,       data-taste.js)
     (3) birthplace bar & current state (window.CK_ORIGINS,     data-origins.js)
   Language follows the room's existing i18n: labels are read from the room's
   per-language dictionary window.__CK__ when the host exposes addon keys,
   otherwise the addon's ja/en label table is used, keyed by the same language
   variable the room uses (document.documentElement.lang / window.__CK_LANG__).
   Integration steps: see INTEGRATION.md. */
(function () {
  'use strict';
  var L = {
    ja: { conv: '自宅再現の分量換算', single: '1杯', oz: 'oz換算', pitcher: 'ピッチャー（8杯分）',
          taste: '味わいチャート（推定）', sweet: '甘さ', dry: 'ドライ度', abv: '推定アルコール度数',
          origin: '生まれたバーと現在の姿', creator: '創作者', current: '現在の姿', source: '出典',
          approx: '目安', fill: 'グラスを満たす', tasteNote: '材料・分量・度数からの規則ベース推定値です（公式値ではありません）。' },
    en: { conv: 'Home Conversions', single: 'Single', oz: 'In oz', pitcher: 'Pitcher (×8 servings)',
          taste: 'Taste Chart (estimated)', sweet: 'Sweetness', dry: 'Dryness', abv: 'Estimated ABV',
          origin: 'Birthplace Bar & Today', creator: 'Creator', current: 'Today', source: 'Source',
          approx: 'approx.', fill: 'Top up', tasteNote: 'Rule-based estimates from ingredients, amounts and ABV — not official values.' }
  };
  function lang() {
    var l = (window.__CK_LANG__ || document.documentElement.lang || 'ja').toLowerCase();
    return L[l] ? l : 'en';
  }
  function t(k) {
    var ck = window.__CK__;
    if (ck && ck.ui && ck.ui['el_' + k]) return ck.ui['el_' + k];
    var l = lang(); return (L[l] && L[l][k]) || L.en[k] || k;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function section(cls, title, inner) {
    if (!inner) return '';
    return '<section class="ck-el ck-el-' + cls + '"><h3 class="ck-el-title">' + esc(title) + '</h3>' + inner + '</section>';
  }
  function conversionsHTML(id) {
    var rec = (window.CK_CONVERSIONS || {})[id];
    if (!rec || !rec.conversions || !rec.conversions.length) return '';
    var rows = rec.conversions.map(function (c) {
      var p = c.parsed || {};
      var cells;
      if (p.kind === 'fill') cells = '<td>' + esc(t('fill')) + '</td><td>—</td><td>' + esc(t('fill')) + '</td>';
      else if (p.ml) cells = '<td>' + esc(c.amount) + '</td><td>' + c.oz + ' oz</td><td>' + c.pitcherMl + ' ml (' + (Math.round(c.pitcherMl / 29.5735 * 10) / 10) + ' oz)</td>';
      else if (p.kind === 'count') cells = '<td>' + esc(c.amount) + '</td><td>—</td><td>' + (c.pitcherQty != null ? c.pitcherQty + ' pcs' : '—') + '</td>';
      else cells = '<td>' + esc(c.amount) + '</td><td>—</td><td>—</td>';
      if (p.kind === 'approx') cells = cells.replace('</td>', ' <span class="ck-el-approx">(' + esc(t('approx')) + ')</span></td>');
      return '<tr><th>' + esc(c.name) + '</th>' + cells + '</tr>';
    }).join('');
    var inner = '<table class="ck-el-table"><thead><tr><th></th><th>' + esc(t('single')) + '</th><th>' + esc(t('oz')) + '</th><th>' + esc(t('pitcher')) + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
    if (rec.inheritedFrom) inner += '<p class="ck-el-note">Recipe shared with: ' + esc(rec.inheritedFrom) + '</p>';
    return section('conv', t('conv'), inner);
  }
  function bar(label, v) {
    var pct = Math.max(0, Math.min(10, v)) * 10;
    return '<div class="ck-el-bar-row"><span class="ck-el-bar-label">' + esc(label) + '</span>' +
      '<span class="ck-el-bar"><span class="ck-el-bar-fill" style="width:' + pct + '%"></span></span>' +
      '<span class="ck-el-bar-val">' + v + ' / 10</span></div>';
  }
  function tasteHTML(id) {
    var rec = (window.CK_TASTE || {})[id];
    if (!rec) return '';
    var inner = bar(t('sweet'), rec.sweet) + bar(t('dry'), rec.dry) +
      '<div class="ck-el-bar-row"><span class="ck-el-bar-label">' + esc(t('abv')) + '</span>' +
      '<span class="ck-el-bar"><span class="ck-el-bar-fill" style="width:' + Math.min(100, rec.abvEst * 2) + '%"></span></span>' +
      '<span class="ck-el-bar-val">' + rec.abvEst + ' %</span></div>' +
      '<p class="ck-el-note">' + esc(t('tasteNote')) + '</p>';
    return section('taste', t('taste'), inner);
  }
  function originHTML(id) {
    var origins = window.CK_ORIGINS || {};
    var rec = origins[id];
    if (!rec) {
      var conv = (window.CK_CONVERSIONS || {})[id];
      if (conv && conv.parent && origins[conv.parent]) rec = origins[conv.parent];
    }
    if (!rec) return '';
    var inner = '<p class="ck-el-origin-main"><b>' + esc(rec.bar) + '</b> — ' + esc(rec.city) + ', ' + esc(rec.country) + '（' + esc(rec.yearText) + '）</p>' +
      (rec.creator ? '<p class="ck-el-note">' + esc(t('creator')) + ': ' + esc(rec.creator) + '</p>' : '') +
      (rec.note ? '<p class="ck-el-note">' + esc(rec.note) + '</p>' : '') +
      (rec.currentNote ? '<p class="ck-el-note">' + esc(t('current')) + ': ' + esc(rec.currentNote) +
        (rec.currentUrl ? ' <a href="' + esc(rec.currentUrl) + '" target="_blank" rel="noopener">' + esc(rec.currentUrl) + '</a>' : '') + '</p>' : '') +
      '<p class="ck-el-src">' + esc(t('source')) + ': <a href="' + esc(rec.sourceUrl) + '" target="_blank" rel="noopener">' + esc(rec.source) + '</a></p>';
    return section('origin', t('origin'), inner);
  }
  function detailHTML(id) { return conversionsHTML(id) + tasteHTML(id) + originHTML(id); }
  function init(root) {
    (root || document).querySelectorAll('.ck-el-slot').forEach(function (el) {
      el.innerHTML = detailHTML(el.getAttribute('data-drink-id'));
    });
  }
  window.CocktailsElements = { conversionsHTML: conversionsHTML, tasteHTML: tasteHTML, originHTML: originHTML, detailHTML: detailHTML, init: init };
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('DOMContentLoaded', function () { init(); });
})();

/* universe-deeplink receiver (2026-12-24): ?card=<drink id> opens that drink's card. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var n = 0, t = setInterval(function () {
    n++;
    try {
      var d = (typeof byId !== 'undefined' && byId) ? byId[id] : null;
      if (d) {
        var btns = document.querySelectorAll('button.drink');
        for (var i = 0; i < btns.length; i++) {
          var nm = btns[i].querySelector('.nm');
          if (nm && nm.textContent === d.name) { clearInterval(t); btns[i].click(); return; }
        }
        if (typeof openCard === 'function') {
          clearInterval(t);
          var wrap = (typeof currentCardWrap === 'function') ? currentCardWrap() : document.querySelector('#coll-card');
          openCard(d, wrap);
          return;
        }
      }
    } catch (e) {}
    if (n > 30) clearInterval(t);
  }, 400);
})();
