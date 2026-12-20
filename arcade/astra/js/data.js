/* Astra — data.js
 * Data-driven definitions (Type Object style): star catalog (real astronomy
 * data, ID-anchored), constellations, request templates, i18n dictionary.
 * Star coordinates: J2000 RA (hours) / Dec (degrees), visual magnitude.
 * Star names per language use real published names where they exist
 * (e.g. Chinese traditional star names); otherwise the international name.
 */
"use strict";

/* ---------- Star catalog (real data) ---------- */
/* id, raH, decDeg, mag, constellationId */
const STARS = [
  { id: "sirius",     ra: 6.7522,  dec: -16.7161, mag: -1.46, con: "canis-major" },
  { id: "betelgeuse", ra: 5.9194,  dec:   7.4070, mag:  0.42, con: "orion" },
  { id: "rigel",      ra: 5.2423,  dec:  -8.2016, mag:  0.13, con: "orion" },
  { id: "procyon",    ra: 7.6550,  dec:   5.2250, mag:  0.34, con: "canis-minor" },
  { id: "capella",    ra: 5.2782,  dec:  45.9980, mag:  0.08, con: "auriga" },
  { id: "aldebaran",  ra: 4.5987,  dec:  16.5093, mag:  0.86, con: "taurus" },
  { id: "pollux",     ra: 7.7553,  dec:  28.0262, mag:  1.14, con: "gemini" },
  { id: "regulus",    ra: 10.1395, dec:  11.9672, mag:  1.35, con: "leo" },
  { id: "altair",     ra: 19.8464, dec:   8.8683, mag:  0.76, con: "aquila" },
  { id: "vega",       ra: 18.6156, dec:  38.7837, mag:  0.03, con: "lyra" },
  { id: "deneb",      ra: 20.6905, dec:  45.2803, mag:  1.25, con: "cygnus" },
  { id: "antares",    ra: 16.4901, dec: -26.4320, mag:  0.96, con: "scorpius" },
];

/* Real star names per language (published names; zh/zht use the traditional
 * Chinese star names, which are the real historical names of these stars). */
const STAR_NAMES = {
  ja:  { sirius:"シリウス", betelgeuse:"ベテルギウス", rigel:"リゲル", procyon:"プロキオン", capella:"カペラ", aldebaran:"アルデバラン", pollux:"ポルックス", regulus:"レグルス", altair:"アルタイル", vega:"ベガ", deneb:"デネブ", antares:"アンタレス" },
  en:  { sirius:"Sirius", betelgeuse:"Betelgeuse", rigel:"Rigel", procyon:"Procyon", capella:"Capella", aldebaran:"Aldebaran", pollux:"Pollux", regulus:"Regulus", altair:"Altair", vega:"Vega", deneb:"Deneb", antares:"Antares" },
  ko:  { sirius:"시리우스", betelgeuse:"베텔게우스", rigel:"리겔", procyon:"프로키온", capella:"카펠라", aldebaran:"알데바란", pollux:"폴룩스", regulus:"레굴루스", altair:"알타이르", vega:"베가", deneb:"데네브", antares:"안타레스" },
  es:  { sirius:"Sirio", betelgeuse:"Betelgeuse", rigel:"Rigel", procyon:"Proción", capella:"Capella", aldebaran:"Aldebarán", pollux:"Pólux", regulus:"Régulo", altair:"Altair", vega:"Vega", deneb:"Deneb", antares:"Antares" },
  fr:  { sirius:"Sirius", betelgeuse:"Bételgeuse", rigel:"Rigel", procyon:"Procyon", capella:"Capella", aldebaran:"Aldébaran", pollux:"Pollux", regulus:"Régulus", altair:"Altaïr", vega:"Véga", deneb:"Deneb", antares:"Antarès" },
  zh:  { sirius:"天狼星", betelgeuse:"参宿四", rigel:"参宿七", procyon:"南河三", capella:"五车二", aldebaran:"毕宿五", pollux:"北河三", regulus:"轩辕十四", altair:"河鼓二", vega:"织女星", deneb:"天津四", antares:"心宿二" },
  zht: { sirius:"天狼星", betelgeuse:"參宿四", rigel:"參宿七", procyon:"南河三", capella:"五車二", aldebaran:"畢宿五", pollux:"北河三", regulus:"軒轅十四", altair:"河鼓二", vega:"織女星", deneb:"天津四", antares:"心宿二" },
  pt:  { sirius:"Sírius", betelgeuse:"Betelgeuse", rigel:"Rigel", procyon:"Prócion", capella:"Capella", aldebaran:"Aldebarã", pollux:"Pólux", regulus:"Régulo", altair:"Altair", vega:"Vega", deneb:"Deneb", antares:"Antares" },
  de:  { sirius:"Sirius", betelgeuse:"Beteigeuze", rigel:"Rigel", procyon:"Prokyon", capella:"Capella", aldebaran:"Aldebaran", pollux:"Pollux", regulus:"Regulus", altair:"Altair", vega:"Wega", deneb:"Deneb", antares:"Antares" },
  it:  { sirius:"Sirio", betelgeuse:"Betelgeuse", rigel:"Rigel", procyon:"Procione", capella:"Capella", aldebaran:"Aldebaran", pollux:"Polluce", regulus:"Regolo", altair:"Altair", vega:"Vega", deneb:"Deneb", antares:"Antares" },
};

