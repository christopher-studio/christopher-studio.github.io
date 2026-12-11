/* glass.js — STUDIO 夢版の UI 標準「本物のリキッドガラス」(UI-STUDY Df9wMrTTC6K 由来)
 * WebGL SDF 屈折: 丸角矩形の SDF で変位を作る。変位は縁の帯でのみ最大となり、
 * 中央は無変位 (可読性 veto の成立条件)。Snell 屈折 IOR 1.50、RGB 分散、リム光。
 * CSS blur による代替はしない (Ryuichi の 2026-12-01 確定基準で不合格)。
 * 構成: WebGL コンテキストは全体で1つだけ共有し、各要素の 2D キャンバスへ転写する。
 * キャンバスは pointer-events:none の装飾層であり、ジェスチャを占有しない。
 * WebGL 不可環境では何も挿入せず、要素の CSS 面がそのまま残る (フォールバックは欠陥ではない)。
 */
(function(){
  "use strict";
  if (window.StudioGlass) return;

  var VERT = [
    'attribute vec2 aPos;',
    'varying vec2 vPx;',
    'uniform vec2 uSize;',
    'void main(){',
    '  vPx = (aPos * 0.5 + 0.5) * uSize;',
    '  gl_Position = vec4(aPos, 0.0, 1.0);',
    '}'
  ].join('\n');

  var FRAG = [
    'precision highp float;',
    'varying vec2 vPx;',
    'uniform sampler2D uTex;',
    'uniform vec2 uSize;',       /* element size in px */
    'uniform float uRadius;',    /* corner radius in px */
    'uniform vec2 uMapScale;',   /* element px -> texture uv scale */
    'uniform vec2 uMapOffset;',  /* texture uv offset for this element */
    'uniform float uHasTex;',
    'float sdRoundBox(vec2 p, vec2 b, float r){',
    '  vec2 q = abs(p) - b + r;',
    '  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;',
    '}',
    'float sdAt(vec2 px){',
    '  vec2 c = px - uSize * 0.5;',
    '  return sdRoundBox(c, uSize * 0.5, uRadius);',
    '}',
    'void main(){',
    '  vec2 px = vec2(vPx.x, uSize.y - vPx.y);',
    '  float d = sdAt(px);',
    '  float depth = max(-d, 0.0);',
    '  float band = min(uSize.x, uSize.y) * 0.30;',        /* 変位帯は短辺の30%まで */
    '  float f = 1.0 - smoothstep(0.0, band, depth);',     /* 縁で1、中央で0 */
    '  f = f * f;',
    /* SDF 勾配 = 屈折方向 (内向き法線) */
    '  float e = 1.5;',
    '  vec2 grad = vec2(sdAt(px + vec2(e, 0.0)) - sdAt(px - vec2(e, 0.0)),',
    '                   sdAt(px + vec2(0.0, e)) - sdAt(px - vec2(0.0, e)));',
    '  vec2 dir = length(grad) > 0.0001 ? normalize(grad) : vec2(0.0);',
    /* Snell 風の変位量: (1 - 1/IOR) を上限係数に、縁の帯でのみ効く */
    '  float ior = 1.50;',
    '  float mag = f * band * 0.42 * (1.0 - 1.0 / ior) * 3.0;',
    '  vec2 dispPx = -dir * mag;',
    '  vec2 uv = (px + uMapOffset) * uMapScale;',
    '  vec2 duv = dispPx * uMapScale;',
    '  vec3 col;',
    '  if (uHasTex > 0.5){',
    /* RGB 分散: 変位方向に波長ごとのずれ */
    '    col.r = texture2D(uTex, uv + duv * 1.35).r;',
    '    col.g = texture2D(uTex, uv + duv * 1.00).g;',
    '    col.b = texture2D(uTex, uv + duv * 0.65).b;',
    '  } else {',
    '    col = vec3(0.97, 0.95, 0.90);',
    '  }',
    /* リム光: 輪郭の内側 1〜3px に明線 */
    '  float rim = smoothstep(3.5, 0.4, depth) * (1.0 - smoothstep(0.0, 0.35, depth));',
    '  col += rim * 0.28;',
    /* 縁の締まり (rigid rim): 轮郭際の微かな暗線で輪郭を保つ */
    '  float edgeLine = 1.0 - smoothstep(0.0, 1.4, depth);',
    '  col *= 1.0 - edgeLine * 0.10;',
    /* ガラスの薄い色味 (色は持たせない — 背景が色になる) */
    '  col = mix(col, vec3(1.0), 0.05);',
    '  float alpha = depth > 0.0 || d <= 0.0 ? 1.0 : 0.0;',
    '  gl_FragColor = vec4(col, alpha);',
    '}'
  ].join('\n');

  var gl = null, prog = null, texLoc = null, quad = null, glCanvas = null;
  function initGL(){
    if (gl) return true;
    try {
      glCanvas = document.createElement('canvas');
      gl = glCanvas.getContext('webgl', { alpha: true, antialias: false, preserveDrawingBuffer: true })
        || glCanvas.getContext('experimental-webgl', { alpha: true, preserveDrawingBuffer: true });
      if (!gl) return false;
      function sh(type, src){
        var s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      }
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
      return true;
    } catch (err) {
      gl = null;
      return false;
    }
  }

  /* ---------- backdrop providers ---------- */
  /* gradient: stops [[offset, '#rrggbb'], ...] を縦グラデーションにした 512x512 テクスチャ。
     要素の文書内位置ではなくビューポート位置で対応付ける (固定クロームと面の両対応のため、
     呼び出し側が render 時に rect を渡す)。 */
  function gradientTexture(stops){
    var c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 512);
    stops.forEach(function(s){ g.addColorStop(s[0], s[1]); });
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 512);
    return c;
  }
  function pageStops(){
    if (window.__GLASS_STOPS__) return window.__GLASS_STOPS__;
    var cs = getComputedStyle(document.documentElement);
    var a = cs.getPropertyValue('--sky-a').trim();
    var b = cs.getPropertyValue('--sky-b').trim();
    if (a && b) return [[0, a], [0.55, b], [1, '#e9e2d2']];
    var body = getComputedStyle(document.body).backgroundColor || 'rgb(243,236,219)';
    return [[0, body], [1, '#e9e2d2']];
  }

  var items = [];   /* {el, cv, ctx, provider, tex, texSrc} */
  var texCache = {};

  function makeTexture(source){
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return t;
  }

  function renderItem(it){
    var el = it.el;
    var rect = el.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.round(rect.width * dpr), H = Math.round(rect.height * dpr);
    if (it.cv.width !== W || it.cv.height !== H){ it.cv.width = W; it.cv.height = H; }

    /* provider: {kind:'gradient'} | {kind:'image', image, rectOf} */
    var p = it.provider();
    var mapScale, mapOffset, texSource = null;
    if (p && p.kind === 'image' && p.image){
      var ir = p.rectOf();   /* 画像の表示矩形 (viewport 座標) */
      if (!ir || ir.width < 4) return;
      texSource = p.image;
      /* 要素の各ピクセル -> 画像 uv: (要素viewport位置 - 画像viewport位置) / 画像サイズ */
      mapScale = [1 / ir.width, 1 / ir.height];
      mapOffset = [(rect.left - ir.left), (rect.top - ir.top)];
    } else {
      var stops = (p && p.stops) || pageStops();
      var key = stops.map(function(s){ return s[1]; }).join('|');
      if (!texCache[key]) texCache[key] = gradientTexture(stops);
      texSource = texCache[key];
      var vw = window.innerWidth, vh = window.innerHeight;
      mapScale = [1 / vw, 1 / vh];
      mapOffset = [rect.left, rect.top];
    }
    if (it.texSrc !== texSource){
      if (it.tex) gl.deleteTexture(it.tex);
      it.tex = makeTexture(texSource);
      it.texSrc = texSource;
    }

    glCanvas.width = W; glCanvas.height = H;
    gl.viewport(0, 0, W, H);
    gl.useProgram(prog);
    var loc = gl.getAttribLocation(prog, 'aPos');
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, it.tex);
    gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);
    gl.uniform2f(gl.getUniformLocation(prog, 'uSize'), W, H);
    var rad = parseFloat(getComputedStyle(el).borderRadius) || Math.min(W, H) / 2;
    gl.uniform1f(gl.getUniformLocation(prog, 'uRadius'), Math.min(rad * dpr, Math.min(W, H) / 2));
    /* mapScale/mapOffset は CSS px 基準。シェーダの px はデバイスピクセルなので、
       uv = (px + offset*dpr) * (scale/dpr) に換算して渡す */
    gl.uniform2f(gl.getUniformLocation(prog, 'uMapScale'), mapScale[0] / dpr, mapScale[1] / dpr);
    gl.uniform2f(gl.getUniformLocation(prog, 'uMapOffset'), mapOffset[0] * dpr, mapOffset[1] * dpr);
    gl.uniform1f(gl.getUniformLocation(prog, 'uHasTex'), 1.0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    it.ctx.clearRect(0, 0, W, H);
    it.ctx.drawImage(glCanvas, 0, 0);
  }

  var rafPending = false;
  function renderAll(){
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function(){
      rafPending = false;
      items.forEach(function(it){
        if (it.el.isConnected) renderItem(it);
      });
    });
  }

  function attach(el, provider){
    if (!el || el.getAttribute('data-glass')) return false;
    if (!initGL()) { el.setAttribute('data-glass', 'fallback'); return false; }
    var cv = document.createElement('canvas');
    cv.className = 'glass-cv';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;border-radius:inherit;z-index:0;';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    /* 既存の子ノードを内容ラッパーへ移し、キャンバスより上に保つ (文字は無変位ゾーン) */
    var wrap = document.createElement('span');
    wrap.className = 'glass-content';
    wrap.style.cssText = 'position:relative;z-index:1;display:inherit;align-items:inherit;justify-content:inherit;flex-direction:inherit;gap:inherit;width:100%;height:100%;';
    while (el.firstChild) wrap.appendChild(el.firstChild);
    el.appendChild(cv);
    el.appendChild(wrap);
    el.setAttribute('data-glass', 'on');
    items.push({ el: el, cv: cv, ctx: cv.getContext('2d'), provider: provider || function(){ return { kind: 'gradient' }; }, tex: null, texSrc: null });
    renderAll();
    return true;
  }

  function attachAll(selector, provider){
    var n = 0;
    Array.prototype.forEach.call(document.querySelectorAll(selector), function(el){
      if (attach(el, provider)) n++;
    });
    return n;
  }

  window.addEventListener('scroll', renderAll, { passive: true });
  window.addEventListener('resize', renderAll);

  window.StudioGlass = {
    attach: attach,
    attachAll: attachAll,
    refresh: renderAll,
    available: function(){ return initGL(); }
  };

  /* 全ページ共通クローム: BGM ディスクと言語ピルは素材だけ差し替える (矩形・配置は不変) */
  function autoChrome(){
    attach(document.getElementById('bgmBtn'));
    attach(document.getElementById('studio-lang-btn'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoChrome);
  else autoChrome();
})();
