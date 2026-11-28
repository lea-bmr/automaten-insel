/* =========================================================
   NEBENMISSIONEN PAKET 1 – leicht (nach Mission 2), eng begleitet
   ========================================================= */
Object.assign(NAME2,{wbereit:"BEREIT",wzapft:"ZAPFT",taus:"AUS",thell:"HELL",tblink:"BLINKT",vaus:"AUS",v1:"STUFE 1",v2:"STUFE 2"});

/* ---------- 1 · Der Wasserspender ---------- */
const N1_DEV={wbereit:{ic:"🚰",bg:"#e3f4ff"},wzapft:{ic:"💧",bg:"#9fe0ff"}};
const N1_DIAG={nodes:[{k:"wbereit",x:150,y:165},{k:"wzapft",x:490,y:165}],start:"wbereit",
  arrows:[{from:"wbereit",to:"wzapft",label:"Knopf drücken",out:"Wasser",gap:true},{from:"wzapft",to:"wbereit",label:"Knopf loslassen",gap:true}]};
SCFG[1]={steps:["Ausprobieren","Sortieren","Lücken füllen","Testen"],
 tips:[["Drück beide Knöpfe ein paar Mal.","Passiert immer das Gleiche?","Achte darauf, wann Wasser kommt."],
  ["Frag dich bei jeder Karte: Mache ich das – oder kommt es heraus?","Eine Eingabe machst du selbst.","Wasser kommt aus dem Spender heraus."],
  ["Klicke auf ein „?“ am Pfeil.","Wodurch fängt das Wasser an zu laufen?","Und wodurch hört es wieder auf?"],
  ["Lass zweimal Wasser laufen.","Drück auch einmal „Knopf loslassen“, wenn gar kein Wasser läuft.","Schau, welcher Kreis gelb leuchtet."]]};
