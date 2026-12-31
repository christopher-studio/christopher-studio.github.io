/* ART — 地球 (Globe) view, 2026-12-23.
   A real-texture 3D earth; every pin sits at a real latitude/longitude:
   World Heritage sites at their UNESCO coordinates (heritage-data.js),
   works at Wikidata-verified places (globe-data.js: holder / depicted /
   created / artist's birthplace). Controls use the SAME trackball model
   as the ARCADE Rubik's cube (module 08): a quaternion orbit about the
   view's own axes, so the grabbed surface follows the finger at any
   orientation — no poles, no pitch clamp, no direction reversal — with
   the cube's release glide (smoothed flick velocity, ~170ms decay),
   ratio pinch zoom, two-finger centroid orbit and two-finger twist
   roll. Tap a pin for its card, tap again (or the card button) for the
   full detail, empty-space tap closes the card, double-tap resets, no
   selection ring, no auto-rotation. The globe lives behind the
   "Open the Globe" button and opens as a fixed inset-0 layer (not the
   FS API). Zoom goes deep (dist down to 1.18): heritage clusters split
   into individual pins as you approach, pin sprites shrink with depth
   so dense regions stay separable, and at close range a tap (or a
   mouse hover) first raises a small preview chip — kind, name, place —
   before the card, so a pin identifies itself on the spot without a
   precision tap or a trip to the detail screen. */
