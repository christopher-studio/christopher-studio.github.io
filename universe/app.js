/* ===== DC-F4 fullscreen gesture guard (layer-library/guard v1.0.0, inlined) =====
   This surface is a permanent full-viewport app, so the guard is locked at
   boot (guard usage note for always-fullscreen surfaces). Double-tap reset =
   goHome + earth distance home + earth orientation reset. */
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
/* STUDIO Universe — full celestial sphere edition.
   Layout basis (shown in UI too):
   - You stand at the centre and can look in EVERY direction (360 deg,
     zenith to nadir): constellation centres live on the whole celestial
     sphere (radius DOME). Centres are placed by cross-room link density
     (real data): a Fibonacci-sphere start + link-density attraction,
     then a constrained relaxation that keeps every pair of constellation
     regions (star spread + figure extent) from overlapping — strongly
     linked rooms end up as close as the no-overlap spacing allows.
     Fixed exclusion zones keep the Sun and Earth clear of every region.
   - Constellation size = card count of the room. Every star is a
     SOLID 3D SPHERE (InstancedMesh — the same construction as the
     BRAIN knowledge map: real geometry, shaded, with its own
     emissive floor) placed at its own radius inside the
     constellation — layered depth shells, so nearer stars read
     larger and the field has true depth; the on-sky layout (which
     ray each star sits on) is unchanged. Star size AND brightness =
     per-room log-normalised representative number (card.b; bn =
     (b-0.25)/0.75 in [0,1]), but EVERY star keeps a high floor of
     size and brightness: real-device legibility comes first, and a
     bigger number only makes a star larger and brighter — never
     dimmer. Behind everything sits a
     background starfield (13,000 stars on layered shells 750..1600,
     40% gathered into a soft Milky-Way band) that fills every
     direction, zenith to nadir: pure sky texture — NOT cards, never
     pickable, always smaller and dimmer than any card star.

   - Star positions / relation lines inside a constellation come only from
     real field matches (genre / era / author / field) in the index.
   - The constellation FIGURE of each room is drawn BY the stars and lines
     themselves: bright figure-stars + connecting lines trace a motif taken
     from the room's own content (SOUND = record, MEDICINE = capsule, ...),
     over a very faint filled silhouette. Figures are OFF by default:
     while OFF, relation lines and silhouettes are hidden too and only
     stars are shown; ON restores lines + figures.
   - Sun = textured 3D body (portal entrance). Earth = real Blue Marble
     texture 3D globe; approach it and every place-backed card (ART works
     + UNESCO World Heritage) stands at its real latitude/longitude with
     the reason shown on its card.
   Controls: drag = look around (grab the sky) / rotate globe in earth
   mode; pinch = smooth focal zoom (sky: fov, earth: dolly); two-finger
   twist = roll the view in the screen plane (a half-turn shows the
   globe upside down); wheel = zoom at cursor; tap = select; double-tap
   / home button = back to full sky (position, zoom AND roll reset).
   No auto-rotation. */
window.STUDIO_EARTH_GLOBE_URL='https://christopher-studio.github.io/art/#globeWrap';
const $=s=>document.querySelector(s);
const qs=new URLSearchParams(location.search);
let LANG=qs.get('lang')||(function(){try{return localStorage.getItem('studio-lang');}catch(e){return null;}})()||'ja';
const T={ja:{basis:'全天配置：あなたを中心に、星座を天球全体（360度・真上から真下まで）へ配置しました。星座同士の近さ＝部屋間の横断リンク密度（実データ集計）で、関係の強い星座ほど近づけつつ、星座同士の領域（星の広がりと星座絵の大きさ）が重ならないよう間隔を空けて配置しています。星座の大きさ＝その部屋のカード数。星は立体の球で、星座ごとに奥行き（距離の層）のある3D空間に配置しています。どの星もはっきり見える明るさが下限で、代表数字（被引用数・人気度・売上等を部屋ごとに log 正規化）が大きい星ほど大きく強く光ります。背景に敷いた星も全天に立体的に散らしたもので、カードではなく星空の質感のための背景星です。星座内の星の並びと線＝同じジャンル／年代／作者／分野など実フィールドの一致で結んだ関係のみ。星座絵＝その部屋の内容に由来するモチーフ（音楽＝レコード盤、お薬＝カプセル等）を、明るい星と結線そのもので描いたもの（薄い図像は補助）。星座絵は既定でOFFで、その間は線も出ず星だけが見えます。ONにすると線と星座絵が出ます。太陽＝ポータルへの入口、地球＝実テクスチャの3D地球儀。地球に近づくと、場所の裏取りがあるカード（美術の作品115件＋世界遺産1,271件＋ジャンル別の場所ピン）が実際の緯度・経度の位置に立ち、カードにその理由が出ます（世界遺産＝UNESCO公式座標、作品＝Wikidataで裏取りした実座標）。地球には近くまで寄ることができ、近づくと密集したピンが1件ずつに分かれて見え、近くのピンの名前が出ます。ピンをタップするとその場で要約プレビューが開き、プレビューをタップすると理由つきの詳細カードになります。地球を開いている間は、左パネルが地球のジャンル凡例に切り替わり、ピンはジャンル色で分かれ、凡例をタップするとそのジャンルだけを表示できます。',pvOpen:'タップで詳細カード',sun:'太陽 — STUDIOポータル',earth:'地球 — 全STUDIO場所ピン地球儀',open:'この部屋で詳しく見る',openCard:'カードに行く',pins:'場所ピン（座標つきカード）',enter:'地球に近づく',earthMeta:'場所の裏取りがあるカードが、実在の緯度経度の位置に立っています。',workReason:'この場所は作品『{t}』に結びつく実在の場所です。裏取り済みの緯度・経度どおり、地球上のこの位置に配置されています。',herReason:'{country}のUNESCO世界遺産『{t}』（{y}年登録・{cat}）。UNESCO公式座標の緯度・経度どおりに配置されています。',cluReason:'この一帯の世界遺産 {n} 件を、代表点にまとめたピンです。例：『{t}』（{country}）。各遺産の公式座標は ART の地球儀で1件ずつ見られます。',catC:'文化遺産',catN:'自然遺産',catM:'複合遺産',coords:'緯度 {lat} / 経度 {lng}',portal:'STUDIOポータル',dots:'国ドット',cpTitle:'国を探す',cpSearch:'国名で検索',cpEmpty:'その名前の国はまだありません。別の言葉で試してください。',dotsBasis:' 国ドットモード：地球の陸地を約5.8万個のドットの集まりで表し（国境データ＝Natural Earth 110m）、国を選ぶと他のドットが暗く落ち、その国のドットだけが大きく橙色に光ります。国の形の薄い塗りと輪郭線も重ね、国名はリーダー線つきラベルで示します。地球のドットをタップしても国を特定できます。'},
en:{basis:'Full-sky layout: you stand at the centre and the constellations are spread over the whole celestial sphere (360 degrees, zenith to nadir). Their distances come from real cross-room link density — strongly linked rooms sit as close as possible, while every pair of constellation regions (star spread plus figure size) keeps a clear gap so nothing overlaps. Constellation size = card count of the room. Each star is a solid sphere placed in real 3D space, with depth layers inside every constellation. Every star keeps a floor of clear visibility; a larger representative number (citations / popularity / sales..., log-normalised per room) makes a star bigger and brighter. The background stars are spread through the whole sky in 3D too — they are not cards, only the texture of the sky. Star positions and lines inside a constellation come only from real field matches (genre / era / author / field). The constellation figure is drawn BY stars and lines themselves, tracing a motif from the room\u2019s own content (MUSIC = a record, MEDICINE = a capsule...), over a faint silhouette. Figures are OFF by default — while off, no lines are shown either, only stars; turn figures on to see lines and figures. Sun = portal entrance; Earth = a real-texture 3D globe. Approach the Earth and every place-backed card (115 ART works + 1,271 World Heritage sites + genre place pins) stands at its real latitude/longitude, with the reason on its card (Heritage = official UNESCO coordinates; works = Wikidata-verified coordinates). You can move in close to the Earth: zoomed in, dense pins separate into individual places and nearby pins show their names. Tapping a pin opens a small summary preview right there; tapping the preview opens the full card with the reason. While the Earth is open, the side panel becomes a genre legend, pins are coloured by genre, and tapping a legend row isolates that genre.',pvOpen:'Tap for the full card',sun:'Sun — STUDIO portal',earth:'Earth — place-pin globe of all STUDIO',open:'Open in this room',openCard:'Go to the card',pins:'Place pins (cards with coordinates)',enter:'Approach the Earth',earthMeta:'Cards with verified places stand at their real latitude/longitude.',workReason:'This is the real place tied to the work \u201c{t}\u201d, placed at its verified latitude/longitude on the globe.',herReason:'UNESCO World Heritage \u201c{t}\u201d in {country} (inscribed {y}, {cat}), placed at the official UNESCO coordinates.',cluReason:'A pin grouping {n} World Heritage sites of this area at a representative point, e.g. \u201c{t}\u201d ({country}). Each site\u2019s own coordinates are on the ART globe.',catC:'Cultural',catN:'Natural',catM:'Mixed',coords:'Lat {lat} / Lng {lng}',portal:'STUDIO Portal',dots:'Country dots',cpTitle:'Find a country',cpSearch:'Search countries',cpEmpty:'No country by that name yet. Try a different spelling.',dotsBasis:' Country-dots mode: the land is drawn as a field of about 58k dots (borders: Natural Earth 110m). Pick a country and every other dot dims down while that country\u2019s dots grow and glow orange, with a thin fill and outline of its shape underneath and its name on a leader-line label. Tapping the dotted globe also identifies a country.'}};
let REQ_LANG=LANG; if(!T[LANG])LANG='en'; /* page UI ships ja/en only: an unsupported ?lang must not kill the page. REQ_LANG keeps the visitor's language for country names (all 10 languages). */
/* ===== U10 i18n (DC-B8 fix, 2026-12-29): full 10-language UI tables =====
   Additive only: the original ja/en entries of T above stay byte-identical.
   New keys for ja/en and full tables for ko/zh/zht/es/fr/de/pt/it are added
   here. Language source of truth = localStorage "studio-lang" (portal
   LANG-SNIPPET pattern); the page hook is window.__STUDIO_APPLY_LANG__. */
