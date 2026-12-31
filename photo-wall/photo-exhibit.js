/* PHOTO EXHIBIT — the 2026-12-22 redesign layer for ALL THE PHOTOS (photo-wall).
   One coherent exhibition design, integrated from the adoption proposals:
     R3  a Minami-grammar door (geometric letterforms, one word: LIGHT) as the entrance
     R1  the wall develops: hero/finale print fields + the two masonry chapters
         start as colour halftone prints and develop into the real photo
         (PH-1's developing layer, promoted to the wall's default face)
     R2  an opt-in "walk the room" mode: a first-person gallery in CSS 3D —
         one long room, chapter bays, heroes on freestanding panels, the
         rest of each chapter streaming past on the side walls, ending at a
         wall of every photograph. Movement is swipe/drag only (the finger
         is the legs; a spring chases it, stops are soft magnets) — there
         are no movement buttons. The main page keeps its normal scroll at
         all times (no scroll-jacking). (Rebuilt 2026-12-22: the previous
         one-print-at-a-time pager was rejected by the owner.)
     PH-2 poster-first: the door is inline SVG + text only, so the first thing
         that paints after the loader is a finished poster, never an empty frame.
     R4  state-difference pairs: none shipped — a full scan of all 224 photos
         found no verified same-composition pair (see lane RECORD).
   Performance contract: halftone bitmaps are generated once per tile, off the
   scroll path (IntersectionObserver + idle queue), as plain JPEG data URLs
   swapped into the existing <img> — no extra DOM, no overlays, no WebGL.
   Photos themselves are never altered; developing restores the original src.
   Inert under ?step=1 (probe mode) and under prefers-reduced-motion.
   v6 (2026-12-22): the walk's painter is WebGL (Three.js r147,
   vendored beside this file as three.min.js and loaded lazily on
   first entry) — the same room in real 3D light. The v5 Canvas 2D
   renderer below is kept intact and takes over automatically if
   WebGL is unavailable, fails to load, or loses its context.
   v7 (2026-12-22): the MEDICINE structure map's operation grammar is
   unified onto this room, presentation untouched — (1) a free-look
   mode beside the walk: drag turns the head (yaw/pitch, eased),
   pinch and wheel travel, so any print can be faced from anywhere;
   (2) two-stage tap: the first tap on a print selects it and steps
   the visitor up to it (its caption card shows; there is NO
   selection ring — the owner removed it on the medicine map), the
   second tap on the same print opens the focus view. One tap on
   empty room lets the selection go.
   v8 (2026-12-22): the walk is rebuilt as a free-roam photography
   museum — the corridor and its stops are gone. Ten white-cube
   galleries (one per chapter in the data) open off a 6 m entrance
   hall; interiors follow real photography museums (TOP MUSEUM,
   The Photographers' Gallery, ICP, Fotografiska, Kyoto Museum of
   Photography — see DESIGN.md in photos-museum-v8-2026-12-22):
   3.6 m ceilings, prints centred at 1.45 m, track lighting at the
   30-degree museum angle, oak and polished-concrete floors, a
   bench and caption plates in every room, museum signage
   throughout. Movement is game grammar — left stick / WASD to
   walk, drag to look, walls collide. The two-stage tap is
   unchanged. WebGL is required; without it the museum says why
   instead of silently degrading (the owner lifted the Canvas-2D
   fallback contract for this room). The door gains a museum
   entrance plate; the door, the developing wall and the crate
   are otherwise untouched.
   v9 (2026-12-23): game movement grows up, grammar unchanged —
   (1) dash: push the stick to its edge, hold the on-screen dash
   button, or hold Shift, and walking speed doubles (5.2 m/s)
   with a slight FOV widening (68 -> 74) as the only feedback;
   (2) jump: the on-screen jump button or Space gives a gravity
   arc of about 0.55 m — walls collide exactly as before, and
   the eye stays far below the 3.6 m ceilings; since 2026-12-25
   the arc can also land on a bench seat (the walk-platform
   grammar below), and walking off the seat falls back down;
   (3) a fullscreen button in the top
   bar takes the whole walk overlay (canvas, HUD, caption card,
   focus view, every button — one subtree) into fullscreen, so
   nothing can hide behind it; leaving is the button again, the
   close button, Esc or the browser's own fullscreen exit;
   (4) scroll can never become size: wheel still travels (v7
   grammar), but neither wheel, ctrl-wheel, pinch nor the iOS
   gesture events change the FOV or the canvas size — that is
   the default behaviour, with no lock toggle. New buttons live
   on the right edge and never overlap the existing UI (rect
   probe in the v9 verify, phone and tablet, fullscreen too).
   v13 (2026-12-23): the standing 3D-room rule is applied to this
   museum (game-feel controls + a real building's shape + the real
   objects of the place). The drag look already had yaw AND pitch
   (v7) and movement is view-based, so the controls are unchanged.
   What changes is the building: the 65 x 30 m strip (a 64 m hall
   with five galleries a side) becomes a 38.4 x 40 m near-square —
   a 3 x 4 grid of the same 12.8 x 10 m white cubes, the entrance
   hall a double cell at the south-east, a door centred on every
   shared wall (an enfilade grid, as in real museums), travel by
   graph route through the doors instead of along one hall axis.
   The lobby gains the furniture of a real photography museum —
   a reception desk facing the entrance, two columns, a rope
   partition before the title wall and a glass case holding a
   vintage camera — every piece a solid 3D object with a
   collider, like the benches. Presentation, chapters, hang
   order, the two-stage tap and the dash/jump grammar are
   unchanged. */
