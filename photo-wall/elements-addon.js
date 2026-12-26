/* PHOTOS elements addon (separated file; do not inline into the canonical page).
 * Adds, inside the existing photo detail view, three always-visible sections:
 *  1) Shooting data (EXIF)          — data: exif-data.json
 *  2) Same place, other season/time — data: location-groups.json
 *  3) Reproduction memo (rule-based)— data: reproduction-notes.json
 * Data is keyed by the manifest "file" path (assets/...).
 * INTEGRATED version (2026-12-24): labels in all 10 languages built in and
 * registered into window.__STUDIO_DICT__ under the pe.* keys named in
 * INTEGRATION.md; language follows window.__studioLang() /
 * localStorage 'studio-lang' / <html lang>; the addon fetches its three JSON
 * files itself and auto-renders into the lightbox figure, keyed by the photo
 * file carried in the report button's data-rpt ("PHOTOS | <file> | <title>")
 * — the host's own unique anchor. Location-group names are never displayed
 * (they contain grid coordinates); only the member photos are listed. */
(function () {
  "use strict";
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  var L = {
    ja: { exif: "撮影データ", place: "同じ場所・別の季節／時間", repro: "撮り方の再現メモ",
      aperture_open_wide: "絞り開放寄り：背景がぼけやすい設定", aperture_moderate: "絞り中庸：被写体と背景のバランス型", aperture_deep_focus: "絞り込み：全体にピントが合う設定",
      shutter_slow_tripod_class: "低速シャッター：三脚前提の領域", shutter_slow_handheld_limit: "手持ち限界寄りのシャッター速度", shutter_fast_freeze: "高速シャッター：動きを止める設定",
      iso_low_clean: "低ISO：ノイズの少ない画質優先", iso_mid: "中ISO：画質と明るさの両立", iso_high_lowlight: "高ISO：暗所対応（ノイズ増）",
      focal_ultra_wide: "超広角：空間の広がりを強調", focal_wide: "広角：風景・街向き", focal_standard: "標準画角：見た目に近い", focal_tele: "望遠：圧縮効果と切り取り" },
    en: { exif: "Shooting data", place: "Same place, another season / time", repro: "Reproduction memo",
      aperture_open_wide: "Wide aperture: background blurs easily", aperture_moderate: "Mid aperture: subject/background balance", aperture_deep_focus: "Stopped down: deep focus throughout",
      shutter_slow_tripod_class: "Slow shutter: tripod territory", shutter_slow_handheld_limit: "Shutter near the handheld limit", shutter_fast_freeze: "Fast shutter: freezes motion",
      iso_low_clean: "Low ISO: cleanest image quality", iso_mid: "Mid ISO: quality/brightness balance", iso_high_lowlight: "High ISO: low-light (more noise)",
      focal_ultra_wide: "Ultra-wide: emphasises space", focal_wide: "Wide: landscapes & streets", focal_standard: "Standard angle: close to natural vision", focal_tele: "Telephoto: compression & cropping" },
    ko: { exif: "촬영 데이터", place: "같은 장소·다른 계절/시간", repro: "촬영 재현 메모",
      aperture_open_wide: "조리개 개방 쪽: 배경이 흐려지기 쉬운 설정", aperture_moderate: "중간 조리개: 피사체와 배경의 균형형", aperture_deep_focus: "조리개 조임: 전체에 초점이 맞는 설정",
      shutter_slow_tripod_class: "느린 셔터: 삼각대 전제 영역", shutter_slow_handheld_limit: "손떨림 한계에 가까운 셔터 속도", shutter_fast_freeze: "빠른 셔터: 움직임을 멈추는 설정",
      iso_low_clean: "낮은 ISO: 노이즈가 적은 화질 우선", iso_mid: "중간 ISO: 화질과 밝기의 양립", iso_high_lowlight: "높은 ISO: 어두운 곳 대응(노이즈 증가)",
      focal_ultra_wide: "초광각: 공간의 넓이를 강조", focal_wide: "광각: 풍경·거리에 적합", focal_standard: "표준 화각: 눈에 보이는 것과 가까움", focal_tele: "망원: 압축 효과와 잘라내기" },
    es: { exif: "Datos de disparo", place: "El mismo lugar, otra estación / hora", repro: "Memo de reproducción",
      aperture_open_wide: "Apertura amplia: el fondo se difumina fácilmente", aperture_moderate: "Apertura media: equilibrio entre sujeto y fondo", aperture_deep_focus: "Apertura cerrada: enfoque profundo en todo",
      shutter_slow_tripod_class: "Obturador lento: territorio de trípode", shutter_slow_handheld_limit: "Velocidad cercana al límite de pulso", shutter_fast_freeze: "Obturador rápido: congela el movimiento",
      iso_low_clean: "ISO bajo: máxima calidad de imagen", iso_mid: "ISO medio: equilibrio calidad/brillo", iso_high_lowlight: "ISO alto: poca luz (más ruido)",
      focal_ultra_wide: "Ultra gran angular: enfatiza el espacio", focal_wide: "Gran angular: paisajes y calles", focal_standard: "Ángulo estándar: cercano a la visión natural", focal_tele: "Teleobjetivo: compresión y recorte" },
    fr: { exif: "Données de prise de vue", place: "Même lieu, autre saison / heure", repro: "Mémo de reproduction",
      aperture_open_wide: "Grande ouverture : l'arrière-plan se floute facilement", aperture_moderate: "Ouverture moyenne : équilibre sujet/arrière-plan", aperture_deep_focus: "Petite ouverture : netteté profonde partout",
      shutter_slow_tripod_class: "Vitesse lente : domaine du trépied", shutter_slow_handheld_limit: "Vitesse proche de la limite à main levée", shutter_fast_freeze: "Vitesse rapide : fige le mouvement",
      iso_low_clean: "ISO bas : qualité d'image la plus propre", iso_mid: "ISO moyen : équilibre qualité/luminosité", iso_high_lowlight: "ISO élevé : basse lumière (plus de bruit)",
      focal_ultra_wide: "Ultra grand-angle : met l'espace en valeur", focal_wide: "Grand-angle : paysages et rues", focal_standard: "Angle standard : proche de la vision naturelle", focal_tele: "Téléobjectif : compression et cadrage" },
    zh: { exif: "拍摄数据", place: "同一地点、不同季节/时间", repro: "复现拍摄备忘",
      aperture_open_wide: "大光圈：背景容易虚化", aperture_moderate: "中等光圈：主体与背景平衡", aperture_deep_focus: "小光圈：整体合焦",
      shutter_slow_tripod_class: "慢速快门：需要三脚架的领域", shutter_slow_handheld_limit: "接近手持极限的快门速度", shutter_fast_freeze: "高速快门：凝固动作",
      iso_low_clean: "低ISO：噪点少、画质优先", iso_mid: "中ISO：画质与亮度兼顾", iso_high_lowlight: "高ISO：应对暗光（噪点增多）",
      focal_ultra_wide: "超广角：强调空间广度", focal_wide: "广角：适合风景与街道", focal_standard: "标准视角：接近肉眼所见", focal_tele: "长焦：压缩效果与裁切" },
    zht: { exif: "拍攝數據", place: "同一地點、不同季節/時間", repro: "復現拍攝備忘",
      aperture_open_wide: "大光圈：背景容易虛化", aperture_moderate: "中等光圈：主體與背景平衡", aperture_deep_focus: "小光圈：整體合焦",
      shutter_slow_tripod_class: "慢速快門：需要三腳架的領域", shutter_slow_handheld_limit: "接近手持極限的快門速度", shutter_fast_freeze: "高速快門：凝固動作",
      iso_low_clean: "低ISO：雜訊少、畫質優先", iso_mid: "中ISO：畫質與亮度兼顧", iso_high_lowlight: "高ISO：應對暗光（雜訊增多）",
      focal_ultra_wide: "超廣角：強調空間廣度", focal_wide: "廣角：適合風景與街道", focal_standard: "標準視角：接近肉眼所見", focal_tele: "長焦：壓縮效果與裁切" },
    pt: { exif: "Dados da foto", place: "O mesmo lugar, outra estação / hora", repro: "Memo de reprodução",
      aperture_open_wide: "Abertura ampla: o fundo desfoca facilmente", aperture_moderate: "Abertura média: equilíbrio entre sujeito e fundo", aperture_deep_focus: "Abertura fechada: foco profundo em tudo",
      shutter_slow_tripod_class: "Obturador lento: território do tripé", shutter_slow_handheld_limit: "Velocidade perto do limite de mão livre", shutter_fast_freeze: "Obturador rápido: congela o movimento",
      iso_low_clean: "ISO baixo: máxima qualidade de imagem", iso_mid: "ISO médio: equilíbrio qualidade/brilho", iso_high_lowlight: "ISO alto: pouca luz (mais ruído)",
      focal_ultra_wide: "Ultra grande-angular: enfatiza o espaço", focal_wide: "Grande-angular: paisagens e ruas", focal_standard: "Ângulo padrão: próximo da visão natural", focal_tele: "Teleobjetiva: compressão e corte" },
    de: { exif: "Aufnahmedaten", place: "Gleicher Ort, andere Jahres-/Tageszeit", repro: "Reproduktionsnotiz",
      aperture_open_wide: "Weite Blende: Hintergrund verschwimmt leicht", aperture_moderate: "Mittlere Blende: Balance zwischen Motiv und Hintergrund", aperture_deep_focus: "Kleine Blende: durchgehende Schärfentiefe",
      shutter_slow_tripod_class: "Lange Verschlusszeit: Stativbereich", shutter_slow_handheld_limit: "Verschlusszeit nahe der Freihandgrenze", shutter_fast_freeze: "Kurze Verschlusszeit: friert Bewegung ein",
      iso_low_clean: "Niedrige ISO: sauberste Bildqualität", iso_mid: "Mittlere ISO: Balance aus Qualität und Helligkeit", iso_high_lowlight: "Hohe ISO: wenig Licht (mehr Rauschen)",
      focal_ultra_wide: "Ultraweitwinkel: betont die Raumweite", focal_wide: "Weitwinkel: Landschaften & Straßen", focal_standard: "Standardwinkel: nahe am natürlichen Sehen", focal_tele: "Tele: Kompression & Ausschnitt" },
    it: { exif: "Dati di scatto", place: "Stesso luogo, altra stagione / ora", repro: "Promemoria di riproduzione",
      aperture_open_wide: "Apertura ampia: lo sfondo si sfoca facilmente", aperture_moderate: "Apertura media: equilibrio tra soggetto e sfondo", aperture_deep_focus: "Apertura chiusa: messa a fuoco profonda ovunque",
      shutter_slow_tripod_class: "Tempo lento: territorio del treppiede", shutter_slow_handheld_limit: "Tempo vicino al limite a mano libera", shutter_fast_freeze: "Tempo veloce: congela il movimento",
      iso_low_clean: "ISO basso: massima qualità d'immagine", iso_mid: "ISO medio: equilibrio qualità/luminosità", iso_high_lowlight: "ISO alto: scarsa luce (più rumore)",
      focal_ultra_wide: "Ultragrandangolo: enfatizza lo spazio", focal_wide: "Grandangolo: paesaggi e strade", focal_standard: "Angolo standard: vicino alla visione naturale", focal_tele: "Teleobiettivo: compressione e ritaglio" }
  };
  function lang() {
    var l = null;
    try { if (typeof window.__studioLang === 'function') l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (L[l]) return l;
    var two = l.slice(0, 2);
    return L[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shutter(sec) { if (sec == null) return null; return sec >= 1 ? sec + "s" : "1/" + Math.round(1 / sec) + "s"; }

  /* Host integration point: call window.__photosElements.render(detailEl, file)
   * after the detail view for `file` (manifest path) is built. */
  function render(detailEl, file, data) {
    if (!detailEl || !data) return;
    var t = L[lang()];
    var rec = (data.exif.records || []).find(function (r) { return r.file === file; });
    var html = "";
    if (rec) {
      var e = rec.exif, bits = [];
      if (e.model) bits.push(esc(e.model));
      if (e.lensModel) bits.push(esc(e.lensModel));
      if (e.fNumber) bits.push("f/" + (Math.round(e.fNumber * 10) / 10));
      if (shutter(e.exposureTimeSec)) bits.push(shutter(e.exposureTimeSec));
      if (e.iso) bits.push("ISO " + e.iso);
      if (e.focalLength35mm) bits.push(e.focalLength35mm + "mm (35mm eq.)");
      else if (e.focalLengthMm) bits.push((Math.round(e.focalLengthMm * 10) / 10) + "mm");
      html += '<section class="pe-sec pe-exif"><h4>' + esc(t.exif) + "</h4><p>" + bits.join(" · ") + "</p></section>";
      var rn = (data.repro.records || []).find(function (r) { return r.file === file; });
      if (rn) html += '<section class="pe-sec pe-repro"><h4>' + esc(t.repro) + "</h4><ul>" +
        rn.ruleKeys.map(function (k) { return "<li>" + esc(t[k] || k) + "</li>"; }).join("") + "</ul></section>";
    }
    var groups = (data.groups.groups || []).filter(function (g) { return g.files.indexOf(file) >= 0; });
    if (groups.length) {
      html += '<section class="pe-sec pe-place"><h4>' + esc(t.place) + "</h4>" + groups.map(function (g) {
        return "<ul>" + g.files.filter(function (f) { return f !== file; }).map(function (f) {
          return '<li><button type="button" class="pe-thumb" data-pe-file="' + esc(f) + '">' + esc(f.split("/").pop()) + "</button></li>";
        }).join("") + "</ul>";
      }).join("") + "</section>";
    }
    if (html) { var box = document.createElement("div"); box.className = "pe-addon"; box.innerHTML = html; detailEl.appendChild(box); }
  }
  window.__photosElements = { render: render, labels: L };

  try {
    var D = window.__STUDIO_DICT__ = window.__STUDIO_DICT__ || {};
    LANGS.forEach(function (lg) {
      var d = D[lg] = D[lg] || {};
      Object.keys(L[lg]).forEach(function (k) { d['pe.' + k] = L[lg][k]; });
    });
  } catch (e) {}

  /* ---- auto-integration shim ---- */
  var BASE = './';
  try { var cs = document.currentScript; if (cs && cs.src) BASE = cs.src.replace(/[^\/]*$/, ''); } catch (e) {}
  var DATA = null, renderedKey = null;
  function currentFile() {
    var btn = document.querySelector('#lbRpt .studio-rpt-btn');
    if (!btn) return null;
    var raw = btn.getAttribute('data-rpt');
    if (!raw) return null;
    try {
      var parts = decodeURIComponent(raw).split(' | ');
      if (parts.length >= 2 && parts[0] === 'PHOTOS' && parts[1]) return parts[1];
    } catch (e) {}
    return null;
  }
  function ensure() {
    var lb = document.getElementById('lightbox');
    if (!lb || !lb.classList.contains('open')) { renderedKey = null; return; }
    var file = currentFile();
    if (!file || !DATA) return;
    var key = file + '|' + lang();
    if (key === renderedKey) return;
    var fig = lb.querySelector('figure');
    if (!fig) return;
    fig.querySelectorAll('.pe-addon').forEach(function (x) { x.remove(); });
    render(fig, file, DATA);
    renderedKey = key;
  }
  function boot() {
    var lb = document.getElementById('lightbox');
    if (lb && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 30); }).observe(lb, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-pe-file]') : null;
      if (b) {
        var f = b.getAttribute('data-pe-file');
        var base = f.split('/').pop().replace(/\.jpg$/i, '.webp');
        var img = [...document.querySelectorAll('img')].find(function (i) { return (i.getAttribute('src') || '').split('/').pop() === base; });
        if (img) img.click();
        return;
      }
      setTimeout(ensure, 60);
    }, true);
    document.addEventListener('studio-lang-change', function () { renderedKey = null; setTimeout(ensure, 60); });
    setInterval(ensure, 800);
    Promise.all(['exif-data.json', 'location-groups.json', 'reproduction-notes.json'].map(function (u) {
      return fetch(BASE + u).then(function (r) { return r.json(); }).catch(function () { return null; });
    })).then(function (d) {
      DATA = { exif: d[0] || { records: [] }, groups: d[1] || { groups: [] }, repro: d[2] || { records: [] } };
      ensure();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* universe-deeplink receiver (2026-12-24): ?card=photos-<index> opens that
   photo in the lightbox. The wall is a chapter gallery (not every photo has
   a tile), so the receiver opens the lightbox from any tile, then walks the
   lightbox's own prev/next controls to the target photo, verifying by the
   photo's file token. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var m = /^photos-(\d+)$/.exec(id);
  if (!m) return;
  var idx = parseInt(m[1], 10);
  function tokenOf(file) {
    var f = String(file || '');
    var im = f.match(/IMG_\d+/i);
    return im ? im[0] : f.split('/').pop().replace(/\.[a-z0-9]+$/i, '');
  }
  var phase = 0, steps = 0, n = 0, t = setInterval(function () {
    n++;
    try {
      var P = window.__PHOTOS__;
      if (!P || !P[idx]) { if (n > 40) clearInterval(t); return; }
      var target = tokenOf(P[idx].file);
      var lb = document.querySelector('.lightbox');
      function lbToken() {
        if (!lb) return null;
        var img = lb.querySelector('img');
        var s = img ? (img.getAttribute('src') || '') + '|' + (img.getAttribute('data-dsrc') || '') : '';
        var mm = s.match(/IMG_\d+/i);
        if (mm) return mm[0];
        var th = lb.querySelector('.pe-thumb');
        return th ? th.textContent.trim().replace(/\.[a-z0-9]+$/i, '') : null;
      }
      if (phase === 0) {
        if (lb && lb.classList.contains('open')) { phase = 1; return; }
        var tile = document.querySelector('.tile');
        if (tile) { tile.click(); phase = 1; }
        return;
      }
      if (phase === 1) {
        if (!(lb && lb.classList.contains('open'))) { if (n > 50) clearInterval(t); return; }
        var cur = lbToken();
        if (cur === target) { clearInterval(t); return; }
        /* locate current position by token, then jump arithmetically */
        var curIdx = -1;
        for (var i = 0; i < P.length; i++) { if (tokenOf(P[i].file) === cur) { curIdx = i; break; } }
        var nextBtn = document.getElementById('lbNext'), prevBtn = document.getElementById('lbPrev');
        if (curIdx >= 0 && steps === 0) {
          var d = (idx - curIdx + P.length) % P.length;
          var back = P.length - d;
          var btn = d <= back ? nextBtn : prevBtn;
          var cnt = Math.min(d, back);
          if (cnt === 0) { clearInterval(t); return; }
          steps = cnt;
          phase = 2;
          var iv = setInterval(function () {
            if (steps-- <= 0) { clearInterval(iv); return; }
            if (btn) btn.click();
          }, 70);
          return;
        }
        if (steps === 0) {
          /* token not found in the array: walk forward one by one */
          if (nextBtn) nextBtn.click();
          if (n > 300) clearInterval(t);
        }
        return;
      }
      if (phase === 2 && steps <= 0) {
        if (lbToken() === target) { clearInterval(t); return; }
        phase = 1; steps = 0;
      }
    } catch (e) {}
    if (n > 320) clearInterval(t);
  }, 450);
})();

/* ============================================================
 * LayerLanding named-return (DC-E9 rollout, 2026-12-25 lane-g)
 * On a deep-link landing (a record address in the URL), mount the
 * named return button from the shared helper: with an origin
 * token it reads "← <origin>に戻る" and restores the origin
 * page's state. Without an origin token no button is mounted:
 * the room-top fallback was removed (owner decision, 2026-12-25).
 * Normal visits (no address in the URL) get no button either.
 * ============================================================ */
(function () {
  var ROOM = 'PHOTOS';
  function mount() {
    if (!window.LayerLanding) return;
    if (document.querySelector('.ll-back')) return;
    try {
      var a = window.LayerLanding.parse();
      if (a.card || a.sec || a.ret || a.from) {
        window.LayerLanding.mountReturn({ fallback: 'none' });
      }
    } catch (e) {}
  }
  function go() {
    if (window.LayerLanding) { mount(); return; }
    var s = document.createElement('script');
    s.src = '../shared/landing.js';
    s.onload = mount;
    s.onerror = function () {};
    (document.head || document.documentElement).appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
