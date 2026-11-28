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
function groundY(x,z){if(Math.abs(z)<4.6&&Math.abs(x)<2.6)return .68;const r=Math.hypot(x,z);if(r<55)return .3;if(r>58)return 0;return .3*(58-r)/3;}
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
[[-30,14],[-38,-12],[34,-8],[28,12],[-26,-44],[30,-42],[-44,-26],[44,-38],[-8,-34],[22,-24],[-34,30],[36,28]].forEach(p=>tree(p[0],p[1],.9+Math.random()*.4));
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
// Leuchtturm
const lh=new THREE.Group();for(let i=0;i<5;i++)lh.add(mesh(new THREE.CylinderGeometry(2.4-i*.25,2.6-i*.25,2.4,16),i%2?0xffffff:0xe63946,0,1.2+i*2.4,0));
lh.add(mesh(new THREE.CylinderGeometry(1.4,1.4,1.6,12),0xfff3a0,0,13,0));lh.add(mesh(new THREE.ConeGeometry(1.8,1.6,12),0x1d3557,0,14.6,0));
lh.position.set(44,.3,-22);scene.add(lh);obst(44,-22,3);
// Berg
const mtn=new THREE.Group();mtn.add(mesh(new THREE.ConeGeometry(15,20,7),0x7d8b99,0,10,0));const snow=mesh(new THREE.ConeGeometry(5.3,7,7),0xffffff,0,16.6,0);mtn.add(snow);
mtn.add(mesh(new THREE.BoxGeometry(3,3,1),0x4a5560,0,1.5,12.5));mtn.position.set(0,.3,-46);scene.add(mtn);obst(0,-46,14.5);
// Ballon auf dem Gipfel
const balloon=new THREE.Group();balloon.add(mesh(new THREE.SphereGeometry(2.4,14,12),0xff595e,0,4.5,0));balloon.add(mesh(new THREE.BoxGeometry(1.4,1,1.4),0x8b5e34,0,1,0));balloon.position.set(0,20,-46);scene.add(balloon);
// Wolken
const clouds=[];for(let i=0;i<14;i++){const g=new THREE.Group();for(let j=0;j<4;j++){const s=mesh(new THREE.SphereGeometry(3+Math.random()*2,10,8),0xffffff,j*3.5,Math.random()*1.5,Math.random()*2,false);g.add(s);}g.position.set(Math.random()*300-150,38+Math.random()*12,Math.random()*300-150);scene.add(g);clouds.push(g);}

