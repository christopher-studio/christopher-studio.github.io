/* ============================================================
   STUDIO CUSTOMIZE — personal-settings layer (portal + rooms)
   Approved by Ryuichi, 2026-12-22 ("全部作る").

   STORAGE CONVENTION (the contract every room can read):
     localStorage "studio-custom-v1" = JSON:
     {
       "v": 1,
       "portal": { "order": [roomId,...],      // .doors order
                   "hidden": [roomId,...],     // hidden, never deleted
                   "pinned": roomId | null,    // room pinned first
                   "iconDesign": "a"|"b"|"c" },// mirrors studio-icon-portal
       "theme":  { "ambience": "auto"|"dawn"|"day"|"dusk"|"night",
                   "backdrop": "standard"|"deep" },
       "bgm":    { "enabled": true|false },    // volume itself stays in
                                               // studio-bgm-v1.vol (shared)
       "locale": { "lang": null|langCode,      // null = auto (geo)
                   "country": null|"JP"|... }, // null = auto (geo)
       "dual":   { "enabled": true|false,      // dual-language study
                   "learn": null|langCode },   // mode (method B): the
                                               // learning language.
                                               // Engine: studio-dual.js
                                               // (reads this key only)
       "fontScale": "s"|"m"|"l"|"xl",
       "rooms":  { "<roomId>": { "sort": "pop"|"year-desc"|"year-asc"|
                                        "title"|"rating",
                                 "view": "wall"|"cyl"|"list" } }
     }
   roomId = the room's href slug without the trailing slash
   ("film", "medicine-guide", ...). Rooms read only their own
   rooms[<id>] entry; unknown keys are ignored, so a room can
   adopt the convention whenever it is next touched. FILM is
   wired today via film-defaults.js; the rest is handoff.

   This layer NEVER changes settled design: card size, the
   2-column grid and card contents are untouched. It only
   reorders / hides / pins the existing cards and sets
   page-level defaults. Settings live on this device only
   (localStorage); export/import below moves them by code.
   ============================================================ */
