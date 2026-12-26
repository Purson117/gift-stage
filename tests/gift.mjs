import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sample,pack,unpack,createGift,openLetters} from '../src/gift.js';

test('three promises round-trip as a URL fragment',async()=>{
  const gift=await createGift({...sample,to:'灯塔 ✨ / شمس'},'');
  const link=new URL('https://example.org/card.html');
  link.hash=pack(gift);
  assert.deepEqual(unpack(link.hash.slice(1)),gift);
  assert.equal(link.search,'');
});
test('one shared letter survives offline export',()=>{
  const gift={...sample,letters:[{title:'见面',text:'我们见面吧\n</script><p>☀</p>'}]};
  const packed=pack(gift);
  assert.match(packed,/^[A-Za-z0-9_-]+$/);
  assert.deepEqual(unpack(packed),gift);
});
test('riddles keep the hint and seal the letters',async()=>{
  const input={...sample,hint:'几点看日出？'};
  const data=unpack(pack(await createGift(input,'  六点  ')));
  assert.equal(data.hint,input.hint);
  assert.equal('letters' in data,false);
  assert.equal(JSON.stringify(data).includes('六点'),false);
  assert.equal(await openLetters(data.seal,'七点'),null);
  assert.deepEqual(await openLetters(data.seal,'六点'),input.letters);
});
test('reject incomplete gifts',()=>{
  for(const data of [{...sample,wishes:[]},{...sample,v:0},{...sample,seal:[]},
    {...sample,letters:undefined,seal:['abc','xyz','123']},{...sample,letters:[{},{}]}])
    assert.throws(()=>unpack(pack(data)));
  assert.throws(()=>unpack('!'));
});
test('standalone published template includes the model and all required controls',()=>{
  const card=readFileSync(new URL('../docs/card.html',import.meta.url),'utf8');
  const model=readFileSync(new URL('../assets/altar.glb',import.meta.url));
  assert.ok(card.includes(model.toString('base64')));
  assert.match(card,/<script id="payload" type="application\/octet-stream"><\/script>/);
  for(const id of ['enter','choice','answer','confirm','letterTitle','message','soundToggle'])
    assert.ok(card.includes('id="'+id+'"'));
  assert.doesNotMatch(card,/<(?:script|img|link)[^>]+(?:src|href)="https?:/);
});
