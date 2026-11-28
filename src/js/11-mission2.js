/* =========================================================
   MISSION 2 – DER SNACKAUTOMAT (Dorf)
   Lernziele: Eingabe & Ausgabe · Ein Automat merkt sich etwas (durch seinen Zustand)
   Ablauf: Ausprobieren (kaputt) → 3 Fetzen in Kisten suchen → 5 Reparatur-Schritte
   ========================================================= */
const M2STEPS=["Anleitung","Ein- & Ausgabe","Diagramm","Startzustand","Testen"];
const M2TIPS=[
 ["Lies jeden Fetzen genau. Was macht man an einem Snackautomaten zuerst?","Bevor du etwas drücken kannst, muss Geld im Automaten sein.","Zuerst kommt die Münze, dann die Taste. Zum Schluss nimmst du deinen Snack heraus."],
 ["Frag dich bei jeder Karte: Gebe ich das in den Automaten hinein – oder kommt es heraus?","Eine Eingabe machst du selbst am Automaten. Eine Ausgabe bekommst du vom Automaten.","Was machst du mit deiner Hand? Und was kannst du dir aus dem Fach nehmen?"],
 ["Klicke zuerst auf den Zustand vorher, dann auf den Zustand nachher.","Der Automat wartet. Wodurch kommt er in den Zustand GELD DRIN? Und was musst du danach tun, damit er wieder wartet?","Ein Pfeil führt von WARTET nach GELD DRIN, einer zurück. Überleg bei jedem Pfeil: Was gibst du ein? Kommt etwas heraus?"],
 ["Stell dir vor, der Automat wurde gerade aufgestellt. Niemand hat Geld eingeworfen.","Wenn der Automat im Zustand GELD DRIN beginnen würde, gäbe es einen Snack ohne Bezahlen.","Der Automat beginnt in dem Zustand, in dem er auf Kunden wartet."],
 ["Wirf eine Münze ein und drück die Taste. Schau, welcher Kreis gelb leuchtet.","Kauf zwei Snacks hintereinander.","Drück auch einmal die Taste, ohne vorher Geld einzuwerfen. Was passiert im Diagramm?"]];
const M2TRY_TIPS=["Klick auf „Münze einwerfen“ und dann auf „Taste drücken“.","Probier beides mehrmals aus. Was macht der Automat?","Achte darauf: Bekommst du für dein Geld einen Snack?"];
const M2CFG={title:"Mission 2 · Der Snackautomat",steps:M2STEPS,tips:M2TIPS,tryTips:M2TRY_TIPS,step:()=>S.m2};
// richtige Pfeile im Diagramm
const M2ARROWS={wartet:{to:"geld",label:"Münze einwerfen",out:null},geld:{to:"wartet",label:"Taste drücken",out:"Snack"}};
const M2NODES=["wartet","geld"];
let m2w={};

