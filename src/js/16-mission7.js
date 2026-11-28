/* =========================================================
   MISSION 7 – DER BALLON-START (Gipfel, selbstständig)
   Lernziel: aus wenigen Bausteinen einen eigenen Automaten entwerfen · Abschluss: Automat oder KI?
   ========================================================= */
MCFG[7]={title:"Mission 7 · Der Ballon-Start",steps:["Regeln lesen","Automat bauen","Testen","Automat oder KI?"],step:()=>S.m7,
 tips:[["Lies Regel 3 noch einmal.","Was muss passieren, bevor das Seil gelöst wird?","Der Brenner macht die Luft im Ballon heiß."],
  ["Setze die drei Kreise und markiere Start- und Endzustand.","Überlege: Was passiert bei „Brenner an“, wenn der Ballon AM BODEN ist?","Der Ballon braucht einen Zwischenzustand, in dem er aufheizt, bevor das Seil gelöst wird."],
  ["Führe deinen Ballon mit den Eingaben bis zum Endzustand.","Schau, welcher Kreis gelb leuchtet.","Folge den Pfeilen deines Diagramms."],
  ["Folgt das Ding nur festen Regeln? Dann ist es ein Automat.","Wurde es mit vielen Beispielen trainiert und kann auf Neues reagieren? Dann ist es eine KI.","Ein Automat macht bei gleicher Eingabe immer das Gleiche."]],
 tryTips:["Drück die Knöpfe nacheinander.","Fliegt der Ballon los?","Kannst du vorhersagen, was passiert?"]};
const B7_IN=["Brenner an","Brenner aus","Seil lösen"];
const B7_RULES=`<div class="rules"><b>📋 Regeln für den Ballon</b><br>1. Der Ballon startet <b>AM BODEN</b>.<br>2. Der Ballon fliegt los, wenn das <b>Seil gelöst</b> wird.<br>3. Das Seil darf erst gelöst werden, wenn der <b>Brenner an</b> ist.<br>4. <b>FLIEGT</b> ist das Ziel – der Endzustand.</div>`;
function balloonSVG(){return `<svg viewBox="0 0 220 240" style="width:100%;max-width:220px;display:block;margin:auto"><rect width="220" height="240" rx="12" fill="#8fd3ff"/>
 <rect y="200" width="220" height="40" fill="#eaf4ff"/><g id="blG" style="transition:transform 1.2s"><circle cx="110" cy="90" r="50" fill="#ff595e"/><path d="M60 90 Q110 60 160 90" stroke="#ffd23f" stroke-width="8" fill="none"/>
 <line x1="80" y1="130" x2="98" y2="172" stroke="#5a3a1e" stroke-width="2"/><line x1="140" y1="130" x2="122" y2="172" stroke="#5a3a1e" stroke-width="2"/>
 <polygon id="blFlame" points="104,170 116,170 110,148" fill="#ff9f1c" style="opacity:0"/><rect x="96" y="172" width="28" height="22" fill="#8b5e34"/></g>
 <line id="blRope" x1="124" y1="190" x2="170" y2="204" stroke="#5a3a1e" stroke-width="3"/><rect x="164" y="198" width="14" height="10" fill="#555"/>
 <text id="blTxt" x="110" y="232" text-anchor="middle" font-size="13" font-weight="800" fill="#10213a">AM BODEN</text></svg>`;}
function balloonShow(st,flame){const g=document.getElementById("blG");if(!g)return;g.style.transform=st==="fliegt"?"translateY(-70px)":"translateY(0)";
  document.getElementById("blFlame").style.opacity=(flame||st==="heizt"||st==="fliegt")?1:0;document.getElementById("blRope").style.opacity=st==="fliegt"?0:1;document.getElementById("blTxt").textContent=NAME2[st]||"???";}
TRY[7]={intro:"Das ist der Heißluftballon. Probier die Steuerung aus!",scene:balloonSVG,buttons:B7_IN.map(t=>"🎈 "+t),need:4,setup:()=>balloonShow("boden"),
 press:()=>{const f=Math.random()<.5;balloonShow("boden",f);return ["Der Brenner faucht kurz – und geht wieder aus.","Das Seil klemmt.","Nichts passiert.","Der Brenner geht an, obwohl du ihn ausschalten wolltest!"][Math.floor(Math.random()*4)];},
 outro:"Die Steuerung des Ballons ist völlig kaputt – es gibt gar keinen Bauplan mehr! Diesmal <b>entwirfst du den Automaten selbst</b>. Die Bausteine liegen in der orangen Kiste hier auf dem Gipfel."};
