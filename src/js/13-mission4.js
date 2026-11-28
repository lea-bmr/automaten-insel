/* =========================================================
   MISSION 4 – DIE ZUGBRÜCKE (Wald, mittlere Begleitung)
   Lernziel: aus einer Tabelle selbst ein Diagramm zeichnen
   ========================================================= */
MCFG[4]={title:"Mission 4 · Die Zugbrücke",steps:["Tabelle lesen","Diagramm zeichnen","Testen"],step:()=>S.m4,
 tips:[["Zähle, welche verschiedenen Zustände in der Tabelle vorkommen.","Schau in die Spalten „vorher“ und „nachher“.","Jeder Zustand zählt nur einmal, auch wenn er öfter vorkommt."],
  ["Setze zuerst für jeden Zustand aus der Tabelle einen Kreis. Ein Schiff ist kein Zustand der Brücke.","Dann wird jede Tabellenzeile zu einem Pfeil: von „vorher“ nach „nachher“, mit der Eingabe daran.","Zum Schluss: ▶ Startzustand wählen und auf den Kreis klicken, der unter der Tabelle steht."],
  ["Drück die Eingaben und schau, ob Brücke und Diagramm zusammenpassen.","Bring die Brücke einmal in jeden Zustand.","Probier auch eine Eingabe, für die es keinen Pfeil gibt."]],
 tryTips:["Drück die Knöpfe nacheinander.","Passiert immer das, was du erwartest?","Was macht die Brücke, wenn kein Schiff kommt?"]};
const B4_ROWS=[["unten","Schiff kommt","oben"],["oben","Schiff ist durch","unten"],["unten","Sturm","gesperrt"],["gesperrt","Sturm vorbei","unten"]];
const B4_IN=["Schiff kommt","Schiff ist durch","Sturm","Sturm vorbei"];
const B4_ARROWS=B4_ROWS.map(r=>({from:r[0],to:r[2],label:r[1]}));
const B4_DEFAULT={nodes:[{k:"unten",x:320,y:230},{k:"oben",x:110,y:90},{k:"gesperrt",x:530,y:90}],arrows:B4_ARROWS,start:"unten"};
function bridgeSVG(){return `<svg viewBox="0 0 240 200" style="width:100%;max-width:250px;display:block;margin:auto"><rect width="240" height="200" rx="12" fill="#8fd3ff"/>
 <g id="brStorm" style="opacity:0"><rect width="240" height="200" rx="12" fill="#56607a" opacity=".55"/><ellipse cx="70" cy="30" rx="40" ry="16" fill="#3d4557"/><ellipse cx="170" cy="36" rx="44" ry="16" fill="#3d4557"/>${[40,80,120,160,200].map(x=>`<line x1="${x}" y1="50" x2="${x-8}" y2="70" stroke="#d8f1ff" stroke-width="2"/>`).join("")}</g>
 <rect x="0" y="130" width="240" height="70" fill="#2ec4f0"/><rect x="0" y="110" width="70" height="90" fill="#46a83a"/><rect x="170" y="110" width="70" height="90" fill="#46a83a"/>
 <g id="brShip" style="opacity:0"><polygon points="95,150 150,150 140,168 105,168" fill="#1d4ed8"/><rect x="112" y="128" width="20" height="22" fill="#fff"/></g>
 <g id="brDeck" style="transform-origin:70px 112px;transition:transform .5s"><rect x="70" y="106" width="100" height="12" fill="#a86b3c" stroke="#5a3a1e" stroke-width="2"/></g>
 <rect x="60" y="70" width="10" height="44" fill="#6b7b8c"/><circle id="brLamp" cx="65" cy="66" r="7" fill="#4cd964"/>
 <text id="brTxt" x="120" y="194" text-anchor="middle" font-size="13" font-weight="800" fill="#10213a">UNTEN</text></svg>`;}
