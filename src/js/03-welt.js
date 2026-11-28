/* =========================================================
   THREE – WELT
   ========================================================= */
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
document.getElementById("app").appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,600);
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
// Himmel
(function(){const c=document.createElement("canvas");c.width=2;c.height=256;const g=c.getContext("2d");const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,"#2f8fff");gr.addColorStop(.6,"#8fd3ff");gr.addColorStop(1,"#d9f4ff");g.fillStyle=gr;g.fillRect(0,0,2,256);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;scene.background=t;})();
scene.fog=new THREE.Fog(0xa8dcff,90,240);
const hemi=new THREE.HemisphereLight(0xdff3ff,0x6a8a3a,.75);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff2d6,1.05);sun.position.set(30,50,20);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-40;sc.right=40;sc.top=40;sc.bottom=-40;sc.near=1;sc.far=140;sun.shadow.bias=-0.0006;
scene.add(sun);scene.add(sun.target);
// Toon-Material
const grad=new THREE.DataTexture(new Uint8Array([90,170,255]),3,1,THREE.RedFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const MC={};function M(color){if(!MC[color])MC[color]=new THREE.MeshToonMaterial({color,gradientMap:grad});return MC[color];}
function mesh(geo,color,x=0,y=0,z=0,cast=true){const m=new THREE.Mesh(geo,M(color));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;return m;}
const OBST=[];function obst(x,z,r){OBST.push({x,z,r});}

// Wasser
const waterGeo=new THREE.PlaneGeometry(500,500,90,90);waterGeo.rotateX(-Math.PI/2);
const water=new THREE.Mesh(waterGeo,new THREE.MeshToonMaterial({color:0x1fb0e8,gradientMap:grad}));water.position.y=-.5;water.receiveShadow=true;scene.add(water);
const wBase=waterGeo.attributes.position.array.slice();
const foam=mesh(new THREE.CylinderGeometry(74,74,.1,64),0xe8fbff,0,-.42,0,false);scene.add(foam);
// Insel
const sand=mesh(new THREE.CylinderGeometry(70,74,3,64),0xf3d98b,0,-1.5,0,false);scene.add(sand);
const grassGeo=new THREE.CylinderGeometry(56,57,.4,64);
const grass=mesh(grassGeo,0x46a83a,0,.1,0,false);scene.add(grass);
function groundY(x,z){if(Math.abs(z)<4.6&&Math.abs(x)<2.6)return .68;if(Math.abs(x+40)<2.2&&Math.abs(z+26)<3)return .72;const r=Math.hypot(x,z);if(r<55)return .3;if(r>58)return 0;return .3*(58-r)/3;}
// Fluss
const river=mesh(new THREE.BoxGeometry(160,.12,7),0x2ec4f0,0,.3,0,false);scene.add(river);
const riverEdgeN=mesh(new THREE.BoxGeometry(160,.14,.6),0xbfeeff,0,.31,-3.6,false);scene.add(riverEdgeN);
const riverEdgeS=riverEdgeN.clone();riverEdgeS.position.z=3.6;scene.add(riverEdgeS);
// Brücke
const bridge=new THREE.Group();
bridge.add(mesh(new THREE.BoxGeometry(5.2,.35,9),0xa86b3c,0,.5,0));
for(let i=-4;i<=4;i+=1.1)bridge.add(mesh(new THREE.BoxGeometry(5.4,.12,.5),0x8a5428,0,.72,i));
for(const sx of[-2.6,2.6]){bridge.add(mesh(new THREE.BoxGeometry(.3,1.2,9),0x7a4a22,sx,1.1,0));}
scene.add(bridge);
// Schranke
const barrier=new THREE.Group();
barrier.add(mesh(new THREE.CylinderGeometry(.2,.2,2.2,8),0x555555,-2.9,1.1,5.2));
barrier.add(mesh(new THREE.CylinderGeometry(.2,.2,2.2,8),0x555555,2.9,1.1,5.2));
for(let i=0;i<6;i++)barrier.add(mesh(new THREE.BoxGeometry(1,.5,.25),i%2?0xffffff:0xe63946,-2.5+i,1.7,5.2));
const sign=mesh(new THREE.BoxGeometry(2.2,1.4,.15),0xffd23f,3.8,1.6,5.4);barrier.add(sign);
barrier.add(mesh(new THREE.CylinderGeometry(.1,.1,1.4,6),0x7a4a22,3.8,.7,5.4));
scene.add(barrier);
// Palmen
function palm(x,z,s=1){const g=new THREE.Group();let y=0,lx=0;for(let i=0;i<6;i++){const seg=mesh(new THREE.CylinderGeometry(.35*s,.42*s,1.1*s,7),i%2?0xa0703f:0x8b5e34,lx,y+.55*s,0);g.add(seg);y+=1.05*s;lx+=.12*s;}
 for(let i=0;i<7;i++){const leaf=mesh(new THREE.ConeGeometry(.6*s,4*s,4),i%2?0x2fae4f:0x3fcf5f,0,0,0);leaf.scale.z=.25;const a=i/7*Math.PI*2;leaf.position.set(lx+Math.cos(a)*1.6*s,y-.2*s,Math.sin(a)*1.6*s);leaf.rotation.set(Math.sin(a)*1.25,0,-Math.cos(a)*1.25);leaf.rotation.order="YXZ";leaf.rotation.y=-a+Math.PI/2;leaf.rotation.x=1.2;g.add(leaf);}
 g.add(mesh(new THREE.SphereGeometry(.35*s,8,6),0x6b4423,lx+.3,y-.4*s,.2));g.add(mesh(new THREE.SphereGeometry(.35*s,8,6),0x6b4423,lx-.2,y-.5*s,-.3));
 g.position.set(x,groundY(x,z),z);g.rotation.y=Math.random()*6;scene.add(g);obst(x,z,.9*s);}
function tree(x,z,s=1){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.4*s,.5*s,2*s,7),0x8b5e34,0,1*s,0));
 const c=[0x2f9e44,0x40c057,0x37b24d][Math.floor(Math.random()*3)];
 g.add(mesh(new THREE.IcosahedronGeometry(1.9*s,0),c,0,3*s,0));g.add(mesh(new THREE.IcosahedronGeometry(1.3*s,0),c,.8*s,4*s,.3*s));
 g.position.set(x,groundY(x,z),z);scene.add(g);obst(x,z,1.3*s);}
