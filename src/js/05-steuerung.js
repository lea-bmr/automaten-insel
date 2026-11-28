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

// Zonen der Insel. Jede Zone ist erst begehbar, wenn die vorige Mission geschafft und die nächste freigegeben ist.
function zoneOf(x,z){if(z>3.9)return "strand";if(z>-4.5)return "fluss";if(x>30)return "leuchtturm";if(x<-28)return z>CANAL_Z?"wald":"hafen";if(z<-40&&x<-8)return "berg";return "dorf";}
const ZONE_MISSION={dorf:2,leuchtturm:3,wald:4,hafen:5,berg:6};
function missionOpen(n){return n===1||(!!S&&!!S.f["m"+(n-1)+"done"]&&un("m"+n));}
function zoneOpen(z){const n=ZONE_MISSION[z];return !n||missionOpen(n);}
function collide(x,z){
  if(S&&S.top){if(Math.hypot(x-MTN.x,z-MTN.z)>TOP_R)return true;for(const o of TOP_OBST)if(Math.hypot(x-o.x,z-o.z)<o.r+.5)return true;
    if(TILDA.top&&Math.hypot(x-TILDA.x,z-TILDA.z)<1.4)return true;return false;}
  if(Math.hypot(x,z)>64)return true;
  if(Math.abs(z)<3.9){ if(Math.abs(x)>2.3)return true; }
  if(!barrierOpen()&&z<5.8&&z>-4.5&&Math.abs(x)<3.2)return true;
  if(!zoneOpen(zoneOf(x,z)))return true;
  // Kanal im Wald: nur über die heruntergelassene Zugbrücke
  if(x<-28.2&&Math.abs(z-CANAL_Z)<2.7){if(!(zoneOpen("hafen")&&Math.abs(x-BRIDGE4.x)<1.9))return true;}
  for(const o of OBST){if(Math.hypot(x-o.x,z-o.z)<o.r+.6)return true;}
  return false;}
const barrierOpen=()=>missionOpen(2);
