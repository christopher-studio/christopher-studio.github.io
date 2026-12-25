/* ==== DC-F4 fullscreen guard: LayerFSGuard inline expansion (layer-library/guard/fullscreen-guard.js v1.0.0, 2026-12-25) ==== */
if (!window.LayerFSGuard) {
/* LayerFSGuard — 全画面ガード（欠陥クラス DC-F4 の共通実装）
 *
 * 目的：全画面系が2本指操作でズレて復帰不能になる欠陥（ブラウザ側ピンチズーム／
 * スクロールとの競合、カメラの無制限化、部分リセット）を、全画面面で共通に防ぐ。
 *
 * 合格条件（DC-F4）：
 *  (1) 全画面中はページがジェスチャを完全所有する
 *      （touch-action:none、iOS の gesture イベント抑止、はみ出しスクロール遮断、
 *        全画面面に限った viewport ズーム無効化）。
 *  (2) アプリ側カメラ（移動・拡大・回転）は範囲制限され、対象が画面外へ消えない。
 *  (3) 視点リセットは位置・拡大・回転の全部を既定に戻す1操作。
 *      ダブルタップでのリセットも共通作法とする。
 *
 * 使い方（依存なし・素の JS）：
 *   var h = LayerFSGuard.lock(stageEl, { onReset: resetView });
 *   ... 全画面を抜けたら h.unlock();
 *   常時全画面の面（1画面ゲーム等）は読み込み直後に lock してよい。
 *
 * カメラを持つ面は自前のカメラ状態を clampCam で制限すること：
 *   cam = LayerFSGuard.clampCam(cam, { minZoom:.5, maxZoom:3,
 *          panX: LayerFSGuard.panLimit(vw, cw, cam.zoom, 40), ... });
 * リセットは「既定値オブジェクトを丸ごと代入し直す」形にし、回転だけ等の
 * 部分リセットにしないこと（部分リセットは DC-F4 の欠陥そのもの）。
 *
 * 注意：このファイル内に script 終了タグの文字列を書かないこと
 * （ページへインライン展開したときパーサが壊れる。motion/spring.js と同じ作法）。
 */
window.LayerFSGuard = (function () {
  'use strict';

  var STYLE_ID = 'fsg-style-v1';
  var VERSION = '1.0.0';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent =
      'html.fsg-on, html.fsg-on body { overscroll-behavior: none !important; }' +
      '.fsg-root, .fsg-root * { touch-action: none !important; }';
    (document.head || document.documentElement).appendChild(st);
  }

  function viewportMeta() {
    return document.querySelector('meta[name="viewport"]');
  }

  /* ---- カメラ制限ヘルパー -------------------------------------------- */
  // cam: {x, y, zoom, rot}（rot は度。使わない面は省略可）
  // lim: {minZoom, maxZoom, panX, panY, rotMin, rotMax}
  //      panX/panY は数値（そのズームでの許容パン量）。rotMin/rotMax が
  //      両方 null の面は回転を制限しない（ただしリセットは既定へ戻す）。
  function clampCam(cam, lim) {
    var out = { x: cam.x || 0, y: cam.y || 0, zoom: cam.zoom == null ? 1 : cam.zoom };
    if (cam.rot != null) out.rot = cam.rot;
    lim = lim || {};
    if (lim.minZoom != null) out.zoom = Math.max(lim.minZoom, out.zoom);
    if (lim.maxZoom != null) out.zoom = Math.min(lim.maxZoom, out.zoom);
    if (lim.panX != null) out.x = Math.max(-lim.panX, Math.min(lim.panX, out.x));
    if (lim.panY != null) out.y = Math.max(-lim.panY, Math.min(lim.panY, out.y));
    if (out.rot != null && lim.rotMin != null && lim.rotMax != null) {
      out.rot = Math.max(lim.rotMin, Math.min(lim.rotMax, out.rot));
    }
    return out;
  }

  // コンテンツが画面外へ消えないパン上限：
  // 表示幅 view、コンテンツ幅 content（ズーム前）、現在ズーム zoom、余白 margin。
  // コンテンツの方が小さい場合は margin だけ動ける（中央寄せの遊び）。
  function panLimit(view, content, zoom, margin) {
    var over = (content * (zoom || 1) - view) / 2;
    return Math.max(0, over) + (margin || 0);
  }

  /* ---- ロック本体 ------------------------------------------------------ */
  function lock(root, opts) {
    opts = opts || {};
    injectStyle();
    var doc = document, rootEl = doc.documentElement;
    var breaches = [];           // visualViewport の異常検知ログ（検証用）
    var saved = {
      meta: null, metaExisted: false,
      htmlOverflow: rootEl.style.overflow,
      bodyOverflow: doc.body ? doc.body.style.overflow : ''
    };
    var meta = viewportMeta();
    if (meta) {
      saved.meta = meta.getAttribute('content');
      saved.metaExisted = true;
      var c = saved.meta || '';
      if (!/maximum-scale/.test(c)) {
        meta.setAttribute('content', c + (c ? ', ' : '') + 'maximum-scale=1.0, user-scalable=no');
      }
    }
    rootEl.classList.add('fsg-on');
    if (root) root.classList.add('fsg-root');
    // lockScroll:false は「ページ自体のスクロールが正当な面」（1画面に収まらない
    // ゲーム画面等）用。その場合もジェスチャ所有と viewport ロックは効く。
    if (opts.lockScroll !== false) {
      rootEl.style.overflow = 'hidden';
      if (doc.body) doc.body.style.overflow = 'hidden';
    }

    function onGesture(e) { e.preventDefault(); }
    function onTouchMove(e) {
      // 2本指以上の移動はページ側（アプリのカメラ）が所有する。
      // ブラウザ／WebView 側のズーム・スクロールへ渡さない。
      if (e.touches && e.touches.length >= 2) e.preventDefault();
    }
    function onWheel(e) {
      // デスクトップのトラックパッドピンチは ctrl+wheel で来る
      if (e.ctrlKey) e.preventDefault();
    }
    function onVV() {
      var vv = window.visualViewport;
      if (vv && vv.scale > 1.05) {
        breaches.push({ t: Date.now(), scale: vv.scale, offX: vv.offsetLeft, offY: vv.offsetTop });
        try { window.scrollTo(0, 0); } catch (err) {}
        if (opts.onBreach) opts.onBreach(vv);
      }
    }
    doc.addEventListener('gesturestart', onGesture, false);
    doc.addEventListener('gesturechange', onGesture, false);
    doc.addEventListener('gestureend', onGesture, false);
    doc.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
    doc.addEventListener('wheel', onWheel, { passive: false, capture: true });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onVV);

    // ダブルタップでリセット（操作系の上のタップは除く）
    var lastTap = null;
    function isControl(t) {
      return !!(t && t.closest && t.closest('button, a, input, select, textarea, [data-fsg-keep]'));
    }
    function onTouchEnd(e) {
      if (opts.doubleTapReset === false || !opts.onReset) return;
      if (e.touches && e.touches.length > 0) return; // まだ指が残っている
      var t = e.target;
      if (!root || !root.contains(t) || isControl(t)) { lastTap = null; return; }
      var now = Date.now();
      if (lastTap && now - lastTap < 320) {
        lastTap = null;
        opts.onReset('doubletap');
      } else {
        lastTap = now;
      }
    }
    function onDblClick(e) {
      if (opts.doubleTapReset === false || !opts.onReset) return;
      if (!root || !root.contains(e.target) || isControl(e.target)) return;
      opts.onReset('dblclick');
    }
    if (root) {
      root.addEventListener('touchend', onTouchEnd, false);
      root.addEventListener('dblclick', onDblClick, false);
    }

    var unlocked = false;
    return {
      version: VERSION,
      breaches: breaches,
      reset: function (src) { if (opts.onReset) opts.onReset(src || 'api'); },
      unlock: function () {
        if (unlocked) return;
        unlocked = true;
        doc.removeEventListener('gesturestart', onGesture, false);
        doc.removeEventListener('gesturechange', onGesture, false);
        doc.removeEventListener('gestureend', onGesture, false);
        doc.removeEventListener('touchmove', onTouchMove, { capture: true });
        doc.removeEventListener('wheel', onWheel, { capture: true });
        if (window.visualViewport) window.visualViewport.removeEventListener('resize', onVV);
        if (root) {
          root.removeEventListener('touchend', onTouchEnd, false);
          root.removeEventListener('dblclick', onDblClick, false);
          root.classList.remove('fsg-root');
        }
        rootEl.classList.remove('fsg-on');
        rootEl.style.overflow = saved.htmlOverflow;
        if (doc.body) doc.body.style.overflow = saved.bodyOverflow;
        var m = viewportMeta();
        if (m && saved.metaExisted) m.setAttribute('content', saved.meta);
      }
    };
  }

  return { lock: lock, clampCam: clampCam, panLimit: panLimit, version: VERSION };
})();

}
/* ==== end LayerFSGuard ==== */

/* VOCAB 3D MAP — word-starfield over the harvested VOCAB data.
   Layout (2026-12-23 rebuild, owner decision): TERRITORIES, not discs.
   - Each genre is one territory in a weighted Voronoi (power diagram)
     tessellation of a disc: territories never overlap, by construction.
   - Territory AREA is proportional to the genre's word count (power
     weights are fitted until each cell's area matches its share).
   - NEIGHBOURS are the strongly related genres. The relation weight of
     a pair is measured from the data itself: the number of words whose
     ja/en name is recorded in BOTH genres, plus a same-source-room term.
     Seeds are placed by relation-driven forces (rooms laid out first,
     genres seated inside their room) so strong pairs end up adjacent.
   - Inside a territory, distance from its centre = number of recorded
     languages (10 = core, 1 = rim); height = category (field "s") level.
   - All 22 genres of the current data are mapped (the previous disc
     layout silently dropped the "art" genre: it was missing from its
     hardcoded genre list).
   The layout is computed deterministically from the data (hashes and
   golden angles only, no Math.random) and cached in localStorage
   under a data fingerprint, so later opens are instant.
   Grammar mirrors MEDICINE's structure map + the PHOTOS/ART museum
   walk: overview orbit first, first-person walk with the shared walk
   system (drag look with pitch, floating left stick, dash tiers,
   glide-to-word on tap), two-stage tap, empty-tap deselect, no
   selection ring, fullscreen, basis line always visible.
   Loaded lazily, only when the map is opened. */
