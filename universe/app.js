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
let LANG=qs.get('lang')||'ja';
const T={ja:{basis:'全天配置：あなたを中心に、星座を天球全体（360度・真上から真下まで）へ配置しました。星座同士の近さ＝部屋間の横断リンク密度（実データ集計）で、関係の強い星座ほど近づけつつ、星座同士の領域（星の広がりと星座絵の大きさ）が重ならないよう間隔を空けて配置しています。星座の大きさ＝その部屋のカード数。星は立体の球で、星座ごとに奥行き（距離の層）のある3D空間に配置しています。どの星もはっきり見える明るさが下限で、代表数字（被引用数・人気度・売上等を部屋ごとに log 正規化）が大きい星ほど大きく強く光ります。背景に敷いた星も全天に立体的に散らしたもので、カードではなく星空の質感のための背景星です。星座内の星の並びと線＝同じジャンル／年代／作者／分野など実フィールドの一致で結んだ関係のみ。星座絵＝その部屋の内容に由来するモチーフ（音楽＝レコード盤、お薬＝カプセル等）を、明るい星と結線そのもので描いたもの（薄い図像は補助）。星座絵は既定でOFFで、その間は線も出ず星だけが見えます。ONにすると線と星座絵が出ます。太陽＝ポータルへの入口、地球＝実テクスチャの3D地球儀。地球に近づくと、場所の裏取りがあるカード（美術の作品115件＋世界遺産1,271件＋ジャンル別の場所ピン）が実際の緯度・経度の位置に立ち、カードにその理由が出ます（世界遺産＝UNESCO公式座標、作品＝Wikidataで裏取りした実座標）。地球には近くまで寄ることができ、近づくと密集したピンが1件ずつに分かれて見え、近くのピンの名前が出ます。ピンをタップするとその場で要約プレビューが開き、プレビューをタップすると理由つきの詳細カードになります。地球を開いている間は、左パネルが地球のジャンル凡例に切り替わり、ピンはジャンル色で分かれ、凡例をタップするとそのジャンルだけを表示できます。',pvOpen:'タップで詳細カード',sun:'太陽 — STUDIOポータル',earth:'地球 — 全STUDIO場所ピン地球儀',open:'この部屋で詳しく見る',openCard:'カードに行く',pins:'場所ピン（座標つきカード）',enter:'地球に近づく',earthMeta:'場所の裏取りがあるカードが、実在の緯度経度の位置に立っています。',workReason:'この場所は作品『{t}』に結びつく実在の場所です。裏取り済みの緯度・経度どおり、地球上のこの位置に配置されています。',herReason:'{country}のUNESCO世界遺産『{t}』（{y}年登録・{cat}）。UNESCO公式座標の緯度・経度どおりに配置されています。',cluReason:'この一帯の世界遺産 {n} 件を、代表点にまとめたピンです。例：『{t}』（{country}）。各遺産の公式座標は ART の地球儀で1件ずつ見られます。',catC:'文化遺産',catN:'自然遺産',catM:'複合遺産',coords:'緯度 {lat} / 経度 {lng}',portal:'STUDIOポータル',dots:'国ドット',cpTitle:'国を探す',cpSearch:'国名で検索',cpEmpty:'その名前の国はまだありません。別の言葉で試してください。',dotsBasis:' 国ドットモード：地球の陸地を約5.8万個のドットの集まりで表し（国境データ＝Natural Earth 110m）、国を選ぶと他のドットが暗く落ち、その国のドットだけが大きく橙色に光ります。国の形の薄い塗りと輪郭線も重ね、国名はリーダー線つきラベルで示します。地球のドットをタップしても国を特定できます。'},
en:{basis:'Full-sky layout: you stand at the centre and the constellations are spread over the whole celestial sphere (360 degrees, zenith to nadir). Their distances come from real cross-room link density — strongly linked rooms sit as close as possible, while every pair of constellation regions (star spread plus figure size) keeps a clear gap so nothing overlaps. Constellation size = card count of the room. Each star is a solid sphere placed in real 3D space, with depth layers inside every constellation. Every star keeps a floor of clear visibility; a larger representative number (citations / popularity / sales..., log-normalised per room) makes a star bigger and brighter. The background stars are spread through the whole sky in 3D too — they are not cards, only the texture of the sky. Star positions and lines inside a constellation come only from real field matches (genre / era / author / field). The constellation figure is drawn BY stars and lines themselves, tracing a motif from the room\u2019s own content (MUSIC = a record, MEDICINE = a capsule...), over a faint silhouette. Figures are OFF by default — while off, no lines are shown either, only stars; turn figures on to see lines and figures. Sun = portal entrance; Earth = a real-texture 3D globe. Approach the Earth and every place-backed card (115 ART works + 1,271 World Heritage sites + genre place pins) stands at its real latitude/longitude, with the reason on its card (Heritage = official UNESCO coordinates; works = Wikidata-verified coordinates). You can move in close to the Earth: zoomed in, dense pins separate into individual places and nearby pins show their names. Tapping a pin opens a small summary preview right there; tapping the preview opens the full card with the reason. While the Earth is open, the side panel becomes a genre legend, pins are coloured by genre, and tapping a legend row isolates that genre.',pvOpen:'Tap for the full card',sun:'Sun — STUDIO portal',earth:'Earth — place-pin globe of all STUDIO',open:'Open in this room',openCard:'Go to the card',pins:'Place pins (cards with coordinates)',enter:'Approach the Earth',earthMeta:'Cards with verified places stand at their real latitude/longitude.',workReason:'This is the real place tied to the work \u201c{t}\u201d, placed at its verified latitude/longitude on the globe.',herReason:'UNESCO World Heritage \u201c{t}\u201d in {country} (inscribed {y}, {cat}), placed at the official UNESCO coordinates.',cluReason:'A pin grouping {n} World Heritage sites of this area at a representative point, e.g. \u201c{t}\u201d ({country}). Each site\u2019s own coordinates are on the ART globe.',catC:'Cultural',catN:'Natural',catM:'Mixed',coords:'Lat {lat} / Lng {lng}',portal:'STUDIO Portal',dots:'Country dots',cpTitle:'Find a country',cpSearch:'Search countries',cpEmpty:'No country by that name yet. Try a different spelling.',dotsBasis:' Country-dots mode: the land is drawn as a field of about 58k dots (borders: Natural Earth 110m). Pick a country and every other dot dims down while that country\u2019s dots grow and glow orange, with a thin fill and outline of its shape underneath and its name on a leader-line label. Tapping the dotted globe also identifies a country.'}};
let REQ_LANG=LANG; if(!T[LANG])LANG='en'; /* page UI ships ja/en only: an unsupported ?lang must not kill the page. REQ_LANG keeps the visitor's language for country names (all 10 languages). */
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
    row.innerHTML='<span class="dot" style="background:'+g.color+'"></span>'+(LANG==='ja'?g.ja:g.en)+'<span class="cnt">'+n+'</span>';
    row.onclick=()=>setGenreFilter(g.id); box.appendChild(row); });
  box.querySelectorAll('.genre-row').forEach(r=>r.classList.toggle('active',r.dataset.g===genreFilter)); }
