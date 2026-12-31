/* ART Museum — a walkable 3D gallery for the ART room (2026-12-23).
   Uniform square galleries on a 5 x 5 grid, holding all 115
   works (owner, 2026-12-23: lay the art museum out the way
   the PHOTOS museum is laid out — same-size square rooms in
   a grid, one theme per room, the whole plan near-square).
   Placement basis (shown in the entrance panel): the galleries are
   visited by era, oldest first; Europe hangs on the west wall and
   wraps onto the west half of the north wall, Asia mirrors it on
   the east, and each era's side gallery holds the other regions —
   Africa, the Americas, Oceania, Space. Paintings / prints / photographs hang
   framed at close to real size where dimension data exists (height
   from the recorded dims, width from the image's own aspect, capped
   to the room); works without usable dims use a genre-standard
   size. Sculpture, architecture and craft have no real 3D models,
   so they are shown honestly as photo panels with a pedestal in
   front — never as fabricated solids.
   Movement grammar: a drag anywhere off the stick looks around
   like a game — horizontal yaws, vertical pitches (clamped to
   ±88°) — on touch and mouse alike; the virtual stick (dual
   pointer+touch claim paths) walks, based on the yaw heading so
   pitch never breaks movement; wheel dollies, tap glides to a
   work and opens this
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
basis: { ja: "配置の根拠：展示室はすべて同じ大きさの正方形で、格子状に並び、館全体もほぼ正方形の平面に収まります。各室のテーマは「時代×地域」で、時代の古い順に巡ります。隣り合う部屋とは共有する壁の中央の出入口でつながり、どこからでも全室を歩いて回れます。入口ロビーは南側の2室分の広さです。", en: "How the museum is laid out: every gallery is the same square size, arranged in a grid, and the whole building fits into a roughly square plan. Each room has one theme — an era crossed with a region — and the rooms are visited oldest first. Neighbouring rooms connect through a doorway centred on their shared wall, so every room can be reached on foot from anywhere. The entrance lobby spans two cells on the south side.", ko: "배치의 근거: 전시실은 모두 같은 크기의 정사각형이며 격자로 배열되고, 건물 전체도 거의 정사각형 평면에 들어갑니다. 각 방의 주제는 '시대 × 지역'이며, 시대 순으로 둘러봅니다. 이웃한 방은 공유하는 벽 중앙의 출입구로 이어져 어디서든 걸어서 모든 방에 닿을 수 있습니다. 입구 로비는 남쪽 두 칸 넓이입니다.", es: "Cómo está organizado el museo: todas las salas son cuadrados del mismo tamaño, dispuestos en cuadrícula, y todo el edificio cabe en una planta casi cuadrada. Cada sala tiene un tema —una época cruzada con una región— y se recorren de la más antigua a la más reciente. Las salas vecinas se comunican por una puerta centrada en la pared compartida, así que se puede llegar a pie a todas desde cualquier punto. El vestíbulo de entrada ocupa dos celdas en el lado sur.", fr: "Comment le musée est organisé : toutes les salles sont des carrés de même taille, disposés en grille, et l'ensemble du bâtiment tient dans un plan presque carré. Chaque salle a un thème — une époque croisée avec une région — et l'on visite de la plus ancienne à la plus récente. Les salles voisines communiquent par une porte centrée sur le mur partagé, si bien que toutes sont accessibles à pied depuis partout. Le hall d'entrée couvre deux cellules côté sud.", zh: "布局依据：所有展厅都是同样大小的正方形，呈网格状排列，整座建筑收纳在近乎正方形的平面内。每个展厅有一个主题——“时代×地区”，按时代从古到今参观。相邻展厅由共用墙中央的门连通，从任何地方都能步行到达所有展厅。入口大厅位于南侧，占两格的宽度。", zht: "佈局依據：所有展廳都是同樣大小的正方形，呈網格狀排列，整座建築收納在近乎正方形的平面內。每個展廳有一個主題——「時代×地區」，按時代從古到今參觀。相鄰展廳由共用牆中央的門連通，從任何地方都能步行到達所有展廳。入口大廳位於南側，佔兩格的寬度。", pt: "Como o museu está organizado: todas as salas são quadrados do mesmo tamanho, dispostos em grelha, e todo o edifício cabe numa planta quase quadrada. Cada sala tem um tema — uma época cruzada com uma região — e percorrem-se da mais antiga à mais recente. As salas vizinhas ligam-se por uma porta centrada na parede partilhada, pelo que se pode chegar a pé a todas a partir de qualquer ponto. O saguão de entrada ocupa duas células no lado sul.", de: "So ist das Museum aufgebaut: Alle Säle sind gleich große Quadrate, in einem Raster angeordnet, und das ganze Gebäude passt in einen annähernd quadratischen Grundriss. Jeder Saal hat ein Thema — eine Epoche kombiniert mit einer Region — und man durchschreitet sie von der ältesten zur jüngsten. Benachbarte Säle sind durch eine Tür in der Mitte der gemeinsamen Wand verbunden, sodass jeder Saal von überall zu Fuß erreichbar ist. Die Eingangshalle erstreckt sich über zwei Zellen auf der Südseite.", it: "Come è organizzato il museo: tutte le sale sono quadrati della stessa dimensione, disposti a griglia, e l'intero edificio sta in una pianta quasi quadrada. Ogni sala ha un tema — un'epoca incrociata con una regione — e si percorrono dalla più antica alla più recente. Le sale vicine sono collegate da una porta centrata sulla parete condivisa, così ogni sala è raggiungibile a piedi da qualsiasi punto. L'atrio d'ingresso occupa due celle sul lato sud." },
pedestalNote: { ja: "彫刻・建築・工芸は、実物の3Dデータが公開されている作品はそのデータで立体展示し、公開されていない作品は台座と実物写真のパネルで展示している。", en: "Sculptures, architecture and craft works with published 3D data of the real object are shown as 3D models; works without published 3D data are shown as photo panels on pedestals.", ko: "조각·건축·공예는 실물의 3D 데이터가 공개된 작품은 그 데이터로 입체 전시하고, 공개되지 않은 작품은 받침대와 실물 사진 패널로 전시합니다.", es: "Las esculturas, la arquitectura y la artesanía con datos 3D publicados del objeto real se muestran como modelos 3D; las obras sin datos 3D publicados se muestran como paneles fotográficos sobre pedestales.", fr: "Les sculptures, l'architecture et l'artisanat dont les données 3D de l'objet réel sont publiées sont présentés en modèles 3D ; les œuvres sans données 3D publiées sont présentées en panneaux photo sur socles.", zh: "雕塑、建筑与工艺作品中，已公开真实物体3D数据的以3D模型立体展示；未公开3D数据的作品以基座加实物照片面板展示。", zht: "雕塑、建築與工藝作品中，已公開真實物體3D數據的以3D模型立體展示；未公開3D數據的作品以基座加實物照片面板展示。", pt: "Esculturas, arquitetura e artesanato com dados 3D publicados do objeto real são exibidos como modelos 3D; obras sem dados 3D publicados são exibidas como painéis fotográficos sobre pedestais.", de: "Skulpturen, Architektur und Kunsthandwerk mit veröffentlichten 3D-Daten des realen Objekts werden als 3D-Modelle gezeigt; Werke ohne veröffentlichte 3D-Daten werden als Fototafeln auf Sockeln gezeigt.", it: "Sculture, architettura e artigianato con dati 3D pubblicati dell'oggetto reale sono mostrati come modelli 3D; le opere senza dati 3D pubblicati sono mostrate come pannelli fotografici su piedistalli." },
how: { ja: "歩き方：左のスティックで歩き、スティックをいっぱいに倒すと速歩き、右のボタン長押しでダッシュ、丸ボタンでジャンプ。作品をタップすると近づき、もう一度タップで詳細。空の床をタップで歩行に戻ります。全体マップで部屋と作品を選んで移動もできます。画面の右側をドラッグすると、上下左右を見回せます。", en: "How to walk: left stick to move; push it fully for a brisk pace, hold the right button to dash, tap the round button to jump. Tap a work to approach it, tap again for details. Tap empty floor to walk again. The full map lets you pick a room or a work and glide there.Drag on the right side of the screen to look up, down and around.", ko: "걷는 법: 왼쪽 스틱으로 이동, 스틱을 끝까지 밀면 빠르게 걷고, 오른쪽 버튼을 누르고 있으면 대시, 둥근 버튼으로 점프. 작품을 탭하면 다가가고, 다시 탭하면 상세 정보. 빈 바닥을 탭하면 걷기로 돌아갑니다. 전체 지도에서 방과 작품을 골라 이동할 수도 있습니다.화면 오른쪽을 드래그하면 위아래와 주변을 둘러볼 수 있습니다.", es: "Cómo caminar: palanca izquierda para moverte; empújala del todo para andar rápido, mantén el botón derecho para correr y toca el botón redondo para saltar. Toca una obra para acercarte y otra vez para ver los detalles. Toca el suelo vacío para volver a caminar. El mapa completo permite elegir una sala o una obra y deslizarte hasta allí.Arrastra en el lado derecho de la pantalla para mirar arriba, abajo y alrededor.", fr: "Comment marcher : stick gauche pour avancer ; poussé à fond, marche rapide ; bouton droit maintenu pour sprinter, bouton rond pour sauter. Touchez une œuvre pour vous en approcher, touchez-la à nouveau pour les détails. Touchez le sol vide pour remarcher. La carte complète permet de choisir une salle ou une œuvre et d'y glisser.Faites glisser sur le côté droit de l'écran pour regarder en haut, en bas et autour.", zh: "行走方式：左摇杆移动；推满为快走，按住右侧按钮冲刺，点圆形按钮跳跃。点作品可走近，再点查看详情。点空地板恢复行走。在全馆地图中也可选择房间或作品滑行前往。拖动屏幕右侧可环视上下左右。", zht: "行走方式：左搖桿移動；推滿為快走，按住右側按鈕衝刺，點圓形按鈕跳躍。點作品可走近，再點查看詳情。點空地板恢復行走。在全館地圖中也可選擇房間或作品滑行前往。拖動屏幕右側可環視上下左右。", pt: "Como caminhar: manípulo esquerdo para andar; empurre totalmente para andar rápido, segure o botão direito para correr e toque no botão redondo para saltar. Toque numa obra para se aproximar e outra vez para os detalhes. Toque no chão vazio para voltar a andar. O mapa completo permite escolher uma sala ou uma obra e deslizar até lá.Arraste no lado direito da tela para olhar para cima, para baixo e ao redor.", de: "So geht's: linker Stick zum Gehen; ganz durchgedrückt schnelles Gehen, rechte Taste gedrückt halten zum Sprinten, runde Taste zum Springen. Ein Werk antippen, um heranzugehen, noch einmal für Details. Auf leeren Boden tippen, um weiterzugehen. Auf der Gesamtkarte Raum oder Werk wählen und dorthin gleiten.Ziehen auf der rechten Bildschirmseite, um dich nach oben, unten und umher umzusehen.", it: "Come camminare: stick sinistro per muoverti; spinto a fondo, passo svelto; tieni premuto il pulsante destro per scattare, tocca il pulsante rotondo per saltare. Tocca un'opera per avvicinarti, toccala di nuovo per i dettagli. Tocca il pavimento vuoto per tornare a camminare. La mappa completa permette di scegliere una sala o un'opera e scivolare fin lì.Trascina sul lato destro dello schermo per guardare in alto, in basso e intorno." },
enter: { ja: "入る", en: "Enter", ko: "들어가기", es: "Entrar", fr: "Entrer", zh: "进入", zht: "進入", pt: "Entrar", de: "Betreten", it: "Entra" },
guide: { ja: "ご案内", en: "Guide", ko: "안내", es: "Guía", fr: "Guide", zh: "导览", zht: "導覽", pt: "Guia", de: "Führung", it: "Guida" },
close: { ja: "閉じる", en: "Close", ko: "닫기", es: "Cerrar", fr: "Fermer", zh: "关闭", zht: "關閉", pt: "Fechar", de: "Schließen", it: "Chiudi" },
full: { ja: "全画面", en: "Fullscreen", ko: "전체 화면", es: "Pantalla completa", fr: "Plein écran", zh: "全屏", zht: "全螢幕", pt: "Tela cheia", de: "Vollbild", it: "Schermo intero" },
fullExit: { ja: "全画面を終了", en: "Exit fullscreen", ko: "전체 화면 종료", es: "Salir de pantalla completa", fr: "Quitter le plein écran", zh: "退出全屏", zht: "退出全螢幕", pt: "Sair da tela cheia", de: "Vollbild beenden", it: "Esci da schermo intero" },
preparing: { ja: "開館準備中…", en: "Preparing the galleries…", ko: "개관 준비 중…", es: "Preparando las salas…", fr: "Préparation des salles…", zh: "正在布展…", zht: "正在佈展…", pt: "A preparar as salas…", de: "Säle werden vorbereitet…", it: "Preparazione delle sale…" },
noWebgl: { ja: "この端末では3D表示（WebGL）が使えないため、美術館に入れません。", en: "This device cannot use 3D (WebGL), so the museum cannot open.", ko: "이 기기에서는 3D(WebGL)를 사용할 수 없어 미술관에 들어갈 수 없습니다.", es: "Este dispositivo no puede usar 3D (WebGL), así que el museo no puede abrir.", fr: "Cet appareil ne peut pas utiliser la 3D (WebGL) : le musée ne peut pas ouvrir.", zh: "此设备无法使用3D（WebGL），美术馆无法开放。", zht: "此裝置無法使用3D（WebGL），美術館無法開放。", pt: "Este dispositivo não pode usar 3D (WebGL), por isso o museu não pode abrir.", de: "Dieses Gerät kann kein 3D (WebGL) nutzen, daher kann das Museum nicht öffnen.", it: "Questo dispositivo non può usare il 3D (WebGL), quindi il museo non può aprire." },
worksWord: { ja: "点", en: "works", ko: "점", es: "obras", fr: "œuvres", zh: "件", zht: "件", pt: "obras", de: "Werke", it: "opere" },
otherRegions: { ja: "その他の地域", en: "Other regions", ko: "기타 지역", es: "Otras regiones", fr: "Autres régions", zh: "其他地区", zht: "其他地區", pt: "Outras regiões", de: "Andere Regionen", it: "Altre regioni" },
exitLine: { ja: "美術館の終わり — 歩いてきた順路の向こうに、入口ロビーがあります", en: "The end of the museum — the entrance lobby lies back along the way you came", ko: "미술관의 끝 — 걸어온 길 너머에 입구 로비가 있습니다", es: "El final del museo: el vestíbulo de entrada queda volviendo por donde viniste", fr: "La fin du musée — le hall d'entrée se trouve en revenant sur vos pas", zh: "美术馆的尽头——沿来路回去便是入口大厅", zht: "美術館的盡頭——沿來路回去便是入口大廳", pt: "O fim do museu — o saguão de entrada fica voltando pelo caminho percorrido", de: "Das Ende des Museums — die Eingangshalle liegt den Weg zurück, den du gekommen bist", it: "La fine del museo: l'atrio d'ingresso si raggiunge tornando sui propri passi" },
exitWord: { ja: "出口", en: "EXIT", ko: "출구", es: "SALIDA", fr: "SORTIE", zh: "出口", zht: "出口", pt: "SAÍDA", de: "AUSGANG", it: "USCITA" },
tapDetail: { ja: "タップで詳細", en: "Tap for details", ko: "탭하면 상세", es: "Toca para ver detalles", fr: "Touchez pour les détails", zh: "点按查看详情", zht: "點按查看詳情", pt: "Toque para detalhes", de: "Tippen für Details", it: "Tocca per i dettagli" },
hintShort: { ja: "ドラッグで見回す · 作品をタップ", en: "Drag to look · tap a work", ko: "드래그로 둘러보기 · 작품 탭", es: "Arrastra para mirar · toca una obra", fr: "Glissez pour regarder · touchez une œuvre", zh: "拖动环视 · 点按作品", zht: "拖動環視 · 點按作品", pt: "Arraste para olhar · toque numa obra", de: "Ziehen zum Umsehen · Werk antippen", it: "Trascina per guardarti intorno · tocca un'opera" },
howTitle: { ja: "歩き方", en: "How to walk", ko: "걷는 법", es: "Cómo caminar", fr: "Comment marcher", zh: "如何行走", zht: "如何行走", pt: "Como caminhar", de: "So geht es", it: "Come camminare" },
dirTitle: { ja: "展示室のご案内", en: "Gallery guide", ko: "전시실 안내", es: "Guía de salas", fr: "Plan des salles", zh: "展厅指南", zht: "展廳指南", pt: "Guia de salas", de: "Saalplan", it: "Guida alle sale" },
mapTitle: { ja: "館内マップ", en: "Museum map", ko: "관내 지도", es: "Mapa del museo", fr: "Plan du musée", zh: "馆内地图", zht: "館內地圖", pt: "Mapa do museu", de: "Museumsplan", it: "Mappa del museo" },
mapGo: { ja: "ここへ行く", en: "Go here", ko: "여기로 가기", es: "Ir aquí", fr: "Aller ici", zh: "去这里", zht: "去這裡", pt: "Ir para cá", de: "Hierhin gehen", it: "Vai qui" },
mapToWork: { ja: "この作品の前へ", en: "Go to this work", ko: "이 작품 앞으로", es: "Ir a esta obra", fr: "Aller à cette œuvre", zh: "前往这件作品", zht: "前往這件作品", pt: "Ir para esta obra", de: "Zu diesem Werk", it: "Vai a quest'opera" },
mapHint: { ja: "作品の点、部屋の中心、行きたい場所をタップ", en: "Tap a work's dot, a room's centre, or a spot you want to visit", ko: "작품의 점, 방의 중심, 가고 싶은 장소를 탭", es: "Toca el punto de una obra, el centro de una sala o un lugar", fr: "Touchez le point d'une œuvre, le centre d'une salle ou un lieu", zh: "点按作品的圆点、房间的中心或想去的位置", zht: "點按作品的圓點、房間的中心或想去的位置", pt: "Toque no ponto de uma obra, no centro de uma sala ou num local", de: "Tippen Sie auf einen Werkpunkt, eine Raummitte oder einen Ort", it: "Tocca il punto di un'opera, il centro di una sala o un luogo" },
mapSpot: { ja: "館内のこの場所", en: "This spot in the museum", ko: "관내의 이 장소", es: "Este lugar del museo", fr: "Cet endroit du musée", zh: "馆内的这个位置", zht: "館內的這個位置", pt: "Este lugar do museu", de: "Diese Stelle im Museum", it: "Questo punto del museo" },
mapCentre: { ja: "部屋の中心", en: "Room centre", ko: "방의 중심", es: "Centro de la sala", fr: "Centre de la salle", zh: "房间中心", zht: "房間中心", pt: "Centro da sala", de: "Raummitte", it: "Centro della sala" },
dash: { ja: "ダッシュ", en: "Dash", ko: "대시", es: "Correr", fr: "Courir", zh: "疾跑", zht: "疾跑", pt: "Correr", de: "Sprinten", it: "Scatto" },
jump: { ja: "ジャンプ", en: "Jump", ko: "점프", es: "Saltar", fr: "Sauter", zh: "跳跃", zht: "跳躍", pt: "Saltar", de: "Springen", it: "Salta" },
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
   The PHOTOS grammar (owner, 2026-12-23): every gallery is
   the same 16 m square, the squares sit in a 5 x 5 grid, and
   the entrance lobby is a merged double cell on the south
   row, so the whole footprint is about as wide as it is
   deep. One theme per room: an era crossed with a region
   group (Europe / Asia / other regions), rooms visited
   oldest first, works in year order inside a room. Doors
   sit centred on every shared wall (an enfilade grid), so
   the room graph is fully connected. Rooms, doors and
   placements below are the single source of truth: the 3D
   builder, the collision union, the glide router and both
   maps all read them. Paintings / prints / photographs hang
   framed at close to real size where dimension data exists
   (height from the recorded dims, width from the image's own
   aspect, capped to the room); works without usable dims use
   a genre-standard size. Sculpture, architecture and craft
   have no real 3D models unless published scan data exists
   (models3d.js), so they are shown honestly as photo panels
   with a pedestal in front — never as fabricated solids. */
var WALLH = 4.4, EYE = 1.6, LOBBY = 8;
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
var rooms = [];       /* {id, era, region, kind:'lobby'|'hall'|'annex', x0, x1, zN, zS, hub:{x,z}, eraFirst, side} */
var doors = [];       /* {a, b (room indices), axis:'x'|'z', at (plane), c (centre along), w} */
var placements = [];  /* {w, era, room, side, kind, src, dw, dh, x, y, z, rotY, nx, nz, plate, ped, view} */
var pedColliders = []; /* {x, z} — square, half 0.54 */
var furniture = [];    /* {kind, x, z, rotY} — gallery furniture from buildLayout */
var furnColliders = []; /* {x, z, hx, hz} — furniture collider rects */
var segments = [];     /* per-era compat {era, z0, z1, count} for the guide + HUD */
var PLANB = { x0: 0, x1: 0, zN: 0, zS: 0 };
/* map projection (owner decision 2026-12-25): north is UP. The world
   runs north = -z, so the 2D map's y is z - PLANB.zN (not -z, which put
   north at the bottom). Every map-space y goes through mapY(). */
