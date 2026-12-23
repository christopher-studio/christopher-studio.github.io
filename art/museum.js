/* ART Museum — a walkable 3D gallery for the ART room (2026-12-23).
   A single corridor of era halls holding all 115 works.
   Placement basis (shown in the entrance panel): the corridor runs
   by era, oldest first; Europe hangs on the left wall, Asia on the
   right wall, and each era's end wall (the partition around the
   doorway to the next era) holds the other regions — Africa, the
   Americas, Oceania, Space. Paintings / prints / photographs hang
   framed at close to real size where dimension data exists (height
   from the recorded dims, width from the image's own aspect, capped
   to the room); works without usable dims use a genre-standard
   size. Sculpture, architecture and craft have no real 3D models,
   so they are shown honestly as photo panels with a pedestal in
   front — never as fabricated solids.
   Movement grammar follows the Photo Museum v11: swipe drag moves
   the visitor (vertical = forward/back along the facing direction,
   horizontal = turn), a virtual stick with the dual pointer+touch
   claim paths, wheel dollies, tap glides to a work and opens this
   page's own detail view (moved inside the museum subtree so it
   also lives inside fullscreen). Fullscreen uses the common
   fs-swipe route: pseudo-fullscreen on Apple touch devices, native
   elsewhere with a measured fallback. */
