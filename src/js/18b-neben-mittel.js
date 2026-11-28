/* =========================================================
   NEBENMISSIONEN PAKET 2 – mittel (nach Mission 4)
   ========================================================= */
Object.assign(NAME2,{mbereit:"BEREIT",mwasch:"WASCHEN",mschleu:"SCHLEUDERN",mfertig:"FERTIG",f0:"EG",f1:"1. STOCK",f2:"2. STOCK",ftuer:"TÜR",szu:"ZU",sspielt:"SPIELT",spause:"PAUSE"});

/* ---------- 4 · Die Waschmaschine ---------- */
const N4_DEV={mbereit:{ic:"🧺",bg:"#e9eef5"},mwasch:{ic:"🫧",bg:"#cdeeff"},mschleu:{ic:"🌀",bg:"#9fe0ff"},mfertig:{ic:"👕",bg:"#d9ffe2"}};
const N4_DIAG={nodes:[{k:"mbereit",x:110,y:85},{k:"mwasch",x:530,y:85},{k:"mschleu",x:530,y:250},{k:"mfertig",x:110,y:250}],start:"mbereit",
  arrows:[{from:"mbereit",to:"mwasch",label:"Start"},{from:"mwasch",to:"mschleu",label:"Zeit um"},{from:"mschleu",to:"mfertig",label:"Zeit um"},{from:"mfertig",to:"mbereit",label:"Tür auf",out:"saubere Wäsche"}]};
const N4_ROWS=[["mbereit","Start"],["mwasch","Zeit um"],["mschleu","Zeit um"],["mfertig","Tür auf"],["mwasch","Tür auf"],["mbereit","Zeit um"]];
const n4next=(st,inp)=>{const r=step2(N4_DIAG.arrows,st,inp);return r?r.to:st;};
SCFG[4]={steps:["Ausprobieren","Plan lesen","Tabelle ausfüllen","Testen"],
 tips:[["Drück die Knöpfe nacheinander.","Wäscht die Maschine in der richtigen Reihenfolge?","Was ist falsch daran?"],
  ["Such den Kreis WASCHEN.","Welcher Pfeil führt von WASCHEN weg?","Was steht an diesem Pfeil?"],
  ["Jede Zeile ist ein Pfeil – oder es gibt keinen Pfeil.","Kein passender Pfeil? Dann bleibt die Maschine im gleichen Zustand.","Während des Waschens bleibt die Tür zu."],
  ["Wasch einmal Wäsche bis zum Ende.","Am Ende brauchst du „Tür auf“.","Probier auch eine Eingabe ohne Pfeil."]]};
SRENDER[4]=function(){const s=sw.step;
  if(s===0)sideTry({intro:"Die Waschmaschine am Leuchtturm ist kaputt. Probier sie aus!",inputs:["Start","Zeit um","Tür auf"],states:["mbereit","mwasch","mschleu","mfertig"],dev:N4_DEV,junk:"nasse Wäsche",
    outro:"Sie schleudert, bevor sie wäscht, und die Tür geht mittendrin auf! Wir schreiben ihr eine neue Zustandstabelle."});
  else if(s===1){sshell("Das ist der Plan der Waschmaschine. Lies ihn genau.",diagram2(N4_DIAG)+qHtml("q1","Die Maschine WÄSCHT. Was muss passieren, damit sie SCHLEUDERT?",["Start drücken","Die Zeit ist um.","Tür auf"]),false);
    bindQ("q1",1,()=>{setBubble("Richtig: <b>Zeit um</b>.","good");enableNext(sideNext);},"Folge dem Pfeil, der von WASCHEN weggeht.");}
  else if(s===2)tableTask("Übertrage den Plan in die <b>Zustandstabelle</b>. Achtung: Bei zwei Zeilen gibt es keinen Pfeil!",{rows:N4_ROWS,states:["mbereit","mwasch","mschleu","mfertig"],next:n4next,diag:N4_DIAG},sideNext);
  else testTask("Teste die Maschine: Wasch einmal Wäsche bis zum Ende und hol sie heraus. Probier auch eine Eingabe ohne Pfeil.",
    {diag:N4_DIAG,dev:N4_DEV,inputs:["Start","Zeit um","Tür auf"],goal:w=>w.outs>=1&&w.stay>=1,stat:w=>`👕 Wäsche fertig: ${w.outs?"✓":"–"} · Eingabe ohne Pfeil: ${w.stay?"✓":"–"}`,okText:"Blitzsauber!"},
    ()=>finishSide(4,["Toll! Die Waschmaschine wäscht wieder in der richtigen Reihenfolge."]));
};

