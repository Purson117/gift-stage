// One set for both dioramas. Metres, y up. Door lighting and advancing
// the animation mixer belong to the existing controller.
function interior12(scene, floor, frontFill){
 const [key,rim]=scene.children.filter(q=>q.isDirectionalLight);
 const sky=scene.children.find(q=>q.isHemisphereLight);
 key.position.set(-3.06,3.07,1.71);
 key.color.set(0xffdeb4);key.intensity=3.15;
 rim.position.set(2.75,1.65,-3.1);rim.color.set(0x90caff);rim.intensity=1.85;
 sky.color.set(0xb0ceff);sky.groundColor.set(0x76454a);sky.intensity=.28;
 frontFill.position.set(.6,.33,1);frontFill.color.set(0xb0ceff);frontFill.intensity=.36;
 if(key.castShadow){
   Object.assign(key.shadow.camera,{left:-.243,right:.243,bottom:-.233,top:.233,near:3.94,far:5.12});
   key.shadow.camera.updateProjectionMatrix();
   key.shadow.normalBias=.00027;key.shadow.bias=-.000055;
 }
 // Illuminate the banks from within the box as they lift. The source
 // follows the quay, so its falloff also survives manual orbit.
 const bank=scene.getObjectByName('Quays');
 const lantern=new T.PointLight(0xffad52,0,.151,2);
 bank.add(lantern);lantern.position.set(-.012,.034,.024);
 const tide={value:0},rise={value:0},sun=finish.sun;
 const grain={value:finish.grain};
 function model(m,id,body){
   const previous=m.onBeforeCompile;
   const key=m.customProgramCacheKey();
   m.customProgramCacheKey=()=>key+'-winter-'+id;
   m.onBeforeCompile=(s,renderer)=>{
     previous.call(m,s,renderer);
     Object.assign(s.uniforms,{tide,rise,sun12:sun,dither12:grain});
     s.vertexShader='varying vec3 pos12;\n'+s.vertexShader.replace('#include <project_vertex>',
       '#include <project_vertex>\npos12=(modelMatrix*vec4(transformed,1.)).xyz;');
     s.fragmentShader='varying vec3 pos12; uniform float tide,rise,sun12; uniform sampler2D dither12;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
        '{vec3 p=pos12;float band=p.x+.48*p.y-.139+.18*p.z;float gleam=exp(-pow(abs(band+.046)*13.,2.));float cut=smoothstep(-.055,.1,band);\n'+body+'\n}\n#include <opaque_fragment>');
   };
 }
 // The same directional falloff crosses the lid, mouldings, case and plinth.
 // Finer details retain their independent normals and roughness.
 const metals=new Set(['Gilt','Champagne','Foil','Oxide','Brushed shadow']);
 const body=new Set();scene.getObjectByName('Housing').traverse(o=>{if(o.isMesh)body.add(o.material)});
 scene.getObjectByName('Lid').traverse(o=>{if(o.isMesh)body.add(o.material)});
 for(const m of body){
   const n=m.name;
   if(metals.has(n)){
     m.envMapIntensity=1.31;
     model(m,'fillet',`
       float ribbon=exp(-pow(abs(band+.058-.006*sin(tide*.56))*48.,2.));
       float silver=exp(-pow(abs(band-.11)*39.,2.));
       outgoingLight*=mix(vec3(1.16,.94,.71),vec3(.29,.38,.67),cut)*(.49+.78*gleam+1.60*ribbon+1.46*silver);
       outgoingLight*=1.-.46*smoothstep(.185,.246,p.y);
       outgoingLight+=vec3(.36,.18,.068)*sun12*(.17+gleam);
     `);
   }else if(['Ultramarine','Lapis','Onyx'].includes(n)){
     m.envMapIntensity=.26;m.roughness=.43;
     model(m,'midnight',`
       float pool=exp(-pow(length((p.xy-vec2(-.026,.181))*vec2(10.,14.)),2.));
       vec2 lightWall=(p.xy-vec2(-.085,.194))*vec2(14.8,19.5);
       float edgeGlow=exp(-dot(lightWall,lightWall))*rise*smoothstep(.044,.078,-p.z);
       float dusk=exp(-pow(length((p.xy-vec2(.079,.178))*vec2(18.,21.)),2.))*rise*smoothstep(.044,.078,-p.z);
       outgoingLight=outgoingLight*vec3(.41,.59,.9)*(.39+.81*gleam)
          +vec3(.022,.055,.118)*gleam*(1.-cut)*.69+vec3(.034,.014,.006)*pool*rise
          +vec3(.093,.042,.015)*sun12*pool
          +vec3(.154,.101,.071)*edgeGlow+vec3(.027,.059,.114)*dusk;
     `);
   }else if(['Wine enamel','Bordeaux','Velvet','Cardinal','Vermilion'].includes(n)){
     m.roughness=n==='Velvet'?.57:.29;m.envMapIntensity=.48;
     model(m,'enamel',`
       float softness=exp(-pow(abs(band+.071-.004*cos(tide*.56))*25.,2.));
       float shade=smoothstep(.008,.108,p.y);
       float lip=exp(-abs(.113-p.y)*105.);
       outgoingLight*=mix(vec3(1.18,.87,.76),vec3(.48,.68,1.1),cut)*(.58+.61*shade+.41*gleam)*(1.-.52*lip);
       float facing=max(0.,dot(normal,normalize(vViewPosition)));
       float satin=pow(1.-facing,2.5);
       float ribbon=smoothstep(.166,.19,p.y);
       outgoingLight+=vec3(.47,.145,.095)*ribbon*(.14+.86*gleam)*satin;
       outgoingLight+=vec3(.085,.014,.007)*softness*(.2+.8*shade)+vec3(.008,.013,.042)*smoothstep(.104,.138,p.x);
     `);
   }
 }
 // The plinth is below the four feet after scaling; ground contact is
 // evaluated on the actual stone surface, including the coarse-pointer path.

 floor.traverse(o=>{
   if(!o.isMesh||!o.visible||o.material.name!=='')return;
   const m=o.material;m.roughness=.43;m.metalness=.26;m.envMapIntensity=.47;
   model(m,'stone',`
     vec2 edge=max(abs(p.xz)-vec2(.103,.069),vec2(0.));
     float cover=smoothstep(.011,.058,length(edge));
     float foot=smoothstep(.007,.039,length(abs(p.xz)-vec2(.112,.079)));
     float cool=exp(-pow(abs(p.x-.192)*11.,2.));
     float warm=exp(-pow(length((p.xz-vec2(-.153,.096))*vec2(9.,6.)),2.));
     float noise=texture2D(dither12,p.xz*vec2(.14,.51)).r;
     float bounce=exp(-pow(abs(p.z-.089)*27.,2.))*exp(-pow(abs(p.x)*7.,2.));
     outgoingLight=(outgoingLight*.64+(vec3(.131,.089,.067)*warm+vec3(.018,.042,.114)*cool)*(.17+.83*smoothstep(-.016,.0,p.y))*(.22+.78*max(dot(normal,viewMatrix[1].xyz),0.)))
           *(.13+.87*cover)*(.23+.77*foot)*(.79+.33*noise)+vec3(.052,.003,.002)*bounce*cover;
   `);
 });
 const water=new Set();
 for(const n of ['Quays','Midtown','Horizon'])scene.getObjectByName(n).traverse(o=>{
   if(!o.isMesh||o.material.name!=='Midnight tide'||water.has(o.material))return;
   water.add(o.material);
   model(o.material,'river',`
     float rip=texture2D(dither12,vec2(p.x*.84,p.z*2.86+.009*tide)).r;
     float streak=exp(-pow(abs(p.x+.005+.004*(rip-.5))*139.,2.));
     float shore=smoothstep(.006,.019,abs(p.x));
     outgoingLight=outgoingLight*vec3(.32,.59,.95)+vec3(.008,.03,.072)
      +rise*vec3(.5,.22,.052)*(.4*shore+1.31*streak)*rip*rip*(1.+sun12*2.);
   `);
 });
 for(const plate of plates){
   const touched=new Set();
   plate.scene.traverse(o=>{
     if(!o.isMesh)return;
     const m=o.material,n=m.name;
     if(n.startsWith('Print')||n==='Cotton verso'){
       o.castShadow=o.receiveShadow=false;
       if(n.startsWith('Print')&&!touched.has(m)){
         model(m,'print','outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(1.155,1.122,1.096)*(.97+.066*gleam),smoothstep(.12,.21,p.z));');
         touched.add(m);
       }
       return;
     }
     if(shadow){o.receiveShadow=true;o.castShadow=!m.emissive.getHex()&&!/Boat/.test(o.name)}
     if(touched.has(m))return;touched.add(m);
     if(m.emissive.getHex())return;
     m.envMapIntensity=m.metalness>.56?.88:.34;
     model(m,'town',`
       float foot=smoothstep(.145,.158,p.y);
       float front=smoothstep(-.062,.071,p.z);
       float pool=exp(-pow(length((p.xz-vec2(-.01,.017))*vec2(13.,12.)),2.));
       outgoingLight*=mix(vec3(.49,.65,1.13),vec3(1.22,1.04,.96),front)*(.51+.49*foot)*(.67+.68*gleam+.71*pool);
       outgoingLight+=vec3(.054,.018,.003)*(1.-foot)*rise*pool;
     `);
   })
 }
 const lamps=lampPools12(plates);
 return ()=>{
   lamps();
   rise.value=smooth(bank.position.y,.115,.145);
   tide.value=reduce.matches?0:clock;
   lantern.intensity=rise.value*(.0124+.0008*Math.sin(tide.value*1.21)+sun.value*.004);
 }
}