(function () {
"use strict";

/* ---------------- i18n ---------------- */
var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
var T = {
musTitle: { ja: "世界美術館", en: "Art Museum", ko: "세계 미술관", es: "Museo de Arte", fr: "Musée d'Art", zh: "世界美术馆", zht: "世界美術館", pt: "Museu de Arte", de: "Kunstmuseum", it: "Museo d'Arte" },
basisTitle: { ja: "配置の根拠", en: "How the rooms are arranged", ko: "배치 근거", es: "Cómo se ordenan las salas", fr: "L'ordre des salles", zh: "布局依据", zht: "佈局依據", pt: "Como as salas se organizam", de: "So sind die Säle geordnet", it: "Come sono ordinate le sale" },
basis: { ja: "回廊は時代の古い順に進む。左の壁がヨーロッパ、右の壁がアジア、各時代の突き当たりの壁がその他の地域（アフリカ・アメリカ大陸・オセアニア・宇宙）。壁の絵画は、寸法データがある作品は実寸に近い大きさで掛けてある。", en: "The corridor runs from the oldest era to the newest. Europe hangs on the left wall, Asia on the right, and each era's end wall holds the other regions (Africa, the Americas, Oceania, Space). Paintings with recorded dimensions hang at close to their real size.", ko: "회랑은 오래된 시대부터 새로운 시대로 이어진다. 왼쪽 벽은 유럽, 오른쪽 벽은 아시아, 각 시대의 끝 벽에는 그 밖의 지역(아프리카·아메리카·오세아니아·우주)이 걸려 있다. 크기 데이터가 있는 회화는 실제 크기에 가깝게 걸었다.", es: "El pasillo avanza de la época más antigua a la más reciente. Europa cuelga a la izquierda, Asia a la derecha, y el muro del fondo de cada época reúne las demás regiones (África, América, Oceanía, el espacio). Los cuadros con dimensiones registradas cuelgan casi a tamaño real.", fr: "Le couloir avance de l'époque la plus ancienne à la plus récente. L'Europe est accrochée à gauche, l'Asie à droite, et le mur du fond de chaque époque rassemble les autres régions (Afrique, Amériques, Océanie, espace). Les tableaux dont les dimensions sont connues sont accrochés presque à taille réelle.", zh: "回廊按时代从古至今延伸。左侧墙是欧洲，右侧墙是亚洲，每个时代尽头的墙面汇集其他地区（非洲、美洲、大洋洲、太空）。有尺寸记录的绘画按接近实物的大小悬挂。", zht: "回廊按時代從古至今延伸。左側牆是歐洲，右側牆是亞洲，每個時代盡頭的牆面匯集其他地區（非洲、美洲、大洋洲、太空）。有尺寸記錄的繪畫按接近實物的大小懸掛。", pt: "O corredor avança da época mais antiga à mais recente. A Europa fica na parede esquerda, a Ásia na direita, e a parede do fundo de cada época reúne as outras regiões (África, Américas, Oceania, espaço). As pinturas com dimensões registradas estão penduradas quase em tamanho real.", de: "Der Gang führt von der ältesten zur jüngsten Epoche. Europa hängt an der linken Wand, Asien an der rechten, und die Stirnwand jeder Epoche versammelt die übrigen Regionen (Afrika, Amerika, Ozeanien, Weltraum). Gemälde mit überlieferten Maßen hängen nahezu in Originalgröße.", it: "Il corridoio avanza dall'epoca più antica alla più recente. L'Europa è sulla parete sinistra, l'Asia sulla destra, e la parete di fondo di ogni epoca raccoglie le altre regioni (Africa, Americhe, Oceania, spazio). I dipinti con dimensioni registrate sono appesi quasi a grandezza reale." },
pedestalNote: { ja: "彫刻・建築・工芸は、実物の3Dデータが公開されている作品はそのデータで立体展示し、公開されていない作品は台座と実物写真のパネルで展示している。", en: "Sculptures, architecture and craft works with published 3D data of the real object are shown as 3D models; works without published 3D data are shown as photo panels on pedestals.", ko: "조각·건축·공예는 실물의 3D 데이터가 공개된 작품은 그 데이터로 입체 전시하고, 공개되지 않은 작품은 받침대와 실물 사진 패널로 전시합니다.", es: "Las esculturas, la arquitectura y la artesanía con datos 3D publicados del objeto real se muestran como modelos 3D; las obras sin datos 3D publicados se muestran como paneles fotográficos sobre pedestales.", fr: "Les sculptures, l'architecture et l'artisanat dont les données 3D de l'objet réel sont publiées sont présentés en modèles 3D ; les œuvres sans données 3D publiées sont présentées en panneaux photo sur socles.", zh: "雕塑、建筑与工艺作品中，已公开真实物体3D数据的以3D模型立体展示；未公开3D数据的作品以基座加实物照片面板展示。", zht: "雕塑、建築與工藝作品中，已公開真實物體3D數據的以3D模型立體展示；未公開3D數據的作品以基座加實物照片面板展示。", pt: "Esculturas, arquitetura e artesanato com dados 3D publicados do objeto real são exibidos como modelos 3D; obras sem dados 3D publicados são exibidas como painéis fotográficos sobre pedestais.", de: "Skulpturen, Architektur und Kunsthandwerk mit veröffentlichten 3D-Daten des realen Objekts werden als 3D-Modelle gezeigt; Werke ohne veröffentlichte 3D-Daten werden als Fototafeln auf Sockeln gezeigt.", it: "Sculture, architettura e artigianato con dati 3D pubblicati dell'oggetto reale sono mostrati come modelli 3D; le opere senza dati 3D pubblicati sono mostrate come pannelli fotografici su piedistalli." },
how: { ja: "スワイプ（上下）で前へ・後ろへ、横へ引くと向きが変わる。スティックでも歩ける。作品をタップすると、前に寄って詳細が開く。", en: "Swipe up or down to walk forward or back; drag sideways to turn. The stick also walks. Tap a work to step up to it and open its details.", ko: "위아래로 스와이프하면 앞뒤로 걷고, 옆으로 끌면 방향이 바뀐다. 스틱으로도 걸을 수 있다. 작품을 탭하면 앞으로 다가가 상세가 열린다.", es: "Desliza arriba o abajo para avanzar o retroceder; arrastra de lado para girar. También puedes caminar con el mando. Toca una obra para acercarte y abrir sus detalles.", fr: "Glissez vers le haut ou le bas pour avancer ou reculer ; glissez de côté pour tourner. Le manche permet aussi de marcher. Touchez une œuvre pour vous en approcher et ouvrir ses détails.", zh: "上下滑动向前或向后走，横向拖动转向。也可以用摇杆行走。点按作品即可走近并打开详情。", zht: "上下滑動向前或向後走，橫向拖動轉向。也可以用搖桿行走。點按作品即可走近並打開詳情。", pt: "Deslize para cima ou para baixo para avançar ou recuar; arraste de lado para virar. O manípulo também caminha. Toque numa obra para se aproximar e abrir os detalhes.", de: "Wischen Sie auf oder ab, um vor- oder zurückzugehen; seitliches Ziehen dreht die Blickrichtung. Auch der Stick läuft. Tippen Sie ein Werk an, um heranzutreten und seine Details zu öffnen.", it: "Scorri su o giù per avanzare o indietreggiare; trascina di lato per girarti. Anche la levetta cammina. Tocca un'opera per avvicinarti e aprire i suoi dettagli." },
enter: { ja: "入る", en: "Enter", ko: "들어가기", es: "Entrar", fr: "Entrer", zh: "进入", zht: "進入", pt: "Entrar", de: "Betreten", it: "Entra" },
guide: { ja: "ご案内", en: "Guide", ko: "안내", es: "Guía", fr: "Guide", zh: "导览", zht: "導覽", pt: "Guia", de: "Führung", it: "Guida" },
close: { ja: "閉じる", en: "Close", ko: "닫기", es: "Cerrar", fr: "Fermer", zh: "关闭", zht: "關閉", pt: "Fechar", de: "Schließen", it: "Chiudi" },
full: { ja: "全画面", en: "Fullscreen", ko: "전체 화면", es: "Pantalla completa", fr: "Plein écran", zh: "全屏", zht: "全螢幕", pt: "Tela cheia", de: "Vollbild", it: "Schermo intero" },
fullExit: { ja: "全画面を終了", en: "Exit fullscreen", ko: "전체 화면 종료", es: "Salir de pantalla completa", fr: "Quitter le plein écran", zh: "退出全屏", zht: "退出全螢幕", pt: "Sair da tela cheia", de: "Vollbild beenden", it: "Esci da schermo intero" },
preparing: { ja: "開館準備中…", en: "Preparing the galleries…", ko: "개관 준비 중…", es: "Preparando las salas…", fr: "Préparation des salles…", zh: "正在布展…", zht: "正在佈展…", pt: "A preparar as salas…", de: "Säle werden vorbereitet…", it: "Preparazione delle sale…" },
noWebgl: { ja: "この端末では3D表示（WebGL）が使えないため、美術館に入れません。", en: "This device cannot use 3D (WebGL), so the museum cannot open.", ko: "이 기기에서는 3D(WebGL)를 사용할 수 없어 미술관에 들어갈 수 없습니다.", es: "Este dispositivo no puede usar 3D (WebGL), así que el museo no puede abrir.", fr: "Cet appareil ne peut pas utiliser la 3D (WebGL) : le musée ne peut pas ouvrir.", zh: "此设备无法使用3D（WebGL），美术馆无法开放。", zht: "此裝置無法使用3D（WebGL），美術館無法開放。", pt: "Este dispositivo não pode usar 3D (WebGL), por isso o museu não pode abrir.", de: "Dieses Gerät kann kein 3D (WebGL) nutzen, daher kann das Museum nicht öffnen.", it: "Questo dispositivo non può usare il 3D (WebGL), quindi il museo non può aprire." },
worksWord: { ja: "点", en: "works", ko: "점", es: "obras", fr: "œuvres", zh: "件", zht: "件", pt: "obras", de: "Werke", it: "opere" },
otherRegions: { ja: "その他の地域", en: "Other regions", ko: "기타 지역", es: "Otras regiones", fr: "Autres régions", zh: "其他地区", zht: "其他地區", pt: "Outras regiões", de: "Andere Regionen", it: "Altre regioni" },
exitLine: { ja: "ここが回廊の終わりです。", en: "This is the end of the corridor.", ko: "여기가 회랑의 끝입니다.", es: "Aquí termina el pasillo.", fr: "C'est la fin du couloir.", zh: "这里是回廊的尽头。", zht: "這裡是回廊的盡頭。", pt: "Aqui termina o corredor.", de: "Hier endet der Gang.", it: "Qui finisce il corridoio." },
exitWord: { ja: "出口", en: "EXIT", ko: "출구", es: "SALIDA", fr: "SORTIE", zh: "出口", zht: "出口", pt: "SAÍDA", de: "AUSGANG", it: "USCITA" },
tapDetail: { ja: "タップで詳細", en: "Tap for details", ko: "탭하면 상세", es: "Toca para ver detalles", fr: "Touchez pour les détails", zh: "点按查看详情", zht: "點按查看詳情", pt: "Toque para detalhes", de: "Tippen für Details", it: "Tocca per i dettagli" },
hintShort: { ja: "スワイプで歩く · 作品をタップ", en: "Swipe to walk · tap a work", ko: "스와이프로 걷기 · 작품 탭", es: "Desliza para caminar · toca una obra", fr: "Glissez pour marcher · touchez une œuvre", zh: "滑动行走 · 点按作品", zht: "滑動行走 · 點按作品", pt: "Deslize para caminhar · toque numa obra", de: "Wischen zum Gehen · Werk antippen", it: "Scorri per camminare · tocca un'opera" },
howTitle: { ja: "歩き方", en: "How to walk", ko: "걷는 법", es: "Cómo caminar", fr: "Comment marcher", zh: "如何行走", zht: "如何行走", pt: "Como caminhar", de: "So geht es", it: "Come camminare" },
dirTitle: { ja: "展示室のご案内", en: "Gallery guide", ko: "전시실 안내", es: "Guía de salas", fr: "Plan des salles", zh: "展厅指南", zht: "展廳指南", pt: "Guia de salas", de: "Saalplan", it: "Guida alle sale" },
mapTitle: { ja: "館内マップ", en: "Museum map", ko: "관내 지도", es: "Mapa del museo", fr: "Plan du musée", zh: "馆内地图", zht: "館內地圖", pt: "Mapa do museu", de: "Museumsplan", it: "Mappa del museo" },
mapGo: { ja: "ここへ行く", en: "Go here", ko: "여기로 가기", es: "Ir aquí", fr: "Aller ici", zh: "去这里", zht: "去這裡", pt: "Ir para cá", de: "Hierhin gehen", it: "Vai qui" },
mapToWork: { ja: "この作品の前へ", en: "Go to this work", ko: "이 작품 앞으로", es: "Ir a esta obra", fr: "Aller à cette œuvre", zh: "前往这件作品", zht: "前往這件作品", pt: "Ir para esta obra", de: "Zu diesem Werk", it: "Vai a quest'opera" },
mapHint: { ja: "作品の点や、行きたい場所をタップ", en: "Tap a work's dot, or a spot you want to visit", ko: "작품의 점이나 가고 싶은 장소를 탭", es: "Toca el punto de una obra o un lugar", fr: "Touchez le point d'une œuvre ou un lieu", zh: "点按作品的圆点或想去的位置", zht: "點按作品的圓點或想去的位置", pt: "Toque no ponto de uma obra ou num local", de: "Tippen Sie auf einen Werkpunkt oder einen Ort", it: "Tocca il punto di un'opera o un luogo" },
mapSpot: { ja: "回廊のこの場所", en: "This spot in the corridor", ko: "회랑의 이 장소", es: "Este lugar del pasillo", fr: "Cet endroit du couloir", zh: "回廊的这个位置", zht: "回廊的這個位置", pt: "Este lugar do corredor", de: "Diese Stelle im Gang", it: "Questo punto del corridoio" }
};
var ERAS = [
["ancient", -99999, 499, "BCE – 499", { ja: "古代〜5世紀", en: "Ancient – 5th c.", ko: "고대~5세기", es: "Antigüedad – s. V", fr: "Antiquité – Ve s.", zh: "古代—5世纪", zht: "古代—5世紀", pt: "Antiguidade – séc. V", de: "Antike – 5. Jh.", it: "Antichità – V sec." }],
["medieval", 500, 1399, "500 – 1399", { ja: "中世 6–14世紀", en: "Medieval 6th–14th c.", ko: "중세 6~14세기", es: "Medieval s. VI–XIV", fr: "Médiéval VIe–XIVe s.", zh: "中世纪 6—14世纪", zht: "中世紀 6—14世紀", pt: "Medieval séc. VI–XIV", de: "Mittelalter 6.–14. Jh.", it: "Medioevo VI–XIV sec." }],
["renaissance", 1400, 1599, "1400 – 1599", { ja: "ルネサンス 15–16世紀", en: "Renaissance 15th–16th c.", ko: "르네상스 15~16세기", es: "Renacimiento s. XV–XVI", fr: "Renaissance XVe–XVIe s.", zh: "文艺复兴 15—16世纪", zht: "文藝復興 15—16世紀", pt: "Renascimento séc. XV–XVI", de: "Renaissance 15.–16. Jh.", it: "Rinascimento XV–XVI sec." }],
["earlymodern", 1600, 1799, "1600 – 1799", { ja: "近世 17–18世紀", en: "17th–18th c.", ko: "17~18세기", es: "s. XVII–XVIII", fr: "XVIIe–XVIIIe s.", zh: "17—18世纪", zht: "17—18世紀", pt: "Séc. XVII–XVIII", de: "17.–18. Jh.", it: "XVII–XVIII sec." }],
["c19", 1800, 1899, "1800 – 1899", { ja: "19世紀", en: "19th century", ko: "19세기", es: "Siglo XIX", fr: "XIXe siècle", zh: "19世纪", zht: "19世紀", pt: "Século XIX", de: "19. Jahrhundert", it: "XIX secolo" }],
["c20", 1900, 1969, "1900 – 1969", { ja: "20世紀前半", en: "1900–1969", ko: "1900~1969년", es: "1900–1969", fr: "1900–1969", zh: "1900—1969年", zht: "1900—1969年", pt: "1900–1969", de: "1900–1969", it: "1900–1969" }],
["contemporary", 1970, 2100, "1970 –", { ja: "現代 1970–", en: "Contemporary 1970–", ko: "현대 1970~", es: "Contemporáneo 1970–", fr: "Contemporain 1970–", zh: "当代 1970—", zht: "當代 1970—", pt: "Contemporâneo 1970–", de: "Gegenwart 1970–", it: "Contemporaneo 1970–" }]
];
var REGIONS = {
europe: { ja: "ヨーロッパ", en: "Europe", ko: "유럽", es: "Europa", fr: "Europe", zh: "欧洲", zht: "歐洲", pt: "Europa", de: "Europa", it: "Europa" },
asia: { ja: "アジア", en: "Asia", ko: "아시아", es: "Asia", fr: "Asie", zh: "亚洲", zht: "亞洲", pt: "Ásia", de: "Asien", it: "Asia" },
africa: { ja: "アフリカ", en: "Africa", ko: "아프리카", es: "África", fr: "Afrique", zh: "非洲", zht: "非洲", pt: "África", de: "Afrika", it: "Africa" },
americas: { ja: "アメリカ大陸", en: "Americas", ko: "아메리카", es: "América", fr: "Amériques", zh: "美洲", zht: "美洲", pt: "Américas", de: "Amerika", it: "Americhe" },
oceania: { ja: "オセアニア", en: "Oceania", ko: "오세아니아", es: "Oceanía", fr: "Océanie", zh: "大洋洲", zht: "大洋洲", pt: "Oceania", de: "Ozeanien", it: "Oceania" },
space: { ja: "宇宙", en: "Space", ko: "우주", es: "Espacio", fr: "Espace", zh: "太空", zht: "太空", pt: "Espaço", de: "Weltraum", it: "Spazio" }
};
function curLang() {
  var l = null;
  try { l = window.ART_getLang ? window.ART_getLang() : localStorage.getItem("art-lang"); } catch (e) {}
  if (!l || LANGS.indexOf(l) < 0) l = "ja";
  return l;
}
function tt(dict) { var l = curLang(); return (dict && (dict[l] || dict.en || dict.ja)) || ""; }
function wt(w, field) { var d = w[field]; if (!d) return ""; var l = curLang(); return d[l] || d.en || d.ja || ""; }
function eraOf(y) { for (var i = 0; i < ERAS.length; i++) { if (y >= ERAS[i][1] && y <= ERAS[i][2]) return ERAS[i][0]; } return "ancient"; }
function eraDef(id) { for (var i = 0; i < ERAS.length; i++) if (ERAS[i][0] === id) return ERAS[i]; return ERAS[0]; }
function yearLabel(y) {
  var l = curLang();
  if (y < 0) return (l === "ja" ? "紀元前" + Math.abs(y) + "年頃" : "c. " + Math.abs(y) + " BCE");
  return (l === "ja" ? y + "年頃" : "c. " + y);
}

/* ---------------- layout ----------------
   Corridor: width 8 m (x in [-4,4]), height 4.4 m, runs toward -Z.
   Lobby z in [0, 7.5]; era segments stack from z=0 toward -Z. */
var CORR = 8, WALLH = 4.4, EYE = 1.6, LOBBY = 7.5;
var WALLCATS = { painting: 1, print: 1, photography: 1 };
function dispSize(w) {
  var aspect = (w.imgSize && w.imgSize[0] && w.imgSize[1]) ? w.imgSize[0] / w.imgSize[1] : 1;
  if (WALLCATS[w.cat]) {
    var h = null;
    if (w.dims) { var m = String(w.dims).match(/([\d.]+)\s*×\s*([\d.]+)/); if (m) h = parseFloat(m[1]) / 100; }
    var src = "real";
    if (h === null || h < 0.18) { h = { painting: 1.15, print: 0.95, photography: 1.0 }[w.cat] || 1.1; src = "standard"; }
    var wd = h * aspect;
    if (h > 3.1) { wd *= 3.1 / h; h = 3.1; }
    if (wd > 4.4) { h *= 4.4 / wd; wd = 4.4; }
    if (wd < 0.3) { h *= 0.3 / wd; wd = 0.3; }
    if (h < 0.3) { h = 0.3; wd = h * aspect; if (wd > 4.4) { wd = 4.4; h = wd / aspect; } }
    return { w: wd, h: h, kind: "wall", src: src };
  }
  var pw = { sculpture: 1.0, architecture: 1.45, craft: 0.9 }[w.cat] || 1.0;
  var ph = pw / aspect; if (ph > 1.6) ph = 1.6;
  return { w: pw, h: ph, kind: "pedestal", src: "panel" };
}

var DATA = (window.ART_DATA && window.ART_DATA.works) || [];
var segments = [];    /* {era, z0, z1, count} */
var placements = [];  /* {w, era, side, kind, src, dw, dh, x, y, z, rotY, plate:{x,y,z,rotY}, ped:{x,z}|null, view:{x,z,yaw}} */
var pedColliders = []; /* {x, z} */
(function buildLayout() {
  var zCursor = 0;
  ERAS.forEach(function (e) {
    var era = e[0];
    var items = DATA.filter(function (w) { return eraOf(w.year) === era; })
      .slice().sort(function (a, b) { return a.year - b.year; });
    var L = items.filter(function (w) { return w.region === "europe"; });
    var R = items.filter(function (w) { return w.region === "asia"; });
    var E = items.filter(function (w) { return w.region !== "europe" && w.region !== "asia"; });
    var z0 = zCursor;
    function runSide(list, S) { /* S: -1 left wall (x=-4), +1 right wall */
      var cur = z0 - 1.1, made = [], farEdge = null;
      list.forEach(function (w) {
        var s = dispSize(w);
        var slotW = s.kind === "wall" ? s.w + 0.55 : Math.max(s.w, 0.9) + 0.5;
        var wz = cur - s.w / 2;
        var x = S * 3.92, rotY = S < 0 ? Math.PI / 2 : -Math.PI / 2;
        var y = s.kind === "wall"
          ? Math.min(Math.max(1.72, s.h / 2 + 0.28), WALLH - 0.08 - s.h / 2)
          : 1.14 + s.h / 2;
        var p = { w: w, era: era, side: S < 0 ? "L" : "R", kind: s.kind, src: s.src,
          dw: s.w, dh: s.h, x: x, y: y, z: wz, rotY: rotY,
          plate: { x: S * 3.945, y: 1.5, z: cur - s.w - 0.30, rotY: rotY }, ped: null,
          view: null };
        if (s.kind === "pedestal") {
          p.ped = { x: S * (CORR / 2 - 0.62), z: wz };
          pedColliders.push(p.ped);
        }
        var dist = Math.max(1.5, Math.min(4.4, s.w * 0.8 + 1.1));
        p.view = { x: S < 0 ? -(3.92 - dist) : (3.92 - dist), z: wz, yaw: S < 0 ? Math.PI / 2 : -Math.PI / 2 };
        made.push(p);
        farEdge = cur - s.w; /* deepest panel edge of this run */
        cur -= slotW + 0.65;
      });
      return { made: made, endZ: cur + 0.65, farEdge: farEdge };
    }
    var runL = runSide(L, -1), runR = runSide(R, 1);
    var contentEnd = Math.min(runL.endZ, runR.endZ);
    var segLen = Math.max(12, (z0 - contentEnd) + 1.1);
    var z1 = z0 - segLen;
    /* --- end wall of this era: other regions ---
       The end wall is packed, not slotted. Shelf 1 (panel bottoms
       at 1.16, tops at most 3.02) sits in a left and a right
       segment beside the doorway; shelf 2 (bottoms at 3.10, tops
       at most 4.31) runs the full width above the door.
       Pedestal-kind works are placed first, widest reservation
       first: the panel hangs in shelf 1 and the pedestal (or 3D
       model) stands on the floor in front of it, so each floor
       work reserves an interval as wide as the wider of its panel
       frame and its model footprint. Reservations never overlap,
       which keeps panels, nameplates, pedestals and models
       mutually clear (the old fixed slots overlapped neighbours:
       wide panels shared x ranges, and the side-wall slots landed
       on top of the side runs). A floor work that fits neither
       segment takes a side-wall slot at the deep end of a side
       wall, and the segment is lengthened so that slot clears
       the side run's last panel. Wall-kind works fill the shelf-1
       space that remains, in year order, then shelf 2; a piece
       too tall for shelf 2 is scaled just enough to fit under
       the ceiling — the only shrink, since no spacing can solve
       the wall's height. */
    var endMade = [];
    (function placeEnd() {
      var WALLX = 3.96, DOORX = 1.44, GAP = 0.14;
      var segL = { x0: -WALLX, x1: -DOORX, cur: -WALLX };
      var segR = { x0: DOORX, x1: WALLX, cur: DOORX };
      var shelf2 = { x0: -WALLX, x1: WALLX, cur: -WALLX };
      var floors = [], walls = [];
      E.forEach(function (w) {
        var s = dispSize(w);
        (s.kind === "pedestal" ? floors : walls).push({ w: w, s: s });
      });
      function modelAcross(w) {
        var spec = (window.ART_MODELS || {})[w.key];
        if (!spec || spec.mode === "pedestal") return 0;
        var yr = (spec.yaw || 0) * Math.PI / 180;
        return spec.w * Math.abs(Math.cos(yr)) + spec.d * Math.abs(Math.sin(yr));
      }
      function reserveOf(it) {
        var spec = (window.ART_MODELS || {})[it.w.key];
        var across = modelAcross(it.w);
        if (spec && spec.mode === "plinth") across += 0.36; /* the plinth is wider than the model */
        return Math.max(it.s.w + 0.13, across);
      }
      /* Nameplates on the end wall: below the panel by default.
         A plate that would sit in the doorway opening shifts
         beside the door; if that spot is taken by another plate,
         the plate pins onto the frame's lower rail instead.
         Every chosen plate rect is registered so plates on the
         same wall can never overlap each other. */
      var endPlates = [];
      function plateRectAt(x, y) { return { u0: x - 0.23, u1: x + 0.23, v0: y - 0.0725, v1: y + 0.0725 }; }
      function plateHitsDoor(r) { return r.u0 < 1.345 && r.u1 > -1.345 && r.v0 < 3.03; }
      function plateClash(r) {
        return endPlates.some(function (q) {
          return r.u0 < q.u1 + 0.02 && r.u1 > q.u0 - 0.02 && r.v0 < q.v1 + 0.02 && r.v1 > q.v0 - 0.02;
        });
      }
      function choosePlate(cx, bottom) {
        var yB = bottom - 0.19;
        var cands = [{ x: cx, y: yB }];
        if (cx <= 0) { cands.push({ x: -1.62, y: yB }); cands.push({ x: 1.62, y: yB }); }
        else { cands.push({ x: 1.62, y: yB }); cands.push({ x: -1.62, y: yB }); }
        cands.push({ x: cx, y: bottom + 0.10, inFrame: true });
        for (var i = 0; i < cands.length; i++) {
          var c = cands[i], r = plateRectAt(c.x, c.y);
          if (Math.abs(c.x) + 0.23 > 3.96) continue;
          if (!c.inFrame && plateHitsDoor(r)) continue;
          if (plateClash(r)) continue;
          endPlates.push(r);
          return { x: c.x, y: c.y, rect: r };
        }
        var last = cands[cands.length - 1], lr = plateRectAt(last.x, last.y);
        endPlates.push(lr);
        return { x: last.x, y: last.y, rect: lr };
      }
      /* 1) assign floor works to segments, widest reservation
         first; each takes the segment it fits with the least
         room to spare. Assignments first, placements after —
         the overflow step below may still move z1. */
      floors.sort(function (a, b) { return reserveOf(b) - reserveOf(a) || a.w.year - b.w.year; });
      var frontList = [], overflow = [];
      floors.forEach(function (it) {
        var res = reserveOf(it), seg = null;
        [segL, segR].forEach(function (sg) {
          var need = res + (sg.cur > sg.x0 ? GAP : 0);
          if (sg.cur + need > sg.x1) return;
          if (!seg || (sg.x1 - sg.cur - need) < (seg.x1 - seg.cur - (res + (seg.cur > seg.x0 ? GAP : 0)))) seg = sg;
        });
        if (!seg) { overflow.push(it); return; }
        if (seg.cur > seg.x0) seg.cur += GAP;
        var cx = seg.cur + res / 2;
        seg.cur += res;
        frontList.push({ it: it, cx: cx });
      });
      /* 2) overflow floor works take side-wall slots at the deep
         end of a side wall; lengthen the segment so each slot's
         panel clears the side run's deepest panel by 0.15 */
      var slotSides = [-1, 1];
      var slotList = overflow.map(function (it, oi) {
        var S = slotSides[Math.min(oi, slotSides.length - 1)];
        var run = S < 0 ? runL : runR;
        if (run.farEdge !== null && run.farEdge !== undefined) {
          /* the slot panel's near edge must clear the run's
             deepest nameplate (plates reach 0.53 past the last
             panel) by 0.15; the slot also keeps 2.6 from the end
             wall so its pedestal clears the end wall's models */
          var zNeed = run.farEdge - 0.53 - 0.15 - 2.6 - it.s.w / 2;
          if (zNeed < z1) z1 = zNeed;
        }
        return { it: it, S: S };
      });
      /* 3) create the placements with the final z1 */
      frontList.forEach(function (rec) {
        var it = rec.it, s = it.s, cx = rec.cx;
        var p = { w: it.w, era: era, side: "E", kind: "pedestal", src: s.src, dw: s.w, dh: s.h,
          x: cx, y: 1.16 + s.h / 2, z: z1 + 0.09, rotY: 0,
          plate: { x: cx, y: 1.16 - 0.22, z: z1 + 0.1, rotY: 0 },
          ped: { x: cx, z: z1 + 0.62 },
          view: { x: cx, z: z1 + 2.6, yaw: 0 } };
        pedColliders.push(p.ped);
        endMade.push(p);
      });
      slotList.forEach(function (rec) {
        var it = rec.it, s = it.s, S = rec.S;
        var p = { w: it.w, era: era, side: "E", kind: "pedestal", src: s.src, dw: s.w, dh: s.h,
          x: S * 3.92, y: 1.14 + s.h / 2, z: z1 + 2.6, rotY: S < 0 ? Math.PI / 2 : -Math.PI / 2,
          plate: { x: S * 3.945, y: 1.5, z: z1 + 2.6 - s.w / 2 - 0.3, rotY: S < 0 ? Math.PI / 2 : -Math.PI / 2 },
          ped: { x: S * 3.35, z: z1 + 2.6 },
          view: { x: S < 0 ? -(3.92 - 2.3) : (3.92 - 2.3), z: z1 + 2.6, yaw: S < 0 ? Math.PI / 2 : -Math.PI / 2 } };
        pedColliders.push(p.ped);
        endMade.push(p);
      });
      /* wall works: shelf 1 segments in year order, then shelf 2 */
      function placeWall(it, seg, bottom, hMax) {
        var s = it.s, wUse = s.w, hUse = s.h;
        if (hUse > hMax) { var f = hMax / hUse; wUse *= f; hUse *= f; }
        if (seg.cur > seg.x0) seg.cur += GAP;
        var cx = seg.cur + 0.065 + wUse / 2; /* 0.065: the frame's half-margin */
        seg.cur += wUse + 0.13;
        var pl = choosePlate(cx, bottom);
        var pp = { w: it.w, era: era, side: "E", kind: "wall", src: s.src, dw: wUse, dh: hUse,
          x: cx, y: bottom + hUse / 2, z: z1 + 0.09, rotY: 0,
          plate: { x: pl.x, y: pl.y, z: z1 + 0.1, rotY: 0 }, ped: null,
          view: { x: cx, z: z1 + Math.max(1.8, Math.min(4.4, wUse * 0.8 + 1.2)), yaw: 0 } };
        pp.plateRect = pl.rect;
        endMade.push(pp);
        return pp;
      }
      var shelf2Items = [];
      walls.forEach(function (it) {
        var s = it.s, fw = s.w + 0.13, done = false;
        [segL, segR].forEach(function (sg) {
          if (done) return;
          var need = fw + (sg.cur > sg.x0 ? GAP : 0);
          if (s.h <= 1.86 && sg.cur + need <= sg.x1) { placeWall(it, sg, 1.16, 1.86); done = true; }
        });
        if (!done) shelf2Items.push(it);
      });
      shelf2Items.forEach(function (it) { placeWall(it, shelf2, 3.10, 1.21); });
      /* a lone shelf-2 piece hangs centred over the door */
      var s2 = endMade.filter(function (p) { return p.kind === "wall" && p.y > 3.0; });
      if (s2.length === 1) {
        var only = s2[0];
        only.x = 0;
        var oi = endPlates.indexOf(only.plateRect);
        if (oi >= 0) endPlates.splice(oi, 1);
        var repl = choosePlate(0, 3.10);
        only.plate.x = repl.x; only.plate.y = repl.y; only.plateRect = repl.rect;
        only.view.x = 0;
      }
    })();
    runL.made.concat(runR.made).concat(endMade).forEach(function (p) { placements.push(p); });
    segments.push({ era: era, z0: z0, z1: z1, count: items.length });
    zCursor = z1;
  });
})();
var CORR_END = segments.length ? segments[segments.length - 1].z1 : -40;

/* ---------------- DOM ---------------- */
function el(tag, cls, text) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
var css = [
".am-wrap{position:fixed;inset:0;z-index:900;background:#14100d;color:#f3efe3;display:flex;flex-direction:column;font-family:-apple-system,BlinkMacSystemFont,'Hiragino Sans','Noto Sans JP',sans-serif}",
".am-wrap[hidden]{display:none}",
".am-wrap{box-sizing:border-box;height:100svh;height:100dvh;touch-action:none;overscroll-behavior:none}",
".am-wrap:fullscreen{padding-top:calc(64px + env(safe-area-inset-top,0px))}",
".am-wrap:-webkit-full-screen{padding-top:calc(64px + env(safe-area-inset-top,0px))}",
".am-wrap.am-fs-fake{position:fixed;inset:0;z-index:9900;width:100dvw;height:100dvh;padding-top:calc(64px + env(safe-area-inset-top,0px));background:#14100d}",
"html.am-fs-lock,html.am-fs-lock body{overflow:hidden!important}",
".am-top{display:flex;align-items:center;gap:10px;padding:10px 12px 8px;flex:0 0 auto}",
".am-brand{font-family:Georgia,'Hiragino Mincho ProN',serif;font-weight:700;letter-spacing:.14em;font-size:15px;white-space:nowrap}",
".am-brand small{display:block;font-family:inherit;font-size:10px;letter-spacing:.3em;color:#b9ae97;font-weight:700}",
".am-era{flex:1;text-align:center;min-width:0}",
".am-era b{display:block;font-family:Georgia,'Hiragino Mincho ProN',serif;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
".am-era span{font-size:11px;color:#b9ae97;letter-spacing:.08em}",
".am-btn{appearance:none;background:rgba(24,20,16,.88);color:#f3efe3;border:1px solid #c19a3d;border-radius:999px;min-width:42px;height:42px;padding:0 14px;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;touch-action:none;flex:0 0 auto}",
".am-btn svg{width:21px;height:21px;display:block}",
".am-view{position:relative;flex:1;min-height:0;overflow:hidden}",
".am-view canvas{position:absolute;inset:0;width:100%;height:100%;display:block}",
".am-hint{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:55;background:rgba(18,14,10,.82);color:#f3efe3;border:1px solid rgba(193,154,61,.5);border-radius:999px;padding:7px 16px;font-size:12.5px;letter-spacing:.04em;pointer-events:none;transition:opacity .6s;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}",
".am-hint.gone{opacity:0}",
"@media (pointer: coarse){.am-hint{bottom:auto;top:calc(14px + env(safe-area-inset-top,0px))}}",
".am-focusbar{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:56;background:rgba(244,237,220,.96);color:#1d1a16;border:1px solid #c19a3d;border-radius:12px;padding:10px 16px;max-width:min(88vw,520px);cursor:pointer;text-align:center;box-shadow:0 10px 28px rgba(0,0,0,.5)}",
".am-focusbar[hidden]{display:none}",
".am-focusbar b{display:block;font-family:Georgia,'Hiragino Mincho ProN',serif;font-size:15px;line-height:1.35}",
".am-focusbar span{font-size:11.5px;color:#4c463c;letter-spacing:.06em}",
".am-joy{position:absolute;z-index:60;left:20px;bottom:calc(92px + env(safe-area-inset-bottom,0px));width:116px;height:116px;border-radius:50%;border:1.5px solid rgba(243,239,227,.4);background:rgba(16,12,9,.34);display:none;touch-action:none}",
".am-joy.on{display:block}",
".am-joy::after{content:'';position:absolute;inset:-46px;border-radius:50%}",
".am-knob{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:rgba(243,239,227,.85);box-shadow:0 2px 10px rgba(0,0,0,.45)}",
".am-panel{position:absolute;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(10,8,6,.55)}",
".am-panel[hidden]{display:none}",
".am-card{background:#f4eddc;color:#1d1a16;border:1px solid #c19a3d;border-radius:10px;max-width:600px;width:100%;max-height:88%;overflow-y:auto;padding:22px 22px 18px;box-shadow:0 24px 60px rgba(0,0,0,.6)}",
".am-card h2{font-family:Georgia,'Hiragino Mincho ProN',serif;margin:0 0 2px;font-size:24px;letter-spacing:.05em}",
".am-card h3{font-family:Georgia,'Hiragino Mincho ProN',serif;margin:18px 0 6px;font-size:15px;color:#a37f27;letter-spacing:.06em}",
".am-card p{margin:0;font-size:14px;line-height:1.8}",
".am-dirs{display:flex;flex-direction:column;gap:7px;margin-top:6px}",
".am-dir{display:flex;justify-content:space-between;align-items:baseline;gap:10px;background:#ece2cb;border:1px solid #d8cba6;border-radius:8px;padding:9px 14px;cursor:pointer;font-size:14px;color:#1d1a16;text-align:left;width:100%}",
".am-dir b{font-family:Georgia,'Hiragino Mincho ProN',serif}",
".am-dir span{font-size:12px;color:#4c463c;white-space:nowrap}",
".am-enter{margin-top:20px;width:100%;background:#1d1a16;color:#f3efe3;border:1px solid #c19a3d;border-radius:999px;padding:13px;font-size:15px;font-weight:700;cursor:pointer;letter-spacing:.08em}",
".am-veil{position:absolute;inset:0;z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#14100d;color:#f3efe3;text-align:center;padding:24px}",
".am-veil[hidden]{display:none}",
".am-veil .am-msg{font-size:14.5px;line-height:1.8;max-width:52ch;letter-spacing:.04em}",
".am-spin{width:34px;height:34px;border-radius:50%;border:3px solid rgba(243,239,227,.25);border-top-color:#f3efe3;animation:amspin 1s linear infinite}",
"@keyframes amspin{to{transform:rotate(360deg)}}",
"@media (prefers-reduced-motion: reduce){.am-spin{animation:none}}",
".am-minimap{position:absolute;left:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:57;width:108px;height:168px;background:rgba(16,12,9,.74);border:1px solid rgba(193,154,61,.65);border-radius:10px;overflow:hidden;cursor:pointer}",
".am-minimap svg{display:block;width:100%;height:100%}",
".am-mapmodal{position:absolute;inset:0;z-index:65;background:rgba(12,9,7,.94);display:flex;flex-direction:column}",
".am-mapmodal[hidden]{display:none}",
".am-maphead{display:flex;align-items:center;gap:10px;padding:12px 12px 6px}",
".am-maphead b{flex:1;font-family:Georgia,'Hiragino Mincho ProN',serif;font-size:16px;letter-spacing:.08em;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
".am-maphint{padding:0 14px 6px;font-size:12px;color:#b9ae97;letter-spacing:.04em}",
".am-mapbody{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;text-align:center;padding:6px 0 14px;-webkit-overflow-scrolling:touch}",
".am-mapbody svg{width:min(58vw,240px);height:auto}",
".am-mapfoot{display:flex;align-items:center;gap:10px;padding:10px 12px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(193,154,61,.35)}",
".am-mapinfo{flex:1;font-size:13.5px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
"@media (pointer: coarse){.am-hint{top:calc(190px + env(safe-area-inset-top,0px))}}"
].join("\n");
var styleEl = document.createElement("style");
styleEl.id = "am-css";
styleEl.textContent = css;
document.head.appendChild(styleEl);

var SVG_FS_IN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V5a1 1 0 0 1 1-1h4"/><path d="M20 9V5a1 1 0 0 0-1-1h-4"/><path d="M4 15v4a1 1 0 0 0 1 1h4"/><path d="M20 15v4a1 1 0 0 1-1 1h-4"/></svg>';
var SVG_FS_OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v4a1 1 0 0 1-1 1H4"/><path d="M15 4v4a1 1 0 0 0 1 1h4"/><path d="M9 20v-4a1 1 0 0 0-1-1H4"/><path d="M15 20v-4a1 1 0 0 1 1-1h4"/></svg>';

var overlay = el("section", "am-wrap");
overlay.id = "artMuseum";
overlay.hidden = true;
overlay.setAttribute("role", "dialog");
overlay.setAttribute("aria-modal", "true");
var topBar = el("div", "am-top");
var brand = el("div", "am-brand");
var brandName = el("span", null, "ART");
var brandSub = el("small");
brand.appendChild(brandName); brand.appendChild(brandSub);
var eraBox = el("div", "am-era");
var eraName = el("b");
var eraCount = el("span");
eraBox.appendChild(eraName); eraBox.appendChild(eraCount);
var guideBtn = el("button", "am-btn"); guideBtn.type = "button";
var fsBtn = el("button", "am-btn"); fsBtn.type = "button"; fsBtn.innerHTML = SVG_FS_IN;
var closeBtn = el("button", "am-btn", "✕"); closeBtn.type = "button";
topBar.appendChild(brand); topBar.appendChild(eraBox); topBar.appendChild(guideBtn); topBar.appendChild(fsBtn); topBar.appendChild(closeBtn);
var view = el("div", "am-view");
var glHost = el("div");
glHost.style.cssText = "position:absolute;inset:0;";
view.appendChild(glHost);
var hint = el("div", "am-hint");
view.appendChild(hint);
var focusBar = el("div", "am-focusbar");
focusBar.hidden = true;
var focusTitle = el("b");
var focusSub = el("span");
focusBar.appendChild(focusTitle); focusBar.appendChild(focusSub);
view.appendChild(focusBar);
var joy = el("div", "am-joy");
var knob = el("div", "am-knob");
joy.appendChild(knob);
view.appendChild(joy);
var panel = el("div", "am-panel");
var card = el("div", "am-card");
var cardTitle = el("h2");
var basisH = el("h3");
var basisP = el("p");
var pedP = el("p");
var howH = el("h3");
var howP = el("p");
var dirH = el("h3");
var dirs = el("div", "am-dirs");
var enterBtn = el("button", "am-enter");
enterBtn.type = "button";
card.appendChild(cardTitle); card.appendChild(basisH); card.appendChild(basisP); card.appendChild(pedP);
card.appendChild(howH); card.appendChild(howP); card.appendChild(dirH); card.appendChild(dirs); card.appendChild(enterBtn);
panel.appendChild(card);
panel.hidden = true;
view.appendChild(panel);
var veil = el("div", "am-veil");
var spin = el("div", "am-spin");
var veilMsg = el("div", "am-msg");
veil.appendChild(spin); veil.appendChild(veilMsg);
veil.hidden = true;
view.appendChild(veil);
var errVeil = el("div", "am-veil");
var errMsg = el("div", "am-msg");
var errBtn = el("button", "am-btn");
errBtn.type = "button";
errVeil.appendChild(errMsg); errVeil.appendChild(errBtn);
errVeil.hidden = true;
view.appendChild(errVeil);
var miniMap = el("div", "am-minimap");
miniMap.setAttribute("role", "button");
view.appendChild(miniMap);
var mapModal = el("div", "am-mapmodal");
mapModal.hidden = true;
var mapHead = el("div", "am-maphead");
var mapTitleEl = el("b");
var mapCloseBtn = el("button", "am-btn", "✕");
mapCloseBtn.type = "button";
mapHead.appendChild(mapTitleEl); mapHead.appendChild(mapCloseBtn);
var mapHintEl = el("div", "am-maphint");
var mapBody = el("div", "am-mapbody");
var mapFoot = el("div", "am-mapfoot");
var mapInfo = el("span", "am-mapinfo");
var mapGoBtn = el("button", "am-btn");
mapGoBtn.type = "button";
mapGoBtn.disabled = true;
mapFoot.appendChild(mapInfo); mapFoot.appendChild(mapGoBtn);
mapModal.appendChild(mapHead); mapModal.appendChild(mapHintEl); mapModal.appendChild(mapBody); mapModal.appendChild(mapFoot);
view.appendChild(mapModal);
overlay.appendChild(topBar);
overlay.appendChild(view);
document.body.appendChild(overlay);

/* ---------------- state ---------------- */
var M = {
  open: false, built: false, building: false, failed: "",
  x: 0, z: LOBBY - 1.5, yaw: 0, vx: 0, vz: 0,
  focus: null, glide: null, keys: {},
  joyOn: false, joyX: 0, joyY: 0, fs: false,
  lang: curLang(), texTick: 0, frames: 0, fps: 0, fpsT: 0, hinted: false,
  orb: null, seen: {}, glideLock: false, pathGlide: null, lift: 0,
  lastTap: { t: 0, x: 0, y: 0 }, mapOpen: false, mapSel: null, mapsBuilt: false
};
window.__ART_MUSEUM__ = {
  version: "1.1", open: false, placements: placements.map(function (p) {
    return { key: p.w.key, era: p.era, side: p.side, kind: p.kind, src: p.src,
      dw: +p.dw.toFixed(2), dh: +p.dh.toFixed(2), x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2),
      ped: p.ped ? { x: +p.ped.x.toFixed(2), z: +p.ped.z.toFixed(2) } : null,
      plate: { x: +p.plate.x.toFixed(2), y: +p.plate.y.toFixed(2), z: +p.plate.z.toFixed(2) },
      view: { x: +p.view.x.toFixed(2), z: +p.view.z.toFixed(2), yaw: +p.view.yaw.toFixed(2) } };
  }),
  state: function () {
    return { mode: M.orb ? "orbit" : (M.glide ? "glide" : "walk"),
      focusKey: M.focus ? M.focus.w.key : null,
      seen: Object.keys(M.seen).length,
      mapOpen: !!M.mapOpen, detailOpen: detailIsOpen(),
      cam: camera ? { x: +camera.position.x.toFixed(2), y: +camera.position.y.toFixed(2), z: +camera.position.z.toFixed(2) } : null,
      pos: { x: +M.x.toFixed(2), z: +M.z.toFixed(2), yaw: +M.yaw.toFixed(3) } };
  },
  segments: segments.map(function (s) { return { era: s.era, z0: +s.z0.toFixed(1), z1: +s.z1.toFixed(1), count: s.count }; }),
  focusKey: null, fps: 0, cam: null,
  modelStats: function () {
    var t = 0, l = 0, f = 0;
    placements.forEach(function (p) {
      if (p.model) { t++; if (p.modelState === "loaded") l++; if (p.modelState === "failed") f++; }
    });
    return { total: t, loaded: l, failed: f };
  },
  visit: function (key) { return visitWork(key); },
  openMuseum: function () { openMuseum(); },
  closeMuseum: function () { closeMuseum(); }
};

/* ---------------- text / HUD ---------------- */
var signRedraws = [];  /* {tex, canvas, draw()} */
function applyTexts() {
  brandSub.textContent = tt(T.musTitle);
  guideBtn.textContent = tt(T.guide);
  closeBtn.setAttribute("aria-label", tt(T.close));
  fsBtn.setAttribute("aria-label", tt(M.fs ? T.fullExit : T.full));
  hint.textContent = tt(T.hintShort);
  cardTitle.textContent = tt(T.musTitle);
  basisH.textContent = tt(T.basisTitle);
  basisP.textContent = tt(T.basis);
  pedP.textContent = tt(T.pedestalNote);
  pedP.style.marginTop = "8px";
  howH.textContent = tt(T.howTitle);
  howP.textContent = tt(T.how);
  dirH.textContent = tt(T.dirTitle);
  enterBtn.textContent = tt(T.enter);
  veilMsg.textContent = tt(T.preparing);
  errBtn.textContent = tt(T.close);
  mapTitleEl.textContent = tt(T.mapTitle);
  mapHintEl.textContent = tt(T.mapHint);
  mapGoBtn.textContent = M.mapSel && M.mapSel.kind === "work" ? tt(T.mapToWork) : tt(T.mapGo);
  miniMap.setAttribute("aria-label", tt(T.mapTitle));
  mapCloseBtn.setAttribute("aria-label", tt(T.close));
  if (M.mapsBuilt) buildFullMap();
  buildDirs();
  refreshHud();
  signRedraws.forEach(function (s) { s.draw(); s.tex.needsUpdate = true; });
  plates.forEach(function (pl) { drawPlate(pl); pl.tex.needsUpdate = true; });
  if (M.focus) showFocusBar(M.focus);
}
function buildDirs() {
  dirs.innerHTML = "";
  segments.forEach(function (s) {
    var b = el("button", "am-dir");
    b.type = "button";
    var nm = el("b", null, tt(eraDef(s.era)[4]));
    var meta = el("span", null, eraDef(s.era)[3] + " · " + s.count + " " + tt(T.worksWord));
    b.appendChild(nm); b.appendChild(meta);
    b.addEventListener("click", function () {
      panel.hidden = true;
      M.glide = null;
      M.pathGlide = null; M.glideLock = false; M.lift = 0;
      M.x = 0; M.z = s.z0 - 2.2; M.yaw = 0; M.vx = 0; M.vz = 0;
      clearFocus();
    });
    dirs.appendChild(b);
  });
}
function segAt(z) {
  for (var i = 0; i < segments.length; i++) if (z <= segments[i].z0 + 0.001 && z >= segments[i].z1 - 0.001) return segments[i];
  if (z > 0) return segments[0];
  return segments[segments.length - 1];
}
function refreshHud() {
  var s = segAt(M.z);
  if (!s) return;
  eraName.textContent = tt(eraDef(s.era)[4]);
  eraCount.textContent = s.count + " " + tt(T.worksWord);
}
function showFocusBar(p) {
  focusTitle.textContent = wt(p.w, "title");
  focusSub.textContent = wt(p.w, "artist") + " · " + yearLabel(p.w.year) + " — " + tt(T.tapDetail);
  focusBar.hidden = false;
}
function clearFocus() {
  M.focus = null;
  window.__ART_MUSEUM__.focusKey = null;
  focusBar.hidden = true;
}
focusBar.addEventListener("click", function () {
  if (M.focus) openDetailFor(M.focus);
});

/* ---------------- three.js scene ---------------- */
var THREE = null, renderer = null, scene = null, camera = null, rayc = null;
var plates = [];
var artMeshes = [];
var texLoader = null;
function loadThree(cb) {
  if (window.THREE) { THREE = window.THREE; loadModelAssets(cb); return; }
  var s = document.createElement("script");
  s.src = "three.min.js";
  s.onload = function () { THREE = window.THREE; loadModelAssets(cb); };
  s.onerror = function () { cb(new Error("three load failed")); };
  document.head.appendChild(s);
}
/* GLTFLoader + the model table are optional: if either fails to load,
   the museum simply keeps every work as a photo panel. */
function loadModelAssets(cb) {
  var s1 = document.createElement("script");
  s1.src = "GLTFLoader.js";
  s1.onload = function () {
    var s2 = document.createElement("script");
    s2.src = "models3d.js";
    s2.onload = function () { cb(); };
    s2.onerror = function () { cb(); };
    document.head.appendChild(s2);
  };
  s1.onerror = function () { cb(); };
  document.head.appendChild(s1);
}
function makeCanvasTex(w, h, draw) {
  var cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  var rec = { canvas: cv, ctx: cv.getContext("2d"), tex: null, draw: function () { draw(cv.getContext("2d"), w, h); } };
  rec.draw();
  rec.tex = new THREE.CanvasTexture(cv);
  rec.tex.encoding = THREE.sRGBEncoding;
  rec.tex.anisotropy = 4;
  signRedraws.push(rec);
  return rec;
}
function drawPlate(pl) {
  var ctx = pl.ctx, W = 512, H = 160;
  ctx.fillStyle = "#f4eddc"; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#c19a3d"; ctx.lineWidth = 4; ctx.strokeRect(5, 5, W - 10, H - 10);
  ctx.fillStyle = "#1d1a16";
  var title = wt(pl.p.w, "title") || pl.p.w.key;
  var size = 42;
  ctx.font = "700 " + size + "px Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', serif";
  while (ctx.measureText(title).width > W - 48 && size > 24) { size -= 3; ctx.font = "700 " + size + "px Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', serif"; }
  var lines = [];
  if (ctx.measureText(title).width <= W - 48) lines = [title];
  else {
    var words = title.split(/\s+/), cur = "";
    words.forEach(function (wd) {
      var t2 = cur ? cur + " " + wd : wd;
      if (ctx.measureText(t2).width > W - 48 && cur) { lines.push(cur); cur = wd; } else cur = t2;
    });
    if (cur) lines.push(cur);
    lines = lines.slice(0, 2);
  }
  lines.forEach(function (ln, i) { ctx.fillText(ln, 24, 58 + i * 44); });
  ctx.font = "27px -apple-system, 'Hiragino Sans', sans-serif";
  ctx.fillStyle = "#4c463c";
  var sub = wt(pl.p.w, "artist");
  sub = sub ? sub + " · " + yearLabel(pl.p.w.year) : yearLabel(pl.p.w.year);
  ctx.fillText(sub, 24, lines.length > 1 ? 148 : 118);
}
function buildScene() {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputEncoding = THREE.sRGBEncoding;
  glHost.appendChild(renderer.domElement);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14100d);
  scene.fog = new THREE.Fog(0x14100d, 16, 46);
  camera = new THREE.PerspectiveCamera(68, 1, 0.1, 140);
  camera.rotation.order = "YXZ";
  rayc = new THREE.Raycaster();
  texLoader = new THREE.TextureLoader();
  scene.add(new THREE.HemisphereLight(0xfff3e0, 0x33291d, 1.05));
  scene.add(new THREE.AmbientLight(0xffe9c4, 0.35));

  var boxGeo = new THREE.BoxGeometry(1, 1, 1);
  if (THREE.GLTFLoader && !gltfLoader) gltfLoader = new THREE.GLTFLoader();
  var planeGeo = new THREE.PlaneGeometry(1, 1);
  var matWall = new THREE.MeshLambertMaterial({ color: 0x2e2822 });
  var matWains = new THREE.MeshLambertMaterial({ color: 0x3a2f22 });
  var matFloor = new THREE.MeshLambertMaterial({ color: 0x2a2119 });
  var matRunner = new THREE.MeshLambertMaterial({ color: 0x472723 });
  var matCeil = new THREE.MeshLambertMaterial({ color: 0x171310 });
  var matGilt = new THREE.MeshLambertMaterial({ color: 0x8a6d2f });
  var matPed = new THREE.MeshLambertMaterial({ color: 0x3a332a });
  sharedBoxGeo = boxGeo; sharedMatPed = matPed;
  function box(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(boxGeo, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    scene.add(m); return m;
  }
  function plane(w, h, mat, x, y, z, rx, ry) {
    var m = new THREE.Mesh(planeGeo, mat);
    m.scale.set(w, h, 1); m.position.set(x, y, z);
    m.rotation.set(rx || 0, ry || 0, 0);
    scene.add(m); return m;
  }
  function stretch(z0, z1, withWorks) {
    var len = z0 - z1, zm = (z0 + z1) / 2;
    plane(CORR, len, matFloor, 0, 0, zm, -Math.PI / 2, 0);
    plane(3.4, len, matRunner, 0, 0.012, zm, -Math.PI / 2, 0);
    plane(CORR, len, matCeil, 0, WALLH, zm, Math.PI / 2, 0);
    plane(len, WALLH, matWall, -CORR / 2, WALLH / 2, zm, 0, Math.PI / 2);
    plane(len, WALLH, matWall, CORR / 2, WALLH / 2, zm, 0, -Math.PI / 2);
    plane(len, 0.95, matWains, -CORR / 2 + 0.012, 0.475, zm, 0, Math.PI / 2);
    plane(len, 0.95, matWains, CORR / 2 - 0.012, 0.475, zm, 0, -Math.PI / 2);
    plane(len, 0.16, matCeil, -CORR / 2 + 0.012, WALLH - 0.08, zm, 0, Math.PI / 2);
    plane(len, 0.16, matCeil, CORR / 2 - 0.012, WALLH - 0.08, zm, 0, -Math.PI / 2);
  }
  stretch(LOBBY, 0, false);
  segments.forEach(function (s, si) {
    stretch(s.z0, s.z1, true);
    var last = si === segments.length - 1;
    if (last) {
      box(CORR, WALLH, 0.18, matWall, 0, WALLH / 2, s.z1);
      var exitRec = makeCanvasTex(1024, 256, function (ctx, W, H) {
        ctx.fillStyle = "#1d1a16"; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "#c19a3d"; ctx.lineWidth = 6; ctx.strokeRect(10, 10, W - 20, H - 20);
        ctx.fillStyle = "#efe7d3"; ctx.textAlign = "center";
        ctx.font = "700 92px Georgia, 'Hiragino Mincho ProN', serif";
        ctx.fillText(tt(T.exitWord), W / 2, 118);
        ctx.font = "40px -apple-system, 'Hiragino Sans', sans-serif";
        ctx.fillStyle = "#b9ae97";
        ctx.fillText(tt(T.exitLine), W / 2, 196);
        ctx.textAlign = "left";
      });
      var exitMesh = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: exitRec.tex }));
      exitMesh.scale.set(2.9, 0.72, 1); exitMesh.position.set(0, 2.95, s.z1 + 0.12);
      scene.add(exitMesh);
    } else {
      box(2.7, WALLH, 0.18, matWall, -2.65, WALLH / 2, s.z1);
      box(2.7, WALLH, 0.18, matWall, 2.65, WALLH / 2, s.z1);
      box(CORR, 1.4, 0.18, matWall, 0, 3.7, s.z1);
      box(0.07, 3.0, 0.26, matGilt, -1.315, 1.5, s.z1);
      box(0.07, 3.0, 0.26, matGilt, 1.315, 1.5, s.z1);
      box(2.7, 0.07, 0.26, matGilt, 0, 3.03, s.z1);
    }
    /* era sign hanging at the segment entrance */
    var eraRec = makeCanvasTex(1024, 216, function (ctx, W, H) {
      ctx.fillStyle = "#1d1a16"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#c19a3d"; ctx.lineWidth = 6; ctx.strokeRect(10, 10, W - 20, H - 20);
      ctx.fillStyle = "#efe7d3"; ctx.textAlign = "center";
      ctx.font = "700 84px Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', serif";
      ctx.fillText(tt(eraDef(s.era)[4]), W / 2, 108);
      ctx.font = "42px -apple-system, 'Hiragino Sans', sans-serif";
      ctx.fillStyle = "#b9ae97";
      ctx.fillText(eraDef(s.era)[3] + "  ·  " + s.count + " " + tt(T.worksWord), W / 2, 178);
      ctx.textAlign = "left";
    });
    var sign = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: eraRec.tex, side: THREE.DoubleSide }));
    sign.scale.set(3.8, 0.8, 1); sign.position.set(0, 3.02, s.z0 - 0.4);
    scene.add(sign);
    box(0.03, 0.62, 0.03, matGilt, -1.2, 4.1, s.z0 - 0.4);
    box(0.03, 0.62, 0.03, matGilt, 1.2, 4.1, s.z0 - 0.4);
    /* region signs at the segment entrance (only where that side hangs works) */
    [["L", "europe", -1], ["R", "asia", 1]].forEach(function (cfg) {
      var has = placements.some(function (p) { return p.era === s.era && p.side === cfg[0]; });
      if (!has) return;
      var S = cfg[2];
      var rec = makeCanvasTex(640, 160, function (ctx, W, H) {
        ctx.fillStyle = "#1d1a16"; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "#c19a3d"; ctx.lineWidth = 5; ctx.strokeRect(8, 8, W - 16, H - 16);
        ctx.fillStyle = "#efe7d3"; ctx.textAlign = "center";
        ctx.font = "700 62px Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', serif";
        ctx.fillText(tt(REGIONS[cfg[1]]), W / 2, 102);
        ctx.textAlign = "left";
      });
      var m = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: rec.tex }));
      m.scale.set(1.5, 0.38, 1);
      m.position.set(S * (CORR / 2 - 0.03), 3.34, s.z0 - 1.75);
      m.rotation.y = S < 0 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(m);
    });
  });

  /* works */
  placements.forEach(function (p) {
    var g = new THREE.Group();
    var nx = Math.sin(p.rotY), nz = Math.cos(p.rotY);
    var frame = new THREE.Mesh(boxGeo, matGilt);
    frame.scale.set(p.dw + 0.13, p.dh + 0.13, 0.07);
    frame.position.set(p.x - nx * 0.045, p.y, p.z - nz * 0.045);
    frame.rotation.y = p.rotY;
    g.add(frame);
    p.frameMesh = frame;
    p.mat = new THREE.MeshBasicMaterial({ color: 0x4a4238 });
    var art = new THREE.Mesh(planeGeo, p.mat);
    art.scale.set(p.dw, p.dh, 1);
    art.position.set(p.x, p.y, p.z);
    art.rotation.y = p.rotY;
    art.userData.placement = p;
    g.add(art);
    artMeshes.push(art);
    p.artMesh = art;
    /* nameplate */
    var plCv = document.createElement("canvas");
    plCv.width = 512; plCv.height = 160;
    var pl = { p: p, canvas: plCv, ctx: plCv.getContext("2d"), tex: null };
    drawPlate(pl);
    pl.tex = new THREE.CanvasTexture(plCv);
    pl.tex.encoding = THREE.sRGBEncoding;
    pl.tex.anisotropy = 4;
    plates.push(pl);
    var plate = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: pl.tex }));
    plate.scale.set(0.46, 0.145, 1);
    plate.position.set(p.plate.x, p.plate.y, p.plate.z);
    plate.rotation.y = p.plate.rotY;
    g.add(plate);
    if (p.ped) {
      var ped = new THREE.Mesh(boxGeo, matPed);
      ped.scale.set(0.55, 1.02, 0.55);
      ped.position.set(p.ped.x, 0.51, p.ped.z);
      g.add(ped);
      var slab = new THREE.Mesh(boxGeo, matPed);
      slab.scale.set(0.68, 0.05, 0.68);
      slab.position.set(p.ped.x, 1.045, p.ped.z);
      g.add(slab);
      p.pedMeshes = [ped, slab];
    }
    p.group = g;
    scene.add(g);
    setupModel(p);
  });
  bindInput(renderer.domElement);
  onResize();
  texTick(true);
  buildMaps();
}
function setWorkTexture(p, level) {
  if (p.texLevel === level) return;
  p.texLevel = level;
  if (p.tex) { p.tex.dispose(); p.tex = null; }
  if (!level) {
    p.mat.map = null; p.mat.color.set(0x4a4238); p.mat.needsUpdate = true;
    return;
  }
  var url = level === "lg" ? (p.w.imgLg || p.w.img) : p.w.img;
  texLoader.load(url, function (tex) {
    if (p.texLevel !== level || !M.open) { tex.dispose(); return; }
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    p.tex = tex;
    p.mat.map = tex; p.mat.color.set(0xffffff); p.mat.needsUpdate = true;
  }, undefined, function () { p.texLevel = "err"; });
}
/* ---------------- real 3D models ----------------
   Sculpture / architecture / craft works whose real object has published
   open 3D data (museum scans etc.) are exhibited as true 3D models at real
   (or stated display) scale; the photo panel stays as the loading state
   and as the fallback if a model fails to load. Works without published
   faithful 3D data keep the pedestal + photo panel. Per-work sources and
   licences: RECORD.md. Model data: models3d.js (window.ART_MODELS). */
