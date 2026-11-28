/* =========================================================
   NEBENMISSIONEN (9 Stück, 3 Pakete) – Grundgerüst
   Truhen auf der Insel · Freigabe: Paket durch die Lehrkraft + Hauptmission davor geschafft
   Kurze Missionen ohne Teilesuche und ohne neue Wissenskarten: Begriffe üben.
   Merker im Spielstand: S.f.nNdone (N = 1…9)
   ========================================================= */
const SIDE_REQ={s1:2,s2:4,s3:6};   // Paket → Hauptmission, die vorher geschafft sein muss
const sideOpen=pk=>!!S&&un(pk)&&!!S.f["m"+SIDE_REQ[pk]+"done"];
// n: Nummer · pk: Paket · t: Titel · o: Ort · x,z: Truhe
const SIDEM=[
 {n:1,pk:"s1",t:"Der Wasserspender",o:"Dorf",x:-5,z:-29},
 {n:2,pk:"s1",t:"Die Taschenlampe",o:"Strand",x:6,z:46},
 {n:3,pk:"s1",t:"Der Ventilator",o:"Dorf",x:18,z:-9},
 {n:4,pk:"s2",t:"Die Waschmaschine",o:"Leuchtturm",x:46,z:-8},
 {n:5,pk:"s2",t:"Der Fahrstuhl",o:"Wald",x:-41,z:-9.5},
 {n:6,pk:"s2",t:"Die Spieluhr",o:"Leuchtturm",x:37,z:-43},
 {n:7,pk:"s3",t:"Das Fahrradschloss",o:"Hafen",x:-34,z:-45},
 {n:8,pk:"s3",t:"Der Rätsel-Tresor",o:"Berg",x:-15,z:-55},
 {n:9,pk:"s3",t:"Dein eigener Automat",o:"Hafen",x:-46,z:-37}];
const sideDone=n=>!!S.f["n"+n+"done"];
// Truhen: golden, mit Symbol darüber (🔒 gesperrt · ⭐ verfügbar · ✅ geschafft)
const TRUHEN=SIDEM.map(m=>{const c=makeChest(m.x,m.z,(m.n*1.7)%6,.95,0xd4a017,0xffc93c);c.g.add(mesh(new THREE.BoxGeometry(.5,.5,.1),0xff595e,0,.55,.66));
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTex("🔒")}));sp.scale.set(1.2,1.2,1.2);sp.position.set(m.x,2.7,m.z);scene.add(sp);
  return {m,c,sp,state:""};});
function updateTruhen(t){if(!S)return;for(const T of TRUHEN){const st=sideDone(T.m.n)?"✅":sideOpen(T.m.pk)?"⭐":"🔒";
  if(st!==T.state){T.state=st;T.sp.material.map=iconTex(st);T.sp.material.needsUpdate=true;}T.sp.visible=!S.top;T.sp.position.y=2.7+Math.sin(t*2+T.m.n)*.15;
  T.c.lid.rotation.x+=((st==="🔒"?0:-.5)-T.c.lid.rotation.x)*.1;}}
function useTruhe(n){const m=SIDEM[n-1];const pi=+m.pk[1];
  if(!sideOpen(m.pk))return say("Tilda",["Das ist eine Schatztruhe mit einer Nebenmission: <b>"+m.t+"</b>.",
    !un(m.pk)?"Sie ist noch verschlossen. Deine Lehrkraft muss das Nebenmissions-Paket "+pi+" freigeben.":"Schaff zuerst Mission "+SIDE_REQ[m.pk]+". Dann geht die Truhe auf."]);
  startSide(n);}
INTER.push(...SIDEM.map(m=>({x:m.x,z:m.z,r:3,l:()=>sideDone(m.n)?"Truhe öffnen (nochmal spielen)":sideOpen(m.pk)?"Truhe öffnen: "+m.t:"Truhe ansehen",a:()=>useTruhe(m.n)})));

