/* COSMOS (宇宙図鑑) — main app.
   Sky positions: astro.js (JPL approximate ephemeris, IAU precession, topocentric Moon),
   satellite.js SGP4 for artificial objects. Catalog: data-sky.js (Yale BSC / HYG). */
(function(){
"use strict";
var $=function(id){return document.getElementById(id);};
var LANGS=window.LANGS, I18N=window.I18N;
var lang=localStorage.getItem('cosmosLang')||'ja';
if(LANGS.indexOf(lang)<0) lang='ja';
function t(k){ var e=I18N[k]; if(!e) return k; return e[lang]||e.en||e.ja||k; }
function L(o){ if(!o) return ''; return o[lang]||(lang==='zht'? o.zh : undefined)||o.en||o.ja||o.zh||o.la||''; }
function fmt(k,vars){ var s=t(k); if(vars) for(var key in vars) s=s.replace('{'+key+'}',vars[key]); return s; }

/* ---------- data prep ---------- */
var SKY=window.SKY_DATA, CONTENT=window.COSMOS_CONTENT;
/* constellation dedupe (Serpens Caput/Cauda share one entry) + anchor fix.
   Source anchors mix RA-hours and RA-degrees; disambiguate against the
   centroid of the constellation's own line data. */
function mod360(x){ x=x%360; return x<0?x+360:x; }
function circDiff(a,b){ var d=Math.abs(mod360(a)-mod360(b)); return d>180?360-d:d; }
var constMap={}, constList=[];
(function(){
  var byAbbr={};
  SKY.consts.forEach(function(c){ (byAbbr[c.abbr]=byAbbr[c.abbr]||[]).push(c); });
  Object.keys(byAbbr).forEach(function(abbr){
    var arr=byAbbr[abbr], base=arr[0], merged=JSON.parse(JSON.stringify(base));
    if(arr.length>1){
      var mains={};
      arr.forEach(function(c){ c.main.forEach(function(m){ mains[m.desig+'|'+m.name]=m; }); });
      merged.main=Object.keys(mains).map(function(k){return mains[k];})
        .sort(function(a,b){return a.mag-b.mag;}).slice(0,3);
    }
    /* anchor disambiguation */
    var lines=SKY.lines[abbr]||[];
    var sx=0, sy=0, n=0;
    lines.forEach(function(seg){ seg.forEach(function(p){ var r=mod360(p[0])*Math.PI/180; sx+=Math.cos(r); sy+=Math.sin(r); n++; }); });
    var centroid=n? mod360(Math.atan2(sy,sx)*180/Math.PI) : mod360(merged.anchor[0]);
    var raw=merged.anchor[0];
    var cands=[mod360(raw), mod360(raw/15)];
    var pick=cands[0], best=1e9;
    cands.forEach(function(cd){ var d=circDiff(cd,centroid); if(d<best){best=d;pick=cd;} });
    merged.anchorRa=pick; merged.anchorDec=merged.anchor[1];
    var cc0=(window.CONST_CONTENT||{})[abbr];
    if(cc0 && cc0.pt) merged.names.pt=cc0.pt;
    constMap[abbr]=merged; constList.push(merged);
  });
  constList.sort(function(a,b){ return a.rank-b.rank; });
})();
var starsByCon={};
SKY.stars.forEach(function(s){ if(s[5]){ (starsByCon[s[5]]=starsByCon[s[5]]||[]).push(s); } });
var bodiesById={}, dsosById={}, satsById={};
CONTENT.bodies.forEach(function(b){ bodiesById[b.id]=b; });
CONTENT.dsos.forEach(function(d){ dsosById[d.id]=d; });
CONTENT.sats.forEach(function(s){ satsById[s.id]=s; });
var BODY_ORDER=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
var BODY_COLORS={sun:'#ffb347',moon:'#dfe6ee',mercury:'#b8a89a',venus:'#e8cf9f',mars:'#d1603a',jupiter:'#d8b48f',saturn:'#e3cf9e',uranus:'#9fe3e0',neptune:'#6f8dff',pluto:'#c9b8a6'};
var DSO_TYPES={s:'spiral',e:'elliptical',i:'irregular',gc:'globular',oc:'open',pn:'planetary',snr:'remnant',sfr:'nebula'};
var TYPE_NAMES={
 spiral:{ja:'渦巻銀河',en:'Spiral galaxy',ko:'나선 은하',es:'Galaxia espiral',fr:'Galaxie spirale',zh:'旋涡星系',zht:'旋渦星系',pt:'Galáxia espiral',de:'Spiralgalaxie',it:'Galassia a spirale'},
 elliptical:{ja:'楕円銀河',en:'Elliptical galaxy',ko:'타원 은하',es:'Galaxia elíptica',fr:'Galaxie elliptique',zh:'椭圆星系',zht:'橢圓星系',pt:'Galáxia elíptica',de:'Elliptische Galaxie',it:'Galassia ellittica'},
 irregular:{ja:'不規則銀河',en:'Irregular galaxy',ko:'불규칙 은하',es:'Galaxia irregular',fr:'Galaxie irrégulière',zh:'不规则星系',zht:'不規則星系',pt:'Galáxia irregular',de:'Irreguläre Galaxie',it:'Galassia irregolare'},
 globular:{ja:'球状星団',en:'Globular cluster',ko:'구상성단',es:'Cúmulo globular',fr:'Amas globulaire',zh:'球状星团',zht:'球狀星團',pt:'Aglomerado globular',de:'Kugelsternhaufen',it:'Ammasso globulare'},
 open:{ja:'散開星団',en:'Open cluster',ko:'산개성단',es:'Cúmulo abierto',fr:'Amas ouvert',zh:'疏散星团',zht:'疏散星團',pt:'Aglomerado aberto',de:'Offener Sternhaufen',it:'Ammasso aperto'},
 planetary:{ja:'惑星状星雲',en:'Planetary nebula',ko:'행성상성운',es:'Nebulosa planetaria',fr:'Nébuleuse planétaire',zh:'行星状星云',zht:'行星狀星雲',pt:'Nebulosa planetária',de:'Planetarischer Nebel',it:'Nebulosa planetaria'},
 remnant:{ja:'超新星残骸',en:'Supernova remnant',ko:'초신성 잔해',es:'Resto de supernova',fr:'Reste de supernova',zh:'超新星遗迹',zht:'超新星遺跡',pt:'Resto de supernova',de:'Supernovaüberrest',it:'Resto di supernova'},
 nebula:{ja:'星形成領域（星雲）',en:'Star-forming nebula',ko:'별 형성 성운',es:'Nebulosa de formación estelar',fr:'Nébuleuse de formation d’étoiles',zh:'恒星形成星云',zht:'恆星形成星雲',pt:'Nebulosa de formação de estrelas',de:'Sternentstehungsnebel',it:'Nebulosa di formazione stellare'},
 station:{ja:'宇宙ステーション',en:'Space station',ko:'우주정거장',es:'Estación espacial',fr:'Station spatiale',zh:'空间站',zht:'太空站',pt:'Estação espacial',de:'Raumstation',it:'Stazione spaziale'},
 telescope:{ja:'宇宙望遠鏡',en:'Space telescope',ko:'우주망원경',es:'Telescopio espacial',fr:'Télescope spatial',zh:'太空望远镜',zht:'太空望遠鏡',pt:'Telescópio espacial',de:'Weltraumteleskop',it:'Telescopio spaziale'},
 constellation:{ja:'衛星コンステレーション',en:'Satellite constellation',ko:'위성 콘스텔레이션',es:'Constelación de satélites',fr:'Constellation de satellites',zh:'卫星星座',zht:'衛星星座',pt:'Constelação de satélites',de:'Satellitenkonstellation',it:'Costellazione di satelliti'},
 'telescope-l2':{ja:'宇宙望遠鏡（L2）',en:'Space telescope (L2)',ko:'우주망원경 (L2)',es:'Telescopio espacial (L2)',fr:'Télescope spatial (L2)',zh:'太空望远镜（L2）',zht:'太空望遠鏡（L2）',pt:'Telescópio espacial (L2)',de:'Weltraumteleskop (L2)',it:'Telescopio spaziale (L2)'}
};
var WINDS={
 N:{ja:'北',en:'N',ko:'북',es:'N',fr:'N',zh:'北',zht:'北',pt:'N',de:'N',it:'N'},
 NE:{ja:'北東',en:'NE',ko:'북동',es:'NE',fr:'NE',zh:'东北',zht:'東北',pt:'NE',de:'NO',it:'NE'},
 E:{ja:'東',en:'E',ko:'동',es:'E',fr:'E',zh:'东',zht:'東',pt:'E',de:'O',it:'E'},
 SE:{ja:'南東',en:'SE',ko:'남동',es:'SE',fr:'SE',zh:'东南',zht:'東南',pt:'SE',de:'SO',it:'SE'},
 S:{ja:'南',en:'S',ko:'남',es:'S',fr:'S',zh:'南',zht:'南',pt:'S',de:'S',it:'S'},
 SW:{ja:'南西',en:'SW',ko:'남서',es:'SO',fr:'SO',zh:'西南',zht:'西南',pt:'SO',de:'SW',it:'SO'},
 W:{ja:'西',en:'W',ko:'서',es:'O',fr:'O',zh:'西',zht:'西',pt:'O',de:'W',it:'O'},
 NW:{ja:'北西',en:'NW',ko:'북서',es:'NO',fr:'NO',zh:'西北',zht:'西北',pt:'NO',de:'NW',it:'NO'}
};
function windName(az){ var keys=['N','NE','E','SE','S','SW','W','NW']; var k=keys[Math.round(mod360(az)/45)%8]; return WINDS[k][lang]||WINDS[k].en; }

/* ---------- observer location ---------- */
var OBS={lat:49.2827, lon:-123.1207, real:false};
function setLocNote(){ $('locNote').textContent = OBS.real? t('locUsing') : t('locDefault'); }
if(navigator.geolocation){
  navigator.geolocation.getCurrentPosition(function(p){
    OBS.lat=p.coords.latitude; OBS.lon=p.coords.longitude; OBS.real=true;
    setLocNote(); skyDirty=true; renderWall(); if(currentDetail) showDetail(currentDetail,false);
  }, function(){ setLocNote(); }, {timeout:8000, maximumAge:600000});
}
setLocNote();

/* ---------- i18n static ---------- */
function applyI18n(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-i18n]').forEach(function(el){ el.textContent=t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-ph]').forEach(function(el){ el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
  document.title=t('appTitle')+' COSMOS';
}
var langSel=$('langSel');
LANGS.forEach(function(l){ var o=document.createElement('option'); o.value=l; o.textContent=window.LANG_NAMES[l]; langSel.appendChild(o); });
langSel.value=lang;
langSel.addEventListener('change', function(){
  lang=langSel.value; localStorage.setItem('cosmosLang', lang);
  applyI18n(); setLocNote(); renderWall(); skyDirty=true;
  if(lastSkyMsgKey && !skyMsg.hidden) skyMsg.textContent=t(lastSkyMsgKey);
  if(holdBtn) holdBtn.textContent=holdMode? t('holdUpStop') : t('holdUp');
  if(currentDetail) showDetail(currentDetail,false);
});

/* ---------- sky computation ---------- */
var A=window.ASTRO;
var starPos=new Float32Array(SKY.stars.length*2); /* alt, az per star */
var bodyPosCache={}, dsoPosCache={}, satPosCache={};
var skyDirty=true, lastCompute=0, lastSatCompute=0;
var sunAltNow=-90;
function computeSky(now){
  var i, s, p;
  for(i=0;i<SKY.stars.length;i++){
    s=SKY.stars[i];
    var pp=A.precess(mod360(s[1])/15, s[2], now);
    p=A.altAz(pp.ra, pp.dec, now, OBS.lat, OBS.lon);
    starPos[i*2]=p.alt; starPos[i*2+1]=p.az;
  }
  BODY_ORDER.forEach(function(id){
    var rp = id==='moon'? A.moonRaDec(now) : A.planetRaDec(id, now);
    var aa;
    if(id==='moon'){ var tp=A.moonTopo(rp, now, OBS.lat, OBS.lon); aa=A.altAz(tp.ra, tp.dec, now, OBS.lat, OBS.lon); }
    else aa=A.altAz(rp.ra, rp.dec, now, OBS.lat, OBS.lon);
    bodyPosCache[id]={alt:aa.alt, az:aa.az, ra:rp.ra, dec:rp.dec, dist:rp.dist, illum:rp.illum,
      mag:A.planetMag(id, now)};
  });
  sunAltNow=bodyPosCache.sun.alt;
  CONTENT.dsos.forEach(function(d){
    var pp=A.precess(d.ra/15, d.dec, now);
    var aa=A.altAz(pp.ra, pp.dec, now, OBS.lat, OBS.lon);
    dsoPosCache[d.id]={alt:aa.alt, az:aa.az};
  });
  constList.forEach(function(c){
    var pp=A.precess(c.anchorRa/15, c.anchorDec, now);
    var aa=A.altAz(pp.ra, pp.dec, now, OBS.lat, OBS.lon);
    c._alt=aa.alt; c._az=aa.az;
  });
  /* Milky Way spine + dust: equatorial coords are fixed (galactic frame),
     only the alt-az changes, so it rides on the same recompute cadence */
  mwSpine.forEach(function(mp){
    var pp=A.precess(mp.ra/15, mp.dec, now);
    var aa=A.altAz(pp.ra, pp.dec, now, OBS.lat, OBS.lon);
    mp.alt=aa.alt; mp.az=aa.az;
  });
  mwDust.forEach(function(mp){
    var pp=A.precess(mp.ra/15, mp.dec, now);
    var aa=A.altAz(pp.ra, pp.dec, now, OBS.lat, OBS.lon);
    mp.alt=aa.alt; mp.az=aa.az;
  });
  lastCompute=now.getTime();
}
function computeSats(now){
  if(!window.satellite) return;
  Object.keys(satRecs).forEach(function(id){
    var rec=satRecs[id]; if(!rec) return;
    try{
      var pv=satellite.propagate(rec, now);
      if(!pv || !pv.position) return;
      var gmst=satellite.gstime(now);
      var geo=satellite.eciToGeodetic(pv.position, gmst);
      var look=satellite.ecfToLookAngles(
        {latitude:OBS.lat*Math.PI/180, longitude:OBS.lon*Math.PI/180, height:0},
        satellite.eciToEcf(pv.position, gmst));
      satPosCache[id]={alt:look.elevation*180/Math.PI, az:look.azimuth*180/Math.PI,
        rangeKm:look.rangeSat, lat:geo.latitude*180/Math.PI, lon:geo.longitude*180/Math.PI,
        heightKm:geo.height};
    }catch(e){ /* stale TLE etc. */ }
  });
  lastSatCompute=now.getTime();
}

/* ---------- TLE handling ---------- */
var satRecs={}, tleState={live:false, date:(window.TLE_FALLBACK||{}).date||''};
function twolineToRec(l1,l2){ try{ return satellite.twoline2satrec(l1,l2); }catch(e){ return null; } }
function loadFallbackTLE(){
  var fb=window.TLE_FALLBACK; if(!fb) return;
  Object.keys(fb.sats).forEach(function(id){ var a=fb.sats[id]; satRecs[id]=twolineToRec(a[1],a[2]); });
  tleState.live=false; tleState.date=fb.date;
}
loadFallbackTLE();
function fetchTLE(){
  var ids={iss:25544, css:48274, hst:20580, starlink:44714};
  var done=0, total=Object.keys(ids).length;
  Object.keys(ids).forEach(function(id){
    var cat=ids[id];
    var finished=false;
    var finish=function(){ if(finished) return; finished=true; done++; if(done===total){ skyDirty=true; if(currentDetail) showDetail(currentDetail,false); } };
    var to=setTimeout(finish, 6000);
    fetch('https://tle.ivanstanojevic.me/api/tle/'+cat, {cache:'no-store'})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){
        clearTimeout(to);
        if(j && j.line1 && j.line2){ var rec=twolineToRec(j.line1, j.line2); if(rec){ satRecs[id]=rec; tleState.live=true; } }
        finish();
      })
      .catch(function(){
        /* second source: CelesTrak gp */
        fetch('https://celestrak.org/NORAD/elements/gp.php?CATNR='+cat+'&FORMAT=TLE', {cache:'no-store'})
          .then(function(r){ if(!r.ok) throw 0; return r.text(); })
          .then(function(txt){
            clearTimeout(to);
            var ls=txt.split(/\r?\n/).filter(function(x){return x.trim();});
            for(var i=0;i+2<ls.length+1 && i<ls.length;i++){
              if(/^1 /.test(ls[i]) && /^2 /.test(ls[i+1]||'')){ var rec=twolineToRec(ls[i], ls[i+1]); if(rec){ satRecs[id]=rec; tleState.live=true; } break; }
            }
            finish();
          })
          .catch(function(){ clearTimeout(to); finish(); });
      });
  });
}

