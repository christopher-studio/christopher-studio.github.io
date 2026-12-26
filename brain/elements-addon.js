/* BRAIN elements addon — separated file. Does not modify any canonical file.
   Adds three always-visible sections inside the topic detail view:
   (1) prerequisite map (2) real-life appearances (3) common misconceptions.
   Data: window.BRAIN_ELEMENTS (elements-data.js, load before this file).
   Host integration hooks (see INTEGRATION.md):
     - Call BrainElements.renderInto(containerEl, topicIndex), OR
     - set data-topic-idx="<index>" on the detail root element and the addon
       observes DOM mutations and renders automatically.
     - Prerequisite clicks dispatch CustomEvent('brain:open-topic', {detail:{idx}})
       and also call window.BrainElementsHost.openTopic(idx) when the host defines it.
   INTEGRATED version (2026-12-24): labels in all 10 languages; language
   follows the room (window.BRAIN_ELEMENTS_LANG is kept in sync from
   window.__studioLang() / localStorage 'studio-lang' / <html lang> by the
   shim). Body sentences stay in the source language (Japanese) because they
   are verbatim extractions from the canonical library (INTEGRATION.md).
   Auto-render: the shim watches for the detail article (.bv-farticle) and
   reads the topic index from the host's own report button
   (data-rpt "BRAIN | topic-<idx> | <title>") — a unique ID anchor. The
   prerequisite bridge (BrainElementsHost.openTopic) clicks the article's own
   connection button when its label matches the target topic's canonical
   title, and always dispatches the 'brain:open-topic' event. */