/* ---------- Ablauf einer Nebenmission ---------- */
const SCFG={},SRENDER={};let sw={};   // sw = Arbeitsstand (wird nicht gespeichert, Nebenmissionen sind kurz)
function startSide(n){ovBox.dataset.lock="1";mode="ui";ov.classList.remove("hidden");tipN=0;sw={step:0,n};SRENDER[n]();}
function sideNext(){sw.step++;tipN=0;SRENDER[sw.n]();}
function sshell(bubble,content,canNext,cls){const n=sw.n;missionShell(Object.assign({},SCFG[n],{title:"⭐ Nebenmission · "+SIDEM[n-1].t,step:()=>sw.step}),bubble,content,canNext,cls);}
function finishSide(n,lines){
  const first=!sideDone(n);S.f["n"+n+"done"]=1;autosave();ovBox.dataset.lock="";ov.classList.add("hidden");mode="play";
  banner("⭐ Nebenmission<br>geschafft!");
  const cnt=SIDEM.filter(m=>sideDone(m.n)).length;
  setTimeout(()=>say("Tilda",lines.concat(["📄 Trag diesen Automaten auf der Seite „Nebenmissionen“ in dein <b>Papier-Handbuch</b> ein.",first?"Du hast jetzt <b>"+cnt+" von 9</b> Sternen ⭐.":"Gut geübt!"]),updTask),2300);}

/* ---------- Bausteine ---------- */
// Gerät als einfache Anzeige: großes Symbol + Zustand + Ausgabe
const devHtml=()=>`<div class="dev"><div class="devic" id="devIc">❔</div><div class="devst" id="devSt">???</div><div class="devout" id="devOut"></div></div>`;
function devShow(map,st,out){const m=map[st]||{ic:"❔",bg:"#e9eef5"};const ic=document.getElementById("devIc");if(!ic)return;ic.textContent=m.ic;ic.parentNode.style.background=m.bg;
  document.getElementById("devSt").textContent=NAME2[st]||st||"???";const o=document.getElementById("devOut");o.textContent=out?"➜ "+out:"";if(out){o.classList.remove("pop");void o.offsetWidth;o.classList.add("pop");}}
// Simulation mit Rückfall-Eingabe (z. B. „andere Zahl“)
function sstep(arrows,st,inp,fallback){return step2(arrows,st,inp)||(fallback?step2(arrows,st,fallback):null);}
// 1) Ausprobieren: das kaputte Gerät
function sideTry(o){
  const w={n:0,used:{}};
  sshell(o.intro,`${devHtml()}<div class="row" style="justify-content:center;margin-top:10px">${o.inputs.map((t,i)=>`<button class="btn small ${i%2?'blue':''}" data-try="${i}">${t}</button>`).join("")}</div><div id="tryLog" style="text-align:center;font-weight:800;margin-top:8px;min-height:24px"></div>`,false);
  devShow(o.dev,o.states[0]);
  document.querySelectorAll("[data-try]").forEach(b=>b.onclick=()=>{w.n++;w.used[b.dataset.try]=1;const st=o.states[Math.floor(Math.random()*o.states.length)];devShow(o.dev,st,Math.random()<.3&&o.junk?o.junk:"");
    document.getElementById("tryLog").textContent=["Hä? Das passt doch nicht!","Ganz zufällig …","Das Gerät macht, was es will!"][w.n%3];
    if(w.n>=4&&Object.keys(w.used).length>=Math.min(2,o.inputs.length)&&!w.ok){w.ok=1;setBubble(o.outro,"good");enableNext(sideNext);}});}
