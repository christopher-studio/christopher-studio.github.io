
/* ============================================================
   Logo integration — the records are working controls, and
   every logo motif moves the way the real thing moves.
   Each record calls the deck's own toggle (__deck.toggle)
   directly from its genuine tap handler: routing the tap
   through a synthetic click on the power button loses the
   user-activation token on WebKit, which left the deck
   spinning in silence on iOS. State is only ever mirrored
   from __deck.state(), so the records can never disagree. Card signature moves preview
   on hover / focus / press — a press still navigates, the
   preview simply rides it. Ambient motion is gated by an
   IntersectionObserver (.inview), entrances run once
   (.entered), and everything honours prefers-reduced-motion.
   ============================================================ */
(function(){
  try{
    var motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var hero = document.getElementById("heroLogo");
    var records = Array.prototype.slice.call(document.querySelectorAll(".logo-record"));
    var pwr = document.getElementById("pwrBtn");
    /* one playback system, three records: the deck is the single source
       of truth — every record reads its state, its spin rate (200 deg/s
       = the CSS 1.8s turn) and its label tone from the desk, never its own */
    var labelEl = document.getElementById("discLabel");
    var ctrlMark = document.getElementById("ctrlWordmark");
    function syncDeck(){
      var st = null;
      try{ st = window.__deck ? window.__deck.state() : null; }catch(e){}
      var on = !!(st && st.playing);
      /* a record turns while the platter turns — including the deck's
         own lazy wind-down after a pause, so all records stop together */
      var turning = on || !!(st && st.vel > 4);
      /* the logo records keep their own black livery for good (user,
         2026-12-03: 「Oのレコードも黒基調にして」) — the deck's label
         colours stay on the desk; a logo record mirrors only the spin
         and the pressed state, never the track's colour */
      records.forEach(function(rec){
        rec.classList.toggle("spinning", turning && motionOk);
        rec.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if(hero) hero.classList.toggle("bgm-playing", on);
      if(ctrlMark) ctrlMark.classList.toggle("bgm-playing", on);
    }
    function deckToggle(){
      /* called synchronously from the record's own trusted tap/key
         handler, so ensureAudio + AudioContext.resume + play() all run
         inside the genuine gesture on every browser, iOS included */
      if(window.__deck && typeof window.__deck.toggle === "function") window.__deck.toggle();
      else if(pwr) pwr.click();
      setTimeout(syncDeck, 80);
    }
    records.forEach(function(rec){
      rec.addEventListener("click", deckToggle);
      rec.addEventListener("keydown", function(e){
        if(e.key === " " || e.key === "Enter"){ e.preventDefault(); deckToggle(); }
      });
    });
    var deck = document.getElementById("deck");
    if(deck && window.MutationObserver)
      new MutationObserver(syncDeck).observe(deck, {attributes:true, attributeFilter:["class"]});
    if(labelEl && window.MutationObserver)
      new MutationObserver(syncDeck).observe(labelEl, {attributes:true, attributeFilter:["class"]});
    setInterval(syncDeck, 700);
    syncDeck();
    var boxes = document.querySelectorAll(".logo-box");
    if(window.IntersectionObserver){
      var io = new IntersectionObserver(function(es){
        es.forEach(function(en){
          en.target.classList.toggle("inview", en.isIntersecting);
          if(en.isIntersecting) en.target.classList.add("entered");
        });
      }, {threshold:.3});
      boxes.forEach(function(b){ io.observe(b); });
    } else {
      boxes.forEach(function(b){ b.classList.add("inview", "entered"); });
    }
    /* the ARCADE shot, on the mark's own shot line: the cue pulls back
       along its axis, strikes, and the 8 runs to the top-left pocket,
       drops, and the scene quietly resets */
    var shotBusy = false;
    function playShot(box){
      if(!motionOk || shotBusy || !box) return;
      var cue = box.querySelector(".mot-cue"), ball = box.querySelector(".mot-ball");
      if(!cue || !ball) return;
      shotBusy = true;
      cue.animate([
        {transform:"translate(0px,0px)"},
        {transform:"translate(5.5px,12.6px)", offset:.42},
        {transform:"translate(-2.6px,-5.9px)", offset:.55},
        {transform:"translate(0px,0px)"}
      ], {duration:900, easing:"ease-in-out"});
      var b = ball.animate([
        {transform:"translate(0px,0px) scale(1)", opacity:1, offset:0},
        {transform:"translate(0px,0px) scale(1)", opacity:1, offset:.33},
        {transform:"translate(-20.2px,-46.7px) scale(1)", opacity:1, offset:.60},
        {transform:"translate(-20.2px,-46.7px) scale(.6)", opacity:.92, offset:.74},
        {transform:"translate(-20.2px,-46.7px) scale(.34)", opacity:0, offset:.86},
        {transform:"translate(0px,0px) scale(1)", opacity:0, offset:.90},
        {transform:"translate(0px,0px) scale(1)", opacity:1, offset:1}
      ], {duration:1500, easing:"cubic-bezier(.4,.1,.6,1)"});
      b.onfinish = function(){ shotBusy = false; };
      setTimeout(function(){ shotBusy = false; }, 1800);
    }
    /* ---------- round 3: the letter engine ----------
       Every letter of the four card logos now has an ambient idle and
       a tap cascade, tuned per logo character (see the round-3 CSS).
       Letters are resolved from the artwork's own structure — glyph
       transform signatures, motif classes, measured boxes — never from
       hand-edited markup, so when a FINAL logo is repulled the motion
       re-attaches itself. One cascade implementation, four tunings;
       pivots are measured per letter and set in view-box units. */
    function q(root, sel){ return Array.prototype.slice.call(root.querySelectorAll(sel)); }
    function userBB(el){
      try{
        var r = el.getBBox();
        if(!r) return null;
        /* Accumulate the element's own + ancestor transforms up to the
           svg root, WITHOUT the viewport (viewBox) transform, so the
           result is in view-box units at any display size. getCTM()
           includes the viewBox transform, which made every measurement
           display-size dependent: the photos claiming thresholds
           (written in view-box units) silently ran in screen pixels and
           claimed the full-width band and string into letter sets —
           harmless while claiming only tagged elements, but once the
           letter engine wraps sets, the band moved after the first
           letters and painted over them. */
        var chain = [], node = el;
        while(node && node.tagName && node.tagName.toLowerCase() !== "svg"){
          chain.unshift(node);
          node = node.parentNode;
        }
        var M = null;
        chain.forEach(function(n){
          if(n.transform && n.transform.baseVal){
            var list = n.transform.baseVal;
            for(var i = 0; i < list.numberOfItems; i++){
              var mtx = list.getItem(i).matrix;
              var dm = new DOMMatrix([mtx.a, mtx.b, mtx.c, mtx.d, mtx.e, mtx.f]);
              M = M ? M.multiply(dm) : dm;
            }
          }
        });
        var cs = [[r.x, r.y], [r.x + r.width, r.y], [r.x, r.y + r.height], [r.x + r.width, r.y + r.height]].map(function(p){
          if(!M) return p;
          return [p[0] * M.a + p[1] * M.c + M.e, p[0] * M.b + p[1] * M.d + M.f];
        });
        var xs = cs.map(function(p){ return p[0]; }), ys = cs.map(function(p){ return p[1]; });
        var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys);
        return { x: x0, y: y0, w: Math.max.apply(null, xs) - x0, h: Math.max.apply(null, ys) - y0 };
      }catch(e){ return null; }
    }
    function unionBB(els){
      var out = null;
      els.forEach(function(el){
        var r = userBB(el); if(!r) return;
        if(!out){ out = { x: r.x, y: r.y, w: r.w, h: r.h }; return; }
        var x1 = Math.max(out.x + out.w, r.x + r.w), y1 = Math.max(out.y + out.h, r.y + r.h);
        out.x = Math.min(out.x, r.x); out.y = Math.min(out.y, r.y); out.w = x1 - out.x; out.h = y1 - out.y;
      });
      return out;
    }
    function tagIdle(els, cls, dur, delay){
      els.forEach(function(el){
        el.classList.add(cls);
        el.style.setProperty("--ldur", dur + "s");
        el.style.setProperty("--ld", delay + "s");
      });
    }
    function setPivot(els, anchor){
      /* fill-box + a relative anchor. CRITICAL: only ever call this on
         wrapper groups (see wrapSet) or other elements whose own
         transform attribute carries NO scale. Both Chromium and WebKit
         mis-resolve a non-zero transform-origin on an element whose own
         transform attribute scales it (every glyph path is
         scale(0.13,-0.13)): the origin is applied in the element's
         pre-scale local units, so the element paints displaced by
         roughly the origin vector divided by the scale — the
         cropped-logo defect of 2026-12-03 (user screenshot: ARCADE
         bottoms cut, PHOTOS "OS" gone, BRAIN fragments). A zero origin
         (a zero-origin letter set) or an unscaled element (the motif groups) is
         unaffected, which is why those always rendered fine. */
      els.forEach(function(el){
        el.style.transformBox = "fill-box";
        el.style.transformOrigin = anchor;
      });
    }
    /* Wrap one letter set's elements in a plain <g class="ltr-set"> so
       idle/cascade motion and pivots attach to the wrapper — an element
       with no transform attribute of its own — while the glyph paths
       inside keep their artwork transforms untouched. The E card group
       (.mot-e-flip) stays outside: it has its own flip mechanism and
       the cascade already gives it the no-scale frames. */
    function wrapSet(els){
      var movable = els.filter(function(el){ return !el.classList.contains("mot-e-flip"); });
      if(!movable.length) return els.slice();
      var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "ltr-set");
      movable[0].parentNode.insertBefore(g, movable[0]);
      movable.forEach(function(el){ g.appendChild(el); });
      var out = [];
      els.forEach(function(el){
        var v = el.classList.contains("mot-e-flip") ? el : g;
        if(out.indexOf(v) === -1) out.push(v);
      });
      return out;
    }
    var LETTER_SETS = {};
    (function buildLetters(){
      /* ARCADE — glyphs pair a red glow underlay with the bone main;
         the C lives in translated groups; motifs with their own
         decided motion (coin, die, knight) stay out of the letter sets */
      var asvg = document.querySelector("svg.logo-arcade");
      if(asvg){
        var glyphs = function(tx){ return q(asvg, 'path[transform^="translate(' + tx + '"]'); };
        var aE = glyphs("494.19"), aFlip = q(asvg, ".mot-e-flip");
        var aSets = [
          { els: glyphs("0.00,100.00") },
          { els: glyphs("103.18") },
          { els: q(asvg, 'g[transform="translate(198.52,0)"]') },
          { els: glyphs("289.79") },
          { els: glyphs("392.97") },
          { els: aE.concat(aFlip) }
        ];
        var aDur = [4.3, 3.8, 4.6, 4.0, 4.4, 3.7], aDel = [-0.7, -2.1, -1.2, -3.0, -0.4, -2.6];
        aSets.forEach(function(L){ L.els = wrapSet(L.els); });
        aSets.forEach(function(L, i){
          tagIdle(L.els, "ltr-a", aDur[i], aDel[i]);
          setPivot(L.els.filter(function(el){ return !el.classList.contains("mot-e-flip"); }), "50% 100%");
        });
        LETTER_SETS.arcade = aSets;
      }
      /* BRAIN — B and R are loose shelf parts; A, I, N are book groups.
         A/I/N already shift and lean (bookshift / booklife), so only
         B and R take the new settle idle; all five join the cascade */
      var bsvg = document.querySelector("svg.logo-brain");
      if(bsvg){
        var bB = [bsvg.querySelector('rect[x="-4.0"]')].concat(q(bsvg, 'path[transform^="translate(-0.75,100"]')).filter(Boolean);
        var bR = [bsvg.querySelector('rect[x="106.0"]')].concat(q(bsvg, 'rect[x="110.0"]'), q(bsvg, 'path[transform^="translate(108.50,100"]')).filter(Boolean);
        var bSets = [
          { els: bB }, { els: bR },
          { els: q(bsvg, ".mot-book-a") }, { els: q(bsvg, ".mot-book-i") }, { els: q(bsvg, ".mot-book") }
        ];
        bSets.forEach(function(L){ L.els = wrapSet(L.els); });
        /* The leaning N book carries its own rotate() attribute; any
           CSS transform-origin on it corrupts its paint in WebKit (the
           2026-12-03 defect), so its rock/settle animations live on the
           wrapper instead (.mot-book-w in the CSS). */
        bSets[4].els.forEach(function(el){ el.classList.add("mot-book-w"); });
        tagIdle(bSets[0].els, "ltr-bn", 11.5, -3.2);
        tagIdle(bSets[1].els, "ltr-bn", 13.2, -7.9);
        [0, 1, 2, 3].forEach(function(i){
          setPivot(bSets[i].els, "50% 100%");
        });
        LETTER_SETS.brain = bSets;
      }
      /* PHOTOS — twelve glyph paths; the camera assembly belongs to P
         by design, and the two O pictures join their O by band */
      var psvg = document.querySelector("svg.logo-photos");
      if(psvg){
        var letters = q(psvg, 'path[transform^="translate("]').map(function(p){
          return { els: [p], tx: parseFloat(p.getAttribute("transform").slice(10)) };
        }).sort(function(a, b){ return a.tx - b.tx; });
        var claimed = new Set();
        letters.forEach(function(L){ L.els.forEach(function(el){ claimed.add(el); }); });
        q(psvg, 'g[transform^="translate(719.53,100)"]').forEach(function(g){ letters[6].els.push(g); claimed.add(g); });
        var bands = letters.map(function(L){ var b = unionBB(L.els); return b ? { x0: b.x - 6, x1: b.x + b.w + 6 } : null; });
        Array.prototype.slice.call(psvg.children).forEach(function(el){
          if(claimed.has(el)) return;
          var tag = el.tagName.toLowerCase();
          if(tag === "defs" || tag === "clippath") return;
          if(el.classList && el.classList.contains("print")) return;
          var b = userBB(el); if(!b) return;
          var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
          if(cy > 105 || b.w > 400) return;
          var idx = -1;
          if(cx >= 650 && cx <= 825) idx = 6;
          else bands.forEach(function(bd, i){ if(bd && cx >= bd.x0 && cx <= bd.x1) idx = i; });
          if(idx < 0){
            var best = 1e9;
            bands.forEach(function(bd, i){ if(!bd) return; var d = cx < bd.x0 ? bd.x0 - cx : (cx > bd.x1 ? cx - bd.x1 : 0); if(d < best){ best = d; idx = i; } });
            if(best > 40) idx = -1;
          }
          if(idx >= 0){ letters[idx].els.push(el); claimed.add(el); }
        });
        var pDur = [6.1, 6.8, 5.7, 7.3, 6.4, 5.9, 7.0, 6.6, 5.8, 7.5, 6.2, 6.9];
        letters.forEach(function(L, i){
          L.els = wrapSet(L.els);
          tagIdle(L.els, "ltr-p", pDur[i], -(i * 0.9 % 5).toFixed(1));
          setPivot(L.els, "50% 0%");
        });
        LETTER_SETS.photos = letters;
      }
    })();
    /* one cascade, three tunings — spring keyframes with per-frame
       easings from the house tokens (easeOutBack family for play) */
    var CASC = {
      arcade: function(){
        return { dur: 640, stagger: 55,
          frames: [
            { translate: "0px 0px", scale: "1 1", easing: "cubic-bezier(.3,1.35,.45,1)" },
            { translate: "0px -7px", scale: "0.96 1.05", offset: 0.34, easing: "cubic-bezier(.3,1.18,.45,1)" },
            { translate: "0px 0px", scale: "1.06 0.92", offset: 0.6, easing: "cubic-bezier(.25,.9,.3,1)" },
            { translate: "0px -2.2px", scale: "0.99 1.01", offset: 0.8, easing: "ease-out" },
            { translate: "0px 0px", scale: "1 1", offset: 1 }
          ],
          framesNS: [
            { translate: "0px 0px", easing: "cubic-bezier(.3,1.35,.45,1)" },
            { translate: "0px -7px", offset: 0.34, easing: "cubic-bezier(.3,1.18,.45,1)" },
            { translate: "0px 0px", offset: 0.6, easing: "cubic-bezier(.25,.9,.3,1)" },
            { translate: "0px -2.2px", offset: 0.8, easing: "ease-out" },
            { translate: "0px 0px", offset: 1 }
          ] };
      },
      brain: function(i){
        if(i === 4) return { dur: 950, stagger: 80, frames: [
          { translate: "0px 0px", easing: "cubic-bezier(.3,1.2,.4,1)" },
          { translate: "2.4px 0px", offset: 0.3, easing: "cubic-bezier(.3,1.1,.4,1)" },
          { translate: "-0.9px 0px", offset: 0.58, easing: "ease-out" },
          { translate: "0px 0px", offset: 1 }
        ] };
        return { dur: 950, stagger: 80, frames: [
          { rotate: "0deg", easing: "cubic-bezier(.3,1.2,.4,1)" },
          { rotate: "-1.7deg", offset: 0.3, easing: "cubic-bezier(.3,1.1,.4,1)" },
          { rotate: "0.8deg", offset: 0.55, easing: "ease-out" },
          { rotate: "-0.35deg", offset: 0.76 },
          { rotate: "0deg", offset: 1 }
        ] };
      },
      photos: function(){
        return { dur: 950, stagger: 45, frames: [
          { rotate: "0deg", easing: "cubic-bezier(.3,1.25,.4,1)" },
          { rotate: "-2.7deg", offset: 0.32, easing: "cubic-bezier(.3,1.1,.4,1)" },
          { rotate: "1.6deg", offset: 0.58, easing: "ease-out" },
          { rotate: "-0.7deg", offset: 0.78 },
          { rotate: "0deg", offset: 1 }
        ] };
      }
    };
    var cascadeBusy = {}, cascadeCounts = {};
    function runCascade(name){
      if(!motionOk || !name) return;
      var sets = LETTER_SETS[name];
      if(!sets) return;
      if(cascadeBusy[name]) cascadeBusy[name].forEach(function(a){ try{ a.cancel(); }catch(e){} });
      var anims = [];
      sets.forEach(function(L, i){
        var spec = CASC[name](i);
        L.els.forEach(function(el){
          var frames = (spec.framesNS && el.classList.contains("mot-e-flip")) ? spec.framesNS : spec.frames;
          anims.push(el.animate(frames, { duration: spec.dur, delay: i * spec.stagger, easing: "linear", fill: "none" }));
        });
      });
      cascadeBusy[name] = anims;
      cascadeCounts[name] = (cascadeCounts[name] || 0) + 1;
    }
    /* the U is a pixel Pac-Man (user, 2026-12-03): it chomps like the
       sprite — frames snap, they never morph. Two chomps, a breath,
       two chomps, then a long rest on the open frame; both wordmark
       copies snap together. Reduced motion never starts the driver:
       the open frame simply stands. */
    var pixUs = q(document, ".pix-u");
    function pixFrame(f){
      pixUs.forEach(function(g){
        q(g, ".pix-u-f").forEach(function(p){ p.style.display = (+p.getAttribute("data-f") === f) ? "" : "none"; });
      });
    }
    function pixCycle(){
      if(!motionOk) return;
      var heroBox = hero ? hero.querySelector(".logo-box") : null;
      var anyIn = (heroBox && heroBox.classList.contains("inview")) || (ctrlMark && ctrlMark.classList.contains("inview"));
      if(anyIn && !document.hidden){
        var seq = [1, 2, 1, 0, 1, 2, 1, 0], t = 0;
        seq.forEach(function(f){ setTimeout(function(){ pixFrame(f); }, t); t += 95; });
        setTimeout(pixCycle, 760 + 3400 + Math.random() * 2600);
      } else {
        setTimeout(pixCycle, 1500);
      }
    }
    if(pixUs.length && motionOk) setTimeout(pixCycle, 2400);
    /* the mark blinks (user, 2026-12-03): the disc character's single
       eye — and only the eye — snaps shut and springs open again,
       160 ms a blink, every 3.5–6 s at a randomised interval, with a
       double-blink about one time in five. The eye starts open;
       reduced motion never starts the driver. */
    var markEye = (function(){
      var svg = document.querySelector("svg.logo-christopher");
      return svg ? svg.querySelector('circle[cx="303"][cy="302"]') : null;
    })();
    if(markEye){
      markEye.style.transformBox = "fill-box";
      markEye.style.transformOrigin = "center";
    }
    var blinkCount = 0;
    function blinkOnce(){
      if(!markEye || !motionOk) return;
      markEye.animate([
        { scale: "1 1", easing: "cubic-bezier(.3,1.4,.4,1)" },
        { scale: "1 0.08", offset: 0.45, easing: "cubic-bezier(.25,.9,.3,1)" },
        { scale: "1 1", offset: 1 }
      ], { duration: 160, fill: "none" });
      blinkCount++;
    }
    function blinkCycle(){
      if(!motionOk) return;
      var heroBox = hero ? hero.querySelector(".logo-box") : null;
      if(heroBox && heroBox.classList.contains("inview") && !document.hidden){
        blinkOnce();
        if(Math.random() < 0.2) setTimeout(blinkOnce, 300);
        setTimeout(blinkCycle, 3500 + Math.random() * 2500);
      } else {
        setTimeout(blinkCycle, 1500);
      }
    }
    if(markEye && motionOk) setTimeout(blinkCycle, 2600);

    document.querySelectorAll(".card").forEach(function(card){
      var box = card.querySelector(".logo-box");
      if(!box) return;
      var t = null;
      function fire(){
        if(!motionOk) return;
        box.classList.remove("sig");
        void box.offsetWidth;
        box.classList.add("sig");
        if(box.querySelector(".mot-cue")) playShot(box);
        if(box.querySelector(".coin-flip")){ setTimeout(flipCoin, 200); setTimeout(tumbleDie, 450); setTimeout(flipE, 700); }
        runCascade(box.getAttribute("data-logo"));
        clearTimeout(t);
        t = setTimeout(function(){ box.classList.remove("sig"); }, 1700);
      }
      card.addEventListener("pointerenter", fire);
      card.addEventListener("focusin", fire);
      card.addEventListener("pointerdown", fire);
    });
    var abox = document.querySelector(".tilt-a .logo-box");
    if(abox && window.IntersectionObserver){
      var io2 = new IntersectionObserver(function(es){
        es.forEach(function(en){
          if(en.isIntersecting){ setTimeout(function(){ playShot(abox); }, 700); setTimeout(flipCoin, 1900); setTimeout(tumbleDie, 3500); setTimeout(flipE, 5300); io2.disconnect(); }
        });
      }, {threshold:.4});
      io2.observe(abox);
    }
    /* the cue shot replays on a slow cycle while the card is on screen */
    var shotVisible = false;
    if(abox && window.IntersectionObserver){
      new IntersectionObserver(function(es){
        es.forEach(function(en){ shotVisible = en.isIntersecting; });
      }, {threshold:.35}).observe(abox);
    }
    setInterval(function(){
      if(motionOk && shotVisible && !document.hidden){
        playShot(abox);
        setTimeout(flipCoin, 2300); setTimeout(tumbleDie, 4400); setTimeout(flipE, 6500);
      }
    }, 9500);
    /* the A1 coin toss, the R die and the E card flip — all JS-driven so
       every landing is truly random: the coin picks its face per toss,
       the die picks 1-6 per tumble, the E turns like a real card (snap
       past 180, settle, hold, turn back). Faces are flat counter-rotated
       images swapped at the edge-on moment by a transform watcher. */
    function watchFaces(anim, el, frontEl, backEl, done){
      var last = null, finished = false;
      (function tick(){
        if(finished) return;
        if(!anim || anim.playState === "finished" || anim.playState === "idle"){
          finished = true; if(done) done(); return;
        }
        var t = getComputedStyle(el).transform, m11 = 1, nums = null;
        if(t && t !== "none"){
          nums = t.match(/matrix3d\(([^)]+)\)/);
          if(nums) m11 = parseFloat(nums[1].split(",")[0]);
          else { nums = t.match(/matrix\(([^)]+)\)/); if(nums) m11 = parseFloat(nums[1].split(",")[0]); }
        }
        var face = m11 >= 0 ? "front" : "back";
        if(face !== last){
          last = face;
          if(frontEl) frontEl.style.display = face === "front" ? "block" : "none";
          if(backEl) backEl.style.display = face === "back" ? "block" : "none";
        }
        requestAnimationFrame(tick);
      })();
    }
    var coinAnim = null, coinAngle = 0, coinFace = "front", coinFlips = 0;
    function flipCoin(){
      if(!motionOk || coinAnim || !abox) return;
      var flip = abox.querySelector(".coin-flip");
      if(!flip) return;
      var front = flip.querySelector(".coin-front"), back = flip.querySelector(".coin-back");
      var target = Math.random() < 0.5 ? "front" : "back";
      var targetMod = target === "front" ? 0 : 180;
      var cur = ((coinAngle % 360) + 360) % 360;
      var delta = ((targetMod - cur) % 360 + 360) % 360;
      var from = coinAngle, to = coinAngle + 720 + delta;
      coinAngle = to;
      coinAnim = flip.animate([
        { transform: "rotateY(" + from + "deg)" },
        { transform: "rotateY(" + to + "deg)" }
      ], { duration: 1150, easing: "cubic-bezier(.22,.9,.3,1)", fill: "forwards" });
      watchFaces(coinAnim, flip, front, back, function(){ coinFace = target; coinFlips++; coinAnim = null; });
    }
    var dieAnim = null, dieFace = 5, dieTumbles = 0;
    function showDieFace(f){
      if(!abox) return;
      abox.querySelectorAll(".die-face").forEach(function(g){
        g.style.display = (+g.getAttribute("data-face") === f) ? "" : "none";
      });
      dieFace = f;
    }
    function tumbleDie(){
      if(!motionOk || dieAnim || !abox) return;
      var t = abox.querySelector(".die-tumble");
      if(!t) return;
      var target = 1 + Math.floor(Math.random() * 6);
      dieAnim = t.animate([
        { transform: "rotateY(0deg) rotate(0deg)" },
        { transform: "rotateY(680deg) rotate(9deg)", offset: .55 },
        { transform: "rotateY(720deg) rotate(0deg)" }
      ], { duration: 900, easing: "cubic-bezier(.25,.8,.3,1)", fill: "forwards" });
      setTimeout(function(){ if(dieAnim) showDieFace(1 + Math.floor(Math.random() * 6)); }, 320);
      setTimeout(function(){ if(dieAnim) showDieFace(target); }, 600);
      dieAnim.onfinish = function(){ showDieFace(target); dieTumbles++; dieAnim = null; };
    }
    var eAnim = null, eFace = "front", eFlips = 0;
    function flipE(){
      if(!motionOk || eAnim || !abox) return;
      var flip = abox.querySelector(".mot-e-flip");
      if(!flip) return;
      var front = flip.querySelector(".e-face-front"), back = flip.querySelector(".e-face-back");
      if(!front || !back) return;
      eAnim = flip.animate([
        { transform: "rotateY(0deg)", offset: 0 },
        { transform: "rotateY(196deg)", offset: .40 },
        { transform: "rotateY(180deg)", offset: .50 },
        { transform: "rotateY(180deg)", offset: .60 },
        { transform: "rotateY(-14deg)", offset: .93 },
        { transform: "rotateY(0deg)", offset: 1 }
      ], { duration: 1300, easing: "ease-in-out", fill: "forwards" });
      watchFaces(eAnim, flip, front, back, function(){ eFace = "front"; eFlips++; eAnim = null; });
    }
    /* the mark sings: drawn eighth/quarter/beamed notes drift out of the
       disc's mouth, up the open channel between the mark and the script
       (flight zone x 640-790 — clear of the script at x>=850 and of the
       STUDIO row at y>=379), swaying as they rise. The deck stays the
       source of truth: while BGM plays (hero carries .bgm-playing) the
       spawns come faster and the sway opens up. Reduced motion: the
       spawner never runs — no notes at all. */
    var NOTE_GLYPHS = [
      '<ellipse cx="-5.5" cy="10.5" rx="7.5" ry="5.4" transform="rotate(-18 -5.5 10.5)"/><rect x="0" y="-16" width="2.6" height="25" rx="1"/><path d="M2.6,-16 C 9,-14 13,-9 12.5,-2 C 9,-8 5,-9.5 2.6,-10.5 Z"/>',
      '<ellipse cx="-5.5" cy="10.5" rx="7.5" ry="5.4" transform="rotate(-18 -5.5 10.5)"/><rect x="0" y="-16" width="2.6" height="25" rx="1"/>',
      '<ellipse cx="-13" cy="11" rx="7" ry="5" transform="rotate(-18 -13 11)"/><ellipse cx="11" cy="8" rx="7" ry="5" transform="rotate(-18 11 8)"/><rect x="-7.2" y="-14" width="2.6" height="24" rx="1"/><rect x="16.8" y="-17" width="2.6" height="24" rx="1"/><path d="M-7.2,-14 L19.4,-17 L19.4,-9.8 L-7.2,-6.8 Z"/>'
    ];
    var notesLayer = hero ? hero.querySelector(".song-notes") : null;
    var notesAlive = 0, noteTimer = null;
    function deckPlaying(){ return !!(hero && hero.classList.contains("bgm-playing")); }
    function spawnNote(backdate){
      if(!notesLayer || notesAlive >= 4) return;
      var playing = deckPlaying();
      var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "song-note");
      g.setAttribute("fill", "#161616");
      g.setAttribute("opacity", "0");
      g.innerHTML = '<g transform="scale(2.3)">' + NOTE_GLYPHS[Math.floor(Math.random() * NOTE_GLYPHS.length)] + "</g>";
      notesLayer.appendChild(g);
      notesAlive++;
      var dur = 3800 + Math.random() * 1200;
      var swayAmp = (playing ? 20 : 13) + Math.random() * 6;
      var phase = Math.random() * Math.PI * 2;
      var drift = 85 + Math.random() * 40;
      var rise = 275 + Math.random() * 45;
      var x0 = 578, y0 = 398, frames = [], steps = 6;
      for(var i = 0; i <= steps; i++){
        var p = i / steps;
        var x = x0 + drift * p + Math.sin(phase + p * Math.PI * 2.2) * swayAmp * Math.sin(p * Math.PI);
        var y = y0 - rise * p;
        var rot = Math.sin(phase + p * Math.PI * 2.2) * 13;
        var op = p < 0.14 ? p / 0.14 : (p > 0.68 ? 1 - (p - 0.68) / 0.32 : 1);
        frames.push({ transform: "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + rot.toFixed(1) + "deg)", opacity: +op.toFixed(2), offset: p });
      }
      var anim = g.animate(frames, { duration: dur, easing: "linear", fill: "both" });
      if(backdate) anim.startTime = document.timeline.currentTime - backdate;
      anim.onfinish = function(){ if(g.parentNode) g.remove(); notesAlive--; };
    }
    function notesLoop(){
      if(!notesLayer) return;
      var heroBox = hero.querySelector(".logo-box");
      if(motionOk && !document.hidden && (!heroBox || heroBox.classList.contains("inview"))) spawnNote(0);
      noteTimer = setTimeout(notesLoop, deckPlaying() ? 1400 + Math.random() * 500 : 2300 + Math.random() * 700);
    }
    if(notesLayer && motionOk){
      spawnNote(1100); spawnNote(2500);
      noteTimer = setTimeout(notesLoop, 1600);
    }
    /* the grand opening: one composed performance per load; when the
       class comes off, the ambient loops own the logo (reduced motion
       never adds the class — the logo simply starts settled) */
    if(motionOk && hero){
      hero.classList.add("opening");
      setTimeout(function(){ hero.classList.remove("opening"); }, 3450);
    }
    window.__logos = {
      sync: syncDeck,
      shot: function(){ playShot(abox); },
      flipCoin: flipCoin, tumbleDie: tumbleDie, flipE: flipE,
      cascade: runCascade, pixFrame: pixFrame, blink: blinkOnce,
      rects: function(name){
        var sets = LETTER_SETS[name] || [];
        return sets.map(function(L){
          var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
          L.els.forEach(function(el){
            var r = el.getBoundingClientRect();
            if(r.width === 0 && r.height === 0) return;
            x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top);
            x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
          });
          return [x0, y0, x1, y1].map(function(v){ return +v.toFixed(1); });
        });
      },
      state: function(){
        var first = records[0] || null;
        var lab = first ? (first.querySelector(".rec-label") || first.querySelector('circle[cx="1688.5"]')) : null;
        return { motionOk: motionOk, hasRecord: !!first, recordCount: records.length,
                 spinning: records.some(function(r){ return r.classList.contains("spinning"); }),
                 opening: hero ? hero.classList.contains("opening") : false,
                 tone: labelEl ? labelEl.className : null,
                 oLabelFill: lab ? lab.getAttribute("fill") : null,
                 coinFace: coinFace, coinFlips: coinFlips,
                 notesAlive: notesAlive,
                 dieFace: dieFace, dieTumbles: dieTumbles,
                 eFace: eFace, eFlips: eFlips,
                 eFaces: abox ? (abox.querySelector(".mot-e-flip") ? 2 : 0) : 0,
                 letters: Object.keys(LETTER_SETS).reduce(function(acc, k){ acc[k] = LETTER_SETS[k].map(function(L){ return L.els.length; }); return acc; }, {}),
                 cascades: cascadeCounts,
                 pixU: pixUs.length,
                 markBlink: blinkCount,
                 boxes: document.querySelectorAll(".logo-box").length };
      }
    };
    /* Studio C — the pour (2026-12-05 phase 1). Attribute writes only:
       no CSS transforms on SVG internals (the WebKit-fragile class) and
       no WAAPI on SVG children. A bottle beside the coupe lifts, tilts
       over the bowl and pours — the liquid level in the glass rises —
       then the bottle goes home and the drink slowly settles back to
       the low mark, so the 12s loop is seamless. Runs only while the
       card is on screen; reduced motion never starts it (the markup's
       rest pose is the static logo). */
    var ckBox = document.querySelector('[data-logo="cocktails"]');
    if (ckBox && motionOk) {
      var ckBottle = ckBox.querySelector(".ck-bottle"),
          ckStream = ckBox.querySelector(".ck-stream"),
          ckLiq = ckBox.querySelector(".ck-liquid"),
          ckFizz = ckBox.querySelectorAll(".ck-fizz");
      if (ckBottle && ckStream && ckLiq) {
        var CK_LOOP = 12000, ckT0 = null;
        var CK_REST = { x: 232, y: 30, a: 0 }, CK_POUR = { x: 273, y: 24, a: 128 };
        var CK_LOW = .35, CK_HIGH = .93;
        function ckEase(t){ return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
        function ckMix(a, b, t){ return a + (b - a) * t; }
        function ckLiquid(level, sway) {
          var surfY = 54 - level * 15.5;
          var yl = surfY - sway, yr = surfY + sway;
          var wl = 24 * (54 - yl) / 18, wr = 24 * (54 - yr) / 18;
          ckLiq.setAttribute("d", "M" + (280 - wl).toFixed(1) + " " + yl.toFixed(1) + " L" + (280 + wr).toFixed(1) + " " + yr.toFixed(1) + " L280 54 Z");
          return surfY;
        }
        function ckFrame(now) {
          requestAnimationFrame(ckFrame);
          if (document.hidden || !ckBox.classList.contains("inview")) { ckT0 = null; return; }
          if (!ckT0) ckT0 = now;
          var t = (now - ckT0) % CK_LOOP;
          var pose = CK_REST, level = CK_LOW, sway = 0, pouring = 0;
          if (t < 1200) { /* calm rest */ }
          else if (t < 2400) {
            var k = ckEase((t - 1200) / 1200);
            pose = { x: ckMix(CK_REST.x, CK_POUR.x, k), y: ckMix(CK_REST.y, CK_POUR.y, k), a: ckMix(0, CK_POUR.a, k) };
          }
          else if (t < 5400) {
            pose = CK_POUR;
            pouring = Math.min(1, (t - 2400) / 250);
            level = CK_LOW + (CK_HIGH - CK_LOW) * ckEase((t - 2400) / 3000);
          }
          else if (t < 6600) {
            var k2 = ckEase((t - 5400) / 1200);
            pose = { x: ckMix(CK_POUR.x, CK_REST.x, k2), y: ckMix(CK_POUR.y, CK_REST.y, k2), a: ckMix(CK_POUR.a, 0, k2) };
            level = CK_HIGH;
          }
          else {
            level = CK_HIGH - (CK_HIGH - CK_LOW) * ckEase(Math.min(1, (t - 6600) / 4200));
            sway = Math.sin((t - 6600) / 300) * .7 * Math.max(0, 1 - (t - 6600) / 3000);
          }
          ckBottle.setAttribute("transform", "translate(" + pose.x.toFixed(1) + " " + pose.y.toFixed(1) + ") rotate(" + pose.a.toFixed(1) + ")");
          var surfY = ckLiquid(level, sway);
          if (pouring > 0) {
            ckStream.setAttribute("d", "M" + (CK_POUR.x - 1.1) + " " + (CK_POUR.y + 1) + " L" + (CK_POUR.x + 1.1) + " " + (CK_POUR.y + 1) + " L281.6 " + surfY.toFixed(1) + " L278.4 " + surfY.toFixed(1) + " Z");
            ckStream.setAttribute("opacity", (0.92 * pouring).toFixed(2));
            for (var i = 0; i < ckFizz.length; i++) {
              var ph = ((now / 700) + i * .5) % 1;
              ckFizz[i].setAttribute("cx", 280 + (i ? 5 : -4));
              ckFizz[i].setAttribute("cy", (53 - ph * Math.max(1, 51 - surfY)).toFixed(1));
              ckFizz[i].setAttribute("opacity", (0.85 * pouring * (1 - ph)).toFixed(2));
            }
          } else {
            ckStream.setAttribute("opacity", "0");
            for (var j = 0; j < ckFizz.length; j++) ckFizz[j].setAttribute("opacity", "0");
          }
        }
        requestAnimationFrame(ckFrame);
      }
    }
  }catch(e){ /* decoration only — never break the door */ }
})();