(function () {
  'use strict';
  var LABELS = {
    ja: { prereq: '前提知識マップ（先に読むと分かる）', life: '実生活での出番', mis: '誤解されやすい点', shared: '共通キーワード', none: '' },
    en: { prereq: 'Prerequisite map (read these first)', life: 'Where it shows up in real life', mis: 'Common misconceptions', shared: 'shared keyword', none: '' },
    ko: { prereq: '선수 지식 지도(먼저 읽으면 이해되는)', life: '실생활에서 등장하는 곳', mis: '흔한 오해', shared: '공통 키워드', none: '' },
    es: { prereq: 'Mapa de prerrequisitos (léelos primero)', life: 'Dónde aparece en la vida real', mis: 'Malentendidos comunes', shared: 'palabra clave compartida', none: '' },
    fr: { prereq: "Carte des prérequis (à lire d'abord)", life: 'Où cela apparaît dans la vie réelle', mis: 'Idées reçues courantes', shared: 'mot-clé partagé', none: '' },
    zh: { prereq: '前置知识地图（先读这些更好懂）', life: '它在现实生活中的用武之地', mis: '常见的误解', shared: '共同关键词', none: '' },
    zht: { prereq: '前置知識地圖（先讀這些更好懂）', life: '它在現實生活中的用武之地', mis: '常見的誤解', shared: '共同關鍵詞', none: '' },
    pt: { prereq: 'Mapa de pré-requisitos (leia estes primeiro)', life: 'Onde aparece na vida real', mis: 'Equívocos comuns', shared: 'palavra-chave compartilhada', none: '' },
    de: { prereq: 'Voraussetzungs-Karte (diese zuerst lesen)', life: 'Wo es im echten Leben auftaucht', mis: 'Häufige Missverständnisse', shared: 'gemeinsames Schlüsselwort', none: '' },
    it: { prereq: 'Mappa dei prerequisiti (leggi prima questi)', life: 'Dove compare nella vita reale', mis: 'Fraintendimenti comuni', shared: 'parola chiave condivisa', none: '' }
  };
  function lang() {
    var l = window.BRAIN_ELEMENTS_LANG || document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (LABELS[l]) return l;
    var two = l.slice(0, 2);
    return LABELS[two] ? two : 'en';
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function renderInto(container, idx) {
    var D = window.BRAIN_ELEMENTS;
    if (!D || !container) return false;
    var old = container.querySelector('.brain-elements');
    if (old) old.remove();
    var root = el('div', 'brain-elements');
    var L = LABELS[lang()];
    var key = String(idx);
    var pre = D.prereq[key];
    if (pre && pre.length) {
      var s1 = el('section', 'brain-el-section');
      s1.appendChild(el('h4', 'brain-el-title', L.prereq));
      var ul = el('ul', 'brain-el-prereq');
      pre.forEach(function (p) {
        var li = el('li');
        var a = el('a', 'brain-el-link', p.toTitle);
        a.href = '#';
        a.setAttribute('data-topic-idx', String(p.to));
        a.addEventListener('click', function (ev) {
          ev.preventDefault();
          if (window.BrainElementsHost && window.BrainElementsHost.openTopic) window.BrainElementsHost.openTopic(p.to);
          document.dispatchEvent(new CustomEvent('brain:open-topic', { detail: { idx: p.to } }));
        });
        li.appendChild(a);
        if (p.shared && p.shared.length) li.appendChild(el('span', 'brain-el-shared', '（' + L.shared + ': ' + p.shared.join('・') + '）'));
        ul.appendChild(li);
      });
      s1.appendChild(ul);
      root.appendChild(s1);
    }
    [['life', L.life], ['misconception', L.mis]].forEach(function (pair) {
      var rec = D[pair[0]][key];
      if (rec && rec.sentences && rec.sentences.length) {
        var s = el('section', 'brain-el-section');
        s.appendChild(el('h4', 'brain-el-title', pair[1]));
        rec.sentences.forEach(function (sn) { s.appendChild(el('p', 'brain-el-text', sn)); });
        root.appendChild(s);
      }
    });
    if (!root.children.length) return false;
    container.appendChild(root);
    return true;
  }
  function scan() {
    var host = document.querySelector('[data-topic-idx][data-brain-detail]');
    if (host) renderInto(host, parseInt(host.getAttribute('data-topic-idx'), 10));
  }
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(scan).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['data-topic-idx'] });
  }
  window.BrainElements = { renderInto: renderInto, version: '2026-12-24-integrated' };

  /* ---- auto-integration shim ---- */
  function syncLang() {
    var l = null;
    try { if (typeof window.__studioLang === 'function') l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    window.BRAIN_ELEMENTS_LANG = l;
    return l;
  }
  window.BrainElementsHost = window.BrainElementsHost || {
    openTopic: function (idx) {
      try {
        var topics = window.__libTopics ? window.__libTopics() : [];
        var t = topics[idx];
        var title = t && (t.t || '');
        if (title) {
          var btns = document.querySelectorAll('.bv-farticle .bv-conn');
          for (var i = 0; i < btns.length; i++) {
            if (btns[i].textContent && btns[i].textContent.indexOf(title) >= 0) { btns[i].click(); return; }
          }
        }
      } catch (e) {}
    }
  };
  var renderedFor = new WeakMap();
  function ensure() {
    syncLang();
    var btns = document.querySelectorAll('.bv-farticle .studio-rpt-btn');
    btns.forEach(function (btn) {
      var raw = btn.getAttribute('data-rpt');
      if (!raw) return;
      var parts;
      try { parts = decodeURIComponent(raw).split(' | '); } catch (e) { return; }
      if (parts[0] !== 'BRAIN' || !/^topic-\d+$/.test(parts[1] || '')) return;
      var idx = parseInt(parts[1].slice(6), 10);
      var wrap = btn.closest('.studio-rpt-wrap');
      var container = wrap ? wrap.parentElement : null;
      if (!container) return;
      var key = idx + '|' + lang();
      if (renderedFor.get(container) === key && container.querySelector('.brain-elements')) return;
      if (renderInto(container, idx)) renderedFor.set(container, key);
    });
  }
  function boot() {
    var body = document.body;
    if (body && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 30); }).observe(body, { childList: true, subtree: true });
    document.addEventListener('click', function () { setTimeout(ensure, 80); }, true);
    document.addEventListener('studio-lang-change', function () { setTimeout(ensure, 80); });
    setInterval(ensure, 900);
    ensure();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* universe-deeplink receiver (2026-12-24): ?card=brain-<index> selects that
   topic in the knowledge map. Retried until the selection sticks (the view
   finishes its async init first).
   Landing completion fix (2026-12-25, lane-h): selectNode alone leaves the
   panel minimised behind a "詳細をひらく" tab, so the article itself is not
   visible without another tap — the landing is not complete. Once the
   selection sticks, open the full article via openFull(), the same pairing
   BRAIN itself uses for its #t= address route and in brain-review's
   openTopic (selectNode + openFull). Also, tries are only counted once the
   view reports dataReady: with a 22k-topic library the async init can take
   longer than the old flat ~150s cap on a slow device, and burning the cap
   before the data exists made the deeplink silently open nothing. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var m = /^brain-(\d+)$/.exec(id);
  if (!m) return;
  var idx = parseInt(m[1], 10), n = 0, t = setInterval(function () {
    try {
      var V = window.__BRAIN_VIEW__;
      if (!V || typeof V.selectNode !== 'function') return;
      if (!window.__LIBRARY__ || !(window.__LIBRARY__.topics || [])[idx]) return;
      var st0 = (typeof V.getState === 'function') ? V.getState() : null;
      if (st0 && st0.dataReady === false) return; /* view still initialising: wait, don't burn tries */
      n++;
      V.selectNode(idx);
      var st = (typeof V.getState === 'function') ? V.getState() : null;
      if (st && st.selected === idx) {
        if (typeof V.openFull === 'function') { try { V.openFull(); } catch (e) {} }
        clearInterval(t); return;
      }
    } catch (e) {}
    if (n > 300) clearInterval(t);
  }, 500);
})();

/* ============================================================
 * LayerLanding named-return (DC-E9 rollout, 2026-12-25 lane-g)
 * On a deep-link landing (a record address in the URL), mount the
 * named return button from the shared helper: with an origin
 * token it reads "← <origin>に戻る" and restores the origin
 * page's state. Without an origin token no button is mounted:
 * the room-top fallback was removed (owner decision, 2026-12-25).
 * Normal visits (no address in the URL) get no button either.
 * ============================================================ */
(function () {
  var ROOM = 'BRAIN';
  function mount() {
    if (!window.LayerLanding) return;
    if (document.querySelector('.ll-back')) return;
    try {
      var a = window.LayerLanding.parse();
      if (a.card || a.sec || a.ret || a.from) {
        window.LayerLanding.mountReturn({ fallback: 'none' });
      }
    } catch (e) {}
  }
  function go() {
    if (window.LayerLanding) { mount(); return; }
    var s = document.createElement('script');
    s.src = '../shared/landing.js';
    s.onload = mount;
    s.onerror = function () {};
    (document.head || document.documentElement).appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
