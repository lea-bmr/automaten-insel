/* =========================================================
   MISSION 6 – DAS BUNKER-CODESCHLOSS (Berg, selbstständig)
   Lernziel: Diagramm lesen, richtige Eingabefolge finden, Endzustand
   ========================================================= */
MCFG[6]={title:"Mission 6 · Das Bunker-Codeschloss",steps:["Plan lesen","Code finden","Endzustand"],step:()=>S.m6,
 tips:[["Such den Kreis 1 RICHTIG. Welche Pfeile gehen von dort weg?","Steht ■ an einem dieser Pfeile? Wenn nicht, gilt „andere Taste“.","Folge dem Pfeil „andere Taste“."],
  ["Beginne bei START und folge den Pfeilen nach rechts.","An jedem Pfeil steht die Taste, die du drücken musst.","Drückst du eine falsche Taste, fängt das Schloss wieder bei START an."],
  ["Bei welchem Zustand ist die Tür offen?","Der Endzustand ist das Ziel des Automaten.","Klicke auf den Kreis ganz rechts."]],
 tryTips:["Drück verschiedene Tasten.","Kannst du eine Regel erkennen?","Ohne Plan ist es fast unmöglich, den Code zu erraten."]};
const C6_NODES=[{k:"s0",x:60,y:205},{k:"s1",x:185,y:205},{k:"s2",x:310,y:205},{k:"s3",x:435,y:205},{k:"offen6",x:575,y:205}];
const C6_ARROWS=[{from:"s0",to:"s1",label:"●"},{from:"s1",to:"s2",label:"▲"},{from:"s2",to:"s3",label:"▲"},{from:"s3",to:"offen6",label:"■"},
  {from:"s1",to:"s0",label:"andere Taste",bend:50},{from:"s2",to:"s0",label:"andere Taste",bend:120},{from:"s3",to:"s0",label:"andere Taste",bend:190}];
const C6_KEYS=["●","▲","■","★"];
function c6next(st,k){const a=C6_ARROWS.find(x=>x.from===st&&x.label===k);if(a)return a.to;const o=C6_ARROWS.find(x=>x.from===st&&x.label==="andere Taste");return o?o.to:st;}
const c6diag=o=>diagram2(Object.assign({nodes:C6_NODES,arrows:C6_ARROWS,start:"s0",h:300,r:42,startDir:[0,1]},o));
const keypadHtml=()=>`<div class="keypad">${C6_KEYS.map(k=>`<button class="key" data-key="${k}">${k}</button>`).join("")}</div><div id="padLog" style="text-align:center;font-size:22px;font-weight:900;min-height:30px;margin-top:6px;letter-spacing:6px"></div>`;
TRY[6]={intro:"Das ist das Codeschloss der Bunkertür. Probier ein paar Tasten!",scene:()=>`<div style="text-align:center;font-size:60px">🔐</div>`,buttons:C6_KEYS.map(k=>k+" drücken"),need:5,
 press:()=>["Piep! Falsch.","Das Lämpchen blinkt kurz grün … und wieder rot.","Piep! Nichts passiert.","Klick. Die Tür bleibt zu."][Math.floor(Math.random()*4)],
 outro:"Ohne Plan finden wir den Code nie! Der <b>Schaltplan</b> des Schlosses ist zerrissen. Die zwei Hälften liegen in den lila Kisten am Berg."};
function openMission6(){startMission(6);}
RENDER[6]=function(){
  const st=S.m6;
  if(st===0){
    shell(6,"Das ist der Plan des Codeschlosses. Er zeigt, welche Taste das Schloss in welchen Zustand bringt.",
      c6diag({})+qHtml("q1","Das Schloss ist im Zustand 1 RICHTIG. Du drückst ■. Was passiert?",["Es geht zu 2 RICHTIG.","Es geht zurück zu START.","Die Tür geht auf."]),false);
    bindQ("q1",1,()=>{setBubble("Richtig! ■ ist hier die falsche Taste. Das Schloss beginnt wieder bei START.","good");enableNext(()=>advance(6));},"Steht ■ an einem Pfeil, der von 1 RICHTIG weggeht?");
  }
  else if(st===1){
    mw.state="s0";mw.log=[];
    shell(6,"Finde mit dem Plan den richtigen Code und gib ihn ein.",`<div id="dg"></div>${keypadHtml()}`,false);
    const draw=()=>{document.getElementById("dg").innerHTML=c6diag({active:mw.state});document.getElementById("padLog").textContent=mw.log.join(" ");};draw();
    document.querySelectorAll("[data-key]").forEach(b=>b.onclick=()=>{if(mw.state==="offen6")return;const k=b.dataset.key;const nx=c6next(mw.state,k);mw.log.push(k);if(mw.log.length>8)mw.log.shift();
      const back=nx==="s0"&&mw.state!=="s0";mw.state=nx;draw();
      if(nx==="offen6"){setBubble("Klack! Das Schloss ist <b>OFFEN</b>. Der Code ist ● ▲ ▲ ■.","good");enableNext(()=>advance(6));}
      else if(back){setBubble("Falsche Taste – zurück zu START. Folge den Pfeilen im Plan!","warn");mw.log=[];setTimeout(draw,500);}
      else if(nx==="s0")setBubble("Bei START führt nur ein Pfeil weiter. Welche Taste steht daran?","warn");
      else setBubble("Richtig! Jetzt bist du im Zustand <b>"+NAME2[nx]+"</b>.","");});
  }
  else if(st===2){
    shell(6,"Bei welchem Zustand hat das Schloss sein <b>Ziel erreicht</b>? Klicke auf diesen Kreis, um ihn als Endzustand zu markieren.",`<div id="dg"></div>`,false);
    const draw=()=>{document.getElementById("dg").innerHTML=c6diag({ends:mw.end?[mw.end]:[]});
      document.querySelectorAll("#dg .node").forEach(n=>n.onclick=()=>{mw.end=n.dataset.node;draw();
        if(mw.end==="offen6"){setBubble("Genau! <b>OFFEN</b> ist der Endzustand. Man zeichnet ihn mit einem doppelten Kreis.","good");
          enableNext(()=>showCard("endzustand",()=>finishMission(6,"plan6",["Geschafft! Die Bunkertür ist offen.","Neu in deinem Handbuch: der <b>Endzustand</b>.","📄 Hol dein <b>Papier-Handbuch</b> und fülle die Seite zu Mission 6 aus.","Im Bunker ist der Aufzug zum Gipfel. Frag deine Lehrkraft nach der Freigabe für Mission 7. Speichere vorher deinen Fortschrittscode!"])));}
        else{setBubble("Ist die Tür bei <b>"+NAME2[mw.end]+"</b> schon offen?","warn");disableNext();}});};draw();
  }
};
