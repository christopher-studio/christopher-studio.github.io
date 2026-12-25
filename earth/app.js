/* LayerLanding (DC-E9): capture arrival params before app code rewrites the URL. */
window.__LL_EARTH_QS__ = location.search;
'use strict';
/* ===== 地球と生命 — Earth & Life =====
   深時間の知識カード。壁（タイル）→詳細。詳細の節順序は共通骨格どおり：
   定義 → 誕生 → 仕組み → 歴史 → 視点 → 関係 → 出典。
   本文は日英（部屋の既存規約に合わせた前例＝CIV と同方式）、UI ラベルは全10言語。 */
var LANGS = ['ja','en','ko','es','fr','zh','zht','pt','de','it'];
var lang = 'ja';
try { var q = new URLSearchParams(location.search).get('lang'); if (q && LANGS.indexOf(q) >= 0) lang = q; } catch(e){}
function blang(){ return lang === 'ja' ? 'ja' : 'en'; } // 本文の言語

var T = {
  title:{ja:'地球と生命',en:'Earth & Life',ko:'지구와 생명',es:'La Tierra y la vida',fr:'La Terre et la vie',zh:'地球与生命',zht:'地球與生命',pt:'Terra e Vida',de:'Erde & Leben',it:'Terra e vita'},
  sub:{ja:'ビッグバンから人類まで — 物質の変わりようと、時代ごとの地球の姿',en:'From the Big Bang to humanity — how matter changed, and what Earth was like, era by era',ko:'빅뱅부터 인류까지 — 물질의 변화와 시대별 지구의 모습',es:'Del Big Bang a la humanidad: cómo cambió la materia y cómo era la Tierra en cada era',fr:'Du Big Bang à l\u2019humanité : comment la matière a changé, et à quoi ressemblait la Terre, ère après ère',zh:'从大爆炸到人类——物质如何变化，每个时代的地球是什么样子',zht:'從大爆炸到人類——物質如何變化，每個時代的地球是什麼樣子',pt:'Do Big Bang à humanidade — como a matéria mudou e como era a Terra em cada era',de:'Vom Urknall bis zum Menschen — wie sich Materie wandelte und wie die Erde in jeder Ära aussah',it:'Dal Big Bang all\u2019umanità: come è cambiata la materia e com\u2019era la Terra, era dopo era'},
  intro:{ja:'この部屋のカードは「時間の川」にもカード型の印で流れています。古い順に並んでいます — 上から読むと、物質が体になるまでの138億年の連鎖になります。',en:'These cards also flow in the River of Time as card-shaped markers. They are ordered oldest first — read top to bottom, they form a 13.8-billion-year chain of matter becoming bodies.',ko:'이 방의 카드는 "시간의 강"에도 카드 모양 표시로 흐르고 있습니다. 오래된 순으로 배열되어 있어, 위에서 읽으면 물질이 몸이 되기까지의 138억 년 연쇄가 됩니다.',es:'Estas fichas también fluyen en el Río del tiempo como marcadores con forma de tarjeta. Están ordenadas de la más antigua a la más reciente: leídas de arriba abajo forman una cadena de 13 800 millones de años de materia que se convierte en cuerpos.',fr:'Ces fiches coulent aussi dans le Fleuve du temps sous forme de repères en forme de carte. Elles sont classées de la plus ancienne à la plus récente : lues de haut en bas, elles forment une chaîne de 13,8 milliards d\u2019années où la matière devient des corps.',zh:'这些卡片也以卡片形状的标记流淌在"时间之河"中。它们按从古到今的顺序排列——从上往下读，就是物质变成身体的138亿年链条。',zht:'這些卡片也以卡片形狀的標記流淌在「時間之河」中。它們按從古到今的順序排列——從上往下讀，就是物質變成身體的138億年鏈條。',pt:'Estes cartões também fluem no Rio do Tempo como marcadores em forma de cartão. Estão ordenados do mais antigo ao mais recente — lidos de cima para baixo, formam uma cadeia de 13,8 bilhões de anos de matéria se tornando corpos.',de:'Diese Karten fließen auch im Fluss der Zeit als kartenförmige Markierungen. Sie sind vom Ältesten zum Jüngsten geordnet — von oben nach unten gelesen bilden sie eine 13,8 Milliarden Jahre lange Kette, in der Materie zu Körpern wird.',it:'Queste schede scorrono anche nel Fiume del tempo come marcatori a forma di scheda. Sono ordinate dalla più antica alla più recente: lette dall\u2019alto in basso, formano una catena di 13,8 miliardi di anni in cui la materia diventa corpi.'},
  secA:{ja:'物質の変わりよう',en:'How Matter Changed',ko:'물질의 변화',es:'Cómo cambió la materia',fr:'Comment la matière a changé',zh:'物质的变化',zht:'物質的變化',pt:'Como a matéria mudou',de:'Wie sich Materie wandelte',it:'Come è cambiata la materia'},
  noteA:{ja:'水素だけの宇宙から、あなたの体の元素まで。1枚が次の1枚の材料になる連鎖です。',en:'From a universe of hydrogen to the elements of your body — each card is the raw material of the next.',ko:'수소뿐인 우주에서 당신의 몸을 이루는 원소까지. 한 장이 다음 장의 재료가 되는 연쇄입니다.',es:'De un universo de hidrógeno a los elementos de tu cuerpo: cada ficha es la materia prima de la siguiente.',fr:'D\u2019un univers d\u2019hydrogène aux éléments de votre corps : chaque fiche est la matière première de la suivante.',zh:'从只有氢的宇宙，到你身体里的元素。每一张都是下一张的原材料。',zht:'從只有氫的宇宙，到你身體裡的元素。每一張都是下一張的原材料。',pt:'De um universo de hidrogênio aos elementos do seu corpo — cada cartão é a matéria-prima do próximo.',de:'Von einem Universum aus Wasserstoff bis zu den Elementen deines Körpers — jede Karte ist der Rohstoff der nächsten.',it:'Da un universo di idrogeno agli elementi del tuo corpo: ogni scheda è la materia prima della successiva.'},
  secB:{ja:'時代のカード',en:'Cards of the Eras',ko:'시대의 카드',es:'Fichas de las eras',fr:'Fiches des ères',zh:'时代卡片',zht:'時代卡片',pt:'Cartões das eras',de:'Karten der Ären',it:'Schede delle ere'},
  noteB:{ja:'時代ごとに、その頃の地球がどんな姿で、何が転換点だったか。',en:'For each era: what the Earth looked like then, and what the turning point was.',ko:'시대마다 그 무렵의 지구가 어떤 모습이었고, 무엇이 전환점이었는지.',es:'Para cada era: cómo era la Tierra entonces y cuál fue el punto de inflexión.',fr:'Pour chaque ère : à quoi ressemblait la Terre alors, et quel fut le tournant.',zh:'每个时代：那时的地球是什么样子，转折点是什么。',zht:'每個時代：那時的地球是什麼樣子，轉折點是什麼。',pt:'Para cada era: como era a Terra na época e qual foi o ponto de virada.',de:'Für jede Ära: Wie die Erde damals aussah und was der Wendepunkt war.',it:'Per ogni era: com\u2019era la Terra allora e quale fu il punto di svolta.'},
  foot:{ja:'データ：各カードの出典に基づく。年代は天文年数（紀元前は負数）で保持し、時間の川と機械的に連動します。',en:'Data: based on the sources listed on each card. Years are stored as astronomical year numbers (negative for BCE) and link mechanically to the River of Time.',ko:'데이터: 각 카드에 기재된 출처를 기반으로 합니다. 연도는 천문 연도(기원전은 음수)로 보관되어 시간의 강과 기계적으로 연동됩니다.',es:'Datos: basados en las fuentes de cada ficha. Los años se guardan como años astronómicos (negativos antes de nuestra era) y se enlazan mecánicamente con el Río del tiempo.',fr:'Données : fondées sur les sources de chaque fiche. Les années sont stockées en numérotation astronomique (négatives avant notre ère) et reliées mécaniquement au Fleuve du temps.',zh:'数据：基于每张卡片所列的出处。年份以天文年数（公元前为负数）保存，与时间之河机械联动。',zht:'資料：基於每張卡片所列的出處。年份以天文年數（公元前為負數）保存，與時間之河機械連動。',pt:'Dados: baseados nas fontes de cada cartão. Os anos são guardados como anos astronômicos (negativos antes da era comum) e se ligam mecanicamente ao Rio do Tempo.',de:'Daten: auf Grundlage der auf jeder Karte genannten Quellen. Jahre werden als astronomische Jahreszahlen (negativ für v. Chr.) gespeichert und sind mechanisch mit dem Fluss der Zeit verknüpft.',it:'Dati: basati sulle fonti elencate su ogni scheda. Gli anni sono memorizzati come anni astronomici (negativi per il prima di Cristo) e collegati meccanicamente al Fiume del tempo.'},
  back:{ja:'← 戻る',en:'← Back',ko:'← 뒤로',es:'← Atrás',fr:'← Retour',zh:'← 返回',zht:'← 返回',pt:'← Voltar',de:'← Zurück',it:'← Indietro'},
  close:{ja:'閉じる',en:'Close',ko:'닫기',es:'Cerrar',fr:'Fermer',zh:'关闭',zht:'關閉',pt:'Fechar',de:'Schließen',it:'Chiudi'},
  river:{ja:'時間の川で見る',en:'See it in the River of Time',ko:'시간의 강에서 보기',es:'Verlo en el Río del tiempo',fr:'Le voir dans le Fleuve du temps',zh:'在时间之河中查看',zht:'在時間之河中查看',pt:'Ver no Rio do Tempo',de:'Im Fluss der Zeit ansehen',it:'Vederlo nel Fiume del tempo'},
  def:{ja:'これは何か',en:'What it is',ko:'이것은 무엇인가',es:'Qué es',fr:'Ce que c\u2019est',zh:'这是什么',zht:'這是什麼',pt:'O que é',de:'Was es ist',it:'Che cos\u2019è'},
  birth:{ja:'誕生',en:'Birth',ko:'탄생',es:'Nacimiento',fr:'Naissance',zh:'诞生',zht:'誕生',pt:'Nascimento',de:'Entstehung',it:'Nascita'},
  mech:{ja:'仕組み',en:'How it works',ko:'仕組み',es:'Cómo funciona',fr:'Comment ça marche',zh:'原理',zht:'原理',pt:'Como funciona',de:'Wie es funktioniert',it:'Come funziona'},
  hist:{ja:'歴史の変化',en:'How it changed',ko:'역사적 변화',es:'Cómo cambió',fr:'Comment ça a changé',zh:'历史变化',zht:'歷史變化',pt:'Como mudou',de:'Wie es sich wandelte',it:'Come è cambiato'},
  view:{ja:'学の視点',en:'Through a discipline',ko:'학문의 시점',es:'Desde una disciplina',fr:'Regard d\u2019une discipline',zh:'学科的视角',zht:'學科的視角',pt:'Pelo olhar de uma disciplina',de:'Aus Sicht einer Disziplin',it:'Con gli occhi di una disciplina'},
  rel:{ja:'関係',en:'Related',ko:'관계',es:'Relacionado',fr:'Liens',zh:'关系',zht:'關係',pt:'Relacionado',de:'Verbunden',it:'Collegamenti'},
  src:{ja:'出典',en:'Sources',ko:'출처',es:'Fuentes',fr:'Sources',zh:'出处',zht:'出處',pt:'Fontes',de:'Quellen',it:'Fonti'},
  credit:{ja:'画像',en:'Image',ko:'이미지',es:'Imagen',fr:'Image',zh:'图片',zht:'圖片',pt:'Imagem',de:'Bild',it:'Immagine'},
  circa:{ja:'約',en:'c.',ko:'약',es:'hacia',fr:'vers',zh:'约',zht:'約',pt:'cerca de',de:'um',it:'circa'},
  chainMatter:{ja:'物質の変わりよう',en:'How Matter Changed',ko:'물질의 변화',es:'Cómo cambió la materia',fr:'Comment la matière a changé',zh:'物质的变化',zht:'物質的變化',pt:'Como a matéria mudou',de:'Wie sich Materie wandelte',it:'Come è cambiata la materia'},
  chainEra:{ja:'時代のカード',en:'Cards of the Eras',ko:'시대의 카드',es:'Fichas de las eras',fr:'Fiches des ères',zh:'时代卡片',zht:'時代卡片',pt:'Cartões das eras',de:'Karten der Ären',it:'Schede delle ere'},
  snap:{ja:'その頃の地球',en:'Earth at that time',ko:'그 무렵의 지구',es:'La Tierra en esa época',fr:'La Terre à cette époque',zh:'那时的地球',zht:'那時的地球',pt:'A Terra naquela época',de:'Die Erde zu jener Zeit',it:'La Terra a quel tempo'},
  facts:{ja:'数字で見る',en:'In numbers',ko:'숫자로 보기',es:'En cifras',fr:'En chiffres',zh:'用数字看',zht:'用數字看',pt:'Em números',de:'In Zahlen',it:'In numeri'},
  take:{ja:'持ち帰り',en:'The takeaway',ko:'핵심 한 줄',es:'La idea clave',fr:'À retenir',zh:'带走的一句话',zht:'帶走的一句話',pt:'A ideia que fica',de:'Zum Mitnehmen',it:'Da portare con sé'},
  cf:{ja:'もし無かったら',en:'What if it had never happened?',ko:'만약 없었다면',es:'¿Y si nunca hubiera ocurrido?',fr:'Et si cela n\u2019était jamais arrivé ?',zh:'如果没有它',zht:'如果沒有它',pt:'E se nunca tivesse acontecido?',de:'Was, wenn es nie geschehen wäre?',it:'E se non fosse mai accaduto?'},
  sc:{ja:'体感換算',en:'In human scale',ko:'체감으로 환산하면',es:'A escala humana',fr:'À l\u2019échelle humaine',zh:'换算成体感',zht:'換算成體感',pt:'Em escala humana',de:'In menschlichem Maßstab',it:'In scala umana'},
  now:{ja:'今も起きている',en:'Still happening now',ko:'지금도 일어나고 있다',es:'Sigue ocurriendo hoy',fr:'Cela se produit encore aujourd\u2019hui',zh:'现在仍在发生',zht:'現在仍在發生',pt:'Ainda acontece hoje',de:'Geschieht noch heute',it:'Accade ancora oggi'},
  terms:{ja:'用語',en:'Terms',ko:'용어',es:'Términos',fr:'Termes',zh:'术语',zht:'術語',pt:'Termos',de:'Begriffe',it:'Termini'},
  map:{ja:'その頃の大陸',en:'The continents then',ko:'그 무렵의 대륙',es:'Los continentes entonces',fr:'Les continents à cette époque',zh:'那时的大陆',zht:'那時的大陸',pt:'Os continentes na época',de:'Die Kontinente damals',it:'I continenti allora'},
  fromRel:{ja:'材料になったもの',en:'What it was made from',ko:'재료가 된 것',es:'De qué se formó',fr:'Ce dont c\u2019est issu',zh:'成为它的材料',zht:'成為它的材料',pt:'Do que se formou',de:'Woraus es entstand',it:'Da cosa si è formato'},
  toRel:{ja:'これが生んだもの',en:'What it gave rise to',ko:'이것이 낳은 것',es:'Lo que dio origen',fr:'Ce que cela a engendré',zh:'它催生的事物',zht:'它催生的事物',pt:'O que ele originou',de:'Was daraus entstand',it:'Cosa ha dato origine'},
  prev:{ja:'前のカード',en:'Previous card',ko:'이전 카드',es:'Ficha anterior',fr:'Fiche précédente',zh:'上一张',zht:'上一張',pt:'Cartão anterior',de:'Vorige Karte',it:'Scheda precedente'},
  next:{ja:'次のカード',en:'Next card',ko:'다음 카드',es:'Ficha siguiente',fr:'Fiche suivante',zh:'下一张',zht:'下一張',pt:'Próximo cartão',de:'Nächste Karte',it:'Scheda successiva'},
  present:{ja:'現在',en:'the present',ko:'현재',es:'el presente',fr:'le présent',zh:'现在',zht:'現在',pt:'o presente',de:'die Gegenwart',it:'il presente'},
  spanSep:{ja:'〜',en:' – ',ko:' ~ ',es:' – ',fr:' – ',zh:' ~ ',zht:' ~ ',pt:' – ',de:' – ',it:' – '},
  durPre:{ja:'約',en:'about ',ko:'약 ',es:'unos ',fr:'environ ',zh:'约',zht:'約',pt:'cerca de ',de:'etwa ',it:'circa '},
  gapTo:{ja:'間隔 ',en:'Gap: ',ko:'간격 ',es:'Intervalo: ',fr:'Écart : ',zh:'间隔 ',zht:'間隔 ',pt:'Intervalo: ',de:'Abstand: ',it:'Intervallo: '},
  tabCards:{ja:'カード',en:'Cards',ko:'카드',es:'Fichas',fr:'Fiches',zh:'卡片',zht:'卡片',pt:'Cartões',de:'Karten',it:'Schede'},
  tabLearn:{ja:'学ぶ',en:'Learn',ko:'학습',es:'Aprender',fr:'Apprendre',zh:'学习',zht:'學習',pt:'Aprender',de:'Lernen',it:'Impara'},
  qScore:{ja:'問 ・ 正解 ',en:' questions · ',ko:'문항 · 정답 ',es:' preguntas · ',fr:' questions · ',zh:' 题 · 答对 ',zht:' 題 · 答對 ',pt:' perguntas · ',de:' Fragen · ',it:' domande · '},
  qNext:{ja:'次の問題',en:'Next question',ko:'다음 문제',es:'Siguiente pregunta',fr:'Question suivante',zh:'下一题',zht:'下一題',pt:'Próxima pergunta',de:'Nächste Frage',it:'Prossima domanda'},
  qRight:{ja:'正解。',en:'Correct. ',ko:'정답입니다. ',es:'Correcto. ',fr:'Exact. ',zh:'答对了。',zht:'答對了。',pt:'Correto. ',de:'Richtig. ',it:'Esatto. '},
  qWrong:{ja:'不正解。正解は ',en:'Not quite. The answer is ',ko:'아쉽습니다. 정답은 ',es:'No exactamente. La respuesta es ',fr:'Pas tout à fait. La réponse est ',zh:'不对。正确答案是 ',zht:'不對。正確答案是 ',pt:'Não exatamente. A resposta é ',de:'Nicht ganz. Die Antwort ist ',it:'Non proprio. La risposta è '},
  qOlder:{ja:'どっちが古い？',en:'Which is older?',ko:'어느 쪽이 더 오래됐을까요?',es:'¿Cuál es más antiguo?',fr:'Lequel est le plus ancien ?',zh:'哪个更古老？',zht:'哪個更古老？',pt:'Qual é mais antigo?',de:'Was ist älter?',it:'Qual è più antico?'},
  qNext1:{ja:'{a} の次に起きたのは？',en:'What came right after {a}?',ko:'{a} 다음에 일어난 것은?',es:'¿Qué vino justo después de {a}?',fr:'Qu\u2019est-ce qui est venu juste après {a} ?',zh:'在{a}之后紧接着发生的是？',zht:'在{a}之後緊接著發生的是？',pt:'O que veio logo depois de {a}?',de:'Was kam direkt nach {a}?',it:'Cosa venne subito dopo {a}?'},
  qNum:{ja:'{c} について：{k} は？',en:'About {c}: what was {k}?',ko:'{c}에 대해: {k}은(는)?',es:'Sobre {c}: ¿cuánto era {k}?',fr:'À propos de {c} : que valait {k} ?',zh:'关于{c}：{k}是？',zht:'關於{c}：{k}是？',pt:'Sobre {c}: qual era {k}?',de:'Zu {c}: Wie war {k}?',it:'Su {c}: quant\u2019era {k}?'},
  qTerm:{ja:'「{t}」とは？',en:'What does “{t}” mean?',ko:'‘{t}’이란?',es:'¿Qué significa «{t}»?',fr:'Que signifie « {t} » ?',zh:'「{t}」是什么意思？',zht:'「{t}」是什麼意思？',pt:'O que significa “{t}”?',de:'Was bedeutet „{t}“?',it:'Cosa significa «{t}»?'}};
