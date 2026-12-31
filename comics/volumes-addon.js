/* volumes-addon.js — COMICS「巻の壁」: 作品詳細内に (1) 全巻の壁 (2) 関係する漫画の棚 (3) 関係する本の棚 を追加する。
 * データ: volumes-data.js (window.COMICS_VOLUMES, 出典は JA/EN Wikipedia の単行本一覧・NDL サーチで裏取り)。
 * 遷移: 棚タップは自前スタック＋戻るボタン (elements-addon の ce スタックとは干渉しない。ce の戻るが出ている間は自前を隠す)。
 * 言語: localStorage "studio-lang" / <html lang> に追随し全10言語で再描画する。 */
(function(){
"use strict";
var V = window.COMICS_VOLUMES || {};
var WORKS = (window.COMICS && window.COMICS.works) || [];
var byIdx = new Map();
WORKS.forEach(function(w){ byIdx.set(w.i, w); });
/* perf split (2026-12-25): volumes data lazy-loads on first detail open. */
var __vPromise = null;
function vEnsure(){
  if (window.COMICS_VOLUMES) { V = window.COMICS_VOLUMES; return Promise.resolve(); }
  if (!__vPromise) __vPromise = new Promise(function(res){
    var s = document.createElement("script");
    s.src = "volumes-data.js";
    s.onload = s.onerror = function(){ V = window.COMICS_VOLUMES || {}; res(); };
    document.head.appendChild(s);
  });
  return __vPromise;
}

function lang(){
  var h = document.documentElement.lang || "";
  if (h) return h.replace("_","-").split("-")[0] === "zh" && /TW|HK|Hant/i.test(h) ? "zht" : h.replace("_","-").split("-")[0];
  var l = "ja";
  try { l = localStorage.getItem("studio-lang") || "ja"; } catch(e){}
  return l;
}
var LOCALE = { ja:"ja-JP", en:"en-US", ko:"ko-KR", es:"es-ES", fr:"fr-FR", zh:"zh-CN", zht:"zh-TW", pt:"pt-BR", de:"de-DE", it:"it-IT" };
var L = {
  wall:      { ja:"全巻の壁", en:"The Volume Wall", ko:"전권 벽", es:"Muro de volúmenes", fr:"Mur des volumes", zh:"全卷墙", zht:"全卷牆", pt:"Parede de volumes", de:"Die Bandwand", it:"Muro dei volumi" },
  related:   { ja:"関係する漫画", en:"Related Manga", ko:"관련 만화", es:"Manga relacionado", fr:"Mangas liés", zh:"相关漫画", zht:"相關漫畫", pt:"Mangás relacionados", de:"Verwandte Manga", it:"Manga collegati" },
  books:     { ja:"関係する本", en:"Related Books", ko:"관련 도서", es:"Libros relacionados", fr:"Livres liés", zh:"相关书籍", zht:"相關書籍", pt:"Livros relacionados", de:"Verwandte Bücher", it:"Libri collegati" },
  release:   { ja:"発売日", en:"Release date", ko:"발매일", es:"Fecha de publicación", fr:"Date de parution", zh:"发售日", zht:"發售日", pt:"Data de lançamento", de:"Erscheinungsdatum", it:"Data di uscita" },
  chapters:  { ja:"収録話", en:"Chapters", ko:"수록 화", es:"Capítulos incluidos", fr:"Chapitres inclus", zh:"收录话数", zht:"收錄話數", pt:"Capítulos incluídos", de:"Enthaltene Kapitel", it:"Capitoli inclusi" },
  highlight: { ja:"見どころ", en:"Highlights", ko:"주목 포인트", es:"Aspectos destacados", fr:"Points forts", zh:"看点", zht:"看點", pt:"Destaques", de:"Highlights", it:"Punti salienti" },
  model:     { ja:"この表紙のモデル", en:"Cover Model", ko:"이 표지의 모델", es:"Modelo de esta portada", fr:"Modèle de cette couverture", zh:"本封面的原型", zht:"本封面的原型", pt:"Modelo desta capa", de:"Vorbild dieses Covers", it:"Modello di questa copertina" },
  magNote:   { ja:"モデルは週刊少年ジャンプ2017年8号の表紙", en:"Modeled on the cover of Weekly Shonen Jump 2017 No. 8", ko:"모델은 주간 소년 점프 2017년 8호 표지", es:"Modelado en la portada de Weekly Shonen Jump 2017 n.º 8", fr:"D'après la couverture du Weekly Shonen Jump 2017 n° 8", zh:"原型为《周刊少年Jump》2017年8号封面", zht:"原型為《週刊少年Jump》2017年8號封面", pt:"Baseado na capa da Weekly Shonen Jump 2017 nº 8", de:"Vorbild: Cover der Weekly Shonen Jump 2017 Nr. 8", it:"Dalla copertina di Weekly Shonen Jump 2017 n. 8" },
  back:      { ja:"戻る", en:"Back", ko:"뒤로", es:"Atrás", fr:"Retour", zh:"返回", zht:"返回", pt:"Voltar", de:"Zurück", it:"Indietro" },
  novel:     { ja:"小説", en:"Novel", ko:"소설", es:"Novela", fr:"Roman", zh:"小说", zht:"小說", pt:"Romance", de:"Roman", it:"Romanzo" },
  guide:     { ja:"ガイドブック", en:"Guidebook", ko:"가이드북", es:"Guía", fr:"Guide", zh:"指南书", zht:"指南書", pt:"Guia", de:"Guide", it:"Guida" },
  art:       { ja:"画集", en:"Art Book", ko:"화집", es:"Libro de arte", fr:"Artbook", zh:"画集", zht:"畫集", pt:"Livro de arte", de:"Artbook", it:"Art book" },
  fanbook:   { ja:"ファンブック", en:"Fan Book", ko:"팬북", es:"Libro de fans", fr:"Fan book", zh:"粉丝书", zht:"粉絲書", pt:"Fan book", de:"Fanbuch", it:"Fan book" },
  other:     { ja:"関連書籍", en:"Related Book", ko:"관련 서적", es:"Libro relacionado", fr:"Livre lié", zh:"相关书籍", zht:"相關書籍", pt:"Livro relacionado", de:"Verwandtes Buch", it:"Libro collegato" }
};
function t(k){ var d = L[k]; if (!d) return k; return d[lang()] || d.en || d.ja; }
function volLabel(n){
  switch (lang()) {
    case "ja": case "zh": case "zht": return "第" + n + "巻";
    case "ko": return n + "권";
    case "fr": return "Tome " + n;
    case "de": return "Band " + n;
    case "it": return "Volume " + n;
    default: return "Vol. " + n;
  }
}
function chRange(a, b){
  switch (lang()) {
    case "ja": return "第" + a + "話〜第" + b + "話";
    case "zh": return "第" + a + "话〜第" + b + "话";
    case "zht": return "第" + a + "話〜第" + b + "話";
    case "ko": return a + "화~" + b + "화";
    case "fr": return "Chapitres " + a + " à " + b;
    default: return "Ch. " + a + "–" + b;
  }
}
function countLabel(parsed, total){
  if (!total || total === parsed) {
    switch (lang()) {
      case "ja": case "zh": case "zht": return "全" + parsed + "巻";
      case "ko": return "전 " + parsed + "권";
      default: return parsed + " vols";
    }
  }
  switch (lang()) {
    case "ja": return "全" + total + "巻中 " + parsed + "巻";
    case "zh": case "zht": return "全" + total + "巻中 " + parsed + "巻";
    case "ko": return "전 " + total + "권 중 " + parsed + "권";
    default: return parsed + " / " + total;
  }
}
function fmtDate(d){
  if (!d) return "";
  var loc = LOCALE[lang()] || "en-US";
  try {
    var dt = new Date(d.length === 7 ? d + "-02" : d + "T00:00:00");
    if (isNaN(dt)) return d;
    var opts = { year: "numeric", month: "short" };
    if (d.length === 10) opts.day = "numeric";
    return new Intl.DateTimeFormat(loc, opts).format(dt);
  } catch(e){ return d; }
}
function esc(s){
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c];
  });
}
function titleOf(w){
  if (!w) return "";
  var tt = w.t || {};
  return tt[lang()] || tt.ja || tt.en || "";
}
var CSS = [
  ".modal{position:relative}",
  "#volWall{margin-top:18px}",
  "#volWall .vw-sec{margin-top:20px}",
  "#volWall .vw-sec:first-child{margin-top:0}",
  "#volWall h4.vw-h{font-size:12px;letter-spacing:.16em;color:var(--ink-soft);margin-bottom:4px}",
  "#volWall .vw-count{font-size:12px;color:var(--ink-soft);margin-bottom:8px}",
  ".vw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:10px}",
  ".vw-tile{background:none;border:0;padding:0;cursor:pointer;text-align:left;font-family:inherit}",
  ".vw-tile .vw-cov{width:100%;aspect-ratio:5/7;object-fit:cover;border-radius:3px;box-shadow:0 4px 10px rgba(43,26,8,.35);display:block}",
  ".vw-tile img.vw-cov{cursor:zoom-in}",
  ".vw-tile .vw-spine{width:100%;aspect-ratio:5/7;border-radius:3px;box-shadow:0 4px 10px rgba(43,26,8,.35);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:20px}",
  ".vw-tile .vw-cap{font-size:11px;font-weight:700;color:var(--ink);margin-top:4px;line-height:1.35}",
  ".vw-tile .vw-sub{font-size:10.5px;color:var(--ink-soft);line-height:1.35}",
  ".vw-row{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;-webkit-overflow-scrolling:touch}",
  ".vw-row .vw-tile{flex:0 0 74px}",
  ".vw-row .vw-tile.wide{flex:0 0 150px}",
  ".vw-row .vw-tile.wide .vw-cap{white-space:normal}",
  ".vw-kind{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.08em;background:var(--accent);color:#fff;border-radius:999px;padding:1px 8px;margin-bottom:3px}",
  ".vw-back{display:none;background:none;border:0;font-size:14px;font-weight:700;cursor:pointer;color:var(--ink);padding:2px 6px;font-family:inherit}",
  ".close-row.vw-hasback{justify-content:space-between}",
  ".close-row.vw-hasback .vw-back{display:block}",
  ".close-row.ce-hasback .vw-back{display:none}",
  ".vw-det{position:absolute;inset:0;background:var(--paper);z-index:6;overflow-y:auto;padding:14px 16px 30px;border-radius:inherit}",
  ".vw-det .vw-det-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}",
  ".vw-det .vw-det-back{background:none;border:0;font-size:14px;font-weight:700;cursor:pointer;color:var(--ink);padding:2px 6px;font-family:inherit}",
  ".vw-det .vw-det-x{background:none;border:0;font-size:22px;cursor:pointer;color:var(--ink-soft);padding:2px 6px}",
  ".vw-det .vw-det-top{display:flex;gap:14px}",
  ".vw-det .vw-det-top img{width:118px;aspect-ratio:5/7;object-fit:cover;border-radius:3px;box-shadow:0 8px 18px rgba(43,26,8,.4)}",
  ".vw-det .vw-det-spine{width:118px;aspect-ratio:5/7;border-radius:3px;box-shadow:0 8px 18px rgba(43,26,8,.4);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:30px;flex:0 0 auto}",
  ".vw-det h3{font-size:19px;line-height:1.3}",
  ".vw-det .vw-det-sub{font-size:14px;margin-top:4px;line-height:1.5}",
  ".vw-det .vw-det-meta{font-size:12.5px;color:var(--ink-soft);line-height:1.9;margin-top:6px}",
  ".vw-det .vw-det-sec{margin-top:16px}",
  ".vw-det .vw-det-sec h4{font-size:12px;letter-spacing:.16em;color:var(--ink-soft);margin-bottom:6px}",
  ".vw-det ol.vw-chaps{font-size:13px;line-height:1.8;padding-left:22px}",
  ".vw-det .vw-arc{display:inline-block;background:#efe6d0;border:1px solid #d8c9a3;border-radius:999px;padding:3px 11px;font-size:12.5px;font-weight:700}",
  ".vw-det .vw-model{display:flex;align-items:center;gap:10px;background:#efe6d0;border:1px solid #d8c9a3;border-radius:12px;padding:6px 12px 6px 6px;font-size:14px;font-weight:700;cursor:pointer;color:inherit}",
  ".vw-det .vw-model img{width:42px;height:67px;object-fit:cover;border-radius:6px;display:block}",
  ".vw-det p.vw-sum{font-size:13.5px;line-height:1.85}"
].join("\n");
var styleEl = document.createElement("style");
styleEl.textContent = CSS;
document.head.appendChild(styleEl);

