/* LAW — やさしい六法 (STUDIO L) */
"use strict";
const LANGS = ["ja","en","ko","es","fr","zh","zht","pt","de","it"];
const LANG_NAMES = {ja:"日本語",en:"English",ko:"한국어",es:"Español",fr:"Français",zh:"中文（简体）",zht:"中文（繁體）",pt:"Português",de:"Deutsch",it:"Italiano"};
const HOME_COUNTRY = {ja:"JP",en:"CA",ko:"KR",es:"ES",fr:"FR",zh:"CN",zht:"TW",pt:"BR",de:"DE",it:"IT"};
const COUNTRIES = ["JP","CA","US","UK","DE","FR","EU","KR","CN","AU","ZA","PH","NZ","TR"];
const COUNTRY_NAMES = {
  ja:{JP:"日本",CA:"カナダ",US:"アメリカ",UK:"イギリス",DE:"ドイツ",FR:"フランス",EU:"EU",KR:"韓国",CN:"中国",AU:"オーストラリア",ZA:"南アフリカ",PH:"フィリピン",NZ:"ニュージーランド",TR:"トルコ"},
  en:{JP:"Japan",CA:"Canada",US:"United States",UK:"United Kingdom",DE:"Germany",FR:"France",EU:"EU",KR:"South Korea",CN:"China",AU:"Australia",ZA:"South Africa",PH:"Philippines",NZ:"New Zealand",TR:"Türkiye"},
  ko:{"JP": "일본", "CA": "캐나다", "US": "미국", "UK": "영국", "DE": "독일", "FR": "프랑스", "EU": "EU", "KR": "한국", "CN": "중국", "AU": "호주", "ZA": "남아프리카공화국", "PH": "필리핀", "NZ": "뉴질랜드", "TR": "튀르키예"},
  zh:{"JP": "日本", "CA": "加拿大", "US": "美国", "UK": "英国", "DE": "德国", "FR": "法国", "EU": "欧盟", "KR": "韩国", "CN": "中国", "AU": "澳大利亚", "ZA": "南非", "PH": "菲律宾", "NZ": "新西兰", "TR": "土耳其"},
  zht:{"JP": "日本", "CA": "加拿大", "US": "美國", "UK": "英國", "DE": "德國", "FR": "法國", "EU": "歐盟", "KR": "韓國", "CN": "中國", "AU": "澳大利亞", "ZA": "南非", "PH": "菲律賓", "NZ": "新西蘭", "TR": "土耳其"},
  es:{"JP": "Japón", "CA": "Canadá", "US": "Estados Unidos", "UK": "Reino Unido", "DE": "Alemania", "FR": "Francia", "EU": "UE", "KR": "Corea del Sur", "CN": "China", "AU": "Australia", "ZA": "Sudáfrica", "PH": "Filipinas", "NZ": "Nueva Zelanda", "TR": "Turquía"},
  fr:{"JP": "Japon", "CA": "Canada", "US": "États-Unis", "UK": "Royaume-Uni", "DE": "Allemagne", "FR": "France", "EU": "UE", "KR": "Corée du Sud", "CN": "Chine", "AU": "Australie", "ZA": "Afrique du Sud", "PH": "Philippines", "NZ": "Nouvelle-Zélande", "TR": "Turquie"},
  de:{"JP": "Japan", "CA": "Kanada", "US": "Vereinigte Staaten", "UK": "Vereinigtes Königreich", "DE": "Deutschland", "FR": "Frankreich", "EU": "EU", "KR": "Südkorea", "CN": "China", "AU": "Australien", "ZA": "Südafrika", "PH": "Philippinen", "NZ": "Neuseeland", "TR": "Türkei"},
  pt:{"JP": "Japão", "CA": "Canadá", "US": "Estados Unidos", "UK": "Reino Unido", "DE": "Alemanha", "FR": "França", "EU": "UE", "KR": "Coreia do Sul", "CN": "China", "AU": "Austrália", "ZA": "África do Sul", "PH": "Filipinas", "NZ": "Nova Zelândia", "TR": "Turquia"},
  it:{"JP": "Giappone", "CA": "Canada", "US": "Stati Uniti", "UK": "Regno Unito", "DE": "Germania", "FR": "Francia", "EU": "UE", "KR": "Corea del Sud", "CN": "Cina", "AU": "Australia", "ZA": "Sudafrica", "PH": "Filippine", "NZ": "Nuova Zelanda", "TR": "Turchia"}
};
const UI = {
ja:{roomTitle:"やさしい六法",roomSub:"六法全書を、条文の順番ではなく暮らしの場面から読む図鑑。日本のルールの「実物」と、世界の国々との違いを並べました。",disclaimer:"これは法律を学ぶための図鑑で、法律相談ではありません。具体的な困りごとは、弁護士などの専門家に相談してください。条文は各国の公式データで確認したものを載せています。",tabWall:"場面カード",tabMap:"六法マップ",tabWorld:"世界の法家族",tabStudy:"学ぶ",searchPh:"場面・法律・キーワードでさがす（例：解雇、敷金、相続）",back:"戻る",close:"閉じる",one:"一言で言うと",story:"たとえば、こんな場面",statute:"条文の実物",view:"法学の視点",world:"世界の違い",source:"出典（公式）",related:"同じ場面のカード",links:"関連する部屋",officialEn:"公式英訳（法務省 Japanese Law Translation）",summaryOnly:"この言語では条文の要旨を表示しています（公式訳がない言語のため）。",allScenes:"すべて",cards:"枚",mapBasis:"配置の根拠：横軸は「国と人の関係（公法）⇄ 人と人の関係（私法）」、縦軸は「権利と義務そのもの（実体法）⇄ 実現の手順（手続法）」。憲法は最高法規として頂点に置き、民法は私法の一般法として中心に、商法はその特別法として隣に置いた。労働法や消費者法は、公と私の間に立つ「社会法」として中央の帯に置いている。",worldIntro:"世界の法律は、大きく分けて「成文法を中心に組み立てる大陸法」「判例の積み重ねを中心にする英米法」「イスラム法」「慣習法」と、それらが混ざり合った「混合法」に分かれます。日本は大陸法を土台に慣習法が混ざる混合法。国を選ぶと、その国のカード比較が先頭に出ます。",worldBasis:"分類の出典：オタワ大学 JuriGlobe（世界の法体系分類）。ドットの位置は国の経度・緯度をそのまま平面に写したもので、色は法家族を表します（模式図）。",footSrc:"出典：日本＝e-Gov法令検索・法務省 Japanese Law Translation／カナダ＝Justice Laws Website／イギリス＝legislation.gov.uk／アメリカ＝govinfo.gov／ドイツ＝gesetze-im-internet.de／フランス＝legifrance.gouv.fr／EU＝EUR-Lex／法家族分類＝JuriGlobe（オタワ大学）。",report:"報告・リクエスト",qPrompt:"この場面のルールは、どの法律の何条でしょう？",correct:"正解！",wrong:"残念、正解はこちら",next:"次の問題",review:"復習する",learned:"覚えた",markLearned:"覚えたことにする",progress:"進み具合",quizDone:"全問ひととおり終わりました。復習で定着させましょう。",nodeCards:"この法律のカードを見る",famCivil:"大陸法",famCommon:"英米法",famMuslim:"イスラム法",famCustom:"慣習法",famMixed:"混合法",countries:"か国・地域",urCountry:"あなたの国",noDiff:"このカードには、公式データで裏取りできた他国の比較がまだありません。",studyQ:"場面クイズ",noHit:"条件に合うカードはまだありません。検索語を変えるか、場面を「すべて」に戻してみてください。"},
en:{roomTitle:"Law, Plain & Simple",roomSub:"The six codes, read not in statute order but through scenes of everyday life — Japan's actual rules side by side with how other countries handle the same moment.",disclaimer:"This is an atlas for learning about law, not legal advice. For a real problem, please consult a lawyer or another qualified professional. Every text here was checked against official sources.",tabWall:"Scene cards",tabMap:"Six Codes map",tabWorld:"Legal families",tabStudy:"Study",searchPh:"Search scenes, laws, keywords (e.g. dismissal, deposit, inheritance)",back:"Back",close:"Close",one:"In one line",story:"Picture this scene",statute:"The actual text",view:"A legal-studies view",world:"Around the world",source:"Source (official)",related:"More in this scene",links:"Related rooms",officialEn:"Official English translation (Japanese Law Translation, MOJ)",summaryOnly:"Shown as a summary in this language, because no official translation exists.",allScenes:"All",cards:"cards",mapBasis:"How this map is laid out: the horizontal axis runs from law between the state and people (public law) to law between people (private law); the vertical axis from rights and duties themselves (substantive law) to the procedures that enforce them (procedural law). The Constitution sits at the top as the supreme law, the Civil Code at the centre as the general private law, and the Commercial Code beside it as its special law. Labour and consumer law stand in the middle band as 'social law' between public and private.",worldIntro:"The world's laws fall roughly into civil law (built on written codes), common law (built on precedent), Muslim law, customary law, and mixed systems that blend them. Japan is a mixed system: a civil-law base with customary elements. Pick your country and its comparisons move to the front of each card.",worldBasis:"Classification source: JuriGlobe, University of Ottawa. Dot positions are each country's longitude and latitude projected flat; colours show legal families (schematic).",footSrc:"Sources: Japan — e-Gov & Japanese Law Translation (MOJ); Canada — Justice Laws Website; UK — legislation.gov.uk; USA — govinfo.gov; Germany — gesetze-im-internet.de; France — legifrance.gouv.fr; EU — EUR-Lex; legal families — JuriGlobe (University of Ottawa).",report:"Report / request",qPrompt:"Which law and article govern this scene?",correct:"Correct!",wrong:"Not quite — the answer is",next:"Next question",review:"Review",learned:"Learned",markLearned:"Mark as learned",progress:"Progress",quizDone:"You have been through every question once. Review to make them stick.",nodeCards:"See cards under this law",famCivil:"Civil law",famCommon:"Common law",famMuslim:"Muslim law",famCustom:"Customary law",famMixed:"Mixed",countries:"countries & regions",urCountry:"Your country",noDiff:"No comparison for this card has been verified against official sources yet.",studyQ:"Scene quiz",noHit:"No cards match yet. Try a different search word, or set the scene filter back to “All”."},
ko:{roomTitle:"쉬운 육법",roomSub:"육법을 조문 순서가 아니라 생활 장면으로 읽는 도감. 일본 규칙의 '실물'과 세계 각국의 차이를 나란히 놓았습니다.",disclaimer:"이것은 법률을 배우기 위한 도감이며 법률 상담이 아닙니다. 구체적인 문제는 변호사 등 전문가와 상담하세요. 조문은 각국 공식 데이터로 확인한 것만 실었습니다.",tabWall:"장면 카드",tabMap:"육법 지도",tabWorld:"세계 법계",tabStudy:"학습",searchPh:"장면·법률·키워드로 검색 (예: 해고, 보증금, 상속)",back:"뒤로",close:"닫기",one:"한마디로",story:"예를 들면 이런 장면",statute:"조문 실물",view:"법학의 관점",world:"세계의 차이",source:"출처 (공식)",related:"같은 장면의 카드",links:"관련 방",officialEn:"공식 영문 번역 (법무성 Japanese Law Translation)",summaryOnly:"이 언어로는 조문 요지를 표시합니다 (공식 번역이 없는 언어).",allScenes:"전체",cards:"장",mapBasis:"배치 근거: 가로축은 '국가와 사람의 관계(공법) ⇄ 사람과 사람의 관계(사법)', 세로축은 '권리와 의무 자체(실체법) ⇄ 실현 절차(절차법)'. 헌법은 최고 법규로서 꼭대기에, 민법은 사법의 일반법으로서 중심에, 상법은 그 특별법으로서 옆에 두었습니다. 노동법과 소비자법은 공과 사 사이에 서는 '사회법'으로서 가운데 띠에 두었습니다.",worldIntro:"세계의 법률은 크게 성문법 중심의 대륙법, 판례의 축적을 중심으로 하는 영미법, 이슬람법, 관습법, 그리고 이들이 섞인 혼합법으로 나뉩니다. 일본은 대륙법을 토대로 관습법이 섞인 혼합법입니다.",worldBasis:"분류 출처: 오타와대학교 JuriGlobe. 점의 위치는 각국의 경도·위도를 평면에 옮긴 것이며 색은 법계를 나타냅니다 (모식도).",footSrc:"출처: 일본=e-Gov 법령 검색·법무성 Japanese Law Translation / 캐나다=Justice Laws / 영국=legislation.gov.uk / 미국=govinfo.gov / 독일=gesetze-im-internet.de / 프랑스=legifrance.gouv.fr / EU=EUR-Lex / 법계 분류=JuriGlobe (오타와대학교).",report:"신고·요청",qPrompt:"이 장면의 규칙은 어느 법률 몇 조일까요?",correct:"정답!",wrong:"아쉽네요. 정답은",next:"다음 문제",review:"복습하기",learned:"외웠음",markLearned:"외운 것으로 하기",progress:"진행 상황",quizDone:"모든 문제를 한 번씩 풀었습니다. 복습으로 다지세요.",nodeCards:"이 법률의 카드 보기",famCivil:"대륙법",famCommon:"영미법",famMuslim:"이슬람법",famCustom:"관습법",famMixed:"혼합법",countries:"개국·지역",urCountry:"당신의 나라",noDiff:"이 카드에는 공식 데이터로 확인된 다른 나라 비교가 아직 없습니다.",studyQ:"장면 퀴즈",noHit:"조건에 맞는 카드가 아직 없습니다. 검색어를 바꾸거나 장면을 “전체”로 되돌려 보세요."},
es:{roomTitle:"Las seis leyes, en claro",roomSub:"Los códigos leídos no por orden de artículos, sino por escenas de la vida diaria: la regla japonesa real junto a cómo la resuelven otros países.",disclaimer:"Este es un atlas para aprender derecho, no es asesoría legal. Para un problema real, consulta a un abogado u otro profesional. Todos los textos se verificaron en fuentes oficiales.",tabWall:"Tarjetas por escena",tabMap:"Mapa de los códigos",tabWorld:"Familias jurídicas",tabStudy:"Estudiar",searchPh:"Busca escenas, leyes, palabras (ej.: despido, fianza, herencia)",back:"Atrás",close:"Cerrar",one:"En una frase",story:"Imagina esta escena",statute:"El texto real",view:"Mirada jurídica",world:"En el mundo",source:"Fuente (oficial)",related:"Más de esta escena",links:"Salas relacionadas",officialEn:"Traducción oficial al inglés (Japanese Law Translation, Ministerio de Justicia)",summaryOnly:"En este idioma se muestra un resumen del texto, porque no existe traducción oficial.",allScenes:"Todo",cards:"tarjetas",mapBasis:"Cómo se ordena el mapa: el eje horizontal va del derecho entre el Estado y las personas (derecho público) al derecho entre personas (derecho privado); el eje vertical, de los derechos y deberes mismos (derecho sustantivo) a los procedimientos que los hacen valer (derecho procesal). La Constitución está arriba como ley suprema, el Código Civil en el centro como ley privada general y el Código de Comercio a su lado como ley especial. El derecho laboral y del consumidor ocupan la franja central como «derecho social».",worldIntro:"Las leyes del mundo se dividen a grandes rasgos en derecho civil (basado en códigos escritos), derecho común anglosajón (basado en precedentes), derecho musulmán, derecho consuetudinario y sistemas mixtos. Japón es un sistema mixto: base de derecho civil con elementos consuetudinarios.",worldBasis:"Fuente de la clasificación: JuriGlobe, Universidad de Ottawa. La posición de los puntos es la longitud y latitud de cada país proyectadas en plano; los colores muestran la familia jurídica (esquema).",footSrc:"Fuentes: Japón — e-Gov y Japanese Law Translation; Canadá — Justice Laws; Reino Unido — legislation.gov.uk; EE. UU. — govinfo.gov; Alemania — gesetze-im-internet.de; Francia — legifrance.gouv.fr; UE — EUR-Lex; familias — JuriGlobe (Universidad de Ottawa).",report:"Informe / petición",qPrompt:"¿Qué ley y qué artículo regulan esta escena?",correct:"¡Correcto!",wrong:"Casi — la respuesta es",next:"Siguiente",review:"Repasar",learned:"Aprendida",markLearned:"Marcar como aprendida",progress:"Progreso",quizDone:"Ya pasaste todas las preguntas una vez. Repasa para fijarlas.",nodeCards:"Ver tarjetas de esta ley",famCivil:"Derecho civil",famCommon:"Derecho común",famMuslim:"Derecho musulmán",famCustom:"Derecho consuetudinario",famMixed:"Mixto",countries:"países y regiones",urCountry:"Tu país",noDiff:"Aún no hay comparación verificada en fuentes oficiales para esta tarjeta.",studyQ:"Cuestionario",noHit:"Aún no hay tarjetas que coincidan. Prueba con otra palabra o vuelve la escena a “Todo”."},
fr:{roomTitle:"Les six codes, simplement",roomSub:"Les codes lus non par numéro d'article, mais par scènes de la vie quotidienne : la règle japonaise réelle, à côté de la solution des autres pays.",disclaimer:"Ceci est un atlas pour apprendre le droit, pas un conseil juridique. Pour un problème réel, consultez un avocat ou un autre professionnel. Tous les textes ont été vérifiés dans des sources officielles.",tabWall:"Cartes par scène",tabMap:"Carte des codes",tabWorld:"Familles de droit",tabStudy:"Étudier",searchPh:"Rechercher une scène, une loi, un mot (ex. licenciement, dépôt, succession)",back:"Retour",close:"Fermer",one:"En une phrase",story:"Imaginez la scène",statute:"Le texte réel",view:"Regard juridique",world:"Dans le monde",source:"Source (officielle)",related:"Autres cartes de la scène",links:"Salles liées",officialEn:"Traduction anglaise officielle (Japanese Law Translation, ministère de la Justice)",summaryOnly:"Dans cette langue, le texte est montré en résumé, faute de traduction officielle.",allScenes:"Tout",cards:"cartes",mapBasis:"Comment la carte est disposée : l'axe horizontal va du droit entre l'État et les personnes (droit public) au droit entre personnes (droit privé) ; l'axe vertical, des droits et devoirs eux-mêmes (droit substantiel) aux procédures qui les font appliquer (droit processuel). La Constitution est au sommet comme loi suprême, le Code civil au centre comme droit privé général, et le Code de commerce à côté comme sa loi spéciale. Le droit du travail et de la consommation occupent la bande centrale, en « droit social ».",worldIntro:"Les droits du monde se partagent grosso modo entre droit civil (fondé sur les codes écrits), common law (fondée sur les précédents), droit musulman, droit coutumier et systèmes mixtes. Le Japon est un système mixte : une base de droit civil avec des éléments coutumiers.",worldBasis:"Source de la classification : JuriGlobe, Université d'Ottawa. La position des points est la longitude et la latitude de chaque pays projetées à plat ; les couleurs montrent la famille de droit (schéma).",footSrc:"Sources : Japon — e-Gov et Japanese Law Translation ; Canada — Justice Laws ; Royaume-Uni — legislation.gov.uk ; États-Unis — govinfo.gov ; Allemagne — gesetze-im-internet.de ; France — legifrance.gouv.fr ; UE — EUR-Lex ; familles — JuriGlobe (Université d'Ottawa).",report:"Signaler / demander",qPrompt:"Quelle loi et quel article régissent cette scène ?",correct:"Exact !",wrong:"Pas tout à fait — la réponse est",next:"Question suivante",review:"Réviser",learned:"Apprise",markLearned:"Marquer comme apprise",progress:"Progression",quizDone:"Vous avez fait toutes les questions une fois. Révisez pour les ancrer.",nodeCards:"Voir les cartes de cette loi",famCivil:"Droit civil",famCommon:"Common law",famMuslim:"Droit musulman",famCustom:"Droit coutumier",famMixed:"Mixte",countries:"pays et régions",urCountry:"Votre pays",noDiff:"Aucune comparaison vérifiée dans des sources officielles pour cette carte, pour l'instant.",studyQ:"Quiz de scènes",noHit:"Aucune carte ne correspond pour le moment. Essayez un autre mot, ou remettez la scène sur « Tout »."},
zh:{roomTitle:"通俗六法",roomSub:"不按条文顺序，而是从生活场景读六法：日本规则的“实物”，与世界各国处理同一场景的差异并列呈现。",disclaimer:"这是一本学习法律的图鉴，不是法律咨询。遇到具体问题，请咨询律师等专业人士。所有条文均已用各国官方数据核对。",tabWall:"场景卡片",tabMap:"六法地图",tabWorld:"世界法系",tabStudy:"学习",searchPh:"按场景、法律、关键词搜索（例：解雇、押金、继承）",back:"返回",close:"关闭",one:"一句话说清",story:"比如这样的场景",statute:"条文实物",view:"法学视角",world:"世界差异",source:"出处（官方）",related:"同一场景的卡片",links:"相关房间",officialEn:"官方英译（法务省 Japanese Law Translation）",summaryOnly:"该语言没有官方译文，因此显示条文要旨。",allScenes:"全部",cards:"张",mapBasis:"配置依据：横轴是“国家与人的关系（公法）⇄ 人与人的关系（私法）”，纵轴是“权利义务本身（实体法）⇄ 实现的程序（程序法）”。宪法作为最高法规置于顶端，民法作为私法一般法置于中心，商法作为其特别法置于旁侧。劳动法与消费者法作为介于公私之间的“社会法”置于中央带。",worldIntro:"世界法律大致分为以成文法典为中心的大陆法系、以判例积累为中心的英美法系、伊斯兰法系、习惯法系，以及它们混合的混合法系。日本是以大陆法为基础、混有习惯法的混合法系。",worldBasis:"分类出处：渥太华大学 JuriGlobe。圆点位置为各国经纬度的平面投影，颜色表示法系（示意图）。",footSrc:"出处：日本＝e-Gov法令检索·法务省 Japanese Law Translation／加拿大＝Justice Laws／英国＝legislation.gov.uk／美国＝govinfo.gov／德国＝gesetze-im-internet.de／法国＝legifrance.gouv.fr／欧盟＝EUR-Lex／法系分类＝JuriGlobe（渥太华大学）。",report:"报告·请求",qPrompt:"这个场景的规则，是哪部法律的第几条？",correct:"答对了！",wrong:"可惜，正确答案是",next:"下一题",review:"复习",learned:"已学会",markLearned:"标记为已学会",progress:"进度",quizDone:"所有题目都做过一遍了。用复习来巩固吧。",nodeCards:"查看这部法律的卡片",famCivil:"大陆法系",famCommon:"英美法系",famMuslim:"伊斯兰法系",famCustom:"习惯法系",famMixed:"混合法系",countries:"个国家·地区",urCountry:"你的国家",noDiff:"这张卡片还没有经官方数据核对的其他国家比较。",studyQ:"场景测验",noHit:"还没有符合条件的卡片。换个搜索词，或把场景改回“全部”试试。"},
zht:{roomTitle:"通俗六法",roomSub:"不按條文順序，而是從生活場景讀六法：日本規則的「實物」，與世界各國處理同一場景的差異並列呈現。",disclaimer:"這是一本學習法律的圖鑑，不是法律諮詢。遇到具體問題，請諮詢律師等專業人士。所有條文均已用各國官方數據核對。",tabWall:"場景卡片",tabMap:"六法地圖",tabWorld:"世界法系",tabStudy:"學習",searchPh:"按場景、法律、關鍵字搜尋（例：解僱、押金、繼承）",back:"返回",close:"關閉",one:"一句話說清",story:"比如這樣的場景",statute:"條文實物",view:"法學視角",world:"世界差異",source:"出處（官方）",related:"同一場景的卡片",links:"相關房間",officialEn:"官方英譯（法務省 Japanese Law Translation）",summaryOnly:"該語言沒有官方譯文，因此顯示條文要旨。",allScenes:"全部",cards:"張",mapBasis:"配置依據：橫軸是「國家與人的關係（公法）⇄ 人與人的關係（私法）」，縱軸是「權利義務本身（實體法）⇄ 實現的程序（程序法）」。憲法作為最高法規置於頂端，民法作為私法一般法置於中心，商法作為其特別法置於旁側。勞動法與消費者法作為介於公私之間的「社會法」置於中央帶。",worldIntro:"世界法律大致分為以成文法典為中心的大陸法系、以判例累積為中心的英美法系、伊斯蘭法系、習慣法系，以及它們混合的混合法系。日本是以大陸法為基礎、混有習慣法的混合法系。",worldBasis:"分類出處：渥太華大學 JuriGlobe。圓點位置為各國經緯度的平面投影，顏色表示法系（示意圖）。",footSrc:"出處：日本＝e-Gov法令檢索·法務省 Japanese Law Translation／加拿大＝Justice Laws／英國＝legislation.gov.uk／美國＝govinfo.gov／德國＝gesetze-im-internet.de／法國＝legifrance.gouv.fr／歐盟＝EUR-Lex／法系分類＝JuriGlobe（渥太華大學）。",report:"報告·請求",qPrompt:"這個場景的規則，是哪部法律的第幾條？",correct:"答對了！",wrong:"可惜，正確答案是",next:"下一題",review:"複習",learned:"已學會",markLearned:"標記為已學會",progress:"進度",quizDone:"所有題目都做過一遍了。用複習來鞏固吧。",nodeCards:"查看這部法律的卡片",famCivil:"大陸法系",famCommon:"英美法系",famMuslim:"伊斯蘭法系",famCustom:"習慣法系",famMixed:"混合法系",countries:"個國家·地區",urCountry:"你的國家",noDiff:"這張卡片還沒有經官方數據核對的其他國家比較。",studyQ:"場景測驗",noHit:"還沒有符合條件的卡片。換個搜尋詞，或把場景改回「全部」試試。"},
pt:{roomTitle:"As seis leis, sem juridiquês",roomSub:"Os códigos lidos não pela ordem dos artigos, mas por cenas da vida cotidiana: a regra japonesa real ao lado de como outros países resolvem o mesmo momento.",disclaimer:"Este é um atlas para aprender direito, não é aconselhamento jurídico. Para um problema real, consulte um advogado ou outro profissional. Todos os textos foram conferidos em fontes oficiais.",tabWall:"Cartões por cena",tabMap:"Mapa dos códigos",tabWorld:"Famílias jurídicas",tabStudy:"Estudar",searchPh:"Busque cenas, leis, palavras (ex.: demissão, caução, herança)",back:"Voltar",close:"Fechar",one:"Em uma frase",story:"Imagine a cena",statute:"O texto real",view:"Olhar jurídico",world:"Pelo mundo",source:"Fonte (oficial)",related:"Mais desta cena",links:"Salas relacionadas",officialEn:"Tradução oficial para o inglês (Japanese Law Translation, Ministério da Justiça)",summaryOnly:"Neste idioma o texto aparece em resumo, pois não há tradução oficial.",allScenes:"Tudo",cards:"cartões",mapBasis:"Como o mapa é organizado: o eixo horizontal vai do direito entre o Estado e as pessoas (direito público) ao direito entre pessoas (direito privado); o eixo vertical, dos direitos e deveres em si (direito substantivo) aos procedimentos que os fazem valer (direito processual). A Constituição fica no topo como lei suprema, o Código Civil no centro como direito privado geral e o Código Comercial ao lado como sua lei especial. O direito do trabalho e do consumidor ficam na faixa central, como «direito social».",worldIntro:"As leis do mundo dividem-se, em linhas gerais, em direito civil (baseado em códigos escritos), common law (baseada em precedentes), direito muçulmano, direito consuetudinário e sistemas mistos. O Japão é um sistema misto: base de direito civil com elementos consuetudinários.",worldBasis:"Fonte da classificação: JuriGlobe, Universidade de Ottawa. A posição dos pontos é a longitude e a latitude de cada país projetadas no plano; as cores mostram a família jurídica (esquema).",footSrc:"Fontes: Japão — e-Gov e Japanese Law Translation; Canadá — Justice Laws; Reino Unido — legislation.gov.uk; EUA — govinfo.gov; Alemanha — gesetze-im-internet.de; França — legifrance.gouv.fr; UE — EUR-Lex; famílias — JuriGlobe (Universidade de Ottawa).",report:"Relato / pedido",qPrompt:"Qual lei e qual artigo regem esta cena?",correct:"Correto!",wrong:"Quase — a resposta é",next:"Próxima",review:"Revisar",learned:"Aprendido",markLearned:"Marcar como aprendido",progress:"Progresso",quizDone:"Você já passou por todas as perguntas uma vez. Revise para fixar.",nodeCards:"Ver cartões desta lei",famCivil:"Direito civil",famCommon:"Common law",famMuslim:"Direito muçulmano",famCustom:"Direito consuetudinário",famMixed:"Misto",countries:"países e regiões",urCountry:"Seu país",noDiff:"Ainda não há comparação verificada em fontes oficiais para este cartão.",studyQ:"Quiz de cenas",noHit:"Ainda não há cartões que correspondam. Tente outra palavra ou volte a cena para “Tudo”."},
de:{roomTitle:"Die sechs Gesetze, einfach erklärt",roomSub:"Die Gesetzbücher nicht in Paragrafenfolge, sondern in Alltagsszenen gelesen: Japans echte Regel neben dem, wie andere Länder denselben Moment lösen.",disclaimer:"Dies ist ein Atlas zum Lernen über Recht, keine Rechtsberatung. Bei einem echten Problem wenden Sie sich bitte an eine Anwältin, einen Anwalt oder eine andere Fachperson. Alle Texte wurden an amtlichen Quellen geprüft.",tabWall:"Szenenkarten",tabMap:"Gesetzeskarte",tabWorld:"Rechtsfamilien",tabStudy:"Lernen",searchPh:"Szenen, Gesetze, Stichworte suchen (z. B. Kündigung, Kaution, Erbe)",back:"Zurück",close:"Schließen",one:"In einem Satz",story:"Stellen Sie sich vor",statute:"Der echte Text",view:"Rechtswissenschaftlicher Blick",world:"Weltweit",source:"Quelle (amtlich)",related:"Mehr aus dieser Szene",links:"Verwandte Räume",officialEn:"Amtliche englische Übersetzung (Japanese Law Translation, Justizministerium)",summaryOnly:"In dieser Sprache wird der Text als Zusammenfassung gezeigt, da keine amtliche Übersetzung vorliegt.",allScenes:"Alle",cards:"Karten",mapBasis:"So ist die Karte angelegt: Die waagerechte Achse läuft vom Recht zwischen Staat und Menschen (öffentliches Recht) zum Recht zwischen Menschen (Privatrecht); die senkrechte Achse von den Rechten und Pflichten selbst (materielles Recht) zu den Verfahren, die sie durchsetzen (Verfahrensrecht). Die Verfassung steht als oberstes Gesetz oben, das Bürgerliche Gesetzbuch als allgemeines Privatrecht in der Mitte und das Handelsgesetzbuch als sein Sondergesetz daneben. Arbeits- und Verbraucherrecht stehen als «Sozialrecht» im mittleren Band.",worldIntro:"Die Rechte der Welt gliedern sich grob in Civil Law (auf geschriebenen Kodizes aufgebaut), Common Law (auf Präzedenzfällen aufgebaut), muslimisches Recht, Gewohnheitsrecht und gemischte Systeme. Japan ist ein gemischtes System: Civil-Law-Basis mit gewohnheitsrechtlichen Elementen.",worldBasis:"Klassifikation: JuriGlobe, Universität Ottawa. Die Punktpositionen sind Längen- und Breitengrade der Länder, flach projiziert; die Farben zeigen die Rechtsfamilie (schematisch).",footSrc:"Quellen: Japan — e-Gov & Japanese Law Translation; Kanada — Justice Laws; UK — legislation.gov.uk; USA — govinfo.gov; Deutschland — gesetze-im-internet.de; Frankreich — legifrance.gouv.fr; EU — EUR-Lex; Rechtsfamilien — JuriGlobe (Universität Ottawa).",report:"Meldung / Wunsch",qPrompt:"Welches Gesetz und welcher Artikel regeln diese Szene?",correct:"Richtig!",wrong:"Nicht ganz — die Antwort ist",next:"Nächste Frage",review:"Wiederholen",learned:"Gelernt",markLearned:"Als gelernt markieren",progress:"Fortschritt",quizDone:"Sie haben jede Frage einmal durchlaufen. Wiederholen festigt.",nodeCards:"Karten zu diesem Gesetz ansehen",famCivil:"Civil Law",famCommon:"Common Law",famMuslim:"Muslimisches Recht",famCustom:"Gewohnheitsrecht",famMixed:"Gemischt",countries:"Länder & Regionen",urCountry:"Ihr Land",noDiff:"Für diese Karte liegt noch kein an amtlichen Quellen geprüfter Vergleich vor.",studyQ:"Szenen-Quiz",noHit:"Noch keine passenden Karten. Versuchen Sie ein anderes Wort oder stellen Sie die Szene auf „Alle“ zurück."},
it:{roomTitle:"Le sei leggi, in parole semplici",roomSub:"I codici letti non per numero di articolo, ma per scene di vita quotidiana: la regola giapponese vera, accanto a come la risolvono gli altri Paesi.",disclaimer:"Questo è un atlante per imparare il diritto, non una consulenza legale. Per un problema reale, rivolgiti a un avvocato o a un altro professionista. Tutti i testi sono stati verificati su fonti ufficiali.",tabWall:"Carte per scena",tabMap:"Mappa dei codici",tabWorld:"Famiglie giuridiche",tabStudy:"Studia",searchPh:"Cerca scene, leggi, parole (es. licenziamento, deposito, eredità)",back:"Indietro",close:"Chiudi",one:"In una frase",story:"Immagina la scena",statute:"Il testo vero",view:"Sguardo giuridico",world:"Nel mondo",source:"Fonte (ufficiale)",related:"Altre carte della scena",links:"Sale correlate",officialEn:"Traduzione inglese ufficiale (Japanese Law Translation, Ministero della Giustizia)",summaryOnly:"In questa lingua il testo è mostrato in sintesi, perché non esiste una traduzione ufficiale.",allScenes:"Tutto",cards:"carte",mapBasis:"Come è disposta la mappa: l'asse orizzontale va dal diritto tra Stato e persone (diritto pubblico) al diritto tra persone (diritto privato); l'asse verticale, dai diritti e doveri stessi (diritto sostanziale) alle procedure che li fanno valere (diritto processuale). La Costituzione sta in alto come legge suprema, il Codice civile al centro come diritto privato generale e il Codice di commercio accanto come sua legge speciale. Diritto del lavoro e dei consumatori stanno nella fascia centrale, come «diritto sociale».",worldIntro:"Le leggi del mondo si dividono grosso modo in civil law (basato sui codici scritti), common law (basata sui precedenti), diritto musulmano, diritto consuetudinario e sistemi misti. Il Giappone è un sistema misto: base di civil law con elementi consuetudinari.",worldBasis:"Fonte della classificazione: JuriGlobe, Università di Ottawa. La posizione dei punti è la longitudine e latitudine di ogni Paese proiettata in piano; i colori mostrano la famiglia giuridica (schema).",footSrc:"Fonti: Giappone — e-Gov e Japanese Law Translation; Canada — Justice Laws; Regno Unito — legislation.gov.uk; USA — govinfo.gov; Germania — gesetze-im-internet.de; Francia — legifrance.gouv.fr; UE — EUR-Lex; famiglie — JuriGlobe (Università di Ottawa).",report:"Segnala / richiedi",qPrompt:"Quale legge e quale articolo regolano questa scena?",correct:"Esatto!",wrong:"Non proprio — la risposta è",next:"Prossima domanda",review:"Ripassa",learned:"Imparata",markLearned:"Segna come imparata",progress:"Progressi",quizDone:"Hai affrontato ogni domanda una volta. Ripassa per fissarle.",nodeCards:"Vedi le carte di questa legge",famCivil:"Civil law",famCommon:"Common law",famMuslim:"Diritto musulmano",famCustom:"Diritto consuetudinario",famMixed:"Misto",countries:"Paesi e regioni",urCountry:"Il tuo Paese",noDiff:"Per questa carta non c'è ancora un confronto verificato su fonti ufficiali.",studyQ:"Quiz di scene",noHit:"Nessuna carta corrisponde ancora. Prova un’altra parola o riporta la scena su “Tutte”."}
};
const SCENES = {
  shop:{color:"var(--s-shop)",hex:"#C96F2E",names:{ja:"買い物と契約",en:"Shopping & contracts",ko:"쇼핑과 계약",es:"Compras y contratos",fr:"Achats et contrats",zh:"购物与合同",zht:"購物與合約",pt:"Compras e contratos",de:"Einkaufen & Verträge",it:"Acquisti e contratti"}},
  work:{color:"var(--s-work)",hex:"#2E7D5B",names:{ja:"仕事とお金",en:"Work & money",ko:"일과 돈",es:"Trabajo y dinero",fr:"Travail et argent",zh:"工作与金钱",zht:"工作與金錢",pt:"Trabalho e dinheiro",de:"Arbeit & Geld",it:"Lavoro e soldi"}},
  fam:{color:"var(--s-fam)",hex:"#C24B6D",names:{ja:"家族と相続",en:"Family & inheritance",ko:"가족과 상속",es:"Familia y herencia",fr:"Famille et succession",zh:"家庭与继承",zht:"家庭與繼承",pt:"Família e herança",de:"Familie & Erbe",it:"Famiglia ed eredità"}},
  tort:{color:"var(--s-tort)",hex:"#B03A2E",names:{ja:"事故とトラブル",en:"Accidents & trouble",ko:"사고와 분쟁",es:"Accidentes y conflictos",fr:"Accidents et litiges",zh:"事故与纠纷",zht:"事故與糾紛",pt:"Acidentes e conflitos",de:"Unfälle & Streit",it:"Incidenti e controversie"}},
  crime:{color:"var(--s-crime)",hex:"#34495E",names:{ja:"犯罪と警察",en:"Crime & police",ko:"범죄와 경찰",es:"Delito y policía",fr:"Crime et police",zh:"犯罪与警察",zht:"犯罪與警察",pt:"Crime e polícia",de:"Verbrechen & Polizei",it:"Crimine e polizia"}},
  home:{color:"var(--s-home)",hex:"#7A5C2E",names:{ja:"家と土地",en:"Home & land",ko:"집과 땅",es:"Casa y tierra",fr:"Logement et foncier",zh:"住房与土地",zht:"住房與土地",pt:"Casa e terra",de:"Haus & Land",it:"Casa e terra"}},
  net:{color:"var(--s-net)",hex:"#5B4B9E",names:{ja:"ネットとSNS",en:"Internet & social media",ko:"인터넷과 SNS",es:"Internet y redes sociales",fr:"Internet et réseaux sociaux",zh:"网络与社交媒体",zht:"網路與社群媒體",pt:"Internet e redes sociais",de:"Internet & soziale Medien",it:"Internet e social media"}},
  create:{color:"var(--s-create)",hex:"#177E89",names:{ja:"創る・発信する",en:"Create & publish",ko:"만들고 발신하기",es:"Crear y publicar",fr:"Créer et publier",zh:"创作与发布",zht:"創作與發佈",pt:"Criar e publicar",de:"Schaffen & Veröffentlichen",it:"Creare e pubblicare"}}
};
/* Legal families (JuriGlobe, Univ. of Ottawa) — lon/lat for the schematic map */
const FAMILIES = [
 {id:"civil",color:"#2E7D5B"},{id:"common",color:"#B8862B"},{id:"muslim",color:"#7A4B8E"},
 {id:"custom",color:"#8A6D4B"},{id:"mixed",color:"#4A6FA5"}
];
const WORLD_COUNTRIES = [
 ["JP","日本","Japan",138.25,36.20,"mixed"],["KR","韓国","South Korea",127.98,37.57,"mixed"],["CN","中国","China",104.19,35.86,"mixed"],
 ["TW","台湾","Taiwan",120.96,23.70,"mixed"],["MN","モンゴル","Mongolia",103.85,46.86,"mixed"],["VN","ベトナム","Vietnam",108.28,14.06,"civil"],
 ["TH","タイ","Thailand",100.99,15.87,"mixed"],["ID","インドネシア","Indonesia",106.85,-6.21,"mixed"],["PH","フィリピン","Philippines",121.77,12.88,"mixed"],
 ["IN","インド","India",78.96,20.59,"mixed"],["PK","パキスタン","Pakistan",69.35,30.38,"mixed"],["BD","バングラデシュ","Bangladesh",90.36,23.68,"mixed"],
 ["LK","スリランカ","Sri Lanka",80.77,7.87,"mixed"],["MM","ミャンマー","Myanmar",95.96,21.91,"mixed"],["KH","カンボジア","Cambodia",104.99,12.57,"civil"],
 ["SG","シンガポール","Singapore",103.85,1.29,"mixed"],["MY","マレーシア","Malaysia",101.98,4.21,"mixed"],
 ["FR","フランス","France",2.21,46.23,"civil"],["DE","ドイツ","Germany",10.45,51.16,"civil"],["IT","イタリア","Italy",12.57,41.87,"civil"],
 ["ES","スペイン","Spain",-3.75,40.46,"civil"],["PT","ポルトガル","Portugal",-8.22,39.40,"civil"],["NL","オランダ","Netherlands",5.29,52.13,"civil"],
 ["BE","ベルギー","Belgium",4.47,50.50,"civil"],["AT","オーストリア","Austria",14.55,47.52,"civil"],["CH","スイス","Switzerland",8.23,46.82,"civil"],
 ["PL","ポーランド","Poland",19.15,51.92,"civil"],["CZ","チェコ","Czechia",15.47,49.82,"civil"],["GR","ギリシャ","Greece",21.82,39.07,"civil"],
 ["SE","スウェーデン","Sweden",18.64,60.13,"civil"],["NO","ノルウェー","Norway",8.47,60.47,"civil"],["DK","デンマーク","Denmark",9.50,56.26,"civil"],
 ["FI","フィンランド","Finland",25.75,61.92,"civil"],["RU","ロシア","Russia",105.32,61.52,"civil"],["UA","ウクライナ","Ukraine",31.17,48.38,"civil"],
 ["TR","トルコ","Türkiye",35.24,38.96,"civil"],["EG","エジプト","Egypt",30.80,26.82,"mixed"],["MA","モロッコ","Morocco",-7.09,31.79,"mixed"],
 ["DZ","アルジェリア","Algeria",1.66,28.03,"mixed"],["NG","ナイジェリア","Nigeria",8.68,9.08,"mixed"],["KE","ケニア","Kenya",37.91,-0.02,"mixed"],
 ["ZA","南アフリカ","South Africa",22.94,-30.56,"mixed"],["ET","エチオピア","Ethiopia",40.49,9.15,"mixed"],["GH","ガーナ","Ghana",-1.23,7.95,"mixed"],
 ["SA","サウジアラビア","Saudi Arabia",45.08,23.89,"muslim"],["AF","アフガニスタン","Afghanistan",67.71,33.94,"muslim"],
 ["IR","イラン","Iran",53.69,32.43,"mixed"],["IQ","イラク","Iraq",43.68,33.22,"mixed"],["IL","イスラエル","Israel",34.85,31.05,"mixed"],
 ["AE","アラブ首長国連邦","UAE",53.85,23.42,"mixed"],["QA","カタール","Qatar",51.18,25.35,"mixed"],
 ["GB","イギリス","United Kingdom",-3.44,55.38,"common"],["IE","アイルランド","Ireland",-8.24,53.41,"common"],
 ["US","アメリカ","United States",-98.58,39.83,"common"],["CA","カナダ","Canada",-106.35,56.13,"common"],["MX","メキシコ","Mexico",-102.55,23.63,"civil"],
 ["BR","ブラジル","Brazil",-51.93,-14.24,"civil"],["AR","アルゼンチン","Argentina",-63.62,-38.42,"civil"],["CL","チレ","Chile",-71.54,-35.68,"civil"],
 ["CO","コロンビア","Colombia",-74.30,4.57,"civil"],["PE","ペルー","Peru",-75.02,-9.19,"civil"],
 ["AU","オーストラリア","Australia",133.78,-25.27,"common"],["NZ","ニュージーランド","New Zealand",174.89,-41.79,"common"],
 ["FJ","フィジー","Fiji",178.07,-17.71,"common"],["AD","アンドラ","Andorra",1.52,42.55,"custom"],
 ["MV","モルディブ","Maldives",73.51,3.20,"muslim"]
];