var modelColliders = [];
var gltfLoader = null, sharedBoxGeo = null, sharedMatPed = null;
function setupModel(p) {
  var spec = (window.ART_MODELS || {})[p.w.key];
  if (!spec || p.kind !== "pedestal" || !p.ped) return;
  p.model = spec; p.modelState = "idle";
  var yawR = (spec.yaw || 0) * Math.PI / 180;
  p.modelRotY = p.rotY + yawR;
  if (spec.mode === "pedestal") {
    p.modelPos = { x: p.ped.x, y: 1.07, z: p.ped.z };
    return;
  }
  var y = spec.mode === "plinth" ? 0.85 : 0;
  /* The footprint that actually stands in the room is the model's
     rotated AABB: on the side walls (rotY ±90°) it is the model's
     DEPTH that faces the wall, not its width. Centring on spec.w
     pushed deep models (Laocoön, Kamakura Daibutsu, David…)
     through the wall; centre on the AABB instead, and size the
     plinth and the collider from it too. */
  var cA = Math.abs(Math.cos(p.modelRotY)), sA = Math.abs(Math.sin(p.modelRotY));
  var ex = (spec.w * cA + spec.d * sA) / 2, ez = (spec.w * sA + spec.d * cA) / 2;
  p.modelHalf = { x: ex, z: ez };
  var reach = Math.max(1.7, spec.h * 0.85);
  if (Math.abs(p.ped.x) > 3.0) { /* side-wall style slot */
    var S = p.ped.x < 0 ? -1 : 1;
    var cx = S * (4 - 0.20 - ex); /* 0.20: the plinth is 0.18 wider than the model and must clear the wall too */
    p.modelPos = { x: cx, y: y, z: p.ped.z };
    p.plinthScale = [ex * 2 + 0.36, 0.85, ez * 2 + 0.36];
    modelColliders.push({ x: cx, z: p.ped.z, hx: ex + 0.22, hz: ez + 0.22 });
    p.view = { x: cx - S * (ex + reach), z: p.ped.z, yaw: S < 0 ? Math.PI / 2 : -Math.PI / 2 };
  } else { /* end-wall front slot */
    var cz = p.z + 0.11 + ez;
    p.modelPos = { x: p.ped.x, y: y, z: cz };
    p.plinthScale = [ex * 2 + 0.36, 0.85, ez * 2 + 0.36];
    modelColliders.push({ x: p.ped.x, z: cz, hx: ex + 0.22, hz: ez + 0.22 });
    p.view = { x: p.ped.x, z: cz + ez + reach, yaw: 0 };
  }
}
function loadModel(p) {
  if (!gltfLoader) { p.modelState = "failed"; return; }
  p.modelState = "loading";
  gltfLoader.load(p.model.f, function (gltf) {
    p.modelState = "loaded";
    /* scan GLBs often carry metalness=1 / near-black PBR colours, which
       render pitch black under the gallery's ambient-only lighting:
       normalise to a matte stone response. */
    gltf.scene.traverse(function (o) {
      if (!o.isMesh) return;
      var ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach(function (m) {
        if (!m) return;
        if ("metalness" in m) m.metalness = 0.0;
        if ("roughness" in m) m.roughness = 0.92;
        if (m.color && (m.color.r + m.color.g + m.color.b) < 0.12) m.color.set(0xb3aa9c);
        else if (m.color && (m.color.r + m.color.g + m.color.b) > 2.7) m.color.set(0xcfc8ba);
        m.needsUpdate = true;
      });
    });
    var grp = new THREE.Group();
    grp.position.set(p.modelPos.x, p.modelPos.y, p.modelPos.z);
    grp.rotation.y = p.modelRotY;
    grp.userData.placement = p;
    grp.add(gltf.scene);
    if (p.model.mode === "plinth" && sharedBoxGeo) {
      var pl = new THREE.Mesh(sharedBoxGeo, sharedMatPed);
      pl.scale.set(p.plinthScale[0], p.plinthScale[1], p.plinthScale[2]);
      pl.position.set(p.modelPos.x, 0.425, p.modelPos.z);
      p.group.add(pl);
    }
    p.group.add(grp);
    p.modelGroup = grp;
    if (p.frameMesh) p.frameMesh.visible = false;
    if (p.artMesh) p.artMesh.visible = false;
    if (p.model.mode !== "pedestal" && p.pedMeshes) {
      p.pedMeshes.forEach(function (m) { m.visible = false; });
    }
  }, undefined, function () { p.modelState = "failed"; });
}
function texTick(force) {
  if (!renderer) return;
  var cp = camera.position;
  placements.forEach(function (p) {
    var d = Math.hypot(p.x - cp.x, p.z - cp.z);
    if (p.group) p.group.visible = d < 46;
    setWorkTexture(p, d < 7.5 ? "lg" : d < 30 ? "sm" : null);
    if (p.model && p.modelState === "idle") {
      var dm = Math.hypot(p.modelPos.x - cp.x, p.modelPos.z - cp.z);
      if (dm < 34) loadModel(p);
    }
  });
}

