// 『宵祓い YOIBARAI』 第1スライス — Three.js 三人称ボス戦プロトタイプ
import * as THREE from 'three';

/* ================= ユーティリティ ================= */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
function angLerp(a, b, t) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
  return a + d * clamp(t, 0, 1);
}
function fmtTime(s) {
  const m = Math.floor(s / 60), ss = s - m * 60;
  return m + ':' + ss.toFixed(2).padStart(5, '0');
}

/* ================= ゲーム状態 ================= */
const DIFFS = {
  easy:   { label: '易しい', bossHp: 850,  bossDmg: 0.65, playerDmg: 1.25 },
  normal: { label: '標準',   bossHp: 1200, bossDmg: 1.0,  playerDmg: 1.0 },
  hard:   { label: '難しい', bossHp: 1550, bossDmg: 1.35, playerDmg: 0.9 },
};
const G = {
  mode: 'title',            // title | battle | paused | result
  diff: 'normal',
  volume: 0.6, quality: 'high', camSens: 1.0,
  time: 0, battleTime: 0,
  mikiri: 0, hitsTaken: 0, combo: 0, maxCombo: 0, comboTimer: 0,
  gauge: 0, result: null, enraged: false,
};
window.__game = { G }; // プローブ用フック（後段で拡張）

/* ================= 音（WebAudio合成） ================= */
let AC = null;
function audio() { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); return AC; }
function beep(freq, dur, type = 'sine', vol = 0.15, slide = 0) {
  if (G.volume <= 0) return;
  try {
    const ac = audio(), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ac.currentTime + dur);
    g.gain.setValueAtTime(vol * G.volume, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  } catch (e) { /* 音が出なくてもゲームは続く */ }
}
const sfx = {
  swing: () => beep(720, 0.09, 'sawtooth', 0.05, -500),
  hit:   () => { beep(190, 0.1, 'square', 0.12, -80); beep(1200, 0.05, 'triangle', 0.06); },
  hurt:  () => beep(120, 0.22, 'sawtooth', 0.16, -50),
  dodge: () => beep(420, 0.12, 'sine', 0.07, 320),
  counter: () => { beep(1560, 0.16, 'triangle', 0.14); setTimeout(() => beep(2090, 0.2, 'triangle', 0.12), 60); },
  roar:  () => { beep(82, 0.7, 'sawtooth', 0.2, 40); beep(55, 0.8, 'square', 0.12, 20); },
  boom:  () => beep(64, 0.5, 'sine', 0.24, -30),
  ring:  () => beep(1180, 0.3, 'sine', 0.08, 240),
};

/* ================= Three セットアップ ================= */
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xdd9a6a, 60, 240);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 600);

const hemi = new THREE.HemisphereLight(0xffd9b0, 0x33455e, 0.85);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb36b, 2.0);
sun.position.set(-40, 26, -30);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -45; sun.shadow.camera.right = 45;
sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45;
sun.shadow.camera.far = 160;
scene.add(sun);
const fill = new THREE.DirectionalLight(0x7fb4d8, 0.35);
fill.position.set(30, 20, 40); scene.add(fill);

