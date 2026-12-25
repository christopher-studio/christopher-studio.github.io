/* relations-addon.js — ANIME キャラクター相関図アドオン (2026-12-24)
 * データは共通正本 window.WORK_RELATIONS (../shared/relations-data.js) を参照する。
 * 作品レベルの人物・相関は正本に 1 回だけ置き、COMICS と同じデータを表示する。
 * 描画コンポーネントは COMICS で実証済みの切り替え式 (全体=陣営グループ /
 * タップ=放射フォーカス / 全画面) を移植したもの。関係種別は relEn の6分類で
 * 色+線種+ラベルの二重符号化。ノードは名前メダル (原作の顔絵は使わない)。
 * 動作は elements-addon.js と同じ型: #modal-body に作品詳細が描画されたら
 * MCUR ({kind:"work", id}) を読み、相関データのある作品だけ末尾に節を追加する。 */
(function () {
  "use strict";

  var L = {
    chartSec:  {ja:"キャラクター相関図", en:"Character chart", ko:"등장인물 관계도", es:"Mapa de personajes", fr:"Carte des personnages", zh:"角色关系图", zht:"角色關係圖", pt:"Mapa de personagens", de:"Figurenkarte", it:"Mappa dei personaggi"},
    chartAll:  {ja:"← 全体に戻る", en:"← Back to all", ko:"← 전체로", es:"← Ver todo", fr:"← Tout voir", zh:"← 返回总览", zht:"← 返回總覽", pt:"← Ver tudo", de:"← Alle anzeigen", it:"← Mostra tutti"},
    chartFull: {ja:"全画面で見る", en:"Fullscreen", ko:"전체 화면", es:"Pantalla completa", fr:"Plein écran", zh:"全屏查看", zht:"全螢幕查看", pt:"Tela cheia", de:"Vollbild", it:"Schermo intero"},
    chartClose:{ja:"閉じる", en:"Close", ko:"닫기", es:"Cerrar", fr:"Fermer", zh:"关闭", zht:"關閉", pt:"Fechar", de:"Schließen", it:"Chiudi"},
    chartHint: {ja:"人物をタップすると、その人を中心に表示します", en:"Tap a character to center on them", ko:"인물을 누르면 그 인물을 중심으로 표시합니다", es:"Toca un personaje para centrarlo", fr:"Touchez un personnage pour le centrer", zh:"点按角色即可以其为中心显示", zht:"點按角色即可以其為中心顯示", pt:"Toque em um personagem para centralizá-lo", de:"Tippe auf eine Figur, um sie zu zentrieren", it:"Tocca un personaggio per centrarlo"},
    source:    {ja:"出典", en:"Source", ko:"출처", es:"Fuente", fr:"Source", zh:"出处", zht:"出處", pt:"Fonte", de:"Quelle", it:"Fonte"}
  };
  function lang() {
    var Lg = (typeof LANG !== "undefined" && LANG) ||
             (typeof window.__studioLang === "function" ? window.__studioLang() : "") || "ja";
    return L.chartSec[Lg] ? Lg : "ja";
  }
  function t(k) { var d = L[k]; return d[lang()] || d.en || k; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* --- スタイル (COMICS 版 crc と同一の見た目) --- */
  var CSS = [
    ".re-anime-chart{margin-top:1.2em;padding-top:1em;border-top:1px solid rgba(128,128,128,.35)}",
    ".re-anime-chart .rac-h{font-size:1.05em;margin:0 0 .6em}",
    ".re-anime-chart .rac-src{font-size:.75em;opacity:.55;margin-top:.3em}",
    ".crc{margin-top:2px}",
    ".crc-bar{display:flex;align-items:center;gap:8px;margin-bottom:6px;min-height:30px}",
    ".crc-hint{font-size:11.5px;opacity:.75;flex:1;line-height:1.5}",
    ".crc-btn{background:#efe6d0;border:1px solid #d8c9a3;border-radius:999px;padding:5px 13px;font-size:12.5px;font-weight:700;cursor:pointer;color:#2b2118;white-space:nowrap;font-family:inherit}",
    ".crc-stage{position:relative;width:100%;background:linear-gradient(180deg,#fbf6ea,#f1e7cd);border:1px solid #d8c9a3;border-radius:12px;overflow:hidden;container-type:inline-size;touch-action:pan-y;animation:crcIn .25s ease}",
    "@keyframes crcIn{from{opacity:.35}to{opacity:1}}",
    ".crc-svg{position:absolute;inset:0;width:100%;height:100%}",
    ".crc-glabel{position:absolute;transform:translate(-50%,-50%);font-size:clamp(9px,2.4cqw,12.5px);font-weight:800;letter-spacing:.08em;color:#8a6d1f;background:rgba(247,241,227,.88);padding:1px 9px;border-radius:999px;white-space:nowrap;pointer-events:none}",
    ".crc-elab{position:absolute;transform:translate(-50%,-50%);font-size:clamp(8.5px,2.1cqw,12px);font-weight:700;background:#fbf6ea;border:1px solid;border-radius:999px;padding:0 6px;line-height:1.75;white-space:nowrap;pointer-events:none}",
    ".crc-node{position:absolute;transform:translate(-50%,-50%);width:21.5%;max-width:200px;min-width:58px;background:#fffdf7;border:1.5px solid #b9a678;border-radius:12px;padding:4px 5px 5px;cursor:pointer;text-align:center;box-shadow:0 2px 6px rgba(43,26,8,.14);color:#2b2118;font-family:inherit}",
    ".crc-node:active{transform:translate(-50%,-50%) scale(.96)}",
    ".crc-node.center{border-color:#b3402a;border-width:2.5px;background:#fdf3e0}",
    ".crc-nm{display:block;font-weight:800;font-size:clamp(10px,3cqw,15px);line-height:1.3}",
    ".crc-role{display:block;font-size:clamp(8px,2.2cqw,11.5px);opacity:.7;line-height:1.35;margin-top:1px}",
    ".crc-legend{display:flex;flex-wrap:wrap;gap:5px 14px;margin-top:8px}",
    ".crc-leg{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;opacity:.8}",
    ".crc-ov{position:fixed;inset:0;z-index:100050;background:#f7f1e3;display:flex;flex-direction:column}",
    ".crc-ov-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px;border-bottom:1px solid #d8c9a3}",
    ".crc-ov-title{font-weight:900;font-size:16px;color:#2b2118;letter-spacing:.04em}",
    ".crc-ov-body{flex:1;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:14px 10px calc(14px + env(safe-area-inset-bottom,0px))}",
    ".crc-ov .crc{width:min(1180px,97vw)}",
    ".crc-ov .crc-stage{animation:none}"
  ].join("\n");
  var styleEl = document.createElement("style");
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  /* --- 相関図コンポーネント (COMICS 実証済みの移植) --- */
  var CRC_REL = {
    family:  { color:"#c23b2a", dash:"",        w:2.8, ja:"家族",   en:"Family" },
    mentor:  { color:"#8a6d1f", dash:"9 4",     w:2.6, ja:"師弟",   en:"Mentor" },
    ally:    { color:"#2456a6", dash:"",        w:2.2, ja:"仲間",   en:"Ally" },
    rival:   { color:"#d97b16", dash:"13 4 3 4",w:2.6, ja:"ライバル", en:"Rival" },
    romance: { color:"#c2517d", dash:"0.5 5.5", w:3.0, ja:"恋愛",   en:"Romance" },
    enemy:   { color:"#8e2323", dash:"4.5 4",   w:2.6, ja:"敵対",   en:"Enemy" },
    other:   { color:"#7a6a55", dash:"",        w:1.8, ja:"関係",   en:"Related" }
  };
  var CRC_ORDER = ["family","mentor","ally","rival","romance","enemy","other"];
  function crcCat(ed){ var k = String(ed.relEn || "").toLowerCase(); return CRC_REL[k] ? k : "other"; }
  function crcRelLabel(ed){ return lang() === "ja" ? (ed.rel || ed.relEn || "") : (ed.relEn || ed.rel || ""); }
  function crcCatLabel(k){ var c = CRC_REL[k]; return lang() === "ja" ? c.ja : c.en; }
  function crcName(n){ return lang() === "ja" ? (n.nameJa || n.nameEn) : (n.nameEn || n.nameJa); }

  function crcGroups(chart){
    var groups = [], seen = {};
    chart.nodes.forEach(function(n){
      var key = n.role || "";
      if (!seen[key]){ seen[key] = { role:key, nodes:[] }; groups.push(seen[key]); }
      seen[key].nodes.push(n);
    });
    groups.sort(function(a, b){
      var ap = a.role.indexOf("主人公") >= 0 ? 0 : 1, bp = b.role.indexOf("主人公") >= 0 ? 0 : 1;
      if (ap !== bp) return ap - bp;
      if (a.nodes.length !== b.nodes.length) return b.nodes.length - a.nodes.length;
      return chart.nodes.indexOf(a.nodes[0]) - chart.nodes.indexOf(b.nodes[0]);
    });
    return groups;
  }
  function crcLayoutFaction(chart, compact){
    var W = 1000, SLOT = compact ? 132 : 112, groups = crcGroups(chart);
    var cols = groups.length <= 1 ? 1 : groups.length <= 4 ? 2 : groups.length <= 9 ? 3 : 4;
    if (compact && cols > 3) cols = 3;
    var rows = Math.ceil(groups.length / cols);
    var cellW = W / cols, rowY = [], acc = 0;
    for (var r = 0; r < rows; r++){
      var ms = 1;
      groups.slice(r * cols, r * cols + cols).forEach(function(g){ ms = Math.max(ms, g.nodes.length); });
      rowY.push(acc); acc += 36 + ms * SLOT + 12;
    }
    var H = acc;
    var pos = {}, glabels = [];
    groups.forEach(function(g, gi){
      var cx = (gi % cols) * cellW, cy = rowY[Math.floor(gi / cols)];
      var multi = g.nodes.length >= 2;
      if (multi && lang() === "ja" && g.role) glabels.push({ x: cx + cellW / 2, y: cy + 19, text: g.role });
      g.nodes.forEach(function(n, ni){
        pos[n.id] = { x: cx + cellW / 2, y: cy + (multi ? 36 : 10) + ni * SLOT + SLOT / 2, showRole: !multi };
      });
    });
    return { pos: pos, H: H, glabels: glabels };
  }
  function crcLayoutFocus(chart, centerId){
    var H = 660, pos = {}, nbr = [], seen = {};
    chart.edges.forEach(function(ed){
      var o = ed.a === centerId ? ed.b : ed.b === centerId ? ed.a : null;
      if (o && !seen[o]){ seen[o] = 1; nbr.push(o); }
    });
    var nodeIdx = {};
    chart.nodes.forEach(function(n, ix){ nodeIdx[n.id] = ix; });
    function bestCat(id){
      var best = 99;
      chart.edges.forEach(function(ed){
        if ((ed.a === centerId && ed.b === id) || (ed.b === centerId && ed.a === id))
          best = Math.min(best, CRC_ORDER.indexOf(crcCat(ed)));
      });
      return best;
    }
    nbr.sort(function(x, y){
      var cx = bestCat(x), cy = bestCat(y);
      if (cx !== cy) return cx - cy;
      return nodeIdx[x] - nodeIdx[y];
    });
    pos[centerId] = { x: 500, y: H / 2, center: true, showRole: true };
    function ring(ids, rx, ry, rot){
      ids.forEach(function(id, k){
        var a = rot + (k / ids.length) * Math.PI * 2;
        pos[id] = { x: 500 + rx * Math.cos(a), y: H / 2 + ry * Math.sin(a), showRole: true };
      });
    }
    if (nbr.length <= 9) ring(nbr, 352, 238, -Math.PI / 2);
    else {
      var half = Math.ceil(nbr.length / 2);
      ring(nbr.slice(0, half), 200, 132, -Math.PI / 2);
      ring(nbr.slice(half), 378, 258, -Math.PI / 2 + Math.PI / Math.max(1, nbr.length - half));
    }
    return { pos: pos, H: H, glabels: [] };
  }

  function crcInit(root, chart, opts){
    opts = opts || {};
    if (!chart) return;
    var nodeById = {};
    chart.nodes.forEach(function(n){ nodeById[n.id] = n; });
    var state = { focus: opts.focus && nodeById[opts.focus] ? opts.focus : null };
    root.innerHTML =
      '<div class="crc-bar">' +
        '<button type="button" class="crc-btn crc-allbtn" style="display:none">' + esc(t("chartAll")) + "</button>" +
        '<span class="crc-hint">' + esc(t("chartHint")) + "</span>" +
        (opts.fs ? "" : '<button type="button" class="crc-btn crc-fsbtn">' + esc(t("chartFull")) + "</button>") +
      "</div>" +
      '<div class="crc-stage"><svg class="crc-svg" aria-hidden="true"></svg><div class="crc-glabels"></div><div class="crc-elabels"></div><div class="crc-nodes"></div></div>' +
      '<div class="crc-legend"></div>';
    var stage = root.querySelector(".crc-stage");
    var svg = root.querySelector(".crc-svg");
    var gLayer = root.querySelector(".crc-glabels");
    var eLayer = root.querySelector(".crc-elabels");
    var nLayer = root.querySelector(".crc-nodes");
    var allBtn = root.querySelector(".crc-allbtn");
    var legend = root.querySelector(".crc-legend");
    var SVGNS = "http://www.w3.org/2000/svg";

    function draw(){
      var lay = state.focus ? crcLayoutFocus(chart, state.focus) : crcLayoutFaction(chart, stage.clientWidth > 0 && stage.clientWidth < 520);
      var pos = lay.pos, H = lay.H;
      stage.style.aspectRatio = "1000 / " + H;
      svg.setAttribute("viewBox", "0 0 1000 " + H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      gLayer.innerHTML = ""; eLayer.innerHTML = ""; nLayer.innerHTML = "";
      lay.glabels.forEach(function(g){
        var d = document.createElement("div");
        d.className = "crc-glabel";
        d.style.left = (g.x / 10) + "%"; d.style.top = (g.y / H * 100) + "%";
        d.textContent = g.text;
        gLayer.appendChild(d);
      });
      var labelJobs = [];
      chart.edges.forEach(function(ed){
        var pa = pos[ed.a], pb = pos[ed.b];
        if (!pa || !pb) return;
        var cat = CRC_REL[crcCat(ed)];
        var ln = document.createElementNS(SVGNS, "line");
        ln.setAttribute("x1", pa.x); ln.setAttribute("y1", pa.y);
        ln.setAttribute("x2", pb.x); ln.setAttribute("y2", pb.y);
        ln.setAttribute("stroke", cat.color);
        ln.setAttribute("stroke-width", cat.w);
        if (cat.dash) ln.setAttribute("stroke-dasharray", cat.dash);
        if (crcCat(ed) === "romance") ln.setAttribute("stroke-linecap", "round");
        ln.setAttribute("opacity", state.focus && ed.a !== state.focus && ed.b !== state.focus ? "0.35" : "0.9");
        svg.appendChild(ln);
        var lab = document.createElement("div");
        lab.className = "crc-elab";
        lab.style.borderColor = cat.color; lab.style.color = cat.color;
        lab.textContent = crcRelLabel(ed);
        eLayer.appendChild(lab);
        labelJobs.push({ el: lab, ax: pa.x, ay: pa.y, bx: pb.x, by: pb.y });
      });
      chart.nodes.forEach(function(n){
        var p = pos[n.id];
        if (!p) return;
        var b = document.createElement("button");
        b.type = "button";
        b.className = "crc-node" + (p.center ? " center" : "");
        b.style.left = (p.x / 10) + "%"; b.style.top = (p.y / H * 100) + "%";
        var h = '<span class="crc-nm">' + esc(crcName(n)) + "</span>";
        if (lang() === "ja" && n.role && p.showRole) h += '<span class="crc-role">' + esc(n.role) + "</span>";
        b.innerHTML = h;
        b.addEventListener("click", function(){
          if (state.focus === n.id) return;
          state.focus = n.id;
          draw();
        });
        nLayer.appendChild(b);
      });
      (function(){
        var sr = stage.getBoundingClientRect();
        function place(j, vx, vy){
          j.el.style.left = (vx / 10) + "%";
          j.el.style.top = (vy / H * 100) + "%";
        }
        labelJobs.forEach(function(j){
          j.mx = (j.ax + j.bx) / 2; j.my = (j.ay + j.by) / 2;
        });
        if (!sr.width){ labelJobs.forEach(function(j){ place(j, j.mx, j.my); }); return; }
        var sx = sr.width / 1000, sy = sr.height / H;
        var nrects = Array.prototype.map.call(nLayer.querySelectorAll(".crc-node"), function(el){
          var r = el.getBoundingClientRect();
          return { l: r.left - sr.left, t: r.top - sr.top, r: r.right - sr.left, b: r.bottom - sr.top };
        });
        var placed = [];
        labelJobs.forEach(function(j){
          var w = j.el.offsetWidth, h = j.el.offsetHeight;
          var dx = j.bx - j.ax, dy = j.by - j.ay, len = Math.sqrt(dx * dx + dy * dy) || 1;
          var px = -dy / len, py = dx / len;
          var ts = [0.5, 0.38, 0.62, 0.26, 0.74, 0.14, 0.86, 0.08, 0.92], offs = [0, -30, 30, -54, 54, -78, 78, -104, 104];
          var bestV = null, bestScore = Infinity;
          for (var a = 0; a < ts.length; a++){
            for (var b = 0; b < offs.length; b++){
              var vx = j.ax + dx * ts[a] + px * offs[b], vy = j.ay + dy * ts[a] + py * offs[b];
              var l = vx * sx - w / 2, tp = vy * sy - h / 2, ov = 0;
              nrects.forEach(function(nr){
                var ox = Math.min(l + w, nr.r) - Math.max(l, nr.l);
                var oy = Math.min(tp + h, nr.b) - Math.max(tp, nr.t);
                if (ox > 0 && oy > 0) ov += ox * oy * 3;
              });
              placed.forEach(function(pr){
                var ox = Math.min(l + w, pr.r) - Math.max(l, pr.l);
                var oy = Math.min(tp + h, pr.b) - Math.max(tp, pr.t);
                if (ox > 0 && oy > 0) ov += ox * oy;
              });
              if (ov < bestScore){ bestScore = ov; bestV = { x: vx, y: vy, l: l, t: tp, r: l + w, b: tp + h }; }
              if (ov === 0) break;
            }
            if (bestScore === 0) break;
          }
          placed.push(bestV);
          place(j, bestV.x, bestV.y);
        });
      })();
      allBtn.style.display = state.focus ? "" : "none";
      var present = {};
      chart.edges.forEach(function(ed){ present[crcCat(ed)] = 1; });
      legend.innerHTML = CRC_ORDER.filter(function(k){ return present[k]; }).map(function(k){
        var c = CRC_REL[k];
        return '<span class="crc-leg"><svg width="30" height="8" viewBox="0 0 30 8"><line x1="1" y1="4" x2="29" y2="4" stroke="' + c.color +
          '" stroke-width="' + c.w + '"' + (c.dash ? ' stroke-dasharray="' + c.dash + '"' : "") +
          (k === "romance" ? ' stroke-linecap="round"' : "") + '/></svg>' + esc(crcCatLabel(k)) + "</span>";
      }).join("");
    }
    allBtn.addEventListener("click", function(){ state.focus = null; draw(); });
    var fsBtn = root.querySelector(".crc-fsbtn");
    if (fsBtn) fsBtn.addEventListener("click", function(){ crcOpenFs(chart, opts.title || "", state.focus); });
    draw();
  }
  function crcOpenFs(chart, title, focusId){
    var ov = document.createElement("div");
    ov.className = "crc-ov";
    ov.innerHTML =
      '<div class="crc-ov-head"><span class="crc-ov-title">' + esc(t("chartSec")) + (title ? " — " + esc(title) : "") + "</span>" +
      '<button type="button" class="crc-btn crc-ov-close">' + esc(t("chartClose")) + "</button></div>" +
      '<div class="crc-ov-body"><div class="crc crc-big"></div></div>';
    document.body.appendChild(ov);
    document.documentElement.style.overflow = "hidden";
    var prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    /* DC-F4 (2026-12-25): while this fullscreen overlay is up, the page
       owns the gestures — suppress iOS gesture events (page pinch-zoom)
       on the overlay for its lifetime. The chart itself has no camera:
       no pan/zoom/rotate state exists to clamp or reset. */
    function onGesture(ev){ ev.preventDefault(); }
    ov.addEventListener("gesturestart", onGesture);
    ov.addEventListener("gesturechange", onGesture);
    ov.addEventListener("gestureend", onGesture);
    crcInit(ov.querySelector(".crc"), chart, { fs: true, focus: focusId, title: title });
    function close(){
      ov.remove();
      document.documentElement.style.overflow = "";
      document.body.style.overflow = prevBodyOverflow;
      document.removeEventListener("keydown", onKey);
    }
    function onKey(ev){ if (ev.key === "Escape") close(); }
    ov.querySelector(".crc-ov-close").addEventListener("click", close);
    document.addEventListener("keydown", onKey);
  }

  /* --- 詳細への節追加 (elements-addon.js と同じ観測型) --- */
  function chartFor(wid) {
    var WR = window.WORK_RELATIONS;
    if (!WR || !WR.byAnime) return null;
    var cid = WR.byAnime[wid];
    var rec = cid && WR.works[cid];
    return rec && rec.chart ? rec.chart : null;
  }
  function workTitle(wid) {
    var W = window.ANIME_WORKS || [];
    for (var i = 0; i < W.length; i++) {
      if (W[i].id === wid) {
        var Lg = lang();
        return (W[i].title && (W[i].title[Lg] || W[i].title.en || W[i].title.ja)) || wid;
      }
    }
    return wid;
  }
  var renderSeq = 0;
  function render(wid) {
    var body = document.getElementById("modal-body");
    if (!body) return;
    var chart = chartFor(wid);
    body.querySelectorAll(".re-anime-chart").forEach(function (x) { x.remove(); });
    if (!chart) return;
    var mySeq = ++renderSeq;
    var sec = document.createElement("section");
    sec.className = "re-anime-chart";
    sec.innerHTML = '<h3 class="rac-h">' + esc(t("chartSec")) + '</h3>' +
      '<div class="crc"></div>' +
      (chart.sourceUrl ? '<div class="rac-src">(' + esc(t("source")) + ': <a href="' + esc(chart.sourceUrl) + '" target="_blank" rel="noopener">link</a>)</div>' : "");
    body.appendChild(sec);
    if (mySeq !== renderSeq) return;
    crcInit(sec.querySelector(".crc"), chart, { title: workTitle(wid) });
  }
  var lastId = null;
  function tick() {
    var cur = (typeof MCUR !== "undefined" && MCUR) ? MCUR : window.MCUR;
    var modal = document.getElementById("modal");
    if (cur && cur.kind === "work" && modal && modal.classList.contains("open")) {
      var key = cur.id + "|" + lang();
      var existing = document.querySelector("#modal-body .re-anime-chart");
      var has = !!chartFor(cur.id);
      if (key !== lastId || (has && !existing)) { lastId = key; render(cur.id); }
    } else {
      lastId = null;
    }
  }
  var mo = new MutationObserver(function () { tick(); });
  function arm() {
    var body = document.getElementById("modal-body");
    if (body) mo.observe(body, { childList: true, subtree: true });
    document.addEventListener("studio-lang-change", function () { lastId = null; tick(); });
    setInterval(tick, 700);
    tick();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arm);
  else arm();
})();
