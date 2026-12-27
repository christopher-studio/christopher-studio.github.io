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
     pc = 「確率の雲」 probability-cloud viewpoint (added 2026-12-27,
          PIC learning S3) — how to picture an invisible concept: an
          orbital is a probability cloud, not a path. Labelled as a
          viewpoint like cf/fl. Phase colours follow the orbital
          phase-colour convention (layer-library art/orbital-phase-
          color-STANDARD.md): + blue #3FA7F5 / - orange #F58A3F.
*/
window.__BRAIN_LENSES__ = {
  "v": 1,
  "head": {
    "cf": {
      "ja": "もし無かったら",
      "en": "If it didn't exist",
      "ko": "만약 없었다면",
      "zh": "如果没有它",
      "zht": "如果沒有它",
      "es": "Si no existiera",
      "fr": "Si ça n'existait pas",
      "de": "Wenn es das nicht gäbe",
      "pt": "Se não existisse",
      "it": "Se non esistesse"
    },
    "sc": {
      "ja": "体感換算",
      "en": "In body scale",
      "ko": "체감으로 바꾸면",
      "zh": "换算成体感",
      "zht": "換算成體感",
      "es": "En escala humana",
      "fr": "À échelle humaine",
      "de": "Im Körpermaß",
      "pt": "Em escala humana",
      "it": "In scala umana"
    },
    "cfNote": {
      "ja": "視点・考察：事実ではなく、根拠にもとづく推論です",
      "en": "A viewpoint: reasoned inference from the facts, not a fact itself",
      "ko": "관점·고찰: 사실이 아니라 근거에 기반한 추론입니다",
      "zh": "观点·考察：不是事实，而是基于依据的推论",
      "zht": "觀點·考察：不是事實，而是基於依據的推論",
      "es": "Un punto de vista: una inferencia razonada, no un hecho",
      "fr": "Un point de vue : une inférence raisonnée, pas un fait",
      "de": "Eine Sichtweise: begründete Folgerung, keine Tatsache",
      "pt": "Um ponto de vista: inferência fundamentada, não um fato",
      "it": "Un punto di vista: un'inferenza ragionata, non un fatto"
    },
    "fl": {
      "ja": "表と裏",
      "en": "Two faces",
      "ko": "두 얼굴",
      "es": "Dos caras",
      "fr": "Deux faces",
      "zh": "两面",
      "zht": "兩面",
      "pt": "Duas faces",
      "de": "Zwei Seiten",
      "it": "Due facce"
    },
    "flNote": {
      "ja": "視点・考察：同じ性質の裏の顔を読む視点です",
      "en": "A viewpoint: reading the other face of the same property",
      "ko": "관점·고찰: 같은 성질의 다른 얼굴을 읽는 관점입니다",
      "zh": "观点·考察：读同一性质另一面的视角",
      "zht": "觀點·考察：讀同一性質另一面的視角",
      "es": "Un punto de vista: leer la otra cara de la misma propiedad",
      "fr": "Un point de vue : lire l’autre face de la même propriété",
      "de": "Eine Sichtweise: die andere Seite derselben Eigenschaft lesen",
      "pt": "Um ponto de vista: ler a outra face da mesma propriedade",
      "it": "Un punto di vista: leggere l’altra faccia della stessa proprietà"
    },
    "pc": {
      "de": "Als Wahrscheinlichkeitswolke sehen",
      "en": "Seeing it as a probability cloud",
      "es": "Verlo como una nube de probabilidad",
      "fr": "Le voir comme un nuage de probabilité",
      "it": "Vederla come una nube di probabilità",
      "ja": "確率の雲として見る",
      "ko": "확률의 구름으로 보기",
      "pt": "Vê-lo como uma nuvem de probabilidade",
      "zh": "看作概率云",
      "zht": "看作機率雲"
    },
    "pcNote": {
      "de": "Eine Sichtweise: wie man etwas Unsichtbares darstellt",
      "en": "A viewpoint: how to picture something that cannot be seen",
      "es": "Un punto de vista: cómo representar lo que no se puede ver",
      "fr": "Un point de vue : comment représenter ce qui ne se voit pas",
      "it": "Un punto di vista: come rappresentare ciò che non si può vedere",
      "ja": "視点・考察：見えないものをどう見せるかという、見せ方の視点です",
      "ko": "관점·고찰: 보이지 않는 것을 어떻게 그려낼 것인가 하는 시각입니다",
      "pt": "Um ponto de vista: como representar o que não se pode ver",
      "zh": "观点·考察：如何描绘看不见之物的视角",
      "zht": "觀點·考察：如何描繪看不見之物的視角"
    }
  },
  "entries": {
    "98": {
      "a": "【物理・技術】GPSはアインシュタインなしでは1日10kmずれる",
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
    "100": {
      "a": "【化学/日常】石鹸が油汚れを落とす仕組み — ミセルという球",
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
    "140": {
      "a": "【生物・免疫】ワクチンは「本番の予行演習」",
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
    "290": {
      "a": "送電線はなぜ何十万ボルトなのか — 電圧を2倍にすると損失は1/4に",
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
    "413": {
      "a": "洗濯機は脱水でなぜ暴れないのか — バランスリング",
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
    "415": {
      "a": "冷蔵庫は「冷たい空気」を作っていない",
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
    "416": {
      "a": "エレベーターのかごは半分「浮いて」いる",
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
    "1841": {
      "a": "カメラとフィルムの大衆化の歴史 — ロールフィルムからスマホ、そしてフィルム再評価へ",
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
    "4": {
      "a": "紙を42回折ると月に届く",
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
    "71": {
      "a": "【作り方/半導体】砂からチップへ — 純度99.9999999%の世界",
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
    "92": {
      "a": "【半導体】「3nm」は長さじゃない",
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
    "215": {
      "a": "時計の心臓は1秒に32,768回震える水晶",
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
    "288": {
      "a": "電気は「電子の旅」じゃない — 遅い電子と速い信号",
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
    "298": {
      "a": "シャンパンのコルクはなぜあんなに固いのか — 瓶内5〜6気圧の圧力",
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
    "449": {
      "a": "機械式時計の解剖 — テンプは1秒に8回刻む",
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
    "664": {
      "a": "「インターネットの10%」は、たった6,000台だった",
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
    "681": {
      "a": "トラクターはスマホのGPSより100倍正確に畑を走る",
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
    "867": {
      "a": "電話帳1000ページは「10回半分にするだけ」で見つかる",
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
    "878": {
      "a": "紙幣1枚の「原価」は、平均すると約20円",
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
    "1143": {
      "a": "スカイツリーの上と下では「時間の速さ」が違う——時計で測れた",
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
    "1199": {
      "a": "アルミニウムは「電気の缶詰」",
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
    "1438": {
      "a": "地震のマグニチュードが1上がると、エネルギーは32倍になる",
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
    "1442": {
      "a": "津波は波ではない、数百キロの水の塊だった",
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
    "1465": {
      "a": "いちばん長いナノチューブは数十センチ。宇宙エレベーターに必要なのは36,000キロだった",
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
    },
    "114": {
      "a": "【心理・接客】未完の注文は忘れられない — ツァイガルニク効果",
      "fl": {
        "de": "„Fertiges sofort vergessen“ wirkt wie Vergesslichkeit. Von der anderen Seite ist das Loslassen erledigter Aufgaben das normale Aufräumen des Gehirns, und was blieb, war nicht Gedächtniskraft, sondern die Wiederaufnahme-Tendenz – der Zug, zu unterbrochenen Aufgaben zurückzukehren. Vergessen ist auch das Schaffen freier Kapazität, um weiterzugehen.",
        "en": "'Forgetting finished things right away' looks like forgetfulness. On the other side, letting go of completed tasks is the brain's normal tidying, and what remained was not memory power but the resumption tendency — the pull to return to interrupted tasks. Forgetting is also the making of free capacity to move on.",
        "es": "«Olvidar enseguida lo terminado» parece mala memoria. Del otro lado, soltar las tareas completadas es el orden normal del cerebro, y lo que quedó no fue potencia de memoria sino la tendencia a la reanudación: el tirón de volver a las tareas interrumpidas. Olvidar también es crear capacidad libre para seguir adelante.",
        "fr": "« Oublier aussitôt ce qui est fini » semble de l'étourderie. De l'autre côté, lâcher les tâches accomplies est le rangement normal du cerveau, et ce qui est resté n'était pas la puissance de mémoire mais la tendance à la reprise — l'attraction de revenir aux tâches interrompues. Oublier, c'est aussi créer de la capacité libre pour avancer.",
        "it": "«Dimenticare subito ciò che è finito» sembra smemoratezza. Dall'altro lato, lasciare andare i compiti completati è il normale riordino del cervello, e ciò che è rimasto non era potenza di memoria ma la tendenza alla ripresa — l'attrazione a tornare ai compiti interrotti. Dimenticare è anche creare capacità libera per andare avanti.",
        "ja": "「終わったことをすぐ忘れる」は物忘れに見える。裏では、完了した課題を手放すのは脳の正常な片付けで、残ったのは記憶力ではなく「中断した課題に戻りたくなる」再開傾向の方だった。忘れることは、次へ進むための空き容量づくりでもある。",
        "ko": "'끝난 것을 바로 잊는다'는 건망으로 보인다. 뒤집으면 완료한 과제를 놓는 것은 뇌의 정상적인 정리이며, 남은 것은 기억력이 아니라 '중단한 과제로 돌아가고 싶어지는' 재개 경향 쪽이었다. 잊는 것은 다음으로 나아가기 위한 빈 용량 만들기이기도 하다.",
        "pt": "«Esquecer logo o que foi terminado» parece falta de memória. Do outro lado, soltar tarefas concluídas é a arrumação normal do cérebro, e o que restou não foi potência de memória, mas a tendência de retomada — a atração de voltar às tarefas interrompidas. Esquecer também é criar capacidade livre para seguir em frente.",
        "zh": "“做完的事马上就忘”看起来像健忘。反过来看，放下已完成的课题是大脑正常的整理，而留下来的不是记忆力，而是“想回到中断课题”的重启倾向。遗忘也是为向前迈进腾出空余容量。",
        "zht": "「做完的事馬上就忘」看起來像健忘。反過來看，放下已完成的課題是大腦正常的整理，而留下來的不是記憶力，而是「想回到中斷課題」的重啟傾向。遺忘也是為向前邁進騰出空餘容量。"
      }
    },
    "267": {
      "a": "怖いと手が震えるのは故障じゃない — 8〜12Hzの生理的振戦",
      "fl": {
        "de": "Zitternde Hände wirken wie Schwäche. Von der anderen Seite ist das Zittern der Beweis, dass Adrenalin die Reflexempfindlichkeit der Muskeln erhöht hat – eine Anzeige, dass der Körper in einen bewegungsbereiten Zustand eingetreten ist. Das Zittern selbst ist der physiologische Tremor, der in jedermanns Händen vorhanden ist; Angst verstärkt nur seine Größe. Kein Defekt, sondern der Klang des normal arbeitenden Wachsamkeitssystems.",
        "en": "Trembling hands look like weakness. On the other side, the tremor is proof that adrenaline has raised the muscles' reflex sensitivity — a display that the body has entered a ready-to-move state. The tremor itself is the physiological tremor present in everyone's hands; fear only amplifies its size. Not a defect, but the sound of the vigilance system working normally.",
        "es": "Las manos temblorosas parecen debilidad. Del otro lado, el temblor es prueba de que la adrenalina ha elevado la sensibilidad refleja de los músculos: una muestra de que el cuerpo ha entrado en estado de preparación para moverse. El temblor en sí es el temblor fisiológico presente en las manos de todos; el miedo solo amplifica su tamaño. No es un defecto, sino el sonido del sistema de vigilancia funcionando con normalidad.",
        "fr": "Les mains qui tremblent semblent une faiblesse. De l'autre côté, le tremblement est la preuve que l'adrénaline a élevé la sensibilité réflexe des muscles — un affichage que le corps est entré en état de préparation au mouvement. Le tremblement lui-même est le tremblement physiologique présent dans les mains de chacun ; la peur n'amplifie que sa taille. Pas un défaut, mais le son du système de vigilance fonctionnant normalement.",
        "it": "Le mani che tremano sembrano debolezza. Dall'altro lato, il tremore è la prova che l'adrenalina ha elevato la sensibilità riflessa dei muscoli — un indicatore che il corpo è entrato in uno stato di prontezza al movimento. Il tremore stesso è il tremore fisiologico presente nelle mani di tutti; la paura ne amplifica solo la dimensione. Non un difetto, ma il suono del sistema di vigilanza che funziona normalmente.",
        "ja": "震える手は「弱さ」に見える。裏では、その震えはアドレナリンが筋肉の反射感度を上げた証拠——体が「いつでも動ける」準備態勢に入った表示だ。震えそのものは誰の手にもある生理的振戦で、恐怖はその大きさを増幅しているだけ。欠陥ではなく、警戒システムが正常に働いている音だ。",
        "ko": "떨리는 손은 '약함'으로 보인다. 뒤집으면 그 떨림은 아드레날린이 근육의 반사 감도를 높였다는 증거, 즉 몸이 '언제든 움직일 수 있는' 준비 태세에 들어갔다는 표시다. 떨림 그 자체는 누구의 손에도 있는 생리적 진전이며, 공포는 그 크기를 증폭시킬 뿐이다. 결함이 아니라 경계 시스템이 정상적으로 작동하는 소리다.",
        "pt": "Mãos trêmulas parecem fraqueza. Do outro lado, o tremor é prova de que a adrenalina elevou a sensibilidade reflexa dos músculos — uma exibição de que o corpo entrou em estado de prontidão para se mover. O tremor em si é o tremor fisiológico presente nas mãos de todos; o medo apenas amplifica seu tamanho. Não é um defeito, mas o som do sistema de vigilância funcionando normalmente.",
        "zh": "发抖的手看起来像“软弱”。反过来看，颤抖是肾上腺素提高了肌肉反射敏感度的证据——是身体进入“随时能动”准备状态的显示。颤抖本身是每个人手上都有的生理性震颤，恐惧只是放大了它的幅度。不是缺陷，而是警戒系统正常工作的声音。",
        "zht": "發抖的手看起來像「軟弱」。反過來看，顫抖是腎上腺素提高了肌肉反射敏感度的證據——是身體進入「隨時能動」準備狀態的顯示。顫抖本身是每個人手上都有的生理性震顫，恐懼只是放大了它的幅度。不是缺陷，而是警戒系統正常工作的聲音。"
      }
    },
    "268": {
      "a": "締め切り×ストレスで正答率は83%→57%",
      "fl": {
        "de": "Stress wirkt wie der Bösewicht, der das Urteilsvermögen abstumpft. Von der anderen Seite senkte Stress allein die Qualität des Urteils kaum – was es brach, war die Kombination mit einer Zeitbegrenzung. Anders gesagt ist die Stressreaktion selbst auch eine Anpassung, um Aufmerksamkeit schnell und breit zu verteilen. Der Feind ist nicht der Stress, sondern die Gestaltung, wenn er sich mit einer Frist überschneidet.",
        "en": "Stress looks like the villain that dulls judgement. On the other side, stress alone barely lowered the quality of judgement — what broke it was the combination with a time limit. In other words, the stress response itself is also an adaptation for distributing attention quickly and widely. The enemy is not stress, but the design when it overlaps with a deadline.",
        "es": "El estrés parece el villano que embota el juicio. Del otro lado, el estrés por sí solo apenas bajó la calidad del juicio: lo que lo rompió fue la combinación con un límite de tiempo. En otras palabras, la propia respuesta al estrés también es una adaptación para distribuir la atención rápida y ampliamente. El enemigo no es el estrés, sino el diseño cuando se superpone con una fecha límite.",
        "fr": "Le stress semble être le méchant qui émousse le jugement. De l'autre côté, le stress seul a à peine abaissé la qualité du jugement — ce qui l'a brisée, c'est la combinaison avec une limite de temps. Autrement dit, la réponse au stress elle-même est aussi une adaptation pour distribuer l'attention vite et largement. L'ennemi n'est pas le stress, mais la conception quand il se superpose à une échéance.",
        "it": "Lo stress sembra il cattivo che ottunde il giudizio. Dall'altro lato, lo stress da solo ha appena abbassato la qualità del giudizio — ciò che l'ha rotto è stata la combinazione con un limite di tempo. In altre parole, la risposta allo stress stessa è anche un adattamento per distribuire l'attenzione rapidamente e ampiamente. Il nemico non è lo stress, ma il disegno quando si sovrappone a una scadenza.",
        "ja": "ストレスは「判断を鈍らせる悪者」に見える。裏では、ストレス単独では判断の質はほとんど落ちなかった——壊したのは時間制限との組み合わせだ。つまりストレス反応自体は、注意を速く広く配るための適応でもある。敵はストレスではなく、締め切りと重なった時の設計の方だ。",
        "ko": "스트레스는 '판단을 둔하게 하는 악역'으로 보인다. 뒤집으면 스트레스 단독으로는 판단의 질이 거의 떨어지지 않았다. 무너뜨린 것은 시간 제한과의 조합이다. 즉 스트레스 반응 그 자체는 주의를 빠르고 넓게 배분하기 위한 적응이기도 하다. 적은 스트레스가 아니라 마감과 겹쳤을 때의 설계 쪽이다.",
        "pt": "O estresse parece o vilão que embota o julgamento. Do outro lado, o estresse sozinho mal baixou a qualidade do julgamento — o que o quebrou foi a combinação com um limite de tempo. Em outras palavras, a própria resposta ao estresse também é uma adaptação para distribuir a atenção rápida e amplamente. O inimigo não é o estresse, mas o desenho quando ele se sobrepõe a um prazo.",
        "zh": "压力看起来像让判断变钝的“坏人”。反过来看，单是压力几乎没有降低判断质量——破坏它的是与时间限制的组合。也就是说，压力反应本身也是为了快速、广泛地分配注意力的适应。敌人不是压力，而是它与截止期限重叠时的设计。",
        "zht": "壓力看起來像讓判斷變鈍的「壞人」。反過來看，單是壓力幾乎沒有降低判斷質量——破壞它的是與時間限制的組合。也就是說，壓力反應本身也是為了快速、廣泛地分配注意力的適應。敵人不是壓力，而是它與截止期限重疊時的設計。"
      }
    },
    "355": {
      "a": "体のサーモスタットは設定温度を変えられる — 発熱の正体",
      "fl": {
        "de": "Fieber wirkt wie ein Defekt des Körpers. Von der anderen Seite ist Fieber ein absichtlicher Betrieb – der Sollwert wurde bewusst angehoben, und der Körper selbst schafft eine Umgebung, in der sich Erreger schlechter vermehren und die Immunabwehr besser arbeitet. Selbst das Zittern beim Schüttelfrost ist der reguläre Prozess, der den Körper zum neuen Sollwert trägt.",
        "en": "Fever looks like a breakdown of the body. On the other side, fever is deliberate operation — the set point raised on purpose, the body itself making an environment where pathogens multiply less easily and immunity works better. Even shivering with chills is the regular process carrying the body to the new set point.",
        "es": "La fiebre parece una avería del cuerpo. Del otro lado, la fiebre es una operación deliberada: el punto de ajuste elevado a propósito, el propio cuerpo creando un entorno donde los patógenos se multiplican peor y la inmunidad trabaja mejor. Incluso temblar con escalofríos es el proceso regular que lleva el cuerpo al nuevo punto de ajuste.",
        "fr": "La fièvre semble une panne du corps. De l'autre côté, la fièvre est un fonctionnement délibéré — le point de consigne relevé à dessein, le corps lui-même créant un milieu où les agents pathogènes se multiplient moins bien et où l'immunité travaille mieux. Même frissonner est le processus régulier qui porte le corps vers le nouveau point de consigne.",
        "it": "La febbre sembra un guasto del corpo. Dall'altro lato, la febbre è un funzionamento deliberato — il punto di impostazione alzato di proposito, il corpo stesso che crea un ambiente in cui i patogeni si moltiplicano peggio e l'immunità lavora meglio. Persino tremare per i brividi è il processo regolare che porta il corpo al nuovo punto di impostazione.",
        "ja": "発熱は「体の故障」に見える。裏では、発熱は設定温度をわざわざ上げ直す意図的な運転——病原体が増えにくく、免疫が働きやすい環境を体が自分で作っている。寒気で震えるのも、新しい設定値へ体を運ぶための正規の工程だ。",
        "ko": "발열은 '몸의 고장'으로 보인다. 뒤집으면 발열은 설정 온도를 일부러 다시 올리는 의도적인 운전으로, 병원체가 늘기 어렵고 면역이 일하기 좋은 환경을 몸이 스스로 만들고 있다. 오한으로 떠는 것도 새로운 설정값으로 몸을 운반하기 위한 정규 공정이다.",
        "pt": "A febre parece uma pane do corpo. Do outro lado, a febre é uma operação deliberada — o ponto de ajuste elevado de propósito, o próprio corpo criando um ambiente onde os patógenos se multiplicam pior e a imunidade trabalha melhor. Até tremer de calafrios é o processo regular que leva o corpo ao novo ponto de ajuste.",
        "zh": "发烧看起来像“身体的故障”。反过来看，发烧是刻意把设定温度调高的运行——身体自己营造病原体难以繁殖、免疫更易工作的环境。连寒战发抖，也是把身体运到新设定值的正规工序。",
        "zht": "發燒看起來像「身體的故障」。反過來看，發燒是刻意把設定溫度調高的運行——身體自己營造病原體難以繁殖、免疫更易工作的環境。連寒顫發抖，也是把身體運到新設定值的正規工序。"
      }
    },
    "474": {
      "a": "退屈は子どもの脳のごちそう",
      "fl": {
        "de": "Langeweile wirkt wie verschwendete Leerzeit. Von der anderen Seite entstehen gerade in leerer Zeit kreative Spielideen, und die Frustration der Langeweile zu ertragen ist selbst Teil der Entwicklung. Zeit, die nicht vorgegeben wird, wird zum Übungsfeld für die Kraft, etwas von innen zu schaffen.",
        "en": "Boredom looks like wasted blank time. On the other side, it is in empty time that creative play ideas are born, and enduring boredom's frustration is itself part of development. Time that is not given over becomes a training ground for the power to create something from within.",
        "es": "El aburrimiento parece tiempo en blanco desperdiciado. Del otro lado, es en el tiempo vacío donde nacen las ideas de juego creativo, y soportar la frustración del aburrimiento es en sí parte del desarrollo. El tiempo que no se entrega se convierte en un campo de entrenamiento para el poder de crear algo desde dentro.",
        "fr": "L'ennui semble un temps blanc gaspillé. De l'autre côté, c'est dans le temps vide que naissent les idées de jeu créatif, et supporter la frustration de l'ennui fait elle-même partie du développement. Le temps qui n'est pas donné devient un terrain d'entraînement pour le pouvoir de créer quelque chose de l'intérieur.",
        "it": "La noia sembra tempo vuoto sprecato. Dall'altro lato, è nel tempo vuoto che nascono le idee di gioco creativo, e sopportare la frustrazione della noia è di per sé parte dello sviluppo. Il tempo che non viene consegnato diventa un campo di allenamento per il potere di creare qualcosa da dentro.",
        "ja": "退屈は「無駄な空白」に見える。裏では、何もない時間にこそ創造的な遊びのアイデアが生まれ、退屈のフラストレーションに耐えること自体が発達の一部になる。与えられない時間が、内側から何かを作り出す力の練習場だ。",
        "ko": "지루함은 '낭비되는 공백'으로 보인다. 뒤집으면 아무것도 없는 시간에야말로 창조적인 놀이 아이디어가 태어나고, 지루함의 좌절을 견디는 것 그 자체가 발달의 일부가 된다. 주어지지 않는 시간이 안쪽에서 무언가를 만들어 내는 힘의 연습장이 된다.",
        "pt": "O tédio parece tempo em branco desperdiçado. Do outro lado, é no tempo vazio que nascem as ideias de brincadeira criativa, e suportar a frustração do tédio é em si parte do desenvolvimento. O tempo que não é entregue vira um campo de treino para o poder de criar algo de dentro.",
        "zh": "无聊看起来像“浪费的空白”。反过来看，正是在什么都没有的时间里，创造性的游戏点子才会诞生，而忍受无聊的挫折本身就是发育的一部分。不被给予的时间，是从内部创造出东西的力量的练习场。",
        "zht": "無聊看起來像「浪費的空白」。反過來看，正是在什麼都沒有的時間裡，創造性的遊戲點子才會誕生，而忍受無聊的挫折本身就是發育的一部分。不被給予的時間，是從內部創造出東西的力量的練習場。"
      }
    },
    "535": {
      "a": "ADHDの薬は「興奮剤」なのに人を落ち着かせる",
      "fl": {
        "de": "„Ein Stimulans, das beruhigt“ wirkt wie ein Widerspruch. Von der anderen Seite ist Dopamins Rolle nicht das Gaspedal, sondern die Bremse – die Seite, die irrelevante Reize unterdrückt und sich auf einen konzentriert. Wenn die fehlende Bremse zu wirken beginnt, wird das Gehirn nicht schneller; es wird stiller. Wie eine Eigenschaft aussieht, kehrt sich mit dem Ort um, an den sie gestellt wird.",
        "en": "'A stimulant that calms' looks like a contradiction. On the other side, dopamine's role is not the accelerator but the brake — the side that suppresses irrelevant stimuli and focuses on one. When the missing brake starts working, the brain does not speed up; it quiets down. How a property looks flips with where it is placed.",
        "es": "«Un estimulante que calma» parece una contradicción. Del otro lado, el papel de la dopamina no es el acelerador sino el freno: el lado que suprime los estímulos irrelevantes y se concentra en uno. Cuando el freno que faltaba empieza a funcionar, el cerebro no se acelera; se aquieta. Cómo se ve una propiedad se invierte según dónde se coloque.",
        "fr": "« Un stimulant qui calme » semble une contradiction. De l'autre côté, le rôle de la dopamine n'est pas l'accélérateur mais le frein — le côté qui supprime les stimuli non pertinents et se concentre sur un seul. Quand le frein manquant commence à fonctionner, le cerveau ne s'accélère pas ; il s'apaise. L'apparence d'une propriété s'inverse selon l'endroit où elle est placée.",
        "it": "«Uno stimolante che calma» sembra una contraddizione. Dall'altro lato, il ruolo della dopamina non è l'acceleratore ma il freno — il lato che sopprime gli stimoli irrilevanti e si concentra su uno. Quando il freno mancante inizia a funzionare, il cervello non accelera; si quieta. Come appare una proprietà si inverte a seconda di dove viene collocata.",
        "ja": "「興奮剤で落ち着く」は矛盾に見える。裏では、ドーパミンの役目はアクセルではなくブレーキ——関係ない刺激を抑えて1つに集中させる側だ。足りなかったブレーキが効くようになると、脳は速くなるのではなく静かになる。性質の見え方は、置かれた場所で反転する。",
        "ko": "'흥분제인데 진정된다'는 모순으로 보인다. 뒤집으면 도파민의 역할은 액셀이 아니라 브레이크, 즉 관계없는 자극을 억제하고 하나에 집중하게 하는 쪽이다. 부족했던 브레이크가 작동하게 되면 뇌는 빨라지는 것이 아니라 조용해진다. 성질의 보이는 모습은 놓이는 장소에 따라 뒤집힌다.",
        "pt": "«Um estimulante que acalma» parece uma contradição. Do outro lado, o papel da dopamina não é o acelerador, mas o freio — o lado que suprime estímulos irrelevantes e se concentra em um. Quando o freio que faltava começa a funcionar, o cérebro não acelera; ele se aquieta. Como uma propriedade aparece se inverte conforme onde ela é colocada.",
        "zh": "“兴奋剂让人平静”看起来像矛盾。反过来看，多巴胺的作用不是油门而是刹车——是抑制无关刺激、专注于一件事的一侧。当缺失的刹车开始起作用时，大脑不是变快，而是安静下来。性质的面貌会随所处的位置而反转。",
        "zht": "「興奮劑讓人平靜」看起來像矛盾。反過來看，多巴胺的作用不是油門而是剎車——是抑制無關刺激、專注於一件事的一側。當缺失的剎車開始起作用時，大腦不是變快，而是安靜下來。性質的面貌會隨所處的位置而反轉。"
      }
    },
    "581": {
      "a": "恐怖は、気合いでなく小さな実験で消える",
      "fl": {
        "de": "Angst wirkt wie Feigheit. Von der anderen Seite ist Angst ein ehrlicher Alarm zur Gefahrenvermeidung – nichts zum Auslöschen, sondern etwas zum Lesen. Jedes kleine Experiment, das die Ausrüstung prüft, schreibt den Alarm in „begründete Vorsicht“ um. Gerade weil es Angst gibt, wird die Technik der Überprüfung geboren.",
        "en": "Fear looks like cowardice. On the other side, fear is an honest alarm for avoiding danger — not something to erase but something to read. Each small experiment verifying the equipment rewrites the alarm into 'grounded caution'. It is because fear exists that the technique of verification is born.",
        "es": "El miedo parece cobardía. Del otro lado, el miedo es una alarma honesta para evitar el peligro: no algo a borrar, sino algo a leer. Cada pequeño experimento que verifica el equipo reescribe la alarma en «cautela fundamentada». Es porque existe el miedo que nace la técnica de la verificación.",
        "fr": "La peur semble de la lâcheté. De l'autre côté, la peur est une alarme honnête pour éviter le danger — pas quelque chose à effacer, mais quelque chose à lire. Chaque petite expérience vérifiant l'équipement réécrit l'alarme en « prudence fondée ». C'est parce que la peur existe que naît la technique de la vérification.",
        "it": "La paura sembra codardia. Dall'altro lato, la paura è un allarme onesto per evitare il pericolo — non qualcosa da cancellare, ma qualcosa da leggere. Ogni piccolo esperimento che verifica l'attrezzatura riscrive l'allarme in «cautela fondata». È perché la paura esiste che nasce la tecnica della verifica.",
        "ja": "恐怖は「臆病さ」に見える。裏では、恐怖は危険を避けるための正直な警報であり、消す相手ではなく読み解く相手だ。小さな実験で装備を検証するたびに、警報は「根拠のある注意」へと書き換わっていく。恐怖があるからこそ、検証という技術が生まれる。",
        "ko": "공포는 '겁많음'으로 보인다. 뒤집으면 공포는 위험을 피하기 위한 정직한 경보이며, 지울 상대가 아니라 읽어낼 상대다. 작은 실험으로 장비를 검증할 때마다 경보는 '근거 있는 주의'로 다시 쓰여 간다. 공포가 있기 때문에 검증이라는 기술이 태어난다.",
        "pt": "O medo parece covardia. Do outro lado, o medo é um alarme honesto para evitar o perigo — não algo a apagar, mas algo a ler. Cada pequeno experimento que verifica o equipamento reescreve o alarme em «cautela fundamentada». É porque o medo existe que nasce a técnica da verificação.",
        "zh": "恐惧看起来像“胆怯”。反过来看，恐惧是避开危险的诚实警报，不是用来消除的对象，而是用来解读的对象。每用小实验验证一次装备，警报就被改写为“有根据的注意”。正因为有恐惧，验证这项技术才会诞生。",
        "zht": "恐懼看起來像「膽怯」。反過來看，恐懼是避開危險的誠實警報，不是用來消除的對象，而是用來解讀的對象。每用小實驗驗證一次裝備，警報就被改寫為「有根據的注意」。正因為有恐懼，驗證這項技術才會誕生。"
      }
    },
    "594": {
      "a": "玉ねぎを切ると涙が出るのは「酸」ではない",
      "fl": {
        "de": "Tränen wirken wie eine lästige Reaktion. Von der anderen Seite sind diese Tränen ein Reflex, um den Reizstoff wegzuspülen – das Reinigungssystem des Auges selbst. Gegen die chemische Verteidigung der Zwiebel antwortet deine Verteidigung sofort. Fließende Tränen sind der Beweis, dass die Augen ordnungsgemäß geschützt werden.",
        "en": "Tears look like a nuisance reaction. On the other side, those tears are a reflex for washing away the irritant — the eye's own cleaning system. Against the onion's chemical defence, your defence answers instantly. Tears flowing is proof the eyes are being properly protected.",
        "es": "Las lágrimas parecen una reacción molesta. Del otro lado, esas lágrimas son un reflejo para arrastrar el irritante: el propio sistema de limpieza del ojo. Contra la defensa química de la cebolla, tu defensa responde al instante. Que fluyan lágrimas es prueba de que los ojos están siendo debidamente protegidos.",
        "fr": "Les larmes semblent une réaction gênante. De l'autre côté, ces larmes sont un réflexe pour emporter l'irritant — le système de nettoyage de l'œil lui-même. Contre la défense chimique de l'oignon, votre défense répond instantanément. Les larmes qui coulent sont la preuve que les yeux sont correctement protégés.",
        "it": "Le lacrime sembrano una reazione fastidiosa. Dall'altro lato, quelle lacrime sono un riflesso per trascinare via l'irritante — il sistema di pulizia dell'occhio stesso. Contro la difesa chimica della cipolla, la tua difesa risponde istantaneamente. Le lacrime che scorrono sono la prova che gli occhi vengono adeguatamente protetti.",
        "ja": "涙は「邪魔な反応」に見える。裏では、その涙は刺激物質を洗い流すための反射——目を守る洗浄システムそのものだ。玉ねぎの化学防御に、こちらの防御が即座に応えている。涙が出るのは、目がちゃんと守られている証拠だ。",
        "ko": "눈물은 '방해되는 반응'으로 보인다. 뒤집으면 그 눈물은 자극 물질을 씻어 내기 위한 반사로, 눈을 지키는 세정 시스템 그 자체다. 양파의 화학 방어에 이쪽의 방어가 즉각 응답하고 있다. 눈물이 나오는 것은 눈이 제대로 지켜지고 있다는 증거다.",
        "pt": "Lágrimas parecem uma reação incômoda. Do outro lado, essas lágrimas são um reflexo para arrastar o irritante — o próprio sistema de limpeza do olho. Contra a defesa química da cebola, a sua defesa responde instantaneamente. Lágrimas fluindo são prova de que os olhos estão sendo devidamente protegidos.",
        "zh": "眼泪看起来像“碍事的反应”。反过来看，这眼泪是冲洗刺激物的反射——眼睛自身的清洗系统。面对洋葱的化学防御，你的防御即刻作出回应。流泪正是眼睛被妥善保护的证据。",
        "zht": "眼淚看起來像「礙事的反應」。反過來看，這眼淚是沖洗刺激物的反射——眼睛自身的清洗系統。面對洋蔥的化學防禦，你的防禦即刻作出回應。流淚正是眼睛被妥善保護的證據。"
      }
    },
    "636": {
      "a": "集中できない人が、一点に異常に集中する理由",
      "fl": {
        "de": "„Kann mich nicht konzentrieren“ wirkt wie ein Defekt. Von der anderen Seite ist das Problem nicht die Menge der Aufmerksamkeit, sondern die Einstellung des Schalthebels – bei uninteressanten Zielen nicht zu bleiben und der Hyperfokus, der attraktive nicht loslassen kann, sind zwei Seiten desselben Mechanismus. Zerstreute Aufmerksamkeit besteht aus denselben Teilen wie versunkene Konzentration.",
        "en": "'Cannot concentrate' looks like a defect. On the other side, the problem is not the amount of attention but the adjustment of the switching lever — not staying with uninteresting targets, and hyperfocus that cannot let go of attractive ones, are two faces of the same mechanism. Scattered attention is made of the same parts as absorbed concentration.",
        "es": "«No puedo concentrarme» parece un defecto. Del otro lado, el problema no es la cantidad de atención sino el ajuste de la palanca de cambio: no quedarse con objetivos sin interés, y el hiperenfoque que no puede soltar los atractivos, son dos caras del mismo mecanismo. La atención dispersa está hecha de las mismas piezas que la concentración absorta.",
        "fr": "« Je n'arrive pas à me concentrer » semble un défaut. De l'autre côté, le problème n'est pas la quantité d'attention mais le réglage du levier de commutation — ne pas rester sur les cibles sans intérêt, et l'hyperfocalisation qui ne peut pas lâcher les cibles attrayantes, sont deux faces du même mécanisme. L'attention dispersée est faite des mêmes pièces que la concentration absorbée.",
        "it": "«Non riesco a concentrarmi» sembra un difetto. Dall'altro lato, il problema non è la quantità di attenzione ma la regolazione della leva di commutazione — non restare con obiettivi senza interesse, e l'iperfocus che non riesce a lasciare quelli attraenti, sono due facce dello stesso meccanismo. L'attenzione dispersa è fatta delle stesse parti della concentrazione assorta.",
        "ja": "「集中できない」は欠陥に見える。裏では、問題は注意の量ではなく切り替えレバーの調節——興味のない対象では留まらず、魅力的な対象では外せなくなるハイパーフォーカスも、同じ機構の裏表だ。散る注意は、ハマる集中と同じ部品でできている。",
        "ko": "'집중할 수 없다'는 결함으로 보인다. 뒤집으면 문제는 주의의 양이 아니라 전환 레버의 조절로, 흥미 없는 대상에서는 머물지 못하고 매력적인 대상에서는 떼지 못하는 하이퍼포커스도 같은 메커니즘의 양면이다. 흩어지는 주의는 몰입하는 집중과 같은 부품으로 만들어져 있다.",
        "pt": "«Não consigo me concentrar» parece um defeito. Do outro lado, o problema não é a quantidade de atenção, mas o ajuste da alavanca de troca — não ficar com alvos sem interesse, e o hiperfoco que não consegue soltar os atrativos, são duas faces do mesmo mecanismo. A atenção dispersa é feita das mesmas peças que a concentração absorta.",
        "zh": "“无法集中”看起来像缺陷。反过来看，问题不在于注意力的量，而在于切换杆的调节——对没兴趣的对象停不下来、对有魅力的对象又放不开的过度专注，是同一机制的两面。散漫的注意力和沉浸的专注由相同的部件构成。",
        "zht": "「無法集中」看起來像缺陷。反過來看，問題不在於注意力的量，而在於切換桿的調節——對沒興趣的對象停不下來、對有魅力的對象又放不開的過度專注，是同一機制的兩面。散漫的注意力和沉浸的專注由相同的部件構成。"
      }
    },
    "747": {
      "a": "カフェインは、眠気を「消す」のではなく「塞ぐ」",
      "fl": {
        "de": "Schläfrigkeit wirkt wie ein Feind, den es auszulöschen gilt. Von der anderen Seite ist Schläfrigkeit eine ehrliche Anzeige namens Adenosin – ein Instrument, das die Ansammlung der Wachstunden genau meldet. Koffein blockiert nur die Anzeige; die Ansammlung selbst schreitet dahinter weiter voran. Gerade weil es Schläfrigkeit gibt, kann die Rechnung des Körpers nicht gefälscht werden.",
        "en": "Sleepiness looks like an enemy to erase. On the other side, sleepiness is an honest gauge called adenosine — an instrument accurately reporting the accumulation of waking hours. Caffeine only blocks the display; the accumulation itself keeps advancing behind it. It is because sleepiness exists that the body's invoice cannot be fudged.",
        "es": "La somnolencia parece un enemigo a borrar. Del otro lado, la somnolencia es un medidor honesto llamado adenosina: un instrumento que informa con precisión de la acumulación de horas de vigilia. La cafeína solo bloquea la pantalla; la acumulación misma sigue avanzando detrás. Es porque existe la somnolencia que la factura del cuerpo no puede falsearse.",
        "fr": "La somnolence semble un ennemi à effacer. De l'autre côté, la somnolence est une jauge honnête appelée adénosine — un instrument qui rapporte avec précision l'accumulation des heures d'éveil. La caféine ne bloque que l'affichage ; l'accumulation elle-même continue d'avancer derrière. C'est parce que la somnolence existe que la facture du corps ne peut pas être falsifiée.",
        "it": "La sonnolenza sembra un nemico da cancellare. Dall'altro lato, la sonnolenza è un indicatore onesto chiamato adenosina — uno strumento che riporta con precisione l'accumulo delle ore di veglia. La caffeina blocca solo la visualizzazione; l'accumulo stesso continua ad avanzare dietro. È perché la sonnolenza esiste che la fattura del corpo non può essere falsificata.",
        "ja": "眠気は「消すべき敵」に見える。裏では、眠気はアデノシンという正直な残量表示——起きていた時間の蓄積を正確に知らせる計器だ。カフェインはその表示を塞ぐだけで、蓄積そのものは裏で進み続ける。眠気があるからこそ、体の請求書はごまかせない。",
        "ko": "졸음은 '지워야 할 적'으로 보인다. 뒤집으면 졸음은 아데노신이라는 정직한 잔량 표시로, 깨어 있던 시간의 축적을 정확히 알리는 계기다. 카페인은 그 표시를 막을 뿐, 축적 그 자체는 뒤에서 계속 진행된다. 졸음이 있기 때문에 몸의 청구서는 속일 수 없다.",
        "pt": "A sonolência parece um inimigo a apagar. Do outro lado, a sonolência é um medidor honesto chamado adenosina — um instrumento que relata com precisão o acúmulo de horas de vigília. A cafeína apenas bloqueia a exibição; o acúmulo em si continua avançando atrás dela. É porque a sonolência existe que a fatura do corpo não pode ser falsificada.",
        "zh": "困意看起来像“要消灭的敌人”。反过来看，困意是一种叫腺苷的诚实余量显示——准确报告清醒时间积累的仪表。咖啡因只是堵住显示，积累本身在背后继续进行。正因为有困意，身体的账单才无法造假。",
        "zht": "困意看起來像「要消滅的敵人」。反過來看，困意是一種叫腺苷的誠實餘量顯示——準確報告清醒時間積累的儀表。咖啡因只是堵住顯示，積累本身在背後繼續進行。正因為有困意，身體的帳單才無法造假。"
      }
    },
    "832": {
      "a": "タトゥーが一生消えないのは、免疫細胞の「バトンリレー」",
      "fl": {
        "de": "„Es verblasst nie“ wirkt wie ein Makel. Von der anderen Seite bleibt eine Tätowierung, weil Immunzellen das Pigment weitervererben – der Beweis, dass das Überwachungssystem, das Fremdstoffe eindämmt, über Zellgenerationen hinweg weiterarbeitet. Es bleibt nicht, weil es nicht entfernt werden kann, sondern weil die verteidigende Seite es weiterreicht.",
        "en": "'It never fades' looks like a flaw. On the other side, a tattoo remains because immune cells keep inheriting the pigment — proof that the surveillance system containing foreign matter keeps working across generations of cells. It does not last because it cannot be removed, but because the defending side keeps passing it on.",
        "es": "«Nunca se borra» parece un defecto. Del otro lado, un tatuaje permanece porque las células inmunitarias siguen heredando el pigmento: prueba de que el sistema de vigilancia que contiene la materia extraña sigue trabajando a través de generaciones de células. No dura porque no pueda eliminarse, sino porque el lado defensor lo sigue transmitiendo.",
        "fr": "« Ça ne s'efface jamais » semble un défaut. De l'autre côté, un tatouage demeure parce que les cellules immunitaires continuent d'hériter du pigment — la preuve que le système de surveillance contenant les corps étrangers continue de travailler à travers les générations de cellules. Il ne dure pas parce qu'on ne peut pas l'enlever, mais parce que le côté défenseur continue de le transmettre.",
        "it": "«Non svanisce mai» sembra un difetto. Dall'altro lato, un tatuaggio rimane perché le cellule immunitarie continuano a ereditare il pigmento — la prova che il sistema di sorveglianza che contiene la materia estranea continua a lavorare attraverso generazioni di cellule. Non dura perché non possa essere rimosso, ma perché il lato difensore continua a trasmetterlo.",
        "ja": "「消えない」は欠点に見える。裏では、タトゥーが残るのは免疫細胞が色素を受け継ぎ続けるから——異物を封じ込める監視の仕組みが、世代交代しながら働き続けている証拠だ。消えないのは取れないからではなく、守る側が受け継いでいるからだ。",
        "ko": "'지워지지 않는다'는 단점으로 보인다. 뒤집으면 타투가 남는 것은 면역세포가 색소를 계속 이어받기 때문으로, 이물질을 봉쇄하는 감시 메커니즘이 세대교대를 하면서 계속 작동하고 있다는 증거다. 지워지지 않는 것은 제거할 수 없어서가 아니라, 지키는 쪽이 이어받고 있기 때문이다.",
        "pt": "«Nunca apaga» parece uma falha. Do outro lado, uma tatuagem permanece porque as células imunológicas continuam herdando o pigmento — prova de que o sistema de vigilância que contém a matéria estranha continua trabalhando através de gerações de células. Não dura porque não possa ser removida, mas porque o lado defensor continua a transmiti-la.",
        "zh": "“永不褪色”看起来像缺点。反过来看，纹身留存是因为免疫细胞不断继承色素——是封锁异物的监视机制在细胞世代交替中持续工作的证据。它不消失不是因为去不掉，而是因为守护的一方在不断传承。",
        "zht": "「永不褪色」看起來像缺點。反過來看，紋身留存是因為免疫細胞不斷繼承色素——是封鎖異物的監視機制在細胞世代交替中持續工作的證據。它不消失不是因為去不掉，而是因為守護的一方在不斷傳承。"
      }
    },
    "834": {
      "a": "汗そのものは、無臭",
      "fl": {
        "de": "Schweiß wirkt „riechend und unrein“. Von der anderen Seite ist Schweiß selbst geruchlos – die reguläre Ausgabe des Kühlsystems, das die Körpertemperatur senkt. Die Quelle des Geruchs ist nicht der Schweiß, sondern die Hautbakterien, die ihn umwandeln. Schwitzen zu können ist der Beweis, dass die Fähigkeit, sich vor Hitze zu schützen, arbeitet.",
        "en": "Sweat looks 'smelly and unclean'. On the other side, sweat itself is odourless — the regular output of the cooling system that lowers body temperature. The source of the smell is not sweat but the skin bacteria that convert it. Being able to sweat is proof that the ability to protect yourself from heat is working.",
        "es": "El sudor parece «oloroso y sucio». Del otro lado, el sudor en sí es inodoro: la salida regular del sistema de enfriamiento que baja la temperatura corporal. La fuente del olor no es el sudor, sino las bacterias de la piel que lo convierten. Poder sudar es prueba de que la capacidad de protegerse del calor está funcionando.",
        "fr": "La sueur semble « odorante et sale ». De l'autre côté, la sueur elle-même est inodore — la sortie régulière du système de refroidissement qui abaisse la température corporelle. La source de l'odeur n'est pas la sueur, mais les bactéries de la peau qui la convertissent. Pouvoir transpirer est la preuve que la capacité de se protéger de la chaleur fonctionne.",
        "it": "Il sudore sembra «odoroso e sporco». Dall'altro lato, il sudore in sé è inodore — l'uscita regolare del sistema di raffreddamento che abbassa la temperatura corporea. La fonte dell'odore non è il sudore, ma i batteri della pelle che lo convertono. Riuscire a sudare è la prova che la capacità di proteggersi dal caldo sta funzionando.",
        "ja": "汗は「臭い・不潔」に見える。裏では、汗そのものは無臭で、体温を下げる冷却システムの正規の出力だ。臭いの元は汗ではなく、それを変換する皮膚の細菌の側にある。汗をかけることは、熱から身を守る能力が働いている証拠だ。",
        "ko": "땀은 '냄새나고 불결'하게 보인다. 뒤집으면 땀 그 자체는 무취이며, 체온을 낮추는 냉각 시스템의 정규 출력이다. 냄새의 원인은 땀이 아니라 그것을 변환하는 피부 세균 쪽에 있다. 땀을 흘릴 수 있다는 것은 열로부터 몸을 지키는 능력이 작동하고 있다는 증거다.",
        "pt": "O suor parece «cheiroso e sujo». Do outro lado, o suor em si é inodoro — a saída regular do sistema de resfriamento que baixa a temperatura corporal. A fonte do cheiro não é o suor, mas as bactérias da pele que o convertem. Conseguir suar é prova de que a capacidade de se proteger do calor está funcionando.",
        "zh": "汗看起来“有味、不洁”。反过来看，汗本身无味，是降低体温的冷却系统的正规输出。气味的来源不是汗，而是转化它的皮肤细菌。能出汗是保护自己免受炎热的能力在工作的证据。",
        "zht": "汗看起來「有味、不潔」。反過來看，汗本身無味，是降低體溫的冷卻系統的正規輸出。氣味的來源不是汗，而是轉化它的皮膚細菌。能出汗是保護自己免受炎熱的能力在工作的證據。"
      }
    },
    "919": {
      "a": "辛さは味じゃない、痛みが積み重なっているだけ",
      "fl": {
        "de": "Der Schmerz der Schärfe wirkt wie eine Strafe. Von der anderen Seite ist dieser Schmerzsinn ursprünglich ein Alarmsystem, das den Körper vor heißen und schädlichen Reizen schützt – weil Schmerzrezeptoren, nicht Geschmacksknospen, ihn empfangen, sammelt er sich an und signalisiert „Jetzt aufhören“. Das System selbst, es als Schmerz zu fühlen, ist das Design der Abwehr.",
        "en": "The pain of spiciness looks like punishment. On the other side, that pain sense is originally an alarm system protecting the body from hot and harmful stimuli — because pain receptors, not taste buds, receive it, it accumulates and signals 'stop now'. The very system of feeling it as pain is the design of defence.",
        "es": "El dolor del picante parece un castigo. Del otro lado, ese sentido del dolor es originalmente un sistema de alarma que protege el cuerpo de estímulos calientes y dañinos: como lo reciben los receptores del dolor, no las papilas gustativas, se acumula y señala «para ahora». El propio sistema de sentirlo como dolor es el diseño de la defensa.",
        "fr": "La douleur du piquant semble une punition. De l'autre côté, ce sens de la douleur est à l'origine un système d'alarme protégeant le corps des stimuli chauds et nocifs — parce que ce sont les récepteurs de la douleur, et non les papilles gustatives, qui le reçoivent, il s'accumule et signale « arrête maintenant ». Le système même de le ressentir comme douleur est la conception de la défense.",
        "it": "Il dolore del piccante sembra una punizione. Dall'altro lato, quel senso del dolore è originariamente un sistema di allarme che protegge il corpo da stimoli caldi e dannosi — poiché a riceverlo sono i recettori del dolore, non le papille gustative, si accumula e segnala «fermati ora». Il sistema stesso di sentirlo come dolore è il progetto della difesa.",
        "ja": "辛さの痛みは「罰」に見える。裏では、その痛覚は本来、熱いものや有害な刺激から身を守るための警報系——味蕾ではなく痛覚が受け取るからこそ、蓄積して「もう止めよ」と知らせる。痛みとして感じる仕組み自体が、防御の設計だ。",
        "ko": "매움의 통증은 '벌'로 보인다. 뒤집으면 그 통각은 본래 뜨거운 것과 해로운 자극으로부터 몸을 지키기 위한 경보계로, 미뢰가 아니라 통각이 받아들이기 때문에 축적되어 '이제 그만'이라고 알린다. 통증으로 느끼는 메커니즘 그 자체가 방어의 설계다.",
        "pt": "A dor do picante parece punição. Do outro lado, esse sentido de dor é originalmente um sistema de alarme que protege o corpo de estímulos quentes e nocivos — como quem o recebe são os receptores de dor, e não as papilas gustativas, ele se acumula e sinaliza «pare agora». O próprio sistema de senti-lo como dor é o projeto da defesa.",
        "zh": "辣的痛感看起来像“惩罚”。反过来看，这种痛觉本来是保护身体免受热和有害刺激的警报系统——正因为由痛觉而非味蕾接收，它才会积累并发出“停下来”的信号。以疼痛来感受的机制本身就是防御的设计。",
        "zht": "辣的痛感看起來像「懲罰」。反過來看，這種痛覺本來是保護身體免受熱和有害刺激的警報系統——正因為由痛覺而非味蕾接收，它才會積累並發出「停下來」的信號。以疼痛來感受的機制本身就是防禦的設計。"
      }
    },
    "1120": {
      "a": "怒りは「消す」ものではなく「コンロで使う」ものだった",
      "fl": {
        "de": "Wut wirkt wie eine Flamme, die es zu löschen gilt. Von der anderen Seite kann dasselbe Feuer, auf einen Herd gestellt, kochen – die Energie der Wut kann auch zum Brennstoff werden, um Grenzen zu wahren, gegen Unrecht zu protestieren und zu handeln. Das Problem ist nicht das Feuer selbst, sondern seine Platzierung und sein Behälter.",
        "en": "Anger looks like a flame to extinguish. On the other side, the same fire, placed on a stove, can cook — anger's energy can also become fuel to guard boundaries, protest injustice and take action. The problem is not the fire itself, but its placement and container.",
        "es": "La ira parece una llama a extinguir. Del otro lado, el mismo fuego, puesto en una cocina, puede cocinar: la energía de la ira también puede convertirse en combustible para guardar límites, protestar contra la injusticia y actuar. El problema no es el fuego en sí, sino su colocación y su recipiente.",
        "fr": "La colère semble une flamme à éteindre. De l'autre côté, le même feu, placé sur un réchaud, peut cuisiner — l'énergie de la colère peut aussi devenir un combustible pour garder les limites, protester contre l'injustice et agir. Le problème n'est pas le feu lui-même, mais son emplacement et son récipient.",
        "it": "La rabbia sembra una fiamma da spegnere. Dall'altro lato, lo stesso fuoco, messo su un fornello, può cucinare — l'energia della rabbia può anche diventare combustibile per custodire i confini, protestare contro l'ingiustizia e agire. Il problema non è il fuoco in sé, ma la sua collocazione e il suo contenitore.",
        "ja": "怒りは「消すべき炎」に見える。裏では、同じ火でもコンロに置けば料理ができる——怒りのエネルギーは、境界を守り、不正に抗議し、行動を起こす燃料にもなる。問題は火そのものではなく、置き場所と容器の方だ。",
        "ko": "분노는 '꺼야 할 불꽃'으로 보인다. 뒤집으면 같은 불도 가스레인지에 올리면 요리를 할 수 있듯, 분노의 에너지는 경계를 지키고 부정에 항의하며 행동을 일으키는 연료도 된다. 문제는 불 그 자체가 아니라 놓는 장소와 용기 쪽이다.",
        "pt": "A raiva parece uma chama a extinguir. Do outro lado, o mesmo fogo, posto num fogão, pode cozinhar — a energia da raiva também pode virar combustível para guardar limites, protestar contra injustiças e agir. O problema não é o fogo em si, mas sua colocação e seu recipiente.",
        "zh": "愤怒看起来像“要扑灭的火焰”。反过来看，同样的火放在炉子上就能做饭——愤怒的能量也可以成为守护边界、抗议不公、采取行动的燃料。问题不在火本身，而在放置的位置和容器。",
        "zht": "憤怒看起來像「要撲滅的火焰」。反過來看，同樣的火放在爐子上就能做飯——憤怒的能量也可以成為守護邊界、抗議不公、採取行動的燃料。問題不在火本身，而在放置的位置和容器。"
      }
    },
    "1556": {
      "a": "損失回避 — 失う痛みは得る喜びの約2倍",
      "fl": {
        "de": "Den Schmerz des Verlierens schwer zu fühlen wirkt wie eine irrationale Marotte. Von der anderen Seite ist dieses Gewicht eine Zuteilung von Wachsamkeit zum Schutz des Besitzes – weil Abwärtsveränderungen schwer gewogen werden, haben Menschen ihre Ersparnisse geschützt und gefährliche Wetten gemieden. Die Konstante „etwa doppelt“ schrumpfte bei der Neuschätzung, aber die schützende Richtung selbst ist eine Anpassung.",
        "en": "Feeling the pain of loss heavily looks like an irrational quirk. On the other side, that weight is an allocation of vigilance to protect what one holds — because downward changes are weighed heavily, people have protected their savings and avoided dangerous gambles. The constant of 'about twice' shrank under re-estimation, but the protective direction itself is an adaptation.",
        "es": "Sentir pesado el dolor de perder parece un capricho irracional. Del otro lado, ese peso es una asignación de vigilancia para proteger lo que se tiene: porque los cambios a la baja se pesan mucho, la gente ha protegido sus ahorros y evitado apuestas peligrosas. La constante de «unas dos veces» se redujo en la reestimación, pero la propia dirección protectora es una adaptación.",
        "fr": "Ressentir lourdement la douleur de perdre semble un caprice irrationnel. De l'autre côté, ce poids est une allocation de vigilance pour protéger ce que l'on détient — parce que les changements à la baisse sont pesés lourdement, les gens ont protégé leur épargne et évité les paris dangereux. La constante d'« environ deux fois » s'est réduite lors de la réestimation, mais la direction protectrice elle-même est une adaptation.",
        "it": "Sentire pesante il dolore di perdere sembra un capriccio irrazionale. Dall'altro lato, quel peso è un'allocazione di vigilanza per proteggere ciò che si possiede — poiché i cambiamenti al ribasso vengono pesati molto, le persone hanno protetto i loro risparmi ed evitato scommesse pericolose. La costante di «circa due volte» si è ridotta nella ristima, ma la direzione protettiva stessa è un adattamento.",
        "ja": "失う痛みを重く感じるのは「非合理な癖」に見える。裏では、その重みは持っているものを守るための警戒の配分——下がる変化を重く見るからこそ、人は蓄えを守り、危険な賭けを避けてきた。「約2倍」という定数は再推定で縮んだが、守りの向き自体は適応だ。",
        "ko": "잃는 고통을 무겁게 느끼는 것은 '비합리적인 버릇'으로 보인다. 뒤집으면 그 무게는 가진 것을 지키기 위한 경계의 배분으로, 내려가는 변화를 무겁게 보기 때문에 사람은 저축을 지키고 위험한 도박을 피해 왔다. '약 2배'라는 상수는 재추정에서 줄었지만, 지키는 방향 그 자체는 적응이다.",
        "pt": "Sentir pesada a dor de perder parece um capricho irracional. Do outro lado, esse peso é uma alocação de vigilância para proteger o que se tem — porque as mudanças para baixo são pesadas com força, as pessoas protegeram suas economias e evitaram apostas perigosas. A constante de «cerca de duas vezes» encolheu na reestimação, mas a própria direção protetora é uma adaptação.",
        "zh": "把失去的痛苦感受得很重，看起来像“不合理的怪癖”。反过来看，这份重量是为保护所拥有的东西而分配的警戒——正因为把下降的变化看得重，人们才守住了积蓄、避开了危险的赌博。“约2倍”这个常数在重新估计中缩小了，但守护的方向本身是一种适应。",
        "zht": "把失去的痛苦感受得很重，看起來像「不合理的怪癖」。反過來看，這份重量是為保護所擁有的東西而分配的警戒——正因為把下降的變化看得重，人們才守住了積蓄、避開了危險的賭博。「約2倍」這個常數在重新估計中縮小了，但守護的方向本身是一種適應。"
      }
    },
    "1783": {
      "a": "先に失敗してから教わると、理解が深い",
      "fl": {
        "de": "Zuerst zu scheitern wirkt wie ein Umweg. Von der anderen Seite baut der gescheiterte Versuch vor dem Sehen der Antwort das Gefäß, das späteres Verständnis aufnimmt (produktives Scheitern). Stolpern ist keine Verschwendung, sondern der Behälter des Verstehens. Nur ist es auf überwindbare Schwierigkeiten begrenzt – der Wert des Scheiterns kehrt sich mit der Gestaltung um, in die es gestellt wird.",
        "en": "Failing first looks like a detour. On the other side, the failed attempt before seeing the answer builds the vessel that receives later understanding (productive failure). Stumbling is not waste, but the receptacle of understanding. Only, it is limited to surmountable difficulty — the value of failure flips with the design it is placed in.",
        "es": "Fracasar primero parece un rodeo. Del otro lado, el intento fallido antes de ver la respuesta construye el recipiente que recibe la comprensión posterior (fracaso productivo). Tropezar no es desperdicio, sino el receptáculo de la comprensión. Solo que se limita a dificultades superables: el valor del fracaso se invierte según el diseño en el que se coloque.",
        "fr": "Échouer d'abord semble un détour. De l'autre côté, la tentative ratée avant de voir la réponse construit le récipient qui reçoit la compréhension ultérieure (échec productif). Trébucher n'est pas un gaspillage, mais le réceptacle de la compréhension. Seulement, cela se limite aux difficultés surmontables — la valeur de l'échec s'inverse selon la conception dans laquelle il est placé.",
        "it": "Fallire prima sembra una deviazione. Dall'altro lato, il tentativo fallito prima di vedere la risposta costruisce il recipiente che accoglie la comprensione successiva (fallimento produttivo). Inciampare non è spreco, ma il ricettacolo della comprensione. Solo che si limita a difficoltà superabili — il valore del fallimento si inverte a seconda del disegno in cui viene collocato.",
        "ja": "先に失敗するのは「遠回り」に見える。裏では、答えを見る前の失敗した試行が、後の理解を受け止める器を作る（productive failure）。つまずきは無駄ではなく、理解の受け皿だ。ただし乗り越えられる困難に限る——失敗の価値は、置かれる設計で反転する。",
        "ko": "먼저 실패하는 것은 '돌아가는 길'로 보인다. 뒤집으면 답을 보기 전의 실패한 시도가 후의 이해를 받아들이는 그릇을 만든다(productive failure). 걸려 넘어짐은 낭비가 아니라 이해의 그릇이다. 단, 극복할 수 있는 어려움에 한한다. 실패의 가치는 놓이는 설계에 따라 뒤집힌다.",
        "pt": "Falhar primeiro parece um desvio. Do outro lado, a tentativa fracassada antes de ver a resposta constrói o recipiente que recebe a compreensão posterior (fracasso produtivo). Tropeçar não é desperdício, mas o receptáculo da compreensão. Apenas se limita a dificuldades superáveis — o valor do fracasso se inverte conforme o desenho em que é colocado.",
        "zh": "先失败看起来像“绕远路”。反过来看，在看到答案之前失败的尝试，造出了承接后续理解的器皿（生产性失败）。跌跌撞撞不是浪费，而是理解的容器。只是限于能克服的困难——失败的价值会随所处的设计而反转。",
        "zht": "先失敗看起來像「繞遠路」。反過來看，在看到答案之前失敗的嘗試，造出了承接後續理解的器皿（生產性失敗）。跌跌撞撞不是浪費，而是理解的容器。只是限於能克服的困難——失敗的價值會隨所處的設計而反轉。"
      }
    },
    "1806": {
      "a": "有能な人の小さな失敗は、好感を上げる",
      "fl": {
        "de": "Ein kleiner Fehler wirkt wie ein Kratzer, der die Bewertung senkt. Von der anderen Seite wird dieser Kratzer für jemanden mit einer Grundlage an Kompetenz zum Beweis von Nähe, und die Sympathie steigt (Pratfall-Effekt). Eine Menschlichkeit, die Perfektion allein nie erzeugt, wohnt auf der Seite des Scheiterns. Aber bei einem großen Fehler kehrt es sich um – die Größe ist der Kipppunkt.",
        "en": "A small failure looks like a scratch that lowers evaluation. On the other side, for someone with a foundation of competence, that scratch becomes proof of closeness and likability rises (the pratfall effect). A humanity that perfection alone never produces dwells on the failure side. But with a big failure it reverses — size is the hinge.",
        "es": "Un pequeño fracaso parece un rasguño que baja la evaluación. Del otro lado, para alguien con una base de competencia, ese rasguño se convierte en prueba de cercanía y la simpatía aumenta (el efecto pratfall). Una humanidad que la perfección sola nunca produce habita en el lado del fracaso. Pero con un gran fracaso se invierte: el tamaño es el punto de giro.",
        "fr": "Un petit échec semble une égratignure qui abaisse l'évaluation. De l'autre côté, pour quelqu'un doté d'une base de compétence, cette égratignure devient une preuve de proximité et la sympathie augmente (l'effet pratfall). Une humanité que la perfection seule ne produit jamais habite du côté de l'échec. Mais avec un grand échec, cela s'inverse — la taille est le point de bascule.",
        "it": "Un piccolo fallimento sembra un graffio che abbassa la valutazione. Dall'altro lato, per qualcuno con una base di competenza, quel graffio diventa prova di vicinanza e la simpatia sale (l'effetto pratfall). Un'umanità che la perfezione da sola non produce mai abita il lato del fallimento. Ma con un grande fallimento si inverte — la dimensione è il punto di svolta.",
        "ja": "小さな失敗は「評価を下げる傷」に見える。裏では、土台の有能さがある人には、その傷が「近さ」の証拠になって好感が上がる（プラットフォール効果）。完璧さだけでは生まれない人間味が、失敗の側に宿る。ただし大失敗では反転する——大きさが境目だ。",
        "ko": "작은 실패는 '평가를 낮추는 흠'으로 보인다. 뒤집으면 토대의 유능함이 있는 사람에게는 그 흠이 '가까움'의 증거가 되어 호감이 오른다(프랫폴 효과). 완벽함만으로는 태어나지 않는 인간미가 실패 쪽에 깃든다. 단, 큰 실패에서는 뒤집힌다. 크기가 갈림길이다.",
        "pt": "Um pequeno fracasso parece um arranhão que baixa a avaliação. Do outro lado, para alguém com uma base de competência, esse arranhão vira prova de proximidade e a simpatia aumenta (o efeito pratfall). Uma humanidade que a perfeição sozinha nunca produz habita o lado do fracasso. Mas com um grande fracasso isso se inverte — o tamanho é o ponto de virada.",
        "zh": "小小的失败看起来像“降低评价的伤痕”。反过来看，对于有能力打底的人，这道伤痕成为“亲近感”的证据，好感上升（出丑效应）。单靠完美永远产生不了的人情味，栖居在失败这一侧。但若是大失败则会反转——大小就是分界点。",
        "zht": "小小的失敗看起來像「降低評價的傷痕」。反過來看，對於有能力打底的人，這道傷痕成為「親近感」的證據，好感上升（出醜效應）。單靠完美永遠產生不了的人情味，棲居在失敗這一側。但若是大失敗則會反轉——大小就是分界點。"
      }
    },
    "2018": {
      "a": "あくびは「読むだけ」で伝染する",
      "fl": {
        "de": "Ein Gähnen wirkt wie ein Leck von Schläfrigkeit und Langeweile. Von der anderen Seite ist seine Ansteckung – sich sogar durch bloßes Lesen darüber anzustecken – auch eine Anzeige der Empfindlichkeit des Empathie-Schaltkreises, der die Zustände anderer spiegelt. Je näher die Person, desto leichter breitet es sich aus: Die Ansteckung des Gähnens ist auch ein Maß für die Nähe der Verbindung.",
        "en": "A yawn looks like a leak of sleepiness and boredom. On the other side, its contagiousness — catching even from merely reading about it — is also a display of the sensitivity of the empathy circuit mirroring others' states. The closer the person, the more easily it spreads: yawn contagiousness is also a gauge of the closeness of connection.",
        "es": "Un bostezo parece una fuga de sueño y aburrimiento. Del otro lado, su contagiosidad —contagiarse incluso con solo leer sobre él— también es una muestra de la sensibilidad del circuito de empatía que refleja los estados de los demás. Cuanto más cercana la persona, más fácilmente se propaga: la contagiosidad del bostezo también es un medidor de la cercanía de la conexión.",
        "fr": "Un bâillement semble une fuite de somnolence et d'ennui. De l'autre côté, sa contagiosité — l'attraper même en lisant seulement à son sujet — est aussi un affichage de la sensibilité du circuit d'empathie reflétant les états des autres. Plus la personne est proche, plus il se propage facilement : la contagiosité du bâillement est aussi une jauge de la proximité du lien.",
        "it": "Uno sbadiglio sembra una perdita di sonnolenza e noia. Dall'altro lato, la sua contagiosità — prenderlo anche solo leggendone — è anche un indicatore della sensibilità del circuito di empatia che rispecchia gli stati degli altri. Più la persona è vicina, più facilmente si diffonde: la contagiosità dello sbadiglio è anche un misuratore della vicinanza della connessione.",
        "ja": "あくびは「眠さ・退屈の漏れ」に見える。裏では、読むだけでも移るその伝染性は、他者の状態を映す共感の回路の感度の表示でもある。身近な相手ほど移りやすい——あくびの伝わりやすさは、つながりの近さの計器でもある。",
        "ko": "하품은 '졸음과 지루함의 새어 나옴'으로 보인다. 뒤집으면 읽기만 해도 옮는 그 전염성은 타자의 상태를 비추는 공감 회로의 감도의 표시이기도 하다. 가까운 상대일수록 옮기 쉽다. 하품의 옮기 쉬움은 연결의 가까움의 계기이기도 하다.",
        "pt": "Um bocejo parece um vazamento de sonolência e tédio. Do outro lado, sua contagiosidade — pegar até só lendo sobre ele — também é uma exibição da sensibilidade do circuito de empatia que espelha os estados dos outros. Quanto mais próxima a pessoa, mais facilmente se espalha: a contagiosidade do bocejo também é um medidor da proximidade da conexão.",
        "zh": "打哈欠看起来像“困意和无聊的泄漏”。反过来看，它光是读到就会传染的传染性，也是映照他人状态的共情回路敏感度的显示。对方越亲近越容易传染——哈欠的传染程度也是连接亲密程度的仪表。",
        "zht": "打哈欠看起來像「困意和無聊的洩漏」。反過來看，它光是讀到就會傳染的傳染性，也是映照他人狀態的共情迴路敏感度的顯示。對方越親近越容易傳染——哈欠的傳染程度也是連接親密程度的儀表。"
      }
    },
    "12580": {
      "a": "原子軌道（Atomic orbital）",
      "pc": {
        "de": "Das Wort „Orbital\" erinnert an die Bahn eines Planeten, aber ein Atomorbital ist keine Bahn. Ein Elektron hat keine feste Adresse; es breitet sich um den Kern als Wolke der Wahrscheinlichkeit aus — je dichter die Wolke, desto eher wird das Elektron dort gefunden. Ein Orbitalbild zeigt nicht, wo das Elektron ist, sondern eine Karte dieser Wahrscheinlichkeitsdichte. Bis zur Messung gilt das Elektron als über die ganze Wolke verteilt.",
        "en": "The word \"orbital\" suggests a planet's path, but an atomic orbital is not a path. An electron has no single address; it spreads around the nucleus as a cloud of probability — the denser the cloud, the more likely the electron is to be found there. A picture of an orbital is not where the electron is, but a map of that probability density. Until measured, the electron is treated as distributed across the whole cloud.",
        "es": "La palabra \"orbital\" sugiere la trayectoria de un planeta, pero un orbital atómico no es una trayectoria. El electrón no tiene una dirección fija: se extiende alrededor del núcleo como una nube de probabilidad, y donde la nube es más densa, mayor es la probabilidad de encontrarlo allí. Un dibujo de un orbital no muestra dónde está el electrón, sino un mapa de esa densidad de probabilidad. Hasta que se mide, el electrón se considera distribuido por toda la nube.",
        "fr": "Le mot « orbitale » évoque la trajectoire d'une planète, mais une orbitale atomique n'est pas une trajectoire. L'électron n'a pas d'adresse unique : il s'étend autour du noyau comme un nuage de probabilité, et plus le nuage est dense, plus la probabilité de l'y trouver est grande. Le dessin d'une orbitale ne montre pas où est l'électron, mais une carte de cette densité de probabilité. Tant qu'on ne le mesure pas, l'électron est considéré comme distribué dans tout le nuage.",
        "it": "La parola \"orbitale\" richiama la traiettoria di un pianeta, ma un orbitale atomico non è una traiettoria. L'elettrone non ha un indirizzo fisso: si estende intorno al nucleo come una nube di probabilità, e dove la nube è più densa, maggiore è la probabilità di trovarlo lì. Il disegno di un orbitale non mostra dove si trova l'elettrone, ma una mappa di quella densità di probabilità. Finché non viene misurato, l'elettrone è considerato distribuito in tutta la nube.",
        "ja": "「軌道」という言葉は惑星の通り道を連想させるが、原子軌道は通り道ではない。電子は1点に居場所を持たず、原子核の周りに「見つかる確率の雲」として広がっている。雲の濃い場所ほど、その場所で電子が見つかる確率が高い。軌道の絵が描いているのは電子の居場所ではなく、確率の濃淡の地図だ。だから電子は雲のどこか1点にいるのではなく、測るまでは雲全体に分布していると考えるのが量子力学の読み方になる。",
        "ko": "\"궤도\"라는 말은 행성의 길을 떠올리게 하지만, 원자 궤도는 길이 아니다. 전자는 한 점에 주소를 갖지 않고, 원자핵 주위에 \"발견될 확률의 구름\"으로 퍼져 있다. 구름이 짙은 곳일수록 그곳에서 전자가 발견될 확률이 높다. 궤도 그림이 그리는 것은 전자의 위치가 아니라 확률의 짙고 옅음의 지도다. 그래서 전자는 구름 속 어딘가 한 점에 있는 것이 아니라, 측정하기 전까지는 구름 전체에 분포해 있다고 보는 것이 양자역학의 읽는 법이다.",
        "pt": "A palavra \"orbital\" sugere a trajetória de um planeta, mas um orbital atômico não é uma trajetória. O elétron não tem um endereço fixo: ele se espalha ao redor do núcleo como uma nuvem de probabilidade, e onde a nuvem é mais densa, maior a probabilidade de encontrá-lo ali. O desenho de um orbital não mostra onde o elétron está, mas um mapa dessa densidade de probabilidade. Até ser medido, o elétron é considerado distribuído por toda a nuvem.",
        "zh": "\"轨道\"一词让人联想到行星的路径，但原子轨道并不是路径。电子没有固定的住址，而是以\"被发现概率的云\"的形式弥漫在原子核周围。云越浓的地方，电子在那里被发现的概率越高。轨道图画出的不是电子的位置，而是概率浓淡的地图。因此，电子并不是位于云中某一点，而是被认为在测量之前分布于整片云——这是量子力学的读法。",
        "zht": "\"軌道\"一詞讓人聯想到行星的路徑，但原子軌道並不是路徑。電子沒有固定的住址，而是以\"被發現機率的雲\"的形式瀰漫在原子核周圍。雲越濃的地方，電子在那裡被發現的機率越高。軌道圖畫出的不是電子的位置，而是機率濃淡的地圖。因此，電子並不是位於雲中某一點，而是被認為在測量之前分布於整片雲——這是量子力學的讀法。"
      }
    },
    "13554": {
      "a": "波動関数（wave function）",
      "pc": {
        "de": "Die Wellenfunktion ψ ist die Gleichung der Elektronenwelle, und ihr Betragsquadrat |ψ|² gibt die Wahrscheinlichkeitsdichte an, das Elektron an jedem Punkt zu finden. ψ selbst trägt ein Vorzeichen — ihre Phase — mit positiven und negativen Bereichen. Das Vorzeichen taucht in der Wahrscheinlichkeit nie auf, entscheidet aber, was geschieht, wenn zwei Wolken überlappen: Gleiche Phasen verstärken sich, entgegengesetzte löschen sich aus. Ob eine chemische Bindung entsteht, entscheidet diese Übereinstimmung der Vorzeichen.",
        "en": "The wave function ψ is the equation of the electron's wave, and its squared magnitude |ψ|² gives the probability density of finding the electron at each point. ψ itself carries a sign — its phase — with positive and negative regions. The sign never appears in the probability, but it decides what happens when two clouds overlap: matching phases reinforce, opposite phases cancel. Whether a chemical bond forms is settled by that match of signs.",
        "es": "La función de onda ψ es la ecuación de la onda del electrón, y su magnitud al cuadrado, |ψ|², da la densidad de probabilidad de encontrar el electrón en cada punto. La propia ψ lleva un signo —su fase—, con regiones positivas y negativas. El signo nunca aparece en la probabilidad, pero decide qué ocurre cuando dos nubes se solapan: las fases coincidentes se refuerzan, las opuestas se cancelan. Que se forme un enlace químico depende de esa coincidencia de signos.",
        "fr": "La fonction d'onde ψ est l'équation de l'onde de l'électron, et son carré |ψ|² donne la densité de probabilité de trouver l'électron en chaque point. ψ elle-même porte un signe — sa phase — avec des régions positives et négatives. Le signe n'apparaît jamais dans la probabilité, mais il décide de ce qui se passe quand deux nuages se recouvrent : les phases concordantes se renforcent, les phases opposées s'annulent. La formation d'une liaison chimique se joue sur cette concordance des signes.",
        "it": "La funzione d'onda ψ è l'equazione dell'onda dell'elettrone, e il suo quadrato |ψ|² dà la densità di probabilità di trovare l'elettrone in ciascun punto. ψ stessa porta un segno — la sua fase — con regioni positive e negative. Il segno non compare mai nella probabilità, ma decide cosa accade quando due nubi si sovrappongono: le fasi concordi si rinforzano, quelle opposte si annullano. La formazione di un legame chimico dipende da questa concordanza dei segni.",
        "ja": "波動関数ψは「電子の波」を書いた式で、その絶対値の2乗|ψ|²が、その場所で電子が見つかる確率の濃さになる。ψそのものには符号（位相）があり、プラスの領域とマイナスの領域がある。符号は確率には出てこないが、2つの雲が重なるときに効いてくる——位相が合えば強め合い、逆なら打ち消し合う。化学結合が生まれるかどうかは、この符号の一致で決まる。",
        "ko": "파동함수 ψ는 \"전자의 파동\"을 쓴 식이며, 그 절댓값의 제곱 |ψ|²이 그 장소에서 전자가 발견될 확률의 짙기가 된다. ψ 자체에는 부호(위상)가 있어 양의 영역과 음의 영역이 있다. 부호는 확률에는 나타나지 않지만, 두 구름이 겹칠 때 효과를 낸다. 위상이 맞으면 서로 강화하고, 반대면 상쇄한다. 화학 결합이 생기는지는 이 부호의 일치로 정해진다.",
        "pt": "A função de onda ψ é a equação da onda do elétron, e seu módulo ao quadrado, |ψ|², dá a densidade de probabilidade de encontrar o elétron em cada ponto. A própria ψ carrega um sinal — sua fase —, com regiões positivas e negativas. O sinal nunca aparece na probabilidade, mas decide o que acontece quando duas nuvens se sobrepõem: fases iguais se reforçam, fases opostas se cancelam. A formação de uma ligação química depende dessa coincidência de sinais.",
        "zh": "波函数ψ是描述\"电子波\"的式子，其绝对值的平方|ψ|²给出电子在各处被发现的概率密度。ψ本身带有符号（相位），有正区和负区。符号不会出现在概率里，却决定两片云重叠时会发生什么：相位相同则相互增强，相反则相互抵消。化学键能否形成，就由这种符号的一致与否决定。",
        "zht": "波函數ψ是描述\"電子波\"的式子，其絕對值的平方|ψ|²給出電子在各處被發現的機率密度。ψ本身帶有符號（相位），有正區和負區。符號不會出現在機率裡，卻決定兩片雲重疊時會發生什麼：相位相同則相互增強，相反則相互抵消。化學鍵能否形成，就由這種符號的一致與否決定。"
      }
    },
    "14273": {
      "a": "電子配置（electron configuration）",
      "pc": {
        "de": "Die Elektronenkonfiguration ist ein Füllprotokoll: Die Wahrscheinlichkeitswolken werden von der niedrigsten Energie an besetzt. Jede Wolke (jedes Orbital) fasst höchstens zwei Elektronen mit entgegengesetztem Spin — das Pauli-Prinzip. Der Charakter eines Elements wird daher vor allem von seiner äußersten, zuletzt gefüllten Wolke und deren Füllgrad bestimmt. Das Periodensystem wiederholt seine Eigenschaften, weil sich dieses äußere Füllmuster selbst periodisch wiederholt.",
        "en": "An electron configuration is a filling record: the probability clouds are occupied from the lowest energy up. Each cloud (orbital) holds at most two electrons, with opposite spins — the Pauli exclusion principle. An element's character is therefore set mostly by its outermost, last-filled cloud and how full it is. The periodic table repeats its properties because that outer filling pattern itself repeats periodically.",
        "es": "La configuración electrónica es un registro de llenado: las nubes de probabilidad se ocupan desde la energía más baja. Cada nube (orbital) admite como máximo dos electrones, con espines opuestos: el principio de exclusión de Pauli. Por eso, el carácter de un elemento lo define sobre todo su nube más externa, la última en llenarse, y lo llena que está. La tabla periódica repite sus propiedades porque ese patrón de llenado externo también se repite periódicamente.",
        "fr": "La configuration électronique est un registre de remplissage : les nuages de probabilité s'occupent en partant de l'énergie la plus basse. Chaque nuage (orbitale) accueille au plus deux électrons, de spins opposés — le principe d'exclusion de Pauli. Le caractère d'un élément est donc fixé surtout par son nuage le plus externe, le dernier rempli, et par son degré de remplissage. Le tableau périodique répète ses propriétés parce que ce schéma de remplissage externe se répète lui-même périodiquement.",
        "it": "La configurazione elettronica è un registro di riempimento: le nubi di probabilità vengono occupate dall'energia più bassa. Ogni nube (orbitale) ospita al massimo due elettroni, con spin opposti — il principio di esclusione di Pauli. Il carattere di un elemento è quindi definito soprattutto dalla sua nube più esterna, l'ultima riempita, e da quanto è piena. La tavola periodica ripete le sue proprietà perché quello schema di riempimento esterno si ripete a sua volta periodicamente.",
        "ja": "電子配置は、確率の雲を下の段から順に埋めていく住所録だ。1つの雲（軌道）には向きの違う電子が2つまでしか入れない（パウリの排他原理）。だから元素の性質は、最後に埋まった一番外側の雲の形と埋まり具合でほぼ決まる。周期表の並びが性質の繰り返しになるのは、外側の雲の埋まり方が周期的に元に戻るからだ。",
        "ko": "전자 배치는 확률의 구름을 낮은 층부터 차례로 채워 나가는 기록이다. 하나의 구름(궤도)에는 스핀이 반대인 전자 2개까지만 들어갈 수 있다(파울리 배타 원리). 그래서 원소의 성질은 대부분 마지막에 채워진 가장 바깥쪽 구름의 모양과 채워진 정도로 정해진다. 주기율표의 성질이 반복되는 것은 바깥쪽 구름의 채워지는 방식 자체가 주기적으로 되돌아오기 때문이다.",
        "pt": "A configuração eletrônica é um registro de preenchimento: as nuvens de probabilidade são ocupadas a partir da energia mais baixa. Cada nuvem (orbital) comporta no máximo dois elétrons, com spins opostos — o princípio de exclusão de Pauli. Por isso, o caráter de um elemento é definido sobretudo por sua nuvem mais externa, a última preenchida, e por quão cheia ela está. A tabela periódica repete suas propriedades porque esse padrão de preenchimento externo também se repete periodicamente.",
        "zh": "电子构型是一份填充记录：概率云从最低能级开始逐个填入。每个云（轨道）最多容纳两个自旋相反的电子——这就是泡利不相容原理。因此，元素的性质主要由最后填入的最外层云的形状和填充程度决定。元素周期表的性质之所以重复，是因为这种外层填充方式本身周期性地重现。",
        "zht": "電子組態是一份填充記錄：機率雲從最低能階開始逐個填入。每個雲（軌道）最多容納兩個自旋相反的電子——這就是包利不相容原理。因此，元素的性質主要由最後填入的最外層雲的形狀和填充程度決定。元素週期表的性質之所以重複，是因為這種外層填充方式本身週期性地重現。"
      }
    },
    "15125": {
      "a": "分子軌道（molecular orbitals）",
      "pc": {
        "de": "Nähern sich zwei Atome, überlappen ihre Wahrscheinlichkeitswolken und bilden neue Wolken über das ganze Molekül — Molekülorbitale. Eine phasengleiche Überlappung verdichtet die Wolke zwischen den Kernen; Elektronen sammeln sich dort und ziehen beide Kerne nach innen: ein bindendes Orbital. Eine gegenphasige Überlappung legt einen Knoten zwischen die Kerne und drängt die Wolke nach außen: ein antibindendes Orbital. Eine Bindung ist kein „Mischen\" von Orbitalen, sondern eine neue Wahrscheinlichkeitskarte, gezeichnet durch Überlappung und Phasenübereinstimmung.",
        "en": "When two atoms approach, their probability clouds overlap and form new clouds spanning the whole molecule — molecular orbitals. An in-phase overlap thickens the cloud between the nuclei; electrons gather there and pull both nuclei inward: a bonding orbital. An out-of-phase overlap puts a node between the nuclei and pushes the cloud outward: an antibonding orbital. A bond is not orbitals \"mixing\" — it is a new map of probability drawn by overlap and phase matching. Phase is coloured by the phase-colour convention (+ blue / − orange) wherever these clouds are drawn.",
        "es": "Cuando dos átomos se acercan, sus nubes de probabilidad se solapan y forman nubes nuevas que abarcan toda la molécula: los orbitales moleculares. Un solapamiento en fase espesa la nube entre los núcleos; los electrones se reúnen allí y tiran de ambos núcleos hacia dentro: un orbital enlazante. Un solapamiento en contrafase pone un nodo entre los núcleos y empuja la nube hacia fuera: un orbital antienlazante. Un enlace no es orbitales que se \"mezclan\", sino un nuevo mapa de probabilidad dibujado por el solapamiento y la coincidencia de fases.",
        "fr": "Quand deux atomes se rapprochent, leurs nuages de probabilité se recouvrent et forment de nouveaux nuages qui s'étendent à toute la molécule : les orbitales moléculaires. Un recouvrement en phase épaissit le nuage entre les noyaux ; les électrons s'y rassemblent et tirent les deux noyaux l'un vers l'autre : une orbitale liante. Un recouvrement en opposition de phase place un nœud entre les noyaux et repousse le nuage vers l'extérieur : une orbitale antiliante. Une liaison n'est pas des orbitales qui « se mélangent », mais une nouvelle carte de probabilité dessinée par le recouvrement et la concordance des phases.",
        "it": "Quando due atomi si avvicinano, le loro nubi di probabilità si sovrappongono e formano nubi nuove che abbracciano l'intera molecola: gli orbitali molecolari. Una sovrapposizione in fase ispessisce la nube tra i nuclei; gli elettroni vi si raccolgono e tirano entrambi i nuclei verso l'interno: un orbitale legante. Una sovrapposizione in controfase pone un nodo tra i nuclei e spinge la nube verso l'esterno: un orbitale antilegante. Un legame non è orbitali che si \"mescolano\", ma una nuova mappa di probabilità disegnata dalla sovrapposizione e dalla concordanza delle fasi.",
        "ja": "2つの原子が近づくと、それぞれの確率の雲は重なり、分子全体に広がる新しい雲（分子軌道）ができる。位相の合った重なりは核と核の間に雲を濃くし、電子がそこに集まって2つの核を引っ張る——これが結合性軌道。位相が逆の重なりは核の間に節を作り、雲を外側へ押しやる反結合性軌道になる。結合とは「軌道が混ざること」ではなく、「雲の重なりと位相の一致が作る新しい確率の地図」だ。位相の色は位相カラー規約（+は青／−は橙）で統一される。",
        "ko": "두 원자가 가까워지면 각자의 확률 구름이 겹쳐 분자 전체로 퍼지는 새로운 구름(분자 궤도)이 생긴다. 위상이 맞는 겹침은 핵과 핵 사이에 구름을 짙게 하고, 전자가 거기에 모여 두 핵을 안쪽으로 끌어당긴다 — 결합성 궤도다. 위상이 반대인 겹침은 핵 사이에 절을 만들어 구름을 바깥쪽으로 밀어낸다 — 반결합성 궤도다. 결합이란 \"궤도가 섞이는 것\"이 아니라, 겹침과 위상의 일치가 그리는 새로운 확률의 지도다.",
        "pt": "Quando dois átomos se aproximam, suas nuvens de probabilidade se sobrepõem e formam nuvens novas que abrangem toda a molécula: os orbitais moleculares. Uma sobreposição em fase adensa a nuvem entre os núcleos; os elétrons se reúnem ali e puxam ambos os núcleos para dentro: um orbital ligante. Uma sobreposição fora de fase coloca um nó entre os núcleos e empurra a nuvem para fora: um orbital antiligante. Uma ligação não é orbitais que se \"misturam\", mas um novo mapa de probabilidade desenhado pela sobreposição e pela coincidência de fases.",
        "zh": "当两个原子靠近时，各自的概率云相互重叠，形成遍布整个分子的新云——分子轨道。相位一致的重叠会使两核之间的云变浓，电子聚集在那里，把两个核向内拉——这是成键轨道。相位相反的重叠会在两核之间形成节面，把云推向外侧——这是反键轨道。化学键并不是\"轨道混合\"，而是由重叠与相位一致所绘出的新概率地图。",
        "zht": "當兩個原子靠近時，各自的機率雲相互重疊，形成遍布整個分子的新雲——分子軌道。相位一致的重疊會使兩核之間的雲變濃，電子聚集在那裡，把兩個核向內拉——這是成鍵軌道。相位相反的重疊會在兩核之間形成節面，把雲推向外側——這是反鍵軌道。化學鍵並不是\"軌道混合\"，而是由重疊與相位一致所繪出的新機率地圖。"
      }
    },
    "15132": {
      "a": "原子軌道（atomic orbitals）",
      "pc": {
        "de": "Die Form der Wolke ist durch ihr Energieniveau festgelegt: s-Orbitale sind Kugeln, p-Orbitale bilden zwei einander zugewandte Lappen, d-Orbitale nehmen noch verwickeltere Formen an. Zwei Lappen sind keine zwei getrennten Räume, sondern eine einzige Wolke — nur dazwischen liegt ein Knoten mit Wahrscheinlichkeit null. Die Form ist keine Dekoration: Sie entscheidet, in welche Richtungen sich das Atom binden kann, und damit über die Geometrie chemischer Reaktionen selbst.",
        "en": "The cloud's shape is fixed by its energy level: s orbitals are spheres, p orbitals form two facing lobes, d orbitals take still more intricate shapes. Two lobes are not two separate rooms but one cloud, with a node of zero probability between them. The shape is not decoration — it decides the directions in which the atom can bond, and so the geometry of chemical reactions themselves.",
        "es": "La forma de la nube la fija su nivel de energía: los orbitales s son esferas, los p forman dos lóbulos enfrentados y los d adoptan formas aún más intrincadas. Dos lóbulos no son dos habitaciones separadas, sino una sola nube, con un nodo de probabilidad cero entre ellos. La forma no es decoración: decide en qué direcciones puede enlazarse el átomo, y con ello la geometría de las propias reacciones químicas.",
        "fr": "La forme du nuage est fixée par son niveau d'énergie : les orbitales s sont des sphères, les p forment deux lobes face à face, les d prennent des formes encore plus complexes. Deux lobes ne sont pas deux pièces séparées, mais un seul nuage, avec un nœud de probabilité nulle entre eux. La forme n'est pas un décor : elle décide des directions dans lesquelles l'atome peut se lier, et donc de la géométrie des réactions chimiques elles-mêmes.",
        "it": "La forma della nube è fissata dal suo livello di energia: gli orbitali s sono sfere, i p formano due lobi contrapposti, i d assumono forme ancora più intricate. Due lobi non sono due stanze separate, ma un'unica nube, con un nodo di probabilità zero nel mezzo. La forma non è decorazione: decide in quali direzioni l'atomo può legarsi, e quindi la geometria delle reazioni chimiche stesse.",
        "ja": "雲の形はエネルギーの段ごとに決まる。s軌道は球、p軌道は2つのローブが向き合う形、d軌道はさらに複雑な形をとる。ローブが2つに割れて見えても、それは2つの別々の部屋ではなく1つの雲で、真ん中の節（ノード）だけ確率がゼロになる。形の違いは装飾ではなく、その原子がどの方向に結合しやすいか——化学反応の向きそのものを決めている。",
        "ko": "구름의 모양은 에너지 층마다 정해진다. s궤도는 구, p궤도는 두 개의 로브가 마주 보는 모양, d궤도는 더 복잡한 모양을 취한다. 로브가 둘로 갈라져 보여도 그것은 별개의 두 방이 아니라 하나의 구름이며, 가운데 절(노드)에서만 확률이 0이 된다. 모양의 차이는 장식이 아니라 그 원자가 어느 방향으로 결합하기 쉬운지, 즉 화학 반응의 방향 그 자체를 정하고 있다.",
        "pt": "A forma da nuvem é definida pelo seu nível de energia: os orbitais s são esferas, os p formam dois lóbulos frente a frente e os d assumem formas ainda mais intrincadas. Dois lóbulos não são dois cômodos separados, mas uma única nuvem, com um nó de probabilidade zero entre eles. A forma não é decoração: ela decide em quais direções o átomo pode se ligar e, assim, a geometria das próprias reações químicas.",
        "zh": "云的形状由能级决定：s轨道是球形，p轨道是两个相对的瓣，d轨道的形状更为复杂。即使看起来分成两个瓣，那也不是两个独立的房间，而是一片云，只是中间的节面（节点）处概率为零。形状的差异不是装饰，它决定了原子容易沿哪些方向成键——也就是决定了化学反应本身的几何方向。",
        "zht": "雲的形狀由能階決定：s軌道是球形，p軌道是兩個相對的瓣，d軌道的形狀更為複雜。即使看起來分成兩個瓣，那也不是兩個獨立的房間，而是一片雲，只是中間的節面（節點）處機率為零。形狀的差異不是裝飾，它決定了原子容易沿哪些方向成鍵——也就是決定了化學反應本身的幾何方向。"
      }
    },
    "15629": {
      "a": "方位量子数（azimuthal quantum number）",
      "pc": {
        "de": "Die Nebenquantenzahl l ist die Formnummer der Wahrscheinlichkeitswolke. l=0 ergibt eine Kugel (s), l=1 die Lappenform p, l=2 die d-Formen, l=3 die f-Formen; mit wachsendem l wird die Geometrie der Wolke komplexer und gewinnt mehr Knotenflächen mit Wahrscheinlichkeit null. Jeder sichtbare Unterschied zwischen Orbitalbildern geht auf diese eine Zahl zurück.",
        "en": "The azimuthal quantum number l is the shape number of the probability cloud. l=0 gives a sphere (s), l=1 the lobed p shape, l=2 the d shapes, l=3 the f shapes; as l grows, the cloud's geometry grows more complex and gains more nodal surfaces where the probability is zero. Every visual difference between orbital pictures reduces to this single number.",
        "es": "El número cuántico azimutal l es el número de forma de la nube de probabilidad. l=0 da una esfera (s), l=1 la forma lobulada p, l=2 las formas d, l=3 las formas f; al crecer l, la geometría de la nube se complica y gana más superficies nodales donde la probabilidad es cero. Toda diferencia visual entre los dibujos de orbitales se reduce a este único número.",
        "fr": "Le nombre quantique azimutal l est le numéro de forme du nuage de probabilité. l=0 donne une sphère (s), l=1 la forme lobée p, l=2 les formes d, l=3 les formes f ; plus l grandit, plus la géométrie du nuage se complique et gagne des surfaces nodales où la probabilité est nulle. Toute différence visuelle entre les dessins d'orbitales se ramène à ce seul nombre.",
        "it": "Il numero quantico azimutale l è il numero di forma della nube di probabilità. l=0 dà una sfera (s), l=1 la forma lobata p, l=2 le forme d, l=3 le forme f; al crescere di l, la geometria della nube si complica e acquista più superfici nodali dove la probabilità è zero. Ogni differenza visiva tra i disegni degli orbitali si riduce a questo unico numero.",
        "ja": "方位量子数 l は、確率の雲の「形の番号」だ。l=0 は球（s）、l=1 はローブ型（p）、l=2 は d、l=3 は f と、数が増えるほど雲の形は複雑になり、確率がゼロになる節の面も増える。つまり l は形そのものを数えた番号で、軌道の絵の見た目の違いは、すべてこの1つの数の違いに帰着する。",
        "ko": "방위 양자수 l은 확률 구름의 \"모양 번호\"다. l=0은 구(s), l=1은 로브형(p), l=2는 d, l=3은 f로, 수가 커질수록 구름의 모양은 복잡해지고 확률이 0이 되는 절의 면도 늘어난다. 즉 l은 모양 그 자체를 센 번호이며, 궤도 그림의 겉보기 차이는 모두 이 하나의 수의 차이로 귀결된다.",
        "pt": "O número quântico azimutal l é o número de forma da nuvem de probabilidade. l=0 dá uma esfera (s), l=1 a forma lobulada p, l=2 as formas d, l=3 as formas f; à medida que l cresce, a geometria da nuvem se complica e ganha mais superfícies nodais onde a probabilidade é zero. Toda diferença visual entre os desenhos de orbitais se reduz a esse único número.",
        "zh": "角量子数 l 是概率云的\"形状编号\"。l=0 是球形（s），l=1 是瓣形（p），l=2 是 d，l=3 是 f；数值越大，云的形状越复杂，概率为零的节面也越多。也就是说，l 数的是形状本身，轨道图外观上的全部差异，最终都归结为这一个数的不同。",
        "zht": "角量子數 l 是機率雲的\"形狀編號\"。l=0 是球形（s），l=1 是瓣形（p），l=2 是 d，l=3 是 f；數值越大，雲的形狀越複雜，機率為零的節面也越多。也就是說，l 數的是形狀本身，軌道圖外觀上的全部差異，最終都歸結為這一個數的不同。"
      }
    }
  }
};