/* 空：グラデーション＋太陽/日食シェーダ */
const skyUni = { uEclipse: { value: 0 }, uTime: { value: 0 }, uDusk: { value: 1 } };
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(420, 32, 20),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: skyUni,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 vDir; uniform float uEclipse; uniform float uTime; uniform float uDusk;
      void main(){
        float h = clamp(vDir.y, -0.12, 1.0);
        vec3 zen = mix(vec3(0.20,0.34,0.62), vec3(0.05,0.06,0.16), uEclipse);
        vec3 mid = mix(vec3(0.98,0.62,0.36), vec3(0.23,0.14,0.24), uEclipse);
        vec3 hor = mix(vec3(1.0,0.80,0.52), vec3(0.45,0.22,0.20), uEclipse);
        // 昼（惑星マップ側）→ 夕景（アリーナ）への地続き遷移
        zen = mix(vec3(0.36,0.58,0.92), zen, uDusk);
        mid = mix(vec3(0.62,0.76,0.94), mid, uDusk);
        hor = mix(vec3(0.88,0.92,0.97), hor, uDusk);
        vec3 col = mix(hor, mid, smoothstep(0.0,0.22,h));
        col = mix(col, zen, smoothstep(0.18,0.75,h));
        vec3 sunDir = normalize(vec3(-0.55,0.30,-0.42));
        float d = dot(normalize(vDir), sunDir);
        float disc = smoothstep(0.9993,0.9997,d);
        float glow = pow(max(d,0.0), 18.0) * 0.55 + pow(max(d,0.0), 90.0)*0.7;
        vec3 sunCol = mix(vec3(1.0,0.85,0.55), vec3(0.02,0.02,0.03), uEclipse);
        col += vec3(1.0,0.55,0.25) * glow * (1.0 - uEclipse*0.75);
        col = mix(col, sunCol, disc);
        float corona = smoothstep(0.9988,0.9993,d) - disc;
        col += vec3(1.0,0.92,0.75) * corona * uEclipse * 1.6;
        gl_FragColor = vec4(col, 1.0);
      }`,
  })
);
scene.add(sky);

/* ================= アリーナ ================= */
const ARENA_R = 34;
const world = new THREE.Group(); scene.add(world);
const MAT = {
  vermillion: new THREE.MeshStandardMaterial({ color: 0xc23a24, roughness: 0.62 }),
  vermillionDark: new THREE.MeshStandardMaterial({ color: 0x9c2c1a, roughness: 0.7 }),
  woodDark: new THREE.MeshStandardMaterial({ color: 0x4a3423, roughness: 0.85 }),
  stone: new THREE.MeshStandardMaterial({ color: 0x8d9299, roughness: 0.95 }),
  stoneDark: new THREE.MeshStandardMaterial({ color: 0x5d6167, roughness: 0.95 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd9a92c, roughness: 0.3, metalness: 0.85 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf5f1e8, roughness: 0.9 }),
};

/* 水面 */
const waterUni = { uTime: { value: 0 } };
const water = new THREE.Mesh(
  new THREE.CircleGeometry(90, 48),
  new THREE.MeshPhongMaterial({ color: 0x39657e, shininess: 160, specular: 0xffc890, transparent: true, opacity: 0.94 })
);
water.rotation.x = -Math.PI / 2; water.receiveShadow = true;
world.add(water);
/* 水底の社殿シルエット盤（浅い水庭の床） */
const floorDisc = new THREE.Mesh(
  new THREE.CircleGeometry(ARENA_R + 3, 48),
  new THREE.MeshStandardMaterial({ color: 0x746a5c, roughness: 1 })
);
floorDisc.rotation.x = -Math.PI / 2; floorDisc.position.y = -0.32; floorDisc.receiveShadow = true;
world.add(floorDisc);
/* 夕日の道（水面の反射グリント帯） */
const sunPath = new THREE.Mesh(
  new THREE.PlaneGeometry(16, 120),
  new THREE.MeshBasicMaterial({ color: 0xff9c46, transparent: true, opacity: 0.20, blending: THREE.AdditiveBlending, depthWrite: false })
);
sunPath.rotation.x = -Math.PI / 2; sunPath.rotation.z = Math.atan2(-0.42, -0.55) + Math.PI / 2;
sunPath.position.set(-26, 0.02, -20);
world.add(sunPath);

/* 鳥居 */
function makeTorii(scale = 1, main = false) {
  const g = new THREE.Group();
  const pillarGeo = new THREE.CylinderGeometry(0.42, 0.5, 7.4, 12);
  [-2.6, 2.6].forEach(x => {
    const p = new THREE.Mesh(pillarGeo, MAT.vermillion);
    p.position.set(x, 3.7, 0); p.castShadow = true; g.add(p);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.85, 0.5, 12), MAT.stoneDark);
    base.position.set(x, 0.25, 0); g.add(base);
  });
  const top = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.62, 0.9), MAT.vermillionDark);
  top.position.y = 7.55; top.castShadow = true; g.add(top);
  const topCurve = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.4, 0.7), MAT.vermillion);
  topCurve.position.y = 8.0; g.add(topCurve);
  const mid = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.45, 0.6), MAT.vermillion);
  mid.position.y = 5.9; g.add(mid);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.5, 0.3), main ? MAT.gold : MAT.woodDark);
  plaque.position.y = 6.7; g.add(plaque);
  g.scale.setScalar(scale);
  return g;
}
const toriiMain = makeTorii(1.5, true); toriiMain.position.set(0, 0, -ARENA_R - 4); world.add(toriiMain);
const toriiL = makeTorii(0.9); toriiL.position.set(-ARENA_R - 2, 0, 6); toriiL.rotation.y = Math.PI / 2.4; world.add(toriiL);
const toriiR = makeTorii(0.9); toriiR.position.set(ARENA_R + 2, 0, 6); toriiR.rotation.y = -Math.PI / 2.4; world.add(toriiR);
const toriiBack = makeTorii(1.1); toriiBack.position.set(6, 0, ARENA_R + 5); toriiBack.rotation.y = Math.PI; world.add(toriiBack);

/* 石灯籠 */
function makeLantern() {
  const g = new THREE.Group();
  const add = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = true; g.add(m); return m; };
  add(new THREE.BoxGeometry(1.1, 0.28, 1.1), MAT.stoneDark, 0.14);
  add(new THREE.CylinderGeometry(0.17, 0.22, 1.5, 8), MAT.stone, 1.0);
  add(new THREE.BoxGeometry(0.95, 0.22, 0.95), MAT.stone, 1.85);
  const fire = add(new THREE.BoxGeometry(0.62, 0.55, 0.62),
    new THREE.MeshStandardMaterial({ color: 0xffca7a, emissive: 0xff9c3c, emissiveIntensity: 1.6 }), 2.25);
  add(new THREE.ConeGeometry(0.85, 0.55, 4), MAT.stoneDark, 2.8).rotation.y = Math.PI / 4;
  add(new THREE.SphereGeometry(0.11, 8, 8), MAT.stoneDark, 3.2);
  const l = new THREE.PointLight(0xffa050, 6, 9, 1.8); l.position.y = 2.25; g.add(l);
  g.userData.fire = fire;
  return g;
}
const lanterns = [];
[[-9, -12], [9, -12], [-13, 4], [13, 4], [-6, 14], [7, 15]].forEach(([x, z]) => {
  const l = makeLantern(); l.position.set(x, 0, z); world.add(l); lanterns.push(l);
});

/* 桜・紅葉の木 */
function makeTree(pink) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 3.4, 7), MAT.woodDark);
  trunk.position.y = 1.7; trunk.castShadow = true; g.add(trunk);
  const canopyMat = new THREE.MeshStandardMaterial({ color: pink ? 0xe89bb4 : 0xc4542e, roughness: 1 });
  [[0, 4.4, 0, 2.1], [1.3, 3.8, 0.4, 1.5], [-1.2, 3.9, -0.3, 1.4], [0.3, 3.5, 1.0, 1.2]].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), canopyMat);
    s.position.set(x, y, z); s.castShadow = true; g.add(s);
  });
  return g;
}
[[-20, -18, 1], [21, -16, 0], [-24, 8, 0], [24, 10, 1], [-14, 24, 0], [16, 25, 1]].forEach(([x, z, p]) => {
  const t = makeTree(p === 1); t.position.set(x, 0, z); t.rotation.y = rand(0, TAU); world.add(t);
});

/* 障害物コライダ（鳥居の柱・石灯籠・木の幹）。プレイヤーは接線成分を残して
   押し出される（＝引っかからず滑って抜ける）。柱は台座半径、灯籠は台座半幅、
   幹は幹半径で登録する（2026-12-25 実機動画「柱に引っかかって動けない」対策）。 */
const OBSTACLES = [];
[toriiMain, toriiL, toriiR, toriiBack].forEach(g => {
  g.updateMatrixWorld(true);
  [-2.6, 2.6].forEach(lx => {
    const v = new THREE.Vector3(lx, 0, 0).applyMatrix4(g.matrixWorld);
    OBSTACLES.push({ x: v.x, z: v.z, r: 0.9 * g.scale.x });
  });
});
lanterns.forEach(l => OBSTACLES.push({ x: l.position.x, z: l.position.z, r: 0.62 }));
[[-20, -18], [21, -16], [-24, 8], [24, 10], [-14, 24], [16, 25]].forEach(([x, z]) =>
  OBSTACLES.push({ x, z, r: 0.5 }));

/* 遠景の山並み */
const mtnMat = new THREE.MeshBasicMaterial({ color: 0x6b4a63, fog: true });
for (let i = 0; i < 9; i++) {
  const a = (i / 9) * TAU + rand(-0.15, 0.15);
  const m = new THREE.Mesh(new THREE.ConeGeometry(rand(26, 44), rand(20, 38), 5), mtnMat);
  m.position.set(Math.cos(a) * 165, 4, Math.sin(a) * 165);
  world.add(m);
}

/* 柔らかい円形スプライト（粒子・花びら用） */
function makeDotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.7)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  return t;
}
const dotTex = makeDotTexture();

/* 花びら粒子 */
const PETALS = 260;
const petalGeo = new THREE.BufferGeometry();
const petalPos = new Float32Array(PETALS * 3);
const petalSeed = new Float32Array(PETALS);
for (let i = 0; i < PETALS; i++) {
  petalPos[i * 3] = rand(-45, 45); petalPos[i * 3 + 1] = rand(0, 22); petalPos[i * 3 + 2] = rand(-45, 45);
  petalSeed[i] = rand(0, 100);
}
petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
const petals = new THREE.Points(petalGeo, new THREE.PointsMaterial({
  color: 0xf6b8c8, size: 0.34, transparent: true, opacity: 0.85, sizeAttenuation: true,
  map: dotTex, depthWrite: false }));
scene.add(petals);

/* 波紋リング（使い回しプール） */
const ripples = [];
for (let i = 0; i < 24; i++) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 32),
    new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.03; m.visible = false;
  scene.add(m); ripples.push({ mesh: m, t: 1e9, max: 1 });
}
let rippleIdx = 0;
function spawnRipple(x, z, scale = 1, color = 0xdff4ff) {
  const r = ripples[rippleIdx++ % ripples.length];
  r.mesh.position.x = x; r.mesh.position.z = z;
  r.mesh.material.color.setHex(color);
  r.t = 0; r.max = rand(0.7, 1.1); r.scale = scale; r.mesh.visible = true;
}

/* パーティクル（ヒット火花・水しぶき・炎） */
const PMAX = 600;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(PMAX * 3);
const pCol = new Float32Array(PMAX * 3);
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const points = new THREE.Points(pGeo, new THREE.PointsMaterial({
  size: 0.3, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, map: dotTex }));
scene.add(points);
const parts = [];
function spawnParticles(x, y, z, n, color, speed = 6, up = 4, life = 0.6, grav = -9) {
  const c = new THREE.Color(color);
  for (let i = 0; i < n; i++) {
    if (parts.length >= PMAX) parts.shift();
    const a = rand(0, TAU), r = rand(0.2, 1) * speed;
    parts.push({ x, y, z, vx: Math.cos(a) * r, vy: rand(0.3, 1) * up, vz: Math.sin(a) * r,
      life: rand(0.6, 1.15) * life, maxLife: life, r: c.r, g: c.g, b: c.b, grav });
  }
}
function updateParticles(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.y < 0.05) { p.y = 0.05; p.vy *= -0.3; }
  }
  for (let i = 0; i < PMAX; i++) {
    const p = parts[i];
    if (p) { pPos[i * 3] = p.x; pPos[i * 3 + 1] = p.y; pPos[i * 3 + 2] = p.z;
      const f = clamp(p.life / p.maxLife, 0, 1);
      pCol[i * 3] = p.r * f + 0.05; pCol[i * 3 + 1] = p.g * f + 0.03; pCol[i * 3 + 2] = p.b * f; }
    else { pPos[i * 3 + 1] = -50; }
  }
  pGeo.attributes.position.needsUpdate = true;
  pGeo.attributes.color.needsUpdate = true;
}

/* ================= プレイヤー（祓い手） ================= */
function buildPlayer() {
  const g = new THREE.Group();
  const black = new THREE.MeshStandardMaterial({ color: 0x23242c, roughness: 0.8 });
  const whiteM = new THREE.MeshStandardMaterial({ color: 0xf2ede2, roughness: 0.85 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xe8c39a, roughness: 0.7 });
  const red = new THREE.MeshStandardMaterial({ color: 0xc22e1e, roughness: 0.75 });
  const add = (parent, geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
  };
  // 脚（ヒップピボット）
  const legGeo = new THREE.BoxGeometry(0.21, 0.85, 0.24);
  legGeo.translate(0, -0.42, 0);
  const legL = add(g, legGeo, black, -0.16, 0.88, 0);
  const legR = add(g, legGeo, black, 0.16, 0.88, 0);
  // 胴：黒白の装束
  const torso = new THREE.Group(); torso.position.y = 0.88; g.add(torso);
  add(torso, new THREE.BoxGeometry(0.62, 0.72, 0.36), black, 0, 0.36, 0);
  add(torso, new THREE.BoxGeometry(0.64, 0.2, 0.38), whiteM, 0, 0.62, 0);       // 白い襟元帯
  add(torso, new THREE.BoxGeometry(0.14, 0.74, 0.385), whiteM, -0.1, 0.36, 0);   // 打ち合わせ
  add(torso, new THREE.BoxGeometry(0.66, 0.13, 0.39), red, 0, 0.08, 0);          // 赤い帯
  // 頭＋白髪
  const headG = new THREE.Group(); headG.position.y = 1.62; g.add(headG);
  add(headG, new THREE.SphereGeometry(0.21, 16, 14), skin, 0, 0.1, 0);
  add(headG, new THREE.SphereGeometry(0.225, 16, 12), whiteM, 0, 0.17, -0.02);  // 髪（後頭部）
  add(headG, new THREE.BoxGeometry(0.4, 0.1, 0.4), whiteM, 0, 0.26, 0);          // 髪（天面）
  add(headG, new THREE.ConeGeometry(0.09, 0.42, 8), whiteM, 0.05, 0.48, -0.05);  // 結い上げ
  add(headG, new THREE.BoxGeometry(0.1, 0.34, 0.05), whiteM, -0.19, 0.0, 0.02);   // サイドの毛束
  add(headG, new THREE.BoxGeometry(0.1, 0.34, 0.05), whiteM, 0.19, 0.0, 0.02);
  // 左腕
  const armGeo = new THREE.BoxGeometry(0.17, 0.68, 0.19); armGeo.translate(0, -0.3, 0);
  const armL = add(g, armGeo, black, -0.42, 1.5, 0);
  // 右腕＋大剣（ショルダーピボット）
  const armR = new THREE.Group(); armR.position.set(0.42, 1.52, 0); g.add(armR);
  const armRm = new THREE.Mesh(armGeo, whiteM); armRm.castShadow = true; armR.add(armRm);
  const sword = new THREE.Group(); sword.position.set(0, -0.62, 0.05); armR.add(sword);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 8), MAT.woodDark);
  grip.rotation.x = Math.PI / 2; sword.add(grip);
  const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 12), MAT.gold);
  guard.rotation.x = Math.PI / 2; guard.position.z = 0.18; sword.add(guard);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xbdf3ff, emissive: 0x2fb9d8, emissiveIntensity: 1.5, roughness: 0.25, metalness: 0.4 });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.035, 1.55), bladeMat);
  blade.position.z = 0.98; blade.castShadow = true; sword.add(blade);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 4), bladeMat);
  tip.rotation.x = Math.PI / 2; tip.position.z = 1.87; sword.add(tip);
  const swordLight = new THREE.PointLight(0x46d8f0, 5, 7, 1.6); swordLight.position.z = 0.9; sword.add(swordLight);
  // 斬撃の弧（スイング中だけ表示）
  const arc = new THREE.Mesh(new THREE.RingGeometry(0.7, 2.1, 24, 1, 0, 1.9),
    new THREE.MeshBasicMaterial({ color: 0x9feaff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  arc.position.set(0, -0.6, 0.4); arc.rotation.x = 0.4; armR.add(arc);
  // 赤いスカーフ（3節、風で揺れる）
  const scarf = [];
  let scarfParent = g;
  for (let i = 0; i < 3; i++) {
    const seg = new THREE.Group(); seg.position.set(0, i === 0 ? 1.52 : -0.3, i === 0 ? -0.2 : 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.3 - i * 0.05, 0.34, 0.045), red);
    m.position.y = -0.16; m.castShadow = true; seg.add(m);
    scarfParent.add(seg); scarf.push(seg); scarfParent = seg;
  }
  g.userData = { legL, legR, torso, headG, armL, armR, sword, arc, scarf, bladeMat };
  return g;
}
const playerMesh = buildPlayer(); scene.add(playerMesh);

/* 残像 */
const ghosts = [];
function spawnGhost() {
  const c = playerMesh.clone(true);
  c.traverse(o => {
    if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: 0x54d8ee, transparent: true, opacity: 0.32, depthWrite: false }); o.castShadow = false; }
    if (o.isLight) o.visible = false;
  });
  c.position.copy(playerMesh.position); c.rotation.copy(playerMesh.rotation);
  scene.add(c); ghosts.push({ mesh: c, life: 0.32 });
}
function updateGhosts(dt) {
  for (let i = ghosts.length - 1; i >= 0; i--) {
    const gh = ghosts[i]; gh.life -= dt;
    gh.mesh.traverse(o => { if (o.isMesh) o.material.opacity = Math.max(0, gh.life); });
    if (gh.life <= 0) { scene.remove(gh.mesh); ghosts.splice(i, 1); }
  }
}

/* ================= ボス（日輪の神獣ハクエイ） ================= */
function buildBoss() {
  const g = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: 0xf6f2e9, roughness: 0.95 });
  const furShade = new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: 1 });
  const darkLeg = new THREE.MeshStandardMaterial({ color: 0x3a2b4a, roughness: 0.8 });
  const redM = new THREE.MeshStandardMaterial({ color: 0xb8352a, roughness: 0.7 });
  const add = (parent, geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
  };
  // 胴
  const body = add(g, new THREE.SphereGeometry(1.9, 24, 18), fur, 0, 2.6, 0);
  body.scale.set(1, 0.92, 1.3);
  add(g, new THREE.SphereGeometry(1.55, 20, 14), furShade, 0, 2.3, -1.2).scale.set(1, 0.9, 1);
  // たてがみ（頭の周りの毛玉クラスタ）
  const mane = new THREE.Group(); mane.position.set(0, 3.3, 2.0); g.add(mane);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    add(mane, new THREE.SphereGeometry(rand(0.5, 0.72), 10, 8), fur, Math.cos(a) * 0.95, Math.sin(a) * 0.85, rand(-0.15, 0.15));
  }
  // 頭
  const head = new THREE.Group(); head.position.set(0, 3.35, 2.35); g.add(head);
  add(head, new THREE.SphereGeometry(0.78, 18, 14), fur, 0, 0, 0);
  add(head, new THREE.ConeGeometry(0.34, 0.85, 10), furShade, 0, -0.18, 0.78).rotation.x = Math.PI / 2.2; // 鼻面
  add(head, new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshStandardMaterial({ color: 0x2a1c22 }), 0, -0.05, 1.18); // 鼻
  // 耳（赤）
  [-0.5, 0.5].forEach(x => {
    const ear = add(head, new THREE.ConeGeometry(0.2, 0.62, 8), redM, x, 0.62, -0.08);
    ear.rotation.z = x > 0 ? -0.35 : 0.35;
  });
  // 角（金の枝角）
  [-0.42, 0.42].forEach(x => {
    const base = new THREE.Group(); base.position.set(x, 0.62, -0.1); head.add(base);
    const a1 = add(base, new THREE.CylinderGeometry(0.06, 0.09, 1.0, 7), MAT.gold, 0, 0.45, 0);
    a1.rotation.z = x > 0 ? -0.3 : 0.3;
    const a2 = add(base, new THREE.CylinderGeometry(0.04, 0.06, 0.55, 7), MAT.gold, x > 0 ? 0.32 : -0.32, 0.72, 0);
    a2.rotation.z = x > 0 ? -1.0 : 1.0;
    const a3 = add(base, new THREE.CylinderGeometry(0.03, 0.05, 0.45, 7), MAT.gold, x > 0 ? 0.12 : -0.12, 0.95, -0.12);
    a3.rotation.x = 0.5;
  });
  // 目（橙に光る）
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xff8c2a, emissive: 0xff6a00, emissiveIntensity: 2.4 });
  [-0.32, 0.32].forEach(x => add(head, new THREE.SphereGeometry(0.105, 10, 8), eyeMat, x, 0.16, 0.74));
  // 脚（濃紫）＋金の爪
  const legs = [];
  [[-1.05, 1.25], [1.05, 1.25], [-1.05, -1.35], [1.05, -1.35]].forEach(([x, z]) => {
    const leg = new THREE.Group(); leg.position.set(x, 2.1, z); g.add(leg);
    add(leg, new THREE.CylinderGeometry(0.3, 0.24, 2.1, 10), darkLeg, 0, -1.0, 0);
    for (let c = -1; c <= 1; c++)
      add(leg, new THREE.ConeGeometry(0.07, 0.3, 6), MAT.gold, c * 0.14, -2.05, 0.18).rotation.x = Math.PI;
    legs.push(leg);
  });
  // 前脚（薙ぎ払い用に右前を独立）
  // 尾
  const tail = new THREE.Group(); tail.position.set(0, 3.1, -2.3); g.add(tail);
  add(tail, new THREE.CylinderGeometry(0.16, 0.3, 1.7, 8), fur, 0, 0.6, -0.5).rotation.x = 0.7;
  add(tail, new THREE.SphereGeometry(0.42, 10, 8), fur, 0, 1.25, -1.05);
  // 背の金の魔法陣（ハロー：トーラス＋棘）
  const halo = new THREE.Group(); halo.position.set(0, 3.6, -0.7); g.add(halo);
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.09, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0xe8b93a, emissive: 0xa8740a, emissiveIntensity: 0.9, metalness: 0.8, roughness: 0.3 }));
  halo.add(haloRing);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55, 6), haloRing.material);
    spike.position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0);
    spike.rotation.z = a - Math.PI / 2; halo.add(spike);
  }
  g.userData = { head, mane, halo, legs, eyeMat, body };
  return g;
}
const bossMesh = buildBoss(); scene.add(bossMesh);

/* 炎の予兆サークル＋噴火柱 */
const flames = [];
for (let i = 0; i < 8; i++) {
  const grp = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.7, 2.0, 36),
    new THREE.MeshBasicMaterial({ color: 0xff4a22, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; grp.add(ring);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.7, 36),
    new THREE.MeshBasicMaterial({ color: 0xff7a30, transparent: true, opacity: 0, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.035; grp.add(disc);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 7, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xff8c3a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  col.position.y = 3.5; grp.add(col);
  grp.visible = false; scene.add(grp);
  flames.push({ grp, ring, disc, col, state: 'idle', t: 0, x: 0, z: 0 });
}
function spawnFlame(x, z) {
  const f = flames.find(f => f.state === 'idle'); if (!f) return;
  f.state = 'tele'; f.t = 0; f.x = x; f.z = z;
  f.grp.position.set(x, 0, z); f.grp.visible = true;
}

/* 金の輪（飛翔体） */
const rings = [];
for (let i = 0; i < 10; i++) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.13, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0xf0c040, emissive: 0xc07f10, emissiveIntensity: 1.4, metalness: 0.7, roughness: 0.3 }));
  m.visible = false; scene.add(m);
  rings.push({ mesh: m, active: false, vx: 0, vz: 0, life: 0, spin: rand(2, 4) });
}
function spawnRing(x, y, z, tx, tz) {
  const r = rings.find(r => !r.active); if (!r) return;
  const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz) || 1;
  r.vx = dx / d * 15; r.vz = dz / d * 15;
  r.mesh.position.set(x, y, z); r.mesh.visible = true; r.active = true; r.life = 4;
  sfx.ring();
}

/* ================= エンティティ状態 ================= */
const P = {
  hp: 100, maxHp: 100, x: 0, z: 14, face: Math.PI, speed: 0,
  state: 'idle', t: 0, atkStage: 0, atkHitDone: false, bufferedAtk: false,
  dodgeT: 0, dodgeCd: 0, dodgeDirX: 0, dodgeDirZ: 1,
  counterT: 0, counterCd: 0, eCd: 0, rCd: 0, hurtT: 0, stepT: 0, walkPhase: 0,
};
const B = {
  hp: 1200, maxHp: 1200, x: 0, z: -10, face: 0,
  state: 'idle', t: 0, atkCd: 1.6, staggerMeter: 0, staggerCount: 0,
  chargeDirX: 0, chargeDirZ: 1, ringVolley: 0, ringTimer: 0, dead: false, walkPhase: 0,
};
const cam = { yaw: 0, pitch: 0.32, dist: 10.5, shake: 0 };
let hitStop = 0;

/* ================= 入力 ================= */
const keys = {};
const touch = { active: false, moveX: 0, moveY: 0, atk: false, dodge: false, q: false, e: false, r: false };
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (G.mode === 'battle') {
    if (e.code === 'KeyJ') tryAttack();
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { tryDodge(); e.preventDefault(); }
    if (e.code === 'KeyQ') tryCounterStance();
    if (e.code === 'KeyE') trySkillE();
    if (e.code === 'KeyR') trySkillR();
  }
  if (e.code === 'Escape') onEscape();
  if (G.mode === 'title') titleKeys(e.code);
});
addEventListener('keyup', e => { keys[e.code] = false; });
renderer.domElement.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && G.mode === 'battle' && e.button === 0 && !dragging.moved) tryAttack();
});
/* カメラドラッグ（ドラッグを開始したポインタ本人だけが回す）
   pointerId で持ち主を固定する。以前はポインタを区別せず、ドラッグ中に
   ジョイスティック側の指の pointermove まで拾ってカメラが回り続け、
   lx/ly の共有で指を持ち替えるたびに視点が跳んでいた
   （2026-12-25 実機動画で指摘・実測 dYaw 約 3.0 rad）。 */
const dragging = { on: false, moved: false, lx: 0, ly: 0, id: null };
renderer.domElement.addEventListener('pointerdown', e => {
  dragging.on = true; dragging.id = e.pointerId;
  dragging.moved = false; dragging.lx = e.clientX; dragging.ly = e.clientY;
});
addEventListener('pointermove', e => {
  if (!dragging.on || e.pointerId !== dragging.id) return;
  const dx = e.clientX - dragging.lx, dy = e.clientY - dragging.ly;
  if (Math.abs(dx) + Math.abs(dy) > 3) dragging.moved = true;
  dragging.lx = e.clientX; dragging.ly = e.clientY;
  cam.yaw -= dx * 0.005 * G.camSens;
  cam.pitch = clamp(cam.pitch + dy * 0.003 * G.camSens, 0.08, 1.0);
});
const endDrag = e => { if (e.pointerId === dragging.id) { dragging.on = false; dragging.id = null; } };
addEventListener('pointerup', endDrag);
addEventListener('pointercancel', endDrag);

/* ================= プレイヤー行動 ================= */
function moveInput() {
  let x = 0, y = 0;
  if (keys.KeyW || keys.ArrowUp) y -= 1;
  if (keys.KeyS || keys.ArrowDown) y += 1;
  if (keys.KeyA || keys.ArrowLeft) x -= 1;
  if (keys.KeyD || keys.ArrowRight) x += 1;
  if (touch.active && (Math.abs(touch.moveX) > 0.12 || Math.abs(touch.moveY) > 0.12)) { x = touch.moveX; y = touch.moveY; }
  const d = Math.hypot(x, y);
  if (d > 1) { x /= d; y /= d; }
  return { x, y };
}
/* 入力→ワールド変換（カメラ基準）。カメラは P + (sin yaw, cos yaw)*dist にいて
   視線はその逆向きなので、画面奥＝ -(sin yaw, cos yaw)、画面右＝ (cos yaw, -sin yaw)。
   速度 = 右*x + 奥*(-y) とする回転行列（行列式 +1）でなければならない。
   y 項の符号を誤って鏡映（行列式 -1）にすると前後軸だけ反転し、
   「前に進んでいるのに後ろに歩く」バグになる（2026-12-25 実機指摘で修正）。 */
function inputToWorld(mv) {
  const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
  return { x: mv.x * cy + mv.y * sy, z: -mv.x * sy + mv.y * cy };
}
function tryAttack() {
  if (P.state === 'attack') { if (P.t > 0.14) P.bufferedAtk = true; return; }
  if (P.state !== 'idle' && P.state !== 'run') return;
  startAttack(0);
}
function startAttack(stage) {
  P.state = 'attack'; P.t = 0; P.atkStage = stage; P.atkHitDone = false;
  // 近ければボスへソフトロック
  const d = Math.hypot(B.x - P.x, B.z - P.z);
  if (d < 16) P.face = Math.atan2(B.x - P.x, B.z - P.z);
  sfx.swing();
}
function tryDodge() {
  if (P.dodgeCd > 0 || P.state === 'dodge' || P.state === 'dead') return;
  const mv = moveInput();
  let dx = Math.sin(P.face), dz = Math.cos(P.face);
  if (mv.x || mv.y) {
    const w = inputToWorld(mv);
    dx = w.x; dz = w.z;
    const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  }
  P.dodgeDirX = dx; P.dodgeDirZ = dz;
  P.state = 'dodge'; P.t = 0; P.dodgeT = 0.34; P.dodgeCd = 0.55;
  spawnGhost(); sfx.dodge();
}
function tryCounterStance() {
  if (P.counterCd > 0 || P.state === 'dodge' || P.state === 'dead') return;
  P.state = 'counter'; P.t = 0; P.counterT = 0.5; P.counterCd = 1.1;
}
function trySkillE() {
  if (P.eCd > 0 || P.state === 'dead' || P.state === 'dodge') return;
  P.state = 'skillE'; P.t = 0; P.eCd = 6; P.atkHitDone = false;
  const d = Math.hypot(B.x - P.x, B.z - P.z);
  if (d < 18) P.face = Math.atan2(B.x - P.x, B.z - P.z);
  spawnGhost(); sfx.swing();
}
function trySkillR() {
  if (P.rCd > 0 || G.gauge < 50 || P.state === 'dead' || P.state === 'dodge') return;
  P.state = 'skillR'; P.t = 0; P.rCd = 1.2; G.gauge -= 50; P.atkHitDone = false;
  centerMsg('天 祓 い'); sfx.roar();
}

function damagePlayer(amount, srcX, srcZ, kind) {
  if (G.mode !== 'battle' || P.state === 'dead') return false;
  // 見切り構え中：成功
  if (P.state === 'counter' && P.counterT > 0) {
    doCounter(kind);
    return false;
  }
  if (P.state === 'dodge' && P.dodgeT > 0.04) return false; // 回避の無敵
  P.hp -= amount; G.hitsTaken++; P.combo = 0; P.hurtT = 0.35;
  P.state = 'hurt'; P.t = 0;
  const dx = P.x - srcX, dz = P.z - srcZ, l = Math.hypot(dx, dz) || 1;
  P.x += dx / l * 1.4; P.z += dz / l * 1.4;
  dmgFlash(); cam.shake = Math.max(cam.shake, 0.35); sfx.hurt();
  spawnParticles(P.x, 1.4, P.z, 14, 0xff5540, 5, 3, 0.5);
  if (P.hp <= 0) { P.hp = 0; P.state = 'dead'; P.t = 0; setTimeout(() => endBattle(false), 1400); }
  return true;
}
function doCounter(kind) {
  G.mikiri++; P.counterT = 0; P.state = 'counterHit'; P.t = 0;
  hitStop = 0.14; cam.shake = Math.max(cam.shake, 0.25);
  sfx.counter();
  damageBoss(90, true);
  spawnParticles(B.x, 3, B.z, 26, 0x7feaff, 8, 5, 0.7);
  centerMsg('見 切 り');
  if (kind === 'ring') { /* 輪は呼び出し側で消す */ }
}
function damageBoss(amount, isCounter = false) {
  if (B.dead) return;
  const mult = B.state === 'stagger' ? 1.5 : 1;
  B.hp -= amount * mult * DIFFS[G.diff].playerDmg;
  B.staggerMeter += amount;
  bossFlashT = 0.12;
  if (B.staggerMeter >= 300 && B.state !== 'stagger' && B.state !== 'dying') {
    B.staggerMeter = 0; B.state = 'stagger'; B.t = 0; B.staggerCount++;
    centerMsg('神獣が怯んだ');
    spawnParticles(B.x, 2.5, B.z, 30, 0xffe9a0, 7, 6, 0.8);
  }
  if (!G.enraged && B.hp <= B.maxHp * 0.5 && B.hp > 0) {
    G.enraged = true; B.state = 'roar'; B.t = 0;
    centerMsg('日輪が蝕まれる'); sfx.roar(); cam.shake = 0.7;
  }
  if (B.hp <= 0) {
    B.hp = 0; B.dead = true; B.state = 'dying'; B.t = 0;
    sfx.roar();
    setTimeout(() => endBattle(true), 2100);
  }
}
let bossFlashT = 0;

/* 斬撃の命中判定 */
function meleeCheck(range, arcCos, dmg, knock = 0) {
  const dx = B.x - P.x, dz = B.z - P.z;
  const d = Math.hypot(dx, dz);
  if (d > range + 2.2) return false;
  const fx = Math.sin(P.face), fz = Math.cos(P.face);
  const dot = (dx * fx + dz * fz) / (d || 1);
  if (dot < arcCos) return false;
  damageBoss(dmg);
  G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); G.comboTimer = 2.2;
  G.gauge = clamp(G.gauge + dmg * 0.22, 0, 100);
  hitStop = Math.max(hitStop, 0.045);
  sfx.hit();
  spawnParticles(B.x + rand(-1, 1), rand(1.5, 3.5), B.z + rand(-1, 1), 12, 0xffc46a, 6, 4, 0.5);
  spawnRipple(B.x, B.z, 1.6, 0xffe0b0);
  return true;
}

/* ================= プレイヤー更新 ================= */
function updatePlayer(dt) {
  const u = playerMesh.userData;
  P.t += dt;
  P.dodgeCd = Math.max(0, P.dodgeCd - dt);
  P.counterCd = Math.max(0, P.counterCd - dt);
  P.eCd = Math.max(0, P.eCd - dt);
  P.rCd = Math.max(0, P.rCd - dt);
  P.hurtT = Math.max(0, P.hurtT - dt);
  G.comboTimer -= dt; if (G.comboTimer <= 0) G.combo = 0;
  const mv = moveInput();
  const w = inputToWorld(mv);
  const wx = w.x, wz = w.z;
  let moving = false;

  if (P.state === 'idle' || P.state === 'run') {
    if (mv.x || mv.y) {
      moving = true;
      const sp = 7.2;
      P.x += wx * sp * dt; P.z += wz * sp * dt;
      P.face = angLerp(P.face, Math.atan2(wx, wz), dt * 14);
      P.state = 'run';
    } else P.state = 'idle';
  } else if (P.state === 'attack') {
    const dur = 0.34;
    // 小さな踏み込み
    P.x += Math.sin(P.face) * 3.4 * dt * (P.t < 0.12 ? 1 : 0);
    P.z += Math.cos(P.face) * 3.4 * dt * (P.t < 0.12 ? 1 : 0);
    if (!P.atkHitDone && P.t > 0.1) {
      P.atkHitDone = true;
      meleeCheck(3.6, 0.25, [26, 28, 38][P.atkStage]);
    }
    if (P.t >= dur) {
      if (P.bufferedAtk && P.atkStage < 2) { P.bufferedAtk = false; startAttack(P.atkStage + 1); }
      else { P.bufferedAtk = false; P.state = 'idle'; P.t = 0; }
    }
  } else if (P.state === 'dodge') {
    P.dodgeT -= dt;
    const sp = 19 * clamp(P.dodgeT / 0.34, 0, 1) + 4;
    P.x += P.dodgeDirX * sp * dt; P.z += P.dodgeDirZ * sp * dt;
    P.face = Math.atan2(P.dodgeDirX, P.dodgeDirZ);
    if (P.t > 0.1 && P.t < 0.3 && Math.random() < 0.5) spawnGhost();
    if (P.dodgeT <= 0) { P.state = 'idle'; P.t = 0; }
  } else if (P.state === 'counter') {
    P.counterT -= dt;
    if (P.counterT <= 0) { P.state = 'idle'; P.t = 0; }
  } else if (P.state === 'counterHit') {
    if (P.t > 0.3) { P.state = 'idle'; P.t = 0; }
  } else if (P.state === 'skillE') {
    const sp = 30 * (1 - P.t / 0.3);
    P.x += Math.sin(P.face) * sp * dt; P.z += Math.cos(P.face) * sp * dt;
    if (!P.atkHitDone && P.t > 0.05) { P.atkHitDone = true; meleeCheck(4.4, -0.2, 55); }
    if (Math.random() < 0.7) spawnGhost();
    if (P.t > 0.3) { P.state = 'idle'; P.t = 0; }
  } else if (P.state === 'skillR') {
    if (!P.atkHitDone && P.t > 0.35) {
      P.atkHitDone = true;
      const d = Math.hypot(B.x - P.x, B.z - P.z);
      if (d < 11) { damageBoss(150); G.combo += 3; G.maxCombo = Math.max(G.maxCombo, G.combo); }
      spawnParticles(P.x, 1.5, P.z, 60, 0x9feaff, 13, 8, 0.9);
      for (let i = 0; i < 3; i++) spawnRipple(P.x, P.z, 2 + i, 0x9feaff);
      cam.shake = Math.max(cam.shake, 0.4); hitStop = 0.1;
    }
    if (P.t > 0.8) { P.state = 'idle'; P.t = 0; }
  } else if (P.state === 'hurt') {
    if (P.t > 0.32) { P.state = 'idle'; P.t = 0; }
  } else if (P.state === 'dead') {
    playerMesh.rotation.x = lerp(playerMesh.rotation.x, -Math.PI / 2, dt * 3);
  }

  // アリーナ境界
  const dc = Math.hypot(P.x, P.z);
  if (dc > ARENA_R) { P.x *= ARENA_R / dc; P.z *= ARENA_R / dc; }

  /* --- 見た目 --- */
  playerMesh.position.set(P.x, 0, P.z);
  playerMesh.rotation.y = P.face;
  P.walkPhase += dt * (moving ? 11 : 2);
  const swing = moving ? Math.sin(P.walkPhase) * 0.55 : Math.sin(G.time * 2) * 0.04;
  u.legL.rotation.x = swing; u.legR.rotation.x = -swing;
  u.armL.rotation.x = -swing * 0.8;
  const bob = moving ? Math.abs(Math.sin(P.walkPhase)) * 0.09 : Math.sin(G.time * 2) * 0.02;
  playerMesh.position.y = P.state === 'dead' ? 0.25 : bob;
  // 右腕：状態でポーズ
  let armTarget = swing * 0.8, armZ = 0;
  if (P.state === 'attack') {
    const p = clamp(P.t / 0.34, 0, 1);
    const wind = P.atkStage === 1 ? -1 : 1;
    armTarget = wind * (p < 0.35 ? lerp(0.4, -2.0, p / 0.35) : lerp(-2.0, 1.1, (p - 0.35) / 0.65));
    armZ = P.atkStage === 2 ? Math.sin(p * Math.PI) * 0.8 : 0;
    u.arc.material.opacity = (p > 0.3 && p < 0.75) ? 0.55 : 0;
  } else if (P.state === 'counter' || P.state === 'counterHit') {
    armTarget = -1.5; armZ = 0.5; u.arc.material.opacity = 0;
  } else if (P.state === 'skillR') {
    armTarget = P.t < 0.35 ? -2.6 : 1.2; u.arc.material.opacity = P.t > 0.3 ? 0.7 : 0;
  } else if (P.state === 'skillE') {
    armTarget = 1.3; u.arc.material.opacity = 0.6;
  } else u.arc.material.opacity = 0;
  u.armR.rotation.x = lerp(u.armR.rotation.x, armTarget, dt * 30);
  u.armR.rotation.z = lerp(u.armR.rotation.z, armZ, dt * 20);
  // スカーフ
  u.scarf.forEach((s, i) => {
    s.rotation.x = Math.sin(G.time * 3.1 + i * 0.9) * 0.22 + (moving ? 0.35 : 0.08);
    s.rotation.z = Math.sin(G.time * 2.3 + i) * 0.1;
  });
  // 足元の波紋
  if (moving) {
    P.stepT -= dt;
    if (P.stepT <= 0) { P.stepT = 0.24; spawnRipple(P.x, P.z, 0.8); }
  }
  // 被弾点滅
  playerMesh.visible = !(P.hurtT > 0 && Math.floor(G.time * 18) % 2 === 0);
  if (P.state === 'dead') playerMesh.visible = true;
}

/* ================= ボス更新（FSM） ================= */
function bossFacePlayer(dt, rate = 6) {
  B.face = angLerp(B.face, Math.atan2(P.x - B.x, P.z - B.z), dt * rate);
}
function bossWalkTo(dt, tx, tz, speed) {
  const dx = tx - B.x, dz = tz - B.z, d = Math.hypot(dx, dz);
  if (d < 0.4) return;
  B.x += dx / d * speed * dt; B.z += dz / d * speed * dt;
  B.walkPhase += dt * speed * 1.4;
}
function updateBoss(dt) {
  const u = bossMesh.userData;
  B.t += dt;
  const dx = P.x - B.x, dz = P.z - B.z;
  const dist = Math.hypot(dx, dz);
  const dmgMul = DIFFS[G.diff].bossDmg;
  const speedMul = G.enraged ? 1.3 : 1;
  bossFlashT = Math.max(0, bossFlashT - dt);
  u.eyeMat.emissiveIntensity = G.enraged ? 3.6 : 2.4;

  switch (B.state) {
    case 'idle': {
      bossFacePlayer(dt);
      B.atkCd -= dt;
      if (dist > 8) bossWalkTo(dt, P.x, P.z, 3.4 * speedMul);
      else if (dist < 5.5) bossWalkTo(dt, B.x - dx, B.z - dz, 2.0);
      if (B.atkCd <= 0 && P.state !== 'dead') {
        // 攻撃選択：距離で重み付け
        const opts = [];
        if (dist < 6.5) opts.push('swipe', 'swipe', 'charge');
        else if (dist < 14) opts.push('charge', 'ring', 'flame');
        else opts.push('ring', 'flame', 'charge');
        const pick = opts[Math.floor(Math.random() * opts.length)];
        B.state = 'tele_' + pick; B.t = 0;
        if (pick === 'charge') { B.chargeDirX = dx / (dist || 1); B.chargeDirZ = dz / (dist || 1); }
        if (pick === 'ring') { B.ringVolley = G.enraged ? 5 : 3; B.ringTimer = 0; }
        if (pick === 'flame') {
          for (let i = 0; i < (G.enraged ? 5 : 4); i++)
            spawnFlame(P.x + rand(-3.5, 3.5), P.z + rand(-3.5, 3.5));
        }
      }
      break;
    }
    case 'tele_charge':
      bossFacePlayer(dt, 2.5);
      if (B.t > 0.75 / speedMul) { B.state = 'charge'; B.t = 0; sfx.roar();
        B.chargeDirX = Math.sin(B.face); B.chargeDirZ = Math.cos(B.face); }
      break;
    case 'charge': {
      B.x += B.chargeDirX * 27 * dt; B.z += B.chargeDirZ * 27 * dt;
      B.walkPhase += dt * 22;
      if (Math.random() < 0.6) spawnRipple(B.x, B.z, 1.8);
      if (dist < 2.9) {
        if (damagePlayer(16 * dmgMul, B.x, B.z, 'charge')) { /* 被弾 */ }
        else if (P.state === 'counterHit') { /* 見切り成功済み */ }
        B.state = 'recover'; B.t = 0;
      }
      const dc = Math.hypot(B.x, B.z);
      if (dc > ARENA_R - 2) { B.x *= (ARENA_R - 2) / dc; B.z *= (ARENA_R - 2) / dc; B.state = 'recover'; B.t = 0; cam.shake = 0.4; spawnParticles(B.x, 1, B.z, 20, 0xcfe8ff, 6, 5, 0.6); }
      if (B.t > 1.1) { B.state = 'recover'; B.t = 0; }
      break;
    }
    case 'tele_swipe':
      bossFacePlayer(dt, 3);
      if (B.t > 0.55 / speedMul) { B.state = 'swipe'; B.t = 0; sfx.swing(); }
      break;
    case 'swipe': {
      if (B.t > 0.08 && B.t < 0.3 && dist < 5.6) {
        const fx = Math.sin(B.face), fz = Math.cos(B.face);
        if ((dx * fx + dz * fz) / (dist || 1) > 0.25) damagePlayer(13 * dmgMul, B.x, B.z, 'swipe');
      }
      spawnParticles(B.x + Math.sin(B.face) * 3, 1, B.z + Math.cos(B.face) * 3, 3, 0xcfe8ff, 5, 4, 0.4);
      if (B.t > 0.45) { B.state = 'recover'; B.t = 0; }
      break;
    }
    case 'tele_ring':
      bossFacePlayer(dt, 4);
      if (B.t > 0.6 / speedMul) { B.state = 'ring'; B.t = 0; }
      break;
    case 'ring': {
      B.ringTimer -= dt;
      if (B.ringVolley > 0 && B.ringTimer <= 0) {
        B.ringTimer = 0.42;
        B.ringVolley--;
        spawnRing(B.x, 3.4, B.z, P.x, P.z);
      }
      if (B.ringVolley <= 0 && B.t > 0.6) { B.state = 'recover'; B.t = 0; }
      break;
    }
    case 'tele_flame':
      bossFacePlayer(dt, 3);
      if (B.t > 0.5) { B.state = 'recover'; B.t = 0; B.atkCd = rand(1.4, 2.2) / speedMul; }
      break;
    case 'recover':
      if (B.t > 0.85 / speedMul) { B.state = 'idle'; B.t = 0; B.atkCd = rand(0.9, 1.7) / speedMul; }
      break;
    case 'stagger':
      if (B.t > 2.1) { B.state = 'idle'; B.t = 0; B.atkCd = 0.8; }
      break;
    case 'roar':
      cam.shake = Math.max(cam.shake, 0.2);
      if (B.t > 1.3) { B.state = 'idle'; B.t = 0; B.atkCd = 0.6; }
      break;
    case 'dying':
      break;
  }

  /* --- 見た目 --- */
  bossMesh.position.set(B.x, 0, B.z);
  bossMesh.rotation.y = B.face;
  const tele = B.state.startsWith('tele_');
  const chargePose = B.state === 'tele_charge' ? 0.35 : 0;
  u.head.position.y = 3.35 - chargePose + Math.sin(G.time * 1.7) * 0.06;
  u.head.rotation.x = B.state === 'roar' ? -0.45 : (tele ? 0.22 : 0);
  const legSwing = (B.state === 'idle' || B.state === 'charge') ? Math.sin(B.walkPhase) * 0.4 : 0;
  u.legs[0].rotation.x = legSwing; u.legs[1].rotation.x = -legSwing;
  u.legs[2].rotation.x = -legSwing; u.legs[3].rotation.x = legSwing;
  if (B.state === 'swipe') u.legs[1].rotation.x = -1.3 * Math.sin(clamp(B.t / 0.45, 0, 1) * Math.PI);
  if (B.state === 'stagger') bossMesh.rotation.z = Math.sin(G.time * 9) * 0.03;
  else bossMesh.rotation.z = 0;
  if (B.state === 'dying') {
    const p = clamp(B.t / 1.8, 0, 1);
    bossMesh.rotation.x = -p * 0.5; bossMesh.position.y = -p * 0.8;
    if (Math.random() < 0.4) spawnParticles(B.x + rand(-2, 2), rand(1, 4), B.z + rand(-2, 2), 4, 0xffe9a0, 5, 5, 0.9);
  }
  u.halo.rotation.z += dt * (tele ? 3.2 : 0.7);
  const haloScale = B.state === 'tele_ring' ? 1.25 : 1;
  u.halo.scale.setScalar(lerp(u.halo.scale.x, haloScale, dt * 6));
  // 被弾フラッシュ
  const flash = bossFlashT > 0 ? 0.55 : 0;
  u.body.material.emissive = u.body.material.emissive || new THREE.Color();
  u.body.material.emissive.setRGB(flash, flash * 0.75, flash * 0.6);
  // 日食の進行（激昂後）
  skyUni.uEclipse.value = lerp(skyUni.uEclipse.value, G.enraged ? 1 : 0, dt * 0.5);
}

/* ================= 飛翔体・炎の更新 ================= */
function updateProjectiles(dt) {
  for (const r of rings) {
    if (!r.active) continue;
    r.life -= dt;
    r.mesh.position.x += r.vx * dt;
    r.mesh.position.z += r.vz * dt;
    r.mesh.position.y = 1.35 + Math.sin(G.time * 6) * 0.08;
    r.mesh.rotation.y += dt * r.spin; r.mesh.rotation.x = Math.PI / 2.4;
    const d = Math.hypot(r.mesh.position.x - P.x, r.mesh.position.z - P.z);
    if (d < 1.5 && Math.abs(r.mesh.position.y - 1.3) < 1.4) {
      if (P.state === 'counter' && P.counterT > 0) {
        doCounter('ring');
        damageBoss(40, true);
        r.active = false; r.mesh.visible = false;
        spawnParticles(r.mesh.position.x, 1.4, r.mesh.position.z, 20, 0xffd76a, 7, 4, 0.6);
        continue;
      }
      if (damagePlayer(11 * DIFFS[G.diff].bossDmg, r.mesh.position.x, r.mesh.position.z, 'ring')) {
        r.active = false; r.mesh.visible = false; continue;
      }
      if (P.state === 'dodge') { r.active = false; r.mesh.visible = false; continue; }
    }
    if (r.life <= 0 || Math.hypot(r.mesh.position.x, r.mesh.position.z) > 60) { r.active = false; r.mesh.visible = false; }
  }
  for (const f of flames) {
    if (f.state === 'idle') continue;
    f.t += dt;
    if (f.state === 'tele') {
      const p = clamp(f.t / 1.15, 0, 1);
      f.ring.material.opacity = 0.35 + p * 0.55;
      f.disc.material.opacity = p * 0.4;
      f.ring.scale.setScalar(1.15 - p * 0.15);
      if (f.t >= 1.15) {
        f.state = 'erupt'; f.t = 0; sfx.boom();
        spawnParticles(f.x, 0.4, f.z, 26, 0xff8c3a, 5, 10, 0.7, -4);
        spawnRipple(f.x, f.z, 2.2, 0xffa050);
        const d = Math.hypot(P.x - f.x, P.z - f.z);
        if (d < 1.95) damagePlayer(15 * DIFFS[G.diff].bossDmg, f.x, f.z, 'flame');
        if (Math.hypot(B.x - f.x, B.z - f.z) < 3) { /* ボスは炎に耐性 */ }
        cam.shake = Math.max(cam.shake, 0.12);
      }
    } else if (f.state === 'erupt') {
      f.col.material.opacity = 0.5 * (1 - f.t / 0.55);
      f.ring.material.opacity = 0.9 * (1 - f.t / 0.55);
      f.disc.material.opacity = 0.4 * (1 - f.t / 0.55);
      if (f.t > 0.55) { f.state = 'idle'; f.grp.visible = false; }
    }
  }
}

/* ================= HUD ================= */
const $ = id => document.getElementById(id);
const hud = $('hud'), bossBar = $('bossBar'), bossGhost = $('bossBarGhost'),
  playerBar = $('playerBar'), playerHpNum = $('playerHpNum'),
  comboWrap = $('comboWrap'), comboNum = $('comboNum'),
  gaugeBar = $('gaugeBar'), vignette = $('dmgVignette'), toastEl = $('toast');
let toastTimer = null;
function toast(msg, ms = 2200) {
  toastEl.textContent = msg; toastEl.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.style.opacity = 0, ms);
}
let msgTimer = null;
function centerMsg(txt) {
  const el = $('centerMsg'); el.textContent = txt; el.style.opacity = 1;
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => el.style.opacity = 0, 1300);
}
function dmgFlash() { vignette.style.opacity = 1; setTimeout(() => vignette.style.opacity = 0, 130); }
function skillUI(id, cdRatio, ready, chargeTxt) {
  const el = $(id);
  el.querySelector('.cd').style.height = (cdRatio * 100) + '%';
  el.querySelector('.dia').classList.toggle('ready', ready);
  el.querySelector('.charge').textContent = chargeTxt || '';
}
function updateHUD() {
  bossBar.style.width = clamp(B.hp / B.maxHp * 100, 0, 100) + '%';
  bossGhost.style.width = clamp(B.hp / B.maxHp * 100, 0, 100) + '%';
  playerBar.style.width = clamp(P.hp / P.maxHp * 100, 0, 100) + '%';
  playerHpNum.textContent = Math.ceil(P.hp) + ' / ' + P.maxHp;
  comboWrap.style.opacity = G.combo >= 2 ? 1 : 0;
  comboNum.textContent = String(G.combo);
  gaugeBar.style.width = G.gauge + '%';
  skillUI('skQ', P.counterCd / 1.1, P.counterCd <= 0 && P.state !== 'dead');
  skillUI('skE', P.eCd / 6, P.eCd <= 0);
  skillUI('skR', G.gauge >= 50 ? 0 : 1, G.gauge >= 50, G.gauge >= 50 ? '発動可' : Math.floor(G.gauge) + '%');
  if (touch.active) {
    $('btnQ').querySelector('.tcd').style.height = (P.counterCd / 1.1 * 100) + '%';
    $('btnE').querySelector('.tcd').style.height = (P.eCd / 6 * 100) + '%';
    $('btnR').querySelector('.tcd').style.height = (G.gauge >= 50 ? 0 : (1 - G.gauge / 50) * 100) + '%';
    $('btnDodge').querySelector('.tcd').style.height = (P.dodgeCd / 0.55 * 100) + '%';
  }
}

/* ================= 画面遷移・入口 ================= */
const params = new URLSearchParams(location.search);
const ENTRY = params.get('entry') === 'arcade' ? 'arcade' : 'standalone';
let hostExit = null; // ARCADE 側ホストが差し込む退出コールバック
let duskTarget = 1, duskValue = 1; // 空の夕景度（マップ側は昼→夕へ遷移）

function resetBattle() {
  const d = DIFFS[G.diff];
  P.hp = P.maxHp; P.x = 0; P.z = 14; P.face = Math.PI; P.state = 'idle'; P.t = 0;
  P.dodgeCd = P.counterCd = P.eCd = P.rCd = 0; P.hurtT = 0;
  playerMesh.rotation.set(0, Math.PI, 0); playerMesh.visible = true;
  B.maxHp = d.bossHp; B.hp = d.bossHp; B.x = 0; B.z = -10; B.face = 0;
  B.state = 'idle'; B.t = 0; B.atkCd = 1.8; B.staggerMeter = 0; B.dead = false;
  bossMesh.rotation.set(0, 0, 0); bossMesh.position.set(0, 0, -10);
  G.battleTime = 0; G.mikiri = 0; G.hitsTaken = 0; G.combo = 0; G.maxCombo = 0; G.gauge = 0;
  G.enraged = false; skyUni.uEclipse.value = 0;
  rings.forEach(r => { r.active = false; r.mesh.visible = false; });
  flames.forEach(f => { f.state = 'idle'; f.grp.visible = false; });
  parts.length = 0;
  cam.yaw = 0; cam.pitch = 0.32; // カメラは祓い手の背後（+Z側）からボス（-Z）を見る
}
function startBattle() {
  resetBattle();
  $('titleScreen').classList.add('hidden');
  $('resultScreen').classList.add('hidden');
  hud.classList.remove('hidden');
  if (touch.active) $('touchUI').classList.remove('hidden');
  G.mode = 'battle';
  centerMsg('討 伐 開 始');
  toast('神獣の予兆を見極め、Qで見切れ', 2600);
  if (touch.active) requestFullscreenSafe();
  audio(); // ユーザージェスチャ内で AudioContext を解放
}
function endBattle(win) {
  if (G.mode === 'result') return;
  G.mode = 'result';
  $('touchUI').classList.add('hidden');
  G.result = { win, time: G.battleTime, mikiri: G.mikiri, hits: G.hitsTaken, maxCombo: G.maxCombo };
  $('resultTitle').textContent = win ? '討伐達成' : '討伐失敗';
  $('resultSub').textContent = win ? 'SUBJUGATION COMPLETE' : 'THE BEAST PREVAILS';
  $('resTime').textContent = fmtTime(G.battleTime);
  $('resMikiri').textContent = String(G.mikiri);
  $('resHits').textContent = String(G.hitsTaken);
  $('resCombo').textContent = String(G.maxCombo);
  $('btnExitMap').classList.toggle('hidden', ENTRY !== 'arcade');
  setTimeout(() => { $('resultScreen').classList.remove('hidden'); }, win ? 400 : 900);
}
function toTitle() {
  G.mode = 'title';
  hud.classList.add('hidden');
  $('touchUI').classList.add('hidden');
  $('resultScreen').classList.add('hidden');
  $('pausePanel').classList.add('hidden');
  $('titleScreen').classList.remove('hidden');
  resetBattle();
}
function exitToMap() {
  const payload = { type: 'yoibarai:exit', result: G.result };
  if (typeof hostExit === 'function') hostExit(payload);
  if (window.parent && window.parent !== window) window.parent.postMessage(payload, '*');
  if (ENTRY === 'arcade' && !hostExit) {
    // 単体プレビュー時：フェードして入口画面へ戻す
    $('fadeBlack').style.opacity = 1;
    setTimeout(() => { toTitle(); $('fadeBlack').style.opacity = 0; }, 600);
  }
}

/* ARCADE 組み込み入口：鳥居をくぐる遷移（夕景が深まる） */
function enterFromMap(opts = {}) {
  if (opts.difficulty && DIFFS[opts.difficulty]) setDiff(opts.difficulty);
  if (typeof opts.onExit === 'function') hostExit = opts.onExit;
  $('titleScreen').classList.add('hidden');
  hud.classList.add('hidden');
  G.mode = 'intro';
  duskValue = 0.15; duskTarget = 1;         // 昼の惑星 → 夕景へ
  introT = 0;
  P.x = 0; P.z = 26; P.face = Math.PI;      // 大鳥居の手前から歩き入る
  playerMesh.position.set(0, 0, 26);
  cam.yaw = 0; // 背後から歩き入る姿を見る（従来は正面側にカメラがあり本人が映らなかった）
  sfx.dodge();
}
let introT = 0;
function updateIntro(dt) {
  introT += dt;
  duskValue = lerp(duskValue, duskTarget, dt * 0.9);
  P.z = lerp(P.z, 15.5, dt * 0.55);         // 鳥居をくぐって水庭へ
  playerMesh.position.set(P.x, Math.abs(Math.sin(G.time * 7)) * 0.06, P.z);
  playerMesh.rotation.y = Math.PI;
  const u = playerMesh.userData;
  u.legL.rotation.x = Math.sin(G.time * 7) * 0.5; u.legR.rotation.x = -Math.sin(G.time * 7) * 0.5;
  if (Math.random() < 0.3) spawnRipple(P.x, P.z, 0.9);
  if (introT > 3.2) startBattle();
}

/* タイトル画面の操作 */
const menuBtns = ['btnStart', 'btnDiff', 'btnHelp', 'btnSettings', 'btnCredits'].map($);
let menuIdx = 0;
function selectMenu(i) {
  menuIdx = (i + menuBtns.length) % menuBtns.length;
  menuBtns.forEach((b, j) => b.classList.toggle('sel', j === menuIdx));
}
function setDiff(d) {
  G.diff = d;
  $('diffVal').textContent = DIFFS[d].label;
  $('setDiff').value = d;
}
function cycleDiff(dir) {
  const order = ['easy', 'normal', 'hard'];
  setDiff(order[(order.indexOf(G.diff) + dir + 3) % 3]);
}
function activateMenu() {
  const id = menuBtns[menuIdx].id;
  if (id === 'btnStart') startBattle();
  else if (id === 'btnDiff') cycleDiff(1);
  else if (id === 'btnHelp') $('helpPanel').classList.remove('hidden');
  else if (id === 'btnSettings') $('settingsPanel').classList.remove('hidden');
  else if (id === 'btnCredits') $('creditsPanel').classList.remove('hidden');
}
function titleKeys(code) {
  if (!$('helpPanel').classList.contains('hidden') || !$('settingsPanel').classList.contains('hidden') || !$('creditsPanel').classList.contains('hidden')) {
    if (code === 'Escape' || code === 'Enter') document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
    return;
  }
  if (code === 'ArrowDown' || code === 'KeyS') selectMenu(menuIdx + 1);
  if (code === 'ArrowUp' || code === 'KeyW') selectMenu(menuIdx - 1);
  if (code === 'ArrowRight') cycleDiff(1);
  if (code === 'ArrowLeft') cycleDiff(-1);
  if (code === 'Enter') activateMenu();
}
menuBtns.forEach((b, i) => {
  b.addEventListener('mouseenter', () => selectMenu(i));
  b.addEventListener('click', () => { selectMenu(i); activateMenu(); });
});
document.querySelectorAll('[data-close]').forEach(b =>
  b.addEventListener('click', () => $(b.dataset.close).classList.add('hidden')));
$('btnRetry').addEventListener('click', startBattle);
$('btnToTitle').addEventListener('click', () => ENTRY === 'arcade' ? exitToMap() : toTitle());
$('btnExitMap').addEventListener('click', exitToMap);
$('btnResume').addEventListener('click', () => { $('pausePanel').classList.add('hidden'); G.mode = 'battle'; });
$('btnQuitTitle').addEventListener('click', () => ENTRY === 'arcade' ? exitToMap() : toTitle());
$('setDiff').addEventListener('change', e => setDiff(e.target.value));
$('setVol').addEventListener('input', e => { G.volume = e.target.value / 100; $('pauseVol').value = e.target.value; });
$('pauseVol').addEventListener('input', e => { G.volume = e.target.value / 100; $('setVol').value = e.target.value; });
$('setCam').addEventListener('input', e => { G.camSens = e.target.value / 100; $('pauseCam').value = e.target.value; });
$('pauseCam').addEventListener('input', e => { G.camSens = e.target.value / 100; $('setCam').value = e.target.value; });
$('setQuality').addEventListener('change', e => {
  G.quality = e.target.value;
  const low = G.quality === 'low';
  renderer.setPixelRatio(low ? 1 : Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = !low;
  sun.castShadow = !low;
  scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
});
function onEscape() {
  if (G.mode === 'battle') { G.mode = 'paused'; $('pausePanel').classList.remove('hidden'); }
  else if (G.mode === 'paused') { $('pausePanel').classList.add('hidden'); G.mode = 'battle'; }
}

/* ================= タッチ操作 ================= */
const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || params.get('touch') === '1';
if (isTouchDevice) {
  document.body.classList.add('touch');
  touch.active = true;
  const stick = $('stick'), knob = $('stickKnob');
  let stickId = null;
  const stickCenter = () => { const r = stick.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, rad: r.width / 2 }; };
  stick.addEventListener('pointerdown', e => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); moveStick(e); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
  const endStick = e => { if (e.pointerId === stickId) { stickId = null; touch.moveX = 0; touch.moveY = 0; knob.style.transform = 'translate(-50%,-50%)'; } };
  stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
  function moveStick(e) {
    const c = stickCenter();
    let dx = (e.clientX - c.x) / c.rad, dy = (e.clientY - c.y) / c.rad;
    const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; }
    touch.moveX = dx; touch.moveY = dy;
    knob.style.transform = `translate(calc(-50% + ${dx * c.rad * 0.55}px), calc(-50% + ${dy * c.rad * 0.55}px))`;
  }
  const bindBtn = (id, fn) => {
    const el = $(id);
    el.addEventListener('pointerdown', e => { e.preventDefault(); if (G.mode === 'battle') fn(); });
  };
  bindBtn('btnAtk', tryAttack);
  bindBtn('btnDodge', tryDodge);
  bindBtn('btnQ', tryCounterStance);
  bindBtn('btnE', trySkillE);
  bindBtn('btnR', trySkillR);
}
function requestFullscreenSafe() {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen)
      document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  } catch (e) { /* 非対応環境ではそのまま遊べる */ }
}

/* ================= カメラ ================= */
function updateCamera(dt) {
  let tx, tz, ty;
  if (G.mode === 'intro') {
    tx = P.x + Math.sin(cam.yaw) * 9; tz = P.z + Math.cos(cam.yaw) * 9; ty = 3.2;
    camera.position.lerp(new THREE.Vector3(tx, ty, tz), dt * 2.2);
    camera.lookAt(0, 2.2, -6);
    return;
  }
  const focusX = (P.x + B.x * 0.25) / 1.25, focusZ = (P.z + B.z * 0.25) / 1.25;
  tx = P.x + Math.sin(cam.yaw) * cam.dist;
  tz = P.z + Math.cos(cam.yaw) * cam.dist;
  ty = 1.6 + cam.pitch * cam.dist * 0.72;
  camera.position.lerp(new THREE.Vector3(tx, ty, tz), 1 - Math.pow(0.0001, dt));
  // カメラがボスにめり込まない（胴の最大半径約2.8＋頭の張り出し約4.3に対し
  // 旧 4.4 では体表すれすれで大写しになったため、余裕を持たせて押し出す。
  // 近づくほど少しだけ見下ろして、体の向こうのプレイヤーを見失わない）
  {
    const dx = camera.position.x - B.x, dz = camera.position.z - B.z;
    const d = Math.hypot(dx, dz);
    const CLEAR = 5.6;
    if (d < CLEAR && d > 0.001) {
      camera.position.x = B.x + dx / d * CLEAR;
      camera.position.z = B.z + dz / d * CLEAR;
      camera.position.y = Math.max(camera.position.y, 2.2 + (CLEAR - d) * 0.45);
    }
    if (camera.position.y < 1.5) camera.position.y = 1.5; // 水面に沈まない
  }
  cam.shake = Math.max(0, cam.shake - dt * 1.6);
  const sh = cam.shake * cam.shake * 0.5;
  camera.position.x += rand(-sh, sh); camera.position.y += rand(-sh, sh);
  camera.lookAt(focusX, 1.7, focusZ);
  if (G.mode === 'title') {
    // タイトル：水庭をゆっくり周回
    const a = G.time * 0.05;
    camera.position.set(Math.sin(a) * 26, 7.5 + Math.sin(G.time * 0.3) * 0.8, Math.cos(a) * 26);
    camera.lookAt(0, 2.4, -4);
  }
}

/* ================= メインループ（固定ステップ蓄積） ================= */
let last = performance.now(), acc = 0;
const STEP = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000; last = now;
  dt = Math.min(dt, 0.25);
  if (hitStop > 0) { hitStop -= dt; dt *= 0.12; }
  acc += dt;
  let steps = 0;
  while (acc >= STEP && steps < 5) { stepSim(STEP); acc -= STEP; steps++; }
  if (steps === 5) acc = 0;
  // 毎フレームの見た目更新
  skyUni.uTime.value = G.time;
  skyUni.uDusk.value = lerp(skyUni.uDusk.value, G.mode === 'intro' ? duskValue : 1, 0.05);
  scene.fog.color.setHSL(0.07, 0.62, lerp(0.42, 0.62, skyUni.uDusk.value) - skyUni.uEclipse.value * 0.22);
  waterUni.uTime.value = G.time;
  // 花びら
  const pa = petalGeo.attributes.position.array;
  for (let i = 0; i < PETALS; i++) {
    pa[i * 3] += Math.sin(G.time * 0.7 + petalSeed[i]) * 0.008;
    pa[i * 3 + 1] -= 0.012 + (petalSeed[i] % 1) * 0.008;
    pa[i * 3 + 2] += Math.cos(G.time * 0.5 + petalSeed[i]) * 0.006;
    if (pa[i * 3 + 1] < 0) pa[i * 3 + 1] = 22;
  }
  petalGeo.attributes.position.needsUpdate = true;
  // 灯籠の灯りゆらぎ
  lanterns.forEach((l, i) => { l.userData.fire.material.emissiveIntensity = 1.5 + Math.sin(G.time * 7 + i * 2.1) * 0.25; });
  // 波紋
  for (const r of ripples) {
    if (r.t > r.max) { r.mesh.visible = false; continue; }
    r.t += dt;
    const p = r.t / r.max;
    r.mesh.scale.setScalar((0.5 + p * 2.6) * (r.scale || 1));
    r.mesh.material.opacity = 0.5 * (1 - p);
  }
  updateGhosts(dt);
  updateCamera(dt);
  if (G.mode === 'battle' || G.mode === 'result') updateHUD();
  renderer.render(scene, camera);
}
function stepSim(dt) {
  G.time += dt;
  if (G.mode === 'battle') {
    G.battleTime += dt;
    updatePlayer(dt);
    if (!B.dead || B.state === 'dying') updateBoss(dt);
    updateProjectiles(dt);
    // プレイヤーとボスのめり込み防止（最小間隔を保つ）
    if (!B.dead) {
      const dx = P.x - B.x, dz = P.z - B.z, d = Math.hypot(dx, dz);
      if (d < 3.3 && d > 0.001) { P.x = B.x + dx / d * 3.3; P.z = B.z + dz / d * 3.3; }
    }
    // 障害物（柱・灯籠・幹）へのめり込み防止：中心から放射方向へ押し出すだけなので
    // 接線方向の移動は残り、引っかからずに滑って抜ける。ノックバックで
    // めり込んだ場合もこのステップ末尾で解消される
    for (const o of OBSTACLES) {
      const dx = P.x - o.x, dz = P.z - o.z, rr = o.r + 0.42, d = Math.hypot(dx, dz);
      if (d < rr && d > 0.001) { P.x = o.x + dx / d * rr; P.z = o.z + dz / d * rr; }
    }
    { // 押し出しで境界を越えた場合の再クランプ
      const dc = Math.hypot(P.x, P.z);
      if (dc > ARENA_R) { P.x *= ARENA_R / dc; P.z *= ARENA_R / dc; }
    }
  } else if (G.mode === 'intro') {
    updateIntro(dt);
  } else if (G.mode === 'title') {
    // タイトル背景：神獣が水庭で佇む
    bossMesh.position.set(B.x, Math.sin(G.time * 1.7) * 0.05, B.z);
    bossMesh.userData.halo.rotation.z += dt * 0.6;
    bossMesh.userData.head.rotation.y = Math.sin(G.time * 0.4) * 0.14;
    if (Math.random() < 0.01) spawnRipple(B.x + rand(-2, 2), B.z + rand(-2, 2), 1.6);
  }
  updateParticles(dt);
}

/* ================= 起動 ================= */
resetBattle();
if (ENTRY === 'arcade') enterFromMap({});
requestAnimationFrame(frame);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

/* ================= プローブ用フック ================= */
window.__yoibarai = {
  G, P, B, cam, camera,
  project: (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return { x: v.x, y: v.y, z: v.z }; },
  startBattle, enterFromMap, exitToMap, toTitle,
  setDifficulty: setDiff,
  setSky: (dusk, eclipse) => { duskTarget = dusk; duskValue = dusk; skyUni.uDusk.value = dusk; skyUni.uEclipse.value = eclipse; },
  damageBoss: dmg => damageBoss(dmg),
  state: () => ({ mode: G.mode, entry: ENTRY, bossHp: B.hp, bossMax: B.maxHp, playerHp: P.hp,
    bossState: B.state, playerState: P.state, combo: G.combo, mikiri: G.mikiri, hits: G.hitsTaken,
    resultShown: !$('resultScreen').classList.contains('hidden') }),
};
window.__game.api = window.__yoibarai;

/* ==== DC-F4 fullscreen gesture guard — yoibarai (additive, 2026-12-25) ====
   LayerFSGuard (layer-library/guard/fullscreen-guard.js v1.0.0) inlined
   verbatim below, then locked on #app for the page's lifetime (this page is
   an always-fullscreen game surface). While locked the page fully owns
   gestures: gesturestart suppression, >=2-finger touchmove prevention,
   viewport zoom lock, overscroll containment.
   Camera audit: cam.pitch is already clamped to [0.08, 1.0] in the drag
   handler and cam.dist is only ever set to the default by game logic; the
   clamp loop below re-asserts those bounds defensively. The DC-F4 full
   reset restores the whole default camera object (yaw/pitch/dist/shake),
   via the guard's double-tap and via window.__yoibaraiViewReset. */
;(function () {
  if (window.LayerFSGuard) return;
/* LayerFSGuard — 全画面ガード（欠陥クラス DC-F4 の共通実装）
 *
 * 目的：全画面系が2本指操作でズレて復帰不能になる欠陥（ブラウザ側ピンチズーム／
 * スクロールとの競合、カメラの無制限化、部分リセット）を、全画面面で共通に防ぐ。
 *
 * 合格条件（DC-F4）：
 *  (1) 全画面中はページがジェスチャを完全所有する
 *      （touch-action:none、iOS の gesture イベント抑止、はみ出しスクロール遮断、
 *        全画面面に限った viewport ズーム無効化）。
 *  (2) アプリ側カメラ（移動・拡大・回転）は範囲制限され、対象が画面外へ消えない。
 *  (3) 視点リセットは位置・拡大・回転の全部を既定に戻す1操作。
 *      ダブルタップでのリセットも共通作法とする。
 *
 * 使い方（依存なし・素の JS）：
 *   var h = LayerFSGuard.lock(stageEl, { onReset: resetView });
 *   ... 全画面を抜けたら h.unlock();
 *   常時全画面の面（1画面ゲーム等）は読み込み直後に lock してよい。
 *
 * カメラを持つ面は自前のカメラ状態を clampCam で制限すること：
 *   cam = LayerFSGuard.clampCam(cam, { minZoom:.5, maxZoom:3,
 *          panX: LayerFSGuard.panLimit(vw, cw, cam.zoom, 40), ... });
 * リセットは「既定値オブジェクトを丸ごと代入し直す」形にし、回転だけ等の
 * 部分リセットにしないこと（部分リセットは DC-F4 の欠陥そのもの）。
 *
 * 注意：このファイル内に script 終了タグの文字列を書かないこと
 * （ページへインライン展開したときパーサが壊れる。motion/spring.js と同じ作法）。
 */
window.LayerFSGuard = (function () {
  'use strict';

  var STYLE_ID = 'fsg-style-v1';
  var VERSION = '1.0.0';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent =
      'html.fsg-on, html.fsg-on body { overscroll-behavior: none !important; }' +
      '.fsg-root, .fsg-root * { touch-action: none !important; }';
    (document.head || document.documentElement).appendChild(st);
  }

  function viewportMeta() {
    return document.querySelector('meta[name="viewport"]');
  }

  /* ---- カメラ制限ヘルパー -------------------------------------------- */
  // cam: {x, y, zoom, rot}（rot は度。使わない面は省略可）
  // lim: {minZoom, maxZoom, panX, panY, rotMin, rotMax}
  //      panX/panY は数値（そのズームでの許容パン量）。rotMin/rotMax が
  //      両方 null の面は回転を制限しない（ただしリセットは既定へ戻す）。
  function clampCam(cam, lim) {
    var out = { x: cam.x || 0, y: cam.y || 0, zoom: cam.zoom == null ? 1 : cam.zoom };
    if (cam.rot != null) out.rot = cam.rot;
    lim = lim || {};
    if (lim.minZoom != null) out.zoom = Math.max(lim.minZoom, out.zoom);
    if (lim.maxZoom != null) out.zoom = Math.min(lim.maxZoom, out.zoom);
    if (lim.panX != null) out.x = Math.max(-lim.panX, Math.min(lim.panX, out.x));
    if (lim.panY != null) out.y = Math.max(-lim.panY, Math.min(lim.panY, out.y));
    if (out.rot != null && lim.rotMin != null && lim.rotMax != null) {
      out.rot = Math.max(lim.rotMin, Math.min(lim.rotMax, out.rot));
    }
    return out;
  }

  // コンテンツが画面外へ消えないパン上限：
  // 表示幅 view、コンテンツ幅 content（ズーム前）、現在ズーム zoom、余白 margin。
  // コンテンツの方が小さい場合は margin だけ動ける（中央寄せの遊び）。
  function panLimit(view, content, zoom, margin) {
    var over = (content * (zoom || 1) - view) / 2;
    return Math.max(0, over) + (margin || 0);
  }

  /* ---- ロック本体 ------------------------------------------------------ */
  function lock(root, opts) {
    opts = opts || {};
    injectStyle();
    var doc = document, rootEl = doc.documentElement;
    var breaches = [];           // visualViewport の異常検知ログ（検証用）
    var saved = {
      meta: null, metaExisted: false,
      htmlOverflow: rootEl.style.overflow,
      bodyOverflow: doc.body ? doc.body.style.overflow : ''
    };
    var meta = viewportMeta();
    if (meta) {
      saved.meta = meta.getAttribute('content');
      saved.metaExisted = true;
      var c = saved.meta || '';
      if (!/maximum-scale/.test(c)) {
        meta.setAttribute('content', c + (c ? ', ' : '') + 'maximum-scale=1.0, user-scalable=no');
      }
    }
    rootEl.classList.add('fsg-on');
    if (root) root.classList.add('fsg-root');
    // lockScroll:false は「ページ自体のスクロールが正当な面」（1画面に収まらない
    // ゲーム画面等）用。その場合もジェスチャ所有と viewport ロックは効く。
    if (opts.lockScroll !== false) {
      rootEl.style.overflow = 'hidden';
      if (doc.body) doc.body.style.overflow = 'hidden';
    }

    function onGesture(e) { e.preventDefault(); }
    function onTouchMove(e) {
      // 2本指以上の移動はページ側（アプリのカメラ）が所有する。
      // ブラウザ／WebView 側のズーム・スクロールへ渡さない。
      if (e.touches && e.touches.length >= 2) e.preventDefault();
    }
    function onWheel(e) {
      // デスクトップのトラックパッドピンチは ctrl+wheel で来る
      if (e.ctrlKey) e.preventDefault();
    }
    function onVV() {
      var vv = window.visualViewport;
      if (vv && vv.scale > 1.05) {
        breaches.push({ t: Date.now(), scale: vv.scale, offX: vv.offsetLeft, offY: vv.offsetTop });
        try { window.scrollTo(0, 0); } catch (err) {}
        if (opts.onBreach) opts.onBreach(vv);
      }
    }
    doc.addEventListener('gesturestart', onGesture, false);
    doc.addEventListener('gesturechange', onGesture, false);
    doc.addEventListener('gestureend', onGesture, false);
    doc.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
    doc.addEventListener('wheel', onWheel, { passive: false, capture: true });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onVV);

    // ダブルタップでリセット（操作系の上のタップは除く）
    var lastTap = null;
    function isControl(t) {
      return !!(t && t.closest && t.closest('button, a, input, select, textarea, [data-fsg-keep]'));
    }
    function onTouchEnd(e) {
      if (opts.doubleTapReset === false || !opts.onReset) return;
      if (e.touches && e.touches.length > 0) return; // まだ指が残っている
      var t = e.target;
      if (!root || !root.contains(t) || isControl(t)) { lastTap = null; return; }
      var now = Date.now();
      if (lastTap && now - lastTap < 320) {
        lastTap = null;
        opts.onReset('doubletap');
      } else {
        lastTap = now;
      }
    }
    function onDblClick(e) {
      if (opts.doubleTapReset === false || !opts.onReset) return;
      if (!root || !root.contains(e.target) || isControl(e.target)) return;
      opts.onReset('dblclick');
    }
    if (root) {
      root.addEventListener('touchend', onTouchEnd, false);
      root.addEventListener('dblclick', onDblClick, false);
    }

    var unlocked = false;
    return {
      version: VERSION,
      breaches: breaches,
      reset: function (src) { if (opts.onReset) opts.onReset(src || 'api'); },
      unlock: function () {
        if (unlocked) return;
        unlocked = true;
        doc.removeEventListener('gesturestart', onGesture, false);
        doc.removeEventListener('gesturechange', onGesture, false);
        doc.removeEventListener('gestureend', onGesture, false);
        doc.removeEventListener('touchmove', onTouchMove, { capture: true });
        doc.removeEventListener('wheel', onWheel, { capture: true });
        if (window.visualViewport) window.visualViewport.removeEventListener('resize', onVV);
        if (root) {
          root.removeEventListener('touchend', onTouchEnd, false);
          root.removeEventListener('dblclick', onDblClick, false);
          root.classList.remove('fsg-root');
        }
        rootEl.classList.remove('fsg-on');
        rootEl.style.overflow = saved.htmlOverflow;
        if (doc.body) doc.body.style.overflow = saved.bodyOverflow;
        var m = viewportMeta();
        if (m && saved.metaExisted) m.setAttribute('content', saved.meta);
      }
    };
  }

  return { lock: lock, clampCam: clampCam, panLimit: panLimit, version: VERSION };
})();
})();

;(function () {
  if (window.__ybFsgInstalled || !window.LayerFSGuard) return;
  window.__ybFsgInstalled = true;
  var DEF = { yaw: 0, pitch: 0.32, dist: 10.5 };
  function resetView() {
    cam.yaw = DEF.yaw; cam.pitch = DEF.pitch; cam.dist = DEF.dist; cam.shake = 0;
  }
  window.__yoibaraiViewReset = resetView;
  window.__yoibaraiCam = function () {
    return { yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist, shake: cam.shake };
  };
  var root = document.getElementById('app') || document.body;
  window.__ybFsg = window.LayerFSGuard.lock(root, { onReset: resetView });
  setInterval(function () {
    if (cam.pitch < 0.08) cam.pitch = 0.08;
    if (cam.pitch > 1.0) cam.pitch = 1.0;
    if (!(cam.dist >= 5 && cam.dist <= 16)) cam.dist = Math.max(5, Math.min(16, cam.dist || DEF.dist));
  }, 400);
})();