function mapY(z) { return z - PLANB.zN; }
var SPAWN = { x: 0, z: 6.5 };   /* visitor spawn; buildLayout sets it to the lobby */

function slotWOf(s) { return s.kind === "wall" ? s.w + 0.55 : Math.max(s.w, 0.9) + 0.5; }
/* Lay a list of works along a chain of walls. Each wall:
   {len, blocked:[[a,b],...]} in wall-local metres measured
   from the wall's start corner; a work's slot starts no
   earlier than `start` and its panel must end by len - `end`.
   Blocked intervals (doorways) are skipped with the panel
   span. Returns [{w, s, wall, center, slotEnd}] or null when
   the chain cannot hold the list. The slot rhythm matches the
   old corridor: slot = panel + 0.55, then a 0.65 gap in which
   the nameplate sits. */
function runSlots(list, walls, start, end) {
  var out = [], wi = 0, cur = start;
  for (var i = 0; i < list.length; i++) {
    var w = list[i], s = dispSize(w), sw = slotWOf(s), done = false;
    while (wi < walls.length && !done) {
      var wall = walls[wi], pos = cur, guard = 0;
      while (guard++ < 30) {
        var hit = null;
        (wall.blocked || []).forEach(function (b) {
          if (pos < b[1] && pos + s.w > b[0]) hit = b;
        });
        if (!hit) break;
        pos = Math.max(pos, hit[1]);
      }
      if (pos + sw <= wall.len - end + 0.0001) {
        out.push({ w: w, s: s, wall: wi, center: pos + s.w / 2 });
        cur = pos + sw + 0.65;
        done = true;
      } else { wi++; cur = start; }
    }
    if (!done) return null;
  }
  return out;
}
/* wall geometry for placement: (px,pz) start corner on the
   wall plane, (dx,dz) advance direction, (nx,nz) inward normal */
function emit(rec, g, room, side, blocked) {
  var s = rec.s;
  var cx = g.px + g.dx * rec.center, cz = g.pz + g.dz * rec.center;
  /* panels stand 0.14 off the wall plane: the walls are
     0.18-thick boxes (inner face at 0.09), so the old
     corridor's 0.08 offset would bury the panel inside
     the wall box */
  var x = cx + g.nx * 0.14, z = cz + g.nz * 0.14;
  var rotY = Math.atan2(g.nx, g.nz);
  var y = s.kind === "wall"
    ? Math.min(Math.max(1.72, s.h / 2 + 0.28), WALLH - 0.08 - s.h / 2)
    : 1.14 + s.h / 2;
  var p = { w: rec.w, era: room.era, room: room, side: side, kind: s.kind, src: s.src,
    dw: s.w, dh: s.h, x: x, y: y, z: z, rotY: rotY, nx: g.nx, nz: g.nz,
    plate: null, ped: null, view: null };
  /* nameplate placement (overlap audit 2026-12-25, DC-K9): the
     plate's metal backing is 0.5 wide and the frame reaches 0.12
     past the panel edge, so the plate centre must sit at least
     0.37 from the panel edge for the backing to clear the frame.
     0.395 leaves a 0.025 gap. The fit test uses the backing's
     half-width and also respects the wall's door-blocked
     intervals; if the near side fails, try the far side, then
     below the work (dropped so the backing clears the frame's
     bottom edge). The previous 0.30 offset put the backing 0.07
     and the printed face 0.05 inside the frame's span on every
     work, hiding the first characters of every title. */
  var pb = y - s.h / 2;
  var plateFits = function (along) {
    if (along - 0.25 < 0.15 || along + 0.27 > g.len - 0.15) return false;
    var bl = blocked || [];
    for (var bi = 0; bi < bl.length; bi++)
      if (along - 0.25 < bl[bi][1] && along + 0.25 > bl[bi][0]) return false;
    /* a far-side plate shares the inter-work gap with the previous
       work's near-side plate: reject if the backings would touch
       (0.5 = two half-widths, plus clearance) */
    var cxp = g.px + g.dx * along + g.nx * 0.115, czp = g.pz + g.dz * along + g.nz * 0.115;
    for (var qi = 0; qi < placements.length; qi++) {
      var q = placements[qi];
      if (!q.plate || q.room !== room) continue;
      if (Math.abs(q.plate.y - 1.5) >= 0.17) continue;
      var qdx = q.plate.x - cxp, qdz = q.plate.z - czp;
      var qAlong = qdx * g.dx + qdz * g.dz, qPerp = qdx * g.nx + qdz * g.nz;
      if (Math.abs(qPerp) < 0.01 && Math.abs(qAlong) < 0.52) return false;
    }
    return true;
  };
  var paNear = rec.center + s.w / 2 + 0.395, paFar = rec.center - s.w / 2 - 0.395;
  if (plateFits(paNear)) {
    p.plate = { x: g.px + g.dx * paNear + g.nx * 0.115, y: 1.5,
      z: g.pz + g.dz * paNear + g.nz * 0.115, rotY: rotY };
  } else if (plateFits(paFar)) {
    p.plate = { x: g.px + g.dx * paFar + g.nx * 0.115, y: 1.5,
      z: g.pz + g.dz * paFar + g.nz * 0.115, rotY: rotY };
  } else {
    p.plate = { x: cx + g.nx * 0.12, y: Math.max(pb - 0.215, 0.45),
      z: cz + g.nz * 0.12, rotY: rotY };
  }
  if (s.kind === "pedestal") {
    p.ped = { x: cx + g.nx * 0.62, z: cz + g.nz * 0.62 };
    pedColliders.push(p.ped);
  }
  var dist = Math.max(1.5, Math.min(room.kind === "annex" ? 3.2 : 4.4, s.w * 0.8 + 1.1));
  p.view = { x: x + g.nx * dist, z: z + g.nz * dist, yaw: rotY };
  placements.push(p);
  return p;
}
/* A work's view point must stand inside its own room, clear of
   every pedestal / model collider: focus glides and orbits are
   only ever aimed at sanitised points, so the camera can never
   be sent inside geometry (the owner's clipped-view report). */
function sanitizeView(p) {
  var v = p.view; if (!v || !p.room) return;
  var r = p.room;
  function clampRoom() {
    v.x = Math.max(r.x0 + 0.55, Math.min(r.x1 - 0.55, v.x));
    v.z = Math.max(r.zN + 0.55, Math.min(r.zS - 0.55, v.z));
  }
  clampRoom();
  function push(list, square) {
    list.forEach(function (c) {
      var hx = square ? 0.54 : c.hx, hz = square ? 0.54 : c.hz;
      var dx = v.x - c.x, dz = v.z - c.z;
      if (Math.abs(dx) < hx + 0.48 && Math.abs(dz) < hz + 0.48) {
        if (hx + 0.48 - Math.abs(dx) < hz + 0.48 - Math.abs(dz)) v.x = c.x + (dx >= 0 ? hx + 0.48 : -(hx + 0.48));
        else v.z = c.z + (dz >= 0 ? hz + 0.48 : -(hz + 0.48));
      }
    });
  }
  for (var pass = 0; pass < 2; pass++) {
    push(pedColliders, true);
    push(furnColliders, false);
    if (typeof modelColliders !== "undefined" && modelColliders) push(modelColliders, false);
  }
  clampRoom();
}

(function buildLayout() {
  function snap(v) { return Math.round(v * 20) / 20; }

  /* ---- the grid: 5 x 5 cells of 16 m square (the PHOTOS
     grammar, owner 2026-12-23: lay the art museum out the
     same way). The lobby is the merged double cell on the
     south row (columns 1-2, as PHOTOS' entrance hall is a
     merged double cell); the other 23 cells are galleries,
     one theme per room. Doors sit centred on every shared
     wall — an enfilade grid — so the room graph is fully
     connected and every room can be reached on foot. ---- */
  var S = 16;
  var COLS = [-40, -24, -8, 8, 24, 40];      /* cell x edges, west -> east */
  /* cell rows run north -> south: row 0 is the north row
     (z -80..-64), row 4 the south row (z -16..0) */
  /* gallery cells in visit order: start west of the lobby,
     snake north row by row, end east of the lobby */
  var SEQ = [
    [0, 4],
    [0, 3], [1, 3], [2, 3], [3, 3], [4, 3],
    [4, 2], [3, 2], [2, 2], [1, 2], [0, 2],
    [0, 1], [1, 1], [2, 1], [3, 1], [4, 1],
    [4, 0], [3, 0], [2, 0], [1, 0], [0, 0],
    [4, 4], [3, 4]
  ];
  function cellRect(col, row) {
    var zN = -80 + row * S;
    return { x0: COLS[col], x1: COLS[col + 1], zN: zN, zS: zN + S };
  }
  /* spaces: index 0 is the lobby, then the gallery cells in
     visit order. A space becomes a room once its theme is
     assigned below. */
  var spaces = [{ rect: { x0: COLS[1], x1: COLS[3], zN: -S, zS: 0 }, lobby: true }];
  SEQ.forEach(function (cr) { spaces.push({ rect: cellRect(cr[0], cr[1]), lobby: false }); });
  var lobby = { id: "lobby", era: null, kind: "lobby",
    x0: spaces[0].rect.x0, x1: spaces[0].rect.x1, zN: spaces[0].rect.zN, zS: spaces[0].rect.zS,
    hub: { x: (spaces[0].rect.x0 + spaces[0].rect.x1) / 2, z: (spaces[0].rect.zN + spaces[0].rect.zS) / 2 },
    eraFirst: false };
  rooms.push(lobby);
  spaces[0].room = lobby;
  SPAWN.x = lobby.hub.x; SPAWN.z = lobby.zS - 1.8;

  /* ---- doors: one centred on every shared wall between two
     spaces (lobby doors wider). A pair of spaces can share
     two segments (the lobby's long north wall meets two
     cells) — one door per segment. ---- */
  var spaceDoors = spaces.map(function () { return []; });
  function addDoor(ai, bi, axis, at, c, w) {
    var d = { a: ai, b: bi, axis: axis, at: at, c: c, w: w };
    doors.push(d);
    spaceDoors[ai].push(d); spaceDoors[bi].push(d);
  }
  for (var si = 0; si < spaces.length; si++) {
    for (var sj = si + 1; sj < spaces.length; sj++) {
      var A = spaces[si].rect, B = spaces[sj].rect, wDoor = (si === 0 || sj === 0) ? 3.0 : 2.4;
      if (A.x1 === B.x0 || B.x1 === A.x0) {           /* vertical shared wall */
        var atx = A.x1 === B.x0 ? A.x1 : B.x1;
        var oz0 = Math.max(A.zN, B.zN), oz1 = Math.min(A.zS, B.zS);
        if (oz1 - oz0 >= 8) addDoor(si, sj, "x", atx, snap((oz0 + oz1) / 2), wDoor);
      }
      if (A.zS === B.zN || B.zS === A.zN) {           /* horizontal shared wall */
        var atz = A.zS === B.zN ? A.zS : B.zS;
        var ox0 = Math.max(A.x0, B.x0), ox1 = Math.min(A.x1, B.x1);
        if (ox1 - ox0 >= 8) addDoor(si, sj, "z", atz, snap((ox0 + ox1) / 2), wDoor);
      }
    }
  }
  /* entry side of each space: the side its primary door is
     on — the door the BFS route from the lobby reaches first
     (the PHOTOS primary-door rule). The hang order starts on
     the wall opposite the entry. */
  var SIDES = ["W", "N", "E", "S"];
  function doorSideOf(rect, d) {
    if (d.axis === "x") return d.at === rect.x0 ? "W" : "E";
    return d.at === rect.zN ? "N" : "S";
  }
  var entrySide = spaces.map(function () { return "S"; });
  (function computeEntry() {
    var prev = { 0: true }, q = [0];
    while (q.length) {
      var cur = q.shift();
      doors.forEach(function (d) {
        var nx = d.a === cur ? d.b : (d.b === cur ? d.a : -1);
        if (nx < 0 || prev[nx]) return;
        prev[nx] = true;
        entrySide[nx] = doorSideOf(spaces[nx].rect, d);
        q.push(nx);
      });
    }
  })();
  /* the four walls of a space, in perimeter order W -> N ->
     E -> S, each with its emit geometry and the blocked
     interval of its door (if any) */
  function wallsOf(si2) {
    var r = spaces[si2].rect;
    var geos = {
      W: { len: S, px: r.x0, pz: r.zS, dx: 0, dz: -1, nx: 1, nz: 0 },
      N: { len: S, px: r.x0, pz: r.zN, dx: 1, dz: 0, nx: 0, nz: 1 },
      E: { len: S, px: r.x1, pz: r.zN, dx: 0, dz: 1, nx: -1, nz: 0 },
      S: { len: S, px: r.x1, pz: r.zS, dx: -1, dz: 0, nx: 0, nz: -1 }
    };
    var blocks = { W: [], N: [], E: [], S: [] };
    spaceDoors[si2].forEach(function (d) {
      var side = doorSideOf(r, d), along;
      if (side === "W") along = r.zS - d.c;
      else if (side === "E") along = d.c - r.zN;
      else if (side === "N") along = d.c - r.x0;
      else along = r.x1 - d.c;
      var hb = d.w / 2 + 0.35;
      blocks[side].push([along - hb, along + hb]);
    });
    return SIDES.map(function (side) {
      var g = geos[side];
      return { side: side, len: S, blocked: blocks[side], geo: g };
    });
  }
  /* wall order for a room: opposite the entry first, then
     the flanks, then the entry wall (the PHOTOS hang order);
     cyclic rotations are tried as fallbacks */
  function wallOrder(si2) {
    var walls = wallsOf(si2);
    var ei = SIDES.indexOf(entrySide[si2]);
    var oi = (ei + 2) % 4;
    var order = [walls[oi], walls[(oi + 1) % 4], walls[(oi + 3) % 4], walls[ei]];
    return order;
  }
  function tryFit(list, order) {
    for (var rot = 0; rot < 4; rot++) {
      var ws = order.slice(rot).concat(order.slice(0, rot));
      var recs = runSlots(list, ws.map(function (w2) { return { len: w2.len, blocked: w2.blocked }; }), 1.6, 1.2);
      if (recs) return { recs: recs, walls: ws };
    }
    return null;
  }

  /* ---- themed groups: era, oldest first; inside an era,
     Europe, then Asia, then the other regions — the grouping
     logic of the previous plan, unchanged. Each group is
     chunked greedily against the real next gallery space,
     so a chunk always fits the room it will hang in. ---- */
  var groups = [];
  ERAS.forEach(function (e) {
    var era = e[0];
    var items = DATA.filter(function (w) { return eraOf(w.year) === era; })
      .slice().sort(function (a, b) { return a.year - b.year; });
    var defs = [
      { region: "europe", kind: "hall", side: "L", list: items.filter(function (w) { return w.region === "europe"; }) },
      { region: "asia", kind: "hall", side: "R", list: items.filter(function (w) { return w.region === "asia"; }) },
      { region: "other", kind: "annex", side: "E", list: items.filter(function (w) { return w.region !== "europe" && w.region !== "asia"; }) }
    ];
    defs.forEach(function (d) {
      if (d.list.length) groups.push({ era: era, region: d.region, kind: d.kind, side: d.side, list: d.list });
    });
  });
  var chunks = [];   /* {group, list} in visit order */
  var nextSpace = 1;
  groups.forEach(function (g) {
    var rest = g.list.slice();
    while (rest.length) {
      if (nextSpace >= spaces.length) {
        if (window.console && console.warn) console.warn("ART museum grid: out of rooms for", g.era, g.region);
        break;
      }
      var order = wallOrder(nextSpace);
      var chunk = [], i = 0;
      while (i < rest.length) {
        var trial = chunk.concat([rest[i]]);
        if (tryFit(trial, order)) { chunk = trial; i++; } else break;
      }
      if (!chunk.length) {   /* a single work that fits nowhere: should not happen at 16 m */
        if (window.console && console.warn) console.warn("ART museum grid: work fits no wall chain", rest[0].key);
        chunk = [rest[0]];
      }
      chunks.push({ group: g, list: chunk, space: nextSpace });
      nextSpace++;
      rest = rest.slice(chunk.length);
    }
  });
  /* use every gallery cell: while cells remain, split the
     fullest chunk (kept in year order) into two rooms */
  while (nextSpace < spaces.length) {
    var bi = -1, bn = 1;
    chunks.forEach(function (c, i2) { if (c.list.length > bn) { bn = c.list.length; bi = i2; } });
    if (bi < 0) break;
    var src = chunks[bi], half = Math.ceil(src.list.length / 2);
    chunks.splice(bi, 1,
      { group: src.group, list: src.list.slice(0, half) },
      { group: src.group, list: src.list.slice(half) });
    nextSpace++;
  }
  chunks.forEach(function (c, i2) { c.space = i2 + 1; });

  /* ---- rooms + placements ---- */
  var eraSeen = {};
  var groupCount = {};
  chunks.forEach(function (c) {
    var g = c.group, si3 = c.space, r = spaces[si3].rect;
    var gk = g.era + "/" + g.region;
    groupCount[gk] = (groupCount[gk] || 0) + 1;
    var room = { id: "room-" + g.era + "-" + g.region + "-" + groupCount[gk],
      era: g.era, region: g.region, kind: g.kind,
      x0: r.x0, x1: r.x1, zN: r.zN, zS: r.zS,
      hub: { x: snap((r.x0 + r.x1) / 2), z: snap((r.zN + r.zS) / 2) },
      eraFirst: !eraSeen[g.era], side: 1 };
    eraSeen[g.era] = true;
    spaces[si3].room = room;
    rooms.push(room);
    var fit = tryFit(c.list, wallOrder(si3));
    if (!fit) { if (window.console && console.warn) console.warn("ART museum grid: chunk does not fit", room.id); return; }
    fit.recs.forEach(function (rec) { emit(rec, fit.walls[rec.wall].geo, room, g.side, fit.walls[rec.wall].blocked); });
  });
  /* door room indices (doors were built over space indices;
     spaces and rooms share the same order: lobby first, then
     the gallery cells in visit order) — already identical. */

  /* ---- era segments (guide + HUD) ---- */
  ERAS.forEach(function (e) {
    var era = e[0], z0 = null, z1 = null, first = null, count = 0;
    rooms.forEach(function (r) {
      if (r.era !== era) return;
      z0 = z0 == null ? r.zS : Math.max(z0, r.zS);
      z1 = z1 == null ? r.zN : Math.min(z1, r.zN);
      if (r.kind === "hall" && r.eraFirst) first = r;
    });
    DATA.forEach(function (w) { if (eraOf(w.year) === era) count++; });
    if (z0 == null) return;
    segments.push({ era: era, z0: z0, z1: z1, count: count,
      tx: first ? first.hub.x : 0, tz: first ? first.hub.z : 0 });
  });
  rooms.forEach(function (r) {
    PLANB.x0 = Math.min(PLANB.x0, r.x0); PLANB.x1 = Math.max(PLANB.x1, r.x1);
    PLANB.zN = Math.min(PLANB.zN, r.zN); PLANB.zS = Math.max(PLANB.zS, r.zS);
  });
  PLANB.x0 -= 1.2; PLANB.x1 += 1.2; PLANB.zN -= 1.2; PLANB.zS += 1.2;
  /* ---- museum furniture (owner, 2026-12-23): the objects a
     real gallery has — benches, columns, a glass case with a
     rope barrier, planters, bins, an information desk — each
     a true 3D build with a collider, kept clear of doorways,
     room hubs and the wall works' view points */
  /* real top heights of the furniture as built below (metres):
     the walk-platform grammar (jump onto / over low objects,
     2026-12-25) reads them for landings and step-over. Only the
     bench seat is a standable surface; every other piece keeps
     blocking at any height. */
  var FURN_TOPS = {
    bench: { top: 0.51, stand: true },
    planter: { top: 1.30 }, bin: { top: 0.65 }, desk: { top: 1.10 },
    signboard: { top: 1.72 }, rope: { top: 0.99 }, "case": { top: 1.58 },
    column: { top: 4.40 }
  };
  function addFurn(kind, x, z, rotY, hx, hz) {
    furniture.push({ kind: kind, x: x, z: z, rotY: rotY || 0 });
    var ft = FURN_TOPS[kind] || { top: 1.0 };
    furnColliders.push({ x: x, z: z, hx: hx, hz: hz, top: ft.top, stand: !!ft.stand });
  }
  /* the lobby (a 32 x 16 m double cell): desk and rope on the
     west side, the sign board by the north doors, benches
     along the east wall, planters in the corners */
  addFurn("desk", -21.5, -8.0, Math.PI / 2, 0.62, 1.8);
  addFurn("rope", -20.4, -8.0, Math.PI / 2, 0.2, 1.85);
  addFurn("signboard", 1.5, -13.8, -0.35, 0.5, 0.5);
  addFurn("planter", -22.6, -14.6, 0, 0.52, 0.52);
  addFurn("planter", 6.6, -14.6, 0, 0.52, 0.52);
  addFurn("planter", -22.6, -1.4, 0, 0.52, 0.52);
  addFurn("planter", 6.6, -1.4, 0, 0.52, 0.52);
  addFurn("bench", 5.6, -4.6, Math.PI / 2, 0.4, 1.32);
  addFurn("bench", 5.6, -11.4, Math.PI / 2, 0.4, 1.32);
  addFurn("bin", 6.3, -1.6, 0, 0.3, 0.3);
  var hallCount = 0;
  rooms.forEach(function (r) {
    if (r.kind === "hall") {
      hallCount++;
      var cx = (r.x0 + r.x1) / 2, cz = (r.zN + r.zS) / 2;
      var W = r.x1 - r.x0, D = r.zS - r.zN;
      var frs = D >= 16 ? [0.34, 0.66] : [0.36];
      frs.forEach(function (fr) { addFurn("bench", cx, snap(r.zS - D * fr), 0, 1.32, 0.42); });
      if (D >= 14) addFurn("bin", cx + 1.8, snap(r.zS - D * frs[0]), 0, 0.3, 0.3);
      if (W >= 17 && D >= 17) {
        addFurn("column", snap(cx - W * 0.25), cz, 0, 0.48, 0.48);
        addFurn("column", snap(cx + W * 0.25), cz, 0, 0.48, 0.48);
      }
      var hasPed = placements.some(function (p) { return p.room === r && p.kind === "pedestal"; });
      if (hasPed) placeCase(r, cx, cz);
      addFurn("planter", hallCount % 2 ? r.x0 + 1.2 : r.x1 - 1.2, r.zS - 1.2, 0, 0.52, 0.52);
    } else if (r.kind === "annex") {
      var acx = (r.x0 + r.x1) / 2, acz = (r.zN + r.zS) / 2;
      addFurn("bench", r.side > 0 ? acx - 1.15 : acx + 1.15, acz, Math.PI / 2, 0.42, 1.05);
    }
  });
  /* the glass case (with its rope) goes to the first of a few
     candidate spots that stays clear of the room's view
     points, pedestals and other furniture — in a 16 m room
     the old fixed spot can sit inside a view corridor and
     trap the view point between the case and its rope */
  function rectClear(x, z, hx, hz, r) {
    var ok = true;
    placements.forEach(function (p) {
      if (p.room !== r || !ok) return;
      if (Math.abs(p.view.x - x) < hx + 0.5 && Math.abs(p.view.z - z) < hz + 0.5) ok = false;
    });
    if (!ok) return false;
    pedColliders.forEach(function (c) {
      if (!ok) return;
      if (Math.abs(c.x - x) < hx + 0.84 && Math.abs(c.z - z) < hz + 0.84) ok = false;
    });
    furnColliders.forEach(function (c) {
      if (!ok) return;
      if (c.x < r.x0 || c.x > r.x1 || c.z < r.zN || c.z > r.zS) return;
      if (Math.abs(c.x - x) < hx + c.hx + 0.25 && Math.abs(c.z - z) < hz + c.hz + 0.25) ok = false;
    });
    return ok;
  }
  function placeCase(r, cx, cz) {
    var spots = [[4, 2.56], [-4, 2.56], [4, -2.56], [-4, -2.56], [4, 0], [-4, 0]];
    for (var i = 0; i < spots.length; i++) {
      var x = snap(cx + spots[i][0]), z = snap(cz + spots[i][1]);
      if (!rectClear(x, z, 0.98, 0.58, r)) continue;
      var ropeZ = null;
      if (rectClear(x, snap(z + 1.08), 1.02, 0.2, r)) ropeZ = snap(z + 1.08);
      else if (rectClear(x, snap(z - 1.08), 1.02, 0.2, r)) ropeZ = snap(z - 1.08);
      addFurn("case", x, z, 0, 0.98, 0.58);
      if (ropeZ != null) addFurn("rope", x, ropeZ, 0, 1.02, 0.2);
      return;
    }
  }
  /* last-resort view repair: if a view point still sits in a
     collider after sanitising (trapped in a pocket between
     two pieces of furniture), walk it toward its panel until
     it clears */
  function viewClearOf(v) {
    var ok = true;
    pedColliders.forEach(function (c) {
      if (Math.abs(v.x - c.x) < 0.54 + 0.45 && Math.abs(v.z - c.z) < 0.54 + 0.45) ok = false;
    });
    if (!ok) return false;
    furnColliders.forEach(function (c) {
      if (Math.abs(v.x - c.x) < c.hx + 0.45 && Math.abs(v.z - c.z) < c.hz + 0.45) ok = false;
    });
    return ok;
  }
  function repairViews() {
    placements.forEach(function (p) {
      var v = p.view, r = p.room, guard = 0;
      while (!viewClearOf(v) && guard++ < 20) {
        if (Math.hypot(v.x - p.x, v.z - p.z) <= 1.05) break;
        v.x -= p.nx * 0.25; v.z -= p.nz * 0.25;
        v.x = Math.max(r.x0 + 0.55, Math.min(r.x1 - 0.55, v.x));
        v.z = Math.max(r.zN + 0.55, Math.min(r.zS - 0.55, v.z));
      }
    });
  }
  placements.forEach(sanitizeView);
  repairViews();
})();
var CORR_END = PLANB.zN;