/* ---------- Milky Way (galactic plane, real geometry) ----------
   The band is the galactic equator converted from galactic coordinates
   (l, b) to equatorial J2000 with the standard rotation matrix, so it
   crosses the dome exactly where the real Milky Way runs tonight.
   Brightness follows the real profile: brilliant toward the galactic
   centre (Sagittarius), a second swell in Cygnus, faint at the anticentre. */
function galToEq(lDeg, bDeg){
  var l=lDeg*Math.PI/180, b=bDeg*Math.PI/180;
  var x=Math.cos(b)*Math.cos(l), y=Math.cos(b)*Math.sin(l), z=Math.sin(b);
  var ex=-0.0548755604*x + 0.4941094279*y - 0.8676661490*z;
  var ey=-0.8734370902*x - 0.4448296300*y - 0.1980763734*z;
  var ez=-0.4838350155*x + 0.7469822445*y + 0.4559837762*z;
  return [mod360(Math.atan2(ey, ex)*180/Math.PI), Math.asin(Math.max(-1, Math.min(1, ez)))*180/Math.PI];
}
function mwBright(l){
  function dCirc(a, b){ var d=Math.abs(a-b)%360; return d>180? 360-d : d; }
  var dc=dCirc(l, 0), dcy=dCirc(l, 80);
  return Math.min(1, 0.30 + 0.85*Math.exp(-(dc*dc)/(2*52*52)) + 0.34*Math.exp(-(dcy*dcy)/(2*26*26)));
}
var mwSpine=[], mwDust=[];
(function buildMilkyWay(){
  for(var l=0; l<360; l+=3){
    var eq=galToEq(l, 0);
    mwSpine.push({ra:eq[0], dec:eq[1], w:mwBright(l), alt:-90, az:0});
  }
  var s=1234567;
  function rnd(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }
  function gauss(){ var u=0, v=0; while(!u) u=rnd(); while(!v) v=rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v); }
  for(var i=0; i<750; i++){
    var l2=rnd()*360, b2=Math.max(-13, Math.min(13, gauss()*4.0));
    if(rnd()>mwBright(l2)) continue;              /* density follows the glow */
    var eq2=galToEq(l2, b2);
    mwDust.push({ra:eq2[0], dec:eq2[1], a:0.25+0.75*rnd(), alt:-90, az:0});
  }
})();
/* ground skyline: height above the horizon in degrees, a function of azimuth.
   Layered ridges + a per-cell tree line + a few building blocks, so the dome
   stands in a place instead of floating over a glowing ruler line. */