(function(){
'use strict';
if (!window.THREE || !window.VOCAB_DATA) return;

var LANGS = window.VOCAB_LANGS;
var UI = {
  overview:{ja:'全体図',en:'Overview',ko:'전체도',es:'Vista general',fr:"Vue d'ensemble",zh:'全景',zht:'全景',pt:'Vista geral',de:'Übersicht',it:'Panoramica'},
  walk:{ja:'歩く',en:'Walk',ko:'걷기',es:'Caminar',fr:'Marcher',zh:'步行',zht:'步行',pt:'Caminhar',de:'Gehen',it:'Cammina'},
  full:{ja:'全画面',en:'Fullscreen',ko:'전체 화면',es:'Pantalla completa',fr:'Plein écran',zh:'全屏',zht:'全螢幕',pt:'Tela cheia',de:'Vollbild',it:'Schermo intero'},
  fullExit:{ja:'全画面を終了',en:'Exit fullscreen',ko:'전체 화면 종료',es:'Salir de pantalla completa',fr:'Quitter le plein écran',zh:'退出全屏',zht:'退出全螢幕',pt:'Sair da tela cheia',de:'Vollbild beenden',it:'Esci da schermo intero'},
  close:{ja:'閉じる',en:'Close',ko:'닫기',es:'Cerrar',fr:'Fermer',zh:'关闭',zht:'關閉',pt:'Fechar',de:'Schließen',it:'Chiudi'},
  pair:{ja:'言語ペア',en:'Language pair',ko:'언어 쌍',es:'Par de idiomas',fr:'Paire de langues',zh:'语言对',zht:'語言對',pt:'Par de línguas',de:'Sprachpaar',it:'Coppia di lingue'},
  pairAll:{ja:'すべて',en:'All',ko:'전체',es:'Todos',fr:'Tous',zh:'全部',zht:'全部',pt:'Todas',de:'Alle',it:'Tutte'},
  detail:{ja:'詳細',en:'Details',ko:'상세',es:'Detalles',fr:'Détails',zh:'详情',zht:'詳情',pt:'Detalhes',de:'Details',it:'Dettagli'},
  loading:{ja:'読み込み中…',en:'Loading…',ko:'불러오는 중…',es:'Cargando…',fr:'Chargement…',zh:'加载中…',zht:'載入中…',pt:'Carregando…',de:'Lädt…',it:'Caricamento…'},
  hint:{ja:'ドラッグで移動 · タップで単語を選ぶ',en:'Drag to move · tap a word to select',ko:'드래그로 이동 · 단어를 탭하여 선택',es:'Arrastra para moverte · toca una palabra',fr:'Glissez pour bouger · touchez un mot',zh:'拖动移动 · 点按单词选择',zht:'拖動移動 · 點按單詞選擇',pt:'Arraste para mover · toque numa palavra',de:'Ziehen zum Bewegen · Wort antippen',it:'Trascina per muoverti · tocca una parola'},
  walkHint:{ja:'スティック／WASDで歩く · ドラッグで見回す · タップで単語の前へ',en:'Stick / WASD to walk · Drag to look around · Tap to go to a word',ko:'스틱/WASD로 걷기 · 드래그로 둘러보기 · 탭하면 단어 앞으로',es:'Stick / WASD para caminar · Arrastra para mirar · Toca para ir a una palabra',fr:'Stick / WASD pour marcher · Glissez pour regarder · Touchez pour aller à un mot',zh:'摇杆/WASD步行 · 拖动环视 · 点按前往单词',zht:'搖桿/WASD步行 · 拖動環視 · 點按前往單詞',pt:'Stick / WASD para caminhar · Arraste para olhar · Toque para ir a uma palavra',de:'Stick / WASD zum Gehen · Ziehen zum Umsehen · Tippen geht zum Wort',it:'Stick / WASD per camminare · Trascina per guardarti intorno · Tocca per andare a una parola'},
  dash:{ja:'ダッシュ',en:'Dash',ko:'대시',es:'Correr',fr:'Courir',zh:'疾跑',zht:'疾跑',pt:'Correr',de:'Sprinten',it:'Scatto'},
  mapTitle:{ja:'領地マップ',en:'Territory map',ko:'영지 지도',es:'Mapa de territorios',fr:'Carte des territoires',zh:'领地地图',zht:'領地地圖',pt:'Mapa de territórios',de:'Gebietskarte',it:'Mappa dei territori'},
  langsSuffix:{ja:'言語',en:'languages',ko:'개 언어',es:'idiomas',fr:'langues',zh:'种语言',zht:'種語言',pt:'línguas',de:'Sprachen',it:'lingue'},
  basis:{ja:'配置の根拠 — 領地はジャンル（重みつきボロノイ分割で敷き詰め、重なりなし）／領地の広さは収録語数に比例／隣り合う領地は関係が強い組み合わせ（同じ出典の部屋・両方に収録される単語の多さ）／領地の中心からの距離は収録言語数（多いほど中心）／高さはジャンル内の分類',
    en:'Layout basis — Territories are genres (tessellated by weighted Voronoi division, never overlapping) / Territory size is proportional to the number of words recorded / Neighbouring territories are the strongly related pairs (same source room, or many words recorded in both) / Distance from a territory\u2019s centre = number of languages recorded (more = closer in) / Height = category within the genre',
    ko:'배치 근거 — 구역은 장르(가중 보로노이 분할로 빈틈없이, 겹침 없음) / 구역의 넓이는 수록 단어 수에 비례 / 이웃한 구역은 관계가 강한 조합(같은 출처의 방 · 양쪽에 수록된 단어가 많음) / 구역 중심에서의 거리는 수록 언어 수(많을수록 중심) / 높이는 장르 내 분류',
    es:'Base de la disposición — Los territorios son géneros (teselados por división de Voronoi ponderada, sin solaparse) / El tamaño del territorio es proporcional al número de palabras registradas / Los territorios vecinos son las parejas con relación fuerte (misma sala de origen, o muchas palabras registradas en ambos) / La distancia al centro del territorio = número de idiomas registrados (más = más cerca) / La altura = la categoría dentro del género',
    fr:'Base de la disposition — Les territoires sont les genres (pavés par division de Voronoi pondérée, sans chevauchement) / La taille du territoire est proportionnelle au nombre de mots enregistrés / Les territoires voisins sont les paires fortement liées (même salle source, ou beaucoup de mots enregistrés dans les deux) / La distance au centre du territoire = le nombre de langues enregistrées (plus il y en a, plus c\u2019est central) / La hauteur = la catégorie dans le genre',
    zh:'布局依据 — 领地为类别（以加权 Voronoi 分割铺满，互不重叠）／领地大小与收录词数成正比／相邻领地是关系强的组合（同一来源房间，或在两者中都收录的词很多）／离领地中心的距离＝收录语言数（越多越靠中心）／高度＝类别内的分类',
    zht:'佈局依據 — 領地為類別（以加權 Voronoi 分割鋪滿，互不重疊）／領地大小與收錄詞數成正比／相鄰領地是關係強的組合（同一來源房間，或在兩者中都收錄的詞很多）／離領地中心的距離＝收錄語言數（越多越靠中心）／高度＝類別內的分類',
    pt:'Base da disposição — Os territórios são géneros (pavimentados por divisão de Voronoi ponderada, sem sobreposição) / O tamanho do território é proporcional ao número de palavras registadas / Os territórios vizinhos são os pares com relação forte (mesma sala de origem, ou muitas palavras registadas em ambos) / A distância ao centro do território = número de línguas registadas (mais = mais perto do centro) / A altura = a categoria dentro do género',
    de:'Grundlage der Anordnung — Gebiete sind Genres (mit gewichteter Voronoi-Teilung lückenlos gelegt, ohne Überlappung) / Die Gebietsgröße ist proportional zur Zahl der erfassten Wörter / Benachbarte Gebiete sind die stark verbundenen Paare (gleicher Herkunftsraum oder viele in beiden erfasste Wörter) / Abstand zur Gebietsmitte = Zahl der erfassten Sprachen (mehr = näher zur Mitte) / Höhe = Kategorie innerhalb des Genres',
    it:'Base della disposizione — I territori sono generi (tassellati con divisione di Voronoi ponderata, senza sovrapposizioni) / La dimensione del territorio è proporzionale al numero di parole registrate / I territori vicini sono le coppie con relazione forte (stessa stanza di origine, o molte parole registrate in entrambi) / La distanza dal centro del territorio = numero di lingue registrate (più sono, più è centrale) / L\u2019altezza = la categoria nel genere'}
};
function curLang(){
  var l = localStorage.getItem('vocab-lang') || 'ja';
  return LANGS.indexOf(l) >= 0 ? l : 'ja';
}
function curLearn(){
  var l = localStorage.getItem('vocab-learn') || 'en';
  return LANGS.indexOf(l) >= 0 ? l : 'en';
}
function T(k){ var s = UI[k]; var l = curLang(); return (s && (s[l] || s.en)) || k; }

/* ---------------- data prep ---------------- */
var GN = {};
window.VOCAB_GENRES.forEach(function(g){ GN[g.k] = g; });
var GENRE_ORDER = window.VOCAB_GENRES.map(function(g){ return g.k; });
var DATA = window.VOCAB_DATA;
function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
function langCount(e){ var c = 0; for (var k in e.n) if (e.n[k]) c++; return c; }
function hash01(str){
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = (h * 0x01000193) >>> 0; }
  return (h >>> 0) / 4294967296;
}
function vidNum(vid){ var n = parseInt(String(vid).replace(/\D/g, ''), 10); return isNaN(n) ? 0 : n; }
var byGenre = {};
GENRE_ORDER.forEach(function(k){ byGenre[k] = []; });
DATA.forEach(function(e){ if (byGenre[e.g]) byGenre[e.g].push(e); });

/* height levels: distinct "s" values per genre, ordered by frequency desc, then string asc */
var heightInfo = {};
GENRE_ORDER.forEach(function(k){
  var cnt = {};
  byGenre[k].forEach(function(e){ var v = (e.s == null ? '' : String(e.s)); cnt[v] = (cnt[v] || 0) + 1; });
  var vals = Object.keys(cnt).sort(function(a, b){
    if (cnt[b] !== cnt[a]) return cnt[b] - cnt[a];
    return a < b ? -1 : (a > b ? 1 : 0);
  });
  var lv = {};
  vals.forEach(function(v, i){ lv[v] = i; });
  var kk = vals.length;
  heightInfo[k] = { levels: lv, k: kk, maxH: kk <= 1 ? 0 : Math.min(26, 2.5 * kk) };
});
function heightFor(e){
  var hi = heightInfo[e.g]; if (!hi || hi.k <= 1) return 0;
  var v = (e.s == null ? '' : String(e.s));
  var L = hi.levels[v]; if (L == null) return 0;
  return (L / (hi.k - 1)) * hi.maxH;
}

/* ---------------- territory layout (weighted Voronoi) ----------------
   Deterministic pipeline (same code that produced the verified numbers
   in this lane's RECORD.md):
   1. relation matrix from the data (shared ja/en names + same room);
   2. room-level ring + force layout, genres seated inside their room
      (largest at the centre, the rest on a ring around it);
   3. genre-level force toward relation target distances;
   4. same-room re-seat + tethered, displacement-capped settle;
   5. power-diagram weight fitting until cell areas match word shares;
   6. gentle adjacency repair for the strongest pairs (backtracking).
   Result is cached in localStorage under a data fingerprint. */
var R_MAP = 340;
var layout = null;   // {genres:[{k,n,seed,w,poly,cent,area,areaT}], cellsByKey, mapR}
function computeLayout(){
  var G = GENRE_ORDER.length;
  var gIdx = {}; GENRE_ORDER.forEach(function(k, i){ gIdx[k] = i; });
  var count = GENRE_ORDER.map(function(k){ return byGenre[k].length; });
  var roomOf = GENRE_ORDER.map(function(k){ return byGenre[k].length ? byGenre[k][0].r : k; });
  var N = DATA.length;
  /* relation matrix */
  function normS(s){ return s ? String(s).trim().toLowerCase() : ''; }
  var nameToGenres = {};
  DATA.forEach(function(e){
    ['ja', 'en'].forEach(function(L){
      var v = normS(e.n && e.n[L]);
      if (!v) return;
      (nameToGenres[v] = nameToGenres[v] || {})[gIdx[e.g]] = true;
    });
  });
  var shared = [], W = [], i, j;
  for (i = 0; i < G; i++){ shared.push(new Array(G).fill(0)); }
  Object.keys(nameToGenres).forEach(function(v){
    var arr = Object.keys(nameToGenres[v]).map(Number);
    for (var a = 0; a < arr.length; a++) for (var b = a + 1; b < arr.length; b++){
      shared[arr[a]][arr[b]]++; shared[arr[b]][arr[a]]++;
    }
  });
  var SAME_ROOM_W = 24, wMax = 0;
  for (i = 0; i < G; i++){
    W.push([]);
    for (j = 0; j < G; j++){
      W[i].push(i === j ? 0 : shared[i][j] + (roomOf[i] === roomOf[j] ? SAME_ROOM_W : 0));
      if (W[i][j] > wMax) wMax = W[i][j];
    }
  }
  if (!wMax) wMax = 1;
  var AREA_TOT = Math.PI * R_MAP * R_MAP;
  var areaT = count.map(function(n){ return AREA_TOT * n / N; });
  var radT = areaT.map(function(a){ return Math.sqrt(a / Math.PI); });
  /* rooms */
  var rooms = [], roomIndex = {};
  for (i = 0; i < G; i++){
    var r = roomOf[i];
    if (!(r in roomIndex)){ roomIndex[r] = rooms.length; rooms.push({ name: r, members: [], n: 0 }); }
    rooms[roomIndex[r]].members.push(i);
    rooms[roomIndex[r]].n += count[i];
  }
  var R2 = rooms.length;
  var roomW = rooms.map(function(){ return new Array(R2).fill(0); });
  for (i = 0; i < G; i++) for (j = 0; j < G; j++) roomW[roomIndex[roomOf[i]]][roomIndex[roomOf[j]]] += W[i][j];
  var roomRadT = rooms.map(function(rm){ return Math.sqrt(AREA_TOT * rm.n / N / Math.PI); });
  function greedyRing(items, wOf, nOf){
    var used = items.map(function(){ return false; });
    var ord = [], s0 = 0;
    items.forEach(function(_, ix){ if (nOf(ix) > nOf(s0)) s0 = ix; });
    ord.push(s0); used[s0] = true;
    while (ord.length < items.length){
      var last = ord[ord.length - 1], best = -1, bk = null;
      items.forEach(function(_, ix){
        if (used[ix]) return;
        var key = [wOf(last, ix), nOf(ix), -ix];
        if (!bk || key[0] > bk[0] || (key[0] === bk[0] && (key[1] > bk[1] || (key[1] === bk[1] && key[2] > bk[2])))){ best = ix; bk = key; }
      });
      ord.push(best); used[best] = true;
    }
    return ord;
  }
  var roomOrder = greedyRing(rooms, function(a, b){ return roomW[a][b]; }, function(ix){ return rooms[ix].n; });
  var roomC = new Array(R2);
  roomOrder.forEach(function(ri, k){
    var a = (k / R2) * Math.PI * 2 - Math.PI / 2;
    roomC[ri] = { x: Math.cos(a) * R_MAP * 0.52, z: Math.sin(a) * R_MAP * 0.52 };
  });
  (function roomForce(){
    var rwMax = 0;
    for (var a = 0; a < R2; a++) for (var b = 0; b < R2; b++) rwMax = Math.max(rwMax, roomW[a][b]);
    if (!rwMax) rwMax = 1;
    for (var it = 0; it < 500; it++){
      var damp = 0.15 * (1 - it / 800);
      var mv = roomC.map(function(){ return { x: 0, z: 0 }; });
      for (var a = 0; a < R2; a++) for (var b = a + 1; b < R2; b++){
        var dx = roomC[b].x - roomC[a].x, dz = roomC[b].z - roomC[a].z;
        var d = Math.max(1e-6, Math.hypot(dx, dz));
        var td = (roomRadT[a] + roomRadT[b]) * 1.30 * (1 - 0.5 * (roomW[a][b] / rwMax));
        var f = (d - td) / d * damp * (0.4 + 0.6 * (roomW[a][b] / rwMax) + 0.12);
        mv[a].x += dx * f; mv[a].z += dz * f;
        mv[b].x -= dx * f; mv[b].z -= dz * f;
      }
      for (var c = 0; c < R2; c++){
        roomC[c].x += mv[c].x - roomC[c].x * 0.004;
        roomC[c].z += mv[c].z - roomC[c].z * 0.004;
        var rr = Math.hypot(roomC[c].x, roomC[c].z);
        if (rr > R_MAP * 0.9){ roomC[c].x *= R_MAP * 0.9 / rr; roomC[c].z *= R_MAP * 0.9 / rr; }
      }
    }
  })();
  var seed = new Array(G);
  rooms.forEach(function(room, ri){
    var ms = room.members.slice().sort(function(a, b){ return count[b] - count[a] || a - b; });
    var c = roomC[ri], rr = roomRadT[ri];
    if (ms.length === 1){ seed[ms[0]] = { x: c.x, z: c.z }; return; }
    if (ms.length === 2){
      var off = rr * 0.34, a = Math.atan2(c.z, c.x) + Math.PI / 2;
      seed[ms[0]] = { x: c.x + Math.cos(a) * off, z: c.z + Math.sin(a) * off };
      seed[ms[1]] = { x: c.x - Math.cos(a) * off, z: c.z - Math.sin(a) * off };
      return;
    }
    seed[ms[0]] = { x: c.x, z: c.z };
    ms.slice(1).forEach(function(gi, k){
      var a = (k / (ms.length - 1)) * Math.PI * 2 - Math.PI / 2 + ri * 0.7;
      seed[gi] = { x: c.x + Math.cos(a) * rr * 0.52, z: c.z + Math.sin(a) * rr * 0.52 };
    });
  });
  function targetDist(a, b){
    var base = (radT[a] + radT[b]) * 1.32;
    var pull = 1 - 0.52 * (W[a][b] / wMax);
    if (roomOf[a] === roomOf[b]) pull *= 0.82;
    return base * pull;
  }
  (function genreForce(){
    for (var it = 0; it < 700; it++){
      var damp = 0.16 * (1 - it / 900);
      var mv = seed.map(function(){ return { x: 0, z: 0 }; });
      for (var a = 0; a < G; a++) for (var b = a + 1; b < G; b++){
        var dx = seed[b].x - seed[a].x, dz = seed[b].z - seed[a].z;
        var d = Math.max(1e-6, Math.hypot(dx, dz));
        var f = (d - targetDist(a, b)) / d * damp * (0.35 + 0.65 * (W[a][b] / wMax) + 0.15);
        mv[a].x += dx * f; mv[a].z += dz * f;
        mv[b].x -= dx * f; mv[b].z -= dz * f;
      }
      for (var c = 0; c < G; c++){
        seed[c].x += mv[c].x - seed[c].x * 0.004;
        seed[c].z += mv[c].z - seed[c].z * 0.004;
        var rr = Math.hypot(seed[c].x, seed[c].z);
        if (rr > R_MAP * 0.97){ seed[c].x *= R_MAP * 0.97 / rr; seed[c].z *= R_MAP * 0.97 / rr; }
      }
    }
  })();
  /* same-room re-seat, anchored on the largest member */
  rooms.forEach(function(room){
    var ms = room.members.slice().sort(function(a, b){ return count[b] - count[a] || a - b; });
    if (ms.length < 2) return;
    var ri = roomIndex[room.name];
    var cx = 0, cz = 0;
    ms.forEach(function(ix){ cx += seed[ix].x; cz += seed[ix].z; });
    cx /= ms.length; cz /= ms.length;
    if (ms.length === 2){
      var a = Math.atan2(seed[ms[1]].z - seed[ms[0]].z, seed[ms[1]].x - seed[ms[0]].x);
      var off = roomRadT[ri] * 0.34;
      seed[ms[0]] = { x: cx - Math.cos(a) * off, z: cz - Math.sin(a) * off };
      seed[ms[1]] = { x: cx + Math.cos(a) * off, z: cz + Math.sin(a) * off };
      return;
    }
    cx = seed[ms[0]].x; cz = seed[ms[0]].z;
    var rest = ms.slice(1).map(function(ix){
      return { i: ix, a: Math.atan2(seed[ix].z - cz, seed[ix].x - cx) };
    }).sort(function(p, q){ return p.a - q.a; });
    seed[ms[0]] = { x: cx, z: cz };
    rest.forEach(function(p, k){
      var a = rest[0].a + (k / rest.length) * Math.PI * 2;
      seed[p.i] = { x: cx + Math.cos(a) * roomRadT[ri] * 0.5, z: cz + Math.sin(a) * roomRadT[ri] * 0.5 };
    });
  });
  /* tethered settle: same-room pairs may not drift far past their re-seat distance */
  var homeDist = {};
  for (i = 0; i < G; i++) for (j = i + 1; j < G; j++){
    if (roomOf[i] === roomOf[j]) homeDist[i + '|' + j] = Math.hypot(seed[j].x - seed[i].x, seed[j].z - seed[i].z);
  }
  (function settle(){
    for (var it = 0; it < 160; it++){
      var damp = 0.05;
      var mv = seed.map(function(){ return { x: 0, z: 0 }; });
      for (var a = 0; a < G; a++) for (var b = a + 1; b < G; b++){
        var dx = seed[b].x - seed[a].x, dz = seed[b].z - seed[a].z;
        var d = Math.max(1e-6, Math.hypot(dx, dz));
        var f = (d - targetDist(a, b)) / d * damp * (0.35 + 0.65 * (W[a][b] / wMax) + 0.15);
        mv[a].x += dx * f; mv[a].z += dz * f;
        mv[b].x -= dx * f; mv[b].z -= dz * f;
      }
      for (var a2 = 0; a2 < G; a2++) for (var b2 = a2 + 1; b2 < G; b2++){
        var hd = homeDist[a2 + '|' + b2];
        if (!hd) continue;
        var dx2 = seed[b2].x - seed[a2].x, dz2 = seed[b2].z - seed[a2].z;
        var d2 = Math.max(1e-6, Math.hypot(dx2, dz2));
        if (d2 > hd * 1.2){
          var f2 = (d2 - hd) / d2 * 0.05;
          mv[a2].x += dx2 * f2; mv[a2].z += dz2 * f2;
          mv[b2].x -= dx2 * f2; mv[b2].z -= dz2 * f2;
        }
      }
      for (var c = 0; c < G; c++){
        var ml = Math.hypot(mv[c].x, mv[c].z), cap = 0.35;
        if (ml > cap){ mv[c].x *= cap / ml; mv[c].z *= cap / ml; }
        seed[c].x += mv[c].x; seed[c].z += mv[c].z;
      }
    }
  })();
  function enforceSeparation(){
    for (var a = 0; a < G; a++) for (var b = a + 1; b < G; b++){
      var floor = Math.max(10, 0.30 * (radT[a] + radT[b]));
      var dx = seed[b].x - seed[a].x, dz = seed[b].z - seed[a].z;
      var d = Math.hypot(dx, dz);
      if (d < floor){
        if (d < 1e-6){ var an = ((a * 37 + b * 91) % 628) / 100; dx = Math.cos(an); dz = Math.sin(an); d = 1; }
        var push = (floor - d) / 2 + 0.01, ux = dx / d, uz = dz / d;
        seed[a].x -= ux * push; seed[a].z -= uz * push;
        seed[b].x += ux * push; seed[b].z += uz * push;
      }
    }
  }
  enforceSeparation();
  /* power diagram */
  function clipPoly(poly, nx, nz, c){
    var out = [];
    for (var q = 0; q < poly.length; q++){
      var A = poly[q], B = poly[(q + 1) % poly.length];
      var da = nx * A.x + nz * A.z - c, db = nx * B.x + nz * B.z - c;
      if (da <= 0) out.push(A);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)){
        var t = da / (da - db);
        out.push({ x: A.x + (B.x - A.x) * t, z: A.z + (B.z - A.z) * t });
      }
    }
    return out;
  }
  function discPoly(r, seg){
    var p = [];
    for (var q = 0; q < seg; q++){ var a = q / seg * Math.PI * 2; p.push({ x: Math.cos(a) * r, z: Math.sin(a) * r }); }
    return p;
  }
  function polyArea(p){
    var a = 0;
    for (var q = 0; q < p.length; q++){ var B = p[(q + 1) % p.length]; a += p[q].x * B.z - B.x * p[q].z; }
    return a / 2;
  }
  function polyCentroid(p){
    var a = 0, cx = 0, cz = 0;
    for (var q = 0; q < p.length; q++){
      var B = p[(q + 1) % p.length];
      var cr = p[q].x * B.z - B.x * p[q].z;
      a += cr; cx += (p[q].x + B.x) * cr; cz += (p[q].z + B.z) * cr;
    }
    a /= 2;
    if (Math.abs(a) < 1e-9) return { x: 0, z: 0 };
    return { x: cx / (6 * a), z: cz / (6 * a) };
  }
  function computeCells(wts){
    var cells = [];
    for (var a = 0; a < G; a++){
      var poly = discPoly(R_MAP, 128);
      for (var b = 0; b < G && poly.length; b++){
        if (b === a) continue;
        var nx = 2 * (seed[b].x - seed[a].x), nz = 2 * (seed[b].z - seed[a].z);
        var c = (seed[b].x * seed[b].x + seed[b].z * seed[b].z - seed[a].x * seed[a].x - seed[a].z * seed[a].z) - wts[b] + wts[a];
        if (Math.abs(nx) < 1e-12 && Math.abs(nz) < 1e-12){ if (c < 0) poly = []; continue; }
        poly = clipPoly(poly, nx, nz, c);
      }
      cells.push(poly);
    }
    return cells;
  }
  var wts = new Array(G).fill(0);
  var cells = null;
  /* Area fitting (rewritten 2026-12-24). The previous rule — a fixed
     absolute gain, w += (target - area) * 0.55 — was not scale-free:
     early errors are huge next to a small territory's target, so one
     step could swing a weight by tens of thousands and wipe out many
     small cells at once; once empty, the tiny per-step boost could
     never lift a cell back against its neighbours' weight scale, the
     fit plateaued with a dozen-plus empty cells, and the best-snapshot
     guard kept the unfitted initial state (worst area error 24x on the
     35-genre data in some engines, while other engines converged by
     luck — the trajectory is chaotic, so the rule itself had to go).
     The step is now scaled by each cell's true sensitivity
     dA/dw = sum over shared borders of borderLength / (2*seedDistance)
     (a diagonal Newton step on the concave area functional, damped),
     and an empty cell is resurrected exactly: its weight is lifted
     until its own seed wins its own point against every neighbour,
     plus its target radius squared. Keep the best snapshot seen and
     stop as soon as it reaches the target tolerance — a data refresh
     must never ship a diverged layout. The layout cache key moves to
     vocab-territory-v2 with this rewrite: snapshots stored by the old
     rule may hold the diverged fit itself and must not be reused. */
  var fitBest = null, fitBestErr = Infinity;
  function cellSens(cs){
    var S = new Array(G).fill(0);
    for (var a = 0; a < G; a++){
      var poly = cs[a];
      if (!poly.length) continue;
      var pa = seed[a];
      for (var q = 0; q < poly.length; q++){
        var A = poly[q], B = poly[(q + 1) % poly.length];
        var mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2;
        var pi = (mx - pa.x) * (mx - pa.x) + (mz - pa.z) * (mz - pa.z) - wts[a];
        var bj = -1, bd = Infinity;
        for (var b = 0; b < G; b++){
          if (b === a) continue;
          var pb = seed[b];
          var pj = (mx - pb.x) * (mx - pb.x) + (mz - pb.z) * (mz - pb.z) - wts[b];
          var dd = Math.abs(pj - pi);
          if (dd < bd){ bd = dd; bj = b; }
        }
        if (bj < 0 || bd > 1e-4 * (1 + Math.abs(pi))) continue; /* disc-boundary edge */
        var d = Math.hypot(seed[bj].x - pa.x, seed[bj].z - pa.z);
        if (d < 1e-6) continue;
        S[a] += Math.hypot(B.x - A.x, B.z - A.z) / (2 * d);
      }
    }
    return S;
  }
  function fitUpdate(cs){
    var S = cellSens(cs);
    var cap = 0.35 * R_MAP * R_MAP;
    for (var a = 0; a < G; a++){
      var ar = Math.abs(polyArea(cs[a]));
      if (!cs[a].length || ar < 1){
        var need = -Infinity;
        for (var b = 0; b < G; b++){
          if (b === a) continue;
          var dx = seed[b].x - seed[a].x, dz = seed[b].z - seed[a].z;
          var cand = wts[b] - (dx * dx + dz * dz);
          if (cand > need) need = cand;
        }
        wts[a] = need + radT[a] * radT[a];
      } else if (S[a] > 1e-9){
        var dw = (areaT[a] - ar) / S[a] * 0.9;
        if (dw > cap) dw = cap; else if (dw < -cap) dw = -cap;
        wts[a] += dw;
      } else {
        wts[a] += (areaT[a] - ar) * 0.55;
      }
    }
  }
  function fitStep(){
    cells = computeCells(wts);
    var maxErr = 0, empty = 0;
    for (i = 0; i < G; i++){
      var ar = Math.abs(polyArea(cells[i]));
      if (!cells[i].length || ar < 1) empty++;
      maxErr = Math.max(maxErr, Math.abs(ar - areaT[i]) / areaT[i]);
    }
    if (empty === 0 && maxErr < fitBestErr){
      fitBestErr = maxErr;
      fitBest = { seed: seed.map(function(s){ return { x: s.x, z: s.z }; }), wts: wts.slice() };
    }
    fitUpdate(cells);
    return maxErr;
  }
  function fitDrift(){
    for (i = 0; i < G; i++){
      if (!cells[i].length) continue;
      var cen = polyCentroid(cells[i]);
      seed[i].x += (cen.x - seed[i].x) * 0.05;
      seed[i].z += (cen.z - seed[i].z) * 0.05;
    }
  }
  var fitErr = Infinity;
  for (var it2 = 0; it2 < 500; it2++){
    fitErr = fitStep();
    if (it2 % 5 === 4) fitDrift();
    if (fitBestErr <= 0.03) break;
  }
  for (var it3 = 0; it3 < 1500 && fitBestErr > 0.03; it3++){
    fitErr = fitStep();
    if (it3 % 5 === 4) fitDrift();
  }
  if (fitBest){
    fitBest.seed.forEach(function(v, ix){ seed[ix].x = v.x; seed[ix].z = v.z; });
    fitBest.wts.forEach(function(v, ix){ wts[ix] = v; });
  }
  cells = computeCells(wts);
  /* adjacency repair for the strongest pairs (w >= 20), with backtracking */
  function segDistR(p, A, B){
    var vx = B.x - A.x, vz = B.z - A.z;
    var t = Math.max(0, Math.min(1, ((p.x - A.x) * vx + (p.z - A.z) * vz) / (vx * vx + vz * vz || 1)));
    return Math.hypot(p.x - (A.x + vx * t), p.z - (A.z + vz * t));
  }
  function polyMinDistR(p, q){
    var m = Infinity, a, b;
    for (a = 0; a < p.length; a++) for (b = 0; b < q.length; b++) m = Math.min(m, segDistR(p[a], q[b], q[(b + 1) % q.length]));
    for (a = 0; a < q.length; a++) for (b = 0; b < p.length; b++) m = Math.min(m, segDistR(q[a], p[b], p[(b + 1) % p.length]));
    return m;
  }
  function strongPairs(){
    var out = [];
    for (var a = 0; a < G; a++) for (var b = a + 1; b < G; b++) if (W[a][b] >= 20) out.push([a, b]);
    return out;
  }
  function stateScore(cs){
    var adjN = 0;
    strongPairs().forEach(function(pr){
      if (cs[pr[0]].length && cs[pr[1]].length && polyMinDistR(cs[pr[0]], cs[pr[1]]) < 0.75) adjN++;
    });
    var maxErr = 0, empty = 0;
    for (var a = 0; a < G; a++){
      var ar = Math.abs(polyArea(cs[a]));
      if (!cs[a].length || ar < 1) empty++;
      maxErr = Math.max(maxErr, Math.abs(ar - areaT[a]) / areaT[a]);
    }
    return { adjN: adjN, maxErr: maxErr, empty: empty };
  }
  function snapshot(){ return { seed: seed.map(function(s){ return { x: s.x, z: s.z }; }), wts: wts.slice() }; }
  function restore(s){
    s.seed.forEach(function(v, ix){ seed[ix].x = v.x; seed[ix].z = v.z; });
    s.wts.forEach(function(v, ix){ wts[ix] = v; });
  }
  function refit(n){
    for (var q = 0; q < n; q++){
      var cs = computeCells(wts);
      fitUpdate(cs);
    }
    return computeCells(wts);
  }
  var bestSnap = snapshot(), bestScore = stateScore(cells);
  for (var round = 0; round < 24; round++){
    var missing = strongPairs().filter(function(pr){
      return !(cells[pr[0]].length && cells[pr[1]].length && polyMinDistR(cells[pr[0]], cells[pr[1]]) < 0.75);
    });
    if (!missing.length) break;
    var pre = snapshot();
    missing.forEach(function(pr){
      var a = pr[0], b = pr[1];
      var big = areaT[a] >= areaT[b] ? a : b, small = big === a ? b : a;
      var mx = (seed[small].x - seed[big].x) * 0.03, mz = (seed[small].z - seed[big].z) * 0.03;
      seed[big].x += mx; seed[big].z += mz;
      if (areaT[small] > AREA_TOT * 0.03){ seed[small].x -= mx * 0.5; seed[small].z -= mz * 0.5; }
    });
    enforceSeparation();
    cells = refit(220);
    var sc = stateScore(cells);
    var better = sc.empty === 0 && sc.maxErr <= 0.12 && (sc.adjN > bestScore.adjN || (sc.adjN === bestScore.adjN && sc.maxErr < bestScore.maxErr));
    if (better){ bestScore = sc; bestSnap = snapshot(); }
    else { restore(pre); cells = computeCells(wts); break; }
  }
  restore(bestSnap);
  cells = computeCells(wts);
  /* assemble */
  var genres = GENRE_ORDER.map(function(k, ix){
    var poly = cells[ix];
    return {
      k: k, n: count[ix], seed: { x: seed[ix].x, z: seed[ix].z }, w: wts[ix],
      poly: poly, cent: poly.length ? polyCentroid(poly) : { x: seed[ix].x, z: seed[ix].z },
      area: Math.abs(polyArea(poly)), areaT: areaT[ix]
    };
  });
  var byKey = {};
  genres.forEach(function(g){ byKey[g.k] = g; });
  /* adjacency from shared borders */
  var adj = genres.map(function(){ return []; });
  for (i = 0; i < G; i++) for (j = i + 1; j < G; j++){
    if (cells[i].length && cells[j].length && polyMinDistR(cells[i], cells[j]) < 0.75){ adj[i].push(j); adj[j].push(i); }
  }
  genres.forEach(function(g, ix){ g.adj = adj[ix].map(function(jx){ return GENRE_ORDER[jx]; }); });
  return {
    genres: genres, byKey: byKey, mapR: R_MAP, W: W, shared: shared,
    fingerprint: layoutFingerprint(count)
  };
}
function layoutFingerprint(count){
  var h = 0x811c9dc5;
  var s = DATA.length + '|' + count.join(',');
  for (var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = (h * 0x01000193) >>> 0; }
  DATA.forEach(function(e){ h = (h ^ (hash01(e.vid) * 4294967296 | 0)) >>> 0; h = ((h << 5) - h + 7) >>> 0; });
  return h.toString(36) + '-' + DATA.length;
}
function loadLayout(){
  var count = GENRE_ORDER.map(function(k){ return byGenre[k].length; });
  var fp = layoutFingerprint(count);
  try {
    var raw = localStorage.getItem('vocab-territory-v2');
    if (raw){
      var cached = JSON.parse(raw);
      if (cached && cached.fp === fp && cached.genres && cached.genres.length === GENRE_ORDER.length){
        /* rebuild polygons from cached seeds+weights (cheap, exact) */
        layout = rebuildFromCache(cached);
        if (layout) return layout;
      }
    }
  } catch (e) { /* cache is an optimisation only */ }
  layout = computeLayout();
  try {
    localStorage.setItem('vocab-territory-v2', JSON.stringify({
      fp: layout.fingerprint,
      genres: layout.genres.map(function(g){
        return { k: g.k, sx: +g.seed.x.toFixed(2), sz: +g.seed.z.toFixed(2), w: +g.w.toFixed(1), adj: g.adj || [] };
      })
    }));
  } catch (e) { /* storage full/blocked: compute again next time */ }
  return layout;
}
function rebuildFromCache(cached){
  /* seeds + weights fully determine the power cells; recompute them with
     the same clipping code path as computeLayout. */
  var G = GENRE_ORDER.length;
  var seed = cached.genres.map(function(g){ return { x: g.sx, z: g.sz }; });
  var wts = cached.genres.map(function(g){ return g.w; });
  var count = GENRE_ORDER.map(function(k){ return byGenre[k].length; });
  var AREA_TOT = Math.PI * R_MAP * R_MAP;
  function clipPoly(poly, nx, nz, c){
    var out = [];
    for (var q = 0; q < poly.length; q++){
      var A = poly[q], B = poly[(q + 1) % poly.length];
      var da = nx * A.x + nz * A.z - c, db = nx * B.x + nz * B.z - c;
      if (da <= 0) out.push(A);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)){
        var t = da / (da - db);
        out.push({ x: A.x + (B.x - A.x) * t, z: A.z + (B.z - A.z) * t });
      }
    }
    return out;
  }
  function polyArea(p){
    var a = 0;
    for (var q = 0; q < p.length; q++){ var B = p[(q + 1) % p.length]; a += p[q].x * B.z - B.x * p[q].z; }
    return a / 2;
  }
  function polyCentroid(p){
    var a = 0, cx = 0, cz = 0;
    for (var q = 0; q < p.length; q++){
      var B = p[(q + 1) % p.length];
      var cr = p[q].x * B.z - B.x * p[q].z;
      a += cr; cx += (p[q].x + B.x) * cr; cz += (p[q].z + B.z) * cr;
    }
    a /= 2;
    if (Math.abs(a) < 1e-9) return { x: 0, z: 0 };
    return { x: cx / (6 * a), z: cz / (6 * a) };
  }
  var genres = GENRE_ORDER.map(function(k, ix){
    var poly = [];
    var start = [];
    for (var q = 0; q < 96; q++){ var an = q / 96 * Math.PI * 2; start.push({ x: Math.cos(an) * R_MAP, z: Math.sin(an) * R_MAP }); }
    poly = start;
    for (var b = 0; b < G && poly.length; b++){
      if (b === ix) continue;
      var nx = 2 * (seed[b].x - seed[ix].x), nz = 2 * (seed[b].z - seed[ix].z);
      var c = (seed[b].x * seed[b].x + seed[b].z * seed[b].z - seed[ix].x * seed[ix].x - seed[ix].z * seed[ix].z) - wts[b] + wts[ix];
      if (Math.abs(nx) < 1e-12 && Math.abs(nz) < 1e-12){ if (c < 0) poly = []; continue; }
      poly = clipPoly(poly, nx, nz, c);
    }
    return {
      k: k, n: count[ix], seed: seed[ix], w: wts[ix], poly: poly,
      cent: poly.length ? polyCentroid(poly) : { x: seed[ix].x, z: seed[ix].z },
      area: Math.abs(polyArea(poly)), areaT: AREA_TOT * count[ix] / DATA.length, adj: cached.genres[ix].adj || []
    };
  });
  if (genres.some(function(g){ return !g.poly.length; })) return null;
  var byKey = {};
  genres.forEach(function(g){ byKey[g.k] = g; });
  return { genres: genres, byKey: byKey, mapR: R_MAP, W: null, shared: null, fingerprint: cached.fp, fromCache: true };
}