/* detail relocation: the page's own detail + zoom move inside the
   museum subtree while it is open, so they render inside the
   fullscreen element too; restored on close. */
var detailHome = null, zoomHome = null;
function relocateDetail() {
  var d = document.getElementById("detail"), z = document.getElementById("zoom");
  if (!d || d.parentNode === overlay) return;
  detailHome = { p: d.parentNode, n: d.nextSibling };
  zoomHome = { p: z.parentNode, n: z.nextSibling };
  overlay.appendChild(d);
  overlay.appendChild(z);
}
function restoreDetail() {
  var d = document.getElementById("detail"), z = document.getElementById("zoom");
  if (detailHome && d) detailHome.p.insertBefore(d, detailHome.n);
  if (zoomHome && z) zoomHome.p.insertBefore(z, zoomHome.n);
  detailHome = null; zoomHome = null;
}
function detailIsOpen() {
  var d = document.getElementById("detail");
  return !!(d && !d.hidden);
}

/* ---------------- movement & collision ---------------- */
function fwdVec() { return { x: -Math.sin(M.yaw), z: -Math.cos(M.yaw) }; }
function collide(nx, nz, pz) {
  nx = Math.max(-3.0, Math.min(3.0, nx));
  nz = Math.max(CORR_END + 0.55, Math.min(LOBBY - 0.4, nz));
  for (var i = 0; i < segments.length - 1; i++) {
    var zb = segments[i].z1;
    if (Math.abs(nx) > 1.22) {
      if (pz > zb + 0.42 && nz <= zb + 0.42) nz = zb + 0.42;
      if (pz < zb - 0.42 && nz >= zb - 0.42) nz = zb - 0.42;
    }
  }
  for (var j = 0; j < pedColliders.length; j++) {
    var pc = pedColliders[j];
    if (Math.abs(pc.x) > 3.0) continue;
    var dx = nx - pc.x, dz = nz - pc.z, H = 0.54;
    if (Math.abs(dx) < H && Math.abs(dz) < H) {
      if (H - Math.abs(dx) < H - Math.abs(dz)) nx = pc.x + (dx >= 0 ? H : -H);
      else nz = pc.z + (dz >= 0 ? H : -H);
    }
  }
  for (var k = 0; k < modelColliders.length; k++) {
    var mc = modelColliders[k];
    var mdx = nx - mc.x, mdz = nz - mc.z;
    if (Math.abs(mdx) < mc.hx && Math.abs(mdz) < mc.hz) {
      if (mc.hx - Math.abs(mdx) < mc.hz - Math.abs(mdz)) nx = mc.x + (mdx >= 0 ? mc.hx : -mc.hx);
      else nz = mc.z + (mdz >= 0 ? mc.hz : -mc.hz);
    }
  }
  return { x: nx, z: nz };
}
function moveBy(dx, dz) {
  var c = collide(M.x + dx, M.z + dz, M.z);
  M.x = c.x; M.z = c.z;
}
function startGlide(tx, tz, tyaw, p, onDone) {
  var dy = tyaw - M.yaw;
  while (dy > Math.PI) dy -= Math.PI * 2;
  while (dy < -Math.PI) dy += Math.PI * 2;
  M.glide = { x0: M.x, z0: M.z, yaw0: M.yaw, x1: tx, z1: tz, yaw1: M.yaw + dy,
    t0: performance.now(), dur: 880, p: p || null, onDone: onDone || null };
  M.vx = 0; M.vz = 0;
}
function glideStep(now) {
  var g = M.glide; if (!g) return;
  if (g.path) { pathGlideStep(now); return; }
  var t = Math.min(1, (now - g.t0) / g.dur);
  var e = t * t * t * (t * (t * 6 - 15) + 10);
  M.x = g.x0 + (g.x1 - g.x0) * e;
  M.z = g.z0 + (g.z1 - g.z0) * e;
  M.yaw = g.yaw0 + (g.yaw1 - g.yaw0) * e;
  if (t >= 1) {
    M.glide = null;
    if (g.onDone) g.onDone();
  }
}
/* ---- focus state: the MEDICINE structure-map grammar (user,
   2026-12-23). Stage 1: one tap glides the camera to the work —
   focus only, the detail does NOT open. In focus, drag orbits
   the work (0.0052 rad/px, inertia exp(-3.2·dt), the common map
   values), pinch dollies. Stage 2: tapping the focused work
   again opens its detail. An empty-space tap, or a double-tap
   (320 ms / 48 px), releases the focus back to walking. ---- */
