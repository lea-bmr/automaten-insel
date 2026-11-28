/* =========================================================
   LOOP
   ========================================================= */
let doorOpen=false,doorX=0,glitchT=0,balloonFlyT=-1,dbAngle=1.2,dbT=0;const clock=new THREE.Clock();
const camPos=new THREE.Vector3(),camLook=new THREE.Vector3();let walkT=0;
function loop(){
  requestAnimationFrame(loop);
  const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
  // Wasser
  const pa=waterGeo.attributes.position.array;for(let i=0;i<pa.length;i+=3){pa[i+1]=Math.sin(wBase[i]*.08+t*1.3)*.25+Math.cos(wBase[i+2]*.07+t)*.2;}waterGeo.attributes.position.needsUpdate=true;
  foam.scale.setScalar(1+Math.sin(t*1.2)*.012);
  clouds.forEach((c,i)=>{c.position.x+=dt*(1+i%3);if(c.position.x>170)c.position.x=-170;});
  // Ballon: nach Mission 7 steigt er in den Himmel und kommt danach zurück
  if(balloonFlyT>=0){balloonFlyT+=dt;balloon.position.y=TOPY+balloonFlyT*balloonFlyT*.6;if(balloonFlyT>14){balloonFlyT=-1;}}
  else balloon.position.y=TOPY+(S&&S.f.m7done?Math.abs(Math.sin(t*1.5))*.25:0);
  flame.visible=!!(S&&S.f.m7done)||balloonFlyT>=0||Math.sin(t*7)>.6;flame.scale.y=1+Math.sin(t*20)*.2;
  // Tür
  if(S&&S.f.m1done){lamp.material=M(0x4cd964);}
  else{glitchT-=dt;if(glitchT<0){doorOpen=!doorOpen;glitchT=.15+Math.random()*1.1;}lamp.material=M(Math.sin(t*12)>0?0xff2d2d:0x7a1010);}
  doorX+=((doorOpen?2.7:0)-doorX)*Math.min(1,dt*10);door.position.x=doorX;
  // Kiste
  for(const id in CHESTS){const c=CHESTS[id].obj;if(c.t>=0){c.t+=dt;c.lid.rotation.x=-Math.min(1.9,c.t*4);}}
  barrier.visible=!barrierOpen();
  if(S){for(const id in GATES)GATES[id].g.visible=!zoneOpen(id);updatePickups(t);updateTruhen(t);}
  const dn=n=>!!(S&&S.f["m"+n+"done"]);
  // Leuchtturm: kaputt = flackert, repariert = blinkt mit drehendem Lichtstrahl
  if(dn(3)){const on=Math.sin(t*4)>-.3;lhLamp.material=M(on?0xfff36b:0x9a9060);lhBeam.visible=true;lhBeamPivot.rotation.y=t*.8;}
  else{const on=Math.random()<.5;lhLamp.material=M(on?0xfff36b:0x555555);lhBeam.visible=Math.random()<.15;lhBeamPivot.rotation.y=Math.random()*6;}
  // Zugbrücke: kaputt = zufällig hoch/runter, repariert = unten, wenn der Weg zum Hafen frei ist
  let dbTarget;if(!dn(4)){dbT-=dt;if(dbT<0){dbT=.8+Math.random()*1.6;dbAngle=Math.random()<.5?1.2:0;}dbTarget=dbAngle;}else dbTarget=zoneOpen("hafen")?0:1.2;
  dbridge.rotation.x+=(dbTarget-dbridge.rotation.x)*Math.min(1,dt*3);dbLamp.material=M(dbridge.rotation.x<.1?0x4cd964:0xff2d2d);
  // Hafenkran
  if(dn(5)){craneArm.rotation.y=Math.sin(t*.5)*1.1;craneHook.position.y=Math.sin(t*1)*1.2;}else{craneArm.rotation.y+=(Math.random()-.5)*.2;craneHook.position.y=Math.max(-2.5,Math.min(1.5,craneHook.position.y+(Math.random()-.5)*.5));}
  // Bunkertür
  bunkerDoor.position.z+=((dn(6)?2.5:0)-bunkerDoor.position.z)*Math.min(1,dt*3);bunkerLamp.material=M(dn(6)?0x4cd964:(Math.sin(t*6)>0?0xff2d2d:0x7a1010));
  // Snackautomat: blinkt rot, solange er kaputt ist
  snackLamp.material=M(S&&S.f.m2done?0x4cd964:(Math.sin(t*9)>0?0xff2d2d:0x7a1010));
  // Tilda
  placeTilda();
  tilda.position.y=(TILDA.top?TOPY:groundY(TILDA.x,TILDA.z))+Math.abs(Math.sin(t*2))*.06;
  if(S&&player){const dx=player.position.x-TILDA.x,dz=player.position.z-TILDA.z;if(Math.hypot(dx,dz)<10)tilda.rotation.y+=(Math.atan2(dx,dz)-tilda.rotation.y)*.08;tilda.userData.armR.rotation.x=Math.sin(t*3)*.3-.3;}
  if(mode==="menu"){
    player.rotation.y+=dt*.6;camera.position.set(4,2.0,75.5);camera.lookAt(4,.25,60);
  }else if(player){
    let vx=0,vz=0;
    if(mode==="play"){if(keys["arrowup"]||keys["w"])vz-=1;if(keys["arrowdown"]||keys["s"])vz+=1;if(keys["arrowleft"]||keys["a"])vx-=1;if(keys["arrowright"]||keys["d"])vx+=1;}
    const moving=vx||vz;const P=player.position;
    if(moving){const l=Math.hypot(vx,vz);vx/=l;vz/=l;const sp=10*dt;const nx=P.x+vx*sp,nz=P.z+vz*sp;
      if(!collide(nx,nz)){P.x=nx;P.z=nz;}else if(!collide(nx,P.z))P.x=nx;else if(!collide(P.x,nz))P.z=nz;
      const target=Math.atan2(vx,vz);let d=target-player.rotation.y;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;player.rotation.y+=d*Math.min(1,dt*12);walkT+=dt*11;}
    else walkT*=.85;
    const sw=Math.sin(walkT)*(moving?.7:0);const u=player.userData;u.legL.rotation.x=sw;u.legR.rotation.x=-sw;u.armL.rotation.x=-sw;u.armR.rotation.x=sw;
    P.y=(S.top?TOPY:groundY(P.x,P.z))+(moving?Math.abs(Math.sin(walkT))*.12:0);
    S.x=P.x;S.z=P.z;S.ry=player.rotation.y;
    camPos.set(P.x,P.y+8.5,P.z+12.5);camera.position.lerp(camPos,Math.min(1,dt*5));camLook.set(P.x,P.y+2.4,P.z-2.5);camera.lookAt(camLook);
    sun.position.set(P.x+30,50,P.z+20);sun.target.position.set(P.x,0,P.z);
    // Interaktion
    near=null;let best=99;for(const i of INTER){if(i.ok&&!i.ok())continue;if(!sameLevel(i))continue;const d=Math.hypot(P.x-i.x,P.z-i.z);if(d<i.r&&d<best){best=d;near=i;}}
    const pr=$("prompt");if(near&&mode==="play"){pr.innerHTML=`<kbd>E</kbd>${lbl(near)}`;pr.classList.remove("hidden");}else pr.classList.add("hidden");
    // Marker
    const tg=currentTarget();marker.visible=true;marker.position.set(tg.x,tg.h+.6+Math.sin(t*3)*.3,tg.z);marker.rotation.y=t*2;
  }
  if(mode==="menu")marker.visible=false;
  if(S&&mode!=="menu"&&Math.floor(t)%10===0&&Math.floor(t)!==loop.last){loop.last=Math.floor(t);autosave();}
  // Ist ein Fenster (Mission, Handbuch …) offen, steht die Welt dahinter still: nur selten neu zeichnen, das spart Rechenleistung
  if(mode==="ui"&&!ov.classList.contains("hidden")){loop.ui=(loop.ui||0)+dt;if(loop.ui<1)return;loop.ui=0;}
  renderer.render(scene,camera);
}
loop();
