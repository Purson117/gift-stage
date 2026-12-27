// In the miniature the river is the book's spine. Coordinates below in metres.
const towns14=['幻想城','上海','雪港'];
const spans14=['Horizon','Midtown','Quays'],prefix14=['Moon','SH','Moon'];
const leafTime14=2.52;
let book14,turn14=null,fireOrigin14=null,hoverTime14=-100;
function folioArt14(index){
 const c=document.createElement('canvas');c.width=1536;c.height=1080;
 const g=c.getContext('2d'),rand=stream10(9944+index),foil='#ffc774';
 const [cloth,mid]=[['#18203e','#45325a'],['#0b223b','#174663'],['#082d37','#18646b']][index];
 const bg=g.createRadialGradient(768,500,30,768,500,860);bg.addColorStop(0,mid);bg.addColorStop(1,cloth);
 g.fillStyle=bg;g.fillRect(0,0,1536,1080);
 function line(x,y,u,v,w,col=foil){
  g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function circle(x,y,r,w,col=foil){
  g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()
 }
 for(let k=0;k<24000;k++){
  g.fillStyle=k%2?'#fff5dc10':'#26052916';g.fillRect(rand()*1536,rand()*1080,rand()*5,1.5)
 }
 for(const side of [0,1]){
  g.save();g.translate(768*side,0);
  for(const [d,l]of [[4,9],[22,3],[43,5],[53,1.8],[76,1.3]]){
   g.lineWidth=l;g.strokeStyle=foil;g.strokeRect(d,d,768-2*d,1080-2*d)
  }
  for(const x of [76,692])for(const y of [76,1004]){
    g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle=foil;g.fillRect(-12,-12,24,24);g.restore()
  }
  for(let i=0;i<110;i++){
    const x=88+591*rand(),y=104+848*rand();circle(x,y,rand()*2.1,.99,'#ffda93a4')
  }
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24;
    line(384+258*Math.cos(a),459+258*Math.sin(a),384+Math.cos(a)*(i%6?274:295),459+Math.sin(a)*(i%6?274:295),2)
  }
  for(const r of [253,245,218])circle(384,459,r,r===245?4:1.8);
  g.fillStyle='#ffe2a4';
  if(side===0){
    g.textAlign='center';g.font='66px Georgia,serif';g.fillText('2 0 2 7',384,477);
    const a=g.createLinearGradient(209,0,559,0);a.addColorStop(0,'#ffce7200');a.addColorStop(.5,foil);a.addColorStop(1,'#ffce7200');
    for(const y of [392,535])line(212,y,556,y,3,a);
    g.font='48px Georgia,serif';g.fillText(['I','II','III'][index],384,846)
  }else{
    if(index===1){
     line(352,592,390,304,8);line(428,592,390,304,8);line(390,278,390,563,4);
     for(const [y,r]of [[507,52],[366,36],[311,13]]){g.fillStyle=mid;g.beginPath();g.arc(390,y,r,0,TAU);g.fill();circle(390,y,r,7);circle(390,y,r*.78,3)}
    }else if(!index){
     g.beginPath();g.arc(385,449,137,0,TAU);g.fill();g.fillStyle=mid;g.beginPath();g.arc(441,412,130,0,TAU);g.fill();circle(477,411,21,5)
    }else{
     for(const r of [123,134,12])circle(384,440,r,5);
     for(let j=0;j<16;j++){
       const a=j*TAU/16;line(384,440,384+131*Math.cos(a),440+131*Math.sin(a),3);
       circle(384+143*Math.cos(a),440+143*Math.sin(a),10,5)
     }
     for(const s of [-1,1])line(384,440,384+s*70,608,7)
    }
    g.font='600 89px "Songti SC","STSong",serif';g.textAlign='center';g.fillStyle='#ffe6aa';g.fillText(towns14[index],384,868);
  }
  for(let i=0;i<4;i++){
    g.beginPath();for(let x=171;x<598;x++)g.lineTo(x,625+i*9+8*Math.cos(x*.045+i*.43));
    g.strokeStyle=foil;g.lineWidth=2;g.stroke()
  }
  g.restore();
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(r.capabilities.getMaxAnisotropy(),4);return t
}
function paperCity14(scene){
 const base=spans14.map(n=>scene.getObjectByName(n));
 const layers=plates.map((plate,i)=>spans14.map((n,j)=>{
   const row=plate.scene.getObjectByName(prefix14[i]+n);
   const joint=new T.Group();joint.name='Paper crease '+n;
   // Re-parent below the tracked GLB node so the mixer can still resolve
   // all boat, ticket and lighting tracks. Its original transforms survive.
   for(const item of [...row.children])joint.add(item);
   joint.matrixAutoUpdate=false;row.add(joint);
   return {joint,row,depth:[-.081,-.026,.0305][j],length:[.055,.056,.0505][j]}
 }));
 const books=towns14.map((name,i)=>folioArt14(i));
 const lid=scene.getObjectByName('Lid');
 const album=new T.Group();scene.add(album);album.name='River binding';
 // Split into two stationary and two moving faces. Each vertex along the
 // arc is advanced by the same paper length, without stretching its tip.
 function panel(moving=false){
   const NX=48,NY=24,geom=new T.PlaneGeometry(1,1,NX,NY);
   const mat=new T.MeshStandardMaterial({map:books[0],roughness:.52,metalness:.18,envMapIntensity:.53,transparent:!moving,depthWrite:moving});
   const surface=new T.Mesh(geom,mat);
   surface.receiveShadow=shadow;surface.castShadow=shadow&&moving;surface.frustumCulled=false;album.add(surface);
   const {position:xyz,uv}=geom.attributes;
   let lastSign=0;
   function paint(s,index,u,flipping,v,wave){
     surface.visible=true;mat.map=books[index];
     if(lastSign!==s){
       lastSign=s;
       for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)uv.setXY(j*(NX+1)+i,.5+s*i/(2*NX),1-j/NY);
       const arr=geom.index.array;
       for(let k=0;k<arr.length;k+=3){
         const stride=NX+1,a=arr[k],b=arr[k+1],c=arr[k+2];
         if(((b%stride-a%stride)*(Math.floor(c/stride)-Math.floor(a/stride))-(c%stride-a%stride)*(Math.floor(b/stride)-Math.floor(a/stride)))*s>0){arr[k+1]=c;arr[k+2]=b}
       }
       geom.index.needsUpdate=uv.needsUpdate=true
     }
     const arc=Math.sin(Math.PI*u);
     for(let j=0;j<=NY;j++){
       const q=j/NY,z=-.080+q*.16;
       let x=0,y=0;
       for(let i=0;i<=NX;i++){
         const l=(i-.5)/NX;
         const theta=flipping?Math.PI*u+arc*(.91*(.5-l)+.86*(q-.5)) : v*(1-.18*l)*(1-.15*q)+wave*Math.sin(Math.PI*l*2);
         if(i){x+=.1145/NX*Math.cos(theta);y+=.1145/NX*Math.sin(theta)}
         const limit=!flipping&&lid.rotation.x>.009?Math.max(0,(z+.091)/Math.tan(lid.rotation.x)-.007):1;
         xyz.setXYZ(j*(NX+1)+i,(flipping&&v===-1?-s:s)*x,Math.min(y,limit)+(flipping?.00043:0),z)
       }
     }
     xyz.needsUpdate=true;geom.computeVertexNormals()
   }
   return {surface,paint}
 }
 const left=panel(),right=panel(),front=panel(true),back=panel(true);
 const endpaper=new T.Mesh(new T.BoxGeometry(.229,.0011,.160),new T.MeshStandardMaterial({color:0x152c48,metalness:.2,roughness:.42}));
 endpaper.receiveShadow=shadow;album.add(endpaper);
 const trim=new T.Mesh(new T.BoxGeometry(.229,.00027,.00033),ribbonGold());
 trim.position.set(0,-.00056,.0801);album.add(trim);
 function ribbonGold(){return new T.MeshStandardMaterial({color:0xd9a75e,metalness:.69,roughness:.32})}
 // Two pairs of jointed gussets open with each tier, as in a pop-up card.
 const bands=[];
 const ribbon=new T.MeshStandardMaterial({color:0xc98845,metalness:.77,roughness:.31,side:T.DoubleSide});
 const paper=new T.MeshStandardMaterial({color:0x92452a,metalness:.32,roughness:.46,side:T.DoubleSide});
 for(let j=0;j<3;j++)for(const side of [-1,1]){
   const sheet=new T.PlaneGeometry(1,1,1,2);sheet.setIndex([0,2,1,2,3,1,2,4,3,4,5,3]);sheet.clearGroups();sheet.addGroup(0,6,0);sheet.addGroup(6,6,1);
   const mesh=new T.Mesh(sheet,[ribbon,paper]);mesh.frustumCulled=false;mesh.castShadow=shadow;
   scene.add(mesh);bands.push({mesh,j,side})
 }
 const folds=[0,0,0];let angle=0,openingBook=0;
 function fold(j,amount){
   const {row,joint,depth,length}=layers[city][j];
   const u=clamp(amount,0,1),a=u*Math.PI*.5,cs=Math.cos(a),sn=Math.sin(a);
   folds[j]=u;row.position.y=.147;
   joint.visible=u>.002;
   // As the cutout stands, its folded returns open into the depth of a
   // building. The front lip stays on the river deck and the base never sinks.
   const d=.02+.98*(1-cs)**1.36;
   const toe=depth+length;
   const reach=[.090,.072,.025][j];
   const anchor=toe+Math.max(0,reach*cs+sn*d*length-length);
   const rise=.00142*cs-.005*(1-smooth(u,.02,.21));
   const v=cs*d*.48;
   joint.matrix.set(1,0,0,0, 0,sn,v,rise-v*depth, 0,-cs,sn*d,anchor-sn*d*toe, 0,0,0,1);
   joint.matrixWorldNeedsUpdate=true;
 }
 function decorate(){
   for(const {mesh,j,side} of bands){
    const u=folds[j],k=Math.sin(u*Math.PI),{depth,length}=layers[city][j];
    mesh.visible=u>.01&&u<.995;
    if(!mesh.visible)continue;
    const pts=mesh.geometry.attributes.position;
    for(const [i,Y,Z] of [[0,0,depth+length*.92],[1,.009*k,depth+length*.53],[2,.002*k,depth+length*.15]]){
      for(let e=0;e<2;e++)pts.setXYZ(i*2+e,side*(.109+.004*e),.1484+Y,Z)
    }
    pts.needsUpdate=true;mesh.geometry.computeVertexNormals()
   }
 }
 function restore(){
   album.visible=false;for(const b of bands)b.mesh.visible=false;
   angle=openingBook=0;folds.fill(0);
   for(const {row,joint} of layers[city]){row.visible=false;joint.visible=false}
 }
 function layout(){
   if(['ready','unlock','loading'].includes(mode)){restore();return}
   const open=mode==='opening',turn=mode==='leafing',t=age;
   if(open&&t<.52){restore();return}
   // Both cover halves open from a V while the lid clears the spine.
   const before=open?smooth(t,.52,.79):1;
   const plane=.147-(1-before)*.011;
   for(const node of base)node.position.y=plane;
   for(const {row} of layers[city])row.visible=true;
   const spread=open?smooth(t,1.10,1.45):1;
   const flip=turn?smooth(t,.59,1.62):0;
   const virtual=turn&&t>.59&&t<1.62;
   const rise=turn?smooth(t,1.48,2.41):open?smooth(t,1.33,2.037):1;
   const drop=turn?1-smooth(t,0,.70):1;
   const depth=turn&&t<1.05?drop:rise;
   album.visible=depth<.9999;
   angle=flip;openingBook=spread;
   if(album.visible){
    const sign=turn?turn14.sign:1;
    const from=turn?turn14.from:city,to=turn?turn14.to:city;
    const leaving=turn&&t<.59?from:to;
    const X=virtual?(sign===1?from:to):leaving,Y=virtual?(sign===1?to:from):leaving;
    const v=open?.976*smooth(t,.89,1.118)*(1-spread):0;
    const bow=turn?0:.012*(1-depth);
    left.surface.material.opacity=right.surface.material.opacity=1-smooth(depth,.02,.78);
    endpaper.visible=trim.visible=v>0;
    endpaper.position.y=-.00072;
    album.position.y=plane+.00112;
    // Keep the rear edge under the moving lid while it is near horizontal.
    left.paint(-1,X,0,false,v,bow);
    right.paint(1,Y,0,false,v,bow);
    front.surface.visible=back.surface.visible=virtual;
    if(virtual){front.paint(sign,from,flip,true,0,0);back.paint(-sign,to,flip,true,-1,0)}
   }
   for(let j=0;j<3;j++){
    const a=open?smooth(t,1.292+j*.12,1.827+j*.133):turn?
      (t<1.05?1-smooth(t,.025+(2-j)*.085,.48+(2-j)*.085):smooth(t,1.49+j*.106,2.15+j*.112)):1;
    fold(j,a)
   }
   decorate();
   if(city===2)plates[2].wheel.rotation.z=reduce.matches?0:-.12*clock;
 }
 function hitTest(x,y){
   const ray=new T.Raycaster();
   ray.setFromCamera({x:x/w*2-1,y:1-y/h*2},rig.cam);
   const surfaces=layers[city].map(k=>k.joint).concat(base);
   if(y>h*.5+.12*z*zoom || Math.abs(x-w*.5)>.39*z*zoom)return false;
   // Point lights and firework trails never count as a city tap.
   for(const surface of surfaces){
     const meshes=[];surface.traverseVisible(m=>{if(m.isMesh)meshes.push(m)});
     for(const mesh of meshes)if(ray.intersectObject(mesh,false).length)return true
   }
   return false
 }
 return {layout,restore,hitTest,probe:()=>({folds:folds.map(x=>+x.toFixed(3)),leaf:+angle.toFixed(3),spread:openingBook,active:layers[city].map(r=>r.row.name),sheet:album.visible})}
}

