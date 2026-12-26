
/* ===== adopted signature motions (2026-12-05) =====
   BRAIN A (books rock/shift + light sweep), PHOTOS B (prints pull out in
   turn), HANDS (fingerspelling morph
   S-I-G-N-S with a live current-letter readout at the hand's left).
   Every SVG movement is written to transform/opacity
   ATTRIBUTES from this one rAF loop — no CSS transforms on SVG internals.
   Drivers run only while their card's logo-box carries .inview (the
   portal's own IntersectionObserver); reduced motion renders one static
   frame and starts nothing. */
(function(){
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function box(name){ return document.querySelector('[data-logo="'+name+'"]'); }
  function inView(b){
    if(!b) return false;
    if(b.classList.contains("inview")) return true;
    var c = b.closest ? b.closest(".card") : null;
    return !!(c && c.classList.contains("inview"));
  }
  function ease(u){ return u<0?0:u>1?1:u*u*(3-2*u); }
  function kf(frames, t){
    if(t<=frames[0][0]) return frames[0][1];
    for(var i=1;i<frames.length;i++){
      if(t<=frames[i][0]){
        var p0=frames[i-1], p1=frames[i], u=(t-p0[0])/(p1[0]-p0[0]);
        return p0[1]+(p1[1]-p0[1])*ease(u);
      }
    }
    return frames[frames.length-1][1];
  }
  function phase(now, dur, off){ var p=((now/1000+(off||0))%dur+dur)%dur; return p/dur; }
  var dbg = {brain:{}, photos:{}, hands:{}, signs:{}};
  window.__mot = dbg;

  /* ---------- BRAIN A ---------- */
  var bBox = box("brain"), bBook=null, bBookI=null, bBookA=null, bSweep=null;
  var bBase = {a:9, x:387.6, y:103};
  if(bBox){
    bBook = bBox.querySelector(".mot-book");
    bBookI = bBox.querySelector(".mot-book-i");
    bBookA = bBox.querySelector(".mot-book-a");
    if(bBox.parentElement) bSweep = bBox.parentElement.querySelector(".mot-sweep");
    if(bBook){
      var m = /rotate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)[ ,]+(-?[\d.]+)\s*\)/.exec(bBook.getAttribute("transform")||"");
      if(m) bBase = {a:parseFloat(m[1]), x:parseFloat(m[2]), y:parseFloat(m[3])};
    }
  }
  var BOOKLIFE=[[0,0],[.40,0],[.48,9.5],[.57,-4.5],[.64,1.8],[.70,0],[1,0]];
  var BOOKSHIFT=[[0,0],[.46,0],[.57,3.4],[.70,-1.2],[.82,0],[1,0]];
  var BOOKSHIFT2=[[0,0],[.50,0],[.61,-2.8],[.74,1],[.86,0],[1,0]];
  var SWEEPKF=[[0,-70],[.42,260],[1,260]];
  function driveBrain(now){
    if(bBook){ var a=kf(BOOKLIFE, phase(now,6.8,0)); bBook.setAttribute("transform","rotate("+(bBase.a+a).toFixed(3)+" "+bBase.x+" "+bBase.y+")"); dbg.brain.rock=a; }
    if(bBookI){ var t1=kf(BOOKSHIFT, phase(now,7.2,0)); bBookI.setAttribute("transform","translate("+t1.toFixed(3)+" 0)"); dbg.brain.shiftI=t1; }
    if(bBookA){ var t2=kf(BOOKSHIFT2, phase(now,9.4,5)); bBookA.setAttribute("transform","translate("+t2.toFixed(3)+" 0)"); dbg.brain.shiftA=t2; }
    if(bSweep){ var sw=kf(SWEEPKF, phase(now,4.2,0)); bSweep.style.transform="translateX("+sw.toFixed(2)+"%)"; dbg.brain.sweep=sw; }
  }

  /* ---------- PHOTOS B ---------- */
  var pBox = box("photos"), pPrints = [];
  if(pBox){
    pBox.querySelectorAll(".print").forEach(function(el, i){
      var bb = el.getBBox();
      pPrints.push({el:el, i:i, cx:bb.x+bb.width/2, top:bb.y});
    });
  }
  var PULL_TY=[[0,0],[.34,0],[.48,24],[.72,24],[.88,0],[1,0]];
  var PULL_SC=[[0,1],[.34,1],[.48,1.32],[.72,1.32],[.88,1],[1,1]];
  function drivePhotos(now){
    for(var k=0;k<pPrints.length;k++){
      var P=pPrints[k], ph=phase(now, 7, -P.i*1.1);
      var ty=kf(PULL_TY, ph), sc=kf(PULL_SC, ph);
      P.el.setAttribute("transform","translate(0 "+ty.toFixed(3)+") translate("+P.cx+" "+P.top+") scale("+sc.toFixed(4)+") translate("+(-P.cx)+" "+(-P.top)+")");
      if(k===0){ dbg.photos.ty=ty; dbg.photos.sc=sc; }
    }
  }

  /* ---------- HANDS: fingerspelling morph ----------
     Poses are the canonical HANDS recipes (the signs page's ALPHA
     table, ported to all 26 letters 2026-12-06, Ryuichi order),
     f = curl per finger in [index, middle, ring, pinky] order. The
     port is mechanical: the ALPHA finger states (2 straight /
     1 half / 0 folded) become this model's ext / half / curl
     triples, the ALPHA rotation is carried over, and each ALPHA
     thumb style is drawn with the same base-to-tip geometry the
     signs page's handSVG uses, as this model's 3-point thumb:
       frontdiag S / frontmid I,J,R,X,Z / up A,G,Q / tucktip M,N /
       across B / diag C / pinch D,F / fronte E / tuck H,U,V /
       out L,Y / peekV K,P / peekT T / front W.
     The drawing is one anatomical silhouette (see HFING below): the
     recipes fix WHICH fingers are open/folded; the shape itself is a
     real-proportioned hand. Every scalar is spring-driven, so the hand
     MORPHS continuously; at rest the pose is the recipe. */
  var hBox = box("signs");
  var hStage = document.getElementById("hsArt");
  var hsWordEl = document.getElementById("hsWordTxt");
  dbg.hands.mode = "spell";
  dbg.hands.sign = "";
  var HA = "#E8A33D";
  var HSEAM = 'stroke="rgba(11,12,14,.38)" stroke-width="1.6" fill="none" stroke-linecap="round"';
  var HEDGE = 'stroke="#7A4E0E" stroke-width="1.5" stroke-linejoin="round"';
  /* Anatomical hand model (2026-12-05 rebuild, Ryuichi capture: the old
     uniform bars + box fist read as "a box with a band"). The hand is ONE
     closed silhouette outline (21 points) plus a tapered thumb shape.
     Finger proportions follow the real hand: middle longest, ring and
     index next, pinky shortest AND thinnest, each finger its own width —
     no uniform bars, no melted masses, no impossible joints. Finger
     order left->right is index, middle, ring, pinky (thumb side left).
     Each finger owns three silhouette triples (outer-mid / tip /
     inner-mid) for extended / half / curled; a pose picks one triple per
     finger, so a curled finger collapses to a knuckle bump on the fist's
     top edge and the four bumps stay individually readable, with the
     thumb crossing the front as its own tapered shape. */
  var HFING = [
    { ext:[[35.2,41.5],[39.5,28],[43.8,41.5]],     half:[[34.6,50.5],[39.5,46.5],[44.4,50.5]], curl:[[35.7,54],[39.5,51.5],[43.3,54]] },
    { ext:[[43.6,41.5],[48,23.5],[52.4,41.5]],     half:[[43.1,50],[48,46],[52.9,50]],         curl:[[44,53.5],[48,50.5],[52,53.5]] },
    { ext:[[52.3,42.5],[56.5,26],[60.7,42.5]],     half:[[51.6,50.5],[56.5,47],[61.4,50.5]],   curl:[[52.7,54],[56.5,51],[60.3,54]] },
    { ext:[[61.3,47],[64.5,34],[67.7,47]],         half:[[60.6,51],[64.5,48],[68.4,51]],       curl:[[61.3,54.5],[64.5,52],[67.7,54.5]] }
  ];
  var HTIPY = [[28,51.5],[23.5,50.5],[26,51],[34,52]]; /* per-finger tip y: [extended, curled] */
  function hOutlinePts(modes){
    var pts = [[36.8,99],[33.9,80],[34.2,63]];
    for(var i=0;i<4;i++){
      var t = HFING[i][modes[i]];
      pts.push(t[0], t[1], t[2]);
      if(i<3){
        var u = HFING[i+1][modes[i+1]];
        var vOff = (modes[i]==="half" || modes[i+1]==="half") ? 0 : 2.6;
        pts.push([ (t[2][0]+u[0][0])/2, (t[2][1]+u[0][1])/2 + vOff ]);
      }
    }
    pts.push([68.6,63],[69.1,80],[63.2,99]);
    return pts;
  }
  function hPose(modes, thumb, rot){
    var o = hOutlinePts(modes), arr = [];
    for(var i=0;i<o.length;i++){ arr.push(o[i][0], o[i][1]); }
    for(var j=0;j<3;j++){ arr.push(thumb[j][0], thumb[j][1]); }
    arr.push(rot);
    return arr;
  }
  /* hPoseX: hPose plus per-point outline shifts — how the ALPHA
     spread (K / P / V / W) and cross (R) flags are carried in this
     silhouette model: the named outline points move, nothing else
     about the hand changes. Point indices follow hOutlinePts:
     3-5 index, 6 valley, 7-9 middle, 10 valley, 11-13 ring,
     14 valley, 15-17 pinky. The shifts mirror the signs renderer:
     spread fans the raised fingers apart by the same total gap,
     cross rotates the index and middle tips toward and past each
     other (about their bases) and lifts the valley between them,
     so the two fingers overlap instead of standing side by side. */
  function hPoseX(modes, thumb, rot, adj){
    var arr = hPose(modes, thumb, rot);
    for(var k in adj){ var p = +k; arr[p*2] += adj[k][0]; arr[p*2+1] += adj[k][1]; }
    return arr;
  }
  var HSPREAD2 = {3:[-2.5,0],4:[-2.5,0],5:[-2.5,0],7:[2.5,0],8:[2.5,0],9:[2.5,0]};
  var HSPREAD3 = {3:[-3,0],4:[-3,0],5:[-3,0],6:[-1.5,0],10:[1.5,0],11:[3,0],12:[3,0],13:[3,0]};
  var HCROSS = {4:[5,0.4],8:[-5.8,0.5],6:[0,-7]};
  var HSEQ = [
    {L:"S", f:[1,1,1,1],     pts:hPose(["curl","curl","curl","curl"], [[36,74],[50,64.5],[64,55.5]], 0)},
    {L:"I", f:[1,1,1,0],     pts:hPose(["curl","curl","curl","ext"],  [[36,76],[49,70.5],[62,66]], 0)},
    {L:"G", f:[0,1,1,1],     pts:hPose(["ext","curl","curl","curl"],  [[37,72],[33.5,58],[34.5,45]], -90)},
    {L:"N", f:[0.5,0.5,1,1], pts:hPose(["half","half","curl","curl"], [[38,76],[47,67],[53.5,57.5]], 0)},
    {L:"S", f:[1,1,1,1],     pts:hPose(["curl","curl","curl","curl"], [[36,74],[50,64.5],[64,55.5]], 0)},
    /* A-Z port (2026-12-06): the remaining 22 letters, appended so
       the audited S / I / G / N entries above keep their indices.
       Thumb triples follow the signs page's handSVG geometry for
       each letter's ALPHA thumb style (see the header comment).
       Flags this silhouette cannot draw literally: pinch (D, F)
       rests on the finger states plus the thumb tip meeting the
       folded fingertips; oval (O) is all four fingers half-bent in
       an arc with the thumb rising to meet them; hook (X) is the
       index half-bent; J is I's pose (its ALPHA arrow is motion,
       and the spring morph is this card's motion). */
    {L:"A", f:[1,1,1,1],     pts:hPose(["curl","curl","curl","curl"], [[37,72],[33.5,58],[34.5,45]], 0)},
    {L:"B", f:[0,0,0,0],     pts:hPose(["ext","ext","ext","ext"], [[36,88],[49,80],[61,72]], 0)},
    {L:"C", f:[.5,.5,.5,.5], pts:hPose(["half","half","half","half"], [[35,86],[39,72],[44,59]], 0)},
    {L:"D", f:[0,1,1,1],     pts:hPose(["ext","curl","curl","curl"], [[36,85],[41,67],[47,53]], 0)},
    {L:"E", f:[1,1,1,1],     pts:hPose(["curl","curl","curl","curl"], [[36,75],[50,68],[63,62]], 0)},
    {L:"F", f:[1,0,0,0],     pts:hPose(["curl","ext","ext","ext"], [[37,84],[30,63],[26.5,48]], 0)},
    {L:"H", f:[0,0,1,1],     pts:hPose(["ext","ext","curl","curl"], [[38,87],[51,81],[63,75]], -90)},
    {L:"J", f:[1,1,1,0],     pts:hPose(["curl","curl","curl","ext"], [[36,76],[49,70.5],[62,66]], 0)},
    {L:"K", f:[0,0,1,1],     pts:hPoseX(["ext","ext","curl","curl"], [[41,78],[43,60],[44.5,43]], 0, HSPREAD2)},
    {L:"L", f:[0,1,1,1],     pts:hPose(["ext","curl","curl","curl"], [[36,70],[23,62],[11,56]], 0)},
    {L:"M", f:[.5,.5,.5,1],  pts:hPose(["half","half","half","curl"], [[38,76],[47,67],[53.5,57.5]], 0)},
    {L:"O", f:[.5,.5,.5,.5], pts:hPose(["half","half","half","half"], [[36,78],[43,68],[52,63]], 0)},
    {L:"P", f:[0,0,1,1],     pts:hPoseX(["ext","ext","curl","curl"], [[41,78],[43,60],[44.5,43]], 140, HSPREAD2)},
    {L:"Q", f:[0,1,1,1],     pts:hPose(["ext","curl","curl","curl"], [[37,72],[33.5,58],[34.5,45]], 168)},
    {L:"R", f:[0,0,1,1],     pts:hPoseX(["ext","ext","curl","curl"], [[36,76],[49,70.5],[62,66]], 0, HCROSS)},
    {L:"T", f:[1,1,1,1],     pts:hPose(["curl","curl","curl","curl"], [[43,60],[43,52],[43,45]], 0)},
    {L:"U", f:[0,0,1,1],     pts:hPose(["ext","ext","curl","curl"], [[38,87],[51,81],[63,75]], 0)},
    {L:"V", f:[0,0,1,1],     pts:hPoseX(["ext","ext","curl","curl"], [[38,87],[51,81],[63,75]], 0, HSPREAD2)},
    {L:"W", f:[0,0,0,1],     pts:hPoseX(["ext","ext","ext","curl"], [[36,90],[49,86],[62,81]], 0, HSPREAD3)},
    {L:"X", f:[.5,1,1,1],    pts:hPose(["half","curl","curl","curl"], [[36,76],[49,70.5],[62,66]], 0)},
    {L:"Y", f:[1,1,1,0],     pts:hPose(["curl","curl","curl","ext"], [[36,70],[23,62],[11,56]], 0)},
    {L:"Z", f:[0,1,1,1],     pts:hPose(["ext","curl","curl","curl"], [[36,76],[49,70.5],[62,66]], 0)}
  ];
  var hCur = HSEQ[0].pts.slice();
  var hVel = hCur.map(function(){ return 0; });
  var hTgt = HSEQ[0].pts.slice();
  var hStep = 0, hStepTime = 0, hT0 = performance.now();
  function hSetStep(n){
    hStep = n; hTgt = HSEQ[n].pts;
    dbg.hands.step = n;
  }
  /* live letter readout: the pose hCur is currently closest to, with each
     scalar normalised by its range across the five recipe targets */
  var HTGTS = HSEQ.map(function(p){ return p.pts; });
  var HN = HTGTS[0].length;
  var HSC = [];
  for(var si=0; si<HN; si++){
    var mn=1e9, mx=-1e9;
    for(var sn=0; sn<HTGTS.length; sn++){ mn=Math.min(mn,HTGTS[sn][si]); mx=Math.max(mx,HTGTS[sn][si]); }
    HSC.push(Math.max(1, mx-mn));
  }
  var hLetterCur = "S", hLetterCand = "S", hLetterCandSince = 0;
  function hNearest(){
    var best=0, bd=1e18;
    for(var n=0;n<HTGTS.length;n++){
      var t=HTGTS[n], d=0;
      for(var i=0;i<HN;i++){ var df=(hCur[i]-t[i])/HSC[i]; d+=df*df; }
      if(d<bd){ bd=d; best=n; }
    }
    return best;
  }
  /* (hUpdateLetter, the old live-letter readout tracker, was removed in
     the 2026-12-21 stage rebuild: the word strip now names the item the
     player picked, set once per item by hsSetWord.) */
  function hSmooth(pts){
    var n = pts.length, d = "";
    for(var i=0;i<n;i++){
      var p0 = pts[(i+n-1)%n], p1 = pts[i], p2 = pts[(i+1)%n], p3 = pts[(i+2)%n];
      if(i===0) d = "M"+p1[0].toFixed(1)+" "+p1[1].toFixed(1);
      d += "C"+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+" "+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+" "+
           (p2[0]-(p3[0]-p1[0])/6).toFixed(1)+" "+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+" "+
           p2[0].toFixed(1)+" "+p2[1].toFixed(1);
    }
    return d+"Z";
  }
  function hNrm(p, q){
    var dx = q[0]-p[0], dy = q[1]-p[1], l = Math.sqrt(dx*dx+dy*dy) || 1;
    return [-dy/l, dx/l];
  }
  /* the thumb as a tapered filled shape (base 9.2 wide -> tip 4.8) with a
     rounded tip — never a fat round stroke lying across the fist */
  function hThumbPath(a, b, c){
    var nA = hNrm(a,b), nB = hNrm(a,c), nC = hNrm(b,c);
    var wA = 4.6, wB = 3.7, wC = 2.4;
    var tx = c[0]+(c[0]-b[0])*0.16, ty = c[1]+(c[1]-b[1])*0.16;
    return "M"+(a[0]+nA[0]*wA).toFixed(1)+" "+(a[1]+nA[1]*wA).toFixed(1)+
      "L"+(b[0]+nB[0]*wB).toFixed(1)+" "+(b[1]+nB[1]*wB).toFixed(1)+
      "L"+(c[0]+nC[0]*wC).toFixed(1)+" "+(c[1]+nC[1]*wC).toFixed(1)+
      "Q"+tx.toFixed(1)+" "+ty.toFixed(1)+" "+(c[0]-nC[0]*wC).toFixed(1)+" "+(c[1]-nC[1]*wC).toFixed(1)+
      "L"+(b[0]-nB[0]*wB).toFixed(1)+" "+(b[1]-nB[1]*wB).toFixed(1)+
      "L"+(a[0]-nA[0]*wA).toFixed(1)+" "+(a[1]-nA[1]*wA).toFixed(1)+
      "Q"+a[0].toFixed(1)+" "+(a[1]+3.5).toFixed(1)+" "+(a[0]+nA[0]*wA).toFixed(1)+" "+(a[1]+nA[1]*wA).toFixed(1)+"Z";
  }
  /* how folded finger fi currently is, from its tip height (0 = extended) */
  function hCurlProxy(fi){
    var y = hCur[fi*8+9];
    var e = HTIPY[fi][0], c = HTIPY[fi][1];
    return Math.max(0, Math.min(1, (y-e)/(c-e)));
  }
  var HFCX = [39.5,48,56.5,64.5], HFHW = [3.8,4.0,3.8,3.2];
  function hRender(now){
    if(!hStage) return;
    var bob = Math.sin((now-hT0)/1500)*3.0;
    var sway = Math.sin((now-hT0)/2100)*1.7;
    var pts = [];
    for(var i=0;i<21;i++) pts.push([hCur[i*2], hCur[i*2+1]]);
    /* the hand renders inside the ONE stage svg (viewBox 0 0 300 190,
       shared with the word-sign figures) as a nested svg, so the stage
       always carries a single, fixed viewBox and the hand sits centred
       at the same scale the figures use; the nested viewport rides
       13 units up so the wrist's ink bottom (189) lands on the
       figures' own bottom line (176) */
    var s = '<svg class="hs-stage-svg" viewBox="0 0 300 190" role="img" aria-label="fingerspelling hand"><svg viewBox="0 0 100 104" x="58.5" y="-13" width="183" height="190">';
    s += '<g transform="translate(0 '+bob.toFixed(2)+')">';
    s += '<g transform="rotate('+(hCur[48]+sway).toFixed(2)+' 50 58)">';
    s += '<path d="'+hSmooth(pts)+'" fill="'+HA+'" '+HEDGE+'/>';
    var prox = [hCurlProxy(0), hCurlProxy(1), hCurlProxy(2), hCurlProxy(3)];
    /* seams dropping from each valley between two folded fingers */
    for(var v=0; v<3; v++){
      var so = Math.min(prox[v], prox[v+1]);
      if(so > 0.5){
        var vx = hCur[v*8+12], vy = hCur[v*8+13];
        s += '<path d="M'+vx.toFixed(1)+' '+(vy+2.5).toFixed(1)+' L'+vx.toFixed(1)+' '+(vy+9.5).toFixed(1)+'" '+HSEAM+' opacity="'+Math.min(0.85,(so-0.5)*1.7).toFixed(2)+'"/>';
      }
    }
    /* one crease across the folded-finger row when 3+ fingers are folded */
    var nFold = 0, sumFold = 0;
    for(var q=0;q<4;q++){ if(prox[q] > 0.55){ nFold++; sumFold += prox[q]; } }
    if(nFold >= 3){
      s += '<path d="M37 63.5 Q51 66.5 66.5 63.5" '+HSEAM+' opacity="'+Math.min(0.8,(sumFold/nFold-0.55)*1.6).toFixed(2)+'"/>';
    }
    /* joint crease across each extended finger */
    for(var e2=0;e2<4;e2++){
      if(prox[e2] < 0.25){
        var tipY = hCur[e2*8+9], jy2 = (57+tipY)/2 + 1;
        s += '<path d="M'+(HFCX[e2]-HFHW[e2]+0.9).toFixed(1)+' '+jy2.toFixed(1)+' Q'+HFCX[e2]+' '+(jy2+1.6).toFixed(1)+' '+(HFCX[e2]+HFHW[e2]-0.9).toFixed(1)+' '+jy2.toFixed(1)+'" stroke="rgba(122,78,14,.42)" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="'+((0.25-prox[e2])*2).toFixed(2)+'"/>';
      }
    }
    /* thumb on top (it crosses the front in S / I / N) */
    var ta = [hCur[42],hCur[43]], tb = [hCur[44],hCur[45]], tc = [hCur[46],hCur[47]];
    s += '<path d="'+hThumbPath(ta,tb,tc)+'" fill="'+HA+'" '+HEDGE+'/>';
    var nT = hNrm(tb,tc);
    var mx = tb[0]+(tc[0]-tb[0])*0.55, my = tb[1]+(tc[1]-tb[1])*0.55;
    s += '<path d="M'+(mx-nT[0]*3.1).toFixed(1)+' '+(my-nT[1]*3.1).toFixed(1)+' L'+(mx+nT[0]*3.1).toFixed(1)+' '+(my+nT[1]*3.1).toFixed(1)+'" stroke="rgba(122,78,14,.45)" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
    s += '</g></g></svg></svg>';
    hStage.innerHTML = s;
    dbg.hands.rot = hCur[48];
  }
  /* ---------- HANDS: word signs from the dictionary ----------
     Ported from the HANDS page itself (sign-language/index.html):
     the same 138 fig recipes, the same glyph paths, the same motion
     reader (spring travel along the recipe's own arrow, taps, rubs,
     shape crossfades) — so what the card shows can never drift from
     the dictionary. Presentation is adapted to this cream stage
     only: the figure's taupe lines go one shade deeper, and the
     solid hand takes the portal hand's own dark edge. The player
     below draws every item uniformly at random from one combined
     pool — these 138 signs plus the fingerspelling letters — and
     the readout at the left carries the whole word while a sign
     plays. */
  var HSIGNS = [{"en":"HELLO","fig":{"h":[["palm",106,46,0.62,0,0],["palm",56,66,0.62,-32,1]],"a":["M92 28 Q60 26 52 44"]}},{"en":"GOODBYE","fig":{"h":[["palm",104,54,0.62,0,0]],"k":[[128,30]],"t":[[146,36,"×2"]]}},{"en":"THANK YOU","fig":{"h":[["palm",150,110,0.62,0,0],["palm",216,152,0.78,18,1]],"a":["M170 122 Q198 134 206 144"],"t":[[192,104,"OUT"]]}},{"en":"PLEASE","fig":{"h":[["palm",150,142,0.66,90,0,1,1]],"a":["M174 140 A12 12 0 1 1 186 128"]}},{"en":"SORRY","fig":{"h":[["fist",150,140,0.95,0,0,1,1]],"a":["M174 140 A12 12 0 1 1 186 128"]}},{"en":"WELCOME","fig":{"low":1,"h":[["palm",76,192,0.6,-18,0],["palm",124,200,0.6,8,1]],"a":["M90 174 Q112 168 122 180"]}},{"en":"GOOD","fig":{"h":[["palm",150,164,0.6,90,2,1],["palm",150,110,0.6,0,0],["palm",150,148,0.6,90,1]],"a":["M172 118 L172 138"]}},{"en":"BAD","fig":{"h":[["palm",150,110,0.6,0,0],["palm",204,138,0.6,165,1]],"a":["M168 114 Q192 118 198 128"]}},{"en":"NICE","fig":{"h":[["palm",152,156,0.6,90,2,1],["palm",126,142,0.6,90,0],["palm",184,142,0.6,90,1]],"a":["M142 128 L172 128"]}},{"en":"FINE","fig":{"h":[["palm",150,140,0.64,0,0,1,1]],"t":[[188,124,"×2"]]}},{"en":"HAPPY","fig":{"h":[["palm",150,146,0.66,0,0,1,1],["palm",150,106,0.66,0,1,1,1]],"a":["M126 132 Q118 114 126 100"],"t":[[188,96,"×2"]]}},{"en":"SAD","fig":{"h":[["palm",112,56,0.6,0,0,1,1],["palm",188,56,0.6,0,0,null,1],["palm",112,96,0.6,0,1,1,1],["palm",188,96,0.6,0,1,null,1]],"a":["M84 66 L84 88","M216 66 L216 88"]}},{"en":"LOVE","fig":{"h":[["fist",130,140,0.95,-18,0],["fist",170,140,0.95,18,0,1]]}},{"en":"LIKE","fig":{"h":[["palm",150,140,0.62,0,0],["pinch",202,116,0.95,0,1]],"a":["M168 128 Q186 120 194 114"]}},{"en":"ANGRY","fig":{"h":[["claw",150,84,0.72,0,0,1,1],["claw",150,52,0.8,0,1,1,1]],"a":["M178 76 Q186 60 178 48"]}},{"en":"TIRED","fig":{"h":[["palm",112,128,0.58,0,0,1,1],["palm",188,128,0.58,0,0,null,1],["palm",112,156,0.58,-28,1,1,1],["palm",188,156,0.58,28,1,null,1]],"a":["M84 136 L84 148","M216 136 L216 148"]}},{"en":"HUNGRY","fig":{"h":[["chand",150,104,0.85,0,0],["chand",150,164,0.85,0,1]],"a":["M176 112 L176 152"]}},{"en":"EXCITED","fig":{"h":[["palm",126,142,0.5,0,0,1,1],["palm",174,142,0.5,0,0,null,1],["palm",126,112,0.5,0,1,1,1],["palm",174,120,0.5,0,1,null,1]],"a":["M104 128 Q98 116 104 106","M196 128 Q202 118 196 110"]}},{"en":"FRIEND","fig":{"h":[["hook",136,132,0.85,90,0],["hook",164,132,0.85,-90,0,1]],"t":[[196,120,"×2"]]}},{"en":"FAMILY","fig":{"h":[["fhand",100,134,0.62,0,0],["fhand",200,134,0.62,0,0,1],["fhand",136,142,0.62,0,1],["fhand",164,142,0.62,0,1,1]],"a":["M112 116 Q126 122 132 132","M188 116 Q174 122 168 132"]}},{"en":"MOTHER","fig":{"h":[["palm",150,110,0.62,0,0]],"t":[[188,98,"×2"]]}},{"en":"FATHER","fig":{"h":[["palm",150,58,0.62,0,0]],"t":[[188,44,"×2"]]}},{"en":"TEACHER","fig":{"h":[["pinch",108,46,0.7,0,0],["pinch",192,46,0.7,0,0,1],["pinch",90,88,0.7,0,1],["pinch",210,88,0.7,0,1,1]],"a":["M100 62 Q88 72 88 80","M200 62 Q212 72 212 80"]}},{"en":"DEAF","fig":{"h":[["index",110,62,0.6,0,0],["index",130,80,0.6,0,1]],"a":["M116 70 Q124 76 128 78"]}},{"en":"EAT","fig":{"h":[["pinch",150,98,0.85,0,0]],"k":[[150,84]],"t":[[184,100,"×2"]]}},{"en":"DRINK","fig":{"h":[["chand",150,86,0.85,-14,0]],"a":["M176 62 Q190 74 182 90"]}},{"en":"GO","fig":{"h":[["index",112,124,0.62,90,0],["index",112,150,0.62,90,0,1],["index",180,124,0.62,90,1],["index",180,150,0.62,90,1,1]],"a":["M140 108 L168 108","M140 168 L168 168"]}},{"en":"COME","fig":{"h":[["index",184,124,0.62,90,0],["index",184,150,0.62,90,0,1],["index",120,124,0.62,90,1],["index",120,150,0.62,90,1,1]],"a":["M166 108 L138 108","M166 168 L138 168"]}},{"en":"HELP","fig":{"h":[["palm",150,158,0.6,90,2,1],["fist",150,132,0.95,0,0],["fist",150,98,0.95,0,1]],"a":["M190 124 L190 92"]}},{"en":"WANT","fig":{"h":[["claw",100,138,0.62,0,0],["claw",200,138,0.62,0,0,1],["claw",128,150,0.62,0,1],["claw",172,150,0.62,0,1,1]],"a":["M110 120 Q124 130 128 140","M190 120 Q176 130 172 140"]}},{"en":"NEED","fig":{"h":[["hook",150,124,0.9,0,0],["hook",150,152,0.9,0,1]],"a":["M178 130 L178 144"],"t":[[198,116,"×2"]]}},{"en":"KNOW","fig":{"h":[["palm",116,44,0.58,0,0]],"t":[[64,28,"×2"]]}},{"en":"UNDERSTAND","fig":{"h":[["hook",138,42,0.65,0,0],["index",148,20,0.6,0,1]],"a":["M160 32 Q166 24 162 14"]}},{"en":"LEARN","fig":{"h":[["palm",150,160,0.6,90,2,1],["pinch",150,132,0.75,0,0],["pinch",150,56,0.75,0,1]],"a":["M172 124 Q182 84 170 62"]}},{"en":"WHAT","fig":{"brows":1,"h":[["palm",102,148,0.58,-14,0],["palm",198,148,0.58,14,0,1]],"k":[[82,126],[218,126]]}},{"en":"WHERE","fig":{"brows":1,"h":[["index",114,88,0.66,0,0]],"k":[[114,52]]}},{"en":"WHEN","fig":{"brows":1,"h":[["index",164,100,0.66,0,0],["index",126,88,0.66,-38,1]],"a":["M118 64 Q136 42 158 54"]}},{"en":"WHO","fig":{"brows":1,"h":[["hook",150,108,0.85,0,0]],"t":[[188,96,"×2"]]}},{"en":"WHY","fig":{"brows":1,"h":[["palm",150,58,0.6,0,0],["palm",204,88,0.6,24,1]],"a":["M170 52 Q192 60 198 74"]}},{"en":"HOW","fig":{"brows":1,"h":[["fist",134,132,0.9,0,2,1],["fist",164,132,0.9,0,0],["palm",206,142,0.6,90,1]],"a":["M174 114 Q196 116 202 128"]}},{"en":"HOME","fig":{"h":[["pinch",132,76,0.78,0,0],["pinch",116,54,0.78,0,1]],"a":["M124 62 Q115 57 114 54"]}},{"en":"SCHOOL","fig":{"h":[["palm",150,160,0.6,90,2,1],["palm",150,132,0.6,90,0],["palm",150,147,0.6,90,1]],"a":["M188 126 L188 138"],"t":[[208,116,"×2"]]}},{"en":"WORK","fig":{"h":[["fist",136,150,0.95,0,2,1],["fist",136,124,0.95,0,0]],"a":["M172 116 L172 130"],"t":[[194,108,"×2"]]}},{"en":"TIME","fig":{"c":[[128,152,11]],"h":[["palm",152,154,0.62,90,2,1,1],["hook",128,124,0.85,180,0]],"t":[[162,114,"×2"]]}},{"en":"TODAY","fig":{"low":1,"h":[["yhand",88,176,0.68,0,0],["yhand",212,176,0.68,0,0,1],["yhand",88,198,0.68,0,1],["yhand",212,198,0.68,0,1,1]],"a":["M56 182 L56 194","M244 182 L244 194"],"t":[[150,132,"×2"]]}},{"en":"NAME","fig":{"h":[["hhand",150,148,0.72,0,2,1],["hhand",150,128,0.72,0,0]],"a":["M190 120 L190 132"],"t":[[212,110,"×2"]]}},{"en":"SIGN","fig":{"h":[["index",120,144,0.66,0,0],["index",180,144,0.66,0,0,1]],"a":["M94 124 Q116 110 140 120","M160 172 Q182 182 206 168"]}},{"en":"BEAUTIFUL","fig":{"h":[["palm",150,58,0.68,0,0],["pinch",150,108,0.82,0,1]],"a":["M110 28 A46 46 0 1 1 190 28"]}},{"en":"MORE","fig":{"h":[["pinch",132,136,0.75,0,0],["pinch",168,136,0.75,0,0,1]],"a":["M114 120 Q126 126 130 132","M186 120 Q174 126 170 132"],"t":[[204,112,"×2"]]}},{"en":"AGAIN","fig":{"h":[["palm",150,160,0.6,90,2,1],["claw",114,114,0.62,0,0],["claw",150,142,0.62,0,1]],"a":["M124 98 Q146 106 149 124"]}},{"en":"DOCTOR","fig":{"h":[["palm",176,152,0.62,90,2,1],["pinch",138,118,0.62,0,0]],"t":[[200,108,"×2"]],"k":[[158,134]]}},{"en":"BOY","fig":{"h":[["palm",126,42,0.6,0,0],["pinch",126,40,0.6,0,1]],"a":["M100 26 Q122 16 142 26"]}},{"en":"GIRL","fig":{"h":[["pinch",116,60,0.58,0,0],["pinch",124,84,0.58,0,1]],"a":["M112 64 Q118 74 123 82"]}},{"en":"MAN","fig":{"h":[["palm",140,42,0.62,0,0],["palm",140,116,0.62,0,1]],"a":["M152 56 L152 100"]}},{"en":"WOMAN","fig":{"h":[["palm",144,86,0.62,0,0],["palm",144,124,0.62,0,1]],"a":["M156 94 L156 110"]}},{"en":"BABY","fig":{"h":[["palm",116,148,0.62,55,0],["palm",184,148,0.62,-55,0,1]]}},{"en":"BROTHER","fig":{"h":[["palm",180,128,0.6,90,2,1],["index",124,40,0.6,0,0],["index",158,118,0.6,40,1]],"a":["M132 54 Q148 82 156 104"]}},{"en":"SISTER","fig":{"h":[["palm",180,128,0.6,90,2,1],["index",114,62,0.6,0,0],["index",158,118,0.6,40,1]],"a":["M122 76 Q142 96 154 108"]}},{"en":"GRANDMOTHER","fig":{"h":[["palm",144,88,0.6,0,0],["palm",176,98,0.6,0,1]],"a":["M156 94 Q170 84 182 92"],"t":[[216,84,"×2"]]}},{"en":"GRANDFATHER","fig":{"h":[["palm",142,42,0.6,0,0],["palm",172,54,0.6,0,1]],"a":["M154 48 Q168 38 180 46"],"t":[[214,36,"×2"]]}},{"en":"AUNT","fig":{"h":[["fist",116,58,0.58,0,0]],"t":[[64,44,"×2"]],"k":[[116,58]]}},{"en":"UNCLE","fig":{"h":[["index",120,36,0.58,0,0]],"t":[[66,26,"×2"]],"k":[[120,36]]}},{"en":"COUSIN","fig":{"h":[["chand",102,42,0.6,0,0]],"t":[[52,28,"×2"]],"k":[[102,42]]}},{"en":"CHILD","fig":{"h":[["palm",146,106,0.62,90,0],["palm",196,106,0.62,90,1]],"a":["M128 92 Q164 84 202 92"],"k":[[170,94]]}},{"en":"PERSON","fig":{"h":[["palm",92,126,0.6,0,0,1,1],["palm",208,126,0.6,0,0,null,1],["palm",92,166,0.6,0,1,1,1],["palm",208,166,0.6,0,1,null,1]],"a":["M74 132 L74 158","M226 132 L226 158"]}},{"en":"YES","fig":{"h":[["fist",138,112,0.66,0,0]]}},{"en":"NO","fig":{"h":[["index",146,114,0.62,90,0],["hook",156,110,0.62,90,1]],"a":["M128 104 L148 106"],"k":[[168,102]]}},{"en":"CAN","fig":{"h":[["fist",110,102,0.64,0,0],["fist",190,102,0.64,0,0,1],["fist",110,140,0.64,0,1],["fist",190,140,0.64,0,1,1]],"a":["M92 112 L92 132","M208 112 L208 132"]}},{"en":"BATHROOM","fig":{"h":[["fist",150,116,0.64,0,0]],"t":[[196,100,"×2"]],"k":[[150,92]]}},{"en":"COFFEE","fig":{"h":[["fist",150,148,0.64,0,2,1],["fist",126,102,0.64,0,0]],"a":["M126 102 A24 14 0 1 1 174 102 A24 14 0 1 1 126 102"]}},{"en":"SIT","fig":{"h":[["hook",172,148,0.6,90,2,1],["hook",138,110,0.6,90,0],["hook",152,130,0.6,90,1]],"a":["M134 118 Q144 126 150 130"]}},{"en":"STAND","fig":{"h":[["palm",162,154,0.62,90,2,1],["index",146,126,0.58,180,0],["index",168,126,0.58,180,0]]}},{"en":"WALK","fig":{"h":[["palm",122,128,0.6,80,0],["palm",176,132,0.6,80,0,1],["palm",150,122,0.6,80,1],["palm",204,126,0.6,80,1,1]],"a":["M104 110 Q124 100 148 108","M158 114 Q180 104 202 112"]}},{"en":"RUN","fig":{"h":[["hook",130,124,0.6,90,0],["hook",162,130,0.6,90,0,1],["hook",170,118,0.6,90,1],["hook",202,124,0.6,90,1,1]],"a":["M112 108 Q140 98 168 106","M144 114 Q172 104 200 112"]}},{"en":"SLEEP","fig":{"h":[["palm",136,56,0.66,0,0],["pinch",144,88,0.62,0,1]],"a":["M124 62 Q132 74 140 84"]}},{"en":"WAIT","fig":{"h":[["claw",104,108,0.62,0,0],["claw",196,108,0.62,0,0,1]],"k":[[104,82],[196,82]]}},{"en":"WRITE","fig":{"h":[["palm",178,150,0.62,90,2,1],["pinch",138,122,0.6,55,0],["pinch",168,128,0.6,55,1]],"a":["M124 130 Q142 120 156 128 Q166 134 178 128"]}},{"en":"PLAY","fig":{"h":[["yhand",110,122,0.64,0,0],["yhand",190,122,0.64,0,0,1]]}},{"en":"GIVE","fig":{"h":[["pinch",126,130,0.64,0,0],["palm",178,124,0.68,0,1]],"a":["M138 114 Q160 104 180 112"]}},{"en":"MAKE","fig":{"h":[["fist",150,106,0.62,0,0],["fist",150,140,0.62,0,0,1]]}},{"en":"FINISH","fig":{"h":[["palm",108,116,0.64,0,0,1,1],["palm",192,116,0.64,0,0,null,1]]}},{"en":"STOP","fig":{"h":[["palm",178,152,0.62,90,2,1],["palm",136,106,0.62,90,0]],"k":[[158,130]]}},{"en":"OPEN","fig":{"h":[["palm",134,128,0.62,90,0],["palm",166,128,0.62,90,0,1],["palm",100,128,0.62,90,1],["palm",200,128,0.62,90,1,1]],"a":["M126 110 Q108 112 98 120","M174 110 Q192 112 202 120"]}},{"en":"CLOSE","fig":{"h":[["palm",100,128,0.62,90,0],["palm",200,128,0.62,90,0,1],["palm",134,128,0.62,90,1],["palm",166,128,0.62,90,1,1]],"a":["M98 110 Q116 112 128 120","M202 110 Q184 112 172 120"]}},{"en":"TALK","fig":{"h":[["palm",148,90,0.6,0,0]],"t":[[196,64,"×2"]],"k":[[148,68]]}},{"en":"DRIVE","fig":{"h":[["fist",106,116,0.62,0,0],["fist",194,116,0.62,0,0,1]],"c":[[150,122,46]]}},{"en":"COOK","fig":{"h":[["palm",172,152,0.62,90,2,1],["palm",144,122,0.6,90,0],["palm",144,122,0.6,270,1]],"a":["M124 104 Q144 92 164 104"]}},{"en":"SWIM","fig":{"h":[["palm",138,128,0.6,90,0],["palm",162,128,0.6,90,0,1],["palm",100,124,0.6,90,1],["palm",200,124,0.6,90,1,1]],"a":["M126 106 Q106 108 98 116","M174 106 Q194 108 202 116"]}},{"en":"START","fig":{"h":[["palm",178,142,0.6,90,2,1],["index",144,122,0.6,90,0],["index",144,122,0.6,150,1]],"a":["M124 104 A28 28 0 0 1 166 102"]}},{"en":"ASK","fig":{"h":[["index",122,122,0.62,90,0],["hook",168,116,0.62,90,1]],"a":["M134 108 L166 106"]}},{"en":"THINK","fig":{"h":[["index",126,38,0.6,-28,0]],"k":[[134,28]]}},{"en":"REMEMBER","fig":{"h":[["fist",180,134,0.6,0,2,1],["fist",136,36,0.6,0,0],["fist",152,118,0.6,0,1]],"a":["M144 52 Q152 82 152 104"]}},{"en":"FORGET","fig":{"h":[["palm",130,38,0.64,0,0],["fist",178,42,0.62,0,1]],"a":["M116 24 Q150 14 186 26"]}},{"en":"BUY","fig":{"h":[["palm",180,150,0.62,90,2,1],["pinch",144,126,0.62,0,0],["palm",188,110,0.64,0,1]],"a":["M154 110 Q174 98 190 102"]}},{"en":"CRY","fig":{"h":[["index",126,64,0.56,0,0],["index",174,64,0.56,0,0,1],["index",126,92,0.56,0,1],["index",174,92,0.56,0,1,1]],"a":["M118 70 L118 88","M182 70 L182 88"],"t":[[216,58,"×2"]]}},{"en":"LAUGH","fig":{"h":[["index",126,74,0.54,0,0],["index",174,74,0.54,0,0,1],["index",114,54,0.54,0,1],["index",186,54,0.54,0,1,1]],"a":["M120 66 Q112 58 110 50","M180 66 Q188 58 190 50"],"t":[[222,44,"×2"]]}},{"en":"AFRAID","fig":{"h":[["palm",98,130,0.62,0,0],["palm",202,130,0.62,0,0,1],["palm",122,122,0.62,0,1],["palm",178,122,0.62,0,1,1]],"a":["M88 108 Q104 100 120 108","M212 108 Q196 100 180 108"],"k":[[98,104],[202,104]]}},{"en":"PROUD","fig":{"h":[["fist",150,148,0.62,0,0],["fist",150,110,0.62,0,1]],"a":["M164 146 L164 118"]}},{"en":"BORED","fig":{"h":[["index",132,56,0.56,0,0]],"k":[[122,46]]}},{"en":"SURPRISE","fig":{"h":[["pinch",120,56,0.56,0,0],["pinch",180,56,0.56,0,0,1],["palm",108,50,0.62,0,1],["palm",192,50,0.62,0,1,1]],"a":["M112 40 Q104 40 102 46","M188 40 Q196 40 198 46"]}},{"en":"HOW MANY","fig":{"h":[["fist",110,148,0.62,0,0],["fist",190,148,0.62,0,0,1],["palm",102,106,0.66,0,1],["palm",198,106,0.66,0,1,1]],"a":["M100 128 Q94 116 96 106","M200 128 Q206 116 204 106"],"brows":1}},{"en":"WHICH","fig":{"h":[["fist",122,126,0.62,0,0],["fist",178,126,0.62,0,0,1],["fist",122,108,0.62,0,1],["fist",178,144,0.62,0,1,1]],"brows":1}},{"en":"TEA","fig":{"h":[["chand",178,148,0.6,0,2,1],["fhand",144,116,0.6,0,0]],"t":[[196,100,"×2"]],"k":[[144,98]]}},{"en":"MILK","fig":{"h":[["chand",150,122,0.68,0,0],["fist",150,122,0.68,0,1]],"t":[[200,98,"×2"]]}},{"en":"MONEY","fig":{"h":[["palm",180,152,0.62,90,2,1],["pinch",144,122,0.62,0,0]],"t":[[204,106,"×2"]],"k":[[156,136]]}},{"en":"MUSIC","fig":{"h":[["palm",172,150,0.6,90,2,1],["palm",138,116,0.6,90,0]],"a":["M118 100 Q138 92 158 100"]}},{"en":"BOOK","fig":{"h":[["palm",138,130,0.6,90,0],["palm",162,130,0.6,90,0,1],["palm",102,124,0.6,52,1],["palm",198,124,0.6,128,1,1]],"a":["M128 106 Q108 108 100 116","M172 106 Q192 108 200 116"],"t":[[226,100,"×2"]]}},{"en":"CALL","fig":{"h":[["yhand",110,50,0.62,-18,0],["yhand",84,56,0.62,-18,1]],"a":["M94 36 Q80 40 74 48"]}},{"en":"DOG","fig":{"low":1,"h":[["palm",102,224,0.58,175,0]],"t":[[150,200,"×2"]],"k":[[102,202]]}},{"en":"CAT","fig":{"h":[["fhand",118,58,0.58,0,0],["fhand",150,54,0.58,0,1]],"a":["M124 42 Q138 36 152 40"]}},{"en":"BIRD","fig":{"h":[["pinch",126,70,0.54,90,0]],"t":[[216,54,"×2"]]}},{"en":"HOUSE","fig":{"h":[["palm",120,82,0.62,-38,0],["palm",180,82,0.62,38,0,1],["palm",102,126,0.62,-38,1],["palm",198,126,0.62,38,1,1]],"a":["M112 92 Q100 106 98 122","M188 92 Q200 106 202 122"]}},{"en":"HOSPITAL","fig":{"h":[["index",190,104,0.54,0,0],["index",204,104,0.54,0,0]],"t":[[228,92,"+"]],"k":[[197,122]]}},{"en":"STORE","fig":{"h":[["pinch",116,118,0.6,180,0],["pinch",184,118,0.6,180,0,1]],"t":[[224,96,"×2"]]}},{"en":"MORNING","fig":{"h":[["palm",188,144,0.6,90,2,1],["palm",126,148,0.62,0,0],["palm",138,110,0.62,0,1]],"a":["M114 130 Q122 112 134 102"]}},{"en":"NIGHT","fig":{"h":[["palm",188,140,0.6,90,2,1],["claw",138,114,0.6,180,0]]}},{"en":"TOMORROW","fig":{"h":[["fist",118,60,0.6,0,0],["fist",162,52,0.6,0,1]],"a":["M126 44 Q144 32 164 40"]}},{"en":"YESTERDAY","fig":{"h":[["fist",144,88,0.6,0,0],["fist",184,62,0.6,0,1]],"a":["M156 76 Q170 62 186 56"]}},{"en":"DAY","fig":{"h":[["palm",190,142,0.6,90,2,1],["index",116,126,0.58,-90,0],["index",126,94,0.58,0,1]],"a":["M104 108 A36 36 0 0 1 130 80"]}},{"en":"WEEK","fig":{"h":[["palm",180,148,0.62,90,2,1],["index",126,126,0.58,90,0],["index",168,122,0.58,90,1]],"a":["M134 110 L170 108"]}},{"en":"YEAR","fig":{"h":[["fist",150,120,0.64,0,2,1],["fist",116,98,0.64,0,0]],"a":["M116 98 A34 24 0 1 1 184 98 A34 24 0 1 1 116 98"]}},{"en":"RAIN","fig":{"h":[["claw",106,94,0.62,180,0],["claw",194,94,0.62,180,0,1]],"a":["M96 118 L96 132","M204 118 L204 132"],"t":[[232,84,"×2"]]}},{"en":"SNOW","fig":{"h":[["claw",102,82,0.62,180,0],["claw",198,82,0.62,180,0,1],["claw",90,138,0.62,180,1],["claw",210,138,0.62,180,1,1]],"a":["M96 104 Q84 118 86 132","M204 104 Q216 118 214 132"]}},{"en":"HOT","fig":{"h":[["claw",148,74,0.6,0,0],["claw",178,104,0.6,0,1]],"a":["M160 82 Q172 92 180 100"]}},{"en":"COLD","fig":{"h":[["fist",98,116,0.62,0,0],["fist",202,116,0.62,0,0,1]]}},{"en":"BIG","fig":{"h":[["palm",134,124,0.62,90,0],["palm",166,124,0.62,-90,0,1],["palm",82,124,0.62,90,1],["palm",218,124,0.62,-90,1,1]],"a":["M124 106 Q100 106 84 114","M176 106 Q200 106 216 114"]}},{"en":"FAST","fig":{"h":[["index",116,126,0.6,0,0],["index",184,126,0.6,0,0,1],["hook",116,110,0.6,0,1],["hook",184,110,0.6,0,1,1]],"a":["M108 108 Q110 100 114 94","M192 108 Q190 100 186 94"]}},{"en":"SLOW","fig":{"h":[["palm",184,144,0.6,90,2,1],["palm",126,126,0.6,90,0],["palm",154,122,0.6,90,1]],"a":["M132 108 L158 106"]}},{"en":"NOT","fig":{"h":[["fist",150,94,0.6,0,0],["fist",170,118,0.6,0,1]],"a":["M160 102 Q168 108 172 114"]}},{"en":"MAYBE","fig":{"h":[["palm",110,134,0.62,0,0],["palm",190,134,0.62,0,0,1],["palm",110,116,0.62,0,1],["palm",190,150,0.62,0,1,1]]}},{"en":"NEW","fig":{"h":[["palm",182,150,0.62,90,2,1],["palm",126,126,0.6,90,0],["palm",162,120,0.6,90,1]],"a":["M132 108 Q150 102 168 106"]}},{"en":"OLD","fig":{"h":[["chand",146,82,0.62,0,0],["fist",150,124,0.62,0,1]],"a":["M158 90 Q162 104 158 118"]}},{"en":"SAME","fig":{"h":[["yhand",150,122,0.64,0,0]],"a":["M104 106 L196 106"]}},{"en":"IMPORTANT","fig":{"h":[["fhand",102,150,0.6,0,0],["fhand",198,150,0.6,0,0,1],["fhand",136,114,0.6,0,1],["fhand",164,114,0.6,0,1,1]],"a":["M96 128 Q108 108 128 104","M204 128 Q192 108 172 104"]}},{"en":"BANANA","fig":{"h":[["index",148,130,0.64,0,2,1],["fhand",160,106,0.6,0,0],["fhand",184,140,0.6,28,1]],"a":["M172 94 Q192 110 186 126"],"t":[[208,88,"×2"]]}},{"en":"ARIGATOU (JSL)","fig":{"h":[["palm",146,162,0.62,90,2,1],["palm",148,130,0.58,0,0],["palm",198,102,0.58,0,1]],"a":["M222 122 L222 82"]}},{"en":"THANK YOU (BSL)","fig":{"h":[["palm",150,110,0.62,0,0],["palm",202,166,0.7,34,1]],"a":["M170 122 Q196 142 200 154"]}},{"en":"MERCI (LSF)","fig":{"h":[["palm",150,110,0.62,0,0],["palm",212,142,0.76,14,1]],"a":["M170 122 Q196 130 204 138"]}},{"en":"HELLO (JSL)","fig":{"h":[["hhand",150,30,0.6,0,0],["hhand",178,86,0.6,24,1]],"a":["M168 44 Q186 56 184 72"]}},{"en":"PLEASE (JSL)","fig":{"h":[["fist",150,92,0.7,0,0],["palm",196,128,0.66,10,1]],"a":["M168 104 Q188 112 192 120"]}},{"en":"SORRY (JSL)","fig":{"h":[["pinch",150,40,0.6,0,0],["palm",186,104,0.64,18,1]],"a":["M164 54 Q182 70 184 88"]}},{"en":"HELP (JSL)","fig":{"h":[["fist",128,128,0.62,0,2,1],["palm",158,128,0.6,0,0],["palm",176,128,0.6,0,1]],"a":["M172 118 L188 118"],"t":[[206,106,"×2"]]}},{"en":"DON'T UNDERSTAND (JSL)","fig":{"h":[["palm",196,128,0.6,-14,0],["palm",200,106,0.6,-14,1]],"a":["M208 122 L210 106"],"t":[[224,90,"×2"]]}},{"en":"HELLO (CSL)","fig":{"h":[["index",116,110,0.62,90,0],["fist",196,116,0.72,0,1]]}},{"en":"THANK YOU (CSL)","fig":{"h":[["fist",160,110,0.78,0,0]],"a":["M176 80 Q188 90 182 102"],"t":[[204,78,"×2"]]}},{"en":"PLEASE (CSL)","fig":{"h":[["palm",128,150,0.6,90,0,1],["palm",176,150,0.6,90,0],["palm",206,150,0.6,90,1]],"a":["M198 136 L216 136"]}},{"en":"SORRY (CSL)","fig":{"h":[["palm",150,36,0.6,0,0],["palm",158,140,0.6,180,1]],"a":["M168 60 Q176 100 168 128"],"t":[[198,118,"×2"]]}},{"en":"HELP (CSL)","fig":{"h":[["palm",124,140,0.6,0,0,1],["palm",180,140,0.6,0,0],["palm",198,132,0.6,0,1]],"a":["M200 126 L216 120"],"t":[[224,104,"×2"]]}},{"en":"WHERE IS THE BATHROOM (CSL)","fig":{"h":[["fhand",118,120,0.64,0,0],["index",196,120,0.62,150,1]],"t":[[224,94,"×2"]],"brows":1}},{"en":"HOW MUCH (CSL)","fig":{"h":[["palm",116,118,0.62,0,0],["pinch",192,118,0.62,0,1]],"t":[[222,92,"×2"]],"brows":1}},{"en":"THANK YOU (TSL)","fig":{"h":[["fist",164,118,0.78,0,0]],"a":["M180 86 Q192 96 186 108"],"t":[[206,80,"×2"]]}},{"en":"HELLO (BSL)","fig":{"h":[["palm",104,48,0.62,0,0],["palm",70,60,0.62,-18,1]],"a":["M90 30 Q66 36 60 50"],"t":[[44,24,"×2"]]}},{"en":"SORRY (BSL)","fig":{"h":[["fist",150,140,0.95,0,0,1,1]],"a":["M120 118 A34 34 0 1 1 176 158"]}},{"en":"HELLO (Auslan)","fig":{"h":[["palm",104,44,0.62,0,0],["palm",66,64,0.62,-30,1]],"a":["M90 26 Q58 30 54 46"]}},{"en":"THANK YOU (Auslan)","fig":{"h":[["palm",150,110,0.62,0,0],["palm",206,146,0.72,14,1]],"a":["M170 122 Q192 130 198 138"]}},{"en":"PLEASE (Auslan)","fig":{"h":[["palm",150,108,0.62,0,0],["palm",204,138,0.72,20,1]],"a":["M170 120 Q190 124 196 132"]}},{"en":"SORRY (Auslan)","fig":{"h":[["claw",132,84,0.66,0,0],["claw",176,96,0.66,0,1]],"a":["M150 66 Q168 72 172 84"],"t":[[198,64,"×2"]]}},{"en":"HELP (Auslan)","fig":{"h":[["palm",140,156,0.6,90,2,1],["palm",146,132,0.6,0,0],["palm",168,124,0.6,0,1]],"a":["M170 118 L188 112"]}},{"en":"WHERE IS THE BATHROOM (Auslan)","fig":{"h":[["palm",116,116,0.6,0,0],["palm",78,116,0.6,0,1],["palm",202,156,0.58,0,0]],"a":["M104 100 L82 100"],"t":[[228,138,"×2"]],"brows":1}},{"en":"HOW MUCH (Auslan)","fig":{"h":[["palm",150,108,0.62,0,0],["palm",208,140,0.74,16,1]],"a":["M170 120 Q194 126 200 134"],"brows":1}},{"en":"ONCE MORE, PLEASE (Auslan)","fig":{"h":[["hhand",112,116,0.62,0,0],["hhand",146,108,0.62,0,1],["palm",206,128,0.66,14,0]],"a":["M126 96 Q146 92 150 100"],"t":[[92,90,"×2"]]}},{"en":"PLEASE (LSM)","fig":{"h":[["palm",140,140,0.6,90,0,1],["palm",166,140,0.6,90,0]],"a":["M186 128 L204 128"],"t":[[212,110,"×2"]]}},{"en":"HELP (LSM)","fig":{"h":[["palm",150,160,0.6,90,2,1],["fist",150,134,0.9,0,0],["fist",168,108,0.9,0,1]],"a":["M186 122 Q198 108 196 96"]}},{"en":"HELLO (Libras)","fig":{"h":[["pinch",148,122,0.64,0,0],["yhand",178,112,0.64,10,1]],"a":["M168 100 Q184 100 186 106"]}},{"en":"THANK YOU (Libras)","fig":{"h":[["palm",150,38,0.62,0,0],["palm",204,120,0.72,80,1]],"a":["M168 52 Q198 76 202 104"]}},{"en":"PLEASE (Libras)","fig":{"h":[["palm",140,140,0.6,90,0,1],["palm",166,140,0.6,90,0]],"a":["M186 130 A10 10 0 1 1 196 120"]}},{"en":"HELP (Libras)","fig":{"h":[["palm",150,160,0.6,90,2,1],["fist",150,134,0.9,0,0],["fist",150,102,0.9,0,1]],"a":["M188 124 L188 96"]}},{"en":"HELLO (DGS)","fig":{"h":[["palm",102,50,0.62,0,0],["palm",80,58,0.62,-16,1]],"a":["M88 32 Q68 38 64 50"],"t":[[46,26,"×2"]]}},{"en":"THANK YOU (DGS)","fig":{"h":[["palm",150,110,0.62,0,0],["palm",200,158,0.72,26,1]],"a":["M170 122 Q192 140 196 148"]}},{"en":"HELLO (ÖGS)","fig":{"h":[["palm",100,64,0.62,0,0],["palm",78,70,0.62,-16,1]],"a":["M86 44 Q64 48 60 60"],"t":[[42,38,"×2"]]}},{"en":"THANK YOU (ÖGS)","fig":{"h":[["palm",150,110,0.62,0,0],["palm",208,142,0.74,16,1]],"a":["M170 122 Q196 128 202 136"]}},{"en":"PLEASE (ÖGS)","fig":{"h":[["palm",128,52,0.6,0,0],["palm",130,102,0.6,0,1]],"a":["M146 66 L148 92"]}},{"en":"HELLO (STS)","fig":{"h":[["palm",116,40,0.6,0,0],["palm",168,64,0.62,10,1]],"a":["M134 30 Q158 36 164 50"]}},{"en":"THANK YOU (STS)","fig":{"h":[["index",148,96,0.62,-20,0],["index",196,118,0.62,-10,1]],"a":["M164 104 Q184 108 190 112"]}},{"en":"PLEASE (STS)","fig":{"h":[["palm",128,52,0.6,0,0],["palm",130,100,0.6,0,1]],"a":["M146 64 L148 88"],"t":[[170,42,"×2"]]}},{"en":"SORRY (STS)","fig":{"h":[["palm",124,54,0.58,0,0],["palm",126,96,0.58,0,1],["palm",190,158,0.58,90,2,1],["palm",172,138,0.58,0,0]],"a":["M142 66 L144 88","M196 126 L224 126"]}},{"en":"HELP (STS)","fig":{"h":[["palm",150,158,0.6,90,2,1],["palm",146,140,0.6,70,0,1],["palm",146,110,0.6,70,1]],"a":["M196 134 L196 104"]}},{"en":"DON'T UNDERSTAND (STS)","fig":{"h":[["palm",132,26,0.6,90,0],["palm",180,22,0.6,90,1]],"a":["M150 12 Q176 6 192 12"]}},{"en":"HELLO (ArabSL)","fig":{"h":[["palm",168,36,0.6,20,0],["palm",206,52,0.62,34,1]],"a":["M188 30 Q206 34 210 42"]}},{"en":"THANK YOU (ArabSL)","fig":{"h":[["palm",168,36,0.6,20,0],["palm",206,52,0.62,34,1]],"a":["M188 30 Q206 34 210 42"],"t":[[228,28,"×2"]]}},{"en":"SORRY (ArabSL)","fig":{"h":[["palm",150,158,0.6,90,2,1],["index",150,128,0.62,-20,0]]}},{"en":"HELLO (FSL)","fig":{"h":[["hhand",196,52,0.6,0,0],["pinch",222,36,0.6,0,1]],"a":["M212 40 Q226 30 230 30"]}},{"en":"HELP (FSL)","fig":{"h":[["palm",150,158,0.6,90,2,1],["hhand",150,132,0.62,0,0],["hhand",150,102,0.62,0,1]],"a":["M186 122 L186 96"]}},{"en":"HELLO (ThSL)","fig":{"h":[["palm",140,138,0.6,90,0,1],["palm",166,138,0.6,90,0],["palm",150,170,0.6,90,1]],"a":["M186 150 Q196 162 188 172"]}},{"en":"THANK YOU (ThSL)","fig":{"h":[["palm",140,138,0.6,90,0,1],["palm",164,138,0.6,90,0],["palm",206,132,0.62,20,1]],"a":["M182 128 Q198 124 202 126"]}}];
  var HSOV = {"GOODBYE":{"type":"wave"},"FINE":{"type":"press"},"WHO":{"type":"nod"},"WHAT":{"type":"shake"},"WHERE":{"type":"shake","mag":5},"FRIEND":{"type":"swap"},"LOVE":{"type":"squeeze"},"DRINK":{"type":"tip"},"SIGN":{"type":"circles"},"MORE":{"type":"arrow"},"PLEASE":{"type":"orbit"},"SORRY":{"type":"orbit"},"BEAUTIFUL":{"type":"facecircle"},"EXCITED":{"type":"travel","alt":1},"SAD":{"type":"travel","slow":1},"TIME":{"type":"tap","dir":[0,1]},"UNDERSTAND":{"type":"travel","morphAt":0.45},"YES":{"type":"nod"},"BORED":{"type":"nod"},"FINISH":{"type":"nod"},"BATHROOM":{"type":"shake"},"WAIT":{"type":"shake","mag":2.5},"AUNT":{"type":"shake","mag":3},"UNCLE":{"type":"shake","mag":3},"COUSIN":{"type":"shake","mag":3},"BABY":{"type":"shake","mag":3},"PLAY":{"type":"shake","mag":5},"DRIVE":{"type":"shake","mag":4},"COLD":{"type":"shake","mag":3},"MUSIC":{"type":"shake","mag":5},"SAME":{"type":"shake","mag":6},"COFFEE":{"type":"orbit"},"YEAR":{"type":"orbit"},"MAKE":{"type":"circles"},"DOG":{"type":"press"},"STORE":{"type":"press"},"NIGHT":{"type":"press"},"RAIN":{"type":"press"},"BIRD":{"type":"squeeze"},"CRY":{"type":"travel","slow":1},"SNOW":{"type":"travel","slow":1},"SLOW":{"type":"travel","slow":1},"SURPRISE":{"type":"travel","morphAt":0.4},"WALK":{"type":"travel","alt":1},"WHICH":{"type":"swap"},"MAYBE":{"type":"swap"}};
  /* Dictionary glyphs: the same round-3 parametric hand model as the
     HANDS page itself (sign-language/index.html, generated from
     handstudy2.js POSES) — ported verbatim so this card can never
     drift from the dictionary. Modes follow the page convention:
     0 = start (solid), 1 = finish (amber outline, seams hidden),
     2 = support hand (dim). Mode variants are derived from the
     mode-0 artwork by restyle only — shapes never change. The
     mode-0 artwork is baked with this card's own edge colour
     (#7A4E0E) and amber fill (#E8A33D). */
  var HSG2 = {
    "palm": "<path d=\"M-13.5 20 L-16 4 Q-16.3 -4 -10.5 -5.5 Q0 -8.5 10.5 -5.5 Q16.3 -4 15.5 4 L12 20 Q0 22.5 -13.5 20 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-7.5 -5.4 L-7.7 -7.0 L-8.0 -8.6 L-8.2 -10.1 L-8.4 -11.7 L-8.6 -13.3 L-8.8 -14.8 L-8.9 -15.1 L-8.9 -15.4 L-9.0 -15.6 L-9.0 -15.9 L-9.2 -17.2 L-9.3 -18.4 L-9.4 -19.6 L-9.6 -20.9 L-9.7 -22.1 L-9.8 -23.4 L-9.9 -23.6 L-9.9 -23.9 L-9.9 -24.1 L-10.0 -24.4 L-10.0 -25.3 L-10.1 -26.2 L-10.2 -27.1 L-10.2 -28.1 L-10.3 -29.0 L-10.3 -29.9 Q-13.3 -32.8 -16.1 -29.7 L-16.0 -28.8 L-16.0 -27.9 L-16.0 -26.9 L-16.0 -26.0 L-16.0 -25.1 L-16.0 -24.2 L-16.0 -23.9 L-16.0 -23.5 L-16.0 -23.2 L-16.0 -22.8 L-15.9 -21.6 L-15.9 -20.3 L-15.8 -19.1 L-15.7 -17.8 L-15.6 -16.6 L-15.5 -15.3 L-15.5 -15.0 L-15.5 -14.7 L-15.5 -14.4 L-15.5 -14.0 L-15.3 -12.4 L-15.1 -10.9 L-15.0 -9.3 L-14.8 -7.7 L-14.6 -6.1 L-14.5 -4.6 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-9.4 -14.8 L-14.9 -14.1\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-10.0 -22.1 L-15.6 -21.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0.2 -6.6 L0.1 -8.4 L0.0 -10.1 L-0.1 -11.9 L-0.1 -13.6 L-0.2 -15.4 L-0.3 -17.1 L-0.4 -17.4 L-0.4 -17.6 L-0.4 -17.9 L-0.4 -18.2 L-0.5 -19.6 L-0.5 -21.0 L-0.5 -22.4 L-0.5 -23.9 L-0.6 -25.3 L-0.6 -26.7 L-0.6 -26.9 L-0.6 -27.2 L-0.6 -27.4 L-0.7 -27.7 L-0.6 -28.7 L-0.6 -29.7 L-0.6 -30.7 L-0.6 -31.7 L-0.5 -32.7 L-0.5 -33.7 Q-3.4 -37.1 -6.6 -34.0 L-6.6 -33.0 L-6.7 -32.0 L-6.8 -31.1 L-6.9 -30.1 L-6.9 -29.1 L-7.0 -28.1 L-7.1 -27.7 L-7.1 -27.4 L-7.1 -27.1 L-7.2 -26.7 L-7.2 -25.3 L-7.2 -23.9 L-7.2 -22.4 L-7.3 -21.0 L-7.3 -19.6 L-7.3 -18.2 L-7.4 -17.9 L-7.4 -17.5 L-7.4 -17.2 L-7.4 -16.9 L-7.4 -15.1 L-7.3 -13.4 L-7.3 -11.6 L-7.3 -9.9 L-7.2 -8.1 L-7.2 -6.4 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-0.9 -17.1 L-6.8 -16.9\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-0.9 -25.3 L-6.8 -25.3\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M7.5 -5.3 L7.6 -7.0 L7.6 -8.6 L7.7 -10.3 L7.7 -12.0 L7.8 -13.6 L7.9 -15.3 L7.9 -15.6 L7.9 -15.8 L7.9 -16.1 L7.9 -16.4 L7.9 -17.7 L8.0 -19.1 L8.1 -20.4 L8.2 -21.7 L8.3 -23.1 L8.4 -24.4 L8.4 -24.6 L8.4 -24.9 L8.4 -25.1 L8.4 -25.4 L8.5 -26.3 L8.6 -27.2 L8.7 -28.2 L8.9 -29.1 L9.0 -30.0 L9.1 -30.9 Q6.6 -34.3 3.4 -31.7 L3.2 -30.8 L3.1 -29.9 L2.9 -29.0 L2.8 -28.1 L2.6 -27.2 L2.5 -26.3 L2.4 -25.9 L2.3 -25.6 L2.3 -25.3 L2.2 -24.9 L2.1 -23.6 L1.9 -22.3 L1.8 -20.9 L1.6 -19.6 L1.5 -18.3 L1.4 -17.0 L1.3 -16.7 L1.3 -16.3 L1.2 -16.0 L1.2 -15.7 L1.1 -14.0 L1.0 -12.3 L0.8 -10.7 L0.7 -9.0 L0.6 -7.3 L0.5 -5.7 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M7.3 -15.3 L1.7 -15.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M8.0 -23.1 L2.4 -23.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M14.0 -3.1 L14.1 -4.4 L14.3 -5.7 L14.5 -7.1 L14.6 -8.4 L14.8 -9.7 L15.0 -11.0 L15.0 -11.3 L15.0 -11.6 L15.0 -11.8 L15.1 -12.1 L15.2 -13.2 L15.4 -14.3 L15.6 -15.3 L15.7 -16.4 L15.9 -17.5 L16.1 -18.5 L16.1 -18.8 L16.1 -19.1 L16.2 -19.3 L16.2 -19.6 L16.3 -20.3 L16.5 -21.1 L16.6 -21.8 L16.8 -22.5 L16.9 -23.3 L17.1 -24.0 Q15.3 -27.1 12.3 -25.1 L12.1 -24.4 L11.9 -23.7 L11.7 -22.9 L11.5 -22.2 L11.4 -21.5 L11.2 -20.8 L11.1 -20.5 L11.0 -20.1 L10.9 -19.8 L10.8 -19.5 L10.6 -18.4 L10.4 -17.3 L10.2 -16.3 L10.0 -15.2 L9.8 -14.2 L9.6 -13.1 L9.5 -12.8 L9.4 -12.5 L9.3 -12.2 L9.3 -11.8 L9.1 -10.5 L8.9 -9.2 L8.6 -7.9 L8.4 -6.6 L8.2 -5.2 L8.0 -3.9 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M14.5 -11.1 L9.7 -11.8\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M15.6 -17.5 L10.9 -18.4\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-11.2 3.0 L-12.6 1.9 L-14.1 0.8 L-15.6 -0.3 L-17.0 -1.4 L-18.5 -2.5 L-20.0 -3.6 L-20.4 -3.8 L-20.8 -4.0 L-21.2 -4.2 L-21.5 -4.3 L-22.9 -5.1 L-24.3 -5.9 L-25.7 -6.6 L-27.1 -7.4 L-28.5 -8.1 L-29.8 -8.9 Q-34.2 -7.8 -33.0 -3.5 L-31.6 -2.6 L-30.3 -1.8 L-28.9 -1.0 L-27.6 -0.2 L-26.2 0.7 L-24.9 1.5 L-24.7 1.7 L-24.5 1.8 L-24.4 1.9 L-24.3 2.0 L-22.9 3.2 L-21.5 4.3 L-20.1 5.5 L-18.7 6.7 L-17.3 7.8 L-15.8 9.0 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-20.3 -3.2 L-24.0 1.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-13.5 2 Q-8 6 -9.5 13\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/>",
    "pinch": "<path d=\"M-13.5 20 L-16 4 Q-16.3 -4 -10.5 -5.5 Q0 -8.5 10.5 -5.5 Q16.3 -4 15.5 4 L12 20 Q0 22.5 -13.5 20 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-7.6 -4.3 L-7.3 -5.6 L-7.1 -7.0 L-6.9 -8.3 L-6.6 -9.6 L-6.4 -10.9 L-6.2 -12.2 L-6.2 -12.2 L-6.2 -12.3 L-6.2 -12.4 L-6.1 -12.6 L-5.7 -13.6 L-5.3 -14.6 L-4.9 -15.5 L-4.5 -16.5 L-4.1 -17.5 L-3.7 -18.4 L-3.7 -18.6 L-3.6 -18.7 L-3.5 -18.9 L-3.4 -19.1 L-3.0 -19.7 L-2.6 -20.4 L-2.2 -21.0 L-1.8 -21.7 L-1.4 -22.3 L-1.0 -23.0 Q-1.7 -27.1 -5.7 -26.2 L-6.2 -25.6 L-6.6 -24.9 L-7.1 -24.3 L-7.5 -23.7 L-8.0 -23.1 L-8.4 -22.4 L-8.6 -22.2 L-8.9 -21.8 L-9.1 -21.4 L-9.4 -21.0 L-9.8 -20.0 L-10.3 -19.1 L-10.7 -18.1 L-11.2 -17.2 L-11.6 -16.2 L-12.1 -15.3 L-12.2 -14.9 L-12.4 -14.5 L-12.6 -14.0 L-12.8 -13.5 L-13.0 -12.2 L-13.3 -10.9 L-13.6 -9.6 L-13.9 -8.3 L-14.2 -7.0 L-14.4 -5.7 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-6.7 -12.3 L-12.2 -13.4\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-4.4 -17.6 L-9.5 -19.9\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0.2 -6.3 L0.2 -7.8 L0.3 -9.2 L0.3 -10.7 L0.4 -12.2 L0.5 -13.7 L0.5 -15.1 L0.5 -15.4 L0.5 -15.6 L0.5 -15.9 L0.5 -16.1 L0.6 -17.3 L0.7 -18.5 L0.8 -19.7 L0.9 -20.9 L1.0 -22.1 L1.1 -23.3 L1.1 -23.5 L1.1 -23.8 L1.1 -24.0 L1.1 -24.3 L1.2 -25.1 L1.3 -26.0 L1.4 -26.8 L1.5 -27.6 L1.7 -28.5 L1.8 -29.3 Q-0.7 -32.9 -4.2 -30.2 L-4.4 -29.4 L-4.5 -28.6 L-4.7 -27.8 L-4.9 -26.9 L-5.0 -26.1 L-5.2 -25.3 L-5.2 -25.0 L-5.3 -24.6 L-5.4 -24.3 L-5.5 -24.0 L-5.6 -22.8 L-5.8 -21.6 L-5.9 -20.4 L-6.1 -19.2 L-6.2 -18.0 L-6.4 -16.9 L-6.4 -16.5 L-6.5 -16.2 L-6.5 -15.9 L-6.6 -15.5 L-6.7 -14.0 L-6.8 -12.6 L-6.9 -11.1 L-7.0 -9.6 L-7.1 -8.2 L-7.2 -6.7 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-0.1 -15.1 L-6.0 -15.5\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0.6 -22.1 L-5.3 -22.7\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M7.5 -5.8 L7.3 -7.2 L7.2 -8.6 L7.0 -10.0 L6.9 -11.4 L6.8 -12.8 L6.6 -14.2 L6.5 -14.6 L6.5 -15.0 L6.4 -15.4 L6.3 -15.7 L6.0 -16.8 L5.7 -17.9 L5.5 -19.0 L5.2 -20.1 L5.0 -21.2 L4.7 -22.3 L4.6 -22.7 L4.5 -23.1 L4.3 -23.4 L4.2 -23.8 L3.9 -24.5 L3.6 -25.2 L3.4 -25.9 L3.1 -26.6 L2.8 -27.4 L2.5 -28.1 Q-1.1 -30.0 -2.9 -26.2 L-2.7 -25.5 L-2.4 -24.7 L-2.2 -24.0 L-2.0 -23.3 L-1.7 -22.5 L-1.5 -21.8 L-1.5 -21.5 L-1.4 -21.3 L-1.4 -21.1 L-1.4 -21.0 L-1.2 -19.9 L-1.0 -18.8 L-0.7 -17.7 L-0.5 -16.6 L-0.3 -15.5 L-0.1 -14.4 L-0.1 -14.1 L-0.1 -13.9 L-0.1 -13.7 L-0.1 -13.6 L0.0 -12.2 L0.1 -10.8 L0.2 -9.4 L0.3 -8.0 L0.4 -6.6 L0.5 -5.2 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M6.1 -14.1 L0.5 -13.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M4.6 -21.1 L-0.8 -19.9\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M13.9 -4.1 L13.7 -5.2 L13.4 -6.3 L13.2 -7.4 L12.9 -8.5 L12.7 -9.6 L12.4 -10.7 L12.2 -11.2 L12.1 -11.7 L11.8 -12.1 L11.7 -12.5 L11.2 -13.3 L10.8 -14.1 L10.4 -14.9 L9.9 -15.7 L9.5 -16.5 L9.1 -17.3 L8.8 -17.7 L8.6 -18.0 L8.3 -18.4 L8.1 -18.6 L7.7 -19.1 L7.2 -19.6 L6.8 -20.1 L6.4 -20.6 L6.0 -21.1 L5.6 -21.5 Q2.1 -22.1 1.8 -18.5 L2.1 -18.0 L2.5 -17.5 L2.9 -17.0 L3.2 -16.5 L3.6 -16.0 L4.0 -15.5 L4.1 -15.3 L4.2 -15.1 L4.3 -14.9 L4.3 -14.8 L4.7 -14.0 L5.1 -13.2 L5.5 -12.4 L5.9 -11.6 L6.3 -10.7 L6.7 -9.9 L6.8 -9.7 L6.8 -9.6 L6.8 -9.5 L6.8 -9.4 L7.0 -8.4 L7.2 -7.3 L7.4 -6.2 L7.6 -5.1 L7.9 -4.0 L8.1 -2.9 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M11.9 -10.6 L7.3 -9.5\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M9.2 -16.3 L5.0 -14.2\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-10.4 1.2 L-9.8 -0.6 L-9.2 -2.4 L-8.7 -4.2 L-8.1 -6.1 L-7.5 -7.9 L-6.9 -9.7 L-6.9 -9.9 L-6.9 -10.1 L-6.8 -10.3 L-6.7 -10.5 L-6.1 -12.0 L-5.4 -13.5 L-4.7 -15.0 L-4.0 -16.6 L-3.3 -18.1 L-2.6 -19.6 Q-4.0 -23.9 -8.2 -22.3 L-9.0 -20.8 L-9.7 -19.4 L-10.5 -17.9 L-11.3 -16.4 L-12.0 -14.9 L-12.8 -13.5 L-13.0 -13.2 L-13.2 -12.8 L-13.4 -12.4 L-13.6 -12.0 L-14.3 -10.2 L-14.9 -8.4 L-15.6 -6.6 L-16.3 -4.8 L-16.9 -3.0 L-17.6 -1.2 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-7.4 -9.9 L-13.1 -11.9\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-13.5 2 Q-8 6 -9.5 13\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/>",
    "fist": "<path d=\"M-13.5 20 L-16 4 Q-16.3 -4 -10.5 -5.5 Q0 -8.5 10.5 -5.5 Q16.3 -4 15.5 4 L12 20 Q0 22.5 -13.5 20 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-14.8 3 L-14.8 -6.7 Q-14.8 -10.5 -11 -10.5 Q-7.2 -10.5 -7.2 -6.7 L-7.2 3 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-13.600000000000001 -7.1 Q-11 -4.9 -8.4 -7.1\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-7.5 1.5 L-7.5 -8 Q-7.5 -12 -3.5 -12 Q0.5 -12 0.5 -8 L0.5 1.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-6.3 -8.6 Q-3.5 -6.4 -0.7 -8.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0.20000000000000018 2.5 L0.20000000000000018 -7.2 Q0.20000000000000018 -11 4 -11 Q7.8 -11 7.8 -7.2 L7.8 2.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M1.4000000000000001 -7.6 Q4 -5.4 6.6 -7.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M7.7 4.5 L7.7 -5.7 Q7.7 -9 11 -9 Q14.3 -9 14.3 -5.7 L14.3 4.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M8.9 -5.6 Q11 -3.4000000000000004 13.100000000000001 -5.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-13.0 8.2 L-11.6 7.2 L-10.1 6.2 L-8.7 5.2 L-7.3 4.2 L-5.8 3.2 L-4.4 2.2 L-4.3 2.0 L-4.2 1.9 L-4.1 1.7 L-3.9 1.5 L-2.7 0.9 L-1.5 0.2 L-0.3 -0.4 L0.8 -1.0 L2.0 -1.7 L3.2 -2.3 Q4.5 -5.3 1.4 -6.4 L0.1 -6.0 L-1.2 -5.5 L-2.4 -5.1 L-3.7 -4.6 L-4.9 -4.2 L-6.2 -3.7 L-6.5 -3.7 L-7.0 -3.6 L-7.4 -3.5 L-7.8 -3.3 L-9.3 -2.5 L-10.9 -1.6 L-12.4 -0.8 L-13.9 0.1 L-15.5 0.9 L-17.0 1.8 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-6 -1.5 Q-4.5 3 -5.5 7.5\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/>",
    "chand": "<path d=\"M-13.5 20 L-16 4 Q-16.3 -4 -10.5 -5.5 Q0 -8.5 10.5 -5.5 Q16.3 -4 15.5 4 L12 20 Q0 22.5 -13.5 20 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-7.5 -5.1 L-7.6 -6.7 L-7.7 -8.3 L-7.7 -9.9 L-7.8 -11.4 L-7.9 -13.0 L-8.0 -14.7 L-8.4 -16.1 L-9.0 -17.1 L-9.8 -17.9 L-10.4 -18.2 L-11.5 -18.8 L-12.6 -19.4 L-13.7 -20.0 L-14.8 -20.6 L-15.9 -21.2 L-17.1 -21.9 L-18.3 -22.3 L-19.4 -22.3 L-20.4 -22.1 L-21.0 -21.8 L-21.8 -21.4 L-22.6 -21.0 L-23.4 -20.6 L-24.3 -20.2 L-25.1 -19.7 L-25.9 -19.3 Q-27.4 -15.5 -23.5 -14.1 L-22.6 -14.5 L-21.8 -14.9 L-20.9 -15.2 L-20.1 -15.6 L-19.3 -16.0 L-18.4 -16.3 L-18.5 -16.3 L-18.9 -16.2 L-19.3 -16.2 L-20.0 -16.4 L-19.0 -15.8 L-18.0 -15.2 L-16.9 -14.5 L-15.8 -13.9 L-14.7 -13.2 L-13.7 -12.6 L-13.8 -12.6 L-14.2 -13.0 L-14.5 -13.4 L-14.7 -14.2 L-14.7 -12.8 L-14.6 -11.2 L-14.6 -9.6 L-14.6 -8.0 L-14.5 -6.5 L-14.5 -4.9 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-8.5 -14.7 L-14.1 -14.3\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-16.1 -20.9 L-18.9 -16.1\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0.2 -6.6 L0.1 -8.3 L0.1 -10.1 L0.0 -11.8 L-0.0 -13.6 L-0.1 -15.3 L-0.1 -17.2 L-0.5 -18.6 L-1.0 -19.5 L-1.8 -20.4 L-2.4 -20.8 L-3.5 -21.6 L-4.7 -22.4 L-5.9 -23.1 L-7.1 -23.9 L-8.2 -24.7 L-9.5 -25.6 L-10.7 -26.1 L-11.7 -26.2 L-12.8 -26.1 L-13.4 -25.9 L-14.3 -25.6 L-15.3 -25.3 L-16.2 -25.0 L-17.2 -24.7 L-18.1 -24.3 L-19.1 -24.0 Q-21.3 -20.2 -17.3 -18.2 L-16.4 -18.5 L-15.4 -18.8 L-14.4 -19.0 L-13.5 -19.3 L-12.5 -19.6 L-11.5 -19.8 L-11.6 -19.8 L-12.0 -19.7 L-12.5 -19.8 L-13.1 -20.1 L-12.0 -19.3 L-10.9 -18.5 L-9.8 -17.6 L-8.6 -16.8 L-7.5 -16.0 L-6.3 -15.1 L-6.4 -15.2 L-6.8 -15.6 L-7.0 -16.0 L-7.2 -16.8 L-7.2 -15.2 L-7.2 -13.4 L-7.2 -11.7 L-7.2 -9.9 L-7.2 -8.2 L-7.2 -6.4 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-0.7 -17.2 L-6.6 -16.8\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-8.4 -24.4 L-11.8 -19.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M7.5 -5.4 L7.5 -7.1 L7.5 -8.8 L7.5 -10.4 L7.5 -12.1 L7.5 -13.8 L7.5 -15.6 L7.3 -16.8 L6.8 -17.7 L6.2 -18.5 L5.7 -19.0 L4.7 -19.8 L3.7 -20.7 L2.7 -21.5 L1.6 -22.4 L0.6 -23.2 L-0.5 -24.2 L-1.5 -24.7 L-2.4 -25.0 L-3.4 -25.1 L-4.0 -25.0 L-4.9 -24.8 L-5.8 -24.7 L-6.7 -24.6 L-7.6 -24.4 L-8.5 -24.3 L-9.4 -24.2 Q-12.0 -20.9 -8.7 -18.5 L-7.8 -18.5 L-6.9 -18.6 L-6.0 -18.7 L-5.1 -18.8 L-4.1 -18.9 L-3.2 -19.0 L-3.2 -19.0 L-3.6 -19.0 L-3.9 -19.1 L-4.4 -19.3 L-3.5 -18.5 L-2.5 -17.6 L-1.5 -16.7 L-0.5 -15.8 L0.5 -14.9 L1.5 -14.0 L1.4 -14.1 L1.1 -14.4 L0.9 -14.8 L0.8 -15.4 L0.8 -13.9 L0.7 -12.2 L0.7 -10.6 L0.6 -8.9 L0.6 -7.2 L0.5 -5.6 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M7.0 -15.5 L1.4 -15.5\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0.4 -23.0 L-3.3 -18.8\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M14.0 -3.3 L14.0 -4.7 L14.1 -6.0 L14.1 -7.3 L14.2 -8.7 L14.2 -10.0 L14.3 -11.4 L14.2 -12.5 L13.9 -13.2 L13.4 -14.0 L13.0 -14.4 L12.3 -15.2 L11.6 -16.0 L10.9 -16.8 L10.1 -17.6 L9.4 -18.4 L8.6 -19.3 L7.9 -19.9 L7.2 -20.2 L6.4 -20.4 L5.9 -20.5 L5.2 -20.6 L4.4 -20.6 L3.7 -20.7 L2.9 -20.8 L2.2 -20.8 L1.4 -20.9 Q-1.4 -18.8 0.8 -16.0 L1.6 -15.9 L2.3 -15.8 L3.0 -15.7 L3.8 -15.6 L4.5 -15.5 L5.3 -15.4 L5.3 -15.3 L5.2 -15.4 L5.0 -15.4 L4.7 -15.6 L5.3 -14.9 L6.0 -14.0 L6.7 -13.2 L7.4 -12.4 L8.1 -11.6 L8.8 -10.7 L8.8 -10.7 L8.7 -10.9 L8.6 -11.1 L8.5 -11.5 L8.5 -10.3 L8.4 -9.0 L8.3 -7.6 L8.2 -6.3 L8.1 -5.0 L8.0 -3.7 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M13.8 -11.4 L9.0 -11.5\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M9.2 -18.2 L5.6 -15.1\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-10.5 3.6 L-11.1 2.2 L-11.7 0.7 L-12.3 -0.8 L-12.9 -2.2 L-13.5 -3.7 L-14.1 -5.1 L-14.3 -5.5 L-14.5 -5.8 L-14.6 -6.1 L-14.8 -6.4 L-15.4 -7.6 L-16.0 -8.8 L-16.6 -10.0 L-17.2 -11.2 L-17.8 -12.3 L-18.4 -13.5 Q-22.6 -15.2 -24.1 -10.9 L-23.6 -9.7 L-23.0 -8.4 L-22.5 -7.2 L-22.0 -6.0 L-21.5 -4.8 L-20.9 -3.5 L-20.9 -3.3 L-20.8 -3.0 L-20.8 -2.8 L-20.7 -2.6 L-20.2 -1.1 L-19.7 0.4 L-19.1 1.9 L-18.6 3.4 L-18.1 4.9 L-17.5 6.4 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-14.6 -5.0 L-20.2 -2.8\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-13.5 2 Q-8 6 -9.5 13\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/>",
    "index": "<path d=\"M-13.5 20 L-16 4 Q-16.3 -4 -10.5 -5.5 Q0 -8.5 10.5 -5.5 Q16.3 -4 15.5 4 L12 20 Q0 22.5 -13.5 20 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-7.4 1.5 L-7.4 -8.1 Q-7.4 -12 -3.5 -12 Q0.3999999999999999 -12 0.3999999999999999 -8.1 L0.3999999999999999 1.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-6.2 -8.6 Q-3.5 -6.4 -0.8 -8.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0.20000000000000018 2.5 L0.20000000000000018 -7.2 Q0.20000000000000018 -11 4 -11 Q7.8 -11 7.8 -7.2 L7.8 2.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M1.4000000000000001 -7.6 Q4 -5.4 6.6 -7.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M7.7 4.5 L7.7 -5.2 Q7.7 -8.5 11 -8.5 Q14.3 -8.5 14.3 -5.2 L14.3 4.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M8.9 -5.1 Q11 -2.9000000000000004 13.100000000000001 -5.1\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-7.5 -5.2 L-7.6 -6.8 L-7.7 -8.3 L-7.8 -9.9 L-7.9 -11.5 L-8.0 -13.1 L-8.1 -14.7 L-8.2 -14.9 L-8.2 -15.2 L-8.3 -15.5 L-8.3 -15.8 L-8.4 -17.0 L-8.4 -18.3 L-8.5 -19.5 L-8.6 -20.8 L-8.6 -22.0 L-8.7 -23.3 L-8.7 -23.5 L-8.8 -23.8 L-8.8 -24.1 L-8.8 -24.4 L-8.8 -25.3 L-8.9 -26.2 L-8.9 -27.1 L-8.9 -28.0 L-8.9 -29.0 L-9.0 -29.9 Q-11.8 -32.9 -14.7 -29.9 L-14.7 -29.0 L-14.7 -28.0 L-14.8 -27.1 L-14.8 -26.2 L-14.8 -25.3 L-14.8 -24.4 L-14.9 -24.1 L-14.9 -23.7 L-14.9 -23.4 L-14.9 -23.1 L-14.9 -21.8 L-14.9 -20.6 L-14.9 -19.3 L-14.8 -18.1 L-14.8 -16.8 L-14.8 -15.6 L-14.8 -15.3 L-14.8 -14.9 L-14.8 -14.6 L-14.8 -14.3 L-14.8 -12.7 L-14.7 -11.1 L-14.7 -9.6 L-14.6 -8.0 L-14.6 -6.4 L-14.5 -4.8 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-8.7 -14.6 L-14.3 -14.3\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-9.0 -22.0 L-14.6 -21.8\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-13.1 9.3 L-11.7 8.4 L-10.3 7.5 L-8.9 6.5 L-7.5 5.6 L-6.1 4.7 L-4.7 3.8 L-4.7 3.7 L-4.5 3.5 L-4.4 3.3 L-4.2 3.2 L-3.0 2.6 L-1.8 2.0 L-0.6 1.5 L0.6 0.9 L1.8 0.3 L3.0 -0.2 Q4.5 -3.2 1.4 -4.5 L0.1 -4.1 L-1.2 -3.7 L-2.4 -3.3 L-3.7 -2.9 L-5.0 -2.5 L-6.3 -2.2 L-6.6 -2.1 L-7.1 -2.0 L-7.5 -1.9 L-7.9 -1.8 L-9.4 -1.0 L-10.9 -0.3 L-12.4 0.5 L-13.9 1.2 L-15.4 2.0 L-16.9 2.7 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>",
    "claw": "<path d=\"M-13.5 20 L-16 4 Q-16.3 -4 -10.5 -5.5 Q0 -8.5 10.5 -5.5 Q16.3 -4 15.5 4 L12 20 Q0 22.5 -13.5 20 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-7.5 -5.5 L-7.9 -7.0 L-8.2 -8.6 L-8.5 -10.1 L-8.8 -11.7 L-9.2 -13.3 L-9.5 -14.8 Q-12.7 -17.4 -15.2 -14.0 L-15.0 -12.4 L-14.9 -10.8 L-14.8 -9.3 L-14.7 -7.7 L-14.6 -6.1 L-14.5 -4.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-9.3 -14.8 L-15.3 -15.2 L-14.4 -10.3 L-13.4 -4.3 Q-10.6 -2.1 -8.5 -5.0 L-9.2 -11.0 L-9.7 -16.0 L-15.3 -14.0 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M0.2 -6.7 L-0.0 -8.4 L-0.2 -10.2 L-0.4 -11.9 L-0.6 -13.7 L-0.8 -15.4 L-1.0 -17.1 Q-4.2 -20.2 -7.1 -16.8 L-7.1 -15.1 L-7.1 -13.3 L-7.1 -11.6 L-7.2 -9.8 L-7.2 -8.1 L-7.2 -6.3 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-0.9 -17.2 L-7.1 -18.0 L-6.6 -12.5 L-6.1 -5.7 Q-3.3 -3.2 -0.9 -6.0 L-1.0 -12.8 L-1.1 -18.3 L-7.2 -16.8 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M7.5 -5.3 L7.5 -7.0 L7.5 -8.7 L7.4 -10.3 L7.4 -12.0 L7.4 -13.7 L7.4 -15.3 Q4.7 -18.5 1.7 -15.6 L1.5 -14.0 L1.3 -12.3 L1.1 -10.7 L0.9 -9.0 L0.7 -7.3 L0.5 -5.7 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M7.5 -15.3 L1.8 -16.8 L1.7 -11.7 L1.5 -5.4 Q3.9 -2.7 6.4 -5.1 L6.9 -11.4 L7.4 -16.5 L1.5 -15.6 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M14.0 -3.0 L14.1 -4.4 L14.2 -5.7 L14.3 -7.0 L14.4 -8.4 L14.6 -9.7 L14.7 -11.0 Q12.7 -14.0 9.8 -11.8 L9.5 -10.5 L9.2 -9.2 L8.9 -7.9 L8.6 -6.6 L8.3 -5.3 L8.0 -4.0 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M14.8 -11.0 L10.0 -13.0 L9.5 -8.8 L8.9 -3.7 Q10.6 -1.2 13.1 -3.0 L14.0 -8.1 L14.8 -12.2 L9.7 -11.8 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-11.1 2.1 L-12.5 1.1 L-13.9 0.0 L-15.3 -1.0 L-16.7 -2.1 L-18.1 -3.1 L-19.5 -4.1 Q-24.0 -3.9 -23.5 0.6 L-22.3 1.8 L-21.0 3.1 L-19.7 4.3 L-18.5 5.5 L-17.2 6.7 L-15.9 7.9 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-19.4 -4.3 L-24.4 -0.2 L-21.7 1.8 L-18.4 4.3 Q-14.6 4.1 -15.0 0.3 L-18.0 -2.5 L-20.5 -4.9 L-23.6 0.8 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-13.5 2 Q-8 6 -9.5 13\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/>",
    "yhand": "<path d=\"M-13.5 20 L-16 4 Q-16.3 -4 -10.5 -5.5 Q0 -8.5 10.5 -5.5 Q16.3 -4 15.5 4 L12 20 Q0 22.5 -13.5 20 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-14.8 2.5 L-14.8 -7.2 Q-14.8 -11 -11 -11 Q-7.2 -11 -7.2 -7.2 L-7.2 2.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-13.600000000000001 -7.6 Q-11 -5.4 -8.4 -7.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-7.4 1.5 L-7.4 -8.1 Q-7.4 -12 -3.5 -12 Q0.3999999999999999 -12 0.3999999999999999 -8.1 L0.3999999999999999 1.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-6.2 -8.6 Q-3.5 -6.4 -0.8 -8.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0.20000000000000018 2.5 L0.20000000000000018 -7.2 Q0.20000000000000018 -11 4 -11 Q7.8 -11 7.8 -7.2 L7.8 2.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M1.4000000000000001 -7.6 Q4 -5.4 6.6 -7.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M14.0 -3.0 L14.2 -4.3 L14.4 -5.6 L14.6 -6.9 L14.8 -8.2 L15.0 -9.6 L15.2 -10.9 L15.2 -11.1 L15.3 -11.4 L15.3 -11.7 L15.4 -12.0 L15.6 -13.0 L15.8 -14.1 L16.0 -15.2 L16.2 -16.2 L16.4 -17.3 L16.6 -18.4 L16.6 -18.6 L16.7 -18.9 L16.7 -19.1 L16.8 -19.4 L16.9 -20.1 L17.1 -20.9 L17.3 -21.6 L17.5 -22.3 L17.6 -23.1 L17.8 -23.8 Q16.1 -26.9 13.1 -25.1 L12.8 -24.3 L12.6 -23.6 L12.4 -22.9 L12.2 -22.2 L12.0 -21.5 L11.8 -20.7 L11.7 -20.4 L11.6 -20.1 L11.5 -19.8 L11.4 -19.5 L11.1 -18.4 L10.9 -17.4 L10.6 -16.3 L10.4 -15.2 L10.1 -14.2 L9.9 -13.1 L9.8 -12.8 L9.7 -12.5 L9.6 -12.2 L9.6 -11.9 L9.3 -10.6 L9.1 -9.3 L8.8 -7.9 L8.5 -6.6 L8.3 -5.3 L8.0 -4.0 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M14.8 -11.0 L10.0 -11.8\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M16.1 -17.4 L11.4 -18.4\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-11.4 2.8 L-13.1 1.8 L-14.7 0.8 L-16.3 -0.2 L-18.0 -1.2 L-19.6 -2.2 L-21.2 -3.2 L-21.6 -3.4 L-22.0 -3.6 L-22.3 -3.7 L-22.7 -3.9 L-24.2 -4.6 L-25.7 -5.3 L-27.2 -6.0 L-28.7 -6.7 L-30.2 -7.4 L-31.7 -8.2 Q-36.0 -6.9 -34.5 -2.6 L-33.1 -1.8 L-31.6 -1.0 L-30.1 -0.2 L-28.7 0.6 L-27.2 1.4 L-25.7 2.2 L-25.5 2.3 L-25.3 2.4 L-25.2 2.6 L-25.1 2.7 L-23.5 3.8 L-21.9 4.9 L-20.3 5.9 L-18.7 7.0 L-17.2 8.1 L-15.6 9.2 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-21.5 -2.8 L-24.8 2.3\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-13.5 2 Q-8 6 -9.5 13\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/>",
    "fhand": "<path d=\"M-13.5 20 L-16 4 Q-16.3 -4 -10.5 -5.5 Q0 -8.5 10.5 -5.5 Q16.3 -4 15.5 4 L12 20 Q0 22.5 -13.5 20 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M0.2 -6.6 L0.1 -8.4 L0.0 -10.1 L-0.1 -11.9 L-0.1 -13.6 L-0.2 -15.4 L-0.3 -17.1 L-0.4 -17.4 L-0.4 -17.6 L-0.4 -17.9 L-0.4 -18.2 L-0.5 -19.6 L-0.5 -21.0 L-0.5 -22.4 L-0.5 -23.9 L-0.6 -25.3 L-0.6 -26.7 L-0.6 -26.9 L-0.6 -27.2 L-0.6 -27.4 L-0.7 -27.7 L-0.6 -28.7 L-0.6 -29.7 L-0.6 -30.7 L-0.6 -31.7 L-0.5 -32.7 L-0.5 -33.7 Q-3.4 -37.1 -6.6 -34.0 L-6.6 -33.0 L-6.7 -32.0 L-6.8 -31.1 L-6.9 -30.1 L-6.9 -29.1 L-7.0 -28.1 L-7.1 -27.7 L-7.1 -27.4 L-7.1 -27.1 L-7.2 -26.7 L-7.2 -25.3 L-7.2 -23.9 L-7.2 -22.4 L-7.3 -21.0 L-7.3 -19.6 L-7.3 -18.2 L-7.4 -17.9 L-7.4 -17.5 L-7.4 -17.2 L-7.4 -16.9 L-7.4 -15.1 L-7.3 -13.4 L-7.3 -11.6 L-7.3 -9.9 L-7.2 -8.1 L-7.2 -6.4 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-0.9 -17.1 L-6.8 -16.9\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-0.9 -25.3 L-6.8 -25.3\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M7.5 -5.3 L7.6 -7.0 L7.6 -8.6 L7.7 -10.3 L7.7 -12.0 L7.8 -13.6 L7.9 -15.3 L7.9 -15.6 L7.9 -15.8 L7.9 -16.1 L7.9 -16.4 L7.9 -17.7 L8.0 -19.1 L8.1 -20.4 L8.2 -21.7 L8.3 -23.1 L8.4 -24.4 L8.4 -24.6 L8.4 -24.9 L8.4 -25.1 L8.4 -25.4 L8.5 -26.3 L8.6 -27.2 L8.7 -28.2 L8.9 -29.1 L9.0 -30.0 L9.1 -30.9 Q6.6 -34.3 3.4 -31.7 L3.2 -30.8 L3.1 -29.9 L2.9 -29.0 L2.8 -28.1 L2.6 -27.2 L2.5 -26.3 L2.4 -25.9 L2.3 -25.6 L2.3 -25.3 L2.2 -24.9 L2.1 -23.6 L1.9 -22.3 L1.8 -20.9 L1.6 -19.6 L1.5 -18.3 L1.4 -17.0 L1.3 -16.7 L1.3 -16.3 L1.2 -16.0 L1.2 -15.7 L1.1 -14.0 L1.0 -12.3 L0.8 -10.7 L0.7 -9.0 L0.6 -7.3 L0.5 -5.7 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M7.3 -15.3 L1.7 -15.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M8.0 -23.1 L2.4 -23.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M14.0 -3.1 L14.1 -4.4 L14.3 -5.7 L14.5 -7.1 L14.6 -8.4 L14.8 -9.7 L15.0 -11.0 L15.0 -11.3 L15.0 -11.6 L15.0 -11.8 L15.1 -12.1 L15.2 -13.2 L15.4 -14.3 L15.6 -15.3 L15.7 -16.4 L15.9 -17.5 L16.1 -18.5 L16.1 -18.8 L16.1 -19.1 L16.2 -19.3 L16.2 -19.6 L16.3 -20.3 L16.5 -21.1 L16.6 -21.8 L16.8 -22.5 L16.9 -23.3 L17.1 -24.0 Q15.3 -27.1 12.3 -25.1 L12.1 -24.4 L11.9 -23.7 L11.7 -22.9 L11.5 -22.2 L11.4 -21.5 L11.2 -20.8 L11.1 -20.5 L11.0 -20.1 L10.9 -19.8 L10.8 -19.5 L10.6 -18.4 L10.4 -17.3 L10.2 -16.3 L10.0 -15.2 L9.8 -14.2 L9.6 -13.1 L9.5 -12.8 L9.4 -12.5 L9.3 -12.2 L9.3 -11.8 L9.1 -10.5 L8.9 -9.2 L8.6 -7.9 L8.4 -6.6 L8.2 -5.2 L8.0 -3.9 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M14.5 -11.1 L9.7 -11.8\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M15.6 -17.5 L10.9 -18.4\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-7.5 -5.2 L-7.6 -6.7 L-7.8 -8.2 L-7.9 -9.7 L-8.0 -11.2 L-8.2 -12.7 L-8.3 -14.4 L-8.9 -16.0 L-9.8 -17.0 L-10.9 -17.7 L-11.7 -17.9 L-12.9 -18.2 L-14.0 -18.4 L-15.2 -18.7 L-16.3 -19.0 L-17.5 -19.2 L-18.8 -19.5 L-20.3 -19.5 L-21.4 -19.1 L-22.3 -18.4 L-22.8 -17.8 L-23.3 -17.1 L-23.8 -16.4 L-24.3 -15.7 L-24.9 -15.0 L-25.4 -14.3 L-25.9 -13.6 Q-25.5 -9.5 -21.4 -10.1 L-20.8 -10.7 L-20.3 -11.4 L-19.7 -12.1 L-19.1 -12.7 L-18.6 -13.4 L-18.0 -14.1 L-18.1 -14.0 L-18.6 -13.6 L-19.1 -13.4 L-20.0 -13.4 L-19.0 -13.1 L-17.9 -12.8 L-16.7 -12.5 L-15.6 -12.2 L-14.4 -11.9 L-13.3 -11.6 L-13.5 -11.6 L-14.1 -12.0 L-14.6 -12.6 L-15.0 -13.6 L-14.9 -12.3 L-14.8 -10.8 L-14.7 -9.3 L-14.7 -7.8 L-14.6 -6.3 L-14.5 -4.8 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-8.9 -14.3 L-14.4 -13.7\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-17.6 -18.9 L-18.9 -13.5\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-10.1 5.4 L-10.9 3.8 L-11.7 2.1 L-12.5 0.5 L-13.3 -1.2 L-14.1 -2.8 L-14.9 -4.5 L-15.2 -4.8 L-15.4 -5.1 L-15.6 -5.4 L-15.8 -5.7 L-16.6 -7.1 L-17.5 -8.4 L-18.3 -9.8 L-19.1 -11.1 L-19.9 -12.5 L-20.8 -13.8 Q-25.1 -15.1 -26.2 -10.7 L-25.4 -9.3 L-24.7 -7.9 L-23.9 -6.5 L-23.1 -5.1 L-22.4 -3.7 L-21.6 -2.3 L-21.5 -2.1 L-21.5 -1.9 L-21.4 -1.7 L-21.4 -1.5 L-20.6 0.2 L-19.9 1.9 L-19.2 3.6 L-18.4 5.2 L-17.7 6.9 L-16.9 8.6 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-15.4 -4.3 L-20.9 -1.7\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-13.5 2 Q-8 6 -9.5 13\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/>",
    "hook": "<path d=\"M-13.5 20 L-16 4 Q-16.3 -4 -10.5 -5.5 Q0 -8.5 10.5 -5.5 Q16.3 -4 15.5 4 L12 20 Q0 22.5 -13.5 20 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-7.4 1.5 L-7.4 -8.1 Q-7.4 -12 -3.5 -12 Q0.3999999999999999 -12 0.3999999999999999 -8.1 L0.3999999999999999 1.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-6.2 -8.6 Q-3.5 -6.4 -0.8 -8.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0.20000000000000018 2.5 L0.20000000000000018 -7.2 Q0.20000000000000018 -11 4 -11 Q7.8 -11 7.8 -7.2 L7.8 2.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M1.4000000000000001 -7.6 Q4 -5.4 6.6 -7.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M7.7 4.5 L7.7 -5.2 Q7.7 -8.5 11 -8.5 Q14.3 -8.5 14.3 -5.2 L14.3 4.5 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M8.9 -5.1 Q11 -2.9000000000000004 13.100000000000001 -5.1\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-7.5 -5.2 L-7.6 -6.8 L-7.7 -8.3 L-7.8 -9.9 L-7.9 -11.5 L-8.0 -13.1 L-8.2 -14.8 L-8.5 -16.0 L-9.0 -17.0 L-9.8 -17.7 L-10.3 -18.1 L-11.2 -18.7 L-12.1 -19.3 L-13.0 -19.9 L-13.9 -20.5 L-14.8 -21.1 L-15.8 -21.8 L-16.9 -22.2 L-17.8 -22.4 L-18.7 -22.3 L-19.3 -22.2 L-20.1 -22.0 L-20.8 -21.8 L-21.5 -21.6 L-22.2 -21.4 L-23.0 -21.2 L-23.7 -21.0 Q-26.0 -17.6 -22.4 -15.5 L-21.7 -15.6 L-20.9 -15.7 L-20.2 -15.9 L-19.5 -16.0 L-18.7 -16.2 L-18.0 -16.3 L-18.0 -16.3 L-18.3 -16.3 L-18.7 -16.3 L-19.2 -16.5 L-18.4 -16.0 L-17.5 -15.3 L-16.7 -14.7 L-15.8 -14.0 L-14.9 -13.4 L-14.0 -12.8 L-14.1 -12.8 L-14.4 -13.1 L-14.7 -13.5 L-14.8 -14.2 L-14.8 -12.7 L-14.7 -11.1 L-14.7 -9.6 L-14.6 -8.0 L-14.6 -6.4 L-14.5 -4.8 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-8.7 -14.7 L-14.3 -14.2\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-15.0 -20.8 L-18.2 -16.2\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-13.2 10.4 L-11.8 9.5 L-10.4 8.6 L-8.9 7.8 L-7.5 6.9 L-6.1 6.0 L-4.7 5.2 L-4.6 5.0 L-4.4 4.9 L-4.3 4.7 L-4.1 4.5 L-2.9 4.0 L-1.8 3.5 L-0.7 3.0 L0.5 2.4 L1.6 1.9 L2.8 1.4 Q4.2 -1.5 1.2 -2.9 L-0.0 -2.5 L-1.2 -2.2 L-2.4 -1.9 L-3.6 -1.5 L-4.8 -1.2 L-6.0 -0.8 L-6.4 -0.8 L-6.8 -0.7 L-7.2 -0.7 L-7.7 -0.6 L-9.2 0.2 L-10.7 0.9 L-12.2 1.5 L-13.8 2.2 L-15.3 2.9 L-16.8 3.6 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>",
    "hhand": "<path d=\"M-14.2 15 L-14.2 7.2 Q-14.2 4 -11 4 Q-7.8 4 -7.8 7.2 L-7.8 15 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-13 7.4 Q-11 9.6 -9 7.4\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-8.0 -0.7 L-5.8 -0.7 L-3.7 -0.7 L-1.5 -0.8 L0.7 -0.8 L2.8 -0.8 L5.0 -0.8 L5.3 -0.9 L5.6 -0.9 L5.9 -0.9 L6.1 -0.9 L7.8 -0.9 L9.5 -0.9 L11.1 -0.9 L12.8 -0.9 L14.5 -0.9 L16.1 -0.9 L16.4 -0.9 L16.7 -0.9 L17.0 -0.9 L17.3 -0.9 L18.5 -0.9 L19.6 -0.9 L20.8 -0.9 L22.0 -0.9 L23.1 -0.8 L24.3 -0.8 Q27.2 -3.4 24.5 -6.2 L23.3 -6.3 L22.2 -6.4 L21.0 -6.4 L19.8 -6.5 L18.7 -6.6 L17.5 -6.6 L17.2 -6.7 L16.9 -6.7 L16.6 -6.7 L16.3 -6.7 L14.6 -6.8 L12.9 -6.9 L11.3 -6.9 L9.6 -7.0 L7.9 -7.0 L6.3 -7.1 L5.9 -7.1 L5.6 -7.1 L5.3 -7.1 L5.0 -7.2 L2.8 -7.2 L0.7 -7.2 L-1.5 -7.2 L-3.7 -7.3 L-5.8 -7.3 L-8.0 -7.3 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M5.0 -1.4 L5.0 -6.6\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M14.5 -1.2 L14.6 -6.5\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-8.0 6.8 L-5.9 6.8 L-3.8 6.8 L-1.8 6.7 L0.3 6.7 L2.4 6.7 L4.5 6.7 L4.8 6.6 L5.1 6.6 L5.4 6.6 L5.6 6.6 L7.2 6.6 L8.8 6.6 L10.4 6.6 L12.0 6.6 L13.6 6.6 L15.1 6.6 L15.4 6.6 L15.7 6.6 L16.0 6.6 L16.3 6.6 L17.4 6.6 L18.5 6.6 L19.5 6.6 L20.6 6.6 L21.7 6.6 L22.8 6.6 Q25.7 4.0 23.0 1.2 L21.9 1.2 L20.8 1.1 L19.7 1.1 L18.7 1.0 L17.6 0.9 L16.5 0.9 L16.2 0.8 L15.9 0.8 L15.6 0.8 L15.3 0.7 L13.7 0.7 L12.1 0.6 L10.5 0.6 L8.9 0.5 L7.3 0.5 L5.8 0.4 L5.4 0.4 L5.1 0.4 L4.8 0.4 L4.5 0.3 L2.4 0.3 L0.3 0.3 L-1.8 0.3 L-3.8 0.2 L-5.9 0.2 L-8.0 0.2 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M4.5 6.1 L4.5 0.9\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M13.6 6.3 L13.7 1.0\" stroke=\"rgba(11,12,14,.38)\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-18 -10 L-7 -10 Q-4.5 -10 -4.5 -6 L-4.5 12 Q-4.5 16 -8 16 L-17 16 Q-19.5 16 -19.5 12 L-19.5 -6 Q-19.5 -10 -18 -10 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-10.5 17.2 L-9.7 16.7 L-8.8 16.2 L-8.0 15.6 L-7.1 15.1 L-6.3 14.6 L-5.5 14.1 L-5.4 13.9 L-5.2 13.8 L-5.1 13.7 L-4.8 13.5 L-4.1 13.2 L-3.5 12.9 L-2.8 12.7 L-2.1 12.4 L-1.4 12.1 L-0.7 11.8 Q0.7 9.2 -1.9 7.9 L-2.7 8.1 L-3.4 8.3 L-4.1 8.4 L-4.9 8.6 L-5.6 8.8 L-6.3 8.9 L-6.7 9.0 L-7.1 9.1 L-7.5 9.2 L-7.9 9.3 L-8.9 9.7 L-9.8 10.1 L-10.7 10.5 L-11.6 10.9 L-12.5 11.4 L-13.5 11.8 Z\" fill=\"#E8A33D\" stroke=\"#7A4E0E\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>"
  };
  function hsgGlyph(name, mode, back){
    var s = HSG2[name];
    if (!s) return "";
    if (back) s = s.split('<path d="M-13.5 2 Q-8 6 -9.5 13" stroke="rgba(11,12,14,.38)" stroke-width="1.2" fill="none" stroke-linecap="round"/>').join('');
    if (mode === 1){
      s = s.replace(/<path d="[^"]*" stroke="rgba\(11,12,14,\.38\)"[^/]*\/>/g, "");
      s = s.replace(/fill="#E8A33D"/g, 'fill="none"')
           .replace(/stroke="#7A4E0E"/g, 'stroke="#E8A33D"')
           .replace(/stroke-width="1\.5"/g, 'stroke-width="2.4"');
    } else if (mode === 2){
      s = s.replace(/fill="#E8A33D"/g, 'fill="#26272E"')
           .replace(/stroke="#7A4E0E"/g, 'stroke="#A79F8E"');
    }
    return '<g>' + s + '</g>';
  }
  function hsgFigure(s){
    var f = s.fig || {};
    var reps = (f.t || []).some(function(t){ return String(t[2]).indexOf("×") > -1; }) ? 2 : 1;
    var out = '<svg class="sg-fig" data-en="' + s.en + '" data-reps="' + reps + '" viewBox="0 0 300 ' + (f.low ? 252 : 190) + '" role="img" aria-label="' + (window.__sgT ? window.__sgT('diagramFor') : 'Sign diagram for') + ' ' + s.en + '">';
    out += '<defs><marker id="ah-'+s.en.replace(/\s/g,"")+'" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#E8A33D"/></marker></defs>';
    /* figure: head, face, neck, shoulders — and, for the few signs that
       happen at the thigh (DOG, WELCOME, TODAY), the waistband and legs
       (f.low, ported from the dictionary's figureSVG 2026-12-21) */
    out += '<g fill="none" stroke="#8A8172" stroke-width="2.5">';
    out += '<circle cx="150" cy="54" r="31"/>';
    out += '<path d="M139 84 L139 102 M161 84 L161 102"/>';
    out += '<path d="M50 186 C58 142 84 124 120 117 L180 117 C216 124 242 142 250 186"/>';
    if (f.low) out += '<path d="M50 186 L57 207 L69 250 M250 186 L243 207 L231 250 M57 207 Q150 219 243 207 M150 213 L131 250 M150 213 L169 250"/>';
    out += '</g>';
    if (f.brows){
      out += '<g stroke="#8A8172" stroke-width="2.5" stroke-linecap="round"><path d="M128 44 L142 49 M172 49 L186 44"/></g>';
      out += '<circle cx="136" cy="56" r="2.4" fill="#8A8172"/><circle cx="164" cy="56" r="2.4" fill="#8A8172"/>';
      out += '<path d="M142 72 L158 72" stroke="#8A8172" stroke-width="2.5" stroke-linecap="round"/>';
    } else {
      out += '<circle cx="138" cy="52" r="2.6" fill="#8A8172"/><circle cx="162" cy="52" r="2.6" fill="#8A8172"/>';
      out += '<path d="M141 70 q9 5 18 0" fill="none" stroke="#8A8172" stroke-width="2.5"/>';
    }
    var mid = 'ah-' + s.en.replace(/\s/g,"");
    (f.c || []).forEach(function(c){
      out += '<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="none" stroke="#8A8172" stroke-width="2.2"/>';
    });
    (f.a || []).forEach(function(d){
      out += '<path class="sg-a" d="'+d+'" fill="none" stroke="#E8A33D" stroke-width="3" stroke-linecap="round" marker-end="url(#'+mid+')"/>';
    });
    (f.k || []).forEach(function(p){
      out += '<g class="sg-k"><path d="M'+(p[0]-5)+' '+(p[1]-7)+' q-4 7 -1 13" fill="none" stroke="#E8A33D" stroke-width="2.6" stroke-linecap="round"/>';
      out += '<path d="M'+(p[0]+5)+' '+(p[1]-7)+' q4 7 1 13" fill="none" stroke="#E8A33D" stroke-width="2.6" stroke-linecap="round"/></g>';
    });
    /* Hands. Mode 0 (start) hands are wrapped in an animator group (.sg-mv):
       at rest the wrapper carries no transform, so the settled pose is the
       canonical recipe byte-for-byte. Mode 1 (finish) hands stay as the
       outline target (.sg-ghost). When a pair changes handshape mid-sign,
       a solid finish-shape copy (.sg-morph, opacity 0) is added for the
       animator to crossfade into at the end of the travel. */
    var mvIdx = 0, ghIdx = 0;
    var starts = (f.h || []).filter(function(h){ return (h[5]||0)===0; });
    var fins   = (f.h || []).filter(function(h){ return h[5]===1; });
    (f.h || []).forEach(function(h){
      var tf = 'translate('+h[1]+' '+h[2]+') scale('+h[3]+') rotate('+(h[4]||0)+')' + (h[6] ? ' scale(-1 1)' : '');
      var mode = h[5]||0;
      if (mode === 0){
        out += '<g class="sg-mv" data-mv="'+(mvIdx++)+'"><g transform="'+tf+'">' + hsgGlyph(h[0], 0, h[7]) + '</g></g>';
      } else if (mode === 1){
        out += '<g class="sg-ghost" data-gh="'+(ghIdx++)+'"><g transform="'+tf+'">' + hsgGlyph(h[0], 1, h[7]) + '</g></g>';
      } else {
        out += '<g class="sg-sup"><g transform="'+tf+'">' + hsgGlyph(h[0], 2, h[7]) + '</g></g>';
      }
    });
    starts.forEach(function(h, j){
      var fin = fins[j];
      if (fin && fin[0] !== h[0]){
        var tf = 'translate('+fin[1]+' '+fin[2]+') scale('+fin[3]+') rotate('+(fin[4]||0)+')' + (fin[6] ? ' scale(-1 1)' : '');
        out += '<g class="sg-morph" data-morph="'+j+'" opacity="0"><g transform="'+tf+'">' + hsgGlyph(fin[0], 0, fin[7]) + '</g></g>';
      }
    });
    (f.t || []).forEach(function(t){
      out += '<text x="'+t[0]+'" y="'+t[1]+'" font-family="ui-monospace,Menlo,monospace" font-size="14" font-weight="700" fill="#E8A33D">'+t[2]+'</text>';
    });
    out += '</svg>';
    return out;
  }
  function hsgClamp(v,a,b){ return v<a?a:(v>b?b:v); }
  function hsgLerp(a,b,t){ return a+(b-a)*t; }
  function hsgSmooth(t){ return t*t*(3-2*t); }
  function hsgParseTF(str){
    var m = /translate\((-?[\d.]+)[ ,]+(-?[\d.]+)\)\s*scale\((-?[\d.]+)\)\s*rotate\((-?[\d.]+)\)/.exec(str||"");
    return m ? {x:+m[1], y:+m[2], s:+m[3], r:+m[4]} : {x:0,y:0,s:1,r:0};
  }
  /* SVG endpoint-to-centre conversion for an arc path (spec F.6.5),
     so PLEASE / SORRY rub the exact circle their arrow draws. */
  function hsgArcInfo(path){
    var d = path.getAttribute("d") || "";
    var mM = /M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(d);
    var mA = /A\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+([01])\s+([01])\s+(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(d);
    if (!mM || !mA) return null;
    var x1=+mM[1], y1=+mM[2], rx=+mA[1], ry=+mA[2];
    var laf=+mA[4], swf=+mA[5], x2=+mA[6], y2=+mA[7];
    var dx=(x1-x2)/2, dy=(y1-y2)/2;
    var lam=(dx*dx)/(rx*rx)+(dy*dy)/(ry*ry);
    if (lam>1){ var sq=Math.sqrt(lam); rx*=sq; ry*=sq; }
    var num=rx*rx*ry*ry - rx*rx*dy*dy - ry*ry*dx*dx;
    var den=rx*rx*dy*dy + ry*ry*dx*dx;
    var co = den ? Math.sqrt(Math.max(0, num/den)) : 0;
    if (laf===swf) co=-co;
    var cxp=co*rx*dy/ry, cyp=-co*ry*dx/rx;
    var cx=cxp+(x1+x2)/2, cy=cyp+(y1+y2)/2;
    return {cx:cx, cy:cy, x1:x1, y1:y1, sweep:swf,
            a0:Math.atan2(y1-cy, x1-cx),
            r:Math.hypot(x1-cx, y1-cy)};
  }
  function hsgBuildState(svg){
    var en = svg.getAttribute("data-en") || "";
    var ov = HSOV[en] || {};
    var movers = [], ghosts = [], morphs = {};
    svg.querySelectorAll(".sg-mv").forEach(function(el){
      movers.push({el:el, from:hsgParseTF(el.firstChild.getAttribute("transform")), p:0, v:0});
    });
    svg.querySelectorAll(".sg-ghost").forEach(function(el){
      ghosts.push(hsgParseTF(el.firstChild.getAttribute("transform")));
    });
    svg.querySelectorAll(".sg-morph").forEach(function(el){
      morphs[el.getAttribute("data-morph")] = el;
    });
    movers.forEach(function(mv, j){
      mv.to = ghosts[j] || null;
      mv.morph = morphs[j] || null;
      mv.morphAt = ov.morphAt || 0.72;
    });
    var sup = svg.querySelector(".sg-sup");
    var supPos = sup ? hsgParseTF(sup.firstChild.getAttribute("transform")) : null;
    var tick = svg.querySelector(".sg-k");
    var arrows = Array.prototype.slice.call(svg.querySelectorAll(".sg-a"));
    var type = ov.type;
    if (!type) type = ghosts.length ? "travel" : "tap";
    var tapTarget = ov.dir ? null : (supPos || {x:150, y:54});
    return {
      svg: svg, en: en, ov: ov, type: type, movers: movers,
      arrows: arrows, tick: tick,
      arc: (type==="orbit" && arrows.length) ? hsgArcInfo(arrows[0]) : null,
      tapTarget: tapTarget,
      reps: parseInt(svg.getAttribute("data-reps") || "1", 10),
      T: ov.slow ? 5800 : 4300,
      acc: 0
    };
  }
  /* target travel phase u in [0,1]: out, back, (x reps), then rest */
  function hsgTargetU(lt, T, reps){
    var ph = hsgClamp((lt / T - 0.14) / 0.72, 0, 1);
    if (ph <= 0 || ph >= 1) return 0;
    var seg = ph * reps, k = Math.floor(seg), f = seg - k;
    if (k >= reps) return 0;
    return (k % 2 === 0) ? f : 1 - f;
  }
  /* bump envelope for taps / oscillations: reps smooth bumps */
  function hsgBump(lt, T, reps){
    var ph = hsgClamp((lt / T - 0.14) / 0.72, 0, 1);
    if (ph <= 0 || ph >= 1) return 0;
    return Math.abs(Math.sin(Math.PI * ph * reps));
  }
  function hsgWinEnv(lt, T){
    var ph = hsgClamp((lt / T - 0.14) / 0.72, 0, 1);
    return Math.sin(Math.PI * ph);
  }
  function hsgSetPose(mv, dx, dy, extraRot, extraScale){
    if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05 && Math.abs(extraRot) < 0.05 && Math.abs(extraScale - 1) < 0.002){
      if (mv.el.hasAttribute("transform")) mv.el.removeAttribute("transform");
      return;
    }
    var cx = mv.from.x, cy = mv.from.y;
    var t = "translate(" + dx.toFixed(2) + " " + dy.toFixed(2) + ")";
    if (Math.abs(extraRot) > 0.05) t += " rotate(" + extraRot.toFixed(2) + " " + cx + " " + cy + ")";
    if (Math.abs(extraScale - 1) > 0.002)
      t += " translate(" + cx + " " + cy + ") scale(" + extraScale.toFixed(3) + ") translate(" + (-cx) + " " + (-cy) + ")";
    mv.el.setAttribute("transform", t);
  }
  function hsgPoseTravel(st, mv, p){
    var from = mv.from, to = mv.to || mv.from; /* 2026-12-25 guard: ghost-less movers (7 travel figures) hold rest pose instead of throwing on to.x */
    var x, y;
    var arrow = st.arrows.length ? st.arrows[Math.min(+mv.el.getAttribute("data-mv"), st.arrows.length - 1)] : null;
    if (st.type === "facecircle"){
      var C = {x:150, y:58}, R = 30, a0 = -Math.PI/2, a = a0 + (Math.PI * 1.72) * p;
      x = from.x + (C.x + R*Math.cos(a)) - (C.x + R*Math.cos(a0));
      y = from.y + (C.y + R*Math.sin(a)) - (C.y + R*Math.sin(a0));
      var blend = hsgSmooth(hsgClamp((p - 0.78) / 0.22, 0, 1));
      x = hsgLerp(x, to.x, blend); y = hsgLerp(y, to.y, blend);
    } else if (arrow){
      var L = arrow.getTotalLength();
      var pt = arrow.getPointAtLength(L * p), p0 = arrow.getPointAtLength(0), p1 = arrow.getPointAtLength(L);
      var estX = from.x + (p1.x - p0.x), estY = from.y + (p1.y - p0.y);
      var corr = p * p;
      x = from.x + (pt.x - p0.x) + (to.x - estX) * corr;
      y = from.y + (pt.y - p0.y) + (to.y - estY) * corr;
    } else {
      x = hsgLerp(from.x, to.x, p); y = hsgLerp(from.y, to.y, p);
      var dist = Math.hypot(to.x - from.x, to.y - from.y);
      if (dist > 1){
        var bulge = Math.sin(Math.PI * p) * Math.min(9, dist * 0.14);
        x += (-(to.y - from.y) / dist) * bulge;
        y += ((to.x - from.x) / dist) * bulge;
      }
    }
    var rot = (to.r - from.r) * p;
    var sc = Math.pow(to.s / from.s, p);
    hsgSetPose(mv, x - from.x, y - from.y, rot, sc);
    if (mv.morph){
      var ma = hsgSmooth(hsgClamp((p - mv.morphAt) / (1 - mv.morphAt), 0, 1));
      mv.el.setAttribute("opacity", (1 - ma).toFixed(3));
      mv.morph.setAttribute("opacity", ma.toFixed(3));
    }
  }
  /* one step of the dictionary motion reader for the mounted sign */
  function hsgStep(st, dt){
    st.acc += dt * 1000;
    var lt = st.acc % st.T;
    var type = st.type;
    if (type === "travel" || type === "facecircle"){
      st.movers.forEach(function(mv, j){
        var ltj = st.ov.alt ? (lt + j * st.T / 2) % st.T : lt;
        var u = hsgTargetU(ltj, st.T, st.reps);
        var steps = 3, sdt = dt / steps;
        for (var i = 0; i < steps; i++){
          mv.v += (130 * (u - mv.p) - 15.5 * mv.v) * sdt;
          mv.p += mv.v * sdt;
        }
        mv.p = hsgClamp(mv.p, -0.08, 1.08);
        hsgPoseTravel(st, mv, hsgClamp(mv.p, 0, 1));
      });
      var moving = st.movers.some(function(mv){ return Math.abs(mv.v) > 0.25; });
      st.arrows.forEach(function(a){ a.style.opacity = moving ? "1" : "0.55"; });
    }
    else if (type === "orbit"){
      var ph = hsgClamp((lt / st.T - 0.14) / 0.72, 0, 1);
      st.movers.forEach(function(mv){
        if (!st.arc){ hsgSetPose(mv, 0, 0, 0, 1); return; }
        var dirn = st.arc.sweep ? 1 : -1;
        var a = st.arc.a0 + dirn * Math.PI * 4 * ph;
        var nx = st.arc.cx + st.arc.r * Math.cos(a), ny = st.arc.cy + st.arc.r * Math.sin(a);
        hsgSetPose(mv, nx - st.arc.x1, ny - st.arc.y1, 0, 1);
      });
    }
    else if (type === "arrow"){
      var u2 = hsgTargetU(lt, st.T, st.reps);
      st.movers.forEach(function(mv, j){
        var arrow = st.arrows[Math.min(j, st.arrows.length - 1)];
        if (!arrow){ hsgSetPose(mv, 0, 0, 0, 1); return; }
        var L = arrow.getTotalLength();
        var pt = arrow.getPointAtLength(L * u2), p0 = arrow.getPointAtLength(0);
        var ox = (pt.x - p0.x) * 0.85, oy = (pt.y - p0.y) * 0.85;
        if (j >= st.arrows.length) ox = -ox;
        hsgSetPose(mv, ox, oy, 0, 1);
      });
    }
    else if (type === "circles"){
      var phc = hsgClamp((lt / st.T - 0.14) / 0.72, 0, 1);
      st.movers.forEach(function(mv, j){
        var dirn = j % 2 ? -1 : 1;
        var a = dirn * Math.PI * 2 * phc + j * Math.PI;
        var ox = (Math.cos(a) - Math.cos(j * Math.PI)) * 11;
        var oy = (Math.sin(a) - Math.sin(j * Math.PI)) * 11;
        hsgSetPose(mv, ox, oy, 0, 1);
      });
    }
    else if (type === "swap"){
      var u3 = hsgTargetU(lt, st.T, 1);
      if (st.movers.length === 2){
        var A = st.movers[0], B = st.movers[1];
        var arcY = -Math.sin(Math.PI * u3) * 8;
        hsgSetPose(A, (B.from.x - A.from.x) * u3, (B.from.y - A.from.y) * u3 + arcY, (B.from.r - A.from.r) * u3, 1);
        hsgSetPose(B, (A.from.x - B.from.x) * u3, (A.from.y - B.from.y) * u3 + arcY, (A.from.r - B.from.r) * u3, 1);
      }
    }
    else if (type === "shake"){
      var amt = Math.sin((lt / st.T) * Math.PI * 2 * st.reps * 1.5) * hsgWinEnv(lt, st.T);
      st.movers.forEach(function(mv){ hsgSetPose(mv, amt * (st.ov.mag || 6), 0, amt * 2.2, 1); });
      if (st.tick) st.tick.style.opacity = (0.45 + 0.55 * Math.abs(amt)).toFixed(2);
    }
    else if (type === "wave"){
      var wv = Math.sin((lt / st.T) * Math.PI * 2 * st.reps) * hsgWinEnv(lt, st.T);
      st.movers.forEach(function(mv){ hsgSetPose(mv, 0, -Math.abs(wv) * 3, wv * 13, 1); });
      if (st.tick) st.tick.style.opacity = (0.45 + 0.55 * Math.abs(wv)).toFixed(2);
    }
    else if (type === "nod"){
      var nd = hsgBump(lt, st.T, st.reps);
      st.movers.forEach(function(mv){ hsgSetPose(mv, 0, nd * 2.5, nd * 16, 1); });
    }
    else if (type === "press"){
      var pr = hsgBump(lt, st.T, st.reps);
      st.movers.forEach(function(mv){ hsgSetPose(mv, 0, pr * 1.6, 0, 1 - pr * 0.07); });
    }
    else if (type === "tip"){
      var tp = hsgTargetU(lt, st.T, 1);
      st.movers.forEach(function(mv){ hsgSetPose(mv, tp * 3, -tp * 5, -tp * 30, 1); });
    }
    else if (type === "squeeze"){
      var sq = hsgBump(lt, st.T, 2);
      st.movers.forEach(function(mv){
        var inw = (mv.from.x < 150 ? 1 : -1) * 3.2 * sq;
        hsgSetPose(mv, inw, 0, 0, 1 + sq * 0.055);
      });
    }
    else { /* tap */
      var ta = hsgBump(lt, st.T, st.reps);
      st.movers.forEach(function(mv){
        var dx, dy;
        if (st.ov.dir){ dx = st.ov.dir[0]; dy = st.ov.dir[1]; }
        else {
          var tx = st.tapTarget.x - mv.from.x, ty = st.tapTarget.y - mv.from.y;
          var d = Math.hypot(tx, ty) || 1;
          var mag = hsgClamp(d * 0.4, 4, 11);
          dx = tx / d * mag; dy = ty / d * mag;
          hsgSetPose(mv, dx * ta, dy * ta, 0, 1);
          return;
        }
        hsgSetPose(mv, dx * 8 * ta, dy * 8 * ta, 0, 1);
      });
      if (st.tick) st.tick.style.opacity = (0.35 + 0.65 * ta).toFixed(2);
    }
  }
  /* HS-WORLD-SNIPPET: generated by gen-hs-world.cjs from
     sign-language/handstudy4-world.js + hands-world-signs/world-letters.js.
     Do not hand-edit; regenerate. Dropped (no drawn recipe in source): LSE CH */
  var HSW = (function(){
  // Hand study round 3 — WORLD extension (2026-12-21).
  // Adds the world's fingerspelling systems to the HANDS dictionary in
  // the SAME round-3 parametric hand model as handstudy2/3. The model
  // primitives and dictionary POSES below are handstudy3-letters.js
  // verbatim (lines 1-291 + the fingerspelling helpers + TOUCH_SPINES);
  // handstudy3 itself is untouched, so the dictionary glyphs and the
  // ASL chart keep regenerating byte-identically from their own file.
  // What is NEW here: a recipe-driven composer (compose) that poses a
  // hand from a compact recipe — the same recipe language the signs
  // page's ALPHA/NUMS tables use ({f:[index,middle,ring,pinky], th,
  // spread, touch, hook, arrow}) — plus two-hand composition for the
  // two-handed alphabets (BSL family). Per-language letter recipes live
  // in world-letters.js and are transcribed from the researched,
  // source-checked descriptions in world/fingers/*.md — the recipes
  // are the meaning; this file only draws them.
  // Frame: production glyph frame, x -32..32, y -40..26, fingers up.
  // Style: fill #E8A33D, outline #7A4E0E, seams rgba(11,12,14,.38).
  const FILL = '#E8A33D', OUT = '#7A4E0E', SEAM = 'rgba(11,12,14,.38)';
  const D2R = Math.PI / 180;
  
  // direction for angle a (deg, 0 = up, + = clockwise on screen, y down)
  function dir(a) { return [Math.sin(a * D2R), -Math.cos(a * D2R)]; }
  function pt(p, d, s) { return [p[0] + d[0] * s, p[1] + d[1] * s]; }
  
  // Walk a jointed spine: returns array of [x,y] incl. subdivided bend steps.
  function spine(base, angle, lengths, bends) {
    const pts = [base.slice()];
    let p = base.slice(), a = angle;
    for (let s = 0; s < lengths.length; s++) {
      const steps = 6, L = lengths[s];
      for (let i = 1; i <= steps; i++) pts.push(pt(p, dir(a), (L / steps) * i));
      p = pts[pts.length - 1];
      if (s < bends.length) {
        // distribute the bend over the first part of the NEXT segment:
        // emulate by pre-rotating and letting the next walk use new angle,
        // with intermediate points added by re-walking a short arc:
        const b = bends[s], sub = 4;
        // small transition arc of length 1.2 so the joint isn't a kink
        let q = p.slice(), aa = a;
        for (let i = 1; i <= sub; i++) {
          aa = a + (b * i) / sub;
          q = pt(q, dir(aa), 1.2 / sub);
          pts.push(q.slice());
        }
        p = q; a = a + b;
      }
    }
    return pts;
  }
  
  // Build a filled tube path around a spine with per-point half widths.
  function tube(pts, hw, tipRound) {
    const n = pts.length;
    const left = [], right = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const q = pts[Math.min(i + 1, n - 1)], r = pts[Math.max(i - 1, 0)];
      let dx = q[0] - r[0], dy = q[1] - r[1];
      const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
      left.push([p[0] - dy * hw[i], p[1] + dx * hw[i]]);
      right.push([p[0] + dy * hw[i], p[1] - dx * hw[i]]);
    }
    let d = 'M' + left.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
    // rounded tip: arc through a point beyond the tip centre
    const tip = pts[n - 1], prev = pts[n - 2];
    let dx = tip[0] - prev[0], dy = tip[1] - prev[1];
    const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    const beyond = [tip[0] + dx * hw[n - 1] * (tipRound ? 1.05 : 0.3), tip[1] + dy * hw[n - 1] * (tipRound ? 1.05 : 0.3)];
    d += ' Q' + beyond[0].toFixed(1) + ' ' + beyond[1].toFixed(1) + ' ' + right[n - 1][0].toFixed(1) + ' ' + right[n - 1][1].toFixed(1);
    d += ' L' + right.slice(0, -1).reverse().map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
    d += ' Z';
    return d;
  }
  function widths(n, w0, w1) { const a = []; for (let i = 0; i < n; i++) a.push(w0 + (w1 - w0) * (i / (n - 1))); return a; }
  
  function fingerSVG(base, angle, lengths, bends, w, opts) {
    opts = opts || {};
    const pts = spine(base, angle, lengths, bends);
    const hw = widths(pts.length, w / 2, w / 2 * (opts.taper || 0.82));
    let s = '<path d="' + tube(pts, hw, true) + '" fill="' + FILL + '" stroke="' + OUT + '" stroke-width="1.5" stroke-linejoin="round"/>';
    // joint seams: short lines across the finger at each joint
    if (!opts.noSeams) {
      // find spine index nearest to cumulative joint lengths
      let acc = 0; const totalSteps = pts.length;
      const cum = [];
      let run = 0;
      for (let i = 1; i < pts.length; i++) { run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(run); }
      for (let j = 0; j < lengths.length - 1; j++) {
        acc += lengths[j];
        let best = 0, bd = 1e9;
        cum.forEach((c, i) => { if (Math.abs(c - acc) < bd) { bd = Math.abs(c - acc); best = i + 1; } });
        const p = pts[best], q = pts[Math.min(best + 1, pts.length - 1)], r = pts[Math.max(best - 1, 0)];
        let dx = q[0] - r[0], dy = q[1] - r[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
        const h = (w / 2) * 0.8;
        s += '<path d="M' + (p[0] - dy * h).toFixed(1) + ' ' + (p[1] + dx * h).toFixed(1) + ' L' + (p[0] + dy * h).toFixed(1) + ' ' + (p[1] - dx * h).toFixed(1) + '" stroke="' + SEAM + '" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
      }
    }
    return s;
  }
  
  // A curled-finger "bump": short rounded knuckle cap (fully folded finger).
  function bumpSVG(x, y, w, h) {
    return '<path d="M' + (x - w / 2) + ' ' + (y + 3) + ' L' + (x - w / 2) + ' ' + (y - h + w / 2) +
      ' Q' + (x - w / 2) + ' ' + (y - h) + ' ' + x + ' ' + (y - h) +
      ' Q' + (x + w / 2) + ' ' + (y - h) + ' ' + (x + w / 2) + ' ' + (y - h + w / 2) +
      ' L' + (x + w / 2) + ' ' + (y + 3) + ' Z" fill="' + FILL + '" stroke="' + OUT + '" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M' + (x - w / 2 + 1.2) + ' ' + (y - h + 3.4) + ' Q' + x + ' ' + (y - h + 5.6) + ' ' + (x + w / 2 - 1.2) + ' ' + (y - h + 3.4) + '" stroke="' + SEAM + '" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
  }
  
  // A front hook: the distal part of a finger folded down in front of its own
  // proximal (the morph sheet's flex language). Drawn after the proximal.
  function hookTipSVG(base, angle, len, w) {
    // spine: tiny rise, then descend along the finger axis (in front)
    const top = pt(base, dir(angle), 1.2);
    const pts = [base.slice(), top, pt(top, dir(angle + 180), len * 0.45), pt(top, dir(angle + 180), len)];
    const hw = widths(pts.length, w / 2 * 0.86, w / 2 * 0.7);
    return '<path d="' + tube(pts, hw, true) + '" fill="' + FILL + '" stroke="' + OUT + '" stroke-width="1.5" stroke-linejoin="round"/>';
  }
  
  // Thick arc tube (stroke-layered, O2 technique) for the C hand.
  function arcTube(cx, cy, r, a1, a2, w) {
    const p1 = [cx + r * Math.cos(a1 * D2R), cy + r * Math.sin(a1 * D2R)];
    const p2 = [cx + r * Math.cos(a2 * D2R), cy + r * Math.sin(a2 * D2R)];
    const large = Math.abs(a2 - a1) > 180 ? 1 : 0, sweep = a2 > a1 ? 1 : 0;
    const d = 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' ' + sweep + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    return '<path d="' + d + '" fill="none" stroke="' + OUT + '" stroke-width="' + (w + 2.8) + '" stroke-linecap="round"/>' +
           '<path d="' + d + '" fill="none" stroke="' + FILL + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  
  function palmSVG(wL, wR, topY, botY) {
    // pentagon / bread-slice palm block
    const d = 'M' + wL + ' ' + botY +
      ' L' + (wL - 2.5) + ' ' + (topY + 8) +
      ' Q' + (wL - 2.8) + ' ' + topY + ' ' + (wL + 3) + ' ' + (topY - 1.5) +
      ' Q0 ' + (topY - 4.5) + ' ' + (wR - 3) + ' ' + (topY - 1.5) +
      ' Q' + (wR + 2.8) + ' ' + topY + ' ' + (wR + 2) + ' ' + (topY + 8) +
      ' L' + (wR - 1.5) + ' ' + botY +
      ' Q0 ' + (botY + 2.5) + ' ' + wL + ' ' + botY + ' Z';
    return '<path d="' + d + '" fill="' + FILL + '" stroke="' + OUT + '" stroke-width="1.5" stroke-linejoin="round"/>';
  }
  // thenar (thumb mound) seam
  function thenarSVG() {
    return '<path d="M-13.5 2 Q-8 6 -9.5 13" stroke="' + SEAM + '" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
  }
  
  // finger bases / lengths / widths (glyph frame)
  const BASE = { index: [-11, -5], middle: [-3.5, -6.5], ring: [4, -5.5], pinky: [11, -3.5] };
  const LEN = { index: [9.5, 7.5, 5.5], middle: [10.5, 8.5, 6], ring: [10, 8, 5.5], pinky: [8, 6.5, 4.5] };
  const WID = { index: 7, middle: 7.4, ring: 7, pinky: 6 };
  const ORDER = ['index', 'middle', 'ring', 'pinky'];
  function scaled(name, k) { return LEN[name].map(v => v * k); }
  
  const POSES = {};
  
  // ---- palm (open hand; the morph sheet's base pose) ----
  POSES.palm = function () {
    let s = palmSVG(-13.5, 13.5, -4, 20) ;
    const ang = { index: -7, middle: -2, ring: 3, pinky: 8 };
    for (const f of ORDER) s += fingerSVG(BASE[f], ang[f], LEN[f], [2, 3], WID[f]);
    s += fingerSVG([-13.5, 6], -52, [11, 9.5], [-8], 7.6); // thumb, separate unit
    s += thenarSVG();
    return s;
  };
  
  // ---- pinch: fingertips bunched to one point, thumb tip meets them ----
  POSES.pinch = function () {
    let s = palmSVG(-13.5, 13.5, -4, 20);
    const ang = { index: 11, middle: 3, ring: -5, pinky: -12 };
    const bend = { index: [13, 10], middle: [3, 3], ring: [-7, -7], pinky: [-15, -11] };
    for (const f of ORDER) s += fingerSVG(BASE[f], ang[f], scaled(f, 0.84), bend[f], WID[f]);
    // thumb rises diagonally from the palm's left edge to the cluster
    s += fingerSVG([-14, 0], 19, [11.5, 10], [7], 7.6);
    s += thenarSVG();
    return s;
  };
  
  // ---- claw: fingers spread, every joint bent, tips hooked down in front ----
  POSES.claw = function () {
    let s = palmSVG(-13.5, 13.5, -4, 20);
    const ang = { index: -8, middle: -3, ring: 3, pinky: 9 };
    for (const f of ORDER) {
      // proximal segment only, then the folded-down tip in front of it
      s += fingerSVG(BASE[f], ang[f], [LEN[f][0]], [], WID[f], { noSeams: true });
      const top = pt(BASE[f], dir(ang[f]), LEN[f][0]);
      s += hookTipSVG(top, ang[f], (LEN[f][1] + LEN[f][2]) * 0.85, WID[f]);
    }
    // thumb out to the side, also hooked
    s += fingerSVG([-13.5, 5], -50, [10.5], [], 7.6, { noSeams: true });
    const tt = pt([-13.5, 5], dir(-50), 10.5);
    s += hookTipSVG(tt, -50, 7.5, 7.6);
    s += thenarSVG();
    return s;
  };
  
  // ---- fist: four folded knuckle bumps + thumb across the front ----
  POSES.fist = function () {
    let s = palmSVG(-13.5, 13.5, -4, 20);
    const bx = { index: -11, middle: -3.5, ring: 4, pinky: 11 };
    const by = { index: -4, middle: -5.5, ring: -4.5, pinky: -2.5 };
    for (const f of ORDER) s += bumpSVG(bx[f], by[f] + 4, WID[f] + 0.6, 10.5);
    // thumb tapered, crossing low over the folded fingers (knuckles peek above)
    s += fingerSVG([-15, 5], 58, [10.5, 8], [8], 7.6, { noSeams: true, taper: 0.6 });
    s += '<path d="M-6 -1.5 Q-4.5 3 -5.5 7.5" stroke="' + SEAM + '" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
    return s;
  };
  
  // ---- hook (X hand): index up and hooked, others folded, thumb across ----
  POSES.hook = function () {
    let s = palmSVG(-13.5, 13.5, -4, 20);
    // folded middle / ring / pinky bumps
    s += bumpSVG(-3.5, -1.5, 7.8, 10.5);
    s += bumpSVG(4, -0.5, 7.6, 10.5);
    s += bumpSVG(11, 1.5, 6.6, 10);
    // index: proximal up, then a tight in-plane hook at the top
    s += fingerSVG(BASE.index, -3, [9.5, 6.5, 4.5], [-52, -48], WID.index);
    // thumb across the front, lower than in fist
    s += fingerSVG([-15, 7], 62, [10, 7.5], [8], 7.6, { noSeams: true, taper: 0.6 });
    return s;
  };
  
  // ---- fhand (F): index + thumb form a ring, other three fingers up ----
  POSES.fhand = function () {
    let s = palmSVG(-13.5, 13.5, -4, 20);
    s += fingerSVG(BASE.middle, -2, LEN.middle, [2, 3], WID.middle);
    s += fingerSVG(BASE.ring, 3, LEN.ring, [2, 3], WID.ring);
    s += fingerSVG(BASE.pinky, 8, LEN.pinky, [2, 3], WID.pinky);
    // index curls left-down in plane so its tip meets the thumb tip
    s += fingerSVG(BASE.index, -4, scaled('index', 0.95), [-72, -66], WID.index);
    // thumb rises up-left to meet it
    s += fingerSVG([-13.5, 7], -25, [11, 9.5], [-5], 7.6);
    s += thenarSVG();
    return s;
  };
  
  // ---- index: pointing hand — index up, others folded, thumb across ----
  POSES.index = function () {
    let s = palmSVG(-13.5, 13.5, -4, 20);
    s += bumpSVG(-3.5, -1.5, 7.8, 10.5);
    s += bumpSVG(4, -0.5, 7.6, 10.5);
    s += bumpSVG(11, 1.5, 6.6, 10);
    s += fingerSVG(BASE.index, -3, LEN.index, [1, 2], WID.index);
    s += fingerSVG([-15, 6], 60, [10, 8], [9], 7.6, { noSeams: true, taper: 0.6 });
    return s;
  };
  
  // ---- yhand: thumb and pinky out, middle fingers folded ----
  POSES.yhand = function () {
    let s = palmSVG(-13.5, 13.5, -4, 20);
    s += bumpSVG(-11, -0.5, 7.6, 10.5);
    s += bumpSVG(-3.5, -1.5, 7.8, 10.5);
    s += bumpSVG(4, -0.5, 7.6, 10.5);
    s += fingerSVG(BASE.pinky, 10, LEN.pinky, [2, 3], WID.pinky);
    s += fingerSVG([-13.5, 6], -57, [11.5, 10], [-6], 7.6);
    s += thenarSVG();
    return s;
  };
  
  // ---- chand (C hand): four fingers bent in-plane into a C, thumb opposing ----
  // (The concentric-arc version read as a croissant, not a hand — rejected
  // on sight in round 3's first pass. Fingers stay individual tubes rooted
  // on the palm, curling left; the thumb rises on the left and its tip
  // stops short of the fingertips, leaving the C's negative space.)
  POSES.chand = function () {
    let s = palmSVG(-13.5, 13.5, -4, 20);
    const bend = { index: [-58, -55], middle: [-54, -52], ring: [-50, -48], pinky: [-44, -42] };
    const ang = { index: -2, middle: -1, ring: 1, pinky: 3 };
    for (const f of ORDER) s += fingerSVG(BASE[f], ang[f], LEN[f], bend[f], WID[f]);
    // thumb up the left side, shorter and angled in, tip opposing the
    // fingertips with a clear gap (the C opening)
    s += fingerSVG([-14, 5], -21, [9.5, 8], [-4], 7.6);
    s += thenarSVG();
    return s;
  };
  
  // ---- hhand: flat hand seen edge-on — two horizontal fingers + palm edge ----
  POSES.hhand = function () {
    let s = '';
    // curled ring/pinky bumps behind, at the left
    s += bumpSVG(-11, 12, 6.4, 8);
    // two extended fingers as horizontal tubes
    s += fingerSVG([-8, -4], 90, [13, 10, 7], [1, 1], 6.6);
    s += fingerSVG([-8, 3.5], 90, [12.5, 9.5, 6.5], [1, 1], 6.6);
    // palm edge block on the left
    s += '<path d="M-18 -10 L-7 -10 Q-4.5 -10 -4.5 -6 L-4.5 12 Q-4.5 16 -8 16 L-17 16 Q-19.5 16 -19.5 12 L-19.5 -6 Q-19.5 -10 -18 -10 Z" fill="' + FILL + '" stroke="' + OUT + '" stroke-width="1.5" stroke-linejoin="round"/>';
    // thumb: short and tucked under the palm edge (not a free trigger shape)
    s += fingerSVG([-12, 14.5], 62, [6, 4.5], [10], 6.2, { noSeams: true, taper: 0.65 });
    return s;
  };
  
  function glyphSVG(name) {
    return '<svg viewBox="-32 -40 64 66" xmlns="http://www.w3.org/2000/svg">' + POSES[name]() + '</svg>';
  }
  
  const BUMPS = { index: [-11, 0], middle: [-3.5, -1.5], ring: [4, -0.5], pinky: [11, 1.5] };
  function bumps(list) {
    let s = '';
    for (const f of list) s += bumpSVG(BUMPS[f][0], BUMPS[f][1], WID[f] + 0.6, 10.5);
    return s;
  }
  /* thumb lying across the front of the folded fingers / palm */
  function thumbFront(y, ang) {
    return fingerSVG([-15, y], ang || 60, [10.5, 8], [8], 7.6, { noSeams: true, taper: 0.6 });
  }
  const PALM = () => palmSVG(-13.5, 13.5, -4, 20);
  function upFinger(f, ang, bend) {
    return fingerSVG(BASE[f], ang, LEN[f], bend || [2, 3], WID[f]);
  }
  /* A finger (or thumb) along a hand-authored spine — the same tube +
     seam construction fingerSVG uses, for shapes whose tips must
     converge on a point (D's ring, O, the 6-9 thumb touches), where a
     jointed in-plane curl cannot land the tip on target. seamIdx lists
     spine point indices that get a joint seam across the tube. */
  function spineTube(pts, w, seamIdx) {
    const hw = widths(pts.length, w / 2, w / 2 * 0.8);
    let s = '<path d="' + tube(pts, hw, true) + '" fill="' + FILL + '" stroke="' + OUT + '" stroke-width="1.5" stroke-linejoin="round"/>';
    (seamIdx || []).forEach(function (idx) {
      const p = pts[idx], q = pts[Math.min(idx + 1, pts.length - 1)], r = pts[Math.max(idx - 1, 0)];
      let dx = q[0] - r[0], dy = q[1] - r[1];
      const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
      const h = (w / 2) * 0.78;
      s += '<path d="M' + (p[0] - dy * h).toFixed(1) + ' ' + (p[1] + dx * h).toFixed(1) + ' L' + (p[0] + dy * h).toFixed(1) + ' ' + (p[1] - dx * h).toFixed(1) + '" stroke="' + SEAM + '" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
    });
    return s;
  }
  
  const TOUCH_SPINES = {
    index: { finger: [[-11, -5], [-11.5, -11], [-9.5, -14], [-6.8, -10.5], [-6.2, -5.8]], thumb: [[-13, 12], [-10, 4], [-8.2, -0.5], [-6.9, -4.9]] },
    pinky: { finger: [[11, -3.5], [10.5, -9], [7.5, -12], [4.5, -9], [2, -4]], thumb: [[-13, 12], [-8, 5], [-3, 1], [0.5, -2.5]] },
    ring: { finger: [[4, -5.5], [3.5, -11], [1, -14], [-1.5, -10.5], [-2, -5.5]], thumb: [[-13, 11], [-10, 4], [-6, 0], [-3.2, -4.6]] },
    middle: { finger: [[-3.5, -6.5], [-3.5, -12], [-4.5, -15], [-6, -11], [-6.2, -5.5]], thumb: [[-13, 11], [-11, 2], [-8.5, -1.5], [-6.8, -5]] }
  };
  function touchPose(finger) {
    let s = PALM();
    const others = ORDER.filter(f => f !== finger);
    for (const f of others) s += upFinger(f, { index: -8, middle: -2, ring: 3, pinky: 9 }[f], [1, 2]);
    const sp = TOUCH_SPINES[finger];
    s += spineTube(sp.thumb, 7.4, [1]);
    s += spineTube(sp.finger, WID[finger], [2]);
    return s;
  }
  
  /* ================================================================
     RECIPE COMPOSER (world extension, 2026-12-21)
     Poses a hand from a compact recipe — the same recipe language as
     the signs page's ALPHA/NUMS tables:
       f: [index, middle, ring, pinky] states —
          0 folded (bump), 1 bent (curled in plane), 2 up,
          3 hook (up, tip folded down in front)
       th: thumb — 'up' (rests up along the fist side), 'out'
          (extended away from the palm), 'front' (across the front,
          mid height), 'frontlow' (across low), 'frontmid' (across,
          tip near the middle), 'tuck' (folded into the palm),
          'fold' (held against the palm side), 'down', 'touch'
          (tip meets the fingertip named by `touch`), 'none'
       touch: finger name whose tip meets the thumb tip
       spread: 1 = up fingers fan out, 0 = held together
       fb: optional per-finger bend override {index:[-50,-45], ...}
     The recipe is the meaning (transcribed from the source-checked
     descriptions in world/fingers/*.md); the composer only draws it.
     Letters whose shape needs authored spines (crossed fingers,
     fingertip clusters) override compose() with a bespoke pose
     function in world-letters.js.
     ================================================================ */
  const UP_A_SPREAD = { index: -9, middle: -3, ring: 3, pinky: 10 };
  const UP_A_TOGETHER = { index: -3, middle: -1, ring: 1, pinky: 4 };
  
  function thumbBack(th) {
    switch (th) {
      case 'up': return fingerSVG([-12.5, 14], -12, [11.5, 9.5], [-4], 7.6);
      case 'out': return fingerSVG([-13, 6], -55, [11, 8.5], [-3], 7.6);
      case 'down': return fingerSVG([-12.5, 15], 168, [10, 8], [4], 7.4);
      case 'fold': return fingerSVG([-13.8, 12], 10, [7.5, 5.5], [22], 7.2, { noSeams: true, taper: 0.7 });
      case 'tuck': return fingerSVG([-14.5, 11], 74, [9.5, 6.5], [12], 7.2, { noSeams: true, taper: 0.6 });
      default: return '';
    }
  }
  function thumbFrontVariant(th) {
    switch (th) {
      case 'front': return thumbFront(10, 62);
      case 'frontlow': return thumbFront(13.5, 70);
      case 'frontmid': return thumbFront(3, 56);
      default: return '';
    }
  }
  function fingerByState(f, state, ang, fb) {
    if (state === 0) return bumpSVG(BUMPS[f][0], BUMPS[f][1], WID[f] + 0.6, 10.5);
    if (state === 1) return fingerSVG(BASE[f], ang, LEN[f], (fb && fb[f]) || [-52, -46], WID[f]);
    if (state === 3) return fingerSVG(BASE[f], ang, scaled(f, 0.66), [6, 92], WID[f]);
    return upFinger(f, ang, (fb && fb[f]) || [2, 3]);
  }
  
  function compose(r) {
    // full-quality path: a fingertip-to-thumb touch with the other
    // fingers up reuses the authored touch construction (ASL 6-8).
    if (r.th === 'touch' && r.touch && TOUCH_SPINES[r.touch] &&
        ORDER.every(f => f === r.touch || r.f[ORDER.indexOf(f)] === 2)) {
      return touchPose(r.touch);
    }
    let s = PALM();
    s += thumbBack(r.th);
    const angs = r.spread ? UP_A_SPREAD : UP_A_TOGETHER;
    const touchPt = [-4.5, -3.5];
    ORDER.forEach((f, i) => {
      if (r.th === 'touch' && r.touch === f) {
        // finger curving in and down so its tip lands on the thumb tip
        const b = BASE[f];
        s += spineTube([b, [b[0] + (touchPt[0] - b[0]) * 0.25, b[1] - 8], [b[0] + (touchPt[0] - b[0]) * 0.7, touchPt[1] + 4.5], touchPt], WID[f], [1]);
      } else {
        s += fingerByState(f, r.f[i], angs[f], r.fb);
      }
    });
    if (r.th === 'touch') {
      s += spineTube([[-13, 12], [-9.5, 5], [-6.5, 0.5], touchPt], 7.4, [1]);
    } else {
      s += thumbFrontVariant(r.th);
    }
    s += thenarSVG();
    return s;
  }
  
  /* Two-handed glyph (BSL family): the passive hand is the same model
     mirrored; the active hand is drawn in front, offset per letter so
     the contact described in the recipe text reads on the page.
     spec: {left: recipe|'palm'|'fist'|<poseName>, right: recipe,
            l:[dx,dy,rot], r:[dx,dy,rot], ls, rs}                    */
  function handInner(spec) {
    if (typeof spec === 'string') return POSES[spec] ? POSES[spec]() : '';
    return compose(spec);
  }
  function composeTwo(spec) {
    const l = spec.l || [-27, 10, 0], r = spec.r || [13, -4, 0];
    const ls = spec.ls || 1, rs = spec.rs || 1.02;
    let s = '<g transform="translate(' + l[0] + ' ' + l[1] + ') rotate(' + (l[2] || 0) + ') scale(' + (-ls) + ' ' + ls + ')">' + handInner(spec.left) + '</g>';
    s += '<g transform="translate(' + r[0] + ' ' + r[1] + ') rotate(' + (r[2] || 0) + ') scale(' + rs + ')">' + handInner(spec.right) + '</g>';
    return s;
  }
  
  const WORLD_VB_ONE = '-43 -43 82 82';
  const WORLD_VB_TWO = '-76 -54 152 110';
  function worldInner(entry) {
    if (!entry) return '';
    let inner = entry.two ? composeTwo(entry.two) : (entry.pose ? entry.pose() : compose(entry.r));
    if (entry.rot) inner = '<g transform="rotate(' + entry.rot + ' 0 -7)">' + inner + '</g>';
    if (entry.arrow) inner += '<path d="' + entry.arrow + '" fill="none" stroke="#E8A33D" stroke-width="2" stroke-linecap="round" stroke-dasharray="0.5 5"/>';
    return inner;
  }
  function worldVB(entry) { return entry && entry.two ? WORLD_VB_TWO : WORLD_VB_ONE; }
  function worldSVG(entry) {
    return '<svg viewBox="' + worldVB(entry) + '" xmlns="http://www.w3.org/2000/svg">' + worldInner(entry) + '</svg>';
  }
  
  return { worldSVG: worldSVG, worldInner: worldInner, worldVB: worldVB, POSES: POSES };
  })();
  var HSL_DATA = {"BSL":[{"k":"A","e":{"two":{"left":"palm","right":{"f":[2,0,0,0],"th":"tuck"},"l":[-26,14,0],"r":[13,1,-90]}}},{"k":"B","e":{"two":{"left":{"f":[1,0,0,0],"th":"touch","touch":"index"},"right":{"f":[1,0,0,0],"th":"touch","touch":"index"},"l":[-19,2,0],"r":[19,2,0],"ls":1.12,"rs":1.12}}},{"k":"C","e":{"pose":{"__poseName":"chand"}}},{"k":"D","e":{"two":{"left":{"f":[2,0,0,0],"th":"out"},"right":"chand","l":[-26,12,0],"r":[4,-12,-68]}}},{"k":"E","e":{"two":{"left":"palm","right":{"f":[2,0,0,0],"th":"tuck"},"l":[-26,14,0],"r":[5,-17,-90]}}},{"k":"F","e":{"two":{"left":{"f":[2,2,0,0],"th":"tuck"},"right":{"f":[2,2,0,0],"th":"tuck"},"l":[-26,12,0],"r":[2,-8,18]}}},{"k":"G","e":{"two":{"left":"fist","right":"fist","l":[-18,15,0],"r":[-13,-15,0]}}},{"k":"H","e":{"two":{"left":"palm","right":"palm","l":[-26,14,0],"r":[4,2,90]},"arrow":"M18 -18 q26 6 34 22"}},{"k":"I","e":{"two":{"left":"palm","right":{"f":[2,0,0,0],"th":"tuck"},"l":[-26,14,0],"r":[-2,-21,-90]}}},{"k":"J","e":{"two":{"left":"palm","right":{"f":[2,0,0,0],"th":"tuck"},"l":[-26,14,0],"r":[-2,-21,-90]},"arrow":"M-24 -16 q-4 22 8 30 q8 6 18 2"}},{"k":"K","e":{"two":{"left":{"f":[2,0,0,0],"th":"out"},"right":{"f":[3,0,0,0],"th":"frontmid"},"l":[-26,12,0],"r":[4,-6,-30]}}},{"k":"L","e":{"two":{"left":"palm","right":{"f":[2,0,0,0],"th":"tuck"},"l":[-26,14,0],"r":[16,6,-90]}}},{"k":"M","e":{"two":{"left":"palm","right":{"f":[2,2,2,0],"th":"tuck"},"l":[-26,14,0],"r":[-4,0,180]}}},{"k":"N","e":{"two":{"left":"palm","right":{"f":[2,2,0,0],"th":"tuck"},"l":[-26,14,0],"r":[-4,0,180]}}},{"k":"O","e":{"two":{"left":"palm","right":{"f":[2,0,0,0],"th":"tuck"},"l":[-26,14,0],"r":[-11,-19,-90]}}},{"k":"P","e":{"two":{"left":{"f":[2,0,0,0],"th":"out"},"right":{"f":[1,0,0,0],"th":"touch","touch":"index"},"l":[-26,12,0],"r":[-1,-13,-30]}}},{"k":"Q","e":{"two":{"left":{"f":[1,0,0,0],"th":"touch","touch":"index"},"right":{"f":[2,0,0,0],"th":"tuck"},"l":[-24,8,0],"r":[16,-2,-70]}}},{"k":"R","e":{"two":{"left":"palm","right":{"f":[3,0,0,0],"th":"tuck"},"l":[-26,14,0],"r":[12,10,140]}}},{"k":"S","e":{"two":{"left":{"f":[0,0,0,3],"th":"fold"},"right":{"f":[0,0,0,3],"th":"fold"},"l":[-17,4,52],"r":[17,4,-52]}}},{"k":"T","e":{"two":{"left":"palm","right":{"f":[2,0,0,0],"th":"tuck"},"l":[-26,14,0],"r":[14,-14,180]}}},{"k":"U","e":{"two":{"left":"palm","right":{"f":[2,0,0,0],"th":"tuck"},"l":[-26,14,0],"r":[-18,-12,-90]}}},{"k":"V","e":{"two":{"left":"palm","right":{"f":[2,2,0,0],"th":"tuck","spread":1},"l":[-26,14,0],"r":[-4,0,180]}}},{"k":"W","e":{"two":{"left":"palm","right":"palm","l":[-19,8,0],"r":[21,8,0]}}},{"k":"X","e":{"two":{"left":{"f":[2,0,0,0],"th":"out"},"right":{"f":[2,0,0,0],"th":"out"},"l":[-20,10,-22],"r":[20,10,22]}}},{"k":"Y","e":{"two":{"left":{"f":[2,0,0,0],"th":"out"},"right":{"f":[2,0,0,0],"th":"tuck"},"l":[-26,12,0],"r":[2,2,-80]}}},{"k":"Z","e":{"two":{"left":"palm","right":"palm","l":[-26,14,0],"r":[8,10,90]}}}],"DGS":[{"k":"A","e":{"r":{"f":[0,0,0,0],"th":"up"}}},{"k":"B","e":{"r":{"f":[2,2,2,2],"th":"frontlow","spread":0}}},{"k":"C","e":{"r":{"f":[1,1,1,1],"th":"frontmid","fb":{"index":[-30,-24],"middle":[-30,-24],"ring":[-30,-24],"pinky":[-30,-24]}}}},{"k":"D","e":{"r":{"f":[2,1,1,1],"th":"touch","touch":"middle"}}},{"k":"E","e":{"r":{"f":[1,1,1,1],"th":"frontmid","fb":{"index":[-85,-72],"middle":[-85,-72],"ring":[-85,-72],"pinky":[-85,-72]}}}},{"k":"F","e":{"r":{"f":[2,2,2,2],"th":"touch","touch":"index","spread":1}}},{"k":"G","e":{"r":{"f":[2,0,0,0],"th":"fold"},"rot":-90}},{"k":"H","e":{"r":{"f":[2,2,0,0],"th":"fold","spread":0},"rot":-90}},{"k":"I","e":{"r":{"f":[0,0,0,2],"th":"front"}}},{"k":"J","e":{"r":{"f":[0,0,0,2],"th":"front"},"arrow":"M 22 -4 q 10 6 4 14"}},{"k":"K","e":{"r":{"f":[2,2,0,0],"th":"frontmid","spread":1}}},{"k":"L","e":{"r":{"f":[2,0,0,0],"th":"out"}}},{"k":"M","e":{"r":{"f":[2,2,2,0],"th":"tuck","spread":0},"rot":180}},{"k":"N","e":{"r":{"f":[2,2,0,0],"th":"tuck","spread":0},"rot":180}},{"k":"O","e":{"r":{"f":[1,1,1,1],"th":"touch","touch":"middle"}}},{"k":"P","e":{"r":{"f":[2,1,0,0],"th":"touch","touch":"middle","fb":{"middle":[-95,-80]}}}},{"k":"Q","e":{"r":{"f":[2,0,0,0],"th":"up"},"rot":180}},{"k":"R","e":{"r":{"f":[2,2,0,0],"th":"fold","spread":0}}},{"k":"S","e":{"r":{"f":[0,0,0,0],"th":"front"}}},{"k":"T","e":{"r":{"f":[2,0,0,0],"th":"out"},"rot":-90}},{"k":"U","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0}}},{"k":"V","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":1}}},{"k":"W","e":{"r":{"f":[2,2,2,0],"th":"frontlow","spread":1}}},{"k":"X","e":{"r":{"f":[3,0,0,0],"th":"fold"},"rot":-90}},{"k":"Y","e":{"r":{"f":[0,0,0,2],"th":"out"}}},{"k":"Z","e":{"r":{"f":[2,0,0,0],"th":"fold"},"arrow":"M -2 -34 L 16 -34 L -2 -16 L 16 -16"}},{"k":"Ä","e":{"r":{"f":[0,0,0,0],"th":"up"},"arrow":"M 0 26 L 0 36"}},{"k":"Ö","e":{"r":{"f":[1,1,1,1],"th":"touch","touch":"middle"},"arrow":"M 0 26 L 0 36"}},{"k":"Ü","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0},"arrow":"M 0 26 L 0 36"}},{"k":"ß","e":{"r":{"f":[0,0,0,0],"th":"front"},"arrow":"M 0 26 L 0 36"}},{"k":"SCH","e":{"r":{"f":[2,2,2,2],"th":"out","spread":1}}}],"LSF":[{"k":"A","e":{"r":{"f":[0,0,0,0],"th":"up"}}},{"k":"B","e":{"r":{"f":[2,2,2,2],"th":"frontlow","spread":0}}},{"k":"C","e":{"r":{"f":[1,1,1,1],"th":"frontmid","fb":{"index":[-30,-24],"middle":[-30,-24],"ring":[-30,-24],"pinky":[-30,-24]}}}},{"k":"D","e":{"r":{"f":[2,1,1,1],"th":"touch","touch":"middle"}}},{"k":"E","e":{"r":{"f":[3,3,3,3],"th":"tuck"}}},{"k":"F","e":{"r":{"f":[2,2,2,2],"th":"touch","touch":"index","spread":1}}},{"k":"G","e":{"r":{"f":[2,0,0,0],"th":"frontlow"}}},{"k":"H","e":{"r":{"f":[2,0,0,2],"th":"front"}}},{"k":"I","e":{"r":{"f":[0,0,0,2],"th":"front"}}},{"k":"J","e":{"r":{"f":[0,0,0,2],"th":"out"},"arrow":"M 24 -2 q 9 3 7 10"}},{"k":"K","e":{"r":{"f":[2,2,0,0],"th":"frontmid","spread":0}}},{"k":"L","e":{"r":{"f":[2,0,0,0],"th":"out"}}},{"k":"M","e":{"r":{"f":[1,1,1,0],"th":"frontmid","fb":{"index":[-95,-80],"middle":[-95,-80],"ring":[-95,-80]}}}},{"k":"N","e":{"r":{"f":[1,1,0,0],"th":"frontmid","fb":{"index":[-95,-80],"middle":[-95,-80]}}}},{"k":"O","e":{"r":{"f":[1,1,1,1],"th":"touch","touch":"middle"}}},{"k":"P","e":{"r":{"f":[2,2,0,0],"th":"frontmid","spread":0},"rot":180}},{"k":"Q","e":{"r":{"f":[2,0,0,0],"th":"up"},"rot":180}},{"k":"R","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0}}},{"k":"S","e":{"r":{"f":[0,0,0,0],"th":"front"}}},{"k":"T","e":{"r":{"f":[2,2,2,2],"th":"touch","touch":"index","spread":0}}},{"k":"U","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0}}},{"k":"V","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":1}}},{"k":"W","e":{"r":{"f":[2,2,2,0],"th":"front","spread":1}}},{"k":"X","e":{"r":{"f":[3,3,0,0],"th":"frontlow"}}},{"k":"Y","e":{"r":{"f":[0,0,0,2],"th":"out"}}},{"k":"Z","e":{"r":{"f":[2,0,0,0],"th":"frontlow"},"arrow":"M -2 -34 L 16 -34 L -2 -16 L 16 -16"}}],"LSE":[{"k":"A","e":{"r":{"f":[0,0,0,0],"th":"up"}}},{"k":"B","e":{"r":{"f":[2,2,2,2],"th":"frontlow","spread":0}}},{"k":"C","e":{"r":{"f":[1,1,1,1],"th":"frontmid","fb":{"index":[-30,-24],"middle":[-30,-24],"ring":[-30,-24],"pinky":[-30,-24]}}}},{"k":"D","e":{"r":{"f":[2,0,0,0],"th":"frontlow"}}},{"k":"E","e":{"r":{"f":[3,3,3,3],"th":"out"}}},{"k":"F","e":{"r":{"f":[2,2,2,2],"th":"touch","touch":"index","spread":0}}},{"k":"G","e":{"r":{"f":[2,0,0,0],"th":"frontlow"},"arrow":"M -20 -8 L -8 -8 M 8 -8 L 20 -8"}},{"k":"H","e":{"r":{"f":[2,2,0,0],"th":"out","spread":0},"rot":90}},{"k":"I","e":{"r":{"f":[0,0,0,2],"th":"front"}}},{"k":"J","e":{"r":{"f":[0,0,0,2],"th":"front"},"arrow":"M 22 -4 q 10 4 6 12 q -3 7 -10 6"}},{"k":"K","e":{"r":{"f":[2,2,0,0],"th":"touch","touch":"middle"}}},{"k":"L","e":{"r":{"f":[2,0,0,0],"th":"out"}}},{"k":"LL","e":{"r":{"f":[2,0,0,0],"th":"out"},"arrow":"M -22 -6 L -10 -6 M 10 -6 L 22 -6"}},{"k":"M","e":{"r":{"f":[1,1,1,0],"th":"frontmid","fb":{"index":[-95,-80],"middle":[-95,-80],"ring":[-95,-80]}}}},{"k":"N","e":{"r":{"f":[1,1,0,0],"th":"frontmid","fb":{"index":[-95,-80],"middle":[-95,-80]}}}},{"k":"Ñ","e":{"r":{"f":[1,1,0,0],"th":"frontmid","fb":{"index":[-95,-80],"middle":[-95,-80]}},"arrow":"M -22 -6 L -10 -6 M 10 -6 L 22 -6"}},{"k":"O","e":{"r":{"f":[2,2,2,2],"th":"touch","touch":"index","spread":1}}},{"k":"P","e":{"r":{"f":[2,2,0,0],"th":"frontmid","spread":0},"rot":180}},{"k":"Q","e":{"r":{"f":[2,0,0,0],"th":"frontlow"},"rot":180}},{"k":"R","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0}}},{"k":"RR","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0},"arrow":"M -22 -6 L -10 -6 M 10 -6 L 22 -6"}},{"k":"S","e":{"r":{"f":[0,0,0,0],"th":"touch","touch":"index"}}},{"k":"T","e":{"r":{"f":[2,2,2,2],"th":"touch","touch":"index","spread":0}}},{"k":"U","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0}}},{"k":"V","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":1}}},{"k":"W","e":{"r":{"f":[2,2,2,0],"th":"front","spread":1}}},{"k":"X","e":{"r":{"f":[1,0,0,0],"th":"frontmid","fb":{"index":[-35,-28]}},"arrow":"M 4 -30 L 4 -14"}},{"k":"Y","e":{"r":{"f":[0,0,0,2],"th":"out"}}},{"k":"Z","e":{"r":{"f":[2,0,0,0],"th":"frontlow"},"arrow":"M -2 -34 L 16 -34 L -2 -16 L 16 -16"}}],"Libras":[{"k":"A","e":{"r":{"f":[0,0,0,0],"th":"up"}}},{"k":"B","e":{"r":{"f":[2,2,2,2],"th":"frontlow","spread":0}}},{"k":"C","e":{"r":{"f":[1,1,1,1],"th":"frontmid","fb":{"index":[-30,-24],"middle":[-30,-24],"ring":[-30,-24],"pinky":[-30,-24]}}}},{"k":"Ç","e":{"r":{"f":[1,1,1,1],"th":"frontmid","fb":{"index":[-30,-24],"middle":[-30,-24],"ring":[-30,-24],"pinky":[-30,-24]}},"arrow":"M -18 20 q 6 -6 12 0 q 6 6 12 0"}},{"k":"D","e":{"r":{"f":[2,0,0,0],"th":"touch","touch":"middle"}}},{"k":"E","e":{"r":{"f":[1,1,1,1],"th":"frontlow","fb":{"index":[-80,-68],"middle":[-80,-68],"ring":[-80,-68],"pinky":[-80,-68]}}}},{"k":"F","e":{"r":{"f":[2,2,2,2],"th":"touch","touch":"index","spread":1}}},{"k":"G","e":{"r":{"f":[2,0,0,0],"th":"up"}}},{"k":"H","e":{"r":{"f":[2,2,0,0],"th":"frontmid","spread":0},"arrow":"M -22 -26 q 10 -8 20 0"}},{"k":"I","e":{"r":{"f":[0,0,0,2],"th":"front"}}},{"k":"J","e":{"r":{"f":[0,0,0,2],"th":"front"},"arrow":"M 22 -4 q 10 4 6 12 q -3 7 -10 6"}},{"k":"K","e":{"r":{"f":[2,2,0,0],"th":"frontmid","spread":0},"rot":180}},{"k":"L","e":{"r":{"f":[2,0,0,0],"th":"out"}}},{"k":"M","e":{"r":{"f":[1,1,1,0],"th":"frontmid","fb":{"index":[-95,-80],"middle":[-95,-80],"ring":[-95,-80]}}}},{"k":"N","e":{"r":{"f":[1,1,0,0],"th":"frontmid","fb":{"index":[-95,-80],"middle":[-95,-80]}}}},{"k":"O","e":{"r":{"f":[1,1,1,1],"th":"touch","touch":"middle"}}},{"k":"P","e":{"r":{"f":[2,2,0,0],"th":"frontmid","spread":0},"rot":180}},{"k":"Q","e":{"r":{"f":[2,0,0,0],"th":"up"},"rot":180}},{"k":"R","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0}}},{"k":"S","e":{"r":{"f":[0,0,0,0],"th":"front"}}},{"k":"T","e":{"r":{"f":[2,2,2,2],"th":"frontmid","spread":1}}},{"k":"U","e":{"r":{"f":[2,2,0,0],"th":"front","spread":0}}},{"k":"V","e":{"r":{"f":[2,2,0,0],"th":"front","spread":1}}},{"k":"W","e":{"r":{"f":[2,2,2,0],"th":"front","spread":1}}},{"k":"X","e":{"r":{"f":[3,0,0,0],"th":"frontlow"},"arrow":"M -24 2 q 8 6 16 2"}},{"k":"Y","e":{"r":{"f":[0,0,0,2],"th":"out"}}},{"k":"Z","e":{"r":{"f":[2,0,0,0],"th":"frontlow"},"arrow":"M -2 -34 L 16 -34 L -2 -16 L 16 -16"}}],"JSL":[{"k":"あ","e":{"r":{"f":[0,0,0,0],"th":"out"}}},{"k":"い","e":{"r":{"f":[0,0,0,2],"th":"front"}}},{"k":"う","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0}}},{"k":"え","e":{"r":{"f":[1,1,1,1],"th":"frontmid","fb":{"index":[-40,-35],"middle":[-40,-35],"ring":[-40,-35],"pinky":[-40,-35]}}}},{"k":"お","e":{"r":{"f":[1,1,1,1],"th":"touch","touch":"middle"}}},{"k":"か","e":{"r":{"f":[2,2,0,0],"th":"frontmid","spread":0}}},{"k":"き","e":{"r":{"f":[2,1,1,2],"th":"frontmid","fb":{"middle":[-25,-20],"ring":[-25,-20]}}}},{"k":"く","e":{"r":{"f":[2,2,2,2],"th":"out","spread":1},"rot":-90}},{"k":"け","e":{"r":{"f":[2,2,2,2],"th":"tuck","spread":0}}},{"k":"こ","e":{"r":{"f":[1,1,1,1],"th":"frontmid","fb":{"index":[-55,-30],"middle":[-55,-30],"ring":[-55,-30],"pinky":[-55,-30]}}}},{"k":"さ","e":{"r":{"f":[0,0,0,0],"th":"front"}}},{"k":"し","e":{"r":{"f":[2,2,0,0],"th":"out","spread":0},"rot":-90}},{"k":"す","e":{"r":{"f":[2,2,0,0],"th":"out","spread":0},"rot":180}},{"k":"せ","e":{"r":{"f":[0,2,0,0],"th":"front"}}},{"k":"そ","e":{"r":{"f":[2,0,0,0],"th":"fold"},"rot":120}},{"k":"た","e":{"r":{"f":[0,0,0,0],"th":"up"}}},{"k":"ち","e":{"r":{"f":[1,1,1,2],"th":"touch","touch":"index","fb":{"index":[-60,-50],"middle":[-60,-50],"ring":[-60,-50]}}}},{"k":"つ","e":{"r":{"f":[1,1,2,2],"th":"touch","touch":"index","fb":{"index":[-60,-50],"middle":[-60,-50]}}}},{"k":"て","e":{"r":{"f":[2,2,2,2],"th":"out","spread":1}}},{"k":"と","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0}}},{"k":"な","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0},"rot":180}},{"k":"に","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0},"rot":-90}},{"k":"ぬ","e":{"r":{"f":[3,0,0,0],"th":"frontlow"}}},{"k":"ね","e":{"r":{"f":[2,2,2,2],"th":"out","spread":1},"rot":180}},{"k":"の","e":{"r":{"f":[0,0,0,2],"th":"front"},"arrow":"M 20 -6 q 12 8 4 18 q -6 8 -16 4"}},{"k":"は","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0},"rot":90}},{"k":"ひ","e":{"r":{"f":[2,0,0,0],"th":"frontlow"}}},{"k":"ふ","e":{"r":{"f":[2,0,0,0],"th":"out"},"rot":180}},{"k":"へ","e":{"r":{"f":[0,0,0,2],"th":"out"},"rot":180}},{"k":"ほ","e":{"r":{"f":[1,1,1,1],"th":"frontmid","fb":{"index":[-55,-30],"middle":[-55,-30],"ring":[-55,-30],"pinky":[-55,-30]}}}},{"k":"ま","e":{"r":{"f":[2,2,2,0],"th":"touch","touch":"pinky"},"rot":180}},{"k":"み","e":{"r":{"f":[2,2,2,0],"th":"touch","touch":"pinky"},"rot":-90}},{"k":"む","e":{"r":{"f":[2,0,0,0],"th":"up"},"rot":-90}},{"k":"め","e":{"r":{"f":[1,1,1,1],"th":"touch","touch":"index","fb":{"middle":[-45,-40],"ring":[-45,-40],"pinky":[-45,-40]}}}},{"k":"も","e":{"r":{"f":[2,0,0,0],"th":"out"},"arrow":"M -26 -20 q 6 6 12 4 M 14 -22 q 6 4 4 10"}},{"k":"や","e":{"r":{"f":[0,0,0,2],"th":"out"}}},{"k":"ゆ","e":{"r":{"f":[2,2,2,0],"th":"touch","touch":"pinky"}}},{"k":"よ","e":{"r":{"f":[2,2,2,2],"th":"tuck","spread":0},"rot":-90}},{"k":"ら","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0}}},{"k":"り","e":{"r":{"f":[2,2,0,0],"th":"frontlow","spread":0},"arrow":"M 20 -8 q 12 6 8 16"}},{"k":"る","e":{"r":{"f":[2,2,0,0],"th":"out","spread":0}}},{"k":"れ","e":{"r":{"f":[2,0,0,0],"th":"out"}}},{"k":"ろ","e":{"r":{"f":[3,3,0,0],"th":"frontlow"}}},{"k":"わ","e":{"r":{"f":[2,2,2,0],"th":"touch","touch":"pinky"}}},{"k":"を","e":{"r":{"f":[1,1,1,1],"th":"touch","touch":"middle"},"arrow":"M -24 24 q 8 6 16 2"}},{"k":"ん","e":{"r":{"f":[2,0,0,0],"th":"frontlow"},"arrow":"M -2 -32 L 2 -12 L 18 -18"}}]};
  /* rehydrate the {__poseName} markers cloneRecipe left behind */
  Object.keys(HSL_DATA).forEach(function(sl){
    HSL_DATA[sl].forEach(function(en){
      (function walk(o){
        if (!o || typeof o !== "object") return;
        Object.keys(o).forEach(function(k){
          var v = o[k];
          if (v && typeof v === "object" && v.__poseName && Object.keys(v).length === 1) o[k] = HSW.POSES[v.__poseName];
          else walk(v);
        });
      })(en.e);
    });
  });
  /* ---------- HANDS: the sign language follows the reader ----------
     (2026-12-21, Ryuichi order: 「位置情報などで設定している言語や国で
     ここで見せる手話の種類も変えて」) The card's sign language derives
     from the portal's own language setting (localStorage "studio-lang"
     — the value the LANG pill sets by hand or the geo pass derives),
     plus, for English, the geo country (localStorage "studio-geo".cc):
       ja -> JSL (ゆびもじ + the JSL ARIGATOU word sign)
       en -> ASL (the dictionary pool, unchanged) — GB -> BSL
       de -> DGS · fr -> LSF (+ MERCI) · es -> LSE · pt -> Libras
     ko / zh / zht / it have no drawn finger alphabet in the WORLD data
     (the KSL / CSL / LIS plates are still outstanding — see
     ~/workspace/hands-world-signs/RECORD.md), so they fall back to JSL
     rather than inventing shapes. The word strip always names the
     sign language actually on stage (.hs-sltag), so a fallback is
     visible on the card, never silent. World letters are drawn by
     HSW (handstudy4-world, ported above) from the canonical recipes
     in HSL_DATA — regenerate with gen-hs-world.cjs, never hand-edit. */
  var HSL_GUEST = {
    "JSL": [{ en: "ARIGATOU (JSL)", label: "ありがとう" }],
    "BSL": [{ en: "THANK YOU (BSL)", label: "THANK YOU" }],
    "LSF": [{ en: "MERCI (LSF)", label: "MERCI" }]
  };
  var HSL = { sl: "ASL", ui: null, fb: false };
  var hsSlTagEl = document.getElementById("hsSlTag");
  function hsGeoCc(){
    try {
      var g = JSON.parse(localStorage.getItem("studio-geo") || "null");
      if (g && g.cc) return String(g.cc).toUpperCase();
    } catch(e) {}
    return null;
  }
  function hsSlFor(ui, cc){
    switch (ui) {
      case "ja": return { sl: "JSL", fb: false };
      case "en": return { sl: (cc === "GB" ? "BSL" : "ASL"), fb: false };
      case "de": return { sl: "DGS", fb: false };
      case "fr": return { sl: "LSF", fb: false };
      case "es": return { sl: "LSE", fb: false };
      case "pt": return { sl: "Libras", fb: false };
      default:   return { sl: "JSL", fb: true };
    }
  }
  function hsApplySl(ui){
    var want = hsSlFor(ui, hsGeoCc());
    var changed = (want.sl !== HSL.sl) || (want.fb !== HSL.fb);
    HSL = { sl: want.sl, ui: ui, fb: want.fb };
    /* the strip tag is per-item since the 2026-12-25 rotation:
       each player item names its own sign language as it lands */
    dbg.hands.sl = HSL.sl;
    dbg.hands.slUi = ui;
    dbg.hands.slFb = HSL.fb ? 1 : 0;
    if (changed && !reduced) hShowItem(hDrawItem());
    return changed;
  }
  function hShowWorldLetter(it){
    hMode = "wletter";
    hSignState = null;
    if (hsSlTagEl) hsSlTagEl.textContent = it.tag || it.sl;
    var svg = HSW.worldSVG(it.entry.e).replace("<svg ",
      '<svg class="hs-stage-svg" role="img" aria-label="' + it.sl + ' fingerspelling: ' + it.entry.k + '" ');
    /* the strip is set inside the fade callback, in the same task as
       the stage swap: hsSetWord's own 150ms timer can drift against
       the fade's 175ms under load, which would leave the strip naming
       the previous letter while the new hand is already on stage */
    hsFadeSwap(function(){
      hStage.innerHTML = svg;
      if (hsWordEl){
        clearTimeout(hsWordTimer);
        hsWordEl.classList.remove("swap");
        hsWordEl.textContent = it.word || it.entry.k;
        hsFitWord();
      }
    });
    dbg.hands.mode = "wletter";
    dbg.hands.sign = "";
    dbg.hands.letter = it.entry.k;
  }

  /* ---------- HANDS rotation data (generated) ----------
     Generated by gen-hs-rotation.cjs from the canonical HANDS
     data (github-sync-hands/signs: SIGNS + PHRASES + WORLD_LANGS;
     hands-world-signs/world-letters.js for alphabet availability).
     Do not hand-edit — regenerate. HS_PHRASES: the 10 travel
     phrases with 10-language glosses. HS_TRAVEL: the dictionary's
     world signs that are travel phrases ({i: HSIGNS index, sl,
     ph: HS_PHRASES index}). HS_SPOT: world sign-language profiles
     drawable from real data only ({code, name{}, country{},
     signs: [HSIGNS indices], alpha}) — profiles with no drawn
     signs or alphabet in the data are not in the rotation. */
  var HS_PHRASES = [{"en":"Hello","ja":"こんにちは","fr":"Bonjour","de":"Hallo","es":"Hola","pt":"Olá","it":"Ciao","ko":"안녕하세요","zh":"你好","zht":"你好"},{"en":"Thank you","ja":"ありがとうございます","fr":"Merci","de":"Danke","es":"Gracias","pt":"Obrigado / Obrigada","it":"Grazie","ko":"감사합니다","zh":"谢谢","zht":"謝謝"},{"en":"Please","ja":"お願いします","fr":"S'il vous plaît","de":"Bitte","es":"Por favor","pt":"Por favor","it":"Per favore","ko":"부탁합니다","zh":"请","zht":"請"},{"en":"Sorry","ja":"すみません","fr":"Pardon","de":"Entschuldigung","es":"Perdón","pt":"Desculpe","it":"Scusi","ko":"죄송합니다","zh":"对不起","zht":"對不起"},{"en":"Help!","ja":"助けてください","fr":"À l'aide !","de":"Hilfe!","es":"¡Ayuda!","pt":"Socorro!","it":"Aiuto!","ko":"도와주세요","zh":"帮帮我","zht":"幫幫我"},{"en":"I don't understand","ja":"わかりません","fr":"Je ne comprends pas","de":"Ich verstehe nicht","es":"No entiendo","pt":"Não entendo","it":"Non capisco","ko":"이해하지 못해요","zh":"我不明白","zht":"我不明白"},{"en":"Where is the bathroom?","ja":"トイレはどこですか","fr":"Où sont les toilettes ?","de":"Wo ist die Toilette?","es":"¿Dónde está el baño?","pt":"Onde fica o banheiro?","it":"Dov'è il bagno?","ko":"화장실이 어디예요?","zh":"洗手间在哪儿？","zht":"洗手間在哪兒？"},{"en":"How much is it?","ja":"いくらですか","fr":"C'est combien ?","de":"Wie viel kostet das?","es":"¿Cuánto cuesta?","pt":"Quanto custa?","it":"Quanto costa?","ko":"얼마예요?","zh":"多少钱？","zht":"多少錢？"},{"en":"I need a doctor","ja":"医者が必要です","fr":"J'ai besoin d'un médecin","de":"Ich brauche einen Arzt","es":"Necesito un médico","pt":"Preciso de um médico","it":"Ho bisogno di un medico","ko":"의사가 필요해요","zh":"我需要医生","zht":"我需要醫生"},{"en":"Once more, please","ja":"もう一度お願いします","fr":"Encore une fois, s'il vous plaît","de":"Noch einmal, bitte","es":"Otra vez, por favor","pt":"Mais uma vez, por favor","it":"Ancora una volta, per favore","ko":"한 번 더 부탁합니다","zh":"请再说一遍","zht":"請再說一遍"}];
  var HS_TRAVEL = [{"i":135,"sl":"JSL","ph":1},{"i":136,"sl":"BSL","ph":1},{"i":137,"sl":"LSF","ph":1},{"i":138,"sl":"JSL","ph":0},{"i":139,"sl":"JSL","ph":2},{"i":140,"sl":"JSL","ph":3},{"i":141,"sl":"JSL","ph":4},{"i":142,"sl":"JSL","ph":5},{"i":143,"sl":"CSL","ph":0},{"i":144,"sl":"CSL","ph":1},{"i":145,"sl":"CSL","ph":2},{"i":146,"sl":"CSL","ph":3},{"i":147,"sl":"CSL","ph":4},{"i":148,"sl":"CSL","ph":6},{"i":149,"sl":"CSL","ph":7},{"i":150,"sl":"TSL","ph":1},{"i":151,"sl":"BSL","ph":0},{"i":152,"sl":"BSL","ph":3},{"i":153,"sl":"Auslan","ph":0},{"i":154,"sl":"Auslan","ph":1},{"i":155,"sl":"Auslan","ph":2},{"i":156,"sl":"Auslan","ph":3},{"i":157,"sl":"Auslan","ph":4},{"i":158,"sl":"Auslan","ph":6},{"i":159,"sl":"Auslan","ph":7},{"i":160,"sl":"Auslan","ph":9},{"i":161,"sl":"LSM","ph":2},{"i":162,"sl":"LSM","ph":4},{"i":163,"sl":"Libras","ph":0},{"i":164,"sl":"Libras","ph":1},{"i":165,"sl":"Libras","ph":2},{"i":166,"sl":"Libras","ph":4},{"i":167,"sl":"DGS","ph":0},{"i":168,"sl":"DGS","ph":1},{"i":169,"sl":"ÖGS","ph":0},{"i":170,"sl":"ÖGS","ph":1},{"i":171,"sl":"ÖGS","ph":2},{"i":172,"sl":"STS","ph":0},{"i":173,"sl":"STS","ph":1},{"i":174,"sl":"STS","ph":2},{"i":175,"sl":"STS","ph":3},{"i":176,"sl":"STS","ph":4},{"i":177,"sl":"STS","ph":5},{"i":178,"sl":"ArabSL","ph":0},{"i":179,"sl":"ArabSL","ph":1},{"i":180,"sl":"ArabSL","ph":3},{"i":181,"sl":"FSL","ph":0},{"i":182,"sl":"FSL","ph":4},{"i":183,"sl":"ThSL","ph":0},{"i":184,"sl":"ThSL","ph":1}];
  var HS_SPOT = [{"code":"LSF","name":{"en":"French Sign Language","ja":"フランス手話","ko":"프랑스 수어","es":"Lengua de Señas Francesa","fr":"Langue des signes française","zh":"法国手语","zht":"法國手語","pt":"Língua de Sinais Francesa","de":"Französische Gebärdensprache","it":"Lingua dei segni francese"},"country":{"en":"France","ja":"フランス","ko":"프랑스","es":"Francia","fr":"France","zh":"法国","zht":"法國","pt":"França","de":"Frankreich","it":"Francia"},"signs":[137],"alpha":"LSF"},{"code":"ASL","name":{"en":"American Sign Language","ja":"アメリカ手話","ko":"미국 수어","es":"Lengua de Señas Americana","fr":"Langue des signes américaine","zh":"美国手语","zht":"美國手語","pt":"Língua de Sinais Americana","de":"Amerikanische Gebärdensprache","it":"Lingua dei segni americana"},"country":{"en":"USA & Canada","ja":"アメリカ・カナダ","ko":"미국 및 캐나다","es":"EE. UU. y Canadá","fr":"États-Unis et Canada","zh":"美国和加拿大","zht":"美國和加拿大","pt":"EUA e Canadá","de":"USA und Kanada","it":"USA e Canada"},"signs":[],"alpha":"ASL"},{"code":"LSM","name":{"en":"Mexican Sign Language","ja":"メキシコ手話","ko":"멕시코 수어","es":"Lengua de Señas Mexicana","fr":"Langue des signes mexicaine","zh":"墨西哥手语","zht":"墨西哥手語","pt":"Língua de Sinais Mexicana","de":"Mexikanische Gebärdensprache","it":"Lingua dei segni messicana"},"country":{"en":"Mexico","ja":"メキシコ","ko":"멕시코","es":"México","fr":"Mexique","zh":"墨西哥","zht":"墨西哥","pt":"México","de":"Mexiko","it":"Messico"},"signs":[161,162],"alpha":null},{"code":"LSE","name":{"en":"Spanish Sign Language","ja":"スペイン手話","ko":"스페인 수어","es":"Lengua de Señas Española","fr":"Langue des signes espagnole","zh":"西班牙手语","zht":"西班牙手語","pt":"Língua de Sinais Espanhola","de":"Spanische Gebärdensprache","it":"Lingua dei segni spagnola"},"country":{"en":"Spain","ja":"スペイン","ko":"스페인","es":"España","fr":"Espagne","zh":"西班牙","zht":"西班牙","pt":"Espanha","de":"Spanien","it":"Spagna"},"signs":[],"alpha":"LSE"},{"code":"Libras","name":{"en":"Brazilian Sign Language","ja":"ブラジル手話","ko":"브라질 수어","es":"Lengua de Señas Brasileña","fr":"Langue des signes brésilienne","zh":"巴西手语","zht":"巴西手語","pt":"Língua Brasileira de Sinais","de":"Brasilianische Gebärdensprache","it":"Lingua dei segni brasiliana"},"country":{"en":"Brazil","ja":"ブラジル","ko":"브라질","es":"Brasil","fr":"Brésil","zh":"巴西","zht":"巴西","pt":"Brasil","de":"Brasilien","it":"Brasile"},"signs":[163,164,165,166],"alpha":"Libras"},{"code":"BSL","name":{"en":"British Sign Language","ja":"イギリス手話","ko":"영국 수어","es":"Lengua de Señas Británica","fr":"Langue des signes britannique","zh":"英国手语","zht":"英國手語","pt":"Língua de Sinais Britânica","de":"Britische Gebärdensprache","it":"Lingua dei segni britannica"},"country":{"en":"United Kingdom","ja":"イギリス","ko":"영국","es":"Reino Unido","fr":"Royaume-Uni","zh":"英国","zht":"英國","pt":"Reino Unido","de":"Vereinigtes Königreich","it":"Regno Unito"},"signs":[136,151,152],"alpha":"BSL"},{"code":"Auslan","name":{"en":"Australian Sign Language","ja":"オーストラリア手話","ko":"호주 수어 (Auslan)","es":"Lengua de Señas Australiana (Auslan)","fr":"Langue des signes australienne (Auslan)","zh":"澳大利亚手语（Auslan）","zht":"澳洲手語（Auslan）","pt":"Língua de Sinais Australiana (Auslan)","de":"Australische Gebärdensprache (Auslan)","it":"Lingua dei segni australiana (Auslan)"},"country":{"en":"Australia","ja":"オーストラリア","ko":"호주","es":"Australia","fr":"Australie","zh":"澳大利亚","zht":"澳洲","pt":"Austrália","de":"Australien","it":"Australia"},"signs":[153,154,155,156,157,158,159,160],"alpha":null},{"code":"DGS","name":{"en":"German Sign Language","ja":"ドイツ手話","ko":"독일 수화","es":"Lengua de Señas Alemana","fr":"Langue des signes allemande","zh":"德国手语","zht":"德國手語","pt":"Língua de Sinais Alemã","de":"Deutsche Gebärdensprache","it":"Lingua dei segni tedesca"},"country":{"en":"Germany","ja":"ドイツ","ko":"독일","es":"Alemania","fr":"Allemagne","zh":"德国","zht":"德國","pt":"Alemanha","de":"Deutschland","it":"Germania"},"signs":[167,168],"alpha":"DGS"},{"code":"ÖGS","name":{"en":"Austrian Sign Language","ja":"オーストリア手話","ko":"오스트리아 수화","es":"Lengua de Señas Austriaca","fr":"Langue des signes autrichienne","zh":"奥地利手语","zht":"奧地利手語","pt":"Língua de Sinais Austríaca","de":"Österreichische Gebärdensprache","it":"Lingua dei segni austriaca"},"country":{"en":"Austria","ja":"オーストリア","ko":"오스트리아","es":"Austria","fr":"Autriche","zh":"奥地利","zht":"奧地利","pt":"Áustria","de":"Österreich","it":"Austria"},"signs":[169,170,171],"alpha":null},{"code":"STS","name":{"en":"Swedish Sign Language","ja":"スウェーデン手話","ko":"스웨덴 수화","es":"Lengua de Señas Sueca","fr":"Langue des signes suédoise","zh":"瑞典手语","zht":"瑞典手語","pt":"Língua de Sinais Sueca","de":"Schwedische Gebärdensprache","it":"Lingua dei segni svedese"},"country":{"en":"Sweden","ja":"スウェーデン","ko":"스웨덴","es":"Suecia","fr":"Suède","zh":"瑞典","zht":"瑞典","pt":"Suécia","de":"Schweden","it":"Svezia"},"signs":[172,173,174,175,176,177],"alpha":null},{"code":"JSL","name":{"en":"Japanese Sign Language","ja":"日本手話","ko":"일본 수화","es":"Lengua de Señas Japonesa","fr":"Langue des signes japonaise","zh":"日本手语","zht":"日本手語","pt":"Língua de Sinais Japonesa","de":"Japanische Gebärdensprache","it":"Lingua dei segni giapponese"},"country":{"en":"Japan","ja":"日本","ko":"일본","es":"Japón","fr":"Japon","zh":"日本","zht":"日本","pt":"Japão","de":"Japan","it":"Giappone"},"signs":[135,138,139,140,141,142],"alpha":"JSL"},{"code":"TSL","name":{"en":"Taiwanese Sign Language","ja":"台湾手話","ko":"대만 수어","es":"Lengua de señas taiwanesa","fr":"Langue des signes taïwanaise","zh":"台湾手语","zht":"臺灣手語","pt":"Língua de sinais taiwanesa","de":"Taiwanische Gebärdensprache","it":"Lingua dei segni taiwanese"},"country":{"en":"Taiwan","ja":"台湾","ko":"대만","es":"Taiwán","fr":"Taïwan","zh":"台湾","zht":"臺灣","pt":"Taiwan","de":"Taiwan","it":"Taiwan"},"signs":[150],"alpha":null},{"code":"CSL","name":{"en":"Chinese Sign Language","ja":"中国手話","ko":"중국 수어","es":"Lengua de señas china","fr":"Langue des signes chinoise","zh":"中国手语","zht":"中國手語","pt":"Língua de sinais chinesa","de":"Chinesische Gebärdensprache","it":"Lingua dei segni cinese"},"country":{"en":"China","ja":"中国","ko":"중국","es":"China","fr":"Chine","zh":"中国","zht":"中國","pt":"China","de":"China","it":"Cina"},"signs":[143,144,145,146,147,148,149],"alpha":null},{"code":"ArabSL","name":{"en":"Arab sign languages — an overview","ja":"アラブ諸国の手話（概観）","ko":"아랍 수어 — 개관","es":"Lenguas de señas árabes: una visión general","fr":"Langues des signes arabes — un aperçu","zh":"阿拉伯手语——概览","zht":"阿拉伯手語——概覽","pt":"Línguas de sinais árabes — uma visão geral","de":"Arabische Gebärdensprachen — ein Überblick","it":"Lingue dei segni arabe — una panoramica"},"country":{"en":"Arab world","ja":"アラブ世界","ko":"아랍 세계","es":"Mundo árabe","fr":"Monde arabe","zh":"阿拉伯世界","zht":"阿拉伯世界","pt":"Mundo árabe","de":"Arabische Welt","it":"Mondo arabo"},"signs":[178,179,180],"alpha":null},{"code":"ThSL","name":{"en":"Thai Sign Language","ja":"タイ手話","ko":"태국 수어","es":"Lengua de señas tailandesa","fr":"Langue des signes thaïlandaise","zh":"泰国手语","zht":"泰國手語","pt":"Língua de sinais tailandesa","de":"Thailändische Gebärdensprache","it":"Lingua dei segni tailandese"},"country":{"en":"Thailand","ja":"タイ","ko":"태국","es":"Tailandia","fr":"Thaïlande","zh":"泰国","zht":"泰國","pt":"Tailândia","de":"Thailand","it":"Thailandia"},"signs":[183,184],"alpha":null},{"code":"FSL","name":{"en":"Filipino Sign Language","ja":"フィリピン手話","ko":"필리핀 수어","es":"Lengua de señas filipina","fr":"Langue des signes philippine","zh":"菲律宾手语","zht":"菲律賓手語","pt":"Língua de sinais filipina","de":"Philippinische Gebärdensprache","it":"Lingua dei segni filippina"},"country":{"en":"Philippines","ja":"フィリピン","ko":"필리핀","es":"Filipinas","fr":"Philippines","zh":"菲律宾","zht":"菲律賓","pt":"Filipinas","de":"Philippinen","it":"Filippine"},"signs":[181,182],"alpha":null}];
  /* the player (2026-12-25 rotation, Ryuichi order): one item at
     a time, drawn by a fixed 10-slot cycle instead of the old
     uniform random pool —
       slot 0   today's sign (the DAILY-PICK seed: local-date
                serial % dictionary size over the canonical SIGNS
                order — the same pick the digest card and the
                room itself show)
       1,3,5,7  dictionary signs (the plain HSIGNS entries)
       2,9      travel phrases (the dictionary's world signs,
                labelled with the phrase in the reader's language)
       4,8      fingerspelling (the ASL morph hand + the drawn
                world alphabets in HSL_DATA)
       6        world sign-language spotlight (a drawable profile
                from HS_SPOT, shown by its own sign or letter and
                named in the strip)
     The 5:2:2:1 ratio is the cycle itself, so it holds exactly.
     Inside the fingerspelling and travel slots the reader's own
     sign language is weighted heavier (ja -> JSL, en -> ASL/BSL/
     Auslan, de -> DGS/ÖGS, fr -> LSF, es -> LSE/LSM, pt -> Libras)
     — the own-country-first idea the WORLD tab already uses —
     while the slot ratio never changes. No item repeats back to
     back. Every item names itself: the strip's tag (.hs-sltag)
     carries the item's sign language and the strip carries its
     word / phrase / profile name. (This replaces the 2026-12-06
     uniform pool — 26 letters + all dictionary signs at 1/HPOOL
     each — and the 2026-12-21 stage-language pools.) */
  var hMode = "spell", hSignState = null, hSignDur = 5.6;
  var HLETTERS = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"];
  var HLET = {};
  HSEQ.forEach(function(e){ if(!HLET[e.L]) HLET[e.L] = e; });
  var HPOOL = HLETTERS.length + HSIGNS.length;
  var hItem = { kind: "letter", key: "S" };
  var hItemTime = 0, hItemDur = 2.3;
  dbg.hands.item = "letter:S";
  dbg.hands.draws = 0;
  /* Word strip (2026-12-21 stage rebuild): the strip is a fixed-height
     band along the stage's bottom; only its text changes, crossfaded,
     with the font size fitted to the strip's width so a long word can
     never widen or move anything. */
  var hsWordTimer = null;
  function hsFitWord(){
    if (!hsWordEl || !hBox) return;
    var len = Math.max(1, hsWordEl.textContent.length);
    var w = Math.max(90, (hBox.clientWidth || 300) - 58);
    var fs = Math.max(11, Math.min(19, Math.floor(w / (len * 0.92))));
    hsWordEl.style.fontSize = fs + "px";
  }
  function hsSetWord(txt){
    if (!hsWordEl) return;
    if (hsWordEl.textContent === txt){ hsFitWord(); return; }
    if (reduced){ hsWordEl.textContent = txt; hsFitWord(); return; }
    hsWordEl.classList.add("swap");
    clearTimeout(hsWordTimer);
    hsWordTimer = setTimeout(function(){
      hsWordEl.textContent = txt;
      hsFitWord();
      hsWordEl.classList.remove("swap");
    }, 150);
  }
  /* Art-zone fade swap: the zone fades out, fn() changes what it holds,
     and it fades back in — all inside the fixed stage frame. */
  var hArtHoldUntil = 0;
  function hsFadeSwap(fn){
    if (reduced || !hBox){ fn(); return; }
    hBox.classList.add("hs-dim");
    setTimeout(function(){ fn(); hBox.classList.remove("hs-dim"); }, 175);
  }
  var HS_SLOTS = ["today", "dict", "travel", "dict", "finger", "dict", "spot", "dict", "finger", "travel"];
  var hsCycle = 0;
  var HS_DICT_IDX = [];
  HSIGNS.forEach(function(s, i){ if (!/\([^)]+\)$/.test(s.en)) HS_DICT_IDX.push(i); });
  function hsSlOfEn(en){
    var m = /\(([^)]+)\)$/.exec(en || "");
    return m ? m[1] : "ASL";
  }
  function hsUiLang(){ return HSL.ui || (window.__studioLang && window.__studioLang()) || "ja"; }
  function hsTodayIdx(){
    var n = new Date();
    var serial = Math.round(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 86400000);
    return serial % HSIGNS.length;
  }
  function hsWeighted(list, wf){
    var tot = 0, i, r;
    for (i = 0; i < list.length; i++) tot += wf(list[i]);
    r = Math.random() * tot;
    for (i = 0; i < list.length; i++){ r -= wf(list[i]); if (r < 0) return list[i]; }
    return list[list.length - 1];
  }
  var HS_HOME_SL = {
    ja: ["JSL"], en: ["ASL", "BSL", "Auslan"], de: ["DGS", "ÖGS"],
    fr: ["LSF"], es: ["LSE", "LSM"], pt: ["Libras"]
  };
  function hsHomeW(sl){
    var home = HS_HOME_SL[hsUiLang()] || [];
    return home.indexOf(sl) >= 0 ? 4 : 1;
  }
  function hsSignItem(idx, label){
    var s = HSIGNS[idx];
    return { kind: "sign", key: s.en, idx: idx, label: label, tag: hsSlOfEn(s.en) };
  }
  function hDrawItem(){
    var slot = HS_SLOTS[hsCycle % HS_SLOTS.length];
    hsCycle++;
    dbg.hands.slot = slot;
    if (slot === "today") return hsSignItem(hsTodayIdx());
    if (slot === "dict"){
      for (;;){
        var di = HS_DICT_IDX[Math.floor(Math.random() * HS_DICT_IDX.length)];
        if (hItem.kind === "sign" && hItem.idx === di) continue;
        return hsSignItem(di);
      }
    }
    if (slot === "travel"){
      for (;;){
        var t = hsWeighted(HS_TRAVEL, function(x){ return hsHomeW(x.sl); });
        if (hItem.kind === "sign" && hItem.idx === t.i) continue;
        var g = HS_PHRASES[t.ph] || {};
        var tit = hsSignItem(t.i, g[hsUiLang()] || g.en || HSIGNS[t.i].en);
        tit.cat = "travel";
        return tit;
      }
    }
    if (slot === "finger"){
      var pools = ["ASL"].concat(Object.keys(HSL_DATA));
      for (;;){
        var sl = hsWeighted(pools, hsHomeW);
        if (sl === "ASL"){
          var L = HLETTERS[Math.floor(Math.random() * HLETTERS.length)];
          if (hItem.kind === "letter" && hItem.key === L) continue;
          return { kind: "letter", key: L, tag: "ASL" };
        }
        var arr = HSL_DATA[sl];
        var e = arr[Math.floor(Math.random() * arr.length)];
        var key = sl + ":" + e.k;
        if (hItem.kind === "wletter" && hItem.key === key) continue;
        return { kind: "wletter", key: key, sl: sl, entry: e, tag: sl };
      }
    }
    /* spot: a drawable world profile, by its own sign or letter */
    for (;;){
      var p = HS_SPOT[Math.floor(Math.random() * HS_SPOT.length)];
      if (hItem.spot === p.code) continue;
      var plabel = (p.name[hsUiLang()] || p.name.en) + " · " + (p.country[hsUiLang()] || p.country.en);
      var sit;
      if (p.signs.length){
        sit = hsSignItem(p.signs[Math.floor(Math.random() * p.signs.length)], plabel);
      } else if (p.alpha === "ASL"){
        sit = { kind: "letter", key: HLETTERS[Math.floor(Math.random() * HLETTERS.length)], word: plabel };
      } else {
        var a2 = HSL_DATA[p.alpha];
        var e2 = a2[Math.floor(Math.random() * a2.length)];
        sit = { kind: "wletter", key: p.alpha + ":" + e2.k, sl: p.alpha, entry: e2, word: plabel };
      }
      sit.spot = p.code;
      sit.tag = p.code;
      return sit;
    }
  }
  /* Digest bridge (2026-12-19): the Today's-sign card in the digest
     renders the day's sign with this same figure builder + motion
     engine. The fig recipe arrives via portal-index.js (generated
     from the canonical SIGNS dictionary); byEn is the embedded copy
     above, kept as a fallback so the card works even before a
     regenerated index lands. Same artwork, same motion — the
     digest can never drift from the dictionary. */
  var HS_BY_EN = {};
  HSIGNS.forEach(function(s){ HS_BY_EN[s.en] = s; });
  window.__hsgDigest = { figure: hsgFigure, build: hsgBuildState, step: hsgStep, byEn: HS_BY_EN };
  function hEnterSign(idx, label){
    if (!hStage) return false;
    var s = HSIGNS[idx];
    /* Build the motion state on a detached copy first, so the item's
       duration is known immediately; the live figure is swapped in at
       the fade midpoint and its state rebuilt there. The figure is
       composed into the ONE stage svg (the figure's own viewBox —
       0 0 300 190, or 0 0 300 252 for the thigh-level signs), shifted
       -9.5 units vertically: every figure's body frame spans
       x 50..250 / y 23..186, so this centres the ink (150, 95) in the
       stage while keeping all figures in identical registration. */
    var tmp = document.createElement("div");
    tmp.innerHTML = hsgFigure(s);
    var tSvg = tmp.querySelector("svg");
    if (!tSvg) return false;
    hSignDur = hsgBuildState(tSvg).T / 1000 + 1.6;
    /* the figure's own <defs> (its arrowhead marker) stays OUT of the
       stage svg: the stage references the card's one shared marker
       (#hs-ah, defined once in the card markup) instead, so the stage
       svg holds artwork only */
    var figInner = tSvg.innerHTML
      .replace(/<defs>[\s\S]*?<\/defs>/, "")
      .replace(/url\(#ah-[^)]*\)/g, "url(#hs-ah)");
    var figLabel = tSvg.getAttribute("aria-label") || "";
    var figReps = tSvg.getAttribute("data-reps") || "1";
    hMode = "sign";
    hSignState = null;
    hsFadeSwap(function(){
      hStage.innerHTML = '<svg class="hs-stage-svg sg-fig" viewBox="' + (tSvg.getAttribute("viewBox") || "0 0 300 190") + '" data-en="' + s.en + '" data-reps="' + figReps + '" role="img" aria-label="' + figLabel + '"><g transform="translate(0 -9.5)">' + figInner + '</g></svg>';
      var svg = hStage.querySelector("svg");
      hSignState = svg ? hsgBuildState(svg) : null;
    });
    if (hsSlTagEl) hsSlTagEl.textContent = hsSlOfEn(s.en);
    hsSetWord(label || s.en);
    dbg.hands.mode = "sign";
    dbg.hands.sign = s.en;
    return true;
  }
  function hShowLetter(L, word){
    var fromSign = (hMode === "sign" || hMode === "wletter");
    hMode = "spell";
    hSignState = null;
    if (hsSlTagEl) hsSlTagEl.textContent = "ASL";
    var e = HLET[L];
    hTgt = e.pts;
    hStep = HSEQ.indexOf(e);
    hLetterCur = L; hLetterCand = L; hLetterCandSince = 0;
    if (fromSign){
      /* fade the sign out; the morph hand is held back until the fade
         midpoint, then springs to the new letter and fades in */
      hArtHoldUntil = performance.now() + 180;
      hsFadeSwap(function(){});
    }
    hsSetWord(word || L);
    dbg.hands.mode = "spell";
    dbg.hands.sign = "";
    dbg.hands.letter = L;
    dbg.hands.step = hStep;
    dbg.hands.curl = e.f;
  }
  /* returns true when a word sign took the stage (caller stops there) */
  function hShowItem(it){
    hItem = it;
    hItemTime = 0;
    dbg.hands.draws++;
    dbg.hands.item = it.kind + ":" + it.key;
    if (it.kind === "sign"){
      if (hEnterSign(it.idx, it.label)){ hItemDur = hSignDur; return true; }
      /* figure failed: fall back inside the same sign language */
      var fb = (HSL_DATA[HSL.sl] || [])[0];
      if (HSL.sl !== "ASL" && fb){
        it = { kind: "wletter", key: HSL.sl + ":" + fb.k, sl: HSL.sl, entry: fb };
      } else {
        it = { kind: "letter", key: "S" };
      }
      hItem = it;
      dbg.hands.item = it.kind + ":" + it.key;
    }
    if (it.kind === "wletter"){
      hShowWorldLetter(it);
      hItemDur = 2.3;
      return true;
    }
    hItemDur = 2.3;
    hShowLetter(it.key, it.word);
    return false;
  }

  function driveHands(now, dt){
    if(!hStage || !inView(hBox)) return;
    if(hMode === "sign" && hSignState) hsgStep(hSignState, dt);
    hItemTime += dt;
    if(hItemTime >= hItemDur){
      if(hShowItem(hDrawItem())) return;   /* a word sign took the stage */
    }
    if(hMode === "sign" || hMode === "wletter") return;
    var K=52, D=11.5;
    var remain = dt;
    while(remain > 0){
      var stepDt = Math.min(remain, 1/30);
      for(var i=0;i<hCur.length;i++){
        var acc = K*(hTgt[i]-hCur[i]) - D*hVel[i];
        hVel[i] += acc*stepDt; hCur[i] += hVel[i]*stepDt;
      }
      remain -= stepDt;
    }
    if(performance.now() >= hArtHoldUntil) hRender(now);
  }

  /* ---------- SIGNS wordmark: the wave ----------
     Each letter of the SIGNS logo morphs into its OWN audited
     fingerspelling hand (the HANDS site's handSVG glyphs for
     S / I / G / N, baked in as markup) and back — one letter at a
     time, the hand state travelling left to right and looping.
     Same spring (K=52, D=11.5) and step (2.4s) as the HANDS card
     morph above. Slot centres are fixed, so the wordmark never
     shifts sideways; letter and hand crossfade with a spring
     scale, so every intermediate state stays readable. Reduced
     motion: all five hands shown, static. */
  var wmSlots = [];
  var wmActive = 0, wmTime = 0;
  function wmFit(){
    for (var i=0;i<wmSlots.length;i++){
      var S = wmSlots[i], fit = S.fitEl, cx = S.cx;
      if (!fit) continue;
      var sc = 1.45, tx = cx - 50*sc, ty = 93 - 92*sc;
      try {
        var bb = fit.getBBox();
        if (bb.width > 0 && bb.height > 0){
          sc = Math.min(76 / bb.height, 106 / bb.width);
          tx = cx - (bb.x + bb.width/2) * sc;
          ty = 93 - (bb.y + bb.height) * sc;
        }
      } catch(e) {}
      fit.setAttribute('transform', 'translate(' + tx.toFixed(2) + ' ' + ty.toFixed(2) + ') scale(' + sc.toFixed(3) + ')');
    }
  }
  (function(){
    var logo = document.querySelector('.logo-signs');
    if(!logo) return;
    var cxs = [56,168,280,392,504];
    logo.querySelectorAll('.wm-slot').forEach(function(slot, i){
      wmSlots.push({ letter: slot.querySelector('.wm-letter'), wrap: slot.querySelector('.wm-handwrap'), fitEl: slot.querySelector('.wm-handfit'), cx: cxs[i] || 56, v: 0, vel: 0 });
    });
    wmFit();
    /* WebKit can hand back a stale bbox when the fit runs before the
       card is laid out or the display font has arrived — refit at
       both moments, and whenever the window changes size. */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ wmFit(); });
    var wmFitQueued = false;
    window.addEventListener('resize', function(){
      if (wmFitQueued) return; wmFitQueued = true;
      requestAnimationFrame(function(){ wmFitQueued = false; wmFit(); });
    });
  })();
  function wmRender(){
    for (var i=0;i<wmSlots.length;i++){
      var S = wmSlots[i], v = S.v;
      S.letter.setAttribute('opacity', (1-v).toFixed(3));
      S.letter.setAttribute('transform', 'translate(' + S.cx + ' 90) scale(' + (1-0.16*v).toFixed(3) + ') translate(' + (-S.cx) + ' -90)');
      /* fully-off layers leave the paint tree entirely: at opacity 0
         WebKit could still smear stroke residue from a hidden group
         beside the active hand (the 2026-12-06 specks report). */
      S.letter.setAttribute('visibility', v >= 0.998 ? 'hidden' : 'visible');
      S.wrap.setAttribute('visibility', v <= 0.002 ? 'hidden' : 'visible');
      S.wrap.setAttribute('opacity', v.toFixed(3));
      S.wrap.setAttribute('transform', 'translate(' + S.cx + ' 93) scale(' + (0.78+0.22*v).toFixed(3) + ') translate(' + (-S.cx) + ' -93)');
    }
  }
  function driveSigns(now, dt){
    if (!wmSlots.length || !inView(hBox)) return;
    wmTime += dt;
    if (wmTime >= 2.4){ wmTime = 0; wmActive = (wmActive+1) % wmSlots.length; }
    var K=52, D=11.5, remain = dt;
    while (remain > 0){
      var stepDt = Math.min(remain, 1/30);
      for (var i=0;i<wmSlots.length;i++){
        var S = wmSlots[i], tgt = (i===wmActive) ? 1 : 0;
        var acc = K*(tgt-S.v) - D*S.vel;
        S.vel += acc*stepDt; S.v += S.vel*stepDt;
      }
      remain -= stepDt;
    }
    wmRender();
    dbg.signs.active = wmActive;
    dbg.signs.v = wmSlots.map(function(S){ return +S.v.toFixed(3); });
  }

  /* sign-language wiring (2026-12-21): apply the reader's language
     from the first frame, then follow every later change. LANG-SNIPPET
     calls window.__STUDIO_APPLY_LANG__ on each change (its first call
     lands on DOMContentLoaded, after this script has run, so the wrap
     below is in place in time); the geo pass can also change the
     country — ASL <-> BSL — without a language change, so it is
     re-checked after it stores its record. */
  hsApplySl((window.__studioLang && window.__studioLang()) || "ja");
  (function(){
    var prevApply = window.__STUDIO_APPLY_LANG__;
    window.__STUDIO_APPLY_LANG__ = function(lang){
      if (prevApply) prevApply(lang);
      hsApplySl(lang || (window.__studioLang && window.__studioLang()) || "ja");
    };
    var prevGeo = window.__studioApplyGeo;
    if (typeof prevGeo === "function"){
      window.__studioApplyGeo = function(g){
        var r = prevGeo(g);
        hsApplySl((window.__studioLang && window.__studioLang()) || "ja");
        return r;
      };
    }
  })();

  if(reduced){
    /* one static frame (2026-12-25 rotation): today's sign — the
       head of the rotation — drawn with the dictionary's own
       figure builder and held at rest, exactly as the digest
       card holds it. hEnterSign's fade swap runs immediately
       under reduced motion and nothing steps the state, so the
       figure stays in its rest pose. */
    if (HSIGNS[hsTodayIdx()]) hEnterSign(hsTodayIdx());
    dbg.signs.active = -1;
  } else {
    var lastT = performance.now();
    var loop = function(now){
      var dt = Math.min(0.25, (now-lastT)/1000); lastT = now;
      if(!document.hidden){
        if(inView(bBox)) driveBrain(now);
        if(inView(pBox)) drivePhotos(now);
        driveHands(now, dt);
        driveSigns(now, dt);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
