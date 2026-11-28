/* =========================================================
   INTERAKTION & STORY
   ========================================================= */
/* ---------- Missionen 2–7: Ort, Texte, Teile ----------
   at: Automat (Marker) · ix,iz: Stelle zum Benutzen · gate: wo man auf die Freigabe wartet · tilda: wo Tilda steht */
const MDEF={
 2:{name:"den Snackautomaten",at:SNACK,h:4.6,ix:SNACK.x,iz:SNACK.z+2.5,gate:{x:0,z:5.2,h:3.4},tilda:{x:4.5,z:-10.5,ry:-.6},
   lTry:"Snackautomat ausprobieren",lFix:"Snackautomat reparieren",lDone:"Snack kaufen",
   go:"Geh ins Dorf und probier den Snackautomaten aus.",where:"in den grünen Kisten im Dorf",fix:"Repariere den Snackautomaten.",
   gateSay:"Die Brücke ins Dorf ist noch gesperrt. Deine Lehrkraft muss Mission 2 freigeben.",
   intro:["Da bist du ja! Willkommen im Dorf.","Siehst du den roten Snackautomaten? Er spinnt, seit der Sturm vorbei ist.","Probier ihn einfach mal aus!"],
   done:["Der Snackautomat läuft wieder – super!","Als Nächstes ist das Leuchtturm-Licht dran. Deine Lehrkraft muss Mission 3 freigeben. Frag sie danach!"],
   tryFn:()=>openSnackTry(),fixFn:()=>openMission2(),doneFn:()=>say("Du",["Münze einwerfen, Taste drücken – ein Snack fällt heraus. Lecker!"])},
 3:{name:"das Leuchtturm-Licht",at:LIGHT,h:16,ix:LIGHT.x-3.4,iz:LIGHT.z+3.2,gate:{x:30,z:-14,h:3},tilda:{x:37,z:-21,ry:1.2},
   lTry:"Leuchtturm-Licht ausprobieren",lFix:"Leuchtturm-Licht reparieren",lDone:"Licht ansehen",
   go:"Geh zum Leuchtturm und probier das Licht aus.",where:"in den blauen Kisten am Leuchtturm",fix:"Repariere das Leuchtturm-Licht.",
   gateSay:"Das Tor zum Leuchtturm ist zu. Deine Lehrkraft muss Mission 3 freigeben.",
   intro:["Hier ist der Leuchtturm. Nachts zeigt sein Licht den Schiffen den Weg.","Aber seit dem Sturm macht das Licht, was es will. Probier den Schaltkasten aus!"],
   done:["Das Licht leuchtet wieder richtig. Die Schiffe finden den Hafen!","Weiter geht es im Wald bei der Zugbrücke. Deine Lehrkraft muss Mission 4 freigeben."],
   tryFn:()=>openTry(3),fixFn:()=>openMission3(),doneFn:()=>say("Du",["Das Licht blinkt hell über das Meer. Perfekt!"])},
 4:{name:"die Zugbrücke",at:{x:BRIDGE4.x,z:CANAL_Z+1},h:4.4,ix:BRIDGE4.x+4.4,iz:CANAL_Z+6.2,gate:{x:-28,z:-14,h:3},tilda:{x:-34,z:-12,ry:-1},
   lTry:"Zugbrücke ausprobieren",lFix:"Zugbrücke reparieren",lDone:"Zugbrücke ansehen",
   go:"Geh in den Wald und probier die Zugbrücke aus.",where:"in den grünen Kisten im Wald",fix:"Repariere die Zugbrücke.",
   gateSay:"Das Tor zum Wald ist zu. Deine Lehrkraft muss Mission 4 freigeben.",
   intro:["Das ist die Zugbrücke über den Kanal. Sie geht hoch, wenn ein Schiff durchfahren will.","Gerade fährt sie hoch und runter, wie sie will. Probier die Steuerung aus!"],
   done:["Die Zugbrücke funktioniert! Hinter dem Kanal liegt der Hafen.","Deine Lehrkraft muss Mission 5 freigeben, dann lassen wir die Brücke für dich herunter."],
   tryFn:()=>openTry(4),fixFn:()=>openMission4(),doneFn:()=>say("Du",["Die Zugbrücke macht genau, was dein Diagramm sagt."])},
 5:{name:"den Hafenkran",at:CRANE,h:11,ix:CRANE.x+2.6,iz:CRANE.z+4,gate:{x:BRIDGE4.x,z:CANAL_Z+4.2,h:3},tilda:{x:-44,z:-34,ry:.6},
   lTry:"Hafenkran ausprobieren",lFix:"Hafenkran reparieren",lDone:"Kran ansehen",
   go:"Geh über die Zugbrücke zum Hafen und probier den Kran aus.",where:"in den grauen Kisten am Hafen",fix:"Repariere den Hafenkran.",
   gateSay:"Die Zugbrücke ist oben. Deine Lehrkraft muss Mission 5 freigeben.",
   intro:["Der Hafen! Mit dem Kran werden Kisten auf das Schiff geladen.","Probier den Kran aus."],
   done:["Der Kran lädt wieder Kisten aufs Schiff.","Als Nächstes geht es zum Bunker am Berg. Deine Lehrkraft muss Mission 6 freigeben."],
   tryFn:()=>openTry(5),fixFn:()=>openMission5(),doneFn:()=>say("Du",["Hoch, schwenken, ablassen – der Kran arbeitet fleißig."])},
 6:{name:"das Bunker-Codeschloss",at:BUNKER,h:5.2,ix:BUNKER.x-2.6,iz:BUNKER.z,gate:{x:-28,z:-46,h:3},tilda:{x:-24.5,z:-43.5,ry:1.2},
   lTry:"Codeschloss ausprobieren",lFix:"Codeschloss knacken",lDone:"Mit dem Aufzug zum Gipfel",
   go:"Geh zum Bunker am Berg und probier das Codeschloss aus.",where:"in den lila Kisten am Berg",fix:"Finde den Code für das Bunker-Schloss.",
   gateSay:"Das Tor zum Berg ist zu. Deine Lehrkraft muss Mission 6 freigeben.",
   intro:["Im Bunker ist ein Aufzug. Er fährt hinauf zum Gipfel – zum Heißluftballon!","Aber die Tür hat ein Codeschloss. Probier es aus."],
   done:["Die Bunkertür ist offen!","Der Aufzug zum Gipfel ist noch gesperrt. Deine Lehrkraft muss Mission 7 freigeben."],
   tryFn:()=>openTry(6),fixFn:()=>openMission6(),doneFn:()=>goTop()},
 7:{name:"den Heißluftballon",at:BALLOON,top:1,h:TOPY+8.6,ix:BALLOON.x,iz:BALLOON.z+2.2,gate:{x:BUNKER.x,z:BUNKER.z,h:5.2},tilda:{x:-1.6,z:-44.1,ry:2.6,top:1},
   lTry:"Ballon ausprobieren",lFix:"Ballon-Automat bauen",lDone:"Ballon ansehen",
   go:"Fahr mit dem Aufzug auf den Gipfel und probier den Ballon aus.",where:"in der orangen Kiste auf dem Gipfel",fix:"Baue den Automaten für den Ballon.",
   gateSay:"Der Aufzug ist gesperrt. Deine Lehrkraft muss Mission 7 freigeben.",
   intro:["Da ist er: der Heißluftballon! Er bringt dich nach Hause.","Aber seine Steuerung ist völlig kaputt. Probier sie aus."],
   done:["Du hast alle Automaten der Insel repariert!"],
   tryFn:()=>openTry(7),fixFn:()=>openMission7(),doneFn:()=>say("Du",["Der Ballon ist bereit. Was für ein Abenteuer!"])}
};
const SAY_M1_DONE=["Super gemacht! Die Tür funktioniert wieder.","Für die nächste Mission muss deine Lehrkraft den Weg ins Dorf freigeben. Melde dich bei ihr!"];
const seen=n=>!!S.f["m"+n+"seen"];
const done=n=>!!S.f["m"+n+"done"];
const partsGot=n=>partsOf(n).filter(got).length;
// aktuelle Hauptmission (erste noch nicht geschaffte), 8 = alle geschafft
function curMission(){for(let n=1;n<=7;n++)if(!done(n))return n;return 8;}
function tildaSpot(){
  if(!S||!S.f.m1done)return {x:-5,z:27,ry:.5};
  const n=curMission();if(n>7)return MDEF[7].tilda;
  if(missionOpen(n))return MDEF[n].tilda;
  return n===2?{x:-5,z:27,ry:.5}:MDEF[n-1].tilda;}

