/* =========================================================
   NEBENMISSIONEN PAKET 3 – schwer (nach Mission 6), selbstständig
   ========================================================= */
Object.assign(NAME2,{rzu:"ZU",r1:"4 STIMMT",r2:"4-7 STIMMT",roffen:"OFFEN",rkette:"KETTE",tzu:"ZU",tkarte:"KARTE DRIN",toffen:"OFFEN"});

/* ---------- 7 · Das Fahrradschloss ---------- */
const N7_DEV={rzu:{ic:"🔒",bg:"#ffe2e2"},r1:{ic:"🔒",bg:"#fff3b0"},r2:{ic:"🔒",bg:"#fff3b0"},roffen:{ic:"🔓",bg:"#d9ffe2"}};
const N7_WANT={start:"rzu",ends:["roffen"],arrows:[{from:"rzu",to:"r1",label:"4"},{from:"r1",to:"r2",label:"7"},{from:"r2",to:"roffen",label:"2"},{from:"r1",to:"rzu",label:"andere Zahl"},{from:"r2",to:"rzu",label:"andere Zahl"}]};
const N7_TXT=`<div class="rules"><b>🚲 So funktioniert das Schloss:</b> Der Code ist <b>4 – 7 – 2</b>. Das Schloss startet <b>ZU</b>. Bei jeder richtigen Zahl kommt es einen Schritt weiter (<b>4 STIMMT</b>, dann <b>4-7 STIMMT</b>). Bei einer falschen Zahl geht es zurück zu <b>ZU</b>. Nach 4 – 7 – 2 ist es <b>OFFEN</b> – das ist der Endzustand.</div>`;
SCFG[7]={steps:["Ausprobieren","Diagramm zeichnen","Testen"],
 tips:[["Dreh an den Zahlen.","Geht das Schloss auf, wenn es soll?","Ohne Plan ist das reiner Zufall."],
  ["Du brauchst 4 Kreise. Eine Kette ist kein Zustand.","Für jede richtige Zahl ein Pfeil nach rechts. Für falsche Zahlen ein Pfeil zurück zu ZU.","Vergiss Startzustand (▶) und Endzustand (◎) nicht."],
  ["Gib den richtigen Code ein.","Gib auch einmal eine falsche Zahl ein.","Wohin springt das Schloss bei einer falschen Zahl?"]]};
