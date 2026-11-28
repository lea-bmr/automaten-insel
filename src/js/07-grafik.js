/* =========================================================
   SVG-GRAFIKEN
   ========================================================= */
function tildaSVG(s=64){return `<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#5fd3ff"/><circle cx="22" cy="62" r="9" fill="#5a2d0c"/><circle cx="78" cy="62" r="9" fill="#5a2d0c"/><circle cx="50" cy="58" r="26" fill="#c68642"/><path d="M22 50 Q50 10 78 50 Z" fill="#ffd23f"/><rect x="16" y="46" width="68" height="7" rx="3" fill="#f4b400"/><circle cx="41" cy="60" r="3.5" fill="#111"/><circle cx="59" cy="60" r="3.5" fill="#111"/><path d="M40 70 Q50 78 60 70" stroke="#7a2e1e" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;}
function playerFaceSVG(s=64){const c=COLS[S?S.col:0].css;const sk=["#f1c27d","#e0ac69","#8d5524","#ffdbac"][S?S.fig:0];return `<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="${c}"/><circle cx="50" cy="54" r="27" fill="${sk}"/><circle cx="41" cy="54" r="3.5" fill="#111"/><circle cx="59" cy="54" r="3.5" fill="#111"/><path d="M40 65 Q50 73 60 65" stroke="#7a2e1e" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;}
function doorThumb(open,v){
  const bg={day:"#8fd3ff",night:"#1d2b5a",rain:"#7f9bb3",sun:"#ffd77a"}[v];
  let extra="";
  if(v==="night")extra=`<circle cx="100" cy="16" r="9" fill="#fff6c4"/><circle cx="104" cy="13" r="8" fill="${bg}"/>`;
  if(v==="sun")extra=`<circle cx="18" cy="16" r="10" fill="#ff9f1c"/>`;
  if(v==="rain")extra=[10,30,50,70,90,108].map(x=>`<line x1="${x}" y1="0" x2="${x-6}" y2="22" stroke="#d8f1ff" stroke-width="2"/>`).join("");
  const panel=open?`<rect x="74" y="44" width="28" height="46" fill="#8b5a2b" stroke="#5a3a1e" stroke-width="2"/>`:`<rect x="46" y="44" width="28" height="46" fill="#8b5a2b" stroke="#5a3a1e" stroke-width="2"/><circle cx="68" cy="68" r="2.5" fill="#ffd23f"/>`;
  const crab=v==="sun"?`<g transform="translate(${open?52:84},86)"><ellipse rx="7" ry="4.5" fill="#e63946"/><circle cx="-3" cy="-5" r="1.6" fill="#111"/><circle cx="3" cy="-5" r="1.6" fill="#111"/></g>`:"";
  return `<svg viewBox="0 0 120 100" width="100%" height="100%"><rect width="120" height="100" fill="${bg}"/>${extra}<rect x="0" y="88" width="120" height="12" fill="#f3d98b"/><rect x="20" y="34" width="80" height="56" fill="#d9905a"/><polygon points="12,36 60,8 108,36" fill="#d94f3d"/><rect x="44" y="42" width="32" height="48" fill="#2a1a0e"/>${panel}${crab}</svg>`;}