/* entry positions: inside the genre's territory — radial band by language
   count around the territory centroid, radius measured along the ray to
   the polygon edge, so every word stays inside its own territory. */
var POS = new Float32Array(DATA.length * 3);
var META = new Array(DATA.length);
function rayEdgeDist(cent, poly, ux, uz){
  var best = Infinity;
  for (var i = 0; i < poly.length; i++){
    var A = poly[i], B = poly[(i + 1) % poly.length];
    var ex = B.x - A.x, ez = B.z - A.z;
    var den = ux * ez - uz * ex;
    if (Math.abs(den) < 1e-12) continue;
    var ax = A.x - cent.x, az = A.z - cent.z;
    var t = (ax * ez - az * ex) / den;
    var s = (ax * uz - az * ux) / den;
    if (t > 0 && s >= 0 && s <= 1 && t < best) best = t;
  }
  return best;
}
function computePositions(){
  DATA.forEach(function(e, idx){
    META[idx] = { vid: e.vid, g: e.g, c: langCount(e), s: (e.s == null ? '' : String(e.s)) };
  });
  GENRE_ORDER.forEach(function(k){
    var terr = layout.byKey[k];
    var list = byGenre[k].map(function(e){ return DATA.indexOf(e); });
    list.sort(function(a, b){
      if (META[b].c !== META[a].c) return META[b].c - META[a].c;
      return vidNum(META[a].vid) - vidNum(META[b].vid);
    });
    list.forEach(function(idx, i){
      var e = DATA[idx], c = META[idx].c;
      var bandLo = (10 - c) / 10, bandHi = (11 - c) / 10;
      var frac = bandLo + hash01(e.vid + '#r') * (bandHi - bandLo);
      if (frac > 0.97) frac = 0.97;
      var ang = i * 2.399963229728653 + hash01(e.vid) * 0.9;
      var ux = Math.cos(ang), uz = Math.sin(ang);
      var edge = rayEdgeDist(terr.cent, terr.poly, ux, uz);
      if (!isFinite(edge)) edge = 0;
      var rad = frac * edge * 0.96;
      POS[idx * 3]     = terr.cent.x + ux * rad;
      POS[idx * 3 + 1] = heightFor(e);
      POS[idx * 3 + 2] = terr.cent.z + uz * rad;
    });
  });
}

