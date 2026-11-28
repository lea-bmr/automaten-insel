/* =========================================================
   GEMEINSAME BAUSTEINE FÜR ALLE MISSIONEN
   (gleicher Rahmen, gleicher Tipp-Knopf, gleiches Drag & Drop)
   ========================================================= */
let tipN=0;
// cfg: {title, steps:[Namen der Schritte], tips:[[3 Tipps pro Schritt]], step:()=>aktueller Schritt}
// Ist der Schritt negativ (z. B. -1 beim Ausprobieren), wird kein Schritt hervorgehoben.
function missionShell(cfg,bubble,content,canNext,cls=""){
  const st=cfg.step();
  ovBox.innerHTML=`<div class="mhead"><h2 class="title" style="margin:0">${cfg.title}</h2><button class="btn small grey" onclick="closeOv()">✕</button></div>
   <div class="dots" style="margin-top:8px">${cfg.steps.map((n,i)=>`<span class="dot ${st>=0&&i<st?'ok':i===st?'on':''}">${st>=0&&i<st?'✓ ':''}${i+1}. ${n}</span>`).join("")}</div>
   <div class="tilda">${tildaSVG(64)}<div class="bubble ${cls}" id="mb">${bubble}</div></div>
   <div class="light" id="mc">${content}</div>
   <div class="mfoot"><button class="btn small grey" id="bTip">💡 Tipp (${Math.min(tipN+1,3)}/3)</button><button class="btn" id="bNext" ${canNext?"":"disabled"}>Weiter ▶</button></div>`;
  const tips=st>=0?cfg.tips[st]:cfg.tryTips;
  document.getElementById("bTip").onclick=()=>{const t=tips[Math.min(tipN,2)];tipN++;setBubble("💡 "+t,"");document.getElementById("bTip").textContent=`💡 Tipp (${Math.min(tipN+1,3)}/3)`;};
}
function setBubble(t,cls){const b=document.getElementById("mb");if(b){b.innerHTML=t;b.className="bubble "+(cls||"");}}
function enableNext(fn){const b=document.getElementById("bNext");b.disabled=false;b.onclick=fn;}
function disableNext(){const b=document.getElementById("bNext");if(b)b.disabled=true;}

// Drag & Drop mit der Maus.
// opt.item: Selektor der ziehbaren Karten · opt.targets: Selektor der Ablageflächen
// opt.slot(el): in welches Element die Karte gelegt wird · opt.drop(karte, ablage): eigene Ablage-Logik (optional)
function setupDrag(opt){
  let drag=null,ghost=null;
  document.querySelectorAll(opt.item).forEach(p=>{p.onpointerdown=e=>{e.preventDefault();drag=p;ghost=p.cloneNode(true);ghost.classList.add("ghost");const r=p.getBoundingClientRect();ghost.style.width=r.width+"px";ghost.style.height=r.height+"px";ghost.dataset.w=r.width;ghost.dataset.h=r.height;document.body.appendChild(ghost);move(e);p.style.opacity=.3;};});
  function move(e){if(!ghost)return;ghost.style.left=(e.clientX-ghost.dataset.w/2)+"px";ghost.style.top=(e.clientY-ghost.dataset.h/2)+"px";document.querySelectorAll(opt.targets).forEach(z=>z.classList.remove("hover"));const z=zoneAt(e);if(z)z.classList.add("hover");}
  function zoneAt(e){const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.closest?el.closest(opt.targets):null;}
  window.onpointermove=move;
  window.onpointerup=e=>{if(!drag)return;const z=zoneAt(e);if(z){if(opt.drop)opt.drop(drag,z);else opt.slot(z).appendChild(drag);}drag.style.opacity=1;ghost.remove();ghost=drag=null;document.querySelectorAll(opt.targets).forEach(z=>z.classList.remove("hover"));};
}