const sameLevel=o=>(o.top?1:0)===(S.top?1:0);
const INTER=[
 {get x(){return TILDA.x},get z(){return TILDA.z},get top(){return TILDA.top},r:3.4,l:"Mit Tilda sprechen",a:talkTilda},
 ...Object.keys(CHESTS).map(id=>({x:CHESTS[id].obj.x,z:CHESTS[id].obj.z,top:isTop(CHESTS[id]),r:id==="werkzeug"?3:2.8,l:"Kiste öffnen",ok:()=>!chestOpen(id),a:()=>openChest(id)})),
 {x:HUT.x,z:HUT.z+4.6,r:3.4,l:()=>S.f.m1done?"Tür benutzen":"Tür untersuchen",a:useDoor},
 {x:0,z:7,r:3.4,l:"Schranke ansehen",ok:()=>!barrierOpen(),a:()=>say("Tilda",[S.f.m1done?MDEF[2].gateSay:"Die Brücke ist gesperrt. Repariere zuerst die Tür der Strandhütte!"])},
 ...[3,4,6].map(n=>({x:MDEF[n].gate.x+(n===3?-2.5:2.5),z:MDEF[n].gate.z,r:3,l:"Tor ansehen",ok:()=>!missionOpen(n),a:()=>say("Tilda",[done(n-1)?MDEF[n].gateSay:"Hier kommst du später hin. Repariere zuerst die anderen Automaten."])})),
 {x:BRIDGE4.x,z:CANAL_Z+4.6,r:2.6,l:"Zugbrücke ansehen",ok:()=>done(4)&&!missionOpen(5),a:()=>say("Tilda",[MDEF[5].gateSay])},
 ...[2,3,4,5,6,7].map(n=>({x:MDEF[n].ix,z:MDEF[n].iz,top:MDEF[n].top,r:3.2,l:()=>done(n)?MDEF[n].lDone:seen(n)?MDEF[n].lFix:MDEF[n].lTry,ok:()=>n===6&&done(6)?missionOpen(7):(missionOpen(n)||done(n)),a:()=>useAutomat(n)})),
 {x:BUNKER.x-2.6,z:BUNKER.z,r:3.2,l:"Aufzug ansehen",ok:()=>done(6)&&!missionOpen(7),a:()=>say("Tilda",[MDEF[7].gateSay])},
 {x:LIFT_TOP.x+1.6,z:LIFT_TOP.z+.6,top:1,r:2.2,l:"Mit dem Aufzug nach unten",a:()=>goDown()}
];
let near=null;
function lbl(i){return typeof i.l==="function"?i.l():i.l;}
function interact(){if(near)near.a();}
document.getElementById("prompt").onclick=()=>{if(mode==="play")interact();};