function rock(x,z,s=1){const r=mesh(new THREE.DodecahedronGeometry(s,0),0x9aa5b1,x,groundY(x,z)+s*.4,z);r.rotation.set(Math.random(),Math.random(),Math.random());r.scale.y=.7;scene.add(r);obst(x,z,s*.9);}
[[20,44],[-24,46],[30,36],[-36,40],[40,20],[-46,24],[50,-4],[-52,8],[26,54],[-8,58],[-14,61]].forEach(p=>palm(p[0],p[1],.9+Math.random()*.3));
[[-30,14],[-38,-12],[34,-8],[28,12],[26,-40],[44,-38],[-8,-34],[22,-24],[-34,30],[36,28],[-33,-7],[-44,-5],[-52,-17],[-31,-21],[-45,-15],[-50,-24.5]].forEach(p=>tree(p[0],p[1],.9+Math.random()*.4));
[[-4,30],[22,30],[-28,52],[36,48],[-48,-6],[10,14],[-18,8]].forEach(p=>rock(p[0],p[1],.7+Math.random()*.8));
// Grasbüschel & Blumen
{const tg=new THREE.ConeGeometry(.25,.8,4),fg=new THREE.SphereGeometry(.22,6,5);for(let i=0;i<260;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*53;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(z)<5)continue;
 if(Math.random()<.75){const m=mesh(tg,Math.random()<.5?0x2f8f2f:0x5cc94a,x,.6,z,false);m.rotation.y=a;scene.add(m);}else{scene.add(mesh(fg,[0xff5fa2,0xffe14d,0xffffff,0x9b6bff][i%4],x,.45,z,false));}}}