function silh(az){
  var hills=1.05 + 0.75*Math.sin(az*0.040+1.7) + 0.5*Math.sin(az*0.093+0.4) + 0.3*Math.sin(az*0.21+2.9);
  var cell=Math.floor(az/3), f=(az-cell*3)/3;
  function cellH(c){ var x=Math.sin(c*127.1)*43758.5453; return x-Math.floor(x); }
  var tree=(cellH(cell)*(1-f)+cellH(cell+1)*f)*1.5;
  var h=hills+tree;
  var blocks=[[38,52,3.9],[131,140,3.2],[205,214,4.3],[318,330,3.5]];
  for(var i=0;i<blocks.length;i++){ if(az>=blocks[i][0] && az<=blocks[i][1]) h=Math.max(h, blocks[i][2]); }
  return Math.max(0.35, Math.min(4.6, h));
}

/* ---------- sky rendering ---------- */
var canvas=$('skyCanvas'), ctx=canvas.getContext('2d');
var starGlowSprite=(function(){
  var cv=document.createElement('canvas'); cv.width=64; cv.height=64;
  var c=cv.getContext('2d');
  var rg=c.createRadialGradient(32,32,0,32,32,32);
  rg.addColorStop(0,'rgba(235,242,255,0.9)');
  rg.addColorStop(0.25,'rgba(200,218,255,0.38)');
  rg.addColorStop(1,'rgba(180,200,255,0)');
  c.fillStyle=rg; c.fillRect(0,0,64,64);
  return cv;
})();
var view={az:180, alt:28, fov:90};
var targetView={az:180, alt:28};
var holdMode=false, sensorOK=false;
var hitTargets=[];
function resizeCanvas(){
  var r=canvas.parentElement.getBoundingClientRect();
  var dpr=Math.min(window.devicePixelRatio||1, 2);
  canvas.width=Math.max(50, Math.round(r.width*dpr));
  canvas.height=Math.max(50, Math.round(r.height*dpr));
}
window.addEventListener('resize', resizeCanvas);
function vec(alt, az){ var a=alt*Math.PI/180, z=az*Math.PI/180;
  return [Math.cos(a)*Math.sin(z), Math.cos(a)*Math.cos(z), Math.sin(a)]; }
