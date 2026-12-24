/* ============================================================
   Structure–effect gap viewpoint (add-on; does not modify the
   existing map/guide code). Data: gap-data.js (window.__GAP__),
   mined from this guide's own dataset. Similarity values are the
   same ECFP4/Tanimoto matrix the 3D map layout was built from.
   - Map: a panel under the layout-basis note. Picking a pair
     focuses one side on the map and draws a line to its partner.
   - Map detail & guide detail: an always-visible section listing
     the item's gap partners, written only from dataset fields
     (classification / mechanism term / role text).
   ============================================================ */
(function () {
  'use strict';
  var GAP = window.__GAP__;
  if (!GAP || !GAP.pairs) return;

  var T = {
    title:    { ja: '構造と効き目のズレ', en: 'The structure–effect gap', ko: '구조와 효과의 어긋남', es: 'Cuando la estructura no predice el efecto', fr: 'Quand la structure ne prédit pas l’effet', zh: '结构相似，效果未必相同', zht: '結構相似，效果未必相同', pt: 'Estrutura parecida, efeito diferente', de: 'Ähnliche Struktur, andere Wirkung', it: 'Struttura simile, effetto diverso' },
    intro:    { ja: 'このマップの「近さ」は構造の似かさだけ。効き目は別の話です。構造がそっくりなのに効き目が違う組と、構造が全然違うのに効き目が近い組を、このガイド自身のデータから拾いました。', en: 'On this map, “close” only means structurally similar. Effects are another story. These pairs were mined from this guide’s own data: look-alike structures with different effects, and unrelated structures with similar effects.', ko: '이 지도에서 “가깝다”는 것은 구조가 비슷하다는 뜻일 뿐입니다. 효과는 별개의 이야기입니다. 구조가 꼭 닮았는데 효과가 다른 쌍과, 구조가 전혀 다른데 효과가 가까운 쌍을 이 가이드 자체의 데이터에서 골랐습니다.', es: 'En este mapa, “cerca” solo significa estructura similar. El efecto es otra historia. Estos pares salen de los datos de esta guía: estructuras casi idénticas con efectos distintos, y estructuras sin relación con efectos parecidos.', fr: 'Sur cette carte, « proche » veut seulement dire structure similaire. L’effet est une autre histoire. Ces paires viennent des données de ce guide : structures quasi identiques aux effets différents, et structures sans rapport aux effets proches.', zh: '在这张地图上，“近”只表示结构相似，效果是另一回事。下面这些组合来自本指南自己的数据：结构几乎一样、效果却不同；结构完全不同、效果却相近。', zht: '在這張地圖上，「近」只表示結構相似，效果是另一回事。下面這些組合來自本指南自己的資料：結構幾乎一樣、效果卻不同；結構完全不同、效果卻相近。', pt: 'Neste mapa, “perto” significa apenas estrutura semelhante. O efeito é outra história. Estes pares vêm dos dados deste guia: estruturas quase idênticas com efeitos diferentes e estruturas sem relação com efeitos parecidos.', de: 'Auf dieser Karte heißt „nah“ nur: ähnliche Struktur. Die Wirkung ist eine andere Geschichte. Diese Paare stammen aus den Daten dieses Guides: fast gleiche Strukturen mit verschiedener Wirkung – und unverwandte Strukturen mit ähnlicher Wirkung.', it: 'In questa mappa, “vicino” significa solo struttura simile. L’effetto è un’altra storia. Queste coppie provengono dai dati di questa guida: strutture quasi identiche con effetti diversi e strutture senza relazione con effetti simili.' },
    cliff:    { ja: '構造はそっくり × 効き目は別', en: 'Look-alike structure × different effect', ko: '구조는 꼭 닮음 × 효과는 다름', es: 'Estructura casi igual × efecto distinto', fr: 'Structure quasi identique × effet différent', zh: '结构几乎一样 × 效果不同', zht: '結構幾乎一樣 × 效果不同', pt: 'Estrutura quase igual × efeito diferente', de: 'Struktur fast gleich × Wirkung anders', it: 'Struttura quasi uguale × effetto diverso' },
    hop:      { ja: '構造は別々 × 効き目は近い', en: 'Different structure × similar effect', ko: '구조는 다름 × 효과는 가까움', es: 'Estructura distinta × efecto parecido', fr: 'Structure différente × effet proche', zh: '结构不同 × 效果相近', zht: '結構不同 × 效果相近', pt: 'Estrutura diferente × efeito parecido', de: 'Struktur anders × Wirkung ähnlich', it: 'Struttura diversa × effetto simile' },
    sim:      { ja: '構造の似かさ', en: 'Structural similarity', ko: '구조 유사도', es: 'Similitud estructural', fr: 'Similitude structurelle', zh: '结构相似度', zht: '結構相似度', pt: 'Semelhança estrutural', de: 'Strukturähnlichkeit', it: 'Somiglianza strutturale' },
    counts:   { ja: '全{n}組（そっくり×別 {c}組／別構造×近い {h}組）', en: '{n} pairs in total ({c} look-alike × different, {h} different × similar)', ko: '총 {n}쌍 (닮았는데 다름 {c}쌍 / 다른데 가까움 {h}쌍)', es: '{n} pares en total ({c} parecidos × distintos, {h} distintos × parecidos)', fr: '{n} paires au total ({c} semblables × différents, {h} différents × proches)', zh: '共{n}组（相似×不同 {c}组／不同×相近 {h}组）', zht: '共{n}組（相似×不同 {c}組／不同×相近 {h}組）', pt: '{n} pares no total ({c} parecidos × diferentes, {h} diferentes × parecidos)', de: '{n} Paare insgesamt ({c} ähnlich × anders, {h} anders × ähnlich)', it: '{n} coppie in totale ({c} simili × diversi, {h} diversi × simili)' },
    basis:    { ja: '判定の根拠：似かさはマップ配置と同じ ECFP4／Tanimoto。効き目の違い・近さは各成分の分類・作用・対象症状のデータで判定しています。', en: 'How pairs were judged: similarity is the same ECFP4/Tanimoto used for the map layout; effect differences and closeness come from each item’s classification, mechanism and treated-symptom data.', ko: '판정 근거: 유사도는 지도 배치와 같은 ECFP4/Tanimoto. 효과의 차이와 가까움은 각 성분의 분류·작용·대상 증상 데이터로 판정했습니다.', es: 'Criterio: la similitud es la misma ECFP4/Tanimoto del mapa; la diferencia o cercanía de efecto se juzgó con la clasificación, el mecanismo y los síntomas tratados de cada componente.', fr: 'Critère : la similitude est la même ECFP4/Tanimoto que la carte ; la différence ou la proximité d’effet vient de la classification, du mécanisme et des symptômes traités de chaque composant.', zh: '判定依据：相似度与地图布局使用相同的 ECFP4/Tanimoto；效果的差异与接近程度依据各成分的分类、作用机制和适用症状数据判定。', zht: '判定依據：相似度與地圖布局使用相同的 ECFP4/Tanimoto；效果的差異與接近程度依據各成分的分類、作用機制和適用症狀資料判定。', pt: 'Critério: a semelhança é a mesma ECFP4/Tanimoto do mapa; a diferença ou proximidade de efeito vem da classificação, do mecanismo e dos sintomas tratados de cada componente.', de: 'Grundlage: Die Ähnlichkeit ist dieselbe ECFP4/Tanimoto wie im Kartenlayout; Wirkungsunterschiede und -nähe folgen aus Klassifikation, Wirkmechanismus und behandelten Symptomen der einzelnen Stoffe.', it: 'Criterio: la somiglianza è la stessa ECFP4/Tanimoto della mappa; differenze e vicinanze di effetto derivano da classificazione, meccanismo e sintomi trattati di ciascun componente.' },
    dCliff:   { ja: '構造は似ているのに、効き目が違う相手', en: 'Looks similar — but the effect differs', ko: '구조는 닮았는데 효과가 다른 상대', es: 'Se parece, pero el efecto es distinto', fr: 'Structure proche, effet différent', zh: '结构相似、效果却不同的对象', zht: '結構相似、效果卻不同的對象', pt: 'Parecido na estrutura, diferente no efeito', de: 'Strukturell ähnlich – Wirkung verschieden', it: 'Struttura simile, effetto diverso' },
    dHop:     { ja: '構造は違うのに、効き目が近い相手', en: 'Looks different — but the effect is close', ko: '구조는 다른데 효과가 가까운 상대', es: 'Estructura distinta, efecto cercano', fr: 'Structure différente, effet proche', zh: '结构不同、效果却相近的对象', zht: '結構不同、效果卻相近的對象', pt: 'Estrutura diferente, efeito próximo', de: 'Strukturell anders – Wirkung ähnlich', it: 'Struttura diversa, effetto vicino' },
    openPartner: { ja: '相手の詳細を開く', en: 'Open the partner’s detail', ko: '상대 상세 열기', es: 'Abrir el detalle del par', fr: 'Ouvrir le détail du partenaire', zh: '打开对方的详情', zht: '打開對方的詳情', pt: 'Abrir o detalhe do par', de: 'Detail des Partners öffnen', it: 'Apri il dettaglio del partner' },
    seeInMap: { ja: 'マップで見る', en: 'See it on the map', ko: '지도에서 보기', es: 'Verlo en el mapa', fr: 'Voir sur la carte', zh: '在地图上查看', zht: '在地圖上查看', pt: 'Ver no mapa', de: 'Auf der Karte ansehen', it: 'Vedi sulla mappa' },
    selfWord: { ja: 'この成分', en: 'This item', ko: '이 성분', es: 'Este componente', fr: 'Ce composant', zh: '本成分', zht: '本成分', pt: 'Este componente', de: 'Dieser Stoff', it: 'Questo componente' }
  };
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  function lang() {
    var l = (window.S && window.S.lang) || window.LANG || document.documentElement.getAttribute('lang') || 'ja';
    return LANGS.indexOf(l) >= 0 ? l : 'en';
  }
  function t(k) { var d = T[k]; return d[lang()] || d.en || d.ja; }
  function ml(o) { if (!o) return ''; if (typeof o === 'string') return o; return o[lang()] || o.en || o.ja || ''; }
  function xs(s) { try { return (typeof XS === 'function') ? XS(s) : s; } catch (e) { return s; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /* ---------- dataset accessors (live page data) ---------- */
  function ingById(id) { try { return (typeof ING !== 'undefined' ? ING : []).find(function (g) { return g.id === id; }) || null; } catch (e) { return null; } }
  function xingById(id) { try { return (typeof XING !== 'undefined' ? XING : []).find(function (g) { return g.id === id; }) || null; } catch (e) { return null; } }
  function famById(id) {
    try {
      if (typeof FAMOUS === 'undefined' || !FAMOUS) return null;
      var bare = id.replace(/^fm:/, '');
      if (Object.prototype.toString.call(FAMOUS) === '[object Array]') {
        for (var i = 0; i < FAMOUS.length; i++) { if (FAMOUS[i] && FAMOUS[i].id === bare) return FAMOUS[i]; }
        return null;
      }
      return FAMOUS[bare] || null;
    } catch (e) { return null; }
  }
  function kindOf(key) { return key.indexOf('fm:') === 0 ? 'famous' : (key.charAt(0) === 'x' && key.charAt(1) === '_' ? 'xing' : 'ing'); }
  function nameOf(key) {
    var k = kindOf(key);
    if (k === 'ing') { var g = ingById(key); return g ? ml(g.name) : key; }
    if (k === 'xing') { var x = xingById(key); return x ? ml(x) : key; }
    var f = famById(key); return f ? ml(f.name) : key;
  }
  function descOf(key) {
    var k = kindOf(key);
    if (k === 'ing') { var g = ingById(key); return g ? ml(g.term) : ''; }
    if (k === 'xing') { var x = xingById(key); return x ? xs(x.cls) : ''; }
    var f = famById(key); return f ? ml(f.role) : '';
  }
  function formulaOf(key) {
    var M = window.__MAP3D__ && window.__MAP3D__.mol;
    if (!M || !M[key]) return '';
    var e = M[key]; if (e.reuse) e = M[e.reuse] || e;
    return e.f || '';
  }

  var byNode = {};
  GAP.pairs.forEach(function (p, i) {
    (byNode[p.a] = byNode[p.a] || []).push(i);
    (byNode[p.b] = byNode[p.b] || []).push(i);
  });
  function partnerOf(p, key) { return p.a === key ? p.b : p.a; }

  var CSS = '\
.gap-panel{margin:10px 0 4px;border:1px solid rgba(140,170,200,.28);border-radius:14px;background:rgba(16,24,34,.55);padding:10px 12px}\
.gap-panel-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;cursor:pointer;background:none;border:none;color:inherit;font:inherit;text-align:left;width:100%;padding:2px 0}\
.gap-panel-t{font-weight:700;font-size:15px}\
.gap-panel-c{font-size:12px;opacity:.75}\
.gap-panel-b{display:none;margin-top:8px}\
.gap-panel.open .gap-panel-b{display:block}\
.gap-intro{font-size:12.5px;line-height:1.65;opacity:.92;margin:2px 0 8px}\
.gap-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}\
.gap-card{border:1px solid rgba(140,170,200,.25);border-radius:12px;padding:8px 10px;background:rgba(255,255,255,.03);cursor:pointer;text-align:left;color:inherit;font:inherit;width:100%}\
.gap-card.sel{border-color:#e8b34b;box-shadow:0 0 0 1px #e8b34b inset}\
.gap-tag{display:inline-block;font-size:10.5px;font-weight:700;border-radius:999px;padding:2px 8px;margin-bottom:5px}\
.gap-tag.cliff{background:rgba(232,179,75,.18);color:#e8b34b}\
.gap-tag.hop{background:rgba(96,180,220,.16);color:#7cc4e8}\
.gap-names{font-size:13.5px;font-weight:700;line-height:1.45}\
.gap-sim{font-size:11.5px;opacity:.8;margin:3px 0}\
.gap-desc{font-size:11.5px;line-height:1.55;opacity:.85}\
.gap-open{display:none;margin-top:7px;font-size:12px;font-weight:700;color:#e8b34b;background:none;border:1px solid rgba(232,179,75,.5);border-radius:8px;padding:5px 10px;cursor:pointer}\
.gap-card.sel .gap-open{display:inline-block}\
.gap-basis{font-size:11px;line-height:1.6;opacity:.65;margin-top:9px}\
.gap-sec{margin:14px 0;padding:12px 14px;border:1px solid rgba(232,179,75,.45);border-radius:14px;background:rgba(232,179,75,.06)}\
.gap-sec h4{margin:0 0 8px;font-size:14px}\
.gap-row{padding:8px 0;border-top:1px dashed rgba(140,170,200,.25)}\
.gap-row:first-of-type{border-top:none}\
.gap-row-n{font-weight:700;font-size:13.5px}\
.gap-row-d{font-size:12px;line-height:1.6;opacity:.88;margin-top:2px}\
.gap-row-b{margin-top:6px;font-size:12px;font-weight:700;color:#e8b34b;background:none;border:1px solid rgba(232,179,75,.5);border-radius:8px;padding:5px 10px;cursor:pointer}\
';
  var styleEl = document.createElement('style');
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  /* ---------- map panel ---------- */
  var selected = -1;
  var panelEl = null;
  function pairCardHTML(i) {
    var p = GAP.pairs[i];
    var a = nameOf(p.a), b = nameOf(p.b);
    return '<button type="button" class="gap-card' + (i === selected ? ' sel' : '') + '" data-gap-pair="' + i + '">' +
      '<span class="gap-tag ' + p.t + '">' + esc(t(p.t)) + '</span>' +
      '<span class="gap-names">' + esc(a) + ' ⇄ ' + esc(b) + '</span>' +
      '<span class="gap-sim" style="display:block">' + esc(t('sim')) + ' ' + p.s.toFixed(2) + '</span>' +
      '<span class="gap-desc" style="display:block">' + esc(a) + '：' + esc(descOf(p.a)) + '</span>' +
      '<span class="gap-desc" style="display:block">' + esc(b) + '：' + esc(descOf(p.b)) + '</span>' +
      '<span class="gap-open" data-gap-open="' + i + '">' + esc(t('openPartner')) + '</span>' +
      '</button>';
  }
  function renderPanel() {
    if (!panelEl) return;
    var nc = GAP.pairs.filter(function (p) { return p.t === 'cliff'; }).length;
    var nh = GAP.pairs.length - nc;
    var counts = t('counts').replace('{n}', GAP.pairs.length).replace('{c}', nc).replace('{h}', nh);
    panelEl.querySelector('.gap-panel-c').textContent = counts;
    panelEl.querySelector('.gap-intro').textContent = t('intro');
    panelEl.querySelector('.gap-panel-t').textContent = t('title');
    panelEl.querySelector('.gap-basis').textContent = t('basis');
    panelEl.querySelector('.gap-grid').innerHTML = GAP.reps.map(pairCardHTML).join('');
  }
  function buildPanel() {
    var anchor = document.getElementById('m3-chart-basis');
    if (!anchor || document.getElementById('gap-panel')) return;
    panelEl = document.createElement('div');
    panelEl.className = 'gap-panel';
    panelEl.id = 'gap-panel';
    panelEl.innerHTML = '<button type="button" class="gap-panel-h"><span class="gap-panel-t"></span><span class="gap-panel-c"></span></button>' +
      '<div class="gap-panel-b"><p class="gap-intro"></p><div class="gap-grid"></div><p class="gap-basis"></p></div>';
    anchor.parentNode.insertBefore(panelEl, anchor.nextSibling);
    panelEl.querySelector('.gap-panel-h').addEventListener('click', function () { panelEl.classList.toggle('open'); });
    panelEl.addEventListener('click', function (ev) {
      var openBtn = ev.target.closest ? ev.target.closest('[data-gap-open]') : null;
      if (openBtn) {
        ev.stopPropagation();
        var p0 = GAP.pairs[+openBtn.getAttribute('data-gap-open')];
        if (window.__MAP3D_APP__) window.__MAP3D_APP__.openItem(p0.b);
        return;
      }
      var card = ev.target.closest ? ev.target.closest('[data-gap-pair]') : null;
      if (!card) return;
      var i = +card.getAttribute('data-gap-pair');
      selected = (selected === i) ? -1 : i;
      renderPanel();
      if (selected >= 0 && window.__MAP3D_APP__) window.__MAP3D_APP__.focusItem(GAP.pairs[selected].a);
    });
    renderPanel();
  }

  /* ---------- overlay line between the selected pair ---------- */
  var svgEl = null, lineEl = null, c1 = null, c2 = null;
  function ensureSvg() {
    var vp = document.getElementById('m3-walk-viewport');
    if (!vp) return false;
    if (svgEl && svgEl.parentNode === vp) return true;
    svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgEl.setAttribute('style', 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6');
    lineEl = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    lineEl.setAttribute('stroke', '#e8b34b'); lineEl.setAttribute('stroke-width', '2');
    lineEl.setAttribute('stroke-dasharray', '7 5'); lineEl.setAttribute('opacity', '0.95');
    c1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    [c1, c2].forEach(function (c) { c.setAttribute('r', '7'); c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#e8b34b'); c.setAttribute('stroke-width', '2.5'); });
    svgEl.appendChild(lineEl); svgEl.appendChild(c1); svgEl.appendChild(c2);
    vp.appendChild(svgEl);
    return true;
  }
  function tick() {
    var app = window.__MAP3D_APP__;
    if (app && selected >= 0 && ensureSvg()) {
      var p = GAP.pairs[selected];
      var pa = app.projectOf(p.a), pb = app.projectOf(p.b);
      if (pa && pb) {
        svgEl.style.display = '';
        lineEl.setAttribute('x1', pa.x); lineEl.setAttribute('y1', pa.y);
        lineEl.setAttribute('x2', pb.x); lineEl.setAttribute('y2', pb.y);
        c1.setAttribute('cx', pa.x); c1.setAttribute('cy', pa.y);
        c2.setAttribute('cx', pb.x); c2.setAttribute('cy', pb.y);
      } else { svgEl.style.display = 'none'; }
    } else if (svgEl) { svgEl.style.display = 'none'; }
    requestAnimationFrame(tick);
  }

  /* ---------- sections (shared builder) ---------- */
  function sectionHTML(key, mode) {
    var list = byNode[key] || [];
    if (!list.length) return '';
    var cliffs = list.filter(function (i) { return GAP.pairs[i].t === 'cliff'; });
    var hops = list.filter(function (i) { return GAP.pairs[i].t === 'hop'; });
    var html = '';
    function block(items, type) {
      if (!items.length) return '';
      var h = '<div class="gap-sec"><h4>' + esc(t(type === 'cliff' ? 'dCliff' : 'dHop')) + '</h4>';
      h += '<div class="gap-row"><div class="gap-row-n">' + esc(t('selfWord')) + '：' + esc(nameOf(key)) + '</div><div class="gap-row-d">' + esc(descOf(key)) + '</div></div>';
      items.forEach(function (i) {
        var p = GAP.pairs[i], pk = partnerOf(p, key);
        h += '<div class="gap-row"><div class="gap-row-n">' + esc(nameOf(pk)) + '</div>' +
          '<div class="gap-row-d">' + esc(t('sim')) + ' ' + p.s.toFixed(2) + ' — ' + esc(descOf(pk)) + '</div>' +
          '<button type="button" class="gap-row-b" data-gap-jump="' + esc(pk) + '" data-gap-mode="' + mode + '">' + esc(t(mode === 'map' ? 'openPartner' : 'seeInMap')) + '</button></div>';
      });
      return h + '</div>';
    }
    html += block(cliffs, 'cliff');
    html += block(hops, 'hop');
    return html;
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-gap-jump]') : null;
    if (!b) return;
    var key = b.getAttribute('data-gap-jump'), mode = b.getAttribute('data-gap-mode');
    if (mode === 'map') {
      if (window.__MAP3D_APP__) window.__MAP3D_APP__.openItem(key);
    } else {
      if (kindOf(key) === 'famous') {
        /* the page's own guide->map route: a [data-map3d] click closes the
           detail, opens the map tab, boots the map and opens the item */
        var bb = document.createElement('button');
        bb.setAttribute('data-map3d', key);
        bb.style.display = 'none';
        document.body.appendChild(bb);
        bb.click();
        bb.remove();
      } else if (typeof window.openDetail === 'function') {
        window.openDetail(key);
      }
    }
  });

  /* ---------- map detail section ---------- */
  var currentMapKey = null;
  function mapItemKey() {
    var nameEl = document.getElementById('m3-detail-name');
    var formEl = document.getElementById('m3-detail-formula');
    if (!nameEl) return null;
    var nm = nameEl.textContent.trim(), fm = formEl ? formEl.textContent.trim() : '';
    var M = window.__MAP3D__ && window.__MAP3D__.mol;
    if (!M) return null;
    for (var k in M) {
      if (nameOf(k) === nm && (!fm || formulaOf(k) === fm)) return k;
    }
    return null;
  }
  function injectMapSection(force) {
    var info = document.getElementById('m3-detail-info');
    if (!info) return;
    var key = mapItemKey();
    currentMapKey = key;
    /* The MutationObserver below watches #m3-detail-info itself, so the
       injection must be a no-op when the section for the current item is
       already in place — otherwise our own DOM writes re-fire the
       observer forever and saturate the main thread. */
    var wrap = info.querySelector('.gap-wrap');
    if (!force && wrap && wrap.getAttribute('data-gap-for') === (key || '')) return;
    if (wrap) wrap.remove();
    if (!key) return;
    var html = sectionHTML(key, 'map');
    if (!html) return;
    var d = document.createElement('div');
    d.className = 'gap-wrap';
    d.setAttribute('data-gap-for', key);
    d.innerHTML = html;
    info.appendChild(d);
  }

  /* ---------- guide detail section ---------- */
  function injectGuideSection(id) {
    var body = document.getElementById('detailBody');
    if (!body) return;
    var old = body.querySelectorAll('.gap-sec');
    for (var i = 0; i < old.length; i++) old[i].remove();
    var html = sectionHTML(id, 'guide');
    if (!html) return;
    var anchor = body.querySelector('#d-mech, #dx-mech');
    if (anchor) anchor.insertAdjacentHTML('afterend', html);
    else body.insertAdjacentHTML('beforeend', html);
  }
  function wrapOpenDetail() {
    if (typeof window.openDetail !== 'function' || window.openDetail.__gapWrapped) return;
    var orig = window.openDetail;
    var wrapped = function (id) {
      var r = orig.apply(this, arguments);
      var myId = id;
      setTimeout(function () { injectGuideSection(myId); }, 0);
      return r;
    };
    wrapped.__gapWrapped = true;
    window.openDetail = wrapped;
  }

  /* ---------- language following ---------- */
  var lastLang = lang();
  setInterval(function () {
    if (lang() !== lastLang) {
      lastLang = lang();
      renderPanel();
      injectMapSection(true);
    }
  }, 700);

  /* ---------- boot ---------- */
  function boot() {
    buildPanel();
    wrapOpenDetail();
    var info = document.getElementById('m3-detail-info');
    if (info && !info.__gapObserved) {
      info.__gapObserved = true;
      new MutationObserver(function () { injectMapSection(); }).observe(info, { childList: true });
    }
    if (!window.__MAP3D_APP__) setTimeout(boot, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  requestAnimationFrame(tick);
})();
