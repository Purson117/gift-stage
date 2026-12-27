// Run with Bun. The public site has no runtime dependencies outside this repo.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const text=f=>readFileSync(f,'utf8');
const b64=f=>readFileSync(f).toString('base64');
const inject=(str,key,value)=>str.replace('{{'+key+'}}',()=>value);
async function bundle(name){
  const result=await Bun.build({entrypoints:['./src/'+name+'.js'],target:'browser',format:'iife',minify:true});
  if(!result.success)throw new Error(result.logs.join('\n'));
  const code=await result.outputs[0].text();
  if(/<\/script/i.test(code))throw Error('Unexpected script terminator');
  return code;
}
mkdirSync('docs',{recursive:true});
const licenses=['LICENSE','assets/OFL.txt','vendor/THREE-LICENSE.txt'].map(text).join('\n');
let card=text('src/card.html');
for(const [k,v] of Object.entries({PAYLOAD:'',PLAYER:'/*\n'+licenses+'\n*/\n'+await bundle('player'),STYLES:text('src/card.css'),FONT:b64('assets/cinzel.woff2'),MODEL:b64('assets/altar.glb')}))card=inject(card,k,v);
const studio=inject(inject(text('src/studio.html'),'STYLE',text('src/studio.css')),'STUDIO',await bundle('studio'));
writeFileSync('docs/card.html',card);
writeFileSync('docs/index.html',inject(inject(studio,'WINTER','./newyear-studio.html'),'OFFLINE',''));
writeFileSync('docs/.nojekyll','');
if(process.argv.includes('--offline')){
  mkdirSync('out',{recursive:true});
  writeFileSync('out/Gift-Stage.html',inject(inject(studio,'WINTER','./New-Year-Studio.html'),'OFFLINE',Buffer.from(card).toString('base64')));
}
console.log('Built Gift Stage');
await import('./build-winter.mjs');
