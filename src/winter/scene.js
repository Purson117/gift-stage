let seal10,night10,second10,minute10,hour10,arrival10=null,hold10=false,fete11;
function decorate10(scene,floor){
 for(const n of ['Arcade','Balustrade','Sky'])scene.getObjectByName(n).visible=false;
 floor.traverse(o=>{
   if(!o.isMesh)return;
   if(['Delft stone','Honey brass'].includes(o.material.name))o.visible=false;
   if(o.material.name==='Crema luna'){
     o.material=new T.MeshStandardMaterial({color:0x172241,roughness:.34,metalness:.58,envMapIntensity:1.15})
   }
 });
 floor.scale.y=.61;
 const lid=scene.getObjectByName('Lid');
 for(const o of lid.children)if(o.name.startsWith('Time'))o.traverse(q=>{if(q.isMesh)q.visible=false});
 const dial=document.createElement('canvas');dial.width=dial.height=768;
 const g=dial.getContext('2d');g.translate(384,384);
 const enamel=g.createRadialGradient(-107,-132,17,0,0,393);
 enamel.addColorStop(0,'#253e64');enamel.addColorStop(.8,'#101e3a');enamel.addColorStop(1,'#070f20');
 g.fillStyle=enamel;g.fillRect(-384,-384,768,768);
 for(const R of [374,356,208,49,31]){
   g.strokeStyle='#e9b669';g.lineWidth=R===374?5:1.9;g.beginPath();g.arc(0,0,R,0,TAU);g.stroke()
 }
 for(let i=0;i<120;i++){
   g.rotate(TAU/120);g.fillStyle=i%10?'#d9ad74aa':'#fff0c4';
   g.fillRect(-1.8,-351,3.6,i%10?14:38);
   if(!(i%10)){
    g.beginPath();g.moveTo(0,-305);g.lineTo(9,-285);g.lineTo(0,-233);g.lineTo(-9,-285);g.closePath();g.fill();
   }
   if(!(i%2)){g.fillStyle='#ffc56d52';g.fillRect(-1,-207,2,147)}
 }
 g.fillStyle='#ffd58c';g.font='50px Georgia,serif';g.textAlign='center';g.fillText('2027',0,153);
 const tex=new T.CanvasTexture(dial);tex.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.CircleGeometry(.0348,128),new T.MeshBasicMaterial({map:tex}));
 face.position.set(0,.117,.00468);lid.add(face);
 second10=lid.getObjectByName('Second');minute10=lid.getObjectByName('Minute');hour10=lid.getObjectByName('Hour');
 for(const p of plates)p.scene.traverse(x=>{
   if(x.isMesh && x.material.name==='Windows'){
     x.material.emissive.set(0xffce7d);x.material.envMapIntensity=.52
   }
   if(/(Horizon|Midtown|Quays)Geo$/.test(x.name)){
    x.position.y*=1.115;x.scale.y*=1.115
   }
 });
 seal10=sealStudio();night10=riverNight();fete11=harbour11(scene);
}
// Preserve a fixed camera through the entire paper animation. Scale the
// detached sheet only on compact displays so both stubs are visible.
function fitSheet10(f){
 const obj=plates[city].scene.getObjectByName('Ticket');if(!obj)return;
 const u=smooth(f,460,495),amount=T.MathUtils.lerp(1,Math.min(1,1.006*w/z),u);
 obj.scale.setScalar(amount)
}

// The film cannot write to the camera. A viewport resize and user inspection
// are the only operations which change the projection.
function frame11(){
 const off=w/h>=1.2?.021:.025;
 rig.cam.setViewOffset(z,z,(z-w)*.5,(z-h)*.5+off*z,w,h);
 viewDirty=true
}
function setLight11(){
 if(mode==='ready'||mode==='unlock'){
   arrival10=null;fete11.hide();
   if(mode==='unlock'&&age>.74)night10.light(reduce.matches?0:clock,[],1);
   return
 }
 const live=mode!=='opening';
 if(!live){arrival10=null;fireOrigin14=null}
 if(live&&arrival10===null)arrival10=clock-(endTime-zero);
 const seconds=live?clock-arrival10:film-zero;

 const quiet=mode==='reading'||mode==='flying'||mode==='closing';
 if(!reduce.matches){
   second10.rotation.z=-TAU*seconds/60;minute10.rotation.z=-TAU*seconds/3600;hour10.rotation.z=-TAU*seconds/43200;
   if(seconds>=0)finish.sun.value=.37*Math.exp(-2.5*seconds)+.046*(1+Math.cos(2.32*seconds))
 }
 if(!reduce.matches||dirty){
   const turning=mode==='leafing',shell=live&&fireOrigin14!==null?clock-fireOrigin14:seconds;
   if(plain12||turning&&age>.49)fete11.hide();
   else fete11.paint(reduce.matches?.69:shell,quiet,reduce.matches||hold10,turning?1-smooth(age,0,.49):1);
   night10.light(reduce.matches?0:clock,fete11.glow,quiet?.38:1);
   if(seconds>=0&&!reduce.matches)dirty=true
 }
}
