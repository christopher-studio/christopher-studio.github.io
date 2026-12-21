/* BRAIN LENSES — 2026-12-21 (Ryuichi decision)
   Two new viewpoints for library topics, following the takeaway grammar:
   baked per-language texts, hidden when a language text is absent.
     cf = 「もし無かったら」 counterfactual — a VIEWPOINT (reasoned inference
          from sourced facts), labelled as such in every language; never
          asserted as fact.
     sc = 「体感換算」 scale conversion — hard numbers re-expressed on a
          body / city scale, with the inputs shown so readers can re-derive.
   Entries are keyed by library topic index and carry the topic's exact
   Japanese title in "a" as an anchor: renderers must refuse an entry whose
   anchor does not match the topic (no fuzzy matching).
   Grounding: ~/workspace/custom-skills/science_foundations/study-2026-12-21-brain-lenses.md
*/
window.__BRAIN_LENSES__ = {
  "v": 1,
  "head": {
    "cf": { "ja": "もし無かったら", "en": "If it didn't exist", "ko": "만약 없었다면", "zh": "如果没有它", "zht": "如果沒有它", "es": "Si no existiera", "fr": "Si ça n'existait pas", "de": "Wenn es das nicht gäbe", "pt": "Se não existisse", "it": "Se non esistesse" },
    "sc": { "ja": "体感換算", "en": "In body scale", "ko": "체감으로 바꾸면", "zh": "换算成体感", "zht": "換算成體感", "es": "En escala humana", "fr": "À échelle humaine", "de": "Im Körpermaß", "pt": "Em escala humana", "it": "In scala umana" },
    "cfNote": { "ja": "視点・考察：事実ではなく、根拠にもとづく推論です", "en": "A viewpoint: reasoned inference from the facts, not a fact itself", "ko": "관점·고찰: 사실이 아니라 근거에 기반한 추론입니다", "zh": "观点·考察：不是事实，而是基于依据的推论", "zht": "觀點·考察：不是事實，而是基於依據的推論", "es": "Un punto de vista: una inferencia razonada, no un hecho", "fr": "Un point de vue : une inférence raisonnée, pas un fait", "de": "Eine Sichtweise: begründete Folgerung, keine Tatsache", "pt": "Um ponto de vista: inferência fundamentada, não um fato", "it": "Un punto di vista: un'inferenza ragionata, non un fatto" }
  },
  "entries": {
    "98": { "a": "【物理・技術】GPSはアインシュタインなしでは1日10kmずれる",
      "cf": {
        "ja": "もし相対性理論による補正が無かったら、GPSの時計は1日38マイクロ秒ずれ、位置の誤差は1日約10kmずつ育つ。数日で地図アプリの案内は使い物にならなくなる。補正は後付けではなく、衛星の時計そのものに織り込み済みだ。",
        "en": "Without the relativity correction, GPS clocks would drift 38 microseconds a day and the position error would grow by about 10 km a day. Within days, map navigation would be useless. The fix is not an add-on — it is built into the satellite clocks themselves.",
        "ko": "상대성 이론에 따른 보정이 없었다면 GPS 시계는 하루에 38마이크로초씩 어긋나고, 위치 오차는 하루에 약 10km씩 커졌을 것이다. 며칠이면 지도 앱의 안내는 쓸모가 없어진다. 보정은 나중에 덧붙인 것이 아니라 위성의 시계 자체에 처음부터 짜여 있다.",
        "zh": "如果没有相对论的修正，GPS时钟每天会偏移38微秒，位置误差每天会扩大约10公里。几天之内，地图应用的导航就会变得不可用。修正并非事后添加，而是从一开始就编入了卫星时钟本身。",
        "zht": "如果沒有相對論的修正，GPS時鐘每天會偏移38微秒，位置誤差每天會擴大約10公里。幾天之內，地圖應用的導航就會變得不可用。修正並非事後添加，而是從一開始就編入了衛星時鐘本身。",
        "es": "Sin la corrección de la relatividad, los relojes GPS se desviarían 38 microsegundos al día y el error de posición crecería unos 10 km diarios. En pocos días, la navegación por mapas sería inútil. La corrección no es un añadido: está incorporada en los propios relojes de los satélites.",
        "fr": "Sans la correction de la relativité, les horloges GPS dériveraient de 38 microsecondes par jour et l'erreur de position grandirait d'environ 10 km par jour. En quelques jours, la navigation par carte serait inutilisable. La correction n'est pas un ajout : elle est intégrée aux horloges des satellites elles-mêmes.",
        "de": "Ohne die Relativitätskorrektur würden GPS-Uhren um 38 Mikrosekunden pro Tag abweichen, und der Positionsfehler würde täglich um etwa 10 km wachsen. Innerhalb weniger Tage wäre die Kartennavigation nutzlos. Die Korrektur ist kein Zusatz — sie ist in die Satellitenuhren selbst eingebaut.",
        "pt": "Sem a correção da relatividade, os relógios GPS desviariam 38 microssegundos por dia e o erro de posição cresceria cerca de 10 km por dia. Em poucos dias, a navegação por mapas seria inútil. A correção não é um acréscimo: está incorporada nos próprios relógios dos satélites.",
        "it": "Senza la correzione della relatività, gli orologi GPS devierebbero di 38 microsecondi al giorno e l'errore di posizione crescerebbe di circa 10 km al giorno. In pochi giorni la navigazione con le mappe sarebbe inutilizzabile. La correzione non è un'aggiunta: è incorporata negli orologi dei satelliti stessi."
      },
      "sc": {
        "ja": "38マイクロ秒は、光が約11km進むのにかかる時間だ。時計のずれがそのまま距離のずれになる。だから誤差は「1日10km」という大きさになる。",
        "en": "38 microseconds is the time light needs to travel about 11 km. Clock error turns directly into distance error — that is why it grows to '10 km a day'.",
        "ko": "38마이크로초는 빛이 약 11km를 나아가는 데 걸리는 시간이다. 시계의 어긋남이 그대로 거리의 어긋남이 된다. 그래서 오차가 '하루 10km'라는 크기가 되는 것이다.",
        "zh": "38微秒是光传播约11公里所需的时间。时钟的误差会直接变成距离的误差。这就是为什么误差会达到“每天10公里”。",
        "zht": "38微秒是光傳播約11公里所需的時間。時鐘的誤差會直接變成距離的誤差。這就是為什麼誤差會達到「每天10公里」。",
        "es": "38 microsegundos es el tiempo que la luz tarda en recorrer unos 11 km. El error del reloj se convierte directamente en error de distancia: por eso llega a ser de '10 km al día'.",
        "fr": "38 microsecondes, c'est le temps qu'il faut à la lumière pour parcourir environ 11 km. L'erreur d'horloge devient directement une erreur de distance — voilà pourquoi elle atteint « 10 km par jour ».",
        "de": "38 Mikrosekunden sind die Zeit, die Licht für etwa 11 km braucht. Der Uhrenfehler wird direkt zum Entfernungsfehler — darum wächst er auf „10 km pro Tag“.",
        "pt": "38 microssegundos é o tempo que a luz leva para percorrer cerca de 11 km. O erro do relógio se transforma diretamente em erro de distância — é por isso que chega a '10 km por dia'.",
        "it": "38 microsecondi sono il tempo che la luce impiega a percorrere circa 11 km. L'errore dell'orologio diventa direttamente errore di distanza: ecco perché arriva a '10 km al giorno'."
      }
    },
    "100": { "a": "【化学/日常】石鹸が油汚れを落とす仕組み — ミセルという球",
      "cf": {
        "ja": "もし手洗いと消毒が無かったら。1847年、ゼンメルワイスが塩素水での手洗いを義務づけた産科では、出産した母親の死亡率が18.3%から2.2%へ落ちた。裏を返せば、消毒のない場所では『清潔さ』だけでそれだけの命が左右されていたことになる。",
        "en": "Imagine no handwashing and no disinfection. In 1847, in the maternity clinic where Semmelweis made washing hands in chlorinated water mandatory, the death rate of mothers fell from 18.3% to 2.2%. Turned around: where there was no disinfection, cleanliness alone decided that many lives.",
        "ko": "손 씻기와 소독이 없었다면. 1847년, 제멜바이스가 염소수로 손 씻기를 의무화한 산과에서는 출산한 어머니의 사망률이 18.3%에서 2.2%로 떨어졌다. 뒤집어 말하면, 소독이 없는 곳에서는 '청결'만으로 그만큼의 생명이 좌우되고 있었다는 뜻이다.",
        "zh": "如果没有洗手和消毒会怎样。1847年，在泽梅尔魏斯强制要求用氯水洗手的产科诊所，产妇死亡率从18.3%降到了2.2%。反过来说，在没有消毒的地方，仅仅“清洁”一件事就决定着那么多生命。",
        "zht": "如果沒有洗手和消毒會怎樣。1847年，在澤梅爾魏斯強制要求用氯水洗手的產科診所，產婦死亡率從18.3%降到了2.2%。反過來說，在沒有消毒的地方，僅僅「清潔」一件事就決定著那麼多生命。",
        "es": "Imagina que no existieran el lavado de manos ni la desinfección. En 1847, en la clínica de maternidad donde Semmelweis hizo obligatorio lavarse las manos con agua clorada, la mortalidad de las madres cayó del 18,3% al 2,2%. Al revés: donde no había desinfección, la limpieza por sí sola decidía esa cantidad de vidas.",
        "fr": "Imaginez un monde sans lavage des mains ni désinfection. En 1847, dans la maternité où Semmelweis a rendu obligatoire le lavage des mains à l'eau chlorée, la mortalité des mères est tombée de 18,3 % à 2,2 %. Autrement dit, là où il n'y avait pas de désinfection, la propreté à elle seule décidait de toutes ces vies.",
        "de": "Stell dir vor, es gäbe kein Händewaschen und keine Desinfektion. 1847 fiel in der Geburtsklinik, in der Semmelweis das Händewaschen mit Chlorwasser zur Pflicht machte, die Sterblichkeit der Mütter von 18,3 % auf 2,2 %. Umgekehrt heißt das: Wo es keine Desinfektion gab, entschied „Sauberkeit“ allein über so viele Leben.",
        "pt": "Imagine que não existissem lavagem das mãos nem desinfecção. Em 1847, na clínica de maternidade onde Semmelweis tornou obrigatório lavar as mãos com água clorada, a mortalidade das mães caiu de 18,3% para 2,2%. Ao contrário: onde não havia desinfecção, a limpeza por si só decidia esse número de vidas.",
        "it": "Immagina un mondo senza lavaggio delle mani e senza disinfezione. Nel 1847, nella clinica di maternità dove Semmelweis rese obbligatorio lavarsi le mani con acqua clorata, la mortalità delle madri scese dal 18,3% al 2,2%. Al contrario: dove non c'era disinfezione, la sola pulizia decideva di tutte quelle vite."
      }
    },
    "140": { "a": "【生物・免疫】ワクチンは「本番の予行演習」",
      "cf": {
        "ja": "もしワクチンが無かったら。天然痘は20世紀だけで3億人以上を殺し、はしかは普及前、年に約260万人を殺していた（WHO）。『予行演習』のない世界では、免疫は本番の感染を生き延びて初めて手に入るものになる。",
        "en": "Without vaccines: smallpox killed more than 300 million people in the 20th century alone, and measles killed about 2.6 million people a year before widespread vaccination (WHO). In a world with no rehearsal, immunity could only be earned by surviving the real infection.",
        "ko": "백신이 없었다면. 천연두는 20세기에만 3억 명 이상을 죽였고, 홍역은 보급 전에 연간 약 260만 명을 죽이고 있었다(WHO). '예행연습'이 없는 세계에서는 면역을 실전 감염에서 살아남아야만 얻을 수 있게 된다.",
        "zh": "如果没有疫苗会怎样。天花仅在20世纪就夺走了3亿多人的生命，麻疹在普及之前每年夺走约260万人的生命（WHO）。在一个没有“预演”的世界里，免疫力只能靠熬过真正的感染才能获得。",
        "zht": "如果沒有疫苗會怎樣。天花僅在20世紀就奪走了3億多人的生命，麻疹在普及之前每年奪走約260萬人的生命（WHO）。在一個沒有「預演」的世界裡，免疫力只能靠熬過真正的感染才能獲得。",
        "es": "Sin vacunas: la viruela mató a más de 300 millones de personas solo en el siglo XX, y el sarampión mataba a unos 2,6 millones de personas al año antes de la vacunación generalizada (OMS). En un mundo sin ensayo, la inmunidad solo se conseguiría sobreviviendo a la infección real.",
        "fr": "Sans vaccins : la variole a tué plus de 300 millions de personnes au seul XXe siècle, et la rougeole tuait environ 2,6 millions de personnes par an avant la vaccination généralisée (OMS). Dans un monde sans répétition, l'immunité ne s'obtiendrait qu'en survivant à la vraie infection.",
        "de": "Ohne Impfstoffe: Die Pocken töteten allein im 20. Jahrhundert mehr als 300 Millionen Menschen, und Masern töteten vor der flächendeckenden Impfung etwa 2,6 Millionen Menschen pro Jahr (WHO). In einer Welt ohne Generalprobe bekäme man Immunität nur, indem man die echte Infektion überlebt.",
        "pt": "Sem vacinas: a varíola matou mais de 300 milhões de pessoas só no século XX, e o sarampo matava cerca de 2,6 milhões de pessoas por ano antes da vacinação em massa (OMS). Num mundo sem ensaio, a imunidade só se conseguiria sobrevivendo à infecção real.",
        "it": "Senza vaccini: il vaiolo ha ucciso più di 300 milioni di persone solo nel XX secolo, e il morbillo uccideva circa 2,6 milioni di persone all'anno prima della vaccinazione diffusa (OMS). In un mondo senza prova generale, l'immunità si otterrebbe solo sopravvivendo alla vera infezione."
      }
    },
    "290": { "a": "送電線はなぜ何十万ボルトなのか — 電圧を2倍にすると損失は1/4に",
      "cf": {
        "ja": "もし変圧器が無かったら。エジソンの直流110Vは、経済的に届く範囲が約1.6kmまでで、発電所は街のあちこちに必要だった。遠くの発電所から街へ電気を運ぶ今の形は、電圧を上げ下げできる交流の仕組みの上に成り立っている。",
        "en": "Without transformers: Edison's 110 V direct current was economical only within about a mile, so power stations would have been needed all over the city. Today's shape — electricity generated far away and delivered into cities — stands on AC's ability to step voltage up and down.",
        "ko": "변압기가 없었다면. 에디슨의 직류 110V는 경제적으로 닿는 범위가 약 1.6km까지라 발전소가 도시 곳곳에 필요했을 것이다. 먼 곳의 발전소에서 도시로 전기를 나르는 지금의 형태는, 전압을 올리고 내릴 수 있는 교류의 구조 위에 서 있다.",
        "zh": "如果没有变压器会怎样。爱迪生的110伏直流电，经济上只能送达约1.6公里，城市里到处都需要发电站。今天这种“从远方发电再送进城市”的形态，是建立在交流电能够升压和降压的基础之上的。",
        "zht": "如果沒有變壓器會怎樣。愛迪生的110伏直流電，經濟上只能送達約1.6公里，城市裡到處都需要發電站。今天這種「從遠方發電再送進城市」的形態，是建立在交流電能夠升壓和降壓的基礎之上的。",
        "es": "Sin transformadores: la corriente continua de 110 V de Edison solo era económica hasta unos 1,6 km, así que habría hecho falta una central eléctrica en cada barrio. La forma actual — generar lejos y llevar la electricidad a las ciudades — se apoya en que la corriente alterna puede subir y bajar el voltaje.",
        "fr": "Sans transformateurs : le courant continu de 110 V d'Edison n'était rentable que sur environ 1,6 km, il aurait donc fallu des centrales partout dans la ville. La forme actuelle — produire loin et amener l'électricité en ville — repose sur la capacité du courant alternatif à élever et abaisser la tension.",
        "de": "Ohne Transformatoren: Edisons 110-Volt-Gleichstrom war wirtschaftlich nur etwa 1,6 km weit tragbar, also wären Kraftwerke überall in der Stadt nötig gewesen. Die heutige Form — Strom wird fern erzeugt und in die Städte gebracht — steht auf der Fähigkeit des Wechselstroms, die Spannung zu erhöhen und zu senken.",
        "pt": "Sem transformadores: a corrente contínua de 110 V de Edison só era económica até cerca de 1,6 km, por isso seriam necessárias centrais elétricas por toda a cidade. A forma atual — gerar longe e levar a eletricidade às cidades — apoia-se na capacidade da corrente alternada de elevar e baixar a tensão.",
        "it": "Senza trasformatori: la corrente continua a 110 V di Edison era economica solo entro circa 1,6 km, quindi sarebbero servite centrali elettriche in tutta la città. La forma attuale — generare lontano e portare l'elettricità in città — si regge sulla capacità della corrente alternata di alzare e abbassare la tensione."
      }
    },
    "413": { "a": "洗濯機は脱水でなぜ暴れないのか — バランスリング",
      "cf": {
        "ja": "もし洗濯の機械化が無かったら。1940年代の調査では、約17kgの洗濯物1回分を手で洗うのに約4時間かかり、電動洗濯機では41分だった。洗濯日は、週の予定を丸1日占拠し続けたはずだ。",
        "en": "Without mechanised laundry: a 1940s study timed one 38-pound load at about 4 hours by hand, versus 41 minutes with an electric washer. Wash day would have kept claiming a whole day of every week.",
        "ko": "세탁의 기계화가 없었다면. 1940년대 조사에서는 약 17kg의 빨래 한 번 분량을 손으로 빠는 데 약 4시간이 걸렸고, 전동 세탁기로는 41분이었다. 빨래하는 날은 매주 하루를 통째로 차지하고 있었을 것이다.",
        "zh": "如果没有洗涤机械化会怎样。1940年代的一项调查显示，约17公斤的一批衣物用手洗需要约4小时，而用电动洗衣机只需41分钟。洗衣日会继续占据每周整整一天的时间。",
        "zht": "如果沒有洗滌機械化會怎樣。1940年代的一項調查顯示，約17公斤的一批衣物用手洗需要約4小時，而用電動洗衣機只需41分鐘。洗衣日會繼續佔據每週整整一天的時間。",
        "es": "Sin la mecanización del lavado: un estudio de los años 40 midió una carga de unos 17 kg en unas 4 horas a mano, frente a 41 minutos con lavadora eléctrica. El día de la colada habría seguido ocupando un día entero de cada semana.",
        "fr": "Sans la mécanisation de la lessive : une étude des années 1940 a mesuré une charge d'environ 17 kg à environ 4 heures à la main, contre 41 minutes avec une machine électrique. Le jour de lessive aurait continué d'occuper une journée entière chaque semaine.",
        "de": "Ohne die Mechanisierung des Waschens: Eine Studie aus den 1940er Jahren maß für eine Ladung von etwa 17 kg rund 4 Stunden von Hand gegenüber 41 Minuten mit einer elektrischen Waschmaschine. Der Waschtag hätte weiterhin einen ganzen Tag jeder Woche beansprucht.",
        "pt": "Sem a mecanização da lavagem: um estudo dos anos 40 mediu uma carga de cerca de 17 kg em cerca de 4 horas à mão, contra 41 minutos com máquina elétrica. O dia da roupa teria continuado a ocupar um dia inteiro de cada semana.",
        "it": "Senza la meccanizzazione del bucato: uno studio degli anni '40 misurò un carico di circa 17 kg in circa 4 ore a mano, contro 41 minuti con una lavatrice elettrica. Il giorno del bucato avrebbe continuato a occupare un'intera giornata ogni settimana."
      }
    },
    "415": { "a": "冷蔵庫は「冷たい空気」を作っていない",
      "cf": {
        "ja": "もし家庭用冷蔵庫が無かったら。米国で機械式冷蔵庫を持つ家庭は1930年に約8%、1950年には約80%だった。その前は氷箱と毎日の買い物が前提で、牛乳や肉は数日しかもたなかった。週に1度のまとめ買いは、『熱を運び出す箱』の普及と一緒にやって来た。",
        "en": "Without the home refrigerator: about 8% of US households had a mechanical refrigerator in 1930, and about 80% by 1950. Before that, life assumed iceboxes and daily shopping, and milk and meat kept only a few days. The once-a-week big shop arrived together with the box that pumps heat out.",
        "ko": "가정용 냉장고가 없었다면. 미국에서 기계식 냉장고를 가진 가정은 1930년에 약 8%, 1950년에는 약 80%였다. 그 전에는 얼음 상자와 매일의 장보기가 전제였고, 우유와 고기는 며칠밖에 보관할 수 없었다. 주 1회의 대량 장보기는 '열을 퍼내는 상자'의 보급과 함께 찾아왔다.",
        "zh": "如果没有家用冰箱会怎样。1930年，美国拥有机械式冰箱的家庭约占8%，到1950年约为80%。在此之前，生活以冰盒和每天买菜为前提，牛奶和肉只能存放几天。每周一次的大采购，是随着那台“把热量抽出去的箱子”的普及一起到来的。",
        "zht": "如果沒有家用冰箱會怎樣。1930年，美國擁有機械式冰箱的家庭約佔8%，到1950年約為80%。在此之前，生活以冰盒和每天買菜為前提，牛奶和肉只能存放幾天。每週一次的大採購，是隨著那台「把熱量抽出去的箱子」的普及一起到來的。",
        "es": "Sin el frigorífico doméstico: en 1930, alrededor del 8% de los hogares de EE. UU. tenía un frigorífico mecánico, y hacia 1950, cerca del 80%. Antes de eso, la vida suponía neveras de hielo y compras diarias, y la leche y la carne duraban solo unos días. La gran compra semanal llegó junto con la caja que extrae el calor.",
        "fr": "Sans le réfrigérateur domestique : en 1930, environ 8 % des foyers américains avaient un réfrigérateur mécanique, et environ 80 % en 1950. Avant cela, la vie supposait des glacières et des courses quotidiennes, et le lait et la viande ne se gardaient que quelques jours. Les grosses courses hebdomadaires sont arrivées avec la boîte qui pompe la chaleur dehors.",
        "de": "Ohne den Haushaltskühlschrank: 1930 hatten etwa 8 % der US-Haushalte einen mechanischen Kühlschrank, 1950 etwa 80 %. Davor waren Eisschrank und täglicher Einkauf die Regel, und Milch und Fleisch hielten nur wenige Tage. Der wöchentliche Großeinkauf kam zusammen mit der Kiste, die Wärme hinauspumpt.",
        "pt": "Sem o frigorífico doméstico: em 1930, cerca de 8% dos lares dos EUA tinham um frigorífico mecânico, e cerca de 80% em 1950. Antes disso, a vida pressupunha caixas de gelo e compras diárias, e o leite e a carne duravam apenas alguns dias. A grande compra semanal chegou junto com a caixa que bombeia o calor para fora.",
        "it": "Senza il frigorifero domestico: nel 1930 circa l'8% delle famiglie statunitensi aveva un frigorifero meccanico, e circa l'80% nel 1950. Prima di allora, la vita presupponeva ghiacciaie e spesa quotidiana, e latte e carne duravano solo pochi giorni. La grande spesa settimanale è arrivata insieme alla scatola che pompa fuori il calore."
      }
    },
    "416": { "a": "エレベーターのかごは半分「浮いて」いる",
      "cf": {
        "ja": "もし安全エレベーターが無かったら。オーチスの安全装置（1852年）以前、建物は階段で登れる5〜6階が実質の上限で、上階ほど家賃が安かった。高層ビルという形そのものが、落ちない昇降機への信頼の上に立っている。",
        "en": "Without the safety elevator: before Otis's safety brake (1852), buildings effectively topped out at the five or six floors people could climb, and the higher floors rented for less. The tall building as a form stands on trust in a lift that cannot fall.",
        "ko": "안전 엘리베이터가 없었다면. 오티스의 안전장치(1852년) 이전에는 건물이 계단으로 오를 수 있는 5~6층이 실질적인 상한이었고, 위층일수록 임대료가 쌌다. 고층 빌딩이라는 형태 자체가 떨어지지 않는 승강기에 대한 신뢰 위에 서 있다.",
        "zh": "如果没有安全电梯会怎样。在奥的斯的安全装置（1852年）之前，建筑物实际上以人们能爬的五六层为上限，楼层越高租金越便宜。高层建筑这一形态本身，是建立在对不会坠落的升降机的信任之上的。",
        "zht": "如果沒有安全電梯會怎樣。在奧的斯的安全裝置（1852年）之前，建築物實際上以人們能爬的五六層為上限，樓層越高租金越便宜。高層建築這一形態本身，是建立在對不會墜落的升降機的信任之上的。",
        "es": "Sin el ascensor seguro: antes del freno de seguridad de Otis (1852), los edificios llegaban en la práctica a las cinco o seis plantas que la gente podía subir, y las plantas altas se alquilaban más baratas. El edificio alto como forma se apoya en la confianza en un ascensor que no puede caer.",
        "fr": "Sans l'ascenseur sûr : avant le frein de sécurité d'Otis (1852), les bâtiments plafonnaient en pratique aux cinq ou six étages que l'on pouvait monter, et les étages élevés se louaient moins cher. L'immeuble de grande hauteur, comme forme, repose sur la confiance dans un ascenseur qui ne peut pas tomber.",
        "de": "Ohne den Sicherheitsaufzug: Vor Otis' Sicherheitsbremse (1852) endeten Gebäude praktisch bei den fünf oder sechs Stockwerken, die man ersteigen konnte, und höhere Stockwerke waren billiger zu mieten. Das Hochhaus als Form steht auf dem Vertrauen in einen Aufzug, der nicht fallen kann.",
        "pt": "Sem o elevador seguro: antes do travão de segurança de Otis (1852), os edifícios ficavam na prática pelos cinco ou seis andares que as pessoas conseguiam subir, e os andares altos alugavam-se mais barato. O edifício alto, como forma, apoia-se na confiança num elevador que não pode cair.",
        "it": "Senza l'ascensore sicuro: prima del freno di sicurezza di Otis (1852), gli edifici si fermavano in pratica ai cinque o sei piani che si potevano salire a piedi, e i piani alti costavano meno. L'edificio alto, come forma, si regge sulla fiducia in un ascensore che non può cadere."
      },
      "sc": {
        "ja": "かごの重さに定格荷重の40〜50%を足した分が、常におもりと釣り合っている。だからモーターが実際に相手にするのは残りの差分だけ。満員のかごでも、モーターは『箱の全部』ではなく『釣り合いの崩れた分』だけを持ち上げている。",
        "en": "The counterweight always balances the car's weight plus 40–50% of its rated load. So the motor only ever handles what is left over. Even with a full car, it lifts not the whole box, but only the amount by which the balance is tipped.",
        "ko": "승강기의 무게에 정격 하중의 40~50%를 더한 만큼이 항상 추와 균형을 이루고 있다. 그래서 모터가 실제로 상대하는 것은 나머지 차이뿐이다. 만원인 승강기에서도 모터는 '상자 전체'가 아니라 '균형이 기운 만큼'만 들어 올리고 있다.",
        "zh": "轿厢的重量加上额定载荷的40%～50%，始终与配重保持平衡。所以电机真正要对付的只是剩下的差值。即使轿厢满员，电机抬起的也不是“整个箱子”，而只是“失去平衡的那一部分”。",
        "zht": "車廂的重量加上額定載荷的40%～50%，始終與配重保持平衡。所以電機真正要對付的只是剩下的差值。即使車廂滿員，電機抬起的也不是「整個箱子」，而只是「失去平衡的那一部分」。",
        "es": "El contrapeso equilibra siempre el peso de la cabina más el 40–50% de su carga nominal. Así que el motor solo se enfrenta a la diferencia restante. Incluso con la cabina llena, no levanta 'toda la caja', sino solo la parte en que se rompe el equilibrio.",
        "fr": "Le contrepoids équilibre en permanence le poids de la cabine plus 40 à 50 % de sa charge nominale. Le moteur ne s'occupe donc que de la différence restante. Même cabine pleine, il ne soulève pas « toute la boîte », mais seulement la part qui rompt l'équilibre.",
        "de": "Das Gegengewicht gleicht ständig das Gewicht der Kabine plus 40–50 % ihrer Nennlast aus. Der Motor hat es also nur mit der verbleibenden Differenz zu tun. Selbst bei voller Kabine hebt er nicht „die ganze Kiste“, sondern nur den Teil, um den das Gleichgewicht kippt.",
        "pt": "O contrapeso equilibra sempre o peso da cabina mais 40–50% da sua carga nominal. Por isso o motor só lida com a diferença restante. Mesmo com a cabina cheia, ele não levanta 'a caixa inteira', mas apenas a parte em que o equilíbrio se desfaz.",
        "it": "Il contrappeso bilancia sempre il peso della cabina più il 40–50% del suo carico nominale. Quindi il motore ha a che fare solo con la differenza restante. Anche a cabina piena, non solleva 'tutta la scatola', ma solo la parte in cui l'equilibrio si rompe."
      }
    },
    "1841": { "a": "カメラとフィルムの大衆化の歴史 — ロールフィルムからスマホ、そしてフィルム再評価へ",
      "cf": {
        "ja": "もしロールフィルムと現像所の仕組みが無かったら、写真は暗室を持つ専門家の技術のままだったかもしれない。2024年の撮影枚数は推定約1.94兆枚、その約94%がスマートフォン（Photutorial推定）。大衆化の出発点は、感光材料を『板』から『巻物』に変えたことだった。",
        "en": "Without roll film and the processing-lab system, photography might have stayed a specialist craft for people with darkrooms. An estimated 1.94 trillion photos were taken in 2024, about 94% of them on smartphones (Photutorial estimate). Mass photography began by turning the light-sensitive material from plates into rolls.",
        "ko": "롤 필름과 현상소의 구조가 없었다면, 사진은 암실을 가진 전문가의 기술로 남았을지도 모른다. 2024년의 촬영 매수는 추정 약 1.94조 장, 그중 약 94%가 스마트폰이다(Photutorial 추정). 대중화의 출발점은 감광 재료를 '판'에서 '두루마리'로 바꾼 것이었다.",
        "zh": "如果没有胶卷和冲印店的体系，摄影可能仍然只是拥有暗房的专家的技术。2024年的拍摄量估计约为1.94万亿张，其中约94%来自智能手机（Photutorial估计）。大众化的起点，是把感光材料从“板”变成了“卷”。",
        "zht": "如果沒有膠卷和沖印店的體系，攝影可能仍然只是擁有暗房的專家的技術。2024年的拍攝量估計約為1.94萬億張，其中約94%來自智能手機（Photutorial估計）。大眾化的起點，是把感光材料從「板」變成了「卷」。",
        "es": "Sin la película en rollo y el sistema de laboratorios, la fotografía podría haber seguido siendo un oficio de especialistas con cuarto oscuro. En 2024 se tomaron unos 1,94 billones de fotos, alrededor del 94% con teléfonos inteligentes (estimación de Photutorial). La masificación empezó al convertir el material fotosensible de placas en rollos.",
        "fr": "Sans la pellicule en rouleau et le système des laboratoires, la photographie serait peut-être restée un métier de spécialistes disposant d'une chambre noire. En 2024, environ 1 940 milliards de photos ont été prises, dont environ 94 % avec des smartphones (estimation Photutorial). La démocratisation a commencé quand le matériau photosensible est passé des plaques aux rouleaux.",
        "de": "Ohne Rollfilm und das Laborsystem wäre Fotografie vielleicht ein Handwerk für Spezialisten mit Dunkelkammer geblieben. 2024 wurden schätzungsweise etwa 1,94 Billionen Fotos gemacht, rund 94 % davon mit Smartphones (Photutorial-Schätzung). Die Verbreitung begann damit, dass das lichtempfindliche Material von Platten zu Rollen wurde.",
        "pt": "Sem o filme em rolo e o sistema de laboratórios, a fotografia poderia ter continuado um ofício de especialistas com câmara escura. Em 2024 foram tiradas cerca de 1,94 biliões de fotos, cerca de 94% com smartphones (estimativa da Photutorial). A massificação começou quando o material fotossensível passou de placas para rolos.",
        "it": "Senza la pellicola in rullo e il sistema dei laboratori, la fotografia sarebbe forse rimasta un mestiere per specialisti con camera oscura. Nel 2024 sono state scattate circa 1.940 miliardi di foto, circa il 94% con smartphone (stima Photutorial). La diffusione di massa è iniziata trasformando il materiale fotosensibile da lastre a rulli."
      },
      "sc": {
        "ja": "2024年の写真は推定約1.94兆枚、1日あたり約53億枚（Photutorial推定）。36枚撮りフィルムを大切に使っていた時代と比べると、世界全体で毎秒約6万回シャッターが切られている計算になる。",
        "en": "Photos in 2024: an estimated 1.94 trillion, about 5.3 billion a day (Photutorial estimate). Compared with the era of carefully using a 36-exposure film roll, the world now clicks a shutter about 60,000 times every second.",
        "ko": "2024년의 사진은 추정 약 1.94조 장, 하루 약 53억 장이다(Photutorial 추정). 36장짜리 필름을 아껴 쓰던 시대와 비교하면, 전 세계에서 매초 약 6만 번 셔터가 눌리고 있는 계산이 된다.",
        "zh": "2024年的照片估计约1.94万亿张，每天约53亿张（Photutorial估计）。与珍惜使用36张胶卷的时代相比，现在全世界每秒约按下6万次快门。",
        "zht": "2024年的照片估計約1.94萬億張，每天約53億張（Photutorial估計）。與珍惜使用36張膠卷的時代相比，現在全世界每秒約按下6萬次快門。",
        "es": "Fotos en 2024: unos 1,94 billones, unos 5.300 millones al día (estimación de Photutorial). Comparado con la época en que se cuidaba un rollo de 36 fotos, el mundo ahora pulsa el obturador unas 60.000 veces por segundo.",
        "fr": "Photos en 2024 : environ 1 940 milliards, soit environ 5,3 milliards par jour (estimation Photutorial). Comparé à l'époque où l'on économisait une pellicule de 36 poses, le monde déclenche maintenant environ 60 000 fois par seconde.",
        "de": "Fotos 2024: schätzungsweise etwa 1,94 Billionen, rund 5,3 Milliarden pro Tag (Photutorial-Schätzung). Verglichen mit der Zeit, in der ein 36er-Film sorgsam verwendet wurde, drückt die Welt jetzt etwa 60.000-mal pro Sekunde auf den Auslöser.",
        "pt": "Fotos em 2024: cerca de 1,94 biliões, cerca de 5,3 mil milhões por dia (estimativa da Photutorial). Comparado com a época em que se poupava um rolo de 36 fotografias, o mundo agora prime o obturador cerca de 60 mil vezes por segundo.",
        "it": "Foto nel 2024: circa 1.940 miliardi, circa 5,3 miliardi al giorno (stima Photutorial). Rispetto all'epoca in cui si usava con cura un rullino da 36 pose, il mondo ora scatta circa 60.000 volte al secondo."
      }
    },
    "4": { "a": "紙を42回折ると月に届く",
      "sc": {
        "ja": "0.1mmの紙を42回折ると厚さは約44万km。月までの約38.4万kmを超えて、さらに約5.5万km先まで届く。あと1回折れば、月まで行って半分戻ってくる距離になる。",
        "en": "Fold a 0.1 mm sheet 42 times and the thickness is about 440,000 km — past the Moon at about 384,400 km, with about 55,000 km to spare. One more fold would take you to the Moon and halfway back.",
        "ko": "0.1mm 종이를 42번 접으면 두께는 약 44만 km. 달까지의 약 38.4만 km를 넘어, 약 5.5만 km 더 나아간다. 한 번 더 접으면 달까지 가서 절반쯤 돌아오는 거리가 된다.",
        "zh": "把0.1毫米的纸折叠42次，厚度约为44万公里——超过了到月球的约38.4万公里，还多出约5.5万公里。再多折一次，就相当于去一趟月球再返回一半的距离。",
        "zht": "把0.1毫米的紙摺疊42次，厚度約為44萬公里——超過了到月球的約38.4萬公里，還多出約5.5萬公里。再多摺一次，就相當於去一趟月球再返回一半的距離。",
        "es": "Dobla una hoja de 0,1 mm 42 veces y el grosor es de unos 440.000 km: supera la distancia a la Luna, de unos 384.400 km, y sobran unos 55.000 km. Un pliegue más te llevaría a la Luna y a mitad de camino de vuelta.",
        "fr": "Pliez une feuille de 0,1 mm 42 fois et l'épaisseur atteint environ 440 000 km — au-delà de la Lune, à environ 384 400 km, avec environ 55 000 km de marge. Un pli de plus vous emmènerait jusqu'à la Lune et à mi-chemin du retour.",
        "de": "Faltet man ein 0,1 mm dickes Blatt 42-mal, ist der Stapel etwa 440.000 km dick — vorbei am Mond in etwa 384.400 km Entfernung, mit rund 55.000 km Reserve. Eine weitere Faltung brächte dich zum Mond und halb zurück.",
        "pt": "Dobre uma folha de 0,1 mm 42 vezes e a espessura é de cerca de 440.000 km — além da Lua, a cerca de 384.400 km, com cerca de 55.000 km de sobra. Mais uma dobra levaria você até à Lua e a meio caminho de volta.",
        "it": "Piega un foglio da 0,1 mm 42 volte e lo spessore è di circa 440.000 km — oltre la Luna, a circa 384.400 km, con circa 55.000 km di margine. Una piega in più ti porterebbe fino alla Luna e a metà del ritorno."
      }
    },
    "71": { "a": "【作り方/半導体】砂からチップへ — 純度99.9999999%の世界",
      "sc": {
        "ja": "純度99.9999999%（9N）で許される混じり物は10億分の1。時間に換算すると、約32年の中の1秒にあたる。それくらい混じり物の無い砂が、チップの出発点になる。",
        "en": "At 99.9999999% purity (9N), the allowed contamination is one part in a billion. Converted to time, that is like one second in about 32 years. Sand that clean is where a chip begins.",
        "ko": "순도 99.9999999%(9N)에서 허용되는 불순물은 10억분의 1. 시간으로 환산하면 약 32년 중의 1초에 해당한다. 그만큼 불순물이 없는 모래가 칩의 출발점이 된다.",
        "zh": "纯度99.9999999%（9N）所允许的杂质是十亿分之一。换算成时间，相当于约32年中的1秒。如此纯净的沙子，才是芯片的起点。",
        "zht": "純度99.9999999%（9N）所允許的雜質是十億分之一。換算成時間，相當於約32年中的1秒。如此純淨的沙子，才是晶片的起點。",
        "es": "Con una pureza del 99,9999999% (9N), la contaminación permitida es de una parte entre mil millones. Convertido a tiempo, es como un segundo en unos 32 años. Una arena así de limpia es el punto de partida de un chip.",
        "fr": "À 99,9999999 % de pureté (9N), la contamination admise est d'une part sur un milliard. Converti en temps, cela revient à une seconde sur environ 32 ans. Un sable aussi propre est le point de départ d'une puce.",
        "de": "Bei 99,9999999 % Reinheit (9N) beträgt die erlaubte Verunreinigung einen Teil pro Milliarde. In Zeit umgerechnet ist das wie eine Sekunde in etwa 32 Jahren. So sauberer Sand ist der Ausgangspunkt eines Chips.",
        "pt": "Com pureza de 99,9999999% (9N), a contaminação permitida é de uma parte em mil milhões. Convertido em tempo, é como um segundo em cerca de 32 anos. Uma areia assim tão limpa é o ponto de partida de um chip.",
        "it": "Con una purezza del 99,9999999% (9N), la contaminazione ammessa è di una parte su un miliardo. Convertito in tempo, è come un secondo in circa 32 anni. Una sabbia così pulita è il punto di partenza di un chip."
      }
    },
    "92": { "a": "【半導体】「3nm」は長さじゃない",
      "sc": {
        "ja": "『3nm』世代の最小配線ピッチは約23nm。髪の毛の太さは約70µm（70,000nm）だから、髪1本の幅にはその間隔が約3,000本分並ぶ。名前の数字より、髪との比較のほうが実物の小ささに近い。",
        "en": "The tightest wiring pitch in the '3 nm' generation is about 23 nm. A human hair is about 70 µm (70,000 nm) wide, so about 3,000 of those pitches fit across one hair. The comparison with a hair comes closer to the real smallness than the number in the name.",
        "ko": "'3nm' 세대의 최소 배선 간격은 약 23nm. 머리카락 굵기는 약 70µm(70,000nm)이라, 머리카락 한 올의 폭에는 그 간격이 약 3,000개 들어간다. 이름 속 숫자보다 머리카락과의 비교가 실제 작음에 더 가깝다.",
        "zh": "“3纳米”一代的最小布线间距约为23纳米。一根头发的粗细约70微米（70,000纳米），所以一根头发的宽度里能排下约3,000个这样的间距。与其看名字里的数字，不如和头发比较，更接近它真实的大小。",
        "zht": "「3奈米」一代的最小布線間距約為23奈米。一根頭髮的粗細約70微米（70,000奈米），所以一根頭髮的寬度裡能排下約3,000個這樣的間距。與其看名字裡的數字，不如和頭髮比較，更接近它真實的大小。",
        "es": "El paso de cableado más estrecho de la generación de '3 nm' es de unos 23 nm. Un cabello humano mide unos 70 µm (70.000 nm) de ancho, así que caben unos 3.000 de esos pasos en un cabello. La comparación con un cabello se acerca más al tamaño real que el número del nombre.",
        "fr": "Le pas de câblage le plus serré de la génération « 3 nm » est d'environ 23 nm. Un cheveu humain fait environ 70 µm (70 000 nm) de large, donc environ 3 000 de ces pas tiennent dans un cheveu. La comparaison avec un cheveu approche mieux la petitesse réelle que le chiffre du nom.",
        "de": "Der engste Verdrahtungsabstand der „3-nm“-Generation beträgt etwa 23 nm. Ein menschliches Haar ist etwa 70 µm (70.000 nm) breit, also passen rund 3.000 dieser Abstände über ein Haar. Der Vergleich mit einem Haar kommt der wirklichen Kleinheit näher als die Zahl im Namen.",
        "pt": "O passo de cablagem mais apertado da geração de '3 nm' é de cerca de 23 nm. Um cabelo humano tem cerca de 70 µm (70.000 nm) de largura, pelo que cabem cerca de 3.000 desses passos num cabelo. A comparação com um cabelo aproxima-se mais do tamanho real do que o número no nome.",
        "it": "Il passo di cablaggio più stretto della generazione '3 nm' è di circa 23 nm. Un capello umano è largo circa 70 µm (70.000 nm), quindi in un capello entrano circa 3.000 di quei passi. Il confronto con un capello si avvicina alle dimensioni reali più del numero nel nome."
      }
    },
    "215": { "a": "時計の心臓は1秒に32,768回震える水晶",
      "sc": {
        "ja": "水晶は1日で32,768×86,400＝約28億回震える。その途方もない回数を15回半分に割っていくと、ちょうど1秒に1回の刻みに着地する。時計の正確さは、この『数え切れない回数を割る』仕組みに乗っている。",
        "en": "The crystal vibrates about 2.8 billion times a day (32,768 × 86,400). Halve that enormous count 15 times and you land on exactly one tick per second. A watch's accuracy rides on dividing a count too large to follow.",
        "ko": "수정 진동자는 하루에 32,768×86,400 = 약 28억 번 진동한다. 그 엄청난 횟수를 15번 절반으로 나누어 가면 정확히 1초에 1번의 박자에 닿는다. 시계의 정확함은 이 '셀 수 없는 횟수를 나누는' 구조 위에 서 있다.",
        "zh": "石英每天振动32,768×86,400，约28亿次。把这个庞大的次数连续减半15次，正好落到每秒1次的节拍上。手表的精准，就建立在这种“把数不清的次数不断除开”的机制之上。",
        "zht": "石英每天振動32,768×86,400，約28億次。把這個龐大的次數連續減半15次，正好落到每秒1次的節拍上。手錶的精準，就建立在這種「把數不清的次數不斷除開」的機制之上。",
        "es": "El cristal vibra unas 2.800 millones de veces al día (32.768 × 86.400). Divide esa cifra enorme 15 veces por la mitad y llegas exactamente a un tic por segundo. La precisión de un reloj se apoya en dividir un número demasiado grande para seguirlo.",
        "fr": "Le cristal vibre environ 2,8 milliards de fois par jour (32 768 × 86 400). Divisez ce nombre énorme 15 fois par deux et vous tombez sur exactement un tic par seconde. La précision d'une montre repose sur la division d'un compte trop grand pour être suivi.",
        "de": "Der Quarz schwingt etwa 2,8 Milliarden Mal pro Tag (32.768 × 86.400). Halbiert man diese enorme Zahl 15-mal, landet man bei genau einem Tick pro Sekunde. Die Genauigkeit einer Uhr beruht darauf, eine unüberschaubar große Zahl zu teilen.",
        "pt": "O cristal vibra cerca de 2,8 mil milhões de vezes por dia (32.768 × 86.400). Divida esse número enorme por metade 15 vezes e chega exatamente a um tique por segundo. A precisão de um relógio assenta em dividir uma contagem demasiado grande para acompanhar.",
        "it": "Il cristallo vibra circa 2,8 miliardi di volte al giorno (32.768 × 86.400). Dimezza quel numero enorme 15 volte e arrivi esattamente a un ticchettio al secondo. La precisione di un orologio si basa sul dividere un conteggio troppo grande da seguire."
      }
    },
    "288": { "a": "電気は「電子の旅」じゃない — 遅い電子と速い信号",
      "sc": {
        "ja": "電子のドリフト速度は約0.15mm/秒。1m進むのに約1.9時間かかる。カタツムリより遅い粒子の列を、電場の波がほぼ一瞬で押し始める。それが『スイッチを入れたらすぐ点く』の正体だ。",
        "en": "Electrons drift at about 0.15 mm per second; travelling one metre takes them about 1.9 hours. The wave of the electric field starts this line of particles — slower than a snail — moving almost instantly. That is why the light comes on the moment you flip the switch.",
        "ko": "전자의 드리프트 속도는 약 0.15mm/초. 1m를 나아가는 데 약 1.9시간이 걸린다. 달팽이보다 느린 입자의 줄을 전기장의 파동이 거의 한순간에 밀기 시작한다. 그것이 '스위치를 켜면 바로 켜지는' 이유의 정체다.",
        "zh": "电子的漂移速度约0.15毫米/秒；前进1米需要约1.9小时。电场的波几乎在一瞬间就推动这列比蜗牛还慢的粒子开始移动。这就是“按下开关灯立刻亮”的真相。",
        "zht": "電子的漂移速度約0.15毫米/秒；前進1米需要約1.9小時。電場的波幾乎在一瞬間就推動這列比蝸牛還慢的粒子開始移動。這就是「按下開關燈立刻亮」的真相。",
        "es": "Los electrones se desplazan a unos 0,15 mm por segundo; recorrer un metro les lleva unas 1,9 horas. La onda del campo eléctrico pone en marcha casi al instante esta fila de partículas, más lenta que un caracol. Por eso la luz se enciende en el momento de pulsar el interruptor.",
        "fr": "Les électrons dérivent à environ 0,15 mm par seconde ; il leur faut environ 1,9 heure pour parcourir un mètre. L'onde du champ électrique met cette file de particules — plus lente qu'un escargot — en mouvement presque instantanément. Voilà pourquoi la lumière s'allume dès qu'on actionne l'interrupteur.",
        "de": "Elektronen driften mit etwa 0,15 mm pro Sekunde; für einen Meter brauchen sie rund 1,9 Stunden. Die Welle des elektrischen Feldes setzt diese Reihe von Teilchen — langsamer als eine Schnecke — fast augenblicklich in Bewegung. Darum geht das Licht an, sobald man den Schalter umlegt.",
        "pt": "Os eletrões deslocam-se a cerca de 0,15 mm por segundo; percorrer um metro leva-lhes cerca de 1,9 horas. A onda do campo elétrico põe esta fila de partículas — mais lenta do que um caracol — em movimento quase instantaneamente. É por isso que a luz acende no momento em que se liga o interruptor.",
        "it": "Gli elettroni si spostano a circa 0,15 mm al secondo; per percorrere un metro impiegano circa 1,9 ore. L'onda del campo elettrico mette in moto quasi istantaneamente questa fila di particelle, più lenta di una lumaca. Ecco perché la luce si accende appena premi l'interruttore."
      }
    },
    "298": { "a": "シャンパンのコルクはなぜあんなに固いのか — 瓶内5〜6気圧の圧力",
      "sc": {
        "ja": "瓶内の5〜6気圧は、水深50〜60mに潜ったとき体にかかる圧力とほぼ同じだ。コルクの下では、深い水の中の圧力が泡を押し込め続けている。",
        "en": "The 5–6 atmospheres inside the bottle are roughly the pressure on your body 50–60 metres underwater. Beneath the cork, deep-water pressure is what keeps the bubbles pressed in.",
        "ko": "병 속의 5~6기압은 수심 50~60m에 잠수했을 때 몸에 걸리는 압력과 거의 같다. 코르크 아래에서는 깊은 물속의 압력이 거품을 계속 눌러 넣고 있다.",
        "zh": "瓶内的5～6个大气压，与潜入水下50～60米时身体所承受的压力大致相同。在瓶塞下方，是深水般的压力在持续压住气泡。",
        "zht": "瓶內的5～6個大氣壓，與潛入水下50～60米時身體所承受的壓力大致相同。在瓶塞下方，是深水般的壓力在持續壓住氣泡。",
        "es": "Las 5–6 atmósferas dentro de la botella equivalen aproximadamente a la presión sobre tu cuerpo a 50–60 metros bajo el agua. Bajo el corcho, una presión de aguas profundas mantiene las burbujas comprimidas.",
        "fr": "Les 5 à 6 atmosphères dans la bouteille correspondent à peu près à la pression sur votre corps à 50–60 mètres sous l'eau. Sous le bouchon, c'est une pression d'eau profonde qui maintient les bulles comprimées.",
        "de": "Die 5–6 Atmosphären in der Flasche entsprechen ungefähr dem Druck auf deinen Körper in 50–60 Metern Wassertiefe. Unter dem Korken hält Tiefwasserdruck die Blasen hineingepresst.",
        "pt": "As 5–6 atmosferas dentro da garrafa equivalem aproximadamente à pressão sobre o seu corpo a 50–60 metros debaixo de água. Sob a rolha, é uma pressão de águas profundas que mantém as bolhas comprimidas.",
        "it": "Le 5–6 atmosfere dentro la bottiglia equivalgono all'incirca alla pressione sul tuo corpo a 50–60 metri sott'acqua. Sotto il tappo, è una pressione da acque profonde a tenere le bolle compresse."
      }
    },
    "449": { "a": "機械式時計の解剖 — テンプは1秒に8回刻む",
      "sc": {
        "ja": "テンプは1時間に28,800回、1日では691,200回刻む。1年では約2.5億回。電池もICもなしに、ゼンマイだけでその回数を数え続けている。",
        "en": "The balance ticks 28,800 times an hour and 691,200 times a day — about 250 million times a year, counted out by a spring alone, with no battery and no chip.",
        "ko": "밸런스는 1시간에 28,800번, 하루에 691,200번 똑딱인다. 1년이면 약 2.5억 번. 배터리도 IC도 없이, 태엽만으로 그 횟수를 계속 세고 있다.",
        "zh": "摆轮每小时摆动28,800次，每天691,200次。一年约2.5亿次。没有电池，也没有芯片，仅靠发条持续数着这个次数。",
        "zht": "擺輪每小時擺動28,800次，每天691,200次。一年約2.5億次。沒有電池，也沒有晶片，僅靠發條持續數著這個次數。",
        "es": "El volante marca 28.800 veces por hora y 691.200 veces al día: unos 250 millones de veces al año, contadas solo por un muelle, sin batería ni chip.",
        "fr": "Le balancier bat 28 800 fois par heure et 691 200 fois par jour — environ 250 millions de fois par an, comptées par un simple ressort, sans pile ni puce.",
        "de": "Die Unruh tickt 28.800-mal pro Stunde und 691.200-mal pro Tag — etwa 250 Millionen Mal pro Jahr, gezählt allein von einer Feder, ohne Batterie und ohne Chip.",
        "pt": "O balanço bate 28.800 vezes por hora e 691.200 vezes por dia — cerca de 250 milhões de vezes por ano, contadas apenas por uma mola, sem bateria nem chip.",
        "it": "Il bilanciere batte 28.800 volte all'ora e 691.200 volte al giorno — circa 250 milioni di volte all'anno, contate da una sola molla, senza batteria né chip."
      }
    },
    "664": { "a": "「インターネットの10%」は、たった6,000台だった",
      "sc": {
        "ja": "1988年のインターネット全体は約6万台だったから、10%でも6,000台で済んだ。今は数十億台の機器がつながっているので、同じ『10%』なら数億台規模になる。割合は同じでも、出来事の実物の大きさがまるで違う。",
        "en": "The whole internet of 1988 was about 60,000 machines, so even 10% was only 6,000. Today billions of devices are connected, so the same '10%' would be hundreds of millions of machines. The fraction is the same; the size of the event is completely different.",
        "ko": "1988년의 인터넷 전체는 약 6만 대였기 때문에 10%라도 6,000대에 불과했다. 지금은 수십억 대의 기기가 연결되어 있어, 같은 '10%'라면 수억 대 규모가 된다. 비율은 같아도 사건의 실제 크기가 전혀 다르다.",
        "zh": "1988年的整个互联网只有约6万台机器，所以10%也不过是6,000台。如今有数十亿台设备相连，同样的“10%”将是数亿台的规模。比例相同，但事件的实际体量完全不同。",
        "zht": "1988年的整個互聯網只有約6萬台機器，所以10%也不過是6,000台。如今有數十億台設備相連，同樣的「10%」將是數億台的規模。比例相同，但事件的實際體量完全不同。",
        "es": "Todo el internet de 1988 era de unas 60.000 máquinas, así que incluso el 10% eran solo 6.000. Hoy hay miles de millones de dispositivos conectados, así que el mismo '10%' serían cientos de millones de máquinas. La fracción es la misma; el tamaño del suceso es completamente distinto.",
        "fr": "Tout l'internet de 1988 comptait environ 60 000 machines, donc même 10 % ne représentaient que 6 000 machines. Aujourd'hui, des milliards d'appareils sont connectés, donc le même « 10 % » représenterait des centaines de millions de machines. La fraction est la même ; la taille de l'événement est totalement différente.",
        "de": "Das gesamte Internet von 1988 bestand aus etwa 60.000 Maschinen, also waren selbst 10 % nur 6.000. Heute sind Milliarden von Geräten verbunden, also wären dieselben „10 %“ Hunderte Millionen Maschinen. Der Anteil ist gleich; die Größe des Ereignisses ist völlig anders.",
        "pt": "Toda a internet de 1988 tinha cerca de 60.000 máquinas, por isso mesmo 10% eram apenas 6.000. Hoje há milhares de milhões de dispositivos ligados, pelo que os mesmos '10%' seriam centenas de milhões de máquinas. A fração é a mesma; a dimensão do acontecimento é completamente diferente.",
        "it": "Tutta la rete internet del 1988 contava circa 60.000 macchine, quindi anche il 10% era solo 6.000. Oggi sono connessi miliardi di dispositivi, quindi lo stesso '10%' significherebbe centinaia di milioni di macchine. La frazione è la stessa; la dimensione dell'evento è completamente diversa."
      }
    },
    "681": { "a": "トラクターはスマホのGPSより100倍正確に畑を走る",
      "sc": {
        "ja": "スマホの位置誤差3〜6mは、だいたい車1台分の長さ。トラクターのRTK誤差2.5cmは、500円玉1枚の幅（直径26.5mm）ほどだ。同じ『GPS』でも、片方は車の幅、もう片方は硬貨の幅の世界で仕事をしている。",
        "en": "A phone's position error of 3–6 m is about the length of a car. A tractor's RTK error of 2.5 cm is about the width of a 500-yen coin (26.5 mm across). Both are called 'GPS' — one works in car widths, the other in coin widths.",
        "ko": "스마트폰의 위치 오차 3~6m는 대략 자동차 한 대의 길이. 트랙터의 RTK 오차 2.5cm는 500엔 동전 한 개의 폭(지름 26.5mm) 정도다. 같은 'GPS'라도 한쪽은 자동차 폭, 다른 쪽은 동전 폭의 세계에서 일하고 있다.",
        "zh": "智能手机3～6米的定位误差，大约是一辆车的长度。拖拉机的RTK误差2.5厘米，约等于一枚500日元硬币的宽度（直径26.5毫米）。同样叫“GPS”，一个工作在汽车的尺度，另一个工作在硬币的尺度。",
        "zht": "智能手機3～6米的定位誤差，大約是一輛車的長度。拖拉機的RTK誤差2.5厘米，約等於一枚500日元硬幣的寬度（直徑26.5毫米）。同樣叫「GPS」，一個工作在汽車的尺度，另一個工作在硬幣的尺度。",
        "es": "El error de posición de un teléfono, de 3 a 6 m, es aproximadamente la longitud de un coche. El error RTK de un tractor, de 2,5 cm, es el ancho de una moneda de 500 yenes (26,5 mm de diámetro). Ambos se llaman 'GPS': uno trabaja a escala de coches y el otro a escala de monedas.",
        "fr": "L'erreur de position d'un téléphone, de 3 à 6 m, correspond à peu près à la longueur d'une voiture. L'erreur RTK d'un tracteur, de 2,5 cm, correspond à la largeur d'une pièce de 500 yens (26,5 mm de diamètre). Les deux s'appellent « GPS » — l'un travaille à l'échelle d'une voiture, l'autre à celle d'une pièce.",
        "de": "Der Positionsfehler eines Handys von 3–6 m entspricht etwa der Länge eines Autos. Der RTK-Fehler eines Traktors von 2,5 cm entspricht etwa der Breite einer 500-Yen-Münze (26,5 mm Durchmesser). Beides heißt „GPS“ — das eine arbeitet in Autobreiten, das andere in Münzbreiten.",
        "pt": "O erro de posição de um telemóvel, de 3 a 6 m, é aproximadamente o comprimento de um carro. O erro RTK de um trator, de 2,5 cm, é a largura de uma moeda de 500 ienes (26,5 mm de diâmetro). Ambos se chamam 'GPS' — um trabalha à escala de carros, o outro à escala de moedas.",
        "it": "L'errore di posizione di un telefono, da 3 a 6 m, è circa la lunghezza di un'auto. L'errore RTK di un trattore, di 2,5 cm, è la larghezza di una moneta da 500 yen (26,5 mm di diametro). Entrambi si chiamano 'GPS': uno lavora su scala di automobili, l'altro su scala di monete."
      }
    },
    "867": { "a": "電話帳1000ページは「10回半分にするだけ」で見つかる",
      "sc": {
        "ja": "半分にしていく探索は、80億人（世界の人口）の中から1人を探すときでも約33回で届く（2の33乗は約86億）。1,000ページを10回で見つける物差しは、そのまま惑星の規模まで伸びていく。",
        "en": "Halving search reaches one person among 8 billion — the population of the Earth — in about 33 steps (2^33 is about 8.6 billion). The ruler that finds a name in 1,000 pages in 10 steps stretches unchanged to planetary scale.",
        "ko": "반으로 나누어 가는 탐색은 80억 명(세계 인구) 중에서 한 사람을 찾을 때도 약 33번이면 닿는다(2의 33승은 약 86억). 1,000페이지를 10번에 찾는 이 자는 그대로 행성 규모까지 늘어난다.",
        "zh": "二分查找即使在80亿人（世界人口）中找一个人，也只需要约33步（2的33次方约为86亿）。能在1,000页中用10步找到名字的这把尺子，可以原封不动地延伸到行星规模。",
        "zht": "二分查找即使在80億人（世界人口）中找一個人，也只需要約33步（2的33次方約為86億）。能在1,000頁中用10步找到名字的這把尺子，可以原封不動地延伸到行星規模。",
        "es": "La búsqueda por mitades llega a una persona entre 8.000 millones — la población de la Tierra — en unos 33 pasos (2^33 es unos 8.600 millones). La regla que encuentra un nombre en 1.000 páginas en 10 pasos se extiende sin cambios a escala planetaria.",
        "fr": "La recherche par dichotomie atteint une personne parmi 8 milliards — la population de la Terre — en environ 33 étapes (2^33 vaut environ 8,6 milliards). La règle qui trouve un nom dans 1 000 pages en 10 étapes s'étend sans changement à l'échelle planétaire.",
        "de": "Die Halbierungssuche erreicht eine Person unter 8 Milliarden — der Bevölkerung der Erde — in etwa 33 Schritten (2^33 sind rund 8,6 Milliarden). Der Maßstab, der einen Namen in 1.000 Seiten in 10 Schritten findet, reicht unverändert bis zur planetaren Größe.",
        "pt": "A pesquisa por metades chega a uma pessoa entre 8 mil milhões — a população da Terra — em cerca de 33 passos (2^33 é cerca de 8,6 mil milhões). A régua que encontra um nome em 1.000 páginas em 10 passos estende-se sem alterações até à escala planetária.",
        "it": "La ricerca per dimezzamento raggiunge una persona tra 8 miliardi — la popolazione della Terra — in circa 33 passi (2^33 è circa 8,6 miliardi). Il metro che trova un nome in 1.000 pagine in 10 passi si estende invariato fino alla scala planetaria."
      }
    },
    "878": { "a": "紙幣1枚の「原価」は、平均すると約20円",
      "sc": {
        "ja": "紙幣の製造原価は、全券種平均で1枚約20円。1万円札の額面は、その平均原価の約500倍になる。差のほとんどは紙やインクの値段ではなく、『明日も使える』という全員の約束の値段だ。",
        "en": "A banknote costs on average about ¥20 to make, across all denominations. The face value of a ¥10,000 note is about 500 times that average cost. Almost none of the difference is the price of paper or ink — it is the price of everyone's promise that the note will still work tomorrow.",
        "ko": "지폐의 제조 원가는 전 권종 평균으로 한 장에 약 20엔. 1만 엔 지폐의 액면은 그 평균 원가의 약 500배가 된다. 차이의 대부분은 종이나 잉크의 가격이 아니라 '내일도 쓸 수 있다'는 모두의 약속의 가격이다.",
        "zh": "一张纸币的制造成本，所有面额平均约20日元。1万日元纸币的面额约为这一平均成本的500倍。差额的大部分不是纸张或油墨的价格，而是所有人“明天也能用”的承诺的价格。",
        "zht": "一張紙幣的製造成本，所有面額平均約20日元。1萬日元紙幣的面額約為這一平均成本的500倍。差額的大部分不是紙張或油墨的價格，而是所有人「明天也能用」的承諾的價格。",
        "es": "Fabricar un billete cuesta de media unos 20 yenes, entre todas las denominaciones. El valor facial de un billete de 10.000 yenes es unas 500 veces ese coste medio. Casi nada de la diferencia es el precio del papel o la tinta: es el precio de la promesa de todos de que el billete seguirá valiendo mañana.",
        "fr": "Fabriquer un billet coûte en moyenne environ 20 yens, toutes coupures confondues. La valeur faciale d'un billet de 10 000 yens est environ 500 fois ce coût moyen. Presque rien de la différence n'est le prix du papier ou de l'encre — c'est le prix de la promesse de tous que le billet fonctionnera encore demain.",
        "de": "Die Herstellung einer Banknote kostet über alle Stückelungen gemittelt etwa 20 Yen. Der Nennwert eines 10.000-Yen-Scheins ist etwa das 500-Fache dieser Durchschnittskosten. Fast nichts von der Differenz ist der Preis von Papier oder Tinte — es ist der Preis des Versprechens aller, dass der Schein morgen noch gilt.",
        "pt": "Fabricar uma nota custa em média cerca de 20 ienes, entre todas as denominações. O valor facial de uma nota de 10.000 ienes é cerca de 500 vezes esse custo médio. Quase nada da diferença é o preço do papel ou da tinta — é o preço da promessa de todos de que a nota continuará a valer amanhã.",
        "it": "Fabbricare una banconota costa in media circa 20 yen, tra tutti i tagli. Il valore facciale di una banconota da 10.000 yen è circa 500 volte quel costo medio. Quasi nulla della differenza è il prezzo della carta o dell'inchiostro: è il prezzo della promessa di tutti che la banconota varrà ancora domani."
      }
    },
    "1143": { "a": "スカイツリーの上と下では「時間の速さ」が違う——時計で測れた",
      "sc": {
        "ja": "高さ約450mの展望台の時計は、1日に約40億分の1秒（約4ナノ秒）速く進む。1年ためても約1.5マイクロ秒しか差がつかない。それでも光格子時計は、その差を実際に数えることができた。",
        "en": "The clock about 450 m up runs faster by about 4 nanoseconds a day — one four-billionth of a second. Saved up over a whole year, the difference is only about 1.5 microseconds. Optical lattice clocks were still precise enough to count it.",
        "ko": "높이 약 450m 전망대의 시계는 하루에 약 40억분의 1초(약 4나노초) 빠르게 간다. 1년을 모아도 약 1.5마이크로초밖에 차이가 나지 않는다. 그런데도 광격자 시계는 그 차이를 실제로 셀 수 있었다.",
        "zh": "位于约450米高处的时钟，每天快约40亿分之一秒（约4纳秒）。即使积累一整年，差距也只有约1.5微秒。然而光晶格钟依然精确到能够真正数出这个差值。",
        "zht": "位於約450米高處的時鐘，每天快約40億分之一秒（約4奈秒）。即使累積一整年，差距也只有約1.5微秒。然而光晶格鐘依然精確到能夠真正數出這個差值。",
        "es": "El reloj situado a unos 450 m de altura adelanta unos 4 nanosegundos al día, una parte entre cuatro mil millones de segundo. Acumulado durante un año entero, la diferencia es de solo unos 1,5 microsegundos. Aun así, los relojes de red óptica fueron lo bastante precisos para contarla.",
        "fr": "L'horloge située à environ 450 m de hauteur avance d'environ 4 nanosecondes par jour — un quatre-milliardième de seconde. Accumulée sur une année entière, la différence n'est que d'environ 1,5 microseconde. Les horloges à réseau optique ont pourtant été assez précises pour la compter.",
        "de": "Die Uhr in etwa 450 m Höhe geht pro Tag um etwa 4 Nanosekunden vor — ein Viermilliardstel einer Sekunde. Über ein ganzes Jahr angesammelt beträgt der Unterschied nur etwa 1,5 Mikrosekunden. Optische Gitteruhren waren trotzdem präzise genug, ihn tatsächlich zu zählen.",
        "pt": "O relógio a cerca de 450 m de altura adianta cerca de 4 nanossegundos por dia — cerca de uma parte em quatro mil milhões de segundo. Acumulada ao longo de um ano inteiro, a diferença é de apenas cerca de 1,5 microssegundos. Mesmo assim, os relógios de rede ótica foram precisos o suficiente para a contar.",
        "it": "L'orologio a circa 450 m di altezza va avanti di circa 4 nanosecondi al giorno — un quattromiliardesimo di secondo. Accumulata in un intero anno, la differenza è di soli 1,5 microsecondi circa. Gli orologi a reticolo ottico sono stati comunque abbastanza precisi da contarla."
      }
    },
    "1199": { "a": "アルミニウムは「電気の缶詰」",
      "sc": {
        "ja": "アルミ1kgを新しく作る電気分解には、世界平均で約14kWhの電気が要る（IAI統計）。スマホの充電1回（約15Wh）に換算すると約900回分以上。缶が『電気の缶詰』と呼ばれる理由は、ここにある。",
        "en": "Smelting 1 kg of new aluminium takes about 14 kWh of electricity on the world average (IAI statistics). In smartphone charges of about 15 Wh each, that is more than 900 charges. This is why a can is called canned electricity.",
        "ko": "알루미늄 1kg를 새로 만드는 전기분해에는 세계 평균으로 약 14kWh의 전기가 필요하다(IAI 통계). 스마트폰 충전 1회(약 15Wh)로 환산하면 약 900회분 이상. 캔이 '전기의 통조림'이라 불리는 이유는 여기에 있다.",
        "zh": "新制1公斤铝的电解过程，世界平均需要约14千瓦时电力（IAI统计）。按智能手机充电一次约15瓦时换算，相当于900多次。这就是铝罐被称为“电的罐头”的原因。",
        "zht": "新製1公斤鋁的電解過程，世界平均需要約14千瓦時電力（IAI統計）。按智能手機充電一次約15瓦時換算，相當於900多次。這就是鋁罐被稱為「電的罐頭」的原因。",
        "es": "Fundir 1 kg de aluminio nuevo requiere unos 14 kWh de electricidad de media mundial (estadísticas de la IAI). En cargas de teléfono de unos 15 Wh, son más de 900 cargas. Por eso una lata se llama electricidad enlatada.",
        "fr": "Produire 1 kg d'aluminium neuf demande environ 14 kWh d'électricité en moyenne mondiale (statistiques de l'IAI). En charges de téléphone d'environ 15 Wh, cela fait plus de 900 charges. Voilà pourquoi on appelle une canette de l'électricité en conserve.",
        "de": "Für die Elektrolyse von 1 kg neuem Aluminium werden im Weltdurchschnitt etwa 14 kWh Strom gebraucht (IAI-Statistik). In Handy-Ladungen von je etwa 15 Wh sind das mehr als 900 Ladungen. Darum heißt die Dose „Strom in Dosen“.",
        "pt": "Fundir 1 kg de alumínio novo requer cerca de 14 kWh de eletricidade, em média mundial (estatísticas da IAI). Em carregamentos de telemóvel de cerca de 15 Wh, são mais de 900 carregamentos. É por isso que uma lata é chamada de eletricidade enlatada.",
        "it": "Per produrre 1 kg di alluminio nuovo servono circa 14 kWh di elettricità in media mondiale (statistiche IAI). In ricariche di telefono da circa 15 Wh ciascuna, sono più di 900 ricariche. Ecco perché una lattina viene chiamata elettricità in scatola."
      }
    },
    "1438": { "a": "地震のマグニチュードが1上がると、エネルギーは32倍になる",
      "sc": {
        "ja": "マグニチュード9.5（1960年チリ地震）と5.5では4段階の差があり、エネルギーは約100万倍違う。ニュースで見る『5』と『9』は、桁が6つ違う別種の出来事だ。",
        "en": "Magnitude 9.5 (Chile, 1960) and magnitude 5.5 are four steps apart, and the energy differs by about a million times. The '5' and the '9' in the news are different kinds of event, six orders of magnitude apart.",
        "ko": "규모 9.5(1960년 칠레 지진)와 5.5는 네 단계 차이가 나고, 에너지는 약 100만 배 다르다. 뉴스에서 보는 '5'와 '9'는 자릿수가 여섯 개 다른, 종류가 다른 사건이다.",
        "zh": "9.5级（1960年智利大地震）与5.5级相差四个等级，能量相差约100万倍。新闻里看到的“5”和“9”，是相差六个数量级的不同种类的事件。",
        "zht": "9.5級（1960年智利大地震）與5.5級相差四個等級，能量相差約100萬倍。新聞裡看到的「5」和「9」，是相差六個數量級的不同種類的事件。",
        "es": "La magnitud 9,5 (Chile, 1960) y la magnitud 5,5 están a cuatro pasos de distancia, y la energía difiere en torno a un millón de veces. El '5' y el '9' de las noticias son tipos de sucesos distintos, separados por seis órdenes de magnitud.",
        "fr": "La magnitude 9,5 (Chili, 1960) et la magnitude 5,5 sont séparées par quatre degrés, et l'énergie diffère d'environ un million de fois. Le « 5 » et le « 9 » des actualités sont des types d'événements différents, à six ordres de grandeur l'un de l'autre.",
        "de": "Magnitude 9,5 (Chile, 1960) und Magnitude 5,5 liegen vier Stufen auseinander, und die Energie unterscheidet sich um etwa das Millionenfache. Die „5“ und die „9“ in den Nachrichten sind verschiedenartige Ereignisse, sechs Größenordnungen auseinander.",
        "pt": "A magnitude 9,5 (Chile, 1960) e a magnitude 5,5 distam quatro graus, e a energia difere cerca de um milhão de vezes. O '5' e o '9' das notícias são tipos de acontecimentos diferentes, separados por seis ordens de grandeza.",
        "it": "La magnitudo 9,5 (Cile, 1960) e la magnitudo 5,5 distano quattro gradi, e l'energia differisce di circa un milione di volte. Il '5' e il '9' dei notiziari sono tipi di eventi diversi, separati da sei ordini di grandezza."
      }
    },
    "1442": { "a": "津波は波ではない、数百キロの水の塊だった",
      "sc": {
        "ja": "津波の波長は数百kmに達することがある。東京から大阪までの直線距離（約400km）を、波1つ分がすっぽり覆う計算だ。しかも深い海では時速約700km、旅客機なみの速さで進む。",
        "en": "A tsunami's wavelength can reach several hundred kilometres: a single wave can cover the straight-line distance from Tokyo to Osaka (about 400 km). And in deep ocean it travels at about 700 km/h, the speed of a passenger jet.",
        "ko": "쓰나미의 파장은 수백 km에 달할 수 있다. 도쿄에서 오사카까지의 직선 거리(약 400km)를 파도 하나가 통째로 덮는 계산이다. 게다가 깊은 바다에서는 시속 약 700km, 여객기 수준의 속도로 나아간다.",
        "zh": "海啸的波长可达数百公里：一个波就能覆盖东京到大阪的直线距离（约400公里）。而且在深海中，它以约每小时700公里、与客机相当的速度前进。",
        "zht": "海嘯的波長可達數百公里：一個波就能覆蓋東京到大阪的直線距離（約400公里）。而且在深海中，它以約每小時700公里、與客機相當的速度前進。",
        "es": "La longitud de onda de un tsunami puede alcanzar varios cientos de kilómetros: una sola ola puede cubrir la distancia en línea recta de Tokio a Osaka (unos 400 km). Y en océano profundo viaja a unos 700 km/h, la velocidad de un avión de pasajeros.",
        "fr": "La longueur d'onde d'un tsunami peut atteindre plusieurs centaines de kilomètres : une seule vague peut couvrir la distance à vol d'oiseau de Tokyo à Osaka (environ 400 km). Et en océan profond, il avance à environ 700 km/h, la vitesse d'un avion de ligne.",
        "de": "Die Wellenlänge eines Tsunamis kann mehrere hundert Kilometer erreichen: Eine einzige Welle kann die Luftlinie von Tokio nach Osaka (etwa 400 km) bedecken. Und im tiefen Ozean bewegt er sich mit etwa 700 km/h, der Geschwindigkeit eines Passagierflugzeugs.",
        "pt": "O comprimento de onda de um tsunami pode atingir várias centenas de quilómetros: uma única onda pode cobrir a distância em linha reta de Tóquio a Osaka (cerca de 400 km). E em oceano profundo viaja a cerca de 700 km/h, a velocidade de um avião de passageiros.",
        "it": "La lunghezza d'onda di uno tsunami può raggiungere diverse centinaia di chilometri: una singola onda può coprire la distanza in linea d'aria da Tokyo a Osaka (circa 400 km). E in oceano profondo viaggia a circa 700 km/h, la velocità di un aereo di linea."
      }
    },
    "1465": { "a": "いちばん長いナノチューブは数十センチ。宇宙エレベーターに必要なのは36,000キロだった",
      "sc": {
        "ja": "静止軌道までの約36,000kmは、地球を1周する距離（約40,000km）の約9割にあたる。ケーブルは『空へ伸ばす線』というより、『地球をほぼ1周する長さを縦に立てたもの』になる。",
        "en": "The roughly 36,000 km up to geostationary orbit is about 90% of the distance around the Earth (about 40,000 km). The cable is less a line reaching into the sky than almost a full lap of the planet, stood upright.",
        "ko": "정지궤도까지의 약 36,000km는 지구를 한 바퀴 도는 거리(약 40,000km)의 약 9할에 해당한다. 케이블은 '하늘로 뻗는 선'이라기보다 '지구를 거의 한 바퀴 도는 길이를 세로로 세운 것'이 된다.",
        "zh": "到地球静止轨道的约36,000公里，约相当于绕地球一周距离（约40,000公里）的九成。这条缆索与其说是“伸向天空的线”，不如说是“把近乎绕地球一周的长度竖立起来”。",
        "zht": "到地球靜止軌道的約36,000公里，約相當於繞地球一週距離（約40,000公里）的九成。這條纜索與其說是「伸向天空的線」，不如說是「把近乎繞地球一週的長度豎立起來」。",
        "es": "Los aproximadamente 36.000 km hasta la órbita geoestacionaria son alrededor del 90% de la vuelta a la Tierra (unos 40.000 km). El cable es menos una línea hacia el cielo que casi una vuelta completa al planeta, puesta en vertical.",
        "fr": "Les quelque 36 000 km jusqu'à l'orbite géostationnaire représentent environ 90 % du tour de la Terre (environ 40 000 km). Le câble est moins une ligne vers le ciel que presque un tour complet de la planète, dressé à la verticale.",
        "de": "Die rund 36.000 km bis zur geostationären Umlaufbahn sind etwa 90 % des Erdumfangs (etwa 40.000 km). Das Kabel ist weniger eine Linie in den Himmel als fast eine volle Erdumrundung, aufrecht hingestellt.",
        "pt": "Os cerca de 36.000 km até à órbita geoestacionária são cerca de 90% da volta à Terra (cerca de 40.000 km). O cabo é menos uma linha para o céu do que quase uma volta completa ao planeta, posta na vertical.",
        "it": "I circa 36.000 km fino all'orbita geostazionaria sono circa il 90% del giro della Terra (circa 40.000 km). Il cavo è meno una linea verso il cielo che quasi un giro completo del pianeta, messo in verticale."
      }
    }
  }
};