/* ---------------- walkable union + navigation ----------------
   The visitor's point may only ever be inside the union of the
   room rectangles (shrunk by the body radius) and the doorway
   prisms. Movement, glides and focus targets are all resolved
   against this union, so the camera can never enter a wall, a
   pedestal or a model — the broken "inside the wall" view of
   the owner's screenshot is structurally impossible. */
var PRAD = 0.45;
var walkRects = [];
rooms.forEach(function (r) {
  walkRects.push({ x0: r.x0 + PRAD, x1: r.x1 - PRAD, z0: r.zN + PRAD, z1: r.zS - PRAD });
});
doors.forEach(function (d) {
  if (d.axis === "z") walkRects.push({ x0: d.c - d.w / 2 + PRAD, x1: d.c + d.w / 2 - PRAD, z0: d.at - PRAD - 0.12, z1: d.at + PRAD + 0.12 });
  else walkRects.push({ x0: d.at - PRAD - 0.12, x1: d.at + PRAD + 0.12, z0: d.c - d.w / 2 + PRAD, z1: d.c + d.w / 2 - PRAD });
});
function insideWalk(x, z) {
  for (var i = 0; i < walkRects.length; i++) {
    var r = walkRects[i];
    if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return true;
  }
  return false;
}
function roomIndexAt(x, z) {
  for (var i = rooms.length - 1; i >= 0; i--) {
    var r = rooms[i];
    if (x >= r.x0 && x <= r.x1 && z >= r.zN && z <= r.zS) return i;
  }
  return -1;
}
function roomAt(x, z) {
  var i = roomIndexAt(x, z);
  if (i >= 0) return rooms[i];
  var best = null, bd = Infinity;
  rooms.forEach(function (r) {
    var dx = Math.max(r.x0 - x, 0, x - r.x1), dz = Math.max(r.zN - z, 0, z - r.zS);
    var d = dx * dx + dz * dz;
    if (d < bd) { bd = d; best = r; }
  });
  return best;
}
function doorBetween(a, b) {
  for (var i = 0; i < doors.length; i++) {
    var d = doors[i];
    if ((d.a === a && d.b === b) || (d.a === b && d.b === a)) return d;
  }
  return null;
}
function routeRooms(fromIdx, toIdx) {
  if (fromIdx === toIdx) return [fromIdx];
  var prev = {}, seen = { }, queue = [fromIdx];
  seen[fromIdx] = true;
  while (queue.length) {
    var cur = queue.shift();
    for (var i = 0; i < doors.length; i++) {
      var d = doors[i], nx = d.a === cur ? d.b : (d.b === cur ? d.a : -1);
      if (nx < 0 || seen[nx]) continue;
      seen[nx] = true; prev[nx] = cur;
      if (nx === toIdx) {
        var path = [toIdx];
        var p = toIdx;
        while (p !== fromIdx) { p = prev[p]; path.unshift(p); }
        return path;
      }
      queue.push(nx);
    }
  }
  return null;
}
/* Waypoints from the visitor's position to a target point in
   another (or the same) room: door entry/exit points just
   inside each room plus intermediate room hubs, so a glide
   follows the real circulation and never cuts through walls. */
function routeLegs(tx, tz, targetRoom) {
  var fromIdx = roomIndexAt(M.x, M.z);
  if (fromIdx < 0) fromIdx = rooms.indexOf(roomAt(M.x, M.z));
  var toIdx = rooms.indexOf(targetRoom);
  var legs = [];
  if (fromIdx === toIdx || toIdx < 0) { legs.push({ x: tx, z: tz }); return legs; }
  var path = routeRooms(fromIdx, toIdx);
  if (!path) { legs.push({ x: tx, z: tz }); return legs; }
  for (var i = 1; i < path.length; i++) {
    var d = doorBetween(path[i - 1], path[i]);
    var c = d.axis === "z" ? { x: d.c, z: d.at } : { x: d.at, z: d.c };
    function inward(r) {
      if (d.axis === "z") return { x: 0, z: ((r.zN + r.zS) / 2 - c.z) > 0 ? 1 : -1 };
      return { x: ((r.x0 + r.x1) / 2 - c.x) > 0 ? 1 : -1, z: 0 };
    }
    var nf = inward(rooms[path[i - 1]]), nt = inward(rooms[path[i]]);
    legs.push({ x: c.x + nf.x * 1.35, z: c.z + nf.z * 1.35 });
    legs.push({ x: c.x + nt.x * 1.35, z: c.z + nt.z * 1.35 });
    if (i < path.length - 1) legs.push({ x: rooms[path[i]].hub.x, z: rooms[path[i]].hub.z });
  }
  legs.push({ x: tx, z: tz });
  return legs;
}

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
/* 2026-12-30: same rule as the Photo Museum walk — inside the museum
   overlay, drags and long presses are camera controls, never text
   gestures: no text selection, no iOS long-press callout. Form
   fields (if any) keep normal text behaviour. */
".am-wrap,.am-wrap *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}",
".am-wrap img{-webkit-user-drag:none}",
".am-wrap input,.am-wrap textarea{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}",
".am-wrap{box-sizing:border-box;height:100svh;height:100dvh;touch-action:none;overscroll-behavior:none}",
".am-wrap.am-fs-fake{position:fixed;inset:0;z-index:1000100;width:var(--am-vvw,100dvw);height:var(--am-vvh,100dvh);background:#14100d}",
"html.am-fs-lock,html.am-fs-lock body{overflow:hidden!important}",
".am-top{display:flex;align-items:center;gap:10px;padding:10px calc(12px + env(safe-area-inset-right,0px)) 8px calc(12px + env(safe-area-inset-left,0px));flex:0 0 auto}",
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
".am-joy{position:absolute;z-index:60;left:calc(20px + env(safe-area-inset-left,0px));bottom:calc(92px + env(safe-area-inset-bottom,0px));width:116px;height:116px;border-radius:50%;border:1.5px solid rgba(243,239,227,.4);background:rgba(16,12,9,.34);display:none;touch-action:none}",
".am-joy.on{display:block}",
".am-joy::after{content:'';position:absolute;inset:-46px;border-radius:50%}",
".am-knob{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:rgba(243,239,227,.85);box-shadow:0 2px 10px rgba(0,0,0,.45)}",
".am-panel{position:absolute;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(10,8,6,.55)}",
".am-panel[hidden]{display:none}",
".am-card{background:#f4eddc;color:#1d1a16;border:1px solid #c19a3d;border-radius:10px;max-width:600px;width:100%;max-height:88%;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:22px 22px 18px;box-shadow:0 24px 60px rgba(0,0,0,.6)}",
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
".am-minimap{position:absolute;left:calc(10px + env(safe-area-inset-left,0px));top:calc(10px + env(safe-area-inset-top,0px));z-index:57;width:124px;height:124px;background:rgba(16,12,9,.74);border:1px solid rgba(193,154,61,.65);border-radius:50%;overflow:hidden;cursor:pointer}",
".am-minimap svg{display:block;width:100%;height:100%}",
".am-mapmodal{position:absolute;inset:0;z-index:65;background:rgba(12,9,7,.94);display:flex;flex-direction:column}",
".am-mapmodal[hidden]{display:none}",
".am-maphead{display:flex;align-items:center;gap:10px;padding:12px calc(12px + env(safe-area-inset-right,0px)) 6px calc(12px + env(safe-area-inset-left,0px))}",
".am-maphead b{flex:1;font-family:Georgia,'Hiragino Mincho ProN',serif;font-size:16px;letter-spacing:.08em;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
".am-maphint{padding:0 14px 6px;font-size:12px;color:#b9ae97;letter-spacing:.04em}",
".am-mapbody{flex:1;min-height:0;overflow:hidden;position:relative;touch-action:none}",
".am-mapbody svg{display:block}",
".am-mapfoot{display:flex;align-items:center;gap:10px;padding:10px calc(12px + env(safe-area-inset-right,0px)) calc(12px + env(safe-area-inset-bottom,0px)) calc(12px + env(safe-area-inset-left,0px));border-top:1px solid rgba(193,154,61,.35)}",
".am-mapinfo{flex:1;font-size:13.5px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
"@media (pointer: coarse){.am-hint{top:calc(148px + env(safe-area-inset-top,0px))}}",
".am-acts{position:absolute;z-index:60;right:calc(20px + env(safe-area-inset-right,0px));bottom:calc(176px + env(safe-area-inset-bottom,0px));display:none;flex-direction:column;gap:12px;align-items:center;pointer-events:none}",
".am-acts.on{display:flex}",
".am-actbtn{appearance:none;pointer-events:auto;width:58px;height:58px;border-radius:50%;border:1.5px solid rgba(243,239,227,.4);background:rgba(16,12,9,.34);color:#f3efe3;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:none;padding:0}",
".am-actbtn svg{width:27px;height:27px;display:block}",
".am-actbtn.jump{width:74px;height:74px}",
".am-actbtn.jump svg{width:33px;height:33px}",
".am-actbtn.on{background:rgba(243,239,227,.88);color:#14100d}",
".am-actbtn:active{background:rgba(243,239,227,.88);color:#14100d}",
".am-actbtn:focus-visible{outline:2px solid #c19a3d;outline-offset:3px}",
"@media (orientation: landscape){.am-acts{flex-direction:row;align-items:flex-end;bottom:calc(20px + env(safe-area-inset-bottom,0px));right:calc(14px + env(safe-area-inset-right,0px))}}",
"@media (orientation: landscape) and (max-height:520px){.am-minimap{width:96px;height:96px;left:calc(10px + env(safe-area-inset-left,0px))}.am-joy{width:96px;height:96px;left:calc(14px + env(safe-area-inset-left,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px))}.am-joy::after{inset:-30px}}",
].join("\n");
var styleEl = document.createElement("style");
styleEl.id = "am-css";
styleEl.textContent = css;
document.head.appendChild(styleEl);

var SVG_FS_IN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V5a1 1 0 0 1 1-1h4"/><path d="M20 9V5a1 1 0 0 0-1-1h-4"/><path d="M4 15v4a1 1 0 0 0 1 1h4"/><path d="M20 15v4a1 1 0 0 1-1 1h-4"/></svg>';
var SVG_DASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17h7"/><path d="M2.5 12h10"/><path d="M4 7h7"/><path d="M13.5 5.5 18 12l-4.5 6.5"/></svg>';
var SVG_JUMP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V7"/><path d="m6.5 12 5.5-5.5L17.5 12"/></svg>';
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
  /* dash (hold) + jump buttons — the PHOTOS grammar: a
     vertical stack at the right edge, shown on coarse
     pointers only; dash is its own speed tier above the
     stick's full-tilt brisk pace */
  var acts = el("div", "am-acts");
  var dashBtn = el("button", "am-actbtn");
  dashBtn.type = "button";
  dashBtn.innerHTML = SVG_DASH;
  var jumpBtn = el("button", "am-actbtn jump");
  jumpBtn.type = "button";
  jumpBtn.innerHTML = SVG_JUMP;
  acts.appendChild(dashBtn);
  acts.appendChild(jumpBtn);
  view.appendChild(acts);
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
  x: SPAWN.x, z: SPAWN.z, yaw: 0, pitch: 0, vx: 0, vz: 0,
  focus: null, glide: null, keys: {},
  joyOn: false, joyX: 0, joyY: 0, fs: false,
  dashBtn: false, dashTier: 3.4, yOff: 0, vy: 0, peakY: 0, _actsOn: null,
  lang: curLang(), texTick: 0, frames: 0, fps: 0, fpsT: 0, hinted: false,
  orb: null, seen: {}, glideLock: false, pathGlide: null, lift: 0,
  lastTap: { t: 0, x: 0, y: 0 }, mapOpen: false, mapSel: null, mapsBuilt: false
};
window.__ART_MUSEUM__ = {
  version: "1.1", open: false, placements: placements.map(function (p) {
    return { key: p.w.key, era: p.era, side: p.side, kind: p.kind, src: p.src,
      dw: +p.dw.toFixed(2), dh: +p.dh.toFixed(2), x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2),
      nx: p.nx, nz: p.nz, room: p.room ? p.room.id : null,
      ped: p.ped ? { x: +p.ped.x.toFixed(2), z: +p.ped.z.toFixed(2) } : null,
      plate: { x: +p.plate.x.toFixed(2), y: +p.plate.y.toFixed(2), z: +p.plate.z.toFixed(2) },
      view: { x: +p.view.x.toFixed(2), z: +p.view.z.toFixed(2), yaw: +p.view.yaw.toFixed(2) },
      modelPos: p.modelPos ? { x: +p.modelPos.x.toFixed(2), y: +p.modelPos.y.toFixed(2), z: +p.modelPos.z.toFixed(2) } : null,
      model: p.model ? { mode: p.model.mode } : null };
  }),
  rooms: rooms.map(function (r) {
    return { id: r.id, era: r.era, kind: r.kind, x0: r.x0, x1: r.x1, zN: r.zN, zS: r.zS };
  }),
  doors: doors.map(function (d) {
    return { axis: d.axis, at: d.at, c: d.c, w: d.w };
  }),
  furniture: furniture.map(function (f, i) {
    var c = furnColliders[i];
    return { kind: f.kind, x: f.x, z: f.z, rotY: f.rotY || 0, hx: c.hx, hz: c.hz, top: c.top, stand: !!c.stand };
  }),
  dumpPlacements: function () {
    return placements.map(function (p) {
      return { key: p.w.key, era: p.era, side: p.side, kind: p.kind, src: p.src,
        dw: +p.dw.toFixed(2), dh: +p.dh.toFixed(2), x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2),
        nx: p.nx, nz: p.nz, room: p.room ? p.room.id : null,
        ped: p.ped ? { x: +p.ped.x.toFixed(2), z: +p.ped.z.toFixed(2) } : null,
        plate: { x: +p.plate.x.toFixed(2), y: +p.plate.y.toFixed(2), z: +p.plate.z.toFixed(2) },
        view: { x: +p.view.x.toFixed(2), z: +p.view.z.toFixed(2), yaw: +p.view.yaw.toFixed(2) },
        modelPos: p.modelPos ? { x: +p.modelPos.x.toFixed(2), y: +p.modelPos.y.toFixed(2), z: +p.modelPos.z.toFixed(2) } : null,
        model: p.model ? { mode: p.model.mode } : null };
    });
  },
  state: function () {
    return { mode: M.orb ? "orbit" : (M.glide ? "glide" : "walk"),
      focusKey: M.focus ? M.focus.w.key : null,
      seen: Object.keys(M.seen).length,
      mapOpen: !!M.mapOpen, detailOpen: detailIsOpen(),
      cam: camera ? { x: +camera.position.x.toFixed(2), y: +camera.position.y.toFixed(2), z: +camera.position.z.toFixed(2) } : null,
      speed: +Math.hypot(M.vx, M.vz).toFixed(2), yOff: +M.yOff.toFixed(3), support: +supportAt(M.x, M.z).toFixed(3), dashTier: M.dashTier,
      pos: { x: +M.x.toFixed(2), z: +M.z.toFixed(2), yaw: +M.yaw.toFixed(3), pitch: +(M.pitch || 0).toFixed(3) } };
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
  /* probe parity with the Photo Museum's PXW.setPos: teleport
     the visitor (verification only; lands on the support under
     the target — a bench seat when the target is on one) */
  setPos: function (x, z, yaw) {
    M.glide = null; M.pathGlide = null; M.glideLock = false; M.orb = null;
    clearFocus();
    M.x = x; M.z = z; if (yaw != null) M.yaw = yaw;
    M.vx = 0; M.vz = 0; M.vy = 0; M.yOff = supportAt(M.x, M.z);
  },
  jump: function () { doJump(); },
  openMuseum: function () { openMuseum(); },
  closeMuseum: function () { closeMuseum(); }
};

