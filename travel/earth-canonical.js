/* earth-canonical.js — 地球の正本（THE canonical Earth, 2026-12-25 統一）
 *
 * 本人の決定（2026-12-25）：地球は実在する同一物なので、制作物ごとに
 * 作り直さない。共通3Dライブラリに登録された宇宙グレードの地球モデル
 * （モデル＋質感レシピ）を唯一の正本とし、地球を描く全ての制作物は
 * これを使う。完成度や見た目のバラつきは欠陥として扱う。
 *
 * 正本の実体は STUDIO 宇宙（universe）の地球そのもの。本ファイルは
 * ライブの universe/app.js（2026-12-25 実物）から地球の構成だけを
 * 定数・シェーダ文字列まで逐語で抽出した、自己完結のビルダー。
 * 宇宙の地球を直す時は、宇宙とこのファイルの両方を同じ内容に保つこと
 * （正本は1つ——片方だけ直すとドリフトになる）。
 *
 * 構成（半径 R の球が単位。宇宙では R = ER = 30）：
 *   group（回転しない。太陽方向の基準）
 *     ├─ spin（自転・ピンはここに入れる）
 *     │    └─ mesh: SphereGeometry(R, 64, 48)
 *     │         MeshPhongMaterial({ color: 0x8fb6e8, shininess: 30,
 *     │           specular: 0x54708f }) → テクスチャ着弾で map +
 *     │           color 0xffffff + deriveEarthMaps()
 *     ├─ glow: Sprite（glowTexture、色 0x4d8dff、opacity 0.5、2.9R）
 *     └─ atmosphere: SphereGeometry(R*1.07, 64, 48)、BackSide 加算
 *          フレネルシェル（太陽側に重み。シェーダは下記が正本）
 *   照明（シーン側）: DirectionalLight(0xfff2dd, 1.18) を太陽位置から
 *     地球へ + AmbientLight(0x8fb0e8, 0.32)（earthshine の代わり）。
 *     addCanonicalEarthLights() がその一式。
 *   テクスチャ: textures/earth-blue-marble.jpg（NASA Blue Marble、
 *     パブリックドメイン。ライブの art/img/earth-blue-marble.jpg と
 *     バイト一致、md5 5356cba386b057c548ac4a101984e474）。
 *     本体だけなら models/earth.glb（同じ球＋同じテクスチャ内包）。
 *
 * 緯度経度→球面座標の約束（ピンを立てる面は必ずこれを使う）:
 *   latLon(lat, lon, r):
 *     phi = (90 - lat) * PI/180, theta = (lon + 180) * PI/180
 *     x = -r * sin(phi) * cos(theta)
 *     y =  r * cos(phi)
 *     z =  r * sin(phi) * sin(theta)
 *   宇宙のピンは spin の子として r = R * 1.02 に置く。
 *
 * 使い方:
 *   var earth = buildCanonicalEarth(THREE, R, {
 *     textureUrl: '.../earth-blue-marble.jpg',
 *     sunDirection: new THREE.Vector3(...)  // group の親空間で、
 *                                           // 地球→太陽の向き（正規化は内部）
 *   });
 *   scene.add(earth.group);
 *   addCanonicalEarthLights(scene, sunWorldPos, earthWorldPos);
 *   // ピン等は earth.spin に latLon() の座標で追加する。
 *   // 太陽が動くシーンでは earth.setSunDirection(dir) で大気と
 *   // ライトの向きを追随させる。
 *
 * 質感レシピ注記（2026-12-25、3d_modeling_animation 学習追記
 * 「地球モデルの質感忠実度」候補7件との照合結果。ここは説明・パラメータ
 * 注記の補強のみで、実装は無変更。数値の正本は同ライブラリ節と
 * ギャップ台帳 NEW-20）：
 *
 * [層の現状] 理想形は5層分離（雲なし albedo／独立した雲層／海洋鏡面
 *   マスク／夜面都市光／大気）。本正本の現行構成は albedo（Blue Marble
 *   1枚）＋派生 specular／bump＋フレネル大気シェル＋グロー sprite で、
 *   独立した雲層と夜面都市光は未搭載（夜側は AmbientLight で落とすのみ）。
 *   現在のテクスチャに雲が焼き込まれているかは本照合では未確認——
 *   焼き込みがあれば雲が地表面と完全同期して回る点が次回改訂の点検事項。
 * [albedo の素性] Blue Marble（BMNG 系）は物理反射率のリニア写像では
 *   なく表示用に整えた true-color（sRGB の色データ）。リニア albedo と
 *   して再解釈したり二重にガンマ／コントラストを掛けないこと。海の色味
 *   はデータセット側の編集判断であり、海の質感のレバーは albedo でなく
 *   鏡面と大気側にある。
 * [配信寸法] テクスチャ実ファイルは 4096×2048（2026-12-25 実測）。
 *   原本 BMNG は最大 86400×43200（500 m 級）で、本配信はその縮小段で
 *   あることをここに記録する（2の冪寸法＝ミップマップ前提を満たす）。
 *   寸法を変える時は「何段落とした縮小か」を本注記に追記すること
 *   （正本性は同一性で決まるため、素性の分からない縮小は別物の地球になる）。
 * [色空間の配線] three.js 公式では色データのテクスチャは SRGBColorSpace
 *   注釈が推奨で、既定値は NoColorSpace。本ビルダーは universe 側の現行
 *   コードとの逐語一致を優先し、読み込んだテクスチャへ colorSpace を
 *   明示していない——次に正本を改訂する回に universe と本ファイルの
 *   両方へ同時に設定し、昼・ターミネーター・夜の3方向の実レンダで
 *   確認してから確定すること（片方だけの変更はドリフト）。派生マップ
 *   （specular／bump は CanvasTexture の数値データ）は NoColorSpace が
 *   正しく、現行どおり。anisotropy は未設定（既定1）——リムの鮮明さに
 *   効くため、改訂時に renderer 上限までの採用を実測で判断する。
 * [鏡面マスク] 現行の海マスクは albedo の色ヒューリスティクス（深青
 *   ピクセル）で同一ピクセルから派生させた近似であり、一次の陸／水
 *   マスクではない。暗い陸（溶岩台地・密林）で誤発しうる限界を承知で
 *   使うこと。一次調達先の確定は NEW-20 (c) の未達事項。
 * [地形表現] 現行 bump は albedo の輝度からの派生（標高データではない）。
 *   地形陰影を焼いた topo 版テクスチャへの差し替えは、シェーダ側の
 *   指向光と陰が喧嘩するため行わないこと（非シェーディング版＋bump
 *   の組が正本の型）。
 * [夜面] 都市光は昼面の流用・反転では作れない。将来載せる場合は
 *   Black Marble（VNP46）系の別データを emissive としてターミネーター
 *   でクロスフェードさせる形が候補。細分製品と表示トーンマップの
 *   仕様確認は NEW-20 (b) の未達事項で、未確認のまま載せない。
 * [大気] 現行シェルはフレネル項（視線の大気通過距離の近似）×太陽方向
 *   の重みで駆動しており、「画面固定グラデーションでない」要件は満たす。
 *   物理散乱の参照値（Hillaire 2020 Table 1）は転記値の照合が未達
 *   （NEW-20 (a)）のため、本シェルのパラメータへは未流用。
 */

