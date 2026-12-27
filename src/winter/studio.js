import { sampleWinter, packWinter } from './payload.js';

const $ = id => document.getElementById(id);
const form = $('studio');
const viewer = $('viewer');
const offline = $('offline').textContent.trim();
const local = !!offline || location.protocol === 'file:';
const cities = ['幻想城', '上海', '雪港'];
const marker = '@@WINTER_PAYLOAD@@';
let revision = 0;
let template;

for (const key of ['title', 'date', 'time', 'note']) $(key).value = sampleWinter[key];
form.elements.city.value = String(sampleWinter.city);
cities.forEach((_, i) => {
  $('bridge' + i).value = sampleWinter.bridges[i];
  $('line' + i).value = sampleWinter.lines[i];
});
if (local) {
  $('share').hidden = true;
  $('example').hidden = true;
  $('tarot').href = './Gift-Stage.html';
  $('download').textContent = '保存可直接打开的礼物 HTML ↓';
}

function readTicket() {
  return {
    city: Number(form.elements.city.value),
    title: $('title').value.trim(),
    date: $('date').value,
    time: $('time').value,
    note: $('note').value.trim(),
    bridges: cities.map((_, i) => $('bridge' + i).value.trim()),
    lines: cities.map((_, i) => $('line' + i).value.trim())
  };
}

// Keep the proof light. The complete 3D scene loads only on request.
function fit(id, text, width) {
  const node = $(id);
  node.textContent = text;
  node.removeAttribute('textLength');
  if (node.getComputedTextLength() > width) {
    node.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    node.setAttribute('textLength', width);
  }
}

function proof() {
  if (!viewer.hidden) return;
  const data = readTicket();
  // Show the address currently being edited without changing the opening city.
  const index = cities.findIndex((_, i) => document.activeElement === $('bridge' + i));
  const city = index < 0 ? data.city : index;
  const [year, month, day] = data.date.split('-');
  const date = data.date ? year + ' 年 ' + Number(month) + ' 月 ' + Number(day) + ' 日' : '';
  $('caption').textContent = '票面预览 · ' + cities[city];
  for (const id of ['frontCity', 'backCity']) $(id).setAttribute('href', '#city' + city);
  fit('faceTitle', data.title, 466);
  fit('faceTime', date + '　' + data.time, 466);
  fit('faceNote', data.note, 466);
  fit('meeting', data.bridges[city] ? data.bridges[city] + '见' : '', 397);
  data.lines.forEach((line, i) => fit('back' + i, line, 381));
}

function showTickets() {
  viewer.hidden = true;
  viewer.removeAttribute('srcdoc');
  $('proof').hidden = $('again').hidden = true;
  $('tickets').hidden = false;
  proof();
}

async function loadTemplate() {
  if (offline) {
    const binary = atob(offline);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  const response = await fetch('./newyear.html');
  if (!response.ok) throw Error();
  return response.text();
}

async function render(token) {
  try {
    template ??= loadTemplate();
    const html = await template;
    if (!html.includes(marker)) throw Error();
    return html.replace(marker, token);
  } catch {
    template = undefined;
    throw Error('礼物加载失败。请重试，或使用完整的离线制作页。');
  }
}

function download(html) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([html], {type: 'text/html;charset=utf-8'}));
  link.download = 'newyear-gift.html';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

function share(token) {
  const target = new URL('./newyear.html', location.href);
  target.hash = 'ny1=' + token;
  $('url').value = target.href;
  $('test').href = target.href;
  $('copy').textContent = '复制链接';
  $('result').showModal();
}

async function act(action) {
  const current = ++revision;
  $('msg').textContent = '';
  if (!form.reportValidity()) return;
  const data = readTicket();
  if (!data.title || data.bridges.some(place => !place)) {
    $('msg').textContent = '请写好邀请标题和三座城的见面地点。';
    return;
  }
  try {
    const token = packWinter(data);
    if (action === 'share') return share(token);
    $('msg').textContent = '正在准备礼物…';
    const html = await render(token);
    if (current !== revision) return;
    $('msg').textContent = '';
    if (action === 'download') return download(html);
    $('tickets').hidden = true;
    $('caption').textContent = '全程预览';
    $('proof').hidden = $('again').hidden = viewer.hidden = false;
    viewer.srcdoc = html;
    if (matchMedia('(max-width:760px),(max-height:490px)').matches) {
      $('stage').scrollIntoView({block: 'start'});
    }
  } catch (error) {
    if (current === revision) $('msg').textContent = error.message || '无法制作礼物，请重试。';
  }
}

form.addEventListener('input', () => {
  ++revision;
  $('msg').textContent = '';
  showTickets();
});
form.addEventListener('focusin', proof);
form.addEventListener('focusout', () => requestAnimationFrame(proof));
form.addEventListener('submit', event => {
  event.preventDefault();
  act(local ? 'preview' : 'share');
});
$('preview').onclick = $('again').onclick = () => act('preview');
$('download').onclick = () => act('download');
$('proof').onclick = () => { ++revision; $('msg').textContent = ''; showTickets(); };
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('url').value);
    $('copy').textContent = '已复制';
  } catch {
    $('url').focus();
    $('url').select();
    $('copy').textContent = '请手动复制已选中的链接';
  }
};
proof();
