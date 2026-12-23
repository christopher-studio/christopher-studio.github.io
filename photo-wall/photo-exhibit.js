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
   empty room lets the selection go. */
(function () {
  "use strict";
  if (/[?&]step=1/.test(location.search)) return;
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LANG = "ja"; /* resolved by curLang() below, once T exists */
  var PHOTOS = window.__PHOTOS__ || [];

  var T = {
    ja:   { doorLine: "扉の先で、壁が現像されていく。", enter: "入る", walk: "歩く写真室", stop: "停留所", of: "／", finalTitle: "最後の停留所 — ザ・ウォール", finalLine: "歩いた先に、全部の写真が待っている。", toWall: "壁へ", again: "もう一度歩く", close: "閉じる", hint: "スワイプで歩く", free: "自由に見る", freeOff: "歩く", tapAgain: "もう一度タップで大きく見る", freeHint: "ドラッグで見回す · つまむと近づく／離れる" },
    en:   { doorLine: "Beyond this door, the wall develops.", enter: "Enter", walk: "Walk the room", stop: "STOP", of: "/", finalTitle: "Final stop — The Wall", finalLine: "At the end of the walk, every photograph is waiting.", toWall: "To the wall", again: "Walk again", close: "Close", hint: "Swipe to walk", free: "Look freely", freeOff: "Walk", tapAgain: "Tap again to view", freeHint: "Drag to look around · Pinch to move closer" },
    ko:   { doorLine: "이 문 너머에서, 벽이 현상된다.", enter: "들어가기", walk: "걷는 사진실", stop: "정류장", of: "/", finalTitle: "마지막 정류장 — 더 월", finalLine: "걸음의 끝에서, 모든 사진이 기다리고 있다.", toWall: "벽으로", again: "다시 걷기", close: "닫기", hint: "스와이프해서 걷기", free: "자유롭게 보기", freeOff: "걷기", tapAgain: "한 번 더 탭하면 크게 보기", freeHint: "드래그로 둘러보기 · 핀치로 가까이/멀리" },
    es:   { doorLine: "Tras esta puerta, el muro se revela.", enter: "Entrar", walk: "Recorrer la sala", stop: "PARADA", of: "/", finalTitle: "Última parada — El Muro", finalLine: "Al final del recorrido, esperan todas las fotografías.", toWall: "Al muro", again: "Recorrer de nuevo", close: "Cerrar", hint: "Desliza para caminar", free: "Mirar libremente", freeOff: "Caminar", tapAgain: "Toca de nuevo para ampliar", freeHint: "Arrastra para mirar · Pellizca para acercarte" },
    fr:   { doorLine: "Derrière cette porte, le mur se révèle.", enter: "Entrer", walk: "Parcourir la salle", stop: "ARRÊT", of: "/", finalTitle: "Dernier arrêt — Le Mur", finalLine: "Au bout de la marche, toutes les photographies attendent.", toWall: "Vers le mur", again: "Reparcourir", close: "Fermer", hint: "Glissez pour avancer", free: "Regarder librement", freeOff: "Marcher", tapAgain: "Touchez à nouveau pour agrandir", freeHint: "Glissez pour regarder · Pincez pour approcher" },
    zh:   { doorLine: "这扇门之后，墙面正在显影。", enter: "进入", walk: "步行展厅", stop: "停靠点", of: "/", finalTitle: "最后一站 — 墙面", finalLine: "走到尽头，全部照片都在等着。", toWall: "去墙面", again: "再走一次", close: "关闭", hint: "滑动前行", free: "自由观看", freeOff: "步行", tapAgain: "再次点按查看大图", freeHint: "拖动环视 · 双指捏合靠近或远离" },
    zht:  { doorLine: "這扇門之後，牆面正在顯影。", enter: "進入", walk: "步行展廳", stop: "停靠點", of: "/", finalTitle: "最後一站 — 牆面", finalLine: "走到盡頭，全部照片都在等著。", toWall: "去牆面", again: "再走一次", close: "關閉", hint: "滑動前行", free: "自由觀看", freeOff: "步行", tapAgain: "再次點按查看大圖", freeHint: "拖動環視 · 雙指捏合靠近或遠離" },
    pt:   { doorLine: "Atrás desta porta, a parede se revela.", enter: "Entrar", walk: "Percorrer a sala", stop: "PARADA", of: "/", finalTitle: "Última parada — O Muro", finalLine: "No fim do percurso, todas as fotografias esperam.", toWall: "Para o muro", again: "Percorrer de novo", close: "Fechar", hint: "Deslize para percorrer", free: "Olhar livremente", freeOff: "Caminhar", tapAgain: "Toque de novo para ampliar", freeHint: "Arraste para olhar · Aperte para aproximar" },
    de:   { doorLine: "Hinter dieser Tür entwickelt sich die Wand.", enter: "Eintreten", walk: "Durch den Raum gehen", stop: "STATION", of: "/", finalTitle: "Letzte Station — Die Wand", finalLine: "Am Ende des Weges warten alle Fotografien.", toWall: "Zur Wand", again: "Noch einmal gehen", close: "Schließen", hint: "Wischen zum Gehen", free: "Frei umsehen", freeOff: "Gehen", tapAgain: "Erneut tippen zum Ansehen", freeHint: "Ziehen zum Umsehen · Kneifen zum Nähern" },
    it:   { doorLine: "Dietro questa porta, il muro si rivela.", enter: "Entra", walk: "Percorri la sala", stop: "FERMATA", of: "/", finalTitle: "Ultima fermata — Il Muro", finalLine: "Alla fine del percorso, aspettano tutte le fotografie.", toWall: "Al muro", again: "Percorri ancora", close: "Chiudi", hint: "Scorri per camminare", free: "Guarda liberamente", freeOff: "Cammina", tapAgain: "Tocca di nuovo per ingrandire", freeHint: "Trascina per guardarti intorno · Pizzica per avvicinarti" }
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
    ".px-btn:focus-visible{outline:2px solid #FF7C80;outline-offset:3px}",
    ".px-door .px-cue{margin-top:38px;font-size:11px;letter-spacing:.3em;text-indent:.3em;opacity:.55;animation:pxcue 2.6s ease-in-out infinite}",
    "@keyframes pxcue{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}",
    /* developing wall (R1) */
    ".px-dev img{animation:pxdev .85s cubic-bezier(.16,1,.3,1)}",
    "@keyframes pxdev{0%{filter:blur(7px) saturate(.35) brightness(1.18)}55%{filter:blur(2px) saturate(.8) brightness(1.05)}100%{filter:blur(0) saturate(1) brightness(1)}}",
    /* walk entry bar above the crate wall */
    ".px-walkbar{display:flex;justify-content:center;padding:6px 0 20px}",
    ".px-walkbar .px-btn{border-color:var(--accent,#4D2B21);color:var(--ink,#2A1D17)}",
    /* walk overlay (R2, rebuilt 2026-12-22 as a first-person gallery) */
    ".px-walk{position:fixed;inset:0;z-index:900;background:#14100d;color:#f3efe3;display:flex;flex-direction:column;padding-top:calc(112px + env(safe-area-inset-top,0px))}",
    ".px-walk[hidden]{display:none}",
    ".px-wtop{display:flex;align-items:center;gap:14px;padding:16px 20px 8px}",
    ".px-wstop{font-size:12px;font-weight:700;letter-spacing:.22em;white-space:nowrap}",
    ".px-wname{font-family:Georgia,serif;font-style:italic;font-size:15px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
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
    ".px-wview{position:relative;flex:1;min-height:0;overflow:hidden}",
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
    ".px-wfocus .px-wclose{position:absolute;top:14px;right:14px}",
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
  var enterBtn = el("button", "px-btn solid", t("enter"));
  enterBtn.type = "button";
  enterBtn.addEventListener("click", function () {
    var w = document.getElementById("wallSec");
    if (w) w.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
  });
  var doorWalkBtn = el("button", "px-btn", t("walk"));
  doorWalkBtn.type = "button";
  doorWalkBtn.addEventListener("click", function () { openWalk(0, 0); });
  acts.appendChild(enterBtn);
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

  /* ---------------- Walk the room (R2; v5 renderer, 2026-12-22) ----------------
     A first-person gallery: one long room, the visitor walks it.
     There are no movement buttons — the finger is the legs. Dragging or
     swiping moves a target depth and a spring chases it, so the room
     follows the finger and settles with weight; a flick throws the target
     ahead and the walk glides; near a chapter's viewing point a soft
     magnet lets the walk come to rest facing that chapter's hero print.
     Wheel and arrow keys feed the same target (access, not buttons).
     Each chapter is one bay of the room: its hero stands on a freestanding
     panel ahead, its other prints hang on both side walls in a two-row
     salon hang and stream past as you walk. Tapping any print steps up to
     it (focus view); tapping away returns to the same spot in the room.
     The room ends at a wall carrying every photograph (a contact-sheet
     mosaic), where the final words wait. Photos are never altered; the
     tiers are the page's own (sm on the walls, lg for heroes and focus).
     Inert under prefers-reduced-motion inertia (direct 1:1 drag only).

     v5 RENDERER — why this build draws with Canvas 2D and no CSS 3D:
     v1–v3 put the room in a shared preserve-3d context; v4 replaced it
     with per-element matrix3d. Every one of those builds passed the
     local harness (Playwright Chromium + WebKit, software rendering)
     and every one painted NOTHING of the scene in the owner's real
     browser check — HUD, captions and the focus view (all plain 2D)
     worked, the images were loaded, the DOM was correct; only the
     CSS-3D-transformed scene layers never painted. The divergence is
     in the compositor/raster path for 3D-transformed layers, which
     this renderer removes from the equation entirely: the corridor is
     projected by the code below (the same pinhole math v4's matrices
     encoded) and painted with Canvas 2D drawImage/fills. Every quad
     is clipped against a near plane in camera space before projection,
     so no polygon ever crosses the eye plane — the degenerate case
     flat-projected DOM planes cannot avoid. What is left is the most
     portable drawing surface the web has: if Canvas 2D paints, the
     room paints, identically in every engine. */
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

  /* ----- room geometry (world px; depth D grows away from the door) ----- */
  var HW = 600, RH = 760;              /* half room width, room height */
  var BAY0 = 300, SEG = 2100;          /* first bay start, bay length */
  var NB = stops.length;
  var END_D = BAY0 + NB * SEG + 1150;  /* the final wall */
  var MAXD = END_D - 980;              /* final viewing point */
  var heroD = [], stopD = [];
  for (var bi = 0; bi < NB; bi++) { heroD.push(BAY0 + bi * SEG + 430); stopD.push(heroD[bi] - 640); }
  var ALL_STOPS = stopD.concat([MAXD]);

  /* ----- v7 view state: free look (yaw/pitch, eased toward targets)
     and the two-stage selection. Declared here, before both painters,
     because the flat projector rotates every camera-space point
     through rotPt() and the GL painter aims its camera with the same
     angles. yaw > 0 looks right, pitch > 0 looks up; both are 0 in
     the classic walk, where rotPt is the identity. ----- */
  var VW = { yaw: 0, pitch: 0, yawT: 0, pitchT: 0 };
  var YAW_MAX = 1.05, PITCH_MAX = 0.5;
  function clampView() {
    VW.yawT = Math.max(-YAW_MAX, Math.min(YAW_MAX, VW.yawT));
    VW.pitchT = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, VW.pitchT));
  }
  function rotPt(p) {
    if (!VW.yaw && !VW.pitch) return p;
    var cy = Math.cos(VW.yaw), sy = Math.sin(VW.yaw);
    var x1 = p.x * cy - p.d * sy, d1 = p.x * sy + p.d * cy;
    var cp = Math.cos(VW.pitch), sp = Math.sin(VW.pitch);
    var y2 = p.y * cp + d1 * sp, d2 = -p.y * sp + d1 * cp;
    var out = { x: x1, y: y2, d: d2 };
    if (p.u !== undefined) { out.u = p.u; out.v = p.v; }
    return out;
  }
  /* photo -> its scene item (approach target for stage-1 selection) */
  var itemByPhoto = {};

  /* ----- DOM (HUD and overlays stay DOM; only the room is canvas) ----- */
  var walk = el("section", "px-walk");
  walk.id = "walkMode";
  walk.hidden = true;
  walk.setAttribute("role", "dialog");
  walk.setAttribute("aria-modal", "true");
  var wTop = el("div", "px-wtop");
  var wStop = el("div", "px-wstop");
  var wName = el("div", "px-wname");
  var wCount = el("div", "px-wcount");
  wTop.appendChild(wStop); wTop.appendChild(wName); wTop.appendChild(wCount);
  var wMode = el("button", "px-wmode", t("free"));
  wMode.type = "button";
  wMode.setAttribute("aria-pressed", "false");
  wTop.appendChild(wMode);
  var wClose = el("button", "px-wclose", "✕");
  wClose.type = "button";
  wClose.setAttribute("aria-label", t("close"));
  wTop.appendChild(wClose);
  var wProg = el("div", "px-wprog");
  var segEls = stops.map(function () {
    var s = el("div", "px-wseg");
    var i = el("i");
    s.appendChild(i);
    wProg.appendChild(s);
    return i;
  });
  var wView = el("div", "px-wview");
  var wScene = el("div", "px-wscene");
  var wCanvas = document.createElement("canvas");
  wCanvas.className = "px-canvas";
  wScene.appendChild(wCanvas);
  wView.appendChild(wScene);
  wView.appendChild(el("div", "px-wfog"));
  var wCapBar = el("div", "px-wcapbar");
  var wCap = el("div", "px-wcap");
  var wQuote = el("div", "px-wquote");
  wCapBar.appendChild(wCap); wCapBar.appendChild(wQuote);
  wView.appendChild(wCapBar);
  var wHint = el("div", "px-whint", t("hint"));
  wView.appendChild(wHint);
  var wFinal = el("div", "px-wfinal");
  wFinal.hidden = true;
  var finH = el("h3", null, t("finalTitle"));
  var finP = el("p", null, t("finalLine"));
  var finActs = el("div", "px-acts");
  finActs.style.justifyContent = "center";
  finActs.style.display = "flex";
  finActs.style.gap = "12px";
  finActs.style.flexWrap = "wrap";
  var toWallBtn = el("button", "px-btn solid", t("toWall"));
  toWallBtn.type = "button";
  var againBtn = el("button", "px-btn", t("again"));
  againBtn.type = "button";
  finActs.appendChild(toWallBtn); finActs.appendChild(againBtn);
  wFinal.appendChild(finH); wFinal.appendChild(finP); wFinal.appendChild(finActs);
  wView.appendChild(wFinal);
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
  walk.appendChild(wTop);
  walk.appendChild(wProg);
  walk.appendChild(wView);
  document.body.appendChild(walk);

  /* ----- v5 projection: the pinhole v4's matrices encoded -----
     A world point (x, y, D) with the camera at depth cam projects to
       s  = PERSP / (PERSP + (D - cam))
       sx = stageW/2 + K*x*s
       sy = stageH*0.42 + (stageH/2 - stageH*0.42)*s + K*(y + bob)*s
     identical to v4's baseM · T(K·x, K·y, -K·dz) — the composition
     verified at 1180px wide is preserved at any stage size via the
     same world scale K (see fitScale). */
  var PERSP = 860, NEAR = 24;
  var stageW = 0, stageH = 0, K = 1, dpr = 1, bobCur = 0;
  var ctx = wCanvas.getContext("2d");
  function fitScale() {
    stageW = wScene.clientWidth || 0;
    stageH = wScene.clientHeight || 0;
    if (!stageW || !stageH) return;
    K = Math.min(stageW / 1180, stageH / 560);
    K = Math.max(0.6, Math.min(2.4, K));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    var cw = Math.round(stageW * dpr), chh = Math.round(stageH * dpr);
    if (wCanvas.width !== cw || wCanvas.height !== chh) { wCanvas.width = cw; wCanvas.height = chh; }
  }
  function project(pt) {           /* pt: {x, y, d} camera space -> screen px (CSS) */
    var s = PERSP / (PERSP + pt.d);
    return {
      x: stageW / 2 + K * pt.x * s,
      y: stageH * 0.42 + (stageH * 0.5 - stageH * 0.42) * s + K * (pt.y + bobCur) * s,
      s: s
    };
  }
  /* Sutherland–Hodgman clip of a camera-space polygon against d >= NEAR,
     interpolating any extra fields (u, v) along cut edges. This is the
     step flat DOM projection cannot do: quads that straddle the eye
     plane are cut here, never projected through it. */
  function clipNear(poly) {
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var a = poly[i], b = poly[(i + 1) % poly.length];
      var ain = a.d >= NEAR, bin = b.d >= NEAR;
      if (ain) out.push(a);
      if (ain !== bin) {
        var f = (NEAR - a.d) / (b.d - a.d);
        var p = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, d: NEAR };
        if (a.u !== undefined) { p.u = a.u + (b.u - a.u) * f; p.v = a.v + (b.v - a.v) * f; }
        out.push(p);
      }
    }
    return out;
  }
  function fillPoly(sp, fill) {    /* sp: screen pts */
    if (sp.length < 3) return;
    ctx.beginPath();
    ctx.moveTo(sp[0].x, sp[0].y);
    for (var i = 1; i < sp.length; i++) ctx.lineTo(sp[i].x, sp[i].y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function strokeSeg(a, b, style, wpx) {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = style;
    ctx.lineWidth = wpx;
    ctx.stroke();
  }
  /* one image triangle: affine-map the source triangle onto the screen
     triangle and paint the image through a clip — the building block
     for perspective-correct textured quads */
  function drawTri(img, s0, s1, s2, d0, d1, d2) {
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (!iw || !ih) return;
    /* grow the destination triangle ~0.75px about its centroid:
       adjacent affine triangles otherwise leave hairline seams
       (anti-aliased clip edges) through every photograph */
    var gx = (d0.x + d1.x + d2.x) / 3, gy = (d0.y + d1.y + d2.y) / 3;
    function grow(p) {
      var vx = p.x - gx, vy = p.y - gy, len = Math.hypot(vx, vy);
      if (!len) return p;
      var g = 0.75 / len;
      return { x: p.x + vx * g, y: p.y + vy * g };
    }
    d0 = grow(d0); d1 = grow(d1); d2 = grow(d2);
    var x0 = s0.u * iw, y0 = s0.v * ih, x1 = s1.u * iw, y1 = s1.v * ih, x2 = s2.u * iw, y2 = s2.v * ih;
    /* A = Q * P^-1 for source triangle P -> screen triangle Q */
    var det = (x0 - x2) * (y1 - y2) - (x1 - x2) * (y0 - y2);
    if (!det) return;
    var a = ((d0.x - d2.x) * (y1 - y2) - (d1.x - d2.x) * (y0 - y2)) / det;
    var c = (-(d0.x - d2.x) * (x1 - x2) + (d1.x - d2.x) * (x0 - x2)) / det;
    var b = ((d0.y - d2.y) * (y1 - y2) - (d1.y - d2.y) * (y0 - y2)) / det;
    var dd = (-(d0.y - d2.y) * (x1 - x2) + (d1.y - d2.y) * (x0 - x2)) / det;
    var e = d2.x - a * x2 - c * y2, f = d2.y - b * x2 - dd * y2;
    var area = Math.abs((d1.x - d0.x) * (d2.y - d0.y) - (d2.x - d0.x) * (d1.y - d0.y));
    if (area < 0.4) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(d0.x, d0.y); ctx.lineTo(d1.x, d1.y); ctx.lineTo(d2.x, d2.y);
    ctx.closePath();
    ctx.clip();
    ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * dd, dpr * e, dpr * f);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  /* a textured quad given as 4 camera-space corners with uvs
     [(0,0),(1,0),(1,1),(0,1)]: subdivided in world space (so the
     interpolation is perspective-correct), each cell clipped at the
     near plane, then painted as affine triangles */
  function drawTexQuad(img, corners, nx, ny) {
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (!iw || !ih) return;
    function gridPt(i, j) {
      var u = i / nx, v = j / ny;
      var top = { x: corners[0].x + (corners[1].x - corners[0].x) * u,
                  y: corners[0].y + (corners[1].y - corners[0].y) * u,
                  d: corners[0].d + (corners[1].d - corners[0].d) * u };
      var bot = { x: corners[3].x + (corners[2].x - corners[3].x) * u,
                  y: corners[3].y + (corners[2].y - corners[3].y) * u,
                  d: corners[3].d + (corners[2].d - corners[3].d) * u };
      return { x: top.x + (bot.x - top.x) * v, y: top.y + (bot.y - top.y) * v,
               d: top.d + (bot.d - top.d) * v, u: u, v: v };
    }
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
      var cell = [gridPt(i, j), gridPt(i + 1, j), gridPt(i + 1, j + 1), gridPt(i, j + 1)];
      var clipped = clipNear(cell);
      if (clipped.length < 3) continue;
      var sp = clipped.map(project);
      for (var t = 1; t + 1 < clipped.length; t++)
        drawTri(img, clipped[0], clipped[t], clipped[t + 1], sp[0], sp[t], sp[t + 1]);
    }
  }
  /* corners of an element centred at (cx, cy, D) with width w, height h
     and authored rotY, in camera space (cam subtracted) */
  function quadCorners(cx, cy, D, w, h, rotYdeg, cam) {
    var th = (rotYdeg || 0) * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
    var loc = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
    return loc.map(function (L) {
      return rotPt({ x: cx + c * L[0], y: cy + L[1], d: D + s * L[0] - cam });
    });
  }
  function subdivFor(wWorld, screenW, screenH) {
    return {
      nx: Math.max(2, Math.min(10, Math.round(screenW / 80))),
      ny: Math.max(1, Math.min(4, Math.round(screenH / 80)))
    };
  }

  /* ----- scene data (built once, on first open) -----
     Same placement math as v4: hero of each chapter on a freestanding
     panel (alternating sides), the rest in a two-row salon hang on
     both walls, the final wall a mosaic of every photograph. */
  var items = [];        /* {kind, p, D, x, y, rotY, w, h, url, img, srcSet, hero, win, bay, frameW, frameH} */
  var mosaicImgs = null, mosaicDone = false, built = false;
  function buildScene() {
    if (built) return;
    built = true;
    stops.forEach(function (st, i) {
      var bayStart = BAY0 + i * SEG;
      var hero = st.list[0];
      var hh = 400, hw2 = Math.round(hh * hero.w / hero.h);
      if (hw2 > 590) { hw2 = 590; hh = Math.round(hw2 * hero.h / hero.w); }
      var px = (i % 2 ? 238 : -238);
      items.push({ kind: "panel", p: hero, D: heroD[i], x: px, y: -8, rotY: px < 0 ? 7 : -7,
                   w: hw2 + 120, h: 600, frameW: hw2 + 18, frameH: hh + 18,
                   url: lgURL(hero), img: null, srcSet: false, hero: true, win: [-30, 3500], bay: i });
      var perSide = [0, 0];
      st.list.slice(1).forEach(function (p, k) {
        var side = k % 2, m = perSide[side]++;
        var row = m % 2, col = Math.floor(m / 2);
        var D = bayStart + 215 + col * 330;
        var fh = 205, fw = Math.round(fh * p.w / p.h);
        if (fw > 302) { fw = 302; fh = Math.round(fw * p.h / p.w); }
        if (fw < 138) { fw = 138; fh = Math.round(fw * p.h / p.w); }
        items.push({ kind: "frame", p: p, D: D, x: side ? (HW - 6) : (-HW + 6), y: row ? 120 : -120,
                     rotY: side ? -90 : 90, w: fw + 18, h: fh + 18,
                     url: smURL(p), img: null, srcSet: false, hero: false, win: [-30, 2700], bay: i });
      });
    });
    items.push({ kind: "endwall", p: null, D: END_D, x: 0, y: 0, rotY: 0, w: HW * 2, h: RH,
                 url: null, img: null, srcSet: true, hero: false, win: [-30, 4200], bay: -1 });
    items.forEach(function (it) { if (it.p) itemByPhoto[it.p.file] = it; });
  }
  function buildMosaic() {
    if (mosaicDone) return;
    mosaicDone = true;
    mosaicImgs = PHOTOS.map(function (p) {
      var img = new Image();
      img.src = xsURL(p);
      return img;
    });
  }
  /* sub-rectangle of a rotated element, in camera space: the rect of
     size (w, h) centred at local (lx, ly) of the element `it` */
  function locQuad(it, lx, ly, w, h, cam) {
    var th = (it.rotY || 0) * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
    var loc = [[lx - w / 2, ly - h / 2], [lx + w / 2, ly - h / 2], [lx + w / 2, ly + h / 2], [lx - w / 2, ly + h / 2]];
    return loc.map(function (L) {
      return rotPt({ x: it.x + c * L[0], y: it.y + L[1], d: it.D + s * L[0] - cam });
    });
  }
  function locPoint(it, lx, ly, cam) {
    var th = (it.rotY || 0) * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
    return rotPt({ x: it.x + c * lx, y: it.y + ly, d: it.D + s * lx - cam });
  }

  /* ----- painting ----- */
  var hitList = [];      /* {p, quad} in paint order; tap tests it in reverse */
  /* A framed print: cream mat + dark outline, then the photograph,
     whose corners the caller computed 9.5 world px inside the mat. */
  function drawFrameQuad(matCorners, photoCorners, img, photo) {
    var clipped = clipNear(matCorners);
    if (clipped.length < 3) return;
    var sp = clipped.map(project);
    fillPoly(sp, "#FFF8EB");
    ctx.beginPath();
    ctx.moveTo(sp[0].x, sp[0].y);
    for (var i = 1; i < sp.length; i++) ctx.lineTo(sp[i].x, sp[i].y);
    ctx.closePath();
    ctx.strokeStyle = "rgba(24,16,10,.85)";
    var sc = sp.reduce(function (m, p) { return Math.max(m, p.s); }, 0);
    ctx.lineWidth = Math.max(0.7, Math.min(6, 5 * K * sc));
    ctx.stroke();
    if (photo) hitList.push({ p: photo, quad: sp });
    if (img && img.complete && img.naturalWidth) {
      var bb = photoCorners.map(project);
      var xs = bb.map(function (p) { return p.x; }), ys = bb.map(function (p) { return p.y; });
      var sd = subdivFor(0, Math.max.apply(null, xs) - Math.min.apply(null, xs),
                            Math.max.apply(null, ys) - Math.min.apply(null, ys));
      drawTexQuad(img, photoCorners, sd.nx, sd.ny);
    }
  }

  /* ----- room surfaces -----
     The v4 room wore gradient textures on camera-pinned panels; here
     the same colours are painted as true surfaces: base fills, the
     brass chair-rail line on the walls, panel seams every 450,
     floor planks every 150 with the centre runner, ceiling seams
     every 900. Surfaces run from behind the camera (clipped at the
     near plane) to just past the final wall. */
  function cs(x, y, D, cam) { return rotPt({ x: x, y: y, d: D - cam }); }
  function surfFill(pts, fill) {
    var cl = clipNear(pts);
    if (cl.length < 3) return;
    fillPoly(cl.map(project), fill);
  }
  function seg(a, b, style, wpx) {
    if (a.d < NEAR && b.d < NEAR) return;
    if (a.d < NEAR || b.d < NEAR) {
      var f = (NEAR - a.d) / (b.d - a.d);
      var p = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, d: NEAR };
      if (a.d < NEAR) a = p; else b = p;
    }
    strokeSeg(project(a), project(b), style, wpx);
  }
  function paintSurfaces(cam) {
    var zA = cam - 240, zB = END_D + 90, z;
    /* ceiling */
    surfFill([cs(-HW, -RH / 2, zA, cam), cs(HW, -RH / 2, zA, cam), cs(HW, -RH / 2, zB, cam), cs(-HW, -RH / 2, zB, cam)], "#100d0b");
    for (z = Math.ceil(zA / 900) * 900; z < zB; z += 900)
      seg(cs(-HW, -RH / 2, z, cam), cs(HW, -RH / 2, z, cam), "rgba(243,239,227,.08)", 2);
    /* floor */
    surfFill([cs(-HW, RH / 2, zA, cam), cs(HW, RH / 2, zA, cam), cs(HW, RH / 2, zB, cam), cs(-HW, RH / 2, zB, cam)], "#211810");
    surfFill([cs(-168, RH / 2, zA, cam), cs(168, RH / 2, zA, cam), cs(168, RH / 2, zB, cam), cs(-168, RH / 2, zB, cam)], "rgba(146,110,64,.20)");
    for (z = Math.ceil(zA / 150) * 150; z < zB; z += 150)
      seg(cs(-HW, RH / 2, z, cam), cs(HW, RH / 2, z, cam), "rgba(0,0,0,.38)", 2.5);
    /* walls: horizontal bands (the v4 gradient stops), then seams */
    var bands = [[0, 0.229, "#1c1611"], [0.229, 0.458, "#191410"], [0.458, 0.462, "rgba(201,162,39,.30)"], [0.462, 0.96, "#171310"], [0.96, 1, "#0a0806"]];
    [-1, 1].forEach(function (side) {
      var x = side * HW;
      bands.forEach(function (bd) {
        var y0 = -RH / 2 + bd[0] * RH, y1 = -RH / 2 + bd[1] * RH;
        surfFill([cs(x, y0, zA, cam), cs(x, y0, zB, cam), cs(x, y1, zB, cam), cs(x, y1, zA, cam)], bd[2]);
      });
      for (var zw = Math.ceil(zA / 450) * 450; zw < zB; zw += 450)
        seg(cs(x, -RH / 2, zw, cam), cs(x, RH / 2, zw, cam), "rgba(0,0,0,.5)", 2);
    });
  }
  function paintPanel(it, cam, dz) {
    var corners = quadCorners(it.x, it.y, it.D, it.w, it.h, it.rotY, cam);
    var cl = clipNear(corners);
    if (cl.length >= 3) {
      var sp = cl.map(project);
      var ys = sp.map(function (p) { return p.y; });
      var grad = ctx.createLinearGradient(0, Math.min.apply(null, ys), 0, Math.max.apply(null, ys));
      grad.addColorStop(0, "#251b13");
      grad.addColorStop(1, "#150f09");
      fillPoly(sp, grad);
      ctx.beginPath();
      ctx.moveTo(sp[0].x, sp[0].y);
      for (var i = 1; i < sp.length; i++) ctx.lineTo(sp[i].x, sp[i].y);
      ctx.closePath();
      ctx.strokeStyle = "rgba(243,239,227,.13)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    var band = locQuad(it, 0, it.h / 2 - 5, it.w, 10, cam);
    var bcl = clipNear(band);
    if (bcl.length >= 3) fillPoly(bcl.map(project), "#0d0906");
    drawFrameQuad(locQuad(it, 0, -19, it.frameW, it.frameH, cam),
                  locQuad(it, 0, -19, it.frameW - 19, it.frameH - 19, cam),
                  it.img, it.p);
    if (dz > 60) {
      var plateY = -19 + it.frameH / 2 + 16 + 11;
      var pc = project(locPoint(it, 0, plateY, cam));
      var px2 = project(locPoint(it, 30, plateY, cam));
      var py2 = project(locPoint(it, 0, plateY + 30, cam));
      ctx.save();
      ctx.setTransform(dpr * (px2.x - pc.x) / 30, dpr * (px2.y - pc.y) / 30,
                       dpr * (py2.x - pc.x) / 30, dpr * (py2.y - pc.y) / 30,
                       dpr * pc.x, dpr * pc.y);
      try { ctx.letterSpacing = "5px"; } catch (e) {}
      ctx.font = "700 15px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(243,239,227,.82)";
      ctx.fillText(chName(stops[it.bay].ch).toUpperCase(), 0, 0);
      ctx.restore();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }
  function paintEndwall(it, cam) {
    var corners = quadCorners(it.x, it.y, it.D, it.w, it.h, 0, cam);
    var cl = clipNear(corners);
    if (cl.length < 3) return;
    fillPoly(cl.map(project), "#14100d");
    if (!mosaicImgs) return;
    var cols = 16, rows = Math.ceil(PHOTOS.length / cols);
    var cw = (HW * 2 - 48 - 5 * (cols - 1)) / cols;
    var chh = (RH - 48 - 5 * (rows - 1)) / rows;
    for (var idx = 0; idx < PHOTOS.length; idx++) {
      var col = idx % cols, row = Math.floor(idx / cols);
      var x0 = -HW + 24 + col * (cw + 5), y0 = -RH / 2 + 24 + row * (chh + 5);
      var tl = project(rotPt({ x: x0, y: y0, d: it.D - cam }));
      var br = project(rotPt({ x: x0 + cw, y: y0 + chh, d: it.D - cam }));
      ctx.fillStyle = "#0d0a07";
      ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
      var img = mosaicImgs[idx];
      if (img && img.complete && img.naturalWidth) {
        var sc2 = Math.min((br.x - tl.x) / img.naturalWidth, (br.y - tl.y) / img.naturalHeight);
        var dw = img.naturalWidth * sc2, dh = img.naturalHeight * sc2;
        ctx.drawImage(img, tl.x + (br.x - tl.x - dw) / 2, tl.y + (br.y - tl.y - dh) / 2, dw, dh);
      }
    }
  }
  function paintItem(it, cam) {
    var dz = it.D - cam;
    var op = 1;
    if (dz > 1900) op = Math.max(0, 1 - (dz - 1900) / 800);
    else if (dz < 0) op = Math.max(0, 1 + dz / 30);
    if (op <= 0.01) return;
    ctx.globalAlpha = op;
    if (it.kind === "frame") {
      drawFrameQuad(quadCorners(it.x, it.y, it.D, it.w, it.h, it.rotY, cam),
                    quadCorners(it.x, it.y, it.D, it.w - 19, it.h - 19, it.rotY, cam),
                    it.img, it.p);
    } else if (it.kind === "panel") paintPanel(it, cam, dz);
    else if (it.kind === "endwall") paintEndwall(it, cam);
    ctx.globalAlpha = 1;
  }
  function render() {
    if (GL.active) { renderGL(); return; }
    renderCanvas2D();
  }
  function renderCanvas2D() {
    if (!stageW || !stageH) fitScale();
    if (!stageW || !ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#14100d";
    ctx.fillRect(0, 0, stageW, stageH);
    hitList = [];
    var cam = W.cam, i, it;
    /* image src budget (v4 rule: decode in small batches — a burst of
       40 image decodes at open can kill a busy renderer) */
    srcLeft = false;
    var budget = 3;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (it.srcSet || !it.url) continue;
      if (it.D - cam < (it.hero ? 5400 : 3300)) {
        if (budget > 0) { it.srcSet = true; budget--; it.img = new Image(); it.img.src = it.url; }
        else srcLeft = true;
      }
    }
    if (cam > MAXD - 6200) buildMosaic();
    paintSurfaces(cam);
    var vis = [];
    for (i = 0; i < items.length; i++) {
      it = items[i];
      var dz = it.D - cam;
      if (dz > it.win[0] && dz < it.win[1]) vis.push(it);
    }
    vis.sort(function (a, b) { return b.D - a.D; });
    for (i = 0; i < vis.length; i++) paintItem(vis[i], cam);
    ctx.globalAlpha = 1;
  }


  /* ----- v6 WebGL engine (Three.js) — the same room, made of light -----
     Why WebGL, after v1–v4 died on CSS 3D: those builds failed in the
     compositor/raster path for CSS-3D-transformed layers — a surface
     whose behaviour differs per engine. WebGL is one specified drawing
     surface (the medicine constellation prototype rendered correctly
     in this same software-GL audit family), and everything the flat
     projector fakes — true parallax, light falloff, fog, specular
     sheen on a frame's edge — the GPU does natively here.
     The experience grammar is v5's, untouched: same world units, same
     placement math (buildScene), same stops/springs/input/HUD/focus.
     Only the painter changes. And the painter is an enhancement, never
     a single point of failure: if the library fails to load, if no
     WebGL context can be created, or if the context is lost mid-walk,
     the engine hands the room back to the v5 Canvas 2D renderer,
     which paints the identical scene. The room can never be black.

     Presentation design (what the richness budget buys, and why):
     photographs are flat, authored rectangles — they do not want to
     be stars. They want a wall, a frame, and a light. So the room
     stays a room, and the money goes on light and material:
       · a warm fog (FogExp2) — depth falls off into darkness and
         each chapter's hero emerges out of it as you approach;
       · picture lights — a small brass bar and a warm glow over
         every framed print, a soft shaft and a floor pool at the
         heroes, two real point lights recycled to the nearest
         heroes so frame edges catch a moving specular highlight;
       · photographs themselves stay unlit (MeshBasicMaterial): a
         print's own colours are the exhibit, and real galleries
         solve legibility with picture lights, not by dimming the
         art. The drama is around the print, never on it.
       · dust — a few hundred motes drifting in the light field
         that follows the camera; the cheapest "rich air" there is.
       · the hero panels turn a few degrees to face you as you
         arrive at their stop — the "どんっ" gets a physical cause.
       · pointer parallax: the camera looks a breath toward where
         the finger/mouse rests, so near frames sweep and far ones
         drift — the depth cue no flat projection can fake.
     Texture discipline is v5's budget rule, kept: sm on the walls,
     lg on heroes, at most 3 loads started per frame, heroes load
     5400 ahead, frames 3300, and textures far behind are disposed
     so a 224-photo walk never holds the whole archive on the GPU. */
  var GL = { state: "idle", active: false, failed: "" };
  window.__PX_WALK__ = { engine: "canvas2d", fps: 0, glState: "idle", reason: "" };
  function glNote() {
    window.__PX_WALK__.engine = GL.active ? "webgl" : "canvas2d";
    window.__PX_WALK__.glState = GL.state;
    window.__PX_WALK__.reason = GL.failed || "";
  }
  function glFail(why) {
    GL.state = "failed";
    GL.failed = why || "unknown";
    if (GL.active) {
      GL.active = false;
      if (GL.canvas) GL.canvas.style.display = "none";
      wCanvas.style.display = "";
      fitScale();
    }
    glNote();
    if (W.open) applyFrame(true);
  }
  var glBootTimer = 0;
  function glBoot() {
    if (GL.state !== "idle") return;
    GL.state = "loading";
    glNote();
    glBootTimer = setTimeout(function () { if (GL.state === "loading") glFail("three-load-timeout"); }, 9000);
    var s = document.createElement("script");
    s.src = "three.min.js";
    s.onload = function () {
      clearTimeout(glBootTimer);
      if (!window.THREE) { glFail("three-missing"); return; }
      glInit();
    };
    s.onerror = function () { clearTimeout(glBootTimer); glFail("three-load-error"); };
    document.head.appendChild(s);
  }

  /* --- small canvas textures (light shapes, wall/floor skins) --- */
  function glCanvasTex(w, h, draw, repX, repY) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    var tx = new THREE.CanvasTexture(c);
    tx.encoding = THREE.sRGBEncoding;
    if (repX) { tx.wrapS = THREE.RepeatWrapping; tx.repeat.x = repX; }
    if (repY) { tx.wrapT = THREE.RepeatWrapping; tx.repeat.y = repY; }
    tx.anisotropy = 4;
    return tx;
  }
  function radialTex(size, stops) {
    return glCanvasTex(size, size, function (g) {
      var gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      stops.forEach(function (st) { gr.addColorStop(st[0], st[1]); });
      g.fillStyle = gr;
      g.fillRect(0, 0, size, size);
    });
  }

  var glR = null, glScene = null, glCam = null, glTexLoader = null;
  var glHeroLights = [], glFill = null, glDust = null, glDustBase = null, glDustPhase = null;
  var glAtlasTex = null, glAtlasState = "idle";
  var glLastW = 0, glLastH = 0, glLastTs = 0, glFpsN = 0, glFpsT = 0;
  var glInFlight = 0;   /* texture loads in flight (burst pacing) */
  var glPtr = { x: 0, y: 0, lx: 0, ly: 0 };
  wScene.addEventListener("pointermove", function (e) {
    var r = wScene.getBoundingClientRect();
    if (!r.width || !r.height) return;
    glPtr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    glPtr.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  });

  function glDprCap(w, h) {
    /* backbuffer budget: hi-dpi tablets at full DPR2 ask for ~4M px
       per frame; weak GPUs and software GL lose the context at that
       size (observed in SwiftShader). Photo textures top out at
       1024-2048px anyway, so cap the backbuffer at ~2.1M px — the
       perceived loss is small, the stability gain is the feature. */
    var dpr = Math.min(1.75, window.devicePixelRatio || 1);
    var px = w * dpr * h * dpr;
    if (px > 2100000) dpr = Math.max(1, dpr * Math.sqrt(2100000 / px));
    return dpr;
  }

  function glInit() {
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", stencil: false });
    } catch (e) { glFail("webgl-unavailable"); return; }
    glR = renderer;
    renderer.outputEncoding = THREE.sRGBEncoding;
    /* a driver info-log quirk (ANGLE returning a null program log)
       or a transient link hiccup under memory pressure must never
       throw into the app loop: with checkShaderErrors off, a program
       that genuinely fails costs only its own object, which visual
       QA would catch — it cannot kill the room */
    renderer.debug.checkShaderErrors = false;
    renderer.setPixelRatio(glDprCap(window.innerWidth || 1, window.innerHeight || 1));
    renderer.setClearColor(0x14100d, 1);
    var cv = renderer.domElement;
    cv.className = "px-glcanvas";
    GL.canvas = cv;
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); glFail("context-lost"); });
    wScene.insertBefore(cv, wCanvas);
    glTexLoader = new THREE.TextureLoader();
    glScene = new THREE.Scene();
    glScene.background = new THREE.Color(0x14100d);
    glScene.fog = new THREE.FogExp2(0x14100d, 0.00034);
    glCam = new THREE.PerspectiveCamera(40, 1, 10, END_D + 4000);

    /* lights: a dim warm hemisphere so surfaces never go void-black,
       a soft fill that travels with the camera, and two point lights
       recycled to whichever heroes are nearest */
    glScene.add(new THREE.HemisphereLight(0xf3e6c8, 0x1a120b, 0.55));
    glFill = new THREE.PointLight(0xffe2b0, 0.55, 5600, 1);
    glScene.add(glFill);
    for (var li = 0; li < 2; li++) {
      var pl = new THREE.PointLight(0xffd9a0, 0.95, 2800, 1);
      glScene.add(pl);
      glHeroLights.push(pl);
    }

    glBuildRoom();
    glBuildItems();
    glBuildDust();
    GL.state = "ready";
    window.__PX_GL__ = { renderer: renderer, scene: glScene, camera: glCam };
    glActivate();
  }
  function glActivate() {
    if (GL.state !== "ready" || GL.active) return;
    GL.active = true;
    wCanvas.style.display = "none";
    if (GL.canvas) GL.canvas.style.display = "";
    glLastW = 0; /* force a resize pass in renderGL */
    glNote();
    if (W.open) applyFrame(true);
  }

  function glBuildRoom() {
    var roomLen = END_D + 1200, roomCZ = -END_D / 2 + 300;
    /* floor skin: one 150-unit plank tile — seam across, plank tone,
       and the centre runner band at u .36–.64, as v5 painted it */
    var floorTex = glCanvasTex(512, 512, function (g) {
      g.fillStyle = "#211810"; g.fillRect(0, 0, 512, 512);
      g.fillStyle = "rgba(146,110,64,.20)"; g.fillRect(512 * 0.36, 0, 512 * 0.28, 512);
      g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(0, 0, 60, 512); g.fillRect(452, 0, 60, 512);
      g.fillStyle = "rgba(0,0,0,.38)"; g.fillRect(0, 0, 512, 5);
      g.fillStyle = "rgba(255,230,180,.05)"; g.fillRect(0, 250, 512, 3);
    }, 1, Math.round(roomLen / 150));
    var floor = new THREE.Mesh(
      new THREE.PlaneGeometry(HW * 2, roomLen),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.94, metalness: 0 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -RH / 2, roomCZ);
    glScene.add(floor);
    /* wall skin: one 450-unit panel tile — v5's horizontal bands
       (dark warm wall, brass chair-rail at 45.8% from the top),
       a seam at the tile edge */
    var wallTex = glCanvasTex(256, 256, function (g) {
      var bands = [[0, 0.229, "#1c1611"], [0.229, 0.458, "#191410"], [0.458, 0.462, "rgba(201,162,39,.55)"], [0.462, 0.96, "#171310"], [0.96, 1, "#0a0806"]];
      bands.forEach(function (bd) { g.fillStyle = bd[2]; g.fillRect(0, bd[0] * 256, 256, (bd[1] - bd[0]) * 256 + 1); });
      g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(0, 0, 4, 256);
      g.fillStyle = "rgba(243,239,227,.045)"; g.fillRect(128, 0, 2, 256);
    }, Math.round(roomLen / 450), 1);
    [-1, 1].forEach(function (side) {
      var wall = new THREE.Mesh(
        new THREE.PlaneGeometry(roomLen, RH),
        new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.95, metalness: 0 }));
      wall.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      wall.position.set(side * HW, 0, roomCZ);
      glScene.add(wall);
    });
    var ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(HW * 2, roomLen),
      new THREE.MeshStandardMaterial({ color: 0x100d0b, roughness: 1 }));
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, RH / 2, roomCZ);
    glScene.add(ceil);
  }

  var glGlowTex = null, glDotTex = null, glConeTex = null;
  function glSharedTex() {
    if (glGlowTex) return;
    glGlowTex = radialTex(128, [[0, "rgba(255,214,150,0.85)"], [0.4, "rgba(255,190,110,0.28)"], [1, "rgba(255,180,100,0)"]]);
    glDotTex = radialTex(64, [[0, "rgba(255,240,210,1)"], [0.5, "rgba(255,240,210,0.4)"], [1, "rgba(255,240,210,0)"]]);
    glConeTex = glCanvasTex(32, 256, function (g) {
      var gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, "rgba(255,216,150,0.55)");
      gr.addColorStop(1, "rgba(255,216,150,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 32, 256);
    });
  }
  /* one framed print as an object: dark edge box (catches sheen),
     cream mat, the photograph itself (unlit), a brass picture-light
     bar and its warm glow. Local +z faces the room. */
  function glMakeFrame(w, h, withLight) {
    var grp = new THREE.Group();
    var edge = new THREE.Mesh(
      new THREE.BoxGeometry(w + 8, h + 8, 9),
      new THREE.MeshStandardMaterial({ color: 0x241610, roughness: 0.45, metalness: 0.3 }));
    grp.add(edge);
    var mat = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.92, metalness: 0 }));
    mat.position.z = 5;
    grp.add(mat);
    var photo = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 19, h - 19),
      new THREE.MeshBasicMaterial({ color: 0x0d0a07 }));
    photo.position.z = 6;
    grp.add(photo);
    if (withLight) {
      var bar = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(w * 0.5, 190), 6, 6),
        new THREE.MeshStandardMaterial({ color: 0xd8b25c, roughness: 0.4, metalness: 0.25, emissive: 0x2a1c00 }));
      bar.position.set(0, h / 2 + 10, 9);
      grp.add(bar);
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glGlowTex, color: 0xffd9a0, transparent: true, opacity: 0.10,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      glow.scale.set(w * 1.05, 52, 1);
      glow.position.set(0, h / 2 + 18, 12);
      grp.add(glow);
    }
    return { group: grp, photo: photo };
  }
  function glBuildItems() {
    glSharedTex();
    items.forEach(function (it) {
      if (it.kind === "frame") {
        var f = glMakeFrame(it.w, it.h, true);
        f.group.position.set(it.x, -it.y, -it.D);
        f.group.rotation.y = (it.rotY || 0) * Math.PI / 180;
        glScene.add(f.group);
        it.gl = { group: f.group, photo: f.photo, tex: null, texSet: false };
      } else if (it.kind === "panel") {
        var grp = new THREE.Group();
        grp.position.set(it.x, -it.y, -it.D);
        var baseRot = (it.rotY || 0) * Math.PI / 180;
        grp.rotation.y = baseRot;
        var board = new THREE.Mesh(
          new THREE.BoxGeometry(it.w, it.h, 14),
          new THREE.MeshStandardMaterial({ color: 0x1d150e, roughness: 0.85, metalness: 0.05 }));
        grp.add(board);
        var hf = glMakeFrame(it.frameW, it.frameH, false);
        hf.group.position.set(0, 19, 10);
        grp.add(hf.group);
        /* chapter plate: a small canvas-texture nameplate under the
           hero frame, redrawn in place on language change */
        var pc = document.createElement("canvas");
        pc.width = 1024; pc.height = 80;
        var ptex = new THREE.CanvasTexture(pc);
        ptex.encoding = THREE.sRGBEncoding;
        var plate = new THREE.Mesh(
          new THREE.PlaneGeometry(it.frameW, 34),
          new THREE.MeshBasicMaterial({ map: ptex, transparent: true }));
        plate.position.set(0, -(it.frameH / 2 + 8), 10);
        grp.add(plate);
        /* light shaft + floor pool: the hero's pool of light */
        var cone = new THREE.Mesh(
          new THREE.CylinderGeometry(20, 215, 300, 20, 1, true),
          new THREE.MeshBasicMaterial({ map: glConeTex, color: 0xffd9a0, transparent: true, opacity: 0.05,
            blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
        cone.position.set(it.x, 300, -it.D + 30);
        glScene.add(cone);
        var pool = new THREE.Mesh(
          new THREE.CircleGeometry(it.frameW * 0.8, 28),
          new THREE.MeshBasicMaterial({ map: glGlowTex, color: 0xffc98a, transparent: true, opacity: 0.10,
            blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(it.x, -RH / 2 + 2, -it.D + 130);
        glScene.add(pool);
        var hglow = new THREE.Sprite(new THREE.SpriteMaterial({
          map: glGlowTex, color: 0xffd9a0, transparent: true, opacity: 0.16,
          blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
        hglow.scale.set(it.frameW * 1.15, 96, 1);
        hglow.position.set(0, 19 + it.frameH / 2 + 26, 16);
        grp.add(hglow);
        glScene.add(grp);
        it.gl = { group: grp, photo: hf.photo, tex: null, texSet: false,
                  plateCanvas: pc, plateTex: ptex, cone: cone, pool: pool, glow: hglow,
                  baseRot: baseRot, extraRot: 0 };
        glDrawPlate(it);
      } else if (it.kind === "endwall") {
        var wall = new THREE.Mesh(
          new THREE.PlaneGeometry(it.w, it.h),
          new THREE.MeshStandardMaterial({ color: 0x14100d, roughness: 1 }));
        wall.position.set(0, 0, -it.D);
        glScene.add(wall);
        var mos = new THREE.Mesh(
          new THREE.PlaneGeometry(it.w - 48, it.h - 48),
          new THREE.MeshBasicMaterial({ color: 0x0d0a07 }));
        mos.position.set(0, 0, -it.D + 4);
        glScene.add(mos);
        it.gl = { group: wall, photo: mos, tex: null, texSet: true };
      }
    });
  }
  function glDrawPlate(it) {
    if (!it.gl || !it.gl.plateCanvas) return;
    var g = it.gl.plateCanvas.getContext("2d");
    g.clearRect(0, 0, 1024, 80);
    g.font = "700 40px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "rgba(243,239,227,.85)";
    var name = chName(stops[it.bay].ch).toUpperCase();
    try { g.letterSpacing = "14px"; } catch (e) {}
    g.fillText(name, 512, 42);
    it.gl.plateTex.needsUpdate = true;
  }
  function glLangRefresh() {
    if (!GL.active && GL.state !== "ready") return;
    items.forEach(function (it) { if (it.kind === "panel") glDrawPlate(it); });
  }

  function glBuildDust() {
    glSharedTex();
    var N = 420;
    glDustBase = new Float32Array(N * 3);
    glDustPhase = new Float32Array(N);
    var pos = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      glDustBase[i * 3] = (Math.random() * 2 - 1) * 560;
      glDustBase[i * 3 + 1] = (Math.random() * 2 - 1) * 340;
      glDustBase[i * 3 + 2] = 300 - Math.random() * 4100;
      glDustPhase[i] = Math.random() * 6.2832;
      pos[i * 3] = glDustBase[i * 3];
      pos[i * 3 + 1] = glDustBase[i * 3 + 1];
      pos[i * 3 + 2] = glDustBase[i * 3 + 2];
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    glDust = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 15, map: glDotTex, color: 0xffeec9, transparent: true, opacity: 0.42,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }));
    glScene.add(glDust);
  }
  /* the final wall's mosaic as one atlas texture (xs tier, contain-fit
     per cell, exactly as the flat renderer composes it) */
  function glBuildAtlas() {
    if (glAtlasState !== "idle") return;
    glAtlasState = "building";
    var cols = 16, rows = Math.ceil(PHOTOS.length / cols);
    var cw = 128, chh = 82;
    var c = document.createElement("canvas");
    c.width = cols * cw; c.height = rows * chh;
    var g = c.getContext("2d");
    g.fillStyle = "#14100d";
    g.fillRect(0, 0, c.width, c.height);
    var pending = PHOTOS.length;
    PHOTOS.forEach(function (p, idx) {
      var img = new Image();
      img.onload = img.onerror = function () {
        if (img.naturalWidth) {
          var cellX = (idx % cols) * cw, cellY = Math.floor(idx / cols) * chh;
          g.fillStyle = "#0d0a07";
          g.fillRect(cellX + 2, cellY + 2, cw - 4, chh - 4);
          var sc = Math.min((cw - 4) / img.naturalWidth, (chh - 4) / img.naturalHeight);
          var dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
          g.drawImage(img, cellX + (cw - dw) / 2, cellY + (chh - dh) / 2, dw, dh);
        }
        if (--pending === 0) {
          glAtlasTex = new THREE.CanvasTexture(c);
          glAtlasTex.encoding = THREE.sRGBEncoding;
          glAtlasTex.anisotropy = 4;
          glAtlasState = "done";
          items.forEach(function (it) {
            if (it.kind === "endwall" && it.gl) {
              it.gl.photo.material.map = glAtlasTex;
              it.gl.photo.material.color.setHex(0xffffff);
              it.gl.photo.material.needsUpdate = true;
            }
          });
        }
      };
      img.src = xsURL(p);
    });
  }

  var glV3 = null, glV3b = null;
  function glProjectQuad(mesh, w, h) {
    /* screen quad of a centred plane of size (w, h), or null if any
       corner is at/behind the near plane */
    if (!glV3) { glV3 = new THREE.Vector3(); glV3b = new THREE.Vector3(); }
    var hw = w / 2, hh = h / 2, out = [];
    var loc = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
    for (var i = 0; i < 4; i++) {
      glV3.set(loc[i][0], loc[i][1], 0);
      mesh.localToWorld(glV3);
      glV3b.copy(glV3).applyMatrix4(glCam.matrixWorldInverse);
      if (glV3b.z > -26) return null;
      glV3.project(glCam);
      out.push({ x: (glV3.x + 1) / 2 * stageW, y: (1 - glV3.y) / 2 * stageH });
    }
    return out;
  }
  function renderGL() {
    if (!stageW || !stageH) fitScale();
    if (!stageW || !glR) return;
    if (stageW !== glLastW || stageH !== glLastH) {
      glLastW = stageW; glLastH = stageH;
      glR.setPixelRatio(glDprCap(stageW, stageH));
      glR.setSize(stageW, stageH, false);
      glCam.aspect = stageW / stageH;
      glCam.fov = 2 * Math.atan((stageH / 2) / (K * PERSP)) * 180 / Math.PI;
      glCam.updateProjectionMatrix();
    }
    var cam = W.cam;
    var now = performance.now();
    var dt = glLastTs ? Math.min(0.05, (now - glLastTs) / 1000) : 0.016;
    glLastTs = now;
    var t = now / 1000;
    /* texture budget (v5 rule): heroes 5400 ahead, frames 3300,
       at most 3 new loads per frame; dispose far behind */
    srcLeft = false;
    var budget = 3;
    var i, it, dz;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (!it.gl || it.kind === "endwall") continue;
      dz = it.D - cam;
      if (!it.gl.texSet && dz < (it.hero ? 5400 : 3300) && dz > -1200) {
        if (budget > 0 && glInFlight < 6) {
          it.gl.texSet = true;
          budget--;
          glInFlight++;
          (function (rec, url) {
            glTexLoader.load(url, function (tex) {
              glInFlight--;
              tex.encoding = THREE.sRGBEncoding;
              tex.anisotropy = 4;
              rec.tex = tex;
              rec.photo.material.map = tex;
              rec.photo.material.color.setHex(0xffffff);
              rec.photo.material.needsUpdate = true;
            }, undefined, function () { glInFlight--; /* failed loads stay dark-matted, as in v5 */ });
          })(it.gl, it.url);
        } else srcLeft = true;
      } else if (it.gl.texSet && it.gl.tex && dz < -1400) {
        it.gl.tex.dispose();
        it.gl.tex = null;
        it.gl.texSet = false;
        it.gl.photo.material.map = null;
        it.gl.photo.material.color.setHex(0x0d0a07);
        it.gl.photo.material.needsUpdate = true;
      }
      /* visibility windows (v5's paint windows, as object visibility) */
      var vis = dz > -80 && dz < (it.kind === "panel" ? 3900 : 2900);
      if (it.gl.group) it.gl.group.visible = vis;
    }
    if (cam > MAXD - 6200) glBuildAtlas();
    /* camera: v5's eye line, a breath of sway while moving, the
       walk bob, and a gentle look toward the resting pointer */
    glPtr.lx += (glPtr.x - glPtr.lx) * Math.min(1, dt * 3.2);
    glPtr.ly += (glPtr.y - glPtr.ly) * Math.min(1, dt * 3.2);
    var moveF = REDUCED ? 0 : Math.min(1, Math.abs(W.vel) / 700);
    var swayX = REDUCED ? 0 : Math.sin(cam * 0.0021) * 10 * (0.25 + moveF);
    var eyeY = 45 + (REDUCED ? 0 : bobCur);
    glCam.position.set(swayX + glPtr.lx * 14, eyeY - glPtr.ly * 9, -cam);
    /* v7: the free-look yaw/pitch rotates the classic look target
       around the eye — the same angles the flat projector applies
       through rotPt(), so both painters face the same way */
    var lkX = (swayX * 0.5 + glPtr.lx * 130) - glCam.position.x;
    var lkY = (eyeY - glPtr.ly * 80) - glCam.position.y;
    var lkZ = -1000;
    if (VW.yaw || VW.pitch) {
      var cy2 = Math.cos(VW.yaw), sy2 = Math.sin(VW.yaw);
      var rx = lkX * cy2 - lkZ * sy2, rz = lkX * sy2 + lkZ * cy2;
      var cp2 = Math.cos(VW.pitch), sp2 = Math.sin(VW.pitch);
      var ry = lkY * cp2 - rz * sp2, rz2 = lkY * sp2 + rz * cp2;
      lkX = rx; lkY = ry; lkZ = rz2;
    }
    glCam.lookAt(glCam.position.x + lkX, glCam.position.y + lkY, -cam + lkZ);
    glFill.position.set(glCam.position.x, eyeY + 150, -cam + 170);
    /* heroes: turn to face the arriving visitor, light swells;
       two real point lights take posts at the two nearest heroes */
    var near = [];
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (it.kind !== "panel" || !it.gl) continue;
      var sd = Math.abs(cam - stopD[it.bay]);
      var approach = Math.max(0, 1 - sd / 850);
      approach = approach * approach * (3 - 2 * approach);
      var target = (it.x > 0 ? -1 : 1) * approach * 0.21;
      it.gl.extraRot += (target - it.gl.extraRot) * Math.min(1, dt * 3.4);
      it.gl.group.rotation.y = it.gl.baseRot + (REDUCED ? 0 : it.gl.extraRot);
      var glowO = 0.14 + approach * 0.13;
      it.gl.glow.material.opacity = glowO;
      it.gl.cone.material.opacity = REDUCED ? 0.04 : 0.04 + approach * 0.075;
      it.gl.pool.material.opacity = 0.09 + approach * 0.11;
      near.push({ d: sd, it: it });
    }
    near.sort(function (a, b) { return a.d - b.d; });
    for (i = 0; i < glHeroLights.length; i++) {
      var hp = near[i] && near[i].it;
      if (hp) {
        glHeroLights[i].position.set(hp.x * 0.5, 170, -hp.D + 330);
        glHeroLights[i].intensity = 0.55 + (1 - Math.min(1, near[i].d / 850)) * 0.55;
      } else glHeroLights[i].intensity = 0;
    }
    /* dust: the light field travels with the camera; motes drift */
    if (glDust) {
      glDust.position.z = -cam;
      if (!REDUCED) {
        var posA = glDust.geometry.attributes.position;
        var arr = posA.array;
        for (i = 0; i < glDustPhase.length; i++) {
          arr[i * 3] = glDustBase[i * 3] + Math.sin(t * 0.11 + glDustPhase[i]) * 16;
          arr[i * 3 + 1] = glDustBase[i * 3 + 1] + Math.sin(t * 0.07 + glDustPhase[i] * 1.7) * 12;
        }
        posA.needsUpdate = true;
      }
    }
    glR.render(glScene, glCam);
    /* hit list from the real projection (same contract as the flat
       renderer: paint order far -> near, tap tests it in reverse) */
    hitList = [];
    var sorted = items.slice().sort(function (a, b) { return b.D - a.D; });
    for (i = 0; i < sorted.length; i++) {
      it = sorted[i];
      if (!it.gl || it.kind === "endwall" || !it.gl.group.visible) continue;
      dz = it.D - cam;
      if (dz < 30) continue;
      var q = glProjectQuad(it.gl.photo, it.gl.photo.geometry.parameters.width, it.gl.photo.geometry.parameters.height);
      if (q) hitList.push({ p: it.p, quad: q });
    }
    /* fps meter (verification + the record; not shown to visitors) */
    glFpsN++;
    if (now - glFpsT > 1000) {
      window.__PX_WALK__.fps = Math.round(glFpsN * 1000 / Math.max(1, now - glFpsT));
      glFpsN = 0; glFpsT = now;
    }
  }

  /* ----- walk state + spring ----- */
  var W = { open: false, savedY: 0, cam: 0, tgt: 0, vel: 0, dragging: false, focus: null, hinted: false,
            free: false, sel: null, selD: 0 };
  var rafId = 0, lastTs = 0, srcLeft = false;
  function clampTgt(v) { return Math.max(-280, Math.min(MAXD + 280, v)); }
  function nearestStop(v) {
    var best = null, bd = 1e9;
    ALL_STOPS.forEach(function (s) { var d = Math.abs(s - v); if (d < bd) { bd = d; best = s; } });
    return bd <= 215 ? best : null;
  }
  function wake() {
    if (!rafId && W.open) { lastTs = performance.now(); rafId = requestAnimationFrame(tick); }
  }
  function tick(ts) {
    rafId = 0;
    if (!W.open) return;
    var dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    /* v7: ease the free-look angles toward their targets (snap under
       reduced motion, like the walk spring) */
    if (REDUCED) { VW.yaw = VW.yawT; VW.pitch = VW.pitchT; }
    else {
      var ve = Math.min(1, dt * 9);
      VW.yaw += (VW.yawT - VW.yaw) * ve;
      VW.pitch += (VW.pitchT - VW.pitch) * ve;
      if (Math.abs(VW.yawT - VW.yaw) < 0.0005) VW.yaw = VW.yawT;
      if (Math.abs(VW.pitchT - VW.pitch) < 0.0005) VW.pitch = VW.pitchT;
    }
    if (REDUCED) { W.cam = W.tgt; W.vel = 0; }
    else {
      var K = W.dragging ? 340 : 118, C = W.dragging ? 38 : 23;
      var n = 3, h = dt / n;
      for (var s = 0; s < n; s++) {
        var a = (W.tgt - W.cam) * K - W.vel * C;
        W.vel += a * h;
        W.cam += W.vel * h;
      }
    }
    applyFrame(false);
    if (W.dragging || srcLeft || GL.active || Math.abs(W.tgt - W.cam) > 0.4 || Math.abs(W.vel) > 4 ||
        VW.yaw !== VW.yawT || VW.pitch !== VW.pitchT) rafId = requestAnimationFrame(tick);
    else { W.cam = W.tgt; W.vel = 0; applyFrame(false); }
  }
  var lastBay = -2, lastStop = -2, lastFinal = null, lastCapKey = "";
  function applyFrame(force) {
    var cam = W.cam;
    bobCur = REDUCED ? 0 : Math.sin(cam * 0.045) * 3 * Math.min(1, Math.abs(W.vel) / 900);
    render();
    /* HUD */
    var bay = Math.max(0, Math.min(NB - 1, Math.floor((cam - BAY0 + SEG / 2) / SEG)));
    var fin = cam > MAXD - 340;
    if (force || bay !== lastBay || fin !== lastFinal) {
      lastBay = bay; lastFinal = fin;
      wStop.textContent = t("stop") + " " + (fin ? NB : bay + 1) + " " + t("of") + " " + NB;
      wName.textContent = fin ? "" : chName(stops[bay].ch);
      wCount.textContent = fin ? "" : (stops[bay].list.length + " " + t("of") + " " + PHOTOS.length);
    }
    segEls.forEach(function (seg, i) {
      var frac = Math.max(0, Math.min(1, (cam - (BAY0 + i * SEG)) / SEG));
      seg.style.width = (frac * 100).toFixed(1) + "%";
    });
    /* caption of the hero you are standing in front of */
    var act = -1, ad = 1e9;
    for (var j = 0; j < NB; j++) { var dd = Math.abs(cam - stopD[j]); if (dd < ad) { ad = dd; act = j; } }
    if (ad > 300) act = -1;
    /* v7: walking far away from a selected print lets the selection
       go (the medicine map's card closes the same way). The walk
       TARGET is the measure, not the camera: right after a stage-1
       tap the camera may still be a whole room away from the print
       it is gliding to, and a camera-based check would drop the
       selection before the visitor ever arrives (found by the v7
       verification drive, switch-selection case) */
    if (W.sel && Math.abs(W.tgt - W.selD) > 950) W.sel = null;
    var capKey = fin ? "F" : (W.sel ? "P" + W.sel.file : (act >= 0 ? "S" + act : ""));
    if (force || capKey !== lastCapKey) {
      lastCapKey = capKey;
      if (fin) {
        wFinal.hidden = false;
        wCapBar.classList.remove("on");
      } else {
        wFinal.hidden = true;
        if (W.sel && !W.focus) {
          wCap.textContent = prettyTag(W.sel);
          wQuote.textContent = quoteFor(W.sel);
          wCapBar.classList.add("on");
        } else if (act >= 0 && !W.focus) {
          var hp = stops[act].list[0];
          wCap.textContent = prettyTag(hp);
          wQuote.textContent = quoteFor(hp);
          wCapBar.classList.add("on");
        } else wCapBar.classList.remove("on");
      }
    }
    if (lastStop !== act) lastStop = act;
    /* v7 diagnostics (verification only; nothing visitor-facing) */
    window.__PX_WALK__.free = W.free;
    window.__PX_WALK__.sel = W.sel ? W.sel.file : "";
    window.__PX_WALK__.yaw = Math.round(VW.yaw * 1000) / 1000;
    window.__PX_WALK__.pitch = Math.round(VW.pitch * 1000) / 1000;
    window.__PX_WALK__.cam = Math.round(cam);
    /* the page's own tap test, exposed for verification: which print
       a tap at scene-relative (x, y) would hit right now */
    window.__PX_WALK__.hitAt = function (x, y) {
      for (var qi = hitList.length - 1; qi >= 0; qi--) {
        if (inQuad(x, y, hitList[qi].quad)) return hitList[qi].p.file;
      }
      return "";
    };
  }

  /* ----- focus view: step up to one print ----- */
  function openFocus(p) {
    W.focus = p;
    W.sel = null;
    hideHint();
    fImg.src = lgURL(p);
    fImg.alt = prettyTag(p);
    fCap.textContent = prettyTag(p);
    fQuote.textContent = quoteFor(p);
    wFocus.hidden = false;
    wCapBar.classList.remove("on");
  }
  function closeFocus() {
    if (!W.focus) return;
    W.focus = null;
    wFocus.hidden = true;
    applyFrame(true);
  }

  /* ----- v7: two-stage selection (the medicine map's grammar) -----
     Stage 1: a tap selects the print and steps the visitor up to
     it; the caption card names it. There is deliberately NO ring
     or outline around the print — the owner removed the selection
     ring on the medicine map ("この輪っかは要らない"), and the
     approach + caption carry the selection here too.
     Stage 2: a second tap on the same print opens the focus view.
     A tap on empty room, or walking far away, lets it go. */
  function viewDFor(it) {
    if (!it) return null;
    if (it.kind === "panel") return stopD[it.bay];
    return Math.max(0, Math.min(MAXD, it.D - 430));
  }
  function selectPhoto(p) {
    var it = itemByPhoto[p.file];
    var vd = viewDFor(it);
    W.sel = p;
    if (vd != null) { W.selD = vd; W.tgt = clampTgt(vd); }
    else W.selD = W.cam;
    showHint(t("tapAgain"), 3000);
    applyFrame(true);
    wake();
  }
  function deselect() {
    if (!W.sel) return;
    W.sel = null;
    hideHint();
    applyFrame(true);
  }
  /* the hint pill is shared: the walk hint, the free-look hint and
     the tap-again hint take turns on it */
  var hintTimer = 0;
  function showHint(text, ms) {
    wHint.textContent = text;
    wHint.classList.remove("gone");
    clearTimeout(hintTimer);
    if (ms) hintTimer = setTimeout(hideHint, ms);
  }
  function hideHint() {
    clearTimeout(hintTimer);
    wHint.classList.add("gone");
  }
  /* ----- v7: free-look mode toggle ----- */
  function setFree(on) {
    W.free = !!on;
    if (!W.free) { VW.yawT = 0; VW.pitchT = 0; }
    wMode.textContent = W.free ? t("freeOff") : t("free");
    wMode.setAttribute("aria-pressed", W.free ? "true" : "false");
    if (W.free) showHint(t("freeHint"), 3400);
    else hideHint();
    wake();
  }
  wMode.addEventListener("click", function () { setFree(!W.free); });
  fClose.addEventListener("click", closeFocus);
  /* The backdrop closes the view — but only on a genuine backdrop
     tap, one whose own pointerdown landed on the backdrop. The tap
     that OPENED the view (from the room) is followed by a
     compatibility click that lands on this backdrop once the view
     is up; without the pointerdown check, that trailing click
     closed the view inside the same gesture that opened it.
     (Found by the v7 verification drive; the hazard predates v7 —
     v6's single-tap open had the same open-then-close path when
     the tap point fell on backdrop area.) */
  var focusDownBackdrop = false;
  wFocus.addEventListener("pointerdown", function (e) {
    focusDownBackdrop = (e.target === wFocus);
    e.stopPropagation();
  });
  wFocus.addEventListener("click", function (e) {
    if (e.target === wFocus && focusDownBackdrop) closeFocus();
    focusDownBackdrop = false;
  });

  /* ----- movement input: the finger is the legs ----- */
  function inQuad(x, y, q) {
    var pos = false, neg = false;
    for (var i = 0; i < q.length; i++) {
      var a = q[i], b = q[(i + 1) % q.length];
      var cr = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);
      if (cr > 0) pos = true; else if (cr < 0) neg = true;
      if (pos && neg) return false;
    }
    return true;
  }
  var drag = null;
  /* v7: live pointers, for pinch travel. A second finger cancels
     the single-finger gesture (walk or look) and starts a pinch;
     lifting back to one finger does not resume the old gesture. */
  var pointers = {};
  var pinch = null;
  function ptrCount() { return Object.keys(pointers).length; }
  function pinchGeom() {
    var ks = Object.keys(pointers);
    var a = pointers[ks[0]], b = pointers[ks[1]];
    return { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
  }
  wScene.addEventListener("pointerdown", function (e) {
    if (!W.open || W.focus) return;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (ptrCount() === 2) {
      drag = null;
      W.dragging = false;
      var g0 = pinchGeom();
      pinch = { d0: g0.d, tgt0: W.tgt, cx0: g0.cx, cy0: g0.cy, yaw0: VW.yawT, pitch0: VW.pitchT };
      wake();
      return;
    }
    if (ptrCount() > 2) return;
    /* the tapped print is found by testing the point against the
       quads the renderer actually painted (hitList, nearest last) —
       the canvas has no per-print DOM to hit-test, and this tests
       exactly what is on screen */
    var r = wScene.getBoundingClientRect();
    var lx = e.clientX - r.left, ly = e.clientY - r.top, pt = null;
    for (var qi = hitList.length - 1; qi >= 0; qi--) {
      if (inQuad(lx, ly, hitList[qi].quad)) { pt = hitList[qi].p; break; }
    }
    drag = {
      id: e.pointerId, x0: e.clientX, y0: e.clientY, tgt0: W.tgt,
      axis: null, f: 0, t0: performance.now(), samples: [{ t: performance.now(), f: 0 }],
      photo: pt, moved: false, yaw0: VW.yawT, pitch0: VW.pitchT
    };
    try { wScene.setPointerCapture(e.pointerId); } catch (err) {}
  });
  wScene.addEventListener("pointermove", function (e) {
    if (pointers[e.pointerId]) { pointers[e.pointerId].x = e.clientX; pointers[e.pointerId].y = e.clientY; }
    if (pinch && ptrCount() >= 2) {
      var g = pinchGeom();
      if (pinch.d0 > 0) {
        /* pinch apart -> step closer; pinch together -> step back.
           Works in both modes (the medicine map's dolly). */
        var tgt = pinch.tgt0 + (g.d - pinch.d0) * 2.4;
        if (tgt < 0) tgt = tgt * 0.35;
        if (tgt > MAXD) tgt = MAXD + (tgt - MAXD) * 0.35;
        W.tgt = clampTgt(tgt);
      }
      if (W.free) {
        /* two-finger drag turns the head */
        VW.yawT = pinch.yaw0 - (g.cx - pinch.cx0) * 0.0042;
        VW.pitchT = pinch.pitch0 + (g.cy - pinch.cy0) * 0.0032;
        clampView();
      }
      W.dragging = true;
      wake();
      return;
    }
    if (!drag || e.pointerId !== drag.id) return;
    if (W.free) {
      /* free look: drag the world — drag left to face right, drag
         down to face up (the street-view grab). The head eases
         after the finger in tick(). */
      var fdx = e.clientX - drag.x0, fdy = e.clientY - drag.y0;
      if (Math.abs(fdx) > 4 || Math.abs(fdy) > 4) drag.moved = true;
      VW.yawT = drag.yaw0 - fdx * 0.0042;
      VW.pitchT = drag.pitch0 + fdy * 0.0032;
      clampView();
      W.dragging = true;
      if (!W.hinted) { W.hinted = true; hideHint(); }
      wake();
      return;
    }
    var dx = drag.x0 - e.clientX;      /* swipe left  -> forward */
    var dy = drag.y0 - e.clientY;      /* swipe up    -> forward */
    if (!drag.axis && (Math.abs(dx) > 11 || Math.abs(dy) > 11)) drag.axis = Math.abs(dy) >= Math.abs(dx) ? "y" : "x";
    if (!drag.axis) return;
    var f = drag.axis === "y" ? dy : dx;
    drag.f = f;
    drag.moved = true;
    var now = performance.now();
    drag.samples.push({ t: now, f: f });
    if (drag.samples.length > 6) drag.samples.shift();
    var tgt = drag.tgt0 + f * 3.0;
    if (tgt < 0) tgt = tgt * 0.35;
    if (tgt > MAXD) tgt = MAXD + (tgt - MAXD) * 0.35;
    W.tgt = clampTgt(tgt);
    W.dragging = true;
    if (!W.hinted && Math.abs(f) > 26) { W.hinted = true; wHint.classList.add("gone"); }
    wake();
  });
  function endDrag(e, cancelled) {
    if (e && pointers[e.pointerId]) delete pointers[e.pointerId];
    if (pinch) {
      if (ptrCount() < 2) {
        pinch = null;
        W.dragging = false;
        if (W.tgt < 0) W.tgt = 0;
        if (W.tgt > MAXD) W.tgt = MAXD;
        if (!W.free) { var psnap = nearestStop(W.tgt); if (psnap != null) W.tgt = psnap; }
        wake();
      }
      return;
    }
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var d = drag;
    drag = null;
    W.dragging = false;
    var dtMs = performance.now() - d.t0;
    if (!cancelled && !d.moved && dtMs < 400) {
      /* v7 two-stage tap: first tap selects + steps up; a second
         tap on the SAME print opens it; a tap on empty room lets
         the selection go */
      if (d.photo) {
        if (W.sel && W.sel.file === d.photo.file) { W.sel = null; openFocus(d.photo); }
        else selectPhoto(d.photo);
      } else deselect();
      return;
    }
    if (W.free) { wake(); return; }   /* a look drag never walks or snaps */
    if (!REDUCED && d.samples.length > 1) {
      var s0 = d.samples[0], s1 = d.samples[d.samples.length - 1];
      var v = (s1.f - s0.f) / Math.max(1, s1.t - s0.t);       /* px per ms */
      v = Math.max(-3.2, Math.min(3.2, v));
      W.tgt = clampTgt(W.tgt + v * 3.0 * 230);
    }
    if (W.tgt < 0) W.tgt = 0;
    if (W.tgt > MAXD) W.tgt = MAXD;
    var snap = nearestStop(W.tgt);
    if (snap != null) W.tgt = snap;
    wake();
  }
  wScene.addEventListener("pointerup", function (e) { endDrag(e, false); });
  wScene.addEventListener("pointercancel", function (e) { endDrag(e, true); });
  var wheelIdle = null;
  walk.addEventListener("wheel", function (e) {
    if (!W.open || W.focus) return;
    e.preventDefault();
    W.tgt = clampTgt(W.tgt + (e.deltaY + e.deltaX) * 2.4);
    if (!W.hinted) { W.hinted = true; wHint.classList.add("gone"); }
    wake();
    clearTimeout(wheelIdle);
    wheelIdle = setTimeout(function () {
      if (W.tgt < 0) W.tgt = 0;
      if (W.tgt > MAXD) W.tgt = MAXD;
      if (W.free) { wake(); return; }   /* free mode: travel, no stop magnet */
      var snap = nearestStop(W.tgt);
      if (snap != null) { W.tgt = snap; wake(); }
    }, 150);
  }, { passive: false });
  document.addEventListener("keydown", function (e) {
    if (!W.open) return;
    if (e.key === "Escape") { if (W.focus) closeFocus(); else closeWalk(); }
    else if (W.focus) return;
    else if (e.key === "f" || e.key === "F") { setFree(!W.free); }
    else if (W.free && e.key === "ArrowRight") { VW.yawT += 0.28; clampView(); wake(); }
    else if (W.free && e.key === "ArrowLeft") { VW.yawT -= 0.28; clampView(); wake(); }
    else if (W.free && e.key === "ArrowUp") { VW.pitchT += 0.16; clampView(); wake(); }
    else if (W.free && e.key === "ArrowDown") { VW.pitchT -= 0.16; clampView(); wake(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowRight") { W.tgt = clampTgt(W.tgt + 430); wake(); }
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { W.tgt = clampTgt(W.tgt - 430); wake(); }
    else if (e.key === "PageDown") { var nx = ALL_STOPS.filter(function (s) { return s > W.tgt + 4; })[0]; if (nx != null) { W.tgt = nx; wake(); } }
    else if (e.key === "PageUp") { var pv = ALL_STOPS.filter(function (s) { return s < W.tgt - 4; }).pop(); if (pv != null) { W.tgt = pv; wake(); } }
  });

  function openWalk(si, ii) {
    if (!stops.length) return;
    buildScene();
    var start = (si && stopD[si]) ? stopD[si] : stopD[0];
    W.cam = W.tgt = start; W.vel = 0;
    /* v7: every entry starts in the classic walk, facing forward,
       nothing selected */
    W.sel = null; pointers = {}; pinch = null; drag = null;
    VW.yaw = VW.pitch = VW.yawT = VW.pitchT = 0;
    if (W.free) setFree(false);
    wHint.textContent = t("hint");
    wHint.classList.remove("gone");
    W.savedY = window.scrollY;
    W.open = true;
    walk.hidden = false;
    document.body.style.overflow = "hidden";
    lastBay = -2; lastCapKey = "";
    fitScale();
    applyFrame(true);
    wake();
    glBoot();
    wClose.focus();
  }
  function closeWalk() {
    W.open = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    W.sel = null; pointers = {}; pinch = null; drag = null;
    VW.yaw = VW.pitch = VW.yawT = VW.pitchT = 0;
    if (W.free) setFree(false);
    if (W.focus) { W.focus = null; wFocus.hidden = true; }
    walk.hidden = true;
    document.body.style.overflow = "";
    window.scrollTo(0, W.savedY);
  }
  window.addEventListener("resize", function () {
    if (!W.open) return;
    fitScale();
    applyFrame(true);
  });
  wClose.addEventListener("click", closeWalk);
  toWallBtn.addEventListener("click", function () {
    closeWalk();
    var c = document.getElementById("crateSec");
    if (c) setTimeout(function () { c.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); }, 60);
  });
  againBtn.addEventListener("click", function () { W.tgt = stopD[0]; wake(); });


  /* walk entry bar above the crate wall */
  var crate = document.getElementById("crateSec");
  if (crate) {
    var bar = el("div", "px-walkbar");
    var wb = el("button", "px-btn", t("walk"));
    wb.type = "button";
    wb.addEventListener("click", function () { openWalk(0, 0); });
    bar.appendChild(wb);
    var grid = document.getElementById("wallGrid");
    if (grid) crate.insertBefore(bar, grid);
    else crate.appendChild(bar);
  }

  /* ---- language follow (2026-12-22): the LANG-SNIPPET dispatches
     "studio-lang-change" on document whenever it applies a language
     (menu switch, cross-tab storage sync, geo default). Re-render this
     layer's own texts in place; wording table T is unchanged. ---- */
  function pxSetLang(l) {
    if (!l || !T[l] || l === LANG) return;
    LANG = l;
    var line = door.querySelector(".px-line");
    if (line) line.textContent = t("doorLine");
    enterBtn.textContent = t("enter");
    doorWalkBtn.textContent = t("walk");
    wClose.setAttribute("aria-label", t("close"));
    finH.textContent = t("finalTitle");
    finP.textContent = t("finalLine");
    toWallBtn.textContent = t("toWall");
    againBtn.textContent = t("again");
    wMode.textContent = W.free ? t("freeOff") : t("free");
    wHint.textContent = W.sel ? t("tapAgain") : (W.free ? t("freeHint") : t("hint"));
    fClose.setAttribute("aria-label", t("close"));
    /* chapter plates are painted in the canvas from chName() each frame */
    if (W.focus) { fCap.textContent = prettyTag(W.focus); fQuote.textContent = quoteFor(W.focus); }
    glLangRefresh();
    if (W.open) applyFrame(true);
  }
  document.addEventListener("studio-lang-change", function (e) {
    pxSetLang((e.detail && e.detail.lang) || curLang());
  });
  window.addEventListener("storage", function (e) {
    if (e.key === "studio-lang") pxSetLang(curLang());
  });
})();
