/* PHOTO REVIEW — PH-01..PH-10 (2026-12-21 fresh-review lane).
   A hub of ways into the wall, added ahead of the chapters. Everything here
   is built from measured data only:
   - capture dates/times: album records (photo-review-data.js, from
     album_records_edited.json assetDate/timeZone)
   - colour & light tags: pixel statistics of the processed xs tier
   - contest entries: the crate data already published on this page;
     results only where the GuruShots house ledger names the photo
   - walked lines: album GPS rounded to 2 decimals (~1km) before shipping;
     no coordinate is ever printed as text
   Favourites live in localStorage only ("pw-my-wall-v1"). Nothing is sent. */
(function () { function init() {
  var S_ALL = {"en":{"close":"Close","crateEntries":"entries","crateNote":"Every entry sent to GuruShots, October to December 2025, grouped by contest. Tap a title to open the print.","crateTitle":"The contest crate, with context","favAdd":"Keep on my wall","favRemove":"On my wall","finderTitle":"Find by colour and light","fr_black":"Black","fr_bone":"Bone","fr_gilt":"Gilt","fr_walnut":"Walnut","frameColour":"Frame","frameNote":"Representative frames only. The photograph itself never changes — only the wall and the frame around it.","frameTitle":"Imagine it framed","framesWord":"frames","hubSub":"Short routes first. The chapters are still all below.","hubTitle":"Ways into the wall","lensAround":"A second before, a second after","lensNote":"These frames carry an extra reading in the lightbox — open one and look below the caption.","lensSubj":"From the subject's side","lensTitle":"Read with two lenses","myWallEmpty":"Nothing here yet. Open any frame and tap the star to keep it on your own wall.","myWallNote":"Kept only on this device. Nothing is sent anywhere.","myWallTitle":"My wall","next":"Next","noteAs":"as","noteCrate":"Entered in","noteRun":"frames within the same half hour — one run of shooting.","noteShot":"Shot","noteTitle":"From the camera roll","nowLine":"Right now","onThisDay":"On this day, other years","onThisDayNear":"Near this day, other years","prev":"Previous","route5":"Five minutes, whole wall","route5d":"Eight frames, one from each chapter — the fastest way to feel the whole archive.","routeLight":"Today's light","routeLightD":"Frames that match the light outside right now.","routeStreet":"Street sounds","routeStreetD":"Eight frames from the street chapter, in the order they hang.","routesTitle":"Three short routes","season_autumn":"autumn","season_spring":"spring","season_summer":"summer","season_winter":"winter","slowBtn":"Look slowly","slowHint":"One frame at a time. Nothing moves until you ask.","start":"Start here","tag_blue":"Blue","tag_bright":"Bright","tag_cool":"Cool","tag_dark":"Dark","tag_dawn":"Dawn","tag_dusk":"Dusk","tag_gold":"Gold","tag_golden":"Golden hour","tag_green":"Green","tag_midday":"Midday","tag_mono":"Monochrome","tag_morning":"Morning","tag_night":"Night","tag_red":"Red","tag_warm":"Warm","walkNote":"Days with three or more located frames, joined in shooting order. Positions are rounded to about a kilometre — the line is the walk, not the address.","walkTitle":"Walked lines","wallColour":"Wall","wall_charcoal":"Charcoal","wall_clay":"Clay","wall_ink":"Deep brown","wall_paper":"Paper","wall_sage":"Sage","resRank":"Rank","resVotes":"votes","resFinal":"final result","resLast":"at the last recorded check"},"ja":{"close":"閉じる","crateEntries":"件の出場","crateNote":"2025年10月〜12月に GuruShots へ送った出場作を、コンテストごとにまとめました。タイトルをタップするとプリントが開きます。","crateTitle":"コンテストの木箱、文脈つき","favAdd":"自分の壁に残す","favRemove":"自分の壁にあります","finderTitle":"色と光で探す","fr_black":"黒","fr_bone":"骨色","fr_gilt":"金箔","fr_walnut":"ウォールナット","frameColour":"額","frameNote":"代表写真だけのプレビューです。写真そのものの色・形は変えません — 変わるのは壁と額だけ。","frameTitle":"額装を想像する","framesWord":"枚","hubSub":"まず短い順路から。章は全部、この下に残っています。","hubTitle":"壁への入り方","lensAround":"シャッターの1秒前後","lensNote":"この写真たちは、ライトボックスのキャプションの下にもう1つの読みを持っています。開いて見てください。","lensSubj":"被写体の側から","lensTitle":"2つのレンズで読む","myWallEmpty":"まだ何もありません。どれか1枚を開いて星を押すと、自分の壁に残ります。","myWallNote":"この端末の中だけに保存されます。どこへも送信されません。","myWallTitle":"自分の壁","next":"次へ","noteAs":"題名","noteCrate":"出場","noteRun":"枚が同じ30分以内 — ひと続きの撮影。","noteShot":"撮影","noteTitle":"撮影メモ","nowLine":"いまの壁","onThisDay":"去年の今日","onThisDayNear":"この日の近く、別の年","prev":"前へ","route5":"5分で壁ぜんぶ","route5d":"各章から1枚ずつ、8枚だけ。全アーカイブの空気を一番速くつかむ順路。","routeLight":"今日の光","routeLightD":"いま外にある光と合う写真だけを集めた順路。","routeStreet":"街の音がする写真","routeStreetD":"街の章から、掛かっている順に8枚。","routesTitle":"短い順路 3つ","season_autumn":"秋","season_spring":"春","season_summer":"夏","season_winter":"冬","slowBtn":"ゆっくり見る","slowHint":"1枚だけ、全画面で。あなたが操作するまで、何も動きません。","start":"ここから見る","tag_blue":"青い","tag_bright":"明るい","tag_cool":"涼しい","tag_dark":"暗い","tag_dawn":"夜明け","tag_dusk":"黄昏","tag_gold":"金色の","tag_golden":"夕方の光","tag_green":"緑の","tag_midday":"昼","tag_mono":"モノクロ","tag_morning":"朝","tag_night":"夜","tag_red":"赤い","tag_warm":"暖かい","walkNote":"位置のある写真が3枚以上ある日を、撮った順に線でつないだもの。位置は約1kmの粒度に丸めてあります — 線は歩行の記録で、住所ではありません。","walkTitle":"歩いた線","wallColour":"壁","wall_charcoal":"炭色","wall_clay":"粘土色","wall_ink":"深い茶","wall_paper":"紙色","wall_sage":"セージ","resRank":"順位","resVotes":"票","resFinal":"最終結果","resLast":"記録にある最後の確認時点"},"de":{"close":"Schließen","crateEntries":"Einträge","crateNote":"Alle bei GuruShots eingereichten Beiträge von Oktober bis Dezember 2025, nach Wettbewerben geordnet. Tippen Sie auf einen Titel, um das Bild zu öffnen.","crateTitle":"Die Wettbewerbskiste, mit Kontext","favAdd":"An meiner Pinnwand behalten","favRemove":"An meiner Wand","finderTitle":"Nach Farbe und Licht suchen","fr_black":"Schwarz","fr_bone":"Knochen","fr_gilt":"Vergoldet","fr_walnut":"Walnuss","frameColour":"Rahmen","frameNote":"Es handelt sich lediglich um repräsentative Bilder. Das Foto selbst ändert sich nie – nur die Wand und der Rahmen darum herum.","frameTitle":"Stell dir das Bild in einem Rahmen vor","framesWord":"Rahmen","hubSub":"Zuerst die kurzen Routen. Die Kapitel sind weiterhin alle unten aufgeführt.","hubTitle":"Zugänge zur Mauer","lensAround":"Eine Sekunde davor, eine Sekunde danach","lensNote":"Diese Bilder enthalten in der Leuchtbox einen zusätzlichen Text – öffnen Sie eines davon und schauen Sie unter die Bildunterschrift.","lensSubj":"Aus der Sicht des Betroffenen","lensTitle":"Aus zwei Perspektiven betrachten","myWallEmpty":"Hier ist noch nichts zu sehen. Öffne ein beliebiges Bild und tippe auf den Stern, um es an deiner eigenen Pinnwand zu speichern.","myWallNote":"Die Daten werden ausschließlich auf diesem Gerät gespeichert. Es werden keine Daten an Dritte übermittelt.","myWallTitle":"Meine Pinnwand","next":"Weiter","noteAs":"als","noteCrate":"Eingetragen am","noteRun":"Bilder innerhalb derselben halben Stunde – eine einzige Aufnahme.","noteShot":"Schuss","noteTitle":"Aus der Fotogalerie","nowLine":"Gerade jetzt","onThisDay":"An diesem Tag in anderen Jahren","onThisDayNear":"Um diesen Tag herum, in anderen Jahren","prev":"Zurück","route5":"Fünf Minuten, die ganze Wand","route5d":"Acht Bilder, jeweils eines aus jedem Kapitel – der schnellste Weg, einen Eindruck vom gesamten Archiv zu gewinnen.","routeLight":"Das Licht von heute","routeLightD":"Gläser, die genau zum aktuellen Licht draußen passen.","routeStreet":"Straßengeräusche","routeStreetD":"Acht Bilder aus dem Kapitel „Straße“, in der Reihenfolge, in der sie aufgehängt sind.","routesTitle":"Drei kurze Routen","season_autumn":"Herbst","season_spring":"Frühling","season_summer":"Sommer","season_winter":"Winter","slowBtn":"Schau dir das in Ruhe an","slowHint":"Ein Bild nach dem anderen. Nichts bewegt sich, bis du es befiehlst.","start":"Hier beginnen","tag_blue":"Blau","tag_bright":"Hell","tag_cool":"Cool","tag_dark":"Dunkel","tag_dawn":"Morgendämmerung","tag_dusk":"Abenddämmerung","tag_gold":"Gold","tag_golden":"Goldene Stunde","tag_green":"Grün","tag_midday":"Mittag","tag_mono":"Monochrom","tag_morning":"Guten Morgen","tag_night":"Nacht","tag_red":"Rot","tag_warm":"Warm","walkNote":"Tage mit drei oder mehr lokalisierten Bildern, die in der Reihenfolge der Aufnahme angeordnet sind. Die Positionen sind auf etwa einen Kilometer gerundet – die Linie entspricht dem Weg, nicht der Adresse.","walkTitle":"Abgegangene Linien","wallColour":"Wand","wall_charcoal":"Holzkohle","wall_clay":"Ton","wall_ink":"Dunkelbraun","wall_paper":"Papier","wall_sage":"Salbei","resRank":"Rang","resVotes":"Stimmen","resFinal":"Endergebnis","resLast":"bei der letzten erfassten Überprüfung"},"es":{"close":"Cerrar","crateEntries":"entradas","crateNote":"Todas las participaciones enviadas a GuruShots entre octubre y diciembre de 2025, agrupadas por concurso. Toca un título para abrir la imagen.","crateTitle":"La caja del concurso, con contexto","favAdd":"Lo voy a guardar en mi muro","favRemove":"En mi muro","finderTitle":"Buscar por color y luz","fr_black":"Negro","fr_bone":"Hueso","fr_gilt":"Dorado","fr_walnut":"Nogal","frameColour":"Marco","frameNote":"Solo marcos representativos. La fotografía en sí nunca cambia; solo cambian la pared y el marco que la rodea.","frameTitle":"Imagínatelo enmarcado","framesWord":"marcos","hubSub":"Empecemos por las rutas cortas. A continuación siguen todos los capítulos.","hubTitle":"Formas de acceder a la pared","lensAround":"Un segundo antes, un segundo después","lensNote":"Estos recuadros contienen información adicional en la caja de luz: abre uno y mira debajo del pie de foto.","lensSubj":"Desde el punto de vista del sujeto","lensTitle":"Lee desde dos perspectivas","myWallEmpty":"Aquí todavía no hay nada. Abre cualquier marco y pulsa la estrella para guardarlo en tu propio muro.","myWallNote":"Se almacena únicamente en este dispositivo. No se envía nada a ningún sitio.","myWallTitle":"Mi muro","next":"Siguiente","noteAs":"como","noteCrate":"Inscrito en","noteRun":"fotogramas en la misma media hora: una sola sesión de rodaje.","noteShot":"Tiro","noteTitle":"Del carrete","nowLine":"Ahora mismo","onThisDay":"En este día, otros años","onThisDayNear":"En torno a esta fecha, otros años","prev":"Anterior","route5":"Cinco minutos, toda la pared","route5d":"Ocho fotogramas, uno de cada capítulo: la forma más rápida de hacerse una idea del archivo al completo.","routeLight":"La luz de hoy","routeLightD":"Marcos que combinan con la luz que hay ahora mismo fuera.","routeStreet":"Sonidos de la calle","routeStreetD":"Ocho fotogramas del capítulo dedicado a la calle, en el orden en que están colgados.","routesTitle":"Tres rutas cortas","season_autumn":"otoño","season_spring":"primavera","season_summer":"verano","season_winter":"invierno","slowBtn":"Mira despacio","slowHint":"Un fotograma tras otro. Nada se mueve hasta que tú lo pidas.","start":"Empieza por aquí","tag_blue":"Azul","tag_bright":"Brillante","tag_cool":"Genial","tag_dark":"Oscuro","tag_dawn":"Amanecer","tag_dusk":"Anochecer","tag_gold":"Oro","tag_golden":"La hora dorada","tag_green":"Verde","tag_midday":"Mediodía","tag_mono":"Monocromo","tag_morning":"Buenos días","tag_night":"Noche","tag_red":"Rojo","tag_warm":"Cálido","walkNote":"Días en los que se han localizado tres o más fotogramas, ordenados según el orden de captura. Las posiciones se redondean a aproximadamente un kilómetro: la línea corresponde al recorrido a pie, no a la dirección.","walkTitle":"Líneas recorridas","wallColour":"Pared","wall_charcoal":"Carbón vegetal","wall_clay":"Arcilla","wall_ink":"Marrón oscuro","wall_paper":"Papel","wall_sage":"Salvia","resRank":"Clasificación","resVotes":"votos","resFinal":"resultado final","resLast":"en la última comprobación registrada"},"fr":{"close":"Fermer","crateEntries":"entrées","crateNote":"Toutes les participations envoyées à GuruShots entre octobre et décembre 2025, classées par concours. Appuyez sur un titre pour ouvrir la photo.","crateTitle":"La caisse du concours, avec son contexte","favAdd":"À accrocher sur mon mur","favRemove":"Sur mon mur","finderTitle":"Rechercher par couleur et luminosité","fr_black":"Noir","fr_bone":"Os","fr_gilt":"Doré","fr_walnut":"Noyer","frameColour":"Cadre","frameNote":"Il ne s'agit que de cadres représentatifs. La photographie elle-même ne change jamais — seuls changent le mur et le cadre qui l'entoure.","frameTitle":"Imaginez-le encadré","framesWord":"cadres","hubSub":"Commençons par les itinéraires courts. Vous trouverez toujours tous les chapitres ci-dessous.","hubTitle":"Accès au mur","lensAround":"Une seconde avant, une seconde après","lensNote":"Ces encadrés renferment une information supplémentaire dans la visionneuse : ouvrez-en un et regardez sous la légende.","lensSubj":"Du point de vue de la personne concernée","lensTitle":"Lire sous deux angles différents","myWallEmpty":"Il n'y a encore rien ici. Ouvrez n'importe quel cadre et appuyez sur l'étoile pour l'ajouter à votre mur.","myWallNote":"Les données sont conservées uniquement sur cet appareil. Aucune donnée n'est transmise où que ce soit.","myWallTitle":"Mon mur","next":"Suivant","noteAs":"comme","noteCrate":"Enregistré dans","noteRun":"images tournées au cours de la même demi-heure — en une seule prise.","noteShot":"Coup","noteTitle":"Depuis la galerie photos","nowLine":"En ce moment même","onThisDay":"Ce jour-là, les autres années","onThisDayNear":"Aux alentours de cette date, les autres années","prev":"Précédent","route5":"Cinq minutes, tout le mur","route5d":"Huit images, une par chapitre : le moyen le plus rapide de se faire une idée de l'ensemble des archives.","routeLight":"La lumière d'aujourd'hui","routeLightD":"Des cadres qui s'harmonisent avec la lumière extérieure du moment.","routeStreet":"Les bruits de la rue","routeStreetD":"Huit images tirées du chapitre consacré à la rue, dans l'ordre où elles sont accrochées.","routesTitle":"Trois itinéraires courts","season_autumn":"automne","season_spring":"printemps","season_summer":"été","season_winter":"hiver","slowBtn":"Regarde tranquillement","slowHint":"Une image à la fois. Rien ne bouge tant que vous ne le demandez pas.","start":"Commencez par ici","tag_blue":"Bleu","tag_bright":"Lumineux","tag_cool":"Cool","tag_dark":"Sombre","tag_dawn":"L'aube","tag_dusk":"Crépuscule","tag_gold":"Or","tag_golden":"L'heure dorée","tag_green":"Vert","tag_midday":"Midi","tag_mono":"Monochrome","tag_morning":"Bonjour","tag_night":"Nuit","tag_red":"Rouge","tag_warm":"Chaud","walkNote":"Jours comportant au moins trois images localisées, classées par ordre de prise de vue. Les positions sont arrondies à environ un kilomètre — la ligne correspond au trajet à pied, et non à l'adresse.","walkTitle":"Lignes parcourues","wallColour":"Mur","wall_charcoal":"Charbon de bois","wall_clay":"Argile","wall_ink":"Brun foncé","wall_paper":"Papier","wall_sage":"Sauge","resRank":"Classement","resVotes":"votes","resFinal":"résultat final","resLast":"lors du dernier contrôle enregistré"},"it":{"close":"Chiudi","crateEntries":"voci","crateNote":"Tutte le opere inviate a GuruShots da ottobre a dicembre 2025, raggruppate per concorso. Tocca un titolo per aprire l'immagine.","crateTitle":"La cassa del concorso, con il contesto","favAdd":"Da tenere sulla mia bacheca","favRemove":"Sulla mia bacheca","finderTitle":"Cerca per colore e luce","fr_black":"Nero","fr_bone":"Ossa","fr_gilt":"Gilt","fr_walnut":"Noce","frameColour":"Cornice","frameNote":"Solo cornici rappresentative. La fotografia in sé non cambia mai: cambiano solo la parete e la cornice che la circonda.","frameTitle":"Immaginalo incorniciato","framesWord":"telai","hubSub":"Iniziamo con i percorsi brevi. I capitoli sono tutti riportati qui sotto.","hubTitle":"Vie di accesso alla parete","lensAround":"Un secondo prima, un secondo dopo","lensNote":"Queste cornici offrono un’ulteriore lettura nella lightbox: apritene una e guardate sotto la didascalia.","lensSubj":"Dal punto di vista del soggetto","lensTitle":"Leggere con due punti di vista","myWallEmpty":"Non c'è ancora nulla qui. Apri una qualsiasi immagine e tocca la stellina per aggiungerla alla tua bacheca.","myWallNote":"I dati vengono conservati esclusivamente su questo dispositivo. Non viene inviato nulla da nessuna parte.","myWallTitle":"La mia bacheca","next":"Avanti","noteAs":"come","noteCrate":"Inserito in","noteRun":"scene girate tutte nella stessa mezz’ora — in un’unica ripresa.","noteShot":"Colpo","noteTitle":"Dal rullino fotografico","nowLine":"In questo momento","onThisDay":"In questo giorno, negli anni passati","onThisDayNear":"Intorno a questa data, negli altri anni","prev":"Precedente","route5":"Cinque minuti, tutta la parete","route5d":"Otto fotogrammi, uno per ogni capitolo: il modo più veloce per farsi un’idea dell’intero archivio.","routeLight":"La luce di oggi","routeLightD":"Cornici che si intonano alla luce che c'è fuori in questo momento.","routeStreet":"I rumori della strada","routeStreetD":"Otto fotogrammi tratti dal capitolo dedicato alla strada, nell’ordine in cui sono esposti.","routesTitle":"Tre percorsi brevi","season_autumn":"autunno","season_spring":"primavera","season_summer":"estate","season_winter":"inverno","slowBtn":"Guarda con calma","slowHint":"Un fotogramma alla volta. Nulla si muove finché non lo chiedi.","start":"Inizia da qui","tag_blue":"Blu","tag_bright":"Luminoso","tag_cool":"Fico","tag_dark":"Buio","tag_dawn":"Alba","tag_dusk":"Tramonto","tag_gold":"Oro","tag_golden":"L'ora d'oro","tag_green":"Verde","tag_midday":"Mezzogiorno","tag_mono":"Monocromatico","tag_morning":"Buongiorno","tag_night":"Notte","tag_red":"Rosso","tag_warm":"Caldo","walkNote":"Giorni in cui sono stati individuati tre o più fotogrammi, raggruppati in ordine di ripresa. Le posizioni sono arrotondate a circa un chilometro: la linea indica il percorso a piedi, non l’indirizzo.","walkTitle":"Linee percorse","wallColour":"Parete","wall_charcoal":"Carbone vegetale","wall_clay":"Argilla","wall_ink":"Marrone scuro","wall_paper":"Carta","wall_sage":"Salvia","resRank":"Classifica","resVotes":"voti","resFinal":"risultato finale","resLast":"all'ultimo controllo registrato"},"ko":{"close":"닫기","crateEntries":"항목","crateNote":"2025년 10월부터 12월까지 GuruShots에 제출된 모든 응모작을 콘테스트별로 분류한 목록입니다. 제목을 탭하면 사진을 볼 수 있습니다.","crateTitle":"상황이 반영된 콘테스트 상자","favAdd":"내 벽에 계속 걸어둘게","favRemove":"내 벽에","finderTitle":"색상과 조명에 따라 찾기","fr_black":"검정","fr_bone":"뼈","fr_gilt":"길트","fr_walnut":"호두","frameColour":"프레임","frameNote":"대표적인 액자만 보여줍니다. 사진 자체는 절대 변하지 않으며, 벽과 사진을 둘러싼 액자만 바뀝니다.","frameTitle":"그 그림이 액자에 담긴 모습을 상상해 보세요","framesWord":"프레임","hubSub":"먼저 짧은 경로부터 살펴보겠습니다. 각 장은 여전히 아래에 모두 나와 있습니다.","hubTitle":"벽으로 들어가는 길","lensAround":"1초 전, 1초 후","lensNote":"이 사진들은 라이트박스 안에서 또 다른 의미를 담고 있습니다. 사진을 하나 열어 캡션 아래를 살펴보세요.","lensSubj":"피사체의 입장에서 보면","lensTitle":"두 가지 관점에서 읽어보기","myWallEmpty":"아직 여기에 아무것도 없습니다. 아무 프레임이나 열고 별 모양을 탭하면 내 벽에 저장할 수 있습니다.","myWallNote":"이 기기에서만 보관됩니다. 어디로도 전송되지 않습니다.","myWallTitle":"내 벽","next":"다음","noteAs":"~처럼","noteCrate":"등록일","noteRun":"같은 30분 동안 촬영된 장면들 — 한 번의 촬영 분량.","noteShot":"샷","noteTitle":"사진첩에서","nowLine":"지금","onThisDay":"이 날, 다른 해에는","onThisDayNear":"이 날과 비슷한 날짜, 다른 해","prev":"이전","route5":"5분, 벽 전체","route5d":"각 장에서 한 장면씩, 총 8개의 장면 — 아카이브 전체를 가장 빠르게 느껴볼 수 있는 방법입니다.","routeLight":"오늘의 빛","routeLightD":"지금 밖의 빛과 잘 어울리는 프레임들.","routeStreet":"거리의 소리","routeStreetD":"‘거리’ 장에 수록된 그림 8점, 전시된 순서대로.","routesTitle":"세 가지 짧은 코스","season_autumn":"가을","season_spring":"봄","season_summer":"여름","season_winter":"겨울","slowBtn":"천천히 보세요","slowHint":"한 프레임씩. 사용자가 지시할 때까지는 아무것도 움직이지 않습니다.","start":"여기서 시작하세요","tag_blue":"파랑","tag_bright":"밝은","tag_cool":"멋지다","tag_dark":"어둠","tag_dawn":"새벽","tag_dusk":"황혼","tag_gold":"금","tag_golden":"골든 아워","tag_green":"초록색","tag_midday":"정오","tag_mono":"모노크롬","tag_morning":"좋은 아침","tag_night":"밤","tag_red":"빨강","tag_warm":"따뜻한","walkNote":"촬영 순서대로 연결된, 위치가 확인된 프레임이 3개 이상인 날들. 위치는 약 1킬로미터 단위로 반올림되었으며, 이 선은 주소지가 아닌 이동 경로를 나타냅니다.","walkTitle":"걸어간 선들","wallColour":"벽","wall_charcoal":"숯","wall_clay":"클레이","wall_ink":"짙은 갈색","wall_paper":"논문","wall_sage":"세이지","resRank":"순위","resVotes":"투표 수","resFinal":"최종 결과","resLast":"마지막으로 기록된 점검 시점"},"zht":{"close":"關閉","crateEntries":"條目","crateNote":"2025年10月至12月期間提交至 GuruShots 的所有參賽作品，按比賽分類彙整。點擊標題即可開啟照片。","crateTitle":"比賽箱，附背景說明","favAdd":"掛在我的牆上","favRemove":"在我牆上","finderTitle":"依顏色與光線搜尋","fr_black":"黑色","fr_bone":"骨頭","fr_gilt":"金箔","fr_walnut":"核桃","frameColour":"框架","frameNote":"僅為示意性相框。照片本身從未改變——只有牆面和圍繞它的相框有所不同。","frameTitle":"試想這幅畫面被裝裱起來的樣子","framesWord":"幀","hubSub":"先從短路線開始。各章節仍列於下方。","hubTitle":"通往牆壁的途徑","lensAround":"一秒之前，一秒之後","lensNote":"這些畫框在燈箱中蘊含著另一層意涵——打開其中一幅，看看圖說下方。","lensSubj":"從當事人的角度來看","lensTitle":"透過兩種視角來閱讀","myWallEmpty":"這裡目前還沒有任何內容。開啟任何一個相框，並點擊星號圖示，即可將其保留在自己的牆上。","myWallNote":"資料僅儲存於本裝置中。不會將任何資料傳送至任何地方。","myWallTitle":"我的牆","next":"下一頁","noteAs":"作為","noteCrate":"已登錄於","noteRun":"在同一半小時內拍攝的畫面——一次拍攝。","noteShot":"鏡頭","noteTitle":"來自相簿","nowLine":"此刻","onThisDay":"往年同日","onThisDayNear":"與此日相近的其他年份","prev":"上一頁","route5":"五分鐘，整面牆","route5d":"八張畫面，每章各一——這是感受整個檔案庫的最快方式。","routeLight":"今日的光","routeLightD":"與此刻室外光線相襯的鏡框。","routeStreet":"街頭聲響","routeStreetD":"「街頭」章節中的八幅畫作，依其懸掛順序排列。","routesTitle":"三條短路線","season_autumn":"秋天","season_spring":"春天","season_summer":"夏天","season_winter":"冬天","slowBtn":"慢慢看","slowHint":"一幀一幀地進行。除非您下達指令，否則一切保持靜止。","start":"從這裡開始","tag_blue":"藍色","tag_bright":"明亮","tag_cool":"酷","tag_dark":"黑暗","tag_dawn":"黎明","tag_dusk":"黃昏","tag_gold":"黃金","tag_golden":"黃金時刻","tag_green":"綠色","tag_midday":"正午","tag_mono":"單色","tag_morning":"早安","tag_night":"夜晚","tag_red":"紅色","tag_warm":"溫暖","walkNote":"包含三個或更多定位圖框的日子，依拍攝順序排列。位置精確度約為一公里——這條線代表步行路徑，而非地址。","walkTitle":"走線","wallColour":"牆","wall_charcoal":"木炭","wall_clay":"克萊","wall_ink":"深棕色","wall_paper":"論文","wall_sage":"Sage","resRank":"排名","resVotes":"票數","resFinal":"最終結果","resLast":"根據最近一次記錄的檢查結果"},"pt":{"close":"Fechar","crateEntries":"itens","crateNote":"Todas as inscrições enviadas ao GuruShots, de outubro a dezembro de 2025, agrupadas por concurso. Toque em um título para abrir a imagem.","crateTitle":"A caixa do concurso, com contexto","favAdd":"Manter no meu mural","favRemove":"No meu mural","finderTitle":"Pesquisar por cor e iluminação","fr_black":"Preto","fr_bone":"Osso","fr_gilt":"Dourado","fr_walnut":"Nogueira","frameColour":"Estrutura","frameNote":"Apenas molduras representativas. A fotografia em si nunca muda — apenas a parede e a moldura ao redor dela.","frameTitle":"Imagine isso emoldurado","framesWord":"quadros","hubSub":"Vamos começar pelas rotas curtas. Os capítulos continuam todos abaixo.","hubTitle":"Formas de entrar na parede","lensAround":"Um segundo antes, um segundo depois","lensNote":"Essas molduras trazem uma mensagem adicional na caixa de luz — abra uma delas e observe abaixo da legenda.","lensSubj":"Do ponto de vista do sujeito","lensTitle":"Leia sob duas perspectivas","myWallEmpty":"Ainda não há nada aqui. Abra qualquer quadro e toque na estrela para salvá-lo no seu próprio mural.","myWallNote":"Fica armazenado apenas neste dispositivo. Nada é enviado para lugar algum.","myWallTitle":"Meu mural","next":"Próximo","noteAs":"como","noteCrate":"Registrado em","noteRun":"quadros dentro da mesma meia hora — uma única sessão de filmagem.","noteShot":"Tiro","noteTitle":"Do rolo da câmera","nowLine":"Neste momento","onThisDay":"Neste dia, em outros anos","onThisDayNear":"Perto desta data, em outros anos","prev":"Anterior","route5":"Cinco minutos, parede inteira","route5d":"Oito quadros, um de cada capítulo — a maneira mais rápida de ter uma ideia geral de todo o acervo.","routeLight":"A luz de hoje","routeLightD":"Lentes que combinam com a luz que está lá fora neste momento.","routeStreet":"Sons da rua","routeStreetD":"Oito quadros do capítulo “Rua”, na ordem em que estão expostos.","routesTitle":"Três percursos curtos","season_autumn":"outono","season_spring":"primavera","season_summer":"verão","season_winter":"inverno","slowBtn":"Olhe devagar","slowHint":"Um quadro de cada vez. Nada se move até você pedir.","start":"Comece por aqui","tag_blue":"Azul","tag_bright":"Brilhante","tag_cool":"Legal","tag_dark":"Escuro","tag_dawn":"Amanhecer","tag_dusk":"Crepúsculo","tag_gold":"Ouro","tag_golden":"Hora dourada","tag_green":"Verde","tag_midday":"Meio-dia","tag_mono":"Monocromático","tag_morning":"Bom dia","tag_night":"Noite","tag_red":"Vermelho","tag_warm":"Quente","walkNote":"Dias com três ou mais quadros localizados, agrupados na ordem em que foram fotografados. As posições são arredondadas para cerca de um quilômetro — a linha representa o trajeto a pé, não o endereço.","walkTitle":"Linhas percorridas","wallColour":"Parede","wall_charcoal":"Carvão vegetal","wall_clay":"Argila","wall_ink":"Castanho escuro","wall_paper":"Papel","wall_sage":"Sálvia","resRank":"Classificação","resVotes":"votos","resFinal":"resultado final","resLast":"na última verificação registrada"},"zh":{"close":"关闭","crateEntries":"条目","crateNote":"2025年10月至12月期间提交至GuruShots的所有参赛作品，按比赛分类整理。点击标题即可查看作品。","crateTitle":"比赛箱，附背景说明","favAdd":"挂在我的墙上","favRemove":"在我的墙上","finderTitle":"按颜色和光线查找","fr_black":"黑色","fr_bone":"骨头","fr_gilt":"Gilt","fr_walnut":"核桃","frameColour":"帧","frameNote":"仅为示例画框。照片本身从未改变——只有背景墙和围绕它的画框发生了变化。","frameTitle":"想象一下把它装裱起来的样子","framesWord":"帧","hubSub":"先看短路线。各章节内容仍在下方。","hubTitle":"进入墙壁的途径","lensAround":"一秒之前，一秒之后","lensNote":"这些画框在灯箱中还有另一层含义——打开其中一个，看看图说下方。","lensSubj":"从当事人的角度来看","lensTitle":"用两种视角来读","myWallEmpty":"这里目前还没有内容。打开任意一个相框，点击星星图标即可将其保存到自己的墙上。","myWallNote":"仅保存在本设备上。不会将任何数据发送至其他地方。","myWallTitle":"我的墙","next":"下一页","noteAs":"作为","noteCrate":"已录入","noteRun":"同一半小时内的镜头——一次拍摄。","noteShot":"镜头","noteTitle":"来自相册","nowLine":"现在","onThisDay":"往年的这一天","onThisDayNear":"其他年份的这一天附近","prev":"上一页","route5":"五分钟，整面墙","route5d":"八帧画面，每章一帧——这是感受整个档案库的最快方式。","routeLight":"今日之光","routeLightD":"与当前室外光线相匹配的镜框。","routeStreet":"街头声响","routeStreetD":"“街头”章节中的八幅画作，按其悬挂顺序排列。","routesTitle":"三条短途路线","season_autumn":"秋天","season_spring":"春天","season_summer":"夏天","season_winter":"冬天","slowBtn":"慢慢看","slowHint":"一帧一帧地进行。除非您下达指令，否则一切保持静止。","start":"从这里开始","tag_blue":"蓝色","tag_bright":"明亮","tag_cool":"酷","tag_dark":"黑暗","tag_dawn":"黎明","tag_dusk":"黄昏","tag_gold":"黄金","tag_golden":"黄金时刻","tag_green":"绿色","tag_midday":"正午","tag_mono":"单色","tag_morning":"早上好","tag_night":"夜晚","tag_red":"红色","tag_warm":"温暖","walkNote":"包含三个或更多定位帧的日子，按拍摄顺序排列。位置数据四舍五入至约1公里——这条线代表行走路线，而非具体地址。","walkTitle":"走过的路线","wallColour":"墙","wall_charcoal":"木炭","wall_clay":"克莱","wall_ink":"深棕色","wall_paper":"论文","wall_sage":"Sage","resRank":"排名","resVotes":"票数","resFinal":"最终结果","resLast":"在最近一次记录的检查时"}};
  var LANG = 'ja';
  try { LANG = localStorage.getItem('studio-lang') || 'ja'; } catch (e) {}
  if (!S_ALL[LANG]) LANG = 'en';
  var S = S_ALL[LANG];
  var D = window.__PHOTO_REVIEW__ || { when: {}, look: {}, days: [], crate: [], res: {} };
  var photos = window.__PHOTOS__ || [];
  var byFile = {}, chapFirst = {};
  photos.forEach(function (p, i) { byFile[p.file] = i; if (!chapFirst[p.chapter]) chapFirst[p.chapter] = p; });
  function xs(f) { return f.replace('assets/', 'assets-xs-webp/').replace(/\.jpg$/i, '.webp'); }
  function sm(f) { return f.replace('assets/', 'assets-sm-webp/').replace(/\.jpg$/i, '.webp'); }
  function lg(f) { return f.replace('assets/', 'assets-lg-webp/').replace(/\.jpg$/i, '.webp'); }
  function title(p) { var T = window.__PW_I18N__ && window.__PW_I18N__.tags; if (T && T[p.file]) return T[p.file]; var t = p.tag || ''; if (!t || /^(img_\d+|photo[-_]?\d|dsc)/i.test(t) || t.indexOf('_') >= 0) return (T && T['__untitled__']) || 'untitled'; return t.replace(/-/g, ' '); }
  function openPhoto(file) {
    var i = byFile[file];
    if (i == null) return;
    if (typeof window.openLB === 'function') { window.openLB(i); return; }
    /* Fallback: click the photo wherever the wall already shows it. Some
       surfaces need two taps (the crate pulls a print out first), so retry
       a few times until the lightbox actually opens. */
    var webp = file.split('/').pop().replace(/\.jpg$/i, '.webp');
    var tries = 0;
    (function attempt() {
      var lb = document.getElementById('lightbox');
      if (lb && lb.classList.contains('open')) return;
      var imgs = document.querySelectorAll('.tile img, figure img, .ph img');
      for (var k = 0; k < imgs.length; k++) {
        var u = imgs[k].getAttribute('data-dsrc') || imgs[k].getAttribute('src') || '';
        if (u.split('/').pop() === webp) {
          imgs[k].click();
          if (++tries < 4) setTimeout(attempt, 380);
          return;
        }
      }
    })();
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#prHub{padding:6svh 22px 2svh;max-width:1060px;margin:0 auto;scroll-margin-top:96px}',
    '.pr-eyebrow{font-size:10.5px;font-weight:700;letter-spacing:.26em;text-transform:uppercase;color:var(--ink-soft)}',
    '.pr-h{font-family:Georgia,serif;font-style:italic;font-weight:400;font-size:clamp(24px,5.4vw,36px);margin:6px 0 4px;color:var(--ink)}',
    '.pr-sub{font-size:13px;line-height:1.6;color:var(--ink-soft);max-width:560px}',
    '.pr-block{margin-top:26px;border-top:1px solid rgba(77,43,33,.16);padding-top:16px}',
    '.pr-acc{all:unset;cursor:pointer;display:flex;align-items:baseline;gap:10px;width:100%;font-family:Georgia,serif;font-style:italic;font-size:clamp(19px,4.4vw,25px);color:var(--ink)}',
    '.pr-acc .pr-n{font-family:inherit;font-style:normal;font-size:10.5px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--ink-soft)}',
    '.pr-acc .pr-arrow{margin-left:auto;font-style:normal;font-size:15px;color:var(--ink-soft);transition:transform .3s}',
    '.pr-block.open .pr-arrow{transform:rotate(90deg)}',
    '.pr-body{display:none;margin-top:14px}.pr-block.open .pr-body{display:block}',
    '.pr-routes{display:grid;gap:14px}',
    '@media(min-width:760px){.pr-routes{grid-template-columns:repeat(3,1fr)}}',
    '.pr-route{background:var(--glass);border:1px solid rgba(77,43,33,.14);border-radius:18px;padding:14px;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);min-width:0}',
    '.pr-route h3{font-family:Georgia,serif;font-style:italic;font-weight:400;font-size:19px;margin:0 0 4px;color:var(--ink)}',
    '.pr-route p{font-size:12px;line-height:1.55;color:var(--ink-soft);margin:0 0 10px}',
    '.pr-strip{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}.pr-strip::-webkit-scrollbar{display:none}',
    '.pr-strip button{all:unset;cursor:pointer;flex:0 0 auto}',
    '.pr-strip img{height:74px;width:auto;border-radius:10px;display:block}',
    '.pr-start{margin-top:8px;background:var(--accent);color:var(--paper);border:0;border-radius:999px;padding:8px 16px;font-size:12px;font-weight:700;letter-spacing:.08em;cursor:pointer}',
    '.pr-nowline{font-size:12.5px;color:var(--ink-soft);margin-top:14px}',
    '.pr-nowline b{color:var(--ink)}',
    '.pr-chips{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0}',
    '.pr-chip{border:1px solid rgba(77,43,33,.3);background:transparent;color:var(--ink);border-radius:999px;padding:6px 13px;font-size:12px;cursor:pointer}',
    '.pr-chip.on{background:var(--accent);color:var(--paper);border-color:var(--accent)}',
    '.pr-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px}',
    '@media(min-width:760px){.pr-grid{grid-template-columns:repeat(3,1fr)}}',
    '.pr-grid button{all:unset;cursor:pointer}',
    '.pr-grid img{width:100%;height:100%;object-fit:cover;border-radius:12px;display:block;aspect-ratio:4/3}',
    '.pr-count{font-size:12px;color:var(--ink-soft);margin-top:8px}',
    '.pr-crate-row{border-top:1px solid rgba(77,43,33,.12);padding:9px 0}',
    '.pr-crate-head{all:unset;cursor:pointer;display:flex;gap:10px;align-items:baseline;width:100%;color:var(--ink);font-size:14.5px}',
    '.pr-crate-head .pr-n{font-size:11px;color:var(--ink-soft);letter-spacing:.06em}',
    '.pr-crate-head .pr-res{font-size:11px;color:var(--accent);font-weight:700}',
    '.pr-crate-entries{display:none;margin:8px 0 2px;flex-wrap:wrap;gap:7px}',
    '.pr-crate-row.open .pr-crate-entries{display:flex}',
    '.pr-entry{border:1px solid rgba(77,43,33,.25);border-radius:999px;padding:5px 12px;font-size:12px;background:transparent;color:var(--ink);cursor:pointer}',
    '.pr-entry .pr-res{color:var(--accent);font-weight:700}',
    '.pr-stage{border-radius:18px;padding:26px;display:flex;justify-content:center;transition:background .3s}',
    '.pr-frame{padding:13px;box-shadow:0 18px 44px rgba(20,12,6,.35);max-width:520px;width:100%}',
    '.pr-frame img{display:block;width:100%}',
    '.pr-swatches{display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin-top:10px}',
    '.pr-sw{width:26px;height:26px;border-radius:50%;border:2px solid rgba(77,43,33,.25);cursor:pointer;padding:0}',
    '.pr-sw.on{border-color:var(--accent);transform:scale(1.12)}',
    '.pr-lab{font-size:10.5px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--ink-soft);margin-right:2px}',
    '#prSlow{position:fixed;inset:0;z-index:300;background:#14100c;display:none;flex-direction:column;align-items:center;justify-content:center}',
    '#prSlow.open{display:flex}',
    '#prSlow img{max-width:94vw;max-height:76svh;border-radius:10px}',
    '#prSlow .pr-slow-cap{color:#f3efe3;font-family:Georgia,serif;font-style:italic;font-size:17px;margin-top:16px;text-align:center;padding:0 18px}',
    '#prSlow .pr-slow-hint{color:rgba(243,239,227,.55);font-size:11.5px;margin-top:6px;letter-spacing:.05em}',
    '.pr-slow-bar{display:flex;gap:10px;margin-top:18px}',
    '.pr-slow-bar button{background:rgba(243,239,227,.1);color:#f3efe3;border:1px solid rgba(243,239,227,.3);border-radius:999px;padding:9px 18px;font-size:13px;cursor:pointer}',
    '.pr-slow-bar button.on{background:var(--pop);border-color:var(--pop);color:#211511}',
    '#prLbNote{margin-top:12px;color:#f3efe3;font-size:12.5px;line-height:1.65;letter-spacing:.02em;text-transform:none;max-width:640px;margin-left:auto;margin-right:auto}',
    '#prLbNote .pr-note-h{display:block;font-size:10px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:rgba(243,239,227,.55);margin-bottom:3px}',
    '#prLbBar{display:flex;gap:8px;justify-content:center;margin-top:10px}',
    '#prLbBar button{background:rgba(243,239,227,.1);color:#f3efe3;border:1px solid rgba(243,239,227,.3);border-radius:999px;padding:7px 15px;font-size:12px;cursor:pointer;letter-spacing:.04em}',
    '#prLbBar button.on{background:var(--pop);border-color:var(--pop);color:#211511}',
    '.pr-svgwrap{background:var(--glass);border:1px solid rgba(77,43,33,.14);border-radius:18px;padding:10px}',
    '.pr-svgwrap svg{width:100%;height:auto;display:block}',
    '.pr-day-pt{cursor:pointer}'
  ].join('');
  document.head.appendChild(css);

  /* ---------- helpers ---------- */
  function strip(files, size) {
    var st = el('div', 'pr-strip');
    files.forEach(function (f) {
      var p = photos[byFile[f]]; if (!p) return;
      var b = el('button'); b.type = 'button'; b.setAttribute('aria-label', title(p));
      var img = el('img'); img.src = (size === 'sm' ? sm(f) : xs(f)); img.alt = title(p); img.loading = 'lazy';
      b.appendChild(img);
      b.addEventListener('click', function () { openPhoto(f); });
      st.appendChild(b);
    });
    return st;
  }
  function block(id, headText, nText, open) {
    var sec = el('div', 'pr-block' + (open ? ' open' : '')); sec.id = id;
    var h = el('button', 'pr-acc'); h.type = 'button';
    h.appendChild(el('span', null, headText));
    if (nText) h.appendChild(el('span', 'pr-n', nText));
    h.appendChild(el('span', 'pr-arrow', '›'));
    var body = el('div', 'pr-body');
    h.addEventListener('click', function () { sec.classList.toggle('open'); });
    sec.appendChild(h); sec.appendChild(body);
    return { sec: sec, body: body };
  }
  function todOf(file) {
    var w = D.when[file]; if (!w) return null;
    var h;
    try { h = parseInt(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: w[1] || undefined }).format(new Date(w[0])), 10); }
    catch (e) { h = new Date(w[0]).getHours(); }
    if (h >= 5 && h < 7) return 'dawn'; if (h < 11) return 'morning'; if (h < 16) return 'midday';
    if (h < 19) return 'golden'; if (h < 21) return 'dusk'; return 'night';
  }
  function tagsOf(file) { return (D.look[file] || '').split(',').filter(Boolean); }

  /* ---------- hub skeleton ---------- */
  var hub = el('section'); hub.id = 'prHub';
  hub.appendChild(el('div', 'pr-eyebrow', 'ALL THE PHOTOS'));
  hub.appendChild(el('h2', 'pr-h', S.hubTitle));
  hub.appendChild(el('p', 'pr-sub', S.hubSub));

  var now = new Date();
  var season = (now.getMonth() >= 2 && now.getMonth() <= 4) ? 'spring' : (now.getMonth() >= 5 && now.getMonth() <= 7) ? 'summer' : (now.getMonth() >= 8 && now.getMonth() <= 10) ? 'autumn' : 'winter';
  var hour = now.getHours();
  var daypart = (hour >= 5 && hour < 7) ? 'dawn' : (hour < 11) ? 'morning' : (hour < 16) ? 'midday' : (hour < 19) ? 'golden' : (hour < 21) ? 'dusk' : 'night';
  var partCh = { dawn: ['sea', 'sunset'], morning: ['green', 'sea'], midday: ['city', 'street'], golden: ['sunset', 'fullsize'], dusk: ['sunset', 'night'], night: ['night', 'city'] }[daypart];
  var seasonCh = { winter: ['night', 'indoors'], spring: ['green', 'sea'], summer: ['sea', 'sunset'], autumn: ['street', 'green'] }[season];

  /* PH-01 + PH-05: routes (first thing on the wall after the title) */
  var routesBlk = block('prRoutes', S.routesTitle, null, true);
  var routes = el('div', 'pr-routes');
  function routeCard(name, desc, files) {
    var card = el('div', 'pr-route');
    card.appendChild(el('h3', null, name));
    card.appendChild(el('p', null, desc));
    card.appendChild(strip(files.slice(0, 8)));
    var st = el('button', 'pr-start', S.start); st.type = 'button';
    st.addEventListener('click', function () { if (files[0]) openPhoto(files[0]); });
    card.appendChild(st);
    return card;
  }
  var fiveFiles = [];
  ['sea', 'city', 'green', 'still', 'street', 'animals', 'sunset', 'night'].forEach(function (c) { if (chapFirst[c]) fiveFiles.push(chapFirst[c].file); });
  var lightPool = photos.filter(function (p) { return partCh.indexOf(p.chapter) >= 0 && todOf(p.file) === daypart; });
  if (lightPool.length < 8) lightPool = lightPool.concat(photos.filter(function (p) { return partCh.indexOf(p.chapter) >= 0 && lightPool.indexOf(p) < 0; }));
  if (lightPool.length < 8) lightPool = lightPool.concat(photos.filter(function (p) { return seasonCh.indexOf(p.chapter) >= 0 && lightPool.indexOf(p) < 0; }));
  var lightFiles = lightPool.slice(0, 8).map(function (p) { return p.file; });
  var streetFiles = photos.filter(function (p) { return p.chapter === 'street'; }).slice(0, 8).map(function (p) { return p.file; });
  routes.appendChild(routeCard(S.route5, S.route5d, fiveFiles));
  routes.appendChild(routeCard(S.routeLight, S.routeLightD, lightFiles));
  routes.appendChild(routeCard(S.routeStreet, S.routeStreetD, streetFiles));
  routesBlk.body.appendChild(routes);
  /* PH-05: on this day in other years */
  function monthDay(file, off) {
    var w = D.when[file]; if (!w) return null;
    try {
      var parts = new Intl.DateTimeFormat('en', { month: 'numeric', day: 'numeric', timeZone: w[1] || undefined }).formatToParts(new Date(w[0]));
      var mo = 0, da = 0;
      parts.forEach(function (x) { if (x.type === 'month') mo = +x.value; if (x.type === 'day') da = +x.value; });
      return mo * 100 + da + (off || 0);
    } catch (e) { var d = new Date(w[0]); return (d.getMonth() + 1) * 100 + d.getDate() + (off || 0); }
  }
  var todayMD = (now.getMonth() + 1) * 100 + now.getDate();
  var otd = photos.filter(function (p) { return monthDay(p.file) === todayMD; });
  var otdNear = false;
  if (!otd.length) {
    for (var off = 1; off <= 3 && !otd.length; off++) {
      otd = photos.filter(function (p) { var md = monthDay(p.file); return md === todayMD + off || md === todayMD - off; });
      if (otd.length) otdNear = true;
    }
  }
  var nowLine = el('p', 'pr-nowline');
  nowLine.innerHTML = '';
  var b = el('b', null, S.nowLine + ': '); nowLine.appendChild(b);
  nowLine.appendChild(document.createTextNode(S['season_' + season] + ' · ' + S['tag_' + daypart] + ' — ' + partCh.map(function (c) { return c.toUpperCase(); }).join(' / ')));
  routesBlk.body.appendChild(nowLine);
  if (otd.length) {
    routesBlk.body.appendChild(el('div', 'pr-eyebrow', otdNear ? S.onThisDayNear : S.onThisDay));
    routesBlk.body.appendChild(strip(otd.slice(0, 10).map(function (p) { return p.file; }), 'sm'));
  }
  hub.appendChild(routesBlk.sec);

  /* PH-06: colour & light finder */
  var findBlk = block('prFinder', S.finderTitle, null, false);
  var selC = null, selL = null;
  var colourTags = ['blue', 'green', 'gold', 'red', 'mono', 'warm', 'cool'];
  var lightTags = ['dawn', 'morning', 'midday', 'golden', 'dusk', 'night', 'dark', 'bright'];
  var findGrid = el('div', 'pr-grid'), findCount = el('p', 'pr-count');
  function chipRow(tags, get, set) {
    var row = el('div', 'pr-chips');
    tags.forEach(function (t) {
      var c = el('button', 'pr-chip', S['tag_' + t]); c.type = 'button';
      c.addEventListener('click', function () {
        set(get() === t ? null : t);
        row.querySelectorAll('.pr-chip').forEach(function (x) { x.classList.toggle('on', x.textContent === S['tag_' + get()]); });
        renderFind();
      });
      row.appendChild(c);
    });
    return row;
  }
  findBlk.body.appendChild(chipRow(colourTags, function () { return selC; }, function (v) { selC = v; }));
  findBlk.body.appendChild(chipRow(lightTags, function () { return selL; }, function (v) { selL = v; }));
  findBlk.body.appendChild(findGrid); findBlk.body.appendChild(findCount);
  function renderFind() {
    findGrid.innerHTML = '';
    if (!selC && !selL) { findCount.textContent = ''; return; }
    var hits = photos.filter(function (p) {
      var t = tagsOf(p.file);
      return (!selC || t.indexOf(selC) >= 0) && (!selL || t.indexOf(selL) >= 0);
    });
    findCount.textContent = hits.length + ' ' + S.framesWord;
    hits.slice(0, 24).forEach(function (p) {
      var btn = el('button'); btn.type = 'button'; btn.setAttribute('aria-label', title(p));
      var img = el('img'); img.src = sm(p.file); img.alt = title(p); img.loading = 'lazy';
      btn.appendChild(img);
      btn.addEventListener('click', function () { openPhoto(p.file); });
      findGrid.appendChild(btn);
    });
  }
  hub.appendChild(findBlk.sec);

  /* PH-03: lens walks — the reading lives in the lightbox; these are the doors */
  var L2 = window.__PHOTO_LENS2__ || {};
  var subjFiles = Object.keys(L2).filter(function (f) { return L2[f].subject; });
  var aroundFiles = Object.keys(L2).filter(function (f) { return L2[f].around; });
  if (subjFiles.length || aroundFiles.length) {
    var lensBlk = block('prLens', S.lensTitle, (subjFiles.length + aroundFiles.length) + '', false);
    lensBlk.body.appendChild(el('p', 'pr-sub', S.lensNote));
    if (subjFiles.length) {
      lensBlk.body.appendChild(el('div', 'pr-eyebrow', S.lensSubj + ' · ' + subjFiles.length));
      lensBlk.body.appendChild(strip(subjFiles.slice(0, 12)));
    }
    if (aroundFiles.length) {
      lensBlk.body.appendChild(el('div', 'pr-eyebrow', S.lensAround + ' · ' + aroundFiles.length));
      lensBlk.body.appendChild(strip(aroundFiles.slice(0, 12)));
    }
    hub.appendChild(lensBlk.sec);
  }

  /* PH-04: contest crate with context (+ verified results where the ledger names the photo) */
  var crateByFile = {};
  D.crate.forEach(function (e) { crateByFile[e[0]] = e; });
  function resultText(file) {
    var r = (D.res || {})[file]; if (!r) return '';
    var t = S.resRank + ' ' + r[0] + ' · ' + r[1] + ' ' + S.resVotes + (r[2] ? ' · ' + r[2] : '');
    return t + ' (' + (r[3] ? S.resFinal : S.resLast) + ')';
  }
  if (D.crate.length) {
    var groups = {}, order = [];
    D.crate.forEach(function (e) { if (!groups[e[2]]) { groups[e[2]] = []; order.push(e[2]); } groups[e[2]].push(e); });
    order.sort(function (a, c) { return groups[c].length - groups[a].length || (a < c ? -1 : 1); });
    var crateBlk = block('prCrate', S.crateTitle, D.crate.length + ' / ' + order.length, false);
    crateBlk.body.appendChild(el('p', 'pr-sub', S.crateNote));
    order.forEach(function (name) {
      var row = el('div', 'pr-crate-row');
      var head = el('button', 'pr-crate-head'); head.type = 'button';
      head.appendChild(el('span', null, name));
      head.appendChild(el('span', 'pr-n', groups[name].length + ' ' + S.crateEntries));
      var resHere = groups[name].map(function (e) { return resultText(e[0]); }).filter(Boolean);
      if (resHere.length) head.appendChild(el('span', 'pr-res', '★ ' + resHere[0]));
      var entries = el('div', 'pr-crate-entries');
      groups[name].forEach(function (e) {
        var btn = el('button', 'pr-entry'); btn.type = 'button';
        btn.appendChild(el('span', null, e[1]));
        var rt = resultText(e[0]);
        if (rt) { btn.appendChild(el('span', 'pr-res', ' — ' + rt)); }
        btn.addEventListener('click', function () { openPhoto(e[0]); });
        entries.appendChild(btn);
      });
      head.addEventListener('click', function () { row.classList.toggle('open'); });
      row.appendChild(head); row.appendChild(entries);
      crateBlk.body.appendChild(row);
    });
    hub.appendChild(crateBlk.sec);
  }

  /* PH-09: walked lines (rounded coordinates; the line is drawn, never printed) */
  if (D.days.length) {
    var walkBlk = block('prWalk', S.walkTitle, D.days.length + '', false);
    walkBlk.body.appendChild(el('p', 'pr-sub', S.walkNote));
    var dayChips = el('div', 'pr-chips');
    var svgWrap = el('div', 'pr-svgwrap');
    var dayLabel = el('p', 'pr-count');
    function renderDay(day) {
      dayChips.querySelectorAll('.pr-chip').forEach(function (c) { c.classList.toggle('on', c.textContent.indexOf(day.d) === 0); });
      dayLabel.textContent = day.d + ' · ' + day.n + ' ' + S.framesWord;
      var pts = day.pts;
      var las = pts.map(function (p) { return p[0]; }), los = pts.map(function (p) { return p[1]; });
      var laMin = Math.min.apply(null, las), laMax = Math.max.apply(null, las);
      var loMin = Math.min.apply(null, los), loMax = Math.max.apply(null, los);
      var W2 = 680, H2 = 400, PAD = 30;
      function X(lo) { return PAD + (loMax === loMin ? 0.5 : (lo - loMin) / (loMax - loMin)) * (W2 - 2 * PAD); }
      function Y(la) { return PAD + (laMax === laMin ? 0.5 : 1 - (la - laMin) / (laMax - laMin)) * (H2 - 2 * PAD); }
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 ' + W2 + ' ' + H2);
      var pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      pl.setAttribute('points', pts.map(function (p) { return X(p[1]).toFixed(1) + ',' + Y(p[0]).toFixed(1); }).join(' '));
      pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', 'rgba(77,43,33,.45)'); pl.setAttribute('stroke-width', '2');
      svg.appendChild(pl);
      pts.forEach(function (p) {
        var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('cx', X(p[1])); c.setAttribute('cy', Y(p[0])); c.setAttribute('r', '11');
        c.setAttribute('fill', '#FF7C80'); c.setAttribute('stroke', '#FFF8EB'); c.setAttribute('stroke-width', '2.5');
        c.setAttribute('class', 'pr-day-pt');
        var tt = document.createElementNS('http://www.w3.org/2000/svg', 'title');
        var ph = photos[byFile[p[2]]]; tt.textContent = ph ? title(ph) : '';
        c.appendChild(tt);
        c.addEventListener('click', function () { openPhoto(p[2]); });
        svg.appendChild(c);
      });
      svgWrap.innerHTML = ''; svgWrap.appendChild(svg);
    }
    D.days.slice().sort(function (a, c) { return c.n - a.n; }).forEach(function (day, i) {
      var chip = el('button', 'pr-chip', day.d + ' · ' + day.n); chip.type = 'button';
      chip.addEventListener('click', function () { renderDay(day); });
      dayChips.appendChild(chip);
      if (i === 0) setTimeout(function () { renderDay(day); }, 0);
    });
    walkBlk.body.appendChild(dayChips);
    walkBlk.body.appendChild(svgWrap);
    walkBlk.body.appendChild(dayLabel);
    hub.appendChild(walkBlk.sec);
  }

  /* PH-08: framing preview (representative frames; the photo never changes) */
  var frameBlk = block('prFrame', S.frameTitle, null, false);
  frameBlk.body.appendChild(el('p', 'pr-sub', S.frameNote));
  var reps = Object.keys(chapFirst).map(function (c) { return chapFirst[c]; });
  var curRep = reps[0];
  var walls = [['paper', '#FFF8EB'], ['ink', '#2A1D17'], ['charcoal', '#3A3A3C'], ['sage', '#A8B5A0'], ['clay', '#C08552']];
  var frames = [['walnut', '#5A3D26'], ['gilt', 'linear-gradient(135deg,#C9A227,#F1D97A,#A87F14)'], ['black', '#14100D'], ['bone', '#EFE6D4']];
  var curWall = walls[0], curFrame = frames[0];
  var stage = el('div', 'pr-stage'), frameDiv = el('div', 'pr-frame'), frameImg = el('img');
  frameImg.alt = ''; frameDiv.appendChild(frameImg); stage.appendChild(frameDiv);
  function renderFrame() {
    stage.style.background = curWall[1];
    frameDiv.style.background = curFrame[1];
    frameImg.src = sm(curRep.file); frameImg.alt = title(curRep);
  }
  var repStrip = el('div', 'pr-strip');
  reps.forEach(function (p) {
    var b = el('button'); b.type = 'button'; b.setAttribute('aria-label', title(p));
    var img = el('img'); img.src = xs(p.file); img.alt = title(p); img.loading = 'lazy';
    b.appendChild(img);
    b.addEventListener('click', function () { curRep = p; renderFrame(); });
    repStrip.appendChild(b);
  });
  frameBlk.body.appendChild(repStrip);
  frameBlk.body.appendChild(stage);
  function swRow(label, items, get, set) {
    var row = el('div', 'pr-swatches');
    row.appendChild(el('span', 'pr-lab', label));
    items.forEach(function (it) {
      var b = el('button', 'pr-sw'); b.type = 'button'; b.title = S[(label === S.wallColour ? 'wall_' : 'fr_') + it[0]];
      b.style.background = it[1];
      if (get() === it) b.classList.add('on');
      b.addEventListener('click', function () { set(it); row.querySelectorAll('.pr-sw').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); renderFrame(); });
      row.appendChild(b);
    });
    return row;
  }
  frameBlk.body.appendChild(swRow(S.wallColour, walls, function () { return curWall; }, function (v) { curWall = v; }));
  frameBlk.body.appendChild(swRow(S.frameColour, frames, function () { return curFrame; }, function (v) { curFrame = v; }));
  renderFrame();
  hub.appendChild(frameBlk.sec);

  /* PH-10: my wall (this device only) */
  var FAV_KEY = 'pw-my-wall-v1';
  function favs() { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (e) { return []; } }
  function setFavs(list) { try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) {} renderMyWall(); syncFavButtons(); }
  function toggleFav(file) {
    var list = favs();
    var i = list.indexOf(file);
    if (i >= 0) list.splice(i, 1); else list.push(file);
    setFavs(list);
  }
  var myBlk = block('prMyWall', S.myWallTitle, null, false);
  var myGrid = el('div', 'pr-grid'), myEmpty = el('p', 'pr-sub', S.myWallEmpty);
  myBlk.body.appendChild(myEmpty); myBlk.body.appendChild(myGrid);
  myBlk.body.appendChild(el('p', 'pr-count', S.myWallNote));
  function renderMyWall() {
    var list = favs().filter(function (f) { return byFile[f] != null; });
    myEmpty.style.display = list.length ? 'none' : '';
    myGrid.innerHTML = '';
    list.forEach(function (f) {
      var p = photos[byFile[f]];
      var btn = el('button'); btn.type = 'button'; btn.setAttribute('aria-label', title(p));
      var img = el('img'); img.src = sm(f); img.alt = title(p); img.loading = 'lazy';
      btn.appendChild(img);
      btn.addEventListener('click', function () { openPhoto(f); });
      myGrid.appendChild(btn);
    });
    if (list.length) myBlk.sec.classList.add('open');
  }
  hub.appendChild(myBlk.sec);

  var anchor = document.getElementById('diveWrap');
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(hub, anchor);
  else document.body.appendChild(hub);
  renderMyWall();

  /* PH-07: slow looking — one frame, minimal words, manual steps only */
  var slow = el('div'); slow.id = 'prSlow';
  var slowImg = el('img'), slowCap = el('div', 'pr-slow-cap'), slowHint = el('div', 'pr-slow-hint', S.slowHint);
  var slowBar = el('div', 'pr-slow-bar');
  var sPrev = el('button', null, '← ' + S.prev), sStar = el('button'), sNext = el('button', null, S.next + ' →'), sClose = el('button', null, S.close);
  [sPrev, sStar, sNext, sClose].forEach(function (x) { x.type = 'button'; slowBar.appendChild(x); });
  slow.appendChild(slowImg); slow.appendChild(slowCap); slow.appendChild(slowHint); slow.appendChild(slowBar);
  document.body.appendChild(slow);
  var slowList = photos.map(function (p) { return p.file; }), slowIdx = 0;
  function syncFavButtons() {
    var list = favs();
    var cur = slowList[slowIdx];
    sStar.textContent = (list.indexOf(cur) >= 0 ? '★ ' : '☆ ') + (list.indexOf(cur) >= 0 ? S.favRemove : S.favAdd);
    sStar.classList.toggle('on', list.indexOf(cur) >= 0);
    var lbStar = document.getElementById('prLbStar');
    var lbImgEl = document.getElementById('lbImg');
    var curFile = lbCurrent;
    if (lbImgEl) {
      var nm = (lbImgEl.getAttribute('src') || '').split('/').pop().replace(/\.webp$/i, '.jpg');
      if (byFile['assets/' + nm] != null) curFile = 'assets/' + nm;
    }
    if (lbStar && curFile) {
      var on = list.indexOf(curFile) >= 0;
      lbStar.textContent = (on ? '★ ' : '☆ ') + (on ? S.favRemove : S.favAdd);
      lbStar.classList.toggle('on', on);
    }
  }
  function showSlow() {
    var f = slowList[slowIdx], p = photos[byFile[f]];
    slowImg.src = lg(f); slowImg.alt = title(p); slowCap.textContent = title(p);
    syncFavButtons();
  }
  function openSlow(file) { var i = slowList.indexOf(file); if (i >= 0) slowIdx = i; showSlow(); slow.classList.add('open'); }
  sPrev.addEventListener('click', function () { slowIdx = (slowIdx - 1 + slowList.length) % slowList.length; showSlow(); });
  sNext.addEventListener('click', function () { slowIdx = (slowIdx + 1) % slowList.length; showSlow(); });
  sStar.addEventListener('click', function () { toggleFav(slowList[slowIdx]); });
  sClose.addEventListener('click', function () { slow.classList.remove('open'); });
  document.addEventListener('keydown', function (e) {
    if (!slow.classList.contains('open')) return;
    if (e.key === 'Escape') slow.classList.remove('open');
    if (e.key === 'ArrowLeft') sPrev.click();
    if (e.key === 'ArrowRight') sNext.click();
  });

  /* PH-02 + PH-04 + PH-10 inside the lightbox: a factual note from the
     camera roll (date/time/run of shooting/contest entry), a star, and a
     door into slow looking. Quotes stay exactly as they were. */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCurrent = null;
  if (lb && lbImg) {
    var note = el('div'); note.id = 'prLbNote';
    var bar = el('div'); bar.id = 'prLbBar';
    var lbStar = el('button'); lbStar.id = 'prLbStar'; lbStar.type = 'button';
    var lbSlow = el('button', null, S.slowBtn); lbSlow.id = 'prLbSlow'; lbSlow.type = 'button';
    bar.appendChild(lbStar); bar.appendChild(lbSlow);
    var figure = lb.querySelector('figure');
    var lens2 = document.getElementById('lbLens2');
    if (figure) {
      if (lens2 && lens2.parentNode === figure) { figure.insertBefore(note, lens2.nextSibling); figure.insertBefore(bar, note.nextSibling); }
      else { figure.appendChild(note); figure.appendChild(bar); }
    }
    function currentFile() {
      var src = lbImg.getAttribute('src') || '';
      var name = src.split('/').pop().replace(/\.webp$/i, '.jpg');
      var f = 'assets/' + name;
      return byFile[f] != null ? f : lbCurrent;
    }
    lbStar.addEventListener('click', function (e) { e.stopPropagation(); var f = currentFile(); if (f) toggleFav(f); });
    lbSlow.addEventListener('click', function (e) { e.stopPropagation(); var f = currentFile(); if (f) openSlow(f); });
    /* run-of-shooting sizes, from the measured timeline */
    var dated = Object.keys(D.when).map(function (f) { return [D.when[f][0], f]; }).sort(function (a, c) { return a[0] - c[0]; });
    var runOf = {};
    for (var i = 0; i < dated.length; i++) {
      var n = 1, j;
      for (j = i - 1; j >= 0 && dated[i][0] - dated[j][0] <= 1800000; j--) n++;
      for (j = i + 1; j < dated.length && dated[j][0] - dated[i][0] <= 1800000; j++) n++;
      runOf[dated[i][1]] = n;
    }
    function fillNote() {
      var src = lbImg.getAttribute('src') || '';
      var name = src.split('/').pop().replace(/\.webp$/i, '.jpg');
      var file = 'assets/' + name;
      if (!byFile[file] && byFile[name]) file = name;
      if (byFile[file] == null) { note.innerHTML = ''; return; }
      lbCurrent = file;
      var lines = [];
      var w = D.when[file];
      if (w) {
        var opts = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        if (w[1]) opts.timeZone = w[1];
        var when = '';
        try { when = new Intl.DateTimeFormat(LANG, opts).format(new Date(w[0])); } catch (e) { when = new Date(w[0]).toLocaleString(); }
        lines.push(S.noteShot + ' ' + when);
        if (runOf[file] >= 3) lines.push(runOf[file] + ' ' + S.noteRun);
      }
      var ce = crateByFile[file];
      if (ce) {
        var line = S.noteCrate + ': ' + ce[2] + ' — ' + S.noteAs + ' “' + ce[1] + '”';
        var rt = resultText(file);
        if (rt) line += ' · ' + rt;
        lines.push(line);
      }
      if (!lines.length) { note.innerHTML = ''; }
      else {
        note.innerHTML = '';
        note.appendChild(el('span', 'pr-note-h', S.noteTitle));
        lines.forEach(function (t) { note.appendChild(document.createTextNode(t)); note.appendChild(el('br')); });
      }
      syncFavButtons();
    }
    new MutationObserver(fillNote).observe(lbImg, { attributes: true, attributeFilter: ['src'] });
    if (lbImg.getAttribute('src')) fillNote();
  }
}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
