/* STUDIO Universe — constellation view. Layout basis (shown in UI too):
   - Constellation (room) centre positions: seeded Fibonacci sphere, then pulled
     together in proportion to real cross-room link counts (index.crossEdges).
   - Star positions inside a constellation: force layout over the room's real
     relation edges (index.edges: shared genre/era/author/field etc.), so the
     constellation's shape IS the shape of the cards' relationships.
   - Star size/brightness: card.b = per-room log-normalised representative number.
   No auto-rotation. */
// ART globe (place-pin globe) is live inside the ART room page; the globe view
// is the #globeWrap section of that page (globe.js, published 2026-12-23).
window.STUDIO_EARTH_GLOBE_URL='https://christopher-studio.github.io/art/#globeWrap';
const $=s=>document.querySelector(s);
const qs=new URLSearchParams(location.search);
let LANG=qs.get('lang')||'ja';
const T={ja:{basis:'星座の大きさ＝その部屋のカード数。星座同士の近さ＝部屋間の横断リンク密度（実データ集計）。星の明るさ＝代表数字（被引用数・人気度・売上等を部屋ごとに log 正規化）。星の配置と線＝同じジャンル／年代／作者／分野など実フィールドの一致で結んだ関係のみ。関係のない星は結ばない。太陽＝ポータル、地球＝場所ピン地球儀への入口。',sun:'太陽 — STUDIOポータル',earth:'地球 — 全STUDIO場所ピン地球儀',open:'この部屋で詳しく見る',pins:'場所ピン（座標つきカード）'},
en:{basis:'Constellation size = card count of the room. Distance between constellations = cross-room link density (counted from real data). Star brightness = representative number (citations / popularity / sales...), log-normalised per room. Star positions and lines come only from real field matches (genre / era / author / field). Unrelated stars are never linked. Sun = portal, Earth = place-pin globe entrance.',sun:'Sun — STUDIO portal',earth:'Earth — place-pin globe of all STUDIO',open:'Open in this room',pins:'Place pins (cards with coordinates)'}};
let IDX, scene, camera, renderer, group, ray;
let centers={}, roomObjs={}, focusRoom=null, camDist=260, targetDist=260;
let sunMesh, earthMesh, artPlanes=[], labelEls={}, targetQuat=null;
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967295}
function mulberry(seed){let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
async function load(){ IDX=await (await fetch('universe-index.json')).json(); build(); animate();
  const f=qs.get('focus'); if(f&&centers[f]) focusOn(f);
  if(qs.get('card')){ const [r,i]=qs.get('card').split(':'); const cs=IDX.cards.filter(c=>c.room===r); const c=cs[+i||0]; if(c) showCard(c); }
  if(qs.get('earth')) showEarth(); if(qs.get('sun')) showSun(); }
function build(){
  scene=new THREE.Scene(); scene.fog=new THREE.FogExp2(0x05070f,0.0011);
  camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,0.1,3000); camera.position.set(0,30,260);
  renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(innerWidth,innerHeight); $('#app').prepend(renderer.domElement);
  group=new THREE.Group(); scene.add(group);
  const cross={}; IDX.crossEdges.forEach(e=>{const a=e.from.split(':')[0],b=e.to.split(':')[0]; if(a===b)return; const k=[a,b].sort().join('|'); cross[k]=(cross[k]||0)+1;});
  const rooms=IDX.rooms; const N=rooms.length; const pos=[];
  rooms.forEach((r,i)=>{ const y=1-(i/Math.max(1,N-1))*2, rad=Math.sqrt(Math.max(0,1-y*y)), th=i*2.39996;
    pos.push(new THREE.Vector3(Math.cos(th)*rad*105,y*105,Math.sin(th)*rad*105)); });
  for(let it=0;it<160;it++){ rooms.forEach((r,i)=>{ rooms.forEach((q,j)=>{ if(i>=j)return;
      const w=(cross[[r.id,q.id].sort().join('|')]||0); if(!w)return;
      const d=pos[i].distanceTo(pos[j]); const want=Math.max(46,120-Math.min(70,w*0.09));
      const f=(d-want)*0.004; const dir=pos[j].clone().sub(pos[i]).normalize();
      pos[i].addScaledVector(dir,f); pos[j].addScaledVector(dir,-f); }); });
    pos.forEach(p=>p.setLength(105)); }
  rooms.forEach((r,i)=>centers[r.id]=pos[i]);
  const byRoom={}; IDX.cards.forEach(c=>{(byRoom[c.room]=byRoom[c.room]||[]).push(c)});
  const edgesByRoom={}; IDX.edges.forEach(e=>{(edgesByRoom[e.room]=edgesByRoom[e.room]||[]).push(e)});
  rooms.forEach(r=>{
    const cs=byRoom[r.id]||[]; if(!cs.length)return;
    const idxOf={}; cs.forEach((c,i)=>idxOf[c.id]=i);
    const rnd=mulberry(Math.floor(hash(r.id)*1e9));
    const R=7+Math.sqrt(cs.length)*1.35;
    const P=cs.map(()=>{const a=rnd()*Math.PI*2,d=Math.sqrt(rnd())*R;return{x:Math.cos(a)*d,y:Math.sin(a)*d}});
    const es=(edgesByRoom[r.id]||[]).filter(e=>idxOf[e.from]!=null&&idxOf[e.to]!=null).map(e=>[idxOf[e.from],idxOf[e.to]]);
    for(let it=0;it<46;it++){ es.forEach(([a,b])=>{const A=P[a],B=P[b];const dx=B.x-A.x,dy=B.y-A.y;A.x+=dx*0.02;A.y+=dy*0.02;B.x-=dx*0.02;B.y-=dy*0.02;});
      P.forEach((p,i)=>{p.x*=0.995;p.y*=0.995; const o=P[(i*7+3)%P.length]; const dx=p.x-o.x,dy=p.y-o.y,d2=dx*dx+dy*dy+4; p.x+=dx/d2*0.6; p.y+=dy/d2*0.6;}); }
    const C=centers[r.id]; const up=Math.abs(C.y)>90?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);
    const tx=new THREE.Vector3().crossVectors(up,C).normalize(); const ty=new THREE.Vector3().crossVectors(C,tx).normalize();
    const geo=new THREE.BufferGeometry(); const arr=new Float32Array(cs.length*3); const col=new Float32Array(cs.length*3); const siz=new Float32Array(cs.length);
    const base=new THREE.Color(r.color);
    cs.forEach((c,i)=>{ const v=C.clone().addScaledVector(tx,P[i].x).addScaledVector(ty,P[i].y); c._v=v;
      arr.set([v.x,v.y,v.z],i*3); const cc=base.clone().lerp(new THREE.Color('#ffffff'),(c.b||0.4)*0.45); col.set([cc.r,cc.g,cc.b],i*3); siz[i]=1.1+(c.b||0.4)*2.6; });
    geo.setAttribute('position',new THREE.BufferAttribute(arr,3)); geo.setAttribute('color',new THREE.BufferAttribute(col,3)); geo.setAttribute('psize',new THREE.BufferAttribute(siz,1));
    const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,
      vertexShader:'attribute float psize; varying vec3 vC; void main(){vC=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=psize*(240.0/-mv.z); gl_Position=projectionMatrix*mv;}',
      fragmentShader:'varying vec3 vC; void main(){ vec2 d=gl_PointCoord-0.5; float a=smoothstep(0.5,0.05,length(d)); gl_FragColor=vec4(vC,a); }'});
    const pts=new THREE.Points(geo,mat); pts.userData.room=r.id; group.add(pts);
    const lg=new THREE.BufferGeometry(); const la=new Float32Array(es.length*6);
    es.forEach((e,i)=>{ const A=cs[e[0]]._v,B=cs[e[1]]._v; la.set([A.x,A.y,A.z,B.x,B.y,B.z],i*6); });
    lg.setAttribute('position',new THREE.BufferAttribute(la,3));
    const lines=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:r.color,transparent:true,opacity:0.4})); lines.visible=false; group.add(lines);
    const img=new Image(); img.onload=()=>{ const cv=document.createElement('canvas'); cv.width=cv.height=512; cv.getContext('2d').drawImage(img,0,0,512,512);
      const tex=new THREE.CanvasTexture(cv); const pm=new THREE.Mesh(new THREE.PlaneGeometry(R*2.5,R*2.5),
        new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:+$('#rng-op').value/100,depthWrite:false}));
      pm.position.copy(C).addScaledVector(C.clone().normalize(),-4); pm.lookAt(pm.position.clone().add(C)); group.add(pm); artPlanes.push(pm); };
    img.src='illustrations/'+r.id+'.svg';
    roomObjs[r.id]={pts,lines,R};
    const el=document.createElement('div'); el.className='lbl'; el.textContent=(LANG==='ja'?r.name.ja:r.name.en)+' '+cs.length; el.style.color=r.color;
    $('#labels').appendChild(el); labelEls[r.id]=el;
    const row=document.createElement('button'); row.className='room-row';
    row.innerHTML='<span class="dot" style="background:'+r.color+'"></span>'+(LANG==='ja'?r.name.ja:r.name.en)+'<span class="cnt">'+cs.length+'</span>';
    row.onclick=()=>focusOn(r.id); $('#rooms').appendChild(row);
  });
  sunMesh=new THREE.Mesh(new THREE.SphereGeometry(5.5,32,32),new THREE.MeshBasicMaterial({color:0xffc94d})); group.add(sunMesh);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(8.5,32,32),new THREE.MeshBasicMaterial({color:0xff9d2e,transparent:true,opacity:0.25})); group.add(glow);
  earthMesh=new THREE.Mesh(new THREE.SphereGeometry(3.4,32,32),new THREE.MeshBasicMaterial({color:0x3d7bd9})); earthMesh.position.set(34,10,18); group.add(earthMesh);
  bindInput();
}
function focusOn(room){ focusRoom=room; targetDist=Math.max(16,(roomObjs[room]?roomObjs[room].R*2.4:40));
  targetQuat=new THREE.Quaternion().setFromUnitVectors(centers[room].clone().normalize(),new THREE.Vector3(0,0,1));
  Object.entries(roomObjs).forEach(([id,o])=>o.lines.visible=(id===room)); }
