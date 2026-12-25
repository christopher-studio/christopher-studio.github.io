/* STARS (COSMOS) elements addon — separated file. Does not modify any canonical file.
   Adds three always-visible sections inside the constellation detail view:
   (1) "Visible tonight?" — real computation from the constellation centre
       RA/Dec (elements-data.js), a date, and an observer location
       (default Vancouver 49.2827, -123.1207; location is changeable).
   (2) Full classical myth text (myth-full.js -> window.STARS_MYTH), only for
       constellations with a verified source; others show nothing here and are
       listed in exclusions.json with reasons.
   (3) Photo settings — rule-based guidance computed from the constellation's
       real area and brightest-star magnitude (rules documented in
       INTEGRATION.md and mirrored in elements-data.js "photo" records).
   Host integration (see INTEGRATION.md):
     StarsElements.renderInto(containerEl, abbr) renders all three sections.
     StarsElements.visibleTonight(abbr, date, lat, lon) is the pure logic.
   INTEGRATED version (2026-12-24): labels in all 10 languages; the two
   distinct photo notes and the aperture string are localized by exact-match
   tables keyed on the canonical data strings; language follows the room's
   #langSel / <html lang> (window.STARS_ELEMENTS_LANG kept in sync by the
   shim); auto-render into #detailBody keyed on the host's own
   .detail-hero.__embedRef ({kind:'const', id:abbr}) — a unique ID anchor. */
