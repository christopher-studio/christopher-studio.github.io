
/* ============================================================
   Cross-room search + today's digest (2026-12-08)
   Data: portal-index.js (generated from each room's canonical
   data; see that file's header). Loaded lazily — on the search
   box's first focus/input, or when the digest section nears
   the viewport — so first paint never pays for it.

   DAILY-PICK SEED (shared STUDIO convention — the ONE rule every
   "today's …" feature in the studio follows; unified 2026-12-11
   after the portal and the rooms were found showing different
   picks for the same day):
     serial = the visitor's LOCAL calendar date as a day serial,
              Math.round(Date.UTC(y, m, d) / 86400000) taken from
              the local date parts of `new Date()`
     idx    = serial % pool.length
     pool   = the room's own canonical ordered array (HANDS: the
              SIGNS dictionary; BRAIN: the library topics alone —
              the first digest.knowCount rows of the brain array;
              papers: the papers list; cocktails: the cocktail list)
   Same day, same pick, on the portal card and in the room
   itself; no storage, no randomness. HANDS' sign of the day has
   always used exactly this rule (serial mod dictionary size, so
   the signs take their turns in order); BRAIN's 今日の知識 was
   switched to it on 2026-12-11 — do not reintroduce a second
   formula (hash variants, UTC-day seeds) on either side.
   ============================================================ */