function talkTilda(){
  if(!S.f.intro){S.f.intro=1;say("Tilda",[
   "Ahoi, "+esc(S.name)+"! Ich bin Tilda, die Mechanikerin dieser Insel.",
   "Du bist hier gestrandet. Der Sturm hat dein Boot kaputt gemacht – und alle Automaten der Insel durcheinandergebracht!",
   "Oben auf dem Berg steht ein Heißluftballon. Der bringt dich nach Hause. Aber dafür müssen wir Automat für Automat reparieren.",
   "Zuerst brauchst du Werkzeug. Meine Werkzeugkiste liegt am Strand, rechts neben deinem Boot. Hol sie!"],()=>{updTask();autosave();});return;}
  if(!got("book")||!got("wrench"))return say("Tilda",[S.f.chest?"Klick auf das Handbuch und den Schraubenschlüssel in der Kiste. Dann fliegen sie in deinen Rucksack.":"Meine Werkzeugkiste liegt am Strand, rechts neben deinem Boot."]);
  if(!S.f.m1done)return say("Tilda",["Siehst du die Tür der Strandhütte? Sie geht auf und zu, wie sie will!","Geh hin und untersuche sie. Ich helfe dir bei der Reparatur."]);
  const n=curMission();
  if(n>7)return say("Tilda",["Du hast alle Automaten der Insel repariert. Du bist ein echter Profi!","Du kannst die Insel weiter erkunden. Alle Wissenskarten findest du in deinem Handbuch."]);
  if(!missionOpen(n))return say("Tilda",n===2?SAY_M1_DONE:MDEF[n-1].done);
  if(!seen(n))return say("Tilda",MDEF[n].intro);
  const need=partsOf(n).length,have=partsGot(n);
  if(have<need)return say("Tilda",["Für die Reparatur brauchen wir noch Teile. Sie liegen "+MDEF[n].where+".","Du hast schon "+have+" von "+need+"."]);
  say("Tilda",["Du hast alle Teile! Jetzt können wir "+MDEF[n].name+" reparieren."]);
}
function useAutomat(n){
  const d=MDEF[n];
  if(done(n))return d.doneFn();
  if(!seen(n))return d.tryFn();
  const need=partsOf(n).length,have=partsGot(n);
  if(have<need)return say("Tilda",["Ohne die fehlenden Teile können wir nicht reparieren.","Sie liegen "+d.where+". Du hast "+have+" von "+need+"."]);
  d.fixFn();
}
// nach dem Ausprobieren: Teile suchen
function markSeen(n){S.f["m"+n+"seen"]=1;autosave();ov.classList.add("hidden");ovBox.dataset.lock="";mode="play";updTask();toast("Such die Teile "+MDEF[n].where+"!");}
function openChest(id){
  const ch=CHESTS[id];
  if(ch.m>1&&!seen(ch.m))return say("Du",["Eine verschlossene Kiste. Vielleicht brauche ich sie später.","Schau dir zuerst "+MDEF[ch.m].name+" an."]);
  S.f[ch.flag]=1;ch.obj.t=0;autosave();updTask();
  if(id==="werkzeug")return say("Du",["In der Kiste liegen ein Handbuch und ein Schraubenschlüssel.","<b>Klick sie mit der Maus an</b> – dann fliegen sie in deinen Rucksack!"]);
  toast("Klick auf den Gegenstand, um ihn aufzuheben!");
}
function onCollected(k){
  if((k==="book"||k==="wrench")&&got("book")&&got("wrench"))
    return setTimeout(()=>say("Du",["Super! Das Mechaniker-Handbuch und der Schraubenschlüssel sind in deinem Rucksack.","Im Handbuch sammelst du ab jetzt alle Wissenskarten. Den Rucksack öffnest du mit <b>I</b>, das Handbuch mit <b>H</b>."],updTask),900);
  const n=PART_OF[k];if(n>1&&partsGot(n)===partsOf(n).length)setTimeout(()=>toast("✅ Alle Teile gefunden! Zurück zu "+MDEF[n].name.replace(/^(den|die|das) /,"")+"."),1200);
}
function useDoor(){
  if(S.f.m1done){doorOpen=!doorOpen;return;}
  if(!S.f.intro)return say("Du",["Die Tür geht ständig auf und zu... Vielleicht weiß die Frau mit dem gelben Helm mehr?"]);
  if(!got("wrench"))return say("Tilda",["Ohne Werkzeug kannst du nichts reparieren. Hol zuerst meine Werkzeugkiste vom Strand!"]);
  openMission1();
}
// Aufzug zwischen Bunker und Gipfel
function goTop(){S.top=1;player.position.set(-1.8,TOPY,-46.4);S.x=-1.8;S.z=-46.4;player.rotation.y=Math.PI*.75;S.ry=player.rotation.y;
  camera.position.set(-1.8,TOPY+9,-33);banner("Gipfel 🏔️",1400);autosave();updTask();}