const CONSTELLATIONS = {
  ja:  { "canis-major":"おおいぬ座", "canis-minor":"こいぬ座", orion:"オリオン座", auriga:"ぎょしゃ座", taurus:"おうし座", gemini:"ふたご座", leo:"しし座", aquila:"わし座", lyra:"こと座", cygnus:"はくちょう座", scorpius:"さそり座" },
  en:  { "canis-major":"Canis Major", "canis-minor":"Canis Minor", orion:"Orion", auriga:"Auriga", taurus:"Taurus", gemini:"Gemini", leo:"Leo", aquila:"Aquila", lyra:"Lyra", cygnus:"Cygnus", scorpius:"Scorpius" },
  ko:  { "canis-major":"큰개자리", "canis-minor":"작은개자리", orion:"오리온자리", auriga:"마차부자리", taurus:"황소자리", gemini:"쌍둥이자리", leo:"사자자리", aquila:"독수리자리", lyra:"거문고자리", cygnus:"백조자리", scorpius:"전갈자리" },
  es:  { "canis-major":"Can Mayor", "canis-minor":"Can Menor", orion:"Orión", auriga:"Auriga", taurus:"Tauro", gemini:"Géminis", leo:"Leo", aquila:"Águila", lyra:"Lira", cygnus:"Cisne", scorpius:"Escorpio" },
  fr:  { "canis-major":"Grand Chien", "canis-minor":"Petit Chien", orion:"Orion", auriga:"Cocher", taurus:"Taureau", gemini:"Gémeaux", leo:"Lion", aquila:"Aigle", lyra:"Lyre", cygnus:"Cygne", scorpius:"Scorpion" },
  zh:  { "canis-major":"大犬座", "canis-minor":"小犬座", orion:"猎户座", auriga:"御夫座", taurus:"金牛座", gemini:"双子座", leo:"狮子座", aquila:"天鹰座", lyra:"天琴座", cygnus:"天鹅座", scorpius:"天蝎座" },
  zht: { "canis-major":"大犬座", "canis-minor":"小犬座", orion:"獵戶座", auriga:"御夫座", taurus:"金牛座", gemini:"雙子座", leo:"獅子座", aquila:"天鷹座", lyra:"天琴座", cygnus:"天鵝座", scorpius:"天蠍座" },
  pt:  { "canis-major":"Cão Maior", "canis-minor":"Cão Menor", orion:"Órion", auriga:"Cocheiro", taurus:"Touro", gemini:"Gêmeos", leo:"Leão", aquila:"Águia", lyra:"Lira", cygnus:"Cisne", scorpius:"Escorpião" },
  de:  { "canis-major":"Großer Hund", "canis-minor":"Kleiner Hund", orion:"Orion", auriga:"Fuhrmann", taurus:"Stier", gemini:"Zwillinge", leo:"Löwe", aquila:"Adler", lyra:"Leier", cygnus:"Schwan", scorpius:"Skorpion" },
  it:  { "canis-major":"Cane Maggiore", "canis-minor":"Cane Minore", orion:"Orione", auriga:"Auriga", taurus:"Toro", gemini:"Gemelli", leo:"Leone", aquila:"Aquila", lyra:"Lira", cygnus:"Cigno", scorpius:"Scorpione" },
};

/* Name candidates per star. ja / en are authored poetic names. The other
 * eight languages are DERIVED at load time from the real catalog data in
 * this file (see the A20-3 block below NAME_CANDIDATES): no machine
 * translation is invented — every derived candidate is a real published
 * star or constellation name taken from STAR_NAMES / CONSTELLATIONS. */
const NAME_CANDIDATES = {
  sirius:     { ja:["ともしび","蒼の番人","冬の扉","いちばん星"], en:["Firstlight","Bluekeeper","Wintergate","Brightcompanion"] },
  betelgeuse: { ja:["赤い肩","ゆっくり灯","翁の星","冬の大腕"], en:["Redshoulder","Slowlantern","Elderstar","Winterarm"] },
  rigel:      { ja:["蒼い足もと","川の源","静かな番人","雪あかり"], en:["Bluefoot","Riversource","Quietguard","Snowgleam"] },
  procyon:    { ja:["先ぶれ","小さな番犬","夜明けの前","銀の鈴"], en:["Forerunner","Littlewatchdog","Beforedawn","Silverbell"] },
  capella:    { ja:["金の鈴","山羊の角","北の灯台","五つの車"], en:["Goldenbell","Goathorn","Northlight","Fivewheels"] },
  aldebaran:  { ja:["追いかける者","牛の赤い目","夕焼け星","道しるべ"], en:["Thefollower","Redeye","Emberstar","Waymark"] },
  pollux:     { ja:["双子の兄","金の頭","並んだ灯","川辺の星"], en:["Goldenhead","Twinlantern","Sidebyside","Riverstar"] },
  regulus:    { ja:["小さな王","獅子の心","春の王冠","まっすぐな星"], en:["Littleking","Lionheart","Springcrown","Truestar"] },
  altair:     { ja:["川を渡る者","彦星の灯","速い翼","夏の橋"], en:["Rivercrosser","Swiftwing","Summerbridge","Ferrylight"] },
  vega:       { ja:["織る人","琴の音","七夕の灯","落ちる鷲"], en:["Theweaver","Lyrequest","Midsummerlamp","Fallingflight"] },
  deneb:      { ja:["尾の星","白鳥の灯","遠い港","北の十字"], en:["Tailstar","Swanlamp","Farharbor","Northcross"] },
  antares:    { ja:["赤い心","蠍の火","夏の心臓","ライバル星"], en:["Redheart","Scorpionfire","Summerheart","Rivalstar"] },
};