function canonicalGlowTexture(THREE) {
  var cv = document.createElement('canvas'); cv.width = cv.height = 128;
  var g = cv.getContext('2d');
  var gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0.9)');
  gr.addColorStop(0.35, 'rgba(255,255,255,0.28)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}

/* U-2: relief + ocean sheen derived from the SAME Blue Marble pixels
 * (no new files, no invented data): deep-blue sea pixels form the ocean
 * mask — oceans take the specular map (sun glint on water), land and ice
 * take the bump map (relief), so the material response follows the real
 * coastlines of the texture itself. （宇宙の deriveEarthMaps と逐語一致） */
function canonicalDeriveEarthMaps(THREE, img, mat) {
  try {
    var W = 2048, H = 1024;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.drawImage(img, 0, 0, W, H);
    var src = g.getImageData(0, 0, W, H).data;
    var sc = document.createElement('canvas'); sc.width = W; sc.height = H;
    var sg = sc.getContext('2d'); var sOut = sg.createImageData(W, H);
    var bc = document.createElement('canvas'); bc.width = W; bc.height = H;
    var bg2 = bc.getContext('2d'); var bOut = bg2.createImageData(W, H);
    for (var i = 0; i < src.length; i += 4) {
      var r = src[i], gg = src[i + 1], b = src[i + 2];
      var ocean = (b > r + 18 && b > gg + 4 && r < 115) ? 1 : 0;
      var lum = r * 0.35 + gg * 0.45 + b * 0.20;
      var sv = ocean ? 130 : 18;
      sOut.data[i] = sOut.data[i + 1] = sOut.data[i + 2] = sv; sOut.data[i + 3] = 255;
      var bv = ocean ? 92 : 118 + lum * 0.5;
      bOut.data[i] = bOut.data[i + 1] = bOut.data[i + 2] = Math.min(255, bv); bOut.data[i + 3] = 255;
    }
    sg.putImageData(sOut, 0, 0); bg2.putImageData(bOut, 0, 0);
    mat.specularMap = new THREE.CanvasTexture(sc);
    mat.bumpMap = new THREE.CanvasTexture(bc);
    mat.bumpScale = 0.55;
  } catch (e) { /* derived maps are an enhancement only: the lit material stands without them */ }
}

function canonicalLatLon(THREE, lat, lon, r) {
  var phi = (90 - lat) * Math.PI / 180, theta = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function buildCanonicalEarth(THREE, R, opts) {
  opts = opts || {};
  var group = new THREE.Group();
  var spin = new THREE.Group(); group.add(spin);

  var mat = new THREE.MeshPhongMaterial({ color: 0x8fb6e8, shininess: 30, specular: new THREE.Color(0x54708f) });
  var mesh = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), mat);
  spin.add(mesh);

  if (opts.textureUrl) {
    new THREE.TextureLoader().load(opts.textureUrl, function (t) {
      mat.map = t; mat.color.set(0xffffff);
      canonicalDeriveEarthMaps(THREE, t.image, mat);
      mat.needsUpdate = true;
      if (opts.onTexture) opts.onTexture(t);
    });
  }

  var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: canonicalGlowTexture(THREE), color: 0x4d8dff, transparent: true, opacity: 0.5, depthWrite: false }));
  glow.scale.set(R * 2.9, R * 2.9, 1); group.add(glow);

  /* U-3: a thin fresnel rim hugging the limb, weighted toward the sunlit
   * side — the atmosphere edge the flat sprite glow alone cannot draw.
   * （シェーダ文字列は宇宙の atmMat と逐語一致） */
  var atmMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    uniforms: { uSun: { value: (opts.sunDirection ? opts.sunDirection.clone().normalize() : new THREE.Vector3(1, 0, 0)) } },
    vertexShader: 'varying vec3 vN; varying vec3 vW; void main(){ vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'uniform vec3 uSun; varying vec3 vN; varying vec3 vW; void main(){ vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vW); float fr=pow(1.0-abs(dot(n,v)),4.0); float day=clamp(dot(n,uSun)*0.5+0.5,0.0,1.0); gl_FragColor=vec4(vec3(0.32,0.52,1.0)*fr*(0.22+0.78*day)*0.55,1.0); }' });
  var atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 64, 48), atmMat);
  group.add(atm);

  return {
    group: group, spin: spin, mesh: mesh, material: mat, glow: glow, atmosphere: atm, atmosphereMaterial: atmMat,
    latLon: function (lat, lon, r) { return canonicalLatLon(THREE, lat, lon, r == null ? R : r); },
    setSunDirection: function (dir) { atmMat.uniforms.uSun.value.copy(dir).normalize(); }
  };
}

/* U-1: the Sun lights the Earth. A directional light placed at the Sun
 * and aimed at the Earth gives the globe a real day/night terminator
 * instead of the flat unlit Basic look; a faint ambient stands in for
 * earthshine so the night side is dim, never pitch black.
 * （宇宙の sunLight / AmbientLight と同じ値） */
function addCanonicalEarthLights(THREE, scene, sunPosition, earthPosition) {
  var sunLight = new THREE.DirectionalLight(0xfff2dd, 1.18);
  sunLight.position.copy(sunPosition);
  sunLight.target.position.copy(earthPosition);
  scene.add(sunLight); scene.add(sunLight.target);
  scene.add(new THREE.AmbientLight(0x8fb0e8, 0.32));
  return sunLight;
}
