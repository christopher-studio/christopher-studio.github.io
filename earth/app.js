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
  chainEra:{ja:'時代のカード',en:'Cards of the Eras',ko:'시대의 카드',es:'Fichas de las eras',fr:'Fiches des ères',zh:'时代卡片',zht:'時代卡片',pt:'Cartões das eras',de:'Karten der Ären',it:'Schede delle ere'}
};
function tx(d){ return d[lang] || d.en || d.ja; }
function bt(d){ return d[blang()] || d.en || d.ja; }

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

/* ===== データ ===== */
var DATA = (window.EARTH_DATA && window.EARTH_DATA.records) || [];
var byId = {};
DATA.forEach(function(r){ byId[r.id] = r; });
function sorted(chain){
  return DATA.filter(function(r){ return r.chain === chain; }).sort(function(a, b){ return a.born - b.born; });
}

/* ===== 壁 ===== */
function tile(r){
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
  var ag = document.createElement('span'); ag.className = 'age'; ag.textContent = ageLabel(r);
  var tt = document.createElement('div'); tt.className = 'tt'; tt.textContent = bt(r.title);
  txw.appendChild(ag); txw.appendChild(tt);
  b.appendChild(ph); b.appendChild(txw);
  b.addEventListener('click', function(){ openCard(r.id, true); });
  return b;
}
function buildWall(){
  var wA = document.getElementById('wallA'); wA.innerHTML = '';
  sorted('matter').forEach(function(r){ wA.appendChild(tile(r)); });
  var wB = document.getElementById('wallB'); wB.innerHTML = '';
  sorted('era').forEach(function(r){ wB.appendChild(tile(r)); });
  document.getElementById('cntA').textContent = sorted('matter').length;
  document.getElementById('cntB').textContent = sorted('era').length;
}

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
  document.getElementById('d-chain').textContent = tx(r.chain === 'matter' ? T.chainMatter : T.chainEra);
  var blocks = document.getElementById('d-blocks');
  blocks.innerHTML = '';
  var seq = [
    [tx(T.def), bt(r.def)], [tx(T.birth), bt(r.birth)], [tx(T.mech), bt(r.mech)],
    [tx(T.hist), bt(r.hist)], [tx(T.view), bt(r.view)]
  ];
  seq.forEach(function(pair){ var el = blk(pair[0], pair[1]); if (el) blocks.appendChild(el); });
  // 関係
  if (r.rel && r.rel.length){
    var s = document.createElement('section'); s.className = 'blk';
    var h = document.createElement('h3'); h.textContent = tx(T.rel);
    var chips = document.createElement('div'); chips.className = 'relchips';
    r.rel.forEach(function(rid){
      var t = byId[rid]; if (!t) return;
      var c = document.createElement('button'); c.className = 'relchip';
      c.appendChild(document.createTextNode(bt(t.title)));
      var ra = document.createElement('span'); ra.className = 'ra'; ra.textContent = ageLabel(t);
      c.appendChild(ra);
      c.addEventListener('click', function(){ openCard(rid, true); detail.scrollTop = 0; });
      chips.appendChild(c);
    });
    var rv = document.createElement('button'); rv.className = 'relchip';
    rv.textContent = tx(T.river);
    rv.addEventListener('click', function(){ location.href = '../timeline/'; });
    chips.appendChild(rv);
    s.appendChild(h); s.appendChild(chips);
    blocks.appendChild(s);
  }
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
  document.title = tx(T.title) + ' | Christopher Studio';
  buildWall();
  if (!detail.hidden && stack.length) openCard(stack[stack.length - 1], false);
}
langSel.addEventListener('change', function(){ lang = langSel.value; applyLang(); });

applyLang();
/* ディープリンク：?card=<id> で詳細を直接開く */
try {
  var cid = new URLSearchParams(location.search).get('card');
  if (cid && byId[cid]) openCard(cid, true);
} catch(e){}

/* ディープリンクの節スクロール (2026-12-24): &sec=birth（時間の川の地球カード等、
   出どころが「誕生」の節のリンク）では、詳細を開いた直後に「誕生」の節へ
   1回だけスクロールする。その後の利用者のスクロールは奪わない。 */
(function () {
  var sec = null;
  try { sec = new URLSearchParams(location.search).get('sec'); } catch (e) {}
  if (sec !== 'birth') return;
    function landOn(el) {
    var p = el, sc = null;
    while (p && p !== document.body) { var cs = getComputedStyle(p); if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && p.scrollHeight > p.clientHeight) { sc = p; break; } p = p.parentElement; }
    var r = el.getBoundingClientRect();
    if (sc) sc.scrollTop += r.top - 12; else window.scrollBy(0, r.top - 12);
  }
  var n = 0, t = setInterval(function () {
    n++;
    try {
      var label = tx(T.birth);
      var blks = document.querySelectorAll('#d-blocks .blk');
      for (var i = 0; i < blks.length; i++) {
        var h = blks[i].querySelector('h3');
        if (h && h.textContent.trim() === label) {
          var el = blks[i];
          /* re-assert during the short landing window until the section
             sits stably in view; then stop forever */
          var r = el.getBoundingClientRect();
          if (r.top >= -40 && r.top < innerHeight * 0.75 && r.bottom > 0 && n > 3) { clearInterval(t); return; }
          landOn(el);
          return;
        }
      }
    } catch (e) {}
    if (n > 60) clearInterval(t);
  }, 400);
})();