/* ---------- 5 · Der Fahrstuhl ---------- */
const N5_DEV={f0:{ic:"🛗",bg:"#e9eef5"},f1:{ic:"⬆️",bg:"#fff3b0"},f2:{ic:"🔝",bg:"#d9ffe2"}};
const N5_ROWS=[["f0","hoch","f1"],["f1","hoch","f2"],["f2","runter","f1"],["f1","runter","f0"]];
const N5_ARROWS=N5_ROWS.map(r=>({from:r[0],to:r[2],label:r[1]}));
const N5_TAB=`<table class="ztab sm"><tr><th>Zustand vorher</th><th>Eingabe</th><th>Zustand nachher</th></tr>${N5_ROWS.map(r=>`<tr><td><b>${NAME2[r[0]]}</b></td><td>${r[1]}</td><td><b>${NAME2[r[2]]}</b></td></tr>`).join("")}</table><div style="text-align:center;font-weight:700">Der Fahrstuhl startet im <b>EG</b>.</div>`;
SCFG[5]={steps:["Ausprobieren","Tabelle lesen","Diagramm zeichnen","Testen"],
 tips:[["Drück hoch und runter.","Fährt er immer in die richtige Richtung?","Hier stimmt etwas nicht."],
  ["Zähle die verschiedenen Zustände.","Schau in beide Zustands-Spalten.","Die Tür ist kein Stockwerk."],
  ["Setze für jedes Stockwerk einen Kreis.","Jede Tabellenzeile wird ein Pfeil.","Zum Schluss den Startzustand markieren."],
  ["Fahr in jedes Stockwerk.","Drück auch einmal „hoch“ im 2. Stock.","Was passiert, wenn es keinen Pfeil gibt?"]]};