/* ---------- Missions-Gerüst für Mission 3–7 ---------- */
const MCFG={},TRY={},RENDER={};let mw={};   // mw = Arbeitsstand der offenen Mission (wird nicht gespeichert)
function startMission(n){ovBox.dataset.lock="1";mode="ui";ov.classList.remove("hidden");tipN=0;mw={};RENDER[n]();}
function advance(n){S["m"+n]++;tipN=0;mw={};autosave();RENDER[n]();}
function shell(n,bubble,content,canNext,cls){missionShell(MCFG[n],bubble,content,canNext,cls);}
// Multiple-Choice-Frage: html erzeugen und danach mit bindQ verbinden
function qHtml(id,q,opts){return `<div id="${id}" style="margin-top:12px"><b style="font-size:17px">${q}</b><div class="qopts">${opts.map((t,i)=>`<button class="qopt" data-i="${i}">${t}</button>`).join("")}</div></div>`;}
function bindQ(id,correct,onRight,wrongMsg){document.querySelectorAll(`#${id} .qopt`).forEach(b=>b.onclick=()=>{
  if(+b.dataset.i!==correct){b.classList.add("bad");setTimeout(()=>b.classList.remove("bad"),400);setBubble(typeof wrongMsg==="function"?wrongMsg(+b.dataset.i):wrongMsg,"warn");return;}
  document.querySelectorAll(`#${id} .qopt`).forEach(x=>x.disabled=true);b.classList.add("good");onRight();});}
// Ausprobieren: der kaputte Automat (gleiches Fenster wie Mission 2)
function openTry(n){
  const c=TRY[n];ovBox.dataset.lock="";mode="ui";ov.classList.remove("hidden");tipN=0;const w={count:0,used:{}};
  missionShell(Object.assign({},MCFG[n],{step:()=>-1}),c.intro,
    `${c.scene()}<div class="row" style="justify-content:center;margin-top:10px">${c.buttons.map((b,i)=>`<button class="btn ${i%2?'blue':''}" data-try="${i}">${b}</button>`).join("")}</div><div id="tryLog" style="text-align:center;font-weight:800;margin-top:10px;min-height:24px"></div>`,false);
  if(c.setup)c.setup();
  document.querySelectorAll("[data-try]").forEach(b=>b.onclick=()=>{const i=+b.dataset.try;w.count++;w.used[i]=1;
    document.getElementById("tryLog").textContent=c.press(i,w);
    if(w.count>=c.need&&Object.keys(w.used).length>=Math.min(2,c.buttons.length)&&!w.ok){w.ok=1;setBubble(c.outro,"good");
      const nb=document.getElementById("bNext");nb.textContent="🔍 Teile suchen ▶";enableNext(()=>markSeen(n));}});
}
// Mission geschafft
function finishMission(n,plan,lines){
  S.f["m"+n+"done"]=1;S["m"+n]=MCFG[n].steps.length;S.inv=S.inv.filter(k=>PART_OF[k]!==n);if(plan&&!S.inv.includes(plan))S.inv.push(plan);autosave();
  ovBox.dataset.lock="";ov.classList.add("hidden");mode="play";
  banner("Mission "+n+"<br>geschafft! 🎉");
  setTimeout(()=>say("Tilda",lines,n===7?finale:updTask),2300);
}

/* ---------- Diagramm-Editor: Kreise setzen, Pfeile ziehen, beschriften (Mission 4 und 7) ----------
   opt: {states:[Schlüssel], inputs:[Eingaben], start:true, end:true, w, h, onChange()} */