/* ---------------- text / HUD ---------------- */
var signRedraws = [];  /* {tex, canvas, draw()} */
function applyTexts() {
  brandSub.textContent = tt(T.musTitle);
  guideBtn.textContent = tt(T.guide);
  closeBtn.setAttribute("aria-label", tt(T.close));
  dashBtn.setAttribute("aria-label", tt(T.dash));
  jumpBtn.setAttribute("aria-label", tt(T.jump));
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
      M.x = (s.tx != null ? s.tx : 0); M.z = (s.tz != null ? s.tz : s.z0 - 2.2); M.yaw = 0; M.pitch = 0; M.vx = 0; M.vz = 0;
      clearFocus();
    });
    dirs.appendChild(b);
  });
}
function segAt(z) {
  var r = roomAt(M.x, z);
  if (r && r.era) {
    for (var i = 0; i < segments.length; i++) if (segments[i].era === r.era) return segments[i];
  }
  for (var j = 0; j < segments.length; j++) if (z <= segments[j].z0 + 0.001 && z >= segments[j].z1 - 0.001) return segments[j];
  if (z > 0) return segments[0];
  return segments[segments.length - 1];
}
function refreshHud() {
  var rmNow = roomAt(M.x, M.z);
  if (rmNow && rmNow.kind === "lobby") {
    eraName.textContent = tt(T.musTitle);
    eraCount.textContent = DATA.length + " " + tt(T.worksWord);
    return;
  }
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
var furnGroups = [];
var texLoader = null;
function loadThree(cb) {
  if (window.THREE) { THREE = window.THREE; loadModelAssets(cb); return; }
  var s = document.createElement("script");
  s.src = "../shared/three.min.js";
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
  prMax = Math.min(2, window.devicePixelRatio || 1);
  renderer.setPixelRatio(prMax);
  renderer.outputEncoding = THREE.sRGBEncoding;
  /* interior upgrade (2026-12-25): cinematic tone mapping and soft
     shadows — the render base for the dream-standard gallery */
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  /* light+perf fix (2026-12-25): the key light is static per room,
     so its shadow map is baked once per room change (the interval
     below sets needsUpdate) instead of re-rendering every frame */
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  glHost.appendChild(renderer.domElement);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14100d);
  scene.fog = new THREE.Fog(0x14100d, 16, 46);
  camera = new THREE.PerspectiveCamera(68, 1, 0.1, 140);
  camera.rotation.order = "YXZ";
  rayc = new THREE.Raycaster();
  texLoader = new THREE.TextureLoader();
  scene.add(new THREE.HemisphereLight(0xfff3e0, 0x33291d, 0.78));
  scene.add(new THREE.AmbientLight(0xffe9c4, 0.18));

  /* --- 3D quality standard (2026-12-24): code-generated textures,
     per-material roughness/metalness, generated bump and a generated
     cube environment map, so metal reads by reflection, not colour.
     No new image files (offline size unchanged). Textures are drawn
     near-neutral so the settled palette / theme colours do not move. */
  function qNoise(ctx, W, H, n, alpha, dark) {
    var seed = 1234567;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    for (var i = 0; i < n; i++) {
      var v = Math.floor(rnd() * 70);
      ctx.fillStyle = dark && rnd() > 0.5 ? "rgba(0,0,0," + (alpha * rnd()) + ")" : "rgba(255,255,255," + (alpha * rnd()) + ")";
      ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1 + rnd() * 3);
    }
  }
  /* --- texture faithfulness fix (2026-12-24 audit): materials drawn
     from how the real material behaves, not generic noise.
     wood = wavy long grain + latewood bands + knots with rings + pores;
     stone = crystalline flecks + mineral veins + weathered patches;
     plaster = large soft tonal clouding under a fine grain. --- */
  function qRnd(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function drawWoodGrain(c, W, H, base, seed, knots, bump) {
    var rnd = qRnd(seed), i, y;
    c.fillStyle = base; c.fillRect(0, 0, W, H);
    var bands = 5 + Math.floor(rnd() * 3);
    for (var b = 0; b < bands; b++) {
      var bx = rnd() * W, bw = 8 + rnd() * 26;
      c.fillStyle = bump ? "rgba(96,96,96,0.10)" : "rgba(122,82,42," + (0.05 + rnd() * 0.06) + ")";
      c.fillRect(bx, 0, bw, H);
    }
    for (i = 0; i < 52; i++) {
      var x0 = rnd() * W, amp = 1 + rnd() * 3.2, per = 60 + rnd() * 130, ph = rnd() * 6.28;
      c.strokeStyle = bump ? "rgba(52,52,52," + (0.05 + rnd() * 0.08) + ")" : "rgba(105,66,30," + (0.05 + rnd() * 0.13) + ")";
      c.lineWidth = 0.6 + rnd() * 1.7;
      c.beginPath();
      for (y = 0; y <= H; y += 8) { var x = x0 + Math.sin(ph + y / per * 6.28) * amp; if (y === 0) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke();
    }
    for (var k = 0; k < knots; k++) {
      var kx = 30 + rnd() * (W - 60), ky = 30 + rnd() * (H - 60);
      for (var r = 9; r > 1; r -= 1.6) {
        c.strokeStyle = bump ? "rgba(40,40,40," + (0.07 + (9 - r) * 0.015) + ")" : "rgba(90,55,25," + (0.10 + (9 - r) * 0.03) + ")";
        c.lineWidth = 1.1;
        c.beginPath(); c.ellipse(kx, ky, r * 0.72, r * 1.25, 0, 0, 6.29); c.stroke();
      }
      c.fillStyle = bump ? "rgba(24,24,24,0.6)" : "rgba(60,35,15,0.55)";
      c.beginPath(); c.ellipse(kx, ky, 1.8, 2.8, 0, 0, 6.29); c.fill();
    }
    if (!bump) for (var p = 0; p < 260; p++) {
      c.fillStyle = "rgba(80,50,22," + (0.05 + rnd() * 0.08) + ")";
      c.fillRect(rnd() * W, rnd() * H, 1, 3 + rnd() * 7);
    }
  }
  function drawWoodFloor(c, W, H, base, seed, bump) {
    var rnd = qRnd(seed);
    c.fillStyle = base; c.fillRect(0, 0, W, H);
    var rowH = 64;
    for (var row = 0; row < H / rowH; row++) {
      var y0 = row * rowH, tone = 0.90 + rnd() * 0.20;
      if (!bump) { c.fillStyle = "rgba(" + Math.round(150 * tone) + "," + Math.round(112 * tone) + "," + Math.round(72 * tone) + ",0.28)"; c.fillRect(0, y0, W, rowH); }
      for (var i = 0; i < 16; i++) {
        var gy = y0 + 4 + rnd() * (rowH - 8), amp = 0.8 + rnd() * 2.0, per = 70 + rnd() * 120, ph = rnd() * 6.28;
        c.strokeStyle = bump ? "rgba(56,56,56," + (0.05 + rnd() * 0.07) + ")" : "rgba(96,60,28," + (0.05 + rnd() * 0.08) + ")";
        c.lineWidth = 0.6 + rnd() * 1.5;
        c.beginPath();
        for (var x = 0; x <= W; x += 8) { var yy = gy + Math.sin(ph + x / per * 6.28) * amp; if (x === 0) c.moveTo(x, yy); else c.lineTo(x, yy); }
        c.stroke();
      }
      if (rnd() < 0.75) {
        var kx = 26 + rnd() * (W - 52), ky = y0 + rowH / 2;
        for (var r = 6.5; r > 1; r -= 1.3) {
          c.strokeStyle = bump ? "rgba(44,44,44," + (0.07 + (6.5 - r) * 0.015) + ")" : "rgba(88,54,26," + (0.10 + (6.5 - r) * 0.03) + ")";
          c.lineWidth = 1.0;
          c.beginPath(); c.ellipse(kx, ky, r * 1.3, r * 0.66, 0, 0, 6.29); c.stroke();
        }
        c.fillStyle = bump ? "rgba(26,26,26,0.6)" : "rgba(58,34,16,0.55)";
        c.beginPath(); c.ellipse(kx, ky, 2.6, 1.4, 0, 0, 6.29); c.fill();
      }
      var jx = rnd() * W;
      c.fillStyle = bump ? "rgba(16,16,16,0.85)" : "rgba(52,34,16,0.6)";
      c.fillRect(jx, y0, 2, rowH);
      c.fillRect(0, y0 + rowH - 2, W, 2);
    }
    if (!bump) qNoise(c, W, H, 900, 0.08, true); else qNoise(c, W, H, 800, 0.15, true);
  }
  function drawStone(c, W, H, base, seed, bump) {
    var rnd = qRnd(seed), i;
    c.fillStyle = base; c.fillRect(0, 0, W, H);
    if (!bump) for (i = 0; i < 9; i++) {
      var px = rnd() * W, py = rnd() * H, pr = 30 + rnd() * 80;
      var tones = ["120,112,100", "150,140,124", "105,102,96", "138,128,110"];
      var rg = c.createRadialGradient(px, py, 0, px, py, pr);
      var tn = tones[Math.floor(rnd() * tones.length)];
      rg.addColorStop(0, "rgba(" + tn + "," + (0.05 + rnd() * 0.06) + ")");
      rg.addColorStop(1, "rgba(" + tn + ",0)");
      c.fillStyle = rg; c.beginPath(); c.arc(px, py, pr, 0, 6.29); c.fill();
    }
    for (i = 0; i < 4; i++) {
      var vx = rnd() * W, amp = 2 + rnd() * 5, per = 60 + rnd() * 90, ph = rnd() * 6.28, dark = i === 3;
      c.strokeStyle = bump ? "rgba(104,104,104,0.10)" : (dark ? "rgba(88,82,74,0.22)" : "rgba(242,240,233," + (0.13 + rnd() * 0.10) + ")");
      c.lineWidth = dark ? 1.4 : 0.8 + rnd() * 0.8;
      c.beginPath();
      for (var yy = 0; yy <= H; yy += 8) { var xx = vx + Math.sin(ph + yy / per * 6.28) * amp; if (yy === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy); }
      c.stroke();
    }
    for (i = 0; i < 2400; i++) {
      var v = rnd();
      c.fillStyle = bump ? "rgba(" + (v < 0.5 ? "52,52,52" : "196,196,196") + "," + (0.04 + rnd() * 0.06) + ")"
        : (v < 0.42 ? "rgba(255,253,246," + (0.10 + rnd() * 0.20) + ")" : (v < 0.8 ? "rgba(140,134,124," + (0.08 + rnd() * 0.14) + ")" : "rgba(58,55,50," + (0.10 + rnd() * 0.16) + ")"));
      c.fillRect(rnd() * W, rnd() * H, 1.2, 1.2);
    }
    if (!bump) for (i = 0; i < 46; i++) {
      c.fillStyle = "rgba(255,252,240," + (0.20 + rnd() * 0.25) + ")";
      c.fillRect(rnd() * W, rnd() * H, 1.6 + rnd() * 1.4, 1.2 + rnd());
    }
  }
  /* --- wall texture faithfulness fix (2026-12-26, DC-K20): the old
     256px plaster was stretched over whole walls (repeat 3x1) and its
     axis-aligned qNoise rectangles, driven by bumpScale 0.25, read as
     a mosaic of blocks. Rebuilt at 1024px from how real lime plaster
     behaves: large soft tonal clouding, broad faint trowel sweeps and
     undulation, a fine round sand grain and sparse micro-pores — no
     rectangles anywhere. Every feature is drawn wrapped, so the tile
     stays seamless at the new repeat. Base tones are unchanged, so
     the settled wall colour / interior character does not move. --- */
  function drawPlaster(c, W, H, seed, bump) {
    var rnd = qRnd(seed), i;
    var u = W / 1024; /* design unit: sizes below are px at 1024 */
    c.fillStyle = bump ? "#808080" : "#d8d2c8"; c.fillRect(0, 0, W, H);
    function wrap(x, y, r, fn) {
      fn(x, y);
      var ox = x < r ? W : (x > W - r ? -W : 0);
      var oy = y < r ? H : (y > H - r ? -H : 0);
      if (ox) fn(x + ox, y);
      if (oy) fn(x, y + oy);
      if (ox && oy) fn(x + ox, y + oy);
    }
    /* 1) large soft clouding: tonal drift in the colour layer,
       broad hand-troweled undulation in the bump layer */
    function blotch(x, y, r, t, a) {
      var rg = c.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, "rgba(" + t + "," + a + ")");
      rg.addColorStop(1, "rgba(" + t + ",0)");
      c.fillStyle = rg; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
    }
    for (i = 0; i < 9; i++) {
      var px = rnd() * W, py = rnd() * H, pr = (180 + rnd() * 380) * u;
      var tn = bump ? (rnd() < 0.5 ? "102,102,102" : "154,154,154")
                    : (rnd() < 0.5 ? "168,156,138" : "196,192,182");
      var ca = 0.05 + rnd() * (bump ? 0.04 : 0.05);
      wrap(px, py, pr, function (x, y) { blotch(x, y, pr, tn, ca); });
    }
    /* 2) faint trowel sweeps: wide soft arcs, strongest in the bump */
    var nArc = bump ? 8 : 5;
    for (i = 0; i < nArc; i++) {
      var ax = rnd() * W, ay = rnd() * H, ar = (260 + rnd() * 420) * u;
      var aw = (26 + rnd() * 42) * u, st = rnd() * 6.28, en = st + 0.9 + rnd() * 1.1;
      var aa = bump ? 0.04 + rnd() * 0.03 : 0.018 + rnd() * 0.014;
      var at = bump ? (rnd() < 0.55 ? "170,170,170" : "94,94,94")
                    : (rnd() < 0.55 ? "255,252,244" : "148,138,122");
      c.strokeStyle = "rgba(" + at + "," + aa + ")";
      c.lineWidth = aw;
      wrap(ax, ay, ar + aw, function (x, y) {
        c.beginPath(); c.arc(x, y, ar, st, en); c.stroke();
      });
    }
    /* soft-dot sprite for the bump layer: plaster grain is not
       hard-edged at this scale, and hard 1px dots moire badly under
       bump-map derivatives when the wall is minified */
    function dotSprite(rgb) {
      var sv = document.createElement("canvas"); sv.width = sv.height = 32;
      var sc = sv.getContext("2d");
      var sg = sc.createRadialGradient(16, 16, 0, 16, 16, 16);
      sg.addColorStop(0, "rgba(" + rgb + ",1)");
      sg.addColorStop(1, "rgba(" + rgb + ",0)");
      sc.fillStyle = sg; sc.fillRect(0, 0, 32, 32);
      return sv;
    }
    var sprDark = bump ? dotSprite("72,72,72") : null;
    var sprLight = bump ? dotSprite("184,184,184") : null;
    var sprPore = bump ? dotSprite("52,52,52") : null;
    function softDot(spr, x, y, r, a) {
      c.globalAlpha = a;
      c.drawImage(spr, x - r, y - r, r * 2, r * 2);
      var wx = x < r ? x + W : (x > W - r ? x - W : -1);
      var wy = y < r ? y + H : (y > H - r ? y - H : -1);
      if (wx >= 0) c.drawImage(spr, wx - r, y - r, r * 2, r * 2);
      if (wy >= 0) c.drawImage(spr, x - r, wy - r, r * 2, r * 2);
      if (wx >= 0 && wy >= 0) c.drawImage(spr, wx - r, wy - r, r * 2, r * 2);
      c.globalAlpha = 1;
    }
    /* 3) fine sand grain: tiny round specks, never rectangles.
       The colour layer keeps crisp arcs (fine sand); the bump layer
       uses soft dots so its gradients stay gentle. */
    var nGrain = Math.round((bump ? 30000 : 26000) * u * u);
    for (i = 0; i < nGrain; i++) {
      var gx = rnd() * W, gy = rnd() * H;
      if (bump) {
        softDot(rnd() < 0.5 ? sprDark : sprLight, gx, gy, (1.1 + rnd() * 1.7) * u, 0.16 + rnd() * 0.20);
      } else {
        var gr = (0.6 + rnd() * 1.2) * u;
        var ga = 0.04 + rnd() * 0.05;
        var gt = rnd() < 0.5 ? "122,112,96" : "255,253,246";
        c.fillStyle = "rgba(" + gt + "," + ga + ")";
        c.beginPath(); c.arc(gx, gy, gr, 0, 6.29); c.fill();
        var wx = gx < gr + 1 ? gx + W : (gx > W - gr - 1 ? gx - W : -1);
        var wy = gy < gr + 1 ? gy + H : (gy > H - gr - 1 ? gy - H : -1);
        if (wx >= 0) { c.beginPath(); c.arc(wx, gy, gr, 0, 6.29); c.fill(); }
        if (wy >= 0) { c.beginPath(); c.arc(gx, wy, gr, 0, 6.29); c.fill(); }
        if (wx >= 0 && wy >= 0) { c.beginPath(); c.arc(wx, wy, gr, 0, 6.29); c.fill(); }
      }
    }
    /* 4) sparse micro-pores: tiny dark pits in the lime */
    var nPore = Math.round(420 * u * u);
    for (i = 0; i < nPore; i++) {
      var qx = rnd() * W, qy = rnd() * H, qr = (0.7 + rnd() * 1.0) * u;
      if (bump) {
        softDot(sprPore, qx, qy, qr * 1.6, 0.30 + rnd() * 0.22);
      } else {
        var qa = 0.07 + rnd() * 0.07;
        c.fillStyle = "rgba(104,95,80," + qa + ")";
        c.beginPath(); c.arc(qx, qy, qr, 0, 6.29); c.fill();
        var px2 = qx < qr + 1 ? qx + W : (qx > W - qr - 1 ? qx - W : -1);
        var py2 = qy < qr + 1 ? qy + H : (qy > H - qr - 1 ? qy - H : -1);
        if (px2 >= 0) { c.beginPath(); c.arc(px2, qy, qr, 0, 6.29); c.fill(); }
        if (py2 >= 0) { c.beginPath(); c.arc(qx, py2, qr, 0, 6.29); c.fill(); }
        if (px2 >= 0 && py2 >= 0) { c.beginPath(); c.arc(px2, py2, qr, 0, 6.29); c.fill(); }
      }
    }
  }
  function qTex(size, draw, rx, ry) {
    var cv = document.createElement("canvas"); cv.width = cv.height = size;
    draw(cv.getContext("2d"), size, size);
    var t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
    return t;
  }
  function qBump(size, draw, rx, ry) {
    var cv = document.createElement("canvas"); cv.width = cv.height = size;
    draw(cv.getContext("2d"), size, size);
    var t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    return t;
  }
  var wallTex = qTex(1024, function (c, W, H) { drawPlaster(c, W, H, 7101, false); }, 4, 1);
  var wallBmp = qBump(1024, function (c, W, H) { drawPlaster(c, W, H, 7102, true); }, 4, 1);
  wallTex.anisotropy = 8; wallBmp.anisotropy = 8;
  var floorTex = qTex(256, function (c, W, H) { drawWoodFloor(c, W, H, "#cbb9a0", 7201, false); }, 5, 5);
  var floorBmp = qBump(256, function (c, W, H) { drawWoodFloor(c, W, H, "#808080", 7201, true); }, 5, 5);
  var stoneTex = qTex(256, function (c, W, H) { drawStone(c, W, H, "#d5d0c8", 7301, false); }, 2, 2);
  var stoneBmp = qBump(256, function (c, W, H) { drawStone(c, W, H, "#808080", 7301, true); }, 2, 2);
  var woodTex = qTex(256, function (c, W, H) { drawWoodGrain(c, W, H, "#d9c3a5", 7401, 2, false); }, 2, 1);
  var woodBmp = qBump(256, function (c, W, H) { drawWoodGrain(c, W, H, "#808080", 7401, 2, true); }, 2, 1);
  var weaveBmp = qBump(128, function (c, W, H) { c.fillStyle = "#808080"; c.fillRect(0, 0, W, H); for (var i = 0; i < W; i += 6) { c.fillStyle = "#a8a8a8"; c.fillRect(i, 0, 3, H); c.fillRect(0, i, W, 3); } }, 4, 1);
  /* generated environment: warm ceiling glow, dark floor, bright
     window strips on the sides — metals reflect this, not flat colour */
  (function () {
    function face(top, mid, bot, windows) {
      var cv = document.createElement("canvas"); cv.width = cv.height = 128;
      var c = cv.getContext("2d");
      var gr = c.createLinearGradient(0, 0, 0, 128);
      gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
      c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
      if (windows) { c.fillStyle = "rgba(255,240,210,0.95)"; c.fillRect(18, 26, 26, 52); c.fillRect(84, 26, 26, 52); }
      return cv;
    }
    var faces = [
      face("#6b5b40", "#3a3126", "#171310", true), face("#6b5b40", "#3a3126", "#171310", true),
      face("#fff0d0", "#e8d5a8", "#8a744c", false), face("#241c14", "#171310", "#0c0a08", false),
      face("#6b5b40", "#3a3126", "#171310", true), face("#6b5b40", "#3a3126", "#171310", true)
    ];
    var envTex = new THREE.CubeTexture(faces);
    envTex.encoding = THREE.sRGBEncoding; envTex.needsUpdate = true;
    scene.environment = envTex;
  })();
  var boxGeo = new THREE.BoxGeometry(1, 1, 1);
  if (THREE.GLTFLoader && !gltfLoader) gltfLoader = new THREE.GLTFLoader();
  var planeGeo = new THREE.PlaneGeometry(1, 1);
  var matWall = new THREE.MeshStandardMaterial({ color: 0x37302a, map: wallTex, bumpMap: wallBmp, bumpScale: 0.03, roughness: 0.94, metalness: 0.0 });
  var matWains = new THREE.MeshStandardMaterial({ color: 0x453723, map: woodTex, bumpMap: woodBmp, bumpScale: 0.15, roughness: 0.72, metalness: 0.0 });
  var matFloor = new THREE.MeshStandardMaterial({ color: 0x33291f, map: floorTex, bumpMap: floorBmp, bumpScale: 0.2, roughness: 0.45, metalness: 0.0, envMapIntensity: 0.6 });
  var matRunner = new THREE.MeshStandardMaterial({ color: 0x472723, bumpMap: weaveBmp, bumpScale: 0.2, roughness: 1.0, metalness: 0.0 });
  var matCeil = new THREE.MeshStandardMaterial({ color: 0x171310, roughness: 0.96, metalness: 0.0 });
  var matGilt = new THREE.MeshStandardMaterial({ color: 0xa8863c, roughness: 0.32, metalness: 1.0, envMapIntensity: 1.25 });
  var matPed = new THREE.MeshStandardMaterial({ color: 0x453f35, map: stoneTex, bumpMap: stoneBmp, bumpScale: 0.25, roughness: 0.86, metalness: 0.0 });
  sharedBoxGeo = boxGeo; sharedMatPed = matPed;
  /* ================= interior upgrade kit (2026-12-25) =================
     Dream-standard gallery dressing, built from the real-museum
     research ledger shared with the PHOTOS museum lane: 30-degree
     spot geometry, 3000K pools of light on wall and floor, ceiling
     tracks with spot heads, toplights, framed depth + liner + glass,
     metal caption plates, one shadow-casting key light per room.
     Everything static is instanced (a handful of draw calls), real
     SpotLights are rigged per wall run and proximity-toggled, and
     no image files are added (all textures are code-generated). */
  function ikCanvas(w, h, draw) {
    var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d"), w, h);
    var t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
    return t;
  }
  var poolTex = ikCanvas(256, 256, function (c, W, H) {
    var g = c.createRadialGradient(W / 2, H / 2, 8, W / 2, H / 2, W / 2);
    g.addColorStop(0, "rgba(255,228,176,0.95)");
    g.addColorStop(0.45, "rgba(255,214,150,0.42)");
    g.addColorStop(1, "rgba(255,206,138,0)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  });
  var linerTex = ikCanvas(256, 256, function (c, W, H) {
    c.fillStyle = "#f5f2ec"; c.fillRect(0, 0, W, H);
    var rnd = qRnd(8801);
    for (var i = 0; i < 900; i++) {
      c.fillStyle = "rgba(120,110,92," + (0.02 + rnd() * 0.04) + ")";
      c.fillRect(rnd() * W, rnd() * H, 1.4, 1.4);
    }
    function edge(x0, y0, x1, y1, horiz) {
      var g = horiz ? c.createLinearGradient(x0, y0, x1, y1) : c.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, "rgba(60,50,36,0.30)"); g.addColorStop(1, "rgba(60,50,36,0)");
      c.fillStyle = g; c.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) || W, Math.abs(y1 - y0) || H);
    }
    edge(0, 0, 26, 0, false); edge(W, 0, W - 26, 0, false);
    edge(0, 0, 0, 26, true); edge(0, H, 0, H - 26, true);
  });
  var shaftTex = ikCanvas(64, 256, function (c, W, H) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(255,238,200,0.85)");
    g.addColorStop(1, "rgba(255,238,200,0)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    var g2 = c.createLinearGradient(0, 0, W, 0);
    g2.addColorStop(0, "rgba(0,0,0,1)"); g2.addColorStop(0.25, "rgba(0,0,0,0)");
    g2.addColorStop(0.75, "rgba(0,0,0,0)"); g2.addColorStop(1, "rgba(0,0,0,1)");
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = g2; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "source-over";
  });
  var dotTex = ikCanvas(64, 64, function (c, W, H) {
    var g = c.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0, "rgba(255,240,210,1)");
    g.addColorStop(0.4, "rgba(255,240,210,0.4)");
    g.addColorStop(1, "rgba(255,240,210,0)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  });
  var matTrack = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5, metalness: 0.9, envMapIntensity: 0.35 });
  var matToplight = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffdf9e, emissiveIntensity: 1.25, roughness: 1.0, metalness: 0.0 });
  var matPlate = new THREE.MeshStandardMaterial({ color: 0x77603a, roughness: 0.42, metalness: 1.0, envMapIntensity: 1.1 });
  var matLiner = new THREE.MeshStandardMaterial({ map: linerTex, roughness: 0.96, metalness: 0.0 });
  /* light fix (2026-12-25): renamed from matGlass — a second
     `var matGlass` below (the display-case glass, opacity 0.20)
     overwrote this one before ikBuild ran, veiling every work. */
  var matGlassArt = new THREE.MeshStandardMaterial({ color: 0xdfe9ea, transparent: true, opacity: 0.025, roughness: 0.06, metalness: 0.0, envMapIntensity: 0.7, depthWrite: false });
  var matPoolW = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false });
  var matPoolF = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0.10, blending: THREE.AdditiveBlending, depthWrite: false });
  var matShaft = new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.055, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  var IK = { plate: [], liner: [], glass: [], poolW: [], poolF: [], track: [], head: [], aperture: [] };
  var ikDummy = new THREE.Object3D();
  function ikPush(key, x, y, z, rx, ry, sx, sy, sz) {
    ikDummy.position.set(x, y, z);
    ikDummy.rotation.order = "YXZ";
    ikDummy.rotation.set(rx || 0, ry || 0, 0);
    ikDummy.quaternion.setFromEuler(ikDummy.rotation);
    ikDummy.scale.set(sx, sy, sz);
    ikDummy.updateMatrix();
    IK[key].push(ikDummy.matrix.clone());
  }
  function ikPushQ(key, x, y, z, q, sx, sy, sz) {
    ikDummy.position.set(x, y, z);
    ikDummy.quaternion.copy(q);
    ikDummy.scale.set(sx, sy, sz);
    ikDummy.updateMatrix();
    IK[key].push(ikDummy.matrix.clone());
  }
  var headGeo = new THREE.CylinderGeometry(0.042, 0.055, 0.17, 20);
  var circGeo = new THREE.CircleGeometry(0.034, 20);
  function ikHead(x, y, z, dx, dz) {
    /* beam direction: 30 degrees from vertical toward the wall */
    var beam = new THREE.Vector3(dx * 0.5, -0.866, dz * 0.5).normalize();
    var up = new THREE.Vector3(0, 1, 0);
    var q = new THREE.Quaternion().setFromUnitVectors(up, beam.clone().negate());
    ikPushQ("head", x, y, z, q, 1, 1, 1);
    var bx = x + beam.x * 0.088, by = y + beam.y * 0.088, bz = z + beam.z * 0.088;
    var q2 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), beam);
    ikPushQ("aperture", bx, by, bz, q2, 1, 1, 1);
  }
  function ikBuild() {
    function mk(list, geo, mat) {
      if (!list.length) return;
      var im = new THREE.InstancedMesh(geo, mat, list.length);
      for (var i = 0; i < list.length; i++) im.setMatrixAt(i, list[i]);
      im.instanceMatrix.needsUpdate = true;
      im.frustumCulled = false;
      scene.add(im);
    }
    mk(IK.plate, boxGeo, matPlate);
    mk(IK.liner, planeGeo, matLiner);
    mk(IK.glass, planeGeo, matGlassArt);
    mk(IK.poolW, planeGeo, matPoolW);
    mk(IK.poolF, planeGeo, matPoolF);
    mk(IK.track, boxGeo, matTrack);
    mk(IK.head, headGeo, matTrack);
    mk(IK.aperture, circGeo, matToplight);
  }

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
  /* floors, ceilings, runners — one per room */
  rooms.forEach(function (r) {
    var w = r.x1 - r.x0, d = r.zS - r.zN, cx = (r.x0 + r.x1) / 2, cz = (r.zN + r.zS) / 2;
    plane(w, d, matFloor, cx, 0, cz, -Math.PI / 2, 0);
    plane(w, d, matCeil, cx, WALLH, cz, Math.PI / 2, 0);
    if (r.kind === "annex") plane(2.2, d - 1.4, matRunner, cx, 0.012, cz, -Math.PI / 2, 0);
    else plane(3.4, d, matRunner, cx, 0.012, cz, -Math.PI / 2, 0);
  });

  /* ---- interior upgrade: ceiling tracks, spot heads, beams,
     toplights — the equipment of a real gallery, integrated into
     a regular dark pattern so the ceiling reads as designed ---- */
  rooms.forEach(function (r) {
    var w = r.x1 - r.x0, d = r.zS - r.zN, cx = (r.x0 + r.x1) / 2, cz = (r.zN + r.zS) / 2;
    var inset = 1.62, ty = WALLH - 0.05;
    if (w > 2 * inset + 1.2 && d > 2 * inset + 1.2) {
      ikPush("track", cx, ty, r.zN + inset, 0, 0, w - 2 * inset + 0.1, 0.055, 0.09);
      ikPush("track", cx, ty, r.zS - inset, 0, 0, w - 2 * inset + 0.1, 0.055, 0.09);
      ikPush("track", r.x0 + inset, ty, cz, 0, 0, 0.09, 0.055, d - 2 * inset + 0.1);
      ikPush("track", r.x1 - inset, ty, cz, 0, 0, 0.09, 0.055, d - 2 * inset + 0.1);
      var step = 2.2, t, hx, hz;
      for (t = -((w - 2 * inset) / 2) + step * 0.5; t < (w - 2 * inset) / 2 - 0.4; t += step) {
        ikHead(cx + t, ty - 0.1, r.zN + inset, 0, -1);
        ikHead(cx + t, ty - 0.1, r.zS - inset, 0, 1);
      }
      for (t = -((d - 2 * inset) / 2) + step * 0.5; t < (d - 2 * inset) / 2 - 0.4; t += step) {
        ikHead(r.x0 + inset, ty - 0.1, cz + t, -1, 0);
        ikHead(r.x1 - inset, ty - 0.1, cz + t, 1, 0);
      }
    }
    if (r.kind === "hall" || r.kind === "lobby") {
      ikPush("track", cx, WALLH - 0.15, cz - d / 6, 0, 0, w, 0.3, 0.2);
      ikPush("track", cx, WALLH - 0.15, cz + d / 6, 0, 0, w, 0.3, 0.2);
      var pw = Math.min(w * 0.34, 3.6), pd = Math.min(d * 0.24, 2.0);
      plane(pw, pd, matToplight, cx, WALLH - 0.03, cz, Math.PI / 2, 0);
      ikPush("track", cx, WALLH - 0.028, cz - pd / 2, 0, 0, pw + 0.12, 0.03, 0.07);
      ikPush("track", cx, WALLH - 0.028, cz + pd / 2, 0, 0, pw + 0.12, 0.03, 0.07);
      ikPush("track", cx - pw / 2, WALLH - 0.028, cz, 0, 0, 0.07, 0.03, pd + 0.12);
      ikPush("track", cx + pw / 2, WALLH - 0.028, cz, 0, 0, 0.07, 0.03, pd + 0.12);
      ikPush("track", cx, WALLH - 0.05, cz, 0, 0, pw, 0.035, 0.05);
      ikPush("track", cx - pw / 6, WALLH - 0.05, cz, 0, 0, 0.05, 0.035, pd);
      ikPush("track", cx + pw / 6, WALLH - 0.05, cz, 0, 0, 0.05, 0.035, pd);
    }
  });
  /* walls: every room side is built from solid segments with
     the doorways of the door list cut out. A plane shared by
     two rooms is built once (by the lower-index room) but each
     room still gets its own wainscot / cornice face. */
  function sideOpenings(ri, side) {
    var r = rooms[ri], out = [];
    doors.forEach(function (d) {
      if (d.a !== ri && d.b !== ri) return;
      if (side === "N" && d.axis === "z" && d.at === r.zN) out.push(d);
      else if (side === "S" && d.axis === "z" && d.at === r.zS) out.push(d);
      else if (side === "W" && d.axis === "x" && d.at === r.x0) out.push(d);
      else if (side === "E" && d.axis === "x" && d.at === r.x1) out.push(d);
    });
    return out;
  }
  function neighborIdx(ri, side) {
    var r = rooms[ri];
    for (var i = 0; i < rooms.length; i++) {
      if (i === ri) continue;
      var q = rooms[i];
      if (side === "N" && q.zS === r.zN && q.x0 < r.x1 && q.x1 > r.x0) return i;
      if (side === "S" && q.zN === r.zS && q.x0 < r.x1 && q.x1 > r.x0) return i;
      if (side === "W" && q.x1 === r.x0 && q.zN < r.zS && q.zS > r.zN) return i;
      if (side === "E" && q.x0 === r.x1 && q.zN < r.zS && q.zS > r.zN) return i;
    }
    return -1;
  }
  function buildSide(ri, side) {
    var r = rooms[ri];
    var horiz = (side === "N" || side === "S");
    var planeC = side === "N" ? r.zN : side === "S" ? r.zS : side === "W" ? r.x0 : r.x1;
    var p0 = horiz ? r.x0 : r.zN, p1 = horiz ? r.x1 : r.zS;
    var ops = sideOpenings(ri, side).map(function (d) { return { a: d.c - d.w / 2, b: d.c + d.w / 2, w: d.w }; })
      .sort(function (a, b) { return a.a - b.a; });
    var segs = [], cur = p0;
    ops.forEach(function (o) {
      if (o.a > cur) segs.push([cur, o.a]);
      cur = Math.max(cur, o.b);
    });
    if (cur < p1) segs.push([cur, p1]);
    var nb = neighborIdx(ri, side);
    var buildBox = !(nb >= 0 && nb < ri);
    var inward = side === "N" ? { x: 0, z: 1 } : side === "S" ? { x: 0, z: -1 } : side === "W" ? { x: 1, z: 0 } : { x: -1, z: 0 };
    var ry = side === "N" ? 0 : side === "S" ? Math.PI : side === "W" ? Math.PI / 2 : -Math.PI / 2;
    segs.forEach(function (sg) {
      var len = sg[1] - sg[0]; if (len < 0.04) return;
      var mid = (sg[0] + sg[1]) / 2;
      var bx = horiz ? mid : planeC, bz = horiz ? planeC : mid;
      if (buildBox) {
        if (horiz) box(len, WALLH, 0.18, matWall, bx, WALLH / 2, bz);
        else box(0.18, WALLH, len, matWall, bx, WALLH / 2, bz);
      }
      var wx = bx + inward.x * 0.103, wz = bz + inward.z * 0.103;
      plane(len, 0.95, matWains, wx, 0.475, wz, 0, ry);
      plane(len, 0.16, matCeil, wx, WALLH - 0.08, wz, 0, ry);
    });
    ops.forEach(function (o) {
      var len = o.b - o.a, mid = (o.a + o.b) / 2;
      var lx = horiz ? mid : planeC, lz = horiz ? planeC : mid;
      if (buildBox) {
        if (horiz) box(len, WALLH - 3.02, 0.18, matWall, lx, (WALLH + 3.02) / 2, lz);
        else box(0.18, WALLH - 3.02, len, matWall, lx, (WALLH + 3.02) / 2, lz);
      }
      if (o.w >= 3.0) {
        var g1 = o.a + 0.035, g2 = o.b - 0.035;
        if (horiz) {
          box(0.07, 3.02, 0.26, matGilt, g1, 1.51, lz);
          box(0.07, 3.02, 0.26, matGilt, g2, 1.51, lz);
          box(len, 0.07, 0.26, matGilt, lx, 3.05, lz);
        } else {
          box(0.26, 3.02, 0.07, matGilt, lx, 1.51, g1);
          box(0.26, 3.02, 0.07, matGilt, lx, 1.51, g2);
          box(0.26, 0.07, len, matGilt, lx, 3.05, lz);
        }
      }
    });
  }
  rooms.forEach(function (r, ri) {
    ["N", "S", "W", "E"].forEach(function (side) { buildSide(ri, side); });
  });
  /* room signs, in the original canvas style: an era sign
     hanging at the first hall of each era, region signs on
     the hall walls and in the side galleries, and the
     end-of-museum sign on the last hall's far wall */
  function canvasSign(w, h, draw) {
    return makeCanvasTex(w, h, function (ctx, W, H) {
      ctx.fillStyle = "#1d1a16"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#c19a3d"; ctx.lineWidth = 6; ctx.strokeRect(10, 10, W - 20, H - 20);
      ctx.fillStyle = "#efe7d3"; ctx.textAlign = "center";
      draw(ctx, W, H);
      ctx.textAlign = "left";
    });
  }
  var lastHall = null;
  rooms.forEach(function (r) { if (r.kind === "hall") lastHall = r; });
  rooms.forEach(function (r) {
    var cz = (r.zN + r.zS) / 2;
    if (r.kind === "hall" && r.eraFirst) {
      var eraRec = canvasSign(1024, 216, function (ctx, W, H) {
        ctx.font = "700 84px Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', serif";
        ctx.fillText(tt(eraDef(r.era)[4]), W / 2, 108);
        ctx.font = "42px -apple-system, 'Hiragino Sans', sans-serif";
        ctx.fillStyle = "#b9ae97";
        var seg = null;
        segments.forEach(function (sg) { if (sg.era === r.era) seg = sg; });
        ctx.fillText(eraDef(r.era)[3] + "  ·  " + (seg ? seg.count : 0) + " " + tt(T.worksWord), W / 2, 178);
      });
      var sign = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: eraRec.tex, side: THREE.DoubleSide }));
      var signCx = (r.x0 + r.x1) / 2;
      sign.scale.set(3.8, 0.8, 1); sign.position.set(signCx, 3.02, r.zS - 0.4);
      scene.add(sign);
      box(0.03, 0.62, 0.03, matGilt, signCx - 1.2, 4.1, r.zS - 0.4);
      box(0.03, 0.62, 0.03, matGilt, signCx + 1.2, 4.1, r.zS - 0.4);
    }
    function regionSign(text, x, z, ry) {
      var rec = canvasSign(640, 160, function (ctx, W, H) {
        ctx.font = "700 62px Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', serif";
        ctx.fillText(text, W / 2, 102);
      });
      var m = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: rec.tex }));
      m.scale.set(1.5, 0.38, 1);
      m.position.set(x, 3.34, z);
      m.rotation.y = ry;
      scene.add(m);
    }
    if (r.kind === "hall") {
      var hasL = placements.some(function (p) { return p.room === r && p.side === "L"; });
      var hasR = placements.some(function (p) { return p.room === r && p.side === "R"; });
      if (hasL) regionSign(tt(REGIONS.europe), r.x0 + 0.12, r.zS - 1.75, Math.PI / 2);
      if (hasR) regionSign(tt(REGIONS.asia), r.x1 - 0.12, r.zS - 1.75, -Math.PI / 2);
    }
    if (r.kind === "annex") {
      if (r.side > 0) regionSign(tt(T.otherRegions), r.x1 - 0.12, cz, -Math.PI / 2);
      else regionSign(tt(T.otherRegions), r.x0 + 0.12, cz, Math.PI / 2);
    }
  });
  if (lastHall) {
    var exitRec = canvasSign(1024, 256, function (ctx, W, H) {
      ctx.font = "700 92px Georgia, 'Hiragino Mincho ProN', serif";
      ctx.fillText(tt(T.exitWord), W / 2, 118);
      ctx.font = "40px -apple-system, 'Hiragino Sans', sans-serif";
      ctx.fillStyle = "#b9ae97";
      ctx.fillText(tt(T.exitLine), W / 2, 196);
    });
    var exitMesh = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: exitRec.tex }));
    exitMesh.scale.set(2.9, 0.72, 1); exitMesh.position.set((lastHall.x0 + lastHall.x1) / 2, 2.95, lastHall.zN + 0.12);
    scene.add(exitMesh);
  }
  /* works */
  placements.forEach(function (p) {
    var g = new THREE.Group();
    var nx = Math.sin(p.rotY), nz = Math.cos(p.rotY);
    var frame = new THREE.Mesh(boxGeo, matGilt);
    frame.scale.set(p.dw + 0.24, p.dh + 0.24, 0.095);
    frame.position.set(p.x - nx * 0.055, p.y, p.z - nz * 0.055);
    frame.rotation.y = p.rotY;
    g.add(frame);
    p.frameMesh = frame;
    /* light fix (2026-12-25): the work itself is shown exactly as
       its texture — unlit and untone-mapped — so the gallery light
       can never wash it out or shift its colours. The lit frame,
       liner, glass and pools around it keep the gallery feel. */
    p.mat = new THREE.MeshBasicMaterial({ color: 0x4a4238, toneMapped: false });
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
    /* plate face separation fix (2026-12-26, DC-K19): the printed
       face used to sit exactly ON the metal backing's front face
       (backing centre = plate - 0.007 along the normal, thickness
       0.014 -> front face at the plate plane itself), so the two
       coplanar surfaces z-fought and the gold backing swallowed
       most or all of the title on real devices. Stand the face
       6mm proud of the backing, like a card set into its holder:
       same look, no shared plane. */
    plate.position.set(p.plate.x + nx * 0.006, p.plate.y, p.plate.z + nz * 0.006);
    plate.rotation.y = p.plate.rotY;
    g.add(plate);
    /* interior upgrade: metal plate backing, liner, glass, and the
       work's pool of light on wall and floor (instanced, see kit) */
    ikPush("plate", p.plate.x - Math.sin(p.plate.rotY) * 0.007, p.plate.y, p.plate.z - Math.cos(p.plate.rotY) * 0.007, 0, p.plate.rotY, 0.5, 0.17, 0.014);
    ikPush("liner", p.x - nx * 0.004, p.y, p.z - nz * 0.004, 0, p.rotY, p.dw + 0.13, p.dh + 0.13, 1);
    ikPush("glass", p.x + nx * 0.014, p.y, p.z + nz * 0.014, 0, p.rotY, p.dw, p.dh, 1);
    ikPush("poolW", p.x - nx * 0.03, p.y + 0.06, p.z - nz * 0.03, 0, p.rotY, p.dw + 1.15, p.dh + 1.6, 1);
    ikPush("poolF", p.x + nx * 0.95, 0.02, p.z + nz * 0.95, -Math.PI / 2, p.rotY, p.dw + 0.9, 1.7, 1);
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
  /* ---- gallery furniture: benches, columns, glass cases
     with a lathe-turned vase inside, rope barriers, planters,
     bins, the lobby information desk and sign board — real
     3D objects a real museum has (owner, 2026-12-23), never
     flat stand-ins. Geometry and materials are shared; the
     groups are distance-culled with the works. ---- */
  var matWood = new THREE.MeshStandardMaterial({ color: 0x6e4a2c, map: woodTex, bumpMap: woodBmp, bumpScale: 0.15, roughness: 0.62, metalness: 0.0 });
  var matSteel = new THREE.MeshStandardMaterial({ color: 0xb9bfc6, roughness: 0.26, metalness: 1.0, envMapIntensity: 1.35 });
  var matStone = new THREE.MeshStandardMaterial({ color: 0x8f867a, map: stoneTex, bumpMap: stoneBmp, bumpScale: 0.25, roughness: 0.9, metalness: 0.0 });
  var matCase = new THREE.MeshStandardMaterial({ color: 0x2c2620, roughness: 0.46, metalness: 0.25, envMapIntensity: 0.6 });
  var matLeaf = new THREE.MeshStandardMaterial({ color: 0x44583a, bumpMap: weaveBmp, bumpScale: 0.12, roughness: 0.92, metalness: 0.0 });
  var matSoil = new THREE.MeshStandardMaterial({ color: 0x241a12, bumpMap: stoneBmp, bumpScale: 0.3, roughness: 1.0, metalness: 0.0 });
  var matRope = new THREE.MeshStandardMaterial({ color: 0x7a1f24, bumpMap: weaveBmp, bumpScale: 0.15, roughness: 0.96, metalness: 0.0 });
  var matBronze = new THREE.MeshStandardMaterial({ color: 0x8f713a, roughness: 0.38, metalness: 1.0, envMapIntensity: 1.15 });
  var matGlass = new THREE.MeshStandardMaterial({ color: 0xcfe4e6, transparent: true, opacity: 0.20, roughness: 0.06, metalness: 0.0, envMapIntensity: 1.6 });
  var cylGeo = new THREE.CylinderGeometry(1, 1, 1, 40);
  var sphGeo = new THREE.SphereGeometry(1, 32, 24);
  var icoGeo = new THREE.IcosahedronGeometry(1, 2);
  var vasePts = [];
  [[0.001, 0], [0.16, 0], [0.20, 0.06], [0.09, 0.18], [0.07, 0.30], [0.11, 0.42], [0.13, 0.48]].forEach(function (pt) {
    vasePts.push(new THREE.Vector2(pt[0], pt[1]));
  });
  var vaseGeo = new THREE.LatheGeometry(vasePts, 48);
  function fbox(g, w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(boxGeo, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    g.add(m); return m;
  }
  function fcyl(g, r, h, mat, x, y, z) {
    var m = new THREE.Mesh(cylGeo, mat);
    m.scale.set(r, h, r); m.position.set(x, y, z);
    g.add(m); return m;
  }
  function buildRopeRun(g) {
    [-0.95, 0.95].forEach(function (px) {
      fcyl(g, 0.16, 0.03, matSteel, px, 0.015, 0);
      fcyl(g, 0.045, 0.95, matSteel, px, 0.475, 0);
      var knobM = new THREE.Mesh(sphGeo, matSteel);
      knobM.scale.set(0.07, 0.07, 0.07); knobM.position.set(px, 0.99, 0);
      g.add(knobM);
    });
    var curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.95, 0.9, 0), new THREE.Vector3(0, 0.52, 0), new THREE.Vector3(0.95, 0.9, 0));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.032, 12), matRope));
  }
  furniture.forEach(function (f) {
    var g = new THREE.Group();
    g.position.set(f.x, 0, f.z);
    g.rotation.y = f.rotY || 0;
    if (f.kind === "bench") {
      fbox(g, 2.5, 0.1, 0.55, matWood, 0, 0.46, 0);
      fbox(g, 0.08, 0.44, 0.5, matSteel, -1.05, 0.22, 0);
      fbox(g, 0.08, 0.44, 0.5, matSteel, 1.05, 0.22, 0);
    } else if (f.kind === "column") {
      fbox(g, 0.95, 0.18, 0.95, matStone, 0, 0.09, 0);
      fcyl(g, 0.35, WALLH - 0.64, matStone, 0, 0.18 + (WALLH - 0.64) / 2, 0);
      fbox(g, 0.95, 0.22, 0.95, matStone, 0, WALLH - 0.35, 0);
    } else if (f.kind === "case") {
      fbox(g, 1.7, 0.8, 0.85, matCase, 0, 0.4, 0);
      fbox(g, 1.56, 0.72, 0.72, matGlass, 0, 1.16, 0);
      fbox(g, 1.66, 0.06, 0.82, matCase, 0, 1.55, 0);
      fbox(g, 0.3, 0.5, 0.3, matCase, 0, 1.05, 0);
      var vase = new THREE.Mesh(vaseGeo, matBronze);
      vase.position.set(0, 1.3, 0);
      g.add(vase);
    } else if (f.kind === "rope") {
      buildRopeRun(g);
    } else if (f.kind === "planter") {
      fbox(g, 0.95, 0.5, 0.95, matBronze, 0, 0.25, 0);
      fbox(g, 0.85, 0.06, 0.85, matSoil, 0, 0.52, 0);
      [[0, 0.92, 0, 0.44], [-0.22, 0.78, 0.14, 0.33], [0.24, 0.8, -0.12, 0.3]].forEach(function (s) {
        var m = new THREE.Mesh(icoGeo, matLeaf);
        m.scale.set(s[3], s[3] * 0.82, s[3]); m.position.set(s[0], s[1], s[2]);
        g.add(m);
      });
    } else if (f.kind === "bin") {
      fcyl(g, 0.26, 0.62, matSteel, 0, 0.31, 0);
      var rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.028, 16, 48), matCase);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.62;
      g.add(rim);
    } else if (f.kind === "desk") {
      fbox(g, 3.3, 1.04, 0.78, matWood, 0, 0.52, 0);
      fbox(g, 3.44, 0.06, 0.9, matGilt, 0, 1.07, 0);
      var deskSign = canvasSign(1024, 216, function (ctx, W, H) {
        ctx.font = "700 96px Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', serif";
        ctx.fillText(tt(T.guide), W / 2, 140);
      });
      var dsm = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: deskSign.tex, side: THREE.DoubleSide }));
      dsm.scale.set(1.5, 0.32, 1); dsm.position.set(0, 1.32, 0.3);
      g.add(dsm);
    } else if (f.kind === "signboard") {
      fbox(g, 0.05, 1.0, 0.05, matSteel, -0.4, 0.5, 0);
      fbox(g, 0.05, 1.0, 0.05, matSteel, 0.4, 0.5, 0);
      fbox(g, 1.0, 1.2, 0.04, matCase, 0, 1.12, 0);
      var sbSign = canvasSign(512, 608, function (ctx, W, H) {
        ctx.font = "700 300px Georgia, serif";
        ctx.fillText("i", W / 2, 300);
        ctx.font = "700 54px Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', serif";
        ctx.fillText(tt(T.guide), W / 2, 440);
        ctx.font = "40px -apple-system, 'Hiragino Sans', sans-serif";
        ctx.fillStyle = "#b9ae97";
        ctx.fillText(tt(T.mapTitle), W / 2, 520);
      });
      var sbm = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: sbSign.tex }));
      sbm.scale.set(0.94, 1.13, 1); sbm.position.set(0, 1.12, 0.026);
      g.add(sbm);
    }
    scene.add(g);
    furnGroups.push({ g: g, x: f.x, z: f.z });
  });

  /* ---- interior upgrade: assemble instanced dressing, shadow
     flags, the per-wall-run spot rig, the room key light, and the
     lobby's light shafts and dust ---- */
  scene.traverse(function (o) {
    if (!o.isMesh) return;
    if (o.material && o.material.isMeshBasicMaterial) return;
    o.castShadow = true; o.receiveShadow = true;
  });
  ikBuild();
  /* light+perf fix (2026-12-25): the wall-run rig is a fixed pool
     of spotlights, reassigned to the nearest wall runs by the 350ms
     interval below. The old rig built one SpotLight per run (43 in
     the scene) and toggled .visible by distance — every toggle
     changed the scene's spotlight count and forced every material's
     shader to recompile, which is what made walking hitch and
     occasionally freeze. A constant light count never recompiles,
     and the pool bounds the fragment cost; runs beyond the pool
     keep their fake pools of light, as they already did. */
  var rigRuns = [];
  (function () {
    var groups = {};
    placements.forEach(function (p) {
      var k = (p.room ? p.room.id : "?") + "|" + Math.round(p.rotY * 50);
      (groups[k] = groups[k] || []).push(p);
    });
    Object.keys(groups).forEach(function (k) {
      var ps = groups[k], cx = 0, cz = 0;
      ps.forEach(function (p) { cx += p.x; cz += p.z; });
      cx /= ps.length; cz /= ps.length;
      rigRuns.push({ x: cx, z: cz, px: cx + ps[0].nx * 1.5, pz: cz + ps[0].nz * 1.5, pts: ps.map(function (p) { return [p.x, p.z]; }) });
    });
  })();
  var RIG_N = 6, RIG_I = 1.1;
  var rigPool = [];
  for (var rpi = 0; rpi < RIG_N; rpi++) {
    var rsp = new THREE.SpotLight(0xffb16e, 0, 0, 0.62, 1.0, 1.2);
    rsp.position.set(0, -10, 0);
    rsp.target.position.set(0, 0, 0);
    scene.add(rsp); scene.add(rsp.target);
    rigPool.push(rsp);
  }
  var keySpot = new THREE.SpotLight(0xffe2b0, 0.8, 0, 0.95, 1.0, 1.0);
  var keyRoom = null;
  keySpot.castShadow = true;
  keySpot.shadow.mapSize.set(1024, 1024);
  keySpot.shadow.camera.near = 0.5;
  keySpot.shadow.camera.far = 14;
  keySpot.shadow.bias = -0.0004;
  scene.add(keySpot); scene.add(keySpot.target);
  var dustPts = null;
  (function () {
    var lb = null;
    rooms.forEach(function (r) { if (r.kind === "lobby") lb = r; });
    if (!lb) return;
    var cx = (lb.x0 + lb.x1) / 2, cz = (lb.zN + lb.zS) / 2;
    for (var i = 0; i < 2; i++) {
      var sh = new THREE.Mesh(planeGeo, matShaft);
      sh.scale.set(2.8, WALLH + 1.6, 1);
      sh.position.set(cx - 1.7 + i * 3.4, WALLH / 2, cz);
      sh.rotation.set(0.16, i * 0.9 + 0.3, 0.08);
      scene.add(sh);
    }
    var n = 420, pos = new Float32Array(n * 3), rnd = qRnd(9901);
    for (var j = 0; j < n; j++) {
      pos[j * 3] = lb.x0 + rnd() * (lb.x1 - lb.x0);
      pos[j * 3 + 1] = 0.3 + rnd() * (WALLH - 0.6);
      pos[j * 3 + 2] = lb.zN + rnd() * (lb.zS - lb.zN);
    }
    var dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    dustPts = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.035, map: dotTex, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe9c0 }));
    scene.add(dustPts);
  })();
  setInterval(function () {
    if (!M.open || !camera || !scene) return;
    var cp = camera.position;
    /* assign the fixed spotlight pool to the nearest wall runs.
       Distance is to the run's nearest work, not its centre: a long
       run's centre can sit 14m+ from a visitor standing at one of
       its works, which left whole runs unlit under the old metric. */
    var near = rigRuns.map(function (r) {
      var d = Infinity;
      for (var pi2 = 0; pi2 < r.pts.length; pi2++) d = Math.min(d, Math.hypot(r.pts[pi2][0] - cp.x, r.pts[pi2][1] - cp.z));
      return { r: r, d: d };
    }).sort(function (a, b) { return a.d - b.d; });
    for (var i = 0; i < rigPool.length; i++) {
      var sp2 = rigPool[i], slot = near[i];
      if (slot && slot.d < 16) {
        sp2.position.set(slot.r.px, WALLH - 0.25, slot.r.pz);
        sp2.target.position.set(slot.r.x, 1.5, slot.r.z);
        sp2.intensity = RIG_I;
      } else sp2.intensity = 0;
      sp2.target.updateMatrixWorld();
    }
    var room = null;
    for (var j = 0; j < rooms.length; j++) {
      var r = rooms[j];
      if (cp.x >= r.x0 && cp.x <= r.x1 && cp.z >= r.zN && cp.z <= r.zS) { room = r; break; }
    }
    /* the key light is static per room: it aims at the room centre
       rather than following the visitor, and its shadow map is
       refreshed only when the room changes */
    if (room !== keyRoom) {
      keyRoom = room;
      if (room) {
        keySpot.intensity = 0.8;
        keySpot.position.set((room.x0 + room.x1) / 2, WALLH - 0.15, (room.zN + room.zS) / 2);
        keySpot.target.position.set((room.x0 + room.x1) / 2, 0, (room.zN + room.zS) / 2);
        keySpot.target.updateMatrixWorld();
      } else keySpot.intensity = 0;
      renderer.shadowMap.needsUpdate = true;
    }
    if (dustPts) dustPts.position.y = Math.sin(Date.now() * 0.00016) * 0.12;
  }, 350);
  bindInput(renderer.domElement);
  onResize();
  texTick(true);
  placements.forEach(sanitizeView);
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
  }, undefined, function () {
    /* fallback grammar (2026-12-26, shared with the PHOTOS museum):
       a failed lg load falls back to sm instead of dropping to the
       error state, so a panel never sits blank over one bad fetch */
    if (level === "lg") { p.texLevel = null; setWorkTexture(p, "sm"); }
    else p.texLevel = "err";
  });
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
  p.model = spec;
  p.modelState = "idle";
  var yawR = (spec.yaw || 0) * Math.PI / 180;
  p.modelRotY = p.rotY + yawR;
  if (spec.mode === "pedestal") {
    /* the object stands on the photo panel's own pedestal */
    p.modelPos = { x: p.ped.x, y: 1.07, z: p.ped.z };
    return;
  }
  var y = spec.mode === "plinth" ? 0.85 : 0;
  var cA = Math.abs(Math.cos(p.modelRotY)), sA = Math.abs(Math.sin(p.modelRotY));
  var ex = (spec.w * cA + spec.d * sA) / 2, ez = (spec.w * sA + spec.d * cA) / 2;
  p.modelHalf = { x: ex, z: ez };
  /* centre the model on its panel point, pushed inward from
     the wall along the wall's own normal by its half-extent
     along that normal (+ clearance), so no rotation can push
     any part of it through the wall — the old code hard-coded
     the corridor's side walls and end wall, which the new
     floor plan no longer has */
  var halfN = Math.abs(p.nx) > 0.5 ? ex : ez;
  var cx = p.x + p.nx * (halfN + 0.14), cz = p.z + p.nz * (halfN + 0.14);
  p.modelPos = { x: cx, y: y, z: cz };
  p.plinthScale = [ex * 2 + 0.36, 0.85, ez * 2 + 0.36];
  modelColliders.push({ x: cx, z: cz, hx: ex + 0.22, hz: ez + 0.22, top: y + (spec.h || 0) });
  var reach = Math.max(1.7, spec.h * 0.85);
  p.view = { x: cx + p.nx * (halfN + reach), z: cz + p.nz * (halfN + reach), yaw: Math.atan2(p.nx, p.nz) };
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
        if ("roughness" in m) m.roughness = 0.82;
        if ("envMapIntensity" in m) m.envMapIntensity = 0.55;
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
  /* perf fix (2026-12-25): texture upgrades are budgeted — at
     most 3 loads start per tick, nearest first, the rest wait for
     the next tick — so entering a room no longer fires a burst of
     image decodes and GPU uploads into the same moment.
     always-visible fix (2026-12-26 — owner directive, shared with
     the PHOTOS museum): want never drops to null any more, so no
     panel is ever stripped back to the bare placeholder colour;
     every work keeps at least its sm texture. The build-time
     force pass now feeds the same budget instead of firing every
     load at once, so the baseline drains nearest-first from the
     moment the museum opens; error retries stay immediate. */
  var upgrades = [];
  placements.forEach(function (p) {
    var d = Math.hypot(p.x - cp.x, p.z - cp.z);
    if (p.group) p.group.visible = d < 46;
    var want = d < 7.5 ? "lg" : "sm";
    if (p.texLevel === "err") setWorkTexture(p, want);
    else if (want !== p.texLevel) upgrades.push({ p: p, want: want, d: d });
    if (p.model && p.modelState === "idle") {
      var dm = Math.hypot(p.modelPos.x - cp.x, p.modelPos.z - cp.z);
      if (dm < 34) loadModel(p);
    }
  });
  upgrades.sort(function (a, b) { return a.d - b.d; });
  for (var ui = 0; ui < Math.min(3, upgrades.length); ui++) setWorkTexture(upgrades[ui].p, upgrades[ui].want);
  for (var fi = 0; fi < furnGroups.length; fi++) {
    var fg = furnGroups[fi];
    fg.g.visible = Math.hypot(fg.x - cp.x, fg.z - cp.z) < 46;
  }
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
/* ---------------- walk-platform grammar (2026-12-25, owner:
   jump onto / over low objects) ----------------
   Colliders carry their real top height. A standable surface
   (a bench seat) stops blocking x/z once the visitor's feet
   reach its top, and supportAt() reports the surface under the
   visitor, so a jump can land on the seat and walking off its
   edge falls back to the floor. Low lips up to STEP_MAX are
   stepped over while walking; anything taller — pedestals,
   plinths, cases, ropes — keeps blocking exactly as before.
   The same grammar, values and wording live in the Photo
   Museum (photo-exhibit.js): the two museums share one walk
   system. Standard: layer-library viewer/walk-platform-
   STANDARD.md */