// Wrack
const wreck=new THREE.Group();
wreck.add(mesh(new THREE.BoxGeometry(4,1.6,8),0xffffff,0,.8,0));
wreck.add(mesh(new THREE.BoxGeometry(4.2,.5,8.2),0x1d4ed8,0,.25,0));
const bow=mesh(new THREE.ConeGeometry(2.1,3,4),0xffffff,0,.8,5.3);bow.rotation.x=Math.PI/2;bow.rotation.y=Math.PI/4;bow.scale.set(1,1,.55);wreck.add(bow);
wreck.add(mesh(new THREE.CylinderGeometry(.15,.15,4,6),0x7a4a22,0,3,-.5));
const sail=mesh(new THREE.BoxGeometry(.05,2.2,2.2),0xfff1c1,0,3,-1.6);sail.rotation.x=.5;wreck.add(sail);
wreck.position.set(13,0,63);wreck.rotation.set(.12,.6,.18);scene.add(wreck);obst(13,63,4.5);
// Hütte
const HUT={x:-14,z:20};
const hut=new THREE.Group();
hut.add(mesh(new THREE.BoxGeometry(8,5,7),0xd9905a,0,2.8,0));
const roof=mesh(new THREE.ConeGeometry(6.6,3.6,4),0xd94f3d,0,7,0);roof.rotation.y=Math.PI/4;hut.add(roof);
hut.add(mesh(new THREE.BoxGeometry(2.8,3.6,.3),0x3b2414,0,2.1,3.45));
const door=mesh(new THREE.BoxGeometry(2.6,3.4,.3),0x8b5a2b,0,2,3.62);hut.add(door);
const knob=mesh(new THREE.SphereGeometry(.16,8,6),0xffd23f,.9,2,.2);door.add(knob);
const lamp=mesh(new THREE.SphereGeometry(.35,10,8),0xff2d2d,0,4.4,3.7);hut.add(lamp);
const btn=mesh(new THREE.BoxGeometry(.6,.6,.2),0xe63946,2.3,2.4,3.6);hut.add(btn);
hut.add(mesh(new THREE.BoxGeometry(1.4,1.2,.2),0x9fe0ff,-2.6,3,3.55));
hut.position.set(HUT.x,.3,HUT.z);scene.add(hut);obst(HUT.x,HUT.z,5.2);
// Kisten
function makeChest(x,z,rot,s,body=0x9c5b2e,top=0xb06a36){
  const g=new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(1.8,1,1.2),body,0,.5,0));
  const lid=new THREE.Group();lid.add(mesh(new THREE.BoxGeometry(1.8,.4,1.2),top,0,.2,.6));lid.add(mesh(new THREE.BoxGeometry(1.9,.12,1.25),0xffc53d,0,.05,.6));lid.position.set(0,1,-.6);g.add(lid);
  g.add(mesh(new THREE.BoxGeometry(.3,.4,.1),0xffc53d,0,.85,.62));
  g.position.set(x,groundY(x,z),z);g.rotation.y=rot;g.scale.setScalar(s);scene.add(g);obst(x,z,1.2*s);
  return {x,z,g,lid,t:-1};}