/* ---------------- DOM ---------------- */
var root = document.getElementById('mapView');
var SVG_DASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8h8"/><path d="M1 12h11"/><path d="M2 16h8"/><path d="M16 5l6 7-6 7"/></svg>';
root.innerHTML =
  '<div class="vm-stage"></div>' +
  '<div class="vm-top">' +
    '<div class="vm-seg" role="tablist">' +
      '<button class="vm-btn vm-on" data-vm="over"></button>' +
      '<button class="vm-btn" data-vm="walk"></button>' +
    '</div>' +
    '<div class="vm-topright">' +
      '<button class="vm-btn" data-vm="full"></button>' +
      '<button class="vm-btn" data-vm="close"></button>' +
    '</div>' +
  '</div>' +
  '<div class="vm-pair"><span class="vm-pairlab"></span><span class="vm-pairsel"><select class="vm-sel" id="vmPairA"></select><select class="vm-sel" id="vmPairB"></select></span><span class="vm-paircount"></span></div>' +
  '<div class="vm-hint"></div>' +
  '<div class="vm-walkhint"></div>' +
  '<canvas class="vm-minimap" width="300" height="300"></canvas>' +
  '<div class="vm-stick"><div class="vm-knob"></div></div>' +
  '<button class="vm-dash" type="button">' + SVG_DASH + '<span class="vm-dashlab"></span></button>' +
  '<div class="vm-fullmap" hidden><canvas class="vm-fullcanvas" width="680" height="680"></canvas><button class="vm-fullx" type="button" aria-label="×">×</button></div>' +
  '<div class="vm-basis"></div>' +
  '<div class="vm-card" hidden>' +
    '<button class="vm-cardx" aria-label="×">×</button>' +
    '<div class="vm-cgenre"></div>' +
    '<div class="vm-cword"></div>' +
    '<div class="vm-clearn"></div>' +
    '<div class="vm-cmeta"></div>' +
    '<button class="vm-cdetail"></button>' +
  '</div>' +
  '<div class="vm-loading"></div>';
var $ = function(sel){ return root.querySelector(sel); };
var stageEl = $('.vm-stage'), cardEl = $('.vm-card');

