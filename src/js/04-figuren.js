// Figuren
function makeChar(fig,col,npc){
  const c=npc?{a:0x1d4ed8,b:0xffd23f}:COLS[col];
  const skin=npc?0xc68642:[0xf1c27d,0xe0ac69,0x8d5524,0xffdbac][fig];
  const g=new THREE.Group();const parts={};
  parts.legL=new THREE.Group();parts.legL.add(mesh(new THREE.BoxGeometry(.42,1.1,.45),0x24324d,0,-.55,0));parts.legL.add(mesh(new THREE.BoxGeometry(.5,.3,.7),0x222222,0,-1.1,.1));parts.legL.position.set(-.28,1.15,0);
  parts.legR=parts.legL.clone();parts.legR.position.x=.28;g.add(parts.legL,parts.legR);
  g.add(mesh(new THREE.CapsuleGeometry(.62,.8,4,10),c.a,0,1.85,0));
  g.add(mesh(new THREE.BoxGeometry(1.1,.25,.75),c.b,0,1.4,0));
  parts.armL=new THREE.Group();parts.armL.add(mesh(new THREE.CapsuleGeometry(.18,.7,3,6),c.a,0,-.45,0));parts.armL.add(mesh(new THREE.SphereGeometry(.2,8,6),skin,0,-.95,0));parts.armL.position.set(-.82,2.3,0);
  parts.armR=parts.armL.clone();parts.armR.position.x=.82;g.add(parts.armL,parts.armR);
  const head=new THREE.Group();head.add(mesh(new THREE.SphereGeometry(.62,16,12),skin,0,0,0));
  for(const sx of[-.22,.22]){head.add(mesh(new THREE.SphereGeometry(.11,8,6),0xffffff,sx,.06,.54));head.add(mesh(new THREE.SphereGeometry(.06,8,6),0x111111,sx,.06,.63));}
  const smile=mesh(new THREE.TorusGeometry(.17,.035,6,12,Math.PI),0x7a2e1e,0,-.18,.56);smile.rotation.z=Math.PI;head.add(smile);
  head.position.y=3.05;g.add(head);
  if(npc){ // Tilda: Bauhelm + Zöpfe + Schraubenschlüssel
    const h=mesh(new THREE.SphereGeometry(.68,14,10,0,Math.PI*2,0,Math.PI/2),0xffd23f,0,.12,0);head.add(h);head.add(mesh(new THREE.CylinderGeometry(.82,.82,.08,16),0xffd23f,0,.14,.05));
    for(const sx of[-.6,.6])head.add(mesh(new THREE.SphereGeometry(.22,8,6),0x5a2d0c,sx,-.3,-.2));
    const w=mesh(new THREE.BoxGeometry(.14,.9,.14),0xb0b8c4,0,-1.2,.25);w.rotation.x=.6;parts.armR.add(w);
  }else if(fig===0){head.add(mesh(new THREE.CylinderGeometry(.62,.66,.35,16),0xffffff,0,.42,0));head.add(mesh(new THREE.CylinderGeometry(.5,.5,.06,16),0x1d3557,0,.28,.35));head.add(mesh(new THREE.BoxGeometry(.3,.15,.05),0xffd23f,0,.45,.62));}
  else if(fig===1){head.add(mesh(new THREE.CylinderGeometry(1.05,1.05,.06,18),0xd4a373,0,.38,0));head.add(mesh(new THREE.CylinderGeometry(.5,.6,.4,14),0xd4a373,0,.6,0));head.add(mesh(new THREE.SphereGeometry(.28,8,6),0x7b3f00,0,.1,-.68));}
  else if(fig===2){const band=mesh(new THREE.TorusGeometry(.62,.06,6,20),0x222222,0,.22,0);band.rotation.x=Math.PI/2;head.add(band);for(const sx of[-.22,.22]){const gl=mesh(new THREE.CylinderGeometry(.18,.18,.12,12),0x5fd3ff,sx,.12,.6);gl.rotation.x=Math.PI/2;head.add(gl);}head.add(mesh(new THREE.CylinderGeometry(.06,.06,.9,6),c.b,.5,.4,.3));}
  else {head.add(mesh(new THREE.SphereGeometry(.68,14,10,0,Math.PI*2,0,Math.PI/2),c.b,0,.1,0));const l=mesh(new THREE.CylinderGeometry(.14,.14,.15,10),0xfff3a0,0,.45,.6);l.rotation.x=Math.PI/2;head.add(l);}
  g.userData=parts;return g;
}
let player=null;
function buildPlayer(){if(player)scene.remove(player);player=makeChar(S?S.fig:0,S?S.col:0);scene.add(player);}
const tilda=makeChar(0,0,true);const TILDA={x:-5,z:27};tilda.position.set(TILDA.x,groundY(TILDA.x,TILDA.z),TILDA.z);tilda.rotation.y=.5;scene.add(tilda);obst(TILDA.x,TILDA.z,1);
const tildaObst=OBST[OBST.length-1];
// Tilda steht am Strand und geht ins Dorf, sobald der Weg dorthin frei ist
const TILDA_SPOTS={strand:{x:-5,z:27,ry:.5},dorf:{x:4.5,z:-10.5,ry:-.6}};
function placeTilda(){const sp=(S&&S.f.m1done&&un("m2"))?TILDA_SPOTS.dorf:TILDA_SPOTS.strand;if(TILDA.x===sp.x&&TILDA.z===sp.z)return;
  TILDA.x=tildaObst.x=sp.x;TILDA.z=tildaObst.z=sp.z;tilda.position.set(sp.x,groundY(sp.x,sp.z),sp.z);tilda.rotation.y=sp.ry;}
// Marker
const marker=new THREE.Group();
const mk1=mesh(new THREE.BoxGeometry(.5,1.6,.5),0xffd23f,0,1,0,false);const mk2=mesh(new THREE.BoxGeometry(.5,.5,.5),0xffd23f,0,-.3,0,false);
mk1.material=mk2.material=new THREE.MeshBasicMaterial({color:0xffd23f});marker.add(mk1,mk2);scene.add(marker);