function syncSide(){ const earth=mode==='earth'; const r=document.querySelector('#rooms'), g=document.querySelector('#genres'), h=document.querySelector('#t-legend');
  if(r)r.style.display=earth?'none':''; if(g)g.style.display=earth?'':'none';
  if(h)h.textContent=earth?(LANG==='ja'?'地球のジャンル — タップで分ける':'Earth genres — tap to isolate')
    :(IDX.rooms.length+(LANG==='ja'?'星座（部屋）— タップで寄る':' constellations (rooms) — tap to approach')); }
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
    const el=document.createElement('div'); el.className='lbl'; el.textContent=(LANG==='ja'?r.name.ja:r.name.en)+' '+cs.length; el.style.color=r.color;
    $('#labels').appendChild(el); roomObjs[r.id].label=el;
    const row=document.createElement('button'); row.className='room-row';
    row.innerHTML='<span class="dot" style="background:'+r.color+'"></span>'+(LANG==='ja'?r.name.ja:r.name.en)+'<span class="cnt">'+cs.length+'</span>';
    row.onclick=()=>focusOn(r.id); $('#rooms').appendChild(row);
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
  $('#card-room').textContent=(LANG==='ja'?r.name.ja:r.name.en)+' — '+(c.id);
  $('#card-title').textContent=(LANG==='ja'?c.title:c.titleEn)||c.title||c.id;
  $('#card-meta').innerHTML=[c.year!=null?('年 / Year: '+c.year):'',c.author?('作者 / Author: '+c.author):'',(c.tags&&c.tags.length)?('分類 / Tags: '+c.tags.join(' · ')):'',c.num?('代表数字 / Figure: '+c.num.kind+' = '+c.num.value):''].filter(Boolean).join('<br>');
  const lk=$('#card-link'); lk.textContent=T[LANG].open; lk.href=r.url; lk.onclick=null; setCardLink2(deepLinkFor(c)); }
function showSun(){ selStar=null; focusBodyOn('sun'); $('#card').style.display='block'; $('#card-room').textContent='STUDIO'; $('#card-title').textContent=T[LANG].sun;
  $('#card-meta').textContent=LANG==='ja'?'STUDIO全体の入口と、今日のおすすめへ。':'Entrance to all of STUDIO and today\u2019s picks.';
  const lk=$('#card-link'); lk.textContent=T[LANG].open; lk.href='https://christopher-studio.github.io/'; lk.onclick=null; setCardLink2(null); }