// Tildas Werkzeugkiste am Strand
const CHEST={x:23,z:57};
const chestObj=makeChest(CHEST.x,CHEST.z,-.4,1);chestObj.g.position.y=0;
const chest=chestObj.g,lid=chestObj.lid;
// Dorf
function house(x,z,wall,roofc,rot=0){const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(6,4,6),wall,0,2,0));const r=mesh(new THREE.ConeGeometry(5,3,4),roofc,0,5.5,0);r.rotation.y=Math.PI/4;g.add(r);g.add(mesh(new THREE.BoxGeometry(1.6,2.6,.2),0x5a3a1e,0,1.3,3.05));g.add(mesh(new THREE.BoxGeometry(1.2,1,.2),0x9fe0ff,1.8,2.6,3.05));g.position.set(x,.3,z);g.rotation.y=rot;scene.add(g);obst(x,z,4.4);}
house(-16,-18,0xffe5b4,0x3a86ff,.3);house(14,-17,0xb8f2e6,0xef476f,-.3);house(-22,-32,0xffd6e0,0x06d6a0,.6);house(20,-31,0xfff3b0,0x8338ec,-.5);
const snack=new THREE.Group();snack.add(mesh(new THREE.BoxGeometry(2.2,3.4,1.4),0xef476f,0,1.7,0));snack.add(mesh(new THREE.BoxGeometry(1.4,2,.1),0x9fe0ff,-.25,2.1,.72));snack.add(mesh(new THREE.BoxGeometry(.4,1.2,.1),0x222222,.75,2,.72));snack.position.set(0,.3,-14);scene.add(snack);obst(0,-14,1.6);
const SNACK={x:0,z:-14};
const snackLamp=mesh(new THREE.SphereGeometry(.22,10,8),0xff2d2d,.75,3.05,.75);snack.add(snackLamp);
snack.add(mesh(new THREE.BoxGeometry(1.4,.35,.12),0x222222,-.25,.6,.72));
// Kisten mit den Anleitungsfetzen im Dorf (Mission 2)
const CRATES=[[-9,-25,.5],[8,-26,-.3],[25,-18,.9]].map(([x,z,r])=>makeChest(x,z,r,.8,0x6d8b3a,0x86a84a));
// Leuchtturm (Mission 3)
const LIGHT={x:44,z:-22};
const lh=new THREE.Group();for(let i=0;i<5;i++)lh.add(mesh(new THREE.CylinderGeometry(2.4-i*.25,2.6-i*.25,2.4,16),i%2?0xffffff:0xe63946,0,1.2+i*2.4,0));
const lhLamp=mesh(new THREE.CylinderGeometry(1.4,1.4,1.6,12),0xfff3a0,0,13,0);lh.add(lhLamp);lh.add(mesh(new THREE.ConeGeometry(1.8,1.6,12),0x1d3557,0,14.6,0));
const lhBeam=new THREE.Mesh(new THREE.ConeGeometry(2.2,16,16,1,true),new THREE.MeshBasicMaterial({color:0xfff6a0,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}));
lhBeam.rotation.z=Math.PI/2;lhBeam.position.set(8,13,0);const lhBeamPivot=new THREE.Group();lhBeamPivot.add(lhBeam);lh.add(lhBeamPivot);
lh.add(mesh(new THREE.BoxGeometry(1.6,2.2,.3),0x5a3a1e,-2.4,1.4,0).rotateY(Math.PI/2));
lh.position.set(LIGHT.x,.3,LIGHT.z);scene.add(lh);obst(LIGHT.x,LIGHT.z,3);
const lhPanel=mesh(new THREE.BoxGeometry(.8,1.2,.5),0x1d3557,LIGHT.x-3.4,1.1,LIGHT.z+1.5);scene.add(lhPanel);
// Berg mit Bunker (Mission 6) und Gipfel mit Heißluftballon (Mission 7)
const MTN={x:0,z:-46},TOPY=18.3,TOP_R=5.2;
const mtn=new THREE.Group();mtn.add(mesh(new THREE.CylinderGeometry(6.4,15,18,9),0x7d8b99,0,9,0));
mtn.add(mesh(new THREE.CylinderGeometry(6.5,8.6,3.2,9),0xffffff,0,16.4,0));mtn.add(mesh(new THREE.CylinderGeometry(6.2,6.2,.25,18),0xeaf4ff,0,18.05,0,false));
mtn.position.set(MTN.x,.3,MTN.z);scene.add(mtn);obst(MTN.x,MTN.z,14.5);
const BUNKER={x:-14.6,z:-46};
const bunker=new THREE.Group();bunker.add(mesh(new THREE.BoxGeometry(2.6,4,5),0x4a5560,0,2,0));
const bunkerDoor=mesh(new THREE.BoxGeometry(.3,3,2.6),0x8a96a3,-1.35,1.6,0);bunker.add(bunkerDoor);
const bunkerPad=mesh(new THREE.BoxGeometry(.2,.8,.6),0x1d3557,-1.4,2,-2);bunker.add(bunkerPad);
const bunkerLamp=mesh(new THREE.SphereGeometry(.2,8,6),0xff2d2d,-1.5,2.6,-2);bunker.add(bunkerLamp);
bunker.position.set(BUNKER.x,.3,BUNKER.z);scene.add(bunker);
// Gipfel: Ballon, Aufzug
const balloon=new THREE.Group();
const envelope=new THREE.Group();envelope.add(mesh(new THREE.SphereGeometry(2.6,16,12),0xff595e,0,5.6,0));
for(let i=0;i<6;i++){const st=mesh(new THREE.SphereGeometry(2.62,16,12,i*Math.PI/3,Math.PI/9),0xffd23f,0,5.6,0);envelope.add(st);}
envelope.add(mesh(new THREE.CylinderGeometry(.9,1.6,1.4,12),0xff595e,0,2.7,0));balloon.add(envelope);
for(const [sx,sz] of [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])balloon.add(mesh(new THREE.CylinderGeometry(.04,.04,1.6,4),0x5a3a1e,sx,1.7,sz));
balloon.add(mesh(new THREE.BoxGeometry(1.5,1,1.5),0x8b5e34,0,.5,0));
const flame=mesh(new THREE.ConeGeometry(.3,.9,8),0xff9f1c,0,1.6,0,false);flame.material=new THREE.MeshBasicMaterial({color:0xff9f1c});balloon.add(flame);
const BALLOON={x:1.5,z:-48.8};balloon.position.set(BALLOON.x,TOPY,BALLOON.z);scene.add(balloon);
const LIFT_TOP={x:-3.4,z:-47.6};
const liftTop=new THREE.Group();liftTop.add(mesh(new THREE.BoxGeometry(1.8,2.6,1.8),0x4a5560,0,1.3,0));liftTop.add(mesh(new THREE.BoxGeometry(.1,2,1.2),0x8a96a3,.95,1.1,0));
liftTop.position.set(LIFT_TOP.x,TOPY,LIFT_TOP.z);liftTop.rotation.y=-.5;scene.add(liftTop);
// Hindernisse auf dem Gipfel (getrennt von denen am Boden)
const TOP_OBST=[{x:BALLOON.x,z:BALLOON.z,r:1.1},{x:LIFT_TOP.x,z:LIFT_TOP.z,r:1.2}];
// Wolken
const clouds=[];for(let i=0;i<14;i++){const g=new THREE.Group();for(let j=0;j<4;j++){const s=mesh(new THREE.SphereGeometry(3+Math.random()*2,10,8),0xffffff,j*3.5,Math.random()*1.5,Math.random()*2,false);g.add(s);}g.position.set(Math.random()*300-150,38+Math.random()*12,Math.random()*300-150);scene.add(g);clouds.push(g);}