// Resolve a small pool of radiance at the physical miniature lamps, never
// on the screen. Group nearby samples in the same mesh-local cell once.
function lampPools12(plates){
 const port=[],focal={value:1};
 for(const plate of plates){
   const pools=[];
   plate.scene.traverse(o=>{
     if(!o.isMesh)return;
     const n=o.material.name;
     const p={Lamps:[.011,.023,.111],Crown:[.012,.034,.083],Windows:[.012,.019,.062],Footlights:[.013,.018,.068]}[n];
     if(!p)return;
     const verts=o.geometry.attributes.position, samples=new Map(),v=new T.Vector3(),scale=o.getWorldScale(new T.Vector3());
     for(let i=0;i<verts.count;i++){
       v.fromBufferAttribute(verts,i);
       const cell=Math.round(v.x*scale.x/p[0])+','+Math.round(v.y*scale.y/p[0])+','+Math.round(v.z*scale.z/p[0]);
       let q=samples.get(cell);
       if(!q){q=[new T.Vector3(),0];samples.set(cell,q)}
       q[0].add(v);q[1]++
     }
     const g=new T.BufferGeometry().setFromPoints([...samples.values()].map(([a,k])=>a.multiplyScalar(1/k)));
     const level={value:0};
     const mat=new T.ShaderMaterial({
       transparent:true,depthWrite:false,blending:T.AdditiveBlending,
       uniforms:{focal,level,dia:{value:p[1]}},
       vertexShader:`uniform float focal,dia;
       void main(){vec4 v=modelViewMatrix*vec4(position,1.); v.z+=.0026;
         gl_Position=projectionMatrix*v;gl_PointSize=clamp(dia*focal/-v.z,1.,135.);}`,
       fragmentShader:`uniform float level;
       void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);
        gl_FragColor=vec4(1.,.57,.17,level*(exp(-5.6*d)+.55*exp(-58.*d))*max(0.,1.-d));}`
     });
     const pool=new T.Points(g,mat);pool.renderOrder=12;pool.name='Practical reflections '+n;
     pools.push([pool,o,level,p[2],n==='Lamps'?2.6:1]);
   });
   for(const a of pools)a[1].add(a[0]);
   port.push(pools);
 }
 return ()=>{
   focal.value=canvas.height*.5*rig.cam.projectionMatrix.elements[5];
   for(const [pool,o,level,k,norm] of port[city]){
     level.value=k*Math.min(1.35,o.material.emissiveIntensity/norm);
     pool.visible=level.value>.002&&!plain12;
   }
 };
}
