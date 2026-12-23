/* ============================================================
   Dither 顕像（T-2）— 印刷の網点で描き、なぞった所だけ実物になる。
   方式: Bayer 8x8 順序ディザでモノクロ網点像を先に作り、
   ポインタ軌跡の円内だけ原画（実物写真）を表示する。
   元写真そのものは加工しない（表示レイヤーの話）。
   使い方: <div class="ad-dither" data-src="img/xxx.jpg"></div>
   ============================================================ */
(function(){
'use strict';
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var BAYER = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
function buildDither(img, w, h){
  var c = document.createElement('canvas'); c.width = w; c.height = h;
  var x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
  var d = x.getImageData(0, 0, w, h), p = d.data;
  for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++){
    var i = (yy * w + xx) * 4;
    var g = (p[i] * 0.299 + p[i+1] * 0.587 + p[i+2] * 0.114) / 255;
    var t = BAYER[(yy % 8) * 8 + (xx % 8)] / 64;
    var v = g > t ? 238 : 24;                 /* 紙の白と印刷インクの黒 */
    p[i] = v; p[i+1] = v; p[i+2] = v; p[i+3] = 255;
  }
  x.putImageData(d, 0, 0);
  return c;
}
function initOne(box){
  var src = box.getAttribute('data-src'); if (!src) return;
  var img = new Image();
  img.onload = function(){
    var W = Math.min(img.naturalWidth, 640);
    var H = Math.round(W * img.naturalHeight / img.naturalWidth);
    var dither = buildDither(img, W, H);
    var view = document.createElement('canvas');
    view.width = W; view.height = H;
    view.style.cssText = 'display:block;width:100%;height:auto;touch-action:none;cursor:crosshair';
    box.appendChild(view);
    var vx = view.getContext('2d');
    var reveal = document.createElement('canvas'); reveal.width = W; reveal.height = H;
    var rx = reveal.getContext('2d');
    var R = Math.round(W * 0.16), dirty = true;
    function paint(){
      if (!dirty) return; dirty = false;
      vx.clearRect(0, 0, W, H);
      vx.drawImage(dither, 0, 0);
      vx.save();
      vx.beginPath(); vx.rect(0, 0, W, H);
      vx.clip();
      /* reveal マスク（白=見える）で原画を切り抜く */
      vx.globalCompositeOperation = 'source-over';
      var tmp = paint._t || (paint._t = document.createElement('canvas'));
      tmp.width = W; tmp.height = H;
      var tx = tmp.getContext('2d');
      tx.clearRect(0, 0, W, H); tx.drawImage(img, 0, 0, W, H);
      tx.globalCompositeOperation = 'destination-in';
      tx.drawImage(reveal, 0, 0);
      vx.drawImage(tmp, 0, 0);
      vx.restore();
    }
    function scrub(cx, cy){
      var r = view.getBoundingClientRect();
      var px = (cx - r.left) * (W / r.width), py = (cy - r.top) * (H / r.height);
      var g = rx.createRadialGradient(px, py, 0, px, py, R);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      rx.fillStyle = g;
      rx.beginPath(); rx.arc(px, py, R, 0, 7); rx.fill();
      dirty = true; requestAnimationFrame(paint);
    }
    if (RM) { /* 動きを止める設定では全面の半分だけ静かに開く */
      rx.fillStyle = '#fff'; rx.fillRect(0, 0, W / 2, H); dirty = true; paint();
    } else paint();
    var down = false;
    view.addEventListener('pointerdown', function(e){ down = true; view.setPointerCapture(e.pointerId); scrub(e.clientX, e.clientY); });
    view.addEventListener('pointermove', function(e){ if (down) scrub(e.clientX, e.clientY); });
    view.addEventListener('pointerup', function(){ down = false; });
    view.addEventListener('pointercancel', function(){ down = false; });
    box._adDitherReset = function(){ rx.clearRect(0, 0, W, H); dirty = true; paint(); };
  };
  img.src = src;
}
function init(root){
  (root || document).querySelectorAll('.ad-dither').forEach(initOne);
}
window.StudioDither = { init: init };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ init(document); });
else init(document);
})();
