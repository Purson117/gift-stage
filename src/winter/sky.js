// The embankment stays sharp in world space. Draw the moving mist and water on a lighter layer.
function riverNight(){
 const sky=$('#night'),air=$('#air'),g=sky.getContext('2d'),ctx=air.getContext('2d');
 let base,S,D,lights=[],last=-9999,where=-1;
 const gold='255,186,90',rose='255,99,122',ice='145,203,255',pearl='255,232,180';
 const rgba=(c,a)=>'rgba('+c+','+clamp(a,0,1)+')';
 function glow(g,x,y,r,c,a){
  if(a<.003)return;
  wash(g,x,y,r,[[0,rgba(c,a)],[.13,rgba(c,a*.68)],[.48,rgba(c,a*.2)],[1,rgba(c,0)]])
 }
 function resize(){
  S=Math.min(w,h);D=Math.min(devicePixelRatio||1,2,Math.sqrt(2500000/(w*h)));
  for(const c of [sky,air]){
    const scale=c===sky?D:Math.min(1.2,D,Math.sqrt(880000/(w*h)));
    c.width=Math.ceil(w*scale);c.height=Math.ceil(h*scale);c.getContext('2d').setTransform(scale,0,0,scale,0,0)
  }
  base=h*(h>w?.572:.602);where=city;last=-9999;
  const rnd=stream10(15591+city),bg=g.createLinearGradient(0,0,0,h);
  for(const p of [[0,'#05091e'],[.18,'#0c1837'],[.39,'#223860'],[.537,'#454367'],[.6,'#884e46'],[.65,'#1d2744'],[1,'#070c20']])bg.addColorStop(...p);
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='lighter';
  for(const side of [.315,.68])glow(g,w*side,base,S*.41,side<.5?'174,61,43':'101,58,108',.55);
  for(let i=0;i<w*h/2050;i++){
   const x=rnd()*w,y=rnd()*base*.88,u=rnd()**6;
   g.fillStyle=rgba(i%3?ice:pearl,(.16+.59*rnd())*(1-.46*y/base));
   g.beginPath();g.arc(x,y,.23+u*.89,0,TAU);g.fill();
   if(u>.89){glow(g,x,y,5.6,pearl,.27);g.fillRect(x-.25,y-2.6,.5,5.2)}
  }
  lights=[];
  for(let j=0;j<3;j++){
   let x=-4;
   while(x<w){
    const W=(.005+.026*rnd())*S, tall=rnd()**3,
     H=S*(.048+.12*tall)*(1-.24*j)*(.8+.2*Math.sin(x/S*14)),y=base-H;
    g.globalCompositeOperation='source-over';
    g.fillStyle=['#433d5b','#282945','#0f1934'][j];
    g.fillRect(x,y,W,H+.5);
    if(tall>.46&&city){g.fillRect(x+W*.15,y-H*.064,W*.7,H*.08);g.fillRect(x+W*.46,y-H*.18,1,H*.18);g.fillStyle='#ff9565';g.fillRect(x+W*.46,y-H*.18,1,1)}
    else if(!city&&rnd()<.55){g.beginPath();g.moveTo(x,y+.5);g.lineTo(x+W*.5,y-W*.75);g.lineTo(x+W,y+.5);g.fill()}
    g.globalCompositeOperation='lighter';
    for(let a=x+1.8;a<x+W-1;a+=3.15)for(let v=y+2;v<base;v+=3.89){
     if(rnd()>.36)continue;
     g.fillStyle=rgba(rnd()<.75?gold:ice,.16+.6*rnd());g.fillRect(a,v,.6+rnd()*.99,.65+rnd()*.91)
    }
    x+=W+1+3*rnd()
   }
  }
  g.globalCompositeOperation='source-over';
  const sea=g.createLinearGradient(0,base,0,h);
  sea.addColorStop(0,'#273050');sea.addColorStop(.3,'#101e40');sea.addColorStop(1,'#04081a');
  g.fillStyle=sea;g.fillRect(0,base,w,h-base);
  g.globalCompositeOperation='lighter';
  for(let i=0;i<w/4;i++){
   const x=rnd()*w,sh=rnd(),c=rnd()<.25?ice:rnd()<.23?rose:gold;
   const y=base-1.6-rnd()*3;
   g.fillStyle=rgba(c,.6);g.fillRect(x,y,.85+1.45*sh,1.13);
   glow(g,x,y,3+sh*8,c,.12+sh*.28);
   if(sh>.81){glow(g,x,y,14,c,.25);lights.push([x,y,c,rnd()])}
   for(let q=0;q<52;q++){
    const z=rnd()**2,dx=x+(rnd()-.5)*(.01+z*.047)*S;
    g.fillStyle=rgba(c,(1-z)**1.45*(.12+.46*sh)*rnd());
    g.fillRect(dx,base+z*S*sh*.38,(.4+rnd()*3)*(1+z*2),.45+z*.64)
   }
  }
  g.globalCompositeOperation='source-over';
  const veil=g.createLinearGradient(0,0,0,h);
  for(const [at,intensity] of [[0,.0],[.34,.12],[base/h,.59],[.79,.33],[1,.05]])veil.addColorStop(at,'rgba(6,16,43,'+intensity+')');
  g.fillStyle=veil;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='lighter';
  glow(g,w*.5-.24*z,base-.20*z,.47*z,'255,159,88',.37);
  glow(g,w*.5+.22*z,base-.24*z,.45*z,'100,178,255',.23);
  g.globalCompositeOperation='source-over';
 }
 // A pair of riverbank lamps. The width grows with distance, and the
 // scatter fades into the sky. Cache the entire cone, not the motion.
 function lamp(c){
   const pad=document.createElement('canvas');pad.width=240;pad.height=680;
   const q=pad.getContext('2d');
   for(let j=0;j<680;j++){
     const t=1-j/680,width=2+116*t,amp=Math.pow(1-t,1.65)*(.68+.32*Math.cos(4*t));
     const across=q.createLinearGradient(120-width,0,120+width,0);
     for(const [k,v] of [[0,0],[.14,.12],[.29,.55],[.44,.91],[.5,1],[.56,.91],[.71,.55],[.86,.12],[1,0]])across.addColorStop(k,rgba(c,v*amp));
     q.fillStyle=across;q.fillRect(120-width,j,2*width,1)
   }
   return pad
 }
 const warm='255,175,96',blue='123,183,255',mists=[lamp(warm),lamp(blue)];
 function shaft(i,x,y,length,a,alpha){
   ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.rotate(a);
   ctx.drawImage(mists[i],-length*.161,-length,.322*length,length);
   ctx.restore()
 }
 function waves(x,y,c,t,power){
   if(power<.01)return;
   ctx.save();ctx.translate(x,y);ctx.scale(.24,1);
   glow(ctx,0,.045*S,S*.216,c,power*.22);ctx.restore();
   for(let i=0;i<44;i++){
     const u=(i+1)/44,phase=i*13.73+t*(1.53+.55*Math.sin(i*1.2));
     const y1=y+S*(u*.265+.003*Math.sin(phase));
     const dx=(.005+.052*u)*S*(.77*Math.sin(8.42*i)+.32*Math.cos(phase));
     const len=S*(.002+.018*u)*(.72+.65*Math.cos(phase+i));
     ctx.fillStyle=rgba(c,(1-u)*power*(.14+.43*Math.pow(.5+.5*Math.cos(phase*1.35),2)));
     ctx.fillRect(x+dx-len*.5,y1,Math.max(1,len),.7+u*.91)
   }
 }
 let calm=1;
 const previous=document.createElement('canvas');
 let blendTime=-5;
 function light(t,flashes=[],target=1){
   if(where!==city){
     if(mode==='leafing'&&!hold10&&!reduce.matches){
       previous.width=sky.width;previous.height=sky.height;
       previous.getContext('2d').drawImage(sky,0,0);blendTime=t
     }else blendTime=-5;
     resize()
   }
   const step=Math.floor(t*60);
   if(step===last&&!hold10&&!reduce.matches)return;
   last=step;calm=reduce.matches||hold10?target:calm+(target-calm)*(1-Math.exp(-3.9*dt));
   ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
   if(blendTime>0&&t>=blendTime&&t<blendTime+.54&&mode==='leafing'){
     ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1-smooth(t-blendTime,0,.54);
     ctx.drawImage(previous,0,0,w,h);ctx.restore()
   }
   const {sin,cos}=Math;
   const still=reduce.matches||plain12;
   if(still)t=0;
   if(!plain12){
     const tall=smooth(h/w,1,1.69);
     for(let i=0;i<2;i++){
       const side=i?1:-1,c=i?blue:warm,theta=t*.62+i*2.23;
       const x=w*.5+side*Math.min((.416+.034*tall)*w,z*(.452-.109*tall)),y=base-.008*S;
       const y0=y-.26*S;
       const energy=.78+.17*cos(theta*1.81)+.05*sin(t*.83);
       const beam=side*(-.19+.101*tall+(.49-.317*tall)*sin(theta)+(.12-.071*tall)*sin(.86*t+i));
       const high=h*(.63+.46*tall);
       glow(ctx,x+sin(beam)*.22*h,y0,.35*h,c,.139*calm*energy);
       if(tall>0){
         // Keep the upper shaft visible above the open lid on narrow screens.
         glow(ctx,x+sin(beam)*.40*h,y-.40*h,.41*S,c,.18*tall*calm*energy);
       }
       shaft(i,x,y,high,beam,.48*calm*energy);
       shaft(i,x,y,high*.82,beam+side*(.19+.09*sin(t*.75))*(1-.59*tall),.24*calm*energy);
       glow(ctx,x,y,.087*S,c,.52*calm*energy);
       glow(ctx,x,y,.011*S,pearl,.77*calm*energy);
       waves(x,base,c,t+i,energy*calm*.83)
     }
     for(const [x,y,rgb,gain] of flashes){
       const c=rgb.map(k=>Math.round(255*Math.sqrt(k))).join(',');
       glow(ctx,x,y,S*.46,c,.35*gain);
       glow(ctx,x,base,S*.32,c,.17*gain);
       waves(x,base,c,t,.85*gain)
     }
   }
   for(const [x,y,c,s] of lights){
     const q=.5+.5*Math.sin(t*2.6+s*42);
     glow(ctx,x,y,4+10*q,c,q*.18*calm);
     ctx.fillStyle=rgba(c,q*.18*calm);ctx.fillRect(x-2,y+7+16*s+q*9,5+3*s,1)
   }
 }
 return {resize,light}
}
