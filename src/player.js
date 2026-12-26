import { SacredAudio } from './audio.js';
import { sample, unpack, decode64, openLetters } from './gift.js';

function loadGift(){
  const baked=document.getElementById('payload').textContent;
  const token=baked||location.hash.slice(1);
  if(!token)return sample;
  try{return unpack(token)}catch{
    document.getElementById('enterLayer').hidden=true;
    const status=document.getElementById('status');
    status.hidden=false;status.textContent='礼物链接不完整，请让送礼人重新分享。';
    throw Error('Incomplete gift');
  }
}
const config=loadGift();
window.addEventListener('hashchange',()=>location.reload());
import * as T from '../vendor/three.js';
import {GLTFLoader} from '../vendor/loader.js';

const $=s=>document.querySelector(s),body=document.body,stage=$('#stage'),canvas=$('#scene');
const gateLayer=$('#enterLayer'), keyBar=$('#keys'), pass=$('#pass');
const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,.02,30);
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const pi=Math.PI,mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp;
const progress=(a,b,v)=>clamp((v-a)/(b-a),0,1);
const ease=(a,b,v)=>{const x=progress(a,b,v);return x*x*(3-2*x)};
const names=['Luna','Stella','Solis'];
const wishes=config.wishes;
const time={value:0},focusGlow={value:0},ratio={value:1},part={value:0},shine={value:0},burst={value:0};
let renderer,model,table,astrolabe,dial,needle,alignment,cards,fans,base,art,ornament;
let sun,rim,curtain,glow,footprint,ready=false,frame=0,last=-1,due=0,viewport,gateSize;
let mode='gate',since=0,selected=-1,hover=-1,fromGift=false;
let elapsedWorld=0;
const floatFocus=[0,0,0],duration={opening:3.65,picking:1.19,unsealing:2.88,returning:1.15};
const temp=new T.Vector3(),tmp2=new T.Vector3();
for(let i=0;i<8;i++){
  for(const sign of [-1,1]){
    const n=document.createElementNS('http://www.w3.org/2000/svg','path');
    n.setAttribute('d','M 0 0 L '+sign*3.8+' -4.3 L 0 -'+(i%2?14:24)+'Z');
    n.setAttribute('fill',sign===1?(i%2?'#e3b25c':'#ffe09c'):(i%2?'#b38132':'#7d511c'));
    n.setAttribute('transform','rotate('+i*45+')');$('#rays').append(n);
  }
}
const screenVert=`varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}`;
function screen(fragment,order,blend=false){
  const mat=new T.ShaderMaterial({uniforms:{time,focusGlow,ratio,part,shine,burst},
    vertexShader:screenVert,fragmentShader:`varying vec2 st;uniform float time,focusGlow,ratio,part,shine,burst;`+fragment,
    toneMapped:false,depthTest:false,depthWrite:false,blending:blend?T.CustomBlending:T.NoBlending,
    blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation});
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),mat);
  plane.frustumCulled=false;plane.renderOrder=order;scene.add(plane);return plane;
}
function lighting(){
  // A single broad skylight. No rings or moving caustics behind the idle cards.
  screen(`
    void main(){
      vec2 p=st-.5;p.x*=clamp(ratio,.74,1.92);
      float haze=exp(-2.6*dot(p,p));
      float sail=p.x+.59*p.y+.26;
      float beam=exp(-4.7*sail*sail)*(.36+.62*st.y);
      vec3 shade=mix(vec3(.69,.772,.843),vec3(.903,.935,.95),haze);
      shade=mix(shade,vec3(1.,.975,.902),.88*beam);
      vec3 cool=mix(vec3(.53,.644,.755),vec3(.88,.921,.94),haze);
      shade=mix(shade,cool,focusGlow*.82);
      shade+=vec3(.1,.08,.045)*burst*haze;
      gl_FragColor=vec4(shade,1.);
    }`,-200);
  // Thin translucent silk panels are composited between the marble and dial.
  curtain=screen(`
    void main(){
      float y=st.y,x=abs(st.x-.5),s=sign(st.x-.5);
      float gather=part*(.55+.12*sin(y*3.14159));
      float edge=gather*(.67+.29*sin(3.14159*pow(y,1.17))+.095*(1.-y))+.29*part*part*part;
      float d=x-edge+.0035*s*sin(4.*y)*part;
      if(d<-.06)discard;
      float u=(d+.02+.038*(y-.52)*(y-.52)*part)*(1.+part*.65);
      float f=sin(26.*u+.65*sin(31.*u)+s*.22);
      float folds=.032*f+.019*cos(54.*u+.66*s)+.009*sin(91.*u+.34*s);
      float light=exp(-x*x*11.)*(.77+.23*y);
      vec3 col=mix(vec3(.803,.851,.889),vec3(1.,.985,.939),light);
      col+=folds*(.59+.46*part)+.025*(1.-s)*y;
      col+=vec3(.21,.148,.066)*exp(-abs(d)*79.)*part;
      col+=vec3(.04,.027,.01)*shine;
      float alpha=mix(1.,smoothstep(-.045,.014,d),smoothstep(0.,.115,part));
      gl_FragColor=vec4(col,alpha);
    }`,10,true);
  glow=screen(`
    uniform vec2 source;
    void main(){
      vec2 p=st-source;p.x*=ratio;
      float light=exp(-11.*length(p))*shine+exp(-length(p*vec2(10.,45.)))*burst;
      gl_FragColor=vec4(1.,.957,.796,clamp(light,0.,1.));
    }`,100,true);
  glow.material.uniforms.source={value:new T.Vector2(.5,.5)};
  // Contact and the broader penumbra of the plinth stay in world space.
  footprint=new T.Mesh(new T.PlaneGeometry(4.2,3.5),new T.ShaderMaterial({
    vertexShader:`varying vec2 ground;
      void main(){ground=vec2(position.x,-position.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 ground;
      void main(){
        vec2 near=max(abs(ground)-vec2(.681,.598),0.);
        vec2 far=max(abs(ground-vec2(.11,-.04))-vec2(.57,.52),0.);
        float alpha=.33*exp(-29.*length(near))+.28*exp(-4.6*length(far));
        gl_FragColor=vec4(.22,.277,.357,alpha);
      }`,
    depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,
    blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,toneMapped:false
  }));
  footprint.rotation.x=-pi*.5;footprint.renderOrder=-80;
  scene.add(footprint);
  const env=new T.Scene();
  env.background=new T.Color(.116,.144,.208);
  function panel(x,y,z,w,h,power){
    const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
      color:new T.Color(power,power*.981,power*.933),side:T.DoubleSide,toneMapped:false
    }));
    o.position.set(x,y,z);o.lookAt(0,0,0);env.add(o);
  }
  panel(-3,2.5,3,3.1,5,4.1);panel(3,1,2,1.12,6,2.6);panel(0,4,-2,5,2.2,1.35);
  panel(0,-3,-1,7,3,.34);panel(-.82,.2,4,1.25,4,.64);panel(1.45,.5,4,.3,4,2.5);
  const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(env,.022).texture;
  pmrem.dispose();env.children.forEach(o=>{o.material.dispose();o.geometry.dispose()});
  sun=new T.DirectionalLight(0xffedd2,3.4);
  sun.position.set(-3.35,5.3,2.36);sun.target.position.set(0,.78,0);sun.castShadow=true;
  sun.shadow.mapSize.set(1280,1280);
  Object.assign(sun.shadow.camera,{left:-1.34,right:1.34,top:1.34,bottom:-1.34,near:1,far:11});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00009;sun.shadow.normalBias=.00085;sun.shadow.radius=2;
  rim=new T.DirectionalLight(0xe2f2ff,1.12);rim.position.set(2.7,2,-4);
  const bounce=new T.DirectionalLight(0xd7e8ff,.59);bounce.position.set(2,1,4);
  scene.add(sun,sun.target,rim,bounce,new T.HemisphereLight(0xe3efff,0xffe9c9,.32));
}
function surface(m){
  const stone=m.name.includes('limestone'),paper=m.name.includes('Vellum');
  if(paper)m.emissive.setRGB(.118,.132,.16);
  if(stone){m.normalScale.multiplyScalar(1.42);m.color.setRGB(.85,.875,.91)}
  if(m.metalness>.6)m.envMapIntensity=1.22;
  m.onBeforeCompile=shader=>{
    shader.uniforms.uTime=time;shader.uniforms.uBloom=focusGlow;
    shader.vertexShader='varying vec3 altarXYZ;\n'+shader.vertexShader.replace('#include <project_vertex>',
      'altarXYZ=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
    shader.fragmentShader='varying vec3 altarXYZ;uniform float uTime;uniform float uBloom;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 v=altarXYZ;
      float q=uTime*.38;
      float a=v.x*.84+v.y*.48-v.z*.26;
      float ca=a+.066*cos(9.*v.y-6.*v.z+q)+.027*sin(12.*a+q);
      float pool=.25+.17*cos(ca*10.-q);
      float cut=smoothstep(.011,.44,ca-.18+.055*cos(q));
      float shine=exp(-pow(abs(ca-.426-.046*cos(q))*6.,2.));
      float arc=pow(.5+.5*cos(ca*6.7-q*.5),3.);
      vec3 light=mix(vec3(1.06,1.045,1.04),vec3(.54,.646,.78),cut);
      light+=vec3(.5,.394,.209)*(shine+.37*arc+.38*pool);
      float veil=smoothstep(.25,.7,metalnessFactor);
      float glint=exp(-pow(abs(v.x-.39*v.y+.48+.187*sin(q*1.3))*28.,2.));
      vec3 metal=outgoingLight*light*(.79+.19*pool+.07*arc)+vec3(1.,.785,.485)*glint*(.175+.24*uBloom);
      vec3 satin=outgoingLight*mix(light,vec3(1.1,1.1,1.11),uBloom*.82);
      outgoingLight=mix(satin,metal,veil);
      #include <opaque_fragment>`);
  };
}

// Draw original engraving at print resolution; the central motif remains solid geometry.
function engraved(i){
  const c=document.createElement('canvas');c.width=900;c.height=1596;
  const ctx=c.getContext('2d');ctx.scale(3,3);ctx.lineCap='round';ctx.lineJoin='round';
  const amber='#936a2a',ink='#485664',gold=ctx.createLinearGradient(20,87,285,392);
  for(const [n,v] of [[0,'#754819'],[.27,'#b48a45'],[.48,'#e0b66c'],[.61,'#95641d'],[.77,'#b98f51'],[1,'#815824']])gold.addColorStop(n,v);
  function stroke(path,w=.65,style=gold){ctx.lineWidth=w;ctx.strokeStyle=style;ctx.stroke(path)}
  function line(x,y,X,Y,w=.65,color=gold){let p=new Path2D();p.moveTo(x,y);p.lineTo(X,Y);stroke(p,w,color)}
  function oval(x,y,rx,ry=rx,w=.65,rot=0,a=0,b=2*pi){let p=new Path2D();p.ellipse(x,y,rx,ry,rot,a,b);stroke(p,w)}
  function fill(d,color=gold){ctx.fillStyle=color;ctx.fill(typeof d==='string'?new Path2D(d):d)}
  function star(x,y,r){
    const p=new Path2D();for(let j=0;j<8;j++){
      const a=j*pi/4,d=j%2?.23*r:r;
      p.lineTo(x+Math.sin(a)*d*.73,y-Math.cos(a)*d);
    }p.closePath();fill(p);
  }
  function label(text,y,font,space,style){
    ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=style;
    const chars=Array.from(text),widths=chars.map(ch=>ctx.measureText(ch).width);
    ctx.save();
    const total=widths.reduce((v,n)=>v+n,0)+Math.max(0,chars.length-1)*space;
    if(total>242){ctx.translate(150,0);ctx.scale(242/total,1);ctx.translate(-150,0)}
    let x=150-(widths.reduce((v,n)=>v+n,0)+(chars.length-1)*space)*.5;
    chars.forEach((ch,j)=>{ctx.fillText(ch,x+widths[j]*.5,y);x+=widths[j]+space});ctx.restore();
  }
  function mirrored(fn){
    for(const sign of [-1,1]){ctx.save();ctx.translate(150,0);ctx.scale(sign,1);fn();ctx.restore()}
  }
  mirrored(()=>{
    stroke(new Path2D('M6 35H101Q115 35 115 49V135 M6 494H101Q115 494 115 480V390'),.52);
    stroke(new Path2D('M70 29H100Q122 29 122 51V81 M70 500H100Q122 500 122 478V448'),.52);
    fill('M110 45Q98 44 95 39Q103 39 110 45Q109 54 111 60Q115 50 110 45');
    fill('M110 484Q98 485 95 490Q103 490 110 484Q109 475 111 469Q115 479 110 484');
    line(111,259,111,300,.39);star(111,308,4);
    line(33,71,76,71,.52);star(82,71,3);
  });
  star(150,35,6);star(150,494,6);
  label(['I','II','III'][i],71,'14px Cinzel,Georgia,serif',1.5,amber);
  const cy=219;
  // Distinct celestial housings, all enclosed in the same leafwork.
  oval(150,cy,103,103,.74);oval(150,cy,97,97,.44);
  if(i===0){
    oval(150,cy,114,45,.68,-.47,pi*.03,pi*.39);oval(150,cy,114,45,.7,-.47,.75*pi,1.35*pi);
    oval(150,cy,114,45,.7,-.47,1.62*pi,1.98*pi);
    for(const p of [[179,181,6],[189,216,3],[167,242,3],[159,203,2.6]])star(...p);
  }else if(i===1){
    for(let j=0;j<8;j++){
      const a=(j+.5)*pi/4;
      line(150+Math.sin(a)*57,cy-Math.cos(a)*57,150+Math.sin(a)*91,cy-Math.cos(a)*91,.43);
      star(150+Math.sin(a)*74,cy-Math.cos(a)*74,4.7);
    }
  }else{
    oval(150,cy,90,90,.42);oval(150,cy,87,87,.45);
    for(let j=0;j<16;j++)star(150+Math.cos(j*pi/8)*93,cy+Math.sin(j*pi/8)*93,j%2?1.9:3.1);
  }
  for(let j=0;j<120;j++){
    const a=pi*j/60,r=j%10===0?112:j%5===0?108:105.6;
    line(150+104*Math.cos(a),cy+104*Math.sin(a),150+r*Math.cos(a),cy+r*Math.sin(a),j%5?.44:.79);
  }
  for(const [x,y,r] of [[150,116,10],[150,322,10],[47,219,8],[253,219,8],[150,463,7]])star(x,y,r);
  mirrored(()=>{
    // A pair of winter sprigs cut into the shoulders of the arch.
    stroke(new Path2D('M5 356Q84 354 117 284'),.82);
    for(let n=0;n<8;n++){
      const u=(n+1)/9,x=5+158*u-46*u*u,y=356-4*u-68*u*u;
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(-4-136*u,158-92*u));
      fill('M0 0Q5 -8 15 -8Q10 -1 0 0');fill('M1 1Q7 8 18 6Q12 1 1 1');
      ctx.restore();
    }
    line(10,463,62,463);star(68,463,2.8);
  });
  star(150,356,4);
  label(names[i].toUpperCase(),394,'24px Cinzel,Georgia,serif',4.25,ink);
  label(wishes[i],430,'14px "Songti SC","STSong","Noto Serif CJK SC",serif',1.75,'#78542a');
  const tex=new T.CanvasTexture(c);
  tex.anisotropy=4;return tex;
}
const openingRadius={value:-.08};
function frontOverlay(i){
  const mat=new T.ShaderMaterial({
    uniforms:{plate:{value:engraved(i)},radius:openingRadius,time},
    transparent:true,depthTest:true,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec2 vUv;void main(){
      vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
      varying vec2 vUv;uniform sampler2D plate;uniform float radius,time;
      void main(){
        vec4 ink=texture2D(plate,vUv);
        vec2 p=(vUv-.5)*vec2(1.,1.774);
        float r=length(p);
        float a=atan(p.y,p.x);
        float flutter=.016*sin(5.*a+radius*11.)+.009*sin(13.*a-radius*6.)+.005*cos(24.*a+radius*13.);
        float d=r-radius+flutter*smoothstep(.01,.23,r);
        float keep=smoothstep(-.022,.025,d);
        float crown=smoothstep(.705,.79,vUv.y)*(1.-smoothstep(.23,.36,abs(p.x)));
        keep*=1.-crown*smoothstep(-.092,.21,radius);
        float corona=exp(-12.*abs(d));
        float edge=exp(-56.*abs(d));
        float ignite=smoothstep(-.19,.02,radius)*(1.-smoothstep(.96,1.16,radius));
        float heat=ignite*(.63*corona+.62*edge);
        float sheen=smoothstep(.95,1.,cos(4.*p.x-2.5*p.y-time*.64));
        vec3 base=ink.rgb+vec3(.2,.148,.063)*sheen;
        vec3 fire=mix(vec3(1.,.65,.18),vec3(1.,1.,.96),.4*corona+.6*edge);
        float alpha=clamp(heat,0.,1.);
        float coverage=ink.a*keep*(1.-alpha);
        gl_FragColor=vec4((base*coverage+fire*alpha)/max(.0001,alpha+coverage),alpha+coverage);
      }`
  });
  const o=new T.Mesh(new T.PlaneGeometry(.294,.522),mat);
  o.position.y=.00106;o.rotation.x=-pi/2;o.renderOrder=60;
  return o;
}
function movePass(radius){
  const p=temp.set(-.147,1.335+.261,.205).project(camera);
  const x=(p.x+1)*viewport.w/2,y=(1-p.y)*viewport.h/2;
  const w=viewport.w-2*x;
  if(viewport.panelWidth!==w||viewport.lastY!==y){
    pass.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+w/300+')';
    viewport.panelWidth=w;viewport.lastY=y;viewport.panelTop=viewport.h/2-.281*w/.294;
  }
  const clip=radius>1.09?'none':'circle('+Math.max(0,radius*300-17).toFixed(1)+'px at 50% 50%)';
  if(clip!==viewport.clip){pass.style.clipPath=clip;viewport.clip=clip}
}

const pulse=[0,0,0];

const answer=$('#answer'),confirm=$('#confirm'),error=$('#error');
const hide=$('#hideGift');
const soundBtn=$('#soundToggle');
let grant=null,attempt=0,playedFlight=false,still=false;
$('.date').textContent=config.occasion;
$('header h1').textContent=config.to?'致 '+config.to:config.occasion;
$('#question').textContent=config.hint||'写下你们约好的暗号';
$('#create').hidden=location.protocol==='file:'||window.self!==window.top||!!$('#payload').textContent;
if(!config.sound)SacredAudio.setEnabled(false);
if(!config.sound){
  $('#soundIconOn').classList.add('is-hidden');$('#soundIconOff').classList.remove('is-hidden');
  soundBtn.setAttribute('aria-pressed','false');soundBtn.setAttribute('aria-label','打开声音');
}
$('#pass .sig').textContent=config.from?'来自 '+config.from:'✦';

function cueSound(method,...args){
  try{SacredAudio[method](...args)}catch{/* Audio may be unavailable in an embedded viewer. */}
}
soundBtn.onclick=()=>{
  const on=!SacredAudio.isEnabled();
  cueSound('setEnabled',on);
  $('#soundIconOn').classList.toggle('is-hidden',!on);
  $('#soundIconOff').classList.toggle('is-hidden',on);
  soundBtn.setAttribute('aria-pressed',String(on));
  soundBtn.setAttribute('aria-label',on?'关闭声音':'打开声音');
  if(on)cueSound('playCopyTick');
};
let composing=false,blockSubmit=false,imeGuard=0,turnStart=null,pendingGift=null;
const check=$('#check'),letter=$('#letter');
function clearError(){error.textContent='';answer.removeAttribute('aria-invalid')}
function cancelCheck(){
  ++attempt;pendingGift=null;turnStart=null;pass.style.opacity='';
  composing=false;blockSubmit=false;clearTimeout(imeGuard);
  answer.blur();answer.value='';clearError();confirm.disabled=false;confirm.textContent='启封礼物';
  check.inert=false;
}
function displayGift(value){
  grant=value;
  check.hidden=!!value||!config.seal;letter.hidden=!value;hide.hidden=!value||!config.seal;
  pass.dataset.view=value?'open':'closed';
  $('#letterTitle').textContent=value?.title||'';
  $('#message').textContent=value?.text||'';
  $('#message').scrollTop=0;
  $('#create').classList.toggle('signed',!!value);
}
function clearGift(){
  cancelCheck();displayGift(null);
  if(mode==='gift')requestDraw();
}
function openDetails(){
  const value=pendingGift;
  if(!value||mode!=='gift')return;
  turnStart=null;pendingGift=null;pass.style.opacity='';
  displayGift(value);check.inert=false;
  if(!reduce.matches && pass.animate){
    const shimmer=$('#pass .sweep');
    shimmer.animate([{backgroundPosition:'100% 0',opacity:0},{opacity:.87,offset:.42},{backgroundPosition:'0 0',opacity:0}],{duration:830,easing:'ease-in-out'});
  }
  $('#letter h2').focus({preventScroll:true});
}
function unlockTurn(now){
  if(turnStart===null)return 0;
  const u=Math.max(0,(now-turnStart)/1230);
  if(u>=1||reduce.matches){openDetails();return 0}
  pass.style.opacity=String(1-ease(.02,.19,u));
  return u;
}
function keyboardShift(){
  const vv=window.visualViewport;
  if(!vv||mode!=='gift'||grant||!viewport||!viewport.panelWidth||vv.scale>1.05)return 0;
  const d=viewport.panelWidth/300,top=viewport.panelTop;
  const overlap=top+454*d+10-(vv.height+vv.offsetTop);
  return Math.max(0,Math.min(overlap,top+290*d-vv.offsetTop));
}
window.visualViewport?.addEventListener('resize',requestDraw);
window.visualViewport?.addEventListener('scroll',requestDraw);
answer.addEventListener('compositionstart',()=>{composing=true;clearError()});
answer.addEventListener('compositionend',()=>{
  composing=false;
  // Safari may end composition before delivering the same Enter key.
  blockSubmit=true;clearTimeout(imeGuard);imeGuard=setTimeout(()=>{blockSubmit=false},0);
});
answer.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&(e.isComposing||composing||e.keyCode===229)){
    blockSubmit=true;
    clearTimeout(imeGuard);imeGuard=setTimeout(()=>{blockSubmit=false},0);
  }
});
answer.addEventListener('input',()=>{
  if(turnStart!==null)return;
  if(confirm.disabled){++attempt;confirm.disabled=false;confirm.textContent='启封礼物'}
  clearError();
});
hide.onclick=()=>{clearGift();cueSound('playSealClose');if(!matchMedia('(pointer:coarse)').matches)answer.focus({preventScroll:true})};
check.onsubmit=async e=>{
  e.preventDefault();
  if(composing||blockSubmit||e.isComposing||confirm.disabled||grant||mode!=='gift')return;
  const key=answer.value.trim();
  if(!key){error.textContent='请先写下暗号';answer.focus({preventScroll:true});return}
  const id=++attempt;
  confirm.disabled=true;confirm.textContent='验证中…';clearError();
  try{
    const list=await openLetters(config.seal,key);
    const data=list?.[selected]||list?.[0];
    if(id!==attempt||mode!=='gift')return;
    if(!data){
      cueSound('playSealClose');error.textContent='暗号不对，再试一次';
      answer.setAttribute('aria-invalid','true');
      answer.focus({preventScroll:true});answer.select();return;
    }
    answer.blur();answer.value='';pendingGift=data;
    check.inert=true;confirm.textContent='正在启封';
    cueSound('playMagicUnseal');
    if(reduce.matches||still)openDetails();
    else{
      pass.dataset.view='revealing';turnStart=performance.now();requestDraw();
    }
  }catch(err){
    if(id===attempt)error.textContent=err.message==='context'?'请在系统浏览器里打开这张牌':'启封未完成，请再试一次';
  }finally{
    if(id===attempt&&!pendingGift){confirm.disabled=false;confirm.textContent='启封礼物'}
  }
};

window.addEventListener('pagehide',clearGift);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

function change(next){
  mode=next;since=performance.now();body.dataset.state=mode;
  canvas.style.cursor='';hover=-1;
  keyBar.hidden=mode!=='idle';gateLayer.hidden=!['gate','opening'].includes(mode);
  gateLayer.style.pointerEvents=mode==='gate'?'auto':'none';
  $('#enter').disabled=!ready||mode!=='gate';
  pass.hidden=!(mode==='unsealing'||mode==='gift'||(mode==='returning'&&fromGift));
  pass.inert=mode!=='gift';
  if(mode==='gift'&&!config.seal)displayGift(config.letters[selected]||config.letters[0]);
  if(mode==='idle'){selected=-1;stage.dataset.flipped='7'}
  if(mode==='preview'){
    stage.dataset.flipped=7^(1<<selected);
    requestAnimationFrame(()=>{if(mode==='preview')$('#choice').focus({preventScroll:true})});
  }
  if(mode==='gift'&&config.seal&&!matchMedia('(pointer:coarse)').matches)answer.focus({preventScroll:true});
  if(still){placeStill();return}
  requestDraw();
}
function begin(){
  if(!ready||!['gate','idle'].includes(mode))return;
  pulse.fill(0);floatFocus.fill(0);selected=-1;
  playedFlight=false;
  cueSound('unlockAndStartBgm');cueSound('playStoneAwaken');
  change(reduce.matches||still?'idle':'opening');
}
$('#enter').onclick=begin;
$('#replay').onclick=begin;
$('#skip').onclick=()=>{if(mode==='opening'){cueSound('cancelEffects');change('idle')}};
function choose(i){
  if(mode!=='idle'||i<0||i>2)return;
  selected=i;fromGift=false;clearGift();
  $('#pass .name').textContent=names[i]+' · '+(config.to||'For You');
  canvas.setAttribute('aria-label',names[i]+'，'+wishes[i]);
  cueSound('playCardFlip',names[i].toLowerCase());
  change(reduce.matches||still?'preview':'picking');
}
[...keyBar.children].forEach((b,i)=>b.onclick=()=>choose(i));
function unseal(){
  if(mode!=='preview')return;
  cueSound('playPassTurn');change(reduce.matches||still?'gift':'unsealing');
}
$('#choice').onclick=unseal;
function redraw(){
  if(mode!=='gift'&&mode!=='preview')return;
  fromGift=mode==='gift';clearGift();cueSound('playShuffle');
  canvas.setAttribute('aria-label','三张牌背朝向你，轻触抽牌');
  change(reduce.matches||still?'idle':'returning');
}
$('#step').onclick=redraw;
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.isComposing||e.keyCode===229||composing||blockSubmit)return;
  if(e.target===answer){if(e.key==='Escape')answer.blur();return}
  if(e.key==='Escape'){if(mode==='opening')$('#skip').click();else redraw()}
  if((e.key==='Enter'||e.key===' ')&&mode==='gate'&&ready&&e.target!==soundBtn){e.preventDefault();begin()}
  else if(mode==='idle'&&/^[123]$/.test(e.key))choose(+e.key-1);
  else if(mode==='preview'&&e.key==='Enter'&&[body,canvas,$('#choice')].includes(e.target)){
    e.preventDefault();unseal();
  }
});
function placeStill(){
  if(!still)return;
  $('#frontText').hidden=mode!=='preview';
  if(mode==='preview')$('#frontText').textContent=names[selected]+'\n'+wishes[selected];
  const scale=Math.min((innerWidth-30)/300,(innerHeight-116)/532,1.17);
  pass.style.transform='translate('+(innerWidth-300*scale)/2+'px,'+(innerHeight-532*scale)/2+'px) scale('+scale+')';
  pass.style.clipPath='none';
}
window.addEventListener('resize',placeStill);
function staticView(){
  still=true;ready=false;clearGift();body.dataset.static='1';stage.dataset.ready='still';
  canvas.hidden=true;
  [...keyBar.children].forEach((b,i)=>b.textContent=names[i]);
  $('#enterHint').textContent='轻触星盘开启';gateLayer.style.opacity='1';
  for(const el of [$('#enter'),$('#enterLayer .date'),$('#enterHint')])el.style.opacity='1';
  ready=true;change('gate');
}

const ray=new T.Raycaster();
function pick(x,y){
  ray.setFromCamera({x:2*x/viewport.w-1,y:1-2*y/viewport.h},camera);
  let hit=ray.intersectObjects(fans.filter(o=>o.visible),true)[0]?.object;
  while(hit&&!cards.includes(hit))hit=hit.parent;
  return cards.indexOf(hit);
}
canvas.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||mode!=='idle')return;
  hover=pick(e.clientX,e.clientY);canvas.style.cursor=hover>=0?'pointer':'';
});
canvas.addEventListener('pointerleave',()=>{hover=-1;canvas.style.cursor=''});
canvas.addEventListener('click',e=>{
  if(!ready||!['idle','preview'].includes(mode))return;
  const i=pick(e.clientX,e.clientY);if(i===-1)return;
  if(mode==='idle')choose(i);else if(selected===i)unseal();
});


// Card flight mesh preparation. No imports or material changes.
// Call once per fan, after adding any overlays and setting the child transforms
// for flight. The fan's own world transform is intentionally excluded.
const STEP = .522 / 32;
const EPS = 2e-7;
const prepared = new WeakSet();

function sliceGeometry(input, localToCard, T) {
  const src = input.attributes.position;
  if (!src || src.itemSize !== 3) throw new Error('Expected XYZ card positions');
  const vertexCount = src.count;
  // The full card hierarchy is rigid during flight. Fan scale and roll are
  // outside this transformation. Every mesh gets an independent buffer.
  const xyz = [], p = new T.Vector3();
  for (let i = 0; i < vertexCount; ++i) {
    p.fromBufferAttribute(src, i).applyMatrix4(localToCard);
    xyz.push(p.x, p.y, p.z);
  }
  const y = i => xyz[3 * i + 1];
  const index = input.index;
  const count = index ? index.count : vertexCount;
  const source = i => index ? index.getX(i) : i;
  const spans = new Uint32Array(count / 3 + 1);
  const indices = [], inserts = [];
  // Reuse shared split edges. Distinct vertices on UV/normal seams remain
  // distinct, even when they have identical positions.
  const edges = new Map();
  function split(a, b, plane, height) {
    if (a > b) { const k = a; a = b; b = k; }
    const key = a + '/' + b + '/' + plane;
    const existing = edges.get(key);
    if (existing !== undefined) return existing;
    const t = (height - y(a)) / (y(b) - y(a));
    const i = xyz.length / 3;
    const coordinate = k => xyz[a*3+k] * (1-t) + xyz[b*3+k]*t;
    xyz.push(coordinate(0), height, coordinate(2));
    inserts.push(a, b, t);
    edges.set(key, i);
    return i;
  }
  function emit(poly) {
    for (let k = 2; k < poly.length; ++k) indices.push(poly[0], poly[k-1], poly[k]);
  }
  for (let j = 0; j < count; j += 3) {
    spans[j/3] = indices.length;
    const ia = source(j), ib = source(j+1), ic = source(j+2);
    const lo = Math.min(y(ia), y(ib), y(ic)), hi = Math.max(y(ia), y(ib), y(ic));
    let plane = Math.floor((lo + EPS) / STEP) + 1;
    if (plane * STEP >= hi - EPS) {
      indices.push(ia, ib, ic);
      continue;
    }
    let poly = [ia, ib, ic];
    for (; plane * STEP < hi - EPS; ++plane) {
      const h = plane * STEP;
      const lower = [], upper = [];
      for (let k = 0; k < poly.length; ++k) {
        const a = poly[k], b = poly[(k+1)%poly.length];
        const da = y(a) - h, db = y(b) - h;
        if (da <= EPS) lower.push(a);
        if (da >= -EPS) upper.push(a);
        if ((da < -EPS && db > EPS) || (da > EPS && db < -EPS)) {
          const v = split(a, b, plane, h);
          lower.push(v); upper.push(v);
        }
      }
      emit(lower);
      poly = upper;
    }
    emit(poly);
  }
  spans[count/3] = indices.length;
  const size = xyz.length / 3;
  const out = new T.BufferGeometry();
  out.name = input.name;
  out.userData = {...input.userData};
  // Retain every source channel. Decode normalized packed components before
  // interpolating. Use doubles for the chained intersections before packing.
  for (const [name, a] of Object.entries(input.attributes)) {
    const n = a.itemSize, tmp = new Float64Array(size * n);
    const attr = a.isInterleavedBufferAttribute ? a.clone() : a;
    for (let i = 0; i < vertexCount; ++i)
      for (let k = 0; k < n; ++k) tmp[i*n+k] = attr.getComponent(i,k);
    for (let j = 0; j < inserts.length; j += 3) {
      const A = inserts[j]*n, B = inserts[j+1]*n, t = inserts[j+2];
      const dst = (vertexCount + j/3)*n;
      for (let k = 0; k < n; ++k) tmp[dst+k] = tmp[A+k]*(1-t) + tmp[B+k]*t;
    }
    if (name === 'normal' || name === 'tangent') {
      for (let i = vertexCount*n; i < tmp.length; i += n) {
        const len = Math.hypot(tmp[i],tmp[i+1],tmp[i+2]) || 1;
        tmp[i] /= len; tmp[i+1] /= len; tmp[i+2] /= len;
      }
    }
    const dest = new T.BufferAttribute(new attr.array.constructor(size*n), n, attr.normalized);
    dest.name = a.name;
    if (attr.gpuType != null) dest.gpuType = attr.gpuType;
    if (attr.usage != null) dest.setUsage(attr.usage);
    if (!attr.normalized) dest.array.set(tmp);
    else for (let i = 0; i < size; ++i)
      for (let k = 0; k < n; ++k) dest.setComponent(i,k,tmp[i*n+k]);
    out.setAttribute(name,dest);
  }
  out.setAttribute('cardCoord',new T.Float32BufferAttribute(xyz,3));
  const inverse = localToCard.clone().invert();
  for (const [name, axis] of [['axisY',new T.Vector3(0,1,0)],['axisZ',new T.Vector3(0,0,1)]]) {
    axis.transformDirection(inverse);
    const values = new Float32Array(size*3);
    for (let j = 0; j < size; ++j) axis.toArray(values, j*3);
    out.setAttribute(name,new T.BufferAttribute(values,3));
  }
  out.setIndex(indices);
  const mapIndex = i => spans[Math.min(count/3, Math.floor(i/3))];
  for (const g of input.groups) {
    const start = mapIndex(g.start);
    out.addGroup(start, mapIndex(g.start+g.count)-start, g.materialIndex);
  }
  const range = input.drawRange;
  out.setDrawRange(mapIndex(range.start), range.count === Infinity ? Infinity :
    mapIndex(range.start+range.count)-mapIndex(range.start));
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
}

export function prepareBend(root, THREE) {
  // Build local matrices downwards instead of inverting a near-zero fan scale.
  const stats = {meshes:0, verticesBefore:0, verticesAfter:0, trianglesBefore:0, trianglesAfter:0};
  function visit(node, localToCard) {
    if (node.isMesh && !prepared.has(node.geometry)) {
      const src = node.geometry;
      const geo = sliceGeometry(src, localToCard, THREE);
      node.userData.bendScale = new THREE.Vector3().setFromMatrixScale(localToCard).x;
      node.geometry = geo;
      prepared.add(geo);
      ++stats.meshes;
      stats.verticesBefore += src.attributes.position.count;
      stats.verticesAfter += geo.attributes.position.count;
      stats.trianglesBefore += (src.index?.count ?? src.attributes.position.count)/3;
      stats.trianglesAfter += geo.index.count/3;
    }
    for (const child of node.children) {
      if (child.matrixAutoUpdate) child.updateMatrix();
      visit(child, new THREE.Matrix4().multiplyMatrices(localToCard, child.matrix));
    }
  }
  visit(root, new THREE.Matrix4());
  return stats;
}


// The cut strips of every laminate share the same neutral axis. Bend in the
// undeformed coordinates of the closed card, including the relief and shadow.
const flexion=[{value:0},{value:0},{value:0}];
const bendHeader=`
attribute vec3 cardCoord;
attribute vec3 axisY;
attribute vec3 axisZ;
uniform float cardBend;
uniform float invScale;
vec3 curled(vec3 p){
  float y=cardCoord.y,z=cardCoord.z;
  float a=cardBend*y;
  float s=sin(a),c=cos(a);
  // Series form avoids division by zero when the card is at rest.
  float dy=y*a*a*(-.166666667+a*a*.00833333)-z*s;
  float dz=y*a*(.5-a*a*(.04166667-a*a*.00138889))+z*(c-1.);
  return p+(dy*axisY+dz*axisZ)*invScale;
}
vec3 curledNormal(vec3 n){
  float a=cardCoord.y*cardBend,s=sin(a),c=cos(a);
  float y=dot(n,axisY),z=dot(n,axisZ);
  return n+axisY*(y*(c-1.)-z*s)+axisZ*(y*s+z*(c-1.));
}
`;
// Use the original mesh buffers for every flat pose, including all idle,
// selection, flip and unsealing frames. Cache both sets once for replays.
const laminates=[],fronts=[],backs=[];
let usesBend=true;
function setFlightGeometry(flying){
  if(usesBend===flying)return;
  usesBend=flying;
  for(const {mesh,flat,curved} of laminates){
    const variant=flying?curved:flat;
    mesh.geometry=variant.geometry;
    mesh.material=variant.material;
    mesh.customDepthMaterial=variant.customDepthMaterial;
  }
}
function variantOf({geometry,material,customDepthMaterial}){
  return {geometry,material,customDepthMaterial};
}
function bindCard(o,index){
  fronts[index]=o.getObjectByName(names[index]+'_|_face');
  backs[index]=o.getObjectByName(names[index]+'_|_reverse');
  const sources=new Map();
  o.traverse(m=>{if(m.isMesh)sources.set(m,variantOf(m))});
  for(const m of ornament[index]){m.scale.setScalar(.758);m.position.z=-.046}
  cards[index].rotation.y=pi;
  prepareBend(o,T);
  const copies=new Map();
  function bendMaterial(m,scale,kind){
    const key=m.uuid+'-'+scale;
    if(copies.has(key))return copies.get(key);
    const mat=m.clone();
    if(kind==='paper')surface(mat);
    const previous=mat.onBeforeCompile;
    mat.onBeforeCompile=function(shader,gl){
      previous.call(this,shader,gl);
      shader.uniforms.cardBend=flexion[index];
      shader.uniforms.invScale={value:1/scale};
      shader.vertexShader=bendHeader+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed = curled(transformed);')
        .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=curledNormal(objectNormal);');
    };
    mat.customProgramCacheKey=()=>kind+'-flight-1';
    copies.set(key,mat);return mat;
  }
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  o.traverse(mesh=>{
    if(!mesh.isMesh)return;
    mesh.geometry.boundingSphere.radius+=.055;
    const s=mesh.userData.bendScale;
    // The printed front only appears after flight, when the sheet is flat.
    if(mesh!==art[index]){
      mesh.material=bendMaterial(mesh.material,s,'paper');
      mesh.customDepthMaterial=bendMaterial(depth,s,'shadow');
    }
    laminates.push({mesh,flat:sources.get(mesh),curved:variantOf(mesh)});
  });
}


// Timing keys contain position and derivative. The card accelerates through
// the arc, brakes near the slab and finishes the last short distance decisively.
function keysAt(p,keys){
  if(p<=keys[0][0])return keys[0][1];
  for(let i=1;i<keys.length;i++){
    const [x,y,s]=keys[i-1],[X,Y,S]=keys[i];
    if(p>X)continue;
    const h=X-x,u=(p-x)/h,v=1-u;
    return (1+2*u)*v*v*y+u*v*v*h*s+(1+2*v)*u*u*Y-u*u*v*h*S;
  }
  return keys[keys.length-1][1];
}
const flightKeys=[[0,0,.24],[.23,.105,.77],[.56,.54,1.94],[.8,.895,.91],[.94,.98,.29],[1,1,.42]];
const hoverKeys=[[0,0,.15],[.19,.29,2.37],[.57,1.043,.28],[.66,1.052,0],[.89,.995,0],[1,1,0]];
const pickKeys=[[0,0,0],[.11,-.021,0],[.48,.62,2.24],[.77,1.022,.11],[.81,1.024,0],[1,1,0]];
const turnKeys=[[0,0,0],[.20,.055,.56],[.51,.547,2.46],[.81,.989,.37],[.91,1.008,0],[1,1,0]];
const stopKeys=[[0,0,0],[.23,.094,.93],[.6,.78,1.54],[.88,.996,.13],[1,1,0]];
function curve(a,b,c,d,t){
  const s=1-t;return a*s*s*s+3*b*s*s*t+3*c*s*t*t+d*t*t*t;
}
function release(i){return .75+(2-i)*.23}
const flightTime=1.15;
const starNDC=new T.Vector2();
const contacts=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
const viewVector=new T.Vector3(),endView=new T.Vector3();
function landingX(i){return (i-1)*mix(.327,.35,ease(.47,1.05,camera.aspect))}
function sourcePosition(){
  const ar=camera.aspect;
  starNDC.set(-Math.min(.71,1.38/ar),.64-.036*ease(.9,1.8,ar));
}
// Project paths are authored in screen space for the same composition on narrow
// phones. Inverse projection restores depth and perspective of the solid meshes.
function approach(i,p,out){
  const s=keysAt(p,flightKeys),order=2-i;
  const x=landingX(i);
  const dest=endView.set(x,1.106,.531424).applyMatrix4(camera.matrixWorldInverse);
  const depth=-dest.z;
  dest.applyMatrix4(camera.projectionMatrix);
  const sx=starNDC.x,sy=starNDC.y;
  const X=curve(sx,sx+.25+.06*order,dest.x+.159-.049*order,dest.x,s);
  const Y=curve(sy,sy+.257-.154*order,.65-.105*order,dest.y,s);
  // Clear the front rim in depth before the descending edge passes its height.
  const reach=mix(.18*s+.82*s*s,1,ease(.698,.963,s));
  const d=1/mix(1/13.8,1/depth,reach);
  const f=camera.projectionMatrix.elements[5];
  return out.set(X*camera.aspect*d/f,Y*d/f,-d).applyMatrix4(camera.matrixWorld);
}
function movingCard(i,u,o,dt,ambient,t,gather,turn,focus,chosen,age){
  const b=base[i],side=i-1,departure=release(i);
  const arrival=departure+flightTime,after=u-arrival;
  const p=progress(departure,arrival,u),s=keysAt(p,flightKeys);
  const hoverStart=2.48+.036*Math.abs(side);
  const v=progress(hoverStart,3.45+.065*Math.abs(side),u);
  const lift=keysAt(v,hoverKeys),open=keysAt(progress(hoverStart+.115,3.54+.04*Math.abs(side),u),hoverKeys);
  const slow=t*[1.14,.97,1.08][i]+i*2.19;
  floatFocus[i]=mix(floatFocus[i],hover===i?1:0,1-Math.exp(-dt*10));
  const mouse=floatFocus[i]*ambient;
  const drift=.009*Math.sin(slow*.73)+.003*Math.sin(t*1.59+1.7*i);
  const rise=.014*Math.sin(slow)+.004*Math.sin(t*1.87+i*2.5);
  let x,y,z,rx,ry,rz,bend=0;
  if(after<0){
    approach(i,p,viewVector);x=viewVector.x;y=viewVector.y;z=viewVector.z;
    const bank=Math.sin(pi*s),releaseBank=1-ease(.63,.944,s);
    rx=mix(.18,-.67,ease(.12,.915,s))+.14*bank*releaseBank;
    ry=(.83+.16*side)*Math.sin(pi*(.16+.78*s))*releaseBank;
    rz=(-.94+.19*side+.99*Math.sin(pi*.92*s))*releaseBank;
    bend=(.98+.12*side)*Math.sin(pi*s)*Math.cos(3.28*s)*releaseBank;
  }else{
    // A slight, damped rebound after the lower edge reaches the ledge.
    const kick=after<.224?Math.sin(pi*after/.224)*Math.exp(-6.5*after):0;
    x=mix(landingX(i),b.x,open)+ambient*drift;
    y=mix(1.106,b.y+.015,lift)+.017*kick+ambient*rise+mouse*.025;
    const retreat=ease(.17,.93,v);
    z=mix(.531424,b.z,retreat)+.011*kick+.026*Math.sin(pi*v)+ambient*.006*Math.cos(slow*.84)+mouse*.028;
    rx=-.67*(1-ease(.135,.83,v))-.026*kick+.022*Math.sin(slow+.9)*ambient;
    ry=(.049*Math.sin(slow*.89+.3)+.015*side)*ambient+.055*side*mouse+side*.108*Math.sin(pi*open);
    rz=b.roll*open+.013*Math.cos(slow*.82)*ambient;
    bend=.26*kick-.214*Math.sin(pi*v)*Math.sin(pi*v);
  }
  const destX=chosen?0:(i<selected?-1:1)*(1.6+.38*Math.abs(i-selected));
  const curveLift=Math.sin(pi*clamp(gather,0,1));
  o.position.set(mix(x,destX,gather),mix(y,chosen?1.335:1.03,gather),mix(z,chosen?.2:-.39,gather));
  if(chosen){
    o.position.z+=.091*curveLift;
    o.position.x+=.046*curveLift*(side===0?.6:side);
    o.position.y+=.058*curveLift;
  }else if(focus)o.position.y+=.086*curveLift;
  o.rotation.set(mix(rx,0,gather),mix(ry,0,gather),mix(rz,chosen?0:side*.68,gather),'ZXY');
  cards[i].rotation.y=chosen?pi*(1-turn):pi;
  flexion[i].value=Math.abs(bend)<.00001?0:bend;
  o.visible=u>departure&&(chosen||gather<.999);
  o.scale.setScalar(.12+.88*ease(0,.22,p));
}


// One remote point of light, a short emission and three fading wakes.
// Geometry is allocated once and shared on replay.
let twinkle,particles,trailLight,particlePool=[],sparks;
const starFx={value:0},arrivalFx={value:0},pxRatio={value:1};
function buildDust(){
  twinkle=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,toneMapped:false,
    uniforms:{starFx,arrivalFx,ratio,center:{value:starNDC}},
    vertexShader:`uniform vec2 center;uniform float ratio;varying vec2 coord;
    void main(){
      coord=position.xy;
      vec2 span=vec2(.31*min(1.,.94/ratio),.31*min(1.,ratio/.94));
      gl_Position=vec4(center+coord*span,0.,1.);
    }`,
    fragmentShader:`uniform float starFx,arrivalFx;varying vec2 coord;
    void main(){
      vec2 q=coord;float r=length(q);
      float flash=starFx;
      vec2 p=abs(q)/(.117+.883*flash);
      vec2 d=abs(vec2(q.x-q.y,q.x+q.y))*.7071/(.083+.35*flash);
      float ray=exp(-min(p.x,p.y)*112.)*exp(-length(p)*3.28);
      float diag=exp(-min(d.x,d.y)*119.)*exp(-length(d)*5.);
      float haze=exp(-r*6.)*flash;
      float halo=exp(-abs(r-.27*flash)*55.)*.214*flash;
      float core=1.-smoothstep(.105,.46,pow(p.x,.56)+pow(p.y,.56));
      float shine=clamp(ray*1.79+diag+.86*haze+core,0.,1.);
      vec3 col=mix(vec3(.69,.414,.117),vec3(1.,.78,.298),clamp(.95*flash+.18*shine,0.,1.));
      float contour=exp(-abs(pow(p.x,.56)+pow(p.y,.56)-.427)*17.);
      col=mix(col,vec3(.85,.534,.091),flash*(.46*contour+.18));
      col=mix(col,vec3(1.,1.,.989),shine*flash);
      float alpha=arrivalFx*(halo+core+.32*contour+clamp(ray*2.2+diag*1.5+haze*.93,0.,1.))*(1.-smoothstep(.65,1.,r));
      gl_FragColor=vec4(col,clamp(alpha,0.,1.));
    }`
  }));
  twinkle.frustumCulled=false;twinkle.renderOrder=63;twinkle.visible=false;scene.add(twinkle);
  let seed=794;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<3;i++){
    for(let j=0;j<103;j++)particlePool.push({
      i,lag:(j/102)**1.31*.37-.064,angle:rnd()*pi*2,spread:.004+.093*rnd()**2,
      size:1.9+4.8*rnd()**2,hot:j%9===0,phase:rnd()*pi*2
    });
  }
  for(let j=0;j<63;j++)particlePool.push({
    i:-1,lag:rnd()*.117,angle:rnd()*pi*2,spread:.19+.75*rnd(),
    size:2.2+rnd()*4.2,hot:j%7===0,phase:rnd()*pi*2
  });
  sparks=new T.BufferGeometry();
  sparks.setAttribute('position',new T.BufferAttribute(new Float32Array(particlePool.length*3),3).setUsage(T.DynamicDrawUsage));
  sparks.setAttribute('spark',new T.BufferAttribute(new Float32Array(particlePool.length*3),3).setUsage(T.DynamicDrawUsage));
  particles=new T.Points(sparks,new T.ShaderMaterial({
    uniforms:{pxRatio},transparent:true,toneMapped:false,depthWrite:false,
    vertexShader:`uniform float pxRatio;attribute vec3 spark;varying vec2 style;
    void main(){
      style=spark.yz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_PointSize=spark.x*pxRatio;
    }`,
    fragmentShader:`varying vec2 style;
    void main(){
      vec2 p=abs(gl_PointCoord*2.-1.);float d=length(p);
      float ray=exp(-min(p.x,p.y)*17.)*exp(-d*2.75);
      float dotGlow=exp(-d*d*7.);
      float core=smoothstep(.54,.95,dotGlow);
      float a=(dotGlow+style.y*1.96*ray)*style.x;
      vec3 c=mix(vec3(.74,.417,.09),vec3(1.,.84,.39),dotGlow);
      c=mix(c,vec3(1.,1.,.963),core);
      gl_FragColor=vec4(c,clamp(a,0.,1.)*(1.-smoothstep(.74,.99,d)));
    }`
  }));
  particles.visible=false;particles.frustumCulled=false;particles.renderOrder=64;scene.add(particles);
  trailLight=Array.from({length:3},()=>{
    const lit={value:0};
    const o=new T.Mesh(new T.PlaneGeometry(.51,.11),new T.ShaderMaterial({
      uniforms:{lit},transparent:true,depthWrite:false,toneMapped:false,
      vertexShader:`varying vec2 v;
        void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float lit;varying vec2 v;
        void main(){float r=length(vec2(v.x,v.y*1.43));
          float a=exp(-r*9.8)+.65*exp(-abs(v.y)*68.)*exp(-abs(v.x)*5.);
          gl_FragColor=vec4(1.,.81+.18*a,.38+.57*a,lit*min(1.,a*1.9));}`
    }));
    o.renderOrder=65;o.visible=false;scene.add(o);return o;
  });
}
function dustAt(u){
  // The corner is dark until the curtain clears. The pulse peaks before emission.
  arrivalFx.value=ease(.525,.594,u)*(1-ease(1.34,1.95,u));
  starFx.value=ease(.527,.652,u)*(1-ease(.678,1.05,u));
  twinkle.visible=arrivalFx.value>.001;
  particles.visible=u>.688&&u<2.85;
  for(let i=0;i<3;i++){
    const h=u-release(i)-flightTime;
    const l=trailLight[i];
    l.visible=h>-.024&&h<.287;
    if(l.visible){
      l.position.set(landingX(i),.905,.697);
      l.material.uniforms.lit.value=ease(-.024,.027,h)*(1-ease(.028,.287,h));
      l.scale.x=.54+.84*progress(0,.22,h);
    }
  }
  if(!particles.visible)return;
  const pos=sparks.attributes.position,info=sparks.attributes.spark;
  let n=0;
  const pixel=Math.min(viewport.w,viewport.h);
  pxRatio.value=renderer.getPixelRatio()*clamp(pixel/715,.72,1.24);
  for(const q of particlePool){
    let opacity=0,bright=.76+.24*Math.sin(29*u+q.phase),p;
    if(q.i===-1){
      const h=u-.688-q.lag;
      if(h<=0||h>.83)continue;
      p=h/.83;
      const r=q.spread*(1-(1-p)**3);
      const f=camera.projectionMatrix.elements[5];
      const d=13.6-r*4.4;
      const x=starNDC.x+.18*r*(Math.cos(q.angle)+.66)*Math.min(1,1/camera.aspect);
      const y=starNDC.y+.14*r*Math.sin(q.angle)-.077*p*p;
      viewVector.set(x*d*camera.aspect/f,y*d/f,-d).applyMatrix4(camera.matrixWorld);
      opacity=ease(0,.065,p)*(1-ease(.27,.98,p));
    }else{
      const h=u-release(q.i)-q.lag;
      if(h<=0||h>flightTime+.08)continue;
      p=clamp(h/flightTime,0,1);
      approach(q.i,p,viewVector);
      const spread=q.spread*(.41+1.16*Math.sin(pi*p))*ease(0,.19,p);
      const a=q.angle+p*3.37+q.phase*.35;
      viewVector.x+=spread*Math.cos(a);
      viewVector.y+=spread*Math.sin(a)-q.lag*q.lag*.51;
      viewVector.z-=spread*.71+.07;
      opacity=ease(0,.064,p)*(1-ease(.74,.99,p))*(1-.62*Math.max(0,q.lag)/.37);
    }
    if(opacity<.004)continue;
    pos.setXYZ(n,viewVector.x,viewVector.y,viewVector.z);
    info.setXYZ(n,q.size*(q.hot?2.15:1)*(.755+.655*p),opacity*bright*(q.hot?1.38:1.21),q.hot?1:0);n++;
  }
  sparks.setDrawRange(0,n);pos.needsUpdate=true;info.needsUpdate=true;
}

function draw(now,dt){
  let age=Math.max(0,(now-since)/1000);
  if(duration[mode]&&(age>=duration[mode]||reduce.matches)){
    change({opening:'idle',picking:'preview',unsealing:'gift',returning:'idle'}[mode]);age=0;
  }
  const reveal=unlockTurn(now);const gate=mode==='gate',intro=mode==='opening',returning=mode==='returning';
  const focus=selected>=0, reduced=reduce.matches, t=elapsedWorld;
  const u=gate?0:intro?age:6;
  if(intro&&!playedFlight&&u>=.65){
    playedFlight=true;
    if(u<1.90)cueSound('playSacredDescent',u-.65);
  }
  const gather=mode==='picking'?keysAt(progress(0,1.095,age),pickKeys):returning?1-keysAt(progress(.14,1.08,age),stopKeys):focus?1:0;
  const turn=mode==='picking'?keysAt(progress(.174,1.135,age),turnKeys):returning?1-keysAt(progress(.065,.794,age),turnKeys):focus?1:0;
  const cam=mode==='picking'?keysAt(progress(.095,1.165,age),stopKeys):returning?1-keysAt(progress(.11,1.12,age),stopKeys):focus?1:0;
  const unwrap=mode==='unsealing'?progress(0,2.88,age):mode==='gift'?1:returning&&fromGift?1-ease(0,.41,age):0;
  const emblem=ease(.016,.53,unwrap),ar=camera.aspect;
  openingRadius.value=-.2+1.39*(unwrap*.52+.48*ease(.04,.98,unwrap));
  ratio.value=ar;time.value=t;focusGlow.value=clamp(gather,0,1);
  // A small frontal dolly follows the cards and arrests with the last contact.
  const narrow=clamp((1.25-ar)/.8,0,1);
  const rest=1.171-.158*narrow, y=mix(rest,1.315,cam);
  const normalTan=Math.max(.3375,(.6-.253*clamp((1.6-ar)/1.14,0,1))/ar);
  const topMargin=viewport.w<=700?viewport.controlEdge+8:62;
  const safeTan=.281/(.945*Math.max(.18,1-2*topMargin/viewport.h));
  const readTan=Math.max(.377,.187/ar,viewport.h<660&&ar<1.45?.42:0,ar<1.1?safeTan:0);
  const fov=mix(normalTan,readTan,cam);
  const push=.114*(1-ease(.77,2.39,u))-.018*ease(1.73,2.34,u)*(1-ease(2.38,2.99,u));
  camera.position.set(0,mix(rest+.335*narrow,1.315,cam),mix(2.09+push,1.15,cam));
  camera.lookAt(0,y,.2*cam);camera.fov=2*T.MathUtils.radToDeg(Math.atan(fov));
  camera.updateProjectionMatrix();
  if(mode==='gift'){
    const lift=keyboardShift();
    if(lift){camera.projectionMatrix.elements[9]-=2*lift/viewport.h;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()}
  }
  camera.updateMatrixWorld();
  if(!viewport.placed&&gather===0&&u>=3){
    const cue=$('#cue');
    const middle=temp.set(0,.846,.748).project(camera);
    const yy=(1-middle.y)*viewport.h/2;
    cue.style.top=(ar>.84?yy:viewport.h*.792)+'px';
    cue.style.bottom='auto';cue.style.transform='translate(-50%,-50%)';
    viewport.placed=true;
  }
  const descend=keysAt(progress(.085,1.12,u),stopKeys);
  part.value=keysAt(progress(.025,1.02,u),stopKeys);
  curtain.visible=part.value<1;
  const breath=.5+.5*Math.sin(t*1.37);
  shine.value=gate?.05+.08*breath:intro?.58*ease(0,.17,u)*(1-ease(.17,.495,u)):0;
  burst.value=0;
  glow.visible=shine.value>.001||burst.value>.001;
  if(!gateLayer.hidden){
    gateLayer.style.opacity=1-ease(.015,.296,u);
    $('#rays').setAttribute('transform','scale('+(1+breath*.046+ease(0,.293,u)*1.25)+')');
  }
  // The actual astrolabe is the entry control. Rotate its normal onto the table, keeping X centred.
  const angle=Math.atan2(.335*narrow,2.09+push);
  const r=Math.hypot(.335*narrow,2.09+push);
  const fit=(gateSize/viewport.h)*2*normalTan*r/1.30;
  astrolabe.rotation.x=(1-descend)*(pi*.5-angle);
  astrolabe.scale.setScalar(mix(fit,1,descend));
  astrolabe.position.set(0,mix(rest,.9,descend)+.073*Math.sin(pi*descend)-.93*gather,0);
  table.position.y=-.61*(1-ease(.49,1.12,u))-.93*gather;
  table.visible=!gate&&gather<.999;astrolabe.visible=gather<.999;
  footprint.visible=ar<1&&table.visible;footprint.position.y=table.position.y-.0008;
  dial.rotation.y=alignment[0]-.069*t+.24*(1-ease(.07,1.12,u));
  needle.rotation.y=alignment[1]+.111*t-.29*(1-ease(.07,1.12,u));
  temp.set(0,astrolabe.position.y,0).project(camera);
  glow.material.uniforms.source.value.set(.5,temp.y*.5+.5);
  sun.intensity=3.28+.14*Math.sin(t*.45)+shine.value*.75;
  rim.intensity=1.12+.14*Math.cos(t*.56);
  sourcePosition();
  dustAt(u);
  setFlightGeometry(intro);
  const ambient=reduced?0:ease(3.13,3.62,u)*(1-clamp(gather,0,1));
  for(let i=0;i<3;i++){
    const chosen=selected===i;
    movingCard(i,u,fans[i],dt,ambient,t,gather,turn,focus,chosen,age);
    // Draw both reliefs through the edge-on flip; omit the hidden face at rest.
    if(chosen&&reveal>0){
      const a=ease(.06,.97,reveal),k=Math.sin(pi*a);
      cards[i].rotation.y=2*pi*a;
      fans[i].rotation.x+=.095*k;fans[i].rotation.z-=.058*Math.sin(2*pi*a);
      fans[i].position.z+=.057*k;
      fans[i].position.y+=.012*k;
    }
    fronts[i].visible=intro||(chosen&&turn>.16);
    backs[i].visible=!chosen||turn<.84||reveal>0;
    art[i].visible=chosen&&turn>.43&&unwrap<.999;
    const press=chosen?emblem:0;
    for(const m of ornament[i]){
      m.scale.setScalar(mix(.758,.393,press));
      m.position.z=mix(-.046,-.164,press);
    }
  }
  if(!pass.hidden)movePass(openingRadius.value);
  // Shadow maps follow the same presentation clock as moving geometry.
  renderer.shadowMap.needsUpdate=true;
  renderer.render(scene,camera);
}

// Present at most once per vsync with a common 60 Hz deadline across every scene.
const step=1000/60;
let qSamples=0,qStart=0,quality=1;
let sampleMode='',sampleFrames=0,sampleStart=0;
// Local timing of completed render calls. No readback or network reporting.
function samplePresentation(ts){
  if(sampleMode!==mode){sampleMode=mode;sampleFrames=0;sampleStart=ts;return}
  sampleFrames++;
  if(ts-sampleStart>=960){
    stage.dataset.renderHz=(1000*sampleFrames/(ts-sampleStart)).toFixed(1);
    stage.dataset.phase=mode;
    sampleFrames=0;sampleStart=ts;
  }
}
function requestDraw(){if(still)return;
  if(!frame&&ready&&!document.hidden)frame=requestAnimationFrame(animate);
}
function animate(now){
  frame=0;if(still||!ready||document.hidden)return;
  const gap=last<0?step:now-last;
  if(!reduce.matches&&(now+1.15<due||gap<10)){requestDraw();return}
  due=(last<0||gap>25||now-due>=step?now:due)+step;
  last=now;
  const dt=clamp(gap/1000,0,.12);
  if(!reduce.matches)elapsedWorld+=dt;
  draw(now,dt);samplePresentation(now);
  if(!reduce.matches){
    if(mode!=='idle'||gap>160){qStart=now;qSamples=0}
    else if(!qStart){qStart=now}
    else if(++qSamples&&now-qStart>=2400){
      const fps=qSamples*1000/(now-qStart);
      if(fps<48&&quality>.73){quality=Math.max(.72,quality*.866);sizeCanvas()}
      qSamples=0;qStart=now;
    }
    requestDraw();
  }
}
function sizeCanvas(){
  const {w,h}=viewport;
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2450000/(w*h)))*quality);
  renderer.setSize(w,h,false);
}
function resize(){if(still)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!ready||!w||!h)return;
  viewport={w,h,controlEdge:Math.max($("#step").getBoundingClientRect().bottom,$("#soundToggle").getBoundingClientRect().bottom)};camera.aspect=w/h;quality=1;qStart=qSamples=0;
  gateSize=Math.min(304,w*.505,h*.345);
  body.style.setProperty('--diameter',gateSize+'px');
  sizeCanvas();requestDraw();
}
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(frame);frame=0}
  else{last=-1;due=0;qStart=qSamples=0;sampleMode="";requestDraw()}
});
reduce.addEventListener('change',()=>{requestDraw()});

function fallback(){staticView()}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
async function start(){
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1;
  Object.assign(renderer.shadowMap,{enabled:true,type:T.PCFSoftShadowMap,autoUpdate:false,needsUpdate:true});
  const file=new GLTFLoader().parseAsync(decode64(document.getElementById('model64').textContent).buffer,'');
  lighting();[model]=await Promise.all([file.then(g=>g.scene),document.fonts.load('24px Cinzel').catch(()=>null)]);
  const get=n=>model.getObjectByName(n);
  cards=names.map(n=>get(n+'_|_flip'));
  table=get('Table');astrolabe=get('Astrolabe');fans=cards.map(c=>c.parent);
  base=fans.map(o=>({x:o.position.x,y:o.position.y,z:o.position.z,roll:o.rotation.z}));
  ornament=names.map(n=>get(n+'_|_face').children.filter(o=>!o.name.includes('foil_line')));
  dial=get('DialRete');needle=get('DialAlidade');
  alignment=[dial.rotation.y,needle.rotation.y];
  const materials=new Set();
  model.traverse(o=>{if(o.isMesh){
    o.castShadow=o.receiveShadow=true;materials.add(o.material);
    for(const key of ['map','normalMap','roughnessMap'])if(o.material[key])o.material[key].anisotropy=4;
  }});
  materials.forEach(surface);
  for(const group of [astrolabe,...fans])group.traverse(o=>{if(o.isMesh)o.renderOrder=20});
  art=names.map((n,i)=>{const o=frontOverlay(i);get(n+'_|_face').add(o);return o});
  fans.forEach(bindCard);
  buildDust();scene.add(model);ready=true;resize();
  renderer.compile(scene,camera);
  setFlightGeometry(false);renderer.compile(scene,camera);
  stage.dataset.ready='webgl';stage.dataset.flipped='7';
  $('#enterHint').textContent='轻触星盘开启';$('#enter').disabled=false;
  requestDraw();
}
start().catch(()=>fallback());