/* ============ tile illustration generator (layered, filled shapes — no line art) ============ */
const PAL = {
  shop:{sky:["#F7D9A8","#F3B26B"],floor:"#B56A32",wall:"#F1C894"},
  work:{sky:["#CDEBD8","#8FCBA8"],floor:"#4E7A5F",wall:"#D9EDDD"},
  fam:{sky:["#FAD9E2","#F2A7BC"],floor:"#9E5570",wall:"#FBE3EA"},
  tort:{sky:["#F6C9B8","#E88F6E"],floor:"#8A4A3A",wall:"#F8DCCF"},
  crime:{sky:["#C9D4E4","#8FA3C4"],floor:"#3E4E66",wall:"#DCE4EF"},
  home:{sky:["#F2E3BC","#DEC07F"],floor:"#7A5C2E",wall:"#F7EDCF"},
  net:{sky:["#DCD4F5","#A894E8"],floor:"#4B3E7A",wall:"#EAE4FA"},
  create:{sky:["#CDEDEF","#8FCBCD"],floor:"#2E5E63",wall:"#E2F2F2"}
};
function person(x,y,s,skin,cloth,pose){
  const head=`<circle cx="${x}" cy="${y-38*s}" r="${11*s}" fill="${skin}"/>`;
  const hair=`<path d="M ${x-11*s} ${y-40*s} a ${11*s} ${11*s} 0 0 1 ${22*s} 0 l 0 ${-3*s} a ${11*s} ${8*s} 0 0 0 ${-22*s} 0 Z" fill="#3A2E28"/>`;
  let arms="";
  if(pose==="point") arms=`<path d="M ${x+6*s} ${y-22*s} l ${20*s} ${-7*s} l ${3*s} ${6*s} l ${-21*s} ${9*s} Z" fill="${cloth}"/>`;
  else if(pose==="hold") arms=`<path d="M ${x-7*s} ${y-22*s} q ${7*s} ${12*s} ${15*s} ${2*s} l ${-2*s} ${-7*s} q ${-6*s} ${5*s} ${-11*s} ${-6*s} Z" fill="${cloth}"/>`;
  else if(pose==="down") arms=`<path d="M ${x-8*s} ${y-22*s} l ${-4*s} ${20*s} l ${6*s} ${1*s} l ${3*s} ${-19*s} Z M ${x+8*s} ${y-22*s} l ${4*s} ${20*s} l ${-6*s} ${1*s} l ${-3*s} ${-19*s} Z" fill="${cloth}"/>`;
  else arms=`<path d="M ${x-8*s} ${y-22*s} q ${-8*s} ${10*s} ${-2*s} ${20*s} l ${6*s} ${-1*s} q ${-3*s} ${-9*s} ${2*s} ${-17*s} Z M ${x+8*s} ${y-22*s} q ${8*s} ${10*s} ${2*s} ${20*s} l ${-6*s} ${-1*s} q ${3*s} ${-9*s} ${-2*s} ${-17*s} Z" fill="${cloth}"/>`;
  return `<ellipse cx="${x}" cy="${y+16*s}" rx="${15*s}" ry="${3.4*s}" fill="rgba(30,25,20,.18)"/>
  <path d="M ${x-7*s} ${y+2*s} l 0 ${14*s} l ${6*s} 0 l ${1.5*s} ${-13*s} l ${1.5*s} ${13*s} l ${6*s} 0 l 0 ${-14*s} Z" fill="#2E3440"/>
  <path d="M ${x-11*s} ${y-26*s} q 0 ${-6*s} ${6*s} ${-6*s} l ${10*s} 0 q ${6*s} 0 ${6*s} ${6*s} l ${2.5*s} ${24*s} q 0 ${4*s} ${-4*s} ${4*s} l ${-21*s} 0 q ${-4*s} 0 ${-4*s} ${-4*s} Z" fill="${cloth}"/>${arms}${head}${hair}`;
}
const PROPS = {
  sign:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-34" y="-16" width="68" height="46" rx="5" fill="#FFFDF6"/><rect x="-34" y="-16" width="68" height="46" rx="5" fill="${c}" opacity=".14"/><path d="M-22 2 q6 -8 12 0 q6 8 12 0 q6 -8 12 0" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-22 16 h30 M-22 24 h18" stroke="#8b93a3" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="20" r="8" fill="${c}"/><path d="M16.5 20 l3 3 l5 -6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`,
  box:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 -6 l30 -12 l30 12 l-30 12 Z" fill="#D9A05B"/><path d="M-30 -6 v30 l30 12 v-30 Z" fill="#B57A36"/><path d="M30 -6 v30 l-30 12 v-30 Z" fill="#C98F45"/><path d="M0 -18 v12 M-30 -6 l30 12 l30 -12" stroke="#8A5A22" stroke-width="3" fill="none"/></g>`,
  shield:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -30 C 12 -22 24 -20 30 -20 C 30 8 22 24 0 34 C -22 24 -30 8 -30 -20 C -24 -20 -12 -22 0 -30 Z" fill="${c}"/><path d="M0 -22 C 9 -16 17 -14 22 -14 C 22 6 16 18 0 26 C -16 18 -22 6 -22 -14 C -17 -14 -9 -16 0 -22 Z" fill="#ffffff" opacity=".22"/><path d="M-11 0 l8 8 l16 -17" stroke="#fff" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  hourglass:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-20" y="-34" width="40" height="7" rx="3" fill="#5A4632"/><rect x="-20" y="27" width="40" height="7" rx="3" fill="#5A4632"/><path d="M-13 -27 h26 c0 14 -9 18 -13 24 c-4 -6 -13 -10 -13 -24 Z" fill="#EAF4FB"/><path d="M13 27 h-26 c0 -14 9 -18 13 -24 c4 6 13 10 13 24 Z" fill="#EAF4FB"/><path d="M-8 27 h16 c-1 -7 -4 -10 -8 -14 c-4 4 -7 7 -8 14 Z" fill="${c}"/><path d="M-8 -27 h16 c-1 7 -4 10 -8 13 c-4 -3 -7 -6 -8 -13 Z" fill="${c}" opacity=".55"/></g>`,
  cursor:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-34" y="-26" width="68" height="48" rx="7" fill="#2E3440"/><rect x="-28" y="-20" width="56" height="30" rx="3" fill="#BFE3F2"/><rect x="-28" y="14" width="56" height="4" rx="2" fill="#59627400"/><path d="M-4 -6 l22 16 l-9 1.5 l5 11 l-6 3 l-5 -11 l-7 7 Z" fill="#fff" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/></g>`,
  clock:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle r="27" fill="#FFFDF6"/><circle r="27" fill="none" stroke="${c}" stroke-width="5"/><circle r="3.4" fill="#2E3440"/><path d="M0 0 v-16 M0 0 l11 6" stroke="#2E3440" stroke-width="4" stroke-linecap="round"/><path d="M14 -21 a 24 24 0 0 1 9 7" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M25 -16 l-1 7 l-7 -2 Z" fill="${c}"/></g>`,
  door:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-24" y="-36" width="48" height="70" rx="4" fill="#7A4A2B"/><rect x="-18" y="-30" width="36" height="26" rx="3" fill="#96603A"/><rect x="-18" y="2" width="36" height="26" rx="3" fill="#96603A"/><circle cx="14" cy="0" r="3.6" fill="#E8C86A"/><path d="M30 -20 l14 8 l-14 8 Z" fill="${c}"/></g>`,
  coin:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-10" cy="6" r="17" fill="#D9A83F"/><circle cx="-10" cy="6" r="12.5" fill="#EFC964"/><circle cx="14" cy="-10" r="19" fill="#C9922E"/><circle cx="14" cy="-10" r="14" fill="#E8BE55"/><text x="14" y="-3" font-size="17" font-weight="800" text-anchor="middle" fill="#7A5510" font-family="sans-serif">¥</text><text x="-10" y="12" font-size="13" font-weight="800" text-anchor="middle" fill="#7A5510" font-family="sans-serif">¥</text></g>`,
  cal:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-27" y="-26" width="54" height="50" rx="6" fill="#FFFDF6"/><rect x="-27" y="-26" width="54" height="15" rx="6" fill="${c}"/><rect x="-16" y="-32" width="6" height="12" rx="3" fill="#5A4632"/><rect x="10" y="-32" width="6" height="12" rx="3" fill="#5A4632"/><g fill="#B9C0CC"><circle cx="-15" cy="0" r="3"/><circle cx="0" cy="0" r="3"/><circle cx="15" cy="0" r="3"/><circle cx="-15" cy="13" r="3"/><circle cx="15" cy="13" r="3"/></g><circle cx="0" cy="13" r="5.5" fill="${c}"/></g>`,
  wallet:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-30" y="-18" width="60" height="38" rx="7" fill="#7A4A2B"/><path d="M-30 -11 h60 v-0 a7 7 0 0 0 -7 -7 h-46 a7 7 0 0 0 -7 7 Z" fill="#96603A"/><rect x="6" y="-4" width="24" height="15" rx="4" fill="#5F3A20"/><circle cx="17" cy="3.5" r="3.4" fill="#E8C86A"/><path d="M-22 -18 l6 -8 h26 l-4 8 Z" fill="#D9A83F"/></g>`,
  seal:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-30" y="-24" width="60" height="44" rx="5" fill="#FFFDF6"/><path d="M-20 -10 h40 M-20 -1 h40 M-20 8 h24" stroke="#B9C0CC" stroke-width="4" stroke-linecap="round"/><circle cx="17" cy="9" r="10.5" fill="none" stroke="${c}" stroke-width="3.4"/><text x="17" y="14.5" font-size="12" font-weight="700" text-anchor="middle" fill="${c}" font-family="serif">印</text></g>`,
  restart:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24 18 a 26 26 0 1 1 8 18" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M-30 30 l14 3 l-4 -14 Z" fill="${c}"/><path d="M-2 -8 q 10 -14 20 -4 q -2 12 -14 14 q 6 -6 2 -10 q -8 2 -8 10 Z" fill="#E88F3A"/><circle cx="2" cy="-2" r="4" fill="#F6C453"/></g>`,
  rings:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-11" cy="2" r="15" fill="none" stroke="#C9922E" stroke-width="5"/><circle cx="11" cy="2" r="15" fill="none" stroke="#D9A83F" stroke-width="5"/><path d="M0 -26 l7 9 h-14 Z" fill="#BFE3F2"/><path d="M-4 -21 h8 M0 -26 v5" stroke="#fff" stroke-width="2"/></g>`,
  split:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-30" y="-22" width="26" height="40" rx="4" fill="#FFFDF6"/><rect x="4" y="-22" width="26" height="40" rx="4" fill="#FFFDF6"/><path d="M0 -26 l-3 10 l4 8 l-3 10 l3 8 l-2 10" stroke="${c}" stroke-width="3.4" fill="none" stroke-linejoin="round"/><path d="M-24 -8 h14 M-24 2 h14 M10 -8 h14 M10 2 h14" stroke="#B9C0CC" stroke-width="3.6" stroke-linecap="round"/></g>`,
  child:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-14" cy="-14" r="9" fill="#F2C297"/><path d="M-23 -16 a9 9 0 0 1 18 0 l0 -2 a9 7 0 0 0 -18 0 Z" fill="#4A3527"/><path d="M-22 12 q0 -14 8 -14 q8 0 8 14 l0 6 l-6 0 l-1 -8 l-1 8 l-6 0 Z" fill="${c}"/><circle cx="15" cy="-6" r="6.5" fill="#F2C297"/><path d="M8 10 q1 -11 7 -11 q6 0 7 11 l0 4 l-5 0 l-1.5 -6 l-1.5 6 l-5 0 Z" fill="#7A9E7E"/><path d="M-6 -4 q10 8 16 6" stroke="#F2C297" stroke-width="4.4" fill="none" stroke-linecap="round"/></g>`,
  tree:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 34 v-22 q-14 -4 -18 -18 M3 12 q2 -14 14 -20 M0 12 q-1 -12 -10 -18" stroke="#6E4F2A" stroke-width="5.5" fill="none" stroke-linecap="round"/><circle cx="-22" cy="-10" r="11" fill="${c}"/><circle cx="0" cy="-20" r="13" fill="${c}" opacity=".82"/><circle cx="20" cy="-8" r="10" fill="${c}" opacity=".66"/><circle cx="-8" cy="-4" r="9" fill="${c}" opacity=".5"/><ellipse cx="0" cy="36" rx="30" ry="4" fill="rgba(30,25,20,.15)"/></g>`,
  scroll:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-24" y="-26" width="48" height="54" rx="4" fill="#FBF3DC"/><rect x="-24" y="-26" width="48" height="54" rx="4" fill="${c}" opacity=".10"/><path d="M-15 -14 h30 M-15 -5 h30 M-15 4 h20 M-15 13 h26" stroke="#8b93a3" stroke-width="3.6" stroke-linecap="round"/><circle cx="-24" cy="-26" r="5" fill="#C9922E"/><circle cx="24" cy="-26" r="5" fill="#C9922E"/><circle cx="-24" cy="28" r="5" fill="#C9922E"/><circle cx="24" cy="28" r="5" fill="#C9922E"/><circle cx="14" cy="18" r="7.5" fill="none" stroke="#B03A2E" stroke-width="2.8"/></g>`,
  heart:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 22 C -26 4 -30 -8 -22 -17 C -15 -24 -4 -21 0 -12 C 4 -21 15 -24 22 -17 C 30 -8 26 4 0 22 Z" fill="${c}"/><path d="M-26 16 q13 10 26 3 q13 7 26 -3 l0 10 q-13 8 -26 2 q-13 6 -26 -2 Z" fill="#F2C297"/><path d="M-26 26 q13 10 26 3 q13 7 26 -3 l0 6 q-13 8 -26 2 q-13 6 -26 -2 Z" fill="#E0A878"/></g>`,
  car:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 8 l6 -14 q2 -5 8 -6 l20 -3 q6 -1 10 3 l10 10 q10 2 12 8 l1 6 q0 4 -4 4 l-4 0 a10 10 0 0 0 -20 0 l-22 0 a10 10 0 0 0 -20 0 l-3 0 q-4 0 -4 -5 Z" fill="${c}"/><path d="M-18 -12 l4 -6 l16 -2 l7 8 Z" fill="#BFE3F2"/><circle cx="-16" cy="16" r="7.5" fill="#2E3440"/><circle cx="-16" cy="16" r="3.4" fill="#B9C0CC"/><circle cx="18" cy="16" r="7.5" fill="#2E3440"/><circle cx="18" cy="16" r="3.4" fill="#B9C0CC"/><path d="M28 -2 l7 -4 M31 4 l8 -1" stroke="#E8B33A" stroke-width="3" stroke-linecap="round"/></g>`,
  dog:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="8" rx="24" ry="14" fill="#C98F45"/><circle cx="-20" cy="-4" r="12" fill="#D9A05B"/><path d="M-29 -12 q-4 12 3 16 q6 -8 3 -16 Z" fill="#8A5A22"/><path d="M-11 -13 q1 9 6 13 q4 -8 -1 -14 Z" fill="#8A5A22"/><circle cx="-24" cy="-5" r="2.2" fill="#2E2A26"/><circle cx="-33" cy="1" r="3.4" fill="#2E2A26"/><path d="M22 2 q12 -6 10 -16" stroke="#C98F45" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-12 18 v10 M14 18 v10" stroke="#B57A36" stroke-width="6" stroke-linecap="round"/><path d="M-30 -14 l-12 -8" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/></g>`,
  fallsign:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-8" width="8" height="40" fill="#6E5136"/><path d="M-30 -30 h52 l10 11 l-10 11 h-52 Z" fill="${c}"/><path d="M-30 -30 h52 l10 11 l-10 11 h-52 Z" fill="#fff" opacity=".14"/><path d="M-18 -19 h26 M-18 -11 h18" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`,
  brief:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-30" y="-12" width="60" height="36" rx="6" fill="#7A4A2B"/><rect x="-30" y="-12" width="60" height="13" rx="6" fill="#96603A"/><path d="M-9 -12 v-6 a6 6 0 0 1 6 -6 h6 a6 6 0 0 1 6 6 v6" fill="none" stroke="#5F3A20" stroke-width="4.4"/><rect x="-5" y="-3" width="10" height="8" rx="2" fill="#E8C86A"/></g>`,
  gavel:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><g transform="rotate(-24)"><rect x="-6" y="-26" width="30" height="13" rx="6" fill="#8A5A2B"/><rect x="-10" y="-24" width="7" height="9" rx="3" fill="#6E4520"/><rect x="20" y="-24" width="7" height="9" rx="3" fill="#6E4520"/><rect x="8" y="-14" width="6" height="26" rx="3" fill="#A06A35"/></g><rect x="-28" y="20" width="52" height="7" rx="3.5" fill="#6E4520"/><rect x="-20" y="13" width="36" height="6" rx="3" fill="#8A5A2B"/></g>`,
  house:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-32 -2 L0 -28 L32 -2 l-6 0 l0 30 l-52 0 l0 -30 Z" fill="#E8DCC2"/><path d="M-36 -2 L0 -32 L36 -2 l-5 5 L0 -22 L-31 3 Z" fill="${c}"/><rect x="-7" y="8" width="14" height="20" fill="#7A4A2B"/><rect x="-22" y="2" width="11" height="10" fill="#BFE3F2"/><rect x="12" y="2" width="11" height="10" fill="#BFE3F2"/><rect x="14" y="-24" width="8" height="14" fill="#96603A"/></g>`,
  key:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-12" cy="-8" r="11" fill="none" stroke="${c}" stroke-width="6"/><path d="M-4 -1 L24 22 M14 12 l8 -3 M19 17 l7 -3" stroke="${c}" stroke-width="6" stroke-linecap="round"/></g>`,
  book:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 -24 h44 a6 6 0 0 1 6 6 v44 a6 6 0 0 1 -6 6 h-44 Z" fill="${c}"/><path d="M-26 -24 h10 v50 h-10 Z" fill="#00000030"/><path d="M-6 -12 h22 M-6 -3 h22 M-6 6 h14" stroke="#F3EDDC" stroke-width="4" stroke-linecap="round"/><text x="3" y="24" font-size="13" font-weight="800" fill="#F3EDDC" font-family="serif">§</text></g>`,
  branch:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 30 q20 -6 30 -26 q4 -9 14 -14" stroke="#6E4F2A" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-4 4 q-12 -2 -16 -12 M6 -6 q-2 -12 6 -18" stroke="#6E4F2A" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="${c}"><circle cx="-22" cy="-12" r="7"/><circle cx="-14" cy="-4" r="6"/><circle cx="12" cy="-26" r="7"/><circle cx="20" cy="-18" r="6"/><circle cx="2" cy="-14" r="5.4"/></g><path d="M-30 30 h60" stroke="#8A6D4B" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/></g>`,
  sound:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-28 -8 v16 l10 0 l14 12 v-40 l-14 12 Z" fill="${c}"/><path d="M8 -14 a18 18 0 0 1 0 28 M16 -22 a28 28 0 0 1 0 44" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-30 26 l34 -40" stroke="#B03A2E" stroke-width="5" stroke-linecap="round"/></g>`,
  phone:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-15" y="-32" width="30" height="60" rx="7" fill="#2E3440"/><rect x="-11" y="-24" width="22" height="40" rx="2" fill="#EAE4FA"/><circle cx="0" cy="22" r="2.6" fill="#596274"/><path d="M-7 -16 h14 M-7 -9 h14 M-7 -2 h9" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/><path d="M4 6 l10 10 M14 6 l-10 10" stroke="#B03A2E" stroke-width="3.2" stroke-linecap="round"/></g>`,
  quote:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-30" y="-24" width="60" height="42" rx="9" fill="#FFFDF6"/><path d="M-8 18 l-4 10 l14 -9 Z" fill="#FFFDF6"/><text x="0" y="10" font-size="30" font-weight="800" text-anchor="middle" fill="${c}" font-family="serif">“ ”</text></g>`,
  copy:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-12" cy="0" r="16" fill="${c}"/><circle cx="13" cy="0" r="16" fill="${c}" opacity=".55"/><path d="M-19 -5 a8 8 0 0 1 14 0 a8 8 0 0 1 -14 0" fill="#F6C453"/><rect x="-4" y="12" width="9" height="12" rx="2" fill="#596274"/></g>`,
  eye:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-32 0 q16 -22 32 0 q-16 22 -32 0 Z" fill="#FFFDF6"/><circle cx="0" cy="0" r="11" fill="${c}"/><circle cx="0" cy="0" r="5" fill="#1D2433"/><circle cx="4" cy="-4" r="2" fill="#fff"/></g>`,
  mega:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 6 l34 -14 v28 l-34 -14 Z" fill="${c}"/><path d="M-26 6 v10 a6 6 0 0 0 12 0 v-6" fill="#5F3A20"/><path d="M14 -6 a14 14 0 0 1 0 20 M21 -12 a22 22 0 0 1 0 32" stroke="${c}" stroke-width="4.4" fill="none" stroke-linecap="round"/><circle cx="-30" cy="2" r="4" fill="#2E3440"/></g>`,
  mask:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="24" ry="28" fill="#E8DCC2"/><path d="M-24 -6 a24 20 0 0 1 48 0 l0 6 a24 14 0 0 1 -48 0 Z" fill="#2E3440"/><ellipse cx="-9" cy="2" rx="4.6" ry="6" fill="#1D2433"/><ellipse cx="9" cy="2" rx="4.6" ry="6" fill="#1D2433"/><path d="M-8 16 q8 5 16 0" stroke="#8A5A22" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-24 -8 l-8 -6 M24 -8 l8 -6" stroke="#2E3440" stroke-width="4" stroke-linecap="round"/></g>`,
  bag:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 -18 a16 10 0 0 1 32 0" fill="none" stroke="#5F3A20" stroke-width="5"/><path d="M-22 -18 h44 l-4 44 a6 6 0 0 1 -6 5 h-24 a6 6 0 0 1 -6 -5 Z" fill="${c}"/><path d="M-22 -18 h44 l-1.4 14 h-41 Z" fill="#ffffff" opacity=".25"/><text x="0" y="12" font-size="15" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">¥</text></g>`,
  vase:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 -28 h16 l-3 10 q10 6 8 20 q-2 16 -13 24 l-3 -18 l6 -8 l-9 -4 l3 -12 Z" fill="${c}"/><path d="M5 -28 l6 12 l-8 5 l7 8 l-4 16 l-8 7 q-12 -8 -14 -24 q-2 -14 8 -20 l-3 -10 Z" fill="${c}" opacity=".62"/><path d="M-30 30 h60" stroke="#8A6D4B" stroke-width="4" stroke-linecap="round"/></g>`
};
function tileArt(card, big){
  const im = `<img class="art" src="img/${card.id}.jpg" alt="" loading="lazy" style="display:block;width:100%">`;
  return big ? `<span class="afit sheet-art">${im}</span>` : im;
}