(function(){
"use strict";
var KEY = "studio-custom-v1";
var ICONKEY = "studio-icon-portal";

/* ---------------- i18n (all 10 portal languages) ---------------- */
var L = {
ja:{title:"STUDIO をカスタマイズ",intro:"カードの並び・テーマ・各部屋の開き方を、この端末に保存します。",editCards:"カードを編集",editHint:"カードを長押ししても編集できます",editing:"編集中 — ドラッグで並び替え、×で隠す",done:"完了",pin:"先頭に固定",pinShort:"固定",unpin:"固定を外す",theme:"テーマ",ambience:"雰囲気",ambAuto:"自動（時刻）",ambDawn:"朝",ambDay:"昼",ambDusk:"夕",ambNight:"夜",backdrop:"背景の明暗",bdStd:"標準",bdDeep:"ディープ",bgm:"BGM",on:"オン",off:"オフ",volume:"音量",locale:"言語と国",language:"言語",country:"国",auto:"自動（位置情報）",fontSize:"文字の大きさ",fsS:"小",fsM:"標準",fsL:"大",fsXL:"特大",iconDesign:"ポータルのアプリアイコン",iconNote:"ホーム画面に追加したアイコンへ反映されます。",roomDefaults:"部屋ごとの既定",room:"部屋",sort:"並び順",view:"表示",none:"（未設定）",sortPop:"人気",sortYearDesc:"新しい順",sortYearAsc:"古い順",sortTitle:"タイトル",sortRating:"評価",viewWall:"ポスターウォール",viewCyl:"円筒",viewList:"リスト",roomNote:"対応した部屋から順に効きます（FILM は対応済み）。",hiddenTitle:"隠している部屋",restore:"戻す",nothing:"なし",transfer:"設定の移動",exportLabel:"書き出しコード",copy:"コードをコピー",copied:"コピーしました",importLabel:"読み込み",importPh:"コードを貼り付け",apply:"適用",invalid:"コードが正しくありません",reset:"おすすめに戻す",resetConfirm:"カスタマイズを全部リセットしますか？",dualMode:"二言語モード（語学学習）",learnLang:"学習言語",dualNote:"オンにすると、本文やタイトルを長押ししている間だけ学習言語に切り替わります。離すと主言語に戻ります。",savedNote:"設定はこの端末のブラウザに保存されます。"},
en:{title:"Customize your STUDIO",intro:"Card order, theme and per-room defaults, saved on this device.",editCards:"Edit cards",editHint:"You can also long-press a card to edit.",editing:"Editing — drag to reorder, × hides",done:"Done",pin:"Pin to front",pinShort:"PIN",unpin:"Unpin",theme:"Theme",ambience:"Ambience",ambAuto:"Auto (time)",ambDawn:"Dawn",ambDay:"Day",ambDusk:"Dusk",ambNight:"Night",backdrop:"Backdrop",bdStd:"Standard",bdDeep:"Deep",bgm:"BGM",on:"On",off:"Off",volume:"Volume",locale:"Language & country",language:"Language",country:"Country",auto:"Auto (location)",fontSize:"Text size",fsS:"S",fsM:"Standard",fsL:"L",fsXL:"XL",iconDesign:"Portal app icon",iconNote:"Applies to the icon on your home screen.",roomDefaults:"Per-room defaults",room:"Room",sort:"Sort",view:"View",none:"(not set)",sortPop:"Popular",sortYearDesc:"Newest",sortYearAsc:"Oldest",sortTitle:"Title",sortRating:"Rating",viewWall:"Poster wall",viewCyl:"Cylinder",viewList:"List",roomNote:"Applies room by room as each adopts it (FILM is wired).",hiddenTitle:"Hidden rooms",restore:"Restore",nothing:"None",transfer:"Move settings",exportLabel:"Export code",copy:"Copy code",copied:"Copied",importLabel:"Import",importPh:"Paste a code",apply:"Apply",invalid:"That code is not valid.",reset:"Reset to recommended",resetConfirm:"Reset all customization?",dualMode:"Dual-language mode (study)",learnLang:"Learning language",dualNote:"While on, press and hold any text to see it in your learning language; release to switch back.",savedNote:"Settings are stored in this device's browser."},
ko:{title:"STUDIO 커스터마이즈",intro:"카드 순서, 테마, 방별 기본값을 이 기기에 저장합니다.",editCards:"카드 편집",editHint:"카드를 길게 눌러도 편집할 수 있습니다.",editing:"편집 중 — 드래그로 정렬, ×로 숨기기",done:"완료",pin:"맨 앞에 고정",pinShort:"고정",unpin:"고정 해제",theme:"테마",ambience:"분위기",ambAuto:"자동(시간)",ambDawn:"아침",ambDay:"낮",ambDusk:"저녁",ambNight:"밤",backdrop:"배경 밝기",bdStd:"표준",bdDeep:"딥",bgm:"BGM",on:"켜기",off:"끄기",volume:"음량",locale:"언어와 국가",language:"언어",country:"국가",auto:"자동(위치)",fontSize:"글자 크기",fsS:"소",fsM:"표준",fsL:"대",fsXL:"특대",iconDesign:"포털 앱 아이콘",iconNote:"홈 화면 아이콘에 반영됩니다.",roomDefaults:"방별 기본값",room:"방",sort:"정렬",view:"보기",none:"(미설정)",sortPop:"인기",sortYearDesc:"최신순",sortYearAsc:"오래된순",sortTitle:"제목",sortRating:"평점",viewWall:"포스터 월",viewCyl:"실린더",viewList:"목록",roomNote:"대응한 방부터 적용됩니다(FILM 대응 완료).",hiddenTitle:"숨긴 방",restore:"복원",nothing:"없음",transfer:"설정 이동",exportLabel:"내보내기 코드",copy:"코드 복사",copied:"복사했습니다",importLabel:"가져오기",importPh:"코드를 붙여넣기",apply:"적용",invalid:"코드가 올바르지 않습니다.",reset:"추천으로 되돌리기",resetConfirm:"커스터마이즈를 전부 초기화할까요?",dualMode:"이중 언어 모드(어학 학습)",learnLang:"학습 언어",dualNote:"켜면 본문이나 제목을 길게 누르는 동안만 학습 언어로 바뀝니다. 떼면 원래 언어로 돌아갑니다.",savedNote:"설정은 이 기기의 브라우저에 저장됩니다."},
es:{title:"Personaliza tu STUDIO",intro:"Orden de tarjetas, tema y valores por sala, guardados en este dispositivo.",editCards:"Editar tarjetas",editHint:"También puedes mantener pulsada una tarjeta.",editing:"Editando — arrastra para ordenar, × oculta",done:"Listo",pin:"Fijar al frente",pinShort:"FIJAR",unpin:"Desfijar",theme:"Tema",ambience:"Ambiente",ambAuto:"Auto (hora)",ambDawn:"Amanecer",ambDay:"Día",ambDusk:"Atardecer",ambNight:"Noche",backdrop:"Fondo",bdStd:"Estándar",bdDeep:"Profundo",bgm:"BGM",on:"Sí",off:"No",volume:"Volumen",locale:"Idioma y país",language:"Idioma",country:"País",auto:"Auto (ubicación)",fontSize:"Texto",fsS:"S",fsM:"Estándar",fsL:"L",fsXL:"XL",iconDesign:"Icono de la app del portal",iconNote:"Se aplica al icono de tu pantalla de inicio.",roomDefaults:"Valores por sala",room:"Sala",sort:"Orden",view:"Vista",none:"(sin ajustar)",sortPop:"Popular",sortYearDesc:"Más nuevos",sortYearAsc:"Más antiguos",sortTitle:"Título",sortRating:"Nota",viewWall:"Muro de pósteres",viewCyl:"Cilindro",viewList:"Lista",roomNote:"Se aplica sala a sala (FILM ya está conectado).",hiddenTitle:"Salas ocultas",restore:"Restaurar",nothing:"Ninguna",transfer:"Mover ajustes",exportLabel:"Código de exportación",copy:"Copiar código",copied:"Copiado",importLabel:"Importar",importPh:"Pega un código",apply:"Aplicar",invalid:"Ese código no es válido.",reset:"Restablecer lo recomendado",resetConfirm:"¿Restablecer toda la personalización?",dualMode:"Modo bilingüe (estudio)",learnLang:"Idioma de aprendizaje",dualNote:"Al activarlo, mantén pulsado un texto para verlo en tu idioma de aprendizaje; suelta para volver.",savedNote:"Los ajustes se guardan en el navegador de este dispositivo."},
fr:{title:"Personnalisez votre STUDIO",intro:"Ordre des cartes, thème et réglages par salle, enregistrés sur cet appareil.",editCards:"Modifier les cartes",editHint:"Vous pouvez aussi appuyer longuement sur une carte.",editing:"Édition — glissez pour réordonner, × masque",done:"Terminé",pin:"Épingler devant",pinShort:"ÉPINGLER",unpin:"Désépingler",theme:"Thème",ambience:"Ambiance",ambAuto:"Auto (heure)",ambDawn:"Aube",ambDay:"Jour",ambDusk:"Crépuscule",ambNight:"Nuit",backdrop:"Fond",bdStd:"Standard",bdDeep:"Profond",bgm:"BGM",on:"Oui",off:"Non",volume:"Volume",locale:"Langue et pays",language:"Langue",country:"Pays",auto:"Auto (position)",fontSize:"Texte",fsS:"S",fsM:"Standard",fsL:"L",fsXL:"XL",iconDesign:"Icône d'app du portail",iconNote:"S'applique à l'icône de votre écran d'accueil.",roomDefaults:"Réglages par salle",room:"Salle",sort:"Tri",view:"Affichage",none:"(non défini)",sortPop:"Populaire",sortYearDesc:"Plus récents",sortYearAsc:"Plus anciens",sortTitle:"Titre",sortRating:"Note",viewWall:"Mur d'affiches",viewCyl:"Cylindre",viewList:"Liste",roomNote:"S'applique salle par salle (FILM est relié).",hiddenTitle:"Salles masquées",restore:"Restaurer",nothing:"Aucune",transfer:"Transférer les réglages",exportLabel:"Code d'export",copy:"Copier le code",copied:"Copié",importLabel:"Importer",importPh:"Collez un code",apply:"Appliquer",invalid:"Ce code n'est pas valide.",reset:"Réinitialiser (recommandé)",resetConfirm:"Réinitialiser toute la personnalisation ?",dualMode:"Mode bilingue (étude)",learnLang:"Langue d'apprentissage",dualNote:"Une fois activé, appuyez longuement sur un texte pour le voir dans votre langue d'apprentissage ; relâchez pour revenir.",savedNote:"Les réglages sont stockés dans le navigateur de cet appareil."},
zh:{title:"自定义你的 STUDIO",intro:"卡片顺序、主题和各房间的默认设置保存在此设备上。",editCards:"编辑卡片",editHint:"也可以长按卡片进行编辑。",editing:"编辑中 — 拖动排序，× 隐藏",done:"完成",pin:"固定到最前",pinShort:"固定",unpin:"取消固定",theme:"主题",ambience:"氛围",ambAuto:"自动（时间）",ambDawn:"清晨",ambDay:"白天",ambDusk:"黄昏",ambNight:"夜晚",backdrop:"背景明暗",bdStd:"标准",bdDeep:"深邃",bgm:"BGM",on:"开",off:"关",volume:"音量",locale:"语言与国家",language:"语言",country:"国家",auto:"自动（位置）",fontSize:"文字大小",fsS:"小",fsM:"标准",fsL:"大",fsXL:"特大",iconDesign:"门户应用图标",iconNote:"会反映到主屏幕图标上。",roomDefaults:"各房间默认设置",room:"房间",sort:"排序",view:"显示",none:"（未设置）",sortPop:"热门",sortYearDesc:"最新",sortYearAsc:"最旧",sortTitle:"标题",sortRating:"评分",viewWall:"海报墙",viewCyl:"圆筒",viewList:"列表",roomNote:"各房间接入后依次生效（FILM 已接入）。",hiddenTitle:"已隐藏的房间",restore:"恢复",nothing:"无",transfer:"迁移设置",exportLabel:"导出代码",copy:"复制代码",copied:"已复制",importLabel:"导入",importPh:"粘贴代码",apply:"应用",invalid:"代码不正确。",reset:"恢复推荐设置",resetConfirm:"要重置全部自定义吗？",dualMode:"双语模式（语言学习）",learnLang:"学习语言",dualNote:"开启后，长按正文或标题即可在按住期间切换为学习语言，松开即恢复。",savedNote:"设置保存在此设备的浏览器中。"},
zht:{title:"自訂你的 STUDIO",intro:"卡片順序、主題和各房間的預設值保存在此裝置上。",editCards:"編輯卡片",editHint:"也可以長按卡片進行編輯。",editing:"編輯中 — 拖曳排序，× 隱藏",done:"完成",pin:"固定到最前",pinShort:"固定",unpin:"取消固定",theme:"主題",ambience:"氛圍",ambAuto:"自動（時間）",ambDawn:"清晨",ambDay:"白天",ambDusk:"黃昏",ambNight:"夜晚",backdrop:"背景明暗",bdStd:"標準",bdDeep:"深邃",bgm:"BGM",on:"開",off:"關",volume:"音量",locale:"語言與國家",language:"語言",country:"國家",auto:"自動（位置）",fontSize:"文字大小",fsS:"小",fsM:"標準",fsL:"大",fsXL:"特大",iconDesign:"入口應用圖示",iconNote:"會反映到主畫面圖示上。",roomDefaults:"各房間預設值",room:"房間",sort:"排序",view:"顯示",none:"（未設定）",sortPop:"熱門",sortYearDesc:"最新",sortYearAsc:"最舊",sortTitle:"標題",sortRating:"評分",viewWall:"海報牆",viewCyl:"圓筒",viewList:"清單",roomNote:"各房間接入後依次生效（FILM 已接入）。",hiddenTitle:"已隱藏的房間",restore:"恢復",nothing:"無",transfer:"遷移設定",exportLabel:"匯出代碼",copy:"複製代碼",copied:"已複製",importLabel:"匯入",importPh:"貼上代碼",apply:"套用",invalid:"代碼不正確。",reset:"恢復推薦設定",resetConfirm:"要重置全部自訂嗎？",dualMode:"雙語模式（語言學習）",learnLang:"學習語言",dualNote:"開啟後，長按正文或標題即可在按住期間切換為學習語言，放開即恢復。",savedNote:"設定保存在此裝置的瀏覽器中。"},
pt:{title:"Personalize o seu STUDIO",intro:"Ordem dos cartões, tema e padrões por sala, salvos neste aparelho.",editCards:"Editar cartões",editHint:"Também pode pressionar e segurar um cartão.",editing:"Editando — arraste para reordenar, × oculta",done:"Concluir",pin:"Fixar na frente",pinShort:"FIXAR",unpin:"Desafixar",theme:"Tema",ambience:"Ambiente",ambAuto:"Auto (hora)",ambDawn:"Amanhecer",ambDay:"Dia",ambDusk:"Entardecer",ambNight:"Noite",backdrop:"Fundo",bdStd:"Padrão",bdDeep:"Profundo",bgm:"BGM",on:"Ligado",off:"Desligado",volume:"Volume",locale:"Idioma e país",language:"Idioma",country:"País",auto:"Auto (local)",fontSize:"Texto",fsS:"P",fsM:"Padrão",fsL:"G",fsXL:"XG",iconDesign:"Ícone do app do portal",iconNote:"Aplica-se ao ícone da sua tela inicial.",roomDefaults:"Padrões por sala",room:"Sala",sort:"Ordem",view:"Vista",none:"(não definido)",sortPop:"Popular",sortYearDesc:"Mais novos",sortYearAsc:"Mais antigos",sortTitle:"Título",sortRating:"Nota",viewWall:"Parede de pôsteres",viewCyl:"Cilindro",viewList:"Lista",roomNote:"Aplica-se sala a sala (FILM já está ligado).",hiddenTitle:"Salas ocultas",restore:"Restaurar",nothing:"Nenhuma",transfer:"Mover definições",exportLabel:"Código de exportação",copy:"Copiar código",copied:"Copiado",importLabel:"Importar",importPh:"Cole um código",apply:"Aplicar",invalid:"Esse código não é válido.",reset:"Repor o recomendado",resetConfirm:"Repor toda a personalização?",dualMode:"Modo bilíngue (estudo de idiomas)",learnLang:"Idioma de aprendizagem",dualNote:"Quando ligado, pressione e segure um texto para vê-lo no idioma de aprendizagem; solte para voltar.",savedNote:"As definições ficam no navegador deste aparelho."},
de:{title:"STUDIO anpassen",intro:"Kartenreihenfolge, Thema und Raum-Standards, auf diesem Gerät gespeichert.",editCards:"Karten bearbeiten",editHint:"Oder eine Karte lange drücken.",editing:"Bearbeiten — ziehen zum Sortieren, × blendet aus",done:"Fertig",pin:"Vorne anheften",pinShort:"PIN",unpin:"Lösen",theme:"Thema",ambience:"Stimmung",ambAuto:"Auto (Uhrzeit)",ambDawn:"Morgen",ambDay:"Tag",ambDusk:"Abend",ambNight:"Nacht",backdrop:"Hintergrund",bdStd:"Standard",bdDeep:"Tief",bgm:"BGM",on:"An",off:"Aus",volume:"Lautstärke",locale:"Sprache & Land",language:"Sprache",country:"Land",auto:"Auto (Standort)",fontSize:"Textgröße",fsS:"S",fsM:"Standard",fsL:"L",fsXL:"XL",iconDesign:"App-Symbol des Portals",iconNote:"Gilt für das Symbol auf dem Home-Bildschirm.",roomDefaults:"Standards pro Raum",room:"Raum",sort:"Sortierung",view:"Ansicht",none:"(nicht gesetzt)",sortPop:"Beliebt",sortYearDesc:"Neueste",sortYearAsc:"Älteste",sortTitle:"Titel",sortRating:"Bewertung",viewWall:"Posterwand",viewCyl:"Zylinder",viewList:"Liste",roomNote:"Greift Raum für Raum (FILM ist angebunden).",hiddenTitle:"Ausgeblendete Räume",restore:"Wiederherstellen",nothing:"Keine",transfer:"Einstellungen übertragen",exportLabel:"Export-Code",copy:"Code kopieren",copied:"Kopiert",importLabel:"Import",importPh:"Code einfügen",apply:"Anwenden",invalid:"Dieser Code ist ungültig.",reset:"Auf Empfehlung zurücksetzen",resetConfirm:"Die ganze Anpassung zurücksetzen?",dualMode:"Zweisprachiger Modus (Sprachlernen)",learnLang:"Lernsprache",dualNote:"Wenn aktiv, halten Sie einen Text gedrückt, um ihn in Ihrer Lernsprache zu sehen; loslassen stellt die Hauptsprache wieder her.",savedNote:"Einstellungen werden im Browser dieses Geräts gespeichert."},
it:{title:"Personalizza il tuo STUDIO",intro:"Ordine delle carte, tema e impostazioni per stanza, salvati su questo dispositivo.",editCards:"Modifica carte",editHint:"Puoi anche tenere premuta una carta.",editing:"Modifica — trascina per riordinare, × nasconde",done:"Fine",pin:"Fissa davanti",pinShort:"FISSA",unpin:"Rimuovi fissaggio",theme:"Tema",ambience:"Atmosfera",ambAuto:"Auto (ora)",ambDawn:"Alba",ambDay:"Giorno",ambDusk:"Tramonto",ambNight:"Notte",backdrop:"Sfondo",bdStd:"Standard",bdDeep:"Profondo",bgm:"BGM",on:"On",off:"Off",volume:"Volume",locale:"Lingua e paese",language:"Lingua",country:"Paese",auto:"Auto (posizione)",fontSize:"Testo",fsS:"S",fsM:"Standard",fsL:"L",fsXL:"XL",iconDesign:"Icona app del portale",iconNote:"Si applica all'icona nella schermata Home.",roomDefaults:"Predefiniti per stanza",room:"Stanza",sort:"Ordine",view:"Vista",none:"(non impostato)",sortPop:"Popolari",sortYearDesc:"Più recenti",sortYearAsc:"Più vecchi",sortTitle:"Titolo",sortRating:"Voto",viewWall:"Muro di poster",viewCyl:"Cilindro",viewList:"Elenco",roomNote:"Si applica stanza per stanza (FILM è collegato).",hiddenTitle:"Stanze nascoste",restore:"Ripristina",nothing:"Nessuna",transfer:"Sposta impostazioni",exportLabel:"Codice di esportazione",copy:"Copia codice",copied:"Copiato",importLabel:"Importa",importPh:"Incolla un codice",apply:"Applica",invalid:"Codice non valido.",reset:"Ripristina consigliati",resetConfirm:"Reimpostare tutta la personalizzazione?",dualMode:"Modalità bilingue (studio delle lingue)",learnLang:"Lingua di apprendimento",dualNote:"Quando è attiva, tieni premuto un testo per vederlo nella lingua di apprendimento; rilascia per tornare indietro.",savedNote:"Le impostazioni sono salvate nel browser di questo dispositivo."}
};
var HIDEARIA={ja:"この部屋を隠す",en:"Hide this room",ko:"이 방 숨기기",es:"Ocultar esta sala",fr:"Masquer cette salle",zh:"隐藏这个房间",zht:"隱藏這個房間",pt:"Ocultar esta sala",de:"Diesen Raum ausblenden",it:"Nascondi questa stanza"};
var LANGNAMES=[["ja","日本語"],["en","English"],["ko","한국어"],["es","Español"],["fr","Français"],["zh","中文"],["zht","繁體中文"],["pt","Português"],["de","Deutsch"],["it","Italiano"]];
var ROOMS=[["arcade","ARCADE"],["brain","BRAIN"],["cocktails","COCKTAILS"],["film","FILM"],["signs","HANDS"],["medicine-guide","MEDICINE"],["photo-wall","PHOTOS"],["papers","PAPERS"],["tobacco","TOBACCO"],["free-atlas","FREE ATLAS"],["sound","SOUND"],["manner","MANNER"],["anime","ANIME"],["stars","COSMOS"],["vocab","VOCAB"],["art","ART"]];
var COUNTRIES=["JP","US","CA","GB","IE","FR","BE","CH","DE","AT","NL","ES","PT","IT","SE","NO","DK","FI","PL","CZ","GR","TR","RU","UA","KR","CN","TW","HK","SG","TH","VN","PH","ID","MY","IN","AU","NZ","BR","MX","AR","CL","CO","PE","ZA","EG","IL","AE","SA"];
function lang(){ try{ var v=localStorage.getItem("studio-lang"); if(v&&L[v]) return v; }catch(e){} return "ja"; }
function t(k){ var d=L[lang()]; return (d&&d[k])||L.en[k]||k; }

/* ---------------- store ---------------- */
function defaults(){ return { v:1,
  portal:{ order:[], hidden:[], pinned:null, iconDesign:"a" },
  theme:{ ambience:"auto", backdrop:"standard" },
  bgm:{ enabled:true },
  locale:{ lang:null, country:null },
  dual:{ enabled:false, learn:null },
  fontScale:"m",
  rooms:{} }; }
function load(){
  try{ var raw=localStorage.getItem(KEY); if(raw){ var s=JSON.parse(raw);
    if(s&&typeof s==="object"&&s.v===1){ var d=defaults();
      for(var k in d){ if(s[k]!==undefined) d[k]=s[k]; }
      return d; } } }catch(e){}
  return defaults();
}
var S = load();
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){}
  try{ window.dispatchEvent(new CustomEvent("studio-custom-change",{detail:S})); }catch(e){} }
