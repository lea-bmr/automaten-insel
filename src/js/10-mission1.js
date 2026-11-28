/* =========================================================
   MISSION 1 – DIE VERRÜCKTE TÜR
   ========================================================= */
const M1STEPS=["Beobachten","Sortieren","Übergänge","Startzustand","Testen"];
const M1TIPS=[
 ["Drück ein paar Mal auf den roten Knopf und schau dir die Tür genau an.","Wie sieht die Tür aus, nachdem du gedrückt hast? Und danach?","Die Tür ist entweder geschlossen oder geöffnet. Wie viele Möglichkeiten sind das?"],
 ["Schau bei jedem Bild nur auf die Tür – nicht auf das Wetter oder die Krabbe.","Ist die Tür auf dem Bild geschlossen oder offen? Zieh das Bild in den passenden Kreis.","Egal ob Nacht, Regen oder Sonne: Es gibt nur ZU oder OFFEN."],
 ["Ein Pfeil zeigt vom Zustand VORHER zum Zustand NACHHER.","Klicke zuerst auf ZU, dann auf OFFEN. Danach brauchst du noch den Pfeil zurück.","Beide Pfeile bekommen die gleiche Eingabe: Was musstest du tun, damit sich die Tür bewegt?"],
 ["Stell dir vor, niemand hat den Knopf gedrückt. Wie ist die Tür?","Eine Tür, an der niemand etwas macht, steht meistens nicht offen.","Klicke auf den Kreis ZU."],
 ["Drück auf „Knopf drücken“ und beobachte, welcher Kreis gelb leuchtet.","Der gelbe Kreis zeigt den aktuellen Zustand der Tür.","Drück mindestens dreimal und schau, ob Diagramm und Tür zusammenpassen."]];