Object.assign(T.ja,{title:'STUDIO Universe — 星座で見るSTUDIO',h1:'STUDIO 宇宙 — 星座マップ',sub:'星座＝部屋／星＝カード。全天（360度・真上から真下まで）に、カード同士の実データの関係で、重ならないよう星座を配置しています。',fs:'全画面',home:'全天に戻る',art:'星座絵',op:'濃さ',basisTitle:'配置と線の根拠',backAria:'STUDIOポータルに戻る',legendEarth:'地球のジャンル — タップで分ける',legendRooms:'{n}星座（部屋）— タップで寄る',sunMeta:'STUDIO全体の入口と、今日のおすすめへ。',earthAgain:'タップでもう一度地球を選ぶと、そのまま近づけます。',placeWork:'作品の場所',wh:'世界遺産',clusterTitle:'世界遺産 {n} 件',metaYear:'年 / Year: ',metaAuthor:'作者 / Author: ',metaTags:'分類 / Tags: ',metaFigure:'代表数字 / Figure: '});
Object.assign(T.en,{title:'STUDIO Universe — STUDIO in Constellations',h1:'STUDIO Universe — Constellation Map',sub:'Constellations = rooms / stars = cards. Across the whole sky (360 degrees, zenith to nadir), the constellations are laid out without overlap, following the real data relationships between the cards.',fs:'Fullscreen',home:'Back to the whole sky',art:'Figures',op:'Strength',basisTitle:'Why this layout and these lines',backAria:'Back to the STUDIO portal',legendEarth:'Earth genres — tap to isolate',legendRooms:'{n} constellations (rooms) — tap to approach',sunMeta:'Entrance to all of STUDIO and today’s picks.',earthAgain:'Tap the Earth once more to approach it right here.',placeWork:'Place of a work',wh:'World Heritage',clusterTitle:'World Heritage {n} sites',metaYear:'年 / Year: ',metaAuthor:'作者 / Author: ',metaTags:'分類 / Tags: ',metaFigure:'代表数字 / Figure: '});
T.ko={basis:'전천 배치: 당신이 중심에 있고, 별자리는 천구 전체(360도, 정수리부터 발밑까지)에 펼쳐져 있습니다. 별자리 사이의 가까움 = 방 사이의 횡단 링크 밀도(실제 데이터 집계)로, 관계가 강한 별자리일수록 가까이 두면서도 별자리끼리의 영역(별의 퍼짐과 별자리 그림의 크기)이 겹치지 않도록 간격을 두어 배치했습니다. 별자리의 크기 = 그 방의 카드 수. 별은 입체적인 구이며, 별자리마다 깊이(거리의 층)가 있는 3D 공간에 배치했습니다. 모든 별은 또렷이 보이는 밝기가 하한이며, 대표 숫자(인용 수·인기도·매출 등을 방마다 log 정규화)가 큰 별일수록 크고 강하게 빛납니다. 배경에 깐 별도 전천에 입체적으로 흩뿌린 것으로, 카드가 아니라 별하늘의 질감을 위한 배경별입니다. 별자리 안의 별의 배열과 선 = 같은 장르/연대/작가/분야 등 실제 필드의 일치로 맺은 관계만. 별자리 그림 = 그 방의 내용에서 온 모티프(음악 = 레코드판, 약 = 캡슐 등)를 밝은 별과 연결선 그 자체로 그린 것(옅은 그림은 보조). 별자리 그림은 기본 OFF이며, 그 동안은 선도 나오지 않고 별만 보입니다. ON으로 하면 선과 별자리 그림이 나옵니다. 태양 = 포털의 입구, 지구 = 실제 텍스처의 3D 지구본. 지구에 다가가면 장소가 확인된 카드(미술 작품 115점 + 세계유산 1,271곳 + 장르별 장소 핀)가 실제 위도·경도 위치에 서고, 카드에 그 이유가 나옵니다(세계유산 = UNESCO 공식 좌표, 작품 = Wikidata로 확인한 실제 좌표). 지구에는 가까이까지 다가갈 수 있어, 가까워지면 빽빽한 핀이 하나씩 나뉘어 보이고 가까운 핀의 이름이 나옵니다. 핀을 탭하면 그 자리에서 요약 미리보기가 열리고, 미리보기를 탭하면 이유가 있는 상세 카드가 됩니다. 지구가 열려 있는 동안 왼쪽 패널은 지구 장르 범례로 바뀌고, 핀은 장르 색으로 나뉘며, 범례를 탭하면 그 장르만 표시할 수 있습니다.',pvOpen:'탭하면 상세 카드',sun:'태양 — STUDIO 포털',earth:'지구 — STUDIO 전체 장소 핀 지구본',open:'이 방에서 자세히 보기',openCard:'카드로 가기',pins:'장소 핀 (좌표가 있는 카드)',enter:'지구에 다가가기',earthMeta:'장소가 확인된 카드가 실제 위도·경도 위치에 서 있습니다.',workReason:'이 장소는 작품 ‘{t}’와 연결되는 실제 장소입니다. 확인된 위도·경도 그대로 지구상의 이 위치에 배치했습니다.',herReason:'{country}의 UNESCO 세계유산 ‘{t}’({y}년 등록·{cat}). UNESCO 공식 좌표의 위도·경도 그대로 배치했습니다.',cluReason:'이 일대의 세계유산 {n}곳을 대표점에 묶은 핀입니다. 예: ‘{t}’({country}). 각 유산의 공식 좌표는 ART 지구본에서 하나씩 볼 수 있습니다.',catC:'문화유산',catN:'자연유산',catM:'복합유산',coords:'위도 {lat} / 경도 {lng}',portal:'STUDIO 포털',dots:'국가 도트',cpTitle:'나라 찾기',cpSearch:'나라 이름으로 검색',cpEmpty:'그 이름의 나라는 아직 없습니다. 다른 말로 시도해 보세요.',dotsBasis:' 국가 도트 모드: 지구의 육지를 약 5.8만 개의 도트 집합으로 나타내고(국경 데이터 = Natural Earth 110m), 나라를 고르면 다른 도트가 어둡게 가라앉고 그 나라의 도트만 크고 주황색으로 빛납니다. 나라 모양의 옅은 채움과 윤곽선도 겹치고, 나라 이름은 리더선이 있는 라벨로 표시합니다. 지구의 도트를 탭해도 나라를 특정할 수 있습니다.',title:'STUDIO Universe — 별자리로 보는 STUDIO',h1:'STUDIO 우주 — 별자리 지도',sub:'별자리 = 방 / 별 = 카드. 전천(360도, 정수리부터 발밑까지)에 카드끼리의 실제 데이터 관계를 따라 겹치지 않게 별자리를 배치했습니다.',fs:'전체 화면',home:'전천으로 돌아가기',art:'별자리 그림',op:'진하기',basisTitle:'배치와 선의 근거',backAria:'STUDIO 포털로 돌아가기',legendEarth:'지구 장르 — 탭하면 분리',legendRooms:'{n}개 별자리 (방) — 탭하면 다가감',sunMeta:'STUDIO 전체의 입구와 오늘의 추천으로.',earthAgain:'지구를 한 번 더 탭하면 그 자리에서 다가갈 수 있습니다.',placeWork:'작품의 장소',wh:'세계유산',clusterTitle:'세계유산 {n}곳',metaYear:'연도: ',metaAuthor:'작가: ',metaTags:'분류: ',metaFigure:'대표 숫자: '};
T.zh={basis:'全天布局：你站在中心，星座遍布整个天球（360度，从天顶到天底）。星座之间的远近＝房间之间跨房间链接的密度（真实数据统计）：关系越强的星座越靠近，同时让每对星座的区域（星的分布加上图形大小）保持清晰的间隔，互不重叠。星座的大小＝该房间的卡片数量。每颗星都是立体的球，放置在真实的三维空间中，每个星座内部都有纵深层次。每颗星都保持清晰可见的最低亮度；代表数字（被引用数／人气／销量等，按房间作 log 归一化）越大，星就越大越亮。背景星也立体地散布在全天——它们不是卡片，只是星空的质感。星座内部星的位置与连线，只来自真实字段的匹配（类型／年代／作者／领域）。星座图形由星与连线本身绘出，描摹该房间内容自身的母题（音乐＝唱片，药品＝胶囊……），衬以淡淡的剪影。图形默认关闭——关闭时也不显示连线，只有星；打开后才显示连线与图形。太阳＝门户入口；地球＝真实纹理的 3D 地球仪。靠近地球后，每张有场所依据的卡片（115 件美术作品＋1,271 处世界遗产＋各类型的场所图钉）都位于其真实纬度与经度，卡片上写明理由（遗产＝UNESCO 官方坐标；作品＝经 Wikidata 核实的坐标）。可以非常靠近地球：放大后，密集的图钉会分开成单个地点，附近图钉会显示名称。点按图钉会在原地打开一个小摘要预览；点按预览则打开带理由的完整卡片。地球打开期间，侧栏变为类型图例，图钉按类型着色，点按图例行可只显示该类型。',pvOpen:'点按查看详细卡片',sun:'太阳 — STUDIO 门户',earth:'地球 — 全 STUDIO 场所图钉地球仪',open:'在本房间查看详情',openCard:'前往卡片',pins:'场所图钉（带坐标的卡片）',enter:'靠近地球',earthMeta:'有场所依据的卡片，位于其真实的纬度与经度。',workReason:'这个地方是与作品《{t}》相连的真实地点。已按核实过的纬度与经度，放置在地球上的这个位置。',herReason:'{country}的联合国教科文组织世界遗产《{t}》（{y}年列入·{cat}）。已按 UNESCO 官方坐标的纬度与经度放置。',cluReason:'这是一个把这一带 {n} 处世界遗产汇总到代表点的图钉。例如：《{t}》（{country}）。每处遗产的官方坐标可在 ART 地球仪中逐个查看。',catC:'文化遗产',catN:'自然遗产',catM:'复合遗产',coords:'纬度 {lat} / 经度 {lng}',portal:'STUDIO 门户',dots:'国家圆点',cpTitle:'查找国家',cpSearch:'按国家名称搜索',cpEmpty:'还没有这个名称的国家。请换个词试试。',dotsBasis:' 国家圆点模式：陆地由约 5.8 万个圆点的集合绘出（边境数据＝Natural Earth 110m）。选中一个国家后，其他圆点变暗，该国的圆点变大并发出橙光，其下还有淡淡的国形填充与轮廓线，国名以带引线的标签标示。点按圆点地球也可以识别国家。',title:'STUDIO Universe — 用星座看 STUDIO',h1:'STUDIO 宇宙 — 星座地图',sub:'星座＝房间／星＝卡片。在全天（360度、从天顶到天底）中，按照卡片之间真实数据的关系，不重叠地布置星座。',fs:'全屏',home:'返回全天',art:'星座图',op:'浓度',basisTitle:'布置与连线的依据',backAria:'返回 STUDIO 门户',legendEarth:'地球的类型 — 点按可分离',legendRooms:'{n} 个星座（房间）— 点按靠近',sunMeta:'通往整个 STUDIO 的入口和今日推荐。',earthAgain:'再点按一次地球，即可直接靠近。',placeWork:'作品的所在地',wh:'世界遗产',clusterTitle:'世界遗产 {n} 处',metaYear:'年份：',metaAuthor:'作者：',metaTags:'分类：',metaFigure:'代表数字：'};
T.zht={basis:'全天布局：你站在中心，星座遍布整個天球（360度，從天頂到天底）。星座之間的遠近＝房間之間跨房間連結的密度（真實數據統計）：關係越強的星座越靠近，同時讓每對星座的區域（星的分布加上圖形大小）保持清晰的間隔，互不重疊。星座的大小＝該房間的卡片數量。每顆星都是立體的球，放置在真實的三維空間中，每個星座內部都有縱深層次。每顆星都保持清晰可見的最低亮度；代表數字（被引用數／人氣／銷量等，按房間作 log 正規化）越大，星就越大越亮。背景星也立體地散布在全天——它們不是卡片，只是星空的質感。星座內部星的位置與連線，只來自真實欄位的匹配（類型／年代／作者／領域）。星座圖形由星與連線本身繪出，描摹該房間內容自身的母題（音樂＝唱片，藥品＝膠囊……），襯以淡淡的剪影。圖形預設關閉——關閉時也不顯示連線，只有星；開啟後才顯示連線與圖形。太陽＝入口網站入口；地球＝真實紋理的 3D 地球儀。靠近地球後，每張有場所依據的卡片（115 件美術作品＋1,271 處世界遺產＋各類型的場所圖釘）都位於其真實緯度與經度，卡片上寫明理由（遺產＝UNESCO 官方座標；作品＝經 Wikidata 核實的座標）。可以非常靠近地球：放大後，密集的圖釘會分開成單個地點，附近圖釘會顯示名稱。點按圖釘會在原地開啟一個小摘要預覽；點按預覽則開啟帶理由的完整卡片。地球開啟期間，側欄變為類型圖例，圖釘按類型著色，點按圖例列可只顯示該類型。',pvOpen:'點按查看詳細卡片',sun:'太陽 — STUDIO 入口',earth:'地球 — 全 STUDIO 場所圖釘地球儀',open:'在本房間查看詳情',openCard:'前往卡片',pins:'場所圖釘（帶座標的卡片）',enter:'靠近地球',earthMeta:'有場所依據的卡片，位於其真實的緯度與經度。',workReason:'這個地方是與作品《{t}》相連的真實地點。已按核實過的緯度與經度，放置在地球上的這個位置。',herReason:'{country}的聯合國教科文組織世界遺產《{t}》（{y}年列入·{cat}）。已按 UNESCO 官方座標的緯度與經度放置。',cluReason:'這是一個把這一帶 {n} 處世界遺產彙總到代表點的圖釘。例如：《{t}》（{country}）。每處遺產的官方座標可在 ART 地球儀中逐個查看。',catC:'文化遺產',catN:'自然遺產',catM:'複合遺產',coords:'緯度 {lat} / 經度 {lng}',portal:'STUDIO 入口',dots:'國家圓點',cpTitle:'查找國家',cpSearch:'按國家名稱搜尋',cpEmpty:'還沒有這個名稱的國家。請換個詞試試。',dotsBasis:' 國家圓點模式：陸地由約 5.8 萬個圓點的集合繪出（邊境數據＝Natural Earth 110m）。選中一個國家後，其他圓點變暗，該國的圓點變大並發出橙光，其下還有淡淡的國形填充與輪廓線，國名以帶引線的標籤標示。點按圓點地球也可以識別國家。',title:'STUDIO Universe — 用星座看 STUDIO',h1:'STUDIO 宇宙 — 星座地圖',sub:'星座＝房間／星＝卡片。在全天（360度、從天頂到天底）中，按照卡片之間真實數據的關係，不重疊地布置星座。',fs:'全螢幕',home:'返回全天',art:'星座圖',op:'濃度',basisTitle:'布置與連線的依據',backAria:'返回 STUDIO 入口',legendEarth:'地球的類型 — 點按可分離',legendRooms:'{n} 個星座（房間）— 點按靠近',sunMeta:'通往整個 STUDIO 的入口和今日推薦。',earthAgain:'再點按一次地球，即可直接靠近。',placeWork:'作品的所在地',wh:'世界遺產',clusterTitle:'世界遺產 {n} 處',metaYear:'年份：',metaAuthor:'作者：',metaTags:'分類：',metaFigure:'代表數字：'};
T.es={basis:'Disposición de todo el cielo: tú estás en el centro y las constelaciones se extienden por toda la esfera celeste (360 grados, del cenit al nadir). Sus distancias vienen de la densidad real de enlaces entre salas: las salas muy enlazadas quedan lo más cerca posible, mientras cada par de regiones de constelaciones (extensión de estrellas más tamaño de la figura) mantiene un hueco claro para que nada se solape. Tamaño de la constelación = número de tarjetas de la sala. Cada estrella es una esfera sólida colocada en un espacio 3D real, con capas de profundidad dentro de cada constelación. Toda estrella mantiene un mínimo de visibilidad clara; un número representativo mayor (citas / popularidad / ventas…, normalizado logarítmicamente por sala) hace la estrella más grande y brillante. Las estrellas de fondo también están repartidas por todo el cielo en 3D: no son tarjetas, solo la textura del cielo. Las posiciones y líneas dentro de una constelación vienen solo de coincidencias reales de campos (género / época / autor / campo). La figura de la constelación la dibujan las propias estrellas y líneas, trazando un motivo del contenido de la sala (MÚSICA = un disco, MEDICINAS = una cápsula…), sobre una silueta tenue. Las figuras están desactivadas por defecto: mientras lo están, tampoco se muestran líneas, solo estrellas; actívalas para ver líneas y figuras. Sol = entrada del portal; Tierra = un globo 3D con textura real. Acércate a la Tierra y cada tarjeta con lugar verificado (115 obras de ARTE + 1.271 sitios del Patrimonio Mundial + pines de lugares por género) se sitúa en su latitud y longitud reales, con el motivo en su tarjeta (Patrimonio = coordenadas oficiales de la UNESCO; obras = coordenadas verificadas por Wikidata). Puedes acercarte mucho a la Tierra: al ampliar, los pines densos se separan en lugares individuales y los cercanos muestran su nombre. Tocar un pin abre una pequeña vista previa allí mismo; tocar la vista previa abre la tarjeta completa con el motivo. Mientras la Tierra está abierta, el panel lateral se convierte en una leyenda de géneros, los pines se colorean por género y tocar una fila de la leyenda aísla ese género.',pvOpen:'Toca para ver la tarjeta completa',sun:'Sol — portal de STUDIO',earth:'Tierra — globo de pines de lugares de todo STUDIO',open:'Ver en detalle en esta sala',openCard:'Ir a la tarjeta',pins:'Pines de lugares (tarjetas con coordenadas)',enter:'Acercarse a la Tierra',earthMeta:'Las tarjetas con lugares verificados están en su latitud y longitud reales.',workReason:'Este es el lugar real vinculado a la obra «{t}», colocado en su latitud y longitud verificadas sobre el globo.',herReason:'Patrimonio Mundial de la UNESCO «{t}» en {country} (inscrito en {y}, {cat}), colocado en las coordenadas oficiales de la UNESCO.',cluReason:'Un pin que agrupa {n} sitios del Patrimonio Mundial de esta zona en un punto representativo, p. ej. «{t}» ({country}). Las coordenadas oficiales de cada sitio están en el globo de ART.',catC:'Cultural',catN:'Natural',catM:'Mixto',coords:'Lat {lat} / Lon {lng}',portal:'Portal de STUDIO',dots:'Puntos de países',cpTitle:'Buscar un país',cpSearch:'Buscar por nombre de país',cpEmpty:'Todavía no hay un país con ese nombre. Prueba con otra palabra.',dotsBasis:' Modo de puntos de países: la tierra se dibuja como un campo de unos 58.000 puntos (fronteras: Natural Earth 110m). Elige un país y todos los demás puntos se atenúan mientras los de ese país crecen y brillan en naranja, con un relleno tenue y el contorno de su forma debajo y su nombre en una etiqueta con línea guía. Tocar el globo de puntos también identifica un país.',title:'STUDIO Universe — STUDIO en constelaciones',h1:'STUDIO Universo — Mapa de constelaciones',sub:'Constelaciones = salas / estrellas = tarjetas. En todo el cielo (360 grados, del cenit al nadir), las constelaciones están colocadas sin solaparse, según las relaciones reales de datos entre las tarjetas.',fs:'Pantalla completa',home:'Volver a todo el cielo',art:'Figura',op:'Intensidad',basisTitle:'Por qué esta disposición y estas líneas',backAria:'Volver al portal de STUDIO',legendEarth:'Géneros de la Tierra — toca para aislar',legendRooms:'{n} constelaciones (salas) — toca para acercarte',sunMeta:'Entrada a todo STUDIO y a las recomendaciones de hoy.',earthAgain:'Toca la Tierra una vez más para acercarte desde aquí.',placeWork:'Lugar de una obra',wh:'Patrimonio Mundial',clusterTitle:'Patrimonio Mundial: {n} sitios',metaYear:'Año: ',metaAuthor:'Autor: ',metaTags:'Etiquetas: ',metaFigure:'Cifra representativa: '};
T.fr={basis:'Disposition de tout le ciel : vous êtes au centre et les constellations s’étendent sur toute la sphère céleste (360 degrés, du zénith au nadir). Leurs distances viennent de la densité réelle des liens entre salles : les salles fortement liées sont aussi proches que possible, tandis que chaque paire de régions de constellations (étendue des étoiles plus taille de la figure) garde un écart net pour que rien ne se chevauche. Taille de la constellation = nombre de cartes de la salle. Chaque étoile est une sphère solide placée dans un vrai espace 3D, avec des couches de profondeur dans chaque constellation. Chaque étoile garde un seuil de visibilité nette ; un nombre représentatif plus grand (citations / popularité / ventes…, normalisé en log par salle) rend l’étoile plus grande et plus lumineuse. Les étoiles de fond sont elles aussi réparties dans tout le ciel en 3D : ce ne sont pas des cartes, seulement la texture du ciel. Les positions et les lignes à l’intérieur d’une constellation ne viennent que de correspondances réelles de champs (genre / époque / auteur / domaine). La figure de la constellation est dessinée PAR les étoiles et les lignes elles-mêmes, en traçant un motif tiré du contenu de la salle (MUSIQUE = un disque, MÉDICAMENTS = une gélule…), sur une silhouette pâle. Les figures sont désactivées par défaut : tant qu’elles le sont, aucune ligne n’apparaît non plus, seulement les étoiles ; activez-les pour voir lignes et figures. Soleil = entrée du portail ; Terre = un globe 3D à texture réelle. Approchez-vous de la Terre et chaque carte dont le lieu est vérifié (115 œuvres d’ART + 1 271 sites du patrimoine mondial + épingles de lieux par genre) se tient à sa latitude et sa longitude réelles, avec la raison sur sa carte (Patrimoine = coordonnées officielles de l’UNESCO ; œuvres = coordonnées vérifiées par Wikidata). Vous pouvez vous approcher de très près : en zoomant, les épingles denses se séparent en lieux individuels et les plus proches affichent leur nom. Toucher une épingle ouvre un petit aperçu sur place ; toucher l’aperçu ouvre la carte complète avec la raison. Pendant que la Terre est ouverte, le panneau latéral devient une légende des genres, les épingles sont colorées par genre, et toucher une ligne de la légende isole ce genre.',pvOpen:'Touchez pour la carte complète',sun:'Soleil — portail STUDIO',earth:'Terre — globe des épingles de lieux de tout STUDIO',open:'Voir le détail dans cette salle',openCard:'Aller à la carte',pins:'Épingles de lieux (cartes avec coordonnées)',enter:'Approcher la Terre',earthMeta:'Les cartes dont le lieu est vérifié se tiennent à leur latitude et longitude réelles.',workReason:'C’est le lieu réel lié à l’œuvre « {t} », placé à sa latitude et sa longitude vérifiées sur le globe.',herReason:'Patrimoine mondial de l’UNESCO « {t} » en {country} (inscrit en {y}, {cat}), placé aux coordonnées officielles de l’UNESCO.',cluReason:'Une épingle regroupant {n} sites du patrimoine mondial de cette zone en un point représentatif, p. ex. « {t} » ({country}). Les coordonnées officielles de chaque site sont sur le globe d’ART.',catC:'Culturel',catN:'Naturel',catM:'Mixte',coords:'Lat {lat} / Long {lng}',portal:'Portail STUDIO',dots:'Points de pays',cpTitle:'Trouver un pays',cpSearch:'Rechercher par nom de pays',cpEmpty:"Il n'y a pas encore de pays sous ce nom. Essayez un autre mot.",dotsBasis:' Mode points de pays : la terre est dessinée comme un champ d’environ 58 000 points (frontières : Natural Earth 110m). Choisissez un pays et tous les autres points s’assombrissent pendant que ceux de ce pays grandissent et brillent en orange, avec un remplissage pâle et le contour de sa forme en dessous et son nom sur une étiquette à ligne de rappel. Toucher le globe en points identifie aussi un pays.',title:'STUDIO Universe — STUDIO en constellations',h1:'STUDIO Univers — Carte des constellations',sub:'Constellations = salles / étoiles = cartes. Dans tout le ciel (360 degrés, du zénith au nadir), les constellations sont placées sans se chevaucher, selon les relations réelles de données entre les cartes.',fs:'Plein écran',home:'Retour à tout le ciel',art:'Figure',op:'Intensité',basisTitle:'Pourquoi cette disposition et ces lignes',backAria:'Retour au portail STUDIO',legendEarth:'Genres de la Terre — touchez pour isoler',legendRooms:'{n} constellations (salles) — touchez pour approcher',sunMeta:"Entrée de tout STUDIO et recommandations du jour.",earthAgain:'Touchez la Terre une fois de plus pour l’approcher d’ici.',placeWork:'Lieu d’une œuvre',wh:'Patrimoine mondial',clusterTitle:'Patrimoine mondial : {n} sites',metaYear:'Année : ',metaAuthor:'Auteur : ',metaTags:'Catégories : ',metaFigure:'Chiffre représentatif : '};
T.de={basis:'Anordnung am ganzen Himmel: Sie stehen im Zentrum, und die Sternbilder verteilen sich über die gesamte Himmelskugel (360 Grad, vom Zenit bis zum Nadir). Ihre Abstände ergeben sich aus der echten Verlinkungsdichte zwischen den Räumen — stark verknüpfte Räume sitzen so nah wie möglich, während jedes Paar von Sternbildregionen (Sternenausdehnung plus Figurengröße) einen klaren Abstand hält, damit sich nichts überlappt. Sternbildgröße = Kartenanzahl des Raums. Jeder Stern ist eine massive Kugel in echtem 3D-Raum, mit Tiefenschichten in jedem Sternbild. Jeder Stern behält eine Mindesthelligkeit klarer Sichtbarkeit; eine größere Kennzahl (Zitate / Beliebtheit / Verkäufe …, pro Raum log-normalisiert) macht einen Stern größer und heller. Auch die Hintergrundsterne sind dreidimensional über den ganzen Himmel verteilt — sie sind keine Karten, nur die Textur des Himmels. Sternpositionen und Linien innerhalb eines Sternbilds stammen nur aus echten Feldübereinstimmungen (Genre / Epoche / Autor / Fach). Die Sternbildfigur wird VON den Sternen und Linien selbst gezeichnet und folgt einem Motiv aus dem Inhalt des Raums (MUSIK = eine Schallplatte, ARZNEI = eine Kapsel …), über einer blassen Silhouette. Figuren sind standardmäßig AUS — solange sie aus sind, werden auch keine Linien gezeigt, nur Sterne; schalten Sie sie ein, um Linien und Figuren zu sehen. Sonne = Portaleingang; Erde = ein 3D-Globus mit echter Textur. Nähern Sie sich der Erde, und jede Karte mit geprüftem Ort (115 ART-Werke + 1.271 Welterbestätten + Genre-Orts-Pins) steht an ihrer echten Breite und Länge, mit dem Grund auf ihrer Karte (Welterbe = offizielle UNESCO-Koordinaten; Werke = von Wikidata geprüfte Koordinaten). Sie können der Erde sehr nahe kommen: Beim Hineinzoomen trennen sich dichte Pins in einzelne Orte, und nahe Pins zeigen ihre Namen. Ein Antippen eines Pins öffnet dort eine kleine Vorschau; ein Antippen der Vorschau öffnet die vollständige Karte mit dem Grund. Während die Erde geöffnet ist, wird die Seitenleiste zur Genre-Legende, die Pins sind nach Genre gefärbt, und ein Antippen einer Legendenzeile isoliert dieses Genre.',pvOpen:'Antippen für die vollständige Karte',sun:'Sonne — STUDIO-Portal',earth:'Erde — Globus aller STUDIO-Orts-Pins',open:'In diesem Raum im Detail ansehen',openCard:'Zur Karte',pins:'Orts-Pins (Karten mit Koordinaten)',enter:'Der Erde nähern',earthMeta:'Karten mit geprüften Orten stehen an ihrer echten Breiten- und Längenposition.',workReason:'Dies ist der echte Ort, der mit dem Werk „{t}“ verbunden ist, platziert an seiner geprüften Breite und Länge auf dem Globus.',herReason:'UNESCO-Welterbe „{t}“ in {country} (eingetragen {y}, {cat}), platziert an den offiziellen UNESCO-Koordinaten.',cluReason:'Ein Pin, der {n} Welterbestätten dieser Gegend an einem repräsentativen Punkt bündelt, z. B. „{t}“ ({country}). Die offiziellen Koordinaten jeder Stätte sind auf dem ART-Globus einzeln zu sehen.',catC:'Kulturerbe',catN:'Naturerbe',catM:'Gemischt',coords:'Breite {lat} / Länge {lng}',portal:'STUDIO-Portal',dots:'Länderpunkte',cpTitle:'Land suchen',cpSearch:'Nach Ländernamen suchen',cpEmpty:'Ein Land mit diesem Namen gibt es noch nicht. Versuchen Sie ein anderes Wort.',dotsBasis:' Länderpunkte-Modus: Das Land wird als Feld aus etwa 58.000 Punkten gezeichnet (Grenzen: Natural Earth 110m). Wählen Sie ein Land, und alle anderen Punkte dunkeln ab, während die Punkte dieses Landes wachsen und orange leuchten, mit einer dünnen Füllung und Umrisslinie seiner Form darunter und seinem Namen auf einem Etikett mit Führungslinie. Auch ein Antippen des Punktglobus identifiziert ein Land.',title:'STUDIO Universe — STUDIO als Sternbilder',h1:'STUDIO Universum — Sternbilderkarte',sub:'Sternbilder = Räume / Sterne = Karten. Am ganzen Himmel (360 Grad, vom Zenit bis zum Nadir) sind die Sternbilder ohne Überlappung angeordnet, nach den echten Datenbeziehungen zwischen den Karten.',fs:'Vollbild',home:'Zurück zum ganzen Himmel',art:'Sternbildfigur',op:'Stärke',basisTitle:'Grundlage von Anordnung und Linien',backAria:'Zurück zum STUDIO-Portal',legendEarth:'Erd-Genres — antippen zum Isolieren',legendRooms:'{n} Sternbilder (Räume) — antippen zum Annähern',sunMeta:'Eingang zu ganz STUDIO und zu den Empfehlungen von heute.',earthAgain:'Tippen Sie die Erde noch einmal an, um sich ihr von hier zu nähern.',placeWork:'Ort eines Werks',wh:'Welterbe',clusterTitle:'Welterbe: {n} Stätten',metaYear:'Jahr: ',metaAuthor:'Autor: ',metaTags:'Kategorien: ',metaFigure:'Kennzahl: '};
T.pt={basis:'Disposição de todo o céu: você está no centro e as constelações espalham-se por toda a esfera celeste (360 graus, do zénite ao nadir). As suas distâncias vêm da densidade real de ligações entre salas — as salas fortemente ligadas ficam o mais perto possível, enquanto cada par de regiões de constelações (extensão das estrelas mais tamanho da figura) mantém um espaço claro para que nada se sobreponha. Tamanho da constelação = número de cartões da sala. Cada estrela é uma esfera sólida colocada num espaço 3D real, com camadas de profundidade dentro de cada constelação. Toda a estrela mantém um mínimo de visibilidade clara; um número representativo maior (citações / popularidade / vendas…, normalizado logaritmicamente por sala) torna a estrela maior e mais brilhante. As estrelas de fundo também estão espalhadas por todo o céu em 3D — não são cartões, apenas a textura do céu. As posições e linhas dentro de uma constelação vêm apenas de correspondências reais de campos (género / época / autor / campo). A figura da constelação é desenhada PELAS próprias estrelas e linhas, traçando um motivo do conteúdo da sala (MÚSICA = um disco, REMÉDIOS = uma cápsula…), sobre uma silhueta ténue. As figuras estão desativadas por defeito — enquanto estão, também não se mostram linhas, só estrelas; ative-as para ver linhas e figuras. Sol = entrada do portal; Terra = um globo 3D com textura real. Aproxime-se da Terra e cada cartão com lugar verificado (115 obras de ARTE + 1.271 sítios do Património Mundial + pinos de lugares por género) fica na sua latitude e longitude reais, com o motivo no seu cartão (Património = coordenadas oficiais da UNESCO; obras = coordenadas verificadas pela Wikidata). Pode aproximar-se muito da Terra: ao ampliar, os pinos densos separam-se em lugares individuais e os pinos próximos mostram o seu nome. Tocar num pino abre uma pequena pré-visualização ali mesmo; tocar na pré-visualização abre o cartão completo com o motivo. Enquanto a Terra está aberta, o painel lateral torna-se uma legenda de géneros, os pinos são coloridos por género e tocar numa linha da legenda isola esse género.',pvOpen:'Toque para o cartão completo',sun:'Sol — portal do STUDIO',earth:'Terra — globo de pinos de lugares de todo o STUDIO',open:'Ver em detalhe nesta sala',openCard:'Ir para o cartão',pins:'Pinos de lugares (cartões com coordenadas)',enter:'Aproximar-se da Terra',earthMeta:'Os cartões com lugares verificados estão na sua latitude e longitude reais.',workReason:'Este é o lugar real ligado à obra «{t}», colocado na sua latitude e longitude verificadas no globo.',herReason:'Património Mundial da UNESCO «{t}» em {country} (inscrito em {y}, {cat}), colocado nas coordenadas oficiais da UNESCO.',cluReason:'Um pino que agrupa {n} sítios do Património Mundial desta zona num ponto representativo, p. ex. «{t}» ({country}). As coordenadas oficiais de cada sítio estão no globo da ART.',catC:'Cultural',catN:'Natural',catM:'Misto',coords:'Lat {lat} / Long {lng}',portal:'Portal do STUDIO',dots:'Pontos de países',cpTitle:'Procurar um país',cpSearch:'Pesquisar por nome do país',cpEmpty:'Ainda não há um país com esse nome. Tente outra palavra.',dotsBasis:' Modo de pontos de países: a terra é desenhada como um campo de cerca de 58 mil pontos (fronteiras: Natural Earth 110m). Escolha um país e todos os outros pontos escurecem enquanto os desse país crescem e brilham em laranja, com um preenchimento ténue e o contorno da sua forma por baixo e o seu nome numa etiqueta com linha guia. Tocar no globo de pontos também identifica um país.',title:'STUDIO Universe — STUDIO em constelações',h1:'STUDIO Universo — Mapa de constelações',sub:'Constelações = salas / estrelas = cartões. Em todo o céu (360 graus, do zénite ao nadir), as constelações estão dispostas sem se sobrepor, segundo as relações reais de dados entre os cartões.',fs:'Tela cheia',home:'Voltar a todo o céu',art:'Figura',op:'Intensidade',basisTitle:'Porquê esta disposição e estas linhas',backAria:'Voltar ao portal do STUDIO',legendEarth:'Géneros da Terra — toque para isolar',legendRooms:'{n} constelações (salas) — toque para se aproximar',sunMeta:'Entrada para todo o STUDIO e para as recomendações de hoje.',earthAgain:'Toque na Terra mais uma vez para se aproximar a partir daqui.',placeWork:'Local de uma obra',wh:'Património Mundial',clusterTitle:'Património Mundial: {n} sítios',metaYear:'Ano: ',metaAuthor:'Autor: ',metaTags:'Categorias: ',metaFigure:'Número representativo: '};
T.it={basis:'Disposizione di tutto il cielo: tu sei al centro e le costellazioni si estendono su tutta la sfera celeste (360 gradi, dallo zenit al nadir). Le loro distanze derivano dalla densità reale dei collegamenti tra stanze — le stanze fortemente collegate stanno il più vicino possibile, mentre ogni coppia di regioni di costellazioni (estensione delle stelle più dimensione della figura) mantiene uno spazio netto perché nulla si sovrapponga. Dimensione della costellazione = numero di schede della stanza. Ogni stella è una sfera solida collocata in un vero spazio 3D, con strati di profondità dentro ogni costellazione. Ogni stella mantiene una soglia di chiara visibilità; un numero rappresentativo più grande (citazioni / popolarità / vendite…, normalizzato in log per stanza) rende la stella più grande e luminosa. Anche le stelle di fondo sono sparse in 3D in tutto il cielo — non sono schede, solo la trama del cielo. Le posizioni e le linee dentro una costellazione derivano solo da corrispondenze reali di campi (genere / epoca / autore / campo). La figura della costellazione è disegnata DALLE stelle e dalle linee stesse, tracciando un motivo tratto dal contenuto della stanza (MUSICA = un disco, MEDICINE = una capsula…), sopra una sagoma tenue. Le figure sono disattivate per impostazione predefinita — finché lo sono, non si mostrano nemmeno le linee, solo le stelle; attivale per vedere linee e figure. Sole = ingresso del portale; Terra = un globo 3D con texture reale. Avvicinati alla Terra e ogni scheda con luogo verificato (115 opere d’ARTE + 1.271 siti del patrimonio mondiale + segnaposto di luoghi per genere) si trova alla sua latitudine e longitudine reali, con il motivo sulla sua scheda (Patrimonio = coordinate ufficiali UNESCO; opere = coordinate verificate da Wikidata). Puoi avvicinarti molto alla Terra: ingrandendo, i segnaposto densi si separano in luoghi singoli e quelli vicini mostrano il nome. Toccare un segnaposto apre lì una piccola anteprima; toccare l’anteprima apre la scheda completa con il motivo. Mentre la Terra è aperta, il pannello laterale diventa una legenda dei generi, i segnaposto sono colorati per genere e toccare una riga della legenda isola quel genere.',pvOpen:'Tocca per la scheda completa',sun:'Sole — portale STUDIO',earth:'Terra — globo dei segnaposto di tutto STUDIO',open:'Vedi in dettaglio in questa stanza',openCard:'Vai alla scheda',pins:'Segnaposto (schede con coordinate)',enter:'Avvicinati alla Terra',earthMeta:'Le schede con luoghi verificati si trovano alla loro latitudine e longitudine reali.',workReason:'Questo è il luogo reale legato all’opera «{t}», posizionato alla sua latitudine e longitudine verificate sul globo.',herReason:'Patrimonio mondiale UNESCO «{t}» in {country} (iscritto nel {y}, {cat}), posizionato alle coordinate ufficiali UNESCO.',cluReason:'Un segnaposto che raggruppa {n} siti del patrimonio mondiale di questa zona in un punto rappresentativo, es. «{t}» ({country}). Le coordinate ufficiali di ogni sito sono sul globo di ART.',catC:'Culturale',catN:'Naturale',catM:'Misto',coords:'Lat {lat} / Long {lng}',portal:'Portale STUDIO',dots:'Punti dei paesi',cpTitle:'Cerca un paese',cpSearch:'Cerca per nome del paese',cpEmpty:'Non c’è ancora un paese con quel nome. Prova con un’altra parola.',dotsBasis:' Modalità punti dei paesi: la terra è disegnata come un campo di circa 58.000 punti (confini: Natural Earth 110m). Scegli un paese e tutti gli altri punti si attenuano mentre quelli di quel paese crescono e brillano di arancione, con un riempimento tenue e il contorno della sua forma sotto e il suo nome su un’etichetta con linea guida. Anche toccare il globo di punti identifica un paese.',title:'STUDIO Universe — STUDIO in costellazioni',h1:'STUDIO Universo — Mappa delle costellazioni',sub:'Costellazioni = stanze / stelle = schede. In tutto il cielo (360 gradi, dallo zenit al nadir), le costellazioni sono disposte senza sovrapporsi, secondo le relazioni reali di dati tra le schede.',fs:'Schermo intero',home:'Torna a tutto il cielo',art:'Figura',op:'Intensità',basisTitle:'Perché questa disposizione e queste linee',backAria:'Torna al portale STUDIO',legendEarth:'Generi della Terra — tocca per isolare',legendRooms:'{n} costellazioni (stanze) — tocca per avvicinarti',sunMeta:'Ingresso a tutto STUDIO e ai consigli di oggi.',earthAgain:'Tocca la Terra un’altra volta per avvicinarti da qui.',placeWork:'Luogo di un’opera',wh:'Patrimonio mondiale',clusterTitle:'Patrimonio mondiale: {n} siti',metaYear:'Anno: ',metaAuthor:'Autore: ',metaTags:'Categorie: ',metaFigure:'Numero rappresentativo: '};
const ROOM_I18N={
ko:{film:'영화',anime:'애니메이션',comics:'만화',art:'미술',papers:'논문',brain:'지식',sound:'음악',cocktails:'칵테일',tobacco:'담배',manner:'매너',hands:'수화',medicine:'약',cosmos:'우주·별자리',vocab:'말',atlas:'신기한 지도',photos:'사진',arcade:'게임',law:'법률',earth:'지구와 생명',civ:'문명',travel:'여행',games:'게임 도감',netcult:'인터넷 문화',math:'수학'},
zh:{film:'电影',anime:'动画',comics:'漫画',art:'美术',papers:'论文',brain:'知识',sound:'音乐',cocktails:'鸡尾酒',tobacco:'烟草',manner:'礼仪',hands:'手语',medicine:'药品',cosmos:'宇宙·星座',vocab:'词语',atlas:'奇妙地图',photos:'照片',arcade:'游戏',law:'法律',earth:'地球与生命',civ:'文明',travel:'旅行',games:'游戏图鉴',netcult:'网络文化',math:'数学'},
zht:{film:'電影',anime:'動畫',comics:'漫畫',art:'美術',papers:'論文',brain:'知識',sound:'音樂',cocktails:'雞尾酒',tobacco:'菸草',manner:'禮儀',hands:'手語',medicine:'藥品',cosmos:'宇宙·星座',vocab:'詞語',atlas:'奇妙地圖',photos:'照片',arcade:'遊戲',law:'法律',earth:'地球與生命',civ:'文明',travel:'旅行',games:'遊戲圖鑑',netcult:'網路文化',math:'數學'},
es:{film:'Cine',anime:'Anime',comics:'Manga',art:'Arte',papers:'Artículos',brain:'Conocimiento',sound:'Música',cocktails:'Cócteles',tobacco:'Tabaco',manner:'Modales',hands:'Lengua de señas',medicine:'Medicinas',cosmos:'Cosmos',vocab:'Vocabulario',atlas:'Atlas curioso',photos:'Fotos',arcade:'Juegos',law:'Ley',earth:'La Tierra y la vida',civ:'Civilización',travel:'Viajes',games:'Guía de juegos',netcult:'Cultura de internet',math:'Matemáticas'},
fr:{film:'Cinéma',anime:'Anime',comics:'Manga',art:'Art',papers:'Articles',brain:'Savoirs',sound:'Musique',cocktails:'Cocktails',tobacco:'Tabac',manner:'Manières',hands:'Langue des signes',medicine:'Médicaments',cosmos:'Cosmos',vocab:'Vocabulaire',atlas:'Atlas curieux',photos:'Photos',arcade:'Jeux',law:'Droit',earth:'La Terre et la vie',civ:'Civilisation',travel:'Voyages',games:'Guide des jeux',netcult:'Culture internet',math:'Mathématiques'},
de:{film:'Film',anime:'Anime',comics:'Manga',art:'Kunst',papers:'Aufsätze',brain:'Wissen',sound:'Musik',cocktails:'Cocktails',tobacco:'Tabak',manner:'Manieren',hands:'Gebärdensprache',medicine:'Arznei',cosmos:'Kosmos',vocab:'Wortschatz',atlas:'Wunderatlas',photos:'Fotos',arcade:'Spiele',law:'Recht',earth:'Erde und Leben',civ:'Zivilisation',travel:'Reisen',games:'Spieleführer',netcult:'Internetkultur',math:'Mathematik'},
pt:{film:'Cinema',anime:'Anime',comics:'Mangá',art:'Arte',papers:'Artigos',brain:'Conhecimento',sound:'Música',cocktails:'Coquetéis',tobacco:'Tabaco',manner:'Boas maneiras',hands:'Língua de sinais',medicine:'Remédios',cosmos:'Cosmos',vocab:'Vocabulário',atlas:'Atlas curioso',photos:'Fotos',arcade:'Jogos',law:'Direito',earth:'A Terra e a vida',civ:'Civilização',travel:'Viagens',games:'Guia de jogos',netcult:'Cultura da internet',math:'Matemática'},
it:{film:'Cinema',anime:'Anime',comics:'Manga',art:'Arte',papers:'Articoli',brain:'Conoscenze',sound:'Musica',cocktails:'Cocktail',tobacco:'Tabacco',manner:'Buone maniere',hands:'Lingua dei segni',medicine:'Medicine',cosmos:'Cosmo',vocab:'Vocabolario',atlas:'Atlante curioso',photos:'Foto',arcade:'Giochi',law:'Diritto',earth:'La Terra e la vita',civ:'Civiltà',travel:'Viaggi',games:'Guida ai giochi',netcult:'Cultura di internet',math:'Matematica'}};
const GENRE_I18N={
ko:{work:'미술 작품의 장소',herC:'세계유산 (문화)',herN:'세계유산 (자연)',herM:'세계유산 (복합)',ich:'무형문화유산',museum:'박물관·미술관',wonder:'세계 7대 불가사의',atlas:'국경·월경지 (신기한 지도)',mow:'세계기록유산 보유국',civ:'발명·기술의 발상지 (문명)',hands:'수화 사용 지역',cocktail:'칵테일의 발상지',vocab:'언어 사용 지역',photo:'사진 촬영지 (유명한 공공장소만)',travel:'여행지 (여행 카드)'},
zh:{work:'美术作品的所在地',herC:'世界遗产（文化）',herN:'世界遗产（自然）',herM:'世界遗产（复合）',ich:'非物质文化遗产',museum:'博物馆·美术馆',wonder:'世界七大奇迹',atlas:'边境·飞地（奇妙地图）',mow:'世界记忆名录保管国',civ:'发明·技术的诞生地（文明）',hands:'手语使用地区',cocktail:'鸡尾酒的发源地',vocab:'语言使用地区',photo:'照片拍摄地（仅著名公共场所）',travel:'旅行地（旅行卡片）'},
zht:{work:'美術作品的所在地',herC:'世界遺產（文化）',herN:'世界遺產（自然）',herM:'世界遺產（複合）',ich:'非物質文化遺產',museum:'博物館·美術館',wonder:'世界七大奇蹟',atlas:'邊境·飛地（奇妙地圖）',mow:'世界記憶名錄保管國',civ:'發明·技術的誕生地（文明）',hands:'手語使用地區',cocktail:'雞尾酒的發源地',vocab:'語言使用地區',photo:'照片拍攝地（僅著名公共場所）',travel:'旅行地（旅行卡片）'},
es:{work:'Lugares de obras de arte',herC:'Patrimonio Mundial · Cultural',herN:'Patrimonio Mundial · Natural',herM:'Patrimonio Mundial · Mixto',ich:'Patrimonio Cultural Inmaterial',museum:'Museos',wonder:'Siete Maravillas del Mundo',atlas:'Fronteras y enclaves (Atlas curioso)',mow:'Países que guardan la Memoria del Mundo',civ:'Lugares de nacimiento de inventos (Civilización)',hands:'Regiones de lengua de señas',cocktail:'Lugares de nacimiento de cócteles',vocab:'Regiones de idiomas',photo:'Lugares de fotos (solo lugares públicos famosos)',travel:'Lugares de viaje (tarjetas de viaje)'},
fr:{work:"Lieux des œuvres d'art",herC:'Patrimoine mondial · Culturel',herN:'Patrimoine mondial · Naturel',herM:'Patrimoine mondial · Mixte',ich:'Patrimoine culturel immatériel',museum:'Musées',wonder:'Sept Merveilles du monde',atlas:'Frontières et enclaves (Atlas curieux)',mow:'Pays gardiens de la Mémoire du monde',civ:'Lieux de naissance des inventions (Civilisation)',hands:'Régions de langue des signes',cocktail:'Lieux de naissance des cocktails',vocab:'Régions linguistiques',photo:'Lieux de photos (lieux publics célèbres uniquement)',travel:'Lieux de voyage (cartes de voyage)'},
de:{work:'Orte von Kunstwerken',herC:'Welterbe · Kultur',herN:'Welterbe · Natur',herM:'Welterbe · Gemischt',ich:'Immaterielles Kulturerbe',museum:'Museen',wonder:'Sieben Weltwunder',atlas:'Grenzen & Enklaven (Wunderatlas)',mow:'Länder des Weltdokumentenerbes',civ:'Geburtsorte von Erfindungen (Zivilisation)',hands:'Gebärdensprachregionen',cocktail:'Geburtsorte von Cocktails',vocab:'Sprachregionen',photo:'Fotoorte (nur berühmte öffentliche Orte)',travel:'Reiseorte (Reisekarten)'},
pt:{work:'Locais de obras de arte',herC:'Património Mundial · Cultural',herN:'Património Mundial · Natural',herM:'Património Mundial · Misto',ich:'Património Cultural Imaterial',museum:'Museus',wonder:'Sete Maravilhas do Mundo',atlas:'Fronteiras e enclaves (Atlas curioso)',mow:'Países guardiões da Memória do Mundo',civ:'Locais de nascimento de invenções (Civilização)',hands:'Regiões de língua de sinais',cocktail:'Locais de nascimento de coquetéis',vocab:'Regiões de idiomas',photo:'Locais de fotos (apenas lugares públicos famosos)',travel:'Locais de viagem (cartões de viagem)'},
it:{work:"Luoghi delle opere d'arte",herC:'Patrimonio mondiale · Culturale',herN:'Patrimonio mondiale · Naturale',herM:'Patrimonio mondiale · Misto',ich:'Patrimonio culturale immateriale',museum:'Musei',wonder:'Sette Meraviglie del Mondo',atlas:'Confini ed exclavi (Atlante curioso)',mow:'Paesi custodi della Memoria del Mondo',civ:'Luoghi di nascita delle invenzioni (Civiltà)',hands:'Regioni della lingua dei segni',cocktail:'Luoghi di nascita dei cocktail',vocab:'Regioni linguistiche',photo:'Luoghi delle foto (solo luoghi pubblici famosi)',travel:'Luoghi di viaggio (schede di viaggio)'}};
function roomName(r){ const m=ROOM_I18N[LANG]; if(m&&m[r.id])return m[r.id]; return LANG==='ja'?r.name.ja:(r.name.en||r.name.ja); }
function genreName(g){ const m=GENRE_I18N[LANG]; if(m&&g.id&&m[g.id])return m[g.id]; return LANG==='ja'?g.ja:g.en; }
function applyLang(l){
  if(!T[l])l='en';
  LANG=l; REQ_LANG=l;
  const t=T[l];
  document.title=t.title;
  const set=(id,v)=>{ const e=document.getElementById(id); if(e)e.textContent=v; };
  set('t-title',t.h1); set('t-sub',t.sub); set('btn-fs',t.fs); set('btn-home',t.home);
  set('t-art',t.art); set('t-op',t.op); set('t-basis-t',t.basisTitle);
  set('card-link',t.open); set('card-link2',t.openCard);
  const basisEl=$('#t-basis'); if(basisEl)basisEl.textContent=t.basis+t.dotsBasis;
  const sb=$('#studio-back'); if(sb){ sb.textContent='‹ '+t.portal; sb.setAttribute('aria-label',t.backAria); }
  const bl=$('#btn-lang'); if(bl)bl.textContent=(LANG==='ja')?'EN':'JA';
  applyDotLang();
  Object.keys(roomObjs).forEach(id=>{ const o=roomObjs[id]; if(!o||!o.room)return; const nm=roomName(o.room);
    if(o.label)o.label.textContent=nm+' '+o.cards.length;
    if(o.row)o.row.innerHTML='<span class="dot" style="background:'+o.room.color+'"></span>'+nm+'<span class="cnt">'+o.cards.length+'</span>'; });
  if(typeof IDX!=='undefined'&&IDX)syncSide();
  if(genreReady)buildGenreLegend();
}
window.__STUDIO_APPLY_LANG__=function(l){ applyLang(l); };
/* ===== /U10 i18n ===== */
let IDX, scene, camera, renderer, ray;
let centers={}, roomObjs={}, focusRoom=null, focusBody=null;
const DOME=400, ER=30;
let yaw=0, pitch=0.46, fov=58, tYaw=0, tPitch=0.46, tFov=58;
let roll=0, tRoll=0; /* two-finger twist (2026-12-25, Ryuichi): a screen-
   plane roll of the CAMERA, one state shared by both views — tilting
   your head in the sky, spinning the globe on screen at the Earth. It
   is applied in animate() on top of the composed orientation, never
   baked into yaw/pitch or earthSpin, so every existing computation
   that reads those (pin labels, country picking, the glide anchor
   math, earthDragQuat's camera axes) stays correct untouched. Drags
   and twists write roll and tRoll together (no chase lag while the
   fingers are down — the established drag grammar); flights, country
   glides and goHome set tRoll=0 only, so every landing is upright and
   the reset returns roll to 0 together with position and zoom. */
