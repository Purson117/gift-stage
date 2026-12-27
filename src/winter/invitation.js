// The two printed surfaces belong to the same animated GLB Ticket.
// Keep the invitation and the optional local calendar file in sync.
function readInvitation(){
 const saved=document.getElementById('winter').textContent.trim();
 let data=sampleWinter;
 try{
   if(!saved.startsWith('@'))data=unpackWinter(saved);
   else if(location.hash.startsWith('#ny1='))data=unpackWinter(location.hash.slice(5));
   else if(location.hash) return null;
 }catch{return null}
 const [y,m,d]=data.date.split('-');
 return {...data,day:y+' 年 '+Number(m)+' 月 '+Number(d)+' 日'};
}
const invite13=readInvitation();
const meeting13=sh=>invite13.bridges[Number(sh)]+'见';
const spoken13=back=>back?[meeting13(city),...invite13.lines].join('。').replaceAll('。。','。'):
 [invite13.title,invite13.day,invite13.time,invite13.note].join('，');
function calendar13(){
 const info=invite13;
 const esc=s=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,c=>'\\'+c);
 function folded(line){
   const bytes=new TextEncoder(),parts=[];let piece='',n=0;
   for(const ch of line){
     const len=bytes.encode(ch).length;
     if(n+len>73){parts.push(piece);piece=' ';n=1}
     piece+=ch;n+=len
   }
   return [...parts,piece].join('\r\n')
 }
 const now=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 // A saved event only. No calendar access or automatic reminder.
 let uid=0;
 for(const ch of JSON.stringify([info,city]))uid=(Math.imul(31,uid)+ch.codePointAt(0))>>>0;
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Gift Stage//Daybreak//ZH','CALSCALE:GREGORIAN',
   'BEGIN:VEVENT','UID:ny-'+uid+'-'+city+'@gift-stage.local','DTSTAMP:'+now,
   'DTSTART:'+winterStart(info),'SUMMARY:'+esc(info.title),
   'LOCATION:'+esc(info.bridges[city]),'DESCRIPTION:'+esc([info.note,...info.lines].join('\n')),
   'END:VEVENT','END:VCALENDAR',''].map(folded).join('\r\n')
}
function ink13(back,sh){
 const pad=document.createElement('canvas');
 const W=1656,H=756;
 pad.width=W;pad.height=H;
 const g=pad.getContext('2d'),rnd=stream10(back?728:506),gold='#b97c34',ruby='#631c24',navy='#192947',ivory='#fff3d9',foil='#ffdc99';
 const serif='"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif';
 const line=(points,c,l=2)=>{g.beginPath();for(const [x,y]of points)g.lineTo(x,y);g.strokeStyle=c;g.lineWidth=l;g.stroke()};
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function disc(x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function star(x,y,r,c){g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){
  const a=i*Math.PI*.25,q=i%2?r*.25:r;g.lineTo(x+q*Math.cos(a),y+q*Math.sin(a))}g.closePath();g.fill()}
 function type(s,x,y,size,c,gap=0,align='center',weight=500,family=serif){
   g.font=weight+' '+size+'px '+family;g.textBaseline='middle';g.fillStyle=c;g.textAlign='left';
   const letters=Array.from(s),width=letters.reduce((n,ch)=>n+g.measureText(ch).width,0)+gap*(letters.length-1);
   g.save();g.translate(x,y);
   const factor=Math.min(1,(align==='center'?1190:945)/Math.max(1,width));
   g.scale(factor,factor);x=align==='center'?-width*.5:0;y=0;
   for(const ch of letters){g.fillText(ch,x,y);x+=gap+g.measureText(ch).width}
   g.restore();
 }
 function border(d,c,l){
   const r=33;g.beginPath();g.moveTo(d+r,d);g.lineTo(W-d-r,d);g.lineTo(W-d,d+r);
   g.lineTo(W-d,H-d-r);g.lineTo(W-d-r,H-d);g.lineTo(d+r,H-d);
   g.lineTo(d,H-d-r);g.lineTo(d,d+r);g.closePath();g.strokeStyle=c;g.lineWidth=l;g.stroke()
 }
 function windowStars(){
   for(let i=0;i<90;i++){
     const x=990+rnd()*625,y=54+rnd()*339;
     if(x<1100&&y<242)continue;
     if(i%9)disc(x,y,.65+rnd()*1.9,'#fff2bfac');else star(x,y,3+rnd()*9,foil)
   }
 }
 function waterfront(x,y,k,c){
   g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=c;
   if(sh===2){
     for(const side of [-1,1])for(let j=0;j<3;j++){
       const xx=side*(65+j*22),height=27+rnd()*42;
       rect(xx-8,-height,16,height,c);g.beginPath();g.moveTo(xx-10,-height);g.lineTo(xx,-height-16);g.lineTo(xx+10,-height);g.fill()
     }
     g.strokeStyle=c;g.lineWidth=4;g.beginPath();g.arc(0,-55,44,0,TAU);g.stroke();
     for(let j=0;j<12;j++){
      const x=46*Math.sin(j*TAU/12),y=-55+46*Math.cos(j*TAU/12);
      line([[0,-55],[x,y]],c,2.4);disc(x,y,5,c)
     }
     line([[-23,0],[0,-55],[23,0]],c,5)
   }else if(sh){
     for(let j=-7;j<8;j++){
       const h=(j===-4?72:j===3?67:12+rnd()*33);
       rect(j*17-6,-h,13,h,c);
       if(j===-4||j===3)rect(j*17-3,-h-10,7,13,c)
     }
     line([[-34,0],[-23,-89],[-12,0]],c,5);line([[-23,-102],[-23,0]],c,3);
     disc(-23,-67,10,c);disc(-23,-33,14,c);disc(-23,-85,4,c);
     rect(75,-49,14,49,c);disc(82,-51,8,c)
   }else{
     for(let i=-5;i<=5;i++){
       const x=i*21,h=25+Math.sin(i*13)*8;
       rect(x-9,-h,18,h,c);g.beginPath();g.moveTo(x-10,-h);g.lineTo(x,-h-14);g.lineTo(x+10,-h);g.fill()
     }
     disc(-18,-45,24,c);rect(-40,-47,44,21,c);rect(-19,-80,2,23,c);
     rect(46,-67,21,60,c);g.beginPath();g.moveTo(44,-67);g.lineTo(56,-103);g.lineTo(69,-67);g.fill()
   }
   g.restore()
 }
 const gradient=g.createLinearGradient(0,0,W,H*.32);
 for(const [stop,col]of(back?[[0,'#0c1e38'],[.57,'#102e4e'],[1,'#24476a']]:[[0,'#ecd5af'],[.35,'#fff4dd'],[.63,'#fff9e9'],[1,'#f1dbb7']]))gradient.addColorStop(stop,col);
 rect(0,0,W,H,gradient);
 if(!back){
   const center=W/2;
   // A small engraved horizon on the lower deck echoes each miniature.
   for(const x of [182,W-182]){
    g.setLineDash([5,9]);line([[x,52],[x,H-52]],'#bb8a49',2);g.setLineDash([]);
    star(x,94,13,gold);star(x,H-94,13,gold);
   }
   for(let i=0;i<2;i++){
     const x=i?W-113:113;
     type(i?'02':'01',x,258,45,gold,1,'center',500,'Georgia,serif');
     star(x,497,16,gold)
   }
   type('双人邀请券',center,119,48,'#824536',14);
   for(const i of [-1,1]){
    line([[center+196*i,117],[center+370*i,117]],gold,2);
    star(center+202*i,117,12,gold)
   }
   type(invite13.title,center,255,126,ruby,11,'center',600);
   type(invite13.day+'   '+invite13.time,center,410,74,navy,3);
   type(invite13.note,center+29,522,72,'#552c28',3);
   for(const i of [-1,1])for(let j=0;j<4;j++){
     g.beginPath();g.moveTo(center+i*135,661+j*8);
     g.bezierCurveTo(center+i*269,629+j*11,center+i*362,693-j*9,center+i*528,653+j*9);
     g.lineWidth=2;g.strokeStyle='#b17a40';g.stroke()
   }
   waterfront(center,666,.905,'#aa6b2c');
   line([[center-125,672],[center+125,672]],'#9a612b',2);
   border(23,'#995521',4);border(39,gold,2)
 }else{
   // Ink-blue verso with one lit lamp at the first arch and its reflection.
   const fog=g.createRadialGradient(1412,489,8,1412,489,547);
   for(const [p,c]of [[0,'#ffbd79'],[.32,'#d48165'],[.69,'#814e652e'],[1,'#26436900']])fog.addColorStop(p,c);
   rect(850,0,806,756,fog);windowStars();
   waterfront(1450,484,1.32,'#304260');
   rect(1070,485,586,2,'#efb983');
   for(let i=0;i<225;i++){
     const y=493+rnd()*230,x=1440+(rnd()-.5)*(124+(y-480)*1.7);
     rect(x,y,5+rnd()*70,1+rnd()*2,rnd()>.5?'#ffcc837a':'#ffdfa1a6')
   }
   g.fillStyle='#112942';g.beginPath();g.moveTo(977,534);g.lineTo(1656,472);g.lineTo(1656,553);
   g.bezierCurveTo(1490,498,1348,526,1344,724);
   g.lineTo(1222,724);g.bezierCurveTo(1209,570,1084,552,997,615);g.fill();
   for(const d of [0,7,43])line([[976,535-d],[1656,473-d]],'#daab65',d===0?5:2);
   for(let i=0;i<21;i++){const x=998+i*31,y=533-i*2.82;line([[x,y],[x,y-43]],'#d6a364',3)}
   for(const d of [0,8]){
     g.beginPath();g.moveTo(1345+d,720);g.bezierCurveTo(1355+d,545,1487,503+d,1656,561+d);g.strokeStyle='#dca561';g.lineWidth=2;g.stroke();
   }
   const x=1279;
   rect(x-8,268,16,237,'#182841');rect(x-4,277,3,225,foil);
   rect(x-23,482,46,20,'#182841');rect(x-14,463,28,39,'#182841');
   for(const y of [271,282,467,475,494])rect(x-15,y,30,3,foil);
   const light=g.createRadialGradient(x,224,8,x,224,205);
   for(const [a,c]of [[0,'#fff7b9'],[.14,'#ffcb66dd'],[.4,'#ffa54c68'],[1,'#faae4600']])light.addColorStop(a,c);
   rect(x-215,5,430,434,light);
   g.beginPath();g.moveTo(x-34,198);g.lineTo(x+34,198);g.lineTo(x+21,262);g.lineTo(x-21,262);g.closePath();g.fillStyle='#fffbce';g.fill();g.strokeStyle=navy;g.lineWidth=5;g.stroke();
   for(const dx of [-12,12])line([[x+dx,198],[x+dx*.64,262]],'#a0652a',3);
   g.beginPath();g.moveTo(x-46,198);g.lineTo(x,157);g.lineTo(x+46,198);g.fillStyle=navy;g.fill();disc(x,157,7,foil);
   line([[x-40,198],[x+40,198]],foil,4);
   const fade=g.createLinearGradient(931,0,1154,0);
   fade.addColorStop(0,'#102e4e');fade.addColorStop(1,'#102e4e00');rect(931,452,224,289,fade);
   type(meeting13(sh),122,160,93,foil,6,'left',600);
   line([[127,251],[883,251]],'#ffde9780',2);star(899,251,10,foil);
   invite13.lines.forEach((v,i)=>type(v,127,347+i*123,70,ivory,2,'left'));
   border(23,'#ffd98d',4);border(39,'#d5a86a',1.7)
 }
 // Fibres kept below the letter contrast.
 for(let j=0;j<50000;j++){
   rect(rnd()*W,rnd()*H,rnd()*3+.52,1,rnd()>.5?'#ffffff12':'#28132d0d')
 }
 const tex=new T.CanvasTexture(pad);tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;
 tex.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());return tex
}
function bindTicket13(){
 const leaf=$('#leaf'),controls=$('#ticketActions'),flip=$('#flip'),save=$('#ics'),put=$('#put');
 const bend={value:0},tiltLight={value:0};
 const up=new T.Vector3(0,.030166,-.009068).normalize();
 let progress=0,origin=0,destination=0,start=-1,stow=false,reverse=false;
 const sheets=plates.map((plate,i)=>{
   const ticket=plate.scene.getObjectByName('Ticket');
   const surfaces=ticket.children.filter(o=>o.isMesh);
   const a=surfaces.find(o=>o.material.name.startsWith('Print'));
   const b=surfaces.find(o=>o.material.name==='Cotton verso');
   const uv=a.geometry.attributes.uv.clone();
   for(let j=0;j<uv.count;j++)uv.setX(j,1-uv.getX(j));
   b.geometry.setAttribute('uv',uv);
   for(const o of [a,b]){
     const isBack=o===b;
     const mat=new T.MeshBasicMaterial({map:ink13(isBack,i),name:o.material.name,side:T.FrontSide});
     mat.customProgramCacheKey=()=> 'daybreak13';
     mat.onBeforeCompile=s=>{
       Object.assign(s.uniforms,{bend,tiltLight});
       s.vertexShader='uniform float bend;\n'+s.vertexShader.replace('#include <project_vertex>',`
         float curve13=transformed.x/.069;
         transformed+=vec3(0.,.28787,.95766)*bend*curve13*curve13;
         #include <project_vertex>`);
       s.fragmentShader='uniform float tiltLight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         float fold13=exp(-pow(abs(vMapUv.x+vMapUv.y*.18-.54)*4.8,2.));
         outgoingLight*=1.-tiltLight*(.39+.22*vMapUv.x);
         outgoingLight+=vec3(.29,.17,.069)*fold13*tiltLight;
         #include <opaque_fragment>`);
     };
     o.material=mat;
   }
   return ticket;
 });
 function fit(){
   const width=Math.min(.904*z,.912*w);
   Object.assign(leaf.style,{width:width+'px',height:(width*.455)+'px'});
   controls.style.top=Math.min(h-58,h/2+width*.228+clamp(h*.043,10,40))+'px';
 }
 function label(focus=false){
   reverse=progress>.5;
   const words=reverse?'翻回正面':'翻面看约定';
   main.dataset.side=reverse?'back':'front';
   flip.querySelector('span').textContent=words;
   leaf.setAttribute('aria-label',words);
   save.hidden=!reverse;
   if(mode==='reading'){
     const text=spoken13(reverse);
     $('#sr').textContent=text;
     canvas.setAttribute('aria-label',text);
     if(focus)flip.focus({preventScroll:true})
   }
 }
 function pose(){
   const angle=progress*Math.PI;
   const ticket=sheets[city];
   ticket.quaternion.setFromAxisAngle(up,-angle);
   bend.value=.006*Math.sin(2*angle);
   tiltLight.value=Math.sin(angle)**2;
   dirty=true;
 }
 function enter(s){
   const show=s==='reading';
   leaf.hidden=controls.hidden=!show;
   if(!show){
     for(const t of sheets)t.quaternion.identity();
     start=-1;progress=origin=destination=0;stow=false;reverse=false;
     bend.value=tiltLight.value=0;delete main.dataset.side;delete main.dataset.turn;
   }else{
     pose();fit();label();main.dataset.turn='still';
   }
 }
 function tick(){
   if(mode!=='reading'||start<0)return;
   const u=reduce.matches?1:clamp((clock-start)/.62,0,1);
   progress=origin+(destination-origin)*smooth(u);
   pose();
   if(u===1){
     start=-1;main.dataset.turn='still';
     if(stow){stow=false;close();return}
     const wantFocus=save.hidden===false&&destination===0&&document.activeElement===save;
     label(wantFocus);
   }
 }
 function turn(){
   if(mode!=='reading'||stow||start>=0)return;
   origin=progress;destination=reverse?0:1;start=clock;
   main.dataset.turn='turning';if(!reduce.matches)score.page();
   tick();dirty=true
 }
 function putAway(){
   if(mode!=='reading'||stow)return;
   if(start<0&&!reverse){close();return}
   origin=progress;destination=0;start=clock;stow=true;
   main.dataset.turn='turning';tick();dirty=true
 }
 flip.onclick=turn;leaf.onclick=turn;put.onclick=putAway;
 save.onclick=()=>{
   if(start>=0||!reverse||mode!=='reading')return;
   const file=new Blob([calendar13()],{type:'text/calendar;charset=utf-8'});
   const url=URL.createObjectURL(file),anchor=document.createElement('a');
   anchor.download='邀请券_'+invite13.date+'.ics';anchor.href=url;
   document.body.appendChild(anchor);anchor.click();anchor.remove();
   setTimeout(()=>URL.revokeObjectURL(url),30000)
 };
 return {tick,fit,enter,turn,putAway,study(back){
   if(mode==='reading'){progress=back?1:0;pose();label()}
 }};
}
