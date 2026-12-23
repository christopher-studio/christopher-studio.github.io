/* ============================================================
   STUDIO CUSTOMIZE — FILM room defaults (companion snippet).
   Reads this room's entry from the shared convention store
   localStorage "studio-custom-v1" -> rooms.film {sort, view}
   and applies it through FILM's OWN controls (the #sortSel
   select and the [data-viewseg] buttons), so the room's real
   code path does the work. Changes made inside the room are
   written back as the new default. No film internals are
   touched and no film state of its own is invented.
   Sort vocabulary shared with the portal: pop / year-desc /
   year-asc / title / rating (film-only values such as
   runtime-asc are stored verbatim and simply re-applied).
   View vocabulary: wall / list / cyl.
   ============================================================ */
(function(){
"use strict";
var KEY="studio-custom-v1";
function load(){ try{ var s=JSON.parse(localStorage.getItem(KEY)||"null");
  if(s&&typeof s==="object"&&s.v===1) return s; }catch(e){} return null; }
function save(s){ try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){} }
function mine(){ var s=load(); if(!s) return null;
  return (s.rooms&&typeof s.rooms.film==="object")? s.rooms.film : null; }
function writeBack(patch){
  var s=load()||{v:1,portal:{order:[],hidden:[],pinned:null,iconDesign:"a"},
    theme:{ambience:"auto",backdrop:"standard"},bgm:{enabled:true},
    locale:{lang:null,country:null},fontScale:"m",rooms:{}};
  if(!s.rooms) s.rooms={};
  var cur=s.rooms.film||{}, changed=false;
  for(var k in patch){ if(cur[k]!==patch[k]){ cur[k]=patch[k]; changed=true; } }
  if(changed){ s.rooms.film=cur; save(s); }
}
var wired=false;
function wire(){
  if(wired) return;
  var sortSel=document.getElementById("sortSel");
  var segBtns=document.querySelectorAll("[data-viewseg]");
  if(!sortSel||!sortSel.options.length||!segBtns.length) return;
  wired=true;
  var m=mine();
  if(m){
    if(m.sort){
      var has=false;
      for(var i=0;i<sortSel.options.length;i++) if(sortSel.options[i].value===m.sort) has=true;
      if(has&&sortSel.value!==m.sort){
        sortSel.value=m.sort;
        sortSel.dispatchEvent(new Event("change",{bubbles:true}));
      }
    }
    if(m.view){
      for(var j=0;j<segBtns.length;j++){
        if(segBtns[j].getAttribute("data-viewseg")===m.view){
          /* film's own handler ignores the click when the view is
             already active, so clicking is always safe */
          segBtns[j].click();
          break;
        }
      }
    }
  }
  sortSel.addEventListener("change", function(){ writeBack({sort:sortSel.value}); });
  Array.prototype.forEach.call(segBtns, function(b){
    b.addEventListener("click", function(){ writeBack({view:b.getAttribute("data-viewseg")}); });
  });
}
var tries=0;
var iv=setInterval(function(){ wire(); if(wired||++tries>40) clearInterval(iv); }, 250);
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", wire);
else wire();
window.addEventListener("load", wire);
})();