function markSeen(p) {
  if (!p || M.seen[p.w.key]) return;
  M.seen[p.w.key] = 1;
  refreshMapDots();
}
function openDetailFor(p) {
  if (!p) return;
  markSeen(p);
  if (window.ART_openDetail) window.ART_openDetail(p.w.key, false);
}
function focusTarget(p) {
  if (p.modelPos && p.modelState === "loaded" && p.model) {
    return { x: p.modelPos.x, y: p.modelPos.y + p.model.h / 2, z: p.modelPos.z };
  }
  return { x: p.x, y: p.y, z: p.z };
}
function enterOrbit(p) {
  if (!camera || !p) return;
  var tgt = focusTarget(p);
  var off = { x: camera.position.x - tgt.x, y: camera.position.y - tgt.y, z: camera.position.z - tgt.z };
  var rad = Math.hypot(off.x, off.y, off.z);
  var minR = 0.85;
  if (p.model && p.modelState === "loaded") minR = Math.max(0.85, Math.max(p.model.w, p.model.d) * 0.75);
  else minR = Math.max(0.85, p.dw * 0.6);
  rad = Math.max(minR, Math.min(7, rad || minR));
  var ph = rad > 0.001 ? Math.acos(Math.max(-1, Math.min(1, off.y / rad))) : 1.2;
  ph = Math.max(0.12, Math.min(2.75, ph));
  M.orb = { p: p, tgt: tgt, th: Math.atan2(off.x, off.z), ph: ph, rad: rad, minR: minR, vth: 0, vph: 0, dragging: false };
}
function orbitStep(dt) {
  var o = M.orb; if (!o || !camera) return;
  if (!o.dragging) {
    var damp = Math.exp(-3.2 * dt);
    o.vth *= damp; o.vph *= damp;
    o.th += o.vth * dt; o.ph += o.vph * dt;
    o.ph = Math.max(0.12, Math.min(2.75, o.ph));
  }
  var sp = Math.sin(o.ph);
  var cx = o.tgt.x + o.rad * sp * Math.sin(o.th);
  var cy = o.tgt.y + o.rad * Math.cos(o.ph);
  var cz = o.tgt.z + o.rad * sp * Math.cos(o.th);
  /* the camera stays inside the corridor even at wide orbits */
  cx = Math.max(-3.55, Math.min(3.55, cx));
  cy = Math.max(0.30, Math.min(4.25, cy));
  cz = Math.max(CORR_END + 0.4, Math.min(LOBBY - 0.3, cz));
  camera.position.set(cx, cy, cz);
  camera.lookAt(o.tgt.x, o.tgt.y, o.tgt.z);
}
function focusWork(p, withGlide, openDetail) {
  M.focus = p;
  window.__ART_MUSEUM__.focusKey = p.w.key;
  showFocusBar(p);
  M.orb = null;
  M.keys = {};
  M.joyOn = false; M.joyX = 0; M.joyY = 0;
  knob.style.transform = "";
  joy.classList.remove("on");
  if (withGlide) startGlide(p.view.x, p.view.z, p.view.yaw, p, function () {
    enterOrbit(p);
    if (openDetail) openDetailFor(p);
  });
  else {
    enterOrbit(p);
    if (openDetail) openDetailFor(p);
  }
}
function unfocusToWalk() {
  if (detailIsOpen() && window.ART_closeDetail) window.ART_closeDetail();
  var p = M.focus;
  M.orb = null;
  clearFocus();
  if (camera && THREE) {
    /* resume walking from where the orbit camera actually is */
    M.x = Math.max(-3.0, Math.min(3.0, camera.position.x));
    M.z = Math.max(CORR_END + 0.55, Math.min(LOBBY - 0.4, camera.position.z));
    var fv = new THREE.Vector3();
    camera.getWorldDirection(fv);
    M.yaw = Math.atan2(-fv.x, -fv.z);
  }
  var az = p ? (p.side === "E" ? p.z + 3.2 : p.z) : M.z;
  startGlide(0, az, 0, null, null);
  if (COARSE) joy.classList.add("on");
}
function isDoubleTap(t, x, y) {
  var lt = M.lastTap;
  if (lt.t && t - lt.t < 320 && Math.hypot(x - lt.x, y - lt.y) < 48) {
    M.lastTap = { t: 0, x: 0, y: 0 };
    return true;
  }
  M.lastTap = { t: t, x: x, y: y };
  return false;
}
function pickWork(cx, cy) {
  if (!renderer || !camera) return null;
  var rect = renderer.domElement.getBoundingClientRect();
  rayc.setFromCamera({ x: ((cx - rect.left) / rect.width) * 2 - 1, y: -((cy - rect.top) / rect.height) * 2 + 1 }, camera);
  var list = [];
  artMeshes.forEach(function (m) { if (m.visible && m.parent && m.parent.visible) list.push(m); });
  placements.forEach(function (p) { if (p.modelGroup && p.group && p.group.visible) list.push(p.modelGroup); });
  var hits = rayc.intersectObjects(list, true);
  for (var i = 0; i < hits.length; i++) {
    if (hits[i].distance >= 12) continue;
    var o = hits[i].object, pl = null;
    while (o) { if (o.userData && o.userData.placement) { pl = o.userData.placement; break; } o = o.parent; }
    if (pl) return pl;
  }
  return null;
}
/* Stage 2 is armed for 300 ms before it fires: a second tap
   landing inside the double-tap window (320 ms) must win and
   release the focus instead of opening the detail. A drag
   starting inside the window cancels the arming too. */
