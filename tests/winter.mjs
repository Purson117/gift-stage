import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {sampleWinter,packWinter,unpackWinter,winterStart} from '../src/winter/payload.js';
const file=p=>readFileSync(new URL('../'+p,import.meta.url));
test('the three invitations survive link and file export',()=>{
  for(const city of [0,1,2]){
    const gift={...sampleWinter,city,note:'巷口 & café ☕ </script>'};
    const token=packWinter(gift);
    assert.match(token,/^[a-zA-Z0-9_-]+$/);
    assert.deepEqual(unpackWinter(token),gift);
  }
});
test('broken city, ticket or calendar fields fail validation',()=>{
  for(const data of [{city:3},{bridges:[]},{lines:['a','b']},{date:'2027-02-29'},{time:'24:00'},{note:'\rtest'}]){
    assert.throws(()=>packWinter({...sampleWinter,...data}));
  }
  for(const s of ['','!','W10'])assert.throws(()=>unpackWinter(s));
});
test('calendar time respects UTC+8 even on the previous day',()=>{
  assert.equal(winterStart(sampleWinter),'20261231T220000Z');
  assert.equal(winterStart({date:'2028-02-29',time:'15:31'}),'20280229T073100Z');
});
test('the winter page contains every model, no external scripts and a single payload slot',()=>{
  const page=file('docs/newyear.html').toString();
  assert.equal(page.split('@@WINTER_PAYLOAD@@').length,2);
  assert.ok(!/<(?:script|img|link)[^>]+(?:src|href)="https?:|<video|window\.pose10|\/Users\/|\/Volumes\//.test(page));
  for(const id of ['Moon','SH','Keepsake','Doors','Clasp']){
    const mark='id="'+id+'">',start=page.indexOf(mark)+mark.length;
    const data=Buffer.from(page.slice(start,page.indexOf('</script>',start)),'base64');
    assert.ok(gunzipSync(data).equals(file('assets/winter/'+id+'09.glb')));
  }
  assert.ok(file('docs/index.html').includes('newyear-studio.html'));
  assert.ok(file('docs/newyear-studio.html').includes('newyear.html'));
});