function goHome(){ focusRoom=null; targetQuat=new THREE.Quaternion(); targetDist=260; Object.values(roomObjs).forEach(o=>o.lines.visible=false); hideCard(); }
function showCard(c){ const r=IDX.rooms.find(x=>x.id===c.room); $('#card').style.display='block';
  $('#card-room').textContent=(LANG==='ja'?r.name.ja:r.name.en)+' — '+(c.id);
  $('#card-title').textContent=c.title||c.id;
  $('#card-meta').innerHTML=[c.year?('年 / Year: '+c.year):'',c.author?('作者 / Author: '+c.author):'',(c.tags&&c.tags.length)?('分類 / Tags: '+c.tags.join(' · ')):'',c.num?('代表数字 / Figure: '+c.num.kind+' = '+c.num.value):''].filter(Boolean).join('<br>');
  $('#card-link').textContent=T[LANG].open; $('#card-link').href=r.url; }
function showSun(){ $('#card').style.display='block'; $('#card-room').textContent='STUDIO'; $('#card-title').textContent=T[LANG].sun;
  $('#card-meta').textContent=LANG==='ja'?'STUDIO全体の入口と、今日のおすすめへ。':'Entrance to all of STUDIO and today\u2019s picks.';
  $('#card-link').textContent=T[LANG].open; $('#card-link').href='https://christopher-studio.github.io/'; }