function makeEditor(host,opt){
  const ed={nodes:opt.preset?opt.preset.map(n=>Object.assign({},n)):[],arrows:[],start:null,ends:[],mode:"arrow",placing:null,sel:null,pending:null,R:44,w:opt.w||640,h:opt.h||330};
  const msg=(t,c)=>setBubble(t,c||"");
  // eigene Namen (Nebenmission „Dein eigener Automat“): nur Buchstaben, Ziffern, Leerzeichen
  const clean=t=>t.replace(/[^A-Za-zÄÖÜäöüß0-9 .\-]/g,"").replace(/\s+/g," ").trim().slice(0,14);
  ed.render=()=>{
    const free=opt.states.filter(k=>!ed.nodes.find(n=>n.k===k));
    const add=opt.custom?`<div class="ed-add"><span class="edl">Neu:</span><input type="text" id="edNewS" placeholder="Zustand, z. B. ROT" maxlength="14"><button class="qopt" id="edAddS">+ Zustand</button><input type="text" id="edNewI" placeholder="Eingabe, z. B. Knopf" maxlength="14"><button class="qopt" id="edAddI">+ Eingabe</button></div><div class="ed-tools"><span class="edl">Eingaben:</span>${opt.inputs.map(t=>`<span class="tag t-on">${t}</span>`).join(" ")||'<span style="opacity:.6">noch keine</span>'}</div>`:"";
    host.innerHTML=add+(opt.noPlace?"":`<div class="ed-tools"><span class="edl">Zustände:</span>${free.map(k=>`<button class="qopt ${ed.placing===k?'on':''}" data-place="${k}">◯ ${NAME2[k]}</button>`).join("")||`<span style="opacity:.6">${opt.custom?"lege oben einen neuen Zustand an":"alle gesetzt"}</span>`}</div>`)+`
      <div class="ed-tools"><span class="edl">Werkzeug:</span><button class="qopt ${ed.mode==="arrow"?'on':''}" data-mode="arrow">↗ Pfeil ziehen</button>${opt.start?`<button class="qopt ${ed.mode==="start"?'on':''}" data-mode="start">▶ Startzustand</button>`:""}${opt.end?`<button class="qopt ${ed.mode==="end"?'on':''}" data-mode="end">◎ Endzustand</button>`:""}<button class="qopt ${ed.mode==="del"?'on':''}" data-mode="del">🗑 Löschen</button><button class="qopt" data-reset="1">↺ Neu anfangen</button></div>
      <div class="edsvg">${diagram2({nodes:ed.nodes,arrows:ed.arrows,start:ed.start,ends:ed.ends,sel:ed.sel,w:ed.w,h:ed.h,r:ed.R})}</div><div class="labels" id="edLab"></div>`;
    host.querySelectorAll("[data-place]").forEach(b=>b.onclick=()=>{ed.placing=b.dataset.place;ed.mode="place";ed.sel=null;ed.render();msg("Klicke ins Feld, wo der Kreis <b>"+NAME2[ed.placing]+"</b> hin soll.");});
    host.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{if(ed.pending)return;ed.mode=b.dataset.mode;ed.placing=null;ed.sel=null;ed.render();
      msg({arrow:"Klicke auf den Zustand vorher und dann auf den Zustand nachher.",start:"Klicke auf den Zustand, in dem der Automat beginnt.",end:"Klicke auf den Zustand, der das Ziel ist. Er bekommt einen doppelten Kreis.",del:"Klicke auf einen Kreis oder Pfeil, um ihn zu löschen."}[ed.mode]);});
    if(opt.custom){
      host.querySelector("#edAddS").onclick=()=>{const t=clean(host.querySelector("#edNewS").value).toUpperCase();if(!t)return msg("Tippe zuerst einen Namen für den Zustand ein.","warn");
        if(Object.keys(NAME2).some(k=>k.startsWith("x")&&NAME2[k]===t&&opt.states.includes(k)))return msg("Diesen Zustand gibt es schon.","warn");
        if(opt.states.length>=6)return msg("Mehr als 6 Zustände passen nicht aufs Blatt.","warn");
        const k="x"+(opt.states.length+1);NAME2[k]=t;opt.states.push(k);ed.placing=k;ed.mode="place";ed.render();msg("Klicke ins Feld, wo der Kreis <b>"+t+"</b> hin soll.");};
      host.querySelector("#edAddI").onclick=()=>{const t=clean(host.querySelector("#edNewI").value);if(!t)return msg("Tippe zuerst eine Eingabe ein.","warn");
        if(opt.inputs.includes(t))return msg("Diese Eingabe gibt es schon.","warn");if(opt.inputs.length>=5)return msg("Mehr als 5 Eingaben brauchst du nicht.","warn");
        opt.inputs.push(t);ed.render();msg("Eingabe „"+t+"“ angelegt. Du kannst sie jetzt an Pfeile schreiben.");};}
    host.querySelector("[data-reset]").onclick=()=>{if(ed.pending)return;ed.nodes=opt.preset?opt.preset.map(n=>Object.assign({},n)):[];ed.arrows=[];ed.start=null;ed.ends=[];ed.sel=null;ed.mode="arrow";ed.render();opt.onChange&&opt.onChange();msg("Alles gelöscht. Fang neu an!");};
    const svg=host.querySelector("svg");
    svg.addEventListener("click",e=>{if(ed.pending)return;
      const nodeEl=e.target.closest(".node"),hitEl=e.target.closest(".hit");
      if(nodeEl)return nodeClick(nodeEl.dataset.node);
      if(hitEl){ed.arrows.splice(+hitEl.dataset.arrow,1);ed.render();opt.onChange&&opt.onChange();return msg("Pfeil gelöscht.");}
      if(ed.mode==="place"&&ed.placing){const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(svg.getScreenCTM().inverse());
        const x=Math.max(ed.R+4,Math.min(ed.w-ed.R-4,p.x)),y=Math.max(ed.R+4,Math.min(ed.h-ed.R-4,p.y));
        if(ed.nodes.some(n=>Math.hypot(n.x-x,n.y-y)<2*ed.R+12))return msg("Da ist schon ein Kreis. Klicke auf eine freie Stelle.","warn");
        ed.nodes.push({k:ed.placing,x:Math.round(x),y:Math.round(y)});ed.placing=null;ed.mode="arrow";ed.render();opt.onChange&&opt.onChange();msg("Kreis gesetzt.");}});
  };
  function nodeClick(k){
    if(ed.mode==="del"&&opt.preset)return msg("Diese Kreise sind vorgegeben. Lösche nur Pfeile.","warn");
    if(ed.mode==="del"){ed.nodes=ed.nodes.filter(n=>n.k!==k);ed.arrows=ed.arrows.filter(a=>a.from!==k&&a.to!==k);if(ed.start===k)ed.start=null;ed.ends=ed.ends.filter(x=>x!==k);ed.render();opt.onChange&&opt.onChange();return msg("Kreis gelöscht.");}
    if(ed.mode==="start"){ed.start=k;ed.mode="arrow";ed.render();opt.onChange&&opt.onChange();return msg("Startzustand: <b>"+NAME2[k]+"</b>.");}
    if(ed.mode==="end"){ed.ends=ed.ends.includes(k)?ed.ends.filter(x=>x!==k):ed.ends.concat(k);ed.mode="arrow";ed.render();opt.onChange&&opt.onChange();return msg(ed.ends.includes(k)?"<b>"+NAME2[k]+"</b> ist jetzt ein Endzustand.":"Endzustand entfernt.");}
    if(ed.mode==="place")return;
    if(!ed.sel){ed.sel=k;ed.render();return msg("Zustand <b>"+NAME2[k]+"</b> gewählt. Klicke jetzt auf den Zustand nachher.");}
    if(ed.sel===k){ed.sel=null;ed.render();return msg("Wähle zwei verschiedene Kreise.","warn");}
    if(ed.arrows.find(a=>a.from===ed.sel&&a.to===k)){ed.sel=null;ed.render();return msg("Diesen Pfeil gibt es schon.","warn");}
    ed.pending={from:ed.sel,to:k};ed.arrows.push({from:ed.sel,to:k,label:""});ed.sel=null;ed.render();
    msg("Pfeil von <b>"+NAME2[ed.pending.from]+"</b> nach <b>"+NAME2[k]+"</b>. Welche <b>Eingabe</b> gehört daran?");
    if(!opt.inputs.length){ed.arrows.pop();ed.pending=null;ed.render();return msg("Lege zuerst oben eine Eingabe an.","warn");}
    const lab=host.querySelector("#edLab");lab.innerHTML=opt.inputs.map(t=>`<button class="qopt">${t}</button>`).join("")+`<button class="qopt" data-cancel="1">✕ Abbrechen</button>`;
    lab.querySelectorAll(".qopt").forEach(b=>b.onclick=()=>{const a=ed.arrows[ed.arrows.length-1];
      if(b.dataset.cancel)ed.arrows.pop();else{if(ed.arrows.some(x=>x!==a&&x.from===a.from&&x.label===b.textContent)){msg("Von <b>"+NAME2[a.from]+"</b> gibt es schon einen Pfeil mit „"+b.textContent+"“. Ein Automat braucht eindeutige Regeln.","warn");return;}a.label=b.textContent;}
      ed.pending=null;ed.render();opt.onChange&&opt.onChange();if(!b.dataset.cancel)msg("Pfeil beschriftet: „"+a.label+"“.");});
  }
  ed.render();return ed;
}