const _ZAX=new THREE.Vector3(0,0,1), _rollQ=new THREE.Quaternion();
const HOME={yaw:0,pitch:0.46,fov:58};
let sunMesh, sunGlow, earthMesh, earthGroup, earthSpin, earthGlow, pinPts=null, pinData=[];
/* Earth pin genres (2026-12-24, Ryuichi): while the Earth is open, the side
   panel swaps from the constellation (room) list to this genre legend, pins
   are coloured by genre, and tapping a legend row isolates that genre
   (tap again to restore). Genres are the data's own categories only. */
const GENRES=[
 {id:'work', ja:'美術作品の場所', en:'Artwork places', color:'#ffd166'},
 {id:'herC', ja:'世界遺産（文化）', en:'World Heritage · Cultural', color:'#bfe0ff'},
 {id:'herN', ja:'世界遺産（自然）', en:'World Heritage · Natural', color:'#8fd18b'},
 {id:'herM', ja:'世界遺産（複合）', en:'World Heritage · Mixed', color:'#d3a6e8'},
 {id:'ich', ja:'無形文化遺産', en:'Intangible Cultural Heritage', color:'#ffb37f'},
 {id:'museum', ja:'博物館・美術館', en:'Museums', color:'#e8e3d5'},
 {id:'wonder', ja:'世界の七不思議', en:'Seven Wonders', color:'#ff8f8f'},
 {id:'atlas', ja:'国境・飛び地（不思議地図）', en:'Borders & Enclaves (Free Atlas)', color:'#f27fa5'},
 {id:'mow', ja:'世界の記憶の保管国', en:'Memory of the World — holding countries', color:'#6fc3df'},
 {id:'civ', ja:'発明・技術の誕生地（文明）', en:'Birthplaces of Inventions (CIV)', color:'#cde86f'},
 {id:'hands', ja:'手話の使用地域', en:'Sign Language Regions', color:'#7fe8d8'},
 {id:'cocktail', ja:'カクテルの発祥地', en:'Cocktail Birthplaces', color:'#f2a65a'},
 {id:'vocab', ja:'言語の使用地域', en:'Language Home Regions', color:'#a2b8f2'},
 {id:'photo', ja:'写真の撮影地（有名な公共の場所のみ）', en:'Photo Places (famous public places only)', color:'#ffffff'},
 {id:'travel', ja:'旅の場所（旅カード）', en:'Travel Places (Travel Cards)', color:'#e0a458'}];
const GENRE_BY_ID=Object.fromEntries(GENRES.map(g=>[g.id,g]));
let genreFilter=null, genreReady=false, genreLoading=false;
function loadGenreData(){ if(genreReady||genreLoading)return; genreLoading=true;
  const finish=()=>{ genreReady=true; genreLoading=false; if(pinPts){ earthSpin.remove(pinPts); pinPts.geometry.dispose(); pinPts=null; buildPins(); } };
  const s=document.createElement('script'); s.src='earth-genres-data.js';
  s.onload=()=>{ /* TRAVEL places layer (2026-12-26): append the travel pins, then rebuild once. */
    const s2=document.createElement('script'); s2.src='travel-earth-data.js';
    s2.onload=()=>{ if(window.UNI_TRAVEL_EARTH){ window.UNI_EARTH_GENRES=(window.UNI_EARTH_GENRES||[]).concat(window.UNI_TRAVEL_EARTH); } finish(); };
    s2.onerror=()=>{ finish(); };
    document.head.appendChild(s2); };
  s.onerror=()=>{ genreLoading=false; genreReady=true; };
  document.head.appendChild(s); }
