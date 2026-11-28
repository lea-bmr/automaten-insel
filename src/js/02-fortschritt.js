/* =========================================================
   ZUSTAND / FORTSCHRITTSCODE
   ========================================================= */
let S=null; // Spielstand
// Felder des Spielstands. WICHTIG: Neue Felder nur ERGÄNZEN, nie umbenennen oder entfernen –
// alte Fortschrittscodes werden mit Object.assign(newState(...), alterStand) geladen.
// v: Version (1 = Prototyp, 2 = Mission 2, 3 = alle Missionen) · x,z,ry: Position/Blickrichtung · top: 1 = auf dem Gipfel
// d4,d7: selbst gezeichnete Diagramme aus Mission 4 und 7 · inv: Inventar (Rucksack) · cards: Wissenskarten · un: Freigaben · m1..m7: aktueller Schritt der Mission
// f: Merker – intro, chest (Werkzeugkiste offen), k1..k3 (Kisten im Dorf offen), kiste_<id> (weitere Kisten offen),
//    g_<gegenstand> (Gegenstand aufgehoben), mNseen (Automat ausprobiert), mNdone (Mission geschafft)
function newState(name,fig,col){return{v:3,name,fig,col,x:4,z:60,ry:Math.PI,top:0,inv:[],cards:[],f:{},un:[],m1:0,m2:0,m3:0,m4:0,m5:0,m6:0,m7:0,d4:null,d7:null};}
function hsh(s){let h=2166136261>>>0; s="AUTOMATENINSEL#"+s.toUpperCase().replace(/\s+/g,""); for(let i=0;i<s.length;i++){h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0;} return h.toString(36);}
function chk(s){let h=5381;for(let i=0;i<s.length;i++)h=(Math.imul(h,33)^s.charCodeAt(i))>>>0;return (h%1679616).toString(36).toUpperCase().padStart(4,"0");}
function b64e(str){return btoa(unescape(encodeURIComponent(str))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function b64d(str){str=str.replace(/-/g,"+").replace(/_/g,"/");while(str.length%4)str+="=";return decodeURIComponent(escape(atob(str)));}
function makeCode(){
  const o=Object.assign({},S,{x:+S.x.toFixed(1),z:+S.z.toFixed(1),ry:+S.ry.toFixed(2)});
  const j=JSON.stringify(o);const p=b64e(j);return "INSEL-"+p+"-"+chk(j);}
function readCode(code){
  code=(code||"").trim().replace(/\s+/g,"");
  const m=code.match(/^INSEL-([A-Za-z0-9_-]+)-([0-9A-Z]{4})$/);
  if(!m)throw new Error("Das ist kein gültiger Code. Er beginnt mit INSEL-");
  let j;try{j=b64d(m[1]);}catch(e){throw new Error("Der Code ist beschädigt. Hast du ihn ganz kopiert?");}
  if(chk(j)!==m[2])throw new Error("Der Code ist beschädigt oder wurde verändert.");
  const o=JSON.parse(j);if(!o.name)throw new Error("Der Code ist unvollständig.");return o;}
function autosave(){try{localStorage.setItem("automateninsel",makeCode());}catch(e){}}
const has=k=>S.inv.includes(k);
const un=k=>S.un.includes(k);

