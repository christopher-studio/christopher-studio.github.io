
/* ============================================================
   The desk turntable — an album that really plays.
   Five generated studio-BGM tracks live at portal-bgm/ as
   record sleeves in a rail beside the platter. Drag the vinyl
   to spin it (inertia + friction, single-pointer capture,
   touch-action:none on the disc only). Tap the record or the
   power button to drop the needle: the tonearm swings in, the
   platter spins up to 33 1/3, and the current track plays with
   its playbackRate glued to the platter speed — drag the record
   and the pitch bends; let it wind down and the music dies away.
   Picking a sleeve crossfades: the tonearm stays down, the old
   track sinks and the new one rises (no hard cuts). A track
   that fails to load is skipped silently to the next; if every
   track fails, the deck keeps spinning in silent mode. Audio
   loads lazily per selection, never cold-autoplays — but a
   session the listener already started is resumed across
   rooms: track, position, volume, mood and the sleep deadline
   ride localStorage "studio-bgm-v1", shared with the room
   pages' mini deck (BGM-SNIPPET.html). The waveform and the VU
   ladders are driven by a WebAudio analyser fed AFTER the
   master volume, so what you see is the signal you hear; in
   silent mode the VU keeps its cheap amplitude fake and the
   waveform honestly rests. The rightmost console fader is the
   master volume — drag it. Extras on the desk: a sleep timer
   that fades the music out, mood buttons (focus / relax /
   work) that lean the selection and tint the room, a
   time-of-day lean for the first pick of the day, a whisper of
   wow & flutter on the rate, and a Vancouver clock + weather
   line on the console.
   ============================================================ */