function applyGenreFilter(){ if(!pinPts)return; const colA=pinPts.geometry.attributes.color, sizA=pinPts.geometry.attributes.psize;
  pinData.forEach((p,i)=>{ const on=!genreFilter||p.genre===genreFilter; const f=on?1:0.07;
    colA.setXYZ(i,p._col.r*f,p._col.g*f,p._col.b*f); sizA.setX(i,p._siz*(on?1:0.55)); });
  colA.needsUpdate=true; sizA.needsUpdate=true;
  document.querySelectorAll('.genre-row').forEach(r=>r.classList.toggle('active',r.dataset.g===genreFilter)); }
function setGenreFilter(g){ genreFilter=(genreFilter===g)?null:g; applyGenreFilter(); }
function buildGenreLegend(){ const box=document.querySelector('#genres'); if(!box)return; box.innerHTML='';
  const counts={}; pinData.forEach(p=>{ counts[p.genre]=(counts[p.genre]||0)+1; });
  GENRES.forEach(g=>{ const n=counts[g.id]||0; if(!n)return; const row=document.createElement('button'); row.className='room-row genre-row'; row.dataset.g=g.id;
    row.innerHTML='<span class="dot" style="background:'+g.color+'"></span>'+genreName(g)+'<span class="cnt">'+n+'</span>';
    row.onclick=()=>setGenreFilter(g.id); box.appendChild(row); });
  box.querySelectorAll('.genre-row').forEach(r=>r.classList.toggle('active',r.dataset.g===genreFilter)); }
function syncSide(){ const earth=mode==='earth'; const r=document.querySelector('#rooms'), g=document.querySelector('#genres'), h=document.querySelector('#t-legend');
  if(r)r.style.display=earth?'none':''; if(g)g.style.display=earth?'':'none';
  if(h)h.textContent=earth?T[LANG].legendEarth:T[LANG].legendRooms.replace('{n}',IDX.rooms.length); }
let earthReady=false, earthLoading=false, mode='sky', transT=0;
let earthDist=ER*3.6, tEarthDist=ER*3.6;
let previewPin=null, pinLbls=null, selStar=null;
const EARTH_MIN=ER*1.15, EARTH_MAX=ER*7, CLOSE_DIST=ER*2.2; /* deep zoom: pins separate; below CLOSE_DIST pins get name labels + tap previews */
/* ---------- control physics (2026-12-25 feel pass) ----------
   The reference grammar is the ART globe (itself the ARCADE Rubik's cube
   model): the grabbed surface follows the finger 1:1 at ANY orientation,
   drags apply directly (no rubber-band chase while the finger is down),
   a flick keeps a smoothed velocity that decays exponentially
   (tau = 170ms), and every ease is a function of elapsed time, never of
   frame count — a 120Hz screen must feel identical to a 60Hz one. */
let skyInertia=null, earthInertia=null; /* {v: Vector3 rad/ms} while gliding */
function dampF(base,dt){ return 1-Math.pow(1-base,dt*60); } /* per-frame factor at 60fps -> time-based */
function applySkyDelta(dq){ /* dq = a rotation expressed in CAMERA space.
  Post-multiplying applies it about the camera's own axes (true trackball):
  the point under the finger tracks the finger at any pitch, straight up
  and straight down included. (The old code premultiplied a world-axis
  Euler, which under-tracks horizontally by cos(pitch) — 0.71x at 45
  degrees, vanishing toward the poles.) Target and live orientation take
  the same delta, so while dragging there is no chase lag at all; the
  chase only ever runs for flights and inertia. */
  if(roll){ /* the camera the user actually sees is rolled by `roll`
    about its own view axis, and dq is expressed in THAT camera's axes;
    conjugate it into the un-rolled yaw/pitch frame (Q' = Q * (Z dq
    Z^-1) makes the composite Q' * Z equal (Q * Z) * dq), so the
    grabbed point tracks the finger at any roll exactly as it does
    un-rolled. Inertia replays through this same function, so the
    captured velocity needs no separate conversion. */
    const zq=new THREE.Quaternion().setFromAxisAngle(_ZAX,roll);
    const zqi=new THREE.Quaternion().setFromAxisAngle(_ZAX,-roll);
    dq=zq.multiply(dq).multiply(zqi); }
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(tPitch,tYaw,0,'YXZ'));
  q.multiply(dq); const e=new THREE.Euler().setFromQuaternion(q,'YXZ');
  const rep=nearestRep(e.x,e.y,tPitch,tYaw); tPitch=rep[0]; tYaw=rep[1];
  const ql=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));
  ql.multiply(dq); const el=new THREE.Euler().setFromQuaternion(ql,'YXZ');
  const rl=nearestRep(el.x,el.y,pitch,yaw); pitch=rl[0]; yaw=rl[1]; }
function trackVel(store,dq,dtMs){ /* cube-style smoothed flick velocity:
  per-event instantaneous angular velocity (rad/ms), capped against jitter
  spikes, blended 0.55 old / 0.45 new — the ART globe's exact recipe */
  const q=dq.clone(); if(q.w<0){ q.x*=-1; q.y*=-1; q.z*=-1; q.w*=-1; }
  const s=Math.sqrt(Math.max(0,1-q.w*q.w)); if(s<1e-6)return;
  const ang=2*Math.acos(clamp(q.w,-1,1));
  const inst=new THREE.Vector3(q.x/s,q.y/s,q.z/s).multiplyScalar(ang/Math.max(1,dtMs));
  if(inst.length()>0.007)inst.setLength(0.007);
  store.v.multiplyScalar(0.55).addScaledVector(inst,0.45); }
function earthDragQuat(dx,dy){ /* the globe turns about the CAMERA's right
  and up axes (the screen's axes, as in the ART globe), with the 1:1 grab
  gain for this geometry: (dist - R) / (fPx * R). The old fixed
  0.005 rad/px was 30x too fast at the closest zoom, 1.7x at the default
  distance and 0.75x at the farthest. */
  const fPx=(innerHeight/2)/Math.tan(camera.fov*Math.PI/360);
  const g=clamp((earthDist-ER)/(fPx*ER),0.00005,0.02);
  const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);
  const up=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion);
  const q=new THREE.Quaternion().setFromAxisAngle(right,dy*g);
  q.multiply(new THREE.Quaternion().setFromAxisAngle(up,dx*g));
  return q; }
let figOn=qs.get('fig')==='on';
let pointMats=[];
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967295}
function mulberry(seed){let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function nearestAngle(a,ref){while(a-ref>Math.PI)a-=2*Math.PI;while(a-ref<-Math.PI)a+=2*Math.PI;return a}
/* Continuous look-around (user, 2026-12-24): the view must never dead-stop
   at the poles. A (pitch, yaw) orientation has two upright representations —
   (p, y) and (PI-p / -PI-p, y+PI) — plus 2PI shifts of yaw. nearestRep picks
   the representation closest to a reference orientation, so eased targets can
   travel past straight up / straight down and keep going the same way
   instead of sticking at the old +-PI/2 pitch clamp. */
function nearestRep(p,y,refP,refY){ const alt=p>=0?Math.PI-p:-Math.PI-p;
  const cand=[[p,y],[alt,y+Math.PI]]; let best=null,bestScore=1e9;
  for(const c of cand){ const ya=nearestAngle(c[1],refY); const s=Math.abs(c[0]-refP)+Math.abs(ya-refY);
    if(s<bestScore){ bestScore=s; best=[c[0],ya]; } }
  return best; }
function canonicalRep(p,y){ let pr=p%(2*Math.PI); if(pr>Math.PI)pr-=2*Math.PI; if(pr<-Math.PI)pr+=2*Math.PI;
  if(pr>Math.PI/2)return [Math.PI-pr,y+Math.PI]; if(pr<-Math.PI/2)return [-Math.PI-pr,y+Math.PI]; return [pr,y]; }
function latLon(lat,lon,r){var phi=(90-lat)*Math.PI/180,theta=(lon+180)*Math.PI/180;return new THREE.Vector3(-r*Math.sin(phi)*Math.cos(theta),r*Math.cos(phi),r*Math.sin(phi)*Math.sin(theta))}
async function load(){ IDX=await (await fetch('universe-index.json')).json();
  /* speed round2 (2026-12-26): the card array ships as sequential
     byte-packed slices fetched in parallel; concatenation reproduces
     the monolith's array exactly (order and fields). Detail-only
     fields (year/author/tags) live in universe-detail.json and merge
     on first card open (see ensureDetail). */
  const reqs=[]; for(let i=0;i<(IDX.cardParts||1);i++) reqs.push(fetch('universe-cards-'+i+'.json').then(r=>r.json()));
  const parts=await Promise.all(reqs);
  IDX.cards=parts.reduce((a,p)=>a.concat(p),[]);
  build(); animate();
  const f=qs.get('focus'); if(f&&centers[f]) focusOn(f);
  if(qs.get('card')){ const [r,i]=qs.get('card').split(':'); const cs=IDX.cards.filter(c=>c.room===r); const c=cs[+i||0]; if(c) showCard(c); }
  if(qs.get('earth')){ focusBody='earth'; enterEarth(); } if(qs.get('sun')) showSun();
  if(qs.get('earthmode')){ focusBody='earth'; enterEarth(); }
  /* Initial state (user, 2026-12-25): opening the Universe starts already
     zoomed in on the Earth — the enterEarth() close-up where the place
     pins are usable — not the distant all-sky view with a small Earth.
     True for the plain opening and for ?earth=1 alike; a specific target
     (focus / card / sun) still wins. transT snaps to 1 so the very first
     frame is already the close-up, not a glide from the sky. */
  if(mode==='earth') transT=1;
  else if(!qs.get('focus')&&!qs.get('card')&&!qs.get('sun')){ focusBody='earth'; enterEarth(); transT=1; } }
function pointsMaterial(coreR,haloK){ const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,blending:THREE.AdditiveBlending,uniforms:{uPx:{value:600},uCore:{value:coreR==null?0.44:coreR},uHalo:{value:haloK==null?1.0:haloK}},
  vertexShader:'attribute float psize; varying vec3 vC; uniform float uPx; void main(){vC=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=clamp(psize*uPx/max(1.0,-mv.z),2.0,44.0); gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec3 vC; uniform float uCore; uniform float uHalo; void main(){ float d=length(gl_PointCoord-0.5)*2.0; float core=pow(smoothstep(uCore,0.0,d),1.5); float halo=pow(max(0.0,1.0-d),1.8)*uHalo; float b=core*1.5+halo; gl_FragColor=vec4(vC*b,1.0); }'});
  pointMats.push(m); return m; }
/* Card stars as SOLID SPHERES (2026-12-24, Ryuichi: match the BRAIN
   knowledge map). One shared geometry + material for every room's
   InstancedMesh: SphereGeometry(1, 20, 14) — the BRAIN map's
   construction (instanced real spheres, standard material, generated
   PMREM environment); the segment count is set for THIS page's
   closest view (the camera never leaves the centre and the fov floor
   is 16, so the largest star tops out near 270 device px, where a
   20-segment rim deviates from a true circle by under 2 px — no
   visible facets — while the 12,052 instances stay light enough to
   draw every frame). The material takes its sheen from a code-generated PMREM
   environment (canvas softbox sheet, no image files — the standing
   3D quality rule) and its colour per instance via setColorAt. The
   emissive term is patched to the instance colour, so every star is
   self-luminous with a high brightness floor and can never sink into
   black; the scene's existing Sun directional + ambient lights add
   real shading on top. No new lights are added — the Earth's settled
   lighting (U-1) must not change. */
let starSphereGeo=null, starSphereMat=null;
function starEnvTexture(){ const cv=document.createElement('canvas'); cv.width=1024; cv.height=512;
  const g=cv.getContext('2d'); const grad=g.createLinearGradient(0,0,0,512);
  grad.addColorStop(0,'#8fb4e8'); grad.addColorStop(0.45,'#dfeaff'); grad.addColorStop(1,'#1a2438');
  g.fillStyle=grad; g.fillRect(0,0,1024,512);
  const softbox=(x,y,w,h,a)=>{ const rg=g.createRadialGradient(x+w/2,y+h/2,4,x+w/2,y+h/2,w*0.62);
    rg.addColorStop(0,'rgba(255,255,255,'+a+')'); rg.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=rg; g.fillRect(x-w*0.2,y-h*0.4,w*1.4,h*1.8);
    g.fillStyle='rgba(255,255,255,'+Math.min(1,a+0.25)+')'; g.fillRect(x,y,w,h); };
  softbox(330,26,380,120,0.95); softbox(60,90,120,220,0.55); softbox(850,80,110,240,0.6);
  const tex=new THREE.CanvasTexture(cv); tex.mapping=THREE.EquirectangularReflectionMapping;
  const pm=new THREE.PMREMGenerator(renderer); pm.compileEquirectangularShader();
  const rt=pm.fromEquirectangular(tex); tex.dispose(); pm.dispose(); return rt.texture; }
