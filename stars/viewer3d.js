/* COSMOS fullscreen 3D viewer.
   Grammar follows the MEDICINE structure 3D map: drag to rotate, pinch to zoom,
   inertia, fullscreen dedicated surface (page scroll is never hijacked).
   Models: NASA official GLB (venus/pluto/iss/hubble/jwst), Solar System Scope
   textures on spheres (sun/moon/planets), procedural real-data-distribution
   point models for deep-sky objects, schematic models for Tiangong/Starlink. */
(function(){
"use strict";
var overlay=document.getElementById('viewerOverlay');
var canvas=document.getElementById('viewerCanvas');
var titleEl=document.getElementById('viewerTitle');
var loadEl=document.getElementById('viewerLoading');
var noteEl=document.getElementById('viewerNote');
var renderer=null, scene=null, camera=null, current=null, raf=0;
var rot={x:0.35, y:0.6}, vel={x:0, y:0.0035}, dist=5.2, targetDist=5.2, fitDist=5.2;
var pointers={}, pinchD=0, dragging=false, lastX=0, lastY=0;
var I18N=window.I18N;
function lang(){ return localStorage.getItem('cosmosLang')||'ja'; }
function t(k){ var e=I18N[k]; if(!e) return k; return e[lang()]||e.en||e.ja||k; }

function initThree(){
  if(renderer) return true;
  if(typeof THREE==='undefined') return false;
  renderer=new THREE.WebGLRenderer({canvas:canvas, antialias:true, alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
  scene=new THREE.Scene();
  scene.background=new THREE.Color(0x02030a);
  camera=new THREE.PerspectiveCamera(46, 1, 0.1, 200);
  /* starfield backdrop */
  var n=900, pos=new Float32Array(n*3);
  for(var i=0;i<n;i++){
    var r=60, th=Math.random()*Math.PI*2, ph=Math.acos(2*Math.random()-1);
    pos[i*3]=r*Math.sin(ph)*Math.cos(th); pos[i*3+1]=r*Math.cos(ph); pos[i*3+2]=r*Math.sin(ph)*Math.sin(th);
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos,3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({color:0xaFC4ff, size:0.55, sizeAttenuation:true, transparent:true, opacity:0.75})));
  scene.add(new THREE.AmbientLight(0x8899bb, 0.55));
  return true;
}
function resize(){
  if(!renderer) return;
  var w=canvas.clientWidth||window.innerWidth, h=canvas.clientHeight||window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect=w/h; camera.updateProjectionMatrix();
  fitDist=4.35/Math.min(1, camera.aspect);
}
function sunLight(dir){
  var l=new THREE.DirectionalLight(0xffffff, 1.35);
  l.position.copy(dir||new THREE.Vector3(4,1.6,3.2));
  return l;
}
function texSphere(texFile, opts){
  opts=opts||{};
  var grp=new THREE.Group();
  var mat=new THREE.MeshStandardMaterial({roughness:0.95, metalness:0.0});
  if(opts.emissive){ mat.emissive=new THREE.Color(0xffffff); mat.emissiveIntensity=0.9; }
  var mesh=new THREE.Mesh(new THREE.SphereGeometry(1.55, 48, 32), mat);
  grp.add(mesh);
  new THREE.TextureLoader().load(texFile, function(tx){
    mat.map=tx; if(opts.emissive){ mat.emissiveMap=tx; } mat.needsUpdate=true;
  });
  if(opts.lightDir) grp.userData.light=sunLight(opts.lightDir); else grp.userData.light=sunLight();
  grp.add(grp.userData.light);
  return grp;
}
function ringForSaturn(){
  var cv=document.createElement('canvas'); cv.width=256; cv.height=16;
  var c=cv.getContext('2d');
  for(var x=0;x<256;x++){
    var f=x/256;
    var a=Math.max(0, Math.sin(f*Math.PI))*(0.35+0.4*Math.abs(Math.sin(f*22)));
    c.fillStyle='rgba(216,196,150,'+a.toFixed(3)+')'; c.fillRect(x,0,1,16);
  }
  var tx=new THREE.CanvasTexture(cv);
  var geo=new THREE.RingGeometry(1.95, 3.1, 96, 1);
  /* remap UVs radially */
  var posA=geo.attributes.position, uvA=geo.attributes.uv, v=new THREE.Vector3();
  for(var i=0;i<posA.count;i++){
    v.fromBufferAttribute(posA,i);
    var f=(v.length()-1.95)/(3.1-1.95);
    uvA.setXY(i, f, 1);
  }
  var m=new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map:tx, side:THREE.DoubleSide, transparent:true}));
  m.rotation.x=Math.PI/2 - 0.32;
  return m;
}
var dracoLoader=null;
function gltfLoader(){
  var loader=new THREE.GLTFLoader();
  if(THREE.DRACOLoader){
    if(!dracoLoader){
      dracoLoader=new THREE.DRACOLoader();
      dracoLoader.setDecoderPath('draco/');
      dracoLoader.setDecoderConfig({type:'wasm'});
    }
    loader.setDRACOLoader(dracoLoader);
  }
  return loader;
}
function loadGLB(file){
  var grp=new THREE.Group();
  grp.userData.light=sunLight(new THREE.Vector3(4,2.2,3.4)); grp.add(grp.userData.light);
  loadEl.style.display='flex';
  gltfLoader().load(file, function(gltf){
    var obj=gltf.scene;
    var box=new THREE.Box3().setFromObject(obj);
    var size=box.getSize(new THREE.Vector3());
    var center=box.getCenter(new THREE.Vector3());
    var maxDim=Math.max(size.x, size.y, size.z)||1;
    var s=3.1/maxDim;
    obj.scale.setScalar(s);
    obj.position.sub(center.multiplyScalar(s));
    grp.add(obj);
    loadEl.style.display='none';
  }, undefined, function(){ loadEl.style.display='none'; });
  return grp;
}
/* ---- procedural satellites (schematic, real layout proportions) ---- */
function panelMat(){ return new THREE.MeshStandardMaterial({color:0x2c5f9e, roughness:0.45, metalness:0.35}); }
function bodyMat(){ return new THREE.MeshStandardMaterial({color:0xc9cfda, roughness:0.5, metalness:0.55}); }
function goldMat(){ return new THREE.MeshStandardMaterial({color:0xc9962e, roughness:0.4, metalness:0.6}); }
function box(w,h,d,mat,x,y,z){ var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat); m.position.set(x||0,y||0,z||0); return m; }
function cyl(rt,rb,h,mat,x,y,z,rz){
  var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,24), mat);
  m.position.set(x||0,y||0,z||0); if(rz) m.rotation.z=rz; return m;
}
function tiangongModel(){
  /* Tianhe core + Wentian/Mengtian labs in T layout, two large solar wings.
     Real proportions: total length ~37 m with labs docked axially, wing span ~ 40 m class. */
  var g=new THREE.Group();
  var bm=bodyMat(), pm=panelMat();
  g.add(cyl(0.42,0.42,2.6,bm,0,0,0,Math.PI/2));           /* core along x */
  g.add(cyl(0.33,0.33,1.9,bm,-2.2,0,0,Math.PI/2));        /* lab 1 */
  g.add(cyl(0.33,0.33,1.9,bm,2.2,0,0,Math.PI/2));         /* lab 2 (docked opposite in T view) */
  g.add(cyl(0.3,0.3,1.5,bm,0,0,1.4,0));                    /* node / second axis */
  g.children[g.children.length-1].rotation.x=Math.PI/2;
  var w1=box(3.4,0.06,1.1,pm,0,0,-1.15); g.add(w1);
  var w2=box(3.4,0.06,1.1,pm,0,0,2.6); g.add(w2);
  g.add(box(0.5,0.5,0.4,goldMat(),0,0.45,0));
  g.userData.light=sunLight(new THREE.Vector3(4,2,3)); g.add(g.userData.light);
  return g;
}
function starlinkModel(){
  /* flat bus + single large solar wing (v1.5 layout) */
  var g=new THREE.Group();
  g.add(box(0.9,0.16,0.55,bodyMat(),0,0,0));
  g.add(box(0.95,2.6,0.05,panelMat(),0,1.5,0));
  g.add(box(0.2,0.2,0.2,goldMat(),0,-0.2,0));
  g.userData.light=sunLight(new THREE.Vector3(4,2,3)); g.add(g.userData.light);
  return g;
}
/* ---- deep-sky point models: real distribution shapes ---- */
function seededRand(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function pointsCloud(pts, colors, size, opacity){
  var g=new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts),3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors),3));
  var m=new THREE.PointsMaterial({size:size, vertexColors:true, transparent:true, opacity:opacity==null?0.9:opacity,
    blending:THREE.AdditiveBlending, depthWrite:false});
  return new THREE.Points(g, m);
}
function dsoModel(d){
  var rnd=seededRand(d.id.split('').reduce(function(a,c){return a+c.charCodeAt(0);},7));
  var pts=[], cols=[], i, r, th, x,y,z;
  var N=2600;
  function push(x,y,z,c){ pts.push(x,y,z); cols.push(c[0],c[1],c[2]); }
  if(d.type==='s'){
    for(i=0;i<N;i++){
      var arm=i%2, t=Math.pow(rnd(),0.6)*2.6;
      th=arm*Math.PI + t*1.55 + (rnd()-0.5)*0.35;
      r=0.25+t*0.62;
      x=Math.cos(th)*r; z=Math.sin(th)*r; y=(rnd()-0.5)*0.16*Math.exp(-t*0.5);
      var warm=rnd()<0.24;
      push(x,y,z, warm? [1.0,0.62,0.45] : [0.72,0.82,1.0]);
    }
    for(i=0;i<500;i++){ r=Math.pow(rnd(),2)*0.4; th=rnd()*6.283; var ph=Math.acos(2*rnd()-1);
      push(r*Math.sin(ph)*Math.cos(th), r*Math.cos(ph)*0.8, r*Math.sin(ph)*Math.sin(th), [1.0,0.9,0.7]); }
    var grp=new THREE.Group(); grp.add(pointsCloud(pts,cols,0.045));
    grp.rotation.x=0.9; return grp;
  }
  if(d.type==='e'||d.type==='i'){
    for(i=0;i<N;i++){ r=Math.pow(rnd(),1.6)*1.7; th=rnd()*6.283; var ph2=Math.acos(2*rnd()-1);
      push(r*Math.sin(ph2)*Math.cos(th), r*Math.cos(ph2)*0.55, r*Math.sin(ph2)*Math.sin(th), [1.0,0.88,0.68]); }
    return pointsCloud(pts,cols,0.04);
  }
  if(d.type==='gc'){
    for(i=0;i<N;i++){ r=Math.pow(rnd(),2.4)*1.65; th=rnd()*6.283; var ph3=Math.acos(2*rnd()-1);
      push(r*Math.sin(ph3)*Math.cos(th), r*Math.cos(ph3), r*Math.sin(ph3)*Math.sin(th), [1.0,0.93,0.78]); }
    return pointsCloud(pts,cols,0.05);
  }
  if(d.type==='oc'){
    for(i=0;i<420;i++){ var cx=(rnd()-0.5)*0.5;
      r=Math.pow(rnd(),1.4)*1.3; th=rnd()*6.283;
      push(cx+Math.cos(th)*r, (rnd()-0.5)*0.7, Math.sin(th)*r, rnd()<0.3?[1.0,0.9,0.7]:[0.75,0.85,1.0]); }
    return pointsCloud(pts,cols,0.085);
  }
  if(d.type==='pn'){
    if(d.id==='M27'){
      for(i=0;i<N;i++){ var side=rnd()<0.5?-1:1; r=0.35+Math.pow(rnd(),1.5)*0.85; th=rnd()*6.283;
        push(side*(0.35+Math.abs(Math.cos(th))*r*0.8), Math.sin(th)*r*0.55, (rnd()-0.5)*0.5, [0.62,0.95,0.85]); }
    } else {
      for(i=0;i<N;i++){ th=rnd()*6.283; var rr=1.05+(rnd()-0.5)*0.22;
        push(Math.cos(th)*rr, Math.sin(th)*rr*0.92, (rnd()-0.5)*0.3, [0.62,0.95,0.85]); }
    }
    var gp=pointsCloud(pts,cols,0.05); var gr=new THREE.Group(); gr.add(gp); gr.rotation.x=0.5; return gr;
  }
  if(d.type==='snr'){
    for(i=0;i<N;i++){ th=rnd()*6.283; var ph4=Math.acos(2*rnd()-1); r=1.25+(rnd()-0.5)*0.5;
      var wob=1+0.16*Math.sin(th*5+ph4*3);
      push(r*wob*Math.sin(ph4)*Math.cos(th), r*wob*Math.cos(ph4), r*wob*Math.sin(ph4)*Math.sin(th), rnd()<0.5?[1.0,0.6,0.45]:[0.6,0.8,1.0]); }
    return pointsCloud(pts,cols,0.045,0.8);
  }
  /* sfr nebula */
  for(i=0;i<N;i++){
    var cl=Math.floor(rnd()*5);
    var ccx=[0,-0.7,0.6,-0.3,0.35][cl], ccy=[0,0.35,-0.25,0.5,-0.5][cl];
    r=Math.pow(rnd(),1.7)*0.85; th=rnd()*6.283;
    x=ccx+Math.cos(th)*r; y=ccy+Math.sin(th)*r*0.7; z=(rnd()-0.5)*0.6;
    push(x,y,z, rnd()<0.4? [0.55,0.9,0.95] : [1.0,0.66,0.5]);
  }
  for(i=0;i<26;i++) push((rnd()-0.5)*0.22,(rnd()-0.5)*0.22,(rnd()-0.5)*0.22,[1,1,1]);
  return pointsCloud(pts,cols,0.05,0.85);
}
function buildObject(ref){
  var A=window.ASTRO;
  loadEl.style.display='none';
  if(ref.kind==='body'){
    var id=ref.id;
    if(id==='venus') return loadGLB('glb/venus.glb');
    if(id==='pluto') return loadGLB('glb/pluto.glb');
    if(id==='saturn'){ var g=texSphere('tex/saturn.jpg'); g.add(ringForSaturn()); return g; }
    if(id==='sun') return texSphere('tex/sun.jpg', {emissive:true});
    if(id==='moon'){
      var now=new Date(), mm=A.moonRaDec(now), sr=A.sunRaDec(now);
      var phaseA=Math.acos(Math.max(-1,Math.min(1, 2*(mm.illum||0)-1))); /* 0 full .. PI new */
      var elong=((sr.ra-mm.ra+36)%24)-12;
      var pa=Math.atan2(Math.sin(elong*Math.PI/12), 0.4); /* rough position angle of the sun */
      var lx=Math.sin(pa)*Math.sin(phaseA), ly=Math.cos(pa)*Math.sin(phaseA), lz=Math.cos(phaseA);
      return texSphere('tex/moon.jpg', {lightDir:new THREE.Vector3(lx*5, ly*5, lz*5+0.6)});
    }
    var file={mercury:'tex/mercury.jpg',mars:'tex/mars.jpg',jupiter:'tex/jupiter.jpg',
      uranus:'tex/uranus.jpg',neptune:'tex/neptune.jpg'}[id];
    if(file) return texSphere(file);
  }
  if(ref.kind==='sat'){
    if(ref.id==='iss') return loadGLB('glb/iss.glb');
    if(ref.id==='hst') return loadGLB('glb/hubble.glb');
    if(ref.id==='jwst') return loadGLB('glb/jwst.glb');
    if(ref.id==='css') return tiangongModel();
    if(ref.id==='starlink') return starlinkModel();
  }
  if(ref.kind==='dso'){
    var d=(window.COSMOS_CONTENT.dsos||[]).filter(function(x){return x.id===ref.id;})[0];
    if(d){ var g2=new THREE.Group(); g2.add(dsoModel(d)); return g2; }
  }
  if(ref.kind==='const'){
    /* star distribution of the constellation itself, from the real catalog */
    var abbr=ref.id, stars=(window.SKY_DATA.stars||[]).filter(function(s){return s[5]===abbr;});
    var c=(window.SKY_DATA.consts||[]).filter(function(x){return x.abbr===abbr;})[0];
    var grp=new THREE.Group();
    if(c && stars.length){
      var cra=c.anchor?a0(c):0, cdec=c.anchor?c.anchor[1]:0;
      function a0(cc){ var v=cc.anchor[0]; v=((v%360)+360)%360; return v; }
      cra=a0(c);
      var pts=[], cols=[];
      stars.forEach(function(s){
        var ra=((s[1]%360)+360)%360; var dra=(ra-cra); if(dra>180)dra-=360; if(dra<-180)dra+=360;
        var x=dra*Math.cos(cdec*Math.PI/180)*0.09, y=(s[2]-cdec)*0.09;
        pts.push(x,y,(Math.random()-0.5)*0.2);
        var b=Math.max(0.35, 1.1-0.13*s[3]); cols.push(b,b,b*1.05);
      });
      grp.add(pointsCloud(pts, cols, 0.09, 1));
      var lines=window.SKY_DATA.lines[abbr]||[];
      var lpts=[];
      lines.forEach(function(seg){
        for(var i=0;i+1<seg.length;i++){
          [seg[i], seg[i+1]].forEach(function(p){
            var ra=((p[0]%360)+360)%360; var dra=(ra-cra); if(dra>180)dra-=360; if(dra<-180)dra+=360;
            lpts.push(dra*Math.cos(cdec*Math.PI/180)*0.09, (p[1]-cdec)*0.09, 0);
          });
        }
      });
      var lg=new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lpts),3));
      grp.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({color:0xe8b34b, transparent:true, opacity:0.75})));
    }
    return grp;
  }
  return new THREE.Group();
}
function clearCurrent(){
  if(current){ scene.remove(current); current=null; }
}
function animate(){
  raf=requestAnimationFrame(animate);
  if(!renderer || overlay.hidden) return;
  resize();
  if(!dragging){ rot.y+=vel.y; rot.x+=vel.x; vel.x*=0.94; vel.y=vel.y*0.94+0.0035*0.06; }
  dist+=(targetDist-dist)*0.12;
  if(current){ current.rotation.y=rot.y; current.rotation.x=rot.x; }
  camera.position.set(0,0,dist);
  camera.lookAt(0,0,0);
  renderer.render(scene, camera);
}
/* pointer controls: drag rotate w/ inertia, pinch zoom, wheel zoom */
function pList(){ return Object.keys(pointers).map(function(k){ return pointers[k]; }); }
canvas.addEventListener('pointerdown', function(e){
  pointers[e.pointerId]={x:e.clientX, y:e.clientY};
  dragging=true; lastX=e.clientX; lastY=e.clientY;
  var ps=pList(); if(ps.length===2) pinchD=Math.hypot(ps[0].x-ps[1].x, ps[0].y-ps[1].y);
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', function(e){
  if(!pointers[e.pointerId]) return;
  pointers[e.pointerId]={x:e.clientX, y:e.clientY};
  var ps=pList();
  if(ps.length===2){
    var d=Math.hypot(ps[0].x-ps[1].x, ps[0].y-ps[1].y);
    if(pinchD>0) targetDist=Math.max(fitDist*0.5, Math.min(fitDist*2.4, targetDist*pinchD/Math.max(20,d)));
    pinchD=d;
  } else if(dragging){
    var dx=e.clientX-lastX, dy=e.clientY-lastY;
    lastX=e.clientX; lastY=e.clientY;
    rot.y+=dx*0.008; rot.x+=dy*0.008;
    rot.x=Math.max(-1.45, Math.min(1.45, rot.x));
    vel.y=dx*0.008; vel.x=dy*0.008;
  }
});
function pEnd(e){ delete pointers[e.pointerId]; if(!pList().length) dragging=false; pinchD=0; }
canvas.addEventListener('pointerup', pEnd);
canvas.addEventListener('pointercancel', pEnd);
canvas.addEventListener('wheel', function(e){
  e.preventDefault();
  targetDist=Math.max(fitDist*0.5, Math.min(fitDist*2.4, targetDist + (e.deltaY>0? 0.5: -0.5)));
}, {passive:false});

window.CosmosViewer={
  open: function(ref, title, note){
    if(!initThree()){ return; }
    overlay.hidden=false;
    document.body.style.overflow='hidden';
    titleEl.textContent=title||'';
    noteEl.textContent = note==='schema'? t('schemaNote') : t('modelNote');
    clearCurrent();
    rot={x:0.35, y:0.6}; vel={x:0, y:0.0035};
    current=buildObject(ref);
    scene.add(current);
    resize();
    dist=fitDist; targetDist=fitDist;
    cancelAnimationFrame(raf); animate();
  },
  close: function(){
    overlay.hidden=true;
    cancelAnimationFrame(raf);
    clearCurrent();
    if(document.getElementById('detailOverlay').hidden) document.body.style.overflow='';
  }
};
document.getElementById('viewerBack').addEventListener('click', function(){ window.CosmosViewer.close(); });
document.getElementById('viewerClose').addEventListener('click', function(){ window.CosmosViewer.close(); });
})();
