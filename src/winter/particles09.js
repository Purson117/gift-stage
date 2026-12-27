// One foreground pass. The brass dial, the arc of the sky and the paper
// guide the particles; the middle of the ticket always stays clear.
const atelier=(()=>{
 const layer=$('#dust'),g=layer.getContext('2d',{alpha:true}),tau=Math.PI*2;
 const cos=Math.cos,sin=Math.sin,clip=x=>Math.min(1,Math.max(0,x)),curve=x=>clip(x)**2*(3-2*clip(x));
 let w,h,cx,cy,z,rad,ratio,points,sky;
 let seed=271207;const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const maps=[];
 for(let j=0;j<4;j++){
  const m=document.createElement('canvas');m.width=m.height=96;
  const a=m.getContext('2d'),q=a.createRadialGradient(48,48,0,48,48,48);
  q.addColorStop(0,'#fffef4');q.addColorStop(.14,j===1?'#daeffff5':'#ffe9aac9');
  q.addColorStop(.43,j===1?'#81c9ff5b':'#ffb94353');q.addColorStop(1,'#ffb44d00');
  a.fillStyle=q;a.fillRect(0,0,96,96);
  if(j===2){a.fillStyle='#ffffe9';a.beginPath();a.moveTo(48,0);a.quadraticCurveTo(50,46,85,48);a.quadraticCurveTo(50,50,48,96);a.quadraticCurveTo(46,50,11,48);a.quadraticCurveTo(46,46,48,0);a.fill()}
  maps.push(m)
 }
 function flash(x,y,r,alpha,i=0){
  if(alpha<.008||r<=0)return;
  g.globalAlpha=clip(alpha);g.drawImage(maps[i],x-r,y-r,r*2,r*2)
 }
 function line(x,y,dx,dy,alpha,width=1,col='#ffe59c'){
  g.globalAlpha=clip(alpha);g.lineWidth=width;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(dx,dy);g.stroke()
 }
 function layout(){
  w=innerWidth;h=innerHeight;cx=w/2;cy=h/2;z=stageSize();
  rad=.022/coverScale;
  ratio=Math.min(devicePixelRatio||1,1.6,Math.sqrt(2480000/(w*h)));
  layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio);g.setTransform(ratio,0,0,ratio,0,0);
  points=Array.from({length:Math.min(220,Math.round(39+w*h/15800))},(_,i)=>[random(),random(),random(),random(),i%17===0]);
 }
 function paint(now,age,film){
  g.clearRect(0,0,w,h);if(reduce.matches||document.hidden)return;
  const red=mode==='ready'||mode==='unlock',on=mode==='unlock',t=now*.001;
  const read=['flying','reading','closing'].includes(mode);
  g.globalCompositeOperation='lighter';
  for(const [a,b,c,d,large] of points){
   let x=((a+.009*sin(.35*t+c*6))%1)*w, y=h*((b+.004+2-t*(.008+c*.025)%1)%1);
   if(Math.abs(x-cx)<(read?.47:.31)*z&&Math.abs(y-cy)<(read?.245:.445)*z&&!red)continue;
   if(red&&Math.hypot(x-cx,y-cy)<rad*.88)continue;
   const flicker=.45+.45*cos(t*(1.2+d)+14*a);
   flash(x,y,large?4+5*b:1.2+3.8*d,(large?.77:.61)*flicker*(read?.48:1),large?2:0)
  }
  if(red){
   const p=on?curve((age-.14)/.99):0,fade=on?1-curve((age-1.14)/.41):1;
   for(let k=0;k<1;k++){
    const radius=rad*[1.065][k];
    const end=tau*k/3+t*.44+p*tau*(k%2===0?1:-1);
    for(let j=0;j<30;j++){
     const alpha=(1-j/30)**2,angle=end-j*.016*(k%2===0?1:-1);
     flash(cx+cos(angle)*radius,cy+sin(angle)*radius,j===0?rad*.105:1.4+alpha*1.4,alpha*fade*(on?.94:.57),j===0?2:0)
    }
   }
   if(on){
    const radius=rad*(1.05+p*.62);
    g.strokeStyle='#ffc672';g.lineWidth=1.2;g.globalAlpha=sin(p*Math.PI)*.85;
    for(let k=0;k<2;k++){g.beginPath();g.arc(cx,cy,radius*.92,k*Math.PI-Math.PI/2,k*Math.PI-Math.PI/2+p*Math.PI);g.stroke()}
    for(let i=0;i<86;i++){
     const a=i*2.39996,r=rad*(.97+(1-p)*(i%7)*.21);
     flash(cx+r*cos(a+p*2.25),cy+r*sin(a+p*2.25),2+(i%9),sin(p*Math.PI)*.8,i%6?0:2)
    }
    const f=clip((age-1)/.86);
    flash(cx,cy,rad*1.72,.29*Math.sin(Math.PI*f));

    for(let i=0;i<56;i++){
     const u=curve((age-1.18-i*.006)/1.15);
     if(u<=0||u>=1)continue;
     const x=cx+drop.x*u/coverScale,y=cy+drop.y*u/coverScale-.075*z*sin(Math.PI*u);
     flash(x+sin(i*2)*i*.21,y+cos(i*2.7)*i*.2,5+((i+4)%10),.72*(1-i/56)*sin(u*Math.PI),i%8?0:2)
    }
    flash(cx+drop.x/coverScale,cy+drop.y/coverScale,z*.062,.69*Math.sin(Math.PI*curve((age-2.13)/.29)),2)
   }
   return
  }
  if(mode==='opening'){
   film*=5/3;
   if(film>1.4&&film<4.6){
    for(let i=0;i<88;i++){
     let a=clip((film-1.43-(i%19)*.071)/1.65);
     const x=cx+z*.525*sin(42.12*i)*.5,y=cy+z*(.071-a*(.13+.16*(i%5)/4));
     flash(x,y,2.25+(i%5)*1.7,.69*sin(a*Math.PI),i%7?0:2)
    }
   }

  }
  if(mode==='flying'){
   for(let i=0;i<32;i++){
    const u=clip((age-(i%7)*.065)/.925);
    flash(cx+(i%2?1:-1)*z*(.16+u*.308+.017*cos(i)),cy+z*(.39-.49*u+.078*sin(i)),3+i%7,sin(u*Math.PI)*.84,i%6?0:2)
   }
  }
 }
 return {paint,layout}
})();