function makeStarSpheres(){ if(starSphereGeo)return;
  starSphereGeo=new THREE.SphereGeometry(1,20,14);
  starSphereMat=new THREE.MeshStandardMaterial({roughness:0.34,metalness:0.05,envMapIntensity:0.55,emissive:0xffffff,emissiveIntensity:0.62});
  try{ starSphereMat.envMap=starEnvTexture(); }catch(e){}
  starSphereMat.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= vColor;'); }; }
function build(){
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,0.1,3000); camera.position.set(0,0,0);
  renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(innerWidth,innerHeight); $('#app').prepend(renderer.domElement);
  const cross={}; IDX.crossEdges.forEach(e=>{const a=e.from.split(':')[0],b=e.to.split(':')[0]; if(a===b)return; const k=[a,b].sort().join('|'); cross[k]=(cross[k]||0)+1;});
  const rooms=IDX.rooms; const N=rooms.length;
  const counts={}; IDX.cards.forEach(c=>{counts[c.room]=(counts[c.room]||0)+1;});
  /* Full-sphere layout (plain arrays, deterministic):
     phase 1 = Fibonacci sphere + cross-link attraction (the data basis);
     phase 2 = constrained relaxation on the sphere — every pair of
     constellation regions (star spread + figure extent = angular radius
     alpha) keeps a clear gap, linked pairs stay as close as that allows,
     and fixed exclusion zones keep the Sun / Earth directions clear. */
  const _nrm=v=>{const l=Math.hypot(v[0],v[1],v[2]);return [v[0]/l,v[1]/l,v[2]/l];};
  const _dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const _ang=(a,b)=>Math.acos(clamp(_dot(a,b),-1,1));
  const _sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const _add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const _mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
  const _tang=(v,u)=>{const d=_dot(v,u);return [v[0]-d*u[0],v[1]-d*u[1],v[2]-d*u[2]];};
  const _pairW=(a,b)=>cross[[a,b].sort().join('|')]||0;
  const _figMax={}; Object.entries(FIGURES).forEach(([id,fn])=>{ const d=fn(); let m=0; d.pts.forEach(pt=>{ const h=Math.hypot(pt[0],pt[1]); if(h>m)m=h; }); _figMax[id]=m; });
  const _alpha=rooms.map(r=>{ const fm=_figMax[r.id]!=null?_figMax[r.id]:_figMax.sound; return Math.atan(Math.max(1.05,1.12*fm)*(7+Math.sqrt(counts[r.id]||0)*1.35)/105); });
  const _SUN=_nrm([-0.38,0.52,-0.76]), _EARTH=_nrm([0.28,0.34,-0.90]);
  let _P=rooms.map((r,i)=>{ const y=1-(i/Math.max(1,N-1))*2, rad=Math.sqrt(Math.max(0,1-y*y)), th=i*2.39996;
    return [Math.cos(th)*rad*105,y*105,Math.sin(th)*rad*105]; });
  for(let it=0;it<160;it++){ for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){
      const w=_pairW(rooms[i].id,rooms[j].id); if(!w)continue;
      const d=Math.hypot(_P[i][0]-_P[j][0],_P[i][1]-_P[j][1],_P[i][2]-_P[j][2]);
      const want=Math.max(46,120-Math.min(70,w*0.09));
      const f=(d-want)*0.004; const dir=_nrm(_sub(_P[j],_P[i]));
      _P[i]=_add(_P[i],_mul(dir,f)); _P[j]=_add(_P[j],_mul(dir,-f)); }
    _P=_P.map(p=>_mul(_nrm(p),105)); }
  let _pos=_P.map(p=>_nrm(p));
  const _wantAng=(i,j)=>{ const chord=Math.max(46,120-Math.min(70,_pairW(rooms[i].id,rooms[j].id)*0.09)); return 2*Math.asin(Math.min(1,chord/210)); };
  for(let it=0;it<4000;it++){ const t=it/4000, step=0.72*(1-t*0.85);
    const F=_pos.map(()=>[0,0,0]);
    for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){ const a=_ang(_pos[i],_pos[j]); const sm=_alpha[i]+_alpha[j]+0.03;
      if(a<sm){ const push=(sm-a)*1.4+0.004;
        F[i]=_add(F[i],_mul(_nrm(_tang(_pos[j],_pos[i])),-push));
        F[j]=_add(F[j],_mul(_nrm(_tang(_pos[i],_pos[j])),-push)); }
      else if(_pairW(rooms[i].id,rooms[j].id)>0){ const wa=Math.max(_wantAng(i,j),sm); const pull=(a-wa)*0.05;
        F[i]=_add(F[i],_mul(_nrm(_tang(_pos[j],_pos[i])),pull));
        F[j]=_add(F[j],_mul(_nrm(_tang(_pos[i],_pos[j])),pull)); } }
    for(let i=0;i<N;i++){ [[_SUN,_alpha[i]+0.21],[_EARTH,_alpha[i]+0.175]].forEach(([obs,sm])=>{ const a=_ang(_pos[i],obs);
      if(a<sm){ const push=(sm-a)*1.4+0.004; F[i]=_add(F[i],_mul(_nrm(_tang(obs,_pos[i])),-push)); } }); }
    _pos=_pos.map((p,i)=>_nrm(_add(p,_mul(_tang(F[i],p),step)))); }
  rooms.forEach((r,i)=>{ centers[r.id]=new THREE.Vector3(_pos[i][0],_pos[i][1],_pos[i][2]).multiplyScalar(DOME); });
  const byRoom={}; IDX.cards.forEach(c=>{(byRoom[c.room]=byRoom[c.room]||[]).push(c)});
  const edgesByRoom={}; IDX.edges.forEach(e=>{(edgesByRoom[e.room]=edgesByRoom[e.room]||[]).push(e)});
  const figGroup=new THREE.Group(); scene.add(figGroup);
  rooms.forEach(r=>{
    const cs=byRoom[r.id]||[]; if(!cs.length)return;
    const idxOf={}; cs.forEach((c,i)=>idxOf[c.id]=i);
    const rnd=mulberry(Math.floor(hash(r.id)*1e9));
    const R=7+Math.sqrt(cs.length)*1.35, S=DOME/105, Rloc=R*S;
    /* seed = phyllotaxis (Vogel) disc + jitter: fills the constellation
       disc evenly with no clumps or empty patches, like a real star
       field. The phyllotaxis slots are handed out in a shuffled order
       (data order must not become spatial order, or the relaxation
       below contracts the disc); the edge-attraction relaxation then
       bends the even field by the real field-match data, as before. */
    const _ord=cs.map((c,i)=>i); for(let i=_ord.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); const t=_ord[i]; _ord[i]=_ord[j]; _ord[j]=t; }
    const P=new Array(cs.length);
    _ord.forEach((ci,k)=>{ const a=k*2.39996+(rnd()-0.5)*0.35, d=R*Math.sqrt((k+0.5)/cs.length)*(0.90+0.20*rnd()); P[ci]={x:Math.cos(a)*d,y:Math.sin(a)*d}; });
    const es=(edgesByRoom[r.id]||[]).filter(e=>idxOf[e.from]!=null&&idxOf[e.to]!=null).map(e=>[idxOf[e.from],idxOf[e.to]]);
    for(let it=0;it<46;it++){ es.forEach(([a,b])=>{const A=P[a],B=P[b];const dx=B.x-A.x,dy=B.y-A.y;A.x+=dx*0.02;A.y+=dy*0.02;B.x-=dx*0.02;B.y-=dy*0.02;});
      P.forEach((p,i)=>{p.x*=0.995;p.y*=0.995; const o=P[(i*7+3)%P.length]; const dx=p.x-o.x,dy=p.y-o.y,d2=dx*dx+dy*dy+4; p.x+=dx/d2*0.6; p.y+=dy/d2*0.6;}); }
    const C=centers[r.id]; const up=Math.abs(C.y)>DOME*0.92?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);
    const tx=new THREE.Vector3().crossVectors(up,C).normalize(); const ty=new THREE.Vector3().crossVectors(C,tx).normalize();
    const col=new Float32Array(cs.length*3); const siz=new Float32Array(cs.length);
    const base=new THREE.Color(r.color);
    cs.forEach((c,i)=>{ /* real 3D depth: the star stays on the same ray
        from the centre as its disc position (the data layout is
        unchanged), but at its own radius — layered shells inside the
        constellation (5 layers + jitter, seeded rnd), so nearer stars
        read larger and the field has true depth instead of a flat
        projection on the dome. */
      const layer=(Math.floor(rnd()*5)-2)/2+(rnd()*2-1)*0.20;
      const v=C.clone().addScaledVector(tx,P[i].x*S).addScaledVector(ty,P[i].y*S).normalize().multiplyScalar(DOME+layer*Rloc*0.55); c._v=v;
      /* brightness mapping on the real representative number: bn in
         [0,1] (card.b floor is 0.25). EVERY star keeps a clearly
         visible floor of size and brightness — real-device legibility
         first; a larger number only makes the star bigger, whiter and
         brighter. */
      const bn=clamp(((c.b==null?0.25:c.b)-0.25)/0.75,0,1);
      const cc=base.clone().lerp(new THREE.Color('#ffffff'),0.25+bn*0.55).multiplyScalar(0.88+0.30*bn); col.set([cc.r,cc.g,cc.b],i*3); siz[i]=7.0+Math.pow(bn,1.5)*11.0; });
    /* Solid spheres, one InstancedMesh per room: instance i = card i,
       at the same position (c._v), in the same colour, with the sphere
       diameter equal to the old sprite size — the on-screen footprint
       and the layout are unchanged, only the rendering is. Picking
       never used this object (it projects card positions in screen
       space); starStats reads the instance matrices instead. */
    makeStarSpheres();
    /* Per-room frustum culling, the way the old Points had it: r147's
       Frustum tests geometry.boundingSphere only, and InstancedMesh
       defaults frustumCulled to false, so each room gets a clone of
       the shared unit sphere whose boundingSphere is set to the
       room's real extent (centre C, radius = farthest star + its
       radius) and frustumCulled is switched back on below. Off-screen
       constellations then cost no draw, exactly as before; the
       geometry itself stays the shared unit sphere. */
    let md=0; cs.forEach((c,i)=>{ const d=c._v.distanceTo(C)+siz[i]*0.5; if(d>md)md=d; });
    const sgeo=starSphereGeo.clone(); sgeo.boundingSphere=new THREE.Sphere(C.clone(),md);
    const pts=new THREE.InstancedMesh(sgeo,starSphereMat,cs.length);
    { const _m4=new THREE.Matrix4(), _q0=new THREE.Quaternion(), _sv=new THREE.Vector3(), _cc=new THREE.Color();
      cs.forEach((c,i)=>{ const rr=siz[i]*0.5; _sv.set(rr,rr,rr); _m4.compose(c._v,_q0,_sv); pts.setMatrixAt(i,_m4);
        /* the colour array was tuned for additive glow (white-lerped,
           up to ×1.18); fed raw into a lit material it clips to white
           and the room colour is lost. Scaled by 0.62 the emissive +
           Sun directional + ambient + env stack peaks near the old
           glow brightness while the hue survives — the same balance
           the BRAIN map's unscaled colours get from its softer lights. */
        _cc.setRGB(col[i*3]*0.62,col[i*3+1]*0.62,col[i*3+2]*0.62); pts.setColorAt(i,_cc); });
      pts.instanceMatrix.needsUpdate=true; if(pts.instanceColor)pts.instanceColor.needsUpdate=true; }
    pts.userData.room=r.id; pts.frustumCulled=true; scene.add(pts);
    const lg=new THREE.BufferGeometry(); const la=new Float32Array(es.length*6);
    es.forEach((e,i)=>{ const A=cs[e[0]]._v,B=cs[e[1]]._v; la.set([A.x,A.y,A.z,B.x,B.y,B.z],i*6); });
    lg.setAttribute('position',new THREE.BufferAttribute(la,3));
    const lines=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:r.color,transparent:true,opacity:0.4})); lines.visible=false; scene.add(lines);
    const fig=buildFigure(r.id,C,tx,ty,Rloc,r.color); figGroup.add(fig);
    roomObjs[r.id]={pts,lines,R:Rloc,fig,cards:cs};
    const el=document.createElement('div'); el.className='lbl'; el.textContent=roomName(r)+' '+cs.length; el.style.color=r.color;
    $('#labels').appendChild(el); roomObjs[r.id].label=el;
    const row=document.createElement('button'); row.className='room-row';
    row.innerHTML='<span class="dot" style="background:'+r.color+'"></span>'+roomName(r)+'<span class="cnt">'+cs.length+'</span>';
    row.onclick=()=>focusOn(r.id); $('#rooms').appendChild(row); roomObjs[r.id].room=r; roomObjs[r.id].row=row;
  });
  /* --- Background starfield: the sky itself, in 3D. 13,000 stars on
     layered shells (radius 750..1600, nearer ones read slightly
     larger); 40% are pulled toward a tilted great-circle band (a soft
     Milky Way). Deterministic seed. They fill EVERY direction —
     zenith to nadir — so no view is ever mostly black, and every one
     is clearly visible; still, they stay smaller and dimmer than any
     card star. These are NOT cards: they are not in roomObjs and the
     picker never tests them. --- */
  { const BN=13000, brnd=mulberry(20261224);
    const NB=_nrm([0.42,0.83,0.36]);
    const barr=new Float32Array(BN*3), bcol=new Float32Array(BN*3), bsiz=new Float32Array(BN);
    const tints=[[0.82,0.88,1.0],[1.0,0.98,0.92],[1.0,0.90,0.78],[0.92,0.95,1.0]];
    for(let i=0;i<BN;i++){ let u; do{ u=[brnd()*2-1,brnd()*2-1,brnd()*2-1]; }while(_dot(u,u)>1||_dot(u,u)<0.01); u=_nrm(u);
      const inBand=i%5<2;
      if(inBand){ const d0=_dot(u,NB), k=0.08+0.38*brnd()*brnd(), d1=d0*k;
        u=_nrm([u[0]-NB[0]*(d0-d1),u[1]-NB[1]*(d0-d1),u[2]-NB[2]*(d0-d1)]); }
      const BR=750+850*Math.pow(brnd(),1.4);
      barr.set([u[0]*BR,u[1]*BR,u[2]*BR],i*3);
      const t=tints[Math.floor(brnd()*tints.length)];
      const m=(inBand?0.42:0.34)+Math.pow(brnd(),2.2)*(inBand?0.50:0.44);
      bcol.set([t[0]*m,t[1]*m,t[2]*m],i*3);
      const spx=6.0+Math.pow(brnd(),2.4)*7.6; /* target sprite px at canvas height 844 (uPx 761) */
      bsiz[i]=spx*BR/761; }
    const bgeo=new THREE.BufferGeometry();
    bgeo.setAttribute('position',new THREE.BufferAttribute(barr,3));
    bgeo.setAttribute('color',new THREE.BufferAttribute(bcol,3));
    bgeo.setAttribute('psize',new THREE.BufferAttribute(bsiz,1));
    const bpts=new THREE.Points(bgeo,pointsMaterial(0.34,0.5)); bpts.userData.background=true; scene.add(bpts); }
  /* --- Sun: real-look textured 3D body (procedural solar surface) --- */
  const sunDir=new THREE.Vector3(-0.38,0.52,-0.76).normalize();
  sunMesh=new THREE.Mesh(new THREE.SphereGeometry(22,48,32),sunMaterial());
  sunMesh.position.copy(sunDir).multiplyScalar(DOME-60); scene.add(sunMesh);
  sunGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture(),color:0xffb84d,transparent:true,opacity:0.85,depthWrite:false}));
  sunGlow.scale.set(120,120,1); sunGlow.position.copy(sunMesh.position); scene.add(sunGlow);
  /* --- Earth: real Blue Marble texture 3D globe (same file ART uses) --- */
  earthGroup=new THREE.Group(); const earthDir=new THREE.Vector3(0.28,0.34,-0.90).normalize();
  earthGroup.position.copy(earthDir).multiplyScalar(DOME-110); scene.add(earthGroup);
  earthSpin=new THREE.Group(); earthGroup.add(earthSpin);
  const earthMat=new THREE.MeshPhongMaterial({color:0x8fb6e8,shininess:30,specular:new THREE.Color(0x54708f)});
  earthMesh=new THREE.Mesh(new THREE.SphereGeometry(ER,64,48),earthMat); earthSpin.add(earthMesh);
  /* U-1 (3D quality standard, 2026-12-24): the Sun lights the Earth. A
     directional light placed at the Sun and aimed at the Earth gives the
     globe a real day/night terminator instead of the flat unlit Basic
     look; a faint ambient stands in for earthshine so the night side is
     dim, never pitch black. Only the Earth material is lit — every other
     material in the scene is Basic/Shader and ignores the lights. */
  const sunLight=new THREE.DirectionalLight(0xfff2dd,1.18);
  sunLight.position.copy(sunMesh.position); sunLight.target.position.copy(earthGroup.position);
  scene.add(sunLight); scene.add(sunLight.target); scene.add(new THREE.AmbientLight(0x8fb0e8,0.32));
  new THREE.TextureLoader().load('../art/img/earth-blue-marble.jpg',t=>{ earthMat.map=t; earthMat.color.set(0xffffff);
    deriveEarthMaps(t.image,earthMat); earthMat.needsUpdate=true; });
  earthGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture(),color:0x4d8dff,transparent:true,opacity:0.5,depthWrite:false}));
  earthGlow.scale.set(ER*2.9,ER*2.9,1); earthGroup.add(earthGlow);
  /* U-3: a thin fresnel rim hugging the limb, weighted toward the sunlit
     side — the atmosphere edge the flat sprite glow alone cannot draw. */
  const atmMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide,
    uniforms:{uSun:{value:sunMesh.position.clone().sub(earthGroup.position).normalize()}},
    vertexShader:'varying vec3 vN; varying vec3 vW; void main(){ vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader:'uniform vec3 uSun; varying vec3 vN; varying vec3 vW; void main(){ vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vW); float fr=pow(1.0-abs(dot(n,v)),4.0); float day=clamp(dot(n,uSun)*0.5+0.5,0.0,1.0); gl_FragColor=vec4(vec3(0.32,0.52,1.0)*fr*(0.22+0.78*day)*0.55,1.0); }'});
  const atm=new THREE.Mesh(new THREE.SphereGeometry(ER*1.07,64,48),atmMat); earthGroup.add(atm);
  applyFigOpacity(); if(!figOn) figGroup.visible=false;
  window.__FIGGROUP__=figGroup;
  bindInput();
  window.__UNI__={ state:()=>({mode,transT:+transT.toFixed(3),yaw:+yaw.toFixed(4),pitch:+pitch.toFixed(4),fov:+fov.toFixed(3),tYaw:+tYaw.toFixed(4),tPitch:+tPitch.toFixed(4),tFov:+tFov.toFixed(3),roll:+roll.toFixed(4),tRoll:+tRoll.toFixed(4),focusRoom,focusBody,figOn,earthReady,pinCount:pinData.length,drawCalls:renderer.info.render.calls,earthDist:+earthDist.toFixed(1),tEarthDist:+tEarthDist.toFixed(1),preview:previewPin?previewPin.kind:null,dotMode,dotSel,dotCount:dotCty?dotCty.length:0,selStar:selStar?String(selStar.id):null,genreFilter,pinGenres:(()=>{ const c={}; pinData.forEach(p=>c[p.genre]=(c[p.genre]||0)+1); return c; })()}),
    centers, roomObjs, earthGroup, earthSpin,
    screenDir:(nx,ny)=>{ const v=new THREE.Vector3(nx*Math.tan(camera.fov*Math.PI/360)*camera.aspect,ny*Math.tan(camera.fov*Math.PI/360),-1).normalize(); return v.applyQuaternion(camera.quaternion); },
    project:(v)=>{ camera.updateMatrixWorld(); const vv=(v.isVector3?v:new THREE.Vector3(v.x,v.y,v.z)).clone(); const p=vv.project(camera); return {x:(p.x*0.5+0.5)*innerWidth,y:(-p.y*0.5+0.5)*innerHeight,z:p.z}; },
    pins:()=>pinData.map(p=>({kind:p.kind,genre:p.genre,lat:p.lat,lng:p.lng,n:p.items?p.items.length:1,pos:p.pos.toArray()})),
    setGenre:(g)=>setGenreFilter(g), enterEarth:()=>{ focusBodyOn('earth'); enterEarth(); },
    setView:(y,p2,f)=>{ tYaw=yaw=y; tPitch=pitch=p2; if(f){tFov=fov=f;} },
    setRoll:(r)=>{ tRoll=roll=r; },
    starStats:()=>{ const rr=[],ss=[]; Object.values(roomObjs).forEach(o=>{ const a=o.pts.instanceMatrix.array;
      for(let i=0;i<o.pts.count;i++){ rr.push(Math.hypot(a[i*16+12],a[i*16+13],a[i*16+14])); ss.push(Math.hypot(a[i*16],a[i*16+1],a[i*16+2])*2); } });
      rr.sort((a,b)=>a-b); ss.sort((a,b)=>a-b); const q=(a,f)=>a[Math.min(a.length-1,Math.floor(a.length*f))];
      return {n:rr.length,rMin:rr[0],rP10:q(rr,0.1),rP50:q(rr,0.5),rP90:q(rr,0.9),rMax:rr[rr.length-1],sMin:ss[0],sP50:q(ss,0.5),sMax:ss[ss.length-1]}; },
    dots:{ set:setDotMode, select:(en)=>{ if(!dotData)return -2; const i=dotData.countries.findIndex(c=>c.names.en===en); if(i>=0)selectCountry(i); return i; }, sel:()=>dotSel, ready:()=>!!dotPts, mode:()=>dotMode } };
}
function sunMaterial(){ /* U-4: limb darkening, the way the real Sun falls off
   toward its edge (I(mu) = 1 - u(1-mu), u~0.6) — the body reads as a
   sphere of light instead of a flat orange disc. The procedural surface
   texture is unchanged; only the shading is new. */
  return new THREE.ShaderMaterial({uniforms:{map:{value:sunTexture()}},
  vertexShader:'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
  fragmentShader:'uniform sampler2D map; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float mu=clamp(dot(normalize(vN),normalize(vV)),0.0,1.0); float limb=1.0-0.58*(1.0-pow(mu,0.75)); vec4 c=texture2D(map,vUv); gl_FragColor=vec4(c.rgb*limb,1.0); }'}); }
function sunTexture(){ const cv=document.createElement('canvas'); cv.width=512; cv.height=256; const g=cv.getContext('2d');
  const grad=g.createLinearGradient(0,0,0,256); grad.addColorStop(0,'#ffc65c'); grad.addColorStop(0.5,'#ff9e2c'); grad.addColorStop(1,'#ffc65c');
  g.fillStyle=grad; g.fillRect(0,0,512,256);
  const pal=['#ffd97a','#ffb84d','#ff8f1f','#fff3b0','#f78d2e','#ffe9a8'];
  const rnd=mulberry(20261223);
  for(let i=0;i<15000;i++){ const x=rnd()*512,y=rnd()*256,r=0.5+rnd()*1.9; g.globalAlpha=0.05+rnd()*0.22; g.fillStyle=pal[Math.floor(rnd()*pal.length)];
    g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }
  for(let i=0;i<260;i++){ const x=rnd()*512,y=rnd()*256,r=2+rnd()*6; g.globalAlpha=0.05+rnd()*0.10; g.fillStyle='#e07b16';
    g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }
  g.globalAlpha=1; return new THREE.CanvasTexture(cv); }
function glowTexture(){ const cv=document.createElement('canvas'); cv.width=cv.height=128; const g=cv.getContext('2d');
  const gr=g.createRadialGradient(64,64,2,64,64,64); gr.addColorStop(0,'rgba(255,255,255,0.9)'); gr.addColorStop(0.35,'rgba(255,255,255,0.28)'); gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr; g.fillRect(0,0,128,128); return new THREE.CanvasTexture(cv); }
function deriveEarthMaps(img,mat){ /* U-2: relief + ocean sheen derived from the
   SAME Blue Marble pixels (no new files, no invented data): deep-blue sea
   pixels form the ocean mask — oceans take the specular map (sun glint on
   water), land and ice take the bump map (relief), so the material
   response follows the real coastlines of the texture itself. */
  try{ const W=2048,H=1024;
    const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d');
    g.drawImage(img,0,0,W,H); const src=g.getImageData(0,0,W,H).data;
    const sc=document.createElement('canvas'); sc.width=W; sc.height=H; const sg=sc.getContext('2d'); const sOut=sg.createImageData(W,H);
    const bc=document.createElement('canvas'); bc.width=W; bc.height=H; const bg2=bc.getContext('2d'); const bOut=bg2.createImageData(W,H);
    for(let i=0;i<src.length;i+=4){ const r=src[i],gg=src[i+1],b=src[i+2];
      const ocean=(b>r+18&&b>gg+4&&r<115)?1:0;
      const lum=r*0.35+gg*0.45+b*0.20;
      const sv=ocean?130:18;
      sOut.data[i]=sOut.data[i+1]=sOut.data[i+2]=sv; sOut.data[i+3]=255;
      const bv=ocean?92:118+lum*0.5;
      bOut.data[i]=bOut.data[i+1]=bOut.data[i+2]=Math.min(255,bv); bOut.data[i+3]=255; }
    sg.putImageData(sOut,0,0); bg2.putImageData(bOut,0,0);
    mat.specularMap=new THREE.CanvasTexture(sc); mat.bumpMap=new THREE.CanvasTexture(bc); mat.bumpScale=0.55;
  }catch(e){ /* derived maps are an enhancement only: the lit material stands without them */ } }
/* ---------- constellation figures: the motif drawn BY stars + lines ---------- */
function figBuilder(){ const g={pts:[],edges:[],fill:null};
  g.pt=(x,y,b)=>{ g.pts.push([x,y,b==null?1:b]); return g.pts.length-1; };
  g.ln=(a,b)=>{ g.edges.push([a,b]); };
  g.seg=(x1,y1,x2,y2,b)=>{ const a=g.pt(x1,y1,b),c=g.pt(x2,y2,b); g.ln(a,c); return [a,c]; };
  g.poly=(coords,b,close)=>{ const ids=coords.map(c=>g.pt(c[0],c[1],b)); for(let i=0;i<ids.length-1;i++)g.ln(ids[i],ids[i+1]); if(close!==false&&ids.length>2)g.ln(ids[ids.length-1],ids[0]); return ids; };
  g.ring=(cx,cy,r,n,b,a0,a1)=>{ const ids=[]; const A0=a0||0,A1=a1==null?Math.PI*2:a1; for(let i=0;i<n;i++){ const a=A0+(A1-A0)*(n===1?0:i/(a1==null?n:n-1)); ids.push(g.pt(cx+Math.cos(a)*r,cy+Math.sin(a)*r,b)); }
    for(let i=0;i<ids.length-1;i++)g.ln(ids[i],ids[i+1]); if(a1==null&&ids.length>2)g.ln(ids[ids.length-1],ids[0]); return ids; };
  return g; }