var pendingDetail = null;
function cancelPendingDetail() {
  if (pendingDetail) { clearTimeout(pendingDetail.timer); pendingDetail = null; }
}
function orbitTap(cx, cy, t) {
  if (isDoubleTap(t, cx, cy)) { cancelPendingDetail(); unfocusToWalk(); return; }
  var rec = pickWork(cx, cy);
  if (!rec) { unfocusToWalk(); return; }
  if (M.focus && rec === M.focus) { /* stage 2, armed */
    cancelPendingDetail();
    var p = rec;
    pendingDetail = { p: p, timer: setTimeout(function () {
      pendingDetail = null;
      if (M.focus === p && M.orb && !detailIsOpen()) openDetailFor(p);
    }, 300) };
    return;
  }
  focusWork(rec, true, false); /* stage 1 for another work */
}
function visitWork(key) {
  var p = null;
  placements.forEach(function (q) { if (q.w.key === key) p = q; });
  if (!p) return false;
  openMuseum();
  var tries = 0;
  (function tryVisit() {
    if (!M.built) { if (++tries < 100) setTimeout(tryVisit, 120); return; }
    panel.hidden = true;
    M.glide = null;
    M.pathGlide = null; M.glideLock = false; M.lift = 0;
    M.x = p.view.x; M.z = p.view.z; M.yaw = p.view.yaw; M.vx = 0; M.vz = 0;
    focusWork(p, false, true);
  })();
  return true;
}

/* ---------------- museum map ----------------
   The floor plan is generated from the layout itself (segments +
   placements — the single source of truth), so the map follows
   the collection as works are added. Map coordinates: x = world
   x, y = -world z (the entrance is at the top). The minimap
   (top-left) shows a window around the visitor with a view
   wedge; tapping it opens the full map, where a work's dot or
   any floor spot can be tapped to glide there along the
   corridor's central axis. Works whose detail has been opened
   turn gold on both maps. */
