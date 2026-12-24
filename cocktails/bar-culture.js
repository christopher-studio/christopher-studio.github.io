/* bar-culture.js — COCKTAILS addon: 世界の酒場文化 (Bar Culture of the World).
   Surgical addon only, following this room's settled pattern (cf. elements-addon.js):
   it does NOT modify canonical COCKTAILS code or data. It appends one section —
   "BAR CULTURE" — inside THE BAR view: twelve drinking-place cultures read as
   SPACE and MANNERS (how the room is shaped, how people gather, how to behave),
   each with a hospitality viewpoint (history / background / turning point / impact).
   The drinks themselves, and how alcohol is made, are deliberately out of scope
   here (that is the TOBACCO lane's territory); no brand promotion anywhere.
   Illustrations are thick, filled-shape scenes drawn in code (the same way this
   room draws its drinks as SVG), with a gouache-grain filter — no line art.
   Language: all 10 room languages, keyed by the room's own studio-lang value;
   this page reloads on language change, so boot-time resolution is correct. */
(function () {
  'use strict';
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  function lang() {
    try { var v = localStorage.getItem('studio-lang'); if (v && LANGS.indexOf(v) >= 0) return v; } catch (e) {}
    return 'ja';
  }
  var L = lang();
  function t(o) { return (o && (o[L] || o.en)) || ''; }

  var UI = {
    title:   { ja: '世界の酒場文化', en: 'BAR CULTURE OF THE WORLD', ko: '세계의 술집 문화', es: 'CULTURA DE BARES DEL MUNDO', fr: 'CULTURES DE BAR DU MONDE', zh: '世界酒馆文化', zht: '世界酒館文化', pt: 'CULTURAS DE BAR DO MUNDO', de: 'BARKULTUREN DER WELT', it: 'CULTURE DI BAR DEL MONDO' },
    sub:     { ja: '空間と作法で読む、世界の飲み場', en: 'The world’s drinking places, read as space and manners', ko: '공간과 예법으로 읽는 세계의 술자리', es: 'Los lugares para beber del mundo, leídos como espacio y modales', fr: 'Les lieux où l’on boit, lus comme espace et manières', zh: '以空间与礼仪读世界饮酒场所', zht: '以空間與禮儀讀世界飲酒場所', pt: 'Os lugares de beber do mundo, lidos como espaço e maneiras', de: 'Die Trinkorte der Welt — gelesen als Raum und Sitte', it: 'I luoghi del bere nel mondo, letti come spazio e maniere' },
    venues:  { ja: '軒の文化', en: 'VENUES', ko: '곳의 문화', es: 'LUGARES', fr: 'LIEUX', zh: '处场所', zht: '處場所', pt: 'LUGARES', de: 'ORTE', it: 'LUOGHI' },
    form:    { ja: '空間の形', en: 'The Shape of the Room', ko: '공간의 형태', es: 'La forma del espacio', fr: 'La forme du lieu', zh: '空间的形状', zht: '空間的形狀', pt: 'A forma do espaço', de: 'Die Form des Raums', it: 'La forma dello spazio' },
    manners: { ja: '作法', en: 'Manners', ko: '예법', es: 'Modales', fr: 'Manières', zh: '礼仪', zht: '禮儀', pt: 'Maneiras', de: 'Sitten', it: 'Maniere' },
    history: { ja: '歴史', en: 'History', ko: '역사', es: 'Historia', fr: 'Histoire', zh: '历史', zht: '歷史', pt: 'História', de: 'Geschichte', it: 'Storia' },
    lens:    { ja: 'バー文化・ホスピタリティの視点', en: 'The Bar-Culture & Hospitality View', ko: '바 문화·호스피탈리티의 시점', es: 'La mirada de la cultura de bar y la hospitalidad', fr: 'Le regard de la culture de bar et de l’hospitalité', zh: '酒吧文化与待客之道的视角', zht: '酒吧文化與待客之道的視角', pt: 'O olhar da cultura de bar e da hospitalidade', de: 'Der Blick der Barkultur & Gastlichkeit', it: 'Lo sguardo della cultura di bar e dell’ospitalità' },
    related: { ja: '隣の文化', en: 'Neighbouring Cultures', ko: '이웃 문화', es: 'Culturas vecinas', fr: 'Cultures voisines', zh: '相邻的文化', zht: '相鄰的文化', pt: 'Culturas vizinhas', de: 'Benachbarte Kulturen', it: 'Culture vicine' },
    close:   { ja: '閉じる', en: 'Close', ko: '닫기', es: 'Cerrar', fr: 'Fermer', zh: '关闭', zht: '關閉', pt: 'Fechar', de: 'Schließen', it: 'Chiudi' },
    back:    { ja: '戻る', en: 'Back', ko: '뒤로', es: 'Atrás', fr: 'Retour', zh: '返回', zht: '返回', pt: 'Voltar', de: 'Zurück', it: 'Indietro' },
    hint:    { ja: '酒そのものではなく、人が集まる「場」の文化です。タップで空間の形と作法が開きます。', en: 'Not the drinks — the places people gather in. Tap a venue for its shape and its manners.', ko: '술 자체가 아니라 사람이 모이는 ‘장소’의 문화입니다. 탭하면 공간의 형태와 예법이 열립니다.', es: 'No son las bebidas: son los lugares donde la gente se reúne. Toca un lugar para ver su forma y sus modales.', fr: 'Pas les boissons : les lieux où l’on se retrouve. Touchez un lieu pour sa forme et ses manières.', zh: '不是酒本身，而是人们相聚的“场所”文化。点按即可查看空间形状与礼仪。', zht: '不是酒本身，而是人們相聚的「場所」文化。點按即可查看空間形狀與禮儀。', pt: 'Não são as bebidas: são os lugares onde as pessoas se reúnem. Toque num lugar para ver a sua forma e as suas maneiras.', de: 'Nicht die Getränke — die Orte, an denen man sich trifft. Tippen öffnet Form und Sitten.', it: 'Non le bevande: i luoghi in cui la gente si ritrova. Tocca un luogo per la sua forma e le sue maniere.' }
  };

  var VENUES = [
  /* ================= 1. PUB ================= */
  { id: 'pub', sign: 'THE PUB', prop: 'pump', wall: '#3A2A1A', accent: '#C9A44C',
    name: { ja: 'パブ', en: 'The Pub', ko: '펍', es: 'El pub', fr: 'Le pub', zh: '酒吧（英式酒馆）', zht: '酒館（英式酒館）', pt: 'O pub', de: 'Der Pub', it: 'Il pub' },
    local: 'Public House',
    place: { ja: '英国・アイルランド', en: 'Britain & Ireland', ko: '영국·아일랜드', es: 'Gran Bretaña e Irlanda', fr: 'Grande-Bretagne et Irlande', zh: '英国与爱尔兰', zht: '英國與愛爾蘭', pt: 'Grã-Bretanha e Irlanda', de: 'Großbritannien & Irland', it: 'Gran Bretagna e Irlanda' },
    form: { ja: '「パブリックハウス」の略。カウンターが部屋を仕切り、客は立ったまま、あるいはスツールで飲む。ハンドポンプが並ぶバー、奥の小さな「スナッグ」、ダーツボード。飲み物のテーブルサービスは基本なく、注文も会計もカウンターで済ませるのが骨格。',
            en: 'Short for “public house”. A counter divides the room; guests drink standing or on stools. Hand pumps line the bar, a small “snug” hides at the back, a dartboard hangs on the wall. There is normally no table service for drinks — ordering and paying happen at the bar.',
            ko: '‘퍼블릭 하우스’의 줄임말. 카운터가 공간을 나누고 손님은 서서, 혹은 스툴에 앉아 마신다. 핸드 펌프가 늘어선 바, 안쪽의 작은 ‘스너그’, 다트 보드. 음료의 테이블 서비스는 기본적으로 없고 주문도 계산도 카운터에서 끝내는 것이 골격이다.',
            es: 'Abreviatura de «public house». Una barra divide la sala; se bebe de pie o en taburetes. Los tiradores de mano alinean la barra, un pequeño «snug» se esconde al fondo, una diana cuelga de la pared. No suele haber servicio de mesa para las bebidas: se pide y se paga en la barra.',
            fr: 'Abréviation de « public house ». Un comptoir divise la salle ; on boit debout ou sur des tabourets. Les pompes à main alignent le bar, un petit « snug » se cache au fond, une cible de fléchettes pend au mur. Pas de service à table pour les boissons, en principe : on commande et on paie au comptoir.',
            zh: '“Public house（公共之屋）”的简称。吧台分隔空间，客人站着或坐在高凳上喝酒。吧台上排列着手拉泵，后面藏着小小的“snug”隔间，墙上挂着飞镖靶。饮料原则上没有桌边服务——点单和结账都在吧台完成。',
            zht: '「Public house（公共之屋）」的簡稱。吧檯分隔空間，客人站著或坐在高凳上喝酒。吧檯上排列著手拉泵，後面藏著小小的「snug」隔間，牆上掛著飛鏢靶。飲料原則上沒有桌邊服務——點單和結帳都在吧檯完成。',
            pt: 'Abreviatura de «public house». Um balcão divide a sala; bebe-se de pé ou em bancos altos. As bombas manuais alinham o bar, um pequeno «snug» esconde-se ao fundo, um alvo de dardos pende da parede. Em princípio não há serviço de mesa para bebidas: pede-se e paga-se ao balcão.',
            de: 'Kurz für „public house“. Eine Theke teilt den Raum; getrunken wird stehend oder auf Hockern. Handpumpen säumen die Bar, hinten versteckt sich ein kleiner „Snug“, eine Dartscheibe hängt an der Wand. Tischservice für Getränke gibt es grundsätzlich nicht — bestellt und bezahlt wird an der Theke.',
            it: 'Abbreviazione di «public house». Un bancone divide la sala; si beve in piedi o su sgabelli. Le pompe a mano allineano il bar, un piccolo «snug» si nasconde in fondo, un bersaglio per freccette pende alla parete. Di norma niente servizio al tavolo per le bevande: si ordina e si paga al bancone.' },
    manners: { ja: '作法の核は「ラウンズ」——グループの誰かが全員分を1巡買う順番制。カウンター前の列は見えにくいが実在し、割り込みは厳禁。閉店前にはベルが鳴り「ラストオーダーズ」が宣告される。チップは現金文化ではなく、バーテンダーに「一杯どうぞ」と奢る形が残る。',
            en: 'The core custom is “rounds”: each person in a group takes a turn buying a drink for everyone. The queue at the bar is invisible but real, and jumping it is forbidden. Before closing, a bell rings and “last orders” is called. Tipping is not a cash ritual — offering the bartender “one for yourself” is the surviving form.',
            ko: '예법의 핵심은 ‘라운즈’——그룹의 각자가 차례로 전원에게 한 잔씩 사는 순서제. 카운터 앞 줄은 눈에 보이지 않지만 실재하며 새치기는 엄금. 폐점 전에는 벨이 울리고 ‘라스트 오더’가 선언된다. 팁은 현금 문화가 아니라 바텐더에게 ‘한 잔 드세요’라고 대접하는 형태가 남아 있다.',
            es: 'La costumbre central son las «rondas»: cada persona del grupo invita por turno a todos. La cola ante la barra es invisible pero real, y colarse está prohibido. Antes de cerrar suena una campana y se anuncian las «últimas rondas». La propina no es un rito en efectivo: invitar al camarero a «una para ti» es la forma que sobrevive.',
            fr: 'La coutume centrale, ce sont les « tournées » : chacun, à tour de rôle, paie un verre à tout le groupe. La file au comptoir est invisible mais réelle, et la doubler est interdit. Avant la fermeture, une cloche sonne et l’on annonce les « dernières tournées ». Le pourboire n’est pas un rite en espèces : offrir au barman « un verre pour vous » est la forme qui survit.',
            zh: '礼仪的核心是“轮流请客（rounds）”——组里每个人轮流为全员买一轮。吧台前的队伍看不见却真实存在，插队是大忌。打烊前铃声响起，宣布“last orders（最后一轮）”。小费不是现金仪式——请酒保“给自己也来一杯”才是留存下来的形式。',
            zht: '禮儀的核心是「輪流請客（rounds）」——組裡每個人輪流為全員買一輪。吧檯前的隊伍看不見卻真實存在，插隊是大忌。打烊前鈴聲響起，宣布「last orders（最後一輪）」。小費不是現金儀式——請酒保「給自己也來一杯」才是留存下來的形式。',
            pt: 'O costume central são as «rodadas»: cada pessoa do grupo paga, por sua vez, uma bebida para todos. A fila no balcão é invisível mas real, e furá-la é proibido. Antes de fechar, toca um sino e anunciam-se as «últimas rodadas». A gorjeta não é um rito em dinheiro: oferecer ao barman «uma para si» é a forma que sobrevive.',
            de: 'Der Kernbrauch sind die „Rounds“: Jede Person der Gruppe gibt reihum allen einen aus. Die Schlange an der Theke ist unsichtbar, aber real — Vordrängeln ist verboten. Vor Schließung läutet eine Glocke die „Last Orders“ ein. Trinkgeld ist kein Bargeldritual — dem Barkeeper „einen für dich selbst“ anzubieten, ist die überlebende Form.',
            it: 'L’usanza centrale sono i «giri»: ciascuno del gruppo, a turno, offre da bere a tutti. La fila al bancone è invisibile ma reale, e saltarla è vietato. Prima della chiusura una campana annuncia gli «ultimi giri». La mancia non è un rito in contanti: offrire al barista «uno anche per te» è la forma sopravvissuta.' },
    history: { ja: 'ローマ時代のタベルナと中世のエールハウスに連なる系譜。1830年のビアハウス法で小規模なビール店が爆発的に増え、19世紀後半には醸造所が店を抱える「タイドハウス」網が街を覆った。名称看板（絵看板）は文字の読めない時代の住所代わりだった。',
            en: 'A lineage running from Roman taverns through medieval alehouses. The Beerhouse Act of 1830 let small beer houses multiply explosively; by the late 19th century the “tied house” networks of breweries covered the towns. Pictorial inn signs served as addresses in an age when many could not read.',
            ko: '로마 시대의 타베르나와 중세의 에일하우스로 이어지는 계보. 1830년의 비어하우스법으로 소규모 맥주집이 폭발적으로 늘었고, 19세기 후반에는 양조장이 가게를 거느린 ‘타이드 하우스’ 망이 거리를 뒤덮었다. 그림 간판은 글을 읽지 못하는 시대의 주소 역할을 했다.',
            es: 'Un linaje que va de las tabernas romanas a las cervecerías medievales. La Ley de Cervecerías de 1830 multiplicó los pequeños locales; a finales del siglo XIX las redes de «tied houses» de las cerveceras cubrían las ciudades. Los rótulos pictóricos servían de dirección en una época en que muchos no sabían leer.',
            fr: 'Une lignée qui va des tavernes romaines aux alehouses médiévales. Le Beerhouse Act de 1830 multiplia les petits débits ; à la fin du XIXe siècle, les réseaux de « tied houses » des brasseries couvraient les villes. Les enseignes peintes servaient d’adresse à une époque où beaucoup ne savaient pas lire.',
            zh: '谱系可追溯到罗马小酒馆与中世纪艾尔酒馆。1830年《啤酒馆法》让小型啤酒馆爆发式增加；19世纪末，啤酒厂旗下的“绑定酒馆（tied house）”网络遍布城镇。在许多人不识字的时代，图画招牌就是地址。',
            zht: '譜系可追溯到羅馬小酒館與中世紀艾爾酒館。1830年《啤酒館法》讓小型啤酒館爆發式增加；19世紀末，啤酒廠旗下的「綁定酒館（tied house）」網絡遍布城鎮。在許多人不識字的時代，圖畫招牌就是地址。',
            pt: 'Uma linhagem que vai das tabernas romanas às alehouses medievais. O Beerhouse Act de 1830 multiplicou os pequenos bares de cerveja; no fim do século XIX, as redes de «tied houses» das cervejarias cobriam as cidades. As placas pictóricas serviam de endereço numa época em que muitos não sabiam ler.',
            de: 'Eine Linie von den römischen Tavernen zu den mittelalterlichen Alehäusern. Der Beerhouse Act von 1830 ließ kleine Bierhäuser explosionsartig wachsen; Ende des 19. Jahrhunderts überzogen die „Tied Houses“ der Brauereien die Städte. Gemalte Wirtshausschilder dienten als Adressen in einer Zeit, in der viele nicht lesen konnten.',
            it: 'Una linea che va dalle taverne romane alle alehouse medievali. Il Beerhouse Act del 1830 moltiplicò le piccole birrerie; alla fine dell’Ottocento le reti di «tied house» dei birrifici coprivano le città. Le insegne dipinte servivano da indirizzo in un’epoca in cui molti non sapevano leggere.' },
    lens: { ja: 'パブは「主人のいないホスピタリティ」の原型である。給仕は最小限で、迎える役は店主（パブリカン）の人格と常連の輪が担う。転換点は産業革命——工場労働者の「第二のリビング」として、家庭でも職場でもない第三の場所が都市に定着した。ラウンズ制は互酬の経済学であり、1杯の貸し借りが共同体の信用帳簿になっている。',
            en: 'The pub is the prototype of hospitality without a host’s table: service is minimal, and the welcome is carried by the publican’s personality and the circle of regulars. The turning point was industrialisation — as the “second living room” of factory workers, a third place, neither home nor work, took root in the city. The rounds system is an economics of reciprocity: each drink owed is an entry in the community’s ledger of trust.',
            ko: '펍은 ‘주인의 식탁 없는 호스피탈리티’의 원형이다. 서비스는 최소한이고 환영은 점주(퍼블리컨)의 인격과 단골들의 원이 담당한다. 전환점은 산업혁명——공장 노동자의 ‘두 번째 거실’로서 집도 직장도 아닌 제3의 장소가 도시에 정착했다. 라운즈제는 상호성의 경제학이며, 한 잔의 빚은 공동체의 신용 장부에 적힌다.',
            es: 'El pub es el prototipo de la hospitalidad sin mesa de anfitrión: el servicio es mínimo y la bienvenida la sostienen la personalidad del publicano y el círculo de habituales. El punto de inflexión fue la industrialización: como «segundo salón» de los obreros, un tercer lugar —ni casa ni trabajo— arraigó en la ciudad. Las rondas son una economía de la reciprocidad: cada bebida debida es un apunte en el libro de confianza de la comunidad.',
            fr: 'Le pub est le prototype de l’hospitalité sans table d’hôte : le service est minimal, et l’accueil repose sur la personnalité du publican et le cercle des habitués. Le tournant fut l’industrialisation : « deuxième salon » des ouvriers, un tiers-lieu — ni maison ni travail — s’enracina dans la ville. Les tournées sont une économie de la réciprocité : chaque verre dû est une ligne au registre de confiance de la communauté.',
            zh: '酒馆是“没有主人餐桌的待客之道”的原型：服务降到最低，欢迎由店主（publican）的人格与熟客圈子来承担。转折点是工业革命——作为工厂工人的“第二个客厅”，一个既非家也非职场的第三场所扎根于城市。轮流请客是互惠的经济学：每一杯欠下的酒，都是社区信任账簿上的一笔。',
            zht: '酒館是「沒有主人餐桌的待客之道」的原型：服務降到最低，歡迎由店主（publican）的人格與熟客圈子來承擔。轉折點是工業革命——作為工廠工人的「第二個客廳」，一個既非家也非職場的第三場所扎根於城市。輪流請客是互惠的經濟學：每一杯欠下的酒，都是社區信任帳簿上的一筆。',
            pt: 'O pub é o protótipo da hospitalidade sem mesa de anfitrião: o serviço é mínimo e as boas-vindas cabem à personalidade do publicano e ao círculo de habituais. O ponto de viragem foi a industrialização: como «segunda sala de estar» dos operários, um terceiro lugar — nem casa nem trabalho — criou raízes na cidade. As rodadas são uma economia da reciprocidade: cada bebida devida é um registo no livro de confiança da comunidade.',
            de: 'Der Pub ist der Prototyp der Gastlichkeit ohne Tisch des Gastgebers: Der Service ist minimal, das Willkommen tragen die Persönlichkeit des Publican und der Kreis der Stammgäste. Der Wendepunkt war die Industrialisierung — als „zweites Wohnzimmer“ der Fabrikarbeiter wurzelte ein dritter Ort, weder Zuhause noch Arbeit, in der Stadt. Das Runden-System ist eine Ökonomie der Gegenseitigkeit: Jedes geschuldete Getränk ist ein Eintrag ins Vertrauensbuch der Gemeinschaft.',
            it: 'Il pub è il prototipo dell’ospitalità senza tavola dell’ospite: il servizio è minimo e l’accoglienza la reggono la personalità del publican e il cerchio degli abituali. La svolta fu l’industrializzazione: come «secondo salotto» degli operai, un terzo luogo — né casa né lavoro — mise radici in città. I giri sono un’economia della reciprocità: ogni bevanda dovuta è una riga nel registro di fiducia della comunità.' },
    rel: ['bierhalle', 'dive-bar', 'speakeasy'] },

  /* ================= 2. IZAKAYA ================= */
  { id: 'izakaya', sign: '居酒屋', prop: 'lantern', wall: '#33231A', accent: '#C23B22',
    name: { ja: '居酒屋', en: 'Izakaya', ko: '이자카야', es: 'Izakaya', fr: 'Izakaya', zh: '居酒屋', zht: '居酒屋', pt: 'Izakaya', de: 'Izakaya', it: 'Izakaya' },
    local: '居酒屋',
    place: { ja: '日本', en: 'Japan', ko: '일본', es: 'Japón', fr: 'Japon', zh: '日本', zht: '日本', pt: 'Japão', de: 'Japan', it: 'Giappone' },
    form: { ja: '入口の赤提灯が目印。中はカウンターと座敷・テーブルが混在し、小皿料理を大勢でつつく設計。席に着くと自動で出る「お通し」は、席料と歓迎を兼ねた小さな一品。壁の短冊メニューと大将の声が飛ぶ活気が、空間の質感を作る。',
            en: 'A red lantern marks the door. Inside, counter seats mix with tatami rooms and tables, built for sharing small plates. The otōshi — a small dish served automatically when you sit — doubles as seat charge and welcome. Paper menu strips on the wall and the master’s voice across the room make the texture.',
            ko: '입구의 붉은 등(아카초친)이 표식. 안은 카운터와 다다미 방·테이블이 섞여 있고 작은 접시 요리를 여럿이 나눠 먹는 설계. 자리에 앉으면 자동으로 나오는 ‘오토시’는 자리값과 환영을 겸한 작은 한 접시. 벽의 단자쿠 메뉴와 대장의 목소리가 오가는 활기가 공간의 질감을 만든다.',
            es: 'Un farol rojo marca la puerta. Dentro, la barra se mezcla con salas de tatami y mesas, pensado para compartir platos pequeños. El otōshi —un platito servido automáticamente al sentarse— es a la vez cargo por asiento y bienvenida. Las tiras de menú en la pared y la voz del maestro cruzando la sala crean la textura.',
            fr: 'Une lanterne rouge signale la porte. À l’intérieur, comptoir, salles en tatami et tables se mêlent, pensés pour partager de petites assiettes. L’otōshi — un petit plat servi automatiquement dès qu’on s’assoit — vaut à la fois droit de place et bienvenue. Les bandelettes de menu au mur et la voix du patron qui traverse la salle font la texture.',
            zh: '门口的红灯笼是标志。店内吧台、榻榻米包间与桌子混杂，为多人分享小碟菜而设计。入座后自动端上的“otōshi（下酒小菜）”兼作座位费与欢迎。墙上的纸条菜单和店主横贯全店的吆喝声，构成了空间的质感。',
            zht: '門口的紅燈籠是標誌。店內吧檯、榻榻米包間與桌子混雜，為多人分享小碟菜而設計。入座後自動端上的「otōshi（下酒小菜）」兼作座位費與歡迎。牆上的紙條菜單和店主橫貫全店的吆喝聲，構成了空間的質感。',
            pt: 'Uma lanterna vermelha marca a porta. Dentro, balcão, salas de tatami e mesas misturam-se, pensados para partilhar pratinhos. O otōshi — um pratinho servido automaticamente ao sentar — vale como taxa de lugar e boas-vindas. As tiras de menu na parede e a voz do mestre a cruzar a sala fazem a textura.',
            de: 'Eine rote Laterne markiert die Tür. Innen mischen sich Theke, Tatami-Räume und Tische — gebaut für kleine Teller zum Teilen. Das Otōshi, ein kleines Gericht, das automatisch beim Hinsetzen kommt, ist Sitzgebühr und Willkommen zugleich. Menüstreifen an der Wand und die Stimme des Meisters quer durch den Raum machen die Textur.',
            it: 'Una lanterna rossa segna la porta. Dentro, bancone, sale in tatami e tavoli si mescolano, pensati per condividere piattini. L’otōshi — un piattino servito automaticamente appena ci si siede — vale come coperto e benvenuto. Le strisce del menu alla parete e la voce del maestro che attraversa la sala fanno la texture.' },
    manners: { ja: '最初の一杯はまずビールで「乾杯」が定番の幕開け。注文は少しずつ、様子を見ながら追加していく。大瓶や徳利では隣の人の杯に注ぐ「お酌」が回り、注がれる側は杯を持ち上げる。会計は最後にまとめて、割り勘が標準。',
            en: 'The standard opening is a first beer and a collective “kanpai”. Orders go in little by little, watching the table’s pace. With a large bottle or tokkuri, you pour for others — oshaku — and the receiver lifts their cup. The bill comes at the end, usually split evenly.',
            ko: '첫 잔은 우선 맥주로 ‘간파이’가 정해진 오프닝. 주문은 조금씩, 분위기를 보며 추가한다. 큰 병이나 도쿠리에서는 옆 사람의 잔에 따라 주는 ‘오샤쿠’가 돌고, 받는 쪽은 잔을 들어 올린다. 계산은 마지막에 한꺼번에, 나눠 내기가 표준.',
            es: 'La apertura estándar es una primera cerveza y un «kanpai» colectivo. Se pide poco a poco, siguiendo el ritmo de la mesa. Con botella grande o tokkuri se sirve a los demás —oshaku— y quien recibe levanta su copa. La cuenta llega al final y suele dividirse a partes iguales.',
            fr: 'L’ouverture standard : une première bière et un « kanpai » collectif. On commande petit à petit, au rythme de la table. Avec une grande bouteille ou un tokkuri, on sert les autres — oshaku — et celui qui reçoit soulève sa coupe. L’addition vient à la fin, partagée à parts égales en général.',
            zh: '标准开场是先来一杯啤酒、集体“干杯（kanpai）”。点菜一点点来，看着桌上的节奏追加。大瓶或德利酒壶在桌上时要为别人斟酒（oshaku），被斟的人要举起杯子。账单最后一起结，通常平分。',
            zht: '標準開場是先來一杯啤酒、集體「乾杯（kanpai）」。點菜一點點來，看著桌上的節奏追加。大瓶或德利酒壺在桌上時要為別人斟酒（oshaku），被斟的人要舉起杯子。帳單最後一起結，通常平分。',
            pt: 'A abertura padrão é uma primeira cerveja e um «kanpai» coletivo. Pede-se pouco a pouco, ao ritmo da mesa. Com garrafa grande ou tokkuri, serve-se aos outros — oshaku — e quem recebe levanta a taça. A conta vem no fim e costuma dividir-se por igual.',
            de: 'Der Standarderöffnung: ein erstes Bier und ein gemeinsames „Kanpai“. Bestellt wird nach und nach, im Tempo des Tisches. Bei großer Flasche oder Tokkuri schenkt man anderen ein — Oshaku — und der Empfänger hebt seine Schale. Die Rechnung kommt am Ende, meist gleich geteilt.',
            it: 'L’apertura standard è una prima birra e un «kanpai» collettivo. Si ordina poco alla volta, seguendo il ritmo del tavolo. Con bottiglia grande o tokkuri si versa agli altri — oshaku — e chi riceve solleva la coppetta. Il conto arriva alla fine, di solito diviso in parti uguali.' },
    history: { ja: '江戸時代、酒屋の店先で客がそのまま飲む「居酒（いざけ）」が語源とされる。明治以降に料理を出す店へ育ち、戦後はサラリーマンの帰路の食堂兼酒場として全国に定着。赤提灯は安さと入りやすさの記号になった。',
            en: 'The name is traced to Edo-period sake shops where customers drank on the premises — “i-zake”, staying to drink. From Meiji onward it grew into a place that also served food; after the war it settled nationwide as the salaryman’s canteen-and-bar on the way home. The red lantern became a sign of cheapness and easy entry.',
            ko: '이름은 에도 시대에 술집 가게 앞에서 손님이 그대로 마시던 ‘이자케’에서 유래한다고 한다. 메이지 이후 요리를 내는 가게로 자랐고, 전후에는 샐러리맨의 귀갓길 식당 겸 술집으로 전국에 정착했다. 붉은 등은 싸고 들어가기 쉬움의 기호가 되었다.',
            es: 'El nombre se remonta a las tiendas de sake del período Edo donde el cliente bebía en el local: «i-zake», quedarse a beber. Desde Meiji creció hasta servir también comida; tras la guerra se asentó en todo el país como cantina-bar del asalariado de vuelta a casa. El farol rojo se volvió señal de baratura y entrada fácil.',
            fr: 'Le nom remonte aux boutiques de saké d’Edo où le client buvait sur place : « i-zake », rester pour boire. À partir de Meiji, l’endroit servit aussi à manger ; après la guerre, il devint dans tout le pays la cantine-bar du salarié sur le chemin du retour. La lanterne rouge devint le signe du bon marché et de l’entrée facile.',
            zh: '名称源于江户时代在清酒铺店头就地饮酒的“居酒（i-zake）”。明治以后逐渐变成也提供料理的店；战后作为上班族回家路上的食堂兼酒馆遍布全国。红灯笼成了便宜、好进门的符号。',
            zht: '名稱源於江戶時代在清酒舖店頭就地飲酒的「居酒（i-zake）」。明治以後逐漸變成也提供料理的店；戰後作為上班族回家路上的食堂兼酒館遍布全國。紅燈籠成了便宜、好進門的符號。',
            pt: 'O nome remonta às lojas de saqué do período Edo onde o cliente bebia no local: «i-zake», ficar para beber. A partir de Meiji passou a servir também comida; depois da guerra assentou em todo o país como cantina-bar do assalariado a caminho de casa. A lanterna vermelha tornou-se sinal de preço baixo e entrada fácil.',
            de: 'Der Name geht auf Sake-Läden der Edo-Zeit zurück, in denen Kunden vor Ort tranken — „I-zake“, bleiben zum Trinken. Ab Meiji wuchs der Ort zu einem Lokal mit Speisen; nach dem Krieg wurde er landesweit zur Kantinen-Bar des Salaryman auf dem Heimweg. Die rote Laterne wurde zum Zeichen für billig und leicht zugänglich.',
            it: 'Il nome risale alle botteghe di sake del periodo Edo dove il cliente beveva sul posto: «i-zake», restare a bere. Da Meiji in poi divenne un luogo che serviva anche cibo; nel dopoguerra si diffuse in tutto il paese come mensa-bar del salaryman sulla via di casa. La lanterna rossa divenne segno di economicità e facile accesso.' },
    lens: { ja: '居酒屋のホスピタリティは「速度の読み合い」にある。厨房もホールも、卓の杯の減りと会話の温度を見て次の皿の間合いを決める。転換点は、酒屋の片隅が本格的な料理の場になったこと——飲む場と食べる場の境界が溶け、日本の外食の標準形が生まれた。お通しは、知らない店でも「まず迎えられた」という感覚を全員に配る装置である。',
            en: 'Izakaya hospitality is a mutual reading of pace: kitchen and floor both watch how fast cups empty and how warm the talk runs, and time the next plate to it. The turning point was the sake-shop corner becoming a full kitchen — the boundary between drinking place and eating place dissolved, and Japan’s default dining-out form was born. The otōshi is a device that hands every guest, even in an unknown shop, the feeling of having been welcomed first.',
            ko: '이자카야의 호스피탈리티는 ‘속도의 서로 읽기’에 있다. 주방도 홀도 잔이 비는 속도와 대화의 온도를 보고 다음 접시의 간격을 정한다. 전환점은 술집의 한구석이 본격적인 요리의 장이 된 것——마시는 장과 먹는 장의 경계가 녹아 일본 외식의 표준형이 태어났다. 오토시는 모르는 가게에서도 ‘우선 환영받았다’는 감각을 모두에게 나눠 주는 장치다.',
            es: 'La hospitalidad del izakaya es una lectura mutua del ritmo: cocina y sala observan cómo se vacían las copas y cómo corre la charla, y ajustan el siguiente plato a ello. El punto de inflexión fue que el rincón de la tienda de sake se volviera cocina completa: se disolvió la frontera entre lugar de beber y de comer, y nació la forma japonesa estándar de comer fuera. El otōshi es un dispositivo que entrega a cada cliente, incluso en un local desconocido, la sensación de haber sido bienvenido primero.',
            fr: 'L’hospitalité de l’izakaya est une lecture mutuelle du rythme : cuisine et salle observent la vitesse à laquelle les coupes se vident et la chaleur de la conversation, et calent le plat suivant dessus. Le tournant : le coin de la boutique de saké devenu cuisine à part entière — la frontière entre lieu où l’on boit et lieu où l’on mange se dissout, et la forme japonaise standard du repas dehors naît. L’otōshi est un dispositif qui donne à chaque client, même dans une adresse inconnue, le sentiment d’avoir d’abord été accueilli.',
            zh: '居酒屋的待客之道在于“互相读取速度”：厨房和大厅都观察杯子空得多快、谈话有多热烈，据此决定下一道菜的时机。转折点是清酒铺的一角变成了完整的厨房——喝酒的场所与吃饭的场所边界消融，日本外出就餐的标准形态由此诞生。下酒小菜（otōshi）是一种装置：哪怕在陌生的店里，也让每位客人先获得“被欢迎了”的感觉。',
            zht: '居酒屋的待客之道在於「互相讀取速度」：廚房和大廳都觀察杯子空得多快、談話有多熱烈，據此決定下一道菜的時機。轉折點是清酒舖的一角變成了完整的廚房——喝酒的場所與吃飯的場所邊界消融，日本外出就餐的標準形態由此誕生。下酒小菜（otōshi）是一種裝置：哪怕在陌生的店裡，也讓每位客人先獲得「被歡迎了」的感覺。',
            pt: 'A hospitalidade do izakaya é uma leitura mútua do ritmo: cozinha e sala observam a rapidez com que as taças se esvaziam e o calor da conversa, e ajustam o prato seguinte a isso. O ponto de viragem foi o canto da loja de saqué tornar-se cozinha completa: dissolveu-se a fronteira entre lugar de beber e de comer, e nasceu a forma japonesa padrão de comer fora. O otōshi é um dispositivo que entrega a cada cliente, mesmo numa casa desconhecida, a sensação de ter sido primeiro acolhido.',
            de: 'Die Gastlichkeit der Izakaya ist ein gegenseitiges Lesen des Tempos: Küche und Service beobachten, wie schnell sich die Schalen leeren und wie warm das Gespräch läuft, und timen den nächsten Teller danach. Der Wendepunkt: Die Ecke des Sake-Ladens wurde eine volle Küche — die Grenze zwischen Trink- und Essort löste sich auf, und Japans Standardform des Ausgehens war geboren. Das Otōshi ist ein Gerät, das jedem Gast, selbst im unbekannten Lokal, das Gefühl gibt, zuerst willkommen geheißen worden zu sein.',
            it: 'L’ospitalità dell’izakaya è una lettura reciproca del ritmo: cucina e sala osservano quanto in fretta si svuotano le coppette e quanto è calda la conversazione, e regolano il piatto successivo su quello. La svolta: l’angolo della bottega di sake divenne una cucina completa — si dissolse il confine tra luogo del bere e del mangiare, e nacque la forma giapponese standard del mangiare fuori. L’otōshi è un dispositivo che consegna a ogni cliente, anche in un locale sconosciuto, la sensazione di essere stato prima accolto.' },
    rel: ['snack', 'japanbar', 'pojangmacha'] },
  /* ================= 3. BIERHALLE ================= */
  { id: 'bierhalle', sign: 'BIERHALLE', prop: 'stein', wall: '#2E2418', accent: '#E8CD85',
    name: { ja: 'ビアホール／ビアガーデン', en: 'Beer Hall & Beer Garden', ko: '비어홀/비어가든', es: 'Cervecería y jardín de cerveza', fr: 'Brasserie-halle et jardin de bière', zh: '啤酒馆与啤酒花园', zht: '啤酒館與啤酒花園', pt: 'Salão e jardim de cerveja', de: 'Bierhalle & Biergarten', it: 'Birreria e giardino della birra' },
    local: 'Bierhalle · Biergarten',
    place: { ja: 'ドイツ（特にバイエルン）', en: 'Germany (esp. Bavaria)', ko: '독일(특히 바이에른)', es: 'Alemania (esp. Baviera)', fr: 'Allemagne (surtout la Bavière)', zh: '德国（尤其巴伐利亚）', zht: '德國（尤其巴伐利亞）', pt: 'Alemanha (esp. Baviera)', de: 'Deutschland (v. a. Bayern)', it: 'Germania (spec. Baviera)' },
    form: { ja: '巨大なホールに長い共用テーブルが並び、見知らぬ者同士が肩を並べる。常連専用の「シュタムティッシュ」には標識が立つ。屋外のガーデンでは栗の木陰にベンチが広がり、ホール（給仕あり）とガーデン（セルフサービス）で流儀が分かれる。ジョッキは1リットルのマス。',
            en: 'Long communal tables fill a vast hall, strangers shoulder to shoulder. A marked “Stammtisch” is reserved for regulars. Outside, benches spread under chestnut trees; the hall (with service) and the garden (self-service) run on different rules. The standard measure is the one-litre Mass.',
            ko: '거대한 홀에 긴 공용 테이블이 늘어서고 낯선 사람들끼리 어깨를 나란히 한다. 단골 전용 ‘슈탐티슈’에는 표식이 선다. 야외 가든에서는 밤나무 그늘에 벤치가 펼쳐지고, 홀(서빙 있음)과 가든(셀프서비스)은 규칙이 다르다. 잔은 1리터 마스가 표준.',
            es: 'Mesas comunales largas llenan una sala inmensa, desconocidos hombro con hombro. Una «Stammtisch» señalada se reserva a los habituales. Fuera, los bancos se extienden bajo los castaños; la sala (con servicio) y el jardín (autoservicio) siguen reglas distintas. La medida estándar es la Mass de un litro.',
            fr: 'De longues tables communes remplissent une salle immense, inconnus épaule contre épaule. Une « Stammtisch » signalée est réservée aux habitués. Dehors, les bancs s’étendent sous les marronniers ; la halle (avec service) et le jardin (libre-service) suivent des règles différentes. La mesure standard est la Mass d’un litre.',
            zh: '巨大的大厅里排着长长的共用桌，陌生人肩并肩而坐。标着“Stammtisch”的桌子是熟客专座。室外花园里，栗树荫下铺开长凳；大厅（有服务）与花园（自助）的规矩不同。标准量是一升的“Mass”大杯。',
            zht: '巨大的大廳裡排著長長的共用桌，陌生人肩並肩而坐。標著「Stammtisch」的桌子是熟客專座。室外花園裡，栗樹蔭下鋪開長凳；大廳（有服務）與花園（自助）的規矩不同。標準量是一升的「Mass」大杯。',
            pt: 'Mesas comunais longas enchem um salão imenso, desconhecidos ombro a ombro. Uma «Stammtisch» assinalada é reservada aos habituais. Fora, os bancos espalham-se sob os castanheiros; o salão (com serviço) e o jardim (autosserviço) seguem regras distintas. A medida padrão é a Mass de um litro.',
            de: 'Lange Gemeinschaftstische füllen eine riesige Halle, Fremde Schulter an Schulter. Ein markierter Stammtisch ist den Stammgästen vorbehalten. Draußen breiten sich Bänke unter Kastanien aus; Halle (mit Bedienung) und Garten (Selbstbedienung) folgen verschiedenen Regeln. Das Standardmaß ist die Mass zu einem Liter.',
            it: 'Lunghi tavoli comuni riempiono una sala immensa, sconosciuti spalla a spalla. Una «Stammtisch» segnalata è riservata agli abituali. Fuori, le panche si stendono sotto i castagni; la sala (con servizio) e il giardino (self-service) seguono regole diverse. La misura standard è la Mass da un litro.' },
    manners: { ja: '乾杯の「プロースト」は目を合わせて。空いた共用テーブルの席は断らずに相席するのが礼儀で、ガーデンでは自分の食べ物を持ち込める代わりに飲み物は店で買う。ホールの給仕係は大量のジョッキを両手に運ぶのが誇りで、会計は席で現金が基本形だった。',
            en: 'A “Prost” is made with eye contact. An empty seat at a communal table is shared without ceremony; in the garden you may bring your own food but buy your drinks there. Hall servers pride themselves on carrying fistfuls of steins at once, and the bill traditionally settles at the table, in cash.',
            ko: '‘프로스트’ 건배는 눈을 맞추고. 빈 공용 테이블 자리는 격식 없이 합석하는 것이 예의이고, 가든에서는 자기 음식을 가져올 수 있는 대신 음료는 가게에서 산다. 홀의 서빙 담당은 한가득 맥주잔을 양손에 드는 것을 자랑으로 여기며, 계산은 자리에서 현금으로 하는 것이 전통적인 형태였다.',
            es: 'El «Prost» se hace con contacto visual. Un asiento libre en una mesa comunal se comparte sin ceremonia; en el jardín puedes traer tu comida pero compras allí las bebidas. Los camareros de la sala se enorgullecen de llevar puñados de jarras a la vez, y la cuenta se saldaba tradicionalmente en la mesa, en efectivo.',
            fr: 'Le « Prost » se fait les yeux dans les yeux. Une place libre à une table commune se partage sans cérémonie ; au jardin, on peut apporter sa nourriture mais on y achète ses boissons. Les serveurs de la halle sont fiers de porter des poignées de chopes à la fois, et l’addition se réglait traditionnellement à table, en espèces.',
            zh: '说“Prost（干杯）”时要对视。共用桌的空位无需客套即可拼桌；花园里可以自带食物，但饮料必须在店里买。大厅服务员以双手端满一堆啤酒杯为荣，账单传统上在桌边以现金结清。',
            zht: '說「Prost（乾杯）」時要對視。共用桌的空位無需客套即可拼桌；花園裡可以自帶食物，但飲料必須在店裡買。大廳服務員以雙手端滿一堆啤酒杯為榮，帳單傳統上在桌邊以現金結清。',
            pt: 'O «Prost» faz-se com contacto visual. Um lugar livre numa mesa comunal partilha-se sem cerimónia; no jardim pode trazer a sua comida, mas compra lá as bebidas. Os empregados do salão orgulham-se de carregar punhados de canecas de uma vez, e a conta saldava-se tradicionalmente na mesa, em dinheiro.',
            de: 'Zum „Prost“ gehört Blickkontakt. Ein freier Platz am Gemeinschaftstisch wird ohne Zeremonie geteilt; im Garten darf man eigenes Essen mitbringen, kauft die Getränke aber dort. Die Kellner der Halle sind stolz darauf, fäusteweise Krüge auf einmal zu tragen, und die Rechnung wurde traditionell am Tisch in bar beglichen.',
            it: 'Il «Prost» si fa con contatto visivo. Un posto libero a un tavolo comune si condivide senza cerimonie; in giardino puoi portare il tuo cibo ma compri lì le bevande. I camerieri della sala sono orgogliosi di portare pugni di boccali alla volta, e il conto tradizionalmente si saldava al tavolo, in contanti.' },
    history: { ja: '修道院の醸造所と、夏の貯蔵庫（ラガーケラー）の上に生えた栗の木陰が起源。醸造所が直接売る権利と「食べ物は売らない」取り決めから、客が食事を持ち込むガーデンの形が生まれた。1810年の王室の婚礼祝いがオクトーバーフェストの始まりとされる。',
            en: 'Its roots are monastic breweries and the chestnut shade planted over summer lagering cellars. From the brewers’ right to sell directly — paired with the rule that they not sell food — came the garden form in which guests bring their own meals. A royal wedding celebration in 1810 is counted as the start of Oktoberfest.',
            ko: '수도원 양조장과 여름 저장고(라거켈러) 위에 심긴 밤나무 그늘이 기원. 양조장이 직접 팔 권리와 ‘음식은 팔지 않는다’는 약속에서 손님이 식사를 가져오는 가든의 형태가 생겨났다. 1810년의 왕실 결혼 축하가 옥토버페스트의 시작으로 여겨진다.',
            es: 'Sus raíces son las cervecerías monásticas y la sombra de castaños plantada sobre las bodegas de guarda estivales. Del derecho de los cerveceros a vender directamente —junto a la regla de no vender comida— nació la forma del jardín en que el cliente trae su propia comida. Una boda real en 1810 se cuenta como el inicio del Oktoberfest.',
            fr: 'Ses racines : les brasseries monastiques et l’ombre des marronniers plantés sur les caves de garde estivales. Du droit des brasseurs de vendre directement — joint à la règle de ne pas vendre de nourriture — naquit la forme du jardin où le client apporte son repas. Une fête de mariage royal en 1810 passe pour le début de l’Oktoberfest.',
            zh: '其源头是修道院啤酒厂，以及种在夏季贮藏窖（拉格窖）上方遮阴的栗树。啤酒厂拥有直销权、同时被规定不得卖食物——于是诞生了客人自带餐食的花园形态。1810年的一场王室婚礼庆典被视为啤酒节（Oktoberfest）的开端。',
            zht: '其源頭是修道院啤酒廠，以及種在夏季貯藏窖（拉格窖）上方遮陰的栗樹。啤酒廠擁有直銷權、同時被規定不得賣食物——於是誕生了客人自帶餐食的花園形態。1810年的一場王室婚禮慶典被視為啤酒節（Oktoberfest）的開端。',
            pt: 'As suas raízes são as cervejarias monásticas e a sombra dos castanheiros plantados sobre as caves de guarda de verão. Do direito dos cervejeiros de vender diretamente — junto à regra de não vender comida — nasceu a forma do jardim em que o cliente traz a sua própria refeição. Uma festa de casamento real em 1810 é contada como o início da Oktoberfest.',
            de: 'Seine Wurzeln sind Klosterbrauereien und der Kastanienschatten über den sommerlichen Lagerkellern. Aus dem Recht der Brauer zum Direktverkauf — verbunden mit der Regel, kein Essen zu verkaufen — entstand die Gartenform, in der Gäste ihre Mahlzeit selbst mitbringen. Ein königliches Hochzeitsfest von 1810 gilt als Beginn des Oktoberfests.',
            it: 'Le sue radici sono i birrifici monastici e l’ombra dei castagni piantati sopra le cantine di lagerizzazione estive. Dal diritto dei birrai di vendere direttamente — unito alla regola di non vendere cibo — nacque la forma del giardino in cui l’ospite porta il proprio pasto. Una festa di nozze reali del 1810 è considerata l’inizio dell’Oktoberfest.' },
    lens: { ja: 'ビアホールは「大規模ホスピタリティ」の実験場である。数千人に、少ない品目を、速く、同じ品質で——給仕の動線と共用テーブルがそれを可能にした。転換点は相席の制度化で、見知らぬ者と肩を並べることが「失礼」ではなく「祝祭の条件」に反転した。シュタムティッシュはその中で常連の居場所を保証する小さな聖域として機能する。',
            en: 'The beer hall is a laboratory of hospitality at scale: thousands served, few dishes, fast, at even quality — made possible by service routes and communal tables. The turning point was institutionalised table-sharing: sitting shoulder to shoulder with strangers flipped from rudeness to a condition of festivity. Within it, the Stammtisch works as a small sanctuary guaranteeing regulars their place.',
            ko: '비어홀은 ‘대규모 호스피탈리티’의 실험장이다. 수천 명에게 적은 품목을 빠르게, 같은 품질로——서빙 동선과 공용 테이블이 그것을 가능하게 했다. 전환점은 합석의 제도화로, 낯선 사람과 어깨를 나란히 하는 것이 ‘무례’에서 ‘축제의 조건’으로 뒤집혔다. 그 안에서 슈탐티슈는 단골의 자리를 보장하는 작은 성역으로 기능한다.',
            es: 'La cervecería es un laboratorio de hospitalidad a gran escala: miles de personas servidas, pocos platos, rápido y con calidad uniforme, gracias a los recorridos de servicio y las mesas comunales. El punto de inflexión fue la mesa compartida institucionalizada: sentarse hombro con hombro con desconocidos pasó de grosería a condición de la fiesta. Dentro de ella, la Stammtisch funciona como un pequeño santuario que garantiza su sitio a los habituales.',
            fr: 'La halle à bière est un laboratoire de l’hospitalité à grande échelle : des milliers de personnes servies, peu de plats, vite et à qualité égale — rendus possibles par les circuits de service et les tables communes. Le tournant fut la table partagée institutionnalisée : s’asseoir épaule contre épaule avec des inconnus passa de l’impolitesse à la condition de la fête. En son sein, la Stammtisch fonctionne comme un petit sanctuaire garantissant leur place aux habitués.',
            zh: '啤酒馆是“大规模待客之道”的实验室：数千名客人、很少的菜品、快速且品质均匀——靠服务动线与共用桌实现。转折点是拼桌的制度化：与陌生人肩并肩从“失礼”翻转成“节庆的条件”。在其中，熟客专桌（Stammtisch）像一座小小的圣所，保证熟客永远有自己的位置。',
            zht: '啤酒館是「大規模待客之道」的實驗室：數千名客人、很少的菜品、快速且品質均勻——靠服務動線與共用桌實現。轉折點是拼桌的制度化：與陌生人肩並肩從「失禮」翻轉成「節慶的條件」。在其中，熟客專桌（Stammtisch）像一座小小的聖所，保證熟客永遠有自己的位置。',
            pt: 'O salão de cerveja é um laboratório de hospitalidade em escala: milhares servidos, poucos pratos, depressa e com qualidade uniforme — tornados possíveis pelas rotas de serviço e pelas mesas comunais. O ponto de viragem foi a mesa partilhada institucionalizada: sentar-se ombro a ombro com desconhecidos passou de grosseria a condição da festa. Dentro dela, a Stammtisch funciona como um pequeno santuário que garante o lugar aos habituais.',
            de: 'Die Bierhalle ist ein Labor der Gastlichkeit im großen Maßstab: Tausende bedient, wenige Gerichte, schnell und in gleicher Qualität — möglich durch Servicewege und Gemeinschaftstische. Der Wendepunkt war das institutionalisierte Tischteilen: Schulter an Schulter mit Fremden zu sitzen, kippte von Unhöflichkeit zur Bedingung des Festes. Darin wirkt der Stammtisch als kleines Heiligtum, das Stammgästen ihren Platz garantiert.',
            it: 'La birreria è un laboratorio di ospitalità su larga scala: migliaia di persone servite, pochi piatti, in fretta e con qualità uniforme — resi possibili dai percorsi di servizio e dai tavoli comuni. La svolta fu la tavola condivisa istituzionalizzata: sedersi spalla a spalla con sconosciuti passò da scortesia a condizione della festa. Al suo interno, la Stammtisch funziona come un piccolo santuario che garantisce il posto agli abituali.' },
    rel: ['pub', 'taverna', 'cantina'] },

  /* ================= 4. BODEGA / TASCA ================= */
  { id: 'bodega', sign: 'BODEGA', prop: 'barrel', wall: '#3B2417', accent: '#E3C878',
    name: { ja: 'ボデガ／タスカ', en: 'Bodega & Tasca', ko: '보데가/타스카', es: 'Bodega y tasca', fr: 'Bodega et tasca', zh: '酒窖小馆与小酒馆（bodega/tasca）', zht: '酒窖小館與小酒館（bodega/tasca）', pt: 'Bodega e tasca', de: 'Bodega & Tasca', it: 'Bodega e tasca' },
    local: 'Bodega · Tasca',
    place: { ja: 'スペイン', en: 'Spain', ko: '스페인', es: 'España', fr: 'Espagne', zh: '西班牙', zht: '西班牙', pt: 'Espanha', de: 'Spanien', it: 'Spagna' },
    form: { ja: 'ボデガは本来ワインの貯蔵・量り売りの店で、樽から直接注ぐ一角が飲み場になった。タスカはタイル張りの小さな酒場で、立ち飲みのカウンターが中心。グラスは小さく、量は少なく、滞在は短い——店自体が「一軒で終わらない夜」のために設計されている。',
            en: 'A bodega is originally a wine storehouse selling by measure, whose corner for drawing wine straight from the barrel became a drinking spot. A tasca is a small tiled tavern centred on a standing counter. Glasses are small, measures short, stays brief — the place itself is designed for a night that never ends in one bar.',
            ko: '보데가는 원래 와인을 저장하고 되팔이하던 가게로, 통에서 직접 따르는 한구석이 술자리가 되었다. 타스카는 타일을 붙인 작은 술집으로 서서 마시는 카운터가 중심. 잔은 작고 양은 적으며 머무름은 짧다——가게 자체가 ‘한 집에서 끝나지 않는 밤’을 위해 설계되어 있다.',
            es: 'La bodega es en origen un almacén de vino que vende a granel, cuyo rincón para sacar vino directo de la barrica se volvió lugar de bebida. La tasca es una pequeña taberna de azulejos centrada en una barra de pie. Vasos pequeños, medidas cortas, estancias breves: el local mismo está diseñado para una noche que nunca termina en un solo bar.',
            fr: 'La bodega est à l’origine un entrepôt de vin vendant au détail, dont le coin où l’on tire le vin au tonneau devint un lieu où boire. La tasca est une petite taverne carrelée centrée sur un comptoir debout. Verres petits, mesures courtes, haltes brèves — le lieu lui-même est conçu pour une nuit qui ne finit jamais dans un seul bar.',
            zh: 'Bodega 本是储酒、按量售酒的店，从酒桶直接取酒的一角变成了饮酒处。Tasca 是贴着瓷砖的小酒馆，以站饮吧台为中心。杯子小、量少、停留短——店本身就是为“一晚不止一家店”的夜晚而设计的。',
            zht: 'Bodega 本是儲酒、按量售酒的店，從酒桶直接取酒的一角變成了飲酒處。Tasca 是貼著瓷磚的小酒館，以站飲吧檯為中心。杯子小、量少、停留短——店本身就是為「一晚不止一家店」的夜晚而設計的。',
            pt: 'A bodega é originalmente um armazém de vinho que vende a granel, cujo canto para tirar vinho direto do barril se tornou lugar de bebida. A tasca é uma pequena taberna de azulejos centrada num balcão de pé. Copos pequenos, medidas curtas, estadias breves — o próprio lugar é desenhado para uma noite que nunca acaba num só bar.',
            de: 'Die Bodega ist ursprünglich ein Weinlager mit Verkauf nach Maß, dessen Ecke zum Zapfen direkt vom Fass zum Trinkort wurde. Die Tasca ist eine kleine, geflieste Taverne um eine Stehtheke. Gläser klein, Mengen kurz, Aufenthalte brief — der Ort selbst ist für eine Nacht gebaut, die nie in einer einzigen Bar endet.',
            it: 'La bodega è in origine un magazzino di vino che vende a misura, il cui angolo per spillare vino dalla botte divenne luogo di bevuta. La tasca è una piccola taverna piastrellata centrata su un bancone in piedi. Bicchieri piccoli, misure corte, soste brevi — il luogo stesso è disegnato per una notte che non finisce mai in un solo bar.' },
    manners: { ja: '作法は「タペオ」——店を渡り歩き、各店で小さな一杯とタパスをひとつ。ベルモットは昼食前の「ベルモットの時間」に。昔のボデガでは付けが樽や壁にチョークで記された。会計は最後にまとめて申告する店もあり、客の正直さが前提の文化だった。',
            en: 'The governing custom is the tapeo: moving from bar to bar, one small drink and one tapa in each. Vermouth belongs to the pre-lunch “vermouth hour”. In old bodegas the tab was chalked on barrels or walls. Some places still settle the bill on the customer’s declaration at the end — a culture built on the guest’s honesty.',
            ko: '예법을 지배하는 것은 ‘타페오’——가게를 옮겨 다니며 각 가게에서 작은 한 잔과 타파스 하나. 베르무트는 점심 전의 ‘베르무트 시간’에. 옛 보데가에서는 외상이 통이나 벽에 분필로 적혔다. 지금도 마지막에 손님의 신고로 계산하는 가게가 있어, 손님의 정직함이 전제인 문화였다.',
            es: 'La costumbre que manda es el tapeo: ir de bar en bar, una copa pequeña y una tapa en cada uno. El vermut pertenece a la «hora del vermut», antes de comer. En las bodegas antiguas la cuenta se apuntaba con tiza en barricas o paredes. Algunos locales aún cobran según lo que el cliente declara al final: una cultura fundada en la honestidad del cliente.',
            fr: 'La coutume qui règne est le tapeo : aller de bar en bar, un petit verre et une tapa dans chacun. Le vermouth appartient à « l’heure du vermouth », avant le déjeuner. Dans les vieilles bodegas, l’ardoise se notait à la craie sur les tonneaux ou les murs. Certains lieux règlent encore selon la déclaration du client à la fin : une culture fondée sur son honnêteté.',
            zh: '主导的习俗是“tapeo（串店吃塔帕）”：一家家店走，每家一小杯加一份塔帕。味美思属于午餐前的“味美思时间”。老酒窖里，账目用粉笔记在酒桶或墙上。有些店至今仍按客人最后自己申报的数目结账——一种建立在客人诚实之上的文化。',
            zht: '主導的習俗是「tapeo（串店吃塔帕）」：一家家店走，每家一小杯加一份塔帕。味美思屬於午餐前的「味美思時間」。老酒窖裡，帳目用粉筆記在酒桶或牆上。有些店至今仍按客人最後自己申報的數目結帳——一種建立在客人誠實之上的文化。',
            pt: 'O costume que manda é o tapeo: ir de bar em bar, um copo pequeno e uma tapa em cada um. O vermute pertence à «hora do vermute», antes do almoço. Nas bodegas antigas, a conta apontava-se a giz em barris ou paredes. Alguns lugares ainda cobram segundo a declaração do cliente no fim: uma cultura fundada na sua honestidade.',
            de: 'Der herrschende Brauch ist das Tapeo: von Bar zu Bar ziehen, je ein kleines Glas und eine Tapa. Wermut gehört zur „Wermutstunde“ vor dem Mittagessen. In alten Bodegas wurde die Zeche mit Kreide auf Fässer oder Wände geschrieben. Manche Lokale rechnen bis heute nach der Erklärung des Gastes am Ende ab — eine Kultur, gebaut auf seine Ehrlichkeit.',
            it: 'L’usanza che comanda è il tapeo: andare di bar in bar, un bicchierino e una tapa in ciascuno. Il vermut appartiene all’«ora del vermut», prima di pranzo. Nelle vecchie bodegas il conto si segnava col gesso su botti o pareti. Alcuni locali ancora oggi fanno pagare secondo la dichiarazione del cliente alla fine: una cultura fondata sulla sua onestà.' },
    history: { ja: 'ボデガはワイン産地と都市の酒蔵が起源で、量り売りの客が店先で味見する習慣が飲み場化した。タスカは19世紀の労働者の安酒場として広がり、フランコ期を経ても街区の社交場であり続けた。日曜昼のベルモット文化は、ミサ後の家族の外出と結びついて定着した。',
            en: 'Bodegas began as wine storehouses of producing regions and cities, where the tasting habit of measure-buyers turned the shopfront into a drinking place. Tascas spread in the 19th century as cheap workers’ taverns and stayed the neighbourhood’s social room through the Franco years. Sunday vermouth culture settled in by attaching itself to the family outing after mass.',
            ko: '보데가는 와인 산지와 도시의 술 창고가 기원으로, 되팔이 손님이 가게 앞에서 맛보던 습관이 술자리로 변했다. 타스카는 19세기 노동자의 싼 술집으로 퍼졌고 프랑코 시대를 지나서도 동네의 사교장으로 남았다. 일요일 낮의 베르무트 문화는 미사 후 가족 외출과 결합해 정착했다.',
            es: 'Las bodegas nacieron como almacenes de vino de regiones productoras y ciudades, donde la cata de los compradores a granel volvió el escaparate un lugar de bebida. Las tascas se extendieron en el siglo XIX como tabernas baratas de obreros y siguieron siendo el salón social del barrio durante el franquismo. La cultura del vermut dominical se asentó uniéndose a la salida familiar tras la misa.',
            fr: 'Les bodegas naquirent comme entrepôts de vin des régions productrices et des villes, où la dégustation des acheteurs au détail fit de la devanture un lieu où boire. Les tascas se répandirent au XIXe siècle comme tavernes bon marché d’ouvriers et restèrent le salon social du quartier sous le franquisme. La culture du vermouth du dimanche s’installa en s’attachant à la sortie familiale après la messe.',
            zh: 'Bodega 起源于产酒区与城市的酒仓，按量买酒的客人在店头品尝的习惯把门面变成了饮酒处。Tasca 在19世纪作为廉价工人酒馆扩散，在佛朗哥时期也一直是街区的社交室。周日味美思文化与弥撒后的家庭外出结合而扎根。',
            zht: 'Bodega 起源於產酒區與城市的酒倉，按量買酒的客人在店頭品嚐的習慣把門面變成了飲酒處。Tasca 在19世紀作為廉價工人酒館擴散，在佛朗哥時期也一直是街區的社交室。周日味美思文化與彌撒後的家庭外出結合而扎根。',
            pt: 'As bodegas nasceram como armazéns de vinho de regiões produtoras e cidades, onde a prova dos compradores a granel tornou a montra um lugar de bebida. As tascas espalharam-se no século XIX como tabernas baratas de operários e continuaram a ser a sala social do bairro durante o franquismo. A cultura do vermute de domingo assentou ligando-se ao passeio familiar depois da missa.',
            de: 'Bodegas begannen als Weinlager der Anbaugebiete und Städte, wo die Verkostungsgewohnheit der Maßkäufer die Ladenfront zum Trinkort machte. Tascas verbreiteten sich im 19. Jahrhundert als billige Arbeitertavernen und blieben auch in den Franco-Jahren der soziale Raum des Viertels. Die sonntägliche Wermutkultur setzte sich fest, indem sie sich an den Familienausflug nach der Messe band.',
            it: 'Le bodegas nacquero come magazzini di vino di regioni produttrici e città, dove l’abitudine all’assaggio dei compratori a misura rese la vetrina un luogo di bevuta. Le tascas si diffusero nell’Ottocento come taverne economiche degli operai e restarono la sala sociale del quartiere negli anni del franchismo. La cultura del vermut domenicale si consolidò legandosi all’uscita familiare dopo la messa.' },
    lens: { ja: 'スペインの酒場文化は「移動するホスピタリティ」である。店は目的地ではなく経路の結び目で、客は一軒に所有されず街全体に迎えられる。転換点はタパスの無料／小皿化の普及——小さな食べ物が小さな一杯に付き、夜を長く薄く伸ばす技術になった。チョークの付け帳が示すように、信用は店と客の双方通行で成り立つ。',
            en: 'Spanish bar culture is hospitality in motion. The bar is not a destination but a knot in a route; the guest belongs to no single house but is welcomed by the whole street. The turning point was the spread of the small, sometimes free tapa: a little food attached to a little drink became a technology for stretching the night long and thin. As the chalked tabs show, trust runs in both directions between house and guest.',
            ko: '스페인 술집 문화는 ‘이동하는 호스피탈리티’다. 가게는 목적지가 아니라 경로의 매듭이며, 손님은 한 집에 소유되지 않고 거리 전체에 환영받는다. 전환점은 작고 때로는 무료인 타파스의 보급——작은 음식이 작은 한 잔에 붙어 밤을 길고 얇게 늘리는 기술이 되었다. 분필 외상 장부가 보여 주듯 신용은 가게와 손님 쌍방향으로 성립한다.',
            es: 'La cultura de bar española es hospitalidad en movimiento. El bar no es un destino sino un nudo en una ruta; el cliente no pertenece a una sola casa, lo acoge la calle entera. El punto de inflexión fue la difusión de la tapa pequeña, a veces gratuita: un poco de comida unido a una copa pequeña se volvió una tecnología para estirar la noche, larga y fina. Como muestran las cuentas a tiza, la confianza corre en ambas direcciones entre la casa y el cliente.',
            fr: 'La culture de bar espagnole est une hospitalité en mouvement. Le bar n’est pas une destination mais un nœud dans un itinéraire ; le client n’appartient à aucune maison, c’est la rue entière qui l’accueille. Le tournant fut la diffusion de la tapa petite, parfois gratuite : un peu de nourriture joint à un petit verre devint une technologie pour étirer la nuit, longue et fine. Comme le montrent les ardoises à la craie, la confiance circule dans les deux sens entre la maison et le client.',
            zh: '西班牙酒馆文化是“移动中的待客之道”。酒馆不是目的地，而是路线上的一个结；客人不属于任何一家店，而是被整条街欢迎。转折点是小份、有时免费的塔帕的普及：一小口食物配一小杯酒，成了把夜晚拉得又长又薄的技术。正如粉笔账目所示，信任在店家与客人之间是双向的。',
            zht: '西班牙酒館文化是「移動中的待客之道」。酒館不是目的地，而是路線上的一個結；客人不屬於任何一家店，而是被整條街歡迎。轉折點是小份、有時免費的塔帕的普及：一小口食物配一小杯酒，成了把夜晚拉得又長又薄的技術。正如粉筆帳目所示，信任在店家與客人之間是雙向的。',
            pt: 'A cultura de bar espanhola é hospitalidade em movimento. O bar não é um destino, mas um nó num percurso; o cliente não pertence a uma só casa, é acolhido pela rua inteira. O ponto de viragem foi a difusão da tapa pequena, por vezes gratuita: um pouco de comida unido a um copo pequeno tornou-se uma tecnologia para esticar a noite, longa e fina. Como mostram as contas a giz, a confiança corre nos dois sentidos entre a casa e o cliente.',
            de: 'Spanische Barkultur ist Gastlichkeit in Bewegung. Die Bar ist kein Ziel, sondern ein Knoten in einer Route; der Gast gehört keinem einzigen Haus, ihn heißt die ganze Straße willkommen. Der Wendepunkt war die Verbreitung der kleinen, manchmal kostenlosen Tapa: Etwas Essen an einem kleinen Glas wurde eine Technik, die Nacht lang und dünn zu ziehen. Wie die Kreideanschreibungen zeigen, läuft Vertrauen in beide Richtungen zwischen Haus und Gast.',
            it: 'La cultura di bar spagnola è ospitalità in movimento. Il bar non è una destinazione ma un nodo in un percorso; il cliente non appartiene a una sola casa, lo accoglie l’intera strada. La svolta fu la diffusione della tapa piccola, a volte gratuita: un po’ di cibo unito a un bicchierino divenne una tecnologia per allungare la notte, lunga e sottile. Come mostrano i conti a gesso, la fiducia corre in entrambe le direzioni tra casa e cliente.' },
    rel: ['osteria', 'cantina', 'taverna'] },

  /* ================= 5. SNACK ================= */
  { id: 'snack', sign: 'スナック', prop: 'mic', wall: '#2A1E2E', accent: '#E8CD85',
    name: { ja: 'スナック', en: 'The Snack Bar', ko: '스낵바', es: 'El bar «snack»', fr: 'Le bar « snack »', zh: '小酒吧（Snack）', zht: '小酒吧（Snack）', pt: 'O bar «snack»', de: 'Die Snack-Bar', it: 'Lo «snack» bar' },
    local: 'スナック',
    place: { ja: '日本', en: 'Japan', ko: '일본', es: 'Japón', fr: 'Japon', zh: '日本', zht: '日本', pt: 'Japão', de: 'Japan', it: 'Giappone' },
    form: { ja: '繁華街のビルの一室、10席に満たないカウンターが中心の小さな箱。客の名前札の付いたキープボトルが棚に並び、カラオケのモニターと小さなステージがある。「ママ（またはマスター）」が一人で回し、料理は乾き物や手作りの小鉢が少し。',
            en: 'A small room in a nightlife building: a counter of fewer than ten seats at the centre. Kept bottles bearing regulars’ name tags line the shelves; there is a karaoke screen and a tiny stage. The “mama” (or master) runs it alone, with a few dry snacks and small home-made dishes.',
            ko: '유흥가 빌딩의 한 칸, 10석이 채 안 되는 카운터가 중심인 작은 상자. 단골의 이름표가 붙은 킵 보틀이 선반에 늘어서고, 가라오케 모니터와 작은 무대가 있다. ‘마마(또는 마스터)’가 혼자 운영하며, 마른 안주와 손수 만든 작은 반찬이 조금 나온다.',
            es: 'Una salita en un edificio de ocio nocturno: una barra de menos de diez asientos en el centro. Las botellas guardadas con la etiqueta de los habituales llenan las estanterías; hay pantalla de karaoke y un escenario diminuto. La «mamá» (o el máster) lo lleva sola, con algunos aperitivos secos y platitos caseros.',
            fr: 'Une petite salle dans un immeuble de nuit : un comptoir de moins de dix places au centre. Les bouteilles gardées, étiquetées au nom des habitués, tapissent les étagères ; il y a un écran de karaoké et une scène minuscule. La « mama » (ou le master) tient seule la maison, avec quelques amuse-gueules secs et de petits plats maison.',
            zh: '繁华街大楼里的一间小屋：不到十个座位的吧台是中心。贴着熟客名牌的存酒瓶排满货架，有卡拉OK屏幕和小小的舞台。“妈妈桑（或店主）”独自经营，配几样干点心和手工小菜。',
            zht: '繁華街大樓裡的一間小屋：不到十個座位的吧檯是中心。貼著熟客名牌的存酒瓶排滿貨架，有卡拉OK螢幕和小小的舞台。「媽媽桑（或店主）」獨自經營，配幾樣乾點心和手工小菜。',
            pt: 'Uma salinha num edifício de vida noturna: um balcão de menos de dez lugares ao centro. Garrafas guardadas com etiquetas dos habituais forram as prateleiras; há um ecrã de karaoké e um palco minúsculo. A «mama» (ou o master) gere sozinha, com alguns petiscos secos e pratinhos caseiros.',
            de: 'Ein kleiner Raum in einem Vergnügungsgebäude: eine Theke mit weniger als zehn Plätzen im Zentrum. Hinterlegte Flaschen mit Namensschildern der Stammgäste säumen die Regale; es gibt einen Karaoke-Bildschirm und eine winzige Bühne. Die „Mama“ (oder der Master) führt ihn allein, mit ein paar trockenen Snacks und kleinen hausgemachten Gerichten.',
            it: 'Una stanzina in un edificio della vita notturna: un bancone da meno di dieci posti al centro. Bottiglie tenute in custodia con le targhette degli abituali foderano gli scaffali; ci sono uno schermo per karaoke e un palchetto minuscolo. La «mama» (o il master) lo gestisce da sola, con qualche snack secco e piattini fatti in casa.' },
    manners: { ja: '一見さんは常連の紹介が要る店も多く、扉の敷居が高い分、中では「知られていること」が通貨になる。自分のボトルは自分で注がずママに任せるのが作法。カラオケは順番を守り、他人の歌には手拍子。料金はセット料金＋ボトルキープが基本形。',
            en: 'Many snacks effectively require an introduction from a regular; the threshold is high, and inside, “being known” is the currency. You do not pour from your own kept bottle — the mama pours. Karaoke turns are respected, and others’ songs get applause. Pricing is typically a set charge plus bottle-keep.',
            ko: '처음 손님은 단골의 소개가 필요한 가게도 많아 문턱이 높은 대신, 안에서는 ‘알려져 있는 것’이 화폐가 된다. 자기 킵 보틀은 스스로 따르지 않고 마마에게 맡기는 것이 예법. 가라오케는 순서를 지키고 남의 노래에는 박수. 요금은 세트 요금+보틀 킵이 기본형.',
            es: 'Muchos snacks exigen en la práctica la presentación de un habitual; el umbral es alto y, dentro, «ser conocido» es la moneda. No te sirves de tu propia botella guardada: la sirve la mamá. En el karaoke se respeta el turno y se aplaude la canción ajena. El precio suele ser un cargo fijo más la botella en custodia.',
            fr: 'Beaucoup de snacks exigent en pratique d’être introduit par un habitué ; le seuil est haut et, dedans, « être connu » est la monnaie. On ne se sert pas de sa propre bouteille gardée : c’est la mama qui verse. Au karaoké, on respecte les tours et l’on applaudit la chanson des autres. Le prix est en général un forfait plus la bouteille en consigne.',
            zh: '许多小酒吧实际上需要熟客介绍才能进门，门槛虽高，但进门后“被认识”就是货币。自己的存酒不自己倒，由妈妈桑来斟。卡拉OK要守顺序，别人的歌要鼓掌。收费通常是套餐费加存酒制。',
            zht: '許多小酒吧實際上需要熟客介紹才能進門，門檻雖高，但進門後「被認識」就是貨幣。自己的存酒不自己倒，由媽媽桑來斟。卡拉OK要守順序，別人的歌要鼓掌。收費通常是套餐費加存酒制。',
            pt: 'Muitos snacks exigem na prática a apresentação de um habitual; o limiar é alto e, lá dentro, «ser conhecido» é a moeda. Não se serve da sua própria garrafa guardada: quem serve é a mama. No karaoké respeitam-se os turnos e aplaudem-se as canções dos outros. O preço é tipicamente um valor fixo mais a garrafa em custódia.',
            de: 'Viele Snacks verlangen praktisch die Einführung durch einen Stammgast; die Schwelle ist hoch, und drinnen ist „bekannt sein“ die Währung. Aus der eigenen hinterlegten Flasche schenkt man sich nicht selbst ein — die Mama schenkt ein. Beim Karaoke werden Reihenfolgen respektiert und fremde Lieder beklatscht. Der Preis ist typischerweise ein Set-Preis plus Flaschenverwahrung.',
            it: 'Molti snack richiedono in pratica l’introduzione di un abituale; la soglia è alta e, dentro, «essere conosciuti» è la moneta. Non ci si versa dalla propria bottiglia in custodia: versa la mama. Al karaoke si rispettano i turni e si applaudono le canzoni altrui. Il prezzo è tipicamente una quota fissa più la bottiglia in custodia.' },
    history: { ja: '戦後のバーを母体に、1964年の東京オリンピック前後の夜の街で増えたとされる。クラブより安く、バーより砕けた受け皿として高度成長期に全国の地方都市まで広がった。1970年代のカラオケの普及が、客が「聴く側」から「歌う側」に回る転機になった。',
            en: 'Born from post-war bars, snacks multiplied in the nightlife districts around the 1964 Tokyo Olympics. Cheaper than clubs and looser than bars, they spread to provincial cities through the high-growth era. The spread of karaoke in the 1970s turned guests from listeners into performers.',
            ko: '전후의 바를 모체로, 1964년 도쿄 올림픽 전후의 밤거리에서 늘었다고 한다. 클럽보다 싸고 바보다 격식 없는 받아들임의 장으로 고도성장기에 전국의 지방 도시까지 퍼졌다. 1970년대 가라오케의 보급이 손님을 ‘듣는 쪽’에서 ‘부르는 쪽’으로 바꾸는 전환점이 되었다.',
            es: 'Nacidos de los bares de posguerra, los snacks se multiplicaron en los distritos nocturnos en torno a los Juegos de Tokio de 1964. Más baratos que los clubes y más sueltos que los bares, se extendieron a las ciudades de provincia en la era del alto crecimiento. La difusión del karaoke en los años setenta convirtió a los clientes de oyentes en intérpretes.',
            fr: 'Nés des bars d’après-guerre, les snacks se multiplièrent dans les quartiers de nuit autour des Jeux de Tokyo de 1964. Moins chers que les clubs et plus décontractés que les bars, ils gagnèrent les villes de province pendant la haute croissance. La diffusion du karaoké dans les années 1970 fit des clients des interprètes plutôt que des auditeurs.',
            zh: '以战后的酒吧为母体，在1964年东京奥运会前后的夜生活街区增多。比俱乐部便宜、比酒吧随意，在高速增长期扩散到全国地方城市。1970年代卡拉OK的普及，让客人从“听的人”变成了“唱的人”。',
            zht: '以戰後的酒吧為母體，在1964年東京奧運會前後的夜生活街區增多。比俱樂部便宜、比酒吧隨意，在高速增長期擴散到全國地方城市。1970年代卡拉OK的普及，讓客人從「聽的人」變成了「唱的人」。',
            pt: 'Nascidos dos bares do pós-guerra, os snacks multiplicaram-se nos distritos noturnos em torno dos Jogos de Tóquio de 1964. Mais baratos que os clubes e mais soltos que os bares, espalharam-se pelas cidades de província na era do alto crescimento. A difusão do karaoké nos anos 1970 transformou os clientes de ouvintes em intérpretes.',
            de: 'Geboren aus den Bars der Nachkriegszeit, vermehrten sich Snacks in den Nachtvierteln um die Olympischen Spiele von Tokio 1964. Billiger als Clubs und lockerer als Bars verbreiteten sie sich in der Hochwachstumsära bis in die Provinzstädte. Die Verbreitung des Karaoke in den 1970ern machte Gäste von Zuhörern zu Interpreten.',
            it: 'Nati dai bar del dopoguerra, gli snack si moltiplicarono nei distretti notturni intorno alle Olimpiadi di Tokyo del 1964. Più economici dei club e più sciolti dei bar, si diffusero nelle città di provincia nell’era dell’alta crescita. La diffusione del karaoke negli anni Settanta trasformò i clienti da ascoltatori a interpreti.' },
    lens: { ja: 'スナックが売るのは酒ではなく「知られている場所」である。ママは客の好みも近況も覚え、棚のボトルはその証明書だ。転換点はカラオケで、客がもてなされる側から場を共に作る側に回った。影響は大きく、日本の「常連制」の最小単位として、地方の夜の社交インフラを半世紀担ってきた。',
            en: 'What the snack sells is not drink but “a place where you are known”. The mama remembers your taste and your news; the bottle on the shelf is the certificate. The turning point was karaoke, which moved guests from the served side to co-makers of the room. Its impact is large: as the smallest unit of Japan’s regulars system, it has carried the social infrastructure of provincial nights for half a century.',
            ko: '스낵이 파는 것은 술이 아니라 ‘알려져 있는 장소’다. 마마는 손님의 취향도 근황도 기억하고, 선반의 보틀은 그 증명서다. 전환점은 가라오케로, 손님이 대접받는 쪽에서 장을 함께 만드는 쪽으로 옮겨 갔다. 영향은 크다: 일본 ‘단골제’의 최소 단위로서 지방 밤의 사교 인프라를 반세기 동안 지탱해 왔다.',
            es: 'Lo que vende el snack no es bebida sino «un lugar donde te conocen». La mamá recuerda tus gustos y tus novedades; la botella en la estantería es el certificado. El punto de inflexión fue el karaoke, que movió a los clientes del lado servido al de co-creadores de la sala. Su impacto es grande: como unidad mínima del sistema japonés de habituales, ha sostenido la infraestructura social de las noches de provincia durante medio siglo.',
            fr: 'Ce que le snack vend n’est pas la boisson mais « un lieu où l’on vous connaît ». La mama retient vos goûts et vos nouvelles ; la bouteille sur l’étagère en est le certificat. Le tournant fut le karaoké, qui fit passer les clients du côté servi à celui de co-créateurs de la salle. Son impact est grand : plus petite unité du système japonais des habitués, il porte depuis un demi-siècle l’infrastructure sociale des nuits de province.',
            zh: '小酒吧卖的不是酒，而是“一个认识你的地方”。妈妈桑记得你的口味和近况，货架上的酒瓶就是证明。转折点是卡拉OK：客人从被招待的一方，变成共同创造这个空间的一方。其影响很大：作为日本“熟客制”的最小单位，它半个世纪来支撑着地方城市夜晚的社交基础设施。',
            zht: '小酒吧賣的不是酒，而是「一個認識你的地方」。媽媽桑記得你的口味和近況，貨架上的酒瓶就是證明。轉折點是卡拉OK：客人從被招待的一方，變成共同創造這個空間的一方。其影響很大：作為日本「熟客制」的最小單位，它半個世紀來支撐著地方城市夜晚的社交基礎設施。',
            pt: 'O que o snack vende não é bebida, mas «um lugar onde o conhecem». A mama lembra os seus gostos e as suas novidades; a garrafa na prateleira é o certificado. O ponto de viragem foi o karaoké, que moveu os clientes do lado servido para o de co-criadores da sala. O seu impacto é grande: como unidade mínima do sistema japonês de habituais, sustenta há meio século a infraestrutura social das noites de província.',
            de: 'Was die Snack-Bar verkauft, ist nicht Trinken, sondern „ein Ort, an dem man dich kennt“. Die Mama merkt sich deinen Geschmack und deine Neuigkeiten; die Flasche im Regal ist das Zertifikat. Der Wendepunkt war Karaoke, das Gäste von der bedienten Seite zu Mitgestaltern des Raums machte. Ihre Wirkung ist groß: Als kleinste Einheit des japanischen Stammgastsystems trägt sie seit einem halben Jahrhundert die soziale Infrastruktur der Provinznächte.',
            it: 'Ciò che lo snack vende non è la bevanda ma «un luogo dove ti conoscono». La mama ricorda i tuoi gusti e le tue novità; la bottiglia sullo scaffale ne è il certificato. La svolta fu il karaoke, che spostò i clienti dal lato servito a quello di co-creatori della sala. Il suo impatto è grande: come unità minima del sistema giapponese degli abituali, sostiene da mezzo secolo l’infrastruttura sociale delle notti di provincia.' },
    rel: ['izakaya', 'japanbar', 'dive-bar'] },
  /* ================= 6. POJANGMACHA ================= */
  { id: 'pojangmacha', sign: '포장마차', prop: 'tent', wall: '#33302A', accent: '#E8873A',
    name: { ja: 'ポジャンマチャ', en: 'Pojangmacha', ko: '포장마차', es: 'Pojangmacha', fr: 'Pojangmacha', zh: '布帐马车（路边摊酒馆）', zht: '布帳馬車（路邊攤酒館）', pt: 'Pojangmacha', de: 'Pojangmacha', it: 'Pojangmacha' },
    local: '포장마차',
    place: { ja: '韓国', en: 'Korea', ko: '한국', es: 'Corea', fr: 'Corée', zh: '韩国', zht: '韓國', pt: 'Coreia', de: 'Korea', it: 'Corea' },
    form: { ja: '通りに張られたオレンジ色のテント、プラスチックの椅子、ガスバーナーの上の鍋。屋台の内側は小さなカウンターと数卓だけで、湯気と声が天井に溜まる。もともとは布で覆った荷車（馬車）の意で、夜だけ現れて朝には消える仮設の室内。',
            en: 'An orange tent pitched on the street, plastic stools, pots over gas burners. Inside: a small counter and a few tables, steam and voices pooling at the ceiling. The name once meant a cloth-covered cart — a temporary interior that appears at night and vanishes by morning.',
            ko: '거리에 쳐진 주황색 천막, 플라스틱 의자, 가스버너 위의 냄비. 안은 작은 카운터와 몇 개의 탁자뿐이고 김과 목소리가 천장에 고인다. 이름은 원래 천으로 덮은 짐수레(마차)를 뜻하며, 밤에만 나타나 아침이면 사라지는 가설의 실내다.',
            es: 'Una carpa naranja plantada en la calle, taburetes de plástico, ollas sobre hornillos de gas. Dentro: una barra pequeña y unas pocas mesas, vapor y voces acumulándose en el techo. El nombre significó una carreta cubierta de tela: un interior temporal que aparece de noche y desaparece por la mañana.',
            fr: 'Une tente orange plantée dans la rue, des tabourets en plastique, des marmites sur des réchauds à gaz. Dedans : un petit comptoir et quelques tables, la vapeur et les voix s’accumulant au plafond. Le nom désignait une charrette couverte de toile — un intérieur temporaire qui paraît la nuit et disparaît au matin.',
            zh: '街边支起的橙色帐篷、塑料凳、燃气炉上的锅。里面只有小小的柜台和几张桌子，蒸汽和人声聚在顶棚下。名字原指盖着布的货车——一种只在夜里出现、清晨消失的临时室内空间。',
            zht: '街邊支起的橙色帳篷、塑膠凳、燃氣爐上的鍋。裡面只有小小的櫃台和幾張桌子，蒸汽和人聲聚在頂棚下。名字原指蓋著布的貨車——一種只在夜裡出現、清晨消失的臨時室內空間。',
            pt: 'Uma tenda laranja plantada na rua, bancos de plástico, panelas sobre fogões a gás. Dentro: um balcão pequeno e poucas mesas, vapor e vozes a juntar-se no teto. O nome significou uma carroça coberta de pano — um interior temporário que aparece à noite e desaparece de manhã.',
            de: 'Ein oranges Zelt auf der Straße, Plastikhocker, Töpfe über Gasbrennern. Innen: eine kleine Theke und wenige Tische, Dampf und Stimmen sammeln sich an der Decke. Der Name bedeutete einst einen stoffbedeckten Wagen — ein temporäres Interieur, das nachts erscheint und morgens verschwindet.',
            it: 'Una tenda arancione piantata in strada, sgabelli di plastica, pentole su fornelli a gas. Dentro: un piccolo bancone e pochi tavoli, vapore e voci che si raccolgono al soffitto. Il nome indicava un carro coperto di tela — un interno temporaneo che appare di notte e svanisce al mattino.' },
    manners: { ja: '目上と飲むときは両手で注ぎ、飲むときは顔を横に向ける。年長者の杯が空く前に注ぎ足すのが行き届いた作法。アンジュ（おかず）は大皿を皆で分け、会計は現金でさっと。長居も早上がりも自由な、回転の速い場。',
            en: 'Pour for elders with two hands, and turn your face aside when drinking with them. Refill an elder’s cup before it empties. Anju (food) comes on shared platters; the bill is cash, settled quickly. Stay long or leave fast — both are fine in this high-turnover room.',
            ko: '어른과 마실 때는 두 손으로 따르고, 마실 때는 얼굴을 옆으로 돌린다. 어른의 잔이 비기 전에 채워 주는 것이 세심한 예법. 안주는 큰 접시를 나눠 먹고 계산은 현금으로 빠르게. 오래 머물러도 빨리 떠나도 좋은, 회전이 빠른 장.',
            es: 'Sirve a los mayores con las dos manos y aparta el rostro al beber con ellos. Rellena la copa del mayor antes de que se vacíe. El anju (comida) llega en fuentes compartidas; la cuenta es en efectivo y rápida. Quedarse mucho o irse pronto: ambos están bien en esta sala de alta rotación.',
            fr: 'On sert les aînés à deux mains et l’on détourne le visage en buvant avec eux. On remplit la coupe de l’aîné avant qu’elle ne se vide. L’anju (la nourriture) arrive en plats partagés ; l’addition est en espèces, vite réglée. Rester longtemps ou partir vite : les deux vont dans cette salle à forte rotation.',
            zh: '给长辈斟酒要用双手，和长辈喝酒时要把脸转向一旁。长辈的杯子没空之前就要添上。下酒菜（anju）用大盘共享；账单用现金、迅速结清。久坐或快走都可以，这是个高周转的场所。',
            zht: '給長輩斟酒要用雙手，和長輩喝酒時要把臉轉向一旁。長輩的杯子沒空之前就要添上。下酒菜（anju）用大盤共享；帳單用現金、迅速結清。久坐或快走都可以，這是個高周轉的場所。',
            pt: 'Serve os mais velhos com as duas mãos e desvia o rosto ao beber com eles. Enche a taça do mais velho antes que esvazie. O anju (comida) vem em travessas partilhadas; a conta é em dinheiro, rápida. Ficar muito ou sair depressa: ambos servem nesta sala de alta rotação.',
            de: 'Älteren schenkt man mit beiden Händen ein und wendet beim Trinken mit ihnen das Gesicht ab. Die Schale eines Älteren wird aufgefüllt, bevor sie leer ist. Anju (Essen) kommt auf geteilten Platten; die Rechnung ist bar und schnell beglichen. Lange bleiben oder schnell gehen — beides geht in diesem Raum mit hohem Umschlag.',
            it: 'Si versa agli anziani con due mani e si volge il viso da parte bevendo con loro. Si riempie la coppetta dell’anziano prima che si svuoti. L’anju (cibo) arriva in vassoi condivisi; il conto è in contanti, rapido. Restare a lungo o andare via presto: entrambi vanno bene in questa sala ad alto ricambio.' },
    history: { ja: '朝鮮戦争後の復興期、労働者向けの屋台が都心に広がったのが原型とされる。手押し車からテント式へ変わり、高度成長期には会社員の夜の食堂になった。近年は衛生規制や再開発で数が減り、一部地域では「懐かしの風景」として意図的に残す動きもある。',
            en: 'The prototype is usually traced to stalls for workers that spread through city centres in the reconstruction after the Korean War. Carts became tents, and in the high-growth years they were office workers’ night canteens. Recently, hygiene rules and redevelopment have thinned them out, and some districts now deliberately keep them as “nostalgic scenery”.',
            ko: '한국전쟁 후 복구기에 노동자를 위한 노점이 도심에 퍼진 것이 원형으로 여겨진다. 손수레가 천막식으로 바뀌고 고도성장기에는 회사원의 밤 식당이 되었다. 최근에는 위생 규제와 재개발로 수가 줄었고, 일부 지역에서는 ‘추억의 풍경’으로 의도적으로 남기는 움직임도 있다.',
            es: 'El prototipo suele remontarse a los puestos para obreros que se extendieron por los centros urbanos en la reconstrucción tras la guerra de Corea. Los carros se volvieron carpas y, en los años de alto crecimiento, fueron las cantinas nocturnas de los oficinistas. Recientemente, las normas de higiene y la reurbanización los han reducido, y algunos distritos los conservan deliberadamente como «paisaje nostálgico».',
            fr: 'Le prototype remonte en général aux étals pour ouvriers répandus dans les centres-villes lors de la reconstruction après la guerre de Corée. Les charrettes devinrent des tentes et, pendant la haute croissance, les cantines de nuit des employés de bureau. Récemment, règles d’hygiène et réaménagements les ont raréfiés, et certains quartiers les conservent délibérément comme « paysage nostalgique ».',
            zh: '原型通常追溯到朝鲜战争后重建期、在市中心扩散的工人摊位。手推车变成了帐篷，高速增长期成了上班族的夜间食堂。近年来卫生法规与再开发使其数量减少，一些地区则有意将其作为“怀旧风景”保留。',
            zht: '原型通常追溯到朝鮮戰爭後重建期、在市中心擴散的工人攤位。手推車變成了帳篷，高速增長期成了上班族的夜間食堂。近年來衛生法規與再開發使其數量減少，一些地區則有意將其作為「懷舊風景」保留。',
            pt: 'O protótipo remonta geralmente às bancas para operários que se espalharam pelos centros na reconstrução após a Guerra da Coreia. As carroças tornaram-se tendas e, nos anos de alto crescimento, foram as cantinas noturnas dos empregados de escritório. Recentemente, regras de higiene e reurbanização reduziram-nas, e alguns distritos conservam-nas deliberadamente como «paisagem nostálgica».',
            de: 'Der Prototyp wird meist auf Arbeiterstände zurückgeführt, die sich in der Wiederaufbauzeit nach dem Koreakrieg in den Stadtzentren ausbreiteten. Karren wurden zu Zelten, und in den Jahren des Hochwachstums waren sie die Nachtkantinen der Büroangestellten. Zuletzt haben Hygienevorschriften und Stadtumbau sie ausgedünnt, und manche Viertel erhalten sie bewusst als „nostalgische Szenerie“.',
            it: 'Il prototipo risale in genere alle bancarelle per operai diffuse nei centri urbani nella ricostruzione dopo la guerra di Corea. I carretti divennero tende e, negli anni dell’alta crescita, furono le mense notturne degli impiegati. Di recente, norme igieniche e riqualificazioni li hanno ridotti, e alcuni quartieri li conservano deliberatamente come «paesaggio nostalgico».' },
    lens: { ja: 'ポジャンマチャは「通りのホスピタリティ」である。壁は布一枚で、役職も肩書きもテントの中では溶け、会社員と労働者が同じプラスチック椅子に座る。転換点は仮設性の制度化——夜だけ現れる室内が、都市の正式な社交インフラとして認知されたこと。その儚さ自体が、今では守るべき文化として再評価されている。',
            en: 'The pojangmacha is hospitality of the street. Its walls are a sheet of cloth; ranks and titles dissolve inside the tent, where executives and labourers sit on the same plastic stools. The turning point was the institutionalising of the temporary: an interior that exists only at night came to be recognised as part of the city’s formal social infrastructure. Its very ephemerality is now revalued as culture worth protecting.',
            ko: '포장마차는 ‘거리의 호스피탈리티’다. 벽은 천 한 장이고, 직급도 직함도 천막 안에서는 녹아, 회사원과 노동자가 같은 플라스틱 의자에 앉는다. 전환점은 가설성의 제도화——밤에만 나타나는 실내가 도시의 공식적인 사교 인프라로 인정받은 것. 그 덧없음 자체가 지금은 지켜야 할 문화로 재평가되고 있다.',
            es: 'El pojangmacha es la hospitalidad de la calle. Sus paredes son una lámina de tela; rangos y títulos se disuelven dentro de la carpa, donde ejecutivos y obreros se sientan en los mismos taburetes de plástico. El punto de inflexión fue la institucionalización de lo temporal: un interior que existe solo de noche llegó a ser reconocido como parte de la infraestructura social formal de la ciudad. Su propia efimeridad hoy se revalora como cultura que merece protección.',
            fr: 'Le pojangmacha est l’hospitalité de la rue. Ses murs sont une feuille de toile ; grades et titres se dissolvent sous la tente, où cadres et ouvriers s’asseyent sur les mêmes tabourets en plastique. Le tournant fut l’institutionnalisation du temporaire : un intérieur qui n’existe que la nuit finit reconnu comme partie de l’infrastructure sociale formelle de la ville. Son éphémère même est aujourd’hui réévalué comme culture à protéger.',
            zh: '布帐马车是“街道的待客之道”。它的墙只是一层布；职位与头衔在帐篷里消融，高管与劳动者坐在同样的塑料凳上。转折点是临时性的制度化：只在夜里存在的室内空间，被承认为城市正式社交基础设施的一部分。如今，它的短暂本身正被重新评价为值得守护的文化。',
            zht: '布帳馬車是「街道的待客之道」。它的牆只是一層布；職位與頭銜在帳篷裡消融，高管與勞動者坐在同樣的塑膠凳上。轉折點是臨時性的制度化：只在夜裡存在的室內空間，被承認為城市正式社交基礎設施的一部分。如今，它的短暫本身正被重新評價為值得守護的文化。',
            pt: 'O pojangmacha é a hospitalidade da rua. As suas paredes são uma folha de pano; cargos e títulos dissolvem-se dentro da tenda, onde executivos e operários se sentam nos mesmos bancos de plástico. O ponto de viragem foi a institucionalização do temporário: um interior que existe só à noite passou a ser reconhecido como parte da infraestrutura social formal da cidade. A sua própria efemeridade é hoje revalorizada como cultura que merece proteção.',
            de: 'Die Pojangmacha ist Gastlichkeit der Straße. Ihre Wände sind eine Stoffbahn; Ränge und Titel lösen sich im Zelt auf, wo Führungskräfte und Arbeiter auf denselben Plastikhockern sitzen. Der Wendepunkt war die Institutionalisierung des Vorläufigen: Ein Interieur, das nur nachts existiert, wurde als Teil der formalen sozialen Infrastruktur der Stadt anerkannt. Gerade seine Vergänglichkeit wird heute als schützenswerte Kultur neu bewertet.',
            it: 'Il pojangmacha è l’ospitalità della strada. Le sue pareti sono un telo di stoffa; gradi e titoli si dissolvono dentro la tenda, dove dirigenti e operai siedono sugli stessi sgabelli di plastica. La svolta fu l’istituzionalizzazione del temporaneo: un interno che esiste solo di notte venne riconosciuto come parte dell’infrastruttura sociale formale della città. La sua stessa effimerità è oggi rivalutata come cultura da proteggere.' },
    rel: ['izakaya', 'dive-bar', 'bodega'] },
  /* ================= 7. DIVE BAR ================= */
  { id: 'dive-bar', sign: 'BAR', prop: 'jukebox', wall: '#26221E', accent: '#B9A888',
    name: { ja: 'ダイブバー', en: 'The Dive Bar', ko: '다이브 바', es: 'El bar «dive»', fr: 'Le bar « dive »', zh: '潜水酒吧（街区小酒馆）', zht: '潛水酒吧（街區小酒館）', pt: 'O bar «dive»', de: 'Die Dive Bar', it: 'Il «dive bar»' },
    local: 'Dive Bar',
    place: { ja: 'アメリカ合衆国', en: 'United States', ko: '미국', es: 'Estados Unidos', fr: 'États-Unis', zh: '美国', zht: '美國', pt: 'Estados Unidos', de: 'Vereinigte Staaten', it: 'Stati Uniti' },
    form: { ja: '改装しないことがアイデンティティの近所の酒場。ジュークボックス、プール台、年季の入ったカウンターと常連の指定席。メニューは最小限、照明は暗く、現金のレジスターが鳴る。新しい設備のなさそのものが「変わらない場所」の証明になる。',
            en: 'A neighbourhood bar whose refusal to renovate is its identity. Jukebox, pool table, a worn counter and regulars’ claimed stools. The menu is minimal, the light low, the register rings in cash. The absence of new fittings is itself the proof of a place that does not change.',
            ko: '개조하지 않는 것이 정체성인 동네 술집. 주크박스, 당구대, 세월이 묻은 카운터와 단골의 지정석. 메뉴는 최소한, 조명은 어둡고, 금전등록기가 현금 소리를 낸다. 새 설비가 없다는 것 자체가 ‘변하지 않는 장소’의 증명이 된다.',
            es: 'Un bar de barrio cuya negativa a renovarse es su identidad. Gramola, mesa de billar, una barra gastada y los taburetes reclamados por los habituales. Carta mínima, luz baja, la registradora suena en efectivo. La ausencia de instalaciones nuevas es en sí la prueba de un lugar que no cambia.',
            fr: 'Un bar de quartier dont le refus de se rénover est l’identité. Juke-box, billard, un comptoir usé et les tabourets revendiqués par les habitués. Carte minimale, lumière basse, la caisse sonne en espèces. L’absence d’équipements neufs est en soi la preuve d’un lieu qui ne change pas.',
            zh: '一家以拒绝翻新为身份的街区酒吧。点唱机、台球桌、磨旧的吧台和熟客的专属座位。菜单极简、灯光昏暗、收银机响着现金声。没有新设备本身，就是“这个地方不会变”的证明。',
            zht: '一家以拒絕翻新為身份的街區酒吧。點唱機、撞球桌、磨舊的吧檯和熟客的專屬座位。菜單極簡、燈光昏暗、收銀機響著現金聲。沒有新設備本身，就是「這個地方不會變」的證明。',
            pt: 'Um bar de bairro cuja recusa em renovar-se é a sua identidade. Jukebox, mesa de bilhar, um balcão gasto e os bancos reclamados pelos habituais. Ementa mínima, luz baixa, a registadora toca em dinheiro. A ausência de instalações novas é em si a prova de um lugar que não muda.',
            de: 'Eine Nachbarschaftsbar, deren Weigerung zu renovieren ihre Identität ist. Jukebox, Pooltisch, eine abgenutzte Theke und die beanspruchten Hocker der Stammgäste. Minimale Karte, niedriges Licht, die Kasse klingelt in bar. Das Fehlen neuer Ausstattung ist selbst der Beweis eines Ortes, der sich nicht verändert.',
            it: 'Un bar di quartiere il cui rifiuto di rinnovarsi è la sua identità. Jukebox, tavolo da biliardo, un bancone consumato e gli sgabelli rivendicati dagli abituali. Menu minimo, luce bassa, la cassa suona in contanti. L’assenza di nuovi arredi è di per sé la prova di un luogo che non cambia.' },
    manners: { ja: 'バーテンダーは常連の注文を覚えていて、新顔はまず静かに場を読む。一杯ごとにチップを置くのが基本。凝ったカクテルを強く求める場所ではなく、店の暗黙のルール——席、音楽、話題の境界——を尊重することが入場料になる。',
            en: 'The bartender knows regulars’ orders; a newcomer first reads the room, quietly. A tip per drink is the baseline. This is not a place to demand elaborate cocktails — respecting the room’s unwritten rules (seats, music, conversational boundaries) is the price of admission.',
            ko: '바텐더는 단골의 주문을 외우고 있고, 새 얼굴은 우선 조용히 분위기를 읽는다. 한 잔마다 팁을 놓는 것이 기본. 공들인 칵테일을 강하게 요구하는 장소가 아니며, 가게의 암묵적 규칙——자리, 음악, 화제의 경계——을 존중하는 것이 입장료가 된다.',
            es: 'El camarero conoce los pedidos de los habituales; el recién llegado primero lee la sala, en silencio. Una propina por copa es la base. No es un lugar para exigir cócteles elaborados: respetar las reglas no escritas de la sala (asientos, música, límites de conversación) es el precio de entrada.',
            fr: 'Le barman connaît les commandes des habitués ; le nouveau venu lit d’abord la salle, en silence. Un pourboire par verre est la base. Ce n’est pas un lieu où exiger des cocktails élaborés : respecter les règles non écrites de la salle (places, musique, limites de conversation) est le prix d’entrée.',
            zh: '酒保记得熟客的点单；新面孔先安静地观察气氛。每杯酒放小费是基本。这里不是强求精致鸡尾酒的地方——尊重店里不成文的规则（座位、音乐、话题的边界）就是入场费。',
            zht: '酒保記得熟客的點單；新面孔先安靜地觀察氣氛。每杯酒放小費是基本。這裡不是強求精緻雞尾酒的地方——尊重店裡不成文的規則（座位、音樂、話題的邊界）就是入場費。',
            pt: 'O barman conhece os pedidos dos habituais; o recém-chegado primeiro lê a sala, em silêncio. Uma gorjeta por bebida é a base. Não é um lugar para exigir cocktails elaborados: respeitar as regras não escritas da sala (lugares, música, limites de conversa) é o preço de entrada.',
            de: 'Der Barkeeper kennt die Bestellungen der Stammgäste; ein Neuling liest zuerst leise den Raum. Ein Trinkgeld pro Getränk ist die Basis. Dies ist kein Ort, um aufwendige Cocktails zu fordern — die ungeschriebenen Regeln des Raums (Plätze, Musik, Gesprächsgrenzen) zu respektieren, ist der Eintrittspreis.',
            it: 'Il barista conosce gli ordini degli abituali; il nuovo arrivato prima legge la sala, in silenzio. Una mancia a bevanda è la base. Non è un luogo dove pretendere cocktail elaborati: rispettare le regole non scritte della sala (posti, musica, confini di conversazione) è il prezzo d’ingresso.' },
    history: { ja: '語源は19世紀の地下の飲み場（文字通り「潜る」場所）とも言われる。禁酒法期には多くがスピークイージーとして生き延び、戦後は労働者街区の酒場として定着。「ダイブ」の蔑称は後になって、常連たち自身の誇りの名前に反転した。',
            en: 'The name is often traced to 19th-century basement drinking dens — places you literally “dived” into. Many survived Prohibition as speakeasies, and after the war they settled as working-class neighbourhood bars. The slur “dive” was later flipped into a name its own regulars wear with pride.',
            ko: '어원은 19세기 지하의 술집(말 그대로 ‘잠수하는’ 장소)이라고도 한다. 금주법 시기에는 많은 곳이 스피크이지로 살아남았고, 전후에는 노동자 동네의 술집으로 정착했다. ‘다이브’라는 멸칭은 나중에 단골들 자신의 자랑 이름으로 뒤집혔다.',
            es: 'El nombre suele remontarse a los antros de bebida subterráneos del siglo XIX, lugares a los que literalmente se «buceaba». Muchos sobrevivieron a la Ley Seca como speakeasies y, tras la guerra, se asentaron como bares obreros de barrio. El insulto «dive» se invirtió después en un nombre que sus propios habituales llevan con orgullo.',
            fr: 'Le nom remonterait aux bouges souterrains du XIXe siècle, où l’on « plongeait » littéralement. Beaucoup survécurent à la Prohibition comme speakeasies et, après la guerre, s’installèrent comme bars ouvriers de quartier. L’insulte « dive » fut ensuite retournée en un nom que ses propres habitués portent avec fierté.',
            zh: '名称常追溯到19世纪的地下酒窟——字面意义上“潜下去”的地方。许多在禁酒时期以地下酒吧的形式存活，战后成为工人街区的酒吧。“Dive（低劣场所）”这个贬称后来被熟客们自己翻转成了骄傲的名字。',
            zht: '名稱常追溯到19世紀的地下酒窟——字面意義上「潛下去」的地方。許多在禁酒時期以地下酒吧的形式存活，戰後成為工人街區的酒吧。「Dive（低劣場所）」這個貶稱後來被熟客們自己翻轉成了驕傲的名字。',
            pt: 'O nome remonta muitas vezes aos antros subterrâneos de bebida do século XIX, lugares para onde literalmente se «mergulhava». Muitos sobreviveram à Lei Seca como speakeasies e, depois da guerra, assentaram como bares operários de bairro. O insulto «dive» foi depois invertido num nome que os seus próprios habituais usam com orgulho.',
            de: 'Der Name wird oft auf unterirdische Trinkhöhlen des 19. Jahrhunderts zurückgeführt — Orte, in die man buchstäblich „abtauchte“. Viele überlebten die Prohibition als Speakeasies und wurden nach dem Krieg zu Arbeiterbars der Viertel. Die Schmähung „Dive“ wurde später zu einem Namen, den ihre eigenen Stammgäste mit Stolz tragen.',
            it: 'Il nome è spesso ricondotto alle bettole sotterranee dell’Ottocento, luoghi in cui letteralmente ci si «tuffava». Molti sopravvissero al Proibizionismo come speakeasy e, dopo la guerra, si stabilirono come bar operai di quartiere. L’insulto «dive» fu poi rovesciato in un nome che i suoi stessi abituali portano con orgoglio.' },
    lens: { ja: 'ダイブバーは「反・ホスピタリティのホスピタリティ」である。演出も歓迎の言葉もなく、ただ受け入れること——干渉しないことが最大のもてなしになる。転換点はクラフトカクテル復興期で、飾らないことが「本物」の記号として再評価された。ただしその評価自体が、家賃上昇や高級化を通じてダイブの条件を掘り崩す逆説も生んでいる。',
            en: 'The dive bar is the hospitality of anti-hospitality. No performance, no words of welcome — just being let in; non-interference is the greatest welcome. The turning point came with the craft-cocktail revival, when unadorned-ness was revalued as a sign of the “real”. Yet that revaluation itself breeds a paradox: praise, rent rises and gentrification erode the very conditions that make a dive.',
            ko: '다이브 바는 ‘반(反)호스피탈리티의 호스피탈리티’다. 연출도 환영의 말도 없이 그저 받아들이는 것——간섭하지 않는 것이 최대의 환대가 된다. 전환점은 크래프트 칵테일 부흥기로, 꾸밈없음이 ‘진짜’의 기호로 재평가되었다. 다만 그 평가 자체가 임대료 상승과 젠트리피케이션을 통해 다이브의 조건을 무너뜨리는 역설도 낳고 있다.',
            es: 'El dive es la hospitalidad de la anti-hospitalidad. Sin actuación ni palabras de bienvenida: solo dejar entrar; la no injerencia es la mayor bienvenida. El punto de inflexión llegó con el renacimiento del cóctel artesanal, cuando lo sin adornos se revaloró como signo de lo «real». Pero esa revalorización engendra una paradoja: el elogio, la subida de alquileres y la gentrificación erosionan las condiciones mismas que hacen un dive.',
            fr: 'Le dive est l’hospitalité de l’anti-hospitalité. Ni performance ni mots de bienvenue — juste être admis ; la non-ingérence est le plus grand accueil. Le tournant vint avec le renouveau du cocktail artisanal, quand le dépouillement fut réévalué comme signe du « vrai ». Mais cette réévaluation engendre un paradoxe : l’éloge, la hausse des loyers et la gentrification érodent les conditions mêmes qui font un dive.',
            zh: '潜水酒吧是“反待客之道的待客之道”。没有表演，没有欢迎词——只是让你进来；不干涉就是最大的欢迎。转折点出现在精酿鸡尾酒复兴期：不加修饰被重新评价为“真实”的符号。但这种评价本身也产生悖论：赞誉、租金上涨与士绅化，正在侵蚀造就潜水酒吧的条件本身。',
            zht: '潛水酒吧是「反待客之道的待客之道」。沒有表演，沒有歡迎詞——只是讓你進來；不干涉就是最大的歡迎。轉折點出現在精釀雞尾酒復興期：不加修飾被重新評價為「真實」的符號。但這種評價本身也產生悖論：讚譽、租金上漲與士紳化，正在侵蝕造就潛水酒吧的條件本身。',
            pt: 'O dive é a hospitalidade da anti-hospitalidade. Sem atuação nem palavras de boas-vindas — apenas deixar entrar; a não interferência é o maior acolhimento. O ponto de viragem veio com o renascimento do cocktail artesanal, quando a ausência de adornos foi revalorizada como sinal do «real». Mas essa revalorização gera um paradoxo: o elogio, a subida das rendas e a gentrificação erodem as próprias condições que fazem um dive.',
            de: 'Die Dive Bar ist die Gastlichkeit der Anti-Gastlichkeit. Keine Inszenierung, keine Willkommensworte — nur hereingelassen werden; Nichteinmischung ist das größte Willkommen. Der Wendepunkt kam mit der Craft-Cocktail-Renaissance, als Schmucklosigkeit als Zeichen des „Echten“ neu bewertet wurde. Doch diese Neubewertung erzeugt ein Paradox: Lob, Mietsteigerungen und Gentrifizierung untergraben genau die Bedingungen, die eine Dive Bar ausmachen.',
            it: 'Il dive bar è l’ospitalità dell’anti-ospitalità. Nessuna performance, nessuna parola di benvenuto — solo essere lasciati entrare; la non interferenza è la più grande accoglienza. La svolta venne con la rinascita del cocktail artigianale, quando la mancanza di ornamenti fu rivalutata come segno del «vero». Ma quella rivalutazione genera un paradosso: l’elogio, l’aumento degli affitti e la gentrificazione erodono le condizioni stesse che fanno un dive.' },
    rel: ['speakeasy', 'pub', 'snack'] },
  /* ================= 8. SPEAKEASY ================= */
  { id: 'speakeasy', sign: '····', prop: 'door', wall: '#1E1A24', accent: '#8A7A5E',
    name: { ja: 'スピークイージー', en: 'The Speakeasy', ko: '스피크이지', es: 'El speakeasy', fr: 'Le speakeasy', zh: '地下酒吧（Speakeasy）', zht: '地下酒吧（Speakeasy）', pt: 'O speakeasy', de: 'Die Speakeasy-Bar', it: 'Lo speakeasy' },
    local: 'Speakeasy',
    place: { ja: 'アメリカ合衆国（禁酒法期と現代の復興）', en: 'United States (Prohibition era & modern revival)', ko: '미국(금주법 시대와 현대의 부흥)', es: 'Estados Unidos (Ley Seca y renacimiento moderno)', fr: 'États-Unis (Prohibition et renaissance moderne)', zh: '美国（禁酒时期与现代复兴）', zht: '美國（禁酒時期與現代復興）', pt: 'Estados Unidos (Lei Seca e renascimento moderno)', de: 'Vereinigte Staaten (Prohibition & moderne Wiederbelebung)', it: 'Stati Uniti (Proibizionismo e rinascita moderna)' },
    form: { ja: '看板のない扉、別業態の店を通り抜ける入口、合言葉。小さく暗い室内に客は密に集まる。禁酒法期は違法であること自体が設計条件で、現代の復興店ではその「隠れ方」が意匠として再演される。',
            en: 'An unmarked door, an entrance through another business, a password. Guests pack into a small, dark room. In the Prohibition era illegality itself was the design condition; in today’s revival bars, that hiddenness is re-performed as design.',
            ko: '간판 없는 문, 다른 업종의 가게를 통과하는 입구, 암호. 작고 어두운 실내에 손님이 빽빽이 모인다. 금주법 시대에는 불법이라는 것 자체가 설계 조건이었고, 오늘의 부흥점에서는 그 ‘숨는 방식’이 디자인으로 재연된다.',
            es: 'Una puerta sin rótulo, una entrada a través de otro negocio, una contraseña. Los clientes se aprietan en una sala pequeña y oscura. En la época de la Ley Seca la ilegalidad misma era la condición de diseño; en los bares del renacimiento actual, esa ocultación se reinterpreta como diseño.',
            fr: 'Une porte sans enseigne, une entrée à travers un autre commerce, un mot de passe. Les clients se serrent dans une salle petite et sombre. Sous la Prohibition, l’illégalité même était la condition de conception ; dans les bars de la renaissance actuelle, cette dissimulation est rejouée comme design.',
            zh: '没有招牌的门、穿过另一家店的入口、暗号。客人挤在小而暗的房间里。禁酒时期，违法本身就是设计条件；在今天的复兴酒吧里，那种“隐藏方式”被当作设计重新演绎。',
            zht: '沒有招牌的門、穿過另一家店的入口、暗號。客人擠在小而暗的房間裡。禁酒時期，違法本身就是設計條件；在今天的復興酒吧裡，那種「隱藏方式」被當作設計重新演繹。',
            pt: 'Uma porta sem letreiro, uma entrada através de outro negócio, uma senha. Os clientes apertam-se numa sala pequena e escura. Na era da Lei Seca, a própria ilegalidade era a condição de desenho; nos bares do renascimento atual, esse ocultamento é reencenado como design.',
            de: 'Eine unbeschilderte Tür, ein Eingang durch ein anderes Geschäft, ein Passwort. Gäste drängen sich in einen kleinen, dunklen Raum. In der Prohibitionszeit war die Illegalität selbst die Entwurfsbedingung; in den heutigen Revival-Bars wird dieses Versteckspiel als Design neu aufgeführt.',
            it: 'Una porta senza insegna, un ingresso attraverso un’altra attività, una parola d’ordine. Gli ospiti si stringono in una sala piccola e buia. Nell’era del Proibizionismo l’illegalità stessa era la condizione di progetto; nei bar della rinascita odierna, quel nascondersi è rimesso in scena come design.' },
    manners: { ja: '当時は「静かに話す（speak easy）」ことが文字通りの作法で、密告と摘発を避ける沈黙が場を守った。女性が男性と並んで公然と飲む場としても画期的だった。現代店では予約制、写真や大声への制限など、静けさを守る作法が受け継がれる。',
            en: 'At the time, “speaking easy” was literally the etiquette: quiet voices protected the room from informers and raids. It was also groundbreaking as a place where women drank openly alongside men. Modern revival bars inherit the silence-keeping rules — reservations, limits on photos and loud talk.',
            ko: '당시에는 ‘조용히 말하기(speak easy)’가 문자 그대로의 예법으로, 밀고와 단속을 피하는 침묵이 장을 지켰다. 여성이 남성과 나란히 공공연히 마시는 장으로도 획기적이었다. 현대점에서는 예약제, 사진이나 큰 소리에 대한 제한 등 정적을 지키는 예법이 이어진다.',
            es: 'En su época, «hablar bajo» (speak easy) era literalmente la etiqueta: las voces quietas protegían la sala de informantes y redadas. También fue revolucionario como lugar donde las mujeres bebían abiertamente junto a los hombres. Los bares modernos heredan las reglas que guardan el silencio: reservas, límites a fotos y voces altas.',
            fr: 'À l’époque, « parler bas » (speak easy) était littéralement l’étiquette : les voix discrètes protégeaient la salle des informateurs et des descentes. Ce fut aussi un lieu révolutionnaire où les femmes buvaient ouvertement aux côtés des hommes. Les bars modernes héritent des règles qui gardent le silence — réservations, limites aux photos et aux voix fortes.',
            zh: '在当时，“轻声说话（speak easy）”就是字面意义的礼仪：安静的声音保护房间免于告密与突袭。它也是革命性的场所——女性可以与男性并排公开饮酒。现代复兴酒吧继承了守护安静的规则：预约制、限制拍照与大声喧哗。',
            zht: '在當時，「輕聲說話（speak easy）」就是字面意義的禮儀：安靜的聲音保護房間免於告密與突襲。它也是革命性的場所——女性可以與男性並排公開飲酒。現代復興酒吧繼承了守護安靜的規則：預約制、限制拍照與大聲喧嘩。',
            pt: 'Na época, «falar baixo» (speak easy) era literalmente a etiqueta: vozes discretas protegiam a sala de informantes e rusgas. Foi também revolucionário como lugar onde as mulheres bebiam abertamente ao lado dos homens. Os bares modernos herdam as regras que guardam o silêncio — reservas, limites a fotos e vozes altas.',
            de: 'Damals war „leise sprechen“ (speak easy) buchstäblich die Etikette: Ruhige Stimmen schützten den Raum vor Denunzianten und Razzien. Es war auch bahnbrechend als Ort, an dem Frauen offen neben Männern tranken. Moderne Revival-Bars erben die Regeln, die die Stille wahren — Reservierung, Grenzen für Fotos und lautes Reden.',
            it: 'All’epoca, «parlare piano» (speak easy) era letteralmente l’etichetta: le voci sommesse proteggevano la sala da informatori e retate. Fu anche rivoluzionario come luogo in cui le donne bevevano apertamente accanto agli uomini. I bar moderni ereditano le regole che custodiscono il silenzio: prenotazioni, limiti a foto e voci alte.' },
    history: { ja: '1920年の禁酒法施行で全米に無数の無許可酒場が生まれ、ニューヨークだけでも数万軒と推計される。1933年の廃止で表のバーに戻ったが、2000年前後のニューヨーク（Milk & Honeyなど）を起点に、隠れ家形式とクラシックカクテルを組み合わせた復興が世界に広がった。',
            en: 'After national Prohibition began in 1920, countless unlicensed bars appeared across the US — New York alone is estimated to have had tens of thousands. Repeal in 1933 brought bars back into the open; from around 2000, a New York-led revival (Milk & Honey among its landmarks) combined the hidden format with classic cocktails and spread worldwide.',
            ko: '1920년 금주법 시행으로 미국 전역에 무수한 무허가 술집이 생겼고, 뉴욕만으로도 수만 곳으로 추정된다. 1933년 폐지로 표면의 바로 돌아왔지만, 2000년 전후 뉴욕(Milk & Honey 등)을 기점으로 은신처 형식과 클래식 칵테일을 결합한 부흥이 세계로 퍼졌다.',
            es: 'Tras el inicio de la Ley Seca en 1920 aparecieron innumerables bares sin licencia en todo EE. UU.; solo en Nueva York se estiman decenas de miles. La derogación de 1933 devolvió los bares a la luz; hacia 2000, un renacimiento liderado por Nueva York (con Milk & Honey entre sus hitos) combinó el formato oculto con los cócteles clásicos y se extendió por el mundo.',
            fr: 'Après le début de la Prohibition en 1920, d’innombrables bars sans licence parurent dans tout le pays — on en estime des dizaines de milliers pour la seule New York. L’abrogation de 1933 ramena les bars au grand jour ; vers 2000, une renaissance menée par New York (Milk & Honey parmi ses repères) combina le format caché et les cocktails classiques et se répandit dans le monde.',
            zh: '1920年全国禁酒开始后，美国各地出现无数无证酒吧——仅纽约市就估计有数万家。1933年废除禁酒后酒吧重回台面；2000年前后，以纽约为起点（Milk & Honey 为其地标之一）的复兴把隐藏形式与经典鸡尾酒结合，扩散到全世界。',
            zht: '1920年全國禁酒開始後，美國各地出現無數無證酒吧——僅紐約市就估計有數萬家。1933年廢除禁酒後酒吧重回檯面；2000年前後，以紐約為起點（Milk & Honey 為其地標之一）的復興把隱藏形式與經典雞尾酒結合，擴散到全世界。',
            pt: 'Após o início da Lei Seca em 1920, surgiram inúmeros bares sem licença em todo o país — só em Nova Iorque estimam-se dezenas de milhares. A revogação de 1933 trouxe os bares de volta à luz; por volta de 2000, um renascimento liderado por Nova Iorque (com o Milk & Honey entre os marcos) combinou o formato oculto com os cocktails clássicos e espalhou-se pelo mundo.',
            de: 'Nach Beginn der nationalen Prohibition 1920 entstanden landesweit unzählige unlizenzierte Bars — für New York allein werden Zehntausende geschätzt. Die Aufhebung 1933 brachte die Bars zurück ans Licht; ab etwa 2000 verbreitete eine von New York geführte Wiederbelebung (mit Milk & Honey als einem ihrer Wahrzeichen) das versteckte Format kombiniert mit klassischen Cocktails weltweit.',
            it: 'Dopo l’inizio del Proibizionismo nel 1920, innumerevoli bar senza licenza apparvero in tutto il paese — per la sola New York se ne stimano decine di migliaia. L’abrogazione del 1933 riportò i bar alla luce; intorno al 2000, una rinascita guidata da New York (con Milk & Honey tra i suoi punti di riferimento) combinò il formato nascosto con i cocktail classici e si diffuse nel mondo.' },
    lens: { ja: 'スピークイージーのホスピタリティは「入れてくれること」自体が価値だった時代の産物である。扉の向こうに入ることは、店と客の相互の信頼の証明だった。転換点は復興期で、秘密は法的必然から「体験の意匠」に変わり、入店の儀式そのものが商品になった。影響は世界のバーの入口デザインと予約文化に及ぶ。',
            en: 'Speakeasy hospitality is the product of an era when being let in was itself the value. Crossing the door proved mutual trust between house and guest. The turning point was the revival: secrecy changed from legal necessity into an “experience design”, and the ritual of entry itself became the product. Its influence reaches bar entrances and reservation culture worldwide.',
            ko: '스피크이지의 호스피탈리티는 ‘들여보내 주는 것’ 자체가 가치였던 시대의 산물이다. 문을 넘는 것은 가게와 손님의 상호 신뢰의 증명이었다. 전환점은 부흥기로, 비밀은 법적 필연에서 ‘체험의 디자인’으로 바뀌고 입장 의식 자체가 상품이 되었다. 영향은 세계 바의 입구 디자인과 예약 문화에 미친다.',
            es: 'La hospitalidad del speakeasy es producto de una era en que ser admitido era en sí el valor. Cruzar la puerta probaba la confianza mutua entre la casa y el cliente. El punto de inflexión fue el renacimiento: el secreto pasó de necesidad legal a «diseño de experiencia», y el ritual de entrada mismo se volvió el producto. Su influencia alcanza las entradas de bares y la cultura de reservas en todo el mundo.',
            fr: 'L’hospitalité du speakeasy est le produit d’une ère où être admis était en soi la valeur. Franchir la porte prouvait la confiance mutuelle entre la maison et le client. Le tournant fut la renaissance : le secret passa de nécessité légale à « design d’expérience », et le rituel d’entrée lui-même devint le produit. Son influence atteint les entrées de bars et la culture de la réservation dans le monde entier.',
            zh: '地下酒吧的待客之道，是一个“被放进来本身就是价值”的时代的产物。跨过那扇门，证明的是店家与客人之间的相互信任。转折点是复兴期：秘密从法律必需变成了“体验设计”，入店仪式本身成了商品。它的影响遍及全世界酒吧的入口设计与预约文化。',
            zht: '地下酒吧的待客之道，是一個「被放進來本身就是價值」的時代的產物。跨過那扇門，證明的是店家與客人之間的相互信任。轉折點是復興期：秘密從法律必需變成了「體驗設計」，入店儀式本身成了商品。它的影響遍及全世界酒吧的入口設計與預約文化。',
            pt: 'A hospitalidade do speakeasy é produto de uma era em que ser admitido era em si o valor. Cruzar a porta provava a confiança mútua entre a casa e o cliente. O ponto de viragem foi o renascimento: o segredo passou de necessidade legal a «design de experiência», e o próprio ritual de entrada tornou-se o produto. A sua influência alcança as entradas de bares e a cultura de reservas em todo o mundo.',
            de: 'Die Gastlichkeit der Speakeasy ist das Produkt einer Ära, in der Hereingelassenwerden selbst der Wert war. Die Tür zu durchschreiten bewies gegenseitiges Vertrauen zwischen Haus und Gast. Der Wendepunkt war die Wiederbelebung: Geheimhaltung wurde von rechtlicher Notwendigkeit zu „Erlebnisdesign“, und das Eintrittsritual selbst wurde zum Produkt. Ihr Einfluss reicht bis zu Bareingängen und Reservierungskultur weltweit.',
            it: 'L’ospitalità dello speakeasy è il prodotto di un’era in cui essere ammessi era di per sé il valore. Varcare la porta provava la fiducia reciproca tra casa e cliente. La svolta fu la rinascita: la segretezza passò da necessità legale a «design dell’esperienza», e il rituale d’ingresso stesso divenne il prodotto. La sua influenza raggiunge gli ingressi dei bar e la cultura delle prenotazioni in tutto il mondo.' },
    rel: ['dive-bar', 'japanbar', 'pub'] },
  /* ================= 9. JAPANESE BAR ================= */
  { id: 'japanbar', sign: 'BAR', prop: 'shaker', wall: '#1F1B16', accent: '#C9A44C',
    name: { ja: '日本のオーセンティックバー', en: 'The Japanese Bar', ko: '일본의 오센틱 바', es: 'El bar japonés', fr: 'Le bar japonais', zh: '日本正统酒吧', zht: '日本正統酒吧', pt: 'O bar japonês', de: 'Die japanische Bar', it: 'Il bar giapponese' },
    local: 'バー',
    place: { ja: '日本', en: 'Japan', ko: '일본', es: 'Japón', fr: 'Japon', zh: '日本', zht: '日本', pt: 'Japão', de: 'Japan', it: 'Giappone' },
    form: { ja: '瓶の並ぶバックバーを背に、磨かれた一枚板のカウンターが数席から十数席。照明は落とされ、音楽は控えめか無音。バーテンダーはベスト姿でカウンター内に一人立ち、客の正面がそのまま舞台になる。席数が少ないこと自体が設計の核。',
            en: 'A polished single-plank counter of a few to a dozen seats, backed by a bottle-lined back bar. Lights are low, music quiet or absent. The bartender, in a vest, stands alone behind the counter; the seat facing him is the stage. Fewness of seats is itself the design.',
            ko: '병이 늘어선 백바를 등지고, 닦아 낸 한 장 판 카운터가 몇 석에서 열댓 석. 조명은 낮고 음악은 자제되거나 무음. 바텐더는 조끼 차림으로 카운터 안에 혼자 서고, 손님의 정면이 그대로 무대가 된다. 좌석이 적다는 것 자체가 설계의 핵.',
            es: 'Una barra pulida de una sola tabla, de pocos a una docena de asientos, respaldada por una contra-barra de botellas. Luces bajas, música discreta o ausente. El camarero, de chaleco, está solo tras la barra; el asiento frente a él es el escenario. La escasez de asientos es en sí el diseño.',
            fr: 'Un comptoir poli d’une seule planche, de quelques places à une douzaine, adossé à un arrière-bar tapissé de bouteilles. Lumière basse, musique discrète ou absente. Le barman, en gilet, se tient seul derrière le comptoir ; la place face à lui est la scène. La rareté des places est elle-même le dessein.',
            zh: '一整块打磨过的吧台、几个到十几个座位，背后是排满酒瓶的后吧。灯光低暗，音乐轻柔或干脆没有。酒保穿着马甲独自站在吧台内，客人正对的位置就是舞台。座位少，本身就是设计的核心。',
            zht: '一整塊打磨過的吧檯、幾個到十幾個座位，背後是排滿酒瓶的後吧。燈光低暗，音樂輕柔或乾脆沒有。酒保穿著馬甲獨自站在吧檯內，客人正對的位置就是舞台。座位少，本身就是設計的核心。',
            pt: 'Um balcão polido de uma só tábua, de poucos a uma dúzia de lugares, apoiado num bar de fundo forrado de garrafas. Luz baixa, música discreta ou ausente. O barman, de colete, está sozinho atrás do balcão; o lugar em frente a ele é o palco. A escassez de lugares é em si o desenho.',
            de: 'Eine polierte Theke aus einer einzigen Diele, wenige bis ein Dutzend Plätze, dahinter eine flaschenbestückte Rückbar. Licht niedrig, Musik leise oder keine. Der Barkeeper in Weste steht allein hinter der Theke; der Platz ihm gegenüber ist die Bühne. Die Wenigkeit der Plätze ist selbst der Entwurf.',
            it: 'Un bancone levigato da un’unica tavola, da pochi a una dozzina di posti, con alle spalle un retro-bar foderato di bottiglie. Luci basse, musica discreta o assente. Il barista, in gilet, sta solo dietro il bancone; il posto di fronte a lui è il palcoscenico. La scarsità dei posti è di per sé il disegno.' },
    manners: { ja: '声量は落とし、カウンターの作業を眺めるのが客の作法。初めての店では定番の一杯から入るのが無言の礼儀で、香水の強い香りは場を壊すものとして避けられる。常連は自分の定番を持ち、バーテンダーは氷とグラスの音で会話の間を測る。',
            en: 'Guests keep their voices down and watch the work at the counter. At a first visit, starting with a classic is the silent etiquette, and strong perfume is avoided as something that breaks the room. Regulars have their usual; the bartender measures the conversation’s pauses by the sound of ice and glass.',
            ko: '손님은 목소리를 낮추고 카운터의 작업을 바라보는 것이 예법. 처음 가는 가게에서는 정석의 한 잔부터 시작하는 것이 말없는 예의이고, 강한 향수는 장을 깨는 것으로 피한다. 단골은 자기 단골 메뉴를 가지고, 바텐더는 얼음과 잔의 소리로 대화의 간격을 잰다.',
            es: 'Los clientes bajan la voz y miran el trabajo en la barra. En una primera visita, empezar con un clásico es la etiqueta silenciosa, y se evita el perfume fuerte por romper la sala. Los habituales tienen su pedido de siempre; el camarero mide las pausas de la conversación por el sonido del hielo y el vidrio.',
            fr: 'Les clients baissent la voix et regardent le travail au comptoir. À la première visite, commencer par un classique est l’étiquette silencieuse, et l’on évite les parfums forts qui briseraient la salle. Les habitués ont leur commande attitrée ; le barman mesure les pauses de la conversation au son de la glace et du verre.',
            zh: '客人要压低声音，看着吧台内的工作。第一次到店，从一杯经典款开始是无声的礼仪；浓烈香水被视为破坏氛围而要避免。熟客有自己的固定点单，酒保以冰块与玻璃杯的声音丈量谈话的间隙。',
            zht: '客人要壓低聲音，看著吧檯內的工作。第一次到店，從一杯經典款開始是無聲的禮儀；濃烈香水被視為破壞氛圍而要避免。熟客有自己的固定點單，酒保以冰塊與玻璃杯的聲音丈量談話的間隙。',
            pt: 'Os clientes baixam a voz e observam o trabalho no balcão. Numa primeira visita, começar por um clássico é a etiqueta silenciosa, e evita-se o perfume forte por quebrar a sala. Os habituais têm o seu pedido habitual; o barman mede as pausas da conversa pelo som do gelo e do vidro.',
            de: 'Gäste senken die Stimme und schauen der Arbeit an der Theke zu. Beim ersten Besuch mit einem Klassiker zu beginnen, ist die stille Etikette, und starkes Parfüm wird als raumbrechend vermieden. Stammgäste haben ihr Übliches; der Barkeeper misst die Gesprächspausen am Klang von Eis und Glas.',
            it: 'I clienti abbassano la voce e guardano il lavoro al bancone. Alla prima visita, iniziare con un classico è l’etichetta silenziosa, e si evita il profumo forte perché romperebbe la sala. Gli abituali hanno il loro ordine abituale; il barista misura le pause della conversazione dal suono del ghiaccio e del vetro.' },
    history: { ja: '明治期、横浜や神戸の外国人向けホテルのバーが起点。戦後、銀座を中心に日本のバー作法が整えられ、カウンター越しの一対一の接客が完成形になった。その静謐な様式は「ジャパニーズ・バーテンディング」として世界に輸出され、今では各国のバーテンダーが学びに来る。',
            en: 'Its starting point was the hotel bars for foreigners in Meiji-era Yokohama and Kobe. After the war, centred on Ginza, Japanese bar manners were codified and one-to-one service across the counter reached its finished form. That quiet style was exported worldwide as “Japanese bartending”, and bartenders from many countries now come to study it.',
            ko: '메이지기 요코하마와 고베의 외국인용 호텔 바가 기점. 전후 긴자를 중심으로 일본의 바 예법이 다듬어지고, 카운터를 사이에 둔 일대일 접객이 완성형이 되었다. 그 정적한 양식은 ‘재패니즈 바텐딩’으로 세계에 수출되어, 지금은 각국의 바텐더가 배우러 온다.',
            es: 'Su punto de partida fueron los bares de hotel para extranjeros en el Yokohama y el Kobe de la era Meiji. Tras la guerra, centrados en Ginza, los modales de bar japoneses se codificaron y el servicio uno a uno a través de la barra alcanzó su forma acabada. Ese estilo silencioso se exportó al mundo como «bartending japonés», y hoy bármanes de muchos países vienen a estudiarlo.',
            fr: 'Son point de départ : les bars d’hôtel pour étrangers du Yokohama et du Kobe de Meiji. Après la guerre, centrées sur Ginza, les manières de bar japonaises furent codifiées et le service un à un par-dessus le comptoir atteignit sa forme achevée. Ce style silencieux fut exporté dans le monde comme « bartending japonais », et des barmans de nombreux pays viennent aujourd’hui l’étudier.',
            zh: '起点是明治时期横滨、神户面向外国人的酒店酒吧。战后以银座为中心，日本的酒吧礼仪被系统化，隔着吧台的一对一服务达到了完成形态。那种安静的风格以“日式调酒（Japanese bartending）”之名输出到世界，如今各国的酒保都来学习。',
            zht: '起點是明治時期橫濱、神戶面向外國人的酒店酒吧。戰後以銀座為中心，日本的酒吧禮儀被系統化，隔著吧檯的一對一服務達到了完成形態。那種安靜的風格以「日式調酒（Japanese bartending）」之名輸出到世界，如今各國的酒保都來學習。',
            pt: 'O seu ponto de partida foram os bares de hotel para estrangeiros na Yokohama e Kobe da era Meiji. Depois da guerra, centradas em Ginza, as maneiras de bar japonesas foram codificadas e o serviço um a um através do balcão atingiu a sua forma acabada. Esse estilo silencioso foi exportado para o mundo como «bartending japonês», e hoje barmen de muitos países vêm estudá-lo.',
            de: 'Ausgangspunkt waren die Hotelbars für Ausländer im Yokohama und Kobe der Meiji-Zeit. Nach dem Krieg wurden, mit Ginza als Zentrum, die japanischen Barmanieren kodifiziert, und der Eins-zu-eins-Service über die Theke erreichte seine vollendete Form. Dieser stille Stil wurde als „Japanese Bartending“ in die Welt exportiert, und Barkeeper aus vielen Ländern kommen heute, um ihn zu studieren.',
            it: 'Il suo punto di partenza furono i bar d’albergo per stranieri nella Yokohama e Kobe dell’era Meiji. Dopo la guerra, con centro a Ginza, le maniere di bar giapponesi furono codificate e il servizio uno a uno attraverso il bancone raggiunse la sua forma compiuta. Quello stile silenzioso fu esportato nel mondo come «bartending giapponese», e oggi baristi di molti paesi vengono a studiarlo.' },
    lens: { ja: '日本のバーのホスピタリティは「抑制の歓迎」である。言葉数は少なく、しかし席の距離、氷の音、タオルの温度までが挨拶として設計される。転換点は銀座の様式化で、個人の技が「型」として継承可能になったこと。影響は世界のバーの静けさの基準そのものに及んでいる。',
            en: 'The Japanese bar’s hospitality is a welcome of restraint. Words are few, yet the distance of the seat, the sound of ice, even the temperature of the towel are designed as greetings. The turning point was Ginza’s codification, which made individual skill inheritable as “form”. Its influence reaches the very standard of quiet in bars worldwide.',
            ko: '일본 바의 호스피탈리티는 ‘억제의 환영’이다. 말수는 적지만 좌석의 거리, 얼음 소리, 수건의 온도까지가 인사로 설계된다. 전환점은 긴자의 양식화로, 개인의 기술이 ‘형’으로 계승 가능해진 것. 영향은 세계 바의 정적 기준 그 자체에 미치고 있다.',
            es: 'La hospitalidad del bar japonés es una bienvenida de contención. Las palabras son pocas, pero la distancia del asiento, el sonido del hielo e incluso la temperatura de la toalla están diseñados como saludos. El punto de inflexión fue la codificación de Ginza, que hizo heredable la habilidad individual como «forma». Su influencia alcanza el propio estándar de silencio en los bares del mundo.',
            fr: 'L’hospitalité du bar japonais est un accueil de retenue. Les mots sont rares, mais la distance du siège, le son de la glace et même la température de la serviette sont conçus comme des salutations. Le tournant fut la codification de Ginza, qui rendit le savoir-faire individuel transmissible comme « forme ». Son influence atteint la norme même du silence dans les bars du monde.',
            zh: '日本酒吧的待客之道是“克制的欢迎”。话语很少，但座位的距离、冰块的声音、甚至毛巾的温度都被设计成问候。转折点是银座的系统化：个人技艺变成了可传承的“型”。它的影响及于全世界酒吧对“安静”的标准本身。',
            zht: '日本酒吧的待客之道是「克制的歡迎」。話語很少，但座位的距離、冰塊的聲音、甚至毛巾的溫度都被設計成問候。轉折點是銀座的系統化：個人技藝變成了可傳承的「型」。它的影響及於全世界酒吧對「安靜」的標準本身。',
            pt: 'A hospitalidade do bar japonês é um acolhimento de contenção. As palavras são poucas, mas a distância do lugar, o som do gelo e até a temperatura da toalha são desenhados como saudações. O ponto de viragem foi a codificação de Ginza, que tornou a habilidade individual herdável como «forma». A sua influência alcança o próprio padrão de silêncio nos bares do mundo.',
            de: 'Die Gastlichkeit der japanischen Bar ist ein Willkommen der Zurückhaltung. Worte sind wenige, doch der Abstand des Platzes, der Klang des Eises und selbst die Temperatur des Tuchs sind als Grüße entworfen. Der Wendepunkt war Ginzas Kodifizierung, die individuelles Können als „Form“ vererbbar machte. Ihr Einfluss reicht bis zum Maßstab der Stille in Bars weltweit.',
            it: 'L’ospitalità del bar giapponese è un’accoglienza di ritegno. Le parole sono poche, ma la distanza del posto, il suono del ghiaccio e perfino la temperatura dell’asciugamano sono disegnati come saluti. La svolta fu la codificazione di Ginza, che rese l’abilità individuale ereditabile come «forma». La sua influenza raggiunge lo standard stesso del silenzio nei bar del mondo.' },
    rel: ['izakaya', 'snack', 'speakeasy'] },

  /* ================= 10. OSTERIA / ENOTECA ================= */
  { id: 'osteria', sign: 'OSTERIA', prop: 'bottles', wall: '#33261A', accent: '#A83A32',
    name: { ja: 'オステリア／エノテカ', en: 'Osteria & Enoteca', ko: '오스테리아/에노테카', es: 'Ostería y enoteca', fr: 'Osteria et enoteca', zh: '小餐馆与葡萄酒馆（osteria/enoteca）', zht: '小餐館與葡萄酒館（osteria/enoteca）', pt: 'Osteria e enoteca', de: 'Osteria & Enoteca', it: 'Osteria ed enoteca' },
    local: 'Osteria · Enoteca',
    place: { ja: 'イタリア', en: 'Italy', ko: '이탈리아', es: 'Italia', fr: 'Italie', zh: '意大利', zht: '義大利', pt: 'Itália', de: 'Italien', it: 'Italia' },
    form: { ja: 'オステリアは紙のテーブルクロス、決まった数品の料理、地元のワインをカラフェで出す素朴な食堂兼酒場。エノテカは瓶の棚に囲まれたワインの店で、グラス単位で土地の酒を試せる。どちらも「その土地のもの」が主役の設計。',
            en: 'An osteria is a plain eatery-tavern: paper tablecloths, a handful of dishes, local wine by the carafe. An enoteca is a wine shop wrapped in bottle shelves, where the wines of a territory can be tried by the glass. In both, “what is of this place” is the design’s lead actor.',
            ko: '오스테리아는 종이 식탁보, 정해진 몇 가지 요리, 지역 와인을 카라페로 내는 소박한 식당 겸 술집. 에노테카는 병 선반에 둘러싸인 와인 가게로, 그 땅의 술을 잔 단위로 맛볼 수 있다. 둘 다 ‘그 땅의 것’이 주역인 설계.',
            es: 'Una ostería es un comedor-taberna sencillo: manteles de papel, un puñado de platos, vino local en jarra. Una enoteca es una tienda de vinos envuelta en estanterías de botellas, donde los vinos de un territorio se prueban por copas. En ambas, «lo de este lugar» es el protagonista del diseño.',
            fr: 'Une osteria est une cantine-taverne simple : nappes en papier, une poignée de plats, le vin du pays en carafe. Une enoteca est une boutique de vins enveloppée d’étagères de bouteilles, où les vins d’un territoire se goûtent au verre. Dans les deux, « ce qui est de ce lieu » est l’acteur principal du dessein.',
            zh: 'Osteria 是朴素的食堂兼酒馆：纸桌布、固定的几道菜、用玻璃瓶装的本地葡萄酒。Enoteca 是被酒瓶货架包围的葡萄酒店，可以按杯品尝一个产区的酒。两者都以“这片土地的东西”为主角。',
            zht: 'Osteria 是樸素的食堂兼酒館：紙桌布、固定的幾道菜、用玻璃瓶裝的本地葡萄酒。Enoteca 是被酒瓶貨架包圍的葡萄酒店，可以按杯品嚐一個產區的酒。兩者都以「這片土地的東西」為主角。',
            pt: 'Uma osteria é uma cantina-taverna simples: toalhas de papel, um punhado de pratos, vinho local em jarro. Uma enoteca é uma loja de vinhos envolta em prateleiras de garrafas, onde os vinhos de um território se provam a copo. Em ambas, «o que é deste lugar» é o protagonista do desenho.',
            de: 'Eine Osteria ist eine schlichte Ess-Taverne: Papiertischdecken, eine Handvoll Gerichte, Landwein in der Karaffe. Eine Enoteca ist ein Weinladen, umhüllt von Flaschenregalen, in dem die Weine eines Territoriums glasweise probiert werden. In beiden ist „das von diesem Ort“ der Hauptdarsteller des Entwurfs.',
            it: 'Un’osteria è una trattoria-taverna semplice: tovaglie di carta, una manciata di piatti, vino locale in caraffa. Un’enoteca è un negozio di vini avvolto in scaffali di bottiglie, dove i vini di un territorio si assaggiano al calice. In entrambe, «ciò che è di questo luogo» è il protagonista del disegno.' },
    manners: { ja: 'ワインが先で料理はそれに合わせる。コペルト（席料）は当然のものとして受け入れ、テーブルを回転させる圧力はない——長居が前提。エノテカでは店主の勧める土地の銘柄をグラスで辿るのが作法で、産地の話がそのまま接客になる。',
            en: 'Wine comes first and food follows it. The coperto (cover charge) is accepted as natural, and there is no pressure to turn tables — staying long is assumed. In an enoteca, the manners are to follow the owner’s recommended local bottles by the glass; talk of origin is itself the service.',
            ko: '와인이 먼저이고 요리는 거기에 맞춘다. 코페르토(자리값)는 당연한 것으로 받아들이고, 테이블을 회전시키는 압력은 없다——오래 머무는 것이 전제. 에노테카에서는 점주가 권하는 땅의 상표를 잔으로 따라가는 것이 예법이며, 산지 이야기가 그대로 접객이 된다.',
            es: 'El vino va primero y la comida lo sigue. El coperto (cubierto) se acepta como natural y no hay presión por rotar mesas: se asume la estancia larga. En la enoteca, los modales son seguir por copas las botellas locales que recomienda el dueño; hablar del origen es en sí el servicio.',
            fr: 'Le vin vient d’abord et la nourriture le suit. Le coperto (le couvert) est accepté comme naturel et nulle pression ne pousse à libérer les tables — la longue halte est présumée. À l’enoteca, les manières sont de suivre au verre les bouteilles locales recommandées par le patron ; parler de l’origine est le service même.',
            zh: '葡萄酒在先，食物随后。座位费（coperto）被理所当然地接受，也没有翻台的压力——久坐是前提。在葡萄酒馆，礼仪是按杯追随店主推荐的本地酒款；聊产地本身就是服务。',
            zht: '葡萄酒在先，食物隨後。座位費（coperto）被理所當然地接受，也沒有翻台的壓力——久坐是前提。在葡萄酒館，禮儀是按杯追隨店主推薦的本地酒款；聊產地本身就是服務。',
            pt: 'O vinho vem primeiro e a comida segue-o. O coperto (taxa de mesa) é aceite como natural e não há pressão para rodar mesas — a estadia longa é presumida. Na enoteca, as maneiras são seguir a copo as garrafas locais recomendadas pelo dono; falar da origem é em si o serviço.',
            de: 'Wein kommt zuerst, das Essen folgt ihm. Das Coperto (Gedeck) wird als selbstverständlich akzeptiert, und es gibt keinen Druck, Tische zu drehen — langes Bleiben ist vorausgesetzt. In der Enoteca gehört es sich, den vom Inhaber empfohlenen lokalen Flaschen glasweise zu folgen; über Herkunft zu sprechen, ist selbst der Service.',
            it: 'Il vino viene prima e il cibo lo segue. Il coperto è accettato come naturale e non c’è pressione a far ruotare i tavoli: la lunga sosta è presupposta. In enoteca, le maniere sono seguire al calice le bottiglie locali consigliate dal proprietario; parlare dell’origine è di per sé il servizio.' },
    history: { ja: 'オステリアの系譜は古代ローマの飲食店と中世の巡礼宿に連なる。戦後、素朴なオステリアは一時廃れたが、1986年にイタリアで始まったスローフード運動が「土地と手作り」の価値を再評価し、オステリアとエノテカは地域文化の旗艦として復権した。',
            en: 'The osteria’s lineage runs to ancient Roman eateries and medieval pilgrim inns. After the war the plain osteria briefly faded, but the Slow Food movement, begun in Italy in 1986, revalued “territory and hand-made”, and osteria and enoteca were restored as flagships of regional culture.',
            ko: '오스테리아의 계보는 고대 로마의 음식점과 중세의 순례자 숙소로 이어진다. 전후 소박한 오스테리아는 한때 쇠퇴했지만, 1986년 이탈리아에서 시작된 슬로푸드 운동이 ‘땅과 수제’의 가치를 재평가했고, 오스테리아와 에노테카는 지역 문화의 기함으로 복권했다.',
            es: 'El linaje de la ostería llega a los comedores de la Roma antigua y a las posadas medievales de peregrinos. Tras la guerra, la ostería sencilla decayó brevemente, pero el movimiento Slow Food, nacido en Italia en 1986, revaloró «territorio y hecho a mano», y ostería y enoteca fueron restauradas como buques insignia de la cultura regional.',
            fr: 'La lignée de l’osteria remonte aux cantines de la Rome antique et aux auberges médiévales de pèlerins. Après la guerre, l’osteria simple déclina brièvement, mais le mouvement Slow Food, né en Italie en 1986, réévalua « territoire et fait main », et osteria et enoteca furent restaurées comme vaisseaux amiraux de la culture régionale.',
            zh: 'Osteria 的谱系可追溯到古罗马的饮食店与中世纪的朝圣者客栈。战后朴素的 osteria 一度衰落，但1986年在意大利兴起的慢食运动重新评价了“土地与手工”的价值，osteria 与 enoteca 作为地域文化的旗舰得以复兴。',
            zht: 'Osteria 的譜系可追溯到古羅馬的飲食店與中世紀的朝聖者客棧。戰後樸素的 osteria 一度衰落，但1986年在義大利興起的慢食運動重新評價了「土地與手工」的價值，osteria 與 enoteca 作為地域文化的旗艦得以復興。',
            pt: 'A linhagem da osteria chega às cantinas da Roma antiga e às pousadas medievais de peregrinos. Depois da guerra, a osteria simples decaiu brevemente, mas o movimento Slow Food, nascido em Itália em 1986, revalorizou «território e feito à mão», e osteria e enoteca foram restauradas como navios-almirante da cultura regional.',
            de: 'Die Linie der Osteria reicht zu den Esslokalen des antiken Rom und den mittelalterlichen Pilgerherbergen. Nach dem Krieg verfiel die schlichte Osteria kurz, doch die 1986 in Italien begonnene Slow-Food-Bewegung bewertete „Territorium und Handgemachtes“ neu, und Osteria und Enoteca wurden als Flaggschiffe regionaler Kultur wiederhergestellt.',
            it: 'La linea dell’osteria arriva ai locali dell’antica Roma e alle locande medievali dei pellegrini. Nel dopoguerra l’osteria semplice decadde brevemente, ma il movimento Slow Food, nato in Italia nel 1986, rivalutò «territorio e fatto a mano», e osteria ed enoteca furono restaurate come ammiraglie della cultura regionale.' },
    lens: { ja: 'オステリアのホスピタリティは「領土の目録」である。店は周囲の畑と造り手の顔が見える範囲で成り立ち、客はその土地の季節を食べる。転換点はスローフードで、安さの象徴だった素朴さが「速さへの抵抗」という積極的な価値に反転した。エノテカはワインを量の商品から、グラス一杯の教育へ変えた。',
            en: 'Osteria hospitality is a “catalogue of a territory”. The house stands within sight of the surrounding fields and makers’ faces, and the guest eats the season of that land. The turning point was Slow Food: plainness, once a symbol of cheapness, flipped into the positive value of “resistance to speed”. The enoteca turned wine from a commodity of volume into an education by the glass.',
            ko: '오스테리아의 호스피탈리티는 ‘영토의 목록’이다. 가게는 주변 밭과 만드는 이의 얼굴이 보이는 범위에서 성립하고, 손님은 그 땅의 계절을 먹는다. 전환점은 슬로푸드로, 싸구려의 상징이던 소박함이 ‘속도에 대한 저항’이라는 적극적인 가치로 뒤집혔다. 에노테카는 와인을 양의 상품에서 잔 한 잔의 교육으로 바꾸었다.',
            es: 'La hospitalidad de la ostería es un «catálogo de un territorio». La casa se sostiene a la vista de los campos y los rostros de los productores, y el cliente come la estación de esa tierra. El punto de inflexión fue Slow Food: la sencillez, antes símbolo de baratura, se invirtió en el valor positivo de «resistencia a la velocidad». La enoteca convirtió el vino de mercancía de volumen en educación por copas.',
            fr: 'L’hospitalité de l’osteria est un « catalogue d’un territoire ». La maison tient à portée de vue des champs alentour et des visages des producteurs, et le client mange la saison de cette terre. Le tournant fut Slow Food : la simplicité, autrefois symbole de bon marché, se retourna en valeur positive de « résistance à la vitesse ». L’enoteca fit du vin, marchandise de volume, une éducation au verre.',
            zh: 'Osteria 的待客之道是一份“土地的目录”。店在看得见周边田野与生产者面孔的范围内成立，客人吃的是那片土地的季节。转折点是慢食运动：曾是廉价象征的朴素，翻转成了“抵抗速度”的积极价值。葡萄酒馆则把葡萄酒从按量计价的商品，变成了一杯一杯的教育。',
            zht: 'Osteria 的待客之道是一份「土地的目錄」。店在看得見周邊田野與生產者面孔的範圍內成立，客人吃的是那片土地的季節。轉折點是慢食運動：曾是廉價象徵的樸素，翻轉成了「抵抗速度」的積極價值。葡萄酒館則把葡萄酒從按量計價的商品，變成了一杯一杯的教育。',
            pt: 'A hospitalidade da osteria é um «catálogo de um território». A casa sustenta-se à vista dos campos em redor e dos rostos dos produtores, e o cliente come a estação daquela terra. O ponto de viragem foi o Slow Food: a simplicidade, antes símbolo de barateza, inverteu-se no valor positivo de «resistência à velocidade». A enoteca transformou o vinho de mercadoria de volume em educação a copo.',
            de: 'Die Gastlichkeit der Osteria ist ein „Katalog eines Territoriums“. Das Haus besteht in Sichtweite der umliegenden Felder und der Gesichter der Erzeuger, und der Gast isst die Jahreszeit dieses Landes. Der Wendepunkt war Slow Food: Schlichtheit, einst Symbol der Billigkeit, kippte in den positiven Wert „Widerstand gegen Geschwindigkeit“. Die Enoteca machte Wein von einer Volumenware zu Bildung im Glas.',
            it: 'L’ospitalità dell’osteria è un «catalogo di un territorio». La casa si regge in vista dei campi circostanti e dei volti dei produttori, e l’ospite mangia la stagione di quella terra. La svolta fu Slow Food: la semplicità, un tempo simbolo di economicità, si rovesciò nel valore positivo di «resistenza alla velocità». L’enoteca trasformò il vino da merce di volume in educazione al calice.' },
    rel: ['bodega', 'taverna', 'bierhalle'] },
  /* ================= 11. CANTINA ================= */
  { id: 'cantina', sign: 'CANTINA', prop: 'guitar', wall: '#3A2415', accent: '#C96A2B',
    name: { ja: 'カンティーナ', en: 'The Cantina', ko: '칸티나', es: 'La cantina', fr: 'La cantina', zh: '小酒馆（Cantina）', zht: '小酒館（Cantina）', pt: 'A cantina', de: 'Die Cantina', it: 'La cantina' },
    local: 'Cantina',
    place: { ja: 'メキシコ', en: 'Mexico', ko: '멕시코', es: 'México', fr: 'Mexique', zh: '墨西哥', zht: '墨西哥', pt: 'México', de: 'Mexiko', it: 'Messico' },
    form: { ja: '両開きのスイングドア、タイルと木のテーブル、壁の絵。飲むほどに無料の小皿「ボターナ」が段階的に豪華になる仕組みが、空間の経済を支配する。巡回の楽団がテーブルを回り、一曲ごとに客が払う。',
            en: 'Double swing doors, tile and wooden tables, paintings on the walls. The room’s economy is governed by the botana: free small plates that grow more generous with each round ordered. Wandering musicians circle the tables, paid per song by the guests who request them.',
            ko: '양쪽으로 열리는 스윙 도어, 타일과 나무 테이블, 벽의 그림. 마실수록 무료 작은 접시 ‘보타나’가 단계적으로 풍성해지는 구조가 공간의 경제를 지배한다. 순회 악단이 테이블을 돌며, 한 곡마다 신청한 손님이 지불한다.',
            es: 'Puertas batientes dobles, mesas de azulejo y madera, cuadros en las paredes. La economía de la sala la gobierna la botana: platillos gratuitos que se vuelven más generosos con cada ronda pedida. Músicos ambulantes recorren las mesas, pagados por canción por quien la pide.',
            fr: 'Portes battantes doubles, tables de carreaux et de bois, tableaux aux murs. L’économie de la salle est gouvernée par la botana : de petites assiettes gratuites qui deviennent plus généreuses à chaque tournée commandée. Des musiciens ambulants circulent entre les tables, payés par chanson par qui la demande.',
            zh: '双开的弹簧门、瓷砖与木桌、墙上的画。空间的经济由“botana”支配：免费小菜随着点单轮次增加而逐渐丰盛。流动乐手在桌间巡回，按曲收费，由点歌的客人支付。',
            zht: '雙開的彈簧門、瓷磚與木桌、牆上的畫。空間的經濟由「botana」支配：免費小菜隨著點單輪次增加而逐漸豐盛。流動樂手在桌間巡回，按曲收費，由點歌的客人支付。',
            pt: 'Portas de vaivém duplas, mesas de azulejo e madeira, quadros nas paredes. A economia da sala é governada pela botana: pratinhos gratuitos que se tornam mais generosos a cada rodada pedida. Músicos ambulantes circulam pelas mesas, pagos por canção por quem a pede.',
            de: 'Doppelte Schwingtüren, Tische aus Fliesen und Holz, Bilder an den Wänden. Die Ökonomie des Raums regiert die Botana: kostenlose kleine Teller, die mit jeder bestellten Runde großzügiger werden. Wandernde Musiker ziehen um die Tische, pro Lied bezahlt von den Gästen, die es wünschen.',
            it: 'Doppie porte a vento, tavoli di piastrelle e legno, quadri alle pareti. L’economia della sala è governata dalla botana: piattini gratuiti che diventano più generosi a ogni giro ordinato. Musicisti itineranti girano tra i tavoli, pagati a canzone da chi la richiede.' },
    manners: { ja: 'ボターナは「長くいる客への報酬」で、急いで帰る客には最初の段しか届かない。楽団への一曲の依頼は祝い事の表明。歴史的には男性専用だった店も多く、メキシコシティの老舗では1980年代まで女性の入店が制限された——今はその扉も開かれている。',
            en: 'The botana is a reward for staying: a guest in a hurry only ever reaches the first stage. Requesting a song from the band is a declaration of celebration. Historically many cantinas were men-only, and famous Mexico City houses restricted women’s entry into the 1980s — those doors are open now.',
            ko: '보타나는 ‘오래 있는 손님에 대한 보상’으로, 서둘러 돌아가는 손님에게는 첫 단계밖에 닿지 않는다. 악단에게 한 곡을 신청하는 것은 축하의 표명. 역사적으로는 남성 전용인 가게도 많았고, 멕시코시티의 노포에서는 1980년대까지 여성의 입점이 제한되었다——지금은 그 문도 열려 있다.',
            es: 'La botana es una recompensa por quedarse: el cliente con prisa solo llega a la primera etapa. Pedir una canción a la banda es una declaración de celebración. Históricamente muchas cantinas fueron solo para hombres, y casas famosas de Ciudad de México restringieron la entrada de mujeres hasta los años ochenta; esas puertas hoy están abiertas.',
            fr: 'La botana est une récompense pour qui reste : le client pressé n’atteint jamais que la première étape. Demander une chanson à l’orchestre est une déclaration de fête. Historiquement, beaucoup de cantinas étaient réservées aux hommes, et de célèbres maisons de Mexico restreignirent l’entrée des femmes jusque dans les années 1980 — ces portes sont ouvertes aujourd’hui.',
            zh: 'Botana 是对“久坐客人”的奖励：匆匆离去的客人永远只吃到第一阶段。向乐队点一首歌是庆祝的宣告。历史上许多 cantina 只限男性，墨西哥城的名店直到1980年代还限制女性入内——如今那些门已经打开。',
            zht: 'Botana 是對「久坐客人」的獎勵：匆匆離去的客人永遠只吃到第一階段。向樂隊點一首歌是慶祝的宣告。歷史上許多 cantina 只限男性，墨西哥城的名店直到1980年代還限制女性入內——如今那些門已經打開。',
            pt: 'A botana é uma recompensa por ficar: o cliente com pressa só chega à primeira etapa. Pedir uma canção à banda é uma declaração de celebração. Historicamente, muitas cantinas eram só para homens, e casas famosas da Cidade do México restringiram a entrada de mulheres até aos anos 1980 — essas portas hoje estão abertas.',
            de: 'Die Botana ist eine Belohnung fürs Bleiben: Ein Gast in Eile erreicht nur je die erste Stufe. Der Band ein Lied zu wünschen, ist eine Erklärung des Feierns. Historisch waren viele Cantinas Männern vorbehalten, und berühmte Häuser in Mexiko-Stadt beschränkten den Zutritt von Frauen bis in die 1980er — diese Türen sind heute offen.',
            it: 'La botana è una ricompensa per chi resta: l’ospite di fretta raggiunge solo la prima tappa. Richiedere una canzone alla banda è una dichiarazione di festa. Storicamente molte cantinas erano riservate agli uomini, e celebri case di Città del Messico restrinsero l’ingresso delle donne fino agli anni Ottanta — quelle porte oggi sono aperte.' },
    history: { ja: '19世紀、プルケ（リュウゼツランの発酵酒）を出すプルケリアの文化を受け継ぎ、都市の酒場としてカンティーナが育った。20世紀初頭が黄金期で、革命後の都市文化の受け皿になった。ボターナの段階制は、客の滞在を延ばす工夫として各地に広がった。',
            en: 'In the 19th century the cantina grew as the urban heir of the pulquería culture that served pulque (fermented agave sap). Its golden age was the early 20th century, when it became a vessel of post-revolutionary city culture. The staged botana spread widely as a device for lengthening the guest’s stay.',
            ko: '19세기, 풀케(용설란 발효주)를 내는 풀케리아 문화를 이어받아 도시의 술집으로 칸티나가 자랐다. 20세기 초두가 황금기로, 혁명 후 도시 문화의 그릇이 되었다. 보타나의 단계제는 손님의 체재를 늘리는 고안으로 각지에 퍼졌다.',
            es: 'En el siglo XIX la cantina creció como heredera urbana de la cultura de las pulquerías, que servían pulque (savia de agave fermentada). Su edad de oro fue el inicio del siglo XX, cuando se volvió recipiente de la cultura urbana posrevolucionaria. La botana por etapas se extendió ampliamente como recurso para alargar la estancia del cliente.',
            fr: 'Au XIXe siècle, la cantina grandit comme héritière urbaine de la culture des pulquerías, qui servaient le pulque (sève d’agave fermentée). Son âge d’or fut le début du XXe siècle, quand elle devint le récipient de la culture urbaine post-révolutionnaire. La botana par étapes se répandit largement comme dispositif pour prolonger le séjour du client.',
            zh: '19世纪，cantina 作为供应龙舌兰发酵酒（pulque）的 pulquería 文化的城市继承者成长起来。20世纪初是它的黄金期，成为革命后城市文化的容器。分阶段的 botana 作为延长客人停留时间的办法，广泛传播开来。',
            zht: '19世紀，cantina 作為供應龍舌蘭發酵酒（pulque）的 pulquería 文化的城市繼承者成長起來。20世紀初是它的黃金期，成為革命後城市文化的容器。分階段的 botana 作為延長客人停留時間的辦法，廣泛傳播開來。',
            pt: 'No século XIX, a cantina cresceu como herdeira urbana da cultura das pulquerías, que serviam pulque (seiva de agave fermentada). A sua idade de ouro foi o início do século XX, quando se tornou recipiente da cultura urbana pós-revolucionária. A botana por etapas espalhou-se amplamente como recurso para prolongar a estadia do cliente.',
            de: 'Im 19. Jahrhundert wuchs die Cantina als städtische Erbin der Pulquería-Kultur, die Pulque (fermentierten Agavensaft) ausschenkte. Ihr goldenes Zeitalter war das frühe 20. Jahrhundert, als sie zum Gefäß der postrevolutionären Stadtkultur wurde. Die gestufte Botana verbreitete sich weithin als Mittel, den Aufenthalt des Gastes zu verlängern.',
            it: 'Nell’Ottocento la cantina crebbe come erede urbana della cultura delle pulquerías, che servivano pulque (linfa d’agave fermentata). La sua età d’oro fu l’inizio del Novecento, quando divenne recipiente della cultura urbana post-rivoluzionaria. La botana a tappe si diffuse ampiamente come dispositivo per allungare la permanenza dell’ospite.' },
    lens: { ja: 'カンティーナのホスピタリティは「エスカレーション」である。時間と杯数を重ねるほど厨房の歓迎が増え、客は「帰りにくさ」を楽しむ。転換点はボターナの制度化で、無料の食べ物が値引きではなく忠誠への報酬として設計された。閉ざされた扉（性別制限）の歴史は、誰を迎えるかが文化の定義そのものだと教えてくれる。',
            en: 'Cantina hospitality is escalation. The longer you stay and the more rounds pass, the more the kitchen’s welcome grows, and the guest enjoys becoming “unable to leave”. The turning point was the institutionalised botana: free food designed not as a discount but as a reward for loyalty. The history of its closed doors (gender restriction) teaches that whom a room welcomes is the definition of its culture.',
            ko: '칸티나의 호스피탈리티는 ‘에스컬레이션’이다. 시간과 잔수를 거듭할수록 주방의 환영이 늘고, 손님은 ‘돌아가기 어려움’을 즐긴다. 전환점은 보타나의 제도화로, 무료 음식이 할인이 아니라 충성에 대한 보상으로 설계되었다. 닫힌 문(성별 제한)의 역사는 누구를 맞이하는가가 문화의 정의 그 자체임을 가르쳐 준다.',
            es: 'La hospitalidad de la cantina es escalada. Cuanto más te quedas y más rondas pasan, más crece la bienvenida de la cocina, y el cliente disfruta volverse «incapaz de irse». El punto de inflexión fue la botana institucionalizada: comida gratuita diseñada no como descuento sino como recompensa a la lealtad. La historia de sus puertas cerradas (restricción de género) enseña que a quién acoge una sala es la definición misma de su cultura.',
            fr: 'L’hospitalité de la cantina est une escalade. Plus on reste et plus les tournées passent, plus l’accueil de la cuisine grandit, et le client jouit de devenir « incapable de partir ». Le tournant fut la botana institutionnalisée : de la nourriture gratuite conçue non comme une remise mais comme une récompense de la fidélité. L’histoire de ses portes closes (restriction de genre) enseigne que qui une salle accueille est la définition même de sa culture.',
            zh: 'Cantina 的待客之道是“升级”。坐得越久、轮次越多，厨房的欢迎就越丰盛，客人享受着“舍不得走”。转折点是 botana 的制度化：免费食物不是折扣，而是对忠诚的奖励。它那段关着门的历史（性别限制）告诉我们：一个场所欢迎谁，就是它文化的定义本身。',
            zht: 'Cantina 的待客之道是「升級」。坐得越久、輪次越多，廚房的歡迎就越豐盛，客人享受著「捨不得走」。轉折點是 botana 的制度化：免費食物不是折扣，而是對忠誠的獎勵。它那段關著門的歷史（性別限制）告訴我們：一個場所歡迎誰，就是它文化的定義本身。',
            pt: 'A hospitalidade da cantina é escalada. Quanto mais se fica e mais rodadas passam, mais cresce o acolhimento da cozinha, e o cliente desfruta de se tornar «incapaz de partir». O ponto de viragem foi a botana institucionalizada: comida gratuita desenhada não como desconto, mas como recompensa à lealdade. A história das suas portas fechadas (restrição de género) ensina que quem uma sala acolhe é a própria definição da sua cultura.',
            de: 'Die Gastlichkeit der Cantina ist Eskalation. Je länger man bleibt und je mehr Runden vergehen, desto mehr wächst das Willkommen der Küche, und der Gast genießt es, „nicht mehr gehen zu können“. Der Wendepunkt war die institutionalisierte Botana: kostenloses Essen, entworfen nicht als Rabatt, sondern als Belohnung für Treue. Die Geschichte ihrer geschlossenen Türen (Geschlechterbeschränkung) lehrt, dass wen ein Raum willkommen heißt, die Definition seiner Kultur selbst ist.',
            it: 'L’ospitalità della cantina è escalation. Più resti e più giri passano, più cresce l’accoglienza della cucina, e l’ospite gode nel diventare «incapace di andarsene». La svolta fu la botana istituzionalizzata: cibo gratuito disegnato non come sconto ma come ricompensa alla fedeltà. La storia delle sue porte chiuse (restrizione di genere) insegna che chi una sala accoglie è la definizione stessa della sua cultura.' },
    rel: ['bodega', 'bierhalle', 'taverna'] },

  /* ================= 12. TAVERNA ================= */
  { id: 'taverna', sign: 'ΤΑΒΕΡΝΑ', prop: 'vine', wall: '#2E2A20', accent: '#7FA83A',
    name: { ja: 'タベルナ', en: 'The Taverna', ko: '타베르나', es: 'La taberna (taverna)', fr: 'La taverna', zh: '小酒馆（Taverna）', zht: '小酒館（Taverna）', pt: 'A taverna', de: 'Die Taverna', it: 'La taverna' },
    local: 'Ταβέρνα',
    place: { ja: 'ギリシャ', en: 'Greece', ko: '그리스', es: 'Grecia', fr: 'Grèce', zh: '希腊', zht: '希臘', pt: 'Grécia', de: 'Griechenland', it: 'Grecia' },
    form: { ja: '家族経営の食堂兼酒場。紙のテーブルクロス、金属の水差しと小カラフェ、料理は大皿で卓の中央へ。メニューがない店では厨房を覗いて今日の鍋を選ぶ。店主一家の生活空間と客席の境界が曖昧なことが、形の核心にある。',
            en: 'A family-run eatery-tavern. Paper tablecloths, metal water jugs and small carafes; dishes arrive on platters at the table’s centre. Where there is no menu, you look into the kitchen and choose from today’s pots. The blurred boundary between the family’s living space and the guests’ seats is the core of the form.',
            ko: '가족 경영의 식당 겸 술집. 종이 식탁보, 금속 물주전자와 작은 카라페, 요리는 큰 접시로 탁자 중앙에. 메뉴가 없는 가게에서는 주방을 들여다보고 오늘의 냄비를 고른다. 점주 가족의 생활 공간과 객석의 경계가 모호한 것이 형태의 핵심에 있다.',
            es: 'Un comedor-taberna familiar. Manteles de papel, jarras metálicas de agua y pequeñas garrafas; los platos llegan en fuentes al centro de la mesa. Donde no hay carta, se mira en la cocina y se elige entre las ollas del día. El límite borroso entre el espacio de vida de la familia y los asientos de los clientes es el núcleo de la forma.',
            fr: 'Une cantine-taverne familiale. Nappes en papier, cruches d’eau en métal et petites carafes ; les plats arrivent en plats au centre de la table. Là où il n’y a pas de carte, on regarde dans la cuisine et l’on choisit parmi les marmites du jour. La frontière floue entre l’espace de vie de la famille et les places des clients est le cœur de la forme.',
            zh: '家庭经营的食堂兼酒馆。纸桌布、金属水壶与小玻璃瓶；菜用大盘端到桌子中央。没有菜单的店，客人探头看厨房、从今天的锅里选菜。店主一家的生活空间与客席之间边界模糊，正是这种形态的核心。',
            zht: '家庭經營的食堂兼酒館。紙桌布、金屬水壺與小玻璃瓶；菜用大盤端到桌子中央。沒有菜單的店，客人探頭看廚房、從今天的鍋裡選菜。店主一家的生活空間與客席之間邊界模糊，正是這種形態的核心。',
            pt: 'Uma cantina-taverna familiar. Toalhas de papel, jarros de água de metal e pequenas garrafas; os pratos chegam em travessas ao centro da mesa. Onde não há ementa, espreita-se a cozinha e escolhe-se entre as panelas do dia. A fronteira difusa entre o espaço de vida da família e os lugares dos clientes é o núcleo da forma.',
            de: 'Eine familiengeführte Ess-Taverne. Papiertischdecken, Wasserkrüge aus Metall und kleine Karaffen; die Gerichte kommen auf Platten in die Tischmitte. Wo es keine Karte gibt, schaut man in die Küche und wählt aus den Töpfen des Tages. Die verschwommene Grenze zwischen dem Lebensraum der Familie und den Gästesitzen ist der Kern der Form.',
            it: 'Una trattoria-taverna a conduzione familiare. Tovaglie di carta, brocche d’acqua di metallo e piccole caraffe; i piatti arrivano in vassoi al centro del tavolo. Dove non c’è menu, si guarda in cucina e si sceglie tra le pentole del giorno. Il confine sfumato tra lo spazio di vita della famiglia e i posti degli ospiti è il nucleo della forma.' },
    manners: { ja: '料理は全てシェアが前提で、個人の一皿は存在しない。パンと水は自動で卓に着き、夜は遅く始まる。店主が客席に座り込むことも珍しくなく、会計は大まかで、チップは控えめ。急がせることは最大の無礼になる。',
            en: 'Every dish is for sharing; the individual plate does not exist. Bread and water land on the table automatically, and the evening starts late. The owner may sit down at a guest’s table, the bill is approximate, tipping modest. Rushing anyone is the greatest rudeness.',
            ko: '요리는 모두 나눠 먹는 것이 전제로, 개인의 한 접시는 존재하지 않는다. 빵과 물은 자동으로 탁자에 오르고, 밤은 늦게 시작된다. 점주가 객석에 앉는 일도 드물지 않고, 계산은 대략적이며 팁은 자제된다. 재촉하는 것은 최대의 무례가 된다.',
            es: 'Todo plato es para compartir; el plato individual no existe. El pan y el agua llegan automáticamente a la mesa, y la noche empieza tarde. El dueño puede sentarse a la mesa de un cliente, la cuenta es aproximada y la propina modesta. Meter prisa a alguien es la mayor grosería.',
            fr: 'Tout plat est à partager ; l’assiette individuelle n’existe pas. Le pain et l’eau arrivent automatiquement sur la table, et la soirée commence tard. Le patron peut s’asseoir à la table d’un client, l’addition est approximative, le pourboire modeste. Presser quelqu’un est la plus grande impolitesse.',
            zh: '所有菜都是用来分享的，不存在个人的一盘。面包和水自动上桌，夜晚开始得很晚。店主坐到客人桌边也不稀奇，账算得粗略，小费适度。要催促任何人，是最大的失礼。',
            zht: '所有菜都是用來分享的，不存在個人的一盤。麵包和水自動上桌，夜晚開始得很晚。店主坐到客人桌邊也不稀奇，帳算得粗略，小費適度。要催促任何人，是最大的失禮。',
            pt: 'Todos os pratos são para partilhar; o prato individual não existe. O pão e a água chegam automaticamente à mesa, e a noite começa tarde. O dono pode sentar-se à mesa de um cliente, a conta é aproximada e a gorjeta modesta. Apressar alguém é a maior grosseria.',
            de: 'Jedes Gericht ist zum Teilen da; der individuelle Teller existiert nicht. Brot und Wasser landen automatisch auf dem Tisch, und der Abend beginnt spät. Der Inhaber darf sich an einen Gästetisch setzen, die Rechnung ist ungefähr, das Trinkgeld bescheiden. Jemanden zu drängen, ist die größte Unhöflichkeit.',
            it: 'Ogni piatto è da condividere; il piatto individuale non esiste. Pane e acqua arrivano automaticamente al tavolo, e la serata inizia tardi. Il proprietario può sedersi al tavolo di un cliente, il conto è approssimativo e la mancia modesta. Mettere fretta a qualcuno è la più grande scortesia.' },
    history: { ja: 'ビザンツ期のワインショップ「カピリオ」に連なる系譜を持ち、オスマン期を経て街区の食堂として定着した。20世紀初頭にはレベティコ音楽の場（テケス等）と隣り合い、庶民文化の音と味が交わった。観光化の波の中でも、村のタベルナは家族経営の形を守っている。',
            en: 'Its lineage runs to the Byzantine wine shop, the kapileio, and it settled as the neighbourhood eatery through the Ottoman centuries. In the early 20th century it stood next to the venues of rebetiko music (the tekedes and others), where the sound and taste of working-class culture met. Even through waves of tourism, village tavernas keep the family-run form.',
            ko: '비잔틴기의 와인 가게 ‘카필리오’로 이어지는 계보를 가지며, 오스만기를 거쳐 동네 식당으로 정착했다. 20세기 초두에는 레베티코 음악의 장(테케스 등)과 나란히 서서 서민 문화의 소리와 맛이 만났다. 관광화의 물결 속에서도 마을의 타베르나는 가족 경영의 형태를 지키고 있다.',
            es: 'Su linaje llega a la tienda de vinos bizantina, el kapileio, y se asentó como comedor de barrio a través de los siglos otomanos. A inicios del siglo XX estuvo junto a los locales de la música rebética (los tekedes y otros), donde se encontraron el sonido y el sabor de la cultura obrera. Incluso entre olas de turismo, las tavernas de pueblo mantienen la forma familiar.',
            fr: 'Sa lignée remonte à la boutique de vins byzantine, le kapileio, et elle s’installa comme cantine de quartier à travers les siècles ottomans. Au début du XXe siècle, elle côtoya les lieux de la musique rébétiko (les tekedes et autres), où se rencontrèrent le son et le goût de la culture ouvrière. Même à travers les vagues du tourisme, les tavernas de village gardent la forme familiale.',
            zh: '其谱系可追溯到拜占庭时期的葡萄酒铺 kapileio，历经奥斯曼时期，成为街区食堂。20世纪初，它与雷贝蒂科音乐的场所（tekes 等）相邻，庶民文化的声音与味道在此交汇。即便在旅游化的浪潮中，乡村小酒馆仍守着家庭经营的形态。',
            zht: '其譜系可追溯到拜占庭時期的葡萄酒鋪 kapileio，歷經奧斯曼時期，成為街區食堂。20世紀初，它與雷貝蒂科音樂的場所（tekes 等）相鄰，庶民文化的聲音與味道在此交匯。即便在旅遊化的浪潮中，鄉村小酒館仍守著家庭經營的形態。',
            pt: 'A sua linhagem chega à loja de vinhos bizantina, o kapileio, e assentou como cantina de bairro ao longo dos séculos otomanos. No início do século XX esteve ao lado dos locais da música rebetiko (os tekedes e outros), onde se encontraram o som e o sabor da cultura operária. Mesmo entre vagas de turismo, as tavernas de aldeia mantêm a forma familiar.',
            de: 'Ihre Linie reicht zum byzantinischen Weinladen, dem Kapileio, und sie setzte sich durch die osmanischen Jahrhunderte als Viertelskantine fest. Im frühen 20. Jahrhundert stand sie neben den Orten der Rebetiko-Musik (den Tekedes und anderen), wo sich Klang und Geschmack der Arbeiterkultur trafen. Selbst durch Tourismuswellen hindurch bewahren Dorftavernen die familiengeführte Form.',
            it: 'La sua linea arriva alla bottega di vini bizantina, il kapileio, e si stabilì come trattoria di quartiere attraverso i secoli ottomani. All’inizio del Novecento stette accanto ai luoghi della musica rebetiko (i tekedes e altri), dove si incontrarono il suono e il sapore della cultura operaia. Anche tra le ondate del turismo, le taverne di paese mantengono la forma familiare.' },
    lens: { ja: 'タベルナのホスピタリティは古代ギリシャの「フィロクセニア（客への愛）」の直系である。客は家族の食卓に紛れ込み、店主は商人である前に主人（ホスト）である。転換点は観光化への応答で、多くの店が「家族の台所を見せる」形を自覚的な価値に変えた。影響は、地中海の「シェアする食卓」の様式として世界に広がっている。',
            en: 'Taverna hospitality descends directly from ancient Greek philoxenia — love of the guest. The guest slips into the family’s table, and the owner is a host before he is a merchant. The turning point was the answer to tourism: many houses turned “showing the family kitchen” into a conscious value. Its influence spreads worldwide as the Mediterranean style of the shared table.',
            ko: '타베르나의 호스피탈리티는 고대 그리스의 ‘필록세니아(손님에 대한 사랑)’의 직계다. 손님은 가족의 식탁에 섞여 들고, 점주는 상인이기 전에 주인(호스트)이다. 전환점은 관광화에 대한 응답으로, 많은 가게가 ‘가족의 주방을 보여 주는’ 형태를 자각적인 가치로 바꾸었다. 영향은 지중해의 ‘나눠 먹는 식탁’ 양식으로 세계에 퍼지고 있다.',
            es: 'La hospitalidad de la taverna desciende directamente de la filoxenía griega antigua: el amor al huésped. El cliente se desliza en la mesa de la familia, y el dueño es anfitrión antes que comerciante. El punto de inflexión fue la respuesta al turismo: muchas casas volvieron «mostrar la cocina familiar» un valor consciente. Su influencia se extiende por el mundo como el estilo mediterráneo de la mesa compartida.',
            fr: 'L’hospitalité de la taverna descend directement de la philoxenia grecque antique — l’amour de l’hôte. Le client se glisse à la table de la famille, et le patron est un hôte avant d’être un marchand. Le tournant fut la réponse au tourisme : beaucoup de maisons firent de « montrer la cuisine familiale » une valeur consciente. Son influence se répand dans le monde comme le style méditerranéen de la table partagée.',
            zh: '小酒馆的待客之道是古希腊“philoxenia（爱客）”的直系。客人融入店主一家的餐桌，店主在商人之前先是主人。转折点是对旅游化的回应：许多店把“展示家庭厨房”变成了自觉的价值。它的影响以地中海“共享餐桌”的风格传播到世界各地。',
            zht: '小酒館的待客之道是古希臘「philoxenia（愛客）」的直系。客人融入店主一家的餐桌，店主在商人之前先是主人。轉折點是對旅遊化的回應：許多店把「展示家庭廚房」變成了自覺的價值。它的影響以地中海「共享餐桌」的風格傳播到世界各地。',
            pt: 'A hospitalidade da taverna desce diretamente da filoxenia grega antiga — o amor ao hóspede. O cliente desliza para a mesa da família, e o dono é anfitrião antes de ser comerciante. O ponto de viragem foi a resposta ao turismo: muitas casas tornaram «mostrar a cozinha da família» um valor consciente. A sua influência espalha-se pelo mundo como o estilo mediterrânico da mesa partilhada.',
            de: 'Die Gastlichkeit der Taverna stammt direkt von der antiken griechischen Philoxenia — der Liebe zum Gast. Der Gast gleitet an den Tisch der Familie, und der Inhaber ist Gastgeber, bevor er Kaufmann ist. Der Wendepunkt war die Antwort auf den Tourismus: Viele Häuser machten das „Zeigen der Familienküche“ zu einem bewussten Wert. Ihr Einfluss verbreitet sich weltweit als mediterraner Stil des geteilten Tisches.',
            it: 'L’ospitalità della taverna discende direttamente dalla filoxenia greca antica — l’amore per l’ospite. L’ospite scivola al tavolo della famiglia, e il proprietario è un ospite prima di essere un commerciante. La svolta fu la risposta al turismo: molte case trasformarono il «mostrare la cucina di famiglia» in un valore consapevole. La sua influenza si diffonde nel mondo come lo stile mediterraneo del tavolo condiviso.' },
    rel: ['osteria', 'bodega', 'bierhalle'] }
  ];

  /* ---------------- illustration: thick filled scenes, gouache grain ---------------- */
  var BOTTLE_COLS = ['#7A4A21', '#4E5D3A', '#6E2F28', '#8A6A2F', '#3E4A5A', '#7A5A3A'];
  function bottles(x, y, n, s) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var bx = x + i * 11 * s, c = BOTTLE_COLS[(i * 2 + n) % BOTTLE_COLS.length];
      out += '<rect x="' + bx.toFixed(1) + '" y="' + (y - 16 * s) + '" width="' + (6.5 * s) + '" height="' + (16 * s) + '" rx="2" fill="' + c + '"/>' +
             '<rect x="' + (bx + 2 * s).toFixed(1) + '" y="' + (y - 21 * s) + '" width="' + (2.5 * s) + '" height="' + (6 * s) + '" fill="' + c + '"/>';
    }
    return out;
  }
  function propSVG(v) {
    var a = v.accent, p = '';
    switch (v.prop) {
      case 'pump':
        p = '<path d="M70 96 v-16 q0-6 8-6 h6" stroke="' + a + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
            '<path d="M118 96 v-16 q0-6 8-6 h6" stroke="' + a + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
            '<rect x="64" y="94" width="10" height="10" rx="2" fill="#2A1D10"/><rect x="112" y="94" width="10" height="10" rx="2" fill="#2A1D10"/>';
        break;
      case 'lantern':
        p = '<line x1="60" y1="18" x2="60" y2="30" stroke="#0E0B08" stroke-width="2"/>' +
            '<ellipse cx="60" cy="42" rx="13" ry="12" fill="#C23B22"/><ellipse cx="60" cy="42" rx="13" ry="12" fill="none" stroke="#7E2415" stroke-width="2"/>' +
            '<line x1="140" y1="18" x2="140" y2="30" stroke="#0E0B08" stroke-width="2"/>' +
            '<ellipse cx="140" cy="42" rx="13" ry="12" fill="#C23B22"/><ellipse cx="140" cy="42" rx="7" ry="12" fill="none" stroke="#7E2415" stroke-width="1.6"/>';
        break;
      case 'stein':
        p = '<path d="M88 78 h26 l-3 26 h-20 Z" fill="#D8CDB4"/><path d="M114 84 q12 4 0 16" fill="none" stroke="#D8CDB4" stroke-width="5"/>' +
            '<ellipse cx="101" cy="78" rx="14" ry="4" fill="#FBF7EA"/><rect x="88" y="90" width="26" height="4" fill="' + a + '" opacity=".55"/>';
        break;
      case 'barrel':
        p = '<path d="M18 66 q14-6 28 0 v44 q-14 6-28 0 Z" fill="#6E4A2A"/>' +
            '<path d="M18 80 q14 5 28 0 M18 96 q14 5 28 0" stroke="#3A2712" stroke-width="3" fill="none"/>' +
            '<rect x="150" y="84" width="30" height="20" rx="3" fill="#8A5A33"/><rect x="162" y="76" width="6" height="8" fill="' + a + '"/>';
        break;
      case 'mic':
        p = '<rect x="128" y="58" width="46" height="32" rx="3" fill="#14101C"/><rect x="132" y="62" width="38" height="24" fill="#3A2E4E"/>' +
            '<path d="M138 78 l8-10 6 6 8-8" stroke="' + a + '" stroke-width="2.4" fill="none"/>' +
            '<line x1="66" y1="66" x2="66" y2="102" stroke="#0E0B08" stroke-width="3"/><circle cx="66" cy="60" r="7" fill="#B9A888"/><rect x="62" y="52" width="8" height="6" rx="2" fill="#8A7A5E"/>';
        break;
      case 'tent':
        p = '<path d="M0 56 L100 32 L200 56 L200 67 L100 44 L0 67 Z" fill="#E8873A"/>' +
            '<path d="M40 46 L100 32 L160 46 L160 55 L100 42 L40 55 Z" fill="#F5EFE2" opacity=".85"/>' +
            '<circle cx="100" cy="66" r="13" fill="#D8CDB4"/><path d="M88 66 h24" stroke="#8A7A5E" stroke-width="3"/>' +
            '<path d="M60 92 q4-10 10-4 M132 92 q4-10 10-4" stroke="#FBF7EA" stroke-width="2.4" fill="none" opacity=".7"/>';
        break;
      case 'jukebox':
        p = '<path d="M78 104 v-30 q22-22 44 0 v30 Z" fill="#5D3421"/><path d="M84 104 v-28 q16-16 32 0 v28 Z" fill="#C96A2B"/>' +
            '<path d="M90 100 v-22 q10-10 20 0 v22 Z" fill="#E8CD85"/><rect x="94" y="88" width="12" height="8" fill="#7E2415"/>';
        break;
      case 'door':
        p = '<rect x="80" y="34" width="40" height="72" rx="2" fill="#100D14"/><rect x="80" y="34" width="40" height="72" rx="2" fill="none" stroke="' + a + '" stroke-width="2"/>' +
            '<circle cx="100" cy="56" r="6" fill="none" stroke="' + a + '" stroke-width="2"/><circle cx="112" cy="74" r="2.4" fill="' + a + '"/>' +
            '<path d="M60 106 h80" stroke="' + a + '" stroke-width="1.6" opacity=".5"/>';
        break;
      case 'shaker':
        p = '<path d="M92 70 h16 l3 30 h-22 Z" fill="#CFC6B2"/><rect x="95" y="62" width="10" height="8" rx="2" fill="#A99E86"/>' +
            '<rect x="128" y="84" width="16" height="20" rx="2" fill="#8A5A33" opacity=".0"/>' +
            '<path d="M56 104 q6-18 12 0 Z" fill="#E8E4DA"/><path d="M132 104 q6-18 12 0 Z" fill="#E8E4DA"/>';
        break;
      case 'bottles':
        p = '<rect x="18" y="46" width="164" height="4" fill="#2A1D10"/>' + bottles(22, 46, 14, 1.0) +
            '<rect x="18" y="72" width="164" height="4" fill="#2A1D10"/>' + bottles(22, 72, 14, 1.0);
        break;
      case 'guitar':
        p = '<g transform="rotate(18 160 84)"><ellipse cx="160" cy="92" rx="13" ry="16" fill="#A85A28"/><ellipse cx="160" cy="76" rx="9" ry="10" fill="#A85A28"/><rect x="157" y="44" width="6" height="26" fill="#5D3421"/><circle cx="160" cy="86" r="5" fill="#2A1D10"/></g>' +
            '<rect x="34" y="82" width="26" height="22" rx="3" fill="#8A5A33"/>';
        break;
      case 'vine':
        p = '<path d="M0 44 q50-12 100-2 q50 10 100-2" stroke="#4E5D3A" stroke-width="5" fill="none"/>' +
            '<circle cx="30" cy="52" r="6" fill="#5E3A6E"/><circle cx="40" cy="58" r="6" fill="#5E3A6E"/><circle cx="32" cy="64" r="6" fill="#4A2C56"/>' +
            '<circle cx="162" cy="48" r="6" fill="#5E3A6E"/><circle cx="172" cy="54" r="6" fill="#4A2C56"/>' +
            '<path d="M84 44 q6 8-2 12 q-8-6 2-12 M120 42 q6 8-2 12 q-8-6 2-12" fill="#7FA83A"/>';
        break;
    }
    return p;
  }
  function sceneSVG(v, big) {
    var uid = 'bcg' + v.id + (big ? 'b' : '');
    var shelf = (v.prop === 'bottles' || v.prop === 'tent') ? '' :
      '<rect x="18" y="52" width="164" height="4" fill="#241A10"/>' + bottles(24, 52, 7, 0.9) + bottles(120, 52, 6, 0.9);
    return '<svg viewBox="0 0 200 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><filter id="' + uid + '"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.96 0 0 0 0 0.9 0 0 0 0 0.78 0 0 0 0.5 0"/></filter></defs>' +
      '<rect x="0" y="0" width="200" height="150" fill="' + v.wall + '"/>' +
      '<rect x="0" y="112" width="200" height="38" fill="#171008"/>' +
      '<rect x="0" y="108" width="200" height="5" fill="#4A3421"/>' +
      shelf +
      '<rect x="52" y="8" width="96" height="20" rx="3" fill="#14100C"/>' +
      '<text x="100" y="22.5" text-anchor="middle" textLength="84" lengthAdjust="spacingAndGlyphs" font-family="Georgia,serif" font-size="11" letter-spacing="2" fill="' + v.accent + '">' + v.sign + '</text>' +
      propSVG(v) +
      '<path d="M28 104 h144 l6 10 h-156 Z" fill="#5D422A"/><rect x="22" y="102" width="156" height="4" rx="2" fill="#7A5A38"/>' +
      '<g fill="#2A1D10"><rect x="44" y="118" width="16" height="5" rx="2"/><rect x="48" y="123" width="8" height="14"/>' +
      '<rect x="92" y="118" width="16" height="5" rx="2"/><rect x="96" y="123" width="8" height="14"/>' +
      '<rect x="140" y="118" width="16" height="5" rx="2"/><rect x="144" y="123" width="8" height="14"/></g>' +
      '<rect x="0" y="0" width="200" height="150" filter="url(#' + uid + ')" opacity="0.16"/></svg>';
  }

  /* ---------------- styles (room palette only) ---------------- */
  var CSS = [
    '.bc-sec{margin-top:44px}',
    '.bc-head{display:flex;align-items:flex-end;gap:14px;padding:0 2px}',
    '.bc-head h2{font-family:var(--serif);font-size:clamp(22px,5.6vw,30px);letter-spacing:.08em;font-weight:600;color:var(--cream)}',
    '.bc-head .en{font-size:11px;letter-spacing:.3em;color:var(--gold);font-weight:700;margin-top:2px}',
    '.bc-head .n{margin-left:auto;padding-bottom:10px;color:var(--faint);font-size:12px;letter-spacing:.14em;white-space:nowrap}',
    '.bc-hint{color:var(--faint);font-size:12.5px;margin:8px 2px 0}',
    '.bc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:12px;margin-top:16px}',
    '.bc-card{background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:hidden;text-align:left;padding:0;display:block;width:100%}',
    '.bc-card .art{aspect-ratio:4/3;background:#171008}',
    '.bc-card .art svg{display:block}',
    '.bc-card .tx{padding:10px 12px 12px}',
    '.bc-card .nm{font-family:var(--serif);font-size:16px;color:var(--cream);line-height:1.25}',
    '.bc-card .pl{font-size:11px;letter-spacing:.14em;color:var(--gold);margin-top:3px}',
    '.bc-card .lc{font-size:11px;color:var(--faint);margin-top:2px}',
    '.bc-ov{position:fixed;inset:0;z-index:100050;background:rgba(10,8,6,.72);display:flex;align-items:flex-end;justify-content:center}',
    '@media(min-width:640px){.bc-ov{align-items:center}}',
    '.bc-panel{background:var(--panel);border:1px solid var(--line);width:min(680px,100vw);max-height:92dvh;overflow-y:auto;border-radius:16px 16px 0 0;padding:0 0 28px}',
    '@media(min-width:640px){.bc-panel{border-radius:16px}}',
    '.bc-panel .art{aspect-ratio:16/8;background:#171008}',
    '.bc-panel .art svg{display:block}',
    '.bc-body{padding:18px 20px 0}',
    '.bc-body h3{font-family:var(--serif);font-size:24px;color:var(--cream);line-height:1.25}',
    '.bc-body .pl{color:var(--gold);font-size:12px;letter-spacing:.18em;margin-top:4px}',
    '.bc-body h4{color:var(--gold);font-size:12px;letter-spacing:.22em;margin:20px 0 6px}',
    '.bc-body p{color:var(--cream);font-size:14.5px;line-height:1.75}',
    '.bc-body .lensbox{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin-top:6px}',
    '.bc-body .lensbox p{font-size:14px}',
    '.bc-rel{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
    '.bc-rel button{border:1px solid var(--line);background:var(--panel2);color:var(--gold2);border-radius:999px;padding:7px 14px;font-size:12.5px}',
    '.bc-bar{display:flex;gap:8px;padding:12px 16px 0}',
    '.bc-bar button{border:1px solid var(--line);background:var(--panel2);color:var(--cream);border-radius:999px;padding:7px 16px;font-size:12.5px;letter-spacing:.08em}',
    '.bc-bar .sp{flex:1}'
  ].join('\n');

  /* ---------------- render ---------------- */
  var byId = {}; VENUES.forEach(function (v) { byId[v.id] = v; });
  var stack = [];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function openVenue(id, push) {
    var v = byId[id]; if (!v) return;
    if (push !== false) stack.push(id);
    closeOverlay(true);
    var ov = el('div', 'bc-ov'); ov.id = 'bc-ov';
    var panel = el('div', 'bc-panel');
    var bar = el('div', 'bc-bar');
    if (stack.length > 1) {
      var back = el('button', null, '← ' + t(UI.back));
      back.addEventListener('click', function () { stack.pop(); openVenue(stack[stack.length - 1], false); });
      bar.appendChild(back);
    }
    bar.appendChild(el('span', 'sp'));
    var close = el('button', null, t(UI.close) + ' ✕');
    close.addEventListener('click', function () { stack = []; closeOverlay(); });
    bar.appendChild(close);
    panel.appendChild(bar);
    var art = el('div', 'art'); art.innerHTML = sceneSVG(v, true); panel.appendChild(art);
    var body = el('div', 'bc-body');
    body.appendChild(el('h3', null, t(v.name)));
    body.appendChild(el('div', 'pl', t(v.place) + ' · ' + v.local));
    [['form', UI.form], ['manners', UI.manners], ['history', UI.history]].forEach(function (pair) {
      body.appendChild(el('h4', null, t(UI[pair[0] === 'form' ? 'form' : pair[0]])));
      body.appendChild(el('p', null, t(v[pair[0]])));
    });
    body.appendChild(el('h4', null, t(UI.lens)));
    var lb = el('div', 'lensbox'); lb.appendChild(el('p', null, t(v.lens))); body.appendChild(lb);
    if (v.rel && v.rel.length) {
      body.appendChild(el('h4', null, t(UI.related)));
      var rel = el('div', 'bc-rel');
      v.rel.forEach(function (rid) {
        var rv = byId[rid]; if (!rv) return;
        var b = el('button', null, t(rv.name));
        b.addEventListener('click', function () { openVenue(rid, true); });
        rel.appendChild(b);
      });
      body.appendChild(rel);
    }
    panel.appendChild(body);
    ov.appendChild(panel);
    ov.addEventListener('click', function (e) { if (e.target === ov) { stack = []; closeOverlay(); } });
    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
  }
  function closeOverlay(keep) {
    var ov = document.getElementById('bc-ov');
    if (ov) ov.remove();
    if (!keep) document.body.style.overflow = '';
  }

  function build() {
    if (document.getElementById('bc-sec')) return;
    var host = document.getElementById('view-bar'); if (!host) return;
    var style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
    var sec = el('section', 'bc-sec'); sec.id = 'bc-sec';
    var head = el('div', 'bc-head');
    var tt = el('div');
    tt.appendChild(el('h2', null, t(UI.title)));
    var en = el('div', 'en', t(UI.sub)); tt.appendChild(en);
    head.appendChild(tt);
    head.appendChild(el('div', 'n', VENUES.length + ' ' + t(UI.venues)));
    sec.appendChild(head);
    sec.appendChild(el('p', 'bc-hint', t(UI.hint)));
    var grid = el('div', 'bc-grid');
    VENUES.forEach(function (v) {
      var card = el('button', 'bc-card');
      var art = el('div', 'art'); art.innerHTML = sceneSVG(v, false); card.appendChild(art);
      var tx = el('div', 'tx');
      tx.appendChild(el('div', 'nm', t(v.name)));
      tx.appendChild(el('div', 'pl', t(v.place)));
      tx.appendChild(el('div', 'lc', v.local));
      card.appendChild(tx);
      card.addEventListener('click', function () { stack = []; openVenue(v.id, true); });
      grid.appendChild(card);
    });
    sec.appendChild(grid);
    var shelves = document.getElementById('shelves');
    if (shelves && shelves.parentNode === host) host.insertBefore(sec, shelves.nextSibling);
    else host.appendChild(sec);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