/* ============ app logic ============ */
const $ = s => document.querySelector(s);
let LANG = localStorage.getItem("law-lang") || localStorage.getItem("studio-lang") || "ja";
if(!LANGS.includes(LANG)) LANG = "ja";
let CTRY = localStorage.getItem("law-ctry") || HOME_COUNTRY[LANG] || "JP";
let sceneFilter = "all", query = "";
const T = () => UI[LANG] || UI.en;
const pick = (obj) => obj ? (obj[LANG] ?? obj.en ?? obj.ja ?? "") : "";
const cname = (c) => (COUNTRY_NAMES[LANG] || COUNTRY_NAMES.en)[c] || (COUNTRY_NAMES.en[c] || c);
const byId = id => CARDS.find(c => c.id === id);

function applyI18n(){
  document.documentElement.lang = LANG === "zht" ? "zh-Hant" : LANG;
  document.querySelectorAll("[data-i]").forEach(el => { const v = T()[el.dataset.i]; if(v) el.textContent = v; });
  const ph = document.querySelector("[data-i-ph]"); if(ph) ph.placeholder = T().searchPh;
  document.title = (LANG==="ja" ? "LAW — やさしい六法 | STUDIO" : "LAW — " + T().roomTitle + " | STUDIO");
  renderChips(); renderWall(); renderMap(); renderWorld(); renderTravelLaw(); renderStudy(true);
}
/* ---------- wall ---------- */
function renderChips(){
  const box = $("#chips"); box.innerHTML = "";
  const mk = (key, label) => { const b = document.createElement("button"); b.className = "chip" + (sceneFilter===key ? " on" : ""); b.innerHTML = (key !== "all" && SCENES[key] ? `<span style="color:${SCENES[key].hex}" aria-hidden="true">\u25CF</span> ` : "") + label.replace(/&/g,"&amp;").replace(/</g,"&lt;"); b.onclick = () => { sceneFilter = key; renderChips(); renderWall(); }; box.appendChild(b); };
  mk("all", T().allScenes);
  Object.keys(SCENES).forEach(k => mk(k, pick(SCENES[k].names)));
}
function cardMatches(c){
  if(sceneFilter !== "all" && c.scene !== sceneFilter) return false;
  if(!query) return true;
  const q = query.toLowerCase();
  const hay = [c.id, c.law, (c.articleLabel?c.articleLabel.ja:""), pick(c.title), c.title.ja, c.title.en, pick(c.one), c.one.ja].join(" ").toLowerCase();
  return hay.includes(q);
}
function renderWall(){
  const wall = $("#wall"); wall.innerHTML = "";
  const list = CARDS.filter(cardMatches);
  $("#count").textContent = list.length + " " + T().cards;
  if(!list.length){
    const d = document.createElement("div"); d.className = "wall-empty";
    d.style.cssText = "grid-column:1/-1;text-align:center;padding:34px 18px;color:var(--dim,#6b6252);font-size:14px;line-height:1.7";
    d.textContent = T().noHit;
    wall.appendChild(d);
  }
  list.forEach(c => {
    const b = document.createElement("button"); b.className = "tile";
    b.innerHTML = tileArt(c) + `<span class="tt"><span class="sc" style="color:${SCENES[c.scene].hex}">${pick(SCENES[c.scene].names)}</span><h3>${pick(c.title)}</h3><p>${pick(c.one)}</p><span class="lw">${pick(c.lawName)} ${pick(c.articleLabel)}</span></span>`;
    b.onclick = () => openCard(c.id);
    wall.appendChild(b);
  });
}
/* ---------- detail (history stack) ---------- */
let histStack = [];
function openCard(id, push=true){
  const c = byId(id); if(!c) return;
  if(push && histStack[histStack.length-1] !== id) histStack.push(id);
  $("#btnBack").classList.toggle("show", histStack.length > 1);
  const sc = SCENES[c.scene];
  const diffs = orderedDiffs(c);
  const chips = diffs.map((d,i) => `<button data-w="${i}" class="${i===0?'on':''}">${cname(d.c)}</button>`).join("");
  const rel = CARDS.filter(x => x.scene === c.scene && x.id !== c.id).slice(0,4)
    .map(x => `<button data-rel="${x.id}">${pick(x.title)}</button>`).join("");
  $("#sheetBody").innerHTML = `
    ${tileArt(c, true)}
    <div class="sbody">
      <span class="sc" style="color:${sc.hex}">${pick(sc.names)}</span>
      <h2>${pick(c.title)}</h2>
      <div class="one">${pick(c.one)}</div>
      <div class="blk"><h4>${T().story}</h4><p>${pick(c.story)}</p></div>
      <div class="blk"><h4>${T().statute}</h4>
        <blockquote class="statute">「${c.quote}」<span class="ref">${pick(c.lawName)} ${pick(c.articleLabel)}</span></blockquote>
        ${c.quoteEn ? `<p class="statute-en">${T().officialEn}: “${c.quoteEn}”</p>` : ""}
        ${LANG !== "ja" && LANG !== "en" ? `<p class="statute-en">${T().summaryOnly}</p>` : ""}
        <p class="src">${T().source}: <a href="${c.source}" target="_blank" rel="noopener">e-Gov</a></p>
      </div>
      <div class="blk"><h4>${T().view}</h4><p>${pick(c.view)}</p></div>
      <div class="blk"><h4>${T().world}</h4>
        ${diffs.length ? `<div class="wchips">${chips}</div><div class="wdiff" id="wdiff"></div>` : `<p style="font-size:13.5px;color:var(--ink2)">${T().noDiff}</p>`}
      </div>
      <div class="blk"><h4>${T().related}</h4><div class="relchips">${rel}</div></div>
      ${c.links && c.links.length ? `<div class="blk"><h4>${T().links || "Related rooms"}</h4><div class="relchips">${c.links.map(l => `<a class="rellink" href="${l.u}">${pick(l)}</a>`).join("")}</div></div>` : ""}
      <div class="disclaimer" style="margin-top:4px">${T().disclaimer}</div>
    </div>`;
  const showDiff = i => {
    const d = diffs[i]; if(!d) return;
    document.querySelectorAll(".wchips button").forEach((b,j) => b.classList.toggle("on", j===i));
    $("#wdiff").innerHTML = `${pick(d.text)}<div class="wl">${T().source}: <a href="${d.source}" target="_blank" rel="noopener">${cname(d.c)}</a></div>`;
  };
  document.querySelectorAll(".wchips button").forEach(b => b.onclick = () => showDiff(+b.dataset.w));
  if(diffs.length) showDiff(0);
  document.querySelectorAll("[data-rel]").forEach(b => b.onclick = () => openCard(b.dataset.rel));
  $("#overlay").classList.add("on");
  $("#sheet").scrollTop = 0;
  document.body.style.overflow = "hidden";
}
function orderedDiffs(c){
  if(!c.world || !c.world.length) return [];
  const arr = [...c.world];
  arr.sort((a,b) => (a.c === CTRY ? 0 : 1) - (b.c === CTRY ? 0 : 1));
  return arr;
}
function closeCard(){ histStack = []; $("#overlay").classList.remove("on"); document.body.style.overflow = ""; }
$("#btnClose").onclick = closeCard;
$("#btnBack").onclick = () => { if(histStack.length > 1){ histStack.pop(); openCard(histStack[histStack.length-1], false); $("#btnBack").classList.toggle("show", histStack.length > 1); } };
$("#overlay").addEventListener("click", e => { if(e.target.id === "overlay") closeCard(); });
/* ---------- tabs ---------- */
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => {
  document.querySelectorAll("#tabs button").forEach(x => x.classList.toggle("on", x === b));
  document.querySelectorAll("section.view").forEach(s => s.classList.toggle("on", s.id === "view-" + b.dataset.view));
  window.scrollTo({top: 0, behavior: "smooth"});
});
$("#q").addEventListener("input", e => { query = e.target.value.trim(); renderWall(); });
/* ---------- six codes map ---------- */
const NODES = [
 {id:"constitution", x:400, y:56, w:170, ja:"日本国憲法", en:"Constitution", kind:"public-sub", lawKey:"憲法"},
 {id:"civil", x:400, y:238, w:190, ja:"民法", en:"Civil Code", kind:"private-sub", lawKey:"民法"},
 {id:"commercial", x:618, y:238, w:150, ja:"商法・会社法", en:"Commercial / Companies", kind:"private-sub", lawKey:"商法"},
 {id:"criminal", x:182, y:238, w:150, ja:"刑法", en:"Penal Code", kind:"public-sub", lawKey:"刑法"},
 {id:"civilproc", x:400, y:404, w:170, ja:"民事訴訟法", en:"Code of Civil Procedure", kind:"private-proc", lawKey:"民事訴訟法"},
 {id:"crimproc", x:182, y:404, w:150, ja:"刑事訴訟法", en:"Code of Criminal Procedure", kind:"public-proc", lawKey:"刑事訴訟法"},
 {id:"labor", x:618, y:330, w:150, ja:"労働法", en:"Labour laws", kind:"social", lawKey:"労働"},
 {id:"consumer", x:400, y:322, w:150, ja:"消費者法", en:"Consumer laws", kind:"social", lawKey:"消費者"},
 {id:"special", x:600, y:150, w:196, ja:"特別法（著作権・個人情報ほか）", en:"Special statutes", kind:"social", lawKey:"__special"}
];
const WORLD_NAMES_I18N = {"ko": {"JP": "일본", "KR": "한국", "CN": "중국", "TW": "대만", "MN": "몽골", "VN": "베트남", "TH": "태국", "ID": "인도네시아", "PH": "필리핀", "IN": "인도", "PK": "파키스탄", "BD": "방글라데시", "LK": "스리랑카", "MM": "미얀마", "KH": "캄보디아", "SG": "싱가포르", "MY": "말레이시아", "FR": "프랑스", "DE": "독일", "IT": "이탈리아", "ES": "스페인", "PT": "포르투갈", "NL": "네덜란드", "BE": "벨기에", "AT": "오스트리아", "CH": "스위스", "PL": "폴란드", "CZ": "체코", "GR": "그리스", "SE": "스웨덴", "NO": "노르웨이", "DK": "덴마크", "FI": "핀란드", "RU": "러시아", "UA": "우크라이나", "TR": "튀르키예", "EG": "이집트", "MA": "모로코", "DZ": "알제리", "NG": "나이지리아", "KE": "케냐", "ZA": "남아프리카공화국", "ET": "에티오피아", "GH": "가나", "SA": "사우디아라비아", "AF": "아프가니스탄", "IR": "이란", "IQ": "이라크", "IL": "이스라엘", "AE": "아랍에미리트", "QA": "카타르", "GB": "영국", "IE": "아일랜드", "US": "미국", "CA": "캐나다", "MX": "멕시코", "BR": "브라질", "AR": "아르헨티나", "CL": "칠레", "CO": "콜롬비아", "PE": "페루", "AU": "호주", "NZ": "뉴질랜드", "FJ": "피지", "AD": "안도라", "MV": "몰디브"}, "zh": {"JP": "日本", "KR": "韩国", "CN": "中国", "TW": "台湾", "MN": "蒙古", "VN": "越南", "TH": "泰国", "ID": "印度尼西亚", "PH": "菲律宾", "IN": "印度", "PK": "巴基斯坦", "BD": "孟加拉国", "LK": "斯里兰卡", "MM": "缅甸", "KH": "柬埔寨", "SG": "新加坡", "MY": "马来西亚", "FR": "法国", "DE": "德国", "IT": "意大利", "ES": "西班牙", "PT": "葡萄牙", "NL": "荷兰", "BE": "比利时", "AT": "奥地利", "CH": "瑞士", "PL": "波兰", "CZ": "捷克", "GR": "希腊", "SE": "瑞典", "NO": "挪威", "DK": "丹麦", "FI": "芬兰", "RU": "俄罗斯", "UA": "乌克兰", "TR": "土耳其", "EG": "埃及", "MA": "摩洛哥", "DZ": "阿尔及利亚", "NG": "尼日利亚", "KE": "肯尼亚", "ZA": "南非", "ET": "埃塞俄比亚", "GH": "加纳", "SA": "沙特阿拉伯", "AF": "阿富汗", "IR": "伊朗", "IQ": "伊拉克", "IL": "以色列", "AE": "阿联酋", "QA": "卡塔尔", "GB": "英国", "IE": "爱尔兰", "US": "美国", "CA": "加拿大", "MX": "墨西哥", "BR": "巴西", "AR": "阿根廷", "CL": "智利", "CO": "哥伦比亚", "PE": "秘鲁", "AU": "澳大利亚", "NZ": "新西兰", "FJ": "斐济", "AD": "安道尔", "MV": "马尔代夫"}, "zht": {"JP": "日本", "KR": "韓國", "CN": "中國", "TW": "台灣", "MN": "蒙古", "VN": "越南", "TH": "泰國", "ID": "印度尼西亞", "PH": "菲律賓", "IN": "印度", "PK": "巴基斯坦", "BD": "孟加拉國", "LK": "斯里蘭卡", "MM": "緬甸", "KH": "柬埔寨", "SG": "新加坡", "MY": "馬來西亞", "FR": "法國", "DE": "德國", "IT": "意大利", "ES": "西班牙", "PT": "葡萄牙", "NL": "荷蘭", "BE": "比利時", "AT": "奧地利", "CH": "瑞士", "PL": "波蘭", "CZ": "捷克", "GR": "希臘", "SE": "瑞典", "NO": "挪威", "DK": "丹麥", "FI": "芬蘭", "RU": "俄羅斯", "UA": "烏克蘭", "TR": "土耳其", "EG": "埃及", "MA": "摩洛哥", "DZ": "阿爾及利亞", "NG": "尼日利亞", "KE": "肯尼亞", "ZA": "南非", "ET": "埃塞俄比亞", "GH": "加納", "SA": "沙特阿拉伯", "AF": "阿富汗", "IR": "伊朗", "IQ": "伊拉克", "IL": "以色列", "AE": "阿聯酋", "QA": "卡塔爾", "GB": "英國", "IE": "愛爾蘭", "US": "美國", "CA": "加拿大", "MX": "墨西哥", "BR": "巴西", "AR": "阿根廷", "CL": "智利", "CO": "哥倫比亞", "PE": "秘魯", "AU": "澳大利亞", "NZ": "新西蘭", "FJ": "斐濟", "AD": "安道爾", "MV": "馬爾代夫"}, "es": {"JP": "Japón", "KR": "Corea del Sur", "CN": "China", "TW": "Taiwán", "MN": "Mongolia", "VN": "Vietnam", "TH": "Tailandia", "ID": "Indonesia", "PH": "Filipinas", "IN": "India", "PK": "Pakistán", "BD": "Bangladés", "LK": "Sri Lanka", "MM": "Myanmar", "KH": "Camboya", "SG": "Singapur", "MY": "Malasia", "FR": "Francia", "DE": "Alemania", "IT": "Italia", "ES": "España", "PT": "Portugal", "NL": "Países Bajos", "BE": "Bélgica", "AT": "Austria", "CH": "Suiza", "PL": "Polonia", "CZ": "Chequia", "GR": "Grecia", "SE": "Suecia", "NO": "Noruega", "DK": "Dinamarca", "FI": "Finlandia", "RU": "Rusia", "UA": "Ucrania", "TR": "Turquía", "EG": "Egipto", "MA": "Marruecos", "DZ": "Argelia", "NG": "Nigeria", "KE": "Kenia", "ZA": "Sudáfrica", "ET": "Etiopía", "GH": "Ghana", "SA": "Arabia Saudita", "AF": "Afganistán", "IR": "Irán", "IQ": "Irak", "IL": "Israel", "AE": "Emiratos Árabes Unidos", "QA": "Catar", "GB": "Reino Unido", "IE": "Irlanda", "US": "Estados Unidos", "CA": "Canadá", "MX": "México", "BR": "Brasil", "AR": "Argentina", "CL": "Chile", "CO": "Colombia", "PE": "Perú", "AU": "Australia", "NZ": "Nueva Zelanda", "FJ": "Fiyi", "AD": "Andorra", "MV": "Maldivas"}, "fr": {"JP": "Japon", "KR": "Corée du Sud", "CN": "Chine", "TW": "Taïwan", "MN": "Mongolie", "VN": "Vietnam", "TH": "Thaïlande", "ID": "Indonésie", "PH": "Philippines", "IN": "Inde", "PK": "Pakistan", "BD": "Bangladesh", "LK": "Sri Lanka", "MM": "Myanmar", "KH": "Cambodge", "SG": "Singapour", "MY": "Malaisie", "FR": "France", "DE": "Allemagne", "IT": "Italie", "ES": "Espagne", "PT": "Portugal", "NL": "Pays-Bas", "BE": "Belgique", "AT": "Autriche", "CH": "Suisse", "PL": "Pologne", "CZ": "Tchéquie", "GR": "Grèce", "SE": "Suède", "NO": "Norvège", "DK": "Danemark", "FI": "Finlande", "RU": "Russie", "UA": "Ukraine", "TR": "Turquie", "EG": "Égypte", "MA": "Maroc", "DZ": "Algérie", "NG": "Nigeria", "KE": "Kenya", "ZA": "Afrique du Sud", "ET": "Éthiopie", "GH": "Ghana", "SA": "Arabie saoudite", "AF": "Afghanistan", "IR": "Iran", "IQ": "Irak", "IL": "Israël", "AE": "Émirats arabes unis", "QA": "Qatar", "GB": "Royaume-Uni", "IE": "Irlande", "US": "États-Unis", "CA": "Canada", "MX": "Mexique", "BR": "Brésil", "AR": "Argentine", "CL": "Chili", "CO": "Colombie", "PE": "Pérou", "AU": "Australie", "NZ": "Nouvelle-Zélande", "FJ": "Fidji", "AD": "Andorre", "MV": "Maldives"}, "de": {"JP": "Japan", "KR": "Südkorea", "CN": "China", "TW": "Taiwan", "MN": "Mongolei", "VN": "Vietnam", "TH": "Thailand", "ID": "Indonesien", "PH": "Philippinen", "IN": "Indien", "PK": "Pakistan", "BD": "Bangladesch", "LK": "Sri Lanka", "MM": "Myanmar", "KH": "Kambodscha", "SG": "Singapur", "MY": "Malaysia", "FR": "Frankreich", "DE": "Deutschland", "IT": "Italien", "ES": "Spanien", "PT": "Portugal", "NL": "Niederlande", "BE": "Belgien", "AT": "Österreich", "CH": "Schweiz", "PL": "Polen", "CZ": "Tschechien", "GR": "Griechenland", "SE": "Schweden", "NO": "Norwegen", "DK": "Dänemark", "FI": "Finnland", "RU": "Russland", "UA": "Ukraine", "TR": "Türkei", "EG": "Ägypten", "MA": "Marokko", "DZ": "Algerien", "NG": "Nigeria", "KE": "Kenia", "ZA": "Südafrika", "ET": "Äthiopien", "GH": "Ghana", "SA": "Saudi-Arabien", "AF": "Afghanistan", "IR": "Iran", "IQ": "Irak", "IL": "Israel", "AE": "Vereinigte Arabische Emirate", "QA": "Katar", "GB": "Vereinigtes Königreich", "IE": "Irland", "US": "Vereinigte Staaten", "CA": "Kanada", "MX": "Mexiko", "BR": "Brasilien", "AR": "Argentinien", "CL": "Chile", "CO": "Kolumbien", "PE": "Peru", "AU": "Australien", "NZ": "Neuseeland", "FJ": "Fidschi", "AD": "Andorra", "MV": "Malediven"}, "pt": {"JP": "Japão", "KR": "Coreia do Sul", "CN": "China", "TW": "Taiwan", "MN": "Mongólia", "VN": "Vietname", "TH": "Tailândia", "ID": "Indonésia", "PH": "Filipinas", "IN": "Índia", "PK": "Paquistão", "BD": "Bangladexe", "LK": "Sri Lanca", "MM": "Mianmar", "KH": "Camboja", "SG": "Singapura", "MY": "Malásia", "FR": "França", "DE": "Alemanha", "IT": "Itália", "ES": "Espanha", "PT": "Portugal", "NL": "Países Baixos", "BE": "Bélgica", "AT": "Áustria", "CH": "Suíça", "PL": "Polónia", "CZ": "Chéquia", "GR": "Grécia", "SE": "Suécia", "NO": "Noruega", "DK": "Dinamarca", "FI": "Finlândia", "RU": "Rússia", "UA": "Ucrânia", "TR": "Turquia", "EG": "Egito", "MA": "Marrocos", "DZ": "Argélia", "NG": "Nigéria", "KE": "Quénia", "ZA": "África do Sul", "ET": "Etiópia", "GH": "Gana", "SA": "Arábia Saudita", "AF": "Afeganistão", "IR": "Irão", "IQ": "Iraque", "IL": "Israel", "AE": "Emirados Árabes Unidos", "QA": "Catar", "GB": "Reino Unido", "IE": "Irlanda", "US": "Estados Unidos", "CA": "Canadá", "MX": "México", "BR": "Brasil", "AR": "Argentina", "CL": "Chile", "CO": "Colômbia", "PE": "Peru", "AU": "Austrália", "NZ": "Nova Zelândia", "FJ": "Fiji", "AD": "Andorra", "MV": "Maldivas"}, "it": {"JP": "Giappone", "KR": "Corea del Sud", "CN": "Cina", "TW": "Taiwan", "MN": "Mongolia", "VN": "Vietnam", "TH": "Thailandia", "ID": "Indonesia", "PH": "Filippine", "IN": "India", "PK": "Pakistan", "BD": "Bangladesh", "LK": "Sri Lanka", "MM": "Myanmar", "KH": "Cambogia", "SG": "Singapore", "MY": "Malesia", "FR": "Francia", "DE": "Germania", "IT": "Italia", "ES": "Spagna", "PT": "Portogallo", "NL": "Paesi Bassi", "BE": "Belgio", "AT": "Austria", "CH": "Svizzera", "PL": "Polonia", "CZ": "Cechia", "GR": "Grecia", "SE": "Svezia", "NO": "Norvegia", "DK": "Danimarca", "FI": "Finlandia", "RU": "Russia", "UA": "Ucraina", "TR": "Turchia", "EG": "Egitto", "MA": "Marocco", "DZ": "Algeria", "NG": "Nigeria", "KE": "Kenya", "ZA": "Sudafrica", "ET": "Etiopia", "GH": "Ghana", "SA": "Arabia Saudita", "AF": "Afghanistan", "IR": "Iran", "IQ": "Iraq", "IL": "Israele", "AE": "Emirati Arabi Uniti", "QA": "Qatar", "GB": "Regno Unito", "IE": "Irlanda", "US": "Stati Uniti", "CA": "Canada", "MX": "Messico", "BR": "Brasile", "AR": "Argentina", "CL": "Cile", "CO": "Colombia", "PE": "Perù", "AU": "Australia", "NZ": "Nuova Zelanda", "FJ": "Figi", "AD": "Andorra", "MV": "Maldive"}};
const NODE_NAMES_I18N = {"ko": {"constitution": "일본국 헌법", "civil": "민법", "commercial": "상법·회사법", "criminal": "형법", "civilproc": "민사소송법", "crimproc": "형사소송법", "labor": "노동법", "consumer": "소비자법", "special": "특별법(저작권·개인정보 등)", "public": "공법(국가와 사람)", "private": "사법(사람과 사람)", "procedural": "절차법(절차)", "substantive": "실체법(권리와 의무)"}, "zh": {"constitution": "日本国宪法", "civil": "民法", "commercial": "商法·公司法", "criminal": "刑法", "civilproc": "民事诉讼法", "crimproc": "刑事诉讼法", "labor": "劳动法", "consumer": "消费者法", "special": "特别法（著作权·个人信息等）", "public": "公法（国家与人）", "private": "私法（人与人）", "procedural": "程序法（程序）", "substantive": "实体法（权利与义务）"}, "zht": {"constitution": "日本國憲法", "civil": "民法", "commercial": "商法·公司法", "criminal": "刑法", "civilproc": "民事訴訟法", "crimproc": "刑事訴訟法", "labor": "勞動法", "consumer": "消費者法", "special": "特別法（著作權·個人信息等）", "public": "公法（國家與人）", "private": "私法（人與人）", "procedural": "程序法（程序）", "substantive": "實體法（權利與義務）"}, "es": {"constitution": "Constitución", "civil": "Código Civil", "commercial": "Comercio / Sociedades", "criminal": "Código Penal", "civilproc": "Código de Procedimiento Civil", "crimproc": "Código de Procedimiento Penal", "labor": "Leyes laborales", "consumer": "Leyes del consumidor", "special": "Leyes especiales", "public": "Derecho público", "private": "Derecho privado", "procedural": "Procesal", "substantive": "Sustantivo"}, "fr": {"constitution": "Constitution", "civil": "Code civil", "commercial": "Commerce / Sociétés", "criminal": "Code pénal", "civilproc": "Code de procédure civile", "crimproc": "Code de procédure pénale", "labor": "Lois du travail", "consumer": "Lois de la consommation", "special": "Lois spéciales", "public": "Droit public", "private": "Droit privé", "procedural": "Procédural", "substantive": "Substantiel"}, "de": {"constitution": "Verfassung", "civil": "Bürgerliches Gesetzbuch", "commercial": "Handels- / Gesellschaftsrecht", "criminal": "Strafgesetzbuch", "civilproc": "Zivilprozessordnung", "crimproc": "Strafprozessordnung", "labor": "Arbeitsgesetze", "consumer": "Verbrauchergesetze", "special": "Sondergesetze", "public": "Öffentliches Recht", "private": "Privatrecht", "procedural": "Verfahrensrecht", "substantive": "Materielles Recht"}, "pt": {"constitution": "Constituição", "civil": "Código Civil", "commercial": "Comércio / Sociedades", "criminal": "Código Penal", "civilproc": "Código de Processo Civil", "crimproc": "Código de Processo Penal", "labor": "Leis laborais", "consumer": "Leis do consumidor", "special": "Leis especiais", "public": "Direito público", "private": "Direito privado", "procedural": "Processual", "substantive": "Substantivo"}, "it": {"constitution": "Costituzione", "civil": "Codice civile", "commercial": "Commercio / Società", "criminal": "Codice penale", "civilproc": "Codice di procedura civile", "crimproc": "Codice di procedura penale", "labor": "Leggi sul lavoro", "consumer": "Leggi dei consumatori", "special": "Leggi speciali", "public": "Diritto pubblico", "private": "Diritto privato", "procedural": "Procedurale", "substantive": "Sostanziale"}};
const LISTED_I18N = {"ko": "수록분", "zh": "所列", "zht": "所列", "es": "listados", "fr": "listés", "de": "aufgeführt", "pt": "listados", "it": "elencati"};
function renderMap(){
  const W = 800, H = 480;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img">
    <rect x="8" y="8" width="${W-16}" height="${H-16}" rx="14" fill="#FBF7EC"/>
    <line x1="${W/2}" y1="30" x2="${W/2}" y2="${H-40}" stroke="#D8CFBB" stroke-width="1.6" stroke-dasharray="5 5"/>
    <line x1="30" y1="${H/2+16}" x2="${W-30}" y2="${H/2+16}" stroke="#D8CFBB" stroke-width="1.6" stroke-dasharray="5 5"/>
    <text x="26" y="34" font-size="13" font-weight="700" fill="#4A5265">${LANG==="ja"?"公法（国と人）":(NODE_NAMES_I18N[LANG]?NODE_NAMES_I18N[LANG].public:"Public law")}</text>
    <text x="${W-26}" y="34" font-size="13" font-weight="700" fill="#4A5265" text-anchor="end">${LANG==="ja"?"私法（人と人）":(NODE_NAMES_I18N[LANG]?NODE_NAMES_I18N[LANG].private:"Private law")}</text>
    <text x="26" y="${H-14}" font-size="13" font-weight="700" fill="#4A5265">${LANG==="ja"?"手続法（手順）":(NODE_NAMES_I18N[LANG]?NODE_NAMES_I18N[LANG].procedural:"Procedural")}</text>
    <text x="${W-26}" y="${H-14}" font-size="13" font-weight="700" fill="#4A5265" text-anchor="end">${LANG==="ja"?"実体法（権利と義務）":(NODE_NAMES_I18N[LANG]?NODE_NAMES_I18N[LANG].substantive:"Substantive")}</text>`;
  const links = [["constitution","civil"],["constitution","criminal"],["civil","civilproc"],["criminal","crimproc"],["civil","commercial"],["civil","consumer"],["civil","labor"],["commercial","labor"],["civil","special"]];
  const pos = {}; NODES.forEach(n => pos[n.id] = n);
  links.forEach(([a,b]) => { s += `<line x1="${pos[a].x}" y1="${pos[a].y}" x2="${pos[b].x}" y2="${pos[b].y}" stroke="#C9B98F" stroke-width="2"/>`; });
  NODES.forEach(n => {
    const fill = n.id === "constitution" ? "#1E2A44" : (n.kind.includes("proc") ? "#EFE7D6" : "#FFFFFF");
    const tc = n.id === "constitution" ? "#F6F1E7" : "#1D2433";
    const lbl = LANG==="ja" ? n.ja : ((NODE_NAMES_I18N[LANG] && NODE_NAMES_I18N[LANG][n.id]) || n.en);
    const unit = LANG==="ja" ? 1.0 : 0.54;
    const fs = Math.min(14.5, (n.w-14) / Math.max(1, lbl.length * unit));
    s += `<g data-node="${n.id}" style="cursor:pointer"><rect x="${n.x-n.w/2}" y="${n.y-27}" width="${n.w}" height="54" rx="12" fill="${fill}" stroke="#B8862B" stroke-width="1.8"/><text x="${n.x}" y="${n.y+5}" font-size="${fs.toFixed(1)}" font-weight="700" fill="${tc}" text-anchor="middle">${lbl}</text></g>`;
  });
  s += "</svg>";
  $("#mapSvg").innerHTML = s;
  document.querySelectorAll("[data-node]").forEach(g => g.onclick = () => nodeTap(g.dataset.node));
}
function nodeTap(id){
  const n = NODES.find(x => x.id === id); if(!n) return;
  let cards;
  if(n.lawKey === "__special") cards = CARDS.filter(c => !["民法","刑法","憲法","商法","民事訴訟法","刑事訴訟法"].some(k => c.law.includes(k)) && !c.law.includes("労働") && !c.law.includes("消費者"));
  else cards = CARDS.filter(c => c.law.includes(n.lawKey));
  const box = $("#nodeInfo"); box.classList.add("on");
  box.innerHTML = `<b>${LANG==="ja" ? n.ja : n.en}</b> — ${cards.length} ${T().cards}<br><span style="color:var(--ink2);font-size:13px">${cards.map(c => pick(c.title)).join(" / ")}</span>`;
  const btn = document.createElement("button"); btn.textContent = T().nodeCards;
  btn.onclick = () => { sceneFilter = "all"; query = ""; $("#q").value = ""; renderChips(); renderWall(); document.querySelector('[data-view="wall"]').click(); if(cards[0]) openCard(cards[0].id); };
  box.appendChild(document.createElement("br")); box.appendChild(btn);
}
/* ---------- world map ---------- */
function renderWorld(){
  const W = 800, H = 400;
  const px = lon => (lon + 180) / 360 * W, py = lat => (85 - lat) / 170 * H;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img"><rect width="${W}" height="${H}" rx="12" fill="#101E33"/>`;
  for(let lon = -150; lon <= 150; lon += 30) s += `<line x1="${px(lon)}" y1="0" x2="${px(lon)}" y2="${H}" stroke="#22344F" stroke-width="1"/>`;
  for(let lat = -60; lat <= 60; lat += 30) s += `<line x1="0" y1="${py(lat)}" x2="${W}" y2="${py(lat)}" stroke="#22344F" stroke-width="1"/>`;
  WORLD_COUNTRIES.forEach(([code, ja, en, lon, lat, fam]) => {
    const col = FAMILIES.find(f => f.id === fam).color;
    s += `<g><circle cx="${px(lon)}" cy="${py(lat)}" r="5.2" fill="${col}" stroke="#F6F1E7" stroke-width="1.1"><title>${(WORLD_NAMES_I18N[LANG] && WORLD_NAMES_I18N[LANG][code]) || (LANG==="ja" ? ja : en)}</title></circle></g>`;
  });
  s += "</svg>";
  $("#worldSvg").innerHTML = s;
  const grid = $("#famGrid"); grid.innerHTML = "";
  const famName = f => T()["fam" + f[0].toUpperCase() + f.slice(1)];
  FAMILIES.forEach(f => {
    const cs = WORLD_COUNTRIES.filter(c => c[5] === f.id);
    const d = document.createElement("div"); d.className = "fam";
    d.innerHTML = `<h3><span style="color:${f.color}">●</span> ${famName(f.id)}</h3><div class="n">${cs.length} ${T().countries}（${LANG==="ja"?"掲載分":(LISTED_I18N[LANG]||"listed")}）</div><div class="cs">${cs.map(c => `<b>${(WORLD_NAMES_I18N[LANG] && WORLD_NAMES_I18N[LANG][c[0]]) || (LANG==="ja" ? c[1] : c[2])}</b>`).join(" ")}</div>`;
    grid.appendChild(d);
  });
}

