/* SOUND S-2 Dither Veil reveal — loaded lazily by fx.js only when reveal mode is first opened.
   Technique re-implemented from study notes (feedback mask + Bayer-ordered cell dither, WebGL2).
   Fallback: if WebGL2 is unavailable, returns false and the regular jacket wall stays. */
(function () {
  "use strict";
  var stage = null, raf = 0;

  function teardown() {
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (stage && stage.parentNode) stage.parentNode.removeChild(stage);
    stage = null;
  }

  window.__fxRevealToggle = function (grid, labels) {
    if (!grid) { teardown(); return true; }           /* close call */
    if (stage) { teardown(); return false; }

    var jackets = (window.SOUND_DATA && window.SOUND_DATA.jackets || []).filter(function (j) { return j.id; }).slice(0, 48);
    if (!jackets.length) return false;

    var host = document.createElement("div"); host.className = "fx-stage";
    var canvas = document.createElement("canvas");
    var hint = document.createElement("span"); hint.className = "fx-stage-hint"; hint.textContent = (labels && labels.stage) || "";
    host.appendChild(canvas); host.appendChild(hint);
    grid.parentNode.insertBefore(host, grid);

    var gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) {
      var p = document.createElement("p"); p.className = "fx-reveal-hint"; p.textContent = (labels && labels.fallback) || "";
      host.parentNode.insertBefore(p, host); host.remove();
      setTimeout(function () { p.remove(); }, 6000);
      return false;
    }
    stage = host;

    /* ---- atlas of real jackets (single texture) ---- */
    var COLS = 8, CELL = 256, ROWS = Math.ceil(jackets.length / COLS);
    var atlas = document.createElement("canvas"); atlas.width = COLS * CELL; atlas.height = ROWS * CELL;
    var actx = atlas.getContext("2d"); actx.fillStyle = "#131f3a"; actx.fillRect(0, 0, atlas.width, atlas.height);
    var texDirty = true;
    jackets.forEach(function (j, i) {
      var img = new Image();
      img.onload = function () {
        actx.drawImage(img, (i % COLS) * CELL, Math.floor(i / COLS) * CELL, CELL, CELL); texDirty = true;
      };
      img.src = "img/j" + j.id + ".jpg";
    });

    /* ---- feedback mask (2D canvas, decays every frame = "knits back") ---- */
    var MW = 256, MH = 192;
    var mask = document.createElement("canvas"); mask.width = MW; mask.height = MH;
    var mctx = mask.getContext("2d"); mctx.clearRect(0, 0, MW, MH); /* transparent = unrevealed; brush adds alpha, decay erases alpha */
    var drawing = false, last = null;
    function brush(x, y) {
      var r = canvas.getBoundingClientRect();
      var px = (x - r.left) / r.width * MW, py = (1 - (y - r.top) / r.height) * MH; /* vertex shader flips vUv.y, so mask is drawn Y-flipped to align */
      mctx.strokeStyle = "rgba(255,255,255,0.9)"; mctx.fillStyle = "rgba(255,255,255,0.9)";
      mctx.lineWidth = 26; mctx.lineCap = "round"; mctx.lineJoin = "round";
      mctx.beginPath();
      if (last) { mctx.moveTo(last[0], last[1]); mctx.lineTo(px, py); mctx.stroke(); }
      else { mctx.arc(px, py, 13, 0, 7); mctx.fill(); }
      last = [px, py];
    }
    canvas.addEventListener("pointerdown", function (e) { drawing = true; last = null; brush(e.clientX, e.clientY); canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", function (e) { if (drawing || e.pointerType === "mouse") brush(e.clientX, e.clientY); if (!drawing && e.pointerType !== "mouse") return; if (e.pointerType === "mouse" && !drawing) { /* hover trace for mouse */ } });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { canvas.addEventListener(ev, function () { drawing = false; last = null; }); });

    /* ---- shaders ---- */
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var vs = "#version 300 es\nlayout(location=0) in vec2 p; out vec2 vUv; void main(){ vUv = p*0.5+0.5; vUv.y = 1.0-vUv.y; gl_Position = vec4(p,0.,1.); }";
    var fs = [
      "#version 300 es",
      "precision highp float; in vec2 vUv; out vec4 o;",
      "uniform sampler2D uImg; uniform sampler2D uMask; uniform float uCols; uniform float uRows;",
      "float bayer(vec2 q){ int x=int(mod(q.x,8.)); int y=int(mod(q.y,8.));",
      " int m[64]; m[0]=0;m[1]=32;m[2]=8;m[3]=40;m[4]=2;m[5]=34;m[6]=10;m[7]=42;m[8]=48;m[9]=16;m[10]=56;m[11]=24;m[12]=50;m[13]=18;m[14]=58;m[15]=26;",
      " m[16]=12;m[17]=44;m[18]=4;m[19]=36;m[20]=14;m[21]=46;m[22]=6;m[23]=38;m[24]=60;m[25]=28;m[26]=52;m[27]=20;m[28]=62;m[29]=30;m[30]=54;m[31]=22;",
      " m[32]=3;m[33]=35;m[34]=11;m[35]=43;m[36]=1;m[37]=33;m[38]=9;m[39]=41;m[40]=51;m[41]=19;m[42]=59;m[43]=27;m[44]=49;m[45]=17;m[46]=57;m[47]=25;",
      " m[48]=15;m[49]=47;m[50]=7;m[51]=39;m[52]=13;m[53]=45;m[54]=5;m[55]=37;m[56]=63;m[57]=31;m[58]=55;m[59]=23;m[60]=61;m[61]=29;m[62]=53;m[63]=21;",
      " return float(m[y*8+x])/64.0; }",
      "void main(){",
      " vec3 real = texture(uImg, vUv).rgb;",
      " float lum = dot(real, vec3(0.299,0.587,0.114));",
      " vec2 cellPx = vec2(vUv.x*uCols*64.0, vUv.y*uRows*64.0);",
      " float th = bayer(floor(cellPx/8.0));",
      " float on = step(th, lum);",
      " vec3 dith = mix(vec3(0.075,0.11,0.20), vec3(0.91,0.69,0.42), on);",
      " float m = texture(uMask, vUv).a;",
      " float reveal = smoothstep(0.03, 0.55, m + (th-0.5)*0.12);",
      " o = vec4(mix(dith, real, reveal), 1.0); }"
    ].join("\n");
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { teardown(); return false; }
    gl.useProgram(prog);
    var vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    function mkTex(unit) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
    var texImg = mkTex(0), texMask = mkTex(1);
    gl.uniform1i(gl.getUniformLocation(prog, "uImg"), 0);
    gl.uniform1i(gl.getUniformLocation(prog, "uMask"), 1);
    gl.uniform1f(gl.getUniformLocation(prog, "uCols"), COLS);
    gl.uniform1f(gl.getUniformLocation(prog, "uRows"), ROWS);

    var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function frame() {
      if (!stage || !document.contains(stage)) { raf = 0; return; }
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(1.5, window.devicePixelRatio || 1);
      var w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.width * (ROWS / COLS) * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (!REDUCED) { mctx.globalCompositeOperation = "destination-out"; mctx.fillStyle = "rgba(0,0,0,0.045)"; mctx.fillRect(0, 0, MW, MH); mctx.globalCompositeOperation = "source-over"; }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texImg);
      if (texDirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas); texDirty = false; }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texMask);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return true;
  };
})();