let m1w={};
const M1CFG={title:"Mission 1 · Die verrückte Tür",steps:M1STEPS,tips:M1TIPS,step:()=>S.m1};
function openMission1(){ovBox.dataset.lock="1";mode="ui";ov.classList.remove("hidden");tipN=0;m1w={presses:0,arrows:[],sel:null,pending:null,start:null,active:"zu",tests:0};renderM1();}
function m1Shell(bubble,content,canNext,cls=""){missionShell(M1CFG,bubble,content,canNext,cls);}
function m1Advance(){S.m1++;tipN=0;autosave();renderM1();}
function renderM1(){
  const st=S.m1;
  if(st===0){
    m1Shell("Ich habe die Tür vom Strom getrennt und einen <b>Testknopf</b> angeschlossen. Drück ein paar Mal auf den Knopf und beobachte genau, was passiert!",
      `${doorScene()}<div style="text-align:center;margin-top:10px"><button class="btn" id="bPress">🔴 Knopf drücken</button> <span id="pc" style="font-weight:800;margin-left:10px">0 × gedrückt</span></div><div id="q0" class="hidden" style="margin-top:14px"><b style="font-size:17px">Wie viele verschiedene Zustände hat die Tür? (Wie viele Möglichkeiten, wie sie sein kann?)</b><div class="qopts">${["1","2","3","unendlich viele"].map((t,i)=>`<button class="qopt" data-i="${i}">${t}</button>`).join("")}</div></div>`,false);
    let open=false;
    document.getElementById("bPress").onclick=()=>{open=!open;setSceneDoor(open);m1w.presses++;document.getElementById("pc").textContent=m1w.presses+" × gedrückt";
      if(m1w.presses===3){document.getElementById("q0").classList.remove("hidden");setBubble("Gut beobachtet! Jetzt eine Frage an dich.");}};
    document.querySelectorAll("#q0 .qopt").forEach(b=>b.onclick=()=>{if(b.dataset.i!=="1"){b.classList.add("bad");setBubble("Hmm, schau noch einmal hin. Wie sieht die Tür nach jedem Drücken aus?","warn");return;}
      b.classList.add("good");setBubble("Genau! Die Tür ist entweder <b>ZU</b> oder <b>OFFEN</b>. Diese Möglichkeiten nennt man in der Informatik <b>Zustände</b>.","good");enableNext(m1Advance);});
  }
  else if(st===1){
    const pics=[[0,"day"],[1,"night"],[1,"day"],[0,"rain"],[0,"sun"],[1,"rain"],[1,"sun"],[0,"night"]];
    m1Shell("Ich habe Fotos von der Tür gemacht – bei Sonne, Regen und nachts. Zieh jedes Foto in den richtigen Kreis: Ist die Tür <b>ZU</b> oder <b>OFFEN</b>?",
      `<div class="cards" id="pool">${pics.map((p,i)=>`<div class="pic" data-ok="${p[0]?"offen":"zu"}" data-id="${i}">${doorThumb(p[0],p[1])}</div>`).join("")}</div>
       <div class="zones"><div class="zone" data-zone="zu"><div class="zl">Tür ZU</div><div class="zc"></div></div><div class="zone" data-zone="offen"><div class="zl">Tür OFFEN</div><div class="zc"></div></div></div>
       <div style="text-align:center;margin-top:12px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    setupDrag({item:".pic",targets:".zone,#pool",slot:z=>z.id==="pool"?z:z.querySelector(".zc")});
    document.getElementById("bCheck").onclick=()=>{const left=document.querySelectorAll("#pool .pic").length;if(left){setBubble("Es liegen noch "+left+" Fotos oben. Sortiere zuerst alle!","warn");return;}
      let bad=0;document.querySelectorAll(".zone").forEach(z=>z.querySelectorAll(".pic").forEach(p=>{if(p.dataset.ok!==z.dataset.zone){bad++;p.classList.add("wrong");setTimeout(()=>{p.classList.remove("wrong");document.getElementById("pool").appendChild(p);},700);}}));
      if(bad){setBubble(bad+" Foto"+(bad>1?"s sind":" ist")+" im falschen Kreis. Ich lege sie zurück. Achte nur auf die Tür!","warn");return;}
      setBubble("Perfekt sortiert! Wetter und Tageszeit sind egal – die Tür hat genau <b>zwei Zustände</b>.","good");enableNext(()=>showCard("zustand",m1Advance));};
  }
  else if(st===2){
    m1Shell("Jetzt zeichnen wir den Bauplan der Tür. Die Zustände sind schon da – als <b>Kreise</b>. Was fehlt, sind die <b>Pfeile</b>: Klicke zuerst auf den Zustand <b>vorher</b>, dann auf den Zustand <b>nachher</b>.",
      `<div id="dg"></div><div id="lab" class="labels"></div><div style="text-align:center;font-size:14px;margin-top:6px;opacity:.75">Falschen Pfeil gezeichnet? Klick auf den Pfeil, um ihn zu löschen.</div>`,false);
    drawM1Diag();
  }
  else if(st===3){
    m1w.arrows=[{from:"zu",to:"offen",label:"Knopf drücken"},{from:"offen",to:"zu",label:"Knopf drücken"}];
    m1Shell("Fast fertig! Ein Automat muss wissen, <b>wie er beginnt</b>. Wie ist die Tür, bevor jemand den Knopf drückt? Klicke auf diesen Zustand.",`<div id="dg"></div>`,false);
    const draw=()=>{document.getElementById("dg").innerHTML=diagramSVG({arrows:m1w.arrows,start:m1w.start});
      document.querySelectorAll("#dg .node").forEach(n=>n.onclick=()=>{const k=n.dataset.node;m1w.start=k;draw();
        if(k==="zu"){setBubble("Richtig! Die Tür startet im Zustand <b>ZU</b>. Den Startzustand markiert man mit einem kleinen Pfeil.","good");enableNext(()=>showCard("start",m1Advance));}
        else{setBubble("Hmm. Stell dir vor, niemand ist da. Steht die Tür dann offen?","warn");document.getElementById("bNext").disabled=true;}});};
    draw();
  }
  else if(st===4){
    m1w.arrows=[{from:"zu",to:"offen",label:"Knopf drücken"},{from:"offen",to:"zu",label:"Knopf drücken"}];m1w.active="zu";m1w.tests=0;
    m1Shell("Der Bauplan ist fertig! Bevor wir ihn einbauen, testen wir ihn. Drück den Knopf und schau: Passen <b>Diagramm</b> und <b>Tür</b> zusammen?",
      `<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:center"><div style="flex:1 1 360px" id="dg"></div><div style="flex:0 1 260px">${doorScene()}</div></div><div style="text-align:center;margin-top:10px"><button class="btn" id="bPress">🔴 Knopf drücken</button></div>`,false);
    const draw=(fl)=>{document.getElementById("dg").innerHTML=diagramSVG({arrows:m1w.arrows,start:"zu",active:m1w.active,flash:fl});};draw();
    document.getElementById("bPress").onclick=()=>{const from=m1w.active;draw(from);setTimeout(()=>{m1w.active=from==="zu"?"offen":"zu";draw();setSceneDoor(m1w.active==="offen");},350);
      m1w.tests++;if(m1w.tests===3){setBubble("Es klappt! Bei jedem Drücken folgt der Automat dem Pfeil in den nächsten Zustand. Bauen wir den Plan ein!","good");const b=document.getElementById("bNext");b.textContent="🔧 Bauplan einbauen";enableNext(finishM1);}};
  }
}
function drawM1Diag(){
  const dg=document.getElementById("dg");dg.innerHTML=diagramSVG({arrows:m1w.arrows,sel:m1w.sel});
  dg.querySelectorAll(".node").forEach(n=>n.onclick=()=>{const k=n.dataset.node;if(m1w.pending)return;
    if(!m1w.sel){m1w.sel=k;drawM1Diag();setBubble("Zustand <b>"+NAME[k]+"</b> gewählt. Klicke jetzt auf den Zustand, in den die Tür danach wechselt.");return;}
    if(m1w.sel===k){m1w.sel=null;drawM1Diag();setBubble("Bei dieser Tür führt kein Pfeil zum selben Zustand zurück. Wähle zwei verschiedene Kreise.","warn");return;}
    if(m1w.arrows.find(a=>a.from===m1w.sel)){m1w.sel=null;drawM1Diag();setBubble("Diesen Pfeil gibt es schon.","warn");return;}
    m1w.pending={from:m1w.sel,to:k};m1w.arrows.push({from:m1w.sel,to:k,label:""});m1w.sel=null;drawM1Diag();
    setBubble("Pfeil von <b>"+NAME[m1w.pending.from]+"</b> nach <b>"+NAME[m1w.pending.to]+"</b>. Welche <b>Eingabe</b> löst diesen Wechsel aus?");
    document.getElementById("lab").innerHTML=["Laut rufen","Knopf drücken","Sonne scheint"].map(t=>`<button class="qopt">${t}</button>`).join("");
    document.querySelectorAll("#lab .qopt").forEach(b=>b.onclick=()=>{const a=m1w.arrows.find(x=>x.from===m1w.pending.from);a.label=b.textContent;a.bad=a.label!=="Knopf drücken";m1w.pending=null;document.getElementById("lab").innerHTML="";drawM1Diag();
      if(a.bad){setBubble("Hmm, hat <b>„"+a.label+"“</b> die Tür bewegt? Klick auf den roten Pfeil, um ihn zu löschen, und versuch es nochmal.","warn");return;}
      const ok=m1w.arrows.filter(x=>!x.bad&&x.label).length;
      if(ok===2&&m1w.arrows.length===2){setBubble("Super! Beide Pfeile stimmen. Egal ob ZU oder OFFEN: <b>Knopf drücken</b> lässt die Tür in den anderen Zustand wechseln.","good");enableNext(()=>showCard("uebergang",m1Advance));}
      else setBubble("Richtig! Ein Pfeil fehlt noch: Wie kommt die Tür wieder zurück?","good");});
  });
  dg.querySelectorAll(".hit").forEach(h=>h.onclick=()=>{if(m1w.pending)return;m1w.arrows=m1w.arrows.filter(a=>a.from!==h.dataset.arrow);document.getElementById("bNext").disabled=true;drawM1Diag();setBubble("Pfeil gelöscht.");});
}
function finishM1(){
  S.f.m1done=1;S.m1=5;if(!S.inv.includes("plan1"))S.inv.push("plan1");autosave();
  ovBox.dataset.lock="";ov.classList.add("hidden");mode="play";doorOpen=true;
  banner("Mission 1<br>geschafft! 🎉");
  setTimeout(()=>say("Tilda",["Wahnsinn, "+S.name+"! Die Tür funktioniert wieder – mit deinem Bauplan.","Du kennst jetzt drei wichtige Begriffe: <b>Zustand</b>, <b>Übergang</b> und <b>Startzustand</b>. Sie stehen in deinem Handbuch.","📄 Hol jetzt dein <b>Papier-Handbuch</b> und fülle die Seite zu Mission 1 aus.","Für die nächste Mission muss deine Lehrkraft den Weg ins Dorf freigeben. Speichere vorher deinen Fortschrittscode!"],updTask),2300);
}