/* ---------- Zonen: Zäune mit Toren ---------- */
// Ein Zaun von (x1,z1) nach (x2,z2). Lücke „gate“ (Mitte gx,gz) mit rot-weißer Schranke, die verschwindet, wenn die Zone frei ist.
const GATES={};
function fence(x1,z1,x2,z2,gateId,gx,gz){
  const len=Math.hypot(x2-x1,z2-z1),n=Math.ceil(len/1.7);const ang=Math.atan2(x2-x1,z2-z1);
  for(let i=0;i<=n;i++){const x=x1+(x2-x1)*i/n,z=z1+(z2-z1)*i/n;if(gateId&&Math.hypot(x-gx,z-gz)<2.3)continue;
    scene.add(mesh(new THREE.BoxGeometry(.3,1.5,.3),0x8b5e34,x,groundY(x,z)+.75,z));obst(x,z,.45);
    if(i<n){const x3=x1+(x2-x1)*(i+.5)/n,z3=z1+(z2-z1)*(i+.5)/n;if(gateId&&Math.hypot(x3-gx,z3-gz)<2.3)continue;
      for(const y of[.6,1.15]){const r=mesh(new THREE.BoxGeometry(.12,.16,len/n),0xa0703f,x3,groundY(x3,z3)+y,z3);r.rotation.y=ang;scene.add(r);}}}
  if(gateId){const g=new THREE.Group();for(let i=0;i<4;i++){const b=mesh(new THREE.BoxGeometry(.25,.45,1),i%2?0xffffff:0xe63946,0,1.3,-1.5+i);g.add(b);}
    g.add(mesh(new THREE.CylinderGeometry(.18,.18,1.8,8),0x555555,0,.9,-2.1));g.add(mesh(new THREE.CylinderGeometry(.18,.18,1.8,8),0x555555,0,.9,2.1));
    g.position.set(gx,groundY(gx,gz),gz);g.rotation.y=ang;scene.add(g);GATES[gateId]={x:gx,z:gz,g};}
}
fence(30,-4.4,30,-47,"leuchtturm",30,-14);          // Dorf | Leuchtturm
fence(-28,-4.4,-28,-23.4,"wald",-28,-14);           // Dorf | Wald
fence(-28,-28.6,-28,-51.5,"berg",-28,-46);          // Hafen | Berg
fence(-28,-40,-13.6,-40);                           // Dorf | Berg (ohne Tor)