function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k,v){ try{ if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} }
function parseJ(raw,d){ try{ var v=JSON.parse(raw||"null"); return (v===null||v===undefined)?d:v; }catch(e){ return d; } }

/* ---------------- room cards ---------------- */
function doorsEl(){ return document.querySelector(".doors"); }
function cards(){ var d=doorsEl(); if(!d) return [];
  return Array.prototype.slice.call(d.querySelectorAll("a.card")); }
function roomId(card){ var h=card.getAttribute("href")||""; return h.replace(/\/+$/,""); }
function roomName(id){ for(var i=0;i<ROOMS.length;i++) if(ROOMS[i][0]===id) return ROOMS[i][1]; return id.toUpperCase(); }

function applyLayout(){
  var d=doorsEl(); if(!d) return;
  var list=cards(); if(!list.length) return;
  var byId={}; list.forEach(function(c){ byId[roomId(c)]=c; });
  var seq=[], seen={};
  function push(id){ if(id&&byId[id]&&!seen[id]){ seen[id]=1; seq.push(byId[id]); } }
  push(S.portal.pinned);
  (S.portal.order||[]).forEach(push);
  list.forEach(function(c){ push(roomId(c)); });
  /* Move only when the order actually differs. appendChild on a card
     that is already in place still detaches + reinserts it, which
     restarts its CSS entrance animation (the .rv rise replays from
     opacity 0 and every door flashes back to a black box near the end
     of boot — DC-G12). When a real reorder does move cards, hand them
     straight to the steady state (.rv-done) so they never re-blank. */
  var same=(list.length===seq.length);
  if(same){ for(var i=0;i<seq.length;i++){ if(list[i]!==seq[i]){ same=false; break; } } }
  if(!same){ seq.forEach(function(c){ d.appendChild(c); c.classList.add("rv-done"); }); }
  list.forEach(function(c){
    var hid=(S.portal.hidden||[]).indexOf(roomId(c))>=0;
    c.style.display=hid?"none":"";
    c.setAttribute("aria-hidden", hid?"true":"false");
  });
}