function project(alt, az, basis){
  var p=vec(alt, az);
  var x=p[0]*basis.r[0]+p[1]*basis.r[1]+p[2]*basis.r[2];
  var y=p[0]*basis.u[0]+p[1]*basis.u[1]+p[2]*basis.u[2];
  var z=p[0]*basis.f[0]+p[1]*basis.f[1]+p[2]*basis.f[2];
  if(z<0.03) return null;
  return [basis.cx + x/z*basis.scale, basis.cy - y/z*basis.scale, z];
}
function drawSky(){
  var W=canvas.width, H=canvas.height; if(!W) return;
  var now=new Date();
  if(skyDirty || now.getTime()-lastCompute>20000) computeSky(now);
  if(now.getTime()-lastSatCompute>600) computeSats(now);
  skyDirty=false;
  /* smooth view toward target (sensor mode / inertia) */
  var daz=((targetView.az-view.az+540)%360)-180;
  view.az=mod360(view.az+daz*0.18);
  view.alt+=(targetView.alt-view.alt)*0.18;
  if(view.alt>89) view.alt=89; if(view.alt<-20) view.alt=-20;
  var f=vec(view.alt, view.az);
  var r=[f[1], -f[0], 0]; var rl=Math.hypot(r[0],r[1]);
  if(rl<1e-4){ r=[1,0,0]; } else { r=[r[0]/rl, r[1]/rl, 0]; }
  var u=[r[1]*f[2]-r[2]*f[1], r[2]*f[0]-r[0]*f[2], r[0]*f[1]-r[1]*f[0]];
  var basis={f:f, r:r, u:u, cx:W/2, cy:H/2, scale:(H/2)/Math.tan(view.fov*Math.PI/360)};
  /* background: a dome, not a backdrop — the shading is anchored to altitude
     (zenith / mid-sky / horizon projected at the view azimuth), so the colours
     travel with the view and the sky reads as a sphere around the observer */
  var dayF=Math.max(0, Math.min(1, (sunAltNow+12)/18)); /* 0 night .. 1 day-ish */
  function mixc(c1, c2, f){
    return 'rgb('+Math.round(c1[0]+(c2[0]-c1[0])*f)+','+Math.round(c1[1]+(c2[1]-c1[1])*f)+','+Math.round(c1[2]+(c2[2]-c1[2])*f)+')';
  }
  function scrY(altDeg){
    var pr=project(altDeg, view.az, basis);
    return pr? pr[1] : null;
  }
  var yZ=scrY(90), yM=scrY(38), yH=scrY(0);
  var pZ=yZ===null? -0.6 : Math.max(-1.5, Math.min(2.5, yZ/H));
  var pM=yM===null? (pZ+1)/2 : Math.max(-1.5, Math.min(2.5, yM/H));
  var pH=yH===null? 1.6 : Math.max(-1.5, Math.min(2.5, yH/H));
  var g=ctx.createLinearGradient(0, Math.min(pZ, pM, pH)*H, 0, Math.max(pZ, pM, pH)*H);
  var stops=[[pZ, mixc([1,2,10], [23,52,110], dayF)], [pM, mixc([5,9,28], [46,84,140], dayF)], [pH, mixc([13,20,40], [96,128,175], dayF)]];
  stops.sort(function(a, b){ return a[0]-b[0]; });
  var span=Math.max(0.001, stops[2][0]-stops[0][0]);
  stops.forEach(function(st){ g.addColorStop(Math.max(0, Math.min(1, (st[0]-stops[0][0])/span)), st[1]); });
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  var fadeSky=Math.max(0.18, 1-dayF*0.75);
  /* Milky Way: dust first, then the glowing spine over it */
  var di, dp2, da;
  for(di=0; di<mwDust.length; di++){
    dp2=mwDust[di]; if(dp2.alt<0) continue;
    var prd=project(dp2.alt, dp2.az, basis); if(!prd) continue;
    da=dp2.a * fadeSky * Math.min(1, (dp2.alt+2)/9) * 0.5;
    if(da<0.02) continue;
    ctx.beginPath(); ctx.arc(prd[0], prd[1], Math.max(0.8, W/620), 0, 6.2832);
    ctx.fillStyle='rgba(205,218,245,'+da.toFixed(3)+')'; ctx.fill();
  }
  ctx.lineCap='round'; ctx.lineJoin='round';
  /* one continuous path per run and pass: per-segment strokes bead where the
     round caps overlap, a single joined path keeps the glow even */
  for(var pass=0; pass<3; pass++){
    var lw=[W/13, W/26, W/60][pass], la=[0.05, 0.09, 0.16][pass];
    var runW=[], runMinAlt=99, runWSum=0, inRun=false;
    function flushRun(){
      if(runW.length>=2){
        var runA=la * (runWSum/runW.length) * fadeSky * Math.min(1, (runMinAlt+3)/10);
        if(runA>=0.008){
          ctx.beginPath();
          ctx.moveTo(runW[0][0], runW[0][1]);
          for(var ri=1; ri<runW.length; ri++) ctx.lineTo(runW[ri][0], runW[ri][1]);
          ctx.strokeStyle='rgba(196,210,240,'+runA.toFixed(3)+')'; ctx.lineWidth=lw; ctx.stroke();
        }
      }
      inRun=false; runW=[]; runMinAlt=99; runWSum=0;
    }
    for(di=0; di<mwSpine.length; di++){
      var m1=mwSpine[di];
      var q1=(m1.alt>=-2)? project(m1.alt, m1.az, basis) : null;
      if(!q1){ flushRun(); continue; }
      if(inRun && runW.length){
        var lp=runW[runW.length-1];
        if(Math.abs(q1[0]-lp[0])>W*0.75 || Math.abs(q1[1]-lp[1])>H*0.75) flushRun(); /* wrap seam */
      }
      runW.push([q1[0], q1[1]]);
      runWSum+=m1.w;
      if(m1.alt<runMinAlt) runMinAlt=m1.alt;
      inRun=true;
    }
    flushRun();
  }
  /* horizon glow: two soft bands hugging the horizon line */
  function horizonBand(altBot, altTop, col, alpha){
    ctx.beginPath();
    var started=false, i;
    var topPts=[], botPts=[];
    for(i=0; i<=360; i+=3){
      var pt=project(altTop, i, basis), pb=project(altBot, i, basis);
      if(pt && pb){ topPts.push(pt); botPts.push(pb); }
    }
    if(topPts.length<3) return;
    ctx.moveTo(topPts[0][0], topPts[0][1]);
    for(i=1;i<topPts.length;i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
    for(i=botPts.length-1;i>=0;i--) ctx.lineTo(botPts[i][0], botPts[i][1]);
    ctx.closePath();
    ctx.fillStyle='rgba('+col+','+(alpha*(1-dayF*0.45)).toFixed(3)+')'; ctx.fill();
    void started;
  }
  horizonBand(8, 24, '110,150,215', 0.10);
  horizonBand(0, 8, '130,170,225', 0.13);
  /* horizon fill (ground) */
  var horizonPts=[];
  for(var az2=0; az2<=360; az2+=2){ var hp=project(0, az2, basis); if(hp) horizonPts.push(hp); }
  if(horizonPts.length>2){
    ctx.beginPath();
    ctx.moveTo(horizonPts[0][0], horizonPts[0][1]);
    for(var i=1;i<horizonPts.length;i++) ctx.lineTo(horizonPts[i][0], horizonPts[i][1]);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fillStyle='rgba(4,4,9,0.94)'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(horizonPts[0][0], horizonPts[0][1]);
    for(var j=1;j<horizonPts.length;j++) ctx.lineTo(horizonPts[j][0], horizonPts[j][1]);
    ctx.strokeStyle='rgba(127,212,255,0.4)'; ctx.lineWidth=Math.max(1, W/500); ctx.stroke();
  }
  /* ground skyline silhouette along the horizon */
  var silPts=[];
  for(var az3=0; az3<=360; az3+=2){ var sp=project(silh(az3), az3, basis); if(sp) silPts.push(sp); }
  if(silPts.length>2){
    ctx.beginPath();
    ctx.moveTo(silPts[0][0], silPts[0][1]);
    for(var k2=1;k2<silPts.length;k2++) ctx.lineTo(silPts[k2][0], silPts[k2][1]);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fillStyle='rgba(3,3,8,0.98)'; ctx.fill();
  }
  hitTargets=[];
  var fade=Math.max(0.18, 1-dayF*0.75);
  var cwPx=canvas.clientWidth||W, dprS=W/cwPx;
  var fConst=Math.round(Math.max(11, Math.min(17, cwPx/30))*dprS);
  var fBody=Math.round(Math.max(11, Math.min(16, cwPx/32))*dprS);
  var fSmall=Math.round(Math.max(10, Math.min(13, cwPx/38))*dprS);
  var fCard=Math.round(Math.max(13, Math.min(19, cwPx/30))*dprS);
  /* stars */
  var i2, s2;
  for(i2=0;i2<SKY.stars.length;i2++){
    var alt=starPos[i2*2]; if(alt<-0.5) continue; /* below the skyline is ground, not sky */
    var pr=project(alt, starPos[i2*2+1], basis); if(!pr) continue;
    s2=SKY.stars[i2];
    var rad=Math.max(0.5, (3.1-0.5*s2[3]))*(W/700+0.55);
    var a=Math.max(0.06, Math.min(1, (1.15-0.16*s2[3]))) * fade * Math.min(1, (alt+3)/6);
    if(s2[3]<1.8){ /* bright stars get a soft glow halo, like the eye sees */
      var gs=rad*7;
      ctx.globalAlpha=Math.min(0.85, a*1.15);
      ctx.drawImage(starGlowSprite, pr[0]-gs/2, pr[1]-gs/2, gs, gs);
      ctx.globalAlpha=1;
    }
    ctx.beginPath(); ctx.arc(pr[0], pr[1], rad, 0, 6.2832);
    ctx.fillStyle='rgba(235,240,255,'+a.toFixed(3)+')'; ctx.fill();
  }
  /* constellation lines: only constellations whose anchor is up glow */
  constList.forEach(function(c){
    var lines=SKY.lines[c.abbr]; if(!lines) return;
    var up=c._alt>-6; if(!up) return;
    var strong=c._alt>0;
    ctx.strokeStyle=strong? 'rgba(232,179,75,0.55)' : 'rgba(232,179,75,0.13)';
    ctx.lineWidth=Math.max(1, W/640);
    lines.forEach(function(seg){
      ctx.beginPath(); var started=false, prevAlt=99, prevAz=0, prevPr=null;
      function crossPt(alt1, az1, alt2, az2){
        /* point where the segment crosses alt=-0.5 (the skyline cut) */
        var f=(alt1+0.5)/Math.max(0.0001, alt1-alt2);
        var dAz=((az2-az1+540)%360)-180;
        return project(alt1+(alt2-alt1)*f, az1+dAz*f, basis);
      }
      seg.forEach(function(p){
        var pp=A.precess(mod360(p[0])/15, p[1], now);
        var aa=A.altAz(pp.ra, pp.dec, now, OBS.lat, OBS.lon);
        var pr=project(aa.alt, aa.az, basis);
        if(!pr){ started=false; prevAlt=aa.alt; prevAz=aa.az; prevPr=null; return; }
        /* figure lines stop at the skyline instead of crossing the ground */
        if(aa.alt<-0.5 && prevAlt<-0.5){ started=false; }
        else if(aa.alt<-0.5 && started && prevPr){
          var cp=crossPt(prevAlt, prevAz, aa.alt, aa.az);
          if(cp) ctx.lineTo(cp[0], cp[1]);
          started=false;
        }
        else if(aa.alt>=-0.5 && prevAlt<-0.5 && prevPr){
          var cp2=crossPt(prevAlt, prevAz, aa.alt, aa.az);
          if(cp2){ ctx.moveTo(cp2[0], cp2[1]); ctx.lineTo(pr[0], pr[1]); started=true; }
          else { ctx.moveTo(pr[0], pr[1]); started=true; }
        }
        else if(!started){ ctx.moveTo(pr[0], pr[1]); started=true; }
        else ctx.lineTo(pr[0], pr[1]);
        prevAlt=aa.alt; prevAz=aa.az; prevPr=pr;
      });
      ctx.stroke();
    });
    if(strong){
      var ap=project(c._alt, c._az, basis);
      if(ap){
        ctx.font='600 '+fConst+'px sans-serif';
        ctx.fillStyle='rgba(255,217,122,0.92)';
        ctx.textAlign='center';
        ctx.fillText(L(c.names), ap[0], ap[1]-8);
        hitTargets.push({x:ap[0], y:ap[1], r:34, ref:{kind:'const', id:c.abbr}});
      }
    }
  });
  /* DSO markers */
  CONTENT.dsos.forEach(function(d){
    var dp=dsoPosCache[d.id]; if(!dp || dp.alt<0) return;
    var pr=project(dp.alt, dp.az, basis); if(!pr) return;
    ctx.beginPath(); ctx.arc(pr[0], pr[1], Math.max(3, W/160), 0, 6.2832);
    ctx.strokeStyle='rgba(160,220,255,0.75)'; ctx.lineWidth=1.2; ctx.stroke();
    ctx.font=fSmall+'px sans-serif'; ctx.fillStyle='rgba(190,228,255,0.85)';
    ctx.textAlign='left'; ctx.fillText(d.id==='Hyades'?'Mel 25':d.id, pr[0]+7, pr[1]+3);
    hitTargets.push({x:pr[0], y:pr[1], r:22, ref:{kind:'dso', id:d.id}});
  });
  /* bodies */
  BODY_ORDER.forEach(function(id){
    var bp=bodyPosCache[id]; if(!bp || bp.alt<-1) return;
    var pr=project(bp.alt, bp.az, basis); if(!pr) return;
    var col=BODY_COLORS[id];
    var rad=id==='sun'? Math.max(10, W/38) : id==='moon'? Math.max(8, W/48) : Math.max(3.2, W/150);
    if(id==='sun'){
      var gg=ctx.createRadialGradient(pr[0],pr[1],0,pr[0],pr[1],rad*3.4);
      gg.addColorStop(0,'rgba(255,190,90,0.85)'); gg.addColorStop(1,'rgba(255,190,90,0)');
      ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(pr[0],pr[1],rad*3.4,0,6.2832); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(pr[0], pr[1], rad, 0, 6.2832); ctx.fillStyle=col; ctx.fill();
    if(id==='moon'){
      /* phase shadow: dark offset circle toward the unlit side.
         Waxing (sun east of moon in RA terms => elong>0) lights the west/right side for N observers;
         approximate with elongation sign from sun/moon RA difference. */
      var elong=((bodyPosCache.sun.ra - bp.ra + 36)%24)-12; /* hours; >0: sun west of moon (waxing) */
      var k=bp.illum||0, off=(1-k)*rad*1.55;
      ctx.save();
      ctx.beginPath(); ctx.arc(pr[0], pr[1], rad, 0, 6.2832); ctx.clip();
      ctx.beginPath();
      ctx.arc(pr[0] + (elong>=0? -off: off), pr[1], rad*1.02, 0, 6.2832);
      ctx.fillStyle='rgba(4,6,14,0.88)'; ctx.fill();
      ctx.restore();
    }
    if(id==='saturn'){
      ctx.beginPath(); ctx.ellipse(pr[0], pr[1], rad*2.1, rad*0.62, -0.32, 0, 6.2832);
      ctx.strokeStyle='rgba(227,207,158,0.85)'; ctx.lineWidth=Math.max(1.2, rad*0.3); ctx.stroke();
    }
    ctx.font='600 '+fBody+'px sans-serif';
    ctx.fillStyle='rgba(240,244,255,0.95)'; ctx.textAlign='center';
    ctx.fillText(L(bodiesById[id].names), pr[0], pr[1]-rad-6);
    hitTargets.push({x:pr[0], y:pr[1], r:Math.max(20, rad+8), ref:{kind:'body', id:id}});
  });
  /* satellites */
  Object.keys(satPosCache).forEach(function(id){
    if(id==='jwst') return;
    var sp=satPosCache[id]; if(!sp || sp.alt<0) return;
    var pr=project(sp.alt, sp.az, basis); if(!pr) return;
    ctx.save(); ctx.translate(pr[0], pr[1]); ctx.rotate(0.6);
    ctx.fillStyle='rgba(160,255,200,0.95)';
    var sz=Math.max(3.5, W/170); ctx.fillRect(-sz, -sz*0.36, sz*2, sz*0.72);
    ctx.restore();
    ctx.font=fSmall+'px sans-serif'; ctx.fillStyle='rgba(190,255,215,0.9)';
    ctx.textAlign='left'; ctx.fillText(satsById[id]? shortSatName(id): id, pr[0]+8, pr[1]+3);
    hitTargets.push({x:pr[0], y:pr[1], r:20, ref:{kind:'sat', id:id}});
  });
  /* cardinal points */
  ctx.font='700 '+fCard+'px sans-serif'; ctx.textAlign='center';
  [['dirN',0],['dirE',90],['dirS',180],['dirW',270]].forEach(function(cd){
    var pr=project(7.5, cd[1], basis); if(!pr) return; /* floats above the skyline */
    ctx.fillStyle='rgba(127,212,255,0.95)';
    ctx.fillText(t(cd[0]), pr[0], Math.min(pr[1]-8, H-10));
  });
  requestAnimationFrame(drawSky);
}
function shortSatName(id){ return {iss:'ISS', css:'CSS', hst:'Hubble', starlink:'Starlink'}[id]||id; }

/* ---------- sky interaction ---------- */
var drag=null, moved=0;
function ptrPos(e){ var r=canvas.getBoundingClientRect(); return [ (e.clientX-r.left), (e.clientY-r.top) ]; }
canvas.addEventListener('pointerdown', function(e){
  drag={x:e.clientX, y:e.clientY, az:targetView.az, alt:targetView.alt}; moved=0;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', function(e){
  if(!drag) return;
  var dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  moved=Math.max(moved, Math.abs(dx)+Math.abs(dy));
  if(holdMode) return;
  var k=view.fov/canvas.clientHeight;
  targetView.az=mod360(drag.az + dx*k);
  targetView.alt=Math.max(-15, Math.min(88, drag.alt + dy*k));
});
canvas.addEventListener('pointerup', function(e){
  if(drag && moved<7){
    var p=ptrPos(e), dpr=canvas.width/canvas.clientWidth;
    var px=p[0]*dpr, py=p[1]*dpr, best=null, bd=1e9;
    hitTargets.forEach(function(h){ var d=Math.hypot(h.x-px, h.y-py); if(d<h.r*dpr+10 && d<bd){ bd=d; best=h; } });
    if(best) openDetail(best.ref);
  }
  drag=null;
});
canvas.addEventListener('wheel', function(e){
  e.preventDefault();
  view.fov=Math.max(28, Math.min(110, view.fov + (e.deltaY>0? 5: -5)));
}, {passive:false});
/* Touch: a gesture that starts on the sky belongs to the sky. Browsers that
   ignore touch-action would otherwise take the gesture over for page
   scrolling (and cancel the pointer stream), so cancel the native touch
   handling on the canvas itself. Pointer events (drag / tap) still fire. */
canvas.addEventListener('touchstart', function(e){ e.preventDefault(); }, {passive:false});
canvas.addEventListener('touchmove', function(e){ e.preventDefault(); }, {passive:false});
canvas.addEventListener('pointercancel', function(){ drag=null; });

/* ---------- hold-up (sensor) mode ---------- */
var holdBtn=$('holdBtn'), skyMsg=$('skyMsg');
var lastOrientAt=0, orientWatch=null;
var lastSkyMsgKey=null, skyMsgTimer=null;
function showSkyMsg(key){
  lastSkyMsgKey=key; skyMsg.textContent=t(key); skyMsg.hidden=false;
  if(skyMsgTimer) clearTimeout(skyMsgTimer);
  skyMsgTimer=setTimeout(hideSkyMsg, 9000);
}
function hideSkyMsg(){ skyMsg.hidden=true; lastSkyMsgKey=null; if(skyMsgTimer) clearTimeout(skyMsgTimer); }
function onOrient(e){
  var az=null, alt=null;
  if(typeof e.webkitCompassHeading==='number' && !isNaN(e.webkitCompassHeading)){
    az=e.webkitCompassHeading;
  }
  if(e.alpha!=null){
    /* build direction the back of the phone faces, W3C earth frame (x east, y north, z up) */
    var a=e.alpha*Math.PI/180, b=(e.beta||0)*Math.PI/180, g=(e.gamma||0)*Math.PI/180;
    /* R = Rz(a) Rx(b) Ry(g); view dir = R * (0,0,-1) */
    var cb=Math.cos(b), sb=Math.sin(b), cg=Math.cos(g), sg=Math.sin(g), ca=Math.cos(a), sa=Math.sin(a);
    /* Ry(g)*(0,0,-1) = (-sg*? ) compute stepwise */
    var v=[-sg*0 + 0, 0, -1]; /* placeholder replaced below */
    v=[ Math.sin(g)*1*0 - Math.cos(g)*0, 0, 0];
    /* do it with explicit matrices */
    var Ry=[[cg,0,sg],[0,1,0],[-sg,0,cg]];
    var Rx=[[1,0,0],[0,cb,-sb],[0,sb,cb]];
    var Rz=[[ca,-sa,0],[sa,ca,0],[0,0,1]];
    function mv(M,x){ return [M[0][0]*x[0]+M[0][1]*x[1]+M[0][2]*x[2], M[1][0]*x[0]+M[1][1]*x[1]+M[1][2]*x[2], M[2][0]*x[0]+M[2][1]*x[1]+M[2][2]*x[2]]; }
    var dir=mv(Rz, mv(Rx, mv(Ry, [0,0,-1])));
    if(az===null) az=mod360(Math.atan2(dir[0], dir[1])*180/Math.PI);
    alt=Math.asin(Math.max(-1, Math.min(1, dir[2])))*180/Math.PI;
    /* screen orientation compensation for azimuth when landscape */
    var so=(screen.orientation && screen.orientation.angle) || window.orientation || 0;
    if(so===90 || so===-90){ /* landscape: fall back to beta/gamma blend */
      alt=Math.asin(Math.max(-1,Math.min(1,dir[2])))*180/Math.PI;
    }
  }
  if(az===null || alt===null) return;
  lastOrientAt=Date.now();
  targetView.az=az; targetView.alt=Math.max(-10, Math.min(89, alt));
}
function startHold(){
  function begin(){
    window.addEventListener('deviceorientation', onOrient, true);
    holdMode=true; sensorOK=false; lastOrientAt=0;
    holdBtn.textContent=t('holdUpStop'); holdBtn.classList.add('active');
    orientWatch=setTimeout(function(){
      if(!lastOrientAt){ stopHold(); showSkyMsg('sensorFallback'); }
    }, 1800);
  }
  hideSkyMsg();
  if(typeof DeviceOrientationEvent!=='undefined' && typeof DeviceOrientationEvent.requestPermission==='function'){
    showSkyMsg('sensorAsk');
    DeviceOrientationEvent.requestPermission().then(function(res){
      if(res==='granted'){ hideSkyMsg(); begin(); }
      else { showSkyMsg('sensorFallback'); }
    }).catch(function(){ showSkyMsg('sensorFallback'); });
  } else if(typeof DeviceOrientationEvent!=='undefined'){
    begin();
  } else {
    showSkyMsg('sensorFallback');
  }
}
function stopHold(){
  window.removeEventListener('deviceorientation', onOrient, true);
  holdMode=false;
  if(orientWatch) clearTimeout(orientWatch);
  holdBtn.textContent=t('holdUp'); holdBtn.classList.remove('active');
}
holdBtn.addEventListener('click', function(){ if(holdMode) { stopHold(); hideSkyMsg(); } else startHold(); });

/* ---------- star plates (tiles & detail) ---------- */
function makePlate(draw, size){
  var cv=document.createElement('canvas'); cv.width=size||220; cv.height=size||220;
  var c=cv.getContext('2d');
  var g=c.createRadialGradient(cv.width/2, cv.height/2, 8, cv.width/2, cv.height/2, cv.width/1.3);
  g.addColorStop(0,'#0a1030'); g.addColorStop(1,'#04060f');
  c.fillStyle=g; c.fillRect(0,0,cv.width,cv.height);
  draw(c, cv.width);
  return cv;
}
/* ----- constellation art overlay: classical atlas figures, detail plate only ----- */
var ART_ON=true; try{ ART_ON=localStorage.getItem('cosmos-art')!=='0'; }catch(e){}
var ART_CACHE={};
function artReady(abbr){ var im=ART_CACHE[abbr]; return !!(im && im.complete && im.naturalWidth); }
function loadArt(abbr, cb){
  if(ART_CACHE[abbr]){ if(artReady(abbr)) cb(); return; }
  var im=new Image();
  im.onload=function(){ cb(); };
  im.src='art/'+abbr.toLowerCase()+'.png';
  ART_CACHE[abbr]=im;
}
function plateConst(abbr, detail){
  var c=constMap[abbr]; if(!c) return makePlate(function(){});
  var stars=(starsByCon[abbr]||[]).slice();
  var lines=SKY.lines[abbr]||[];
  var ras=[], decs=[];
  lines.forEach(function(seg){ seg.forEach(function(p){ ras.push(mod360(p[0])); decs.push(p[1]); }); });
  stars.forEach(function(s){ ras.push(mod360(s[1])); decs.push(s[2]); });
  if(!ras.length) ras=[c.anchorRa], decs=[c.anchorDec];
  /* unwrap RA around anchor */
  function uw(r){ var d=r-c.anchorRa; while(d>180)d-=360; while(d<-180)d+=360; return d; }
  var xs=ras.map(function(r){ return uw(r)*Math.cos(c.anchorDec*Math.PI/180); });
  var minX=Math.min.apply(null,xs), maxX=Math.max.apply(null,xs);
  var minY=Math.min.apply(null,decs), maxY=Math.max.apply(null,decs);
  var span=Math.max(maxX-minX, maxY-minY, 4);
  var cv=makePlate(function(g, S){
    var pad=S*0.1, sc=(S-2*pad)/span;
    function XY(r, d){ return [pad+(uw(r)*Math.cos(c.anchorDec*Math.PI/180)-minX)*sc, S-(pad+(d-minY)*sc)]; }
    if(detail && ART_ON && window.CONST_ART && CONST_ART[abbr] && artReady(abbr)){
      var aw=(maxX-minX)*sc, ah=(maxY-minY)*sc, im=ART_CACHE[abbr], ia=im.naturalWidth/im.naturalHeight;
      var dw=aw, dh=aw/ia; if(dh>ah){ dh=ah; dw=ah*ia; }
      var k=CONST_ART[abbr]; if(typeof k==='number' && k>0 && k!==1){ dw*=k; dh*=k; }
      g.drawImage(im, pad+(aw-dw)/2, S-pad-(ah+dh)/2, dw, dh);
    }
    g.strokeStyle='rgba(232,179,75,0.75)'; g.lineWidth=Math.max(1, S/160);
    lines.forEach(function(seg){ g.beginPath(); seg.forEach(function(p,i){ var xy=XY(p[0],p[1]); i?g.lineTo(xy[0],xy[1]):g.moveTo(xy[0],xy[1]); }); g.stroke(); });
    stars.forEach(function(s){
      var xy=XY(s[1], s[2]); var r=Math.max(0.7, (3.4-0.55*s[3]))*S/220;
      g.beginPath(); g.arc(xy[0], xy[1], r, 0, 6.2832); g.fillStyle='rgba(240,245,255,0.95)'; g.fill();
    });
    /* faint background stars */
    for(var i=0;i<26;i++){ var x=((i*67)%S), y=((i*97)%S); g.fillStyle='rgba(200,215,255,0.25)'; g.fillRect(x,y,1.3,1.3); }
  });
  if(detail && ART_ON && window.CONST_ART && CONST_ART[abbr] && !artReady(abbr)){
    loadArt(abbr, function(){
      if(cv.isConnected && ART_ON){ var f=plateConst(abbr, true); f.className='plate-lg'; cv.replaceWith(f); }
    });
  }
  return cv;
}
function plateDSO(d){
  return makePlate(function(g, S){
    var cx=S/2, cy=S/2;
    for(var i=0;i<70;i++){
      var x=((i*53+d.ra*7)%S), y=((i*89+d.dec*5)%S);
      g.fillStyle='rgba(210,225,255,'+(0.12+((i*29)%50)/90)+')';
      var r=0.6+((i*13)%16)/9; g.beginPath(); g.arc(x,y,r,0,6.2832); g.fill();
    }
    var col={s:'#cfd8ff',e:'#ffe1b0',i:'#cfd8ff',gc:'#ffe9c0',oc:'#bcd8ff',pn:'#a8ffd8',snr:'#ffb0a0',sfr:'#a8e6ff'}[d.type]||'#dfe8ff';
    var gg=g.createRadialGradient(cx,cy,1,cx,cy,S*0.2);
    gg.addColorStop(0,col); gg.addColorStop(1,'rgba(0,0,0,0)');
    g.globalAlpha=0.85; g.fillStyle=gg;
    g.beginPath(); g.arc(cx,cy,S*0.2,0,6.2832); g.fill(); g.globalAlpha=1;
    g.strokeStyle='rgba(160,220,255,0.9)'; g.lineWidth=1.4;
    g.beginPath(); g.arc(cx,cy,S*0.055,0,6.2832); g.stroke();
  });
}
function plateBody(id){
  var col=BODY_COLORS[id];
  return makePlate(function(g, S){
    for(var i=0;i<40;i++){ g.fillStyle='rgba(210,225,255,'+(0.1+((i*31)%40)/110)+')'; g.fillRect((i*61)%S,(i*83)%S,1.4,1.4); }
    var cx=S/2, cy=S/2, r=S*0.26;
    if(id==='sun'){
      var gg=g.createRadialGradient(cx,cy,2,cx,cy,r*2.6);
      gg.addColorStop(0,'rgba(255,200,100,0.95)'); gg.addColorStop(0.35,'rgba(255,170,60,0.5)'); gg.addColorStop(1,'rgba(255,150,40,0)');
      g.fillStyle=gg; g.beginPath(); g.arc(cx,cy,r*2.6,0,6.2832); g.fill();
    }
    var rg=g.createRadialGradient(cx-r*0.4, cy-r*0.4, r*0.15, cx, cy, r);
    rg.addColorStop(0,'#ffffff'); rg.addColorStop(0.25,col); rg.addColorStop(1,'#141428');
    g.fillStyle=rg; g.beginPath(); g.arc(cx,cy,r,0,6.2832); g.fill();
    if(id==='moon'){
      var now=new Date(); var mm=A.moonRaDec(now); var k=mm.illum;
      var sr=A.sunRaDec(now); var elong=((sr.ra-mm.ra+36)%24)-12;
      g.save(); g.beginPath(); g.arc(cx,cy,r,0,6.2832); g.clip();
      g.beginPath(); g.arc(cx+(elong>=0?-1:1)*(1-k)*r*1.5, cy, r*1.02, 0, 6.2832);
      g.fillStyle='rgba(5,7,16,0.9)'; g.fill(); g.restore();
    }
    if(id==='saturn'){
      g.beginPath(); g.ellipse(cx, cy, r*1.9, r*0.55, -0.32, 0, 6.2832);
      g.strokeStyle='rgba(227,207,158,0.9)'; g.lineWidth=r*0.22; g.stroke();
    }
    if(id==='jupiter'){
      g.save(); g.beginPath(); g.arc(cx,cy,r,0,6.2832); g.clip();
      g.fillStyle='rgba(160,90,50,0.35)';
      [-0.45,-0.1,0.3].forEach(function(o){ g.fillRect(cx-r, cy+o*r, r*2, r*0.16); });
      g.fillStyle='rgba(200,80,50,0.55)';
      g.beginPath(); g.ellipse(cx+r*0.3, cy+r*0.28, r*0.24, r*0.13, 0, 0, 6.2832); g.fill();
      g.restore();
    }
  });
}
function plateSat(id){
  return makePlate(function(g, S){
    for(var i=0;i<44;i++){ g.fillStyle='rgba(210,225,255,'+(0.1+((i*37)%40)/110)+')'; g.fillRect((i*59)%S,(i*91)%S,1.4,1.4); }
    g.strokeStyle='rgba(127,212,255,0.4)'; g.lineWidth=1.2;
    g.beginPath(); g.ellipse(S/2, S*1.28, S*0.62, S*0.5, 0, Math.PI*1.15, Math.PI*1.85); g.stroke();
    g.save(); g.translate(S/2, S*0.42);
    g.fillStyle='#cfd8ea'; g.strokeStyle='#8fa3c8'; g.lineWidth=1.4;
    if(id==='hst' || id==='jwst'){
      if(id==='jwst'){
        g.fillStyle='#e8b34b';
        g.beginPath(); g.moveTo(0,-S*0.1);
        for(var k=0;k<6;k++){ var an=k*Math.PI/3; g.lineTo(Math.cos(an)*S*0.09, Math.sin(an)*S*0.09); }
        g.closePath(); g.fill();
        g.fillStyle='rgba(220,225,240,0.9)';
        g.beginPath(); g.moveTo(-S*0.2, S*0.16); g.lineTo(S*0.2, S*0.16); g.lineTo(0, S*0.02); g.closePath(); g.fill();
      } else {
        g.fillRect(-S*0.05, -S*0.14, S*0.1, S*0.28);
        g.fillStyle='#7fa8d8'; g.fillRect(-S*0.3, -S*0.045, S*0.2, S*0.09); g.fillRect(S*0.1, -S*0.045, S*0.2, S*0.09);
      }
    } else if(id==='starlink'){
      g.fillRect(-S*0.045, -S*0.07, S*0.09, S*0.14);
      g.fillStyle='#7fa8d8'; g.fillRect(-S*0.05, -S*0.3, S*0.1, S*0.22);
    } else {
      g.fillRect(-S*0.16, -S*0.035, S*0.32, S*0.07);
      g.fillRect(-S*0.03, -S*0.1, S*0.06, S*0.2);
      g.fillStyle='#7fa8d8';
      g.fillRect(-S*0.34, -S*0.06, S*0.15, S*0.12); g.fillRect(S*0.19, -S*0.06, S*0.15, S*0.12);
      g.fillStyle='#e8b34b'; g.fillRect(-S*0.03, S*0.1, S*0.06, S*0.07);
    }
    g.restore();
  });
}

/* ---------- wall ---------- */
var shelf='const', query='', visOnly=false;
document.querySelectorAll('.shelf-tab').forEach(function(b){
  b.addEventListener('click', function(){
    shelf=b.getAttribute('data-shelf');
    document.querySelectorAll('.shelf-tab').forEach(function(x){ x.classList.toggle('active', x===b); });
    renderWall();
  });
});
$('searchBox').addEventListener('input', function(){ query=this.value.trim().toLowerCase(); renderWall(); });
$('visFilter').addEventListener('click', function(){
  visOnly=!visOnly; this.setAttribute('aria-pressed', visOnly?'true':'false'); renderWall();
});
function nameMatches(names, extra){
  if(!query) return true;
  var hay=[extra||''];
  Object.keys(names||{}).forEach(function(k){ hay.push(names[k]); });
  return hay.join(' ').toLowerCase().indexOf(query)>=0;
}
function tileEl(plate, name, meta, ref, dim, visNow){
  var b=document.createElement('button'); b.className='tile'+(dim?' dim':'');
  plate.className='plate'; b.appendChild(plate);
  var body=document.createElement('span'); body.className='tile-body';
  var n=document.createElement('span'); n.className='tile-name'; n.textContent=name;
  var m=document.createElement('span'); m.className='tile-meta'; m.textContent=meta;
  body.appendChild(n); body.appendChild(m);
  if(visNow){ var v=document.createElement('span'); v.className='vis-dot'; v.textContent=t('visibleNow'); body.appendChild(v); }
  b.appendChild(body);
  b.addEventListener('click', function(){ openDetail(ref); });
  return b;
}
function renderWall(){
  var wall=$('wall'); wall.innerHTML='';
  var now=new Date();
  if(now.getTime()-lastCompute>20000 || skyDirty) computeSky(now);
  var count=0;
  if(shelf==='const'){
    constList.forEach(function(c){
      if(!nameMatches(c.names, c.abbr+' '+c.gen)) return;
      var vis=c._alt>0;
      if(visOnly && !vis) return;
      var meta=fmt('rankOf',{n:c.rank})+' · '+c.area+' '+t('sqDeg');
      wall.appendChild(tileEl(plateConst(c.abbr), L(c.names), meta, {kind:'const', id:c.abbr}, !vis, vis));
      count++;
    });
  } else if(shelf==='bodies'){
    BODY_ORDER.forEach(function(id){
      var b=bodiesById[id];
      if(!nameMatches(b.names, id)) return;
      var bp=bodyPosCache[id]; var vis=bp && bp.alt>0;
      if(visOnly && !vis) return;
      var meta = id==='moon'? t('moonPhase') : (b.data.periodDays? b.data.periodDays+' '+t('days') : '');
      wall.appendChild(tileEl(plateBody(id), L(b.names), meta, {kind:'body', id:id}, !vis, vis));
      count++;
    });
    CONTENT.dsos.forEach(function(d){
      if(!nameMatches(d.names, d.id+' '+d.desig)) return;
      var dp=dsoPosCache[d.id]; var vis=dp && dp.alt>0;
      if(visOnly && !vis) return;
      var meta=L(TYPE_NAMES[DSO_TYPES[d.type]]) + ' · ' + t('magnitude') + ' ' + d.mag;
      wall.appendChild(tileEl(plateDSO(d), L(d.names), meta, {kind:'dso', id:d.id}, !vis, vis));
      count++;
    });
  } else {
    CONTENT.sats.forEach(function(s){
      if(!nameMatches(s.names, s.id)) return;
      var sp=satPosCache[s.id]; var vis=sp && sp.alt>0;
      if(visOnly && !vis && s.id!=='jwst') return;
      var meta=L(TYPE_NAMES[s.kind]) + (s.data.altKm? ' · ' + s.data.altKm + ' ' + t('km') : '');
      wall.appendChild(tileEl(plateSat(s.id), L(s.names), meta, {kind:'sat', id:s.id}, s.id==='jwst'? false: !vis, vis));
      count++;
    });
  }
  $('noResults').hidden=count>0;
}

/* ---------- detail ---------- */
var detailStack=[], currentDetail=null;
function openDetail(ref){ detailStack.push(ref); showDetail(ref, true); }
function showDetail(ref, pushed){
  currentDetail=ref;
  var overlay=$('detailOverlay'); overlay.hidden=false;
  document.body.style.overflow='hidden';
  $('detailBack').hidden=detailStack.length<=1;
  var body=$('detailBody'); body.innerHTML=''; body.scrollTop=0;
  var now=new Date();
  if(now.getTime()-lastCompute>15000) computeSky(now);
  computeSats(now);
  if(ref.kind==='const') buildConstDetail(body, constMap[ref.id], now);
  else if(ref.kind==='body') buildBodyDetail(body, bodiesById[ref.id], now);
  else if(ref.kind==='dso') buildDSODetail(body, dsosById[ref.id], now);
  else if(ref.kind==='sat') buildSatDetail(body, satsById[ref.id], now);
  $('overlayTitle').textContent=detailTitle(ref);
}
function detailTitle(ref){
  if(ref.kind==='const') return L(constMap[ref.id].names);
  if(ref.kind==='body') return L(bodiesById[ref.id].names);
  if(ref.kind==='dso') return L(dsosById[ref.id].names);
  return L(satsById[ref.id].names);
}
$('detailBack').addEventListener('click', function(){
  detailStack.pop();
  var prev=detailStack[detailStack.length-1];
  if(prev) showDetail(prev, false); else closeDetail();
});
$('detailClose').addEventListener('click', closeDetail);
function closeDetail(){
  detailStack=[]; currentDetail=null;
  $('detailOverlay').hidden=true;
  document.body.style.overflow='';
}
function el(tag, cls, text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
function factRow(table, k, v){ var tr=el('tr'); tr.appendChild(el('th','',k)); tr.appendChild(el('td','',v)); table.appendChild(tr); }
function sec(titleKey, text){
  var s=el('section','detail-sec'); s.appendChild(el('h3','',t(titleKey)));
  s.appendChild(el('p','',text)); return s;
}
function heroWith(plate, name, table){
  var wrap=el('div','detail-hero');
  plate.className='plate-lg'; wrap.appendChild(plate);
  var f=el('div','detail-facts'); f.appendChild(el('h2','',name)); f.appendChild(table);
  wrap.appendChild(f); return wrap;
}
function timeFmt(d){ if(!d) return '—'; return new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit'}).format(d); }
function tonightBlock(getRaDec, h0){
  var now=new Date();
  var cur=getRaDec(now);
  var aa=A.altAz(cur.ra, cur.dec, now, OBS.lat, OBS.lon);
  var rs=A.riseSet(getRaDec, now, OBS.lat, OBS.lon, h0||0);
  var s=el('section','detail-sec'); s.appendChild(el('h3','',t('tonight')));
  var tbl=el('table','fact-table');
  factRow(tbl, t('altitude'), aa.alt.toFixed(1)+'° · '+ (aa.alt>0? t('alwaysUp'): t('belowNow')));
  factRow(tbl, t('direction'), windName(aa.az)+' ('+Math.round(aa.az)+'°)');
  if(rs.neverSets) factRow(tbl, t('rise')+' / '+t('set'), t('circumpolar'));
  else if(rs.neverRises) factRow(tbl, t('rise')+' / '+t('set'), t('notVisibleTonight'));
  else {
    if(rs.rise) factRow(tbl, t('rise'), timeFmt(rs.rise));
    if(rs.transit) factRow(tbl, t('culmination'), timeFmt(rs.transit)+' · '+rs.maxAlt.toFixed(0)+'°');
    if(rs.set) factRow(tbl, t('set'), timeFmt(rs.set));
  }
  s.appendChild(tbl); return s;
}
function fixedRaDec(raH, dec){ return function(){ return {ra:raH, dec:dec}; }; }
function actionRow(buttons){
  var r=el('div','action-row');
  buttons.forEach(function(b){ r.appendChild(b); }); return r;
}
var viewerLoading=null;
function ensureViewer(cb){
  if(window.CosmosViewer) return cb();
  if(viewerLoading) return viewerLoading.push(cb);
  viewerLoading=[cb];
  var files=['three.min.js','gltf-loader.js','draco-loader.js','viewer3d.js'], i=0;
  (function next(){
    if(i>=files.length){ var cbs=viewerLoading; viewerLoading=null; cbs.forEach(function(f){ f(); }); return; }
    var s=document.createElement('script'); s.src=files[i++]; s.onload=next;
    s.onerror=next; document.head.appendChild(s);
  })();
}
function btn3d(ref, note){
  var b=el('button','action-btn', t('view3d'));
  b.addEventListener('click', function(){
    ensureViewer(function(){ if(window.CosmosViewer) window.CosmosViewer.open(ref, detailTitle(ref), note||''); });
  });
  return b;
}
function buildConstDetail(body, c, now){
  var tbl=el('table','fact-table');
  factRow(tbl, t('area'), c.area+' '+t('sqDeg')+' · '+fmt('rankOf',{n:c.rank}));
  var anchorPP=A.precess(c.anchorRa/15, c.anchorDec, now);
  factRow(tbl, t('season'), bestSeason(anchorPP.ra)+' '+t('seasonNote'));
  var hero=heroWith(plateConst(c.abbr, true), L(c.names), tbl);
  body.appendChild(hero);
  if(window.CONST_ART && CONST_ART[c.abbr]){
    var ab=el('button','art-toggle'+(ART_ON?' on':''), t('artToggle'));
    ab.setAttribute('aria-pressed', ART_ON?'true':'false');
    ab.addEventListener('click', function(){
      ART_ON=!ART_ON;
      try{ localStorage.setItem('cosmos-art', ART_ON?'1':'0'); }catch(e){}
      ab.classList.toggle('on', ART_ON); ab.setAttribute('aria-pressed', ART_ON?'true':'false');
      var old=hero.querySelector('canvas.plate-lg');
      if(old){ var f=plateConst(c.abbr, true); f.className='plate-lg'; old.replaceWith(f); }
    });
    hero.querySelector('.detail-facts').appendChild(ab);
  }
  body.appendChild(tonightBlock(fixedRaDec(anchorPP.ra, anchorPP.dec), 0));
  /* main stars */
  var s=el('section','detail-sec'); s.appendChild(el('h3','',t('mainStars')));
  var st=el('table','star-list');
  var head=el('tr'); [t('starName'), t('magnitude'), t('distance')].forEach(function(h){ head.appendChild(el('th','',h)); });
  st.appendChild(head);
  c.main.forEach(function(m){
    var tr=el('tr');
    tr.appendChild(el('td','', (m.name? m.name+' ' : '')+'('+m.desig+')'));
    tr.appendChild(el('td','', m.mag.toFixed(2)));
    tr.appendChild(el('td','', m.dist? (Math.round(m.dist)+' '+t('lightYears')) : '—'));
    st.appendChild(tr);
  });
  s.appendChild(st); body.appendChild(s);
  var cc=window.CONST_CONTENT[c.abbr];
  if(cc){
    body.appendChild(sec('myth', L(cc.myth)));
    var vsec=sec('astroView', L(cc.view)); body.appendChild(vsec);
    /* in-constellation DSO links */
    var rel=CONTENT.dsos.filter(function(d){ return d.con===c.abbr; });
    if(rel.length){
      var rs2=el('section','detail-sec'); rs2.appendChild(el('h3','',t('shelfBodies')));
      rel.forEach(function(d){
        var chip=el('button','link-chip', L(d.names));
        chip.addEventListener('click', function(){ openDetail({kind:'dso', id:d.id}); });
        rs2.appendChild(chip);
      });
      body.appendChild(rs2);
    }
  }
}
function bestSeason(raH){
  /* month of midnight culmination */
  var mIdx=Math.round((((raH+24-12)%24)/2 + 2.6))%12; /* rough: RA 0h -> late Mar */
  var d=new Date(2026, mIdx, 15);
  return new Intl.DateTimeFormat(lang, {month:'long'}).format(d);
}
function buildBodyDetail(body, b, now){
  var tbl=el('table','fact-table');
  var bp=bodyPosCache[b.id];
  if(bp){ factRow(tbl, t('magnitude'), bp.mag.toFixed(1)); factRow(tbl, t('distance'), b.id==='moon'? Math.round(bp.dist*149597870.7)+' '+t('km') : bp.dist.toFixed(2)+' '+t('au')); }
  if(b.data.radiusKm) factRow(tbl, t('radius'), b.data.radiusKm.toLocaleString()+' '+t('km'));
  if(b.data.distAU) factRow(tbl, t('distSun'), b.data.distAU+' '+t('au'));
  if(b.data.periodDays) factRow(tbl, t('periodDays'), b.data.periodDays+' '+t('days'));
  if(b.data.moons!=null) factRow(tbl, t('moons'), ''+b.data.moons);
  if(b.id==='moon' && bp){ factRow(tbl, t('illum'), Math.round((bp.illum||0)*100)+'%'); }
  body.appendChild(heroWith(plateBody(b.id), L(b.names), tbl));
  body.appendChild(tonightBlock(function(d){
    if(b.id==='moon'){ var mm=A.moonRaDec(d); var tp=A.moonTopo(mm, d, OBS.lat, OBS.lon); return tp; }
    return A.planetRaDec(b.id, d);
  }, b.id==='sun'? -0.833 : 0));
  body.appendChild(sec('fact', L(b.fact)));
  body.appendChild(sec('astroView', L(b.view)));
  body.appendChild(actionRow([btn3d({kind:'body', id:b.id})]));
}
function buildDSODetail(body, d, now){
  var tbl=el('table','fact-table');
  factRow(tbl, t('typeLabel'), L(TYPE_NAMES[DSO_TYPES[d.type]]));
  factRow(tbl, t('magnitude'), ''+d.mag);
  factRow(tbl, t('distance'), d.distLy.toLocaleString()+' '+t('lightYears'));
  var cc=constMap[d.con];
  if(cc) factRow(tbl, t('inConst'), L(cc.names));
  body.appendChild(heroWith(plateDSO(d), L(d.names), tbl));
  var pp=A.precess(d.ra/15, d.dec, now);
  body.appendChild(tonightBlock(fixedRaDec(pp.ra, pp.dec), 0));
  body.appendChild(sec('fact', L(d.note)));
  body.appendChild(sec('astroView', L(d.view)));
  var row=[btn3d({kind:'dso', id:d.id}, 'schema')];
  if(cc){
    var chip=el('button','action-btn secondary', L(cc.names));
    chip.addEventListener('click', function(){ openDetail({kind:'const', id:d.con}); });
    row.push(chip);
  }
  body.appendChild(actionRow(row));
}
function satPasses(id, now){
  var rec=satRecs[id]; if(!rec || !window.satellite) return [];
  var start=new Date(now.getTime()-30*60000);
  var end=new Date(now.getTime()+24*3600*1000);
  var passes=[], cur=null;
  var step=20000;
  for(var tm=start.getTime(); tm<=end.getTime(); tm+=step){
    var d=new Date(tm);
    var pv=satellite.propagate(rec, d); if(!pv || !pv.position) continue;
    var gmst=satellite.gstime(d);
    var look=satellite.ecfToLookAngles(
      {latitude:OBS.lat*Math.PI/180, longitude:OBS.lon*Math.PI/180, height:0},
      satellite.eciToEcf(pv.position, gmst));
    var alt=look.elevation*180/Math.PI, az=look.azimuth*180/Math.PI;
    if(alt>0){
      if(!cur) cur={start:d, maxAlt:alt, maxAz:az, maxTime:d, azStart:az};
      if(alt>cur.maxAlt){ cur.maxAlt=alt; cur.maxAz=az; cur.maxTime=d; }
      cur.end=d; cur.azEnd=az;
    } else if(cur){ passes.push(cur); cur=null; }
  }
  if(cur) passes.push(cur);
  /* keep passes that reach >10 deg and occur in darkness with the satellite sunlit */
  return passes.filter(function(p){
    if(p.maxAlt<10) return false;
    var sp=A.sunRaDec(p.maxTime); var saa=A.altAz(sp.ra, sp.dec, p.maxTime, OBS.lat, OBS.lon);
    if(saa.alt>-1) return false;
    var pv=satellite.propagate(rec, p.maxTime); if(!pv || !pv.position) return false;
    var sun=A.sunRaDec(p.maxTime);
    var sd=[Math.cos(sun.dec*Math.PI/180)*Math.cos(sun.ra*Math.PI/12), Math.cos(sun.dec*Math.PI/180)*Math.sin(sun.ra*Math.PI/12), Math.sin(sun.dec*Math.PI/180)];
    var pos=[pv.position.x, pv.position.y, pv.position.z];
    var pl=Math.hypot(pos[0],pos[1],pos[2]);
    var dot=(pos[0]*sd[0]+pos[1]*sd[1]+pos[2]*sd[2]);
    var thresh=-Math.sqrt(Math.max(0, pl*pl-6371*6371));
    return dot>thresh;
  }).slice(0,6);
}
function buildSatDetail(body, s, now){
  var tbl=el('table','fact-table');
  factRow(tbl, t('typeLabel'), L(TYPE_NAMES[s.kind]));
  if(s.id==='jwst'){
    factRow(tbl, t('distance'), '1,500,000 '+t('km')+' (L2)');
  } else if(s.data.altKm) factRow(tbl, t('orbitAlt'), '~'+s.data.altKm+' '+t('km'));
  if(s.data.periodMin) factRow(tbl, t('orbitPeriod'), s.data.periodMin+' '+t('minutes'));
  if(s.data.launched) factRow(tbl, t('launched'), s.data.launched);
  var sp=satPosCache[s.id];
  if(sp && s.id!=='jwst') factRow(tbl, t('altitude'), sp.alt.toFixed(1)+'° · '+(sp.alt>0? t('alwaysUp'): t('belowNow')));
  body.appendChild(heroWith(plateSat(s.id), L(s.names), tbl));
  if(s.id==='jwst'){
    body.appendChild(sec('tonight', t('notInSky')));
  } else {
    var ps=el('section','detail-sec'); ps.appendChild(el('h3','',t('passesTitle')));
    var passes=satPasses(s.id, now);
    if(!passes.length) ps.appendChild(el('p','',t('noPass')));
    else {
      var ul=el('ul','pass-list');
      passes.forEach(function(p){
        var li=el('li','', timeFmt(p.start)+' → '+timeFmt(p.end)+' · '+
          fmt('passFromTo',{a:windName(p.azStart), b:windName(p.azEnd)})+' · '+
          t('maxAlt')+' '+Math.round(p.maxAlt)+'°');
        ul.appendChild(li);
      });
      ps.appendChild(ul);
    }
    var note=el('p','tle-note', tleState.live? t('tleLive') : fmt('tleBundled',{d:tleState.date}));
    ps.appendChild(note);
    body.appendChild(ps);
  }
  body.appendChild(sec('fact', L(s.fact)));
  body.appendChild(sec('spaceView', L(s.view)));
  var note2=(s.id==='css'||s.id==='starlink')? 'schema':'';
  body.appendChild(actionRow([btn3d({kind:'sat', id:s.id}, note2)]));
}

/* ---------- constellation content (merged at build) ---------- */
window.CONST_CONTENT=window.CONST_CONTENT||{};

/* ---------- boot ---------- */
applyI18n();
resizeCanvas();
computeSky(new Date());
computeSats(new Date());
renderWall();
fetchTLE();
requestAnimationFrame(drawSky);
setInterval(function(){ skyDirty=true; }, 30000);
setInterval(function(){
  var n=new Date();
  $('skyClock').textContent=new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit',weekday:'short',month:'short',day:'numeric'}).format(n);
}, 1000);
})();