function openMission7(){startMission(7);}
// Prüft den selbst gebauten Automaten gegen die Regeln. Gibt einen Hinweis zurück oder null, wenn alles passt.
function check7(ed){
  const ks=ed.nodes.map(n=>n.k);
  if(!ks.includes("boden")||!ks.includes("fliegt"))return "Setze mindestens die Kreise AM BODEN und FLIEGT.";
  if(ed.start!=="boden")return "Regel 1: Der Ballon startet AM BODEN. Markiere den Startzustand (▶).";
  if(!ed.ends.includes("fliegt")||ed.ends.length!==1)return "Regel 4: Nur FLIEGT ist der Endzustand (◎).";
  const into=ed.arrows.filter(a=>a.to==="fliegt");
  if(!into.length)return "Es führt noch kein Pfeil zu FLIEGT.";
  if(into.some(a=>a.label!=="Seil lösen"))return "Regel 2: Der Ballon fliegt los, wenn das Seil gelöst wird. Prüfe die Beschriftung der Pfeile zu FLIEGT.";
  const reach=(skip)=>{const seen=new Set(["boden"]),q=["boden"];while(q.length){const s=q.shift();for(const a of ed.arrows)if(a.from===s&&a.label!==skip&&!seen.has(a.to)){seen.add(a.to);q.push(a.to);}}return seen.has("fliegt");};
  if(!reach(null))return "Von AM BODEN aus kommt man noch nicht bis FLIEGT. Folge deinen Pfeilen!";
  if(reach("Brenner an"))return "Regel 3: Bei deinem Automaten kann das Seil gelöst werden, ohne dass der Brenner an ist. Das ist gefährlich!";
  return null;}
function finale(){
  ovBox.dataset.lock="";mode="ui";ov.classList.remove("hidden");balloonFlyT=0;updTask();
  ovBox.innerHTML=`<div style="text-align:center;padding:10px"><h2 class="title" style="font-size:44px;margin:6px 0">Du hast es geschafft! 🎈</h2>
   <p style="font-size:20px;line-height:1.5">Der Ballon steigt in den Himmel und bringt dich nach Hause.<br>Du hast alle sieben Automaten der Insel repariert,<br>und jetzt weißt du, wie Automaten funktionieren.</p>
   <p style="font-size:17px;opacity:.9">Alle zehn Wissenskarten findest du in deinem Handbuch (H).</p>
   <button class="btn" id="bEnd">Weiter auf der Insel spielen</button></div>`;
  document.getElementById("bEnd").onclick=()=>{ov.classList.add("hidden");mode="play";updTask();};}