var ZONECOLORS = { ancient: "#6b5b3e", medieval: "#55613f", renaissance: "#7a4a3a", earlymodern: "#4a5a6b", c19: "#6b4a5e", c20: "#3f5a5a", contemporary: "#5e5142" };
var MAPTOP = LOBBY + 1.0, MAPBOT = CORR_END - 1.0;
var SVGNS = "http://www.w3.org/2000/svg";
var mmWorld = null, mmPlayer = null, fullSvg = null, fullPlayer = null, fullZoneRects = {}, selRing = null;
var mmDots = {}, fullDots = {};
var _fv = null;
function svgEl(tag, attrs) {
  var n = document.createElementNS(SVGNS, tag);
  for (var k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}
function dotPos(p) {
  if (p.modelPos && p.model) return { x: p.modelPos.x, z: p.modelPos.z };
  if (p.ped) return { x: p.ped.x, z: p.ped.z };
  return { x: p.x, z: p.z };
}
function buildMapWorld(withLabels, registry) {
  var g = svgEl("g", {});
  g.appendChild(svgEl("rect", { x: -4, y: -LOBBY, width: 8, height: LOBBY, fill: "#3a332a" }));
  segments.forEach(function (s) {
    var r = svgEl("rect", { x: -4, y: -s.z0, width: 8, height: s.z0 - s.z1, fill: ZONECOLORS[s.era] || "#444" });
    g.appendChild(r);
    if (withLabels) {
      var t = svgEl("text", { x: 0, y: -(s.z0 + s.z1) / 2 + 0.33, "text-anchor": "middle", "font-size": 0.92, textLength: 7.2, lengthAdjust: "spacingAndGlyphs", fill: "#efe7d3", "font-family": "Georgia, 'Hiragino Mincho ProN', serif" });
      t.textContent = tt(eraDef(s.era)[4]) + " · " + s.count;
      g.appendChild(t);
    }
  });
  segments.forEach(function (s, i) {
    if (i === segments.length - 1) return;
    g.appendChild(svgEl("rect", { x: -1.3, y: -s.z1 - 0.35, width: 2.6, height: 0.7, fill: "#14100d", opacity: 0.55 }));
  });
  placements.forEach(function (p) {
    var d = dotPos(p);
    var c = svgEl("circle", { cx: d.x, cy: -d.z, r: 0.30, fill: M.seen[p.w.key] ? "#e8c96a" : "#9a8c6d", stroke: "#14100d", "stroke-width": 0.07 });
    g.appendChild(c);
    (registry[p.w.key] = registry[p.w.key] || []).push(c);
  });
  var pg = svgEl("g", {});
  pg.appendChild(svgEl("path", { d: "M0,0 L-0.62,1.15 A1.32,1.32 0 0 1 0.62,1.15 Z", fill: "rgba(255,217,112,.38)" }));
  pg.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 0.24, fill: "#ffd970", stroke: "#14100d", "stroke-width": 0.08 }));
  g.appendChild(pg);
  return { g: g, player: pg };
}
function refreshMapDots() {
  [mmDots, fullDots].forEach(function (reg) {
    if (!reg) return;
    Object.keys(reg).forEach(function (k) {
      reg[k].forEach(function (c) { c.setAttribute("fill", M.seen[k] ? "#e8c96a" : "#9a8c6d"); });
    });
  });
}
function buildMaps() {
  if (M.mapsBuilt) return;
  M.mapsBuilt = true;
  mmDots = {};
  var ms = svgEl("svg", { viewBox: "0 0 108 168" });
  var mw = buildMapWorld(false, mmDots);
  mmWorld = mw.g; mmPlayer = mw.player;
  ms.appendChild(mmWorld);
  miniMap.appendChild(ms);
  buildFullMap();
}
function buildFullMap() {
  mapBody.innerHTML = "";
  fullDots = {};
  fullZoneRects = {};
  var fw = buildMapWorld(true, fullDots);
  fullPlayer = fw.player;
  segments.forEach(function (s) {
    var r = svgEl("rect", { x: -4, y: -s.z0, width: 8, height: s.z0 - s.z1, fill: "none", stroke: "#ffd970", "stroke-width": 0.16, opacity: 0 });
    fw.g.appendChild(r);
    fullZoneRects[s.era] = r;
  });
  selRing = svgEl("circle", { cx: 0, cy: 0, r: 0.85, fill: "none", stroke: "#ffd970", "stroke-width": 0.14, opacity: 0 });
  fw.g.appendChild(selRing);
  placements.forEach(function (p) {
    var d = dotPos(p);
    var hit = svgEl("circle", { cx: d.x, cy: -d.z, r: 1.05, fill: "rgba(0,0,0,0)", "pointer-events": "all", cursor: "pointer" });
    hit.addEventListener("click", function (ev) { ev.stopPropagation(); selectMapWork(p); });
    fw.g.appendChild(hit);
  });
  var fs = svgEl("svg", { viewBox: "-4.9 " + (-MAPTOP) + " 9.8 " + (MAPTOP - MAPBOT) });
  fs.appendChild(fw.g);
  fs.addEventListener("click", function (ev) {
    if (!fs.createSVGPoint) return;
    var pt = fs.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    var loc = pt.matrixTransform(fs.getScreenCTM().inverse());
    var wx = Math.max(-3, Math.min(3, loc.x));
    var wz = Math.max(CORR_END + 0.6, Math.min(LOBBY - 0.5, -loc.y));
    selectMapSpot(wx, wz);
  });
  mapBody.appendChild(fs);
  fullSvg = fs;
  updateFullMapPlayer();
}
function updateFullMapPlayer() {
  if (!fullPlayer) return;
  var deg = facingDeg();
  fullPlayer.setAttribute("transform", "translate(" + M.x + "," + (-M.z) + ") rotate(" + deg + ")");
  var s = segAt(M.z);
  Object.keys(fullZoneRects).forEach(function (era) {
    fullZoneRects[era].setAttribute("opacity", s && era === s.era ? 1 : 0);
  });
}
function facingDeg() {
  if (camera && THREE) {
    if (!_fv) _fv = new THREE.Vector3();
    camera.getWorldDirection(_fv);
    return Math.atan2(-_fv.x, -_fv.z) * 180 / Math.PI;
  }
  return M.yaw * 180 / Math.PI;
}
var MM_W = 108, MM_H = 168;
function updateMinimap() {
  if (!mmWorld || !M.open) return;
  var s = MM_W / 9.8, winH = MM_H / s, py = -M.z;
  var oy = Math.max(-MAPTOP, Math.min(-MAPBOT - winH, py - winH / 2));
  mmWorld.setAttribute("transform", "translate(" + (4.9 * s) + "," + (-oy * s) + ") scale(" + s + ")");
  mmPlayer.setAttribute("transform", "translate(" + M.x + "," + (-M.z) + ") rotate(" + facingDeg() + ")");
  if (M.mapOpen) updateFullMapPlayer();
}
function selectMapWork(p) {
  M.mapSel = { kind: "work", p: p };
  mapInfo.textContent = wt(p.w, "title") + (wt(p.w, "artist") ? " · " + wt(p.w, "artist") : "");
  mapGoBtn.textContent = tt(T.mapToWork);
  mapGoBtn.disabled = false;
  var d = dotPos(p);
  if (selRing) { selRing.setAttribute("cx", d.x); selRing.setAttribute("cy", -d.z); selRing.setAttribute("opacity", 1); }
}
function selectMapSpot(x, z) {
  M.mapSel = { kind: "spot", x: x, z: z };
  var s = segAt(z);
  mapInfo.textContent = tt(T.mapSpot) + (s ? " · " + tt(eraDef(s.era)[4]) : "");
  mapGoBtn.textContent = tt(T.mapGo);
  mapGoBtn.disabled = false;
  if (selRing) { selRing.setAttribute("cx", x); selRing.setAttribute("cy", -z); selRing.setAttribute("opacity", 1); }
}
function openMap() {
  if (!M.mapsBuilt) buildMaps();
  buildFullMap();
  M.mapOpen = true;
  M.mapSel = null;
  mapInfo.textContent = "";
  mapGoBtn.disabled = true;
  mapModal.hidden = false;
  requestAnimationFrame(function () {
    if (!fullSvg) return;
    var rect = fullSvg.getBoundingClientRect();
    var playerY = ((-M.z) + MAPTOP) / (MAPTOP - MAPBOT) * rect.height;
    mapBody.scrollTop = Math.max(0, playerY - mapBody.clientHeight / 2);
  });
}
function closeMap() {
  M.mapOpen = false;
  mapModal.hidden = true;
}
function startPathGlide(legs, onArrive) {
  var pts = [{ x: M.x, z: M.z }].concat(legs);
  var segs = [], total = 0;
  for (var i = 1; i < pts.length; i++) {
    var d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    if (d < 0.05) continue;
    segs.push({ x0: pts[i - 1].x, z0: pts[i - 1].z, x1: pts[i].x, z1: pts[i].z, d: d });
    total += d;
  }
  if (!segs.length) { if (onArrive) onArrive(); return; }
  var finalYaw = legs.length ? legs[legs.length - 1].yaw : undefined;
  var dy = 0;
  if (finalYaw !== undefined) {
    dy = finalYaw - M.yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
  }
  M.pathGlide = { segs: segs, total: total, t0: performance.now(),
    dur: Math.max(900, Math.min(3400, total / 7 * 1000)),
    onArrive: onArrive || null, yaw0: M.yaw, yaw1: M.yaw + dy, hasYaw: finalYaw !== undefined };
  M.glide = { path: true };
  M.glideLock = true;
  M.vx = 0; M.vz = 0;
}
function pathGlideStep(now) {
  var g = M.pathGlide;
  if (!g) { M.glide = null; M.glideLock = false; return; }
  var t = Math.min(1, (now - g.t0) / g.dur);
  var e = t * t * t * (t * (t * 6 - 15) + 10);
  var dist = g.total * e, acc = 0;
  for (var i = 0; i < g.segs.length; i++) {
    var sg = g.segs[i];
    if (dist <= acc + sg.d || i === g.segs.length - 1) {
      var lt = sg.d > 0 ? Math.max(0, Math.min(1, (dist - acc) / sg.d)) : 1;
      M.x = sg.x0 + (sg.x1 - sg.x0) * lt;
      M.z = sg.z0 + (sg.z1 - sg.z0) * lt;
      break;
    }
    acc += sg.d;
  }
  if (g.hasYaw) M.yaw = g.yaw0 + (g.yaw1 - g.yaw0) * e;
  M.lift = Math.sin(Math.PI * t) * 0.85;
  if (t >= 1) {
    M.glide = null; M.pathGlide = null; M.glideLock = false; M.lift = 0;
    if (g.onArrive) g.onArrive();
  }
}
function travelTo(sel) {
  closeMap();
  if (!sel) return;
  M.orb = null;
  clearFocus();
  if (COARSE) joy.classList.add("on");
  if (sel.kind === "work") {
    var p = sel.p, v = p.view;
    startPathGlide([
      { x: 0, z: M.z },
      { x: 0, z: v.z },
      { x: v.x, z: v.z, yaw: v.yaw }
    ], function () { focusWork(p, false, false); });
  } else {
    var dz = sel.z - M.z;
    var fyaw = Math.abs(dz) > 0.4 ? (dz < 0 ? 0 : Math.PI) : M.yaw;
    startPathGlide([
      { x: 0, z: M.z },
      { x: 0, z: sel.z },
      { x: sel.x, z: sel.z, yaw: fyaw }
    ], null);
  }
}
miniMap.addEventListener("click", function () { openMap(); });
miniMap.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
mapCloseBtn.addEventListener("click", function () { closeMap(); });
mapGoBtn.addEventListener("click", function () { travelTo(M.mapSel); });

/* ---------------- input ---------------- */
var COARSE = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
var joyPointerId = null;
function orbitActive() { return !!(M.focus && M.orb && !M.glide && !detailIsOpen()); }
function bindInput(cv) {
  var lookId = null, lookLast = null, downAt = 0, downPos = null, moved = 0;
  var ptrs = {};
  /* focus-state gestures (orbit / pinch / tap), MEDICINE map grammar */
  var orbPtrs = {}, orbPinch = null, orbDrag = null;
  function orbitDown(e) {
    cancelPendingDetail();
    orbPtrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(orbPtrs);
    if (ids.length === 2) {
      var a = orbPtrs[ids[0]], b = orbPtrs[ids[1]];
      orbPinch = { d: Math.hypot(a.x - b.x, a.y - b.y) };
      orbDrag = null;
    } else if (ids.length === 1) {
      orbDrag = { id: e.pointerId, lastX: e.clientX, lastY: e.clientY, sx: e.clientX, sy: e.clientY, t0: e.timeStamp, moved: 0 };
      if (M.orb) { M.orb.vth = 0; M.orb.vph = 0; M.orb.dragging = true; }
    }
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function orbitMove(e) {
    if (!orbPtrs[e.pointerId]) return;
    orbPtrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (orbPinch) {
      var ids = Object.keys(orbPtrs);
      if (ids.length === 2 && M.orb) {
        var a = orbPtrs[ids[0]], b = orbPtrs[ids[1]];
        var nd = Math.hypot(a.x - b.x, a.y - b.y);
        if (orbPinch.d > 0) M.orb.rad = Math.max(M.orb.minR, Math.min(7, M.orb.rad * Math.exp(-(nd - orbPinch.d) / 200)));
        orbPinch.d = nd;
      }
      return;
    }
    if (!orbDrag || e.pointerId !== orbDrag.id || !M.orb) return;
    var dx = e.clientX - orbDrag.lastX, dy = e.clientY - orbDrag.lastY;
    orbDrag.lastX = e.clientX; orbDrag.lastY = e.clientY;
    orbDrag.moved += Math.abs(dx) + Math.abs(dy);
    M.orb.th += -dx * 0.0052;
    M.orb.ph += -dy * 0.0052;
    M.orb.ph = Math.max(0.12, Math.min(2.75, M.orb.ph));
    M.orb.vth = -dx * 0.30; M.orb.vph = -dy * 0.30;
  }
  function orbitUp(e) {
    var wasPinch = !!orbPinch;
    delete orbPtrs[e.pointerId];
    if (orbPinch && Object.keys(orbPtrs).length < 2) {
      orbPinch = null;
      var rest = Object.keys(orbPtrs);
      if (rest.length === 1) {
        var rp = orbPtrs[rest[0]];
        orbDrag = { id: +rest[0], lastX: rp.x, lastY: rp.y, sx: rp.x, sy: rp.y, t0: e.timeStamp, moved: 99 };
      } else if (M.orb) M.orb.dragging = false;
      return;
    }
    if (wasPinch) return;
    if (!orbDrag || e.pointerId !== orbDrag.id) return;
    var d = orbDrag; orbDrag = null;
    if (M.orb) M.orb.dragging = false;
    if (d.moved < 8 && e.timeStamp - d.t0 < 450) orbitTap(d.sx, d.sy, e.timeStamp);
  }
  cv.addEventListener("pointerdown", function (e) {
    if (M.glideLock) return;
    if (orbitActive()) { orbitDown(e); return; }
    if (e.pointerId === joyPointerId) return;
    ptrs[e.pointerId] = 1;
    if (Object.keys(ptrs).length > 1) { lookId = null; lookLast = null; downPos = null; return; }
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    lookId = e.pointerId;
    lookLast = { x: e.clientX, y: e.clientY };
    downAt = performance.now(); moved = 0;
    downPos = { x: e.clientX, y: e.clientY };
    M.glide = null;
  });
  cv.addEventListener("pointermove", function (e) {
    if (orbPtrs[e.pointerId] || orbDrag || orbPinch) { orbitMove(e); return; }
    if (e.pointerId !== lookId || !lookLast) return;
    var dx = e.clientX - lookLast.x, dy = e.clientY - lookLast.y;
    lookLast = { x: e.clientX, y: e.clientY };
    if (downPos) moved = Math.max(moved, Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y));
    if (moved > 8) {
      M.yaw -= dx * 0.0042;
      var f = fwdVec();
      var dz = -dy * 0.014;
      moveBy(f.x * dz, f.z * dz);
      M.hinted = true; hint.classList.add("gone");
    }
  });
  function up(e) {
    if (orbPtrs[e.pointerId] || orbDrag || orbPinch) { orbitUp(e); return; }
    delete ptrs[e.pointerId];
    if (e.pointerId === lookId) lookId = null;
    if (downPos && performance.now() - downAt < 450 && moved < 8) handleTap(e.clientX, e.clientY, e.timeStamp);
    downPos = null;
  }
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", function (e) {
    e.preventDefault();
    if (M.glideLock) return;
    if (orbitActive() && M.orb) {
      M.orb.rad = Math.max(M.orb.minR, Math.min(7, M.orb.rad * Math.exp(e.deltaY / 340)));
      return;
    }
    M.glide = null;
    var f = fwdVec();
    var step = (e.deltaY > 0 ? -1 : 1) * 0.55;
    moveBy(f.x * step, f.z * step);
  }, { passive: false });

  /* virtual stick — dual claim paths (pointer + touch), mirroring
     the Photo Museum v11 stick: the base element itself, plus a
     scene-side claim zone (left 55% / lower 78% of the view). */
  var joyId = null, joyCx = 0, joyCy = 0, joyTouchId = null;
  function joyClaimed() { return joyId !== null || joyTouchId !== null; }
  function startJoyAt(cx, cy) {
    if (M.focus || M.glideLock) return; /* the stick belongs to walking only */
    var r = view.getBoundingClientRect();
    joyCx = cx; joyCy = cy;
    joy.style.left = (cx - r.left - 58) + "px";
    joy.style.top = (cy - r.top - 58) + "px";
    joy.style.bottom = "auto";
    joy.classList.add("on");
    M.joyOn = true;
    M.glide = null;
  }
  function joyDeflect(x, y) {
    var dx = x - joyCx, dy = y - joyCy;
    var len = Math.hypot(dx, dy), max = 46;
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    knob.style.transform = "translate(" + dx + "px," + dy + "px)";
    M.joyX = dx / max; M.joyY = dy / max;
    M.glide = null;
    M.hinted = true; hint.classList.add("gone");
  }
  function endJoy() {
    joyId = null; joyTouchId = null; joyPointerId = null;
    M.joyOn = false; M.joyX = 0; M.joyY = 0;
    knob.style.transform = "";
    joy.style.left = "20px"; joy.style.top = "auto";
    joy.style.bottom = "calc(92px + env(safe-area-inset-bottom,0px))";
    if (!COARSE) joy.classList.remove("on");
  }
  joy.addEventListener("pointerdown", function (e) {
    e.preventDefault(); e.stopPropagation();
    if (!COARSE || joyClaimed()) return;
    joyId = e.pointerId; joyPointerId = e.pointerId;
    var jr = joy.getBoundingClientRect();
    startJoyAt(jr.left + jr.width / 2, jr.top + jr.height / 2);
    if (Math.hypot(e.clientX - joyCx, e.clientY - joyCy) > 4) joyDeflect(e.clientX, e.clientY);
  });
  glHost.addEventListener("pointerdown", function (e) {
    if (!COARSE || joyClaimed()) return;
    var r = view.getBoundingClientRect();
    var lx = e.clientX - r.left, ly = e.clientY - r.top;
    if (lx < r.width * 0.55 && ly > r.height * 0.22) {
      joyId = e.pointerId; joyPointerId = e.pointerId;
      startJoyAt(e.clientX, e.clientY);
    }
  }, true);
  window.addEventListener("pointermove", function (e) {
    if (joyId === null || e.pointerId !== joyId) return;
    joyDeflect(e.clientX, e.clientY);
  });
  function joyUp(e) { if (joyId === null || e.pointerId !== joyId) return; endJoy(); }
  window.addEventListener("pointerup", joyUp);
  window.addEventListener("pointercancel", joyUp);
  function findChangedTouch(e, id) {
    if (!e.changedTouches) return null;
    for (var i = 0; i < e.changedTouches.length; i++)
      if (e.changedTouches[i].identifier === id) return e.changedTouches[i];
    return null;
  }
  function claimTouch(t, cx, cy) {
    joyTouchId = t.identifier;
    startJoyAt(cx, cy);
    if (Math.hypot(t.clientX - joyCx, t.clientY - joyCy) > 4) joyDeflect(t.clientX, t.clientY);
  }
  joy.addEventListener("touchstart", function (e) {
    e.stopPropagation();
    if (!COARSE || joyClaimed()) return;
    var t = e.changedTouches && e.changedTouches[0];
    if (!t) return;
    var jr = joy.getBoundingClientRect();
    claimTouch(t, jr.left + jr.width / 2, jr.top + jr.height / 2);
  }, { passive: true });
  glHost.addEventListener("touchstart", function (e) {
    if (!COARSE || joyClaimed()) return;
    var t = e.changedTouches && e.changedTouches[0];
    if (!t) return;
    var r = view.getBoundingClientRect();
    var lx = t.clientX - r.left, ly = t.clientY - r.top;
    if (lx < r.width * 0.55 && ly > r.height * 0.22) claimTouch(t, t.clientX, t.clientY);
  }, { capture: true, passive: true });
  window.addEventListener("touchmove", function (e) {
    if (joyTouchId === null) return;
    var t = findChangedTouch(e, joyTouchId);
    if (!t) return;
    if (e.cancelable) e.preventDefault();
    joyDeflect(t.clientX, t.clientY);
  }, { passive: false });
  function joyTouchUp(e) {
    if (joyTouchId === null) return;
    if (!findChangedTouch(e, joyTouchId)) return;
    endJoy();
  }
  window.addEventListener("touchend", joyTouchUp);
  window.addEventListener("touchcancel", joyTouchUp);
}
function handleTap(cx, cy, t) {
  if (!renderer || !camera || detailIsOpen()) return;
  if (isDoubleTap(t || 0, cx, cy)) { /* double-tap: back to walking */
    if (M.focus) unfocusToWalk();
    else M.glide = null;
    return;
  }
  var rec = pickWork(cx, cy);
  if (!rec) { if (M.focus) unfocusToWalk(); return; }
  focusWork(rec, true, false); /* stage 1: glide only, no detail yet */
}
window.addEventListener("keydown", function (e) {
  if (!M.open) return;
  var k = (e.key || "").toLowerCase();
  if (k === "escape") {
    if (detailIsOpen() && window.ART_closeDetail) window.ART_closeDetail();
    else if (M.mapOpen) closeMap();
    else if (!panel.hidden) panel.hidden = true;
    else if (M.focus) unfocusToWalk();
    else closeMuseum();
    return;
  }
  M.keys[k] = true;
});
window.addEventListener("keyup", function (e) {
  if (!M.open) return;
  M.keys[(e.key || "").toLowerCase()] = false;
});
overlay.addEventListener("gesturestart", function (e) { e.preventDefault(); });
overlay.addEventListener("gesturechange", function (e) { e.preventDefault(); });
topBar.addEventListener("wheel", function (e) { e.preventDefault(); }, { passive: false });
[guideBtn, fsBtn, closeBtn, enterBtn, errBtn, mapCloseBtn, mapGoBtn].forEach(function (b) {
  b.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  b.addEventListener("touchstart", function (e) { e.stopPropagation(); }, { passive: true });
});
guideBtn.addEventListener("click", function () { panel.hidden = false; });
enterBtn.addEventListener("click", function () {
  panel.hidden = true;
  hint.classList.remove("gone");
});
closeBtn.addEventListener("click", function () { closeMuseum(); });
errBtn.addEventListener("click", function () { closeMuseum(); });

