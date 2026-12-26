
(function(){
  var TH=80,startY=null,startX=0,dy=0,tracking=false;
  var ind=document.getElementById('ptr-ind');
  function editing(){return (document.body&&document.body.classList.contains('scz-editing'))||!!window.__sczEditing;}
  var EXCLUDE='canvas,[data-ptr-off]';
  if(window.__ptrExclude)EXCLUDE+=','+window.__ptrExclude;
  var ZONE=window.__ptrZone||'';
  var HARDBLOCK='canvas,input,select,textarea';
  var PANELS='#studio-acct-panel,#bgmPanel,#studio-lang-menu';
  var STR={ja:['引っぱって更新','はなすと更新'],en:['Pull to refresh','Release to refresh'],ko:['당겨서 새로고침','놓으면 새로고침'],es:['Tira para actualizar','Suelta para actualizar'],fr:['Tirez pour actualiser','Relâchez pour actualiser'],zh:['下拉刷新','松开刷新'],zht:['下拉刷新','放開刷新'],pt:['Puxe para atualizar','Solte para atualizar'],de:['Ziehen zum Aktualisieren','Loslassen zum Aktualisieren'],it:['Tira per aggiornare','Rilascia per aggiornare']};
  function ptrStr(){try{var l=localStorage.getItem('studio-lang');if(l&&STR[l])return STR[l];}catch(e){}return STR.ja;}
  ind.textContent=ptrStr()[0];
  function atTop(){var d=document.scrollingElement||document.documentElement;return (window.scrollY||0)<=0&&d.scrollTop<=0;}
  function hardReload(){
    try{if('caches' in window)caches.keys().then(function(ks){ks.forEach(function(k){if(k.indexOf('studio-core-')===0||k.indexOf('studio-xdom-')===0||k.indexOf('arcade-pwa-')===0)return;caches.delete(k);});});}catch(e){}
    var u=new URL(location.href);u.searchParams.set('_ptr',Date.now().toString());
    location.replace(u.toString());
  }
  document.addEventListener('touchstart',function(e){
    if(e.touches.length!==1){tracking=false;return;}
    if(editing()){tracking=false;return;}
    var t=e.target;
    if(t&&t.closest){
      if(t.closest(HARDBLOCK)){tracking=false;return;}
      if(t.closest(PANELS)){tracking=false;return;}
      if(t.closest(EXCLUDE)&&!(ZONE&&t.closest(ZONE))){tracking=false;return;}
    }
    if(!atTop()){tracking=false;return;}
    startY=e.touches[0].clientY;startX=e.touches[0].clientX;dy=0;tracking=true;
  },{passive:true});
  document.addEventListener('touchmove',function(e){
    if(!tracking||startY===null)return;
    if(editing()){tracking=false;ind.style.transform='translate(-50%,-160%)';return;}
    var dx=e.touches[0].clientX-startX;dy=e.touches[0].clientY-startY;
    if(Math.abs(dx)>Math.abs(dy)){ind.style.transform='translate(-50%,-160%)';return;}
    if(dy>8){
      ind.style.transition='none';
      ind.style.transform='translate(-50%,'+Math.min(dy*0.55,76)+'px)';
      ind.textContent=dy>=TH?ptrStr()[1]:ptrStr()[0];
    }
  },{passive:true});
  function end(){
    if(!tracking)return;tracking=false;
    ind.style.transition='transform .18s ease-out';
    ind.style.transform='translate(-50%,-160%)';
    if(dy>=TH&&!editing())hardReload();
    dy=0;startY=null;
  }
  document.addEventListener('touchend',end);
  document.addEventListener('touchcancel',end);
  // v1.5 (2026-12-23, trackpad fix): wheel / trackpad pull-to-refresh.
  // Trackpads (iPad Magic Keyboard, laptop pads) and mouse wheels deliver
  // wheel events, not touches, so the touch path above never armed from a
  // trackpad pull. At the very top, upward wheel input (deltaY<0 -- the
  // two-finger pull-down gesture) accumulates as a pull, shows the same
  // pill with the same labels, and when the input stops past the same
  // threshold the page refreshes: the wheel equivalent of release-to-refresh.
  // A pull can only START while the page has been resting at the top for
  // 250ms, so flicking back up a long page can never fire it by accident.
  var wHARD=(typeof HARDBLOCK!=='undefined')?HARDBLOCK:'canvas,input,select,textarea';
  var wPANELS=(typeof PANELS!=='undefined')?PANELS:'#studio-acct-panel,#bgmPanel,#studio-lang-menu';
  var wZONE=(typeof ZONE!=='undefined'&&ZONE)?ZONE:'';
  var wEdit=(typeof editing==='function')?editing:function(){return (document.body&&document.body.classList.contains('scz-editing'))||!!window.__sczEditing;};
  var wAcc=0,wTimer=null,wLastScroll=0;
  function wHide(){
    if(wTimer){clearTimeout(wTimer);wTimer=null;}
    wAcc=0;
    ind.style.transition='transform .18s ease-out';
    ind.style.transform='translate(-50%,-160%)';
  }
  function wSettle(){
    wTimer=null;
    var fire=wAcc>=TH&&!wEdit();
    wAcc=0;
    ind.style.transition='transform .18s ease-out';
    ind.style.transform='translate(-50%,-160%)';
    if(fire)hardReload();
  }
  document.addEventListener('scroll',function(){wLastScroll=performance.now();if((window.scrollY||0)>0&&wAcc>0)wHide();},{passive:true});
  document.addEventListener('wheel',function(e){
    if(wEdit()){if(wAcc>0)wHide();return;}
    if(!atTop()){if(wAcc>0)wHide();return;}
    var t=e.target;
    if(t&&t.closest){
      if(t.closest(wHARD)||t.closest(wPANELS)){if(wAcc>0)wHide();return;}
      if(t.closest(EXCLUDE)&&!(wZONE&&t.closest(wZONE))){if(wAcc>0)wHide();return;}
    }
    var d=e.deltaY||0,dx=e.deltaX||0;
    if(Math.abs(dx)>Math.abs(d))return;
    if(e.deltaMode===1)d*=33;else if(e.deltaMode===2)d*=400;
    if(d>=0){if(wAcc>0)wHide();return;}
    if(wAcc===0&&performance.now()-wLastScroll<250)return;
    wAcc+=Math.min(-d,120);
    ind.style.transition='none';
    ind.style.transform='translate(-50%,'+Math.min(wAcc*0.55,76)+'px)';
    ind.textContent=wAcc>=TH?ptrStr()[1]:ptrStr()[0];
    if(wTimer)clearTimeout(wTimer);
    wTimer=setTimeout(wSettle,600);
  },{passive:true});
})();
