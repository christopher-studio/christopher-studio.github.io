
/* Lines Left Behind — display + leave-a-passage entry (2026-12-19).
   Self-contained i18n in the REPORT-SNIPPET pattern: labels follow
   localStorage "studio-lang" in all 10 languages. Passage texts come
   from passages-data.js (reviewed data only, treated as text, never
   markup) and fall back en -> ja when a language is missing. */
(function(){
  var P = window.__STUDIO_PASSAGES__;
  var sec = document.getElementById('lpSection');
  if(!P || !P.length || !sec) return;
  var L = {
    kick:{ja:'誰かが残した一節',en:'LEFT BY A VISITOR',ko:'누군가 남긴 한 구절',es:'DEJADO POR ALGUIEN',fr:"LAISSÉ PAR QUELQU'UN",zh:'某位访客留下的话',zht:'某位訪客留下的話',pt:'DEIXADO POR ALGUÉM',de:'VON JEMANDEM HINTERLASSEN',it:'LASCIATO DA QUALCUNO'},
    title:{ja:'残された一節',en:'Lines left behind',ko:'남겨진 구절들',es:'Frases que quedaron',fr:'Les phrases laissées',zh:'留下的句子',zht:'留下的句子',pt:'Frases deixadas',de:'Hinterlassene Zeilen',it:'Frasi lasciate'},
    intro:{ja:'訪れた人が見つけた一節が、ここに少しずつ残っていきます。今日出会う一節は、日付で決まります。',en:'Lines found by visitors gather here, one by one. The line you meet today is chosen by the date.',ko:'방문한 사람이 발견한 한 구절이 여기에 하나씩 남습니다. 오늘 만나는 구절은 날짜로 정해집니다.',es:'Las frases que encuentran los visitantes se quedan aquí, una a una. La de hoy la elige la fecha.',fr:"Les phrases trouvées par les visiteurs restent ici, une à une. Celle d'aujourd'hui est choisie par la date.",zh:'访客们发现的句子，会一句句留在这里。今天遇到的那句由日期决定。',zht:'訪客們發現的句子，會一句句留在這裡。今天遇到的那句由日期決定。',pt:'As frases encontradas pelos visitantes ficam aqui, uma a uma. A de hoje é escolhida pela data.',de:'Zeilen, die Besucher gefunden haben, bleiben hier — eine nach der anderen. Die heutige wählt das Datum.',it:'Le frasi trovate dai visitatori restano qui, una alla volta. Quella di oggi la sceglie la data.'},
    todayLab:{ja:'今日出会う一節',en:"TODAY'S LINE",ko:'오늘 만나는 구절',es:'LA FRASE DE HOY',fr:'LA PHRASE DU JOUR',zh:'今日相遇的句子',zht:'今日相遇的句子',pt:'A FRASE DE HOJE',de:'DIE ZEILE VON HEUTE',it:'LA FRASE DI OGGI'},
    showAll:{ja:'すべて見る',en:'See all',ko:'모두 보기',es:'Ver todas',fr:'Tout voir',zh:'查看全部',zht:'查看全部',pt:'Ver tudo',de:'Alle ansehen',it:'Vedi tutte'},
    hide:{ja:'閉じる',en:'Close',ko:'닫기',es:'Cerrar',fr:'Fermer',zh:'关闭',zht:'關閉',pt:'Fechar',de:'Schließen',it:'Chiudi'},
    count:{ja:'{n}件の一節',en:'{n} lines',ko:'{n}개의 구절',es:'{n} frases',fr:'{n} phrases',zh:'{n} 句',zht:'{n} 句',pt:'{n} frases',de:'{n} Zeilen',it:'{n} frasi'},
    leave:{ja:'一節を残す',en:'Leave a line',ko:'한 구절 남기기',es:'Deja una frase',fr:'Laisser une phrase',zh:'留下一句',zht:'留下一句',pt:'Deixe uma frase',de:'Eine Zeile hinterlassen',it:'Lascia una frase'},
    note:{ja:'「一節を残す」を押すとフォームが開きます。種別で「その他」を選び、残したい一節を書いてください。確認のうえ、ここに載ります。',en:'“Leave a line” opens a form. Choose “Other”, write the line you want to leave, and it will appear here after a quick check.',ko:'“한 구절 남기기”를 누르면 폼이 열립니다. 종류에서 “기타”를 선택하고 남기고 싶은 구절을 적어 주세요. 확인 후 이곳에 실립니다.',es:'«Deja una frase» abre un formulario. Elige «Otro», escribe la frase que quieres dejar y aparecerá aquí tras una revisión.',fr:'« Laisser une phrase » ouvre un formulaire. Choisissez « Autre », écrivez la phrase à laisser ; elle paraîtra ici après vérification.',zh:'点“留下一句”将打开表单。请选择“其他”，写下你想留下的一句，通过确认后会刊登在这里。',zht:'點“留下一句”將開啟表單。請選擇「其他」，寫下你想留下的一句，通過確認後會刊登在這裡。',pt:'“Deixe uma frase” abre um formulário. Escolha “Outro”, escreva a frase que quer deixar e ela aparecerá aqui após uma verificação.',de:'„Eine Zeile hinterlassen“ öffnet ein Formular. Wähle „Sonstiges“ und schreibe deine Zeile — nach einer kurzen Prüfung erscheint sie hier.',it:'«Lascia una frase» apre un modulo. Scegli «Altro», scrivi la frase da lasciare: apparirà qui dopo un controllo.'}
  };
  var FORM='https://docs.google.com/forms/d/e/1FAIpQLSebTCQQIVVt8AAU9rRVa0eDISQtyBpkN14BrClhLfMWQhAzDw/viewform';
  function lang(){try{return localStorage.getItem('studio-lang')||'ja';}catch(e){return 'ja';}}
  function tx(o){ if(!o) return ''; var l=lang(); return o[l]||o.en||o.ja||''; }
  function tt(k){ var d=L[k]; return d[lang()]||d.en; }
  function el(id){ return document.getElementById(id); }
  var open=false;
  function dayIndex(){
    var n=new Date(); var d=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000);
    return ((d % P.length)+P.length)%P.length;
  }
  function render(){
    el('lpLab').textContent=tt('title');
    el('lpIntro').textContent=tt('intro');
    var p=P[dayIndex()];
    el('lpTodayLine').textContent=tx(p.line);
    el('lpTodayTitle').textContent=tx(p.title);
    el('lpTodayFrom').textContent=tx(p.from);
    el('lpTodayDate').textContent=p.date||'';
    el('lpCount').textContent=tt('count').replace('{n}',String(P.length));
    el('lpToggle').textContent=open?tt('hide'):tt('showAll');
    el('lpToggle').setAttribute('aria-expanded',open?'true':'false');
    el('lpLeave').textContent=tt('leave');
    el('lpNote').textContent=tt('note');
    var host=el('lpListIn'); host.textContent='';
    P.forEach(function(q){
      var d=document.createElement('div'); d.className='lp-item';
      var t=document.createElement('span'); t.className='lp-title'; t.textContent=tx(q.title);
      var ln=document.createElement('span'); ln.className='lp-line'; ln.textContent=tx(q.line);
      var sr=document.createElement('span'); sr.className='lp-src';
      sr.textContent=tx(q.from)+(q.date?' · '+q.date:'');
      d.appendChild(t); d.appendChild(ln); d.appendChild(sr);
      host.appendChild(d);
    });
    var list=el('lpList');
    list.style.maxHeight=open?list.scrollHeight+'px':'0px';
  }
  el('lpToggle').addEventListener('click',function(){
    open=!open; render();
  });
  el('lpLeave').addEventListener('click',function(){
    var url=null;
    if(window.__STUDIO_REPORT_URL__) url=window.__STUDIO_REPORT_URL__('PORTAL','left-passage','一節を残す / Leave a line');
    if(!url) url=FORM+'?entry.1596403552='+encodeURIComponent('PORTAL | left-passage | 一節を残す / Leave a line');
    window.open(url,'_blank');
  });
  sec.hidden=false;
  render();
  var last=lang();
  function tick(){ if(lang()!==last){ last=lang(); render(); } }
  window.addEventListener('storage',tick);
  setInterval(tick,1000);
})();
