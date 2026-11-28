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
