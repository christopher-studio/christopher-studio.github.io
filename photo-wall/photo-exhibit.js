/* PHOTO EXHIBIT — the 2026-12-22 redesign layer for ALL THE PHOTOS (photo-wall).
   One coherent exhibition design, integrated from the adoption proposals:
     R3  a Minami-grammar door (geometric letterforms, one word: LIGHT) as the entrance
     R1  the wall develops: hero/finale print fields + the two masonry chapters
         start as colour halftone prints and develop into the real photo
         (PH-1's developing layer, promoted to the wall's default face)
     R2  an opt-in "walk the room" mode: stops = the ten chapters, one large
         print at a time, ending at the crate wall. The main page keeps its
         normal scroll at all times (no scroll-jacking).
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
    ja:   { doorLine: "扉の先で、壁が現像されていく。", enter: "入る", walk: "歩く写真室", stop: "停留所", of: "／", finalTitle: "最後の停留所 — ザ・ウォール", finalLine: "歩いた先に、全部の写真が待っている。", toWall: "壁へ", again: "もう一度歩く", close: "閉じる", prevP: "前の写真", nextP: "次の写真", prevS: "前の停留所", nextS: "次の停留所" },
    en:   { doorLine: "Beyond this door, the wall develops.", enter: "Enter", walk: "Walk the room", stop: "STOP", of: "/", finalTitle: "Final stop — The Wall", finalLine: "At the end of the walk, every photograph is waiting.", toWall: "To the wall", again: "Walk again", close: "Close", prevP: "Previous photo", nextP: "Next photo", prevS: "Previous stop", nextS: "Next stop" },
    ko:   { doorLine: "이 문 너머에서, 벽이 현상된다.", enter: "들어가기", walk: "걷는 사진실", stop: "정류장", of: "/", finalTitle: "마지막 정류장 — 더 월", finalLine: "걸음의 끝에서, 모든 사진이 기다리고 있다.", toWall: "벽으로", again: "다시 걷기", close: "닫기", prevP: "이전 사진", nextP: "다음 사진", prevS: "이전 정류장", nextS: "다음 정류장" },
    es:   { doorLine: "Tras esta puerta, el muro se revela.", enter: "Entrar", walk: "Recorrer la sala", stop: "PARADA", of: "/", finalTitle: "Última parada — El Muro", finalLine: "Al final del recorrido, esperan todas las fotografías.", toWall: "Al muro", again: "Recorrer de nuevo", close: "Cerrar", prevP: "Foto anterior", nextP: "Foto siguiente", prevS: "Parada anterior", nextS: "Parada siguiente" },
    fr:   { doorLine: "Derrière cette porte, le mur se révèle.", enter: "Entrer", walk: "Parcourir la salle", stop: "ARRÊT", of: "/", finalTitle: "Dernier arrêt — Le Mur", finalLine: "Au bout de la marche, toutes les photographies attendent.", toWall: "Vers le mur", again: "Reparcourir", close: "Fermer", prevP: "Photo précédente", nextP: "Photo suivante", prevS: "Arrêt précédent", nextS: "Arrêt suivant" },
    zh:   { doorLine: "这扇门之后，墙面正在显影。", enter: "进入", walk: "步行展厅", stop: "停靠点", of: "/", finalTitle: "最后一站 — 墙面", finalLine: "走到尽头，全部照片都在等着。", toWall: "去墙面", again: "再走一次", close: "关闭", prevP: "上一张照片", nextP: "下一张照片", prevS: "上一站", nextS: "下一站" },
    zht:  { doorLine: "這扇門之後，牆面正在顯影。", enter: "進入", walk: "步行展廳", stop: "停靠點", of: "/", finalTitle: "最後一站 — 牆面", finalLine: "走到盡頭，全部照片都在等著。", toWall: "去牆面", again: "再走一次", close: "關閉", prevP: "上一張照片", nextP: "下一張照片", prevS: "上一站", nextS: "下一站" },
    pt:   { doorLine: "Atrás desta porta, a parede se revela.", enter: "Entrar", walk: "Percorrer a sala", stop: "PARADA", of: "/", finalTitle: "Última parada — O Muro", finalLine: "No fim do percurso, todas as fotografias esperam.", toWall: "Para o muro", again: "Percorrer de novo", close: "Fechar", prevP: "Foto anterior", nextP: "Próxima foto", prevS: "Parada anterior", nextS: "Próxima parada" },
    de:   { doorLine: "Hinter dieser Tür entwickelt sich die Wand.", enter: "Eintreten", walk: "Durch den Raum gehen", stop: "STATION", of: "/", finalTitle: "Letzte Station — Die Wand", finalLine: "Am Ende des Weges warten alle Fotografien.", toWall: "Zur Wand", again: "Noch einmal gehen", close: "Schließen", prevP: "Vorheriges Foto", nextP: "Nächstes Foto", prevS: "Vorherige Station", nextS: "Nächste Station" },
    it:   { doorLine: "Dietro questa porta, il muro si rivela.", enter: "Entra", walk: "Percorri la sala", stop: "FERMATA", of: "/", finalTitle: "Ultima fermata — Il Muro", finalLine: "Alla fine del percorso, aspettano tutte le fotografie.", toWall: "Al muro", again: "Percorri ancora", close: "Chiudi", prevP: "Foto precedente", nextP: "Foto successiva", prevS: "Fermata precedente", nextS: "Fermata successiva" }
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
    /* walk overlay (R2) */
    ".px-walk{position:fixed;inset:0;z-index:900;background:#14100d;color:#f3efe3;display:flex;flex-direction:column;padding-top:calc(112px + env(safe-area-inset-top,0px))}",
    ".px-walk[hidden]{display:none}",
    ".px-wtop{display:flex;align-items:center;gap:14px;padding:16px 20px 8px}",
    ".px-wstop{font-size:12px;font-weight:700;letter-spacing:.22em;white-space:nowrap}",
    ".px-wname{font-family:Georgia,serif;font-style:italic;font-size:15px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".px-wcount{margin-left:auto;font-size:12px;letter-spacing:.18em;font-variant-numeric:tabular-nums;white-space:nowrap}",
    ".px-wclose{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center}",
    ".px-wstage{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:0;padding:8px 18px 0}",
    ".px-wmat{background:#FFF8EB;padding:clamp(8px,1.6vw,16px);border-radius:4px;box-shadow:0 24px 60px rgba(0,0,0,.5);max-width:min(92vw,980px)}",
    ".px-wmat img{display:block;max-width:100%;max-height:54svh;width:auto;height:auto;margin:0 auto}",
    ".px-wcap{margin-top:14px;font-size:15px;font-weight:700;letter-spacing:.05em;text-align:center}",
    ".px-wquote{margin-top:6px;font-family:Georgia,serif;font-style:italic;font-size:13.5px;opacity:.75;text-align:center;max-width:62ch}",
    ".px-wbar{display:flex;align-items:center;justify-content:center;gap:10px;padding:16px 14px calc(16px + env(safe-area-inset-bottom,0px));flex-wrap:wrap}",
    ".px-wbtn{appearance:none;border:1px solid rgba(243,239,227,.45);background:transparent;color:#f3efe3;font:inherit;font-size:12.5px;font-weight:700;letter-spacing:.1em;padding:11px 17px;border-radius:99px;cursor:pointer}",
    ".px-wbtn:focus-visible{outline:2px solid #FF7C80;outline-offset:3px}",
    ".px-wprog{display:flex;gap:5px;justify-content:center;padding:2px 18px 0}",
    ".px-wseg{height:3px;flex:1;max-width:64px;background:rgba(243,239,227,.18);border-radius:2px;overflow:hidden}",
    ".px-wseg i{display:block;height:100%;width:0%;background:#FF7C80}",
    ".px-wfinal{text-align:center;padding:0 22px}",
    ".px-wfinal h3{font-size:clamp(26px,5vw,40px);margin:0 0 12px;letter-spacing:.02em}",
    ".px-wfinal p{opacity:.8;margin:0 0 26px}",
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

  /* ---------------- Walk the room (R2) ---------------- */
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
  var wStage = el("div", "px-wstage");
  var wMat = el("div", "px-wmat");
  var wImg = el("img");
  wImg.alt = "";
  var wCap = el("div", "px-wcap");
  var wQuote = el("div", "px-wquote");
  wMat.appendChild(wImg);
  wStage.appendChild(wMat);
  wStage.appendChild(wCap);
  wStage.appendChild(wQuote);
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
  wStage.appendChild(wFinal);
  var wBar = el("div", "px-wbar");
  function mkBtn(label, aria) {
    var b = el("button", "px-wbtn", label);
    b.type = "button";
    b.setAttribute("aria-label", aria);
    return b;
  }
  var prevSBtn = mkBtn("« " + t("stop"), t("prevS"));
  var prevBtn = mkBtn("←", t("prevP"));
  var nextBtn = mkBtn("→", t("nextP"));
  var nextSBtn = mkBtn(t("stop") + " »", t("nextS"));
  wBar.appendChild(prevSBtn); wBar.appendChild(prevBtn); wBar.appendChild(nextBtn); wBar.appendChild(nextSBtn);
  walk.appendChild(wTop);
  walk.appendChild(wProg);
  walk.appendChild(wStage);
  walk.appendChild(wBar);
  document.body.appendChild(walk);

  var W = { stop: 0, idx: 0, open: false, savedY: 0, final: false };
  function preloadAround() {
    var st = stops[W.stop];
    if (!st) return;
    [W.idx - 1, W.idx + 1].forEach(function (i) {
      if (st.list[i]) { var im = new Image(); im.src = lgURL(st.list[i]); }
    });
    var nx = stops[W.stop + 1];
    if (nx && nx.list[0]) { var im2 = new Image(); im2.src = lgURL(nx.list[0]); }
  }
  function renderWalk() {
    segEls.forEach(function (seg, i) {
      var st = stops[i];
      var frac = W.final ? 1 : (i < W.stop ? 1 : (i === W.stop ? (W.idx + 1) / st.list.length : 0));
      seg.style.width = (frac * 100).toFixed(1) + "%";
    });
    if (W.final) {
      wMat.hidden = true; wCap.hidden = true; wQuote.hidden = true;
      wFinal.hidden = false;
      wStop.textContent = t("stop") + " " + stops.length + " " + t("of") + " " + stops.length;
      wName.textContent = "";
      wCount.textContent = "";
      return;
    }
    wFinal.hidden = true;
    wMat.hidden = false; wCap.hidden = false; wQuote.hidden = false;
    var st = stops[W.stop];
    var p = st.list[W.idx];
    wStop.textContent = t("stop") + " " + (W.stop + 1) + " " + t("of") + " " + stops.length;
    wName.textContent = chName(st.ch);
    wCount.textContent = (W.idx + 1) + " " + t("of") + " " + st.list.length;
    wImg.src = lgURL(p);
    wImg.alt = prettyTag(p);
    wCap.textContent = prettyTag(p);
    wQuote.textContent = quoteFor(p);
    preloadAround();
  }
  function stepPhoto(d) {
    if (W.final) return;
    var st = stops[W.stop];
    var n = W.idx + d;
    if (n >= st.list.length) { stepStop(1); return; }
    if (n < 0) {
      if (W.stop > 0) { W.stop--; W.idx = stops[W.stop].list.length - 1; }
      else W.idx = 0;
    } else W.idx = n;
    renderWalk();
  }
  function stepStop(d) {
    var n = W.stop + d;
    if (n >= stops.length) { W.final = true; renderWalk(); return; }
    if (n < 0) n = 0;
    W.final = false;
    W.stop = n; W.idx = 0;
    renderWalk();
  }
  function openWalk(si, ii) {
    if (!stops.length) return;
    W.stop = si || 0; W.idx = ii || 0; W.final = false;
    W.savedY = window.scrollY;
    W.open = true;
    walk.hidden = false;
    document.body.style.overflow = "hidden";
    renderWalk();
    wClose.focus();
  }
  function closeWalk() {
    W.open = false;
    walk.hidden = true;
    document.body.style.overflow = "";
    window.scrollTo(0, W.savedY);
  }
  prevBtn.addEventListener("click", function () { stepPhoto(-1); });
  nextBtn.addEventListener("click", function () { stepPhoto(1); });
  prevSBtn.addEventListener("click", function () { W.final ? (W.final = false, renderWalk()) : stepStop(-1); });
  nextSBtn.addEventListener("click", function () { if (!W.final) stepStop(1); });
  wClose.addEventListener("click", closeWalk);
  toWallBtn.addEventListener("click", function () {
    closeWalk();
    var c = document.getElementById("crateSec");
    if (c) setTimeout(function () { c.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); }, 60);
  });
  againBtn.addEventListener("click", function () { W.stop = 0; W.idx = 0; W.final = false; renderWalk(); });
  document.addEventListener("keydown", function (e) {
    if (!W.open) return;
    if (e.key === "Escape") closeWalk();
    else if (e.key === "ArrowRight") stepPhoto(1);
    else if (e.key === "ArrowLeft") stepPhoto(-1);
    else if (e.key === "ArrowDown") { e.preventDefault(); stepStop(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); stepStop(-1); }
  });
  var touchX = null;
  walk.addEventListener("pointerdown", function (e) { touchX = e.clientX; });
  walk.addEventListener("pointerup", function (e) {
    if (touchX == null) return;
    var dx = e.clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 48 && !W.final) stepPhoto(dx < 0 ? 1 : -1);
  });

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
    prevSBtn.textContent = "« " + t("stop");
    prevSBtn.setAttribute("aria-label", t("prevS"));
    prevBtn.setAttribute("aria-label", t("prevP"));
    nextBtn.setAttribute("aria-label", t("nextP"));
    nextSBtn.textContent = t("stop") + " »";
    nextSBtn.setAttribute("aria-label", t("nextS"));
    if (typeof wb !== "undefined" && wb) wb.textContent = t("walk");
    if (W.open) renderWalk();
  }
  document.addEventListener("studio-lang-change", function (e) {
    pxSetLang((e.detail && e.detail.lang) || curLang());
  });
  window.addEventListener("storage", function (e) {
    if (e.key === "studio-lang") pxSetLang(curLang());
  });
})();
