/* KartCoreV2 — clean-room pure logic core for Kart GP (BN-483).
   The tile stays a Canvas 2D pseudo-3D one-lap sprint (1,810
   segments, SEG 200, trackLen 362,000). Published tables moved
   here as the single source, frozen from the module 73 inventory:
   the addRoad build list (enter/hold/leave + easeIn/easeInOut,
   byte-for-byte the shell's generator), the item weights of
   rollItemForPlace by place band (1-2 / 3-5 / 6-8, with the
   shield-locked redistribution), the drift table (charge cap
   1.4, release threshold 0.45, boost = min(0.85*pro,
   charge*0.62*pro), pro = 1.3 once 10+ races else 1), the
   difficulty declaration table (rival/top from DIFFS plus the
   shell's steering follow clamp 0.9/s, corner cost 0.038 capped
   at 0.17, spin factor 0.32) and the rival speed model.
   INVENTORY NOTE (spec 2-3 vs shell): the spec says "no rubber
   band", but the shipped shell DOES carry the BN-234 band
   (gap beyond +/-3.5% of the lap -> leader x0.93 / straggler
   x1.10) and the race's 8th-to-podium drama is tuned on it.
   Following the BN-482 precedent (the shell's actual behaviour
   is the source of truth), the band is frozen here as the
   published BAND table instead of being silently removed; the
   discrepancy is recorded in STATUS-BN483.
   All randomness flows through an explicit rng state carried
   in the state record — the core never calls the global RNG. Game ids are
   kartv2-*. Ghosts: new races record {seed, diff, inputs}
   (one steer value per 1/60 step, quantized to 1/100) and
   replay re-runs the core transition; the legacy KGHOST
   samples format stays read-compatible in the shell only. */
