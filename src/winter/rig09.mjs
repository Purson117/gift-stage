// Three.js r160. All numbers are metres. This helper neither owns the renderer nor advances time.
export function mount09(T,model,plate,doors,star) {
 const main=new T.Scene(),front=new T.Scene();
 const get=(root,key)=>{const v=root.getObjectByName(key);if(!v)throw Error(key);return v};
 function bind(asset,stage) {
   const root=asset.scene;
   stage.add(root);
   const mixer=new T.AnimationMixer(root),clip=asset.animations[0],act=mixer.clipAction(clip);
   act.setLoop(T.LoopOnce,1);act.clampWhenFinished=true;act.play();act.paused=true;
   return f=>{act.time=Math.min(clip.duration,Math.max(0,Math.fround((f-1)/30)));mixer.update(0);root.updateMatrixWorld(true)};
 }
 const body=bind(model,main),gate=bind(doors,front);
 let district=bind(plate,main);const bound=new WeakMap([[plate,district]]);
 const base=get(main,'OriginalWinder'),cam=get(main,'Invitation');
 const cover=new T.OrthographicCamera(-.057576,.057576,.057576,-.057576,.001,1);cover.position.z=.269;
 let wind,rotor;
 if(star){
   base.visible=false;
   const a=star.scene.clone(true),b=star.scene.clone(true);
   get(main,'MachineClaspMount').add(a);get(front,'DoorClaspMount').add(b);
   wind=get(a,'Rotor');rotor=get(b,'Rotor');
 }
 const setGate=f=>{
   gate(f);
   if(rotor)rotor.quaternion.copy(get(front,'DoorRotorSignal').quaternion);
   get(front,'DoorClaspMount').visible=f<31;
   front.updateMatrixWorld(true);
 };
 const curves={"Aviation":[[1,0.009],[10,0.009],[17,0.009],[24,0.009],[34,0.0091],[48,0.0092],[64,0.0096],[78,0.01],[104,0.0115],[128,1.5316],[165,2.0906],[210,2.1645],[265,2.3759],[314,2.5917],[350,2.7151],[372,2.7596],[385,2.771],[390,2.772],[396,2.6812],[404,2.3973],[416,2.1],[428,2.1],[446,2.1],[460,2.1],[470,2.1],[495,2.1]],"Crown":[[1,0.009],[10,0.009],[17,0.009],[24,0.009],[34,0.0091],[48,0.0093],[64,0.0098],[78,0.0104],[104,0.118],[128,2.3663],[165,2.5991],[210,2.7092],[265,2.9716],[314,3.225],[350,3.3671],[372,3.4179],[385,3.4309],[390,3.432],[396,3.3195],[404,2.9681],[416,2.6],[428,2.6],[446,2.6],[460,2.6],[470,2.6],[495,2.6]],"Firing line":[[1,0.0],[10,0.0],[17,0.7872],[24,2.5504],[34,1.9195],[48,0.1],[64,0.0932],[78,0.0877],[104,0.0788],[128,0.072],[165,0.0637],[210,0.0568],[265,0.0521],[314,0.0504],[350,0.05],[372,0.05],[385,0.1681],[390,0.7859],[396,1.9229],[404,3.4207],[416,2.4933],[428,0.3641],[446,0.2106],[460,0.1815],[470,0.18],[495,0.18]],"Footlights":[[1,0.009],[10,0.009],[17,0.009],[24,0.009],[34,0.009],[48,0.009],[64,0.0091],[78,0.0091],[104,0.0093],[128,0.0096],[165,0.0102],[210,0.0116],[265,2.6977],[314,2.9733],[350,3.387],[372,3.5826],[385,3.6381],[390,3.6432],[396,3.5238],[404,3.1507],[416,2.76],[428,2.76],[446,2.76],[460,2.76],[470,2.76],[495,2.76]],"Haze":[[1,0.009],[10,0.009],[17,0.009],[24,0.009],[34,0.0091],[48,0.0092],[64,0.0094],[78,0.0098],[104,0.0109],[128,0.1579],[165,0.6006],[210,0.6228],[265,0.6833],[314,0.749],[350,0.7874],[372,0.8013],[385,0.8049],[390,0.8052],[396,0.7788],[404,0.6964],[416,0.61],[428,0.61],[446,0.61],[460,0.61],[470,0.61],[495,0.61]],"Ice glass":[[1,0.009],[10,0.009],[17,0.009],[24,0.009],[34,0.0091],[48,0.0092],[64,0.0095],[78,0.0099],[104,0.0112],[128,0.6688],[165,1.407],[210,1.4558],[265,1.5979],[314,1.7476],[350,1.8343],[372,1.8657],[385,1.8737],[390,1.8744],[396,1.813],[404,1.621],[416,1.42],[428,1.42],[446,1.42],[460,1.42],[470,1.42],[495,1.42]],"Lamps":[[1,0.009],[10,0.009],[17,0.009],[24,0.009],[34,0.009],[48,0.009],[64,0.009],[78,0.0091],[104,0.0092],[128,0.0093],[165,0.0096],[210,0.0103],[265,0.0116],[314,3.792],[350,4.1998],[372,4.9547],[385,5.25],[390,5.28],[396,5.107],[404,4.5663],[416,4.0],[428,4.0],[446,4.0],[460,4.0],[470,4.0],[495,4.0]],"Shaded rooms":[[1,0.009],[10,0.009],[17,0.009],[24,0.009],[34,0.009],[48,0.0091],[64,0.0091],[78,0.0092],[104,0.0096],[128,0.0101],[165,0.0114],[210,0.6109],[265,0.6702],[314,0.7578],[350,0.824],[372,0.8503],[385,0.8574],[390,0.858],[396,0.8299],[404,0.742],[416,0.65],[428,0.65],[446,0.65],[460,0.65],[470,0.65],[495,0.65]],"Windows":[[1,0.009],[10,0.009],[17,0.009],[24,0.009],[34,0.009],[48,0.0091],[64,0.0092],[78,0.0094],[104,0.0101],[128,0.011],[165,1.1713],[210,1.5185],[265,1.6445],[314,1.8309],[350,1.9493],[372,1.9938],[385,2.0054],[390,2.0064],[396,1.9406],[404,1.7352],[416,1.52],[428,1.52],[446,1.52],[460,1.52],[470,1.52],[495,1.52]]};
 function sources(){
   const mats=new Set();
   main.traverse(x=>{if(x.isMesh&&curves[x.material.name])mats.add(x.material)});
   return [...mats].map(m=>[m,curves[m.name]]);
 }
 let emit=sources();
 const digits=main.getObjectByName("Lid").children.filter(x=>x.name.startsWith("Time"));
 const setStory=f=>{
   body(f);district(f);
   if(wind)wind.quaternion.copy(get(main,'Wind').quaternion);
   for(const ob of digits)ob.visible=ob.scale.x>.5;
   for(const [m,keys] of emit){
     const i=keys.findIndex(k=>k[0]>=f);
     const a=keys[i<0?keys.length-1:Math.max(0,i-1)],b=i<0?a:keys[i];
     const energy=a[1]+(b[1]-a[1])*(f-a[0])/Math.max(1,b[0]-a[0]);
     if(m.name==='Firing line'&&!m.emissive.getHex())m.emissive.set(0xffbc52);
     m.emissiveIntensity=.72*energy/Math.min(1,Math.max(.1,keys[15][1]));
   }
   main.updateMatrixWorld(true);
 };
 const setCity=asset=>{
   if(plate===asset)return;main.remove(plate.scene);plate=asset;
   if(bound.has(asset)){main.add(asset.scene);district=bound.get(asset)}else{district=bind(asset,main);bound.set(asset,district)}emit=sources();
 };
 const frame=(width,height)=>{
  const h=Math.min(width,height);
  cam.aspect=1;
  cam.setViewOffset(h,h,(h-width)/2,(h-height)/2+.028*h,width,height);
  const k=.057576/h;
  Object.assign(cover,{left:-width*k,right:width*k,top:height*k,bottom:-height*k});
  cover.updateProjectionMatrix();
 };
 frame(1,1);setGate(1);setStory(1);
 return {main,front,cam,cover,frame,setCity,setGate,setStory};
}
// Compact neutral studio. Match the glints using a PMREM of area panels, without a remote HDR.
export function lights09(T,r,rig,shadow=1024){
 const env=new T.Scene(),panel=new T.PlaneGeometry(1,1);env.background=new T.Color(.078,.11,.19);
 function add(p,w,h,k,c){
  const x=new T.Mesh(panel,new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));
  x.position.set(...p);x.scale.set(w,h,1);x.lookAt(0,0,0);env.add(x)
 }
 add([-1,1,2],2,1.65,2.35,0xffefd6);add([1.65,.3,1],.38,2.4,3.5,0xe1f0ff);add([0,2,-1],2,.7,2.4,0xffddac);add([-2,-.4,.25],.48,2,1.6,0xffdab8);
 const pm=new T.PMREMGenerator(r),target=pm.fromScene(env,.025,.1,8);pm.dispose();panel.dispose();env.children.forEach(x=>x.material.dispose());
 for(const scene of [rig.main,rig.front]){
  scene.environment=target.texture;scene.background=scene===rig.front?null:new T.Color(0x162846);
  const key=new T.DirectionalLight(0xfff0dc,1.57),fill=new T.DirectionalLight(0xabcfff,.78);
  if(shadow && scene===rig.main){
   r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
   key.castShadow=true;key.target.position.y=.135;scene.add(key.target);
   Object.assign(key.shadow.camera,{left:-.31,right:.31,bottom:-.31,top:.31,near:3.5,far:5.6});key.shadow.camera.updateProjectionMatrix();
   key.shadow.mapSize.set(shadow,shadow);key.shadow.normalBias=.00046;key.shadow.bias=-.00008;
   ['Housing','Lid','OriginalWinder','MachineClaspMount','Feed','Terraces','Horizon','Midtown','Quays'].forEach(n=>scene.getObjectByName(n).traverse(o=>{
     if(o.isMesh){o.receiveShadow=true;o.castShadow=n!=='Terraces'}
   }));
  }
  key.position.set(-2,3.4,2.4);fill.position.set(2.6,1.6,1.2);scene.add(key,fill,new T.HemisphereLight(0xfff4e6,0xb7b0ba,.33))
 }
 return target;
}

// Paint the independent orthographic layer over the main camera, leaving the host renderer intact.
export function draw09(renderer,rig,showDoors=false){
 const old=renderer.autoClear;
 try {
  renderer.autoClear=true;
  renderer.render(rig.main,rig.cam);
  if(showDoors){
   renderer.autoClear=false;renderer.clearDepth();renderer.render(rig.front,rig.cover);
  }
 } finally {renderer.autoClear=old}
}
