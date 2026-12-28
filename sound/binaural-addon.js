/* SOUND binaural lab addon — SEPARATE file. Does not modify canonical SOUND code/data.
   Adds a "Binaural Lab" section: Web Audio HRTF spatial playback (PannerNode,
   panningModel "HRTF") of percussion synthesized in code — no audio files.
   Sounds can be placed around the listener's head (front / sides / back / above /
   far / at the ear), plus auto modes: orbit, around-the-head pattern, and a
   walk-up from behind. Headphones recommended.
   Strings: inline table, 10 languages, following the listen-addon pattern. */
(function () {
  'use strict';

  var T = {
    title: {
      ja: '頭の周りで、音を鳴らす', en: 'Sound, placed around your head', ko: '머리 주변에 소리를 놓다',
      es: 'Sonido alrededor de tu cabeza', fr: 'Le son, tout autour de ta tête', zh: '让声音环绕你的头',
      zht: '讓聲音環繞你的頭', pt: 'Som ao redor da sua cabeça', de: 'Klang, rund um deinen Kopf',
      it: 'Il suono, tutto intorno alla testa'
    },
    note: {
      ja: '打楽器の音を、頭の周りの好きな場所に置いて鳴らせる体験コーナー。場所のボタンを押すと、その方向から音が聞こえます。後ろ・真上・耳元まで、両耳に届く時間と音量の差を再現しています（バイノーラル／HRTF）。',
      en: 'An experience corner: place a percussion sound anywhere around your head and hear it from that direction. Front, back, above, right at your ear — the tiny time and level differences between your two ears are reproduced (binaural / HRTF).',
      ko: '타악기 소리를 머리 주변 원하는 위치에 놓고 그 방향에서 들을 수 있는 체험 코너입니다. 앞, 뒤, 위, 귓가까지 — 양쪽 귀에 닿는 시간과 음량의 차이를 재현합니다(바이노럴/HRTF).',
      es: 'Un rincón para experimentar: coloca un sonido de percusión en cualquier punto alrededor de tu cabeza y escúchalo desde esa dirección. Delante, detrás, arriba, junto a tu oído: se reproducen las mínimas diferencias de tiempo y volumen entre tus dos oídos (binaural / HRTF).',
      fr: 'Un coin d\u2019expérience : place un son de percussion n\u2019importe où autour de ta tête et écoute-le venir de cette direction. Devant, derrière, au-dessus, tout près de l\u2019oreille — les infimes différences de temps et de volume entre tes deux oreilles sont reproduites (binaural / HRTF).',
      zh: '一个体验角：把打击乐的声音放在你头周围的任何位置，从那个方向听它。前面、后面、上方、耳边——双耳之间的时间差和音量差都被再现（二声道双耳/HRTF）。',
      zht: '一個體驗角：把打擊樂的聲音放在你頭周圍的任何位置，從那個方向聽它。前面、後面、上方、耳邊——雙耳之間的時間差和音量差都被再現（雙耳/HRTF）。',
      pt: 'Um canto de experiência: coloque um som de percussão em qualquer ponto ao redor da sua cabeça e ouça-o vindo dessa direção. Frente, trás, acima, junto ao ouvido — as mínimas diferenças de tempo e volume entre os dois ouvidos são reproduzidas (binaural / HRTF).',
      de: 'Eine Erlebnisecke: Platziere einen Perkussionsklang an beliebiger Stelle rund um deinen Kopf und höre ihn aus dieser Richtung. Vorne, hinten, oben, direkt am Ohr — die winzigen Zeit- und Pegelunterschiede zwischen deinen Ohren werden nachgebildet (binaural / HRTF).',
      it: 'Un angolo da provare: metti un suono di percussione in qualsiasi punto intorno alla tua testa e ascoltalo arrivare da quella direzione. Davanti, dietro, sopra, proprio all\u2019orecchio — vengono riprodotte le minime differenze di tempo e volume tra le tue due orecchie (binaurale / HRTF).'
    },
    hp: {
      ja: 'ヘッドホン推奨', en: 'Headphones recommended', ko: '헤드폰 권장', es: 'Auriculares recomendados',
      fr: 'Casque recommandé', zh: '推荐使用耳机', zht: '推薦使用耳機', pt: 'Fones recomendados',
      de: 'Kopfhörer empfohlen', it: 'Cuffie consigliate'
    },
    sound: { ja: '音の種類', en: 'Sound', ko: '소리 종류', es: 'Sonido', fr: 'Son', zh: '声音', zht: '聲音', pt: 'Som', de: 'Klang', it: 'Suono' },
    place: { ja: '場所', en: 'Place', ko: '위치', es: 'Lugar', fr: 'Position', zh: '位置', zht: '位置', pt: 'Lugar', de: 'Position', it: 'Posizione' },
    auto: { ja: '自動で動かす', en: 'Auto', ko: '자동', es: 'Automático', fr: 'Automatique', zh: '自动', zht: '自動', pt: 'Automático', de: 'Automatik', it: 'Automatico' },
    orbit: { ja: 'ぐるっと周回', en: 'Orbit', ko: '한 바퀴 회전', es: 'Órbita', fr: 'Orbite', zh: '环绕一周', zht: '環繞一週', pt: 'Órbita', de: 'Umrunden', it: 'Orbita' },
    pattern: { ja: '一周パターン', en: 'Around the head', ko: '머리 한 바퀴', es: 'Alrededor de la cabeza', fr: 'Autour de la tête', zh: '绕头一周', zht: '繞頭一週', pt: 'Ao redor da cabeça', de: 'Rund um den Kopf', it: 'Intorno alla testa' },
    approach: { ja: '後ろから近づく', en: 'Walk up behind you', ko: '뒤에서 다가오기', es: 'Acercarse por detrás', fr: 'S\u2019approcher par derrière', zh: '从背后走近', zht: '從背後走近', pt: 'Aproximar-se por trás', de: 'Von hinten näher kommen', it: 'Avvicinarsi da dietro' },
    stop: { ja: '止める', en: 'Stop', ko: '멈추기', es: 'Parar', fr: 'Arrêter', zh: '停止', zht: '停止', pt: 'Parar', de: 'Stopp', it: 'Stop' },
    now: { ja: 'いまの場所：', en: 'Now: ', ko: '현재 위치: ', es: 'Ahora: ', fr: 'Position : ', zh: '现在：', zht: '現在：', pt: 'Agora: ', de: 'Jetzt: ', it: 'Ora: ' },
    you: { ja: 'あなた', en: 'YOU', ko: '당신', es: 'TÚ', fr: 'TOI', zh: '你', zht: '你', pt: 'VOCÊ', de: 'DU', it: 'TU' },
    s_kick: { ja: 'キック', en: 'Kick', ko: '킥', es: 'Bombo', fr: 'Grosse caisse', zh: '底鼓', zht: '底鼓', pt: 'Bumbo', de: 'Kick', it: 'Cassa' },
    s_snare: { ja: 'スネア', en: 'Snare', ko: '스네어', es: 'Caja', fr: 'Caisse claire', zh: '军鼓', zht: '軍鼓', pt: 'Caixa', de: 'Snare', it: 'Rullante' },
    s_hat: { ja: 'ハット', en: 'Hi-hat', ko: '하이햇', es: 'Charles', fr: 'Charleston', zh: '踩镲', zht: '踩鑔', pt: 'Chimbal', de: 'Hi-Hat', it: 'Charleston' },
    s_shaker: { ja: 'シェイカー', en: 'Shaker', ko: '셰이커', es: 'Shaker', fr: 'Shaker', zh: '沙锤', zht: '沙錘', pt: 'Shaker', de: 'Shaker', it: 'Shaker' },
    s_block: { ja: 'ウッドブロック', en: 'Woodblock', ko: '우드블록', es: 'Woodblock', fr: 'Woodblock', zh: '木鱼', zht: '木魚', pt: 'Woodblock', de: 'Woodblock', it: 'Woodblock' },
    s_tom: { ja: 'トム', en: 'Tom', ko: '톰', es: 'Tom', fr: 'Tom', zh: '通鼓', zht: '通鼓', pt: 'Tom', de: 'Tom', it: 'Tom' },
    p_front: { ja: '前', en: 'Front', ko: '앞', es: 'Frente', fr: 'Devant', zh: '前面', zht: '前面', pt: 'Frente', de: 'Vorne', it: 'Davanti' },
    p_frontRight: { ja: '右前', en: 'Front right', ko: '오른쪽 앞', es: 'Frente derecha', fr: 'Avant droite', zh: '右前', zht: '右前', pt: 'Frente direita', de: 'Vorne rechts', it: 'Avanti destra' },
    p_right: { ja: '右', en: 'Right', ko: '오른쪽', es: 'Derecha', fr: 'Droite', zh: '右边', zht: '右邊', pt: 'Direita', de: 'Rechts', it: 'Destra' },
    p_backRight: { ja: '右後ろ', en: 'Back right', ko: '오른쪽 뒤', es: 'Atrás derecha', fr: 'Arrière droite', zh: '右后', zht: '右後', pt: 'Atrás direita', de: 'Hinten rechts', it: 'Dietro destra' },
    p_back: { ja: '後ろ', en: 'Back', ko: '뒤', es: 'Atrás', fr: 'Derrière', zh: '后面', zht: '後面', pt: 'Atrás', de: 'Hinten', it: 'Dietro' },
    p_backLeft: { ja: '左後ろ', en: 'Back left', ko: '왼쪽 뒤', es: 'Atrás izquierda', fr: 'Arrière gauche', zh: '左后', zht: '左後', pt: 'Atrás esquerda', de: 'Hinten links', it: 'Dietro sinistra' },
    p_left: { ja: '左', en: 'Left', ko: '왼쪽', es: 'Izquierda', fr: 'Gauche', zh: '左边', zht: '左邊', pt: 'Esquerda', de: 'Links', it: 'Sinistra' },
    p_frontLeft: { ja: '左前', en: 'Front left', ko: '왼쪽 앞', es: 'Frente izquierda', fr: 'Avant gauche', zh: '左前', zht: '左前', pt: 'Frente esquerda', de: 'Vorne links', it: 'Avanti sinistra' },
    p_above: { ja: '真上', en: 'Above', ko: '바로 위', es: 'Arriba', fr: 'Au-dessus', zh: '上方', zht: '上方', pt: 'Acima', de: 'Oben', it: 'Sopra' },
    p_far: { ja: '遠く', en: 'Far away', ko: '멀리', es: 'Lejos', fr: 'Loin', zh: '远处', zht: '遠處', pt: 'Longe', de: 'Weit weg', it: 'Lontano' },
    p_earRight: { ja: '右の耳元', en: 'Right ear', ko: '오른쪽 귀', es: 'Oído derecho', fr: 'Oreille droite', zh: '右耳边', zht: '右耳邊', pt: 'Ouvido direito', de: 'Rechtes Ohr', it: 'Orecchio destro' },
    p_earLeft: { ja: '左の耳元', en: 'Left ear', ko: '왼쪽 귀', es: 'Oído izquierdo', fr: 'Oreille gauche', zh: '左耳边', zht: '左耳邊', pt: 'Ouvido esquerdo', de: 'Linkes Ohr', it: 'Orecchio sinistro' }
  };

  function lang() {
    var l = null;
    try { l = localStorage.getItem('studio-lang'); } catch (e) {}
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (T.title[l]) return l;
    var two = l.slice(0, 2);
    return T.title[two] ? two : 'en';
  }
  function t(k) { var d = T[k]; if (!d) return k; var l = lang(); return d[l] || d.en || d.ja || k; }

  /* ---------- geometry: listener at origin, facing -Z ---------- */
  var RING_R = 1.7;
  var POS = {
    front:     { a: 0,   xyz: [0, 0, -RING_R] },
    frontRight:{ a: 45,  xyz: [1.2, 0, -1.2] },
    right:     { a: 90,  xyz: [RING_R, 0, 0] },
    backRight: { a: 135, xyz: [1.2, 0, 1.2] },
    back:      { a: 180, xyz: [0, 0, RING_R] },
    backLeft:  { a: 225, xyz: [-1.2, 0, 1.2] },
    left:      { a: 270, xyz: [-RING_R, 0, 0] },
    frontLeft: { a: 315, xyz: [-1.2, 0, -1.2] },
    above:     { xyz: [0, 1.9, -0.4] },
    far:       { xyz: [0, 0.4, -8] },
    earRight:  { xyz: [0.28, 0, 0.12] },
    earLeft:   { xyz: [-0.28, 0, 0.12] }
  };
  var RING = ['front', 'frontRight', 'right', 'backRight', 'back', 'backLeft', 'left', 'frontLeft'];
  var EXTRA = ['above', 'far', 'earRight', 'earLeft'];
  var SOUNDS = ['kick', 'snare', 'hat', 'shaker', 'block', 'tom'];

  /* ---------- audio engine ---------- */
  var AC = null, master = null, noiseBuf = null;
  function ac() {
    if (!AC) {
      var Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      AC = new Ctor();
      var comp = AC.createDynamicsCompressor();
      comp.threshold.value = -18; comp.ratio.value = 6;
      comp.connect(AC.destination);
      master = AC.createGain();
      master.gain.value = 0.9;
      master.connect(comp);
      var len = AC.sampleRate;
      noiseBuf = AC.createBuffer(1, len, AC.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      try {
        var L = AC.listener;
        if (L.positionX) {
          L.positionX.value = 0; L.positionY.value = 0; L.positionZ.value = 0;
          L.forwardX.value = 0; L.forwardY.value = 0; L.forwardZ.value = -1;
          L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0;
        } else if (L.setPosition) {
          L.setPosition(0, 0, 0); L.setOrientation(0, 0, -1, 0, 1, 0);
        }
      } catch (e) {}
    }
    if (AC.state === 'suspended') { try { AC.resume(); } catch (e) {} }
    return AC;
  }
  function panner(xyz) {
    var p = AC.createPanner();
    p.panningModel = 'HRTF';
    p.distanceModel = 'inverse';
    p.refDistance = 1;
    p.maxDistance = 40;
    p.rolloffFactor = 1;
    if (p.positionX) { p.positionX.value = xyz[0]; p.positionY.value = xyz[1]; p.positionZ.value = xyz[2]; }
    else p.setPosition(xyz[0], xyz[1], xyz[2]);
    p.connect(master);
    return p;
  }
  function noiseSrc() { var s = AC.createBufferSource(); s.buffer = noiseBuf; return s; }
  function env(g, t0, peak, dur) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }
  function hit(sound, dest, t0, vol) {
    vol = vol || 1;
    var g, o, n, f;
    if (sound === 'kick') {
      o = AC.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(160, t0);
      o.frequency.exponentialRampToValueAtTime(42, t0 + 0.11);
      g = AC.createGain(); env(g, t0, 0.95 * vol, 0.27);
      o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + 0.3);
    } else if (sound === 'tom') {
      o = AC.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(175, t0);
      o.frequency.exponentialRampToValueAtTime(84, t0 + 0.2);
      g = AC.createGain(); env(g, t0, 0.7 * vol, 0.34);
      o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + 0.38);
    } else if (sound === 'snare') {
      n = noiseSrc(); f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.8;
      g = AC.createGain(); env(g, t0, 0.5 * vol, 0.15);
      n.connect(f); f.connect(g); g.connect(dest); n.start(t0); n.stop(t0 + 0.2);
      o = AC.createOscillator(); o.type = 'triangle'; o.frequency.value = 190;
      var g2 = AC.createGain(); env(g2, t0, 0.3 * vol, 0.09);
      o.connect(g2); g2.connect(dest); o.start(t0); o.stop(t0 + 0.12);
    } else if (sound === 'hat') {
      n = noiseSrc(); f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7800;
      g = AC.createGain(); env(g, t0, 0.32 * vol, 0.055);
      n.connect(f); f.connect(g); g.connect(dest); n.start(t0); n.stop(t0 + 0.08);
    } else if (sound === 'shaker') {
      n = noiseSrc(); f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 6200; f.Q.value = 1.1;
      g = AC.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.4 * vol, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.12 * vol, t0 + 0.1);
      g.gain.exponentialRampToValueAtTime(0.34 * vol, t0 + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
      n.connect(f); f.connect(g); g.connect(dest); n.start(t0); n.stop(t0 + 0.34);
    } else if (sound === 'block') {
      o = AC.createOscillator(); o.type = 'sine'; o.frequency.value = 840;
      g = AC.createGain(); env(g, t0, 0.6 * vol, 0.1);
      o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + 0.13);
      n = noiseSrc(); f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3000;
      var g3 = AC.createGain(); env(g3, t0, 0.18 * vol, 0.025);
      n.connect(f); f.connect(g3); g3.connect(dest); n.start(t0); n.stop(t0 + 0.04);
    } else if (sound === 'step') {
      n = noiseSrc(); f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
      g = AC.createGain(); env(g, t0, 0.55 * vol, 0.13);
      n.connect(f); f.connect(g); g.connect(dest); n.start(t0); n.stop(t0 + 0.16);
      o = AC.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(88, t0);
      o.frequency.exponentialRampToValueAtTime(48, t0 + 0.09);
      var g4 = AC.createGain(); env(g4, t0, 0.5 * vol, 0.14);
      o.connect(g4); g4.connect(dest); o.start(t0); o.stop(t0 + 0.17);
    }
  }
  function playAt(sound, xyz, vol) {
    if (!ac()) return false;
    var p = panner(xyz);
    hit(sound, p, AC.currentTime + 0.01, vol);
    setTimeout(function () { try { p.disconnect(); } catch (e) {} }, 1200);
    return true;
  }

  /* ---------- auto modes ---------- */
  var timers = [], rafId = null, loopNodes = null, runToken = 0;
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function stopAuto() {
    runToken++;
    timers.forEach(clearTimeout); timers = [];
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (loopNodes) {
      var ln = loopNodes; loopNodes = null;
      try {
        var t0 = AC ? AC.currentTime : 0;
        ln.gain.gain.cancelScheduledValues(t0);
        ln.gain.gain.setTargetAtTime(0.0001, t0, 0.06);
        setTimeout(function () { try { ln.src.stop(); } catch (e) {} try { ln.pan.disconnect(); } catch (e) {} }, 350);
      } catch (e) {}
    }
  }
  function orbit(sound, showPos) {
    if (!ac()) return;
    stopAuto();
    var tk = runToken;
    var src = noiseSrc(); src.loop = true;
    var f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 6000; f.Q.value = 1.0;
    var g = AC.createGain(); g.gain.value = 0.0001;
    var p = panner(POS.front.xyz);
    src.connect(f); f.connect(g); g.connect(p);
    g.gain.setTargetAtTime(0.34, AC.currentTime, 0.15);
    src.start();
    loopNodes = { src: src, gain: g, pan: p };
    var t0 = performance.now(), DUR = 9000, lastQ = -1;
    (function frame(now) {
      if (tk !== runToken) return;
      var el = now - t0;
      if (el > DUR * 2) { stopAuto(); return; }
      var a = (el / DUR) * Math.PI * 2; /* start at front, clockwise */
      var x = Math.sin(a) * RING_R, z = -Math.cos(a) * RING_R;
      if (p.positionX) { p.positionX.value = x; p.positionY.value = 0; p.positionZ.value = z; }
      else p.setPosition(x, 0, z);
      var q = Math.floor(((a % (Math.PI * 2)) / (Math.PI / 2)));
      if (q !== lastQ) {
        lastQ = q;
        hit(sound === 'shaker' ? 'block' : sound, p, AC.currentTime + 0.01, 0.8);
        var keys = ['front', 'right', 'back', 'left'];
        showPos(keys[q]);
      }
      rafId = requestAnimationFrame(frame);
    })(t0);
  }
  function pattern(sound, showPos) {
    if (!ac()) return;
    stopAuto();
    var tk = runToken, stepMs = 430;
    for (var round = 0; round < 2; round++) {
      RING.forEach(function (key, i) {
        later(function () {
          if (tk !== runToken) return;
          playAt(sound, POS[key].xyz, 1);
          showPos(key);
        }, (round * RING.length + i) * stepMs);
      });
    }
  }
  function approach(showPos) {
    if (!ac()) return;
    stopAuto();
    var tk = runToken;
    var zs = [7, 5.6, 4.4, 3.4, 2.6, 1.9, 1.4, 1.0, 0.7, 0.45];
    var tAcc = 0;
    zs.forEach(function (z, i) {
      var gap = 850 - i * 52; if (gap < 380) gap = 380;
      tAcc += (i === 0 ? 0 : gap);
      later(function () {
        if (tk !== runToken) return;
        playAt('step', [0.35, 0, z], 1);
        if (i === 0 || i === zs.length - 1) showPos('back');
      }, tAcc);
    });
    later(function () {
      if (tk !== runToken) return;
      playAt('block', POS.back.xyz, 1);
      showPos('back');
    }, tAcc + 620);
  }

  /* ---------- UI ---------- */
  var CSS = [
    '.bn-wrap{max-width:1060px;margin:14px auto 0;padding:0 16px}',
    '.bn-card{border:1px solid var(--line);background:var(--panel);border-radius:var(--radius);padding:16px 18px}',
    '.bn-head{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:baseline;justify-content:space-between}',
    '.bn-k{font-size:12px;letter-spacing:.18em;color:var(--copper2);font-weight:700}',
    '.bn-hp{font-size:12px;color:var(--copper);border:1px solid var(--line);border-radius:999px;padding:3px 10px}',
    '.bn-title{margin:8px 0 6px;font-size:21px}',
    '.bn-note{margin:0;font-size:13px;line-height:1.8;color:var(--paper-dim);max-width:720px}',
    '.bn-row{display:flex;flex-wrap:wrap;gap:18px;margin-top:14px;align-items:flex-start}',
    '.bn-stage{position:relative;width:min(320px,78vw);aspect-ratio:1/1;flex:none;margin:0 auto;border:1px solid var(--line);border-radius:50%;background:radial-gradient(circle at 50% 50%, var(--panel2) 0 34%, transparent 35%),radial-gradient(circle,var(--ink2),var(--panel))}',
    '.bn-dot{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:1px solid var(--line);background:var(--ink2);color:var(--paper-dim);font-size:10.5px;line-height:1.15;display:flex;align-items:center;justify-content:center;text-align:center;cursor:pointer;padding:2px;transition:border-color .15s,color .15s,background .15s}',
    '.bn-dot:hover{border-color:var(--copper);color:var(--paper)}',
    '.bn-dot.bn-on{border-color:var(--copper);background:var(--copper);color:var(--ink);font-weight:700}',
    '.bn-center{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;color:var(--paper);pointer-events:none}',
    '.bn-center .bn-face{width:52px;height:52px;border-radius:50%;border:2px solid var(--copper);margin:0 auto 4px;position:relative;background:var(--panel2)}',
    '.bn-center .bn-face::before{content:"";position:absolute;left:50%;top:-7px;transform:translateX(-50%);border:5px solid transparent;border-bottom:7px solid var(--copper)}',
    '.bn-center .bn-you{font-size:11px;letter-spacing:.14em;color:var(--paper-dim)}',
    '.bn-side{flex:1 1 260px;min-width:240px}',
    '.bn-lab{font-size:11px;letter-spacing:.15em;color:var(--copper);margin:2px 0 8px;font-weight:700}',
    '.bn-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}',
    '.bn-chip{border:1px solid var(--line);background:var(--ink2);color:var(--paper-dim);border-radius:999px;padding:7px 14px;font-size:13px;cursor:pointer}',
    '.bn-chip[aria-pressed="true"]{border-color:var(--copper);background:var(--copper);color:var(--ink);font-weight:700}',
    '.bn-chip:hover{border-color:var(--copper);color:var(--paper)}',
    '.bn-chip[aria-pressed="true"]:hover{color:var(--ink)}',
    '.bn-autos{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}',
    '.bn-auto{border:1px solid var(--copper);background:none;color:var(--copper2);border-radius:999px;padding:8px 16px;font-size:13.5px;cursor:pointer}',
    '.bn-auto:hover{background:var(--panel2)}',
    '.bn-stop{border-color:var(--line);color:var(--paper-dim)}',
    '.bn-now{font-size:13px;color:var(--paper-dim);min-height:1.6em}',
    '.bn-now b{color:var(--copper2)}'
  ].join('\n');

  var root = null, els = {};
  var curSound = 'kick';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function build() {
    if (document.getElementById('binauralLab')) return;
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    root = el('section', 'bn-wrap');
    root.id = 'binauralLab';
    root.setAttribute('aria-label', 'Binaural Lab');
    var card = el('div', 'bn-card');
    root.appendChild(card);

    var head = el('div', 'bn-head');
    head.appendChild(el('span', 'bn-k', 'SOUND — BINAURAL LAB'));
    els.hp = el('span', 'bn-hp');
    head.appendChild(els.hp);
    card.appendChild(head);

    els.title = el('h2', 'bn-title');
    card.appendChild(els.title);
    els.note = el('p', 'bn-note');
    card.appendChild(els.note);

    var row = el('div', 'bn-row');
    card.appendChild(row);

    /* stage */
    var stage = el('div', 'bn-stage');
    els.dots = {};
    RING.forEach(function (key) {
      var a = POS[key].a * Math.PI / 180;
      var b = el('button', 'bn-dot');
      b.type = 'button';
      b.style.left = (50 + Math.sin(a) * 42) + '%';
      b.style.top = (50 - Math.cos(a) * 42) + '%';
      b.setAttribute('data-pos', key);
      b.addEventListener('click', function () { stopAuto(); if (playAt(curSound, POS[key].xyz, 1)) showPos(key); });
      els.dots[key] = b;
      stage.appendChild(b);
    });
    var center = el('div', 'bn-center');
    center.appendChild(el('div', 'bn-face'));
    els.you = el('div', 'bn-you');
    center.appendChild(els.you);
    stage.appendChild(center);
    row.appendChild(stage);

    /* side controls */
    var side = el('div', 'bn-side');
    row.appendChild(side);

    els.labSound = el('div', 'bn-lab');
    side.appendChild(els.labSound);
    var schips = el('div', 'bn-chips');
    els.soundChips = {};
    SOUNDS.forEach(function (s) {
      var b = el('button', 'bn-chip');
      b.type = 'button';
      b.setAttribute('aria-pressed', s === curSound ? 'true' : 'false');
      b.addEventListener('click', function () {
        curSound = s;
        Object.keys(els.soundChips).forEach(function (k) { els.soundChips[k].setAttribute('aria-pressed', k === s ? 'true' : 'false'); });
      });
      els.soundChips[s] = b;
      schips.appendChild(b);
    });
    side.appendChild(schips);

    els.labPlace = el('div', 'bn-lab');
    side.appendChild(els.labPlace);
    var pchips = el('div', 'bn-chips');
    els.posChips = {};
    EXTRA.forEach(function (key) {
      var b = el('button', 'bn-chip');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { stopAuto(); if (playAt(curSound, POS[key].xyz, 1)) showPos(key); });
      els.posChips[key] = b;
      pchips.appendChild(b);
    });
    side.appendChild(pchips);

    els.labAuto = el('div', 'bn-lab');
    side.appendChild(els.labAuto);
    var autos = el('div', 'bn-autos');
    els.btnOrbit = el('button', 'bn-auto'); els.btnOrbit.type = 'button';
    els.btnOrbit.addEventListener('click', function () { orbit(curSound, showPos); });
    els.btnPattern = el('button', 'bn-auto'); els.btnPattern.type = 'button';
    els.btnPattern.addEventListener('click', function () { pattern(curSound, showPos); });
    els.btnApproach = el('button', 'bn-auto'); els.btnApproach.type = 'button';
    els.btnApproach.addEventListener('click', function () { approach(showPos); });
    els.btnStop = el('button', 'bn-auto bn-stop'); els.btnStop.type = 'button';
    els.btnStop.addEventListener('click', function () { stopAuto(); });
    autos.appendChild(els.btnOrbit); autos.appendChild(els.btnPattern);
    autos.appendChild(els.btnApproach); autos.appendChild(els.btnStop);
    side.appendChild(autos);

    els.now = el('div', 'bn-now');
    side.appendChild(els.now);

    /* mount: right after the intro fold, before the search bar */
    var anchor = document.querySelector('.searchbar');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(root, anchor);
    else {
      var foot = document.querySelector('footer.foot');
      if (foot && foot.parentNode) foot.parentNode.insertBefore(root, foot);
      else document.body.appendChild(root);
    }
    renderTexts();
  }
  var flashTimer = null;
  function showPos(key) {
    Object.keys(els.dots || {}).forEach(function (k) { els.dots[k].classList.toggle('bn-on', k === key); });
    Object.keys(els.posChips || {}).forEach(function (k) { els.posChips[k].setAttribute('aria-pressed', k === key ? 'true' : 'false'); });
    if (els.now) els.now.innerHTML = '';
    if (els.now) {
      els.now.appendChild(document.createTextNode(t('now')));
      var b = el('b', null, t('p_' + key));
      els.now.appendChild(b);
    }
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(function () {
      Object.keys(els.dots || {}).forEach(function (k) { els.dots[k].classList.remove('bn-on'); });
    }, 650);
  }
  function renderTexts() {
    if (!root) return;
    els.hp.textContent = t('hp');
    els.title.textContent = t('title');
    els.note.textContent = t('note');
    els.you.textContent = t('you');
    els.labSound.textContent = t('sound');
    els.labPlace.textContent = t('place');
    els.labAuto.textContent = t('auto');
    SOUNDS.forEach(function (s) { els.soundChips[s].textContent = t('s_' + s); });
    RING.forEach(function (k) { els.dots[k].textContent = t('p_' + k); });
    EXTRA.forEach(function (k) { els.posChips[k].textContent = t('p_' + k); });
    els.btnOrbit.textContent = t('orbit');
    els.btnPattern.textContent = t('pattern');
    els.btnApproach.textContent = t('approach');
    els.btnStop.textContent = t('stop');
  }

  /* re-render when the room switches language: the page dispatches
     "studio-lang-change" on every language-apply path (cf. shared/app-install.js) */
  function init() {
    build();
    document.addEventListener('studio-lang-change', function () { renderTexts(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.SoundBinaural = {
    playAt: function (sound, key) { return playAt(sound, (POS[key] || POS.front).xyz, 1); },
    stop: stopAuto,
    state: function () { return { hasCtx: !!AC, ctxState: AC ? AC.state : null, sound: curSound }; }
  };
})();