var STEP_MAX = 0.30;   /* step-over cap: a high stair riser / doorstep */
function supportAt(x, z) {
  var s = 0;
  for (var i = 0; i < furnColliders.length; i++) {
    var c = furnColliders[i];
    if (c.stand && Math.abs(x - c.x) <= c.hx && Math.abs(z - c.z) <= c.hz && c.top > s) s = c.top;
  }
  return s;
}
function resolveColliders(x, z) {
  for (var pass = 0; pass < 2; pass++) {
    var i, c, dx, dz;
    for (i = 0; i < pedColliders.length; i++) {
      c = pedColliders[i];
      dx = x - c.x; dz = z - c.z;
      if (Math.abs(dx) < 0.54 + PRAD && Math.abs(dz) < 0.54 + PRAD) {
        if (0.54 + PRAD - Math.abs(dx) < 0.54 + PRAD - Math.abs(dz)) x = c.x + (dx >= 0 ? 0.54 + PRAD : -(0.54 + PRAD));
        else z = c.z + (dz >= 0 ? 0.54 + PRAD : -(0.54 + PRAD));
      }
    }
    for (i = 0; i < modelColliders.length; i++) {
      c = modelColliders[i];
      dx = x - c.x; dz = z - c.z;
      if (Math.abs(dx) < c.hx + PRAD && Math.abs(dz) < c.hz + PRAD) {
        if (c.hx + PRAD - Math.abs(dx) < c.hz + PRAD - Math.abs(dz)) x = c.x + (dx >= 0 ? c.hx + PRAD : -(c.hx + PRAD));
        else z = c.z + (dz >= 0 ? c.hz + PRAD : -(c.hz + PRAD));
      }
    }
    for (i = 0; i < furnColliders.length; i++) {
      c = furnColliders[i];
      if (c.stand && M.yOff >= c.top - 1e-4) continue;   /* on / above a seat: it is ground, not a wall */
      dx = x - c.x; dz = z - c.z;
      if (Math.abs(dx) < c.hx + PRAD && Math.abs(dz) < c.hz + PRAD) {
        if (c.hx + PRAD - Math.abs(dx) < c.hz + PRAD - Math.abs(dz)) x = c.x + (dx >= 0 ? c.hx + PRAD : -(c.hx + PRAD));
        else z = c.z + (dz >= 0 ? c.hz + PRAD : -(c.hz + PRAD));
      }
    }
  }
  return { x: x, z: z };
}
function collide(nx, nz, px, pz) {
  var x = nx, z = nz;
  if (!insideWalk(x, z)) {
    if (insideWalk(x, pz)) z = pz;
    else if (insideWalk(px, z)) x = px;
    else { x = px; z = pz; }
  }
  var r = resolveColliders(x, z);
  if (insideWalk(r.x, r.z)) return r;
  return { x: x, z: z };
}
function moveBy(dx, dz) {
  var c = collide(M.x + dx, M.z + dz, M.x, M.z);
  M.x = c.x; M.z = c.z;
}
function startGlide(tx, tz, tyaw, p, onDone) {
  var dy = tyaw - M.yaw;
  while (dy > Math.PI) dy -= Math.PI * 2;
  while (dy < -Math.PI) dy += Math.PI * 2;
  M.glide = { x0: M.x, z0: M.z, yaw0: M.yaw, x1: tx, z1: tz, yaw1: M.yaw + dy,
    p0: M.pitch || 0, p1: 0,
    t0: performance.now(), dur: 880, p: p || null, onDone: onDone || null };
  M.vx = 0; M.vz = 0;
}
function glideStep(now) {
  var g = M.glide; if (!g) return;
  if (g.path) { pathGlideStep(now); return; }
  var t = Math.min(1, (now - g.t0) / g.dur);
  var e = t * t * t * (t * (t * 6 - 15) + 10);
  var gx0 = M.x, gz0 = M.z;
  M.x = g.x0 + (g.x1 - g.x0) * e;
  M.z = g.z0 + (g.z1 - g.z0) * e;
  var gc = collide(M.x, M.z, gx0, gz0);
  M.x = gc.x; M.z = gc.z;
  M.yaw = g.yaw0 + (g.yaw1 - g.yaw0) * e;
  M.pitch = g.p0 + (g.p1 - g.p0) * e;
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
  /* the offset is taken from the visitor's own position
     (the view point), not the camera's: after a teleport or
     a long glide arrival the camera can still be a frame —
     or a whole museum — behind, and sampling it framed
     works from inside walls and room corners */
  var off = { x: M.x - tgt.x, y: (EYE + (M.lift || 0)) - tgt.y, z: M.z - tgt.z };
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
  /* the camera stays inside the work's own room, even at
     wide orbits — never inside a wall */
  var oRoom = o.p.room;
  cx = Math.max(oRoom.x0 + 0.3, Math.min(oRoom.x1 - 0.3, cx));
  cy = Math.max(0.30, Math.min(4.25, cy));
  cz = Math.max(oRoom.zN + 0.3, Math.min(oRoom.zS - 0.3, cz));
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
  var doneFocus = function () {
    enterOrbit(p);
    if (openDetail) openDetailFor(p);
  };
  if (withGlide) {
    if (roomAt(M.x, M.z) !== p.room) {
      var legs = routeLegs(p.view.x, p.view.z, p.room);
      legs[legs.length - 1].yaw = p.view.yaw;
      startPathGlide(legs, doneFocus);
    } else startGlide(p.view.x, p.view.z, p.view.yaw, p, doneFocus);
  }
  else doneFocus();
}
function unfocusToWalk() {
  if (detailIsOpen() && window.ART_closeDetail) window.ART_closeDetail();
  M.orb = null;
  clearFocus();
  /* the walk resumes where the orbit camera actually is —
     resolved into the walkable union — not back at a corridor
     centre line (there is no single corridor any more) */
  if (camera) {
    var uc = collide(camera.position.x, camera.position.z, M.x, M.z);
    M.x = uc.x; M.z = uc.z;
    var fv = new THREE.Vector3();
    camera.getWorldDirection(fv);
    M.yaw = Math.atan2(-fv.x, -fv.z);
    M.pitch = Math.asin(Math.max(-1, Math.min(1, fv.y)));
  }
  M.vx = 0; M.vz = 0;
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
    M.x = p.view.x; M.z = p.view.z; M.yaw = p.view.yaw; M.pitch = 0; M.vx = 0; M.vz = 0;
    focusWork(p, false, true);
  })();
  return true;
}

