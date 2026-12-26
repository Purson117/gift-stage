import { sample, createGift, pack, decode64 } from './gift.js';
const $=s=>document.querySelector(s);
const form=$('#studio'),viewer=$('#viewer'),result=$('#result');
const offline=$('#offline').textContent;
const fields=['月亮 · Luna','星光 · Stella','太阳 · Solis'];
const q=i=>document.querySelectorAll('.card')[i];
for (const name of ['to','from','occasion'])$('#'+name).value=sample[name];
for(const [i,name] of fields.entries()){
  const part=document.createElement('details');
  part.className='card';part.open=i===0;
  part.innerHTML='<summary><i>0'+(i+1)+'</i>'+name+'</summary>'+
    '<label>牌面祝福<input class="wish" required></label>'+
    '<div class="letter"><label><span class="titleLabel">礼物标题</span><input class="title" required></label>'+
    '<label>打开后读到的内容<textarea rows="4" required></textarea></label></div>';
  part.querySelector('.wish').value=sample.wishes[i];
  part.querySelector('.title').value=sample.letters[i].title;
  part.querySelector('textarea').value=sample.letters[i].text;
  $('#cards').append(part);
}
function sync(){
  const one=form.elements.mode.value==='one';
  $('#rule').textContent=one?'三张牌可以写不同的祝福，启封后读同一封信。':'每张都能重抽。对方可以挑一个最喜欢的约定。';
  for(let i=0;i<3;i++){
    const group=q(i).querySelector('.letter');
    group.hidden=one&&i>0;
    group.querySelectorAll('input,textarea').forEach(el=>el.disabled=group.hidden);
  }
  $('.titleLabel').textContent=one?'共用的礼物标题':'礼物标题';
  $('#lock').hidden=!$('#locked').checked;
  $('#answer').required=$('#locked').checked;
  $('#answer').disabled=!$('#locked').checked;
  $('#msg').textContent='';
}
form.addEventListener('change',sync);sync();
form.addEventListener('invalid',e=>{const part=e.target.closest('details');if(part)part.open=true},true);
function readForm(){
  const letters=[],wishes=[];
  for(let i=0;i<3;i++){
    wishes.push(q(i).querySelector('.wish').value.trim());
    if(form.elements.mode.value==='three'||!i)letters.push({
      title:q(i).querySelector('.title').value.trim(),text:q(i).querySelector('textarea').value.trim()
    });
  }
  const to=$('#to').value.trim(),from=$('#from').value.trim(),occasion=$('#occasion').value.trim();
  const hint=$('#locked').checked?$('#hint').value.trim():'';
  const answer=$('#locked').checked?$('#answer').value.trim():'';
  if($('#locked').checked&&!answer)throw Error('请先写下暗号答案。');
  if(!occasion||wishes.some(x=>!x)||letters.some(item=>!item.title||!item.text))throw Error('请补上开场、牌面祝福和礼物内容。');
  return createGift({v:1,to,from,occasion,wishes,letters,hint,sound:$('#sound').checked},answer);
}
const template=offline?Promise.resolve(new TextDecoder().decode(decode64(offline))):
  fetch('./card.html').then(r=>{if(!r.ok)throw Error();return r.text()});
const marker='id="payload" type="application/octet-stream">';
function render(html,token){
  if(!html.includes(marker))throw Error('模板加载失败，请重新打开页面。');
  return html.replace(marker,marker+token);
}
function download(html,name){
  const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
let seq=0;
async function act(action){
  const n=++seq;
  if(!form.reportValidity())return;
  $('#msg').textContent='正在准备礼物…';
  try{
    const [data,html]=await Promise.all([readForm(),template]);
    if(n!==seq)return;
    const token=pack(data);
    const baked=render(html,token);
    if(action==='save')download(baked,'gift.html');
    else if(action==='share'){
      const target=new URL('./card.html',location.href);target.hash=token;
      $('#url').value=target.href;$('#test').href=target.href;
      $('#copy').textContent='复制链接';
      $('#tip').textContent=(data.seal?'记得把提示留给对方，答案不在链接里。':'持有链接的人都能阅读礼物。')+'请先试开一次。长链接如被截断，可改发下载的 HTML 文件。';
      result.showModal();
    }else{
      viewer.srcdoc=baked;
      if(action==='preview'&&matchMedia('(max-width:760px)').matches)$('#stage').scrollIntoView({block:'start'});
    }
    $('#msg').textContent='';
  }catch(e){if(n===seq)$('#msg').textContent=e.message==='context'?'暗号功能需要 HTTPS 或支持本地加密的浏览器。':e.message||'加载失败，请刷新后再试。'}
}
form.oninput=()=>{++seq;$('#msg').textContent='修改后点「预览」，从开场体验新版。'};
form.onsubmit=e=>{e.preventDefault();act($('#share').hidden?'preview':'share')};
$('#preview').onclick=$('#again').onclick=()=>act('preview');
$('#download').onclick=()=>act('save');
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('#url').value);$('#copy').textContent='已复制'}
  catch{$('#url').select();$('#copy').textContent='请手动复制已选中的链接'}
};
if(offline||location.protocol==='file:'){
  $('#share').hidden=true;$('#example').hidden=true;
  $('#download').textContent='保存可直接打开的礼物 HTML ↓';
}
act('initial');