RENDER[7]=function(){
  const st=S.m7;
  if(st===0){
    shell(7,"Für den Ballon gibt es nur diese Regeln. Daraus baust du gleich deinen eigenen Automaten.",B7_RULES+qHtml("q1","Wann darf das Seil gelöst werden?",["sofort am Anfang","erst wenn der Brenner an ist","nie"]),false);
    bindQ("q1",1,()=>{setBubble("Richtig. Los geht's!","good");enableNext(()=>advance(7));},"Lies Regel 3.");
  }
  else if(st===1){
    shell(7,"Baue deinen Ballon-Automaten mit den Bausteinen. Halte dich an die Regeln. Dann auf „Prüfen“.",
      `${B7_RULES}<div id="ed"></div><div style="text-align:center;margin-top:8px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    const ed=mw.ed=makeEditor(document.getElementById("ed"),{states:["boden","heizt","fliegt"],inputs:B7_IN,start:true,end:true,onChange:()=>disableNext()});
    document.getElementById("bCheck").onclick=()=>{const p=check7(ed);if(p)return setBubble(p,"warn");
      S.d7={nodes:ed.nodes,arrows:ed.arrows.map(a=>({from:a.from,to:a.to,label:a.label})),start:ed.start,ends:ed.ends.slice()};autosave();
      setBubble("Dein Automat hält alle Regeln ein. Super Entwurf!","good");enableNext(()=>advance(7));};
  }
  else if(st===2){
    const D=S.d7||{nodes:[{k:"boden",x:110,y:200},{k:"heizt",x:320,y:90},{k:"fliegt",x:530,y:200}],arrows:[{from:"boden",to:"heizt",label:"Brenner an"},{from:"heizt",to:"boden",label:"Brenner aus"},{from:"heizt",to:"fliegt",label:"Seil lösen"}],start:"boden",ends:["fliegt"]};
    mw.state=D.start;
    shell(7,"Teste deinen Automaten: Bring den Ballon in den Himmel!",
      `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:center"><div style="flex:1 1 380px" id="dg"></div><div style="flex:0 1 210px">${balloonSVG()}</div></div>
       <div class="row" style="justify-content:center;margin-top:8px">${B7_IN.map((t,i)=>`<button class="btn small ${i%2?'blue':''}" data-in="${i}">${t}</button>`).join("")}</div>`,false);
    const draw=fl=>{document.getElementById("dg").innerHTML=diagram2(Object.assign({},D,{active:mw.state,flash:fl}));balloonShow(mw.state);};draw();
    document.querySelectorAll("[data-in]").forEach(b=>b.onclick=()=>{if(mw.state==="fliegt")return;const inp=B7_IN[+b.dataset.in];const r=step2(D.arrows,mw.state,inp);
      if(!r){setBubble("Kein Pfeil für „"+inp+"“ – der Ballon bleibt <b>"+NAME2[mw.state]+"</b>.","");return;}
      mw.state=r.to;draw(r.i);
      if(r.to==="fliegt"){setBubble("Der Ballon <b>FLIEGT</b>! Dein Automat funktioniert.","good");enableNext(()=>advance(7));}
      else setBubble("Der Ballon ist jetzt <b>"+NAME2[r.to]+"</b>.","");});
  }
  else if(st===3){
    const C=[{t:"Snackautomat",ic:"🍫",z:"a"},{t:"Chatbot, der auf Fragen antwortet",ic:"💬",z:"k"},{t:"Ampel",ic:"🚦",z:"a"},{t:"Handy erkennt Gesichter auf Fotos",ic:"📱",z:"k"},{t:"Codeschloss",ic:"🔐",z:"a"},{t:"Sprachassistent versteht gesprochene Fragen",ic:"🗣️",z:"k"}];
    shell(7,"Zum Schluss eine wichtige Frage: Was ist ein <b>Automat</b> – und was ist eine <b>KI</b>? Ein Automat folgt nur festen Regeln. Eine KI wurde mit vielen Beispielen trainiert. Sortiere!",
      `<div class="cards" id="pool">${C.map((c,i)=>`<div class="pic tcard" data-ok="${c.z}" data-id="${i}"><span class="tic">${c.ic}</span>${c.t}</div>`).join("")}</div>
       <div class="zones"><div class="zone" data-zone="a"><div class="zl">Automat</div><div style="font-size:14px;margin-bottom:6px;color:#1d3557">folgt nur festen Regeln</div><div class="zc"></div></div><div class="zone" data-zone="k"><div class="zl">KI</div><div style="font-size:14px;margin-bottom:6px;color:#1d3557">mit vielen Beispielen trainiert</div><div class="zc"></div></div></div>
       <div style="text-align:center;margin-top:12px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
    setupDrag({item:".pic",targets:".zone,#pool",slot:z=>z.id==="pool"?z:z.querySelector(".zc")});
    document.getElementById("bCheck").onclick=()=>{const left=document.querySelectorAll("#pool .pic").length;if(left)return setBubble("Sortiere zuerst alle Karten.","warn");
      let bad=0;document.querySelectorAll(".zone").forEach(z=>z.querySelectorAll(".pic").forEach(p=>{if(p.dataset.ok!==z.dataset.zone){bad++;p.classList.add("wrong");setTimeout(()=>{p.classList.remove("wrong");document.getElementById("pool").appendChild(p);},700);}}));
      if(bad)return setBubble(bad+" Karte"+(bad>1?"n sind":" ist")+" noch falsch. Frag dich: Folgt es nur festen Regeln?","warn");
      setBubble("Richtig sortiert! Dein Ballon ist ein Automat: Er folgt genau den Regeln, die <b>du</b> gebaut hast.","good");
      enableNext(()=>showCard("ki",()=>finishMission(7,"plan7",["Du hast es geschafft, "+esc(S.name)+"! Dein eigener Automat steuert den Ballon.","Neu in deinem Handbuch: <b>Automat oder KI?</b>","📄 Hol dein <b>Papier-Handbuch</b> und fülle die letzte Seite aus.","Steig ein – der Ballon bringt dich nach Hause! Danke für deine Hilfe auf der Insel!"])));};
  }
};
