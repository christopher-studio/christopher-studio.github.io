
/* NP-1 — portal door magnet (STUDIO adoption round 2, 2026-12-22).
   Spring ledger (STUDIO-CHROME.md, NX-1): pull = magnet(0.35),
   return = spring(320, 24) — a real spring integration, not a bezier,
   so a re-grab mid-flight keeps its velocity (Kinetics: "two numbers,
   not a duration"). The pull is applied to the <a class="card"> shell
   only, as a transform: the interior grammar (plate separation, .card-in
   lift / press) is untouched, the layout never moves, and on leave the
   card springs back to exactly zero and the inline transform is cleared.
   Fine pointers only — touch keeps the existing :active press feedback.
   Disabled entirely under prefers-reduced-motion. Decoration only:
   any failure here must never break the door. */
(function(){
  "use strict";
  try{
    if(!window.matchMedia) return;
    if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if(!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var K=320, C=24;              /* spring(320, 24) */
    var PULL=0.35, RANGE=14;      /* magnet(0.35): normalised pointer offset x 0.35 x 14px => <=4.9px */
    var cards=[].slice.call(document.querySelectorAll(".doors .card"));
    if(!cards.length) return;
    var states=new Map(), rafId=0, lastT=0;
    function makeDone(card){ if(!card.classList.contains("rv-done")) card.classList.add("rv-done"); }
    cards.forEach(function(card){
      card.addEventListener("animationend", function(ev){
        if(ev.target===card && ev.animationName==="rise") makeDone(card);
      });
    });
    /* fallback handover if an entrance animationend was ever missed */
    setTimeout(function(){ cards.forEach(makeDone); }, 3000);
    function state(card){
      var s=states.get(card);
      if(!s){ s={x:0,y:0,vx:0,vy:0,tx:0,ty:0,hover:false,rect:null}; states.set(card,s); }
      return s;
    }
    function loop(t){
      rafId=0;
      var dt=lastT? Math.min((t-lastT)/1000, 0.1) : 0.016;
      lastT=t;
      var alive=false;
      states.forEach(function(s, card){
        var steps=Math.max(1, Math.ceil(dt/0.008)), h=dt/steps, i;
        for(i=0;i<steps;i++){
          s.vx += (-K*(s.x-s.tx) - C*s.vx)*h;
          s.vy += (-K*(s.y-s.ty) - C*s.vy)*h;
          s.x  += s.vx*h;
          s.y  += s.vy*h;
        }
        var settled=Math.abs(s.x-s.tx)<0.02 && Math.abs(s.y-s.ty)<0.02 &&
                    Math.abs(s.vx)<0.5 && Math.abs(s.vy)<0.5;
        if(settled && !s.hover){ s.x=s.tx; s.y=s.ty; s.vx=0; s.vy=0; }
        if(s.x||s.y) card.style.transform="translate3d("+s.x.toFixed(2)+"px,"+s.y.toFixed(2)+"px,0)";
        else if(card.style.transform) card.style.transform="";
        if(s.hover || !settled) alive=true;
      });
      if(alive) rafId=requestAnimationFrame(loop);
      else lastT=0;
    }
    function kick(){ if(!rafId) rafId=requestAnimationFrame(loop); }
    function measure(card, s){
      var r=card.getBoundingClientRect();
      s.rect={left:r.left-s.x, top:r.top-s.y, width:r.width, height:r.height};
    }
    cards.forEach(function(card){
      var s=state(card);
      card.addEventListener("pointerenter", function(ev){
        if(ev.pointerType && ev.pointerType!=="mouse" && ev.pointerType!=="pen") return;
        if(!card.classList.contains("rv-done")) return;
        s.hover=true; measure(card, s); kick();
      });
      card.addEventListener("pointermove", function(ev){
        if(!s.hover || !s.rect) return;
        /* late layout shift (async art / fonts) can stale the rect cached
           at enter; re-measure at most 4x/s so the pull target stays true */
        var now=(window.performance&&performance.now)?performance.now():0;
        if(now-(s.mAt||0)>250){ s.mAt=now; measure(card, s); }
        var hw=s.rect.width/2, hh=s.rect.height/2;
        var nx=hw? (ev.clientX-(s.rect.left+hw))/hw : 0;
        var ny=hh? (ev.clientY-(s.rect.top+hh))/hh : 0;
        nx=Math.max(-1, Math.min(1, nx));
        ny=Math.max(-1, Math.min(1, ny));
        s.tx=nx*PULL*RANGE;
        s.ty=ny*PULL*RANGE;
        kick();
      });
      card.addEventListener("pointerleave", function(){
        s.hover=false; s.tx=0; s.ty=0; kick();
      });
    });
    /* a scrolled page invalidates the cached rect of the hovered card */
    window.addEventListener("scroll", function(){
      states.forEach(function(s, card){ if(s.hover) measure(card, s); });
    }, {passive:true, capture:true});
  }catch(e){ /* decoration only — never break the door */ }
})();
