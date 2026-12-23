/* ============================================================
   MEDICINE adoption (Lane C, 2026-12-22) — ME-1/ME-2/ME-3
   CountUp / Shift recipes: lane-c shared/recipes/recipes.js
   - ME-1: CountUp ONLY for inventory totals (ingredients / symptoms /
     study cards / supplements). Never dose, usage, age, emergency
     numbers or any other fixed clinical value.
   - ME-2: study cards keep their single existing <details> fold;
     fine-pointer hover opens it and the body rises (CSS). Tap keeps
     the native summary toggle. Quiz / detail buttons are untouched.
   - ME-3: wraps the one real checkbox input (#mineSaveChk45, rendered
     dynamically) in .uv-toggle. id / name / change handler unchanged.
   ============================================================ */
(function(){
'use strict';
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ---------- ME-1 CountUp (shared recipe, verbatim logic) ---------- */
function fmt(n){
  var lang = (document.documentElement.lang || 'ja').replace('_','-');
  try { return new Intl.NumberFormat(lang).format(Math.round(n)); }
  catch(e){ return String(Math.round(n)); }
}
function countUp(el, target, dur){
  if (RM || !('requestAnimationFrame' in window)) { el.textContent = fmt(target); return; }
  dur = dur || 950;
  var t0 = null;
  function step(t){
    if (!t0) t0 = t;
    var p = Math.min(1, (t - t0) / dur);
    var e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(target * e);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function initCountUps(root){
  var els = (root || document).querySelectorAll('[data-cu]');
  if (!('IntersectionObserver' in window)) {
    els.forEach(function(el){ countUp(el, parseFloat(el.getAttribute('data-cu')) || 0); });
    return;
  }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(en){
      if (en.isIntersecting) { countUp(en.target, parseFloat(en.target.getAttribute('data-cu')) || 0); io.unobserve(en.target); }
    });
  }, { threshold: .35 });
  els.forEach(function(el){ io.observe(el); });
}

/* Fill inventory totals from the page's own live data arrays. */
function fillCounts(){
  var ing = 0, sym = 0, supp = 0, cards = 0;
  try { if (typeof ING !== 'undefined') ing += ING.length; } catch(e){}
  try { if (typeof XING !== 'undefined') ing += XING.length; } catch(e){}
  try { if (typeof SYMPTOMS !== 'undefined') sym = SYMPTOMS.length; } catch(e){}
  try { if (window.__SUPP__) supp = window.__SUPP__.length; } catch(e){}
  cards = document.querySelectorAll('#studyList .study-card').length || ing;
  var map = { ing: ing, sym: sym, supp: supp, cards: cards };
  var any = false;
  document.querySelectorAll('[data-ad-count]').forEach(function(el){
    var v = map[el.getAttribute('data-ad-count')];
    if (v > 0) { el.setAttribute('data-cu', String(v)); any = true; }
  });
  return any;
}

/* ---------- ME-1b Stat tiles act as tabs ----------
   Each inventory tile jumps to the place that holds its information,
   riding the page's own tab buttons (a real .click(), so the selected
   tab state stays in sync). Tiles whose information is the list in
   the same view scroll to that list instead. */
function statGoTab(viewId){
  var tab = document.querySelector('.tab[data-view="' + viewId + '"]');
  if (tab) tab.click();
}
function statScroll(el){
  if (!el) return;
  try { el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }
  catch(e){ el.scrollIntoView(); }
}
function statGo(tile){
  var num = tile.querySelector('[data-ad-count]');
  var kind = num ? num.getAttribute('data-ad-count') : '';
  var view = tile.closest ? tile.closest('.view') : null;
  var vid = view ? view.id : '';
  if (kind === 'ing') {
    if (vid === 'view-lib') statScroll(document.getElementById('libList'));
    else statGoTab('view-lib');
  } else if (kind === 'sym') {
    statGoTab('view-check');
  } else if (kind === 'cards') {
    statScroll(document.getElementById('studyList') || document.getElementById('studySearch'));
  } else if (kind === 'supp') {
    statGoTab('view-supp');
  }
}
function initStatTabs(){
  document.querySelectorAll('.ad-stat').forEach(function(tile){
    if (tile.__statWired) return;
    tile.__statWired = true;
    tile.setAttribute('data-goto', '1');
    tile.setAttribute('role', 'button');
    tile.setAttribute('tabindex', '0');
    tile.addEventListener('click', function(){ statGo(tile); });
    tile.addEventListener('keydown', function(ev){
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); statGo(tile); }
    });
  });
}

/* ---------- ME-2 Shift: hover opens the study card's own fold ---------- */
function initShift(){
  var list = document.getElementById('studyList');
  if (!list) return;
  if (FINE) {
    list.addEventListener('pointerover', function(ev){
      var card = ev.target.closest ? ev.target.closest('.study-card.ad-shift') : null;
      if (card && !card.open) card.open = true;
    });
  }
  /* Touch / click: the native <summary> toggle already opens the fold;
     nothing extra is layered on top (no double fold). */
}

/* ---------- ME-3: wrap real checkbox inputs in .uv-toggle ---------- */
function wrapToggle(input){
  if (!input || input.parentElement && input.parentElement.classList.contains('uv-toggle')) return;
  var span = document.createElement('span');
  span.className = 'uv-toggle';
  input.parentElement.insertBefore(span, input);
  span.appendChild(input);
}
function wrapAllToggles(){
  var chk = document.getElementById('mineSaveChk45');
  if (chk) wrapToggle(chk);
}
function initToggles(){
  wrapAllToggles();
  if ('MutationObserver' in window) {
    var mo = new MutationObserver(function(){ wrapAllToggles(); });
    mo.observe(document.body, { childList: true, subtree: true });
  }
}

function init(){
  var ok = fillCounts();
  if (!ok) setTimeout(function(){ fillCounts(); initCountUps(document); }, 600);
  initCountUps(document);
  initStatTabs();
  initShift();
  initToggles();
}
window.MedicineAdoption = { init: init, countUp: countUp, fillCounts: fillCounts, initStatTabs: initStatTabs };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