const FIGURES={
film(){ const g=figBuilder(); const r1=g.ring(-0.28,0.52,0.30,8,1); const c1=g.pt(-0.28,0.52,1.2); for(let i=0;i<8;i+=2)g.ln(c1,r1[i]);
  const r2=g.ring(0.34,0.58,0.23,8,0.9); const c2=g.pt(0.34,0.58,1.1); for(let i=0;i<8;i+=2)g.ln(c2,r2[i]);
  g.fill=g.poly([[-0.62,-0.30],[-0.62,0.18],[0.30,0.18],[0.30,-0.30]],1);
  g.seg(0.30,-0.02,0.80,0.10,0.9); g.seg(0.30,-0.18,0.80,-0.14,0.9); g.seg(0.80,0.10,0.80,-0.14,0.9);
  g.seg(-0.45,-0.30,-0.58,-0.74,0.7); g.seg(0.10,-0.30,0.16,-0.74,0.7); g.seg(-0.18,-0.30,-0.18,-0.74,0.7); return g; },
anime(){ const g=figBuilder(); g.fill=g.poly([[-0.70,-0.45],[-0.70,0.45],[0.70,0.45],[0.70,-0.45]],1);
  g.poly([[-0.52,-0.28],[-0.52,0.30],[0.38,0.30],[0.38,-0.28]],0.8);
  g.seg(0,0.45,-0.46,0.86,0.9); g.seg(0,0.45,0.44,0.88,0.9); g.pt(-0.46,0.86,1.2); g.pt(0.44,0.88,1.2);
  g.pt(0.56,0.16,0.8); g.pt(0.56,-0.10,0.8); g.seg(-0.4,-0.45,-0.48,-0.62,0.7); g.seg(0.4,-0.45,0.48,-0.62,0.7); return g; },
comics(){ const g=figBuilder(); g.fill=g.poly([[-0.75,0.50],[0,0.34],[0.75,0.50],[0.75,-0.42],[0,-0.58],[-0.75,-0.42]],1);
  g.seg(0,0.34,0,-0.58,0.9); g.seg(-0.68,-0.04,-0.08,-0.12,0.7); g.seg(-0.68,0.22,-0.08,0.14,0.7);
  g.seg(0.38,0.42,0.38,-0.44,0.7); g.seg(0.07,0.03,0.68,0.09,0.7); return g; },
art(){ const g=figBuilder(); g.fill=g.poly([[-0.72,-0.55],[-0.72,0.60],[0.45,0.60],[0.45,-0.55]],1);
  g.poly([[-0.58,-0.41],[-0.58,0.46],[0.31,0.46],[0.31,-0.41]],0.8);
  g.poly([[-0.58,-0.10],[-0.30,0.18],[-0.12,-0.02],[0.08,0.22],[0.31,-0.05]],0.9,false);
  g.ring(0.10,0.31,0.07,6,1.1); const pal=g.ring(0.64,-0.36,0.26,9,0.95); g.ring(0.70,-0.28,0.06,5,0.7); return g; },
papers(){ const g=figBuilder(); g.fill=g.poly([[-0.55,-0.62],[-0.55,0.62],[0.25,0.62],[0.25,-0.62]],1);
  g.seg(-0.42,0.42,0.12,0.42,0.7); g.seg(-0.42,0.22,0.12,0.22,0.7); g.seg(-0.42,0.02,0.02,0.02,0.7);
  g.ring(0.33,-0.22,0.34,10,1.1); g.seg(0.57,-0.46,0.86,-0.76,1); return g; },
brain(){ const g=figBuilder(); const ids=[]; for(let i=0;i<16;i++){ const a=i/16*Math.PI*2; const r=0.62*(1+0.10*Math.sin(3*a+1)+0.07*Math.sin(5*a)); ids.push(g.pt(Math.cos(a)*r,Math.sin(a)*r,1)); }
  for(let i=0;i<16;i++)g.ln(ids[i],ids[(i+1)%16]); g.fill=ids;
  const n1=g.pt(-0.25,0.15,1.1),n2=g.pt(0.05,0.32,1),n3=g.pt(0.28,-0.05,1.1),n4=g.pt(-0.08,-0.28,1),n5=g.pt(-0.38,-0.18,0.9);
  g.ln(n1,n2); g.ln(n2,n3); g.ln(n3,n4); g.ln(n4,n1); g.ln(n1,n5); g.ln(n4,n5); g.ln(n1,n3); return g; },
sound(){ const g=figBuilder(); g.fill=g.ring(0,0.08,0.70,18,1); g.ring(0,0.08,0.44,12,0.75); g.ring(0,0.08,0.27,10,0.9); g.pt(0,0.08,1.3);
  g.seg(0.80,0.78,0.30,0.24,0.9); g.pt(0.80,0.78,1.1);
  const wv=[[-0.70,-0.80],[-0.47,-0.68],[-0.24,-0.86],[-0.01,-0.72],[0.22,-0.88],[0.45,-0.70],[0.68,-0.82]]; g.poly(wv,0.8,false); return g; },
cocktails(){ const g=figBuilder(); const bowl=g.ring(0,0.30,0.62,9,1,Math.PI,Math.PI*2); g.fill=bowl.concat([]);
  g.seg(-0.62,0.30,0.62,0.30,0.9); g.seg(0,-0.32,0,-0.62,0.9); g.seg(-0.34,-0.66,0.34,-0.66,0.9);
  g.ring(0.38,0.52,0.11,7,1.2); g.seg(0.38,0.63,0.54,0.82,0.8); return g; },
tobacco(){ const g=figBuilder(); g.fill=g.poly([[0,0.86],[0.34,0.45],[0.42,0],[0.30,-0.45],[0,-0.82],[-0.30,-0.45],[-0.42,0],[-0.34,0.45]],1);
  g.seg(0,0.86,0,-0.82,0.9); g.seg(0,0.30,0.30,0.42,0.65); g.seg(0,0.30,-0.30,0.42,0.65); g.seg(0,-0.10,0.34,-0.02,0.65); g.seg(0,-0.10,-0.34,-0.02,0.65); g.seg(0,-0.45,0.26,-0.36,0.65); g.seg(0,-0.45,-0.26,-0.36,0.65); return g; },
manner(){ const g=figBuilder(); g.fill=g.poly([[-0.55,0.25],[-0.42,-0.28],[0.42,-0.28],[0.55,0.25]],1);
  g.seg(-0.55,0.25,0.55,0.25,0.9); g.poly([[0.55,0.12],[0.80,0.02],[0.55,-0.18]],0.9,false);
  g.poly([[-0.62,-0.46],[-0.2,-0.52],[0.2,-0.52],[0.62,-0.46]],0.8,false);
  g.poly([[-0.22,0.46],[-0.30,0.62],[-0.20,0.78]],0.75,false); g.poly([[0.14,0.46],[0.06,0.62],[0.16,0.78]],0.75,false); return g; },
hands(){ const g=figBuilder();
  /* two raised hands, mirrored: palm + four fingers + thumb + wrist */
  const mk=(s)=>{ const palm=g.pt(s*0.30,-0.20,1.05);
    [[0.52,0.36],[0.37,0.52],[0.19,0.54],[0.03,0.44]].forEach(p=>{ const tip=g.pt(s*p[0],p[1],1); g.ln(palm,tip); });
    const th=g.pt(s*0.06,0.06,0.9); g.ln(palm,th); const wr=g.pt(s*0.36,-0.62,0.8); g.ln(palm,wr); };
  mk(1); mk(-1); return g; },
medicine(){ const g=figBuilder(); const a=Math.PI/5, u=[Math.cos(a),Math.sin(a)], n=[-Math.sin(a),Math.cos(a)], L=0.40, r=0.29;
  const A=[u[0]*L,u[1]*L], B=[-u[0]*L,-u[1]*L]; const ids=[];
  for(let i=0;i<=5;i++){ const t=a+Math.PI/2-(i/5)*Math.PI; ids.push(g.pt(A[0]+Math.cos(t)*r,A[1]+Math.sin(t)*r,1)); }
  for(let i=0;i<=5;i++){ const t=a-Math.PI/2-(i/5)*Math.PI; ids.push(g.pt(B[0]+Math.cos(t)*r,B[1]+Math.sin(t)*r,1)); }
  for(let i=0;i<ids.length;i++)g.ln(ids[i],ids[(i+1)%ids.length]); g.fill=ids;
  const b1=g.pt(n[0]*r*0.98,n[1]*r*0.98,0.9), b2=g.pt(-n[0]*r*0.98,-n[1]*r*0.98,0.9); g.ln(b1,b2);
  g.seg(-0.62,0.48,-0.62,0.78,1); g.seg(-0.77,0.63,-0.47,0.63,1); return g; },
cosmos(){ const g=figBuilder(); const d=[0.83,0.55], nn=[-0.55,0.83];
  const off=(p,s)=>[p[0]+nn[0]*s,p[1]+nn[1]*s]; const P0=[-0.55,-0.32], P1=[0.32,0.40];
  const a1=off(P0,0.10),a2=off(P1,0.10),b1=off(P0,-0.10),b2=off(P1,-0.10);
  g.poly([a1,a2,b2,b1],1); g.seg(-0.10,-0.02,-0.10,-0.30,0.9);
  g.seg(-0.10,-0.30,-0.48,-0.76,0.85); g.seg(-0.10,-0.30,-0.02,-0.80,0.85); g.seg(-0.10,-0.30,0.40,-0.72,0.85);
  g.ring(0.64,0.58,0.23,8,1.05,Math.PI*0.45,Math.PI*1.55); g.ring(0.72,0.58,0.17,7,0.8,Math.PI*0.5,Math.PI*1.5); return g; },
vocab(){ const g=figBuilder(); g.fill=g.poly([[-0.75,0.48],[0,0.32],[0.75,0.48],[0.75,-0.40],[0,-0.56],[-0.75,-0.40]],1);
  g.seg(0,0.32,0,-0.56,0.9);
  g.seg(-0.46,-0.24,-0.28,0.26,1); g.seg(-0.28,0.26,-0.10,-0.24,1); g.seg(-0.38,-0.03,-0.18,-0.03,0.9);
  g.seg(0.10,0.16,0.64,0.22,0.7); g.seg(0.10,-0.10,0.64,-0.04,0.7); return g; },
atlas(){ const g=figBuilder(); g.fill=g.ring(-0.15,0.05,0.55,16,1);
  g.poly([[-0.15,0.80],[0.58,0.05],[-0.15,-0.70],[-0.88,0.05]],0.95); g.poly([[-0.15,0.42],[0.20,0.05],[-0.15,-0.32],[-0.50,0.05]],0.8);
  g.ring(0.64,-0.42,0.13,7,1.1); g.seg(0.64,-0.55,0.64,-0.80,1); return g; },
photos(){ const g=figBuilder(); g.fill=g.poly([[-0.72,-0.42],[-0.72,0.38],[0.72,0.38],[0.72,-0.42]],1);
  g.poly([[-0.25,0.38],[-0.25,0.55],[0.02,0.55],[0.02,0.38]],0.85); g.poly([[0.44,0.38],[0.44,0.50],[0.62,0.50],[0.62,0.38]],0.85);
  g.ring(0,-0.02,0.30,12,1.05); g.ring(0,-0.02,0.17,9,0.9); g.pt(0,-0.02,1.3); g.pt(0.52,0.20,0.9); g.pt(-0.52,0.20,0.8); return g; },
law(){ const g=figBuilder();
  g.seg(-0.8,0.55,0.8,0.55,1); g.seg(0,0.72,0,-0.70,1); g.pt(0,0.86,1.25);
  g.seg(-0.36,-0.70,0.36,-0.70,0.95);
  g.seg(-0.8,0.55,-0.97,0.04,0.9); g.seg(-0.8,0.55,-0.63,0.04,0.9);
  g.poly([[-0.97,0.04],[-0.88,-0.10],[-0.72,-0.10],[-0.63,0.04]],0.95,false);
  g.seg(0.8,0.55,0.97,0.04,0.9); g.seg(0.8,0.55,0.63,0.04,0.9);
  g.poly([[0.97,0.04],[0.88,-0.10],[0.72,-0.10],[0.63,0.04]],0.95,false);
  return g; },
arcade(){ const g=figBuilder(); g.fill=g.poly([[-0.55,-0.62],[0.35,-0.62],[0.22,-0.30],[-0.42,-0.30]],1);
  g.seg(-0.10,-0.30,0.05,0.26,0.95); g.ring(0.08,0.44,0.17,9,1.15);
  g.ring(0.02,-0.44,0.055,6,0.8); g.ring(0.20,-0.46,0.055,6,0.8);
  g.ring(0.68,0.56,0.20,10,1.05); g.ring(0.68,0.56,0.11,7,0.8); return g; },
/* CIV figure — DERIVED from the room's real prerequisite tree (generated by
   universe-civ-2026-12-24/work/gen-figure.cjs from civ-data.js, not a
   hand-drawn motif): the trunk is the longest prerequisite chain in the
   tree (fire-friction -> fire-keep -> pottery -> kiln -> glass ->
   sand-silicon -> single-crystal -> wafer -> transistor -> logic-gate ->
   adder -> alu -> cpu -> os -> program -> computer -> guidance ->
   spaceship -> reentry), one point per node, root at the bottom; the six
   branches are the largest off-trunk subtrees (charcoal 101 descendants,
   copper 61, iron-forge 49, battery 21, brick 15, memory 9), length scaled
   by log(descendant count); the four short strokes at the base are the
   other real roots (water-find, edible, stone-tool, rope). */
civ(){ const g=figBuilder(); const P=[];
  P.push(g.pt(0,-0.8,1));
  P.push(g.pt(0,-0.71,1));
  P.push(g.pt(0,-0.62,1));
  P.push(g.pt(0,-0.53,1));
  P.push(g.pt(0,-0.44,1));
  P.push(g.pt(0,-0.34,1));
  P.push(g.pt(0,-0.25,1));
  P.push(g.pt(0,-0.16,1));
  P.push(g.pt(0,-0.07,1));
  P.push(g.pt(0,0.02,1));
  P.push(g.pt(0,0.11,1));
  P.push(g.pt(0,0.2,1));
  P.push(g.pt(0,0.29,1));
  P.push(g.pt(0,0.38,1));
  P.push(g.pt(0,0.48,1));
  P.push(g.pt(0,0.57,1));
  P.push(g.pt(0,0.66,1));
  P.push(g.pt(0,0.75,1));
  P.push(g.pt(0,0.84,1.3));
  P.push(g.pt(-0.33,-0.61,0.95));
  P.push(g.pt(-0.57,-0.51,1.05));
  P.push(g.pt(0.28,-0.52,0.95));
  P.push(g.pt(0.48,-0.42,1.05));
  P.push(g.pt(-0.32,-0.43,0.95));
  P.push(g.pt(-0.55,-0.33,1.05));
  P.push(g.pt(0.31,-0.43,0.95));
  P.push(g.pt(0.54,-0.33,1.05));
  P.push(g.pt(-0.29,-0.34,0.95));
  P.push(g.pt(-0.49,-0.24,1.05));
  P.push(g.pt(0.26,0.12,0.95));
  P.push(g.pt(0.45,0.22,1.05));
  P.push(g.pt(-0.16,-0.94,0.85));
  P.push(g.pt(0.23,-0.94,0.85));
  P.push(g.pt(-0.3,-0.94,0.85));
  P.push(g.pt(0.37,-0.94,0.85));
  g.ln(P[0],P[1]); g.ln(P[1],P[2]); g.ln(P[2],P[3]); g.ln(P[3],P[4]); g.ln(P[4],P[5]); g.ln(P[5],P[6]); g.ln(P[6],P[7]); g.ln(P[7],P[8]); g.ln(P[8],P[9]); g.ln(P[9],P[10]); g.ln(P[10],P[11]); g.ln(P[11],P[12]); g.ln(P[12],P[13]); g.ln(P[13],P[14]); g.ln(P[14],P[15]); g.ln(P[15],P[16]); g.ln(P[16],P[17]); g.ln(P[17],P[18]); g.ln(P[1],P[19]); g.ln(P[19],P[20]); g.ln(P[2],P[21]); g.ln(P[21],P[22]); g.ln(P[3],P[23]); g.ln(P[23],P[24]); g.ln(P[3],P[25]); g.ln(P[25],P[26]); g.ln(P[4],P[27]); g.ln(P[27],P[28]); g.ln(P[9],P[29]); g.ln(P[29],P[30]); g.ln(P[0],P[31]); g.ln(P[0],P[32]); g.ln(P[0],P[33]); g.ln(P[0],P[34]);
  return g; }
};
function buildFigure(room,C,tx,ty,Rloc,colorHex){
  const def=(FIGURES[room]||FIGURES.sound)(); const grp=new THREE.Group();
  const S=Rloc*1.12, base=new THREE.Color(colorHex);
  const posOf=(p)=>C.clone().addScaledVector(tx,p[0]*S).addScaledVector(ty,p[1]*S).normalize().multiplyScalar(DOME+3);
  const n=def.pts.length, arr=new Float32Array(n*3), col=new Float32Array(n*3), siz=new Float32Array(n);
  def.pts.forEach((p,i)=>{ const v=posOf(p); arr.set([v.x,v.y,v.z],i*3);
    const cc=new THREE.Color('#ffffff').lerp(base,0.45); col.set([cc.r,cc.g,cc.b],i*3); siz[i]=3.4+p[2]*3.6; });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3)); geo.setAttribute('psize',new THREE.BufferAttribute(siz,1));
  grp.add(new THREE.Points(geo,pointsMaterial()));
  const la=new Float32Array(def.edges.length*3*2), lc=new Float32Array(def.edges.length*3*2);
  const lcCol=base.clone().lerp(new THREE.Color('#ffffff'),0.35);
  def.edges.forEach((e,i)=>{ const A=posOf(def.pts[e[0]]),B=posOf(def.pts[e[1]]); la.set([A.x,A.y,A.z,B.x,B.y,B.z],i*6);
    lc.set([lcCol.r,lcCol.g,lcCol.b,lcCol.r,lcCol.g,lcCol.b],i*6); });
  const lgeo=new THREE.BufferGeometry(); lgeo.setAttribute('position',new THREE.BufferAttribute(la,3)); lgeo.setAttribute('color',new THREE.BufferAttribute(lc,3));
  const lines=new THREE.LineSegments(lgeo,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:0.6}));
  grp.add(lines); grp.userData.lines=lines;
  if(def.fill&&def.fill.length>2){ const shape=new THREE.Shape(def.fill.map(i=>new THREE.Vector2(def.pts[i][0]*S,def.pts[i][1]*S)));
    const fm=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color:colorHex,transparent:true,opacity:0.06,side:THREE.DoubleSide,depthWrite:false}));
    const normal=C.clone().normalize(); const m=new THREE.Matrix4().makeBasis(tx,ty,normal);
    fm.quaternion.setFromRotationMatrix(m); fm.position.copy(C).addScaledVector(normal,3);
    grp.add(fm); grp.userData.fill=fm; }
  return grp; }
function applyFigOpacity(){ const v=+($('#rng-op')?$('#rng-op').value:16); const k=clamp(v/25,0.08,1);
  Object.values(roomObjs).forEach(o=>{ if(!o.fig)return; const L=o.fig.userData.lines,F=o.fig.userData.fill;
    if(L)L.material.opacity=0.9*k; if(F)F.material.opacity=0.10*k; }); }
/* ---------- Earth pins (real lat/lng) ---------- */
function loadHeritage(){ if(earthReady||earthLoading)return; earthLoading=true;
  const s=document.createElement('script'); s.src='../art/heritage-data.js';
  s.onload=()=>{ buildPins(); earthReady=true; earthLoading=false; if(focusBody==='earth'&&mode==='sky')showEarth(); };
  s.onerror=()=>{ earthLoading=false; buildPins(); earthReady=true; };
  document.head.appendChild(s); }
function pinMaterial(){ /* screen-clamped pin dots: small and separate at every zoom, never merging into blobs.
   U-5 (re-judged after the country-dots landing, 2026-12-24): pins stay
   screen-clamped Points — an InstancedMesh conversion would break the
   clamp (pins must stay visible far away and separate close up) and the
   generous ray-threshold tap target. Instead each pin is now SHADED as a
   lit sphere (pseudo-normal from the point sprite, one fixed light,
   diffuse + a specular glint), so pins read as small 3D beads on the
   globe while picking, sizes and colours are byte-for-byte the same
   grammar as before. */
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,uniforms:{uPx:{value:600}},
  vertexShader:'attribute float psize; varying vec3 vC; uniform float uPx; void main(){vC=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=clamp(psize*uPx/max(1.0,-mv.z),4.5,13.0); gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec3 vC; void main(){ vec2 q=gl_PointCoord-0.5; float r=length(q)*2.0; if(r>1.0) discard; vec3 n=vec3(q.x*2.0,-q.y*2.0,sqrt(max(0.0,1.0-r*r))); vec3 L=normalize(vec3(-0.45,0.6,0.65)); float dif=0.5+0.5*max(dot(n,L),0.0); vec3 hv=normalize(L+vec3(0.0,0.0,1.0)); float sp=pow(max(dot(n,hv),0.0),10.0)*0.45; float a=smoothstep(1.0,0.7,r); gl_FragColor=vec4(vC*dif+sp,a); }'});
  pointMats.push(m); return m; }
function buildPins(){ if(pinPts)return; pinData=[];
  IDX.cards.filter(c=>c.room==='art'&&typeof c.lat==='number').forEach(c=>pinData.push({kind:'work',genre:'work',card:c,lat:c.lat,lng:c.lng}));
  const H=window.ART_HERITAGE||[];
  H.forEach(h=>pinData.push({kind:'heritage',genre:(h.cat==='N'?'herN':(h.cat==='M'?'herM':'herC')),items:[h],lat:h.lat,lng:h.lon}));
  (window.UNI_EARTH_GENRES||[]).forEach(gp=>pinData.push({kind:'genre',genre:gp.g,ref:gp,lat:gp.lat,lng:gp.lng}));
  const n=pinData.length, arr=new Float32Array(n*3), col=new Float32Array(n*3), siz=new Float32Array(n);
  pinData.forEach((p,i)=>{ p.pos=latLon(p.lat,p.lng,ER*1.02); arr.set([p.pos.x,p.pos.y,p.pos.z],i*3);
    const cc=new THREE.Color((GENRE_BY_ID[p.genre]||{}).color||'#ffffff'); p._col=cc;
    p._siz=p.kind==='work'?0.62:(p.kind==='heritage'?0.48:0.54); if(p.genre==='photo')p._siz=0.6;
    col.set([cc.r,cc.g,cc.b],i*3); siz[i]=p._siz; });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3)); geo.setAttribute('psize',new THREE.BufferAttribute(siz,1));
  pinPts=new THREE.Points(geo,pinMaterial()); pinPts.visible=false; earthSpin.add(pinPts);
  buildGenreLegend(); applyGenreFilter(); }
/* ---------- focus / cards ---------- */
function viewTargetFor(dir){ const d=dir.clone().normalize(); return {yaw:Math.atan2(-d.x,-d.z), pitch:Math.asin(clamp(d.y,-1,1))}; }
function syncLines(){ Object.entries(roomObjs).forEach(([id,o])=>{ o.lines.visible=figOn&&focusRoom===id; }); }
function focusOn(room){ skyInertia=null; tRoll=0; focusRoom=room; focusBody=null; const vt=viewTargetFor(centers[room]);
  const rep=nearestRep(vt.pitch,vt.yaw,pitch,yaw); tPitch=rep[0]; tYaw=rep[1];
  const R=roomObjs[room]?roomObjs[room].R:60; tFov=clamp(2*Math.atan(R*1.18/DOME)*180/Math.PI*1.2,16,72);
  syncLines(); }
function focusBodyOn(body){ skyInertia=null; tRoll=0; focusBody=body; focusRoom=null; syncLines();
  const vt=viewTargetFor(body==='earth'?earthGroup.position:sunMesh.position);
  const rep=nearestRep(vt.pitch,vt.yaw,pitch,yaw); tPitch=rep[0]; tYaw=rep[1]; tFov=body==='earth'?36:30; }
/* Star selection — the MEDICINE 3D-map grammar (user, 2026-12-24): one tap
   selects the star, shows its card AND flies the camera to it. This
   camera sits at the centre of the sky, so the flight centres the star
   and narrows the fov to the page's closest setting until the star is
   right in front of you; the flight runs on the same eased targets as
   every other camera move here. Tapping another star flies to that one.
   Tapping the selected star again keeps its card (the detail lives on
   the card's own links) and the camera stays. Tapping empty sky closes
   the card and clears the selection WITHOUT moving the camera — the
   exact clearSelection behaviour of the MEDICINE map. */
function selectStar(c,room){ if(selStar===c){ showCard(c); return; }
  skyInertia=null; tRoll=0; selStar=c; focusRoom=room; focusBody=null; syncLines();
  const vt=viewTargetFor(c._v); const rep=nearestRep(vt.pitch,vt.yaw,pitch,yaw); tPitch=rep[0]; tYaw=rep[1]; tFov=16;
  showCard(c); }
function goHome(){ skyInertia=null; earthInertia=null; tRoll=0; selStar=null; hidePinPreview(); if(dotMode) setDotMode(false); if(mode==='earth'){ mode='sky'; }
  focusRoom=null; focusBody=null; const rep=nearestRep(HOME.pitch,HOME.yaw,pitch,yaw); tPitch=rep[0]; tYaw=rep[1]; tFov=HOME.fov;
  syncLines(); hideCard(); syncSide(); }
function enterEarth(){ if(mode==='earth')return; earthInertia=null; mode='earth'; loadHeritage(); loadGenreData(); hideCard(); hidePinPreview(); syncSide(); }
/* Deep link to the card itself (2026-12-24, Ryuichi order): the second button
   on the card popup goes to the room with that card's detail already open.
   Each room accepts ?card=<universe card id> (papers uses its existing
   #p=<slug> hash route; heritage pins use ?heritage=<UNESCO id>).
   ARCADE accepts ?game=<view key> at boot (restoreInitialView in its
   shell module): its view keys are all-lowercase, while universe ids
   come from the RULES view ids (chessMpView -> chessMp), so the id is
   lowercased for ARCADE only. Verified live 2026-12-25 (lane C):
   ?game=chess / chessmp / museum open the matching view. */
