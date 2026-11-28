/* =========================================================
   MISSION 3 – DAS LEUCHTTURM-LICHT (mittlere Begleitung)
   Lernziel: Zustandstabelle ausfüllen
   ========================================================= */
MCFG[3]={title:"Mission 3 · Das Leuchtturm-Licht",steps:["Schaltplan lesen","Tabelle ausfüllen","Startzustand","Testen"],step:()=>S.m3,
 tips:[["Such im Plan den Kreis AN. Welcher Pfeil mit „Taste drücken“ geht von dort weg?","Folge dem Pfeil bis zu seiner Spitze. Dort ist der neue Zustand.","Gibt es keinen passenden Pfeil, bleibt das Licht, wie es ist."],
  ["Jede Zeile ist ein Pfeil: Beginne beim Zustand vorher und such den Pfeil mit der Eingabe.","Klicke so oft auf ein Feld, bis der richtige Zustand drinsteht.","Wenn es im Plan keinen Pfeil gibt, bleibt das Licht im gleichen Zustand."],
  ["Am Tag braucht niemand das Licht.","Wie ist das Licht, bevor jemand einen Knopf drückt?","Der Startzustand ist der Zustand, in dem das Licht ruht."],
  ["Drück die Knöpfe und schau, welche Zeile in der Tabelle leuchtet.","Bring das Licht einmal in jeden Zustand.","Probier auch den Notfall-Knopf aus."]],
 tryTips:["Drück beide Knöpfe ein paar Mal.","Schau genau: Passiert immer das Gleiche?","Achte darauf, ob du vorhersagen kannst, was passiert."]};
const L3_NODES=[{k:"aus",x:110,y:250},{k:"an",x:320,y:78},{k:"blinkt",x:530,y:250}];
const L3_ARROWS=[{from:"aus",to:"an",label:"Taste drücken"},{from:"an",to:"blinkt",label:"Taste drücken oder Notfall-Knopf"},{from:"blinkt",to:"aus",label:"Taste drücken"},{from:"aus",to:"blinkt",label:"Notfall-Knopf"}];
const L3_ROWS=[["aus","Taste drücken"],["an","Taste drücken"],["blinkt","Taste drücken"],["aus","Notfall-Knopf"],["an","Notfall-Knopf"],["blinkt","Notfall-Knopf"]];
const L3_IN=["Taste drücken","Notfall-Knopf"];
const l3next=(st,inp)=>{const r=step2(L3_ARROWS,st,inp);return r?r.to:st;};
function lighthouseSVG(){return `<svg viewBox="0 0 200 260" style="width:100%;max-width:200px;display:block;margin:auto"><rect width="200" height="260" rx="12" fill="#1d2b5a"/>
 <g id="lhRays" style="opacity:0"><polygon points="100,62 0,30 0,94" fill="#fff6a0" opacity=".5"/><polygon points="100,62 200,30 200,94" fill="#fff6a0" opacity=".5"/></g>
 <rect x="80" y="44" width="40" height="34" rx="6" fill="#333" /><circle id="lhBulb" cx="100" cy="61" r="14" fill="#555"/>
 <polygon points="76,44 124,44 100,24" fill="#e63946"/><polygon points="78,78 122,78 132,240 68,240" fill="#fff"/>
 <rect x="74" y="110" width="54" height="22" fill="#e63946"/><rect x="70" y="170" width="62" height="22" fill="#e63946"/><rect x="88" y="208" width="24" height="32" fill="#5a3a1e"/>
 <text id="lhTxt" x="100" y="254" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">AUS</text></svg>`;}
let lhTimer=null;
function lhShow(st){const b=document.getElementById("lhBulb"),r=document.getElementById("lhRays"),t=document.getElementById("lhTxt");if(!b)return;clearInterval(lhTimer);
  t.textContent=NAME2[st]||"???";
  if(st==="aus"){b.setAttribute("fill","#555");r.style.opacity=0;}
  else if(st==="an"){b.setAttribute("fill","#fff36b");r.style.opacity=1;}
  else{let on=true;const f=()=>{if(!document.getElementById("lhBulb"))return clearInterval(lhTimer);on=!on;b.setAttribute("fill",on?"#fff36b":"#555");r.style.opacity=on?1:0;};f();lhTimer=setInterval(f,300);}}
