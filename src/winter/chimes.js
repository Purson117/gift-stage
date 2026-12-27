// Original score, "One more second". Each cue belongs to a mechanical event.
const score=(()=>{
 let ac,out,send,bus,meter,grain,enabled=true;
 const toggle=$('#sound'),hz=n=>440*2**((n-69)/12);
 function init(){
  if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('silent');
   ac=new Audio({latencyHint:'interactive'});
   const comp=ac.createDynamicsCompressor();comp.threshold.value=-15;comp.ratio.value=3.2;comp.attack.value=.004;comp.release.value=.22;
   out=ac.createGain();out.gain.value=enabled?.76:0;meter=ac.createAnalyser();meter.fftSize=512;
   out.connect(comp).connect(meter).connect(ac.destination);
   send=ac.createGain();send.gain.value=.16;
   const delay=ac.createDelay(1),loop=ac.createGain(),roll=ac.createBiquadFilter();delay.delayTime.value=.241;roll.frequency.value=3100;loop.gain.value=.21;
   send.connect(delay).connect(roll).connect(out);roll.connect(loop).connect(delay);
   grain=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
   const ar=grain.getChannelData(0);for(let i=0;i<ar.length;i++)ar[i]=Math.random()*2-1;
   renew();ac.resume().catch(()=>{});
  }catch{ac=null;toggle.hidden=true}
 }
 function renew(){
  if(!ac)return;
  if(bus){const old=bus;old.gain.setTargetAtTime(0,ac.currentTime,.02);setTimeout(()=>old.disconnect(),200)}
  bus=ac.createGain();bus.connect(out);bus.connect(send)
 }
 function note(t,n,len,amp,timbre='key'){
  if(!ac||!bus||!enabled)return;
  const base=hz(n),T=ac.currentTime+.012+t;
  const spread=timbre==='glass'?[[1,.72,1],[2.012,.21,.65],[2.987,.09,.5],[4.19,.025,.24]]:
   timbre==='warm'?[[1,.68,1],[1.0027,.31,.95],[2,.13,.86],[3,.044,.4]]:
   timbre==='gong'?[[1,.68,1],[1.496,.39,.88],[2.005,.29,.71],[2.372,.14,.47],[3.194,.052,.37],[4.08,.065,.33]]:
   [[1,.8,1],[2,.19,.48],[3.005,.065,.38],[5.37,.046,.17]];
  const attack=timbre==='warm'?.28:timbre==='gong'?.015:.005;
  for(const [ratio,a,l] of spread){
   const o=ac.createOscillator(),g=ac.createGain(),end=T+len*l+attack;
   o.frequency.value=base*ratio;g.gain.setValueAtTime(0,T);
   g.gain.linearRampToValueAtTime(amp*a,T+attack);g.gain.exponentialRampToValueAtTime(.000025,end);
   o.connect(g).connect(bus);o.start(T);o.stop(end+.02);
  }
 }
 function hiss(t,f,L,v,band=1){
  if(!ac||!bus||!enabled)return;const T=ac.currentTime+.01+t;
  const node=ac.createBufferSource(),g=ac.createGain(),b=ac.createBiquadFilter();
  b.type='bandpass';b.frequency.setValueAtTime(f,T);b.frequency.exponentialRampToValueAtTime(f*.56,T+L);b.Q.value=band;
  g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v,T+Math.min(.17*L,.15));g.gain.exponentialRampToValueAtTime(.00001,T+L);
  node.buffer=grain;node.loop=true;node.connect(b).connect(g).connect(bus);node.start(T,Math.random()*.38);node.stop(T+L)
 }
 const chord=(t,p,v=.041,len=4.2)=>p.forEach((n,i)=>note(t+.038*i,n,len,v,'warm'));
 const key=(t,n,v=.073)=>note(t,n,2.25,v);
 const gliss=(t,notes,step,amp=.045)=>notes.forEach((n,i)=>note(t+i*step,n,2,amp,'glass'));
 function open(){
  init();renew();
  hiss(0,1890,.11,.11);note(.012,57,1.4,.15);key(.11,76);
  for(let i=0;i<9;i++)hiss(.18+.061*i-.0022*i*i,2300+i*190,.053,.085,2);
  gliss(.22,[64,71,78,83,88],.091,.057);chord(.23,[40,47,59,66]);
  hiss(.65,980,1.08,.115);note(.75,52,3.8,.091,'gong');note(.80,80,2.8,.079,'glass');
  key(1.08,76);key(1.26,73);hiss(1.58,1500,.12,.14);key(1.62,71,.12);
 }
 function page(){init();hiss(.01,1800,.23,.061);hiss(.18,3100,.31,.069)}
 const zero=burstAt13;
 const events=[
  [.15,()=>{hiss(0,1420,.21,.11);key(.04,64)}],
  [.56,()=>{chord(0,[45,52,61,68]);hiss(0,621,.71,.085);key(.04,73,.103);key(.36,76)}],
  [1.2,()=>{gliss(0,[68,71,76,83],.16,.046);key(.76,80)}],
  [zero-.92,()=>{hiss(0,620,.093,.091);hiss(.017,2140,.62,.039,1.85)}],
  [zero-.775,()=>{hiss(0,580,.082,.067);hiss(.019,2580,.59,.032,1.81)}],
  [zero,()=>{note(0,40,6.6,.22,'gong');note(.014,64,5.3,.114,'glass');chord(.14,[40,47,56,63,71],.047,6.2);gliss(.19,[71,76,80,83,90],.089,.06);hiss(.19,530,1.5,.125)}],
  [zero+.56,()=>{hiss(0,1750,1.13,.061);for(let i=0;i<14;i++)hiss(i*.068,510+(i%3)*160,.087,.084,1.35)}],
  [zero+1.43,()=>{key(.09,76);note(.35,83,4,.067,'glass');hiss(.07,2900,.1,.081)}]
 ];
 events.sort((a,b)=>a[0]-b[0]);let next=0;
 function seek(t=0){next=events.findIndex(([s])=>s>=t-.04);if(next<0)next=events.length}
 function sync(t){while(next<events.length&&events[next][0]<=t){const [s,fn]=events[next++];if(t-s<.28)fn()}}
 function take(){init();hiss(0,3200,.345,.114);hiss(.18,1300,.65,.105);gliss(.12,[64,71,80],.161,.073);chord(.27,[45,52,61,71],.036,5.4);key(.9,76,.09);key(1.34,71,.049);note(1.79,83,4.7,.042,'glass')}
 function close(){hiss(0,1150,.43,.063);key(.36,64,.055)}
 function mute(){enabled=!enabled;toggle.setAttribute('aria-pressed',enabled);toggle.title=enabled?'静音':'开启声音';toggle.setAttribute('aria-label',toggle.title);init();if(!ac)return;out.gain.setTargetAtTime(enabled?.76:0,ac.currentTime,.018);renew();if(enabled)gliss(0,[71,78],.09,.055)}
 toggle.onclick=mute;
 document.addEventListener('visibilitychange',()=>{if(ac)(document.hidden?ac.suspend():ac.resume()).catch(()=>{})});
 return {unlock:init,open,sync,seek,take,page,close,reset:renew,arrival:()=>gliss(0,[71,76],.14),level(){
  if(!ac||!meter)return null;const buf=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(buf);
  return [ac.state,enabled,Math.max(...buf.map(Math.abs))]}}
})();
