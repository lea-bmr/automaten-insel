/* =========================================================
   STEUERUNG
   ========================================================= */
const keys={};let mode="menu"; // menu | play | ui
addEventListener("keydown",e=>{
  const k=e.key;
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(k)&&mode==="play")e.preventDefault();
  if(document.activeElement&&["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){if(k==="Escape")closeOv();return;}
  keys[k.toLowerCase()]=true;
  if(k==="Escape"){if(!document.getElementById("dialog").classList.contains("hidden"))return;closeOv();}
  if(mode==="dialog"&&(k==="e"||k==="E"||k===" "||k==="Enter")){e.preventDefault();nextLine();return;}
  if(mode!=="play")return;
  if(k==="e"||k==="E")interact();
  if(k==="i"||k==="I")openOv("inv");
  if(k==="h"||k==="H")openOv("book");
  if(k==="m"||k==="M")openOv("mis");
});
addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false;});
addEventListener("blur",()=>{for(const k in keys)keys[k]=false;});

function collide(x,z){
  if(Math.hypot(x,z)>64)return true;
  if(Math.abs(z)<3.9){ if(Math.abs(x)>2.3)return true; }
  if(!barrierOpen()&&z<5.8&&z>-4.5&&Math.abs(x)<3.2)return true;
  for(const o of OBST){if(Math.hypot(x-o.x,z-o.z)<o.r+.6)return true;}
  return false;}
const barrierOpen=()=>S&&S.f.m1done&&un("m2");

