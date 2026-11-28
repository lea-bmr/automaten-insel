/* =========================================================
   START-MENÜ
   ========================================================= */
let pick={fig:0,col:0};
function $(id){return document.getElementById(id);}
function showStart(part){["startMain","startNew","startLoad"].forEach(p=>$(p).classList.toggle("hidden",p!==part));}
$("bNew").onclick=()=>{showStart("startNew");$("inName").focus();};
$("bLoad").onclick=()=>{showStart("startLoad");let c="";try{c=localStorage.getItem("automateninsel")||"";}catch(e){}$("inCode").value=c;$("inCode").focus();};
$("bBack1").onclick=$("bBack2").onclick=()=>showStart("startMain");
function renderPicks(){
  $("figs").innerHTML=FIGS.map((f,i)=>`<div class="choice ${pick.fig===i?"on":""}" data-f="${i}">${["🧢","🤠","🤿","⛑️"][i]} ${f.n}</div>`).join("");
  $("cols").innerHTML=COLS.map((c,i)=>`<div class="swatch ${pick.col===i?"on":""}" data-c="${i}" style="background:${c.css}"></div>`).join("");
  document.querySelectorAll("[data-f]").forEach(e=>e.onclick=()=>{pick.fig=+e.dataset.f;renderPicks();});
  document.querySelectorAll("[data-c]").forEach(e=>e.onclick=()=>{pick.col=+e.dataset.c;renderPicks();});
  S={fig:pick.fig,col:pick.col};buildPlayer();S=null;placeMenuChar();}
function placeMenuChar(){player.position.set(4,0,60);player.rotation.y=0;}
$("bGo").onclick=()=>{const n=$("inName").value.trim();if(n.length<2){$("inName").style.borderColor="#e63946";$("inName").placeholder="Bitte denk dir einen Fantasienamen aus";$("inName").focus();return;}
  S=newState(n,pick.fig,pick.col);startGame(true);};
$("bLoadGo").onclick=()=>{try{const o=readCode($("inCode").value);S=Object.assign(newState(o.name,o.fig,o.col),o);startGame(false);}catch(e){$("loadErr").textContent=e.message;}};
function startGame(fresh){
  buildPlayer();player.position.set(S.x,S.top?TOPY:groundY(S.x,S.z),S.z);player.rotation.y=S.ry;
  for(const id in CHESTS){const c=CHESTS[id].obj;c.t=-1;c.lid.rotation.x=chestOpen(id)?-1.9:0;}
  camera.position.set(S.x,(S.top?TOPY:0)+9,S.z+13);
  placeTilda();
  if(S.f.m1done)doorOpen=false;
  $("start").classList.add("hidden");$("hud").classList.remove("hidden");$("player").innerHTML="👤 "+esc(S.name);
  mode="play";updTask();autosave();
  if(fresh)setTimeout(()=>say("Du",["Uff... Was für ein Sturm! Dein Boot ist kaputt und du bist auf einer fremden Insel gestrandet.","Da vorne steht jemand mit einem gelben Helm. Lauf mit den <b>Pfeiltasten</b> hin und drück <b>E</b>, um zu sprechen.","Gegenstände in der Welt kannst du mit der <b>Maus anklicken</b>. Dann fliegen sie in deinen Rucksack."],updTask),400);
  else toast("Willkommen zurück, "+S.name+"!");
}
renderPicks();