/* ---------------- fullscreen (common fs-swipe route) ---------------- */
var fsFallback = false;
function fsActive() { return !!(document.fullscreenElement || document.webkitFullscreenElement || fsFallback); }
function fsTouchIOS() {
  var p = navigator.platform || "", ua = navigator.userAgent || "";
  if (/iP(hone|ad|od)/.test(p) || /iP(hone|ad|od)/.test(ua)) return true;
  return p === "MacIntel" && (navigator.maxTouchPoints || 0) > 1;
}
function fsCoversVp(elm) {
  if (!elm) return false;
  var r = elm.getBoundingClientRect();
  var vv = window.visualViewport;
  var W = vv ? vv.width : window.innerWidth, H = vv ? vv.height : window.innerHeight;
  return r.width >= W - 8 && r.height >= H - 8 && Math.abs(r.left) <= 8 && Math.abs(r.top) <= 8;
}
function fsDisplayFull() { try { return !window.matchMedia || window.matchMedia("(display-mode: fullscreen)").matches; } catch (e) { return true; } }
function enterFsFallback() {
  if (fsFallback) return;
  fsFallback = true;
  overlay.classList.add("am-fs-fake");
  try { document.documentElement.classList.add("am-fs-lock"); } catch (e) {}
  onFsChange();
}
function exitFsFallback() {
  if (!fsFallback) return;
  fsFallback = false;
  overlay.classList.remove("am-fs-fake");
  overlay.style.width = ""; overlay.style.height = "";
  try { document.documentElement.classList.remove("am-fs-lock"); } catch (e) {}
  onFsChange();
}
function toggleFs() {
  try {
    if (fsFallback) { exitFsFallback(); }
    else if (document.fullscreenElement || document.webkitFullscreenElement) {
      toggleFs._n = (toggleFs._n || 0) + 1;
      var ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (ex) ex.call(document);
    } else if (fsTouchIOS()) {
      enterFsFallback();
    } else {
      var rq = overlay.requestFullscreen || overlay.webkitRequestFullscreen;
      if (rq) {
        var pr = rq.call(overlay);
        if (pr && pr.catch) pr.catch(function () { enterFsFallback(); });
        var attempt = (toggleFs._n = (toggleFs._n || 0) + 1);
        setTimeout(function () {
          if (toggleFs._n === attempt && M.open && !fsActive()) enterFsFallback();
        }, 450);
        setTimeout(function () {
          if (toggleFs._n === attempt && M.open && !fsFallback &&
              (document.fullscreenElement === overlay || document.webkitFullscreenElement === overlay) &&
              !(fsCoversVp(overlay) && fsDisplayFull())) {
            var ex2 = document.exitFullscreen || document.webkitExitFullscreen;
            try { if (ex2) ex2.call(document); } catch (e) {}
            enterFsFallback();
          }
        }, 800);
      } else enterFsFallback();
    }
  } catch (e) { enterFsFallback(); }
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
function exitFs() {
  if (fsFallback) { exitFsFallback(); return; }
  if (!fsActive()) return;
  try {
    var ex = document.exitFullscreen || document.webkitExitFullscreen;
    if (ex) ex.call(document);
  } catch (e) {}
}
function onFsChange() {
  M.fs = fsActive();
  fsBtn.innerHTML = M.fs ? SVG_FS_OUT : SVG_FS_IN;
  fsBtn.setAttribute("aria-label", tt(M.fs ? T.fullExit : T.full));
  onResize();
}
fsBtn.addEventListener("click", toggleFs);
document.addEventListener("fullscreenchange", onFsChange);
document.addEventListener("webkitfullscreenchange", onFsChange);

/* ---------------- loop / resize / open / close ---------------- */
var rafId = null, lastTs = 0, lastEra = "", texAcc = 0;
function onResize() {
  if (!renderer || !camera) return;
  var w = view.clientWidth, h = view.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", onResize);
window.addEventListener("orientationchange", function () { setTimeout(onResize, 120); });
if (window.visualViewport) window.visualViewport.addEventListener("resize", onResize);
function animate(ts) {
  if (!M.open) { rafId = null; return; }
  rafId = requestAnimationFrame(animate);
  var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
  lastTs = ts;
  var lg = curLang();
  if (lg !== M.lang) { M.lang = lg; applyTexts(); }
  if (M.glide) glideStep(ts);
  else if (M.orb) { /* orbitStep below owns the camera */ }
  else if (detailIsOpen()) { M.vx = 0; M.vz = 0; }
  else {
    var f = fwdVec();
    var rx = -f.z, rz = f.x;
    var tx = 0, tz = 0;
    if (M.joyOn) { tx += (f.x * -M.joyY + rx * M.joyX); tz += (f.z * -M.joyY + rz * M.joyX); }
    var sp = 3.4;
    if (M.keys["w"] || M.keys["arrowup"]) { tx += f.x; tz += f.z; }
    if (M.keys["s"] || M.keys["arrowdown"]) { tx -= f.x; tz -= f.z; }
    if (M.keys["a"] || M.keys["arrowleft"]) { tx -= rx; tz -= rz; }
    if (M.keys["d"] || M.keys["arrowright"]) { tx += rx; tz += rz; }
    var tl = Math.hypot(tx, tz);
    if (tl > 0.01) { tx = tx / Math.max(1, tl) * sp; tz = tz / Math.max(1, tl) * sp; }
    var k = 1 - Math.exp(-10 * dt);
    M.vx += (tx - M.vx) * k;
    M.vz += (tz - M.vz) * k;
    if (Math.abs(M.vx) > 0.001 || Math.abs(M.vz) > 0.001) moveBy(M.vx * dt, M.vz * dt);
  }
  if (M.orb && !M.glide) orbitStep(dt);
  else {
    camera.position.set(M.x, EYE + (M.lift || 0), M.z);
    camera.rotation.y = M.yaw;
    camera.rotation.x = 0;
  }
  updateMinimap();
  var s = segAt(M.z);
  if (s && s.era !== lastEra) { lastEra = s.era; refreshHud(); }
  texAcc += dt;
  if (texAcc > 0.35) { texAcc = 0; texTick(); }
  renderer.render(scene, camera);
  M.frames++;
  if (!M.fpsT) M.fpsT = ts;
  if (ts - M.fpsT >= 1000) {
    M.fps = Math.round(M.frames * 1000 / (ts - M.fpsT));
    window.__ART_MUSEUM__.fps = M.fps;
    M.frames = 0; M.fpsT = ts;
  }
  window.__ART_MUSEUM__.cam = { x: +M.x.toFixed(2), z: +M.z.toFixed(2), yaw: +M.yaw.toFixed(3) };
}
var savedScrollY = 0;
function openMuseum() {
  if (M.open) return;
  M.open = true;
  window.__ART_MUSEUM__.open = true;
  savedScrollY = window.scrollY || 0;
  document.body.style.overflow = "hidden";
  overlay.hidden = false;
  applyTexts();
  if (M.built) {
    panel.hidden = false;
    relocateDetail();
    onResize();
    lastTs = 0;
    if (!rafId) rafId = requestAnimationFrame(animate);
    return;
  }
  if (M.building) return;
  M.building = true;
  veil.hidden = false;
  loadThree(function (err) {
    M.building = false;
    if (err || !THREE) {
      veil.hidden = true;
      errMsg.textContent = tt(T.noWebgl);
      errVeil.hidden = false;
      return;
    }
    try {
      buildScene();
    } catch (e) {
      veil.hidden = true;
      errMsg.textContent = tt(T.noWebgl);
      errVeil.hidden = false;
      return;
    }
    M.built = true;
    veil.hidden = true;
    if (!M.open) return; /* closed while building: finish quietly */
    panel.hidden = false;
    relocateDetail();
    applyTexts();
    onResize();
    if (COARSE) joy.classList.add("on");
    lastTs = 0;
    if (!rafId) rafId = requestAnimationFrame(animate);
  });
}
function closeMuseum() {
  if (!M.open) return;
  if (detailIsOpen() && window.ART_closeDetail) window.ART_closeDetail();
  exitFs();
  restoreDetail();
  M.open = false;
  window.__ART_MUSEUM__.open = false;
  M.orb = null; M.pathGlide = null; M.glideLock = false; M.lift = 0;
  if (M.mapOpen) closeMap();
  overlay.hidden = true;
  panel.hidden = true;
  errVeil.hidden = true;
  document.body.style.overflow = "";
  try { window.scrollTo(0, savedScrollY); } catch (e) {}
  if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
}
var goBtn = document.getElementById("museumGo");
if (goBtn) goBtn.addEventListener("click", function () { openMuseum(); });
})();
