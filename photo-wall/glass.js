/* glass.js — liquid glass material for the photo wall's plates over photographs.
 * Based on the STUDIO redress glass (WebGL SDF refraction, UI-STUDY Df9wMrTTC6K):
 * a rounded-rect SDF makes displacement that lives ONLY in the edge band —
 * the centre stays still so the words read. Snell-style IOR 1.50, RGB
 * dispersion, rim light. CSS blur is never used as a substitute
 * (Ryuichi's 2026-12-01 standard).
 *
 * Adaptation for this page: the plates (dive caption, river label, noir
 * label) sit over moving photographs, so instead of sampling one image,
 * each plate's backdrop is composited per render from the actual photo
 * elements beneath it (object-fit aware), then refracted. The plate's
 * settled tint is mixed back in (uTint) so each plate keeps its tonal
 * character — layout, type, colours and plate shape are untouched; only
 * the material changes. The glass canvas is a sibling placed directly
 * behind the plate (the plate's own children/animations are not touched),
 * pointer-events:none, aria-hidden.
 * One shared WebGL context. If WebGL is unavailable, nothing is inserted
 * and the page's existing glass treatment renders unchanged.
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
    'uniform vec2 uSize;',
    'uniform float uRadius;',
    'uniform vec4 uTint;',
    'uniform vec2 uTone;',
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
    '  float band = min(uSize.x, uSize.y) * 0.30;',
    '  float f = 1.0 - smoothstep(0.0, band, depth);',
    '  f = f * f;',
    '  float e = 1.5;',
    '  vec2 grad = vec2(sdAt(px + vec2(e, 0.0)) - sdAt(px - vec2(e, 0.0)),',
    '                   sdAt(px + vec2(0.0, e)) - sdAt(px - vec2(0.0, e)));',
    '  vec2 dir = length(grad) > 0.0001 ? normalize(grad) : vec2(0.0);',
    '  float ior = 1.50;',
    '  float mag = f * band * 0.42 * (1.0 - 1.0 / ior) * 3.0;',
    '  vec2 dispPx = -dir * mag;',
    '  vec2 uv = px / uSize;',
    '  vec2 duv = dispPx / uSize;',
    '  vec3 col;',
    '  col.r = texture2D(uTex, uv + duv * 1.35).r;',
    '  col.g = texture2D(uTex, uv + duv * 1.00).g;',
    '  col.b = texture2D(uTex, uv + duv * 0.65).b;',
    '  float rim = smoothstep(3.5, 0.4, depth) * (1.0 - smoothstep(0.0, 0.35, depth));',
    '  col += rim * 0.28;',
    '  float edgeLine = 1.0 - smoothstep(0.0, 1.4, depth);',
    '  col *= 1.0 - edgeLine * 0.10;',
    '  float lum = dot(col, vec3(0.299, 0.587, 0.114));',
    '  col = mix(vec3(lum), col, uTone.y) * uTone.x;',
    '  col = mix(col, uTint.rgb, uTint.a);',
    '  float alpha = d <= 0.0 ? 1.0 : 0.0;',
    '  gl_FragColor = vec4(col, alpha);',
    '}'
  ].join('\n');

  var gl = null, prog = null, quad = null, glCanvas = null;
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

  /* draw one backdrop image's intersection with the plate rect into the
     composite canvas (device px), honouring the image's object-fit */
  function drawBackdrop(ctx, src, rect, dpr){
    var img = src.img;
    if (!img || !img.complete || !img.naturalWidth) return;
    var ir = img.getBoundingClientRect();
    if (ir.width < 2 || ir.height < 2) return;
    var x0 = Math.max(ir.left, rect.left), y0 = Math.max(ir.top, rect.top);
    var x1 = Math.min(ir.right, rect.right), y1 = Math.min(ir.bottom, rect.bottom);
    if (x1 <= x0 || y1 <= y0) return;
    var nw = img.naturalWidth, nh = img.naturalHeight;
    var fit = 'fill';
    try { fit = getComputedStyle(img).objectFit || 'fill'; } catch (e) {}
    var sx, sy, sw, sh;
    if (fit === 'cover' || fit === 'contain'){
      var scale = fit === 'cover' ? Math.max(ir.width / nw, ir.height / nh)
                                   : Math.min(ir.width / nw, ir.height / nh);
      var dw = nw * scale, dh = nh * scale;
      var ox = ir.left + (ir.width - dw) / 2, oy = ir.top + (ir.height - dh) / 2;
      sx = (x0 - ox) / scale; sw = (x1 - x0) / scale;
      sy = (y0 - oy) / scale; sh = (y1 - y0) / scale;
    } else {
      sx = (x0 - ir.left) / ir.width * nw; sw = (x1 - x0) / ir.width * nw;
      sy = (y0 - ir.top) / ir.height * nh; sh = (y1 - y0) / ir.height * nh;
    }
    if (sw <= 0 || sh <= 0) return;
    /* honour the element's rendered dimming (e.g. the dive backdrop wall
       renders at opacity .32) so the plate's interior matches the wall
       around it instead of showing the raw file at full strength */
    ctx.save();
    if (src.alpha < 1) ctx.globalAlpha = src.alpha;
    if (src.filter) { try { ctx.filter = src.filter; } catch (e) {} }
    ctx.drawImage(img, sx, sy, sw, sh,
      (x0 - rect.left) * dpr, (y0 - rect.top) * dpr,
      (x1 - x0) * dpr, (y1 - y0) * dpr);
    ctx.restore();
  }

  /* effective opacity / filter of an image as the page renders it:
     the product of its own and its ancestors' opacity, and its own
     filter — measured once, when sources are collected */
  function renderedStyle(img){
    var a = 1, f = '';
    try {
      var cs = getComputedStyle(img);
      if (cs.filter && cs.filter !== 'none') f = cs.filter;
      var n = img;
      while (n && n !== document.body){
        var o = parseFloat(getComputedStyle(n).opacity);
        if (!isNaN(o)) a *= o;
        n = n.parentElement;
      }
    } catch (e) {}
    return { img: img, alpha: a, filter: f };
  }

  var items = [];   /* {el, cv, ctx, comp, compCtx, opts, tex, sig} */

  function collectSources(it){
    var out = [];
    it.opts.sources.forEach(function(sel){
      Array.prototype.forEach.call(document.querySelectorAll(sel), function(n){ out.push(renderedStyle(n)); });
    });
    it.srcs = out;
  }

  function signature(it){
    var rect = it.el.getBoundingClientRect();
    var s = [rect.left, rect.top, rect.width, rect.height].map(function(v){ return Math.round(v * 2) / 2; }).join(',');
    if (!it.srcs || !it.srcs.length) collectSources(it);
    var n = 0;
    for (var i = 0; i < it.srcs.length && n < 8; i++){
      var ir = it.srcs[i].img.getBoundingClientRect();
      if (ir.right < rect.left - 40 || ir.left > rect.right + 40 ||
          ir.bottom < rect.top - 40 || ir.top > rect.bottom + 40) continue;
      s += '|' + [ir.left, ir.top, ir.width, ir.height].map(function(v){ return Math.round(v * 2) / 2; }).join(',');
      n++;
    }
    return s;
  }

  function renderItem(it){
    var el = it.el;
    var rect = el.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.round(rect.width * dpr), H = Math.round(rect.height * dpr);

    /* position the sibling canvas exactly over the plate */
    var op = el.offsetParent;
    var left = rect.left, top = rect.top;
    if (op){
      var opR = op.getBoundingClientRect();
      left = rect.left - opR.left - op.clientLeft + op.scrollLeft;
      top = rect.top - opR.top - op.clientTop + op.scrollTop;
    }
    it.cv.style.left = left.toFixed(1) + 'px';
    it.cv.style.top = top.toFixed(1) + 'px';
    it.cv.style.width = rect.width.toFixed(1) + 'px';
    it.cv.style.height = rect.height.toFixed(1) + 'px';
    if (it.cv.width !== W || it.cv.height !== H){ it.cv.width = W; it.cv.height = H; }

    /* composite the real backdrop */
    if (it.comp.width !== W || it.comp.height !== H){ it.comp.width = W; it.comp.height = H; }
    var cx = it.compCtx;
    cx.fillStyle = it.opts.base;
    cx.fillRect(0, 0, W, H);
    if (!it.srcs || !it.srcs.length) collectSources(it);
    it.srcs.forEach(function(src){ drawBackdrop(cx, src, rect, dpr); });

    if (it.tex) gl.deleteTexture(it.tex);
    it.tex = makeTexture(it.comp);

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
    var rad = parseFloat(getComputedStyle(el).borderRadius) || 0;
    gl.uniform1f(gl.getUniformLocation(prog, 'uRadius'), Math.min(rad * dpr, Math.min(W, H) / 2));
    var t = it.opts.tint || [0, 0, 0, 0];
    gl.uniform4f(gl.getUniformLocation(prog, 'uTint'), t[0], t[1], t[2], t[3]);
    var tn = it.opts.tone || [1, 1];
    gl.uniform2f(gl.getUniformLocation(prog, 'uTone'), tn[0], tn[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    it.ctx.clearRect(0, 0, W, H);
    it.ctx.drawImage(glCanvas, 0, 0);
    el.setAttribute('data-wglass', 'on');
  }

  var rafId = null;
  /* PW-SPEED 2026-12-31: pause off-screen items. it.near is driven by an
     IntersectionObserver (rootMargin 300px) in attachBehind; without IO
     support it stays undefined and the item is always treated as near
     (pre-patch behaviour). The rAF spindle stops when nothing is near
     and is restarted by kick() from the IO callback / scroll / resize. */
  function anyNear(){
    for (var i = 0; i < items.length; i++) if (items[i].near !== false) return true;
    return false;
  }
  function loop(){
    rafId = null;
    var dirty = false;
    items.forEach(function(it){
      if (!it.el.isConnected) return;
      if (it.near === false) return;
      var sig = signature(it);
      if (sig !== it.sig){ it.sig = sig; renderItem(it); dirty = true; }
    });
    if (items.length && anyNear()) rafId = requestAnimationFrame(loop);
  }
  function kick(){
    if (rafId == null && items.length && anyNear()) rafId = requestAnimationFrame(loop);
  }
  var glassIO = null;
  if ('IntersectionObserver' in window){
    glassIO = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        items.forEach(function(it){ if (it.el === en.target) it.near = en.isIntersecting; });
      });
      kick();
    }, { rootMargin: '300px' });
  }

  function attachBehind(el, opts){
    if (!el || el.getAttribute('data-wglass')) return false;
    if (!initGL()) { return false; }
    var parent = el.parentNode;
    if (!parent) return false;
    var cv = document.createElement('canvas');
    cv.className = 'wglass-cv';
    cv.setAttribute('aria-hidden', 'true');
    var rad = '';
    try { rad = getComputedStyle(el).borderRadius; } catch (e) {}
    cv.style.cssText = 'position:absolute;pointer-events:none;z-index:auto;' +
      (rad ? 'border-radius:' + rad + ';' : '');
    parent.insertBefore(cv, el);
    var comp = document.createElement('canvas');
    items.push({ el: el, cv: cv, ctx: cv.getContext('2d'),
      comp: comp, compCtx: comp.getContext('2d'),
      opts: opts || {}, tex: null, sig: '', srcs: null });
    collectSources(items[items.length - 1]);
    if (glassIO) glassIO.observe(el);
    kick();
    return true;
  }

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  document.addEventListener('load', kick, true);   /* late-loading photos refresh the backdrop */

  window.StudioGlass = {
    attachBehind: attachBehind,
    refresh: kick,
    available: function(){ return initGL(); }
  };
})();