SRENDER[5]=function(){const s=sw.step;
  if(s===0)sideTry({intro:"Im Wald steht ein Aussichtsturm mit Fahrstuhl. Der spinnt! Probier ihn aus.",inputs:["hoch","runter"],states:["f0","f1","f2"],dev:N5_DEV,
    outro:"Er fährt mal hoch, mal runter – egal, was du drückst! Zeichnen wir einen neuen Plan."});
  else if(s===1){sshell("Das ist die Tabelle des Fahrstuhls.",N5_TAB+qHtml("q1","Wie viele Zustände hat der Fahrstuhl?",["2","3","4"]),false);
    bindQ("q1",1,()=>{setBubble("Richtig: EG, 1. STOCK und 2. STOCK.","good");enableNext(sideNext);},"Zähle jeden Zustand nur einmal.");}
  else if(s===2){sshell("Zeichne das Diagramm aus der Tabelle: Kreise setzen, Pfeile ziehen, Startzustand markieren.",`<details open><summary style="cursor:pointer;font-weight:800">📄 Tabelle</summary>${N5_TAB}</details><div id="ed"></div><div style="text-align:center;margin-top:8px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    const ed=makeEditor(document.getElementById("ed"),{states:["f0","f1","f2","ftuer"],inputs:["hoch","runter"],start:true,end:false,onChange:()=>disableNext()});
    document.getElementById("bCheck").onclick=()=>{const p=checkDesign(ed,{arrows:N5_ARROWS,start:"f0"});if(p)return setBubble(p,"warn");sw.d5={nodes:ed.nodes,arrows:N5_ARROWS,start:"f0"};
      setBubble("Dein Diagramm stimmt genau mit der Tabelle überein!","good");enableNext(sideNext);};}
  else testTask("Teste deinen Fahrstuhl: Fahr in jedes Stockwerk und probier eine Eingabe ohne Pfeil.",
    {diag:sw.d5||{nodes:[{k:"f0",x:320,y:270},{k:"f1",x:320,y:165},{k:"f2",x:320,y:60}],arrows:N5_ARROWS,start:"f0"},dev:N5_DEV,inputs:["hoch","runter"],goal:w=>Object.keys(w.seen).length===3&&w.stay>=1,stat:w=>`Stockwerke: ${Object.keys(w.seen).length}/3 · Eingabe ohne Pfeil: ${w.stay?"✓":"–"}`,okText:"Der Fahrstuhl fährt richtig!"},
    ()=>finishSide(5,["Klasse! Der Fahrstuhl folgt deinem Diagramm."]));
};

/* ---------- 6 · Die Spieluhr ---------- */
const N6_DEV={szu:{ic:"🎁",bg:"#e9eef5"},sspielt:{ic:"🎶",bg:"#ffe0f0"},spause:{ic:"⏸️",bg:"#fff3b0"}};
const N6_DIAG={nodes:[{k:"szu",x:110,y:240},{k:"sspielt",x:320,y:80},{k:"spause",x:530,y:240}],start:"szu",
  arrows:[{from:"szu",to:"sspielt",label:"Deckel auf",out:"Musik"},{from:"sspielt",to:"szu",label:"Deckel zu"},{from:"sspielt",to:"spause",label:"Knopf"},{from:"spause",to:"sspielt",label:"Knopf",out:"Musik"},{from:"spause",to:"szu",label:"Deckel zu"}]};
SCFG[6]={steps:["Ausprobieren","Plan lesen","Reihenfolge","Testen"],
 tips:[["Probier alle Eingaben.","Spielt die Musik, wenn sie soll?","Hier stimmt etwas nicht."],
  ["Such den Kreis PAUSE.","Welcher Pfeil mit „Knopf“ geht von PAUSE weg?","Folge ihm bis zur Spitze."],
  ["Beginne bei ZU. Was musst du zuerst tun?","Von SPIELT kommst du mit „Knopf“ zu PAUSE.","Von PAUSE kommst du mit „Deckel zu“ zurück zu ZU."],
  ["Lass die Musik zweimal starten.","Mach auch einmal Pause.","Folge den Pfeilen im Diagramm."]]};
SRENDER[6]=function(){const s=sw.step;
  if(s===0)sideTry({intro:"Eine Spieluhr! Aber sie dudelt, wann sie will. Probier sie aus.",inputs:["Deckel auf","Knopf","Deckel zu"],states:["szu","sspielt","spause"],dev:N6_DEV,junk:"Musik",
    outro:"Sie spielt sogar mit geschlossenem Deckel! Lernen wir ihren Plan kennen."});
  else if(s===1){sshell("Das ist der Plan der Spieluhr. Lies ihn genau.",diagram2(N6_DIAG)+qHtml("q1","Die Spieluhr ist in PAUSE. Du drückst den Knopf. Was passiert?",["Sie geht ZU.","Die Musik spielt wieder (SPIELT).","Nichts."]),false);
    bindQ("q1",1,()=>{setBubble("Richtig! Und dabei kommt Musik als Ausgabe.","good");enableNext(sideNext);},"Folge dem Pfeil mit „Knopf“, der von PAUSE weggeht.");}
  else if(s===2)orderTask("Die Spieluhr ist <b>ZU</b>. Du willst sie auf <b>PAUSE</b> stellen und danach wieder <b>ZU</b>machen. In welcher Reihenfolge drückst du?",
    {items:["Deckel auf","Knopf","Deckel zu"],shuffle:[2,0,1],top:`<div style="max-width:420px;margin:auto">${diagram2(N6_DIAG)}</div>`,okText:"Genau: Deckel auf → Knopf → Deckel zu. So liest man einen Weg im Diagramm ab."},sideNext);
  else testTask("Teste die Spieluhr: Lass die Musik <b>zweimal</b> starten und mach einmal <b>Pause</b>.",
    {diag:N6_DIAG,dev:N6_DEV,inputs:["Deckel auf","Knopf","Deckel zu"],goal:w=>w.outs>=2&&w.seen.spause,stat:w=>`🎶 Musik gestartet: ${Math.min(w.outs,2)}/2 · Pause: ${w.seen.spause?"✓":"–"}`,okText:"Wunderschön!"},
    ()=>finishSide(6,["Hörst du die Melodie? Die Spieluhr funktioniert wieder."]));
};
