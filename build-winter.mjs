import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';

const read=name=>readFileSync(name,'utf8');
const src=name=>read('src/winter/'+name);
const imports={};
for(const id of ['three','buffer','loader']){
  const code=read('vendor/'+id+'.js').replaceAll("from './three.js'","from 'three'").replaceAll("from './buffer.js'","from 'buffer'");
  imports[id]='data:text/javascript;base64,'+Buffer.from(code).toString('base64');
}
const models=['Doors','Clasp','Keepsake','Moon','SH'].map(id=>{
  const bytes=readFileSync('assets/winter/'+id+'09.glb');
  if(bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(8)!==bytes.length)throw Error('Invalid model '+id);
  return '<script type="application/octet-stream" id="'+id+'">'+gzipSync(bytes,{level:9}).toString('base64')+'</script>';
});
const play=['payload','finish','paper','sky','harbour','scene','light12','snow','book','invitation','machine'];
const parts={MAP:JSON.stringify({imports}),LICENSE:read('LICENSE')+'\n'+read('vendor/THREE-LICENSE.txt'),
  RIG:src('rig09.mjs'),SCORE:src('chimes.js'),PARTICLES:src('particles09.js'),
  PLAY:play.map(name=>src(name+'.js')).join('\n'),ASSETS:models.join('\n')};
const page=src('stage.tpl').replace(/@@([A-Z]+)@@/g,(_,key)=>parts[key]);
if(page.split('@@WINTER_PAYLOAD@@').length!==2||page.includes('>undefined<'))throw Error('Incomplete winter build');
writeFileSync('docs/newyear.html',page);
const result=await Bun.build({entrypoints:['./src/winter/studio.js'],target:'browser',format:'iife',minify:true});
if(!result.success)throw Error(result.logs.join('\n'));
const script=await result.outputs[0].text();
if(/<\/script/i.test(script))throw Error('Unexpected script terminator');
const studio=src('studio.html').replace('{{STYLE}}',()=>src('studio.css')).replace('{{STUDIO}}',()=>script);
writeFileSync('docs/newyear-studio.html',studio.replace('{{OFFLINE}}',''));
if(process.argv.includes('--offline')){
  mkdirSync('out',{recursive:true});
  writeFileSync('out/New-Year-Studio.html',studio.replace('{{OFFLINE}}',()=>Buffer.from(page).toString('base64')));
}
console.log('Built New Year');