function showEarth(){ const pins=IDX.cards.filter(c=>typeof c.lat==='number'&&typeof c.lng==='number');
  $('#card').style.display='block'; $('#card-room').textContent='STUDIO'; $('#card-title').textContent=T[LANG].earth;
  $('#card-meta').innerHTML=T[LANG].pins+': '+pins.length+'<br>'+(LANG==='ja'?'地球儀本体は ART 地球儀レーンの成果物と接続する差し込み口（window.STUDIO_EARTH_GLOBE_URL）から開きます。':'The globe itself plugs in from the ART globe lane via window.STUDIO_EARTH_GLOBE_URL.');
  $('#card-link').textContent=T[LANG].open; $('#card-link').href=window.STUDIO_EARTH_GLOBE_URL||'https://christopher-studio.github.io/art/'; }
function hideCard(){ $('#card').style.display='none'; }
function bindInput(){ const el=renderer.domElement; let drag=false,lx=0,ly=0,pinch=0,moved=0;
  el.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;moved=0;el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{ if(!drag)return; const dx=e.clientX-lx,dy=e.clientY-ly; moved+=Math.abs(dx)+Math.abs(dy);
    targetQuat=null; const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(dy*0.005,dx*0.005,0)); group.quaternion.premultiply(q); lx=e.clientX;ly=e.clientY; });
  el.addEventListener('pointerup',e=>{ drag=false; if(moved<6) pick(e.clientX,e.clientY); });
  el.addEventListener('wheel',e=>{ e.preventDefault(); targetDist=Math.max(10,Math.min(420,targetDist+e.deltaY*0.25)); },{passive:false});
  el.addEventListener('touchmove',e=>{ if(e.touches.length===2){ const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
    if(pinch) targetDist=Math.max(10,Math.min(420,targetDist+(pinch-d)*0.3)); pinch=d; } },{passive:true});
  el.addEventListener('touchend',()=>pinch=0);
  el.addEventListener('dblclick',()=>goHome());
}
function pick(cx,cy){ const pointer=new THREE.Vector2((cx/innerWidth)*2-1,-(cy/innerHeight)*2+1); ray=new THREE.Raycaster(); ray.params.Points.threshold=2.2; ray.setFromCamera(pointer,camera);
  const hits=ray.intersectObjects([sunMesh,earthMesh],false);
  if(hits.length){ (hits[0].object===sunMesh?showSun:showEarth)(); return; }
  const ph=ray.intersectObjects(Object.values(roomObjs).map(o=>o.pts),false);
  if(ph.length){ const room=ph[0].object.userData.room; const cs=IDX.cards.filter(c=>c.room===room); const c=cs[ph[0].index]; if(c){ if(focusRoom!==room) focusOn(room); showCard(c); } return; }
  hideCard(); }
