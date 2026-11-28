/* =========================================================
   INTERAKTION & STORY
   ========================================================= */
const INTER=[
 {get x(){return TILDA.x},get z(){return TILDA.z},r:3.4,l:"Mit Tilda sprechen",a:talkTilda},
 {x:CHEST.x,z:CHEST.z,r:3,l:"Kiste öffnen",ok:()=>!S.f.chest,a:openChest},
 {x:HUT.x,z:HUT.z+4.6,r:3.4,l:()=>S.f.m1done?"Tür benutzen":"Tür untersuchen",a:useDoor},
 {x:0,z:7,r:3.4,l:"Schranke ansehen",ok:()=>!barrierOpen(),a:()=>say("Tilda",[S.f.m1done?"Die Brücke ins Dorf ist noch gesperrt. Deine Lehrkraft muss Mission 2 freigeben.":"Die Brücke ist gesperrt. Repariere zuerst die Tür der Strandhütte!"])},
 {x:SNACK.x,z:SNACK.z+2.5,r:3.4,l:()=>S.f.m2done?"Snack kaufen":S.f.m2seen?"Snackautomat reparieren":"Snackautomat ausprobieren",a:useSnack},
 ...CRATES.map((c,i)=>({x:c.x,z:c.z,r:2.8,l:"Kiste öffnen",ok:()=>!S.f["k"+(i+1)],a:()=>openCrate(i)}))
];
let near=null;
function lbl(i){return typeof i.l==="function"?i.l():i.l;}
function interact(){if(near)near.a();}
document.getElementById("prompt").onclick=()=>{if(mode==="play")interact();};

function talkTilda(){
  if(!S.f.intro){S.f.intro=1;say("Tilda",[
   "Ahoi, "+S.name+"! Ich bin Tilda, die Mechanikerin dieser Insel.",
   "Du bist hier gestrandet. Der Sturm hat dein Boot kaputt gemacht – und alle Automaten der Insel durcheinandergebracht!",
   "Oben auf dem Berg steht ein Heißluftballon. Der bringt dich nach Hause. Aber dafür müssen wir Automat für Automat reparieren.",
   "Zuerst brauchst du Werkzeug. Meine Werkzeugkiste liegt am Strand, rechts neben deinem Boot. Hol sie!"],()=>{updTask();autosave();});return;}
  if(!S.f.chest)return say("Tilda",["Meine Werkzeugkiste liegt am Strand, rechts neben deinem Boot."]);
  if(!S.f.m1done)return say("Tilda",["Siehst du die Tür der Strandhütte? Sie geht auf und zu, wie sie will!","Geh hin und untersuche sie. Ich helfe dir bei der Reparatur."]);
  if(!un("m2"))return say("Tilda",["Super gemacht! Die Tür funktioniert wieder.","Für die nächste Mission muss deine Lehrkraft den Weg ins Dorf freigeben. Melde dich bei ihr!"]);
  if(!S.f.m2seen)return say("Tilda",["Da bist du ja! Willkommen im Dorf.","Siehst du den roten Snackautomaten? Er spinnt, seit der Sturm vorbei ist.","Probier ihn einfach mal aus!"]);
  if(!S.f.m2done){const n=fetzenCount();
    if(n<3)return say("Tilda",["Die Bedienungsanleitung ist in drei Fetzen zerrissen. Sie liegen in den grünen Kisten hier im Dorf.","Du hast schon "+n+" von 3 Fetzen."]);
    return say("Tilda",["Du hast alle drei Fetzen! Jetzt können wir den Snackautomaten reparieren. Geh zum Automaten."]);}
  if(!un("m3"))return say("Tilda",["Der Snackautomat läuft wieder – super!","Für die nächste Mission muss deine Lehrkraft das Leuchtturm-Licht freigeben. Frag sie danach!"]);
  say("Tilda",["Mission 3 ist freigegeben. Sie wird gerade noch gebaut – bald geht es weiter!"]);
}
/* ---------- Mission 2: Snackautomat und Kisten im Dorf ---------- */
const fetzenCount=()=>[1,2,3].filter(i=>S.f["k"+i]).length;
function useSnack(){
  if(S.f.m2done)return say("Du",["Münze einwerfen, Taste drücken – ein Snack fällt heraus. Lecker!","Der Automat funktioniert wieder."]);
  if(!S.f.m2seen)return openSnackTry();
  if(fetzenCount()<3)return say("Tilda",["Ohne Bedienungsanleitung können wir den Automaten nicht reparieren.","Such die Fetzen in den grünen Kisten im Dorf. Du hast "+fetzenCount()+" von 3."]);
  openMission2();
}
function openCrate(i){
  if(!S.f.m2seen)return say("Du",["Eine alte grüne Kiste. Vielleicht brauche ich sie später.","Schau dir zuerst den Snackautomaten an."]);
  S.f["k"+(i+1)]=1;const key="fetzen"+(i+1);if(!S.inv.includes(key))S.inv.push(key);CRATES[i].t=0;
  const n=fetzenCount();
  say("Du",["Du hast gefunden: 🧾 einen Fetzen der Bedienungsanleitung!",n<3?"Du hast jetzt "+n+" von 3 Fetzen. Such weiter!":"Das war der letzte Fetzen! Bring alle drei zum Snackautomaten."],()=>{updTask();autosave();toast("🎒 Anleitungsfetzen "+n+"/3");});
}
function openChest(){
  S.f.chest=1;S.inv.push("book","wrench");chestObj.t=0;
  say("Du",["Du hast gefunden: 📒 das Mechaniker-Handbuch und 🔧 einen Schraubenschlüssel!","Im Handbuch sammelst du ab jetzt alle Wissenskarten. Du öffnest es mit H."],()=>{updTask();autosave();toast("🎒 2 neue Gegenstände im Inventar");});
}
function useDoor(){
  if(S.f.m1done){doorOpen=!doorOpen;return;}
  if(!S.f.intro)return say("Du",["Die Tür geht ständig auf und zu... Vielleicht weiß die Frau mit dem gelben Helm mehr?"]);
  if(!S.f.chest)return say("Tilda",["Ohne Werkzeug kannst du nichts reparieren. Hol zuerst meine Werkzeugkiste vom Strand!"]);
  openMission1();
}