(function () {
  "use strict";
  if (/[?&]step=1/.test(location.search)) return;
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LANG = "ja"; /* resolved by curLang() below, once T exists */
  var PHOTOS = window.__PHOTOS__ || [];

  var T = {
    ja:   { doorLine: "扉の先で、壁が現像されていく。", walk: "写真美術館へ行く", stop: "停留所", of: "／", finalTitle: "最後の停留所 — ザ・ウォール", finalLine: "歩いた先に、全部の写真が待っている。", toWall: "壁へ", again: "もう一度歩く", close: "閉じる", hint: "スワイプで歩く", free: "自由に見る", freeOff: "歩く", tapAgain: "もう一度タップで大きく見る", freeHint: "ドラッグで見回す · つまむと近づく／離れる" , musSub: "写真美術館", hallName: "エントランスホール", galleryWord: "展示室", galleries: "展示室", worksWord: "点", dirTitle: "展示室のご案内", exitWord: "出口", musHint: "ドラッグで見回す · 写真をタップ", preparing: "開館準備中…", openNow: "開館中", noWebgl: "この端末では3D表示（WebGL）が使えないため、美術館に入れません。", dash: "ダッシュ", jump: "ジャンプ", full: "全画面", fullExit: "全画面を終了", goWork: "この展示の前へ" },
    en:   { doorLine: "Beyond this door, the wall develops.", walk: "Go to the Photo Museum", stop: "STOP", of: "/", finalTitle: "Final stop — The Wall", finalLine: "At the end of the walk, every photograph is waiting.", toWall: "To the wall", again: "Walk again", close: "Close", hint: "Swipe to walk", free: "Look freely", freeOff: "Walk", tapAgain: "Tap again to view", freeHint: "Drag to look around · Pinch to move closer" , musSub: "Museum of Photography", hallName: "Entrance Hall", galleryWord: "Gallery", galleries: "galleries", worksWord: "works", dirTitle: "Gallery Guide", exitWord: "EXIT", musHint: "Drag to look around · Tap a photo", preparing: "Preparing the galleries…", openNow: "Now open", noWebgl: "This device cannot use 3D (WebGL), so the museum cannot open.", dash: "Dash", jump: "Jump", full: "Fullscreen", fullExit: "Exit fullscreen", goWork: "Go to this work" },
    ko:   { doorLine: "이 문 너머에서, 벽이 현상된다.", walk: "사진 미술관으로 가기", stop: "정류장", of: "/", finalTitle: "마지막 정류장 — 더 월", finalLine: "걸음의 끝에서, 모든 사진이 기다리고 있다.", toWall: "벽으로", again: "다시 걷기", close: "닫기", hint: "스와이프해서 걷기", free: "자유롭게 보기", freeOff: "걷기", tapAgain: "한 번 더 탭하면 크게 보기", freeHint: "드래그로 둘러보기 · 핀치로 가까이/멀리" , musSub: "사진 미술관", hallName: "엔트런스 홀", galleryWord: "전시실", galleries: "전시실", worksWord: "점", dirTitle: "전시실 안내", exitWord: "출구", musHint: "드래그로 둘러보기 · 사진 탭", preparing: "개관 준비 중…", openNow: "개관 중", noWebgl: "이 기기에서는 3D(WebGL)를 사용할 수 없어 미술관에 들어갈 수 없습니다.", dash: "대시", jump: "점프", full: "전체 화면", fullExit: "전체 화면 종료", goWork: "이 작품 앞으로" },
    es:   { doorLine: "Tras esta puerta, el muro se revela.", walk: "Ir al Museo de Fotografía", stop: "PARADA", of: "/", finalTitle: "Última parada — El Muro", finalLine: "Al final del recorrido, esperan todas las fotografías.", toWall: "Al muro", again: "Recorrer de nuevo", close: "Cerrar", hint: "Desliza para caminar", free: "Mirar libremente", freeOff: "Caminar", tapAgain: "Toca de nuevo para ampliar", freeHint: "Arrastra para mirar · Pellizca para acercarte" , musSub: "Museo de Fotografía", hallName: "Vestíbulo", galleryWord: "Sala", galleries: "salas", worksWord: "obras", dirTitle: "Guía de salas", exitWord: "SALIDA", musHint: "Arrastra para mirar · Toca una foto", preparing: "Preparando las salas…", openNow: "Abierto ahora", noWebgl: "Este dispositivo no puede usar 3D (WebGL), así que el museo no puede abrir.", dash: "Correr", jump: "Saltar", full: "Pantalla completa", fullExit: "Salir de pantalla completa", goWork: "Ir a esta obra" },
    fr:   { doorLine: "Derrière cette porte, le mur se révèle.", walk: "Aller au Musée de la Photographie", stop: "ARRÊT", of: "/", finalTitle: "Dernier arrêt — Le Mur", finalLine: "Au bout de la marche, toutes les photographies attendent.", toWall: "Vers le mur", again: "Reparcourir", close: "Fermer", hint: "Glissez pour avancer", free: "Regarder librement", freeOff: "Marcher", tapAgain: "Touchez à nouveau pour agrandir", freeHint: "Glissez pour regarder · Pincez pour approcher" , musSub: "Musée de la Photographie", hallName: "Hall d'entrée", galleryWord: "Salle", galleries: "salles", worksWord: "œuvres", dirTitle: "Plan des salles", exitWord: "SORTIE", musHint: "Glissez pour regarder · Touchez une photo", preparing: "Préparation des salles…", openNow: "Ouvert", noWebgl: "Cet appareil ne peut pas utiliser la 3D (WebGL) : le musée ne peut pas ouvrir.", dash: "Courir", jump: "Sauter", full: "Plein écran", fullExit: "Quitter le plein écran", goWork: "Aller à cette œuvre" },
    zh:   { doorLine: "这扇门之后，墙面正在显影。", walk: "前往摄影美术馆", stop: "停靠点", of: "/", finalTitle: "最后一站 — 墙面", finalLine: "走到尽头，全部照片都在等着。", toWall: "去墙面", again: "再走一次", close: "关闭", hint: "滑动前行", free: "自由观看", freeOff: "步行", tapAgain: "再次点按查看大图", freeHint: "拖动环视 · 双指捏合靠近或远离" , musSub: "摄影美术馆", hallName: "入口大厅", galleryWord: "展厅", galleries: "个展厅", worksWord: "件", dirTitle: "展厅指南", exitWord: "出口", musHint: "拖动环视 · 点按照片", preparing: "正在布展…", openNow: "开放中", noWebgl: "此设备无法使用3D（WebGL），美术馆无法开放。", dash: "疾跑", jump: "跳跃", full: "全屏", fullExit: "退出全屏", goWork: "前往这件作品" },
    zht:  { doorLine: "這扇門之後，牆面正在顯影。", walk: "前往攝影美術館", stop: "停靠點", of: "/", finalTitle: "最後一站 — 牆面", finalLine: "走到盡頭，全部照片都在等著。", toWall: "去牆面", again: "再走一次", close: "關閉", hint: "滑動前行", free: "自由觀看", freeOff: "步行", tapAgain: "再次點按查看大圖", freeHint: "拖動環視 · 雙指捏合靠近或遠離" , musSub: "攝影美術館", hallName: "入口大廳", galleryWord: "展廳", galleries: "個展廳", worksWord: "件", dirTitle: "展廳指南", exitWord: "出口", musHint: "拖動環視 · 點按照片", preparing: "正在佈展…", openNow: "開放中", noWebgl: "此裝置無法使用3D（WebGL），美術館無法開放。", dash: "疾跑", jump: "跳躍", full: "全螢幕", fullExit: "退出全螢幕", goWork: "前往這件作品" },
    pt:   { doorLine: "Atrás desta porta, a parede se revela.", walk: "Ir ao Museu de Fotografia", stop: "PARADA", of: "/", finalTitle: "Última parada — O Muro", finalLine: "No fim do percurso, todas as fotografias esperam.", toWall: "Para o muro", again: "Percorrer de novo", close: "Fechar", hint: "Deslize para percorrer", free: "Olhar livremente", freeOff: "Caminhar", tapAgain: "Toque de novo para ampliar", freeHint: "Arraste para olhar · Aperte para aproximar" , musSub: "Museu de Fotografia", hallName: "Saguão de Entrada", galleryWord: "Sala", galleries: "salas", worksWord: "obras", dirTitle: "Guia de salas", exitWord: "SAÍDA", musHint: "Arraste para olhar · Toque numa foto", preparing: "A preparar as salas…", openNow: "Aberto agora", noWebgl: "Este dispositivo não pode usar 3D (WebGL), por isso o museu não pode abrir.", dash: "Correr", jump: "Saltar", full: "Tela cheia", fullExit: "Sair da tela cheia", goWork: "Ir para esta obra" },
    de:   { doorLine: "Hinter dieser Tür entwickelt sich die Wand.", walk: "Zum Museum für Fotografie", stop: "STATION", of: "/", finalTitle: "Letzte Station — Die Wand", finalLine: "Am Ende des Weges warten alle Fotografien.", toWall: "Zur Wand", again: "Noch einmal gehen", close: "Schließen", hint: "Wischen zum Gehen", free: "Frei umsehen", freeOff: "Gehen", tapAgain: "Erneut tippen zum Ansehen", freeHint: "Ziehen zum Umsehen · Kneifen zum Nähern" , musSub: "Museum für Fotografie", hallName: "Eingangshalle", galleryWord: "Saal", galleries: "Säle", worksWord: "Werke", dirTitle: "Saalplan", exitWord: "AUSGANG", musHint: "Ziehen zum Umsehen · Foto antippen", preparing: "Säle werden vorbereitet…", openNow: "Jetzt geöffnet", noWebgl: "Dieses Gerät kann kein 3D (WebGL) nutzen, daher kann das Museum nicht öffnen.", dash: "Sprinten", jump: "Springen", full: "Vollbild", fullExit: "Vollbild beenden", goWork: "Zu diesem Werk" },
    it:   { doorLine: "Dietro questa porta, il muro si rivela.", walk: "Vai al Museo della Fotografia", stop: "FERMATA", of: "/", finalTitle: "Ultima fermata — Il Muro", finalLine: "Alla fine del percorso, aspettano tutte le fotografie.", toWall: "Al muro", again: "Percorri ancora", close: "Chiudi", hint: "Scorri per camminare", free: "Guarda liberamente", freeOff: "Cammina", tapAgain: "Tocca di nuovo per ingrandire", freeHint: "Trascina per guardarti intorno · Pizzica per avvicinarti" , musSub: "Museo della Fotografia", hallName: "Atrio d'ingresso", galleryWord: "Sala", galleries: "sale", worksWord: "opere", dirTitle: "Guida alle sale", exitWord: "USCITA", musHint: "Trascina per guardare · Tocca una foto", preparing: "Preparazione delle sale…", openNow: "Aperto ora", noWebgl: "Questo dispositivo non può usare il 3D (WebGL), quindi il museo non può aprire.", dash: "Scatto", jump: "Salta", full: "Schermo intero", fullExit: "Esci da schermo intero", goWork: "Vai a quest'opera" }
  };
  function t(k) { var d = T[LANG] || T.en; return d[k] || T.en[k] || k; }

  /* Language resolution (2026-12-22 fix): this script executes before the
     inline script that assigns window.__PW_BOOT__, so a one-time read of
     __PW_BOOT__ always fell back to "ja". Read the same "studio-lang" key
     __PW_BOOT__ itself reads — storage is available immediately — and
     follow later in-page switches via pxSetLang() at the bottom. */
  function curLang() {
    var v = null;
    try { v = localStorage.getItem("studio-lang"); } catch (e) {}
    if (v && T[v]) return v;
    if (window.__PW_BOOT__ && T[window.__PW_BOOT__]) return window.__PW_BOOT__;
    return "ja";
  }
  LANG = curLang();

  /* ---------------- CSS ---------------- */
  var css = [
    /* door (R3) */
    ".px-door{position:relative;background:#121110;color:#f3efe3;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:118px 20px 54px;overflow:hidden}",
    ".px-door svg{width:min(1060px,94vw);height:auto;display:block}",
    ".px-door .px-read{margin-top:30px;font-size:12px;letter-spacing:.55em;text-indent:.55em;color:#f3efe3;opacity:.85}",
    ".px-door .px-line{margin-top:14px;font-size:clamp(15px,2.4vw,19px);letter-spacing:.06em;color:#f3efe3;text-align:center}",
    ".px-door .px-acts{margin-top:30px;display:flex;gap:12px;flex-wrap:wrap;justify-content:center}",
    ".px-btn{appearance:none;border:1px solid rgba(243,239,227,.5);background:transparent;color:#f3efe3;font:inherit;font-size:13px;font-weight:700;letter-spacing:.14em;padding:12px 22px;border-radius:99px;cursor:pointer}",
    ".px-btn.solid{background:#f3efe3;color:#121110;border-color:#f3efe3}",
    ".px-door .px-btn-hero{font-size:16px;padding:17px 42px;letter-spacing:.18em;box-shadow:0 12px 32px rgba(0,0,0,.5)}",
    ".px-btn:focus-visible{outline:2px solid #FF7C80;outline-offset:3px}",
    ".px-door .px-cue{margin-top:38px;font-size:11px;letter-spacing:.3em;text-indent:.3em;opacity:.55;animation:pxcue 2.6s ease-in-out infinite}",
    "@keyframes pxcue{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}",
    /* developing wall (R1) */
    ".px-dev img{animation:pxdev .85s cubic-bezier(.16,1,.3,1)}",
    "@keyframes pxdev{0%{filter:blur(7px) saturate(.35) brightness(1.18)}55%{filter:blur(2px) saturate(.8) brightness(1.05)}100%{filter:blur(0) saturate(1) brightness(1)}}",
    /* walk entry bar above the crate wall */
    ".px-walkbar{display:flex;justify-content:center;padding:6px 0 20px}",
    ".px-walkbar .px-btn{background:var(--ink,#2A1D17);border-color:var(--ink,#2A1D17);color:#FFF8EB;font-size:14px;padding:14px 32px;box-shadow:0 8px 22px rgba(42,29,23,.28)}",
    /* walk overlay (R2, rebuilt 2026-12-22 as a first-person gallery) */
    ".px-walk{position:fixed;inset:0;z-index:1000100;background:#14100d;color:#f3efe3;display:flex;flex-direction:column}",
    ".px-walk[hidden]{display:none}",
    /* v17 (2026-12-30): inside the walk, drags and long presses are
       camera controls, never text gestures — no text selection and
       no iOS long-press callout (コピー/調べる/翻訳) anywhere in the
       overlay (Ryuichi's on-device report, ALL THE PHOTOS room 9) */
    ".px-walk,.px-walk *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}",
    ".px-walk img{-webkit-user-drag:none}",
    ".px-wtop{position:absolute;top:0;left:0;right:0;z-index:5500;display:flex;align-items:center;gap:14px;padding:calc(16px + env(safe-area-inset-top,0px)) calc(20px + env(safe-area-inset-right,0px)) 16px calc(20px + env(safe-area-inset-left,0px));background:linear-gradient(180deg,rgba(20,16,13,.94) 52%,rgba(20,16,13,0))}",
    ".px-wstop{font-size:12px;font-weight:700;letter-spacing:.22em;white-space:nowrap}",
    ".px-wname{min-width:0;font-family:Georgia,serif;font-style:italic;font-size:15px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".px-wcount{margin-left:auto;font-size:12px;letter-spacing:.18em;font-variant-numeric:tabular-nums;white-space:nowrap}",
    ".px-wclose{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center}",
    ".px-wprog{display:flex;gap:5px;justify-content:center;padding:2px 18px 0}",
    ".px-wseg{height:3px;flex:1;max-width:64px;background:rgba(243,239,227,.18);border-radius:2px;overflow:hidden}",
    ".px-wseg i{display:block;height:100%;width:0%;background:#FF7C80}",
    /* the room (v4): a flat stage. There is NO preserve-3d context and
       no shared CSS perspective: every spatial element carries its own
       full projection as a matrix3d computed in JS (see projM). Some
       WebKit renderers flatten preserve-3d entirely — the side planes
       then vanish and only the fog + background paint (the live
       "black ellipse" at wide sizes, 2026-12-22) — while per-element
       3D transforms paint in every engine measured. Depth ordering is
       explicit z-index, recomputed per frame. */
    ".px-wview{position:absolute;inset:0;overflow:hidden}",
    ".px-wscene{position:absolute;inset:0;overflow:hidden;touch-action:none;cursor:grab}",
    ".px-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}",
    ".px-glcanvas{position:absolute;inset:0;width:100%;height:100%;display:block}",
    ".px-wscene:active{cursor:grabbing}",
    ".px-world{position:absolute;left:0;top:0;width:100%;height:100%}",
    ".px-plane{position:absolute;left:0;top:0;overflow:hidden;transform-origin:0 0}",
    ".px-tex{position:absolute;left:0;top:0;will-change:transform}",
    ".px-wwall{background:repeating-linear-gradient(90deg,rgba(0,0,0,.5) 0 4px,rgba(243,239,227,.05) 4px 6px,transparent 6px 450px,rgba(0,0,0,.5) 450px 454px,rgba(243,239,227,.05) 454px 456px,transparent 456px 900px),linear-gradient(180deg,#1c1611 0%,#171310 45.8%,rgba(201,162,39,.30) 45.8%,rgba(201,162,39,.30) 46.2%,#171310 46.2%,#171310 96%,rgba(0,0,0,.5) 96%,rgba(0,0,0,.5) 100%),#171310}",
    ".px-wfloor{background:linear-gradient(90deg,transparent 36%,rgba(146,110,64,.20) 36%,rgba(146,110,64,.20) 64%,transparent 64%),repeating-linear-gradient(0deg,#261b11 0 142px,#1d1409 142px 150px),#211810}",
    ".px-wceil{background:repeating-linear-gradient(0deg,#100d0b 0 890px,rgba(243,239,227,.08) 890px 900px),#100d0b}",
    ".px-frame{position:absolute;left:0;top:0;transform-origin:0 0;background:#FFF8EB;padding:9px;border-radius:3px;border:1px solid rgba(20,12,6,.5);outline:5px solid rgba(24,16,10,.85);box-sizing:border-box}",
    ".px-frame img{display:block;width:100%;height:100%}",
    ".px-panel{position:absolute;left:0;top:0;transform-origin:0 0;background:linear-gradient(160deg,#251b13,#150f09);border:1px solid rgba(243,239,227,.13);border-bottom:10px solid #0d0906;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;box-sizing:border-box}",
    ".px-panel .px-frame{position:relative;left:auto;top:auto;flex:none}",
    ".px-plate{font-size:15px;font-weight:700;letter-spacing:.34em;text-indent:.34em;color:rgba(243,239,227,.82);text-transform:uppercase;white-space:nowrap}",
    ".px-endwall{position:absolute;left:0;top:0;transform-origin:0 0;background:#14100d;overflow:hidden}",
    ".px-mosaic{position:absolute;inset:24px;display:grid;grid-template-columns:repeat(16,1fr);gap:5px}",
    ".px-mosaic i{display:block;background:#0d0a07;overflow:hidden}",
    ".px-mosaic img{width:100%;height:100%;object-fit:contain;display:block}",
    ".px-wfog{position:absolute;inset:0;z-index:5000;pointer-events:none;background:radial-gradient(125% 95% at 50% 42%,transparent 52%,rgba(8,5,3,.58) 100%)}",
    ".px-wcapbar{position:absolute;z-index:6000;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translate(-50%,10px);max-width:min(92vw,640px);text-align:center;background:rgba(15,11,8,.82);border:1px solid rgba(243,239,227,.12);border-radius:16px;padding:11px 20px 12px;opacity:0;transition:opacity .45s ease,transform .45s ease;pointer-events:none}",
    ".px-wcapbar.on{opacity:1;transform:translate(-50%,0)}",
    ".px-wcap{font-size:15px;font-weight:700;letter-spacing:.05em;text-align:center}",
    ".px-wquote{margin-top:5px;font-family:Georgia,serif;font-style:italic;font-size:13.5px;opacity:.78;text-align:center}",
    ".px-whint{position:absolute;z-index:6000;left:50%;bottom:calc(112px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);font-size:11.5px;font-weight:700;letter-spacing:.22em;text-indent:.22em;white-space:nowrap;color:#f3efe3;background:rgba(15,11,8,.55);border:1px solid rgba(243,239,227,.3);border-radius:99px;padding:9px 18px;transition:opacity .7s ease,bottom .45s ease;pointer-events:none}",
    ".px-wcapbar.on ~ .px-whint{bottom:calc(166px + env(safe-area-inset-bottom,0px))}",
    ".px-whint.gone{opacity:0}",
    ".px-wmode{flex:none;appearance:none;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font:inherit;font-size:11.5px;font-weight:700;letter-spacing:.12em;padding:11px 16px;border-radius:99px;cursor:pointer;white-space:nowrap}",
    ".px-wmode[aria-pressed=\"true\"]{background:#f3efe3;color:#14100d;border-color:#f3efe3}",
    ".px-wmode:focus-visible{outline:2px solid #FF7C80;outline-offset:3px}",
    ".px-wfinal{position:absolute;z-index:6000;left:50%;top:50%;transform:translate(-50%,-50%);width:max-content;max-width:min(92vw,560px);text-align:center;background:rgba(17,12,8,.92);border:1px solid rgba(243,239,227,.16);border-radius:20px;padding:34px 32px}",
    ".px-wfinal[hidden]{display:none}",
    ".px-wfinal h3{font-size:clamp(25px,4.6vw,38px);margin:0 0 12px;letter-spacing:.02em}",
    ".px-wfinal p{opacity:.82;margin:0 0 26px;line-height:1.65}",
    ".px-wfocus{position:absolute;inset:0;z-index:6000;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(11,8,5,.88);padding:22px 18px calc(20px + env(safe-area-inset-bottom,0px))}",
    ".px-wfocus[hidden]{display:none}",
    ".px-wfocus .px-wclose{position:absolute;top:calc(14px + env(safe-area-inset-top,0px));right:calc(14px + env(safe-area-inset-right,0px))}",
    ".px-wmat{background:#FFF8EB;padding:clamp(8px,1.6vw,16px);border-radius:4px;border:1px solid rgba(20,12,6,.4);max-width:min(92vw,980px)}",
    ".px-wmat img{display:block;max-width:100%;max-height:54svh;width:auto;height:auto;margin:0 auto}",
    ".px-wfocus .px-wcap{margin-top:16px}",
    ".px-wfocus .px-wquote{max-width:62ch}",
    "@media (prefers-reduced-motion: reduce){.px-door .px-cue{animation:none}.px-dev img{animation:none}}"
  ].join("");
  var styleEl = document.createElement("style");
  styleEl.id = "px-css";
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------------- Door (R3) ----------------
     Minami grammar: one word, letterforms built only from bars, blocks,
     rings and dots; flat primaries on black; the reading is given plainly
     underneath (legibility lives outside the artwork). Word: LIGHT. */
  var DOOR_SVG =
    '<svg viewBox="0 0 1080 560" role="img" aria-label="LIGHT">' +
    /* L — cream bar, red foot, yellow dot */
    '<rect x="55" y="130" width="52" height="300" fill="#F3EFE3"/>' +
    '<rect x="55" y="378" width="150" height="52" fill="#E8442E"/>' +
    '<circle cx="81" cy="92" r="15" fill="#F2B705"/>' +
    /* I — yellow stem, blue caps */
    '<rect x="298" y="130" width="34" height="300" fill="#F2B705"/>' +
    '<rect x="260" y="130" width="110" height="40" fill="#2456C8"/>' +
    '<rect x="260" y="390" width="110" height="40" fill="#2456C8"/>' +
    /* G — green ring, red bar, purple drop */
    '<circle cx="508" cy="280" r="104" fill="none" stroke="#2FA84F" stroke-width="44"/>' +
    '<rect x="508" y="258" width="118" height="44" fill="#E8442E"/>' +
    '<rect x="582" y="280" width="44" height="150" fill="#7B4FA6"/>' +
    /* H — blue and cream posts, purple tie, red dot */
    '<rect x="700" y="130" width="44" height="300" fill="#2456C8"/>' +
    '<rect x="806" y="130" width="44" height="300" fill="#F3EFE3"/>' +
    '<rect x="744" y="258" width="62" height="44" fill="#7B4FA6"/>' +
    '<circle cx="775" cy="92" r="15" fill="#E8442E"/>' +
    /* T — red beam, cream stem, green dot */
    '<rect x="905" y="130" width="150" height="44" fill="#E8442E"/>' +
    '<rect x="958" y="174" width="44" height="256" fill="#F3EFE3"/>' +
    '<circle cx="980" cy="478" r="15" fill="#2FA84F"/>' +
    /* baseline accents */
    '<rect x="55" y="466" width="60" height="14" fill="#2FA84F"/>' +
    '<rect x="905" y="466" width="60" height="14" fill="#2456C8"/>' +
    "</svg>";

  var door = el("section", "px-door");
  door.id = "doorSec";
  door.innerHTML = DOOR_SVG;
  door.appendChild(el("div", "px-read", "L I G H T"));
  door.appendChild(el("div", "px-line", t("doorLine")));
  var acts = el("div", "px-acts");
  var doorWalkBtn = el("button", "px-btn solid px-btn-hero", t("walk"));
  doorWalkBtn.type = "button";
  doorWalkBtn.addEventListener("click", function () { openWalk(0, 0); });
  acts.appendChild(doorWalkBtn);
  door.appendChild(acts);
  door.appendChild(el("div", "px-cue", "SCROLL ↓"));
  var wallSec = document.getElementById("wallSec");
  if (wallSec && wallSec.parentNode) wallSec.parentNode.insertBefore(door, wallSec);

  /* ---------------- Developing wall (R1) ---------------- */
  var stats = { printed: 0, developed: 0, genMs: 0, genMax: 0 };
  window.__PX_STATS__ = stats;
  var printQueue = [];
  var queueRunning = false;

  function halftoneURL(img, done) {
    var rect = img.getBoundingClientRect();
    var dw = Math.min(Math.max(Math.round(rect.width), 24), 380);
    var dh = Math.min(Math.max(Math.round(rect.height), 24), 380);
    if (!dw || !dh || !img.naturalWidth) { done(null); return; }
    var cs = Math.max(5, Math.round(dw / 34));
    var gw = Math.max(6, Math.round(dw / cs)), gh = Math.max(6, Math.round(dh / cs));
    while (gw * gh > 2000) { cs += 1; gw = Math.max(6, Math.round(dw / cs)); gh = Math.max(6, Math.round(dh / cs)); }
    var sample = document.createElement("canvas");
    sample.width = gw; sample.height = gh;
    var sctx = sample.getContext("2d", { willReadFrequently: true });
    try { sctx.drawImage(img, 0, 0, gw, gh); } catch (e) { done(null); return; }
    var data;
    try { data = sctx.getImageData(0, 0, gw, gh).data; } catch (e) { done(null); return; }
    var out = document.createElement("canvas");
    out.width = gw * cs; out.height = gh * cs;
    var octx = out.getContext("2d");
    octx.fillStyle = "#f7f1e3";
    octx.fillRect(0, 0, out.width, out.height);
    for (var y = 0; y < gh; y++) {
      for (var x = 0; x < gw; x++) {
        var i = (y * gw + x) * 4;
        var r = data[i], g = data[i + 1], b = data[i + 2];
        var lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        var rad = cs * 0.60 * Math.pow(1 - lum, 0.85);
        if (rad < 0.55) continue;
        octx.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
        octx.beginPath();
        octx.arc(x * cs + cs / 2, y * cs + cs / 2, rad, 0, 6.2832);
        octx.fill();
      }
    }
    try { done(out.toDataURL("image/jpeg", 0.82)); } catch (e) { done(null); }
  }

  function runQueue() {
    if (queueRunning) return;
    var item = printQueue.shift();
    if (!item) return;
    queueRunning = true;
    var t0 = performance.now();
    halftoneURL(item, function (url) {
      var dt = performance.now() - t0;
      stats.genMs += dt; stats.genMax = Math.max(stats.genMax, dt);
      queueRunning = false;
      if (url && item.dataset.pxState === "printing") {
        item.dataset.pxOrig = item.currentSrc || item.src;
        item.src = url;
        item.dataset.pxState = "printed";
        stats.printed++;
        var fig = item.closest("figure");
        if (fig) fig.classList.add("px-printed");
        armDevelop(item);
      } else if (item.dataset.pxState === "printing") {
        item.dataset.pxState = "";
      }
      if (printQueue.length) {
        if (window.requestIdleCallback) requestIdleCallback(runQueue, { timeout: 400 });
        else setTimeout(runQueue, 60);
      }
    });
  }
  function queuePrint(img) {
    if (REDUCED) return;
    if (img.dataset.pxState) return;
    if (stats.printed + printQueue.length > 140) return;
    img.dataset.pxState = "printing";
    printQueue.push(img);
    runQueue();
  }

  var devIO = null;
  function develop(img) {
    if (img.dataset.pxState !== "printed") return;
    img.dataset.pxState = "developed";
    var orig = img.dataset.pxOrig;
    if (orig) img.src = orig;
    stats.developed++;
    var fig = img.closest("figure");
    if (fig) {
      fig.classList.remove("px-printed");
      fig.classList.add("px-dev");
      setTimeout(function () { fig.classList.remove("px-dev"); }, 950);
    }
    if (devIO) devIO.unobserve(img);
  }
  function armDevelop(img) {
    var fig = img.closest("figure") || img;
    fig.addEventListener("pointerenter", function () { develop(img); });
    fig.addEventListener("focusin", function () { develop(img); });
    if (!devIO) {
      devIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var im = e.target;
          setTimeout(function () {
            if (im.dataset.pxState === "printed") {
              var r = im.getBoundingClientRect();
              if (r.bottom > 0 && r.top < window.innerHeight) develop(im);
            }
          }, 550);
        });
      }, { threshold: 0.4 });
    }
    devIO.observe(img);
  }

  var nearIO = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var img = e.target;
      nearIO.unobserve(img);
      if (img.complete && img.naturalWidth) queuePrint(img);
      else img.addEventListener("load", function () { queuePrint(img); }, { once: true });
    });
  }, { rootMargin: "900px 0px" }) : null;

  function treat(img) {
    if (!img || img.dataset.pxTreat) return;
    if (!/assets-(xs|sm)-webp\//.test(img.getAttribute("src") || img.currentSrc || "")) {
      // src may not be set yet (deferred); watch for it below via MO.
    }
    img.dataset.pxTreat = "1";
    if (nearIO) nearIO.observe(img);
    else if (img.complete && img.naturalWidth) queuePrint(img);
  }

  var TARGET_SEL = "#wallStage figure img, #finStage figure img, .masonry figure img";
  function sweep() {
    document.querySelectorAll(TARGET_SEL).forEach(function (img) {
      treat(img);
      // The page itself recycles some tiles (finale field) by swapping src.
      // If a treated tile now shows a different real photo, reset it so the
      // new photo can print and develop in turn.
      var st = img.dataset.pxState;
      if ((st === "printed" || st === "developed") && img.currentSrc &&
          img.currentSrc.indexOf("data:") !== 0 && img.dataset.pxOrig &&
          img.currentSrc !== img.dataset.pxOrig) {
        img.dataset.pxState = "";
        img.dataset.pxOrig = "";
        var fig = img.closest("figure");
        if (fig) fig.classList.remove("px-printed");
        if (nearIO) nearIO.observe(img);
      }
    });
  }
  var mo = new MutationObserver(function () { sweep(); });
  ["wallStage", "finStage"].forEach(function (id) {
    var n = document.getElementById(id);
    if (n) mo.observe(n, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  });
  document.querySelectorAll(".masonry").forEach(function (n) {
    mo.observe(n, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  });
  sweep();
  window.addEventListener("load", sweep);


  /* ---------------- The Museum (v8, 2026-12-22) ----------------
     The corridor is gone. In its place: a free-roam photography
     museum, built to real gallery dimensions studied from TOP
     MUSEUM, The Photographers' Gallery, ICP, Fotografiska and the
     Kyoto Museum of Photography (DESIGN.md in
     photos-museum-v8-2026-12-22): a 6 m entrance hall, ten white-
     cube galleries — one per theme in the data's own `chapter`
     field — 3.6 m ceilings, every print centred at 1.45 m, track
     lighting at the 30-degree museum angle, oak and polished-
     concrete floors, a bench in every room, caption plates beside
     the prints, room plates and hanging signs for wayfinding.
     Movement is game grammar: left stick (or WASD) to walk, drag
     to look, walls collide. Two-stage tap is inherited from v7:
     first tap steps up to the print (caption card, NO ring),
     second tap opens the focus view; empty tap lets go.
     WebGL is required; without it the museum shows its reason
     instead of silently degrading (the owner lifted the v6/v7
     Canvas-2D fallback contract for this room). The main page —
     door, developing wall, crate — is untouched. */
  var CH_ORDER = ["sea", "city", "green", "still", "street", "animals", "fullsize", "sunset", "indoors", "night"];
  var CH_KEY = { sea: "chSea", city: "chCity", green: "chGreen", still: "chStill", street: "chStreet", animals: "chAnimals", fullsize: "chFull", sunset: "chSunset", indoors: "chIndoors", night: "chNight" };
  var stops = [];
  CH_ORDER.forEach(function (ch) {
    var list = PHOTOS.filter(function (p) { return p.chapter === ch; });
    if (list.length) stops.push({ ch: ch, list: list });
  });
  function chName(ch) {
    var S = window.__PW_STATICS__;
    return (S && S[CH_KEY[ch]]) || ch;
  }
  function i18nData() {
    var ALL = window.__PW_I18N_ALL__ || {};
    return ALL[LANG] || ALL.ja || {};
  }
  function prettyTag(p) {
    var d = i18nData();
    if (d.tags && d.tags[p.file]) return d.tags[p.file];
    return (p.tag || "").replace(/-/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function quoteFor(p) {
    var d = i18nData();
    return (d.quotes && d.quotes[p.file]) || "";
  }
  function lgURL(p) { return p.file.replace("assets/", "assets-lg-webp/").replace(/\.jpg$/i, ".webp"); }
  function smURL(p) { return p.file.replace("assets/", "assets-sm-webp/").replace(/\.jpg$/i, ".webp"); }
  function xsURL(p) { return p.file.replace("assets/", "assets-xs-webp/").replace(/\.jpg$/i, ".webp"); }

  /* ----- plan (metres; x east, z south) -----
     v13 grid: 3 cols x 4 rows of 12.8 x 10 m cells. Ten galleries
     keep their chapters (nature arc across the north rows, urban
     arc across the south rows); the entrance hall ("hall" in the
     code, as before) is the merged double cell at the south-east.
     The building is 38.4 x 40 m — aspect 0.96, a near-square, in
     place of the old 65.2 x 30.2 m strip. */
  var RW = 12.8, RD = 10, WT = 0.24;
  var CEIL_R = 3.6, CEIL_F = 4.2, CEIL_H = 6.0, EYE = 1.6, HANG = 1.45;
  var COLS = [-19.2, -6.4, 6.4, 19.2];        /* cell x edges */
  var ROWS = [-20, -10, 0, 10, 20];           /* cell z edges */
  var PLAN = [
    { ch: "still", col: 0, row: 0 }, { ch: "green", col: 1, row: 0 }, { ch: "animals", col: 2, row: 0 },
    { ch: "sea", col: 0, row: 1 }, { ch: "sunset", col: 1, row: 1 }, { ch: "indoors", col: 2, row: 1 },
    { ch: "city", col: 0, row: 2 }, { ch: "street", col: 1, row: 2 }, { ch: "fullsize", col: 2, row: 2 },
    { ch: "night", col: 0, row: 3 }
  ];
  var ROOMS = {};   /* ch -> room record */
  PLAN.forEach(function (pl, i) {
    var list = PHOTOS.filter(function (p) { return p.chapter === pl.ch; });
    var x0 = COLS[pl.col], x1 = COLS[pl.col + 1], z0 = ROWS[pl.row], z1 = ROWS[pl.row + 1];
    ROOMS[pl.ch] = {
      ch: pl.ch, num: i + 1, col: pl.col, row: pl.row, list: list,
      x0: x0, x1: x1, z0: z0, z1: z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2,
      ceil: pl.ch === "fullsize" ? CEIL_F : CEIL_R,
      prints: []
    };
  });
  /* the entrance hall: the merged south-east double cell */
  var HALL = { x0: COLS[1], x1: COLS[3], z0: ROWS[3], z1: ROWS[4], cx: (COLS[1] + COLS[3]) / 2, cz: (ROWS[3] + ROWS[4]) / 2 };
  function cellSpace(col, row) {
    if (row === 3 && col >= 1) return "hall";
    for (var i = 0; i < PLAN.length; i++) if (PLAN[i].col === col && PLAN[i].row === row) return PLAN[i].ch;
    return null;
  }
  function spaceRect(id) { return id === "hall" ? HALL : ROOMS[id]; }
  function spaceCeil(id) { return id === "hall" ? CEIL_H : ROOMS[id].ceil; }

  /* ----- doors: one centred on every shared wall (enfilade grid).
     axis "z": the door sits on a horizontal wall (constant z), its
     centre c is an x; axis "x": on a vertical wall, c is a z.
     Gallery-to-gallery doors are 1.2 m, hall doors 1.8 m. ----- */
  var DOORS = [];
  (function buildDoors() {
    var r, c, a, b;
    for (r = 0; r < 4; r++) for (c = 0; c < 2; c++) {           /* vertical shared walls */
      a = cellSpace(c, r); b = cellSpace(c + 1, r);
      if (!a || !b || a === b) continue;
      DOORS.push({ a: a, b: b, axis: "x", at: COLS[c + 1], c: (ROWS[r] + ROWS[r + 1]) / 2, w: (a === "hall" || b === "hall") ? 1.8 : 1.2, top: (a === "hall" || b === "hall") ? 2.6 : 2.4 });
    }
    for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) {           /* horizontal shared walls */
      a = cellSpace(c, r); b = cellSpace(c, r + 1);
      if (!a || !b || a === b) continue;
      DOORS.push({ a: a, b: b, axis: "z", at: ROWS[r + 1], c: (COLS[c] + COLS[c + 1]) / 2, w: (a === "hall" || b === "hall") ? 1.8 : 1.2, top: (a === "hall" || b === "hall") ? 2.6 : 2.4 });
    }
  })();
  function doorOther(D, id) { return D.a === id ? D.b : D.a; }
  /* the side of room R a door is on: "N" | "S" | "E" | "W" */
  function doorSide(R, D) {
    if (D.axis === "z") return D.at === R.z0 ? "N" : "S";
    return D.at === R.x0 ? "W" : "E";
  }
  function doorOnSide(R, side) {
    for (var i = 0; i < DOORS.length; i++) {
      var D = DOORS[i];
      if (D.a !== R.ch && D.b !== R.ch) continue;
      if (doorSide(R, D) !== side) continue;
      if (D.axis === "z" ? (D.c > R.x0 && D.c < R.x1) : (D.c > Math.min(R.z0, R.z1) && D.c < Math.max(R.z0, R.z1))) return D;
    }
    return null;
  }
  /* primary door of each gallery: the door the route from the
     hall reaches first (BFS over the door graph) — it carries the
     room's big plate and hanging sign, and the hang order starts
     on the wall opposite it. */
  var PRIMARY = {};
  (function computePrimary() {
    var prev = { hall: null }, q = ["hall"];
    while (q.length) {
      var cur = q.shift();
      DOORS.forEach(function (D) {
        var nxt = D.a === cur ? D.b : (D.b === cur ? D.a : null);
        if (!nxt || prev[nxt] !== undefined) return;
        prev[nxt] = { from: cur, door: D };
        q.push(nxt);
      });
    }
    PLAN.forEach(function (pl) { if (prev[pl.ch]) PRIMARY[pl.ch] = prev[pl.ch].door; });
  })();
  /* BFS route between two spaces, as a list of doors */
  function bfsRoute(from, to) {
    if (from === to) return [];
    var prev = {}; prev[from] = null;
    var q = [from];
    while (q.length) {
      var cur = q.shift();
      var found = false;
      DOORS.forEach(function (D) {
        var nxt = D.a === cur ? D.b : (D.b === cur ? D.a : null);
        if (!nxt || prev[nxt] !== undefined) return;
        prev[nxt] = { from: cur, door: D };
        if (nxt === to) found = true;
        q.push(nxt);
      });
      if (found) break;
    }
    if (prev[to] === undefined) return [];
    var doors = [], cur2 = to;
    while (cur2 !== from) { doors.unshift(prev[cur2].door); cur2 = prev[cur2].from; }
    return doors;
  }
  /* v14: wall tints are LINEAR vertex colours shown through the
     sRGB output encoding, so the old 0.93-0.97 values rendered at
     0.97-0.99 (blown white, no gradation). The values below land at
     a calm museum greige (about 0.74-0.80 displayed); the night
     gallery keeps its dark tone. Photo planes are untouched. */
  var WALL_TINT = {
    sea: [0.560, 0.585, 0.600], sunset: [0.600, 0.550, 0.500], night: [0.137, 0.137, 0.149],
    fullsize: [0.615, 0.605, 0.585]
  };
  function roomTint(ch) { return WALL_TINT[ch] || [0.585, 0.560, 0.510]; }

  /* ----- print layout: one row, centre 1.45 m, data order,
     walls filled far -> west -> east -> hall-side segments ----- */
  function layoutRoom(R) {
    var scale = R.ch === "fullsize" ? 1.55 : 1.0;
    function psize(p, f) {
      var asp = p.w / p.h, h;
      if (asp >= 1.15) h = 0.95; else if (asp <= 0.87) h = 1.30; else h = 1.08;
      h *= scale * f;
      return { w: Math.min(h * asp, 2.6 * scale), h: h };
    }
    /* v13: walls are built per side; a side with a door splits
       into two segments clear of it. Fill order keeps the old
       reading order — the wall opposite the primary door first,
       then the flanking walls, then the primary-door wall. */
    function sideWalls(side) {
      var D = doorOnSide(R, side), segs = [];
      if (side === "N" || side === "S") {
        var at = side === "N" ? R.z0 : R.z1, nz = side === "N" ? 1 : -1;
        if (!D) segs.push({ axis: "z", at: at, n: [0, nz], a: R.x0 + 0.4, b: R.x1 - 0.4 });
        else {
          segs.push({ axis: "z", at: at, n: [0, nz], a: R.x0 + 0.4, b: D.c - D.w / 2 - 0.35 });
          segs.push({ axis: "z", at: at, n: [0, nz], a: D.c + D.w / 2 + 0.35, b: R.x1 - 0.4 });
        }
      } else {
        var atx = side === "W" ? R.x0 : R.x1, nx = side === "W" ? 1 : -1;
        if (!D) segs.push({ axis: "x", at: atx, n: [nx, 0], a: R.z0 + 0.4, b: R.z1 - 0.4 });
        else {
          segs.push({ axis: "x", at: atx, n: [nx, 0], a: R.z0 + 0.4, b: D.c - D.w / 2 - 0.35 });
          segs.push({ axis: "x", at: atx, n: [nx, 0], a: D.c + D.w / 2 + 0.35, b: R.z1 - 0.4 });
        }
      }
      return segs;
    }
    var pd = PRIMARY[R.ch];
    var pSide = pd ? doorSide(R, pd) : "S";
    var OPP = { N: "S", S: "N", E: "W", W: "E" };
    var FLANKS = { N: ["W", "E"], S: ["W", "E"], E: ["N", "S"], W: ["N", "S"] };
    var walls = [];
    [OPP[pSide]].concat(FLANKS[pSide], [pSide]).forEach(function (s) {
      walls = walls.concat(sideWalls(s));
    });
    /* v12 (2026-12-23): spacing is redistributed so FRAMES can never
       touch. The old flow advanced by photo width + a fixed gap, but
       a frame is 0.30 m wider than its photo, so at the tight gap
       tiers (0.34 / 0.26) neighbouring frames overlapped by up to
       5 cm and caption plates ran into the next frame (mechanical
       full-count audit of the live layout: 98 frame-frame and 399
       plate-frame intersections). The assignment order and the wall
       each print hangs on are unchanged; what changes is only the
       spacing arithmetic: assignment now budgets a minimum photo
       gap of GAP (frame width + a plate-safe clearance), then each
       wall segment's leftover length is spread evenly over its
       spaces (segment ends included), so every frame gap is >=
       GAP - 0.30 = 0.16 m and every caption plate clears both its
       own frame and the next one. Rooms that cannot fit shrink in
       fine 0.97 steps (the full-size gallery included) instead of
       ever letting frames meet. */
    var GAP = 0.52, END = 0.36;   /* v14: GAP widened and both segment ends budgeted (END). END must cover the frame's 0.15 m overhang past the photo edge plus the 0.15 m plate plus clearance: the last print's plate space is END + space - 0.15 >= 0.21 m. (END = 0.21 failed this: 21 last-in-segment plates overlapped their own frames by ~0.04 m — geom audit of the first v14 build.) */
    function attempt(f) {
      var items = R.list.map(function (p) { var s2 = psize(p, f); return { p: p, w: s2.w, h: s2.h }; });
      var segs = walls.map(function () { return []; });
      var used = walls.map(function () { return 0; });
      var wi = 0;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        for (;;) {
          if (wi >= walls.length) return null;
          var need = it.w + (segs[wi].length ? GAP : 2 * END);
          if (used[wi] + need <= walls[wi].b - walls[wi].a + 1e-9) {
            segs[wi].push(it); used[wi] += need; break;
          }
          wi++;
        }
      }
      var out = [];
      segs.forEach(function (seg, si) {
        if (!seg.length) return;
        var W = walls[si], segLen = W.b - W.a;
        var totW = 0;
        seg.forEach(function (it2) { totW += it2.w; });
        var n = seg.length;
        var surplus = segLen - totW - (n - 1) * GAP - 2 * END;
        var space = surplus / (n + 1), gap = GAP + space, cur = W.a + END + space;
        seg.forEach(function (it2, ii) {
          var along = cur + it2.w / 2;
          var rec = { p: it2.p, w: it2.w, h: it2.h, wall: W, along: along, room: R.ch };
          if (W.axis === "z") { rec.x = along; rec.z = W.at; rec.nx = 0; rec.nz = W.n[1]; }
          else { rec.z = along; rec.x = W.at; rec.nx = W.n[0]; rec.nz = 0; }
          /* v14: the caption plate is centred in the free space on
             the print's right (bounded by the next frame's left edge,
             or by the segment end for the last print). Between frames
             the space is gap - 0.30 >= 0.22 m; at the segment end it
             is END + space - 0.15 >= 0.21 m, so the 0.15 m plate
             clears both neighbouring frames by >= 0.03 m, and with
             exactly one plate per space plates can never meet. */
          var frR = along + (it2.w + 0.30) / 2;
          var spR = (ii + 1 < n) ? (along + it2.w / 2 + gap - 0.15) : W.b;
          rec.plateC = (frR + spR) / 2;
          out.push(rec);
          cur += it2.w + gap;
        });
      });
      return out;
    }
    var placed = null, f = 1.0;
    while (!placed && f > 0.3) { placed = attempt(f); if (!placed) f *= 0.97; }
    R.prints = placed || [];
  }
  PLAN.forEach(function (pl) { layoutRoom(ROOMS[pl.ch]); });

  /* ----- DOM: overlay, HUD, focus (v7 classes kept) ----- */
  var mcss = [
    ".pxm-joy{position:absolute;z-index:6100;left:calc(20px + env(safe-area-inset-left,0px));bottom:calc(92px + env(safe-area-inset-bottom,0px));width:116px;height:116px;border-radius:50%;border:1.5px solid rgba(243,239,227,.4);background:rgba(16,12,9,.34);display:none;touch-action:none}",
    ".pxm-joy.on{display:block}",
    ".pxm-knob{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:rgba(243,239,227,.85);box-shadow:0 2px 10px rgba(0,0,0,.45)}",
    ".pxm-veil{position:absolute;inset:0;z-index:6200;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#14100d;color:#f3efe3;text-align:center;padding:24px}",
    ".pxm-veil[hidden]{display:none}",
    ".pxm-veil .pxm-msg{font-size:14.5px;line-height:1.8;max-width:52ch;letter-spacing:.04em}",
    ".pxm-veil .pxm-spin{width:34px;height:34px;border-radius:50%;border:3px solid rgba(243,239,227,.25);border-top-color:#f3efe3;animation:pxmspin 1s linear infinite}",
    "@keyframes pxmspin{to{transform:rotate(360deg)}}",
    ".pxm-brand{font-size:10.5px;font-weight:700;letter-spacing:.3em;opacity:.75;white-space:nowrap}",
    "@media (prefers-reduced-motion: reduce){.pxm-veil .pxm-spin{animation:none}}",
    /* v9: dash / jump buttons — a vertical stack on the right edge,
       clear of the caption bar (bottom centre), the hint pill and
       the joystick (bottom left). Shown on coarse pointers only,
       like the joystick; PC uses Shift / Space. */
    ".pxm-acts{position:absolute;z-index:6500;right:calc(20px + env(safe-area-inset-right,0px));bottom:calc(176px + env(safe-area-inset-bottom,0px));display:none;flex-direction:column;gap:12px;align-items:center;pointer-events:none}",
    ".pxm-joy::after{content:\"\";position:absolute;inset:-46px;border-radius:50%}",
    /* action buttons: jump is the primary, larger, lowest (closest to
       the right thumb's rest position); dash sits just above it.
       Portrait keeps the stack raised clear of the centred caption
       bar; landscape lays the pair in a row along the bottom-right
       thumb arc and narrows the caption bar so the two never meet. */
    "@media (orientation: landscape){.pxm-acts{flex-direction:row;align-items:flex-end;bottom:calc(14px + env(safe-area-inset-bottom,0px));right:calc(14px + env(safe-area-inset-right,0px))}.px-wcapbar{max-width:min(50vw,600px)}}",
    "@media (orientation: landscape) and (max-height:520px){.px-whint{top:calc(78px + env(safe-area-inset-top,0px))!important;bottom:auto!important}}",
    "@media (max-width:640px){.px-wtop{flex-wrap:wrap;gap:8px 10px;padding:calc(12px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) 12px calc(12px + env(safe-area-inset-left,0px))}.px-wcount{margin-left:0}}",
    ".pxm-acts.on{display:flex}",
    ".pxm-actbtn{appearance:none;pointer-events:auto;width:58px;height:58px;border-radius:50%;border:1.5px solid rgba(243,239,227,.4);background:rgba(16,12,9,.34);color:#f3efe3;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:none;padding:0}",
    ".pxm-actbtn svg{width:27px;height:27px;display:block}",
    ".pxm-actbtn.jump{width:74px;height:74px}",
    ".pxm-actbtn.jump svg{width:33px;height:33px}",
    ".pxm-actbtn.on{background:rgba(243,239,227,.88);color:#14100d}",
    ".pxm-actbtn:active{background:rgba(243,239,227,.88);color:#14100d}",
    ".pxm-actbtn:focus-visible{outline:2px solid #FF7C80;outline-offset:3px}",
    /* v9: fullscreen button shares the top bar's round-button shape */
    ".px-wclose svg{width:22px;height:22px;display:block}",
    /* v12 (2026-12-23): true fullscreen — the walk layer itself sits
       ABOVE every page chrome element (z-index 1000100 > the page's
       100002-100004 chrome cluster and the 99999 ptr indicator), so
       no top reserve is needed in any mode: opening the museum IS
       the fullscreen state (100dvw x 100dvh, page chrome invisible),
       whether or not the native Fullscreen API engages. The view
       layer is absolute inset:0, so the CANVAS itself — not just
       the overlay — spans the whole viewport including the safe
       areas; the museum's own top bar floats over the drawing as
       a gradient scrim (z 5500, under the detail view and map). */
    ".px-walk:fullscreen{padding-top:0}",
    ".px-walk{box-sizing:border-box;height:100svh;height:100dvh}",
    /* pseudo-fullscreen fallback (no native fullscreen API, e.g.
       iPhone Safari / in-app WebViews): the walk itself fills the
       real viewport, same 64px top reserve, controls stay inside */
    ".px-walk.px-fs-fake{position:fixed;inset:0;z-index:1000100;width:100dvw;height:100dvh;padding-top:0;background:#14100d}",
    "html.px-fs-lock,html.px-fs-lock body{overflow:hidden!important}",
    ".px-walk:-webkit-full-screen{padding-top:0}",
    /* v9: scroll/pinch can never become size — no scroll chaining
       and no gesture zoom anywhere on the walk overlay */
    ".px-walk{touch-action:none;overscroll-behavior:none}",
    /* v9 overlap fix (found by the v9 probe, latent since v8): on
       touch devices the hint pill's home at the bottom centre sits
       in the same band as the joystick's home (bottom left) — the
       two intersect whenever a hint is up. On coarse pointers the
       pill moves to the empty band under the top bar instead;
       desktop keeps the v8 placement (no stick, no buttons). */
    "@media (pointer: coarse){.px-whint{bottom:auto;top:calc(264px + env(safe-area-inset-top,0px))}.px-wcapbar.on ~ .px-whint{bottom:auto;top:calc(264px + env(safe-area-inset-top,0px))}}",
    "@media (pointer: coarse) and (max-width:640px){.px-whint{top:calc(298px + env(safe-area-inset-top,0px))}.px-wcapbar.on ~ .px-whint{top:calc(298px + env(safe-area-inset-top,0px))}}",
    /* v12: museum map — minimap top-left (player marker follows by
       transform only), full map with tappable works.
       v16 (2026-12-24): the minimap is a circle, matching the Art
       Museum — the marker's view fan already turns with the camera
       (rotate(-yaw) in this plan's (x, z) space). */
    ".pxm-minimap{position:absolute;z-index:5900;left:calc(12px + env(safe-area-inset-left,0px));top:calc(78px + env(safe-area-inset-top,0px));width:min(150px,34vw);aspect-ratio:1;background:rgba(16,12,9,.55);border:1px solid rgba(243,239,227,.28);border-radius:50%;overflow:hidden;padding:0;cursor:pointer}",
    ".pxm-minimap svg{display:block;width:100%;height:100%}",
    "@media (max-width:640px){.pxm-minimap{top:calc(112px + env(safe-area-inset-top,0px));width:min(140px,36vw)}}",
    ".pxm-fullmap{position:absolute;inset:0;z-index:6800;background:#130e07;display:flex;flex-direction:column;padding:calc(12px + env(safe-area-inset-top,0px)) calc(14px + env(safe-area-inset-right,0px)) calc(12px + env(safe-area-inset-bottom,0px)) calc(14px + env(safe-area-inset-left,0px));box-sizing:border-box}",
    ".pxm-fullmap[hidden]{display:none}",
    ".pxm-fm-head{display:flex;align-items:center;gap:12px;margin-bottom:8px}",
    ".pxm-fm-title{font-size:13px;font-weight:700;letter-spacing:.22em}",
    ".pxm-fm-close{margin-left:auto;flex:none;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center}",
    ".pxm-fm-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}",
    ".pxm-fm-stage svg{display:block;max-width:100%;max-height:100%}",
    "@media (orientation: landscape) and (max-height:520px){.pxm-minimap{width:104px;top:calc(84px + env(safe-area-inset-top,0px));left:calc(10px + env(safe-area-inset-left,0px))}.pxm-joy{width:96px;height:96px;left:calc(14px + env(safe-area-inset-left,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px))}.pxm-joy::after{inset:-30px}}",
    ".pxm-mapcard{margin-top:10px;background:rgba(243,239,227,.06);border:1px solid rgba(243,239,227,.16);border-radius:14px;padding:12px 16px;display:flex;align-items:center;gap:14px}",
    ".pxm-mapcard[hidden]{display:none}",
    ".pxm-mc-name{font-size:15px;font-weight:700;letter-spacing:.03em}",
    ".pxm-mc-sub{font-size:11.5px;opacity:.7;letter-spacing:.14em;margin-top:3px}",
    ".pxm-mc-go{margin-left:auto;flex:none;appearance:none;border:1px solid rgba(243,239,227,.5);background:#f3efe3;color:#14100d;font:inherit;font-size:12.5px;font-weight:700;letter-spacing:.08em;padding:11px 18px;border-radius:99px;cursor:pointer;white-space:nowrap}"
  ].join("");
  var mStyle = document.createElement("style");
  mStyle.id = "pxm-css";
  mStyle.textContent = mcss;
  document.head.appendChild(mStyle);

  /* v9 button icons: flat line SVGs in currentColor (no emoji) */
  var SVG_FS_IN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V5a1 1 0 0 1 1-1h4"/><path d="M20 9V5a1 1 0 0 0-1-1h-4"/><path d="M4 15v4a1 1 0 0 0 1 1h4"/><path d="M20 15v4a1 1 0 0 1-1 1h-4"/></svg>';
  var SVG_FS_OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v4a1 1 0 0 1-1 1H4"/><path d="M15 4v4a1 1 0 0 0 1 1h4"/><path d="M9 20v-4a1 1 0 0 0-1-1H4"/><path d="M15 20v-4a1 1 0 0 1 1-1h4"/></svg>';
  var SVG_DASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8h8"/><path d="M1 12h11"/><path d="M2 16h8"/><path d="M16 5l6 7-6 7"/></svg>';
  var SVG_JUMP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V5"/><path d="M6 11l6-6 6 6"/><path d="M4 21h16"/></svg>';

  var walk = el("section", "px-walk");
  walk.id = "walkMode";
  walk.hidden = true;
  walk.setAttribute("role", "dialog");
  walk.setAttribute("aria-modal", "true");
  var wTop = el("div", "px-wtop");
  var wBrand = el("div");
  var wBrandName = el("div", "px-wstop", "ALL THE PHOTOS");
  var wBrandSub = el("div", "pxm-brand", t("musSub"));
  wBrand.appendChild(wBrandName); wBrand.appendChild(wBrandSub);
  var wStop = el("div", "px-wstop");
  var wName = el("div", "px-wname");
  var wCount = el("div", "px-wcount");
  var wClose = el("button", "px-wclose", "✕");
  wClose.type = "button";
  wClose.setAttribute("aria-label", t("close"));
  var fsBtn = el("button", "px-wclose");
  fsBtn.type = "button";
  fsBtn.id = "pxFsBtn";
  fsBtn.innerHTML = SVG_FS_IN;
  fsBtn.setAttribute("aria-label", t("full"));
  wTop.appendChild(wBrand); wTop.appendChild(wStop); wTop.appendChild(wName); wTop.appendChild(wCount); wTop.appendChild(fsBtn); wTop.appendChild(wClose);
  var wView = el("div", "px-wview");
  var wScene = el("div", "px-wscene");
  var glHost = el("div");
  glHost.style.cssText = "position:absolute;inset:0;";
  wScene.appendChild(glHost);
  wView.appendChild(wScene);
  wView.appendChild(el("div", "px-wfog"));
  var wCapBar = el("div", "px-wcapbar");
  var wCap = el("div", "px-wcap");
  var wQuote = el("div", "px-wquote");
  wCapBar.appendChild(wCap); wCapBar.appendChild(wQuote);
  wView.appendChild(wCapBar);
  var wHint = el("div", "px-whint", t("musHint"));
  wView.appendChild(wHint);
  var joy = el("div", "pxm-joy");
  var knob = el("div", "pxm-knob");
  joy.appendChild(knob);
  wView.appendChild(joy);
  /* v9: dash (hold) + jump buttons, right edge */
  var acts = el("div", "pxm-acts");
  var dashBtn = el("button", "pxm-actbtn");
  dashBtn.type = "button";
  dashBtn.id = "pxDashBtn";
  dashBtn.innerHTML = SVG_DASH;
  dashBtn.setAttribute("aria-label", t("dash"));
  var jumpBtn = el("button", "pxm-actbtn jump");
  jumpBtn.type = "button";
  jumpBtn.id = "pxJumpBtn";
  jumpBtn.innerHTML = SVG_JUMP;
  jumpBtn.setAttribute("aria-label", t("jump"));
  acts.appendChild(dashBtn); acts.appendChild(jumpBtn);
  wView.appendChild(acts);
  var wFocus = el("div", "px-wfocus");
  wFocus.hidden = true;
  var fClose = el("button", "px-wclose", "✕");
  fClose.type = "button";
  fClose.setAttribute("aria-label", t("close"));
  var fMat = el("div", "px-wmat");
  var fImg = el("img");
  fImg.alt = "";
  fMat.appendChild(fImg);
  var fCap = el("div", "px-wcap");
  var fQuote = el("div", "px-wquote");
  wFocus.appendChild(fClose); wFocus.appendChild(fMat); wFocus.appendChild(fCap); wFocus.appendChild(fQuote);
  wView.appendChild(wFocus);
  var loadVeil = el("div", "pxm-veil");
  var spin = el("div", "pxm-spin");
  var loadMsg = el("div", "pxm-msg", t("preparing"));
  loadVeil.appendChild(spin); loadVeil.appendChild(loadMsg);
  loadVeil.hidden = true;
  wView.appendChild(loadVeil);
  var errVeil = el("div", "pxm-veil");
  var errMsg = el("div", "pxm-msg", "");
  var errBtn = el("button", "px-btn solid", t("close"));
  errBtn.type = "button";
  errVeil.appendChild(errMsg); errVeil.appendChild(errBtn);
  errVeil.hidden = true;
  wView.appendChild(errVeil);
  wView.appendChild(wTop);
  walk.appendChild(wView);
  document.body.appendChild(walk);
  errBtn.addEventListener("click", function () { closeWalk(); });


  /* ----- v12: museum map — minimap + full map + glide travel -----
     The plan is drawn from the layout data itself (ROOMS / PLAN /
     R.prints), so the map can never disagree with the building.
     The minimap marker follows the camera by transform only.
     Travel is a glide along the hall axis and the room lanes —
     never a warp, never through a wall or a bench — and walking
     input is locked while it runs. Works already focused once
     change colour on the map. */
  var mapBuilt = false, mapOpen = false, mapSelRec = null, mapDots = [];
  var miniMapEl = null, miniMarker = null, fullMapEl = null, fullSvg = null, fullMarker = null;
  var mapCardEl = null, mapCardName = null, mapCardSub = null, mapGoBtn = null, fmTitle = null;
  var mapLabelEls = [];
  var SVGNS = "http://www.w3.org/2000/svg";
  var PLAN_BOUNDS = { x0: -19.6, x1: 19.6, z0: -20.4, z1: 20.4 };
  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function refreshCtrls() {
    var show = COARSE && M.open && !M.orb && !M.travel && !M.focus;
    joy.classList.toggle("on", !!show);
    acts.classList.toggle("on", !!show);
  }
  function buildPlanSvg(withDots, withLabels) {
    var svg = svgEl("svg", { viewBox: PLAN_BOUNDS.x0 + " " + PLAN_BOUNDS.z0 + " " + (PLAN_BOUNDS.x1 - PLAN_BOUNDS.x0) + " " + (PLAN_BOUNDS.z1 - PLAN_BOUNDS.z0), "aria-hidden": "true" });
    function centerChip(cx, cz, roomKey, go) {
      var g2 = svgEl("g", { "class": "pxm-center-chip", "data-room": roomKey, style: "cursor:pointer" });
      g2.appendChild(svgEl("circle", { cx: cx, cy: cz, r: 1.05, fill: "rgba(20,16,13,.55)", stroke: "rgba(243,239,227,.55)", "stroke-width": 0.09 }));
      g2.appendChild(svgEl("circle", { cx: cx, cy: cz, r: 0.46, fill: "none", stroke: "rgba(243,239,227,.9)", "stroke-width": 0.11 }));
      g2.appendChild(svgEl("circle", { cx: cx, cy: cz, r: 0.15, fill: "rgba(243,239,227,.95)" }));
      g2.addEventListener("click", function (e) { e.stopPropagation(); go(); });
      return g2;
    }
    var hallRect = svgEl("rect", { x: HALL.x0, y: HALL.z0, width: HALL.x1 - HALL.x0, height: HALL.z1 - HALL.z0, fill: "rgba(243,239,227,.10)", stroke: "rgba(243,239,227,.45)", "stroke-width": 0.14 });
    if (withLabels) {
      hallRect.setAttribute("class", "pxm-room-cell"); hallRect.setAttribute("data-room", "hall");
      hallRect.style.cursor = "pointer";
      hallRect.addEventListener("click", function () { travelToRoomCenter(HALL, true); });
    }
    svg.appendChild(hallRect);
    if (withLabels) svg.appendChild(centerChip(HALL.cx, HALL.cz, "hall", function () { travelToRoomCenter(HALL, true); }));
    PLAN.forEach(function (pl) {
      var R = ROOMS[pl.ch];
      var zA = Math.min(R.z0, R.z1), zB = Math.max(R.z0, R.z1);
      var roomRect = svgEl("rect", { x: R.x0, y: zA, width: R.x1 - R.x0, height: zB - zA, fill: "rgba(243,239,227,.16)", stroke: "rgba(243,239,227,.45)", "stroke-width": 0.14 });
      if (withLabels) {
        roomRect.setAttribute("class", "pxm-room-cell"); roomRect.setAttribute("data-room", pl.ch);
        roomRect.style.cursor = "pointer";
        roomRect.addEventListener("click", function () { travelToRoomCenter(R, false); });
      }
      svg.appendChild(roomRect);
      /* door marks are drawn once from DOORS, after this loop */
      if (withLabels) {
        var tx = svgEl("text", { x: R.cx, y: R.cz - 0.4, "text-anchor": "middle", fill: "rgba(243,239,227,.88)", "font-size": 1.55, "font-weight": 700, "letter-spacing": ".08em", style: "cursor:pointer" });
        tx.textContent = t("galleryWord") + " " + R.num;
        tx.addEventListener("click", function () { travelToRoomCenter(R, false); });
        svg.appendChild(tx);
        mapLabelEls.push({ el: tx, kind: "num", ch: pl.ch });
        var tx2 = svgEl("text", { x: R.cx, y: R.cz + 1.5, "text-anchor": "middle", fill: "rgba(243,239,227,.65)", "font-size": 1.3, "letter-spacing": ".05em", style: "cursor:pointer" });
        tx2.textContent = chName(pl.ch);
        tx2.addEventListener("click", function () { travelToRoomCenter(R, false); });
        svg.appendChild(tx2);
        mapLabelEls.push({ el: tx2, kind: "name", ch: pl.ch });
        svg.appendChild(centerChip(R.cx, R.cz + 3.1, pl.ch, function () { travelToRoomCenter(R, false); }));
      }
      if (withDots) {
        R.prints.forEach(function (rec) {
          var c = svgEl("circle", { cx: rec.x + rec.nx * 0.55, cy: rec.z + rec.nz * 0.55, r: 0.42, fill: "rgba(243,239,227,.75)", stroke: "rgba(20,16,13,.6)", "stroke-width": 0.08, "data-file": rec.p.file, style: "cursor:pointer" });
          c.addEventListener("click", function (e) { e.stopPropagation(); mapSelectDot(rec); });
          svg.appendChild(c);
          mapDots.push({ rec: rec, el: c });
        });
      }
    });
    DOORS.forEach(function (D) {
      if (D.axis === "z") svg.appendChild(svgEl("rect", { x: D.c - D.w / 2, y: D.at - 0.14, width: D.w, height: 0.28, fill: "rgba(13,10,7,.95)" }));
      else svg.appendChild(svgEl("rect", { x: D.at - 0.14, y: D.c - D.w / 2, width: 0.28, height: D.w, fill: "rgba(13,10,7,.95)" }));
    });
    var g = svgEl("g", { "pointer-events": "none" });
    g.appendChild(svgEl("path", { d: "M0,0 L-1.5,-3.4 A3.65,3.65 0 0 1 1.5,-3.4 Z", fill: "rgba(255,124,128,.30)" }));
    g.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 0.55, fill: "#FF7C80", stroke: "#14100d", "stroke-width": 0.12 }));
    svg.appendChild(g);
    return { svg: svg, marker: g };
  }
  function buildMaps() {
    if (mapBuilt) return;
    mapBuilt = true;
    miniMapEl = el("div", "pxm-minimap");
    miniMapEl.setAttribute("role", "button");
    miniMapEl.setAttribute("aria-label", t("dirTitle"));
    var mini = buildPlanSvg(false, false);
    miniMapEl.appendChild(mini.svg);
    miniMarker = mini.marker;
    miniMapEl.addEventListener("click", function () { openMap(); });
    wView.appendChild(miniMapEl);
    fullMapEl = el("div", "pxm-fullmap");
    fullMapEl.hidden = true;
    var head = el("div", "pxm-fm-head");
    fmTitle = el("div", "pxm-fm-title", t("dirTitle"));
    var fmClose = el("button", "pxm-fm-close", "\u2715");
    fmClose.type = "button";
    fmClose.setAttribute("aria-label", t("close"));
    fmClose.addEventListener("click", function () { closeMap(); });
    head.appendChild(fmTitle); head.appendChild(fmClose);
    var stage = el("div", "pxm-fm-stage");
    var full = buildPlanSvg(true, true);
    fullSvg = full.svg; fullMarker = full.marker;
    stage.appendChild(fullSvg);
    mapCardEl = el("div", "pxm-mapcard");
    mapCardEl.hidden = true;
    var mcTxt = el("div");
    mapCardName = el("div", "pxm-mc-name");
    mapCardSub = el("div", "pxm-mc-sub");
    mcTxt.appendChild(mapCardName); mcTxt.appendChild(mapCardSub);
    mapGoBtn = el("button", "pxm-mc-go", t("goWork"));
    mapGoBtn.type = "button";
    mapGoBtn.addEventListener("click", function () { if (mapSelRec) travelToPrint(mapSelRec); });
    mapCardEl.appendChild(mcTxt); mapCardEl.appendChild(mapGoBtn);
    fullMapEl.appendChild(head); fullMapEl.appendChild(stage); fullMapEl.appendChild(mapCardEl);
    wView.appendChild(fullMapEl);
    fullSvg.addEventListener("click", function (e) { onMapTap(e); });
    updateMapMarker();
  }
  function updateMapMarker() {
    if (!mapBuilt) return;
    var deg = -M.yaw * 180 / Math.PI;
    var tr = "translate(" + M.x + " " + M.z + ") rotate(" + deg + ")";
    if (miniMarker) miniMarker.setAttribute("transform", tr);
    if (mapOpen && fullMarker) fullMarker.setAttribute("transform", tr);
  }
  function openMap() {
    if (!mapBuilt || mapOpen || M.orb || M.focus || M.travel || !M.open) return;
    mapDots.forEach(function (d) { d.el.setAttribute("fill", M.visited[d.rec.p.file] ? "#FF7C80" : "rgba(243,239,227,.75)"); });
    mapOpen = true;
    fullMapEl.hidden = false;
    updateMapMarker();
  }
  function closeMap() {
    mapOpen = false;
    if (fullMapEl) fullMapEl.hidden = true;
    mapSelRec = null;
    if (mapCardEl) mapCardEl.hidden = true;
  }
  function mapSelectDot(rec) {
    mapSelRec = rec;
    mapDots.forEach(function (d) {
      d.el.setAttribute("stroke", d.rec === rec ? "#FF7C80" : "rgba(20,16,13,.6)");
      d.el.setAttribute("stroke-width", d.rec === rec ? 0.22 : 0.08);
    });
    mapCardName.textContent = prettyTag(rec.p);
    var R = ROOMS[rec.room];
    mapCardSub.textContent = t("galleryWord") + " " + (R ? R.num : "") + " \u00B7 " + chName(rec.room);
    mapCardEl.hidden = false;
  }
  function onMapTap(e) {
    if (!fullSvg || !fullSvg.getScreenCTM) return;
    var pt = fullSvg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    var mtx = fullSvg.getScreenCTM();
    if (!mtx) return;
    var p = pt.matrixTransform(mtx.inverse());
    var room = roomAt(p.x, p.y), tx, tz;
    if (room === "hall") {
      tx = Math.max(HALL.x0 + 0.55, Math.min(HALL.x1 - 0.55, p.x));
      tz = Math.max(HALL.z0 + 0.55, Math.min(HALL.z1 - 0.55, p.y));
    } else if (ROOMS[room]) {
      var R = ROOMS[room];
      tx = Math.max(R.x0 + 0.55, Math.min(R.x1 - 0.55, p.x));
      tz = Math.max(Math.min(R.z0, R.z1) + 0.55, Math.min(Math.max(R.z0, R.z1) - 0.55, p.y));
    } else return;
    travelTo(tx, tz, null);
  }
  function refreshMapText() {
    if (!mapBuilt) return;
    if (fmTitle) fmTitle.textContent = t("dirTitle");
    if (mapGoBtn) mapGoBtn.textContent = t("goWork");
    if (miniMapEl) miniMapEl.setAttribute("aria-label", t("dirTitle"));
    mapLabelEls.forEach(function (L) {
      var R = ROOMS[L.ch];
      L.el.textContent = L.kind === "num" ? (t("galleryWord") + " " + R.num) : chName(L.ch);
    });
    if (mapSelRec) mapSelectDot(mapSelRec);
  }
  /* travel: glide routes through the door graph (BFS), never a
     warp, never through a wall or a piece of furniture — the
     detour pass below steers segments around the same collider
     boxes (BOXES) that stop the walking visitor. */
  function glideBoxes() { return BOXES; }
  function segHitsBox(ax, az, bx, bz, b, pad) {
    var steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2));
    for (var i = 0; i <= steps; i++) {
      var x = ax + (bx - ax) * i / steps, z = az + (bz - az) * i / steps;
      if (x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad) return true;
    }
    return false;
  }
  function planPath(tx, tz, tRoom) {
    /* a point 1.35 m inside space id from door D */
    function doorIn(D, id) {
      var S = spaceRect(id);
      if (D.axis === "z") return { x: D.c, z: D.at + (S.cz > D.at ? 1.35 : -1.35) };
      return { x: D.at + (S.cx > D.at ? 1.35 : -1.35), z: D.c };
    }
    var pts = [{ x: M.x, z: M.z }];
    var curRoom = roomAt(M.x, M.z) || "hall";
    var destRoom = tRoom || roomAt(tx, tz) || curRoom;
    if (destRoom !== curRoom) {
      var route = bfsRoute(curRoom, destRoom), cur = curRoom;
      route.forEach(function (D) {
        pts.push(doorIn(D, cur));
        cur = doorOther(D, cur);
        pts.push(doorIn(D, cur));
      });
    }
    pts.push({ x: tx, z: tz });
    var out = [pts[0]];
    pts.forEach(function (p) { var q = out[out.length - 1]; if (Math.hypot(p.x - q.x, p.z - q.z) > 0.05) out.push(p); });
    var boxes = glideBoxes();
    for (var pass = 0; pass < 2; pass++) {
      var res = [out[0]], changed = false;
      for (var i = 1; i < out.length; i++) {
        var a = res[res.length - 1], b = out[i], det = null;
        for (var bi = 0; bi < boxes.length; bi++) {
          var bx = boxes[bi];
          if (segHitsBox(a.x, a.z, b.x, b.z, bx, 0.5)) {
            var mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
            if ((bx.x1 - bx.x0) >= (bx.z1 - bx.z0)) {
              var sideZ = mz >= (bx.z0 + bx.z1) / 2 ? 1 : -1;
              det = { x: mx, z: (bx.z0 + bx.z1) / 2 + sideZ * ((bx.z1 - bx.z0) / 2 + 0.8) };
            } else {
              var sideX = mx >= (bx.x0 + bx.x1) / 2 ? 1 : -1;
              det = { x: (bx.x0 + bx.x1) / 2 + sideX * ((bx.x1 - bx.x0) / 2 + 0.8), z: mz };
            }
            break;
          }
        }
        if (det) { res.push(det); changed = true; }
        res.push(b);
      }
      out = res;
      if (!changed) break;
    }
    return out;
  }
  function queueGlides(segs, onDone) {
    if (!segs || !segs.length) { if (onDone) onDone(); return; }
    M.travel = { segs: segs.slice(), onDone: onDone || null };
    M.glide = null;
    advanceTravel();
    refreshCtrls();
  }
  function advanceTravel() {
    if (!M.travel) return;
    var sg = M.travel.segs.shift();
    if (sg) { M.glide = sg; return; }
    var cb = M.travel.onDone;
    M.travel = null;
    refreshCtrls();
    if (cb) cb();
  }
  function travelTo(tx, tz, rec, faceYaw) {
    closeMap();
    if (M.orb) M.orb = null;
    if (M.sel) deselect();
    M.preFocus = { x: M.x, z: M.z, yaw: M.yaw, pitch: M.pitch };
    var pts = planPath(tx, tz, rec ? rec.room : roomAt(tx, tz));
    var segs = [], yaw = M.yaw;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i];
      var dx = b.x - a.x, dz = b.z - a.z, dist = Math.hypot(dx, dz);
      if (dist < 0.05) continue;
      var y1 = (i === pts.length - 1 && rec) ? Math.atan2(rec.nx, rec.nz) : (i === pts.length - 1 && faceYaw != null ? faceYaw : Math.atan2(-dx, -dz));
      segs.push({ x0: a.x, z0: a.z, y0: yaw, p0: i === 1 ? M.pitch : 0, x1: b.x, z1: b.z, y1: y1, p1: 0, t: 0, dur: Math.max(0.3, Math.min(3.0, dist / 3.4)) });
      yaw = y1;
    }
    queueGlides(segs, rec ? function () { enterFocus(rec, false); } : null);
  }
  function travelToPrint(rec) {
    travelTo(rec.x + rec.nx * 1.18, rec.z + rec.nz * 1.18, rec);
  }
  /* v14: room-centre travel from the full map — glide to the room's
     geometric centre and stop facing the room's main hang wall (the
     wall opposite its primary door); the hall faces the galleries. */
  function travelToRoomCenter(R2, isHall) {
    var faceYaw = 0;
    if (!isHall) {
      var pd = PRIMARY[R2.ch];
      var pSide = pd ? doorSide(R2, pd) : "S";
      var opp = { N: "S", S: "N", E: "W", W: "E" }[pSide];
      faceYaw = { N: 0, S: Math.PI, W: Math.PI / 2, E: -Math.PI / 2 }[opp];
    }
    travelTo(R2.cx, R2.cz, null, faceYaw);
  }

  /* ----- state ----- */
  var M = {
    open: false, savedY: 0, built: false, building: false, failed: "",
    x: -4.0, z: 16.4, yaw: -Math.PI / 2, pitch: 0, vx: 0, vz: 0,
    room: "hall", sel: null, focus: null, glide: null, hinted: false,
    keys: {}, joyOn: false, joyX: 0, joyY: 0, lastRoom: "",
    dashBtn: false, shift: false, dash: false, vy: 0, yOff: 0, fs: false,
    /* v12: focus orbit (MEDICINE-map grammar after the first tap),
       map travel glides, visited works, pre-focus walk pose */
    orb: null, orbHinted: false, travel: null, visited: {},
    preFocus: null, lastEmptyTap: null, emptyTapTimer: 0
  };
  window.__PX_WALK__ = { engine: "idle", fps: 0, open: false, room: "hall", sel: null, focus: null, hitAt: null };

  function roomAt(x, z) {
    if (z >= HALL.z0 && z <= HALL.z1 && x >= HALL.x0 && x <= HALL.x1) return "hall";
    for (var i = 0; i < PLAN.length; i++) {
      var R = ROOMS[PLAN[i].ch];
      if (x >= R.x0 && x <= R.x1 && z >= Math.min(R.z0, R.z1) && z <= Math.max(R.z0, R.z1)) return R.ch;
    }
    return M.room;
  }
  function refreshHud() {
    if (M.room === "hall") {
      wStop.textContent = t("hallName");
      wName.textContent = t("musSub");
      wCount.textContent = PHOTOS.length + " " + t("worksWord");
    } else {
      var R = ROOMS[M.room];
      wStop.textContent = t("galleryWord") + " " + R.num;
      wName.textContent = chName(R.ch);
      wCount.textContent = R.list.length + " " + t("worksWord");
    }
    window.__PX_WALK__.room = M.room;
  }
  var hintTimer = 0;
  function showHint(txt, ms) {
    wHint.textContent = txt;
    wHint.classList.remove("gone");
    clearTimeout(hintTimer);
    if (ms) hintTimer = setTimeout(function () { wHint.classList.add("gone"); }, ms);
  }

  /* ----- three.js scene ----- */
  var THREE = null, renderer = null, scene = null, camera = null, rayc = null;
  var photoMeshes = [];            /* raycast targets */
  var fxTick = null;               /* v16: per-frame FX hook (hall dust) */
  var printByFile = {};
  var signRedraws = [];            /* {tex, canvas, draw()} language-follow signs */
  var plateAtlases = [];           /* per-room caption-plate atlases */
  var SEGS = [];                   /* collision segments {x0,z0,x1,z1} */
  var BOXES = [];                  /* collision AABBs {x0,x1,z0,z1} */

  function Batch() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; this.v = 0; }
  Batch.prototype.quad = function (a, b, c, d, nx, ny, nz, col) {
    var P = this.p, N = this.n, C = this.c, U = this.u, I = this.i, v = this.v, k;
    var pts = [a, b, c, d];
    /* faithfulness fix (2026-12-24 audit): UVs were all (0,0), which
       made any surface texture sample a single texel. Real 0..1 UVs
       per quad let the wood batch carry an actual grain map; batches
       without maps are unaffected. */
    for (k = 0; k < 4; k++) { P.push(pts[k][0], pts[k][1], pts[k][2]); N.push(nx, ny, nz); C.push(col[0], col[1], col[2]); U.push(k === 1 || k === 2 ? 1 : 0, k >= 2 ? 1 : 0); }
    I.push(v, v + 1, v + 2, v, v + 2, v + 3);
    this.v += 4;
  };
  Batch.prototype.box = function (cx, cy, cz, sx, sy, sz, col) {
    var x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, col);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, col);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, col);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, col);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, col);
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, col);
  };
  Batch.prototype.build = function (mat) {
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.u, 2));
    g.setIndex(this.i);
    var m = new THREE.Mesh(g, mat);
    m.matrixAutoUpdate = false;
    return m;
  };

  /* v15 quality: material-class batching. The architecture Batch is
     split by the material colour each box was built with, so walls /
     frames stay matte, oak gets a satin roughness, steel / brass /
     track become true metal (reflections come from the environment
     map, not the colour) and glass becomes low-roughness glass.
     Geometry, colours, layout and colliders are unchanged. */
  /* v16 dream: plaster walls. Batch UVs are 0..1 per quad, which would
     stretch a grain texture differently on every wall; the plaster
     batch derives UVs from world coordinates instead, so the fine
     trowel grain has one true scale everywhere it is used. */
  function PlasterBatch() { Batch.call(this); }
  PlasterBatch.prototype = Object.create(Batch.prototype);
  PlasterBatch.prototype.quad = function (a, b, c, d, nx, ny, nz, col) {
    Batch.prototype.quad.call(this, a, b, c, d, nx, ny, nz, col);
    var pts = [a, b, c, d], S = 0.5, base = this.u.length - 8, k, p, u, v;
    for (k = 0; k < 4; k++) {
      p = pts[k];
      if (Math.abs(nx) > 0.5) { u = p[2]; v = p[1]; }
      else if (Math.abs(ny) > 0.5) { u = p[0]; v = p[2]; }
      else { u = p[0]; v = p[1]; }
      this.u[base + k * 2] = u * S; this.u[base + k * 2 + 1] = v * S;
    }
  };
  function plasterBump() {
    try {
      var cv = document.createElement("canvas"); cv.width = cv.height = 256;
      var g = cv.getContext("2d");
      g.fillStyle = "#8a8a8a"; g.fillRect(0, 0, 256, 256);
      var sd = 918273;
      function rnd() { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }
      var i, x, y, r, gr, v2;
      for (i = 0; i < 260; i++) {          /* broad trowel clouds */
        x = rnd() * 256; y = rnd() * 256; r = 18 + rnd() * 54;
        gr = g.createRadialGradient(x, y, 0, x, y, r);
        v2 = rnd() > 0.5 ? "255,255,255" : "0,0,0";
        gr.addColorStop(0, "rgba(" + v2 + "," + (0.028 + rnd() * 0.03) + ")");
        gr.addColorStop(1, "rgba(" + v2 + ",0)");
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
      }
      for (i = 0; i < 3800; i++) {         /* fine grain */
        var gv = 108 + Math.floor(rnd() * 44);
        g.fillStyle = "rgba(" + gv + "," + gv + "," + gv + ",0.10)";
        g.fillRect(rnd() * 256, rnd() * 256, 2.2, 2.2);
      }
      var tx = new THREE.CanvasTexture(cv);
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      return tx;
    } catch (e) { return null; }
  }
  function MatBatch() { this.matte = new Batch(); this.wood = new Batch(); this.metal = new Batch(); this.glass = new Batch(); this.plaster = new PlasterBatch(); }
  MatBatch.prototype.wallBox = function (cx, cy, cz, sx, sy, sz, col) { this.plaster.box(cx, cy, cz, sx, sy, sz, col); };
  MatBatch.prototype.pQuad = function (a, b, c, d, nx, ny, nz, col) { this.plaster.quad(a, b, c, d, nx, ny, nz, col); };
  MatBatch.prototype.route = function (col) {
    if (col === COL.steel || col === COL.gold || col === COL.track) return this.metal;
    if (col === COL.oak) return this.wood;
    if (col === COL.glass) return this.glass;
    return this.matte;
  };
  MatBatch.prototype.box = function (cx, cy, cz, sx, sy, sz, col) { this.route(col).box(cx, cy, cz, sx, sy, sz, col); };
  MatBatch.prototype.quad = function (a, b, c, d, nx, ny, nz, col) { this.route(col).quad(a, b, c, d, nx, ny, nz, col); };
  /* faithfulness fix (2026-12-24 audit): the oak batch was colour +
     roughness only — no grain. Near-neutral wavy grain + a knot,
     multiplied by the settled oak vertex colour. */
  function woodGrainMaps() {
    try {
      var cv = document.createElement("canvas"); cv.width = cv.height = 256;
      var g = cv.getContext("2d");
      g.fillStyle = "#f4ead9"; g.fillRect(0, 0, 256, 256);
      var sd = 424243;
      function rnd() { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }
      for (var i = 0; i < 44; i++) {
        var y0 = rnd() * 256, amp = 1 + rnd() * 2.6, per = 60 + rnd() * 120, ph = rnd() * 6.28;
        g.strokeStyle = "rgba(150,108,64," + (0.10 + rnd() * 0.16) + ")";
        g.lineWidth = 0.7 + rnd() * 1.6;
        g.beginPath();
        for (var x = 0; x <= 256; x += 8) { var yy = y0 + Math.sin(ph + x / per * 6.28) * amp; if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy); }
        g.stroke();
      }
      var kx = 52 + rnd() * 150, ky = 52 + rnd() * 150;
      for (var r = 8; r > 1; r -= 1.5) {
        g.strokeStyle = "rgba(140,100,58," + (0.12 + (8 - r) * 0.03) + ")";
        g.lineWidth = 1.0;
        g.beginPath(); g.ellipse(kx, ky, r * 1.3, r * 0.66, 0, 0, 6.29); g.stroke();
      }
      var map = new THREE.CanvasTexture(cv);
      map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding; map.anisotropy = 4;
      var bmp = new THREE.CanvasTexture(cv);
      bmp.wrapS = bmp.wrapT = THREE.RepeatWrapping;
      return { map: map, bump: bmp };
    } catch (e) { return null; }
  }
  MatBatch.prototype.buildInto = function (scn) {
    var wg = woodGrainMaps();
    var pb = plasterBump();
    var plasterParams = { vertexColors: true, side: THREE.DoubleSide, roughness: 0.94, metalness: 0.0 };
    if (pb) { plasterParams.bumpMap = pb; plasterParams.bumpScale = 0.018; }
    var woodParams = { vertexColors: true, side: THREE.DoubleSide, roughness: 0.58, metalness: 0.0 };
    if (wg) { woodParams.map = wg.map; woodParams.bumpMap = wg.bump; woodParams.bumpScale = 0.12; }
    var defs = [
      [this.matte, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.93, metalness: 0.0 }],
      [this.wood, woodParams],
      [this.metal, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.32, metalness: 0.88, envMapIntensity: 1.15 }],
      [this.glass, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.55, envMapIntensity: 1.5 }],
      [this.plaster, plasterParams]
    ];
    defs.forEach(function (d) {
      if (!d[0].v) return;
      var m = d[0].build(new THREE.MeshStandardMaterial(d[1]));
      m.matrixAutoUpdate = false; m.updateMatrix();
      scn.add(m);
    });
  };

  function wallRun(batch, axis, at, a, b, h, gaps, col, dark) {
    /* one wall run with door gaps; registers collision + skirting */
    var cuts = [a];
    var spans = [];
    var sorted = gaps.slice().sort(function (g1, g2) { return g1.c - g2.c; });
    sorted.forEach(function (g) { spans.push([g.c - g.w / 2, g.c + g.w / 2, g.top]); });
    var edges = [a];
    spans.forEach(function (s) { edges.push(s[0], s[1]); });
    edges.push(b);
    var i, s0, s1;
    for (i = 0; i < edges.length; i += 2) {
      s0 = edges[i]; s1 = edges[i + 1];
      if (s1 - s0 < 0.01) continue;
      if (axis === "z") batch.wallBox((s0 + s1) / 2, h / 2, at, s1 - s0, h, WT, col);
      else batch.wallBox(at, h / 2, (s0 + s1) / 2, WT, h, s1 - s0, col);
      /* skirting on both faces, clear of the gaps */
      var sk = [0.13, 0.125, 0.12];
      if (axis === "z") {
        batch.box((s0 + s1) / 2, 0.045, at - WT / 2 - 0.006, s1 - s0, 0.09, 0.012, sk);
        batch.box((s0 + s1) / 2, 0.045, at + WT / 2 + 0.006, s1 - s0, 0.09, 0.012, sk);
        /* v16: a cap bead on the skirting — one more step in the profile */
        batch.box((s0 + s1) / 2, 0.105, at - WT / 2 - 0.009, s1 - s0, 0.03, 0.018, sk);
        batch.box((s0 + s1) / 2, 0.105, at + WT / 2 + 0.009, s1 - s0, 0.03, 0.018, sk);
        SEGS.push({ x0: s0, z0: at, x1: s1, z1: at });
      } else {
        batch.box(at - WT / 2 - 0.006, 0.045, (s0 + s1) / 2, 0.012, 0.09, s1 - s0, sk);
        batch.box(at + WT / 2 + 0.006, 0.045, (s0 + s1) / 2, 0.012, 0.09, s1 - s0, sk);
        batch.box(at - WT / 2 - 0.009, 0.105, (s0 + s1) / 2, 0.018, 0.03, s1 - s0, sk);
        batch.box(at + WT / 2 + 0.009, 0.105, (s0 + s1) / 2, 0.018, 0.03, s1 - s0, sk);
        SEGS.push({ x0: at, z0: s0, x1: at, z1: s1 });
      }
    }
    spans.forEach(function (s) {   /* lintels above the gaps */
      if (axis === "z") batch.wallBox((s[0] + s[1]) / 2, (s[2] + h) / 2, at, s[1] - s[0], h - s[2], WT, col);
      else batch.wallBox(at, (s[2] + h) / 2, (s[0] + s[1]) / 2, WT, h - s[2], s[1] - s[0], col);
    });
    return sorted;
  }

  function floorTexture(kind) {
    var cv = document.createElement("canvas");
    cv.width = cv.height = 512;
    var g = cv.getContext("2d");
    var i, j;
    if (kind === "wood") {
      g.fillStyle = "#b9906a"; g.fillRect(0, 0, 512, 512);
      var rows = 6;
      for (i = 0; i < rows; i++) {
        var y = i * 512 / rows, tone = 0.92 + ((i * 37) % 10) / 62;
        g.fillStyle = "rgb(" + Math.round(178 * tone) + "," + Math.round(138 * tone) + "," + Math.round(98 * tone) + ")";
        g.fillRect(0, y, 512, 512 / rows - 2);
        g.fillStyle = "rgba(90,60,35,.55)"; g.fillRect(0, y + 512 / rows - 2, 512, 2);
        var joint = ((i * 173) % 512);
        g.fillRect(joint, y, 2, 512 / rows - 2);
        /* faithfulness fix (2026-12-24 audit): sine-wavy grain with
           per-line amplitude/period and clustered spacing, a knot
           with rings on most planks, and fine open pores — not
           evenly spaced identical strokes */
        for (j = 0; j < 16; j++) {
          g.strokeStyle = "rgba(110,74,42," + (0.07 + ((i * 17 + j * 29) % 10) / 60) + ")";
          g.lineWidth = 0.7 + ((i * 13 + j * 41) % 10) / 6;
          var gy = y + 4 + ((i * 31 + j * 53) % 68), gAmp = 0.8 + ((i * 7 + j * 19) % 10) / 4.5, gPer = 70 + ((i * 3 + j * 23) % 120), gPh = ((i * 11 + j * 7) % 62) / 10;
          g.beginPath();
          for (var gx = 0; gx <= 512; gx += 16) { var gyy = gy + Math.sin(gPh + gx / gPer * 6.28) * gAmp; if (gx === 0) g.moveTo(gx, gyy); else g.lineTo(gx, gyy); }
          g.stroke();
        }
        if (i % 3 !== 2) {
          var kx = 60 + ((i * 211) % 390), ky = y + 512 / rows / 2;
          for (var r = 7; r > 1; r -= 1.4) {
            g.strokeStyle = "rgba(96,62,30," + (0.10 + (7 - r) * 0.03) + ")";
            g.lineWidth = 1.0;
            g.beginPath(); g.ellipse(kx, ky, r * 1.35, r * 0.62, 0, 0, 6.29); g.stroke();
          }
          g.fillStyle = "rgba(62,38,18,.5)";
          g.beginPath(); g.ellipse(kx, ky, 2.4, 1.2, 0, 0, 6.29); g.fill();
        }
        g.fillStyle = "rgba(96,64,34,.10)";
        for (j = 0; j < 130; j++) g.fillRect((i * 97 + j * 61) % 512, y + ((i * 43 + j * 37) % 76), 3.2, 1);
      }
    } else {
      g.fillStyle = "#98938a"; g.fillRect(0, 0, 512, 512);
      /* faithfulness fix (2026-12-24 audit): polished concrete is
         cloudy large-scale mottling + exposed aggregate + trowel
         sweeps, not uniform speckle alone */
      for (i = 0; i < 11; i++) {
        var px = (i * 149) % 512, py = (i * 233) % 512, pr = 60 + ((i * 67) % 110);
        var rg2 = g.createRadialGradient(px, py, 0, px, py, pr);
        var tn2 = i % 2 ? "128,124,116" : "168,164,156";
        rg2.addColorStop(0, "rgba(" + tn2 + "," + (0.06 + ((i * 29) % 10) / 130) + ")");
        rg2.addColorStop(1, "rgba(" + tn2 + ",0)");
        g.fillStyle = rg2; g.beginPath(); g.arc(px, py, pr, 0, 6.29); g.fill();
      }
      g.strokeStyle = "rgba(210,206,198,.05)"; g.lineWidth = 9;
      for (i = 0; i < 5; i++) { g.beginPath(); g.arc((i * 173) % 512, 560, 190 + i * 36, 3.6, 4.6); g.stroke(); }
      for (i = 0; i < 2600; i++) {
        var v = 150 + ((i * 89) % 40) - 20;
        g.fillStyle = "rgba(" + v + "," + (v - 4) + "," + (v - 12) + ",.25)";
        g.fillRect((i * 197) % 512, (i * 281) % 512, 2.4, 2.4);
      }
      for (i = 0; i < 150; i++) {
        var av = 96 + ((i * 53) % 90);
        g.fillStyle = "rgba(" + av + "," + (av - 3) + "," + (av - 10) + ",.30)";
        g.beginPath(); g.ellipse((i * 181) % 512, (i * 307) % 512, 1.6 + ((i * 7) % 10) / 4, 1.2 + ((i * 11) % 10) / 5, (i % 6) / 2, 0, 6.29); g.fill();
      }
      g.fillStyle = "rgba(70,66,60,.5)";
      g.fillRect(0, 0, 512, 2); g.fillRect(0, 0, 2, 512);
      var grad = g.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, "rgba(255,255,255,.06)");
      grad.addColorStop(0.5, "rgba(255,255,255,0)");
      grad.addColorStop(1, "rgba(255,255,255,.04)");
      g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
    }
    var tx = new THREE.CanvasTexture(cv);
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    tx.encoding = THREE.sRGBEncoding;
    tx.anisotropy = 4;
    return tx;
  }

  function makeSign(w, h, draw) {
    var cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    var rec = { canvas: cv, draw: draw, tex: null };
    draw(cv.getContext("2d"), w, h);
    rec.tex = new THREE.CanvasTexture(cv);
    rec.tex.encoding = THREE.sRGBEncoding;
    rec.tex.anisotropy = 4;
    signRedraws.push(rec);
    return rec;
  }
  function signPlane(rec, pw, ph, doubleSided) {
    var mat = new THREE.MeshBasicMaterial({ map: rec.tex, toneMapped: false, side: doubleSided ? THREE.DoubleSide : THREE.FrontSide });
    var m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat);
    return m;
  }

  var COL = {
    ceil: [0.905, 0.895, 0.875], dark: [0.10, 0.095, 0.09], track: [0.07, 0.07, 0.075],
    frame: [0.13, 0.11, 0.095], mat: [0.972, 0.957, 0.925], oak: [0.72, 0.565, 0.38],
    steel: [0.16, 0.16, 0.17], gold: [0.79, 0.635, 0.15], glass: [0.23, 0.28, 0.31]
  };

  function buildArchitecture() {
    var B = new MatBatch();    /* all static architecture, vertex-coloured, split by material class (v15) */
    var glow = new Batch();    /* lamp faces (warm basic material) */
    var extraMeshes = [];      /* v15: curved pieces (rope tube, lens) */
    var spaces = [{ x0: HALL.x0, x1: HALL.x1, z0: HALL.z0, z1: HALL.z1, h: CEIL_H, col: [0.585, 0.560, 0.510] }];
    PLAN.forEach(function (pl) {
      var R = ROOMS[pl.ch];
      spaces.push({ x0: R.x0, x1: R.x1, z0: Math.min(R.z0, R.z1), z1: Math.max(R.z0, R.z1), h: R.ceil, col: roomTint(R.ch) });
    });
    /* ceilings take the room's own tone (the night gallery's ceiling
       is dark too — a white slab over charcoal walls reads as a lid) */
    /* v16 dream: the hall ceiling is a frame around a real skylight
       opening; gallery ceilings gain an inset panel (a coffer shadow
       line) and every space gains a two-step cornice at the ceiling
       line — the "fitted" ceiling of a real museum. */
    var SKY = { x0: 2.2, x1: 10.6, z0: 12.0, z1: 18.0 };
    function shadeC(col, f) { return [col[0] * f, col[1] * f, col[2] * f]; }
    spaces.forEach(function (S) {
      var w = S.x1 - S.x0 + 0.24, d = S.z1 - S.z0 + 0.24, cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2;
      if (S.h === CEIL_H) {
        B.box(cx, S.h + 0.06, (S.z0 - 0.12 + SKY.z0) / 2, w, 0.12, SKY.z0 - (S.z0 - 0.12), S.col);
        B.box(cx, S.h + 0.06, (SKY.z1 + S.z1 + 0.12) / 2, w, 0.12, (S.z1 + 0.12) - SKY.z1, S.col);
        B.box((S.x0 - 0.12 + SKY.x0) / 2, S.h + 0.06, (SKY.z0 + SKY.z1) / 2, SKY.x0 - (S.x0 - 0.12), 0.12, SKY.z1 - SKY.z0, S.col);
        B.box((SKY.x1 + S.x1 + 0.12) / 2, S.h + 0.06, (SKY.z0 + SKY.z1) / 2, (S.x1 + 0.12) - SKY.x1, 0.12, SKY.z1 - SKY.z0, S.col);
        /* curb + beam grid over the opening */
        B.box((SKY.x0 + SKY.x1) / 2, S.h - 0.03, SKY.z0 - 0.05, SKY.x1 - SKY.x0 + 0.34, 0.18, 0.1, COL.dark);
        B.box((SKY.x0 + SKY.x1) / 2, S.h - 0.03, SKY.z1 + 0.05, SKY.x1 - SKY.x0 + 0.34, 0.18, 0.1, COL.dark);
        B.box(SKY.x0 - 0.05, S.h - 0.03, (SKY.z0 + SKY.z1) / 2, 0.1, 0.18, SKY.z1 - SKY.z0 + 0.34, COL.dark);
        B.box(SKY.x1 + 0.05, S.h - 0.03, (SKY.z0 + SKY.z1) / 2, 0.1, 0.18, SKY.z1 - SKY.z0 + 0.34, COL.dark);
        for (var bz = 1; bz < 5; bz++) B.box((SKY.x0 + SKY.x1) / 2, S.h - 0.06, SKY.z0 + bz * (SKY.z1 - SKY.z0) / 5, SKY.x1 - SKY.x0, 0.13, 0.085, COL.track);
        for (var bx = 1; bx < 5; bx++) B.box(SKY.x0 + bx * (SKY.x1 - SKY.x0) / 5, S.h - 0.06, (SKY.z0 + SKY.z1) / 2, 0.085, 0.13, SKY.z1 - SKY.z0, COL.track);
      } else {
        B.box(cx, S.h + 0.06, cz, w, 0.12, d, S.col);
        if (S.h !== CEIL_F) B.box(cx, S.h - 0.028, cz, w - 1.9, 0.055, d - 1.9, shadeC(S.col, 0.90));
      }
      /* cornice, two steps, on every interior face */
      var cLen = S.x1 - S.x0 - 0.34, cLenZ = S.z1 - S.z0 - 0.34;
      [S.z0 + 0.145, S.z1 - 0.145].forEach(function (zz) {
        B.box(cx, S.h - 0.10, zz, cLen, 0.07, 0.05, shadeC(S.col, 1.03));
        B.box(cx, S.h - 0.205, zz === S.z0 + 0.145 ? S.z0 + 0.134 : S.z1 - 0.134, cLen, 0.06, 0.028, shadeC(S.col, 0.97));
      });
      [S.x0 + 0.145, S.x1 - 0.145].forEach(function (xx) {
        B.box(xx, S.h - 0.10, cz, 0.05, 0.07, cLenZ, shadeC(S.col, 1.03));
        B.box(xx === S.x0 + 0.145 ? S.x0 + 0.134 : S.x1 - 0.134, S.h - 0.205, cz, 0.028, 0.06, cLenZ, shadeC(S.col, 0.97));
      });
    });
    /* v13: every grid-line segment between two cells (or the
       outside) is built once, pierced by the doors on it. Height
       is the taller neighbour's ceiling (the hall's 6 m walls
       carry each gallery's tint around its door, as before — the
       night gallery's portal is dark, as in a real museum); the
       tint is the room on the canonical side — east for vertical
       walls, south for horizontal ones — else the other side. */
    function doorsOn(axis, at, a, b) {
      var gaps = [];
      DOORS.forEach(function (D) { if (D.axis === axis && D.at === at && D.c > a && D.c < b) gaps.push({ c: D.c, w: D.w, top: D.top }); });
      return gaps;
    }
    function wallTint(prefer, fallback) {
      if (prefer && prefer !== "hall") return roomTint(prefer);
      if (fallback && fallback !== "hall") return roomTint(fallback);
      return [0.585, 0.560, 0.510];
    }
    var LXi, LZi, LR, LC, wA, wB;
    for (LXi = 0; LXi <= 3; LXi++) {                 /* vertical lines x = COLS[LXi] */
      for (LR = 0; LR < 4; LR++) {
        wA = LXi === 0 ? null : cellSpace(LXi - 1, LR);
        wB = LXi === 3 ? null : cellSpace(LXi, LR);
        if ((!wA && !wB) || (wA && wA === wB)) continue;
        wallRun(B, "x", COLS[LXi], ROWS[LR], ROWS[LR + 1],
          Math.max(wA ? spaceCeil(wA) : 0, wB ? spaceCeil(wB) : 0),
          doorsOn("x", COLS[LXi], ROWS[LR], ROWS[LR + 1]), wallTint(wB, wA));
      }
    }
    for (LZi = 0; LZi <= 4; LZi++) {                 /* horizontal lines z = ROWS[LZi] */
      for (LC = 0; LC < 3; LC++) {
        wA = LZi === 0 ? null : cellSpace(LC, LZi - 1);
        wB = LZi === 4 ? null : cellSpace(LC, LZi);
        if ((!wA && !wB) || (wA && wA === wB)) continue;
        wallRun(B, "z", ROWS[LZi], COLS[LC], COLS[LC + 1],
          Math.max(wA ? spaceCeil(wA) : 0, wB ? spaceCeil(wB) : 0),
          doorsOn("z", ROWS[LZi], COLS[LC], COLS[LC + 1]), wallTint(wB, wA));
      }
    }
    /* entrance glass doors on the hall's south wall (the way in) */
    [-0.62, 0.62].forEach(function (dx) {
      B.box(HALL.cx + dx, 1.25, 19.86, 1.16, 2.5, 0.1, COL.glass);
      B.box(HALL.cx + dx + (dx < 0 ? 0.42 : -0.42), 1.25, 19.79, 0.045, 0.62, 0.05, COL.gold);
    });
    B.box(HALL.cx, 2.72, 19.86, 2.6, 0.44, 0.1, COL.dark);
    /* benches: hall x2, one per room */
    function bench(cx, cz, alongX) {
      if (alongX) {
        B.box(cx, 0.43, cz, 1.8, 0.07, 0.45, COL.oak);
        B.box(cx - 0.7, 0.2, cz, 0.08, 0.4, 0.38, COL.steel);
        B.box(cx + 0.7, 0.2, cz, 0.08, 0.4, 0.38, COL.steel);
        BOXES.push({ x0: cx - 0.95, x1: cx + 0.95, z0: cz - 0.28, z1: cz + 0.28, top: 0.465, stand: true });
      } else {
        B.box(cx, 0.43, cz, 0.45, 0.07, 1.8, COL.oak);
        B.box(cx, 0.2, cz - 0.7, 0.38, 0.4, 0.08, COL.steel);
        B.box(cx, 0.2, cz + 0.7, 0.38, 0.4, 0.08, COL.steel);
        BOXES.push({ x0: cx - 0.28, x1: cx + 0.28, z0: cz - 0.95, z1: cz + 0.95, top: 0.465, stand: true });
      }
    }
    bench(HALL.cx - 6, HALL.cz, true); bench(HALL.cx + 6, HALL.cz, true);
    PLAN.forEach(function (pl) { var R = ROOMS[pl.ch]; bench(R.cx, R.cz, true); });
    /* directory panel near the entrance */
    B.box(0.5, 1.35, 17.6, 2.2, 2.7, 0.12, COL.dark);
    BOXES.push({ x0: -0.65, x1: 1.65, z0: 17.45, z1: 17.75, top: 2.7 });

    /* v13: the furniture of a real photography museum — every
       piece a solid 3D object with a collider in BOXES. */
    /* reception desk in the hall, facing the entrance */
    B.box(6.4, 0.55, 17.05, 3.4, 1.1, 0.55, COL.dark);
    B.box(6.4, 1.13, 17.05, 3.6, 0.06, 0.75, COL.oak);
    B.box(6.4, 0.06, 17.05, 3.5, 0.12, 0.65, COL.steel);
    BOXES.push({ x0: 4.6, x1: 8.2, z0: 16.7, z1: 17.4, top: 1.16 });
    /* two square columns carrying the hall's 6 m ceiling */
    [1.6, 11.2].forEach(function (px) {
      B.box(px, 3.0, 12.6, 0.55, 6.0, 0.55, [0.560, 0.550, 0.535]);
      B.box(px, 0.09, 12.6, 0.8, 0.18, 0.8, COL.dark);
      B.box(px, 5.91, 12.6, 0.8, 0.18, 0.8, COL.dark);
      BOXES.push({ x0: px - 0.42, x1: px + 0.42, z0: 12.18, z1: 13.02, top: 6.0 });
    });
    /* rope partition keeping visitors a step off the title wall */
    (function () {
      var rx = 17.9, zA = 12.4, zB = 17.6, rail = [0.36, 0.11, 0.13];
      [zA, (zA + zB) / 2, zB].forEach(function (pz) {
        B.box(rx, 0.48, pz, 0.09, 0.96, 0.09, COL.steel);
        B.box(rx, 0.99, pz, 0.14, 0.06, 0.14, COL.gold);
        B.box(rx, 0.03, pz, 0.3, 0.06, 0.3, COL.steel);
      });
      /* v15: the rope itself is a sagging tube (32-seg curve, 10 radial
         segs) instead of two straight boxes — same posts, same span,
         same collider, real catenary dip. */
      [zA, (zA + zB) / 2].forEach(function (s0) {
        var s1 = s0 + (zB - zA) / 2;
        var curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(rx, 0.93, s0),
          new THREE.Vector3(rx, 0.80, (s0 + s1) / 2),
          new THREE.Vector3(rx, 0.93, s1)
        ]);
        var rope = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 32, 0.026, 10, false),
          new THREE.MeshStandardMaterial({ color: new THREE.Color(rail[0], rail[1], rail[2]), roughness: 0.85, metalness: 0.0 }));
        rope.matrixAutoUpdate = false; rope.updateMatrix();
        extraMeshes.push(rope);
      });
      BOXES.push({ x0: rx - 0.2, x1: rx + 0.2, z0: zA, z1: zB, top: 1.02 });
    })();
    /* a display case with a vintage camera, west end of the hall:
       plinth, corner posts and a top frame — the camera itself is
       built from solid parts and stays visible in the open frame */
    (function () {
      var cx = -3.8, cz = 12.9, blk = [0.05, 0.05, 0.055];
      B.box(cx, 0.45, cz, 1.5, 0.9, 0.8, COL.dark);
      B.box(cx, 0.93, cz, 1.56, 0.06, 0.86, COL.steel);
      B.box(cx - 0.3, 1.13, cz, 0.52, 0.34, 0.3, blk);
      B.box(cx - 0.3, 1.35, cz, 0.2, 0.1, 0.18, blk);
      B.box(cx - 0.3, 1.13, cz + 0.26, 0.17, 0.17, 0.22, blk);
      B.box(cx - 0.3, 1.13, cz + 0.38, 0.13, 0.13, 0.03, COL.glass);
      B.box(cx - 0.52, 1.33, cz, 0.09, 0.05, 0.09, COL.gold);
      B.box(cx - 0.08, 1.33, cz, 0.09, 0.05, 0.09, COL.gold);
      B.box(cx + 0.38, 1.08, cz, 0.34, 0.24, 0.5, COL.oak);
      /* v15: a real lens barrel — 28-seg cylinder proud of the camera
         body, with a low-roughness glass front element. */
      var lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.058, 0.072, 0.2, 28),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(0.05, 0.05, 0.055), roughness: 0.38, metalness: 0.65, envMapIntensity: 1.1 }));
      lens.rotation.x = Math.PI / 2;
      lens.position.set(cx - 0.3, 1.13, cz + 0.3);
      lens.updateMatrix();
      extraMeshes.push(lens);
      var lensGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.012, 28),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(0.16, 0.22, 0.26), roughness: 0.05, metalness: 0.1, envMapIntensity: 1.6 }));
      lensGlass.rotation.x = Math.PI / 2;
      lensGlass.position.set(cx - 0.3, 1.13, cz + 0.4);
      lensGlass.updateMatrix();
      extraMeshes.push(lensGlass);
      [[-0.65, -0.3], [0.65, -0.3], [-0.65, 0.3], [0.65, 0.3]].forEach(function (o) {
        B.box(cx + o[0], 1.35, cz + o[1], 0.05, 0.78, 0.05, COL.steel);
      });
      B.box(cx, 1.72, cz - 0.3, 1.4, 0.05, 0.05, COL.steel);
      B.box(cx, 1.72, cz + 0.3, 1.4, 0.05, 0.05, COL.steel);
      B.box(cx - 0.65, 1.72, cz, 0.05, 0.05, 0.65, COL.steel);
      B.box(cx + 0.65, 1.72, cz, 0.05, 0.05, 0.65, COL.steel);
      B.box(cx, 1.35, cz - 0.33, 1.35, 0.72, 0.02, COL.glass);
      BOXES.push({ x0: cx - 0.8, x1: cx + 0.8, z0: cz - 0.45, z1: cz + 0.45, top: 1.75 });
    })();

    /* v16 dream: merged floor decals — one draw for every light pool
       that lands on the floor, one for every soft contact shadow.
       No shadow maps, no extra lights: the museum look is baked. */
    function quadCollector() {
      var o = { pos: [], col: [], uv: [], idx: [], v: 0 };
      o.quad = function (cx, cz, w, d, y, col) {
        var x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, v = o.v, k;
        o.pos.push(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0);
        for (k = 0; k < 4; k++) o.col.push(col[0], col[1], col[2]);
        o.uv.push(0, 0, 1, 0, 1, 1, 0, 1);
        o.idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
        o.v += 4;
      };
      o.build = function (mat) {
        if (!o.v) return null;
        var g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(o.pos, 3));
        g.setAttribute("color", new THREE.Float32BufferAttribute(o.col, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(o.uv, 2));
        g.setIndex(o.idx);
        var m = new THREE.Mesh(g, mat);
        m.matrixAutoUpdate = false; m.updateMatrix();
        return m;
      };
      return o;
    }
    var pools = quadCollector();
    var blobs = quadCollector();
    var blobTex = (function () {
      var cv = document.createElement("canvas"); cv.width = cv.height = 128;
      var g = cv.getContext("2d");
      var gr = g.createRadialGradient(64, 64, 8, 64, 64, 62);
      gr.addColorStop(0, "rgba(0,0,0,0.88)");
      gr.addColorStop(0.62, "rgba(0,0,0,0.42)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(cv);
    })();
    /* glass skins: one merged geometry for every print in the building */
    var glassPos = [], glassNor = [], glassIdx = [], glassV = 0;
    function glassQuad(rec) {
      var pw2 = rec.w + 0.16, ph2 = rec.h + 0.16;
      var gx = rec.x + rec.nx * 0.203, gz = rec.z + rec.nz * 0.203;
      var nx = rec.nx, nz = rec.nz, c0, c1, c2, c3;
      if (nz === 1) { c0 = [gx - pw2 / 2, HANG - ph2 / 2, gz]; c1 = [gx + pw2 / 2, HANG - ph2 / 2, gz]; c2 = [gx + pw2 / 2, HANG + ph2 / 2, gz]; c3 = [gx - pw2 / 2, HANG + ph2 / 2, gz]; }
      else if (nz === -1) { c0 = [gx + pw2 / 2, HANG - ph2 / 2, gz]; c1 = [gx - pw2 / 2, HANG - ph2 / 2, gz]; c2 = [gx - pw2 / 2, HANG + ph2 / 2, gz]; c3 = [gx + pw2 / 2, HANG + ph2 / 2, gz]; }
      else if (nx === 1) { c0 = [gx, HANG - ph2 / 2, gz + pw2 / 2]; c1 = [gx, HANG - ph2 / 2, gz - pw2 / 2]; c2 = [gx, HANG + ph2 / 2, gz - pw2 / 2]; c3 = [gx, HANG + ph2 / 2, gz + pw2 / 2]; }
      else { c0 = [gx, HANG - ph2 / 2, gz - pw2 / 2]; c1 = [gx, HANG - ph2 / 2, gz + pw2 / 2]; c2 = [gx, HANG + ph2 / 2, gz + pw2 / 2]; c3 = [gx, HANG + ph2 / 2, gz - pw2 / 2]; }
      [c0, c1, c2, c3].forEach(function (c) { glassPos.push(c[0], c[1], c[2]); glassNor.push(nx, 0, nz); });
      var v = glassV;
      glassIdx.push(v, v + 1, v + 2, v, v + 2, v + 3);
      glassV += 4;
    }

    /* v16 dream: soft contact shadow grounds every piece of furniture */
    blobs.quad(HALL.cx - 6, HALL.cz, 2.3, 1.0, 0.008, [1, 1, 1]);
    blobs.quad(HALL.cx + 6, HALL.cz, 2.3, 1.0, 0.008, [1, 1, 1]);
    PLAN.forEach(function (pl) { var R = ROOMS[pl.ch]; blobs.quad(R.cx, R.cz, 2.3, 1.0, 0.008, [1, 1, 1]); });
    blobs.quad(6.4, 17.05, 4.0, 1.2, 0.008, [1, 1, 1]);
    blobs.quad(0.5, 17.6, 2.7, 0.75, 0.008, [1, 1, 1]);
    blobs.quad(-3.8, 12.9, 2.0, 1.3, 0.008, [1, 1, 1]);
    [1.6, 11.2].forEach(function (px) { blobs.quad(px, 12.6, 1.25, 1.25, 0.008, [1, 1, 1]); });
    blobs.quad(17.9, 15.0, 0.8, 5.9, 0.008, [1, 1, 1]);
    /* the skylight's sun patch, slanted along the key light */
    pools.quad(4.5, 13.6, 9.6, 7.2, 0.014, [1.9, 1.75, 1.45]);

    /* ---- prints: frames + mats merged; photo planes individual ---- */
    var glowTexCv = document.createElement("canvas");
    glowTexCv.width = glowTexCv.height = 128;
    var gg = glowTexCv.getContext("2d");
    var grd = gg.createRadialGradient(64, 64, 6, 64, 64, 62);
    grd.addColorStop(0, "rgba(255,238,196,.7)");
    grd.addColorStop(1, "rgba(255,238,196,0)");
    gg.fillStyle = grd; gg.fillRect(0, 0, 128, 128);
    var glowTex = new THREE.CanvasTexture(glowTexCv);
    var glowGeos = [];
    var glowHeroGeos = [];

    /* v16 dream: a gently curved screen wall in the hall — the Hoki
       gesture. Plaster segments on a 4.9 m radius, a dark cap, a
       plinth, the museum's title carried on the curve, and the
       ceiling washed with its cove light. Colliders approximate
       the arc; no print layout or furniture moves.
       v17 (2026-12-25): the arc moved south (CC z 16.2 -> 18.26,
       R 5.2 -> 4.9, span +-0.47 -> +-0.30) — at the old seat it
       crossed Gallery 10's door plane inside the opening and its
       colliders sealed the doorway outright, and the night
       hanging sign hung backed by the curve. The door, the sign
       and every print stay where they were; only the arc moved. */
    (function () {
      var CC = { x: -11.0, z: 18.26 }, RR = 4.9, HH = 3.3, NSTEPS = 9, A0 = -0.30, A1 = 0.30;
      var scol = [0.585, 0.560, 0.510];
      function rbox(cx, cy, cz, w, h, d, rot, col) {
        var c = Math.cos(rot), s = Math.sin(rot);
        function pt(dx, dy, dz) { return [cx + dx * c + dz * s, cy + dy, cz - dx * s + dz * c]; }
        var x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2, z0 = -d / 2, z1 = d / 2;
        B.pQuad(pt(x0, y0, z1), pt(x1, y0, z1), pt(x1, y1, z1), pt(x0, y1, z1), s, 0, c, col);
        B.pQuad(pt(x1, y0, z0), pt(x0, y0, z0), pt(x0, y1, z0), pt(x1, y1, z0), -s, 0, -c, col);
        B.pQuad(pt(x1, y0, z1), pt(x1, y0, z0), pt(x1, y1, z0), pt(x1, y1, z1), c, 0, -s, col);
        B.pQuad(pt(x0, y0, z0), pt(x0, y0, z1), pt(x0, y1, z1), pt(x0, y1, z0), -c, 0, s, col);
        B.pQuad(pt(x0, y1, z1), pt(x1, y1, z1), pt(x1, y1, z0), pt(x0, y1, z0), 0, 1, 0, col);
        B.pQuad(pt(x0, y0, z0), pt(x1, y0, z0), pt(x1, y0, z1), pt(x0, y0, z1), 0, -1, 0, col);
      }
      for (var i = 0; i < NSTEPS; i++) {
        var am = A0 + (A1 - A0) * (i + 0.5) / NSTEPS;
        var chord = 2 * RR * Math.sin((A1 - A0) / NSTEPS / 2) + 0.04;
        var px2 = CC.x + RR * Math.cos(am), pz2 = CC.z + RR * Math.sin(am);
        var rot = Math.PI / 2 - am;
        rbox(px2, HH / 2, pz2, chord, HH, 0.18, rot, scol);
        rbox(px2, 0.06, pz2, chord, 0.12, 0.26, rot, [0.13, 0.125, 0.12]);
        rbox(px2, HH + 0.035, pz2, chord, 0.07, 0.24, rot, COL.dark);
      }
      BOXES.push({ x0: -6.45, x1: -5.99, z0: 16.75, z1: 17.81 });
      BOXES.push({ x0: -6.26, x1: -5.96, z0: 17.74, z1: 18.78 });
      BOXES.push({ x0: -6.45, x1: -5.99, z0: 18.71, z1: 19.77 });
      blobs.quad(-6.25, 18.26, 0.9, 3.2, 0.008, [1, 1, 1]);
      /* title sign in three chords on the curve */
      var titleSign = makeSign(1536, 252, function (g, w, h) {
        g.fillStyle = "#f6f3ec"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "#2a251e"; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
        g.fillStyle = "#2a251e"; g.textAlign = "center";
        g.font = "700 108px Georgia, 'Hiragino Mincho ProN', serif";
        g.fillText("ALL THE PHOTOS", w / 2, 118);
        g.font = "400 50px 'Helvetica Neue', Arial, sans-serif";
        g.fillText(t("musSub"), w / 2, 198);
      });
      var sm = new THREE.Mesh(
        new THREE.CylinderGeometry(RR + 0.115, RR + 0.115, 0.44, 24, 1, true, Math.PI / 2 - 0.27, 0.54),
        new THREE.MeshBasicMaterial({ map: titleSign.tex, toneMapped: false }));
      sm.position.set(CC.x, 2.05, CC.z);
      sm.matrixAutoUpdate = false; sm.updateMatrix();
      scene.add(sm);
      /* cove wash on the ceiling above the curve */
      for (var ci = 0; ci < 5; ci++) {
        var ca = -0.26 + ci * 0.13;
        var cgm = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), null);
        cgm.rotation.x = -Math.PI / 2;
        cgm.position.set(CC.x + (RR - 0.15) * Math.cos(ca), CEIL_H - 0.04, CC.z + (RR - 0.15) * Math.sin(ca));
        glowGeos.push(cgm);
      }
    })();

    PLAN.forEach(function (pl) {
      var R = ROOMS[pl.ch];
      /* caption-plate atlas for this room */
      var slots = Math.max(R.prints.length, 1);
      var cols = 4, rowsN = Math.ceil(slots / cols);
      var acv = document.createElement("canvas");
      acv.width = 1024; acv.height = rowsN * 256;
      var atex = new THREE.CanvasTexture(acv);
      atex.encoding = THREE.sRGBEncoding;
      var atlas = { canvas: acv, tex: atex, room: R, cols: cols, rows: rowsN, geos: null };
      plateAtlases.push(atlas);
      var pPos = [], pUv = [], pIdx = [], pN = [], pv = 0;

      /* v16 dream: each room has one hero — its largest print gets
         the warmer light (the Hoki per-work colour choice). */
      var heroRec = null, heroArea = -1;
      R.prints.forEach(function (r2) { var a2 = r2.w * r2.h; if (a2 > heroArea) { heroArea = a2; heroRec = r2; } });
      R.prints.forEach(function (rec, idx) {
        /* offsets are from the wall centre line; the wall face is at
           WT/2 = 0.12, frame back sits slightly into the wall */
        var fx = rec.x + rec.nx * 0.175, fz = rec.z + rec.nz * 0.175;
        /* mat (white border) + frame (dark box behind). v16: the
           whole stack steps 24 mm further off the wall, so the frame
           reads at a real shadow-box depth (53 mm off the plaster). */
        if (rec.nz !== 0) {
          B.box(fx, HANG, fz, rec.w + 0.20, rec.h + 0.20, 0.035, COL.mat);
          B.box(rec.x + rec.nx * 0.148, HANG, rec.z + rec.nz * 0.148, rec.w + 0.30, rec.h + 0.30, 0.05, COL.frame);
        } else {
          B.box(fx, HANG, fz, 0.035, rec.h + 0.20, rec.w + 0.20, COL.mat);
          B.box(rec.x + rec.nx * 0.148, HANG, rec.z + rec.nz * 0.148, 0.05, rec.h + 0.30, rec.w + 0.30, COL.frame);
        }
        /* photo plane */
        var mat4 = new THREE.MeshBasicMaterial({ color: 0x8f8a80, toneMapped: false });
        var geo = new THREE.PlaneGeometry(rec.w, rec.h);
        var mesh = new THREE.Mesh(geo, mat4);
        var px = rec.x + rec.nx * 0.196, pz = rec.z + rec.nz * 0.196;
        mesh.position.set(px, HANG, pz);
        if (rec.nz === 1) mesh.rotation.y = 0;
        else if (rec.nz === -1) mesh.rotation.y = Math.PI;
        else if (rec.nx === 1) mesh.rotation.y = Math.PI / 2;
        else mesh.rotation.y = -Math.PI / 2;
        mesh.userData.rec = rec;
        rec.mesh = mesh;
        rec.level = 0; rec.tex = null;
        glassQuad(rec);
        scene.add(mesh);
        photoMeshes.push(mesh);
        printByFile[rec.p.file] = rec;
        /* light pool on the wall + lamp head on the track */
        var gw = rec.w + 1.0, gh = rec.h + 1.15;
        var gGeo = new THREE.PlaneGeometry(gw, gh);
        var gMesh = new THREE.Mesh(gGeo, null);
        gMesh.position.set(rec.x + rec.nx * 0.124, HANG + 0.08, rec.z + rec.nz * 0.124);
        gMesh.rotation.y = mesh.rotation.y;
        if (rec === heroRec) glowHeroGeos.push(gMesh); else glowGeos.push(gMesh);
        /* v16 dream: the wall pool lands on the floor and slides
           toward the visitor, as a real spot's spill does. */
        if (rec.nz !== 0) pools.quad(rec.x, rec.z + rec.nz * 0.95, rec.w + 1.15, 1.6, 0.014, rec === heroRec ? [1.35, 1.02, 0.62] : [0.8, 0.76, 0.68]);
        else pools.quad(rec.x + rec.nx * 0.95, rec.z, 1.6, rec.w + 1.15, 0.014, rec === heroRec ? [1.35, 1.02, 0.62] : [0.8, 0.76, 0.68]);
        var ceil = R.ceil;
        var tx = rec.x + rec.nx * 1.15, tz = rec.z + rec.nz * 1.15;
        B.box(tx, ceil - 0.13, tz, rec.nz !== 0 ? 0.075 : 0.19, 0.1, rec.nz !== 0 ? 0.19 : 0.075, COL.track);
        glow.quad(
          [tx - 0.045, ceil - 0.185, tz - 0.045], [tx + 0.045, ceil - 0.185, tz - 0.045],
          [tx + 0.045, ceil - 0.185, tz + 0.045], [tx - 0.045, ceil - 0.185, tz + 0.045],
          0, -1, 0, rec === heroRec ? [1, 0.74, 0.44] : [1, 0.85, 0.62]);
        /* caption plate (atlas UV) */
        var slot = idx, scol = slot % cols, srow = Math.floor(slot / cols);
        var u0 = scol / cols, u1 = (scol + 1) / cols, v1 = 1 - srow / rowsN, v0 = 1 - (srow + 1) / rowsN;
        var pw2 = 0.15, ph2 = 0.115;
        /* v14: plate centre comes from the layout pass (rec.plateC) */
        var pc = (rec.plateC != null) ? rec.plateC : ((rec.wall.axis === "z" ? rec.x : rec.z) + rec.w / 2 + 0.235);
        var plx = rec.x + rec.nx * 0.152, plz = rec.z + rec.nz * 0.152;
        /* v16 dream: the caption plate floats — a brushed-steel back
           and two standoffs hold it 32 mm off the plaster. */
        if (rec.wall.axis === "z") {
          B.box(pc, HANG, rec.z + rec.nz * 0.140, 0.175, 0.14, 0.012, COL.steel);
          B.box(pc - 0.055, HANG, rec.z + rec.nz * 0.133, 0.02, 0.02, 0.026, COL.steel);
          B.box(pc + 0.055, HANG, rec.z + rec.nz * 0.133, 0.02, 0.02, 0.026, COL.steel);
        } else {
          B.box(rec.x + rec.nx * 0.140, HANG, pc, 0.012, 0.14, 0.175, COL.steel);
          B.box(rec.x + rec.nx * 0.133, HANG, pc - 0.055, 0.026, 0.02, 0.02, COL.steel);
          B.box(rec.x + rec.nx * 0.133, HANG, pc + 0.055, 0.026, 0.02, 0.02, COL.steel);
        }
        if (rec.wall.axis === "z") plx = pc; else plz = pc;
        var c0, c1, c2, c3, nx = rec.nx, nz = rec.nz;
        if (nz === 1) { c0 = [plx - pw2 / 2, HANG - ph2 / 2, plz]; c1 = [plx + pw2 / 2, HANG - ph2 / 2, plz]; c2 = [plx + pw2 / 2, HANG + ph2 / 2, plz]; c3 = [plx - pw2 / 2, HANG + ph2 / 2, plz]; }
        else if (nz === -1) { c0 = [plx + pw2 / 2, HANG - ph2 / 2, plz]; c1 = [plx - pw2 / 2, HANG - ph2 / 2, plz]; c2 = [plx - pw2 / 2, HANG + ph2 / 2, plz]; c3 = [plx + pw2 / 2, HANG + ph2 / 2, plz]; }
        else if (nx === 1) { c0 = [plx, HANG - ph2 / 2, plz + pw2 / 2]; c1 = [plx, HANG - ph2 / 2, plz - pw2 / 2]; c2 = [plx, HANG + ph2 / 2, plz - pw2 / 2]; c3 = [plx, HANG + ph2 / 2, plz + pw2 / 2]; }
        else { c0 = [plx, HANG - ph2 / 2, plz - pw2 / 2]; c1 = [plx, HANG - ph2 / 2, plz + pw2 / 2]; c2 = [plx, HANG + ph2 / 2, plz + pw2 / 2]; c3 = [plx, HANG + ph2 / 2, plz - pw2 / 2]; }
        [c0, c1, c2, c3].forEach(function (c) { pPos.push(c[0], c[1], c[2]); pN.push(nx, 0, nz); });
        pUv.push(u0, v0, u1, v0, u1, v1, u0, v1);
        pIdx.push(pv, pv + 1, pv + 2, pv, pv + 2, pv + 3);
        pv += 4;
      });
      /* lighting tracks along each hang wall of the room */
      B.box(R.cx, R.ceil - 0.05, R.z0 + 1.15, RW - 1.2, 0.045, 0.07, COL.track);
      B.box(R.cx, R.ceil - 0.05, R.z1 - 1.15, RW - 1.2, 0.045, 0.07, COL.track);
      B.box(R.x0 + 1.15, R.ceil - 0.05, R.cz, 0.07, 0.045, RD - 1.2, COL.track);
      B.box(R.x1 - 1.15, R.ceil - 0.05, R.cz, 0.07, 0.045, RD - 1.2, COL.track);

      var pg = new THREE.BufferGeometry();
      pg.setAttribute("position", new THREE.Float32BufferAttribute(pPos, 3));
      pg.setAttribute("normal", new THREE.Float32BufferAttribute(pN, 3));
      pg.setAttribute("uv", new THREE.Float32BufferAttribute(pUv, 2));
      pg.setIndex(pIdx);
      var pmesh = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: atex, toneMapped: false }));
      pmesh.matrixAutoUpdate = false;
      scene.add(pmesh);
      atlas.geos = pg;
    });

    /* hall ceiling tracks (long runs, the hall's line of light) */
    [-1.6, 1.6].forEach(function (dz) {
      B.box(HALL.cx, CEIL_H - 0.05, HALL.cz + dz, 19.6, 0.045, 0.07, COL.track);
    });
    B.buildInto(scene);
    extraMeshes.forEach(function (m) { scene.add(m); });
    var glowMesh = glow.build(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    scene.add(glowMesh);
    /* wall light pools */
    var glowMat = new THREE.MeshBasicMaterial({
      map: glowTex, transparent: true, opacity: 0.24,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false
    });
    glowGeos.forEach(function (m) { m.material = glowMat; scene.add(m); });
    /* the hero prints burn a little warmer */
    var glowTexHero = (function () {
      var cv2 = document.createElement("canvas"); cv2.width = cv2.height = 128;
      var g2 = cv2.getContext("2d");
      var gr2 = g2.createRadialGradient(64, 64, 6, 64, 64, 62);
      gr2.addColorStop(0, "rgba(255,206,138,.85)");
      gr2.addColorStop(1, "rgba(255,206,138,0)");
      g2.fillStyle = gr2; g2.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(cv2);
    })();
    var glowMatHero = new THREE.MeshBasicMaterial({
      map: glowTexHero, transparent: true, opacity: 0.34,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false
    });
    glowHeroGeos.forEach(function (m) { m.material = glowMatHero; scene.add(m); });
    /* v16 dream: the skylight lives — a bright sky above the beam
       grid, two crossed families of light shafts slanting with the
       key light, and dust drifting in them. All faked, all cheap:
       no new lights, no shadow maps. */
    (function () {
      var sky = new THREE.Mesh(
        new THREE.PlaneGeometry(SKY.x1 - SKY.x0 + 0.6, SKY.z1 - SKY.z0 + 0.6),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.85, 2.0, 2.2), fog: false }));
      sky.rotation.x = Math.PI / 2;
      sky.position.set((SKY.x0 + SKY.x1) / 2, CEIL_H + 0.55, (SKY.z0 + SKY.z1) / 2);
      sky.matrixAutoUpdate = false; sky.updateMatrix();
      scene.add(sky);
      /* shafts */
      var shCv = document.createElement("canvas"); shCv.width = 128; shCv.height = 256;
      var sg = shCv.getContext("2d");
      var grad = sg.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, "rgba(255,240,214,0.85)");
      grad.addColorStop(0.72, "rgba(255,240,214,0.26)");
      grad.addColorStop(1, "rgba(255,240,214,0)");
      sg.fillStyle = grad; sg.fillRect(0, 0, 128, 256);
      var sideG = sg.createLinearGradient(0, 0, 128, 0);
      sideG.addColorStop(0, "rgba(0,0,0,1)");
      sideG.addColorStop(0.25, "rgba(0,0,0,0)");
      sideG.addColorStop(0.75, "rgba(0,0,0,0)");
      sideG.addColorStop(1, "rgba(0,0,0,1)");
      sg.globalCompositeOperation = "destination-out";
      sg.fillStyle = sideG; sg.fillRect(0, 0, 128, 256);
      var shTex = new THREE.CanvasTexture(shCv);
      var shPos = [], shUv = [], shIdx = [], shV = 0;
      function shQuad(c0, c1, c2, c3) {
        [c0, c1, c2, c3].forEach(function (c) { shPos.push(c[0], c[1], c[2]); });
        shUv.push(0, 1, 1, 1, 1, 0, 0, 0);
        var v = shV;
        shIdx.push(v, v + 1, v + 2, v, v + 2, v + 3);
        shV += 4;
      }
      function shaft(cx, cz, w) {
        var topY = CEIL_H - 0.12, botY = 0.15, ox = -1.9, oz = -1.4;
        shQuad([cx - w / 2, topY, cz], [cx + w / 2, topY, cz], [cx + ox + w / 2, botY, cz + oz], [cx + ox - w / 2, botY, cz + oz]);
        var w2 = w * 0.36;
        shQuad([cx, topY, cz - w2], [cx, topY, cz + w2], [cx + ox, botY, cz + oz + w2], [cx + ox, botY, cz + oz - w2]);
      }
      shaft(4.2, 14.2, 2.6);
      shaft(6.4, 15.8, 3.4);
      shaft(8.6, 13.6, 2.2);
      var shGeo = new THREE.BufferGeometry();
      shGeo.setAttribute("position", new THREE.Float32BufferAttribute(shPos, 3));
      shGeo.setAttribute("uv", new THREE.Float32BufferAttribute(shUv, 2));
      shGeo.setIndex(shIdx);
      var shMesh = new THREE.Mesh(shGeo, new THREE.MeshBasicMaterial({
        map: shTex, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending,
        depthWrite: false, side: THREE.DoubleSide, fog: false
      }));
      shMesh.renderOrder = 4;
      shMesh.matrixAutoUpdate = false; shMesh.updateMatrix();
      scene.add(shMesh);
      /* dust */
      var dotCv = document.createElement("canvas"); dotCv.width = dotCv.height = 64;
      var dg = dotCv.getContext("2d");
      var dgr = dg.createRadialGradient(32, 32, 2, 32, 32, 30);
      dgr.addColorStop(0, "rgba(255,255,255,1)");
      dgr.addColorStop(1, "rgba(255,255,255,0)");
      dg.fillStyle = dgr; dg.fillRect(0, 0, 64, 64);
      var dotTex = new THREE.CanvasTexture(dotCv);
      var N = 340, dPos = new Float32Array(N * 3), dBase = new Float32Array(N * 3), dPhase = [];
      for (var i = 0; i < N; i++) {
        dBase[i * 3] = 0.5 + Math.random() * 9.5;
        dBase[i * 3 + 1] = 0.3 + Math.random() * 5.2;
        dBase[i * 3 + 2] = 11.0 + Math.random() * 7.6;
        dPos.set(dBase.subarray(i * 3, i * 3 + 3), i * 3);
        dPhase.push(Math.random() * 6.28, 0.3 + Math.random() * 0.7);
      }
      var dGeo = new THREE.BufferGeometry();
      dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
      var dust = new THREE.Points(dGeo, new THREE.PointsMaterial({
        size: 0.032, map: dotTex, transparent: true, opacity: 0.35, depthWrite: false,
        blending: THREE.AdditiveBlending, color: 0xffe9c4, sizeAttenuation: true, fog: false
      }));
      dust.renderOrder = 5;
      scene.add(dust);
      fxTick = function (t) {
        var arr = dGeo.attributes.position.array;
        for (var i = 0; i < N; i++) {
          arr[i * 3] = dBase[i * 3] + Math.sin(t * 0.11 * dPhase[i * 2 + 1] + dPhase[i * 2]) * 0.35;
          arr[i * 3 + 1] = dBase[i * 3 + 1] + Math.sin(t * 0.07 * dPhase[i * 2 + 1] + dPhase[i * 2] * 1.7) * 0.3;
        }
        dGeo.attributes.position.needsUpdate = true;
      };
      /* the fullsize room gets a luminous ceiling panel instead of a
         cut opening — top light, borrowed from the same sky. */
      var FR = ROOMS.fullsize;
      var pFrame = new THREE.Mesh(new THREE.PlaneGeometry(7.1, 4.3),
        new THREE.MeshBasicMaterial({ color: 0x2a2723, fog: false }));
      pFrame.rotation.x = Math.PI / 2;
      pFrame.position.set(FR.cx, CEIL_F - 0.018, FR.cz);
      pFrame.matrixAutoUpdate = false; pFrame.updateMatrix();
      scene.add(pFrame);
      var panel = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 3.8),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.42, 1.5), fog: false }));
      panel.rotation.x = Math.PI / 2;
      panel.position.set(FR.cx, CEIL_F - 0.032, FR.cz);
      panel.matrixAutoUpdate = false; panel.updateMatrix();
      scene.add(panel);
      pools.quad(FR.cx, FR.cz, 7.5, 4.6, 0.014, [0.85, 0.9, 0.98]);
    })();

    /* floors: one per space — oak under the nature arc, polished
       concrete under the urban arc and in the hall */
    var woodT = floorTexture("wood"); woodT.repeat.set(3.2, 2.5);
    var concT = floorTexture("conc"); concT.repeat.set(3.2, 2.5);
    var concT2 = floorTexture("conc"); concT2.repeat.set(6.4, 2.5);
    function floorPlane(w, d, cx, cz, tex, kind) {
      /* v15: floors are lit PBR now. The bump map is the SAME
         procedurally drawn canvas as the colour map (no new files):
         wood grain / concrete speckle become real surface relief.
         Polished concrete is smoother (env reflection), oak satin. */
      var bump = tex.clone();
      bump.needsUpdate = true;
      var mat = new THREE.MeshStandardMaterial({
        map: tex, bumpMap: bump, bumpScale: kind === "wood" ? 0.35 : 0.12,
        roughness: kind === "wood" ? 0.62 : 0.38, metalness: 0.04, envMapIntensity: 0.55
      });
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d, Math.max(1, Math.round(w / 1.6)), Math.max(1, Math.round(d / 1.6))), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(cx, 0, cz);
      m.matrixAutoUpdate = false; m.updateMatrix();
      scene.add(m);
    }
    var WOOD_CH = { still: 1, green: 1, animals: 1, sea: 1, sunset: 1 };
    PLAN.forEach(function (pl) {
      var R = ROOMS[pl.ch];
      floorPlane(R.x1 - R.x0 + 0.4, R.z1 - R.z0 + 0.4, R.cx, R.cz, WOOD_CH[pl.ch] ? woodT : concT, WOOD_CH[pl.ch] ? "wood" : "conc");
    });
    floorPlane(HALL.x1 - HALL.x0 + 0.4, HALL.z1 - HALL.z0 + 0.4, HALL.cx, HALL.cz, concT2, "conc");
    /* v16 dream: the merged decals and the glass go in (3 draws) */
    var blobMesh = blobs.build(new THREE.MeshBasicMaterial({
      map: blobTex, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide, fog: false
    }));
    if (blobMesh) { blobMesh.renderOrder = 1; scene.add(blobMesh); }
    var poolMesh = pools.build(new THREE.MeshBasicMaterial({
      map: glowTex, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending,
      depthWrite: false, vertexColors: true, side: THREE.DoubleSide, fog: false
    }));
    if (poolMesh) { poolMesh.renderOrder = 2; scene.add(poolMesh); }
    if (glassV) {
      var gGeo2 = new THREE.BufferGeometry();
      gGeo2.setAttribute("position", new THREE.Float32BufferAttribute(glassPos, 3));
      gGeo2.setAttribute("normal", new THREE.Float32BufferAttribute(glassNor, 3));
      gGeo2.setIndex(glassIdx);
      var glassMesh = new THREE.Mesh(gGeo2, new THREE.MeshStandardMaterial({
        color: 0x20262c, roughness: 0.06, metalness: 0.0, transparent: true, opacity: 0.13,
        envMapIntensity: 2.2, depthWrite: false
      }));
      glassMesh.renderOrder = 3;
      glassMesh.matrixAutoUpdate = false; glassMesh.updateMatrix();
      scene.add(glassMesh);
    }
    buildSignage();
  }

  /* ----- signage: room plates, hanging signs, title, directory ----- */
  function plateDraw(num, ch, count) {
    return function (g, w, h) {
      g.fillStyle = "#f6f3ec"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#2a251e"; g.lineWidth = 3; g.strokeRect(7, 7, w - 14, h - 14);
      g.fillStyle = "#2a251e"; g.textAlign = "left";
      g.font = "700 30px 'Helvetica Neue', Arial, sans-serif";
      g.fillText(t("galleryWord") + " " + num, 30, 58);
      g.font = "700 64px Georgia, 'Hiragino Mincho ProN', serif";
      g.fillText(chName(ch), 28, 138);
      g.font = "400 27px 'Helvetica Neue', Arial, sans-serif";
      g.fillStyle = "#6d6455";
      g.fillText(count + " " + t("worksWord"), 30, 186);
    };
  }
  function buildSignage() {
    /* v13: plates are placed from the door graph. Every door
       carries a small plate on each face naming the space beyond;
       a gallery's primary door also carries the big room plate
       and the hanging sign, on the side visitors arrive from. */
    function plateFor(id) {
      if (id === "hall") return makeSign(512, 224, function (g, w, h) {
        g.fillStyle = "#f6f3ec"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "#2a251e"; g.lineWidth = 3; g.strokeRect(7, 7, w - 14, h - 14);
        g.fillStyle = "#2a251e"; g.textAlign = "left";
        g.font = "700 30px 'Helvetica Neue', Arial, sans-serif";
        g.fillText(t("musSub"), 30, 58);
        g.font = "700 64px Georgia, 'Hiragino Mincho ProN', serif";
        g.fillText(t("hallName"), 28, 138);
        g.font = "400 27px 'Helvetica Neue', Arial, sans-serif";
        g.fillStyle = "#6d6455";
        g.fillText(PHOTOS.length + " " + t("worksWord"), 30, 186);
      });
      var R = ROOMS[id];
      return makeSign(512, 224, plateDraw(R.num, R.ch, R.list.length));
    }
    function placePlate(D, sideId, off, pw, ph) {
      var S = spaceRect(sideId);
      var plate = signPlane(plateFor(doorOther(D, sideId)), pw, ph);
      if (D.axis === "z") {
        var s = S.cz > D.at ? 1 : -1;
        plate.position.set(D.c + off, 1.66, D.at + s * (WT / 2 + 0.012));
        if (s < 0) plate.rotation.y = Math.PI;
      } else {
        var s2 = S.cx > D.at ? 1 : -1;
        plate.position.set(D.at + s2 * (WT / 2 + 0.012), 1.66, D.c + off);
        plate.rotation.y = s2 > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      plate.matrixAutoUpdate = false; plate.updateMatrix();
      scene.add(plate);
    }
    DOORS.forEach(function (D) {
      var off = D.w / 2 + 0.45;
      placePlate(D, D.a, off, 0.6, 0.2625);
      placePlate(D, D.b, off, 0.6, 0.2625);
    });
    PLAN.forEach(function (pl) {
      var R = ROOMS[pl.ch], D = PRIMARY[pl.ch];
      if (!D) return;
      var entry = doorOther(D, pl.ch);
      placePlate(D, entry, -(D.w / 2 + 0.51), 0.72, 0.315);
      /* hanging sign above the primary door, both faces */
      var hs = makeSign(512, 128, function (g, w, h) {
        g.fillStyle = "#211d17"; g.fillRect(0, 0, w, h);
        g.fillStyle = "#f3efe3"; g.textAlign = "center";
        g.font = "700 56px Georgia, 'Hiragino Mincho ProN', serif";
        g.fillText(chName(R.ch), w / 2, 84);
      });
      var sign = signPlane(hs, 1.7, 0.425, true);
      var ES = spaceRect(entry);
      if (D.axis === "z") sign.position.set(D.c, 3.3, D.at + (ES.cz > D.at ? 0.9 : -0.9));
      else { sign.position.set(D.at + (ES.cx > D.at ? 0.9 : -0.9), 3.3, D.c); sign.rotation.y = Math.PI / 2; }
      sign.matrixAutoUpdate = false; sign.updateMatrix();
      scene.add(sign);
    });
    /* hall title wall (the hall's east wall) */
    var title = makeSign(1024, 512, function (g, w, h) {
      g.fillStyle = "#f2efe9"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#221d16"; g.textAlign = "center";
      g.font = "700 92px Georgia, serif";
      g.fillText("ALL THE PHOTOS", w / 2, 218);
      g.font = "400 54px Georgia, 'Hiragino Mincho ProN', serif";
      g.fillText(t("musSub"), w / 2, 308);
      g.fillStyle = "#8a7f6a";
      g.fillRect(w / 2 - 130, 356, 260, 3);
      g.font = "400 34px 'Helvetica Neue', Arial, sans-serif";
      g.fillStyle = "#6d6455";
      g.fillText(PHOTOS.length + " " + t("worksWord") + " · " + PLAN.length + " " + t("galleries"), w / 2, 428);
    });
    var tp = signPlane(title, 5.2, 2.6);
    tp.position.set(19.06, 3.2, HALL.cz);
    tp.rotation.y = -Math.PI / 2;
    tp.matrixAutoUpdate = false; tp.updateMatrix();
    scene.add(tp);
    /* exit sign over the entrance doors (hall south wall) */
    var exitRec = makeSign(512, 128, function (g, w, h) {
      g.fillStyle = "#14532d"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#f3efe3"; g.textAlign = "center";
      g.font = "700 62px 'Helvetica Neue', Arial, sans-serif";
      g.fillText(t("exitWord"), w / 2, 86);
    });
    var ep = signPlane(exitRec, 1.15, 0.29);
    ep.position.set(HALL.cx, 3.05, 19.86);
    ep.rotation.y = Math.PI;
    ep.matrixAutoUpdate = false; ep.updateMatrix();
    scene.add(ep);
    /* directory board */
    var dir = makeSign(1024, 640, function (g, w, h) {
      g.fillStyle = "#f6f3ec"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#2a251e"; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = "#221d16"; g.textAlign = "left";
      g.font = "700 44px Georgia, serif";
      g.fillText("ALL THE PHOTOS", 44, 74);
      g.font = "700 30px 'Helvetica Neue', Arial, sans-serif";
      g.fillText(t("dirTitle"), 44, 122);
      g.font = "400 30px 'Helvetica Neue', Arial, sans-serif";
      PLAN.forEach(function (pl, i) {
        var R = ROOMS[pl.ch];
        var y = 186 + i * 44;
        g.fillStyle = "#221d16";
        g.fillText(t("galleryWord") + " " + R.num, 44, y);
        g.fillText(chName(R.ch), 330, y);
        g.fillStyle = "#6d6455"; g.textAlign = "right";
        g.fillText(R.list.length + "", w - 44, y);
        g.textAlign = "left";
      });
    });
    var dp = signPlane(dir, 1.9, 1.19);
    dp.position.set(0.5, 1.5, 17.52);
    dp.rotation.y = Math.PI;
    dp.matrixAutoUpdate = false; dp.updateMatrix();
    scene.add(dp);
    drawPlates();
  }
  function drawPlates() {
    plateAtlases.forEach(function (at) {
      var g = at.canvas.getContext("2d");
      var W = at.canvas.width, H = at.canvas.height;
      g.fillStyle = "#f7f4ec"; g.fillRect(0, 0, W, H);
      var cellW = W / at.cols, cellH = H / at.rows;
      at.room.prints.forEach(function (rec, idx) {
        var cx = (idx % at.cols) * cellW, cy = Math.floor(idx / at.cols) * cellH;
        g.fillStyle = "#221d16"; g.textAlign = "left";
        var title = prettyTag(rec.p);
        var fs = 44;
        g.font = "700 " + fs + "px Georgia, 'Hiragino Mincho ProN', serif";
        while (g.measureText(title).width > cellW - 26 && fs > 20) { fs -= 4; g.font = "700 " + fs + "px Georgia, 'Hiragino Mincho ProN', serif"; }
        g.fillText(title, cx + 14, cy + 66);
        g.font = "400 30px 'Helvetica Neue', Arial, sans-serif";
        g.fillStyle = "#6d6455";
        g.fillText(chName(at.room.ch) + " · " + rec.p.w + "×" + rec.p.h, cx + 14, cy + 118);
      });
      at.tex.needsUpdate = true;
    });
  }

  /* ----- texture manager: every print always carries a real photo.
     (2026-12-26 fix — owner directive: photos always displayed.)
     Baseline: refreshTextures() runs at open, and wantLevel() now
     floors at 1 (xs), so ALL prints are queued the moment the
     museum opens, nearest first; proximity upgrades xs -> sm -> lg
     continue as before. The pump runs 8 loads at once and always
     picks the nearest queued print, so fast flight can no longer
     outrun it the way the old FIFO x 3 pump could. A failed load
     is NEVER marked as loaded: the old onerror set rec.level =
     job.level, which bricked a frame for the whole session after
     a single truncated fetch (the one permanent grey frame in the
     2026-12-25 tour recording). Now a failure falls back
     lg -> sm -> xs -> the original file, and a print that
     exhausts the chain waits 20 s and is re-queued by the periodic
     refresh until it lands; exhausted prints are recorded on
     window.__PX_TEXERRS__. */
  var texQueue = [], texBusy = 0, texTimer = 0, texErrs = [];
  window.__PX_TEXERRS__ = texErrs;
  function recRoomOf(rec) {
    for (var i = 0; i < PLAN.length; i++) if (ROOMS[PLAN[i].ch].prints.indexOf(rec) >= 0) return PLAN[i].ch;
    return null;
  }
  function wantLevel(rec) {
    var room = roomAt(M.x, M.z);
    var recRoom = recRoomOf(rec);
    if (M.sel === rec) return 3;
    if (recRoom === room) {
      var dx = rec.x - M.x, dz = rec.z - M.z;
      if (dx * dx + dz * dz < 6.5) return 3;
      return 2;
    }
    if (room === "hall" || recRoom === "hall") return 1;
    var ra = ROOMS[room], rb = ROOMS[recRoom];
    if (ra && rb) {
      var md = Math.abs(ra.col - rb.col) + Math.abs(ra.row - rb.row);
      if (md === 1) return 2;
      if (md <= 2) return 1;
    }
    return 1;   /* baseline floor: a real photo at xs, never the bare placeholder */
  }
  function queueTex(rec, level) {
    for (var i = 0; i < texQueue.length; i++) if (texQueue[i].rec === rec) { texQueue[i].level = Math.max(texQueue[i].level, level); return; }
    texQueue.push({ rec: rec, level: level });
  }
  function texURL(rec, level) {
    return level >= 3 ? lgURL(rec.p) : (level === 2 ? smURL(rec.p) : (level === 1 ? xsURL(rec.p) : rec.p.file));
  }
  function pumpTex() {
    while (texBusy < 8 && texQueue.length) {
      /* priority: nearest queued print first; ties -> higher level */
      var bi = 0, bd = Infinity, bl = -1;
      for (var i = 0; i < texQueue.length; i++) {
        var q = texQueue[i], qdx = q.rec.x - M.x, qdz = q.rec.z - M.z, qd = qdx * qdx + qdz * qdz;
        if (qd < bd || (qd === bd && q.level > bl)) { bi = i; bd = qd; bl = q.level; }
      }
      var job = texQueue.splice(bi, 1)[0];
      if (job.level <= job.rec.level) continue;
      /* session cap: a level that already failed in the last minute
         is not retried while a fallback texture is on the frame */
      var startLevel = job.level;
      if (job.rec.badAbove && startLevel >= job.rec.badAbove && Date.now() - (job.rec.badStamp || 0) < 60000) startLevel = job.rec.badAbove - 1;
      if (startLevel <= job.rec.level && job.rec.tex) continue;
      if (startLevel < 0) continue;
      (function (job, tryLevel) {
        texBusy++;
        var img = new Image();
        img.onload = function () {
          texBusy--;
          if (!renderer) { pumpTex(); return; }
          var tx = new THREE.Texture(img);
          tx.encoding = THREE.sRGBEncoding;
          tx.anisotropy = 4;
          tx.needsUpdate = true;
          if (job.rec.tex) job.rec.tex.dispose();
          job.rec.tex = tx;
          job.rec.level = job.level;
          job.rec.retryAt = 0;
          job.rec.mesh.material.map = tx;
          job.rec.mesh.material.color.setHex(0xffffff);
          job.rec.mesh.material.needsUpdate = true;
          pumpTex();
        };
        img.onerror = function () {
          job.rec.badAbove = (job.rec.badAbove == null ? tryLevel : Math.min(job.rec.badAbove, tryLevel));
          job.rec.badStamp = Date.now();
          if (tryLevel > 0) { tryLevel--; img.src = texURL(job.rec, tryLevel); return; }
          texBusy--;
          job.rec.retryAt = Date.now() + 20000;
          var seen = false;
          for (var i = 0; i < texErrs.length; i++) if (texErrs[i] === job.rec.p.file) seen = true;
          if (!seen) texErrs.push(job.rec.p.file);
          pumpTex();
        };
        img.src = texURL(job.rec, tryLevel);
      })(job, startLevel);
    }
  }
  function refreshTextures() {
    var now = Date.now();
    PLAN.forEach(function (pl) {
      ROOMS[pl.ch].prints.forEach(function (rec) {
        var want = wantLevel(rec);
        if (want <= rec.level) return;
        if (rec.retryAt && now < rec.retryAt) return;
        /* already showing the best level that has not failed */
        if (rec.tex && rec.badAbove && now - (rec.badStamp || 0) < 60000 && want >= rec.badAbove) return;
        queueTex(rec, want);
      });
    });
    pumpTex();
  }

  /* ----- walk-platform grammar (2026-12-25, owner: jump onto /
     over low objects) -----
     Every BOX carries its real top height. A standable surface
     (a bench seat) stops blocking x/z once the visitor's feet
     reach its top, and supportAt() reports the surface under
     the visitor, so a jump can land on the seat and walking off
     its edge falls back to the floor. Low lips up to STEP_MAX
     are stepped over while walking; anything taller — the desk,
     the columns, the rope partition, the display case — keeps
     blocking exactly as before. The same grammar, values and
     wording live in the Art Museum (museum.js): the two museums
     share one walk system. Standard: layer-library
     viewer/walk-platform-STANDARD.md */
  var STEP_MAX = 0.30;   /* step-over cap: a high stair riser / doorstep */
  function supportAt(x, z) {
    var s = 0;
    for (var i = 0; i < BOXES.length; i++) {
      var b = BOXES[i];
      if (b.stand && x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && b.top > s) s = b.top;
    }
    return s;
  }

  /* ----- collision: circle vs wall segments + boxes ----- */
  function collide() {
    var R = 0.32, i, s, dx, dz, t, px, pz, d2;
    for (i = 0; i < SEGS.length; i++) {
      s = SEGS[i];
      dx = s.x1 - s.x0; dz = s.z1 - s.z0;
      t = ((M.x - s.x0) * dx + (M.z - s.z0) * dz) / (dx * dx + dz * dz || 1);
      t = Math.max(0, Math.min(1, t));
      px = s.x0 + dx * t; pz = s.z0 + dz * t;
      dx = M.x - px; dz = M.z - pz;
      d2 = dx * dx + dz * dz;
      if (d2 < R * R) {
        if (d2 < 1e-8) { dx = 0; dz = 1; d2 = 1; }
        var d = Math.sqrt(d2);
        M.x = px + dx / d * R;
        M.z = pz + dz / d * R;
      }
    }
    for (i = 0; i < BOXES.length; i++) {
      var b = BOXES[i];
      if (b.stand && M.yOff >= b.top - 1e-4) continue;   /* on / above a seat: it is ground, not a wall */
      px = Math.max(b.x0, Math.min(b.x1, M.x));
      pz = Math.max(b.z0, Math.min(b.z1, M.z));
      dx = M.x - px; dz = M.z - pz;
      d2 = dx * dx + dz * dz;
      if (d2 < R * R) {
        if (d2 < 1e-8) {
          /* v12: the centre landed INSIDE the box (a coarse substep
             at the button-dash tier can step past the face): leave
             through the NEAREST face. The old code always ejected
             +z, which teleported a west-side entry out through the
             bench's side — the player appeared to pass through it. */
          var pwA = M.x - b.x0, peA = b.x1 - M.x, psA = M.z - b.z0, pnA = b.z1 - M.z;
          var mnA = Math.min(pwA, peA, psA, pnA);
          if (mnA === pwA) M.x = b.x0 - R;
          else if (mnA === peA) M.x = b.x1 + R;
          else if (mnA === psA) M.z = b.z0 - R;
          else M.z = b.z1 + R;
          continue;
        }
        var d3 = Math.sqrt(d2);
        M.x = px + dx / d3 * R;
        M.z = pz + dz / d3 * R;
      }
    }
    M.x = Math.max(-18.9, Math.min(18.9, M.x));
    M.z = Math.max(-19.7, Math.min(19.7, M.z));
  }

  /* ----- selection: two-stage tap (v7 grammar, no ring) ----- */
  function showCaption() {
    if (!M.sel) { wCapBar.classList.remove("on"); return; }
    wCap.textContent = prettyTag(M.sel.p);
    var q = quoteFor(M.sel.p);
    wQuote.textContent = q;
    wQuote.style.display = q ? "" : "none";
    wCapBar.classList.add("on");
    showHint(t("tapAgain"), 2600);
  }
  function selectRec(rec, second) {
    if (!M.sel) M.preFocus = { x: M.x, z: M.z, yaw: M.yaw, pitch: M.pitch };
    enterFocus(rec, second);
  }
  function enterFocus(rec, second) {
    M.sel = rec;
    window.__PX_WALK__.sel = rec.p.file;
    M.visited[rec.p.file] = 1;
    var d = second ? 0.62 : 1.18;
    M.glide = {
      x0: M.x, z0: M.z, y0: M.yaw, p0: M.pitch,
      x1: rec.x + rec.nx * d, z1: rec.z + rec.nz * d,
      y1: Math.atan2(rec.nx, rec.nz), p1: 0,
      t: 0, dur: second ? 0.65 : 0.95
    };
    showCaption();
    refreshTextures();
  }
  function deselect() {
    M.sel = null;
    window.__PX_WALK__.sel = null;
    wCapBar.classList.remove("on");
    if (M.emptyTapTimer) { clearTimeout(M.emptyTapTimer); M.emptyTapTimer = 0; }
    refreshCtrls();
  }
  /* v12 focus exits (MEDICINE-map grammar): a single empty tap lets
     go in place — the walk pose is already synced from the orbit
     camera every frame, so walking simply resumes. A double tap on
     empty floor (320 ms / 48 px, the shared map window) resets to
     the pose held before the focus began. The single-tap exit is
     therefore deferred by the double-tap window. */
  function exitFocusInPlace() {
    M.orb = null;
    deselect();
  }
  function resetFocus() {
    var pf = M.preFocus;
    M.orb = null;
    deselect();
    if (pf) queueGlides([{ x0: M.x, z0: M.z, y0: M.yaw, p0: M.pitch, x1: pf.x, z1: pf.z, y1: pf.yaw, p1: pf.pitch, t: 0, dur: 0.7 }], null);
  }
  function onEmptyTap(cx, cy) {
    if (!M.orb) { deselect(); return; }
    var now = performance.now(), lt = M.lastEmptyTap;
    if (lt && now - lt.t < 320 && Math.hypot(cx - lt.x, cy - lt.y) < 48) {
      M.lastEmptyTap = null;
      if (M.emptyTapTimer) { clearTimeout(M.emptyTapTimer); M.emptyTapTimer = 0; }
      resetFocus();
      return;
    }
    M.lastEmptyTap = { t: now, x: cx, y: cy };
    if (M.emptyTapTimer) clearTimeout(M.emptyTapTimer);
    M.emptyTapTimer = setTimeout(function () {
      M.emptyTapTimer = 0;
      if (M.orb) exitFocusInPlace();
    }, 330);
  }
  function openFocus() {
    if (!M.sel) return;
    /* v12: the detail scrim is translucent — the top bar, caption
       bar, hint and minimap would ghost through it (two x buttons,
       the title twice). They rest while the detail is up; the
       detail carries its own close. */
    wTop.style.display = "none";
    wCapBar.style.display = "none";
    wHint.style.display = "none";
    if (miniMapEl) miniMapEl.style.display = "none";
    M.focus = M.sel.p.file;
    window.__PX_WALK__.focus = M.focus;
    /* fallback chain, same grammar as the texture manager:
       lg -> sm -> the original file, never a broken image */
    fImg.dataset.fb = "";
    fImg.onerror = function () {
      if (fImg.dataset.fb === "sm") { fImg.dataset.fb = "orig"; fImg.src = M.sel.p.file; }
      else if (!fImg.dataset.fb) { fImg.dataset.fb = "sm"; fImg.src = smURL(M.sel.p); }
      else fImg.onerror = null;
    };
    fImg.src = lgURL(M.sel.p);
    fImg.alt = prettyTag(M.sel.p);
    fCap.textContent = prettyTag(M.sel.p);
    var q = quoteFor(M.sel.p);
    fQuote.textContent = q;
    fQuote.style.display = q ? "" : "none";
    wFocus.hidden = false;
    refreshCtrls();   /* after M.focus is set, so the stick and action buttons rest too */
  }
  function closeFocus() {
    M.focus = null;
    window.__PX_WALK__.focus = null;
    wFocus.hidden = true;
    wTop.style.display = "";
    wCapBar.style.display = "";
    wHint.style.display = "";
    if (miniMapEl) miniMapEl.style.display = "";
    refreshCtrls();
  }
  /* detail backdrop tap: close the detail, then let go of the
     focus — back to walking, in that order (v12 grammar) */
  wFocus.addEventListener("click", function (e) {
    if (e.target === wFocus) { closeFocus(); if (M.orb) exitFocusInPlace(); }
  });
  fClose.addEventListener("click", closeFocus);
  wClose.addEventListener("click", function () { closeWalk(); });

  /* ----- v9: jump ----- */
  var GRAV = 12.5, JVY = 4.1;   /* continuous apex = JVY^2 / (2*GRAV) ~= 0.67 m; discrete-step apex ~= 0.59 m — clears the 0.465 m bench seat (walk-platform grammar, shared with ART; JVY 3.7 peaked at ~= 0.46 m, below the seat) */
  function doJump() {
    if (!M.open || M.focus || M.orb || M.travel) return;
    if (M.yOff <= supportAt(M.x, M.z) + 0.001 && M.vy === 0) M.vy = JVY;
  }

  /* ----- v9: fullscreen — the walk overlay itself is the fullscreen
     element, so the canvas, HUD, caption card, focus view and every
     button are inside the fullscreen subtree and can never be
     painted over by page chrome (the MEDICINE map's rule). ----- */
  var fsFallback = false;
  function fsActive() { return !!(document.fullscreenElement || document.webkitFullscreenElement || fsFallback); }
  /* Route selection (2026-12-23, swipe-exit fix): (1) iOS / iPadOS
     Safari exits native fullscreen on a downward swipe from the top
     edge — a browser gesture no page code can suppress — so on Apple
     touch devices the pseudo-fullscreen frame is taken from the
     start. Detection is capability-based: iPadOS 13+ sends a desktop
     Mac UA, but its platform is MacIntel WITH multi-touch, while a
     real Mac reports maxTouchPoints 0. (2) A native request can also
     "succeed" in an in-app WebView while the walk never actually
     fills the viewport, leaving the state claiming fullscreen over
     an embedded view: entry is judged by measurement below — if the
     walk does not cover the visible viewport shortly after entry,
     the native route counts as failed and the fallback frame takes
     over, so the button's state always matches reality. */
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
  function enterFsFallback() {
    if (fsFallback) return;
    fsFallback = true;
    walk.classList.add("px-fs-fake");
    try { document.documentElement.classList.add("px-fs-lock"); } catch (e) {}
    applyViewportFit();
    onFsChange();
  }
  function exitFsFallback() {
    if (!fsFallback) return;
    fsFallback = false;
    walk.classList.remove("px-fs-fake");
    walk.style.width = ""; walk.style.height = "";
    try { document.documentElement.classList.remove("px-fs-lock"); } catch (e) {}
    onFsChange();
    applyViewportFit();
  }
  function toggleFs() {
    try {
      if (fsFallback) { exitFs(); }
      else if (document.fullscreenElement || document.webkitFullscreenElement) {
        toggleFs._n = (toggleFs._n || 0) + 1;
        var ex = document.exitFullscreen || document.webkitExitFullscreen;
        if (ex) ex.call(document);
      } else if (fsTouchIOS()) {
        enterFsFallback();
      } else {
        var rq = walk.requestFullscreen || walk.webkitRequestFullscreen;
        if (rq) {
          var pr = rq.call(walk);
          if (pr && pr.catch) pr.catch(function () { enterFsFallback(); });
          /* engines that expose the API but silently never enter
             fullscreen (some WebViews): fall back if no change lands */
          var attempt = (toggleFs._n = (toggleFs._n || 0) + 1);
          setTimeout(function () {
            if (toggleFs._n === attempt && M.open && !fsActive()) enterFsFallback();
          }, 450);
          /* engines that "enter" fullscreen on paper while the walk
             never actually fills the viewport (in-app WebViews):
             judged by measurement — leave native, take the frame */
          setTimeout(function () {
            if (toggleFs._n === attempt && M.open && !fsFallback &&
                (document.fullscreenElement === walk || document.webkitFullscreenElement === walk) &&
                !(fsCoversVp(walk) && fsDisplayFull())) {
              var ex2 = document.exitFullscreen || document.webkitExitFullscreen;
              try { if (ex2) ex2.call(document); } catch (e) {}
              enterFsFallback();
            }
          }, 800);
        } else enterFsFallback();
      }
    } catch (e) { enterFsFallback(); }
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }
  function exitFs() {
    /* exit BOTH states: a native request that lands late (after the
       fallback frame is already up) leaves the two engaged at once,
       and dropping only one strands the page — the walk gets hidden
       while it is still the fullscreen element, and nothing on the
       wall behind can be reached (the owner's 2026-12-23 report:
       back to the wall from fullscreen, then stuck). */
    if (fsFallback) exitFsFallback();
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      try {
        var ex = document.exitFullscreen || document.webkitExitFullscreen;
        if (ex) ex.call(document);
      } catch (e) {}
    }
  }
  function onFsChange() {
    /* a native entry that lands while the fallback frame is up
       leaves both engaged: keep exactly one — the native one when
       it really is a fullscreen display, otherwise the frame */
    if (fsFallback && (document.fullscreenElement === walk || document.webkitFullscreenElement === walk)) {
      if (fsDisplayFull()) exitFsFallback();
      else {
        try {
          var ex3 = document.exitFullscreen || document.webkitExitFullscreen;
          if (ex3) ex3.call(document);
        } catch (e) {}
      }
    }
    M.fs = fsActive();
    fsBtn.innerHTML = M.fs ? SVG_FS_OUT : SVG_FS_IN;
    fsBtn.setAttribute("aria-label", t(M.fs ? "fullExit" : "full"));
    onResize();
  }
  fsBtn.addEventListener("click", toggleFs);
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);

  /* ----- v9: dash (hold) + jump button bindings -----
     v10: the buttons claim their own touches at the source —
     stopPropagation on pointerdown AND a redundant touchstart
     binding (iOS WebViews where a canvas look-drag layer could
     otherwise swallow the touch before the button ever sees it).
     A duplicate jump from the second binding is a no-op: doJump
     only fires from the floor (vy === 0). ----- */
  (function () {
    var off = function () { M.dashBtn = false; dashBtn.classList.remove("on"); };
    var on = function (e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      M.dashBtn = true;
      dashBtn.classList.add("on");
      if (e && e.pointerId !== undefined) { try { dashBtn.setPointerCapture(e.pointerId); } catch (err) {} }
    };
    dashBtn.addEventListener("pointerdown", on);
    dashBtn.addEventListener("touchstart", on, { passive: false });
    dashBtn.addEventListener("pointerup", off);
    dashBtn.addEventListener("pointercancel", off);
    dashBtn.addEventListener("lostpointercapture", off);
    dashBtn.addEventListener("touchend", off);
    dashBtn.addEventListener("touchcancel", off);
    var jmp = function (e) { if (e) { e.preventDefault(); e.stopPropagation(); } doJump(); };
    jumpBtn.addEventListener("pointerdown", jmp);
    jumpBtn.addEventListener("touchstart", jmp, { passive: false });
    jumpBtn.addEventListener("click", jmp);
  })();

  /* ----- v9: scroll can never become size — iOS gesture zoom is
     refused on the whole overlay, and wheel over the top bar (the
     one part not covered by the canvas's own travel handler) is
     swallowed instead of chaining to the page behind. Pinch is
     neutralised in bindInput: a second pointer freezes the look
     drag, and nothing anywhere maps pinch to FOV or size. ----- */
  walk.addEventListener("gesturestart", function (e) { e.preventDefault(); });
  walk.addEventListener("gesturechange", function (e) { e.preventDefault(); });
  walk.addEventListener("gestureend", function (e) { e.preventDefault(); });
  wTop.addEventListener("wheel", function (e) { e.preventDefault(); }, { passive: false });

  /* ----- input: joystick (left) + look drag (right) + tap + keys ----- */
  var COARSE = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  function bindInput(cv) {
    var lookId = null, lookLast = null, downAt = 0, downPos = null, downSel = null, moved = 0;
    var ptrs = {};   /* v9: live canvas pointers — a second one means pinch */
    var pinchD = 0;   /* v12: live pinch span while orbiting a print */
    cv.addEventListener("pointerdown", function (e) {
      if (e.pointerId === joyId) return;   /* claimed by the joystick (capture phase ran first) */
      if (M.travel) return;   /* v12: map travel glide — input is locked */
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(ptrs).length > 1) {
        /* pinch: freeze the look drag and drop any pending tap.
           In the focus orbit the pinch moves the camera in and
           out (v12); everywhere else pinch never maps to FOV or
           size (v9 scroll-size lock). */
        lookId = null; lookLast = null; downPos = null;
        if (M.orb) {
          var ids = Object.keys(ptrs);
          pinchD = Math.hypot(ptrs[ids[0]].x - ptrs[ids[1]].x, ptrs[ids[0]].y - ptrs[ids[1]].y);
        }
        return;
      }
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      lookId = e.pointerId;
      lookLast = { x: e.clientX, y: e.clientY };
      downAt = performance.now(); moved = 0;
      downPos = { x: e.clientX, y: e.clientY };
      downSel = M.sel;
      if (M.orb) { M.orb.drag = true; M.orb.vaz = 0; M.orb.vel = 0; M.orb.lastT = performance.now(); }
      else M.glide = null;
    });
    cv.addEventListener("pointermove", function (e) {
      if (ptrs[e.pointerId]) {
        ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (M.orb && Object.keys(ptrs).length > 1) {
          var ids2 = Object.keys(ptrs);
          var nd = Math.hypot(ptrs[ids2[0]].x - ptrs[ids2[1]].x, ptrs[ids2[0]].y - ptrs[ids2[1]].y);
          if (pinchD > 0 && nd > 0) M.orb.dist = Math.max(0.55, Math.min(5.5, M.orb.dist * pinchD / nd));
          pinchD = nd;
          return;
        }
      }
      if (e.pointerId !== lookId || !lookLast) return;
      var dx = e.clientX - lookLast.x, dy = e.clientY - lookLast.y;
      lookLast = { x: e.clientX, y: e.clientY };
      if (downPos) moved = Math.max(moved, Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y));
      if (moved > 9) {
        if (M.orb) {
          /* v12: orbit the print — the shared map values
             (0.0052 rad/px; inertia exp(-3.2 dt) runs in loop) */
          var O = M.orb, now = performance.now();
          var dtE = Math.max(1, now - (O.lastT || now)) / 1000;
          O.lastT = now;
          var dAz = -dx * 0.0052, dEl = dy * 0.0052;
          O.az += dAz;
          O.el = Math.max(-0.15, Math.min(1.15, O.el + dEl));
          O.vaz = dAz / dtE; O.vel = dEl / dtE;
        } else {
          M.yaw -= dx * 0.0042;
          /* pitch reaches +-1.54 rad (~88 deg, user, 2026-12-24): the old
             +-0.62 rad (~35 deg) wall stopped a look up/down far short of
             vertical; matches the ART museum look grammar */
          M.pitch = Math.max(-1.54, Math.min(1.54, M.pitch - dy * 0.0032));
        }
      }
    });
    function up(e) {
      delete ptrs[e.pointerId];
      if (Object.keys(ptrs).length < 2) pinchD = 0;
      if (M.orb) M.orb.drag = false;
      if (e.pointerId === lookId) lookId = null;
      if (downPos && performance.now() - downAt < 450 && moved < 9) handleTap(e.clientX, e.clientY, downSel);
      downPos = null;
    }
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", function (e) {
      e.preventDefault();
      if (M.travel) return;
      if (M.orb) { M.orb.dist = Math.max(0.55, Math.min(5.5, M.orb.dist * (e.deltaY > 0 ? 1.12 : 0.89))); return; }
      M.glide = null;
      var step = (e.deltaY > 0 ? -1 : 1) * 0.55;
      M.x += -Math.sin(M.yaw) * step;
      M.z += -Math.cos(M.yaw) * step;
      collide();
    }, { passive: false });
    /* joystick: base fixed at the lower-left corner.
       v10: the hit side is far wider than the visible base — the
       base element itself (plus its 46px transparent ::after halo)
       starts a drag centred on the base, and the scene-side claim
       zone covers the whole left 55% / lower 78% of the view, so
       edge-of-base and edge-of-screen touches steer too. The
       visible 116px base is unchanged.
       v11: every claim/move/release path below exists twice —
       pointer events AND touch events (see the touch fallback
       block) — so a touch that starts dead-centre on the stick
       starts a drag no matter which event family the engine
       delivers.
       v16 (2026-12-24): the floating scene-side claim zone is
       gone — it swallowed centre taps meant for works (the same
       complaint fixed in the Art Museum the same day). The base
       stays at its corner, and only a touch that starts on the
       base or in the small pad around it may claim the stick;
       the rest of the scene, centre included, belongs to
       look / tap. */
    var joyId = null, joyCx = 0, joyCy = 0, joyTouchId = null;
    function joyClaimed() { return joyId !== null || joyTouchId !== null; }
    var JOY_PAD = 44;
    function inJoyHome(cx, cy) {
      var jr = joy.getBoundingClientRect();
      if (!jr.width) return false;
      return cx >= jr.left - JOY_PAD && cx <= jr.right + JOY_PAD &&
             cy >= jr.top - JOY_PAD && cy <= jr.bottom + JOY_PAD;
    }
    function joyHomeCentre() {
      var jr = joy.getBoundingClientRect();
      if (!jr.width) return null;
      return { x: jr.left + jr.width / 2, y: jr.top + jr.height / 2 };
    }
    function startJoyAt(cx, cy) {
      if (M.travel || M.orb) return false;   /* v12: stick rests during travel glides and print focus */
      var r = wView.getBoundingClientRect();
      joyCx = cx; joyCy = cy;
      var hw = joy.offsetWidth / 2;   /* v14: centre on the touch with the stick's actual size (96px in landscape-compact, not always 116px) */
      joy.style.left = (cx - r.left - hw) + "px";
      joy.style.top = (cy - r.top - hw) + "px";
      joy.style.bottom = "auto";
      joy.classList.add("on");
      M.joyOn = true;
      M.glide = null;
      return true;
    }
    function joyDeflect(x, y) {
      if (M.travel || M.orb) return;
      var dx = x - joyCx, dy = y - joyCy;
      var len = Math.hypot(dx, dy), max = 46;
      if (len > max) { dx = dx / len * max; dy = dy / len * max; }
      knob.style.transform = "translate(" + dx + "px," + dy + "px)";
      M.joyX = dx / max; M.joyY = dy / max;
      M.glide = null;
    }
    function endJoy() {
      joyId = null; joyTouchId = null;
      M.joyOn = false; M.joyX = 0; M.joyY = 0;
      knob.style.transform = "";
      /* v14: the rest position belongs to the stylesheet (the base
         rule carries the safe-area insets; the landscape-compact
         rule tucks the stick under the shrunken minimap). The old
         hardcoded inline reset overrode both. */
      joy.style.left = ""; joy.style.top = ""; joy.style.bottom = "";
    }
    joy.addEventListener("pointerdown", function (e) {
      e.preventDefault(); e.stopPropagation();
      if (!COARSE || joyClaimed()) return;
      var jr = joy.getBoundingClientRect();
      if (!startJoyAt(jr.left + jr.width / 2, jr.top + jr.height / 2)) return;
      joyId = e.pointerId;
      /* replay this first touch as an immediate deflection toward
         where on the halo it actually landed */
      if (Math.hypot(e.clientX - joyCx, e.clientY - joyCy) > 4) joyDeflect(e.clientX, e.clientY);
    });
    wScene.addEventListener("pointerdown", function (e) {
      if (!COARSE || joyClaimed() || M.orb || M.travel) return;   /* v12: in print focus the drag orbits — the stick must not claim the touch */
      if (!inJoyHome(e.clientX, e.clientY)) return;
      var c = joyHomeCentre();
      if (!c || !startJoyAt(c.x, c.y)) return;
      joyId = e.pointerId;
      if (Math.hypot(e.clientX - joyCx, e.clientY - joyCy) > 4) joyDeflect(e.clientX, e.clientY);
    }, true);
    window.addEventListener("pointermove", function (e) {
      if (joyId === null || e.pointerId !== joyId) return;
      joyDeflect(e.clientX, e.clientY);
    });
    function joyUp(e) {
      if (joyId === null || e.pointerId !== joyId) return;
      endJoy();
    }
    window.addEventListener("pointerup", joyUp);
    window.addEventListener("pointercancel", joyUp);
    /* v11: touch-event fallback for the stick — the same redundant
       binding the action buttons got in v10. The v10 base handler
       was pointer-only (its touchstart was a stopPropagation stub),
       so on any engine/WebView that delivers the gesture as touch
       events without pointer events, a touch starting dead-centre
       on the stick never started a drag at all. Whichever family
       arrives first claims the stick; the other is ignored via
       joyClaimed(). Covers the base/halo element itself and the
       scene-side claim zone, mirroring the pointer paths. */
    function findChangedTouch(e, id) {
      if (!e.changedTouches) return null;
      for (var i = 0; i < e.changedTouches.length; i++)
        if (e.changedTouches[i].identifier === id) return e.changedTouches[i];
      return null;
    }
    function claimTouch(t, cx, cy) {
      if (!startJoyAt(cx, cy)) return;
      joyTouchId = t.identifier;
      if (Math.hypot(t.clientX - joyCx, t.clientY - joyCy) > 4) joyDeflect(t.clientX, t.clientY);
    }
    joy.addEventListener("touchstart", function (e) {
      e.stopPropagation();
      if (!COARSE || joyClaimed()) return;
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      var jr = joy.getBoundingClientRect();
      claimTouch(t, jr.left + jr.width / 2, jr.top + jr.height / 2);
    }, { passive: true });
    wScene.addEventListener("touchstart", function (e) {
      if (!COARSE || joyClaimed() || M.orb || M.travel) return;   /* v12: same as the pointer claim */
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      if (!inJoyHome(t.clientX, t.clientY)) return;
      var c = joyHomeCentre();
      if (c) claimTouch(t, c.x, c.y);
    }, { capture: true, passive: true });
    window.addEventListener("touchmove", function (e) {
      if (joyTouchId === null) return;
      var t = findChangedTouch(e, joyTouchId);
      if (!t) return;
      if (e.cancelable) e.preventDefault();
      joyDeflect(t.clientX, t.clientY);
    }, { passive: false });
    function joyTouchUp(e) {
      if (joyTouchId === null) return;
      if (!findChangedTouch(e, joyTouchId)) return;
      endJoy();
    }
    window.addEventListener("touchend", joyTouchUp);
    window.addEventListener("touchcancel", joyTouchUp);
  }
  function handleTap(cx, cy, prevSel) {
    if (!renderer || !camera) return;
    if (M.travel) return;   /* map travel glide: input is locked */
    var rect = renderer.domElement.getBoundingClientRect();
    rayc.setFromCamera({ x: ((cx - rect.left) / rect.width) * 2 - 1, y: -((cy - rect.top) / rect.height) * 2 + 1 }, camera);
    var hits = rayc.intersectObjects(photoMeshes, false);
    var rec = null;
    for (var i = 0; i < hits.length; i++) if (hits[i].distance < 9) { rec = hits[i].object.userData.rec; break; }
    window.__PX_WALK__.hitAt = rec ? rec.p.file : null;
    if (!rec) { onEmptyTap(cx, cy); return; }
    M.lastEmptyTap = null;
    if (M.emptyTapTimer) { clearTimeout(M.emptyTapTimer); M.emptyTapTimer = 0; }
    if (prevSel === rec && M.focus !== rec.p.file) { openFocus(); return; }
    if (M.orb) M.orb = null;   /* chaining to another print: leave the orbit, the approach glide takes over */
    selectRec(rec, false);
  }
  /* v12: focus orbit initialisation — the orbit starts from wherever
     the approach glide stopped, centred on the print itself */
  function initOrbit() {
    var rec = M.sel;
    if (!rec) return;
    var cxp = rec.x + rec.nx * 0.196, czp = rec.z + rec.nz * 0.196;
    var dx = M.x - cxp, dz = M.z - czp, dy = EYE - HANG;
    var dist = Math.max(0.55, Math.min(5.5, Math.hypot(Math.hypot(dx, dz), dy)));
    M.orb = {
      rec: rec, cx: cxp, cy: HANG, cz: czp,
      az: Math.atan2(dx, dz),
      el: Math.asin(Math.max(-1, Math.min(1, dy / dist))),
      dist: dist, vaz: 0, vel: 0, drag: false, lastT: 0
    };
    if (!M.orbHinted) { M.orbHinted = true; showHint(t("freeHint"), 3600); }
    refreshCtrls();
  }
  window.addEventListener("keydown", function (e) {
    if (!M.open) return;
    var k = e.key.toLowerCase();
    if (k === "escape") { if (M.focus) closeFocus(); else closeWalk(); return; }
    if (k === "shift") { M.shift = true; return; }
    if (k === " ") { e.preventDefault(); doJump(); return; }
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].indexOf(k) >= 0) {
      if (M.travel) return;
      M.keys[k] = true; M.glide = null;
      if (k.indexOf("arrow") === 0) e.preventDefault();
    }
  });
  window.addEventListener("keyup", function (e) {
    var k = e.key.toLowerCase();
    if (k === "shift") M.shift = false;
    if (M.keys[k] !== undefined) M.keys[k] = false;
  });

  /* ----- main loop ----- */
  var rafId = 0, lastT = 0, fpsN = 0, fpsT = 0;
  function loop(ts) {
    if (!M.open) { rafId = 0; return; }
    rafId = requestAnimationFrame(loop);
    var rawDt = lastT ? (ts - lastT) / 1000 : 0.016;
    lastT = ts;
    fpsN++; fpsT += rawDt;
    if (fpsT >= 1) { window.__PX_WALK__.fps = Math.round(fpsN / fpsT * 10) / 10; fpsN = 0; fpsT = 0; }
    /* integrate in substeps of <= 50 ms of game time, up to 0.9 s per
       frame: game time tracks real time even on a slow renderer,
       and a fast step can never tunnel through a wall */
    var total = Math.min(0.9, Math.max(0.001, rawDt));
    var nSub = Math.max(1, Math.min(18, Math.ceil(total / 0.05)));
    var dt = total / nSub;
    for (var sub = 0; sub < nSub; sub++) stepWorld(dt);
    /* v9: dash feedback is a slight FOV widening (68 -> 74) and
       nothing else; scroll/pinch never touch the FOV (see the
       scroll-size lock in bindInput and the overlay handlers) */
    var spdNow = Math.hypot(M.vx, M.vz);
    var fovT = ((M.dashBtn || M.shift) && spdNow > 1.2) ? 80 : ((M.dash && spdNow > 1.2) ? 74 : 68);
    if (Math.abs(camera.fov - fovT) > 0.05) {
      camera.fov += (fovT - camera.fov) * Math.min(1, rawDt * 6);
      camera.updateProjectionMatrix();
    }
    /* v12: focus orbit — once the approach glide lands, the camera
       orbits the print (drag 0.0052 rad/px with exp(-3.2 dt)
       inertia, pinch to move in/out: the MEDICINE-map grammar).
       The walk pose is synced from the orbit every frame, so
       letting go resumes walking exactly where the camera is. */
    if (M.sel && !M.glide && !M.travel && !M.focus && !M.orb) initOrbit();
    if (M.orb && !M.focus) {
      var O = M.orb;
      if (!O.drag) {
        O.az += O.vaz * rawDt;
        O.el = Math.max(-0.15, Math.min(1.15, O.el + O.vel * rawDt));
        var dec = Math.exp(-3.2 * rawDt);
        O.vaz *= dec; O.vel *= dec;
        if (Math.abs(O.vaz) < 0.002) O.vaz = 0;
        if (Math.abs(O.vel) < 0.002) O.vel = 0;
      }
      var ce = Math.cos(O.el);
      var ocx = O.cx + O.dist * ce * Math.sin(O.az);
      var ocz = O.cz + O.dist * ce * Math.cos(O.az);
      camera.position.set(ocx, O.cy + O.dist * Math.sin(O.el), ocz);
      camera.lookAt(O.cx, O.cy, O.cz);
      M.x = ocx; M.z = ocz; M.yaw = O.az; M.pitch = -O.el;
    } else {
      camera.position.set(M.x, EYE + M.yOff, M.z);
      camera.rotation.order = "YXZ";
      camera.rotation.y = M.yaw;
      camera.rotation.x = M.pitch;
    }
    window.__PX_WALK__.fov = Math.round(camera.fov * 10) / 10;
    window.__PX_WALK__.yOff = Math.round(M.yOff * 1000) / 1000;
    window.__PX_WALK__.dash = !!M.dash;
    window.__PX_WALK__.speed = Math.round(Math.hypot(M.vx, M.vz) * 100) / 100;
    updateMapMarker();
    var rm = roomAt(M.x, M.z);
    if (rm !== M.room) { M.room = rm; refreshHud(); refreshTextures(); texTimer = 0; }
    texTimer += total;
    if (texTimer > 1.5) { texTimer = 0; refreshTextures(); }
    if (fxTick) fxTick(ts * 0.001);
    renderer.render(scene, camera);
  }
  function stepWorld(dt) {
    /* jump physics — a gravity arc in every substep, whatever
       else is happening. The landing is the support under the
       visitor (supportAt): a bench seat when the arc ends over
       one, the floor otherwise; walking off a seat's edge falls
       back to the floor. collide() below only ever speaks x/z,
       and a seat stops blocking once the feet reach its top. */
    var supY = supportAt(M.x, M.z);
    if (M.vy === 0 && M.yOff <= supY + 0.001 && supY - M.yOff <= STEP_MAX) {
      M.yOff = supY;   /* grounded: follow the support, stepping up low lips */
    } else if (M.vy !== 0 || M.yOff > supY) {
      M.vy -= GRAV * dt;
      M.yOff += M.vy * dt;
      if (M.vy <= 0 && M.yOff <= supY) { M.yOff = supY; M.vy = 0; }
      if (M.yOff < 0) { M.yOff = 0; M.vy = 0; }
      if (M.yOff > (M.peakY || 0)) M.peakY = M.yOff;   /* probe: true apex, even between frames */
    }
    var f = 0, s = 0;
    if (!M.orb) {   /* v12: while a print is focused, walk input rests — the drag orbits instead */
      if (M.keys.w || M.keys.arrowup) f += 1;
      if (M.keys.s || M.keys.arrowdown) f -= 1;
      if (M.keys.d) s += 1;
      if (M.keys.a) s -= 1;
      if (M.keys.arrowleft) M.yaw += dt * 1.7;
      if (M.keys.arrowright) M.yaw -= dt * 1.7;
      if (M.joyOn) { f += -M.joyY; s += M.joyX; }
    }
    /* v9: dash — held button, held Shift, or the stick pushed to
       its edge (input magnitude >= 0.95 before normalisation)
       v12: the held BUTTON (or Shift) is its own faster tier. At a
       full stick tilt the edge dash was already engaged, so pressing
       the button changed nothing at all — the owner's report. The
       button tier (7.8) sits above the stick-edge tier (5.2), so
       the button always makes a perceptible difference; the walk
       speed (2.6) and the stick-edge tier are unchanged. */
    var mag = Math.hypot(f, s);
    M.dash = !!(f || s) && (M.dashBtn || M.shift || (M.joyOn && mag >= 0.95));
    if (M.glide) {
      var G = M.glide;
      G.t += dt / G.dur;
      var k = G.t >= 1 ? 1 : 1 - Math.pow(1 - G.t, 3);
      M.x = G.x0 + (G.x1 - G.x0) * k;
      M.z = G.z0 + (G.z1 - G.z0) * k;
      var dy = G.y1 - G.y0;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      M.yaw = G.y0 + dy * k;
      M.pitch = G.p0 + (G.p1 - G.p0) * k;
      if (G.t >= 1) { M.glide = null; advanceTravel(); }
    } else if (f || s) {
      var len = Math.hypot(f, s);
      if (len > 1) { f /= len; s /= len; }
      var sp = (M.dashBtn || M.shift) ? 7.8 : (M.dash ? 5.2 : 2.6), sy = Math.sin(M.yaw), cy = Math.cos(M.yaw);
      var txv = (-sy * f + cy * s) * sp, tzv = (-cy * f - sy * s) * sp;
      M.vx += (txv - M.vx) * Math.min(1, dt * 9);
      M.vz += (tzv - M.vz) * Math.min(1, dt * 9);
      M.x += M.vx * dt; M.z += M.vz * dt;
      collide();
    } else {
      M.vx *= 0.8; M.vz *= 0.8;
    }
  }

  /* ----- boot: three.js is vendored beside this file, loaded lazily ----- */
  function failWalk(msg) {
    M.failed = msg || "webgl";
    window.__PX_WALK__.engine = "failed";
    loadVeil.hidden = true;
    errMsg.textContent = t("noWebgl");
    errVeil.hidden = false;
  }
  function buildScene() {
    THREE = window.THREE;
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputEncoding = THREE.sRGBEncoding;
    /* v16 dream: filmic tone mapping (ACES) — architecture shades like
       an architectural photograph; photos and signs opt out per-material
       (toneMapped=false) so the works keep their own brightness. */
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.className = "px-glcanvas";
    glHost.appendChild(renderer.domElement);
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x14120e);
    /* v16 dream: a breath of air — gentle aerial perspective so the
       enfilade falls off with distance. Additive light FX opt out. */
    scene.fog = new THREE.Fog(0x14120e, 26, 64);
    /* v15 quality: real lights + a procedurally built environment.
       The env scene is a bright-window room rendered once through
       PMREM (no image files); metals and polished floors pick up
       its reflections. Hemisphere + key light are tuned so the
       matte architecture keeps the exposure the room was set with,
       while faces finally shade against each other. */
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x77685a, 0.95));
    var key = new THREE.DirectionalLight(0xffe8c4, 0.42);
    key.position.set(8, 14, 6);
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xdfe8ff, 0.14);
    fill.position.set(-6, 10, -8);
    scene.add(fill);
    try {
      var envScene = new THREE.Scene();
      var envRoom = new THREE.Mesh(
        new THREE.BoxGeometry(40, 20, 40),
        new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: 0x8a8074 }));
      envRoom.position.y = 8;
      envScene.add(envRoom);
      [[0, 9, -19.5, 26, 7, 0], [0, 9, 19.5, 26, 7, Math.PI], [-19.5, 9, 0, 26, 7, Math.PI / 2], [19.5, 9, 0, 26, 7, -Math.PI / 2]].forEach(function (p) {
        var win = new THREE.Mesh(new THREE.PlaneGeometry(p[3], p[4]),
          new THREE.MeshBasicMaterial({ color: 0xfff2dc }));
        win.position.set(p[0], p[1], p[2]); win.rotation.y = p[5];
        envScene.add(win);
      });
      var ceilGlow = new THREE.Mesh(new THREE.PlaneGeometry(30, 30),
        new THREE.MeshBasicMaterial({ color: 0xffe9c8 }));
      ceilGlow.rotation.x = Math.PI / 2; ceilGlow.position.y = 17.5;
      envScene.add(ceilGlow);
      var pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(envScene, 0.04).texture;
      pmrem.dispose();
    } catch (e) { /* environment is an enhancement; lights still apply */ }
    camera = new THREE.PerspectiveCamera(68, 1, 0.08, 90);
    rayc = new THREE.Raycaster();
    buildArchitecture();
    bindInput(renderer.domElement);
    onResize();
    M.built = true;
    window.__PX_WALK__.engine = "webgl-museum";
  }
  function bootThree() {
    if (M.built || M.building) return;
    M.building = true;
    loadVeil.hidden = false;
    var done = function () {
      M.building = false;
      try { buildScene(); }
      catch (e) { failWalk("build"); return; }
      loadVeil.hidden = true;
      afterOpen();
    };
    if (window.THREE) { done(); return; }
    var s = document.createElement("script");
    s.src = "../shared/three.min.js";
    s.onload = done;
    s.onerror = function () { M.building = false; failWalk("load"); };
    document.head.appendChild(s);
  }
  function onResize() {
    if (!renderer) return;
    var w = wView.clientWidth || window.innerWidth, h = wView.clientHeight || window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  /* v10: size follows the REAL viewport — visualViewport, dvh and
     both resize + orientationchange (with post-rotation retries,
     since some engines report the old size on the first tick) */
  function applyViewportFit() {
    if (fsFallback) {
      var vv = window.visualViewport;
      var w = vv ? vv.width : window.innerWidth, h = vv ? vv.height : window.innerHeight;
      walk.style.width = w + "px"; walk.style.height = h + "px";
    }
    onResize();
  }
  window.addEventListener("resize", applyViewportFit);
  window.addEventListener("orientationchange", function () {
    applyViewportFit();
    setTimeout(applyViewportFit, 60);
    setTimeout(applyViewportFit, 300);
    setTimeout(applyViewportFit, 650);
  });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", applyViewportFit);

  function afterOpen() {
    refreshHud();
    refreshTextures();
    if (!M.hinted) {
      M.hinted = true;
      showHint(t("musHint"), 4200);
    }
    if (!rafId) { lastT = 0; rafId = requestAnimationFrame(loop); }
  }
  function openWalk() {
    if (M.open) return;
    M.open = true;
    window.__PX_WALK__.open = true;
    M.savedY = window.scrollY || 0;
    M.x = -4.0; M.z = 16.4; M.yaw = -Math.PI / 2; M.pitch = 0;
    M.vx = 0; M.vz = 0; M.sel = null; M.focus = null; M.glide = null;
    M.vy = 0; M.yOff = 0; M.dashBtn = false; M.dash = false; M.shift = false;
    M.room = "hall";
    M.orb = null; M.travel = null; M.preFocus = null;
    buildMaps();
    closeMap();
    deselect();
    closeFocus();
    errVeil.hidden = true;
    walk.hidden = false;
    document.body.style.overflow = "hidden";
    refreshCtrls();
    refreshHud();
    if (M.failed) { failWalk(M.failed); return; }
    if (M.built) { onResize(); afterOpen(); return; }
    bootThree();
  }
  function closeWalk() {
    if (!M.open) return;
    closeMap();
    M.orb = null; M.travel = null; M.glide = null;
    M.open = false;
    window.__PX_WALK__.open = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    closeFocus();
    exitFs();
    walk.hidden = true;
    joy.classList.remove("on");
    acts.classList.remove("on");
    document.body.style.overflow = "";
    window.scrollTo(0, M.savedY);
  }

  /* ----- entrance plate: the door becomes the museum entrance ----- */
  var doorPlate = el("div", "pxm-doorplate");
  var dpName = el("div", "pxm-dp-name", "ALL THE PHOTOS");
  var dpSub = el("div", "pxm-dp-sub", t("musSub"));
  var dpMeta = el("div", "pxm-dp-meta", "");
  var dpRooms = el("div", "pxm-dp-rooms", "");
  doorPlate.appendChild(dpName); doorPlate.appendChild(dpSub);
  doorPlate.appendChild(dpMeta); doorPlate.appendChild(dpRooms);
  var dpStyle = document.createElement("style");
  dpStyle.textContent = [
    ".pxm-doorplate{margin-top:34px;border:1px solid rgba(243,239,227,.28);padding:20px 26px 16px;text-align:center;max-width:min(680px,92vw);background:rgba(243,239,227,.04)}",
    ".pxm-dp-name{font-family:Georgia,serif;font-size:clamp(19px,3.4vw,27px);letter-spacing:.24em;text-indent:.24em}",
    ".pxm-dp-sub{margin-top:6px;font-size:12.5px;letter-spacing:.34em;text-indent:.34em;opacity:.8}",
    ".pxm-dp-meta{margin-top:10px;font-size:11.5px;letter-spacing:.18em;opacity:.65}",
    ".pxm-dp-rooms{margin-top:12px;font-size:11.5px;line-height:2;letter-spacing:.08em;opacity:.85}"
  ].join("");
  document.head.appendChild(dpStyle);
  function refreshDoorPlate() {
    dpSub.textContent = t("musSub");
    dpMeta.textContent = t("openNow") + " · " + PHOTOS.length + " " + t("worksWord") + " · " + PLAN.length + " " + t("galleries");
    dpRooms.textContent = PLAN.map(function (pl) {
      var R = ROOMS[pl.ch];
      return t("galleryWord") + " " + R.num + " " + chName(pl.ch);
    }).join("　·　");
  }
  refreshDoorPlate();
  var actsEl = door.querySelector(".px-acts");
  if (actsEl && actsEl.parentNode) actsEl.parentNode.insertBefore(doorPlate, actsEl.nextSibling);

  /* walk entry bar above the crate wall (kept from v7) */
  var walkBarBtn = null;
  var crate = document.getElementById("crateSec");
  if (crate) {
    var bar2 = el("div", "px-walkbar");
    walkBarBtn = el("button", "px-btn", t("walk"));
    walkBarBtn.type = "button";
    walkBarBtn.addEventListener("click", function () { openWalk(); });
    bar2.appendChild(walkBarBtn);
    var grid = document.getElementById("wallGrid");
    if (grid) crate.insertBefore(bar2, grid);
    else crate.appendChild(bar2);
  }

  /* ----- language: everything follows the selected language ----- */
  function pxSetLang(l) {
    LANG = (l && T[l]) ? l : curLang();
    var line = door.querySelector(".px-line");
    if (line) line.textContent = t("doorLine");
    doorWalkBtn.textContent = t("walk");
    if (walkBarBtn) walkBarBtn.textContent = t("walk");
    wBrandSub.textContent = t("musSub");
    wClose.setAttribute("aria-label", t("close"));
    fClose.setAttribute("aria-label", t("close"));
    dashBtn.setAttribute("aria-label", t("dash"));
    jumpBtn.setAttribute("aria-label", t("jump"));
    fsBtn.setAttribute("aria-label", t(M.fs ? "fullExit" : "full"));
    errBtn.textContent = t("close");
    loadMsg.textContent = t("preparing");
    refreshDoorPlate();
    refreshHud();
    refreshMapText();
    if (M.sel) showCaption();
    if (M.focus) openFocus();
    if (M.failed) errMsg.textContent = t("noWebgl");
    signRedraws.forEach(function (rec) {
      rec.draw(rec.canvas.getContext("2d"), rec.canvas.width, rec.canvas.height);
      rec.tex.needsUpdate = true;
    });
    if (plateAtlases.length) drawPlates();
  };
  window.pxSetLang = pxSetLang;
  document.addEventListener("studio-lang-change", function (e) {
    pxSetLang((e.detail && e.detail.lang) || curLang());
  });
  window.addEventListener("storage", function (e) {
    if (e.key === "studio-lang") pxSetLang(curLang());
  });

  /* ----- verification probe (driven by the v8 verify script) ----- */
  var PXW = window.__PX_WALK__;
  PXW.openWalk = function () { openWalk(); };
  PXW.closeWalk = function () { closeWalk(); };
  PXW.setPos = function (x, z, yaw, pitch) {
    M.travel = null; M.orb = null;
    M.x = x; M.z = z;
    if (yaw !== undefined) M.yaw = yaw;
    if (pitch !== undefined) M.pitch = pitch;
    M.glide = null;
    collide();
  };
  PXW.pos = function () {
    return { x: Math.round(M.x * 100) / 100, z: Math.round(M.z * 100) / 100, yaw: Math.round(M.yaw * 1000) / 1000, room: M.room };
  };
  PXW.key = function (k, on) { M.keys[k] = !!on; };
  PXW.joy = function (x, y) { M.joyOn = true; M.joyX = x; M.joyY = y; };
  PXW.joyOff = function () { M.joyOn = false; M.joyX = 0; M.joyY = 0; };
  PXW.project = function (file) {
    var rec = printByFile[file];
    if (!rec || !camera) return null;
    var v = new THREE.Vector3(rec.x + rec.nx * 0.2, HANG, rec.z + rec.nz * 0.2);
    v.project(camera);
    return { x: Math.round(v.x * 1000) / 1000, y: Math.round(v.y * 1000) / 1000, behind: v.z > 1 };
  };
  PXW.tapNDC = function (nx, ny) {
    var rect = renderer.domElement.getBoundingClientRect();
    handleTap(rect.left + (nx + 1) / 2 * rect.width, rect.top + (1 - ny) / 2 * rect.height, M.sel);
    return PXW.sel;
  };
  PXW.rooms = function () {
    return PLAN.map(function (pl) {
      var R = ROOMS[pl.ch];
      return { ch: pl.ch, num: R.num, n: R.list.length, prints: R.prints.length, cx: R.cx, cz: R.cz };
    });
  };
  PXW.prints = function () { return photoMeshes.length; };
  /* v9 probes: dash / jump / fullscreen / size lock */
  PXW.state = function () {
    return {
      yOff: Math.round(M.yOff * 1000) / 1000,
      support: Math.round(supportAt(M.x, M.z) * 1000) / 1000,
      peakY: Math.round((M.peakY || 0) * 1000) / 1000,
      vy: Math.round(M.vy * 1000) / 1000,
      dash: !!M.dash,
      speed: Math.round(Math.hypot(M.vx, M.vz) * 100) / 100,
      fov: camera ? Math.round(camera.fov * 10) / 10 : null,
      camY: camera ? Math.round(camera.position.y * 1000) / 1000 : null,
      fs: !!M.fs, room: M.room,
      joyOn: !!M.joyOn, joyX: Math.round(M.joyX * 100) / 100, joyY: Math.round(M.joyY * 100) / 100,
      dashBtn: !!M.dashBtn,
      orb: !!M.orb, travel: !!M.travel, mapOpen: !!mapOpen,
      seen: Object.keys(M.visited).length
    };
  };
  PXW.orbState = function () {
    if (!M.orb) return null;
    var O = M.orb;
    return { file: O.rec.p.file, az: Math.round(O.az * 1000) / 1000, el: Math.round(O.el * 1000) / 1000, dist: Math.round(O.dist * 1000) / 1000, cx: Math.round(O.cx * 100) / 100, cz: Math.round(O.cz * 100) / 100 };
  };
  PXW.recOf = function (file) {
    for (var ci = 0; ci < CH_ORDER.length; ci++) {
      var R = ROOMS[CH_ORDER[ci]];
      for (var i = 0; i < R.prints.length; i++) {
        var r = R.prints[i];
        if (r.p.file === file) return { file: file, x: r.x, z: r.z, nx: r.nx, nz: r.nz, room: r.room, w: r.w, h: r.h };
      }
    }
    return null;
  };
  PXW.layoutDump = function () {
    var out = {};
    CH_ORDER.forEach(function (ch) {
      var R = ROOMS[ch];
      out[ch] = R.prints.map(function (r) {
        return { f: r.p.file, x: r.x, z: r.z, w: r.w, h: r.h, nx: r.nx, nz: r.nz, axis: r.wall.axis, at: r.along, wallA: r.wall.a, wallB: r.wall.b };
      });
    });
    return out;
  };
  PXW.openMap = function () { openMap(); };
  PXW.closeMap = function () { closeMap(); };
  PXW.mapGo = function (file) {
    var ri = PXW.recOf(file);
    if (!ri) return false;
    for (var ci = 0; ci < CH_ORDER.length; ci++) {
      var R = ROOMS[CH_ORDER[ci]];
      for (var i = 0; i < R.prints.length; i++) if (R.prints[i].p.file === file) { travelToPrint(R.prints[i]); return true; }
    }
    return false;
  };
  PXW.dashBtn = function (on) { M.dashBtn = !!on; if (!on) dashBtn.classList.remove("on"); };
  PXW.clearPeak = function () { M.peakY = 0; };
  PXW.jump = function () { doJump(); };
  PXW.toggleFs = function () { toggleFs(); };
  PXW.fsState = function () {
    return {
      active: fsActive(),
      fallback: !!fsFallback,
      target: (document.fullscreenElement ? (document.fullscreenElement.id || document.fullscreenElement.className) : (fsFallback ? "walkMode" : null))
    };
  };
  PXW.canvasRect = function () {
    if (!renderer) return null;
    var r = renderer.domElement.getBoundingClientRect();
    return { w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 };
  };
  PXW.wait = function (ms) { return new Promise(function (res) { setTimeout(res, ms); }); };
})();