// 2) Lücken im Diagramm füllen: Pfeile mit gap:true haben ein „?“ – anklicken und Eingabe wählen
function gapTask(bubble,o,onOk){
  const arr=o.arrows.map(a=>Object.assign({},a,a.gap?{label:"?",want:a.label}:{}));let sel=null;
  sshell(bubble,`<div id="dg"></div><div id="lab" class="labels"></div><div style="text-align:center;margin-top:8px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
  const draw=()=>{document.getElementById("dg").innerHTML=diagram2(Object.assign({},o,{arrows:arr,mark:sel!=null?{[sel]:true}:null}));
    document.querySelectorAll("#dg .hit").forEach(h=>h.onclick=()=>{const i=+h.dataset.arrow;if(!arr[i].gap)return;sel=i;draw();
      document.getElementById("lab").innerHTML=o.options.map(t=>`<button class="qopt">${t}</button>`).join("");
      document.querySelectorAll("#lab .qopt").forEach(b=>b.onclick=()=>{arr[sel].label=b.textContent;arr[sel].bad=false;sel=null;document.getElementById("lab").innerHTML="";disableNext();draw();});});};
  draw();
  document.getElementById("bCheck").onclick=()=>{if(arr.some(a=>a.label==="?"))return setBubble("Es sind noch Lücken mit „?“ frei. Klicke auf ein „?“ und wähle eine Eingabe.","warn");
    let bad=0;arr.forEach(a=>{if(a.gap){a.bad=a.label!==a.want;if(a.bad)bad++;}});draw();
    if(bad)return setBubble(bad>1?bad+" Lücken stimmen noch nicht (rot). Klicke darauf und wähle neu.":"1 Lücke stimmt noch nicht (rot). Klicke darauf und wähle neu.","warn");
    setBubble(o.okText||"Alle Lücken richtig gefüllt!","good");enableNext(onOk);};}
// 3) Zustandstabelle ausfüllen (Klick wechselt den Zustand im Feld)
function tableTask(bubble,o,onOk){
  const cells=o.rows.map(()=>null);let bad=null;
  sshell(bubble,`<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:center"><div style="flex:1 1 300px;max-width:400px">${diagram2(o.diag)}</div><div id="tab" style="flex:1 1 360px"></div></div><div style="text-align:center;margin-top:8px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
  const draw=()=>{document.getElementById("tab").innerHTML=tableHtml(o.rows,(r,i)=>`<button class="cell ${bad&&bad[i]?'bad':''}" data-cell="${i}">${cells[i]?NAME2[cells[i]]:"?"}</button>`);
    document.querySelectorAll("#tab [data-cell]").forEach(b=>b.onclick=()=>{const i=+b.dataset.cell;cells[i]=o.states[(o.states.indexOf(cells[i])+1)%o.states.length];if(bad)bad[i]=false;disableNext();draw();});};
  draw();
  document.getElementById("bCheck").onclick=()=>{if(cells.some(c=>!c))return setBubble("Es sind noch Felder mit „?“ frei.","warn");
    bad=o.rows.map((r,i)=>cells[i]!==o.next(r[0],r[1]));const n=bad.filter(Boolean).length;draw();
    if(n)return setBubble(n>1?n+" Felder stimmen noch nicht (rot).":"1 Feld stimmt noch nicht (rot).","warn");
    setBubble("Die Tabelle ist richtig!","good");enableNext(onOk);};}
// 4) Reihenfolge: Karten in nummerierte Felder ziehen
function orderTask(bubble,o,onOk){
  const shown=o.shuffle.map(i=>({i,t:o.items[i]}));
  sshell(bubble,`${o.top||""}<div class="cards" id="pool" style="min-height:70px">${shown.map(c=>`<div class="fetzen" data-id="o${c.i}">${c.t}</div>`).join("")}</div>
    <div class="slots">${o.items.map((t,n)=>`<div class="slotrow"><span class="slotnr">${n+1}.</span><div class="slot" data-pos="o${n}"></div></div>`).join("")}</div><div style="text-align:center;margin-top:10px"><button class="btn blue" id="bCheck">Prüfen</button></div>`,false);
  setupDrag({item:".fetzen",targets:".slot,#pool",drop:(card,z)=>{if(z.classList.contains("slot")){const old=z.querySelector(".fetzen");if(old&&old!==card)document.getElementById("pool").appendChild(old);}z.appendChild(card);}});
  document.getElementById("bCheck").onclick=()=>{if(document.querySelectorAll("#pool .fetzen").length)return setBubble("Leg zuerst alle Karten in die Felder.","warn");
    let bad=0;document.querySelectorAll(".slot").forEach(z=>{const c=z.querySelector(".fetzen");if(c.dataset.id!==z.dataset.pos){bad++;c.classList.add("wrong");setTimeout(()=>{c.classList.remove("wrong");document.getElementById("pool").appendChild(c);},700);}});
    if(bad)return setBubble(bad>1?bad+" Karten liegen falsch. Ich lege sie zurück.":"1 Karte liegt falsch. Ich lege sie zurück.","warn");
    setBubble(o.okText||"Richtige Reihenfolge!","good");enableNext(onOk);};}
// 5) Testen: Diagramm + Gerät nebeneinander, Ziel in o.goal(w)
function testTask(bubble,o,onDone){
  const w={state:o.diag.start,seen:{[o.diag.start]:1},stay:0,outs:0,n:0,back:0};
  sshell(bubble,`<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:center"><div style="flex:1 1 380px" id="dg"></div><div style="flex:0 1 200px">${devHtml()}</div></div>
    <div class="row" style="justify-content:center;margin-top:8px">${o.inputs.map((t,i)=>`<button class="btn small ${i%2?'blue':''}" data-in="${i}">${t}</button>`).join("")}</div><div id="stat" style="text-align:center;font-weight:800;margin-top:6px"></div>`,false);
  const draw=(fl,out)=>{document.getElementById("dg").innerHTML=diagram2(Object.assign({},o.diag,{active:w.state,flash:fl}));devShow(o.dev,w.state,out);document.getElementById("stat").textContent=o.stat(w);};draw();
  document.querySelectorAll("[data-in]").forEach(b=>b.onclick=()=>{const inp=o.inputs[+b.dataset.in];const r=sstep(o.diag.arrows,w.state,inp,o.fallback);w.n++;
    if(!r){w.stay++;draw();setBubble("Für „"+inp+"“ gibt es hier keinen Pfeil. Der Automat bleibt <b>"+(NAME2[w.state]||w.state)+"</b>.","");}
    else{if(r.to===o.diag.start&&w.state!==o.diag.start)w.back++;w.state=r.to;w.seen[r.to]=1;if(r.out)w.outs++;draw(r.i,r.out);setBubble("Jetzt: <b>"+(NAME2[r.to]||r.to)+"</b>"+(r.out?" – Ausgabe: "+r.out:"")+".","");}
    if(o.goal(w)&&!w.ok){w.ok=1;setBubble(o.okText||"Alles funktioniert!","good");const nb=document.getElementById("bNext");nb.textContent="⭐ Fertig";enableNext(onDone);}});}
// Diagramm-Editor-Ergebnis mit Ziel vergleichen (Kreise, Pfeile, Start, Endzustände)
function checkDesign(ed,want){
  const ks=ed.nodes.map(n=>n.k);const wk=[...new Set(want.arrows.flatMap(a=>[a.from,a.to]))];
  const extra=ks.filter(k=>!wk.includes(k));if(extra.length)return "Der Kreis <b>"+NAME2[extra[0]]+"</b> ist kein Zustand dieses Automaten. Lösch ihn (🗑).";
  const miss=wk.filter(k=>!ks.includes(k)).length;if(miss)return miss>1?"Es fehlen noch "+miss+" Zustände.":"Es fehlt noch ein Zustand.";
  let bad=0;ed.arrows.forEach(a=>{a.bad=!want.arrows.some(c=>c.from===a.from&&c.to===a.to&&c.label===a.label);if(a.bad)bad++;});
  if(bad){ed.render();return bad>1?bad+" Pfeile passen nicht (rot). Klick darauf, um sie zu löschen.":"1 Pfeil passt nicht (rot). Klick darauf, um ihn zu löschen.";}
  const missA=want.arrows.length-ed.arrows.length;if(missA>0)return missA>1?"Es fehlen noch "+missA+" Pfeile.":"Es fehlt noch ein Pfeil.";
  if(ed.start!==want.start)return ed.start?"Der Startzustand stimmt noch nicht.":"Markiere noch den Startzustand (▶).";
  const we=want.ends||[];if(we.length&&(ed.ends.length!==we.length||!we.every(k=>ed.ends.includes(k))))return "Der Endzustand stimmt noch nicht (◎).";
  return null;}
// Missionsübersicht: Abschnitt Nebenmissionen
function sideOverview(){
  const cnt=SIDEM.filter(m=>sideDone(m.n)).length;
  let h=`<h3 style="margin:14px 0 6px">Nebenmissionen <span class="tag t-on">⭐ ${cnt} / 9</span></h3><div style="font-size:14px;opacity:.85;margin-bottom:4px">Freiwillig! Sie liegen in goldenen Truhen auf der Insel.</div>`;
  SIDE.forEach((p,i)=>{const open=sideOpen(p.pk);
    h+=`<div style="font-weight:800;margin-top:8px">Paket ${i+1} · ${p.lvl} ${open?'<span class="tag t-on">freigegeben</span>':un(p.pk)?`<span class="tag t-lock">erst nach Mission ${SIDE_REQ[p.pk]}</span>`:'<span class="tag t-lock">🔒 Freigabe durch Lehrkraft</span>'}</div>`;
    SIDEM.filter(m=>m.pk===p.pk).forEach(m=>{h+=`<div class="mrow ${open?"":"item locked"}" style="margin-left:14px"><span>⭐ ${m.t} <span style="opacity:.7">· Truhe: ${m.o}</span></span>${sideDone(m.n)?'<span class="tag t-ok">✓ geschafft</span>':open?'<span class="tag t-on">▶ offen</span>':""}</div>`;});});
  return h;}