function goDown(){S.top=0;player.position.set(-18.5,groundY(-18.5,-46),-46);S.x=-18.5;S.z=-46;player.rotation.y=-Math.PI/2;S.ry=player.rotation.y;
  camera.position.set(-18.5,10,-33);autosave();updTask();}

/* ---------- Dialog ---------- */
let dQueue=[],dCb=null,prevMode="play";
function say(who,lines,cb){dQueue=lines.slice();dCb=cb||null;prevMode=mode==="ui"?"ui":"play";mode="dialog";
  document.getElementById("dWho").textContent=who;document.getElementById("dFace").innerHTML=who==="Tilda"?tildaSVG(92):playerFaceSVG(92);
  document.getElementById("dialog").classList.remove("hidden");nextLine();}
function nextLine(){if(!dQueue.length){document.getElementById("dialog").classList.add("hidden");mode=prevMode;const cb=dCb;dCb=null;if(cb)cb();return;}
  document.getElementById("dSay").innerHTML=dQueue.shift();}
document.getElementById("dialog").onclick=()=>{if(mode==="dialog")nextLine();};

/* ---------- Aufgabe / Marker ---------- */
function T(o,x,z,h,t,top){return {x,z,h:(top?TOPY:0)+h,t,top:!!top};}
function currentTarget(){
  if(!S.f.intro)return T(0,TILDA.x,TILDA.z,5.3,"Sprich mit Tilda – der Frau mit dem gelben Helm.");
  if(!S.f.chest)return T(0,CHEST.x,CHEST.z,2.4,"Finde Tildas Werkzeugkiste am Strand.");
  if(!got("book")||!got("wrench"))return T(0,CHEST.x,CHEST.z,4,"Klick auf die Sachen in der Kiste, um sie in deinen Rucksack zu packen.");
  if(!S.f.m1done)return T(0,HUT.x,HUT.z+3.6,6.2,"Mission 1: Repariere die verrückte Tür der Strandhütte.");
  const n=curMission();
  if(n>7)return T(0,TILDA.x,TILDA.z,5.3,"Du hast alle Automaten repariert! Erkunde die Insel weiter.",TILDA.top);
  const d=MDEF[n];
  if(!missionOpen(n))return T(0,d.gate.x,d.gate.z,d.gate.h,"Mission "+(n-1)+" geschafft! Frag deine Lehrkraft nach der Freigabe für Mission "+n+".");
  if(d.top&&!S.top)return T(0,BUNKER.x,BUNKER.z,5.2,"Mission 7: Fahr mit dem Aufzug im Bunker auf den Gipfel.");
  if(!seen(n))return T(0,d.at.x,d.at.z,d.h-(d.top?TOPY:0),"Mission "+n+": "+d.go,d.top);
  const need=partsOf(n).length,have=partsGot(n);
  if(have<need){
    const id=chestsOf(n).find(id=>!CHESTS[id].items.every(got));const o=CHESTS[id].obj;
    return T(0,o.x,o.z,chestOpen(id)?4:2.2,chestOpen(id)?"Mission "+n+": Klick auf den Gegenstand über der Kiste, um ihn aufzuheben ("+have+"/"+need+").":"Mission "+n+": Finde die Teile "+d.where+" ("+have+"/"+need+").",d.top);}
  return T(0,d.at.x,d.at.z,d.h-(d.top?TOPY:0),"Mission "+n+": "+d.fix,d.top);
}
function updTask(){document.getElementById("taskTxt").textContent=currentTarget().t;}
let toastT=null;function toast(t){const e=document.getElementById("toast");e.textContent=t;e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,2600);}
function banner(t,ms=2200){const b=document.getElementById("banner");document.getElementById("bannerTxt").innerHTML=t;b.classList.remove("hidden");setTimeout(()=>b.classList.add("hidden"),ms);}

