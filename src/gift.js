// Public format v1. Text only. The optional riddle seals the last part of the gift.
export const sample = {
  v: 1, occasion: '留给你的周末', to: '小满', from: '阿舟',
  wishes: ['今晚一起看月亮', '去海边等第一颗星', '把日出装进口袋'],
  sound: true, hint: '', letters: [
    {title:'屋顶放映夜', text:'周五晚八点，带一件外套上楼。\n\n你挑电影，我来搭幕布。爆米花有两种口味，都是你喜欢的。'},
    {title:'一张去海边的车票', text:'周六下午三点，老地方见。\n\n这趟车不赶时间，我们可以坐到日落。记得带上那台胶片相机。'},
    {title:'一顿很早的早餐', text:'周日清晨六点，一起去看日出吧。\n\n我会带两杯热咖啡，你只要负责把我叫醒。'}
  ]
};
export function encode64(bytes) {
  let raw='';
  for(let i=0;i<bytes.length;i+=16384) raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(raw).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function decode64(value) {
  const raw=atob(value.replaceAll('-','+').replaceAll('_','/'));
  return Uint8Array.from(raw,c=>c.charCodeAt(0));
}
const bytes=data=>new TextEncoder().encode(JSON.stringify(data));
const read=buffer=>JSON.parse(new TextDecoder().decode(buffer));
export const pack=data=>encode64(bytes(data));
export function unpack(value){
  const data=read(decode64(value));
  if(data?.v!==1||!Array.isArray(data.wishes)||data.wishes.length!==3||
    ![data.occasion,data.to,data.from,data.hint,...data.wishes].every(v=>typeof v==='string')||
    typeof data.sound!=='boolean'||
    (data.seal!==undefined?(!isSeal(data.seal)||data.letters!==undefined):!isLetters(data.letters))) throw Error('invalid gift');
  return data;
}
function isSeal(seal){
  return Array.isArray(seal)&&seal.length===3&&
    seal.every(part=>typeof part==='string'&&/^[A-Za-z0-9_-]+$/.test(part))&&
    decode64(seal[0]).length===16&&decode64(seal[1]).length===12&&decode64(seal[2]).length>16;
}
function isLetters(list){
  return Array.isArray(list)&&[1,3].includes(list.length)&&list.every(item=>
    typeof item?.title==='string'&&typeof item?.text==='string');
}
async function derive(answer,salt){
  if(!globalThis.crypto?.subtle) throw Error('context');
  const code=new TextEncoder().encode(answer.trim().normalize('NFC'));
  const input=await crypto.subtle.importKey('raw',code,'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},input,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function createGift(data,answer){
  if(!answer.trim())return data;
  const {letters,...visible}=data;
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await derive(answer,salt);
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes(letters));
  return {...visible,seal:[salt,iv,new Uint8Array(cipher)].map(encode64)};
}
export async function openLetters(seal,answer){
  const [salt,iv,cipher]=seal.map(decode64);
  const key=await derive(answer,salt);
  try{
    const value=read(await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher));
    return isLetters(value)?value:null;
  }catch{return null}
}