/* ---------- Dialog ---------- */
let dQueue=[],dCb=null,prevMode="play";
function say(who,lines,cb){dQueue=lines.slice();dCb=cb||null;prevMode=mode==="ui"?"ui":"play";mode="dialog";
  document.getElementById("dWho").textContent=who;document.getElementById("dFace").innerHTML=who==="Tilda"?tildaSVG(92):playerFaceSVG(92);
  document.getElementById("dialog").classList.remove("hidden");nextLine();}
function nextLine(){if(!dQueue.length){document.getElementById("dialog").classList.add("hidden");mode=prevMode;const cb=dCb;dCb=null;if(cb)cb();return;}
  document.getElementById("dSay").innerHTML=dQueue.shift();}
document.getElementById("dialog").onclick=()=>{if(mode==="dialog")nextLine();};

/* ---------- Aufgabe / Marker ---------- */
function currentTarget(){
  if(!S.f.intro)return{x:TILDA.x,z:TILDA.z,h:5.3,t:"Sprich mit Tilda – der Frau mit dem gelben Helm."};
  if(!S.f.chest)return{x:CHEST.x,z:CHEST.z,h:2.4,t:"Finde Tildas Werkzeugkiste am Strand."};
  if(!S.f.m1done)return{x:HUT.x,z:HUT.z+3.6,h:6.2,t:"Mission 1: Repariere die verrückte Tür der Strandhütte."};
  if(!un("m2"))return{x:0,z:5.2,h:3.4,t:"Mission 1 geschafft! Frag deine Lehrkraft nach der Freigabe für Mission 2."};
  if(!S.f.m2seen)return{x:SNACK.x,z:SNACK.z,h:4.6,t:"Mission 2: Geh ins Dorf und probier den Snackautomaten aus."};
  if(!S.f.m2done){
    const i=CRATES.findIndex((c,j)=>!S.f["k"+(j+1)]);
    if(i>=0)return{x:CRATES[i].x,z:CRATES[i].z,h:2.2,t:"Mission 2: Finde die Fetzen der Anleitung in den grünen Kisten im Dorf ("+fetzenCount()+"/3)."};
    return{x:SNACK.x,z:SNACK.z,h:4.6,t:"Mission 2: Repariere den Snackautomaten."};}
  if(!un("m3"))return{x:TILDA.x,z:TILDA.z,h:5.3,t:"Mission 2 geschafft! Frag deine Lehrkraft nach der Freigabe für Mission 3."};
  return{x:TILDA.x,z:TILDA.z,h:5.3,t:"Mission 3 ist freigegeben. Sie kommt bald ins Spiel!"};
}
function updTask(){document.getElementById("taskTxt").textContent=currentTarget().t;}
let toastT=null;function toast(t){const e=document.getElementById("toast");e.textContent=t;e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,2600);}
function banner(t,ms=2200){const b=document.getElementById("banner");document.getElementById("bannerTxt").innerHTML=t;b.classList.remove("hidden");setTimeout(()=>b.classList.add("hidden"),ms);}