(function (global) {
"use strict";
var SEG = 200, MAXS = SEG * 58, CENTRI = 0.315, LAPS = 1;
var ACCEL = MAXS / 4.2, DECEL = -MAXS / 6;
var ROADS = [
  [30,30,30,0,0],[40,30,40,1.6,0],[35,25,35,-2.2,600],[30,30,30,0,-600],
  [45,35,45,3.4,0],[30,25,30,-1.2,900],[40,30,40,-3.8,-900],[35,30,35,2.4,300],
  [30,30,30,0,-300],[25,25,25,5.2,0],[30,40,30,0,0],[35,30,35,2.8,-500],
  [35,30,35,-3.2,500],[30,35,30,1.8,0],[25,25,25,0,0],[35,30,35,-2.6,400],
  [30,35,30,3.0,-400],[35,30,35,0,0],[25,25,25,-4.4,0]
];
function easeIn(a,b,p){return a+(b-a)*p*p;}
function easeInOut(a,b,p){return a+(b-a)*(-Math.cos(p*Math.PI)/2+0.5);}
function buildTrack(){
  var segs=[],lastY=0;
  function addSeg(curve,y){var n=segs.length;segs.push({index:n,curve:curve,y:y});lastY=y;}
  ROADS.forEach(function(r){
    var enter=r[0],hold=r[1],leave=r[2],curve=r[3],dy=r[4];
    var sy=lastY,ey=sy+dy,total=enter+hold+leave,i;
    for(i=0;i<enter;i++)addSeg(easeIn(0,curve,i/enter),easeInOut(sy,ey,i/total));
    for(i=0;i<hold;i++)addSeg(curve,easeInOut(sy,ey,(enter+i)/total));
    for(i=0;i<leave;i++)addSeg(easeInOut(curve,0,i/leave),easeInOut(sy,ey,(enter+hold+i)/total));
  });
  return segs;
}
var TRACK = buildTrack();
var TRACK_LEN = TRACK.length * SEG;
function segAt(z){var n=TRACK.length;return TRACK[((Math.floor(z/SEG)%n)+n)%n];}
function steerTargetX(z){var ahead=segAt(z+SEG*14);return Math.max(-0.72,Math.min(0.72,-ahead.curve*0.16));}
/* --- item table (frozen from rollItemForPlace) --- */
var ITEM_KINDS=["bomb","pod","nitro","shield"];
function itemWeights(place,shieldUnlocked){
  if(place>=6)return shieldUnlocked?{bomb:30,pod:15,nitro:35,shield:20}:{bomb:30,pod:15,nitro:55,shield:0};
  if(place<=2)return shieldUnlocked?{bomb:35,pod:30,nitro:20,shield:15}:{bomb:50,pod:30,nitro:20,shield:0};
  return shieldUnlocked?{bomb:30,pod:25,nitro:30,shield:15}:{bomb:30,pod:25,nitro:30,shield:0};
}
function rngNext(st){st.rngS=(st.rngS+0x6D2B79F5)>>>0;var t=st.rngS;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;}
function createRollState(seed){return{rngS:(seed>>>0)||1,n:0,id:gameId(seed,0)};}
function gameId(seed,n){return "kartv2-"+(seed>>>0).toString(36)+"-"+(n|0);}
function rollItem(st,place,shieldUnlocked){
  var w=itemWeights(place,shieldUnlocked),tot=0,k;for(k in w)tot+=w[k];
  var r=rngNext(st)*tot;st.n++;
  for(var i=0;i<ITEM_KINDS.length;i++){k=ITEM_KINDS[i];r-=w[k];if(r<=0)return k;}
  return "nitro";
}
/* --- drift table --- */
var DRIFT={cap:1.4,threshold:0.45,boostCap:0.85,boostPer:0.62,proRaces:10,proMul:1.3};
function proBoostMul(races){return races>=DRIFT.proRaces?DRIFT.proMul:1;}
function driftRelease(charge,races){if(!(charge>DRIFT.threshold))return 0;var pro=proBoostMul(races);return Math.min(DRIFT.boostCap*pro,charge*DRIFT.boostPer*pro);}
/* --- difficulty declaration table --- */
var DIFFS={
  easy:{rival:0.86,top:0.94,follow:0.9,cornerK:0.038,cornerCap:0.17,spin:0.32,reaction:0.30,driftUse:0.5,itemEvery:1.2},
  normal:{rival:0.97,top:1.0,follow:0.9,cornerK:0.038,cornerCap:0.17,spin:0.32,reaction:0.15,driftUse:0.75,itemEvery:0.9},
  hard:{rival:1.06,top:1.03,follow:0.9,cornerK:0.038,cornerCap:0.17,spin:0.32,reaction:0.05,driftUse:1.0,itemEvery:0.7}
};
var BAND={gap:0.035,behind:1.10,ahead:0.93};
var RIVALS=[
  {name:"Roco",skill:0.995,lane:-0.45},{name:"Mint",skill:0.985,lane:0.40},
  {name:"Sora",skill:0.975,lane:-0.15},{name:"Hayate",skill:0.965,lane:0.62},
  {name:"Pom",skill:0.955,lane:-0.62},{name:"Jill",skill:0.945,lane:0.12},
  {name:"Taro",skill:0.935,lane:-0.30}
];
function rivalTargetSpeed(r,diff,playerProg,raceTime,gentle){
  var D=DIFFS[diff]||DIFFS.normal;
  var target=MAXS*D.rival*r.skill;
  var rz=((r.prog%TRACK_LEN)+TRACK_LEN)%TRACK_LEN;
  var c=segAt(rz);
  target*=1-Math.min(D.cornerCap,Math.abs(c.curve)*D.cornerK);
  var gap=r.prog-playerProg;
  if(gap<-TRACK_LEN*BAND.gap)target*=BAND.behind;
  else if(gap>TRACK_LEN*BAND.gap)target*=BAND.ahead;
  if(r.spinT>0)target*=D.spin;
  if(gentle)target*=0.55;
  return target;
}
function rivalLineX(r,raceTime){
  var rz=((r.prog%TRACK_LEN)+TRACK_LEN)%TRACK_LEN;
  return steerTargetX(rz)+r.lane*0.55+Math.sin(raceTime*0.5+r.wob)*0.05+(r.spinT>0?Math.sin(r.spinT*24)*0.22:0);
}
function placesOf(progs){
  var order=progs.map(function(p,i){return i;}).sort(function(a,b){return progs[b]-progs[a];});
  var out=new Array(progs.length);
  order.forEach(function(idx,rank){out[idx]=rank+1;});
  return out;
}
function playerPlace(playerProg,rivalProgs){var p=1;for(var i=0;i<rivalProgs.length;i++)if(rivalProgs[i]>playerProg)p++;return p;}
/* --- deterministic race simulation (bot + ghost replay) ---
   Mirrors the shell's race update: autopilot steering (racing
   line + traffic shade), drift on hard curves, boost release,
   shell speed model, shell rival model. No items, no spins —
   a clean-line race, which is what the strength gate measures. */
function simulate(seed,diff,steerInputs){
  var D=DIFFS[diff]||DIFFS.normal;
  var st=createRollState(seed);
  var rivals=RIVALS.map(function(r,i){
    return {name:r.name,skill:r.skill,lane:r.lane,prog:(RIVALS.length-i)*SEG*1.7+SEG*1.5,x:r.lane,speed:0,finished:false,finishTime:0,wob:rngNext(st)*6.28,spinT:0};
  });
  var pos=0,px=0,speed=0,driftCharge=0,drifting=false,boost=0,raceTime=0,dt=1/60;
  var events=[],inputs=[],steps=0,maxSteps=60*180;
  var startProg=0;
  while(steps<maxSteps){
    raceTime+=dt;steps++;
    var seg=segAt(pos),speedPct=speed/MAXS;
    var steer;
    if(steerInputs){
      steer=steerInputs[Math.min(steps-1,steerInputs.length-1)]||0;
    }else{
      var want=steerTargetX(pos)+Math.sin(raceTime*0.35)*0.1;
      for(var av=0;av<rivals.length;av++){var adv=rivals[av].prog-pos;if(adv>0&&adv<SEG*3.2&&Math.abs(rivals[av].x-px)<0.42)want+=(px>=rivals[av].x?0.38:-0.38);}
      want=Math.max(-0.85,Math.min(0.85,want));
      steer=Math.max(-1,Math.min(1,(want-px)*2.4));
    }
    inputs.push(Math.round(steer*100)/100);
    var driftIn=Math.abs(seg.curve)>3&&speedPct>0.75;
    var dx=dt*2.1*speedPct;
    px+=steer*dx*(drifting?1.35:1);
    px-=dx*speedPct*seg.curve*CENTRI*(drifting?0.55:1);
    px=Math.max(-2.4,Math.min(2.4,px));
    if(driftIn&&steer!==0&&speedPct>0.45){
      if(!drifting){drifting=true;driftCharge=0;}
      driftCharge=Math.min(DRIFT.cap,driftCharge+dt);
      speed-=MAXS*0.10*dt;
    }else{
      if(drifting){var b=driftRelease(driftCharge,0);if(b>0){boost=b;events.push({t:Math.round(raceTime*1000),ev:"boost",v:Math.round(b*1000)});}}
      drifting=false;driftCharge=0;
    }
    var top=MAXS*D.top*(boost>0?1.22:1);
    if(boost>0){boost-=dt;speed+=MAXS*0.55*dt;}
    else if(speed<top)speed+=ACCEL*dt*(speed>MAXS*0.8?0.55:1);
    else speed+=DECEL*dt;
    if(Math.abs(px)>1&&speed>MAXS/4.2)speed+=-MAXS*0.72*dt;
    speed=Math.max(0,Math.min(speed,MAXS*1.25));
    pos+=speed*dt;
    /* rival collisions: brush only (clean line gate) */
    for(var ci=0;ci<rivals.length;ci++){var rr=rivals[ci],dz=rr.prog-pos;if(dz>-SEG*0.9&&dz<SEG*0.9&&Math.abs(rr.x-px)<0.30&&speed>rr.speed*0.8&&speed<=rr.speed*1.25)speed*=0.88;}
    /* rivals */
    for(var ri=0;ri<rivals.length;ri++){
      var r=rivals[ri];if(r.finished)continue;
      var target=rivalTargetSpeed(r,diff,pos,raceTime,false);
      r.speed+=Math.max(-MAXS*0.5*dt,Math.min(MAXS*0.30*dt,target-r.speed));
      r.prog+=r.speed*dt;
      var line=rivalLineX(r,raceTime);
      var dzp=pos-r.prog;
      if(dzp>0&&dzp<SEG*2.4&&Math.abs(px-r.x)<0.34)line=r.x+(r.x>=px?0.4:-0.4);
      r.x+=Math.max(-dt*D.follow,Math.min(dt*D.follow,line-r.x));
      if(r.prog>=TRACK_LEN){r.finished=true;r.finishTime=raceTime*1000;}
    }
    if(pos>=TRACK_LEN){events.push({t:Math.round(raceTime*1000),ev:"finish"});break;}
  }
  var finished=pos>=TRACK_LEN;
  var place=playerPlace(Math.min(pos,TRACK_LEN),rivals.map(function(r){return Math.min(r.prog,TRACK_LEN);}));
  if(finished){var all=[pos].concat(rivals.map(function(r){return r.prog;}));place=placesOf(all)[0];}
  return {seed:seed>>>0,diff:diff,finished:finished,timeMs:Math.round(raceTime*1000),place:place,steps:steps,inputs:inputs,events:events,finalProg:Math.round(Math.min(pos,TRACK_LEN)),id:gameId(seed,1)};
}
function bot(seed,diff){var r=simulate(seed,diff||"normal",null);return {finished:r.finished,timeMs:r.timeMs,place:r.place,steps:r.steps,events:r.events.length,id:r.id};}
function makeGhost(seed,diff){var r=simulate(seed,diff||"normal",null);return {seed:seed>>>0,diff:diff||"normal",inputs:r.inputs,timeMs:r.timeMs,place:r.place,id:r.id};}
function replayGhost(g){if(!g||!Array.isArray(g.inputs))return null;var r=simulate(g.seed,g.diff,g.inputs);return {finished:r.finished,timeMs:r.timeMs,place:r.place,events:r.events,id:r.id};}
function nextCurve(pos){
  var ahead=segAt(pos+SEG*14),here=segAt(pos);
  return {curve:ahead.curve,dir:ahead.curve>0.3?"right":(ahead.curve<-0.3?"left":"straight"),strength:Math.abs(ahead.curve),driftNow:Math.abs(here.curve)>3};
}
function assistFor(snap){
  if(!snap)return null;
  var nc=nextCurve(snap.pos||0);
  var reason,reasonJa;
  if(snap.item==="nitro"){reason="Use nitro on the next straight — full boost with no curve to waste it on.";reasonJa="ニトロは次の直線で使うのがおすすめです。";}
  else if(snap.item==="bomb"){reason="A bomb pays off when a rival is just ahead of you.";reasonJa="ボムはライバルが少し前にいる時に使うのがおすすめです。";}
  else if(snap.item==="shield"){reason="Shield before the pack bunches up — it shrugs off one hard hit.";reasonJa="集団に入る前にシールドを使うのがおすすめです。";}
  else if(snap.item==="pod"){reason="Drop the pod where rivals behind must drive through.";reasonJa="ポッドは後ろのライバルが通る場所に置くのがおすすめです。";}
  else if(nc.driftNow){reason="You are in a hard curve — hold the drift and release after it for the boost.";reasonJa="強いカーブの中です。ドリフトを続けて、抜けてからブーストを解放しましょう。";}
  else if(nc.strength>3){reason="A hard curve is coming — start the drift as you enter it.";reasonJa="強いカーブが近づいています。入り口でドリフトを始めましょう。";}
  else if(nc.strength>0.3){reason="A gentle curve is coming — lean toward the inside early.";reasonJa="ゆるいカーブが近づいています。早めに内側へ寄りましょう。";}
  else{reason="Straight road ahead — hold the racing line and build speed.";reasonJa="直線です。ラインを保って速度を乗りましょう。";}
  return {curve:nc.curve,dir:nc.dir,strength:nc.strength,item:snap.item||"",reason:reason,reasonJa:reasonJa};
}
global.KartCoreV2={
  SEG:SEG,MAXS:MAXS,TRACK:TRACK,TRACK_LEN:TRACK_LEN,ITEM_KINDS:ITEM_KINDS,
  itemWeights:itemWeights,DRIFT:DRIFT,proBoostMul:proBoostMul,driftRelease:driftRelease,
  DIFFS:DIFFS,BAND:BAND,RIVALS:RIVALS,segAt:segAt,steerTargetX:steerTargetX,
  createRollState:createRollState,rollItem:rollItem,gameId:gameId,
  rivalTargetSpeed:rivalTargetSpeed,rivalLineX:rivalLineX,placesOf:placesOf,playerPlace:playerPlace,
  simulate:simulate,bot:bot,makeGhost:makeGhost,replayGhost:replayGhost,
  nextCurve:nextCurve,assistFor:assistFor
};
})(typeof window!=="undefined"?window:globalThis);