function tx(d){ return d[lang] || d.en || d.ja; }
function bt(d){ return d[lang] || d.en || d.ja; }

/* ===== 年代フォーマット（本文言語で） ===== */
var NOW = 2026;
function num(v){ return parseFloat(v.toFixed(2)).toLocaleString('en-US'); }
function fmtAgeOf(born){
  var age = NOW - born;
  if (blang() === 'ja'){
    if (age >= 1e8) return num(age / 1e8) + '億年前';
    if (age >= 1e4) return num(age / 1e4) + '万年前';
    if (age >= 100) return Math.round(age).toLocaleString('en-US') + '年前';
    return age + '年前';
  }
  if (age >= 1e9) return num(age / 1e9) + ' billion years ago';
  if (age >= 1e6) return num(age / 1e6) + ' million years ago';
  if (age >= 100) return Math.round(age).toLocaleString('en-US') + ' years ago';
  return age + ' years ago';
}
function ageLabel(r){
  var s = fmtAgeOf(r.born);
  return r.circa ? tx(T.circa) + (blang() === 'ja' ? '' : ' ') + s : s;
}
/* 間隔・期間の体感フォーマット（A4/B3） */
function fmtSpan(years){
  if (blang() === 'ja'){
    if (years >= 1e8) return num(years / 1e8) + '億年';
    if (years >= 1e7) return num(years / 1e7) + '千万年';
    if (years >= 1e4) return num(years / 1e4) + '万年';
    if (years >= 100) return Math.round(years).toLocaleString('en-US') + '年';
    return years + '年';
  }
  if (years >= 1e9) return num(years / 1e9) + ' billion years';
  if (years >= 1e6) return num(years / 1e6) + ' million years';
  if (years >= 100) return Math.round(years).toLocaleString('en-US') + ' years';
  return years + ' years';
}
function fmtAgeShort(born){
  if (born >= NOW - 1) return tx(T.present);
  var age = NOW - born;
  if (age >= 1e6) age = Math.round(age / 10000) * 10000; // 2026年分の端数を消す
  if (blang() === 'ja'){
    if (age >= 1e8) return num(age / 1e8) + '億年前';
    if (age >= 1e4) return num(age / 1e4) + '万年前';
    return Math.round(age).toLocaleString('en-US') + '年前';
  }
  if (age >= 1e9) return num(age / 1e9) + ' billion years ago';
  if (age >= 1e6) return num(age / 1e6) + ' million years ago';
  return Math.round(age).toLocaleString('en-US') + ' years ago';
}