/* ---------------- theme / font / icon ---------------- */
function ambienceForNow(){
  /* the portal's own time-of-day rule (parse-time pass in index.html),
     recomputed so switching back to "auto" takes effect immediately
     instead of leaving a pinned ambience in place until reload. */
  try{ var h=parseInt(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Vancouver",hour:"numeric",hour12:false}).format(new Date()),10);
    if(isNaN(h)) h=new Date().getHours();
    return h<5?"night":h<9?"dawn":h<17?"day":h<20?"dusk":"night";
  }catch(e){ return "night"; }
}
function applyTheme(){
  var amb=S.theme.ambience;
  document.documentElement.setAttribute("data-pr-amb", (amb&&amb!=="auto")?amb:ambienceForNow());
  if(S.theme.backdrop==="deep") document.documentElement.setAttribute("data-scz-bd","deep");
  else document.documentElement.removeAttribute("data-scz-bd");
}
var FONTZOOM={ s:"0.92", m:"", l:"1.08", xl:"1.16" };
function applyFont(){
  var z=FONTZOOM[S.fontScale]||"";
  var targets=[];
  ["main","body > section","body > footer"].forEach(function(sel){
    document.querySelectorAll(sel).forEach(function(el){
      if(targets.indexOf(el)>=0) return;
      if(el.tagName!=="MAIN" && el.closest("main")) return; /* nested in main: covered */
      targets.push(el);
    });
  });
  targets.forEach(function(el){ el.style.zoom=z; });
}
function iconFile(kind,v){ v=(v||"a").toLowerCase();
  if(kind==="touch") return v==="a" ? "apple-touch-icon.png" : "apple-touch-icon-"+v+".png";
  return v==="a" ? "manifest.webmanifest" : "manifest-"+v+".webmanifest"; }
function applyIcon(){
  var v=(S.portal.iconDesign||"a").toLowerCase();
  lsSet(ICONKEY, v);
  var touch=document.querySelector('link[rel="apple-touch-icon"]');
  if(!touch){ touch=document.createElement("link"); touch.setAttribute("rel","apple-touch-icon"); document.head.appendChild(touch); }
  touch.setAttribute("href", iconFile("touch", v));
  var man=document.querySelector('link[rel="manifest"]');
  if(man) man.setAttribute("href", iconFile("manifest", v));
}

/* ---------------- BGM (shared store: studio-bgm-v1) ---------------- */
function bgmState(){ var v=parseJ(lsGet("studio-bgm-v1"),null); return (v&&typeof v==="object")?v:{}; }
function bgmSetVol(vol){
  /* the portal deck's real engine handle comes first: it applies the
     volume live and persists it to studio-bgm-v1 itself. (The old
     #bgmVol lookup never matches the shipped portal — its volume
     control is the deck's SVG fader — and the localStorage-only
     fallback was silently overwritten by the engine's own state.) */
  var d=window.__deck;
  if(d&&typeof d.setVol==="function"){ try{ d.setVol(vol); return; }catch(e){} }
  var el=document.getElementById("bgmVol");
  if(el){ var max=parseFloat(el.getAttribute("max"))||100;
    el.value=Math.round(vol*max);
    el.dispatchEvent(new Event("input",{bubbles:true}));
    el.dispatchEvent(new Event("change",{bubbles:true}));
    return; }
  var st=bgmState(); st.vol=vol; lsSet("studio-bgm-v1", JSON.stringify(st));
}
function bgmStop(){
  var b=document.getElementById("bgmStop"); if(b){ b.click(); return; }
  /* no #bgmStop exists in the shipped portal; stop via the deck. */
  var d=window.__deck;
  if(d&&typeof d.toggle==="function"&&typeof d.state==="function"){
    try{ if(d.state().playing) d.toggle(); }catch(e){}
  }
}
function applyBgmAtBoot(){
  if(S.bgm.enabled===false){
    var st=bgmState();
    if(st.playing) bgmStop();
  }
}

/* ---------------- edit mode ---------------- */
var editing=false, suppressClickUntil=0;
function ensureBadges(card){
  if(card.querySelector(".scz-badge")) return;
  var id=roomId(card);
  var hide=document.createElement("button");
  hide.type="button"; hide.className="scz-badge scz-badge-hide";
  hide.textContent="×"; hide.setAttribute("aria-label", HIDEARIA[lang()]||HIDEARIA.en);
  hide.addEventListener("pointerdown", function(e){ e.stopPropagation(); });
  hide.addEventListener("click", function(e){ e.preventDefault(); e.stopPropagation(); hideRoom(id); });
  var pin=document.createElement("button");
  pin.type="button"; pin.className="scz-badge scz-badge-pin";
  pin.textContent=t("pinShort");
  pin.setAttribute("aria-label", t("pin"));
  pin.addEventListener("pointerdown", function(e){ e.stopPropagation(); });
  pin.addEventListener("click", function(e){ e.preventDefault(); e.stopPropagation(); togglePin(id); });
  card.appendChild(hide); card.appendChild(pin);
  refreshPinBadges();
}
function refreshPinBadges(){
  cards().forEach(function(c){
    var p=c.querySelector(".scz-badge-pin"); if(!p) return;
    var on=S.portal.pinned===roomId(c);
    p.setAttribute("aria-pressed", on?"true":"false");
    p.setAttribute("aria-label", on?t("unpin"):t("pin"));
  });
}
function hideRoom(id){
  if(S.portal.hidden.indexOf(id)<0) S.portal.hidden.push(id);
  save(); applyLayout(); buildHiddenList();
}
function restoreRoom(id){
  S.portal.hidden=S.portal.hidden.filter(function(x){ return x!==id; });
  save(); applyLayout(); buildHiddenList();
}
function togglePin(id){
  S.portal.pinned = (S.portal.pinned===id) ? null : id;
  save(); applyLayout(); refreshPinBadges();
}
function commitOrder(){
  S.portal.order=cards().map(roomId);
  save();
}
var editBar=null;
function enterEdit(){
  if(editing) return; editing=true;
  document.body.classList.add("scz-editing");
  cards().forEach(function(c){ ensureBadges(c); c.setAttribute("draggable","false"); });
  refreshPinBadges();
  var d=doorsEl();
  if(d&&!editBar){
    editBar=document.createElement("div");
    editBar.className="scz-editbar";
    var hint=document.createElement("span"); hint.textContent=t("editing");
    var done=document.createElement("button");
    done.type="button"; done.className="scz-done"; done.textContent=t("done");
    done.addEventListener("click", exitEdit);
    editBar.appendChild(hint); editBar.appendChild(done);
    d.parentNode.insertBefore(editBar, d);
  }
  if(editBar) editBar.style.display="";
}
function exitEdit(){
  if(!editing) return; editing=false;
  document.body.classList.remove("scz-editing");
  if(editBar) editBar.style.display="none";
  commitOrder();
}
/* long-press to enter (a scroll cancels it) */
var pressTimer=null, pressStart=null;
document.addEventListener("pointerdown", function(e){
  if(editing) return;
  var card=e.target.closest? e.target.closest(".doors a.card") : null;
  if(!card) return;
  pressStart={x:e.clientX, y:e.clientY};
  pressTimer=setTimeout(function(){
    pressTimer=null;
    suppressClickUntil=Date.now()+400;
    enterEdit();
    try{ if(navigator.vibrate) navigator.vibrate(10); }catch(err){}
  }, 550);
}, true);
document.addEventListener("pointermove", function(e){
  if(pressTimer&&pressStart){
    if(Math.abs(e.clientX-pressStart.x)>10||Math.abs(e.clientY-pressStart.y)>10){
      clearTimeout(pressTimer); pressTimer=null;
    }
  }
}, {passive:true, capture:true});
["pointerup","pointercancel"].forEach(function(ev){
  document.addEventListener(ev, function(){ if(pressTimer){ clearTimeout(pressTimer); pressTimer=null; } }, true);
});
/* while editing, cards must not navigate */
document.addEventListener("click", function(e){
  if(e.target.closest && e.target.closest(".scz-badge")) return; /* badges keep their own clicks */
  var inDoors=e.target.closest? e.target.closest(".doors") : null;
  if(!inDoors) return;
  if(editing || Date.now()<suppressClickUntil){ e.preventDefault(); e.stopPropagation(); }
}, true);
/* native HTML5 drag (link/image) must never hijack an edit drag */
document.addEventListener("dragstart", function(e){ if(editing) e.preventDefault(); }, true);
document.addEventListener("keydown", function(e){ if(e.key==="Escape") exitEdit(); });

/* drag to reorder (pointer events, FLIP-lite for the siblings) */
var drag=null;
document.addEventListener("pointerdown", function(e){
  if(!editing) return;
  var card=e.target.closest? e.target.closest(".doors a.card") : null;
  if(!card||e.target.closest(".scz-badge")) return;
  drag={ card:card, id:e.pointerId, sx:e.clientX, sy:e.clientY,
         grabDX:0, grabDY:0, flowX:0, flowY:0, active:false };
}, true);
document.addEventListener("pointermove", function(e){
  if(!drag||e.pointerId!==drag.id) return;
  var dx=e.clientX-drag.sx, dy=e.clientY-drag.sy;
  if(!drag.active){
    if(Math.abs(dx)<6&&Math.abs(dy)<6) return;
    drag.active=true;
    var r=drag.card.getBoundingClientRect();
    drag.grabDX=e.clientX-r.left; drag.grabDY=e.clientY-r.top;
    drag.card.style.width=r.width+"px"; drag.card.style.height=r.height+"px";
    drag.flowX=r.left; drag.flowY=r.top;
    drag.card.classList.add("scz-dragging");
    try{ drag.card.setPointerCapture(e.pointerId); }catch(err){}
  }
  e.preventDefault();
  var wantX=e.clientX-drag.grabDX, wantY=e.clientY-drag.grabDY;
  drag.card.style.transform="translate("+(wantX-drag.flowX)+"px,"+(wantY-drag.flowY)+"px) scale(1.02)";
  /* live reorder: find the visible sibling under the pointer */
  drag.card.style.visibility="hidden";
  var under=document.elementFromPoint(e.clientX, e.clientY);
  drag.card.style.visibility="";
  var sib=under&&under.closest? under.closest(".doors a.card") : null;
  if(sib&&sib!==drag.card&&sib.style.display!=="none"){
    var d=doorsEl(), sr=sib.getBoundingClientRect();
    var before=(e.clientY<sr.top+sr.height*0.28)||
               (e.clientY<=sr.bottom-sr.height*0.28 && e.clientX<sr.left+sr.width/2);
    var sibs=cards().filter(function(c){ return c!==drag.card&&c.style.display!=="none"; });
    var beforeRects={};
    sibs.forEach(function(c){ beforeRects[roomId(c)]=c.getBoundingClientRect(); });
    if(before) d.insertBefore(drag.card, sib); else d.insertBefore(drag.card, sib.nextSibling);
    /* the dragged card's flow origin moved with it */
    drag.card.style.transform="";
    var nr=drag.card.getBoundingClientRect();
    drag.flowX=nr.left; drag.flowY=nr.top;
    drag.card.style.transform="translate("+(wantX-drag.flowX)+"px,"+(wantY-drag.flowY)+"px) scale(1.02)";
    /* FLIP the siblings from their old spots */
    sibs.forEach(function(c){
      var old=beforeRects[roomId(c)]; if(!old) return;
      var now=c.getBoundingClientRect();
      var ox=old.left-now.left, oy=old.top-now.top;
      if(ox||oy){
        c.classList.add("scz-flip");
        c.style.transform="translate("+ox+"px,"+oy+"px)";
        requestAnimationFrame(function(){ requestAnimationFrame(function(){
          c.style.transform="";
          setTimeout(function(){ c.classList.remove("scz-flip"); }, 240);
        }); });
      }
    });
  }
}, {passive:false, capture:true});
["pointerup","pointercancel"].forEach(function(ev){
  document.addEventListener(ev, function(e){
    if(!drag||e.pointerId!==drag.id) return;
    if(drag.active){
      drag.card.classList.remove("scz-dragging");
      drag.card.style.transform=""; drag.card.style.width=""; drag.card.style.height="";
      commitOrder();
    }
    drag=null;
  }, true);
});

/* while editing, a tap on empty space (the portal background, or a gap in the
   card grid) finishes editing, exactly like the Done button. A drag or a
   scroll never counts as a tap, and taps on a card / button / badge / the
   edit bar / the settings never finish editing this way. */
var blankTap=null, blankTapDoneAt=0;
function isBlankArea(t){
  if(!t||!t.closest) return false;
  if(t.closest(".doors a.card")) return false;
  if(t.closest(".scz-editbar")||t.closest(".scz-settings")) return false;
  if(t.closest("a,button,input,select,textarea,label,summary,[role=\"button\"]")) return false;
  return true;
}
document.addEventListener("pointerdown", function(e){
  blankTap=null;
  if(!editing||drag) return;
  if(!isBlankArea(e.target)) return;
  blankTap={ id:e.pointerId, x:e.clientX, y:e.clientY };
}, true);
document.addEventListener("pointermove", function(e){
  if(blankTap&&e.pointerId===blankTap.id){
    if(Math.abs(e.clientX-blankTap.x)>10||Math.abs(e.clientY-blankTap.y)>10) blankTap=null;
  }
}, {passive:true, capture:true});
["pointerup","pointercancel"].forEach(function(ev){
  document.addEventListener(ev, function(e){
    if(!blankTap||e.pointerId!==blankTap.id) return;
    var wasTap=(ev==="pointerup"&&editing&&!drag);
    blankTap=null;
    if(wasTap){ blankTapDoneAt=Date.now(); exitEdit(); }
  }, true);
});
/* swallow the click that follows a blank-tap finish, so it cannot activate
   anything the tap happened to land on */
document.addEventListener("click", function(e){
  if(blankTapDoneAt&&Date.now()-blankTapDoneAt<500&&isBlankArea(e.target)){
    e.preventDefault(); e.stopPropagation();
  }
}, true);

/* ---------------- settings section ---------------- */
function el(tag, cls, text){ var n=document.createElement(tag);
  if(cls) n.className=cls; if(text!==undefined) n.textContent=text; return n; }
function seg(options, current, onPick){
  var wrap=el("div","scz-seg");
  options.forEach(function(o){
    var b=el("button", null, o[1]);
    b.type="button";
    b.setAttribute("aria-pressed", o[0]===current?"true":"false");
    b.addEventListener("click", function(){
      wrap.querySelectorAll("button").forEach(function(x){ x.setAttribute("aria-pressed","false"); });
      b.setAttribute("aria-pressed","true");
      onPick(o[0]);
    });
    wrap.appendChild(b);
  });
  return wrap;
}
function row(labelText){ var r=el("div","scz-row"); r.appendChild(el("label",null,labelText)); return r; }
/* every settings group starts collapsed to its heading bar
   (tonight's house rule for all pages); tap the heading to expand. */
function collapsible(g){
  var h=g.querySelector("h3"); if(!h) return;
  g.classList.add("scz-closed");
  h.setAttribute("role","button"); h.setAttribute("tabindex","0");
  h.setAttribute("aria-expanded","false");
  function toggle(){
    var closed=g.classList.toggle("scz-closed");
    h.setAttribute("aria-expanded", closed?"false":"true");
  }
  h.addEventListener("click", toggle);
  h.addEventListener("keydown", function(e){
    if(e.key==="Enter"||e.key===" "){ e.preventDefault(); toggle(); }
  });
}
var hiddenListEl=null;
function buildHiddenList(){
  if(!hiddenListEl) return;
  hiddenListEl.innerHTML="";
  if(!S.portal.hidden.length){ hiddenListEl.appendChild(el("span","scz-none",t("nothing"))); return; }
  S.portal.hidden.forEach(function(id){
    var chip=el("span","scz-chip", roomName(id));
    var b=el("button",null,t("restore")); b.type="button";
    b.addEventListener("click", function(){ restoreRoom(id); });
    chip.appendChild(b); hiddenListEl.appendChild(chip);
  });
}
function countryName(cc){
  try{ var dn=new Intl.DisplayNames([lang().replace("zht","zh-Hant").replace("zh","zh-Hans")],{type:"region"});
    return dn.of(cc)||cc; }catch(e){ return cc; }
}
function exportCode(){
  var json=JSON.stringify(S);
  var bytes=new TextEncoder().encode(json);
  var bin=""; bytes.forEach(function(b){ bin+=String.fromCharCode(b); });
  return "SCZ1."+btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function importCode(code){
  code=String(code||"").trim();
  if(code.indexOf("SCZ1.")!==0) return false;
  try{
    var b64=code.slice(5).replace(/-/g,"+").replace(/_/g,"/");
    var bin=atob(b64); var bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
    var obj=JSON.parse(new TextDecoder().decode(bytes));
    if(!obj||typeof obj!=="object"||obj.v!==1) return false;
    var d=defaults(); for(var k in d){ if(obj[k]!==undefined) d[k]=obj[k]; }
    S=d; save(); return true;
  }catch(e){ return false; }
}
function applyLocaleFromStore(){
  if(S.locale.lang){ lsSet("studio-lang", S.locale.lang); lsSet("studio-lang-auto", null); }
  if(S.locale.country){
    var prev=parseJ(lsGet("studio-geo"),{});
    var rec={ cc:S.locale.country, city:prev.city||"",
      tz:prev.tz||((Intl.DateTimeFormat().resolvedOptions()||{}).timeZone||""), ts:Date.now() };
    if(typeof window.__studioApplyGeo==="function"){ try{ window.__studioApplyGeo(rec); }catch(e){ lsSet("studio-geo", JSON.stringify(rec)); } }
    else lsSet("studio-geo", JSON.stringify(rec));
  }
}
function buildSettings(){
  if(document.querySelector(".scz-settings")) return;
  var sec=el("section","scz-settings");
  sec.setAttribute("aria-label", t("title"));
  /* 2026-12-23 simplification: the whole section starts collapsed
     to its header bar (kick + title); tap the header to open the
     body. Every group and function below is unchanged. */
  sec.classList.add("scz-collapsed");
  var head=el("div","scz-head");
  var headText=el("div","scz-headtext");
  headText.appendChild(el("div","scz-kick","CUSTOMIZE"));
  headText.appendChild(el("h2","scz-title",t("title")));
  head.appendChild(headText);
  head.setAttribute("role","button"); head.setAttribute("tabindex","0");
  head.setAttribute("aria-expanded","false");
  function togglePanel(){
    var collapsed=sec.classList.toggle("scz-collapsed");
    head.setAttribute("aria-expanded", collapsed?"false":"true");
  }
  head.addEventListener("click", togglePanel);
  head.addEventListener("keydown", function(e){
    if(e.key==="Enter"||e.key===" "){ e.preventDefault(); togglePanel(); }
  });
  sec.appendChild(head);
  var body=el("div","scz-body");
  body.appendChild(el("p","scz-intro",t("intro")));

  /* cards */
  var g1=el("div","scz-group"); g1.appendChild(el("h3",null,t("editCards")));
  var r1=row("");
  var eb=el("button","scz-btn",t("editCards")); eb.type="button";
  eb.addEventListener("click", function(){ enterEdit();
    var d=doorsEl(); if(d) d.scrollIntoView({behavior:"smooth", block:"start"}); });
  r1.appendChild(eb); r1.appendChild(el("span","scz-none",t("editHint")));
  g1.appendChild(r1);
  var r1b=row(t("hiddenTitle")); hiddenListEl=el("div","scz-hidden-list");
  r1b.appendChild(hiddenListEl); g1.appendChild(r1b); buildHiddenList();
  collapsible(g1); body.appendChild(g1);

  /* theme */
  var g2=el("div","scz-group"); g2.appendChild(el("h3",null,t("theme")));
  var r2=row(t("ambience"));
  r2.appendChild(seg([["auto",t("ambAuto")],["dawn",t("ambDawn")],["day",t("ambDay")],["dusk",t("ambDusk")],["night",t("ambNight")]],
    S.theme.ambience, function(v){ S.theme.ambience=v; save(); applyTheme(); }));
  g2.appendChild(r2);
  var r2b=row(t("backdrop"));
  r2b.appendChild(seg([["standard",t("bdStd")],["deep",t("bdDeep")]],
    S.theme.backdrop, function(v){ S.theme.backdrop=v; save(); applyTheme(); }));
  g2.appendChild(r2b);
  var r2c=row(t("fontSize"));
  r2c.appendChild(seg([["s",t("fsS")],["m",t("fsM")],["l",t("fsL")],["xl",t("fsXL")]],
    S.fontScale, function(v){ S.fontScale=v; save(); applyFont(); }));
  g2.appendChild(r2c);
  collapsible(g2); body.appendChild(g2);

  /* bgm + icon */
  var g3=el("div","scz-group"); g3.appendChild(el("h3",null,t("bgm")));
  var r3=row("");
  r3.appendChild(seg([["on",t("on")],["off",t("off")]],
    S.bgm.enabled?"on":"off", function(v){ S.bgm.enabled=(v==="on"); save(); if(v==="off") bgmStop(); }));
  g3.appendChild(r3);
  var r3b=row(t("volume"));
  var vol=el("input"); vol.type="range"; vol.min="0"; vol.max="100";
  vol.value=Math.round((typeof bgmState().vol==="number"?bgmState().vol:0.85)*100);
  vol.setAttribute("aria-label", t("volume"));
  vol.addEventListener("input", function(){ bgmSetVol(vol.value/100); });
  r3b.appendChild(vol); g3.appendChild(r3b);
  var r3c=row(t("iconDesign"));
  r3c.appendChild(seg([["a","A"],["b","B"],["c","C"]],
    (S.portal.iconDesign||"a").toLowerCase(), function(v){ S.portal.iconDesign=v; save(); applyIcon(); }));
  r3c.appendChild(el("span","scz-none",t("iconNote")));
  g3.appendChild(r3c);
  collapsible(g3); body.appendChild(g3);

  /* locale */
  var g4=el("div","scz-group"); g4.appendChild(el("h3",null,t("locale")));
  var r4=row(t("language"));
  var langSel=el("select"); langSel.setAttribute("aria-label", t("language"));
  var oAuto=el("option",null,t("auto")); oAuto.value=""; langSel.appendChild(oAuto);
  LANGNAMES.forEach(function(p){ var o=el("option",null,p[1]); o.value=p[0]; langSel.appendChild(o); });
  langSel.value=S.locale.lang||"";
  langSel.addEventListener("change", function(){
    var v=langSel.value||null;
    S.locale.lang=v; save();
    if(v){ lsSet("studio-lang", v); lsSet("studio-lang-auto", null); }
    else { lsSet("studio-lang-auto","1"); lsSet("studio-lang", null); }
    /* auto must clear the stored language too: the portal's getLang()
       reads studio-lang first, so leaving a stale value behind made
       "auto" a no-op and the previous language stuck forever. */
    location.reload();
  });
  r4.appendChild(langSel); g4.appendChild(r4);
  var r4b=row(t("country"));
  var ccSel=el("select"); ccSel.setAttribute("aria-label", t("country"));
  var oAuto2=el("option",null,t("auto")); oAuto2.value=""; ccSel.appendChild(oAuto2);
  COUNTRIES.forEach(function(cc){ var o=el("option",null,countryName(cc)+" ("+cc+")"); o.value=cc; ccSel.appendChild(o); });
  ccSel.value=S.locale.country||"";
  ccSel.addEventListener("change", function(){
    var v=ccSel.value||null;
    S.locale.country=v; save();
    if(v) applyLocaleFromStore(); else lsSet("studio-geo", null);
    location.reload();
  });
  r4b.appendChild(ccSel); g4.appendChild(r4b);
  var r4c=row(t("dualMode"));
  r4c.appendChild(seg([["on",t("on")],["off",t("off")]],
    S.dual.enabled?"on":"off", function(v){ S.dual.enabled=(v==="on"); save(); }));
  g4.appendChild(r4c);
  var r4d=row(t("learnLang"));
  var learnSel=el("select"); learnSel.setAttribute("aria-label", t("learnLang"));
  var oNone=el("option",null,t("none")); oNone.value=""; learnSel.appendChild(oNone);
  LANGNAMES.forEach(function(p){ var o=el("option",null,p[1]); o.value=p[0]; learnSel.appendChild(o); });
  learnSel.value=S.dual.learn||"";
  learnSel.addEventListener("change", function(){
    S.dual.learn=learnSel.value||null; save();
  });
  r4d.appendChild(learnSel); g4.appendChild(r4d);
  g4.appendChild(el("p","scz-note",t("dualNote")));
  collapsible(g4); body.appendChild(g4);

  /* per-room defaults */
  var g5=el("div","scz-group"); g5.appendChild(el("h3",null,t("roomDefaults")));
  var roomSel=el("select"); roomSel.setAttribute("aria-label", t("room"));
  ROOMS.forEach(function(p){ var o=el("option",null,p[1]); o.value=p[0]; roomSel.appendChild(o); });
  var sortSel=el("select"); sortSel.setAttribute("aria-label", t("sort"));
  [["",t("none")],["pop",t("sortPop")],["year-desc",t("sortYearDesc")],["year-asc",t("sortYearAsc")],["title",t("sortTitle")],["rating",t("sortRating")]]
    .forEach(function(p){ var o=el("option",null,p[1]); o.value=p[0]; sortSel.appendChild(o); });
  var viewSel=el("select"); viewSel.setAttribute("aria-label", t("view"));
  [["",t("none")],["wall",t("viewWall")],["cyl",t("viewCyl")],["list",t("viewList")]]
    .forEach(function(p){ var o=el("option",null,p[1]); o.value=p[0]; viewSel.appendChild(o); });
  function reflectRoom(){
    var rd=S.rooms[roomSel.value]||{};
    sortSel.value=rd.sort||""; viewSel.value=rd.view||"";
  }
  function saveRoom(){
    var id=roomSel.value, rd={};
    if(sortSel.value) rd.sort=sortSel.value;
    if(viewSel.value) rd.view=viewSel.value;
    if(rd.sort||rd.view) S.rooms[id]=rd; else delete S.rooms[id];
    save();
  }
  roomSel.addEventListener("change", reflectRoom);
  sortSel.addEventListener("change", saveRoom);
  viewSel.addEventListener("change", saveRoom);
  reflectRoom();
  var r5=row(t("room")); r5.appendChild(roomSel); g5.appendChild(r5);
  var r5b=row(t("sort")); r5b.appendChild(sortSel); g5.appendChild(r5b);
  var r5c=row(t("view")); r5c.appendChild(viewSel); g5.appendChild(r5c);
  g5.appendChild(el("p","scz-note",t("roomNote")));
  collapsible(g5); body.appendChild(g5);

  /* transfer + reset */
  var g6=el("div","scz-group"); g6.appendChild(el("h3",null,t("transfer")));
  var msg=el("div","scz-msg");
  var r6=row(t("exportLabel"));
  var out=el("textarea"); out.readOnly=true; out.value=exportCode();
  out.setAttribute("aria-label", t("exportLabel"));
  var cp=el("button","scz-btn ghost",t("copy")); cp.type="button";
  cp.addEventListener("click", function(){
    out.select();
    function done(){ msg.textContent=t("copied"); }
    if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(out.value).then(done, function(){ try{ document.execCommand("copy"); }catch(e){} done(); });
    else { try{ document.execCommand("copy"); }catch(e){} done(); }
  });
  r6.appendChild(cp); g6.appendChild(r6); g6.appendChild(out);
  var r6b=row(t("importLabel"));
  var inp=el("textarea"); inp.placeholder=t("importPh"); inp.setAttribute("aria-label", t("importLabel"));
  var ap=el("button","scz-btn ghost",t("apply")); ap.type="button";
  ap.addEventListener("click", function(){
    if(importCode(inp.value)){ applyLocaleFromStore(); location.reload(); }
    else msg.textContent=t("invalid");
  });
  r6b.appendChild(ap); g6.appendChild(r6b); g6.appendChild(inp);
  g6.appendChild(msg);
  var r6c=row("");
  var rs=el("button","scz-btn danger",t("reset")); rs.type="button";
  rs.addEventListener("click", function(){
    if(!window.confirm(t("resetConfirm"))) return;
    var hadLocale=!!(S.locale.lang||S.locale.country);
    lsSet(KEY, null); lsSet(ICONKEY, null);
    if(hadLocale){ lsSet("studio-lang-auto","1"); lsSet("studio-lang", null); lsSet("studio-geo", null); }
    location.reload();
  });
  r6c.appendChild(rs); g6.appendChild(r6c);
  g6.appendChild(el("p","scz-note",t("savedNote")));
  collapsible(g6); body.appendChild(g6);

  sec.appendChild(body);
  /* mount: last in-flow block before the footer (icon-picker precedent) */
  var footer=document.querySelector("footer");
  var main=document.querySelector("main");
  if(footer&&footer.parentNode) footer.parentNode.insertBefore(sec, footer);
  else if(main) main.appendChild(sec);
  else document.body.appendChild(sec);
}

/* ---------------- public API ---------------- */
window.StudioCustom={
  key:KEY,
  get:function(){ return JSON.parse(JSON.stringify(S)); },
  set:function(patch){ if(patch&&typeof patch==="object"){ for(var k in patch) S[k]=patch[k]; save(); } },
  reset:function(){ lsSet(KEY,null); },
  exportCode:exportCode,
  importCode:function(code){ var ok=importCode(code); if(ok){ applyAll(); } return ok; }
};
function applyAll(){ applyLayout(); applyTheme(); applyFont(); applyIcon(); applyBgmAtBoot(); }

/* ---------------- boot ---------------- */
function boot(){
  applyLayout(); applyTheme(); applyFont(); applyIcon();
  buildSettings();
  if(S.bgm.enabled===false) applyBgmAtBoot();
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
window.addEventListener("load", function(){
  /* the portal's own ambience pass runs once at parse time; re-assert
     a pinned ambience after load so the pin always wins. */
  if(S.theme.ambience&&S.theme.ambience!=="auto")
    document.documentElement.setAttribute("data-pr-amb", S.theme.ambience);
  if(S.bgm.enabled===false) applyBgmAtBoot();
});
})();
