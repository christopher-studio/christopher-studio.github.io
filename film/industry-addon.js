/* FILM expansion 2026-12-23 — renderer for the "Film Powers Beyond Hollywood"
   section. Data: industry-data.js / industry-data2.js / industry-data3.js
   (window.__IND_UI__, window.__IND_R__ — 13 records, 10 languages).
   Collapsed by default; does not touch the poster wall or any existing UI. */
(function(){
"use strict";
var UI=window.__IND_UI__||{}, R=window.__IND_R__||[];
function lang(){try{var l=localStorage.getItem("studio-lang")||"ja";l=String(l).slice(0,3).toLowerCase();if(["ja","en","ko","es","fr","zh","zht","pt","de","it"].indexOf(l)<0)l=(l.indexOf("zh")===0?"zh":"ja");return l;}catch(e){return "ja";}}
function T(o){if(!o)return "";var l=lang();return o[l]||o.en||o.ja||"";}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var css="#indSec{margin:26px auto 8px;max-width:1180px;padding:0 14px}"
+"#indSec .indHead{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--edge,#33353D);padding-bottom:10px}"
+"#indSec h2{font-size:20px;color:var(--bone,#EDE8DC);margin:0;letter-spacing:.02em}"
+"#indSec .indCount{color:var(--amber,#FFB340);font-size:13px}"
+"#indSec .indSub{color:var(--dim,#A79F8E);font-size:13px;line-height:1.7;margin:10px 0 4px}"
+"#indSec .indToggle{background:var(--rack,#1C1D23);color:var(--bone,#EDE8DC);border:1px solid var(--edge,#33353D);border-radius:999px;padding:6px 16px;cursor:pointer;font-size:13px}"
+"#indGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px;margin-top:16px}"
+".indTile{background:var(--rack,#1C1D23);border:1px solid var(--edge,#33353D);border-radius:10px;overflow:hidden;cursor:pointer;text-align:left;padding:0;width:100%}"
+".indTile img{width:100%;aspect-ratio:2/3;object-fit:cover;display:block}"
+".indArt{width:100%;aspect-ratio:2/3;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;background:radial-gradient(120% 90% at 20% 0%,rgba(255,179,64,.34),transparent 55%),radial-gradient(100% 80% at 90% 100%,rgba(255,59,48,.20),transparent 55%),linear-gradient(160deg,#26241c,#131418 70%)}"
+".indArt span{color:var(--bone,#EDE8DC);font-size:17px;font-weight:700;line-height:1.45;text-align:center;letter-spacing:.03em}"
+".indTile .indMeta{padding:9px 10px 11px}"
+".indTile .indName{color:var(--bone,#EDE8DC);font-size:13.5px;font-weight:700;line-height:1.5}"
+".indTile .indBase{color:var(--dim,#A79F8E);font-size:11.5px;margin-top:3px;line-height:1.5}"
+"#indDetail{margin-top:18px;background:var(--rack,#1C1D23);border:1px solid var(--edge,#33353D);border-radius:12px;padding:18px}"
+"#indDetail h3{color:var(--bone,#EDE8DC);margin:0 0 6px;font-size:18px}"
+"#indDetail .dFact{color:var(--amber,#FFB340);font-size:13.5px;line-height:1.7;margin:4px 0}"
+"#indDetail .dRow{color:var(--dim,#A79F8E);font-size:12.5px;margin:3px 0}"
+"#indDetail .dRow b{color:var(--bone,#EDE8DC);font-weight:600}"
+"#indDetail p{color:var(--bone,#EDE8DC);font-size:14px;line-height:1.85;margin:10px 0}"
+"#indDetail .dViewH{color:var(--amber,#FFB340);font-size:13px;font-weight:700;letter-spacing:.06em;margin:16px 0 4px}"
+"@media(max-width:560px){#indGrid{grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:10px}}";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
function render(){
 var old=document.getElementById("indSec");if(old)old.remove();
 var sec=document.createElement("section");sec.id="indSec";
 var open=window.__indOpen===true, sel=(window.__indSel==null?null:window.__indSel);
 var h='<div class="indHead"><h2>'+esc(T(UI.title))+'</h2><span class="indCount">'+R.length+'</span>'
 +'<button class="indToggle" id="indToggle" type="button">'+esc(open?T(UI.hide):T(UI.show))+'</button></div>'
 +'<p class="indSub">'+esc(T(UI.sub))+'</p>';
 if(open){
  h+='<div id="indGrid">';
  R.forEach(function(r,i){
   var media=r.poster?'<img loading="lazy" src="'+esc(r.poster)+'" alt="'+esc(T(r.name))+'">':'<div class="indArt"><span>'+esc(T(r.name))+'</span></div>';
   h+='<button class="indTile" type="button" data-ind="'+i+'">'+media+'<div class="indMeta"><div class="indName">'+esc(T(r.name))+'</div><div class="indBase">'+esc(T(r.base))+'</div></div></button>';
  });
  h+='</div>';
  if(sel!=null&&R[sel]){
   var r=R[sel];
   h+='<div id="indDetail"><h3>'+esc(T(r.name))+'</h3>'
   +'<div class="dFact">'+esc(T(r.fact))+'</div>'
   +'<div class="dRow"><b>'+esc(T(UI.baseH))+'</b> '+esc(T(r.base))+'</div>'
   +'<div class="dRow"><b>'+esc(T(UI.repH))+'</b> '+esc(r.rep)+'</div>'
   +'<p>'+esc(T(r.text))+'</p>'
   +'<div class="dViewH">'+esc(T(UI.viewH))+'</div><p>'+esc(T(r.view))+'</p></div>';
  }
 }
 sec.innerHTML=h;
 var anchor=document.getElementById("root");
 if(anchor&&anchor.parentNode){anchor.parentNode.insertBefore(sec,anchor.nextSibling);}
 else{document.body.appendChild(sec);}
 var tg=document.getElementById("indToggle");
 if(tg)tg.addEventListener("click",function(){window.__indOpen=!window.__indOpen;render();});
 sec.querySelectorAll("[data-ind]").forEach(function(b){b.addEventListener("click",function(){window.__indSel=parseInt(b.getAttribute("data-ind"),10);render();var d=document.getElementById("indDetail");if(d&&d.scrollIntoView)d.scrollIntoView({behavior:"smooth",block:"nearest"});});});
}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",render);}else{render();}
window.__indLang=lang();
setInterval(function(){var l=lang();if(window.__indLang!==l){window.__indLang=l;render();}},1500);
})();