/* ===== データ ===== */
var DATA = (window.EARTH_DATA && window.EARTH_DATA.records) || [];
var byId = {};
DATA.forEach(function(r){ byId[r.id] = r; });
function sorted(chain){
  return DATA.filter(function(r){ return r.chain === chain; }).sort(function(a, b){ return a.born - b.born; });
}

/* ===== 壁 ===== */
function tile(r, idx, total){
  var b = document.createElement('button');
  b.className = 'tile';
  b.setAttribute('aria-label', bt(r.title));
  var ph = document.createElement('div'); ph.className = 'ph';
  if (r.img){
    var im = document.createElement('img');
    im.src = 'img/' + r.img; im.alt = bt(r.title); im.loading = 'lazy';
    im.addEventListener('error', function(){
      ph.innerHTML = '';
      var ni = document.createElement('div'); ni.className = 'noimg'; ni.textContent = bt(r.title);
      ph.appendChild(ni);
    });
    ph.appendChild(im);
  } else {
    var ni = document.createElement('div'); ni.className = 'noimg'; ni.textContent = bt(r.title);
    ph.appendChild(ni);
  }
  var txw = document.createElement('div'); txw.className = 'tx';
  var chips = document.createElement('div'); chips.className = 'chips';
  var ag = document.createElement('span'); ag.className = 'age'; ag.textContent = ageLabel(r);
  chips.appendChild(ag);
  if (r.key){ var kc = document.createElement('span'); kc.className = 'key'; kc.textContent = bt(r.key); chips.appendChild(kc); }
  var pos = document.createElement('span'); pos.className = 'pos';
  pos.textContent = tx(r.chain === 'matter' ? T.chainMatter : T.chainEra) + ' ' + (idx + 1) + '/' + total;
  chips.appendChild(pos);
  var tt = document.createElement('div'); tt.className = 'tt'; tt.textContent = bt(r.title);
  txw.appendChild(chips); txw.appendChild(tt);
  if (r.hook){ var hk = document.createElement('div'); hk.className = 'hook'; hk.textContent = bt(r.hook); txw.appendChild(hk); }
  b.appendChild(ph); b.appendChild(txw);
  b.addEventListener('click', function(){
    var thumb = ph.querySelector('img');
    if (window.LayerPhotoExpand && thumb){
      window.LayerPhotoExpand.expand(thumb, function(){ openCard(r.id, true); }, { target: '#d-img' });
    } else {
      openCard(r.id, true);
    }
  });
  return b;
}
function gapDiv(prev, cur){
  var g = document.createElement('div'); g.className = 'gap';
  var d = cur.born - prev.born;
  g.textContent = '← ' + tx(T.gapTo) + fmtSpan(d);
  return g;
}
function gapLink(prev, cur){
  var g = document.createElement('div'); g.className = 'gaplink';
  var d = cur.born - prev.born;
  g.textContent = '← ' + tx(T.gapTo) + fmtSpan(d);
  return g;
}
/* 壁のレイアウト：タイルを複数列グリッドに流し、間隔デバイダは
   行境界に来るものは全幅行（.gap）、同じ行で隣り合う間は溝の小ピル（.gaplink）にする。
   全幅デバイダを全カード間に挟むと自動配置で1列に潰れるため、この2形に分ける。
   デバイダの文言は両形とも同一で、情報量は変わらない。 */
