/* TOBACCO elements addon (separate file; surgical add-on only — the atlas itself
   is never rebuilt or modified). Adds: origin map (country-level points),
   flavour wheel (rule-based categories), blend-change history.
   Data: origin-map.json, flavor-wheel.json, blend-history.json
   INTEGRATED version (2026-12-24): labels in all 10 languages built in and
   registered into window.__STUDIO_DICT__ (tobEl* keys); language follows
   window.__studioLang() / localStorage 'studio-lang'; category and country
   names localized from built-in tables keyed by data ids/cc codes (unique
   anchors, no fuzzy matching); auto-render into #dbody keyed by the brand id
   carried in the detail's report button (data-rpt "TOBACCO | <id> | <title>"). */
(function () {
  'use strict';
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  var L = {
    ja: { origin: '産地・販売国マップ', wheel: '香味ホイール', history: 'ブレンド変更・沿革の履歴', wheelNote: '既存データの記述に基づく規則分類です（主観的な香味評価ではありません）。', source: '出典', sale: '販売中', end: '販売終了' },
    en: { origin: 'Origin / sales-country map', wheel: 'Flavour wheel', history: 'Blend-change & brand history', wheelNote: 'Rule-based classification from existing catalogue text (not a subjective taste rating).', source: 'Source', sale: 'On sale', end: 'Discontinued' },
    ko: { origin: '원산지·판매국 지도', wheel: '향미 휠', history: '블렌드 변경·연혁', wheelNote: '기존 데이터의 기술에 근거한 규칙 분류입니다(주관적인 향미 평가가 아닙니다).', source: '출처', sale: '판매 중', end: '판매 종료' },
    es: { origin: 'Mapa de origen y países de venta', wheel: 'Rueda de sabores', history: 'Cambios de mezcla e historia', wheelNote: 'Clasificación basada en reglas a partir del texto del catálogo (no es una valoración subjetiva del sabor).', source: 'Fuente', sale: 'En venta', end: 'Descontinuado' },
    fr: { origin: "Carte d'origine et des pays de vente", wheel: 'Roue des saveurs', history: 'Changements de mélange et historique', wheelNote: "Classification fondée sur des règles à partir du texte du catalogue (pas une évaluation subjective du goût).", source: 'Source', sale: 'En vente', end: 'Arrêté' },
    zh: { origin: '产地·销售国地图', wheel: '风味轮', history: '配方变更与沿革', wheelNote: '基于现有目录文本的规则分类（并非主观风味评价）。', source: '来源', sale: '在售', end: '已停售' },
    zht: { origin: '產地·銷售國地圖', wheel: '風味輪', history: '配方變更與沿革', wheelNote: '基於現有目錄文本的規則分類（並非主觀風味評價）。', source: '來源', sale: '在售', end: '已停售' },
    pt: { origin: 'Mapa de origem e países de venda', wheel: 'Roda de sabores', history: 'Mudanças de mistura e história', wheelNote: 'Classificação baseada em regras a partir do texto do catálogo (não é uma avaliação subjetiva de sabor).', source: 'Fonte', sale: 'À venda', end: 'Descontinuado' },
    de: { origin: 'Karte der Herkunfts- und Verkaufsländer', wheel: 'Aromenrad', history: 'Geschichte der Blend-Änderungen', wheelNote: 'Regelbasierte Klassifizierung aus dem Katalogtext (keine subjektive Geschmacksbewertung).', source: 'Quelle', sale: 'Im Verkauf', end: 'Eingestellt' },
    it: { origin: 'Mappa di origine e paesi di vendita', wheel: 'Ruota degli aromi', history: 'Cambiamenti di miscela e storia', wheelNote: 'Classificazione basata su regole dal testo del catalogo (non è una valutazione soggettiva del gusto).', source: 'Fonte', sale: 'In vendita', end: 'Fuori produzione' }
  };
  var CATL = {
    menthol: { ja: 'メンソール系', en: 'Menthol', ko: '멘톨계', es: 'Mentol', fr: 'Menthol', zh: '薄荷系', zht: '薄荷系', pt: 'Mentol', de: 'Menthol', it: 'Mentolo' },
    berry_fruit: { ja: 'ベリー・果実系', en: 'Berry & fruit', ko: '베리·과일계', es: 'Bayas y frutas', fr: 'Baies et fruits', zh: '浆果·果香系', zht: '莓果·果香系', pt: 'Frutas vermelhas e frutas', de: 'Beeren & Frucht', it: 'Bacche e frutta' },
    coffee_choco: { ja: 'コーヒー・カカオ系', en: 'Coffee & cacao', ko: '커피·카카오계', es: 'Café y cacao', fr: 'Café et cacao', zh: '咖啡·可可系', zht: '咖啡·可可系', pt: 'Café e cacau', de: 'Kaffee & Kakao', it: 'Caffè e cacao' },
    vanilla_sweet: { ja: 'バニラ・甘香系', en: 'Vanilla & sweet', ko: '바닐라·단향계', es: 'Vainilla y dulzor', fr: 'Vanille et douceur', zh: '香草·甜香系', zht: '香草·甜香系', pt: 'Baunilha e doçura', de: 'Vanille & Süße', it: 'Vaniglia e dolcezza' },
    spice_herb: { ja: 'スパイス・ハーブ系', en: 'Spice & herb', ko: '향신료·허브계', es: 'Especias y hierbas', fr: 'Épices et herbes', zh: '香料·草本系', zht: '香料·草本系', pt: 'Especiarias e ervas', de: 'Gewürze & Kräuter', it: 'Spezie ed erbe' },
    tea_roast: { ja: '茶・ロースト系', en: 'Tea & roast', ko: '차·로스트계', es: 'Té y tostado', fr: 'Thé et torréfaction', zh: '茶·烘焙系', zht: '茶·烘焙系', pt: 'Chá e torrado', de: 'Tee & Röstung', it: 'Tè e tostatura' },
    plain_tobacco: { ja: 'たばこ葉本来系', en: 'Pure tobacco leaf', ko: '순수 담뱃잎계', es: 'Hoja de tabaco pura', fr: 'Tabac pur', zh: '烟叶本味系', zht: '菸葉本味系', pt: 'Folha de tabaco pura', de: 'Reiner Tabak', it: 'Tabacco puro' }
  };
  var CCN = {
    JP: ['日本', 'Japan', '일본', 'Japón', 'Japon', '日本', '日本', 'Japão', 'Japan', 'Giappone'],
    US: ['アメリカ', 'United States', '미국', 'Estados Unidos', 'États-Unis', '美国', '美國', 'Estados Unidos', 'Vereinigte Staaten', 'Stati Uniti'],
    CA: ['カナダ', 'Canada', '캐나다', 'Canadá', 'Canada', '加拿大', '加拿大', 'Canadá', 'Kanada', 'Canada'],
    TW: ['台湾', 'Taiwan', '대만', 'Taiwán', 'Taïwan', '台湾', '台灣', 'Taiwan', 'Taiwan', 'Taiwan'],
    SE: ['スウェーデン', 'Sweden', '스웨덴', 'Suecia', 'Suède', '瑞典', '瑞典', 'Suécia', 'Schweden', 'Svezia'],
    GB: ['イギリス', 'United Kingdom', '영국', 'Reino Unido', 'Royaume-Uni', '英国', '英國', 'Reino Unido', 'Vereinigtes Königreich', 'Regno Unito'],
    LK: ['スリランカ', 'Sri Lanka', '스리랑카', 'Sri Lanka', 'Sri Lanka', '斯里兰卡', '斯里蘭卡', 'Sri Lanka', 'Sri Lanka', 'Sri Lanka'],
    DE: ['ドイツ', 'Germany', '독일', 'Alemania', 'Allemagne', '德国', '德國', 'Alemanha', 'Deutschland', 'Germania'],
    FR: ['フランス', 'France', '프랑스', 'Francia', 'France', '法国', '法國', 'França', 'Frankreich', 'Francia'],
    CN: ['中国', 'China', '중국', 'China', 'Chine', '中国', '中國', 'China', 'China', 'Cina'],
    VN: ['ベトナム', 'Vietnam', '베트남', 'Vietnam', 'Viêt Nam', '越南', '越南', 'Vietnã', 'Vietnam', 'Vietnam'],
    KH: ['カンボジア', 'Cambodia', '캄보디아', 'Camboya', 'Cambodge', '柬埔寨', '柬埔寨', 'Camboja', 'Kambodscha', 'Cambogia'],
    ES: ['スペイン', 'Spain', '스페인', 'España', 'Espagne', '西班牙', '西班牙', 'Espanha', 'Spanien', 'Spagna'],
    RU: ['ロシア', 'Russia', '러시아', 'Rusia', 'Russie', '俄罗斯', '俄羅斯', 'Rússia', 'Russland', 'Russia'],
    UA: ['ウクライナ', 'Ukraine', '우크라이나', 'Ucrania', 'Ukraine', '乌克兰', '烏克蘭', 'Ucrânia', 'Ukraine', 'Ucraina'],
    KZ: ['カザフスタン', 'Kazakhstan', '카자흐스탄', 'Kazajistán', 'Kazakhstan', '哈萨克斯坦', '哈薩克斯坦', 'Cazaquistão', 'Kasachstan', 'Kazakistan'],
    PL: ['ポーランド', 'Poland', '폴란드', 'Polonia', 'Pologne', '波兰', '波蘭', 'Polônia', 'Polen', 'Polonia'],
    HU: ['ハンガリー', 'Hungary', '헝가리', 'Hungría', 'Hongrie', '匈牙利', '匈牙利', 'Hungria', 'Ungarn', 'Ungheria'],
    CZ: ['チェコ', 'Czechia', '체코', 'Chequia', 'Tchéquie', '捷克', '捷克', 'Tchéquia', 'Tschechien', 'Cechia'],
    BY: ['ベラルーシ', 'Belarus', '벨라루스', 'Bielorrusia', 'Biélorussie', '白俄罗斯', '白俄羅斯', 'Bielorrússia', 'Belarus', 'Bielorussia'],
    MD: ['モルドバ', 'Moldova', '몰도바', 'Moldavia', 'Moldavie', '摩尔多瓦', '摩爾多瓦', 'Moldávia', 'Moldau', 'Moldavia'],
    AM: ['アルメニア', 'Armenia', '아르메니아', 'Armenia', 'Arménie', '亚美尼亚', '亞美尼亞', 'Armênia', 'Armenien', 'Armenia'],
    SK: ['スロバキア', 'Slovakia', '슬로바키아', 'Eslovaquia', 'Slovaquie', '斯洛伐克', '斯洛伐克', 'Eslováquia', 'Slowakei', 'Slovacchia'],
    EG: ['エジプト', 'Egypt', '이집트', 'Egipto', 'Égypte', '埃及', '埃及', 'Egito', 'Ägypten', 'Egitto'],
    LB: ['レバノン', 'Lebanon', '레바논', 'Líbano', 'Liban', '黎巴嫩', '黎巴嫩', 'Líbano', 'Libanon', 'Libano'],
    AE: ['UAE', 'UAE', '아랍에미리트', 'Emiratos Árabes Unidos', 'Émirats arabes unis', '阿联酋', '阿聯酋', 'Emirados Árabes Unidos', 'VAE', 'Emirati Arabi Uniti'],
    TR: ['トルコ', 'Turkey', '튀르키예', 'Turquía', 'Turquie', '土耳其', '土耳其', 'Turquia', 'Türkei', 'Turchia'],
    IN: ['インド', 'India', '인도', 'India', 'Inde', '印度', '印度', 'Índia', 'Indien', 'India'],
    PK: ['パキスタン', 'Pakistan', '파키스탄', 'Pakistán', 'Pakistan', '巴基斯坦', '巴基斯坦', 'Paquistão', 'Pakistan', 'Pakistan'],
    KR: ['韓国', 'South Korea', '한국', 'Corea del Sur', 'Corée du Sud', '韩国', '韓國', 'Coreia do Sul', 'Südkorea', 'Corea del Sud'],
    PH: ['フィリピン', 'Philippines', '필리핀', 'Filipinas', 'Philippines', '菲律宾', '菲律賓', 'Filipinas', 'Philippinen', 'Filippine'],
    CU: ['キューバ', 'Cuba', '쿠바', 'Cuba', 'Cuba', '古巴', '古巴', 'Cuba', 'Kuba', 'Cuba'],
    AU: ['オーストラリア', 'Australia', '호주', 'Australia', 'Australie', '澳大利亚', '澳洲', 'Austrália', 'Australien', 'Australia'],
    NZ: ['ニュージーランド', 'New Zealand', '뉴질랜드', 'Nueva Zelanda', 'Nouvelle-Zélande', '新西兰', '紐西蘭', 'Nova Zelândia', 'Neuseeland', 'Nuova Zelanda'],
    ZA: ['南アフリカ', 'South Africa', '남아프리카', 'Sudáfrica', 'Afrique du Sud', '南非', '南非', 'África do Sul', 'Südafrika', 'Sudafrica'],
    BR: ['ブラジル', 'Brazil', '브라질', 'Brasil', 'Brésil', '巴西', '巴西', 'Brasil', 'Brasilien', 'Brasile'],
    IT: ['イタリア', 'Italy', '이탈리아', 'Italia', 'Italie', '意大利', '義大利', 'Itália', 'Italien', 'Italia']
  };
  function lang() {
    var l = null;
    try { if (typeof window.__studioLang === 'function') l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = window.__TOB_LANG__ || document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (L[l]) return l;
    var two = l.slice(0, 2);
    return L[two] ? two : 'en';
  }
  function countryName(p, lg) {
    var row = CCN[p.cc];
    if (row) return row[LANGS.indexOf(lg)] || row[1];
    return p.country_ja || p.cc;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  window.TobaccoElements = {
    data: {},
    loaded: false,
    loading: null,
    load: function (base) {
      var self = this;
      if (this.loading) return this.loading;
      var files = { origin: 'origin-map.json', wheel: 'flavor-wheel.json', history: 'blend-history.json' };
      this.loading = Promise.all(Object.keys(files).map(function (k) {
        return fetch(base + files[k]).then(function (r) { return r.json(); }).then(function (j) { self.data[k] = j; }).catch(function () { self.data[k] = null; });
      })).then(function () { self.loaded = true; });
      return this.loading;
    },
    /* Equirectangular projection of country-level points into an SVG map. */
    renderOriginMap: function (brandId, container) {
      var lg = lang(), rec = ((this.data.origin || {}).records || []).find(function (x) { return x.id === brandId; });
      if (!rec || !container) return;
      var box = el('section', 'tob-addon-section'); box.appendChild(el('h3', 'tob-addon-title', L[lg].origin));
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 360 180'); svg.setAttribute('class', 'tob-origin-map');
      rec.points.forEach(function (p) {
        var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('cx', ((p.lng + 180) / 360 * 360).toFixed(1)); c.setAttribute('cy', ((90 - p.lat) / 180 * 180).toFixed(1));
        c.setAttribute('r', '4'); c.appendChild(el('title', null, countryName(p, lg) + ' (' + p.cc + ')')); svg.appendChild(c);
        var label = el('p', null, countryName(p, lg) + ' — ' + (L[lg][p.status] || p.status)); box.appendChild(label);
      });
      box.insertBefore(svg, box.children[1] || null); container.appendChild(box);
    },
    renderWheel: function (brandId, container) {
      var lg = lang(), rec = ((this.data.wheel || {}).records || []).find(function (x) { return x.id === brandId; });
      if (!rec || !container) return;
      var box = el('section', 'tob-addon-section'); box.appendChild(el('h3', 'tob-addon-title', L[lg].wheel));
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 200 200'); svg.setAttribute('class', 'tob-flavor-wheel');
      var cats = ((this.data.wheel || {}).categories || []), active = {};
      rec.categories.forEach(function (c) { active[c.category] = c; });
      cats.forEach(function (c, i) {
        var a = (i / cats.length) * Math.PI * 2, x = 100 + Math.cos(a) * 70, y = 100 + Math.sin(a) * 70;
        var dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.setAttribute('r', active[c.key] ? '10' : '4');
        dot.setAttribute('class', active[c.key] ? 'wheel-on' : 'wheel-off'); svg.appendChild(dot);
        var tx = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        tx.setAttribute('x', x); tx.setAttribute('y', y - 14); tx.setAttribute('text-anchor', 'middle');
        tx.textContent = (CATL[c.key] && (CATL[c.key][lg] || CATL[c.key].en)) || c.ja; svg.appendChild(tx);
      });
      box.appendChild(svg); box.appendChild(el('p', 'tob-addon-note', L[lg].wheelNote)); container.appendChild(box);
    },
    renderHistory: function (brandId, container) {
      var lg = lang(), rec = ((this.data.history || {}).records || []).find(function (x) { return x.id === brandId; });
      if (!rec || !container) return;
      var box = el('section', 'tob-addon-section'); box.appendChild(el('h3', 'tob-addon-title', L[lg].history));
      box.appendChild(el('p', null, rec.history));
      Object.keys(rec.anchors || {}).forEach(function (k) { var a = el('a', null, k + ': ' + rec.anchors[k]); a.href = rec.anchors[k]; a.target = '_blank'; a.rel = 'noopener'; box.appendChild(el('p', 'tob-addon-src', null)).appendChild(a); });
      container.appendChild(box);
    },
    render: function (brandId, container) { this.renderOriginMap(brandId, container); this.renderWheel(brandId, container); this.renderHistory(brandId, container); }
  };

  /* Register labels into the host dictionary (all 10 languages) for any
     host-side lookup, mirroring the other rooms' key pattern. */
  try {
    var D = window.__STUDIO_DICT__ = window.__STUDIO_DICT__ || {};
    LANGS.forEach(function (lg) {
      var d = D[lg] = D[lg] || {};
      d.tobElOrigin = L[lg].origin; d.tobElWheel = L[lg].wheel; d.tobElHistory = L[lg].history;
      d.tobElWheelNote = L[lg].wheelNote; d.tobElSource = L[lg].source;
    });
  } catch (e) {}

  /* Auto-render: follow the open detail. The current brand id is read from
     the detail's report button data-rpt ("TOBACCO | <id> | <title>"), a
     unique ID anchor written by the host's own fillDetail. */
  var BASE = './';
  try {
    var cs = document.currentScript;
    if (cs && cs.src) BASE = cs.src.replace(/[^\/]*$/, '');
  } catch (e) {}
  var renderedKey = null, renderSeq = 0;
  function currentBrandId() {
    var btn = document.querySelector('#dbody .studio-rpt-btn');
    if (!btn) return null;
    var raw = btn.getAttribute('data-rpt');
    if (!raw) return null;
    try {
      var parts = decodeURIComponent(raw).split(' | ');
      if (parts.length >= 2 && parts[0] === 'TOBACCO' && parts[1]) return parts[1];
    } catch (e) {}
    return null;
  }
  function ensure() {
    var det = document.getElementById('detail');
    var db = document.getElementById('dbody');
    if (!det || !db || !det.classList.contains('open')) { renderedKey = null; return; }
    var id = currentBrandId();
    if (!id) return;
    var key = id + '|' + lang();
    if (key === renderedKey) return;
    var seq = ++renderSeq;
    window.TobaccoElements.load(BASE).then(function () {
      if (seq !== renderSeq) return;
      var detNow = document.getElementById('detail');
      if (!detNow || !detNow.classList.contains('open')) return;
      if (currentBrandId() !== id) return;
      var body = document.getElementById('dbody');
      if (!body) return;
      body.querySelectorAll('.tob-addon-section').forEach(function (x) { x.remove(); });
      window.TobaccoElements.render(id, body);
      renderedKey = key;
    });
  }
  function boot() {
    var db = document.getElementById('dbody');
    if (db && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 30); }).observe(db, { childList: true });
    document.addEventListener('click', function () { setTimeout(ensure, 60); }, true);
    document.addEventListener('studio-lang-change', function () { renderedKey = null; setTimeout(ensure, 60); });
    setInterval(ensure, 700);
    ensure();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* universe-deeplink receiver (2026-12-24): ?card=<record id> opens that
   record. Brands live in the default wall view; products live in the
   products view, so switch views when the tile is not present. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var switched = false, n = 0, t = setInterval(function () {
    n++;
    try {
      var b = document.querySelector('[data-open="' + id + '"]');
      if (b) { clearInterval(t); b.click(); return; }
      if (!switched && n > 4) {
        var chip = document.querySelector('#chipsView .chip[data-v="products"]');
        if (chip) { switched = true; chip.click(); }
      }
    } catch (e) {}
    if (n > 40) clearInterval(t);
  }, 400);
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
  var ROOM = 'TOBACCO';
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
