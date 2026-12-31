// Civilization Roadmap — app logic. Data: CIV_NODES / CIV_STAGES / CIV_BRANCHES (data.js), CIV_CONTENT (data-content.js).
(function(){
"use strict";
var UI = {
ja:{hTitle:"文明ロードマップ",hSub:"原始時代から宇宙船まで — 文明を築き上げる知識のテックツリー",hSig:"火から宇宙船まで、前提を辿れば全部つながっている。",hBasis:"配置の根拠: ツリーの位置は前提関係だけで決まります（縦＝根っこからの段数、横＝同じ段の中での分野順）。",tabTree:"テックツリー",tabWall:"カード壁",tabStudy:"学ぶ",searchPh:"技術を検索（例: 火、鉄、トランジスタ）",noHit:"条件に合う技術はまだありません。検索語を変えるか、ステージを「全ステージ」に戻してみてください。",all:"全ステージ",progCards:"作り方カード {a} / {b}",progRead:"読了 {a}",lgDone:"カードあり",lgOpen:"解放（前提を読了）",lgLock:"前提待ち",lgSoon:"これから",why:"なぜ要るか — 何を解放するか",how:"作り方",needs:"前提条件（材料・道具・環境）",steps:"手順",signs:"うまくいったサイン",fails:"よくある失敗と直し方",failL:"失敗",fixL:"直し方",safety:"安全のために",pre:"前提チェック（前に要る技術）",unlocks:"これを読むと解放される技術",birth:"誕生 — いつ・どこで生まれたか",mech:"仕組み — どう動くか",view:"科学史の視点",gloss:"用語",readBtn:"読み終わった（解放に使う）",readDone:"読了済み",coming:"この技術の作り方カードは、これから追加されます。ツリー上の位置と前提関係は確定済みです。",contentNote:"",stage:"時代",branch:"分野",tier:"階層",diff:"難易度",tProduct:"完成品",tMechanism:"機構",tPrinciple:"原理",quizT:"文明クイズ",quizI:"ツリーの前提関係と、カードの作り方から出題します。全10問。",start:"クイズを始める",score:"スコア",best:"ベスト",correct:"正解",wrong:"ちがいます",next:"次の問題",again:"もう一度",finish:"結果を見る",qPre:"「{x}」を作る前提（前に要る技術）はどれ？",qStage:"「{x}」はどの時代ステージの技術？",qSign:"「{x}」がうまくいったサインはどれ？",foot:"文明ロードマップ — STUDIO の部屋の1つ。カードの作り方・年代は一次情報と権威ある出典で裏取りし、裏取りできない項目は載せていません。危険な工程には安全注記を付けています。",rep:"報告・リクエスト",close:"閉じる",back:"戻る",depth:"第{d}段"},
en:{hTitle:"Civilization Roadmap",hSub:"From the Stone Age to spacecraft — a tech tree for rebuilding civilization",hSig:"From fire to spacecraft, every step hangs on the ones before it.",hBasis:"Placement basis: tree positions are decided purely by prerequisite relations (vertical = depth from the roots, horizontal = field order within each layer).",tabTree:"Tech Tree",tabWall:"Card Wall",tabStudy:"Study",searchPh:"Search technologies (e.g. fire, iron, transistor)",noHit:"No technologies match yet. Try a different search word, or set the stage filter back to All stages.",all:"All stages",progCards:"How-to cards {a} / {b}",progRead:"Read {a}",lgDone:"Has a card",lgOpen:"Unlocked (prerequisites read)",lgLock:"Waiting on prerequisites",lgSoon:"Coming later",why:"Why it matters — what it unlocks",how:"How to make it",needs:"Before you start (materials, tools, conditions)",steps:"Steps",signs:"Signs it worked",fails:"Common failures & fixes",failL:"Failure",fixL:"Fix",safety:"Safety",pre:"Prerequisites (learn these first)",unlocks:"Reading this unlocks",birth:"Birth — when and where it emerged",mech:"How it works — the mechanism",view:"History-of-science view",gloss:"Terms",readBtn:"Mark as read (counts toward unlocking)",readDone:"Read",coming:"The how-to card for this technology is coming later. Its place in the tree and its prerequisites are final.",contentNote:"",stage:"Stage",branch:"Field",tier:"Level",diff:"Difficulty",tProduct:"Product",tMechanism:"Mechanism",tPrinciple:"Principle",quizT:"Civilization Quiz",quizI:"Questions come from the tree's prerequisites and the cards' how-to content. 10 questions.",start:"Start the quiz",score:"Score",best:"Best",correct:"Correct",wrong:"Not quite",next:"Next",again:"Try again",finish:"See results",qPre:"Which is a prerequisite for making “{x}”?",qStage:"Which era stage does “{x}” belong to?",qSign:"Which is a sign that “{x}” worked?",foot:"Civilization Roadmap — a STUDIO room. Procedures and dates are checked against primary and authoritative sources; anything unverifiable is left out. Hazardous steps carry safety notes.",rep:"Report / Request",close:"Close",back:"Back",depth:"Layer {d}"},
ko:{hTitle:"문명 로드맵",hSub:"석기 시대부터 우주선까지 — 문명을 다시 쌓는 지식의 테크 트리",hSig:"불에서 우주선까지, 전제를 따라가면 전부 이어져 있다.",hBasis:"배치의 근거: 트리의 위치는 전제 관계만으로 정해집니다 (세로 = 뿌리로부터의 단계 수, 가로 = 같은 단계 안에서의 분야 순).",tabTree:"테크 트리",tabWall:"카드 벽",tabStudy:"학습",searchPh:"기술 검색 (예: 불, 철, 트랜지스터)",noHit:"조건에 맞는 기술이 아직 없습니다. 검색어를 바꾸거나 시대 필터를 전체로 되돌려 보세요.",all:"전체 시대",progCards:"만들기 카드 {a} / {b}",progRead:"읽음 {a}",lgDone:"카드 있음",lgOpen:"해방됨",lgLock:"전제 대기",lgSoon:"준비 중",why:"왜 필요한가 — 무엇을 해방하는가",how:"만드는 법",needs:"전제 조건 (재료·도구·환경)",steps:"순서",signs:"성공 신호",fails:"흔한 실패와 해결",failL:"실패",fixL:"해결",safety:"안전",pre:"전제 체크",unlocks:"이것을 읽으면 해방되는 기술",birth:"탄생 — 언제·어디서 생겨났나",mech:"원리 — 어떻게 작동하는가",view:"과학사의 시점",gloss:"용어",readBtn:"다 읽음 (해방에 사용)",readDone:"읽음",coming:"이 기술의 만들기 카드는 나중에 추가됩니다. 트리상의 위치와 전제 관계는 확정되어 있습니다.",contentNote:"카드 본문은 현재 일본어와 영어로 제공됩니다.",stage:"시대",branch:"분야",tier:"계층",diff:"난이도",tProduct:"완성품",tMechanism:"기구",tPrinciple:"원리",quizT:"문명 퀴즈",quizI:"트리의 전제 관계와 카드 내용에서 출제합니다. 총 10문제.",start:"퀴즈 시작",score:"점수",best:"최고",correct:"정답",wrong:"아닙니다",next:"다음 문제",again:"다시",finish:"결과 보기",qPre:"“{x}”을(를) 만들기 위한 전제는?",qStage:"“{x}”은(는) 어느 시대의 기술?",qSign:"“{x}”이(가) 성공했다는 신호는?",foot:"문명 로드맵 — STUDIO의 방 중 하나. 만드는 법과 연대는 1차 자료와 권위 있는 출처로 확인했습니다.",rep:"보고·요청",close:"닫기",back:"뒤로",depth:"{d}단계"},
es:{hTitle:"Mapa de la civilización",hSub:"De la Edad de Piedra a las naves espaciales — un árbol tecnológico para reconstruir la civilización",hSig:"Del fuego a las naves espaciales, cada paso cuelga de los anteriores.",hBasis:"Base de la disposición: las posiciones del árbol se deciden solo por las relaciones de requisitos (vertical = profundidad desde las raíces, horizontal = orden de campos dentro de cada nivel).",tabTree:"Árbol tecnológico",tabWall:"Muro de cartas",tabStudy:"Estudiar",searchPh:"Buscar tecnologías (p. ej. fuego, hierro, transistor)",noHit:"Todavía no hay tecnologías que coincidan. Prueba con otra palabra o vuelve a poner el filtro de era en Todas las eras.",all:"Todas las eras",progCards:"Cartas {a} / {b}",progRead:"Leídas {a}",lgDone:"Con carta",lgOpen:"Desbloqueado",lgLock:"Esperando requisitos",lgSoon:"Próximamente",why:"Por qué importa — qué desbloquea",how:"Cómo hacerlo",needs:"Antes de empezar (materiales, herramientas, condiciones)",steps:"Pasos",signs:"Señales de éxito",fails:"Fallos comunes y soluciones",failL:"Fallo",fixL:"Solución",safety:"Seguridad",pre:"Requisitos previos",unlocks:"Al leer esto se desbloquea",birth:"Origen — cuándo y dónde nació",mech:"Mecanismo — cómo funciona",view:"Mirada desde la historia de la ciencia",gloss:"Términos",readBtn:"Marcar como leído",readDone:"Leído",coming:"La carta de esta tecnología llegará más adelante. Su lugar en el árbol y sus requisitos son definitivos.",contentNote:"El texto de las cartas está disponible por ahora en japonés e inglés.",stage:"Era",branch:"Campo",tier:"Nivel",diff:"Dificultad",tProduct:"Producto",tMechanism:"Mecanismo",tPrinciple:"Principio",quizT:"Quiz de civilización",quizI:"Preguntas sobre los requisitos del árbol y el contenido de las cartas. 10 preguntas.",start:"Empezar el quiz",score:"Puntuación",best:"Récord",correct:"Correcto",wrong:"No exactamente",next:"Siguiente",again:"Otra vez",finish:"Ver resultados",qPre:"¿Cuál es un requisito para crear «{x}»?",qStage:"¿A qué era pertenece «{x}»?",qSign:"¿Cuál es una señal de que «{x}» funcionó?",foot:"Mapa de la civilización — una sala de STUDIO. Los procedimientos y fechas se verifican con fuentes primarias y autorizadas.",rep:"Informe / Solicitud",close:"Cerrar",back:"Atrás",depth:"Nivel {d}"},
fr:{hTitle:"Carte de la civilisation",hSub:"De l'âge de pierre aux vaisseaux spatiaux — un arbre technologique pour reconstruire la civilisation",hSig:"Du feu aux vaisseaux spatiaux, chaque étape tient à celles qui la précèdent.",hBasis:"Base du placement : les positions de l'arbre se décident uniquement par les relations de prérequis (vertical = profondeur depuis les racines, horizontal = ordre des domaines dans chaque niveau).",tabTree:"Arbre technologique",tabWall:"Mur de cartes",tabStudy:"Étudier",searchPh:"Rechercher (ex. feu, fer, transistor)",noHit:"Aucune technologie ne correspond encore. Essayez un autre mot, ou remettez le filtre d’époque sur Toutes les époques.",all:"Toutes les ères",progCards:"Cartes {a} / {b}",progRead:"Lues {a}",lgDone:"Avec carte",lgOpen:"Débloqué",lgLock:"En attente des prérequis",lgSoon:"À venir",why:"Pourquoi c'est important — ce que cela débloque",how:"Comment le fabriquer",needs:"Avant de commencer (matériaux, outils, conditions)",steps:"Étapes",signs:"Signes de réussite",fails:"Échecs fréquents et solutions",failL:"Échec",fixL:"Solution",safety:"Sécurité",pre:"Prérequis",unlocks:"La lecture débloque",birth:"Naissance — quand et où c'est né",mech:"Mécanisme — comment ça marche",view:"Regard d'histoire des sciences",gloss:"Termes",readBtn:"Marquer comme lu",readDone:"Lu",coming:"La carte de cette technologie arrivera plus tard. Sa place dans l'arbre et ses prérequis sont définitifs.",contentNote:"Le texte des cartes est pour l'instant en japonais et en anglais.",stage:"Ère",branch:"Domaine",tier:"Niveau",diff:"Difficulté",tProduct:"Produit",tMechanism:"Mécanisme",tPrinciple:"Principe",quizT:"Quiz de civilisation",quizI:"Questions tirées des prérequis de l'arbre et du contenu des cartes. 10 questions.",start:"Commencer le quiz",score:"Score",best:"Record",correct:"Correct",wrong:"Pas tout à fait",next:"Suivant",again:"Recommencer",finish:"Voir les résultats",qPre:"Quel est un prérequis pour créer « {x} » ?",qStage:"À quelle ère appartient « {x} » ?",qSign:"Quel est un signe que « {x} » a réussi ?",foot:"Carte de la civilisation — une salle de STUDIO. Procédés et dates vérifiés auprès de sources primaires et faisant autorité.",rep:"Rapport / Demande",close:"Fermer",back:"Retour",depth:"Niveau {d}"},
zh:{hTitle:"文明路线图",hSub:"从石器时代到飞船——重建文明的知识科技树",hSig:"从火到飞船，追溯前提，一切相连。",hBasis:"布局依据：树上的位置完全由前提关系决定（纵向＝距根部的层数，横向＝同一层内的领域顺序）。",tabTree:"科技树",tabWall:"卡片墙",tabStudy:"学习",searchPh:"搜索技术（例：火、铁、晶体管）",noHit:"还没有符合条件的技术。请换个搜索词，或把时代筛选恢复为全部时代。",all:"全部时代",progCards:"制作卡 {a} / {b}",progRead:"已读 {a}",lgDone:"有卡片",lgOpen:"已解锁",lgLock:"等待前置",lgSoon:"即将推出",why:"为何重要——它解锁什么",how:"制作方法",needs:"开始之前（材料、工具、环境）",steps:"步骤",signs:"成功的迹象",fails:"常见失败与解决",failL:"失败",fixL:"解决",safety:"安全",pre:"前置检查",unlocks:"读完可解锁",birth:"诞生——何时何地产生",mech:"原理——它如何运作",view:"科学史的视角",gloss:"术语",readBtn:"标记为已读",readDone:"已读",coming:"这项技术的制作卡将在之后添加。它在树上的位置与前置关系已经确定。",contentNote:"卡片正文目前提供日语和英语版本。",stage:"时代",branch:"领域",tier:"层级",diff:"难度",tProduct:"成品",tMechanism:"机构",tPrinciple:"原理",quizT:"文明测验",quizI:"题目来自科技树的前置关系和卡片内容，共10题。",start:"开始测验",score:"分数",best:"最佳",correct:"正确",wrong:"不对",next:"下一题",again:"再来一次",finish:"查看结果",qPre:"制作“{x}”的前置技术是哪一项？",qStage:"“{x}”属于哪个时代？",qSign:"哪个是“{x}”成功的迹象？",foot:"文明路线图——STUDIO 的一个房间。制作方法和年代均以一手资料和权威来源核实。",rep:"报告·请求",close:"关闭",back:"返回",depth:"第{d}层"},
zht:{hTitle:"文明路線圖",hSub:"從石器時代到飛船——重建文明的知識科技樹",hSig:"從火到飛船，追溯前提，一切相連。",hBasis:"布局依據：樹上的位置完全由前提關係決定（縱向＝距根部的層數，橫向＝同一層內的領域順序）。",tabTree:"科技樹",tabWall:"卡片牆",tabStudy:"學習",searchPh:"搜尋技術（例：火、鐵、電晶體）",noHit:"還沒有符合條件的技術。請換個搜尋詞，或把時代篩選恢復為全部時代。",all:"全部時代",progCards:"製作卡 {a} / {b}",progRead:"已讀 {a}",lgDone:"有卡片",lgOpen:"已解鎖",lgLock:"等待前置",lgSoon:"即將推出",why:"為何重要——它解鎖什麼",how:"製作方法",needs:"開始之前（材料、工具、環境）",steps:"步驟",signs:"成功的跡象",fails:"常見失敗與解決",failL:"失敗",fixL:"解決",safety:"安全",pre:"前置檢查",unlocks:"讀完可解鎖",birth:"誕生——何時何地產生",mech:"原理——它如何運作",view:"科學史的視角",gloss:"術語",readBtn:"標記為已讀",readDone:"已讀",coming:"這項技術的製作卡將在之後加入。它在樹上的位置與前置關係已經確定。",contentNote:"卡片正文目前提供日語和英語版本。",stage:"時代",branch:"領域",tier:"層級",diff:"難度",tProduct:"成品",tMechanism:"機構",tPrinciple:"原理",quizT:"文明測驗",quizI:"題目來自科技樹的前置關係和卡片內容，共10題。",start:"開始測驗",score:"分數",best:"最佳",correct:"正確",wrong:"不對",next:"下一題",again:"再來一次",finish:"查看結果",qPre:"製作「{x}」的前置技術是哪一項？",qStage:"「{x}」屬於哪個時代？",qSign:"哪個是「{x}」成功的跡象？",foot:"文明路線圖——STUDIO 的一個房間。製作方法和年代均以一手資料和權威來源核實。",rep:"報告·請求",close:"關閉",back:"返回",depth:"第{d}層"},
pt:{hTitle:"Mapa da Civilização",hSub:"Da Idade da Pedra às naves espaciais — uma árvore tecnológica para reconstruir a civilização",hSig:"Do fogo às naves espaciais, cada passo depende dos anteriores.",hBasis:"Base da disposição: as posições da árvore decidem-se apenas pelas relações de pré-requisitos (vertical = profundidade desde as raízes, horizontal = ordem dos campos em cada nível).",tabTree:"Árvore tecnológica",tabWall:"Mural de cartas",tabStudy:"Estudar",searchPh:"Buscar tecnologias (ex. fogo, ferro, transistor)",noHit:"Ainda não há tecnologias que correspondam. Tente outra palavra ou volte o filtro de era para Todas as eras.",all:"Todas as eras",progCards:"Cartas {a} / {b}",progRead:"Lidas {a}",lgDone:"Com carta",lgOpen:"Desbloqueado",lgLock:"Aguardando pré-requisitos",lgSoon:"Em breve",why:"Por que importa — o que desbloqueia",how:"Como fazer",needs:"Antes de começar (materiais, ferramentas, condições)",steps:"Passos",signs:"Sinais de sucesso",fails:"Falhas comuns e soluções",failL:"Falha",fixL:"Solução",safety:"Segurança",pre:"Pré-requisitos",unlocks:"Ler isto desbloqueia",birth:"Origem — quando e onde nasceu",mech:"Mecanismo — como funciona",view:"Olhar da história da ciência",gloss:"Termos",readBtn:"Marcar como lido",readDone:"Lido",coming:"A carta desta tecnologia virá depois. Seu lugar na árvore e seus pré-requisitos são definitivos.",contentNote:"O texto das cartas está por enquanto em japonês e inglês.",stage:"Era",branch:"Campo",tier:"Nível",diff:"Dificuldade",tProduct:"Produto",tMechanism:"Mecanismo",tPrinciple:"Princípio",quizT:"Quiz da civilização",quizI:"Perguntas dos pré-requisitos da árvore e do conteúdo das cartas. 10 perguntas.",start:"Começar o quiz",score:"Pontuação",best:"Recorde",correct:"Correto",wrong:"Não exatamente",next:"Próxima",again:"De novo",finish:"Ver resultados",qPre:"Qual é um pré-requisito para criar “{x}”?",qStage:"A que era pertence “{x}”?",qSign:"Qual é um sinal de que “{x}” funcionou?",foot:"Mapa da Civilização — uma sala do STUDIO. Procedimentos e datas verificados em fontes primárias e autorizadas.",rep:"Relato / Pedido",close:"Fechar",back:"Voltar",depth:"Camada {d}"},
de:{hTitle:"Zivilisations-Roadmap",hSub:"Von der Steinzeit zum Raumschiff — ein Technologiebaum zum Wiederaufbau der Zivilisation",hSig:"Vom Feuer zum Raumschiff hängt jeder Schritt an den vorherigen.",hBasis:"Platzierungsgrundlage: Die Positionen im Baum entscheiden sich rein aus den Voraussetzungs-Beziehungen (vertikal = Tiefe von den Wurzeln, horizontal = Reihenfolge der Bereiche in jeder Ebene).",tabTree:"Technologiebaum",tabWall:"Kartenwand",tabStudy:"Lernen",searchPh:"Technologien suchen (z. B. Feuer, Eisen, Transistor)",noHit:"Noch keine Technologien gefunden. Anderes Suchwort versuchen oder den Epochenfilter auf Alle Epochen zurücksetzen.",all:"Alle Epochen",progCards:"Anleitungen {a} / {b}",progRead:"Gelesen {a}",lgDone:"Mit Anleitung",lgOpen:"Freigeschaltet",lgLock:"Wartet auf Voraussetzungen",lgSoon:"Kommt später",why:"Warum es zählt — was es freischaltet",how:"So wird es gemacht",needs:"Vor dem Start (Material, Werkzeug, Bedingungen)",steps:"Schritte",signs:"Erfolgszeichen",fails:"Häufige Fehler & Lösungen",failL:"Fehler",fixL:"Lösung",safety:"Sicherheit",pre:"Voraussetzungen",unlocks:"Wer dies liest, schaltet frei",birth:"Entstehung — wann und wo es entstand",mech:"Mechanismus — wie es funktioniert",view:"Blick der Wissenschaftsgeschichte",gloss:"Begriffe",readBtn:"Als gelesen markieren",readDone:"Gelesen",coming:"Die Anleitung zu dieser Technologie folgt später. Platz im Baum und Voraussetzungen stehen fest.",contentNote:"Die Anleitungen liegen derzeit auf Japanisch und Englisch vor.",stage:"Epoche",branch:"Bereich",tier:"Ebene",diff:"Schwierigkeit",tProduct:"Produkt",tMechanism:"Mechanismus",tPrinciple:"Prinzip",quizT:"Zivilisations-Quiz",quizI:"Fragen aus den Voraussetzungen des Baums und den Anleitungen. 10 Fragen.",start:"Quiz starten",score:"Punkte",best:"Rekord",correct:"Richtig",wrong:"Nicht ganz",next:"Weiter",again:"Noch einmal",finish:"Ergebnis ansehen",qPre:"Was ist eine Voraussetzung, um „{x}“ herzustellen?",qStage:"Zu welcher Epoche gehört „{x}“?",qSign:"Was ist ein Zeichen, dass „{x}“ gelungen ist?",foot:"Zivilisations-Roadmap — ein Raum des STUDIO. Verfahren und Daten sind mit Primär- und Fachquellen geprüft.",rep:"Bericht / Wunsch",close:"Schließen",back:"Zurück",depth:"Ebene {d}"},
it:{hTitle:"Mappa della civiltà",hSub:"Dall'età della pietra alle astronavi — un albero tecnologico per ricostruire la civiltà",hSig:"Dal fuoco alle astronavi, ogni passo dipende da quelli precedenti.",hBasis:"Base del posizionamento: le posizioni dell'albero si decidono solo dalle relazioni di prerequisito (verticale = profondità dalle radici, orizzontale = ordine dei campi in ogni livello).",tabTree:"Albero tecnologico",tabWall:"Muro di carte",tabStudy:"Studia",searchPh:"Cerca tecnologie (es. fuoco, ferro, transistor)",noHit:"Nessuna tecnologia corrisponde ancora. Prova un’altra parola o reimposta il filtro epoca su Tutte le epoche.",all:"Tutte le ere",progCards:"Schede {a} / {b}",progRead:"Lette {a}",lgDone:"Con scheda",lgOpen:"Sbloccato",lgLock:"In attesa dei prerequisiti",lgSoon:"In arrivo",why:"Perché conta — cosa sblocca",how:"Come si fa",needs:"Prima di iniziare (materiali, strumenti, condizioni)",steps:"Passaggi",signs:"Segni di riuscita",fails:"Errori comuni e rimedi",failL:"Errore",fixL:"Rimedio",safety:"Sicurezza",pre:"Prerequisiti",unlocks:"Leggendo si sblocca",birth:"Origine — quando e dove è nato",mech:"Meccanismo — come funziona",view:"Sguardo di storia della scienza",gloss:"Termini",readBtn:"Segna come letto",readDone:"Letto",coming:"La scheda di questa tecnologia arriverà in seguito. Posto nell'albero e prerequisiti sono definitivi.",contentNote:"Il testo delle schede è per ora in giapponese e inglese.",stage:"Era",branch:"Campo",tier:"Livello",diff:"Difficoltà",tProduct:"Prodotto",tMechanism:"Meccanismo",tPrinciple:"Principio",quizT:"Quiz di civiltà",quizI:"Domande dai prerequisiti dell'albero e dai contenuti delle schede. 10 domande.",start:"Inizia il quiz",score:"Punteggio",best:"Record",correct:"Corretto",wrong:"Non proprio",next:"Avanti",again:"Riprova",finish:"Vedi risultati",qPre:"Qual è un prerequisito per creare «{x}»?",qStage:"A quale era appartiene «{x}»?",qSign:"Qual è un segno che «{x}» è riuscito?",foot:"Mappa della civiltà — una stanza di STUDIO. Procedure e date verificate con fonti primarie e autorevoli.",rep:"Segnala / Richiedi",close:"Chiudi",back:"Indietro",depth:"Livello {d}"}
};
var LANGS = ["ja","en","ko","es","fr","zh","zht","pt","de","it"];
var lang = localStorage.getItem("studio-lang") || "ja";
if (LANGS.indexOf(lang) < 0) lang = "ja";
var T = UI[lang] || UI.en;
var NODES = window.CIV_NODES, STAGES = window.CIV_STAGES, BRANCHES = window.CIV_BRANCHES, C = window.CIV_CONTENT || {};
var byId = {}; NODES.forEach(function(n){ byId[n.id]=n; });
function sName(s){ var m=(window.CIV_STAGE_I18N||{})[lang]; return (m && m[s[0]]) || (lang==="ja"? s[1] : s[2]); }
function bName(b){ var m=(window.CIV_BRANCH_I18N||{})[lang]; return (m && m[b[0]]) || (lang==="ja"? b[1] : b[2]); }
var stageName = {}; STAGES.forEach(function(s){ stageName[s[0]] = sName(s); });
var branchName = {}; BRANCHES.forEach(function(b){ branchName[b[0]] = bName(b); });
var branchIdx = {}; BRANCHES.forEach(function(b,i){ branchIdx[b[0]]=i; });
var stageIdx = {}; STAGES.forEach(function(s,i){ stageIdx[s[0]]=i; });
var stageColor = {}; STAGES.forEach(function(s){ if (s[3]) stageColor[s[0]] = s[3]; });
function sdot(id){ return stageColor[id] ? '<span class="sdot" style="background:' + stageColor[id] + '"></span>' : ""; }
function nm(n){ var m=(window.CIV_I18N||{})[lang]; if (m && m[n.id]) return m[n.id][0]; return lang==="ja"? n.ja : n.en; }
function tg(n){ var m=(window.CIV_I18N||{})[lang]; if (m && m[n.id]) return m[n.id][1]; return lang==="ja"? n.tagJa : n.tagEn; }
function L(o){ return o ? (lang==="ja"? o.j : o.e) : ""; }
function has(id){ return !!C[id]; }
var readSet = new Set(JSON.parse(localStorage.getItem("civRead")||"[]"));
function saveRead(){ localStorage.setItem("civRead", JSON.stringify(Array.from(readSet))); }
function isUnlocked(n){ return n.pre.every(function(p){ return readSet.has(p); }); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function fmt(t, a, b){ return t.replace("{a}", a).replace("{b}", b); }

// header / chrome text
document.getElementById("langSel").value = lang;
document.getElementById("langSel").addEventListener("change", function(e){ lang = e.target.value; localStorage.setItem("studio-lang", lang); if (wallSort) wallSort.refresh(); location.reload(); });
document.documentElement.lang = lang === "zht" ? "zh-Hant" : lang;
if (T.hTitle) {
  document.getElementById("hTitle").textContent = T.hTitle;
  document.getElementById("hSub").textContent = T.hSub;
  document.getElementById("hSig").textContent = T.hSig;
  document.getElementById("hBasis").textContent = T.hBasis;
}
document.getElementById("tabTree").textContent = T.tabTree;
document.getElementById("tabWall").textContent = T.tabWall;
document.getElementById("tabStudy").textContent = T.tabStudy;
document.getElementById("q").placeholder = T.searchPh;
document.getElementById("lgDone").textContent = T.lgDone;
document.getElementById("lgOpen").textContent = T.lgOpen;
document.getElementById("lgLock").textContent = T.lgLock;
document.getElementById("lgSoon").textContent = T.lgSoon;
document.getElementById("footNote").textContent = T.foot;
document.getElementById("repLink").textContent = T.rep;
function renderProgress(){
  var done = NODES.filter(function(n){ return has(n.id); }).length;
  document.getElementById("progCards").textContent = fmt(T.progCards, done, NODES.length);
  document.getElementById("progRead").textContent = fmt(T.progRead, readSet.size, "");
  document.getElementById("progFill").style.width = (done / NODES.length * 100) + "%";
}

// filters
var curStage = "all", curQ = "";
var wallSort = null;
var chipsBox = document.getElementById("stageChips");
function renderChips(){
  chipsBox.innerHTML = "";
  var mk = function(val, label){
    var b = document.createElement("button");
    var cnt = val === "all" ? NODES.length : NODES.filter(function(n){ return n.stage === val; }).length;
    b.innerHTML = (val !== "all" ? sdot(val) : "") + esc(label) + " (" + cnt + ")"; if (curStage === val) b.className = "on";
    b.addEventListener("click", function(){ curStage = val; renderChips(); renderWall(); renderTree(); });
    chipsBox.appendChild(b);
  };
  mk("all", T.all);
  STAGES.forEach(function(s){ mk(s[0], sName(s)); });
  renderStageSummary();
}
document.getElementById("q").addEventListener("input", function(e){ curQ = e.target.value.trim().toLowerCase(); renderWall(); renderTree(); });
// filter fold (2026-12-29): stage chips start folded behind a one-line summary row.
var stageOpen = false;
var stageToggleEl = document.getElementById("stageToggle");
function renderStageSummary(){
  var cnt = curStage === "all" ? NODES.length : NODES.filter(function(n){ return n.stage === curStage; }).length;
  var label = curStage === "all" ? T.all : stageName[curStage];
  document.getElementById("stageSummary").innerHTML = esc(T.stage) + ": " + (curStage !== "all" ? sdot(curStage) : "") + esc(label) + " (" + cnt + ")";
}
stageToggleEl.addEventListener("click", function(){
  stageOpen = !stageOpen;
  chipsBox.style.display = stageOpen ? "flex" : "none";
  stageToggleEl.setAttribute("aria-expanded", stageOpen ? "true" : "false");
});
function matchQ(n){
  if (!curQ) return true;
  var extra = ""; var IM = window.CIV_I18N || {}; for (var k in IM) { var e = IM[k][n.id]; if (e) extra += " " + e[0] + " " + e[1]; }
  return (n.ja + " " + n.en + " " + n.tagJa + " " + n.tagEn + extra).toLowerCase().indexOf(curQ) >= 0;
}
function matchStage(n){ return curStage === "all" || n.stage === curStage; }

// ---------- WALL ----------
function tileHTML(n){
  var st = has(n.id) ? (readSet.has(n.id) ? "read" : (isUnlocked(n) ? "open" : "lock")) : "soon";
  var art = has(n.id)
    ? '<img loading="lazy" src="https://christopher-studio-assets.pages.dev/civ/img/' + n.id + '.jpg" alt="' + esc(nm(n)) + '" onerror="this.outerHTML=\'<div class=&quot;plate&quot;>' + esc(nm(n).charAt(0)) + '</div>\'">'
    : '<div class="plate">' + esc(nm(n).charAt(0)) + '</div>';
  var badge = '<span class="badge">' + sdot(n.stage) + esc(stageName[n.stage]) + '</span>';
  var lock = st === "lock" ? '<span class="lock">' + esc(T.lgLock) + '</span>' : (st === "soon" ? '<span class="lock">' + esc(T.lgSoon) + '</span>' : '');
  var rd = readSet.has(n.id) ? '<span class="read">' + esc(T.readDone) + '</span>' : '';
  return '<button class="tile' + (st==="soon" ? " soon" : "") + '" data-open="' + n.id + '">' +
    '<span class="art">' + art + badge + lock + rd + '</span>' +
    '<span class="tt"><span class="name">' + esc(nm(n)) + '</span><span class="tag">' + esc(tg(n)) + '</span></span></button>';
}
function renderWall(){
  var box = document.getElementById("viewWall");
  var html = "";
  STAGES.forEach(function(s){
    var list = NODES.filter(function(n){ return n.stage === s[0] && matchStage(n) && matchQ(n); });
    if (!list.length) return;
    var done = list.filter(function(n){ return has(n.id); }).length;
    html += '<div class="stageHead"><h2>' + sdot(s[0]) + esc(sName(s)) + '</h2><span class="cnt">' + done + ' / ' + list.length + '</span></div><div class="wall">' +
      (wallSort ? wallSort.sort(list) : list).map(tileHTML).join("") + '</div>';
  });
  box.innerHTML = html || '<p style="color:var(--mut)">' + esc(T.noHit || '—') + '</p>';
  box.querySelectorAll("[data-open]").forEach(function(el){ el.addEventListener("click", function(){ openDetail(el.getAttribute("data-open"), false); }); });
}

// ---------- TREE ----------
function renderTree(){
  var wrap = document.getElementById("treeWrap");
  var NW = 172, NH = 58, ROW = 96, PADX = 24, PADY = 30;
  var rows = {};
  NODES.forEach(function(n){ (rows[n.depth] = rows[n.depth] || []).push(n); });
  var depths = Object.keys(rows).map(Number).sort(function(a,b){ return a-b; });
  var pos = {}, maxCols = 0;
  depths.forEach(function(d){
    var list = rows[d].slice().sort(function(a,b){ return (branchIdx[a.branch]-branchIdx[b.branch]) || (stageIdx[a.stage]-stageIdx[b.stage]) || a.id.localeCompare(b.id); });
    maxCols = Math.max(maxCols, list.length);
    list.forEach(function(n, i){ pos[n.id] = { x: PADX + i * NW + NW/2, y: PADY + d * ROW + NH/2, n: n }; });
  });
  var W = PADX*2 + maxCols * NW, H = PADY*2 + (depths.length) * ROW;
  var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">';
  depths.forEach(function(d){
    var y = PADY + d * ROW;
    s += '<rect x="0" y="' + y + '" width="' + W + '" height="' + (NH+16) + '" fill="' + (d%2? "rgba(255,255,255,0.025)" : "rgba(255,255,255,0)") + '"/>' +
         '<text x="6" y="' + (y + NH/2 + 4) + '" fill="#7d84a0" font-size="11">' + esc(T.depth.replace("{d}", d)) + '</text>';
  });
  NODES.forEach(function(n){
    n.pre.forEach(function(p){
      var a = pos[p], b = pos[n.id]; if (!a || !b) return;
      var my = (a.y + b.y)/2;
      s += '<path d="M ' + a.x + ' ' + (a.y + NH/2) + ' C ' + a.x + ' ' + my + ', ' + b.x + ' ' + my + ', ' + b.x + ' ' + (b.y - NH/2) + '" stroke="rgba(201,162,39,.38)" stroke-width="1.6" fill="none"/>';
    });
  });
  NODES.forEach(function(n){
    var p = pos[n.id];
    var st = has(n.id) ? (readSet.has(n.id) ? "done" : (isUnlocked(n) ? "open" : "lock")) : "soon";
    var fill = st==="done" ? "#b98a1d" : st==="open" ? "#f4ecd9" : st==="lock" ? "#4a4f63" : "#262a3f";
    var stroke = st==="soon" ? "#5a6080" : "#c9a227";
    var tc = (st==="done" || st==="lock") ? "#f4ecd9" : st==="soon" ? "#9aa0bd" : "#1c1710";
    var dim = (!matchQ(n) || !matchStage(n)) ? ' opacity="0.18"' : '';
    var title = nm(n); if (title.length > 11) title = title.slice(0, 11) + "…";
    var sub = branchName[n.branch]; if (sub.length > 12) sub = sub.slice(0, 12) + "…";
    s += '<g class="tnode" data-open="' + n.id + '"' + dim + '><rect x="' + (p.x - NW/2 + 6) + '" y="' + (p.y - NH/2) + '" width="' + (NW - 12) + '" height="' + NH + '" rx="10" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4" ' + (st==="soon" ? 'stroke-dasharray="5 4"' : '') + '/>' +
      '<text x="' + p.x + '" y="' + (p.y - 2) + '" text-anchor="middle" font-size="12.5" fill="' + tc + '">' + esc(title) + '</text>' +
      '<text x="' + p.x + '" y="' + (p.y + 16) + '" text-anchor="middle" font-size="10" fill="' + tc + '" opacity="0.75">' + esc(sub) + '</text>' +
      '<title>' + esc(nm(n)) + '</title></g>';
  });
  s += "</svg>";
  wrap.innerHTML = s;
  wrap.querySelectorAll("[data-open]").forEach(function(el){ el.addEventListener("click", function(){ openDetail(el.getAttribute("data-open"), false); }); });
}

// ---------- DETAIL ----------
var stack = [];
function tierName(t){ return t==="product" ? T.tProduct : t==="mechanism" ? T.tMechanism : T.tPrinciple; }
function detailHTML(n){
  var c = C[n.id];
  var hero = c ? '<span class="afit civ-hero"><img class="heroimg" src="https://christopher-studio-assets.pages.dev/civ/img/' + n.id + '.jpg" alt="' + esc(nm(n)) + '" onerror="this.outerHTML=\'<div class=&quot;plateHero&quot;>' + esc(nm(n).charAt(0)) + '</div>\'"></span>'
               : '<div class="plateHero">' + esc(nm(n).charAt(0)) + '</div>';
  var meta = '<span>' + esc(T.stage) + ': ' + esc(stageName[n.stage]) + '</span><span>' + esc(T.branch) + ': ' + esc(branchName[n.branch]) + '</span><span>' + esc(T.tier) + ': ' + esc(tierName(n.tier)) + '</span><span>' + esc(T.diff) + ' ' + "★".repeat(n.diff) + '</span>';
  var h = '<div class="topbar"><button data-act="back"' + (stack.length ? '' : ' style="visibility:hidden" aria-hidden="true" tabindex="-1"') + '>' + esc(stack.length ? T.back : T.close) + '</button><span class="ttl">CIVILIZATION ROADMAP</span><button data-act="close">' + esc(T.close) + '</button></div>' +
    hero + '<div class="body"><h2>' + esc(nm(n)) + '</h2><div class="tagline">' + esc(tg(n)) + '</div><div class="meta">' + meta + '</div>';
  if (T.contentNote) h += '<div class="note">' + esc(T.contentNote) + '</div>';
  if (!c) {
    h += '<div class="sec"><p>' + esc(T.coming) + '</p></div>';
  } else {
    h += '<div class="sec"><h3>' + esc(T.why) + '</h3><p>' + esc(L(c.why)) + '</p></div>';
    if (c.birth) h += '<div class="sec"><h3>' + esc(T.birth) + '</h3><p>' + esc(L(c.birth)) + '</p></div>';
    if (c.mech) h += '<div class="sec"><h3>' + esc(T.mech) + '</h3><p>' + esc(L(c.mech)) + '</p></div>';
    h += '<div class="sec"><h3>' + esc(T.how) + '</h3><h4>' + esc(T.needs) + '</h4><p>' + esc(L(c.needs)) + '</p><h4>' + esc(T.steps) + '</h4><ol>' +
      c.steps.map(function(st){ return '<li>' + esc(L(st)) + '</li>'; }).join("") + '</ol>' +
      '<h4>' + esc(T.signs) + '</h4><ul>' + c.signs.map(function(sg){ return '<li>' + esc(L(sg)) + '</li>'; }).join("") + '</ul>' +
      '<h4>' + esc(T.fails) + '</h4>' + c.fails.map(function(f){ return '<div class="failbox"><div class="f">' + esc(T.failL) + ': ' + esc(L(f.f)) + '</div><div>' + esc(T.fixL) + ': ' + esc(L(f.x)) + '</div></div>'; }).join("") +
      (c.safety ? '<div class="safebox"><b>' + esc(T.safety) + '</b><br>' + esc(L(c.safety)) + '</div>' : '') + '</div>';
    h += '<div class="sec"><h3>' + esc(T.view) + '</h3><div class="viewbox"><p>' + esc(L(c.view)) + '</p></div></div>';
    if (c.gloss && c.gloss.length) {
      h += '<div class="sec"><h3>' + esc(T.gloss) + '</h3><p class="gloss">' + c.gloss.map(function(g){ return '<b>' + esc(g[0]) + '</b>: ' + esc(lang==="ja"? g[1] : g[2]); }).join('　／　') + '</p></div>';
    }
  }
  // prerequisites + unlocks
  var pre = n.pre.map(function(p){ return byId[p]; }).filter(Boolean);
  var unl = NODES.filter(function(x){ return x.pre.indexOf(n.id) >= 0; });
  if (pre.length) h += '<div class="sec"><h3>' + esc(T.pre) + '</h3><div class="linkchips">' + pre.map(function(p){ return '<button data-open="' + p.id + '">' + (readSet.has(p.id) ? "✓ " : "") + esc(nm(p)) + '</button>'; }).join("") + '</div></div>';
  if (unl.length) h += '<div class="sec"><h3>' + esc(T.unlocks) + '</h3><div class="linkchips">' + unl.map(function(p){ return '<button data-open="' + p.id + '">' + esc(nm(p)) + '</button>'; }).join("") + '</div></div>';
  if (c) h += '<button class="bigbtn" id="readBtn" data-act="read">' + esc(readSet.has(n.id) ? T.readDone + " ✓" : T.readBtn) + '</button>';
  h += '</div>';
  return h;
}
function openDetail(id, push){
  var n = byId[id]; if (!n) return;
  if (push === false && stack.length && stack[stack.length-1] !== id) { /* opened from a list */ }
  var ov = document.getElementById("detailOverlay");
  document.getElementById("sheet").innerHTML = detailHTML(n);
  ov.classList.add("open"); ov.scrollTop = 0;
  ov.querySelectorAll("[data-open]").forEach(function(el){ el.addEventListener("click", function(){ stack.push(id); openDetail(el.getAttribute("data-open"), true); }); });
  var back = ov.querySelector('[data-act="back"]');
  back.addEventListener("click", function(){
    if (stack.length) { openDetail(stack.pop(), true); }
    else closeDetail();
  });
  ov.querySelector('[data-act="close"]').addEventListener("click", closeDetail);
  var rb = document.getElementById("readBtn");
  if (rb) rb.addEventListener("click", function(){
    if (readSet.has(id)) readSet.delete(id); else readSet.add(id);
    saveRead(); renderProgress(); renderWall(); renderTree();
    document.getElementById("sheet").innerHTML = detailHTML(n); openDetailRefresh(n);
  });
}
function openDetailRefresh(n){
  var ov = document.getElementById("detailOverlay");
  ov.querySelectorAll("[data-open]").forEach(function(el){ el.addEventListener("click", function(){ stack.push(n.id); openDetail(el.getAttribute("data-open"), true); }); });
  ov.querySelector('[data-act="back"]').addEventListener("click", function(){ if (stack.length) openDetail(stack.pop(), true); else closeDetail(); });
  ov.querySelector('[data-act="close"]').addEventListener("click", closeDetail);
  var rb = document.getElementById("readBtn");
  if (rb) rb.addEventListener("click", function(){ if (readSet.has(n.id)) readSet.delete(n.id); else readSet.add(n.id); saveRead(); renderProgress(); renderWall(); renderTree(); document.getElementById("sheet").innerHTML = detailHTML(n); openDetailRefresh(n); });
}
function closeDetail(){ document.getElementById("detailOverlay").classList.remove("open"); stack = []; }
document.getElementById("detailOverlay").addEventListener("click", function(e){ if (e.target === this) closeDetail(); });

// ---------- TABS ----------
var views = { tree: "viewTree", wall: "viewWall", study: "viewStudy" };
function setTab(k){
  ["tree","wall","study"].forEach(function(x){ document.getElementById(views[x]).style.display = x===k ? "" : "none"; });
  document.getElementById("tabTree").className = k==="tree" ? "on" : "";
  document.getElementById("tabWall").className = k==="wall" ? "on" : "";
  document.getElementById("tabStudy").className = k==="study" ? "on" : "";
  document.getElementById("filters").style.display = k==="study" ? "none" : "";
  if (k === "study") renderStudy();
}
document.getElementById("tabTree").addEventListener("click", function(){ setTab("tree"); });
document.getElementById("tabWall").addEventListener("click", function(){ setTab("wall"); });
document.getElementById("tabStudy").addEventListener("click", function(){ setTab("study"); });

// ---------- QUIZ ----------
function shuffle(a){ for (var i=a.length-1;i>0;i--){ var j = Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function buildQuiz(){
  var qs = [];
  var contentNodes = NODES.filter(function(n){ return has(n.id); });
  contentNodes.forEach(function(n){
    if (n.pre.length) {
      var ans = byId[n.pre[Math.floor(Math.random()*n.pre.length)]];
      var pool = NODES.filter(function(x){ return x.stage === n.stage && x.id !== n.id && n.pre.indexOf(x.id) < 0; });
      if (pool.length >= 3 && ans) qs.push({ q: T.qPre.replace("{x}", nm(n)), a: nm(ans), o: shuffle(pool).slice(0,3).map(nm).concat([nm(ans)]) });
    }
    var sp = shuffle(STAGES.filter(function(s){ return s[0] !== n.stage; })).slice(0,3).map(function(s){ return sName(s); });
    qs.push({ q: T.qStage.replace("{x}", nm(n)), a: stageName[n.stage], o: sp.concat([stageName[n.stage]]) });
    if (C[n.id].signs && C[n.id].signs.length) {
      var others = shuffle(contentNodes.filter(function(x){ return x.id !== n.id && C[x.id].signs.length; })).slice(0,3);
      if (others.length === 3) qs.push({ q: T.qSign.replace("{x}", nm(n)), a: L(C[n.id].signs[0]), o: others.map(function(x){ return L(C[x.id].signs[0]); }).concat([L(C[n.id].signs[0])]) });
    }
  });
  return shuffle(qs).slice(0, 10).map(function(q){ q.o = shuffle(q.o); return q; });
}
var quiz = null;
function renderStudy(){
  var box = document.getElementById("studyBox");
  var best = localStorage.getItem("civQuizBest");
  if (!quiz) {
    box.innerHTML = '<h2>' + esc(T.quizT) + '</h2><p>' + esc(T.quizI) + '</p>' +
      (best !== null ? '<p>' + esc(T.best) + ': ' + esc(best) + ' / 10</p>' : '') +
      '<button class="bigbtn" id="qStart">' + esc(T.start) + '</button>';
    document.getElementById("qStart").addEventListener("click", function(){ quiz = { list: buildQuiz(), i: 0, score: 0, answered: false }; renderStudy(); });
    return;
  }
  if (quiz.i >= quiz.list.length) {
    var b = parseInt(localStorage.getItem("civQuizBest") || "-1", 10);
    if (quiz.score > b) localStorage.setItem("civQuizBest", String(quiz.score));
    box.innerHTML = '<h2>' + esc(T.quizT) + '</h2><p>' + esc(T.score) + ': ' + quiz.score + ' / ' + quiz.list.length + '</p>' +
      '<button class="bigbtn" id="qAgain">' + esc(T.again) + '</button>';
    document.getElementById("qAgain").addEventListener("click", function(){ quiz = null; renderStudy(); });
    quiz = null; return;
  }
  var q = quiz.list[quiz.i];
  box.innerHTML = '<h2>' + esc(T.quizT) + ' — ' + (quiz.i + 1) + ' / ' + quiz.list.length + '</h2><p style="font-size:17px">' + esc(q.q) + '</p>' +
    q.o.map(function(o, i){ return '<button class="qopt" data-i="' + i + '">' + esc(o) + '</button>'; }).join("") +
    '<p id="qMsg" style="min-height:1.6em"></p>' +
    (quiz.answered ? '<button class="bigbtn" id="qNext">' + esc(quiz.i === quiz.list.length - 1 ? T.finish : T.next) + '</button>' : '');
  box.querySelectorAll(".qopt").forEach(function(el){
    el.addEventListener("click", function(){
      if (quiz.answered) return;
      quiz.answered = true;
      var chosen = q.o[parseInt(el.getAttribute("data-i"), 10)];
      var right = chosen === q.a;
      if (right) quiz.score++;
      box.querySelectorAll(".qopt").forEach(function(x){ if (x.textContent === q.a) x.classList.add("right"); });
      if (!right) el.classList.add("wrong");
      document.getElementById("qMsg").textContent = right ? T.correct : T.wrong;
      var nb = document.createElement("button"); nb.className = "bigbtn"; nb.id = "qNext"; nb.textContent = quiz.i === quiz.list.length - 1 ? T.finish : T.next;
      nb.addEventListener("click", function(){ quiz.i++; quiz.answered = false; renderStudy(); });
      box.appendChild(nb);
    });
  });
  var nx = document.getElementById("qNext");
  if (nx) nx.addEventListener("click", function(){ quiz.i++; quiz.answered = false; renderStudy(); });
}

/* Poster wall user sort — shared PosterSort component (2026-12-25).
   Display-side only: the wall's default order (stage sections, data
   order inside each stage) stays the stored rule; PosterSort.sort()
   re-orders a copy inside each stage section when the user picks
   another option, and returns the list unchanged for "default". */
function ensureWallSort() {
  if (wallSort || !window.PosterSort) return wallSort;
  var filters = document.getElementById("filters");
  if (!filters) return null;
  var bar = document.createElement("div");
  bar.className = "psort-bar";
  wallSort = PosterSort.mount({
    room: "civ",
    lang: function(){ return lang; },
    options: [
      { id: "default" },
      { id: "name", key: function(r){ return nm(r); }, type: "str" },
      { id: "depth", label: { ja: "深さ順（階層）", en: "Depth (layer)", ko: "깊이순 (단계)", es: "Profundidad (nivel)", fr: "Profondeur (niveau)", zh: "深度（层级）", zht: "深度（層級）", pt: "Profundidade (nível)", de: "Tiefe (Ebene)", it: "Profondità (livello)" }, key: function(r){ return r.depth; }, type: "num", dir: 1 },
      { id: "diff", label: { ja: "難易度順", en: "Difficulty", ko: "난이도순", es: "Dificultad", fr: "Difficulté", zh: "难度", zht: "難度", pt: "Dificuldade", de: "Schwierigkeit", it: "Difficoltà" }, key: function(r){ return r.diff; }, type: "num", dir: 1 }
    ],
    onChange: function(){ renderWall(); }
  });
  bar.appendChild(wallSort.el);
  filters.appendChild(bar);
  return wallSort;
}
document.addEventListener("DOMContentLoaded", function(){ if (ensureWallSort()) renderWall(); });

renderChips(); renderProgress(); renderWall(); renderTree();

// Universe deep link (2026-12-24): ?card=<node id> opens that node's detail
// directly, so the universe's "Go to the card" button lands on the knowledge
// itself. Unknown ids are ignored and the room opens normally.
try { var _dlCard = new URLSearchParams(window.location.search).get("card"); if (_dlCard && byId[_dlCard]) openDetail(_dlCard, false); } catch (e) {}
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
  var ROOM = 'CIV';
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