var wallLists = {};
function buildWall(){
  [['wallA', 'matter', 'cntA'], ['wallB', 'era', 'cntB']].forEach(function(cfg){
    var w = document.getElementById(cfg[0]); w.innerHTML = '';
    var list = sorted(cfg[1]);
    wallLists[cfg[0]] = list;
    list.forEach(function(r, i){ w.appendChild(tile(r, i, list.length)); });
    document.getElementById(cfg[2]).textContent = list.length;
  });
  requestLayoutWalls();
}
function layoutWall(w, list){
  if (!w || !list || list.length < 2 || !w.clientWidth) return;
  Array.prototype.forEach.call(w.querySelectorAll('.gap,.gaplink'), function(el){ el.remove(); });
  var tiles = Array.prototype.slice.call(w.querySelectorAll('.tile'));
  if (tiles.length !== list.length) return;
  var top0 = tiles[0].offsetTop, cols = 0;
  while (cols < tiles.length && tiles[cols].offsetTop === top0) cols++;
  if (cols < 1) cols = 1;
  var i;
  for (i = list.length - 1; i > 0; i--){
    if (i % cols === 0) w.insertBefore(gapDiv(list[i - 1], list[i]), tiles[i]);
  }
  for (i = 1; i < list.length; i++){
    if (i % cols === 0) continue;
    var p = gapLink(list[i - 1], list[i]);
    p.style.visibility = 'hidden';
    w.appendChild(p);
    var prev = tiles[i - 1], cur = tiles[i];
    var x = (prev.offsetLeft + prev.offsetWidth + cur.offsetLeft) / 2 - p.offsetWidth / 2;
    var y = (prev.offsetTop + prev.offsetHeight / 2 + cur.offsetTop + cur.offsetHeight / 2) / 2 - p.offsetHeight / 2;
    p.style.left = Math.round(x) + 'px';
    p.style.top = Math.round(y) + 'px';
    p.style.visibility = '';
  }
}
function layoutWalls(){
  layoutWall(document.getElementById('wallA'), wallLists.wallA);
  layoutWall(document.getElementById('wallB'), wallLists.wallB);
}
var layoutRaf = null;
function requestLayoutWalls(){
  if (layoutRaf) cancelAnimationFrame(layoutRaf);
  layoutRaf = requestAnimationFrame(function(){ layoutRaf = null; layoutWalls(); });
}
window.addEventListener('resize', requestLayoutWalls);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layoutWalls(); });

