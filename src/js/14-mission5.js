/* =========================================================
   MISSION 5 – DER HAFENKRAN (selbstständig)
   Lernziel: Fehler im Diagramm finden und reparieren
   ========================================================= */
MCFG[5]={title:"Mission 5 · Der Hafenkran",steps:["Anleitung lesen","Fehler finden","Testen"],step:()=>S.m5,
 tips:[["Lies die Anleitung Satz für Satz.","Jeder Satz beschreibt einen Wechsel von einem Zustand in einen anderen.","Bei „Schwenken“ dreht sich der Kran."],
  ["Prüfe den Startzustand, jede Pfeilrichtung und jede Beschriftung.","Spiel den Kran mit der Anleitung im Kopf durch: Wo beginnt er? Was passiert bei „Hoch“?","Es gibt einen Fehler beim Start, einen bei einer Richtung und einen bei einer Beschriftung."],
  ["Lade zwei Kisten auf das Schiff.","Achte darauf, welcher Kreis gelb leuchtet.","Probier auch einmal eine Eingabe, die gerade nicht passt."]],
 tryTips:["Drück die Knöpfe nacheinander.","Landet die Kiste auf dem Schiff?","Passiert immer das Gleiche?"]};
const K5_NODES=[{k:"kunten",x:110,y:250},{k:"koben",x:320,y:78},{k:"kschiff",x:530,y:250}];
const K5_OK=[{from:"kunten",to:"koben",label:"Hoch"},{from:"koben",to:"kschiff",label:"Schwenken"},{from:"kschiff",to:"kunten",label:"Ablassen",out:"Kiste abgesetzt"}];
const K5_BROKEN=()=>[{from:"koben",to:"kunten",label:"Hoch"},{from:"koben",to:"kschiff",label:"Ablassen"},{from:"kschiff",to:"kunten",label:"Ablassen",out:"Kiste abgesetzt"}];
const K5_IN=["Hoch","Schwenken","Ablassen"];
function craneSVG(){return `<svg viewBox="0 0 240 200" style="width:100%;max-width:250px;display:block;margin:auto"><rect width="240" height="200" rx="12" fill="#8fd3ff"/>
 <rect y="150" width="240" height="50" fill="#2ec4f0"/><rect y="140" width="110" height="60" fill="#a86b3c"/>
 <polygon points="140,150 230,150 220,172 150,172" fill="#1d4ed8"/><rect id="crOnShip" x="170" y="132" width="24" height="18" fill="#8338ec" style="opacity:0"/>
 <rect x="40" y="40" width="14" height="100" fill="#ffb703"/>
 <g id="crArm" style="transform-origin:47px 40px;transition:transform .5s"><rect x="40" y="34" width="150" height="10" fill="#ffb703"/>
  <g id="crHook" style="transition:transform .5s"><line x1="110" y1="44" x2="110" y2="100" stroke="#222" stroke-width="2"/><rect id="crBox" x="98" y="100" width="24" height="18" fill="#8338ec"/></g></g>
 <text id="crTxt" x="120" y="194" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">UNTEN</text></svg>`;}
function craneShow(st,dropped){const arm=document.getElementById("crArm");if(!arm)return;const hook=document.getElementById("crHook");
  arm.style.transform=st==="kschiff"?"scaleX(1.3)":"scaleX(1)";hook.style.transform=st==="kunten"?"translateY(22px)":"translateY(-20px)";
  document.getElementById("crBox").style.opacity=dropped?0:1;
  document.getElementById("crOnShip").style.opacity=dropped?1:0;document.getElementById("crTxt").textContent=NAME2[st]||"???";}
TRY[5]={intro:"Das ist der Hafenkran. Probier aus, ob er die Kiste aufs Schiff bringt!",scene:craneSVG,buttons:K5_IN.map(t=>"🏗️ "+t),need:4,setup:()=>craneShow("kunten"),
 press:(i)=>{const st=["kunten","koben","kschiff"][Math.floor(Math.random()*3)];craneShow(st);return ["Platsch! Die Kiste ist ins Wasser gefallen!","Der Kran dreht sich in die falsche Richtung!","Nichts passiert.","Der Haken saust nach unten!"][Math.floor(Math.random()*4)];},
 outro:"Der Kran macht lauter Unsinn! Jemand hat seinen Bauplan falsch abgeschrieben. Hol die <b>Kran-Anleitung</b> und eine neue <b>Schraube</b> aus den Kisten am Hafen."};
