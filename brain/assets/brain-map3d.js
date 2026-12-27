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

/* BRAIN 3D knowledge map (added 2026-12-22).
   A new, additional view for the BRAIN room: every library topic as a
   point in a constellation-like 3D space.
   Placement basis (standing rule): positions come ONLY from the data's
   logical relations -- topic category (genre) and the mutual-link graph
   (brain-data.js keyword edges; later topics linked by the same keyword
   method). The layout is a force-directed equilibrium computed offline
   into assets/brain-map3d-data.js. Point size/brightness = link count.
   Interaction grammar mirrors the MEDICINE structure 3D map: free
   camera (orbit / pan / dolly with inertia), raycast-style picking,
   two-stage tap (1st tap selects and flies closer, 2nd opens details),
   tapping empty space clears the selection, NO selection ring.
   This module is additive: it never touches the existing views, their
   state or their rendering. It only appends one view button and one
   overlay inside .bv-stagewrap. */
(function () {
  "use strict";
  var GENRES21 = ["mech", "math", "digital", "science", "nature", "body", "music", "food", "hosp", "sports", "games", "history", "city", "money", "marketing", "words", "visual", "other", "nobel", "psych", "histories"];
  var GENRE_JA = ["仕組み・機械", "数学", "コンピュータ・デジタル", "科学", "自然と宇宙", "体と脳", "音楽", "食・ドリンク", "ホスピタリティ", "スポーツ", "チェス・ゲーム", "歴史と文化", "街と交通", "お金と社会", "マーケティング", "言葉・言語", "写真・映像", "その他", "ノーベル賞", "心理学", "歴史"];
  var HUE = [32, 205, 160, 95, 265, 335, 12, 52, 300, 130, 225, 38, 188, 68, 248, 222, 282, 0, 43, 310, 150];
  var DICT = {
    view: { ja: "3Dマップ", en: "3D Map", ko: "3D 지도", zh: "3D地图", zht: "3D地圖", es: "Mapa 3D", fr: "Carte 3D", de: "3D-Karte", pt: "Mapa 3D", it: "Mappa 3D" },
    hint: {
      ja: "ドラッグで回転 ・ 右ドラッグ／2本指で移動 ・ ピンチ／ホイールで近づく ・ タップで選択、もう一度タップで詳細",
      en: "Drag to orbit · Right-drag / two fingers to pan · Pinch or scroll to zoom · Tap to select, tap again for details",
      ko: "드래그로 회전 · 오른쪽 드래그/두 손가락으로 이동 · 핀치/휠로 확대 · 탭하면 선택, 한 번 더 탭하면 상세",
      zh: "拖动旋转 · 右键拖动/双指平移 · 双指缩放/滚轮拉近 · 点按选择，再点一次查看详情",
      zht: "拖曳旋轉 · 右鍵拖曳/雙指平移 · 雙指縮放/滾輪拉近 · 點按選擇，再點一次查看詳情",
      es: "Arrastra para girar · Arrastre secundario / dos dedos para desplazar · Pellizca o usa la rueda para acercar · Toca para seleccionar y otra vez para ver detalles",
      fr: "Faire glisser pour pivoter · Glisser secondaire / deux doigts pour déplacer · Pincer ou molette pour zoomer · Taper pour sélectionner, taper encore pour les détails",
      de: "Ziehen zum Drehen · Rechts ziehen / zwei Finger zum Verschieben · Pinch oder Rad zum Zoomen · Tippen zum Auswählen, erneut tippen für Details",
      pt: "Arraste para girar · Arrastar secundário / dois dedos para mover · Pinça ou roda para aproximar · Toque para selecionar e de novo para detalhes",
      it: "Trascina per ruotare · Trascina con tasto destro / due dita per spostare · Pizzica o rotella per zoomare · Tocca per selezionare, di nuovo per i dettagli"
    },
    basis: {
      ja: "配置の根拠：トピックはカテゴリ（棚）ごとに集まり、相互リンクのあるトピック同士が近くに配置されています。線は相互リンク、点の大きさと明るさはリンクの多さを表します。",
      en: "Layout basis: topics cluster by category (shelf), and topics with mutual links sit close together. Lines are mutual links; a point's size and brightness show how many links it has.",
      ko: "배치 근거: 주제는 카테고리(선반)별로 모이고, 서로 링크된 주제는 가까이 배치됩니다. 선은 상호 링크, 점의 크기와 밝기는 링크 수를 나타냅니다.",
      zh: "布局依据：主题按类别（架子）聚集，相互链接的主题彼此靠近。线条表示相互链接，点的大小和亮度表示链接数量。",
      zht: "配置依據：主題按類別（書架）聚集，相互連結的主題彼此靠近。線條表示相互連結，點的大小和亮度表示連結數量。",
      es: "Base del diseño: los temas se agrupan por categoría (estante) y los temas con enlaces mutuos quedan cerca. Las líneas son enlaces mutuos; el tamaño y el brillo de cada punto muestran cuántos enlaces tiene.",
      fr: "Base de la disposition : les sujets se regroupent par catégorie (rayon) et les sujets liés entre eux sont proches. Les lignes sont les liens mutuels ; la taille et la luminosité d'un point indiquent son nombre de liens.",
      de: "Grundlage der Anordnung: Themen gruppieren sich nach Kategorie (Regal), und Themen mit gegenseitigen Links liegen nahe beieinander. Linien sind gegenseitige Links; Größe und Helligkeit eines Punkts zeigen seine Linkanzahl.",
      pt: "Base do layout: os tópicos agrupam-se por categoria (estante) e tópicos com links mútuos ficam próximos. As linhas são links mútuos; o tamanho e o brilho de cada ponto mostram quantos links ele tem.",
      it: "Base del layout: gli argomenti si raggruppano per categoria (scaffale) e gli argomenti con link reciproci sono vicini. Le linee sono link reciproci; dimensione e luminosità di un punto mostrano quanti link ha."
    },
    tapDetail: { ja: "もう一度タップで詳細", en: "Tap again for details", ko: "한 번 더 탭하면 상세", zh: "再点一次查看详情", zht: "再點一次查看詳情", es: "Toca de nuevo para ver detalles", fr: "Taper encore pour les détails", de: "Erneut tippen für Details", pt: "Toque de novo para detalhes", it: "Tocca di nuovo per i dettagli" },
    related: { ja: "つながりのあるトピック", en: "Connected topics", ko: "연결된 주제", zh: "相关主题", zht: "相關主題", es: "Temas conectados", fr: "Sujets connectés", de: "Verbundene Themen", pt: "Tópicos conectados", it: "Argomenti collegati" },
    back: { ja: "戻る", en: "Back", ko: "뒤로", zh: "返回", zht: "返回", es: "Atrás", fr: "Retour", de: "Zurück", pt: "Voltar", it: "Indietro" },
    close: { ja: "閉じる", en: "Close", ko: "닫기", zh: "关闭", zht: "關閉", es: "Cerrar", fr: "Fermer", de: "Schließen", pt: "Fechar", it: "Chiudi" },
    loading: { ja: "3Dマップを読み込み中…", en: "Loading the 3D map…", ko: "3D 지도를 불러오는 중…", zh: "正在加载3D地图…", zht: "正在載入3D地圖…", es: "Cargando el mapa 3D…", fr: "Chargement de la carte 3D…", de: "3D-Karte wird geladen…", pt: "Carregando o mapa 3D…", it: "Caricamento della mappa 3D…" },
    fsEnter: { ja: "全画面", en: "Fullscreen", ko: "전체 화면", zh: "全屏", zht: "全螢幕", es: "Pantalla completa", fr: "Plein écran", de: "Vollbild", pt: "Tela cheia", it: "Schermo intero" },
    fsExit: { ja: "全画面を終了", en: "Exit fullscreen", ko: "전체 화면 종료", zh: "退出全屏", zht: "退出全螢幕", es: "Salir de pantalla completa", fr: "Quitter le plein écran", de: "Vollbild beenden", pt: "Sair da tela cheia", it: "Esci da schermo intero" },
    takeaway: { ja: "持ち帰り", en: "Takeaway", ko: "핵심 한 줄", zh: "要点", zht: "要點", es: "Idea clave", fr: "À retenir", de: "Merksatz", pt: "Ideia-chave", it: "Da ricordare" },
    glFail: { ja: "この端末では3D表示が使えません", en: "3D is not available on this device", ko: "이 기기에서는 3D 표시를 사용할 수 없습니다", zh: "此设备无法使用3D显示", zht: "此裝置無法使用3D顯示", es: "El 3D no está disponible en este dispositivo", fr: "La 3D n'est pas disponible sur cet appareil", de: "3D ist auf diesem Gerät nicht verfügbar", pt: "O 3D não está disponível neste dispositivo", it: "Il 3D non è disponibile su questo dispositivo" },
    sameGenre: { ja: "同じカテゴリ", en: "Same category", ko: "같은 카테고리", zh: "同一类别", zht: "同一類別", es: "Misma categoría", fr: "Même catégorie", de: "Gleiche Kategorie", pt: "Mesma categoria", it: "Stessa categoria" },
    diffEasy: { ja: "易", en: "Easy", ko: "쉬움", zh: "简单", zht: "簡單", es: "Fácil", fr: "Facile", de: "Leicht", pt: "Fácil", it: "Facile" },
    diffMid: { ja: "中", en: "Medium", ko: "보통", zh: "中等", zht: "中等", es: "Media", fr: "Moyen", de: "Mittel", pt: "Média", it: "Media" },
    diffHard: { ja: "難", en: "Hard", ko: "어려움", zh: "困难", zht: "困難", es: "Difícil", fr: "Difficile", de: "Schwer", pt: "Difícil", it: "Difficile" }
  };
  function lang() { try { return window.arcadeLang() || "en"; } catch (e) { return "en"; } }
  function L(k) { var d = DICT[k]; if (!d) return k; var l = lang(); return d[l] || d.en || d.ja || k; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function genreName(gid) {
    var gi = GENRES21.indexOf(gid); if (gi < 0) return gid || "";
    var ja = GENRE_JA[gi], l = lang();
    if (l === "ja") return ja;
    var m = window.__genreI18n;
    return (m && m[ja] && m[ja][l]) || ja;
  }
  function genreColor(gid) { var gi = GENRES21.indexOf(gid); return gi < 0 ? "#9fb0cc" : "hsl(" + HUE[gi] + ",85%,66%)"; }
  function topicTitle(i) { var t = topics[i]; if (!t) return ""; try { return window.__libTopicText ? window.__libTopicText(t, false) : (t.t || ""); } catch (e) { return t.t || ""; } }
  function topicBody(i) { var t = topics[i]; if (!t) return ""; try { return window.__libTopicText ? window.__libTopicText(t, true) : (t.b || ""); } catch (e) { return t.b || ""; } }

  /* ---------- state ---------- */
  var btn = null, root = null, stage = null, ui = null;
  var built = false, building = false, active = false;
  var THREE = null, renderer = null, scene = null, camera = null;
  var points = null, lines = null, hlPoints = null, hlLines = null;
  var topics = [], N = 0, posArr = null, gidxArr = [], degArr = [], adj = [];
  var centroids = {}; // genre id -> [x,y,z]
  var rig = null, fly = null, raf = 0, lastT = 0, interacted = false;
  var selected = -1, detailIdx = -1, hist = [];
  var labelEls = {}; // genre id -> div
  var reduced = false;
  try { reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  /* ---------- styles (injected; index.html stays untouched) ---------- */
  var CSS = [
    ".bm3{position:absolute;inset:0;z-index:30;background:#070b16;overflow:hidden}",
    ".bm3[hidden]{display:none!important}",
    ".bm3-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}",
    ".bm3-labels{position:absolute;inset:0;pointer-events:none;overflow:hidden}",
    ".bm3-label{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;background:rgba(10,17,34,.55);border:1px solid rgba(159,176,204,.28);font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;cursor:pointer;white-space:nowrap;font-family:inherit}",
    ".bm3-top{position:absolute;top:8px;left:10px;right:10px;display:flex;gap:8px;align-items:flex-start;pointer-events:none;z-index:4}",
    ".bm3-hint{flex:1;font-size:11.5px;line-height:1.5;color:#9fb0cc;background:rgba(10,17,34,.55);padding:6px 10px;border-radius:10px}",
    ".bm3-fs{pointer-events:auto;flex:0 0 auto;width:38px;height:38px;border-radius:10px;background:rgba(10,17,34,.72);color:#e8ecf4;border:1px solid rgba(159,176,204,.32);cursor:pointer;display:flex;align-items:center;justify-content:center}",
    ".bm3:has(.bm3-card:not([hidden])) .bm3-basis,.bm3:has(.bm3-panel:not([hidden])) .bm3-basis{display:none}",
    ".bm3-basis{position:absolute;left:10px;right:10px;bottom:8px;font-size:10.5px;line-height:1.5;color:#8fa2c4;background:rgba(10,17,34,.55);padding:6px 10px;border-radius:10px;z-index:3}",
    ".bm3-card{position:absolute;left:50%;transform:translateX(-50%);bottom:58px;width:min(430px,calc(100% - 24px));background:rgba(13,20,38,.93);border:1px solid rgba(159,176,204,.35);border-radius:16px;padding:12px 40px 12px 14px;color:#e8ecf4;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.45);z-index:4}",
    ".bm3-chip{display:inline-block;font-size:11px;font-weight:800;color:#0a1122;padding:3px 9px;border-radius:999px}",
    ".bm3-chip-dim{background:rgba(159,176,204,.25);color:#cfe0ff}",
    ".bm3-card-title{font-size:16.5px;font-weight:800;margin-top:7px;line-height:1.35}",
    ".bm3-card-sub{font-size:12.5px;color:#b9c7e2;margin-top:4px;line-height:1.5}",
    ".bm3-card-tap{font-size:11px;color:#7fd4ff;margin-top:6px;font-weight:700}",
    ".bm3-card-x{position:absolute;top:8px;right:8px;width:30px;height:30px;border-radius:999px;background:rgba(159,176,204,.15);color:#e8ecf4;border:0;cursor:pointer}",
    ".bm3-panel{position:absolute;top:0;right:0;bottom:0;width:min(430px,94%);background:rgba(10,16,30,.97);border-left:1px solid rgba(159,176,204,.3);display:flex;flex-direction:column;z-index:5}",
    ".bm3-panel[hidden]{display:none!important}",
    ".bm3-phead{display:flex;align-items:center;gap:6px;padding:10px 12px;border-bottom:1px solid rgba(159,176,204,.2)}",
    ".bm3-back{background:none;border:0;color:#7fd4ff;font-size:13px;font-weight:700;cursor:pointer;padding:6px 4px;white-space:nowrap;font-family:inherit}",
    ".bm3-ptitle{flex:1;font-size:13.5px;font-weight:800;color:#e8ecf4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".bm3-pclose{width:32px;height:32px;border-radius:999px;background:rgba(159,176,204,.15);color:#e8ecf4;border:0;cursor:pointer;flex:0 0 auto}",
    ".bm3-pbody{flex:1;overflow-y:auto;padding:14px 16px 28px;color:#dbe6fa;font-size:14px;line-height:1.75;-webkit-overflow-scrolling:touch}",
    ".bm3-pbody p{margin:0 0 10px}",
    ".bm3-dtitle{font-size:19px;line-height:1.4;margin:10px 0 8px;color:#fff}",
    ".bm3-chips{display:flex;gap:6px;flex-wrap:wrap}",
    ".bm3-take{margin-top:14px;background:rgba(127,212,255,.08);border:1px solid rgba(127,212,255,.25);border-radius:12px;padding:10px 12px}",
    ".bm3-take span{font-size:11px;font-weight:800;color:#7fd4ff}",
    ".bm3-take p{margin:4px 0 0}",
    ".bm3-relh{margin:18px 0 8px;font-size:13px;color:#9fb0cc}",
    ".bm3-rel{display:flex;flex-direction:column;gap:6px}",
    ".bm3-relbtn{display:flex;gap:8px;align-items:center;text-align:left;background:rgba(159,176,204,.08);border:1px solid rgba(159,176,204,.18);border-radius:10px;padding:8px 10px;color:#e8ecf4;cursor:pointer;font-family:inherit;width:100%}",
    ".bm3-relkw{flex:0 0 auto;font-size:10.5px;font-weight:800;color:#0a1122;padding:2px 7px;border-radius:999px;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".bm3-relt{font-size:13px;line-height:1.4}",
    ".bm3-fig{margin:8px 0}",
    ".bm3-loading{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#cfe0ff;font-size:14px;background:rgba(7,11,22,.6);z-index:6}",
    ".bm3-loading[hidden]{display:none!important}",
    ".bm3-card[hidden]{display:none!important}",
    /* Fullscreen fit (2026-12-23): two-tier fullscreen. Tier 1 is the
       native Fullscreen API on the stage; tier 2 (below) is a pseudo-
       fullscreen frame used where the native API is missing or refuses
       (iPhone Safari / in-app WebViews have no element fullscreen).
       The frame reuses the host page's own figure-fullscreen pattern
       (.bv-stagewrap.bv-fs): fixed, viewport-sized with dvh, z-index
       100010 -- above the fixed STUDIO chrome cluster (100002-100003),
       so no page chrome can overlap or cover the map's controls while
       the frame is up. In BOTH tiers the controls additionally respect
       the safe-area insets, so nothing sits under a notch or home
       indicator in either orientation. Normal (non-fullscreen) layout
       is untouched: every rule below is scoped to :fullscreen or to
       the fallback frame class.
       Margin reset (2026-12-23, user report): the host reserves a
       right strip for the reader panel on this shared stage element
       (.bv-root.bv-panel-min .bv-stagewrap{margin-right:46px/60px},
       .bv-panel-open{margin-right:408px} -- specificity (0,3,0),
       above this rule's (0,2,0)). position:fixed + inset:0 does NOT
       cancel margins: with a margin in force the frame's right edge
       lands that many px short of the viewport edge and a strip of
       the page behind (restore tab, article reader, BGM disc) stays
       visible -- the map is then not fullscreen at all. The host's
       own figure fullscreen solves the same collision with
       margin-right:0 !important (.bv-fs-on); the frame does the same
       here for all four margins, and kills the stage's margin
       transition so the frame covers from the first frame on. */
    ".bv-stagewrap.bm3-fs-frame{position:fixed;inset:0;z-index:100010;background:#05070d;height:100vh;height:100dvh;touch-action:none;margin:0 !important;transition:none !important}",
    ":fullscreen .bm3-top,.bm3-fs-frame .bm3-top{top:calc(8px + env(safe-area-inset-top,0px));left:calc(10px + env(safe-area-inset-left,0px));right:calc(10px + env(safe-area-inset-right,0px))}",
    ":fullscreen .bm3-basis,.bm3-fs-frame .bm3-basis{bottom:calc(8px + env(safe-area-inset-bottom,0px));left:calc(10px + env(safe-area-inset-left,0px));right:calc(10px + env(safe-area-inset-right,0px))}",
    ":fullscreen .bm3-card,.bm3-fs-frame .bm3-card{bottom:calc(58px + env(safe-area-inset-bottom,0px))}",
    ":fullscreen .bm3-panel,.bm3-fs-frame .bm3-panel{padding-top:env(safe-area-inset-top,0px);padding-right:env(safe-area-inset-right,0px)}"
  ].join("\n");

  /* ---------- skeleton ---------- */
  function buildUI() {
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
    ui = document.createElement("div");
    ui.className = "bm3";
    ui.hidden = true;
    ui.innerHTML =
      '<canvas class="bm3-canvas"></canvas>' +
      '<div class="bm3-labels"></div>' +
      '<div class="bm3-top"><div class="bm3-hint"></div>' +
      '<button type="button" class="bm3-fs" aria-label="">' +
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5"/><path d="M15 4h5v5"/><path d="M9 20H4v-5"/><path d="M15 20h5v-5"/></svg>' +
      '</button></div>' +
      '<div class="bm3-basis"></div>' +
      '<div class="bm3-card" hidden><button type="button" class="bm3-card-x" aria-label="">✕</button>' +
      '<span class="bm3-chip"></span><div class="bm3-card-title"></div>' +
      '<div class="bm3-card-sub"></div><div class="bm3-card-tap"></div></div>' +
      '<div class="bm3-panel" hidden><div class="bm3-phead">' +
      '<button type="button" class="bm3-back"></button><span class="bm3-ptitle"></span>' +
      '<button type="button" class="bm3-pclose" aria-label="">✕</button></div>' +
      '<div class="bm3-pbody"></div></div>' +
      '<div class="bm3-loading" hidden></div>';
    stage.appendChild(ui);
    // The overlay's own box is the ground truth for the renderer's
    // size: observe it directly so rotation, fullscreen transitions
    // and mobile browser-chrome show/hide all re-measure the canvas
    // the moment the box actually changes (window resize events can
    // fire before the new layout settles, or not fire at all).
    if (window.ResizeObserver) {
      try { new ResizeObserver(function () { resize(); }).observe(ui); } catch (e) {}
    }
    ui.querySelector(".bm3-fs").addEventListener("click", toggleFS);
    // The host app runs its own drag grammar on the stage element and claims
    // pointer capture for events that bubble up to it, which would swallow
    // clicks on this overlay's buttons and canvas. Keep every pointer event
    // that starts inside the overlay from ever reaching the stage handlers.
    ["pointerdown", "pointerup", "pointercancel", "wheel"].forEach(function (t) {
      ui.addEventListener(t, function (ev) { ev.stopPropagation(); });
    });
    ui.querySelector(".bm3-card").addEventListener("click", function () { if (selected >= 0) openDetail(selected, false); });
    ui.querySelector(".bm3-card-x").addEventListener("click", function (ev) { ev.stopPropagation(); clearSelection(); });
    ui.querySelector(".bm3-card").addEventListener("click", function () { if (selected >= 0) openDetail(selected, false); });
    ui.querySelector(".bm3-pclose").addEventListener("click", closeDetail);
    ui.querySelector(".bm3-back").addEventListener("click", detailBack);
    applyLang();
  }
  function applyLang() {
    if (btn) btn.textContent = L("view");
    if (!ui) return;
    ui.querySelector(".bm3-hint").textContent = L("hint");
    ui.querySelector(".bm3-basis").textContent = L("basis");
    var fs = ui.querySelector(".bm3-fs");
    fs.setAttribute("aria-label", L(fsOn() ? "fsExit" : "fsEnter"));
    ui.querySelector(".bm3-card-x").setAttribute("aria-label", L("close"));
    ui.querySelector(".bm3-pclose").setAttribute("aria-label", L("close"));
    ui.querySelector(".bm3-loading").textContent = L("loading");
    if (selected >= 0) fillCard(selected);
    if (detailIdx >= 0) renderDetail(detailIdx);
  }

  /* ---------- data ---------- */
  function assembleData() {
    var D = window.__BRAIN_MAP3D__;
    topics = (window.__libTopics ? window.__libTopics() : []);
    N = topics.length;
    var M = D ? D.count : 0;
    posArr = new Float32Array(N * 3);
    gidxArr = new Array(N); degArr = new Array(N);
    adj = new Array(N);
    var i, g;
    // genre centroids from data (for labels + fallback placement)
    centroids = {};
    if (D && D.centroids) for (g in D.centroids) centroids[g] = D.centroids[g];
    var counts = {};
    for (i = 0; i < N; i++) {
      var t = topics[i];
      var gi = D && i < M ? D.gidx[i] : GENRES21.indexOf(t.g);
      if (gi < 0) gi = 17;
      gidxArr[i] = gi;
      degArr[i] = D && i < M ? D.deg[i] : 0;
      adj[i] = [];
      if (D && i < M) {
        posArr[i * 3] = D.pos[i * 3]; posArr[i * 3 + 1] = D.pos[i * 3 + 1]; posArr[i * 3 + 2] = D.pos[i * 3 + 2];
      } else {
        // Runtime fallback for topics added after the layout was built:
        // placed at their own genre centroid with a deterministic offset
        // (same placement basis: category). Rebuilds of the layout file
        // absorb them properly.
        var c = centroids[GENRES21[gi]] || [0, 0, 0];
        var h1 = Math.sin(i * 127.1) * 43758.5453, h2 = Math.sin(i * 311.7) * 12543.123, h3 = Math.sin(i * 74.7) * 9876.543;
        posArr[i * 3] = c[0] + ((h1 - Math.floor(h1)) - 0.5) * 14;
        posArr[i * 3 + 1] = c[1] + ((h2 - Math.floor(h2)) - 0.5) * 14;
        posArr[i * 3 + 2] = c[2] + ((h3 - Math.floor(h3)) - 0.5) * 14;
      }
      var gid = GENRES21[gi];
      counts[gid] = (counts[gid] || 0) + 1;
    }
    if (D) {
      for (var e = 0; e < D.edges.length; e++) {
        var a = D.edges[e][0], b = D.edges[e][1], kw = D.kw[D.edges[e][2]];
        if (a < N && b < N) { adj[a].push({ to: b, kw: kw }); adj[b].push({ to: a, kw: kw }); }
      }
    }
    // recompute centroids for genres missing from data (fallback topics)
    var sums = {}, cnts = {};
    for (i = 0; i < N; i++) {
      var g2 = GENRES21[gidxArr[i]];
      if (!sums[g2]) { sums[g2] = [0, 0, 0]; cnts[g2] = 0; }
      sums[g2][0] += posArr[i * 3]; sums[g2][1] += posArr[i * 3 + 1]; sums[g2][2] += posArr[i * 3 + 2]; cnts[g2]++;
    }
    for (var g3 in sums) if (!centroids[g3]) centroids[g3] = [sums[g3][0] / cnts[g3], sums[g3][1] / cnts[g3], sums[g3][2] / cnts[g3]];
  }

  /* ---------- scene ---------- */
  /* Code-generated textures (standing 3D quality rule: textures are
     generated on canvas, never image files). The equirect softbox
     sheet becomes the environment map, so node spheres take their
     sheen from real reflections instead of flat colour; the speckle
     sheet is a bump map giving each sphere fine surface grain. */
  function makeEnvTexture() {
    var cv = document.createElement("canvas");
    cv.width = 1024; cv.height = 512;
    var g = cv.getContext("2d");
    var grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#8fb4e8"); grad.addColorStop(0.45, "#dfeaff"); grad.addColorStop(1, "#1a2438");
    g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
    function softbox(x, y, w, h, a) {
      var rg = g.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, w * 0.62);
      rg.addColorStop(0, "rgba(255,255,255," + a + ")");
      rg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = rg; g.fillRect(x - w * 0.2, y - h * 0.4, w * 1.4, h * 1.8);
      g.fillStyle = "rgba(255,255,255," + Math.min(1, a + 0.25) + ")";
      g.fillRect(x, y, w, h);
    }
    softbox(330, 26, 380, 120, 0.95);
    softbox(60, 90, 120, 220, 0.55);
    softbox(850, 80, 110, 240, 0.6);
    var tex = new THREE.CanvasTexture(cv);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    var pm = new THREE.PMREMGenerator(renderer);
    pm.compileEquirectangularShader();
    var rt = pm.fromEquirectangular(tex);
    tex.dispose(); pm.dispose();
    return rt.texture;
  }
  function makeBumpTexture() {
    var cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    var g = cv.getContext("2d");
    g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
    var seed = 192837465;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    for (var i = 0; i < 5200; i++) {
      var x = rnd() * 256, y = rnd() * 256, r = 0.6 + rnd() * 2.2, v = 108 + Math.floor(rnd() * 40);
      var rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, "rgba(" + v + "," + v + "," + v + ",0.55)");
      rg.addColorStop(1, "rgba(128,128,128,0)");
      g.fillStyle = rg;
      g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
  }

  function buildScene() {
    var canvas = ui.querySelector(".bm3-canvas");
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070b16);
    scene.fog = new THREE.FogExp2(0x070b16, 0.0011);
    camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1200);
    rig = { tgt: new THREE.Vector3(0, 0, 0), rad: 265, th: 0.7, ph: 1.12, vth: 0, vph: 0, vrad: 0, panv: new THREE.Vector3() };
    // nodes: real spheres (InstancedMesh), one instance per topic.
    // Was THREE.Points flat discs (gl_PointCoord circles): no depth,
    // no shading, visibly flat discs at close range. Sphere radius
    // keeps the old point-size grammar (size = link count): the old
    // aSize value maps to radius r = 0.34 * aSize, which projects to
    // the same on-screen size at the home distance.
    try { scene.environment = makeEnvTexture(); } catch (e) {}
    var bumpTex = null;
    try { bumpTex = makeBumpTexture(); } catch (e) {}
    scene.add(new THREE.HemisphereLight(0xdfeaff, 0x1a2438, 0.40));
    var key = new THREE.DirectionalLight(0xffffff, 0.85);
    key.position.set(120, 180, 140); scene.add(key);
    var fill = new THREE.DirectionalLight(0xaec6e8, 0.25);
    fill.position.set(-160, -40, -120); scene.add(fill);
    var sphereGeo = new THREE.SphereGeometry(1, 24, 18);
    var sphereMat = new THREE.MeshStandardMaterial({
      roughness: 0.38, metalness: 0.08, envMapIntensity: 0.65,
      bumpMap: bumpTex, bumpScale: 0.015
    });
    points = new THREE.InstancedMesh(sphereGeo, sphereMat, Math.max(1, N));
    points.frustumCulled = false;
    var m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3();
    var c = new THREE.Color();
    for (var i = 0; i < N; i++) {
      var aSize = 2.0 + Math.log2(degArr[i] + 1) * 1.15;
      var r = 0.34 * aSize;
      pv.set(posArr[i * 3], posArr[i * 3 + 1], posArr[i * 3 + 2]);
      sc.set(r, r, r);
      m4.compose(pv, q0, sc);
      points.setMatrixAt(i, m4);
      c.set(genreColor(GENRES21[gidxArr[i]]));
      points.setColorAt(i, c);
    }
    points.instanceMatrix.needsUpdate = true;
    if (points.instanceColor) points.instanceColor.needsUpdate = true;
    scene.add(points);
    // all link lines (faint web)
    var D = window.__BRAIN_MAP3D__;
    var lp = [];
    if (D) for (var e = 0; e < D.edges.length; e++) {
      var a = D.edges[e][0], b = D.edges[e][1];
      if (a >= N || b >= N) continue;
      lp.push(posArr[a * 3], posArr[a * 3 + 1], posArr[a * 3 + 2], posArr[b * 3], posArr[b * 3 + 1], posArr[b * 3 + 2]);
    }
    var lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(lp), 3));
    lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x54719e, transparent: true, opacity: 0.13 }));
    lines.frustumCulled = false;
    scene.add(lines);
    // highlight layer (selected + neighbours): same real-sphere
    // treatment, slightly larger radius so the highlight sphere sits
    // over the base node. Capacity is generous; count is set per
    // selection in updateHighlight().
    var hlGeo = new THREE.SphereGeometry(1, 28, 20);
    var hlMat = new THREE.MeshStandardMaterial({
      roughness: 0.28, metalness: 0.05, envMapIntensity: 0.9,
      bumpMap: bumpTex, bumpScale: 0.01
    });
    hlPoints = new THREE.InstancedMesh(hlGeo, hlMat, 512);
    hlPoints.count = 0;
    hlPoints.frustumCulled = false;
    hlPoints.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(hlPoints);
    var hlg = new THREE.BufferGeometry();
    hlg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(0), 3));
    hlLines = new THREE.LineSegments(hlg, new THREE.LineBasicMaterial({ color: 0xaFC4e8, transparent: true, opacity: 0.8 }));
    hlLines.frustumCulled = false;
    scene.add(hlLines);
    buildLabels();
    bindPointer(canvas);
    resize();
  }
  function buildLabels() {
    var host = ui.querySelector(".bm3-labels");
    host.innerHTML = ""; labelEls = {};
    for (var gi = 0; gi < GENRES21.length; gi++) {
      var gid = GENRES21[gi];
      if (!centroids[gid]) continue;
      var d = document.createElement("button");
      d.type = "button"; d.className = "bm3-label";
      d.textContent = genreName(gid);
      d.style.color = genreColor(gid);
      (function (gid2) {
        d.addEventListener("click", function () {
          var c = centroids[gid2]; if (!c) return;
          flyTo(new THREE.Vector3(c[0], c[1], c[2]), 95, reduced ? 0 : 1000);
        });
      })(gid);
      host.appendChild(d);
      labelEls[gid] = d;
    }
  }
  var _pv = null;
  function layoutLabels() {
    if (!camera || !renderer) return;
    if (!_pv) _pv = new THREE.Vector3();
    // Genre labels only once the camera is close enough for the
    // clusters to separate; at full-cloud distance they would pile up
    // on top of each other (the colours + basis note carry the meaning
    // from far away).
    var camD = rig ? camera.position.distanceTo(rig.tgt) : 999;
    var show = camD < 200;
    var w = ui.clientWidth, h = ui.clientHeight;
    for (var gid in labelEls) {
      var c = centroids[gid]; if (!c) continue;
      _pv.set(c[0], c[1], c[2]).project(camera);
      var el = labelEls[gid];
      if (!show || _pv.z > 1 || _pv.z < -1) { el.style.display = "none"; continue; }
      el.style.display = "";
      el.style.left = ((_pv.x * 0.5 + 0.5) * w) + "px";
      el.style.top = ((-_pv.y * 0.5 + 0.5) * h) + "px";
    }
  }

  /* ---------- camera (MEDICINE free-rig grammar) ---------- */
  function clampRig() {
    var F = rig; if (!F) return;
    /* ph is deliberately NOT clamped (user, 2026-12-24): the orbit rolls
       continuously over the top and underneath, so a vertical drag never
       dead-stops at the poles the way the universe map used to. sin/cos
       keep the camera position continuous for any ph. */
    F.rad = Math.max(7, Math.min(430, F.rad));
    var m = 150;
    F.tgt.x = Math.max(-m, Math.min(m, F.tgt.x));
    F.tgt.y = Math.max(-m, Math.min(m, F.tgt.y));
    F.tgt.z = Math.max(-m, Math.min(m, F.tgt.z));
  }
  function stepRig(dt) {
    var F = rig; if (!F || fly) return;
    if (!dragging) {
      var damp = Math.exp(-dt * 3.2);
      F.vth *= damp; F.vph *= damp; F.vrad *= damp; F.panv.multiplyScalar(damp);
      F.th += F.vth * dt; F.ph += F.vph * dt;
      F.rad *= Math.exp(F.vrad * dt);
      F.tgt.addScaledVector(F.panv, dt);
      if (!interacted && !reduced) F.th += dt * 0.02;
    }
    clampRig();
    var sp = Math.sin(F.ph);
    camera.position.set(
      F.tgt.x + F.rad * sp * Math.sin(F.th),
      F.tgt.y + F.rad * Math.cos(F.ph),
      F.tgt.z + F.rad * sp * Math.cos(F.th));
    camera.lookAt(F.tgt);
  }
  function flyTo(toTgt, toRad, dur, shiftPx) {
    if (!camera || !rig) return;
    if (shiftPx) {
      // keep the destination visible above the bottom info card: aim the
      // camera below the topic by the card's screen height share
      var sp0 = Math.sin(rig.ph);
      var endPos = new THREE.Vector3(
        toTgt.x + toRad * sp0 * Math.sin(rig.th),
        toTgt.y + toRad * Math.cos(rig.ph),
        toTgt.z + toRad * sp0 * Math.cos(rig.th));
      var scratch = new THREE.PerspectiveCamera();
      scratch.position.copy(endPos); scratch.lookAt(toTgt);
      var up = new THREE.Vector3(0, 1, 0).applyQuaternion(scratch.quaternion);
      var stageH = (renderer && renderer.domElement.clientHeight) || 600;
      var shiftWorld = shiftPx * 2 * toRad * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.max(200, stageH);
      toTgt = toTgt.clone().sub(up.multiplyScalar(shiftWorld));
    }
    if (!dur) { rig.tgt.copy(toTgt); rig.rad = toRad; fly = null; return; }
    fly = {
      t0: performance.now(), dur: dur,
      fp: camera.position.clone(), tp: null,
      fl: rig.tgt.clone(), tl: toTgt.clone(),
      fr: rig.rad, tr: toRad
    };
    // end position: keep current orbit angles around the new target
    var sp = Math.sin(rig.ph);
    fly.tp = new THREE.Vector3(
      toTgt.x + toRad * sp * Math.sin(rig.th),
      toTgt.y + toRad * Math.cos(rig.ph),
      toTgt.z + toRad * sp * Math.cos(rig.th));
  }
  function stepFly(now) {
    var F = fly; if (!F) return;
    var p = Math.max(0, Math.min(1, (now - F.t0) / F.dur));
    var e = p * p * p * (p * (p * 6 - 15) + 10); // smootherstep
    camera.position.lerpVectors(F.fp, F.tp, e);
    var look = F.fl.clone().lerp(F.tl, e);
    camera.lookAt(look);
    if (p >= 1) {
      rig.tgt.copy(F.tl); rig.rad = F.tr;
      rig.vth = rig.vph = rig.vrad = 0; rig.panv.set(0, 0, 0);
      fly = null;
    }
  }

  /* ---------- picking (screen-space, ~20px tolerance) ---------- */
  function pick(cx, cy) {
    if (!camera || !renderer) return -1;
    var rect = renderer.domElement.getBoundingClientRect();
    var w = rect.width, h = rect.height;
    var v = new THREE.Vector3();
    var best = -1, bestD = 22, bestZ = Infinity;
    for (var i = 0; i < N; i++) {
      v.set(posArr[i * 3], posArr[i * 3 + 1], posArr[i * 3 + 2]).project(camera);
      if (v.z > 1 || v.z < -1) continue;
      var sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
      var dx = sx - cx, dy = sy - cy, d = Math.sqrt(dx * dx + dy * dy);
      if (d < bestD || (Math.abs(d - bestD) < 3 && v.z < bestZ)) {
        if (d <= 22) { best = i; bestD = d; bestZ = v.z; }
      }
    }
    return best;
  }

  /* ---------- selection / detail ---------- */
  function nodePos(i) { return new THREE.Vector3(posArr[i * 3], posArr[i * 3 + 1], posArr[i * 3 + 2]); }
  function select(i, flyThere) {
    selected = i;
    updateHighlight();
    if (i >= 0) {
      fillCard(i);
      ui.querySelector(".bm3-card").hidden = false;
      if (flyThere) {
        var cardEl = ui.querySelector(".bm3-card");
        var shift = (!cardEl.hidden && cardEl.offsetHeight) ? cardEl.offsetHeight / 2 + 14 : 0;
        flyTo(nodePos(i), Math.max(15, 30 - Math.log2(degArr[i] + 1) * 1.6), reduced ? 0 : 900, shift);
      }
    } else {
      ui.querySelector(".bm3-card").hidden = true;
    }
  }
  function clearSelection() {
    selected = -1;
    updateHighlight();
    ui.querySelector(".bm3-card").hidden = true;
  }
  function fillCard(i) {
    var t = topics[i]; if (!t) return;
    var chip = ui.querySelector(".bm3-chip");
    chip.textContent = genreName(t.g);
    chip.style.background = genreColor(t.g);
    ui.querySelector(".bm3-card-title").textContent = topicTitle(i);
    var sub = "";
    try { sub = window.__libTakeaway ? window.__libTakeaway(t) : ""; } catch (e) {}
    if (!sub) {
      var b = topicBody(i);
      if (!b && topics[i] && topics[i].b === undefined && window.__libEnsureBody) {
        window.__libEnsureBody(i, function () { if (selected === i) fillCard(i); });
      }
      sub = b.length > 90 ? b.slice(0, 90) + "…" : b;
    }
    ui.querySelector(".bm3-card-sub").textContent = sub;
    ui.querySelector(".bm3-card-tap").textContent = L("tapDetail");
  }
  function updateHighlight() {
    if (!hlPoints) return;
    var idxs = [];
    if (selected >= 0) {
      idxs.push(selected);
      adj[selected].forEach(function (e) { idxs.push(e.to); });
    }
    var col = new THREE.Color();
    var m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3();
    var n = Math.min(idxs.length, 512);
    idxs.slice(0, n).forEach(function (ix, k) {
      var s = k === 0 ? 7.5 : 4.2 + Math.log2(degArr[ix] + 1) * 0.9;
      var r = 0.40 * s;
      pv.set(posArr[ix * 3], posArr[ix * 3 + 1], posArr[ix * 3 + 2]);
      sc.set(r, r, r);
      m4.compose(pv, q0, sc);
      hlPoints.setMatrixAt(k, m4);
      if (k === 0) col.setRGB(1, 1, 1); else col.set(genreColor(GENRES21[gidxArr[ix]]));
      hlPoints.setColorAt(k, col);
    });
    hlPoints.count = n;
    hlPoints.instanceMatrix.needsUpdate = true;
    if (hlPoints.instanceColor) hlPoints.instanceColor.needsUpdate = true;
    var lp = [];
    if (selected >= 0) adj[selected].forEach(function (e) {
      lp.push(posArr[selected * 3], posArr[selected * 3 + 1], posArr[selected * 3 + 2], posArr[e.to * 3], posArr[e.to * 3 + 1], posArr[e.to * 3 + 2]);
    });
    hlLines.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(lp), 3));
  }
  function openDetail(i, push) {
    var t0 = topics[i];
    if (t0 && t0.b === undefined && window.__libEnsureBody) {
      window.__libEnsureBody(i, function () { openDetail(i, push); });
      return;
    }
    if (push && detailIdx >= 0 && detailIdx !== i) hist.push(detailIdx);
    detailIdx = i;
    select(i, true);
    renderDetail(i);
    ui.querySelector(".bm3-panel").hidden = false;
  }
  function renderDetail(i) {
    var t = topics[i]; if (!t) return;
    ui.querySelector(".bm3-ptitle").textContent = topicTitle(i);
    var back = ui.querySelector(".bm3-back");
    back.textContent = "‹ " + L("back");
    back.style.visibility = hist.length ? "visible" : "hidden";
    var host = ui.querySelector(".bm3-pbody");
    host.innerHTML = "";
    var chipRow = document.createElement("div");
    chipRow.className = "bm3-chips";
    var gc = document.createElement("span");
    gc.className = "bm3-chip"; gc.textContent = genreName(t.g); gc.style.background = genreColor(t.g);
    chipRow.appendChild(gc);
    if (t.d) {
      var dc = document.createElement("span");
      dc.className = "bm3-chip bm3-chip-dim";
      dc.textContent = t.d === "易" ? L("diffEasy") : t.d === "難" ? L("diffHard") : L("diffMid");
      chipRow.appendChild(dc);
    }
    host.appendChild(chipRow);
    var h = document.createElement("h3");
    h.className = "bm3-dtitle"; h.textContent = topicTitle(i);
    host.appendChild(h);
    if (t.fig && window.__libDiagram) {
      try { var fg = window.__libDiagram(t.fig, t.x); if (fg) { var fw = document.createElement("div"); fw.className = "bm3-fig"; fw.appendChild(fg); host.appendChild(fw); } } catch (e) {}
    }
    topicBody(i).split("\n").forEach(function (para) {
      if (!para.trim()) return;
      var p = document.createElement("p"); p.textContent = para; host.appendChild(p);
    });
    var tk = "";
    try { tk = window.__libTakeaway ? window.__libTakeaway(t) : ""; } catch (e) {}
    if (tk) {
      var box = document.createElement("div"); box.className = "bm3-take";
      box.innerHTML = "<span>" + esc(L("takeaway")) + "</span><p></p>";
      box.querySelector("p").textContent = tk;
      host.appendChild(box);
    }
    var rel = (adj[i] || []).slice().sort(function (a, b) { return degArr[b.to] - degArr[a.to]; });
    if (rel.length) {
      var rh = document.createElement("h4"); rh.className = "bm3-relh"; rh.textContent = L("related") + " (" + rel.length + ")";
      host.appendChild(rh);
      var list = document.createElement("div"); list.className = "bm3-rel";
      rel.forEach(function (e2) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "bm3-relbtn";
        var kwTxt = e2.kw === "__genre__" ? L("sameGenre") : e2.kw;
        b.innerHTML = '<span class="bm3-relkw"></span><span class="bm3-relt"></span>';
        b.querySelector(".bm3-relkw").textContent = kwTxt;
        b.querySelector(".bm3-relkw").style.background = genreColor(topics[e2.to].g);
        b.querySelector(".bm3-relt").textContent = topicTitle(e2.to);
        b.addEventListener("click", function () { openDetail(e2.to, true); });
        list.appendChild(b);
      });
      host.appendChild(list);
    }
    host.scrollTop = 0;
  }
  function detailBack() {
    if (!hist.length) { closeDetail(); return; }
    var i = hist.pop();
    detailIdx = i;
    select(i, true);
    renderDetail(i);
  }
  function closeDetail() {
    detailIdx = -1; hist = [];
    if (ui) ui.querySelector(".bm3-panel").hidden = true;
  }

  /* ---------- pointer (orbit / pan / pinch / tap) ---------- */
  var dragging = false, pointers = {}, pinchD = 0, pinchMid = null;
  var lastTap = null, resetAnim = null;
  /* The default view = the rig the map opens with (see build():
     tgt origin, rad 265, th 0.7, ph 1.12). Double-tap flies back to
     it: flyTo carries target + radius, resetAnim carries the orbit
     angles, both eased over the same 650ms. */
  var HOME = { th: 0.7, ph: 1.12, rad: 265 };
  function resetView() {
    if (!rig || !camera) return;
    interacted = true;
    resetAnim = { t0: performance.now(), dur: 650, fth: rig.th, fph: rig.ph };
    rig.vth = rig.vph = rig.vrad = 0; rig.panv.set(0, 0, 0);
    flyTo(new THREE.Vector3(0, 0, 0), HOME.rad, 650);
  }
  function stepReset(now) {
    if (!resetAnim || !rig) return;
    var p = Math.max(0, Math.min(1, (now - resetAnim.t0) / resetAnim.dur));
    var e = p * p * p * (p * (p * 6 - 15) + 10);
    rig.th = resetAnim.fth + (HOME.th - resetAnim.fth) * e;
    rig.ph = resetAnim.fph + (HOME.ph - resetAnim.fph) * e;
    if (p >= 1) resetAnim = null;
  }
  function bindPointer(canvas) {
    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", function (ev) {
      ev.stopPropagation();
      interacted = true;
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY, pan: ev.button === 2 || ev.shiftKey };
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic / already-released pointers */ }
      if (Object.keys(pointers).length === 1) {
        dragging = true;
        downInfo = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp, moved: 0, id: ev.pointerId };
      } else {
        downInfo = null;
        var ps = Object.values(pointers);
        pinchD = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
        pinchMid = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
      }
      fly = null;
      resetAnim = null;
    });
    canvas.addEventListener("pointermove", function (ev) {
      ev.stopPropagation();
      var p = pointers[ev.pointerId];
      if (!p) return;
      var dx = ev.clientX - p.x, dy = ev.clientY - p.y;
      if (downInfo && downInfo.id === ev.pointerId) downInfo.moved = Math.max(downInfo.moved, Math.hypot(ev.clientX - downInfo.x, ev.clientY - downInfo.y));
      var ps = Object.values(pointers);
      if (ps.length === 2) {
        p.x = ev.clientX; p.y = ev.clientY;
        var nd = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
        var nm = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
        if (pinchD > 0) {
          rig.vrad = 0;
          var oldRad = rig.rad;
          rig.rad = Math.max(7, Math.min(430, rig.rad * (pinchD / Math.max(20, nd))));
          /* focal pinch (common map grammar, 2026-12-23): the world
             point under the pinch centre stays under it — shift the
             target toward that point by the dolly fraction, on top
             of the midpoint pan below */
          var W = focalPoint(nm.x, nm.y);
          if (W && oldRad > 0) rig.tgt.addScaledVector(W.sub(rig.tgt), 1 - rig.rad / oldRad);
          panBy(nm.x - pinchMid.x, nm.y - pinchMid.y, 0.6);
          clampRig();
        }
        pinchD = nd; pinchMid = nm;
        return;
      }
      p.x = ev.clientX; p.y = ev.clientY;
      if (p.pan) { panBy(dx, dy, 1); rig.vth = 0; rig.vph = 0; }
      else {
        var dth = -dx * 0.0052, dph = -dy * 0.0052;
        rig.th += dth; rig.ph += dph;
        rig.vth = dth * 60; rig.vph = dph * 60;
        clampRig();
      }
    });
    function endPointer(ev) {
      ev.stopPropagation();
      var wasTap = false, tx = 0, ty = 0;
      if (downInfo && downInfo.id === ev.pointerId && downInfo.moved < 8 && ev.timeStamp - downInfo.t < 500 && Object.keys(pointers).length === 1) {
        wasTap = true; tx = ev.clientX; ty = ev.clientY;
      }
      delete pointers[ev.pointerId];
      if (!Object.keys(pointers).length) { dragging = false; downInfo = null; }
      if (wasTap) {
        /* double-tap = reset to the default view (common map
           grammar, 2026-12-23): a second tap within 320ms near the
           first resets instead of selecting */
        var now = ev.timeStamp; /* event time, not handler time */
        if (lastTap && now - lastTap.t < 320 && Math.hypot(tx - lastTap.x, ty - lastTap.y) < 48) {
          lastTap = null;
          resetView();
          return;
        }
        lastTap = { t: now, x: tx, y: ty };
        handleTap(tx, ty);
      }
    }
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
    canvas.addEventListener("wheel", function (ev) {
      ev.stopPropagation();
      ev.preventDefault();
      interacted = true;
      fly = null;
      rig.vrad = Math.max(-3, Math.min(3, rig.vrad + ev.deltaY * 0.0035));
      /* focal wheel zoom (common map grammar, 2026-12-23): bias the
         target toward the world point under the pointer by the
         fraction this notch will dolly, so the zoom centres on the
         pointer, not the screen centre */
      var W = focalPoint(ev.clientX, ev.clientY);
      if (W) { rig.tgt.addScaledVector(W.sub(rig.tgt), 1 - Math.exp(ev.deltaY * 0.0011)); clampRig(); }
    }, { passive: false });
  }
  var downInfo = null;
  /* World point under a screen position, on the plane through the
     orbit target perpendicular to the view direction — the focus
     point for pinch / wheel zoom (common map grammar, 2026-12-23). */
  var _fv = null, _fn = null;
  function focalPoint(cx, cy) {
    if (!camera || !renderer || !rig) return null;
    var rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    if (!_fv) { _fv = new THREE.Vector3(); _fn = new THREE.Vector3(); }
    _fv.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1, 0.5)
      .unproject(camera).sub(camera.position).normalize();
    camera.getWorldDirection(_fn);
    var denom = _fv.dot(_fn);
    if (Math.abs(denom) < 1e-6) return null;
    var t = rig.tgt.clone().sub(camera.position).dot(_fn) / denom;
    return camera.position.clone().addScaledVector(_fv, t);
  }
  function panBy(dx, dy, scaleF) {
    if (!camera || !rig) return;
    var dist = rig.rad;
    var f = dist * 0.0016 * (scaleF || 1);
    var right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
    var up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
    var mv = right.multiplyScalar(-dx * f).add(up.multiplyScalar(dy * f));
    rig.tgt.add(mv);
    rig.panv.copy(mv.multiplyScalar(60));
    clampRig();
  }
  function handleTap(cx, cy) {
    if (detailIdx >= 0) return; // detail open: canvas taps are inert
    var rect = renderer.domElement.getBoundingClientRect();
    var i = pick(cx - rect.left, cy - rect.top);
    if (i < 0) { clearSelection(); return; }
    if (i === selected) openDetail(i, false);
    else select(i, true);
  }

  /* ---------- fullscreen (two-tier, 2026-12-23) ----------
     Tier 1: native Fullscreen API on the stage element.
     Tier 2: pseudo-fullscreen frame (.bm3-fs-frame on the stage,
     the host page's own .bv-fs pattern) for environments where the
     native API is absent (iPhone Safari / WebView) or where the
     request is rejected or silently never takes effect. The toggle
     button exits whichever tier is active; the device back button
     also leaves the fallback frame (history entry armed on entry,
     the MEDICINE map's established pattern). */
  var fsFallback = false, fsHistArmed = false, fsSelfPop = false, fsWanted = false;
  var fsSavedOverflow = null;
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function fsOn() { return !!fsElement() || fsFallback; }
  /* Route selection (2026-12-23, swipe-exit fix): (1) iOS / iPadOS
     Safari exits native fullscreen on a downward swipe from the top
     edge — a browser gesture no page code can suppress — and that
     swipe is this map's main drag, so on Apple touch devices the
     fallback frame is taken from the start. Detection is
     capability-based: iPadOS 13+ sends a desktop Mac UA, but its
     platform is MacIntel WITH multi-touch, while a real Mac reports
     maxTouchPoints 0. (2) A native request can also "succeed" in an
     in-app WebView while the stage never actually fills the
     viewport, leaving the state claiming fullscreen over an
     embedded view (user report, 2026-12-23, COSMOS): entry is
     judged by measurement below — if the stage does not cover the
     visible viewport shortly after entry, the native route counts
     as failed and the fallback frame takes over. */
  function fsTouchIOS() {
    var p = navigator.platform || "", ua = navigator.userAgent || "";
    if (/iP(hone|ad|od)/.test(p) || /iP(hone|ad|od)/.test(ua)) return true;
    return p === "MacIntel" && (navigator.maxTouchPoints || 0) > 1;
  }
  function fsCoversVp(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    var vv = window.visualViewport;
    var W = vv ? vv.width : window.innerWidth, H = vv ? vv.height : window.innerHeight;
    return r.width >= W - 8 && r.height >= H - 8 && Math.abs(r.left) <= 8 && Math.abs(r.top) <= 8;
  }
  function fsDisplayFull() { try { return !window.matchMedia || window.matchMedia("(display-mode: fullscreen)").matches; } catch (e) { return true; } }
  /* DC-F4 guard wiring (2026-12-25): while this surface is fullscreen,
     LayerFSGuard owns all gestures (touch-action:none, iOS gesture
     suppression, overscroll/viewport lock, double-tap full reset).
     fsgOv records any document overflow the surface itself restored
     (fallback frames manage it too) so unlock never fights it. */
  var fsgH = null, fsgFb = false, fsgOv = { h: null, b: null };
  function fsgSync() {
    var on = fsOn();
    if (on) {
      if (!fsgH && window.LayerFSGuard) { fsgH = window.LayerFSGuard.lock(stage, { onReset: function () { resetView(); } }); fsgFb = fsFallback; fsgOv = { h: null, b: null }; }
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
  function syncFs() {
    if (!ui) return;
    fsgSync();
    applyLang();
    resize();
    // Rotation / URL-bar settle can report stale sizes at event time;
    // re-measure once shortly after as well.
    setTimeout(resize, 350);
  }
  function enterFsFallback() {
    if (fsFallback || !stage) return;
    fsFallback = true;
    stage.classList.add("bm3-fs-frame");
    fsSavedOverflow = document.documentElement.style.overflow || "";
    document.documentElement.style.overflow = "hidden";
    try { history.pushState({ bm3fs: true }, ""); fsHistArmed = true; } catch (e) {}
    syncFs();
  }
  function exitFsFallback() {
    if (!fsFallback) return;
    fsFallback = false;
    fsWanted = false;
    if (stage) stage.classList.remove("bm3-fs-frame");
    document.documentElement.style.overflow = fsSavedOverflow || "";
    fsSavedOverflow = null;
    if (fsHistArmed) {
      fsHistArmed = false; fsSelfPop = true;
      try { history.back(); } catch (e) {}
    }
    syncFs();
  }
  /* The two tiers are mutually exclusive: if the native request was
     still in flight when the 450ms watchdog took the fallback frame
     and the native tier then engages after all, the frame must come
     off -- otherwise exiting the native tier later leaves the frame
     behind, claiming fullscreen over the normal layout (measured in
     headless Chromium, where native entry can be slow). fsWanted
     stays true: the native tier is the active fullscreen now. */
  function dropFsFallbackForNative() {
    if (!fsFallback) return;
    fsFallback = false;
    if (stage) stage.classList.remove("bm3-fs-frame");
    document.documentElement.style.overflow = fsSavedOverflow || "";
    fsSavedOverflow = null;
    if (fsHistArmed) {
      fsHistArmed = false; fsSelfPop = true;
      try { history.back(); } catch (e) {}
    }
    syncFs();
  }
  function toggleFS() {
    if (fsElement()) {
      fsWanted = false;
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      return;
    }
    if (fsFallback) { exitFsFallback(); return; }
    if (!stage) return;
    fsWanted = true;
    if (fsTouchIOS()) { enterFsFallback(); return; }
    var p = null;
    try {
      if (stage.requestFullscreen) p = stage.requestFullscreen();
      else if (stage.webkitRequestFullscreen) p = stage.webkitRequestFullscreen();
    } catch (e) { p = null; }
    if (p && p.catch) p.catch(function () { if (fsWanted) enterFsFallback(); });
    else if (!stage.requestFullscreen && !stage.webkitRequestFullscreen) enterFsFallback();
    // Some WebViews expose requestFullscreen yet never enter and never
    // reject: if nothing has happened shortly after, take the fallback.
    setTimeout(function () {
      if (fsWanted && !fsElement() && !fsFallback) enterFsFallback();
    }, 450);
    // WebViews that "enter" on paper while the stage never fills the
    // viewport: judged by measurement — leave native, take the frame.
    setTimeout(function () {
      if (!fsWanted || fsFallback) return;
      var nel = fsElement();
      if (nel === stage && !(fsCoversVp(stage) && fsDisplayFull())) {
        if (document.exitFullscreen) document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        enterFsFallback();
      }
    }, 800);
  }
  document.addEventListener("fullscreenchange", function () {
    if (fsElement() && fsFallback) dropFsFallbackForNative();
    if (!fsElement() && !fsFallback) fsWanted = false;
    syncFs();
  });
  document.addEventListener("webkitfullscreenchange", function () {
    if (fsElement() && fsFallback) dropFsFallbackForNative();
    if (!fsElement() && !fsFallback) fsWanted = false;
    syncFs();
  });
  window.addEventListener("popstate", function () {
    if (fsSelfPop) { fsSelfPop = false; return; }
    if (fsFallback) {
      // The device back button consumed the entry armed on entry:
      // leave the fallback frame to match the navigation (no second
      // history.back -- the entry is already gone).
      fsFallback = false; fsHistArmed = false; fsWanted = false;
      if (stage) stage.classList.remove("bm3-fs-frame");
      document.documentElement.style.overflow = fsSavedOverflow || "";
      fsSavedOverflow = null;
      syncFs();
    }
  });

  /* ---------- activation ---------- */
  function resize() {
    if (!renderer || !ui) return;
    var w = ui.clientWidth, h = ui.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // (node sizing is world-space now; no point-size uniform to sync)
  }
  function loop(now) {
    if (!active) return;
    raf = requestAnimationFrame(loop);
    var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
    lastT = now;
    stepReset(now);
    if (fly) stepFly(now); else stepRig(dt);
    // link web fades with distance (cheap LOD: fewer overdraw surprises)
    if (lines) lines.material.opacity = rig.rad > 200 ? 0.05 : rig.rad > 120 ? 0.09 : 0.15;
    renderer.render(scene, camera);
    layoutLabels();
  }
  var prevOnBtn = null;
  function activate() {
    if (active) return;
    active = true;
    if (btn) btn.classList.add("on");
    // The brain app keeps its own current-view button highlighted; move
    // the highlight to this view while the map is open and hand it back
    // on exit (setView early-returns for the already-current view, so
    // without this the row could end up with no highlighted button).
    prevOnBtn = null;
    if (btn && btn.parentNode) {
      var sib = btn.parentNode.querySelectorAll("[data-bv-mode].on");
      if (sib.length) { prevOnBtn = sib[0]; prevOnBtn.classList.remove("on"); }
    }
    ui.hidden = false;
    var loadEl = ui.querySelector(".bm3-loading");
    var begin = function () {
      window.__libEnsure(function () {
        if (!active) return;
        try {
          assembleData();
          buildScene();
          built = true;
          loadEl.hidden = true;
          resize();
          lastT = 0;
          raf = requestAnimationFrame(loop);
        } catch (err) {
          loadEl.textContent = L("glFail");
        }
      });
    };
    if (built) { loadEl.hidden = true; resize(); lastT = 0; raf = requestAnimationFrame(loop); return; }
    if (building) return;
    building = true;
    loadEl.hidden = false;
    var jobs = [];
    if (!window.__BRAIN_MAP3D__) jobs.push(loadScript("assets/brain-map3d-data.js"));
    if (!window.THREE) jobs.push(loadScript("assets/brain-map3d-three.min.js"));
    Promise.all(jobs).then(function () {
      THREE = window.THREE;
      building = false;
      begin();
    }).catch(function () {
      building = false;
      loadEl.textContent = L("glFail");
    });
  }
  function deactivate() {
    if (!active) return;
    // Leaving the view while fullscreen is up (either tier) must not
    // strand the stage in fullscreen showing another view.
    if (fsFallback) exitFsFallback();
    else if (fsElement()) {
      fsWanted = false;
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
    active = false;
    if (btn) btn.classList.remove("on");
    if (prevOnBtn && btn && btn.parentNode && !btn.parentNode.querySelector("[data-bv-mode].on")) {
      prevOnBtn.classList.add("on");
    }
    prevOnBtn = null;
    if (ui) ui.hidden = true;
    if (raf) cancelAnimationFrame(raf);
    closeDetail();
  }

  /* ---------- boot: inject the view button ---------- */
  function inject() {
    root = document.getElementById("brainRoot");
    if (!root) return false;
    var views = root.querySelector(".bv-views");
    stage = root.querySelector(".bv-stagewrap");
    if (!views || !stage) return false;
    if (views.querySelector("[data-bm3]")) return true;
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bv-view-btn";
    btn.setAttribute("data-bm3", "map3d");
    btn.textContent = L("view");
    btn.addEventListener("click", function () { activate(); });
    views.appendChild(btn);
    views.querySelectorAll("[data-bv-mode]").forEach(function (b) {
      b.addEventListener("click", function () { deactivate(); });
    });
    buildUI();
    new MutationObserver(function () { applyLang(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    window.addEventListener("resize", resize);
    // Orientation / viewport tracking (2026-12-23): rotation does not
    // always surface as a window resize (iOS Safari/WebView), and the
    // visual viewport is what actually changes when mobile browser
    // chrome shows/hides. Follow all three signals; resize() is
    // idempotent and cheap. The delayed re-measure covers the stale
    // dimensions iOS reports at orientationchange time.
    window.addEventListener("orientationchange", function () {
      resize();
      setTimeout(resize, 350);
    });
    if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
    return true;
  }
  var tries = 0;
  var iv = setInterval(function () {
    if (inject() || ++tries > 120) clearInterval(iv);
  }, 250);
  if (document.readyState !== "loading") { if (inject()) clearInterval(iv); }
  else document.addEventListener("DOMContentLoaded", function () { if (inject()) clearInterval(iv); });

  /* verification hooks */
  window.__bm3 = {
    activate: function () { if (btn) btn.click(); },
    deactivate: deactivate,
    isActive: function () { return active; },
    isBuilt: function () { return built; },
    count: function () { return N; },
    edgeCount: function () { var D = window.__BRAIN_MAP3D__; return D ? D.edges.length : 0; },
    select: function (i) { select(i, false); },
    selected: function () { return selected; },
    openDetail: function (i) { openDetail(i, false); },
    detail: function () { return detailIdx; },
    back: detailBack,
    closeDetail: closeDetail,
    clearSelection: clearSelection,
    screenPos: function (i) {
      if (!camera || !renderer) return null;
      var v = nodePos(i).project(camera);
      var r = renderer.domElement.getBoundingClientRect();
      return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height, z: v.z };
    },
    rig: function () { return rig ? { rad: rig.rad, th: rig.th, ph: rig.ph, tgt: [rig.tgt.x, rig.tgt.y, rig.tgt.z] } : null; },
    pickAt: function (cx, cy) { var r = renderer.domElement.getBoundingClientRect(); return pick(cx - r.left, cy - r.top); },
    posOf: function (i) { return [posArr[i * 3], posArr[i * 3 + 1], posArr[i * 3 + 2]]; },
    genreOf: function (i) { return GENRES21[gidxArr[i]]; },
    degreeOf: function (i) { return degArr[i]; },
    neighbours: function (i) { return (adj[i] || []).map(function (e) { return e.to; }); },
    fsState: function () {
      return {
        on: fsOn(),
        native: !!fsElement(),
        fallback: fsFallback,
        ui: ui ? [ui.clientWidth, ui.clientHeight] : null,
        canvas: renderer ? [renderer.domElement.width, renderer.domElement.height] : null
      };
    },
    toggleFS: toggleFS,
    version: "2026-12-23-fs3"
  };
})();