function animate(){ requestAnimationFrame(animate); if(targetQuat) group.quaternion.slerp(targetQuat,0.07); camDist+=(targetDist-camDist)*0.06;
  camera.position.setLength(camDist); camera.lookAt(0,0,0); group.updateMatrixWorld();
  Object.entries(labelEls).forEach(([id,el])=>{ const v=centers[id].clone().applyMatrix4(group.matrixWorld).project(camera);
    if(v.z>1){el.style.display='none';return;} el.style.display='block';
    el.style.left=((v.x*0.5+0.5)*innerWidth)+'px'; el.style.top=((-v.y*0.5+0.5)*innerHeight)+'px';
    el.style.opacity=focusRoom&&focusRoom!==id?0.25:0.95; });
  renderer.render(scene,camera); }
addEventListener('resize',()=>{ if(!renderer)return; camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });
$('#btn-home').onclick=goHome; $('#card-x').onclick=hideCard;
$('#btn-fs').onclick=()=>{ const a=$('#app'); a.classList.toggle('fs'); if(a.classList.contains('fs')){ if(a.requestFullscreen) a.requestFullscreen().catch(()=>{}); } else if(document.fullscreenElement) document.exitFullscreen();
  setTimeout(()=>{ if(renderer){renderer.setSize(innerWidth,innerHeight); camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();} },60); };
$('#chk-art').onchange=e=>artPlanes.forEach(p=>p.visible=e.target.checked);
$('#rng-op').oninput=e=>artPlanes.forEach(p=>p.material.opacity=+e.target.value/100);
$('#btn-lang').onclick=()=>{ LANG=LANG==='ja'?'en':'ja'; $('#btn-lang').textContent=LANG==='ja'?'EN':'JA'; $('#t-basis').textContent=T[LANG].basis; };
$('#t-basis').textContent=T.ja.basis;
load();
