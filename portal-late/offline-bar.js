
/* Portal offline bar (2026-12-22). The root service worker owns the
   saving state; this bar only asks and renders, so the state is the
   same no matter which rooms were opened in between — the bar the
   owner saw vanish was a panel-only gauge whose home disappeared
   at 100% of the small CORE tier; this one is a permanent portal
   fixture fed by the full count (CORE + FULL + cross-origin).
   Behaviour (owner decisions 2026-12-22):
   - the button under the bar is the ONLY start of the full
     download; pressing it also retries items that failed;
   - the button is a small state machine (2026-12-25): Download /
     Downloading {pct}% (disabled) / Resume / Retry, driven by the
     worker's phase, and the percent is honest (100 only at a real
     full save — the worker's saved/failed/remaining are disjoint);
   - at 100% the bar becomes the one-time "usable offline" notice
     and is then never shown again for that content version (the
     flag is the same one the HOW TO gauge's dismiss button uses:
     localStorage "studio-gauge-dismissed" = the worker VERSION);
   - progress answers from an older worker version are ignored, so
     a stale worker can never fake a 100%. */
(function(){
  try{
    if(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches){ document.documentElement.classList.add("is-standalone"); }
    if(window.navigator && window.navigator.standalone){ document.documentElement.classList.add("is-standalone"); }
    var bar = document.getElementById("studioOfflineBar");
    if(!bar || !("serviceWorker" in navigator)) return;
    var label = document.getElementById("sobLabel");
    var pctEl = document.getElementById("sobPct");
    var fill = document.getElementById("sobFill");
    var stateEl = document.getElementById("sobState");
    var liveEl = document.getElementById("sobLive");
    var btn = document.getElementById("sobBtn");
    var manage = document.getElementById("sobManage");
    var WANT_VERSION = "v6";
    var FLAG = "studio-gauge-dismissed";
    var last = null, lastSaved = -1, lastMove = Date.now(), startedLocal = false, timer = null, lastSend = 0;
    function lang(){ try{ return localStorage.getItem("studio-lang") || "ja"; }catch(e){ return "ja"; } }
    function T(k){ var all = window.__AG_TEXT__; var e = all && all[k]; if(!e) return ""; return e[lang()] || e.en || ""; }
    function setManage(){ if(manage){ var m = T("dlManage"); if(m) manage.textContent = m; } }
    function flag(){ try{ return localStorage.getItem(FLAG); }catch(e){ return null; } }
    function setFlag(v){ try{ localStorage.setItem(FLAG, v); }catch(e){} }
    /* The dismissed flag as it stood when this page view began.
       The completion notice is shown for the whole of the first
       page view that sees 100% and is only suppressed from the
       NEXT view on: judging by the live flag instead would let a
       second poll in the same view hide the notice milliseconds
       after the first poll set the flag — the owner would never
       see the one report he is owed. */
    var flagAtStart = flag();
    function stop(){ if(timer){ clearInterval(timer); timer = null; } }
    /* Live line (2026-12-23): measured bytes (saved / known total)
       and, while a round is storing, the file being saved right now
       plus the recent rate — the felt sense that the download is
       actually moving. Every part is optional: a worker that does
       not report a part simply leaves it out. */
    function fmtSize(b){
      if(typeof b !== "number" || !(b > 0)) return "";
      if(b < 1048576) return Math.max(1, Math.round(b / 1024)) + " KB";
      var mb = b / 1048576;
      return (mb < 100 ? mb.toFixed(1) : Math.round(mb)) + " MB";
    }
    function rateText(lv){
      if(!lv) return "";
      if(lv.byteRate && lv.byteRate >= 104858){
        var tm = T("gaugeRateMB");
        return tm ? tm.split("{n}").join((lv.byteRate / 1048576).toFixed(1)) : "";
      }
      if(lv.rate && lv.rate > 0){
        var tf = T("gaugeRateFiles");
        return tf ? tf.split("{n}").join(lv.rate >= 10 ? String(Math.round(lv.rate)) : lv.rate.toFixed(1)) : "";
      }
      return "";
    }
    function liveText(p){
      var parts = [];
      if(p.totalBytes > 0){
        var tb = T("gaugeBytes");
        if(tb) parts.push(tb.split("{savedSize}").join(fmtSize(p.savedBytes || 0)).split("{totalSize}").join(fmtSize(p.totalBytes)));
      }
      if(p.live && p.live.now){
        var nw = T("gaugeNow");
        if(nw) parts.push(nw.split("{file}").join(p.live.now));
        var rt = rateText(p.live);
        if(rt) parts.push(rt);
      }
      return parts.join(" \u00B7 ");
    }
    function render(p){
      if(!p || p.version !== WANT_VERSION) return;
      setManage();
      last = p;
      var total = p.total || 0;
      var saved = Math.min(p.saved || 0, total);
      /* Honest percent (2026-12-25): 100 is claimed only when
         every file is really saved; anything short of that caps
         at 99, so the number can never contradict the counts. */
      var pct = total ? (saved >= total ? 100 : Math.min(99, Math.floor(saved * 100 / total))) : 0;
      if(p.complete){
        if(flagAtStart === p.version){ bar.hidden = true; stop(); return; }
        label.textContent = T("gaugeLabel");
        pctEl.textContent = "100%";
        fill.style.width = "100%";
        stateEl.textContent = T("gaugeDone");
        if(liveEl) liveEl.hidden = true;
        btn.hidden = true;
        bar.hidden = false;
        setFlag(p.version);
        stop();
        return;
      }
      /* Self-healing start: if the button was pressed but the
         worker never picked the start up (first-visit races),
         send it again, throttled. */
      if(startedLocal && !p.started && !p.fullStarted && Date.now() - lastSend > 5000) sendStart();
      bar.hidden = false;
      btn.hidden = false;
      label.textContent = T("gaugeLabel");
      pctEl.textContent = pct + "%";
      fill.style.width = pct + "%";
      var tpl = T("gaugeSaving");
      var stxt = tpl ? tpl.split("{saved}").join(saved).split("{total}").join(total) : "";
      /* Failed items are part of the truth the bar owes the reader:
         without this, a download parked at 99% by permanently
         failed files looks identical to one still moving
         (99% stall, 2026-12-23). */
      if(p.failed > 0){
        var ftpl = T("gaugeFailed");
        if(ftpl) stxt += " " + ftpl.split("{n}").join(p.failed);
      }
      stateEl.textContent = stxt;
      if(liveEl){
        var lt = liveText(p);
        liveEl.hidden = !lt;
        if(lt) liveEl.textContent = lt;
      }
      if(saved !== lastSaved){ lastSaved = saved; lastMove = Date.now(); }
      /* Button state machine (2026-12-25): the label says what a
         press will do, driven by the worker's phase field:
           idle    -> Download (enabled)
           running -> Downloading {pct}% (disabled)
           paused  -> Resume (enabled; a press resumes from the
                      saved state for real, and retries failed
                      items too)
           failed  -> Retry (enabled; everything else is saved)
         For a snapshot written by an older worker the phase is
         derived from the same fields. Safety net: a "running"
         report whose saved count has not moved for 45s is offered
         as Resume, so the button can never wedge disabled. */
      var phase = p.phase || "";
      if(!phase){
        if(!(p.started || p.fullStarted || startedLocal)) phase = "idle";
        else if(p.running) phase = "running";
        else if((typeof p.remaining === "number" ? p.remaining : total - saved - (p.failed || 0)) <= 0 && (p.failed || 0) > 0) phase = "failed";
        else phase = "paused";
      }
      if(phase === "running" && Date.now() - lastMove > 45000) phase = "paused";
      if(phase === "running"){
        btn.disabled = true;
        var bt = T("dlBtnBusy");
        btn.textContent = bt ? bt.split("{pct}").join(pct) : (pct + "%");
      }else if(phase === "paused"){
        btn.disabled = false;
        btn.textContent = T("dlBtnResume") || T("dlBtn") || "Resume";
      }else if(phase === "failed"){
        btn.disabled = false;
        btn.textContent = T("dlBtnRetry") || T("dlBtn") || "Retry";
      }else{
        btn.disabled = false;
        btn.textContent = T("dlBtn") || "Download";
      }
    }
    function querySW(){
      return navigator.serviceWorker.ready.then(function(reg){
        var sw = navigator.serviceWorker.controller || reg.active || reg.installing || reg.waiting;
        if(!sw) return null;
        return new Promise(function(resolve){
          var done = false;
          function fin(v){ if(!done){ done = true; resolve(v); } }
          try{
            var ch = new MessageChannel();
            ch.port1.onmessage = function(ev){ fin(ev.data); };
            sw.postMessage({type:"studio-progress-query"}, [ch.port2]);
          }catch(e){ fin(null); return; }
          setTimeout(function(){ fin(null); }, 25000);
        });
      }).catch(function(){ return null; });
    }
    function queryCache(){
      if(!("caches" in window)) return Promise.resolve(null);
      return caches.keys().then(function(names){
        var candidates = names.filter(function(n){ return n.indexOf("studio-core-") === 0; });
        var namesToTry = ["/__studio-precache-progress-v5.json", "/__studio-precache-progress-v3.json"];
        function tryCache(i){
          if(i >= candidates.length) return null;
          return caches.open(candidates[i]).then(function(c){
            function tryName(j){
              if(j >= namesToTry.length) return tryCache(i + 1);
              return c.match(namesToTry[j]).then(function(r){
                if(!r) return tryName(j + 1);
                return r.json().catch(function(){ return tryName(j + 1); });
              });
            }
            return tryName(0);
          });
        }
        return tryCache(0);
      }).catch(function(){ return null; });
    }
    var queryBusy = false;
    function query(){
      if(queryBusy) return;
      queryBusy = true;
      querySW().then(function(p){
        if(p && p.version === WANT_VERSION){ render(p); return; }
        return queryCache().then(function(s){ if(s) render(s); });
      }).then(function(){ queryBusy = false; }, function(){ queryBusy = false; });
    }
    function sendStart(){
      startedLocal = true;
      lastMove = Date.now();
      lastSend = Date.now();
      function send(sw){ try{ sw.postMessage({type:"studio-full-start"}); }catch(e){} }
      /* On a first visit the page may not be controlled yet and the
         worker may still be installing: tell every candidate. The
         message is idempotent, so duplicates cost nothing. */
      if(navigator.serviceWorker.controller) send(navigator.serviceWorker.controller);
      navigator.serviceWorker.ready.then(function(reg){
        var sw = reg.active || reg.waiting || reg.installing;
        if(sw && sw !== navigator.serviceWorker.controller) send(sw);
      }).catch(function(){});
      setTimeout(query, 700);
    }
    btn.addEventListener("click", function(){
      btn.disabled = true;
      sendStart();
    });
    /* The HOW TO pill may SHOW the live percentage while saving
       is incomplete, but it never starts the download: the one
       and only start is the download button under the bar above
       (owner decision, final form 2026-12-22). The pill's own
       tap keeps its original job — opening the panel. */
    document.addEventListener("studio-lang-change", function(){ if(last) render(last); });
    document.addEventListener("visibilitychange", function(){ if(!document.hidden) query(); });
    setManage();
    query();
    timer = setInterval(query, 2500);
  }catch(e){ /* the bar is an aid — never break the door */ }
})();
