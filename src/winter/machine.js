const main=$('main'),star=$('#star'),canvas=$('#world'),status=$('#status'),action=$('#action'),hit=$('#hit'),intro=$('#intro'),beam=$('#beam'),cities=[...document.querySelectorAll('[data-place]')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=T.MathUtils.clamp;
const smooth=(x,a=0,b=1)=>T.MathUtils.smoothstep(x,a,b);
const zero=burstAt13, endTime=zero+1.56, duration=.96,gateTime=1.8,TAU=2*Math.PI;
// Keep the mechanical actions continuous. After the quays lock in place,
// ease through the old idle interval. The printer then runs at its own speed.
function storyFrame13(t){
 const locked=2.12,first=107,stretch=zero-locked,printer=56/(endTime-zero);
 if(t<=locked)return 1+50*t;
 if(t>=zero)return Math.min(446,390+printer*(t-zero));
 const u=(t-locked)/stretch;
 return first+(390-first)*u*u*(3-2*u)+stretch*u*(1-u)*(50*(1-u)-printer*u);
}
let mode='loading',city=1,age=0,clock=0,dt=0,prev=0,next=0,phase=0,windStart=0,film=0,dirty=true,viewDirty=true;
let plain12=false;
let ticket13,setInterior,rig,r,plates,doorPin,rotor,home,finish,light,gateOrigin,coverScale,drop,fit=1,shadow=false;
let w=0,h=0,z=0,tilt=0,yaw=0,targetTilt=0,targetYaw=0,zoom=1,targetZoom=1,drag=null;
const cadence=[];
let needsShadow=false,frames=0,average=0,cost=0,lastPhase,flights=0,quiet=0,screenStep=1/30;
const centre=new T.Vector3(0,.161,0),eye=new T.Vector3(),look=new T.Quaternion(),arm=new T.Quaternion(),point=new T.Vector3();
const hud={ready:'轻触星扣',opening:'跳到取票',waiting:'轻触票面，取下邀请',error:'重新载入'};
const readingText=invite13?spoken13(false):"";
const resetAngle=()=>{targetYaw=targetTilt=0;targetZoom=1};
const straighten=()=>{resetAngle();yaw=tilt=0;zoom=1;viewDirty=true};
const metrics=[];
let suggestPage14=false;
const nextCity14=()=> (city+1)%plates.length;
function prompt14(){
 action.hidden=!hud[mode];
 action.textContent=suggestPage14?'轻点城市，翻到'+towns14[nextCity14()]:(hud[mode]||'');
 $('#sr').textContent=mode==='reading'?readingText:mode==='opening'?'礼盒已开启，城市正在展开':action.textContent;
}
function state(s){
 if(mode===s)return;
 delete main.dataset.over;
 if(age>.25)metrics.push([mode,+age.toFixed(2),frames,Math.round(frames/age)]);
 if(metrics.length>32)metrics.shift();
 main.dataset.rates=JSON.stringify(metrics);
 // Offer another destination only once the invitation is back in the slot.
 suggestPage14=s==='waiting'&&(mode==='closing'||mode==='reading');
 mode=s;age=0;frames=0;dirty=true;
 if(s!=='ready'&&s!=='unlock'&&seal10){seal10.penumbra.visible=false;seal10.penumbra.material.uniforms.strength.value=0}
 main.dataset.state=s;main.dataset.city=city;main.dataset.flights=flights;
 star.hidden=s!=='ready';hit.hidden=s!=='waiting';intro.hidden=s!=='ready'&&s!=='unlock';
 intro.style.opacity=s==='ready'?1:0;beam.style.opacity='0';
 $('#replay').hidden=['ready','error','loading'].includes(s);$('nav').hidden=!['ready','waiting','leafing'].includes(s);
 prompt14();
 canvas.setAttribute('aria-label',towns14[city]+' · '+(s==='reading'?readingText:'跨年礼物机'));
 ticket13?.enter(s);
 if(s==='opening'){film=0;score.seek(0)}
 if(s==='waiting'){fitSheet10(446);finish.sun.value=0;film=endTime;rig.setStory(446);main.dataset.frame=446;viewDirty=true}
 if(s==='reading'){rig.setStory(495);fitSheet10(495);main.dataset.frame=495;viewDirty=true}
 if(s==='flying'){flights++;main.dataset.flights=flights;score.take()}
 if(s==='closing')score.close();
 if(s==='ready'){fete11.hide();straighten();camera();anchor();arrival10=null;finish.sun.value=0;finish.latch.value=0;film=0;rig.setStory(1);fitSheet10(1);rig.setGate(1);main.dataset.frame=1;phase=0;home.visible=false;doorPin.visible=true;light.intensity=0}
}
function reset(){
 turn14=null;fireOrigin14=null;highlight14(city);book14.restore();delete main.dataset.over;
 score.reset();drag=null;straighten();fit=1;cadence.length=0;state('ready');prev=0
}
function wind(){
 if(mode!=='ready')return;
 if(cadence.length>=8){
  const sorted=cadence.slice().sort((a,b)=>a-b);
  screenStep=clamp(sorted[Math.floor(sorted.length*.5)],1/120,1/30)
 }
 average=cost=0;
 resetAngle();const x=tilt,y=yaw;tilt=yaw=0;zoom=1;camera();tilt=x;yaw=y;windStart=phase;prev=0;
 if(reduce.matches){score.unlock();skip();return}
 score.open();state('unlock')
}
function skip(){
 straighten();score.reset();score.arrival();home.visible=true;light.intensity=0;state('waiting')
}
function take(){
 if(mode!=='waiting')return;
 resetAngle();prev=0;
 if(reduce.matches){straighten();score.take();flights++;main.dataset.flights=flights;state('reading');return}
 if(Math.abs(yaw)+Math.abs(tilt)+Math.abs(zoom-1)>.008)state('returning');
 else{straighten();state('flying')}
}
function close(){
 if(mode!=='reading')return;
 prev=0;
 if(reduce.matches){score.close();state('waiting')}else state('closing')
}
function changeCity(i){
 if(!['waiting','ready'].includes(mode)||i===city)return;
 suggestPage14=false;prompt14();
 needsShadow=true;city=i;rig.setCity(plates[i]);rig.setStory(mode==='waiting'?446:1);
 for(const [n,btn] of cities.entries())btn.setAttribute('aria-pressed',n===i);
 main.dataset.city=i;canvas.setAttribute('aria-label',towns14[city]+' · 跨年礼物机');
 dirty=true;viewDirty=true
}
cities.forEach((btn,i)=>btn.onclick=()=>request14(i));
$('#replay').onclick=reset;
action.onclick=()=>({ready:wind,opening:skip,waiting:suggestPage14?()=>request14(nextCity14(),true):take,reading:close,error:()=>location.reload()})[mode]?.();
document.addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(e.key==='Escape'){if(mode==='reading')ticket13.putAway();else resetAngle()}
 if(e.key===' '&&e.target===document.body){e.preventDefault();if(mode==='reading')ticket13.turn();else if(!action.hidden)action.click()}
});
function stageSize(){return z}
function dimensions(){
 w=innerWidth;h=innerHeight;
 const short=Math.min(w,h),room=h*.038+57;
 z=Math.min(w*1.34,h*(w/h>=1.2?1.051:.884));
 rig.frame(w,h);
 frame11();ticket13?.fit();
 const d=parseFloat(getComputedStyle(main).getPropertyValue('--d'))*.01*short;
 coverScale=Math.max(.044/d,.001*1.5/Math.max(1,z));

 const maxView=1/Math.max(w,h);
 coverScale=Math.min(coverScale,maxView);
 Object.assign(rig.cover,{left:-w*.5*coverScale,right:w*.5*coverScale,top:h*.5*coverScale,bottom:-h*.5*coverScale});
 rig.cover.updateProjectionMatrix();
 seal10.resize();night10.resize();layoutPixels();atelier.layout();dirty=viewDirty=true;anchor();fitSheet10(+main.dataset.frame||1);camera()
}
function layoutPixels(){
 let density=Math.min(devicePixelRatio||1,2,Math.sqrt(2250000/(w*h)))*fit;
 if(['waiting','reading'].includes(mode)&&!drag)density=Math.min(devicePixelRatio||1,2.25,Math.sqrt(2800000/(w*h)));
 const W=Math.round(w*density),H=Math.round(h*density);
 if(canvas.width!==W||canvas.height!==H){r.setSize(W,H,false);dirty=true}
}
function camera(){
 arm.setFromEuler(new T.Euler(tilt,yaw,0,'YXZ'));
 const cam=rig.cam;
 cam.position.copy(eye).sub(centre).applyQuaternion(arm).add(centre);
 cam.quaternion.copy(look).premultiply(arm);
 if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix()}
 cam.updateMatrixWorld(true);
 if(mode==='waiting'){
   point.set(0,.0324,.13547).project(cam);
   hit.style.left=(point.x+1)*w*.5+'px';hit.style.top=(1-point.y)*h*.5+'px';
   hit.style.width=Math.max(110,z*.39*zoom)+'px';hit.style.height=Math.max(48,z*.143*zoom)+'px'
 }
 viewDirty=false
}
function inspectable(){return mode==='ready'||mode==='waiting'}
function bindControls(){
 let suppress=false;
 main.onpointerdown=e=>{
  if(e.button!==0||!inspectable()||!e.isPrimary)return;
  const btn=e.target.closest('button');
  if(btn&&btn!==star&&btn!==hit)return;
  suppress=false;drag={x:e.clientX,y:e.clientY,ty:targetYaw,tx:targetTilt,id:e.pointerId,btn};
  (btn||main).setPointerCapture(e.pointerId)
 };
 main.onpointermove=e=>{
  if(!drag){
    if(e.pointerType==='mouse'&&mode==='waiting'&&!e.target.closest('button')){
      if(e.timeStamp-hoverTime14<85)return;hoverTime14=e.timeStamp;
      const x=e.clientX,y=e.clientY;
      if(Math.abs(x-w/2)<z*.47&&Math.abs(y-h/2)<z*.34&&book14.hitTest(x,y))main.dataset.over='city';
      else delete main.dataset.over
    }return
  }
  if(drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y,gate=mode==='ready';
  if(!suppress&&Math.hypot(dx,dy)<5)return;
  suppress=true;
  targetYaw=clamp(drag.ty+dx*(gate?4:2)/z,gate?-1.19:-.48,gate?1.19:.48);
  targetTilt=clamp(drag.tx+dy*(gate?3:1)/z,gate?-.77:-.17,gate?.77:.15)
 };
 main.onpointerup=main.onpointercancel=main.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  const tapped=!suppress&&!drag.btn&&mode==='waiting'&&e.type==='pointerup'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5;
  drag=null;
  if(tapped&&book14.hitTest(e.clientX,e.clientY)){delete main.dataset.over;request14(nextCity14(),true)}
  if(mode==='ready')resetAngle();
  dirty=true
 };
 for(const [btn,job] of [[star,wind],[hit,take]])btn.onclick=e=>{if(!e.detail||!suppress)job();suppress=false};
 main.onwheel=e=>{
   if(mode!=='waiting'||e.ctrlKey)return;
   e.preventDefault();targetZoom=clamp(targetZoom*Math.exp(-e.deltaY*.001),.94,1.28)
 };
 window.addEventListener('resize',dimensions);
 document.addEventListener('visibilitychange',()=>{prev=next=0;dirty=true;drag=null});
 reduce.addEventListener('change',()=>{
  straighten();atelier.layout();dirty=true;
  if(!reduce.matches)return;
  if(mode==='leafing')tickPage14();
  if(mode==='unlock'||mode==='opening')skip();
  if(mode==='flying'||mode==='returning')state('reading');if(mode==='closing')state('waiting')
 })
}
function drawFront(){
 const t=mode==='ready'?0:age*2.42/gateTime,u=smooth(t,1.11,2.255);
 const f=17+20*clamp((t-1.055)/1.263,0,1);
 seal10.draw(t);if(mode==='ready')rig.setGate(1);else rig.setGate(f);
 // Keep the actual solid assembly in view until it meets the matching spindle.
 doorPin.visible=true;home.visible=false;
 const push=.045*Math.sin(Math.PI*clamp(t/.31,0,1)),swell=.026*Math.sin(Math.PI*smooth(t,.3,.94));
 const q=1-push+swell;
 doorPin.scale.setScalar(q*(1-u)+u*drop.s);
 doorPin.position.set(drop.x*u,-drop.y*u+.075*z*coverScale*Math.sin(Math.PI*u),gateOrigin+.0047*smooth(t,.42,.99)*(1-u)+.002*Math.sin(Math.PI*u));
 const turn=t<.165?.27*smooth(t,0,.165):.27-6.96*smooth(t,.165,1.03);
 const land=TAU*Math.round((windStart-6.69)/TAU)-TAU;
 rotor.rotation.z=mode==='ready'?phase:T.MathUtils.lerp(windStart+turn,land,smooth(t,1.03,2.24));
 doorPin.rotation.set(tilt*(1-u)-.292*u,yaw*(1-u)+.41*Math.sin(Math.PI*u),0,'YXZ');
 seal10.followClasp(t);
 light.position.set(.031*Math.cos(1.8+turn),.031*Math.sin(1.8+turn),.044);
 light.intensity=.00048+.0053*Math.sin(Math.PI*smooth(t,0,1.28));
 finish.latch.value=smooth(t,.32,.995);
 if(t>0){
  intro.style.opacity=String(1-smooth(t,.04,.48));
  beam.style.opacity=String(smooth(t,.64,1.05)*(1-smooth(t,1.055,1.17)));
  beam.style.transform='translateX(-50%) scaleY('+smooth(t,.61,1.14)+')'
 }
 r.autoClear=true;
 if(t>1.045){
  // The lacquer covers most of the city for the first part of the reveal.
  // Scissor only the model pass to the visible opening, plus the bright seam.
  const gap=Math.min(w,Math.ceil(w*1.012*smooth(t,1.05,2.28))+6);
  const px=canvas.width/w;
  r.setScissor(Math.max(0,Math.floor((w-gap)*.5*px)),0,Math.ceil(gap*px)+2,canvas.height);
  r.setScissorTest(true);r.render(rig.main,rig.cam);r.setScissorTest(false);r.autoClear=false;r.clearDepth()}
 r.render(rig.front,rig.cover);r.autoClear=true
}
function anchor(){
 const original=rig.cam.clone(false);original.position.copy(eye);original.quaternion.copy(look);original.zoom=1;original.updateProjectionMatrix();original.updateMatrixWorld();
 const p=home.getWorldPosition(new T.Vector3());p.z+=.008;
 const xy=p.clone().project(original),right=p.clone().add(new T.Vector3(.022,0,0)).project(original);
 drop={x:xy.x*w*.5*coverScale,y:-xy.y*h*.5*coverScale,s:(right.x-xy.x)*w*.5*coverScale/.022}
}
function update(){
 if(!drag&&mode==='returning'&&age>.32){straighten();state('flying')}
 const follow=reduce.matches?1:1-Math.exp(-dt*(drag?25:16));
 if(Math.abs(yaw-targetYaw)+Math.abs(tilt-targetTilt)+Math.abs(zoom-targetZoom)>1e-5){
  yaw+=(targetYaw-yaw)*follow;tilt+=(targetTilt-tilt)*follow;zoom+=(targetZoom-zoom)*follow;
  dirty=true;viewDirty=true
 }
 if(mode==='ready'){
  if(!reduce.matches&&!drag){phase=(phase-.148*dt)%TAU;dirty=true}
 }else if(mode==='unlock'){
  dirty=true;if(age>=gateTime){
   light.intensity=0;home.visible=true;doorPin.visible=false;straighten();state('opening')
  }
 }
 if(mode==='leafing'){tickPage14();return}
 if(mode==='opening'){
  film=Math.min(age,endTime);
  score.sync(film);
  finish.sun.value=film<zero?0:Math.exp(-2.7*(film-zero));
  const f=storyFrame13(film);rig.setStory(f);main.dataset.frame=Math.floor(f+1e-6);
  if(age>=endTime)state('waiting');dirty=true;
 }else if(mode==='flying'||mode==='closing'){
  const t=clamp(age/duration,0,1),f=460+35*(mode==='flying'?t:1-t);
  rig.setStory(f);fitSheet10(f);main.dataset.frame=Math.round(f);dirty=true;
  if(t===1)state(mode==='flying'?'reading':'waiting')
 }
}
function animate(now){
 if((hold10&&!dirty)||document.hidden){requestAnimationFrame(animate);return}

 dt=prev?Math.max(0,(now-prev)/1000):0;prev=now;
 if(hold10)dt=0;age+=dt;clock+=dt;frames++;
 if(dt>0&&dt<.1&&mode==='ready'){
   cadence.push(dt);if(cadence.length>48)cadence.shift()
 }
 if(dt>0&&dt<.22&&['unlock','opening'].includes(mode)){
  cost+=dt;average++;
  if(average>=26){
   if(cost/average>screenStep*1.4&&fit>.75){fit=Math.max(.74,fit*.865);layoutPixels()}
   average=cost=0
  }
 }
 update();book14.layout();ticket13.tick();setLight11();setInterior();
 if(viewDirty&&mode!=='ready'&&mode!=='unlock'){camera();dirty=true}
 if(dirty){
  if(shadow && (hold10||lastPhase!==mode||mode==='leafing'||mode==='opening'&&(film<2.35||film>zero+.48)||mode==='waiting'&&needsShadow))r.shadowMap.needsUpdate=true;
  if(lastPhase!==mode){lastPhase=mode;layoutPixels()}
  if(mode==='ready'||mode==='unlock')drawFront();
  else r.render(rig.main,rig.cam);
  dirty=needsShadow=false;
 }
 if(!reduce.matches||quiet!==mode){
  atelier.paint(clock*1000,age*(mode==='unlock'?2.42/gateTime:mode==='flying'?35/30/duration:1),film);quiet=mode
 }
 requestAnimationFrame(animate)
}
function fail(err){
 console.error(err);state('error');status.hidden=false;
 status.textContent='暂时无法显示三维礼物，请使用支持 WebGL 2 的浏览器。';
 status.dataset.error=String(err).slice(0,180)
}
async function readModel(id){
 const el=document.getElementById(id), encoded=el.textContent.trim();el.remove();
 const bin=atob(encoded),bytes=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new GLTFLoader().parseAsync(await new Response(stream).arrayBuffer(),'')
}
async function start(){
 r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
 if(!r.capabilities.isWebGL2)throw Error('WebGL2 required for the paper');
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();status.hidden=false;status.textContent='正在恢复画面…'});
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 const [machine,moon,sh,doors,starFile]=await Promise.all(['Keepsake','Moon','SH','Doors','Clasp'].map(readModel));
 plates=[moon,sh,snowPort14(moon)];rig=mount09(T,machine,plates[city],doors,starFile);
 const {main:scene,front,cam}=rig;
 shadow=!matchMedia('(pointer: coarse)').matches;
 lights09(T,r,rig,shadow?1024:0);
 if(shadow){
  r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
  for(const a of plates)a.scene.traverse(o=>{if(o.isMesh&&!o.name.includes('Ticket'))o.receiveShadow=true});
 }
 finish=finishMaterials(T,rig);
 const materials=new Set();
 front.traverse(o=>{if(o.isMesh)materials.add(o.material)});
 for(const m of materials){
  if(m.name==='Rosewood lacquer'){m.color.setRGB(.315,.0055,.015);m.roughness=.48}
  if(m.name==='Champagne engraving')m.emissiveIntensity=1.4;
  if(m.name==='Midnight enamel')m.roughness=.39
 }
 front.background=null;
 scene.background=null;r.setClearColor(0x000000,0);
 const key=new T.DirectionalLight(0xffecd0,1.17);key.position.set(-1,1,2);front.add(key);
 light=new T.PointLight(0xffebcb,0,.12,2);front.add(light);
 const fill=new T.DirectionalLight(0xffeed8,.58);fill.position.set(.5,.45,1);scene.add(fill);
 const floor=scene.getObjectByName('Terraces'),bg=scene.getObjectByName('Sky');
 home=scene.getObjectByName('MachineClaspMount');
 doorPin=front.getObjectByName('DoorClaspMount');gateOrigin=doorPin.position.z;
 rotor=doorPin.getObjectByName('Rotor');
 decorate10(scene,floor);setInterior=interior12(scene,floor,fill);ticket13=bindTicket13();book14=paperCity14(scene);eye.copy(cam.position);look.copy(cam.quaternion);
 dimensions();
 // Compile all the materials before a sound cue starts.
 if(r.compileAsync){await r.compileAsync(scene,cam);await r.compileAsync(front,rig.cover)}
 const preload=plate=>{
   rig.setCity(plate);rig.setStory(1);home.visible=false;doorPin.visible=true;
   r.autoClear=true;r.render(scene,cam);r.autoClear=false;r.clearDepth();r.render(front,rig.cover);
   r.autoClear=true
 };
 fete11.paint(.64,false,true);preload(plates[2]);preload(plates[0]);preload(plates[city]);fete11.hide();
 await new Promise(done=>requestAnimationFrame(done));
 r.render(front,rig.cover);
 canvas.dataset.webgl=r.capabilities.isWebGL2?'2':'1';
 canvas.dataset.readyTime=Math.round(performance.now());
 status.hidden=true;$('#sound').hidden=false;
 state('ready');
 changeCity(invite13.city);
 bindControls();
 requestAnimationFrame(animate)
}
if(invite13)start().catch(fail);
else {
 main.dataset.state='error';
 status.textContent='这份邀请不完整，请重新打开完整链接。';
}
