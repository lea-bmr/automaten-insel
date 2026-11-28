/* =========================================================
   KISTEN & GEGENSTÄNDE AUFHEBEN
   Kiste öffnen (E oder anklicken) → Gegenstände schweben über der Kiste →
   anklicken → sie fliegen in den Rucksack (Inventar).
   ========================================================= */
// Kisten: flag = Merker in S.f, wenn die Kiste offen ist · items = was darin liegt · m = Mission
const CHESTS={
  werkzeug:{obj:chestObj,flag:"chest",items:["book","wrench"],m:1},
  d1:{obj:CRATES[0],flag:"k1",items:["fetzen1"],m:2},d2:{obj:CRATES[1],flag:"k2",items:["fetzen2"],m:2},d3:{obj:CRATES[2],flag:"k3",items:["fetzen3"],m:2},
  l1:{obj:MCHESTS.l1,flag:"kiste_l1",items:["schaltplan"],m:3},l2:{obj:MCHESTS.l2,flag:"kiste_l2",items:["gluehbirne"],m:3},
  w1:{obj:MCHESTS.w1,flag:"kiste_w1",items:["tabelle4"],m:4},w2:{obj:MCHESTS.w2,flag:"kiste_w2",items:["zahnrad"],m:4},
  h1:{obj:MCHESTS.h1,flag:"kiste_h1",items:["anleitung5"],m:5},h2:{obj:MCHESTS.h2,flag:"kiste_h2",items:["schraube"],m:5},
  b1:{obj:MCHESTS.b1,flag:"kiste_b1",items:["plan6a"],m:6},b2:{obj:MCHESTS.b2,flag:"kiste_b2",items:["plan6b"],m:6},
  g1:{obj:MCHESTS.g1,flag:"kiste_g1",items:["bausteine"],m:7}
};
const PART_OF={};for(const id in CHESTS)for(const k of CHESTS[id].items)PART_OF[k]=CHESTS[id].m;
// Teile einer Mission (ohne Werkzeug)
const partsOf=n=>Object.values(CHESTS).filter(c=>c.m===n&&n>1).flatMap(c=>c.items);
const chestsOf=n=>Object.keys(CHESTS).filter(id=>CHESTS[id].m===n);
// aufgehoben? (auch wenn der Gegenstand nach der Mission wieder aus dem Rucksack verschwunden ist)
function got(k){return !!(S.f["g_"+k]||S.inv.includes(k)||(PART_OF[k]>1&&S.f["m"+PART_OF[k]+"done"]));}
const chestOpen=id=>!!S.f[CHESTS[id].flag];
const isTop=o=>!!(o.top||(o.obj&&o.obj.top));

// Symbol als Bild (für schwebende Gegenstände und den Flug in den Rucksack)
const ICON_TEX={};
function iconTex(ic){if(ICON_TEX[ic])return ICON_TEX[ic];const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");
  g.fillStyle="#fff";g.strokeStyle="#ffb703";g.lineWidth=10;g.beginPath();g.arc(64,64,56,0,Math.PI*2);g.fill();g.stroke();
  g.font="70px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(ic,64,70);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return ICON_TEX[ic]=t;}
const PICKUPS=[];
for(const id in CHESTS){const ch=CHESTS[id];ch.items.forEach((k,i)=>{
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTex(ITEMS[k].ic)}));sp.scale.set(1.8,1.8,1.8);
  const off=(i-(ch.items.length-1)/2)*2;const base=ch.obj.g.position;
  const p={key:k,chest:id,sp,x:base.x+off,z:base.z-.4,y:base.y+3.4};sp.position.set(p.x,p.y,p.z);sp.visible=false;sp.userData.pick=p;scene.add(sp);PICKUPS.push(p);});}
function updatePickups(t){for(const p of PICKUPS){const v=!!S&&chestOpen(p.chest)&&!got(p.key)&&isTop(CHESTS[p.chest])===!!S.top;p.sp.visible=v;if(v)p.sp.position.y=p.y+Math.sin(t*3+p.x)*.18;}}

// Klicken in die 3D-Welt
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
function hitAt(e){
  const r=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mouse,camera);
  const sps=PICKUPS.filter(p=>p.sp.visible).map(p=>p.sp);let h=ray.intersectObjects(sps,false)[0];if(h)return {pick:h.object.userData.pick};
  const cs=Object.keys(CHESTS).filter(id=>!chestOpen(id)&&isTop(CHESTS[id])===!!S.top);
  h=ray.intersectObjects(cs.map(id=>CHESTS[id].obj.g),true)[0];
  if(h){let o=h.object;while(o&&!cs.find(id=>CHESTS[id].obj.g===o))o=o.parent;if(o)return {chest:cs.find(id=>CHESTS[id].obj.g===o)};}
  if(!S.top&&typeof TRUHEN!=="undefined"){h=ray.intersectObjects(TRUHEN.map(T=>T.c.g).concat(TRUHEN.map(T=>T.sp)),true)[0];
    if(h){let o=h.object;const T=TRUHEN.find(T=>T.sp===o)||(()=>{while(o&&!TRUHEN.find(T=>T.c.g===o))o=o.parent;return o&&TRUHEN.find(T=>T.c.g===o);})();if(T)return {truhe:T};}}
  return null;}
renderer.domElement.addEventListener("pointermove",e=>{if(mode!=="play"||!S){renderer.domElement.style.cursor="";return;}renderer.domElement.style.cursor=hitAt(e)?"pointer":"";});
renderer.domElement.addEventListener("click",e=>{if(mode!=="play"||!S)return;const h=hitAt(e);if(!h)return;const P=player.position;
  if(h.pick){if(Math.hypot(P.x-h.pick.x,P.z-h.pick.z)>7)return toast("Geh näher heran, um das aufzuheben.");collect(h.pick);}
  else if(h.truhe){if(Math.hypot(P.x-h.truhe.m.x,P.z-h.truhe.m.z)>4.5)return toast("Geh näher an die Truhe heran.");useTruhe(h.truhe.m.n);}
  else if(h.chest){const o=CHESTS[h.chest].obj;if(Math.hypot(P.x-o.x,P.z-o.z)>4)return toast("Geh näher an die Kiste heran.");openChest(h.chest);}});

function collect(p){
  const k=p.key;S.f["g_"+k]=1;if(!S.inv.includes(k))S.inv.push(k);p.sp.visible=false;
  flyToBag(ITEMS[k].ic,p.sp.position);toast("🎒 "+ITEMS[k].n+" im Rucksack");autosave();updTask();
  onCollected(k);}
// Symbol fliegt vom Gegenstand in der Welt zum Rucksack-Knopf
function flyToBag(ic,pos){
  const v=pos.clone().project(camera);const r=renderer.domElement.getBoundingClientRect();
  const x0=r.left+(v.x+1)/2*r.width,y0=r.top+(1-v.y)/2*r.height;
  const bag=document.querySelector('[data-open="inv"]').getBoundingClientRect();const x1=bag.left+bag.width/2,y1=bag.top+bag.height/2;
  const f=document.createElement("div");f.className="flyer";f.textContent=ic;f.style.left=x0+"px";f.style.top=y0+"px";document.body.appendChild(f);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transform=`translate(${x1-x0}px,${y1-y0}px) scale(.5)`;f.style.opacity=".4";}));
  setTimeout(()=>{f.remove();const b=document.querySelector('[data-open="inv"]');b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump");},850);}
