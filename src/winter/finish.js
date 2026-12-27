// A small seamless grain field sampled in object space. All relief is geometry.
function finishMaterials(T,rig){
 const N=256,field=new Uint8Array(N*N*4);
 let seed=27;
 for(let i=0;i<N*N;i++){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  const v=seed>>>24;
  field.set([v,v,v,255],i*4)
 }
 const grain=new T.DataTexture(field,N,N,T.RGBAFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;
 grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true;
 const latch={value:0},sun={value:0};
 function finish(m,key,glsl){
  m.customProgramCacheKey=()=>key;
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{metalGrain:{value:grain},latch,sun});
   shader.vertexShader='varying vec3 vSlate;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vSlate=(modelMatrix*vec4(transformed,1.)).xyz;');
   shader.fragmentShader='varying vec3 vSlate; uniform sampler2D metalGrain; uniform float latch; uniform float sun;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',glsl+'\n#include <opaque_fragment>')
  }
 }
 const kinds=new Set();
 for(const s of [rig.front,rig.main])s.traverse(o=>{if(o.isMesh)kinds.add(o.material)});
 for(const m of kinds){
  const n=m.name;
  if(n==='Rosewood lacquer'){
   m.roughness=.62;
   finish(m,'lacquer',`
   vec2 uv=vSlate.xy;
   float r=length(uv);
   float sil=texture2D(metalGrain,uv*23.).r-.5;
   float flow=texture2D(metalGrain,uv*vec2(.5,.24)).r-.5;

   float lacquer=1.06-.66*smoothstep(.023,.125,r)+.07*sil+.05*flow;
   float sheen=exp(-pow(abs(uv.x+uv.y*.53+.023)*39.,2.));
   float core=smoothstep(.013,.028,length(uv-vec2(.001,-.002)));
   float edge=exp(-abs(r-.023)*760.);
   outgoingLight=outgoingLight*vec3(.96,.30,.44)*lacquer+vec3(.058,.002,.004)*sheen;
   outgoingLight*=mix(.31+.69*core,1.,latch);
   outgoingLight+=vec3(.42,.17,.05)*latch*exp(-abs(uv.x)*150.)+vec3(.033,.008,.001)*edge;
   `);
  }
  if(n==='Delft stone'||n==='Cloud basalt'||n==='Night ceramic'){
   m.envMapIntensity=.45;
   finish(m,'blueStone',`
    vec2 uv=vSlate.xz+vSlate.yy;
    float cloud=texture2D(metalGrain,uv*.041).r-.5;
    float sparkle=texture2D(metalGrain,uv*7.).r-.5;
    float r=length(vSlate.xz);
    outgoingLight*=vec3(.30,.42,.61)*(.75+.66*cloud+.08*sparkle);
    outgoingLight+=vec3(.008,.017,.032)*exp(-abs(r-.32)*14.);
   `);
  }
  if(n==='Crema luna'){
   m.color.setRGB(.71,.73,.77);m.envMapIntensity=.56;
   finish(m,'ivory',`
    vec2 uv=vSlate.xz+vec2(.0,vSlate.y*.5);
    float cloud=texture2D(metalGrain,uv*.12).r-.5;
    float fine=texture2D(metalGrain,uv*.41).r-.5;
    float grain=texture2D(metalGrain,uv*7.).r-.5;

    outgoingLight*=vec3(.91,.943,.98)*(.99+.244*cloud+.15*fine+.03*grain);
    outgoingLight+=vec3(.068,.057,.039)*sun;
   `)
  }
  if(['Bordeaux','Velvet','Wine enamel','Vermilion','Cardinal'].includes(n)){
   m.envMapIntensity=.52;
   finish(m,'redEnamel',`
    vec2 uv=vSlate.xy+vSlate.zz*.21;
    float silk=texture2D(metalGrain,uv*vec2(1.3,7.)).r-.5;
    float gloss=exp(-pow(abs(uv.x+uv.y*.42+.04)*17.,2.));
    outgoingLight*=vec3(1.06,.43,.68)*(.78+.44*gloss+.075*silk);
    outgoingLight+=vec3(.038,.008,.002)*sun;
   `)
  }
  if(n==='Onyx'||n==='Ultramarine'||n==='Lapis'){m.envMapIntensity=.44;m.color.b*=1.43}
  if(n==='Gilt'||n==='Champagne'||n==='Foil'){m.envMapIntensity=1.24}
  if(n==='Champagne edge'||n==='Pale gold'||n==='Honey facet'){
   m.envMapIntensity=1.7;m.emissive.copy(m.color).multiplyScalar(.09)
  }
 }
 return {latch,sun,grain}
}
