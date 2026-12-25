/* ============================================================
   Layer Library / viewer / layer-stack.js
   層スタックビューア (jonahview 型): 層のスタックをめくりながら
   構造に色と名前 (SVG ラベル+引き出し線) を重ね、系統のオンオフと
   深さ・位置の読み出しを提供する共通エンジン。

   滑らかさの設計 (必須要件):
   (1) 全画像を preload + img.decode() で先読みし、差し替えで待たない
   (2) 位置は float で保持し、隣り合う層 i / i+1 を opacity 補間で
       クロスフェード描画する (パラパラ漫画にしない)
   (3) 入力は目標位置への指示に変換し、motion/spring.js の
       LayerSpring.Spring で追従させる (rAF 駆動、慣性つき)
   (4) prefers-reduced-motion では慣性を切り即時追従

   依存: motion/spring.js (window.LayerSpring) のみ。素の JS。
   使い方:
     const viewer = LayerStack.create(containerEl, config);
   config の形は CATALOG.md の viewer 節 (データ契約) を参照。

   注意 (欠陥クラス): コメント内に script タグの文字列を書かないこと。
   ============================================================ */
(function (global) {
  'use strict';

  var LS = global.LayerSpring;
  if (!LS || !LS.Spring) {
    throw new Error('LayerStack: motion/spring.js (window.LayerSpring) must be loaded first');
  }

  var DEFAULT_UI = {
    depth:  { ja: '深さ', en: 'Depth' },
    layer:  { ja: '層', en: 'Layer' },
    systems:{ ja: '系統', en: 'Systems' },
    hint:   { ja: 'スクロール / ドラッグ / ↑↓ で層をめくる', en: 'Scroll, drag, or use ↑↓ to flip through layers' }
  };

  var STYLE_ID = 'layer-stack-style';
  var CSS = [
    '.ls-root{position:relative;font-family:inherit;color:inherit;outline:none}',
    '.ls-root:focus-visible{box-shadow:0 0 0 2px rgba(90,140,255,.7);border-radius:10px}',
    '.ls-stage{position:relative;width:100%;overflow:hidden;border-radius:10px;background:#101418;touch-action:none}',
    '.ls-stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;user-select:none;-webkit-user-drag:none}',
    '.ls-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}',
    '.ls-svg .ls-hit{pointer-events:all;cursor:pointer}',
    '.ls-readout{position:absolute;top:10px;left:10px;z-index:5;background:rgba(10,14,18,.72);color:#f2f5f7;',
    'border-radius:8px;padding:6px 10px;font-size:13px;line-height:1.45;backdrop-filter:blur(3px);pointer-events:none}',
    '.ls-readout b{font-size:17px;font-variant-numeric:tabular-nums}',
    '.ls-readout .ls-layername{opacity:.85;font-size:12px}',
    '.ls-bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin-top:10px}',
    '.ls-bar input[type=range]{flex:1 1 180px;min-width:140px;accent-color:#5a8cff}',
    '.ls-sys{display:inline-flex;align-items:center;gap:6px}',
    '.ls-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(128,140,150,.45);',
    'background:transparent;color:inherit;border-radius:999px;padding:4px 10px;font-size:12.5px;cursor:pointer}',
    '.ls-chip .ls-dot{width:9px;height:9px;border-radius:50%;background:var(--c);flex:none}',
    '.ls-chip[aria-pressed=false]{opacity:.38}',
    '.ls-hint{font-size:11.5px;opacity:.65;width:100%}',
    '.ls-syslabel{font-size:12px;opacity:.7}'
  ].join('\n');

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function create(container, config) {
    if (!container || !config || !Array.isArray(config.layers) || config.layers.length < 1) {
      throw new Error('LayerStack.create: container and config.layers (>=1) are required');
    }
    injectStyle();

    var lang = config.lang || 'ja';
    var uiDict = config.ui || {};
    var layers = config.layers.slice().sort(function (a, b) { return a.depth - b.depth; });
    var n = layers.length;
    var maxPos = n - 1;
    var systems = {};
    (config.systems || []).forEach(function (s) { systems[s.id] = s; });
    var systemOn = {};
    Object.keys(systems).forEach(function (id) { systemOn[id] = true; });
    var unit = config.unit || '';

    var reduced = false;
    var mq = null;
    if (global.matchMedia) {
      mq = global.matchMedia('(prefers-reduced-motion: reduce)');
      reduced = !!mq.matches;
    }

    function pick(obj) {
      if (!obj) return '';
      if (typeof obj === 'string') return obj;
      return obj[lang] || obj.en || obj.ja || obj[Object.keys(obj)[0]] || '';
    }
    function ui(key) {
      var d = uiDict[key] || DEFAULT_UI[key];
      return pick(d);
    }

    /* ---------- DOM ---------- */
    container.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'ls-root';
    root.tabIndex = 0;
    root.setAttribute('role', 'application');
    root.setAttribute('aria-label', ui('depth'));

    var stage = document.createElement('div');
    stage.className = 'ls-stage';
    stage.style.aspectRatio = '4 / 3';

    function mkImg() {
      var im = document.createElement('img');
      im.alt = '';
      im.draggable = false;
      stage.appendChild(im);
      return im;
    }
    var baseA = mkImg(); baseA.style.zIndex = '1';
    var baseB = mkImg(); baseB.style.zIndex = '2'; baseB.style.opacity = '0';
    var overlaySlots = {}; // systemId -> [imgA, imgB]
    Object.keys(systems).forEach(function (id, k) {
      var a = mkImg(), b = mkImg();
      a.style.zIndex = String(3 + k * 2);
      b.style.zIndex = String(4 + k * 2);
      b.style.opacity = '0';
      overlaySlots[id] = [a, b];
    });

    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'ls-svg');
    svg.style.zIndex = '10';
    stage.appendChild(svg);

    var readout = document.createElement('div');
    readout.className = 'ls-readout';
    stage.appendChild(readout);

    var bar = document.createElement('div');
    bar.className = 'ls-bar';
    var slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0'; slider.max = '1000'; slider.value = '0';
    slider.setAttribute('aria-label', ui('depth'));
    bar.appendChild(slider);

    var sysWrap = document.createElement('span');
    sysWrap.className = 'ls-sys';
    var sysLabel = document.createElement('span');
    sysLabel.className = 'ls-syslabel';
    sysLabel.textContent = ui('systems');
    sysWrap.appendChild(sysLabel);
    var chipEls = {};
    Object.keys(systems).forEach(function (id) {
      var s = systems[id];
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'ls-chip';
      chip.style.setProperty('--c', s.color || '#888');
      chip.setAttribute('aria-pressed', 'true');
      var dot = document.createElement('span'); dot.className = 'ls-dot';
      var tx = document.createElement('span'); tx.textContent = pick(s.names);
      chip.appendChild(dot); chip.appendChild(tx);
      chip.addEventListener('click', function () { setSystem(id, !systemOn[id]); });
      sysWrap.appendChild(chip);
      chipEls[id] = chip;
    });
    if (Object.keys(systems).length) bar.appendChild(sysWrap);

    var hint = document.createElement('div');
    hint.className = 'ls-hint';
    hint.textContent = ui('hint');
    bar.appendChild(hint);

    root.appendChild(stage);
    root.appendChild(bar);
    container.appendChild(root);

    /* ---------- preload (要件1: 先読み+decode でカクつきゼロ) ---------- */
    var decoded = {};
    function preload(src) {
      if (!src || decoded[src]) return decoded[src];
      var im = new Image();
      im.src = src;
      var p = (im.decode ? im.decode() : Promise.resolve()).catch(function () {});
      decoded[src] = p;
      return p;
    }
    var preloadPromises = [];
    layers.forEach(function (L) {
      preloadPromises.push(preload(L.img));
      if (L.overlays) Object.keys(L.overlays).forEach(function (k) { preloadPromises.push(preload(L.overlays[k])); });
    });
    var ready = Promise.all(preloadPromises).then(function () {
      var first = layers[0];
      var probe = new Image();
      probe.src = first.img;
      var setAR = function () {
        if (probe.naturalWidth && probe.naturalHeight) {
          stage.style.aspectRatio = probe.naturalWidth + ' / ' + probe.naturalHeight;
        }
        layoutLabels(true);
      };
      if (probe.complete && probe.naturalWidth) setAR();
      else probe.onload = setAR;
    });

    /* ---------- position state (要件2/3: float 位置 + spring 追従) ---------- */
    var spring = new LS.Spring(0, { stiffness: 70, damping: 16, mass: 1 });
    var pos = 0;               // 現在の描画位置 (float, 層インデックス空間)
    var lastRenderedPos = -1;
    var labelLayerIdx = -1;    // ラベル表示中の層
    var dirty = true;

    function setTarget(t) {
      spring.set(clamp(t, 0, maxPos));
      if (reduced) { spring.jump(spring.target); }
    }

    /* ---------- input ---------- */
    var wheelScale = 0.0016; // 1px のホイール ≒ 0.0016 層ぶん目標を進める
    stage.addEventListener('wheel', function (e) {
      var d = e.deltaY * (e.deltaMode === 1 ? 33 : (e.deltaMode === 2 ? 400 : 1));
      var atStart = spring.target <= 0.0001 && pos <= 0.0001;
      var atEnd = spring.target >= maxPos - 0.0001 && pos >= maxPos - 0.0001;
      if ((atStart && d < 0) || (atEnd && d > 0)) return; // 端ではページ側へ返す
      e.preventDefault();
      setTarget(spring.target + d * wheelScale * Math.max(1, n / 8));
      if (!reduced) spring.kick(d * 0.0035);
    }, { passive: false });

    var drag = null;
    stage.addEventListener('pointerdown', function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('ls-hit')) return;
      drag = { y: e.clientY, target: spring.target, lastY: e.clientY, lastT: performance.now(), vel: 0 };
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var h = stage.clientHeight || 1;
      var perPx = (maxPos * 0.9) / Math.max(120, h);
      var t = clamp(drag.target + (drag.y - e.clientY) * perPx, 0, maxPos);
      var now = performance.now();
      var dt = Math.max(1, now - drag.lastT) / 1000;
      drag.vel = drag.vel * 0.7 + ((t - spring.target) / dt) * 0.3; // 目標位置の速度 (層/秒)
      drag.lastY = e.clientY; drag.lastT = now;
      setTarget(t);
    });
    function endDrag() {
      if (!drag) return;
      if (!reduced && Math.abs(drag.vel) > 0.05) {
        spring.kick(clamp(drag.vel, -14, 14));            // 指を離したら慣性
        setTarget(spring.x + drag.vel * 0.22);
      }
      drag = null;
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    var sliderActive = false;
    slider.addEventListener('pointerdown', function () { sliderActive = true; });
    global.addEventListener('pointerup', function () { sliderActive = false; });
    slider.addEventListener('input', function () {
      setTarget((parseFloat(slider.value) / 1000) * maxPos);
    });

    root.addEventListener('keydown', function (e) {
      var step = 0.2, handled = true;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') setTarget(spring.target + step);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') setTarget(spring.target - step);
      else if (e.key === 'PageDown') setTarget(spring.target + 1);
      else if (e.key === 'PageUp') setTarget(spring.target - 1);
      else if (e.key === 'Home') setTarget(0);
      else if (e.key === 'End') setTarget(maxPos);
      else handled = false;
      if (handled) e.preventDefault();
    });

    /* 端にいる間はタッチスクロールをページへ返す (touch-action は
       ジェスチャ開始時に評価されるため、位置で切り替える) */
    function updateTouchAction() {
      var atEdge = pos <= 0.0001 || pos >= maxPos - 0.0001;
      var want = atEdge ? 'pan-y' : 'none';
      if (stage.style.touchAction !== want) stage.style.touchAction = want;
    }

    /* ---------- rendering ---------- */
    function setSlot(img, src) {
      if (!src) { img.style.display = 'none'; return; }
      img.style.display = '';
      if (img.getAttribute('src') !== src) img.src = src;
    }

    function render() {
      var i = clamp(Math.floor(pos), 0, Math.max(0, n - 2));
      var frac = n > 1 ? clamp(pos - i, 0, 1) : 0;
      var A = layers[i], B = layers[Math.min(i + 1, n - 1)];
      setSlot(baseA, A.img);
      setSlot(baseB, B.img);
      baseB.style.opacity = String(frac);
      Object.keys(overlaySlots).forEach(function (id) {
        var pair = overlaySlots[id];
        if (!systemOn[id]) { pair[0].style.display = 'none'; pair[1].style.display = 'none'; return; }
        setSlot(pair[0], A.overlays && A.overlays[id]);
        setSlot(pair[1], B.overlays && B.overlays[id]);
        pair[1].style.opacity = String(frac);
      });

      // 深さ読み出し (実数を補間)。DOM 書き換えは表示が変わる時だけ。
      var depth = lerp(A.depth, B.depth, frac);
      var near = layers[clamp(Math.round(pos), 0, n - 1)];
      var depthKey = depth.toFixed(1) + '|' + near.id + '|' + lang;
      if (depthKey === render._depthKey) {
        if (!sliderActive) slider.value = String(maxPos ? Math.round((pos / maxPos) * 1000) : 0);
        var ni0 = clamp(Math.round(pos), 0, n - 1);
        if (ni0 !== labelLayerIdx) { labelLayerIdx = ni0; layoutLabels(true); }
        else layoutLabels(false);
        updateTouchAction();
        return;
      }
      render._depthKey = depthKey;
      readout.innerHTML = '';
      var dEl = document.createElement('div');
      var bEl = document.createElement('b');
      bEl.textContent = depth.toFixed(1) + ' ' + unit;
      dEl.appendChild(document.createTextNode(ui('depth') + ' '));
      dEl.appendChild(bEl);
      var nEl = document.createElement('div');
      nEl.className = 'ls-layername';
      nEl.textContent = pick(near.depthLabel) || (ui('layer') + ' ' + (clamp(Math.round(pos), 0, n - 1) + 1));
      readout.appendChild(dEl);
      readout.appendChild(nEl);

      if (!sliderActive) slider.value = String(maxPos ? Math.round((pos / maxPos) * 1000) : 0);

      var nearIdx = clamp(Math.round(pos), 0, n - 1);
      if (nearIdx !== labelLayerIdx) { labelLayerIdx = nearIdx; layoutLabels(true); }
      else layoutLabels(false);
      updateTouchAction();
    }

    /* ---------- labels (SVG 引き出し線 + 簡易衝突回避) ---------- */
    function layoutLabels(rebuild) {
      var W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var layer = layers[labelLayerIdx < 0 ? 0 : labelLayerIdx];
      var dist = Math.abs(pos - (labelLayerIdx < 0 ? 0 : labelLayerIdx));
      var fade = clamp(1.15 - dist * 1.7, 0, 1);
      if (!rebuild && svg.dataset.layer === String(labelLayerIdx) && svg.dataset.lang === lang) {
        svg.style.opacity = String(fade);
        return;
      }
      svg.dataset.layer = String(labelLayerIdx);
      svg.dataset.lang = lang;
      svg.style.opacity = String(fade);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (!layer || !layer.labels || !layer.labels.length || fade <= 0.01) return;

      var items = layer.labels.filter(function (lb) { return !lb.system || systemOn[lb.system]; });
      ['l', 'r'].forEach(function (side) {
        var col = items.filter(function (lb) { return (lb.side || 'r') === side; })
          .map(function (lb) { return { lb: lb, ay: lb.y * H, ly: lb.y * H }; })
          .sort(function (a, b) { return a.ay - b.ay; });
        // 縦方向の簡易衝突回避: 最小間隔 21px を確保して寄せる
        var GAP = 21;
        for (var k = 1; k < col.length; k++) if (col[k].ly < col[k - 1].ly + GAP) col[k].ly = col[k - 1].ly + GAP;
        for (var k2 = col.length - 1; k2 >= 0; k2--) {
          var cap = H - 12 - (col.length - 1 - k2) * GAP;
          if (col[k2].ly > cap) col[k2].ly = cap;
        }
        for (var k3 = 0; k3 < col.length; k3++) if (col[k3].ly < 12 + k3 * GAP) col[k3].ly = 12 + k3 * GAP;

        col.forEach(function (it) {
          var lb = it.lb;
          var sys = lb.system && systems[lb.system];
          var color = sys ? sys.color : '#dfe6ea';
          var ax = lb.x * W, ay = it.ay;
          var lx = side === 'l' ? 10 : W - 10;
          var elbowX = side === 'l' ? Math.max(26, ax - 46) : Math.min(W - 26, ax + 46);
          var g = document.createElementNS(svgNS, 'g');

          var path = document.createElementNS(svgNS, 'path');
          path.setAttribute('d', 'M' + lx + ' ' + it.ly + ' L' + elbowX + ' ' + it.ly + ' L' + ax + ' ' + ay);
          path.setAttribute('fill', 'none');
          path.setAttribute('stroke', color);
          path.setAttribute('stroke-width', '1.4');
          path.setAttribute('opacity', '0.9');
          g.appendChild(path);

          var dotA = document.createElementNS(svgNS, 'circle');
          dotA.setAttribute('cx', ax); dotA.setAttribute('cy', ay);
          dotA.setAttribute('r', '3.4'); dotA.setAttribute('fill', color);
          dotA.setAttribute('stroke', 'rgba(0,0,0,.55)'); dotA.setAttribute('stroke-width', '1');
          g.appendChild(dotA);

          var name = pick(lb.names);
          var text = document.createElementNS(svgNS, 'text');
          text.setAttribute('x', lx);
          text.setAttribute('y', it.ly + 4);
          text.setAttribute('text-anchor', side === 'l' ? 'start' : 'end');
          text.setAttribute('font-size', '12.5');
          text.setAttribute('fill', '#f4f7f9');
          text.setAttribute('stroke', 'rgba(8,10,12,.85)');
          text.setAttribute('stroke-width', '3');
          text.setAttribute('paint-order', 'stroke');
          text.textContent = name;
          g.appendChild(text);

          // タップ判定 (テキストの見かけ幅で矩形を作る)
          var hit = document.createElementNS(svgNS, 'rect');
          var tw = Math.max(34, name.length * 13 + 10);
          hit.setAttribute('x', side === 'l' ? lx - 2 : lx - tw + 2);
          hit.setAttribute('y', it.ly - 10);
          hit.setAttribute('width', tw);
          hit.setAttribute('height', 20);
          hit.setAttribute('fill', 'transparent');
          hit.setAttribute('class', 'ls-hit');
          hit.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
          hit.addEventListener('click', function () {
            if (typeof config.onSelect === 'function') config.onSelect(lb, layer);
          });
          g.appendChild(hit);
          svg.appendChild(g);
        });
      });
    }

    /* ---------- main loop (rAF 駆動) ---------- */
    var frameDts = [];
    var lastT = performance.now();
    var rafId = 0, destroyed = false;
    function loop(now) {
      if (destroyed) return;
      var rawDt = (now - lastT) / 1000;
      var dt = Math.min(0.05, rawDt);
      lastT = now;
      frameDts.push(rawDt * 1000); // 統計は実測 (積分用 dt とは分ける)
      if (frameDts.length > 1200) frameDts.splice(0, frameDts.length - 1200);
      if (reduced) pos = spring.target;
      else pos = spring.update(dt);
      pos = clamp(pos, 0, maxPos);
      if (dirty || Math.abs(pos - lastRenderedPos) > 0.0004 || !spring.settled) {
        render();
        lastRenderedPos = pos;
        dirty = false;
      }
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    var ro = null;
    if (global.ResizeObserver) {
      ro = new ResizeObserver(function () { layoutLabels(true); dirty = true; });
      ro.observe(stage);
    }

    /* ---------- public API ---------- */
    function setSystem(id, on) {
      if (!(id in systemOn)) return;
      systemOn[id] = !!on;
      if (chipEls[id]) chipEls[id].setAttribute('aria-pressed', String(systemOn[id]));
      dirty = true;
      layoutLabels(true);
    }
    var api = {
      ready: ready,
      el: root,
      goToIndex: function (i) { setTarget(i); },
      goToDepth: function (d) {
        var best = 0, bd = Infinity;
        layers.forEach(function (L, i) { var dd = Math.abs(L.depth - d); if (dd < bd) { bd = dd; best = i; } });
        setTarget(best);
      },
      setPosition: function (p) { setTarget(p); }, // float (層インデックス空間)
      getPosition: function () { return pos; },
      getTarget: function () { return spring.target; },
      getDepth: function () {
        var i = clamp(Math.floor(pos), 0, Math.max(0, n - 2));
        var frac = n > 1 ? clamp(pos - i, 0, 1) : 0;
        return lerp(layers[i].depth, layers[Math.min(i + 1, n - 1)].depth, frac);
      },
      getLayerIndex: function () { return clamp(Math.round(pos), 0, n - 1); },
      setSystem: setSystem,
      getSystems: function () { return Object.assign({}, systemOn); },
      setLang: function (l) {
        lang = l;
        root.setAttribute('aria-label', ui('depth'));
        sysLabel.textContent = ui('systems');
        hint.textContent = ui('hint');
        Object.keys(systems).forEach(function (id) {
          var chip = chipEls[id];
          if (chip && chip.lastChild) chip.lastChild.textContent = pick(systems[id].names);
        });
        labelLayerIdx = -2; // ラベル再構築を強制
        dirty = true;
      },
      resetFrameStats: function () { frameDts.length = 0; },
      getFrameStats: function () {
        var dts = frameDts.slice().sort(function (a, b) { return a - b; });
        var sum = frameDts.reduce(function (a, b) { return a + b; }, 0);
        return {
          frames: frameDts.length,
          avgMs: frameDts.length ? sum / frameDts.length : 0,
          p95Ms: dts.length ? dts[Math.floor(dts.length * 0.95)] : 0,
          maxMs: dts.length ? dts[dts.length - 1] : 0
        };
      },
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
        if (ro) ro.disconnect();
        if (container.contains(root)) container.removeChild(root);
      }
    };
    return api;
  }

  global.LayerStack = { create: create };
})(window);