/* A20-3 (2026-12-20, adopted in the weekly audit): name candidates for the
 * remaining eight languages, derived ONLY from the real catalog data above
 * — per star and language: (1) the star's own real published name,
 * (2) its constellation's real published name, (3)+(4) the real names of
 * the two nearest catalog stars by true angular distance (J2000 RA/Dec).
 * No new translation is created; NAME_CANDIDATE_SOURCES records the
 * provenance of every derived candidate so a probe can verify each one
 * exists verbatim in STAR_NAMES / CONSTELLATIONS. */
const NAME_CANDIDATE_SOURCES = {};
(function deriveNameCandidates() {
  const DERIVED_LANGS = ["ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  const rad = Math.PI / 180;
  function angDist(a, b) {
    const ra1 = a.ra * 15 * rad, ra2 = b.ra * 15 * rad;
    const d1 = a.dec * rad, d2 = b.dec * rad;
    const c = Math.sin(d1) * Math.sin(d2) + Math.cos(d1) * Math.cos(d2) * Math.cos(ra1 - ra2);
    return Math.acos(Math.min(1, Math.max(-1, c)));
  }
  for (const star of STARS) {
    const byDist = STARS.filter(s => s.id !== star.id)
      .map(s => ({ id: s.id, d: angDist(star, s) }))
      .sort((x, y) => x.d - y.d);
    NAME_CANDIDATE_SOURCES[star.id] = {};
    for (const lang of DERIVED_LANGS) {
      if (NAME_CANDIDATES[star.id][lang]) continue;
      const picks = [
        { text: STAR_NAMES[lang][star.id], from: "real-name" },
        { text: CONSTELLATIONS[lang][star.con], from: "constellation" },
        { text: STAR_NAMES[lang][byDist[0].id], from: "neighbor-near:" + byDist[0].id },
        { text: STAR_NAMES[lang][byDist[1].id], from: "neighbor-far:" + byDist[1].id },
      ];
      const seen = new Set(), out = [], srcs = [];
      for (const p of picks) {
        if (p.text && !seen.has(p.text)) { seen.add(p.text); out.push(p.text); srcs.push(p.from); }
      }
      NAME_CANDIDATES[star.id][lang] = out;
      NAME_CANDIDATE_SOURCES[star.id][lang] = srcs;
    }
  }
})();

/* Request templates: requester + one short line per language.
 * {star} is replaced by the target star's localized name. */
const REQUESTERS = {
  elder:  { ja:"おばあさん", en:"Old Maren", ko:"할머니", es:"La abuela Maren", fr:"Grand-mère Maren", zh:"玛伦奶奶", zht:"瑪倫奶奶", pt:"Avó Maren", de:"Großmutter Maren", it:"Nonna Maren" },
  fisher: { ja:"漁師", en:"Fisher Toma", ko:"어부", es:"El pescador Toma", fr:"Toma le pêcheur", zh:"渔夫托马", zht:"漁夫托馬", pt:"Pescador Toma", de:"Fischer Toma", it:"Pescatore Toma" },
  mother: { ja:"若い母親", en:"Young mother Aya", ko:"젊은 어머니", es:"La joven madre Aya", fr:"Aya, jeune maman", zh:"年轻母亲阿雅", zht:"年輕母親阿雅", pt:"Jovem mãe Aya", de:"Die junge Mutter Aya", it:"La giovane madre Aya" },
  baker:  { ja:"パン屋", en:"Baker Pio", ko:"빵집 주인", es:"El panadero Pio", fr:"Pio le boulanger", zh:"面包师皮奥", zht:"麵包師皮奧", pt:"Padeiro Pio", de:"Bäcker Pio", it:"Fornaio Pio" },
  student:{ ja:"学生", en:"Student Rin", ko:"학생", es:"La estudiante Rin", fr:"Rin, étudiante", zh:"学生凛", zht:"學生凜", pt:"Estudante Rin", de:"Studentin Rin", it:"Studentessa Rin" },
  bride:  { ja:"花嫁", en:"Bride Sela", ko:"신부", es:"La novia Sela", fr:"Sela, la mariée", zh:"新娘塞拉", zht:"新娘塞拉", pt:"Noiva Sela", de:"Braut Sela", it:"Sposa Sela" },
};

const REQUESTS = [
  { by: "elder", text: {
    ja:"孫の誕生日の星なの。{star}を灯してちょうだい。",
    en:"It's my grandchild's birthday star. Please light {star} for us.",
    ko:"손주의 생일 별이에요. {star}를 밝혀 주세요.",
    es:"Es la estrella del cumpleaños de mi nieto. Enciende {star}, por favor.",
    fr:"C'est l'étoile d'anniversaire de mon petit-enfant. Allume {star}, s'il te plaît.",
    zh:"那是我孙子的生日星。请点亮{star}。",
    zht:"那是我孫子的生日星。請點亮{star}。",
    pt:"É a estrela do aniversário do meu neto. Acende {star}, por favor.",
    de:"Es ist der Geburtstagsstern meines Enkels. Bitte zünde {star} an.",
    it:"È la stella del compleanno di mio nipote. Accendi {star}, per favore." } },
  { by: "fisher", text: {
    ja:"明日の漁の目印にしたい。{star}を灯してくれ。",
    en:"I need a mark for tomorrow's fishing. Light {star} for me.",
    ko:"내일 고기잡이의 표식이 필요해요. {star}를 밝혀 주세요.",
    es:"Necesito una señal para pescar mañana. Enciende {star}.",
    fr:"Il me faut un repère pour la pêche de demain. Allume {star}.",
    zh:"明天出海需要一个标记。请点亮{star}。",
    zht:"明天出海需要一個標記。請點亮{star}。",
    pt:"Preciso de um sinal para a pesca de amanhã. Acende {star}.",
    de:"Ich brauche ein Zeichen für den Fischfang morgen. Zünde {star} an.",
    it:"Mi serve un segno per la pesca di domani. Accendi {star}." } },
  { by: "mother", text: {
    ja:"生まれたばかりの子に、名前の星を。{star}を灯してください。",
    en:"A star for my newborn's name. Please light {star}.",
    ko:"갓 태어난 아이에게 이름의 별을. {star}를 밝혀 주세요.",
    es:"Una estrella para el nombre de mi bebé. Enciende {star}, por favor.",
    fr:"Une étoile pour le nom de mon nouveau-né. Allume {star}, s'il te plaît.",
    zh:"给刚出生的孩子一颗名字的星。请点亮{star}。",
    zht:"給剛出生的孩子一顆名字的星。請點亮{star}。",
    pt:"Uma estrela para o nome do meu bebê. Acende {star}, por favor.",
    de:"Ein Stern für den Namen meines Neugeborenen. Bitte zünde {star} an.",
    it:"Una stella per il nome del mio bambino. Accendi {star}, per favore." } },
  { by: "baker", text: {
    ja:"店の看板代わりの星が消えちまった。{star}を頼むよ。",
    en:"The star over my shop sign has gone out. Light {star}, will you?",
    ko:"가게 간판 같은 별이 꺼졌어요. {star}를 부탁해요.",
    es:"La estrella sobre mi tienda se apagó. Enciende {star}, por favor.",
    fr:"L'étoile au-dessus de ma boutique s'est éteinte. Allume {star}, je t'en prie.",
    zh:"我店招牌上的星熄灭了。拜托点亮{star}。",
    zht:"我店招牌上的星熄滅了。拜託點亮{star}。",
    pt:"A estrela sobre a minha loja apagou. Acende {star}, por favor.",
    de:"Der Stern über meinem Laden ist erloschen. Zünde bitte {star} an.",
    it:"La stella sopra il mio negozio si è spenta. Accendi {star}, ti prego." } },
  { by: "student", text: {
    ja:"試験の前の晩に、{star}が見たいんです。",
    en:"The night before my exam, I want to see {star} shining.",
    ko:"시험 전날 밤에 {star}를 보고 싶어요.",
    es:"La noche antes de mi examen quiero ver brillar a {star}.",
    fr:"La veille de mon examen, je veux voir briller {star}.",
    zh:"考试前夜，我想看见{star}闪耀。",
    zht:"考試前夜，我想看見{star}閃耀。",
    pt:"Na véspera da minha prova, quero ver {star} brilhar.",
    de:"Am Abend vor meiner Prüfung möchte ich {star} leuchten sehen.",
    it:"La sera prima dell'esame voglio vedere brillare {star}." } },
  { by: "bride", text: {
    ja:"明日の式で、{star}の下を歩きたいの。",
    en:"Tomorrow I walk under {star} at my wedding. Please light it.",
    ko:"내일 결혼식에서 {star} 아래를 걷고 싶어요.",
    es:"Mañana caminaré bajo {star} en mi boda. Enciéndela, por favor.",
    fr:"Demain, je marcherai sous {star} à mon mariage. Allume-la, s'il te plaît.",
    zh:"明天婚礼上，我想走在{star}之下。请点亮它。",
    zht:"明天婚禮上，我想走在{star}之下。請點亮它。",
    pt:"Amanhã caminharei sob {star} no meu casamento. Acende-a, por favor.",
    de:"Morgen gehe ich bei meiner Hochzeit unter {star}. Bitte zünde ihn an.",
    it:"Domani camminerò sotto {star} al mio matrimonio. Accendila, per favore." } },
];

/* ---------- UI dictionary (10 languages, dictionary-based from day one) ---------- */
const LANGS = ["ja","en","ko","es","fr","zh","zht","pt","de","it"];
const UI = {
  title:      { ja:"Astra", en:"Astra", ko:"Astra", es:"Astra", fr:"Astra", zh:"Astra", zht:"Astra", pt:"Astra", de:"Astra", it:"Astra" },
  tagline:    { ja:"星は、名前をもらった瞬間に、地図になる。", en:"A star becomes a map the moment someone gives it a name.", ko:"별은 이름을 얻는 순간, 지도가 된다.", es:"Una estrella se vuelve un mapa en el momento en que alguien le da un nombre.", fr:"Une étoile devient une carte à l'instant où quelqu'un lui donne un nom.", zh:"星在被赋予名字的那一刻，成为地图。", zht:"星在被賦予名字的那一刻，成為地圖。", pt:"Uma estrela se torna um mapa no momento em que alguém lhe dá um nome.", de:"Ein Stern wird zu einer Karte in dem Moment, in dem ihm jemand einen Namen gibt.", it:"Una stella diventa una mappa nel momento in cui qualcuno le dà un nome." },
  start:      { ja:"はじめる", en:"Begin", ko:"시작", es:"Empezar", fr:"Commencer", zh:"开始", zht:"開始", pt:"Começar", de:"Beginnen", it:"Inizia" },
  continueBtn:{ ja:"つづける", en:"Continue", ko:"계속", es:"Continuar", fr:"Continuer", zh:"继续", zht:"繼續", pt:"Continuar", de:"Weiter", it:"Continua" },
  rules:      { ja:"あそびかた", en:"How to play", ko:"놀이 방법", es:"Cómo jugar", fr:"Comment jouer", zh:"玩法", zht:"玩法", pt:"Como jogar", de:"So spielt man", it:"Come si gioca" },
  rulesBody:  { ja:"見習い灯守として、毎晩ひとつの星に光を届けます。\n・夕方、広場で住人の依頼を受けます。\n・夜、落ちた星の種を3つ集めます。影喰いは、ランタンの光を当て続けて追い払います。\n・天文台の望遠鏡で、方角と高さを星に合わせ、「灯す」を押します。\n・灯した星に名前をつけると、あなたの星図に残ります。\n空の星の位置は、今日の日付と時刻から計算しています（おおよその空です）。",
    en:"As an apprentice keeper, you bring light to one star each night.\n· In the evening, take a request in the plaza.\n· At night, gather 3 fallen star seeds. Shine your lantern on a shadow-eater to drive it away.\n· At the observatory, align the telescope's direction and height with the star, then press Light.\n· Name the lit star, and it stays in your star chart.\nStar positions are computed from today's date and time (an approximate sky).",
    ko:"견습 등대지기인 당신은 매일 밤 별 하나에 빛을 전합니다.\n· 저녁에는 광장에서 주민의 부탁을 받습니다.\n· 밤에는 떨어진 별의 씨앗 3개를 모읍니다. 그림자 먹는 자는 랜턴 빛을 계속 비추면 쫓아낼 수 있습니다.\n· 천문대의 망원경으로 방향과 높이를 별에 맞추고 '밝히기'를 누릅니다.\n· 밝힌 별에 이름을 붙이면 당신의 별지도에 남습니다.\n별의 위치는 오늘 날짜와 시각으로 계산합니다(대략적인 하늘입니다).",
    es:"Como aprendiz de farero, llevas luz a una estrella cada noche.\n· Por la tarde, acepta un encargo en la plaza.\n· De noche, reúne 3 semillas de estrella caídas. Ahuyenta al devorasombras manteniendo tu linterna sobre él.\n· En el observatorio, alinea la dirección y la altura del telescopio con la estrella y pulsa Encender.\n· Ponle nombre a la estrella encendida y quedará en tu mapa.\nLas posiciones se calculan con la fecha y hora de hoy (un cielo aproximado).",
    fr:"Apprenti gardien du phare, tu apportes la lumière à une étoile chaque nuit.\n· Le soir, accepte une demande sur la place.\n· La nuit, ramasse 3 graines d'étoile tombées. Chasse le mange-ombre en gardant ta lanterne pointée sur lui.\n· À l'observatoire, aligne la direction et la hauteur du télescope sur l'étoile, puis appuie sur Allumer.\n· Nomme l'étoile allumée : elle restera sur ta carte.\nLes positions sont calculées d'après la date et l'heure du jour (un ciel approximatif).",
    zh:"作为见习守灯人，你每晚为一颗星送去光。\n·傍晚，在广场接受居民的委托。\n·夜里，收集3颗坠落的星种。持续用灯笼照射影喰，即可将其驱散。\n·在天文台，把望远镜的方向和高度对准星星，按下“点亮”。\n·为点亮的星命名，它就会留在你的星图上。\n星的位置由今天的日期和时间计算得出（为近似天空）。",
    zht:"作為見習守燈人，你每晚為一顆星送去光。\n·傍晚，在廣場接受居民的委託。\n·夜裡，收集3顆墜落的星種。持續用燈籠照射影喰，即可將其驅散。\n·在天文台，把望遠鏡的方向和高度對準星星，按下「點亮」。\n·為點亮的星命名，它就會留在你的星圖上。\n星的位置由今天的日期和時間計算得出（為近似天空）。",
    pt:"Como aprendiz de faroleiro, você leva luz a uma estrela a cada noite.\n· À tarde, aceite um pedido na praça.\n· À noite, junte 3 sementes de estrela caídas. Afugente o devora-sombras mantendo a lanterna sobre ele.\n· No observatório, alinhe a direção e a altura do telescópio com a estrela e toque em Acender.\n· Dê um nome à estrela acesa e ela ficará no seu mapa.\nAs posições são calculadas pela data e hora de hoje (um céu aproximado).",
    de:"Als Lehrling der Sternwarte bringst du jede Nacht einem Stern Licht.\n· Nimm abends auf dem Platz eine Bitte an.\n· Sammle nachts 3 gefallene Sternsamen. Vertreibe den Schattenfresser, indem du deine Laterne auf ihn gerichtet hältst.\n· Richte am Observatorium Richtung und Höhe des Teleskops auf den Stern aus und drücke „Anzünden“.\n· Gib dem Stern einen Namen, und er bleibt in deiner Sternkarte.\nDie Positionen werden aus Datum und Uhrzeit von heute berechnet (ein ungefährer Himmel).",
    it:"Da apprendista guardiano, porti luce a una stella ogni notte.\n· La sera, accetta una richiesta in piazza.\n· Di notte, raccogli 3 semi di stella caduti. Scaccia il mangiaombra tenendo la lanterna puntata su di lui.\n· All'osservatorio, allinea direzione e altezza del telescopio alla stella e premi Accendi.\n· Dai un nome alla stella accesa: resterà nella tua mappa.\nLe posizioni sono calcolate con data e ora di oggi (un cielo approssimativo)." },
  chart:      { ja:"星図帖", en:"Star Chart", ko:"별지도첩", es:"Mapa de estrellas", fr:"Carte des étoiles", zh:"星图帖", zht:"星圖帖", pt:"Mapa de estrelas", de:"Sternkarte", it:"Mappa delle stelle" },
  chartEmpty: { ja:"まだ灯した星はありません。", en:"No stars lit yet.", ko:"아직 밝힌 별이 없습니다.", es:"Aún no hay estrellas encendidas.", fr:"Aucune étoile allumée pour l'instant.", zh:"还没有点亮的星。", zht:"還沒有點亮的星。", pt:"Nenhuma estrela acesa ainda.", de:"Noch keine Sterne angezündet.", it:"Nessuna stella accesa finora." },
  litOn:      { ja:"灯した日", en:"Lit on", ko:"밝힌 날", es:"Encendida el", fr:"Allumée le", zh:"点亮于", zht:"點亮於", pt:"Acesa em", de:"Angezündet am", it:"Accesa il" },
  catalog:    { ja:"実在の名前", en:"Catalog name", ko:"실제 이름", es:"Nombre real", fr:"Nom réel", zh:"真实名称", zht:"真實名稱", pt:"Nome real", de:"Echter Name", it:"Nome reale" },
  evening:    { ja:"夕方 — 広場", en:"Evening — the Plaza", ko:"저녁 — 광장", es:"Tarde — la plaza", fr:"Soir — la place", zh:"傍晚 — 广场", zht:"傍晚 — 廣場", pt:"Tarde — a praça", de:"Abend — der Platz", it:"Sera — la piazza" },
  night:      { ja:"夜 — 星の種さがし", en:"Night — find the star seeds", ko:"밤 — 별의 씨앗 찾기", es:"Noche — busca las semillas", fr:"Nuit — cherche les graines", zh:"夜 — 寻找星种", zht:"夜 — 尋找星種", pt:"Noite — procure as sementes", de:"Nacht — Sternsamen suchen", it:"Notte — cerca i semi" },
  talkHint:   { ja:"近づいて「調べる」で話しかける", en:"Walk up and press Examine to talk", ko:"다가가서 '살펴보기'로 말을 거세요", es:"Acércate y pulsa Examinar para hablar", fr:"Approche-toi et appuie sur Examiner pour parler", zh:"靠近后按“调查”交谈", zht:"靠近後按「調查」交談", pt:"Aproxime-se e toque em Examinar para falar", de:"Geh hin und drücke „Untersuchen“ zum Sprechen", it:"Avvicinati e premi Esamina per parlare" },
  accept:     { ja:"依頼を受ける", en:"Accept the request", ko:"부탁 받기", es:"Aceptar el encargo", fr:"Accepter la demande", zh:"接受委托", zht:"接受委託", pt:"Aceitar o pedido", de:"Bitte annehmen", it:"Accetta la richiesta" },
  seeds:      { ja:"星の種", en:"Star seeds", ko:"별의 씨앗", es:"Semillas", fr:"Graines", zh:"星种", zht:"星種", pt:"Sementes", de:"Sternsamen", it:"Semi" },
  seedGot:    { ja:"星の種を拾った", en:"Picked up a star seed", ko:"별의 씨앗을 주웠습니다", es:"Semilla recogida", fr:"Graine ramassée", zh:"拾到了星种", zht:"拾到了星種", pt:"Semente recolhida", de:"Sternsamen aufgehoben", it:"Seme raccolto" },
  kageHint:   { ja:"影喰い — ランタンを向け続けて追い払う", en:"Shadow-eater — hold your lantern light on it", ko:"그림자 먹는 자 — 랜턴 빛을 계속 비추세요", es:"Devorasombras — mantén la linterna sobre él", fr:"Mange-ombre — garde ta lanterne pointée sur lui", zh:"影喰 — 持续用灯光照射它", zht:"影喰 — 持續用燈光照射它", pt:"Devora-sombras — mantenha a lanterna sobre ele", de:"Schattenfresser — halte die Laterne darauf", it:"Mangiaombra — tieni la lanterna puntata su di lui" },
  kageGone:   { ja:"影喰いは退いた", en:"The shadow-eater withdrew", ko:"그림자 먹는 자가 물러났습니다", es:"El devorasombras se retiró", fr:"Le mange-ombre s'est retiré", zh:"影喰退散了", zht:"影喰退散了", pt:"O devora-sombras recuou", de:"Der Schattenfresser zog sich zurück", it:"Il mangiaombra si è ritirato" },
  goScope:    { ja:"天文台の望遠鏡へ", en:"To the observatory telescope", ko:"천문대의 망원경으로", es:"Al telescopio del observatorio", fr:"Au télescope de l'observatoire", zh:"前往天文台的望远镜", zht:"前往天文台的望遠鏡", pt:"Ao telescópio do observatório", de:"Zum Teleskop der Sternwarte", it:"Al telescopio dell'osservatorio" },
  findSeeds:  { ja:"星の種を3つ集めよう", en:"Gather 3 star seeds", ko:"별의 씨앗 3개를 모으세요", es:"Reúne 3 semillas de estrella", fr:"Rassemblez 3 graines d'étoile", zh:"收集3颗星种", zht:"收集3顆星種", pt:"Junte 3 sementes de estrela", de:"Sammle 3 Sternsamen", it:"Raccogli 3 semi di stella" },
  scopeTitle: { ja:"望遠鏡 — 星に光を届ける", en:"Telescope — send light to the star", ko:"망원경 — 별에 빛 전하기", es:"Telescopio — envía luz a la estrella", fr:"Télescope — envoie la lumière à l'étoile", zh:"望远镜 — 把光送往星星", zht:"望遠鏡 — 把光送往星星", pt:"Telescópio — envie luz à estrela", de:"Teleskop — Licht zum Stern senden", it:"Telescopio — manda luce alla stella" },
  azimuth:    { ja:"方角", en:"Direction", ko:"방향", es:"Dirección", fr:"Direction", zh:"方向", zht:"方向", pt:"Direção", de:"Richtung", it:"Direzione" },
  elevation:  { ja:"高さ", en:"Height", ko:"높이", es:"Altura", fr:"Hauteur", zh:"高度", zht:"高度", pt:"Altura", de:"Höhe", it:"Altezza" },
  starlight:  { ja:"星の光の近さ", en:"Starlight closeness", ko:"별빛의 가까움", es:"Cercanía de la luz", fr:"Proximité de la lumière", zh:"星光接近度", zht:"星光接近度", pt:"Proximidade da luz", de:"Nähe des Sternenlichts", it:"Vicinanza della luce" },
  lightBtn:   { ja:"灯す", en:"Light it", ko:"밝히기", es:"Encender", fr:"Allumer", zh:"点亮", zht:"點亮", pt:"Acender", de:"Anzünden", it:"Accendi" },
  namingTitle:{ ja:"この星に名前をつける", en:"Give this star a name", ko:"이 별에 이름을 붙이기", es:"Dale un nombre a esta estrella", fr:"Donne un nom à cette étoile", zh:"为这颗星命名", zht:"為這顆星命名", pt:"Dê um nome a esta estrela", de:"Gib diesem Stern einen Namen", it:"Dai un nome a questa stella" },
  candidates: { ja:"候補から選ぶ", en:"Choose a candidate", ko:"후보에서 고르기", es:"Elige un candidato", fr:"Choisis un candidat", zh:"从候选中选", zht:"從候選中選", pt:"Escolha um candidato", de:"Kandidat wählen", it:"Scegli un candidato" },
  freeName:   { ja:"自由に名前をつける", en:"Or write your own", ko:"또는 직접 짓기", es:"O escribe el tuyo", fr:"Ou écris le tien", zh:"或自己起名", zht:"或自己起名", pt:"Ou escreva o seu", de:"Oder selbst schreiben", it:"O scrivi il tuo" },
  nameHolder: { ja:"星の名前", en:"Name of the star", ko:"별의 이름", es:"Nombre de la estrella", fr:"Nom de l'étoile", zh:"星的名字", zht:"星的名字", pt:"Nome da estrela", de:"Name des Sterns", it:"Nome della stella" },
  confirm:    { ja:"この名前にする", en:"Keep this name", ko:"이 이름으로 하기", es:"Guardar este nombre", fr:"Garder ce nom", zh:"就叫这个名字", zht:"就叫這個名字", pt:"Ficar com este nome", de:"Diesen Namen behalten", it:"Tieni questo nome" },
  resultTitle:{ ja:"朝 — 今夜の記録", en:"Morning — tonight's record", ko:"아침 — 오늘 밤의 기록", es:"Mañana — registro de la noche", fr:"Matin — bilan de la nuit", zh:"清晨 — 今夜的记录", zht:"清晨 — 今夜的記錄", pt:"Manhã — registro da noite", de:"Morgen — Bilanz der Nacht", it:"Mattina — resoconto della notte" },
  coinsEarned:{ ja:"獲得コイン", en:"Coins earned", ko:"획득 코인", es:"Monedas ganadas", fr:"Pièces gagnées", zh:"获得金币", zht:"獲得金幣", pt:"Moedas ganhas", de:"Münzen erhalten", it:"Monete guadagnate" },
  balance:    { ja:"所持コイン", en:"Coin balance", ko:"보유 코인", es:"Saldo", fr:"Solde", zh:"持有金币", zht:"持有金幣", pt:"Saldo", de:"Kontostand", it:"Saldo" },
  score:      { ja:"スコア", en:"Score", ko:"점수", es:"Puntuación", fr:"Score", zh:"分数", zht:"分數", pt:"Pontuação", de:"Punktzahl", it:"Punteggio" },
  scoreNew:   { ja:"今日のスコアに記録しました", en:"Recorded as today's score", ko:"오늘의 점수로 기록했습니다", es:"Registrado como puntuación de hoy", fr:"Enregistré comme score du jour", zh:"已记为今日分数", zht:"已記為今日分數", pt:"Registrado como pontuação de hoje", de:"Als heutige Punktzahl gespeichert", it:"Registrato come punteggio di oggi" },
  scoreKept:  { ja:"今日のスコアは記録済みです", en:"Today's score is already recorded", ko:"오늘의 점수는 이미 기록되어 있습니다", es:"La puntuación de hoy ya está registrada", fr:"Le score du jour est déjà enregistré", zh:"今日分数已记录", zht:"今日分數已記錄", pt:"A pontuação de hoje já foi registrada", de:"Die heutige Punktzahl ist schon gespeichert", it:"Il punteggio di oggi è già registrato" },
  progress:   { ja:"星図の進み", en:"Chart progress", ko:"별지도 진행", es:"Progreso del mapa", fr:"Progression de la carte", zh:"星图进度", zht:"星圖進度", pt:"Progresso do mapa", de:"Kartenfortschritt", it:"Progresso della mappa" },
  nextNight:  { ja:"次の夜へ", en:"To the next night", ko:"다음 밤으로", es:"A la noche siguiente", fr:"À la nuit suivante", zh:"前往下一夜", zht:"前往下一夜", pt:"Para a próxima noite", de:"Zur nächsten Nacht", it:"Alla prossima notte" },
  close:      { ja:"閉じる", en:"Close", ko:"닫기", es:"Cerrar", fr:"Fermer", zh:"关闭", zht:"關閉", pt:"Fechar", de:"Schließen", it:"Chiudi" },
  examine:    { ja:"調べる", en:"Examine", ko:"살펴보기", es:"Examinar", fr:"Examiner", zh:"调查", zht:"調查", pt:"Examinar", de:"Untersuchen", it:"Esamina" },
  lantern:    { ja:"ランタン", en:"Lantern", ko:"랜턴", es:"Linterna", fr:"Lanterne", zh:"灯笼", zht:"燈籠", pt:"Lanterna", de:"Laterne", it:"Lanterna" },
  menu:       { ja:"メニュー", en:"Menu", ko:"메뉴", es:"Menú", fr:"Menu", zh:"菜单", zht:"選單", pt:"Menu", de:"Menü", it:"Menu" },
  language:   { ja:"言語", en:"Language", ko:"언어", es:"Idioma", fr:"Langue", zh:"语言", zht:"語言", pt:"Idioma", de:"Sprache", it:"Lingua" },
  simpleView: { ja:"簡易表示中", en:"Simple view", ko:"간이 표시 중", es:"Vista simple", fr:"Affichage simple", zh:"简易显示中", zht:"簡易顯示中", pt:"Vista simples", de:"Einfache Ansicht", it:"Vista semplice" },
  nameless:   { ja:"無名の領域", en:"The Nameless Reach", ko:"무명의 영역", es:"La Región sin Nombre", fr:"La Région sans Nom", zh:"无名之域", zht:"無名之域", pt:"A Região sem Nome", de:"Die namenlose Weite", it:"La Regione senza Nome" },
  todaysStar: { ja:"今日の星", en:"Tonight's star", ko:"오늘의 별", es:"Estrella de esta noche", fr:"Étoile de ce soir", zh:"今夜之星", zht:"今夜之星", pt:"Estrela desta noite", de:"Stern dieser Nacht", it:"Stella di stanotte" },
  allLit:     { ja:"12の星すべてに灯がともった。あなたの地図は完成した。", en:"All 12 stars are lit. Your map is complete.", ko:"12개의 별이 모두 밝혀졌습니다. 당신의 지도가 완성되었습니다.", es:"Las 12 estrellas están encendidas. Tu mapa está completo.", fr:"Les 12 étoiles sont allumées. Ta carte est complète.", zh:"12颗星全部点亮。你的地图完成了。", zht:"12顆星全部點亮。你的地圖完成了。", pt:"As 12 estrelas estão acesas. Seu mapa está completo.", de:"Alle 12 Sterne leuchten. Deine Karte ist vollständig.", it:"Tutte le 12 stelle sono accese. La tua mappa è completa." },
  hintConstellation: { ja:"手がかり：{con}の星", en:"Hint: a star of {con}", ko:"힌트: {con}의 별", es:"Pista: una estrella de {con}", fr:"Indice : une étoile de {con}", zh:"线索：{con}的星", zht:"線索：{con}的星", pt:"Dica: uma estrela de {con}", de:"Hinweis: ein Stern im {con}", it:"Indizio: una stella di {con}" },
  litSuffix:  { ja:"が灯った", en:" is lit", ko:"가 밝혀졌습니다", es:" está encendida", fr:" est allumée", zh:"被点亮了", zht:"被點亮了", pt:" está acesa", de:" leuchtet", it:" è accesa" },
};
