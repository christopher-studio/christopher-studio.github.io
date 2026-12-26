/* MANNER elements addon — separate file, does not modify the existing app.
   Adds three always-visible sections inside the rule detail view:
   (1) Do/Don't contrast pair (with the existing do/dont illustrations),
   (2) scene-axis index chips, (3) country deep-dive when the rule has one.
   INTEGRATED version (2026-12-24): UI labels and scene-axis labels in all
   10 languages; body texts are swapped at mount time to the current
   language's canonical fields from window.MANNER_DATA (how/dont/conclusion/
   scope/exception/source carry En/Ko/Es/Fr/Zh/Zht/Pt/De/It variants — the
   swap INTEGRATION.md prescribes); language follows the room
   (window.__studioLang() / localStorage 'studio-lang' / <html lang>).
   Auto-mount: details.rule[data-rid] elements (the host's own unique ID
   anchor) get the sections appended into their .body when rendered. */
(function () {
  "use strict";
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  var SUFFIX = { ja: '', en: 'En', ko: 'Ko', es: 'Es', fr: 'Fr', zh: 'Zh', zht: 'Zht', pt: 'Pt', de: 'De', it: 'It' };
  var L = {
    contrast: { ja: "良い例とNG例", en: "Do / Don't", ko: "좋은 예와 NG 예", es: "Buen ejemplo y ejemplo a evitar", fr: "Bon exemple et exemple à éviter", zh: "正确示例与反面示例", zht: "正確示例與反面示例", pt: "Bom exemplo e exemplo a evitar", de: "Gutes Beispiel und Gegenbeispiel", it: "Esempio corretto ed esempio da evitare" },
    do: { ja: "良い例（推奨行動）", en: "Do", ko: "좋은 예(권장 행동)", es: "Hacer", fr: "À faire", zh: "正确做法（推荐行为）", zht: "正確做法（推薦行為）", pt: "Fazer", de: "Empfehlung", it: "Da fare" },
    dont: { ja: "NG例（避けるべき行動）", en: "Don't", ko: "NG 예(피해야 할 행동)", es: "No hacer", fr: "À éviter", zh: "避免（不应做的行为）", zht: "避免（不應做的行為）", pt: "Não fazer", de: "Vermeiden", it: "Da evitare" },
    scene: { ja: "場面", en: "Scene", ko: "장면", es: "Escena", fr: "Scène", zh: "场景", zht: "場景", pt: "Cena", de: "Szene", it: "Scena" },
    country: { ja: "国ごとの違い", en: "By country / region", ko: "나라별 차이", es: "Por país / región", fr: "Par pays / région", zh: "各国差异", zht: "各國差異", pt: "Por país / região", de: "Nach Land / Region", it: "Per paese / regione" },
    scope: { ja: "適用範囲", en: "Scope", ko: "적용 범위", es: "Ámbito", fr: "Portée", zh: "适用范围", zht: "適用範圍", pt: "Âmbito", de: "Geltungsbereich", it: "Ambito" },
    exception: { ja: "例外", en: "Exceptions", ko: "예외", es: "Excepciones", fr: "Exceptions", zh: "例外", zht: "例外", pt: "Exceções", de: "Ausnahmen", it: "Eccezioni" },
    source: { ja: "出典", en: "Source", ko: "출처", es: "Fuente", fr: "Source", zh: "来源", zht: "來源", pt: "Fonte", de: "Quelle", it: "Fonte" }
  };
  var AXES = {
    "食事・もてなし": { ja: "食事・もてなし", en: "Dining & hospitality", ko: "식사·접대", es: "Comidas y hospitalidad", fr: "Repas et hospitalité", zh: "餐饮与待客", zht: "餐飲與待客", pt: "Refeições e hospitalidade", de: "Essen & Gastfreundschaft", it: "Pasti e ospitalità" },
    "冠婚葬祭": { ja: "冠婚葬祭", en: "Ceremonies (weddings, funerals, celebrations)", ko: "경조사", es: "Ceremonias (bodas, funerales, celebraciones)", fr: "Cérémonies (mariages, funérailles, célébrations)", zh: "婚丧喜庆", zht: "婚喪喜慶", pt: "Cerimônias (casamentos, funerais, celebrações)", de: "Zeremonien (Hochzeiten, Beerdigungen, Feiern)", it: "Cerimonie (matrimoni, funerali, celebrazioni)" },
    "ビジネス・仕事": { ja: "ビジネス・仕事", en: "Business & work", ko: "비즈니스·일", es: "Negocios y trabajo", fr: "Affaires et travail", zh: "商务与工作", zht: "商務與工作", pt: "Negócios e trabalho", de: "Geschäft & Arbeit", it: "Affari e lavoro" },
    "訪問・旅行・移動": { ja: "訪問・旅行・移動", en: "Visiting, travel & transit", ko: "방문·여행·이동", es: "Visitas, viajes y transporte", fr: "Visites, voyages et transports", zh: "拜访、旅行与交通", zht: "拜訪、旅行與交通", pt: "Visitas, viagens e transporte", de: "Besuche, Reisen & Verkehr", it: "Visite, viaggi e trasporti" },
    "日常生活": { ja: "日常生活", en: "Everyday life", ko: "일상생활", es: "Vida cotidiana", fr: "Vie quotidienne", zh: "日常生活", zht: "日常生活", pt: "Vida cotidiana", de: "Alltag", it: "Vita quotidiana" },
    "学び・ケア・家族": { ja: "学び・ケア・家族", en: "Learning, care & family", ko: "배움·돌봄·가족", es: "Aprendizaje, cuidados y familia", fr: "Apprentissage, soins et famille", zh: "学习、护理与家庭", zht: "學習、照護與家庭", pt: "Aprendizado, cuidados e família", de: "Lernen, Pflege & Familie", it: "Apprendimento, cura e famiglia" },
    "趣味・推し活": { ja: "趣味・推し活", en: "Hobbies & fan activities", ko: "취미·덕질", es: "Aficiones y actividades de fans", fr: "Loisirs et activités de fans", zh: "兴趣与追星活动", zht: "興趣與追星活動", pt: "Hobbies e atividades de fãs", de: "Hobbys & Fanaktivitäten", it: "Hobby e attività da fan" }
  };
  var REGIONS = {
    "西洋": { ja: "西洋", en: "The West", ko: "서양", es: "Occidente", fr: "l'Occident", zh: "西方", zht: "西方", pt: "Ocidente", de: "Der Westen", it: "Occidente" },
    "英国": { ja: "英国", en: "UK", ko: "영국", es: "Reino Unido", fr: "Royaume-Uni", zh: "英国", zht: "英國", pt: "Reino Unido", de: "Vereinigtes Königreich", it: "Regno Unito" },
    "北米": { ja: "北米", en: "North America", ko: "북미", es: "Norteamérica", fr: "Amérique du Nord", zh: "北美", zht: "北美", pt: "América do Norte", de: "Nordamerika", it: "Nord America" },
    "米": { ja: "米", en: "US", ko: "미국", es: "EE. UU.", fr: "États-Unis", zh: "美国", zht: "美國", pt: "EUA", de: "USA", it: "Stati Uniti" },
    "英": { ja: "英", en: "UK", ko: "영국", es: "Reino Unido", fr: "Royaume-Uni", zh: "英国", zht: "英國", pt: "Reino Unido", de: "Vereinigtes Königreich", it: "Regno Unito" },
    "日本": { ja: "日本", en: "Japan", ko: "일본", es: "Japón", fr: "Japon", zh: "日本", zht: "日本", pt: "Japão", de: "Japan", it: "Giappone" },
    "中東": { ja: "中東", en: "Middle East", ko: "중동", es: "Oriente Medio", fr: "Moyen-Orient", zh: "中东", zht: "中東", pt: "Oriente Médio", de: "Naher Osten", it: "Medio Oriente" },
    "タイ": { ja: "タイ", en: "Thailand", ko: "태국", es: "Tailandia", fr: "Thaïlande", zh: "泰国", zht: "泰國", pt: "Tailândia", de: "Thailand", it: "Thailandia" },
    "韓国": { ja: "韓国", en: "South Korea", ko: "한국", es: "Corea del Sur", fr: "Corée du Sud", zh: "韩国", zht: "韓國", pt: "Coreia do Sul", de: "Südkorea", it: "Corea del Sud" },
    "中国": { ja: "中国", en: "China", ko: "중국", es: "China", fr: "Chine", zh: "中国", zht: "中國", pt: "China", de: "China", it: "Cina" },
    "欧州": { ja: "欧州", en: "Europe", ko: "유럽", es: "Europa", fr: "Europe", zh: "欧洲", zht: "歐洲", pt: "Europa", de: "Europa", it: "Europa" },
    "米国": { ja: "米国", en: "US", ko: "미국", es: "Estados Unidos", fr: "États-Unis", zh: "美国", zht: "美國", pt: "Estados Unidos", de: "USA", it: "Stati Uniti" },
    "イスラム": { ja: "イスラム", en: "The Islamic world", ko: "이슬람권", es: "El mundo islámico", fr: "Le monde islamique", zh: "伊斯兰世界", zht: "伊斯蘭世界", pt: "O mundo islâmico", de: "Die islamische Welt", it: "Il mondo islamico" }
  };
  function lang() {
    var l = null;
    try { if (typeof window.__studioLang === 'function') l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (L.contrast[l]) return l;
    var two = l.slice(0, 2);
    return L.contrast[two] ? two : 'en';
  }
  function t(k) { var v = L[k]; return v[lang()] || v.en; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function canonRule(id) {
    var D = window.MANNER_DATA;
    if (!D || !D.rules) return null;
    return D.rules.find(function (r) { return r.id === id; }) || null;
  }
  function locField(rule, base, lg) {
    if (!rule) return null;
    var v = rule[base + (SUFFIX[lg] || '')];
    return (v != null && v !== '') ? v : rule[base];
  }
  function localizePair(pair, lg) {
    var r = canonRule(pair.id);
    if (!r) return pair;
    var out = Object.assign({}, pair);
    out.do = locField(r, 'how', lg) || pair.do;
    out.dont = locField(r, 'dont', lg) || pair.dont;
    out.conclusion = locField(r, 'conclusion', lg) || pair.conclusion;
    out.source = locField(r, 'source', lg) || pair.source;
    return out;
  }
  function localizeCountry(rec, lg) {
    if (!rec) return rec;
    var r = canonRule(rec.id);
    if (!r) return rec;
    var out = Object.assign({}, rec);
    out.scope = locField(r, 'scope', lg) || rec.scope;
    out.exception = locField(r, 'exception', lg) || rec.exception;
    out.conclusion = locField(r, 'conclusion', lg) || rec.conclusion;
    out.source = locField(r, 'source', lg) || rec.source;
    return out;
  }
  function renderContrast(pair) {
    return '<section class="mx-addon mx-contrast"><h4>' + esc(t("contrast")) + '</h4>' +
      '<div class="mx-pair">' +
      '<figure class="mx-do"><img src="' + esc(pair.imageDo) + '" alt="" loading="lazy"><figcaption><strong>' + esc(t("do")) + '</strong><span>' + esc(pair.do) + '</span></figcaption></figure>' +
      '<figure class="mx-dont"><img src="' + esc(pair.imageDont) + '" alt="" loading="lazy"><figcaption><strong>' + esc(t("dont")) + '</strong><span>' + esc(pair.dont) + '</span></figcaption></figure>' +
      '</div><p class="mx-src">' + esc(t("source")) + ": " + esc(pair.source) + "</p></section>";
  }
  function renderScene(entry, axes) {
    var lg = lang();
    var chips = [entry.primaryAxis].concat(entry.secondaryAxes || []).map(function (a) {
      var label = (AXES[a] && (AXES[a][lg] || AXES[a].en)) || (axes && axes[a] ? (axes[a][lg] || axes[a].en || axes[a].ja) : a);
      return '<span class="mx-chip">' + esc(label) + "</span>";
    }).join("");
    return '<section class="mx-addon mx-scene"><h4>' + esc(t("scene")) + '</h4><div class="mx-chips">' + chips + "</div></section>";
  }
  function renderCountry(rec) {
    if (!rec) return "";
    var lg2 = lang();
    var regs = (rec.regionsMentioned || []).map(function (x) { return (REGIONS[x] && (REGIONS[x][lg2] || REGIONS[x].en)) || x; }).join(" / ");
    return '<section class="mx-addon mx-country"><h4>' + esc(t("country")) + "（" + esc(regs) + '）</h4>' +
      "<p><strong>" + esc(t("scope")) + "</strong> " + esc(rec.scope) + "</p>" +
      "<p><strong>" + esc(t("exception")) + "</strong> " + esc(rec.exception) + "</p>" +
      '<p class="mx-src">' + esc(t("source")) + ": " + esc(rec.source) + "</p></section>";
  }
  function mount(container, ruleId, data) {
    if (!container || !data) return false;
    var pair = (data.contrast.pairs || []).find(function (p) { return p.id === ruleId; });
    if (!pair) return false;
    var lg = lang();
    var sEntry = (data.sceneIndex.index || []).find(function (p) { return p.id === ruleId; });
    var cRec = (data.country.rules || []).find(function (p) { return p.id === ruleId; });
    container.insertAdjacentHTML("beforeend", '<div class="mx-addons" data-mx-lang="' + lg + '">' + renderContrast(localizePair(pair, lg)) +
      (sEntry ? renderScene(sEntry, data.sceneIndex.meta.axes) : "") + renderCountry(localizeCountry(cRec, lg)) + "</div>");
    return true;
  }
  window.MannerElementsAddon = { mount: mount, renderContrast: renderContrast, renderScene: renderScene, renderCountry: renderCountry };

  /* ---- auto-integration shim ---- */
  var BASE = './';
  try { var cs = document.currentScript; if (cs && cs.src) BASE = cs.src.replace(/[^\/]*$/, ''); } catch (e) {}
  var DATA = null;
  function ensureAll() {
    if (!DATA) return;
    var lg = lang();
    document.querySelectorAll('details.rule[data-rid]').forEach(function (det) {
      var body = det.querySelector('.body');
      if (!body) return;
      var existing = body.querySelector('.mx-addons');
      if (existing) {
        if (existing.getAttribute('data-mx-lang') === lg) return;
        existing.remove();
      }
      mount(body, det.getAttribute('data-rid'), DATA);
    });
  }
  function boot() {
    if (window.MutationObserver) new MutationObserver(function () { setTimeout(ensureAll, 40); }).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('toggle', function () { setTimeout(ensureAll, 40); }, true);
    document.addEventListener('studio-lang-change', function () { setTimeout(ensureAll, 60); });
    setInterval(ensureAll, 1200);
    Promise.all(['data-contrast.json', 'data-scene-index.json', 'data-country-deepdive.json'].map(function (u) {
      return fetch(BASE + u).then(function (r) { return r.json(); }).catch(function () { return null; });
    })).then(function (d) {
      if (d[0] && d[1] && d[2]) { DATA = { contrast: d[0], sceneIndex: d[1], country: d[2] }; ensureAll(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* universe-deeplink receiver (2026-12-24): ?card=<rule id> opens that rule. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var n = 0, t = setInterval(function () {
    n++;
    try {
      var d = document.querySelector('details.rule[data-rid="' + id + '"]');
      if (d) {
        clearInterval(t);
        var p = d;
        while (p) { if (p.tagName === 'DETAILS') p.open = true; p = p.parentElement; }
        /* deeplink-verify fix (2026-12-24): block:'center' centred the whole
           (tall) opened rule, pushing its title above the viewport — the
           record landed out of sight. Land on the title instead: align the
           record's top (with a margin for the fixed header) to the top. */
        setTimeout(function () { d.style.scrollMarginTop = '84px'; d.scrollIntoView({ block: 'start' }); }, 60);
        return;
      }
    } catch (e) {}
    if (n > 30) clearInterval(t);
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
  var ROOM = 'MANNER';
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
