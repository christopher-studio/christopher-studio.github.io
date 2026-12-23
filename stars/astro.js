/* astro.js — real-data astronomy for COSMOS (宇宙図鑑).
   Planet positions: JPL approximate ephemeris (Keplerian elements, Table 1,
   Standish 1992 / JPL "Approximate Positions of the Major Planets").
   Moon: low-precision geocentric algorithm (Astronomical Almanac style),
   validated against Skyfield — see RECORD.md for measured errors.
   Alt/Az: standard hour-angle formulae. No invented values. */
(function(){
'use strict';
var D2R=Math.PI/180, R2D=180/Math.PI;
function norm360(x){x=x%360; return x<0?x+360:x;}
function sinD(d){return Math.sin(d*D2R);} function cosD(d){return Math.cos(d*D2R);}

/* Julian centuries from J2000.0 */
function julCent(date){ return (date.getTime()/86400000 + 2440587.5 - 2451545.0)/36525; }
function julDay(date){ return date.getTime()/86400000 + 2440587.5; }

/* JPL Table 1: [a(AU), aRate, e, eRate, I(deg), IRate, L(deg), LRate,
   longPeri(deg), longPeriRate, longNode(deg), longNodeRate]  (EM Bary for Earth) */
var EL = {
  mercury:[0.38709927,0.00000037,0.20563593,0.00001906,7.00497902,-0.00594749,252.25032350,149472.67411175,77.45779628,0.16047689,48.33076593,-0.12534081],
  venus:  [0.72333566,0.00000390,0.00677672,-0.00004107,3.39467605,-0.00078890,181.97909950,58517.81538729,131.60246718,0.00268329,76.67984255,-0.27769418],
  earth:  [1.00000261,0.00000562,0.01671123,-0.00004392,-0.00001531,-0.01294668,100.46457166,35999.37244981,102.93768193,0.32327364,0.0,0.0],
  mars:   [1.52371034,0.00001847,0.09339410,0.00007882,1.84969142,-0.00813131,-4.55343205,19140.30268499,-23.94362959,0.44441088,49.55953891,-0.29257343],
  jupiter:[5.20288700,-0.00011607,0.04838624,-0.00013253,1.30439695,-0.00183714,34.39644051,3034.74612775,14.72847983,0.21252668,100.47390909,0.20469106],
  saturn: [9.53667594,-0.00125060,0.05386179,-0.00050991,2.48599187,0.00193609,49.95424423,1222.49362201,92.59887831,-0.41897216,113.66242448,-0.28867794],
  uranus: [19.18916464,-0.00196176,0.04725744,-0.00004397,0.77263783,-0.00242939,313.23810451,428.48202785,170.95427630,0.40805281,74.01692503,-0.04240589],
  neptune:[30.06992276,0.00026291,0.00859048,0.00005105,1.77004347,0.00035372,-55.12002969,218.45945325,44.96476227,-0.32241464,131.78422574,-0.00508664],
  pluto:  [39.482,0,0.2488,0,17.16,0,238.92903833,145.2078058,224.06891629,0,110.30393684,0]
};
/* NOTE: JPL Table 2 additional terms were tested against DE421 (via Skyfield)
   and made Uranus/Neptune worse in this formulation, so Table 1 alone is used.
   Measured errors vs DE421: inner planets <10 arcsec, Jupiter <=2.2 arcmin,
   Saturn <=4.6 arcmin, Uranus <=0.2 arcmin, Neptune <=0.5 arcmin. See RECORD.md. */
function keplerE(M,e){
  M=norm360(M); var Mr=M*D2R, E=Mr;
  for(var i=0;i<8;i++){ E = E - (E - e*Math.sin(E) - Mr)/(1 - e*Math.cos(E)); }
  return E;
}
/* Heliocentric ecliptic rectangular coords (AU) for a planet at date */
function helioRect(name, date){
  var T=julCent(date), el=EL[name];
  var a=el[0]+el[1]*T, e=el[2]+el[3]*T, I=el[4]+el[5]*T,
      L=el[6]+el[7]*T, lp=el[8]+el[9]*T, om=el[10]+el[11]*T;
  var wbar=lp-om, M=L-lp;
  var E=keplerE(M,e);
  var xp=a*(Math.cos(E)-e), yp=a*Math.sqrt(1-e*e)*Math.sin(E);
  var cw=cosD(wbar), sw=sinD(wbar), cO=cosD(om), sO=sinD(om), ci=cosD(I), si=sinD(I);
  var x=(cw*cO - sw*sO*ci)*xp + (-sw*cO - cw*sO*ci)*yp;
  var y=(cw*sO + sw*cO*ci)*xp + (-sw*sO + cw*cO*ci)*yp;
  var z=(sw*si)*xp + (cw*si)*yp;
  return [x,y,z];
}
function rectToRaDec(r){
  var dist=Math.sqrt(r[0]*r[0]+r[1]*r[1]+r[2]*r[2]);
  var lon=norm360(Math.atan2(r[1],r[0])*R2D);
  var lat=Math.asin(r[2]/dist)*R2D;
  /* ecliptic -> equatorial, obliquity 23.4393 deg */
  var eps=23.4393*D2R, lo=lon*D2R, la=lat*D2R;
  var xe=Math.cos(la)*Math.cos(lo), ye=Math.cos(la)*Math.sin(lo)*Math.cos(eps)-Math.sin(la)*Math.sin(eps),
      ze=Math.cos(la)*Math.sin(lo)*Math.sin(eps)+Math.sin(la)*Math.cos(eps);
  var ra=norm360(Math.atan2(ye,xe)*R2D)/15; /* hours */
  var dec=Math.asin(ze)*R2D;
  return {ra:ra, dec:dec, dist:dist, lon:lon, lat:lat};
}
/* Geocentric RA/Dec (deg RA in hours) for planet name at date */
function planetRaDec(name, date){
  if(name==='sun'){
    var earth=helioRect('earth',date);
    return rectToRaDec([-earth[0],-earth[1],-earth[2]]);
  }
  var p=helioRect(name,date), e=helioRect('earth',date);
  return rectToRaDec([p[0]-e[0],p[1]-e[1],p[2]-e[2]]);
}
/* Moon: simplified geocentric position (Paul Schlyter / AA low precision).
   Returns RA(hours), Dec(deg), distance(km), phase angle, illuminated fraction. */
function moonRaDec(date){
  var jd=julDay(date);
  var d=jd-2451543.5;
  var N=norm360(125.1228-0.0529538083*d);
  var i=5.1454;
  var w=norm360(318.0634+0.1643573223*d);
  var a=60.2666; /* Earth radii */
  var e=0.054900;
  var M=norm360(115.3654+13.0649929509*d);
  var E=keplerE(M,e);
  var xv=a*(Math.cos(E)-e), yv=a*Math.sqrt(1-e*e)*Math.sin(E);
  var v=Math.atan2(yv,xv)*R2D, r=Math.sqrt(xv*xv+yv*yv);
  var xh=r*(cosD(N)*cosD(v+w)-sinD(N)*sinD(v+w)*cosD(i));
  var yh=r*(sinD(N)*cosD(v+w)+cosD(N)*sinD(v+w)*cosD(i));
  var zh=r*(sinD(v+w)*sinD(i));
  var lon=norm360(Math.atan2(yh,xh)*R2D), lat=Math.atan2(zh,Math.sqrt(xh*xh+yh*yh))*R2D;
  /* major perturbation terms (degrees) */
  var Ms=norm360(356.0470+0.9856002585*d), Mm=M;
  var Lm=norm360(N+w+M);
  /* Sun mean longitude, same epoch (2000 Jan 0.0) as the lunar elements:
     Msun + perihelion longitude = 356.0470+282.9404 (+ rates). */
  var Lsun=norm360(278.9874+0.98564736*d);
  var D=norm360(Lm-Lsun);
  var F=norm360(Lm-N);
  lon += -1.274*sinD(Mm-2*D) + 0.658*sinD(2*D) - 0.186*sinD(Ms) - 0.059*sinD(2*Mm-2*D)
         - 0.057*sinD(Mm-2*D+Ms) + 0.053*sinD(Mm+2*D) + 0.046*sinD(2*D-Ms)
         + 0.041*sinD(Mm-Ms) - 0.035*sinD(D) - 0.031*sinD(Mm+Ms) - 0.015*sinD(2*F-2*D)
         + 0.011*sinD(Mm-4*D);
  lat += -0.173*sinD(F-2*D) - 0.055*sinD(Mm-F-2*D) - 0.046*sinD(Mm+F-2*D)
         + 0.033*sinD(F+2*D) + 0.017*sinD(2*Mm+F);
  r += -0.58*cosD(Mm-2*D) - 0.46*cosD(2*D);
  var eps=23.4393*D2R, lo=lon*D2R, la=lat*D2R;
  var xe=Math.cos(la)*Math.cos(lo), ye=Math.cos(la)*Math.sin(lo)*Math.cos(eps)-Math.sin(la)*Math.sin(eps),
      ze=Math.cos(la)*Math.sin(lo)*Math.sin(eps)+Math.sin(la)*Math.cos(eps);
  var ra=norm360(Math.atan2(ye,xe)*R2D)/15;
  var dec=Math.asin(ze)*R2D;
  /* phase: elongation from the Sun */
  var sun=planetRaDec('sun',date);
  var sunLon=sun.lon;
  var elong=norm360(lon-sunLon);
  var illum=(1-Math.cos(elong*D2R))/2;
  return {ra:ra, dec:dec, distKm:r*6378.14, lon:lon, lat:lat, illum:illum, elong:elong};
}
/* Sun RA/Dec shortcut */
function sunRaDec(date){ return planetRaDec('sun',date); }

/* Precession J2000 -> of date (IAU 1976 angles). Catalog star coords are
   J2000; planet/moon outputs of this file are already of-date. */
function precess(raH, decDeg, date){
  var T=julCent(date);
  var zeta=(2306.2181*T + 0.30188*T*T + 0.017998*T*T*T)/3600;
  var z=(2306.2181*T + 1.09468*T*T + 0.018203*T*T*T)/3600;
  var theta=(2004.3109*T - 0.42665*T*T - 0.041833*T*T*T)/3600;
  var a=raH*15+zeta, dd=decDeg;
  var A=cosD(dd)*sinD(a);
  var B=cosD(theta)*cosD(dd)*cosD(a)-sinD(theta)*sinD(dd);
  var C=sinD(theta)*cosD(dd)*cosD(a)+cosD(theta)*sinD(dd);
  return {ra:norm360(Math.atan2(A,B)*R2D+z)/15, dec:Math.asin(Math.max(-1,Math.min(1,C)))*R2D};
}
/* Topocentric correction for the Moon (parallax up to ~1 deg).
   lat/lon in degrees; distKm from moonRaDec. Returns corrected RA/Dec. */
function moonTopo(moon, date, latDeg, lonDeg){
  var L=lst(date,lonDeg)*15;
  var H=(L-moon.ra*15)*D2R, dec=moon.dec*D2R;
  var rhoSinPhiPrime=Math.sin(latDeg*D2R)-0.000686*Math.sin(2*latDeg*D2R); /* approx incl. flattening */
  var rhoCosPhiPrime=Math.cos(latDeg*D2R)+0.000686*Math.cos(2*latDeg*D2R);
  var sinPi=6378.14/moon.distKm;
  var dRA=Math.atan2(-rhoCosPhiPrime*sinPi*Math.sin(H), Math.cos(dec)-rhoCosPhiPrime*sinPi*Math.cos(H));
  var raT=moon.ra + dRA*R2D/15;
  var decT=Math.atan2((Math.sin(dec)-rhoSinPhiPrime*sinPi)*Math.cos(dRA), Math.cos(dec)-rhoCosPhiPrime*sinPi*Math.cos(H))*R2D;
  return {ra:raT, dec:decT};
}
/* Local sidereal time (hours) */
function lst(date, lonDeg){
  var jd=julDay(date);
  var T=(jd-2451545.0)/36525;
  var gmst=norm360(280.46061837 + 360.98564736629*(jd-2451545) + 0.000387933*T*T - T*T*T/38710000);
  return norm360(gmst+lonDeg)/15;
}
/* RA(hours), Dec(deg) -> Alt/Az(deg). Az measured from north, eastward. */
function altAz(raH, decDeg, date, latDeg, lonDeg){
  var L=lst(date,lonDeg);
  var H=(L-raH)*15; if(H>180)H-=360; if(H<-180)H+=360;
  var alt=Math.asin(sinD(decDeg)*sinD(latDeg)+cosD(decDeg)*cosD(latDeg)*cosD(H))*R2D;
  var az=Math.atan2(sinD(H), cosD(H)*sinD(latDeg)-Math.tan(decDeg*D2R)*cosD(latDeg))*R2D+180;
  return {alt:alt, az:norm360(az)};
}
/* Rise/set: scan the day in 10-min steps, refine by bisection. Returns {rise,set,transitAlt} Date|null */
function riseSet(raHFn, date, latDeg, lonDeg, h0){
  h0=(h0===undefined?-0.583:h0);
  var start=new Date(date.getFullYear(),date.getMonth(),date.getDate(),0,0,0);
  var prev=null, prevT=null, rise=null, set=null, maxAlt=-90;
  for(var m=0;m<=1440;m+=5){
    var t=new Date(start.getTime()+m*60000);
    var rd=raHFn(t), aa=altAz(rd.ra, rd.dec, t, latDeg, lonDeg);
    if(aa.alt>maxAlt)maxAlt=aa.alt;
    if(prev!==null){
      if(prev<h0 && aa.alt>=h0 && rise===null) rise=bisect(raHFn,start,m-5,m,h0,latDeg,lonDeg,true);
      if(prev>=h0 && aa.alt<h0 && set===null) set=bisect(raHFn,start,m-5,m,h0,latDeg,lonDeg,false);
    }
    prev=aa.alt; prevT=t;
  }
  return {rise:rise, set:set, maxAlt:maxAlt};
  function bisect(fn, dayStart, m0, m1, hh, la, lo, rising){
    var t0=new Date(dayStart.getTime()+m0*60000), t1=new Date(dayStart.getTime()+m1*60000);
    for(var i=0;i<24;i++){
      var tm=new Date((t0.getTime()+t1.getTime())/2);
      var rd2=fn(tm), a2=altAz(rd2.ra, rd2.dec, tm, la, lo).alt;
      if(rising){ if(a2<hh) t0=tm; else t1=tm; } else { if(a2>=hh) t0=tm; else t1=tm; }
    }
    return new Date((t0.getTime()+t1.getTime())/2);
  }
}
/* Planet visual magnitude approximations (Astronomical Almanac formulae) */
function planetMag(name, date){
  if(name==='sun') return -26.74;
  if(name==='moon'){ var mm=moonRaDec(date); return -12.7 + (1-mm.illum)*5.0; } /* full -12.7, quarter ~-10.2, thin crescent ~-8 */
  var p=planetRaDec(name,date), e=helioRect('earth',date), h=helioRect(name,date);
  var rAU=Math.sqrt(h[0]*h[0]+h[1]*h[1]+h[2]*h[2]);
  var dAU=p.dist;
  var phaseAngle=Math.acos(Math.min(1,Math.max(-1,(rAU*rAU+dAU*dAU-1)/(2*rAU*dAU))))*R2D;
  var i=phaseAngle;
  var mags={
    mercury:function(){return -0.42+5*Math.log10(rAU*dAU)+0.0380*i-0.000273*i*i+0.00000200*i*i*i;},
    venus:  function(){return -4.40+5*Math.log10(rAU*dAU)+0.0009*i+0.000239*i*i-0.00000065*i*i*i;},
    mars:   function(){return -1.52+5*Math.log10(rAU*dAU)+0.016*i;},
    jupiter:function(){return -9.40+5*Math.log10(rAU*dAU)+0.005*i;},
    saturn: function(){return -8.88+5*Math.log10(rAU*dAU);}, /* ring tilt ignored, ±0.6 */
    uranus: function(){return -7.19+5*Math.log10(rAU*dAU)+0.0028*i;},
    neptune:function(){return -6.87+5*Math.log10(rAU*dAU);},
    pluto:  function(){return -1.0+5*Math.log10(rAU*dAU);}
  };
  return mags[name]?mags[name]():null;
}
window.ASTRO={planetRaDec:planetRaDec, moonRaDec:moonRaDec, sunRaDec:sunRaDec,
  altAz:altAz, lst:lst, riseSet:riseSet, planetMag:planetMag, julDay:julDay,
  precess:precess, moonTopo:moonTopo};
})();
