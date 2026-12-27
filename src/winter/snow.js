// A third folio. Reuse the paper path and boat, build a separate miniature in mm.
function snowPort14(template){
 const root=template.scene.clone(true),rand=stream10(14316);
 const rows=['Horizon','Midtown','Quays'].map(k=>{
   const row=root.getObjectByName('Moon'+k);
   row.remove(row.getObjectByName('Moon'+k+'Geo'));
   return row
 });
 root.traverse(o=>{if(o.isMesh)o.material=o.material.clone()});
 const mats={};
 function material(k,c,m=0,r=.62,l=0){
  mats[k]=new T.MeshStandardMaterial({name:k,color:c,metalness:m,roughness:r,emissive:l})
 }
 // A narrow palette: ink-blue glass, anodized brass, snow and lit rooms.
 material('Snow',0xc9e0f4,.09,.49);material('Granite',0x637387,.09,.52);
 material('Slate',0x233654,.24,.39);material('Paving',0x546171,.17,.54);
 material('Fir',0x0c353e);material('Cedar',0x245457);
 material('Gold',0xc99759,.77,.29);material('Bronze',0x75523c,.68,.38);
 material('Bright',0xe1c396,.58,.34);material('Pearl',0xe1dacb,.36,.38);
 material('Porcelain',0xb8d5eb,.38,.35);
 material('Dark',0x091930,.33,.29);material('Glass',0x14394f,.54,.23);
 material('Denim',0x203856,.45,.28);material('Ice',0x6193aa,.5,.29);
 material('Brick',0x865342,.13,.47);material('Merlot',0x8e2130,.38,.29);
 material('Crown',0x704521,.17,.39,0xffae46);
 material('Windows',0x85683e,.18,.36,0xffc680);
 material('Lamps',0xe1b575,.15,.33,0xffb055);
 material('Suite',0x745b4a,.24,.42,0xffb160);mats.Suite.emissiveIntensity=.54;
 material('Office',0x526b77,.36,.26,0x9cddff);mats.Office.emissiveIntensity=.43;
 const cube=new T.BoxGeometry(),spire=new T.ConeGeometry(1,1,8),pin=new T.CylinderGeometry(1,1,1,7);
 const sphere=new T.SphereGeometry(1,8,5),white=new T.Vector3(0,1,0),v=new T.Vector3(),p=new T.Vector3(),q=new T.Quaternion(),tmp=new T.Matrix4();
 const houseRot=new T.Quaternion(),scl=new T.Vector3();
 // Batch small shapes by material so the skyline doesn't add one draw per window.
 let batches={};
 function part(mesh,key,x,y,z,a,b,c,rot=houseRot){
  const buf=batches[key]??={pos:[],normal:[],ix:[]},base=buf.pos.length/3;
  tmp.compose(p.set(x,y,z),rot,scl.set(a,b,c));
  const {position,normal}=mesh.attributes;
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(tmp).multiplyScalar(.001);
   buf.pos.push(v.x,v.y,v.z);
   v.fromBufferAttribute(normal,i).divide(scl).normalize().applyQuaternion(rot);
   buf.normal.push(v.x,v.y,v.z)
  }
  for(const i of mesh.index.array)buf.ix.push(base+i)
 }
 function flush(o){
  for(const [k,b] of Object.entries(batches)){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(b.normal,3));g.setIndex(b.ix);
   const m=new T.Mesh(g,mats[k]);m.name='Snow_'+k;o.add(m)
  }batches={}
 }
 const box=(k,x,y,z,a,b,c,angle=0)=>part(cube,k,x,y,z,a,b,c,q.setFromAxisAngle(v.set(0,0,1),angle));
 function rod(k,x,y,z,X,Y,Z,r){
  const dir=v.set(X-x,Y-y,Z-z),L=dir.length();
  part(pin,k,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,L,r,q.setFromUnitVectors(white,dir.normalize()))
 }
 const jewel=(k,x,y,z,r)=>part(sphere,k,x,y,z,r,r,r);
 // Template pieces are placed in millimetres, then baked to one mesh per finish per fold.
 const turnY=(k,x,y,z,w,h,d,a)=>part(cube,k,x,y,z,w,h,d,q.setFromAxisAngle(white,a));
 const drum=new T.CylinderGeometry(1,1,1,36);
 const round=(k,x,y,z,rx,dy,rz)=>part(drum,k,x,y,z,rx,dy,rz);
 function fin(k,path,r){
  for(let i=1;i<path.length;i++)rod(k,...path[i-1],...path[i],r)
 }
 function lamp(x,z,h=5){
  rod('Bronze',x,2.5,z,x,h+2.5,z,.214);
  jewel('Lamps',x,h+2.5,z,.63)
 }
 function spruce(x,z,h){
  part(pin,'Bronze',x,3.75,z,.44,3.3,.44);
  for(let j=0;j<3;j++){
   const y=3+h*(.31+j*.212),a=h*(.226-.035*j);
   part(spire,j===1?'Fir':'Cedar',x,y,z,a,h*.55,a);
   part(spire,'Snow',x,y+h*.101,z,a*.64,h*.365,a*.64)
  }
 }
 // Four vertices in surface order. Separate normals keep the facets legible.
 function quad(k,a,b,c,d){
  const dst=batches[k]??={pos:[],normal:[],ix:[]},base=dst.pos.length/3;
  const A=new T.Vector3(...a);
  const normal=new T.Vector3(...b).sub(A).cross(new T.Vector3(...d).sub(A)).normalize();
  for(const pt of [a,b,c,d]){dst.pos.push(...pt.map(n=>n*.001));dst.normal.push(...normal.toArray())}
  dst.ix.push(base,base+1,base+2,base,base+2,base+3)
 }
 function edge(k,x,z,X,Z,y,d,h){
  turnY(k,(x+X)*.5,y,(z+Z)*.5,Math.hypot(x-X,z-Z)+.08,h,d,-Math.atan2(Z-z,X-x))
 }
 // The mouth widens around two unequal wharves, exposing the original animated tide.
 function bank(sign,control){
  // Straight cross-section joints at the fold lines; smooth tangent within each bank.
  const points=new T.CatmullRomCurve3(control.map(([x,z])=>new T.Vector3(x,0,z)))
   .getPoints((control.length-1)*6).map(v=>[v.x,v.z]);
  const outside=sign*113,top=2.62;
  for(let i=1;i<points.length;i++){
   const [a,z]=points[i-1],[b,Z]=points[i],x=a*sign,X=b*sign;
   const A=[x,top,z],B=[X,top,Z],C=[outside,top,Z],D=[outside,top,z];
   const E=[x,.08,z],F=[X,.08,Z],G=[outside,.08,Z],H=[outside,.08,z];
   const face=(k,...pts)=>quad(k,...(sign===1?pts:pts.reverse()));
   face('Paving',A,B,C,D);face('Slate',E,F,B,A);
   face('Slate',G,H,D,C);
   if(i===points.length-1)face('Granite',F,G,C,B);
   if(i===1)face('Slate',H,E,A,D);
   face('Slate',H,G,F,E);
   edge('Gold',x,z,X,Z,1.19,.29,.51);
   edge('Snow',x+.52*sign,z,X+.52*sign,Z,top,1.12,.33);
   edge('Gold',x+4.15*sign,z,X+4.15*sign,Z,top,.42,.18);
   if(z>=30){
    edge('Bronze',x+1.2*sign,z,X+1.2*sign,Z,4.12,.23,.27);
    if(i%2===0)rod('Gold',x+1.2*sign,top,z,x+1.2*sign,4.15,z,.145)
   }
   edge('Gold',outside,z,outside,Z,2.6,.52,.55)
  }
  const [b,Z]=points.at(-1);
  edge('Gold',sign*b,Z,outside,Z,1.2,.36,.42)
 }
 // Alternate office strips, dark floors and individual rooms. The outline, not a
 // window pattern, carries the distance read when the box is phone-width.
 function slab(x,z,y,w,d,h,mat,step=3.2,brass=false){
  box(mat,x,y+h/2,z,w,h,d);
  const top=y+h;
  for(const [Y,H,K] of [[y+.8,1.25,'Dark'],[top-1.23,.59,'Dark'],[top-.48,.47,brass?'Gold':'Ice'],[top,.26,'Snow']]){
   box(K,x,Y,z,w+.72,H,d+.74)
  }
  for(let j=0;j<4;j++){
   const a=j*Math.PI/2,dx=Math.sin(a),dz=Math.cos(a),width=j%2?d:w,off=(j%2?w:d)/2;
   const pane=(k,r,v,Y,b,H,L)=>turnY(k,x+dx*(off+r)+dz*v,Y,z+dz*(off+r)-dx*v,b,H,L,a);
   const cols=Math.max(2,Math.round(width/3)),pitch=(width-1.4)/cols;
   for(let Y=y+2.7;Y<top-2.3;Y+=step){
    const dark=rand()<.27,lit=rand()<.12;
    pane('Dark',.12,0,Y-step*.44,width,.36,.23);
    for(let c=0;c<cols;c++){
     if(!lit&&rand()<(dark?.95:.60))continue;
     const m=rand()<.4?'Office':rand()<.77?'Suite':'Windows';
     pane(m,.18,pitch*(c+.5-cols/2),Y,pitch*.7,step*(lit?.41:.5),.09)
    }
   }
   for(const s of [-1,1])pane(brass?'Gold':'Ice',.23,s*(width*.5-.64),y+h/2,.46,h,.46);
   if(brass)for(const a of [-.21,0,.21])pane('Bronze',.25,width*a,y+h/2,.41,h,.52)
  }
 }
 // A night hotel with a rounded curtain wall, alternating bands and two warm setbacks.
 function liner(x,z,w,d,h,base=2.64,glass='Glass'){
  round(glass,x,base+h/2,z,w,h,d);
  for(let i=0;i<3;i++)round(i===2?'Snow':i?'Gold':'Dark',x,base+h-1.25+.6*i,z,w+.38,.53,d+.38);
  let floor=0;
  for(let Y=base+2;Y<base+h-2;Y+=3.62,floor++){
   round(floor%4===1?'Ice':'Dark',x,Y-1.36,z,w+.13,.42,d+.13);
   for(let i=-12;i<=12;i++){
    const a=i*Math.PI/18,b=(i+1)*Math.PI/18;
    if(rand()<.57&&Y<base+h-6)continue;
    const px=t=>x+Math.sin(t)*(w+.19),pz=t=>z+Math.cos(t)*(d+.19);
    edge(Y>base+h-6?'Suite':rand()<.53?'Office':'Suite',px(a+.025),pz(a+.025),px(b-.025),pz(b-.025),Y,.14,1.19)
   }
  }
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   rod('Bronze',x+w*Math.sin(a),base,z+d*Math.cos(a),x+w*Math.sin(a),base+h-.5,z+d*Math.cos(a),.205)
  }
  round('Slate',x,base+h+.53,z,w*.72,.95,d*.7)
 }
 // Rear left • the city falls away from a single stepped gilt spire.
 bank(-1,[[15,-80],[14,-62],[16,-45],[17,-26.3]]);
 bank(1,[[11,-80],[12,-54],[19,-35],[20,-26.3]]);
 slab(-99,-59,2.63,16,17,35,'Denim');
 slab(-97,-61,37.7,10,11,6,'Slate');
 const tx=-72,tz=-57;
 for(const [y,w,d,h]of [[2.66,26,25,27],[29.66,22,21,27],[56.66,18,17,9],[65.66,13,13,6.7]]){
  slab(tx,tz,y,w,d,h,'Glass',3.6,true)
 }
 for(let k=-3;k<=3;k++){
  const h=13-Math.abs(k)*2.71;
  box('Gold',tx+1.62*k,72+h*.5,tz,1.67,h,7.3);
  box('Suite',tx+1.62*k,72+h*.5,tz+3.68,.68,h-.69,.31)
 }
 for(const [y,h,w,d]of [[29.66,27,22,21],[56.66,9,18,17],[65.66,6.7,13,13]]){
  for(const side of [-1,1]){
   const x=tx+side*(w/2-.55);
   rod('Suite',x,y+.18,tz+d/2+.4,x,y+h,tz+d/2+.4,.266)
  }
 }
 rod('Bright',tx,80,tz,tx,88,tz,.47);jewel('Crown',tx,88.7,tz,.84);
 // A tapered blue office sail with a sloping roof and a glazed notch.
 function sail(x,z,H){
  const corners=[[-10,10], [11,10], [11,-10], [-10,-10]];
  const tip=[[-5,7],[10,5],[10,-6],[-5,-7]];
  const V=(i,t)=>[x+T.MathUtils.lerp(corners[i][0],tip[i][0],t),2.65+t*(H-(i===1||i===2?10:0)),z+T.MathUtils.lerp(corners[i][1],tip[i][1],t)];
  for(let n=0;n<4;n++){
   const j=(n+1)%4;
   quad(n%2?'Denim':'Glass',V(n,0),V(j,0),V(j,1),V(n,1));
   rod('Ice',...V(n,0),...V(n,1),.39);
   rod('Snow',...V(n,1),...V(j,1),.51);
   const L=(u,t)=>V(n,t).map((v,k)=>v+(V(j,t)[k]-v)*u);
   for(let b=0;b<6;b++){
    rod(b===3?'Ice':'Slate',...L(b/6,0),...L(b/6,1),.215);
    for(let r=2;r<18;r++){
     if(rand()>.38)continue;
     const t=r/18;
     rod(b%2?'Office':'Suite',...L((b+.18)/6,t),...L((b+.91)/6,t),.49)
    }
   }
   rod('Office',...V(n,.954),...V(j,.954),.3)
  }
  quad('Slate',V(0,1),V(1,1),V(2,1),V(3,1))
 }
 sail(-42,-64,63);
 slab(-29,-41,2.62,15,16,31,'Glass');
 slab(-55,-34.6,2.64,16,13,31,'Denim');
 slab(-87,-34.6,2.63,15,13,24,'Dark');
 // The wheel and the stepped hotel bookend a rising sweep of open night sky.
 slab(85,-70,2.65,9,12,21,'Dark');
 liner(98,-57,11.4,11,37);
 liner(98,-57,8.8,9,9.6,40.3);
 const wx=48,wy=37.1,wz=-42,R=28;
 for(const s of [-1,1])for(const d of [-1,1])rod('Gold',wx,wy,wz+2*d,wx+s*14,2.72,wz+d*8.5,1.11);
 rod('Bronze',wx,wy,wz-6,wx,wy,wz+7,2.15);
 round('Granite',wx,3.6,wz,21,2.05,11);
 round('Gold',wx,4.76,wz,20,.6,10.5);
 for(const a of [-24,-45,-92,25,77,107])spruce(a,-30,6+rand()*5);
 flush(rows[0]);
 const wheel=new T.Group();wheel.name='Solstice';wheel.position.set(wx*.001,wy*.001,wz*.001);rows[0].add(wheel);
 for(const [r,k,b]of [[R,'Gold',.89],[R-1.2,'Crown',.26],[.82*R,'Bright',.31],[6,'Gold',.82],[4.3,'Crown',.49]]){
  const ring=new T.TorusGeometry(r,b,6,96);
  part(ring,k,0,0,0,1,1,1);ring.dispose()
 }
 for(let j=0;j<28;j++){
  const a=j*Math.PI/14,x=Math.cos(a),y=Math.sin(a);
  rod(j%2?'Gold':'Bright',0,0,0,x*R,y*R,0,j%2?.15:.24);
  if(!(j%2)){
   rod('Gold',x*R,y*R,0,x*(R+1.7),y*(R+1.7),0,.47);
   jewel(j%4?'Merlot':'Glass',x*(R+1.65),y*(R+1.65),0,2.18);
   jewel('Lamps',x*(R+1.65),y*(R+1.65),1.44,1.11)
  }
 }
 jewel('Gold',0,0,0,3.67);jewel('Crown',0,0,1.94,2.25);flush(wheel);
 // Quieter middle ground. A low brick ferry hall on the west quay and a
 // concert hall with three unfurling shell roofs on its own point.
 bank(-1,[[17,-25.85],[20,-9],[21,3],[18,19],[20,30.15]]);
 bank( 1,[[20,-25.85],[21,-13],[20,1],[23,14],[31,30.15]]);
 liner(-92,-11,15.4,11.5,29,2.65,'Denim');
 round('Slate',-92,32,-11,11,1.85,7);
 round('Gold',-92,33,-11,11,.44,7);
 slab(-55,-13,2.8,26.5,19,19.5,'Slate');
 box('Gold',-55,19.22,-13,27.35,1,20);
 for(const sx of [-55,-46,-64])box('Slate',sx,23.4,-12,5,2.2,6);
 box('Granite',-69,3.58,12,60,2,20);
 box('Brick',-69,9.7,12,59,11.1,17.7);
 box('Bright',-69,14.48,12,60,.71,18.5);
 box('Glass',-69,16,12,60,2.36,18.8);
 box('Snow',-69,17.23,12,60.6,.55,19.2);
 for(const x of [-94,-87,-80,-73,-66,-59,-52,-45]){
   box('Dark',x,8.7,21,4.76,6.52,.4);
   box('Suite',x,8.72,21.22,3.92,5.66,.27);
   box('Bronze',x,9,21.46,.33,6,.29);
   box('Gold',x,10,21.46,4.31,.29,.25);
   box('Pearl',x+3.42,9.8,21,.66,9.65,1)
 }
 // Copper barrel vault over the passenger entrance.
 const vault=(x,cy,z,r,l,a)=>[x+Math.cos(a)*r,cy+Math.sin(a)*r,z+l];
 for(let j=0;j<18;j++){
   const a=j*Math.PI/18,b=(j+1)*Math.PI/18,V=(s,t)=>vault(-61,15,12,9.45,s,t);
   quad('Glass',V(-10,a),V(10,a),V(10,b),V(-10,b));
   for(const s of [-10,-3,3,10])rod('Gold',...V(s,a),...V(s,b),.31);
   quad('Dark',V(10,a),V(10,b),[-61,15,22],[-61,15,22]);
   if(j%2===0)rod('Suite',-61,15,22.35,...V(10,a),.31)
 }
 for(const x of [-71,-51])box('Bright',x,10.1,22,1.6,13,2.5);
 box('Gold',-61,13.9,23,23,1,6);
 box('Snow',-61,14.5,23,23,.34,6);
 for(const x of [-107,-31,-26])spruce(x,x===-26?22:9,x===-107?17:9);
 // Arched footbridge. A clear path under the midpoint for the animated boat.
 const bridge=(j,s)=>{const u=j/32;return [-23+46*u,3.74+7.84*(1-(2*u-1)**2),3+3.4*s]};
 for(let j=0;j<32;j++){
  const A=bridge(j,0),B=bridge(j+1,0),a=Math.atan2(B[1]-A[1],B[0]-A[0]);
  box('Bronze',(A[0]+B[0])/2,(A[1]+B[1])/2,3,Math.hypot(B[1]-A[1],B[0]-A[0])+.09,1.06,7,a);
  for(const s of [-1,1]){
   const P=bridge(j,s),Q=bridge(j+1,s);
   rod('Crown',...P,...Q,.28);
   if(j%2===0)rod('Bright',...P,P[0],P[1]+2.3,P[2],.18);
   P[1]+=2.25;Q[1]+=2.25;rod('Gold',...P,...Q,.27)
  }
 }
 for(const x of [-25,25])for(const zz of [-1,7])lamp(x,zz,6);
 // Asymmetric, pearl-glazed canopies. Ribs follow a doubly curved surface.
 const theatre=(x,z,rx,rz,height,side)=>{
  const skin=(u,v)=>[x+side*rx*(u+.14*v*v*(1-u)),8+height*(1-(1-u)**1.46)*(1-.302*v*v),z+rz*v*(1-.73*u)];
  for(let i=0;i<12;i++){
   const a=i/12,b=(i+1)/12;
   for(let j=0;j<12;j++){
    const v=j/6-1,w=(j+1)/6-1;
    let coords=[skin(a,v),skin(a,w),skin(b,w),skin(b,v)];if(side<0)coords.reverse();
    quad(j<8?'Snow':'Pearl',...coords);
    if(i%4===0)rod('Porcelain',...skin(a,v),...skin(a,w),.15);
    if(j%4===0)rod('Porcelain',...skin(a,v),...skin(b,v),.125)
   }
   for(const s of [-1,1]){
    const p=skin(a,s),q=skin(b,s),f=[p[0]-side*rx*.46*a,7.7,p[2]],g=[q[0]-side*rx*.46*b,7.7,q[2]];
    let coords=[f,g,q,p];if(side*s<0)coords.reverse();
    quad('Glass',...coords);
    if(i%2===0)rod('Gold',...p,...f,.21);
    rod('Bright',...p,...q,.33);
    if(i>0&&i%3===0)rod('Suite',p[0],p[1]-.55,p[2]+s*.1,f[0],f[1],f[2]+s*.1,.36)
   }
  }
  for(let j=0;j<12;j++){
   const p=skin(1,j/6-1),q=skin(1,(j+1)/6-1);
   const f=[p[0]-side*rx*.46,7.7,p[2]],g=[q[0]-side*rx*.46,7.7,q[2]];
   let coords=[f,p,q,g];if(side<0)coords.reverse();
   quad('Glass',...coords);rod('Bright',...p,...q,.22);
   if(!(j%2))rod('Gold',...p,...f,.21)
  }
 };
 // The larger shell sits to the right of the wheel's hub.
 round('Granite',73,3.48,2,36.5,2.1,23);
 round('Gold',73,4.49,2,35.7,.46,22.6);
 round('Dark',73,6.42,2,34,3.5,21.2);
 round('Suite',73,6.07,2,34.1,1.16,21.35);
 round('Pearl',73,8.12,2,34.7,.57,21.72);
 theatre(57,-6,23,12.4,20,1);
 theatre(60,9,17,8.9,14.3,-1);
 theatre(71,11,25,10.7,16.7,1);
 for(const x of [98,102,107])spruce(x,22+(x-102)*.78,9+(x%5));
 for(const x of [34,43,85,94])lamp(x,26,4.4);
 flush(rows[1]);
 // Two low promontories frame an open basin. Keep the near edge clear.
 bank(-1,[[20,30.5],[24,43],[31,51],[39,57],[47,63],[51,71],[52,80.8]]);
 bank(1,[[31,30.5],[36,36],[38,47],[35,55],[29,60],[25,67],[25,80.8]]);
 // Paving follows the quay edge. Snow is confined to ledges, never a white carpet.
 for(const [sgn,pts] of [[-1,[[-29,32],[-31,44],[-47,56],[-58,63],[-65,76]]],[1,[[42,33],[47,43],[46,55],[37,65],[34,77]]]]){
  const curve=pts.map(([x,z])=>[x,2.85,z]);fin('Bright',curve,.21);
  for(const [x,z]of pts)lamp(x,z,3.7+rand());
  for(let n=0;n<4;n++){
   const X=sgn*(76+n*9);
   box('Granite',X,2.71,58,.28,.16,43)
  }
 }
 // West: a short diagonal, warmly lit streetcar at a two-lamp stop.
 function tram(x,z,a){
  const ca=Math.cos(a),sa=Math.sin(a);
  function segment(k,u,y,v,w,h,d){turnY(k,x+ca*u+sa*v,y,z-sa*u+ca*v,w,h,d,a)}
  for(const v of [-1.8,1.8])segment('Gold',3,2.78,v,58,.29,.35);
  for(const v of [-11,11])segment('Dark',v,3.7,0,5.2,1.88,6.7);
  segment('Merlot',0,6,0,30,4.22,7.4);
  segment('Bright',0,7.5,0,30.3,.57,7.71);
  segment('Dark',0,9.63,0,29.6,3.9,7);
  for(let i=-4;i<=4;i++)for(const v of [-3.6,3.6])segment(i===2?'Office':'Windows',3.14*i,9.72,v,2.58,2.95,.21);
  for(const u of [-14.89,14.89])segment('Suite',u,9.76,0,.39,3.05,5.62);
  segment('Bronze',0,11.8,0,31,1.05,8.2);
  segment('Snow',0,12.32,0,30.9,.45,8.3);segment('Dark',0,12.8,0,11,.67,4)
 }
 tram(-80,49,-.22);
 for(const [x,z,h]of [[-105,64,9],[-99,68,12],[-91,65,7],[-46,39,11],[-40,42,7],[104,44,11],[94,49,8],[71,37,6]])spruce(x,z,h);
 // East: a public stair and a light canopy on a low passenger pier.
 for(let i=0;i<5;i++)box('Granite',68,2.81+i*.48,63-i*1.52,44-i*1.8,.55,1.61);
 box('Granite',68,4.22,50,37,3.1,14);
 box('Dark',68,7.3,50,28,4.5,10);
 for(let j=0;j<9;j++)box('Suite',56+j*3,7.58,55.17,2.45,3.72,.38);
 box('Gold',68,10,50,34,1.25,14.85);
 box('Snow',68,10.77,50,34.2,.36,15.1);
 for(const x of [52,84])for(const z of [44,56])rod('Gold',x,5,z,x,10,z,.42);
 box('Bronze',24,1.07,70,20,1.86,6.8);
 for(const x of [15,23])for(const z of [67,73]){rod('Gold',x,0,z,x,3.3,z,.34);jewel('Lamps',x,3.57,z,.39)}
 for(const [x,z]of [[-105,75],[-72,75],[-94,33],[96,71],[101,31]])lamp(x,z,6.3);
 // Perimeter trim and two small seating bays leave the middle unobstructed.
 for(const s of [-1,1]){
  const end=s===1?31:59;
  edge('Gold',end*s,78.5,110*s,78.5,2.94,.65,.41);
  for(let i=0;i<2;i++){
   const x=(81+i*17)*s,z=s<0?36:68;
   box('Bronze',x,3.58,z,8,.63,2.2);
   for(const j of [-1,1])box('Gold',x+j*3,3.1,z,.53,.96,1.84)
  }
 }
 for(const x of [-73,-77,-81])box('Bright',x,2.83,66,2.4,.2,5.6);
 for(const x of [87,92]){rod('Bronze',x,2.65,40,x,10,40,.2);box('Merlot',x+1.36,8.76,40,2.67,2,.15)}
 flush(rows[2]);
 for(const g of [cube,spire,pin,sphere,drum])g.dispose();
 return {scene:root,animations:template.animations,wheel}
}
