
/* ============================================================
   Today's viewpoints — 「今日の見方」 (2026-12-23, expanded
   2026-12-23 night per Ryuichi: one card from EVERY room —
   16 rooms, 16 cards). Data: portal-views.<lang>.js (generated
   from each room's own canonical lens / viewpoint data — the
   pool is EVERY record that carries viewpoint text, see
   gen-portal-views2.cjs in the portal-mikata-visuals lane
   folder). Each room's daily card advances by the studio
   DAILY-PICK SEED (local-date serial) through that room's
   pool, preferring entries that carry the record's own image
   (referenced from the room, never copied). An entry is only
   shown in a language its canonical text actually exists in —
   never a fallback text.
   ============================================================ */
(function(){
  var cache={}, loading={};
  var ROOMNAMES={film:'FILM',anime:'ANIME',comics:'COMICS',art:'ART',medicine:'MEDICINE',brain:'BRAIN',sound:'SOUND',manner:'MANNER',tobacco:'TOBACCO',law:'LAW',civ:'CIV',photos:'PHOTOS',vocab:'VOCAB',cocktails:'COCKTAILS',signs:'HANDS',free:'FREE ATLAS'};
  function curLang(){ return (window.__studioLang&&window.__studioLang())||'ja'; }
  function load(L){
    if(cache[L]) return Promise.resolve(cache[L]);
    if(loading[L]) return loading[L];
    /* perf 2026-12-24: today's viewpoint cards also ship as a small
       per-language day bundle (portal-views-day.<lang>.js, tens of KB
       instead of 2-4 MB for the full pool). The full pool file is the
       fallback when the day bundle is missing or stale. */
    loading[L]=loadDayViews(L).then(function(pack){
      if(pack) { cache[L]=pack; return pack; }
      return loadFullViews(L);
    });
    return loading[L];
  }
  function loadDayViews(L){
    return new Promise(function(res){
      function go(){
        var D=window.__PORTAL_VIEWS_DAY__; if(!D||!D.days) return res(null);
        var n=new Date(); var S=Math.round(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000);
        var cards=D.days[String(S)]; if(!cards) return res(null);
        res({data:cards, labels:D.labels||{}});
      }
      if(window.__PORTAL_VIEWS_DAY__ && window.__PORTAL_VIEWS_DAY_LANG__===L) return go();
      var sc=document.createElement('script');
      sc.src='portal-views-day.'+L+'.js';
      sc.onload=function(){ window.__PORTAL_VIEWS_DAY_LANG__=L; go(); };
      sc.onerror=function(){ res(null); };
      document.head.appendChild(sc);
    });
  }
  function loadFullViews(L){
    return new Promise(function(res,rej){
      var sc=document.createElement('script');
      sc.src='portal-views.'+L+'.js';
      sc.onload=function(){
        var d=window.__PORTAL_VIEWS__, lab=window.__PORTAL_VIEW_LABELS__;
        if(d){ cache[L]={data:d, labels:lab||{}}; res(cache[L]); } else rej(new Error('no views'));
      };
      sc.onerror=rej;
      document.head.appendChild(sc);
    });
    return loading[L];
  }
  function esc(t){ return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function serial(){ var n=new Date(); return Math.round(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000); }
  function render(){
    var grid=document.querySelector('.today .td-grid');
    if(!grid) return;
    var L=curLang(), pack=cache[L];
    if(!pack) return;
    var data=pack.data, labels=pack.labels, S=serial();
    var byRoom={}, order=[];
    data.forEach(function(e){ if(!byRoom[e[0]]){ byRoom[e[0]]=[]; order.push(e[0]); } byRoom[e[0]].push(e); });
    var cards=[];
    order.forEach(function(rk){
      var pool=byRoom[rk]; if(!pool||!pool.length) return;
      var start=S%pool.length, pick=null;
      for(var i=0;i<pool.length;i++){ var e=pool[(start+i)%pool.length]; if(e[5]){ pick=e; break; } }
      if(!pick) pick=pool[start];
      cards.push(pick);
    });
    if(cards.length>1){ var r=S%cards.length; cards=cards.slice(r).concat(cards.slice(0,r)); }
    var old=grid.querySelectorAll('.mv-card');
    for(var o=0;o<old.length;o++) old[o].remove();
    var lp=document.getElementById('lpSection');
    cards.forEach(function(e){
      var lab=labels[e[1]]||'';
      var a=document.createElement('a');
      a.className='td-card mv-card';
      a.href=e[4];
      var img='';
      if(e[5]) img='<span class="mv-img'+(e[0]==='signs'?' fig':'')+'"><img src="'+esc(e[5])+'" alt="" loading="lazy" onerror="this.parentElement.style.display=\'none\'"></span>';
      a.innerHTML=img
        +'<span class="td-lab">'+esc((ROOMNAMES[e[0]]||e[0].toUpperCase())+(lab?' \u00B7 '+lab:''))+'</span>'
        +'<span class="td-t mv-t">'+esc(e[2])+'</span>'
        +'<span class="td-s mv-s">'+esc(e[3])+'</span>';
      var x=e[6];
      if(x){
        var more='', ri;
        if(x.r) for(ri=0;ri<x.r.length;ri++) more+='<span class="mv-row">'+(x.r[ri][0]?'<span class="mv-rl">'+esc(x.r[ri][0])+'</span>':'')+'<span class="mv-rt">'+esc(x.r[ri][1])+'</span></span>';
        if(x.m) more+='<span class="mv-m">'+x.m.map(function(c){return '<span class="mv-chip">'+esc(c)+'</span>';}).join('')+'</span>';
        if(x.l) more+='<span class="mv-rel"><span class="mv-rl">'+esc(labels.mvRelated||'')+'</span>'+x.l.map(function(r){return '<span class="mv-rchip" data-rel="'+esc(r[1])+'" role="link" tabindex="0">'+esc(r[0])+'</span>';}).join('')+'</span>';
        if(more) a.insertAdjacentHTML('beforeend','<span class="mv-more">'+more+'</span>');
      }
      if(!window.__mvRelBound){ window.__mvRelBound=1;
        document.addEventListener('click', function(ev){ var c=ev.target&&ev.target.closest?ev.target.closest('.mv-rchip'):null; if(!c) return; ev.preventDefault(); ev.stopPropagation(); var h=c.getAttribute('data-rel'); if(h) location.href=h; }, true);
        document.addEventListener('keydown', function(ev){ if((ev.key==='Enter'||ev.key===' ')&&ev.target&&ev.target.classList&&ev.target.classList.contains('mv-rchip')){ ev.preventDefault(); var h=ev.target.getAttribute('data-rel'); if(h) location.href=h; } });
      }
      if(lp) grid.insertBefore(a, lp); else grid.appendChild(a);
    });
    var line=document.getElementById('tdLine');
    if(line&&line.textContent.indexOf('{N}')>=0) line.textContent=line.textContent.replace('{N}',String(cards.length));
  }
  var sec=document.querySelector('section.today');
  if(sec){
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){
        if(es.some(function(e){return e.isIntersecting;})){ io.disconnect(); load(curLang()).then(render).catch(function(){}); }
      },{rootMargin:'400px'});
      io.observe(sec);
    }else{ load(curLang()).then(render).catch(function(){}); }
  }
  document.addEventListener('studio-lang-change', function(){ load(curLang()).then(render).catch(function(){}); });
})();