/* ---------------- museum map ----------------
   Both maps are drawn from the layout itself — rooms, doors
   and placements are the single source of truth, so the plan
   always matches the building. The full map opens fitted to
   the WHOLE museum: every room and every work is on screen
   (the old map drew only the current era's strip — the rest
   was black). It zooms by pinch / wheel and pans by drag, like
   a map; work-name labels fade in as you zoom. Dots tap to a
   name card, open floor taps to a spot card, and "go here"
   walks the real route through the doorways. The mini-map
   shows the same plan in a window that follows the visitor. */
var ZONECOLORS = {
  ancient: "#6b4f2a", medieval: "#4a5d3a", renaissance: "#7a3b2e",
  earlymodern: "#2e5a6b", c19: "#5d4a7a", c20: "#7a5a2e",
  contemporary: "#3a6b5d"
};
function svgEl(tag, attrs) {
  var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (var k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}
function dotPos(p) {
  if (p.modelPos) return { x: p.modelPos.x, z: p.modelPos.z };
  if (p.ped) return { x: p.ped.x, z: p.ped.z };
  return { x: p.x + p.nx * 0.9, z: p.z + p.nz * 0.9 };
}
function mapLabel(g, x, yMap, text, size, fill) {
  var t = svgEl("text", { x: x, y: yMap, "text-anchor": "middle", "font-size": size,
    fill: fill || "#efe7d3", "font-family": "-apple-system, 'Hiragino Sans', sans-serif",
    "font-weight": "600" });
  t.textContent = text;
  g.appendChild(t);
  return t;
}
/* builds the shared plan group; registry (optional) collects
   work dots by key for the seen-gold refresh */
function buildMapWorld(registry, withWorkLabels) {
  var g = svgEl("g", {});
  rooms.forEach(function (r) {
    var fill = r.kind === "lobby" ? "#3a332a" : (ZONECOLORS[r.era] || "#444");
    g.appendChild(svgEl("rect", { x: r.x0, y: mapY(r.zN), width: r.x1 - r.x0, height: r.zS - r.zN,
      fill: fill, stroke: "rgba(232,201,106,.30)", "stroke-width": 0.07 }));
  });
  doors.forEach(function (d) {
    if (d.axis === "z") g.appendChild(svgEl("rect", { x: d.c - d.w / 2, y: mapY(d.at) - 0.32, width: d.w, height: 0.64, fill: "#14100d", opacity: 0.9 }));
    else g.appendChild(svgEl("rect", { x: d.at - 0.32, y: mapY(d.c) - d.w / 2, width: 0.64, height: d.w, fill: "#14100d", opacity: 0.9 }));
  });
  var zoneRects = [];
  rooms.forEach(function (r) {
    var cx = (r.x0 + r.x1) / 2, cy = mapY((r.zN + r.zS) / 2);
    if (r.kind === "lobby") {
      mapLabel(g, cx, cy + 0.4, tt(T.musTitle), 1.0);
      zoneRects.push({ x0: cx - tt(T.musTitle).length * 0.34, x1: cx + tt(T.musTitle).length * 0.34, y0: cy - 0.75, y1: cy + 0.75 });
    } else {
      var eraName = tt(eraDef(r.era)[4]);
      var regionName = roomRegionName(r);
      mapLabel(g, cx, cy + 0.15, eraName, r.eraFirst ? 1.2 : 0.98);
      mapLabel(g, cx, cy + 1.2, regionName, 0.76, "#b9ae97");
      var half = Math.max(eraName.length * 0.36, regionName.length * 0.3);
      zoneRects.push({ x0: cx - half, x1: cx + half, y0: cy - 1.05, y1: cy + 1.45 });
    }
  });
  if (registry) {
    placements.forEach(function (p) {
      var d = dotPos(p);
      var c = svgEl("circle", { cx: d.x, cy: mapY(d.z), r: 0.42,
        fill: M.seen[p.w.key] ? "#e8c96a" : "rgba(243,239,227,.85)",
        stroke: "rgba(10,8,6,.65)", "stroke-width": 0.09 });
      (registry[p.w.key] = registry[p.w.key] || []).push(c);
      g.appendChild(c);
    });
  }
  var labels = null;
  if (withWorkLabels) {
    labels = svgEl("g", {});
    var placedRects = zoneRects.slice();
    var ordered = placements.slice().sort(function (a, b) {
      return ((b.w.pageviews || 0) - (a.w.pageviews || 0)) || ((b.w.sitelinks || 0) - (a.w.sitelinks || 0));
    });
    ordered.forEach(function (p) {
      var d = dotPos(p);
      var title = wt(p.w, "title") || p.w.key;
      var fs = 0.72, wpx = title.length * fs * 0.56 + 0.25, hpx = fs * 1.3;
      var cands = [
        { x: d.x + 0.5, y: mapY(d.z) - hpx / 2 },
        { x: d.x - 0.5 - wpx, y: mapY(d.z) - hpx / 2 },
        { x: d.x - wpx / 2, y: mapY(d.z) - 0.55 - hpx },
        { x: d.x - wpx / 2, y: mapY(d.z) + 0.55 }
      ];
      for (var i = 0; i < cands.length; i++) {
        var r = { x0: cands[i].x, x1: cands[i].x + wpx, y0: cands[i].y, y1: cands[i].y + hpx };
        var clash = false;
        for (var j = 0; j < placedRects.length; j++) {
          var q = placedRects[j];
          if (r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0) { clash = true; break; }
        }
        if (!clash) {
          placedRects.push(r);
          var t = svgEl("text", { x: r.x0, y: r.y0 + fs * 0.98, "font-size": fs,
            fill: "#efe7d3", "font-family": "-apple-system, 'Hiragino Sans', sans-serif" });
          t.textContent = title;
          labels.appendChild(t);
          break;
        }
      }
    });
    labels.style.display = "none";
    g.appendChild(labels);
  }
  var pg = svgEl("g", {});
  var pc = svgEl("circle", { r: 0.62, fill: "#e8c96a", stroke: "#14100d", "stroke-width": 0.14 });
  /* view fan: a 70-degree sector ahead of the marker. The map is
     drawn in north-up (x, z - zN) space, so the fan's local -y
     axis must be rotated by -yaw to point where the visitor
     actually looks — see updateMinimap / updateFullMapPlayer. */
  var pw = svgEl("path", { d: "M0,0 L-1.25,-1.78 A2.18,2.18 0 0 1 1.25,-1.78 Z", fill: "rgba(232,201,106,.45)" });
  pg.appendChild(pw); pg.appendChild(pc);
  g.appendChild(pg);
  return { g: g, player: pg, labels: labels };
}
function eraCountOf(era) {
  for (var i = 0; i < segments.length; i++) if (segments[i].era === era) return segments[i].count;
  return 0;
}

var MM_W = 124, MM_H = 124;
var mmWorld = null, mmPlayer = null, mmDots = null;
function buildMinimap() {
  miniMap.innerHTML = "";
  mmDots = {};
  var built = buildMapWorld(mmDots, false);
  mmWorld = built.g; mmPlayer = built.player;
  var svg = svgEl("svg", { width: MM_W, height: MM_H, viewBox: "0 0 " + MM_W + " " + MM_H });
  svg.appendChild(mmWorld);
  miniMap.appendChild(svg);
}
function updateMinimap() {
  if (!M.mapsBuilt || !mmWorld) return;
  /* circular minimap (2026-12-24): the window stays centred on
     the visitor, so the marker sits at the middle of the circle
     and its view fan reads directly against the rooms around it.
     The fan rotation is -yaw: in the map's north-up (x, z - zN)
     space the visitor's forward vector is (-sin yaw, -cos yaw),
     which is where rotate(-yaw) aims the fan's local -y axis. */
  var WINW = 15, s = MM_W / WINW, winH = MM_H / s;
  var ox = M.x - WINW / 2;
  var oyT = mapY(M.z) - winH / 2;
  mmWorld.setAttribute("transform", "translate(" + (-ox * s).toFixed(1) + "," + (-oyT * s).toFixed(1) + ") scale(" + s.toFixed(3) + ")");
  if (mmPlayer) mmPlayer.setAttribute("transform",
    "translate(" + M.x.toFixed(2) + "," + mapY(M.z).toFixed(2) + ") rotate(" + (-(M.yaw * 180 / Math.PI)).toFixed(1) + ")");
  if (M.mapOpen) updateFullMapPlayer();
}

var fullSvg = null, fullViewG = null, fullPlayer = null, fullDots = null,
  fullZoneRects = null, selRing = null, fullLabels = null;
var mapView = { k: 1, kFit: 1, tx: 0, ty: 0 };
var mapSuppressClick = false;
function applyMapView() {
  if (!fullViewG) return;
  /* DC-F4 (2026-12-25): the full-map pan is range-limited — the plan
     must always overlap the map viewport by at least 72 px on both
     axes, so a two-finger / drag stress can never push it off-screen
     with no way back (the reset is fitMap, also on double-tap). */
  var mbr = mapBody.getBoundingClientRect();
  if (mbr.width > 0 && mapView.kFit > 0) {
    var pw2 = (PLANB.x1 - PLANB.x0) * mapView.k, ph2 = (PLANB.zS - PLANB.zN) * mapView.k;
    var keep = 72;
    mapView.tx = Math.max(-(PLANB.x0 * mapView.k) - pw2 + keep, Math.min(-(PLANB.x0 * mapView.k) + mbr.width - keep, mapView.tx));
    mapView.ty = Math.max(keep - mapY(PLANB.zS) * mapView.k, Math.min(mbr.height - keep - mapY(PLANB.zN) * mapView.k, mapView.ty));
  }
  fullViewG.setAttribute("transform", "translate(" + mapView.tx.toFixed(1) + "," + mapView.ty.toFixed(1) + ") scale(" + mapView.k.toFixed(4) + ")");
  if (fullLabels) fullLabels.style.display = mapView.k >= mapView.kFit * 2.0 ? "" : "none";
}
function fitMap() {
  if (!fullSvg) return;
  var bw = mapBody.clientWidth, bh = mapBody.clientHeight;
  if (!bw || !bh) return;
  var pw = PLANB.x1 - PLANB.x0, ph = PLANB.zS - PLANB.zN;
  var k = Math.min(bw / pw, bh / ph) * 0.985;
  mapView.k = k; mapView.kFit = k;
  mapView.tx = (bw - pw * k) / 2 - PLANB.x0 * k;
  mapView.ty = (bh - ph * k) / 2 - mapY(PLANB.zN) * k;
  applyMapView();
}
function zoomMap(nk, cxPx, cyPx) {
  nk = Math.max(mapView.kFit * 0.8, Math.min(mapView.kFit * 7, nk));
  var wx = (cxPx - mapView.tx) / mapView.k, wy = (cyPx - mapView.ty) / mapView.k;
  mapView.k = nk;
  mapView.tx = cxPx - wx * nk;
  mapView.ty = cyPx - wy * nk;
  applyMapView();
}
function buildFullMap() {
  mapBody.innerHTML = "";
  fullDots = {}; fullZoneRects = {};
  var built = buildMapWorld(fullDots, true);
  fullPlayer = built.player; fullLabels = built.labels;
  rooms.forEach(function (r) {
    if (!r.era) return;
    var rc = svgEl("rect", { x: r.x0, y: mapY(r.zN), width: r.x1 - r.x0, height: r.zS - r.zN,
      fill: "none", stroke: "#e8c96a", "stroke-width": 0.16, opacity: 0 });
    built.g.appendChild(rc);
    (fullZoneRects[r.era] = fullZoneRects[r.era] || []).push(rc);
  });
  selRing = svgEl("circle", { r: 0.95, fill: "none", stroke: "#e8c96a", "stroke-width": 0.16, opacity: 0 });
  built.g.appendChild(selRing);
  placements.forEach(function (p) {
    var d = dotPos(p);
    var hit = svgEl("circle", { cx: d.x, cy: mapY(d.z), r: 1.05, fill: "rgba(0,0,0,0)" });
    hit.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (mapSuppressClick) return;
      selectMapWork(p);
    });
    built.g.appendChild(hit);
  });
  rooms.forEach(function (r) {
    var v = roomCentreTarget(r);
    var mark = svgEl("circle", { cx: v.x, cy: mapY(v.z), r: 0.55, fill: "none",
      stroke: "rgba(232,201,106,.85)", "stroke-width": 0.13 });
    built.g.appendChild(mark);
    var hit = svgEl("circle", { cx: v.x, cy: mapY(v.z), r: 2.6, fill: "rgba(0,0,0,0)" });
    hit.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (mapSuppressClick) return;
      selectMapRoom(r);
    });
    built.g.appendChild(hit);
  });
  var svg = svgEl("svg", { width: "100%", height: "100%" });
  var viewG = svgEl("g", {});
  viewG.appendChild(built.g);
  svg.appendChild(viewG);
  svg.addEventListener("click", function (ev) {
    if (mapSuppressClick) return;
    var pt = svgPoint(svg, ev);
    if (pt) selectMapSpot(pt.x, pt.y);
  });
  bindMapGestures(svg);
  mapBody.appendChild(svg);
  fullSvg = svg; fullViewG = viewG;
  updateFullMapPlayer();
  fitMap();
}
function svgPoint(svg, ev) {
  if (!fullViewG || !fullViewG.getScreenCTM) return null;
  var pt = svg.createSVGPoint();
  pt.x = ev.clientX; pt.y = ev.clientY;
  var m = fullViewG.getScreenCTM();
  if (!m) return null;
  var p = pt.matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}
