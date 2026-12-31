'use strict';
/* 人体の内側 — 全身解剖アトラス (full-body anatomy atlas)
 * Thousands of individually selectable structures from open anatomy data
 * (BodyParts3D 4.0, DBCLS, CC BY 4.0; Z-Anatomy, CC BY-SA 4.0).
 * Rendering: ONE merged mesh per system (a handful of draw calls for the
 * whole body). Each vertex carries a structure id (aSid) and a precomputed
 * explode offset (aOff). Picking is a GPU id pass, selection feedback is a
 * colour-attribute rewrite over the selected structure's vertex range. */
window.Body3DAtlas = (function () {
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  var L10 = function (ja, en, ko, es, fr, zh, zht, pt, de, it) {
    return { ja: ja, en: en, ko: ko, es: es, fr: fr, zh: zh, zht: zht, pt: pt, de: de, it: it };
  };
  var UI = {
    title: L10('全身解剖アトラス', 'Full-Body Anatomy Atlas', '전신 해부 아틀라스', 'Atlas anatómico de cuerpo entero', 'Atlas anatomique du corps entier', '全身解剖图谱', '全身解剖圖譜', 'Atlas anatómico de corpo inteiro', 'Ganzkörper-Anatomieatlas', 'Atlante anatomico del corpo intero'),
    docTitle: L10('全身解剖アトラス | お薬ガイド', 'Full-Body Anatomy Atlas | Medicine Guide', '전신 해부 아틀라스 | 의약품 가이드', 'Atlas anatómico | Guía de medicamentos', 'Atlas anatomique | Guide des médicaments', '全身解剖图谱 | 药品指南', '全身解剖圖譜 | 藥品指南', 'Atlas anatómico | Guia de medicamentos', 'Anatomieatlas | Medikamentenratgeber', 'Atlante anatomico | Guida ai farmaci'),
    lead: L10(
      '全身の構造を1つずつ選んで見られる解剖アトラスです。系統ごとに色分けされた数千の構造を、広げて（分解）、透かして、タップで選べます。名前と、どの大きな構造の一部かが分かります。',
      'An anatomy atlas where you can pick the body’s structures one by one. Thousands of structures, colour-coded by system, can be spread apart (exploded), faded, and tapped to select — showing each name and the larger structure it belongs to.',
      '전신의 구조를 하나씩 골라 볼 수 있는 해부 아틀라스입니다. 계통별로 색이 나뉜 수천 개의 구조를 펼치고(분해), 투명하게 하고, 탭해서 선택할 수 있습니다.',
      'Un atlas anatómico para elegir las estructuras del cuerpo una a una. Miles de estructuras, coloreadas por sistema, se pueden separar (explotar), atenuar y tocar para ver su nombre.',
      'Un atlas anatomique pour choisir les structures du corps une à une. Des milliers de structures, colorées par système, peuvent être écartées (éclatées), atténuées et touchées pour afficher leur nom.',
      '这是一部可以逐个选择全身结构的解剖图谱。数千个按系统着色的结构可以展开（分解）、淡化，并点按查看名称。',
      '這是一部可以逐個選擇全身結構的解剖圖譜。數千個按系統著色的結構可以展開（分解）、淡化，並點按查看名稱。',
      'Um atlas anatómico para escolher as estruturas do corpo uma a uma. Milhares de estruturas, coloridas por sistema, podem ser afastadas (explodidas), atenuadas e tocadas para ver o nome.',
      'Ein Anatomieatlas, in dem sich die Strukturen des Körpers einzeln auswählen lassen. Tausende nach Systemen gefärbte Strukturen lassen sich spreizen (explodieren), ausblenden und antippen.',
      'Un atlante anatomico per scegliere le strutture del corpo una a una. Migliaia di strutture, colorate per sistema, possono essere allargate (esplose), attenuate e toccate per mostrarne il nome.'),
    back: L10('← お薬ガイドに戻る', '← Back to the Medicine Guide', '← 의약품 가이드로 돌아가기', '← Volver a la Guía de medicamentos', '← Retour au Guide des médicaments', '← 返回药品指南', '← 返回藥品指南', '← Voltar ao Guia de medicamentos', '← Zurück zum Medikamentenratgeber', '← Torna alla Guida ai farmaci'),
    langLbl: L10('言語', 'Language', '언어', 'Idioma', 'Langue', '语言', '語言', 'Idioma', 'Sprache', 'Lingua'),
    viewSlices: L10('断層', 'Slices', '단층', 'Cortes', 'Coupes', '断层', '斷層', 'Cortes', 'Schnitte', 'Sezioni'),
    view3d: L10('3D', '3D', '3D', '3D', '3D', '3D', '3D', '3D', '3D', '3D'),
    viewCT: L10('実CT', 'Real CT', '실제 CT', 'TC real', 'Scanner réel', '真实CT', '真實CT', 'TC real', 'Echtes CT', 'TC reale'),
    viewAtlas: L10('全身アトラス', 'Full-body atlas', '전신 아틀라스', 'Atlas corporal', 'Atlas du corps', '全身图谱', '全身圖譜', 'Atlas corporal', 'Körperatlas', 'Atlante del corpo'),
    systems: L10('系統', 'Systems', '계통', 'Sistemas', 'Systèmes', '系统', '系統', 'Sistemas', 'Systeme', 'Sistemi'),
    dataset: L10('データ', 'Dataset', '데이터', 'Datos', 'Données', '数据', '資料', 'Dados', 'Datensatz', 'Dati'),
    fullscreen: L10('全画面', 'Fullscreen', '전체 화면', 'Pantalla completa', 'Plein écran', '全屏', '全螢幕', 'Tela cheia', 'Vollbild', 'Schermo intero'),
    close: L10('閉じる', 'Close', '닫기', 'Cerrar', 'Fermer', '关闭', '關閉', 'Fechar', 'Schließen', 'Chiudi'),
    reset: L10('視点をリセット', 'Reset view', '시점 초기화', 'Restablecer vista', 'Réinitialiser la vue', '重置视角', '重置視角', 'Redefinir vista', 'Ansicht zurücksetzen', 'Reimposta vista'),
    hint: L10('ドラッグで回転 ・ ピンチ／ホイールで拡大 ・ タップで選択 ・ ダブルタップで視点リセット', 'Drag to rotate · pinch or scroll to zoom · tap to select · double-tap resets the view', '드래그로 회전 · 핀치/휠로 확대 · 탭으로 선택 · 두 번 탭하면 시점 초기화', 'Arrastra para girar · pellizca o usa la rueda · toca para seleccionar · doble toque restablece', 'Glisser pour pivoter · pincer ou molette · toucher pour sélectionner · double toucher réinitialise', '拖动旋转 · 双指/滚轮缩放 · 点按选择 · 双击重置视角', '拖曳旋轉 · 雙指/滾輪縮放 · 點按選擇 · 雙擊重置視角', 'Arrastar para girar · pinça ou roda · tocar para selecionar · toque duplo redefine', 'Ziehen zum Drehen · Kneifen oder Mausrad · Tippen zum Auswählen · Doppeltippen setzt zurück', 'Trascina per ruotare · pizzica o usa la rotella · tocca per selezionare · doppio tocco reimposta'),
    loading: L10('3Dデータを読み込み中…', 'Loading 3D data…', '3D 데이터를 불러오는 중…', 'Cargando datos 3D…', 'Chargement des données 3D…', '正在加载3D数据…', '正在載入3D資料…', 'Carregando dados 3D…', '3D-Daten werden geladen…', 'Caricamento dei dati 3D…'),
    errLoad: L10('3Dデータの読み込みに失敗しました。通信環境を確認して、ページを再読み込みしてください。', 'Failed to load the 3D data. Please check your connection and reload the page.', '3D 데이터를 불러오지 못했습니다. 연결을 확인하고 페이지를 새로고침해 주세요.', 'No se pudieron cargar los datos 3D. Comprueba tu conexión y recarga la página.', 'Échec du chargement des données 3D. Vérifiez votre connexion et rechargez la page.', '3D数据加载失败。请检查网络连接并重新加载页面。', '3D資料載入失敗。請檢查網路連線並重新載入頁面。', 'Falha ao carregar os dados 3D. Verifique a sua ligação e recarregue a página.', 'Die 3D-Daten konnten nicht geladen werden. Bitte Verbindung prüfen und die Seite neu laden.', 'Impossibile caricare i dati 3D. Controlla la connessione e ricarica la pagina.'),
    pickPrompt: L10('構造をタップすると名前を表示します。下の検索からも選べます。系統チップで表示を切り替え、分解スライダーで構造を広げられます。', 'Tap a structure to see its name. You can also search below. Use the system chips to toggle layers and the explode slider to spread structures apart.', '구조를 탭하면 이름이 표시됩니다. 아래 검색에서도 선택할 수 있습니다. 계통 칩으로 층을 켜고 끄고, 분해 슬라이더로 구조를 펼칠 수 있습니다.', 'Toca una estructura para ver su nombre. También puedes buscar abajo. Usa los chips de sistema y el control de explosión para separar las estructuras.', 'Touchez une structure pour voir son nom. Vous pouvez aussi chercher ci-dessous. Les puces de système et le curseur d’éclatement séparent les structures.', '点按结构可查看其名称。也可以在下方搜索。用系统芯片切换图层，用分解滑块把结构展开。', '點按結構可查看其名稱。也可以在下方搜尋。用系統芯片切換圖層，用分解滑塊把結構展開。', 'Toque numa estrutura para ver o nome. Também pode pesquisar abaixo. Use os chips de sistema e o controle de explosão para afastar as estruturas.', 'Tippen Sie auf eine Struktur, um ihren Namen zu sehen. Auch die Suche unten funktioniert. Systemchips schalten Ebenen, der Explosionsregler spreizt die Strukturen.', 'Tocca una struttura per vederne il nome. Puoi anche cercare qui sotto. I chip di sistema attivano gli strati e il cursore di esplosione allarga le strutture.'),
    searchLbl: L10('構造を検索', 'Search structures', '구조 검색', 'Buscar estructuras', 'Rechercher une structure', '搜索结构', '搜尋結構', 'Pesquisar estruturas', 'Strukturen suchen', 'Cerca strutture'),
    searchPh: L10('名前（日本語・英語）や ID で検索', 'Search by name (Japanese / English) or ID', '이름(일본어·영어)이나 ID로 검색', 'Buscar por nombre o ID', 'Rechercher par nom ou ID', '按名称（日语·英语）或 ID 搜索', '按名稱（日語·英語）或 ID 搜尋', 'Pesquisar por nome ou ID', 'Nach Name oder ID suchen', 'Cerca per nome o ID'),
    noResults: L10('見つかりませんでした', 'No structures found', '찾을 수 없습니다', 'Sin resultados', 'Aucun résultat', '未找到', '未找到', 'Sem resultados', 'Keine Treffer', 'Nessun risultato'),
    explode: L10('分解', 'Explode', '분해', 'Explotar', 'Éclater', '分解', '分解', 'Explodir', 'Explodieren', 'Esplodi'),
    opacity: L10('透明度', 'Opacity', '투명도', 'Opacidad', 'Opacité', '透明度', '透明度', 'Opacidade', 'Deckkraft', 'Opacità'),
    solo: L10('これだけ表示', 'Show only this', '이것만 보기', 'Mostrar solo esto', 'Afficher uniquement ceci', '仅显示此项', '僅顯示此項', 'Mostrar só isto', 'Nur dieses anzeigen', 'Mostra solo questo'),
    ghost: L10('周りを薄く', 'Fade the rest', '주변을 옅게', 'Atenuar el resto', 'Rendre le reste translucide', '其余变淡', '其餘變淡', 'Esbater o resto', 'Den Rest ausblenden', 'Rendi il resto tenue'),
    clearSel: L10('選択を解除', 'Clear selection', '선택 해제', 'Quitar selección', 'Effacer la sélection', '取消选择', '取消選擇', 'Limpar seleção', 'Auswahl aufheben', 'Annulla selezione'),
    more: L10('詳しく見る', 'More details', '자세히 보기', 'Más detalles', 'Plus de détails', '详细', '詳細', 'Mais detalhes', 'Mehr Details', 'Più dettagli'),
    less: L10('たたむ', 'Show less', '접기', 'Mostrar menos', 'Réduire', '收起', '收起', 'Mostrar menos', 'Weniger anzeigen', 'Mostra meno'),
    secMech: L10('はたらきの仕組み', 'How it works', '작동 원리', 'Cómo funciona', 'Comment ça fonctionne', '工作原理', '工作原理', 'Como funciona', 'So funktioniert es', 'Come funziona'),
    secSlice: L10('断層での見え方', 'In the slice atlas', '단층에서의 모습', 'En el atlas de cortes', 'Dans l’atlas des coupes', '在断层图谱中', '在斷層圖譜中', 'No atlas de cortes', 'Im Schnittatlas', 'Nell’atlante delle sezioni'),
    secAround: L10('周りの部位', 'Neighbouring structures', '주변 부위', 'Estructuras vecinas', 'Structures voisines', '周围部位', '周圍部位', 'Estruturas vizinhas', 'Benachbarte Strukturen', 'Strutture vicine'),
    secView: L10('視点', 'Perspective', '시점', 'Perspectiva', 'Perspective', '视角', '視角', 'Perspetiva', 'Perspektive', 'Prospettiva'),
    secCond: L10('関連する不調', 'Related conditions', '관련 증상', 'Problemas relacionados', 'Troubles associés', '相关不适', '相關不適', 'Problemas relacionados', 'Verwandte Beschwerden', 'Disturbi correlati'),
    lblSize: L10('大きさ', 'Size', '크기', 'Tamaño', 'Taille', '大小', '大小', 'Tamanho', 'Größe', 'Dimensione'),
    lblWeight: L10('重さ', 'Weight', '무게', 'Peso', 'Poids', '重量', '重量', 'Peso', 'Gewicht', 'Peso'),
    lblPlace: L10('場所', 'Location', '위치', 'Ubicación', 'Emplacement', '位置', '位置', 'Localização', 'Lage', 'Posizione'),
    inCT: L10('実CTで見る', 'View in the real CT', '실제 CT에서 보기', 'Ver en la TC real', 'Voir dans le scanner réel', '在真实CT中查看', '在真實CT中查看', 'Ver na TC real', 'Im echten CT ansehen', 'Vedi nella TC reale'),
    descSys: L10('{s}に属する構造です。', 'A structure of the {s}.', '{s}에 속하는 구조입니다.', 'Una estructura del {s}.', 'Une structure du {s}.', '属于{s}的结构。', '屬於{s}的結構。', 'Uma estrutura do {s}.', 'Eine Struktur des {s}.', 'Una struttura del {s}.'),
    placeLayers: L10('断層の層 {a}〜{b}', 'Slice layers {a}–{b}', '단층 {a}~{b}층', 'Capas {a}–{b}', 'Couches {a} à {b}', '断层第{a}～{b}层', '斷層第{a}～{b}層', 'Camadas {a}–{b}', 'Schnitte {a}–{b}', 'Strati {a}–{b}'),
    sliceLineAtlas: L10('実CTの断層アトラスでは、頭頂から深さ {d1}〜{d2} cm（層 {a}〜{b}／全28層）に現れます。', 'In the real-CT slice atlas it appears at a depth of {d1}–{d2} cm from the top of the head (layers {a}–{b} of 28).', '실제 CT 단층 아틀라스에서는 정수리에서 깊이 {d1}~{d2}cm({a}~{b}층/총 28층)에 나타납니다.', 'En el atlas de cortes de la TC real aparece a una profundidad de {d1}–{d2} cm desde la parte superior de la cabeza (capas {a}–{b} de 28).', 'Dans l’atlas des coupes du scanner réel, il apparaît à une profondeur de {d1} à {d2} cm depuis le sommet de la tête (couches {a} à {b} sur 28).', '在真实CT断层图谱中，它出现在距头顶深度{d1}～{d2}厘米处（第{a}～{b}层／共28层）。', '在真實CT斷層圖譜中，它出現在距頭頂深度{d1}～{d2}厘米處（第{a}～{b}層／共28層）。', 'No atlas de cortes da TC real aparece a uma profundidade de {d1}–{d2} cm do topo da cabeça (camadas {a}–{b} de 28).', 'Im Schnittatlas des echten CT erscheint es in einer Tiefe von {d1}–{d2} cm ab dem Scheitel (Schichten {a}–{b} von 28).', 'Nell’atlante delle sezioni della TC reale compare a una profondità di {d1}–{d2} cm dalla sommità della testa (strati {a}–{b} su 28).'),
    partOf: L10('{p}の一部です。', 'Part of the {p}.', '{p}의 일부입니다.', 'Forma parte de: {p}.', 'Fait partie de : {p}.', '是{p}的一部分。', '是{p}的一部分。', 'Faz parte de: {p}.', 'Teil von: {p}.', 'Fa parte di: {p}.'),
    descSys: L10('{s}に属する構造です。', 'A structure of the {s}.', '{s}에 속하는 구조입니다.', 'Una estructura del {s}.', 'Une structure du {s}.', '属于{s}的结构。', '屬於{s}的結構。', 'Uma estrutura do {s}.', 'Eine Struktur des {s}.', 'Una struttura del {s}.'),
    srcPre: L10('出典：', 'Source: ', '출처: ', 'Fuente: ', 'Source : ', '来源：', '來源：', 'Fonte: ', 'Quelle: ', 'Fonte: '),
    countLine: L10('選択できる構造 {n} 件', '{n} selectable structures', '선택 가능한 구조 {n}개', '{n} estructuras seleccionables', '{n} structures sélectionnables', '可选择的结构 {n} 个', '可選擇的結構 {n} 個', '{n} estruturas selecionáveis', '{n} auswählbare Strukturen', '{n} strutture selezionabili'),
    srcNames: { bp3d: 'BodyParts3D 4.0 (DBCLS)', zanatomy: 'Z-Anatomy', totalseg: 'TotalSegmentator', hra: 'HuBMAP HRA', modeled: 'Ratio model' }
  };

  function storedLang() {
    var v = null;
    try { v = localStorage.getItem('studio-lang'); } catch (e) {}
    return LANGS.indexOf(v) >= 0 ? v : 'ja';
  }
  var LANG = storedLang();
  function pick(o) { if (!o) return ''; return o[LANG] || o.en || o.ja || ''; }
  function structName(e) {
    if (!e) return '';
    if (LANG === 'ja') return e.ja || e.en || '';
    return e.en || e.ja || '';
  }
  function structSubName(e) {
    if (!e) return '';
    var main = structName(e);
    var other = (LANG === 'ja') ? e.en : e.ja;
    return (other && other !== main) ? other : '';
  }
  function parentName(e) {
    if (!e || !e.parent) return '';
    if (LANG === 'ja') return e.parentJa || e.parent || '';
    return e.parent || '';
  }

  function b64ToBytes(b64) {
    var bin = atob(b64), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function octDecode(x, z) {
    var y = 1 - Math.abs(x) - Math.abs(z);
    if (y < 0) {
      var ox = x;
      x = (1 - Math.abs(z)) * (ox < 0 ? -1 : 1);
      z = (1 - Math.abs(ox)) * (z < 0 ? -1 : 1);
    }
    var l = Math.sqrt(x * x + y * y + z * z) || 1;
    return [x / l, y / l, z / l];
  }
  function hexRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function structColor(sysColor, sid) {
    var c = hexRgb(sysColor);
    var h = (sid * 2654435761) % 997;
    var f = 0.88 + (h % 25) / 100;         // 0.88..1.12 lightness jitter
    var warm = ((h >> 4) % 9 - 4) * 0.012; // slight per-structure hue warmth
    return [
      Math.min(1, Math.max(0, c[0] * f + warm)),
      Math.min(1, Math.max(0, c[1] * f)),
      Math.min(1, Math.max(0, c[2] * f - warm))
    ];
  }
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var sc = document.createElement('script');
      sc.src = src; sc.onload = resolve; sc.onerror = reject;
      document.head.appendChild(sc);
    });
  }
  function makeEnvTexture() {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#2c383e'); g.addColorStop(0.45, '#11181c');
    g.addColorStop(0.62, '#0a0e10'); g.addColorStop(1, '#04060a');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    try { x.filter = 'blur(14px)'; } catch (e) {}
    x.fillStyle = 'rgba(255,243,222,0.98)';
    x.fillRect(120, 40, 330, 150);
    x.fillStyle = 'rgba(255,243,222,0.35)';
    x.fillRect(96, 22, 380, 186);
    x.fillStyle = 'rgba(196,216,255,0.85)';
    x.fillRect(790, 60, 64, 260);
    x.fillStyle = 'rgba(196,216,255,0.30)';
    x.fillRect(778, 44, 88, 292);
    x.fillStyle = 'rgba(230,236,238,0.35)';
    x.fillRect(430, 300, 220, 60);
    x.fillStyle = 'rgba(120,100,84,0.25)';
    x.fillRect(0, 430, 1024, 82);
    try { x.filter = 'none'; } catch (e) {}
    var tex = new THREE.Texture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.needsUpdate = true;
    return tex;
  }

  var DATASETS = [
    { id: 'bp3d', metaGlobal: 'BODY3D_ATLAS_META', geoGlobal: 'BODY3D_ATLAS_GEO', base: 'https://christopher-studio-assets.pages.dev/medicine-guide/body3d-assets/body3d-atlas' },
    { id: 'zanatomy', metaGlobal: 'BODY3D_ZA_META', geoGlobal: 'BODY3D_ZA_GEO', base: 'https://christopher-studio-assets.pages.dev/medicine-guide/body3d-assets/body3d-zanatomy' }
  ];

  function boot() {
    var app = document.getElementById('app');
    if (!window.THREE) {
      app.innerHTML = '<p class="b3-err">' + pick(UI.errLoad) + '</p>';
      return;
    }

    /* ---------- DOM ---------- */
    app.innerHTML =
      '<div class="b3-switch" role="navigation">' +
      '<a href="atlas.html">' + pick(UI.viewSlices) + '</a>' +
      '<a href="body3d.html" class="on" aria-current="page">' + pick(UI.view3d) + '</a></div>' +
      '<div class="b3-subswitch" role="navigation">' +
      '<a href="body3d.html">' + pick(UI.viewCT) + '</a>' +
      '<a href="body3d-atlas.html" class="on" aria-current="page">' + pick(UI.viewAtlas) + '</a></div>' +
      '<div class="b3-dsrow" id="b3dsrow" style="display:none"><span class="b3-syslbl" id="b3dslbl">' + pick(UI.dataset) + '</span><span id="b3ds"></span></div>' +
      '<div id="b3stage" class="b3-stage">' +
      '<div id="b3load" class="b3-load">' + pick(UI.loading) + '</div>' +
      '<div class="b3-tools">' +
      '<button type="button" id="b3reset" class="b3-tool">' + pick(UI.reset) + '</button>' +
      '<button type="button" id="b3fs" class="b3-tool">' + pick(UI.fullscreen) + '</button>' +
      '<button type="button" id="b3fsclose" class="b3-tool b3-fsonly">' + pick(UI.close) + '</button>' +
      '</div>' +
      '<div id="b3hint" class="b3-hint">' + pick(UI.hint) + '</div>' +
      '</div>' +
      '<div class="b3-sysrow"><span class="b3-syslbl" id="b3syslbl">' + pick(UI.systems) + '</span><span id="b3chips"></span>' +
      '<span class="b3-count" id="b3count"></span></div>' +
      '<div class="b3-ctlrow">' +
      '<label class="b3-ctl"><span>' + pick(UI.explode) + '</span>' +
      '<input type="range" id="b3explode" min="0" max="100" value="0"></label>' +
      '<label class="b3-ctl"><span id="b3opalbl">' + pick(UI.opacity) + '</span>' +
      '<input type="range" id="b3opa" min="5" max="100" value="100"></label>' +
      '</div>' +
      '<div id="b3picked" class="b3-picked"></div>' +
      '<div class="b3-selrow"><label class="b3-sellbl" for="b3q">' + pick(UI.searchLbl) + '</label>' +
      '<input id="b3q" class="b3-sel" type="search" placeholder="' + pick(UI.searchPh) + '" autocomplete="off"></div>' +
      '<div id="b3results" class="b3-results"></div>';
    var stageEl = document.getElementById('b3stage');
    var loadEl = document.getElementById('b3load');
    var chipsEl = document.getElementById('b3chips');
    var countEl = document.getElementById('b3count');
    var pickedEl = document.getElementById('b3picked');
    var qEl = document.getElementById('b3q');
    var resEl = document.getElementById('b3results');
    var explodeEl = document.getElementById('b3explode');
    var opaEl = document.getElementById('b3opa');
    var opaLbl = document.getElementById('b3opalbl');

    /* ---------- three setup ---------- */
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    stageEl.insertBefore(renderer.domElement, stageEl.firstChild);
    var canvas = renderer.domElement;
    canvas.className = 'b3-canvas';
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, 1, 1, 12000);
    var envTex = makeEnvTexture();
    scene.add(new THREE.HemisphereLight(0xdfeaf2, 0x1a1210, 0.55));
    var key = new THREE.DirectionalLight(0xfff1da, 0.95);
    key.position.set(-600, 900, 1100); scene.add(key);
    var rim = new THREE.DirectionalLight(0xa9c6ff, 0.5);
    rim.position.set(700, 300, -1000); scene.add(rim);
    var fill = new THREE.DirectionalLight(0xffffff, 0.22);
    fill.position.set(150, -600, 600); scene.add(fill);

    var idMat = new THREE.ShaderMaterial({
      uniforms: { uExplode: { value: 0 } },
      vertexShader: [
        'attribute float aSid;',
        'attribute vec3 aOff;',
        'uniform float uExplode;',
        'varying float vSid;',
        'void main() {',
        '  vSid = aSid;',
        '  vec3 p = position + aOff * uExplode;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying float vSid;',
        'void main() {',
        '  float id = vSid + 1.0;',
        '  float r = mod(id, 256.0);',
        '  float g = mod(floor(id / 256.0), 256.0);',
        '  float b = floor(id / 65536.0);',
        '  gl_FragColor = vec4(r / 255.0, g / 255.0, b / 255.0, 1.0);',
        '}'
      ].join('\n'),
      side: THREE.DoubleSide
    });
    var pickRT = null, pickBuf = new Uint8Array(4);

    /* ---------- dataset state ---------- */
    var DS = null;              // active dataset descriptor
    var meta = null;            // active meta
    var sysById = {};
    var meshes = {};            // sysid -> THREE.Mesh (merged)
    var baseColors = {};        // sysid -> Float32Array (RGBA per vertex)
    var sysVisible = {};
    var sysOpacity = {};        // sysid -> 0..1 (material-level via colour alpha base)
    var bySid = [];             // sid -> {key, e}
    var selected = null, soloKey = null, ghost = false;
    var explode = 0;
    var bodyBB = null, home = null;
    var cam = null;

    function sysRough(sysid) {
      return { skin: 0.55, bone: 0.5, muscle: 0.42, organ: 0.38, vessel: 0.35, nerve: 0.45, lymph: 0.4 }[sysid] || 0.45;
    }
    function sysCc(sysid) {
      return { skin: 0.25, bone: 0.15, muscle: 0.5, organ: 0.55, vessel: 0.5, nerve: 0.3, lymph: 0.4 }[sysid] || 0.4;
    }

    function buildGeometry(sysid, packed) {
      var pb = b64ToBytes(packed.p);
      var pq = new Uint16Array(pb.buffer, pb.byteOffset, pb.byteLength / 2);
      var pos = new Float32Array(packed.nv * 3);
      var o = packed.o, s = packed.s;
      for (var i = 0; i < packed.nv; i++) {
        pos[i * 3] = o[0] + pq[i * 3] * s;
        pos[i * 3 + 1] = o[1] + pq[i * 3 + 1] * s;
        pos[i * 3 + 2] = o[2] + pq[i * 3 + 2] * s;
      }
      var nb = b64ToBytes(packed.n);
      var nrm = new Float32Array(packed.nv * 3);
      for (var j = 0; j < packed.nv; j++) {
        var d = octDecode(nb[j * 2] / 127 - 1, nb[j * 2 + 1] / 127 - 1);
        nrm[j * 3] = d[0]; nrm[j * 3 + 1] = d[1]; nrm[j * 3 + 2] = d[2];
      }
      var sb = b64ToBytes(packed.sid);
      var sidU = new Uint16Array(sb.buffer, sb.byteOffset, sb.byteLength / 2);
      var sidF = new Float32Array(packed.nv);
      for (var k = 0; k < packed.nv; k++) sidF[k] = sidU[k];
      var ob = b64ToBytes(packed.off);
      var offI = new Int8Array(ob.buffer, ob.byteOffset, ob.byteLength);
      var offF = new Float32Array(packed.nv * 3);
      for (var m = 0; m < packed.nv * 3; m++) offF[m] = offI[m] * 4.0;
      var ib = b64ToBytes(packed.i);
      var idx = packed.i32
        ? new Uint32Array(ib.buffer, ib.byteOffset, ib.byteLength / 4)
        : new Uint16Array(ib.buffer, ib.byteOffset, ib.byteLength / 2);
      var col = new Float32Array(packed.nv * 4);
      var sysCol = sysById[sysid].color;
      Object.keys(meta.structures).forEach(function (key2) {
        var e = meta.structures[key2];
        if (e.sys !== sysid) return;
        var c = structColor(sysCol, e.sid);
        for (var v = e.r[0]; v < e.r[0] + e.r[1]; v++) {
          col[v * 4] = c[0]; col[v * 4 + 1] = c[1]; col[v * 4 + 2] = c[2]; col[v * 4 + 3] = 1;
        }
      });
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 4));
      g.setAttribute('aSid', new THREE.BufferAttribute(sidF, 1));
      g.setAttribute('aOff', new THREE.BufferAttribute(offF, 3));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      baseColors[sysid] = new Float32Array(col);
      return g;
    }

    function materialFor(sysid) {
      var mat = new THREE.MeshPhysicalMaterial({
        vertexColors: true, roughness: sysRough(sysid), metalness: 0.0,
        clearcoat: sysCc(sysid), clearcoatRoughness: 0.38,
        envMap: envTex, envMapIntensity: 0.6,
        side: sysid === 'skin' ? THREE.DoubleSide : THREE.FrontSide
      });
      mat.onBeforeCompile = function (sh) {
        sh.uniforms.uExplode = idMat.uniforms.uExplode;
        sh.vertexShader = 'attribute float aSid;\nattribute vec3 aOff;\nuniform float uExplode;\n' +
          sh.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\ntransformed += aOff * uExplode;');
        mat.userData.shader = sh;
      };
      return mat;
    }

    function clearScene() {
      Object.keys(meshes).forEach(function (sid2) {
        scene.remove(meshes[sid2]);
        meshes[sid2].geometry.dispose();
        meshes[sid2].material.dispose();
      });
      meshes = {}; baseColors = {}; bySid = [];
      selected = null; soloKey = null; ghost = false;
    }

    function loadDataset(ds, wantStruct) {
      clearScene();
      DS = ds;
      loadEl.style.display = 'flex';
      loadEl.textContent = pick(UI.loading);
      loadScript(ds.base + '-meta.js').then(function () {
        meta = window[ds.metaGlobal];
        if (!meta) throw new Error('no meta');
        sysById = {};
        meta.systems.forEach(function (s2) {
          sysById[s2.id] = s2;
          sysVisible[s2.id] = true;
          sysOpacity[s2.id] = s2.id === 'skin' ? 0.3 : 1;
        });
        bySid = [];
        Object.keys(meta.structures).forEach(function (k) {
          bySid[meta.structures[k].sid] = { key: k, e: meta.structures[k] };
        });
        bodyBB = meta.body.bb;
        var cy = (bodyBB[0][1] + bodyBB[1][1]) / 2;
        home = {
          target: new THREE.Vector3((bodyBB[0][0] + bodyBB[1][0]) / 2, cy, (bodyBB[0][2] + bodyBB[1][2]) / 2),
          radius: (bodyBB[1][1] - bodyBB[0][1]) * 1.72, theta: 0, phi: 1.42
        };
        cam = { target: home.target.clone(), radius: home.radius, theta: home.theta, phi: home.phi };
        buildChips(); buildDsRow(); renderPicked(); renderStatics();
        countEl.textContent = pick(UI.countLine).replace('{n}', meta.total.toLocaleString());
        var queue = meta.systems.map(function (s2) { return s2.id; });
        // skin last: it is the occluding layer
        queue.sort(function (a, b) { return (a === 'skin' ? 1 : 0) - (b === 'skin' ? 1 : 0); });
        var idx = 0;
        function next() {
          if (idx >= queue.length) {
            loadEl.style.display = 'none';
            applySelectionFx();
            if (wantStruct && meta.structures[wantStruct]) select(wantStruct, true);
            requestRender();
            return;
          }
          var sysid = queue[idx++];
          loadEl.textContent = pick(UI.loading) + ' ' + pickName(sysById[sysid].names);
          var nparts = (meta.parts && meta.parts[sysid]) || 1;
          var chain = Promise.resolve();
          for (var pi = 0; pi < nparts; pi++) {
            (function (p) {
              chain = chain.then(function () {
                return loadScript(ds.base + '-data-' + sysid + '-p' + p + '.js');
              });
            })(pi);
          }
          chain.then(function () {
            var data = window[ds.geoGlobal] && window[ds.geoGlobal][sysid];
            if (data) {
              var mesh = new THREE.Mesh(buildGeometry(sysid, data), materialFor(sysid));
              mesh.userData.sys = sysid;
              if (sysid === 'skin') { mesh.renderOrder = 10; }
              meshes[sysid] = mesh;
              scene.add(mesh);
              applySysOpacity(sysid);
            }
            resize();
            next();
          }).catch(function () { loadEl.textContent = pick(UI.errLoad); });
        }
        next();
      }).catch(function () {
        loadEl.textContent = pick(UI.errLoad);
      });
    }

    function pickName(o) { return o[LANG] || o.en || o.ja || ''; }

    /* ---------- colour fx ---------- */
    function writeRange(sysid, e, r, g, b, a) {
      var mesh = meshes[sysid];
      if (!mesh) return;
      var col = mesh.geometry.getAttribute('color');
      for (var v = e.r[0]; v < e.r[0] + e.r[1]; v++) {
        col.array[v * 4] = r; col.array[v * 4 + 1] = g; col.array[v * 4 + 2] = b; col.array[v * 4 + 3] = a;
      }
      col.needsUpdate = true;
    }
    function resetColors(sysid) {
      var mesh = meshes[sysid];
      if (!mesh) return;
      var col = mesh.geometry.getAttribute('color');
      col.array.set(baseColors[sysid]);
      var baseA = sysOpacity[sysid];
      if (baseA < 1) {
        for (var v = 0; v < col.count; v++) col.array[v * 4 + 3] = baseA;
      }
      col.needsUpdate = true;
    }
    function applySysOpacity(sysid) {
      var mesh = meshes[sysid];
      if (!mesh) return;
      var a = sysOpacity[sysid];
      mesh.material.transparent = a < 1 || !!soloKey;
      mesh.material.depthWrite = !(a < 1);
      mesh.material.needsUpdate = true;
      resetColors(sysid);
      applySelectionFx(false);
    }
    function applySelectionFx(rerender) {
      if (!meta) return;
      Object.keys(meshes).forEach(function (sysid) {
        var mesh = meshes[sysid];
        mesh.visible = sysVisible[sysid] && true;
        // reset to base first (cheap enough at tap-time)
        var col = mesh.geometry.getAttribute('color');
        col.array.set(baseColors[sysid]);
        var baseA = sysOpacity[sysid];
        if (baseA < 1) for (var v = 0; v < col.count; v++) col.array[v * 4 + 3] = baseA;
        col.needsUpdate = true;
        mesh.material.transparent = baseA < 1 || !!soloKey;
        mesh.material.depthWrite = !(baseA < 1 || soloKey);
      });
      if (selected) {
        var e = meta.structures[selected];
        if (e && meshes[e.sys]) {
          var bc = structColor(sysById[e.sys].color, e.sid);
          writeRange(e.sys, e,
            Math.min(1, bc[0] * 0.45 + 1.0 * 0.55 + 0.25),
            Math.min(1, bc[1] * 0.45 + 0.82 * 0.55 + 0.18),
            Math.min(1, bc[2] * 0.45 + 0.25 * 0.55 + 0.05), 1);
          if (ghost || soloKey) {
            Object.keys(meshes).forEach(function (sysid) {
              var col = meshes[sysid].geometry.getAttribute('color');
              var list = bySid.filter(function (x) { return x && x.e.sys === sysid; });
              list.forEach(function (x) {
                if (x.key === selected) return;
                if (soloKey) {
                  writeRange(sysid, x.e, 0, 0, 0, 0);
                } else {
                  var c = structColor(sysById[sysid].color, x.e.sid);
                  writeRange(sysid, x.e, c[0] * 0.16, c[1] * 0.16, c[2] * 0.16,
                    Math.min(sysOpacity[sysid], 0.35));
                }
              });
              col.needsUpdate = true;
            });
          }
        }
      }
      if (rerender !== false) requestRender();
    }

    /* ---------- camera ---------- */
    var camAnim = null;
    function applyCam() {
      if (!cam) return;
      var sp = Math.sin(cam.phi), x = cam.radius * sp * Math.sin(cam.theta);
      var y = cam.radius * Math.cos(cam.phi), z = cam.radius * sp * Math.cos(cam.theta);
      camera.position.set(cam.target.x + x, cam.target.y + y, cam.target.z + z);
      camera.lookAt(cam.target);
    }
    function resize() {
      var w = stageEl.clientWidth, h = stageEl.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      requestRender();
    }
    function animateCam(target, radius, theta, phi) {
      lastInteract = performance.now();
      camAnim = {
        t0: performance.now(), dur: 620,
        from: { target: cam.target.clone(), radius: cam.radius, theta: cam.theta, phi: cam.phi },
        to: { target: target, radius: radius, theta: theta, phi: phi }
      };
      startLoop();
    }
    function frameStructure(k) {
      var e = meta.structures[k];
      var c = e.c, bb = e.bb;
      var extent = Math.max(bb[1][0] - bb[0][0], bb[1][1] - bb[0][1], bb[1][2] - bb[0][2], 12);
      animateCam(new THREE.Vector3(c[0], c[1], c[2]),
        Math.min(Math.max(extent * 2.6, 60), home.radius), cam.theta, cam.phi);
    }

    /* ---------- selection ---------- */
    function select(k, frame) {
      selected = k;
      panelOpen = false;
      if (!k) { soloKey = null; ghost = false; }
      if (k && frame) ghost = true;
      if (k && !sysVisible[meta.structures[k].sys]) {
        sysVisible[meta.structures[k].sys] = true;
        buildChips();
      }
      applySelectionFx();
      renderPicked();
      if (k && frame) frameStructure(k);
    }
    var PANEL = window.BODY3D_PANEL || { deep: {}, ct: {}, atlas: {}, slice: {} };
    var panelOpen = false;
    function fmtCm(v) { return String(Math.round(v * 10) / 10); }
    function sizeStrA(bb) {
      if (!bb) return '';
      return fmtCm((bb[1][0] - bb[0][0]) / 10) + ' × ' + fmtCm((bb[1][1] - bb[0][1]) / 10) +
        ' × ' + fmtCm((bb[1][2] - bb[0][2]) / 10) + ' cm';
    }
    function aroundAtlas(k) {
      var e = meta.structures[k];
      var out = [];
      var ck = PANEL.atlas[k];
      if (ck) {
        Object.keys(PANEL.atlas).forEach(function (f) {
          if (f !== k && PANEL.atlas[f] === ck && meta.structures[f]) out.push(f);
        });
      }
      if (e.parentFma) {
        Object.keys(meta.structures).forEach(function (f) {
          var s2 = meta.structures[f];
          if (f !== k && s2.parentFma === e.parentFma && out.indexOf(f) < 0) out.push(f);
        });
        Object.keys(meta.structures).forEach(function (f) {
          if (meta.structures[f].fma === e.parentFma && out.indexOf(f) < 0) out.unshift(f);
        });
      }
      return out.slice(0, 6);
    }
    function ctIdFor(ck) {
      var found = null;
      Object.keys(PANEL.ct).forEach(function (id) { if (!found && PANEL.ct[id] === ck) found = id; });
      return found;
    }
    function renderPicked() {
      if (!selected || !meta.structures[selected]) {
        pickedEl.innerHTML = '<p class="b3-prompt">' + pick(UI.pickPrompt) + '</p>';
        return;
      }
      var e = meta.structures[selected];
      var sys = sysById[e.sys];
      var sub = structSubName(e);
      var desc = '';
      if (e.def) desc = e.def;
      else if (e.parent) desc = pick(UI.partOf).replace('{p}', parentName(e));
      else desc = pick(UI.descSys).replace('{s}', pickName(sys.names));
      var srcName = UI.srcNames[e.src] || e.src || '';
      var ck = PANEL.atlas[selected];
      var deep = ck ? PANEL.deep[ck] : null;
      var one = deep ? pick(deep.one) : desc;
      var stats = '';
      var sz = sizeStrA(e.bb);
      if (sz) stats += '<span><b>' + pick(UI.lblSize) + '</b> ' + sz + '</span>';
      if (deep && deep.weight) stats += '<span><b>' + pick(UI.lblWeight) + '</b> ' + deep.weight + '</span>';
      var place = parentName(e) || pickName(sys.names);
      if (place) stats += '<span><b>' + pick(UI.lblPlace) + '</b> ' + escapeHtml(place) + '</span>';
      var deepHtml = '';
      if (deep) {
        var sl = PANEL.slice[ck];
        var ctid = sl ? ctIdFor(ck) : null;
        var around = aroundAtlas(selected);
        deepHtml =
          '<div class="b3-psec">' + pick(UI.secMech) + '</div><p>' + pick(deep.mech) + '</p>' +
          (sl ? '<div class="b3-psec">' + pick(UI.secSlice) + '</div><p>' + pick(UI.sliceLineAtlas)
            .replace('{d1}', sl.depthMin.toFixed(1)).replace('{d2}', sl.depthMax.toFixed(1))
            .replace('{a}', sl.layerMin).replace('{b}', sl.layerMax) + '</p>' +
            (ctid ? '<div class="b3-pbtns"><a class="b3-btn" href="body3d.html?s=' + encodeURIComponent(ctid) + '">' + pick(UI.inCT) + '</a></div>' : '') : '') +
          (around.length ? '<div class="b3-psec">' + pick(UI.secAround) + '</div><div class="b3-pchips">' +
            around.map(function (f) {
              return '<button type="button" class="b3-pchip" data-k="' + f + '">' + escapeHtml(structName(meta.structures[f])) + '</button>';
            }).join('') + '</div>' : '') +
          '<div class="b3-psec">' + pick(UI.secView) + '</div><p>' + pick(deep.view) + '</p>' +
          ((deep.cond && deep.cond.length) ? '<div class="b3-psec">' + pick(UI.secCond) + '</div><div class="b3-pcond">' +
            deep.cond.map(function (cd) {
              return '<a href="index.html?region=' + deep.region + '">' + pick(cd) + '</a>';
            }).join('') + '</div>' : '');
      }
      pickedEl.innerHTML =
        '<button type="button" class="b3-pclose" id="b3clear">' + pick(UI.close) + '</button>' +
        '<div class="b3-pname">' + escapeHtml(structName(e)) + '</div>' +
        (sub ? '<div class="b3-psub">' + escapeHtml(sub) + '</div>' : '') +
        (deep ? '<div class="b3-platin">' + escapeHtml(deep.latin) + '</div>' : '') +
        '<div class="b3-psys"><span class="b3-dot" style="background:' + sys.color + '"></span>' +
        escapeHtml(pickName(sys.names)) + ' ・ ' + escapeHtml(e.fma || '') + ' ・ ' + escapeHtml(selected) + '</div>' +
        '<p class="b3-pone">' + escapeHtml(one) + '</p>' +
        (stats ? '<div class="b3-pstats">' + stats + '</div>' : '') +
        '<p class="b3-psrc">' + pick(UI.srcPre) + escapeHtml(srcName) + '</p>' +
        '<div class="b3-pbtns">' +
        '<button type="button" class="b3-btn" id="b3solo">' + pick(UI.solo) + '</button>' +
        '<button type="button" class="b3-btn" id="b3ghost">' + pick(UI.ghost) + '</button>' +
        '<button type="button" class="b3-btn" id="b3clear2">' + pick(UI.clearSel) + '</button>' +
        '</div>' +
        (deep ? '<div class="b3-pbtns" style="margin-top:8px"><button type="button" class="b3-btn" id="b3more">' +
          (panelOpen ? pick(UI.less) : pick(UI.more)) + '</button></div>' +
          '<div class="b3-pdeep" id="b3deep"' + (panelOpen ? '' : ' hidden') + '>' + deepHtml + '</div>' : '');
      document.getElementById('b3clear').addEventListener('click', function () { select(null, false); });
      document.getElementById('b3clear2').addEventListener('click', function () { select(null, false); });
      document.getElementById('b3solo').addEventListener('click', function () {
        soloKey = soloKey ? null : selected; applySelectionFx();
      });
      document.getElementById('b3ghost').addEventListener('click', function () {
        ghost = !ghost; applySelectionFx();
      });
      if (deep) {
        document.getElementById('b3more').addEventListener('click', function () {
          panelOpen = !panelOpen; renderPicked();
        });
        pickedEl.querySelectorAll('.b3-pchip').forEach(function (b) {
          b.addEventListener('click', function () { select(b.getAttribute('data-k'), true); });
        });
      }
    }
    function escapeHtml(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    /* ---------- chips / dataset row / search ---------- */
    function buildChips() {
      var h = '';
      meta.systems.forEach(function (s2) {
        h += '<button type="button" class="b3-chip" data-sys="' + s2.id + '" aria-pressed="' + sysVisible[s2.id] + '">' +
          '<span class="b3-dot" style="background:' + s2.color + '"></span>' + escapeHtml(pickName(s2.names)) +
          ' <span class="b3-cnt">' + s2.count + '</span></button>';
      });
      chipsEl.innerHTML = h;
      chipsEl.querySelectorAll('[data-sys]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-sys');
          sysVisible[id] = !sysVisible[id];
          b.setAttribute('aria-pressed', sysVisible[id]);
          if (meshes[id]) meshes[id].visible = sysVisible[id];
          updateOpaLabel();
          requestRender();
        });
      });
      updateOpaLabel();
    }
    function opaTargetSys() {
      if (selected && meta.structures[selected]) return meta.structures[selected].sys;
      return sysById.skin ? 'skin' : meta.systems[0].id;
    }
    function updateOpaLabel() {
      var t = opaTargetSys();
      opaLbl.textContent = pick(UI.opacity) + '（' + pickName(sysById[t].names) + '）';
      opaEl.value = Math.round(sysOpacity[t] * 100);
    }
    opaEl.addEventListener('input', function () {
      var t = opaTargetSys();
      sysOpacity[t] = opaEl.value / 100;
      applySysOpacity(t);
    });
    explodeEl.addEventListener('input', function () {
      explode = explodeEl.value / 100;
      idMat.uniforms.uExplode.value = explode;
      lastInteract = performance.now();
      requestRender();
    });
    function buildDsRow() {
      var row = document.getElementById('b3dsrow');
      var holder = document.getElementById('b3ds');
      // show the dataset row only when a second dataset is actually present
      var avail = DATASETS.filter(function (d) { return window[d.metaGlobal]; });
      if (avail.length < 2 && DS.id === 'bp3d' && !window.BODY3D_ZA_META) {
        // probe Z-Anatomy meta lazily; rebuild row if it exists
        loadScript(DATASETS[1].base + '-meta.js').then(function () {
          if (window.BODY3D_ZA_META) buildDsRow();
        }).catch(function () {});
        row.style.display = 'none';
        return;
      }
      row.style.display = 'flex';
      holder.innerHTML = '';
      DATASETS.forEach(function (d) {
        if (!window[d.metaGlobal]) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'b3-chip' + (d.id === DS.id ? ' on' : '');
        b.textContent = d.id === 'bp3d' ? 'BodyParts3D' : 'Z-Anatomy';
        b.addEventListener('click', function () {
          if (d.id !== DS.id) loadDataset(d, null);
        });
        holder.appendChild(b);
      });
    }
    var searchTimer = null;
    qEl.addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(runSearch, 160);
    });
    function runSearch() {
      var q = qEl.value.trim().toLowerCase();
      if (!q) { resEl.innerHTML = ''; return; }
      var hits = [];
      Object.keys(meta.structures).forEach(function (k) {
        var e = meta.structures[k];
        if (!sysVisible[e.sys]) return;
        if (k.toLowerCase() === q || (e.en && e.en.toLowerCase().indexOf(q) >= 0) ||
            (e.ja && e.ja.indexOf(q) >= 0) || (e.fma && e.fma.toLowerCase() === q)) {
          hits.push(k);
        }
      });
      hits.sort(function (a, b) { return structName(meta.structures[a]) < structName(meta.structures[b]) ? -1 : 1; });
      if (!hits.length) {
        resEl.innerHTML = '<p class="b3-prompt">' + pick(UI.noResults) + '</p>';
        return;
      }
      var h = '';
      hits.slice(0, 150).forEach(function (k) {
        var e = meta.structures[k];
        h += '<button type="button" class="b3-res" data-k="' + escapeHtml(k) + '">' +
          '<span class="b3-dot" style="background:' + sysById[e.sys].color + '"></span>' +
          escapeHtml(structName(e)) + '</button>';
      });
      if (hits.length > 150) h += '<p class="b3-prompt">' + hits.length + '</p>';
      resEl.innerHTML = h;
      resEl.querySelectorAll('[data-k]').forEach(function (b) {
        b.addEventListener('click', function () { select(b.getAttribute('data-k'), true); });
      });
    }

    /* ---------- render loop (same grammar as body3d.js) ---------- */
    var rafId = null, lastFrameT = 0, fpsCount = 0, fpsShown = 0;
    var vel = { theta: 0, phi: 0 };
    var inView = true, pageVisible = !document.hidden;
    var AUTO_SPEED = 0.1745;
    var lastInteract = performance.now(), lastLoopT = 0;
    function loop(t) {
      rafId = requestAnimationFrame(loop);
      var dt = lastLoopT ? Math.min(t - lastLoopT, 100) : 16;
      lastLoopT = t;
      var moving = false;
      if (!selected && !camAnim && pointers.size === 0 && t - lastInteract > 4000) {
        cam.theta += AUTO_SPEED * dt / 1000;
        moving = true;
      }
      if (camAnim) {
        var p = Math.min((t - camAnim.t0) / camAnim.dur, 1);
        var e2 = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        cam.target.lerpVectors(camAnim.from.target, camAnim.to.target, e2);
        cam.radius = camAnim.from.radius + (camAnim.to.radius - camAnim.from.radius) * e2;
        cam.theta = camAnim.from.theta + (camAnim.to.theta - camAnim.from.theta) * e2;
        cam.phi = camAnim.from.phi + (camAnim.to.phi - camAnim.from.phi) * e2;
        if (p >= 1) camAnim = null; else moving = true;
      }
      if (Math.abs(vel.theta) > 0.00002 || Math.abs(vel.phi) > 0.00002) {
        cam.theta += vel.theta; cam.phi += vel.phi;
        cam.phi = Math.max(0.08, Math.min(Math.PI - 0.08, cam.phi));
        vel.theta *= 0.93; vel.phi *= 0.93;
        moving = true;
      }
      applyCam();
      renderer.render(scene, camera);
      fpsCount++;
      if (t - lastFrameT >= 1000) { fpsShown = fpsCount; fpsCount = 0; lastFrameT = t; }
      if (!moving && !camAnim && !pointers.size && selected) stopLoop();
    }
    function startLoop() {
      if (rafId == null && inView && pageVisible && cam) {
        lastFrameT = performance.now();
        lastLoopT = 0;
        rafId = requestAnimationFrame(loop);
      }
    }
    function stopLoop() {
      if (rafId != null) { cancelAnimationFrame(rafId); rafId = null; }
      applyCam();
      if (cam) renderer.render(scene, camera);
    }
    function requestRender() { startLoop(); }
    document.addEventListener('visibilitychange', function () {
      pageVisible = !document.hidden;
      if (pageVisible) startLoop(); else stopLoop();
    });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (en) {
        inView = en[0].isIntersecting;
        if (inView) startLoop(); else stopLoop();
      }, { threshold: 0.02 }).observe(stageEl);
    }

    /* ---------- controls ---------- */
    var pointers = new Map();
    var lastPinch = 0, downInfo = null;
    function clampTarget() {
      if (!bodyBB) return;
      var m = 160;
      cam.target.x = Math.max(bodyBB[0][0] - m, Math.min(bodyBB[1][0] + m, cam.target.x));
      cam.target.y = Math.max(bodyBB[0][1] - m, Math.min(bodyBB[1][1] + m, cam.target.y));
      cam.target.z = Math.max(bodyBB[0][2] - m, Math.min(bodyBB[1][2] + m, cam.target.z));
    }
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', function (ev) {
      lastInteract = performance.now();
      canvas.setPointerCapture(ev.pointerId);
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 1) {
        downInfo = { x: ev.clientX, y: ev.clientY, t: performance.now(), button: ev.button };
        vel.theta = 0; vel.phi = 0;
      }
      camAnim = null;
      startLoop();
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (!pointers.has(ev.pointerId) || !cam) return;
      lastInteract = performance.now();
      var prev = pointers.get(ev.pointerId);
      var dx = ev.clientX - prev.x, dy = ev.clientY - prev.y;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 1) {
        if (ev.buttons === 2 || ev.shiftKey) {
          panBy(dx, dy);
        } else {
          var k = 0.0052;
          cam.theta -= dx * k; cam.phi -= dy * k;
          cam.phi = Math.max(0.08, Math.min(Math.PI - 0.08, cam.phi));
          vel.theta = -dx * k; vel.phi = -dy * k;
        }
      } else if (pointers.size === 2) {
        var pts = Array.from(pointers.values());
        var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinch > 0) {
          cam.radius = Math.max(30, Math.min(6000, cam.radius * (lastPinch / d)));
          panBy(dx / 2, dy / 2);
        }
        lastPinch = d;
        vel.theta = 0; vel.phi = 0;
      }
      requestRender();
    });
    function panBy(dx, dy) {
      var s = cam.radius * 0.0016;
      var right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
      var up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
      cam.target.addScaledVector(right, -dx * s).addScaledVector(up, dy * s);
      clampTarget();
    }
    function endPointer(ev) {
      var wasTap = false;
      if (downInfo && pointers.size === 1) {
        var moved = Math.hypot(ev.clientX - downInfo.x, ev.clientY - downInfo.y);
        wasTap = moved < 7 && performance.now() - downInfo.t < 450 && downInfo.button === 0;
      }
      pointers.delete(ev.pointerId);
      if (pointers.size < 2) lastPinch = 0;
      if (pointers.size === 0) {
        downInfo = null;
        if (wasTap) pickAt(ev.clientX, ev.clientY);
        startLoop();
      }
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    canvas.addEventListener('wheel', function (ev) {
      if (!cam) return;
      lastInteract = performance.now();
      ev.preventDefault();
      cam.radius = Math.max(30, Math.min(6000, cam.radius * (ev.deltaY > 0 ? 1.12 : 0.89)));
      requestRender();
    }, { passive: false });
    canvas.addEventListener('dblclick', function () { resetView(); });

    function pickAt(clientX, clientY) {
      if (!cam) return;
      var rect = canvas.getBoundingClientRect();
      var w = renderer.domElement.width, h = renderer.domElement.height;
      if (!pickRT || pickRT.width !== w || pickRT.height !== h) {
        if (pickRT) pickRT.dispose();
        pickRT = new THREE.WebGLRenderTarget(w, h);
      }
      var col = Math.floor((clientX - rect.left) / rect.width * w);
      var rowTop = Math.floor((clientY - rect.top) / rect.height * h);
      applyCam();
      scene.overrideMaterial = idMat;
      renderer.setRenderTarget(pickRT);
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(pickRT, col, h - 1 - rowTop, 1, 1, pickBuf);
      renderer.setRenderTarget(null);
      scene.overrideMaterial = null;
      requestRender();
      var sid = pickBuf[0] + pickBuf[1] * 256 + pickBuf[2] * 65536 - 1;
      if (sid >= 0 && bySid[sid]) select(bySid[sid].key, false);
    }

    /* ---------- reset / fullscreen ---------- */
    function resetView() {
      soloKey = null; ghost = false;
      explode = 0; explodeEl.value = 0; idMat.uniforms.uExplode.value = 0;
      applySelectionFx();
      animateCam(home.target.clone(), home.radius, home.theta, home.phi);
    }
    document.getElementById('b3reset').addEventListener('click', resetView);
    var fsLayer = document.getElementById('fsLayer');
    var cardEl = document.getElementById('viewerCard');
    var guard = null, inFs = false;
    function openFs() {
      if (inFs) return;
      inFs = true;
      fsLayer.classList.add('open');
      fsLayer.appendChild(cardEl);
      cardEl.classList.add('infs');
      if (window.LayerFSGuard) guard = window.LayerFSGuard.lock(fsLayer, { onReset: resetView });
      try { if (fsLayer.requestFullscreen) fsLayer.requestFullscreen().catch(function () {}); } catch (e) {}
      setTimeout(resize, 60);
    }
    function closeFs() {
      if (!inFs) return;
      inFs = false;
      if (guard) { guard.unlock(); guard = null; }
      if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
      fsLayer.classList.remove('open');
      document.getElementById('fsHome').appendChild(cardEl);
      cardEl.classList.remove('infs');
      setTimeout(resize, 60);
    }
    document.getElementById('b3fs').addEventListener('click', openFs);
    document.getElementById('b3fsclose').addEventListener('click', closeFs);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && inFs) closeFs(); });
    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement && inFs) closeFs();
      resize();
    });
    window.addEventListener('resize', resize);

    /* ---------- page statics (note + credits) ---------- */
    function renderStatics() {
      var noteEl = document.getElementById('rangeNote');
      var srcEl = document.getElementById('srcLine');
      if (!meta) return;
      var src = meta.source || {};
      if (noteEl && meta.note) noteEl.textContent = pick(meta.note);
      if (srcEl) {
        srcEl.innerHTML = '';
        srcEl.appendChild(document.createTextNode(pick(UI.srcPre)));
        var a = document.createElement('a');
        a.href = src.url || '#'; a.target = '_blank'; a.rel = 'noopener';
        a.textContent = src.attribution || src.name || '';
        srcEl.appendChild(a);
        srcEl.appendChild(document.createTextNode(' / '));
        var a2 = document.createElement('a');
        a2.href = src.licenseUrl || '#'; a2.target = '_blank'; a2.rel = 'noopener';
        a2.textContent = src.license || '';
        srcEl.appendChild(a2);
      }
    }

    /* ---------- language ---------- */
    window.__atlasSetLang = function (lg) {
      LANG = lg;
      document.querySelectorAll('#app .b3-switch a')[0].textContent = pick(UI.viewSlices);
      document.querySelectorAll('#app .b3-switch a')[1].textContent = pick(UI.view3d);
      document.querySelectorAll('#app .b3-subswitch a')[0].textContent = pick(UI.viewCT);
      document.querySelectorAll('#app .b3-subswitch a')[1].textContent = pick(UI.viewAtlas);
      document.getElementById('b3reset').textContent = pick(UI.reset);
      document.getElementById('b3fs').textContent = pick(UI.fullscreen);
      document.getElementById('b3fsclose').textContent = pick(UI.close);
      document.getElementById('b3hint').textContent = pick(UI.hint);
      document.getElementById('b3syslbl').textContent = pick(UI.systems);
      document.getElementById('b3dslbl').textContent = pick(UI.dataset);
      qEl.placeholder = pick(UI.searchPh);
      explodeEl.parentNode.querySelector('span').textContent = pick(UI.explode);
      document.querySelector('.b3-sellbl').textContent = pick(UI.searchLbl);
      if (meta) {
        buildChips(); renderPicked(); renderStatics();
        countEl.textContent = pick(UI.countLine).replace('{n}', meta.total.toLocaleString());
      }
    };

    var params = new URLSearchParams(location.search);
    var startDs = params.get('ds') === 'zanatomy' ? DATASETS[1] : DATASETS[0];
    resize();
    loadDataset(startDs, params.get('s'));

    window.__atlas = {
      select: select,
      setExplode: function (v) {
        explode = v; explodeEl.value = Math.round(v * 100);
        idMat.uniforms.uExplode.value = v; requestRender();
      },
      resetView: resetView,
      fps: function () { return fpsShown; },
      counts: function () {
        var tris = 0, n = 0;
        Object.keys(meshes).forEach(function (s2) {
          tris += meshes[s2].geometry.index.count / 3;
        });
        if (meta) n = meta.total;
        return { structures: n, tris: tris, meshes: Object.keys(meshes).length, calls: renderer.info.render.calls };
      },
      state: function () {
        return { selected: selected, soloKey: soloKey, ghost: ghost, explode: explode, dataset: DS ? DS.id : null, inFs: inFs };
      },
      loaded: function () { return loadEl.style.display === 'none'; }
    };
  }
  return { boot: boot, UI: UI, storedLang: storedLang };
})();