/* TRAVEL-MERGE: travel entry rules (visa/passport/entry/insurance/driving) homed in LAW.
   Data: TRAVEL_LAW in data.js. Rendered inside the World tab under the legal-family grid. */
const TRAVEL_UI = {
  ja:{t:"旅の入国ルール（日本の旅券・観光）",sub:"ビザ・旅券・入国手続き・保険・運転は国ごとに違う。ここは世界の法家族の下に置いた、国別の入口ルール。",visa:"ビザ",passport:"旅券の残存期間",entry:"入国手続き",insurance:"海外旅行保険",driving:"運転",regions:"地域で違うルール",src:"出典（公式）"},
  en:{t:"Entry rules for travel (Japanese passport, tourism)",sub:"Visas, passports, entry procedures, insurance and driving differ by country. Country-by-country entry rules, placed under the legal families of the world.",visa:"Visa",passport:"Passport validity",entry:"Entry procedures",insurance:"Travel insurance",driving:"Driving",regions:"Rules that differ by region",src:"Sources (official)"},
  ko:{t:"여행 입국 규칙 (일본 여권·관광)",sub:"비자·여권·입국 절차·보험·운전은 나라마다 다르다.",visa:"비자",passport:"여권 유효기간",entry:"입국 절차",insurance:"여행 보험",driving:"운전",regions:"지역별로 다른 규칙",src:"출처 (공식)"},
  es:{t:"Reglas de entrada (pasaporte japonés, turismo)",sub:"Visados, pasaportes, trámites, seguros y conducción varían por país.",visa:"Visado",passport:"Validez del pasaporte",entry:"Trámites de entrada",insurance:"Seguro de viaje",driving:"Conducción",regions:"Reglas por región",src:"Fuentes (oficiales)"},
  fr:{t:"Règles d'entrée (passeport japonais, tourisme)",sub:"Visas, passeports, formalités, assurance et conduite varient selon le pays.",visa:"Visa",passport:"Validité du passeport",entry:"Formalités d'entrée",insurance:"Assurance voyage",driving:"Conduite",regions:"Règles par région",src:"Sources (officielles)"},
  zh:{t:"旅行入境规则（日本护照·观光）",sub:"签证、护照、入境手续、保险和驾驶规则因国家而异。",visa:"签证",passport:"护照有效期",entry:"入境手续",insurance:"旅行保险",driving:"驾驶",regions:"各地区不同的规则",src:"来源（官方）"},
  zht:{t:"旅行入境規則（日本護照·觀光）",sub:"簽證、護照、入境手續、保險和駕駛規則因國家而異。",visa:"簽證",passport:"護照效期",entry:"入境手續",insurance:"旅行保險",driving:"駕駛",regions:"各地區不同的規則",src:"來源（官方）"},
  pt:{t:"Regras de entrada (passaporte japonês, turismo)",sub:"Vistos, passaportes, trámites, seguros e condução variam por país.",visa:"Visto",passport:"Validade do passaporte",entry:"Trâmites de entrada",insurance:"Seguro de viagem",driving:"Condução",regions:"Regras por região",src:"Fontes (oficiais)"},
  de:{t:"Einreiseregeln (japanischer Pass, Tourismus)",sub:"Visa, Pässe, Verfahren, Versicherung und Fahren unterscheiden sich je Land.",visa:"Visum",passport:"Passgültigkeit",entry:"Einreiseverfahren",insurance:"Reiseversicherung",driving:"Fahren",regions:"Regeln nach Region",src:"Quellen (offiziell)"},
  it:{t:"Regole di ingresso (passaporto giapponese, turismo)",sub:"Visti, passaporti, procedure, assicurazione e guida variano per paese.",visa:"Visto",passport:"Validità del passaporto",entry:"Procedure di ingresso",insurance:"Assicurazione di viaggio",driving:"Guida",regions:"Regole per regione",src:"Fonti (ufficiali)"}
};
const TRAVEL_NAMES = {JP:{ja:"日本",en:"Japan",ko:"일본",zh:"日本",zht:"日本",es:"Japón",fr:"Japon",de:"Japan",pt:"Japão",it:"Giappone"},US:{ja:"アメリカ",en:"United States",ko:"미국",zh:"美国",zht:"美國",es:"Estados Unidos",fr:"États-Unis",de:"Vereinigte Staaten",pt:"Estados Unidos",it:"Stati Uniti"},CA:{ja:"カナダ",en:"Canada",ko:"캐나다",zh:"加拿大",zht:"加拿大",es:"Canadá",fr:"Canada",de:"Kanada",pt:"Canadá",it:"Canada"},GB:{ja:"イギリス",en:"United Kingdom",ko:"영국",zh:"英国",zht:"英國",es:"Reino Unido",fr:"Royaume-Uni",de:"Vereinigtes Königreich",pt:"Reino Unido",it:"Regno Unito"},FR:{ja:"フランス",en:"France",ko:"프랑스",zh:"法国",zht:"法國",es:"Francia",fr:"France",de:"Frankreich",pt:"França",it:"Francia"},DE:{ja:"ドイツ",en:"Germany",ko:"독일",zh:"德国",zht:"德國",es:"Alemania",fr:"Allemagne",de:"Deutschland",pt:"Alemanha",it:"Germania"},ES:{ja:"スペイン",en:"Spain",ko:"스페인",zh:"西班牙",zht:"西班牙",es:"España",fr:"Espagne",de:"Spanien",pt:"Espanha",it:"Spagna"},IT:{ja:"イタリア",en:"Italy",ko:"이탈리아",zh:"意大利",zht:"意大利",es:"Italia",fr:"Italie",de:"Italien",pt:"Itália",it:"Italia"},KR:{ja:"韓国",en:"South Korea",ko:"한국",zh:"韩国",zht:"韓國",es:"Corea del Sur",fr:"Corée du Sud",de:"Südkorea",pt:"Coreia do Sul",it:"Corea del Sud"},CN:{ja:"中国",en:"China",ko:"중국",zh:"中国",zht:"中國",es:"China",fr:"Chine",de:"China",pt:"China",it:"Cina"},TW:{ja:"台湾",en:"Taiwan",ko:"대만",zh:"台湾",zht:"台灣",es:"Taiwán",fr:"Taïwan",de:"Taiwan",pt:"Taiwan",it:"Taiwan"},BR:{ja:"ブラジル",en:"Brazil",ko:"브라질",zh:"巴西",zht:"巴西",es:"Brasil",fr:"Brésil",de:"Brasilien",pt:"Brasil",it:"Brasile"}};
let travelCtry = null;
function renderTravelLaw(){
  const box = document.getElementById("travelLaw");
  if(!box || typeof TRAVEL_LAW === "undefined") return;
  const U = TRAVEL_UI[LANG] || TRAVEL_UI.en;
  const L = o => (o && (o[LANG] || o.en || o.ja)) || "";
  const ccs = Object.keys(TRAVEL_LAW.countries);
  if(!travelCtry || !TRAVEL_LAW.countries[travelCtry]) travelCtry = (typeof CTRY !== "undefined" && TRAVEL_LAW.countries[CTRY]) ? CTRY : "JP";
  let h = '<div style="margin-top:26px"><h3 style="font-size:17px;margin-bottom:4px">' + U.t + '</h3>'
    + '<p style="font-size:13px;color:var(--ink2);max-width:760px">' + U.sub + '</p>'
    + '<p style="font-size:12.5px;color:var(--ink2);max-width:760px">' + L(TRAVEL_LAW.assumption) + '</p>'
    + '<div class="chips" style="margin:10px 0">';
  ccs.forEach(cc => { h += '<button type="button" class="chip' + (cc === travelCtry ? ' on' : '') + '" data-tcc="' + cc + '">' + (TRAVEL_NAMES[cc][LANG] || TRAVEL_NAMES[cc].en) + '</button>'; });
  h += '</div>';
  const c = TRAVEL_LAW.countries[travelCtry];
  const row = (k, v) => '<div style="display:grid;grid-template-columns:110px 1fr;gap:8px;padding:7px 0;border-top:1px solid var(--line)"><b style="font-size:13px">' + k + '</b><p style="font-size:13.5px;margin:0">' + v + '</p></div>';
  h += '<div class="fam" style="max-width:820px">' + row(U.visa, L(c.visa)) + row(U.passport, L(c.passport)) + row(U.entry, L(c.entry)) + row(U.insurance, L(c.insurance)) + row(U.driving, L(c.driving));
  h += '<p style="font-size:12px;color:var(--ink2);margin-top:8px">' + U.src + ': ' + c.sources.map(u => '<a href="' + u + '" target="_blank" rel="noopener">' + u.replace("https://", "").split("/")[0] + '</a>').join(' / ') + '</p></div>';
  const regs = (TRAVEL_LAW.regions || {})[travelCtry] || [];
  if(regs.length){
    h += '<h4 style="font-size:14.5px;margin:16px 0 6px">' + U.regions + '</h4>';
    regs.forEach(r => { h += '<div class="fam" style="max-width:820px;margin-bottom:8px"><b>' + (r.name[LANG] || r.name.en) + '</b><p style="font-size:13.5px;margin:4px 0 0">' + L(r.lawDelta) + '</p>' + (r.override && r.override.visa ? '<p style="font-size:13.5px;margin:4px 0 0"><b>' + U.visa + '</b>: ' + L(r.override.visa) + '</p>' : '') + (r.override && r.override.driving ? '<p style="font-size:13.5px;margin:4px 0 0"><b>' + U.driving + '</b>: ' + L(r.override.driving) + '</p>' : '') + '</div>'; });
  }
  h += '</div>';
  box.innerHTML = h;
  box.querySelectorAll("[data-tcc]").forEach(b => b.addEventListener("click", () => { travelCtry = b.dataset.tcc; renderTravelLaw(); }));
}