function bindMapGestures(svg) {
  var ptrs = {}, pinchD = 0, moved = 0, lastX = 0, lastY = 0;
  function nPtr() { return Object.keys(ptrs).length; }
  svg.addEventListener("pointerdown", function (e) {
    try { svg.setPointerCapture(e.pointerId); } catch (err) {}
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    lastX = e.clientX; lastY = e.clientY; moved = 0;
    mapSuppressClick = false;
    if (nPtr() === 2) {
      var ps = Object.values(ptrs);
      pinchD = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
    }
  });
  svg.addEventListener("pointermove", function (e) {
    if (!ptrs[e.pointerId]) return;
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    var rect = mapBody.getBoundingClientRect();
    if (nPtr() === 2) {
      var ps = Object.values(ptrs);
      var nd = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      var mx = (ps[0].x + ps[1].x) / 2 - rect.left, my = (ps[0].y + ps[1].y) / 2 - rect.top;
      if (pinchD > 0) zoomMap(mapView.k * nd / pinchD, mx, my);
      pinchD = nd;
      moved = 99;
    } else if (nPtr() === 1) {
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 2) {
        mapView.tx += dx; mapView.ty += dy;
        applyMapView();
      }
      lastX = e.clientX; lastY = e.clientY;
    }
  });
  var mapLastTap = 0;
  function endPtr(e) {
    delete ptrs[e.pointerId];
    if (moved > 6) mapSuppressClick = true;
    if (nPtr() < 2) pinchD = 0;
    /* DC-F4: double-tap on the full map resets the view to the fit
       (position + zoom together — fitMap restores both). */
    if (e.type === "pointerup" && moved <= 6 && nPtr() === 0) {
      var now = Date.now();
      if (mapLastTap && now - mapLastTap < 320) { mapLastTap = 0; fitMap(); }
      else mapLastTap = now;
    }
  }
  svg.addEventListener("pointerup", endPtr);
  svg.addEventListener("pointercancel", endPtr);
  svg.addEventListener("wheel", function (e) {
    e.preventDefault();
    var rect = mapBody.getBoundingClientRect();
    zoomMap(mapView.k * (e.deltaY < 0 ? 1.15 : 0.87), e.clientX - rect.left, e.clientY - rect.top);
  }, { passive: false });
}
function updateFullMapPlayer() {
  if (!M.mapsBuilt || !fullPlayer) return;
  fullPlayer.setAttribute("transform",
    "translate(" + M.x.toFixed(2) + "," + mapY(M.z).toFixed(2) + ") rotate(" + (-(M.yaw * 180 / Math.PI)).toFixed(1) + ")");
  if (fullZoneRects) {
    var cur = roomAt(M.x, M.z);
    Object.keys(fullZoneRects).forEach(function (era) {
      fullZoneRects[era].forEach(function (rc) {
        rc.setAttribute("opacity", cur && cur.era === era ? 0.95 : 0);
      });
    });
  }
}
function refreshMapDots() {
  [mmDots, fullDots].forEach(function (reg) {
    if (!reg) return;
    Object.keys(reg).forEach(function (key) {
      reg[key].forEach(function (c) {
        c.setAttribute("fill", M.seen[key] ? "#e8c96a" : "rgba(243,239,227,.85)");
      });
    });
  });
}
function selectMapWork(p) {
  M.mapSel = { kind: "work", p: p };
  mapInfo.textContent = wt(p.w, "title") + (wt(p.w, "artist") ? " · " + wt(p.w, "artist") : "");
  mapGoBtn.textContent = tt(T.mapToWork);
  mapGoBtn.disabled = false;
  var d = dotPos(p);
  if (selRing) { selRing.setAttribute("cx", d.x); selRing.setAttribute("cy", mapY(d.z)); selRing.setAttribute("opacity", 1); }
}
function selectMapSpot(x, zMap) {
  var z = zMap + PLANB.zN;
  var r = roomAt(x, z);
  x = Math.max(r.x0 + 0.6, Math.min(r.x1 - 0.6, x));
  z = Math.max(r.zN + 0.6, Math.min(r.zS - 0.6, z));
  M.mapSel = { kind: "spot", x: x, z: z };
  mapInfo.textContent = tt(T.mapSpot) + " · " + (r.era ? tt(eraDef(r.era)[4]) : tt(T.musTitle));
  mapGoBtn.textContent = tt(T.mapGo);
  mapGoBtn.disabled = false;
  if (selRing) { selRing.setAttribute("cx", x); selRing.setAttribute("cy", mapY(z)); selRing.setAttribute("opacity", 1); }
}
function roomRegionName(r) {
  if (!r || r.kind === "lobby") return tt(T.musTitle);
  return r.region === "other" ? tt(T.otherRegions) : tt(REGIONS[r.region] || {});
}
function roomThemeName(r) {
  if (!r || r.kind === "lobby") return tt(T.musTitle);
  return tt(eraDef(r.era)[4]) + " · " + roomRegionName(r);
}
/* the room-centre map action (owner, 2026-12-23): the target
   is the room's geometric centre, pushed clear of pedestals,
   furniture and models and clamped inside the room — the
   same sanitising the works' view points get */
