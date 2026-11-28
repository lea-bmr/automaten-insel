// Figuren (detaillierter Comic-Look): Beine, Schuhe, Körper mit Kragen und Gürtel, Arme mit Händen,
// Kopf mit Haaren, Ohren, Nase, Augenbrauen. Spielfigur mit Rucksack, Tilda mit Latzhose und Werkzeuggürtel.
const HAIR=[0x3b2414,0xe0b04a,0x111111,0xb5481d];
function makeChar(fig,col,npc){
  const c=npc?{a:0x1d4ed8,b:0xffd23f}:COLS[col];
  const skin=npc?0xc68642:[0xf1c27d,0xe0ac69,0x8d5524,0xffdbac][fig];
  const hair=npc?0x5a2d0c:HAIR[fig];
  const pants=npc?0x1d4ed8:0x24324d;
  const g=new THREE.Group();const parts={};
  // Beine mit Schuhen
  parts.legL=new THREE.Group();
  parts.legL.add(mesh(new THREE.CapsuleGeometry(.22,.75,4,8),pants,0,-.5,0));
  parts.legL.add(mesh(new THREE.BoxGeometry(.48,.26,.72),npc?0x5a3a1e:c.b,0,-1.06,.1));
  parts.legL.add(mesh(new THREE.BoxGeometry(.52,.1,.76),0xffffff,0,-1.2,.1));
  parts.legL.position.set(-.27,1.25,0);
  parts.legR=parts.legL.clone();parts.legR.position.x=.27;g.add(parts.legL,parts.legR);
  // Körper
  g.add(mesh(new THREE.CapsuleGeometry(.6,.75,4,12),c.a,0,1.95,0));
  const collar=mesh(new THREE.TorusGeometry(.36,.09,6,16),c.b,0,2.62,0);collar.rotation.x=Math.PI/2;g.add(collar);
  g.add(mesh(new THREE.CylinderGeometry(.62,.62,.18,16),0x3a2a1a,0,1.42,0));
  g.add(mesh(new THREE.BoxGeometry(.26,.2,.08),0xffd23f,0,1.42,.62));
  g.add(mesh(new THREE.CylinderGeometry(.18,.2,.25,10),skin,0,2.72,0));
  // Arme
  parts.armL=new THREE.Group();
  parts.armL.add(mesh(new THREE.CapsuleGeometry(.19,.42,3,8),c.a,0,-.25,0));
  parts.armL.add(mesh(new THREE.CapsuleGeometry(.15,.38,3,8),npc?c.a:skin,0,-.72,0));
  parts.armL.add(mesh(new THREE.SphereGeometry(.2,10,8),npc?0xffd23f:skin,0,-1.03,0));
  parts.armL.position.set(-.82,2.42,0);
  parts.armR=parts.armL.clone();parts.armR.position.x=.82;g.add(parts.armL,parts.armR);
  // Kopf
  const head=new THREE.Group();head.add(mesh(new THREE.SphereGeometry(.62,18,14),skin,0,0,0));
  for(const sx of[-.6,.6])head.add(mesh(new THREE.SphereGeometry(.14,8,6),skin,sx,-.02,0));
  for(const sx of[-.22,.22]){head.add(mesh(new THREE.SphereGeometry(.12,10,8),0xffffff,sx,.06,.52));head.add(mesh(new THREE.SphereGeometry(.07,8,6),0x2a1a0e,sx,.06,.62));
    head.add(mesh(new THREE.SphereGeometry(.025,6,4),0xffffff,sx+.025,.09,.68,false));
    const br=mesh(new THREE.BoxGeometry(.2,.05,.05),hair,sx,.24,.57);br.rotation.z=sx>0?-.15:.15;head.add(br);
    const ch=mesh(new THREE.SphereGeometry(.09,8,6),0xff8fa3,sx*1.55,-.14,.5,false);ch.scale.z=.4;head.add(ch);}
  head.add(mesh(new THREE.SphereGeometry(.08,8,6),skin,0,-.05,.62));
  const smile=mesh(new THREE.TorusGeometry(.15,.035,6,12,Math.PI),0x7a2e1e,0,-.2,.55);smile.rotation.z=Math.PI;head.add(smile);
  // Haare (Hinterkopf)
  head.add(mesh(new THREE.SphereGeometry(.665,16,12,Math.PI,Math.PI,Math.PI*.16,Math.PI*.56),hair,0,0,-.02));
  head.position.y=3.2;g.add(head);
  if(npc){ // Tilda: Bauhelm, Zöpfe, Latzhose, Werkzeuggürtel, Schraubenschlüssel
    const h=mesh(new THREE.SphereGeometry(.7,16,10,0,Math.PI*2,0,Math.PI/2),0xffd23f,0,.12,0);head.add(h);head.add(mesh(new THREE.CylinderGeometry(.84,.84,.08,18),0xffd23f,0,.14,.06));
    head.add(mesh(new THREE.BoxGeometry(.12,.28,.7),0xf4b400,0,.55,0));
    for(const sx of[-.62,.62]){head.add(mesh(new THREE.SphereGeometry(.2,8,6),hair,sx,-.3,-.25));head.add(mesh(new THREE.SphereGeometry(.15,8,6),hair,sx*1.05,-.6,-.28));head.add(mesh(new THREE.SphereGeometry(.07,6,4),0xe63946,sx,-.45,-.27));}
    g.add(mesh(new THREE.BoxGeometry(.8,.7,.15),0x3a6fd8,0,2.05,.55));
    for(const sx of[-.28,.28]){const st=mesh(new THREE.BoxGeometry(.14,.75,.1),0x3a6fd8,sx,2.4,.5);st.rotation.x=-.25;g.add(st);g.add(mesh(new THREE.SphereGeometry(.06,6,4),0xffd23f,sx,2.25,.62));}
    g.add(mesh(new THREE.TorusGeometry(.66,.08,6,20),0x8b5e34,0,1.45,0).rotateX(Math.PI/2));
    for(const [x,z] of [[-.5,.4],[.5,.4],[0,-.6]])g.add(mesh(new THREE.BoxGeometry(.28,.32,.18),0x6b4423,x,1.35,z));
    g.add(mesh(new THREE.BoxGeometry(.06,.4,.06),0xb0b8c4,.5,1.65,.45));
    const w=mesh(new THREE.BoxGeometry(.14,.9,.14),0xb0b8c4,0,-1.3,.25);w.rotation.x=.6;parts.armR.add(w);
    w.add(mesh(new THREE.TorusGeometry(.14,.05,6,10,Math.PI*1.4),0xb0b8c4,0,-.5,0));
  }else{
    // Rucksack
    const bag=new THREE.Group();bag.add(mesh(new THREE.BoxGeometry(.95,1.05,.5),c.b,0,0,0));
    bag.add(mesh(new THREE.BoxGeometry(.97,.35,.54),0x3a2a1a,0,.4,0));bag.add(mesh(new THREE.BoxGeometry(.6,.4,.18),c.b,0,-.22,-.32));
    bag.add(mesh(new THREE.BoxGeometry(.14,.14,.06),0xffd23f,0,.3,-.29));
    bag.position.set(0,2.05,-.68);g.add(bag);parts.bag=bag;
    for(const sx of[-.32,.32]){const st=mesh(new THREE.BoxGeometry(.12,.9,.08),0x3a2a1a,sx,2.1,.58);st.rotation.x=-.18;g.add(st);}
    if(fig===0){head.add(mesh(new THREE.CylinderGeometry(.64,.68,.38,18),0xffffff,0,.44,0));head.add(mesh(new THREE.CylinderGeometry(.55,.55,.06,18),0x1d3557,0,.3,.38));head.add(mesh(new THREE.BoxGeometry(.3,.16,.05),0xffd23f,0,.48,.64));
      const beard=mesh(new THREE.SphereGeometry(.3,10,8),hair,0,-.42,.38);beard.scale.set(1.3,.6,.6);head.add(beard);}
    else if(fig===1){head.add(mesh(new THREE.CylinderGeometry(1.08,1.08,.07,20),0xd4a373,0,.4,0));head.add(mesh(new THREE.CylinderGeometry(.52,.62,.42,16),0xd4a373,0,.62,0));head.add(mesh(new THREE.CylinderGeometry(.63,.63,.1,16),0x7b3f00,0,.5,0));
      const tail=mesh(new THREE.CapsuleGeometry(.14,.5,3,8),hair,0,-.35,-.62);tail.rotation.x=.4;head.add(tail);}
    else if(fig===2){const band=mesh(new THREE.TorusGeometry(.63,.06,6,22),0x222222,0,.22,0);band.rotation.x=Math.PI/2;head.add(band);
      for(const sx of[-.22,.22]){const gl=mesh(new THREE.CylinderGeometry(.19,.19,.12,14),0x5fd3ff,sx,.12,.6);gl.rotation.x=Math.PI/2;head.add(gl);}
      head.add(mesh(new THREE.CylinderGeometry(.06,.06,.9,6),c.b,.5,.4,.3));head.add(mesh(new THREE.SphereGeometry(.45,12,8,0,Math.PI*2,0,Math.PI/2.4),hair,0,.38,-.05));}
    else {head.add(mesh(new THREE.SphereGeometry(.7,16,10,0,Math.PI*2,0,Math.PI/2),c.b,0,.1,0));const l=mesh(new THREE.CylinderGeometry(.15,.15,.16,12),0xfff3a0,0,.46,.6);l.rotation.x=Math.PI/2;head.add(l);
      for(const sx of[-.5,.5])head.add(mesh(new THREE.SphereGeometry(.18,8,6),hair,sx,-.25,-.35));}
  }
  g.userData=parts;return g;
}
let player=null;
function buildPlayer(){if(player)scene.remove(player);player=makeChar(S?S.fig:0,S?S.col:0);scene.add(player);}
const tilda=makeChar(0,0,true);const TILDA={x:-5,z:27,top:0};tilda.position.set(TILDA.x,groundY(TILDA.x,TILDA.z),TILDA.z);tilda.rotation.y=.5;scene.add(tilda);obst(TILDA.x,TILDA.z,1);
const tildaObst=OBST[OBST.length-1];
// Tilda geht immer zur aktuellen Mission (tildaSpot() in 06-story.js)
function placeTilda(){const sp=tildaSpot();if(TILDA.x===sp.x&&TILDA.z===sp.z)return;
  TILDA.x=sp.x;TILDA.z=sp.z;TILDA.top=sp.top?1:0;
  tildaObst.x=sp.top?999:sp.x;tildaObst.z=sp.top?999:sp.z;
  tilda.position.set(sp.x,sp.top?TOPY:groundY(sp.x,sp.z),sp.z);tilda.rotation.y=sp.ry||0;}
// Marker
const marker=new THREE.Group();
const mk1=mesh(new THREE.BoxGeometry(.5,1.6,.5),0xffd23f,0,1,0,false);const mk2=mesh(new THREE.BoxGeometry(.5,.5,.5),0xffd23f,0,-.3,0,false);
mk1.material=mk2.material=new THREE.MeshBasicMaterial({color:0xffd23f});marker.add(mk1,mk2);scene.add(marker);