/* ---------- Wald: Kanal mit Zugbrücke (Mission 4) ---------- */
const CANAL_Z=-26,BRIDGE4={x:-40,z:-26};
scene.add(mesh(new THREE.BoxGeometry(44,.14,5),0x2ec4f0,-50,.31,CANAL_Z,false));
for(const dz of[-2.7,2.7])scene.add(mesh(new THREE.BoxGeometry(44,.16,.5),0xbfeeff,-50,.32,CANAL_Z+dz,false));
const dbridge=new THREE.Group();   // Klappe: Drehpunkt an der Wald-Seite
const dDeck=new THREE.Group();dDeck.add(mesh(new THREE.BoxGeometry(4.2,.3,6),0xa86b3c,0,0,-3));
for(let i=0;i<5;i++)dDeck.add(mesh(new THREE.BoxGeometry(4.4,.1,.4),0x8a5428,0,.18,-.6-i*1.2));
dbridge.add(dDeck);dbridge.position.set(BRIDGE4.x,.55,CANAL_Z+3);scene.add(dbridge);
const dbTowers=[];for(const sx of[-2.8,2.8]){const t=mesh(new THREE.BoxGeometry(.8,3.4,.8),0x6b7b8c,BRIDGE4.x+sx,1.7,CANAL_Z+3.4);scene.add(t);obst(BRIDGE4.x+sx,CANAL_Z+3.4,.6);dbTowers.push(t);}
const dbLamp=mesh(new THREE.SphereGeometry(.3,8,6),0xff2d2d,BRIDGE4.x+2.8,3.6,CANAL_Z+3.4);scene.add(dbLamp);
const dbPanel=mesh(new THREE.BoxGeometry(.8,1.2,.5),0x1d3557,BRIDGE4.x+4.4,.9,CANAL_Z+4.4);scene.add(dbPanel);obst(BRIDGE4.x+4.4,CANAL_Z+4.4,.5);

