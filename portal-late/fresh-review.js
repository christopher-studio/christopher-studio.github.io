
/* ===== portal fresh-review 2026-12-21 (P-01..P-12) =====
 * Additive runtime. Everything here reads real stock (the portal
 * index, the DOM's own door cards, this device's saved room data)
 * and degrades silently when a source is absent. */
(function(){
'use strict';
var LANGS={ja:'日本語',en:'English',ko:'한국어',es:'Español',fr:'Français',zh:'中文',zht:'繁體中文',pt:'Português',de:'Deutsch',it:'Italiano'};
var CC2LANG={JP:'ja',KR:'ko',CN:'zh',TW:'zht',HK:'zht',US:'en',CA:'en',GB:'en',AU:'en',ES:'es',MX:'es',AR:'es',FR:'fr',BR:'pt',PT:'pt',DE:'de',AT:'de',CH:'de',IT:'it'};
var CCNAME={JP:'Japan',CA:'Canada',US:'United States',KR:'Korea',CN:'China',TW:'Taiwan',GB:'United Kingdom',AU:'Australia',FR:'France',DE:'Germany',ES:'Spain',MX:'Mexico',BR:'Brazil',PT:'Portugal',IT:'Italy',IN:'India',NZ:'New Zealand'};
var S={
 roomsNow:{ja:'いま開いている部屋',en:'Rooms now open',ko:'지금 열려 있는 방',es:'Salas abiertas ahora',fr:'Salles ouvertes',zh:'现在开放的房间',zht:'現在開放的房間',pt:'Salas abertas agora',de:'Jetzt geöffnete Räume',it:'Stanze aperte ora'},
 play:{ja:'遊ぶ',en:'Play',ko:'놀다',es:'Jugar',fr:'Jouer',zh:'玩',zht:'玩',pt:'Jogar',de:'Spielen',it:'Giocare'},
 playS:{ja:'ARCADE — 30秒で1ゲーム',en:'ARCADE — a game in 30 seconds',ko:'ARCADE — 30초 게임',es:'ARCADE — un juego en 30 s',fr:'ARCADE — un jeu en 30 s',zh:'ARCADE — 30秒一局',zht:'ARCADE — 30秒一局',pt:'ARCADE — um jogo em 30 s',de:'ARCADE — ein Spiel in 30 s',it:'ARCADE — un gioco in 30 s'},
 know:{ja:'知る',en:'Learn',ko:'알다',es:'Aprender',fr:'Découvrir',zh:'学',zht:'學',pt:'Aprender',de:'Entdecken',it:'Scoprire'},
 knowS:{ja:'BRAIN — 1件3分で読める',en:'BRAIN — one idea in ~3 minutes',ko:'BRAIN — 한 가지 아이디어, 약 3분',es:'BRAIN — una idea en ~3 minutos',fr:'BRAIN — une idée en ~3 minutes',zh:'BRAIN — 一个想法，约3分钟',zht:'BRAIN — 一個想法，約3分鐘',pt:'BRAIN — uma ideia em ~3 minutos',de:'BRAIN — eine Idee in ~3 Minuten',it:'BRAIN — un\u2019idea in ~3 minuti'},
 look:{ja:'調べる',en:'Look up',ko:'찾다',es:'Buscar',fr:'Chercher',zh:'查',zht:'查',pt:'Procurar',de:'Nachschlagen',it:'Cercare'},
 lookS:{ja:'全室検索 — 映画・薬・銘柄まで',en:'Search every room — films, medicines, brands',ko:'전실 검색 — 영화·약·銘柄까지',es:'Busca en todo — películas, medicinas, marcas',fr:'Recherche partout — films, médicaments, marques',zh:'全室搜索 — 电影·药品·品牌',zht:'全室搜尋 — 電影·藥品·品牌',pt:'Busca em tudo — filmes, remédios, marcas',de:'Alle Räume — Filme, Arzneien, Marken',it:'Cerca ovunque — film, farmaci, marche'},
 todayShelf:{ja:'今日の棚',en:'TODAY\u2019S SHELF',ko:'오늘의 선반',es:'ESTANTE DE HOY',fr:'ÉTAGÈRE DU JOUR',zh:'今日货架',zht:'今日貨架',pt:'PRATELEIRA DE HOJE',de:'HEUTIGES REGAL',it:'SCAFFALE DI OGGI'},
 tKnow:{ja:'今日の知識',en:'Knowledge',ko:'오늘의 지식',es:'Saber',fr:'Savoir',zh:'今日知识',zht:'今日知識',pt:'Saber',de:'Wissen',it:'Conoscenza'},
 tPaper:{ja:'今日の論文',en:'Paper',ko:'오늘의 논문',es:'Artículo',fr:'Article',zh:'今日论文',zht:'今日論文',pt:'Artigo',de:'Paper',it:'Articolo'},
 tBox:{ja:'今日の一箱',en:'Box of the day',ko:'오늘의 한 갑',es:'Caja del día',fr:'Boîte du jour',zh:'今日一盒',zht:'今日一盒',pt:'Caixa do dia',de:'Schachtel des Tages',it:'Scatola del giorno'},
 tSign:{ja:'今日の手話',en:'Sign',ko:'오늘의 수어',es:'Seña',fr:'Signe',zh:'今日手语',zht:'今日手語',pt:'Sinal',de:'Gebärde',it:'Segno'},
 tPhoto:{ja:'今日の写真',en:'Photo',ko:'오늘의 사진',es:'Foto',fr:'Photo',zh:'今日照片',zht:'今日照片',pt:'Foto',de:'Foto',it:'Foto'},
 welcome:{ja:'ようこそ',en:'Welcome',ko:'환영합니다',es:'Bienvenido',fr:'Bienvenue',zh:'欢迎',zht:'歡迎',pt:'Bem-vindo',de:'Willkommen',it:'Benvenuto'},
 forYou:{ja:'あなた向けの先頭の部屋',en:'First room for you',ko:'당신을 위한 첫 방',es:'Primera sala para ti',fr:'Première salle pour vous',zh:'为你排在前面的房间',zht:'為你排在前面的房間',pt:'Primeira sala para você',de:'Erster Raum für dich',it:'Prima stanza per te'},
 fromLang:{ja:'言語からの推定',en:'guessed from your language',ko:'언어에서 추정',es:'según tu idioma',fr:'d\u2019après votre langue',zh:'根据语言推测',zht:'根據語言推測',pt:'pelo seu idioma',de:'aus Ihrer Sprache geschätzt',it:'dalla tua lingua'},
 fromGeo:{ja:'位置情報より',en:'from your location',ko:'위치 정보에서',es:'de tu ubicación',fr:'de votre position',zh:'来自位置信息',zht:'來自位置資訊',pt:'da sua localização',de:'aus Ihrem Standort',it:'dalla tua posizione'},
 nextIs:{ja:'次は',en:'Next',ko:'다음',es:'Sigue',fr:'Puis',zh:'接下来',zht:'接下來',pt:'Depois',de:'Danach',it:'Poi'},
 cont:{ja:'続きから',en:'PICK UP WHERE YOU LEFT OFF',ko:'이어서',es:'CONTINÚA DONDE IBAS',fr:'REPRENDRE',zh:'继续',zht:'繼續',pt:'CONTINUE DE ONDE PAROU',de:'WEITER GEHT\u2019S',it:'RIPRENDI DA QUI'},
 share:{ja:'部屋カードを書き出す',en:'EXPORT A ROOM CARD',ko:'방 카드 내보내기',es:'EXPORTAR TARJETA',fr:'EXPORTER UNE CARTE',zh:'导出房间卡',zht:'匯出房間卡',pt:'EXPORTAR CARTÃO',de:'RAUMKARTE EXPORTIEREN',it:'ESPORTA UNA SCHEDA'},
 shareBtn:{ja:'画像カードを作る',en:'Make the image card',ko:'이미지 카드 만들기',es:'Crear la tarjeta',fr:'Créer la carte',zh:'生成图片卡',zht:'產生圖片卡',pt:'Criar o cartão',de:'Bildkarte erstellen',it:'Crea la scheda'},
 shareNote:{ja:'各部屋の代表1件を、署名の一文入りの画像として保存・共有できます。',en:'Save or share one representative piece from a room as an image card with its signature line.',ko:'각 방의 대표 1건을 서명의 한 줄과 함께 이미지 카드로 저장·공유할 수 있습니다.',es:'Guarda una pieza representativa de cada sala como tarjeta con su frase firma.',fr:'Enregistrez une pièce représentative d\u2019une salle en carte image avec sa phrase signature.',zh:'把每个房间的代表作存成带签名句的图片卡。',zht:'把每個房間的代表作存成帶簽名句的圖片卡。',pt:'Salve uma peça representativa de cada sala como cartão com sua frase assinatura.',de:'Eine Vertreter-Karte pro Raum als Bild mit Signatursatz speichern.',it:'Salva un pezzo rappresentativo di ogni stanza come scheda con la sua frase firma.'},
 bgmLab:{ja:'STUDIO の音',en:'THE STUDIO SOUND',ko:'STUDIO의 소리',es:'EL SONIDO DEL STUDIO',fr:'LE SON DU STUDIO',zh:'STUDIO 之声',zht:'STUDIO 之聲',pt:'O SOM DO STUDIO',de:'DER STUDIO-SOUND',it:'IL SUONO DELLO STUDIO'},
 bgmFrom:{ja:'ポータルのデッキから',en:'from the portal deck',ko:'포털 데크에서',es:'desde la mesa del portal',fr:'depuis la platine du portail',zh:'来自门户唱机',zht:'來自入口唱機',pt:'da mesa do portal',de:'vom Portal-Deck',it:'dal piatto del portale'},
 soundIn:{ja:'音の部屋 SOUND へ',en:'Enter SOUND, the room of sound',ko:'소리의 방 SOUND으로',es:'Entrar en SOUND',fr:'Entrer dans SOUND',zh:'进入声音之屋 SOUND',zht:'進入聲音之屋 SOUND',pt:'Entrar em SOUND',de:'SOUND betreten',it:'Entra in SOUND'}
};
var META={
 'arcade/':{ja:'30秒で1ゲーム',en:'A game in 30 seconds',ko:'30초 게임',es:'Un juego en 30 s',fr:'Un jeu en 30 s',zh:'30秒一局',zht:'30秒一局',pt:'Um jogo em 30 s',de:'Ein Spiel in 30 s',it:'Un gioco in 30 s'},
 'brain/':{ja:'1件3分で読める',en:'One idea in ~3 minutes',ko:'1건 3분',es:'Una idea en 3 min',fr:'Une idée en 3 min',zh:'3分钟读1件',zht:'3分鐘讀1件',pt:'Uma ideia em 3 min',de:'Eine Idee in 3 Min.',it:'Un\u2019idea in 3 min'},
 'cocktails/':{ja:'今夜の一杯あり',en:'A pour for tonight',ko:'오늘 밤 한 잔',es:'Una copa para esta noche',fr:'Un verre pour ce soir',zh:'今晚一杯',zht:'今晚一杯',pt:'Um copo para esta noite',de:'Ein Drink für heute Abend',it:'Un bicchiere per stasera'},
 'film/':{ja:'上映時間で探せる',en:'Search by runtime',ko:'상영시간으로 검색',es:'Busca por duración',fr:'Par durée',zh:'按时长找',zht:'按時長找',pt:'Por duração',de:'Nach Laufzeit suchen',it:'Per durata'},
 'signs/':{ja:'今日の手話あり',en:'A sign for today',ko:'오늘의 수어',es:'Una seña de hoy',fr:'Un signe du jour',zh:'今日手语',zht:'今日手語',pt:'Um sinal de hoje',de:'Gebärde des Tages',it:'Un segno di oggi'},
 'medicine-guide/':{ja:'症状からすぐ探せる',en:'Start from a symptom',ko:'증상에서 바로',es:'Desde un síntoma',fr:'Depuis un symptôme',zh:'从症状查',zht:'從症狀查',pt:'Desde um sintoma',de:'Vom Symptom aus',it:'Da un sintomo'},
 'photo-wall/':{ja:'今日の写真あり',en:'A photo for today',ko:'오늘의 사진',es:'Una foto de hoy',fr:'Une photo du jour',zh:'今日照片',zht:'今日照片',pt:'Uma foto de hoje',de:'Foto des Tages',it:'Una foto di oggi'},
 'papers/':{ja:'10秒版の結論から',en:'Start with the 10-second take',ko:'10초 결론부터',es:'Empieza por la conclusión',fr:'La conclusion en 10 s',zh:'先看10秒结论',zht:'先看10秒結論',pt:'Comece pela conclusão',de:'Mit dem 10-Sekunden-Fazit',it:'Dalla conclusione in 10 s'},
 'tobacco/':{ja:'今日の一箱あり',en:'A box for today',ko:'오늘의 한 갑',es:'Una caja de hoy',fr:'Une boîte du jour',zh:'今日一盒',zht:'今日一盒',pt:'Uma caixa de hoje',de:'Schachtel des Tages',it:'Una scatola di oggi'},
 'free-atlas/':{ja:'本当の値段つき',en:'With the real price',ko:'진짜 가격 포함',es:'Con el precio real',fr:'Avec le vrai prix',zh:'标着真实代价',zht:'標著真實代價',pt:'Com o preço real',de:'Mit dem echten Preis',it:'Con il prezzo vero'},
 'sound/':{ja:'聴く部屋',en:'A room for listening',ko:'듣는 방',es:'Una sala para escuchar',fr:'Une salle pour écouter',zh:'听的房间',zht:'聽的房間',pt:'Uma sala para ouvir',de:'Ein Raum zum Hören',it:'Una stanza per ascoltare'},
 'manner/':{ja:'振る舞いの部屋',en:'A room for manners',ko:'예절의 방',es:'Una sala de maneras',fr:'Une salle des manières',zh:'礼仪之屋',zht:'禮儀之屋',pt:'Uma sala de maneiras',de:'Ein Raum für Manieren',it:'Una stanza delle maniere'},
 'anime/':{ja:'アニメの部屋',en:'A room for anime',ko:'애니메이션의 방',es:'Una sala de anime',fr:"Une salle d'anime",zh:'动画之屋',zht:'動畫之屋',pt:'Uma sala de anime',de:'Ein Raum für Anime',it:'Una stanza degli anime'}
};
var NEXT={'arcade/':'brain/','brain/':'arcade/','cocktails/':'manner/','film/':'papers/','signs/':'brain/','medicine-guide/':'papers/','photo-wall/':'photo-coach/','papers/':'brain/','tobacco/':'free-atlas/','free-atlas/':'tobacco/','sound/':'arcade/','manner/':'cocktails/','anime/':'film/'};
var NAME={'arcade/':'ARCADE','brain/':'BRAIN','cocktails/':'COCKTAILS','film/':'FILM','signs/':'HANDS','medicine-guide/':'MEDICINE','photo-wall/':'PHOTOS','papers/':'PAPERS','tobacco/':'TOBACCO','free-atlas/':'FREE ATLAS','sound/':'SOUND','manner/':'MANNER','anime/':'ANIME','photo-coach/':'PHOTO COACH'};
var SIG={'arcade/':'Look for the real mechanism under each machine\u2019s play.','brain/':'Every card is one idea connected to the next.','cocktails/':'Spirit, citrus, sweet — and the hand that balances them.','film/':'Every film filed by lineage, each with a lens for how to watch it.','signs/':'Signs taught the way the body remembers them.','medicine-guide/':'Medicines read by symptom, ingredient, and how each works in the body.','photo-wall/':'Look for the light, and the moment each frame kept.','papers/':'The idea, not the jargon, is what you take home.','tobacco/':'The world\u2019s tobacco, checked against makers and records.','free-atlas/':'The receipts issued in another currency.','sound/':'The room where the studio keeps its sound.','manner/':'Grace, practised one gesture at a time.','anime/':'Anime is a drawing passed from hand to hand.'};
function lang(){ try{ if(window.__studioLang) return window.__studioLang(); }catch(e){} try{ return localStorage.getItem('studio-lang')||'ja'; }catch(e){ return 'ja'; } }
function t(o){ var l=lang(); return (o&&o[l])||(o&&o.en)||''; }
function esc(x){ return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function serial(){ var d=new Date(); return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000); }
var IDX=null;
function mergeExt(d){ var e=window.__PORTAL_INDEX_EXT__; if(d&&e){ for(var k in e){ if(!d[k]) d[k]=e[k]; } } return d; }
function loadIdx(){ return new Promise(function(res){ if(IDX) return res(IDX); var done=function(){ res(mergeExt(window.__PORTAL_INDEX__||null)); }; if(window.__PORTAL_INDEX__&&window.__PORTAL_INDEX_EXT__){ IDX=mergeExt(window.__PORTAL_INDEX__); return res(IDX); } var sc=document.createElement('script'); sc.src='portal-index.js'; sc.onload=function(){ var ex=document.createElement('script'); ex.src='portal-index-ext.js'; ex.onload=ex.onerror=function(){ IDX=mergeExt(window.__PORTAL_INDEX__||null); res(IDX); }; document.head.appendChild(ex); }; sc.onerror=function(){ res(null); }; document.head.appendChild(sc); }); }
function titleOf(r){ if(!r) return ''; var l=lang(); if(r[4]&&r[4][l]) return r[4][l]; return r[0]||''; }
function geo(){ try{ return JSON.parse(localStorage.getItem('studio-geo')||'null'); }catch(e){ return null; } }

/* ---- P-11 ambience: light only, layout untouched ---- */
(function(){ try{ var h=parseInt(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Vancouver',hour:'numeric',hour12:false}).format(new Date()),10); var amb=h<5?'night':h<9?'dawn':h<17?'day':h<20?'dusk':'night'; var mo=new Date().getMonth(); var season=(mo>=2&&mo<=4)?'spring':(mo>=5&&mo<=7)?'summer':(mo>=8&&mo<=10)?'autumn':'winter'; document.documentElement.setAttribute('data-pr-amb',amb); document.documentElement.setAttribute('data-pr-season',season); var d=document.createElement('div'); d.id='prAmb'; d.setAttribute('aria-hidden','true'); document.body.appendChild(d); }catch(e){} })();

function doorsEl(){ return document.querySelector('.doors'); }

/* ---- P-08 welcome + P-01 room list + P-03 first guide + P-04 shelf ---- */
function buildTop(){
  var doors=doorsEl(); if(!doors||document.getElementById('prTop')) return;
  var wrap=document.createElement('div'); wrap.className='pr-wrap'; wrap.id='prTop';
  var g=geo(); var cc=g&&g.cc?g.cc:null; var est=false;
  if(!cc){ var inv={}; for(var k in CC2LANG) inv[CC2LANG[k]]=k; cc=inv[lang()]||null; est=true; }
  var prio = cc==='JP' ? 'medicine-guide/' : (cc==='CA'||cc==='US') ? 'signs/' : 'brain/';
  var wHtml='<p class="pr-welcome" id="prWelcome">'+esc(t(S.welcome))+' — <b>'+esc(LANGS[lang()]||lang())+'</b>'+(cc?' / <b>'+esc(CCNAME[cc]||cc)+'</b> <span>('+(est?esc(t(S.fromLang)):esc(t(S.fromGeo)))+')</span>':'')+' · '+esc(t(S.forYou))+': <a href="'+prio+'">'+esc(NAME[prio]||prio)+'</a></p>';
  var rooms=[]; document.querySelectorAll('a.card').forEach(function(c){ var h=c.getAttribute('href'); rooms.push(NAME[h]||h.replace(/\//g,'').toUpperCase()); });
  wHtml+='<p class="pr-welcome" id="prRoomList">'+esc(t(S.roomsNow))+' ('+rooms.length+'): '+esc(rooms.join(' · '))+'</p>';
  var seen=false; try{ seen=!!localStorage.getItem('portal-guide-v1'); }catch(e){}
  if(!seen){
    wHtml+='<div class="pr-guide" id="prGuide">'
      +'<a href="arcade/"><span class="k">01</span><span class="t">'+esc(t(S.play))+'</span><span class="s">'+esc(t(S.playS))+'</span></a>'
      +'<a href="brain/"><span class="k">02</span><span class="t">'+esc(t(S.know))+'</span><span class="s">'+esc(t(S.knowS))+'</span></a>'
      +'<a href="#xsInput" id="prGuideSearch"><span class="k">03</span><span class="t">'+esc(t(S.look))+'</span><span class="s">'+esc(t(S.lookS))+'</span></a></div>';
  }
  wrap.innerHTML=wHtml;
  doors.parentNode.insertBefore(wrap,doors);
  if(!seen){ try{ localStorage.setItem('portal-guide-v1','1'); }catch(e){} setTimeout(function(){ var gd=document.getElementById('prGuide'); if(gd) gd.style.display='none'; },10000); }
  var gs=document.getElementById('prGuideSearch'); if(gs) gs.addEventListener('click',function(){ setTimeout(function(){ var i=document.getElementById('xsInput'); if(i) i.focus(); },60); });
}

/* ---- today's shelf lives inside Today's digest (moved from the portal top, 2026-12-21) ---- */
function buildShelf(){
  var sec=document.querySelector('section.today'); if(!sec||document.getElementById('prShelf')) return;
  var det=document.createElement('details'); det.className='pr-shelf-today'; det.id='prShelf';
  det.innerHTML='<summary><span class="pr-lab">'+esc(t(S.todayShelf))+'</span><span class="pr-shelf-n" id="prShelfN"></span><span class="pr-shelf-arw" aria-hidden="true"></span></summary><div class="pr-chips" id="prChips"></div>';
  sec.appendChild(det);
  /* perf 2026-12-24: the shelf chips are today's picks only — read them
     from the small day bundle when it covers today, and fall back to the
     full index loader (previous behaviour) when it does not. */
  var shelfData = (window.__loadPortalDay__ ? window.__loadPortalDay__() : Promise.resolve(null)).then(function(day){
    if(day) return { brain:[day.shelfBrain], digest:{ paper:[day.paper], sign:[day.sign], photo:[day.photo], photoQuote:[day.photoQuote] }, tobacco:[day.tobacco] };
    return loadIdx();
  }).catch(function(){ return loadIdx(); });
  shelfData.then(function(d){
    var host=document.getElementById('prChips'); var det=document.getElementById('prShelf'); if(!host||!det) return; if(!d){ det.remove(); return; } var s=serial(); var chips=[];
    function pick(pool){ return pool&&pool.length?pool[s%pool.length]:null; }
    var k=pick(d.brain), p=pick(d.digest&&d.digest.paper), tb=pick(d.tobacco), sg=pick(d.digest&&d.digest.sign), ph=pick(d.digest&&d.digest.photo);
    if(p) chips.push(['tPaper',titleOf(p),(d.digest.paper[s%d.digest.paper.length]||[])[2]||'papers/']);
    if(tb) chips.push(['tBox',titleOf(tb),'tobacco/']);
    if(sg) chips.push(['tSign',titleOf(sg),'signs/']);
    if(ph){ var pt=titleOf(ph); if(/\.(jpe?g|png|webp)$/i.test(pt)||/^assets\//.test(pt)){ var pq=pick(d.digest&&d.digest.photoQuote); pt=pq?(titleOf(pq)||t(S.tPhoto)):t(S.tPhoto); } chips.push(['tPhoto',pt,'photo-wall/']); }
    /* P-11: the shelf order leans with the hour — morning signs first, night films of the day via photo last is kept simple: rotate by 6-hour block */
    var rot=Math.floor((new Date().getHours()%24)/6)% (chips.length||1); chips=chips.slice(rot).concat(chips.slice(0,rot));
    host.innerHTML=chips.map(function(c){ return '<a class="pr-chip" href="'+esc(c[2])+'"><span class="k">'+esc(t(S[c[0]]))+'</span>'+esc(c[1])+'</a>'; }).join('');
    var nEl=document.getElementById('prShelfN'); if(nEl) nEl.textContent='('+chips.length+')'; if(!chips.length) det.remove();
  });
}

/* ---- P-05 + P-07: one state line + one next-room hint per card ---- */
function buildMeta(){
  document.querySelectorAll('a.card').forEach(function(c){
    var h=c.getAttribute('href'); var main=c.querySelector('.tile-main'); if(!main||main.querySelector('.pr-meta')) return;
    var meta=META[h]; if(!meta) return;
    var div=document.createElement('div'); div.className='pr-meta';
    var nx=NEXT[h];
    div.innerHTML='<span class="m">'+esc(t(meta))+'</span>'+(nx?'<span class="nx">'+esc(t(S.nextIs))+' <b>'+esc(NAME[nx]||nx)+'</b></span>':'');
    var rpt=main.querySelector('.studio-rpt-btn');
    if(rpt){ var host=rpt; while(host.parentNode&&host.parentNode!==main) host=host.parentNode; if(host.parentNode===main) main.insertBefore(div,host); else main.appendChild(div); }
    else main.appendChild(div);
  });
}

/* ---- P-06: the app guide lives in ONE place — the portal foot ---- */
function buildAppSlot(){
  var btn=document.getElementById('appGuideBtn'); if(!btn) return;
  /* 2026-12-22, later the same day (Ryuichi): the button is NOT
     moved into the foot after all — it stays the floating pill in
     the bottom-right corner (its BN-526 form), visible in the
     installed app too, where it doubles as the download button
     while the full offline saving is incomplete. Only the account
     panel's proxy entry is still built here. */
  var panel=document.getElementById('studio-acct-panel');
  if(panel&&!panel.querySelector('.pr-acct-app')){ var b=document.createElement('button'); b.type='button'; b.className='pr-acct-app'; b.textContent=t(S.share)?btn.textContent:btn.textContent; b.addEventListener('click',function(){ btn.click(); }); panel.appendChild(b); }
}

/* ---- P-09: continue shelf, this device only ---- */
function buildContinue(){
  var items=[];
  function read(k){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ return null; } }
  var cinema=read('cinema-records-v1');
  if(cinema){ var n=Array.isArray(cinema)?cinema.length:Object.keys(cinema).length; if(n) items.push(['FILM','film/',n]); }
  var hands=read('hands-mylist-v1');
  if(Array.isArray(hands)&&hands.length) items.push(['HANDS','signs/',hands.length]);
  var opens=read('arcade-lib-opens-v1');
  if(typeof opens==='number'&&opens>0) items.push(['BRAIN','brain/',opens]);
  ['pw-favorites','photo-wall-favs','pwFavs'].forEach(function(k){ var v=read(k); if(v&&(Array.isArray(v)?v.length:Object.keys(v).length)) items.push(['PHOTOS','photo-wall/',Array.isArray(v)?v.length:Object.keys(v).length]); });
  if(!items.length) return;
  var foot=document.querySelector('footer'); if(!foot||document.getElementById('prContinue')) return;
  var sec=document.createElement('div'); sec.className='pr-wrap pr-block'; sec.id='prContinue';
  sec.innerHTML='<h3>'+esc(t(S.cont))+'</h3><div class="pr-cont">'+items.slice(0,3).map(function(i){ return '<a href="'+i[1]+'"><span class="k">'+esc(i[0])+'</span>'+esc(i[0])+' — '+i[2]+'</a>'; }).join('')+'</div>';
  foot.parentNode.insertBefore(sec,foot);
}

/* ---- P-10: BGM as the trailer for the room of sound ---- */
function buildBgm(){
  var title=document.getElementById('deckTitle'); if(!title||document.getElementById('prBgmLab')) return;
  var lab=document.createElement('span'); lab.id='prBgmLab'; lab.textContent=t(S.bgmLab)+' · '+t(S.bgmFrom);
  title.parentNode.appendChild(lab);
  try{ fetch('sound/',{method:'GET'}).then(function(r){ if(r.ok){ lab.innerHTML=esc(t(S.bgmLab))+' · <a href="sound/">'+esc(t(S.soundIn))+'</a>'; } }).catch(function(){}); }catch(e){}
  setInterval(function(){ try{ var s=JSON.parse(localStorage.getItem('studio-bgm-v1')||'null'); var dt=document.getElementById('deckTitle'); if(s&&s.playing&&dt) lab.textContent=t(S.bgmLab)+' — '+dt.textContent; }catch(e){} },4000);
}

/* ---- P-12: a shareable room card (canvas PNG, deep link printed) ---- */
function buildShare(){
  var foot=document.querySelector('footer'); if(!foot||document.getElementById('prShare')) return;
  var sec=document.createElement('div'); sec.className='pr-wrap pr-block ctrl-panel ctrl-collapsed'; sec.id='prShare';
  var opts=Object.keys(NAME).filter(function(h){ return h!=='photo-coach/'; }).map(function(h){ return '<option value="'+h+'">'+NAME[h]+'</option>'; }).join('');
  sec.innerHTML='<div class="ctrl-head" role="button" tabindex="0" aria-expanded="false"><div class="ctrl-headtext"><div class="ctrl-kick">EXPORT</div><h3 class="ctrl-title">'+esc(t(S.share))+'</h3></div></div><div class="ctrl-body"><div class="pr-share"><select id="prShareSel">'+opts+'</select><button type="button" id="prShareBtn">'+esc(t(S.shareBtn))+'</button></div><p class="pr-note">'+esc(t(S.shareNote))+'</p></div>';
  foot.parentNode.insertBefore(sec,foot);
  var prHead=sec.querySelector('.ctrl-head');
  function prToggle(){ var c=sec.classList.toggle('ctrl-collapsed'); prHead.setAttribute('aria-expanded',c?'false':'true'); }
  prHead.addEventListener('click',prToggle);
  prHead.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); prToggle(); } });
  document.getElementById('prShareBtn').addEventListener('click',function(){
    var h=document.getElementById('prShareSel').value; var s=serial();
    loadIdx().then(function(d){
      var poolKey={'arcade/':'brain','brain/':'brain','cocktails/':'cocktails','film/':'film','signs/':'hands','medicine-guide/':'medicine','photo-wall/':'photos','papers/':'papers','tobacco/':'tobacco','free-atlas/':'free','sound/':'brain','manner/':'papers'}[h];
      var pool=d&&d[poolKey]; var item=pool&&pool.length?pool[s%pool.length]:null;
      var itemTitle=item?titleOf(item):''; var deep=item&&item[2]?item[2]:h;
      var cv=document.createElement('canvas'); cv.width=1200; cv.height=1500; var x=cv.getContext('2d');
      x.fillStyle='#101114'; x.fillRect(0,0,1200,1500);
      x.strokeStyle='#FF3B30'; x.lineWidth=10; x.strokeRect(40,40,1120,1420);
      x.fillStyle='#FF3B30'; x.beginPath(); x.arc(600,300,110,0,Math.PI*2); x.fill();
      x.fillStyle='#fff'; x.font='900 120px system-ui,sans-serif'; x.textAlign='center'; x.fillText((NAME[h]||h).charAt(0),600,345);
      x.fillStyle='#EDE8DC'; x.font='900 92px system-ui,sans-serif';
      wrap(x,NAME[h]||h,600,560,1000,100);
      x.font='600 54px system-ui,sans-serif'; x.fillStyle='#CFC8B8';
      if(itemTitle) wrap(x,itemTitle,600,760,980,64);
      x.font='italic 44px Georgia,serif'; x.fillStyle='#A79F8E';
      wrap(x,SIG[h]||'',600,1080,940,56);
      x.font='700 36px monospace'; x.fillStyle='#FF3B30';
      x.fillText('christopher-studio.github.io/'+deep,600,1380);
      cv.toBlob(function(b){ if(!b) return; var a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='studio-'+(NAME[h]||'room').toLowerCase().replace(/\s+/g,'-')+'-card.png'; a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); },4000); });
    });
  });
  function wrap(x,text,cx,y,maxW,lh){ var words=String(text).split(/\s+/); var line='',yy=y; for(var i=0;i<words.length;i++){ var test=line?line+' '+words[i]:words[i]; if(x.measureText(test).width>maxW&&line){ x.fillText(line,cx,yy); yy+=lh; line=words[i]; } else line=test; } if(line) x.fillText(line,cx,yy); return yy; }
}

/* ---- bottom control row: gather customize / export / app-icon into
   one row, in that order. Idempotent; retries while the deferred
   builders (customize on DOMContentLoaded, icon picker on load) land. */
var ctrlRowTries=0;
function buildCtrlRow(){
  var scz=document.querySelector('.scz-settings');
  var sip=document.querySelector('.sip');
  var share=document.getElementById('prShare');
  if(!scz&&!sip&&!share) return;
  var row=document.querySelector('.ctrl-row');
  if(!row){
    row=document.createElement('div'); row.className='ctrl-row';
    var foot=document.querySelector('footer');
    var first=scz||share||sip;
    if(foot&&foot.parentNode) foot.parentNode.insertBefore(row,foot);
    else if(first&&first.parentNode) first.parentNode.insertBefore(row,first);
    else (document.querySelector('main')||document.body).appendChild(row);
  }
  /* the icon picker may have parked a bottom-bar spacer right after
     .sip; keep it trailing the row instead of stranded before it */
  var sp=null;
  if(sip&&sip.parentNode!==row&&sip.nextElementSibling&&sip.nextElementSibling.tagName==='DIV'&&sip.nextElementSibling.getAttribute('aria-hidden')==='true'&&sip.nextElementSibling.style.height) sp=sip.nextElementSibling;
  [scz,share,sip].forEach(function(e){ if(e) row.appendChild(e); });
  if(sp&&row.parentNode) row.parentNode.insertBefore(sp,row.nextSibling);
  if(!(scz&&share&&sip)&&ctrlRowTries<14){ ctrlRowTries++; setTimeout(buildCtrlRow,700); }
}
window.addEventListener('load',function(){ try{ buildCtrlRow(); }catch(e){} });

function buildAll(){ [buildTop,buildShelf,buildMeta,buildAppSlot,buildContinue,buildBgm,buildShare].forEach(function(f){ try{ f(); }catch(e){} }); try{ buildCtrlRow(); }catch(e){} }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',buildAll); else buildAll();
document.addEventListener('studio-lang-change',function(){ ['prTop','prShelf','prContinue','prShare'].forEach(function(id){ var e=document.getElementById(id); if(e) e.remove(); }); buildAll(); });
})();