(function () {
  'use strict';
  var LABELS = {
    ja: { vis: '今夜見えるか', myth: '神話の全文', photo: '自分で撮る時の設定', circumpolar: '周極星：この地点では沈みません（年中見えます）', never: 'この地点からは地平線の上に上がりません', visible: '見えます', low: '低空のみ（南の地平線近く）', culmination: '南中高度', best: '最も高くなる時刻（現地）', lens: 'レンズ（フルサイズ換算）', exposure: '露出の目安', size: '広がりの目安', bright: '最輝星' },
    en: { vis: 'Visible tonight?', myth: 'The myth, in full', photo: 'If you photograph it yourself', circumpolar: 'Circumpolar: never sets from this location (visible all year)', never: 'Never rises above the horizon from this location', visible: 'Visible', low: 'Low only (near the southern horizon)', culmination: 'Culmination altitude', best: 'Highest at (local)', lens: 'Lens (full-frame equivalent)', exposure: 'Exposure guide', size: 'Apparent size', bright: 'Brightest star' },
    ko: { vis: '오늘 밤 보이나요?', myth: '신화 전문', photo: '직접 찍을 때의 설정', circumpolar: '주극성: 이 지점에서는 지지 않습니다(연중 보입니다)', never: '이 지점에서는 지평선 위로 떠오르지 않습니다', visible: '보입니다', low: '낮은 하늘만(남쪽 지평선 근처)', culmination: '남중 고도', best: '가장 높아지는 시각(현지)', lens: '렌즈(풀프레임 환산)', exposure: '노출 기준', size: '겉보기 크기', bright: '가장 밝은 별' },
    es: { vis: '¿Visible esta noche?', myth: 'El mito, completo', photo: 'Si lo fotografías tú mismo', circumpolar: 'Circumpolar: nunca se pone desde este lugar (visible todo el año)', never: 'Nunca sale sobre el horizonte desde este lugar', visible: 'Visible', low: 'Solo bajo (cerca del horizonte sur)', culmination: 'Altura de culminación', best: 'Más alto a las (hora local)', lens: 'Objetivo (equivalente a fotograma completo)', exposure: 'Guía de exposición', size: 'Tamaño aparente', bright: 'Estrella más brillante' },
    fr: { vis: 'Visible ce soir ?', myth: 'Le mythe, en entier', photo: 'Si vous le photographiez vous-même', circumpolar: "Circumpolaire : ne se couche jamais depuis ce lieu (visible toute l'année)", never: "Ne se lève jamais au-dessus de l'horizon depuis ce lieu", visible: 'Visible', low: "Bas seulement (près de l'horizon sud)", culmination: 'Hauteur de culmination', best: 'Au plus haut à (heure locale)', lens: 'Objectif (équivalent plein format)', exposure: "Guide d'exposition", size: 'Taille apparente', bright: 'Étoile la plus brillante' },
    zh: { vis: '今晚能看到吗', myth: '神话全文', photo: '自己拍摄时的设置', circumpolar: '拱极星：在此地点不会落下（全年可见）', never: '在此地点不会升到地平线以上', visible: '可见', low: '仅在低空（靠近南地平线）', culmination: '中天高度', best: '最高时刻（当地）', lens: '镜头（全画幅等效）', exposure: '曝光参考', size: '视大小', bright: '最亮星' },
    zht: { vis: '今晚能看到嗎', myth: '神話全文', photo: '自己拍攝時的設定', circumpolar: '拱極星：在此地點不會落下（全年可見）', never: '在此地點不會升到地平線以上', visible: '可見', low: '僅在低空（靠近南地平線）', culmination: '中天高度', best: '最高時刻（當地）', lens: '鏡頭（全片幅等效）', exposure: '曝光參考', size: '視大小', bright: '最亮星' },
    pt: { vis: 'Visível esta noite?', myth: 'O mito, na íntegra', photo: 'Se você mesmo fotografar', circumpolar: 'Circumpolar: nunca se põe neste local (visível o ano todo)', never: 'Nunca sobe acima do horizonte neste local', visible: 'Visível', low: 'Apenas baixo (perto do horizonte sul)', culmination: 'Altura de culminação', best: 'Mais alto às (hora local)', lens: 'Objetiva (equivalente a quadro inteiro)', exposure: 'Guia de exposição', size: 'Tamanho aparente', bright: 'Estrela mais brilhante' },
    de: { vis: 'Heute Nacht sichtbar?', myth: 'Der Mythos in voller Länge', photo: 'Wenn du es selbst fotografierst', circumpolar: 'Zirkumpolar: geht von diesem Ort nie unter (ganzjährig sichtbar)', never: 'Steigt von diesem Ort nie über den Horizont', visible: 'Sichtbar', low: 'Nur tief (nahe dem Südhorizont)', culmination: 'Kulminationshöhe', best: 'Am höchsten um (Ortszeit)', lens: 'Objektiv (Vollformat-Äquivalent)', exposure: 'Belichtungsrichtwert', size: 'Scheinbare Größe', bright: 'Hellster Stern' },
    it: { vis: 'Visibile stanotte?', myth: 'Il mito, per intero', photo: 'Se lo fotografi tu stesso', circumpolar: "Circumpolare: non tramonta mai da questo luogo (visibile tutto l'anno)", never: "Non sorge mai sopra l'orizzonte da questo luogo", visible: 'Visibile', low: "Solo basso (vicino all'orizzonte sud)", culmination: 'Altezza di culminazione', best: 'Più alto alle (ora locale)', lens: 'Obiettivo (equivalente pieno formato)', exposure: "Guida all'esposizione", size: 'Dimensione apparente', bright: 'Stella più brillante' }
  };
  var NOTE1 = '固定撮影の目安（500ルール）。';
  var NOTE2 = '固定撮影の目安（500ルール）。暗い星が多い星座は追尾（赤道儀・ポータブル追尾）で露出を延ばすのが望ましい。';
  var NOTES = {};
  NOTES[NOTE1] = { ja: NOTE1, en: 'A rule of thumb for fixed-tripod shooting (the 500 rule).', ko: '고정 촬영의 기준(500 룰).', es: 'Una guía orientativa para fotografía con trípode fijo (regla de los 500).', fr: 'Un repère pour la prise de vue sur trépied fixe (règle des 500).', zh: '固定拍摄的参考（500法则）。', zht: '固定拍攝的參考（500法則）。', pt: 'Uma referência para fotografia com tripé fixo (regra dos 500).', de: 'Ein Richtwert für Aufnahmen vom festen Stativ (500er-Regel).', it: 'Un riferimento per la ripresa da treppiede fisso (regola del 500).' };
  NOTES[NOTE2] = { ja: NOTE2, en: 'A rule of thumb for fixed-tripod shooting (the 500 rule). For constellations with many faint stars, extending the exposure with tracking (an equatorial mount or a portable tracker) is recommended.', ko: '고정 촬영의 기준(500 룰). 어두운 별이 많은 별자리는 추적(적도의·휴대용 추적 장치)으로 노출을 늘리는 것이 바람직합니다.', es: 'Una guía orientativa para fotografía con trípode fijo (regla de los 500). En constelaciones con muchas estrellas tenues, conviene prolongar la exposición con seguimiento (montura ecuatorial o rastreador portátil).', fr: "Un repère pour la prise de vue sur trépied fixe (règle des 500). Pour les constellations aux étoiles nombreuses et faibles, il est souhaitable de prolonger la pose avec un suivi (monture équatoriale ou suiveur portable).", zh: '固定拍摄的参考（500法则）。暗星较多的星座，建议使用跟踪（赤道仪或便携跟踪器）延长曝光。', zht: '固定拍攝的參考（500法則）。暗星較多的星座，建議使用跟蹤（赤道儀或便攜跟蹤器）延長曝光。', pt: 'Uma referência para fotografia com tripé fixo (regra dos 500). Em constelações com muitas estrelas fracas, recomenda-se prolongar a exposição com rastreamento (montagem equatorial ou rastreador portátil).', de: 'Ein Richtwert für Aufnahmen vom festen Stativ (500er-Regel). Bei Sternbildern mit vielen schwachen Sternen empfiehlt sich eine Nachführung (äquatoriale Montierung oder tragbarer Tracker), um die Belichtung zu verlängern.', it: "Un riferimento per la ripresa da treppiede fisso (regola del 500). Per le costellazioni con molte stelle deboli, è consigliabile prolungare l'esposizione con l'inseguimento (montatura equatoriale o inseguitore portatile)." };
  var APERTURE = { 'f/2.8 (open, or widest available)': { ja: 'f/2.8（開放、または最も明るい絞り）', en: 'f/2.8 (open, or widest available)', ko: 'f/2.8 (개방, 또는 가장 밝은 조리개)', es: 'f/2.8 (abierto, o la apertura más luminosa disponible)', fr: 'f/2.8 (pleine ouverture, ou la plus lumineuse disponible)', zh: 'f/2.8（光圈全开，或可用的最大光圈）', zht: 'f/2.8（光圈全開，或可用的最大光圈）', pt: 'f/2.8 (aberto, ou a maior abertura disponível)', de: 'f/2.8 (offen, oder die lichtstärkste verfügbare Blende)', it: 'f/2.8 (tutta apertura, o la più luminosa disponibile)' } };
  var DEFAULT_LOC = { lat: 49.2827, lon: -123.1207, name: 'Vancouver' };
  function lang() {
    var l = window.STARS_ELEMENTS_LANG || document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (LABELS[l]) return l;
    var two = l.slice(0, 2);
    return LABELS[two] ? two : 'en';
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function julDay(date) { return date.getTime() / 86400000 + 2440587.5; }
  function gmstDeg(date) {
    var jd = julDay(date);
    var T = (jd - 2451545.0) / 36525;
    var g = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - T * T * T / 38710000;
    return ((g % 360) + 360) % 360;
  }
  function altitudeDeg(raDeg, decDeg, date, lat, lon) {
    var lst = gmstDeg(date) + lon;
    var ha = ((lst - raDeg + 540) % 360) - 180;
    var d2r = Math.PI / 180;
    var s = Math.sin(decDeg * d2r) * Math.sin(lat * d2r) + Math.cos(decDeg * d2r) * Math.cos(lat * d2r) * Math.cos(ha * d2r);
    return Math.asin(Math.max(-1, Math.min(1, s))) / d2r;
  }
  function visibleTonight(abbr, date, lat, lon) {
    var D = window.STARS_ELEMENTS;
    var c = D && D.constellations[abbr];
    if (!c) return null;
    var ra = c.centerRaDeg, dec = c.centerDecDeg;
    var transitAlt = 90 - Math.abs(lat - dec);
    var cls = dec >= 90 - lat ? 'circumpolar' : (transitAlt <= 0 ? 'never' : (transitAlt >= 20 ? 'visible' : 'low'));
    var best = { alt: -90, time: null };
    var start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 17, 0, 0);
    for (var m = 0; m <= 14 * 60; m += 10) {
      var t = new Date(start.getTime() + m * 60000);
      var a = altitudeDeg(ra, dec, t, lat, lon);
      if (a > best.alt) best = { alt: a, time: t };
    }
    return { abbr: abbr, class: cls, transitAltDeg: Math.round(transitAlt * 10) / 10, bestAltDeg: Math.round(best.alt * 10) / 10, bestTime: best.time, centerRaDeg: ra, centerDecDeg: dec };
  }
  function fmtTime(d) {
    if (!d) return '-';
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function renderInto(container, abbr, opts) {
    var D = window.STARS_ELEMENTS;
    if (!D || !container) return false;
    var c = D.constellations[abbr];
    if (!c) return false;
    opts = opts || {};
    var loc = opts.location || DEFAULT_LOC;
    var date = opts.date || new Date();
    var lg = lang();
    var L = LABELS[lg];
    var old = container.querySelector('.stars-elements');
    if (old) old.remove();
    var root = el('div', 'stars-elements');
    var v = visibleTonight(abbr, date, loc.lat, loc.lon);
    var s1 = el('section', 'stars-el-section');
    s1.appendChild(el('h4', 'stars-el-title', L.vis + ' (' + (loc.name || (loc.lat + ', ' + loc.lon)) + ')'));
    if (v) {
      var verdict = v.class === 'circumpolar' ? L.circumpolar : v.class === 'never' ? L.never : (v.class === 'visible' ? L.visible : L.low);
      s1.appendChild(el('p', 'stars-el-text', verdict));
      s1.appendChild(el('p', 'stars-el-text', L.culmination + ': ' + v.transitAltDeg + ' deg / ' + L.best + ': ' + fmtTime(v.bestTime)));
    }
    root.appendChild(s1);
    var M = window.STARS_MYTH;
    var rec = M && M.records && M.records[abbr];
    if (rec) {
      var s2 = el('section', 'stars-el-section');
      s2.appendChild(el('h4', 'stars-el-title', L.myth));
      s2.appendChild(el('p', 'stars-el-text', rec.text));
      s2.appendChild(el('p', 'stars-el-source', 'Hyginus, ' + rec.chapter + ' - trans. Mary A. Grant, Theoi Classical Texts Library'));
      root.appendChild(s2);
    }
    var p = c.photo;
    var s3 = el('section', 'stars-el-section');
    s3.appendChild(el('h4', 'stars-el-title', L.photo));
    var ap = (APERTURE[p.aperture] && (APERTURE[p.aperture][lg] || APERTURE[p.aperture].en)) || p.aperture;
    s3.appendChild(el('p', 'stars-el-text', L.lens + ': ' + p.focalMm + 'mm / ' + L.exposure + ': ' + ap + ', ISO ' + p.iso + ', ' + p.shutterSec + 's'));
    s3.appendChild(el('p', 'stars-el-text', L.size + ': ' + p.angularDiamDeg + ' deg / ' + L.bright + ': ' + c.brightestMag + ' mag'));
    var note = (NOTES[p.noteJa] && (NOTES[p.noteJa][lg] || NOTES[p.noteJa].en)) || p.noteJa;
    s3.appendChild(el('p', 'stars-el-text', note));
    root.appendChild(s3);
    container.appendChild(root);
    return true;
  }
  window.StarsElements = { renderInto: renderInto, visibleTonight: visibleTonight, DEFAULT_LOC: DEFAULT_LOC, version: '2026-12-24-integrated' };

  /* ---- auto-integration shim ---- */
  var renderedKey = null;
  function syncLang() {
    var sel = document.getElementById('langSel');
    var l = (sel && sel.value) || document.documentElement.lang || 'ja';
    window.STARS_ELEMENTS_LANG = l;
    return l;
  }
  function ensure() {
    var overlay = document.getElementById('detailOverlay');
    var body = document.getElementById('detailBody');
    if (!overlay || !body || overlay.hidden) { renderedKey = null; return; }
    var hero = body.querySelector('.detail-hero');
    var ref = hero && hero.__embedRef;
    if (!ref || ref.kind !== 'const') return;
    var key = ref.id + '|' + syncLang();
    if (key === renderedKey) return;
    if (renderInto(body, ref.id)) renderedKey = key;
  }
  function boot() {
    syncLang();
    var sel = document.getElementById('langSel');
    if (sel) sel.addEventListener('change', function () { syncLang(); renderedKey = null; setTimeout(ensure, 80); });
    var body = document.getElementById('detailBody');
    if (body && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 30); }).observe(body, { childList: true });
    document.addEventListener('click', function () { setTimeout(ensure, 80); }, true);
    setInterval(ensure, 800);
    ensure();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* universe-deeplink receiver (2026-12-24): ?card=<constellation abbr> opens
   that constellation's detail via the wall search + tile. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var n = 0, searched = false, t = setInterval(function () {
    n++;
    try {
      var sb = document.getElementById('searchBox');
      if (sb && !searched) {
        searched = true;
        sb.value = id;
        sb.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (searched) {
        var tiles = document.querySelectorAll('button.tile');
        if (tiles.length) {
          var names = [];
          var cc = (window.CONST_CONTENT || {})[id];
          if (cc) Object.keys(cc).forEach(function (k) {
            if (typeof cc[k] === 'string' && cc[k].length < 40) names.push(cc[k]);
          });
          /* deeplink-verify fix (2026-12-24): CONST_CONTENT carries no name
             fields (only myth/view text), so name matching above almost
             never hit and the old tiles[0] fallback opened the WRONG
             constellation (e.g. ?card=Phe opened Cepheus, whose English
             name contains "phe"). Resolve the names from SKY_DATA — the
             same data the wall renders tile names from — and drop the
             first-tile fallback: opening nothing beats opening the wrong
             record. */
          var sky = (window.SKY_DATA || {}).consts || [];
          for (var si = 0; si < sky.length; si++) {
            if (sky[si].abbr === id) {
              var nm = sky[si].names || {};
              Object.keys(nm).forEach(function (k) {
                if (typeof nm[k] === 'string' && names.indexOf(nm[k]) < 0) names.push(nm[k]);
              });
              break;
            }
          }
          var pick = null;
          for (var i = 0; i < tiles.length && !pick; i++) {
            var tn = tiles[i].querySelector('.tile-name');
            if (tn && names.indexOf(tn.textContent) >= 0) pick = tiles[i];
          }
          if (!pick && tiles.length === 1) pick = tiles[0];
          if (pick) { clearInterval(t); pick.click(); return; }
        }
      }
    } catch (e) {}
    if (n > 30) clearInterval(t);
  }, 400);
})();