/* ---------- Hafen: Kran und Schiff (Mission 5) ---------- */
const CRANE={x:-37,z:-36};
const crane=new THREE.Group();crane.add(mesh(new THREE.BoxGeometry(1.4,9,1.4),0xffb703,0,4.5,0));crane.add(mesh(new THREE.BoxGeometry(3,1,3),0x555555,0,.5,0));
const craneArm=new THREE.Group();craneArm.add(mesh(new THREE.BoxGeometry(1,.8,9),0xffb703,0,0,-3));craneArm.add(mesh(new THREE.BoxGeometry(1.6,1.6,1.6),0x3a86ff,0,.6,1.4));
const craneHook=new THREE.Group();craneHook.add(mesh(new THREE.CylinderGeometry(.04,.04,4,4),0x222222,0,-2,0));
const craneBox=mesh(new THREE.BoxGeometry(1.4,1.1,1.4),0x8338ec,0,-4.6,0);craneHook.add(craneBox);craneHook.position.set(0,0,-6.6);craneArm.add(craneHook);
craneArm.position.y=9.2;crane.add(craneArm);crane.position.set(CRANE.x,.3,CRANE.z);scene.add(crane);obst(CRANE.x,CRANE.z,1.8);
const cranePanel=mesh(new THREE.BoxGeometry(.8,1.2,.5),0x1d3557,CRANE.x+2.6,.9,CRANE.z+2.2);scene.add(cranePanel);obst(CRANE.x+2.6,CRANE.z+2.2,.5);
const pier=mesh(new THREE.BoxGeometry(5,.4,16),0xa86b3c,-45,.1,-45,false);pier.rotation.y=Math.PI/4;scene.add(pier);
const ship=new THREE.Group();ship.add(mesh(new THREE.BoxGeometry(4,1.8,10),0x1d4ed8,0,.6,0));ship.add(mesh(new THREE.BoxGeometry(3.6,.3,9.6),0xf3d98b,0,1.55,0));
ship.add(mesh(new THREE.BoxGeometry(2.4,2,2.4),0xffffff,0,2.6,3));ship.position.set(-52,-.2,-38);ship.rotation.y=Math.PI/4;scene.add(ship);
for(const [x,z,c] of [[-31,-29,0x06d6a0],[-32.2,-29.6,0xef476f],[-33,-31.5,0xffd23f]])scene.add(mesh(new THREE.BoxGeometry(1.1,1.1,1.1),c,x,.85,z));obst(-32,-30,1.6);

/* ---------- Kisten der Missionen 3–7 ---------- */
const MCHESTS={
  l1:makeChest(35,-16,.4,.8,0x3a86ff,0x5fa0ff), l2:makeChest(40,-36,-.6,.8,0x3a86ff,0x5fa0ff),       // Leuchtturm
  w1:makeChest(-36,-18,.3,.8,0x6d8b3a,0x86a84a), w2:makeChest(-50,-10,-.8,.8,0x6d8b3a,0x86a84a),     // Wald
  h1:makeChest(-31.5,-33,0,.8,0x5a6b7a,0x7a8b9a), h2:makeChest(-46,-31,.9,.8,0x5a6b7a,0x7a8b9a),     // Hafen
  b1:makeChest(-19,-43,.2,.8,0x7a5cff,0x9b85ff), b2:makeChest(-21,-51,-.4,.8,0x7a5cff,0x9b85ff),     // Berg
  g1:makeChest(2.8,-43.6,-.5,.7,0xff7a1a,0xff9f4a)                                                  // Gipfel
};
// Gipfel-Kiste steht oben auf dem Berg (nicht am Boden)
MCHESTS.g1.g.position.y=TOPY;OBST.pop();TOP_OBST.push({x:2.8,z:-43.6,r:1});MCHESTS.g1.top=1;