function doorScene(){return `<svg viewBox="0 0 400 260" style="width:100%;max-width:440px;display:block;margin:auto;border-radius:14px"><rect width="400" height="260" fill="#8fd3ff"/><rect y="226" width="400" height="34" fill="#f3d98b"/><rect x="90" y="80" width="220" height="150" fill="#d9905a"/><polygon points="70,84 200,14 330,84" fill="#d94f3d"/><rect x="160" y="110" width="80" height="120" fill="#2a1a0e"/><circle id="dsLamp" cx="200" cy="96" r="9" fill="#ff2d2d"/><g class="doorpanel" id="dsDoor"><rect x="162" y="112" width="76" height="118" fill="#8b5a2b" stroke="#5a3a1e" stroke-width="3"/><circle cx="226" cy="172" r="5" fill="#ffd23f"/></g><rect x="116" y="150" width="26" height="26" rx="4" fill="#e63946" stroke="#7a1010" stroke-width="3"/><text x="129" y="196" text-anchor="middle" font-size="12" font-weight="700" fill="#5a2d0c">Knopf</text></svg>`;}
function setSceneDoor(open){const d=document.getElementById("dsDoor");if(d)d.style.transform=open?"translateX(84px)":"translateX(0)";const l=document.getElementById("dsLamp");if(l)l.setAttribute("fill",open?"#4cd964":"#ff2d2d");}
// Diagramm mit zwei Zuständen (links und rechts). o.nodes legt fest, welche Zustände gezeigt werden.
// Pfeile: {from, to, label (Eingabe), out (Ausgabe, optional), bad (rot markiert)}
const NAME={zu:"ZU",offen:"OFFEN",wartet:"WARTET",geld:"GELD DRIN"};
const NODE_X=[150,450],NODE_Y=140;
function diagramSVG(o){
  o=Object.assign({nodes:["zu","offen"],arrows:[],start:null,active:null,sel:null,flash:null},o);
  const [left,right]=o.nodes;const POS={[left]:[NODE_X[0],NODE_Y],[right]:[NODE_X[1],NODE_Y]};
  let s=`<svg class="diag" viewBox="0 0 600 280"><defs><marker id="ah" markerUnits="userSpaceOnUse" markerWidth="20" markerHeight="20" refX="8" refY="5" orient="auto" viewBox="0 0 10 10"><path d="M0,0 L10,5 L0,10 z" fill="#1d3557"/></marker><marker id="ahr" markerUnits="userSpaceOnUse" markerWidth="20" markerHeight="20" refX="8" refY="5" orient="auto" viewBox="0 0 10 10"><path d="M0,0 L10,5 L0,10 z" fill="#e63946"/></marker><marker id="ahy" markerUnits="userSpaceOnUse" markerWidth="20" markerHeight="20" refX="8" refY="5" orient="auto" viewBox="0 0 10 10"><path d="M0,0 L10,5 L0,10 z" fill="#ff9f1c"/></marker></defs>`;
  for(const a of o.arrows){const up=a.from===left;const d=up?"M200,108 Q300,30 398,106":"M400,172 Q300,250 202,174";const ly=up?56:236;
    const col=a.bad?"#e63946":(o.flash===a.from?"#ff9f1c":"#1d3557");const mk=a.bad?"ahr":(o.flash===a.from?"ahy":"ah");
    s+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="5" marker-end="url(#${mk})"/><path class="hit" data-arrow="${a.from}" d="${d}" fill="none" stroke="transparent" stroke-width="22"/>`;
    if(a.label){const lines=[a.label];if(a.out)lines.push("Ausgabe: "+a.out);
      const w=Math.max(144,Math.max(...lines.map(t=>t.length))*9+24),h=lines.length>1?48:28,top=up?ly-16-(h-28):ly-16;
      s+=`<g class="hit" data-arrow="${a.from}"><rect x="${300-w/2}" y="${top}" width="${w}" height="${h}" rx="8" fill="${a.bad?'#ffe2e2':'#fff'}" stroke="${col}" stroke-width="2"/>`;
      lines.forEach((t,i)=>{s+=`<text x="300" y="${top+20+i*21}" text-anchor="middle" font-size="${i?14:16}" font-weight="700" fill="${i?(a.bad?col:'#b35c00'):col}">${t}</text>`;});
      s+=`</g>`;}}
  if(o.start){const [x,y]=POS[o.start];const isL=o.start===left;const sx=isL?x-120:x+120,ex=isL?x-62:x+62;s+=`<line x1="${sx}" y1="${y}" x2="${ex}" y2="${y}" stroke="#1d3557" stroke-width="5" marker-end="url(#ah)"/><text x="${sx}" y="${y-12}" font-size="14" font-weight="700" fill="#1d3557" text-anchor="${isL?"start":"end"}">Start</text>`;}
  for(const k of o.nodes){const [x,y]=POS[k];const act=o.active===k,sel=o.sel===k;const nm=NAME[k];
    const txt=nm.length>7&&nm.includes(" ")?nm.split(" ").map((t,i,arr)=>`<tspan x="${x}" dy="${i?24:-(arr.length-1)*12}">${t}</tspan>`).join(""):nm;
    s+=`<g class="node" data-node="${k}"><circle cx="${x}" cy="${y}" r="58" fill="${act?'#ffd23f':'#fff'}" stroke="${sel?'#ff6b00':'#1d3557'}" stroke-width="${sel?8:5}" ${sel?'stroke-dasharray="10 6"':''}/><text x="${x}" y="${y+8}" text-anchor="middle" font-size="${nm.length>7?21:24}" font-weight="900" font-style="italic" fill="#1d3557">${txt}</text></g>`;}
  return s+"</svg>";}


// Allgemeines Zustandsdiagramm (ab Mission 3): beliebig viele Zustände an festen Positionen.
// o.nodes: [{k,x,y}] · o.arrows: [{from,to,label,out,bad,bend}] · o.start · o.ends: [k] (Endzustand = Doppelkreis)
// o.active (gelb) · o.sel (gestrichelt) · o.flash (Index des Pfeils, der orange aufleuchtet) · o.mark: {Index:true} (rot markierte Pfeile)
const NAME2={aus:"AUS",an:"AN",blinkt:"BLINKT",unten:"UNTEN",oben:"OBEN",gesperrt:"GESPERRT",schiff:"SCHIFF",kunten:"UNTEN",koben:"OBEN",kschiff:"ÜBER SCHIFF",
  s0:"START",s1:"1 RICHTIG",s2:"2 RICHTIG",s3:"3 RICHTIG",offen6:"OFFEN",boden:"AM BODEN",heizt:"HEIZT",fliegt:"FLIEGT"};
function diagram2(o){
  o=Object.assign({nodes:[],arrows:[],start:null,ends:[],active:null,sel:null,flash:null,w:640,h:330,r:46,startMark:false},o);
  const R=o.r,P={};o.nodes.forEach(n=>P[n.k]=n);
  const cx=o.nodes.reduce((a,n)=>a+n.x,0)/(o.nodes.length||1),cy=o.nodes.reduce((a,n)=>a+n.y,0)/(o.nodes.length||1);
  let s=`<svg class="diag d2" viewBox="0 0 ${o.w} ${o.h}"><defs>${[["a2","#1d3557"],["a2r","#e63946"],["a2y","#ff9f1c"]].map(([id,c])=>`<marker id="${id}" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="18" refX="8" refY="5" orient="auto" viewBox="0 0 10 10"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join("")}</defs><rect class="bg" x="0" y="0" width="${o.w}" height="${o.h}" fill="transparent"/>`;
  const labels=[];
  o.arrows.forEach((a,i)=>{const A=P[a.from],B=P[a.to];if(!A||!B)return;
    const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux;
    const rev=o.arrows.some(b=>b.from===a.to&&b.to===a.from);let bend=a.bend!=null?a.bend:(rev?38:0);
    // Pfeil würde durch einen anderen Kreis laufen? Dann stärker ausbiegen.
    if(a.bend==null){const others=o.nodes.filter(n=>n.k!==a.from&&n.k!==a.to);
      const hits=b=>{const cx2=(A.x+B.x)/2+nx*b,cy2=(A.y+B.y)/2+ny*b;return others.some(n=>[.2,.35,.5,.65,.8].some(t=>{const px=(1-t)*(1-t)*A.x+2*(1-t)*t*cx2+t*t*B.x,py=(1-t)*(1-t)*A.y+2*(1-t)*t*cy2+t*t*B.y;return Math.hypot(px-n.x,py-n.y)<R+8;}));};
      for(let k=0;k<6&&hits(bend);k++)bend+=bend>=0?45:-45;if(bend===0&&hits(0))bend=45;}
    const mx=(A.x+B.x)/2+nx*bend,my=(A.y+B.y)/2+ny*bend;
    const d1=Math.hypot(mx-A.x,my-A.y)||1,d2=Math.hypot(mx-B.x,my-B.y)||1;
    const sx=A.x+(mx-A.x)/d1*R,sy=A.y+(my-A.y)/d1*R,ex=B.x+(mx-B.x)/d2*(R+3),ey=B.y+(my-B.y)/d2*(R+3);
    const bad=a.bad||(o.mark&&o.mark[i]),fl=o.flash===i;const col=bad?"#e63946":fl?"#ff9f1c":"#1d3557",mk=bad?"a2r":fl?"a2y":"a2";
    const d=`M${sx.toFixed(1)},${sy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
    s+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="4.5" marker-end="url(#${mk})"/><path class="hit" data-arrow="${i}" d="${d}" fill="none" stroke="transparent" stroke-width="20"/>`;
    if(a.label){const lx=.25*sx+.5*mx+.25*ex,ly=.25*sy+.5*my+.25*ey;labels.push({i,lx,ly,a,col,bad});}});
  if(o.start&&P[o.start]){const n=P[o.start];let vx=n.x-cx,vy=n.y-cy;const l=Math.hypot(vx,vy);if(l<1){vx=-1;vy=0;}else{vx/=l;vy/=l;}
    if(o.startDir){vx=o.startDir[0];vy=o.startDir[1];}
    const inside=(x,y)=>x>8&&x<o.w-8&&y>18&&y<o.h-6;
    if(!inside(n.x+vx*(R+46),n.y+vy*(R+46)))for(const [dx,dy] of [[-1,0],[0,1],[0,-1],[1,0]])if(inside(n.x+dx*(R+46),n.y+dy*(R+46))){vx=dx;vy=dy;break;}
    const x1=n.x+vx*(R+46),y1=n.y+vy*(R+46),x2=n.x+vx*(R+3),y2=n.y+vy*(R+3);
    s+=`<g class="startmark"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.startBad?'#e63946':'#1d3557'}" stroke-width="4.5" marker-end="url(#${o.startBad?'a2r':'a2'})"/><text x="${x1}" y="${y1-8}" text-anchor="middle" font-size="13" font-weight="700" fill="#1d3557">Start</text></g>`;}
  for(const n of o.nodes){const act=o.active===n.k,sel=o.sel===n.k,end=o.ends.includes(n.k);const nm=NAME2[n.k]||n.k;
    const fs=nm.length>9?13:nm.length>7?14.5:nm.length>5?17:19;
    const txt=nm.includes(" ")&&nm.length>7?nm.split(" ").map((t,i,arr)=>`<tspan x="${n.x}" dy="${i?fs+2:-(arr.length-1)*(fs+2)/2}">${t}</tspan>`).join(""):nm;
    s+=`<g class="node" data-node="${n.k}"><circle cx="${n.x}" cy="${n.y}" r="${R}" fill="${act?'#ffd23f':'#fff'}" stroke="${sel?'#ff6b00':'#1d3557'}" stroke-width="${sel?7:4.5}" ${sel?'stroke-dasharray="9 6"':''}/>${end?`<circle cx="${n.x}" cy="${n.y}" r="${R-7}" fill="none" stroke="#1d3557" stroke-width="3"/>`:""}<text x="${n.x}" y="${n.y+fs/3}" text-anchor="middle" font-size="${fs}" font-weight="900" font-style="italic" fill="#1d3557">${txt}</text></g>`;}
  for(const L of labels){const lines=[L.a.label];if(L.a.out)lines.push("Ausgabe: "+L.a.out);const w=Math.max(36,Math.max(...lines.map(t=>t.length))*7.6+16),h=lines.length>1?38:24;
    s+=`<g class="hit" data-arrow="${L.i}"><rect x="${L.lx-w/2}" y="${L.ly-h/2}" width="${w}" height="${h}" rx="7" fill="${L.bad?'#ffe2e2':'#fff'}" stroke="${L.col}" stroke-width="2"/>`;
    lines.forEach((t,j)=>{s+=`<text x="${L.lx}" y="${L.ly-h/2+16+j*16}" text-anchor="middle" font-size="${j?12:13.5}" font-weight="700" fill="${j?'#b35c00':L.col}">${t}</text>`;});s+=`</g>`;}
  return s+"</svg>";}
// Simulation: in welchen Zustand führt eine Eingabe? (kein passender Pfeil → Zustand bleibt)
function step2(arrows,state,input){const a=arrows.find(x=>x.from===state&&(x.label===input||(x.label||"").split(" oder ").includes(input)));return a?{to:a.to,i:arrows.indexOf(a),out:a.out}:null;}