/* ===== 詳細（履歴スタック＋戻るボタン） ===== */
var stack = [];
var detail = document.getElementById('detail');
function blk(label, text){
  if (!text) return null;
  var s = document.createElement('section'); s.className = 'blk';
  var h = document.createElement('h3'); h.textContent = label;
  var p = document.createElement('p'); p.textContent = text;
  s.appendChild(h); s.appendChild(p);
  return s;
}
function openCard(id, push){
  var r = byId[id];
  if (!r) return;
  if (push && stack.length && stack[stack.length - 1] !== id) stack.push(id);
  if (!stack.length) stack.push(id);
  document.getElementById('btnBack').hidden = stack.length <= 1;
  var hero = document.getElementById('d-hero');
  if (r.img){
    hero.hidden = false;
    var im = document.getElementById('d-img');
    im.onerror = function(){ hero.hidden = true; };
    im.src = 'img/' + r.img; im.alt = bt(r.title);
    var cr = document.getElementById('d-credit');
    cr.textContent = '';
    if (r.credit){
      cr.appendChild(document.createTextNode(tx(T.credit) + ': ' + r.credit + ' '));
      if (r.creditUrl){
        var a = document.createElement('a');
        a.href = r.creditUrl; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '(Wikimedia Commons)';
        cr.appendChild(a);
      }
    }
  } else hero.hidden = true;
  document.getElementById('d-title').textContent = bt(r.title);
  document.getElementById('d-age').textContent = ageLabel(r);
  // B3：時代の区間と期間
  var sp = document.getElementById('d-span');
  if (r.chain === 'era' && typeof r.spanEnd === 'number'){
    sp.hidden = false;
    var dur = r.spanEnd - r.born;
    sp.textContent = fmtAgeShort(r.born) + tx(T.spanSep) + fmtAgeShort(r.spanEnd) +
      (dur >= 100000 ? ' ・ ' + tx(T.durPre) + fmtSpan(dur) : '') +
      (r.spanNote ? '（' + bt(r.spanNote) + '）' : '');
  } else sp.hidden = true;
  document.getElementById('d-chain').textContent = tx(r.chain === 'matter' ? T.chainMatter : T.chainEra);
  // B4：持ち帰り
  var tk = document.getElementById('d-take');
  if (r.take){ tk.hidden = false; tk.textContent = bt(r.take); } else tk.hidden = true;
  var blocks = document.getElementById('d-blocks');
  blocks.innerHTML = '';
  var el;
  el = blk(tx(T.def), bt(r.def)); if (el) blocks.appendChild(el);
  // B1/B2：数値テーブル
  var rows = r.chain === 'era' ? r.snap : r.facts;
  if (rows && rows.length){
    var fs = document.createElement('section'); fs.className = 'blk';
    var fh = document.createElement('h3'); fh.textContent = tx(r.chain === 'era' ? T.snap : T.facts);
    var tb = document.createElement('table'); tb.className = 'facts';
    rows.forEach(function(row){
      var tr = document.createElement('tr');
      var th = document.createElement('th'); th.textContent = bt(row.label);
      var td = document.createElement('td');
      var fv = document.createElement('span'); fv.className = 'fv'; fv.textContent = bt(row.value);
      td.appendChild(fv);
      if (row.note){ var fn = document.createElement('span'); fn.className = 'fn'; fn.textContent = bt(row.note); td.appendChild(fn); }
      tr.appendChild(th); tr.appendChild(td); tb.appendChild(tr);
    });
    fs.appendChild(fh); fs.appendChild(tb); blocks.appendChild(fs);
  }
  el = blk(tx(T.birth), bt(r.birth)); if (el) blocks.appendChild(el);
  el = blk(tx(T.mech), bt(r.mech)); if (el) blocks.appendChild(el);
  el = blk(tx(T.hist), bt(r.hist)); if (el) blocks.appendChild(el);
  // B7：視点（主＋副、学問名チップ）
  function viewBlk(disc, text){
    if (!text) return;
    var s = document.createElement('section'); s.className = 'blk';
    var h = document.createElement('h3'); h.textContent = tx(T.view);
    s.appendChild(h);
    if (disc){ var dc = document.createElement('span'); dc.className = 'dchip'; dc.textContent = bt(disc); s.appendChild(dc); }
    var p = document.createElement('p'); p.textContent = text;
    s.appendChild(p); blocks.appendChild(s);
  }
  viewBlk(r.viewD, bt(r.view));
  if (r.view2) viewBlk(r.view2.d, bt(r.view2.t));
  // B5/B6/B10
  el = blk(tx(T.cf), r.cf ? bt(r.cf) : null); if (el) blocks.appendChild(el);
  el = blk(tx(T.sc), r.sc ? bt(r.sc) : null); if (el) blocks.appendChild(el);
  el = blk(tx(T.now), r.now ? bt(r.now) : null); if (el) blocks.appendChild(el);
  // B11：用語
  if (r.terms && r.terms.length){
    var ts = document.createElement('section'); ts.className = 'blk';
    var th3 = document.createElement('h3'); th3.textContent = tx(T.terms);
    var ul = document.createElement('ul'); ul.className = 'terms';
    r.terms.forEach(function(tm){
      var li = document.createElement('li');
      var bb = document.createElement('b'); bb.textContent = bt(tm.t);
      var ss = document.createElement('span'); ss.textContent = ' — ' + bt(tm.d);
      li.appendChild(bb); li.appendChild(ss); ul.appendChild(li);
    });
    ts.appendChild(th3); ts.appendChild(ul); blocks.appendChild(ts);
  }
  // C2：その頃の大陸
  if (r.map){
    var mf = document.createElement('section'); mf.className = 'blk mapfig';
    var mh = document.createElement('h3'); mh.textContent = tx(T.map);
    var mi = document.createElement('img'); mi.src = 'img/' + r.map.file; mi.alt = tx(T.map); mi.loading = 'lazy';
    mi.addEventListener('error', function(){ mf.hidden = true; });
    var mc = document.createElement('div'); mc.className = 'credit';
    mc.appendChild(document.createTextNode(tx(T.credit) + ': ' + (r.map.credit || '') + (r.map.license ? ' (' + r.map.license + ') ' : ' ') + (r.map.note ? bt(r.map.note) + ' ' : '')));
    if (r.map.source){
      var ma = document.createElement('a'); ma.href = r.map.source; ma.target = '_blank'; ma.rel = 'noopener'; ma.textContent = '(Wikimedia Commons)';
      mc.appendChild(ma);
    }
    mf.appendChild(mh); mf.appendChild(mi); mf.appendChild(mc); blocks.appendChild(mf);
  }
  // B8：関係（方向ラベルつき）
  if (r.rel && r.rel.length){
    var s = document.createElement('section'); s.className = 'blk';
    var h = document.createElement('h3'); h.textContent = tx(T.rel);
    s.appendChild(h);
    function relChip(t){
      var c = document.createElement('button'); c.className = 'relchip';
      c.appendChild(document.createTextNode(bt(t.title)));
      var ra = document.createElement('span'); ra.className = 'ra'; ra.textContent = ageLabel(t);
      c.appendChild(ra);
      c.addEventListener('click', function(){ openCard(t.id, true); detail.scrollTop = 0; });
      return c;
    }
    [['from', tx(T.fromRel)], ['to', tx(T.toRel)]].forEach(function(g){
      var mem = r.rel.map(function(rid){ return byId[rid]; }).filter(function(t){
        return t && (g[0] === 'from' ? t.born <= r.born && t.id !== r.id : t.born > r.born);
      });
      if (!mem.length) return;
      var gl = document.createElement('div'); gl.className = 'relgrouplabel'; gl.textContent = g[1];
      var chips = document.createElement('div'); chips.className = 'relchips';
      mem.forEach(function(t){ chips.appendChild(relChip(t)); });
      s.appendChild(gl); s.appendChild(chips);
    });
    var rv = document.createElement('button'); rv.className = 'relchip';
    rv.textContent = tx(T.river);
    rv.addEventListener('click', function(){ location.href = '../timeline/'; });
    var rvw = document.createElement('div'); rvw.className = 'relchips'; rvw.style.marginTop = '10px';
    rvw.appendChild(rv); s.appendChild(rvw);
    blocks.appendChild(s);
  }
  // B8：前後ナビ（同連鎖）
  (function(){
    var list = sorted(r.chain);
    var i = list.findIndex(function(x){ return x.id === r.id; });
    var row = document.createElement('div'); row.className = 'navrow';
    function navBtn(t, label, cls){
      var b = document.createElement('button'); b.className = 'navbtn ' + cls;
      var nl = document.createElement('span'); nl.className = 'nl'; nl.textContent = label;
      b.appendChild(nl);
      b.appendChild(document.createTextNode(t ? bt(t.title) : '—'));
      if (!t) b.disabled = true;
      else b.addEventListener('click', function(){ openCard(t.id, true); detail.scrollTop = 0; });
      return b;
    }
    row.appendChild(navBtn(i > 0 ? list[i - 1] : null, '← ' + tx(T.prev), 'prev'));
    row.appendChild(navBtn(i < list.length - 1 ? list[i + 1] : null, tx(T.next) + ' →', 'next'));
    blocks.appendChild(row);
  })();
  // 出典
  if (r.src && r.src.length){
    var s2 = document.createElement('section'); s2.className = 'blk';
    var h2 = document.createElement('h3'); h2.textContent = tx(T.src);
    var dv = document.createElement('div'); dv.className = 'srclinks';
    r.src.forEach(function(sx){
      var a = document.createElement('a');
      a.href = sx.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = sx.label;
      dv.appendChild(a); dv.appendChild(document.createElement('br'));
    });
    s2.appendChild(h2); s2.appendChild(dv);
    blocks.appendChild(s2);
  }
  detail.hidden = false;
  detail.scrollTop = 0;
  document.body.style.overflow = 'hidden';
  try { history.replaceState(null, '', '?card=' + id + (lang !== 'ja' ? '&lang=' + lang : '')); } catch(e){}
}
function closeDetail(){
  stack = [];
  detail.hidden = true;
  document.body.style.overflow = '';
  try { history.replaceState(null, '', location.pathname + (lang !== 'ja' ? '?lang=' + lang : '')); } catch(e){}
}
document.getElementById('btnClose').addEventListener('click', closeDetail);
document.getElementById('btnBack').addEventListener('click', function(){
  if (stack.length > 1){ stack.pop(); openCard(stack[stack.length - 1], false); }
});

