/* COMICS 表紙の間 — app logic.
   Data: window.COMICS = { works:[...], featured:[{i,pop:{lang}}], ui:{lang:{...}},
   shelves:{ key:{name:{lang}, sub:{lang}} }, shelfOrder:[...] } from data.js.
   Language follows the shared STUDIO choice (localStorage "studio-lang",
   driven by the LANG-SNIPPET through window.__STUDIO_APPLY_LANG__). */
(function(){
"use strict";
const D = window.COMICS;
const LANGS = ["ja","en","ko","es","fr","zh","zht","pt","de","it"];
let LANG = localStorage.getItem("studio-lang") || "ja";
if(!LANGS.includes(LANG)) LANG = "ja";
const W = D.works;
const byIdx = new Map(W.map(w=>[w.i,w]));
const $ = id => document.getElementById(id);
const ui = () => D.ui[LANG] || D.ui.en;
const T = w => (w.t && (w.t[LANG] || w.t.en)) || "";
const Tja = w => (w.t && w.t.ja) || T(w);
const syn = w => (w.syn && (w.syn[LANG] || w.syn.en)) || "";
const view = w => (w.view && (w.view[LANG] || w.view.en)) || "";
const vtech = w => (w.vtech && (w.vtech[LANG] || w.vtech.en)) || "";
const vind = w => (w.vind && (w.vind[LANG] || w.vind.en)) || "";
const vcult = w => (w.vcult && (w.vcult[LANG] || w.vcult.en)) || "";
const author = w => (LANG==="ja" && w.auJa) ? w.auJa : (w.au || "");
function salesText(w){
  if(!w.sales) return ui().leadingWork;
  const v = w.sales >= 100 ? Math.round(w.sales) : (Math.round(w.sales*10)/10);
  return ui().sales.replace("{x}", v);
}
function metaLine(w){
  const parts = [author(w), w.yrs];
  if(w.vols) parts.push(ui().vols.replace("{n}", w.vols));
  if(w.ser) parts.push(w.ser);
  return parts.filter(Boolean).join(" / ");
}
function catsLine(w){ return (w.cats||[]).join(" · "); }

/* ---------- poster wall mode (first view — FILM poster-wall grammar) ---------- */
function matchesQuery(w, q){
  const names = Object.values(w.t||{}).join(" ").toLowerCase();
  return names.includes(q) || (w.au||"").toLowerCase().includes(q) || (w.auJa||"").includes(query.trim());
}
function tileHTML(w, idx){
  const pri = (idx != null && idx < 12) ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  return `<button class="wtile" data-i="${w.i}" aria-label="${T(w)}"><img src="${w.img}" alt="${T(w)}" ${pri} decoding="async"></button>`;
}
/* ---------- poster sort (shared PosterSort, display-side only) ---------- */
let wallSort = null;
const startYear = w => { const m = /^(\d{4})/.exec(w.yrs || ""); return m ? +m[1] : null; };
function initWallSort(){
  if(wallSort || !window.PosterSort) return;
  wallSort = PosterSort.mount({
    room: "comics",
    lang: () => LANG,
    options: [
      { id: "default" },
      { id: "year-desc", key: startYear, type: "num", dir: -1 },
      { id: "year-asc", key: startYear, type: "num", dir: 1 },
      { id: "title", key: w => T(w), type: "str" },
      { id: "sales", key: w => (w.sales == null ? null : w.sales), type: "num", dir: -1 }
    ],
    onChange: () => renderWall()
  });
  document.querySelector(".modebar").appendChild(wallSort.el);
  renderWall();
}
if(window.PosterSort) initWallSort();
else document.addEventListener("DOMContentLoaded", initWallSort);

function renderWall(){
  const q = query.trim().toLowerCase();
  const base = q ? W.filter(w=>matchesQuery(w, q)) : W;
  const list = wallSort ? wallSort.sort(base) : base;
  $("wall").innerHTML = list.map(tileHTML).join("");
  $("wallNo").style.display = list.length ? "none" : "block";
  $("wallNo").textContent = ui().noResults;
  $("wall").querySelectorAll(".wtile").forEach(el=>el.addEventListener("click",()=>openModal(byIdx.get(+el.dataset.i))));
}

/* ---------- shelf mode ---------- */
let selected = W[0];
let query = "";
function bookHTML(w){
  return `<button class="book ${selected===w?'sel':''}" data-i="${w.i}" aria-label="${T(w)}">
    <img src="${w.img}" alt="${T(w)}" loading="lazy" decoding="async">
    <span class="cap">${LANG==="ja"?Tja(w):T(w)}<small>${author(w)}</small></span>
  </button>`;
}
function renderFeatured(){
  const day = Math.floor(Date.now()/86400000);
  const F = D.featured;
  const picks = [];
  for(let k=0;k<4;k++) picks.push(F[(day*4+k)%F.length]);
  $("featRow").innerHTML = picks.map(f=>{
    const w = byIdx.get(f.i);
    return `<button class="feat" data-i="${w.i}"><img src="${w.img}" alt="${T(w)}" loading="eager" decoding="async">
      <span class="pop" style="display:block"><b>${ui().pick}</b> — ${f.pop[LANG]||f.pop.en}<br>${T(w)}</span></button>`;
  }).join("");
  $("featRow").querySelectorAll(".feat").forEach(el=>el.addEventListener("click",()=>{ const w = byIdx.get(+el.dataset.i); select(w, true); openModal(w); }));
}
function renderShelves(){
  const t = ui();
  const q = query.trim().toLowerCase();
  if(q){
    const hits = W.filter(w=>matchesQuery(w, q));
    $("featuredBox").style.display = "none";
    $("stage").style.display = "none";
    $("noResults").style.display = hits.length ? "none" : "block";
    $("noResults").textContent = t.noResults;
    $("shelves").innerHTML = hits.length ? `<div class="shelf-block">
      <div class="shelf-head"><h2>${t.searchResults}</h2><span class="cnt">${hits.length}</span></div>
      <div class="shelfbox"><div class="books">${hits.map(bookHTML).join("")}</div><div class="shelf-board"></div></div></div>` : "";
  } else {
    $("featuredBox").style.display = "";
    $("stage").style.display = "";
    $("noResults").style.display = "none";
    $("shelves").innerHTML = D.shelfOrder.map(key=>{
      const items = W.filter(w=>w.sh===key);
      if(!items.length) return "";
      const sh = D.shelves[key];
      return `<div class="shelf-block">
        <div class="shelf-head"><h2>${sh.name[LANG]||sh.name.en}</h2><span>${sh.sub[LANG]||sh.sub.en}</span><span class="cnt">${items.length}</span></div>
        <div class="shelfbox"><div class="books">${items.map(bookHTML).join("")}</div><div class="shelf-board"></div></div></div>`;
    }).join("");
    renderFeatured();
  }
  document.querySelectorAll(".book").forEach(el=>el.addEventListener("click",()=>{ const w = byIdx.get(+el.dataset.i); select(w, true); openModal(w); }));
  renderStage(false);
}
function renderStage(flip){
  const w = selected; if(!w) return;
  const st = $("stage");
  st.classList.remove("flip"); if(flip){ void st.offsetWidth; st.classList.add("flip"); }
  $("stageImg").src = w.img; $("stageImg").alt = T(w);
  $("stageTitle").textContent = T(w);
  $("stageMeta").textContent = metaLine(w) + (catsLine(w) ? " / " + catsLine(w) : "");
  $("stageSyn").textContent = syn(w);
  if (!w.__det) ensureDetail(w.i);
  $("stageFig").textContent = salesText(w);
  document.querySelectorAll(".book").forEach(s=>s.classList.toggle("sel", +s.dataset.i===w.i));
}
function select(w, flip){ selected = w; renderStage(flip); }

/* ---------- dig mode (longbox) — continuous swipe ----------
   The box is driven by one continuous position, posF (float over SEQ).
   Dragging moves posF with the finger 1:1 (card travel per index =
   DIGSTEP px, the same pitch the fan of cards is drawn with); releasing
   with velocity runs momentum with friction, then snaps to the nearest
   card. Prev/next buttons, divider jumps, shuffle and the wheel are
   auxiliary drivers of the same posF — never the primary interaction. */
const SEQ = [];
D.shelfOrder.forEach(key=>{
  const items = W.filter(w=>w.sh===key);
  if(items.length){ SEQ.push({divider:key}); items.forEach(w=>SEQ.push({i:w.i})); }
});
let pos = 1;      // nearest index — what the side panel describes
let posF = 1;     // continuous position while dragging / animating
const DIGSTEP = 36;
const REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function workAt(p){ return SEQ[p] && SEQ[p].i!==undefined ? byIdx.get(SEQ[p].i) : null; }
function nextWorkPos(p, dir){
  let q = p + dir;
  while(q>=0 && q<SEQ.length && SEQ[q].i===undefined) q += dir;
  return (q>=0 && q<SEQ.length) ? q : -1;
}
function clampPos(x){ return Math.max(0, Math.min(SEQ.length-1, x)); }
function rubberPos(x){
  const m = SEQ.length-1;
  if(x<0) return x*0.35;
  if(x>m) return m + (x-m)*0.35;
  return x;
}
let digAnim = null, digTarget = null;
function stopDigAnim(){ if(digAnim){ cancelAnimationFrame(digAnim); digAnim = null; } digTarget = null; }
function tweenPos(target, dur){
  stopDigAnim();
  target = clampPos(target);
  digTarget = target;
  if(REDUCED || !dur){ posF = target; digTarget = null; renderDig(); return; }
  const from = posF, t0 = performance.now();
  const tick = now=>{
    const k = Math.min(1, (now-t0)/dur);
    posF = from + (target-from)*(1-Math.pow(1-k,3));
    renderDig();
    if(k<1) digAnim = requestAnimationFrame(tick);
    else { digAnim = null; digTarget = null; }
  };
  digAnim = requestAnimationFrame(tick);
}
function goTo(p){ if(Math.abs(p-posF)>14){ stopDigAnim(); posF = clampPos(p); renderDig(); } else tweenPos(p, 380); }
function step(dir){ tweenPos((digTarget!==null ? digTarget : Math.round(posF))+dir, 300); }
function stackItemHTML(idx){
  const item = SEQ[idx];
  if(item.divider){
    const sh = D.shelves[item.divider];
    return `<div class="divider-card" data-di="${idx}"><span class="tag">${sh.name[LANG]||sh.name.en}</span><p>${sh.sub[LANG]||sh.sub.en}</p></div>`;
  }
  const w = byIdx.get(item.i);
  return `<div class="card3d" data-di="${idx}"><img src="${w.img}" alt="${T(w)}" decoding="async"></div>`;
}
let winLo = -1, winHi = -1;
function renderDig(){
  const c = Math.round(posF);
  const lo = Math.max(0, c-2), hi = Math.min(SEQ.length-1, c+2);
  if(lo!==winLo || hi!==winHi){
    winLo = lo; winHi = hi;
    let h = "";
    for(let i=lo;i<=hi;i++) h += stackItemHTML(i);
    $("stack").innerHTML = h;
  }
  layoutDig();
  syncSide();
}
function layoutDig(){
  const kids = $("stack").children;
  for(const el of kids){
    const d = (+el.dataset.di) - posF;
    const ad = Math.min(Math.abs(d), 2);
    el.style.transform = `translateX(calc(-50% + ${(d*DIGSTEP).toFixed(1)}px)) translateY(${(ad*7).toFixed(1)}px) rotate(${(-0.6 + d*3).toFixed(2)}deg) scale(${(1-ad*0.03).toFixed(3)})`;
    el.style.filter = `brightness(${(1-ad*0.11).toFixed(2)})`;
    el.style.zIndex = String(30 - Math.round(ad*4) - (d<0?1:0));
    el.style.opacity = Math.abs(d)>2.4 ? "0" : "1";
    el.style.pointerEvents = "none";
  }
}
let sideIdx = -1;
function syncSide(){
  const idx = Math.round(posF);
  if(idx===sideIdx) return;
  sideIdx = idx;
  pos = idx;
  const t = ui();
  const item = SEQ[pos];
  if(item && item.divider){
    const sh = D.shelves[item.divider];
    $("sTitle").textContent = sh.name[LANG]||sh.name.en;
    $("sMeta").textContent = "";
    $("sSyn").textContent = sh.sub[LANG]||sh.sub.en;
    $("sFig").style.display = "none";
    $("sOpen").style.display = "none";
  } else {
    const w = workAt(pos);
    if(!w) return;
    $("sTitle").textContent = T(w);
    $("sMeta").textContent = metaLine(w) + (catsLine(w) ? " / " + catsLine(w) : "");
    $("sSyn").textContent = syn(w);
    if (w && !w.__det) ensureDetail(w.i);
    $("sFig").style.display = "";
    $("sFig").textContent = salesText(w);
    $("sOpen").style.display = "";
    $("sOpen").onclick = ()=>openModal(w);
  }
  const n = SEQ.slice(0,pos+1).filter(s=>s.i!==undefined).length;
  $("counter").textContent = `${n} / ${W.length}`;
  $("dividerBtns").innerHTML = D.shelfOrder.map(key=>{
    const firstPos = SEQ.findIndex(s=>s.i!==undefined && byIdx.get(s.i).sh===key);
    if(firstPos<0) return "";
    const sh = D.shelves[key];
    return `<button data-pos="${firstPos}" class="${pos>=firstPos?'on':''}">${sh.name[LANG]||sh.name.en} <small>— ${sh.sub[LANG]||sh.sub.en}</small></button>`;
  }).join("");
  document.querySelectorAll("#dividerBtns button").forEach(b=>b.addEventListener("click",()=>goTo(+b.dataset.pos)));
}

/* ---------- modal ---------- */
let modalWork = null;
function openModal(w){
  modalWork = w;
  const t = ui();
  $("mImg").src = w.img; $("mImg").alt = T(w);
  $("mTitle").textContent = T(w);
  $("mAlt").textContent = (LANG!=="ja" && w.t.ja && w.t.ja!==T(w)) ? w.t.ja : ((w.t.en && w.t.en!==T(w)) ? w.t.en : "");
  $("mMeta").textContent = metaLine(w) + (catsLine(w) ? " / " + catsLine(w) : "");
  $("mFigs").innerHTML =
    (w.sales? `<span>${t.sales.replace("{x}", w.sales>=100?Math.round(w.sales):Math.round(w.sales*10)/10)}</span>`:"") +
    (w.rating? `<span>${t.ratingLabel} ${Math.round(w.rating*10)/10}</span>`:"") +
    (w.users? `<span>${t.usersLabel} ${w.users.toLocaleString("en-US")}</span>`:"");
  $("mSyn").textContent = syn(w);
  const has3 = !!w.vtech;
  $("vpTech").style.display = has3 ? "" : "none";
  $("vpInd").style.display = has3 ? "" : "none";
  $("vpCult").style.display = has3 ? "" : "none";
  if(has3){
    $("mViewTech").textContent = vtech(w);
    $("mViewInd").textContent = vind(w);
    $("mViewCult").textContent = vcult(w);
    $("mView").style.display = "none";
  } else {
    $("mView").style.display = "";
    $("mView").textContent = view(w);
  }
  const g = w.gloss && D.gloss[w.gloss] ? (D.gloss[w.gloss][LANG]||D.gloss[w.gloss].en) : "";
  $("mGloss").textContent = g; $("mGloss").style.display = g ? "" : "none";
  const rp = $("mReport");
  if(rp) rp.innerHTML = window.__STUDIO_REPORT_BTN__ ? window.__STUDIO_REPORT_BTN__("comics", String(w.i), w.t.en || w.t.ja) : "";
  $("modalBg").classList.add("show");
  window.__COMICS_CUR__ = w.i;
  document.dispatchEvent(new CustomEvent("comics:open", { detail: { i: w.i } }));
  if (!w.__det) ensureDetail(w.i);
}
function closeModal(){ $("modalBg").classList.remove("show"); }
window.__COMICS_OPEN__ = function(i){ const w = byIdx.get(i); if(w) openModal(w); };

/* ---------- static text + render all ---------- */
function applyStatic(){
  const t = ui();
  document.documentElement.lang = LANG==="zht" ? "zh-Hant" : LANG;
  $("roomName").textContent = t.roomName;
  $("roomSig").textContent = t.sig;
  $("roomCounts").textContent = t.counts.replace("{n}", W.length);
  $("tabWall").textContent = t.tabWall || t.tabShelf;
  $("tabShelf").textContent = t.tabShelf;
  $("tabDig").textContent = t.tabDig;
  $("search").placeholder = t.searchPh;
  $("featTitle").textContent = t.featTitle;
  $("featSub").textContent = t.featSub;
  $("stageOpen").textContent = t.openDetail;
  $("sOpen").textContent = t.openDetail;
  $("boxLabel").textContent = t.boxLabel;
  $("prevBtn").textContent = t.prev;
  $("nextBtn").textContent = t.next;
  $("shuffleBtn").textContent = t.shuffle;
  $("digHint").textContent = t.hint;
  $("divH").textContent = t.divH;
  $("synH").textContent = t.synH;
  $("viewH").textContent = t.viewH;
  $("viewTechH").textContent = t.viewTechH || D.ui.en.viewTechH || "";
  $("viewIndH").textContent = t.viewIndH || D.ui.en.viewIndH || "";
  $("viewCultH").textContent = t.viewCultH || D.ui.en.viewCultH || "";
  $("footNote").textContent = t.foot;
}
function renderAll(){ applyStatic(); renderWall(); renderShelves(); sideIdx = -1; winLo = -1; renderDig(); }
function setLang(l){
  if(!LANGS.includes(l)) return;
  LANG = l;
  if(wallSort) wallSort.refresh();
  renderAll();
}
window.__STUDIO_APPLY_LANG__ = setLang;

/* ---------- events ---------- */
function setMode(m){
  document.body.classList.remove("wall","shelf","dig");
  document.body.classList.add(m);
  $("tabWall").classList.toggle("on", m==="wall");
  $("tabShelf").classList.toggle("on", m==="shelf");
  $("tabDig").classList.toggle("on", m==="dig");
  if(m==="dig") renderDig();
}
$("tabWall").addEventListener("click", ()=>setMode("wall"));
$("tabShelf").addEventListener("click", ()=>setMode("shelf"));
$("tabDig").addEventListener("click", ()=>setMode("dig"));
$("search").addEventListener("input", e=>{ query = e.target.value; renderWall(); renderShelves(); });
$("stageOpen").addEventListener("click", ()=>{ if(selected) openModal(selected); });
$("prevBtn").addEventListener("click", ()=>step(-1));
$("nextBtn").addEventListener("click", ()=>step(1));
$("shuffleBtn").addEventListener("click", ()=>{
  const positions = SEQ.map((s,i)=>s.i!==undefined?i:-1).filter(i=>i>=0);
  goTo(positions[Math.floor(Math.random()*positions.length)]);
});
/* dig: primary interaction is a continuous drag / flick on the box.
   The front card follows the finger 1:1; on release, momentum carries
   the dig forward with friction and settles on the nearest card.
   A short, nearly still press is a tap and opens the front work. */
const stackEl = $("stack");
let drag = null;
stackEl.addEventListener("pointerdown", e=>{
  stopDigAnim();
  drag = { x0: e.clientX, p0: posF, t0: performance.now(), lastX: e.clientX, lastT: performance.now(), vx: 0, moved: 0 };
  try{ stackEl.setPointerCapture(e.pointerId); }catch(err){}
  stackEl.classList.add("drag");
});
stackEl.addEventListener("pointermove", e=>{
  if(!drag) return;
  const dx = e.clientX - drag.x0;
  drag.moved = Math.max(drag.moved, Math.abs(dx));
  const now = performance.now(), dt = now - drag.lastT;
  if(dt>0){ drag.vx = 0.65*drag.vx + 0.35*((e.clientX - drag.lastX)/dt); drag.lastX = e.clientX; drag.lastT = now; }
  posF = rubberPos(drag.p0 - dx/DIGSTEP);
  renderDig();
});
function endDrag(){
  if(!drag) return;
  const wasTap = drag.moved < 8 && (performance.now()-drag.t0) < 400;
  const v = -drag.vx/DIGSTEP;   // cards per ms, + = digging forward
  drag = null;
  stackEl.classList.remove("drag");
  if(wasTap){
    const w = workAt(Math.round(posF));
    if(w) openModal(w);
    return;
  }
  if(REDUCED || Math.abs(v) < 0.0004){ tweenPos(Math.round(posF), 180); return; }
  stopDigAnim();
  let vel = v, last = performance.now();
  const tick = now=>{
    const dt = Math.min(50, now-last); last = now;
    posF += vel*dt;
    vel *= Math.exp(-dt/220);
    if(posF<=0 || posF>=SEQ.length-1){
      posF = clampPos(posF); renderDig(); digAnim = null;
      tweenPos(Math.round(posF), 120);
      return;
    }
    renderDig();
    if(Math.abs(vel) > 0.00035) digAnim = requestAnimationFrame(tick);
    else { digAnim = null; tweenPos(Math.round(posF), 180); }
  };
  digAnim = requestAnimationFrame(tick);
}
stackEl.addEventListener("pointerup", endDrag);
stackEl.addEventListener("pointercancel", endDrag);
let wheelTarget = null, wheelTimer = null;
stackEl.addEventListener("wheel", e=>{
  e.preventDefault();
  const base = wheelTarget===null ? Math.round(posF) : wheelTarget;
  wheelTarget = clampPos(base + (e.deltaY>0 ? 1 : -1));
  tweenPos(wheelTarget, 180);
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(()=>{ wheelTarget = null; }, 260);
}, {passive:false});
$("modalClose").addEventListener("click", closeModal);
$("modalBg").addEventListener("click", e=>{ if(e.target.id==="modalBg") closeModal(); });
document.addEventListener("keydown", e=>{ if(e.key==="Escape") closeModal(); });

/* ---------- perf split: detail data (syn/viewpoints) on demand (2026-12-25) ---------- */
const DETAIL_PER = 160, DETAIL_CHUNKS = 5;
const _detPos = new Map(W.map((w, p) => [w.i, p]));
const _detLoading = {};
function _loadScript(src) {
  return new Promise(res => {
    const s = document.createElement("script");
    s.src = src; s.onload = s.onerror = () => res();
    document.head.appendChild(s);
  });
}
function _detMerge(ci) {
  const D = window.COMICS_DETAIL || {};
  W.forEach((w, p) => {
    if (Math.floor(p / DETAIL_PER) !== ci) return;
    const d = D[w.i];
    if (d) Object.assign(w, d);
    w.__det = 1;
  });
}
function _detRefresh() {
  if (selected) renderStage(false);
  sideIdx = -1; syncSide();
  if (modalWork && $("modalBg").classList.contains("show")) openModal(modalWork);
}
function ensureDetail(i) {
  const ci = Math.floor((_detPos.get(i) || 0) / DETAIL_PER);
  if (W[_detPos.get(i)] && W[_detPos.get(i)].__det) return;
  if (_detLoading[ci]) return;
  _detLoading[ci] = _loadScript("data-detail-" + (ci + 1) + ".js").then(() => { _detMerge(ci); _detRefresh(); });
}
window.addEventListener("load", () => {
  let ci = 0;
  const warm = () => {
    if (ci >= DETAIL_CHUNKS) return;
    const c = ci++;
    if (_detLoading[c]) { warm(); return; }
    _detLoading[c] = _loadScript("data-detail-" + (c + 1) + ".js").then(() => { _detMerge(c); _detRefresh(); warm(); });
  };
  setTimeout(warm, 2500);
});

renderAll();
})();