var cur = null;
var myStack = [];
var navFlag = false;
var openDet = null; // {type:'vol', n} | {type:'book', k}
var detScroll = null; // 巻・書籍詳細を開く直前のモーダルのスクロール位置（戻るで復元）

function sameAuthor(w){
  var out = [];
  if (!w) return out;
  var auJa = (w.auJa || "").trim(), au = (w.au || "").trim().toLowerCase();
  if (!auJa && !au) return out;
  WORKS.forEach(function(x){
    if (x.i === w.i) return;
    var xJa = (x.auJa || "").trim(), xAu = (x.au || "").trim().toLowerCase();
    if ((auJa && xJa === auJa) || (au && xAu === au)) out.push(x);
  });
  out.sort(function(a, b){ return (b.users || 0) - (a.users || 0); });
  return out.slice(0, 12);
}
function buildWall(i){
  var rec = V[String(i)];
  if (!rec) return "";
  var w = byIdx.get(i);
  var html = "";
  if (rec.vols && rec.vols.length) {
    // 見出しの総数は壁の実データと一致させる。データ側の総数が古い場合は取得済みの実巻数を正とする。
    var effTotal = Math.max(rec.total || 0, rec.vols.length);
    html += '<div class="vw-sec"><h4 class="vw-h">' + esc(t("wall")) + '</h4>' +
      '<div class="vw-count">' + esc(countLabel(rec.vols.length, effTotal)) + '</div><div class="vw-grid">';
    rec.vols.forEach(function(v){
      html += '<button type="button" class="vw-tile" data-vw-vol="' + v.n + '">';
      if (v.cov) html += '<img class="vw-cov" loading="lazy" alt="" src="https://christopher-studio-assets.pages.dev/comics/img/vol/' + i + '-v' + v.n + '.jpg">';
      else html += '<span class="vw-spine" style="background:' + esc((w && w.c) || "#7a6a52") + '">' + v.n + '</span>';
      html += '<span class="vw-cap">' + esc(volLabel(v.n)) + '</span>';
      if (v.d) html += '<span class="vw-sub">' + esc(fmtDate(v.d)) + '</span>';
      html += '</button>';
    });
    html += '</div></div>';
  }
  var relIds = [];
  var seen = {};
  (rec.rel || []).forEach(function(x){ if (byIdx.has(x) && !seen[x]) { seen[x] = 1; relIds.push(x); } });
  sameAuthor(w).forEach(function(x){ if (!seen[x.i]) { seen[x.i] = 1; relIds.push(x.i); } });
  relIds = relIds.slice(0, 18);
  if (relIds.length) {
    html += '<div class="vw-sec"><h4 class="vw-h">' + esc(t("related")) + '</h4><div class="vw-row">';
    relIds.forEach(function(x){
      var xw = byIdx.get(x);
      html += '<button type="button" class="vw-tile" data-vw-nav="' + x + '">';
      if (xw.img) html += '<img class="vw-cov" loading="lazy" alt="" src="' + esc(xw.img) + '">';
      else html += '<span class="vw-spine" style="background:' + esc(xw.c || "#7a6a52") + ';font-size:12px;padding:4px">' + esc(titleOf(xw)) + '</span>';
      html += '<span class="vw-cap">' + esc(titleOf(xw)) + '</span></button>';
    });
    html += '</div></div>';
  }
  if (rec.books && rec.books.length) {
    html += '<div class="vw-sec"><h4 class="vw-h">' + esc(t("books")) + '</h4><div class="vw-row">';
    rec.books.forEach(function(b, k){
      html += '<button type="button" class="vw-tile wide" data-vw-book="' + k + '">';
      if (b.cov) html += '<img class="vw-cov" loading="lazy" alt="" src="https://christopher-studio-assets.pages.dev/comics/img/vol/' + i + '-b' + k + '.jpg">';
      else html += '<span class="vw-spine" style="background:#5c5344;font-size:11px;padding:6px;line-height:1.4">' + esc(b.t) + '</span>';
      html += '<span class="vw-cap"><span class="vw-kind">' + esc(t(b.k || "other")) + '</span><br>' + esc(b.t) + '</span></button>';
    });
    html += '</div></div>';
  }
  return html;
}
function ensureBackBtn(modal){
  var row = modal.querySelector(".close-row");
  if (!row || row.querySelector(".vw-back")) return;
  var btn = document.createElement("button");
  btn.className = "vw-back"; btn.type = "button";
  btn.addEventListener("click", function(){
    if (!myStack.length) return;
    var prev = myStack.pop();
    navFlag = true;
    if (window.__COMICS_OPEN__) window.__COMICS_OPEN__(prev);
  });
  row.insertBefore(btn, row.firstChild);
}
function syncBack(modal){
  var row = modal.querySelector(".close-row");
  if (!row) return;
  var btn = row.querySelector(".vw-back");
  if (btn) btn.textContent = "← " + t("back");
  row.classList.toggle("vw-hasback", myStack.length > 0);
}
function closeDet(modal){
  var d = modal.querySelector(".vw-det");
  if (d) d.remove();
  openDet = null;
}
function openVolDet(modal, i, n){
  var rec = V[String(i)];
  if (!rec || !rec.vols) return;
  var v = null;
  rec.vols.forEach(function(x){ if (x.n === n) v = x; });
  if (!v) return;
  var w = byIdx.get(i);
  var fresh = !openDet;
  closeDet(modal);
  openDet = { type: "vol", n: n };
  if (fresh) detScroll = modal.scrollTop;
  var el = document.createElement("div");
  el.className = "vw-det";
  var h = '<div class="vw-det-head"><button type="button" class="vw-det-back">← ' + esc(t("back")) + '</button>' +
    '<button type="button" class="vw-det-x" aria-label="Close">×</button></div><div class="vw-det-top">';
  if (v.cov) h += '<img alt="" src="https://christopher-studio-assets.pages.dev/comics/img/vol/' + i + '-v' + v.n + '.jpg">';
  else h += '<span class="vw-det-spine" style="background:' + esc((w && w.c) || "#7a6a52") + '">' + v.n + '</span>';
  h += '<div><h3>' + esc(titleOf(w)) + ' ' + esc(volLabel(v.n)) + '</h3>';
  if (v.sub) h += '<div class="vw-det-sub">「' + esc(v.sub) + '」</div>';
  h += '<div class="vw-det-meta">';
  if (v.d) h += esc(t("release")) + ': ' + esc(fmtDate(v.d)) + '<br>';
  if (v.isbn) h += 'ISBN: ' + esc(v.isbn);
  h += '</div></div></div>';
  if (v.arc || (lang() === "en" && v.sum)) {
    h += '<div class="vw-det-sec"><h4>' + esc(t("highlight")) + '</h4>';
    if (v.arc) h += '<span class="vw-arc">' + esc(v.arc) + '</span>';
    if (lang() === "en" && v.sum) h += '<p class="vw-sum">' + esc(v.sum) + '</p>';
    h += '</div>';
  }
  if (v.mod) {
    var mw = byIdx.get(v.mod.i);
    if (mw) {
      h += '<div class="vw-det-sec"><h4>' + esc(t("model")) + '</h4>';
      h += '<button type="button" class="vw-model" data-mi="' + v.mod.i + '">';
      var mrec = V[String(v.mod.i)], mvol = null;
      if (v.mod.n && mrec && mrec.vols) mrec.vols.forEach(function(x){ if (x.n === v.mod.n) mvol = x; });
      if (mvol && mvol.cov) h += '<img alt="" src="https://christopher-studio-assets.pages.dev/comics/img/vol/' + v.mod.i + '-v' + v.mod.n + '.jpg">';
      h += '<span>' + esc(titleOf(mw)) + (v.mod.n ? ' ' + esc(volLabel(v.mod.n)) : '') + '</span></button>';
      if (v.mod.mag) h += '<div class="vw-det-meta">' + esc(t("magNote")) + '</div>';
      h += '</div>';
    }
  }
  var titles = (lang() === "ja" && v.ctJa && v.ctJa.length) ? v.ctJa : (v.ct || []);
  if (v.ch || titles.length) {
    h += '<div class="vw-det-sec"><h4>' + esc(t("chapters")) + '</h4>';
    if (v.ch) h += '<div class="vw-det-meta" style="margin-top:0">' + esc(chRange(v.ch[0], v.ch[1])) + '</div>';
    if (titles.length) {
      h += '<ol class="vw-chaps"' + (v.ch ? ' start="' + v.ch[0] + '"' : '') + '>';
      titles.forEach(function(x){ h += '<li>' + esc(x) + '</li>'; });
      h += '</ol>';
    }
    h += '</div>';
  }
  el.innerHTML = h;
  el.querySelector(".vw-det-back").addEventListener("click", function(){ closeDet(modal); restoreDetScroll(modal); });
  var mb = el.querySelector(".vw-model");
  if (mb) mb.addEventListener("click", function(){
    var mi = parseInt(mb.getAttribute("data-mi"), 10);
    myStack.push(i); navFlag = true; window.__COMICS_OPEN__(mi);
  });
  el.querySelector(".vw-det-x").addEventListener("click", function(){
    var c = document.getElementById("modalClose");
    if (c) c.click();
  });
  modal.appendChild(el);
  el.scrollTop = 0;
  modal.scrollTop = 0;
}
function openBookDet(modal, i, k){
  var rec = V[String(i)];
  if (!rec || !rec.books || !rec.books[k]) return;
  var b = rec.books[k];
  var fresh = !openDet;
  closeDet(modal);
  openDet = { type: "book", k: k };
  if (fresh) detScroll = modal.scrollTop;
  var el = document.createElement("div");
  el.className = "vw-det";
  var h = '<div class="vw-det-head"><button type="button" class="vw-det-back">← ' + esc(t("back")) + '</button>' +
    '<button type="button" class="vw-det-x" aria-label="Close">×</button></div><div class="vw-det-top">';
  if (b.cov) h += '<img alt="" src="https://christopher-studio-assets.pages.dev/comics/img/vol/' + i + '-b' + k + '.jpg">';
  else h += '<span class="vw-det-spine" style="background:#5c5344;font-size:13px;padding:8px;line-height:1.4">' + esc(b.t) + '</span>';
  h += '<div><h3>' + esc(b.t) + '</h3><div class="vw-det-meta"><span class="vw-kind">' + esc(t(b.k || "other")) + '</span><br>';
  if (b.d) h += esc(t("release")) + ': ' + esc(fmtDate(b.d)) + '<br>';
  if (b.isbn) h += 'ISBN: ' + esc(b.isbn);
  h += '</div></div></div>';
  el.innerHTML = h;
  el.querySelector(".vw-det-back").addEventListener("click", function(){ closeDet(modal); restoreDetScroll(modal); });
  el.querySelector(".vw-det-x").addEventListener("click", function(){
    var c = document.getElementById("modalClose");
    if (c) c.click();
  });
  modal.appendChild(el);
  el.scrollTop = 0;
  modal.scrollTop = 0;
}
function restoreDetScroll(modal){
  if (detScroll != null) { modal.scrollTop = detScroll; detScroll = null; }
}
function render(i){
  cur = i;
  var modal = document.querySelector(".modal");
  if (!modal) return;
  ensureBackBtn(modal);
  closeDet(modal);
  var old = modal.querySelector("#volWall");
  if (old) old.remove();
  var html = buildWall(i);
  if (html) {
    var box = document.createElement("div");
    box.id = "volWall";
    box.innerHTML = html;
    var anchor = modal.querySelector("#ceExtra") || modal.querySelector(".studio-rpt-wrap");
    if (anchor) modal.insertBefore(box, anchor); else modal.appendChild(box);
    box.querySelectorAll("[data-vw-vol]").forEach(function(el){
      el.addEventListener("click", function(){ openVolDet(modal, i, +el.dataset.vwVol); });
    });
    box.querySelectorAll("[data-vw-book]").forEach(function(el){
      el.addEventListener("click", function(){ openBookDet(modal, i, +el.dataset.vwBook); });
    });
    box.querySelectorAll("[data-vw-nav]").forEach(function(el){
      el.addEventListener("click", function(){
        myStack.push(i);
        navFlag = true;
        if (window.__COMICS_OPEN__) window.__COMICS_OPEN__(+el.dataset.vwNav);
      });
    });
    if (openDet) {
      if (openDet.type === "vol") openVolDet(modal, i, openDet.n);
      else openBookDet(modal, i, openDet.k);
    }
  }
  syncBack(modal);
}
/* 壁の表紙そのもののタップは、全画面ビューアで大きく見る（共通部品 LayerPosterView、
 * 他室の詳細画像と同じ作法）。キャプション側のタップは従来どおり巻・書籍の詳細を開く。
 * ビューア部品が読めていない場合は何もせず、従来の詳細遷移にフォールバックする。 */
document.addEventListener("click", function(e){
  if (!window.LayerPosterView || !e.target || !e.target.closest) return;
  var im = e.target.closest(".vw-tile img.vw-cov");
  if (!im || !im.closest("[data-vw-vol],[data-vw-book]")) return;
  e.preventDefault();
  e.stopPropagation();
  window.LayerPosterView.open(im);
}, true);
document.addEventListener("comics:open", function(ev){
  var i = ev.detail.i;
  vEnsure().then(function(){
    if (!navFlag) myStack = [];
    navFlag = false;
    openDet = null;
    render(i);
  });
});
new MutationObserver(function(){
  var bg = document.getElementById("modalBg");
  if (bg && bg.classList.contains("show") && cur != null && window.COMICS_VOLUMES) render(cur);
}).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
