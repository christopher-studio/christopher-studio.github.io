/* ART — 世界のアート図鑑 app
   Data: window.ART_DATA.works[] — facts harvested from Wikidata/Commons (see RECORD). */
(function () {
"use strict";
var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
var LANG_NAMES = { ja: "日本語", en: "English", ko: "한국어", es: "Español", fr: "Français", zh: "中文（简体）", zht: "中文（繁體）", pt: "Português", de: "Deutsch", it: "Italiano" };
var UI = {
signature: { ja: "一つの作品を、十の学問で見る。", en: "One work of art, seen through ten fields of study.", ko: "하나의 작품을 열 가지 학문으로 보다.", es: "Una obra, vista a través de diez disciplinas.", fr: "Une œuvre, vue à travers dix disciplines.", zh: "一件作品，用十门学问来看。", zht: "一件作品，用十門學問來看。", pt: "Uma obra, vista por dez disciplinas.", de: "Ein Werk, durch zehn Wissenschaften gesehen.", it: "Un'opera, vista attraverso dieci discipline." },
appSub: { ja: "モナ・リザから考える人、富嶽三十六景まで。世界の名作を集めた壁と、作品ごとの多視点解説。", en: "From the Mona Lisa and The Thinker to Hokusai's Great Wave — a wall of world masterpieces, each read from many scholarly angles.", ko: "모나리자부터 생각하는 사람, 호쿠사이의 큰 파도까지. 세계 명작의 벽과 작품별 다각도 해설.", es: "De la Mona Lisa y El pensador a la gran ola de Hokusai: un muro de obras maestras con lecturas desde muchas disciplinas.", fr: "De la Joconde et du Penseur à la Grande Vague d'Hokusai : un mur de chefs-d'œuvre, chacun lu sous de nombreux angles.", zh: "从《蒙娜丽莎》《思想者》到葛饰北斋的《巨浪》——世界名作之墙，每件作品都有多学科解读。", zht: "從《蒙娜麗莎》《思想者》到葛飾北齋的《巨浪》——世界名作之牆，每件作品都有多學科解讀。", pt: "Da Mona Lisa e O Pensador à Grande Onda de Hokusai — uma parede de obras-primas, cada uma lida por vários ângulos.", de: "Von der Mona Lisa und dem Denker bis zu Hokusais Großer Welle — eine Wand der Weltmeisterwerke, jedes aus vielen Blickwinkeln gelesen.", it: "Dalla Gioconda e Il Pensatore alla Grande Onda di Hokusai — una parete di capolavori, ciascuno letto da molte angolazioni." },
appTitle: { ja: "STUDIO ART — 世界のアート図鑑", en: "STUDIO ART — World Art Atlas", ko: "STUDIO ART — 세계 미술 도감", es: "STUDIO ART — Atlas mundial de arte", fr: "STUDIO ART — Atlas mondial de l'art", zh: "STUDIO ART — 世界艺术图鉴", zht: "STUDIO ART — 世界藝術圖鑑", pt: "STUDIO ART — Atlas mundial de arte", de: "STUDIO ART — Weltatlas der Kunst", it: "STUDIO ART — Atlante mondiale dell'arte" },
reportLink: { ja: "報告・リクエスト", en: "Report / Request", ko: "보고·요청", es: "Informe / Solicitud", fr: "Signaler / Demander", zh: "报告·请求", zht: "報告·請求", pt: "Relatar / Pedir", de: "Melden / Wünschen", it: "Segnala / Richiedi" },
todayKicker: { ja: "今日の1枚", en: "Today's Piece", ko: "오늘의 작품", es: "La obra de hoy", fr: "L'œuvre du jour", zh: "今日作品", zht: "今日作品", pt: "Obra de hoje", de: "Werk des Tages", it: "L'opera di oggi" },
openDetail: { ja: "作品をひらく", en: "Open the work", ko: "작품 열기", es: "Abrir la obra", fr: "Ouvrir l'œuvre", zh: "打开作品", zht: "打開作品", pt: "Abrir a obra", de: "Werk öffnen", it: "Apri l'opera" },
searchPh: { ja: "作品名・作者名で検索（全言語対象）", en: "Search by title or artist (all languages)", ko: "작품명·작가명으로 검색 (전 언어)", es: "Buscar por título o artista (todos los idiomas)", fr: "Rechercher par titre ou artiste (toutes langues)", zh: "按作品名或作者搜索（所有语言）", zht: "按作品名或作者搜尋（所有語言）", pt: "Pesquisar por título ou artista (todos os idiomas)", de: "Nach Titel oder Künstler suchen (alle Sprachen)", it: "Cerca per titolo o artista (tutte le lingue)" },
grpCategory: { ja: "ジャンル", en: "Genre", ko: "장르", es: "Género", fr: "Genre", zh: "类别", zht: "類別", pt: "Gênero", de: "Gattung", it: "Genere" },
grpEra: { ja: "時代", en: "Era", ko: "시대", es: "Época", fr: "Époque", zh: "时代", zht: "時代", pt: "Época", de: "Epoche", it: "Epoca" },
grpRegion: { ja: "地域", en: "Region", ko: "지역", es: "Región", fr: "Région", zh: "地区", zht: "地區", pt: "Região", de: "Region", it: "Regione" },
grpSort: { ja: "並び順", en: "Sort order", ko: "정렬 순서", es: "Orden", fr: "Ordre de tri", zh: "排序", zht: "排序", pt: "Ordenação", de: "Sortierung", it: "Ordinamento" },
sortFame: { ja: "有名順", en: "Most famous", ko: "유명순", es: "Más famosos", fr: "Plus célèbres", zh: "知名度优先", zht: "知名度優先", pt: "Mais famosos", de: "Bekannteste zuerst", it: "Più famosi" },
sortYear: { ja: "時代順", en: "By era", ko: "시대순", es: "Por época", fr: "Par époque", zh: "按时代", zht: "按時代", pt: "Por época", de: "Nach Epoche", it: "Per epoca" },
all: { ja: "すべて", en: "All", ko: "전체", es: "Todo", fr: "Tout", zh: "全部", zht: "全部", pt: "Tudo", de: "Alle", it: "Tutto" },
countText: { ja: "件の作品", en: "works", ko: "점의 작품", es: "obras", fr: "œuvres", zh: "件作品", zht: "件作品", pt: "obras", de: "Werke", it: "opere" },
noHit: { ja: "条件に合う作品がありません。絞り込みを変えてみてください。", en: "No works match. Try changing the filters.", ko: "조건에 맞는 작품이 없습니다. 필터를 바꿔 보세요.", es: "Ninguna obra coincide. Cambia los filtros.", fr: "Aucune œuvre ne correspond. Modifiez les filtres.", zh: "没有符合条件的作品，请调整筛选。", zht: "沒有符合條件的作品，請調整篩選。", pt: "Nenhuma obra corresponde. Mude os filtros.", de: "Keine Werke gefunden. Filter ändern.", it: "Nessuna opera corrisponde. Cambia i filtri." },
mapTitle: { ja: "時代×地域マップ", en: "Era × Region Map", ko: "시대×지역 지도", es: "Mapa época × región", fr: "Carte époque × région", zh: "时代×地区地图", zht: "時代×地區地圖", pt: "Mapa época × região", de: "Karte: Epoche × Region", it: "Mappa epoca × regione" },
mapBasis: { ja: "配置の根拠：横軸＝制作年（現在からの年数の対数）、縦軸＝制作地の緯度、奥行き＝経度", en: "Placement: x = year made (log of years before present), y = latitude of origin, z = longitude", ko: "배치 근거: 가로축=제작 연도(현재로부터의 연수 로그), 세로축=제작지 위도, 깊이=경도", es: "Base: x = año de creación (log. de años hasta hoy), y = latitud de origen, z = longitud", fr: "Base : x = année de création (log des années écoulées), y = latitude d'origine, z = longitude", zh: "布局依据：横轴=创作年份（距今年数的对数），纵轴=创作地纬度，纵深=经度", zht: "佈局依據：橫軸=創作年份（距今年數的對數），縱軸=創作地緯度，縱深=經度", pt: "Base: x = ano de criação (log dos anos até hoje), y = latitude de origem, z = longitude", de: "Grundlage: x = Entstehungsjahr (Log. der Jahre bis heute), y = Breitengrad des Ursprungs, z = Längengrad", it: "Base: x = anno di creazione (log degli anni a oggi), y = latitudine d'origine, z = longitudine" },
mapTip: { ja: "ドラッグで回転 · 点をタップで詳細", en: "Drag to rotate · tap a point for details", ko: "드래그로 회전 · 점을 탭하면 상세", es: "Arrastra para girar · toca un punto", fr: "Glisser pour pivoter · toucher un point", zh: "拖动旋转 · 点按圆点看详情", zht: "拖動旋轉 · 點按圓點看詳情", pt: "Arraste para girar · toque num ponto", de: "Ziehen zum Drehen · Punkt antippen", it: "Trascina per ruotare · tocca un punto" },
fullscreen: { ja: "全画面", en: "Fullscreen", ko: "전체 화면", es: "Pantalla completa", fr: "Plein écran", zh: "全屏", zht: "全螢幕", pt: "Tela cheia", de: "Vollbild", it: "Schermo intero" },
back: { ja: "← 戻る", en: "← Back", ko: "← 뒤로", es: "← Atrás", fr: "← Retour", zh: "← 返回", zht: "← 返回", pt: "← Voltar", de: "← Zurück", it: "← Indietro" },
close: { ja: "閉じる ×", en: "Close ×", ko: "닫기 ×", es: "Cerrar ×", fr: "Fermer ×", zh: "关闭 ×", zht: "關閉 ×", pt: "Fechar ×", de: "Schließen ×", it: "Chiudi ×" },
zoomOpen: { ja: "拡大で見る", en: "View enlarged", ko: "확대해서 보기", es: "Ver ampliado", fr: "Voir en grand", zh: "放大查看", zht: "放大查看", pt: "Ver ampliado", de: "Vergrößert ansehen", it: "Vedi ingrandito" },
zoomHint: { ja: "スクロール／ピンチで拡大 · ドラッグで移動 · ダブルタップで元に戻す", en: "Scroll or pinch to zoom · drag to pan · double-tap to reset", ko: "스크롤/핀치로 확대 · 드래그로 이동 · 더블탭으로 초기화", es: "Rueda o pellizca para ampliar · arrastra para mover · doble toque para restablecer", fr: "Molette ou pincement pour zoomer · glisser pour déplacer · double toucher pour réinitialiser", zh: "滚动/双指缩放 · 拖动平移 · 双击复位", zht: "滾動/雙指縮放 · 拖動平移 · 雙擊復位", pt: "Role ou pinçe para ampliar · arraste para mover · toque duplo para repor", de: "Scrollen oder ziehen zum Zoomen · ziehen zum Verschieben · Doppeltippen setzt zurück", it: "Scorri o pizzica per zoomare · trascina per spostare · doppio tocco per reimpostare" },
museumGo: { ja: "美術館へ行く", en: "Go to the Art Museum", ko: "미술관으로 가기", es: "Ir al Museo de Arte", fr: "Aller au musée d'art", zh: "前往美术馆", zht: "前往美術館", pt: "Ir ao Museu de Arte", de: "Ins Kunstmuseum gehen", it: "Vai al Museo d'Arte" },
museumLine: { ja: "全115点が並ぶ回廊を歩く。時代を進むと、左にヨーロッパ、右にアジアの作品が現れる。", en: "Walk a corridor lined with all 115 works — Europe on your left, Asia on your right, era by era.", ko: "전 115점이 늘어선 회랑을 걷는다. 시대를 나아가면 왼쪽에 유럽, 오른쪽에 아시아 작품이 나타난다.", es: "Recorre un pasillo con las 115 obras: Europa a la izquierda, Asia a la derecha, época tras época.", fr: "Parcourez un couloir bordé des 115 œuvres : l'Europe à gauche, l'Asie à droite, époque après époque.", zh: "沿着陈列全部115件作品的回廊前行——左侧是欧洲，右侧是亚洲，一个时代接一个时代。", zht: "沿著陳列全部115件作品的回廊前行——左側是歐洲，右側是亞洲，一個時代接一個時代。", pt: "Percorra um corredor com as 115 obras: Europa à esquerda, Ásia à direita, época após época.", de: "Gehen Sie einen Gang mit allen 115 Werken entlang — Europa links, Asien rechts, Epoche für Epoche.", it: "Percorri un corridoio con tutte le 115 opere: Europa a sinistra, Asia a destra, epoca dopo epoca." },
museumCard: { ja: "所蔵館", en: "Holding museum", ko: "소장 박물관", es: "Museo que la conserva", fr: "Musée de conservation", zh: "收藏博物馆", zht: "收藏博物館", pt: "Museu que a conserva", de: "Aufbewahrendes Museum", it: "Museo che la conserva" },
museumCardBtn: { ja: "美術館カードで見る", en: "View the museum card", ko: "박물관 카드로 보기", es: "Ver la ficha del museo", fr: "Voir la fiche du musée", zh: "查看博物馆卡片", zht: "查看博物館卡片", pt: "Ver o cartão do museu", de: "Museumskarte ansehen", it: "Vedi la scheda del museo" },
lensTitle: { ja: "あらゆる視点", en: "Every Angle", ko: "모든 시점", es: "Todos los ángulos", fr: "Tous les angles", zh: "多重视角", zht: "多重視角", pt: "Todos os ângulos", de: "Alle Blickwinkel", it: "Ogni angolazione" },
lensNote: { ja: "この作品を、それぞれの学問の目で読む。", en: "This work, read through the eyes of each discipline.", ko: "이 작품을 각 학문의 눈으로 읽는다.", es: "Esta obra, leída con los ojos de cada disciplina.", fr: "Cette œuvre, lue avec les yeux de chaque discipline.", zh: "用每门学问的眼睛来读这件作品。", zht: "用每門學問的眼睛來讀這件作品。", pt: "Esta obra, lida com os olhos de cada disciplina.", de: "Dieses Werk, mit den Augen jeder Disziplin gelesen.", it: "Quest'opera, letta con gli occhi di ogni disciplina." },
related: { ja: "関連する作品", en: "Related works", ko: "관련 작품", es: "Obras relacionadas", fr: "Œuvres liées", zh: "相关作品", zht: "相關作品", pt: "Obras relacionadas", de: "Verwandte Werke", it: "Opere correlate" },
fArtist: { ja: "作者", en: "Artist", ko: "작가", es: "Artista", fr: "Artiste", zh: "作者", zht: "作者", pt: "Artista", de: "Künstler", it: "Artista" },
fYear: { ja: "制作年", en: "Year", ko: "제작 연도", es: "Año", fr: "Année", zh: "创作年份", zht: "創作年份", pt: "Ano", de: "Jahr", it: "Anno" },
fMedium: { ja: "技法・素材", en: "Medium / Material", ko: "기법·재료", es: "Técnica / Material", fr: "Technique / Matériau", zh: "技法·材料", zht: "技法·材料", pt: "Técnica / Material", de: "Technik / Material", it: "Tecnica / Materiale" },
fDims: { ja: "寸法", en: "Dimensions", ko: "크기", es: "Dimensiones", fr: "Dimensions", zh: "尺寸", zht: "尺寸", pt: "Dimensões", de: "Maße", it: "Dimensioni" },
fHolder: { ja: "所蔵", en: "Held at", ko: "소장", es: "Conservada en", fr: "Conservée à", zh: "收藏地", zht: "收藏地", pt: "Conservada em", de: "Aufbewahrt in", it: "Conservata a" },
fMovement: { ja: "様式・運動", en: "Style / Movement", ko: "양식·운동", es: "Estilo / Movimiento", fr: "Style / Mouvement", zh: "风格·流派", zht: "風格·流派", pt: "Estilo / Movimento", de: "Stil / Bewegung", it: "Stile / Movimento" },
imgCredit: { ja: "画像", en: "Image", ko: "이미지", es: "Imagen", fr: "Image", zh: "图片", zht: "圖片", pt: "Imagem", de: "Bild", it: "Immagine" },
srcNote: { ja: "作品の事実（作者・年・寸法・所蔵）は Wikidata の一意IDで照合し、画像は Wikimedia Commons 等の自由ライセンス画像を作品ごとに記録しています。", en: "Facts (artist, year, dimensions, holder) are verified against Wikidata's unique IDs; every image is a freely licensed image (Wikimedia Commons etc.) recorded per work.", ko: "작품 사실(작가·연도·크기·소장)은 Wikidata 고유 ID로 대조했고, 이미지는 작품마다 기록한 자유 라이선스 이미지입니다.", es: "Los datos (artista, año, dimensiones, colección) se verifican con los ID únicos de Wikidata; cada imagen es libre y está registrada por obra.", fr: "Les faits (artiste, année, dimensions, collection) sont vérifiés via les identifiants uniques Wikidata ; chaque image est libre et consignée par œuvre.", zh: "作品事实（作者、年份、尺寸、收藏）已用 Wikidata 唯一 ID 核对；每张图片均为自由许可并逐件记录。", zht: "作品事實（作者、年份、尺寸、收藏）已用 Wikidata 唯一 ID 核對；每張圖片均為自由授權並逐件記錄。", pt: "Os dados (artista, ano, dimensões, coleção) são verificados pelos IDs únicos da Wikidata; cada imagem é livre e registrada por obra.", de: "Fakten (Künstler, Jahr, Maße, Sammlung) sind über Wikidata-IDs geprüft; jedes Bild ist frei lizenziert und pro Werk verzeichnet.", it: "I dati (artista, anno, dimensioni, collezione) sono verificati tramite gli ID univoci di Wikidata; ogni immagine è libera e registrata per opera." }
};
var CATS = {
painting: { ja: "絵画", en: "Painting", ko: "회화", es: "Pintura", fr: "Peinture", zh: "绘画", zht: "繪畫", pt: "Pintura", de: "Malerei", it: "Pittura" },
sculpture: { ja: "彫刻", en: "Sculpture", ko: "조각", es: "Escultura", fr: "Sculpture", zh: "雕塑", zht: "雕塑", pt: "Escultura", de: "Skulptur", it: "Scultura" },
architecture: { ja: "建築", en: "Architecture", ko: "건축", es: "Arquitectura", fr: "Architecture", zh: "建筑", zht: "建築", pt: "Arquitetura", de: "Architektur", it: "Architettura" },
photography: { ja: "写真", en: "Photography", ko: "사진", es: "Fotografía", fr: "Photographie", zh: "摄影", zht: "攝影", pt: "Fotografia", de: "Fotografie", it: "Fotografia" },
print: { ja: "版画", en: "Prints", ko: "판화", es: "Grabado", fr: "Estampe", zh: "版画", zht: "版畫", pt: "Gravura", de: "Druckgrafik", it: "Stampa" },
craft: { ja: "工芸・デザイン", en: "Craft & Design", ko: "공예·디자인", es: "Artesanía y diseño", fr: "Artisanat et design", zh: "工艺·设计", zht: "工藝·設計", pt: "Artesanato e design", de: "Handwerk & Design", it: "Artigianato e design" }
};
var ERAS = [
["ancient", -99999, 499, { ja: "古代〜5世紀", en: "Ancient – 5th c.", ko: "고대~5세기", es: "Antigüedad – s. V", fr: "Antiquité – Ve s.", zh: "古代—5世纪", zht: "古代—5世紀", pt: "Antiguidade – séc. V", de: "Antike – 5. Jh.", it: "Antichità – V sec." }],
["medieval", 500, 1399, { ja: "中世 6–14世紀", en: "Medieval 6th–14th c.", ko: "중세 6~14세기", es: "Medieval s. VI–XIV", fr: "Médiéval VIe–XIVe s.", zh: "中世纪 6—14世纪", zht: "中世紀 6—14世紀", pt: "Medieval séc. VI–XIV", de: "Mittelalter 6.–14. Jh.", it: "Medioevo VI–XIV sec." }],
["renaissance", 1400, 1599, { ja: "ルネサンス 15–16世紀", en: "Renaissance 15th–16th c.", ko: "르네상스 15~16세기", es: "Renacimiento s. XV–XVI", fr: "Renaissance XVe–XVIe s.", zh: "文艺复兴 15—16世纪", zht: "文藝復興 15—16世紀", pt: "Renascimento séc. XV–XVI", de: "Renaissance 15.–16. Jh.", it: "Rinascimento XV–XVI sec." }],
["earlymodern", 1600, 1799, { ja: "近世 17–18世紀", en: "17th–18th c.", ko: "17~18세기", es: "s. XVII–XVIII", fr: "XVIIe–XVIIIe s.", zh: "17—18世纪", zht: "17—18世紀", pt: "Séc. XVII–XVIII", de: "17.–18. Jh.", it: "XVII–XVIII sec." }],
["c19", 1800, 1899, { ja: "19世紀", en: "19th century", ko: "19세기", es: "Siglo XIX", fr: "XIXe siècle", zh: "19世纪", zht: "19世紀", pt: "Século XIX", de: "19. Jahrhundert", it: "XIX secolo" }],
["c20", 1900, 1969, { ja: "20世紀前半", en: "1900–1969", ko: "1900~1969년", es: "1900–1969", fr: "1900–1969", zh: "1900—1969年", zht: "1900—1969年", pt: "1900–1969", de: "1900–1969", it: "1900–1969" }],
["contemporary", 1970, 2100, { ja: "現代 1970–", en: "Contemporary 1970–", ko: "현대 1970~", es: "Contemporáneo 1970–", fr: "Contemporain 1970–", zh: "当代 1970—", zht: "當代 1970—", pt: "Contemporâneo 1970–", de: "Gegenwart 1970–", it: "Contemporaneo 1970–" }]
];
var REGIONS = {
europe: { ja: "ヨーロッパ", en: "Europe", ko: "유럽", es: "Europa", fr: "Europe", zh: "欧洲", zht: "歐洲", pt: "Europa", de: "Europa", it: "Europa" },
asia: { ja: "アジア", en: "Asia", ko: "아시아", es: "Asia", fr: "Asie", zh: "亚洲", zht: "亞洲", pt: "Ásia", de: "Asien", it: "Asia" },
africa: { ja: "アフリカ", en: "Africa", ko: "아프리카", es: "África", fr: "Afrique", zh: "非洲", zht: "非洲", pt: "África", de: "Afrika", it: "Africa" },
americas: { ja: "アメリカ大陸", en: "Americas", ko: "아메리카", es: "América", fr: "Amériques", zh: "美洲", zht: "美洲", pt: "Américas", de: "Amerika", it: "Americhe" },
oceania: { ja: "オセアニア", en: "Oceania", ko: "오세아니아", es: "Oceanía", fr: "Océanie", zh: "大洋洲", zht: "大洋洲", pt: "Oceania", de: "Ozeanien", it: "Oceania" },
space: { ja: "宇宙", en: "Space", ko: "우주", es: "Espacio", fr: "Espace", zh: "太空", zht: "太空", pt: "Espaço", de: "Weltraum", it: "Spazio" }
};
var LENSES = {
history: { ja: "美術史の視点", en: "Art history", ko: "미술사의 시점", es: "Historia del arte", fr: "Histoire de l'art", zh: "美术史视角", zht: "美術史視角", pt: "História da arte", de: "Kunstgeschichte", it: "Storia dell'arte" },
material: { ja: "材料・技法の視点", en: "Materials & technique", ko: "재료·기법의 시점", es: "Materiales y técnica", fr: "Matériaux et technique", zh: "材料与技法视角", zht: "材料與技法視角", pt: "Materiais e técnica", de: "Material & Technik", it: "Materiali e tecnica" },
chemistry: { ja: "化学の視点", en: "Chemistry", ko: "화학의 시점", es: "Química", fr: "Chimie", zh: "化学视角", zht: "化學視角", pt: "Química", de: "Chemie", it: "Chimica" },
physics: { ja: "物理・光学の視点", en: "Physics & optics", ko: "물리·광학의 시점", es: "Física y óptica", fr: "Physique et optique", zh: "物理与光学视角", zht: "物理與光學視角", pt: "Física e óptica", de: "Physik & Optik", it: "Fisica e ottica" },
math: { ja: "数学の視点", en: "Mathematics", ko: "수학의 시점", es: "Matemáticas", fr: "Mathématiques", zh: "数学视角", zht: "數學視角", pt: "Matemática", de: "Mathematik", it: "Matematica" },
psychology: { ja: "心理学の視点", en: "Psychology", ko: "심리학의 시점", es: "Psicología", fr: "Psychologie", zh: "心理学视角", zht: "心理學視角", pt: "Psicologia", de: "Psychologie", it: "Psicologia" },
economics: { ja: "経済学の視点", en: "Economics", ko: "경제학의 시점", es: "Economía", fr: "Économie", zh: "经济学视角", zht: "經濟學視角", pt: "Economia", de: "Wirtschaft", it: "Economia" },
law: { ja: "法学の視点", en: "Law", ko: "법학의 시점", es: "Derecho", fr: "Droit", zh: "法学视角", zht: "法學視角", pt: "Direito", de: "Recht", it: "Diritto" },
religion: { ja: "宗教・神話の視点", en: "Religion & myth", ko: "종교·신화의 시점", es: "Religión y mito", fr: "Religion et mythe", zh: "宗教与神话视角", zht: "宗教與神話視角", pt: "Religião e mito", de: "Religion & Mythos", it: "Religione e mito" },
conservation: { ja: "保存科学の視点", en: "Conservation science", ko: "보존과학의 시점", es: "Ciencia de la conservación", fr: "Science de la conservation", zh: "保护科学视角", zht: "保存科學視角", pt: "Ciência da conservação", de: "Konservierungswissenschaft", it: "Scienza della conservazione" }
};
var LENS_ORDER = ["history", "material", "chemistry", "physics", "math", "psychology", "economics", "law", "religion", "conservation"];

var DATA = window.ART_DATA || { works: [] };
var works = DATA.works || [];
var byKey = {};
works.forEach(function (w) { byKey[w.key] = w; });

var lang = localStorage.getItem("art-lang") || "ja";
if (LANGS.indexOf(lang) < 0) lang = "ja";
function t(dict) { return (dict && (dict[lang] || dict.en || dict.ja)) || ""; }
function wt(w, field) { var d = w[field]; if (!d) return ""; return d[lang] || d.en || d.ja || ""; }
function ui(key) { return t(UI[key]); }

var state = { cat: "all", era: "all", region: "all", query: "", sort: "fame" };
var stack = []; // detail navigation stack of keys

function yearLabel(y) {
  if (y < 0) return (lang === "ja" ? "紀元前" + Math.abs(y) + "年頃" : "c. " + Math.abs(y) + " BCE");
  return (lang === "ja" ? y + "年頃" : "c. " + y);
}
function eraOf(y) { for (var i = 0; i < ERAS.length; i++) { if (y >= ERAS[i][1] && y <= ERAS[i][2]) return ERAS[i][0]; } return "ancient"; }

function applyStatic() {
  document.documentElement.lang = lang === "zht" ? "zh-Hant" : lang;
  document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = ui(el.getAttribute("data-i18n")); });
  document.querySelectorAll("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", ui(el.getAttribute("data-i18n-ph"))); });
  document.title = ui("appTitle");
}