(function(){
  var data=null, loading=null;
  /* perf 2026-12-24: today's picks also ship in a small bundle
     (portal-digest.js, ~117 KB) generated from the same canonical data.
     The digest section and the pill counts only ever need today's rows,
     so they read the bundle; the full cross-room index (8.4 MB) is now
     fetched only when search actually needs it, or when the bundle has
     no entry for today (stale) — the fallback is the old path, unchanged. */
  function serialToday(){ var n=new Date(); return Math.round(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000); }
  var dayLoading=null;
  function loadDay(){
    if(window.__PORTAL_DIGEST__) return Promise.resolve(dayEntry());
    if(dayLoading) return dayLoading;
    dayLoading=new Promise(function(res){
      var sc=document.createElement('script'); sc.src='portal-digest.js';
      sc.onload=function(){ res(dayEntry()); };
      sc.onerror=function(){ res(null); };
      document.head.appendChild(sc);
    });
    return dayLoading;
  }
  function dayEntry(){
    var D=window.__PORTAL_DIGEST__; if(!D||!D.days) return null;
    var day=D.days[String(serialToday())]; if(!day) return null;
    if(D.counts && !window.__PORTAL_INDEX__){
      try{ window.__PORTAL_INDEX__={papers:Array(D.counts.papers), hands:Array(D.counts.hands)}; }catch(e){}
    }
    return day;
  }
  window.__loadPortalDay__=loadDay;
  function synthFromDay(day){
    return { digest:{ sign:[day.sign], paper:[day.paper], photo:[day.photo], photoQuote:[day.photoQuote], knowCount:1 },
             cocktails:[day.drink], brain:[day.know] };
  }
  function loadFast(){
    loadDay().then(function(day){
      if(day){ data=synthFromDay(day); fillDigest(data); }
      else load().catch(function(){});
    }).catch(function(){ load().catch(function(){}); });
  }
  var dataFull=false;
  function load(){
    if(data&&dataFull) return Promise.resolve(data);
    if(loading) return loading;
    loading=new Promise(function(res,rej){
      var sc=document.createElement('script');
      sc.src='portal-index.js';
      sc.onerror=rej;
      sc.onload=function(){
        /* speed round2 (2026-12-26): portal-index.js is now a chunk
           registry; the per-room chunks load in parallel and assemble
           into the same __PORTAL_INDEX__ object the monolith defined.
           The ext merge rule is unchanged (existing keys win). */
        var files=window.__PORTAL_INDEX_CHUNKS__||[];
        var total=files.length+1, done=0, dead=false;
        function fail(){ if(!dead){ dead=true; rej(new Error('index chunk')); } }
        function step(){
          if(dead) return;
          if(++done<total) return;
          var P=window.__PORTAL_INDEX_PARTS__||{};
          var d={};
          Object.keys(P).forEach(function(k){
            var parts=P[k].slice().sort(function(a,b){ return a[0]-b[0]; });
            var v=parts.length?parts[0][1]:null;
            if(Array.isArray(v)){ v=[]; parts.forEach(function(p){ v=v.concat(p[1]); }); }
            d[k]=v;
          });
          var e=window.__PORTAL_INDEX_EXT__;
          if(e){ for(var k in e){ if(!d[k]) d[k]=e[k]; } }
          window.__PORTAL_INDEX__=d;
          data=d;
          if(data){ dataFull=true; res(data); } else rej(new Error('no index'));
        }
        files.forEach(function(f){
          var c=document.createElement('script'); c.src=f;
          c.onload=step; c.onerror=fail;
          document.head.appendChild(c);
        });
        var ex=document.createElement('script'); ex.src='portal-index-ext.js';
        ex.onload=step; ex.onerror=step;
        document.head.appendChild(ex);
      };
      document.head.appendChild(sc);
    });
    return loading;
  }
  function setT(id, txt){ var el=document.getElementById(id); if(el) el.textContent=txt||''; }
  /* Today's one-line summary beside the digest heading: a per-language
     pool in __STUDIO_DICT__.todayLines (each line names the day's four
     cards — sign / knowledge / pour / paper), chosen with the SAME
     local-date serial as the DAILY-PICK SEED above: serial % pool. */
  function fillLine(){
    var D=window.__STUDIO_DICT__; if(!D||!D.todayLines) return;
    var pool=D.todayLines[curLang()]||D.todayLines.en; if(!pool||!pool.length) return;
    var n=new Date();
    var serial=Math.round(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000);
    setT('tdLine', pool[serial%pool.length].replace(/\{N\}/g,"4"));
  }
  /* Row titles follow the UI language: element [4] of a portal-index row
     is a {lang: title} map built from each room's own i18n data (see
     gen-portal-index.cjs). Fall back to the base title at [0]. */
  function curLang(){ return (window.__studioLang&&window.__studioLang())||'ja'; }
  function titleOf(r){
    if(!r) return '';
    var m=r[4];
    if(m){ var t=m[curLang()]; if(t) return t; }
    return r[0]||'';
  }
  /* Row snippets follow the UI language the same way: element [5] of a
     portal-index row is a {lang: snippet} map built from each room's own
     i18n data (see gen-portal-index.cjs). The base snippet sits at [1] —
     except digest sign rows, whose base snippet (the EN move text) sits
     at [2]. */
  function snippetOf(r, baseIdx){
    if(!r) return '';
    var m=r[5];
    if(m){ var t=m[curLang()]; if(t) return t; }
    return r[baseIdx||1]||'';
  }
  function pick(pool, limit){
    if(!pool||!pool.length) return null;
    var n=new Date();
    var serial=Math.round(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000);
    return pool[serial%(limit||pool.length)];
  }
  function fillDigest(d){
    var sPool=d.digest.sign||[];
    var sNow=new Date();
    var sSer=Math.round(Date.UTC(sNow.getFullYear(),sNow.getMonth(),sNow.getDate())/86400000);
    var s=sPool.length?sPool[sSer%sPool.length]:null;
    if(s){ setT('tdSignT', titleOf(s)); setT('tdSignS', snippetOf(s, 2)); fillSignFig(s); }
    var c=pick(d.cocktails);
    if(c){ setT('tdDrinkT', titleOf(c)); setT('tdDrinkS', snippetOf(c)); }
    var p=pick(d.digest.paper);
    if(p){ setT('tdPaperT', titleOf(p)); setT('tdPaperS', snippetOf(p)); var pc=document.getElementById('tdPaperCard'); if(pc&&p[2]) pc.href=p[2]; }
    /* Language-complete filter (2026-12-22): a BRAIN row whose title /
       snippet maps lack any of the 10 languages renders in Japanese under
       a non-Japanese UI (the digest leak). Start from the shared serial
       pick and advance to the next complete row, so the digest only ever
       draws fully translated topics. 1,825 of the first 2,104 rows are
       complete, so the scan always finds one. */
    function knowComplete(r){
      if(!r || !r[0] || !r[1] || !r[4] || !r[5]) return false;
      var LS=['en','ko','es','fr','zh','zht','pt','de','it'];
      for(var i=0;i<LS.length;i++){ if(!r[4][LS[i]] || !r[5][LS[i]]) return false; }
      return true;
    }
    function knowPick(){
      var pool=d.brain, lim=d.digest.knowCount||pool.length;
      var n=new Date();
      var serial=Math.round(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000);
      for(var step=0; step<lim; step++){
        var r=pool[(serial+step)%lim];
        if(knowComplete(r)) return r;
      }
      return null;
    }
    var k=knowPick();
    if(k){ setT('tdKnowT', titleOf(k)); setT('tdKnowS', snippetOf(k)); var kc=document.getElementById('tdKnowCard'); if(kc&&k[2]) kc.href=k[2]; }
    var ph=pick(d.digest.photo);
    if(ph){
      var tm=ph[3]||{}; var ptt=tm[curLang()]||tm.en||'';
      var im=document.getElementById('tdPhotoImg');
      if(im){ im.src='photo-wall/'+ph[0]; im.alt=ptt; }
      setT('tdPhotoT', ptt);
    }
    var pq=pick(d.digest.photoQuote);
    if(pq){ var qm=pq[2]||{}; setT('tdPhotoQ', '\u201C'+(qm[curLang()]||pq[0])+'\u201D \u2014 '+pq[1]); }
  }
  /* Today's sign, drawn and moving: the day's fig recipe (row [6],
     generated from the canonical SIGNS dictionary; the portal's
     embedded HSIGNS copy is the fallback) rendered by the HANDS
     card's own figure builder + motion engine, bridged through
     window.__hsgDigest — so the motion is the dictionary's motion,
     never a second invention. The loop runs only while the card is
     near the viewport; prefers-reduced-motion keeps the still
     diagram (the builder's rest pose), exactly as in the room. */
  var sgState=null, sgRunning=false, sgLast=0;
  function sgLoop(now){
    if(!sgRunning||!sgState) return;
    var dt=Math.min(0.25,(now-sgLast)/1000); sgLast=now;
    if(window.__hsgDigest) window.__hsgDigest.step(sgState, dt);
    requestAnimationFrame(sgLoop);
  }
  function fillSignFig(s){
    var api=window.__hsgDigest, host=document.getElementById('tdSignFig');
    if(!api||!host||!s) return;
    var fig=s[6]||null;
    if(!fig){ var emb=api.byEn[s[0]]; if(emb) fig=emb.fig; }
    if(!fig) return;
    host.innerHTML=api.figure({en:s[0], fig:fig});
    var svg=host.querySelector('svg');
    if(!svg) return;
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sgState=api.build(svg);
    if(!sgState||!('IntersectionObserver' in window)) return;
    var io=new IntersectionObserver(function(es){
      var vis=es.some(function(e){return e.isIntersecting;});
      if(vis&&!sgRunning){ sgRunning=true; sgLast=performance.now(); requestAnimationFrame(sgLoop); }
      else if(!vis){ sgRunning=false; }
    },{rootMargin:'200px'});
    io.observe(host);
  }
  fillLine();
  var td=document.querySelector('.today');
  if(td){
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){
        if(es.some(function(e){return e.isIntersecting;})){ io.disconnect(); loadFast(); }
      },{rootMargin:'400px'});
      io.observe(td);
    }else{ loadFast(); }
  }
  var input=document.getElementById('xsInput'), box=document.getElementById('xsResults');
  if(!input||!box) return;
  var GROUPS=[['brain','roomBrain'],['papers','roomPapers'],['cocktails','roomCocktails'],['hands','roomHands'],['photos','roomPhotos'],['film','roomCinema'],['medicine','roomMedicine'],['tobacco','roomTobacco'],['free','roomFree'],['stars','roomCosmos'],['art','roomArt']];
  function dictVal(key){
    var D=window.__STUDIO_DICT__; if(!D||!D[key]) return '';
    var lang=(window.__studioLang&&window.__studioLang())||'en';
    return D[key][lang]||D[key].en||'';
  }
  function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  var timer=null;
  function run(){
    var q=input.value.trim().toLowerCase();
    if(!q){ box.hidden=true; box.innerHTML=''; return; }
    load().then(function(d){
      if(input.value.trim().toLowerCase()!==q) return;
      var html='', any=false;
      GROUPS.forEach(function(g){
        var pool=d[g[0]]||[], hits=[];
        for(var i=0;i<pool.length&&hits.length<6;i++){
          var r=pool[i];
          var hay=r[0]+' '+(r[1]||'')+' '+(r[3]||'');
          if(r[4]) for(var lk in r[4]) hay+=' '+r[4][lk];
          if(r[5]) for(var sk in r[5]) hay+=' '+r[5][sk];
          if(hay.toLowerCase().indexOf(q)>=0) hits.push(r);
        }
        if(!hits.length) return;
        any=true;
        html+='<div class="xs-group"><h3>'+esc(dictVal(g[1])||g[0])+'<span class="n">'+hits.length+'</span></h3>';
        hits.forEach(function(r){
          var sn=snippetOf(r);
          html+='<a class="xs-item" href="'+esc(r[2])+'"><span class="t">'+esc(titleOf(r))+'</span>'+(sn?'<span class="s">'+esc(sn)+'</span>':'')+'</a>';
        });
        html+='</div>';
      });
      box.innerHTML=any?html:'<p class="xs-none">'+esc(dictVal('searchNone'))+'</p>';
      box.hidden=false;
    }).catch(function(){});
  }
  input.addEventListener('input', function(){ clearTimeout(timer); timer=setTimeout(run, 130); });
  input.addEventListener('focus', function(){ load().catch(function(){}); if(input.value.trim()) run(); });
  document.addEventListener('studio-lang-change', function(){ fillLine(); if(data) fillDigest(data); if(!box.hidden) run(); });
})();