/* ---------------- three.js scene ---------------- */
var renderer, scene, camera, points, glowSprite, pillarLines, rafId = null, built = false;
var baseColor = new Float32Array(DATA.length * 3);
var baseSize = new Float32Array(DATA.length);
var pairA = null, pairB = null, pairActive = false;
var labelSprites = [];
function hexRGB(hex){
  var n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
function buildScene(){
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  stageEl.appendChild(renderer.domElement);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0B1026);
  scene.fog = new THREE.Fog(0x0B1026, R_MAP * 1.7, R_MAP * 6.2);
  camera = new THREE.PerspectiveCamera(58, 1, 0.5, R_MAP * 10);
  over.dist = fitDist();

  var geo = new THREE.BufferGeometry();
  var colors = new Float32Array(DATA.length * 3);
  var alphas = new Float32Array(DATA.length);
  var sizes = new Float32Array(DATA.length);
  DATA.forEach(function(e, i){
    var g = GN[e.g], rgb = hexRGB(g.c || '#FFFFFF');
    var c = META[i].c, mix = 0.05 + 0.38 * (c / 10);
    baseColor[i * 3]     = rgb[0] + (1 - rgb[0]) * mix;
    baseColor[i * 3 + 1] = rgb[1] + (1 - rgb[1]) * mix;
    baseColor[i * 3 + 2] = rgb[2] + (1 - rgb[2]) * mix;
    colors[i * 3] = baseColor[i * 3]; colors[i * 3 + 1] = baseColor[i * 3 + 1]; colors[i * 3 + 2] = baseColor[i * 3 + 2];
    alphas[i] = 0.42 + 0.45 * (c / 10);
    baseSize[i] = 7 + c * 1.1;
    sizes[i] = baseSize[i];
  });
  geo.setAttribute('position', new THREE.BufferAttribute(POS, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  var mat = new THREE.ShaderMaterial({
    uniforms: { uPR: { value: Math.min(window.devicePixelRatio || 1, 2) } },
    vertexShader: [
      'attribute vec3 aColor; attribute float aAlpha; attribute float aSize;',
      'varying vec3 vColor; varying float vAlpha; uniform float uPR;',
      'void main(){ vColor = aColor; vAlpha = aAlpha;',
      ' vec4 mv = modelViewMatrix * vec4(position, 1.0);',
      ' float ps = aSize * uPR * (340.0 / -mv.z);',
      ' gl_PointSize = clamp(ps, 1.5 * uPR, 90.0 * uPR);',
      ' gl_Position = projectionMatrix * mv; }'
    ].join('\n'),
    fragmentShader: [
      'varying vec3 vColor; varying float vAlpha;',
      'void main(){ vec2 uv = gl_PointCoord - vec2(0.5); float d = length(uv);',
      ' float a = smoothstep(0.5, 0.06, d) * vAlpha; if (a < 0.012) discard;',
      ' gl_FragColor = vec4(vColor, a); }'
    ].join('\n'),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  /* light pillars: in walk mode each word stands in the space as a thin
     pillar of light rising from the ground to the word's height, so the
     words are objects you walk among, not paint on the floor. */
  var pGeo = new THREE.BufferGeometry();
  var pPos = new Float32Array(DATA.length * 6);
  var pCol = new Float32Array(DATA.length * 6);
  DATA.forEach(function(e, i){
    var rgb = hexRGB(GN[e.g].c || '#FFFFFF');
    pPos[i * 6] = POS[i * 3]; pPos[i * 6 + 1] = 0; pPos[i * 6 + 2] = POS[i * 3 + 2];
    pPos[i * 6 + 3] = POS[i * 3]; pPos[i * 6 + 4] = POS[i * 3 + 1]; pPos[i * 6 + 5] = POS[i * 3 + 2];
    pCol[i * 6] = rgb[0] * 0.25; pCol[i * 6 + 1] = rgb[1] * 0.25; pCol[i * 6 + 2] = rgb[2] * 0.25;
    pCol[i * 6 + 3] = rgb[0]; pCol[i * 6 + 4] = rgb[1]; pCol[i * 6 + 5] = rgb[2];
  });
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  pillarLines = new THREE.LineSegments(pGeo, new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.4, depthWrite: false
  }));
  pillarLines.frustumCulled = false;
  pillarLines.visible = false;
  scene.add(pillarLines);

  /* ---- 3D quality pass (2026-12-24): the ground disc and territory
     fills are the map's only lit surfaces (words are shader points,
     pillars are lines, labels are sprites — those have no material
     lighting to upgrade). Give them real lights, per-material
     roughness and a code-generated grain texture with bump, at the
     same colours / opacities as before. ---- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.92));
  var groundLight = new THREE.DirectionalLight(0xffffff, 0.25);
  groundLight.position.set(R_MAP * 0.6, R_MAP, R_MAP * 0.3);
  scene.add(groundLight);
  function groundGrainCanvas(){
    var cv = document.createElement('canvas'); cv.width = cv.height = 512;
    var c = cv.getContext('2d');
    c.fillStyle = '#0E1434'; c.fillRect(0, 0, 512, 512);
    var sd = 987654321;
    function rnd(){ sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }
    for (var i = 0; i < 90; i++){
      var x = rnd() * 512, y = rnd() * 512, r = 20 + rnd() * 90;
      var g2 = c.createRadialGradient(x, y, 0, x, y, r);
      var tone = rnd() < 0.6 ? '70,90,160' : '16,20,48';
      g2.addColorStop(0, 'rgba(' + tone + ',' + (0.05 + rnd() * 0.08).toFixed(3) + ')');
      g2.addColorStop(1, 'rgba(' + tone + ',0)');
      c.fillStyle = g2; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
    }
    for (var j = 0; j < 5200; j++){
      c.fillStyle = 'rgba(200,215,255,' + (0.03 + rnd() * 0.09).toFixed(3) + ')';
      c.fillRect(rnd() * 512, rnd() * 512, 1.4, 1.4);
    }
    return cv;
  }
  var grainCv = groundGrainCanvas();
  var discTex = new THREE.CanvasTexture(grainCv);
  var fillBump = new THREE.CanvasTexture(grainCv);
  fillBump.wrapS = fillBump.wrapT = THREE.RepeatWrapping;
  fillBump.repeat.set(0.02, 0.02);

  /* ground disc */
  var disc = new THREE.Mesh(
    new THREE.CircleGeometry(R_MAP * 1.1, 160),
    new THREE.MeshStandardMaterial({ map: discTex, bumpMap: discTex, bumpScale: 0.5,
      roughness: 1.0, metalness: 0.0, transparent: true, opacity: 0.85 })
  );
  disc.rotation.x = -Math.PI / 2; disc.position.y = -0.6;
  scene.add(disc);

  /* territories: filled polygon + border, from the power diagram */
  layout.genres.forEach(function(t){
    var g = GN[t.k];
    if (!t.poly.length) return;
    var shape = new THREE.Shape();
    t.poly.forEach(function(p, ix){
      if (ix === 0) shape.moveTo(p.x, -p.z); else shape.lineTo(p.x, -p.z);
    });
    shape.closePath();
    var fill = new THREE.Mesh(
      new THREE.ShapeGeometry(shape),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(g.c), bumpMap: fillBump, bumpScale: 0.35,
        roughness: 0.95, metalness: 0.0, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide })
    );
    fill.rotation.x = -Math.PI / 2; fill.position.y = 0.1;
    scene.add(fill);
    var pts = t.poly.map(function(p){ return new THREE.Vector3(p.x, 0.3, p.z); });
    var ring = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: new THREE.Color(g.c), transparent: true, opacity: 0.55 })
    );
    scene.add(ring);
    /* territory label */
    var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
    var cx2 = cv.getContext('2d');
    cx2.font = '700 88px sans-serif'; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
    cx2.shadowColor = 'rgba(0,0,0,0.9)'; cx2.shadowBlur = 20;
    cx2.fillStyle = '#F2ECDC';
    cx2.fillText((g.n[curLang()] || g.n.en || t.k), 512, 88);
    cx2.font = '400 64px sans-serif'; cx2.fillStyle = 'rgba(242,236,220,0.75)';
    cx2.fillText(t.n.toLocaleString() + ' ' + (window.VOCAB_UI.wordsUnit[curLang()] || 'words'), 512, 184);
    var tex = new THREE.CanvasTexture(cv);
    var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    var w = Math.max(30, Math.min(175, Math.sqrt(t.area) * 0.58));
    spr.scale.set(w, w / 4, 1);
    spr.position.set(t.cent.x, heightInfo[t.k].maxH + 17, t.cent.z);
    spr.name = 'label-' + t.k;
    scene.add(spr);
    labelSprites.push({ key: t.k, sprite: spr, w: w, h: w / 4 });
  });

  /* selection glow (soft sprite, not a ring) */
  var gc = document.createElement('canvas'); gc.width = gc.height = 256;
  var g2 = gc.getContext('2d');
  var grad = g2.createRadialGradient(128, 128, 4, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,214,110,0.95)');
  grad.addColorStop(0.35, 'rgba(255,190,80,0.45)');
  grad.addColorStop(1, 'rgba(255,190,80,0)');
  g2.fillStyle = grad; g2.fillRect(0, 0, 256, 256);
  glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glowSprite.visible = false;
  scene.add(glowSprite);

  built = true;
  resize();
}

/* ---------------- camera control ---------------- */
var viewMode = 'over';
function fitDist(){
  var w = root.clientWidth || window.innerWidth, h = root.clientHeight || window.innerHeight;
  var aspect = Math.max(0.3, w / h);
  var t = Math.tan((58 / 2) * Math.PI / 180);
  var dH = R_MAP / (t * aspect), dV = R_MAP / t;
  /* portrait screens are width-starved: pull back until the edge
     territories' labels (which extend past their centroids) stay in frame */
  var fx = aspect >= 1 ? 0.78 : 1.0;
  return Math.max(dH * fx, dV * 0.78) * 1.06;
}
var over = { theta: 0.7, phi: 0.55, dist: 1200, tx: 0, ty: 0, tz: 0, vTheta: 0, vPhi: 0, vDist: 0 };
/* walk state — the shared museum walk system (PHOTOS/ART grammar):
   first person at eye height, velocity with eased acceleration,
   drag look (yaw + pitch), floating left stick, dash tiers. */