(function(){
  try{
    var deck = document.getElementById("deck");
    var disc = document.getElementById("disc");
    if(!deck || !disc) return;
    var btn = document.getElementById("pwrBtn");
    var stateEl = document.getElementById("deckState");
    var lamp = document.getElementById("onairLamp");
    var armTrack = document.getElementById("armTrack");
    var labelEl = document.getElementById("discLabel");
    var labelName = document.getElementById("labelName");
    var titleEl = document.getElementById("deckTitle");
    var lcdEl = document.getElementById("lcdText");
    var sleevesEl = document.getElementById("sleeves");
    var sleeveEls = sleevesEl ? sleevesEl.querySelectorAll(".sleeve") : [];
    var yr = document.getElementById("yr");
    if(yr) yr.textContent = new Date().getFullYear();
    var wavePath = document.getElementById("wavePath");
    var waveFill = document.getElementById("waveFill");
    var wavePk1 = document.getElementById("wavePk1");
    var wavePk2 = document.getElementById("wavePk2");
    var fadersSvg = document.getElementById("fadersSvg");
    var volKnob = document.getElementById("volKnob");
    var sleepBtn = document.getElementById("sleepBtn");
    var airEl = document.getElementById("deckAir");
    var clockEl = document.getElementById("studioClock");
    var moodBtns = document.querySelectorAll(".dctl.mood");

    /* the album: five generated studio-BGM tracks */
    var TRACKS = [
      { file: "https://christopher-studio-assets.pages.dev/portal-bgm/track1-chiptune.mp3",   title: "CHIPTUNE PLAYFUL",    short: "CHIPTUNE",   tone: "tone-1", art: "https://christopher-studio-assets.pages.dev/portal-bgm/jackets/jacket-1-chiptune.webp" },
      { file: "https://christopher-studio-assets.pages.dev/portal-bgm/track2-funk.mp3",       title: "FUNK UPBEAT",         short: "FUNK",       tone: "tone-2", art: "https://christopher-studio-assets.pages.dev/portal-bgm/jackets/jacket-2-funk.webp" },
      { file: "https://christopher-studio-assets.pages.dev/portal-bgm/track3-ambient.mp3",    title: "WONDER AMBIENT",      short: "AMBIENT",    tone: "tone-3", art: "https://christopher-studio-assets.pages.dev/portal-bgm/jackets/jacket-3-ambient.webp" },
      { file: "https://christopher-studio-assets.pages.dev/portal-bgm/track4-bossa.mp3",      title: "CAFE BOSSA",          short: "BOSSA",      tone: "tone-4", art: "https://christopher-studio-assets.pages.dev/portal-bgm/jackets/jacket-4-bossa.webp" },
      { file: "https://christopher-studio-assets.pages.dev/portal-bgm/track5-orchestral.mp3", title: "ORCHESTRAL ADVENTURE", short: "ORCHESTRAL", tone: "tone-5", art: "https://christopher-studio-assets.pages.dev/portal-bgm/jackets/jacket-5-orchestral.webp" }
    ];
    var KEY = "studio-bgm-v1";
    function loadState(){
      try{ var s = JSON.parse(localStorage.getItem(KEY) || "null"); if(s && typeof s === "object") return s; }catch(e){}
      return null;
    }
    var S = loadState();
    var hasSave = !!S;
    S = S || {};
    function vanHour(){
      try{
        var p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Vancouver", hour: "numeric", hour12: false }).formatToParts(new Date());
        for(var i = 0; i < p.length; i++) if(p[i].type === "hour") return parseInt(p[i].value, 10) % 24;
      }catch(e){}
      return new Date().getHours();
    }
    function dayBand(){
      var h = vanHour();
      if(h >= 5 && h < 11) return { name: "MORNING", lean: 2 };  /* 2026-12-06: T1 chiptune is manual-pick only; mornings lean ambient */
      if(h >= 11 && h < 17) return { name: "DAYTIME", lean: 1 };
      if(h >= 17 && h < 22) return { name: "EVENING", lean: 3 };
      return { name: "LATE NIGHT", lean: 2 };
    }
    var current = (typeof S.track === "number" && S.track >= 0 && S.track < TRACKS.length) ? S.track : dayBand().lean;
    var vol = (typeof S.vol === "number") ? Math.min(1, Math.max(0, S.vol)) : 0.85;
    var mood = S.mood || "";
    var sleepEndsAt = S.sleepEndsAt || 0;
    var resumePos = (S.playing && typeof S.pos === "number" && S.pos > 1) ? S.pos : 0;
    var needResume = !!S.playing;
    var failed = [false, false, false, false, false];

    var TARGET = 200;                 /* deg/sec at 33 1/3 rpm */
    var angle = 0, vel = 0;           /* platter angle / angular velocity */
    var playing = false;
    var dragging = false, dragId = null;
    var lastPtrA = 0, lastPtrT = 0, downT = 0, movedTotal = 0;
    var raf = null, lastFrame = 0;
    var audioFailed = false, actx = null, analyser = null, freq = null, tdom = null;
    var volGain = null, sleepGain = null, sleepMul = 1;
    var phase = "";
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var ladL = document.querySelectorAll("#ladL .seg");
    var ladR = document.querySelectorAll("#ladR .seg");
    var litL = -1, litR = -1, vuL = 0, vuR = 0;
    var wowT = 0, levelNow = 0, meterPeak = 0, meterDev = 0;
    var WAVE_N = 56, wavePts = [];
    for(var wi = 0; wi < WAVE_N; wi++) wavePts.push(0);

    /* two slots crossfade into one chain:
       slot gain -> sleep gain -> master volume -> analyser -> out.
       The analyser sits after the volume, so the VU and the
       waveform show the level the room actually hears. */
    function makeSlot(){
      var el = new Audio();
      el.loop = true; el.preload = "auto";
      try{ el.preservesPitch = false; }catch(e){}
      try{ el.mozPreservesPitch = false; }catch(e){}
      try{ el.webkitPreservesPitch = false; }catch(e){}
      var slot = { el: el, g: null, gain: 0, gainT: 0, track: -1, fading: false };
      el.addEventListener("error", function(){ onSlotError(slot); });
      return slot;
    }
    var slots = [makeSlot(), makeSlot()];
    var act = 0;
    function slotAudio(){ return slots[act].el; }
    function hasAudio(){ return slots[0].track !== -1 || slots[1].track !== -1; }
    function loadSlot(slot, i){
      slot.track = i;
      try{ slot.el.src = TRACKS[i].file; }catch(e){}
    }
    function applySlotGain(slot){
      var v = slot.gain * sleepMul;
      if(slot.g){ try{ slot.g.gain.value = v; }catch(e){} }
      else { try{ slot.el.volume = Math.min(1, Math.max(0, v * vol)); }catch(e){} }
    }
    function onSlotError(slot){
      if(slot.track === -1) return;
      if(slot.track !== current) return;      /* a fading stranger's error is not ours */
      if(slot.el.src.indexOf(TRACKS[slot.track].file) === -1) return;
      failed[slot.track] = true;
      if(sleeveEls[slot.track]) sleeveEls[slot.track].classList.add("is-dead");
      var nxt = nextAlive(current);
      if(nxt === -1){
        audioFailed = true;
        refreshPhase();
        return;
      }
      selectTrack(nxt);
    }
    function ensureAudio(){
      if(hasAudio() || audioFailed) return;
      try{
        try{
          var AC = window.AudioContext || window.webkitAudioContext;
          if(AC){
            actx = new AC();
            analyser = actx.createAnalyser();
            analyser.fftSize = 2048;
            analyser.smoothingTimeConstant = 0.55;
            freq = new Uint8Array(analyser.frequencyBinCount);
            tdom = new Uint8Array(analyser.fftSize);
            volGain = actx.createGain(); volGain.gain.value = vol;
            sleepGain = actx.createGain(); sleepGain.gain.value = 1;
            sleepGain.connect(volGain); volGain.connect(analyser); analyser.connect(actx.destination);
          }
        }catch(e){ actx = null; analyser = null; }
        for(var i = 0; i < 2; i++){
          var slot = slots[i];
          if(actx){
            try{
              var srcNode = actx.createMediaElementSource(slot.el);
              slot.g = actx.createGain(); slot.g.gain.value = 0;
              srcNode.connect(slot.g); slot.g.connect(sleepGain);
            }catch(e){ slot.g = null; }
          }
        }
        for(var vi = 0; vi < 2; vi++){ try{ slots[vi].el.volume = 1; }catch(e){} }
        slots[act].gain = 1; slots[act].gainT = 1;
        loadSlot(slots[act], current);
        if(resumePos > 1){
          var rp = resumePos;
          var el0 = slots[act].el;
          var doSeek = function(){ try{ el0.currentTime = rp; }catch(e){} };
          if(el0.readyState >= 1) doSeek();
          else el0.addEventListener("loadedmetadata", doSeek, { once: true });
        }
        applySlotGain(slots[0]); applySlotGain(slots[1]);
      }catch(e){ audioFailed = true; }
    }

    function setPhase(p){
      if(p === phase) return;
      phase = p;
      if(stateEl) stateEl.textContent = p;
    }
    function refreshPhase(){
      if(needResume && playing) setPhase("TAP TO RESUME · " + TRACKS[current].short);
      else if(audioFailed && playing) setPhase("NOW PLAYING · SILENT — NO AUDIO FILE");
      else if(audioFailed && vel > 2) setPhase("SILENT SPIN · SIDE A");
      else if(playing && vel < TARGET * 0.82) setPhase("SPINNING UP · SIDE A");
      else if(playing) setPhase("NOW PLAYING · " + TRACKS[current].short);
      else if(vel > 2) setPhase("WINDING DOWN · SIDE A");
      else setPhase("NEEDLE UP · SIDE A");
    }

    function nextAlive(from){
      for(var k = 1; k <= TRACKS.length; k++){
        var idx = (from + k) % TRACKS.length;
        if(!failed[idx]) return idx;
      }
      return -1;
    }

    function setTrackUI(){
      var t = TRACKS[current];
      for(var s = 0; s < sleeveEls.length; s++)
        sleeveEls[s].classList.toggle("is-active", s === current);
      if(labelEl) labelEl.className = "label " + t.tone;
      if(labelName) labelName.textContent = t.short;
      if(titleEl) titleEl.textContent = "TRACK " + (current + 1) + " — " + t.title;
      if(lcdEl) lcdEl.textContent = "TRK " + (current + 1) + " · " + t.title;
    }
    /* ---- the pick (jacket round, 2026-12-19) ----
       Choosing a track is staged like handling a real record:
       the jacket is pulled out of the crate toward the listener,
       the record slides up out of the sleeve, glides over the
       platter and settles onto it. Pure stagecraft — the audio
       switch underneath keeps its own timing (instant crossfade
       while playing), and the whole show is ~1.1s, a touch faster
       than the real thing. Reduced-motion listeners skip it. */
    var pickLayer = null, pickBusy = false;
    for(var pxi = 0; pxi < sleeveEls.length; pxi++){
      var pimg = sleeveEls[pxi].querySelector(".s-art img");
      if(pimg){
        if(pimg.complete && pimg.naturalWidth === 0) pimg.style.display = "none";
        else pimg.addEventListener("error", function(){ this.style.display = "none"; });
      }
    }
    function runPick(i, fromEl){
      if(calm || pickBusy || !fromEl || !disc) return;
      var t = TRACKS[i];
      if(!t || !t.art) return;
      var srcR = fromEl.getBoundingClientRect();
      var discR = disc.getBoundingClientRect();
      if(!srcR.width || !discR.width) return;
      pickBusy = true;
      if(!pickLayer){
        pickLayer = document.createElement("div");
        pickLayer.className = "pick-layer";
        pickLayer.setAttribute("aria-hidden", "true");
        document.body.appendChild(pickLayer);
      }
      var J = Math.round(Math.min(172, Math.max(118, discR.width * 0.94)));  /* jacket edge, px */
      var jx = discR.left + discR.width / 2 - J / 2;
      var jy = discR.top + discR.height / 2 - J / 2 - 4;
      var jk = document.createElement("div");
      jk.className = "pick-jacket " + t.tone;
      jk.style.left = srcR.left + "px"; jk.style.top = srcR.top + "px";
      jk.style.width = srcR.width + "px"; jk.style.height = srcR.height + "px";
      var im = document.createElement("img");
      im.alt = "";
      /* the art only appears once it has actually loaded; on failure the
         img removes itself and the tone face underneath is the jacket —
         a broken-image glyph can never show */
      im.style.opacity = "0";
      im.addEventListener("load", function(){ im.style.opacity = "1"; });
      im.addEventListener("error", function(){ if(im.parentNode) im.parentNode.removeChild(im); });
      im.src = t.art;
      jk.appendChild(im);
      var D = Math.round(J * 0.94);
      var pd = document.createElement("div");
      pd.className = "pick-disc";
      pd.style.width = D + "px"; pd.style.height = D + "px";
      pd.style.left = (jx + (J - D) / 2) + "px"; pd.style.top = (jy + (J - D) / 2) + "px";
      pd.style.opacity = "0";
      var lb = document.createElement("span"); lb.className = "p-label " + t.tone; pd.appendChild(lb);
      var hole = document.createElement("span"); hole.className = "p-hole"; pd.appendChild(hole);
      pickLayer.appendChild(pd);
      pickLayer.appendChild(jk);
      var done = false;
      function cleanup(){
        if(done) return; done = true;
        try{ jk.remove(); }catch(e){}
        try{ pd.remove(); }catch(e){}
        pickBusy = false;
      }
      try{
        /* 1 — the jacket leaves the crate and comes toward you */
        jk.animate([
          { left: srcR.left + "px", top: srcR.top + "px", width: srcR.width + "px", height: srcR.height + "px", transform: "rotate(0deg)", opacity: 1 },
          { left: (srcR.left + (jx - srcR.left) * 0.55) + "px", top: (srcR.top + (jy - srcR.top) * 0.55 - 16) + "px", width: (srcR.width + (J - srcR.width) * 0.55) + "px", height: (srcR.height + (J - srcR.height) * 0.55) + "px", transform: "rotate(-2.4deg)", opacity: 1, offset: 0.5 },
          { left: jx + "px", top: jy + "px", width: J + "px", height: J + "px", transform: "rotate(0deg)", opacity: 1 }
        ], { duration: 470, easing: "cubic-bezier(.22,.9,.26,1)", fill: "forwards" });
        /* 2 — the record slides up out of the sleeve */
        var rise = Math.round(J * 0.52);
        pd.animate([
          { transform: "translateY(6px) scale(.82)", opacity: 0 },
          { transform: "translateY(" + (-rise * 0.35) + "px) scale(.9)", opacity: 1, offset: 0.45 },
          { transform: "translateY(" + (-rise) + "px) scale(.94)", opacity: 1 }
        ], { duration: 330, delay: 300, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" });
        /* 3 — it glides over the platter and settles on */
        var startCX = jx + J / 2, startCY = jy + (J - D) / 2 + D / 2 - rise;
        var endCX = discR.left + discR.width / 2, endCY = discR.top + discR.height / 2;
        var mvx = endCX - startCX, mvy = endCY - startCY;
        var grow = discR.width / D;
        pd.animate([
          { transform: "translateY(" + (-rise) + "px) scale(.94)", opacity: 1 },
          { transform: "translate(" + (mvx * 0.5) + "px," + (-rise + mvy * 0.5 - 12) + "px) scale(" + (0.94 + (grow - 0.94) * 0.5) + ")", opacity: 1, offset: 0.55 },
          { transform: "translate(" + mvx + "px," + (-rise + mvy) + "px) scale(" + grow + ")", opacity: 1, offset: 0.88 },
          { transform: "translate(" + mvx + "px," + (-rise + mvy) + "px) scale(" + grow + ")", opacity: 0 }
        ], { duration: 430, delay: 640, easing: "cubic-bezier(.35,.6,.3,1)", fill: "forwards" });
        /* the empty sleeve slips back toward the crate as the record lands */
        jk.animate([
          { transform: "rotate(0deg) translate(0,0)", opacity: 1 },
          { transform: "rotate(2deg) translate(14px,10px)", opacity: 0 }
        ], { duration: 300, delay: 800, easing: "ease-in", fill: "forwards" });
      }catch(e){ cleanup(); return; }
      setTimeout(cleanup, 1250);
    }

    function selectTrack(i){
      current = ((i % TRACKS.length) + TRACKS.length) % TRACKS.length;
      setTrackUI();
      runPick(current, sleeveEls && sleeveEls[current]);
      if(hasAudio() && !audioFailed){
        if(playing){
          /* crossfade: the needle stays down, the old track sinks away */
          var old = slots[act], neo = slots[1 - act];
          loadSlot(neo, current);
          try{ neo.el.currentTime = 0; }catch(e){}
          neo.gain = 0; neo.gainT = 1; neo.fading = false;
          var pr = neo.el.play(); if(pr && pr.catch) pr.catch(function(){});
          old.gainT = 0; old.fading = true;
          act = 1 - act;
        } else {
          loadSlot(slots[act], current);
        }
      }
      refreshPhase();
      saveState();
      kick();
    }

    function setLit(lad, count, cache){
      if(count === cache) return cache;
      for(var i = 0; i < lad.length; i++){
        var cls = "seg";
        if(i < count) cls += i <= 3 ? " on-b" : (i === 4 ? " on-a" : " on-r");
        if(lad[i].className !== cls) lad[i].className = cls;
      }
      return count;
    }
    function updateMeters(dt){
      var l = 0, r = 0, live = false;
      var a = slotAudio();
      if(analyser && a && !a.paused && hasAudio()){
        analyser.getByteFrequencyData(freq);
        var s1 = 0, s2 = 0, i;
        for(i = 2; i < 26; i++) s1 += freq[i];
        for(i = 26; i < 220; i++) s2 += freq[i];
        l = Math.min(1, (s1 / 24) / 165);
        r = Math.min(1, (s2 / 194) / 150);
        live = true;
        /* waveform from the same post-volume signal */
        analyser.getByteTimeDomainData(tdom);
        var per = Math.floor(tdom.length / WAVE_N);
        for(var c = 0; c < WAVE_N; c++){
          var best = 0, base = c * per;
          for(var j = 0; j < per; j++){
            var d = (tdom[base + j] - 128) / 128;
            if(Math.abs(d) > Math.abs(best)) best = d;
          }
          var atk = Math.abs(best) > Math.abs(wavePts[c]) ? 0.55 : 0.14;
          wavePts[c] += (best - wavePts[c]) * atk;
        }
        levelNow = Math.max(l, r);
        meterPeak = 0; meterDev = 0;
        for(var q = 0; q < freq.length; q += 7) if(freq[q] > meterPeak) meterPeak = freq[q];
        for(var q2 = 0; q2 < WAVE_N; q2++) if(Math.abs(wavePts[q2]) > meterDev) meterDev = Math.abs(wavePts[q2]);
      } else if(playing && vel > 4 && !analyser){
        var s = Math.min(1, vel / TARGET), t = performance.now() / 1000;
        l = (0.5 + 0.28 * Math.sin(t * 2.3) + 0.14 * Math.sin(t * 6.1)) * s;
        r = (0.5 + 0.28 * Math.sin(t * 2.9 + 1.3) + 0.14 * Math.sin(t * 5.3)) * s;
        levelNow = Math.max(l, r);
        meterPeak = 0; meterDev = 0;
        for(var q = 0; q < freq.length; q += 7) if(freq[q] > meterPeak) meterPeak = freq[q];
        for(var q2 = 0; q2 < WAVE_N; q2++) if(Math.abs(wavePts[q2]) > meterDev) meterDev = Math.abs(wavePts[q2]);
      } else {
        levelNow = 0;
      }
      if(!live){
        for(var c2 = 0; c2 < WAVE_N; c2++) wavePts[c2] += (0 - wavePts[c2]) * 0.12;
      }
      /* ballistics: instant attack, lazy fall */
      vuL = Math.max(l, vuL - dt * 1.7);
      vuR = Math.max(r, vuR - dt * 1.7);
      litL = setLit(ladL, Math.max(0, Math.min(7, Math.round(vuL * 7.4))), litL);
      litR = setLit(ladR, Math.max(0, Math.min(7, Math.round(vuR * 7.4))), litR);
      if(wavePath){
        var dstr = "", peakI = 0, peak2I = -1, peakV = 0;
        for(var w = 0; w < WAVE_N; w++){
          var x = (w * (160 / (WAVE_N - 1))).toFixed(1);
          var y = (15 - wavePts[w] * 13.5).toFixed(1);
          dstr += (w === 0 ? "M" : "L") + x + " " + y + " ";
          if(Math.abs(wavePts[w]) > peakV){ peakV = Math.abs(wavePts[w]); peakI = w; }
        }
        wavePath.setAttribute("d", dstr);
        wavePath.setAttribute("stroke", peakV > 0.62 ? "#FF3B30" : (peakV > 0.3 ? "#EDE8DC" : "#A79F8E"));
        wavePath.setAttribute("opacity", peakV > 0.04 ? "1" : ".65");
        if(waveFill) waveFill.setAttribute("d", dstr + "L160 30 L0 30 Z");
        var pv2 = 0;
        for(var w2 = 0; w2 < WAVE_N; w2++){
          if(Math.abs(w2 - peakI) > 11 && Math.abs(wavePts[w2]) > pv2){ pv2 = Math.abs(wavePts[w2]); peak2I = w2; }
        }
        if(wavePk1){
          wavePk1.setAttribute("cx", (peakI * (160 / (WAVE_N - 1))).toFixed(1));
          wavePk1.setAttribute("cy", (15 - wavePts[peakI] * 13.5).toFixed(1));
          wavePk1.setAttribute("opacity", peakV > 0.12 ? "1" : "0");
        }
        if(wavePk2 && peak2I >= 0){
          wavePk2.setAttribute("cx", (peak2I * (160 / (WAVE_N - 1))).toFixed(1));
          wavePk2.setAttribute("cy", (15 - wavePts[peak2I] * 13.5).toFixed(1));
          wavePk2.setAttribute("opacity", pv2 > 0.12 ? "1" : "0");
        }
      }
    }

    function frame(now){
      var dt = Math.min(0.1, (now - lastFrame) / 1000 || 0.016);
      lastFrame = now;
      if(dragging){
        if(now - lastPtrT > 90) vel *= Math.exp(-dt / 0.25);
      } else {
        var target = playing ? TARGET : 0;
        var tau = playing ? 0.45 : 0.9;    /* spin-up brisk, wind-down lazy */
        vel += (target - vel) * (1 - Math.exp(-dt / tau));
        if(!playing && vel < 0.4) vel = 0;
        angle = (angle + vel * dt) % 360;
      }
      disc.style.transform = "rotate(" + angle.toFixed(2) + "deg)";

      /* sleep fade: the last twelve seconds sink away on the sleep gain */
      if(sleepEndsAt){
        var rem = sleepEndsAt - Date.now();
        sleepMul = rem < 12000 ? Math.max(0, rem / 12000) : 1;
      } else sleepMul = 1;
      if(sleepGain){ try{ sleepGain.gain.value = sleepMul; }catch(e){} }

      wowT += dt;
      var wowMul = 1 + (0.0016 * Math.sin(wowT * 3.77) + 0.0011 * Math.sin(wowT * 9.9 + 1.7)) * (0.5 + levelNow);
      if(hasAudio() && !audioFailed){
        var ratio = vel / TARGET;
        var rate = Math.min(3, Math.max(0.18, ratio)) * wowMul;
        for(var si = 0; si < 2; si++){
          var slot = slots[si], el = slot.el;
          /* crossfade ramps */
          if(Math.abs(slot.gainT - slot.gain) > 0.001){
            slot.gain += (slot.gainT - slot.gain) * Math.min(1, dt / 0.38);
          } else slot.gain = slot.gainT;
          if(slot.fading && slot.gain < 0.02 && slot.gainT === 0){
            if(!el.paused) el.pause();
            slot.fading = false;
          }
          applySlotGain(slot);
          if(slot.track === -1) continue;
          var isAct = (si === act);
          if(isAct && playing && ratio > 0.14){
            if(el.paused){
              var pr = el.play();
              if(pr && pr.catch) pr.catch(function(){});
              else if(needResume){ needResume = false; if(btn) btn.classList.remove("resume-ready"); }
            } else if(needResume){ needResume = false; if(btn) btn.classList.remove("resume-ready"); }
            if(Math.abs(el.playbackRate - rate) > 0.005) el.playbackRate = rate;
          } else if(isAct && !playing && !el.paused && ratio <= 0.14){
            el.pause();
          } else if(isAct && playing && !el.paused){
            if(Math.abs(el.playbackRate - rate) > 0.005) el.playbackRate = rate;
          }
        }
        var aa = slotAudio();
        if(armTrack && aa && aa.duration > 0){
          var drift = Math.min(1, aa.currentTime / aa.duration) * 10;
          armTrack.style.transform = "rotate(" + drift.toFixed(2) + "deg)";
        }
      }
      updateMeters(dt);
      refreshPhase();

      if(playing || dragging || vel > 0.05){ raf = requestAnimationFrame(frame); }
      else{
        raf = null;
        var ae = slotAudio();
        if(ae && !ae.paused) ae.pause();
        updateMeters(0.016);
      }
    }
    function kick(){
      if(!raf){ lastFrame = performance.now(); raf = requestAnimationFrame(frame); }
    }

    function reflectPlayUI(){
      deck.classList.toggle("playing", playing);
      if(btn){
        btn.setAttribute("aria-pressed", playing ? "true" : "false");
        btn.setAttribute("aria-label", playing ? "Pause the demo record" : "Play the demo record");
      }
      disc.setAttribute("aria-pressed", playing ? "true" : "false");
      if(lamp) lamp.classList.toggle("lit", playing);
    }
    function togglePlay(){
      if(playing && needResume && !hasAudio()){ /* a resume that never landed counts as a stop */
        playing = false; needResume = false;
        if(btn) btn.classList.remove("resume-ready");
        reflectPlayUI(); refreshPhase(); kick(); saveState();
        return;
      }
      playing = !playing;
      if(!playing) needResume = false;
      reflectPlayUI();
      if(playing){
        ensureAudio();
        if(actx && actx.state === "suspended"){ var rp = actx.resume(); if(rp && rp.catch) rp.catch(function(){}); }
        var a = slotAudio();
        if(a && a.paused){           /* unlock within the gesture; the loop takes over */
          var bp = a.play();
          if(bp && bp.catch) bp.catch(function(){});
          a.pause();
        }
      }
      refreshPhase();
      saveState();
      kick();
    }
    if(btn) btn.addEventListener("click", togglePlay);

    /* sleeves: click to pick, arrows to step, swipe the stack to flip */
    var prevBtn = document.getElementById("prevTrk");
    var nextBtn = document.getElementById("nextTrk");
    if(prevBtn) prevBtn.addEventListener("click", function(){ selectTrack(current - 1); });
    if(nextBtn) nextBtn.addEventListener("click", function(){ selectTrack(current + 1); });
    if(sleevesEl){
      var swipeY = null, swipeId = null, suppressClick = false;
      sleevesEl.addEventListener("pointerdown", function(e){
        swipeY = e.clientY; swipeId = e.pointerId;
      });
      sleevesEl.addEventListener("pointerup", function(e){
        if(swipeId !== e.pointerId || swipeY === null) return;
        var dy = e.clientY - swipeY;
        swipeY = null; swipeId = null;
        if(dy < -24){ suppressClick = true; selectTrack(current + 1); }
        else if(dy > 24){ suppressClick = true; selectTrack(current - 1); }
      });
      sleevesEl.addEventListener("pointercancel", function(){ swipeY = null; swipeId = null; });
      sleevesEl.addEventListener("click", function(e){
        if(suppressClick){ suppressClick = false; e.preventDefault(); e.stopPropagation(); return; }
        var b = e.target && e.target.closest ? e.target.closest(".sleeve") : null;
        if(b) selectTrack(parseInt(b.getAttribute("data-track"), 10));
      }, true);
    }

    function ptrAngle(e){
      var rect = disc.getBoundingClientRect();
      var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      return Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI;
    }
    disc.addEventListener("pointerdown", function(e){
      if(dragging) return;                              /* one pointer only */
      if(e.button !== undefined && e.button > 0) return;
      dragging = true; dragId = e.pointerId;
      try{ disc.setPointerCapture(dragId); }catch(err){}
      lastPtrA = ptrAngle(e); lastPtrT = performance.now();
      downT = lastPtrT; movedTotal = 0;
      kick();
      e.preventDefault();
    });
    disc.addEventListener("pointermove", function(e){
      if(!dragging || e.pointerId !== dragId) return;
      var a = ptrAngle(e);
      var d = ((a - lastPtrA + 540) % 360) - 180;
      var now = performance.now();
      var dt = Math.max(1, now - lastPtrT) / 1000;
      angle = (angle + d) % 360;
      movedTotal += Math.abs(d);
      var inst = d / dt;
      vel = 0.72 * vel + 0.28 * Math.max(-900, Math.min(900, inst));
      disc.style.transform = "rotate(" + angle.toFixed(2) + "deg)";
      lastPtrA = a; lastPtrT = now;
    });
    function endDrag(e){
      if(!dragging || (e.pointerId !== undefined && e.pointerId !== dragId)) return;
      dragging = false; dragId = null;
      if(calm) vel *= 0.4;                              /* gentler glide if you prefer calm */
      if(movedTotal < 5 && performance.now() - downT < 450) togglePlay();
      kick();
    }
    disc.addEventListener("pointerup", endDrag);
    disc.addEventListener("pointercancel", endDrag);
    disc.addEventListener("keydown", function(e){
      if(e.key === " " || e.key === "Enter"){ e.preventDefault(); togglePlay(); }
    });

    /* ---- master volume: the rightmost console fader is real ---- */
    function reflectVol(){
      if(volKnob) volKnob.setAttribute("y", (1 + (1 - vol) * 24).toFixed(1));
      if(fadersSvg){
        fadersSvg.setAttribute("aria-valuenow", String(Math.round(vol * 100)));
        fadersSvg.setAttribute("aria-valuetext", Math.round(vol * 100) + " percent");
      }
      if(volGain){ try{ volGain.gain.value = vol; }catch(e){} }
    }
    function setVol(v){
      vol = Math.min(1, Math.max(0, v));
      reflectVol();
      saveState();
    }
    if(fadersSvg){
      var volDrag = null;
      var svgY = function(e){
        var r = fadersSvg.getBoundingClientRect();
        return (e.clientY - r.top) / r.height * 36;
      };
      var svgX = function(e){
        var r = fadersSvg.getBoundingClientRect();
        return (e.clientX - r.left) / r.width * 96;
      };
      fadersSvg.addEventListener("pointerdown", function(e){
        if(svgX(e) < 64) return;                       /* only the master fader's lane */
        volDrag = e.pointerId;
        try{ fadersSvg.setPointerCapture(volDrag); }catch(err){}
        setVol(1 - (svgY(e) - 5) / 26);
        e.preventDefault();
      });
      fadersSvg.addEventListener("pointermove", function(e){
        if(volDrag !== e.pointerId) return;
        setVol(1 - (svgY(e) - 5) / 26);
      });
      var volEnd = function(e){ if(volDrag === e.pointerId) volDrag = null; };
      fadersSvg.addEventListener("pointerup", volEnd);
      fadersSvg.addEventListener("pointercancel", volEnd);
      fadersSvg.addEventListener("keydown", function(e){
        if(e.key === "ArrowUp" || e.key === "ArrowRight"){ setVol(vol + 0.05); e.preventDefault(); }
        else if(e.key === "ArrowDown" || e.key === "ArrowLeft"){ setVol(vol - 0.05); e.preventDefault(); }
      });
    }

    /* ---- sleep timer ---- */
    var SLEEP_STEPS = [0, 15, 30, 45, 60];
    function fmtClock(ms){
      var s = Math.max(0, Math.round(ms / 1000));
      return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
    }
    function reflectSleep(){
      if(!sleepBtn) return;
      if(sleepEndsAt > Date.now()){
        sleepBtn.textContent = "SLEEP " + fmtClock(sleepEndsAt - Date.now());
        sleepBtn.classList.add("on");
      } else {
        sleepBtn.textContent = "SLEEP OFF";
        sleepBtn.classList.remove("on");
      }
    }
    if(sleepBtn){
      sleepBtn.addEventListener("click", function(){
        var remain = sleepEndsAt > Date.now() ? Math.round((sleepEndsAt - Date.now()) / 60000) : 0;
        var idx = 0;
        for(var i = 0; i < SLEEP_STEPS.length; i++) if(Math.abs(SLEEP_STEPS[i] - remain) <= 7) idx = i;
        idx = (idx + 1) % SLEEP_STEPS.length;
        sleepEndsAt = SLEEP_STEPS[idx] ? Date.now() + SLEEP_STEPS[idx] * 60000 : 0;
        reflectSleep();
        saveState();
      });
    }
    setInterval(function(){
      if(sleepEndsAt && Date.now() >= sleepEndsAt){
        sleepEndsAt = 0;
        if(playing){ playing = false; needResume = false; reflectPlayUI(); refreshPhase(); kick(); }
        saveState();
      }
      reflectSleep();
    }, 500);

    /* ---- mood: one tap leans the selection and tints the room ---- */
    var MOODS = { focus: 2, relax: 3, work: 1 };
    function applyMood(){
      document.body.classList.remove("mood-focus", "mood-relax", "mood-work");
      if(mood) document.body.classList.add("mood-" + mood);
      for(var i = 0; i < moodBtns.length; i++)
        moodBtns[i].classList.toggle("on", moodBtns[i].getAttribute("data-mood") === mood);
    }
    for(var mi = 0; mi < moodBtns.length; mi++){
      moodBtns[mi].addEventListener("click", function(){
        var m = this.getAttribute("data-mood");
        mood = (mood === m) ? "" : m;
        applyMood();
        if(mood && MOODS[mood] !== undefined && MOODS[mood] !== current) selectTrack(MOODS[mood]);
        saveState();
      });
    }

    /* ---- time of day: the session note + the clock on the console ---- */
    function reflectAir(){
      if(airEl) airEl.textContent = "ON AIR · " + dayBand().name + " SESSION";
    }
    /* the clock follows the listener: their city, their hour, their sky.
       Until (or unless) the browser offers a location, the line stays the
       studio's own window — Vancouver, exactly as it has always read. */
    var clockCity = "VANCOUVER";
    var clockTZ = "America/Vancouver";
    var wxLat = 49.2827, wxLon = -123.1207;
    var weatherStr = "";
    function reflectClock(){
      if(!clockEl) return;
      var time = "";
      try{
        time = new Intl.DateTimeFormat("en-GB", { timeZone: clockTZ, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
      }catch(e){ time = ""; }
      clockEl.textContent = clockCity + " " + time + weatherStr;
    }
    function wxLabel(code){
      if(code === 0) return "CLEAR";
      if(code <= 2) return "PARTLY CLOUDY";
      if(code === 3) return "OVERCAST";
      if(code === 45 || code === 48) return "FOG";
      if(code >= 51 && code <= 57) return "DRIZZLE";
      if((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "RAIN";
      if((code >= 71 && code <= 77) || code === 85 || code === 86) return "SNOW";
      if(code >= 95) return "THUNDER";
      return "FAIR";
    }
    function fetchWeather(){
      try{
        fetch("https://api.open-meteo.com/v1/forecast?latitude=" + wxLat + "&longitude=" + wxLon + "&current=temperature_2m,weather_code&timezone=auto")
          .then(function(r){ return r.json(); })
          .then(function(j){
            if(!j || !j.current) return;
            if(j.timezone) clockTZ = j.timezone;
            weatherStr = " · " + wxLabel(j.current.weather_code) + " " + Math.round(j.current.temperature_2m) + "°C";
            reflectClock();
          })
          .catch(function(){ /* weather is garnish — the clock stands alone */ });
      }catch(e){}
    }
    function tzCity(){
      try{
        var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
        var seg = tz.split("/").pop() || "";
        return seg.replace(/_/g, " ").toUpperCase();
      }catch(e){ return ""; }
    }
    function locateClock(){
      if(!navigator.geolocation) return;
      try{
        navigator.geolocation.getCurrentPosition(function(pos){
          wxLat = pos.coords.latitude;
          wxLon = pos.coords.longitude;
          var fallback = tzCity();
          if(fallback) clockCity = fallback;
          try{
            var dtz = Intl.DateTimeFormat().resolvedOptions().timeZone;
            if(dtz) clockTZ = dtz; /* the weather reply refines this to the coordinates' own zone */
          }catch(e){}
          fetchWeather();
          reflectClock();
          try{
            fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" + wxLat + "&longitude=" + wxLon + "&localityLanguage=en")
              .then(function(r){ return r.json(); })
              .then(function(j){
                var name = (j && (j.city || j.locality)) || "";
                if(j && j.countryCode){
                  /* GEO v2: share this fix with every room — country +
                     derived language under localStorage "studio-geo",
                     on this device only (the coordinates stay here). */
                  var rec = { cc: String(j.countryCode).toUpperCase(), city: name, tz: clockTZ, ts: Date.now() };
                  if(typeof window.__studioApplyGeo === "function"){ try{ window.__studioApplyGeo(rec); }catch(e){} }
                  else{ try{ localStorage.setItem("studio-geo", JSON.stringify(rec)); }catch(e){} }
                }
                if(name){ clockCity = String(name).toUpperCase(); reflectClock(); }
              })
              .catch(function(){ /* the timezone name already stands in */ });
          }catch(e){}
        }, function(){ /* no location offered — the studio window stays */ }, { timeout: 8000, maximumAge: 600000 });
      }catch(e){}
    }

    /* ---- shared state: the rooms pick up where the desk left off ---- */
    function saveState(){
      var a = slotAudio();
      var st = {
        track: current,
        pos: a ? (a.currentTime || 0) : (resumePos || 0),
        vol: vol, playing: playing, mood: mood,
        sleepEndsAt: sleepEndsAt, ts: Date.now()
      };
      try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){}
    }
    setInterval(function(){ if(playing) saveState(); }, 1000);
    window.addEventListener("pagehide", saveState);
    document.addEventListener("visibilitychange", function(){ if(document.hidden) saveState(); });
    document.addEventListener("pointerdown", function(){
      if(actx && actx.state === "suspended"){ var rp = actx.resume(); if(rp && rp.catch) rp.catch(function(){}); }
    });

    /* ---- init ---- */
    setTrackUI();
    reflectVol();
    applyMood();
    reflectAir();
    reflectClock();
    fetchWeather();
    locateClock();
    setInterval(reflectClock, 20000);
    setInterval(function(){ reflectAir(); fetchWeather(); }, 1800000);
    if(needResume){
      /* a session was live when the listener left: spin up and try
         to resume at the saved position; the first tap anywhere
         unlocks the audio if the browser insists on a gesture */
      playing = true;
      reflectPlayUI();
      if(btn) btn.classList.add("resume-ready");
      ensureAudio();
      if(actx && actx.state === "suspended"){ var rp2 = actx.resume(); if(rp2 && rp2.catch) rp2.catch(function(){}); }
      refreshPhase();
      kick();
    }

    /* probe handle (house pattern, cf. the photo wall's __render) */
    window.__deck = { state: function(){
      var a = slotAudio();
      return { playing: playing, dragging: dragging, vel: Math.round(vel * 10) / 10, angle: Math.round(angle),
               track: current, file: TRACKS[current].file,
               label: titleEl ? titleEl.textContent : "",
               labelTone: labelEl ? labelEl.className : "",
               failedTracks: failed.slice(),
               hasAudio: hasAudio(), audioPaused: a ? a.paused : null,
               audioSrc: a ? a.src : null,
               audioTime: a ? Math.round(a.currentTime * 10) / 10 : null,
               audioReady: a ? a.readyState : null,
               actxState: actx ? actx.state : null,
               audioRate: a ? Math.round(a.playbackRate * 100) / 100 : null,
               failed: audioFailed,
               vol: vol, mood: mood, sleepEndsAt: sleepEndsAt, needResume: needResume,
               picking: !!pickBusy, art: TRACKS[current].art,
               vuL: litL, vuR: litR,
               waveAmp: Math.round(Math.max.apply(null, wavePts.map(Math.abs)) * 100) / 100, freqPeak: meterPeak, tdDev: Math.round(meterDev * 100) / 100,
               gains: [Math.round(slots[0].gain * 100) / 100, Math.round(slots[1].gain * 100) / 100],
               gainNodes: [slots[0].g ? slots[0].g.gain.value : null, slots[1].g ? slots[1].g.gain.value : null],
               volGainVal: volGain ? volGain.gain.value : null, sleepGainVal: sleepGain ? sleepGain.gain.value : null, sleepMul: sleepMul,
               air: airEl ? airEl.textContent : "",
               clock: clockEl ? clockEl.textContent : "" };
    }, toggle: togglePlay, select: selectTrack, setVol: setVol };
  }catch(e){ /* the deck is a toy — never break the door */ }
})();