function deepLinkFor(c){ const r=IDX.rooms.find(x=>x.id===c.room); if(!r) return null;
  if(c.room==='papers') return r.url+'#p='+String(c.id).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  if(c.room==='film') return r.url+'?film='+encodeURIComponent(c.title||'')+(c.year!=null?('&y='+c.year):'');
  if(c.room==='arcade') return r.url+'?game='+encodeURIComponent(String(c.id).toLowerCase());
  return r.url+'?card='+encodeURIComponent(c.id); }
function setCardLink2(url){ const lk2=$('#card-link2'); if(!lk2) return;
  if(url){ lk2.style.display=''; lk2.textContent=T[LANG].openCard; lk2.href=url; lk2.onclick=null; }
  else { lk2.style.display='none'; lk2.href='#'; lk2.onclick=null; } }
let detailLoaded=false, detailLoading=null;
function ensureDetail(cb){
  if(detailLoaded){ cb(); return; }
  if(detailLoading){ detailLoading.then(cb); return; }
  detailLoading=fetch('universe-detail.json').then(r=>r.json()).then(d=>{
    d.forEach((row,i)=>{ const c=IDX.cards[i]; if(!c||!row) return;
      if(row[0]&1) c.year=row[1];
      if(row[0]&2) c.author=row[2];
      if(row[0]&4) c.tags=row[3]; });
    detailLoaded=true; cb();
  }).catch(()=>{ detailLoaded=true; cb(); });
}
function showCard(c){ ensureDetail(()=>showCardNow(c)); }
function showCardNow(c){ const r=IDX.rooms.find(x=>x.id===c.room); $('#card').style.display='block';
  $('#card-room').textContent=roomName(r)+' — '+(c.id);
  $('#card-title').textContent=(LANG==='ja'?c.title:c.titleEn)||c.title||c.id;
  $('#card-meta').innerHTML=[c.year!=null?(T[LANG].metaYear+c.year):'',c.author?(T[LANG].metaAuthor+c.author):'',(c.tags&&c.tags.length)?(T[LANG].metaTags+c.tags.join(' · ')):'',c.num?(T[LANG].metaFigure+c.num.kind+' = '+c.num.value):''].filter(Boolean).join('<br>');
  const lk=$('#card-link'); lk.textContent=T[LANG].open; lk.href=r.url; lk.onclick=null; setCardLink2(deepLinkFor(c)); }
function showSun(){ selStar=null; focusBodyOn('sun'); $('#card').style.display='block'; $('#card-room').textContent='STUDIO'; $('#card-title').textContent=T[LANG].sun;
  $('#card-meta').textContent=T[LANG].sunMeta;
  const lk=$('#card-link'); lk.textContent=T[LANG].open; lk.href='https://christopher-studio.github.io/'; lk.onclick=null; setCardLink2(null); }
function earthPinCount(){ const works=IDX.cards.filter(c=>c.room==='art'&&typeof c.lat==='number').length; const her=(window.ART_HERITAGE||[]).length; const gen=(window.UNI_EARTH_GENRES||[]).length; return {works,her,gen,total:works+her+gen}; }
function showEarth(){ selStar=null; focusBodyOn('earth'); loadHeritage(); const pc=earthPinCount();
  $('#card').style.display='block'; $('#card-room').textContent='STUDIO'; $('#card-title').textContent=T[LANG].earth;
  $('#card-meta').innerHTML=T[LANG].pins+': '+pc.total+'<br>'+T[LANG].earthMeta+'<br>'+T[LANG].earthAgain;
  const lk=$('#card-link'); lk.textContent=T[LANG].enter; lk.href='#'; lk.onclick=e=>{ e.preventDefault(); enterEarth(); }; setCardLink2(null); }
function showPin(p){ selStar=null; hidePinPreview(); const art=IDX.rooms.find(x=>x.id==='art'); $('#card').style.display='block';
  const lk=$('#card-link'); lk.textContent=T[LANG].open; lk.href=art.url; lk.onclick=null;
  if(p.kind==='work'){ const c=p.card; $('#card-room').textContent=roomName(art)+' — '+T[LANG].placeWork;
    $('#card-title').textContent=(LANG==='ja'?c.title:c.titleEn)||c.title;
    $('#card-meta').innerHTML=T[LANG].workReason.replace('{t}',(LANG==='ja'?c.title:c.titleEn)||c.title)+'<br>'+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2)); setCardLink2(art.url+'?card='+encodeURIComponent(c.id)); return; }
  if(p.kind==='genre'){ const gp=p.ref, g=GENRE_BY_ID[p.genre]||{};
    $('#card-room').textContent=genreName(g)||'';
    $('#card-title').textContent=(LANG==='ja'?gp.name.ja:gp.name.en)||gp.name.en;
    let meta=((LANG==='ja'?gp.note.ja:gp.note.en)||'')+'<br>'+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2));
    if(gp.items&&gp.items.length) meta+='<br>'+gp.items.map(it=>((LANG==='ja'?it.name.ja:it.name.en)||'')).join(' · ');
    $('#card-meta').innerHTML=meta;
    lk.textContent=T[LANG].open; lk.href=gp.url; lk.onclick=null; setCardLink2(null); return; }
  const h=p.items[0]; const catName=h.cat==='N'?T[LANG].catN:(h.cat==='M'?T[LANG].catM:T[LANG].catC);
  if(p.kind==='heritage'){ $('#card-room').textContent='UNESCO '+T[LANG].wh;
    $('#card-title').textContent=h.name.en;
    $('#card-meta').innerHTML=T[LANG].herReason.replace('{t}',h.name.en).replace('{country}',h.country).replace('{y}',h.year).replace('{cat}',catName)+'<br>'+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2)); setCardLink2(art.url+'?heritage='+encodeURIComponent(h.id)); return; }
  $('#card-room').textContent='UNESCO '+T[LANG].wh;
  $('#card-title').textContent=T[LANG].clusterTitle.replace('{n}',p.items.length);
  $('#card-meta').innerHTML=T[LANG].cluReason.replace('{n}',p.items.length).replace('{t}',h.name.en).replace('{country}',h.country)+'<br>'+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2)); setCardLink2(null); }
function hideCard(){ $('#card').style.display='none'; }
/* ---------- close-view pin preview + name labels (far = clean, near = information) ---------- */
function pinWorldPos(p){ return p.pos.clone().applyQuaternion(earthSpin.quaternion).add(earthGroup.position); }
function pinTitle(p){ if(p.kind==='work'){ const c=p.card; return (LANG==='ja'?c.title:c.titleEn)||c.title; }
  if(p.kind==='genre'){ return (LANG==='ja'?p.ref.name.ja:p.ref.name.en)||p.ref.name.en; } return p.items[0].name.en; }
function showPinPreview(p){ previewPin=p; hideCard();
  $('#pin-preview .pp-title').textContent=pinTitle(p);
  if(p.kind==='work'){ $('#pin-preview .pp-meta').textContent=T[LANG].placeWork+' · '+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2)); }
  else if(p.kind==='genre'){ const g=GENRE_BY_ID[p.genre]||{}; $('#pin-preview .pp-meta').textContent=(genreName(g)||'')+' · '+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2)); }
  else { const h=p.items[0]; const catName=h.cat==='N'?T[LANG].catN:(h.cat==='M'?T[LANG].catM:T[LANG].catC);
    $('#pin-preview .pp-meta').textContent=h.country+' · '+h.year+' · '+catName+' · '+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2)); }
  $('#pin-preview .pp-hint').textContent=T[LANG].pvOpen;
  $('#pin-preview').style.display='block'; positionPreview(); }
function hidePinPreview(){ previewPin=null; const el=$('#pin-preview'); if(el)el.style.display='none'; }
function positionPreview(){ if(!previewPin)return; const el=$('#pin-preview'); if(!el||el.style.display==='none')return;
  const wp=pinWorldPos(previewPin); const facing=wp.clone().sub(earthGroup.position).normalize().dot(camera.position.clone().sub(earthGroup.position).normalize());
  if(facing<0.12){ el.style.display='none'; return; } el.style.display='block';
  const v=wp.project(camera); if(v.z>1){ el.style.display='none'; return; }
  el.style.left=clamp((v.x*0.5+0.5)*innerWidth,110,innerWidth-110)+'px';
  el.style.top=clamp((-v.y*0.5+0.5)*innerHeight,120,innerHeight-30)+'px'; }
function updatePinLabels(){ if(!pinLbls){ pinLbls=[]; for(let i=0;i<6;i++){ const d=document.createElement('div'); d.className='pin-lbl'; $('#labels').appendChild(d); pinLbls.push(d); } }
  if(transT<0.5||earthDist>=CLOSE_DIST||!pinData.length||dotMode){ pinLbls.forEach(el=>el.style.display='none'); return; }
  const ec=earthGroup.position;
  const cl=camera.position.clone().sub(ec).normalize().applyQuaternion(earthSpin.quaternion.clone().invert());
  const R=ER*1.02, cosT=Math.cos(0.26)*R; const cand=[];
  for(const p of pinData){ if(p===previewPin)continue; if(genreFilter&&p.genre!==genreFilter)continue; const d=p.pos.x*cl.x+p.pos.y*cl.y+p.pos.z*cl.z; if(d>cosT)cand.push([d,p]); }
  cand.sort((a,b)=>b[0]-a[0]);
  const placed=[]; let slot=0;
  for(const [,p] of cand){ if(slot>=pinLbls.length)break;
    const v=pinWorldPos(p).project(camera); if(v.z>1)continue;
    const x=(v.x*0.5+0.5)*innerWidth, y=(-v.y*0.5+0.5)*innerHeight;
    if(placed.some(q=>Math.abs(q[0]-x)<84&&Math.abs(q[1]-y)<19))continue; /* labels never overlap each other */
    placed.push([x,y]); const el=pinLbls[slot++]; el.textContent=pinTitle(p); el.style.display='block'; el.style.left=x+'px'; el.style.top=y+'px'; }
  for(let i=slot;i<pinLbls.length;i++)pinLbls[i].style.display='none'; }
/* ---------- input: unified pointer events, smooth focal pinch ---------- */
function bindInput(){ const el=renderer.domElement; const pointers=new Map();
  let moved=0, downAt=0, pinchD=0;
  let downX=0, downY=0, maxDisp=0, pinched=false, lastMoveT=0;
  const skyTrack={v:new THREE.Vector3()}, earthTrack={v:new THREE.Vector3()};
  const centroid=()=>{ const a=[...pointers.values()]; return {x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2}; };
  const dist2=()=>{ const a=[...pointers.values()]; return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y); };
  function rayDir(yw,pt,fv,nx,ny){ const t=Math.tan(fv*Math.PI/360);
    const v=new THREE.Vector3(nx*t*camera.aspect,ny*t,-1).normalize();
    return v.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(pt,yw,0,'YXZ'))); }
  function angDiff(a,b){ let d=a-b; while(d>Math.PI)d-=2*Math.PI; while(d<-Math.PI)d+=2*Math.PI; return d; }
  function pinchFocal(cx,cy,oldFov,newFov){ /* keep the world point under the pinch centre fixed:
    capture its direction under the old fov, then iterate yaw/pitch until the
    same screen point under the new fov points along the same direction */
    if(roll){ /* the solver below works in the un-rolled frame; the ray
      through a screen point under the rolled camera equals the
      un-rolled ray through that point rotated by +roll about the
      screen centre. The rotation is rigid in PIXEL space (the tangent
      plane is isotropic in pixels), not in NDC — the aspect ratio
      would distort it — so rotate the focal point in pixels */
      const px0=cx-innerWidth/2, py0=cy-innerHeight/2, csr=Math.cos(roll), snr=Math.sin(roll);
      cx=innerWidth/2+px0*csr+py0*snr; cy=innerHeight/2-px0*snr+py0*csr; }
    const nx=(cx/innerWidth)*2-1, ny=1-(cy/innerHeight)*2;
    /* solve in the canonical representation (the asin solver assumes
       |pitch| <= PI/2), then hand the result back in whichever
       representation is nearest the live orientation, so a pinch past a
       pole never snaps the view (user, 2026-12-24) */
    const cr=canonicalRep(tPitch,tYaw); let py=cr[1], pp=cr[0];
    const D=rayDir(py,pp,oldFov,nx,ny);
    const azT=Math.atan2(-D.x,-D.z), elT=Math.asin(clamp(D.y,-1,1));
    for(let i=0;i<5;i++){ const D2=rayDir(py,pp,newFov,nx,ny);
      py+=angDiff(azT,Math.atan2(-D2.x,-D2.z));
      pp+=elT-Math.asin(clamp(D2.y,-1,1)); }
    const rep=nearestRep(pp,py,pitch,yaw); tPitch=rep[0]; tYaw=rep[1]; }
  el.addEventListener('pointerdown',e=>{ hidePinPreview(); spinTarget=null; skyInertia=null; earthInertia=null; try{ el.setPointerCapture(e.pointerId); }catch(_){/* synthetic events */} pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===1){ moved=0; downAt=performance.now(); downX=e.clientX; downY=e.clientY; maxDisp=0; pinched=false; lastMoveT=performance.now(); skyTrack.v.set(0,0,0); earthTrack.v.set(0,0,0); }
    if(pointers.size===2){ pinchD=dist2(); moved=99; pinched=true; } });
  el.addEventListener('pointermove',e=>{ if(!pointers.has(e.pointerId))return; const prev=pointers.get(e.pointerId);
    const dx=e.clientX-prev.x, dy=e.clientY-prev.y;
    const now=performance.now(), dtEv=Math.max(1,now-lastMoveT); lastMoveT=now;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===1){ moved+=Math.abs(dx)+Math.abs(dy);
      maxDisp=Math.max(maxDisp,Math.hypot(e.clientX-downX,e.clientY-downY));
      if(transT>0.5){ const q=earthDragQuat(dx,dy); earthSpin.quaternion.premultiply(q).normalize(); trackVel(earthTrack,q,dtEv); }
      else if(transT<0.05){ const k=2*Math.tan(fov*Math.PI/360)/innerHeight; /* grab gain: the point under the finger tracks the finger */
        const dq=new THREE.Quaternion().setFromEuler(new THREE.Euler(dy*k,dx*k,0,'YXZ'));
        applySkyDelta(dq); trackVel(skyTrack,dq,dtEv); } }
    else if(pointers.size===2){ const d=dist2(), c=centroid();
      /* two-finger translation pans with the same grab mapping (the ART
        globe's centroid orbit): moving both fingers together drags the
        world, instead of only their spread counting as zoom */
      const other=[...pointers.entries()].find(([id])=>id!==e.pointerId);
      if(other){ const da=angDiff(Math.atan2(-(other[1].y-e.clientY),other[1].x-e.clientX),
          Math.atan2(-(other[1].y-prev.y),other[1].x-prev.x));
        if(d>10&&da)tRoll=roll=roll-da; /* twist: the angle the finger pair
          just turned by (screen-plane, CCW positive). The camera rolls
          by -da about its view axis, which makes the WORLD appear to
          turn by +da on screen — the grabbed sky / globe follows the
          fingers, up to a full half-turn and beyond (verified by
          projection in the measurement harness). Translation (centroid
          pan), spread (pinch zoom) and angle (twist) are the three
          orthogonal parts of the same two-finger motion, so they never
          fight. No inertia on twist: stop the fingers, stop the roll. */
        const pcx=(prev.x+other[1].x)/2, pcy=(prev.y+other[1].y)/2, cdx=c.x-pcx, cdy=c.y-pcy;
        if(transT>0.5){ earthSpin.quaternion.premultiply(earthDragQuat(cdx,cdy)).normalize(); }
        else if(transT<0.05){ const k=2*Math.tan(fov*Math.PI/360)/innerHeight;
          applySkyDelta(new THREE.Quaternion().setFromEuler(new THREE.Euler(cdy*k,cdx*k,0,'YXZ'))); } }
      if(pinchD>0&&d>0){ if(transT>0.5){ tEarthDist=clamp(tEarthDist*pinchD/d,EARTH_MIN,EARTH_MAX); }
        else { const nf=clamp(tFov*pinchD/d,16,78); pinchFocal(c.x,c.y,tFov,nf); tFov=nf; } }
      pinchD=d; } });
  const up=e=>{ if(!pointers.has(e.pointerId))return; pointers.delete(e.pointerId);
    if(pointers.size<2)pinchD=0;
    if(pointers.size===0){ /* keep accumulated angles bounded: shift the live
      and target angles by the same whole turns (orientations and the gap
      between them are unchanged) */
      const sp=Math.round(tPitch/(2*Math.PI))*2*Math.PI; pitch-=sp; tPitch-=sp;
      const sy=Math.round(tYaw/(2*Math.PI))*2*Math.PI; yaw-=sy; tYaw-=sy;
      const sr=Math.round(tRoll/(2*Math.PI))*2*Math.PI; roll-=sr; tRoll-=sr;
      if(!pinched){ /* a tap is a displacement test — how far the finger
        strayed from where it landed — not an accumulation of jitter, and
        has no time cap. A drag instead hands its smoothed velocity to
        the inertia glide (the ART globe starts it above 0.00002 rad/ms);
        the two never fire together, so a selection flight is never
        fought by a leftover glide. */
        if(maxDisp<10) pick(e.clientX,e.clientY);
        else if(transT>0.5){ if(earthTrack.v.length()>0.00002) earthInertia={v:earthTrack.v.clone()}; }
        else if(transT<0.05){ if(skyTrack.v.length()>0.00002) skyInertia={v:skyTrack.v.clone()}; } } } };
  el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{ e.preventDefault();
    if(transT>0.5){ tEarthDist=clamp(tEarthDist*Math.exp(e.deltaY*0.0012),EARTH_MIN,EARTH_MAX); return; }
    const nf=clamp(tFov*Math.exp(e.deltaY*0.0012),16,78); pinchFocal(e.clientX,e.clientY,tFov,nf); tFov=nf; },{passive:false});
  el.addEventListener('dblclick',()=>goHome());
}
function pick(cx,cy){ const pointer=new THREE.Vector2((cx/innerWidth)*2-1,-(cy/innerHeight)*2+1);
  ray=new THREE.Raycaster(); ray.setFromCamera(pointer,camera);
  if(transT>0.5){ if(dotMode){ pickCountry(cx,cy); return; }
    if(pinPts&&pinPts.visible){ ray.params.Points.threshold=clamp((earthDist-ER)*0.06,0.25,2.4); const ph=ray.intersectObject(pinPts,false);
      let p=null; if(ph.length){ for(const hit of ph){ if(hit.index==null)continue; const cand=pinData[hit.index]; if(!genreFilter||cand.genre===genreFilter){ p=cand; break; } } }
      if(p){ if(earthDist<CLOSE_DIST) showPinPreview(p); else { hidePinPreview(); showPin(p); } return; } }
    hidePinPreview(); hideCard(); return; }
  const hits=ray.intersectObjects([sunMesh,earthMesh],false);
  if(hits.length){ if(hits[0].object===sunMesh){ showSun(); return; }
    if(focusBody==='earth'){ enterEarth(); } else { showEarth(); } return; }
  /* card stars: screen-space picking, the MEDICINE 3D-map grammar —
     the nearest star within 30 CSS px of the tap wins, so tapping a
     glowing dot (or just beside it) always selects it on a real
     device; the hit area is deliberately wider than the dot looks.
     Tapping empty sky closes the card. */
  let bestC=null, bestRoom=null, bestD=30;
  Object.entries(roomObjs).forEach(([id,o])=>{ (o.cards||[]).forEach(c=>{ const v=c._v.clone().project(camera); if(v.z>1)return;
    const dx=(v.x*0.5+0.5)*innerWidth-cx, dy=(-v.y*0.5+0.5)*innerHeight-cy, d=Math.hypot(dx,dy);
    if(d<bestD){ bestD=d; bestC=c; bestRoom=id; } }); });
  if(bestC){ selectStar(bestC,bestRoom); return; }
  selStar=null; hideCard(); }
/* ---------- country dots mode (Natural Earth borders) ----------
   The land is a field of ~58k dots (Fibonacci sphere samples, each assigned
   to a country by point-in-polygon over Natural Earth 110m borders, baked
   into country-data.js). Borders stay readable (2026-12-27): dots sitting
   on a border (country-data.js bmask — a probe sample lands in a different
   country) are not drawn, so every border is carved as a seam through the
   dot field, and every country's real outline is stroked once into the
   fill canvas under the dots (dotFill.userData.base). Selecting a country:
   every other dot dims hard, the country's dots grow and glow orange, a
   thin fill + outline of the country's real shape is drawn over the base
   borders (equirect canvas texture), and the country name rides on a
   leader-line label. Tapping the dotted globe identifies the country
   under the finger (nearest-dot reverse lookup). */
const DOT_LANGS=['ja','en','ko','es','fr','zh','zht','pt','de','it'];
function CLANG(){ if(DOT_LANGS.includes(REQ_LANG))return REQ_LANG; return DOT_LANGS.includes(LANG)?LANG:'en'; }
let dotMode=false, dotData=null, dotLoading=false, dotPts=null, dotFill=null, dotDark=null, dotSel=-1, dotPos=null, dotCty=null, spinTarget=null, cpOpenCont=null;
const DOT_HI=new THREE.Color('#ff9e2c'), DOT_BASE=new THREE.Color('#cfe0f4'), DOT_DIM=new THREE.Color('#252e47');
function fibPoint(i,n){ const y=1-(i/(n-1))*2; const r=Math.sqrt(Math.max(0,1-y*y)); const th=i*2.399963229728653; return [Math.cos(th)*r,y,Math.sin(th)*r]; }
function b64ToU8(s){ const bin=atob(s); const a=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i); return a; }
function loadCountryData(cb){ if(dotData){ cb&&cb(); return; } if(dotLoading)return; dotLoading=true;
  const s=document.createElement('script'); s.src='country-data.js';
  s.onload=()=>{ dotData=window.UNI_COUNTRY_DATA; dotLoading=false; buildDots(); buildCountryPanel(); cb&&cb(); };
  s.onerror=()=>{ dotLoading=false; };
  document.head.appendChild(s); }
function dotMaterial(){ const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,uniforms:{uPx:{value:600}},
  vertexShader:'attribute float psize; varying vec3 vC; uniform float uPx; void main(){vC=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=clamp(psize*uPx/max(1.0,-mv.z),2.0,11.0); gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec3 vC; void main(){ vec2 d=gl_PointCoord-0.5; float a=smoothstep(0.5,0.08,length(d)); gl_FragColor=vec4(vC,a); }'});
  pointMats.push(m); return m; }
