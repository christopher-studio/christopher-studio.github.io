
/* trial #56 liquid glass — one SVG displacement filter per door card,
   sized to the card (ResizeObserver); the @supports block in the CSS
   wires the refraction in via .lg-on. Character: toy lens / candy glass —
   a springier rim warp than the photo wall's darkroom plate, because
   these doors lean, wear tape and point at each other. Same technique
   family, different personality. Gates: no backdrop-filter, no url()
   support, or reduced transparency -> plain glass, unchanged. */
(function(){
  try{
    if(!window.CSS || !CSS.supports) return;
    if(!CSS.supports("backdrop-filter","blur(1px)")) return;
    if(!CSS.supports("backdrop-filter","url(\"#lgSign\")")) return;
    var defs = document.getElementById("lgDefs");
    if(!defs) return;
    var MAP = "portal-lg-map.png";
    var NS = "http://www.w3.org/2000/svg";
    var mq = window.matchMedia("(prefers-reduced-transparency: reduce)");
    var built = [];
    function build(el, id, scale, pad){
      if(!el) return;
      var f = document.createElementNS(NS,"filter");
      f.setAttribute("id", id);
      f.setAttribute("filterUnits","userSpaceOnUse");
      f.setAttribute("color-interpolation-filters","sRGB");
      var im = document.createElementNS(NS,"feImage");
      im.setAttribute("href", MAP);
      im.setAttribute("preserveAspectRatio","none");
      im.setAttribute("result","map");
      var dm = document.createElementNS(NS,"feDisplacementMap");
      dm.setAttribute("in","SourceGraphic");
      dm.setAttribute("in2","map");
      dm.setAttribute("scale", String(scale));
      dm.setAttribute("xChannelSelector","R");
      dm.setAttribute("yChannelSelector","G");
      f.appendChild(im); f.appendChild(dm); defs.appendChild(f);
      var rec = {el:el, f:f, im:im, pad:pad, w:0, h:0};
      built.push(rec);
      fit(rec);
      if(window.ResizeObserver) new ResizeObserver(function(){ fit(rec); }).observe(el);
    }
    function fit(rec){
      var w = rec.el.offsetWidth, h = rec.el.offsetHeight;
      if(!w || !h) return;
      if(Math.abs(w-rec.w) < 3 && Math.abs(h-rec.h) < 3) return;
      rec.w = w; rec.h = h;
      var W = String(w + 2*rec.pad), H = String(h + 2*rec.pad), P = String(-rec.pad);
      rec.f.setAttribute("x", P); rec.f.setAttribute("y", P);
      rec.f.setAttribute("width", W); rec.f.setAttribute("height", H);
      rec.im.setAttribute("x", P); rec.im.setAttribute("y", P);
      rec.im.setAttribute("width", W); rec.im.setAttribute("height", H);
    }
    function apply(){
      for(var i=0;i<built.length;i++){
        if(mq.matches) built[i].el.classList.remove("lg-on");
        else built[i].el.classList.add("lg-on");
      }
    }
    /* PERF (2026-12-21): the four door-card lenses (lgCardA/P/C/T) are
       retired — the doors' grounds are opaque theme gradients, so the
       refraction never showed, yet each lens forced a full-card
       backdrop raster on every frame. The smaller surfaces keep
       theirs, now riding on ::before glass layers. */
    /* studio round: gentler lenses for the smaller surfaces —
       sign plate 14, badge lens 18, directory 16, room plates 12,
       footer pill 10. Text is never distorted (backdrop only). */
    build(document.getElementById("signBar"), "lgSign", 14, 18);
    build(document.getElementById("badgeGlass"), "lgBadge", 18, 14);
    build(document.getElementById("deskStrip"), "lgDesk", 16, 18);
    build(document.getElementById("roomPlateA"), "lgRoomA", 12, 12);
    build(document.getElementById("roomPlateP"), "lgRoomP", 12, 12);
    build(document.getElementById("roomPlateC"), "lgRoomC", 12, 12);
    build(document.getElementById("roomPlateT"), "lgRoomT", 12, 12);
    build(document.getElementById("footPill"), "lgFoot", 10, 10);
    apply();
    if(mq.addEventListener) mq.addEventListener("change", apply);
    window.addEventListener("load", function(){
      for(var i=0;i<built.length;i++) fit(built[i]);
      apply();
    });
  }catch(e){ /* decoration only — never break the door */ }
})();
