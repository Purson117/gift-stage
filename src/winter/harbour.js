// All distances below are metres in the miniature. The quays carry the
// launch sites, the light sources and the stars. No canvas-space fireworks.
function harbour11(scene){
 const bank=scene.getObjectByName('Quays');
 const CAP=42000, geo=new T.BufferGeometry();
 const pos=new Float32Array(CAP*3), light=new Float32Array(CAP*3), size=new Float32Array(CAP);
 for(const [key,buf,n] of [['position',pos,3],['tint',light,3],['widthMM',size,1]]){
   geo.setAttribute(key,new T.BufferAttribute(buf,n).setUsage(T.DynamicDrawUsage))
 }
 const focal={value:1};
 const material=new T.ShaderMaterial({
   uniforms:{pxMM:focal},
   transparent:true,depthTest:true,depthWrite:false,blending:T.CustomBlending,
   blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
   vertexShader:`
    uniform float pxMM;
    attribute vec3 tint;
    attribute float widthMM;
    varying vec3 flux;
    void main(){
     vec4 q=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*q;
     float d=pxMM*widthMM/max(.08,-q.z);
     flux=tint*min(1.,d*.56+.28);
     gl_PointSize=clamp(d,1.55,230.);
    }`,
   fragmentShader:`
    varying vec3 flux;
    void main(){
     vec2 uv=gl_PointCoord*2.-1.;
     float r2=dot(uv,uv);
     if(r2>1.)discard;
     float kernel=exp(-r2*4.8)*(1.-r2);
     vec3 ray=flux*kernel;
     gl_FragColor=vec4(ray,clamp(max(max(ray.r,ray.g),ray.b)*.52,0.,1.));
    }`
 });
 const sparks=new T.Points(geo,material);
 sparks.name='Harbour | ascending comets and fireworks';
 sparks.frustumCulled=false;sparks.renderOrder=21;sparks.visible=false;
 bank.add(sparks);
 const lamp=[-1,1].map(s=>{
   const l=new T.PointLight(0xffbd72,0,.48,2);
   bank.add(l);l.position.set(.014*s,.022,.061);return l
 });
 const bounce=new T.DirectionalLight(0xffd29b,.12);bounce.position.set(0,.29,.52);scene.add(bounce);
 const gold=[1,.615,.207],ivory=[1,.854,.539],coral=[1,.285,.225],ice=[.46,.78,1],champagne=[1,.742,.39];
 const hot=[1,.92,.68];
 const rnd=stream10(20271231),period=10.6;
 const plan=[
  // Detonation, bank, ascent, size, tint, height, shape
  [0,-1,.92,1,gold,1,0],[.205,1,.98,.96,coral,.86,1],
  [1.75,1,.87,.60,ivory,1.18,2],[2.12,-1,.9,.61,ice,.69,1],
  [3.32,1,1.07,.84,champagne,1.03,0],[4.31,-1,1.05,.8,coral,.82,2],
  [5.76,1,1.08,.71,ice,.75,1],[6.23,-1,1.08,.83,ivory,1.1,0],
  [7.8,1,1,.88,gold,.97,2],[8.98,-1,.94,.62,champagne,.71,1]
 ];
 const displays=plan.map(([beat,sign,span,gain,tint,alt,style],index)=>{
   const count=Math.floor(120+104*gain);
   const threads=[];
   for(let i=0;i<count;i++){
    // Even coverage of a sphere plus a smaller, warm inner peony.
    const a=i*2.39996323+(rnd()-.5)*.05,depth=1-2*(i+.5)/count;
    const inner=i%5===1,warp=Math.sqrt(1-depth*depth);
    const speed=(inner?.43:.85)+rnd()*(inner?.18:.22);
    const len=.98+rnd()*.92+(style===0?.49:0);
    const dir=inner?ivory:i%11===0?hot:tint;
    threads.push({x:Math.cos(a)*warp*speed,y:Math.sin(a)*warp*speed,z:depth*speed,
     life:len,delay:rnd()*.05,br:.55+rnd()*.72,dir,
     duration:(.19+rnd()*.29)*(style===0?1.23:style===2?.73:1),
     mass:.78+rnd()*.5,seed:rnd()*6.28,thick:.78+rnd()*.78})
   }
   return {beat,sign,span,gain,tint,alt,style,threads,index}
 });
 const grit=Array.from({length:166},()=>[rnd(),rnd()-.5,rnd()-.5,rnd(),rnd()]);
 const glow=[];
 let count=0,intensity=1,energy=0,visible=[],gain=1;
 function dot(x,y,z,d,c,p){
   if(p<.002||count>=CAP)return;
   const j=count*3,k=p*intensity;
   pos[j]=x;pos[j+1]=y;pos[j+2]=z;
   light[j]=c[0]*k;light[j+1]=c[1]*k;light[j+2]=c[2]*k;
   size[count++]=d
 }
 function flare(x,y,z,d,c,k){
   dot(x,y,z,d*1.5,c,k*.119);dot(x,y,z,d*.61,c,k*.32);
   dot(x,y,z,d*.21,ivory,k*.82);dot(x,y,z,d*.077,hot,k*2.3)
 }
 // Reserve a pair of volumes outside the dial, adapting to the actual
 // available sky. Positions never depend on the user's current orbit.
 function setVolumes(){
  const tall=smooth(h/z,1.13,1.56);
  const width=w/z,wide=smooth(width,.82,1.5);
  const topSpace=clamp(.413*(h/z)*.473-.161,.023,.168);
  for(const b of displays){
    const s=b.sign;
    const outer=Math.min(.295, .118+.103*wide+.045*clamp(width-1.5,0,1.5));
    const x=outer*(1-tall)+tall*.077;
    const rad=T.MathUtils.lerp(.042+wide*.049,Math.min(.069,topSpace*.53),tall);
    const y=T.MathUtils.lerp(.121+.015*wide,.179+topSpace*.48,tall);
    b.x0=s*(city?.0145:.0138);b.y0=.0048;b.z0=city?.066:.061;
    b.x1=s*(x+(b.gain<.66?(b.alt>1?-.047:.027):0)*(wide+.46*tall));
    b.y1=y+(b.alt-1)*(.153-.045*tall);
    b.z1=.034+.007*Math.sin(2.12*b.index);
    b.bend=tall*.059-(1-tall)*.174*Math.abs(b.x1-b.x0);b.uplift=.24*(1-tall);
    b.r=rad*b.gain;
  }
 }
 // A ballistic rise: accelerating spread, diminishing vertical speed.
 const p=new T.Vector3();
 function path(b,u){
   u=u*(1+b.uplift*(1-u));
   const a=4*u*(1-u);
   return p.set(b.x0+(b.x1-b.x0)*u+b.sign*b.bend*a,
    b.y0+(b.y1-b.y0)*u*(1.93-.93*u),b.z0+(b.z1-b.z0)*u+.011*a)
 }
 let power=[0,0];
 function illuminate(b,x,y,z,k,c){
  const n=b.sign>0?1:0;
  if(power[n]>=k)return;
  power[n]=k;
  const l=lamp[n];l.position.set(x,y,z);l.intensity=k*intensity;
  l.color.setRGB(c[0],c[1],c[2])
 }
 function comet(b,t){
   const a=t+b.span;
   const gate=smooth(a,-.22,.015)*(1-smooth(a,.08,.72));
   const {x0,y0,z0,span}=b;
   if(gate>0){
     flare(x0,y0+.002,z0,49,gold,gate*1.18);
     illuminate(b,x0,y0+.016,z0+.004,.0027*gate,champagne);
     // The glimmer on the water stays inside the tray.
     for(let j=0;j<16;j++)dot(x0*.76+.0018*Math.sin(j*11),.0016,z0-.01+j*.00135,2.15,ivory,gate*(.78-.037*j))
   }
   // A brief fountain, still rooted in the two quays after the comet departs.
   if(a>-.12&&a<.89){
    for(let i=0;i<87;i++){
     const [birth,dx,dz,rate,m]=grit[i],age=a+.12-birth*.42;
     if(age<=0)continue;
     const r=age*(.095+.134*rate)-age*age*.417;
     if(r<=0)continue;
     const X=x0+.089*age*dx+b.sign*.013*age,Y=y0+r,Z=z0+age*dz*.058;
     const fade=(1-smooth(age,.04,.50))*(1-birth*.73);
     dot(X,Y,Z,1.35+1.65*m,ivory,fade*1.51);
     dot(X,Y,Z,4.56,gold,.53*fade)
    }
   }
   if(a<=0)return;
   // The head and the exhaust use one path, including the instant of the burst.
   const fade=1-smooth(t,0,.32);
   if(t<=0){
    const {x,y,z}=path(b,a/span);
    flare(x,y,z,31,champagne,1.31);
    dot(x,y,z,4.4,hot,2.5);
    illuminate(b,x,y+.007,z+.007,.0015+.012*Math.min(a,.82),gold);
   }
   if(fade>0){
    const L=Math.min(.64,a),N=126;
    for(let j=0;j<N;j++){
     const lag=j/(N-1)*L, u=(a-lag)/span;
     if(u<0||u>1)continue;
     const {x,y,z}=path(b,u);
     const amp=Math.exp(-4.28*lag)*fade;
     dot(x,y-.007*lag*lag,z,2.72+lag*1.24,ivory,1.01*amp);
     if(j%2===0)dot(x,y-.007*lag*lag,z,10.2,gold,.23*amp)
    }
   }
   for(const [f,r,s,hue,m] of grit){
    const lag=f*.82, u=(a-lag)/span;
    if(u<0||u>1)continue;
    const {x,y,z}=path(b,u);
    const v=(1-f)**1.42;
    dot(x+lag*r*.054,y+lag*s*.052-.041*lag*lag,z+lag*r*.02,1.4+1.7*m,hue<.66?gold:hot,v*(.4+m)*1.5);
    if(m>.84)dot(x+lag*r*.054,y+lag*s*.052-.041*lag*lag,z+lag*r*.02,6.2,gold,v*.17)
   }
 }
 function burst(b,t){
   const {x1:X,y1:Y,z1:Z,tint:c,r:R,style}=b;
   const pulse=.97*Math.exp(-t*5.7)+.19*(1-smooth(t,.18,1.43));
   flare(X,Y,Z,R*1200,c,pulse*.88);
   dot(X,Y,Z,R*2700,c,.174*(1-smooth(t,.21,1.79)));
   illuminate(b,X,Y,Z+.032,(.083*b.gain+.012)*pulse,c);
   energy+=pulse*b.gain;
   // Send the glow of the current shell into the river haze. Its location
   // follows the actual burst, including manual orbit and portrait crops.
   p.set(X,Y,Z).applyMatrix4(bank.matrixWorld).project(rig.cam);
   glow.push([(p.x+1)*w*.5,(1-p.y)*h*.5,b.tint,b.gain*pulse*intensity]);
   const air=style===1?3.14:2.63;
   for(const a of b.threads){
    const s=t-a.delay;
    if(s<0||s>a.life)continue;
    const f=s/a.life;
    const tail=(1-smooth(f,.47,1))*(.46+.54*smooth(s,.006,.17))*a.br;
    const glint=1+(.36*Math.sin(28*s+a.seed)+.34*Math.sin(47*s+a.seed*3))*smooth(s,.36,.86);
    const k=tail*glint;
    const grav=(style===0?.244:.167)*a.mass;
    const far=1-Math.exp(-air*s);
    const vx=a.x*R,vy=a.y*R,vz=a.z*R;
    const x=X+vx*far+R*.061*s*s,y=Y+vy*far-grav*R*s*s,z=Z+vz*far;
    const color=f>.76?champagne:a.dir;
    dot(x,y,z,2.12*a.thick+1.22,color,1.54*k);
    dot(x,y,z,6.6*a.thick,color,.32*k);
    if(a.seed>4.2)dot(x,y,z,10.8*a.thick,color,.15*k);
    const span=Math.min(s,a.duration);
    const N=style===2?16:24;
    for(let j=1;j<=N;j++){
     const q=j/N,old=s-q*span;
     const d=1-Math.exp(-air*old),lag=q*span;
     const yOld=Y+vy*d-grav*R*(old*old+.65*lag*lag);
     const flicker=style===2||f>.58?.58+.43*Math.sin(j*12.97+a.seed*8+s*10):.9;
     dot(X+vx*d+R*.061*old*old,yOld,Z+vz*d,(1.57+1.13*a.thick)*(1-q*.38),color,tail*flicker*(1-q)*.91)
    }
    if(a.seed>4.7&&s>.37){
     const lag=s-.37;
     for(let i=0;i<3;i++){
      const shift=a.seed*7.31+i*2.094;
      dot(x+Math.sin(shift)*lag*.007,y+Math.cos(shift)*lag*.007-.009*lag*lag,z,2.17,ivory,k*(.54+.47*Math.sin(lag*24+shift)))
     }
    }
   }
 }
 function hide(){
  glow.length=0;
  for(const l of lamp)l.intensity=0;
  sparks.visible=false;visible.length=0;count=0;gain=1;bounce.intensity=.12
 }
 function paint(sec,quiet,immediate,fade14=1){
  if(sec<-1.2){hide();return}
  glow.length=0;setVolumes();count=0;energy=0;visible.length=0;
  gain=T.MathUtils.lerp(gain,quiet?.27:1,immediate?1:1-Math.exp(-6*dt));intensity=gain*fade14;
  power.fill(0);for(const l of lamp)l.intensity=0;
  for(const b of displays){
    let t=sec-b.beat;
    if(t<-b.span-.22)continue;
    if(t>=period-b.span-.22)t-=period*Math.floor((t+b.span+.22)/period);
    if(t>2.6||fade14<1&&t+b.span<age)continue;
    if(t<.89)comet(b,t);
    if(t>=0)burst(b,t);
    visible.push([b.index,Math.round(t*1000)])
  }
  bounce.intensity=.115+.32*intensity*energy;
  sparks.visible=count>0;
  focal.value=canvas.height*.0005*rig.cam.projectionMatrix.elements[5];
  geo.setDrawRange(0,count);
  for(const attrib of Object.values(geo.attributes)){
   attrib.clearUpdateRanges();attrib.addUpdateRange(0,count*attrib.itemSize);attrib.needsUpdate=true
  }
 }
 function probe(){
  const a=displays[0];
  return {parent:sparks.parent.name,quay:bank.position.y,source:[a.x0,a.y0,a.z0],end:[a.x1,a.y1,a.z1],count,visible,level:gain}
 }
 return {hide,paint,probe,glow}
}