/* ---------- study quiz ---------- */
let learned = new Set(JSON.parse(localStorage.getItem("law-learned") || "[]"));
let review = new Set(JSON.parse(localStorage.getItem("law-review") || "[]"));
let quizQueue = [], quizIdx = 0, quizMode = "all";
function shuffle(a){ for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function renderStudy(reset){
  if(reset || !quizQueue.length){
    const pool = quizMode === "review" ? CARDS.filter(c => review.has(c.id)) : CARDS;
    quizQueue = shuffle([...(pool.length ? pool : CARDS)]); quizIdx = 0;
  }
  $("#prog").textContent = `${T().progress}: ${T().learned} ${learned.size} / ${CARDS.length} · ${T().review} ${review.size}`;
  const box = $("#quiz");
  if(quizIdx >= quizQueue.length){ box.innerHTML = `<p class="q">${T().quizDone}</p><div class="nav"><button id="qAgain">${T().next}</button><button class="sub" id="qReview">${T().review}</button></div>`;
    $("#qAgain").onclick = () => { quizMode = "all"; renderStudy(true); };
    $("#qReview").onclick = () => { quizMode = "review"; renderStudy(true); };
    return; }
  const c = quizQueue[quizIdx];
  const wrongs = shuffle(CARDS.filter(x => x.id !== c.id)).slice(0, 3);
  const opts = shuffle([c, ...wrongs]);
  box.innerHTML = `${tileArt(c)}<p class="q" style="margin-top:10px">${pick(c.story)}</p><p style="font-weight:700;margin-bottom:10px">${T().qPrompt}</p><div class="opts">${opts.map(o => `<button data-opt="${o.id}">${pick(o.lawName)} ${pick(o.articleLabel)} — ${pick(o.title)}</button>`).join("")}</div><div class="fb" id="qfb"></div><div class="nav"><button id="qNext" style="display:none">${T().next}</button><button class="sub" id="qLearn">${T().markLearned}</button></div>`;
  box.querySelectorAll("[data-opt]").forEach(b => b.onclick = () => {
    const ok = b.dataset.opt === c.id;
    b.classList.add(ok ? "ok" : "ng");
    box.querySelectorAll("[data-opt]").forEach(x => { x.disabled = true; if(x.dataset.opt === c.id) x.classList.add("ok"); });
    const fb = $("#qfb"); fb.classList.add("on");
    fb.innerHTML = ok ? `${T().correct} ${pick(c.lawName)} ${pick(c.articleLabel)}` : `${T().wrong}: ${pick(c.lawName)} ${pick(c.articleLabel)} — ${pick(c.one)}`;
    if(!ok){ review.add(c.id); } else { review.delete(c.id); learned.add(c.id); }
    saveStudy(); $("#qNext").style.display = "";
  });
  $("#qNext").onclick = () => { quizIdx++; renderStudy(false); };
  $("#qLearn").onclick = () => { learned.add(c.id); review.delete(c.id); saveStudy(); quizIdx++; renderStudy(false); };
}
function saveStudy(){ localStorage.setItem("law-learned", JSON.stringify([...learned])); localStorage.setItem("law-review", JSON.stringify([...review])); $("#prog").textContent = `${T().progress}: ${T().learned} ${learned.size} / ${CARDS.length} · ${T().review} ${review.size}`; }
/* ---------- selectors ---------- */
const langSel = $("#langSel"), ctrySel = $("#ctrySel");
LANGS.forEach(l => { const o = document.createElement("option"); o.value = l; o.textContent = LANG_NAMES[l]; langSel.appendChild(o); });
COUNTRIES.forEach(c => { const o = document.createElement("option"); o.value = c; o.textContent = (COUNTRY_NAMES.en[c] || c); ctrySel.appendChild(o); });
langSel.value = LANG; ctrySel.value = CTRY;
langSel.onchange = () => { LANG = langSel.value; localStorage.setItem("law-lang", LANG); CTRY = HOME_COUNTRY[LANG] || CTRY; localStorage.setItem("law-ctry", CTRY); ctrySel.value = CTRY; applyI18n(); };
ctrySel.onchange = () => { CTRY = ctrySel.value; localStorage.setItem("law-ctry", CTRY); };
applyI18n();

/* universe-deeplink receiver (2026-12-24): ?card=law-<id> opens that card's detail. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var local = id.replace(/^law-/, '');
  var n = 0, t = setInterval(function () {
    n++;
    try {
      if (typeof openCard === 'function') { clearInterval(t); openCard(local); return; }
    } catch (e) {}
    if (n > 30) clearInterval(t);
  }, 400);
})();

/* deeplink section scroll (2026-12-24): when a deeplink carries &sec=view
   (the questions entrance, whose answer is the legal-studies viewpoint of
   the card), scroll that section into view once, right after the sheet
   opens. Later user scrolling is never touched. */
(function () {
  var sec = new URLSearchParams(location.search).get('sec');
  if (sec !== 'view') return;
    function landOn(el) {
    var p = el, sc = null;
    while (p && p !== document.body) { var cs = getComputedStyle(p); if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && p.scrollHeight > p.clientHeight) { sc = p; break; } p = p.parentElement; }
    var r = el.getBoundingClientRect();
    if (sc) sc.scrollTop += r.top - 12; else window.scrollBy(0, r.top - 12);
  }
  var n = 0, t = setInterval(function () {
    n++;
    try {
      var sheet = document.getElementById('sheet');
      if (sheet) {
        var label = (typeof T === 'function' && T().view) || '';
        var blks = sheet.querySelectorAll('.blk');
        for (var i = 0; i < blks.length; i++) {
          var h = blks[i].querySelector('h4');
          if (h && label && h.textContent.trim() === label) {
            var el = blks[i];
            /* re-assert during the short landing window until the section
               sits stably in view; then stop forever */
            var r = el.getBoundingClientRect();
            if (r.top >= -40 && r.top < innerHeight * 0.75 && r.bottom > 0 && n > 3) { clearInterval(t); return; }
            landOn(el);
            return;
          }
        }
      }
    } catch (e) {}
    if (n > 60) clearInterval(t);
  }, 400);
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
  var ROOM = 'LAW';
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