function highlight14(i){
 for(const [n,btn] of cities.entries())btn.setAttribute('aria-pressed',n===i)
}
function mountCity14(i,frame){
 city=i;rig.setCity(plates[i]);rig.setStory(frame);fitSheet10(frame);
 main.dataset.city=i;main.dataset.frame=Math.round(frame);
 canvas.setAttribute('aria-label',towns14[i]+' · 跨年礼物机');
 needsShadow=viewDirty=dirty=true
}
function request14(i,step=false){
 if(!['waiting','ready','leafing'].includes(mode))return;
 if(turn14){
   turn14.queue=i;highlight14(i);return
 }
 if(city===i)return;
 if(mode==='ready'||reduce.matches){changeCity(i);return}
 drag=null;targetTilt=tilt;targetYaw=yaw;targetZoom=zoom;
 turn14={from:city,to:i,queue:i,sign:step||i>city?1:-1,committed:false};
 highlight14(i);state('leafing');prev=0;
 $('#sr').textContent='正在翻到'+towns14[i];
 if(!hold10)score.page()
}
function tickPage14(){
 const swap=turn14;
 if(!swap)return;
 const t=age;
 if(reduce.matches||t>=leafTime14){
   const dest=reduce.matches?swap.queue:swap.to;
   if(city!==dest)mountCity14(dest,446);
   turn14=null;highlight14(dest);
   fireOrigin14=clock+1.15;
   state('waiting');
   if(swap.queue!==city)request14(swap.queue);
   return
 }
 // Wind the existing printer backwards, exchange cities at the spine,
 // then print the invitation from the new plate. The camera never tracks it.
 const f=390+56*(1-smooth(t,0,.53)+smooth(t,1.90,2.52));
 if(!swap.committed&&t>=1.105){swap.committed=true;mountCity14(swap.to,f)}
 else rig.setStory(f);
 if(!hold10){
   if(!swap.rustled&&t>.65){score.page();swap.rustled=true}
   if(!swap.latched&&t>1.56){score.close();swap.latched=true}
   if(!swap.printed&&t>2.1){score.arrival();swap.printed=true}
 }
 main.dataset.frame=Math.round(f);dirty=true
}