/* ---------- Grafik: Snackautomat ---------- */
function snackScene(){return `<svg viewBox="0 0 240 300" style="width:100%;max-width:260px;display:block;margin:auto">
 <rect x="20" y="10" width="200" height="280" rx="16" fill="#ef476f" stroke="#9b1d3a" stroke-width="4"/>
 <rect x="34" y="28" width="100" height="176" rx="8" fill="#9fe0ff" stroke="#1d3557" stroke-width="3"/>
 ${[0,1,2].map(r=>`<line x1="38" y1="${82+r*56}" x2="130" y2="${82+r*56}" stroke="#1d3557" stroke-width="3"/>`+[0,1,2].map(c=>`<rect x="${44+c*30}" y="${52+r*56}" width="22" height="28" rx="4" fill="${["#ffb703","#8338ec","#06d6a0","#7b3f00","#ff595e","#3a86ff","#ffd23f","#2a9d50","#ff7a1a"][r*3+c]}"/>`).join("")).join("")}
 <rect x="144" y="28" width="64" height="44" rx="5" fill="#10213a"/>
 <text id="snD1" x="176" y="46" text-anchor="middle" font-size="10" font-weight="700" fill="#7cff8a">BITTE</text>
 <text id="snD2" x="176" y="62" text-anchor="middle" font-size="10" font-weight="700" fill="#7cff8a">MÜNZE</text>
 <circle id="snLamp" cx="176" cy="88" r="7" fill="#ff2d2d" stroke="#7a1010" stroke-width="2"/>
 <rect x="166" y="104" width="20" height="28" rx="3" fill="#222"/><rect x="174" y="108" width="4" height="20" fill="#888"/>
 <circle id="snCoin" cx="176" cy="118" r="8" fill="#ffd23f" stroke="#b36b00" stroke-width="2" style="opacity:0"/>
 <text x="176" y="146" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">Münze</text>
 <circle id="snBtn" cx="176" cy="172" r="14" fill="#ffd23f" stroke="#b36b00" stroke-width="3"/>
 <text x="176" y="200" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">Taste</text>
 <rect x="40" y="222" width="160" height="46" rx="6" fill="#2a1a0e"/>
 <text x="120" y="282" text-anchor="middle" font-size="10" font-weight="700" fill="#ffd6e0">Ausgabefach</text>
 <g id="snOut" style="opacity:0"><rect x="94" y="238" width="52" height="22" rx="4" fill="#7b3f00"/><rect x="110" y="238" width="20" height="22" fill="#ffd23f"/></g>
</svg>`;}
function snDisplay(a,b,lamp){const d1=document.getElementById("snD1"),d2=document.getElementById("snD2"),l=document.getElementById("snLamp");
  if(d1)d1.textContent=a;if(d2)d2.textContent=b;if(l&&lamp)l.setAttribute("fill",lamp);}
function snAnim(id,cls){const e=document.getElementById(id);if(!e)return;e.classList.remove(cls);void e.getBoundingClientRect();e.classList.add(cls);}
function snHideSnack(){const e=document.getElementById("snOut");if(e)e.classList.remove("sn-drop");}
function snShow(state){if(state==="geld")snDisplay("GELD","DRIN ✓","#4cd964");else snDisplay("BITTE","MÜNZE","#ff2d2d");}

/* ---------- Entdecken: der kaputte Automat ---------- */
function openSnackTry(){
  ovBox.dataset.lock="";mode="ui";ov.classList.remove("hidden");tipN=0;
  const w={coins:0,presses:0};
  missionShell(Object.assign({},M2CFG,{step:()=>-1}),
    "Das ist der Snackautomat vom Dorf. Seit dem Sturm spinnt er. Wirf eine Münze ein und drück die Taste. Was passiert?",
    `${snackScene()}<div style="text-align:center;margin-top:10px"><button class="btn" id="bCoin">🪙 Münze einwerfen</button> <button class="btn blue" id="bKey">🔘 Taste drücken</button></div><div id="tryLog" style="text-align:center;font-weight:800;margin-top:10px;min-height:24px"></div>`,false);
  snDisplay("?#!?","FEHLER","#ff2d2d");
  const log=t=>document.getElementById("tryLog").textContent=t;
  const check=()=>{if(w.coins>=1&&w.presses>=2){
    setBubble("Siehst du? Der Automat schluckt dein Geld und gibt nichts aus. Und manchmal fällt einfach so ein Snack heraus – ganz ohne Geld! Er hat <b>vergessen</b>, wie er funktioniert.<br>Die Bedienungsanleitung ist zerrissen. Die drei Fetzen liegen in den <b>grünen Kisten</b> im Dorf. Such sie!","good");
    const b=document.getElementById("bNext");b.textContent="🧾 Fetzen suchen ▶";
    enableNext(()=>{S.f.m2seen=1;autosave();ov.classList.add("hidden");mode="play";updTask();toast("Finde 3 Anleitungsfetzen in den grünen Kisten");});}};
  document.getElementById("bCoin").onclick=()=>{w.coins++;snHideSnack();snAnim("snCoin","sn-coin");snDisplay("?#!?","FEHLER");log("Die Münze ist weg. Sonst passiert nichts.");check();};
  document.getElementById("bKey").onclick=()=>{w.presses++;snHideSnack();
    if(w.presses===2||w.presses%3===2){snAnim("snOut","sn-drop");log("Ein Snack fällt heraus – obwohl kein Geld drin ist!");}
    else log("Nichts passiert.");check();};
}

/* ---------- Reparatur ---------- */
function openMission2(){ovBox.dataset.lock="1";mode="ui";ov.classList.remove("hidden");tipN=0;m2w={arrows:[],sel:null,pending:null,start:null,active:"wartet"};renderM2();}
function m2Shell(bubble,content,canNext,cls=""){missionShell(M2CFG,bubble,content,canNext,cls);}
function m2Advance(){S.m2++;tipN=0;autosave();renderM2();}
function correctArrows(){return M2NODES.map(k=>Object.assign({from:k},M2ARROWS[k],{out:M2ARROWS[k].out||undefined}));}
function renderM2(){
  const st=S.m2;
  if(st===0){ // Anleitung ordnen
    const F=[{id:"f1",t:"Der Automat <b>wartet</b>. Wirf eine Münze ein."},{id:"f2",t:"Jetzt ist <b>Geld drin</b>. Drück die Taste für deinen Snack."},{id:"f3",t:"Nimm deinen Snack und dein Wechselgeld aus dem Fach. Der Automat <b>wartet</b> wieder."}];
    const shown=[F[1],F[2],F[0]];
    m2Shell("Super, du hast alle drei Fetzen der Bedienungsanleitung! Aber sie sind durcheinander. Zieh jeden Fetzen an die richtige Stelle: Was kommt <b>zuerst</b>?",
      `<div class="cards" id="pool" style="min-height:90px">${shown.map(f=>`<div class="fetzen" data-id="${f.id}">🧾 ${f.t}</div>`).join("")}</div>
       <div class="slots">${[1,2,3].map(n=>`<div class="slotrow"><span class="slotnr">${n}.</span><div class="slot" data-pos="f${n}"></div></div>`).join("")}</div>
       <div style="text-align:center;margin-top:12px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    setupDrag({item:".fetzen",targets:".slot,#pool",drop:(card,z)=>{if(z.classList.contains("slot")){const old=z.querySelector(".fetzen");if(old&&old!==card)document.getElementById("pool").appendChild(old);}z.appendChild(card);}});
    document.getElementById("bCheck").onclick=()=>{const left=document.querySelectorAll("#pool .fetzen").length;if(left){setBubble("Es "+(left>1?"liegen":"liegt")+" noch "+left+" Fetzen oben. Leg zuerst alle an eine Stelle!","warn");return;}
      let bad=0;document.querySelectorAll(".slot").forEach(z=>{const c=z.querySelector(".fetzen");if(c.dataset.id!==z.dataset.pos){bad++;c.classList.add("wrong");setTimeout(()=>{c.classList.remove("wrong");document.getElementById("pool").appendChild(c);},700);}});
      if(bad){setBubble(bad+" Fetzen "+(bad>1?"sind":"ist")+" an der falschen Stelle. Ich lege sie zurück. Was macht man am Automaten zuerst?","warn");return;}
      setBubble("Genau so! Erst die <b>Münze</b>, dann die <b>Taste</b>, dann kommt der <b>Snack</b>. Jetzt verstehen wir, wie der Automat arbeiten soll.","good");enableNext(m2Advance);};
  }
  else if(st===1){ // Eingabe & Ausgabe sortieren
    const C=[{t:"Snack",ic:"🍫",z:"aus"},{t:"Münze einwerfen",ic:"🪙",z:"ein"},{t:"Wechselgeld",ic:"💰",z:"aus"},{t:"Taste drücken",ic:"🔘",z:"ein"}];
    m2Shell("Manche Dinge gibst du in den Automaten <b>hinein</b> oder machst sie am Automaten. Andere kommen aus ihm <b>heraus</b>. Zieh jede Karte in den richtigen Kreis!",
      `<div class="cards" id="pool">${C.map((c,i)=>`<div class="pic tcard" data-ok="${c.z}" data-id="${i}"><span class="tic">${c.ic}</span>${c.t}</div>`).join("")}</div>
       <div class="zones"><div class="zone" data-zone="ein"><div class="zl">Eingabe</div><div style="font-size:14px;margin-bottom:6px;color:#1d3557">geht in den Automaten hinein</div><div class="zc"></div></div><div class="zone" data-zone="aus"><div class="zl">Ausgabe</div><div style="font-size:14px;margin-bottom:6px;color:#1d3557">kommt aus dem Automaten heraus</div><div class="zc"></div></div></div>
       <div style="text-align:center;margin-top:12px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    setupDrag({item:".pic",targets:".zone,#pool",slot:z=>z.id==="pool"?z:z.querySelector(".zc")});
    document.getElementById("bCheck").onclick=()=>{const left=document.querySelectorAll("#pool .pic").length;if(left){setBubble("Es "+(left>1?"liegen":"liegt")+" noch "+left+" Karte"+(left>1?"n":"")+" oben. Sortiere zuerst alle!","warn");return;}
      let bad=0;document.querySelectorAll(".zone").forEach(z=>z.querySelectorAll(".pic").forEach(p=>{if(p.dataset.ok!==z.dataset.zone){bad++;p.classList.add("wrong");setTimeout(()=>{p.classList.remove("wrong");document.getElementById("pool").appendChild(p);},700);}}));
      if(bad){setBubble(bad+" Karte"+(bad>1?"n sind":" ist")+" im falschen Kreis. Ich lege sie zurück. Frag dich: Geht das hinein oder kommt es heraus?","warn");return;}
      setBubble("Richtig! <b>Münze einwerfen</b> und <b>Taste drücken</b> sind Eingaben. <b>Snack</b> und <b>Wechselgeld</b> sind Ausgaben.","good");enableNext(()=>showCard("eingabe",m2Advance));};
  }
  else if(st===2){ // Diagramm vervollständigen + Entdecken: Taste in WARTET
    m2w.arrows=[];m2w.sel=null;m2w.pending=null;m2w.phase="arrows";
    m2Shell("Jetzt zeichnen wir den Bauplan. Der Automat hat zwei Zustände: <b>WARTET</b> und <b>GELD DRIN</b>. Zeichne die Pfeile: Klicke zuerst auf den Zustand <b>vorher</b>, dann auf den Zustand <b>nachher</b>.",
      `<div id="dg"></div><div id="lab" class="labels"></div><div id="m2hint" style="text-align:center;font-size:14px;margin-top:6px;opacity:.75">Falschen Pfeil gezeichnet? Klick auf den Pfeil, um ihn zu löschen.</div><div id="m2try"></div>`,false);
    drawM2Diag();
  }
  else if(st===3){ // Startzustand
    m2w.arrows=correctArrows();m2w.start=null;
    m2Shell("Fast fertig! In welchem Zustand soll der Automat <b>beginnen</b>, wenn er gerade aufgestellt wurde? Klicke auf diesen Zustand.",`<div id="dg"></div>`,false);
    const draw=()=>{document.getElementById("dg").innerHTML=diagramSVG({nodes:M2NODES,arrows:m2w.arrows,start:m2w.start});
      document.querySelectorAll("#dg .node").forEach(n=>n.onclick=()=>{const k=n.dataset.node;m2w.start=k;draw();
        if(k==="wartet"){setBubble("Richtig! Der Automat startet im Zustand <b>WARTET</b>. Er wartet auf den ersten Kunden.","good");enableNext(m2Advance);}
        else{setBubble("Hmm. Dann wäre schon Geld drin, obwohl niemand bezahlt hat. Der erste Kunde bekäme einen Snack geschenkt!","warn");disableNext();}});};
    draw();
  }
  else if(st===4){ // Testen
    m2w.arrows=correctArrows();m2w.active="wartet";m2w.snacks=0;m2w.wrong=0;m2w.busy=false;
    m2Shell("Der Bauplan ist fertig! Jetzt testen wir ihn. <b>Kauf zwei Snacks.</b> Probier auch aus, was passiert, wenn du die Taste <b>ohne Geld</b> drückst.",
      `<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:center"><div style="flex:1 1 360px" id="dg"></div><div style="flex:0 1 220px">${snackScene()}</div></div>
       <div style="text-align:center;margin-top:10px"><button class="btn" id="bCoin">🪙 Münze einwerfen</button> <button class="btn blue" id="bKey">🔘 Taste drücken</button></div>
       <div id="m2stat" style="text-align:center;font-weight:800;margin-top:8px"></div>`,false);
    const draw=fl=>{document.getElementById("dg").innerHTML=diagramSVG({nodes:M2NODES,arrows:m2w.arrows,start:"wartet",active:m2w.active,flash:fl});};
    const stat=()=>{document.getElementById("m2stat").textContent=`🍫 Snacks gekauft: ${Math.min(m2w.snacks,2)}/2 · Taste ohne Geld probiert: ${m2w.wrong?"✓":"–"}`;};
    draw();snShow("wartet");stat();
    const done=()=>{if(m2w.snacks>=2&&m2w.wrong>=1){setBubble("Alles klappt! Der Automat folgt genau den Pfeilen. Und bei einer <b>unpassenden Eingabe</b> bleibt er einfach in seinem Zustand. Bauen wir den Plan ein!","good");const b=document.getElementById("bNext");b.textContent="🔧 Bauplan einbauen";enableNext(finishM2);}};
    const input=inp=>{if(m2w.busy)return;const a=m2w.arrows.find(x=>x.from===m2w.active&&x.label===inp);snHideSnack();
      if(!a){draw();if(inp==="Taste drücken"){m2w.wrong++;setBubble("Nichts passiert. Im Zustand <b>WARTET</b> gibt es keinen Pfeil für „Taste drücken“. Der Automat bleibt, wo er ist.","");}
        else setBubble("Es ist schon Geld drin. Für „Münze einwerfen“ gibt es bei <b>GELD DRIN</b> keinen Pfeil – der Automat bleibt in seinem Zustand.","");
        stat();done();return;}
      m2w.busy=true;draw(a.from);if(inp==="Münze einwerfen")snAnim("snCoin","sn-coin");
      setTimeout(()=>{m2w.active=a.to;m2w.busy=false;draw();snShow(a.to);
        if(a.out==="Snack"){snAnim("snOut","sn-drop");m2w.snacks++;setBubble("Ein Snack! Der Automat ist zurück im Zustand <b>WARTET</b>.","");}
        else setBubble("Der Automat ist jetzt im Zustand <b>GELD DRIN</b>. Er merkt sich, dass du bezahlt hast.","");
        stat();done();},350);};
    document.getElementById("bCoin").onclick=()=>input("Münze einwerfen");
    document.getElementById("bKey").onclick=()=>input("Taste drücken");
  }
}
function drawM2Diag(){
  const dg=document.getElementById("dg");if(!dg)return;
  dg.innerHTML=diagramSVG({nodes:M2NODES,arrows:m2w.arrows,sel:m2w.sel,active:m2w.phase==="try"?m2w.active:null});
  if(m2w.phase==="try")return;
  const lab=document.getElementById("lab");
  dg.querySelectorAll(".node").forEach(n=>n.onclick=()=>{const k=n.dataset.node;if(m2w.pending)return;
    if(!m2w.sel){m2w.sel=k;drawM2Diag();setBubble("Zustand <b>"+NAME[k]+"</b> gewählt. Klicke jetzt auf den Zustand, in den der Automat danach wechselt.");return;}
    if(m2w.sel===k){m2w.sel=null;drawM2Diag();setBubble("Wähle zwei verschiedene Kreise: einen Zustand vorher und einen Zustand nachher.","warn");return;}
    if(m2w.arrows.find(a=>a.from===m2w.sel)){m2w.sel=null;drawM2Diag();setBubble("Diesen Pfeil gibt es schon.","warn");return;}
    const from=m2w.sel;m2w.pending={from,to:k,part:"in"};m2w.arrows.push({from,to:k,label:""});m2w.sel=null;drawM2Diag();
    setBubble("Pfeil von <b>"+NAME[from]+"</b> nach <b>"+NAME[k]+"</b>. Welche <b>Eingabe</b> löst diesen Wechsel aus?");
    lab.innerHTML=["Münze einwerfen","Taste drücken","Snack"].map(t=>`<button class="qopt">${t}</button>`).join("");
    lab.querySelectorAll(".qopt").forEach(b=>b.onclick=()=>pickInput(b.textContent));
  });
  dg.querySelectorAll(".hit").forEach(h=>h.onclick=()=>{if(m2w.pending)return;m2w.arrows=m2w.arrows.filter(a=>a.from!==h.dataset.arrow);disableNext();drawM2Diag();setBubble("Pfeil gelöscht.");});
}
function pickInput(t){
  const p=m2w.pending;const a=m2w.arrows.find(x=>x.from===p.from);const lab=document.getElementById("lab");
  a.label=t;a.bad=t!==M2ARROWS[p.from].label;
  if(a.bad){m2w.pending=null;lab.innerHTML="";drawM2Diag();
    if(t==="Snack")setBubble("Ein Snack kommt aus dem Automaten <b>heraus</b>. Das ist eine <b>Ausgabe</b>, keine Eingabe! Klick auf den roten Pfeil, um ihn zu löschen.","warn");
    else if(p.from==="wartet")setBubble("Hmm. Kommt durch <b>„"+t+"“</b> Geld in den Automaten? Klick auf den roten Pfeil, um ihn zu löschen, und versuch es nochmal.","warn");
    else setBubble("Hmm. Wartet der Automat wieder, wenn du <b>„"+t+"“</b>? Was musst du tun, um deinen Snack zu bekommen? Klick auf den roten Pfeil, um ihn zu löschen.","warn");
    return;}
  p.part="out";drawM2Diag();
  setBubble("Richtig! Gibt der Automat bei diesem Wechsel etwas <b>aus</b>? Wähle die <b>Ausgabe</b>.","good");
  lab.innerHTML=["nichts","Snack","Münze einwerfen"].map(x=>`<button class="qopt">${x}</button>`).join("");
  lab.querySelectorAll(".qopt").forEach(b=>b.onclick=()=>pickOutput(b));
}
function pickOutput(b){
  const p=m2w.pending;const want=M2ARROWS[p.from].out||"nichts";const t=b.textContent;
  if(t!==want){b.classList.add("bad");setTimeout(()=>b.classList.remove("bad"),400);
    if(t==="Münze einwerfen")setBubble("„Münze einwerfen“ ist eine <b>Eingabe</b>. Was kommt aus dem Automaten heraus?","warn");
    else if(t==="Snack")setBubble("Kommt schon ein Snack heraus, wenn du nur eine Münze einwirfst? Denk an die Anleitung.","warn");
    else setBubble("Hmm. Du hast bezahlt und die Taste gedrückt. Bekommst du dann wirklich nichts?","warn");
    return;}
  const a=m2w.arrows.find(x=>x.from===p.from);a.out=want==="nichts"?undefined:want;m2w.pending=null;document.getElementById("lab").innerHTML="";drawM2Diag();
  const ok=m2w.arrows.filter(x=>!x.bad&&x.label).length;
  if(ok===2&&m2w.arrows.length===2)startM2Try();
  else setBubble("Richtig! Ein Pfeil fehlt noch: Wie kommt der Automat wieder zurück?","good");
}
// Entdecken: Was passiert, wenn man im Zustand WARTET die Taste drückt?
function startM2Try(){
  m2w.phase="try";m2w.active="wartet";m2w.found=false;
  document.getElementById("m2hint").innerHTML="";
  drawM2Diag();
  setBubble("Super, beide Pfeile stimmen! Jetzt ein Experiment: Der Automat ist gerade im Zustand <b>WARTET</b> (gelb). Was passiert, wenn du jetzt die <b>Taste</b> drückst? Probier es aus!","good");
  document.getElementById("m2try").innerHTML=`<div style="text-align:center;margin-top:10px"><button class="btn" id="tCoin">🪙 Münze einwerfen</button> <button class="btn blue" id="tKey">🔘 Taste drücken</button></div><div id="tQ" class="hidden" style="margin-top:14px"><b style="font-size:17px">Warum gibt der Automat keinen Snack aus?</b><div class="qopts">${["Er ist noch kaputt.","Er ist im Zustand WARTET – es ist noch kein Geld drin.","Die Taste klemmt."].map((t,i)=>`<button class="qopt" data-i="${i}">${t}</button>`).join("")}</div></div>`;
  const go=inp=>{if(m2w.found)return;const a=M2ARROWS[m2w.active];
    if(a.label!==inp){
      if(m2w.active==="wartet"){m2w.found=true;drawM2Diag();setBubble("Nichts passiert! Im Zustand <b>WARTET</b> gibt es keinen Pfeil für „Taste drücken“. Der Automat <b>bleibt in seinem Zustand</b>.","good");document.getElementById("tQ").classList.remove("hidden");}
      else setBubble("Es ist schon Geld drin – noch eine Münze ändert nichts. Drück die Taste, dann bekommst du erst einmal deinen Snack.","");
      return;}
    m2w.active=a.to;drawM2Diag();
    if(a.to==="geld")setBubble("Jetzt ist der Automat im Zustand <b>GELD DRIN</b>. Für unser Experiment brauchen wir aber WARTET. Drück die Taste – dann bekommst du erst einmal deinen Snack.","");
    else setBubble("Snack! Jetzt ist der Automat wieder im Zustand <b>WARTET</b>. Drück jetzt noch einmal die <b>Taste</b>. Was passiert?","");};
  document.getElementById("tCoin").onclick=()=>go("Münze einwerfen");
  document.getElementById("tKey").onclick=()=>go("Taste drücken");
  document.querySelectorAll("#tQ .qopt").forEach(b=>b.onclick=()=>{if(b.dataset.i!=="1"){b.classList.add("bad");setBubble("Hmm. Der Automat ist doch schon repariert. Schau, welcher Kreis gelb leuchtet!","warn");return;}
    b.classList.add("good");setBubble("Genau! Der Automat <b>merkt sich</b> durch seinen Zustand, ob schon Geld drin ist. Nur im Zustand GELD DRIN gibt die Taste einen Snack aus.","good");
    enableNext(()=>showCard("merken",m2Advance));});
}
function finishM2(){
  S.f.m2done=1;S.m2=5;S.inv=S.inv.filter(k=>!/^fetzen/.test(k));if(!S.inv.includes("plan2"))S.inv.push("plan2");autosave();
  ovBox.dataset.lock="";ov.classList.add("hidden");mode="play";
  banner("Mission 2<br>geschafft! 🎉");
  setTimeout(()=>say("Tilda",["Klasse, "+S.name+"! Der Snackautomat funktioniert wieder. Snacks gibt es jetzt nur noch gegen Geld.","Du kennst jetzt zwei neue Begriffe: <b>Eingabe & Ausgabe</b> und <b>Ein Automat merkt sich etwas</b>. Sie stehen in deinem Handbuch.","📄 Hol jetzt dein <b>Papier-Handbuch</b> und fülle die Seite zu Mission 2 aus.","Als Nächstes wartet das Leuchtturm-Licht. Frag deine Lehrkraft nach der Freigabe für Mission 3. Speichere vorher deinen Fortschrittscode!"],updTask),2300);
}