var EYE = 10;
var WALK_SPEED = 30, DASH_EDGE = 60, DASH_BUTTON = 90;
var walk = {
  x: 0, z: R_MAP * 0.9, yaw: 0, pitch: 0, vx: 0, vz: 0,
  joyX: 0, joyY: 0, joyOn: false, dashBtn: false, shift: false,
  keys: {}, glide: null
};
var tweens = [];
function tween(obj, prop, to, dur, done){
  tweens = tweens.filter(function(t){ return !(t.obj === obj && t.prop === prop); });
  tweens.push({ obj: obj, prop: prop, from: obj[prop], to: to, t: 0, dur: dur, done: done });
}
function stepTweens(dt){
  for (var i = tweens.length - 1; i >= 0; i--){
    var t = tweens[i]; t.t += dt;
    var f = Math.min(1, t.t / t.dur), e = 1 - Math.pow(1 - f, 3);
    t.obj[t.prop] = t.from + (t.to - t.from) * e;
    if (f >= 1){ tweens.splice(i, 1); if (t.done) t.done(); }
  }
}
function applyCamera(){
  if (viewMode === 'over'){
    var sp = Math.sin(over.phi), y = Math.cos(over.phi);
    camera.position.set(
      over.tx + over.dist * sp * Math.sin(over.theta),
      over.ty + over.dist * y,
      over.tz + over.dist * sp * Math.cos(over.theta));
    camera.lookAt(over.tx, over.ty, over.tz);
  } else {
    camera.position.set(walk.x, EYE, walk.z);
    var cp = Math.cos(walk.pitch);
    var look = new THREE.Vector3(
      walk.x - Math.sin(walk.yaw) * cp,
      EYE + Math.sin(walk.pitch),
      walk.z - Math.cos(walk.yaw) * cp);
    camera.lookAt(look);
  }
}
function resize(){
  if (!renderer) return;
  if (fsFallback) fitFallbackFrame();
  var w = root.clientWidth || window.innerWidth, h = root.clientHeight || window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
/* Refit on every geometry signal (2026-12-23): window resize alone misses
   device rotation in some WebViews and the mobile browser chrome
   show/hide cycle, so orientationchange and visualViewport resize feed
   the same refit. */
function refitSoon(){ resize(); setTimeout(resize, 60); setTimeout(resize, 300); }
window.addEventListener('resize', refitSoon);
window.addEventListener('orientationchange', refitSoon);
if (window.visualViewport) window.visualViewport.addEventListener('resize', refitSoon);
document.addEventListener('fullscreenchange', refitSoon);
document.addEventListener('webkitfullscreenchange', refitSoon);

/* Detail modal reparenting (fullscreen fix, same pattern as MEDICINE):
   #modalWrap is a sibling of #mapView in the page DOM, and app.js opens it
   there. While #mapView is the fullscreen element, only its subtree reaches
   the top layer, so the modal opened behind the map and could not be seen
   or tapped. While fullscreen is on, lend #modalWrap to #mapView; when
   fullscreen ends, put it back at its exact original parent + position.
   Safe for the modal's position:fixed CSS: measured in fullscreen,
   #mapView and its ancestors (body/html) all compute transform/filter/
   perspective to none, so the fixed containing block stays the viewport.
   Normal (non-fullscreen) DOM and behaviour are untouched. */
var modalWrapEl = document.getElementById('modalWrap');
var modalHome = null;   /* {parent, next} captured just before the first move */

/* Fullscreen, two paths (2026-12-23, same pattern as MEDICINE):
   1. native Fullscreen API (requestFullscreen / webkitRequestFullscreen);
   2. pseudo-fullscreen fallback for environments with no element
      fullscreen (iPhone Safari / in-app WebViews): the map is already a
      fixed inset-0 overlay, so the fallback pins it to the *visible*
      viewport (visualViewport / dvh sizing in vocab-map.css +
      fitFallbackFrame below), marks it .vm-fs-fallback, and arms a
      history entry so the device back button leaves it like native
      fullscreen. The z-index stays 1000 on purpose: the fixed STUDIO
      pill (#studioBtn, z-index 900) stays covered by the map on both
      paths, and #modalWrap (z-index 1200) — lent into the map root
      while either path is on — paints above the canvas.
   fsOn() is the single state every consumer (modal lending, the full
   button, closeMap) reads, so both paths behave identically. */
var fsFallback = false, fsHistArmed = false, fsSelfPop = false;
function fsNativeEl(){ return document.fullscreenElement || document.webkitFullscreenElement || null; }
function fsOn(){ return !!(fsNativeEl() || fsFallback); }
/* Route selection (2026-12-23, swipe-exit fix): (1) iOS / iPadOS
   Safari exits native fullscreen on a downward swipe from the top
   edge — a browser gesture no page code can suppress — and that
   swipe is this map's main drag, so on Apple touch devices the
   fallback frame is taken from the start. Detection is
   capability-based: iPadOS 13+ sends a desktop Mac UA, but its
   platform is MacIntel WITH multi-touch, while a real Mac reports
   maxTouchPoints 0. (2) A native request can also "succeed" in an
   in-app WebView while the map never actually fills the viewport,
   leaving the state claiming fullscreen over an embedded view
   (user report, 2026-12-23, COSMOS): entry is judged by measurement
   in enterFs below — if the map does not cover the visible viewport
   shortly after entry, the native route counts as failed and the
   fallback frame takes over, so fsOn() always matches reality. */
function fsTouchIOS(){
  var p = navigator.platform || '', ua = navigator.userAgent || '';
  if (/iP(hone|ad|od)/.test(p) || /iP(hone|ad|od)/.test(ua)) return true;
  return p === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1;
}
function fsCoversVp(el){
  if (!el) return false;
  var r = el.getBoundingClientRect();
  var vv = window.visualViewport;
  var W = vv ? vv.width : window.innerWidth, H = vv ? vv.height : window.innerHeight;
  return r.width >= W - 8 && r.height >= H - 8 && Math.abs(r.left) <= 8 && Math.abs(r.top) <= 8;
}
function fsDisplayFull(){ try{ return !window.matchMedia || window.matchMedia('(display-mode: fullscreen)').matches; }catch(e){ return true; } }
function fitFallbackFrame(){
  if (!fsFallback) return;
  var vv = window.visualViewport;
  if (vv){
    root.style.width = Math.round(vv.width) + 'px';
    root.style.height = Math.round(vv.height) + 'px';
  }
}
function syncModalHome(){
  if (!modalWrapEl) return;
  if (fsNativeEl() === root || fsFallback){
    if (modalWrapEl.parentNode !== root){
      if (!modalHome) modalHome = { parent: modalWrapEl.parentNode, next: modalWrapEl.nextSibling };
      root.appendChild(modalWrapEl);
    }
  } else if (modalHome && modalWrapEl.parentNode !== modalHome.parent){
    if (modalHome.next && modalHome.next.parentNode === modalHome.parent){
      modalHome.parent.insertBefore(modalWrapEl, modalHome.next);
    } else {
      modalHome.parent.appendChild(modalWrapEl);
    }
  }
}
document.addEventListener('fullscreenchange', syncModalHome);
document.addEventListener('webkitfullscreenchange', syncModalHome);
/* The full button's label is state display: it must read as the
   action it will actually perform, so it follows fsOn() on every
   transition (fallback enter/exit here, native transitions via the
   fullscreenchange listeners below). Measured 2026-12-23: the label
   stayed on the enter text while fullscreen was on. */

/* DC-F4 guard wiring (2026-12-25): while this map is fullscreen,
   LayerFSGuard owns all gestures; double-tap / guard reset restores the
   FULL default view (same values as the existing double-tap reset in
   overview; in walk mode the walk start state). */
function fsgResetVocab(){
  if (viewMode === 'over'){
    tween(over, 'theta', 0.7, 0.65); tween(over, 'phi', 0.55, 0.65);
    tween(over, 'dist', fitDist(), 0.65);
    tween(over, 'tx', 0, 0.65); tween(over, 'ty', 0, 0.65); tween(over, 'tz', 0, 0.65);
    deselect();
  } else setViewMode('walk');
}
/* DC-F4 guard wiring (2026-12-25): while this surface is fullscreen,
   LayerFSGuard owns all gestures (touch-action:none, iOS gesture
   suppression, overscroll/viewport lock, double-tap full reset).
   fsgOv records any document overflow the surface itself restored
   (fallback frames manage it too) so unlock never fights it. */
var fsgH = null, fsgFb = false, fsgOv = { h: null, b: null };
function fsgSync() {
  var on = fsOn();
  if (on) {
    if (!fsgH && window.LayerFSGuard) { fsgH = window.LayerFSGuard.lock(root, { onReset: function () { fsgResetVocab(); } }); fsgFb = fsFallback; fsgOv = { h: null, b: null }; }
    else if (fsgH) {
      if (fsFallback) fsgFb = true;
      var co = document.documentElement.style.overflow, cb = document.body ? document.body.style.overflow : '';
      if (co !== 'hidden') fsgOv.h = co;
      if (cb !== 'hidden') fsgOv.b = cb;
    }
  } else if (fsgH) {
    var h = fsgH; fsgH = null;
    var ph = document.documentElement.style.overflow, pb = document.body ? document.body.style.overflow : '';
    if (ph !== 'hidden') fsgOv.h = ph;
    if (pb !== 'hidden') fsgOv.b = pb;
    h.unlock();
    if (fsgOv.h != null) document.documentElement.style.overflow = fsgOv.h;
    if (fsgOv.b != null && document.body) document.body.style.overflow = fsgOv.b;
    fsgFb = false; fsgOv = { h: null, b: null };
  }
}
function syncFsBtn(){
  var b = root.querySelector('[data-vm="full"]');
  if (b) b.textContent = T(fsOn() ? 'fullExit' : 'full');
  fsgSync();
}
document.addEventListener('fullscreenchange', syncFsBtn);
document.addEventListener('webkitfullscreenchange', syncFsBtn);
function enterFsFallback(){
  if (fsFallback) return;
  fsFallback = true;
  root.classList.add('vm-fs-fallback');
  syncFsBtn();
  fitFallbackFrame();
  syncModalHome();
  try { history.pushState({ vmfs: true }, ''); fsHistArmed = true; } catch (e) {}
  refitSoon();
}
function exitFsFallback(fromPop){
  if (!fsFallback) return;
  fsFallback = false;
  root.classList.remove('vm-fs-fallback');
  syncFsBtn();
  root.style.width = ''; root.style.height = '';
  syncModalHome();
  if (fsHistArmed && !fromPop){
    fsHistArmed = false; fsSelfPop = true;
    try { history.back(); } catch (e) {}
  } else if (fromPop){ fsHistArmed = false; }
  refitSoon();
}
function enterFs(){
  if (fsOn()) return;
  if (fsTouchIOS()){ enterFsFallback(); return; }
  syncModalHome();
  var p = null;
  try {
    if (root.requestFullscreen) p = root.requestFullscreen();
    else if (root.webkitRequestFullscreen) p = root.webkitRequestFullscreen();
  } catch (e) { p = null; }
  if (p && p.catch) p.catch(function(){ enterFsFallback(); });
  else if (!root.requestFullscreen && !root.webkitRequestFullscreen) enterFsFallback();
  setTimeout(syncModalHome, 400);
  /* Reality check (see the route-selection note above): native
     engaged on paper but the map does not cover the viewport —
     leave native and take the fallback frame. */
  setTimeout(function(){
    if (fsFallback) return;
    if (fsNativeEl() === root && !(fsCoversVp(root) && fsDisplayFull())){
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      enterFsFallback();
    }
  }, 700);
}
function exitFs(){
  if (fsNativeEl()){
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  } else if (fsFallback){ exitFsFallback(false); }
}
window.addEventListener('popstate', function(){
  if (fsSelfPop){ fsSelfPop = false; return; }
  if (fsFallback) exitFsFallback(true);
});

/* ---------------- picking + selection card ---------------- */
var selected = -1;
function nameFor(e, want){
  if (e.n[want]) return { t: e.n[want], l: want };
  var order = ['en','ja','ko','es','fr','zh','zht','pt','de','it'];
  for (var i = 0; i < order.length; i++) if (e.n[order[i]]) return { t: e.n[order[i]], l: order[i] };
  return { t: '', l: want };
}
function handleTap(ev){
  if (!renderer) return;
  var p = stagePos(ev), best = -1, bestD = viewMode === 'walk' ? 36 : 30;
  var v = new THREE.Vector3();
  for (var i = 0; i < DATA.length; i++){
    v.set(POS[i * 3], POS[i * 3 + 1], POS[i * 3 + 2]).project(camera);
    if (v.z > 1 || v.z < -1) continue;
    var sx = (v.x * 0.5 + 0.5) * p.w, sy = (-v.y * 0.5 + 0.5) * p.h;
    var dd = Math.hypot(sx - p.x, sy - p.y);
    if (dd < bestD){ bestD = dd; best = i; }
  }
  if (best < 0){ deselect(); return; }
  if (best === selected){ openDetailFor(META[best].vid); return; }
  select(best);
}
function select(i){
  selected = i;
  var e = DATA[i], g = GN[e.g], lang = curLang(), learn = curLearn();
  var w = nameFor(e, lang), lw = e.n[learn];
  cardEl.querySelector('.vm-cgenre').textContent =
    (g.n[lang] || g.n.en) + ' · ' + (window.VOCAB_ROOM_NAMES[e.r] || e.r) + (e.s ? ' · ' + e.s : '');
  cardEl.querySelector('.vm-cword').textContent = w.t;
  cardEl.querySelector('.vm-clearn').textContent = (learn !== lang && lw)
    ? (window.VOCAB_LANG_NAMES[learn] + ': ' + lw) : '';
  var dots = LANGS.map(function(L){ return e.n[L] ? '●' : '○'; }).join(' ');
  cardEl.querySelector('.vm-cmeta').textContent =
    META[i].c + ' ' + T('langsSuffix') + '  ' + dots;
  cardEl.querySelector('.vm-cdetail').textContent = T('detail');
  cardEl.hidden = false;
  root.classList.add('vm-has-card');
  glowSprite.position.set(POS[i * 3], POS[i * 3 + 1], POS[i * 3 + 2]);
  glowSprite.visible = true;
  if (viewMode === 'over'){
    tween(over, 'tx', POS[i * 3], 0.7); tween(over, 'tz', POS[i * 3 + 2], 0.7);
    tween(over, 'ty', POS[i * 3 + 1], 0.7);
    tween(over, 'dist', Math.max(70, over.dist * 0.42), 0.7);
  } else {
    /* walk: glide to stand in front of the word (museum grammar) */
    var dx = POS[i * 3] - walk.x, dz = POS[i * 3 + 2] - walk.z;
    var L = Math.max(1, Math.hypot(dx, dz));
    var sx = POS[i * 3] - dx / L * 17, sz = POS[i * 3 + 2] - dz / L * 17;
    var p1 = clamp(Math.atan2(POS[i * 3 + 1] - EYE, 17), -0.3, 0.62);
    travelTo(sx, sz, POS[i * 3], POS[i * 3 + 2], p1);
  }
}
function deselect(){
  selected = -1;
  cardEl.hidden = true;
  root.classList.remove('vm-has-card');
  if (glowSprite) glowSprite.visible = false;
}
function openDetailFor(vid){
  var b = document.createElement('button');
  b.setAttribute('data-vid', vid);
  b.style.display = 'none';
  document.body.appendChild(b);
  b.click();
  b.remove();
}
cardEl.querySelector('.vm-cdetail').addEventListener('click', function(){
  if (selected >= 0) openDetailFor(META[selected].vid);
});
cardEl.querySelector('.vm-cardx').addEventListener('click', deselect);

/* ---------------- walk: glide (museum travelTo grammar) ---------------- */
function travelTo(tx, tz, faceX, faceZ, pitchTo){
  var dist = Math.hypot(tx - walk.x, tz - walk.z);
  var yaw1 = Math.atan2(-(faceX - tx), -(faceZ - tz));
  while (yaw1 - walk.yaw > Math.PI) yaw1 -= Math.PI * 2;
  while (yaw1 - walk.yaw < -Math.PI) yaw1 += Math.PI * 2;
  walk.glide = {
    x0: walk.x, z0: walk.z, y0: walk.yaw, p0: walk.pitch,
    x1: tx, z1: tz, y1: yaw1, p1: (pitchTo == null ? 0.02 : pitchTo),
    t: 0, dur: Math.max(0.35, Math.min(2.6, dist / 110))
  };
  walk.vx = 0; walk.vz = 0;
}
function stepGlide(dt){
  var G = walk.glide;
  if (!G) return;
  G.t += dt / G.dur;
  var k = G.t >= 1 ? 1 : 1 - Math.pow(1 - G.t, 3);
  walk.x = G.x0 + (G.x1 - G.x0) * k;
  walk.z = G.z0 + (G.z1 - G.z0) * k;
  walk.yaw = G.y0 + (G.y1 - G.y0) * k;
  walk.pitch = G.p0 + (G.p1 - G.p0) * k;
  if (G.t >= 1) walk.glide = null;
}
function stepWalk(dt){
  if (walk.glide){ stepGlide(dt); return; }
  var f = 0, s = 0, keys = walk.keys;
  if (keys.w || keys.arrowup) f += 1;
  if (keys.s || keys.arrowdown) f -= 1;
  if (keys.d) s += 1;
  if (keys.a) s -= 1;
  if (keys.arrowleft) walk.yaw += dt * 1.7;
  if (keys.arrowright) walk.yaw -= dt * 1.7;
  if (walk.joyOn){ f += -walk.joyY; s += walk.joyX; }
  var mag = Math.hypot(f, s);
  var dash = !!(f || s) && (walk.dashBtn || walk.shift || (walk.joyOn && mag >= 0.95));
  if (f || s){
    var len = Math.hypot(f, s);
    if (len > 1){ f /= len; s /= len; }
    var sp = (walk.dashBtn || walk.shift) ? DASH_BUTTON : (dash ? DASH_EDGE : WALK_SPEED);
    var sy = Math.sin(walk.yaw), cy = Math.cos(walk.yaw);
    var txv = (-sy * f + cy * s) * sp, tzv = (-cy * f - sy * s) * sp;
    var kk = Math.min(1, dt * 9);
    walk.vx += (txv - walk.vx) * kk;
    walk.vz += (tzv - walk.vz) * kk;
    walk.x += walk.vx * dt;
    walk.z += walk.vz * dt;
    clampWalk();
  } else {
    var dec = Math.pow(0.8, dt * 60);
    walk.vx *= dec; walk.vz *= dec;
  }
}
function clampWalk(){
  var rr = Math.hypot(walk.x, walk.z), maxR = R_MAP * 1.03;
  if (rr > maxR){ walk.x *= maxR / rr; walk.z *= maxR / rr; }
}

/* ---------------- minimap + full map (museum grammar) ---------------- */
var miniCv = $('.vm-minimap'), fullWrap = $('.vm-fullmap'), fullCv = $('.vm-fullcanvas');
function drawMap(cv, big){
  var ctx = cv.getContext('2d');
  var Wd = cv.width, Hd = cv.height;
  ctx.clearRect(0, 0, Wd, Hd);
  ctx.fillStyle = 'rgba(10,14,32,0.92)';
  ctx.fillRect(0, 0, Wd, Hd);
  var sc = (Wd / 2) / (R_MAP * 1.08);
  function px(x){ return Wd / 2 + x * sc; }
  function pz(z){ return Hd / 2 + z * sc; }
  layout.genres.forEach(function(t){
    if (!t.poly.length) return;
    ctx.beginPath();
    t.poly.forEach(function(p, ix){
      if (ix === 0) ctx.moveTo(px(p.x), pz(p.z)); else ctx.lineTo(px(p.x), pz(p.z));
    });
    ctx.closePath();
    ctx.fillStyle = GN[t.k].c || '#888';
    ctx.globalAlpha = 0.75;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(242,236,220,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    if (big){
      ctx.font = '600 ' + (t.area > 9000 ? 19 : 14) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(8,10,22,0.85)';
      var name = GN[t.k].n[curLang()] || GN[t.k].n.en || t.k;
      ctx.fillText(name, px(t.cent.x) + 1, pz(t.cent.z) + 1);
      ctx.fillStyle = '#F2ECDC';
      ctx.fillText(name, px(t.cent.x), pz(t.cent.z));
    }
  });
  /* player marker */
  var x = px(walk.x), y = pz(walk.z);
  var fx = -Math.sin(walk.yaw), fz = -Math.cos(walk.yaw);
  ctx.beginPath();
  ctx.moveTo(x + fx * 11, y + fz * 11);
  ctx.lineTo(x - fz * 6 - fx * 4, y + fx * 6 - fz * 4);
  ctx.lineTo(x + fz * 6 - fx * 4, y - fx * 6 - fz * 4);
  ctx.closePath();
  ctx.fillStyle = '#FFD66E';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#141B38';
  ctx.fill();
}
miniCv.addEventListener('click', function(){
  if (viewMode !== 'walk') return;
  fullWrap.hidden = false;
  drawMap(fullCv, true);
});
$('.vm-fullx').addEventListener('click', function(){ fullWrap.hidden = true; });
fullCv.addEventListener('click', function(ev){
  var r = fullCv.getBoundingClientRect();
  var sx = (ev.clientX - r.left) * (fullCv.width / r.width);
  var sy = (ev.clientY - r.top) * (fullCv.height / r.height);
  var sc = (fullCv.width / 2) / (R_MAP * 1.08);
  var wx = (sx - fullCv.width / 2) / sc, wz = (sy - fullCv.height / 2) / sc;
  for (var i = 0; i < layout.genres.length; i++){
    var t = layout.genres[i];
    if (t.poly.length && pointInPoly(wx, wz, t.poly)){
      fullWrap.hidden = true;
      travelTo(t.cent.x, t.cent.z, t.cent.x * 2 - walk.x, t.cent.z * 2 - walk.z, 0.02);
      return;
    }
  }
});
function pointInPoly(x, z, poly){
  var inside = false;
  for (var i = 0, j = poly.length - 1; i < poly.length; j = i++){
    var xi = poly[i].x, zi = poly[i].z, xj = poly[j].x, zj = poly[j].z;
    if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi) + xi)) inside = !inside;
  }
  return inside;
}