SRENDER[7]=function(){const s=sw.step;
  if(s===0)sideTry({intro:"Ein Fahrradschloss am Hafen. Dreh an den Zahlen!",inputs:["4","7","2","andere Zahl"],states:["rzu","r1","r2","roffen"],dev:N7_DEV,
    outro:"Mal geht es bei einer falschen Zahl auf, mal bleibt es beim richtigen Code zu. Zeichne ihm einen neuen Bauplan!"});
  else if(s===1){sshell("Zeichne das Diagramm für das Schloss – ganz allein. Dann auf „Prüfen“.",`${N7_TXT}<div id="ed"></div><div style="text-align:center;margin-top:8px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    const ed=makeEditor(document.getElementById("ed"),{states:["rzu","r1","r2","roffen","rkette"],inputs:["4","7","2","andere Zahl"],start:true,end:true,onChange:()=>{ed.arrows.forEach(a=>a.bad=false);disableNext();}});
    document.getElementById("bCheck").onclick=()=>{const p=checkDesign(ed,N7_WANT);if(p)return setBubble(p,"warn");sw.d7={nodes:ed.nodes,arrows:N7_WANT.arrows,start:"rzu",ends:["roffen"]};
      setBubble("Perfekt! Dein Diagramm ist vollständig – mit Start- und Endzustand.","good");enableNext(sideNext);};}
  else testTask("Teste dein Schloss: Öffne es mit dem Code und gib auch einmal eine <b>falsche Zahl</b> ein.",
    {diag:sw.d7||Object.assign({nodes:[{k:"rzu",x:80,y:200},{k:"r1",x:240,y:200},{k:"r2",x:400,y:200},{k:"roffen",x:560,y:200}]},N7_WANT),dev:N7_DEV,inputs:["4","7","2","1","9"],fallback:"andere Zahl",
     goal:w=>w.seen.roffen&&w.back>=1,stat:w=>`Geöffnet: ${w.seen.roffen?"✓":"–"} · Zurück zu ZU: ${w.back?"✓":"–"}`,okText:"Das Schloss ist sicher!"},
    ()=>finishSide(7,["Stark! Dein Fahrradschloss geht nur noch mit dem richtigen Code auf."]));
};

/* ---------- 8 · Der Rätsel-Tresor ---------- */
const N8_DEV={tzu:{ic:"🔐",bg:"#e9eef5"},tkarte:{ic:"💳",bg:"#fff3b0"},toffen:{ic:"💰",bg:"#d9ffe2"}};
const N8_NODES=[{k:"tzu",x:110,y:240},{k:"tkarte",x:320,y:80},{k:"toffen",x:530,y:240}];
const N8_OK=[{from:"tzu",to:"tkarte",label:"Karte rein"},{from:"tkarte",to:"toffen",label:"Code richtig"},{from:"tkarte",to:"tzu",label:"Code falsch",out:"Karte"},{from:"toffen",to:"tzu",label:"Tür zu"}];
const N8_IN=["Karte rein","Code richtig","Code falsch","Tür zu"];
const N8_ANL=`<div class="rules"><b>💰 Anleitung des Tresors</b><br>1. Der Tresor startet <b>ZU</b>.<br>2. Mit <b>Karte rein</b> wechselt er zu KARTE DRIN.<br>3. Bei <b>Code richtig</b> geht er auf: <b>OFFEN</b>. Das ist der Endzustand.<br>4. Bei <b>Code falsch</b> gibt er die Karte zurück (Ausgabe) und ist wieder ZU.<br>5. Mit <b>Tür zu</b> ist er wieder ZU.</div>`;
SCFG[8]={steps:["Ausprobieren","Fehler finden","Testen"],
 tips:[["Probier alle Eingaben.","Geht der Tresor auf, wenn er soll?","Hier stimmt einiges nicht."],
  ["Prüfe Startzustand, Endzustand und jede Beschriftung.","Spiel die Anleitung Satz für Satz im Kopf durch.","Es sind 4 Fehler: Start, Endzustand und zwei vertauschte Beschriftungen."],
  ["Öffne den Tresor.","Gib auch einmal einen falschen Code ein.","Was gibt der Tresor dann aus?"]]};
SRENDER[8]=function(){const s=sw.step;
  if(s===0)sideTry({intro:"Ein Rätsel-Tresor am Berg! Was mag drin sein? Probier ihn aus.",inputs:N8_IN,states:["tzu","tkarte","toffen"],dev:N8_DEV,junk:"Karte",
    outro:"Er geht bei falschem Code auf und schluckt die Karte! Sein Bauplan ist voller Fehler."});
  else if(s===1){
    sw.arrows=sw.arrows||[{from:"tzu",to:"tkarte",label:"Karte rein"},{from:"tkarte",to:"toffen",label:"Code richtig"},{from:"tkarte",to:"tzu",label:"Tür zu"},{from:"toffen",to:"tzu",label:"Code falsch",out:"Karte"}];
    sw.start=sw.start||"toffen";sw.ends=sw.ends||["tzu"];
    sshell("Im Bauplan des Tresors sind <b>4 Fehler</b>. Klicke auf Pfeile oder Kreise, um sie zu ändern.",`${N8_ANL}<div id="dg"></div><div id="fix" class="labels"></div><div style="text-align:center;margin-top:8px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    const errs=()=>N8_OK.filter(c=>!sw.arrows.some(a=>a.from===c.from&&a.to===c.to&&a.label===c.label)).length+(sw.start!=="tzu"?1:0)+(sw.ends.length!==1||sw.ends[0]!=="toffen"?1:0);
    const fix=document.getElementById("fix");
    const draw=sel=>{document.getElementById("dg").innerHTML=diagram2({nodes:N8_NODES,arrows:sw.arrows,start:sw.start,ends:sw.ends,mark:sel!=null?{[sel]:true}:null});
      document.querySelectorAll("#dg .hit").forEach(h=>h.onclick=()=>{const i=+h.dataset.arrow,a=sw.arrows[i];draw(i);
        fix.innerHTML=`<span style="font-weight:800;align-self:center">Pfeil „${a.label}“:</span>`+N8_IN.filter(t=>t!==a.label).map(t=>`<button class="qopt sm" data-f="${t}">Beschriftung: ${t}</button>`).join("")+`<button class="qopt sm" data-f="x">✕ Stimmt so</button>`;
        fix.querySelectorAll(".qopt").forEach(b=>b.onclick=()=>{if(b.dataset.f!=="x"){a.label=b.dataset.f;if(a.label==="Code falsch")a.out="Karte";else delete a.out;}fix.innerHTML="";disableNext();draw();});});
      document.querySelectorAll("#dg .node").forEach(n=>n.onclick=()=>{const k=n.dataset.node;draw();
        fix.innerHTML=`<span style="font-weight:800;align-self:center">Zustand ${NAME2[k]}:</span><button class="qopt sm" data-s="start">▶ Startzustand hierher</button><button class="qopt sm" data-s="end">◎ ${sw.ends.includes(k)?"kein Endzustand":"Endzustand"}</button><button class="qopt sm" data-s="x">✕ Abbrechen</button>`;
        fix.querySelectorAll(".qopt").forEach(b=>b.onclick=()=>{if(b.dataset.s==="start")sw.start=k;if(b.dataset.s==="end")sw.ends=sw.ends.includes(k)?sw.ends.filter(x=>x!==k):sw.ends.concat(k);fix.innerHTML="";disableNext();draw();});});};
    draw();
    document.getElementById("bCheck").onclick=()=>{const e=errs();if(e)return setBubble(e>1?"Es stimmen noch "+e+" Stellen nicht.":"Es stimmt noch 1 Stelle nicht.","warn");
      setBubble("Alle Fehler gefunden! Du bist ein echter Fehler-Detektiv.","good");enableNext(sideNext);};}
  else testTask("Teste den Tresor: Öffne ihn und gib auch einmal einen <b>falschen Code</b> ein.",
    {diag:{nodes:N8_NODES,arrows:N8_OK,start:"tzu",ends:["toffen"]},dev:N8_DEV,inputs:N8_IN,goal:w=>w.seen.toffen&&w.outs>=1,stat:w=>`Geöffnet: ${w.seen.toffen?"✓":"–"} · Karte zurück: ${w.outs?"✓":"–"}`,okText:"Der Tresor ist sicher – und im Inneren glitzert es!"},
    ()=>finishSide(8,["Der Tresor ist repariert! Drinnen liegt ein goldener Stern für dich. ⭐"]));
};

/* ---------- 9 · Dein eigener Automat ---------- */
SCFG[9]={steps:["Idee","Automat bauen","Testen"],
 tips:[["Denk an ein Gerät aus deinem Alltag.","Was kann man daran drücken oder tun? Das sind die Eingaben.","Wie kann das Gerät sein? Das sind die Zustände."],
  ["Lege oben Zustände und Eingaben an.","Setze die Kreise und zieh Pfeile mit Eingaben.","Markiere den Startzustand (▶). Ein Endzustand ist freiwillig."],
  ["Drück die Eingaben, die du angelegt hast.","Schau, ob dein Automat so reagiert, wie du willst.","Wenn nicht: Du kannst zurück und ihn ändern."]]};
const N9_IDEAS=[["🚦","Ampel"],["🛎️","Türklingel"],["🍬","Kaugummiautomat"],["🌙","Nachtlicht"],["✏️","Eigene Idee"]];
function check9(ed){
  if(ed.nodes.length<2)return "Dein Automat braucht mindestens 2 Zustände.";
  if(ed.arrows.length<2)return "Zeichne mindestens 2 Pfeile.";
  if(!ed.start)return "Markiere den Startzustand (▶).";
  const seen=new Set([ed.start]),q=[ed.start];while(q.length){const s=q.shift();for(const a of ed.arrows)if(a.from===s&&!seen.has(a.to)){seen.add(a.to);q.push(a.to);}}
  const lost=ed.nodes.find(n=>!seen.has(n.k));if(lost)return "Den Zustand <b>"+NAME2[lost.k]+"</b> kann man vom Start aus nie erreichen. Zieh einen Pfeil dorthin.";
  return null;}
SRENDER[9]=function(){const s=sw.step;
  if(s===0){sshell("Jetzt bist du dran! Denk dir einen <b>eigenen Automaten</b> aus. Welches Gerät soll es sein?",
      `<div class="row" style="justify-content:center;gap:10px;margin:10px 0">${N9_IDEAS.map(([ic,t],i)=>`<button class="qopt" data-idea="${i}">${ic} ${t}</button>`).join("")}</div><div class="rules" style="max-width:640px;margin:10px auto">Überlege dir:<br>• Wie kann dein Gerät <b>sein</b>? Das sind die <b>Zustände</b>.<br>• Was kann man daran <b>tun</b>? Das sind die <b>Eingaben</b>.<br>• Wie ist es am <b>Anfang</b>? Das ist der <b>Startzustand</b>.</div>`,false);
    document.querySelectorAll("[data-idea]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-idea]").forEach(x=>x.classList.remove("on"));b.classList.add("on");sw.idea=N9_IDEAS[+b.dataset.idea];
      setBubble(sw.idea[1]==="Eigene Idee"?"Super, ein ganz eigener Automat!":"Gute Wahl: <b>"+sw.idea[1]+"</b>! Du bestimmst selbst, wie er funktioniert.","good");enableNext(sideNext);});}
  else if(s===1){sshell("Baue deinen Automaten: Lege oben <b>Zustände</b> und <b>Eingaben</b> an, setze die Kreise, zieh Pfeile und markiere den Start.",
      `<div style="text-align:center;font-weight:800;margin-bottom:6px">${sw.idea?sw.idea[0]+" "+sw.idea[1]:""}</div><div id="ed"></div><div style="text-align:center;margin-top:8px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    const ed=sw.ed9=makeEditor(document.getElementById("ed"),{states:[],inputs:[],custom:true,start:true,end:true,onChange:()=>disableNext()});
    document.getElementById("bCheck").onclick=()=>{const p=check9(ed);if(p)return setBubble(p,"warn");sw.d9={nodes:ed.nodes,arrows:ed.arrows.map(a=>({from:a.from,to:a.to,label:a.label})),start:ed.start,ends:ed.ends.slice()};
      setBubble("Dein Automat ist fertig gebaut. Jetzt testen wir ihn!","good");enableNext(sideNext);};}
  else{const D=sw.d9,ins=[...new Set(D.arrows.map(a=>a.label))];
    testTask("Teste deinen eigenen Automaten! Drück die Eingaben und schau, ob er so reagiert, wie du willst.",
      {diag:D,dev:Object.fromEntries(D.nodes.map(n=>[n.k,{ic:sw.idea?sw.idea[0]:"⚙️",bg:"#fff3b0"}])),inputs:ins,goal:w=>w.n>=4&&Object.keys(w.seen).length>=2,stat:w=>`Eingaben gedrückt: ${Math.min(w.n,4)}/4`,okText:"Dein Automat funktioniert – nach deinen eigenen Regeln!"},
      ()=>finishSide(9,["Wow, ein eigener Automat! Du hast verstanden, wie Automaten funktionieren.","Zeig deinen Automaten deinem Nachbarn: Kann er erklären, was in jedem Zustand passiert?"]));}
};