/* ===== C3：学ぶ（機械生成クイズ） ===== */
var qState = { n: 0, right: 0, cur: null };
function shuffle(a){ for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pick(arr){ return arr[Math.floor(Math.random() * arr.length)]; }
function genQuestion(){
  var kinds = ['older', 'next', 'num', 'term'];
  var kind = pick(kinds);
  if (kind === 'older'){
    var a = pick(DATA), b = pick(DATA);
    if (a.id === b.id || a.born === b.born) return genQuestion();
    return { kind: tx(T.qOlder), text: bt(a.title) + ' / ' + bt(b.title),
      opts: [bt(a.title), bt(b.title)], ans: a.born < b.born ? 0 : 1,
      why: ageLabel(a) + ' ・ ' + ageLabel(b) };
  }
  if (kind === 'next'){
    var chains = ['matter', 'era'];
    var list = sorted(pick(chains));
    var i = Math.floor(Math.random() * (list.length - 1));
    var cur = list[i], nxt = list[i + 1];
    var others = shuffle(DATA.filter(function(r){ return r.chain === cur.chain && r.id !== cur.id && r.id !== nxt.id; }).slice(0, 2));
    var opts = shuffle([nxt].concat(others));
    return { kind: tx(cur.chain === 'matter' ? T.chainMatter : T.chainEra), text: tx(T.qNext1).replace('{a}', bt(cur.title)),
      opts: opts.map(function(r){ return bt(r.title); }), ans: opts.indexOf(nxt),
      why: bt(nxt.title) + '（' + ageLabel(nxt) + '）' };
  }
  if (kind === 'num'){
    var withNums = DATA.filter(function(r){ var rows = r.chain === 'era' ? r.snap : r.facts; return rows && rows.length; });
    if (!withNums.length) return genQuestion();
    var c = pick(withNums);
    var rows = c.chain === 'era' ? c.snap : c.facts;
    var row = pick(rows);
    var m = String(bt(row.value)).match(/[\d][\d,\.]*\s*[^\d\s]*/);
    var base = m ? m[0] : row.value;
    function variant(f){
      var mm = base.match(/([\d][\d,\.]*)(.*)/);
      if (!mm) return base;
      var v = parseFloat(mm[1].replace(/,/g, '')) * f;
      var vs = v >= 100 ? Math.round(v).toLocaleString('en-US') : String(parseFloat(v.toFixed(1)));
      return vs + mm[2];
    }
    var opts = shuffle([base, variant(0.5), variant(2), variant(4)]);
    return { kind: tx(c.chain === 'era' ? T.snap : T.facts),
      text: tx(T.qNum).replace('{c}', bt(c.title)).replace('{k}', bt(row.label)),
      opts: opts, ans: opts.indexOf(base),
      why: bt(row.label) + ' = ' + bt(row.value) + (row.note ? '（' + bt(row.note) + '）' : '') };
  }
  // term
  var withTerms = DATA.filter(function(r){ return r.terms && r.terms.length; });
  if (!withTerms.length) return genQuestion();
  var cc = pick(withTerms), tm = pick(cc.terms);
  var pool = [];
  DATA.forEach(function(r){ (r.terms || []).forEach(function(x){ if (x.t.en !== tm.t.en) pool.push(x); }); });
  var distract = shuffle(pool).slice(0, 3);
  var o = shuffle([tm].concat(distract));
  return { kind: tx(T.terms), text: tx(T.qTerm).replace('{t}', bt(tm.t)),
    opts: o.map(function(x){ return bt(x.d); }), ans: o.indexOf(tm),
    why: bt(tm.t) + ' — ' + bt(tm.d) };
}
function renderQuestion(){
  var q = genQuestion();
  qState.cur = q;
  document.getElementById('qKind').textContent = q.kind;
  document.getElementById('qText').textContent = q.text;
  document.getElementById('quizMeta').textContent = (qState.n + 1) + tx(T.qScore) + qState.right;
  var box = document.getElementById('qOpts'); box.innerHTML = '';
  document.getElementById('qFeed').textContent = '';
  document.getElementById('qNext').hidden = true;
  q.opts.forEach(function(o, i){
    var b = document.createElement('button'); b.className = 'qopt'; b.textContent = o;
    b.addEventListener('click', function(){
      qState.n++;
      var right = i === q.ans;
      if (right) qState.right++;
      Array.prototype.forEach.call(box.children, function(c, j){
        c.disabled = true;
        if (j === q.ans) c.classList.add('right');
        else if (j === i) c.classList.add('wrong');
      });
      document.getElementById('qFeed').textContent = (right ? tx(T.qRight) : tx(T.qWrong) + '「' + q.opts[q.ans] + '」。 ') + q.why;
      var nx = document.getElementById('qNext');
      nx.textContent = tx(T.qNext); nx.hidden = false;
      document.getElementById('quizMeta').textContent = qState.n + tx(T.qScore) + qState.right;
    });
    box.appendChild(b);
  });
}
document.getElementById('qNext').addEventListener('click', renderQuestion);
var tabCards = document.getElementById('tabCards'), tabLearn = document.getElementById('tabLearn');
function showLearn(on){
  document.getElementById('cardsView').hidden = on;
  document.getElementById('learn').hidden = !on;
  tabCards.classList.toggle('on', !on);
  tabLearn.classList.toggle('on', on);
  if (on && !qState.cur) renderQuestion();
  if (!on) requestLayoutWalls();
}
tabCards.addEventListener('click', function(){ showLearn(false); });
tabLearn.addEventListener('click', function(){ showLearn(true); });

/* ===== 言語 ===== */
var langSel = document.getElementById('langSel');
langSel.value = lang;
function applyLang(){
  document.documentElement.lang = lang === 'zht' ? 'zh-Hant' : lang;
  document.getElementById('t-title').textContent = tx(T.title);
  document.getElementById('t-sub').textContent = tx(T.sub);
  document.getElementById('t-intro').innerHTML = '';
  document.getElementById('t-intro').appendChild(document.createTextNode(tx(T.intro) + ' '));
  var a = document.createElement('a'); a.href = '../timeline/'; a.textContent = tx(T.river);
  document.getElementById('t-intro').appendChild(a);
  document.getElementById('t-secA').textContent = tx(T.secA);
  document.getElementById('t-noteA').textContent = tx(T.noteA);
  document.getElementById('t-secB').textContent = tx(T.secB);
  document.getElementById('t-noteB').textContent = tx(T.noteB);
  document.getElementById('t-foot').textContent = tx(T.foot);
  document.getElementById('btnBack').textContent = tx(T.back);
  document.getElementById('btnClose').textContent = tx(T.close);
  tabCards.textContent = tx(T.tabCards);
  tabLearn.textContent = tx(T.tabLearn);
  document.title = tx(T.title) + ' | Christopher Studio';
  buildWall();
  qState.cur = null;
  if (!document.getElementById('learn').hidden) renderQuestion();
  if (!detail.hidden && stack.length) openCard(stack[stack.length - 1], false);
}
langSel.addEventListener('change', function(){ lang = langSel.value; applyLang(); });

applyLang();
/* ディープリンク：?card=<id> で詳細を直接開く */
try {
  var cid = new URLSearchParams(location.search).get('card');
  if (cid && byId[cid]) openCard(cid, true);
} catch(e){}

/* ===== LayerLanding: named-return mount (lane G, DC-E9) =====
 * EARTH custom: the room rewrites the URL to '?card=<id>' when a
 * card opens (app.js replaceState), which would erase the ret/from
 * params before this block reads them. build.cjs prepends a
 * one-line capture of the original query string at the very top
 * of app.js (window.__LL_EARTH_QS__); restore it here before
 * mounting so the shared helper sees the arrival params. */
(function () {
  'use strict';
  function go() {
    if (!window.LayerLanding) return;
    try {
      var qs = window.__LL_EARTH_QS__ || '';
      if (/[?&](ret|from)=/.test(qs) && !/[?&](ret|from)=/.test(location.search)) {
        history.replaceState(null, '', location.pathname + qs + location.hash);
      }
    } catch (e) {}
    window.LayerLanding.mountReturn({ roomName: 'EARTH', roomTopUrl: './', fallback: 'room', onlyWhenParams: true });
  }
  function withHelper(fn) {
    if (window.LayerLanding) { fn(); return; }
    var s = document.createElement('script');
    s.src = '../shared/landing.js';
    s.onload = fn;
    s.onerror = function () {};
    (document.head || document.documentElement).appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { withHelper(go); });
  else withHelper(go);
})();