TRY[3]={intro:"Das ist der Schaltkasten vom Leuchtturm-Licht. Drück die Knöpfe. Was passiert?",scene:lighthouseSVG,buttons:["🔘 Taste drücken","🚨 Notfall-Knopf"],need:4,
 setup:()=>lhShow("aus"),
 press:()=>{const st=["aus","an","blinkt"][Math.floor(Math.random()*3)];lhShow(st);return "Das Licht ist jetzt "+NAME2[st]+" – ganz zufällig!";},
 outro:"Das Licht springt wild hin und her! Der Schaltkasten hat seine Regeln vergessen. Wir brauchen den <b>Schaltplan</b> und eine neue <b>Glühbirne</b>. Sie liegen in den blauen Kisten am Leuchtturm."};
function openMission3(){startMission(3);}
function tableHtml(rows,nextCells,hl){return `<table class="ztab"><tr><th>Zustand vorher</th><th>Eingabe</th><th>Zustand nachher</th></tr>${rows.map((r,i)=>`<tr class="${hl===i?'hl':''}"><td><b>${NAME2[r[0]]}</b></td><td>${r[1]}</td><td>${nextCells(r,i)}</td></tr>`).join("")}</table>`;}
RENDER[3]=function(){
  const st=S.m3;
  if(st===0){
    shell(3,"Hier ist der Schaltplan des Lichts. Lies ihn genau und beantworte meine Fragen.",
      `${diagram2({nodes:L3_NODES,arrows:L3_ARROWS})}${qHtml("q1","Das Licht ist AN. Du drückst die Taste. Was passiert?",["Es geht AUS.","Es BLINKT.","Es bleibt AN."])}<div id="q2wrap" class="hidden">${qHtml("q2","Das Licht BLINKT. Du drückst den Notfall-Knopf. Was passiert?",["Es geht AUS.","Es geht AN.","Es blinkt weiter."])}</div>`,false);
    bindQ("q1",1,()=>{setBubble("Richtig! Von AN führt der Pfeil mit „Taste drücken“ zu BLINKT.","good");document.getElementById("q2wrap").classList.remove("hidden");},"Such den Kreis AN und folge dem Pfeil mit „Taste drücken“.");
    bindQ("q2",2,()=>{setBubble("Genau! Bei BLINKT gibt es keinen Pfeil für den Notfall-Knopf. Das Licht <b>bleibt im Zustand</b> BLINKT.","good");enableNext(()=>showCard("tabelle",()=>advance(3)));},"Gibt es bei BLINKT einen Pfeil mit „Notfall-Knopf“?");
  }
  else if(st===1){
    mw.cells=mw.cells||L3_ROWS.map(()=>null);const opts=["aus","an","blinkt"];
    const draw=()=>{document.getElementById("tab").innerHTML=tableHtml(L3_ROWS,(r,i)=>`<button class="cell ${mw.bad&&mw.bad[i]?'bad':''}" data-cell="${i}">${mw.cells[i]?NAME2[mw.cells[i]]:"?"}</button>`);
      document.querySelectorAll("#tab [data-cell]").forEach(b=>b.onclick=()=>{const i=+b.dataset.cell;const cur=opts.indexOf(mw.cells[i]);mw.cells[i]=opts[(cur+1)%3];if(mw.bad)mw.bad[i]=false;draw();});};
    shell(3,"Der Schaltkasten versteht nur Tabellen. Übertrage den Schaltplan in die <b>Zustandstabelle</b>. Klicke auf ein Feld, um den Zustand nachher zu wählen.",
      `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:center"><div style="flex:1 1 300px;max-width:380px">${diagram2({nodes:L3_NODES,arrows:L3_ARROWS})}</div><div id="tab" style="flex:1 1 360px"></div></div><div style="text-align:center;margin-top:8px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    draw();
    document.getElementById("bCheck").onclick=()=>{if(mw.cells.some(c=>!c))return setBubble("Es sind noch Felder mit „?“ frei. Fülle zuerst alle aus.","warn");
      mw.bad=L3_ROWS.map((r,i)=>mw.cells[i]!==l3next(r[0],r[1]));const n=mw.bad.filter(Boolean).length;draw();
      if(n)return setBubble(n>1?n+" Felder stimmen noch nicht. Sie sind rot markiert. Vergleiche mit dem Plan!":"1 Feld stimmt noch nicht. Es ist rot markiert. Vergleiche mit dem Plan!","warn");
      setBubble("Perfekt! Die Tabelle zeigt genau die gleichen Regeln wie der Plan. Auch die Zeile, in der das Licht im Zustand <b>bleibt</b>, ist richtig.","good");enableNext(()=>advance(3));};
  }
  else if(st===2){
    shell(3,"In welchem Zustand soll das Licht <b>starten</b>? Klicke auf den Kreis.",`<div id="dg"></div>`,false);
    const draw=()=>{document.getElementById("dg").innerHTML=diagram2({nodes:L3_NODES,arrows:L3_ARROWS,start:mw.start});
      document.querySelectorAll("#dg .node").forEach(n=>n.onclick=()=>{mw.start=n.dataset.node;draw();
        if(mw.start==="aus"){setBubble("Richtig! Das Licht startet <b>AUS</b>.","good");enableNext(()=>advance(3));}
        else{setBubble("Hmm. Soll das Licht schon leuchten, bevor jemand einen Knopf drückt?","warn");disableNext();}});};draw();
  }
  else if(st===3){
    mw.state="aus";mw.seen={aus:1};mw.notfall=0;mw.n=0;
    shell(3,"Jetzt testen wir. Drück die Knöpfe und schau, ob Licht und Tabelle zusammenpassen. Bring das Licht in <b>jeden Zustand</b> und probier den <b>Notfall-Knopf</b>.",
      `<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:center"><div style="flex:0 1 190px">${lighthouseSVG()}</div><div id="tab" style="flex:1 1 360px"></div></div>
       <div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="bT">🔘 Taste drücken</button><button class="btn blue" id="bN">🚨 Notfall-Knopf</button></div><div id="stat" style="text-align:center;font-weight:800;margin-top:6px"></div>`,false);
    const draw=hl=>{document.getElementById("tab").innerHTML=tableHtml(L3_ROWS,r=>"<b>"+NAME2[l3next(r[0],r[1])]+"</b>",hl);lhShow(mw.state);
      document.getElementById("stat").textContent=`Zustände: ${Object.keys(mw.seen).length}/3 · Notfall-Knopf: ${mw.notfall?"✓":"–"}`;};
    draw();
    const press=inp=>{const row=L3_ROWS.findIndex(r=>r[0]===mw.state&&r[1]===inp);const nx=l3next(mw.state,inp);const same=nx===mw.state;mw.state=nx;mw.seen[nx]=1;mw.n++;if(inp==="Notfall-Knopf")mw.notfall=1;draw(row);
      setBubble(same?"Das Licht bleibt <b>"+NAME2[nx]+"</b> – genau wie in der gelben Zeile.":"Jetzt ist das Licht <b>"+NAME2[nx]+"</b>. Siehst du die gelbe Zeile?","");
      if(Object.keys(mw.seen).length===3&&mw.notfall&&mw.n>=4&&!mw.ok){mw.ok=1;setBubble("Licht und Tabelle passen perfekt zusammen. Bauen wir die Tabelle ein!","good");const b=document.getElementById("bNext");b.textContent="🔧 Tabelle einbauen";enableNext(()=>finishMission(3,"plan3",
        ["Toll, "+esc(S.name)+"! Das Leuchtturm-Licht arbeitet wieder nach seinen Regeln.","Neu in deinem Handbuch: die <b>Zustandstabelle</b>.","📄 Hol dein <b>Papier-Handbuch</b> und fülle die Seite zu Mission 3 aus.","Als Nächstes wartet die Zugbrücke im Wald. Frag deine Lehrkraft nach der Freigabe für Mission 4. Speichere vorher deinen Fortschrittscode!"]));}};
    document.getElementById("bT").onclick=()=>press("Taste drücken");document.getElementById("bN").onclick=()=>press("Notfall-Knopf");
  }
};