/* ---------------- language pair filter ---------------- */
function applyPair(){
  if (!built) return;
  var g = points.geometry;
  var colAttr = g.getAttribute('aColor'), alAttr = g.getAttribute('aAlpha'), szAttr = g.getAttribute('aSize');
  var n = 0;
  DATA.forEach(function(e, i){
    var both = (!pairA || e.n[pairA]) && (!pairB || e.n[pairB]);
    var any = (!pairA || e.n[pairA]) || (!pairB || e.n[pairB]);
    if (pairActive && both) n++;
    if (!pairActive || both){
      colAttr.array[i * 3] = baseColor[i * 3]; colAttr.array[i * 3 + 1] = baseColor[i * 3 + 1]; colAttr.array[i * 3 + 2] = baseColor[i * 3 + 2];
      alAttr.array[i] = 0.42 + 0.45 * (META[i].c / 10);
      szAttr.array[i] = baseSize[i];
    } else if (any){
      colAttr.array[i * 3] = baseColor[i * 3] * 0.45; colAttr.array[i * 3 + 1] = baseColor[i * 3 + 1] * 0.45; colAttr.array[i * 3 + 2] = baseColor[i * 3 + 2] * 0.45;
      alAttr.array[i] = 0.16; szAttr.array[i] = baseSize[i] * 0.6;
    } else {
      colAttr.array[i * 3] = baseColor[i * 3] * 0.2; colAttr.array[i * 3 + 1] = baseColor[i * 3 + 1] * 0.2; colAttr.array[i * 3 + 2] = baseColor[i * 3 + 2] * 0.2;
      alAttr.array[i] = 0.05; szAttr.array[i] = baseSize[i] * 0.4;
    }
  });
  colAttr.needsUpdate = true; alAttr.needsUpdate = true; szAttr.needsUpdate = true;
  var cnt = root.querySelector('.vm-paircount');
  if (cnt) cnt.textContent = pairActive ? (n.toLocaleString() + ' ' + (window.VOCAB_UI.wordsUnit[curLang()] || 'words')) : '';
}
function onPairChange(){
  var a = root.querySelector('#vmPairA').value || null;
  var b = root.querySelector('#vmPairB').value || null;
  pairA = a; pairB = b; pairActive = !!(a || b);
  applyPair();
}
function fillPairSelects(){
  var lang = curLang();
  [['#vmPairA', pairA], ['#vmPairB', pairB]].forEach(function(pair){
    var sel = root.querySelector(pair[0]);
    sel.innerHTML = '';
    var o0 = document.createElement('option'); o0.value = ''; o0.textContent = T('pairAll');
    sel.appendChild(o0);
    LANGS.forEach(function(L){
      var o = document.createElement('option');
      o.value = L; o.textContent = window.VOCAB_LANG_NAMES[L] + (L === lang ? ' ✓' : '');
      sel.appendChild(o);
    });
    sel.value = pair[1] || '';
  });
}
root.querySelector('#vmPairA').addEventListener('change', onPairChange);
root.querySelector('#vmPairB').addEventListener('change', onPairChange);

/* ---------------- texts / view mode ---------------- */
function redrawLabels(){
  labelSprites.forEach(function(L){
    var cv = L.sprite.material.map.image;
    var cx2 = cv.getContext('2d');
    var t = null;
    layout.genres.forEach(function(g){ if (g.k === L.key) t = g; });
    if (!t) return;
    var g = GN[L.key];
    cx2.clearRect(0, 0, cv.width, cv.height);
    cx2.font = '700 44px sans-serif'; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
    cx2.shadowColor = 'rgba(0,0,0,0.9)'; cx2.shadowBlur = 10;
    cx2.fillStyle = '#F2ECDC';
    cx2.fillText((g.n[curLang()] || g.n.en || L.key), 256, 44);
    cx2.font = '400 32px sans-serif'; cx2.fillStyle = 'rgba(242,236,220,0.75)';
    cx2.fillText(t.n.toLocaleString() + ' ' + (window.VOCAB_UI.wordsUnit[curLang()] || 'words'), 256, 92);
    L.sprite.material.map.needsUpdate = true;
  });
}
function applyTexts(){
  root.querySelector('[data-vm="over"]').textContent = T('overview');
  root.querySelector('[data-vm="walk"]').textContent = T('walk');
  root.querySelector('[data-vm="full"]').textContent = fsOn() ? T('fullExit') : T('full');
  root.querySelector('[data-vm="close"]').textContent = T('close');
  root.querySelector('.vm-pairlab').textContent = T('pair');
  root.querySelector('.vm-hint').textContent = T('hint');
  root.querySelector('.vm-walkhint').textContent = T('walkHint');
  root.querySelector('.vm-dashlab').textContent = T('dash');
  miniCv.setAttribute('aria-label', T('mapTitle'));
  var b = root.querySelector('.vm-basis');
  b.textContent = T('basis');
  fillPairSelects();
  applyPair();
  if (built) redrawLabels();
}
function setViewMode(m){
  if (m === viewMode) return;
  viewMode = m;
  root.querySelector('[data-vm="over"]').classList.toggle('vm-on', m === 'over');
  root.querySelector('[data-vm="walk"]').classList.toggle('vm-on', m === 'walk');
  if (m === 'walk'){
    walk.x = 0; walk.z = R_MAP * 0.9; walk.yaw = 0; walk.pitch = 0;
    walk.vx = 0; walk.vz = 0; walk.glide = null;
    root.classList.add('vm-walking');
    if (pillarLines) pillarLines.visible = true;
  } else {
    root.classList.remove('vm-walking');
    if (pillarLines) pillarLines.visible = false;
    fullWrap.hidden = true;
    endJoy();
    walk.dashBtn = false; walk.keys = {}; walk.shift = false; walk.glide = null;
    tween(over, 'tx', 0, 0.8); tween(over, 'ty', 0, 0.8); tween(over, 'tz', 0, 0.8);
    tween(over, 'phi', 0.55, 0.8); tween(over, 'dist', fitDist(), 0.8);
  }
}
root.querySelector('[data-vm="over"]').addEventListener('click', function(){ setViewMode('over'); });
root.querySelector('[data-vm="walk"]').addEventListener('click', function(){ setViewMode('walk'); });
root.querySelector('[data-vm="full"]').addEventListener('click', function(){
  if (fsOn()) exitFs(); else enterFs();
});
root.querySelector('[data-vm="close"]').addEventListener('click', function(){
  if (window.VOCAB_MAP_LEAVE) window.VOCAB_MAP_LEAVE();
  else window.VOCAB_MAP.close();
});
var langSelEl = document.getElementById('langSel');
if (langSelEl) langSelEl.addEventListener('change', function(){
  applyTexts();
  if (selected >= 0 && viewMode === 'over') select(selected);
});

