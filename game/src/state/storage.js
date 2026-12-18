// Seeded PRNG (Mulberry32), shuffle, daily seed, save persistence. Pure Node safe.
export function createPrng(seed=1){
 let a=(Number(seed)>>>0)||1;
 return function(){
  a|=0;a=(a+0x6D2B79F5)|0;
  let t=Math.imul(a^(a>>>15),1|a);
  t=(t+Math.imul(t^(t>>>7),61|t))^t;
  return ((t^(t>>>14))>>>0)/4294967296;
 };
}
export function shuffleArray(arr,rng){
 for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}
 return arr;
}
export function dailySeed(date=new Date()){
 const d=date instanceof Date?date:new Date(date);
 return d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate();
}
const KEY='rookery-save-v1';
let memorySave=null;
export function defaultSave(){
 return {version:1,settings:{difficulty:'trickster',deckId:'balanced',sound:true,music:true,autoHint:true,colorblindLabels:false},
  campaign:{rivalIndex:0,trinkets:[],roundCheckpoint:null,completed:false},
  feats:{},bestScores:{},dailyCompleted:{},gauntletBest:0,wins:0,losses:0};
}
export function loadSave(){
 try{
  const raw=globalThis.localStorage?.getItem(KEY);
  if(raw){const s=JSON.parse(raw);if(s&&s.version===1)return {...defaultSave(),...s};}
 }catch(e){/* storage unavailable: fall through */}
 return memorySave?structuredClone(memorySave):defaultSave();
}
export function persistSave(save){
 memorySave=structuredClone(save);
 try{globalThis.localStorage?.setItem(KEY,JSON.stringify(save));}catch(e){/* keep memory copy */}
 return save;
}
