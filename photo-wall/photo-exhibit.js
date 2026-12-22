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
   Inert under ?step=1 (probe mode) and under prefers-reduced-motion. */
(function () {
  "use strict";
  if (/[?&]step=1/.test(location.search)) return;
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LANG = "ja"; /* resolved by curLang() below, once T exists */
  var PHOTOS = window.__PHOTOS__ || [];

  var T = {
    ja:   { doorLine: "扉の先で、壁が現像されていく。", enter: "入る", walk: "歩く写真室", stop: "停留所", of: "／", finalTitle: "最後の停留所 — ザ・ウォール", finalLine: "歩いた先に、全部の写真が待っている。", toWall: "壁へ", again: "もう一度歩く", close: "閉じる", hint: "スワイプで歩く" },
    en:   { doorLine: "Beyond this door, the wall develops.", enter: "Enter", walk: "Walk the room", stop: "STOP", of: "/", finalTitle: "Final stop — The Wall", finalLine: "At the end of the walk, every photograph is waiting.", toWall: "To the wall", again: "Walk again", close: "Close", hint: "Swipe to walk" },
    ko:   { doorLine: "이 문 너머에서, 벽이 현상된다.", enter: "들어가기", walk: "걷는 사진실", stop: "정류장", of: "/", finalTitle: "마지막 정류장 — 더 월", finalLine: "걸음의 끝에서, 모든 사진이 기다리고 있다.", toWall: "벽으로", again: "다시 걷기", close: "닫기", hint: "스와이프해서 걷기" },
    es:   { doorLine: "Tras esta puerta, el muro se revela.", enter: "Entrar", walk: "Recorrer la sala", stop: "PARADA", of: "/", finalTitle: "Última parada — El Muro", finalLine: "Al final del recorrido, esperan todas las fotografías.", toWall: "Al muro", again: "Recorrer de nuevo", close: "Cerrar", hint: "Desliza para caminar" },
    fr:   { doorLine: "Derrière cette porte, le mur se révèle.", enter: "Entrer", walk: "Parcourir la salle", stop: "ARRÊT", of: "/", finalTitle: "Dernier arrêt — Le Mur", finalLine: "Au bout de la marche, toutes les photographies attendent.", toWall: "Vers le mur", again: "Reparcourir", close: "Fermer", hint: "Glissez pour avancer" },
    zh:   { doorLine: "这扇门之后，墙面正在显影。", enter: "进入", walk: "步行展厅", stop: "停靠点", of: "/", finalTitle: "最后一站 — 墙面", finalLine: "走到尽头，全部照片都在等着。", toWall: "去墙面", again: "再走一次", close: "关闭", hint: "滑动前行" },
    zht:  { doorLine: "這扇門之後，牆面正在顯影。", enter: "進入", walk: "步行展廳", stop: "停靠點", of: "/", finalTitle: "最後一站 — 牆面", finalLine: "走到盡頭，全部照片都在等著。", toWall: "去牆面", again: "再走一次", close: "關閉", hint: "滑動前行" },
    pt:   { doorLine: "Atrás desta porta, a parede se revela.", enter: "Entrar", walk: "Percorrer a sala", stop: "PARADA", of: "/", finalTitle: "Última parada — O Muro", finalLine: "No fim do percurso, todas as fotografias esperam.", toWall: "Para o muro", again: "Percorrer de novo", close: "Fechar", hint: "Deslize para percorrer" },
    de:   { doorLine: "Hinter dieser Tür entwickelt sich die Wand.", enter: "Eintreten", walk: "Durch den Raum gehen", stop: "STATION", of: "/", finalTitle: "Letzte Station — Die Wand", finalLine: "Am Ende des Weges warten alle Fotografien.", toWall: "Zur Wand", again: "Noch einmal gehen", close: "Schließen", hint: "Wischen zum Gehen" },
    it:   { doorLine: "Dietro questa porta, il muro si rivela.", enter: "Entra", walk: "Percorri la sala", stop: "FERMATA", of: "/", finalTitle: "Ultima fermata — Il Muro", finalLine: "Alla fine del percorso, aspettano tutte le fotografie.", toWall: "Al muro", again: "Percorri ancora", close: "Chiudi", hint: "Scorri per camminare" }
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
    ".px-whint{position:absolute;z-index:6000;left:50%;bottom:calc(112px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);font-size:11.5px;font-weight:700;letter-spacing:.22em;text-indent:.22em;white-space:nowrap;color:#f3efe3;background:rgba(15,11,8,.55);border:1px solid rgba(243,239,227,.3);border-radius:99px;padding:9px 18px;transition:opacity .7s ease;pointer-events:none}",
    ".px-whint.gone{opacity:0}",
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

  /* ---------------- Walk the room (R2, rebuilt 2026-12-22) ----------------
     A first-person gallery in CSS 3D: one long room, the visitor walks it.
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
     Inert under prefers-reduced-motion inertia (direct 1:1 drag only). */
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
  /* The room surfaces are 900px panels in a shell pinned to the camera
     (see archPlane): only 12 large planes exist in total, all of them
     always AHEAD of the camera. A single 24,000px plane — or a
     full-length room of 100+ planes — rasterizes too much at once and
     kills weak renderers (measured: crash on open, 2026-12-22). Panel
     length matches the wall-seam tile (900) and floor-plank period
     (150), so the textures stay in phase while they stream. */
  var heroD = [], stopD = [];
  for (var bi = 0; bi < NB; bi++) { heroD.push(BAY0 + bi * SEG + 430); stopD.push(heroD[bi] - 640); }
  var ALL_STOPS = stopD.concat([MAXD]);

  /* ----- DOM ----- */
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
  var world = el("div", "px-world");
  wScene.appendChild(world);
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

  /* ----- scene construction (once, on first open) ----- */
  var items = [];        /* {el, img, D, url, hero, sp} — culled + faded per frame */
  var heroPlates = [];
  var mosaic = null, mosaicDone = false, built = false;
  function plane(cls, w, h, sp) {
    var d = el("div", "px-plane " + cls);
    d.style.width = w + "px";
    d.style.height = h + "px";
    d._sp = sp; d._w = w; d._h = h;
    world.appendChild(d);
    return d;
  }

  /* ----- v4 projection: per-element matrix3d, no preserve-3d -----
     Column-major 4x4 helpers matching CSS matrix3d() argument order.
     Every spatial element's transform is
       M = Origin(P*K) · T(K*x, K*(y+bob), -K*dz) · Rot · S(K) · T(-w/2,-h/2,0)
     where (x, y) is the element's authored centre in world px, dz its
     depth ahead of the camera, Rot its authored rotateX/rotateY, and
     Origin(P) the perspective-with-origin matrix for distance P about
     (sceneW/2, sceneH*0.42). K is the world scale chosen per stage
     size (see fitScale): the whole projected image scales by K, so
     the composition verified at 1180px wide is preserved at any
     stage size instead of shrinking into the middle of wide screens. */
  var PERSP = 860;
  var stageW = 0, stageH = 0, K = 1;
  function mIdent() { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  function mMul(a, b) {
    var o = new Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      var s = 0;
      for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
    return o;
  }
  function mTrans(x, y, z) { var m = mIdent(); m[12] = x; m[13] = y; m[14] = z; return m; }
  function mScale(s) { var m = mIdent(); m[0] = s; m[5] = s; m[10] = s; return m; }
  function mRotY(deg) {
    var t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), m = mIdent();
    m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m;
  }
  function mRotX(deg) {
    var t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), m = mIdent();
    m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m;
  }
  function mPerspOrigin(P, ox, oy) {
    var p = mIdent(); p[11] = -1 / P;
    return mMul(mTrans(ox, oy, 0), mMul(p, mTrans(-ox, -oy, 0)));
  }
  var baseM = null;   /* Origin(P*K) · T(stage centre), rebuilt by fitScale */
  function fitScale() {
    stageW = wScene.clientWidth || 0;
    stageH = wScene.clientHeight || 0;
    if (!stageW || !stageH) return;
    K = Math.min(stageW / 1180, stageH / 560);
    K = Math.max(0.6, Math.min(2.4, K));
    /* world origin (0,0,0) sits at the stage centre, as it did when the
       elements were laid out at left:50%/top:50% in the v3 scene */
    baseM = mMul(mPerspOrigin(PERSP * K, stageW / 2, stageH * 0.42),
                 mTrans(stageW / 2, stageH / 2, 0));
  }
  function projM(sp, dz, w, h, bob) {
    var m = mTrans(K * sp.x, K * (sp.y + bob), -K * dz);
    if (sp.rotY) m = mMul(m, mRotY(sp.rotY));
    else if (sp.rotX) m = mMul(m, mRotX(sp.rotX));
    m = mMul(m, mScale(K));
    m = mMul(m, mTrans(-w / 2, -h / 2, 0));
    m = mMul(baseM, m);
    var out = "matrix3d(";
    for (var i = 0; i < 16; i++) out += (i ? "," : "") + m[i].toFixed(4);
    return out + ")";
  }
  /* The room surfaces form a shell of 3 panels per surface PINNED to
     the camera: their effective centres are always at z = -450, -1350,
     -2250, so no architecture geometry ever crosses the camera plane,
     let alone reaches the eye plane (z = +860 at perspective 860),
     where a projected quad degenerates. (The first build wrapped the
     panels around the camera instead: one panel per surface always sat
     BEHIND the eye, centre z = +1290, span [+840, +1740], projected
     bounding boxes up to ~184,000px — measured across the whole walk.
     Desktop engines clip that and paint anyway; on the owner's iPad
     the whole preserve-3d scene painted nothing — the live "black
     ellipse" failure of 2026-12-22.) Walking is conveyed by streaming
     the panel textures (phase-locked to cam: the wall seams tile
     every 900px, the floor planks every 150px and 900 is a multiple)
     while the prints and hero panels — real geometry — stream past
     as before. The texture stream is a transform on an inner layer,
     never background-position: repainting twelve large gradient
     layers every frame saturates weak renderers (measured: the
     background-position version pegged the software renderer and
     screenshots timed out mid-drag), while transforms stay on the
     compositor. Only 12 large planes ever exist; a full-length room
     (100+ planes) rasterizes too much at once and kills weak
     renderers (measured in this sandbox, where even 24 bare gradient
     planes crash the headless renderer while 8 survive). */
  var archItems = [];
  function archPlane(cls, w, h, sp, k, surf) {
    var d = plane("", w, h, sp);
    var tx = el("div", "px-tex " + cls);
    /* the texture layer is two tiles long in the streaming axis, so
       translating it by up to one tile (900px) always covers the
       panel; the pattern period divides 900 on every surface */
    tx.style.width = (surf === "wl" || surf === "wr" ? w + 900 : w) + "px";
    tx.style.height = (surf === "fl" || surf === "ce" ? h + 900 : h) + "px";
    d.appendChild(tx);
    archItems.push({ el: d, tex: tx, k: k, surf: surf });
  }
  function frameEl(p, fw, fh, url, hero) {
    var f = el("div", "px-frame");
    f.style.width = fw + "px";
    f.style.height = fh + "px";
    var img = el("img");
    img.alt = prettyTag(p);
    img.draggable = false;
    f.appendChild(img);
    f._photo = p;
    items.push({ el: f, img: img, url: url, hero: !!hero, D: 0, vis: null, srcSet: false, win: [-30, hero ? 3500 : 2700], sp: { x: 0, y: 0, rotY: 0 }, w: fw, h: fh });
    return f;
  }
  function buildScene() {
    if (built) return;
    built = true;
    var PANEL = 900;
    for (var pj = 0; pj < 3; pj++) {
      archPlane("px-wwall", PANEL, RH, { x: -HW, y: 0, rotY: 90 }, pj, "wl");
      archPlane("px-wwall", PANEL, RH, { x: HW, y: 0, rotY: -90 }, pj, "wr");
      archPlane("px-wfloor", HW * 2, PANEL, { x: 0, y: RH / 2, rotX: 90 }, pj, "fl");
      archPlane("px-wceil", HW * 2, PANEL, { x: 0, y: -RH / 2, rotX: -90 }, pj, "ce");
    }
    stops.forEach(function (st, i) {
      var bayStart = BAY0 + i * SEG;
      /* hero on a freestanding panel, alternating sides */
      var hero = st.list[0];
      var hh = 400, hw2 = Math.round(hh * hero.w / hero.h);
      if (hw2 > 590) { hw2 = 590; hh = Math.round(hw2 * hero.h / hero.w); }
      var px = (i % 2 ? 238 : -238);
      var panel = el("div", "px-panel");
      panel.style.width = (hw2 + 120) + "px";
      panel.style.height = "600px";
      panel._sp = { x: px, y: -8, rotY: px < 0 ? 7 : -7 };
      panel._w = hw2 + 120; panel._h = 600;
      var hf = frameEl(hero, hw2 + 18, hh + 18, lgURL(hero), true);
      panel.appendChild(hf);
      var plate = el("div", "px-plate", chName(st.ch));
      panel.appendChild(plate);
      heroPlates.push(plate);
      world.appendChild(panel);
      items[items.length - 1].el = panel;
      items[items.length - 1].D = heroD[i];
      items[items.length - 1].sp = panel._sp;
      items[items.length - 1].w = panel._w;
      items[items.length - 1].h = panel._h;
      /* the rest of the chapter: two-row salon hang on both walls */
      var perSide = [0, 0];
      st.list.slice(1).forEach(function (p, k) {
        var side = k % 2, m = perSide[side]++;
        var row = m % 2, col = Math.floor(m / 2);
        var D = bayStart + 215 + col * 330;
        var fh = 205, fw = Math.round(fh * p.w / p.h);
        if (fw > 302) { fw = 302; fh = Math.round(fw * p.h / p.w); }
        if (fw < 138) { fw = 138; fh = Math.round(fw * p.h / p.w); }
        var f = frameEl(p, fw + 18, fh + 18, smURL(p), false);
        var y = row ? 120 : -120;
        var x = side ? (HW - 6) : (-HW + 6);
        world.appendChild(f);
        items[items.length - 1].D = D;
        items[items.length - 1].sp = { x: x, y: y, rotY: side ? -90 : 90 };
        items[items.length - 1].w = fw + 18;
        items[items.length - 1].h = fh + 18;
      });
    });
    /* the final wall: every photograph, as a contact sheet */
    var ew = plane("", HW * 2, RH, { x: 0, y: 0, rotY: 0 });
    ew.className = "px-endwall";
    mosaic = el("div", "px-mosaic");
    ew.appendChild(mosaic);
    items.push({ el: ew, img: null, url: null, hero: false, D: END_D, vis: null, srcSet: true, win: [-30, 4200], sp: ew._sp, w: HW * 2, h: RH });
  }
  function buildMosaic() {
    if (mosaicDone || !mosaic) return;
    mosaicDone = true;
    PHOTOS.forEach(function (p) {
      var cell = el("i");
      var img = el("img");
      img.src = xsURL(p);
      img.alt = "";
      img.loading = "lazy";
      cell.appendChild(img);
      mosaic.appendChild(cell);
    });
  }

  /* ----- walk state + spring ----- */
  var W = { open: false, savedY: 0, cam: 0, tgt: 0, vel: 0, dragging: false, focus: null, hinted: false };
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
    if (W.dragging || srcLeft || Math.abs(W.tgt - W.cam) > 0.4 || Math.abs(W.vel) > 4) rafId = requestAnimationFrame(tick);
    else { W.cam = W.tgt; W.vel = 0; applyFrame(false); }
  }
  var lastBay = -2, lastStop = -2, lastFinal = null, lastCapKey = "";
  function applyFrame(force) {
    var cam = W.cam;
    var bob = REDUCED ? 0 : Math.sin(cam * 0.045) * 3 * Math.min(1, Math.abs(W.vel) / 900);
    if (!baseM) fitScale();
    /* architecture shell: the panels stay pinned to the camera (their
       view depth is a constant 450 + 900k — see archPlane), so their
       matrices only change with the bob; the walking feel is the
       texture stream. Texture phase: ph is cam within the 900px tile;
       each surface's offset follows its local axis direction after
       its rotation (derived in the fix record: wl -ph, wr ph-900,
       fl ph-900, ce -ph). */
    var ph = ((cam % 900) + 900) % 900;
    for (var ai = 0; ai < archItems.length; ai++) {
      var ap = archItems[ai];
      ap.el.style.transform = projM(ap.el._sp, 450 + 900 * ap.k, ap.el._w, ap.el._h, bob);
      ap.el.style.zIndex = 1;
      if (ap.surf === "wl") ap.tex.style.transform = "translate3d(" + (-ph) + "px,0px,0px)";
      else if (ap.surf === "wr") ap.tex.style.transform = "translate3d(" + (ph - 900) + "px,0px,0px)";
      else if (ap.surf === "fl") ap.tex.style.transform = "translate3d(0px," + (ph - 900) + "px,0px)";
      else ap.tex.style.transform = "translate3d(0px," + (-ph) + "px,0px)";
    }
    srcLeft = false;
    var srcBudget = 3;  /* decode in small batches: a burst of 40 image
                           decodes at open can kill a busy renderer */
    for (var i = 0; i < items.length; i++) {
      var it = items[i], dz = it.D - cam;
      var vis = dz > it.win[0] && dz < it.win[1];
      if (vis !== it.vis) { it.vis = vis; it.el.style.display = vis ? "" : "none"; }
      if (!vis) continue;
      /* v4: each item carries its own projection; paint order is an
         explicit depth z-index (farther = lower), since there is no
         preserve-3d context to sort intersecting planes for us.
         Items that have passed the eye (dz < 0) drop BELOW every
         item still ahead: a flat-projected plane behind the eye is
         drawn as a huge slab, and at the old fade it lingered as a
         translucent ghost over the corridor (measured: a hero panel
         at dz -154 painting at opacity .72 over the whole room).
         They fade out across the last 30px and are culled at -30 —
         the windows below — instead of v3's -420..-600, which only
         the true-3D eye-plane clip made safe. */
      it.el.style.transform = projM(it.sp, dz, it.w, it.h, bob);
      it.el.style.zIndex = dz >= 0 ? Math.max(2, 4000 - Math.round(dz)) : 400;
      if (!it.srcSet && dz < (it.hero ? 5400 : 3300)) {
        if (srcBudget > 0) { it.srcSet = true; srcBudget--; if (it.img) it.img.src = it.url; }
        else srcLeft = true;  /* keep the loop alive until the batch drains */
      }
      if (it.noFade) continue;
      var op = 1;
      if (dz > 1900) op = Math.max(0, 1 - (dz - 1900) / 800);
      else if (dz < 0) op = Math.max(0, 1 + dz / 30);
      it.el.style.opacity = op.toFixed(3);
    }
    if (cam > MAXD - 6200) buildMosaic();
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
    var capKey = fin ? "F" : (act >= 0 ? "S" + act : "");
    if (force || capKey !== lastCapKey) {
      lastCapKey = capKey;
      if (fin) {
        wFinal.hidden = false;
        wCapBar.classList.remove("on");
      } else {
        wFinal.hidden = true;
        if (act >= 0 && !W.focus) {
          var hp = stops[act].list[0];
          wCap.textContent = prettyTag(hp);
          wQuote.textContent = quoteFor(hp);
          wCapBar.classList.add("on");
        } else wCapBar.classList.remove("on");
      }
    }
    if (lastStop !== act) lastStop = act;
  }

  /* ----- focus view: step up to one print ----- */
  function openFocus(p) {
    W.focus = p;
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
  fClose.addEventListener("click", closeFocus);
  wFocus.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  wFocus.addEventListener("click", function (e) { if (e.target === wFocus) closeFocus(); });

  /* ----- movement input: the finger is the legs ----- */
  var drag = null;
  wScene.addEventListener("pointerdown", function (e) {
    if (!W.open || W.focus) return;
    /* find the tapped print by hit-testing the point ourselves:
       in a preserve-3d scene the browser's event target is not
       reliable (measured in Chromium: elementsFromPoint returns the
       frame stack, while the pointer event targets the world
       container itself — with e.target the tap could never find a
       print and the focus view was unreachable) */
    var pt = null;
    if (document.elementsFromPoint) {
      var stack = document.elementsFromPoint(e.clientX, e.clientY);
      for (var qi = 0; qi < stack.length; qi++) {
        if (stack[qi] === wScene) break;
        var cand = stack[qi].closest ? stack[qi].closest(".px-frame") : null;
        if (cand) { pt = cand; break; }
      }
    }
    if (!pt && e.target && e.target.closest) pt = e.target.closest(".px-frame");
    drag = {
      id: e.pointerId, x0: e.clientX, y0: e.clientY, tgt0: W.tgt,
      axis: null, f: 0, t0: performance.now(), samples: [{ t: performance.now(), f: 0 }],
      photo: pt ? pt._photo : null, moved: false
    };
    try { wScene.setPointerCapture(e.pointerId); } catch (err) {}
  });
  wScene.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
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
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var d = drag;
    drag = null;
    W.dragging = false;
    var dtMs = performance.now() - d.t0;
    if (!cancelled && !d.moved && dtMs < 400 && d.photo) { openFocus(d.photo); return; }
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
      var snap = nearestStop(W.tgt);
      if (snap != null) { W.tgt = snap; wake(); }
    }, 150);
  }, { passive: false });
  document.addEventListener("keydown", function (e) {
    if (!W.open) return;
    if (e.key === "Escape") { if (W.focus) closeFocus(); else closeWalk(); }
    else if (W.focus) return;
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
    W.savedY = window.scrollY;
    W.open = true;
    walk.hidden = false;
    document.body.style.overflow = "hidden";
    lastBay = -2; lastCapKey = "";
    fitScale();
    applyFrame(true);
    wake();
    wClose.focus();
  }
  function closeWalk() {
    W.open = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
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
    wHint.textContent = t("hint");
    fClose.setAttribute("aria-label", t("close"));
    heroPlates.forEach(function (pl, i) { if (stops[i]) pl.textContent = chName(stops[i].ch); });
    if (W.focus) { fCap.textContent = prettyTag(W.focus); fQuote.textContent = quoteFor(W.focus); }
    if (W.open) applyFrame(true);
  }
  document.addEventListener("studio-lang-change", function (e) {
    pxSetLang((e.detail && e.detail.lang) || curLang());
  });
  window.addEventListener("storage", function (e) {
    if (e.key === "studio-lang") pxSetLang(curLang());
  });
})();