function buildDots(){ if(dotPts||!dotData)return; const D=dotData;
  const mask=b64ToU8(D.mask), idx=b64ToU8(D.idx), n=D.meta.n, land=D.meta.land;
  const bmask=D.bmask?b64ToU8(D.bmask):null; /* border dots are omitted: the seam IS the border */
  const isB=k=>!!(bmask&&(bmask[k>>3]&(1<<(k&7))));
  let drawn=0; for(let k=0;k<land;k++) if(!isB(k)) drawn++;
  const arr=new Float32Array(drawn*3), col=new Float32Array(drawn*3), siz=new Float32Array(drawn);
  dotPos=new Float32Array(drawn*3); dotCty=new Uint16Array(drawn);
  let k=0, j=0;
  for(let i=0;i<n;i++){ if(!(mask[i>>3]&(1<<(i&7))))continue; if(isB(k)){ k++; continue; } const p=fibPoint(i,n), R=ER*1.03;
    arr[j*3]=p[0]*R; arr[j*3+1]=p[1]*R; arr[j*3+2]=p[2]*R;
    dotPos[j*3]=p[0]; dotPos[j*3+1]=p[1]; dotPos[j*3+2]=p[2];
    dotCty[j]=idx[k]; col[j*3]=DOT_BASE.r; col[j*3+1]=DOT_BASE.g; col[j*3+2]=DOT_BASE.b; siz[j]=0.5; j++; k++; }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3)); geo.setAttribute('psize',new THREE.BufferAttribute(siz,1));
  dotPts=new THREE.Points(geo,dotMaterial()); dotPts.visible=dotMode; dotPts.renderOrder=3; earthSpin.add(dotPts);
  dotDark=new THREE.Mesh(new THREE.SphereGeometry(ER*1.002,64,48),new THREE.MeshBasicMaterial({color:0x05080f}));
  dotDark.visible=dotMode; earthSpin.add(dotDark);
  const cv=document.createElement('canvas'); cv.width=4096; cv.height=2048;
  const tex=new THREE.CanvasTexture(cv);
  dotFill=new THREE.Mesh(new THREE.SphereGeometry(ER*1.012,64,48),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
  dotFill.visible=dotMode; dotFill.renderOrder=2; earthSpin.add(dotFill); dotFill.userData.cv=cv; dotFill.userData.tex=tex;
  /* base border layer: every country's real outline stroked ONCE into an
     offscreen canvas (same equirect mapping as the selection fill).
     drawCountryFill composites it under the selection, so borders are
     visible with nothing selected and selection redraws stay cheap. */
  const bcv=document.createElement('canvas'); bcv.width=4096; bcv.height=2048;
  const bg=bcv.getContext('2d'), BW=bcv.width, BH=bcv.height;
  const BX=lon=>(lon+180)/360*BW, BY=lat=>(90-lat)/180*BH;
  bg.strokeStyle='rgba(8,13,26,0.92)'; bg.lineWidth=2.5; bg.lineJoin='round';
  for(const c of D.countries){ const build=()=>{ bg.beginPath();
      for(const poly of c.poly){ for(const ring of poly){ let prev=null;
        for(let i=0;i<ring.length;i+=2){ let x=ring[i]; const y=ring[i+1];
          if(prev!==null){ while(x-prev>180)x-=360; while(x-prev<-180)x+=360; } prev=x;
          if(i===0)bg.moveTo(BX(x),BY(y)); else bg.lineTo(BX(x),BY(y)); }
        bg.closePath(); } } };
    for(const off of [-BW,0,BW]){ bg.save(); bg.translate(off,0); build(); bg.stroke(); bg.restore(); } }
  dotFill.userData.base=bcv;
  drawCountryFill(); }
function drawCountryFill(){ if(!dotFill||!dotData)return; const cv=dotFill.userData.cv, g=cv.getContext('2d'), W=cv.width, H=cv.height;
  g.clearRect(0,0,W,H);
  if(dotFill.userData.base) g.drawImage(dotFill.userData.base,0,0); /* all borders, under the selection */
  if(dotSel>=0){ const c=dotData.countries[dotSel];
    const X=lon=>(lon+180)/360*W, Y=lat=>(90-lat)/180*H;
    const build=()=>{ g.beginPath();
      for(const poly of c.poly){ for(const ring of poly){ let prev=null;
        for(let i=0;i<ring.length;i+=2){ let x=ring[i]; const y=ring[i+1];
          if(prev!==null){ while(x-prev>180)x-=360; while(x-prev<-180)x+=360; } prev=x;
          if(i===0)g.moveTo(X(x),Y(y)); else g.lineTo(X(x),Y(y)); }
        g.closePath(); } } };
    g.fillStyle='rgba(255,158,44,0.30)';
    for(const off of [-W,0,W]){ g.save(); g.translate(off,0); build(); g.fill('evenodd'); g.restore(); }
    g.strokeStyle='#ffb84d'; g.lineWidth=3; g.lineJoin='round';
    for(const off of [-W,0,W]){ g.save(); g.translate(off,0); build(); g.stroke(); g.restore(); } }
  dotFill.userData.tex.needsUpdate=true; }
function glideToCountry(ci){ const c=dotData.countries[ci]; if(!c)return;
  tRoll=0; /* land upright: the twist eases back to 0 while the globe spins */
  const a=latLon(c.ly,c.lx,1).normalize().applyQuaternion(earthSpin.quaternion); /* anchor dir as currently rotated */
  const ec=earthGroup.position; const vd=ec.clone().normalize().negate(); vd.y+=0.32; vd.normalize();
  const q=new THREE.Quaternion().setFromUnitVectors(a,vd);
  spinTarget=q.multiply(earthSpin.quaternion.clone()); }
function selectCountry(ci,fromTap){ dotSel=ci;
  if(dotPts&&dotCty){ const colA=dotPts.geometry.attributes.color, sizA=dotPts.geometry.attributes.psize;
    for(let k=0;k<dotCty.length;k++){ const mine=dotCty[k]===ci;
      const cc=ci<0?DOT_BASE:(mine?DOT_HI:DOT_DIM);
      colA.setXYZ(k,cc.r,cc.g,cc.b); sizA.setX(k,ci<0?0.5:(mine?1.35:0.4)); }
    colA.needsUpdate=true; sizA.needsUpdate=true; }
  drawCountryFill();
  document.querySelectorAll('.cp-row').forEach(r=>r.classList.toggle('sel',+r.dataset.ci===ci));
  if(ci>=0&&dotData&&dotData.countries[ci]){ cpOpenCont=dotData.countries[ci].cont; applyCpOpen(); }
  if(ci>=0&&dotData){ $('#country-label').textContent=dotData.countries[ci].names[CLANG()];
    if(!fromTap) glideToCountry(ci); }
  if(ci<0){ $('#country-label').style.display='none'; $('#leader-svg').style.display='none'; } }
function setDotMode(on){ if(on&&mode!=='earth'){ focusBodyOn('earth'); enterEarth(); }
  if(on===dotMode){ if(on)$('#country-panel').classList.add('open'); return; }
  dotMode=on; $('#app').classList.toggle('dotmode',on); $('#btn-dots').classList.toggle('on',on);
  $('#country-panel').classList.toggle('open',on);
  if(on){ hideCard(); hidePinPreview();
    const show=()=>{ if(dotPts)dotPts.visible=true; if(dotDark)dotDark.visible=true; if(dotFill)dotFill.visible=true; };
    if(dotData){ buildDots(); buildCountryPanel(); show(); } else loadCountryData(show);
    applyDotLang(); }
  else { if(dotPts)dotPts.visible=false; if(dotDark)dotDark.visible=false; if(dotFill)dotFill.visible=false;
    spinTarget=null; if(dotData)selectCountry(-1); else { dotSel=-1; $('#country-label').style.display='none'; $('#leader-svg').style.display='none'; } } }
function pickCountry(cx,cy){ if(!dotPts||!dotCty)return;
  const pointer=new THREE.Vector2((cx/innerWidth)*2-1,-(cy/innerHeight)*2+1);
  ray=new THREE.Raycaster(); ray.setFromCamera(pointer,camera);
  const hits=ray.intersectObject(earthMesh,false);
  if(!hits.length){ selectCountry(-1); return; }
  const dir=earthSpin.worldToLocal(hits[0].point.clone()).normalize();
  let best=-1, bd=0.99966; /* cos(1.5 deg): nearest dot within reach */
  for(let k=0;k<dotCty.length;k++){ const d=dir.x*dotPos[k*3]+dir.y*dotPos[k*3+1]+dir.z*dotPos[k*3+2]; if(d>bd){ bd=d; best=k; } }
  if(best>=0) selectCountry(dotCty[best],true); else selectCountry(-1); }
function buildCountryPanel(){ const list=$('#cp-list'); if(!list||!dotData)return; list.innerHTML='';
  const cl=CLANG();
  if(dotSel>=0&&dotData.countries[dotSel]) cpOpenCont=dotData.countries[dotSel].cont;
  dotData.contOrder.forEach(cc=>{ const cs=dotData.countries.map((c,i)=>[c,i]).filter(([c])=>c.cont===cc);
    if(!cs.length)return;
    cs.sort((a,b)=>a[0].names[cl].localeCompare(b[0].names[cl],cl));
    const gEl=document.createElement('div'); gEl.className='cp-group'; gEl.dataset.cont=cc;
    const h=document.createElement('h4'); h.className='cp-gh'; h.setAttribute('role','button'); h.tabIndex=0;
    const hn=document.createElement('span'); hn.textContent=dotData.contNames[cc][cl]; h.appendChild(hn);
    const ch=document.createElement('span'); ch.className='cp-chev'; ch.textContent='\u25B8'; h.appendChild(ch);
    const toggle=()=>{ cpOpenCont=(cpOpenCont===cc)?null:cc; applyCpOpen(); };
    h.onclick=toggle;
    h.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggle(); } };
    gEl.appendChild(h);
    const rows=document.createElement('div'); rows.className='cp-rows';
    cs.forEach(([c,i])=>{ const b=document.createElement('button'); b.className='cp-row'; b.dataset.ci=i;
      const nm=document.createElement('span'); nm.textContent=c.names[cl]; b.appendChild(nm);
      if(c.dots){ const cnt=document.createElement('span'); cnt.className='cnt'; cnt.textContent=c.dots; b.appendChild(cnt); }
      b.onclick=()=>selectCountry(i); rows.appendChild(b); });
    gEl.appendChild(rows);
    list.appendChild(gEl); });
  applyCpOpen();
  if(dotSel>=0)document.querySelectorAll('.cp-row').forEach(r=>r.classList.toggle('sel',+r.dataset.ci===dotSel)); }
function applyCpOpen(){ const se=$('#cp-search'); if(se&&(se.value||'').trim())return; /* while searching, filterCountries owns visibility */
  document.querySelectorAll('.cp-group').forEach(gEl=>{ const open=gEl.dataset.cont===cpOpenCont;
    gEl.classList.toggle('open',open);
    const rows=gEl.querySelector('.cp-rows'); if(rows)rows.style.display=open?'':'none'; }); }
function filterCountries(q){ if(!dotData)return; q=(q||'').trim().toLowerCase();
  let totalHit=false;
  document.querySelectorAll('.cp-group').forEach(gEl=>{ let any=false;
    gEl.querySelectorAll('.cp-row').forEach(r=>{ const c=dotData.countries[+r.dataset.ci];
      const hit=!q||Object.values(c.names).some(nm=>nm&&nm.toLowerCase().includes(q))||c.a3.toLowerCase()===q;
      r.style.display=hit?'':'none'; if(hit)any=true; });
    if(any)totalHit=true;
    gEl.style.display=any?'':'none';
    const open=q?any:(gEl.dataset.cont===cpOpenCont);
    gEl.classList.toggle('open',open);
    const rows=gEl.querySelector('.cp-rows'); if(rows)rows.style.display=open?'':'none'; });
  const emp=$('#cp-empty'); if(emp){ emp.textContent=(T[LANG]||T.ja).cpEmpty||''; emp.style.display=(q&&!totalHit)?'':'none'; } }
function applyDotLang(){ const t=T[LANG]||T.ja; $('#btn-dots').textContent=t.dots; $('#cp-title').textContent=t.cpTitle; $('#cp-search').placeholder=t.cpSearch;
  if(dotData){ buildCountryPanel(); if(dotSel>=0)$('#country-label').textContent=dotData.countries[dotSel].names[CLANG()]; } }
function updateCountryLabel(){ const lbl=$('#country-label'), svg=$('#leader-svg');
  if(!dotMode||dotSel<0||!dotData||!earthGroup){ lbl.style.display='none'; svg.style.display='none'; return; }
  const c=dotData.countries[dotSel];
  const anchor=latLon(c.ly,c.lx,ER*1.03).applyQuaternion(earthSpin.quaternion).add(earthGroup.position);
  const toCam=camera.position.clone().sub(earthGroup.position).normalize();
  const aDir=anchor.clone().sub(earthGroup.position).normalize();
  if(aDir.dot(toCam)<0.10){ lbl.style.display='none'; svg.style.display='none'; return; }
  const v=anchor.clone().project(camera);
  if(v.z>1){ lbl.style.display='none'; svg.style.display='none'; return; }
  const sx=(v.x*0.5+0.5)*innerWidth, sy=(-v.y*0.5+0.5)*innerHeight;
  const lx=clamp(sx,86,innerWidth-86), ly=clamp(sy-88,104,innerHeight-70);
  lbl.style.display='block'; lbl.style.left=lx+'px'; lbl.style.top=ly+'px';
  svg.style.display='block';
  const line=$('#leader-line'), dot=$('#leader-dot');
  line.setAttribute('x1',sx); line.setAttribute('y1',sy); line.setAttribute('x2',lx); line.setAttribute('y2',ly+14);
  dot.setAttribute('cx',sx); dot.setAttribute('cy',sy); }
let lastT=performance.now();
function animate(){ requestAnimationFrame(animate); const now=performance.now(); const dt=Math.min(0.05,(now-lastT)/1000); lastT=now;
  const target=mode==='earth'?1:0; const step=dt*0.9;
  transT+=clamp(target-transT,-step,step); const e=transT*transT*(3-2*transT);
  /* inertia glides (flick carry): the captured velocity keeps applying,
    decaying with the ART globe's tau = 170ms, until it is spent */
  if(skyInertia&&transT<0.05){ const w=skyInertia.v, sp=w.length(), dtMs=dt*1000;
    if(sp>0.000015&&sp*dtMs>0.00004){ applySkyDelta(new THREE.Quaternion().setFromAxisAngle(w.clone().normalize(),sp*dtMs)); w.multiplyScalar(Math.exp(-dtMs/170)); }
    else skyInertia=null; }
  if(earthInertia&&transT>0.5){ const w=earthInertia.v, sp=w.length(), dtMs=dt*1000;
    if(sp>0.000015&&sp*dtMs>0.00004){ earthSpin.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(w.clone().normalize(),sp*dtMs)).normalize(); w.multiplyScalar(Math.exp(-dtMs/170)); }
    else earthInertia=null; }
  /* every chase below is time-based (dampF): the raw per-frame factors
    made a 120Hz screen run every flight twice as fast as a 60Hz one */
  yaw+=(tYaw-yaw)*dampF(0.16,dt); pitch+=(tPitch-pitch)*dampF(0.16,dt); fov+=(tFov-fov)*dampF(0.30,dt); earthDist+=(tEarthDist-earthDist)*dampF(0.22,dt);
  if(Math.abs(tYaw-yaw)<0.0004&&Math.abs(tPitch-pitch)<0.0004){ yaw=tYaw; pitch=tPitch; } /* snap: no asymptotic micro-tail */
  if(Math.abs(tFov-fov)<0.02)fov=tFov;
  if(Math.abs(tEarthDist-earthDist)<0.005)earthDist=tEarthDist;
  roll+=(tRoll-roll)*dampF(0.16,dt); if(Math.abs(tRoll-roll)<0.0004)roll=tRoll;
  if(spinTarget&&transT>0.5){ earthSpin.quaternion.slerp(spinTarget,dampF(0.14,dt)); if(earthSpin.quaternion.angleTo(spinTarget)<0.002){ earthSpin.quaternion.copy(spinTarget); spinTarget=null; } }
  const skyQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));
  const ec=earthGroup.position; const vd=ec.clone().normalize().negate(); vd.y+=0.32; vd.normalize();
  const ePos=ec.clone().addScaledVector(vd,earthDist);
  const eQ=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(ePos,ec,new THREE.Vector3(0,1,0)));
  camera.position.lerpVectors(new THREE.Vector3(0,0,0),ePos,e);
  camera.quaternion.slerpQuaternions(skyQ,eQ,e);
  if(roll)camera.quaternion.multiply(_rollQ.setFromAxisAngle(_ZAX,roll)); /* the twist roll, on top of either view and of the flight between them */
  camera.fov=fov*(1-e)+50*e; camera.updateProjectionMatrix();
  const uPx=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360)); pointMats.forEach(m=>m.uniforms.uPx.value=uPx);
  if(pinPts)pinPts.visible=transT>0.05&&!dotMode;
  updatePinLabels(); positionPreview(); updateCountryLabel();
  const viewDir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);
  Object.entries(roomObjs).forEach(([id,o])=>{ const el=o.label; if(!el)return;
    if(transT>0.4){ el.style.display='none'; return; }
    const dir=centers[id].clone().normalize();
    if(dir.dot(viewDir)<0.12){ el.style.display='none'; return; }
    const v=centers[id].clone().project(camera);
    if(v.z>1){ el.style.display='none'; return; } el.style.display='block';
    el.style.left=((v.x*0.5+0.5)*innerWidth)+'px'; el.style.top=((-v.y*0.5+0.5)*innerHeight)+'px';
    el.style.opacity=focusRoom&&focusRoom!==id?0.25:0.95; });
  renderer.render(scene,camera); }
addEventListener('resize',()=>{ if(!renderer)return; camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });
$('#btn-home').onclick=goHome; $('#card-x').onclick=hideCard;
$('#btn-fs').onclick=()=>{ const a=$('#app'); a.classList.toggle('fs'); if(a.classList.contains('fs')){ if(a.requestFullscreen) a.requestFullscreen().catch(()=>{}); } else if(document.fullscreenElement) document.exitFullscreen();
  setTimeout(()=>{ if(renderer){renderer.setSize(innerWidth,innerHeight); camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();} },60); };
$('#chk-art').checked=figOn;
$('#chk-art').onchange=e=>{ figOn=e.target.checked; if(window.__FIGGROUP__)window.__FIGGROUP__.visible=figOn; syncLines(); };
$('#rng-op').oninput=()=>applyFigOpacity();
$('#btn-lang').onclick=()=>{ const nl=(LANG==='ja')?'en':'ja'; if(window.__studioSetLangGlobal)window.__studioSetLangGlobal(nl); else { try{localStorage.setItem('studio-lang',nl);}catch(e){} applyLang(nl); } };
applyLang(LANG);
$('#pin-preview').onclick=()=>{ if(previewPin){ const p=previewPin; showPin(p); } };
$('#btn-dots').onclick=()=>setDotMode(!dotMode);
$('#cp-x').onclick=()=>setDotMode(false);
$('#cp-search').addEventListener('input',e=>filterCountries(e.target.value));
load();

/* DC-F4: lock the gesture guard for this always-fullscreen surface. */
function fsgResetUniverse(){ goHome(); tEarthDist=ER*3.6; spinTarget=null; if(earthSpin) earthSpin.quaternion.identity(); }
if (window.LayerFSGuard) LayerFSGuard.lock(document.getElementById('app'), { onReset: fsgResetUniverse });
load();

/* ============================================================
 * LayerLanding named-return origin wiring (DC-E9 rollout,
 * 2026-12-25 lane-g). UNIVERSE is an origin: the popup's record
 * link (#card-link2) saves this page's state (the shown card,
 * identified by the id in the popup's room line) and carries
 * ret/from to the destination room, whose named return button
 * then brings the visitor back here. On return, restore
 * re-opens the same card's popup via the page's own showCard.
 * The room-top link (#card-link) keeps its existing behaviour.
 * ============================================================ */
(function () {
  var NAME = '宇宙';
  function withHelper(fn) {
    if (window.LayerLanding) { fn(); return; }
    var s = document.createElement('script');
    s.src = '../shared/landing.js';
    s.onload = fn;
    s.onerror = function () {};
    (document.head || document.documentElement).appendChild(s);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest('#card-link2') : null;
    if (!a || !window.LayerLanding) return;
    var href = a.getAttribute('href') || '';
    if (!href || href === '#') return;
    var roomEl = document.getElementById('card-room');
    var titleEl = document.getElementById('card-title');
    var cid = null;
    if (roomEl) {
      var m = /—\s*(.+)$/.exec(roomEl.textContent || '');
      if (m) cid = m[1].trim();
    }
    var token = window.LayerLanding.saveOrigin({
      name: NAME,
      card: cid,
      extra: { cid: cid, title: titleEl ? titleEl.textContent : '' },
      containers: []
    });
    try {
      var u = new URL(href, location.href);
      u.searchParams.set('ret', token);
      u.searchParams.set('from', NAME);
      a.setAttribute('href', u.toString());
    } catch (err) {}
    a.removeAttribute('target');
  }, true);

  function doRestore() {
    if (!window.LayerLanding) return;
    window.LayerLanding.restore({
      /* The card index loads asynchronously; wait for it before
       * trying to re-open the popup (restore would otherwise
       * consume the token before the data exists). */
      ready: function () {
        return typeof IDX !== 'undefined' && !!IDX && !!IDX.cards && typeof showCard === 'function';
      },
      timeoutMs: 180000,
      open: function (card, state) {
        var cid = (state && state.extra && state.extra.cid) || card;
        if (!cid || typeof IDX === 'undefined' || typeof showCard !== 'function') return false;
        var cards = IDX.cards || [];
        for (var i = 0; i < cards.length; i++) {
          if (String(cards[i].id) === String(cid)) { showCard(cards[i]); return true; }
        }
        return false;
      }
    });
  }

  function go() { withHelper(doRestore); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
