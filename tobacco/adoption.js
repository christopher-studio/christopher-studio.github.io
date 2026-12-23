/* ============================================================
   STUDIO 採用レシピ共通 JS（レーンC 共有資産）
   CountUp（実数のみ）/ Shift Card タップ開閉 / Blend / Tilt
   グローバルは window.StudioAdoption のみ。
   ============================================================ */
(function(){
'use strict';
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;

/* --- CountUp: 在庫・総量の「実数」だけを数え上げる。
       用量・価格・スコア等の確定値には使わないこと（作法 X-6）。 --- */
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

/* --- Shift Card (ME-2): タッチではタップで .open を付け外し --- */
function initShift(root){
  (root || document).querySelectorAll('.ad-shift').forEach(function(card){
    card.addEventListener('click', function(ev){
      if (FINE) return;                    /* マウスはホバーで開く */
      if (ev.target.closest('a,button,input,select,textarea')) return;
      card.classList.toggle('open');
    });
  });
}

/* --- Blend (T-1 / PC-1): range で wipe / fade を駆動 --- */
function initBlend(root){
  (root || document).querySelectorAll('.ad-blend-wrap').forEach(function(wrap){
    var box = wrap.querySelector('.ad-blend');
    var top = wrap.querySelector('.ad-blend-top');
    var range = wrap.querySelector('input[type="range"]');
    if (!box || !top || !range) return;
    function apply(){
      var v = parseFloat(range.value) / 100;
      if (box.getAttribute('data-mode') === 'fade') top.style.opacity = String(v);
      else top.style.clipPath = 'inset(0 ' + ((1 - v) * 100) + '% 0 0)';
    }
    range.addEventListener('input', apply); apply();
  });
}

/* --- Tilt (PC-2): 外枠カードだけ。最大 10 度、タッチ無効 --- */
function initTilt(root){
  if (!FINE || RM) return;
  (root || document).querySelectorAll('.ad-tilt').forEach(function(card){
    var raf = null;
    card.addEventListener('pointermove', function(ev){
      if (ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return;
      var r = card.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width - .5;
      var y = (ev.clientY - r.top) / r.height - .5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function(){
        card.style.transform = 'perspective(700px) rotateY(' + (x * 10).toFixed(2) + 'deg) rotateX(' + (-y * 10).toFixed(2) + 'deg)';
      });
    });
    card.addEventListener('pointerleave', function(){
      if (raf) cancelAnimationFrame(raf);
      card.style.transform = '';
    });
  });
}

function init(root){
  initCountUps(root); initShift(root); initBlend(root); initTilt(root);
}
window.StudioAdoption = { init: init, countUp: countUp, initCountUps: initCountUps, initBlend: initBlend, initTilt: initTilt, initShift: initShift };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ init(document); });
else init(document);
})();

/* --- Lane C TOBACCO glue (T-2 Dither toggle / T-3 CountUp total) --- */
;(function(){
'use strict';
function adLabel(k){
  var d = window.__AD_STR__ && window.__AD_STR__[k]; if (!d) return '';
  var l = 'ja'; try { l = localStorage.getItem('studio-lang') || 'ja'; } catch(e){}
  return d[l] || d.ja || '';
}
function bootCountUp(){
  var t = document.getElementById('adProgTotal');
  if (!t) return;
  var n = parseInt(t.textContent, 10);
  if (isNaN(n)) return;
  t.setAttribute('data-cu', String(n));
  if (window.StudioAdoption) window.StudioAdoption.initCountUps(t.parentNode);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootCountUp);
else bootCountUp();
window.__adAfterDetail = function(b){
  var db = document.getElementById('dbody'); if (!db) return;
  if (window.StudioAdoption) window.StudioAdoption.initBlend(db);
  var btn = document.getElementById('adDitherBtn');
  var box = document.getElementById('adDitherBox');
  var hint = document.getElementById('adDitherHint');
  if (!btn || !box) return;
  var inited = false;
  btn.addEventListener('click', function(){
    var open = box.hidden;
    box.hidden = !open;
    if (hint) hint.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    var lbl = adLabel(open ? 'ditherClose' : 'ditherOpen');
    if (lbl) btn.textContent = lbl;
    if (open && !inited) { inited = true; if (window.StudioDither) window.StudioDither.init(box.parentNode); }
    else if (open && box._adDitherReset) box._adDitherReset();
  });
};
})();