function chipRow(el, items, current, cb) {
  el.innerHTML = "";
  items.forEach(function (it) {
    var b = document.createElement("button");
    b.className = "chip"; b.type = "button";
    b.setAttribute("aria-pressed", it.id === current ? "true" : "false");
    b.textContent = it.label;
    b.addEventListener("click", function () { cb(it.id); });
    el.appendChild(b);
  });
}
function renderChips() {
  var cats = [{ id: "all", label: ui("all") }].concat(Object.keys(CATS).map(function (c) { return { id: c, label: t(CATS[c]) }; }));
  chipRow(document.getElementById("catChips"), cats, state.cat, function (id) { state.cat = id; renderAll(); });
  var eras = [{ id: "all", label: ui("all") }].concat(ERAS.map(function (e) { return { id: e[0], label: t(e[3]) }; }));
  chipRow(document.getElementById("eraChips"), eras, state.era, function (id) { state.era = id; renderAll(); });
  var regs = [{ id: "all", label: ui("all") }].concat(Object.keys(REGIONS).map(function (r) { return { id: r, label: t(REGIONS[r]) }; }));
  chipRow(document.getElementById("regionChips"), regs, state.region, function (id) { state.region = id; renderAll(); });
  var sorts = [{ id: "fame", label: ui("sortFame") }, { id: "year", label: ui("sortYear") }];
  chipRow(document.getElementById("sortChips"), sorts, state.sort, function (id) { state.sort = id; renderWall(); });
}
function matches(w) {
  if (state.cat !== "all" && w.cat !== state.cat) return false;
  if (state.era !== "all" && eraOf(w.year) !== state.era) return false;
  if (state.region !== "all" && w.region !== state.region) return false;
  if (state.query) {
    var q = state.query.toLowerCase(), hay = "";
    ["title", "artist"].forEach(function (f) { var d = w[f] || {}; LANGS.forEach(function (l) { hay += " " + (d[l] || ""); }); });
    if (hay.toLowerCase().indexOf(q) < 0) return false;
  }
  return true;
}
function renderWall() {
  var wall = document.getElementById("wall");
  var list = works.filter(matches).slice().sort(function (a, b) {
    if (state.sort === "year") return a.year - b.year;
    var df = (b.fame || 0) - (a.fame || 0);
    if (df) return df;
    var dp = (b.famePv || 0) - (a.famePv || 0);
    if (dp) return dp;
    return a.key < b.key ? -1 : 1;
  });
  document.getElementById("countLine").textContent = list.length + " " + ui("countText");
  wall.innerHTML = "";
  if (!list.length) {
    var p = document.createElement("p"); p.className = "empty-note"; p.textContent = ui("noHit"); wall.appendChild(p); return;
  }
  list.forEach(function (w) {
    var b = document.createElement("button");
    b.className = "tile"; b.type = "button";
    var img = document.createElement("div"); img.className = "tile-img";
    img.style.backgroundImage = "url(" + w.img + ")";
    var cap = document.createElement("div"); cap.className = "tile-cap";
    var tt = document.createElement("p"); tt.className = "tile-title"; tt.textContent = wt(w, "title");
    var tm = document.createElement("p"); tm.className = "tile-meta";
    tm.textContent = wt(w, "artist") + " · " + yearLabel(w.year);
    cap.appendChild(tt); cap.appendChild(tm); b.appendChild(img); b.appendChild(cap);
    b.addEventListener("click", function () { openDetail(w.key, false); });
    wall.appendChild(b);
  });
}
function renderToday() {
  if (!works.length) return;
  var now = new Date();
  var seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  var w = works[seed % works.length];
  document.getElementById("todayImg").style.backgroundImage = "url(" + w.img + ")";
  document.getElementById("todayTitle").textContent = wt(w, "title");
  document.getElementById("todayMeta").textContent = wt(w, "artist") + " · " + yearLabel(w.year) + " · " + wt(w, "holder");
  document.getElementById("todaySum").textContent = wt(w, "summary");
  var keys = LENS_ORDER.filter(function (k) { return w.lenses && w.lenses[k]; });
  if (keys.length) {
    var lk = keys[seed % keys.length];
    document.getElementById("todayLensName").textContent = t(LENSES[lk]);
    document.getElementById("todayLensBody").textContent = (w.lenses[lk][lang] || w.lenses[lk].en || w.lenses[lk].ja || "");
  }
  document.getElementById("todayOpen").onclick = function () { openDetail(w.key, false); };
  document.getElementById("todayImg").onclick = function () { openDetail(w.key, false); };
}
function fact(labelKey, value) {
  if (!value) return "";
  return '<div class="fact"><dt>' + ui(labelKey) + '</dt><dd>' + value + "</dd></div>";
}
function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function openDetail(key, pushOnly) {
  var w = byKey[key]; if (!w) return;
  if (!pushOnly) { /* fresh open from wall */ }
  if (stack[stack.length - 1] !== key) stack.push(key);
  var d = document.getElementById("detail");
  var html = "";
  html += '<div class="d-hero"><img id="dImg" src="' + w.imgLg + '" alt="' + esc(wt(w, "title")) + '"></div>';
  html += '<div class="d-credit">' + ui("imgCredit") + ": " + esc(w.credit || "") + (w.license ? " · " + esc(w.license) : "") + (w.qid ? ' · Wikidata <a href="https://www.wikidata.org/wiki/' + w.qid + '" target="_blank" rel="noopener">' + w.qid + "</a>" : "") + "</div>";
  html += '<div class="d-head"><h2 class="d-title">' + esc(wt(w, "title")) + '</h2><p class="d-artist">' + esc(wt(w, "artist")) + "</p></div>";
  html += '<p class="d-sum">' + esc(wt(w, "summary")) + "</p>";
  html += '<dl class="facts">'
    + fact("fArtist", esc(wt(w, "artist")))
    + fact("fYear", esc(w.yearText || yearLabel(w.year)))
    + fact("fMedium", esc(wt(w, "medium")))
    + fact("fDims", esc(w.dims))
    + fact("fHolder", esc(wt(w, "holder")))
    + fact("fMovement", esc(wt(w, "movement")))
    + "</dl>";
  var musCard = window.ART_MUS_BY_WORK && window.ART_MUS_BY_WORK[w.key];
  if (musCard) {
    html += '<section class="lens-sec"><h3>' + ui("museumCard") + '</h3><div class="lens"><h4>' +
      esc(t(musCard.name)) + "</h4><p>" + esc(t(musCard.city) + " · " + t(musCard.country)) +
      '</p><p><button type="button" class="mus-card-btn" data-mus="' + musCard.key + '">' +
      ui("museumCardBtn") + "</button></p></div></section>";
  }
  var keys = LENS_ORDER.filter(function (k) { return w.lenses && w.lenses[k]; });
  if (keys.length) {
    html += '<section class="lens-sec"><h3>' + ui("lensTitle") + '</h3><p class="lens-note">' + ui("lensNote") + "</p>";
    keys.forEach(function (k) {
      var body = w.lenses[k][lang] || w.lenses[k].en || w.lenses[k].ja || "";
      html += '<div class="lens"><h4>' + t(LENSES[k]) + "</h4><p>" + esc(body) + "</p></div>";
    });
    html += "</section>";
  }
  var rel = works.filter(function (o) {
    return o.key !== w.key && (o.artistKey && o.artistKey === w.artistKey || eraOf(o.year) === eraOf(w.year) && o.cat === w.cat);
  }).slice(0, 8);
  if (rel.length) {
    html += (window.__flipArtHtml ? window.__flipArtHtml(w) : "");
    html += '<section class="lens-sec"><h3>' + ui("related") + '</h3><div class="rel-row">';
    rel.forEach(function (o) {
      html += '<button class="rel" data-key="' + o.key + '"><div class="rel-img" style="background-image:url(' + o.img + ')"></div><p>' + esc(wt(o, "title")) + "</p></button>";
    });
    html += "</div></section>";
  }
  document.getElementById("detailIn").innerHTML = html;
  document.getElementById("dBack").style.visibility = stack.length > 1 ? "visible" : "hidden";
  d.hidden = false; d.scrollTop = 0;
  document.body.style.overflow = "hidden";
  document.getElementById("dImg").addEventListener("click", function () { openZoom(w); });
  document.getElementById("dZoomBtn").onclick = function () { openZoom(w); };
  var mb = d.querySelector(".mus-card-btn");
  if (mb) mb.addEventListener("click", function () {
    if (window.ART_openCollItem) window.ART_openCollItem("mus", mb.getAttribute("data-mus"), w.key);
  });
  d.querySelectorAll(".rel").forEach(function (el) {
    el.addEventListener("click", function () { openDetail(el.getAttribute("data-key"), true); document.getElementById("detail").scrollTop = 0; });
  });
}
window.ART_openDetail = openDetail; // hook for globe.js (ART globe view, 2026-12-23)
function closeDetail() {
  stack = [];
  document.getElementById("detail").hidden = true;
  document.body.style.overflow = "";
}
document.getElementById("dClose").addEventListener("click", closeDetail);
document.getElementById("dBack").addEventListener("click", function () {
  if (stack.length > 1) { stack.pop(); var k = stack[stack.length - 1]; stack.pop(); openDetail(k, true); }
});
/* ---------- zoom viewer ---------- */
var zoomState = { scale: 1, x: 0, y: 0 };
function setZoomTransform() {
  var img = document.getElementById("zoomImg");
  img.style.transform = "translate(-50%,-50%) translate(" + zoomState.x + "px," + zoomState.y + "px) scale(" + zoomState.scale + ")";
}
function openZoom(w) {
  var z = document.getElementById("zoom");
  var img = document.getElementById("zoomImg");
  img.src = w.imgLg; document.getElementById("zoomTitle").textContent = wt(w, "title");
  zoomState = { scale: 1, x: 0, y: 0 }; setZoomTransform();
  z.hidden = false;
}
document.getElementById("zoomClose").addEventListener("click", function () { document.getElementById("zoom").hidden = true; });
(function initZoom() {
  var stage = document.getElementById("zoomStage");
  var pointers = {}, pinchD = 0, lastTap = 0;
  stage.addEventListener("wheel", function (e) {
    e.preventDefault();
    var f = e.deltaY < 0 ? 1.15 : 0.87;
    zoomState.scale = Math.min(12, Math.max(0.4, zoomState.scale * f)); setZoomTransform();
  }, { passive: false });
  stage.addEventListener("pointerdown", function (e) { pointers[e.pointerId] = { x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", function (e) {
    if (!pointers[e.pointerId]) return;
    var prev = pointers[e.pointerId]; pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pointers);
    if (ids.length === 1) { zoomState.x += e.clientX - prev.x; zoomState.y += e.clientY - prev.y; setZoomTransform(); }
    else if (ids.length === 2) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchD) { zoomState.scale = Math.min(12, Math.max(0.4, zoomState.scale * (d / pinchD))); setZoomTransform(); }
      pinchD = d;
    }
  });
  function up(e) { delete pointers[e.pointerId]; if (Object.keys(pointers).length < 2) pinchD = 0; }
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  stage.addEventListener("dblclick", function () { zoomState = { scale: 1, x: 0, y: 0 }; setZoomTransform(); });
})();
/* ---------- era x region map ---------- */
(function initMap() {
  var cv = document.getElementById("mapCanvas"), wrap = document.getElementById("mapWrap");
  var ctx = cv.getContext("2d");
  var rotY = 1.05, rotX = 0.5, dragging = false, moved = 0, lx = 0, ly = 0;
  /* Common map grammar state (2026-12-23): user zoom / pan over the
     auto-fit, flick inertia and double-tap reset, driven by one
     on-demand rAF loop (the map otherwise draws only on change). */
  var zoomS = 1, panX = 0, panY = 0;
  var ptrs2 = {}, pinchD2 = 0, pinchMid2 = null, lastVel = { y: 0, x: 0 }, lastTap2 = null;
  var anim2 = null, animMode = null, animT0 = 0, animFrom = null, animLast = 0;
  var HOME2 = { rotY: 1.05, rotX: 0.5 };
  function stopAnim() { if (anim2) { cancelAnimationFrame(anim2); anim2 = null; } animMode = null; }
  function startAnim(mode) {
    if (anim2) return;
    animMode = mode; animLast = 0;
    anim2 = requestAnimationFrame(animStep);
  }
  function animStep(ts) {
    anim2 = null;
    var dt = animLast ? Math.min(0.05, (ts - animLast) / 1000) : 0.016;
    animLast = ts;
    if (animMode === "inertia") {
      var dk = Math.exp(-3.2 * dt);
      lastVel.y *= dk; lastVel.x *= dk;
      rotY += lastVel.y * (dt * 60); rotX = Math.max(-1.2, Math.min(1.2, rotX + lastVel.x * (dt * 60)));
      draw();
      if (Math.hypot(lastVel.y, lastVel.x) > 0.00004) { anim2 = requestAnimationFrame(animStep); return; }
      animMode = null; return;
    }
    if (animMode === "reset" && animFrom) {
      var p = Math.min(1, (ts - animT0) / 600), e = p * p * (3 - 2 * p);
      rotY = animFrom.rotY + (animFrom.tRotY - animFrom.rotY) * e;
      rotX = animFrom.rotX + (HOME2.rotX - animFrom.rotX) * e;
      zoomS = animFrom.zoomS + (1 - animFrom.zoomS) * e;
      panX = animFrom.panX * (1 - e); panY = animFrom.panY * (1 - e);
      draw();
      if (p < 1) { anim2 = requestAnimationFrame(animStep); return; }
      animMode = null; animFrom = null; return;
    }
  }
  function startReset() {
    var twoPi = Math.PI * 2;
    var tRotY = HOME2.rotY + Math.round((rotY - HOME2.rotY) / twoPi) * twoPi;
    animFrom = { rotY: rotY, tRotY: tRotY, rotX: rotX, zoomS: zoomS, panX: panX, panY: panY };
    animT0 = performance.now();
    startAnim("reset");
  }
  function devScale() { var r = cv.getBoundingClientRect(); return r.width ? cv.width / r.width : 1; }
  function timeX(y) { var ago = Math.max(1, 2025 - y); return -Math.log10(ago); } // oldest ~-4.4 .. newest ~-1.1
  var raw = works.map(function (w) { return { w: w, tx: timeX(w.year), la: w.lat || 0, lo: w.lon || 0 }; });
  var txs = raw.map(function (p) { return p.tx; });
  var txMin = Math.min.apply(null, txs), txMax = Math.max.apply(null, txs);
  var pts = raw.map(function (p) {
    return { w: p.w,
      x: ((p.tx - txMin) / (txMax - txMin)) * 2.3 - 1.15,   // time: left = oldest, right = newest
      y: (p.la - 12) / 52,                                   // latitude centred on the data band
      z: p.lo / 155 };                                       // longitude
  });
  function resize() {
    var r = wrap.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = r.width * dpr; cv.height = r.height * dpr;
  }
  function draw() {
    var W = cv.width, H = cv.height; if (!W) return;
    ctx.clearRect(0, 0, W, H);
    var cy1 = Math.cos(rotY), sy1 = Math.sin(rotY), cx1 = Math.cos(rotX), sx1 = Math.sin(rotX);
    var proj = pts.map(function (p) {
      var x = p.x * cy1 - p.z * sy1, z = p.x * sy1 + p.z * cy1;
      var y = p.y * cx1 - z * sx1; z = p.y * sx1 + z * cx1;
      return { w: p.w, rx: x, ry: y, z: z };
    });
    // auto-fit: scale + centre the projected cloud inside the canvas at any rotation
    var mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9;
    proj.forEach(function (p) { mnx = Math.min(mnx, p.rx); mxx = Math.max(mxx, p.rx); mny = Math.min(mny, p.ry); mxy = Math.max(mxy, p.ry); });
    var fit = Math.min(W * 0.88 / Math.max(0.01, mxx - mnx), H * 0.8 / Math.max(0.01, mxy - mny));
    var ox = W / 2 - (mnx + mxx) / 2 * fit, oy = H / 2 + (mny + mxy) / 2 * fit;
    proj.forEach(function (p) { p.sx = ox + p.rx * fit; p.sy = oy - p.ry * fit; });
    // deterministic declutter: points seeded at their true data positions,
    // then minimally repelled (screen space) so every work stays visible/tappable.
    // Result is cached per (rotation, size) so dragging stays smooth.
    var cacheKey = rotY.toFixed(2) + ":" + rotX.toFixed(2) + ":" + W + "x" + H;
    var cached = cv._dcache && cv._dcache[cacheKey];
    if (cached) {
      proj.forEach(function (p, i) { p.sx = cached[i][0]; p.sy = cached[i][1]; });
    } else {
      var minD = 7 * (window.devicePixelRatio || 1);
      for (var it = 0; it < 160; it++) {
        var movedAny = false;
        for (var i = 0; i < proj.length; i++) {
          for (var j = i + 1; j < proj.length; j++) {
            var a = proj[i], b = proj[j];
            var dx = b.sx - a.sx, dy = b.sy - a.sy;
            var d2 = dx * dx + dy * dy;
            if (d2 < minD * minD) {
              var d = Math.sqrt(d2) || 0.01, push = (minD - d) / 2 + 0.1;
              var ux = dx / d, uy = dy / d;
              a.sx -= ux * push; a.sy -= uy * push; b.sx += ux * push; b.sy += uy * push;
              movedAny = true;
            }
          }
        }
        if (!movedAny) break;
      }
      // final pass: pull everything back inside the canvas with a small margin
      var bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
      proj.forEach(function (p) { bx0 = Math.min(bx0, p.sx); bx1 = Math.max(bx1, p.sx); by0 = Math.min(by0, p.sy); by1 = Math.max(by1, p.sy); });
      var mg = 10 * (window.devicePixelRatio || 1);
      var sc = Math.min(1, (W - 2 * mg) / Math.max(1, bx1 - bx0), (H - 2 * mg) / Math.max(1, by1 - by0));
      var ccx = (bx0 + bx1) / 2, ccy = (by0 + by1) / 2;
      proj.forEach(function (p) { p.sx = W / 2 + (p.sx - ccx) * sc; p.sy = H / 2 + (p.sy - ccy) * sc; });
      cv._dcache = {};
      cv._dcache[cacheKey] = proj.map(function (p) { return [p.sx, p.sy]; });
    }

    proj.sort(function (a, b) { return a.z - b.z; });
    /* user zoom / pan (common map grammar, 2026-12-23) ride on top
       of the auto-fit positions as a centre-anchored transform, so
       the declutter cache above is untouched */
    if (zoomS !== 1 || panX !== 0 || panY !== 0) {
      proj.forEach(function (p) {
        p.sx = W / 2 + (p.sx - W / 2) * zoomS + panX;
        p.sy = H / 2 + (p.sy - H / 2) * zoomS + panY;
      });
    }
    proj.forEach(function (p) {
      var r = Math.max(2.6, (p.z + 2.2) * 1.6) * (window.devicePixelRatio || 1) * 0.85;
      ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, 6.2832);
      ctx.fillStyle = "rgba(226,192,106,.78)"; ctx.fill();
      ctx.strokeStyle = "rgba(20,16,10,.8)"; ctx.stroke();
      p.r = r;
    });
    cv._proj = proj;
  }
  function frame() { resize(); draw(); }
  window.addEventListener("resize", frame);
  function pos(e) { var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr }; }
  cv.addEventListener("pointerdown", function (e) {
    stopAnim();
    ptrs2[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(ptrs2);
    if (ids.length === 2) {
      var a = ptrs2[ids[0]], b = ptrs2[ids[1]];
      pinchD2 = Math.hypot(a.x - b.x, a.y - b.y);
      pinchMid2 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      dragging = false; moved = 999; /* a pinch is never a tap */
    } else {
      dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; lastVel = { y: 0, x: 0 };
    }
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  });
  cv.addEventListener("pointermove", function (e) {
    if (!ptrs2[e.pointerId]) return;
    ptrs2[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(ptrs2);
    if (ids.length === 2) {
      var a = ptrs2[ids[0]], b = ptrs2[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      var mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      var ds = devScale(), r = cv.getBoundingClientRect();
      if (pinchD2 > 0 && d > 0) {
        /* focal pinch: zoom toward the pinch centre */
        var oldZ = zoomS;
        zoomS = Math.max(0.45, Math.min(3.5, zoomS * (d / pinchD2)));
        var mx = (mid.x - r.left) * ds, my = (mid.y - r.top) * ds;
        var f = zoomS / oldZ - 1;
        panX -= (mx - cv.width / 2 - panX) * f;
        panY -= (my - cv.height / 2 - panY) * f;
      }
      /* two-finger drag = pan */
      if (pinchMid2) { panX += (mid.x - pinchMid2.x) * ds; panY += (mid.y - pinchMid2.y) * ds; }
      pinchD2 = d; pinchMid2 = mid;
      draw();
      return;
    }
    if (!dragging) return;
    var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    rotY += dx * 0.0052; rotX = Math.max(-1.2, Math.min(1.2, rotX + dy * 0.0052));
    lastVel = { y: dx * 0.0052, x: dy * 0.0052 };
    draw();
  });
  function artUp(e) {
    var wasDragging = dragging && ptrs2[e.pointerId] && Object.keys(ptrs2).length === 1;
    delete ptrs2[e.pointerId];
    if (Object.keys(ptrs2).length < 2) { pinchD2 = 0; pinchMid2 = null; }
    if (!wasDragging) return;
    dragging = false;
    if (moved < 8) {
      /* double-tap = back to the default view (common map grammar,
         2026-12-23); a single tap on a point opens its detail */
      var now = e.timeStamp; /* event time, not handler time */
      if (lastTap2 && now - lastTap2.t < 320 && Math.hypot(e.clientX - lastTap2.x, e.clientY - lastTap2.y) < 48) {
        lastTap2 = null;
        startReset();
        return;
      }
      lastTap2 = { t: now, x: e.clientX, y: e.clientY };
      if (cv._proj) {
        var p = pos(e), best = null, bd = 24 * (window.devicePixelRatio || 1);
        cv._proj.forEach(function (q) { var d = Math.hypot(q.sx - p.x, q.sy - p.y); if (d < bd) { bd = d; best = q; } });
        if (best) openDetail(best.w.key, false);
      }
    } else if (Math.hypot(lastVel.y, lastVel.x) > 0.0006) {
      startAnim("inertia");
    }
  }
  cv.addEventListener("pointerup", artUp);
  cv.addEventListener("pointercancel", artUp);
  cv.addEventListener("wheel", function (e) {
    e.preventDefault();
    stopAnim();
    var ds = devScale(), r = cv.getBoundingClientRect();
    var oldZ = zoomS;
    zoomS = Math.max(0.45, Math.min(3.5, zoomS * (e.deltaY < 0 ? 1.12 : 0.89)));
    var mx = (e.clientX - r.left) * ds, my = (e.clientY - r.top) * ds;
    var f = zoomS / oldZ - 1;
    panX -= (mx - cv.width / 2 - panX) * f;
    panY -= (my - cv.height / 2 - panY) * f;
    draw();
  }, { passive: false });
  document.getElementById("mapFs").addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen(); else if (wrap.requestFullscreen) wrap.requestFullscreen();
    setTimeout(frame, 350);
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(frame, 120); });
  window.__artMapRedraw = frame;
  frame();
})();
/* ---------- boot ---------- */
function renderAll() { renderChips(); renderWall(); renderToday(); if (window.__artMapRedraw) window.__artMapRedraw(); }
var sel = document.getElementById("langSel");
LANGS.forEach(function (l) { var o = document.createElement("option"); o.value = l; o.textContent = LANG_NAMES[l]; sel.appendChild(o); });
sel.value = lang;
sel.addEventListener("change", function () {
  lang = sel.value; localStorage.setItem("art-lang", lang);
  applyStatic(); renderAll();
  if (stack.length) { var k = stack[stack.length - 1]; stack = []; openDetail(k, true); }
});
document.getElementById("searchBox").addEventListener("input", function (e) { state.query = e.target.value.trim(); renderWall(); });
applyStatic(); renderAll();
/* museum hooks (2026-12-23): the walkable museum (museum.js) reuses
   this page's detail view and language state verbatim. */
window.ART_openDetail = openDetail;
window.ART_closeDetail = closeDetail;
window.ART_getLang = function () { return lang; };
})();