(function () {
  "use strict";
  var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  var UI = {
    globeTitle: { ja: "地球 — 作品と世界遺産と無形文化遺産の場所", en: "The Globe — Where the Works, World Heritage & Intangible Heritage Are", ko: "지구 — 작품과 세계유산의 장소", es: "El globo — dónde están las obras y el Patrimonio Mundial", fr: "Le globe — où se trouvent les œuvres et le patrimoine mondial", zh: "地球 — 作品与世界遗产所在地", zht: "地球 — 作品與世界遺產所在地", pt: "O globo — onde estão as obras e o Patrimônio Mundial", de: "Der Globus — wo die Werke & Welterbestätten sind", it: "Il globo — dove sono le opere e i siti del Patrimonio Mondiale" },
    globeBasis: { ja: "配置の根拠：全ピンを実際の緯度・経度に配置（世界遺産＝UNESCO公式座標、作品の場所＝Wikidataで裏取りした実座標、無形文化遺産＝座標を裏取りできた30要素のみ）", en: "Placement: every pin at its real latitude/longitude (World Heritage = official UNESCO coordinates; work places = Wikidata-verified coordinates; Intangible Heritage = only the 30 elements with a verified point)", ko: "배치 근거: 모든 핀을 실제 위도·경도에 배치 (세계유산=UNESCO 공식 좌표, 작품 장소=Wikidata로 확인한 실좌표)", es: "Base: cada marcador en su latitud/longitud real (Patrimonio Mundial = coordenadas oficiales UNESCO; lugares = coordenadas verificadas en Wikidata)", fr: "Base : chaque repère à sa latitude/longitude réelle (patrimoine mondial = coordonnées officielles UNESCO ; lieux = coordonnées vérifiées sur Wikidata)", zh: "布局依据：所有标记均按真实经纬度放置（世界遗产＝UNESCO官方坐标，作品地点＝Wikidata核实坐标）", zht: "佈局依據：所有標記均按真實經緯度放置（世界遺產＝UNESCO官方座標，作品地點＝Wikidata核實座標）", pt: "Base: cada marcador em sua latitude/longitude real (Patrimônio Mundial = coordenadas oficiais da UNESCO; lugares = coordenadas verificadas no Wikidata)", de: "Grundlage: jede Nadel an ihrem echten Breiten-/Längengrad (Welterbe = offizielle UNESCO-Koordinaten; Orte = Wikidata-geprüfte Koordinaten)", it: "Base: ogni segnaposto alla sua reale latitudine/longitudine (Patrimonio Mondiale = coordinate ufficiali UNESCO; luoghi = coordinate verificate su Wikidata)" },
    globeTip: { ja: "ドラッグで回転 · ピンチでズーム · ピンをタップ", en: "Drag to rotate · pinch to zoom · tap a pin", ko: "드래그로 회전 · 핀치로 확대 · 핀을 탭", es: "Arrastra para girar · pellizca para ampliar · toca un marcador", fr: "Glisser pour pivoter · pincer pour zoomer · toucher un repère", zh: "拖动旋转 · 双指缩放 · 点按标记", zht: "拖動旋轉 · 雙指縮放 · 點按標記", pt: "Arraste para girar · pinçe para ampliar · toque num marcador", de: "Ziehen zum Drehen · Ziehen zum Zoomen · Nadel antippen", it: "Trascina per ruotare · pizzica per zoomare · tocca un segnaposto" },
    globeGo: { ja: "地球儀をひらく", en: "Open the Globe", ko: "지구본 열기", es: "Abrir el globo", fr: "Ouvrir le globe", zh: "打开地球仪", zht: "打開地球儀", pt: "Abrir o globo", de: "Globus öffnen", it: "Apri il globo" },
    globeLine: { ja: "作品と世界遺産と無形文化遺産の場所を、実際の緯度・経度で。ピンをタップすると、その場所のことが分かる。", en: "Every work, World Heritage site and intangible heritage element at its real latitude and longitude — tap a pin to see what is there.", ko: "작품과 세계유산, 무형문화유산의 장소를 실제 위도·경도에. 핀을 탭하면 그 장소가 보인다.", es: "Cada obra, sitio del Patrimonio Mundial y elemento inmaterial en su latitud y longitud reales: toca un marcador para ver qué hay allí.", fr: "Chaque œuvre, site du patrimoine mondial et élément immatériel à sa vraie latitude/longitude — touchez un repère pour voir ce qui s'y trouve.", zh: "每件作品、世界遗产与非物质文化遗产都在其真实经纬度上——点按标记即可查看那里有什么。", zht: "每件作品、世界遺產與非物質文化遺產都在其真實經緯度上——點按標記即可查看那裡有什麼。", pt: "Cada obra, sítio do Patrimônio Mundial e elemento imaterial em sua latitude e longitude reais — toque num marcador para ver o que há lá.", de: "Jedes Werk, jede Welterbestätte und jedes immaterielle Erbe an seinem echten Breiten- und Längengrad – tippen Sie auf eine Nadel, um zu sehen, was dort ist.", it: "Ogni opera, sito del Patrimonio Mondiale ed elemento immateriale alla sua reale latitudine e longitudine: tocca un segnaposto per vedere cosa c'è." },
    showAll: { ja: "すべて", en: "All", ko: "전체", es: "Todo", fr: "Tout", zh: "全部", zht: "全部", pt: "Tudo", de: "Alle", it: "Tutto" },
    showHeritage: { ja: "世界遺産", en: "World Heritage", ko: "세계유산", es: "Patrimonio Mundial", fr: "Patrimoine mondial", zh: "世界遗产", zht: "世界遺產", pt: "Patrimônio Mundial", de: "Welterbe", it: "Patrimonio Mondiale" },
    showWorks: { ja: "作品", en: "Works", ko: "작품", es: "Obras", fr: "Œuvres", zh: "作品", zht: "作品", pt: "Obras", de: "Werke", it: "Opere" },
    showIch: { ja: "無形文化遺産", en: "Intangible Heritage", ko: "무형문화유산", es: "Patrimonio inmaterial", fr: "Patrimoine immatériel", zh: "非物质文化遗产", zht: "非物質文化遺產", pt: "Patrimônio imaterial", de: "Immaterielles Kulturerbe", it: "Patrimonio immateriale" },
    openColl: { ja: "コレクションでひらく", en: "Open in collection", ko: "컬렉션에서 열기", es: "Abrir en la colección", fr: "Ouvrir dans la collection", zh: "在合集中打开", zht: "在合集中打開", pt: "Abrir na coleção", de: "In der Sammlung öffnen", it: "Apri nella collezione" },
    catC: { ja: "文化遺産", en: "Cultural", ko: "문화유산", es: "Cultural", fr: "Culturel", zh: "文化遗产", zht: "文化遺產", pt: "Cultural", de: "Kulturerbe", it: "Culturale" },
    catN: { ja: "自然遺産", en: "Natural", ko: "자연유산", es: "Natural", fr: "Naturel", zh: "自然遗产", zht: "自然遺產", pt: "Natural", de: "Naturerbe", it: "Naturale" },
    catM: { ja: "複合遺産", en: "Mixed", ko: "복합유산", es: "Mixto", fr: "Mixte", zh: "复合遗产", zht: "複合遺產", pt: "Misto", de: "Gemischtes Erbe", it: "Misto" },
    tHolder: { ja: "所蔵館の場所", en: "Where it is held", ko: "소장관의 장소", es: "Dónde se conserva", fr: "Lieu de conservation", zh: "收藏地", zht: "收藏地", pt: "Onde é conservada", de: "Aufbewahrungsort", it: "Dove è conservata" },
    tDepicted: { ja: "描かれた場所", en: "Place depicted", ko: "그려진 장소", es: "Lugar representado", fr: "Lieu représenté", zh: "所描绘的地点", zht: "所描繪的地點", pt: "Lugar representado", de: "Abgebildeter Ort", it: "Luogo raffigurato" },
    tCreated: { ja: "作られた場所", en: "Place of creation", ko: "만들어진 장소", es: "Lugar de creación", fr: "Lieu de création", zh: "创作地", zht: "創作地", pt: "Lugar de criação", de: "Entstehungsort", it: "Luogo di creazione" },
    tBirth: { ja: "作者の生まれた場所", en: "Artist's birthplace", ko: "작가가 태어난 장소", es: "Lugar de nacimiento del artista", fr: "Lieu de naissance de l'artiste", zh: "作者出生地", zht: "作者出生地", pt: "Local de nascimento do artista", de: "Geburtsort des Künstlers", it: "Luogo di nascita dell'artista" },
    openWork: { ja: "作品をひらく", en: "Open the work", ko: "작품 열기", es: "Abrir la obra", fr: "Ouvrir l'œuvre", zh: "打开作品", zht: "打開作品", pt: "Abrir a obra", de: "Werk öffnen", it: "Apri l'opera" },
    descMore: { ja: "説明を見る", en: "Read description", ko: "설명 보기", es: "Leer descripción", fr: "Lire la description", zh: "查看说明", zht: "查看說明", pt: "Ler descrição", de: "Beschreibung lesen", it: "Leggi la descrizione" },
    descLess: { ja: "説明を閉じる", en: "Hide description", ko: "설명 닫기", es: "Ocultar descripción", fr: "Masquer la description", zh: "收起说明", zht: "收起說明", pt: "Ocultar descrição", de: "Beschreibung schließen", it: "Nascondi descrizione" },
    close: { ja: "閉じる", en: "Close", ko: "닫기", es: "Cerrar", fr: "Fermer", zh: "关闭", zht: "關閉", pt: "Fechar", de: "Schließen", it: "Chiudi" },
    cpTitle: { ja: "国を探す", en: "Find a country", ko: "국가 찾기", es: "Buscar un país", fr: "Trouver un pays", zh: "查找国家", zht: "查找國家", pt: "Encontrar um país", de: "Land suchen", it: "Trova un paese" },
    cpTravel: { ja: "旅カード", en: "Travel Card", ko: "여행 카드", es: "Tarjeta de viaje", fr: "Carte de voyage", zh: "旅行卡", zht: "旅行卡", pt: "Cartão de viagem", de: "Reisekarte", it: "Carta di viaggio" },
    travelOpen: { ja: "タップでもう一度押すと旅カードが開きます", en: "Tap again to open the travel card", ko: "한 번 더 누르면 여행 카드가 열립니다", es: "Toca de nuevo para abrir la tarjeta de viaje", fr: "Touchez à nouveau pour ouvrir la carte de voyage", zh: "再点一次打开旅行卡", zht: "再點一次打開旅行卡", pt: "Toque de novo para abrir o cartão de viagem", de: "Erneut tippen, um die Reisekarte zu öffnen", it: "Tocca di nuovo per aprire la carta di viaggio" },
    cpSearch: { ja: "国名で検索", en: "Search countries", ko: "국가 이름 검색", es: "Buscar países", fr: "Rechercher un pays", zh: "搜索国家", zht: "搜尋國家", pt: "Pesquisar países", de: "Länder suchen", it: "Cerca paesi" },
    cpNoHit: { ja: "その名前の国はまだありません。別の表記で探してみてください。", en: "No country with that name yet. Try a different spelling.", ko: "그 이름의 국가는 아직 없습니다. 다른 표기로 찾아보세요.", es: "Todavía no hay un país con ese nombre. Prueba con otra grafía.", fr: "Aucun pays à ce nom pour l’instant. Essayez une autre orthographe.", zh: "还没有这个名字的国家。请换个写法试试。", zht: "還沒有這個名字的國家。請換個寫法試試。", pt: "Ainda não há país com esse nome. Tente outra grafia.", de: "Noch kein Land mit diesem Namen. Andere Schreibweise versuchen.", it: "Nessun paese con quel nome, per ora. Prova un’altra grafia." },
    inscribed: { ja: "登録", en: "Inscribed", ko: "등록", es: "Inscrito en", fr: "Inscrit en", zh: "登录于", zht: "登錄於", pt: "Inscrito em", de: "Eingetragen", it: "Iscritto nel" },
    danger: { ja: "危機遺産", en: "In danger", ko: "위험에 처한 유산", es: "En peligro", fr: "En danger", zh: "濒危遗产", zht: "瀕危遺產", pt: "Em perigo", de: "Gefährdet", it: "In pericolo" },
    noGl: { ja: "この端末では3D表示が使えません", en: "3D is not available on this device", ko: "이 기기에서는 3D를 사용할 수 없습니다", es: "El 3D no está disponible en este dispositivo", fr: "La 3D n'est pas disponible sur cet appareil", zh: "此设备无法使用3D", zht: "此裝置無法使用3D", pt: "O 3D não está disponível neste dispositivo", de: "3D ist auf diesem Gerät nicht verfügbar", it: "Il 3D non è disponibile su questo dispositivo" }
  };
  function lang() {
    var l = "ja";
    try { l = localStorage.getItem("art-lang") || "ja"; } catch (e) {}
    return LANGS.indexOf(l) >= 0 ? l : "ja";
  }
  function tx(k) { var d = UI[k]; return d ? (d[lang()] || d.en || d.ja || "") : ""; }
  function txd(d) { return d ? (d[lang()] || d.en || d.ja || "") : ""; }

  var wrap = document.getElementById("globeWrap");
  if (!wrap) return;
  var canvas = document.getElementById("globeCanvas");

  /* ---------- filters & legend (built once, relabelled on language change) ---------- */
  var state = { mode: "all", hC: true, hN: true, hM: true, holder: true, depicted: true, created: true, birth: true, ich: true };
  var filterHost = document.getElementById("globeFilters");
  var legendHost = document.getElementById("globeLegend");
  var countHost = document.getElementById("globeCount");
  var chipEls = [];
  function chip(label, pressed, cb, group) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed", pressed ? "true" : "false");
    b._label = label; b._cb = cb; b._group = group;
    b.addEventListener("click", function () { cb(); refreshChips(); applyFilters(); });
    filterHost.appendChild(b); chipEls.push(b); return b;
  }
  function refreshChips() {
    chipEls.forEach(function (b) {
      b.textContent = tx(b._label);
      var on = false;
      if (b._group === "mode") on = state.mode === b._modeVal;
      else on = !!state[b._key];
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    buildLegend();
  }
  (function buildFilters() {
    var rowA = document.createElement("div"); rowA.className = "chips globe-chiprow";
    var rowB = document.createElement("div"); rowB.className = "chips globe-chiprow";
    filterHost.appendChild(rowA); filterHost.appendChild(rowB);
    [["showAll", "all"], ["showHeritage", "heritage"], ["showWorks", "works"]].forEach(function (p) {
      var b = chip(p[0], false, function () { state.mode = p[1]; }, "mode");
      b._modeVal = p[1]; rowA.appendChild(b);
    });
    [["catC", "hC"], ["catN", "hN"], ["catM", "hM"], ["tHolder", "holder"], ["tDepicted", "depicted"], ["tCreated", "created"], ["tBirth", "birth"], ["showIch", "ich"]].forEach(function (p) {
      var b = chip(p[0], true, function () { state[p[1]] = !state[p[1]]; }, "tog");
      b._key = p[1]; rowB.appendChild(b);
    });
  })();
  var LEGEND = [
    ["#d9a441", "50%", "catC"], ["#43b581", "50%", "catN"], ["#4f9dd8", "50%", "catM"],
    ["#e77fb0", "50%", "showIch"],
    ["#a678e0", "50%", "tHolder"],
    ["#e0524d", "polygon(50% 0,100% 100%,0 100%)", "tDepicted"],
    ["#39c2d7", "polygon(50% 0,100% 50%,50% 100%,0 50%)", "tCreated"],
    ["#f08c3c", "polygon(50% 0,62% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,38% 35%)", "tBirth"]
  ];
  function buildLegend() {
    legendHost.innerHTML = "";
    LEGEND.forEach(function (it) {
      var s = document.createElement("span"); s.className = "globe-lg-item";
      var d = document.createElement("i"); d.style.background = it[0];
      if (it[1] === "50%") d.style.borderRadius = "50%"; else d.style.clipPath = it[1];
      s.appendChild(d);
      s.appendChild(document.createTextNode(tx(it[2])));
      legendHost.appendChild(s);
    });
  }

  /* ---------- static texts ---------- */
  function applyTexts() {
    document.getElementById("globeTitle").textContent = tx("globeTitle");
    document.getElementById("globeBasis").textContent = tx("globeBasis");
    document.getElementById("globeTip").textContent = tx("globeTip");
    document.getElementById("globeFs").textContent = tx("close");
    document.getElementById("globeGo").textContent = tx("globeGo");
    document.getElementById("globeLine").textContent = tx("globeLine");
    gcClose.textContent = tx("close");
    cpBtn.textContent = tx("cpTitle");
    cpTitleEl.textContent = tx("cpTitle");
    cpSearchEl.placeholder = tx("cpSearch");
    refreshChips();
  }

  /* ---------- data ---------- */
  var HERITAGE = window.ART_HERITAGE || [];
  var ICHPINS = window.ART_GLOBE_ICH || [];
  var WORKPLACES = window.ART_GLOBE_WORKS || {};
  var CDATA = window.ART_GLOBE_COUNTRIES || null;
  /* perf lane 2 (2026-12-25): the globe's data files (heritage pins, ICH
     pins, work places — 1.24MB) load on first globe open instead of at
     page load; the globe is a dialog, so nothing else reads them. */
  var globeDataPromise = null;
  function assignGlobeData() {
    HERITAGE = window.ART_HERITAGE || [];
    ICHPINS = window.ART_GLOBE_ICH || [];
    WORKPLACES = window.ART_GLOBE_WORKS || {};
    CDATA = window.ART_GLOBE_COUNTRIES || null;
  }
  function ensureGlobeData() {
    if (window.ART_HERITAGE && window.ART_GLOBE_ICH && window.ART_GLOBE_WORKS && window.ART_GLOBE_COUNTRIES) { assignGlobeData(); return Promise.resolve(); }
    if (!globeDataPromise) {
      globeDataPromise = Promise.all(["heritage-data.js", "globe-data.js", "globe-ich-data.js", "globe-countries.js"].map(function (src) {
        return new Promise(function (res) {
          var s = document.createElement("script");
          s.src = src; s.onload = s.onerror = function () { res(); };
          document.head.appendChild(s);
        });
      })).then(assignGlobeData);
    }
    return globeDataPromise;
  }

  var WORKS = (window.ART_DATA && window.ART_DATA.works) || [];
  var workByKey = {};
  WORKS.forEach(function (w) { workByKey[w.key] = w; });
  var TYPEMETA = {
    holder: { color: "#a678e0", shape: "circle", label: "tHolder" },
    depicted: { color: "#e0524d", shape: "triangle", label: "tDepicted" },
    created: { color: "#39c2d7", shape: "diamond", label: "tCreated" },
    birth: { color: "#f08c3c", shape: "star", label: "tBirth" }
  };
  var HCAT = { C: "#d9a441", N: "#43b581", M: "#4f9dd8" };

  /* ---------- three.js boot (lazy) ---------- */
  var THREE = null, booted = false, bootFailed = false;
  function loadThree(cb) {
    if (window.THREE) { THREE = window.THREE; cb(); return; }
    var s = document.createElement("script");
    s.src = "../shared/three.min.js";
    s.onload = function () { THREE = window.THREE; cb(); };
    s.onerror = function () { bootFailed = true; showNoGl(); };
    document.head.appendChild(s);
  }
  function showNoGl() {
    var d = document.createElement("div");
    d.className = "globe-nogl"; d.textContent = tx("noGl");
    wrap.appendChild(d);
  }

  var renderer, scene, camera, spinG, globeMesh;
  var dist = 2.95, DIST_MIN = 1.18, DIST_MAX = 4.4;
  var HOME = { yaw: -3.98, pitch: 0.55 };
  var homeQuat = null; // HOME as a quaternion (Euler YXZ = Ry(yaw) * Rx(pitch), the old group nesting)
  var vel = { yaw: 0, pitch: 0 }; // rad per ms, cube-style smoothed flick velocity
  var twistNet = 0; // net two-finger twist (rad) currently baked into spinG on top of the orbit state
  var anim = null, animMode = null, animFrom = null, animT0 = 0, animLast = 0;
  var workSprites = [];      // {sprite, kind:'work', key, type, lat, lon, place}
  var ichSprites = [];       // {sprite, kind:'ich', pin, lat, lon}
  var heritageSprites = [];  // current layer: {sprite, kind:'heritage'|'cluster', items:[...]}
  var groupSprites = [];     // overlap groups: {sprite, kind:'group', members:[rec...], lat, lon, bs}
  var travelSprites = [];    // TRAVEL-MERGE: {sprite, kind:'travel', cc, name, lat, lon}
  var texCache = {};
  var selected = null;       // sprite record currently shown in the card

  function latLon(lat, lon, r) {
    var phi = (90 - lat) * Math.PI / 180, theta = (lon + 180) * Math.PI / 180;
    return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
  }
  function makeTex(draw, size) {
    var key = draw.key;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas"); c.width = c.height = size || 96;
    draw.fn(c.getContext("2d"), c.width);
    var t = new THREE.CanvasTexture(c);
    texCache[key] = t; return t;
  }
  function shapeTex(shape, color) {
    return makeTex({ key: shape + color, fn: function (g, S) {
      g.clearRect(0, 0, S, S);
      g.fillStyle = color; g.strokeStyle = "rgba(255,255,255,.92)"; g.lineWidth = S * 0.055;
      var cx = S / 2, cy = S / 2, R = S * 0.36;
      g.beginPath();
      if (shape === "circle") g.arc(cx, cy, R, 0, 7);
      else if (shape === "triangle") { g.moveTo(cx, cy - R); g.lineTo(cx + R, cy + R * 0.85); g.lineTo(cx - R, cy + R * 0.85); g.closePath(); }
      else if (shape === "diamond") { g.moveTo(cx, cy - R); g.lineTo(cx + R, cy); g.lineTo(cx, cy + R); g.lineTo(cx - R, cy); g.closePath(); }
      else if (shape === "star") {
        for (var i = 0; i < 10; i++) {
          var r = i % 2 ? R * 0.48 : R, a = -Math.PI / 2 + i * Math.PI / 5;
          var x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
          if (i) g.lineTo(x, y); else g.moveTo(x, y);
        }
        g.closePath();
      }
      g.fill(); g.stroke();
    } });
  }
  function dotTex(color) {
    return makeTex({ key: "dot" + color, fn: function (g, S) {
      g.clearRect(0, 0, S, S);
      g.fillStyle = color; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = S * 0.06;
      g.beginPath(); g.arc(S / 2, S / 2, S * 0.34, 0, 7); g.fill(); g.stroke();
    } }, 64);
  }
  function badgeTex(n) {
    return makeTex({ key: "badge" + n, fn: function (g, S) {
      g.clearRect(0, 0, S, S);
      g.beginPath(); g.arc(S / 2, S / 2, S * 0.42, 0, 7);
      g.fillStyle = "rgba(16,24,34,.92)"; g.fill();
      g.lineWidth = S * 0.05; g.strokeStyle = "#d9a441"; g.stroke();
      g.fillStyle = "#fff"; g.font = "700 " + (n >= 100 ? S * 0.3 : S * 0.38) + "px sans-serif";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(String(n), S / 2, S / 2 + S * 0.02);
    } }, 128);
  }
  function sprite(tex, scale) {
    var m = new THREE.SpriteMaterial({ map: tex, depthTest: true, depthWrite: false, transparent: true });
    var sp = new THREE.Sprite(m);
    sp.scale.set(scale, scale, 1);
    return sp;
  }

  function buildWorkSprites() {
    workSprites.forEach(function (r) { spinG.remove(r.sprite); });
    workSprites = [];
    Object.keys(WORKPLACES).forEach(function (key) {
      var rels = WORKPLACES[key];
      Object.keys(TYPEMETA).forEach(function (type) {
        if (!state[type]) return;
        (rels[type] || []).forEach(function (p) {
          var sp = sprite(shapeTex(TYPEMETA[type].shape, TYPEMETA[type].color), 0.052);
          sp.position.copy(latLon(p.lat, p.lon, 1.014));
          spinG.add(sp);
          workSprites.push({ sprite: sp, kind: "work", key: key, type: type, lat: p.lat, lon: p.lon, place: p, bs: 0.052 });
        });
      });
    });
  }
  /* ---------- travel layer (TRAVEL-MERGE) ----------
     One gold pin per country that has a travel card. The pin data is read
     from the canonical travel country records (../travel/countries.js);
     this layer holds no facts of its own. Preview on first tap, the
     travel card opens on the second (the globe's usual grammar). */
  var TRAVEL_CC_EN = { JP: "Japan", US: "United States of America", CA: "Canada", GB: "United Kingdom", FR: "France", DE: "Germany", ES: "Spain", IT: "Italy", KR: "South Korea", CN: "People's Republic of China", BR: "Brazil" };
  function buildTravelSprites() {
    var D = window.TRAVEL_DATA;
    if (!D || !D.countries || travelSprites.length) return;
    var tex = dotTex("#e8b23a");
    D.countries.forEach(function (c) {
      var sp = sprite(tex, 0.07);
      sp.position.copy(latLon(c.lat, c.lon, 1.014));
      spinG.add(sp);
      travelSprites.push({ sprite: sp, kind: "travel", cc: c.cc, name: c.name, lat: c.lat, lon: c.lon, bs: 0.07 });
    });
  }
  function loadTravelData() {
    if (window.TRAVEL_DATA) { buildTravelSprites(); return; }
    var sc = document.createElement("script");
    sc.src = "../travel/countries.js";
    sc.onload = function () { buildTravelSprites(); draw(); };
    document.head.appendChild(sc);
  }
  function openTravelCard(cc) {
    var token = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    try {
      sessionStorage.setItem("layer-landing:" + token, JSON.stringify({ v: 1, name: tx("globeTitle"), url: location.pathname + "?globe=" + cc, card: null, extra: { globe: cc }, scrolls: [{ target: "window", y: window.scrollY || 0 }], ts: Date.now() }));
    } catch (e) {}
    location.href = "../travel/?card=" + cc + "&restore=" + token;
  }
  var ICHCOLOR = "#e77fb0";
  function buildIchSprites() {
    ichSprites.forEach(function (r) { spinG.remove(r.sprite); });
    ichSprites = [];
    if (state.mode !== "all" || !state.ich) return;
    ICHPINS.forEach(function (p) {
      var sp = sprite(shapeTex("circle", ICHCOLOR), 0.046);
      sp.position.copy(latLon(p.lat, p.lon, 1.012));
      spinG.add(sp);
      ichSprites.push({ sprite: sp, kind: "ich", pin: p, lat: p.lat, lon: p.lon, bs: 0.046 });
    });
  }
  function heritageEnabled(h) {
    return h.cat === "C" ? state.hC : h.cat === "N" ? state.hN : state.hM;
  }
  function heritageVisible() {
    if (state.mode === "works") return [];
    return HERITAGE.filter(heritageEnabled);
  }
  function cellFor() {
    // cell size follows zoom depth: the closer you get, the finer the
    // grid, until every pin stands individually (dist <= 1.6)
    if (dist > 3.35) return 22;
    if (dist > 2.85) return 12;
    if (dist > 2.35) return 6;
    if (dist > 1.95) return 3;
    if (dist > 1.6) return 1.5;
    return 0; // individual pins
  }
  function buildHeritageLayer() {
    heritageSprites.forEach(function (r) { spinG.remove(r.sprite); });
    heritageSprites = [];
    var list = heritageVisible();
    var cell = cellFor();
    if (!cell) {
      list.forEach(function (h) {
        var sp = sprite(dotTex(HCAT[h.cat]), 0.03);
        sp.position.copy(latLon(h.lat, h.lon, 1.009));
        spinG.add(sp);
        heritageSprites.push({ sprite: sp, kind: "heritage", items: [h], lat: h.lat, lon: h.lon, bs: 0.03 });
      });
    } else {
      var cells = {};
      list.forEach(function (h) {
        var k = Math.floor(h.lat / cell) + ":" + Math.floor(h.lon / cell);
        (cells[k] = cells[k] || []).push(h);
      });
      Object.keys(cells).forEach(function (k) {
        var items = cells[k];
        var la = 0, lo = 0;
        items.forEach(function (h) { la += h.lat; lo += h.lon; });
        la /= items.length; lo /= items.length;
        var sp;
        if (items.length === 1) {
          sp = sprite(dotTex(HCAT[items[0].cat]), 0.03);
          la = items[0].lat; lo = items[0].lon;
        } else {
          sp = sprite(badgeTex(items.length), 0.085);
        }
        sp.position.copy(latLon(la, lo, 1.009));
        spinG.add(sp);
        heritageSprites.push({ sprite: sp, kind: items.length === 1 ? "heritage" : "cluster", items: items, lat: la, lon: lo, bs: items.length === 1 ? 0.03 : 0.085 });
      });
    }
    refreshPinScales();
    updateCount();
    applyCountryHighlight();
    buildGroups();
  }
  /* Pin sprites shrink as the camera closes in, so at deep zoom a pin
     covers a small patch of ground and dense regions stay separable
     instead of merging into one big overlapping blob (factor 1 at the
     home distance, where the original sizes were tuned). */
  function pinFactor(d) {
    var f = ((d == null ? dist : d) - 0.85) / 2.1;
    return Math.max(0.30, Math.min(1, f));
  }
  function refreshPinScales() {
    var f = pinFactor();
    function set(r) { var s = (r.bs || 0.03) * f * (r.boost || 1); r.sprite.scale.set(s, s, 1); }
    workSprites.forEach(set);
    ichSprites.forEach(set);
    heritageSprites.forEach(set);
    groupSprites.forEach(set);
  }
  /* ---------- pin overlap grammar (bundle -> separate -> list) ----------
     The standing grammar for pin maps (owner decision 2026-12-25,
     registered in the layer library as nav/pin-overlap.js):
       1. Pins that overlap ON SCREEN at the current zoom are bundled
          into one count badge (a "group"); their own sprites hide.
       2. Tapping a bundle zooms toward it when a zoom step can pull
          the members apart on screen; when it cannot (deep zoom or a
          tight knot), the members fan out around the point (spider)
          and each fanned pin is directly tappable.
       3. Members sitting on (nearly) the same coordinates — or too
          many to fan out — open as a small candidate list instead.
     Only the presentation changes: pin coordinates and data never
     move. Heritage pins already aggregate through the lat/lon cell
     clusters above; this pass covers what the cells cannot — the
     individual pins (heritage singles, work places, ICH) that still
     collide on screen, across kinds as well as within a kind.
     Groups are rebuilt wherever the layer settles: layer rebuilds,
     zoom settles, glide landings, drag/inertia ends. */
  var spiderEl = document.getElementById("globeSpider");
  var pickListEl = document.getElementById("globePickList");
  var pickRowsEl = document.getElementById("globePickRows");
  var openGroup = null;
  function pinScreen(rec) {
    var v = new THREE.Vector3();
    rec.sprite.getWorldPosition(v);
    var camDir = camera.position.clone().normalize();
    if (v.clone().normalize().dot(camDir) < 1.03 / dist) return null;
    v.project(camera);
    if (v.z > 1) return null;
    var r = wrap.getBoundingClientRect();
    return { x: (v.x * 0.5 + 0.5) * r.width, y: (-v.y * 0.5 + 0.5) * r.height };
  }
  function pinRadiusPx(rec, atDist) {
    var r = wrap.getBoundingClientRect();
    var dd = atDist == null ? dist : atDist;
    var d = Math.max(0.25, dd - 1.0);
    var worldH = 2 * d * Math.tan(21 * Math.PI / 180);
    var s = (rec.bs || 0.03) * pinFactor(dd) * (rec.boost || 1);
    return Math.max(8, s / worldH * r.height * 0.5);
  }
  function buildGroups() {
    groupSprites.forEach(function (g) {
      spinG.remove(g.sprite);
      g.members.forEach(function (m) { m.sprite.visible = true; });
    });
    groupSprites = [];
    closeSpider();
    if (!renderer || !camera || !spinG) return;
    var cands = [];
    heritageSprites.forEach(function (r) { if (r.kind === "heritage") cands.push(r); });
    workSprites.forEach(function (r) { cands.push(r); });
    ichSprites.forEach(function (r) { cands.push(r); });
    var pts = [];
    cands.forEach(function (r) {
      var p = pinScreen(r);
      if (p) pts.push({ rec: r, x: p.x, y: p.y, rad: pinRadiusPx(r) });
    });
    var parent = pts.map(function (_, i) { return i; });
    function find(i) { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; }
    for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
      var dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
      var rr = (pts[i].rad + pts[j].rad) * 0.62;
      if (dx * dx + dy * dy < rr * rr) { var a = find(i), b = find(j); if (a !== b) parent[a] = b; }
    }
    var byRoot = {};
    pts.forEach(function (p, i) { var k = find(i); (byRoot[k] = byRoot[k] || []).push(p.rec); });
    Object.keys(byRoot).forEach(function (k) {
      var members = byRoot[k];
      if (members.length < 2) return;
      var la = 0, lo = 0;
      members.forEach(function (m) { la += m.lat; lo += m.lon; m.sprite.visible = false; });
      la /= members.length; lo /= members.length;
      var sp = sprite(badgeTex(members.length), 0.085);
      sp.position.copy(latLon(la, lo, 1.012));
      spinG.add(sp);
      groupSprites.push({ sprite: sp, kind: "group", members: members, lat: la, lon: lo, bs: 0.085 });
    });
    refreshPinScales();
    syncGroupBadges();
  }
  function syncGroupBadges() {
    groupSprites.forEach(function (g) {
      var op = 1, boost = 1;
      if (selCountry >= 0 && typeof CDATA !== "undefined" && CDATA) {
        var anyVis = false, allMine = g.members.length > 0;
        g.members.forEach(function (m) {
          if ((m.op == null ? 1 : m.op) > 0.2) anyVis = true;
          if (m.kind === "heritage") {
            if (!m.items.some(function (h) { return CDATA.attrH[h.id] === selCountry; })) allMine = false;
          } else if (m.kind === "ich") {
            if (CDATA.attrI[m.pin.key] !== selCountry) allMine = false;
          }
        });
        if (!anyVis) op = 0.16;
        if (allMine) boost = 1.25;
      }
      g.boost = boost;
      if (g.sprite.material) g.sprite.material.opacity = op;
    });
    if (renderer) refreshPinScales();
  }
  function pinLabel(rec) {
    if (rec.kind === "work") {
      var w = workByKey[rec.key]; if (!w) return null;
      var pl = txd(rec.place.n), ar = txd(w.artist);
      return { type: tx(TYPEMETA[rec.type].label), color: TYPEMETA[rec.type].color, shape: TYPEMETA[rec.type].shape, name: txd(w.title), meta: pl + (ar ? " · " + ar : "") };
    }
    if (rec.kind === "ich") {
      var p = rec.pin;
      return { type: tx("showIch"), color: ICHCOLOR, shape: "circle", name: txd(p.name), meta: (lang() === "ja" ? p.countryJa : p.countryEn) + (p.year ? " · " + p.year : "") };
    }
    var h = rec.items[0];
    return { type: tx("showHeritage") + " · " + tx(h.cat === "C" ? "catC" : h.cat === "N" ? "catN" : "catM"), color: HCAT[h.cat], shape: "circle", name: txd(h.name), meta: h.country + (h.year ? " · " + h.year : "") };
  }
  function escHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function closeSpider() {
    openGroup = null;
    if (spiderEl) { spiderEl.hidden = true; spiderEl.innerHTML = ""; }
    if (pickListEl) pickListEl.hidden = true;
    if (pickRowsEl) pickRowsEl.innerHTML = "";
  }
  function choosePin(m) {
    closeSpider();
    hidePreview();
    lastTapPreview = null;
    if (m.kind === "work") showWorkCard(m);
    else if (m.kind === "ich") showIchCard(m);
    else showHeritageCard(m);
  }
  function showSpider(g) {
    closeSpider();
    var p = pinScreen(g); if (!p) return;
    openGroup = g;
    var r = wrap.getBoundingClientRect();
    var n = g.members.length;
    var R = n <= 4 ? 58 : 70;
    g.members.forEach(function (m, i) {
      var lab = pinLabel(m); if (!lab) return;
      var a = -Math.PI / 2 + i * (Math.PI * 2 / n);
      var x = Math.max(30, Math.min(r.width - 30, p.x + Math.cos(a) * R));
      var y = Math.max(30, Math.min(r.height - 30, p.y + Math.sin(a) * R));
      var b = document.createElement("button");
      b.type = "button"; b.className = "globe-sp-chip";
      b.title = lab.name; b.setAttribute("aria-label", lab.name);
      b.innerHTML = '<span class="globe-sp-glyph ' + lab.shape + '" style="background:' + lab.color + '"></span>';
      b.style.left = x + "px"; b.style.top = y + "px";
      b.addEventListener("click", function (ev) { ev.stopPropagation(); choosePin(m); });
      spiderEl.appendChild(b);
    });
    spiderEl.hidden = false;
  }
  function showPickList(g) {
    closeSpider();
    var p = pinScreen(g); if (!p) return;
    openGroup = g;
    g.members.forEach(function (m) {
      var lab = pinLabel(m); if (!lab) return;
      var b = document.createElement("button");
      b.type = "button"; b.className = "globe-pick-row";
      b.innerHTML = '<span class="globe-pick-dot" style="background:' + lab.color + '"></span>' +
        '<span class="globe-pick-tx"><span class="globe-pick-type" style="color:' + lab.color + '">' + escHtml(lab.type) + '</span>' +
        '<span class="globe-pick-name">' + escHtml(lab.name) + '</span>' +
        '<span class="globe-pick-meta">' + escHtml(lab.meta) + '</span></span>';
      b.addEventListener("click", function (ev) { ev.stopPropagation(); choosePin(m); });
      pickRowsEl.appendChild(b);
    });
    var r = wrap.getBoundingClientRect();
    pickListEl.style.left = Math.max(8, Math.min(r.width - 268, p.x - 130)) + "px";
    pickListEl.style.top = Math.max(8, Math.min(r.height - 250, p.y + 26)) + "px";
    pickListEl.hidden = false;
  }
  /* Would one zoom step toward d1 pull this bundle apart into two or
     more smaller bundles? The same screen-overlap grouping is simulated
     at the target distance. A same-spot knot never splits (its members
     coincide at every distance), so it falls through to the list. */
  function splitsAt(members, d1) {
    var save = camera.position.z;
    camera.position.z = d1;
    camera.updateMatrixWorld();
    var pts = [], ok = true;
    members.forEach(function (m) {
      var p = pinScreen(m);
      if (!p) { ok = false; return; }
      pts.push({ x: p.x, y: p.y, rad: pinRadiusPx(m, d1) });
    });
    camera.position.z = save;
    camera.updateMatrixWorld();
    if (!ok || pts.length < 2) return false;
    var parent = pts.map(function (_, i) { return i; });
    function find(i) { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; }
    for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
      var dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
      var rr = (pts[i].rad + pts[j].rad) * 0.62;
      if (dx * dx + dy * dy < rr * rr) { var a = find(i), b = find(j); if (a !== b) parent[a] = b; }
    }
    var roots = {};
    pts.forEach(function (_, i) { roots[find(i)] = true; });
    return Object.keys(roots).length >= 2;
  }
  /* The orbit state with the net twist factored back out. applyRoll
     premultiplies Rz(-dAng) onto spinG, so premultiplying Rz(+twistNet)
     undoes the accumulated twist — exact when the twist was the last
     gesture, which is where every glide starts. Glides are computed
     from this untwisted state (the Universe viewer's separation of
     camera roll from earthSpin, mirrored here), so a glide lands
     upright: the slerp still starts from the current twisted
     orientation, and the twist eases out along the flight. */
  function untwistedQuat() {
    if (!twistNet || !spinG) return spinG ? spinG.quaternion.clone() : null;
    var q = new THREE.Quaternion().setFromAxisAngle(AXIS_Z, twistNet);
    return q.multiply(spinG.quaternion.clone());
  }
  function glideToPoint(lat, lon, d1) {
    stopAnim();
    var base = untwistedQuat();
    var anchor = latLon(lat, lon, 1).normalize().applyQuaternion(base);
    var qAlign = new THREE.Quaternion().setFromUnitVectors(anchor, new THREE.Vector3(0, 0, 1));
    var q1 = qAlign.multiply(base);
    glideFrom = { q0: spinG.quaternion.clone(), q1: q1, d0: dist, d1: d1 };
    twistNet = 0;
    var ang = glideFrom.q0.angleTo(q1);
    glideDur = Math.max(500, Math.min(1700, 550 + ang * 380));
    animT0 = performance.now();
    startAnim("glide");
  }
  function handleGroupTap(g) {
    closeCard();
    var target = Math.max(DIST_MIN, dist * 0.55);
    if (dist > DIST_MIN + 0.03 && splitsAt(g.members, target)) {
      glideToPoint(g.lat, g.lon, target);
      return;
    }
    var sameSpot = true;
    g.members.forEach(function (m) {
      if (Math.abs(m.lat - g.lat) > 0.02 || Math.abs(m.lon - g.lon) > 0.02) sameSpot = false;
    });
    if (sameSpot || g.members.length > 8) showPickList(g);
    else showSpider(g);
  }

  function visibleWorkCount() {
    if (state.mode === "heritage") return 0;
    return workSprites.length;
  }
  function updateCount() {
    var h = state.mode === "works" ? 0 : HERITAGE.filter(heritageEnabled).length;
    var w = visibleWorkCount();
    var i2 = (state.mode === "all" && state.ich) ? ICHPINS.length : 0;
    var L = lang();
    var s;
    if (L === "ja") s = "ピン " + (h + w + i2) + " 件（世界遺産 " + h + "・作品の場所 " + w + "・無形文化遺産 " + i2 + "）";
    else if (L === "en") s = (h + w + i2) + " pins (World Heritage " + h + " · work places " + w + " · Intangible Heritage " + i2 + ")";
    else s = (h + w + i2) + " · " + h + " · " + w + " · " + i2;
    countHost.textContent = s;
  }
  function applyFilters() {
    if (!booted) return;
    workSprites.forEach(function (r) { spinG.remove(r.sprite); });
    workSprites = [];
    if (state.mode !== "heritage") buildWorkSprites();
    buildIchSprites();
    buildHeritageLayer();
    refreshPinScales();
    closeCard();
    draw();
  }

  /* ---------- close-range preview chip ----------
     At close range (dist <= PREVIEW_DIST) the first tap on a pin — or,
     with a mouse, simply hovering it — raises a small chip anchored to
     the pin: kind, name and place, readable on the spot. It is a light
     step before the card (tap the same pin again for the card, and once
     more for the detail). The chip is pointer-events:none, so it can
     never block a tap on another pin, and it follows its pin while the
     globe glides. Far away it never appears: the wide view stays clean. */
  var PREVIEW_DIST = 2.0;
  var previewEl = document.getElementById("globePreview");
  var gpType = document.getElementById("gpType"), gpName = document.getElementById("gpName"), gpMeta = document.getElementById("gpMeta");
  var previewRec = null;
  var lastTapPreview = null; // {rec, t}: the pin the last tap previewed (survives the pointerdown dismiss)
  function fillPreview(rec) {
    if (rec.kind === "work") {
      var w = workByKey[rec.key]; if (!w) return false;
      gpType.textContent = tx(TYPEMETA[rec.type].label);
      gpType.style.color = TYPEMETA[rec.type].color;
      gpName.textContent = txd(w.title);
      var pl = txd(rec.place.n), ar = txd(w.artist);
      gpMeta.textContent = pl + (ar ? " · " + ar : "");
    } else if (rec.kind === "travel") {
      gpType.textContent = tx("cpTravel");
      gpType.style.color = "#e8b23a";
      gpName.textContent = txd(rec.name);
      gpMeta.textContent = tx("travelOpen");
    } else if (rec.kind === "ich") {
      var p = rec.pin;
      gpType.textContent = tx("showIch");
      gpType.style.color = ICHCOLOR;
      gpName.textContent = txd(p.name);
      gpMeta.textContent = (lang() === "ja" ? p.countryJa : p.countryEn) + (p.year ? " · " + p.year : "");
    } else {
      var h = rec.items[0];
      gpType.textContent = tx("showHeritage") + " · " + tx(h.cat === "C" ? "catC" : h.cat === "N" ? "catN" : "catM");
      gpType.style.color = HCAT[h.cat];
      gpName.textContent = txd(h.name);
      gpMeta.textContent = h.country + (h.year ? " · " + h.year : "");
    }
    return true;
  }
  function showPreview(rec) {
    if (!fillPreview(rec)) return;
    previewRec = rec;
    previewEl.hidden = false;
    positionPreview();
  }
  function hidePreview() {
    previewRec = null;
    if (previewEl) previewEl.hidden = true;
  }
  function positionPreview() {
    if (!previewRec || !renderer) return;
    if (dist > PREVIEW_DIST + 0.15) { hidePreview(); return; }
    var v = new THREE.Vector3();
    previewRec.sprite.getWorldPosition(v);
    var camDir = camera.position.clone().normalize();
    if (v.clone().normalize().dot(camDir) < 1.03 / dist) { previewEl.hidden = true; return; }
    v.project(camera);
    if (v.z > 1) { previewEl.hidden = true; return; }
    var r = wrap.getBoundingClientRect();
    var x = (v.x * 0.5 + 0.5) * r.width, y = (-v.y * 0.5 + 0.5) * r.height;
    x = Math.max(76, Math.min(r.width - 76, x));
    y = Math.max(58, y);
    previewEl.style.left = x + "px";
    previewEl.style.top = y + "px";
    previewEl.hidden = false;
  }

  /* ---------- card ---------- */
  var card = document.getElementById("globeCard");
  var gcImg = document.getElementById("gcImg"), gcType = document.getElementById("gcType"),
      gcTitle = document.getElementById("gcTitle"), gcMeta = document.getElementById("gcMeta"),
      gcDesc = document.getElementById("gcDesc"), gcOpen = document.getElementById("gcOpen"),
      gcClose = document.getElementById("gcClose");
  gcClose.addEventListener("click", closeCard);
  function closeCard() { selected = null; card.hidden = true; gcDesc.hidden = true; }
  function showWorkCard(rec) {
    hidePreview();
    var w = workByKey[rec.key]; if (!w) return;
    selected = rec;
    gcImg.src = w.img || ""; gcImg.alt = "";
    gcImg.style.display = w.img ? "" : "none";
    gcType.textContent = tx(TYPEMETA[rec.type].label);
    gcType.style.color = TYPEMETA[rec.type].color;
    gcTitle.textContent = txd(w.title);
    var place = txd(rec.place.n);
    var artist = txd(w.artist);
    gcMeta.textContent = place + (artist ? " · " + artist : "");
    gcDesc.hidden = true;
    gcOpen.style.display = "";
    gcOpen.textContent = tx("openWork");
    gcOpen.onclick = function () {
      exitFs();
      if (window.ART_openDetail) window.ART_openDetail(rec.key, false);
    };
    card.hidden = false;
  }
  function showHeritageCard(rec) {
    hidePreview();
    var h = rec.items[0];
    selected = rec;
    gcImg.src = h.img || ""; gcImg.alt = "";
    gcImg.style.display = h.img ? "" : "none";
    gcType.textContent = tx("showHeritage") + " · " + tx(h.cat === "C" ? "catC" : h.cat === "N" ? "catN" : "catM");
    gcType.style.color = HCAT[h.cat];
    gcTitle.textContent = txd(h.name);
    gcMeta.textContent = h.country + (h.year ? " · " + tx("inscribed") + " " + h.year : "") + (h.danger ? " · " + tx("danger") : "");
    gcDesc.textContent = h.desc || "";
    gcDesc.hidden = true;
    gcOpen.textContent = tx("descMore");
    gcOpen.onclick = function () {
      var open = gcDesc.hidden;
      gcDesc.hidden = !open;
      gcOpen.textContent = tx(open ? "descLess" : "descMore");
    };
    gcOpen.style.display = h.desc ? "" : "none";
    card.hidden = false;
  }
  function showIchCard(rec) {
    hidePreview();
    var p = rec.pin;
    selected = rec;
    gcImg.onerror = function () { gcImg.style.display = "none"; };
    gcImg.src = p.img || ""; gcImg.alt = "";
    gcImg.style.display = p.img ? "" : "none";
    gcType.textContent = tx("showIch") + " · " + (lang() === "ja" ? p.listJa : p.listEn);
    gcType.style.color = ICHCOLOR;
    gcTitle.textContent = txd(p.name);
    var country = lang() === "ja" ? p.countryJa : p.countryEn;
    gcMeta.textContent = country + (p.year ? " · " + tx("inscribed") + " " + p.year : "");
    gcDesc.textContent = txd(p.desc);
    gcDesc.hidden = !txd(p.desc);
    gcOpen.textContent = tx("openColl");
    gcOpen.style.display = window.ART_openCollItem ? "" : "none";
    gcOpen.onclick = function () {
      exitFs();
      if (window.ART_openCollItem) window.ART_openCollItem("ich", p.key);
    };
    card.hidden = false;
  }

  /* ---------- the globe layer (fixed inset-0, per STUDIO rule) ----------
     The globe opens from the globeGo button into #globeLayer, a fixed
     layer covering the whole viewport with no page chrome visible; the
     close button (or Escape) returns to the page. exitFs() keeps its
     name: the card actions call it before handing over to a detail. */
  var layer = document.getElementById("globeLayer");
  var fsOn = false;
  function openGlobe() {
    if (fsOn) return;
    ensureGlobeData().then(openGlobeNow);
  }
  function openGlobeNow() {
    if (fsOn) return;
    fsOn = true;
    layer.hidden = false;
    document.body.style.overflow = "hidden";
    boot();
    setTimeout(resize, 60);
  }
  function exitFs() {
    if (!fsOn) return;
    fsOn = false;
    layer.hidden = true;
    document.body.style.overflow = "";
    hidePreview();
    closeCard();
    closeSpider();
    setCpPanel(false);
    clearCountry();
  }
  document.getElementById("globeGo").addEventListener("click", openGlobe);
  document.getElementById("globeFs").addEventListener("click", exitFs);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") exitFs(); });

  /* ---------- trackball orbit (the ARCADE Rubik's cube model, module 08) ----------
     The cube orbits its CAMERA about the camera's own current up/right
     axes with dYaw=-dx*k, dPitch=-dy*k. With this globe's fixed camera,
     the identical feel is the inverse rotation applied to the globe
     itself, premultiplied in world (screen) axes: yaw about +Y by
     +dx*gain, pitch about +X by +dy*gain. The axes are the screen's, so
     the grabbed surface follows the finger at ANY orientation — no
     poles, no clamp, no reversal — and the orientation is a single
     quaternion, so drags compose freely over the top and underneath.
     The gain is the cube's 0.008 rad/px expressed for this geometry:
     0.008 is exactly the cube's 1:1 surface-tracking gain (fov 34,
     camDist ~9.55, front face ~8.05 from the camera), so here the gain
     is (dist-1)/fPx with fPx from this view's fov 42 and canvas height,
     which keeps the surface point under the finger 1:1 at any zoom. */
  var AXIS_X = null, AXIS_Y = null, AXIS_Z = null; // set in boot (THREE is lazy)
  function orbitQuat(dYaw, dPitch) {
    // object-space equivalent of the cube's camera delta, order included:
    // Qcam = Qy(-dYaw) * Qx(-dPitch)  =>  Qobj = Qcam^-1 = Qx(dPitch) * Qy(dYaw)
    var qx = new THREE.Quaternion().setFromAxisAngle(AXIS_X, dPitch);
    var qy = new THREE.Quaternion().setFromAxisAngle(AXIS_Y, dYaw);
    return qx.multiply(qy);
  }
  function applyOrbit(dYaw, dPitch) {
    if (!spinG || (!dYaw && !dPitch)) return;
    spinG.quaternion.premultiply(orbitQuat(dYaw, dPitch)).normalize();
  }
  function applyRoll(dAng) {
    if (!spinG || !dAng) return;
    // inverse of the cube's camera roll (axisAngle(fwd,-dAng), fwd=-Z):
    // rotate the globe about +Z by -dAng so the surface rolls WITH the fingers.
    twistNet += dAng;
    var q = new THREE.Quaternion().setFromAxisAngle(AXIS_Z, -dAng);
    spinG.quaternion.premultiply(q).normalize();
  }
  function dragGain() {
    var r = canvas.getBoundingClientRect();
    var h = r.height || 340;
    var fPx = (h / 2) / Math.tan(21 * Math.PI / 180); // fov 42
    var g = (dist - 1) / fPx;
    return Math.max(0.0006, Math.min(0.012, g));
  }

  /* ---------- render loop (on demand, like the ART era map) ---------- */
  var lastScaleDist = -1;
  function draw() {
    if (!renderer) return;
    if (Math.abs(dist - lastScaleDist) > 0.002) { lastScaleDist = dist; refreshPinScales(); }
    renderer.render(scene, camera);
    positionPreview();
    positionCountryLabel();
  }
  function stopAnim() { if (anim) cancelAnimationFrame(anim); anim = null; animMode = null; vel.yaw = 0; vel.pitch = 0; }
  function startAnim(mode) { if (anim) return; animMode = mode; animLast = 0; anim = requestAnimationFrame(animStep); }
  function animStep(ts) {
    anim = null;
    var dtMs = animLast ? Math.min(50, Math.max(1, ts - animLast)) : 16;
    animLast = ts;
    if (animMode === "inertia") {
      // cube glide: captured flick velocity, ~170ms exponential decay
      var dYaw = vel.yaw * dtMs, dPitch = vel.pitch * dtMs;
      if (Math.abs(dYaw) < 0.00004 && Math.abs(dPitch) < 0.00004) { vel.yaw = 0; vel.pitch = 0; animMode = null; scheduleClusterRebuild(); return; }
      applyOrbit(dYaw, dPitch);
      var dk = Math.exp(-dtMs / 170);
      vel.yaw *= dk; vel.pitch *= dk;
      draw();
      if (Math.abs(vel.yaw) > 0.000015 || Math.abs(vel.pitch) > 0.000015) { anim = requestAnimationFrame(animStep); return; }
      vel.yaw = 0; vel.pitch = 0; animMode = null; scheduleClusterRebuild(); return;
    }
    if (animMode === "glide" && glideFrom) {
      var gp = Math.min(1, (ts - animT0) / glideDur), ge = gp * gp * (3 - 2 * gp);
      spinG.quaternion.copy(glideFrom.q0).slerp(glideFrom.q1, ge);
      dist = glideFrom.d0 + (glideFrom.d1 - glideFrom.d0) * ge;
      camera.position.z = dist;
      draw();
      if (gp < 1) { anim = requestAnimationFrame(animStep); return; }
      animMode = null; glideFrom = null;
      buildHeritageLayer(); // re-cluster at the landing zoom, like a zoom settle
      draw();
      return;
    }
    if (animMode === "reset" && animFrom) {
      var p = Math.min(1, (ts - animT0) / 600), e = p * p * (3 - 2 * p);
      spinG.quaternion.copy(animFrom.q0).slerp(homeQuat, e);
      if (animFrom.d0 != null) { dist = animFrom.d0 + (2.95 - animFrom.d0) * e; camera.position.z = dist; }
      draw();
      if (p < 1) { anim = requestAnimationFrame(animStep); return; }
      animMode = null; animFrom = null; scheduleClusterRebuild(); return;
    }
  }
  function startReset() {
    if (!spinG || !homeQuat) return;
    clearCountry();
    twistNet = 0;
    animFrom = { q0: spinG.quaternion.clone(), d0: dist };
    animT0 = performance.now();
    startAnim("reset");
  }

  function resize() {
    if (!renderer) return;
    var r = wrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    draw();
  }

  /* ---------- canonical Earth helpers (3D library
     materials/earth-canonical.js — verbatim from the Universe globe) --- */
  function glowTexture() {
    var cv = document.createElement("canvas"); cv.width = cv.height = 128;
    var g = cv.getContext("2d");
    var gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.35, "rgba(255,255,255,0.28)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  }
  /* U-2: relief + ocean sheen derived from the SAME Blue Marble pixels:
     deep-blue sea pixels form the ocean mask — oceans take the specular
     map (sun glint on water), land and ice take the bump map (relief). */
  function deriveEarthMaps(img, mat) {
    try {
      var W = 2048, H = 1024;
      var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      g.drawImage(img, 0, 0, W, H);
      var src = g.getImageData(0, 0, W, H).data;
      var sc = document.createElement("canvas"); sc.width = W; sc.height = H;
      var sg = sc.getContext("2d"); var sOut = sg.createImageData(W, H);
      var bc = document.createElement("canvas"); bc.width = W; bc.height = H;
      var bg2 = bc.getContext("2d"); var bOut = bg2.createImageData(W, H);
      for (var i = 0; i < src.length; i += 4) {
        var r = src[i], gg = src[i + 1], b = src[i + 2];
        var ocean = (b > r + 18 && b > gg + 4 && r < 115) ? 1 : 0;
        var lum = r * 0.35 + gg * 0.45 + b * 0.20;
        var sv = ocean ? 130 : 18;
        sOut.data[i] = sOut.data[i + 1] = sOut.data[i + 2] = sv; sOut.data[i + 3] = 255;
        var bv = ocean ? 92 : 118 + lum * 0.5;
        bOut.data[i] = bOut.data[i + 1] = bOut.data[i + 2] = Math.min(255, bv); bOut.data[i + 3] = 255;
      }
      sg.putImageData(sOut, 0, 0); bg2.putImageData(bOut, 0, 0);
      mat.specularMap = new THREE.CanvasTexture(sc);
      mat.bumpMap = new THREE.CanvasTexture(bc);
      mat.bumpScale = 0.55;
    } catch (e) { /* derived maps are an enhancement only */ }
  }

  function boot() {
    if (booted || bootFailed) return;
    loadThree(function () {
      if (!THREE) { showNoGl(); return; }
      try {
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      } catch (e) { showNoGl(); return; }
      renderer.outputEncoding = THREE.sRGBEncoding;
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
      camera.position.set(0, 0, dist);
      AXIS_X = new THREE.Vector3(1, 0, 0); AXIS_Y = new THREE.Vector3(0, 1, 0); AXIS_Z = new THREE.Vector3(0, 0, 1);
      homeQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(HOME.pitch, HOME.yaw, 0, "YXZ"));
      spinG = new THREE.Group();
      spinG.quaternion.copy(homeQuat);
      scene.add(spinG);

      /* Earth = the canonical model (3D library
         materials/earth-canonical.js, extracted verbatim from the
         Universe globe): Phong material + derived ocean-specular /
         relief-bump maps, canonical lights, glow sprite and the
         sun-weighted fresnel atmosphere. Sun direction is the Universe
         value mirrored to this viewer's +Z camera. */
      var SUN_DIR = new THREE.Vector3(-0.38, 0.52, 0.76).normalize();
      var earthMat = new THREE.MeshPhongMaterial({ color: 0x8fb6e8, shininess: 30, specular: new THREE.Color(0x54708f) });
      var tex = new THREE.TextureLoader().load("img/earth-blue-marble.jpg", function () {
        earthMat.map = tex; earthMat.color.set(0xffffff);
        deriveEarthMaps(tex.image, earthMat);
        earthMat.needsUpdate = true;
        draw();
      });
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); // sharper geography at grazing angles and deep zoom
      globeMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), earthMat);
      spinG.add(globeMesh);
      scene.add(new THREE.AmbientLight(0x8fb0e8, 0.32));
      var dl = new THREE.DirectionalLight(0xfff2dd, 1.18);
      dl.position.copy(SUN_DIR).multiplyScalar(5);
      scene.add(dl); scene.add(dl.target);
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0x4d8dff, transparent: true, opacity: 0.5, depthWrite: false }));
      glow.scale.set(2.9, 2.9, 1);
      scene.add(glow);
      var halo = new THREE.Mesh(
        new THREE.SphereGeometry(1.07, 64, 48),
        new THREE.ShaderMaterial({
          transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
          uniforms: { uSun: { value: SUN_DIR } },
          vertexShader: "varying vec3 vN; varying vec3 vW; void main(){ vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",
          fragmentShader: "uniform vec3 uSun; varying vec3 vN; varying vec3 vW; void main(){ vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vW); float fr=pow(1.0-abs(dot(n,v)),4.0); float day=clamp(dot(n,uSun)*0.5+0.5,0.0,1.0); gl_FragColor=vec4(vec3(0.32,0.52,1.0)*fr*(0.22+0.78*day)*0.55,1.0); }"
        })
      );
      scene.add(halo);
      // stars
      var sg = new THREE.BufferGeometry(), pts = [];
      for (var i = 0; i < 900; i++) {
        var v = new THREE.Vector3().randomDirection().multiplyScalar(40 + Math.random() * 30);
        pts.push(v.x, v.y, v.z);
      }
      sg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xbdcbe8, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.75 })));

      buildWorkSprites();
      buildIchSprites();
      buildHeritageLayer();
      loadTravelData();
      booted = true;
      resize();
      draw();
    });
  }

  /* ---------- interaction (Rubik's cube trackball model) ---------- */
  var ptrs = {}, dragging = false, moved = 0, lx = 0, ly = 0, lastT = 0, pinchD = 0, pinchC = null, pinchAng = null, twistAccum = 0, lastTap = null, zoomTimer = null;
  canvas.addEventListener("pointerdown", function (e) {
    boot();
    stopAnim();
    hidePreview();
    closeSpider();
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Object.keys(ptrs).length === 2) {
      dragging = false; moved = 999;
      var a = ptrs[Object.keys(ptrs)[0]], b = ptrs[Object.keys(ptrs)[1]];
      pinchD = Math.hypot(a.x - b.x, a.y - b.y);
      pinchC = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      // anchor the twist angle so the second finger's landing rolls nothing
      pinchAng = Math.atan2(b.y - a.y, b.x - a.x);
      twistAccum = 0;
    } else {
      dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; lastT = e.timeStamp || performance.now(); vel.yaw = 0; vel.pitch = 0;
    }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!ptrs[e.pointerId]) return;
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(ptrs);
    if (ids.length === 2) {
      var a = ptrs[ids[0]], b = ptrs[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      var dDist = pinchD > 0 ? d - pinchD : 0;
      if (pinchD > 0 && d > 0) {
        dist = Math.max(DIST_MIN, Math.min(DIST_MAX, dist * (pinchD / d)));
        camera.position.z = dist;
        scheduleClusterRebuild();
      }
      pinchD = d;
      var g2 = dragGain();
      // two-finger drag: centroid translation orbits with the same trackball mapping
      var cNow = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (pinchC) applyOrbit((cNow.x - pinchC.x) * g2, (cNow.y - pinchC.y) * g2);
      pinchC = cNow;
      // two-finger twist: roll about the view axis, with the cube's dead
      // zone (~2.6deg) and pinch-jitter guard (a pure pinch never rolls)
      var angNow = Math.atan2(b.y - a.y, b.x - a.x);
      if (pinchAng === null) { pinchAng = angNow; }
      else {
        var dAng = angNow - pinchAng;
        if (dAng > Math.PI) dAng -= Math.PI * 2; else if (dAng < -Math.PI) dAng += Math.PI * 2;
        pinchAng = angNow;
        if (!(Math.abs(dDist) > 2.5 && Math.abs(dAng) < 0.02)) twistAccum += dAng;
        if (Math.abs(twistAccum) >= 0.045) { applyRoll(twistAccum); twistAccum = 0; }
      }
      draw();
      return;
    }
    if (!dragging) return;
    var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    var now = e.timeStamp || performance.now();
    var dtEv = Math.max(1, now - lastT); lastT = now;
    var g = dragGain();
    var dYaw = dx * g, dPitch = dy * g;
    applyOrbit(dYaw, dPitch);
    // cube-style smoothed flick velocity (rad/ms, capped against jitter spikes)
    var CAP = 0.007;
    var instYaw = Math.max(-CAP, Math.min(CAP, dYaw / dtEv));
    var instPitch = Math.max(-CAP, Math.min(CAP, dPitch / dtEv));
    vel.yaw = vel.yaw * 0.55 + instYaw * 0.45;
    vel.pitch = vel.pitch * 0.55 + instPitch * 0.45;
    draw();
  });
  function scheduleClusterRebuild() {
    if (zoomTimer) clearTimeout(zoomTimer);
    zoomTimer = setTimeout(function () { buildHeritageLayer(); draw(); }, 180);
  }
  function pickPin(e) {
    var r = canvas.getBoundingClientRect();
    var px = e.clientX - r.left, py = e.clientY - r.top;
    var best = null, bd = 30;
    var v = new THREE.Vector3();
    var camDir = camera.position.clone().normalize();
    function consider(rec) {
      if (rec.sprite.visible === false) return;
      rec.sprite.getWorldPosition(v);
      // hide pins on the far side of the globe (past the horizon)
      if (v.clone().normalize().dot(camDir) < 1.03 / dist) return;
      v.project(camera);
      if (v.z > 1) return;
      var sx = (v.x * 0.5 + 0.5) * r.width, sy = (-v.y * 0.5 + 0.5) * r.height;
      var d = Math.hypot(sx - px, sy - py);
      if (d < bd) { bd = d; best = rec; }
    }
    workSprites.forEach(consider);
    ichSprites.forEach(consider);
    travelSprites.forEach(consider);
    heritageSprites.forEach(consider);
    groupSprites.forEach(consider);
    return best;
  }
  function onUp(e) {
    var wasDragging = dragging && ptrs[e.pointerId] && Object.keys(ptrs).length === 1;
    delete ptrs[e.pointerId];
    if (Object.keys(ptrs).length < 2) { pinchD = 0; pinchC = null; pinchAng = null; twistAccum = 0; }
    if (!wasDragging) return;
    dragging = false;
    if (moved < 8) {
      var now = e.timeStamp;
      if (lastTap && now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 48) {
        lastTap = null; lastTapPreview = null; hidePreview(); startReset(); return;
      }
      lastTap = { t: now, x: e.clientX, y: e.clientY };
      if (!booted) return;
      var rec = pickPin(e);
      if (!rec) { lastTapPreview = null; hidePreview(); closeCard(); return; }
      if (rec.kind !== "cluster" && rec.kind !== "group" && dist <= PREVIEW_DIST &&
          !(lastTapPreview && lastTapPreview.rec === rec && now - lastTapPreview.t < 5000)) {
        // first tap on this pin at close range: the light preview step
        lastTapPreview = { rec: rec, t: now };
        showPreview(rec);
        return;
      }
      lastTapPreview = null;
      hidePreview();
      if (rec.kind === "group") { handleGroupTap(rec); return; }
      if (selected && rec.sprite === selected.sprite) {
        // second tap on the same pin
        if (rec.kind === "work") { exitFs(); if (window.ART_openDetail) window.ART_openDetail(rec.key, false); }
        else if (rec.kind === "ich") { exitFs(); if (window.ART_openCollItem) window.ART_openCollItem("ich", rec.pin.key); }
        else if (rec.kind === "heritage") showHeritageCard(rec);
        return;
      }
      if (rec.kind === "cluster") {
        // glide toward the cluster until its pins pull apart (grammar step 2)
        glideToPoint(rec.lat, rec.lon, Math.max(DIST_MIN, dist * 0.62));
        closeCard();
        return;
      }
      if (rec.kind === "work") showWorkCard(rec); else if (rec.kind === "ich") showIchCard(rec); else if (rec.kind === "travel") openTravelCard(rec.cc); else showHeritageCard(rec);
    } else if (Math.abs(vel.yaw) > 0.00002 || Math.abs(vel.pitch) > 0.00002) {
      startAnim("inertia");
    } else {
      scheduleClusterRebuild();
    }
  }
  canvas.addEventListener("pointermove", function (e) {
    // mouse only: hovering a pin at close range identifies it on the spot
    if (e.pointerType !== "mouse" || e.buttons !== 0 || !booted || dist > PREVIEW_DIST || !card.hidden) return;
    var rec = pickPin(e);
    if (rec && rec.kind !== "cluster" && rec.kind !== "group") { if (previewRec !== rec) showPreview(rec); }
    else hidePreview();
  });
  canvas.addEventListener("pointerleave", function () { if (card.hidden) hidePreview(); });
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("wheel", function (e) {
    e.preventDefault();
    boot(); stopAnim();
    dist = Math.max(DIST_MIN, Math.min(DIST_MAX, dist * (e.deltaY < 0 ? 0.9 : 1.11)));
    if (camera) { camera.position.z = dist; draw(); }
    scheduleClusterRebuild();
  }, { passive: false });

  /* ---------- country search (the Universe "Find a country" pattern) ----------
     A button on the globe opens a panel: a search box and the country
     list grouped by continent, each row with its pin count (the
     Universe panel's grammar, recoloured to ART's gilt). Picking a
     country glides the globe along the shortest arc until the country
     faces the camera (quaternion slerp with a smoothstep — the same
     glide model as the Universe's glideToCountry), zooms to a distance
     fitted to the spread of that country's pins, and highlights its
     pins: they grow, the other attributed pins dim, and a gilt ring
     plus a leader-line name label mark the country. Work-place pins
     carry no country in the source data, so they are never dimmed or
     boosted. The country data (globe-countries.js) is generated from
     the pins themselves: the list, counts, centres and landing
     distances all come from the heritage + ICH pins' own lat/lon and
     country attribution. Dragging or zooming cancels the glide (the
     pointer/wheel handlers call stopAnim), and the highlight stays
     until the country is tapped again, the panel is closed with x, the
     view is reset, or the globe is closed. */
  var cpBtn = document.getElementById("globeCpBtn");
  var cpPanel = document.getElementById("globeCpPanel");
  var cpTitleEl = document.getElementById("globeCpTitle");
  var cpSearchEl = document.getElementById("globeCpSearch");
  var cpListEl = document.getElementById("globeCpList");
  var cpLabel = document.getElementById("globeCountryLabel");
  var leaderSvg = document.getElementById("globeLeader");
  var leaderLine = document.getElementById("globeLeaderLine");
  var leaderDot = document.getElementById("globeLeaderDot");
  var selCountry = -1, cpBuilt = false;
  var glideFrom = null, glideDur = 0;

  function cpName(ci) {
    var c = CDATA.countries[ci];
    return (c.names && (c.names[lang()] || c.names.en)) || "";
  }
  function buildCountryPanel() {
    if (!CDATA) return;
    cpListEl.innerHTML = "";
    var L = lang();
    CDATA.contOrder.forEach(function (cc) {
      var cs = CDATA.countries.map(function (c, i) { return [c, i]; }).filter(function (p) { return p[0].cont === cc; });
      if (!cs.length) return;
      cs.sort(function (a, b) { return cpName(a[1]).localeCompare(cpName(b[1]), L); });
      var gEl = document.createElement("div"); gEl.className = "globe-cp-group";
      var hd = document.createElement("button"); hd.type = "button"; hd.className = "globe-cp-ghead";
      hd.setAttribute("aria-expanded", "false");
      var hn = document.createElement("span"); hn.textContent = (CDATA.contNames[cc] || {})[L] || cc; hd.appendChild(hn);
      var chv = document.createElement("span"); chv.className = "globe-cp-chev"; chv.textContent = "▾"; hd.appendChild(chv);
      hd.addEventListener("click", function () {
        var open = gEl.classList.toggle("open");
        hd.setAttribute("aria-expanded", open ? "true" : "false");
      });
      gEl.appendChild(hd);
      var rowsEl = document.createElement("div"); rowsEl.className = "globe-cp-rows";
      cs.forEach(function (p) {
        var c = p[0], i = p[1];
        var b = document.createElement("button"); b.type = "button"; b.className = "globe-cp-row"; b.dataset.ci = i;
        var nm = document.createElement("span"); nm.textContent = cpName(i); b.appendChild(nm);
        var cnt = document.createElement("span"); cnt.className = "cnt"; cnt.textContent = c.n; b.appendChild(cnt);
        b.addEventListener("click", function () { selectCountry(i); });
        rowsEl.appendChild(b);
      });
      gEl.appendChild(rowsEl);
      cpListEl.appendChild(gEl);
    });
    cpBuilt = true;
    syncCpSel();
  }
  function syncCpSel() {
    cpListEl.querySelectorAll(".globe-cp-row").forEach(function (r) {
      r.classList.toggle("sel", +r.dataset.ci === selCountry);
    });
  }
  function filterCountries(q) {
    if (!CDATA) return;
    q = (q || "").trim().toLowerCase();
    cpListEl.classList.toggle("searching", !!q);
    var anyAll = false;
    cpListEl.querySelectorAll(".globe-cp-group").forEach(function (gEl) {
      var any = false;
      gEl.querySelectorAll(".globe-cp-row").forEach(function (r) {
        var c = CDATA.countries[+r.dataset.ci];
        var hit = !q || Object.keys(c.names).some(function (k) { return c.names[k] && c.names[k].toLowerCase().indexOf(q) >= 0; });
        r.style.display = hit ? "" : "none";
        if (hit) any = true;
      });
      if (any) anyAll = true;
      gEl.style.display = any ? "" : "none";
    });
    var cpEmpty = document.getElementById("globeCpEmpty");
    if (!cpEmpty) {
      cpEmpty = document.createElement("p");
      cpEmpty.id = "globeCpEmpty";
      cpEmpty.style.cssText = "padding:10px 2px;color:var(--cream-dim);font-size:12.5px;line-height:1.6";
      cpListEl.appendChild(cpEmpty);
    }
    cpEmpty.textContent = tx("cpNoHit");
    cpEmpty.style.display = (q && !anyAll) ? "" : "none";
  }
  function setCpPanel(open) {
    cpPanel.classList.toggle("open", open);
    if (open) {
      if (!cpBuilt) buildCountryPanel();
      closeCard();
      hidePreview();
      closeSpider();
    }
  }
  function selectCountry(ci) {
    if (!CDATA || !booted) return;
    if (ci === selCountry) { clearCountry(); draw(); return; }
    selCountry = ci;
    syncCpSel();
    cpLabel.textContent = cpName(ci);
    applyCountryHighlight();
    glideToCountry(ci);
  }
  function clearCountry() {
    if (selCountry < 0) { hideCountryLabel(); return; }
    selCountry = -1;
    syncCpSel();
    applyCountryHighlight();
    hideCountryLabel();
  }
  function hideCountryLabel() {
    cpLabel.style.display = "none";
    leaderSvg.style.display = "none";
  }
  function applyCountryHighlight() {
    function set(rec, op, boost) {
      rec.op = op; rec.boost = boost;
      if (rec.sprite.material) rec.sprite.material.opacity = op;
    }
    heritageSprites.forEach(function (rec) {
      if (selCountry < 0 || !CDATA) { set(rec, 1, 1); return; }
      var mine = 0;
      rec.items.forEach(function (h) { if (CDATA.attrH[h.id] === selCountry) mine++; });
      if (!mine) set(rec, 0.16, 1);
      else if (mine === rec.items.length) set(rec, 1, 1.5);
      else if (mine / rec.items.length >= 0.5) set(rec, 1, 1.3);
      else set(rec, 0.55, 1.1);
    });
    ichSprites.forEach(function (rec) {
      if (selCountry < 0 || !CDATA) { set(rec, 1, 1); return; }
      if (CDATA.attrI[rec.pin.key] === selCountry) set(rec, 1, 1.5); else set(rec, 0.16, 1);
    });
    refreshPinScales();
    syncGroupBadges();
  }
  function glideToCountry(ci) {
    var c = CDATA.countries[ci];
    stopAnim();
    var base = untwistedQuat();
    var anchor = latLon(c.lat, c.lon, 1).normalize().applyQuaternion(base);
    var qAlign = new THREE.Quaternion().setFromUnitVectors(anchor, new THREE.Vector3(0, 0, 1));
    var q1 = qAlign.multiply(base);
    glideFrom = { q0: spinG.quaternion.clone(), q1: q1, d0: dist, d1: c.dist };
    twistNet = 0;
    var ang = glideFrom.q0.angleTo(q1);
    glideDur = Math.max(700, Math.min(1900, 600 + ang * 380));
    animT0 = performance.now();
    startAnim("glide");
  }
  function positionCountryLabel() {
    if (selCountry < 0 || !CDATA || !renderer) { hideCountryLabel(); return; }
    var c = CDATA.countries[selCountry];
    var v = latLon(c.lat, c.lon, 1.03).applyQuaternion(spinG.quaternion);
    var camDir = camera.position.clone().normalize();
    if (v.clone().normalize().dot(camDir) < 1.03 / dist) { hideCountryLabel(); return; }
    v.project(camera);
    if (v.z > 1) { hideCountryLabel(); return; }
    var r = wrap.getBoundingClientRect();
    var sx = (v.x * 0.5 + 0.5) * r.width, sy = (-v.y * 0.5 + 0.5) * r.height;
    var lx = Math.max(80, Math.min(r.width - 80, sx));
    var ly = Math.max(56, sy - 84);
    cpLabel.style.display = "block";
    cpLabel.style.left = lx + "px";
    cpLabel.style.top = ly + "px";
    leaderSvg.style.display = "block";
    leaderLine.setAttribute("x1", sx); leaderLine.setAttribute("y1", sy);
    leaderLine.setAttribute("x2", lx); leaderLine.setAttribute("y2", ly + 16);
    leaderDot.setAttribute("cx", sx); leaderDot.setAttribute("cy", sy);
  }
  cpBtn.addEventListener("click", function () { setCpPanel(!cpPanel.classList.contains("open")); });
  document.getElementById("globeCpX").addEventListener("click", function () { setCpPanel(false); clearCountry(); draw(); });
  cpSearchEl.addEventListener("input", function (e) { filterCountries(e.target.value); });
  /* TRAVEL-MERGE: ?globe=<cc> — open the globe and glide to that country
     (the travel card's "view on the globe" lands here, information visible). */
  (function () {
    var m = /[?&]globe=([A-Z]{2})/.exec(location.search || "");
    if (!m) return;
    var cc = m[1], tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (tries > 160) { clearInterval(iv); return; }
      openGlobe();
      if (!booted || !CDATA) return;
      var ci = -1, en = TRAVEL_CC_EN[cc];
      if (en) { for (var i = 0; i < CDATA.countries.length; i++) { if (CDATA.countries[i].names && CDATA.countries[i].names.en === en) { ci = i; break; } } }
      if (true) {
        if (ci >= 0) { clearInterval(iv); selectCountry(ci); }
        else if (window.TRAVEL_DATA) { clearInterval(iv); var tc = null; window.TRAVEL_DATA.countries.forEach(function (c) { if (c.cc === cc) tc = c; }); if (tc) glideToPoint(tc.lat, tc.lon, 2.2); }
        else loadTravelData();
      }
    }, 250);
  })();

  /* ---------- language follow ---------- */
  var langSel = document.getElementById("langSel");
  if (langSel) langSel.addEventListener("change", function () {
    applyTexts();
    if (cpBuilt) buildCountryPanel();
    if (selCountry >= 0 && CDATA) cpLabel.textContent = cpName(selCountry);
    if (previewRec) fillPreview(previewRec);
    if (selected) {
      if (selected.kind === "work") showWorkCard(selected); else if (selected.kind === "ich") showIchCard(selected); else if (selected.kind === "heritage") showHeritageCard(selected);
    }
    updateCount();
  });

  applyTexts();
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { boot(); io.disconnect(); } });
    }, { rootMargin: "200px" });
    io.observe(wrap);
  }
  window.addEventListener("resize", resize);
})();