function openMission5(){startMission(5);}
const anl5=`<div class="rules"><b>📘 Kran-Anleitung</b><br>1. Der Kran startet mit dem Haken <b>UNTEN</b>.<br>2. Mit <b>Hoch</b> fährt der Haken von UNTEN nach <b>OBEN</b>.<br>3. Mit <b>Schwenken</b> dreht sich der Kran von OBEN <b>ÜBER das SCHIFF</b>.<br>4. Mit <b>Ablassen</b> setzt er die Kiste auf dem Schiff ab (Ausgabe) und ist wieder UNTEN.</div>`;
RENDER[5]=function(){
  const st=S.m5;
  if(st===0){
    shell(5,"Lies die Anleitung des Krans.",anl5+qHtml("q1","Was macht der Kran bei „Schwenken“?",["Der Haken fährt hoch.","Er dreht sich von OBEN über das Schiff.","Er lässt die Kiste fallen."]),false);
    bindQ("q1",1,()=>{setBubble("Richtig.","good");enableNext(()=>advance(5));},"Lies Satz 3 der Anleitung noch einmal.");
  }
  else if(st===1){
    mw.arrows=mw.arrows||K5_BROKEN();mw.start=mw.start||"kschiff";mw.selA=null;
    shell(5,"Im Bauplan des Krans sind <b>3 Fehler</b> versteckt. Vergleiche mit der Anleitung. Klicke auf einen Pfeil oder Kreis, um ihn zu ändern.",
      `${anl5}<div id="dg"></div><div id="fix" class="labels"></div><div style="text-align:center;margin-top:8px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    const errs=()=>K5_OK.filter(c=>!mw.arrows.some(a=>a.from===c.from&&a.to===c.to&&a.label===c.label)).length+(mw.start!=="kunten"?1:0);
    const draw=()=>{document.getElementById("dg").innerHTML=diagram2({nodes:K5_NODES,arrows:mw.arrows,start:mw.start,sel:null,mark:mw.selA!=null?{[mw.selA]:true}:null});
      document.querySelectorAll("#dg .hit").forEach(h=>h.onclick=()=>{mw.selA=+h.dataset.arrow;draw();const a=mw.arrows[mw.selA];
        document.getElementById("fix").innerHTML=`<span style="font-weight:800;align-self:center">Pfeil „${a.label}“:</span><button class="qopt sm" data-f="rev">↔ Richtung umdrehen</button>`+K5_IN.filter(t=>t!==a.label).map(t=>`<button class="qopt sm" data-f="${t}">Beschriftung: ${t}</button>`).join("")+`<button class="qopt sm" data-f="x">✕ Stimmt so</button>`;
        document.querySelectorAll("#fix .qopt").forEach(b=>b.onclick=()=>{const f=b.dataset.f;
          if(f==="rev"){const t=a.from;a.from=a.to;a.to=t;}else if(f!=="x"){a.label=f;if(f==="Ablassen")a.out="Kiste abgesetzt";else delete a.out;}
          mw.selA=null;document.getElementById("fix").innerHTML="";disableNext();draw();setBubble(f==="x"?"Okay.":"Geändert. Prüfe weiter!","");});});
      document.querySelectorAll("#dg .node").forEach(n=>n.onclick=()=>{const k=n.dataset.node;mw.selA=null;draw();
        document.getElementById("fix").innerHTML=`<span style="font-weight:800;align-self:center">Zustand ${NAME2[k]}:</span><button class="qopt sm" data-s="1">▶ Startzustand hierher</button><button class="qopt sm" data-s="0">✕ Abbrechen</button>`;
        document.querySelectorAll("#fix .qopt").forEach(b=>b.onclick=()=>{if(b.dataset.s==="1")mw.start=k;document.getElementById("fix").innerHTML="";disableNext();draw();});});};
    draw();
    document.getElementById("bCheck").onclick=()=>{const e=errs();
      if(e)return setBubble("Es "+(e>1?"stimmen noch "+e+" Stellen":"stimmt noch 1 Stelle")+" nicht. Vergleiche Start, Richtungen und Beschriftungen mit der Anleitung.","warn");
      setBubble("Alle Fehler gefunden! Der Bauplan stimmt jetzt mit der Anleitung überein.","good");enableNext(()=>showCard("fehler",()=>advance(5)));};
  }
  else if(st===2){
    mw.state="kunten";mw.boxes=0;mw.stay=0;
    shell(5,"Teste den Kran: Lade <b>2 Kisten</b> aufs Schiff und probier eine Eingabe, die gerade nicht passt.",
      `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:center"><div style="flex:1 1 380px" id="dg"></div><div style="flex:0 1 230px">${craneSVG()}</div></div>
       <div class="row" style="justify-content:center;margin-top:8px">${K5_IN.map((t,i)=>`<button class="btn small ${i%2?'blue':''}" data-in="${i}">${t}</button>`).join("")}</div><div id="stat" style="text-align:center;font-weight:800;margin-top:6px"></div>`,false);
    const draw=(fl,dropped)=>{document.getElementById("dg").innerHTML=diagram2({nodes:K5_NODES,arrows:K5_OK,start:"kunten",active:mw.state,flash:fl});craneShow(mw.state,dropped);
      document.getElementById("stat").textContent=`Kisten auf dem Schiff: ${Math.min(mw.boxes,2)}/2 · Eingabe ohne Pfeil: ${mw.stay?"✓":"–"}`;};draw();
    document.querySelectorAll("[data-in]").forEach(b=>b.onclick=()=>{const inp=K5_IN[+b.dataset.in];const r=step2(K5_OK,mw.state,inp);
      if(!r){mw.stay=1;draw();setBubble("Kein Pfeil für „"+inp+"“ – der Kran bleibt <b>"+NAME2[mw.state]+"</b>.","");}
      else{mw.state=r.to;if(r.out)mw.boxes++;draw(r.i,!!r.out);setBubble(r.out?"Kiste abgesetzt! 📦":"Der Kran ist jetzt <b>"+NAME2[r.to]+"</b>.","");}
      if(mw.boxes>=2&&mw.stay&&!mw.ok){mw.ok=1;setBubble("Der Kran arbeitet fehlerfrei!","good");const nb=document.getElementById("bNext");nb.textContent="🔧 Plan einbauen";
        enableNext(()=>finishMission(5,"plan5",["Stark! Du hast alle Fehler im Bauplan gefunden.","Neu in deinem Handbuch: <b>Fehler finden</b>.","📄 Hol dein <b>Papier-Handbuch</b> und fülle die Seite zu Mission 5 aus.","Jetzt geht es zum Bunker am Berg. Frag deine Lehrkraft nach der Freigabe für Mission 6. Speichere vorher deinen Fortschrittscode!"]));}});
  }
};