function earthPinCount(){ const works=IDX.cards.filter(c=>c.room==='art'&&typeof c.lat==='number').length; const her=(window.ART_HERITAGE||[]).length; const gen=(window.UNI_EARTH_GENRES||[]).length; return {works,her,gen,total:works+her+gen}; }
function showEarth(){ selStar=null; focusBodyOn('earth'); loadHeritage(); const pc=earthPinCount();
  $('#card').style.display='block'; $('#card-room').textContent='STUDIO'; $('#card-title').textContent=T[LANG].earth;
  $('#card-meta').innerHTML=T[LANG].pins+': '+pc.total+'<br>'+T[LANG].earthMeta+'<br>'+(LANG==='ja'?'タップでもう一度地球を選ぶと、そのまま近づけます。':'Tap the Earth once more to approach it right here.');
  const lk=$('#card-link'); lk.textContent=T[LANG].enter; lk.href='#'; lk.onclick=e=>{ e.preventDefault(); enterEarth(); }; setCardLink2(null); }
function showPin(p){ selStar=null; hidePinPreview(); const art=IDX.rooms.find(x=>x.id==='art'); $('#card').style.display='block';
  const lk=$('#card-link'); lk.textContent=T[LANG].open; lk.href=art.url; lk.onclick=null;
  if(p.kind==='work'){ const c=p.card; $('#card-room').textContent=(LANG==='ja'?art.name.ja:art.name.en)+' — '+(LANG==='ja'?'作品の場所':'Place of a work');
    $('#card-title').textContent=(LANG==='ja'?c.title:c.titleEn)||c.title;
    $('#card-meta').innerHTML=T[LANG].workReason.replace('{t}',(LANG==='ja'?c.title:c.titleEn)||c.title)+'<br>'+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2)); setCardLink2(art.url+'?card='+encodeURIComponent(c.id)); return; }
  if(p.kind==='genre'){ const gp=p.ref, g=GENRE_BY_ID[p.genre]||{};
    $('#card-room').textContent=(LANG==='ja'?g.ja:g.en)||'';
    $('#card-title').textContent=(LANG==='ja'?gp.name.ja:gp.name.en)||gp.name.en;
    let meta=((LANG==='ja'?gp.note.ja:gp.note.en)||'')+'<br>'+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2));
    if(gp.items&&gp.items.length) meta+='<br>'+gp.items.map(it=>((LANG==='ja'?it.name.ja:it.name.en)||'')).join(' · ');
    $('#card-meta').innerHTML=meta;
    lk.textContent=T[LANG].open; lk.href=gp.url; lk.onclick=null; setCardLink2(null); return; }
  const h=p.items[0]; const catName=h.cat==='N'?T[LANG].catN:(h.cat==='M'?T[LANG].catM:T[LANG].catC);
  if(p.kind==='heritage'){ $('#card-room').textContent='UNESCO '+(LANG==='ja'?'世界遺産':'World Heritage');
    $('#card-title').textContent=h.name.en;
    $('#card-meta').innerHTML=T[LANG].herReason.replace('{t}',h.name.en).replace('{country}',h.country).replace('{y}',h.year).replace('{cat}',catName)+'<br>'+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2)); setCardLink2(art.url+'?heritage='+encodeURIComponent(h.id)); return; }
  $('#card-room').textContent='UNESCO '+(LANG==='ja'?'世界遺産':'World Heritage');
  $('#card-title').textContent=(LANG==='ja'?'世界遺産 ':'World Heritage ')+p.items.length+(LANG==='ja'?' 件':' sites');
  $('#card-meta').innerHTML=T[LANG].cluReason.replace('{n}',p.items.length).replace('{t}',h.name.en).replace('{country}',h.country)+'<br>'+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2)); setCardLink2(null); }
function hideCard(){ $('#card').style.display='none'; }
/* ---------- close-view pin preview + name labels (far = clean, near = information) ---------- */
function pinWorldPos(p){ return p.pos.clone().applyQuaternion(earthSpin.quaternion).add(earthGroup.position); }
function pinTitle(p){ if(p.kind==='work'){ const c=p.card; return (LANG==='ja'?c.title:c.titleEn)||c.title; }
  if(p.kind==='genre'){ return (LANG==='ja'?p.ref.name.ja:p.ref.name.en)||p.ref.name.en; } return p.items[0].name.en; }
function showPinPreview(p){ previewPin=p; hideCard();
  $('#pin-preview .pp-title').textContent=pinTitle(p);
  if(p.kind==='work'){ $('#pin-preview .pp-meta').textContent=(LANG==='ja'?'作品の場所':'Place of a work')+' · '+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2)); }
  else if(p.kind==='genre'){ const g=GENRE_BY_ID[p.genre]||{}; $('#pin-preview .pp-meta').textContent=((LANG==='ja'?g.ja:g.en)||'')+' · '+T[LANG].coords.replace('{lat}',p.lat.toFixed(2)).replace('{lng}',p.lng.toFixed(2)); }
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
$('#btn-lang').onclick=()=>{ LANG=LANG==='ja'?'en':'ja'; REQ_LANG=LANG; $('#btn-lang').textContent=LANG==='ja'?'EN':'JA'; $('#t-basis').textContent=T[LANG].basis+T[LANG].dotsBasis; $('#studio-back').textContent='\u2039 '+T[LANG].portal; applyDotLang(); };
$('#t-basis').textContent=T.ja.basis+T.ja.dotsBasis;
$('#studio-back').textContent='\u2039 '+T[LANG].portal;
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