function bridgeShow(st){const d=document.getElementById("brDeck");if(!d)return;d.style.transform=st==="oben"?"rotate(-70deg)":"rotate(0deg)";
  document.getElementById("brShip").style.opacity=st==="oben"?1:0;document.getElementById("brStorm").style.opacity=st==="gesperrt"?1:0;
  document.getElementById("brLamp").setAttribute("fill",st==="unten"?"#4cd964":"#ff2d2d");document.getElementById("brTxt").textContent=NAME2[st]||"???";}
TRY[4]={intro:"Das ist die Steuerung der Zugbrücke. Probier die Knöpfe aus!",scene:bridgeSVG,buttons:B4_IN.map(t=>"⚙️ "+t),need:4,setup:()=>bridgeShow("unten"),
 press:()=>{const st=["unten","oben","gesperrt"][Math.floor(Math.random()*3)];bridgeShow(st);return "Die Brücke ist jetzt "+NAME2[st]+" – egal, welchen Knopf du drückst!";},
 outro:"Die Brücke macht, was sie will! Ihr Bauplan ist verloren gegangen. Im Wald liegen die <b>Tabelle</b> der Brücke und ein neues <b>Zahnrad</b>. Daraus zeichnest du einen neuen Bauplan."};
function openMission4(){startMission(4);}
const tab4=(sm)=>`<table class="ztab ${sm?"sm":""}"><tr><th>Zustand vorher</th><th>Eingabe</th><th>Zustand nachher</th></tr>${B4_ROWS.map(r=>`<tr><td><b>${NAME2[r[0]]}</b></td><td>${r[1]}</td><td><b>${NAME2[r[2]]}</b></td></tr>`).join("")}</table><div style="text-align:center;font-weight:700">Die Brücke startet im Zustand <b>UNTEN</b>.</div>`;
RENDER[4]=function(){
  const st=S.m4;
  if(st===0){
    shell(4,"Das ist die Tabelle der Zugbrücke. Aus ihr zeichnest du gleich den Bauplan. Schau sie dir zuerst genau an.",tab4()+qHtml("q1","Wie viele verschiedene Zustände hat die Zugbrücke?",["2","3","4"]),false);
    bindQ("q1",1,()=>{setBubble("Richtig: <b>UNTEN</b>, <b>OBEN</b> und <b>GESPERRT</b>.","good");enableNext(()=>advance(4));},"Zähle jeden Zustand nur einmal. Schau in beide Zustands-Spalten.");
  }
  else if(st===1){
    shell(4,"Zeichne jetzt das Diagramm: <b>1.</b> Kreise setzen, <b>2.</b> Pfeile ziehen und beschriften, <b>3.</b> Startzustand markieren. Dann auf „Prüfen“.",
      `<details open style="margin-bottom:6px"><summary style="cursor:pointer;font-weight:800">📄 Tabelle anzeigen</summary>${tab4(1)}</details><div id="ed"></div><div style="text-align:center;margin-top:8px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    const ed=mw.ed=makeEditor(document.getElementById("ed"),{states:["unten","oben","gesperrt","schiff"],inputs:B4_IN,start:true,end:false,onChange:()=>{ed.arrows.forEach(a=>a.bad=false);disableNext();}});
    document.getElementById("bCheck").onclick=()=>{
      const ks=ed.nodes.map(n=>n.k);
      if(ks.includes("schiff"))return setBubble("Ein <b>Schiff</b> ist kein Zustand der Brücke. Lösch diesen Kreis wieder (🗑).","warn");
      const miss=["unten","oben","gesperrt"].filter(k=>!ks.includes(k)).length;if(miss)return setBubble("Es "+(miss>1?"fehlen noch "+miss+" Zustände":"fehlt noch ein Zustand")+" aus der Tabelle.","warn");
      let bad=0;ed.arrows.forEach(a=>{a.bad=!B4_ARROWS.some(c=>c.from===a.from&&c.to===a.to&&c.label===a.label);if(a.bad)bad++;});ed.render();
      if(bad)return setBubble(bad+(bad>1?" Pfeile passen":" Pfeil passt")+" nicht zur Tabelle. "+(bad>1?"Sie sind":"Er ist")+" rot. Klick darauf, um "+(bad>1?"sie":"ihn")+" zu löschen.","warn");
      const missA=B4_ARROWS.length-ed.arrows.length;if(missA>0)return setBubble("Es "+(missA>1?"fehlen noch "+missA+" Pfeile":"fehlt noch ein Pfeil")+". Jede Zeile der Tabelle wird ein Pfeil.","warn");
      if(!ed.start)return setBubble("Markiere noch den Startzustand: ▶ Startzustand wählen und auf einen Kreis klicken.","warn");
      if(ed.start!=="unten")return setBubble("Der Startzustand stimmt noch nicht. Schau unter die Tabelle.","warn");
      S.d4={nodes:ed.nodes,arrows:ed.arrows.map(a=>({from:a.from,to:a.to,label:a.label})),start:ed.start};autosave();
      setBubble("Super! Dein Diagramm zeigt genau die Regeln aus der Tabelle.","good");enableNext(()=>showCard("diagramm",()=>advance(4)));};
  }
  else if(st===2){
    const D=S.d4||B4_DEFAULT;mw.state=D.start;mw.seen={[D.start]:1};mw.stay=0;
    shell(4,"Teste dein Diagramm! Bring die Brücke in <b>jeden Zustand</b> und probier auch eine Eingabe, für die es <b>keinen Pfeil</b> gibt.",
      `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:center"><div style="flex:1 1 380px" id="dg"></div><div style="flex:0 1 230px">${bridgeSVG()}</div></div>
       <div class="row" style="justify-content:center;margin-top:8px">${B4_IN.map((t,i)=>`<button class="btn small ${i%2?'blue':''}" data-in="${i}">${t}</button>`).join("")}</div><div id="stat" style="text-align:center;font-weight:800;margin-top:6px"></div>`,false);
    const draw=fl=>{document.getElementById("dg").innerHTML=diagram2(Object.assign({},D,{active:mw.state,flash:fl}));bridgeShow(mw.state);
      document.getElementById("stat").textContent=`Zustände: ${Object.keys(mw.seen).length}/3 · Eingabe ohne Pfeil: ${mw.stay?"✓":"–"}`;};draw();
    document.querySelectorAll("[data-in]").forEach(b=>b.onclick=()=>{const inp=B4_IN[+b.dataset.in];const r=step2(D.arrows,mw.state,inp);
      if(!r){mw.stay=1;draw();setBubble("Für „"+inp+"“ gibt es bei <b>"+NAME2[mw.state]+"</b> keinen Pfeil. Die Brücke bleibt, wie sie ist.","");}
      else{mw.state=r.to;mw.seen[r.to]=1;draw(r.i);setBubble("Die Brücke ist jetzt <b>"+NAME2[r.to]+"</b>.","");}
      if(Object.keys(mw.seen).length===3&&mw.stay&&!mw.ok){mw.ok=1;setBubble("Brücke und Diagramm passen zusammen. Bauen wir deinen Plan ein!","good");const nb=document.getElementById("bNext");nb.textContent="🔧 Plan einbauen";
        enableNext(()=>finishMission(4,"plan4",["Fantastisch! Die Zugbrücke folgt jetzt deinem eigenen Diagramm.","Neu in deinem Handbuch: <b>Diagramm zeichnen</b>.","📄 Hol dein <b>Papier-Handbuch</b> und fülle die Seite zu Mission 4 aus.","Hinter dem Kanal liegt der Hafen. Frag deine Lehrkraft nach der Freigabe für Mission 5. Speichere vorher deinen Fortschrittscode!"]));}});
  }
};
