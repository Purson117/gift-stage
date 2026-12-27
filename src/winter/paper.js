// Metallic keepsake, real GLB and an orthographic pair of lacquered leaves.
function stream10(s){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
function wash(g,x,y,r,c){
 const a=g.createRadialGradient(x,y,0,x,y,r);
 for(const [k,v] of c)a.addColorStop(k,v);
 g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)
}
function sealStudio(){
 const front=rig.front;
 for(const k of ['DoorLeftGeo','DoorRightGeo'])front.getObjectByName(k).visible=false;
 const room=new T.Scene(),quad=new T.PlaneGeometry(1,1);
 room.background=new T.Color(.50,.39,.32);
 for(const [x,y,d,W,H,E,c] of [
  [-2,1,1,2.8,4.5,2.3,0xfff4e3],[1,1,2,2.3,1,3.1,0xffefdb],[2,-.7,.9,1.6,3,1.15,0xffdeb2],
  [.34,-1.5,1.8,2.1,.5,2.6,0xfffbf2],[1,2,-1,3,1.1,2.4,0xffce8f],
  [-.45,-.5,1.8,.22,2.5,3.6,0xfff9ee],[.08,1.3,1.2,.21,3,.09,0x652407]
 ]){
  const p=new T.Mesh(quad,new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(E),side:T.DoubleSide}));
  p.position.set(x,y,d);p.scale.set(W,H,1);p.lookAt(0,0,0);room.add(p)
 }
 const pm=new T.PMREMGenerator(r);
 front.environment=pm.fromScene(room,.018,.1,9).texture;
 pm.dispose();room.children.forEach(a=>a.material.dispose());quad.dispose();
 const rose={'Gilded brass':[0xf4aa46,.29],'Pale gold':[0xffdc90,.245],'Honey facet':[0xe59339,.32],'Brushed bronze':[0xcb7828,.33],'Champagne edge':[0xffeabc,.2],'Oxidised bronze':[0xa46124,.37]};
 const local=new Map(),strip={value:0};
 doorPin.traverse(a=>{
  if(!a.isMesh)return;
  const m=a.material;if(local.has(m)){a.material=local.get(m);return}
  const b=m.clone();a.material=b;local.set(m,b);
  if(rose[m.name]){
    const [t,k]=rose[m.name];b.color.setHex(t);b.roughness=k;b.metalness=.93;
    b.envMapIntensity=1.07;b.emissive.copy(b.color).multiplyScalar(.115);b.emissiveIntensity=1;
  }else if(m.name==='Ruby'){
    b.color.set(0xc00a2c);b.emissive.set(0x6d0113);b.emissiveIntensity=.85;b.roughness=.13;b.envMapIntensity=.64
  }else if(m.name==='Midnight enamel'){b.color.set(0x111523);b.roughness=.31;b.envMapIntensity=.22}
  // Reflected stripe from a moving strip light. Use real fragment positions
  // in view space, plus the actual face normal, to break up each flat facet.
  if(rose[m.name]||m.name==='Lacquer'||m.name==='Ruby'){
    const weight=m.name==='Lacquer'?.25:m.name==='Ruby'?.37:1;
    b.customProgramCacheKey=()=>'polish10';
    b.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,{lamp10:strip,alloy10:{value:weight}});
     shader.fragmentShader='uniform float lamp10; uniform float alloy10;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 pt=-vViewPosition.xy*45.45;
      float crossLight = pt.x + 0.64*pt.y + normal.x*.23 + normal.y*.20 + .46*sin(lamp10*.85);
      float bright10 = exp(-abs(crossLight-.24)*9.)+.42*exp(-abs(crossLight+.68)*18.);
      float depth10= .60+.36*smoothstep(.12,.91,length(pt));
      float line10=fract(sin(dot(floor(pt*410.),vec2(19.935,79.5)))*4137.6)-.50;
      float reflected10= .4+.58*max(0.,dot(normal,normalize(vec3(-.9,1.,1.))));
      outgoingLight*=mix(1.,depth10+.14*line10+.2*sin(5.*crossLight+.4),alloy10);
      outgoingLight+=vec3(1.,.84,.51)*bright10*reflected10*alloy10;
      #include <opaque_fragment>`);
    }
  }
 });
 // One contact penumbra in the clasp's space. No shadow in the panel artwork.
 const penumbra=new T.Mesh(new T.PlaneGeometry(.068,.068), new T.ShaderMaterial({
  uniforms:{strength:{value:0},axis:{value:new T.Vector2(1,1)},rise:{value:0}},
  transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;
   void main(){v=(uv-.5)*3.090909;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform vec2 axis;uniform float rise;uniform float strength;
   void main(){
    vec2 q=v/axis;
    float d=length(q);
    float contact=1.-smoothstep(.91,1.13+rise*.2,d);
    float fall=1.-smoothstep(.83,1.39+rise*.11,d);
    gl_FragColor=vec4(.123,.003,.023,strength*(.37*contact+.46*fall));
   }`
 }));
 penumbra.name='ClaspPenumbra';front.add(penumbra);
 function followClasp(t){
  const lift=smooth(t,.42,.99);
  penumbra.visible=t<.99;
  const a=penumbra.material.uniforms;
  a.strength.value=1-lift;
  a.rise.value=lift;
  a.axis.value.set(.32+.68*Math.abs(Math.cos(doorPin.rotation.y)),.28+.72*Math.abs(Math.cos(doorPin.rotation.x)));
  penumbra.scale.setScalar(doorPin.scale.x*(1+lift*.056));
  penumbra.position.set(doorPin.position.x+.00034,doorPin.position.y-.00124-.00095*lift,-.00275)
 }
 const panels=[-1,1].map(s=>{
  const mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({toneMapped:false}));
  mesh.position.z=-.003;front.add(mesh);return mesh
 });
 const edge=new T.DirectionalLight(0xffebcd,.97);front.add(edge);
 function resize(){
  const D=Math.min(2.2,Math.sqrt(3900000/(w*h))),W=Math.ceil(w*D/2)*2,H=Math.ceil(h*D);
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d'),L=Math.min(W,H),rnd=stream10(20270101),a=W/2,b=H/2;
  const bg=g.createLinearGradient(0,0,W,H);
  [[0,'#5e0618'],[.24,'#941021'],[.43,'#a41423'],[.68,'#80091e'],[1,'#46051a']].forEach(p=>bg.addColorStop(...p));
  g.fillStyle=bg;g.fillRect(0,0,W,H);
  wash(g,.52*W,.45*H,L*.84,[[0,'#ee4930cd'],[.48,'#e824180c'],[1,'#c1061100']]);
  // Folded light at the edges, leaving the title and the clasp untouched.
  for(const s of [-1,1]){
   g.save();if(s>0){g.translate(W,H);g.rotate(Math.PI)}
   for(let i=0;i<4;i++){
    g.beginPath();const X=W*(.22+.063*i),Y=H*(.38-.057*i);
    g.moveTo(0,0);g.lineTo(X,0);g.bezierCurveTo(X*.5,Y*.21,X*.36,Y*.86,0,Y);g.closePath();
    const silk=g.createLinearGradient(0,0,X,Y);
    silk.addColorStop(0,'#ffab5410');silk.addColorStop(.45,'#ff55240b');silk.addColorStop(.83,'#34001417');
    g.fillStyle=silk;g.fill()
   }g.restore()
  }
  const pix=g.getImageData(0,0,W,H),p=pix.data;
  for(let i=0;i<p.length;i+=4){const v=(rnd()+rnd()-1)*7;p[i]+=v;p[i+1]+=v*.7;p[i+2]+=v*.64}
  g.putImageData(pix,0,0);
  function foil(x,y,R,weight){
   g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
   const gold=g.createLinearGradient(-R*.8,-R*.7,R*.79,R*.87);
   [[0,'#9a4521'],[.29,'#ffdc86'],[.50,'#bc6037'],[.68,'#ffca78'],[1,'#6e2c16']].forEach(p=>gold.addColorStop(...p));
   g.fillStyle=g.strokeStyle=gold;
   for(let i=0;i<95;i++){
    const angle=TAU*(i+rnd()*.54)/95,dx=Math.cos(angle),dy=Math.sin(angle);
    const d=(.33+.67*rnd()**.54),u=.056+.23*rnd(),fall=.19*rnd();
    let endX=dx*d*R,endY=(dy*d+fall*d*d)*R;
    g.globalAlpha=weight*(.17+.67*rnd())*(portrait?.76:1);g.lineWidth=(.36+rnd()*.75)*D;
    g.beginPath();g.moveTo(dx*u*R,dy*u*R);g.quadraticCurveTo(dx*.76*d*R,dy*.76*d*R,endX,endY);g.stroke();
    const n=i%4===0?7:2;
    for(let j=0;j<n;j++){
     const q=d+.019+j*.023,S=D*(1-j/n)*(.4+1.4*rnd());
     g.beginPath();g.arc(dx*q*R,(dy*q+fall*q*q)*R,S,0,TAU);g.fill()
    }
    if(i%12===1){g.save();g.translate(endX,endY);g.scale(D,D);g.beginPath();g.moveTo(0,-5);g.quadraticCurveTo(.65,0,3,0);g.quadraticCurveTo(0,0,0,5);g.quadraticCurveTo(-.65,0,-3,0);g.quadraticCurveTo(0,0,0,-5);g.fill();g.restore()}
   }
   g.restore()
  }
  const portrait=H>W;
  foil(.059*W,(portrait?.153:.32)*H,L*.235,.60);
  foil(.954*W,(portrait?.857:.708)*H,L*.287,.7);
  if(!portrait)foil(.858*W,.18*H,L*.099,.39);
  for(let i=0;i<1400;i++){
   const x=rnd()*W,y=rnd()*H;
   if(Math.abs(x-a)<.27*W||rnd()<.22)continue;
   g.fillStyle='rgba(255,210,132,'+rnd()**3*.62+')';const v=(.17+rnd()*.98)*D;g.fillRect(x,y,v,v)
  }
  const seam=g.createLinearGradient(0,0,0,H);
  for(const [v,c] of [[0,'#edab4644'],[.10,'#edab4616'],[.28,'#edab4606'],[.48,'#fff293ae'],[.68,'#f2ac4718'],[.86,'#ffd38104'],[1,'#ffc06f45']])seam.addColorStop(v,c);
  g.fillStyle='#3d00114a';g.fillRect(a-.58*D,0,D*1.16,H);g.fillStyle=seam;g.fillRect(a-1.95*D,0,.85*D,H);g.fillRect(a+1.1*D,0,.85*D,H);
  for(let i=0;i<2;i++){
   const mesh=panels[i],m=mesh.material,tex=new T.CanvasTexture(c);tex.repeat.x=.5;tex.offset.x=.5*i;
   tex.colorSpace=T.SRGBColorSpace;m.map?.dispose();m.map=tex;m.needsUpdate=true;
   mesh.scale.set(w*coverScale*.5+coverScale*.12,h*coverScale*1.001,1)
  }draw(0)
 }
 function draw(t){
  const slide=smooth(t,1.05,2.28);
  panels.forEach((p,i)=>p.position.x=(i?1:-1)*(.25+.506*slide)*w*coverScale);
  strip.value=reduce.matches?0:clock;edge.position.set(2*Math.sin(clock*.71),1.7,1.6);edge.intensity=reduce.matches?.55:.77+.23*Math.sin(clock*.87);
 }
 return {resize,draw,followClasp,penumbra}
}
