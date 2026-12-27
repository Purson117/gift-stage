export const sampleWinter={
  city:2,title:'新年第一场日出',date:'2027-01-01',time:'06:00',
  note:'你戴好围巾，我带两杯热咖啡。',
  bridges:['月桥南端','外白渡桥南端','雪港栈桥东侧'],
  lines:['六点，我在第一盏灯下等你。','晚了就说一声，别赶。','要是阴天，就去吃碗热面。']
};
function validWinter(data){
  const {city,title,date,time,note,bridges,lines}=data;
  const line=t=>typeof t==='string' && t.trim() && !/[\r\n\0]/.test(t);
  const trio=a=>Array.isArray(a)&&a.length===3&&a.every(line);
  if(![0,1,2].includes(city)||![title,date,time,note].every(line)||!trio(bridges)||!trio(lines))
    throw Error('请补全邀请券上的文字和三处约会地点。');
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||
     !Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)
    throw Error('请检查日期和时间。');
  return {city,title,date,time,note,bridges,lines};
}
export function packWinter(data){
  const bytes=new TextEncoder().encode(JSON.stringify(validWinter(data)));
  let binary='';
  for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(binary).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function unpackWinter(token){
  if(!/^[A-Za-z0-9_-]+$/.test(token))throw Error('请检查是否收到了完整的礼物链接。');
  const binary=atob(token.replaceAll('-','+').replaceAll('_','/'));
  const json=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,c=>c.charCodeAt(0)));
  return validWinter(JSON.parse(json));
}
export function winterStart(data){
  return new Date(data.date+'T'+data.time+':00+08:00').toISOString().slice(0,19).replace(/[-:]/g,'')+'Z';
}