/* ---------------- pointer: orbit / look / pinch / tap / stick ---------------- */
var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
if (coarse) root.classList.add('vm-coarse');
var ptrs = {}, lookId = null;
var downX = 0, downY = 0, lastX = 0, lastY = 0, downAt = 0, movedDist = 0, lastTapAt = 0;
var pinchDist = 0, pinchFocal = null;
var stickEl = $('.vm-stick'), knobEl = $('.vm-knob'), dashEl = $('.vm-dash');
var joyId = null, joyCx = 0, joyCy = 0;
function stagePos(ev){
  var r = stageEl.getBoundingClientRect();
  return { x: ev.clientX - r.left, y: ev.clientY - r.top, w: r.width, h: r.height };
}
function startJoy(id, x, y, place){
  joyId = id;
  walk.glide = null;
  if (place){ stickEl.style.left = (x - 52) + 'px'; stickEl.style.top = (y - 52) + 'px'; }
  var r = stickEl.getBoundingClientRect();
  joyCx = r.left + r.width / 2; joyCy = r.top + r.height / 2;
  stickEl.classList.add('on');
  walk.joyOn = true;
  joyMove(x, y);
}
function joyMove(x, y){
  var dx = x - joyCx, dy = y - joyCy, L = Math.hypot(dx, dy);
  if (L > 46){ dx *= 46 / L; dy *= 46 / L; }
  knobEl.style.transform = 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px))';
  walk.joyX = dx / 46; walk.joyY = dy / 46;
}
function endJoy(){
  if (joyId === null) return;
  joyId = null;
  walk.joyOn = false; walk.joyX = 0; walk.joyY = 0;
  stickEl.classList.remove('on');
  stickEl.style.left = ''; stickEl.style.top = '';
  knobEl.style.transform = '';
}
stickEl.addEventListener('pointerdown', function(ev){
  ev.preventDefault();
  try { stickEl.setPointerCapture(ev.pointerId); } catch (e) {}
  startJoy(ev.pointerId, ev.clientX, ev.clientY, false);
});
stickEl.addEventListener('pointermove', function(ev){
  if (ev.pointerId === joyId) joyMove(ev.clientX, ev.clientY);
});
['pointerup', 'pointercancel'].forEach(function(t){
  stickEl.addEventListener(t, function(ev){ if (ev.pointerId === joyId) endJoy(); });
});
dashEl.addEventListener('pointerdown', function(ev){ ev.preventDefault(); walk.dashBtn = true; });
['pointerup', 'pointercancel', 'pointerleave'].forEach(function(t){
  dashEl.addEventListener(t, function(){ walk.dashBtn = false; });
});
function bindPointer(){
  var canvas = renderer.domElement;
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', function(ev){
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
    if (viewMode === 'walk' && coarse && joyId === null){
      var r = canvas.getBoundingClientRect();
      var lx = ev.clientX - r.left, ly = ev.clientY - r.top;
      if (lx < r.width * 0.55 && ly > r.height * 0.22){
        startJoy(ev.pointerId, ev.clientX, ev.clientY, true);
        return;
      }
    }
    ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    var ids = Object.keys(ptrs);
    if (ids.length === 2){
      var a = ptrs[ids[0]], b = ptrs[ids[1]];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      var rp = stageEl.getBoundingClientRect();
      pinchFocal = { x: (a.x + b.x) / 2 - rp.left, y: (a.y + b.y) / 2 - rp.top, w: rp.width, h: rp.height };
    }
    if (lookId === null){
      lookId = ev.pointerId;
      downX = lastX = ev.clientX; downY = lastY = ev.clientY;
      downAt = performance.now(); movedDist = 0;
    }
  });
  canvas.addEventListener('pointermove', function(ev){
    if (ev.pointerId === joyId){ joyMove(ev.clientX, ev.clientY); return; }
    if (!ptrs[ev.pointerId]) return;
    ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    var ids = Object.keys(ptrs);
    if (ids.length === 2){
      var a = ptrs[ids[0]], b = ptrs[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0){
        if (viewMode === 'over'){
          /* focal pinch: keep the world point under the fingers' midpoint
             fixed on screen while zooming (shared map grammar, 2026-12-23) */
          var f = pinchDist / d;
          var before = null;
          if (pinchFocal){
            var v = new THREE.Vector3(
              (pinchFocal.x / pinchFocal.w) * 2 - 1,
              -((pinchFocal.y / pinchFocal.h) * 2 - 1), 0.5).unproject(camera);
            var dir = v.sub(camera.position).normalize();
            var tt = -camera.position.y / dir.y;
            if (isFinite(tt) && tt > 0) before = camera.position.clone().add(dir.multiplyScalar(tt));
          }
          over.dist = clamp(over.dist * f, 40, R_MAP * 6.5);
          over.vDist = 0;
          applyCamera();
          if (before && pinchFocal){
            var v2 = new THREE.Vector3(
              (pinchFocal.x / pinchFocal.w) * 2 - 1,
              -((pinchFocal.y / pinchFocal.h) * 2 - 1), 0.5).unproject(camera);
            var dir2 = v2.sub(camera.position).normalize();
            var tt2 = -camera.position.y / dir2.y;
            if (isFinite(tt2) && tt2 > 0){
              var after = camera.position.clone().add(dir2.multiplyScalar(tt2));
              over.tx = clamp(over.tx + before.x - after.x, -R_MAP * 1.2, R_MAP * 1.2);
              over.tz = clamp(over.tz + before.z - after.z, -R_MAP * 1.2, R_MAP * 1.2);
            }
          }
        } else {
          var step = (d - pinchDist) * 0.09;
          walk.glide = null;
          walk.x += -Math.sin(walk.yaw) * step;
          walk.z += -Math.cos(walk.yaw) * step;
          clampWalk();
        }
      }
      pinchDist = d;
      return;
    }
    if (ev.pointerId !== lookId) return;
    var dx = ev.clientX - lastX, dy = ev.clientY - lastY;
    lastX = ev.clientX; lastY = ev.clientY;
    movedDist = Math.max(movedDist, Math.hypot(ev.clientX - downX, ev.clientY - downY));
    if (movedDist <= 9) return;
    if (viewMode === 'over'){
      over.theta -= dx * 0.0052;
      over.phi = clamp(over.phi - dy * 0.0042, 0.05, 1.52);
      over.vTheta = -dx * 0.28; over.vPhi = -dy * 0.22;
    } else {
      walk.yaw -= dx * 0.0042;
      /* walk pitch reaches +-1.54 rad (~88 deg, user, 2026-12-24): the
         old +-0.62 rad wall stopped a look up/down far short of vertical;
         matches the museum look grammar */
      walk.pitch = clamp(walk.pitch - dy * 0.0032, -1.54, 1.54);
    }
  });
  function up(ev){
    if (ev.pointerId === joyId){ endJoy(); return; }
    delete ptrs[ev.pointerId];
    if (!Object.keys(ptrs).length) pinchDist = 0;
    if (ev.pointerId !== lookId) return;
    lookId = null;
    if (performance.now() - downAt < 450 && movedDist < 9){
      var now = performance.now();
      if (viewMode === 'over' && now - lastTapAt < 320){
        lastTapAt = 0;
        tween(over, 'theta', 0.7, 0.65); tween(over, 'phi', 0.55, 0.65);
        tween(over, 'dist', fitDist(), 0.65);
        tween(over, 'tx', 0, 0.65); tween(over, 'ty', 0, 0.65); tween(over, 'tz', 0, 0.65);
        deselect();
        return;
      }
      lastTapAt = now;
      handleTap(ev);
    }
  }
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', function(ev){
    ev.preventDefault();
    if (viewMode === 'over'){
      var f = ev.deltaY > 0 ? 1.13 : 0.885;
      over.dist = clamp(over.dist * f, 40, R_MAP * 6.5);
      over.vDist = 0;
    } else {
      walk.glide = null;
      var step = (ev.deltaY > 0 ? -1 : 1) * 7;
      walk.x += -Math.sin(walk.yaw) * step;
      walk.z += -Math.cos(walk.yaw) * step;
      clampWalk();
    }
  }, { passive: false });
}
window.addEventListener('keydown', function(ev){
  if (!isOpen || viewMode !== 'walk') return;
  var k = ev.key.toLowerCase();
  if (k === 'shift') walk.shift = true;
  walk.keys[k] = true;
  if (k.indexOf('arrow') === 0 || k === ' ') ev.preventDefault();
});
window.addEventListener('keyup', function(ev){
  var k = ev.key.toLowerCase();
  if (k === 'shift') walk.shift = false;
  walk.keys[k] = false;
});

/* ---------------- render loop ---------------- */
var lastT = 0;
function animate(ts){
  rafId = requestAnimationFrame(animate);
  var dt = Math.min(0.05, lastT ? (ts - lastT) / 1000 : 0.016); lastT = ts;
  stepTweens(dt);
  var decay = Math.exp(-3.2 * dt);
  if (viewMode === 'over' && !Object.keys(ptrs).length){
    over.theta += over.vTheta * dt;
    over.phi = clamp(over.phi + over.vPhi * dt, 0.05, 1.52);
    over.dist = clamp(over.dist + over.vDist * dt * 60, 40, R_MAP * 6.5);
    over.vTheta *= decay; over.vPhi *= decay; over.vDist *= decay;
  }
  if (viewMode === 'walk'){
    stepWalk(dt);
    drawMap(miniCv, false);
  }
  if (glowSprite && glowSprite.visible){
    var s = 26 + Math.sin(ts * 0.005) * 5;
    glowSprite.scale.set(s, s, 1);
  }
  applyCamera();
  renderer.render(scene, camera);
}

/* ---------------- open / close ---------------- */
var isOpen = false;
function openMap(){
  isOpen = true;
  if (!built){
    root.querySelector('.vm-loading').style.display = 'flex';
    setTimeout(function(){
      try {
        loadLayout();
        computePositions();
        buildScene();
        bindPointer();
      } catch (err){
        root.querySelector('.vm-loading').textContent = String((err && err.message) || err);
        throw err;
      }
      root.querySelector('.vm-loading').style.display = 'none';
      applyTexts();
      resize();
      applyCamera();
      if (!rafId){ lastT = 0; rafId = requestAnimationFrame(animate); }
    }, 30);
    return;
  }
  applyTexts();
  resize();
  applyCamera();
  if (!rafId){ lastT = 0; rafId = requestAnimationFrame(animate); }
}
function closeMap(){
  isOpen = false;
  if (rafId){ cancelAnimationFrame(rafId); rafId = null; }
  exitFs();
  deselect();
  endJoy();
}
window.VOCAB_MAP = { open: openMap, close: closeMap };
window.VOCAB_MAP_READY = true;

/* debug/verification surface: the actual computed layout, read by the probe */
window.VOCAB_MAP_DEBUG = {
  positions: POS,
  meta: META,
  territories: function(){
    return layout.genres.map(function(t){
      return { k: t.k, n: t.n, area: t.area, areaT: t.areaT, poly: t.poly,
        cent: t.cent, seed: { x: t.seed.x, z: t.seed.z }, adj: t.adj || [] };
    });
  },
  adjacencyScore: function(){
    /* relationship weights recomputed straight from the data (shared
       ja/en names + same source room), independent of the layout cache */
    var seen = {}, shared = {};
    DATA.forEach(function(e){
      ['ja', 'en'].forEach(function(L){
        var nm = e.n[L]; if (!nm) return;
        var key = L + '|' + nm;
        if (seen[key] && seen[key] !== e.g){
          var a = seen[key], b = e.g, kk = a < b ? a + '|' + b : b + '|' + a;
          shared[kk] = (shared[kk] || 0) + 1;
        } else seen[key] = e.g;
      });
    });
    var roomOf = {};
    layout.genres.forEach(function(t){
      DATA.forEach(function(e){ if (e.g === t.k && !roomOf[t.k]) roomOf[t.k] = e.r; });
    });
    var tot = 0, hit = 0;
    layout.genres.forEach(function(a){
      layout.genres.forEach(function(b){
        if (a.k >= b.k) return;
        var kk = a.k + '|' + b.k;
        var w = (shared[kk] || 0) + (roomOf[a.k] && roomOf[a.k] === roomOf[b.k] ? 24 : 0);
        if (w >= 20){ tot++; if ((a.adj || []).indexOf(b.k) >= 0) hit++; }
      });
    });
    return { strongPairs: tot, adjacent: hit };
  },
  heightInfo: heightInfo,
  mapR: R_MAP,
  state: function(){
    return { viewMode: viewMode, selected: selected, pairActive: pairActive,
      fsFallback: fsFallback, fsNative: !!fsNativeEl(), fsOn: fsOn(),
      pairA: pairA, pairB: pairB, built: built, open: isOpen,
      camPos: camera ? [camera.position.x, camera.position.y, camera.position.z] : null,
      walk: { x: walk.x, z: walk.z, yaw: walk.yaw, pitch: walk.pitch,
        gliding: !!walk.glide, joyOn: walk.joyOn } };
  },
  selectVid: function(vid){
    for (var i = 0; i < META.length; i++) if (META[i].vid === vid){ select(i); return true; }
    return false;
  },
  setPair: function(a, b){
    root.querySelector('#vmPairA').value = a || '';
    root.querySelector('#vmPairB').value = b || '';
    onPairChange();
  },
  goldCount: function(){
    if (!built || !pairActive) return -1;
    var n = 0;
    for (var i = 0; i < DATA.length; i++){
      var e = DATA[i];
      if ((!pairA || e.n[pairA]) && (!pairB || e.n[pairB])) n++;
    }
    return n;
  },
  screenPos: function(i){
    if (!camera || !renderer) return null;
    var r = renderer.domElement.getBoundingClientRect();
    var v = new THREE.Vector3(POS[i * 3], POS[i * 3 + 1], POS[i * 3 + 2]).project(camera);
    return { x: (v.x * 0.5 + 0.5) * r.width, y: (-v.y * 0.5 + 0.5) * r.height, behind: v.z > 1 || v.z < -1 };
  },
  labelRects: function(){
    if (!camera || !renderer) return [];
    var r = renderer.domElement.getBoundingClientRect();
    var right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    var up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    function proj(p){
      var v = p.clone().project(camera);
      return { x: (v.x * 0.5 + 0.5) * r.width, y: (-v.y * 0.5 + 0.5) * r.height, behind: v.z > 1 || v.z < -1 };
    }
    return labelSprites.map(function(L){
      var c = L.sprite.position;
      var cPx = proj(c);
      var rPx = proj(c.clone().add(right.clone().multiplyScalar(L.w / 2)));
      var uPx = proj(c.clone().add(up.clone().multiplyScalar(L.h / 2)));
      var hw = Math.abs(rPx.x - cPx.x), hh = Math.abs(uPx.y - cPx.y);
      return { key: L.key, x0: cPx.x - hw, x1: cPx.x + hw, y0: cPx.y - hh, y1: cPx.y + hh, behind: cPx.behind };
    });
  },
  attrAt: function(i){
    if (!built) return null;
    var g = points.geometry;
    return {
      color: [g.getAttribute('aColor').array[i * 3], g.getAttribute('aColor').array[i * 3 + 1], g.getAttribute('aColor').array[i * 3 + 2]],
      alpha: g.getAttribute('aAlpha').array[i],
      size: g.getAttribute('aSize').array[i]
    };
  },
  setView: function(m){ setViewMode(m); },
  setWalk: function(x, z, yaw, pitch){
    walk.x = x; walk.z = z; walk.yaw = yaw || 0; walk.pitch = pitch || 0;
    walk.vx = 0; walk.vz = 0; walk.glide = null;
  },
  tapWord: function(vid){
    for (var i = 0; i < META.length; i++) if (META[i].vid === vid){
      var r = renderer.domElement.getBoundingClientRect();
      var sp = this.screenPos(i);
      handleTap({ clientX: r.left + sp.x, clientY: r.top + sp.y });
      return true;
    }
    return false;
  }
};
})();