function roomCentreTarget(r) {
  var v = { x: (r.x0 + r.x1) / 2, z: (r.zN + r.zS) / 2 };
  function clampRoom() {
    v.x = Math.max(r.x0 + 0.55, Math.min(r.x1 - 0.55, v.x));
    v.z = Math.max(r.zN + 0.55, Math.min(r.zS - 0.55, v.z));
  }
  function push(list, square) {
    list.forEach(function (c) {
      var hx = square ? 0.54 : c.hx, hz = square ? 0.54 : c.hz;
      var dx = v.x - c.x, dz = v.z - c.z;
      if (Math.abs(dx) < hx + 0.48 && Math.abs(dz) < hz + 0.48) {
        if (hx + 0.48 - Math.abs(dx) < hz + 0.48 - Math.abs(dz)) v.x = c.x + (dx >= 0 ? hx + 0.48 : -(hx + 0.48));
        else v.z = c.z + (dz >= 0 ? hz + 0.48 : -(hz + 0.48));
      }
    });
  }
  for (var pass = 0; pass < 2; pass++) {
    push(pedColliders, true);
    push(furnColliders, false);
    if (typeof modelColliders !== "undefined" && modelColliders) push(modelColliders, false);
  }
  clampRoom();
  return v;
}
/* face the room's works on arrival: look along the average
   inward normal of the room's placements, reversed; the
   lobby faces north, toward the galleries */
function roomFaceYaw(r) {
  var sx = 0, sz = 0, n = 0;
  placements.forEach(function (p) {
    if (p.room !== r) return;
    sx += p.nx; sz += p.nz; n++;
  });
  if (!n) return 0;
  var dx = -sx / n, dz = -sz / n;
  if (Math.hypot(dx, dz) < 0.05) return 0;
  return Math.atan2(-dx, -dz);
}
function selectMapRoom(r) {
  var v = roomCentreTarget(r);
  M.mapSel = { kind: "room", x: v.x, z: v.z, room: r, yaw: roomFaceYaw(r) };
  mapInfo.textContent = roomThemeName(r) + " · " + tt(T.mapCentre);
  mapGoBtn.textContent = tt(T.mapGo);
  mapGoBtn.disabled = false;
  if (selRing) { selRing.setAttribute("cx", v.x); selRing.setAttribute("cy", mapY(v.z)); selRing.setAttribute("opacity", 1); }
}
function openMap() {
  if (!M.open || M.glideLock) return;
  if (!M.mapsBuilt) buildMaps();
  buildFullMap();
  M.mapOpen = true;
  M.mapSel = null;
  mapInfo.textContent = "";
  mapGoBtn.disabled = true;
  if (selRing) selRing.setAttribute("opacity", 0);
  mapModal.hidden = false;
  updateFullMapPlayer();
  if (window.requestAnimationFrame) requestAnimationFrame(fitMap);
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
    pitch0: M.pitch || 0,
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
      var px0 = M.x, pz0 = M.z;
      M.x = sg.x0 + (sg.x1 - sg.x0) * lt;
      M.z = sg.z0 + (sg.z1 - sg.z0) * lt;
      var pc2 = collide(M.x, M.z, px0, pz0);
      M.x = pc2.x; M.z = pc2.z;
      break;
    }
    acc += sg.d;
  }
  if (g.hasYaw) M.yaw = g.yaw0 + (g.yaw1 - g.yaw0) * e;
  M.pitch = (g.pitch0 || 0) * (1 - e);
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
    var legs = routeLegs(v.x, v.z, p.room);
    legs[legs.length - 1].yaw = v.yaw;
    startPathGlide(legs, function () { focusWork(p, false, false); });
  } else if (sel.kind === "room") {
    var legsR = routeLegs(sel.x, sel.z, sel.room);
    legsR[legsR.length - 1].yaw = sel.yaw;
    startPathGlide(legsR, null);
  } else {
    var r = roomAt(sel.x, sel.z);
    var legs2 = routeLegs(sel.x, sel.z, r);
    var dz = sel.z - M.z;
    legs2[legs2.length - 1].yaw = Math.abs(dz) > 0.4 ? (dz < 0 ? 0 : Math.PI) : M.yaw;
    startPathGlide(legs2, null);
  }
}
miniMap.addEventListener("click", function () { openMap(); });
miniMap.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
mapCloseBtn.addEventListener("click", function () { closeMap(); });
mapGoBtn.addEventListener("click", function () { travelTo(M.mapSel); });
function buildMaps() {
  buildMinimap();
  M.mapsBuilt = true;
}

/* ---------------- input ---------------- */
var COARSE = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
var joyPointerId = null;
function orbitActive() { return !!(M.focus && M.orb && !M.glide && !detailIsOpen()); }
/* jump (button + Space): defined at module scope — the keydown
   handler lives outside bindInput and must reach it too */
function doJump() {
  if (!M.open || M.focus || M.orb || M.glide || M.glideLock || detailIsOpen() || !panel.hidden || M.mapOpen) return;
  if (M.yOff <= supportAt(M.x, M.z) + 0.001 && M.vy === 0) M.vy = 4.1; /* walk-platform grammar: discrete-step apex ~= 0.59 m, clears the 0.51 m bench seat (measured — 3.7 peaked at 0.462 m, below the seat) */
}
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
      /* game-style look (owner, 2026-12-23): a drag turns the
         head — horizontal yaws, vertical pitches within a
         natural ±70° — on touch and mouse alike. Walking is
         the stick's / keys' / wheel's job; movement stays
         based on the yaw heading, so pitch never breaks it. */
      M.yaw -= dx * 0.0042;
      /* pitch reaches +-1.54 rad (~88 deg, user, 2026-12-24): the old
         +-70 deg wall stopped a look up/down well short of vertical */
      M.pitch = Math.max(-1.54, Math.min(1.54, (M.pitch || 0) - dy * 0.0042));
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
     the Photo Museum stick: the base element itself, plus a small
     scene-side pad around the base's fixed home at the lower-left
     corner. (2026-12-24: the old floating claim zone — left 55% /
     lower 78% of the view — swallowed centre taps meant for works,
     so the base now stays at its corner and only a touch that
     starts on or near the base may claim the stick; the rest of
     the scene, centre included, belongs to look / tap.) */
  var joyId = null, joyCx = 0, joyCy = 0, joyTouchId = null;
  function joyClaimed() { return joyId !== null || joyTouchId !== null; }
  var JOY_PAD = 44;
  function inJoyHome(cx, cy) {
    var jr = joy.getBoundingClientRect();
    if (!jr.width) return false;
    return cx >= jr.left - JOY_PAD && cx <= jr.right + JOY_PAD &&
           cy >= jr.top - JOY_PAD && cy <= jr.bottom + JOY_PAD;
  }
  function joyHomeCentre() {
    var jr = joy.getBoundingClientRect();
    if (!jr.width) return null;
    return { x: jr.left + jr.width / 2, y: jr.top + jr.height / 2 };
  }
  function startJoyAt(cx, cy) {
    if (M.focus || M.glideLock) return false; /* the stick belongs to walking only */
    var r = view.getBoundingClientRect();
    joyCx = cx; joyCy = cy;
    var hw = joy.offsetWidth / 2;   /* centre on the touch with the stick's actual size (96px under the compact rule, not always 116px) */
    joy.style.left = (cx - r.left - hw) + "px";
    joy.style.top = (cy - r.top - hw) + "px";
    joy.style.bottom = "auto";
    joy.classList.add("on");
    M.joyOn = true;
    M.glide = null;
    return true;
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
    joy.style.left = ""; joy.style.top = ""; joy.style.bottom = "";   /* rest position is the stylesheet's (safe-area + compact rules), never an inline pin */
    if (!COARSE) joy.classList.remove("on");
  }
  /* dash (hold) + jump — PHOTOS bindings: the buttons claim
     their own touches at the source (pointerdown plus a
     redundant touchstart for iOS WebViews); dash releases on
     pointerup / cancel / lost capture */
  (function () {
    var off = function () { M.dashBtn = false; dashBtn.classList.remove("on"); };
    var on = function (e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      M.dashBtn = true;
      dashBtn.classList.add("on");
      if (e && e.pointerId !== undefined) { try { dashBtn.setPointerCapture(e.pointerId); } catch (err) {} }
    };
    dashBtn.addEventListener("pointerdown", on);
    dashBtn.addEventListener("touchstart", on, { passive: false });
    dashBtn.addEventListener("pointerup", off);
    dashBtn.addEventListener("pointercancel", off);
    dashBtn.addEventListener("lostpointercapture", off);
    dashBtn.addEventListener("touchend", off);
    dashBtn.addEventListener("touchcancel", off);
    var jmp = function (e) { if (e) { e.preventDefault(); e.stopPropagation(); } doJump(); };
    jumpBtn.addEventListener("pointerdown", jmp);
    jumpBtn.addEventListener("touchstart", jmp, { passive: false });
    jumpBtn.addEventListener("click", jmp);
  })();
  joy.addEventListener("pointerdown", function (e) {
    e.preventDefault(); e.stopPropagation();
    if (!COARSE || joyClaimed()) return;
    var jr = joy.getBoundingClientRect();
    if (!startJoyAt(jr.left + jr.width / 2, jr.top + jr.height / 2)) return;
    joyId = e.pointerId; joyPointerId = e.pointerId;
    if (Math.hypot(e.clientX - joyCx, e.clientY - joyCy) > 4) joyDeflect(e.clientX, e.clientY);
  });
  glHost.addEventListener("pointerdown", function (e) {
    if (!COARSE || joyClaimed()) return;
    if (!inJoyHome(e.clientX, e.clientY)) return;
    var c = joyHomeCentre();
    if (!c || !startJoyAt(c.x, c.y)) return;
    joyId = e.pointerId; joyPointerId = e.pointerId;
    if (Math.hypot(e.clientX - joyCx, e.clientY - joyCy) > 4) joyDeflect(e.clientX, e.clientY);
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
    if (!startJoyAt(cx, cy)) return;
    joyTouchId = t.identifier;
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
    if (!inJoyHome(t.clientX, t.clientY)) return;
    var c = joyHomeCentre();
    if (c) claimTouch(t, c.x, c.y);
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
  if (k === " " || k === "spacebar") { e.preventDefault(); doJump(); return; }
  M.keys[k] = true;
});
window.addEventListener("keyup", function (e) {
  if (!M.open) return;
  M.keys[(e.key || "").toLowerCase()] = false;
});
overlay.addEventListener("gesturestart", function (e) { e.preventDefault(); });
overlay.addEventListener("gesturechange", function (e) { e.preventDefault(); });
overlay.addEventListener("gestureend", function (e) { e.preventDefault(); });
topBar.addEventListener("wheel", function (e) { e.preventDefault(); }, { passive: false });
[guideBtn, fsBtn, closeBtn, enterBtn, errBtn, mapCloseBtn, mapGoBtn, dashBtn, jumpBtn].forEach(function (b) {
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
/* Fallback frame sizing follows the real visible viewport (same
   pattern as MEDICINE's --m3-vvw/--m3-vvh): --am-vvw / --am-vvh carry
   the visualViewport size, synced on resize, orientationchange and
   visualViewport resize, so on WebViews where inset:0 / 100dvh track
   the layout viewport instead of the visible one (in-app browsers)
   the frame — and the guide card inside it — still fits the screen
   the user actually sees. The vars only take effect under
   .am-fs-fake; every other state keeps the plain CSS sizing. */
function syncAmVv() {
  var vv = window.visualViewport;
  var w = vv ? Math.round(vv.width) : window.innerWidth;
  var h = vv ? Math.round(vv.height) : window.innerHeight;
  if (w > 0) overlay.style.setProperty("--am-vvw", w + "px");
  if (h > 0) overlay.style.setProperty("--am-vvh", h + "px");
}
window.addEventListener("resize", syncAmVv);
window.addEventListener("orientationchange", function () { setTimeout(syncAmVv, 120); });
if (window.visualViewport) window.visualViewport.addEventListener("resize", syncAmVv);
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
  syncAmVv();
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
  /* self-healing sync: once the event queue settles, recompute
     the button state from the ground truth (audit R3) */
  setTimeout(function () { if (M.open) onFsChange(); }, 1500);
  var wantFs = !(fsFallback || document.fullscreenElement || document.webkitFullscreenElement || M._fsPending);
  try {
    if ((fsFallback || document.fullscreenElement || document.webkitFullscreenElement) && M._fsPending) M._fsExitOnLand = true;
    if (fsFallback) {
      exitFsFallback();
      /* a native fullscreen can be stacked under the fallback
         (the delayed guard below races it): one click must
         leave both, or the button looks dead (audit R3) */
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        var ex0 = document.exitFullscreen || document.webkitExitFullscreen;
        if (ex0) ex0.call(document);
      }
    }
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
        if (pr && pr.then) {
          M._fsPending = true;
          var clearPending = function () { M._fsPending = false; };
          pr.then(clearPending, clearPending);
        }
        if (pr && pr.catch) pr.catch(function () { enterFsFallback(); });
        var attempt = (toggleFs._n = (toggleFs._n || 0) + 1);
        setTimeout(function () {
          if (toggleFs._n === attempt && M.open && !fsActive() && !fsFallback && !M._fsPending) enterFsFallback();
        }, 450);
        setTimeout(function () {
          if (toggleFs._n === attempt && M.open && !fsFallback &&
              (document.fullscreenElement === overlay || document.webkitFullscreenElement === overlay) &&
              !(fsCoversVp(overlay) && fsDisplayFull())) {
            var ex2 = document.exitFullscreen || document.webkitExitFullscreen;
            try { if (ex2) ex2.call(document); } catch (e) {}
            /* the fallback waits until the native exit has
               actually landed — entering it while the native
               fullscreen is still up stacks the two states
               and desyncs the toggle (audit R3) */
            var waited = 0;
            var iv = setInterval(function () {
              waited += 60;
              if (!fsActive() || waited > 900) {
                clearInterval(iv);
                if (M.open && !fsActive() && toggleFs._n === attempt && !fsFallback) enterFsFallback();
              }
            }, 60);
          }
        }, 800);
      } else enterFsFallback();
    }
  } catch (e) { enterFsFallback(); }
  /* reflect the intent at once: under a slow event queue the
     fullscreenchange can lag seconds behind the click, and a
     button that does not react reads as dead (audit R3).
     onFsChange remains the ground-truth corrector. */
  M.fs = wantFs;
  fsBtn.innerHTML = wantFs ? SVG_FS_OUT : SVG_FS_IN;
  fsBtn.setAttribute("aria-label", tt(wantFs ? T.fullExit : T.full));
  onResize();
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
  if (M._fsExitOnLand) {
    M._fsExitOnLand = false;
    if (fsActive()) {
      var exL = document.exitFullscreen || document.webkitExitFullscreen;
      if (exL) { try { exL.call(document); } catch (e) {} }
    }
  }
  syncAmVv();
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
var prMax = 2, prEma = 16, prNext = 0;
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
    /* PHOTOS dash grammar: the stick pushed to its edge is
       the 5.2 tier; the held dash button (or Shift) is its
       own faster tier at 7.8, so the button always makes a
       perceptible difference. ART's walk tier stays 3.4. */
    var joyMag = M.joyOn ? Math.hypot(M.joyX, M.joyY) : 0;
    var sp = (M.dashBtn || M.keys["shift"]) ? 7.8 : (joyMag >= 0.95 ? 5.2 : 3.4);
    M.dashTier = sp;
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
  /* jump physics (PHOTOS values): a gravity arc advanced every
     frame. The landing is the support under the visitor — a
     bench seat when the arc ends over one, the floor otherwise —
     and walking off a seat's edge falls back to the floor. */
  var supY = supportAt(M.x, M.z);
  if (M.vy === 0 && M.yOff <= supY + 0.001 && supY - M.yOff <= STEP_MAX) {
    M.yOff = supY;   /* grounded: follow the support, stepping up low lips */
  } else if (M.vy !== 0 || M.yOff > supY) {
    M.vy -= 12.5 * dt;
    M.yOff += M.vy * dt;
    if (M.vy <= 0 && M.yOff <= supY) { M.yOff = supY; M.vy = 0; }
    if (M.yOff < 0) { M.yOff = 0; M.vy = 0; }
    if (M.yOff > M.peakY) M.peakY = M.yOff;
  }
  if (M.orb && !M.glide) orbitStep(dt);
  else {
    camera.position.set(M.x, EYE + (M.lift || 0) + (M.yOff || 0), M.z);
    camera.rotation.y = M.yaw;
    camera.rotation.x = M.pitch || 0;
  }
  var actsOn = COARSE && !M.focus && !M.glide && !M.glideLock && !M.mapOpen && panel.hidden && !detailIsOpen();
  if (actsOn !== M._actsOn) { M._actsOn = actsOn; acts.classList.toggle("on", !!actsOn); }
  /* the minimap is walk chrome: while the guide panel is up
     it would sit half under the panel (the owner's overlap
     screenshot), so it yields until the panel closes */
  var mmVis = panel.hidden;
  if (mmVis !== M._mmVis) { M._mmVis = mmVis; miniMap.style.visibility = mmVis ? "" : "hidden"; }
  updateMinimap();
  var s = segAt(M.z);
  if (s && s.era !== lastEra) { lastEra = s.era; refreshHud(); }
  texAcc += dt;
  if (texAcc > 0.35) { texAcc = 0; texTick(); }
  /* adaptive resolution (2026-12-25): when frames run long, step
     the pixel ratio down toward 1.0; when headroom returns, step
     back up toward prMax. The CSS size never changes, so layout
     and framing are untouched — only render resolution breathes. */
  prEma = prEma * 0.96 + (dt * 1000) * 0.04;
  if (ts > prNext) {
    prNext = ts + 2000;
    var curPr = renderer.getPixelRatio();
    if (prEma > 26 && curPr > 1.01) { renderer.setPixelRatio(Math.max(1, Math.round((curPr - 0.25) * 100) / 100)); onResize(); }
    else if (prEma < 12.5 && curPr < prMax) { renderer.setPixelRatio(Math.min(prMax, Math.round((curPr + 0.25) * 100) / 100)); onResize(); }
  }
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
  M.yOff = 0; M.vy = 0; M.pitch = 0; M.dashBtn = false; dashBtn.classList.remove("on");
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