SRENDER[1]=function(){const s=sw.step;
  if(s===0)sideTry({intro:"Das ist der Wasserspender vom Dorf. Er ist kaputt! Probier die Knöpfe aus.",inputs:["Knopf drücken","Knopf loslassen"],states:["wbereit","wzapft"],dev:N1_DEV,junk:"Wasser",
    outro:"Mal läuft Wasser, wenn du loslässt, mal nicht, wenn du drückst. Er hat seine Regeln vergessen. Reparieren wir ihn!"});
  else if(s===1){const C=[{t:"Wasser",ic:"💧",z:"aus"},{t:"Knopf drücken",ic:"👇",z:"ein"},{t:"Knopf loslassen",ic:"☝️",z:"ein"}];
    sshell("Was ist eine <b>Eingabe</b>, was ist eine <b>Ausgabe</b>? Zieh die Karten in die Kreise.",
      `<div class="cards" id="pool">${C.map((c,i)=>`<div class="pic tcard" data-ok="${c.z}" data-id="${i}"><span class="tic">${c.ic}</span>${c.t}</div>`).join("")}</div>
       <div class="zones"><div class="zone" data-zone="ein"><div class="zl">Eingabe</div><div class="zc"></div></div><div class="zone" data-zone="aus"><div class="zl">Ausgabe</div><div class="zc"></div></div></div>
       <div style="text-align:center;margin-top:12px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    setupDrag({item:".pic",targets:".zone,#pool",slot:z=>z.id==="pool"?z:z.querySelector(".zc")});
    document.getElementById("bCheck").onclick=()=>{if(document.querySelectorAll("#pool .pic").length)return setBubble("Sortiere zuerst alle Karten.","warn");
      let bad=0;document.querySelectorAll(".zone").forEach(z=>z.querySelectorAll(".pic").forEach(p=>{if(p.dataset.ok!==z.dataset.zone){bad++;p.classList.add("wrong");setTimeout(()=>{p.classList.remove("wrong");document.getElementById("pool").appendChild(p);},700);}}));
      if(bad)return setBubble("Noch nicht ganz. Ich lege die falschen Karten zurück.","warn");
      setBubble("Richtig! Die Knöpfe sind Eingaben, das Wasser ist die Ausgabe.","good");enableNext(sideNext);};}
  else if(s===2)gapTask("Im Bauplan fehlen die Eingaben. Klicke auf ein <b>„?“</b> und wähle die richtige Eingabe.",Object.assign({},N1_DIAG,{options:["Knopf drücken","Knopf loslassen","Wasser"],okText:"Super! Wasser ist eine Ausgabe – deshalb steht es unter dem Pfeil, nicht als Eingabe."}),sideNext);
  else testTask("Teste den Wasserspender! Lass <b>zweimal</b> Wasser laufen und drück einmal „Knopf loslassen“, wenn gar kein Wasser läuft.",
    {diag:N1_DIAG,dev:N1_DEV,inputs:["Knopf drücken","Knopf loslassen"],goal:w=>w.outs>=2&&w.stay>=1,stat:w=>`💧 Wasser: ${Math.min(w.outs,2)}/2 · Eingabe ohne Pfeil: ${w.stay?"✓":"–"}`,okText:"Der Wasserspender funktioniert!"},
    ()=>finishSide(1,["Prima! Der Wasserspender gibt nur noch Wasser, wenn du drückst."]));
};

/* ---------- 2 · Die Taschenlampe ---------- */
const N2_DEV={taus:{ic:"🔦",bg:"#d9dde5"},thell:{ic:"💡",bg:"#fff6a0"},tblink:{ic:"✨",bg:"#ffe38a"}};
const N2_NODES=[{k:"taus",x:110,y:230},{k:"thell",x:320,y:80},{k:"tblink",x:530,y:230}];
const N2_ARROWS=[{from:"taus",to:"thell",label:"Knopf drücken"},{from:"thell",to:"tblink",label:"Knopf drücken"},{from:"tblink",to:"taus",label:"Knopf drücken"}];
SCFG[2]={steps:["Ausprobieren","Pfeile zeichnen","Startzustand","Testen"],
 tips:[["Drück den Knopf mehrmals.","Kommt immer der gleiche Zustand als Nächstes?","Lies die Anleitung im nächsten Schritt genau."],
  ["Klicke zuerst auf den Zustand vorher, dann auf den Zustand nachher.","Einmal drücken: AUS → HELL. Und dann?","Du brauchst 3 Pfeile. Alle heißen „Knopf drücken“."],
  ["Wie ist eine Taschenlampe, wenn man sie aus der Schublade holt?","Sie leuchtet noch nicht.","Klicke auf AUS."],
  ["Drück den Knopf so oft, bis du jeden Zustand gesehen hast.","Der gelbe Kreis zeigt den Zustand.","Nach BLINKT kommt wieder AUS."]]};
const N2_ANL=`<div class="rules"><b>🔦 Anleitung:</b> Die Taschenlampe hat einen Knopf. Einmal drücken: <b>HELL</b>. Noch einmal drücken: <b>BLINKT</b>. Noch einmal drücken: wieder <b>AUS</b>.</div>`;
SRENDER[2]=function(){const s=sw.step;
  if(s===0)sideTry({intro:"Die Taschenlampe am Strand flackert wild. Drück den Knopf!",inputs:["Knopf drücken"],states:["taus","thell","tblink"],dev:N2_DEV,
    outro:"Sie springt einfach irgendwohin! Zeichnen wir ihr einen neuen Bauplan."});
  else if(s===1){sshell("Lies die Anleitung und zeichne die <b>Pfeile</b>: Klicke auf den Zustand vorher, dann auf den Zustand nachher.",`${N2_ANL}<div id="ed"></div><div style="text-align:center;margin-top:8px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    const ed=makeEditor(document.getElementById("ed"),{states:["taus","thell","tblink"],preset:N2_NODES,noPlace:true,inputs:["Knopf drücken"],start:false,end:false,onChange:()=>disableNext()});
    document.getElementById("bCheck").onclick=()=>{const p=checkDesign(ed,{arrows:N2_ARROWS,start:null});if(p&&!p.includes("Startzustand"))return setBubble(p,"warn");
      setBubble("Alle drei Pfeile stimmen! Ein Knopf – und trotzdem drei Zustände.","good");enableNext(sideNext);};}
  else if(s===2){sshell("In welchem Zustand <b>startet</b> die Taschenlampe? Klicke auf den Kreis.",`<div id="dg"></div>`,false);let st=null;
    const draw=()=>{document.getElementById("dg").innerHTML=diagram2({nodes:N2_NODES,arrows:N2_ARROWS,start:st});
      document.querySelectorAll("#dg .node").forEach(n=>n.onclick=()=>{st=n.dataset.node;draw();if(st==="taus"){setBubble("Genau, sie startet <b>AUS</b>.","good");enableNext(sideNext);}else{setBubble("Leuchtet eine Taschenlampe schon, bevor man drückt?","warn");disableNext();}});};draw();}
  else testTask("Teste die Taschenlampe: Drück den Knopf, bis du jeden Zustand gesehen hast.",
    {diag:{nodes:N2_NODES,arrows:N2_ARROWS,start:"taus"},dev:N2_DEV,inputs:["Knopf drücken"],goal:w=>Object.keys(w.seen).length===3&&w.n>=3,stat:w=>`Zustände gesehen: ${Object.keys(w.seen).length}/3`,okText:"Die Taschenlampe funktioniert!"},
    ()=>finishSide(2,["Super! Die Taschenlampe macht wieder genau das, was in der Anleitung steht."]));
};

/* ---------- 3 · Der Ventilator ---------- */
const N3_DEV={vaus:{ic:"⭕",bg:"#d9dde5"},v1:{ic:"🌀",bg:"#d6f5ff"},v2:{ic:"🌪️",bg:"#9fe0ff"}};
const N3_DIAG={nodes:[{k:"vaus",x:100,y:165},{k:"v1",x:320,y:165},{k:"v2",x:540,y:165}],start:"vaus",
  arrows:[{from:"vaus",to:"v1",label:"Plus",gap:true},{from:"v1",to:"v2",label:"Plus",gap:true},{from:"v2",to:"v1",label:"Minus",gap:true},{from:"v1",to:"vaus",label:"Minus",gap:true}]};
const N3_PLAIN=Object.assign({},N3_DIAG,{arrows:N3_DIAG.arrows.map(a=>({from:a.from,to:a.to,label:a.label}))});
SCFG[3]={steps:["Ausprobieren","Lücken füllen","Nachdenken","Testen"],
 tips:[["Drück Plus und Minus.","Wird der Ventilator immer schneller, wenn du Plus drückst?","Hier stimmt etwas nicht."],
  ["Mit Plus wird der Ventilator schneller.","Mit Minus wird er langsamer.","Pfeile nach rechts: schneller. Pfeile nach links: langsamer."],
  ["Gibt es eine STUFE 3 im Diagramm?","Wenn es keinen passenden Pfeil gibt, bleibt der Automat im Zustand.","Schau bei STUFE 2 und bei AUS nach."],
  ["Bring den Ventilator in jeden Zustand.","Drück auch einmal Plus bei STUFE 2.","Oder Minus bei AUS."]]};
SRENDER[3]=function(){const s=sw.step;
  if(s===0)sideTry({intro:"Puh, ist das heiß! Aber der Ventilator spinnt. Probier die Knöpfe aus.",inputs:["Plus","Minus"],states:["vaus","v1","v2"],dev:N3_DEV,
    outro:"Plus macht ihn manchmal langsamer, Minus manchmal schneller. Wir reparieren seinen Bauplan."});
  else if(s===1)gapTask("Fülle die Lücken: An jeden Pfeil gehört <b>Plus</b> oder <b>Minus</b>.",Object.assign({},N3_DIAG,{options:["Plus","Minus"],okText:"Richtig! Plus macht schneller, Minus langsamer."}),sideNext);
  else if(s===2){sshell("Jetzt wird's knifflig. Schau genau ins Diagramm!",diagram2(N3_PLAIN)+qHtml("q1","Der Ventilator ist auf STUFE 2. Du drückst Plus. Was passiert?",["Er geht auf STUFE 3.","Er bleibt auf STUFE 2.","Er geht AUS."])+`<div id="q2w" class="hidden">${qHtml("q2","Der Ventilator ist AUS. Du drückst Minus. Was passiert?",["Er bleibt AUS.","Er geht auf STUFE 1.","Er geht auf STUFE 2."])}</div>`,false);
    {bindQ("q1",1,()=>{setBubble("Genau! Es gibt keinen Pfeil – der Ventilator <b>bleibt</b> auf STUFE 2.","good");document.getElementById("q2w").classList.remove("hidden");},"Gibt es im Diagramm eine STUFE 3? Gibt es bei STUFE 2 einen Pfeil mit Plus?");
      bindQ("q2",0,()=>{setBubble("Richtig! Bei einer unpassenden Eingabe bleibt der Automat in seinem Zustand.","good");enableNext(sideNext);},"Gibt es bei AUS einen Pfeil mit Minus?");}}
  else testTask("Teste den Ventilator: Bring ihn in <b>jeden Zustand</b> und probier eine Eingabe, für die es keinen Pfeil gibt.",
      {diag:N3_PLAIN,dev:N3_DEV,inputs:["Plus","Minus"],goal:w=>Object.keys(w.seen).length===3&&w.stay>=1,stat:w=>`Zustände: ${Object.keys(w.seen).length}/3 · Eingabe ohne Pfeil: ${w.stay?"✓":"–"}`,okText:"Der Ventilator läuft perfekt!"},
      ()=>finishSide(3,["Herrlich kühl! Der Ventilator folgt wieder seinen Regeln."]));
};
